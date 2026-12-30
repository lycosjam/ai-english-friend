/* =========================================================
   js/quiz.js · 산 던전(연산/단원 맞춤 출제 · 5단계 별 보상) & 사막 던전(상식 7 + 영단어 3) 퀴즈 퍼사드
   - 하위 분할: js/quiz/mountain-modal.js, desert-modal.js, stage-records.js
   - WorldApp._quizShared 공용 TTS/도판/별 아이콘 헬퍼 및 WorldApp.quiz 2단계 병합 공개
   ========================================================= */
(function (global) {
  'use strict';
  const WorldApp = (global.WorldApp = global.WorldApp || {});
  const parts = WorldApp._quizParts || {};
  const mountain = parts.mountain || {};
  const desert = parts.desert || {};
  const stageRecords = parts.stageRecords || {};

  function getModalRoot() {
    return document.getElementById('world-modal-root');
  }

  function escHtml(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function isMuted() {
    const curSt = WorldApp.state && WorldApp.state.get && WorldApp.state.get().settings;
    return !!(curSt && curSt.muted);
  }

  function stopAllTts() {
    if (WorldApp.pokemonDex && typeof WorldApp.pokemonDex.stopSpeech === 'function') {
      try { WorldApp.pokemonDex.stopSpeech(); } catch (_) {}
    }
    if (global.MathBank && global.MathBank.speech && typeof global.MathBank.speech.stop === 'function') {
      try { global.MathBank.speech.stop(); } catch (_) {}
    }
    if (typeof global.speechSynthesis !== 'undefined' && global.speechSynthesis) {
      try { global.speechSynthesis.cancel(); } catch (_) {}
    }
    try {
      if (document && document.body) document.body.classList.remove('pk-tts-locked');
      const mRoot = getModalRoot();
      if (mRoot) mRoot.classList.remove('pk-tts-locked');
    } catch (_) {}
  }

  function speakMixedText(rawText) {
    stopAllTts();
    if (!rawText || isMuted()) return;
    const text = String(rawText).trim();
    if (!text) return;
    if (global.MathBank && global.MathBank.speech && typeof global.MathBank.speech.speakMixed === 'function') {
      global.MathBank.speech.speakMixed(text, { force: true });
      return;
    }
    if (typeof global.speechSynthesis !== 'undefined' && global.speechSynthesis) {
      try {
        const u = new SpeechSynthesisUtterance(text);
        u.lang = /[가-힣]/.test(text) ? 'ko-KR' : 'en-US';
        u.rate = 0.96;
        global.speechSynthesis.speak(u);
      } catch (_) {}
    }
  }

  function bindTouchableSpeech(el, getTextFn) {
    if (!el) return;
    el.addEventListener('click', function () {
      const txt = getTextFn();
      if (txt) speakMixedText(txt);
    });
    el.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        const txt = getTextFn();
        if (txt) speakMixedText(txt);
      }
    });
  }

  function renderVisualHTML(q, typedStr) {
    const v = q.visual || {};
    const shown = typedStr || '';
    if (v.type === 'vertical-calc') {
      return (
        '<div class="vcalc-box">' +
          '<div class="vcalc-op"></div><div class="vcalc-num">' + v.a + '</div>' +
          '<div class="vcalc-op">' + v.op + '</div><div class="vcalc-num">' + v.b + '</div>' +
          '<div class="vcalc-bar"></div>' +
          '<div class="vcalc-ans" id="q-typed-slot">' + (shown || '?') + '</div>' +
        '</div>'
      );
    }
    const rawHtml = v.html || ('<b>' + (q.prompt || '계산해 보세요') + '</b>');
    const filled = rawHtml.replace(
      /<span class="inline-blank[^"]*"[^>]*><\/span>/g,
      '<span class="inline-blank" id="q-typed-slot">' + (shown || '?') + '</span>'
    );
    return '<div class="quiz-formula">' + filled + '</div>';
  }

  function renderStarIcons(stars, maxStars) {
    const total = maxStars || 5;
    const val = Math.max(0, Math.min(total, Math.floor(Number(stars) || 0)));
    let html = '<span class="m-stars-row" aria-label="별 ' + val + '개 / ' + total + '개" style="display:inline-flex;gap:2px;align-items:center;">';
    for (let i = 1; i <= total; i++) {
      if (i <= val) {
        html += '<span class="m-star is-full" style="color:#F59E0B;text-shadow:0 1px 2px rgba(245,158,11,0.35);">★</span>';
      } else {
        html += '<span class="m-star is-empty" style="color:#FCD34D;opacity:0.42;">★</span>';
      }
    }
    html += '</span>';
    return html;
  }

  WorldApp._quizShared = {
    getModalRoot: getModalRoot,
    escHtml: escHtml,
    isMuted: isMuted,
    stopAllTts: stopAllTts,
    speakMixedText: speakMixedText,
    bindTouchableSpeech: bindTouchableSpeech,
    renderVisualHTML: renderVisualHTML,
    renderStarIcons: renderStarIcons
  };

  WorldApp.quiz = {
    openUnitQuizModal: function (opts) {
      if (WorldApp.bankBridge && WorldApp.bankBridge.openUnitQuizModal) {
        return WorldApp.bankBridge.openUnitQuizModal(opts);
      }
    },
    openQuestionModal: mountain.openQuestionModal,
    openClearSummaryModal: mountain.openClearSummaryModal,
    openDesertQuestionModal: desert.openDesertQuestionModal,
    openDesertClearModal: desert.openDesertClearModal,
    openMountainStageSelectModal: stageRecords.openMountainStageSelectModal,
    openRecordBoardModal: stageRecords.openRecordBoardModal,
    openTimeAttackModal: stageRecords.openTimeAttackModal
  };
})(window);
