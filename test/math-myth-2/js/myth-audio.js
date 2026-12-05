/* =========================================================
   js/myth-audio.js · Web Audio API 신화 RPG 효과음 + 파티클
   ========================================================= */
(function (global) {
  'use strict';
  const MythRPG = (global.MythRPG = global.MythRPG || {});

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

  function tone(freq, dur, type, vol, delay, endFreq) {
    const c = getCtx();
    if (!c) return;
    const now = c.currentTime + (delay || 0);
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq && endFreq > 0) {
      osc.frequency.exponentialRampToValueAtTime(endFreq, now + dur);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(vol || 0.14, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(now);
    osc.stop(now + dur + 0.03);
  }

  function noise(dur, vol, delay, filterFreq) {
    const c = getCtx();
    if (!c) return;
    const now = c.currentTime + (delay || 0);
    const bufSize = Math.max(1, Math.floor(c.sampleRate * dur));
    const buf = c.createBuffer(1, bufSize, c.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufSize; i++) data[i] = Math.random() * 2 - 1;
    const src = c.createBufferSource();
    src.buffer = buf;
    const filter = c.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(filterFreq || 1100, now);
    const gain = c.createGain();
    gain.gain.setValueAtTime(vol || 0.09, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(c.destination);
    src.start(now);
    src.stop(now + dur + 0.02);
  }

  function setMuted(v) {
    muted = !!v;
    if (global.MathBank && global.MathBank.sound && global.MathBank.sound.setMuted) {
      global.MathBank.sound.setMuted(muted);
    }
  }

  function playAttack(effect) {
    switch (effect) {
      case 'shoot':
      case 'fire_shoot':
      case 'rainbow_shoot':
        tone(170, 0.14, 'sine', 0.2, 0, 75);
        tone(520, 0.18, 'triangle', 0.14, 0.08, 980);
        if (effect === 'fire_shoot') noise(0.22, 0.11, 0.14, 700);
        if (effect === 'rainbow_shoot') {
          [523, 659, 784, 1046].forEach(function (f, i) { tone(f, 0.12, 'sine', 0.11, 0.1 + i * 0.045); });
        }
        break;
      case 'sky_thunder':
        noise(0.28, 0.14, 0.02, 1600);
        tone(880, 0.18, 'sawtooth', 0.1, 0, 180);
        tone(240, 0.26, 'triangle', 0.18, 0.12, 70);
        break;
      case 'giant_wave':
        noise(0.32, 0.11, 0, 620);
        tone(340, 0.24, 'sine', 0.14, 0.04, 620);
        tone(460, 0.2, 'sine', 0.11, 0.16, 260);
        break;
      case 'whirlwind':
        noise(0.26, 0.09, 0, 1400);
        tone(380, 0.24, 'sine', 0.12, 0, 880);
        break;
      case 'moon_arrow':
        tone(960, 0.14, 'sine', 0.13, 0, 520);
        tone(1320, 0.14, 'triangle', 0.1, 0.11, 1680);
        break;
      case 'lava_spark':
      case 'earth_quake':
        tone(150, 0.24, 'triangle', 0.22, 0, 58);
        noise(0.2, 0.11, 0.06, 520);
        break;
      case 'golden_shield':
        tone(659, 0.16, 'sine', 0.14, 0);
        tone(987, 0.22, 'triangle', 0.14, 0.08);
        break;
      case 'underworld_flame':
        noise(0.26, 0.12, 0, 820);
        tone(293.66, 0.22, 'sawtooth', 0.10, 0, 146.83);
        tone(587.33, 0.20, 'triangle', 0.13, 0.08, 880);
        break;
      case 'war_smash':
        tone(180, 0.22, 'sawtooth', 0.16, 0, 62);
        noise(0.22, 0.14, 0.04, 680);
        tone(440, 0.14, 'triangle', 0.13, 0.08, 220);
        break;
      case 'heart_arrow':
        tone(784, 0.11, 'sine', 0.13, 0, 1046.5);
        tone(1174.66, 0.14, 'sine', 0.12, 0.07, 1568);
        tone(1318.5, 0.18, 'triangle', 0.10, 0.13);
        break;
      default: // slash, pierce
        noise(0.11, 0.09, 0, 2000);
        tone(640, 0.11, 'triangle', 0.14, 0, 280);
        tone(523, 0.12, 'sine', 0.14, 0.1);
        tone(784, 0.16, 'sine', 0.15, 0.17);
        break;
    }
  }

  function playGentleWrong() {
    // 좌절감 없는 부드러운 안내음
    tone(392, 0.12, 'sine', 0.1, 0);
    tone(330, 0.16, 'sine', 0.09, 0.1);
  }

  function playShieldHint() {
    tone(587.33, 0.1, 'sine', 0.12, 0);
    tone(880, 0.15, 'triangle', 0.12, 0.07);
    tone(1174.66, 0.2, 'sine', 0.1, 0.14);
  }

  function playEquip() {
    tone(523.25, 0.08, 'triangle', 0.12, 0);
    tone(783.99, 0.11, 'sine', 0.13, 0.055);
    tone(1046.5, 0.14, 'sine', 0.11, 0.11);
  }

  function playJump() {
    tone(320, 0.14, 'sine', 0.14, 0, 680);
    tone(680, 0.1, 'triangle', 0.1, 0.12, 520);
  }

  function playFlagPlant() {
    [523.25, 659.25, 783.99, 1046.5].forEach(function (f, i) {
      tone(f, 0.18, 'triangle', 0.15, i * 0.075);
    });
  }

  function playBoxShake() {
    tone(220, 0.09, 'triangle', 0.13, 0, 270);
    tone(260, 0.09, 'triangle', 0.14, 0.13, 330);
    tone(320, 0.11, 'triangle', 0.15, 0.26, 420);
  }

  function playBoxOpen(rarity) {
    if (rarity === 'legendary') {
      [523.25, 659.25, 783.99, 1046.5, 1318.5, 1568].forEach(function (f, i) {
        tone(f, 0.26, 'triangle', 0.16, i * 0.075);
        tone(f * 0.5, 0.26, 'sine', 0.1, i * 0.075);
      });
    } else if (rarity === 'epic') {
      [440, 554.37, 659.25, 880, 1108.73].forEach(function (f, i) {
        tone(f, 0.22, 'triangle', 0.15, i * 0.08);
      });
    } else if (rarity === 'rare') {
      [493.88, 659.25, 783.99, 987.77].forEach(function (f, i) {
        tone(f, 0.18, 'sine', 0.14, i * 0.075);
      });
    } else {
      [523.25, 659.25, 783.99].forEach(function (f, i) {
        tone(f, 0.15, 'sine', 0.14, i * 0.07);
      });
    }
  }

  function playShardGain() {
    tone(880, 0.09, 'sine', 0.12, 0);
    tone(1174.66, 0.12, 'sine', 0.13, 0.06);
    tone(1567.98, 0.16, 'sine', 0.11, 0.12);
  }

  function playHeroUnlock() {
    [392, 523.25, 659.25, 783.99, 1046.5, 1318.5].forEach(function (f, i) {
      tone(f, 0.28, 'triangle', 0.16, i * 0.09);
    });
  }

  function burstSparkles(count, palette) {
    try {
      const n = count || 26;
      const colors = palette || ['#FACC15', '#38BDF8', '#22C55E', '#F97316', '#A855F7', '#EC4899'];
      const wrap = document.createElement('div');
      wrap.className = 'myth-confetti-layer';
      for (let i = 0; i < n; i++) {
        const p = document.createElement('span');
        p.className = 'myth-confetti-piece';
        const angle = (Math.PI * 2 * i) / n + (Math.random() - 0.5) * 0.4;
        const dist = 75 + Math.random() * 175;
        p.style.setProperty('--tx', (Math.cos(angle) * dist).toFixed(0) + 'px');
        p.style.setProperty('--ty', (Math.sin(angle) * dist - 65).toFixed(0) + 'px');
        p.style.setProperty('--rot', Math.floor(Math.random() * 640 - 320) + 'deg');
        p.style.background = colors[i % colors.length];
        wrap.appendChild(p);
      }
      document.body.appendChild(wrap);
      setTimeout(function () {
        if (wrap.parentNode) wrap.parentNode.removeChild(wrap);
      }, 1000);
    } catch (_) {}
  }

  MythRPG.audio = {
    isMuted: function () { return muted; },
    setMuted: setMuted,
    playTap: function () { tone(540, 0.05, 'triangle', 0.08, 0); },
    playPop: function () { tone(440, 0.06, 'sine', 0.1, 0); tone(660, 0.08, 'sine', 0.1, 0.04); },
    playAttack: playAttack,
    playGentleWrong: playGentleWrong,
    playShieldHint: playShieldHint,
    playEquip: playEquip,
    playJump: playJump,
    playFlagPlant: playFlagPlant,
    playBoxShake: playBoxShake,
    playBoxOpen: playBoxOpen,
    playShardGain: playShardGain,
    playHeroUnlock: playHeroUnlock,
    burstSparkles: burstSparkles
  };
})(window);
