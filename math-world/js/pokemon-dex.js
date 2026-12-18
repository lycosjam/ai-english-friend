/* =========================================================
   js/pokemon-dex.js · 포켓몬 영단어 커리큘럼 · TTS · 실물 3D 틸트 홀로그램 도감
   - ../poket_eng/data/pokedex.js (300종 포켓몬 · 11종 속성 · 아트워크 · 울음소리) 무수정 재활용
   - ../poket_eng/data/words.js (초등 영단어 · 유사 오답 · 스티커 로더) 무수정 재활용
   - ../poket_eng/core/battle.js (buildExMaskData 핵심 파닉스 빈칸) 무수정 재활용
   ========================================================= */
import {
  POKEDEX,
  TYPES,
  DEX_MAP,
  pokeArtUrl,
  pokeCryUrl,
  POKEBALL_SVG,
  isTypeSuperEffective
} from '../../poket_eng/data/pokedex.js';
import {
  STARTER_WORDS,
  allWords,
  tryLoadCsvWords,
  buildStage3Choices,
  setStickerImg,
  energyBadgeSvg,
  shuffle,
  isSynonym,
  loadLocalStickers
} from '../../poket_eng/data/words.js';
import { buildExMaskData } from '../../poket_eng/core/battle.js';

const WorldApp = (window.WorldApp = window.WorldApp || {});

/* 오프라인에서도 1·2학년 파닉스·주제·사이트워드·동사 커리큘럼이 풍부하도록 보충 단어 */
const EXTRA_CORE_WORDS = [
  { id: 101, word: 'cake', meaning: '케이크', phonics: '매직 e (a_e)', topic: '04 · 맛있는 음식', sentEn: 'I like sweet {{cake}}.', sentKo: '나는 달콤한 케이크를 좋아해요.', img: 'cake' },
  { id: 102, word: 'milk', meaning: '우유', phonics: '단모음 i (/ɪ/)', topic: '04 · 맛있는 음식', sentEn: 'Drink fresh {{milk}} every day.', sentKo: '매일 신선한 우유를 마셔요.', img: 'milk' },
  { id: 103, word: 'apple', meaning: '사과', phonics: '단모음 a (/æ/)', topic: '04 · 맛있는 음식', sentEn: 'This red {{apple}} is yummy.', sentKo: '이 빨간 사과는 맛있어요.', img: 'apple' },
  { id: 104, word: 'bread', meaning: '빵', phonics: '이중모음 ea (/e/)', topic: '04 · 맛있는 음식', sentEn: 'I eat warm {{bread}}.', sentKo: '나는 따뜻한 빵을 먹어요.', img: 'bread' },
  { id: 105, word: 'book', meaning: '책', phonics: '이중모음 oo 단음 (/ʊ/)', topic: '05 · 학교와 자연', sentEn: 'Open your {{book}} now.', sentKo: '지금 책을 펴 보세요.', img: 'book' },
  { id: 106, word: 'tree', meaning: '나무', phonics: '이중모음 ee (/iː/)', topic: '05 · 학교와 자연', sentEn: 'A tall {{tree}} is green.', sentKo: '키 큰 나무가 초록색이에요.', img: 'tree' },
  { id: 107, word: 'star', meaning: '별', phonics: 'R통제 ar (/ɑːr/)', topic: '05 · 학교와 자연', sentEn: 'Look at the bright {{star}}.', sentKo: '밝은 별을 보세요.', img: 'star' },
  { id: 108, word: 'rain', meaning: '비', phonics: '이중모음 ai (/eɪ/)', topic: '05 · 학교와 자연', sentEn: 'I like the cool {{rain}}.', sentKo: '나는 시원한 비가 좋아요.', img: 'rain' },
  { id: 109, word: 'ship', meaning: '배', phonics: '이중자음 sh (/ʃ/)', topic: '05 · 학교와 자연', sentEn: 'The big {{ship}} sails fast.', sentKo: '큰 배가 빨리 항해해요.', img: 'ship' },
  { id: 110, word: 'bike', meaning: '자전거', phonics: '매직 e (i_e)', topic: '05 · 학교와 자연', sentEn: 'I ride my blue {{bike}}.', sentKo: '나는 파란 자전거를 타요.', img: 'bike' },
  { id: 111, word: 'run', meaning: '달리다', phonics: '단모음 u (/ʌ/)', topic: '⚡ 기초 동사', sentEn: 'I can {{run}} very fast.', sentKo: '나는 아주 빨리 달릴 수 있어요.', img: 'run' },
  { id: 112, word: 'jump', meaning: '점프하다', phonics: '단모음 u (/ʌ/)', topic: '⚡ 기초 동사', sentEn: 'Frogs {{jump}} very high.', sentKo: '개구리는 아주 높이 점프해요.', img: 'jump' },
  { id: 113, word: 'swim', meaning: '수영하다', phonics: '단모음 i (/ɪ/)', topic: '⚡ 기초 동사', sentEn: 'Ducks {{swim}} in the pond.', sentKo: '오리는 연못에서 수영해요.', img: 'swim' },
  { id: 114, word: 'play', meaning: '놀다', phonics: '이중모음 ay (/eɪ/)', topic: '⚡ 기초 동사', sentEn: 'Let us {{play}} soccer now.', sentKo: '지금 축구를 하며 놀자.', img: 'play' },
  { id: 115, word: 'read', meaning: '읽다', phonics: '이중모음 ea (/iː/)', topic: '⚡ 기초 동사', sentEn: 'I {{read}} a fun story.', sentKo: '나는 재미있는 이야기를 읽어요.', img: 'read' }
];

let wordsReady = false;
let mergedWordPool = [];
let enVoice = null;
let koVoice = null;

function initVoices() {
  if (!('speechSynthesis' in window)) return;
  const vs = window.speechSynthesis.getVoices() || [];
  enVoice =
    vs.find((v) => /en-US/i.test(v.lang) && /Samantha|Aria|Jenny|Zira|Female|Google US English/i.test(v.name)) ||
    vs.find((v) => /en-US/i.test(v.lang) && /Google|Natural/i.test(v.name)) ||
    vs.find((v) => /^en-US/i.test(v.lang)) ||
    vs.find((v) => /^en/i.test(v.lang)) ||
    null;
  koVoice =
    (window.MathBank && window.MathBank.speech && typeof window.MathBank.speech.pickKoreanVoice === 'function' && window.MathBank.speech.pickKoreanVoice()) ||
    vs.find((v) => /ko-KR/i.test(v.lang) && /Yuna|Sora|Female|Google/i.test(v.name)) ||
    vs.find((v) => /^ko/i.test(v.lang)) ||
    null;
}
if ('speechSynthesis' in window) {
  initVoices();
  window.speechSynthesis.onvoiceschanged = initVoices;
}

function isMuted() {
  const s = WorldApp.state && WorldApp.state.get ? WorldApp.state.get() : null;
  return !!(s && s.settings && s.settings.muted);
}

export function cleanWordText(t) {
  return String(t || '').replace(/\{\{/g, '').replace(/\}\}/g, '').replace(/\([^)]*\)/g, '').trim();
}

/* ===================== 전역 TTS 재생 중 버튼 잠금 관리 ===================== */
let _ttsBusy = false;
let _seqToken = 0;
const _ttsListeners = new Set();

function applyTtsLockDom(locked) {
  const root = document.getElementById('world-modal-root');
  if (root) root.classList.toggle('pk-tts-locked', !!locked);
}

function setTtsBusy(flag) {
  const next = !!flag;
  _ttsBusy = next;
  applyTtsLockDom(next);
  _ttsListeners.forEach((cb) => {
    try { cb(next); } catch (_) {}
  });
}

export function isSpeaking() {
  return _ttsBusy;
}

export function onSpeakingChange(cb) {
  if (typeof cb !== 'function') return () => {};
  _ttsListeners.add(cb);
  return () => _ttsListeners.delete(cb);
}

