/* =========================================================
 * math-world/eng-challenge/js/eng-audio-seq.js
 * 1) 44개 실제 IPA 음가(.mp3) 프리로드 및 Web Audio / HTMLAudio 재생기
 * 2) math-world 공용 Google Live TTS (MathBank.speech) + IndexedDB 연계
 * 3) 오염·무음·손상 IndexedDB(word_live_tts_cache_v1) 자동 감지·삭제·재생성
 * 4) 전 단계 공용 3행 고정 슬롯 카드 렌더러 (포켓몬 던전 9바 파동)
 * ========================================================= */
(function (global) {
  'use strict';
  const EngApp = (global.EngApp = global.EngApp || {});

  const PHONEME_BASE = '../../sounds/phonemes/';
  const IDB_NAME = 'word_live_tts_cache_v1';
  const IDB_STORE = 'audio';

  let runToken = 0;
  let timers = [];
  let audioCtx = null;
  let activeBufferSources = [];
  let activeHtmlAudio = null;
  let isPlayingAudio = false;
  const decodedCache = new Map();
  const pendingFetch = new Map();

  function lockUiForAudio() {
    isPlayingAudio = true;
    try {
      const root = document.getElementById('eng-modal-root');
      if (!root) return;
      root.classList.add('is-audio-locked');
      root.querySelectorAll('button, input, select').forEach(function (el) {
        if (el.classList && el.classList.contains('eng-modal-close')) return;
        if (el.hasAttribute('data-audio-prev-dis')) return;
        el.setAttribute('data-audio-prev-dis', el.disabled ? '1' : '0');
        el.disabled = true;
      });
    } catch (_) {}
  }

  function unlockUiForAudio() {
    isPlayingAudio = false;
    try {
      const root = document.getElementById('eng-modal-root');
      if (!root) return;
      root.classList.remove('is-audio-locked');
      root.querySelectorAll('[data-audio-prev-dis]').forEach(function (el) {
        const wasDis = el.getAttribute('data-audio-prev-dis') === '1';
        el.removeAttribute('data-audio-prev-dis');
        el.disabled = wasDis;
      });
    } catch (_) {}
  }

  function isPlaying() {
    return isPlayingAudio;
  }

  function getAudioCtx() {
    try {
      if (!audioCtx) {
        const AC = global.AudioContext || global.webkitAudioContext;
        if (AC) audioCtx = new AC();
      }
      if (audioCtx && audioCtx.state === 'suspended') {
        audioCtx.resume().catch(function () {});
      }
      return audioCtx;
    } catch (_) {
      return null;
    }
  }

  function clearTimers() {
    for (let i = 0; i < timers.length; i++) clearTimeout(timers[i]);
    timers = [];
  }

  function stopPhonemePlayback() {
    for (let i = 0; i < activeBufferSources.length; i++) {
      try {
        activeBufferSources[i].onended = null;
        activeBufferSources[i].stop();
      } catch (_) {}
    }
    activeBufferSources = [];
    if (activeHtmlAudio) {
      try {
        activeHtmlAudio.onended = null;
        activeHtmlAudio.onerror = null;
        activeHtmlAudio.pause();
        activeHtmlAudio.currentTime = 0;
      } catch (_) {}
      activeHtmlAudio = null;
    }
  }

  function cancel() {
    runToken += 1;
    clearTimers();
    stopPhonemePlayback();
    unlockUiForAudio();
    try {
      if (global.MathBank && global.MathBank.speech && global.MathBank.speech.stop) {
        global.MathBank.speech.stop();
      }
    } catch (_) {}
    try {
      if ('speechSynthesis' in global) global.speechSynthesis.cancel();
    } catch (_) {}
  }

  function getRate() {
    try {
      const st = EngApp.state && EngApp.state.getState ? EngApp.state.getState() : null;
      return Number((st && st.sheetConfig && st.sheetConfig.ttsRate) || 0.85);
    } catch (_) {
      return 0.85;
    }
  }

  function getSelectedEngine() {
    if (EngApp.state && EngApp.state.getTtsEngine) {
      return EngApp.state.getTtsEngine();
    }
    return 'device';
  }

  /* ---------- MathBank.speech (math-world Google Live TTS) 브리지 ---------- */
  function syncMathBankRateProvider() {
    try {
      if (global.MathBank && global.MathBank.speech && global.MathBank.speech.setEnglishRateProvider) {
        global.MathBank.speech.setEnglishRateProvider(function () {
          return Math.max(0.5, Math.min(1.0, getRate()));
        });
      }
    } catch (_) {}
  }

  function getTtsStatus() {
    const engine = getSelectedEngine();
    if (engine === 'live' && global.MathBank && global.MathBank.speech && global.MathBank.speech.getStatus) {
      return Object.assign({}, global.MathBank.speech.getStatus(), { selectedEngine: 'live' });
    }
    return { mode: 'device', selectedEngine: 'device', hasKey: false, connected: false, voice: 'Google', engine: 'device' };
  }

  /* ---------- 오염된 음성 IndexedDB 자동 검사·복구 · 완전 재생성 ---------- */
  function isPcmCorrupted(buf) {
    if (!buf) return true;
    const u8 = buf instanceof Uint8Array ? buf : new Uint8Array(buf);
    // 너무 짧거나(< 320B = 6.6ms) 홀수 바이트(16-bit PCM 깨짐)면 오염
    if (u8.byteLength < 320 || (u8.byteLength % 2) !== 0) return true;
    // RMS 무음/클리핑 오염 검사 (샘플링)
    const len = u8.byteLength >> 1;
    const dv = new DataView(u8.buffer, u8.byteOffset, u8.byteLength);
    const step = Math.max(1, Math.floor(len / 400));
    let sumSq = 0;
    let count = 0;
    for (let i = 0; i < len; i += step) {
      const s = dv.getInt16(i * 2, true) / 32768;
      if (!Number.isFinite(s)) return true;
      sumSq += s * s;
      count++;
    }
    const rms = count > 0 ? Math.sqrt(sumSq / count) : 0;
    // 완전 무음(RMS < 0.0005)은 오염된 녹음으로 판단
    return rms < 0.0005;
  }

  function recreateTtsDb() {
    return new Promise(function (resolve) {
      if (typeof indexedDB === 'undefined' || !indexedDB) {
        resolve({ ok: false, recreated: false, removed: 0 });
        return;
      }
      try {
        const delReq = indexedDB.deleteDatabase(IDB_NAME);
        const finishCreate = function () {
          try {
            const openReq = indexedDB.open(IDB_NAME, 1);
            openReq.onupgradeneeded = function () {
              const db = openReq.result;
              if (!db.objectStoreNames.contains(IDB_STORE)) {
                const st = db.createObjectStore(IDB_STORE, { keyPath: 'key' });
                st.createIndex('ts', 'ts', { unique: false });
              }
            };
            openReq.onsuccess = function () {
              try { openReq.result.close(); } catch (_) {}
              resolve({ ok: true, recreated: true, removed: -1 });
            };
            openReq.onerror = function () { resolve({ ok: false, recreated: false, removed: 0 }); };
          } catch (_) {
            resolve({ ok: false, recreated: false, removed: 0 });
          }
        };
        delReq.onsuccess = finishCreate;
        delReq.onerror = finishCreate;
        delReq.onblocked = finishCreate;
      } catch (_) {
        resolve({ ok: false, recreated: false, removed: 0 });
      }
    });
  }

  function inspectAndRepairTtsDb() {
    return new Promise(function (resolve) {
      if (typeof indexedDB === 'undefined' || !indexedDB) {
        resolve({ ok: false, removed: 0, total: 0, recreated: false });
        return;
      }
      let settled = false;
      const done = function (res) {
        if (settled) return;
        settled = true;
        resolve(res);
      };
      try {
        const req = indexedDB.open(IDB_NAME, 1);
        req.onupgradeneeded = function () {
          const db = req.result;
          if (!db.objectStoreNames.contains(IDB_STORE)) {
            const st = db.createObjectStore(IDB_STORE, { keyPath: 'key' });
            st.createIndex('ts', 'ts', { unique: false });
          }
        };
        req.onerror = function () {
          recreateTtsDb().then(function (r) { done({ ok: r.ok, removed: 0, total: 0, recreated: true }); });
        };
        req.onsuccess = function () {
          const db = req.result;
          if (!db.objectStoreNames.contains(IDB_STORE)) {
            try { db.close(); } catch (_) {}
            recreateTtsDb().then(function (r) { done({ ok: r.ok, removed: 0, total: 0, recreated: true }); });
            return;
          }
          let removed = 0;
          let total = 0;
          try {
            const tx = db.transaction(IDB_STORE, 'readwrite');
            const store = tx.objectStore(IDB_STORE);
            const curReq = store.openCursor();
            curReq.onsuccess = function () {
              const cur = curReq.result;
              if (!cur) return;
              total++;
              const rec = cur.value;
              const k = String((rec && rec.key) || '');
              const legacy = k.indexOf('v1|') === 0 || k.indexOf('v2|') === 0;
              if (!rec || legacy || isPcmCorrupted(rec.pcm)) {
                try { cur.delete(); removed++; } catch (_) {}
              }
              cur.continue();
            };
            curReq.onerror = function () {
              try { db.close(); } catch (_) {}
              recreateTtsDb().then(function (r) { done({ ok: r.ok, removed: 0, total: 0, recreated: true }); });
            };
            tx.oncomplete = function () {
              try { db.close(); } catch (_) {}
              done({ ok: true, removed: removed, total: Math.max(0, total - removed), recreated: false });
            };
            tx.onerror = function () {
              try { db.close(); } catch (_) {}
              recreateTtsDb().then(function (r) { done({ ok: r.ok, removed: 0, total: 0, recreated: true }); });
            };
          } catch (_) {
            try { db.close(); } catch (_) {}
            recreateTtsDb().then(function (r) { done({ ok: r.ok, removed: 0, total: 0, recreated: true }); });
          }
        };
      } catch (_) {
        recreateTtsDb().then(function (r) { done({ ok: r.ok, removed: 0, total: 0, recreated: true }); });
      }
    });
  }

  /* ---------- 44개 실제 IPA 음가(.mp3) 로더 & 재생기 ---------- */
  function loadPhonemeBuffer(filename) {
    const file = String(filename || '').trim();
    if (!file) return Promise.resolve(null);
    if (decodedCache.has(file)) return Promise.resolve(decodedCache.get(file));
    if (pendingFetch.has(file)) return pendingFetch.get(file);

    const url = PHONEME_BASE + encodeURIComponent(file);
    const p = fetch(url, { cache: 'force-cache' })
      .then(function (res) {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.arrayBuffer();
      })
      .then(function (arrBuf) {
        const ctx = getAudioCtx();
        if (!ctx || typeof ctx.decodeAudioData !== 'function') return null;
        return new Promise(function (resolve) {
          ctx.decodeAudioData(
            arrBuf.slice(0),
            function (decoded) {
              decodedCache.set(file, decoded);
              resolve(decoded);
            },
            function () { resolve(null); }
          );
        });
      })
      .catch(function () { return null; })
      .finally(function () { pendingFetch.delete(file); });

    pendingFetch.set(file, p);
    return p;
  }

  function preloadPhonemes(fileList) {
    const list = Array.isArray(fileList) ? fileList : [];
    const seen = {};
    list.forEach(function (f) {
      if (f && !seen[f] && !decodedCache.has(f)) {
        seen[f] = true;
        loadPhonemeBuffer(f);
      }
    });
  }

  function playSingleMp3File(filename, myToken) {
    return new Promise(function (resolve) {
      if (myToken !== runToken || !filename) { resolve(); return; }
      const file = String(filename).trim();
      const url = PHONEME_BASE + encodeURIComponent(file);

      function fallbackHtmlAudio() {
        if (myToken !== runToken) { resolve(); return; }
        let settled = false;
        const done = function () {
          if (settled) return;
          settled = true;
          if (activeHtmlAudio === a) activeHtmlAudio = null;
          resolve();
        };
        const a = new Audio(url);
        activeHtmlAudio = a;
        a.preload = 'auto';
        a.onended = done;
        a.onerror = done;
        timers.push(setTimeout(done, 1800));
        try {
          const pr = a.play();
          if (pr && typeof pr.catch === 'function') pr.catch(done);
        } catch (_) { done(); }
      }

      const ctx = getAudioCtx();
      if (!ctx) { fallbackHtmlAudio(); return; }

      loadPhonemeBuffer(file).then(function (buf) {
        if (myToken !== runToken) { resolve(); return; }
        if (!buf) { fallbackHtmlAudio(); return; }
        try {
          const src = ctx.createBufferSource();
          src.buffer = buf;
          src.connect(ctx.destination);
          activeBufferSources.push(src);
          let settled = false;
          const done = function () {
            if (settled) return;
            settled = true;
            activeBufferSources = activeBufferSources.filter(function (s) { return s !== src; });
            resolve();
          };
          src.onended = done;
          timers.push(setTimeout(done, Math.ceil(buf.duration * 1000) + 450));
          src.start(0);
        } catch (_) {
          fallbackHtmlAudio();
        }
      });
    });
  }

  function playMp3GroupOnce(mp3List, myToken) {
    const files = (Array.isArray(mp3List) ? mp3List : [mp3List]).filter(Boolean);
    if (!files.length) return Promise.resolve();
    let chain = Promise.resolve();
    files.forEach(function (f, idx) {
      chain = chain.then(function () {
        if (myToken !== runToken) return;
        return playSingleMp3File(f, myToken).then(function () {
          if (myToken !== runToken || idx === files.length - 1) return;
          return new Promise(function (res) { timers.push(setTimeout(res, 55)); });
        });
      });
    });
    return chain;
  }

  function pickBestDeviceVoice(isKo) {
    if (!('speechSynthesis' in global)) return null;
    try {
      const list = global.speechSynthesis.getVoices() || [];
      if (!list.length) return null;
      if (isKo) {
        return list.find(function (v) { return /ko[-_]KR/i.test(v.lang) && /Google/i.test(v.name); })
          || list.find(function (v) { return /ko[-_]KR/i.test(v.lang); })
          || list.find(function (v) { return /^ko/i.test(v.lang); })
          || null;
      }
      return list.find(function (v) { return /en[-_]US/i.test(v.lang) && /Google/i.test(v.name); })
        || list.find(function (v) { return /^en/i.test(v.lang) && /Google/i.test(v.name); })
        || list.find(function (v) { return /en[-_]US/i.test(v.lang) && /Samantha|Aria|Jenny|Natural/i.test(v.name); })
        || list.find(function (v) { return /en[-_]US/i.test(v.lang); })
        || list.find(function (v) { return /^en/i.test(v.lang); })
        || null;
    } catch (_) {
      return null;
    }
  }

  /* ---------- 단어·문장·한글 뜻 TTS 재생 (기본: 기기 Google TTS / 선택: Live TTS) ---------- */
  function speakTtsCue(cue, myToken) {
    return new Promise(function (resolve) {
      if (myToken !== runToken || !cue || !cue.text) { resolve(); return; }
      let settled = false;
      const done = function () {
        if (settled) return;
        settled = true;
        resolve();
      };

      const useLive = getSelectedEngine() === 'live';
      const estMs = useLive
        ? Math.max(2000, Math.min(9000, String(cue.text).length * 140 + 1800))
        : Math.max(1200, Math.min(5500, String(cue.text).length * 110 + 950));
      timers.push(setTimeout(done, estMs));

      if (useLive) {
        syncMathBankRateProvider();
        const sp = global.MathBank && global.MathBank.speech;
        if (sp) {
          try {
            if (cue.kind === 'ko' && typeof sp.speakKorean === 'function') {
              sp.speakKorean(cue.text, true, done);
              return;
            }
            if (typeof sp.speakEnglish === 'function') {
              sp.speakEnglish(cue.text, true, done);
              return;
            }
            if (typeof sp.speak === 'function') {
              sp.speak(cue.text, true, done);
              return;
            }
          } catch (_) {}
        }
      }

      if (!('speechSynthesis' in global)) {
        timers.push(setTimeout(done, 400));
        return;
      }
      try {
        global.speechSynthesis.cancel();
        const isKo = cue.kind === 'ko';
        const u = new SpeechSynthesisUtterance(String(cue.text));
        u.lang = cue.lang || (isKo ? 'ko-KR' : 'en-US');
        const voice = pickBestDeviceVoice(isKo);
        if (voice) u.voice = voice;
        u.rate = cue.rate || (isKo ? 0.96 : getRate());
        u.onend = done;
        u.onerror = done;
        global.speechSynthesis.speak(u);
      } catch (_) {
        done();
      }
    });
  }

  /* ---------- 범용 오디오 시퀀스 실행기 (재생 중 모든 버튼 자동 잠금) ---------- */
  function playSequence(cues, opts) {
    cancel();
    const myToken = runToken;
    const o = opts || {};
    const list = Array.isArray(cues) ? cues : [];
    if (!list.length) {
      if (typeof o.onDone === 'function') o.onDone();
      return myToken;
    }

    const lockUi = !o.allowInterrupt;
    if (lockUi) lockUiForAudio();

    function finish() {
      if (myToken !== runToken) return;
      if (lockUi) unlockUiForAudio();
      if (typeof o.onDone === 'function') o.onDone();
    }

    function next(idx) {
      if (myToken !== runToken) return;
      if (idx >= list.length) {
        finish();
        return;
      }
      const cue = list[idx];
      if (typeof o.onCue === 'function') o.onCue(cue, idx, list.length);
      const gap = typeof cue.gapMs === 'number' ? cue.gapMs : 180;

      const isStandaloneArticleA = cue && cue.kind === 'en' && String(cue.text || '').trim().toLowerCase() === 'a';
      const stepPromise = cue.kind === 'mp3'
        ? playMp3GroupOnce(cue.mp3s, myToken)
        : (isStandaloneArticleA
            ? playMp3GroupOnce(['schwa.mp3'], myToken)
            : speakTtsCue(cue, myToken));

      stepPromise.then(function () {
        if (myToken !== runToken) return;
        if (idx + 1 >= list.length) {
          finish();
        } else {
          timers.push(setTimeout(function () { next(idx + 1); }, gap));
        }
      });
    }

    next(0);
    return myToken;
  }

  function cleanText(raw) {
    if (EngApp.phonics && EngApp.phonics.cleanWord) return EngApp.phonics.cleanWord(raw);
    return String(raw || '').replace(/\([^)]*\)/g, '').trim();
  }

  function cleanSentence(raw) {
    return String(raw || '').replace(/\{\{|\}\}|\([^)]*\)/g, '').replace(/\s+/g, ' ').trim();
  }

  /* Stage 1 초기 진입 / 통암기 빈칸 진입: 영단어 발음 2회 */
  function playWordTwice(wordObj, opts) {
    const w = cleanText(typeof wordObj === 'string' ? wordObj : (wordObj && wordObj.word));
    return playSequence([
      { kind: 'en', text: w, lang: 'en-US', label: w, gapMs: 260 },
      { kind: 'en', text: w, lang: 'en-US', label: w, gapMs: 60 }
    ], opts);
  }

  /* 단독 듣기: 영단어 발음 1회 */
  function playWordOnce(wordObj, opts) {
    const w = cleanText(typeof wordObj === 'string' ? wordObj : (wordObj && wordObj.word));
    return playSequence([
      { kind: 'en', text: w, lang: 'en-US', label: w, gapMs: 40 }
    ], opts);
  }

  /* Stage 1 2차 터치: 영단어 + 한글 뜻 */
  function playWordAndMeaning(wordObj, opts) {
    const w = cleanText(wordObj && wordObj.word);
    const ko = String((wordObj && wordObj.meaning) || '').trim();
    const cues = [{ kind: 'en', text: w, lang: 'en-US', label: w, gapMs: 200 }];
    if (ko) cues.push({ kind: 'ko', text: ko, lang: 'ko-KR', rate: 0.96, label: ko, gapMs: 40 });
    return playSequence(cues, opts);
  }

  /* 실제 IPA 음가 mp3 1회 재생 (44개 개별 음가 미리듣기 등) */
  function playPhonemeOnce(mp3List, opts) {
    const files = (Array.isArray(mp3List) ? mp3List : [mp3List]).filter(Boolean);
    if (!files.length) return 0;
    return playSequence([
      { kind: 'mp3', mp3s: files, label: files.join('+'), gapMs: 40 }
    ], opts);
  }

  /* Stage 2 진입 & 다시 듣기: 영단어 1회 → 빈칸 음가(.mp3) 1회 */
  function playWordAndPhonemeOnce(wordObj, mp3List, opts) {
    const w = cleanText(typeof wordObj === 'string' ? wordObj : (wordObj && wordObj.word));
    const files = (Array.isArray(mp3List) ? mp3List : [mp3List]).filter(Boolean);
    const cues = [{ kind: 'en', text: w, lang: 'en-US', label: w, gapMs: 240 }];
    if (files.length) cues.push({ kind: 'mp3', mp3s: files, label: files.join('+'), gapMs: 60 });
    return playSequence(cues, opts);
  }

  /* Stage 2 보기 터치(정답·오답 공통): 선택한 음가(.mp3) 1회 → 영단어 1회 */
  function playPhonemeAndWordOnce(mp3List, wordObj, opts) {
    const files = (Array.isArray(mp3List) ? mp3List : [mp3List]).filter(Boolean);
    const w = cleanText(typeof wordObj === 'string' ? wordObj : (wordObj && wordObj.word));
    const cues = [];
    if (files.length) cues.push({ kind: 'mp3', mp3s: files, label: files.join('+'), gapMs: 220 });
    cues.push({ kind: 'en', text: w, lang: 'en-US', label: w, gapMs: 60 });
    return playSequence(cues, opts);
  }

  /* 실제 IPA 음가 mp3 2회 연속 재생 */
  function playPhonemeTwice(mp3List, opts) {
    const files = (Array.isArray(mp3List) ? mp3List : [mp3List]).filter(Boolean);
    if (!files.length) {
      if (opts && typeof opts.onDone === 'function') opts.onDone();
      return 0;
    }
    return playSequence([
      { kind: 'mp3', mp3s: files, label: files.join('+'), gapMs: 220 },
      { kind: 'mp3', mp3s: files, label: files.join('+'), gapMs: 60 }
    ], opts);
  }

  /* Stage 2 따라쓰기 완료 / 음가+단어 확인: 실제 IPA 음가 mp3 2회 + 완성 영단어 1회 */
  function playPhonemeTwiceAndWord(mp3List, wordObj, opts) {
    const files = (Array.isArray(mp3List) ? mp3List : [mp3List]).filter(Boolean);
    const w = cleanText(wordObj && wordObj.word);
    if (!files.length) return playWordOnce(wordObj, opts);
    return playSequence([
      { kind: 'mp3', mp3s: files, label: files.join('+'), gapMs: 200 },
      { kind: 'mp3', mp3s: files, label: files.join('+'), gapMs: 260 },
      { kind: 'en', text: w, lang: 'en-US', label: w, gapMs: 60 }
    ], opts);
  }

  /* 하위 호환 별칭 (기존 호출부 지원) */
  function playPhonicsTwiceAndWord(chunkOrMp3s, wordObj, opts) {
    if (Array.isArray(chunkOrMp3s)) {
      return playPhonemeTwiceAndWord(chunkOrMp3s, wordObj, opts);
    }
    if (EngApp.phonics && wordObj) {
      const qs = EngApp.phonics.selectBlankQuestions(wordObj, { maxBlanks: 1 });
      if (qs[0] && qs[0].mp3s && qs[0].mp3s.length) {
        return playPhonemeTwiceAndWord(qs[0].mp3s, wordObj, opts);
      }
    }
    return playWordOnce(wordObj, opts);
  }

  /* 문장 빈칸 완성: 문장 전체 발음 1회 */
  function playSentence(sentEn, opts) {
    const txt = cleanSentence(sentEn);
    if (!txt) {
      if (opts && typeof opts.onDone === 'function') opts.onDone();
      return 0;
    }
    return playSequence([
      { kind: 'sentence', text: txt, lang: 'en-US', label: txt, gapMs: 60 }
    ], opts);
  }

  /* ---------- 전 단계 공용 3행 고정 슬롯 카드 빌더 ---------- */
  function buildPokemonWaveBars(isPlaying) {
    return (
      '<div class="wf-pk-wave-bars' + (isPlaying ? ' is-playing' : '') + '" aria-hidden="true">' +
      '<span></span><span></span><span></span><span></span><span></span>' +
      '<span></span><span></span><span></span><span></span>' +
      '</div>'
    );
  }

  function buildVisualInner(wordObj, visualMode, isPlaying) {
    const esc = EngApp.state.esc;
    if (visualMode === 'wave') {
      return buildPokemonWaveBars(isPlaying);
    }
    const url = EngApp.data && EngApp.data.getStickerUrl ? EngApp.data.getStickerUrl(wordObj) : '';
    const letter = esc((cleanText(wordObj && wordObj.word)[0] || '?').toUpperCase());
    const fallback = '<span class="wf-visual-fallback">' + letter + '</span>';
    if (!url) return fallback;
    return (
      '<img src="' + esc(url) + '" alt="' + esc(wordObj.word) + '" onerror="this.style.display=\'none\';if(this.nextElementSibling)this.nextElementSibling.style.display=\'inline-flex\'" />' +
      '<span class="wf-visual-fallback" style="display:none;">' + letter + '</span>'
    );
  }

  function renderFixedCard(opts) {
    const o = opts || {};
    const esc = EngApp.state.esc;
    const isWave = o.visualMode === 'wave';
    const cardCls = ['wf-fixed-card'];
    if (o.cardClickable) cardCls.push('is-tap');
    if (o.isPlaying) cardCls.push('is-playing');

    const visCls = ['wf-slot-visual'];
    visCls.push(isWave ? 'is-wave-box' : 'is-img-ready');
    if (o.visualClickable) visCls.push('is-tap');
    if (o.isPlaying) visCls.push('is-playing');

    const wordInner = o.wordHtml != null
      ? o.wordHtml
      : '<div class="wf-word-ghost" aria-hidden="true"></div>';
    const meaningInner = o.showMeaning && o.wordObj && o.wordObj.meaning
      ? '<div class="wf-meaning-text">' + esc(o.wordObj.meaning) + '</div>'
      : '<div class="wf-meaning-ghost" aria-hidden="true"></div>';

    return (
      '<div class="' + cardCls.join(' ') + '"' +
      (o.cardId ? ' id="' + esc(o.cardId) + '"' : '') +
      (o.cardClickable ? ' role="button" tabindex="0"' : '') + '>' +
      '<div class="' + visCls.join(' ') + '"' + (o.visualId ? ' id="' + esc(o.visualId) + '"' : '') + '>' +
      buildVisualInner(o.wordObj, o.visualMode || 'image', !!o.isPlaying) +
      '</div>' +
      '<div class="wf-slot-word"' + (o.wordSlotId ? ' id="' + esc(o.wordSlotId) + '"' : '') + '>' + wordInner + '</div>' +
      '<div class="wf-slot-meaning">' + meaningInner + '</div>' +
      '</div>'
    );
  }

  /* 아이 2: 파닉스 분절 순차 재생 (c → a → t → 0.32s 대기 → cat) + 타일 하이라이트 동기화 */
  function playBlendSequence(tokens, wordObj, opts) {
    const o = Object.assign({ allowInterrupt: true }, opts || {});
    const list = Array.isArray(tokens) ? tokens : [];
    const w = cleanText(typeof wordObj === 'string' ? wordObj : (wordObj && wordObj.word));
    const cues = [];
    for (let i = 0; i < list.length; i++) {
      const tok = list[i];
      if (!tok || !Array.isArray(tok.mp3s) || !tok.mp3s.length) continue;
      cues.push({
        kind: 'mp3',
        mp3s: tok.mp3s,
        tokenIdx: i,
        label: tok.text || '',
        gapMs: i === list.length - 1 ? 320 : 160
      });
    }
    if (w) {
      cues.push({
        kind: 'en',
        text: w,
        lang: 'en-US',
        isWholeWord: true,
        label: w,
        gapMs: 80
      });
    }
    return playSequence(cues, o);
  }

  /* 아이 2: 보기 터치 피드백 (오답: 선택 음가만 짧게 / 정답: 음가 → 곧바로 전체 영단어) */
  function playChoiceFeedback(mp3s, wordObj, isCorrect, opts) {
    const o = Object.assign({ allowInterrupt: true }, opts || {});
    const cues = [];
    if (Array.isArray(mp3s) && mp3s.length) {
      cues.push({
        kind: 'mp3',
        mp3s: mp3s,
        isChoicePh: true,
        gapMs: isCorrect ? 180 : 60
      });
    }
    if (isCorrect) {
      const w = cleanText(typeof wordObj === 'string' ? wordObj : (wordObj && wordObj.word));
      if (w) {
        cues.push({
          kind: 'en',
          text: w,
          lang: 'en-US',
          isWholeWord: true,
          label: w,
          gapMs: 80
        });
      }
    }
    return playSequence(cues, o);
  }

  // 앱 시작 시 오염된 음성 DB 자동 점검·정리 (백그라운드 1회)
  setTimeout(function () {
    syncMathBankRateProvider();
    inspectAndRepairTtsDb();
  }, 600);

  EngApp.audioSeq = {
    cancel: cancel,
    isPlaying: isPlaying,
    preloadPhonemes: preloadPhonemes,
    playSequence: playSequence,
    playBlendSequence: playBlendSequence,
    playChoiceFeedback: playChoiceFeedback,
    playWordTwice: playWordTwice,
    playWordOnce: playWordOnce,
    playWordAndMeaning: playWordAndMeaning,
    playPhonemeOnce: playPhonemeOnce,
    playWordAndPhonemeOnce: playWordAndPhonemeOnce,
    playPhonemeAndWordOnce: playPhonemeAndWordOnce,
    playPhonemeTwice: playPhonemeTwice,
    playPhonemeTwiceAndWord: playPhonemeTwiceAndWord,
    playPhonicsTwiceAndWord: playPhonicsTwiceAndWord,
    playSentence: playSentence,
    getTtsStatus: getTtsStatus,
    inspectAndRepairTtsDb: inspectAndRepairTtsDb,
    recreateTtsDb: recreateTtsDb
  };

  EngApp.fixedCard = {
    render: renderFixedCard
  };
})(window);
