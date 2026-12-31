/* =========================================================
   js/core/korean.js · 한국어 수 읽기(한자어·고유어·서수) & 조사 자동 보정 엔진
   - josa() 양방향 페어 지원('과/와'·'와/과' 등)
   - fixJosa() / fixQuestion(): 생성된 문항의 숫자·수식·강조태그·단위·인명·사물명 뒤
     조사 오표기를 중앙에서 일괄 자동 교정 (전 학년 영구 적용)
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
    if (isNaN(n)) return { hasBatchim: false, isRieul: false, valid: false };
    const last = n % 10;
    if (last === 0) {
      // 0(영:ㅇ), 10(십:ㅂ), 100(백:ㄱ), 1000(천:ㄴ) 모두 받침 있음 (ㄹ 아님)
      return { hasBatchim: true, isRieul: false, valid: true };
    }
    if (last === 1 || last === 7 || last === 8) return { hasBatchim: true, isRieul: true, valid: true };
    if (last === 3 || last === 6) return { hasBatchim: true, isRieul: false, valid: true };
    return { hasBatchim: false, isRieul: false, valid: true };
  }

  function analyzeWord(str) {
    let s = String(str == null ? '' : str)
      .replace(/<[^>]+>/g, '')
      .replace(/&gt;/g, '>').replace(/&lt;/g, '<').replace(/&amp;/g, '&').replace(/&nbsp;/g, ' ')
      .replace(/[\s'"‘’“”]/g, '');
    if (!s) return { hasBatchim: false, isRieul: false, valid: false };
    // 괄호 부연설명(예: 고양이(㉠), 3개씩 5묶음(3 × 5))은 괄호 앞 단어 기준으로 판정
    const noParen = s.replace(/\([^)]*\)$/, '');
    if (noParen) s = noParen;
    const mNum = s.match(/(\d+)$/);
    if (mNum) return analyzeNumber(Number(mNum[1].slice(-1)));
    const lastCh = s.charAt(s.length - 1);
    const code = lastCh.charCodeAt(0);
    if (code >= 0xAC00 && code <= 0xD7A3) {
      const jong = (code - 0xAC00) % 28;
      return { hasBatchim: jong !== 0, isRieul: jong === 8, valid: true };
    }
    if ('㉠㉡㉢㉣★'.indexOf(lastCh) !== -1) return { hasBatchim: true, isRieul: lastCh === '★' || lastCh === '㉣', valid: true };
    if ('▲□△○●'.indexOf(lastCh) !== -1) return { hasBatchim: false, isRieul: false, valid: true };
    return { hasBatchim: false, isRieul: false, valid: false };
  }

  const PERSON_NAME_SET = {
    '지아': true, '수찬': true, '민준': true, '서연': true, '하윤': true, '도윤': true,
    '재이': true, '시우': true, '연우': true, '세미': true, '혜린': true, '시율': true,
    '지호': true, '슬기': true
  };

  function josa(val, pair) {
    const info = typeof val === 'number' ? analyzeNumber(val) : analyzeWord(val);
    switch (pair) {
      case '이/가':
      case '가/이': {
        const isPerson = typeof val === 'string' && !!PERSON_NAME_SET[String(val).replace(/<[^>]*>/g, '').trim()];
        if (isPerson) return info.hasBatchim ? '이가' : '가';
        return info.hasBatchim ? '이' : '가';
      }
      case '이가/가':
      case '가/이가':
        return info.hasBatchim ? '이가' : '가';
      case '을/를':
      case '를/을':
        return info.hasBatchim ? '을' : '를';
      case '은/는':
      case '는/은':
        return info.hasBatchim ? '은' : '는';
      case '이는/는':
      case '는/이는':
        return info.hasBatchim ? '이는' : '는';
      case '과/와':
      case '와/과':
        return info.hasBatchim ? '과' : '와';
      case '으로/로':
      case '로/으로':
        return (info.hasBatchim && !info.isRieul) ? '으로' : '로';
      case '이에요/예요':
      case '예요/이에요':
        return info.hasBatchim ? '이에요' : '예요';
      case '이라고/라고':
      case '라고/이라고':
        return info.hasBatchim ? '이라고' : '라고';
      case '입니다/입니다':
        return '입니다';
      default:
        return '';
    }
  }

  /* ---- 중앙 자동 조사 교정기 (모든 문항 생성 관문에서 자동 호출) ---- */
  const PERSON_NAMES_RE = new RegExp(
    '(^|[^가-힣])(지아|수찬|민준|서연|하윤|도윤|재이|시우|연우|세미|혜린|시율|지호|슬기)(은|는|이|가|을|를|과|와)(?=[\\s,.?!~)]|$)',
    'g'
  );
  const KNOWN_NOUNS_RE = new RegExp(
    '(^|[^가-힣])(' +
    '선물 상자|휴지 상자|별 스티커|하트 스티커|통조림 캔|장난감 자동차|고양이 인형|곰 인형|오리 인형|' +
    '사과|딸기|당근|쿠키|사탕|과자|하트|블록|풍선|크레파스|연필|오리|참새|물고기|고양이|강아지|토끼|나비|자동차|' +
    '주사위|상자|우유갑|통조림|건전지|통나무|휴지심|축구공|지구본|오렌지|구슬|농구공|' +
    '리본|막대|물병|물통|주전자|색종이|돗자리|방석|손수건|수건|공책|지우개|달걀|포도|바나나|초콜릿|나무|깃발|줄넘기|가방|필통|' +
    '떡볶이|모자|무당벌레|잠자리|축구|태권도|판다|피자|학용품|수영|꽃|공|스티커|도토리|단풍잎|은행잎|삼각형|사각형|도형|모양|시계|접시|바구니' +
    ')(은|는|이|가|을|를|과|와)(?=[\\s,.?!~)]|$)',
    'g'
  );
  const COUNTER_UNITS_RE = /(\d+\s*)(장|명|번|칸|권|묶음|컵|병|층|살|원|점|팀|조각|판|짝|줄|개|자루|송이|마리|상자|봉지|접시|그루|군데|대)(은|는|이|가|을|를|과|와)(?=[\s,.?!~)]|$)/g;
  const NUM_JOSA_RE = /(^|[^A-Za-z0-9가-힣])(\d+)(은|는|이|가|을|를|과|와)(?=[\s,.?!~)]|$)/g;
  const NUM_EURO_RE = /(^|[^A-Za-z0-9가-힣])(\d+)(으로|로)(?=[\s,.?!~)]|$)/g;
  const NUM_RAGO_RE = /(^|[^A-Za-z0-9가-힣])(\d+)(이라고|라고)(?=[\s,.?!~)]|$)/g;
  const NUM_IYEYO_RE = /(^|[^A-Za-z0-9가-힣])(\d+)(이에요|예요)(?=[\s,.?!~)]|$)/g;
  const SYM_JOSA_RE = /([㉠㉡㉢㉣★▲□△○●])(은|는|이|가|을|를|과|와)(?=[\s,.?!~)]|$)/g;
  const BOLD_JOSA_RE = /(<b(?:\s[^>]*)?>)([^<]{1,44})(<\/b>)(은|는|이|가|을|를|과|와)(?=[\s,.?!~)]|$)/g;
  const BOLD_RAGO_RE = /(<b(?:\s[^>]*)?>)([^<]{1,44})(<\/b>)(이라고|라고)(?=[\s,.?!~)]|$)/g;
  const QUOTE_JOSA_RE = /([‘'“"])([^‘'“”"<>]{1,28})([’'”"])(은|는|이|가|을|를|과|와)(?=[\s,.?!~)]|$)/g;

  function pickCorrectedJosa(cur, info, isPerson) {
    if (!info || !info.valid) return cur;
    if (cur === '은' || cur === '는') return info.hasBatchim ? '은' : '는';
    if (cur === '을' || cur === '를') return info.hasBatchim ? '을' : '를';
    if (cur === '과' || cur === '와') return info.hasBatchim ? '과' : '와';
    if (cur === '으로' || cur === '로') return (info.hasBatchim && !info.isRieul) ? '으로' : '로';
    if (cur === '이' || cur === '가') {
      if (isPerson && info.hasBatchim && cur === '가') return '이가';
      return info.hasBatchim ? '이' : '가';
    }
    if (cur === '이라고' || cur === '라고') return info.hasBatchim ? '이라고' : '라고';
    if (cur === '이에요' || cur === '예요') return info.hasBatchim ? '이에요' : '예요';
    return cur;
  }

  function fixJosa(text) {
    if (typeof text !== 'string' || !text) return text;
    let s = text;

    // 1) <b>...</b> 및 따옴표 직후 조사 교정
    s = s.replace(BOLD_JOSA_RE, function (all, open, inner, close, jo) {
      const info = analyzeWord(inner);
      if (!info.valid) return all;
      return open + inner + close + pickCorrectedJosa(jo, info, false);
    });
    s = s.replace(BOLD_RAGO_RE, function (all, open, inner, close, jo) {
      const info = analyzeWord(inner);
      if (!info.valid) return all;
      return open + inner + close + pickCorrectedJosa(jo, info, false);
    });
    s = s.replace(QUOTE_JOSA_RE, function (all, q1, inner, q2, jo) {
      const info = analyzeWord(inner);
      if (!info.valid) return all;
      return q1 + inner + q2 + pickCorrectedJosa(jo, info, false);
    });

    // 2) HTML 태그 속성은 건드리지 않고 텍스트 구간만 조사 교정
    const parts = s.split(/(<[^>]+>)/);
    for (let i = 0; i < parts.length; i += 2) {
      let seg = parts[i];
      if (!seg) continue;

      seg = seg.replace(COUNTER_UNITS_RE, function (all, numSp, unit, jo) {
        return numSp + unit + pickCorrectedJosa(jo, analyzeWord(unit), false);
      });
      seg = seg.replace(NUM_JOSA_RE, function (all, pfx, num, jo) {
        return pfx + num + pickCorrectedJosa(jo, analyzeNumber(Number(num.slice(-1))), false);
      });
      seg = seg.replace(NUM_EURO_RE, function (all, pfx, num, jo) {
        return pfx + num + pickCorrectedJosa(jo, analyzeNumber(Number(num.slice(-1))), false);
      });
      seg = seg.replace(NUM_RAGO_RE, function (all, pfx, num, jo) {
        return pfx + num + pickCorrectedJosa(jo, analyzeNumber(Number(num.slice(-1))), false);
      });
      seg = seg.replace(NUM_IYEYO_RE, function (all, pfx, num, jo) {
        return pfx + num + pickCorrectedJosa(jo, analyzeNumber(Number(num.slice(-1))), false);
      });
      seg = seg.replace(PERSON_NAMES_RE, function (all, pfx, name, jo) {
        return pfx + name + pickCorrectedJosa(jo, analyzeWord(name), true);
      });
      seg = seg.replace(KNOWN_NOUNS_RE, function (all, pfx, noun, jo) {
        return pfx + noun + pickCorrectedJosa(jo, analyzeWord(noun), false);
      });
      seg = seg.replace(SYM_JOSA_RE, function (all, sym, jo) {
        return sym + pickCorrectedJosa(jo, analyzeWord(sym), false);
      });

      parts[i] = seg;
    }
    return parts.join('');
  }

  function fixVisualTexts(v) {
    if (!v || typeof v !== 'object') return;
    if (Array.isArray(v.clues)) v.clues = v.clues.map(fixJosa);
    if (Array.isArray(v.lines)) v.lines = v.lines.map(fixJosa);
    if (typeof v.caption === 'string') v.caption = fixJosa(v.caption);
    if (v.type === 'composite-pair' && Array.isArray(v.items)) {
      v.items.forEach(function (it) {
        if (it && it.visual) fixVisualTexts(it.visual);
      });
    }
  }

  function fixQuestion(q) {
    if (!q || typeof q !== 'object') return q;
    if (typeof q.prompt === 'string') q.prompt = fixJosa(q.prompt);
    if (typeof q.speechText === 'string') q.speechText = fixJosa(q.speechText);
    if (typeof q.explanation === 'string') q.explanation = fixJosa(q.explanation);
    if (typeof q.parentTip === 'string') q.parentTip = fixJosa(q.parentTip);
    if (Array.isArray(q.hints)) q.hints = q.hints.map(fixJosa);
    if (q.visual) fixVisualTexts(q.visual);
    return q;
  }

  function formatComma(n) {
    return String(n);
  }

  /* ---- 1학년 전용: 고유어 수사(하나·둘·셋…)·관형사(한·두·세…)·서수(첫째·둘째…) ---- */
  const NATIVE_ONES = ['', '하나', '둘', '셋', '넷', '다섯', '여섯', '일곱', '여덟', '아홉'];
  const NATIVE_ONES_CNT = ['', '한', '두', '세', '네', '다섯', '여섯', '일곱', '여덟', '아홉'];
  const NATIVE_TENS = ['', '열', '스물', '서른', '마흔', '쉰', '예순', '일흔', '여든', '아흔'];
  const NATIVE_TENS_CNT = ['', '열', '스무', '서른', '마흔', '쉰', '예순', '일흔', '여든', '아흔'];
  const ORDINALS = ['', '첫째', '둘째', '셋째', '넷째', '다섯째', '여섯째', '일곱째', '여덟째', '아홉째', '열째'];

  function nativeNumber(n) {
    const num = Math.floor(Number(n));
    if (!(num >= 1 && num <= 99)) return String(n);
    const t = Math.floor(num / 10), o = num % 10;
    return NATIVE_TENS[t] + NATIVE_ONES[o];
  }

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
    fixJosa: fixJosa,
    fixQuestion: fixQuestion,
    fmt: formatComma,
    native: nativeNumber,
    nativeCnt: nativeCounter,
    ordinal: ordinalWord
  };
})(window);
