/* =========================================================
   grades/g2/variants/2-1-u6-lv34.js · 2학년 1학기 6단원 [곱셈] 변형·오개념·PDF전용 Lv.3~4 (14종)
   - 공용 12종(Lv.3 6 + Lv.4 6) + PDF전용(paperOnly) 2종(Lv.3 서술형: 몇 배 문장 쓰기 · 두 가지 곱셈식과 읽기 카드)
   - l1~l4 ×·곱셈식 선행 완전 차단 + 차시 전용 응용·심화 5종 신설
   - 선행 금지: 나눗셈(÷), 구구단 암기 강요, 0의 곱, 두 자리×한 자리, 약수·평균·정사각·동수누가 절대 금지
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  const H = MathBank.helpers;
  const ko = MathBank.ko;

  MathBank.helpers.registerVariants('2-1-u6', [
    /* ==================== Lv.3 응용변형·오개념·PDF전용 (8종) ==================== */
    {
      id: 'u21_6_v3_misc_unequal_bundle_l2',
      lessonIds: ['2-1-u6-l2'],
      level: 3,
      family: 'f_unequal_bundle',
      misconception: true,
      misconceptionCode: 'UNEQUAL_PLATES_BUNDLE_WHY',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const cases = [
          { fp: 'p1', kind: 'apple', name: '사과', groups: [{ label: '가', count: 3 }, { label: '나', count: 4 }, { label: '다', count: 3 }] },
          { fp: 'p2', kind: 'cookie', name: '과자', groups: [{ label: '가', count: 4 }, { label: '나', count: 5 }, { label: '다', count: 4 }] },
          { fp: 'p3', kind: 'candy', name: '사탕', groups: [{ label: '가', count: 2 }, { label: '나', count: 4 }, { label: '다', count: 3 }] }
        ];
        const sc = rng.pick(cases);
        const cnts = sc.groups.map(function (g) { return g.count; });
        const ans = '접시마다 들어 있는 개수가 서로 달라서';
        return {
          fp: 'u21_6_v3_ubl2_' + sc.fp,
          lessonId: (ctx && ctx.lessonId) || '2-1-u6-l2',
          sourceTag: '★개념 특화 · 묶어 세기 조건 진단',
          prompt: '그림의 ' + sc.name + ' 전체 개수는 <b>‘몇 개씩 3묶음’으로 바로 묶어 셀 수 없습니다</b>. 그 까닭으로 알맞은 것은?',
          visual: {
            type: 'mul-unequal-groups',
            title: '접시별 ' + sc.name + ' 개수',
            kind: sc.kind,
            showCounts: true,
            groups: sc.groups
          },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, ans, [
            '접시가 3개밖에 없어서',
            '전체 개수가 10개보다 많아서',
            ko.w(sc.name, '은/는') + ' 원래 묶어 셀 수 없어서'
          ]),
          answer: ans,
          answerDisplay: ans + ' (' + cnts.join(', ') + '개)',
          hints: [
            '각 접시에 담긴 ' + sc.name + '의 수를 비교해 보세요(' + cnts.join(', ') + '개).',
            '묶음마다 똑같은 개수가 들어 있어야 ‘몇 개씩 몇 묶음’으로 묶어 셀 수 있어요.'
          ],
          explanation: '접시마다 ' + cnts.join(', ') + '개로 개수가 서로 다르므로 ‘몇 개씩 3묶음’으로 바로 나타낼 수 없습니다.',
          parentTip: '묶어 세기의 핵심 전제(한 묶음마다 똑같은 개수)를 반례 접시 그림으로 진단하는 2차시 문항입니다.'
        };
      }
    },
    {
      id: 'u21_6_v3_ruler_stacked_ratio_only',
      lessonIds: ['2-1-u6-l4'],
      level: 3,
      family: 'f_ruler_ratio',
      patternType: 'composite-interpret',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const cases = [
          { shortLen: 3, mult: 3, longLen: 9, maxVal: 10 },
          { shortLen: 2, mult: 4, longLen: 8, maxVal: 10 },
          { shortLen: 2, mult: 5, longLen: 10, maxVal: 12 },
          { shortLen: 3, mult: 4, longLen: 12, maxVal: 12 },
          { shortLen: 4, mult: 2, longLen: 8, maxVal: 10 },
          { shortLen: 4, mult: 3, longLen: 12, maxVal: 12 },
          { shortLen: 5, mult: 2, longLen: 10, maxVal: 12 }
        ];
        const c = rng.pick(cases);
        return {
          fp: 'u21_6_v3_rsro_' + c.shortLen + '_' + c.mult,
          lessonId: (ctx && ctx.lessonId) || '2-1-u6-l4',
          sourceTag: '응용 · 자로 잰 두 연필 몇 배',
          prompt: '자로 잰 두 연필의 길이를 읽고, <b>긴 연필</b>의 길이는 <b>짧은 연필</b> 길이의 <b>몇 배</b>인지 구해 보세요.',
          visual: {
            type: 'ruler-measure',
            layout: 'stacked',
            minVal: 0,
            maxVal: c.maxVal,
            step: 1,
            objects: [
              { label: '짧은 연필', startVal: 0, endVal: c.shortLen, shape: 'pencil', color: '#60A5FA', stroke: '#1D4ED8' },
              { label: '긴 연필', startVal: 0, endVal: c.longLen, shape: 'pencil', color: '#FB7185', stroke: '#BE123C' }
            ]
          },
          inputType: 'keypad',
          answerUnit: '배',
          answer: String(c.mult),
          answerDisplay: c.mult + '배 (' + c.shortLen + ' cm의 ' + c.mult + '배 = ' + c.longLen + ' cm)',
          hints: [
            '짧은 연필은 ' + c.shortLen + ' cm, 긴 연필은 ' + c.longLen + ' cm예요.',
            c.shortLen + ' cm를 ' + c.mult + '번 이어 붙이면 ' + c.longLen + ' cm이므로 ' + c.mult + '배예요.'
          ],
          explanation: '짧은 연필은 ' + c.shortLen + ' cm, 긴 연필은 ' + c.longLen + ' cm이고 ' + c.shortLen + '의 ' + c.mult + '배가 ' + c.longLen + '이므로 ' + c.mult + '배입니다.',
          parentTip: '4단원 자 눈금 읽기와 6단원 4차시 ‘몇 배’를 결합한 순수 배수 비교 문항입니다.'
        };
      }
    },
    {
      id: 'u21_6_v3_misc_unequal_plates',
      lessonIds: ['2-1-u6-l5', '2-1-u6-l6'],
      level: 3,
      family: 'f_unequal_mul',
      misconception: true,
      misconceptionCode: 'UNEQUAL_PLATES_MUL_WHY',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const cases = [
          { fp: 'p1', kind: 'apple', name: '사과', groups: [{ label: '가', count: 3 }, { label: '나', count: 4 }, { label: '다', count: 3 }] },
          { fp: 'p2', kind: 'cookie', name: '과자', groups: [{ label: '가', count: 4 }, { label: '나', count: 5 }, { label: '다', count: 4 }] },
          { fp: 'p3', kind: 'candy', name: '사탕', groups: [{ label: '가', count: 2 }, { label: '나', count: 4 }, { label: '다', count: 3 }] }
        ];
        const sc = rng.pick(cases);
        const cnts = sc.groups.map(function (g) { return g.count; });
        const ans = '접시마다 들어 있는 개수가 서로 달라서';
        return {
          fp: 'u21_6_v3_up_' + sc.fp,
          lessonId: (ctx && ctx.lessonId) || '2-1-u6-l6',
          prompt: '그림의 ' + sc.name + ' 전체 개수는 <b>하나의 곱셈식으로 바로 나타낼 수 없습니다</b>. 그 까닭으로 알맞은 것은?',
          visual: {
            type: 'mul-unequal-groups',
            title: '접시별 ' + sc.name + ' 개수',
            kind: sc.kind,
            showCounts: true,
            groups: sc.groups
          },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, ans, [
            '접시가 3개밖에 없어서',
            '전체 개수가 10개보다 많아서',
            ko.w(sc.name, '은/는') + ' 원래 곱셈식으로 못 써서'
          ]),
          answer: ans,
          answerDisplay: ans + ' (' + cnts.join(', ') + '개)',
          hints: [
            '각 접시에 담긴 ' + sc.name + '의 수를 비교해 보세요(' + cnts.join(', ') + '개).',
            '같은 수씩 똑같이 묶여 있어야 하나의 곱셈식으로 나타낼 수 있어요.'
          ],
          explanation: '접시마다 ' + cnts.join(', ') + '개로 개수가 서로 다르므로 하나의 곱셈식으로 바로 나타낼 수 없습니다.',
          parentTip: '익힘 89쪽 4번처럼 어떤 상황이 곱셈식으로 나타낼 수 있고 없는지 조건을 분명히 구별하게 해 주세요.'
        };
      }
    },
    {
      id: 'u21_6_v3_ruler_stacked_times',
      lessonIds: ['2-1-u6-l5', '2-1-u6-l6'],
      level: 3,
      family: 'f_ruler_times',
      patternType: 'composite-interpret',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const cases = [
          { shortLen: 3, mult: 3, longLen: 9, maxVal: 10 },
          { shortLen: 2, mult: 4, longLen: 8, maxVal: 10 },
          { shortLen: 2, mult: 5, longLen: 10, maxVal: 12 },
          { shortLen: 3, mult: 4, longLen: 12, maxVal: 12 },
          { shortLen: 4, mult: 2, longLen: 8, maxVal: 10 },
          { shortLen: 4, mult: 3, longLen: 12, maxVal: 12 },
          { shortLen: 5, mult: 2, longLen: 10, maxVal: 12 }
        ];
        const c = rng.pick(cases);
        const ans = c.mult + '배, ' + c.shortLen + ' × ' + c.mult + ' = ' + c.longLen;
        const wrongs = [
          (c.longLen - c.shortLen) + '배, ' + c.shortLen + ' + ' + (c.longLen - c.shortLen) + ' = ' + c.longLen,
          (c.mult + 1) + '배, ' + c.shortLen + ' × ' + (c.mult + 1) + ' = ' + (c.shortLen * (c.mult + 1)),
          c.shortLen + '배, ' + c.mult + ' × ' + c.shortLen + ' = ' + c.longLen
        ];
        const extras = [
          (c.mult - 1) + '배, ' + c.shortLen + ' × ' + (c.mult - 1) + ' = ' + (c.shortLen * (c.mult - 1)),
          c.mult + '배, ' + c.shortLen + ' + ' + c.mult + ' = ' + (c.shortLen + c.mult)
        ];
        return {
          fp: 'u21_6_v3_rst_' + c.shortLen + '_' + c.mult,
          lessonId: (ctx && ctx.lessonId) || '2-1-u6-l5',
          prompt: '자로 잰 두 연필의 길이를 보고, 긴 연필은 짧은 연필의 <b>몇 배</b>인지와 알맞은 <b>곱셈식</b>을 고르세요.',
          visual: {
            type: 'ruler-measure',
            layout: 'stacked',
            minVal: 0,
            maxVal: c.maxVal,
            step: 1,
            objects: [
              { label: '짧은 연필', startVal: 0, endVal: c.shortLen, shape: 'pencil', color: '#60A5FA', stroke: '#1D4ED8' },
              { label: '긴 연필', startVal: 0, endVal: c.longLen, shape: 'pencil', color: '#FB7185', stroke: '#BE123C' }
            ]
          },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, ans, wrongs, extras),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '짧은 연필은 ' + c.shortLen + ' cm, 긴 연필은 ' + c.longLen + ' cm예요.',
            c.shortLen + ' cm가 ' + c.mult + '번 들어가므로 ' + ans + '이에요.'
          ],
          explanation: '짧은 연필 ' + c.shortLen + ' cm의 ' + c.mult + '배가 긴 연필 ' + c.longLen + ' cm이므로 ' + ans + '입니다.',
          parentTip: '익힘 87쪽 5번 원형입니다. 자로 길이를 읽고 몇 배와 곱셈식으로 연결하는 4·6단원 융합 문항입니다.'
        };
      }
    },
    {
      id: 'u21_6_v3_shop_mul_trap',
      lessonIds: ['2-1-u6-l6', '2-1-u6-l7'],
      level: 3,
      family: 'f_shop_mul',
      patternType: 'extra-info',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const menu = [
          { name: '사탕', icon: 'candy', price: 3 },
          { name: '쿠키', icon: 'cookie', price: 4 },
          { name: '연필', icon: 'pencil', price: 5 },
          { name: '공책', icon: 'book', price: 6 }
        ];
        const picked = rng.shuffle(menu).slice(0, 3);
        const target = picked[0];
        const qty = rng.int(3, 5);
        const ans = target.price * qty;
        const choices = H.buildNumChoices(rng, ans, [target.price + qty, picked[1].price * qty, ans + target.price], { min: 3, max: 40, unit: '장' });
        return {
          fp: 'u21_6_v3_smt_' + target.icon + '_' + qty,
          lessonId: (ctx && ctx.lessonId) || '2-1-u6-l7',
          prompt: H.withJosa(name, '이/가') + ' 스티커 가게에서 <b>' + target.name + '</b>' + ko.j(target.name, '을/를') + ' <b>' + qty + '개</b> 바꾸려고 합니다. 필요한 칭찬 스티커는 모두 몇 장인가요?',
          visual: {
            type: 'shop-menu',
            title: '칭찬 스티커 교환표',
            items: picked.map(function (m) { return { name: m.name, price: '스티커 ' + m.price + '장', icon: m.icon }; })
          },
          inputType: 'choice',
          choices: choices,
          answer: ans + '장',
          answerDisplay: ans + '장',
          hints: [
            '교환표에서 ' + target.name + ' 1개에 필요한 스티커는 ' + target.price + '장이에요.',
            target.price + '장씩 ' + qty + '개이므로 ' + target.price + ' × ' + qty + ' = ' + ans + '장이에요.'
          ],
          explanation: target.name + ' 1개당 ' + target.price + '장이므로 ' + qty + '개는 ' + target.price + ' × ' + qty + ' = ' + ans + '장입니다.',
          parentTip: '필요 없는 물건 가격을 걸러 내고 원하는 물건만 곱셈으로 계산하는 실생활 문항입니다.'
        };
      }
    },
    {
      id: 'u21_6_v3_same_product_other_choice',
      lessonIds: ['2-1-u6-l5', '2-1-u6-l6', '2-1-u6-l7'],
      level: 3,
      family: 'f_same_prod',
      patternType: 'condition-filter',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const sets = [
          { n: 12, oks: ['2 × 6', '3 × 4', '4 × 3', '6 × 2'], bads: ['2 × 5', '3 × 5', '4 × 4'], goodPair: '2 × 6과 3 × 4', badPairs: ['2 × 5와 3 × 4', '3 × 5와 4 × 3', '2 × 6과 4 × 4'] },
          { n: 18, oks: ['2 × 9', '3 × 6', '6 × 3', '9 × 2'], bads: ['3 × 5', '4 × 4', '2 × 8'], goodPair: '2 × 9와 3 × 6', badPairs: ['2 × 8과 3 × 6', '3 × 5와 6 × 3', '4 × 4와 2 × 9'] },
          { n: 24, oks: ['3 × 8', '4 × 6', '6 × 4', '8 × 3'], bads: ['4 × 5', '3 × 7', '5 × 5'], goodPair: '3 × 8과 4 × 6', badPairs: ['3 × 7과 4 × 6', '4 × 5와 6 × 4', '5 × 5와 8 × 3'] }
        ];
        const s = rng.pick(sets);
        const askWrong = rng.bool();
        if (askWrong) {
          const okList = rng.shuffle(s.oks).slice(0, 3);
          const bad = rng.pick(s.bads);
          return {
            fp: 'u21_6_v3_spoc_w_' + s.n + '_' + bad.replace(/\s/g, ''),
            lessonId: (ctx && ctx.lessonId) || '2-1-u6-l6',
            prompt: '과자 <b>' + s.n + '개</b>를 똑같이 묶어 곱셈식으로 나타낼 때, <b>나타낼 수 없는 식</b>을 고르세요.',
            visual: { type: 'clue-box', title: '조건 확인', clues: ['전체 과자는 모두 <b>' + s.n + '개</b>입니다.', '계산 결과가 ' + ko.w(s.n, '이/가') + ' 아닌 식을 찾으세요.'] },
            inputType: 'choice',
            choices: H.buildConceptChoices(rng, bad, okList),
            answer: bad,
            answerDisplay: bad,
            hints: ['보기 중 3개는 곱이 모두 ' + s.n + '이에요.', ko.w(bad, '을/를') + ' 덧셈으로 계산하면 ' + ko.w(s.n, '이/가') + ' 되지 않아요.'],
            explanation: bad + '의 값은 ' + ko.w(s.n, '이/가') + ' 아니므로 과자 ' + s.n + '개를 나타낼 수 없습니다.',
            parentTip: '같은 수를 여러 곱셈식으로 표현하고 값이 다른 식을 걸러 내는 연습입니다.'
          };
        }
        return {
          fp: 'u21_6_v3_spoc_p_' + s.n,
          lessonId: (ctx && ctx.lessonId) || '2-1-u6-l7',
          prompt: '과자 <b>' + s.n + '개</b>를 나타낼 수 있는 <b>서로 다른 두 곱셈식</b>이 바르게 짝지어진 것을 고르세요.',
          visual: { type: 'clue-box', title: '조건 확인', clues: ['두 식 모두 계산 결과가 <b>' + s.n + '</b>이어야 합니다.'] },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, s.goodPair, s.badPairs),
          answer: s.goodPair,
          answerDisplay: s.goodPair,
          hints: ['짝지어진 두 식을 모두 덧셈으로 계산해 보세요.', ko.w(s.goodPair, '은/는') + ' 둘 다 값이 ' + s.n + '이에요.'],
          explanation: s.goodPair + ' 모두 계산 결과가 ' + s.n + '이므로 바른 짝입니다.',
          parentTip: '하나의 수를 다양한 곱셈식으로 표현할 수 있는 수 감각을 길러 줍니다.'
        };
      }
    },
    {
      id: 'u21_6_p3_write_times_sentence',
      lessonIds: ['2-1-u6-l3'],
      level: 3,
      family: 'f_times_add',
      paperOnly: true,
      patternType: 'repr-switch',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const items = [
          { kind: 'cookie', name: '단팥빵', per: 3, groups: 4 },
          { kind: 'candy', name: '도넛', per: 4, groups: 3 },
          { kind: 'apple', name: '사과', per: 5, groups: 3 }
        ];
        const it = rng.pick(items);
        const total = it.per * it.groups;
        return {
          fp: 'u21_6_p3_wts_' + it.kind + '_' + it.per + '_' + it.groups,
          lessonId: (ctx && ctx.lessonId) || '2-1-u6-l3',
          paperOnly: true,
          sourceTag: '익힘 원형 · PDF 몇 배 문장 쓰기',
          prompt: '그림을 보고 <b>‘몇씩 몇 묶음’</b>과 <b>‘몇의 몇 배’</b>를 넣어 ' + it.name + '의 수를 설명하는 문장을 써 보세요.',
          visual: { type: 'mul-array', groups: it.groups, perGroup: it.per, kind: it.kind },
          inputType: 'paper-write',
          needsAnswerBox: true,
          answerPrefix: '전체 개수:',
          answerUnit: '개',
          writeLines: 2,
          writeLabel: '‘몇의 몇 배’ 문장 만들기',
          answer: String(total),
          answerDisplay: '예시: ' + ko.w(it.name, '은/는') + ' ' + it.per + '개씩 ' + it.groups + '묶음이므로 ' + it.per + '의 ' + it.groups + '배인 ' + total + '개입니다.',
          hints: ['한 묶음에 몇 개씩 있고 모두 몇 묶음인지 먼저 세어 보세요.', '‘' + it.per + '의 ' + it.groups + '배’라는 표현을 넣어 문장으로 완성해요.'],
          explanation: ko.w(it.name, '은/는') + ' ' + it.per + '개씩 ' + it.groups + '묶음이므로 ' + it.per + '의 ' + it.groups + '배인 ' + total + '개입니다.',
          scoringCriteria: '“' + it.per + '의 ' + it.groups + '배” 표현 + 전체 ' + total + '개 모두 정확하면 정답',
          parentTip: '익힘 83쪽 5번 의사소통 원형입니다. 아이가 ‘몇의 몇 배’를 자연스러운 문장으로 써 보게 해 주세요.'
        };
      }
    },
    {
      id: 'u21_6_p3_write_two_mul_cards',
      lessonIds: ['2-1-u6-l6', '2-1-u6-l7'],
      level: 3,
      family: 'f_two_muls_arr',
      paperOnly: true,
      patternType: 'repr-switch',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const cases = [
          { rows: 3, cols: 4, total: 12, kind: 'cookie', name: '과자' },
          { rows: 3, cols: 5, total: 15, kind: 'apple', name: '사과' },
          { rows: 2, cols: 6, total: 12, kind: 'candy', name: '사탕' },
          { rows: 4, cols: 5, total: 20, kind: 'star', name: '별 스티커' }
        ];
        const sc = rng.pick(cases);
        return {
          fp: 'u21_6_p3_w2mc_' + sc.rows + '_' + sc.cols,
          lessonId: (ctx && ctx.lessonId) || '2-1-u6-l6',
          paperOnly: true,
          sourceTag: '교과서 원형 · PDF 곱셈 카드 쓰기',
          prompt: sc.name + ' 전체 개수를 <b>서로 다른 두 가지 곱셈식</b>으로 나타내고, 그중 한 식을 <b>읽는 방법</b>으로 써 보세요.',
          visual: { type: 'mul-grid-array', mode: 'grid', rows: sc.rows, cols: sc.cols, kind: sc.kind, groupBy: 'none', title: sc.name + ' 배열' },
          inputType: 'paper-write',
          writeLines: 3,
          writeLabel: '두 가지 곱셈식과 읽기 쓰기',
          answer: sc.cols + ' × ' + sc.rows + ' = ' + sc.total + ', ' + sc.rows + ' × ' + sc.cols + ' = ' + sc.total,
          answerDisplay: '식: ' + sc.cols + ' × ' + sc.rows + ' = ' + sc.total + ', ' + sc.rows + ' × ' + sc.cols + ' = ' + sc.total + ' / 읽기 예: ' + sc.cols + ' 곱하기 ' + ko.w(sc.rows, '은/는') + ' ' + ko.w(sc.total, '과/와') + ' 같습니다.',
          hints: ['가로로 묶은 식과 세로로 묶은 식 두 가지를 모두 적어 보세요.', '‘○ 곱하기 △는 □와 같습니다’ 또는 ‘○와 △의 곱은 □입니다’로 읽어 써 보세요.'],
          explanation: sc.cols + ' × ' + sc.rows + ' = ' + ko.w(sc.total, '과/와') + ' ' + sc.rows + ' × ' + sc.cols + ' = ' + sc.total + ' 두 식을 만들 수 있습니다.',
          scoringCriteria: '두 곱셈식(' + sc.cols + '×' + sc.rows + '=' + sc.total + ', ' + sc.rows + '×' + sc.cols + '=' + sc.total + ') + 바른 읽기 문장 1개 이상 포함 시 정답',
          parentTip: '교과서 153쪽 5번·155쪽 곱셈 카드 만들기 활동의 서술형 원형입니다.'
        };
      }
    },

    /* ==================== Lv.4 ★심화변형 (6종) ==================== */
    {
      id: 'u21_6_v4_skip_common_num',
      lessonIds: ['2-1-u6-l1', '2-1-u6-l7'],
      level: 4,
      family: 'f_skip_common',
      patternType: 'cross-inference',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const names = H.pickNames(rng, 2);
        const cases = [
          { s1: 2, s2: 3, ans: 6, seq1: '2, 4, 6, 8...', seq2: '3, 6, 9...' },
          { s1: 3, s2: 4, ans: 12, seq1: '3, 6, 9, 12...', seq2: '4, 8, 12...' },
          { s1: 2, s2: 5, ans: 10, seq1: '2, 4, 6, 8, 10...', seq2: '5, 10, 15...' },
          { s1: 3, s2: 5, ans: 15, seq1: '3, 6, 9, 12, 15...', seq2: '5, 10, 15...' }
        ];
        const sc = rng.pick(cases);
        return {
          fp: 'u21_6_v4_scn_' + sc.s1 + '_' + sc.s2,
          lessonId: (ctx && ctx.lessonId) || '2-1-u6-l1',
          sourceTag: '★심화 · 두 뛰어 세기 만나는 수',
          prompt: '0부터 시작하여 ' + H.withJosa(names[0], '은/는') + ' <b>' + sc.s1 + '씩</b>, ' + H.withJosa(names[1], '은/는') + ' <b>' + sc.s2 + '씩</b> 뛰어 세었습니다. 두 친구가 <b>가장 먼저 똑같이 부르는 수</b>는 얼마인가요?',
          visual: {
            type: 'clue-box',
            title: '두 친구의 뛰어 세기',
            clues: [
              '<b>' + names[0] + '</b>: 0부터 ' + sc.s1 + '씩 뛰어 세기',
              '<b>' + names[1] + '</b>: 0부터 ' + sc.s2 + '씩 뛰어 세기'
            ]
          },
          inputType: 'keypad',
          answer: String(sc.ans),
          answerDisplay: String(sc.ans),
          hints: [
            names[0] + ': ' + sc.seq1 + ' / ' + names[1] + ': ' + sc.seq2,
            '두 줄에 가장 먼저 똑같이 나오는 수는 ' + sc.ans + '이에요!'
          ],
          explanation: names[0] + '(' + sc.seq1 + ')과 ' + names[1] + '(' + sc.seq2 + ')이 가장 먼저 똑같이 부르는 수는 ' + sc.ans + '입니다.',
          parentTip: '두 친구의 뛰어 세기 숫자를 차례로 적어 보며 처음 겹치는 수를 찾는 1차시 심화 문항입니다.'
        };
      }
    },
    {
      id: 'u21_6_v4_bundle_compare_pure',
      lessonIds: ['2-1-u6-l2', '2-1-u6-l7'],
      level: 4,
      family: 'f_bundle_cmp_pure',
      patternType: 'composite-interpret',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const names = H.pickNames(rng, 2);
        const a1 = rng.int(4, 6), b1 = rng.int(4, 5);
        const a2 = rng.int(3, 5), b2 = rng.int(3, 5);
        const v1 = a1 * b1, v2 = a2 * b2;
        if (v1 <= v2) return null;
        const diff = v1 - v2;
        return {
          fp: 'u21_6_v4_bcp_' + a1 + '_' + b1 + '_' + a2 + '_' + b2,
          lessonId: (ctx && ctx.lessonId) || '2-1-u6-l2',
          sourceTag: '★심화 · 두 묶음 크기 비교',
          prompt: H.withJosa(names[0], '은/는') + ' 사과를 <b>' + a1 + '개씩 ' + b1 + '묶음</b>, ' + H.withJosa(names[1], '은/는') + ' <b>' + a2 + '개씩 ' + b2 + '묶음</b> 가지고 있습니다. ' + names[0] + '의 사과는 ' + names[1] + '보다 몇 개 더 많은가요?',
          visual: {
            type: 'composite-pair',
            layout: 'row',
            items: [
              { label: names[0] + ' (' + a1 + '개씩 ' + b1 + '묶음)', visual: { type: 'mul-array', groups: b1, perGroup: a1, kind: 'apple' } },
              { label: names[1] + ' (' + a2 + '개씩 ' + b2 + '묶음)', visual: { type: 'mul-array', groups: b2, perGroup: a2, kind: 'apple' } }
            ]
          },
          inputType: 'keypad',
          answerUnit: '개',
          answer: String(diff),
          answerDisplay: diff + '개 (' + v1 + ' − ' + v2 + ')',
          hints: [
            names[0] + ': ' + a1 + '씩 ' + b1 + '묶음 = ' + v1 + '개, ' + names[1] + ': ' + a2 + '씩 ' + b2 + '묶음 = ' + v2 + '개예요.',
            v1 + ' − ' + v2 + ' = ' + diff + '개 더 많아요.'
          ],
          explanation: names[0] + ' ' + v1 + '개 − ' + names[1] + ' ' + v2 + '개 = ' + diff + '개 더 많습니다.',
          parentTip: '두 사람의 묶음을 뛰어 세기로 각각 구한 뒤 차이를 비교하는 2차시 심화 문항입니다.'
        };
      }
    },
    {
      id: 'u21_6_v4_same_prod_cond_pair',
      lessonIds: ['2-1-u6-l3', '2-1-u6-l7'],
      level: 4,
      family: 'f_prod_ways',
      patternType: 'condition-filter',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const cases = [
          {
            fp: 'p12', total: 12, cond: '한 묶음의 수가 묶음 수보다 <b>1 더 큽니다</b>.',
            ans: '4의 3배', wrongs: ['3의 4배', '2의 6배', '6의 2배'],
            exp: '12가 되는 짝(2의 6배, 3의 4배, 4의 3배, 6의 2배) 중 앞 수가 뒤 수보다 1 더 큰 것은 4의 3배입니다.'
          },
          {
            fp: 'p18', total: 18, cond: '한 묶음의 수가 묶음 수보다 <b>3 더 큽니다</b>.',
            ans: '6의 3배', wrongs: ['3의 6배', '2의 9배', '9의 2배'],
            exp: '18이 되는 짝 중 6 − 3 = 3으로 앞 수가 3 더 큰 것은 6의 3배입니다.'
          },
          {
            fp: 'p20', total: 20, cond: '한 묶음의 수가 묶음 수보다 <b>1 더 작습니다</b>.',
            ans: '4의 5배', wrongs: ['5의 4배', '2의 10배', '4의 4배'],
            exp: '20이 되는 짝 중 앞 수가 뒤 수보다 1 작은 것은 4의 5배(4 + 4 + 4 + 4 + 4 = 20)입니다.'
          },
          {
            fp: 'p24', total: 24, cond: '한 묶음의 수가 묶음 수보다 <b>2 더 큽니다</b>.',
            ans: '6의 4배', wrongs: ['4의 6배', '3의 8배', '8의 3배'],
            exp: '24가 되는 짝 중 6 − 4 = 2로 앞 수가 2 더 큰 것은 6의 4배입니다.'
          }
        ];
        const sc = rng.pick(cases);
        return {
          fp: 'u21_6_v4_spcp_' + sc.fp,
          lessonId: (ctx && ctx.lessonId) || '2-1-u6-l3',
          prompt: '다음 두 조건을 모두 만족하는 <b>‘몇의 몇 배’</b>를 고르세요.',
          visual: {
            type: 'clue-box',
            title: '조건에 맞는 ‘몇의 몇 배’ 찾기',
            clues: [
              '전체 개수는 <b>' + sc.total + '개</b>입니다.',
              sc.cond
            ]
          },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, sc.ans, sc.wrongs),
          answer: sc.ans,
          answerDisplay: sc.ans,
          hints: ['먼저 전체가 ' + sc.total + '개가 되는 ‘몇의 몇 배’ 짝을 모두 떠올려 보세요.', sc.exp],
          explanation: sc.exp,
          parentTip: '같은 수를 여러 ‘몇의 몇 배’로 나열한 뒤 크기 조건으로 유일한 답을 고르는 3차시 심화입니다.'
        };
      }
    },
    {
      id: 'u21_6_v4_three_bars_ratio_chain',
      lessonIds: ['2-1-u6-l4', '2-1-u6-l7'],
      level: 4,
      family: 'f_times_chain',
      patternType: 'cross-inference',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const names = H.pickNames(rng, 3);
        const cases = [
          { a: 2, multC: 4, b: 4, ans: 2 },
          { a: 2, multC: 6, b: 3, ans: 4 },
          { a: 3, multC: 4, b: 6, ans: 2 },
          { a: 2, multC: 6, b: 4, ans: 3 },
          { a: 3, multC: 4, b: 4, ans: 3 }
        ];
        const sc = rng.pick(cases);
        const cVal = sc.a * sc.multC;
        return {
          fp: 'u21_6_v4_3brc_' + sc.a + '_' + sc.multC + '_' + sc.b,
          lessonId: (ctx && ctx.lessonId) || '2-1-u6-l4',
          sourceTag: '★심화 · 교과서 146쪽 2번 확장',
          prompt: '세 친구가 가진 토마토 수 단서를 보고, <b>' + names[2] + '</b>의 토마토 수는 <b>' + names[1] + '</b> 토마토 수의 <b>몇 배</b>인지 구해 보세요.',
          visual: {
            type: 'clue-box',
            title: '세 친구의 토마토 수 단서',
            clues: [
              '<b>' + names[0] + '</b>: ' + sc.a + '개 / <b>' + names[1] + '</b>: ' + sc.b + '개',
              '<b>' + names[2] + '</b>: ' + names[0] + ' 토마토 수의 <b>' + sc.multC + '배</b>'
            ]
          },
          inputType: 'keypad',
          answerUnit: '배',
          answer: String(sc.ans),
          answerDisplay: sc.ans + '배 (' + names[2] + ' ' + cVal + '개)',
          hints: [
            '먼저 ' + names[2] + '의 토마토 수는 ' + sc.a + '의 ' + sc.multC + '배 = ' + cVal + '개예요.',
            names[1] + '(' + sc.b + '개)가 ' + cVal + '개 안에 몇 번 들어가는지 세면 ' + sc.ans + '배예요!'
          ],
          explanation: names[2] + '의 토마토는 ' + sc.a + '의 ' + sc.multC + '배인 ' + cVal + '개이고, ' + sc.b + '의 ' + sc.ans + '배가 ' + cVal + '이므로 ' + sc.ans + '배입니다.',
          parentTip: '교과서 146쪽 2번(수미→수찬→연우 3대상 배수 연결)을 확장한 4차시 심화 추론입니다.'
        };
      }
    },
    {
      id: 'u21_6_v4_guess_secret_num_mul',
      lessonIds: ['2-1-u6-l5', '2-1-u6-l7'],
      level: 4,
      family: 'f_secret_mul',
      patternType: 'cross-inference',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const x = rng.int(4, 7);
        const mult = rng.pick([3, 4]);
        const add = rng.int(3, 8);
        const prod = x * mult;
        const res = prod + add;
        return {
          fp: 'u21_6_v4_sec_' + x + '_' + mult + '_' + add,
          lessonId: (ctx && ctx.lessonId) || '2-1-u6-l5',
          prompt: '어떤 수(<b>★</b>)의 <b>' + mult + '배</b>에 <b>' + add + '</b>' + ko.j(add, '을/를') + ' 더했더니 <b>' + res + '</b>' + ko.j(res, '이/가') + ' 되었습니다. 어떤 수 <b>★</b>은 얼마인가요?',
          visual: {
            type: 'clue-box',
            title: '어떤 수 거꾸로 찾기',
            clues: [
              '<b>★ × ' + mult + ' + ' + add + ' = ' + res + '</b>',
              '덧셈을 먼저 되돌린 뒤 ★을 찾아보세요.'
            ]
          },
          inputType: 'keypad',
          answer: String(x),
          answerDisplay: String(x),
          hints: [
            ko.w(add, '을/를') + ' 더하기 전으로 되돌리면 ' + res + ' − ' + add + ' = ' + prod + '이에요.',
            '어떤 수의 ' + mult + '배가 ' + ko.w(prod, '이/가') + ' 되려면 ★ = ' + x + '이에요.'
          ],
          explanation: res + ' − ' + add + ' = ' + prod + '이고 ' + x + ' × ' + mult + ' = ' + prod + '이므로 어떤 수 ★은 ' + x + '입니다.',
          parentTip: '거꾸로 풀기(덧셈은 뺄셈으로, 몇 배는 묶어 세기로 되돌리기)를 익히는 심화 문항입니다.'
        };
      }
    },
    {
      id: 'u21_6_v4_two_bundles_compare',
      lessonIds: ['2-1-u6-l6', '2-1-u6-l7'],
      level: 4,
      family: 'f_two_bundles_cmp',
      patternType: 'composite-interpret',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const names = H.pickNames(rng, 2);
        const a1 = rng.int(4, 6), b1 = rng.int(4, 5);
        const a2 = rng.int(3, 5), b2 = rng.int(3, 5);
        const v1 = a1 * b1, v2 = a2 * b2;
        if (v1 <= v2) return null;
        const diff = v1 - v2;
        return {
          fp: 'u21_6_v4_2bc_' + a1 + 'x' + b1 + '_' + a2 + 'x' + b2,
          lessonId: (ctx && ctx.lessonId) || '2-1-u6-l7',
          prompt: H.withJosa(names[0], '은/는') + ' 사탕을 <b>' + a1 + '개씩 ' + b1 + '봉지</b>, ' + H.withJosa(names[1], '은/는') + ' <b>' + a2 + '개씩 ' + b2 + '봉지</b> 가지고 있습니다. ' + names[0] + '의 사탕은 ' + names[1] + '보다 몇 개 더 많은가요?',
          visual: {
            type: 'composite-pair',
            layout: 'row',
            items: [
              { label: names[0] + ' (' + a1 + '개씩 ' + b1 + '봉지)', visual: { type: 'mul-array', groups: b1, perGroup: a1, kind: 'candy' } },
              { label: names[1] + ' (' + a2 + '개씩 ' + b2 + '봉지)', visual: { type: 'mul-array', groups: b2, perGroup: a2, kind: 'candy' } }
            ]
          },
          inputType: 'keypad',
          answerUnit: '개',
          answer: String(diff),
          answerDisplay: diff + '개 (' + v1 + ' − ' + v2 + ')',
          hints: [
            names[0] + ': ' + a1 + ' × ' + b1 + ' = ' + v1 + '개, ' + names[1] + ': ' + a2 + ' × ' + b2 + ' = ' + v2 + '개예요.',
            v1 + ' − ' + v2 + ' = ' + diff + '개 더 많아요.'
          ],
          explanation: names[0] + ' ' + v1 + '개 − ' + names[1] + ' ' + v2 + '개 = ' + diff + '개 더 많습니다.',
          parentTip: '두 사람의 묶음을 각각 곱셈으로 구한 뒤 차이를 구하는 3단계 종합 문제입니다.'
        };
      }
    }
  ]);
})(window);