/* ===================== 공유 Google Gemini Live TTS 엔진 (영어 + 한국어 통합) ===================== */
const PkLiveTts = (() => {
  const LIVE_MODELS = ['gemini-3.8-live', 'gemini-2.5-flash-native-audio-preview-12-2025'];
  const KEY_STORES = [
    'mathbank_live_tts_v1',
    'mathbank2_live_tts_v1',
    'mathbank1_live_tts_v1',
    'tent_reader_live_v3',
    'gaenyeom_live_tts_v1'
  ];
  const IDB_NAME = 'word_live_tts_cache_v1';
  const IDB_STORE = 'audio';
  const MAX_TURNS_BEFORE_REFRESH = 14;

  let modelIdx = 0;
  let ws = null;
  let setupDone = false;
  let turnCount = 0;
  let outCtx = null;
  let playAt = 0;
  let activeSources = [];
  let activeHtmlAudio = null;
  let activeAudioUrl = '';
  let activeSeq = 0;
  let activeOnEnd = null;
  let activeOnEndCalled = false;
  let turnInFlight = false;
  let activeTurnSeq = 0;
  let activeTurnReq = null;
  let discarding = false;
  let receivedAudio = false;
  let activeCacheKey = '';
  let rawChunks = [];
  let queuedReq = null;
  let turnWatchdog = null;
  let connectWatchdog = null;
  let fallbackTimer = null;
  let fallbackDelayTimer = null;
  let lastUsedKey = '';
  let lastUsedVoice = 'Aoede';

  const memCache = new Map();
  let idbPromise = null;

  function readSharedLiveCfg() {
    let apiKey = '';
    let voice = 'Aoede';
    let engine = 'auto';
    let engineSet = false;
    let voiceSet = false;
    try {
      const sp = window.MathBank && window.MathBank.speech;
      if (sp && typeof sp.getLiveConfig === 'function') {
        const sc = sp.getLiveConfig();
        if (sc) {
          if (sc.engine === 'device' || sc.engine === 'auto') {
            engine = sc.engine;
            engineSet = true;
          }
          if (sc.voice === 'Puck' || sc.voice === 'Aoede') {
            voice = sc.voice;
            voiceSet = true;
          }
          const ek = String(sc.effectiveApiKey || sc.apiKey || '').trim();
          if (ek) apiKey = ek;
        }
      }
    } catch (_) {}
    for (let i = 0; i < KEY_STORES.length; i++) {
      try {
        const raw = window.localStorage.getItem(KEY_STORES[i]);
        if (!raw) continue;
        const parsed = JSON.parse(raw);
        if (!parsed || typeof parsed !== 'object') continue;
        if (!engineSet && i <= 1 && (parsed.engine === 'device' || parsed.engine === 'auto')) {
          engine = parsed.engine;
          engineSet = true;
        }
        if (!voiceSet) {
          if (parsed.voice === 'Puck' || parsed.voice === 'male') { voice = 'Puck'; voiceSet = true; }
          else if (parsed.voice === 'Aoede' || parsed.voice === 'female') { voice = 'Aoede'; voiceSet = true; }
        }
        const k = String(parsed.apiKey || '').trim();
        if (k && !apiKey) apiKey = k;
      } catch (_) {}
    }
    return { apiKey, voice, engine };
  }

  function wsUrl(k) {
    return `wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContent?key=${encodeURIComponent(k)}`;
  }

  function openDB() {
    if (idbPromise) return idbPromise;
    idbPromise = new Promise((res, rej) => {
      if (!('indexedDB' in window)) return rej(new Error('no-idb'));
      const req = indexedDB.open(IDB_NAME, 1);
      req.onupgradeneeded = () => {
        if (!req.result.objectStoreNames.contains(IDB_STORE)) {
          const st = req.result.createObjectStore(IDB_STORE, { keyPath: 'key' });
          st.createIndex('ts', 'ts', { unique: false });
        }
      };
      req.onsuccess = () => res(req.result);
      req.onerror = () => rej(req.error);
    }).catch(() => null);
    return idbPromise;
  }

  async function getCached(key) {
    if (memCache.has(key)) return memCache.get(key);
    try {
      const db = await openDB();
      if (!db) return null;
      const rec = await new Promise((res) => {
        const req = db.transaction(IDB_STORE, 'readonly').objectStore(IDB_STORE).get(key);
        req.onsuccess = () => res(req.result || null);
        req.onerror = () => res(null);
      });
      if (rec && rec.pcm) {
        const b = rec.pcm instanceof Uint8Array ? rec.pcm : new Uint8Array(rec.pcm);
        if (b.byteLength > 0) {
          memCache.set(key, b);
          return b;
        }
      }
    } catch (_) {}
    return null;
  }

  async function saveCached(key, chunks) {
    let tot = 0;
    for (const c of chunks) tot += c.byteLength;
    if (tot < 160) return;
    const merged = new Uint8Array(tot);
    let off = 0;
    for (const c of chunks) { merged.set(c, off); off += c.byteLength; }
    memCache.set(key, merged);
    try {
      const db = await openDB();
      if (!db) return;
      const tx = db.transaction(IDB_STORE, 'readwrite');
      tx.objectStore(IDB_STORE).put({ key, pcm: merged.buffer.slice(0), ts: Date.now() });
    } catch (_) {}
  }

  function ensureCtx() {
    if (!outCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) outCtx = new AC({ sampleRate: 24000 });
    }
    if (outCtx && outCtx.state === 'suspended') {
      outCtx.resume().catch(() => {});
    }
    return outCtx;
  }

  function finishUtterance(seq) {
    if (seq !== activeSeq || activeOnEndCalled) return;
    activeOnEndCalled = true;
    const cb = activeOnEnd;
    activeOnEnd = null;
    if (cb) {
      try { cb(); } catch (_) {}
    }
  }

  function stopAudioOnly() {
    clearTimeout(fallbackTimer);
    clearTimeout(fallbackDelayTimer);
    fallbackDelayTimer = null;
    activeSources.forEach((s) => { try { s.onended = null; s.stop(); } catch (_) {} });
    activeSources = [];
    if (activeHtmlAudio) {
      try {
        activeHtmlAudio.onended = null;
        activeHtmlAudio.onerror = null;
        activeHtmlAudio.pause();
        activeHtmlAudio.src = '';
      } catch (_) {}
      activeHtmlAudio = null;
    }
    if (activeAudioUrl) {
      try { URL.revokeObjectURL(activeAudioUrl); } catch (_) {}
      activeAudioUrl = '';
    }
    if (outCtx) playAt = outCtx.currentTime;
    try { if ('speechSynthesis' in window) window.speechSynthesis.cancel(); } catch (_) {}
  }

  function pcmToWavBlob(pcmBytes, sampleRate) {
    const sr = sampleRate || 24000;
    const dataLen = pcmBytes.byteLength;
    const buf = new ArrayBuffer(44 + dataLen);
    const dv = new DataView(buf);
    const writeStr = (off, s) => { for (let i = 0; i < s.length; i++) dv.setUint8(off + i, s.charCodeAt(i)); };
    writeStr(0, 'RIFF');
    dv.setUint32(4, 36 + dataLen, true);
    writeStr(8, 'WAVE');
    writeStr(12, 'fmt ');
    dv.setUint32(16, 16, true);
    dv.setUint16(20, 1, true);
    dv.setUint16(22, 1, true);
    dv.setUint32(24, sr, true);
    dv.setUint32(28, sr * 2, true);
    dv.setUint16(32, 2, true);
    dv.setUint16(34, 16, true);
    writeStr(36, 'data');
    dv.setUint32(40, dataLen, true);
    new Uint8Array(buf, 44).set(pcmBytes);
    return new Blob([buf], { type: 'audio/wav' });
  }

  function concatU8(chunks) {
    let total = 0;
    for (const c of chunks) total += c.byteLength;
    const out = new Uint8Array(total);
    let off = 0;
    for (const c of chunks) {
      out.set(c, off);
      off += c.byteLength;
    }
    return out;
  }

  function playPcmPitchPreserved(pcmBytes, seq, rate) {
    if (seq !== activeSeq || !pcmBytes || !pcmBytes.byteLength) return;
    const r = Math.max(0.5, Math.min(1.0, Number(rate) || 1.0));
    const blob = pcmToWavBlob(pcmBytes, 24000);
    const url = URL.createObjectURL(blob);
    const audio = new Audio(url);
    audio.preservesPitch = true;
    audio.mozPreservesPitch = true;
    audio.webkitPreservesPitch = true;
    audio.playbackRate = r;
    activeHtmlAudio = audio;
    activeAudioUrl = url;
    const done = () => {
      if (activeHtmlAudio === audio) {
        activeHtmlAudio = null;
      }
      if (activeAudioUrl === url) {
        try { URL.revokeObjectURL(url); } catch (_) {}
        activeAudioUrl = '';
      }
      if (seq === activeSeq) finishUtterance(seq);
    };
    audio.onended = done;
    audio.onerror = done;
    audio.play().catch(done);
  }

  function pcmToF32(bytes) {
    const len = bytes.byteLength >> 1;
    const f32 = new Float32Array(len);
    const dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    for (let i = 0; i < len; i++) f32[i] = dv.getInt16(i * 2, true) / 32768;
    return f32;
  }

  function b64ToU8(b64) {
    const bin = atob(b64);
    const a = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i);
    return a;
  }

  function getEnTtsRate() {
    try {
      const fn = window.WorldApp && window.WorldApp.state && window.WorldApp.state.getEnglishTtsRate;
      const r = typeof fn === 'function' ? Number(fn()) : 1.0;
      if (Number.isFinite(r) && r >= 0.5 && r <= 1.0) return r;
    } catch (_) {}
    return 1.0;
  }

  function schedF32(f32, seq, isCached) {
    if (seq !== activeSeq || !f32.length) return;
    const ctx = ensureCtx();
    if (!ctx) { finishUtterance(seq); return; }
    const buf = ctx.createBuffer(1, f32.length, 24000);
    buf.getChannelData(0).set(f32);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.connect(ctx.destination);
    const now = ctx.currentTime;
    if (playAt < now + 0.005) playAt = now + (isCached ? 0.015 : 0.045);
    src.start(playAt);
    playAt += buf.duration;
    activeSources.push(src);
    src.onended = () => {
      activeSources = activeSources.filter((s) => s !== src);
      if (seq === activeSeq && activeSources.length === 0 && (isCached || !turnInFlight)) {
        finishUtterance(seq);
      }
    };
  }

  function fallbackSpeak(req) {
    if (!req || req.seq !== activeSeq) return;
    stopAudioOnly();
    if (!('speechSynthesis' in window)) {
      setTimeout(() => finishUtterance(req.seq), 250);
      return;
    }

    const segs = req.kind === 'mixed'
      ? splitMixedSegments(req.rawText || req.clean)
      : [{ text: req.clean, lang: req.kind === 'ko' ? 'ko' : 'en' }];

    if (!segs.length) {
      finishUtterance(req.seq);
      return;
    }

    const speakSegAt = (idx) => {
      if (req.seq !== activeSeq) return;
      if (idx >= segs.length) {
        finishUtterance(req.seq);
        return;
      }
      const seg = segs[idx];
      let done = false;
      const nextFn = () => {
        if (done) return;
        done = true;
        clearTimeout(fallbackTimer);
        if (req.seq !== activeSeq) return;
        speakSegAt(idx + 1);
      };
      try {
        const u = new SpeechSynthesisUtterance(seg.text);
        const isKo = seg.lang === 'ko';
        u.lang = isKo ? 'ko-KR' : 'en-US';
        if (isKo && koVoice) u.voice = koVoice;
        else if (!isKo && enVoice) u.voice = enVoice;
        u.rate = isKo ? 0.96 : getEnTtsRate();
        u.pitch = 1.03;
        u.onend = nextFn;
        u.onerror = nextFn;
        window.speechSynthesis.speak(u);
        const baseMs = Math.max(1500, Math.min(6000, seg.text.length * 145 + 1100));
        fallbackTimer = setTimeout(nextFn, Math.round(baseMs / Math.max(0.5, u.rate)));
      } catch (_) {
        nextFn();
      }
    };

    fallbackDelayTimer = setTimeout(() => {
      fallbackDelayTimer = null;
      speakSegAt(0);
    }, 60);
  }

  function closeSocket() {
    clearTimeout(connectWatchdog);
    clearTimeout(turnWatchdog);
    const s = ws;
    ws = null;
    setupDone = false;
    turnInFlight = false;
    discarding = false;
    activeTurnReq = null;
    if (s) { try { s.close(1000); } catch (_) {} }
  }

  function retryOrFallback(req, cfg) {
    if (!req || req.seq !== activeSeq) return;
    if (!req.retried && cfg && cfg.apiKey && cfg.engine !== 'device' && (typeof navigator === 'undefined' || navigator.onLine !== false)) {
      req.retried = true;
      closeSocket();
      queuedReq = req;
      if (connect(cfg)) return;
      queuedReq = null;
    }
    fallbackSpeak(req);
  }

  function dispatchTurn(req, cfg) {
    if (!req || req.seq !== activeSeq) return;
    if (!ws || ws.readyState !== WebSocket.OPEN || !setupDone) {
      queuedReq = req;
      connect(cfg);
      return;
    }
    stopAudioOnly();
    turnInFlight = true;
    discarding = false;
    receivedAudio = false;
    activeTurnSeq = req.seq;
    activeTurnReq = req;
    activeCacheKey = req.cacheKey;
    rawChunks = [];
    const prefix = req.kind === 'ko'
      ? 'TTS_KO:'
      : (req.kind === 'mixed' ? 'TTS_MIXED:' : (req.kind === 'sentence' ? 'TTS_SENTENCE:' : 'TTS_WORD:'));
    clearTimeout(turnWatchdog);
    turnWatchdog = setTimeout(() => {
      if (!turnInFlight || activeTurnSeq !== req.seq) return;
      turnInFlight = false;
      activeTurnReq = null;
      if (!receivedAudio && req.seq === activeSeq) retryOrFallback(req, cfg);
    }, 5200);
    try {
      ws.send(JSON.stringify({
        clientContent: {
          turns: [{ role: 'user', parts: [{ text: `[Voice:${cfg.voice}] ${prefix} ${req.clean}` }] }],
          turnComplete: true
        }
      }));
    } catch (_) {
      turnInFlight = false;
      activeTurnReq = null;
      retryOrFallback(req, cfg);
    }
  }

  function connect(cfg) {
    if (!cfg || !cfg.apiKey) return false;
    if (lastUsedKey !== cfg.apiKey || lastUsedVoice !== cfg.voice) {
      closeSocket();
      lastUsedKey = cfg.apiKey;
      lastUsedVoice = cfg.voice;
      modelIdx = 0;
    }
    if (ws && (ws.readyState === WebSocket.OPEN || ws.readyState === WebSocket.CONNECTING)) return true;

    const activeModel = LIVE_MODELS[modelIdx] || LIVE_MODELS[0];
    let sock;
    try { sock = new WebSocket(wsUrl(cfg.apiKey)); } catch (_) { return false; }
    ws = sock;
    setupDone = false;
    clearTimeout(connectWatchdog);
    connectWatchdog = setTimeout(() => {
      if (ws === sock && !setupDone) {
        const p = queuedReq;
        queuedReq = null;
        closeSocket();
        if (p && p.seq === activeSeq) retryOrFallback(p, cfg);
      }
    }, 5500);

    sock.onopen = () => {
      if (ws !== sock) return;
      turnCount = 0;
      const voiceDesc = cfg.voice === 'Puck'
        ? 'warm, clear young male native American English & Korean elementary teacher (Puck)'
        : 'warm, clear young female native American English & Korean elementary teacher (Aoede)';
      try {
        sock.send(JSON.stringify({
          setup: {
            model: 'models/' + activeModel,
            generationConfig: {
              responseModalities: ['AUDIO'],
              speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: cfg.voice } } }
            },
            systemInstruction: {
              parts: [{
                text: `You are a pure native TTS narrator (${voiceDesc}). Never greet, explain, or add commentary. Read ONLY the exact text after TTS_WORD:, TTS_SENTENCE:, TTS_KO:, or TTS_MIXED: once clearly at a natural pace for elementary students and stop immediately. For TTS_MIXED:, pronounce Korean parts in natural Korean and English words in natural native American English seamlessly in a single smooth utterance.`
              }]
            }
          }
        }));
      } catch (_) {
        const p = queuedReq;
        queuedReq = null;
        closeSocket();
        if (p && p.seq === activeSeq) retryOrFallback(p, cfg);
      }
    };

    sock.onmessage = async (ev) => {
      if (ws !== sock) return;
      let raw = ev.data;
      if (raw instanceof Blob) raw = await raw.text();
      if (ws !== sock) return;
      let msg;
      try { msg = JSON.parse(raw); } catch (_) { return; }
      if (msg.error) {
        const p = activeTurnReq || queuedReq;
        queuedReq = null;
        closeSocket();
        if (p && p.seq === activeSeq && !receivedAudio) retryOrFallback(p, cfg);
        return;
      }
      if (msg.setupComplete) {
        clearTimeout(connectWatchdog);
        setupDone = true;
        if (queuedReq) {
          const r = queuedReq;
          queuedReq = null;
          dispatchTurn(r, cfg);
        }
        return;
      }
      const sc = msg.serverContent;
      if (!sc) return;
      if (discarding) {
        if (sc.turnComplete) {
          discarding = false;
          turnInFlight = false;
          if (queuedReq) {
            const r = queuedReq;
            queuedReq = null;
            dispatchTurn(r, cfg);
          }
        }
        return;
      }
      for (const part of (sc.modelTurn && sc.modelTurn.parts) || []) {
        if (part.inlineData && String(part.inlineData.mimeType || '').startsWith('audio/pcm') && part.inlineData.data) {
          receivedAudio = true;
          clearTimeout(turnWatchdog);
          const bytes = b64ToU8(part.inlineData.data);
          const playRate = (activeTurnReq && (activeTurnReq.kind === 'ko' || activeTurnReq.kind === 'mixed')) ? 1.0 : getEnTtsRate();
          if (activeCacheKey || playRate < 0.99) rawChunks.push(bytes);
          if (activeTurnSeq === activeSeq && playRate >= 0.99) {
            schedF32(pcmToF32(bytes), activeTurnSeq, false);
          }
        }
      }
      if (sc.turnComplete) {
        clearTimeout(turnWatchdog);
        turnCount += 1;
        const fSeq = activeTurnSeq;
        const fReq = activeTurnReq;
        const had = receivedAudio;
        const sk = activeCacheKey;
        const ch = rawChunks.slice();
        const playRate = (fReq && (fReq.kind === 'ko' || fReq.kind === 'mixed')) ? 1.0 : getEnTtsRate();
        turnInFlight = false;
        activeTurnReq = null;
        activeCacheKey = '';
        rawChunks = [];
        if (sk && ch.length && fSeq === activeSeq) saveCached(sk, ch);
        if (queuedReq) {
          const r = queuedReq;
          queuedReq = null;
          dispatchTurn(r, cfg);
          return;
        }
        if (turnCount >= MAX_TURNS_BEFORE_REFRESH) {
          closeSocket();
        }
        if (fSeq === activeSeq) {
          if (!had && fReq) retryOrFallback(fReq, cfg);
          else if (playRate < 0.99 && ch.length) playPcmPitchPreserved(concatU8(ch), fSeq, playRate);
          else if (activeSources.length === 0) finishUtterance(fSeq);
        }
      }
    };

    sock.onerror = () => {
      if (ws !== sock) return;
      if (!setupDone && modelIdx + 1 < LIVE_MODELS.length) return;
      const p = activeTurnReq || queuedReq;
      queuedReq = null;
      closeSocket();
      if (p && p.seq === activeSeq && !receivedAudio) retryOrFallback(p, cfg);
    };

    sock.onclose = (ev) => {
      if (ws !== sock) return;
      const wasSetup = setupDone;
      const p = activeTurnReq || queuedReq;
      queuedReq = null;
      closeSocket();
      if (!wasSetup && ev && ev.code !== 1000 && modelIdx + 1 < LIVE_MODELS.length) {
        modelIdx += 1;
        if (p && p.seq === activeSeq) {
          queuedReq = p;
          if (!connect(cfg)) { queuedReq = null; fallbackSpeak(p); }
        }
        return;
      }
      if (p && p.seq === activeSeq && !receivedAudio) retryOrFallback(p, cfg);
    };
    return true;
  }

  function canUseLive() {
    const cfg = readSharedLiveCfg();
    return cfg.engine !== 'device' && !!cfg.apiKey && typeof WebSocket === 'function' &&
      (typeof navigator === 'undefined' || navigator.onLine !== false);
  }

  async function speak(text, lang, onEnd, opts) {
    const clean = (opts && opts.preserveParens)
      ? String(text || '').replace(/\{\{|\}\}/g, '').replace(/[()（）]/g, ' ').replace(/\s+/g, ' ').trim()
      : cleanWordText(text);
    const done = () => { if (typeof onEnd === 'function') onEnd(); };
    if (!clean || isMuted()) {
      stop();
      setTimeout(done, 150);
      return;
    }
    const kind = lang === 'ko'
      ? 'ko'
      : (lang === 'mixed' ? 'mixed' : (clean.includes(' ') ? 'sentence' : 'word'));
    const mySeq = ++activeSeq;
    activeOnEnd = done;
    activeOnEndCalled = false;
    stopAudioOnly();
    queuedReq = null;
    if (turnInFlight) { discarding = true; activeCacheKey = ''; rawChunks = []; }

    const cfg = readSharedLiveCfg();
    const activeModel = LIVE_MODELS[modelIdx] || LIVE_MODELS[0];
    const cacheKey = `v1|${activeModel}|${cfg.voice}|0.8|${kind}|${kind === 'word' ? clean.toLowerCase() : clean}`;
    const req = { seq: mySeq, clean, rawText: (opts && opts.rawText) || text, kind, cacheKey, retried: false };

    if (cfg.engine !== 'device' && cfg.apiKey) {
      const hit = await getCached(cacheKey);
      if (mySeq !== activeSeq || isMuted()) return;
      if (hit && hit.byteLength > 0) {
        const playRate = (kind === 'ko' || kind === 'mixed') ? 1.0 : getEnTtsRate();
        if (playRate < 0.99) {
          playPcmPitchPreserved(hit, mySeq, playRate);
        } else {
          ensureCtx();
          schedF32(pcmToF32(hit), mySeq, true);
        }
        if (!ws || ws.readyState === WebSocket.CLOSED) connect(cfg);
        return;
      }
      if (typeof navigator === 'undefined' || navigator.onLine !== false) {
        ensureCtx();
        if (ws && ws.readyState === WebSocket.OPEN && setupDone && lastUsedKey === cfg.apiKey && lastUsedVoice === cfg.voice) {
          if (turnInFlight) { discarding = true; queuedReq = req; return; }
          dispatchTurn(req, cfg);
          return;
        }
        queuedReq = req;
        if (connect(cfg)) return;
        queuedReq = null;
      }
    }
    fallbackSpeak(req);
  }

  function stop() {
    activeSeq += 1;
    activeOnEnd = null;
    activeOnEndCalled = true;
    queuedReq = null;
    if (turnInFlight) { discarding = true; activeCacheKey = ''; rawChunks = []; }
    stopAudioOnly();
  }

  return { speak, stop, canUseLive };
})();

