// =====================================================================
// AUDIO ENGINE (Web Audio SFX + Pokemon Cry + Shared Google Live TTS)
// =====================================================================
import { pokeCryUrl } from '../data/pokedex.js';
import { getProfile, wordCfg } from './storage.js';

let audioCtx = null;
function getAudioCtx() {
  if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
  return audioCtx;
}

export function playSfx(kind) {
  if (!getProfile().settings.soundOn) return;
  try {
    const ctx = getAudioCtx();
    const now = ctx.currentTime;
    const tone = (f1, f2, dur, type = 'triangle', vol = 0.14, delay = 0) => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = type;
      o.frequency.setValueAtTime(f1, now + delay);
      if (f2) o.frequency.exponentialRampToValueAtTime(f2, now + delay + dur);
      g.gain.setValueAtTime(0.001, now + delay);
      g.gain.linearRampToValueAtTime(vol, now + delay + 0.015);
      g.gain.exponentialRampToValueAtTime(0.001, now + delay + dur);
      o.connect(g); g.connect(ctx.destination);
      o.start(now + delay); o.stop(now + delay + dur + 0.02);
    };
    if (kind === 'tap') tone(560, 620, 0.07);
    else if (kind === 'hit') { tone(180, 70, 0.18, 'sawtooth', 0.16); tone(660, 880, 0.12, 'triangle', 0.12, 0.05); }
    else if (kind === 'crit') { tone(240, 80, 0.22, 'sawtooth', 0.18); [523, 659, 784, 1046].forEach((f, i) => tone(f, f * 1.05, 0.16, 'triangle', 0.13, i * 0.05)); }
    else if (kind === 'heal') { tone(330, 440, 0.14, 'sine', 0.14); tone(440, 587, 0.18, 'sine', 0.14, 0.12); }
    else if (kind === 'wrong') tone(240, 140, 0.24, 'sine', 0.16);
    else if (kind === 'fanfare') [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => tone(f, null, i === 3 ? 0.45 : 0.16, 'triangle', 0.16, i * 0.09));
    else if (kind === 'tear') tone(900, 260, 0.22, 'sawtooth', 0.1);
  } catch (e) {}
}

export function playPokeCry(id) {
  if (!getProfile().settings.soundOn) return;
  try {
    const a = new Audio(pokeCryUrl(id));
    a.volume = 0.35;
    a.play().catch(() => {});
  } catch (e) {}
}

let enVoice = null, koVoice = null;
function initVoices() {
  if (!('speechSynthesis' in window)) return;
  const vs = speechSynthesis.getVoices() || [];
  enVoice = vs.find(v => /en-US/i.test(v.lang) && /Google|Samantha|Aria|Jenny|Natural/i.test(v.name)) || vs.find(v => /^en/i.test(v.lang)) || null;
  koVoice = vs.find(v => /ko-KR/i.test(v.lang) && /Google|Yuna|Sora|Natural/i.test(v.name)) || vs.find(v => /^ko/i.test(v.lang)) || null;
}
if ('speechSynthesis' in window) { initVoices(); speechSynthesis.onvoiceschanged = initVoices; }

export function cleanTts(t) {
  return String(t || '').replace(/\{\{/g, '').replace(/\}\}/g, '').replace(/\([^)]*\)/g, '').replace(/\s+/g, ' ').trim();
}

