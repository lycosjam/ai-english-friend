/* =========================================================
 * math-world/eng-challenge/js/eng-audio-seq.js
 * 단계별 오디오 재생 시퀀스 훅 (추후 커스텀 TTS 드라이버 연동부 분리)
 * + 전 단계 공용 고정 슬롯 카드 렌더러 (EngApp.fixedCard)
 * ========================================================= */
(function (global) {
  'use strict';
  const EngApp = (global.EngApp = global.EngApp || {});

  const PHONICS_KO_HINT = {
    b: '브', c: '크', d: '드', f: '프', g: '그', h: '흐', j: '즈',
    k: '크', l: '을', m: '음', n: '은', p: '프', q: '크', r: '르',
    s: '스', t: '트', v: '브', w: '우', x: '크스', y: '이', z: '즈',
    a: '애', e: '에', i: '이', o: '오', u: '어',
    sh: '쉬', ch: '취', th: '쓰', wh: '우', ph: '프', ck: '크',
    ng: '응', nk: '응크', qu: '쿠', ee: '이:', ea: '이:', oo: '우:',
    oa: '오우', ai: '에이', ay: '에이', ow: '아우', ou: '아우',
    oi: '오이', oy: '오이', aw: '오', au: '오', ew: '유', ue: '우',
    ar: '아르', er: '어르', ir: '어르', or: '오르', ur: '어르',
    ear: '이어', air: '에어', igh: '아이', tion: '션', sion: '전',
    tch: '취', dge: '쥐'
  };

  let runToken = 0;
  let timers = [];
  let customDriver = null;

  function clearTimers() {
    for (let i = 0; i < timers.length; i++) clearTimeout(timers[i]);
    timers = [];
  }

  function cancel() {
    runToken += 1;
    clearTimers();
    try {
      if ('speechSynthesis' in global) global.speechSynthesis.cancel();
    } catch (_) {}
  }

  function setDriver(driverFn) {
    customDriver = typeof driverFn === 'function' ? driverFn : null;
  }

  function getPhonemeLabel(chunk) {
    const low = String(chunk || '').toLowerCase().replace(/[^a-z]/g, '');
    return PHONICS_KO_HINT[low] || low || '';
  }

  function getRate() {
    try {
      const st = EngApp.state && EngApp.state.getState ? EngApp.state.getState() : null;
      return Number((st && st.sheetConfig && st.sheetConfig.ttsRate) || 0.85);
    } catch (_) {
      return 0.85;
    }
  }

  function speakCueBrowser(cue) {
    if (!('speechSynthesis' in global) || !cue || !cue.text) return;
    try {
      global.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(String(cue.text));
      u.lang = cue.lang || 'en-US';
      u.rate = cue.rate || getRate();
      global.speechSynthesis.speak(u);
    } catch (_) {}
  }

  function playSequence(cues, opts) {
    cancel();
    const myToken = runToken;
    const o = opts || {};
    const list = Array.isArray(cues) ? cues : [];

    function next(idx) {
      if (myToken !== runToken) return;
      if (idx >= list.length) {
        if (typeof o.onDone === 'function') o.onDone();
        return;
      }
      const cue = list[idx];
      if (typeof o.onCue === 'function') o.onCue(cue, idx, list.length);

      const ms = Number(cue.durationMs) || 800;
      const gap = Number(cue.gapMs) || 180;

      if (customDriver) {
        Promise.resolve(customDriver(cue)).then(function () {
          if (myToken !== runToken) return;
          timers.push(setTimeout(function () { next(idx + 1); }, gap));
        }).catch(function () {
          if (myToken !== runToken) return;
          timers.push(setTimeout(function () { next(idx + 1); }, gap));
        });
        return;
      }

      speakCueBrowser(cue);
      timers.push(setTimeout(function () { next(idx + 1); }, ms + gap));
    }

    next(0);
    return myToken;
  }

  function cleanText(raw) {
    return EngApp.gen && EngApp.gen.cleanWord
      ? EngApp.gen.cleanWord(raw)
      : String(raw || '').replace(/\([^)]*\)/g, '').trim();
  }

  /* Stage 1 초기 진입: 영단어 발음 2회 */
  function playWordTwice(wordObj, opts) {
    const w = cleanText(wordObj && wordObj.word);
    return playSequence([
      { kind: 'en', text: w, lang: 'en-US', label: '발음 1/2 · ' + w, durationMs: 780, gapMs: 320 },
      { kind: 'en', text: w, lang: 'en-US', label: '발음 2/2 · ' + w, durationMs: 780, gapMs: 120 }
    ], opts);
  }

  /* Stage 1 1차 터치 / 단독 듣기: 영단어 발음 1회 */
  function playWordOnce(wordObj, opts) {
    const w = cleanText(wordObj && wordObj.word);
    return playSequence([
      { kind: 'en', text: w, lang: 'en-US', label: '발음 · ' + w, durationMs: 780, gapMs: 100 }
    ], opts);
  }

  /* Stage 1 2차 터치: 영단어 + 한글 뜻 함께 재생 */
  function playWordAndMeaning(wordObj, opts) {
    const w = cleanText(wordObj && wordObj.word);
    const ko = String((wordObj && wordObj.meaning) || '').trim();
    const cues = [
      { kind: 'en', text: w, lang: 'en-US', label: '영단어 · ' + w, durationMs: 780, gapMs: 240 }
    ];
    if (ko) {
      cues.push({ kind: 'ko', text: ko, lang: 'ko-KR', rate: 0.95, label: '한글 뜻 · ' + ko, durationMs: 820, gapMs: 100 });
    }
    return playSequence(cues, opts);
  }

  /* Stage 2 핵심 음가 완료: 핵심 음가 2회 + 완성 영단어 1회 */
  function playPhonicsTwiceAndWord(chunk, wordObj, opts) {
    const w = cleanText(wordObj && wordObj.word);
    const isSight = EngApp.gen && EngApp.gen.isSightWord ? EngApp.gen.isSightWord(wordObj) : false;
    const lowChunk = String(chunk || '').toLowerCase().replace(/[^a-z]/g, '');
    if (isSight || !lowChunk || lowChunk === w.toLowerCase()) {
      return playWordOnce(wordObj, opts);
    }
    const spoken = EngApp.gen && EngApp.gen.getPhonicsSpokenText
      ? EngApp.gen.getPhonicsSpokenText(lowChunk, wordObj)
      : lowChunk;
    const koHint = getPhonemeLabel(lowChunk);
    const phRate = Math.max(0.65, getRate() - 0.1);
    return playSequence([
      { kind: 'phoneme', text: spoken, lang: 'en-US', rate: phRate, label: '핵심 음가 1/2 · ' + koHint + ' (' + lowChunk + ')', durationMs: 620, gapMs: 260 },
      { kind: 'phoneme', text: spoken, lang: 'en-US', rate: phRate, label: '핵심 음가 2/2 · ' + koHint + ' (' + lowChunk + ')', durationMs: 620, gapMs: 320 },
      { kind: 'en', text: w, lang: 'en-US', label: '완성 단어 · ' + w, durationMs: 820, gapMs: 120 }
    ], opts);
  }

  /* ---------- 전 단계 공용 고정 슬롯 카드 빌더 ---------- */
  function buildVisualInner(wordObj, visualMode, isPlaying, tapHint) {
    const esc = EngApp.state.esc;
    if (visualMode === 'wave') {
      return (
        '<div class="wf-wave-wrap' + (isPlaying ? ' is-active' : '') + '">' +
        '<span class="wf-wave-bar"></span><span class="wf-wave-bar"></span>' +
        '<span class="wf-wave-bar"></span><span class="wf-wave-bar"></span>' +
        '<span class="wf-wave-bar"></span><span class="wf-wave-bar"></span>' +
        '<span class="wf-wave-bar"></span>' +
        '</div>' +
        (tapHint ? '<span class="wf-tap-hint">' + esc(tapHint) + '</span>' : '')
      );
    }
    const url = EngApp.data && EngApp.data.getStickerUrl ? EngApp.data.getStickerUrl(wordObj) : '';
    const fallback = '<span class="wf-visual-fallback">' + esc((cleanText(wordObj && wordObj.word)[0] || '?').toUpperCase()) + '</span>';
    const imgTag = url
      ? '<img src="' + esc(url) + '" alt="' + esc(wordObj.word) + '" onerror="this.style.display=\'none\';if(this.nextElementSibling)this.nextElementSibling.style.display=\'inline-flex\'" />' +
        '<span class="wf-visual-fallback" style="display:none;">' + esc((cleanText(wordObj && wordObj.word)[0] || '?').toUpperCase()) + '</span>'
      : fallback;
    return imgTag + (tapHint ? '<span class="wf-tap-hint">' + esc(tapHint) + '</span>' : '');
  }

  function renderFixedCard(opts) {
    const o = opts || {};
    const esc = EngApp.state.esc;
    const visCls = ['wf-slot-visual'];
    if (o.visualMode !== 'wave') visCls.push('is-img-ready');
    if (o.visualClickable) visCls.push('is-tap');
    if (o.isPlaying) visCls.push('is-playing');

    const wordInner = o.wordHtml != null
      ? o.wordHtml
      : '<div class="wf-word-ghost" aria-hidden="true"></div>';
    const meaningInner = o.showMeaning && o.wordObj && o.wordObj.meaning
      ? '<div class="wf-meaning-text">' + esc(o.wordObj.meaning) + '</div>'
      : '<div class="wf-meaning-ghost" aria-hidden="true"></div>';
    const metaInner = o.metaHtml != null
      ? o.metaHtml
      : (o.audioLabel
        ? '<span class="wf-audio-pill' + (o.isPlaying ? ' is-speaking' : '') + '" id="wf-audio-pill"><span class="wf-audio-dot"></span><span id="wf-audio-text">' + esc(o.audioLabel) + '</span></span>'
        : '');

    return (
      '<div class="wf-fixed-card">' +
      '<div class="' + visCls.join(' ') + '"' + (o.visualId ? ' id="' + esc(o.visualId) + '"' : '') + (o.visualClickable ? ' role="button" tabindex="0"' : '') + '>' +
      buildVisualInner(o.wordObj, o.visualMode || 'image', !!o.isPlaying, o.tapHint || '') +
      '</div>' +
      '<div class="wf-slot-word"' + (o.wordSlotId ? ' id="' + esc(o.wordSlotId) + '"' : '') + '>' + wordInner + '</div>' +
      '<div class="wf-slot-meaning">' + meaningInner + '</div>' +
      '<div class="wf-slot-meta">' + metaInner + '</div>' +
      '</div>'
    );
  }

  EngApp.audioSeq = {
    cancel: cancel,
    setDriver: setDriver,
    getPhonemeLabel: getPhonemeLabel,
    playSequence: playSequence,
    playWordTwice: playWordTwice,
    playWordOnce: playWordOnce,
    playWordAndMeaning: playWordAndMeaning,
    playPhonicsTwiceAndWord: playPhonicsTwiceAndWord
  };

  EngApp.fixedCard = {
    render: renderFixedCard
  };
})(window);