let _seqPauseTimer = null;

function parseSpeakArgs(arg2, arg3) {
  let onEnd = null;
  let lockUi = true;
  if (typeof arg2 === 'function') {
    onEnd = arg2;
    if (arg3 && typeof arg3 === 'object' && arg3.lockUi === false) lockUi = false;
  } else if (arg2 && typeof arg2 === 'object') {
    if (typeof arg2.onEnd === 'function') onEnd = arg2.onEnd;
    if (arg2.lockUi === false) lockUi = false;
  }
  return { onEnd, lockUi };
}

function cleanMathSymbolsForSpeech(rawText) {
  let s = String(rawText == null ? '' : rawText);
  if (!s) return '';
  s = s.replace(/<[^>]+>/g, ' ');
  s = s.replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, '');
  s = s.replace(/\{\{|\}\}/g, '');
  s = s.replace(/[()（）]/g, ' ');

  const isMathBlank = /[+×÷=<>−]/.test(s) || /\d\s*□|□\s*\d/.test(s);
  if (isMathBlank) {
    s = s.replace(/□+/g, ' 네모 ');
  } else {
    s = s.replace(/([A-Za-z0-9가-힣])\s*(?:_{2,}|□+)\s*([A-Za-z0-9가-힣])/g, '$1, $2');
    s = s.replace(/([A-Za-z0-9가-힣])\s*(?:_{2,}|□+)\s*([.,!?])/g, '$1$2');
    s = s.replace(/_{2,}|□+/g, ' ');
  }
  s = s.replace(/(^|\s)_+(?=\s|$)/g, ' ');

  s = s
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
    .replace(/(\d)\s*km(?=$|[\s.,!?가-힣)])/gi, '$1킬로미터')
    .replace(/(\d)\s*mm(?=$|[\s.,!?가-힣)])/gi, '$1밀리미터')
    .replace(/(\d)\s*cm(?=$|[\s.,!?가-힣)])/gi, '$1센티미터')
    .replace(/(\d)\s*m(?=$|[\s.,!?가-힣)])/gi, '$1미터')
    .replace(/○/g, '동그라미')
    .replace(/÷/g, ' 나누기 ')
    .replace(/×/g, ' 곱하기 ')
    .replace(/\+/g, ' 더하기 ')
    .replace(/−/g, ' 빼기 ')
    .replace(/(\d)\s*-\s*(\d)/g, '$1 빼기 $2')
    .replace(/➜|→/g, ', ')
    .replace(/=/g, ' 는 ')
    .replace(/</g, ' 보다 작아요, ')
    .replace(/>/g, ' 보다 커요, ');

  return s.replace(/\s+/g, ' ').trim();
}

