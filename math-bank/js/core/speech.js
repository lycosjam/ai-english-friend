/* =========================================================
   js/speech.js · 하이브리드 한국어 음성 엔진 + 실시간 오디오-시각 큐 싱크
   1순위: Google Gemini Live TTS (gemini-3.8-live · Aoede/Puck, outputAudioTranscription + 캐시)
   2순위: 기기 기본 Web Speech API (오프라인/키 없음/오류 시 즉시 자동 폴백)
   * Android Chrome cancel() 직후 발화 씹힘 방지 지연(60ms) 및 수식 기호 자연어 정제 강화
   * 같은 도메인의 word.html(tent_reader_live_v3) Gemini API 키 자동 연동 지원
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});

  const LIVE_MODELS = ['gemini-3.8-live', 'gemini-2.5-flash-native-audio-preview-12-2025'];
  let liveModelIdx = 0;
  const LIVE_STORE_KEY = 'mathbank_live_tts_v1';
  const LEGACY_STORE_KEYS = ['mathbank2_live_tts_v1', 'mathbank1_live_tts_v1'];
  const SHARED_CONCEPT_STORE_KEY = 'gaenyeom_live_tts_v1';
  const SHARED_WORD_STORE_KEY = 'tent_reader_live_v3';
  const MAX_TURNS_BEFORE_REFRESH = 16;
  const MAX_CACHE_ITEMS = 120;

  const VOICES = {
    Aoede: { id: 'Aoede', label: '👩 여자 선생님 (Aoede)' },
    Puck: { id: 'Puck', label: '👨 남자 선생님 (Puck)' }
  };

  let enabled = true;
  let lastText = '';

  let liveCfg = { apiKey: '', voice: 'Aoede', engine: 'auto', deviceVoice: '' };
  const statusListeners = [];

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
  let deviceStartTimer = null;

  let syncState = null;
  let syncInterval = null;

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
          liveCfg.deviceVoice = typeof parsed.deviceVoice === 'string' ? parsed.deviceVoice.trim() : '';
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
    const keys = LEGACY_STORE_KEYS.concat([SHARED_CONCEPT_STORE_KEY, SHARED_WORD_STORE_KEY]);
    for (let i = 0; i < keys.length; i++) {
      try {
        const raw = global.localStorage.getItem(keys[i]);
        if (!raw) continue;
        const parsed = JSON.parse(raw);
        if (parsed && parsed.apiKey && String(parsed.apiKey).trim()) {
          return String(parsed.apiKey).trim();
        }
      } catch (_) {}
    }
    return '';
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
      engine: liveCfg.engine,
      deviceVoice: liveCfg.deviceVoice
    };
  }

  function cleanForSpeech(text) {
    if (!text) return '';
    return String(text)
      .replace(/<[^>]+>/g, ' ')
      .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, '')
      .replace(/\[([^\]]+)\]/g, ' $1 ')
      .replace(/㉠/g, '기역')
      .replace(/㉡/g, '니은')
      .replace(/㉢/g, '디귿')
      .replace(/㉣/g, '리을')
      .replace(/㉤/g, '미음')
      .replace(/(^|[\s(,:·])ㄱ(?=$|[\s),.:·?!가-힣])/g, '$1기역')
      .replace(/(^|[\s(,:·])ㄴ(?=$|[\s),.:·?!가-힣])/g, '$1니은')
      .replace(/(^|[\s(,:·])ㄷ(?=$|[\s),.:·?!가-힣])/g, '$1디귿')
      .replace(/(^|[\s(,:·])ㄹ(?=$|[\s),.:·?!가-힣])/g, '$1리을')
      .replace(/(^|[\s(,:·])ㅁ(?=$|[\s),.:·?!가-힣])/g, '$1미음')
      .replace(/(^|[\s\d])km(?=$|[\s.,!?가-힣)])/gi, '$1킬로미터')
      .replace(/(^|[\s\d])mm(?=$|[\s.,!?가-힣)])/gi, '$1밀리미터')
      .replace(/(^|[\s\d])cm(?=$|[\s.,!?가-힣)])/gi, '$1센티미터')
      .replace(/(^|[\s\d])m(?=$|[\s.,!?가-힣)])/gi, '$1미터')
      .replace(/□/g, '네모')
      .replace(/○/g, '동그라미')
      .replace(/÷/g, ' 나누기 ')
      .replace(/×/g, ' 곱하기 ')
      .replace(/\+/g, ' 더하기 ')
      .replace(/−/g, ' 빼기 ')
      .replace(/(\d)\s*-\s*(\d)/g, '$1 빼기 $2')
      .replace(/➜|→/g, ', ')
      .replace(/=/g, ' 는 ')
      .replace(/</g, ' 보다 작아요, ')
      .replace(/>/g, ' 보다 커요, ')
      .replace(/[()]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function stripChoiceText(choiceText) {
    if (choiceText == null) return '';
    return String(choiceText)
      .replace(/<[^>]+>/g, ' ')
      .replace(/^\s*[①②③④⑤⑥⑦⑧⑨⑩]\s*/, '')
      .replace(/^\s*\(\d+\)\s*/, '')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function shouldSpeakChoice(choiceText) {
    const raw = stripChoiceText(choiceText);
    if (!raw) return false;
    if (/^[0-9\s.,+\-−×÷=<>≤≥()\[\]]+$/.test(raw)) return false;
    return /[가-힣ㄱ-ㅎㅏ-ㅣ㉠-㉭A-Za-z]/.test(raw);
  }

  function prepareChoiceForSpeech(choiceText) {
    if (!shouldSpeakChoice(choiceText)) return '';
    return cleanForSpeech(stripChoiceText(choiceText));
  }

  function stripHtml(html) {
    return String(html == null ? '' : html)
      .replace(/<br\s*\/?>/gi, ' ')
      .replace(/<[^>]+>/g, ' ')
      .replace(/&nbsp;/g, ' ')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&amp;/g, '&')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function getPromptSpeechText(q) {
    if (!q || typeof q !== 'object') return '';
    const promptTxt = stripHtml(q.prompt);
    const speechTxt = q.speechText ? stripHtml(q.speechText) : '';
    const isDrill = !!(q.isPureDrill || q.drillHTML || q.drillStyle || q.drillTopicId || q.kind === 'calc');
    if (isDrill) {
      return speechTxt || promptTxt;
    }
    return promptTxt || speechTxt;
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

  function clearSyncLoop() {
    if (syncInterval) {
      clearInterval(syncInterval);
      syncInterval = null;
    }
    syncState = null;
  }

  function clearFallbackTimer() {
    if (fallbackTimer) {
      clearTimeout(fallbackTimer);
      fallbackTimer = null;
    }
  }

  function clearDeviceStartTimer() {
    if (deviceStartTimer) {
      clearTimeout(deviceStartTimer);
      deviceStartTimer = null;
    }
  }

  function firePendingOnEnd(token) {
    if (token !== speakToken) return;
    clearSyncLoop();
    if (pendingOnEnd) {
      const cb = pendingOnEnd;
      pendingOnEnd = null;
      try { cb(); } catch (_) {}
    }
  }

  function stopAudioOnly() {
    clearFallbackTimer();
    clearDeviceStartTimer();
    clearSyncLoop();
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

  function buildCuePlan(cues, opts) {
    const cleanedParts = cues.map(function (c) { return cleanForSpeech(c.text || ''); });
    const fullSpoken = cleanedParts.join(' ');
    const lengths = cleanedParts.map(function (s) { return Math.max(1, s.replace(/\s+/g, '').length); });
    const totalLen = lengths.reduce(function (a, b) { return a + b; }, 0) || 1;
    const ratios = [];
    const charStarts = [];
    let accLen = 0;
    let accChars = 0;
    for (let i = 0; i < cues.length; i++) {
      ratios.push(accLen / totalLen);
      charStarts.push(accChars);
      accLen += lengths[i];
      accChars += cleanedParts[i].length + 1;
    }
    return {
      cues: cues,
      fullSpoken: fullSpoken,
      totalLen: totalLen,
      ratios: ratios,
      charStarts: charStarts,
      onStart: opts && opts.onStart,
      onCue: opts && opts.onCue
    };
  }

  function startLiveSyncLoop(token, plan, cachedOffsets, cachedTotalSec) {
    clearSyncLoop();
    if (!plan || !plan.cues.length) return;
    syncState = {
      token: token,
      plan: plan,
      started: false,
      audioStartTime: -1,
      lastChunkStartAt: -1,
      totalBufferedSec: cachedTotalSec || 0,
      firedIdx: -1,
      lastFiredAt: -1,
      transcript: '',
      lastMatchPos: 0,
      matchCharPos: plan.cues.map(function (_, i) { return i === 0 ? 0 : -1; }),
      matchedOffsets: cachedOffsets ? cachedOffsets.slice() : plan.cues.map(function (_, i) { return i === 0 ? 0 : -1; }),
      recordedOffsets: plan.cues.map(function (_, i) { return i === 0 ? 0 : -1; }),
      isCached: !!cachedOffsets
    };

    syncInterval = setInterval(function () {
      const st = syncState;
      if (!st || st.token !== speakToken) {
        clearSyncLoop();
        return;
      }
      if (st.audioStartTime < 0 || !outCtx) return;
      const elapsed = outCtx.currentTime - st.audioStartTime;
      if (elapsed < -0.02) return;

      if (!st.started) {
        st.started = true;
        if (st.plan.onStart) {
          try { st.plan.onStart(); } catch (_) {}
        }
      }

      const n = st.plan.cues.length;
      if (st.firedIdx + 1 >= n) return;

      const MIN_DWELL_SEC = 0.52;
      if (st.firedIdx >= 0 && (elapsed - st.lastFiredAt) < MIN_DWELL_SEC) return;

      const nextIdx = st.firedIdx + 1;
      const estTotal = turnCompleteReceived && st.totalBufferedSec > 0
        ? st.totalBufferedSec
        : Math.max(st.totalBufferedSec, st.plan.totalLen * 0.145 + 0.35);

      const exactAt = st.matchedOffsets[nextIdx];
      let shouldFire = false;
      if (nextIdx === 0) {
        shouldFire = true;
      } else if (exactAt >= 0) {
        shouldFire = elapsed >= exactAt;
      } else {
        const ratioAt = st.plan.ratios[nextIdx] * estTotal + (st.isCached ? 0 : 0.12);
        shouldFire = elapsed >= ratioAt;
      }

      if (shouldFire) {
        st.firedIdx = nextIdx;
        st.lastFiredAt = elapsed;
        if (st.recordedOffsets[nextIdx] < 0) {
          st.recordedOffsets[nextIdx] = Math.max(0, elapsed);
        }
        if (st.plan.onCue) {
          try { st.plan.onCue(nextIdx); } catch (_) {}
        }
      }
    }, 45);
  }

  function recalcMatchedOffsets(st, totalSec) {
    if (!st || !totalSec || totalSec <= 0) return;
    const normLen = Math.max(1, st.transcript.replace(/\s+/g, '').length);
    const cues = st.plan.cues;
    let prevTime = 0;
    for (let i = 1; i < cues.length; i++) {
      let t = -1;
      if (st.matchCharPos[i] > 0) {
        t = (st.matchCharPos[i] / normLen) * totalSec;
      } else if (turnCompleteReceived) {
        t = st.plan.ratios[i] * totalSec;
      }
      if (t >= 0) {
        const minNext = prevTime + 0.55;
        const maxAllowed = Math.max(minNext, totalSec - (cues.length - i) * 0.45);
        t = Math.min(maxAllowed, Math.max(minNext, t));
        st.matchedOffsets[i] = t;
        prevTime = t;
      } else {
        prevTime = Math.max(prevTime + 0.55, st.plan.ratios[i] * totalSec);
      }
    }
  }

  function processTranscriptionForCues(deltaText) {
    const st = syncState;
    if (!st || st.token !== speakToken || !deltaText) return;
    st.transcript += deltaText;
    const norm = st.transcript.replace(/\s+/g, '');
    const cues = st.plan.cues;

    for (let i = 1; i < cues.length; i++) {
      if (st.matchCharPos[i] >= 0) continue;
      const rawMatch = cues[i].match;
      const keys = Array.isArray(rawMatch) ? rawMatch : (rawMatch ? [rawMatch] : []);
      for (let k = 0; k < keys.length; k++) {
        const kw = String(keys[k]).replace(/\s+/g, '');
        if (!kw) continue;
        const pos = norm.indexOf(kw, st.lastMatchPos);
        if (pos !== -1) {
          st.matchCharPos[i] = pos;
          st.lastMatchPos = pos + kw.length;
          break;
        }
      }
    }

    const estTotal = Math.max(st.totalBufferedSec, st.plan.totalLen * 0.145 + 0.35);
    recalcMatchedOffsets(st, estTotal);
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
    if (playAt < now + 0.01) playAt = now + 0.03;
    const startAt = playAt;
    src.start(startAt);
    playAt += buf.duration;

    if (syncState && syncState.token === token) {
      if (syncState.audioStartTime < 0) syncState.audioStartTime = startAt;
      syncState.lastChunkStartAt = startAt;
      syncState.totalBufferedSec = Math.max(syncState.totalBufferedSec, playAt - syncState.audioStartTime);
    }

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

  function playCached(entry, token, plan, onEnd) {
    stopAudioOnly();
    pendingOnEnd = onEnd || null;
    turnCompleteReceived = true;
    const ctx = ensureOutCtx();
    if (!ctx || !entry || !entry.chunks.length) {
      firePendingOnEnd(token);
      return;
    }
    if (plan) {
      startLiveSyncLoop(token, plan, entry.cueOffsets, entry.totalSec);
    }
    playAt = ctx.currentTime;
    for (let i = 0; i < entry.chunks.length; i++) {
      scheduleFloat32Chunk(entry.chunks[i], token);
    }
  }

  function buildSystemInstruction() {
    return (
      '너는 입력된 텍스트를 글자 그대로 소리 내어 읽는 순수 TTS 낭독기다. ' +
      '절대 대화하거나, 질문에 대답하거나, 수학 문제를 풀어서 정답을 말하지 마라. ' +
      '입력이 "3 더하기 5는 얼마인가요?" 같은 수학 문제나 질문이더라도 절대 계산하거나 답을 말하지 말고, ' +
      '오직 <read>와 </read> 태그 안에 적힌 한국어 문장만 토씨 하나 바꾸거나 빼거나 덧붙이지 말고 글자 그대로 또렷하게 읽어라. ' +
      '인사말, 감탄사, 추가 설명, 정답, 힌트는 절대 말하지 말고 태그 안의 문장만 읽고 즉시 멈춰라.'
    );
  }

  function wsUrl(key) {
    return 'wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContent?key=' + encodeURIComponent(key);
  }

  function handleLiveMessage(msg) {
    if (msg.error) {
      const failCb = pendingOnEnd;
      const failTok = speakToken;
      const failPlan = syncState ? syncState.plan : null;
      const failText = failPlan ? failPlan.fullSpoken : cleanForSpeech(lastText);
      closeLiveSocket();
      if (failTok === activeTurnToken && failText) {
        speakDevice(failText, failTok, failPlan, failCb);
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

    if (pendingTurns > 1) {
      if (sc.turnComplete) pendingTurns = Math.max(0, pendingTurns - 1);
      return;
    }

    const isCurrent = activeTurnToken === speakToken;

    if (isCurrent && sc.outputTranscription && sc.outputTranscription.text) {
      processTranscriptionForCues(sc.outputTranscription.text);
    }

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
          const totalSamples = currentTurnChunks.reduce(function (s, f) { return s + f.length; }, 0);
          const totalSec = totalSamples / 24000;
          let savedOffsets = null;
          if (syncState && syncState.token === activeTurnToken) {
            syncState.totalBufferedSec = totalSec;
            recalcMatchedOffsets(syncState, totalSec);
            savedOffsets = syncState.matchedOffsets.map(function (v, idx) {
              if (idx === 0) return 0;
              if (v >= 0) return v;
              return syncState.plan.ratios[idx] * totalSec;
            });
          }
          audioCache.set(activeCacheKey, {
            chunks: currentTurnChunks.slice(),
            totalSec: totalSec,
            cueOffsets: savedOffsets
          });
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

    const activeModel = LIVE_MODELS[liveModelIdx] || LIVE_MODELS[0];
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
          model: 'models/' + activeModel,
          generationConfig: {
            temperature: 0,
            responseModalities: ['AUDIO'],
            speechConfig: {
              voiceConfig: {
                prebuiltVoiceConfig: { voiceName: liveCfg.voice || 'Aoede' }
              }
            }
          },
          systemInstruction: {
            parts: [{ text: buildSystemInstruction() }]
          },
          outputAudioTranscription: {}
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
      if (!wsSetupDone && liveModelIdx + 1 < LIVE_MODELS.length) {
        return;
      }
      closeLiveSocket();
      if (onFail) onFail();
    };

    sock.onclose = function (ev) {
      if (ws !== sock) return;
      const wasSetupDone = wsSetupDone;
      const queued = wsReadyQueue.slice();
      ws = null;
      wsConnected = false;
      wsSetupDone = false;
      wsReadyQueue = [];
      pendingTurns = 0;
      emitStatus();

      if (!wasSetupDone && ev && ev.code !== 1000 && liveModelIdx + 1 < LIVE_MODELS.length) {
        liveModelIdx += 1;
        queued.forEach(function (fn) { wsReadyQueue.push(fn); });
        ensureLiveSocket(function () {}, onFail);
        return;
      }
      if (!wasSetupDone && onFail) {
        onFail();
      }
    };
  }

  function isKoreanLang(lang) {
    return /^ko($|[-_])/i.test(String(lang || ''));
  }

  function getDeviceVoices() {
    try {
      const synth = global.speechSynthesis;
      if (!synth || typeof synth.getVoices !== 'function') return [];
      const voices = synth.getVoices() || [];
      const koVoices = voices.filter(function (v) {
        return v && isKoreanLang(v.lang);
      });
      const list = koVoices.length ? koVoices : voices;
      return list.map(function (v) {
        return {
          uri: String(v.voiceURI || v.name || ''),
          name: String(v.name || v.voiceURI || ''),
          lang: String(v.lang || ''),
          localService: !!v.localService
        };
      });
    } catch (_) {
      return [];
    }
  }

  function pickKoreanVoice() {
    try {
      const synth = global.speechSynthesis;
      if (!synth) return null;
      const voices = synth.getVoices() || [];
      if (liveCfg.deviceVoice) {
        const picked = voices.find(function (v) {
          return v && (v.voiceURI === liveCfg.deviceVoice || v.name === liveCfg.deviceVoice);
        });
        if (picked) return picked;
      }
      return voices.find(function (v) { return v && isKoreanLang(v.lang) && /Google|Yuna|Sora|Natural/i.test(v.name || ''); }) ||
        voices.find(function (v) { return v && isKoreanLang(v.lang); }) ||
        null;
    } catch (_) {
      return null;
    }
  }

  function speakDevice(spoken, token, plan, onEnd) {
    if (token !== speakToken) return;
    stopAudioOnly();
    pendingOnEnd = onEnd || null;
    try {
      const synth = global.speechSynthesis;
      if (!synth || !spoken) {
        if (plan && plan.onStart) plan.onStart();
        if (plan && plan.onCue) plan.onCue(0);
        firePendingOnEnd(token);
        return;
      }

      const runUtter = function () {
        deviceStartTimer = null;
        if (token !== speakToken) return;
        try {
          const utter = new SpeechSynthesisUtterance(spoken);
          utter.lang = 'ko-KR';
          utter.rate = 0.94;
          utter.pitch = 1.04;
          const ko = pickKoreanVoice();
          if (ko) utter.voice = ko;

          let finished = false;
          let firedIdx = -1;
          let startedAt = 0;
          const estMs = Math.max(1800, spoken.replace(/\s+/g, '').length * 160 + 450);

          function triggerCue(idx) {
            if (token !== speakToken || !plan || idx <= firedIdx || idx >= plan.cues.length) return;
            firedIdx = idx;
            if (plan.onCue) {
              try { plan.onCue(idx); } catch (_) {}
            }
          }

          const startCueClock = function () {
            if (startedAt || token !== speakToken) return;
            startedAt = Date.now();
            if (plan && plan.onStart) {
              try { plan.onStart(); } catch (_) {}
            }
            triggerCue(0);
            if (plan && plan.cues.length > 1) {
              syncInterval = setInterval(function () {
                if (token !== speakToken || finished) {
                  clearSyncLoop();
                  return;
                }
                const elapsed = Date.now() - startedAt;
                for (let i = firedIdx + 1; i < plan.cues.length; i++) {
                  if (elapsed >= plan.ratios[i] * estMs) {
                    triggerCue(i);
                  }
                }
              }, 50);
            }
          };

          utter.onstart = startCueClock;
          utter.onboundary = function (ev) {
            if (!plan || token !== speakToken || typeof ev.charIndex !== 'number') return;
            if (!startedAt) startCueClock();
            for (let i = firedIdx + 1; i < plan.cues.length; i++) {
              if (ev.charIndex >= plan.charStarts[i]) {
                triggerCue(i);
              }
            }
          };

          const done = function () {
            if (finished) return;
            finished = true;
            firePendingOnEnd(token);
          };
          utter.onend = done;
          utter.onerror = done;
          synth.speak(utter);
          setTimeout(function () { if (!startedAt && !finished && token === speakToken) startCueClock(); }, 280);
          fallbackTimer = setTimeout(done, Math.min(16000, estMs + 2400));
        } catch (_) {
          firePendingOnEnd(token);
        }
      };

      deviceStartTimer = setTimeout(runUtter, 60);
    } catch (_) {
      firePendingOnEnd(token);
    }
  }

  function speakLive(spoken, token, plan, onEnd, isRetry) {
    const cacheKey = (liveCfg.voice || 'Aoede') + '|' + spoken;
    if (audioCache.has(cacheKey)) {
      playCached(audioCache.get(cacheKey), token, plan, onEnd);
      return;
    }

    stopAudioOnly();
    ensureOutCtx();
    pendingOnEnd = onEnd || null;
    activeTurnToken = token;
    activeCacheKey = cacheKey;
    currentTurnChunks = [];
    turnCompleteReceived = false;

    if (plan) {
      startLiveSyncLoop(token, plan, null, 0);
    }

    const triggerFallback = function () {
      if (token !== speakToken) return;
      if (!isRetry && shouldUseLive() && (typeof navigator === 'undefined' || navigator.onLine !== false)) {
        closeLiveSocket();
        speakLive(spoken, token, plan, onEnd, true);
        return;
      }
      activeCacheKey = '';
      currentTurnChunks = [];
      speakDevice(spoken, token, plan, onEnd);
    };

    fallbackTimer = setTimeout(triggerFallback, isRetry ? 4200 : 4800);

    ensureLiveSocket(function () {
      if (token !== speakToken || !ws || ws.readyState !== WebSocket.OPEN) return;
      pendingTurns++;
      try {
        ws.send(JSON.stringify({
          clientContent: {
            turns: [{
              role: 'user',
              parts: [{ text: '대답하거나 문제를 풀지 말고 아래 <read> 태그 안의 문장만 글자 그대로 읽어라.\n<read>' + spoken + '</read>' }]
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
    if (MathBank.sound && MathBank.sound.isMuted() && !force) {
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
      speakLive(spoken, token, null, onEnd);
    } else {
      speakDevice(spoken, token, null, onEnd);
    }
  }

  function speakSynced(cues, opts) {
    opts = opts || {};
    const force = opts.force !== false;
    const onEnd = opts.onEnd || null;
    if (!Array.isArray(cues) || !cues.length) {
      if (onEnd) setTimeout(onEnd, 200);
      return;
    }

    const plan = buildCuePlan(cues, opts);
    lastText = plan.fullSpoken;

    if ((!enabled && !force) || (MathBank.sound && MathBank.sound.isMuted() && !force)) {
      if (plan.onStart) plan.onStart();
      if (plan.onCue) plan.onCue(0);
      if (onEnd) setTimeout(onEnd, 900);
      return;
    }

    speakToken++;
    const token = speakToken;

    if (shouldUseLive()) {
      speakLive(plan.fullSpoken, token, plan, onEnd);
    } else {
      speakDevice(plan.fullSpoken, token, plan, onEnd);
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
    if (typeof patch.deviceVoice === 'string') liveCfg.deviceVoice = patch.deviceVoice.trim();
    saveLiveConfig();
    if (prevKey !== getEffectiveApiKey() || prevVoice !== liveCfg.voice || liveCfg.engine === 'device') {
      if (prevKey !== getEffectiveApiKey()) liveModelIdx = 0;
      closeLiveSocket();
    }
    emitStatus();
  }

  function speakChoice(choiceText, opts) {
    opts = opts || {};
    if (opts.muted) return false;
    if (opts.respectSoundMute && MathBank.sound && typeof MathBank.sound.isMuted === 'function' && MathBank.sound.isMuted()) {
      return false;
    }
    const spoken = prepareChoiceForSpeech(choiceText);
    if (!spoken) return false;

    stop();
    const savedLast = lastText;
    speak(spoken, true);
    lastText = savedLast;
    return true;
  }

  loadLiveConfig();

  MathBank.speech = {
    VOICES: VOICES,
    speak: speak,
    speakChoice: speakChoice,
    getPromptSpeechText: getPromptSpeechText,
    cleanForSpeech: cleanForSpeech,
    prepareChoiceForSpeech: prepareChoiceForSpeech,
    shouldSpeakChoice: shouldSpeakChoice,
    speakSynced: speakSynced,
    replay: function () { if (lastText) speak(lastText, true); },
    stop: stop,
    isEnabled: function () { return enabled; },
    setEnabled: function (v) { enabled = !!v; if (!enabled) stop(); },
    toggle: function () { enabled = !enabled; if (!enabled) stop(); return enabled; },
    getDeviceVoices: getDeviceVoices,
    pickKoreanVoice: pickKoreanVoice,
    getLiveConfig: function () {
      return {
        apiKey: liveCfg.apiKey,
        effectiveApiKey: getEffectiveApiKey(),
        sharedKey: isUsingSharedKey(),
        voice: liveCfg.voice,
        engine: liveCfg.engine,
        deviceVoice: liveCfg.deviceVoice
      };
    },
    setLiveConfig: setLiveConfig,
    getStatus: getStatus,
    onStatusChange: function (cb) {
      if (typeof cb === 'function') statusListeners.push(cb);
    }
  };
})(window);
