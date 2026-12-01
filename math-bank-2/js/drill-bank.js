/* =========================================================
   js/drill-bank.js · 순수 연산 드릴 전용 엔진 (문장제·도판·개념 0%!)
   - 2-2 곱셈구구 순수 계산식 5종 (2~5단, 6~9단, 전체, 0·1단 포함, □ 찾기)
   - 2-1 두 자리 덧셈·뺄셈 순수 계산식 6종 (받아올림/받아내림/혼합/세 수)
   - A4 1쪽 20문항 (1~7회차 일괄 생성 + 통합 정답표) & 인앱 스피드 풀이 공용
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});

  const DRILL_TOPICS = [
    /* 2-2 곱셈구구 */
    { id: 'mul-2345', group: '2-2 곱셈구구', label: '2·3·4·5단', supportsVert: true, theme: { main: '#8B5CF6', dark: '#6D28D9', soft: '#F5F3FF', border: '#C4B5FD' } },
    { id: 'mul-6789', group: '2-2 곱셈구구', label: '6·7·8·9단', supportsVert: true, theme: { main: '#8B5CF6', dark: '#6D28D9', soft: '#F5F3FF', border: '#C4B5FD' } },
    { id: 'mul-all', group: '2-2 곱셈구구', label: '2~9단 전체', supportsVert: true, theme: { main: '#8B5CF6', dark: '#6D28D9', soft: '#F5F3FF', border: '#C4B5FD' } },
    { id: 'mul-01', group: '2-2 곱셈구구', label: '0·1단 포함', supportsVert: true, theme: { main: '#8B5CF6', dark: '#6D28D9', soft: '#F5F3FF', border: '#C4B5FD' } },
    { id: 'mul-box', group: '2-2 곱셈구구', label: '□ 안의 수 찾기', supportsVert: false, theme: { main: '#7C3AED', dark: '#5B21B6', soft: '#F5F3FF', border: '#C4B5FD' } },

    /* 2-1 덧셈과 뺄셈 (받아올림·받아내림 핵심) */
    { id: 'add-2d-1d', group: '2-1 덧셈·뺄셈', label: '두 자리 + 한 자리', supportsVert: true, theme: { main: '#EC4899', dark: '#BE185D', soft: '#FDF2F8', border: '#F9A8D4' } },
    { id: 'add-2d-2d', group: '2-1 덧셈·뺄셈', label: '두 자리 + 두 자리', supportsVert: true, theme: { main: '#EC4899', dark: '#BE185D', soft: '#FDF2F8', border: '#F9A8D4' } },
    { id: 'sub-2d-1d', group: '2-1 덧셈·뺄셈', label: '두 자리 − 한 자리', supportsVert: true, theme: { main: '#3B82F6', dark: '#1D4ED8', soft: '#EFF6FF', border: '#93C5FD' } },
    { id: 'sub-2d-2d', group: '2-1 덧셈·뺄셈', label: '두 자리 − 두 자리', supportsVert: true, theme: { main: '#3B82F6', dark: '#1D4ED8', soft: '#EFF6FF', border: '#93C5FD' } },
    { id: 'addsub-mix', group: '2-1 덧셈·뺄셈', label: '덧셈·뺄셈 혼합', supportsVert: true, theme: { main: '#10B981', dark: '#047857', soft: '#ECFDF5', border: '#6EE7B7' } },
    { id: 'three-num', group: '2-1 덧셈·뺄셈', label: '세 수의 계산', supportsVert: false, theme: { main: '#F59E0B', dark: '#B45309', soft: '#FFFBEB', border: '#FCD34D' } }
  ];

  function getTopic(id) {
    return DRILL_TOPICS.find(function (t) { return t.id === id; }) || DRILL_TOPICS[2];
  }

  function makePureItem(rng, topicId, styleMode) {
    // styleMode: 'mix' | 'horiz' | 'vert'
    const topic = getTopic(topicId);
    const useVert = topic.supportsVert && (styleMode === 'vert' || (styleMode === 'mix' && rng.chance(0.45)));

    if (topicId === 'mul-2345' || topicId === 'mul-6789' || topicId === 'mul-all' || topicId === 'mul-01') {
      let a, b;
      if (topicId === 'mul-2345') {
        a = rng.pick([2, 3, 4, 5]);
        b = rng.int(1, 9);
      } else if (topicId === 'mul-6789') {
        a = rng.pick([6, 7, 8, 9]);
        b = rng.int(2, 9);
      } else if (topicId === 'mul-all') {
        a = rng.int(2, 9);
        b = rng.int(2, 9);
      } else {
        // 0·1단 포함: 약 40%는 0 또는 1 포함, 60%는 2~9단
        if (rng.chance(0.42)) {
          const z = rng.pick([0, 1]);
          const n = rng.int(1, 9);
          if (rng.chance(0.5)) { a = z; b = n; } else { a = n; b = z; }
        } else {
          a = rng.int(2, 9);
          b = rng.int(1, 9);
        }
      }
      const ans = a * b;
      return buildBinaryCalc('×', a, b, ans, useVert, '2-2-u2', topicId, [
        a + '단 곱셈구구를 떠올려 보세요.',
        a === 0 || b === 0 ? '어떤 수에 0을 곱하면 언제나 0이에요!' : (a === 1 || b === 1 ? '1을 곱하면 그 수 그대로예요!' : a + ' × ' + Math.max(1, b - 1) + ' = ' + (a * Math.max(1, b - 1)) + '에서 ' + a + '을 더해 보세요.'),
        a + ' × ' + b + ' = ' + ans + '이에요!'
      ]);
    }

    if (topicId === 'mul-box') {
      const a = rng.int(2, 9);
      const b = rng.int(2, 9);
      const prod = a * b;
      const hideLeft = rng.chance(0.5);
      const ans = hideLeft ? a : b;
      const drillHTML = hideLeft
        ? '<span class="drill-blank"></span><span class="drill-op">×</span><span class="drill-n">' + b + '</span><span class="drill-op">=</span><span class="drill-n">' + prod + '</span>'
        : '<span class="drill-n">' + a + '</span><span class="drill-op">×</span><span class="drill-blank"></span><span class="drill-op">=</span><span class="drill-n">' + prod + '</span>';
      return {
        fp: 'dr_mbox_' + a + '_' + b + '_' + hideLeft,
        unitId: '2-2-u2',
        level: 2,
        isPureDrill: true,
        drillStyle: 'horiz',
        drillHTML: drillHTML,
        prompt: '□ 안에 알맞은 수를 써넣으세요.',
        speechText: hideLeft ? ('네모 곱하기 ' + b + '는 ' + prod + '. 네모는 얼마인가요?') : (a + ' 곱하기 네모는 ' + prod + '. 네모는 얼마인가요?'),
        visual: {
          type: 'formula-card',
          html: hideLeft
            ? '<span class="inline-blank sm"></span> <b>× ' + b + ' = ' + prod + '</b>'
            : '<b>' + a + ' ×</b> <span class="inline-blank sm"></span> <b>= ' + prod + '</b>'
        },
        inputType: 'keypad',
        answer: String(ans),
        answerDisplay: String(ans),
        hints: [
          (hideLeft ? b : a) + '단 곱셈구구에서 곱이 ' + prod + '이 되는 수를 찾아요.',
          a + ' × ' + b + ' = ' + prod + '을 확인해 보세요.',
          '□ 안의 수는 ' + ans + '이에요!'
        ],
        explanation: a + ' × ' + b + ' = ' + prod + '이므로 □ = ' + ans + '입니다.'
      };
    }

    if (topicId === 'add-2d-1d') {
      const tens = rng.int(1, 8);
      const onesA = rng.int(2, 9);
      const b = rng.int(10 - onesA, 9); // 받아올림 보장
      const a = tens * 10 + onesA;
      const ans = a + b;
      return buildBinaryCalc('+', a, b, ans, useVert, '2-1-u3', topicId, [
        '일의 자리 ' + onesA + ' + ' + b + ' = ' + (onesA + b) + '을 먼저 계산해요.',
        '일의 자리에서 10을 십의 자리로 1 받아올려요!',
        a + ' + ' + b + ' = ' + ans + '이에요!'
      ]);
    }

    if (topicId === 'add-2d-2d') {
      const a = rng.int(16, 89);
      const onesA = a % 10;
      const onesB = onesA >= 2 ? rng.int(10 - onesA, 9) : rng.int(1, 9);
      const tensB = rng.int(1, 8);
      const b = tensB * 10 + onesB;
      const ans = a + b;
      return buildBinaryCalc('+', a, b, ans, useVert, '2-1-u3', topicId, [
        '일의 자리끼리 더해요: ' + onesA + ' + ' + onesB + ' = ' + (onesA + onesB),
        '십의 자리끼리 더하고 받아올림 1을 잊지 마세요!',
        a + ' + ' + b + ' = ' + ans + '이에요!'
      ]);
    }

    if (topicId === 'sub-2d-1d') {
      const tens = rng.int(2, 9);
      const onesA = rng.int(0, 7);
      const b = rng.int(onesA + 1, 9); // 받아내림 보장
      const a = tens * 10 + onesA;
      const ans = a - b;
      return buildBinaryCalc('−', a, b, ans, useVert, '2-1-u3', topicId, [
        '일의 자리 ' + onesA + '에서 ' + b + '를 뺄 수 없으니 십의 자리에서 10을 빌려와요.',
        (10 + onesA) + ' − ' + b + ' = ' + (10 + onesA - b) + '이고, 십의 자리는 ' + (tens - 1) + '이 남아요.',
        a + ' − ' + b + ' = ' + ans + '이에요!'
      ]);
    }

    if (topicId === 'sub-2d-2d') {
      const tensA = rng.int(3, 9);
      const onesA = rng.int(0, 7);
      const tensB = rng.int(1, tensA - 1);
      const onesB = rng.int(onesA + 1, 9); // 받아내림 보장
      const a = tensA * 10 + onesA;
      const b = tensB * 10 + onesB;
      const ans = a - b;
      return buildBinaryCalc('−', a, b, ans, useVert, '2-1-u3', topicId, [
        '일의 자리 ' + onesA + '에서 ' + onesB + '를 못 빼므로 십의 자리에서 10을 빌려와요.',
        (10 + onesA) + ' − ' + onesB + ' = ' + (10 + onesA - onesB) + ', 십의 자리: ' + (tensA - 1) + ' − ' + tensB + ' = ' + (tensA - 1 - tensB),
        a + ' − ' + b + ' = ' + ans + '이에요!'
      ]);
    }

    if (topicId === 'addsub-mix') {
      const subTopic = rng.pick(['add-2d-1d', 'add-2d-2d', 'sub-2d-1d', 'sub-2d-2d']);
      return makePureItem(rng, subTopic, styleMode);
    }

    // three-num: 세 수의 계산 (앞에서부터 차례로, 중간값/결과 항상 양수!)
    const pattern = rng.pick(['++', '--', '+-', '-+']);
    let a, b, c, mid, ans, op1, op2;
    if (pattern === '++') {
      a = rng.int(15, 65); b = rng.int(5, 35); c = rng.int(5, 35);
      op1 = '+'; op2 = '+'; mid = a + b; ans = mid + c;
    } else if (pattern === '--') {
      a = rng.int(55, 96); b = rng.int(12, 34); c = rng.int(8, Math.min(30, a - b - 3));
      op1 = '−'; op2 = '−'; mid = a - b; ans = mid - c;
    } else if (pattern === '+-') {
      a = rng.int(22, 68); b = rng.int(8, 32); mid = a + b;
      c = rng.int(9, Math.min(48, mid - 4));
      op1 = '+'; op2 = '−'; ans = mid - c;
    } else {
      a = rng.int(35, 92); b = rng.int(12, Math.min(45, a - 8)); mid = a - b;
      c = rng.int(7, 38);
      op1 = '−'; op2 = '+'; ans = mid + c;
    }
    const exprText = a + ' ' + op1 + ' ' + b + ' ' + op2 + ' ' + c;
    return {
      fp: 'dr_3n_' + a + op1 + b + op2 + c,
      unitId: '2-1-u3',
      level: 2,
      isPureDrill: true,
      drillStyle: 'horiz',
      drillHTML: '<span class="drill-n">' + a + '</span><span class="drill-op">' + op1 + '</span><span class="drill-n">' + b + '</span><span class="drill-op">' + op2 + '</span><span class="drill-n">' + c + '</span><span class="drill-op">=</span><span class="drill-blank"></span>',
      prompt: '앞에서부터 차례대로 계산해 보세요.',
      speechText: exprText.replace(/−/g, '빼기').replace(/\+/g, '더하기') + '는 얼마인가요?',
      visual: { type: 'formula-card', html: '<b>' + exprText + ' =</b> <span class="inline-blank"></span>' },
      inputType: 'keypad',
      answer: String(ans),
      answerDisplay: String(ans),
      hints: [
        '앞의 두 수부터 먼저 계산해요: ' + a + ' ' + op1 + ' ' + b,
        a + ' ' + op1 + ' ' + b + ' = ' + mid + '이에요.',
        mid + ' ' + op2 + ' ' + c + ' = ' + ans + '이에요!'
      ],
      explanation: a + ' ' + op1 + ' ' + b + ' = ' + mid + ', ' + mid + ' ' + op2 + ' ' + c + ' = ' + ans + '입니다.'
    };
  }

  function buildBinaryCalc(op, a, b, ans, useVert, unitId, topicId, hints) {
    const opSpeak = op === '×' ? '곱하기' : op === '+' ? '더하기' : '빼기';
    const fp = 'dr_' + topicId + '_' + a + op + b + '_' + (useVert ? 'v' : 'h');
    const drillHTML = useVert
      ? MathBank.visuals.render({ type: 'vertical-calc', op: op, a: a, b: b, compact: true })
      : '<span class="drill-n">' + a + '</span><span class="drill-op">' + op + '</span><span class="drill-n">' + b + '</span><span class="drill-op">=</span><span class="drill-blank"></span>';

    return {
      fp: fp,
      unitId: unitId,
      level: 1,
      isPureDrill: true,
      drillStyle: useVert ? 'vert' : 'horiz',
      drillHTML: drillHTML,
      prompt: '알맞은 답을 구해 보세요.',
      speechText: a + ' ' + opSpeak + ' ' + b + '는 얼마인가요?',
      visual: useVert
        ? { type: 'vertical-calc', op: op, a: a, b: b }
        : { type: 'formula-card', html: '<b>' + a + ' ' + op + ' ' + b + ' =</b> <span class="inline-blank"></span>' },
      inputType: 'keypad',
      answer: String(ans),
      answerDisplay: String(ans),
      hints: hints,
      explanation: a + ' ' + op + ' ' + b + ' = ' + ans + '입니다.'
    };
  }

  function buildDrillBatch(opts) {
    opts = opts || {};
    const topicIds = (opts.topicIds && opts.topicIds.length) ? opts.topicIds : ['mul-all'];
    const styleMode = opts.styleMode || 'mix'; // 'mix' | 'horiz' | 'vert'
    const countPerRound = Math.max(10, Math.min(20, Number(opts.count || 20)));
    const roundsCount = Math.max(1, Math.min(7, Number(opts.roundsCount || 1)));
    const baseSeed = opts.seed || MathBank.prng.makeCode('DR');
    const sharedUsed = {};

    const primaryTopic = getTopic(topicIds[0]);
    const labelStr = topicIds.map(function (id) { return getTopic(id).label; }).join(' + ');

    const rounds = [];
    for (let r = 1; r <= roundsCount; r++) {
      const seed = roundsCount === 1 ? baseSeed : (baseSeed + '-R' + r);
      const rng = MathBank.prng.create(seed);
      const questions = [];

      for (let i = 0; i < countPerRound; i++) {
        const tid = topicIds[i % topicIds.length];
        let picked = null;
        for (let attempt = 0; attempt < 30; attempt++) {
          const item = makePureItem(rng, tid, styleMode);
          picked = item;
          if (!sharedUsed[item.fp]) {
            sharedUsed[item.fp] = true;
            break;
          }
        }
        picked.num = i + 1;
        questions.push(picked);
      }

      // 가로·세로가 골고루 예쁘게 섞이도록 회차 내 셔플 (단, 번호는 1~20 재부여)
      const mixed = rng.shuffle(questions);
      mixed.forEach(function (q, idx) { q.num = idx + 1; });

      rounds.push({
        seed: seed,
        roundNo: r,
        isPureDrill: true,
        layout: 'drill',
        theme: primaryTopic.theme,
        title: '연산 드릴 · ' + labelStr,
        subtitle: '순수 연산 집중 훈련 (총 ' + countPerRound + '문항)',
        unitIds: [primaryTopic.group.indexOf('2-2') === 0 ? '2-2-u2' : '2-1-u3'],
        questions: mixed
      });
    }
    return rounds;
  }

  MathBank.drillBank = {
    TOPICS: DRILL_TOPICS,
    getTopic: getTopic,
    buildBatch: buildDrillBatch
  };
})(window);