function normalizeForMixedSpeech(rawText) {
  let s = String(rawText == null ? '' : rawText);
  s = s.replace(/\{\{|\}\}/g, '');
  s = s.replace(/[()（）]/g, ' ');
  s = s.replace(/([A-Za-z0-9가-힣])\s*(?:_{2,}|□+)\s*([A-Za-z0-9가-힣])/g, '$1, $2');
  s = s.replace(/([A-Za-z0-9가-힣])\s*(?:_{2,}|□+)\s*([.,!?])/g, '$1$2');
  s = s.replace(/_{2,}|□+/g, ' ');
  s = s.replace(/(^|\s)_+(?=\s|$)/g, ' ');
  s = s.replace(/\s+/g, ' ').trim();
  return s;
}

export function splitMixedSegments(rawText) {
  const s = cleanMathSymbolsForSpeech(rawText);
  if (!s) return [];
  const enWordRe = /[A-Za-z]+(?:['’\-][A-Za-z]+)*/g;
  const rawParts = [];
  let lastIdx = 0;
  let m;
  while ((m = enWordRe.exec(s)) !== null) {
    if (m.index > lastIdx) {
      rawParts.push({ text: s.slice(lastIdx, m.index), isEnMatch: false });
    }
    rawParts.push({ text: m[0], isEnMatch: true });
    lastIdx = m.index + m[0].length;
  }
  if (lastIdx < s.length) {
    rawParts.push({ text: s.slice(lastIdx), isEnMatch: false });
  }

  const segments = [];
  let pendingEn = '';
  let pendingPunct = '';

  const flushEn = () => {
    const t = (pendingEn + pendingPunct).replace(/\s+/g, ' ').trim();
    if (t) segments.push({ text: t, lang: 'en' });
    pendingEn = '';
    pendingPunct = '';
  };

  for (let i = 0; i < rawParts.length; i++) {
    const part = rawParts[i];
    if (part.isEnMatch) {
      if (pendingEn) {
        const sep = pendingPunct.replace(/['"”’]/g, ' ');
        pendingEn = pendingEn + (sep || ' ') + part.text;
        pendingPunct = '';
      } else {
        pendingEn = part.text;
        pendingPunct = '';
      }
      continue;
    }

    const gap = part.text;
    const hasHangulOrMath = /[가-힣ㄱ-ㅎㅏ-ㅣ+×÷=<>%‰°]/.test(gap);
    const hasAnyContent = /[가-힣ㄱ-ㅎㅏ-ㅣ0-9+×÷=<>%‰°]/.test(gap);

    if (!hasAnyContent) {
      if (pendingEn) pendingPunct += gap;
      continue;
    }

    if (pendingEn && !hasHangulOrMath) {
      pendingPunct += gap;
      continue;
    }

    if (pendingEn) {
      const leadPunct = gap.match(/^(['"”’.,!?]+)\s*/);
      if (leadPunct) {
        pendingPunct += leadPunct[1].replace(/['"”’]/g, '');
        flushEn();
        const rest = gap.slice(leadPunct[0].length).trim();
        if (rest) segments.push({ text: rest, lang: 'ko' });
      } else {
        flushEn();
        const cleanedGap = gap.trim();
        if (cleanedGap) segments.push({ text: cleanedGap, lang: 'ko' });
      }
    } else {
      const cleanedGap = gap.trim();
      if (cleanedGap) segments.push({ text: cleanedGap, lang: 'ko' });
    }
  }
  if (pendingEn) flushEn();
  return segments;
}

export function stopSpeech() {
  _seqToken += 1;
  if (_seqPauseTimer) {
    clearTimeout(_seqPauseTimer);
    _seqPauseTimer = null;
  }
  PkLiveTts.stop();
  if (window.MathBank && window.MathBank.speech && window.MathBank.speech.stop) {
    try { window.MathBank.speech.stop(); } catch (_) {}
  }
  setTtsBusy(false);
}

/* 원어민 영어 발음 재생 (Google Gemini Live TTS 우선 + 기기 폴백 · 재생 중 버튼 자동 잠금) */
export function speakEnglish(text, arg2, arg3) {
  const { onEnd, lockUi } = parseSpeakArgs(arg2, arg3);
  const clean = cleanWordText(text);
  const done = () => { if (typeof onEnd === 'function') onEnd(); };
  stopSpeech();
  if (!clean || isMuted()) {
    if (onEnd) setTimeout(done, 160);
    return;
  }
  const myTok = ++_seqToken;
  if (lockUi) setTtsBusy(true);
  PkLiveTts.speak(clean, 'en', () => {
    if (myTok === _seqToken && lockUi) setTtsBusy(false);
    done();
  });
}

/* 한국어 음성 재생 (Google Gemini Live TTS 우선 + 기기 폴백 · 재생 중 버튼 자동 잠금) */
export function speakKorean(text, arg2, arg3) {
  const { onEnd, lockUi } = parseSpeakArgs(arg2, arg3);
  const clean = cleanMathSymbolsForSpeech(text);
  const done = () => { if (typeof onEnd === 'function') onEnd(); };
  stopSpeech();
  if (!clean || isMuted()) {
    if (onEnd) setTimeout(done, 140);
    return;
  }
  const myTok = ++_seqToken;
  if (lockUi) setTtsBusy(true);
  PkLiveTts.speak(clean, 'ko', () => {
    if (myTok === _seqToken && lockUi) setTtsBusy(false);
    done();
  }, { preserveParens: true });
}

/* 여러 음성을 순서대로 재생 (전체 시퀀스 동안 버튼 잠금 유지, lockUi: false 지원) */
export function speakSequence(items, arg2, arg3) {
  const { onEnd, lockUi } = parseSpeakArgs(arg2, arg3);
  const list = Array.isArray(items)
    ? items.filter((it) => it && (it.preserveParens ? normalizeForMixedSpeech(it.text) : cleanWordText(it.text)))
    : [];
  const finishAll = () => { if (typeof onEnd === 'function') onEnd(); };
  stopSpeech();
  if (!list.length || isMuted()) {
    if (onEnd) setTimeout(finishAll, 160);
    return;
  }
  const myTok = ++_seqToken;
  if (lockUi) setTtsBusy(true);

  const runIdx = (idx) => {
    if (myTok !== _seqToken || isMuted()) {
      if (myTok === _seqToken && lockUi) setTtsBusy(false);
      return;
    }
    if (idx >= list.length) {
      if (lockUi) setTtsBusy(false);
      finishAll();
      return;
    }
    const cur = list[idx];
    if (typeof cur.onStart === 'function') {
      try { cur.onStart(idx); } catch (_) {}
    }
    const lang = cur.lang === 'ko' ? 'ko' : (cur.lang === 'mixed' ? 'mixed' : 'en');
    const pauseMs = typeof cur.pauseMs === 'number' ? cur.pauseMs : 320;
    PkLiveTts.speak(cur.text, lang, () => {
      if (myTok !== _seqToken || isMuted()) {
        if (myTok === _seqToken && lockUi) setTtsBusy(false);
        return;
      }
      if (idx + 1 < list.length && pauseMs > 0) {
        _seqPauseTimer = setTimeout(() => {
          _seqPauseTimer = null;
          runIdx(idx + 1);
        }, pauseMs);
      } else {
        runIdx(idx + 1);
      }
    }, { preserveParens: !!cur.preserveParens });
  };
  runIdx(0);
}

/* 한·영·수학 혼합 텍스트: AI Live TTS는 1회 통발화, 기기 TTS는 언어별 분할 순차 재생 */
export function speakMixed(text, arg2, arg3) {
  const { onEnd, lockUi } = parseSpeakArgs(arg2, arg3);
  const segs = splitMixedSegments(text);
  const done = () => { if (typeof onEnd === 'function') onEnd(); };
  if (!segs.length || isMuted()) {
    stopSpeech();
    if (onEnd) setTimeout(done, 140);
    return;
  }

  // 단일 언어(순수 영어 or 순수 한국어/수학)인 경우 바로 단일 발화
  if (segs.length === 1) {
    if (segs[0].lang === 'en') {
      speakEnglish(segs[0].text, { onEnd: done, lockUi });
    } else {
      speakKorean(segs[0].text, { onEnd: done, lockUi });
    }
    return;
  }

  // Gemini Live TTS 사용 가능 시 한·영 혼합 문장을 쪼개지 않고 1회 통발화
  if (PkLiveTts.canUseLive()) {
    const cleanFull = cleanMathSymbolsForSpeech(text);
    stopSpeech();
    if (!cleanFull || isMuted()) {
      if (onEnd) setTimeout(done, 140);
      return;
    }
    const myTok = ++_seqToken;
    if (lockUi) setTtsBusy(true);
    PkLiveTts.speak(cleanFull, 'mixed', () => {
      if (myTok === _seqToken && lockUi) setTtsBusy(false);
      done();
    }, { preserveParens: true, rawText: text });
    return;
  }

  // 기기 기본 TTS(오프라인/키 없음)는 언어별 세그먼트 분할 순차 발화
  const items = segs.map((seg, idx) => ({
    text: seg.text,
    lang: seg.lang,
    preserveParens: true,
    pauseMs: idx + 1 < segs.length ? 80 : 0
  }));
  speakSequence(items, { onEnd: done, lockUi });
}

export function playPokeCrySafe(id) {
  if (isMuted()) return;
  try {
    const a = new Audio(pokeCryUrl(id));
    a.volume = 0.34;
    a.play().catch(() => {});
  } catch (_) {}
}

let jsonWordBank = null;

function buildMergedPool() {
  let base;
  if (Array.isArray(jsonWordBank) && jsonWordBank.length > 0) {
    base = jsonWordBank.slice();
  } else {
    base = Array.isArray(allWords) && allWords.length ? allWords.slice() : STARTER_WORDS.slice();
  }
  const seen = new Set(base.map((w) => cleanWordText(w.word).toLowerCase()));
  EXTRA_CORE_WORDS.forEach((ew) => {
    const key = cleanWordText(ew.word).toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      base.push(ew);
    }
  });
  mergedWordPool = base;
}

export async function ensureWordBankReady() {
  if (wordsReady && mergedWordPool.length > 0) return mergedWordPool;
  try {
    await loadLocalStickers();
  } catch (_) {}

  // 1순위: 정적 words-852.json 최우선 로드 (quizPoolLoader 캐시 재활용)
  if (!jsonWordBank) {
    try {
      let loaded = null;
      if (WorldApp.quizPoolLoader && typeof WorldApp.quizPoolLoader.loadEnglishWords === 'function') {
        loaded = await WorldApp.quizPoolLoader.loadEnglishWords();
      } else {
        const res = await fetch('./data/english/words-852.json', { cache: 'no-cache' });
        if (res.ok) loaded = await res.json();
      }
      if (Array.isArray(loaded) && loaded.length > 0) {
        jsonWordBank = loaded;
      }
    } catch (_) {
      jsonWordBank = null;
    }
  }

  // 폴백: 정적 JSON 실패 시 기존 사용자 CSV / STARTER_WORDS + EXTRA_CORE_WORDS 사용
  if (!jsonWordBank) {
    let csvUrl = '';
    try {
      const raw = window.localStorage.getItem('word_day_app_cfg_v6');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.csvUrl) csvUrl = String(parsed.csvUrl).trim();
      }
    } catch (_) {}
    if (csvUrl) {
      try { await tryLoadCsvWords(csvUrl); } catch (_) {}
    }
  }

  buildMergedPool();
  wordsReady = true;
  return mergedWordPool;
}

function isSightOrVerb(w) {
  const top = String(w.topic || '');
  const ph = String(w.phonics || '');
  return top.includes('사이트워드') || top.includes('동사') || ph.includes('통암기') || ph.includes('관사');
}

function phonicsRank(w) {
  const ph = String(w.phonics || '');
  if (ph.includes('단모음')) return 1;
  if (ph.includes('매직')) return 2;
  if (ph.includes('이중모음') || ph.includes('모음 결합')) return 3;
  if (ph.includes('이중자음') || ph.includes('R통제')) return 4;
  return 5;
}

function topicRank(w) {
  const t = String(w.topic || '');
  if (t.includes('가족')) return 1;
  if (t.includes('몸')) return 2;
  if (t.includes('동물')) return 3;
  if (t.includes('음식')) return 4;
  if (t.includes('학교') || t.includes('자연')) return 5;
  return 6;
}

/* 1학년(파닉스 순) / 2학년(주제별 순) 커리큘럼 + 약 4~5단어마다 사이트워드·기초동사 1개 혼합 */
export function getCurriculumWords(grade) {
  if (!mergedWordPool.length) buildMergedPool();
  const g = Number(grade) === 2 ? 2 : 1;
  const specials = mergedWordPool.filter(isSightOrVerb);
  const regulars = mergedWordPool.filter((w) => !isSightOrVerb(w));

  regulars.sort((a, b) => {
    const ra = g === 1 ? phonicsRank(a) : topicRank(a);
    const rb = g === 1 ? phonicsRank(b) : topicRank(b);
    if (ra !== rb) return ra - rb;
    return (a.seq || a.id || 0) - (b.seq || b.id || 0);
  });

  const out = [];
  let spIdx = 0;
  for (let i = 0; i < regulars.length; i++) {
    out.push(regulars[i]);
    if ((i + 1) % 4 === 0 && spIdx < specials.length) {
      out.push(specials[spIdx++]);
    }
  }
  while (spIdx < specials.length) out.push(specials[spIdx++]);
  return out;
}

export function pokeHomeArtUrl(id) {
  return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/home/${id}.png`;
}

export function pokeImgFallbackAttr(id) {
  const art = pokeArtUrl(id).replace(/'/g, "\\'");
  const ball = POKEBALL_SVG.replace(/'/g, "\\'");
  return `onerror="if(!this.dataset.fb){this.dataset.fb='1';this.src='${art}';}else{this.onerror=null;this.src='${ball}';}"`;
}

export const ELEMENT_COLORS = {
  electric: { hex: '#FACC15', num: 0xFACC15, glow: '#FEF08A' },
  water:    { hex: '#38BDF8', num: 0x38BDF8, glow: '#BAE6FD' },
  fire:     { hex: '#F97316', num: 0xF97316, glow: '#FDBA74' },
  grass:    { hex: '#22C55E', num: 0x22C55E, glow: '#86EFAC' },
  psychic:  { hex: '#C084FC', num: 0xC084FC, glow: '#E9D5FF' },
  dragon:   { hex: '#6366F1', num: 0x6366F1, glow: '#A5B4FC' },
  ghost:    { hex: '#8B5CF6', num: 0x8B5CF6, glow: '#DDD6FE' },
  fighting: { hex: '#EF4444', num: 0xEF4444, glow: '#FCA5A5' },
  steel:    { hex: '#94A3B8', num: 0x94A3B8, glow: '#E2E8F0' },
  fairy:    { hex: '#F472B6', num: 0xF472B6, glow: '#FBCFE8' },
  dark:     { hex: '#64748B', num: 0x64748B, glow: '#CBD5E1' },
  normal:   { hex: '#E2E8F0', num: 0xE2E8F0, glow: '#F8FAFC' }
};

export function getElementColor(typeKey) {
  return ELEMENT_COLORS[typeKey] || ELEMENT_COLORS.normal;
}

export function getEvoStageLabel(p) {
  if (!p) return '기본';
  if (p.stage >= 2 || (p.stage === 1 && !p.evoTo)) return '최종진화';
  if (p.stage === 1) return '1진화';
  return '기본';
}

export function isBossPokemon(p) {
  if (!p) return false;
  return p.stage >= 2 || p.rarity === 'EX' || p.rarity === 'SR';
}

export function getMeaningForWord(wordText) {
  const key = cleanWordText(wordText).toLowerCase();
  if (!key) return '';
  if (!mergedWordPool.length) buildMergedPool();
  const hit = mergedWordPool.find((w) => cleanWordText(w.word).toLowerCase() === key);
  if (hit && hit.meaning) return hit.meaning;
  const hitExtra = EXTRA_CORE_WORDS.find((w) => cleanWordText(w.word).toLowerCase() === key);
  if (hitExtra && hitExtra.meaning) return hitExtra.meaning;
  const hitStart = STARTER_WORDS.find((w) => cleanWordText(w.word).toLowerCase() === key);
  return (hitStart && hitStart.meaning) || '';
}

export function getWordForCursor(grade, cursorIdx) {
  const list = getCurriculumWords(grade);
  if (!list.length) return { word: STARTER_WORDS[0], index: 0, cursorIdx: 0, total: 1 };
  const idx = ((Math.floor(Number(cursorIdx) || 0) % list.length) + list.length) % list.length;
  return { word: list[idx], index: idx, cursorIdx: idx, total: list.length };
}

/* 5스텝: 영단어 보고 비슷한 한글 뜻 4지선다 */
export function buildStep5Choices(targetWord) {
  if (!mergedWordPool.length) buildMergedPool();
  const raw = buildStage3Choices(targetWord);
  if (Array.isArray(raw) && raw.length === 4) {
    return raw.map((c) => ({
      meaning: c.meaning,
      isCorrect: c.word.toLowerCase() === targetWord.word.toLowerCase()
    }));
  }
  const picked = [{ meaning: targetWord.meaning, isCorrect: true }];
  for (const w of shuffle(mergedWordPool)) {
    if (picked.length >= 4) break;
    if (w.word.toLowerCase() === targetWord.word.toLowerCase()) continue;
    if (picked.some((p) => isSynonym(p.meaning, w.meaning))) continue;
    picked.push({ meaning: w.meaning, isCorrect: false });
  }
  return shuffle(picked);
}

/* 6스텝: 문장 속 빈칸에 들어갈 스펠링·뜻이 비슷한 영단어 4지선다 */
export function buildStep6Choices(targetWord) {
  if (!mergedWordPool.length) buildMergedPool();
  const targetClean = cleanWordText(targetWord.word);
  const tLow = targetClean.toLowerCase();
  const picked = [targetWord];
  const used = new Set([tLow]);

  const tryAdd = (cand) => {
    if (picked.length >= 4) return;
    const cLow = cleanWordText(cand.word).toLowerCase();
    if (!cLow || used.has(cLow)) return;
    if (isSynonym(cand.meaning, targetWord.meaning)) return;
    used.add(cLow);
    picked.push(cand);
  };

  // 1순위: 같은 주제 또는 비슷한 스펠링(길이 차이 <= 1, 첫 글자/끝 글자 유사)
  const scored = mergedWordPool
    .filter((w) => cleanWordText(w.word).toLowerCase() !== tLow)
    .map((w) => {
      const wl = cleanWordText(w.word).toLowerCase();
      let score = 0;
      if (w.topic === targetWord.topic) score += 3;
      if (Math.abs(wl.length - tLow.length) <= 1) score += 2;
      if (wl[0] === tLow[0] || wl[wl.length - 1] === tLow[tLow.length - 1]) score += 2;
      return { w, score: score + Math.random() };
    })
    .sort((a, b) => b.score - a.score);

  scored.forEach((it) => tryAdd(it.w));
  return shuffle(picked).map((w) => ({
    word: cleanWordText(w.word),
    meaning: w.meaning,
    isCorrect: cleanWordText(w.word).toLowerCase() === tLow
  }));
}

export function pickWildPokemon(ownedCardsMap = {}) {
  const r = Math.random();
  let rarity = 'C';
  if (r < 0.06) rarity = 'EX';
  else if (r < 0.22) rarity = 'SR';
  else if (r < 0.50) rarity = 'R';
  else rarity = 'C';

  const pool = POKEDEX.filter((p) => p.rarity === rarity);
  const unowned = pool.filter((p) => !ownedCardsMap[String(p.id)]);
  const source = unowned.length > 0 && Math.random() < 0.78 ? unowned : pool;
  return source[Math.floor(Math.random() * source.length)] || POKEDEX[0];
}

export function getPokemonById(id) {
  return DEX_MAP.get(Number(id)) || POKEDEX[0];
}

export function getTypeMeta(typeKey) {
  return TYPES[typeKey] || TYPES.normal;
}

/* ===================== 실물 TCG 퀄리티 3D 틸트 홀로그램 카드 (pokemon-cards-css 스타일) ===================== */
const RARITY_STYLES = {
  C:  { label: 'COMMON', short: 'C',  hp: 60,  power: 30,  stars: '●',   border: '#94A3B8', badge: '#64748B' },
  R:  { label: 'HOLO R', short: 'R',  hp: 90,  power: 50,  stars: '★',   border: '#38BDF8', badge: '#0284C7' },
  SR: { label: 'PRISM SR', short: 'SR', hp: 140, power: 90,  stars: '★★',  border: '#A855F7', badge: '#7C3AED' },
  EX: { label: 'FULL-ART EX', short: 'EX', hp: 220, power: 150, stars: '★★★', border: '#F59E0B', badge: '#D97706' }
};

const TYPE_CARD_THEMES = {
  electric: { bg1: '#FEF08A', bg2: '#F59E0B', bg3: '#B45309', ink: '#1E293B', frame: '#FACC15', artBg: 'radial-gradient(circle at 50% 42%, #FEF9C3 0%, #FACC15 55%, #B45309 100%)' },
  fire:     { bg1: '#FED7AA', bg2: '#F97316', bg3: '#9A3412', ink: '#1E293B', frame: '#FB923C', artBg: 'radial-gradient(circle at 50% 42%, #FFEDD5 0%, #F97316 55%, #7C2D12 100%)' },
  water:    { bg1: '#BAE6FD', bg2: '#0EA5E9', bg3: '#1E3A8A', ink: '#0F172A', frame: '#38BDF8', artBg: 'radial-gradient(circle at 50% 42%, #E0F2FE 0%, #0284C7 55%, #1E3A8A 100%)' },
  grass:    { bg1: '#BBF7D0', bg2: '#22C55E', bg3: '#14532D', ink: '#0F172A', frame: '#4ADE80', artBg: 'radial-gradient(circle at 50% 42%, #DCFCE7 0%, #16A34A 55%, #14532D 100%)' },
  psychic:  { bg1: '#E9D5FF', bg2: '#A855F7', bg3: '#4C1D95', ink: '#1E1B4B', frame: '#C084FC', artBg: 'radial-gradient(circle at 50% 42%, #F3E8FF 0%, #9333EA 55%, #3B0764 100%)' },
  ghost:    { bg1: '#DDD6FE', bg2: '#6D28D9', bg3: '#2E1065', ink: '#F8FAFC', frame: '#A78BFA', artBg: 'radial-gradient(circle at 50% 42%, #EDE9FE 0%, #6D28D9 55%, #1E1B4B 100%)' },
  dragon:   { bg1: '#C7D2FE', bg2: '#6366F1', bg3: '#1E1B4B', ink: '#F8FAFC', frame: '#818CF8', artBg: 'radial-gradient(circle at 50% 42%, #E0E7FF 0%, #4F46E5 50%, #1E1B4B 100%)' },
  dark:     { bg1: '#CBD5E1', bg2: '#334155', bg3: '#0F172A', ink: '#F8FAFC', frame: '#64748B', artBg: 'radial-gradient(circle at 50% 42%, #475569 0%, #1E293B 55%, #020617 100%)' },
  steel:    { bg1: '#E2E8F0', bg2: '#94A3B8', bg3: '#334155', ink: '#0F172A', frame: '#CBD5E1', artBg: 'radial-gradient(circle at 50% 42%, #F8FAFC 0%, #94A3B8 55%, #334155 100%)' },
  fairy:    { bg1: '#FBCFE8', bg2: '#EC4899', bg3: '#831843', ink: '#1E293B', frame: '#F472B6', artBg: 'radial-gradient(circle at 50% 42%, #FCE7F3 0%, #EC4899 55%, #831843 100%)' },
  fighting: { bg1: '#FECACA', bg2: '#DC2626', bg3: '#7F1D1D', ink: '#1E293B', frame: '#EF4444', artBg: 'radial-gradient(circle at 50% 42%, #FEE2E2 0%, #DC2626 55%, #7F1D1D 100%)' },
  normal:   { bg1: '#F1F5F9', bg2: '#CBD5E1', bg3: '#64748B', ink: '#0F172A', frame: '#E2E8F0', artBg: 'radial-gradient(circle at 50% 42%, #FFFFFF 0%, #CBD5E1 55%, #475569 100%)' }
};

export function renderHoloCardHtml(pokeId, cardRecord, opts = {}) {
  const p = getPokemonById(pokeId);
  const t = getTypeMeta(p.type);
  const ec = getElementColor(p.type);
  const rs = RARITY_STYLES[p.rarity] || RARITY_STYLES.C;
  const theme = TYPE_CARD_THEMES[p.type] || TYPE_CARD_THEMES.normal;
  const words = (cardRecord && Array.isArray(cardRecord.words) && cardRecord.words.length)
    ? cardRecord.words
    : [];
  const lastWord = opts.stampWord || (words.length ? words[words.length - 1] : '');
  const cleanStamp = lastWord && lastWord !== 'START' ? cleanWordText(lastWord) : '';
  const stampMeaning = cleanStamp ? (opts.stampMeaning || getMeaningForWord(cleanStamp)) : '';
  const evoStageLbl = getEvoStageLabel(p);
  const evoNext = p.evoTo ? getPokemonById(p.evoTo) : null;
  const compactCls = opts.compact ? ' is-compact' : '';
  const hpVal = rs.hp + ((p.id % 5) * 10);
  const dexNo = 'No.' + String(p.id).padStart(3, '0');

  return (
    '<div class="pk-holo-wrap' + compactCls + '">' +
      '<div class="pk-holo-card pk-rarity-' + p.rarity + ' pk-type-' + p.type + '" data-tilt-card="1"' +
        ' style="--card-bg1:' + theme.bg1 + ';--card-bg2:' + theme.bg2 + ';--card-bg3:' + theme.bg3 + ';--card-ink:' + theme.ink + ';--card-frame:' + theme.frame + ';--art-bg:' + theme.artBg + ';--el-color:' + ec.hex + ';--pointer-x:50%;--pointer-y:50%;--rotate-x:0deg;--rotate-y:0deg;--mx:50%;--my:50%;--posx:50%;--posy:50%;--hyp:0;--o:0.45;">' +
        '<div class="pk-card-inner">' +
          '<div class="pk-tcg-head">' +
            '<span class="pk-tcg-stage">' + evoStageLbl + '</span>' +
            '<span class="pk-card-name" data-speak-ko="' + p.ko + '">' + p.ko + '</span>' +
            '<span class="pk-tcg-hp"><small>HP</small>' + hpVal + '</span>' +
            '<span class="pk-tcg-orb" style="background:' + ec.hex + ';" title="' + t.ko + '">' + t.icon + '</span>' +
          '</div>' +
          '<div class="pk-card-art-frame">' +
            '<button type="button" class="pk-card-art-box" data-cry-id="' + p.id + '" title="터치하면 포켓몬 울음소리가 나와요!">' +
              '<img class="pk-card-art" src="' + pokeHomeArtUrl(p.id) + '" alt="' + p.ko + '" ' + pokeImgFallbackAttr(p.id) + ' />' +
            '</button>' +
            '<div class="pk-tcg-caption">' + dexNo + ' · ' + t.ko + ' 타입 · ' + rs.label + '</div>' +
          '</div>' +
          '<div class="pk-tcg-skill">' +
            (cleanStamp
              ? '<button type="button" class="pk-word-stamp" data-speak-pair-en="' + cleanStamp + '" data-speak-pair-ko="' + stampMeaning + '">' +
                  '<span class="pk-skill-orb" style="background:' + ec.hex + ';">' + t.icon + '</span>' +
                  '<span class="pk-skill-word-col">' +
                    '<span class="pk-skill-word">' + cleanStamp + '</span>' +
                    (stampMeaning ? '<span class="pk-skill-mean">' + stampMeaning + '</span>' : '') +
                  '</span>' +
                  '<span class="pk-skill-dmg">' + rs.power + '</span>' +
                '</button>'
              : '<div class="pk-word-stamp is-starter">' +
                  '<span class="pk-skill-orb" style="background:' + ec.hex + ';">⭐</span>' +
                  '<span class="pk-skill-word-col">' +
                    '<span class="pk-skill-word">기본 파트너</span>' +
                    '<span class="pk-skill-mean">함께 모험하는 첫 친구</span>' +
                  '</span>' +
                  '<span class="pk-skill-dmg">' + rs.power + '</span>' +
                '</div>') +
          '</div>' +
          '<div class="pk-tcg-foot">' +
            '<span class="pk-card-evo">' + dexNo + ' · ' + (evoNext ? ('진화 → ' + evoNext.ko) : '✨ 최종진화') + '</span>' +
            '<span class="pk-tcg-stars">' + rs.stars + ' ' + rs.short + '</span>' +
          '</div>' +
        '</div>' +
        '<div class="pk-card-prism"></div>' +
        '<div class="pk-card-shine"></div>' +
        '<div class="pk-card-sparkle"></div>' +
        '<div class="pk-card-glare"></div>' +
      '</div>' +
    '</div>'
  );
}

/* 손가락 드래그 / 마우스 3D 기울기(Tilt) + pokemon-cards-css 다층 홀로그램(Foil + Prism + Sparkle + Glare) 바인딩 */
export function bindHoloCardTilt(containerEl) {
  if (!containerEl) return;
  containerEl.querySelectorAll('[data-tilt-card="1"]').forEach((card) => {
    let activePid = null;

    const applyTilt = (clientX, clientY) => {
      const rect = card.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const px = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
      const py = Math.max(0, Math.min(1, (clientY - rect.top) / rect.height));
      const rotY = (px - 0.5) * 34;
      const rotX = (0.5 - py) * 28;
      const hyp = Math.min(1, Math.hypot(px - 0.5, py - 0.5) * 1.65);

      const pxPct = `${(px * 100).toFixed(1)}%`;
      const pyPct = `${(py * 100).toFixed(1)}%`;
      const bgX = `${(50 + (px - 0.5) * 72).toFixed(1)}%`;
      const bgY = `${(50 + (py - 0.5) * 72).toFixed(1)}%`;

      card.classList.add('is-tilting');
      card.style.setProperty('--pointer-x', pxPct);
      card.style.setProperty('--pointer-y', pyPct);
      card.style.setProperty('--rotate-x', `${rotX.toFixed(1)}deg`);
      card.style.setProperty('--rotate-y', `${rotY.toFixed(1)}deg`);
      card.style.setProperty('--mx', pxPct);
      card.style.setProperty('--my', pyPct);
      card.style.setProperty('--posx', bgX);
      card.style.setProperty('--posy', bgY);
      card.style.setProperty('--hyp', hyp.toFixed(2));
      card.style.setProperty('--o', '0.96');
      card.style.transform = `perspective(800px) rotateX(${rotX.toFixed(1)}deg) rotateY(${rotY.toFixed(1)}deg) scale3d(1.045, 1.045, 1.045)`;
    };

    const resetTilt = () => {
      activePid = null;
      card.classList.remove('is-tilting');
      card.style.setProperty('--pointer-x', '50%');
      card.style.setProperty('--pointer-y', '50%');
      card.style.setProperty('--rotate-x', '0deg');
      card.style.setProperty('--rotate-y', '0deg');
      card.style.setProperty('--mx', '50%');
      card.style.setProperty('--my', '50%');
      card.style.setProperty('--posx', '50%');
      card.style.setProperty('--posy', '50%');
      card.style.setProperty('--hyp', '0');
      card.style.setProperty('--o', '0.45');
      card.style.transform = 'perspective(800px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)';
    };

    card.addEventListener('pointerdown', (e) => {
      if (e.target.closest('button[data-speak-pair-en], button[data-speak-en], button[data-speak-ko]')) return;
      activePid = e.pointerId;
      if (card.setPointerCapture) {
        try { card.setPointerCapture(e.pointerId); } catch (_) {}
      }
      applyTilt(e.clientX, e.clientY);
    });
    card.addEventListener('pointermove', (e) => {
      if (activePid !== null && e.pointerId === activePid) {
        applyTilt(e.clientX, e.clientY);
      } else if (e.pointerType === 'mouse') {
        applyTilt(e.clientX, e.clientY);
      }
    });
    card.addEventListener('pointerup', resetTilt);
    card.addEventListener('pointercancel', resetTilt);
    card.addEventListener('pointerleave', resetTilt);
  });

  // 일러스트 터치 → 실제 포켓몬 울음소리 재생
  containerEl.querySelectorAll('[data-cry-id]').forEach((el) => {
    el.addEventListener('click', (e) => {
      e.stopPropagation();
      const cid = Number(el.getAttribute('data-cry-id'));
      if (cid) {
        playPokeCrySafe(cid);
        el.classList.remove('is-cry-pop');
        void el.offsetWidth;
        el.classList.add('is-cry-pop');
      }
    });
  });

  // 정복한 영단어 & 한글 뜻 스탬프 배지 터치 → 영어 발음 후 한글 뜻 재생
  containerEl.querySelectorAll('[data-speak-pair-en]').forEach((el) => {
    el.addEventListener('click', (e) => {
      e.stopPropagation();
      if (isSpeaking()) return;
      const en = el.getAttribute('data-speak-pair-en');
      const ko = el.getAttribute('data-speak-pair-ko');
      const seq = [{ text: en, lang: 'en', pauseMs: 220 }];
      if (ko) seq.push({ text: ko, lang: 'ko', pauseMs: 0 });
      speakSequence(seq);
    });
  });

  // 전역 터치 발음 바인딩
  containerEl.querySelectorAll('[data-speak-en]').forEach((el) => {
    el.addEventListener('click', (e) => {
      e.stopPropagation();
      if (isSpeaking()) return;
      speakEnglish(el.getAttribute('data-speak-en'));
    });
  });
  containerEl.querySelectorAll('[data-speak-ko]').forEach((el) => {
    el.addEventListener('click', (e) => {
      e.stopPropagation();
      if (isSpeaking()) return;
      speakKorean(el.getAttribute('data-speak-ko'));
    });
  });
}

/* ===================== 포켓몬 카드 도감 모달 ===================== */
export function openDexModal(opts = {}) {
  const onPartnerChanged = opts.onPartnerChanged || (() => {});
  const onClosed = opts.onClosed || (() => {});
  let root = document.getElementById('world-modal-root');
  if (!root) {
    root = document.createElement('div');
    root.id = 'world-modal-root';
    document.body.appendChild(root);
  }

  let tab = 'owned'; // 'owned' | 'all'
  let inspectId = null;

  function render() {
    const pk = WorldApp.state.getPokemonState();
    const cardsMap = pk.cards || {};
    const ownedIds = Object.keys(cardsMap).map(Number).filter((id) => DEX_MAP.has(id));
    const partnerId = pk.partnerId || 25;

    if (inspectId !== null) {
      const p = getPokemonById(inspectId);
      const rec = cardsMap[String(inspectId)] || null;
      const isPartner = partnerId === inspectId;
      const words = (rec && Array.isArray(rec.words)) ? rec.words.filter((w) => w !== 'START') : [];

      root.innerHTML =
        '<div class="w-backdrop">' +
          '<div class="w-modal pk-dex-modal" role="dialog" aria-modal="true" aria-label="포켓몬 카드 상세">' +
            '<div class="w-modal-head pk-modal-head">' +
              '<button type="button" class="pk-back-btn" id="pk-det-back">← 도감</button>' +
              '<h2 class="w-modal-title">' + p.ko + ' 카드</h2>' +
              '<button type="button" class="w-close-btn" id="pk-dex-close">✕</button>' +
            '</div>' +
            '<div class="w-modal-body pk-det-body">' +
              '<div class="pk-tilt-hint">👆 카드를 드래그하면 3D 홀로그램이 반짝여요 · 일러스트 터치→울음소리!</div>' +
              renderHoloCardHtml(inspectId, rec) +
              (words.length > 0
                ? '<div class="pk-word-chips">' +
                    words.map((w) => {
                      const cw = cleanWordText(w);
                      const cm = getMeaningForWord(cw);
                      return '<button type="button" class="pk-word-chip" data-speak-pair-en="' + cw + '" data-speak-pair-ko="' + cm + '">' + cw + (cm ? (' · ' + cm) : '') + '</button>';
                    }).join('') +
                  '</div>'
                : '') +
              '<div class="pk-det-actions">' +
                '<button type="button" class="w-primary-btn is-blue" id="pk-det-cry">울음소리</button>' +
                (rec
                  ? '<button type="button" class="w-primary-btn ' + (isPartner ? 'is-slate' : 'is-green') + '" id="pk-det-partner"' + (isPartner ? ' disabled' : '') + '>' +
                      (isPartner ? '⭐ 현재 파트너' : '⭐ 파트너로 지정하기') +
                    '</button>'
                  : '<button type="button" class="w-primary-btn is-slate" disabled>🔒 아직 미보유</button>') +
              '</div>' +
            '</div>' +
          '</div>' +
        '</div>';

      bindHoloCardTilt(root);
      document.getElementById('pk-det-back').addEventListener('click', () => {
        stopSpeech();
        inspectId = null;
        render();
      });
      document.getElementById('pk-dex-close').addEventListener('click', () => {
        stopSpeech();
        root.innerHTML = '';
        onClosed();
      });
      document.getElementById('pk-det-cry').addEventListener('click', () => {
        if (isSpeaking()) return;
        playPokeCrySafe(inspectId);
        speakKorean(p.ko);
      });
      const partnerBtn = document.getElementById('pk-det-partner');
      if (partnerBtn && rec && !isPartner) {
        partnerBtn.addEventListener('click', () => {
          WorldApp.state.setPokemonPartner(inspectId);
          playPokeCrySafe(inspectId);
          onPartnerChanged({ id: inspectId, name: p.ko, ko: p.ko });
          render();
        });
      }
      return;
    }

    const list = tab === 'owned'
      ? POKEDEX.filter((p) => !!cardsMap[String(p.id)])
      : POKEDEX;

    const partnerP = getPokemonById(partnerId);

    root.innerHTML =
      '<div class="w-backdrop">' +
        '<div class="w-modal pk-dex-modal" role="dialog" aria-modal="true" aria-label="포켓몬 카드 도감">' +
          '<div class="w-modal-head pk-modal-head">' +
            '<h2 class="w-modal-title">📖 포켓몬 도감 (' + ownedIds.length + '/' + POKEDEX.length + ')</h2>' +
            '<button type="button" class="w-close-btn" id="pk-dex-close">✕</button>' +
          '</div>' +
          '<div class="w-modal-body">' +
            '<div class="pk-partner-banner">' +
              '<img class="pk-partner-mini" src="' + pokeHomeArtUrl(partnerP.id) + '" alt="' + partnerP.ko + '" ' + pokeImgFallbackAttr(partnerP.id) + ' />' +
              '<div class="pk-partner-info"><b>⭐ 현재 파트너: ' + partnerP.ko + '</b><small>보유 카드를 눌러 실물 3D 홀로그램 감상 & 파트너 교체!</small></div>' +
            '</div>' +
            '<div class="pk-dex-tabs">' +
              '<button type="button" class="pk-dex-tab' + (tab === 'owned' ? ' is-active' : '') + '" data-dtab="owned">보유 카드 (' + ownedIds.length + ')</button>' +
              '<button type="button" class="pk-dex-tab' + (tab === 'all' ? ' is-active' : '') + '" data-dtab="all">전체 도감 (' + POKEDEX.length + ')</button>' +
            '</div>' +
            '<div class="pk-dex-grid">' +
              list.map((p) => {
                const rec = cardsMap[String(p.id)];
                const owned = !!rec;
                const isPart = partnerId === p.id;
                const rs = RARITY_STYLES[p.rarity] || RARITY_STYLES.C;
                return (
                  '<button type="button" class="pk-dex-tile' + (owned ? ' is-owned' : ' is-locked') + (isPart ? ' is-partner' : '') + '" data-pid="' + p.id + '" style="' + (owned ? ('border-color:' + rs.border + ';') : '') + '">' +
                    '<span class="pk-tile-rar" style="background:' + (owned ? rs.badge : '#94A3B8') + ';color:#FFFFFF;">' + p.rarity + '</span>' +
                    (isPart ? '<span class="pk-tile-star">⭐</span>' : '') +
                    '<img class="pk-tile-img" loading="lazy" src="' + pokeHomeArtUrl(p.id) + '" alt="' + p.ko + '" ' + pokeImgFallbackAttr(p.id) + ' />' +
                    '<span class="pk-tile-name">' + (owned ? p.ko : '???') + '</span>' +
                  '</button>'
                );
              }).join('') +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>';

    document.getElementById('pk-dex-close').addEventListener('click', () => {
      stopSpeech();
      root.innerHTML = '';
      onClosed();
    });
    root.querySelectorAll('[data-dtab]').forEach((b) => {
      b.addEventListener('click', () => {
        tab = b.getAttribute('data-dtab');
        render();
      });
    });
    root.querySelectorAll('[data-pid]').forEach((b) => {
      b.addEventListener('click', () => {
        const pid = Number(b.getAttribute('data-pid'));
        if (!cardsMap[String(pid)]) return;
        inspectId = pid;
        playPokeCrySafe(pid);
        render();
      });
    });
  }

  render();
}

WorldApp.pokemonDex = {
  POKEDEX,
  TYPES,
  POKEBALL_SVG,
  pokeArtUrl,
  pokeHomeArtUrl,
  pokeImgFallbackAttr,
  pokeCryUrl,
  ELEMENT_COLORS,
  getElementColor,
  getEvoStageLabel,
  isBossPokemon,
  getMeaningForWord,
  isTypeSuperEffective,
  buildExMaskData,
  setStickerImg,
  energyBadgeSvg,
  cleanWordText,
  splitMixedSegments,
  isSpeaking,
  onSpeakingChange,
  stopSpeech,
  speakEnglish,
  speakKorean,
  speakSequence,
  speakMixed,
  playPokeCrySafe,
  ensureWordBankReady,
  getCurriculumWords,
  getWordForCursor,
  buildStep5Choices,
  buildStep6Choices,
  pickWildPokemon,
  getPokemonById,
  getTypeMeta,
  renderHoloCardHtml,
  bindHoloCardTilt,
  openDexModal
};

window.dispatchEvent(new Event('pokemondex:ready'));
