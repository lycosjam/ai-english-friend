/* =========================================================
   js/korean.js · 한국어 숫자·명사 조사(이/가, 을/를, 은/는, 과/와, 으로/로) 자동 엔진
   초등 2-1 수학교과서·익힘책 자연스러운 문장 생성용
   ========================================================= */
(function (global) {
  'use strict';
  const SemApp = (global.SemApp = global.SemApp || {});

  /**
   * 숫자의 한국어 읽기 기준 받침 여부 & ㄹ받침 여부 판별
   * 0(영:O), 1(일:O,ㄹ), 2(이:X), 3(삼:O), 4(사:X), 5(오:X), 6(육:O), 7(칠:O,ㄹ), 8(팔:O,ㄹ), 9(구:X)
   * 10/20/100/1000 등 0으로 끝나는 수(십/백/천): 받침 O, 비ㄹ
   */
  function analyzeNumber(num) {
    const n = Math.abs(Math.floor(Number(num)));
    if (isNaN(n)) return { hasBatchim: false, isRieul: false };
    const last = n % 10;
    if (last === 0) return { hasBatchim: true, isRieul: false }; // 영, 십, 백, 천
    if (last === 1 || last === 7 || last === 8) return { hasBatchim: true, isRieul: true }; // 일, 칠, 팔
    if (last === 3 || last === 6) return { hasBatchim: true, isRieul: false }; // 삼, 육
    return { hasBatchim: false, isRieul: false }; // 이, 사, 오, 구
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

  /**
   * 조사 반환
   * pair: '이/가' | '을/를' | '은/는' | '과/와' | '으로/로' | '이에요/예요' | '이야/야'
   */
  function josa(val, pair) {
    const info = typeof val === 'number' ? analyzeNumber(val) : analyzeWord(val);
    switch (pair) {
      case '이/가': return info.hasBatchim ? '이' : '가';
      case '을/를': return info.hasBatchim ? '을' : '를';
      case '은/는': return info.hasBatchim ? '은' : '는';
      case '과/와': return info.hasBatchim ? '과' : '와';
      case '으로/로': return (info.hasBatchim && !info.isRieul) ? '으로' : '로';
      case '이에요/예요': return info.hasBatchim ? '이에요' : '예요';
      case '이야/야': return info.hasBatchim ? '이야' : '야';
      default: return '';
    }
  }

  function withJosa(val, pair) {
    return String(val) + josa(val, pair);
  }

  SemApp.ko = {
    analyzeNumber: analyzeNumber,
    j: josa,
    w: withJosa
  };
})(window);
