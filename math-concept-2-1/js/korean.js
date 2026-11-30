/* =========================================================
   js/korean.js · 한국어 숫자 읽기(삼백사십육) & 조사 자동 엔진
   ========================================================= */
(function (global) {
  'use strict';
  const MathApp = (global.MathApp = global.MathApp || {});

  const DIGITS_KO = ['', '일', '이', '삼', '사', '오', '육', '칠', '팔', '구'];

  function numberToKorean(n) {
    const num = Math.floor(Number(n));
    if (isNaN(num)) return '';
    if (num === 0) return '영';
    if (num === 1000) return '천';
    let out = '';
    const th = Math.floor(num / 1000);
    const h = Math.floor((num % 1000) / 100);
    const t = Math.floor((num % 100) / 10);
    const o = num % 10;
    if (th > 0) out += (th === 1 ? '' : DIGITS_KO[th]) + '천';
    if (h > 0) out += (h === 1 ? '' : DIGITS_KO[h]) + '백';
    if (t > 0) out += (t === 1 ? '' : DIGITS_KO[t]) + '십';
    if (o > 0) out += DIGITS_KO[o];
    return out;
  }

  function analyzeNumber(num) {
    const n = Math.abs(Math.floor(Number(num)));
    if (isNaN(n)) return { hasBatchim: false, isRieul: false };
    const last = n % 10;
    if (last === 0) return { hasBatchim: true, isRieul: false };
    if (last === 1 || last === 7 || last === 8) return { hasBatchim: true, isRieul: true };
    if (last === 3 || last === 6) return { hasBatchim: true, isRieul: false };
    return { hasBatchim: false, isRieul: false };
  }

  function analyzeWord(str) {
    const s = String(str || '').trim();
    if (!s) return { hasBatchim: false, isRieul: false };
    if (/^\d+$/.test(s)) return analyzeNumber(Number(s));
    const lastCh = s.charCodeAt(s.length - 1);
    if (lastCh >= 0xAC00 && lastCh <= 0xD7A3) {
      const jong = (lastCh - 0xAC00) % 28;
      return { hasBatchim: jong !== 0, isRieul: jong === 8 };
    }
    return { hasBatchim: false, isRieul: false };
  }

  function josa(val, pair) {
    const info = typeof val === 'number' ? analyzeNumber(val) : analyzeWord(val);
    switch (pair) {
      case '이/가': return info.hasBatchim ? '이' : '가';
      case '을/를': return info.hasBatchim ? '을' : '를';
      case '은/는': return info.hasBatchim ? '은' : '는';
      case '과/와': return info.hasBatchim ? '과' : '와';
      case '으로/로': return (info.hasBatchim && !info.isRieul) ? '으로' : '로';
      case '이에요/예요': return info.hasBatchim ? '이에요' : '예요';
      default: return '';
    }
  }

  MathApp.ko = {
    readNumber: numberToKorean,
    j: josa,
    w: function (val, pair) { return String(val) + josa(val, pair); }
  };
})(window);