// ===== Shared Google Live TTS Engine (tent_reader_live_v3 + word_live_tts_cache_v1) =====
export const LiveTts = (() => {
  const MODEL = 'gemini-3.8-live';
  const STORE_KEY = 'tent_reader_live_v3';
  const VOICES = {
    female: { voice: 'Aoede', label: '여자 선생님', desc: 'warm, clear young female native American English teacher (Aoede)' },
    male:   { voice: 'Puck',  label: '남자 선생님', desc: 'warm, friendly young male native American English teacher (Puck)' }
  };
  const IDB_NAME = 'word_live_tts_cache_v1';
  const IDB_STORE = 'audio';

  let apiKey = '', voiceKey = 'female';
  let ws = null, setupDone = false, status = 'no-key';
  let outCtx = null, playAt = 0, activeSources = [];
  let activeSeq = 0, activeOnEnd = null, activeOnEndCalled = false;
  let turnInFlight = false, activeTurnSeq = 0, activeTurnReq = null;
  let discarding = false, receivedAudio = false, activeCacheKey = '', rawChunks = [];
  let queuedReq = null, turnWatchdog = null, connectWatchdog = null, fallbackTimer = null;
  const memCache = new Map();
  let idbPromise = null;

  function loadCfg() {
    const pk = apiKey, pv = voiceKey;
    try {
      const saved = JSON.parse(localStorage.getItem(STORE_KEY) || '{}');
      apiKey = String(saved.apiKey || '').trim();
      voiceKey = saved.voice === 'male' ? 'male' : 'female';
    } catch (e) { apiKey = ''; voiceKey = 'female'; }
    if (!apiKey) { closeSocket(); status = 'no-key'; }
    else if (pk !== apiKey || pv !== voiceKey) { closeSocket(); status = 'connecting'; }
    updateBadge();
  }
  function saveCfg(newKey, newVoice) {
    let obj = {};
    try {
      const parsed = JSON.parse(localStorage.getItem(STORE_KEY) || '{}');
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) obj = parsed;
    } catch (e) {}
    obj.apiKey = String(newKey || '').trim();
    obj.voice = newVoice === 'male' ? 'male' : 'female';
    try { localStorage.setItem(STORE_KEY, JSON.stringify(obj)); } catch (e) {}
    loadCfg();
    if (apiKey) connect();
  }
  function updateBadge() {
    const el = document.getElementById('liveTtsStatusBadge');
    if (!el) return;
    if (status === 'live') { el.textContent = '🤖 Live 연결됨'; el.style.background = '#dcfce9'; }
    else if (status === 'connecting') { el.textContent = '🤖 Live 대기중'; el.style.background = '#e1f0ff'; }
    else if (status === 'no-key') { el.textContent = '🔑 API키 미설정 (기기음성)'; el.style.background = '#fff4cc'; }
    else { el.textContent = '🔊 기기 음성 폴백'; el.style.background = '#fff4cc'; }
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
      const db = await openDB(); if (!db) return null;
      const rec = await new Promise(res => {
        const req = db.transaction(IDB_STORE, 'readonly').objectStore(IDB_STORE).get(key);
        req.onsuccess = () => res(req.result || null);
        req.onerror = () => res(null);
      });
      if (rec && rec.pcm) {
        const b = rec.pcm instanceof Uint8Array ? rec.pcm : new Uint8Array(rec.pcm);
        if (b.byteLength > 0) { memCache.set(key, b); return b; }
      }
    } catch (e) {}
    return null;
  }
  async function saveCached(key, chunks) {
    let tot = 0; for (const c of chunks) tot += c.byteLength;
    if (tot < 160) return;
    const merged = new Uint8Array(tot); let off = 0;
    for (const c of chunks) { merged.set(c, off); off += c.byteLength; }
    memCache.set(key, merged);
    try {
      const db = await openDB(); if (!db) return;
      const tx = db.transaction(IDB_STORE, 'readwrite');
      tx.objectStore(IDB_STORE).put({ key, pcm: merged.buffer.slice(0), ts: Date.now() });
    } catch (e) {}
  }
  async function clearCache() {
    memCache.clear();
    try {
      const db = await openDB(); if (!db) return;
      await new Promise(res => {
        const tx = db.transaction(IDB_STORE, 'readwrite');
        tx.objectStore(IDB_STORE).clear();
        tx.oncomplete = res; tx.onerror = res;
      });
    } catch (e) {}
  }
  function ensureCtx() {
    if (!outCtx) outCtx = new (window.AudioContext || window.webkitAudioContext)({ sampleRate: 24000 });
    if (outCtx.state === 'suspended') outCtx.resume().catch(() => {});
    return outCtx;
  }
  function finishUtterance(seq) {
    if (seq !== activeSeq || activeOnEndCalled) return;
    activeOnEndCalled = true;
    const cb = activeOnEnd; activeOnEnd = null;
    if (cb) { try { cb(); } catch (e) {} }
  }
  function stopAudioOnly() {
    clearTimeout(fallbackTimer);
    activeSources.forEach(s => { try { s.onended = null; s.stop(); } catch (e) {} });
    activeSources = [];
    if (outCtx) playAt = outCtx.currentTime;
    try { if ('speechSynthesis' in window) speechSynthesis.cancel(); } catch (e) {}
  }
  function pcmToF32(bytes) {
    const len = bytes.byteLength >> 1, f32 = new Float32Array(len), dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    for (let i = 0; i < len; i++) f32[i] = dv.getInt16(i * 2, true) / 32768;
    return f32;
  }
  function b64ToU8(b64) {
    const bin = atob(b64), a = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) a[i] = bin.charCodeAt(i);
    return a;
  }
  function schedF32(f32, seq, isCached) {
    if (seq !== activeSeq || !f32.length) return;
    const ctx = ensureCtx();
    const buf = ctx.createBuffer(1, f32.length, 24000);
    buf.getChannelData(0).set(f32);
    const src = ctx.createBufferSource();
    src.buffer = buf; src.connect(ctx.destination);
    const now = ctx.currentTime;
    if (playAt < now + 0.005) playAt = now + (isCached ? 0.015 : 0.05);
    src.start(playAt); playAt += buf.duration;
    activeSources.push(src);
    src.onended = () => {
      activeSources = activeSources.filter(s => s !== src);
      if (seq === activeSeq && activeSources.length === 0 && (isCached || !turnInFlight)) finishUtterance(seq);
    };
  }
  function fallbackSpeak(req) {
    if (!req || req.seq !== activeSeq) return;
    stopAudioOnly();
    if (!('speechSynthesis' in window)) { finishUtterance(req.seq); return; }
    let done = false;
    const doneFn = () => { if (done) return; done = true; clearTimeout(fallbackTimer); finishUtterance(req.seq); };
    try {
      const u = new SpeechSynthesisUtterance(req.clean);
      const isKo = req.kind === 'ko';
      u.lang = isKo ? 'ko-KR' : 'en-US';
      if (isKo && koVoice) u.voice = koVoice;
      else if (!isKo && enVoice) u.voice = enVoice;
      u.rate = isKo ? 0.98 : Math.max(0.55, Math.min(1.0, Number(wordCfg.rate) || 0.8));
      u.pitch = 1.04;
      u.onend = doneFn; u.onerror = doneFn;
      speechSynthesis.speak(u);
      fallbackTimer = setTimeout(doneFn, Math.max(1800, req.clean.length * 140 + 1400));
    } catch (e) { doneFn(); }
  }
  function closeSocket() {
    clearTimeout(connectWatchdog); clearTimeout(turnWatchdog);
    const s = ws; ws = null; setupDone = false; turnInFlight = false; discarding = false; activeTurnReq = null;
    if (s) { try { s.close(1000); } catch (e) {} }
  }
  function dispatchTurn(req) {
    if (!req || req.seq !== activeSeq) return;
    if (!ws || ws.readyState !== WebSocket.OPEN || !setupDone) { queuedReq = req; connect(); return; }
    stopAudioOnly();
    turnInFlight = true; discarding = false; receivedAudio = false;
    activeTurnSeq = req.seq; activeTurnReq = req; activeCacheKey = req.cacheKey; rawChunks = [];
    const v = VOICES[voiceKey] || VOICES.female;
    const prefix = req.kind === 'ko' ? 'TTS_KO:' : (req.kind === 'sentence' ? 'TTS_SENTENCE:' : 'TTS_WORD:');
    clearTimeout(turnWatchdog);
    turnWatchdog = setTimeout(() => {
      if (!turnInFlight || activeTurnSeq !== req.seq) return;
      turnInFlight = false;
      if (!receivedAudio && req.seq === activeSeq) { status = 'fallback'; updateBadge(); fallbackSpeak(req); }
    }, 5500);
    try {
      ws.send(JSON.stringify({ clientContent: { turns: [{ role: 'user', parts: [{ text: `[Voice:${v.voice}] ${prefix} ${req.clean}` }] }], turnComplete: true } }));
    } catch (e) { turnInFlight = false; fallbackSpeak(req); }
  }
  function connect() {
    if (!apiKey) { status = 'no-key'; updateBadge(); return false; }
    if (ws && (ws.readyState === WebSocket.OPEN || ws.readyState === WebSocket.CONNECTING)) return true;
    status = 'connecting'; updateBadge();
    let sock;
    try { sock = new WebSocket(wsUrl(apiKey)); } catch (e) { status = 'fallback'; updateBadge(); return false; }
    ws = sock; setupDone = false;
    clearTimeout(connectWatchdog);
    connectWatchdog = setTimeout(() => {
      if (ws === sock && !setupDone) {
        const p = queuedReq; queuedReq = null; closeSocket(); status = 'fallback'; updateBadge();
        if (p && p.seq === activeSeq) fallbackSpeak(p);
      }
    }, 6000);
    sock.onopen = () => {
      if (ws !== sock) return;
      const v = VOICES[voiceKey] || VOICES.female;
      sock.send(JSON.stringify({
        setup: {
          model: 'models/' + MODEL,
          generationConfig: { responseModalities: ['AUDIO'], speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: v.voice } } } },
          systemInstruction: { parts: [{ text: `You are a pure native TTS narrator (${v.desc}). Never greet or add commentary. Pronounce ONLY the exact text after TTS_WORD:, TTS_SENTENCE:, or TTS_KO: once clearly and stop immediately.` }] }
        }
      }));
    };
    sock.onmessage = async ev => {
      if (ws !== sock) return;
      let raw = ev.data; if (raw instanceof Blob) raw = await raw.text();
      let msg; try { msg = JSON.parse(raw); } catch (e) { return; }
      if (msg.error) { const p = activeTurnReq || queuedReq; queuedReq = null; closeSocket(); status = 'fallback'; updateBadge(); if (p && p.seq === activeSeq && !receivedAudio) fallbackSpeak(p); return; }
      if (msg.setupComplete) {
        clearTimeout(connectWatchdog); setupDone = true; status = 'live'; updateBadge();
        if (queuedReq) { const r = queuedReq; queuedReq = null; dispatchTurn(r); }
        return;
      }
      const sc = msg.serverContent; if (!sc) return;
      if (discarding) { if (sc.turnComplete) { discarding = false; turnInFlight = false; if (queuedReq) { const r = queuedReq; queuedReq = null; dispatchTurn(r); } } return; }
      for (const part of (sc.modelTurn && sc.modelTurn.parts) || []) {
        if (part.inlineData && String(part.inlineData.mimeType || '').startsWith('audio/pcm') && part.inlineData.data) {
          receivedAudio = true;
          const bytes = b64ToU8(part.inlineData.data);
          if (activeCacheKey) rawChunks.push(bytes);
          if (activeTurnSeq === activeSeq) schedF32(pcmToF32(bytes), activeTurnSeq, false);
        }
      }
      if (sc.turnComplete) {
        clearTimeout(turnWatchdog);
        const fSeq = activeTurnSeq, fReq = activeTurnReq, had = receivedAudio, sk = activeCacheKey, ch = rawChunks.slice();
        turnInFlight = false; activeTurnReq = null; activeCacheKey = ''; rawChunks = [];
        if (sk && ch.length && fSeq === activeSeq) saveCached(sk, ch);
        if (queuedReq) { const r = queuedReq; queuedReq = null; dispatchTurn(r); return; }
        if (fSeq === activeSeq) { if (!had && fReq) fallbackSpeak(fReq); else if (activeSources.length === 0) finishUtterance(fSeq); }
      }
    };
    sock.onerror = () => { if (ws !== sock) return; const p = activeTurnReq || queuedReq; queuedReq = null; closeSocket(); status = 'fallback'; updateBadge(); if (p && p.seq === activeSeq && !receivedAudio) fallbackSpeak(p); };
    sock.onclose = () => { if (ws !== sock) return; const p = activeTurnReq || queuedReq; queuedReq = null; closeSocket(); if (p && p.seq === activeSeq && !receivedAudio) { status = 'fallback'; updateBadge(); fallbackSpeak(p); } };
    return true;
  }
  async function speak(text, lang, onEnd) {
    const clean = cleanTts(text);
    if (!clean) { if (onEnd) setTimeout(onEnd, 150); return; }
    const kind = lang === 'ko' ? 'ko' : (clean.includes(' ') ? 'sentence' : 'word');
    const mySeq = ++activeSeq;
    activeOnEnd = typeof onEnd === 'function' ? onEnd : null;
    activeOnEndCalled = false;
    stopAudioOnly();
    queuedReq = null;
    if (turnInFlight) { discarding = true; activeCacheKey = ''; rawChunks = []; }
    const v = VOICES[voiceKey] || VOICES.female;
    const rateBucket = (Number(wordCfg.rate) || 0.8) >= 0.93 ? '1.0' : '0.8';
    const cacheKey = `v1|${MODEL}|${v.voice}|${rateBucket}|${kind}|${kind === 'word' ? clean.toLowerCase() : clean}`;
    const req = { seq: mySeq, clean, kind, cacheKey };
    const hit = await getCached(cacheKey);
    if (mySeq !== activeSeq) return;
    if (hit && hit.byteLength > 0) {
      ensureCtx();
      schedF32(pcmToF32(hit), mySeq, true);
      if (apiKey && (!ws || ws.readyState === WebSocket.CLOSED)) connect();
      return;
    }
    if (!apiKey || (typeof navigator !== 'undefined' && navigator.onLine === false)) { fallbackSpeak(req); return; }
    ensureCtx();
    if (ws && ws.readyState === WebSocket.OPEN && setupDone) {
      if (turnInFlight) { discarding = true; queuedReq = req; return; }
      dispatchTurn(req);
    } else {
      queuedReq = req;
      if (!connect()) { queuedReq = null; fallbackSpeak(req); }
    }
  }
  function stop() {
    activeSeq += 1; activeOnEnd = null; activeOnEndCalled = true; queuedReq = null;
    if (turnInFlight) { discarding = true; activeCacheKey = ''; rawChunks = []; }
    stopAudioOnly();
  }
  function testKey(key, cb) {
    const k = String(key || '').trim();
    if (!k) { cb(false, 'API 키를 먼저 입력해 주세요.'); return; }
    let done = false, t = null, tm = null;
    const end = (ok, msg) => { if (done) return; done = true; clearTimeout(tm); if (t) { try { t.close(); } catch (e) {} } cb(ok, msg); };
    try { t = new WebSocket(wsUrl(k)); } catch (e) { end(false, '연결할 수 없어요.'); return; }
    tm = setTimeout(() => end(false, '응답 시간이 초과되었어요.'), 8000);
    t.onopen = () => t.send(JSON.stringify({ setup: { model: 'models/' + MODEL, generationConfig: { responseModalities: ['AUDIO'] } } }));
    t.onmessage = async ev => {
      let raw = ev.data; if (raw instanceof Blob) raw = await raw.text();
      const m = JSON.parse(raw);
      if (m.setupComplete) end(true, '✓ 연결 성공! Google Live 음성을 사용할 수 있어요.');
      else if (m.error) end(false, '연결 실패: ' + (m.error.message || '키를 확인해 주세요.'));
    };
    t.onerror = () => end(false, '연결 실패: API 키와 네트워크를 확인해 주세요.');
    t.onclose = e => end(false, '연결이 닫혔어요 (코드 ' + e.code + ').');
  }
  loadCfg();
  return { speak, stop, loadCfg, saveCfg, clearCache, testKey, getKey: () => apiKey, getVoice: () => voiceKey, updateBadge };
})();

export function stopSpeech() {
  LiveTts.stop();
}

export function speakText(text, lang, onEnd) {
  LiveTts.speak(text, lang, onEnd);
}
