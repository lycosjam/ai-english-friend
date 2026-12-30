/* =========================================================
   js/pokemon/tts-adapter.js · 전역 TTS 잠금 DOM 관리 및 MathBank.speech 총괄 위임 어댑터
   ========================================================= */
const WorldApp = (window.WorldApp = window.WorldApp || {});

let _ttsBusy = false;
let _seqToken = 0;
const _ttsListeners = new Set();
let _pokeCryUrlResolver = null;

function isMuted() {
  const s = WorldApp.state && WorldApp.state.get ? WorldApp.state.get() : null;
  return !!(s && s.settings && s.settings.muted);
}

export function cleanWordText(t) {
  const sp = window.MathBank && window.MathBank.speech;
  if (sp && typeof sp.cleanWordText === 'function') return sp.cleanWordText(t);
  return String(t || '').replace(/\{\{/g, '').replace(/\}\}/g, '').replace(/\([^)]*\)/g, '').replace(/\s+/g, ' ').trim();
}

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

function getSharedSpeech() {
  return (window.MathBank && window.MathBank.speech) ? window.MathBank.speech : null;
}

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

export function splitMixedSegments(rawText) {
  const sp = getSharedSpeech();
  if (sp && typeof sp.splitMixedSegments === 'function') {
    return sp.splitMixedSegments(rawText);
  }
  const s = String(rawText == null ? '' : rawText).trim();
  return s ? [{ text: s, lang: /[가-힣]/.test(s) ? 'ko' : 'en' }] : [];
}

export function stopSpeech() {
  _seqToken += 1;
  const sp = getSharedSpeech();
  if (sp && typeof sp.stop === 'function') {
    try { sp.stop(); } catch (_) {}
  }
  setTtsBusy(false);
}

function runDelegated(fnName, payload, arg2, arg3) {
  const { onEnd, lockUi } = parseSpeakArgs(arg2, arg3);
  const done = () => { if (typeof onEnd === 'function') onEnd(); };
  stopSpeech();
  const empty = Array.isArray(payload) ? !payload.length : !String(payload == null ? '' : payload).trim();
  if (empty || isMuted()) {
    if (onEnd) setTimeout(done, 140);
    return;
  }
  const sp = getSharedSpeech();
  if (!sp || typeof sp[fnName] !== 'function') {
    if (onEnd) setTimeout(done, 140);
    return;
  }
  const myTok = ++_seqToken;
  if (lockUi) setTtsBusy(true);
  sp[fnName](payload, {
    force: true,
    onEnd: () => {
      if (myTok === _seqToken && lockUi) setTtsBusy(false);
      done();
    }
  });
}

/* 원어민 영어 발음 재생 (MathBank.speech 총괄 엔진 위임 · 재생 중 버튼 자동 잠금) */
export function speakEnglish(text, arg2, arg3) {
  runDelegated('speakEnglish', text, arg2, arg3);
}

/* 한국어 음성 재생 (MathBank.speech 총괄 엔진 위임 · 재생 중 버튼 자동 잠금) */
export function speakKorean(text, arg2, arg3) {
  runDelegated('speakKorean', text, arg2, arg3);
}

/* 여러 음성을 순서대로 재생 (전체 시퀀스 동안 버튼 잠금 유지, lockUi: false 지원) */
export function speakSequence(items, arg2, arg3) {
  runDelegated('speakSequence', items, arg2, arg3);
}

/* 한·영·수학 혼합 텍스트 재생 (MathBank.speech 총괄 엔진 위임) */
export function speakMixed(text, arg2, arg3) {
  runDelegated('speakMixed', text, arg2, arg3);
}

export function setPokeCryUrlResolver(resolver) {
  _pokeCryUrlResolver = typeof resolver === 'function' ? resolver : null;
}

export function playPokeCrySafe(id) {
  if (isMuted() || !_pokeCryUrlResolver) return;
  try {
    const a = new Audio(_pokeCryUrlResolver(id));
    a.volume = 0.34;
    a.play().catch(() => {});
  } catch (_) {}
}
