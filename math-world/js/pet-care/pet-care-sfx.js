/* =========================================================
   js/pet-care/pet-care-sfx.js · 파트너 포켓몬 돌봄 전용 Web Audio 효과음
   - pet-care-ui.js 직전 로드 (Classic Script IIFE)
   - WorldApp.petCareSfx = { bubblePop, foamReady, showerRinse, shakeOff, petSoft }
   ========================================================= */
(function (global) {
  'use strict';
  const WorldApp = (global.WorldApp = global.WorldApp || {});

  let _sfxCtx = null;
  let _lastBubblePopAt = 0;

  function isSfxMuted() {
    try {
      const s = WorldApp.state && typeof WorldApp.state.get === 'function' ? WorldApp.state.get() : null;
      return !!(s && s.settings && s.settings.muted);
    } catch (_) {
      return false;
    }
  }

  function getSfxCtx() {
    if (isSfxMuted()) return null;
    try {
      const AC = global.AudioContext || global.webkitAudioContext;
      if (!AC) return null;
      if (!_sfxCtx) _sfxCtx = new AC();
      if (_sfxCtx.state === 'suspended') _sfxCtx.resume();
      return _sfxCtx;
    } catch (_) {
      return null;
    }
  }

  function sfxTone(freq, dur, type, vol, delay, endFreq) {
    const c = getSfxCtx();
    if (!c) return;
    const now = c.currentTime + (delay || 0);
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq && endFreq > 0) osc.frequency.exponentialRampToValueAtTime(endFreq, now + dur);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(vol || 0.11, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  function sfxNoise(dur, vol, delay, filterFreq, endFreq) {
    const c = getSfxCtx();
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
    filter.Q.setValueAtTime(1.1, now);
    filter.frequency.setValueAtTime(filterFreq || 1600, now);
    if (endFreq && endFreq > 0) filter.frequency.exponentialRampToValueAtTime(endFreq, now + dur);
    const gain = c.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(vol || 0.09, now + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(c.destination);
    src.start(now);
    src.stop(now + dur + 0.03);
  }

  WorldApp.petCareSfx = {
    bubblePop: function (progress) {
      const now = Date.now();
      if (now - _lastBubblePopAt < 180) return;
      _lastBubblePopAt = now;
      const base = 360 + Math.min(1, Math.max(0, progress || 0)) * 320 + Math.random() * 60;
      sfxTone(base, 0.09, 'sine', 0.11, 0, base * 1.95);
      if (Math.random() < 0.45) sfxTone(base * 1.35, 0.07, 'sine', 0.06, 0.045, base * 2.3);
    },
    foamReady: function () {
      [587.33, 783.99, 1046.5, 1318.5].forEach(function (f, i) {
        sfxTone(f, 0.14, 'sine', 0.11, i * 0.06, f * 1.06);
      });
    },
    showerRinse: function () {
      sfxNoise(0.86, 0.11, 0, 2400, 950);
      for (let i = 0; i < 4; i++) {
        sfxTone(520 + i * 110, 0.07, 'sine', 0.05, 0.12 + i * 0.16, 980 + i * 90);
      }
    },
    shakeOff: function () {
      sfxNoise(0.28, 0.10, 0, 1200, 2600);
      sfxNoise(0.22, 0.08, 0.24, 2200, 1000);
      [783.99, 1046.5, 1318.5, 1567.98].forEach(function (f, i) {
        sfxTone(f, 0.20, 'triangle', 0.11, 0.34 + i * 0.06);
      });
    },
    petSoft: function () {
      sfxTone(493.88, 0.14, 'sine', 0.09, 0, 587.33);
      sfxTone(659.25, 0.22, 'sine', 0.08, 0.09, 783.99);
    }
  };
})(window);
