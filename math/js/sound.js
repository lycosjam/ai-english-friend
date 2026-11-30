/* =========================================================
   js/sound.js · Web Audio API 합성 효과음 (외부 파일 불필요)
   ========================================================= */
(function (global) {
  'use strict';
  const SemApp = (global.SemApp = global.SemApp || {});

  let ctx = null;
  let muted = false;

  function getCtx() {
    if (muted) return null;
    try {
      const AC = global.AudioContext || global.webkitAudioContext;
      if (!AC) return null;
      if (!ctx) ctx = new AC();
      if (ctx.state === 'suspended') ctx.resume();
      return ctx;
    } catch (_) {
      return null;
    }
  }

  function tone(freq, duration, type, volume, delay) {
    const c = getCtx();
    if (!c) return;
    const now = c.currentTime + (delay || 0);
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(volume || 0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  // Stitch 시안 ② 숫자별 음계 팝 효과음 (D4 ~ F#5)
  const DIGIT_PITCHES = {
    '0': 293.66, '1': 329.63, '2': 369.99, '3': 392.00, '4': 440.00,
    '5': 493.88, '6': 523.25, '7': 587.33, '8': 659.25, '9': 739.99
  };

  SemApp.sound = {
    isMuted: function () { return muted; },
    setMuted: function (v) { muted = !!v; },
    toggleMute: function () { muted = !muted; return muted; },
    playTap: function () {
      tone(520, 0.05, 'triangle', 0.08, 0);
    },
    playDigitPop: function (digit) {
      const c = getCtx();
      if (!c) return;
      const now = c.currentTime;
      const f = DIGIT_PITCHES[String(digit)] || 440;
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now);
      osc.frequency.exponentialRampToValueAtTime(f * 1.32, now + 0.08);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.22, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
      osc.connect(gain);
      gain.connect(c.destination);
      osc.start(now);
      osc.stop(now + 0.13);
    },
    playSoftWoodPop: function () {
      tone(220, 0.09, 'triangle', 0.16, 0);
    },
    playCorrect: function () {
      tone(523.25, 0.12, 'sine', 0.16, 0);     // C5
      tone(659.25, 0.12, 'sine', 0.16, 0.09);  // E5
      tone(783.99, 0.22, 'sine', 0.18, 0.18);  // G5
    },
    playWrong: function () {
      tone(240, 0.14, 'sawtooth', 0.09, 0);
      tone(190, 0.18, 'sawtooth', 0.09, 0.12);
    },
    playCombo: function () {
      tone(587.33, 0.1, 'triangle', 0.15, 0);
      tone(783.99, 0.1, 'triangle', 0.15, 0.08);
      tone(1046.5, 0.24, 'triangle', 0.18, 0.16);
    },
    playAttack: function () {
      tone(320, 0.08, 'square', 0.1, 0);
      tone(540, 0.12, 'triangle', 0.14, 0.05);
    },
    playStamp: function () {
      tone(220, 0.08, 'triangle', 0.18, 0);
      tone(440, 0.12, 'sine', 0.15, 0.06);
      tone(880, 0.22, 'sine', 0.16, 0.14);
    },
    playEvolve: function () {
      [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach(function (f, i) {
        tone(f, 0.18, 'triangle', 0.15, i * 0.1);
      });
    },
    playVictory: function () {
      [523.25, 587.33, 659.25, 783.99, 1046.5].forEach(function (f, i) {
        tone(f, 0.16, 'sine', 0.16, i * 0.09);
      });
    },
    burstConfetti: function (count) {
      try {
        const n = count || 24;
        const colors = ['#3B82F6', '#EC4899', '#F59E0B', '#10B981', '#8B5CF6', '#F43F5E'];
        const wrap = document.createElement('div');
        wrap.className = 'confetti-layer';
        for (let i = 0; i < n; i++) {
          const p = document.createElement('span');
          p.className = 'confetti-piece';
          const angle = (Math.PI * 2 * i) / n + (Math.random() - 0.5) * 0.4;
          const dist = 70 + Math.random() * 140;
          p.style.setProperty('--tx', (Math.cos(angle) * dist).toFixed(0) + 'px');
          p.style.setProperty('--ty', (Math.sin(angle) * dist - 60).toFixed(0) + 'px');
          p.style.setProperty('--rot', Math.floor(Math.random() * 540 - 270) + 'deg');
          p.style.background = colors[i % colors.length];
          wrap.appendChild(p);
        }
        document.body.appendChild(wrap);
        setTimeout(function () {
          if (wrap.parentNode) wrap.parentNode.removeChild(wrap);
        }, 950);
      } catch (_) {}
    }
  };
})(window);
