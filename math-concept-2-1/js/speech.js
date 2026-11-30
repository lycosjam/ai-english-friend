/* =========================================================
   js/speech.js · 초등 2학년 친화적 한국어 음성 안내 (Web Speech API)
   ========================================================= */
(function (global) {
  'use strict';
  const MathApp = (global.MathApp = global.MathApp || {});

  let enabled = true;
  let lastText = '';

  function pickKoreanVoice() {
    try {
      const synth = global.speechSynthesis;
      if (!synth) return null;
      const voices = synth.getVoices() || [];
      return voices.find(function (v) { return v.lang && v.lang.toLowerCase().indexOf('ko') === 0; }) || null;
    } catch (_) {
      return null;
    }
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
      .replace(/=/g, ' 는 ')
      .replace(/</g, ' 보다 작다 ')
      .replace(/>/g, ' 보다 크다 ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function speak(text, force) {
    if (text) lastText = text;
    if (!enabled && !force) return;
    if (MathApp.sound && MathApp.sound.isMuted() && !force) return;
    try {
      const synth = global.speechSynthesis;
      if (!synth) return;
      synth.cancel();
      const spoken = cleanForSpeech(text || lastText);
      if (!spoken) return;
      const utter = new SpeechSynthesisUtterance(spoken);
      utter.lang = 'ko-KR';
      utter.rate = 0.92;
      utter.pitch = 1.1;
      const ko = pickKoreanVoice();
      if (ko) utter.voice = ko;
      synth.speak(utter);
    } catch (_) {}
  }

  function stop() {
    try {
      if (global.speechSynthesis) global.speechSynthesis.cancel();
    } catch (_) {}
  }

  MathApp.speech = {
    speak: speak,
    replay: function () { if (lastText) speak(lastText, true); },
    stop: stop,
    isEnabled: function () { return enabled; },
    setEnabled: function (v) { enabled = !!v; if (!enabled) stop(); },
    toggle: function () { enabled = !enabled; if (!enabled) stop(); return enabled; }
  };
})(window);
