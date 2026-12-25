/* =========================================================
   grades/g1/variants/1-1-u4-lv34.js · 1학년 1학기 4단원 [비교하기] 변형·인과형 오개념·PDF전용 Lv.3~4 (18종)
   - Lv.3 공용 9종(인과형 오개념 6 + 응용 3) + Lv.3 PDF전용 4종(서술형 4, 모바일 폴백 100% + scoringCriteria)
   - Lv.4 차시별 심화 5종 (전원 고유 family, l1~l5 각 1종 보강 → 전 차시 Lv.4 최소 2종 달성)
   - 선행 금지: 수치 측정 단위(cm, m, kg, g, L, mL), 10 이상 수, 부등호(>, <), 수직선, 들이 금지
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  const H = MathBank.helpers;
  const ko = MathBank.ko;

  MathBank.helpers.registerVariants('1-1-u4', [
    /* ==================== Lv.3 인과형 오개념 & 응용 공용 (9종) ==================== */
    {
      id: 'u11_4_v3_misc_len_no_align_why',
      lessonIds: ['1-1-u4-l1'],
      level: 3,
      family: 'f_len_unalign',
      misconception: true,
      misconceptionCode: 'LEN_NO_ALIGN_WHY',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const lenA = rng.int(7, 8);
        const lenB = lenA - 2;
        const ans = '왼쪽 끝을 맞추지 않고 오른쪽 끝만 보아서';
        return {
          fp: 'u11_4_v3_lnaw_' + lenA + '_' + lenB,
          lessonId: (ctx && ctx.lessonId) || '1-1-u4-l1',
          sourceTag: '★인과형 오개념 · 끝 맞추기 까닭',
          prompt: H.withJosa(name, '이/가') + ' 두 막대의 오른쪽 끝만 보고 <b>나</b>가 더 길다고 잘못 말했습니다. 틀린 까닭으로 알맞은 것은?',
          visual: {
            type: 'compare-align-scene',
            mode: 'stagger',
            showCells: true,
            items: [
              { label: '가', len: lenA, offset: 0, color: '#3B82F6' },
              { label: '나', len: lenB, offset: 4, color: '#F97316' }
            ],
            caption: '작은 네모 1칸의 길이는 같습니다.'
          },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, ans, [
            '나 막대의 색깔이 더 진해서',
            '가 막대가 실제로 더 짧아서',
            '바르게 비교해서 틀린 곳이 없음'
          ]),
          answer: ans,
          answerDisplay: ans + ' (가 ' + lenA + '칸, 나 ' + lenB + '칸)',
          hints: [
            '가와 나의 왼쪽 시작 위치가 서로 어긋나 있어요!',
            '칸 수를 세면 가는 ' + lenA + '칸, 나는 ' + lenB + '칸이에요.'
          ],
          explanation: '왼쪽 끝을 맞추지 않고 오른쪽 끝만 보고 판단해서 틀렸습니다. 칸 수를 세면 가(' + lenA + '칸)가 나(' + lenB + '칸)보다 더 깁니다.',
          parentTip: '길이를 비교할 때 한쪽 끝을 맞추어야 하는 까닭을 스스로 설명하게 해 주세요.'
        };
      }
    },
    {
      id: 'u11_4_v3_misc_rope_curve_why',
      lessonIds: ['1-1-u4-l1'],
      level: 3,
      family: 'f_len_curve',
      misconception: true,
      misconceptionCode: 'LEN_ROPE_CURVE_WHY',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const ans = '구부러진 끈 나를 똑바로 펴면 가보다 더 길어지므로';
        return {
          fp: 'u11_4_v3_rcw_1',
          lessonId: (ctx && ctx.lessonId) || '1-1-u4-l1',
          sourceTag: '★인과형 오개념 · 구부러진 끈 착시',
          prompt: H.withJosa(name, '은/는') + ' 양쪽 끝 위치가 같으므로 가(곧은 막대)와 나(구부러진 끈)의 길이가 같다고 잘못 말했습니다. 틀린 까닭은?',
          visual: {
            type: 'compare-align-scene',
            mode: 'curve-vs-straight',
            labelA: '가',
            labelB: '나',
            caption: '왼쪽과 오른쪽 끝 위치가 같습니다.'
          },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, ans, [
            '곧은 막대 가가 항상 더 길기 때문',
            '양쪽 끝 위치가 같으면 길이도 항상 같음',
            '끈은 길이를 비교할 수 없기 때문'
          ]),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '나는 구불구불 구부러져 있어요.',
            '구부러진 끈을 양쪽으로 잡아당겨 똑바로 펴면 어떻게 될지 떠올려 보세요!'
          ],
          explanation: '양 끝 위치가 같아도 구부러진 끈 나를 똑바로 펴면 가보다 더 길어지므로 길이가 같지 않습니다.',
          parentTip: '실제 끈을 구부렸다 펴 보며 “똑바로 펴서 비교해야 한다”는 원리를 체험해 보세요.'
        };
      }
    },
    {
      id: 'u11_4_v3_misc_weight_count_why',
      lessonIds: ['1-1-u4-l2'],
      level: 3,
      family: 'f_wt_count_err',
      misconception: true,
      misconceptionCode: 'WEIGHT_COUNT_ILLUSION_WHY',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const cnt = rng.int(3, 5);
        const pair = rng.pick([
          { big: { kind: 'apple', name: '사과' }, small: { kind: 'strawberry', name: '딸기' } },
          { big: { kind: 'carrot', name: '당근' }, small: { kind: 'candy', name: '사탕' } },
          { big: { kind: 'ball', name: '공' }, small: { kind: 'cookie', name: '과자' } }
        ]);
        const ans = '개수가 많아도 저울이 아래로 내려간 ' + pair.big.name + ' 쪽이 더 무거워서';
        return {
          fp: 'u11_4_v3_wcw_' + pair.big.kind + '_' + cnt,
          lessonId: (ctx && ctx.lessonId) || '1-1-u4-l2',
          sourceTag: '★인과형 오개념 · 개수 착시 진단',
          prompt: H.withJosa(name, '이/가') + ' 그림을 보고 개수가 많은 ' + pair.small.name + ' ' + cnt + '개 쪽이 더 무겁다고 잘못 말했습니다. 틀린 까닭은?',
          visual: {
            type: 'balance-scale',
            tilt: 'left',
            left: { kind: pair.big.kind, count: 1 },
            right: { kind: pair.small.kind, count: cnt }
          },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, ans, [
            '개수가 많으면 무조건 더 무겁기 때문',
            '양팔저울은 위로 올라간 쪽이 더 무겁기 때문',
            '물건의 종류가 달라서 비교할 수 없음'
          ]),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '양팔저울에서 어느 쪽 접시가 아래로 내려갔는지 보세요.',
            '개수가 많아도 저울이 내려간 ' + pair.big.name + ' 1개 쪽이 더 무거워요!'
          ],
          explanation: '개수가 많아도 양팔저울이 아래로 내려간 ' + pair.big.name + ' 1개 쪽이 더 무겁습니다.',
          parentTip: '‘개수가 많으면 무겁다’는 착각을 양팔저울 기울기 원리로 교정하는 인과형 문항입니다.'
        };
      }
    },
    {
      id: 'u11_4_v3_area_same_diff_shape',
      lessonIds: ['1-1-u4-l3'],
      level: 3,
      family: 'f_area_same',
      patternType: 'composite-interpret',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const scenarios = [
          {
            fp: 'c6',
            cnt: 6,
            a: { label: '가', cells: [[0,0],[0,1],[0,2],[1,0],[1,1],[1,2]], cnt: 6 },
            b: { label: '나', cells: [[0,0],[0,1],[1,1],[1,2],[2,1],[2,2]], cnt: 6 },
            c: { label: '다', cells: [[0,0],[0,1],[1,0],[1,1],[2,0]], cnt: 5 },
            ans: '가와 나'
          },
          {
            fp: 'c5',
            cnt: 5,
            a: { label: '가', cells: [[0,0],[0,1],[0,2],[1,0],[2,0]], cnt: 5 },
            b: { label: '나', cells: [[0,0],[0,1],[1,0],[1,1],[1,2],[2,1]], cnt: 6 },
            c: { label: '다', cells: [[0,1],[1,0],[1,1],[1,2],[2,1]], cnt: 5 },
            ans: '가와 다'
          }
        ];
        const sc = rng.pick(scenarios);
        return {
          fp: 'u11_4_v3_asds_' + sc.fp,
          lessonId: (ctx && ctx.lessonId) || '1-1-u4-l3',
          sourceTag: '★응용 · 모양은 달라도 넓이가 같은 도형',
          prompt: '세 도형의 작은 네모 칸 수를 세어 보았을 때, <b>넓이가 서로 같은 두 도형</b>을 고르세요.',
          visual: {
            type: 'area-grid',
            showGrid: true,
            items: [sc.a, sc.b, sc.c]
          },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, sc.ans, ['가와 나', '가와 다', '나와 다', '모두 다르다'].filter(function (x) { return x !== sc.ans; })),
          answer: sc.ans,
          answerDisplay: sc.ans + ' (각 ' + sc.cnt + '칸)',
          hints: [
            '모양이 달라도 작은 네모 칸 수가 같으면 넓이가 같아요!',
            '가 ' + sc.a.cnt + '칸, 나 ' + sc.b.cnt + '칸, 다 ' + sc.c.cnt + '칸이에요.'
          ],
          explanation: '가 ' + sc.a.cnt + '칸, 나 ' + sc.b.cnt + '칸, 다 ' + sc.c.cnt + '칸이므로 넓이가 서로 같은 두 도형은 ' + sc.ans + '입니다.',
          parentTip: '모양이 전혀 달라도 단위 칸 수가 같으면 넓이가 같다는 ‘넓이 보존’ 개념을 다져 주세요.'
        };
      }
    },
    {
      id: 'u11_4_v3_misc_area_thin_why',
      lessonIds: ['1-1-u4-l3'],
      level: 3,
      family: 'f_area_thin_err',
      misconception: true,
      misconceptionCode: 'AREA_LONG_THIN_WHY',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const scenarios = [
          { a: { w: 5, h: 1, area: 5 }, b: { w: 3, h: 2, area: 6 } },
          { a: { w: 6, h: 1, area: 6 }, b: { w: 4, h: 2, area: 8 } },
          { a: { w: 7, h: 1, area: 7 }, b: { w: 3, h: 3, area: 9 } }
        ];
        const sc = rng.pick(scenarios);
        const ans = '가로 길이만 보았을 뿐, 칸 수는 나(' + sc.b.area + '칸)가 가(' + sc.a.area + '칸)보다 많아서';
        return {
          fp: 'u11_4_v3_atw_' + sc.a.area + '_' + sc.b.area,
          lessonId: (ctx && ctx.lessonId) || '1-1-u4-l3',
          sourceTag: '★인과형 오개념 · 길쭉함 넓이 착시',
          prompt: H.withJosa(name, '이/가') + ' 가로로 길쭉한 가가 나보다 더 넓다고 잘못 말했습니다. 틀린 까닭으로 알맞은 것은?',
          visual: {
            type: 'area-grid',
            showGrid: true,
            items: [
              { label: '가', w: sc.a.w, h: sc.a.h, color: '#3B82F6' },
              { label: '나', w: sc.b.w, h: sc.b.h, color: '#F97316' }
            ]
          },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, ans, [
            '길쭉한 도형이 항상 더 넓기 때문',
            '가와 나의 칸 수가 서로 같아서',
            '도형은 칸 수로 넓이를 비교할 수 없어서'
          ]),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '길이와 넓이는 달라요! 작은 네모 칸 수를 각각 세어 보세요.',
            '가는 ' + sc.a.area + '칸, 나는 ' + sc.b.area + '칸이므로 나가 더 넓어요.'
          ],
          explanation: '가로 길이만 보고 판단해 틀렸습니다. 칸 수를 세면 나(' + sc.b.area + '칸)가 가(' + sc.a.area + '칸)보다 더 넓습니다.',
          parentTip: '길쭉한 모양이 더 넓어 보이는 착시를 칸 수 세기 원리로 교정하는 문항입니다.'
        };
      }
    },
    {
      id: 'u11_4_v3_cap_filled_vs_max',
      lessonIds: ['1-1-u4-l4'],
      level: 3,
      family: 'f_cap_vs_max',
      patternType: 'composite-interpret',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const askCurrent = rng.bool();
        const ans = askCurrent ? '가' : '나';
        return {
          fp: 'u11_4_v3_fvm_' + (askCurrent ? 'cur' : 'max'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u4-l4',
          sourceTag: '★응용 · 담긴 양 vs 담을 수 있는 양',
          prompt: '작은 컵 가에는 물이 가득 들어 있고, 큰 컵 나에는 바닥에만 물이 조금 들어 있습니다. <b>' + (askCurrent ? '지금 들어 있는 물의 양' : '가득 채웠을 때 담을 수 있는 양') + '</b>이 더 많은 컵은?',
          visual: {
            type: 'capacity-cups',
            items: [
              { label: '가', w: 1, h: 3, fill: 0.92, kind: 'cup', color: '#38BDF8' },
              { label: '나', w: 4, h: 5, fill: 0.16, kind: 'cup', color: '#38BDF8' }
            ]
          },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, ans, [ans === '가' ? '나' : '가', '가와 나가 같다', '알 수 없다']),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '‘지금 들어 있는 물의 양’과 ‘가득 담을 수 있는 양(그릇 크기)’은 서로 달라요!',
            askCurrent ? '작은 컵 가에는 물이 가득 차 있고 큰 컵 나에는 바닥에만 조금 있어요.' : '가득 채울 수 있는 양은 그릇 크기가 큰 나 쪽이 훨씬 많아요.'
          ],
          explanation: askCurrent
            ? '지금 들어 있는 물의 양은 가득 찬 가가 바닥에만 조금 담긴 나보다 더 많습니다.'
            : '가득 채웠을 때 담을 수 있는 양은 그릇이 훨씬 큰 나가 더 많습니다.',
          parentTip: '‘담긴 양’과 ‘담을 수 있는 양’을 구분해 읽는 4차시 핵심 문해력 문항입니다.'
        };
      }
    },
    {
      id: 'u11_4_v3_misc_tall_cup_why',
      lessonIds: ['1-1-u4-l4'],
      level: 3,
      family: 'f_cap_tall_err',
      misconception: true,
      misconceptionCode: 'CAP_TALL_NARROW_WHY',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const cups = rng.int(3, 5);
        const ans = '좁은 컵이라 물 높이만 높을 뿐, 부은 물은 똑같이 ' + cups + '컵이어서';
        return {
          fp: 'u11_4_v3_tcw_' + cups,
          lessonId: (ctx && ctx.lessonId) || '1-1-u4-l4',
          sourceTag: '★인과형 오개념 · 좁은 컵 수면 착시',
          prompt: '똑같은 작은 컵으로 물을 <b>' + cups + '컵씩</b> 좁은 컵 가와 넓은 컵 나에 각각 부었습니다. ' + H.withJosa(name, '은/는') + ' 가의 물이 더 많다고 잘못 말했습니다. 틀린 까닭은?',
          visual: {
            type: 'capacity-cups',
            items: [
              { label: '가', w: 1, h: 5, fill: 0.85, kind: 'cup', color: '#38BDF8' },
              { label: '나', w: 4, h: 3, fill: 0.42, kind: 'cup', color: '#38BDF8' }
            ]
          },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, ans, [
            '물 높이가 높으면 항상 물의 양도 더 많아서',
            '넓은 컵 나에 물이 더 많이 들어가 있어서',
            '컵 모양이 다르면 물의 양이 줄어들어서'
          ]),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '두 컵에 부은 물은 모두 똑같이 ' + cups + '컵씩이에요.',
            '좁은 컵에 부으면 물 높이만 높아 보일 뿐, 물의 양은 똑같아요!'
          ],
          explanation: '좁은 컵이라 수면이 높게 보일 뿐, 두 컵 모두 똑같이 ' + cups + '컵씩 부었으므로 물의 양은 같습니다.',
          parentTip: '그릇 모양이 달라도 부은 양이 같으면 양이 변하지 않는다는 보존 원리를 확인해 주세요.'
        };
      }
    },
    {
      id: 'u11_4_v3_mix_two_props_filter',
      lessonIds: ['1-1-u4-l5'],
      level: 3,
      family: 'f_mix_2prop',
      patternType: 'condition-filter',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const cases = [
          {
            fp: 'p1',
            clues: ['연필보다 <b>더 길어요</b>.', '책가방보다 <b>더 가벼워요</b>.'],
            ans: '긴 빨대',
            wrongs: ['지우개', '무거운 쇠망치', '짧은 크레파스'],
            exp: '연필보다 길고 책가방보다 가벼운 물건은 긴 빨대입니다.'
          },
          {
            fp: 'p2',
            clues: ['손수건보다 <b>더 넓어요</b>.', '운동장보다 <b>더 좁아요</b>.'],
            ans: '소풍 돗자리',
            wrongs: ['지우개', '아주 넓은 공원', '동전'],
            exp: '손수건보다 넓고 운동장보다 좁은 것은 소풍 돗자리입니다.'
          },
          {
            fp: 'p3',
            clues: ['종이컵보다 물을 <b>더 많이</b> 담을 수 있어요.', '큰 욕조보다 물을 <b>더 적게</b> 담을 수 있어요.'],
            ans: '주전자',
            wrongs: ['작은 숟가락', '수영장', '병뚜껑'],
            exp: '종이컵보다 많이, 욕조보다 적게 담을 수 있는 것은 주전자입니다.'
          }
        ];
        const sc = rng.pick(cases);
        return {
          fp: 'u11_4_v3_2pf_' + sc.fp,
          lessonId: (ctx && ctx.lessonId) || '1-1-u4-l5',
          sourceTag: '응용 · 두 가지 조건 교차 찾기',
          prompt: '두 가지 조건에 <b>모두 알맞은</b> 물건을 고르세요.',
          visual: {
            type: 'clue-box',
            title: '알맞은 물건 찾기',
            clues: sc.clues
          },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, sc.ans, sc.wrongs),
          answer: sc.ans,
          answerDisplay: sc.ans,
          hints: [
            '첫 번째 조건과 두 번째 조건을 하나씩 따져 보며 안 맞는 보기를 지워 보세요.',
            '두 조건에 모두 맞는 것은 ‘' + sc.ans + '’이에요!'
          ],
          explanation: sc.exp,
          parentTip: '익힘 59쪽 5번을 확장해 두 가지 비교 조건을 동시에 만족하는 물건을 고르는 연습입니다.'
        };
      }
    },
    {
      id: 'u11_4_v3_misc_vocab_wrong_why',
      lessonIds: ['1-1-u4-l5'],
      level: 3,
      family: 'f_mix_vocab_err',
      misconception: true,
      misconceptionCode: 'COMPARE_VOCAB_MISMATCH_WHY',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const cases = [
          {
            fp: 'wt_area',
            badSent: '“운동장이 교실보다 더 무겁습니다.”',
            ans: '장소의 크기는 무게가 아니라 ‘더 넓습니다’로 비교해야 함',
            wrongs: ['운동장이 교실보다 더 가볍기 때문', '운동장은 길이라서 ‘더 깁니다’로 말해야 함', '바르게 말해서 틀린 곳이 없음'],
            exp: '운동장과 교실의 바닥 크기는 넓이이므로 ‘더 넓습니다’라고 말해야 바릅니다.'
          },
          {
            fp: 'len_cap',
            badSent: '“연필이 지우개보다 담을 수 있는 양이 더 많습니다.”',
            ans: '연필과 지우개는 길이를 비교해 ‘더 깁니다’로 말해야 함',
            wrongs: ['지우개가 연필보다 더 길기 때문', '연필과 지우개는 넓이로만 비교해야 함', '바르게 말해서 틀린 곳이 없음'],
            exp: '연필과 지우개는 물을 담는 그릇이 아니므로 길이를 비교해 ‘더 깁니다’라고 해야 바릅니다.'
          },
          {
            fp: 'cap_len',
            badSent: '“큰 양동이는 작은 컵보다 더 깁니다.”',
            ans: '물을 담는 그릇의 양은 ‘담을 수 있는 양이 더 많습니다’로 말해야 함',
            wrongs: ['작은 컵이 양동이보다 더 길기 때문', '양동이는 무게가 없어서 비교할 수 없음', '바르게 말해서 틀린 곳이 없음'],
            exp: '그릇에 들어가는 물의 양을 비교할 때는 ‘담을 수 있는 양이 더 많습니다’라고 말해야 합니다.'
          }
        ];
        const sc = rng.pick(cases);
        return {
          fp: 'u11_4_v3_mvw_' + sc.fp,
          lessonId: (ctx && ctx.lessonId) || '1-1-u4-l5',
          sourceTag: '★인과형 오개념 · 비교 어휘 오류 진단',
          prompt: H.withJosa(name, '이/가') + ' <b>' + sc.badSent + '</b>라고 잘못 말했습니다. 어색하거나 틀린 까닭으로 알맞은 것은?',
          visual: {
            type: 'formula-card',
            html: '<span>' + sc.badSent + '</span>'
          },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, sc.ans, sc.wrongs),
          answer: sc.ans,
          answerDisplay: sc.ans,
          hints: [
            '비교하는 두 대상이 길이·무게·넓이·담을 수 있는 양 중 무엇을 비교해야 어울리는지 생각해 보세요.',
            '알맞은 까닭은 ‘' + sc.ans + '’이에요.'
          ],
          explanation: sc.exp,
          parentTip: '상황에 맞지 않는 비교 어휘를 바로잡아 주며 4가지 비교 속성의 차이를 분명히 익혀 주세요.'
        };
      }
    },

    /* ==================== Lv.3 PDF전용 서술형 (paperOnly, 4종) ==================== */
    {
      id: 'u11_4_p3_write_align_why',
      lessonIds: ['1-1-u4-l1'],
      level: 3,
      family: 'f_len_unalign',
      paperOnly: true,
      misconception: true,
      misconceptionCode: 'LEN_ALIGN_EXPLAIN',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        return {
          fp: 'u11_4_p3_waw_1',
          lessonId: (ctx && ctx.lessonId) || '1-1-u4-l1',
          paperOnly: true,
          sourceTag: '교과서 원리 · PDF 서술형',
          prompt: '두 연필의 길이를 직접 맞대어 비교할 때 <b>한쪽 끝을 나란히 맞추어야 하는 까닭</b>을 써 보세요.',
          visual: {
            type: 'compare-align-scene',
            mode: 'stagger',
            showCells: false,
            items: [
              { label: '가', len: 7, offset: 0, color: '#3B82F6' },
              { label: '나', len: 5, offset: 4, color: '#F97316' }
            ],
            caption: '왼쪽 끝이 어긋나게 놓여 있어요.'
          },
          inputType: 'paper-write',
          writeLines: 2,
          writeLabel: '한쪽 끝을 맞추어야 하는 까닭',
          answer: '시작 위치가 어긋나면 반대쪽 끝만 보고 어느 것이 더 긴지 정확히 알 수 없기 때문입니다.',
          answerDisplay: '예시: 한쪽 끝을 맞추지 않으면 다른 쪽 끝만 보고 길이를 정확히 비교할 수 없기 때문입니다.',
          hints: ['왼쪽 끝이 어긋나 있으면 짧은 나 막대가 더 길어 보일 수 있어요.'],
          explanation: '한쪽 끝을 똑같이 맞추어야 반대쪽 끝을 보고 어느 것이 더 긴지 정확히 비교할 수 있습니다.',
          scoringCriteria: '“시작 위치가 다르면 끝만 보고 정확히 비교할 수 없다” 취지 포함 시 정답',
          parentTip: '아이가 자기 말로 끝 맞추기의 필요성을 문장으로 써 보게 해 주세요.'
        };
      }
    },
    {
      id: 'u11_4_p3_write_scale_why',
      lessonIds: ['1-1-u4-l2'],
      level: 3,
      family: 'f_wt_scale',
      paperOnly: true,
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        return {
          fp: 'u11_4_p3_wsw_1',
          lessonId: (ctx && ctx.lessonId) || '1-1-u4-l2',
          paperOnly: true,
          sourceTag: '교과서 원리 · PDF 서술형',
          prompt: '양팔저울에 사과 1개와 사탕 4개를 올려놓았더니 사과 쪽이 아래로 내려갔습니다. <b>어느 쪽이 더 무거운지와 그 까닭</b>을 써 보세요.',
          visual: {
            type: 'balance-scale',
            tilt: 'left',
            left: { kind: 'apple', count: 1 },
            right: { kind: 'candy', count: 4 }
          },
          inputType: 'paper-write',
          writeLines: 2,
          writeLabel: '더 무거운 쪽과 까닭',
          answer: '사과 쪽이 더 무겁습니다. 양팔저울은 더 무거운 쪽이 아래로 내려가기 때문입니다.',
          answerDisplay: '예시: 사과 1개 쪽이 더 무겁습니다. 개수가 적어도 저울이 아래로 내려간 쪽이 무겁기 때문입니다.',
          hints: ['양팔저울은 어느 쪽으로 기울어지는지 떠올리며 써 보세요.'],
          explanation: '양팔저울은 더 무거운 쪽이 아래로 내려가므로 사과 1개 쪽이 더 무겁습니다.',
          scoringCriteria: '‘사과 쪽이 더 무겁다’와 ‘저울이 아래로 내려갔기 때문’ 취지 모두 포함 시 정답',
          parentTip: '개수에 속지 않고 저울 기울기를 근거로 설명하는 의사소통 연습입니다.'
        };
      }
    },
    {
      id: 'u11_4_p3_write_pour_why',
      lessonIds: ['1-1-u4-l4'],
      level: 3,
      family: 'f_cap_pour',
      paperOnly: true,
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        return {
          fp: 'u11_4_p3_wpw_1',
          lessonId: (ctx && ctx.lessonId) || '1-1-u4-l4',
          paperOnly: true,
          sourceTag: '교과서 원리 · PDF 서술형',
          prompt: '가 그릇에 물을 가득 채워 나 그릇에 모두 부었더니 물이 넘쳤습니다. <b>어느 그릇에 더 많이 담을 수 있는지와 그 까닭</b>을 써 보세요.',
          visual: {
            type: 'pour-transfer-scene',
            fromLabel: '가',
            toLabel: '나',
            result: 'overflow',
            caption: '가에서 나로 부었더니 물이 넘쳤어요.'
          },
          inputType: 'paper-write',
          writeLines: 2,
          writeLabel: '더 많이 담을 수 있는 그릇과 까닭',
          answer: '가 그릇에 더 많이 담을 수 있습니다. 가의 물을 나에 부었을 때 다 들어가지 못하고 넘쳤기 때문입니다.',
          answerDisplay: '예시: 가 그릇. 가에 담긴 물이 나에 다 들어가지 못하고 넘쳤기 때문입니다.',
          hints: ['물이 넘쳤다는 것은 가에 들어 있던 물이 나보다 많다는 뜻이에요.'],
          explanation: '가의 물이 나에 다 담기지 못하고 넘쳤으므로 가 그릇에 더 많이 담을 수 있습니다.',
          scoringCriteria: '‘가 그릇’과 ‘물이 넘쳐서/나에 다 안 들어가서’ 취지 포함 시 정답',
          parentTip: '옮겨 붓기 실험 결과를 자신의 말로 정리해 보게 하세요.'
        };
      }
    },
    {
      id: 'u11_4_p3_write_compare_2sent',
      lessonIds: ['1-1-u4-l5'],
      level: 3,
      family: 'f_mix_sent',
      paperOnly: true,
      patternType: 'repr-switch',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        return {
          fp: 'u11_4_p3_wc2_1',
          lessonId: (ctx && ctx.lessonId) || '1-1-u4-l5',
          paperOnly: true,
          sourceTag: '교과서 101쪽 원형 · PDF 비교 문장 쓰기',
          prompt: '주변에 있는 물건을 골라 <b>‘더 길다/짧다, 더 무겁다/가볍다, 더 넓다/좁다, 더 많다/적다’</b> 중 두 가지를 사용해 비교 문장을 2개 써 보세요.',
          visual: {
            type: 'clue-box',
            title: '보기 문장',
            clues: ['예: 책가방은 필통보다 더 무겁습니다.']
          },
          inputType: 'paper-write',
          writeLines: 3,
          writeLabel: '내가 만든 비교 문장 2개',
          answer: '예시: ① 연필은 지우개보다 더 깁니다. ② 운동장은 교실보다 더 넓습니다.',
          answerDisplay: '예시: ① 연필은 지우개보다 더 깁니다. / ② 운동장은 교실보다 더 넓습니다.',
          hints: ['비교할 두 물건과 알맞은 비교 말을 짝지어 두 문장으로 적어 보세요.'],
          explanation: '서로 다른 두 물건의 길이·무게·넓이·담을 수 있는 양 중 알맞은 말을 골라 문장을 완성하면 됩니다.',
          scoringCriteria: '비교 대상과 비교 어휘(길다/무겁다/넓다/많다 등)가 사실에 맞게 2문장 작성되었으면 정답',
          parentTip: '익힘 59쪽 5번·교과서 101쪽 활동을 결합한 의사소통 서술형 문항입니다.'
        };
      }
    },

    /* ==================== Lv.4 차시별 ★심화 (5종 · 전원 고유 family) ==================== */
    {
      id: 'u11_4_v4_len_fold_compare',
      lessonIds: ['1-1-u4-l1'],
      level: 4,
      family: 'f_len_fold',
      patternType: 'cross-inference',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const names = H.pickNames(rng, 2);
        const askLong = rng.bool();
        const ans = askLong ? names[1] : names[0];
        const word = askLong ? '더 긴' : '더 짧은';
        return {
          fp: 'u11_4_v4_lfc_' + (askLong ? 'L' : 'S'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u4-l1',
          sourceTag: '★심화 · 반으로 접은 끈 원래 길이 추론',
          prompt: names[0] + '의 끈은 <b>그대로 펴서</b> 놓고, ' + names[1] + '의 끈은 <b>반으로 한 번 접어서</b> 나란히 놓았더니 길이가 똑같았습니다. 두 끈을 모두 폈을 때 원래 길이가 <b>' + word + '</b> 끈은 누구의 것인가요?',
          visual: {
            type: 'clue-box',
            title: '끈 길이 비교 실험',
            clues: [
              names[0] + '의 끈(안 접음)과 ' + names[1] + '의 끈(반으로 1번 접음)을 맞대니 <b>길이가 같음</b>'
            ]
          },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, ans, [askLong ? names[0] : names[1], '원래 길이도 같다', '알 수 없다']),
          answer: ans,
          answerDisplay: ans,
          hints: [
            names[1] + '의 끈은 반으로 접었을 때 ' + names[0] + '의 끈과 길이가 같아요.',
            '접은 끈을 다시 펼치면 길이가 훨씬 길어지므로 원래 더 긴 끈은 ' + names[1] + '의 끈이에요!'
          ],
          explanation: names[1] + '의 끈은 반으로 접어야 ' + names[0] + '의 끈과 길이가 같으므로, 모두 폈을 때는 ' + names[1] + '의 끈이 더 길고 ' + names[0] + '의 끈이 더 짧습니다.',
          parentTip: '반으로 접은 끈을 다시 펼쳤을 때의 길이 변화를 머릿속으로 역추론하는 1차시 심화 문항입니다.'
        };
      }
    },
    {
      id: 'u11_4_v4_balance_unit_weight',
      lessonIds: ['1-1-u4-l2'],
      level: 4,
      family: 'f_wt_sum_u',
      patternType: 'cross-inference',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const wA = rng.int(3, 5);
        const wB = rng.int(2, Math.min(4, 9 - wA));
        const total = wA + wB;
        return {
          fp: 'u11_4_v4_buw_' + wA + '_' + wB,
          lessonId: (ctx && ctx.lessonId) || '1-1-u4-l2',
          sourceTag: '★심화 · 두 수평 저울 합쳐 구하기',
          prompt: '두 양팔저울이 모두 수평을 이루고 있습니다. <b>사과 1개와 당근 1개</b>를 함께 올리면 공 <b>몇 개</b>와 무게가 같을까요?',
          visual: {
            type: 'weight-dual-scale',
            scales: [
              { label: '저울 ①', tilt: 'level', left: { kind: 'apple', count: 1 }, right: { kind: 'ball', count: wA } },
              { label: '저울 ②', tilt: 'level', left: { kind: 'carrot', count: 1 }, right: { kind: 'ball', count: wB } }
            ]
          },
          inputType: 'keypad',
          answerUnit: '개',
          answer: String(total),
          answerDisplay: total + '개',
          hints: [
            '저울 ①에서 사과 1개 = 공 ' + wA + '개, 저울 ②에서 당근 1개 = 공 ' + wB + '개예요.',
            '사과와 당근을 함께 올리면 공 ' + wA + ' + ' + wB + ' = ' + total + '개와 같아요.'
          ],
          explanation: '사과 1개(공 ' + wA + '개)와 당근 1개(공 ' + wB + '개)를 합하면 공 ' + total + '개와 무게가 같습니다.',
          parentTip: '같은 기준 물건(공) 개수로 바꾸어 합치는 2차시 심화 문제입니다.'
        };
      }
    },
    {
      id: 'u11_4_v4_area_fold_game',
      lessonIds: ['1-1-u4-l3'],
      level: 4,
      family: 'f_area_fold',
      patternType: 'cross-inference',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const names = H.pickNames(rng, 3);
        const order = rng.shuffle([
          { name: names[0], folds: 0 },
          { name: names[1], folds: 1 },
          { name: names[2], folds: 2 }
        ]);
        const askWide = rng.bool();
        const ans = askWide ? names[0] : names[2];
        const word = askWide ? '가장 넓은' : '가장 좁은';
        return {
          fp: 'u11_4_v4_afg_' + (askWide ? 'W' : 'N'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u4-l3',
          sourceTag: '★심화 · 종이 반 접기 놀이(교 97쪽)',
          prompt: '세 친구가 <b>똑같은 크기의 색종이</b>로 가위바위보에서 질 때마다 반으로 접는 놀이를 했습니다. ' + ko.w(names[0], '은/는') + ' 한 번도 안 접었고, ' + ko.w(names[1], '은/는') + ' 1번, ' + ko.w(names[2], '은/는') + ' 2번 접었습니다. 지금 종이가 <b>' + word + '</b> 친구는?',
          visual: {
            type: 'area-overlap-card',
            mode: 'fold-steps',
            items: order.map(function (o, i) {
              return { label: o.name, folds: o.folds, color: ['#60A5FA', '#34D399', '#F472B6'][i] };
            }),
            caption: '똑같은 색종이를 반으로 접은 모습이에요.'
          },
          inputType: 'choice',
          choices: rng.shuffle(names),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '똑같은 종이를 많이 접을수록 보이는 넓이는 더 좁아져요.',
            '넓은 순서: ' + names[0] + '(0번) → ' + names[1] + '(1번) → ' + names[2] + '(2번)'
          ],
          explanation: '적게 접을수록 넓고 많이 접을수록 좁으므로 ' + word + ' 친구는 ' + ans + '입니다.',
          parentTip: '교과서 97쪽 넓이 비교 놀이 원형입니다. 접은 횟수와 남은 넓이의 관계를 추론해 보세요.'
        };
      }
    },
    {
      id: 'u11_4_v4_cap_cup_size_inverse',
      lessonIds: ['1-1-u4-l4'],
      level: 4,
      family: 'f_cap_inv',
      patternType: 'cross-inference',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const smallCnt = rng.int(2, 4);
        const bigCnt = rng.int(smallCnt + 3, 9);
        const swap = rng.bool();
        const gaCnt = swap ? bigCnt : smallCnt;
        const naCnt = swap ? smallCnt : bigCnt;
        const askMore = rng.bool();
        const ans = askMore ? (gaCnt < naCnt ? '가 컵' : '나 컵') : (gaCnt > naCnt ? '가 컵' : '나 컵');
        const word = askMore ? '더 많이' : '더 적게';
        return {
          fp: 'u11_4_v4_csi_' + gaCnt + '_' + naCnt + '_' + (askMore ? 'M' : 'L'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u4-l4',
          sourceTag: '★심화 · 같은 물통으로 컵 크기 역추론',
          prompt: '<b>똑같은 물통</b>에 물을 가득 채우려면 <b>가 컵</b>으로는 ' + gaCnt + '번, <b>나 컵</b>으로는 ' + naCnt + '번 부어야 합니다. 한 번에 물을 <b>' + word + '</b> 담을 수 있는 컵은 어느 것인가요?',
          visual: {
            type: 'clue-box',
            title: '똑같은 물통 가득 채우기',
            clues: [
              '가 컵으로 부은 횟수: <b>' + gaCnt + '번</b>',
              '나 컵으로 부은 횟수: <b>' + naCnt + '번</b>'
            ]
          },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, ans, [ans === '가 컵' ? '나 컵' : '가 컵', '두 컵의 크기가 같다', '알 수 없다']),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '물통의 크기가 똑같을 때, 큰 컵을 쓰면 적은 횟수만 부어도 금방 가득 차요!',
            '작은 컵을 쓰면 여러 번 부어야 가득 차므로 ' + word + ' 담는 컵은 ' + ko.w(ans, '이에요/예요') + '.'
          ],
          explanation: '같은 물통을 채울 때 더 적은 횟수(' + smallCnt + '번)로 채운 컵이 한 번에 더 많이 담을 수 있으므로 정답은 ' + ans + '입니다.',
          parentTip: '같은 양을 채울 때 ‘큰 컵 = 적은 횟수, 작은 컵 = 많은 횟수’ 원리를 이해하는 4차시 심화 문항입니다.'
        };
      }
    },
    {
      id: 'u11_4_v4_mix_clay_conserve',
      lessonIds: ['1-1-u4-l5'],
      level: 4,
      family: 'f_mix_conserve',
      patternType: 'cross-inference',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const names = H.pickNames(rng, 2);
        const ans = '모양만 바뀌었으므로 두 점토의 무게는 같다';
        return {
          fp: 'u11_4_v4_ccon_1',
          lessonId: (ctx && ctx.lessonId) || '1-1-u4-l5',
          sourceTag: '★심화 · 모양 변화와 무게 보존 추론',
          prompt: '<b>무게가 똑같은 점토</b>를 하나씩 나누어 가졌습니다. ' + ko.w(names[0], '은/는') + ' 동그란 공 모양으로, ' + ko.w(names[1], '은/는') + ' 길쭉한 막대 모양으로 만들었습니다. 두 점토의 무게를 비교하면 어떻게 될까요?',
          visual: {
            type: 'clue-box',
            title: '같은 무게 점토 모양 바꾸기',
            clues: [
              names[0] + ': 동그란 공 모양 (떼어 내거나 보태지 않음)',
              names[1] + ': 길쭉한 막대 모양 (떼어 내거나 보태지 않음)'
            ]
          },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, ans, [
            '길쭉하게 만든 ' + names[1] + '의 점토가 더 무겁다',
            '동그랗게 뭉친 ' + names[0] + '의 점토가 더 무겁다',
            '모양이 달라져서 무게를 비교할 수 없다'
          ]),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '점토를 떼어 내거나 새로 더 붙이지 않고 모양만 바꾸었어요.',
            '길이나 넓이는 바뀔 수 있지만, 점토의 양이 그대로이므로 무게는 변하지 않아요!'
          ],
          explanation: '점토를 더하거나 빼지 않고 모양만 바꾸면 길이나 넓이는 달라질 수 있지만 무게는 그대로 같습니다.',
          parentTip: '교과서 102쪽 점토 활동을 심화해 ‘모양이 변해도 무게는 보존된다’는 개념을 확인해 보세요.'
        };
      }
    }
  ]);
})(window);
