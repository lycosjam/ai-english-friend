/* =========================================================
   js/speech.js · 하이브리드 한국어 음성 엔진
   1순위: Google Gemini Live TTS (gemini-3.8-live · Aoede/Puck, 오디오 캐시)
   2순위: 기기 기본 Web Speech API (오프라인/키 없음/오류 시 즉시 자동 폴백)
   * 같은 도메인의 word.html(tent_reader_live_v3) Gemini API 키 자동 연동 지원
   ========================================================= */
(function (global) {
  'use strict';
  const MathApp = (global.MathApp = global.MathApp || {});

  const MODEL = 'gemini-3.8-live';
  const LIVE_STORE_KEY = 'gaenyeom_live_tts_v1';
  const SHARED_WORD_STORE_KEY = 'tent_reader_live_v3';
  const MAX_TURNS_BEFORE_REFRESH = 16;
  const MAX_CACHE_ITEMS = 120;

  const VOICES = {
    Aoede: { id: 'Aoede', label: '👩 여자 선생님 (Aoede)' },
    Puck: { id: 'Puck', label: '👨 남자 선생님 (Puck)' }
  };

  let enabled = true;
  let lastText = '';

  let liveCfg = { apiKey: '', voice: 'Aoede', engine: 'auto' }; // engine: 'auto' | 'device'
  const statusListeners = [];

  // Gemini Live WebSocket & WebAudio playback state
  let ws = null;
  let wsConnected = false;
  let wsSetupDone = false;
  let wsReadyQueue = [];
  let outCtx = null;
  let playAt = 0;
  let activeSources = [];
  let turnCount = 0;

  let speakToken = 0;
  let activeTurnToken = 0;
  let pendingTurns = 0;
  let activeCacheKey = '';
  let currentTurnChunks = [];
  let turnCompleteReceived = false;
  let pendingOnEnd = null;
  let fallbackTimer = null;

  const audioCache = new Map();

  function loadLiveConfig() {
    try {
      const raw = global.localStorage.getItem(LIVE_STORE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          liveCfg.apiKey = String(parsed.apiKey || '').trim();
          liveCfg.voice = VOICES[parsed.voice] ? parsed.voice : 'Aoede';
          liveCfg.engine = parsed.engine === 'device' ? 'device' : 'auto';
        }
      }
    } catch (_) {}
  }

  function saveLiveConfig() {
    try {
      global.localStorage.setItem(LIVE_STORE_KEY, JSON.stringify(liveCfg));
    } catch (_) {}
  }

  function readSharedWordApiKey() {
    try {
      const raw = global.localStorage.getItem(SHARED_WORD_STORE_KEY);
      if (!raw) return '';
      const parsed = JSON.parse(raw);
      return parsed && parsed.apiKey ? String(parsed.apiKey).trim() : '';
    } catch (_) {
      return '';
    }
  }

  function getEffectiveApiKey() {
    if (liveCfg.apiKey && liveCfg.apiKey.trim()) return liveCfg.apiKey.trim();
    return readSharedWordApiKey();
  }

  function isUsingSharedKey() {
    return !(liveCfg.apiKey && liveCfg.apiKey.trim()) && !!readSharedWordApiKey();
  }

  function shouldUseLive() {
    return liveCfg.engine !== 'device' && !!getEffectiveApiKey() && typeof global.WebSocket === 'function';
  }

  function emitStatus() {
    const st = getStatus();
    statusListeners.forEach(function (cb) {
      try { cb(st); } catch (_) {}
    });
  }

  function getStatus() {
    const hasKey = !!getEffectiveApiKey();
    return {
      mode: shouldUseLive() ? 'live' : 'device',
      hasKey: hasKey,
      sharedKey: isUsingSharedKey(),
      connected: wsConnected && wsSetupDone,
      voice: liveCfg.voice,
      engine: liveCfg.engine
    };
  }

  function cleanForSpeech(text) {
    if (!text) return '';
    return String(text)
      .replace(/<[^>]+>/g, ' ')
      .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, '')
      .replace(/□/g, '네모')
      .replace(/○/g, '동그라미')
      .replace(/×/g, ' 곱하기 ')
      .replace(/\+/g, ' 더하기 ')
      .replace(/−/g, ' 빼기 ')
      .replace(/➜|→/g, ', ')
      .replace(/=/g, ' 는 ')
      .replace(/</g, ' 보다 작아요, ')
      .replace(/>/g, ' 보다 커요, ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function ensureOutCtx() {
    if (!outCtx) {
      const Ctx = global.AudioContext || global.webkitAudioContext;
      if (Ctx) outCtx = new Ctx();
    }
    if (outCtx && outCtx.state === 'suspended') {
      try { outCtx.resume(); } catch (_) {}
    }
    return outCtx;
  }

  function firePendingOnEnd(token) {
    if (token !== speakToken) return;
    if (pendingOnEnd) {
      const cb = pendingOnEnd;
      pendingOnEnd = null;
      try { cb(); } catch (_) {}
    }
  }

  function clearFallbackTimer() {
    if (fallbackTimer) {
      clearTimeout(fallbackTimer);
      fallbackTimer = null;
    }
  }

  function stopAudioOnly() {
    clearFallbackTimer();
    activeSources.forEach(function (s) {
      try { s.onended = null; s.stop(); } catch (_) {}
    });
    activeSources = [];
    if (outCtx) playAt = outCtx.currentTime;
    try {
      if (global.speechSynthesis) global.speechSynthesis.cancel();
    } catch (_) {}
  }

  function closeLiveSocket() {
    const s = ws;
    ws = null;
    wsConnected = false;
    wsSetupDone = false;
    wsReadyQueue = [];
    pendingTurns = 0;
    turnCount = 0;
    if (s) {
      try { s.onopen = s.onmessage = s.onerror = s.onclose = null; s.close(1000); } catch (_) {}
    }
    emitStatus();
  }

  function scheduleFloat32Chunk(f32, token) {
    const ctx = ensureOutCtx();
    if (!ctx) return;
    const buf = ctx.createBuffer(1, f32.length, 24000);
    buf.getChannelData(0).set(f32);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.connect(ctx.destination);
    const now = ctx.currentTime;
    if (playAt < now + 0.01) playAt = now + 0.025;
    src.start(playAt);
    playAt += buf.duration;

    activeSources.push(src);
    src.onended = function () {
      activeSources = activeSources.filter(function (x) { return x !== src; });
      if (!activeSources.length && turnCompleteReceived && token === speakToken) {
        firePendingOnEnd(token);
        if (turnCount >= MAX_TURNS_BEFORE_REFRESH && wsConnected) {
          closeLiveSocket();
        }
      }
    };
  }

  function playPcmBase64(b64, token) {
    const bin = atob(b64);
    const len = bin.length >> 1;
    const f32 = new Float32Array(len);
    for (let i = 0; i < len; i++) {
      let v = bin.charCodeAt(i * 2) | (bin.charCodeAt(i * 2 + 1) << 8);
      if (v >= 0x8000) v -= 0x10000;
      f32[i] = v / 32768;
    }
    if (activeCacheKey) currentTurnChunks.push(f32);
    scheduleFloat32Chunk(f32, token);
  }

  function playCached(chunks, token, onEnd) {
    stopAudioOnly();
    pendingOnEnd = onEnd || null;
    turnCompleteReceived = true;
    const ctx = ensureOutCtx();
    if (!ctx || !chunks.length) {
      firePendingOnEnd(token);
      return;
    }
    playAt = ctx.currentTime;
    for (let i = 0; i < chunks.length; i++) {
      scheduleFloat32Chunk(chunks[i], token);
    }
  }

  function buildSystemInstruction() {
    return (
      '너는 초등학교 2학년 어린이에게 수학 개념을 쉽고 따뜻하게 읽어주는 한국어 선생님이다. ' +
      '사용자가 대괄호 태그 뒤에 보내는 한국어 문장만 그대로, 한 글자도 덧붙이거나 빼거나 바꾸지 말고 ' +
      '자연스럽고 또렷하고 다정한 목소리로 읽어라. ' +
      '인사말, 감탄사, 추가 설명은 절대 붙이지 마라. ' +
      '아이가 듣기 좋은 일정하고 부드러운 속도로 읽어라.'
    );
  }

  function wsUrl(key) {
    return 'wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContent?key=' + encodeURIComponent(key);
  }

  function handleLiveMessage(msg) {
    if (msg.error) {
      const failCb = pendingOnEnd;
      const failTok = speakToken;
      const failText = lastText;
      closeLiveSocket();
      if (failTok === activeTurnToken && failText) {
        speakDevice(cleanForSpeech(failText), failTok, failCb);
      }
      return;
    }

    if (msg.setupComplete) {
      wsSetupDone = true;
      emitStatus();
      const q = wsReadyQueue.slice();
      wsReadyQueue = [];
      q.forEach(function (fn) { fn(); });
      return;
    }

    const sc = msg.serverContent;
    if (!sc) return;

    if (sc.interrupted) {
      if (pendingTurns > 0) pendingTurns--;
      return;
    }

    // Ignore audio from superseded turns
    if (pendingTurns > 1) {
      if (sc.turnComplete) pendingTurns = Math.max(0, pendingTurns - 1);
      return;
    }

    const isCurrent = activeTurnToken === speakToken;
    const parts = (sc.modelTurn && sc.modelTurn.parts) || [];
    for (let i = 0; i < parts.length; i++) {
      const part = parts[i];
      if (part.inlineData && String(part.inlineData.mimeType || '').indexOf('audio/pcm') === 0) {
        clearFallbackTimer();
        if (isCurrent) {
          playPcmBase64(part.inlineData.data, activeTurnToken);
        }
      }
    }

    if (sc.turnComplete) {
      pendingTurns = Math.max(0, pendingTurns - 1);
      turnCount++;
      if (isCurrent) {
        turnCompleteReceived = true;
        if (activeCacheKey && currentTurnChunks.length > 0) {
          if (audioCache.size >= MAX_CACHE_ITEMS) {
            const firstKey = audioCache.keys().next().value;
            audioCache.delete(firstKey);
          }
          audioCache.set(activeCacheKey, currentTurnChunks.slice());
        }
        activeCacheKey = '';
        currentTurnChunks = [];
        clearFallbackTimer();
        if (!activeSources.length) {
          firePendingOnEnd(activeTurnToken);
          if (turnCount >= MAX_TURNS_BEFORE_REFRESH && wsConnected) {
            closeLiveSocket();
          }
        }
      }
    }
  }

  function ensureLiveSocket(onReady, onFail) {
    const key = getEffectiveApiKey();
    if (!key) {
      if (onFail) onFail();
      return;
    }
    if (ws && wsConnected && wsSetupDone && ws.readyState === WebSocket.OPEN) {
      onReady();
      return;
    }
    wsReadyQueue.push(onReady);
    if (ws && (ws.readyState === WebSocket.CONNECTING || ws.readyState === WebSocket.OPEN)) {
      return;
    }

    const sock = new WebSocket(wsUrl(key));
    ws = sock;
    wsConnected = false;
    wsSetupDone = false;

    sock.onopen = function () {
      if (ws !== sock) return;
      wsConnected = true;
      turnCount = 0;
      const setupMsg = {
        setup: {
          model: 'models/' + MODEL,
          generationConfig: {
            responseModalities: ['AUDIO'],
            speechConfig: {
              voiceConfig: {
                prebuiltVoiceConfig: { voiceName: liveCfg.voice || 'Aoede' }
              }
            }
          },
          systemInstruction: {
            parts: [{ text: buildSystemInstruction() }]
          }
        }
      };
      try {
        sock.send(JSON.stringify(setupMsg));
      } catch (_) {
        closeLiveSocket();
        if (onFail) onFail();
      }
    };

    sock.onmessage = function (ev) {
      if (ws !== sock) return;
      const processRaw = function (raw) {
        try {
          handleLiveMessage(JSON.parse(raw));
        } catch (_) {}
      };
      if (ev.data instanceof Blob) {
        ev.data.text().then(processRaw).catch(function () {});
      } else {
        processRaw(ev.data);
      }
    };

    sock.onerror = function () {
      if (ws !== sock) return;
      closeLiveSocket();
      if (onFail) onFail();
    };

    sock.onclose = function () {
      if (ws !== sock) return;
      ws = null;
      wsConnected = false;
      wsSetupDone = false;
      wsReadyQueue = [];
      pendingTurns = 0;
      emitStatus();
    };
  }

  /* ---------- 기기 기본 Web Speech API 폴백 ---------- */
  function pickKoreanVoice() {
    try {
      const synth = global.speechSynthesis;
      if (!synth) return null;
      const voices = synth.getVoices() || [];
      return voices.find(function (v) { return v.lang && v.lang.toLowerCase().indexOf('ko') === 0 && /Google|Yuna|Sora|Natural/i.test(v.name || ''); }) ||
             voices.find(function (v) { return v.lang && v.lang.toLowerCase().indexOf('ko') === 0; }) ||
             null;
    } catch (_) {
      return null;
    }
  }

  function speakDevice(spoken, token, onEnd) {
    if (token !== speakToken) return;
    stopAudioOnly();
    pendingOnEnd = onEnd || null;
    try {
      const synth = global.speechSynthesis;
      if (!synth || !spoken) {
        firePendingOnEnd(token);
        return;
      }
      const utter = new SpeechSynthesisUtterance(spoken);
      utter.lang = 'ko-KR';
      utter.rate = 0.92;
      utter.pitch = 1.08;
      const ko = pickKoreanVoice();
      if (ko) utter.voice = ko;
      let finished = false;
      const done = function () {
        if (finished) return;
        finished = true;
        firePendingOnEnd(token);
      };
      utter.onend = done;
      utter.onerror = done;
      synth.speak(utter);
      // Safety net in case mobile speechSynthesis drops onend event
      const estMs = Math.max(2200, Math.min(12000, spoken.length * 170 + 1800));
      fallbackTimer = setTimeout(done, estMs);
    } catch (_) {
      firePendingOnEnd(token);
    }
  }

  function speakLive(spoken, token, onEnd) {
    const cacheKey = (liveCfg.voice || 'Aoede') + '|' + spoken;
    if (audioCache.has(cacheKey)) {
      playCached(audioCache.get(cacheKey), token, onEnd);
      return;
    }

    stopAudioOnly();
    ensureOutCtx();
    pendingOnEnd = onEnd || null;
    activeTurnToken = token;
    activeCacheKey = cacheKey;
    currentTurnChunks = [];
    turnCompleteReceived = false;

    const triggerFallback = function () {
      if (token !== speakToken) return;
      activeCacheKey = '';
      currentTurnChunks = [];
      speakDevice(spoken, token, onEnd);
    };

    // If Live API does not begin streaming audio within 5s, fall back seamlessly
    fallbackTimer = setTimeout(triggerFallback, 5000);

    ensureLiveSocket(function () {
      if (token !== speakToken || !ws || ws.readyState !== WebSocket.OPEN) return;
      pendingTurns++;
      try {
        ws.send(JSON.stringify({
          clientContent: {
            turns: [{
              role: 'user',
              parts: [{ text: '[그대로 읽기] ' + spoken }]
            }],
            turnComplete: true
          }
        }));
      } catch (_) {
        triggerFallback();
      }
    }, triggerFallback);
  }

  function speak(text, force, onEnd) {
    if (typeof force === 'function') {
      onEnd = force;
      force = false;
    }
    if (text) lastText = text;
    if (!enabled && !force) {
      if (onEnd) setTimeout(onEnd, 400);
      return;
    }
    if (MathApp.sound && MathApp.sound.isMuted() && !force) {
      if (onEnd) setTimeout(onEnd, 400);
      return;
    }

    const spoken = cleanForSpeech(text || lastText);
    if (!spoken) {
      if (onEnd) setTimeout(onEnd, 200);
      return;
    }

    speakToken++;
    const token = speakToken;

    if (shouldUseLive()) {
      speakLive(spoken, token, onEnd);
    } else {
      speakDevice(spoken, token, onEnd);
    }
  }

  function stop() {
    speakToken++;
    pendingOnEnd = null;
    activeCacheKey = '';
    currentTurnChunks = [];
    stopAudioOnly();
  }

  function setLiveConfig(patch) {
    if (!patch) return;
    const prevKey = getEffectiveApiKey();
    const prevVoice = liveCfg.voice;
    if (typeof patch.apiKey === 'string') liveCfg.apiKey = patch.apiKey.trim();
    if (patch.voice && VOICES[patch.voice]) liveCfg.voice = patch.voice;
    if (patch.engine === 'auto' || patch.engine === 'device') liveCfg.engine = patch.engine;
    saveLiveConfig();
    if (prevKey !== getEffectiveApiKey() || prevVoice !== liveCfg.voice || liveCfg.engine === 'device') {
      closeLiveSocket();
    }
    emitStatus();
  }

  loadLiveConfig();

  MathApp.speech = {
    VOICES: VOICES,
    speak: speak,
    replay: function () { if (lastText) speak(lastText, true); },
    stop: stop,
    isEnabled: function () { return enabled; },
    setEnabled: function (v) { enabled = !!v; if (!enabled) stop(); },
    toggle: function () { enabled = !enabled; if (!enabled) stop(); return enabled; },
    getLiveConfig: function () {
      return {
        apiKey: liveCfg.apiKey,
        effectiveApiKey: getEffectiveApiKey(),
        sharedKey: isUsingSharedKey(),
        voice: liveCfg.voice,
        engine: liveCfg.engine
      };
    },
    setLiveConfig: setLiveConfig,
    getStatus: getStatus,
    onStatusChange: function (cb) {
      if (typeof cb === 'function') statusListeners.push(cb);
    }
  };
})(window);
