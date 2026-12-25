/* =========================================================
   grades/g1/variants/1-1-u4-lv12.js · 1학년 1학기 4단원 [비교하기] 변형·징검다리·PDF전용 Lv.1~2 (14종)
   - 공용 4종(Lv.2 개념 징검다리: 길이 기준 전환 · 무게 기준 전환 · 옮겨 붓기 · 점토 변형)
   - PDF전용(paperOnly) 10종(Lv.1 6 + Lv.2 4, 전원 동일 family 모바일 폴백 100% + scoringCriteria)
   - paper-match 전원 layoutWidth: 'half' 준수
   - 선행 금지: 수치 측정 단위(cm, m, kg, g, L, mL), 10 이상 수, 부등호(>, <), 수직선, 들이 금지
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  const H = MathBank.helpers;
  const ko = MathBank.ko;

  MathBank.helpers.registerVariants('1-1-u4', [
    /* ==================== Lv.2 개념 징검다리 공용 변형 (4종) ==================== */
    {
      id: 'u11_4_v2_len_reverse_say',
      lessonIds: ['1-1-u4-l1'],
      level: 2,
      family: 'f_len_reverse',
      patternType: 'repr-switch',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const pairs = [
          { a: '빨간색 색테이프', b: '파란색 색테이프' },
          { a: '연필', b: '지우개' },
          { a: '긴 우산', b: '접는 우산' },
          { a: '줄넘기', b: '크레파스' }
        ];
        const p = rng.pick(pairs);
        const givenLong = rng.bool();
        const ans = givenLong ? '더 짧습니다' : '더 깁니다';
        return {
          fp: 'u11_4_v2_lrev_' + p.a.slice(0, 3) + '_' + (givenLong ? 'L' : 'S'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u4-l1',
          sourceTag: '★개념 징검다리 · 기준 바꾸어 말하기',
          prompt: '<b>' + ko.w(p.a, '은/는') + ' ' + p.b + '보다 ' + (givenLong ? '더 깁니다' : '더 짧습니다') + '.</b><br>기준을 바꾸어 말할 때 빈칸에 알맞은 말은?<br><b>' + ko.w(p.b, '은/는') + ' ' + p.a + '보다 ( &nbsp;&nbsp;&nbsp;&nbsp; ).</b>',
          visual: {
            type: 'clue-box',
            title: '기준 바꾸어 비교하기',
            clues: [ko.w(p.a, '은/는') + ' ' + p.b + '보다 <b>' + (givenLong ? '더 길다' : '더 짧다') + '</b>']
          },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, ans, [givenLong ? '더 깁니다' : '더 짧습니다', '길이가 같습니다', '알 수 없습니다']),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '앞에 나오는 기준 물건이 ' + p.a + '에서 ' + ko.w(p.b, '으로/로') + ' 바뀌었어요.',
            '기준을 바꾸면 ‘더 길다’와 ‘더 짧다’도 서로 반대로 바뀌어요!'
          ],
          explanation: ko.w(p.a, '이/가') + ' ' + p.b + '보다 ' + (givenLong ? '길므로 ' : '짧으므로 ') + ko.w(p.b, '은/는') + ' ' + p.a + '보다 ' + ans + '.',
          parentTip: '익힘 57쪽 4번 원형입니다. 두 물건의 순서를 바꾸면 비교하는 말도 반대가 됨을 확인해 주세요.'
        };
      }
    },
    {
      id: 'u11_4_v2_weight_reverse_say',
      lessonIds: ['1-1-u4-l2'],
      level: 2,
      family: 'f_wt_reverse',
      patternType: 'repr-switch',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const pairs = [
          { a: '축구공', b: '딱풀' },
          { a: '야구공', b: '탁구공' },
          { a: '책가방', b: '필통' },
          { a: '지우개', b: '딱지' }
        ];
        const p = rng.pick(pairs);
        const givenHeavy = rng.bool();
        const ans = givenHeavy ? '더 가볍습니다' : '더 무겁습니다';
        return {
          fp: 'u11_4_v2_wrev_' + p.a.slice(0, 3) + '_' + (givenHeavy ? 'H' : 'L'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u4-l2',
          sourceTag: '★개념 징검다리 · 무게 기준 전환',
          prompt: '<b>' + ko.w(p.a, '은/는') + ' ' + p.b + '보다 ' + (givenHeavy ? '더 무겁습니다' : '더 가볍습니다') + '.</b><br>기준을 바꾸어 말할 때 빈칸에 알맞은 말은?<br><b>' + ko.w(p.b, '은/는') + ' ' + p.a + '보다 ( &nbsp;&nbsp;&nbsp;&nbsp; ).</b>',
          visual: {
            type: 'clue-box',
            title: '무게 기준 바꾸기',
            clues: [ko.w(p.a, '은/는') + ' ' + p.b + '보다 <b>' + (givenHeavy ? '더 무겁다' : '더 가볍다') + '</b>']
          },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, ans, [givenHeavy ? '더 무겁습니다' : '더 가볍습니다', '무게가 같습니다', '알 수 없습니다']),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '기준 물건이 ' + p.a + '에서 ' + ko.w(p.b, '으로/로') + ' 바뀌었어요.',
            '무게 비교 말도 ‘더 무겁다’와 ‘더 가볍다’가 반대로 바뀌어요!'
          ],
          explanation: ko.w(p.a, '이/가') + ' ' + p.b + '보다 ' + (givenHeavy ? '무거우므로 ' : '가벼우므로 ') + ko.w(p.b, '은/는') + ' ' + p.a + '보다 ' + ans + '.',
          parentTip: '교과서 95쪽 무게 비교 놀이 원형입니다. 기준을 바꿔 말하는 연습이 간접 비교의 디딤돌이 됩니다.'
        };
      }
    },
    {
      id: 'u11_4_v2_cap_pour_direct',
      lessonIds: ['1-1-u4-l4'],
      level: 2,
      family: 'f_cap_pour',
      patternType: 'repr-switch',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const isOverflow = rng.bool();
        const askMore = rng.bool();
        const moreLabel = isOverflow ? '가' : '나';
        const lessLabel = isOverflow ? '나' : '가';
        const ans = askMore ? moreLabel : lessLabel;
        const word = askMore ? '더 많이' : '더 적게';
        return {
          fp: 'u11_4_v2_pour_' + (isOverflow ? 'ov' : 'rm') + '_' + (askMore ? 'M' : 'L'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u4-l4',
          sourceTag: '★개념 징검다리 · 물 옮겨 붓기',
          prompt: '가 그릇에 물을 가득 채워 나 그릇에 모두 부었더니 ' + (isOverflow ? '<b>물이 넘쳤습니다</b>' : '<b>나 그릇에 빈 공간이 남았습니다</b>') + '. 물을 <b>' + word + '</b> 담을 수 있는 그릇은 어느 것인가요?',
          visual: {
            type: 'pour-transfer-scene',
            fromLabel: '가',
            toLabel: '나',
            result: isOverflow ? 'overflow' : 'room',
            caption: isOverflow ? '가에서 나로 부었더니 물이 넘쳤어요.' : '가에서 나로 부었더니 빈 공간이 남았어요.'
          },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, ans, [ans === '가' ? '나' : '가', '담을 수 있는 양이 같다', '알 수 없다']),
          answer: ans,
          answerDisplay: ans,
          hints: [
            isOverflow
              ? '물이 넘쳤다는 것은 처음 그릇(가)의 물이 나 그릇보다 많다는 뜻이에요.'
              : '빈 공간이 남았다는 것은 나 그릇에 물을 더 넣을 수 있다는 뜻이에요.',
            '따라서 물을 ' + word + ' 담을 수 있는 그릇은 ' + ko.w(ans, '이에요/예요') + '!'
          ],
          explanation: isOverflow
            ? ('가 그릇의 물이 나 그릇에서 넘쳤으므로 가가 더 많이, 나가 더 적게 담을 수 있습니다. 정답은 ' + ans + '입니다.')
            : ('가 그릇의 물을 다 부어도 나 그릇에 공간이 남으므로 나가 더 많이, 가가 더 적게 담을 수 있습니다. 정답은 ' + ans + '입니다.'),
          parentTip: '교과서 98쪽 원리입니다. 물을 직접 옮겨 부었을 때 넘침/여유의 뜻을 먼저 이해해야 수면 높이 역비교로 이어집니다.'
        };
      }
    },
    {
      id: 'u11_4_v2_mix_clay_shape',
      lessonIds: ['1-1-u4-l5'],
      level: 2,
      family: 'f_mix_clay',
      patternType: 'repr-switch',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const cases = [
          {
            fp: 'long',
            action: '길쭉한 뱀 모양으로 길게 늘였습니다',
            prop: '길이',
            ans: '길이가 더 길어졌습니다',
            wrongs: ['길이가 더 짧아졌습니다', '길이가 전혀 변하지 않았습니다', '넓이가 가장 좁아졌습니다'],
            exp: '점토를 길게 늘이면 처음보다 길이가 더 길어집니다.'
          },
          {
            fp: 'flat',
            action: '손바닥으로 납작하게 넓게 폈습니다',
            prop: '넓이',
            ans: '넓이가 더 넓어졌습니다',
            wrongs: ['넓이가 더 좁아졌습니다', '넓이가 전혀 변하지 않았습니다', '길이가 가장 짧아졌습니다'],
            exp: '점토를 납작하게 펴면 바닥에 닿는 넓이가 처음보다 더 넓어집니다.'
          }
        ];
        const sc = rng.pick(cases);
        const name = H.pickName(rng);
        return {
          fp: 'u11_4_v2_clay_' + sc.fp,
          lessonId: (ctx && ctx.lessonId) || '1-1-u4-l5',
          sourceTag: '교과서 102쪽 원형 · 점토 모양 비교',
          prompt: H.withJosa(name, '이/가') + ' 동그란 점토를 <b>' + sc.action + '</b>. 처음 점토와 비교해 알맞게 말한 것은?',
          visual: {
            type: 'clue-box',
            title: '점토 만들어 비교하기',
            clues: ['처음: 동그란 점토 1덩이', '나중: ' + sc.action]
          },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, sc.ans, sc.wrongs),
          answer: sc.ans,
          answerDisplay: sc.ans,
          hints: [
            '점토의 모양을 바꾸면 ' + ko.w(sc.prop, '이/가') + ' 어떻게 달라지는지 떠올려 보세요.',
            '알맞은 말은 ‘' + sc.ans + '’예요!'
          ],
          explanation: sc.exp,
          parentTip: '교과서 102쪽 ‘만들어 비교해 볼까요’ 활동입니다. 모양에 따라 길이와 넓이가 달라짐을 확인해 주세요.'
        };
      }
    },

    /* ==================== Lv.1 PDF전용 (paperOnly, 6종) ==================== */
    {
      id: 'u11_4_p1_color_longer',
      lessonIds: ['1-1-u4-l1'],
      level: 1,
      family: 'f_len_two',
      paperOnly: true,
      patternType: 'repr-switch',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const askLong = rng.bool();
        const a = rng.int(3, 5);
        const b = rng.int(a + 2, 8);
        const swap = rng.bool();
        const l1 = swap ? b : a;
        const l2 = swap ? a : b;
        const ans = askLong ? (l1 > l2 ? '㉠' : '㉡') : (l1 < l2 ? '㉠' : '㉡');
        const word = askLong ? '더 긴' : '더 짧은';
        return {
          fp: 'u11_4_p1_cl_' + l1 + '_' + l2 + '_' + (askLong ? 'L' : 'S'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u4-l1',
          paperOnly: true,
          sourceTag: '익힘 56쪽 원형 · PDF 색칠하기',
          prompt: '두 막대 중에서 <b>' + word + '</b> 막대에 색칠해 보세요.',
          visual: {
            type: 'length-bars',
            align: 'left',
            items: [
              { label: '㉠', len: l1, kind: 'bar', color: '#E2E8F0' },
              { label: '㉡', len: l2, kind: 'bar', color: '#E2E8F0' }
            ]
          },
          inputType: 'paper-draw',
          drawGuide: '※ ' + word + ' 막대 안을 색연필로 깔끔하게 색칠해 보세요.',
          answer: ans + ' 막대 색칠',
          answerDisplay: ans + ' 막대 색칠',
          hints: ['왼쪽 끝이 맞추어져 있으므로 오른쪽 끝을 비교해 ' + word + ' 막대를 찾아요.'],
          explanation: '왼쪽 끝을 맞추어 비교하면 ' + word + ' 막대는 ' + ans + '입니다.',
          scoringCriteria: ans + ' 막대에 바르게 색칠했으면 정답',
          parentTip: '익힘 56쪽 1번 원형입니다. 색칠하면서 ‘㉠은 ㉡보다 더 길다/짧다’라고 소리 내어 말하게 해 주세요.'
        };
      }
    },
    {
      id: 'u11_4_p1_match_len_word',
      lessonIds: ['1-1-u4-l1'],
      level: 1,
      family: 'f_len_word',
      paperOnly: true,
      patternType: 'repr-switch',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const sets = [
          [
            { left: '줄넘기 줄 (연필보다)', right: '더 길다' },
            { left: '지우개 (연필보다)', right: '더 짧다' },
            { left: '기린의 키 (토끼보다)', right: '더 높다' }
          ],
          [
            { left: '긴 우산 (접는 우산보다)', right: '더 길다' },
            { left: '크레파스 (긴 자보다)', right: '더 짧다' },
            { left: '낮은 의자 (책상보다)', right: '더 낮다' }
          ]
        ];
        const picked = rng.pick(sets);
        const leftList = picked.map(function (p) { return p.left; });
        const rightList = rng.shuffle(picked.map(function (p) { return p.right; }));
        return {
          fp: 'u11_4_p1_mlw_' + leftList[0].slice(0, 3),
          lessonId: (ctx && ctx.lessonId) || '1-1-u4-l1',
          paperOnly: true,
          sourceTag: '익힘 56쪽 원형 · PDF 선 잇기',
          prompt: '두 물건의 길이나 높이를 비교하여 알맞은 말끼리 선으로 이어 보세요.',
          inputType: 'paper-match',
          matchLeft: leftList,
          matchRight: rightList,
          matchGuide: '※ 왼쪽 물건과 어울리는 비교 말을 선으로 이어 보세요.',
          answer: picked.map(function (p) { return p.left + ' — ' + p.right; }).join(' / '),
          answerDisplay: picked.map(function (p) { return p.left + ' — ' + p.right; }).join(' / '),
          hints: ['기준 물건과 비교해 길면 ‘더 길다’, 짧으면 ‘더 짧다’에 이어 보세요.'],
          explanation: picked.map(function (p) { return p.left + ' → ' + p.right; }).join(', ') + '입니다.',
          scoringCriteria: '3쌍을 모두 바르게 선으로 이었으면 정답',
          parentTip: '익힘 56쪽 2번 원형입니다. 선을 이은 뒤 완전한 문장으로 읽어 보게 하세요.'
        };
      }
    },
    {
      id: 'u11_4_p1_match_wt_word',
      lessonIds: ['1-1-u4-l2'],
      level: 1,
      family: 'f_wt_word',
      paperOnly: true,
      patternType: 'repr-switch',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const sets = [
          [
            { left: '야구공 (탁구공보다)', right: '더 무겁다' },
            { left: '깃털 (돌멩이보다)', right: '더 가볍다' },
            { left: '수평인 양팔저울', right: '무게가 같다' }
          ],
          [
            { left: '책가방 (필통보다)', right: '더 무겁다' },
            { left: '풍선 (사과보다)', right: '더 가볍다' },
            { left: '양쪽 높이가 같은 저울', right: '무게가 같다' }
          ]
        ];
        const picked = rng.pick(sets);
        const leftList = picked.map(function (p) { return p.left; });
        const rightList = rng.shuffle(picked.map(function (p) { return p.right; }));
        return {
          fp: 'u11_4_p1_mww_' + leftList[0].slice(0, 3),
          lessonId: (ctx && ctx.lessonId) || '1-1-u4-l2',
          paperOnly: true,
          sourceTag: '익힘 58쪽 원형 · PDF 무게 선 잇기',
          prompt: '상황과 어울리는 무게 비교 말끼리 선으로 이어 보세요.',
          inputType: 'paper-match',
          matchLeft: leftList,
          matchRight: rightList,
          matchGuide: '※ 왼쪽 상황과 알맞은 말을 선으로 이어 보세요.',
          answer: picked.map(function (p) { return p.left + ' — ' + p.right; }).join(' / '),
          answerDisplay: picked.map(function (p) { return p.left + ' — ' + p.right; }).join(' / '),
          hints: ['더 무거운 것은 ‘더 무겁다’, 수평인 저울은 ‘무게가 같다’에 이어요.'],
          explanation: picked.map(function (p) { return p.left + ' → ' + p.right; }).join(', ') + '입니다.',
          scoringCriteria: '3쌍을 모두 바르게 선으로 이었으면 정답',
          parentTip: '익힘 58쪽 2번 원형입니다. 탁구공과 야구공처럼 크기가 비슷해도 무게가 다를 수 있음을 짚어 주세요.'
        };
      }
    },
    {
      id: 'u11_4_p1_draw_wider_mat',
      lessonIds: ['1-1-u4-l3'],
      level: 1,
      family: 'f_area_cnt',
      paperOnly: true,
      patternType: 'repr-switch',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const refW = 2;
        const refH = rng.pick([2, 3]);
        const refArea = refW * refH;
        return {
          fp: 'u11_4_p1_dwm_' + refW + 'x' + refH,
          lessonId: (ctx && ctx.lessonId) || '1-1-u4-l3',
          paperOnly: true,
          sourceTag: '교과서 100쪽 원형 · PDF 더 넓은 방석 그리기',
          prompt: '왼쪽 주어진 방석(' + refArea + '칸)보다 <b>더 넓은 방석</b>을 오른쪽 모눈에 그리고 몇 칸인지 써 보세요.',
          visual: {
            type: 'area-overlap-card',
            mode: 'draw-grid',
            refW: refW,
            refH: refH
          },
          inputType: 'paper-draw',
          needsAnswerBox: true,
          answerUnit: '칸',
          drawGuide: '※ 오른쪽 모눈에 ' + (refArea + 1) + '칸 이상(예: 9칸 이하)으로 방석을 그려 색칠해 보세요.',
          answer: (refArea + 1) + '칸 이상',
          answerDisplay: '예시: ' + (refArea + 2) + '칸 (' + refArea + '칸보다 크면 모두 정답)',
          hints: ['왼쪽 방석은 ' + refArea + '칸이에요. 오른쪽 모눈에 ' + refArea + '칸보다 더 많은 칸을 색칠해 보세요.'],
          explanation: '주어진 방석이 ' + refArea + '칸이므로 ' + (refArea + 1) + '칸 이상으로 그리면 더 넓은 방석이 됩니다.',
          scoringCriteria: '오른쪽 모눈에 ' + refArea + '칸보다 많은 칸을 색칠하고 그 칸 수를 정확히 적었으면 정답',
          parentTip: '교과서 100쪽 4번·익힘 61쪽 3번 원형입니다. 아이가 그린 방석의 칸 수를 함께 세어 확인해 주세요.'
        };
      }
    },
    {
      id: 'u11_4_p1_match_cap_bubble',
      lessonIds: ['1-1-u4-l4'],
      level: 1,
      family: 'f_cap_word',
      paperOnly: true,
      patternType: 'repr-switch',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const pairs = [
          { left: '담을 수 있는 양이 가장 많아요', right: '큰 주전자' },
          { left: '담을 수 있는 양이 가운데예요', right: '보통 물컵' },
          { left: '담을 수 있는 양이 가장 적어요', right: '작은 숟가락' }
        ];
        const leftList = pairs.map(function (p) { return p.left; });
        const rightList = rng.shuffle(pairs.map(function (p) { return p.right; }));
        return {
          fp: 'u11_4_p1_mcb_1',
          lessonId: (ctx && ctx.lessonId) || '1-1-u4-l4',
          paperOnly: true,
          sourceTag: '익힘 62쪽 원형 · PDF 알맞은 그릇 선 잇기',
          prompt: '설명과 어울리는 그릇끼리 선으로 이어 보세요.',
          inputType: 'paper-match',
          matchLeft: leftList,
          matchRight: rightList,
          matchGuide: '※ 왼쪽 설명과 알맞은 그릇을 선으로 이어 보세요.',
          answer: pairs.map(function (p) { return p.left + ' — ' + p.right; }).join(' / '),
          answerDisplay: pairs.map(function (p) { return p.left + ' — ' + p.right; }).join(' / '),
          hints: ['가장 많이 담는 것은 큰 주전자, 가장 적게 담는 것은 작은 숟가락이에요.'],
          explanation: '담을 수 있는 양이 많은 순서대로 큰 주전자 → 보통 물컵 → 작은 숟가락입니다.',
          scoringCriteria: '3쌍을 모두 바르게 선으로 이었으면 정답',
          parentTip: '익힘 62쪽 3번 원형입니다. 세 그릇의 크기 차이를 떠올리며 선으로 이어 보게 하세요.'
        };
      }
    },
    {
      id: 'u11_4_p1_match_4props',
      lessonIds: ['1-1-u4-l5'],
      level: 1,
      family: 'f_mix_prop',
      paperOnly: true,
      patternType: 'repr-switch',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const pairs = [
          { left: '길이 비교', right: '더 길다 / 더 짧다' },
          { left: '무게 비교', right: '더 무겁다 / 더 가볍다' },
          { left: '넓이 비교', right: '더 넓다 / 더 좁다' },
          { left: '담을 수 있는 양 비교', right: '더 많다 / 더 적다' }
        ];
        const leftList = pairs.map(function (p) { return p.left; });
        const rightList = rng.shuffle(pairs.map(function (p) { return p.right; }));
        return {
          fp: 'u11_4_p1_m4p_1',
          lessonId: (ctx && ctx.lessonId) || '1-1-u4-l5',
          paperOnly: true,
          sourceTag: '단원 핵심 정리 · PDF 4가지 비교 선 잇기',
          prompt: '비교하는 대상과 알맞은 비교 말끼리 선으로 이어 보세요.',
          inputType: 'paper-match',
          matchLeft: leftList,
          matchRight: rightList,
          matchGuide: '※ 4가지 비교와 알맞은 말을 선으로 이어 보세요.',
          answer: pairs.map(function (p) { return p.left + ' — ' + p.right; }).join(' / '),
          answerDisplay: pairs.map(function (p) { return p.left + ' — ' + p.right; }).join(' / '),
          hints: ['길이(길다/짧다), 무게(무겁다/가볍다), 넓이(넓다/좁다), 담을 수 있는 양(많다/적다)을 짝지어 보세요.'],
          explanation: '4가지 비교 성질마다 알맞은 비교 말이 정해져 있습니다.',
          scoringCriteria: '4쌍을 모두 바르게 선으로 이었으면 정답',
          parentTip: '4단원 전체 핵심 어휘를 한눈에 정리하는 선 잇기 활동입니다.'
        };
      }
    },

    /* ==================== Lv.2 PDF전용 (paperOnly, 4종) ==================== */
    {
      id: 'u11_4_p2_draw_longer_line',
      lessonIds: ['1-1-u4-l1'],
      level: 2,
      family: 'f_len_cells',
      paperOnly: true,
      patternType: 'repr-switch',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const askLong = rng.bool();
        const refLen = askLong ? rng.int(4, 5) : rng.int(6, 7);
        const word = askLong ? '더 길게' : '더 짧게';
        return {
          fp: 'u11_4_p2_dll_' + refLen + '_' + (askLong ? 'L' : 'S'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u4-l1',
          paperOnly: true,
          sourceTag: '교과서 100쪽 원형 · PDF 기준보다 선 긋기',
          prompt: '파란 점에서 시작하여 주어진 연필보다 <b>' + word + '</b> 선을 긋고, 길이를 비교해 말해 보세요.',
          visual: {
            type: 'compare-align-scene',
            mode: 'draw-guide',
            refLen: refLen,
            refLabel: '주어진 연필',
            drawLabel: '연필보다 ' + word + ' 선 긋기'
          },
          inputType: 'paper-draw',
          drawGuide: '※ 왼쪽 점선(시작선)의 파란 점에서 출발하여 연필 끝보다 ' + (askLong ? '오른쪽으로 더 나가게' : '왼쪽에서 먼저 멈추게') + ' 그어 보세요.',
          answer: '연필보다 ' + word + ' 선 긋기',
          answerDisplay: '시작점을 맞추고 연필 끝보다 ' + (askLong ? '더 길게' : '더 짧게') + ' 그은 선',
          hints: ['왼쪽 점선에 시작점을 꼭 맞춘 뒤 연필의 오른쪽 끝을 보며 선을 그어요.'],
          explanation: '시작선을 맞춘 뒤 연필 끝보다 ' + (askLong ? '더 길게' : '더 짧게') + ' 그으면 됩니다.',
          scoringCriteria: '파란 시작점에서 출발해 연필보다 실제로 ' + word + ' 곧은 선을 그었으면 정답',
          parentTip: '교과서 100쪽 1번 원형입니다. 시작점을 맞추는 습관과 함께 “내가 그린 선은 연필보다 더 길어/짧아”라고 말하게 해 주세요.'
        };
      }
    },
    {
      id: 'u11_4_p2_circle_heavier_all',
      lessonIds: ['1-1-u4-l2'],
      level: 2,
      family: 'f_wt_scale',
      paperOnly: true,
      patternType: 'repr-switch',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const cases = [
          {
            fp: 'pencil',
            ref: '연필 1자루',
            items: ['책가방', '깃털', '수박', '지우개 조각'],
            ans: '책가방, 수박',
            clue: '연필보다 더 무거운 물건에 모두 ○표 하세요.'
          },
          {
            fp: 'apple',
            ref: '사과 1개',
            items: ['의자', '사탕 1개', '볼링공', '종이 한 장'],
            ans: '의자, 볼링공',
            clue: '사과보다 더 무거운 물건에 모두 ○표 하세요.'
          }
        ];
        const sc = rng.pick(cases);
        return {
          fp: 'u11_4_p2_cha_' + sc.fp,
          lessonId: (ctx && ctx.lessonId) || '1-1-u4-l2',
          paperOnly: true,
          sourceTag: '익힘 59쪽 원형 · PDF 기준보다 무거운 것 모두 찾기',
          prompt: '<b>' + sc.ref + '</b>보다 더 무거운 물건을 아래에서 모두 찾아 ○표 해 보세요.<br>[ ' + sc.items.join(' &nbsp;·&nbsp; ') + ' ]',
          visual: {
            type: 'clue-box',
            title: '기준 물건: ' + sc.ref,
            clues: [sc.clue]
          },
          inputType: 'paper-draw',
          drawGuide: '※ ' + sc.ref + '보다 무거운 물건 이름에 모두 동그라미(○)를 해 보세요.',
          answer: sc.ans,
          answerDisplay: sc.ans,
          hints: ['손으로 들었을 때 ' + sc.ref + '보다 묵직한 물건을 모두 골라 보세요.'],
          explanation: sc.ref + '보다 더 무거운 물건은 ' + sc.ans + '입니다.',
          scoringCriteria: sc.ans + '에만 정확히 ○표 했으면 정답',
          parentTip: '익힘 59쪽 4번 원형입니다. 기준 물건 하나와 여러 물건을 차례로 떠올려 비교해 보세요.'
        };
      }
    },
    {
      id: 'u11_4_p2_match_area_places',
      lessonIds: ['1-1-u4-l3'],
      level: 2,
      family: 'f_area_word',
      paperOnly: true,
      patternType: 'repr-switch',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const pairs = [
          { left: '운동장', right: '가장 넓은 곳' },
          { left: '교실 바닥', right: '가운데 넓이' },
          { left: '내 책상 위', right: '가장 좁은 곳' }
        ];
        const leftList = pairs.map(function (p) { return p.left; });
        const rightList = rng.shuffle(pairs.map(function (p) { return p.right; }));
        return {
          fp: 'u11_4_p2_map_1',
          lessonId: (ctx && ctx.lessonId) || '1-1-u4-l3',
          paperOnly: true,
          sourceTag: '익힘 60쪽 원형 · PDF 장소 넓이 선 잇기',
          prompt: '세 곳의 넓이를 비교하여 알맞은 말끼리 선으로 이어 보세요.',
          inputType: 'paper-match',
          matchLeft: leftList,
          matchRight: rightList,
          matchGuide: '※ 넓이가 넓은 순서대로 생각해 선으로 이어 보세요.',
          answer: pairs.map(function (p) { return p.left + ' — ' + p.right; }).join(' / '),
          answerDisplay: pairs.map(function (p) { return p.left + ' — ' + p.right; }).join(' / '),
          hints: ['운동장 → 교실 바닥 → 내 책상 위 순서로 넓어요.'],
          explanation: '가장 넓은 곳은 운동장, 가장 좁은 곳은 내 책상 위입니다.',
          scoringCriteria: '3쌍을 모두 바르게 선으로 이었으면 정답',
          parentTip: '익힘 60쪽 2번(축구장·농구장·수영장) 원형입니다. 생활 속 장소의 넓이를 비교해 보세요.'
        };
      }
    },
    {
      id: 'u11_4_p2_match_cap_siblings',
      lessonIds: ['1-1-u4-l4'],
      level: 2,
      family: 'f_cap_three',
      paperOnly: true,
      patternType: 'repr-switch',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const pairs = [
          { left: '첫째: 가장 많이 담긴 것을 먹을래', right: '가장 많이 담긴 그릇' },
          { left: '둘째: 첫째보다 적게, 막내보다 많이!', right: '중간만큼 담긴 그릇' },
          { left: '막내: 가장 적게 담긴 것을 먹을래', right: '가장 적게 담긴 그릇' }
        ];
        const leftList = pairs.map(function (p) { return p.left; });
        const rightList = rng.shuffle(pairs.map(function (p) { return p.right; }));
        return {
          fp: 'u11_4_p2_mcs_1',
          lessonId: (ctx && ctx.lessonId) || '1-1-u4-l4',
          paperOnly: true,
          sourceTag: '익힘 63쪽 원형 · PDF 알맞은 그릇 찾기',
          prompt: '세 형제의 말을 읽고 알맞은 그릇끼리 선으로 이어 보세요.',
          inputType: 'paper-match',
          matchLeft: leftList,
          matchRight: rightList,
          matchGuide: '※ 세 형제의 말에 맞는 그릇을 선으로 이어 보세요.',
          answer: '첫째 — 가장 많이 담긴 그릇 / 둘째 — 중간만큼 담긴 그릇 / 막내 — 가장 적게 담긴 그릇',
          answerDisplay: '첫째(가장 많음) · 둘째(중간) · 막내(가장 적음)',
          hints: ['첫째는 가장 많은 것, 막내는 가장 적은 것, 둘째는 가운데 그릇이에요.'],
          explanation: '담긴 양이 많은 순서대로 첫째 → 둘째 → 막내 그릇에 연결합니다.',
          scoringCriteria: '세 형제와 그릇 3쌍을 모두 바르게 연결했으면 정답',
          parentTip: '익힘 63쪽 5번 원형입니다. 여러 조건을 읽고 알맞은 양의 그릇을 짝지어 보세요.'
        };
      }
    }
  ]);
})(window);
