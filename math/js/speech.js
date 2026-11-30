/* =========================================================
   js/speech.js · 미취학·초등 저학년용 한국어 자동 음성 안내 (Web Speech API)
   ========================================================= */
(function (global) {
  'use strict';
  const SemApp = (global.SemApp = global.SemApp || {});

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
      // Remove emojis & symbols that sound awkward in TTS
      .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, '')
      .replace(/□/g, '네모')
      .replace(/×/g, ' 곱하기 ')
      .replace(/\+/g, ' 더하기 ')
      .replace(/−/g, ' 빼기 ')
      .replace(/(\d)\s*-\s*(\d)/g, '$1 빼기 $2')
      .replace(/=/g, ' 는 ')
      .replace(/</g, ' 작다 ')
      .replace(/>/g, ' 크다 ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function speak(text, force) {
    lastText = text || lastText;
    if (!enabled && !force) return;
    if (SemApp.sound && SemApp.sound.isMuted() && !force) return;
    try {
      const synth = global.speechSynthesis;
      if (!synth) return;
      synth.cancel();
      const spoken = cleanForSpeech(text);
      if (!spoken) return;
      const utter = new SpeechSynthesisUtterance(spoken);
      utter.lang = 'ko-KR';
      utter.rate = 0.92;   // 아이가 듣기 편한 또박또박한 속도
      utter.pitch = 1.12;  // 밝고 친근한 톤
      const ko = pickKoreanVoice();
      if (ko) utter.voice = ko;
      synth.speak(utter);
    } catch (_) {
      // Ignore environments without TTS
    }
  }

  function stop() {
    try {
      if (global.speechSynthesis) global.speechSynthesis.cancel();
    } catch (_) {}
  }

  SemApp.speech = {
    speak: speak,
    replay: function () { if (lastText) speak(lastText, true); },
    stop: stop,
    isEnabled: function () { return enabled; },
    setEnabled: function (v) { enabled = !!v; if (!enabled) stop(); },
    toggle: function () { enabled = !enabled; if (!enabled) stop(); return enabled; }
  };
})(window);
