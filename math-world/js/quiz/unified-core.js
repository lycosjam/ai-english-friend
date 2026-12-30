/* =========================================================
   math-world/js/quiz/unified-core.js · 통합 반응형 퀴즈 공용 코어 (도판·채점·TTS)
   - WorldApp._quizUnified.core 등록 (quiz.js 직후 로드)
   - MathBank.problemCard / visuals / speech 공용 API 무수정 호출
   ========================================================= */
(function (global) {
  'use strict';
  const WorldApp = (global.WorldApp = global.WorldApp || {});
  const ns = (WorldApp._quizUnified = WorldApp._quizUnified || {});
  const CIRCLED = ['①', '②', '③', '④', '⑤'];

  function getModalRoot() {
    return document.getElementById('world-modal-root');
  }

  function escHtml(s) {
    if (global.MathBank && global.MathBank.problemCard && global.MathBank.problemCard.escHtml) {
      return global.MathBank.problemCard.escHtml(s);
    }
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function stripHtml(s) {
    if (global.MathBank && global.MathBank.problemCard && global.MathBank.problemCard.stripHtml) {
      return global.MathBank.problemCard.stripHtml(s);
    }
    return String(s || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  }

  function normalizeAns(v) {
    if (global.MathBank && global.MathBank.problemCard && global.MathBank.problemCard.normalizeAns) {
      return global.MathBank.problemCard.normalizeAns(v);
    }
    return String(v == null ? '' : v).replace(/\s+/g, '').trim();
  }

  function checkAnswer(userAns, q) {
    if (global.MathBank && global.MathBank.problemCard && global.MathBank.problemCard.isCorrectAnswer) {
      return global.MathBank.problemCard.isCorrectAnswer(userAns, q);
    }
    const u = normalizeAns(userAns);
    if (!u) return false;
    const a1 = normalizeAns(q.answer);
    const a2 = normalizeAns(q.answerDisplay);
    return u === a1 || (!!a2 && u === a2);
  }

  function renderUnifiedVisual(q, typedStr, showTypedSlot, stepState) {
    const pc = global.MathBank && global.MathBank.problemCard;
    if (pc && typeof pc.renderVisualHTML === 'function') {
      return pc.renderVisualHTML(q, {
        typed: typedStr || '',
        showTypedSlot: !!showTypedSlot,
        slotId: 'mwq-typed-slot',
        stepState: stepState || null
      });
    }
    if (q.visualHTML) return q.visualHTML;
    if (q.visual && global.MathBank && global.MathBank.visuals && global.MathBank.visuals.render) {
      try { return global.MathBank.visuals.render(q.visual) || ''; } catch (_) {}
    }
    return '';
  }

  function fitModalVisuals(root) {
    const pc = global.MathBank && global.MathBank.problemCard;
    if (pc && typeof pc.scheduleFit === 'function') {
      pc.scheduleFit(root);
    }
  }

  function isMuted() {
    const s = WorldApp.state && WorldApp.state.get && WorldApp.state.get().settings;
    return !!(s && s.muted);
  }

  let activeSpeechRole = '';

  function isSpeechActive() {
    if (global.MathBank && global.MathBank.speech && typeof global.MathBank.speech.isSpeaking === 'function') {
      if (global.MathBank.speech.isSpeaking()) return true;
    }
    try {
      if (typeof global.speechSynthesis !== 'undefined' && global.speechSynthesis && (global.speechSynthesis.speaking || global.speechSynthesis.pending)) {
        return true;
      }
    } catch (_) {}
    return false;
  }

  function isPromptSpeaking(pendingAutoTimer) {
    return (activeSpeechRole === 'prompt' && isSpeechActive()) || !!pendingAutoTimer;
  }

  function stopAllTts() {
    activeSpeechRole = '';
    if (WorldApp.pokemonDex && typeof WorldApp.pokemonDex.stopSpeech === 'function') {
      try { WorldApp.pokemonDex.stopSpeech(); } catch (_) {}
    }
    if (global.MathBank && global.MathBank.speech && typeof global.MathBank.speech.stop === 'function') {
      try { global.MathBank.speech.stop(); } catch (_) {}
    }
    if (typeof global.speechSynthesis !== 'undefined' && global.speechSynthesis) {
      try {
        if (global.speechSynthesis.speaking || global.speechSynthesis.pending) {
          global.speechSynthesis.cancel();
        }
      } catch (_) {}
    }
  }

  function speakMixedText(rawText, role) {
    stopAllTts();
    if (!rawText || isMuted()) return;
    const text = String(rawText).trim();
    if (!text) return;
    activeSpeechRole = role || 'prompt';
    if (global.MathBank && global.MathBank.speech && typeof global.MathBank.speech.speak === 'function') {
      global.MathBank.speech.speak(text, true);
      return;
    }
    if (typeof global.speechSynthesis !== 'undefined' && global.speechSynthesis) {
      try {
        const u = new SpeechSynthesisUtterance(text);
        u.lang = 'ko-KR';
        u.rate = 0.96;
        global.speechSynthesis.speak(u);
      } catch (_) {}
    }
  }

  function formatChoiceSpeechText(val, mode) {
    const raw = String(val == null ? '' : val).trim();
    if (mode === 'compare') {
      if (raw === '>') return '크다';
      if (raw === '=') return '같다';
      if (raw === '<') return '작다';
    }
    return raw;
  }

  function speakChoiceIfAllowed(val, mode, pendingAutoTimer) {
    if (isMuted() || isPromptSpeaking(pendingAutoTimer)) return;
    const speechTxt = formatChoiceSpeechText(val, mode);
    if (!speechTxt) return;
    const shouldSpeak = (global.MathBank && global.MathBank.speech && typeof global.MathBank.speech.shouldSpeakChoice === 'function')
      ? global.MathBank.speech.shouldSpeakChoice(speechTxt)
      : /[가-힣ㄱ-ㅎㅏ-ㅣ㉠-㉭A-Za-z]/.test(speechTxt);
    if (!shouldSpeak) return;
    speakMixedText(speechTxt, 'choice');
  }

  function bindTouchableSpeech(el, getTextFn, opts) {
    if (!el) return;
    const ignoreWhileSpeaking = !!(opts && opts.ignoreWhileSpeaking);
    const role = (opts && opts.role) || 'prompt';
    const trigger = function () {
      if (ignoreWhileSpeaking && isSpeechActive()) return;
      const txt = getTextFn();
      if (txt) speakMixedText(txt, role);
    };
    el.addEventListener('click', trigger);
    el.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        trigger();
      }
    });
  }

  ns.core = {
    CIRCLED: CIRCLED,
    getModalRoot: getModalRoot,
    escHtml: escHtml,
    stripHtml: stripHtml,
    normalizeAns: normalizeAns,
    checkAnswer: checkAnswer,
    renderUnifiedVisual: renderUnifiedVisual,
    fitModalVisuals: fitModalVisuals,
    isMuted: isMuted,
    isSpeechActive: isSpeechActive,
    isPromptSpeaking: isPromptSpeaking,
    stopAllTts: stopAllTts,
    speakMixedText: speakMixedText,
    formatChoiceSpeechText: formatChoiceSpeechText,
    speakChoiceIfAllowed: speakChoiceIfAllowed,
    bindTouchableSpeech: bindTouchableSpeech
  };
})(window);
