/* =========================================================
   js/korean.js · 한국어 수 읽기(한자어 일·이·삼 / 고유어 하나·둘·셋 / 순서 첫째·둘째) & 조사 자동 엔진 (초등 1학년용)
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});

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
    if (last === 0) {
      // 10(십:ㅂ), 100(백:ㄱ), 1000(천:ㄴ) 모두 받침 있음 (ㄹ 아님)
      return { hasBatchim: true, isRieul: false };
    }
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
      case '이가/가': return info.hasBatchim ? '이가' : '가';
      case '을/를': return info.hasBatchim ? '을' : '를';
      case '은/는': return info.hasBatchim ? '은' : '는';
      case '과/와': return info.hasBatchim ? '과' : '와';
      case '으로/로': return (info.hasBatchim && !info.isRieul) ? '으로' : '로';
      case '이에요/예요': return info.hasBatchim ? '이에요' : '예요';
      case '입니다/입니다': return '입니다';
      default: return '';
    }
  }

  function formatComma(n) {
    return String(n); // 쉼표 없이 표기
  }

  /* ---- 1학년 전용: 고유어 수사(하나·둘·셋…)·관형사(한·두·세…)·서수(첫째·둘째…) ---- */
  const NATIVE_ONES = ['', '하나', '둘', '셋', '넷', '다섯', '여섯', '일곱', '여덟', '아홉'];
  const NATIVE_ONES_CNT = ['', '한', '두', '세', '네', '다섯', '여섯', '일곱', '여덟', '아홉'];
  const NATIVE_TENS = ['', '열', '스물', '서른', '마흔', '쉰', '예순', '일흔', '여든', '아흔'];
  const NATIVE_TENS_CNT = ['', '열', '스무', '서른', '마흔', '쉰', '예순', '일흔', '여든', '아흔'];
  const ORDINALS = ['', '첫째', '둘째', '셋째', '넷째', '다섯째', '여섯째', '일곱째', '여덟째', '아홉째', '열째'];

  /* 1 → 하나, 12 → 열둘, 20 → 스물, 35 → 서른다섯 */
  function nativeNumber(n) {
    const num = Math.floor(Number(n));
    if (!(num >= 1 && num <= 99)) return String(n);
    const t = Math.floor(num / 10), o = num % 10;
    return NATIVE_TENS[t] + NATIVE_ONES[o];
  }

  /* 1 → 한, 2 → 두, 12 → 열두, 20 → 스무, 21 → 스물한 (뒤에 '개', '명' 등을 붙일 때) */
  function nativeCounter(n) {
    const num = Math.floor(Number(n));
    if (!(num >= 1 && num <= 99)) return String(n);
    const t = Math.floor(num / 10), o = num % 10;
    return (o === 0 ? NATIVE_TENS_CNT[t] : NATIVE_TENS[t] + NATIVE_ONES_CNT[o]);
  }

  function ordinalWord(n) {
    const num = Math.floor(Number(n));
    return ORDINALS[num] || (nativeCounter(num) + '째');
  }

  MathBank.ko = {
    readNumber: numberToKorean,
    j: josa,
    w: function (val, pair) { return String(val) + josa(val, pair); },
    fmt: formatComma,
    native: nativeNumber,
    nativeCnt: nativeCounter,
    ordinal: ordinalWord
  };
})(window);
