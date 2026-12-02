/* =========================================================
   js/prng.js · 시드(Seed) 기반 의사난수 생성기 (Mulberry32)
   같은 회차/시드를 입력하면 인앱과 PDF가 100% 동일한 문항 세트를 생성
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});

  function hashSeed(str) {
    let h = 2166136261 >>> 0;
    const s = String(str || 'seed');
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function createRng(seedInput) {
    let a = typeof seedInput === 'number' ? (seedInput >>> 0) : hashSeed(seedInput);
    if (a === 0) a = 0x6D2B79F5;

    function next() {
      a |= 0;
      a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    }

    function int(min, max) {
      return Math.floor(next() * (max - min + 1)) + min;
    }

    function pick(arr) {
      return arr[Math.floor(next() * arr.length)];
    }

    function shuffle(arr) {
      const out = arr.slice();
      for (let i = out.length - 1; i > 0; i--) {
        const j = Math.floor(next() * (i + 1));
        const tmp = out[i];
        out[i] = out[j];
        out[j] = tmp;
      }
      return out;
    }

    function sample(arr, n) {
      return shuffle(arr).slice(0, n);
    }

    function chance(p) {
      return next() < p;
    }

    function bool() {
      return next() < 0.5;
    }

    return {
      next: next,
      int: int,
      pick: pick,
      shuffle: shuffle,
      sample: sample,
      chance: chance,
      bool: bool
    };
  }

  function makeRandomSeedCode(prefix) {
    const num = Math.floor(1000 + Math.random() * 9000);
    return (prefix || 'MB') + '-' + num;
  }

  MathBank.prng = {
    create: createRng,
    hash: hashSeed,
    makeCode: makeRandomSeedCode
  };
})(window);
