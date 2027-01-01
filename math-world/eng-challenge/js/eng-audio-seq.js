/* =========================================================
 * math-world/eng-challenge/js/eng-audio-seq.js
 * 단계별 오디오 재생 시퀀스 훅 (추후 커스텀 TTS 드라이버 연동부 분리)
 * + 전 단계 공용 3행 고정 슬롯 카드 렌더러 (파형 SVG · 카드 전체 터치)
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

  function cleanSentence(raw) {
    return String(raw || '').replace(/\{\{|\}\}|\([^)]*\)/g, '').replace(/\s+/g, ' ').trim();
  }

  /* Stage 1 초기 진입: 영단어 발음 2회 */
  function playWordTwice(wordObj, opts) {
    const w = cleanText(wordObj && wordObj.word);
    return playSequence([
      { kind: 'en', text: w, lang: 'en-US', label: w, durationMs: 780, gapMs: 320 },
      { kind: 'en', text: w, lang: 'en-US', label: w, durationMs: 780, gapMs: 120 }
    ], opts);
  }

  /* Stage 1 1차 터치 / 단독 듣기: 영단어 발음 1회 */
  function playWordOnce(wordObj, opts) {
    const w = cleanText(wordObj && wordObj.word);
    return playSequence([
      { kind: 'en', text: w, lang: 'en-US', label: w, durationMs: 780, gapMs: 100 }
    ], opts);
  }

  /* Stage 1 2차 터치: 영단어 + 한글 뜻 함께 재생 */
  function playWordAndMeaning(wordObj, opts) {
    const w = cleanText(wordObj && wordObj.word);
    const ko = String((wordObj && wordObj.meaning) || '').trim();
    const cues = [
      { kind: 'en', text: w, lang: 'en-US', label: w, durationMs: 780, gapMs: 240 }
    ];
    if (ko) {
      cues.push({ kind: 'ko', text: ko, lang: 'ko-KR', rate: 0.95, label: ko, durationMs: 820, gapMs: 100 });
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
    const phRate = Math.max(0.65, getRate() - 0.1);
    return playSequence([
      { kind: 'phoneme', text: spoken, lang: 'en-US', rate: phRate, label: lowChunk, durationMs: 620, gapMs: 260 },
      { kind: 'phoneme', text: spoken, lang: 'en-US', rate: phRate, label: lowChunk, durationMs: 620, gapMs: 320 },
      { kind: 'en', text: w, lang: 'en-US', label: w, durationMs: 820, gapMs: 120 }
    ], opts);
  }

  /* 문장 완성: 문장 전체 발음 1회 */
  function playSentence(sentEn, opts) {
    const txt = cleanSentence(sentEn);
    if (!txt) return 0;
    const dur = Math.max(950, Math.min(2600, txt.length * 65));
    return playSequence([
      { kind: 'sentence', text: txt, lang: 'en-US', label: txt, durationMs: dur, gapMs: 120 }
    ], opts);
  }

  /* ---------- 전 단계 공용 3행 고정 슬롯 카드 빌더 ---------- */
  function buildWaveformSvg(isPlaying) {
    return (
      '<svg class="wf-wave-svg' + (isPlaying ? ' is-active' : '') + '" viewBox="0 0 240 96" aria-hidden="true">' +
      '<line class="wf-wave-base" x1="8" y1="48" x2="232" y2="48" />' +
      '<path class="wf-wave-back" d="M 10 48 C 24 48, 30 30, 44 30 C 58 30, 64 68, 78 68 C 92 68, 100 18, 120 18 C 140 18, 148 78, 162 78 C 176 78, 182 32, 196 32 C 210 32, 216 48, 230 48" />' +
      '<path class="wf-wave-main" d="M 10 48 C 22 48, 28 62, 42 62 C 56 62, 64 16, 80 16 C 96 16, 104 82, 120 82 C 136 82, 144 14, 160 14 C 176 14, 184 64, 198 64 C 212 64, 218 48, 230 48" />' +
      '</svg>'
    );
  }

  function buildVisualInner(wordObj, visualMode, isPlaying) {
    const esc = EngApp.state.esc;
    if (visualMode === 'wave') {
      return buildWaveformSvg(isPlaying);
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
    const cardCls = ['wf-fixed-card'];
    if (o.cardClickable) cardCls.push('is-tap');
    if (o.isPlaying) cardCls.push('is-playing');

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

  EngApp.audioSeq = {
    cancel: cancel,
    setDriver: setDriver,
    getPhonemeLabel: getPhonemeLabel,
    playSequence: playSequence,
    playWordTwice: playWordTwice,
    playWordOnce: playWordOnce,
    playWordAndMeaning: playWordAndMeaning,
    playPhonicsTwiceAndWord: playPhonicsTwiceAndWord,
    playSentence: playSentence
  };

  EngApp.fixedCard = {
    render: renderFixedCard
  };
})(window);
