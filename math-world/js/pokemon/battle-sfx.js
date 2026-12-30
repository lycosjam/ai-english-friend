/* =========================================================
   js/pokemon/battle-sfx.js · 몬스터볼 전용 Web Audio 효과음 (투척 / 흡수 / 흔들림 / 찰칵!)
   ========================================================= */
const WorldApp = (window.WorldApp = window.WorldApp || {});

let _pkAudioCtx = null;

function getPkAudioCtx() {
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    if (!_pkAudioCtx) _pkAudioCtx = new AC();
    if (_pkAudioCtx.state === 'suspended') _pkAudioCtx.resume().catch(() => {});
    return _pkAudioCtx;
  } catch (_) {
    return null;
  }
}

export function playBallSfx(kind) {
  const s = WorldApp.state && WorldApp.state.get ? WorldApp.state.get() : null;
  if (s && s.settings && s.settings.muted) return;
  const ctx = getPkAudioCtx();
  if (!ctx) return;
  const now = ctx.currentTime;
  try {
    if (kind === 'throw') {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(320, now);
      osc.frequency.exponentialRampToValueAtTime(760, now + 0.18);
      gain.gain.setValueAtTime(0.16, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
      osc.connect(gain); gain.connect(ctx.destination);
      osc.start(now); osc.stop(now + 0.23);
    } else if (kind === 'absorb') {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(920, now);
      osc.frequency.exponentialRampToValueAtTime(220, now + 0.30);
      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.32);
      osc.connect(gain); gain.connect(ctx.destination);
      osc.start(now); osc.stop(now + 0.34);
    } else if (kind === 'shake') {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(240, now);
      osc.frequency.exponentialRampToValueAtTime(160, now + 0.12);
      gain.gain.setValueAtTime(0.15, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
      osc.connect(gain); gain.connect(ctx.destination);
      osc.start(now); osc.stop(now + 0.16);
    } else if (kind === 'click') {
      [1180, 1568, 2093].forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = idx === 0 ? 'square' : 'triangle';
        const st = now + idx * 0.055;
        osc.frequency.setValueAtTime(freq, st);
        gain.gain.setValueAtTime(idx === 0 ? 0.12 : 0.16, st);
        gain.gain.exponentialRampToValueAtTime(0.001, st + (idx === 0 ? 0.06 : 0.35));
        osc.connect(gain); gain.connect(ctx.destination);
        osc.start(st); osc.stop(st + 0.38);
      });
    }
  } catch (_) {}
}
