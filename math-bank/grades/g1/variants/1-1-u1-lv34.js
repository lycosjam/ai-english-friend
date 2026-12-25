/* =========================================================
   grades/g1/variants/1-1-u1-lv34.js · 1학년 1학기 1단원 [9까지의 수] 변형·오개념 Lv.3~4 (16종)
   - Lv.3 인과형 오개념 7종 + 응용변형 2종 = 9종 / Lv.4 차시별 심화 7종 (전원 고유 family)
   - 가짜 오개념 완전 제거 · l6 선행 오염 0% · 전 차시(l1~l8) Lv.3~4 최소 2종 달성
   - 선행 금지: 10 이상의 수, 덧셈·뺄셈·등호(+, −, =), 부등호(>, <), 수직선 용어 절대 금지
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  const H = MathBank.helpers;
  const ko = MathBank.ko;

  const NAT = ['영', '하나', '둘', '셋', '넷', '다섯', '여섯', '일곱', '여덟', '아홉'];
  const SINO = ['영', '일', '이', '삼', '사', '오', '육', '칠', '팔', '구'];
  const ORD = ['', '첫째', '둘째', '셋째', '넷째', '다섯째', '여섯째', '일곱째', '여덟째', '아홉째'];
  const LINE_POOL = [
    { kind: 'duck', name: '오리' },
    { kind: 'rabbit', name: '토끼' },
    { kind: 'cat', name: '고양이' },
    { kind: 'dog', name: '강아지' },
    { kind: 'bird', name: '새' },
    { kind: 'bear', name: '곰' },
    { kind: 'fish', name: '물고기' }
  ];

  MathBank.helpers.registerVariants('1-1-u1', [
    /* ==================== Lv.3 인과형 오개념 · 응용변형 (9종) ==================== */
    {
      id: 'u11_1_v3_misc_double_count_1to5',
      lessonIds: ['1-1-u1-l1'],
      level: 3,
      family: 'f_cnt_err_15',
      misconception: true,
      misconceptionCode: 'COUNT_DOUBLE_OR_SKIP_WHY',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const it = H.pickItem(rng, rng.pick(['fruit', 'snack', 'toy']));
        const isOver = rng.bool();
        const real = isOver ? rng.int(2, 4) : rng.int(3, 5);
        const wrong = isOver ? (real + 1) : (real - 1);
        const ans = isOver ? ('같은 ' + ko.w(it.name, '을/를') + ' 한 번 더 중복해서 셈') : (it.name + ' 한 ' + it.unit + ko.j(it.unit, '을/를') + ' 빠뜨리고 안 셈');
        const opp = isOver ? (it.name + ' 한 ' + it.unit + ko.j(it.unit, '을/를') + ' 빠뜨리고 안 셈') : ('같은 ' + ko.w(it.name, '을/를') + ' 한 번 더 중복해서 셈');
        return {
          fp: 'u11_1_v3_dc15_' + (isOver ? 'O' : 'U') + '_' + real + '_' + it.kind,
          lessonId: (ctx && ctx.lessonId) || '1-1-u1-l1',
          sourceTag: '★개념 특화 · 세기 오류 까닭 진단',
          prompt: H.withJosa(name, '이/가') + ' 그림의 ' + ko.w(it.name, '을/를') + ' 세고 <b>' + wrong + it.unit + '</b>' + ko.j(it.unit, '이라고/라고') + ' 잘못 말했습니다. 틀린 까닭으로 알맞은 것은?',
          visual: { type: 'count-objects', kind: it.kind, count: real, perRow: 5, size: 'md' },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, ans, [
            opp,
            '물건이 5보다 많아서 셀 수 없음',
            '바르게 세어서 틀린 곳이 없음'
          ]),
          answer: ans,
          answerDisplay: ans + ' (바른 개수: ' + real + it.unit + ')',
          hints: [
            '그림의 ' + ko.w(it.name, '을/를') + ' 하나씩 짚어 세면 실제로는 ' + real + it.unit + '예요.',
            ko.w(name, '은/는') + ' 실제보다 1' + it.unit + ' 더 ' + (isOver ? '많게' : '적게') + ' 세었으므로 ‘' + ans + '’이에요.'
          ],
          explanation: '실제 개수는 ' + real + it.unit + '인데 ' + wrong + it.unit + ko.j(it.unit, '이라고/라고') + ' 말했으므로 ' + ans + ' 실수를 했습니다.',
          parentTip: '일대일 대응(하나씩 빠짐없이, 겹치지 않게 세기) 원리를 오류 원인으로 진단하는 1차시 문항입니다.'
        };
      }
    },
    {
      id: 'u11_1_v3_misc_6_9_flip_why',
      lessonIds: ['1-1-u1-l2'],
      level: 3,
      family: 'f_flip_69',
      misconception: true,
      misconceptionCode: 'CARD_6_9_FLIP_WHY',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const isSix = rng.bool();
        const real = isSix ? 6 : 9;
        const wrong = isSix ? 9 : 6;
        const realWord = isSix ? '여섯(육)' : '아홉(구)';
        const wrongWord = isSix ? '아홉(구)' : '여섯(육)';
        const ans = '수 카드를 위아래 거꾸로 뒤집어 보아서';
        return {
          fp: 'u11_1_v3_f69_' + real,
          lessonId: (ctx && ctx.lessonId) || '1-1-u1-l2',
          sourceTag: '★개념 특화 · 6↔9 뒤집기 진단',
          prompt: H.withJosa(name, '이/가') + ' 밑줄 표시가 있는 <b>' + real + '</b> 카드를 보고 <b>' + wrongWord + '</b>' + ko.j(isSix ? '구' : '육', '이라고/라고') + ' 잘못 읽었습니다. 틀린 까닭으로 알맞은 것은?',
          visual: { type: 'card-flip-69', shown: real, flipped: true },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, ans, [
            '6과 9는 원래 똑같은 수이기 때문',
            '한자어와 고유어 읽기를 헷갈려서',
            '카드에 숫자가 두 개 적혀 있어서'
          ]),
          answer: ans,
          answerDisplay: ans + ' (바른 읽기: ' + realWord + ')',
          hints: [
            '카드의 밑줄 기준선이 아래쪽에 가도록 바르게 놓아야 해요.',
            real + ' 카드를 거꾸로 뒤집어 들면 ' + wrong + '처럼 보여 헷갈려요.'
          ],
          explanation: '밑줄이 아래로 오게 놓으면 ' + real + '(' + realWord + ')인데, 카드를 거꾸로 뒤집어 보아 ' + wrong + '(' + wrongWord + ')' + ko.j(isSix ? '구' : '육', '으로/로') + ' 잘못 읽었습니다.',
          parentTip: '교과서 23쪽 꾸러미4처럼 6(육)과 9(구)를 뒤집어 헷갈리는 대표 오개념을 밑줄 기준으로 교정합니다.'
        };
      }
    },
    {
      id: 'u11_1_v3_misc_dir_flip_why',
      lessonIds: ['1-1-u1-l3'],
      level: 3,
      family: 'f_dir_flip_why',
      misconception: true,
      misconceptionCode: 'ORDINAL_DIR_FLIP_WHY',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const total = rng.int(5, 7);
        const animals = rng.shuffle(LINE_POOL).slice(0, total);
        let posFromRight = rng.int(1, total - 1);
        if (posFromRight * 2 === total + 1) posFromRight = 2;
        const idx = total - posFromRight;
        const target = animals[idx];
        const wrongTarget = animals[posFromRight - 1];
        const ans = '오른쪽이 앞인데 왼쪽부터 거꾸로 세어서';
        return {
          fp: 'u11_1_v3_dfw_' + total + '_' + posFromRight + '_' + target.kind,
          lessonId: (ctx && ctx.lessonId) || '1-1-u1-l3',
          sourceTag: '★개념 특화 · 순서 방향 오류 진단',
          prompt: '그림은 <b>오른쪽이 앞</b>입니다. ' + H.withJosa(name, '이/가') + ' 앞에서 <b>' + ORD[posFromRight] + '</b> 동물을 <b>' + wrongTarget.name + '</b>' + ko.j(wrongTarget.name, '이라고/라고') + ' 잘못 말했습니다. 틀린 까닭으로 알맞은 것은?',
          visual: {
            type: 'ordinal-line',
            dir: 'right',
            endLabels: ['앞', '뒤'],
            items: animals.map(function (a) { return a.kind; })
          },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, ans, [
            '동물 한 마리를 빼먹고 세어서',
            '‘몇째’ 대신 ‘몇 마리’로 답해서',
            '바르게 말해서 틀린 곳이 없음'
          ]),
          answer: ans,
          answerDisplay: ans + ' (바른 답: ' + target.name + ')',
          hints: [
            '‘앞’ 글자가 왼쪽이 아니라 오른쪽 끝에 적혀 있어요.',
            '오른쪽부터 세면 ' + ORD[posFromRight] + '는 ' + target.name + '인데, 습관처럼 왼쪽부터 세어 ' + ko.w(wrongTarget.name, '을/를') + ' 골랐어요.'
          ],
          explanation: '오른쪽이 앞이므로 오른쪽부터 첫째, 둘째… 세어야 하는데 왼쪽부터 세어 틀렸습니다. 바른 답은 ' + target.name + '입니다.',
          parentTip: '방향 표시를 보지 않고 무조건 왼쪽부터 세는 습관의 원인을 스스로 진단하게 해 주세요.'
        };
      }
    },
    {
      id: 'u11_1_v3_misc_between_off1_why',
      lessonIds: ['1-1-u1-l4'],
      level: 3,
      family: 'f_between_why',
      misconception: true,
      misconceptionCode: 'BETWEEN_INCLUDE_ENDS_WHY',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const p1 = rng.int(1, 3);
        const p2 = rng.int(p1 + 3, 8);
        const rightCnt = p2 - p1 - 1;
        const wrongCnt = p2 - p1 + 1;
        const cells = [1, 2, 3, 4, 5, 6, 7, 8, 9];
        const ans = '양 끝의 ' + ko.w(p1, '과/와') + ' ' + p2 + '까지 함께 세어서';
        return {
          fp: 'u11_1_v3_bow_' + p1 + '_' + p2,
          lessonId: (ctx && ctx.lessonId) || '1-1-u1-l4',
          sourceTag: '★개념 특화 · ‘사이’ 범위 오류 진단',
          prompt: H.withJosa(name, '이/가') + ' <b>' + p1 + '</b>' + ko.j(p1, '과/와') + ' <b>' + p2 + '</b> 사이에 있는 수를 모두 <b>' + wrongCnt + '개</b>라고 잘못 말했습니다. 틀린 까닭으로 알맞은 것은?',
          visual: { type: 'number-strip', cells: cells, highlight: [p1 - 1, p2 - 1] },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, ans, [
            '가운데 수를 하나 빼먹고 세어서',
            '거꾸로 세어서 개수가 달라져서',
            '바르게 세어서 틀린 곳이 없음'
          ]),
          answer: ans,
          answerDisplay: ans + ' (바른 개수: ' + rightCnt + '개)',
          hints: [
            '‘사이’에 있는 수는 색칠된 ' + ko.w(p1, '과/와') + ' ' + p2 + ' 안쪽에 낀 수(' + rightCnt + '개)만 세어야 해요.',
            ko.w(name, '은/는') + ' 양 끝의 두 수까지 넣어서 ' + wrongCnt + '개라고 답했어요.'
          ],
          explanation: ko.w(p1, '과/와') + ' ' + p2 + ' 사이에 있는 수는 양 끝을 제외해 ' + rightCnt + '개인데, 양 끝 수까지 포함해 ' + wrongCnt + '개로 잘못 세었습니다.',
          parentTip: '‘~와 ~ 사이’에 양 끝 수를 포함해 1~2개 더 세는 오개념을 원인으로 진단합니다.'
        };
      }
    },
    {
      id: 'u11_1_v3_misc_reverse_sentence_why',
      lessonIds: ['1-1-u1-l5'],
      level: 3,
      family: 'f_1ml_err_why',
      misconception: true,
      misconceptionCode: 'ONE_MORE_REVERSE_DIR_WHY',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const sayMore = rng.bool();
        const n = rng.int(3, 7);
        const rightAns = sayMore ? (n - 1) : (n + 1);
        const wrongAns = sayMore ? (n + 1) : (n - 1);
        const rel = sayMore ? '1만큼 더 큰 수' : '1만큼 더 작은 수';
        const oppRel = sayMore ? '1만큼 더 작은 수' : '1만큼 더 큰 수';
        const ans = '‘' + rel + '’ 말만 보고 □가 ' + n + '보다 ' + (sayMore ? '크다고' : '작다고') + ' 거꾸로 생각해서';
        return {
          fp: 'u11_1_v3_rsw_' + (sayMore ? 'M' : 'L') + '_' + n,
          lessonId: (ctx && ctx.lessonId) || '1-1-u1-l5',
          sourceTag: '★개념 특화 · 역표현 방향 진단',
          prompt: H.withJosa(name, '이/가') + ' 그림의 문장을 보고 □에 <b>' + wrongAns + '</b>' + ko.j(wrongAns, '이라고/라고') + ' 잘못 썼습니다. 틀린 까닭으로 알맞은 것은?',
          visual: {
            type: 'formula-card',
            html: '<b>' + n + '</b>' + ko.j(n, '은/는') + ' <span class="inline-blank"></span> 보다 <b>' + rel + '</b>입니다.'
          },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, ans, [
            '수의 순서를 두 칸 건너뛰어 세어서',
            n + '보다 1만큼 더 큰 수가 없어서',
            '바르게 써서 틀린 곳이 없음'
          ]),
          answer: ans,
          answerDisplay: ans + ' (바른 답: ' + rightAns + ')',
          hints: [
            ko.w(n, '이/가') + ' □보다 ' + rel + '이므로, 거꾸로 □는 ' + n + '보다 ' + oppRel + '예요.',
            '따라서 □에 알맞은 수는 ' + ko.w(wrongAns, '이/가') + ' 아니라 ' + rightAns + '입니다.'
          ],
          explanation: ko.w(n, '은/는') + ' ' + rightAns + '보다 ' + rel + '인데, 문장의 말만 보고 방향을 거꾸로 생각해 ' + ko.w(wrongAns, '이라고/라고') + ' 틀렸습니다.',
          parentTip: '‘6은 □보다 1 큰 수’에서 ‘큰’이라는 단어만 보고 7을 쓰는 대표 역문장 오개념을 교정합니다.'
        };
      }
    },
    {
      id: 'u11_1_v3_misc_zero_not_number_why',
      lessonIds: ['1-1-u1-l6'],
      level: 3,
      family: 'f_zero_why',
      misconception: true,
      misconceptionCode: 'ZERO_NOT_A_NUMBER_WHY',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const it = H.pickItem(rng, rng.pick(['fruit', 'snack']));
        const ans = '아무것도 없는 것도 수 ‘0(영)’으로 나타낼 수 있어서';
        return {
          fp: 'u11_1_v3_znw_' + it.kind,
          lessonId: (ctx && ctx.lessonId) || '1-1-u1-l6',
          sourceTag: '★개념 특화 · 0의 의미 진단',
          prompt: H.withJosa(name, '이/가') + ' 비어 있는 접시를 보고 <b>“아무것도 없으니까 수로 나타낼 수 없어”</b>라고 잘못 말했습니다. 바르게 고친 설명으로 알맞은 것은?',
          visual: { type: 'count-objects', kind: it.kind, count: 0, perRow: 5, size: 'md' },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, ans, [
            '아무것도 없을 때는 수 1로 나타내야 해서',
            '접시가 1개 있으므로 1이라고 써야 해서',
            '아무것도 없을 때는 숫자를 쓸 수 없는 게 맞아서'
          ]),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '아무것도 없는 상태도 수학에서 수로 나타낼 수 있어요.',
            '아무것도 없는 것을 0이라 쓰고 ‘영’이라고 읽어요.'
          ],
          explanation: '아무것도 없는 상태도 수 ‘0(영)’으로 나타낼 수 있으므로 ‘' + ans + '’가 바른 설명입니다.',
          parentTip: '“없으면 수가 아니다”라는 1학년 대표 오개념을 짚어 0 역시 하나의 수임을 명확히 이해시켜 주세요.'
        };
      }
    },
    {
      id: 'u11_1_v3_misc_zero_omit_compare_why',
      lessonIds: ['1-1-u1-l7'],
      level: 3,
      family: 'f_cmp_zero_why',
      misconception: true,
      misconceptionCode: 'ZERO_OMIT_COMPARE_WHY',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const it = H.pickItem(rng, rng.pick(['fruit', 'snack']));
        const a = rng.int(1, 3);
        const b = rng.int(4, 7);
        const ans = '빈 접시(0개)도 수에 넣어야 하는데 빼놓고 비교해서';
        return {
          fp: 'u11_1_v3_zoc_' + it.kind + '_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '1-1-u1-l7',
          sourceTag: '★개념 특화 · 0 누락 비교 진단',
          prompt: H.withJosa(name, '이/가') + ' 세 접시 중에서 가장 적은 수가 <b>' + a + '개(가 접시)</b>라고 잘못 말했습니다. 틀린 까닭으로 알맞은 것은?',
          visual: {
            type: 'composite-pair',
            layout: 'row',
            items: [
              { label: '가 접시', visual: { type: 'count-objects', kind: it.kind, count: a, perRow: 4 } },
              { label: '나 접시', visual: { type: 'count-objects', kind: it.kind, count: 0, perRow: 4 } },
              { label: '다 접시', visual: { type: 'count-objects', kind: it.kind, count: b, perRow: 4 } }
            ]
          },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, ans, [
            '다 접시의 ' + ko.w(it.name, '이/가') + ' 가장 적기 때문',
            '0은 1보다 더 큰 수이기 때문',
            '바르게 비교해서 틀린 곳이 없음'
          ]),
          answer: ans,
          answerDisplay: ans + ' (가장 적은 수: 나 접시 0개)',
          hints: [
            '나 접시에는 ' + ko.w(it.name, '이/가') + ' 0개 놓여 있어요.',
            '0은 ' + ko.w(a, '과/와') + ' ' + b + '보다 작은 수이므로 빈 접시도 비교에 꼭 넣어야 해요.'
          ],
          explanation: '나 접시의 수 0은 ' + a + '보다 작으므로 빈 접시(0개)를 빼놓고 비교한 것이 틀린 까닭입니다.',
          parentTip: '크기 비교에서 빈 접시(0)를 제외하는 실수를 원인으로 진단하는 7차시 인과형 오개념입니다.'
        };
      }
    },
    {
      id: 'u11_1_v3_clue_secret_num',
      lessonIds: ['1-1-u1-l7'],
      level: 3,
      family: 'f_cmp_clue',
      patternType: 'condition-filter',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const ans = rng.int(4, 7);
        const low = ans - 2;
        const high = ans + 2;
        const avoid = rng.bool() ? ans - 1 : ans + 1;
        const otherInRange = avoid === ans - 1 ? ans + 1 : ans - 1;
        const choices = H.buildNumChoices(rng, ans, [avoid, low, high], { min: 1, max: 9 });
        return {
          fp: 'u11_1_v3_sn_' + ans + '_' + avoid,
          lessonId: (ctx && ctx.lessonId) || '1-1-u1-l7',
          sourceTag: '응용 · 조건 카드 비밀 수',
          prompt: '조건 카드를 모두 만족하는 <b>비밀 수</b>는 얼마인가요?',
          visual: {
            type: 'clue-box',
            title: '비밀 수 찾기',
            clues: [
              '<b>' + low + '</b>보다 크고 <b>' + high + '</b>보다 작아요.',
              '<b>' + avoid + '</b>보다 ' + (ans > avoid ? '큰' : '작은') + ' 수예요.',
              '<b>' + otherInRange + '</b>' + ko.j(otherInRange, '은/는') + ' 아니에요.'
            ]
          },
          inputType: 'choice',
          choices: choices,
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            low + '보다 크고 ' + high + '보다 작은 수는 ' + (ans - 1) + ', ' + ans + ', ' + (ans + 1) + '이에요.',
            avoid + '보다 ' + (ans > avoid ? '큰' : '작은') + ' 수 중 ' + ko.w(otherInRange, '을/를') + ' 빼면 ' + ans + '뿐이에요.'
          ],
          explanation: low + ko.j(low, '과/와') + ' ' + high + ' 사이의 수(' + (ans - 1) + ', ' + ans + ', ' + (ans + 1) + ') 중 조건에 맞는 수는 ' + ans + '뿐입니다.',
          parentTip: '후보 수를 먼저 적은 뒤 조건을 하나씩 읽으며 아닌 수를 지워 나가는 전략을 알려 주세요.'
        };
      }
    },
    {
      id: 'u11_1_v3_trap_extra_compare',
      lessonIds: ['1-1-u1-l8'],
      level: 3,
      family: 'f_u8_extra',
      patternType: 'extra-info',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const picked = rng.shuffle(H.ITEMS.filter(function (x) { return x.unit === '개'; })).slice(0, 3);
        const vals = H.distinctInts(rng, 3, 2, 9);
        const askSecond = rng.bool();
        const sorted = vals.slice().sort(function (x, y) { return y - x; });
        const targetVal = askSecond ? sorted[1] : sorted[2];
        const targetIdx = vals.indexOf(targetVal);
        const ans = picked[targetIdx].name;
        const choices = H.buildConceptChoices(rng, ans, picked.filter(function (_, i) { return i !== targetIdx; }).map(function (x) { return x.name; }), ['모두 같다']);
        return {
          fp: 'u11_1_v3_ec_' + vals.join('_') + '_' + (askSecond ? '2' : '3'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u1-l8',
          sourceTag: '응용 · 세 그림 비교',
          prompt: '세 그림의 개수를 비교했을 때, <b>' + (askSecond ? '두 번째로 많은' : '가장 적은') + '</b> 물건은 무엇인가요?',
          visual: {
            type: 'composite-pair',
            layout: 'row',
            items: picked.map(function (it, i) {
              return { label: it.name, visual: { type: 'count-objects', kind: it.kind, count: vals[i], perRow: 4 } };
            })
          },
          inputType: 'choice',
          choices: choices,
          answer: ans,
          answerDisplay: ans + ' (' + targetVal + '개)',
          hints: [
            picked[0].name + ' ' + vals[0] + '개, ' + picked[1].name + ' ' + vals[1] + '개, ' + picked[2].name + ' ' + vals[2] + '개예요.',
            '큰 수부터 차례로 쓰면 ' + sorted.join(', ') + '이므로 답은 ' + ans + '입니다.'
          ],
          explanation: '개수가 ' + vals.join(', ') + '이므로 ' + (askSecond ? '두 번째로 많은' : '가장 적은') + ' 물건은 ' + ans + '(' + targetVal + '개)입니다.',
          parentTip: '세 수를 크기순으로 줄 세워 조건에 맞는 물건을 고르는 종합 비교 연습입니다.'
        };
      }
    },

    /* ==================== Lv.4 차시별 심화 변형 (7종 · 고유 family) ==================== */
    {
      id: 'u11_1_v4_exact_match_1to5',
      lessonIds: ['1-1-u1-l1'],
      level: 4,
      family: 'f_pair_15',
      patternType: 'condition-filter',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const n = rng.int(2, 5);
        const it = H.pickItem(rng, rng.pick(['fruit', 'snack', 'toy']));
        const wrongN = n === 5 ? 4 : n + 1;
        const wrongRead = n === 2 ? 3 : n - 1;
        const ans = n + ' · ' + NAT[n] + ' · ' + SINO[n];
        const w1 = wrongN + ' · ' + NAT[n] + ' · ' + SINO[n];
        const w2 = n + ' · ' + NAT[wrongRead] + ' · ' + SINO[n];
        const w3 = n + ' · ' + NAT[n] + ' · ' + SINO[wrongRead];
        return {
          fp: 'u11_1_v4_em15_' + n + '_' + it.kind,
          lessonId: (ctx && ctx.lessonId) || '1-1-u1-l1',
          sourceTag: '★심화 · 숫자·두 읽기 3중 정합',
          prompt: '그림에 있는 ' + it.name + '의 수에 대하여 <b>숫자와 두 가지 읽기</b>가 모두 바르게 짝지어진 것을 고르세요.',
          visual: { type: 'count-objects', kind: it.kind, count: n, perRow: 5, size: 'md' },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, ans, [w1, w2, w3]),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '먼저 ' + ko.w(it.name, '을/를') + ' 세어 숫자(' + n + ')를 확인하세요.',
            ko.w(n, '은/는') + ' ‘' + NAT[n] + '’' + ko.j(NAT[n], '과/와') + ' ‘' + SINO[n] + '’ 두 가지로 읽어요.'
          ],
          explanation: ko.w(it.name, '이/가') + ' ' + n + it.unit + '이므로 숫자와 두 가지 읽기가 모두 바른 것은 ‘' + ans + '’입니다.',
          parentTip: '그림 개수·숫자 표기·고유어·한자어 읽기를 동시에 검증하는 1차시 심화 변별 문항입니다.'
        };
      }
    },
    {
      id: 'u11_1_v4_connect_cube_6to9',
      lessonIds: ['1-1-u1-l2'],
      level: 4,
      family: 'f_cube_69',
      patternType: 'condition-filter',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const cases = [
          { ans: '7 (일곱 · 칠)', n: 7, bottom: 2, clues: ['10칸 틀 윗줄 5칸이 가득 찼어요.', '아랫줄에는 2칸이 채워져 있어요.', '‘여섯’이나 ‘여덟’이 아니에요.'] },
          { ans: '8 (여덟 · 팔)', n: 8, bottom: 3, clues: ['10칸 틀 윗줄 5칸이 가득 찼어요.', '아랫줄에는 3칸이 채워져 있어요.', '‘일곱’이나 ‘아홉’이 아니에요.'] },
          { ans: '6 (여섯 · 육)', n: 6, bottom: 1, clues: ['10칸 틀 윗줄 5칸이 가득 찼어요.', '아랫줄에는 1칸이 채워져 있어요.', '카드를 거꾸로 뒤집으면 9처럼 보여요.'] },
          { ans: '9 (아홉 · 구)', n: 9, bottom: 4, clues: ['10칸 틀 윗줄 5칸이 가득 찼어요.', '아랫줄에는 4칸이 채워져 있어요.', '10칸 틀에 빈칸이 딱 1칸 남아요.'] }
        ];
        const sc = rng.pick(cases);
        const allOpts = ['6 (여섯 · 육)', '7 (일곱 · 칠)', '8 (여덟 · 팔)', '9 (아홉 · 구)'];
        return {
          fp: 'u11_1_v4_cc69_' + sc.n,
          lessonId: (ctx && ctx.lessonId) || '1-1-u1-l2',
          sourceTag: '★심화 · 6~9 단서 종합 추론',
          prompt: '세 가지 단서를 모두 만족하는 수를 고르세요.',
          visual: { type: 'clue-box', title: '6~9 비밀 수 단서', clues: sc.clues },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, sc.ans, allOpts.filter(function (x) { return x !== sc.ans; })),
          answer: sc.ans,
          answerDisplay: sc.ans,
          hints: [
            '윗줄 5칸에서 아랫줄 ' + sc.bottom + '칸을 이어 세어 보세요.',
            '5 다음부터 ' + sc.bottom + '번 이어 세면 ' + sc.ans + '입니다.'
          ],
          explanation: '윗줄 5칸과 아랫줄 ' + sc.bottom + '칸을 모은 수는 ' + sc.ans + '입니다.',
          parentTip: '10칸 틀의 5묶음 구조와 수 읽기 특징을 결합해 6~9 중 하나를 추론하는 2차시 심화입니다.'
        };
      }
    },
    {
      id: 'u11_1_v4_ordinal_between_people',
      lessonIds: ['1-1-u1-l3'],
      level: 4,
      family: 'f_ord_gap',
      patternType: 'cross-inference',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const pair = rng.shuffle(H.NAMES).slice(0, 2);
        const total = rng.int(7, 9);
        const p1 = rng.int(1, 3);
        const p2 = rng.int(p1 + 2, total);
        const between = p2 - p1 - 1;
        const cells = [];
        for (let k = 1; k <= total; k++) {
          if (k === p1) cells.push('A');
          else if (k === p2) cells.push('B');
          else cells.push('○');
        }
        return {
          fp: 'u11_1_v4_obp_' + total + '_' + p1 + '_' + p2,
          lessonId: (ctx && ctx.lessonId) || '1-1-u1-l3',
          sourceTag: '★심화 · 두 사람 사이 인원',
          prompt: '친구 ' + total + '명이 한 줄로 서 있습니다. ' + H.withJosa(pair[0], '은/는') + ' 앞에서 <b>' + ORD[p1] + '(A)</b>, ' + H.withJosa(pair[1], '은/는') + ' 앞에서 <b>' + ORD[p2] + '(B)</b>에 서 있습니다. 두 친구 <b>사이에 서 있는 친구</b>는 모두 몇 명인가요?',
          visual: { type: 'number-strip', cells: cells, highlight: [p1 - 1, p2 - 1], shape: 'circle' },
          inputType: 'keypad',
          answerUnit: '명',
          answer: String(between),
          answerDisplay: between + '명',
          hints: [
            '‘사이’에는 ' + ko.w(pair[0], '과/와') + ' ' + ko.w(pair[1], '은/는') + ' 넣지 않아요.',
            '그림에서 A와 B 사이에 있는 동그라미(○)만 세어 보세요.'
          ],
          explanation: '앞에서 ' + ORD[p1] + '(A)와 ' + ORD[p2] + '(B) 사이에 있는 친구는 ' + between + '명입니다.',
          parentTip: '순서 위치(A, B)를 표시한 뒤 두 사람 사이에 낀 인원만 양 끝을 빼고 세는 3차시 심화입니다.'
        };
      }
    },
    {
      id: 'u11_1_v4_seq_broken_card_fix',
      lessonIds: ['1-1-u1-l4'],
      level: 4,
      family: 'f_seq_fix',
      patternType: 'cross-inference',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const isFwd = rng.bool();
        const st = isFwd ? rng.int(1, 4) : rng.int(6, 9);
        const base = [];
        for (let i = 0; i < 6; i++) base.push(isFwd ? (st + i) : (st - i));
        const idxPair = rng.pick([[1, 3], [1, 4], [2, 4], [2, 5]]);
        const broken = base.slice();
        const tmp = broken[idxPair[0]];
        broken[idxPair[0]] = broken[idxPair[1]];
        broken[idxPair[1]] = tmp;
        const a = Math.min(base[idxPair[0]], base[idxPair[1]]);
        const b = Math.max(base[idxPair[0]], base[idxPair[1]]);
        const ans = a + ', ' + b;
        const other1 = Math.min(base[0], base[idxPair[0]]) + ', ' + Math.max(base[0], base[idxPair[0]]);
        const other2 = Math.min(base[idxPair[1]], base[5]) + ', ' + Math.max(base[idxPair[1]], base[5]);
        const other3 = Math.min(base[0], base[5]) + ', ' + Math.max(base[0], base[5]);
        const choices = H.buildConceptChoices(rng, ans, [other1, other2, other3]);
        return {
          fp: 'u11_1_v4_sbf_' + (isFwd ? 'F' : 'R') + '_' + st + '_' + idxPair.join('-'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u1-l4',
          sourceTag: '★심화 · 뒤바뀐 두 카드 찾기',
          prompt: '수를 <b>' + (isFwd ? '순서대로(1씩 커지게)' : '거꾸로(1씩 작아지게)') + '</b> 늘어놓다가 두 장의 카드가 서로 뒤바뀌었습니다. 제자리로 서로 바꾸어야 할 두 수 카드는?',
          visual: { type: 'number-strip', cells: broken, shape: 'box' },
          inputType: 'choice',
          choices: choices,
          answer: ans,
          answerDisplay: ans,
          hints: [
            '바른 순서는 ' + base.join(', ') + '이에요.',
            '그림과 한 칸씩 비교해 자리가 어긋난 두 카드를 찾으면 ' + ans + '입니다.'
          ],
          explanation: '바른 순서 ' + base.join(', ') + ko.j(base[5], '과/와') + ' 비교하면 ' + ko.w(a, '과/와') + ' ' + b + ' 카드의 자리가 서로 뒤바뀌어 있습니다.',
          parentTip: '완성된 순서 배열에서 오류가 난 두 위치를 찾아 바로잡는 4차시 심화 문제입니다.'
        };
      }
    },
    {
      id: 'u11_1_v4_triple_relation_1ml',
      lessonIds: ['1-1-u1-l5'],
      level: 4,
      family: 'f_1ml_triple',
      patternType: 'cross-inference',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const names = H.pickNames(rng, 3);
        const isUp = rng.bool();
        const aVal = isUp ? rng.int(2, 7) : rng.int(3, 8);
        const bVal = isUp ? (aVal + 1) : (aVal - 1);
        const cVal = isUp ? (bVal + 1) : (bVal - 1);
        const rel = isUp ? '1만큼 더 큰 수' : '1만큼 더 작은 수';
        return {
          fp: 'u11_1_v4_tr1ml_' + (isUp ? 'U' : 'D') + '_' + aVal,
          lessonId: (ctx && ctx.lessonId) || '1-1-u1-l5',
          sourceTag: '★심화 · 세 친구 연쇄 추론',
          prompt: '세 친구의 수 카드 단서를 읽고 <b>' + names[2] + '</b>의 카드에 적힌 수를 구해 보세요.',
          visual: {
            type: 'clue-box',
            title: '세 친구의 수 카드',
            clues: [
              names[0] + '의' + ' 수 카드는 <b>' + aVal + '</b>입니다.',
              names[1] + '의' + ' 수는 ' + names[0] + '보다 <b>' + rel + '</b>입니다.',
              names[2] + '의' + ' 수는 ' + names[1] + '보다 <b>' + rel + '</b>입니다.'
            ]
          },
          inputType: 'keypad',
          answer: String(cVal),
          answerDisplay: String(cVal),
          hints: [
            '먼저 ' + names[1] + '의 수를 찾아요: ' + aVal + '보다 ' + rel + '는 ' + bVal + ko.j(bVal, '이에요/예요') + '.',
            names[2] + '의 수는 ' + bVal + '보다 ' + rel + '이므로 ' + cVal + '입니다.'
          ],
          explanation: names[0] + '(' + aVal + ') → ' + names[1] + '(' + bVal + ') → ' + names[2] + '(' + cVal + ')이므로 ' + names[2] + '의 수는 ' + cVal + '입니다.',
          parentTip: '가운데 친구(' + names[1] + ')의 수를 먼저 거쳐 최종 수를 구하는 5차시 연쇄 추론 심화입니다.'
        };
      }
    },
    {
      id: 'u11_1_v4_zero_true_false_situations',
      lessonIds: ['1-1-u1-l6'],
      level: 4,
      family: 'f_zero_case',
      patternType: 'condition-filter',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const sets = [
          {
            fp: 's1',
            ans: '사탕 4개를 친구와 모두 나누어 먹고 빈 접시가 됨',
            wrongs: [
              '연필 3자루 중 2자루를 쓰고 1자루가 남음',
              '주사위를 굴려 눈이 1이 나옴',
              '바구니에 사과가 5개 그대로 들어 있음'
            ]
          },
          {
            fp: 's2',
            ans: '고리 3개를 던졌는데 하나도 걸리지 않음',
            wrongs: [
              '고리 3개를 던져서 1개가 걸림',
              '손가락을 모두 펼치고 서 있음',
              '책상 위에 지우개 2개가 놓여 있음'
            ]
          },
          {
            fp: 's3',
            ans: '새장에 있던 새 2마리가 모두 날아가 새장이 텅 빔',
            wrongs: [
              '새장에 있던 새 2마리 중 1마리만 날아감',
              '연못에 오리가 4마리 헤엄치고 있음',
              '필통에 색연필이 3자루 남아 있음'
            ]
          }
        ];
        const sc = rng.pick(sets);
        return {
          fp: 'u11_1_v4_ztf_' + sc.fp,
          lessonId: (ctx && ctx.lessonId) || '1-1-u1-l6',
          sourceTag: '★심화 · 0인 상황 변별',
          prompt: '다음 중에서 남은 수나 걸린 수가 <b>정확히 0</b>인 상황을 고르세요.',
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, sc.ans, sc.wrongs),
          answer: sc.ans,
          answerDisplay: sc.ans,
          hints: [
            '‘하나도 남지 않음’, ‘하나도 걸리지 않음’, ‘텅 빔’처럼 아무것도 없는 상황을 찾으세요.',
            '1개라도 남아 있으면 0이 아니라 1 이상이에요.'
          ],
          explanation: '‘' + sc.ans + '’ 상황이 아무것도 남아 있지 않아 수 0을 나타냅니다.',
          parentTip: '‘1개 남음’과 ‘하나도 없음(0)’을 생활 문장 속에서 정확히 가려내는 6차시 심화 문항입니다.'
        };
      }
    },
    {
      id: 'u11_1_v4_rank_inference',
      lessonIds: ['1-1-u1-l8'],
      level: 4,
      family: 'f_u8_rank',
      patternType: 'cross-inference',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const names = H.pickNames(rng, 3);
        const vals = H.distinctInts(rng, 3, 2, 9).sort(function (x, y) { return y - x; });
        const askMost = rng.bool();
        const ans = askMost ? names[0] : names[2];
        const choices = H.buildConceptChoices(rng, ans, [names[1], askMost ? names[2] : names[0], '알 수 없다']);
        return {
          fp: 'u11_1_v4_ri_' + vals.join('_') + '_' + (askMost ? 'M' : 'L'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u1-l8',
          sourceTag: '★심화 · 세 친구 크기 추론',
          prompt: '세 친구가 뽑은 수 카드에 대한 설명을 읽고, 수가 <b>' + (askMost ? '가장 큰' : '가장 작은') + '</b> 카드를 뽑은 친구를 찾으세요.',
          visual: {
            type: 'clue-box',
            title: '누가 더 큰 수일까?',
            clues: [
              H.withJosa(names[0], '은/는') + ' <b>' + names[1] + '</b>보다 더 큰 수를 뽑았어요.',
              H.withJosa(names[2], '은/는') + ' <b>' + names[1] + '</b>보다 더 작은 수를 뽑았어요.'
            ]
          },
          inputType: 'choice',
          choices: choices,
          answer: ans,
          answerDisplay: ans,
          hints: [
            '가운데 기준이 되는 친구는 ' + names[1] + '입니다.',
            '큰 순서대로 쓰면 ' + names[0] + ', ' + names[1] + ', ' + names[2] + '이므로 답은 ' + ans + '입니다.'
          ],
          explanation: '큰 수부터 차례대로 ' + names[0] + ', ' + names[1] + ', ' + names[2] + '이므로 가장 ' + (askMost ? '큰' : '작은') + ' 수를 뽑은 친구는 ' + ans + '입니다.',
          parentTip: '세 사람의 크기를 비교할 때 기준이 되는 가운데 친구를 중심으로 양쪽에 적어 보게 하세요.'
        };
      }
    }
  ]);
})(window);
