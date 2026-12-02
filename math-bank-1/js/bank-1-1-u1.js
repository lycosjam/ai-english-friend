/* =========================================================
   js/bank-1-1-u1.js · 1학년 1학기 1단원 [9까지의 수] 문제은행
   - 2022 개정 1-1 교과서(12~35쪽) & 수학익힘(5~20쪽) 100% 준수
   - 8개 전 차시 × 4단계(개념·유형·응용·심화) 완전 커버 · 39종 파라미터 템플릿
   - 선행 금지: 10 이상의 수, 덧셈·뺄셈 기호(+, −) 금지
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  const ko = MathBank.ko;

  const NAMES = ['지아', '수찬', '민준', '서연', '하윤', '도윤', '재이', '시우', '연우', '세미', '혜린', '시율'];

  const ITEMS = [
    { kind: 'apple', name: '사과', unit: '개', color: '#F87171' },
    { kind: 'strawberry', name: '딸기', unit: '개', color: '#EF4444' },
    { kind: 'carrot', name: '당근', unit: '개', color: '#FB923C' },
    { kind: 'cookie', name: '쿠키', unit: '개', color: '#FCD34D' },
    { kind: 'candy', name: '사탕', unit: '개', color: '#F472B6' },
    { kind: 'star', name: '별', unit: '개', color: '#FACC15' },
    { kind: 'heart', name: '하트', unit: '개', color: '#F43F5E' },
    { kind: 'ball', name: '공', unit: '개', color: '#60A5FA' },
    { kind: 'block', name: '블록', unit: '개', color: '#A78BFA' },
    { kind: 'balloon', name: '풍선', unit: '개', color: '#EF4444' },
    { kind: 'crayon', name: '크레파스', unit: '자루', color: '#3B82F6' },
    { kind: 'pencil', name: '연필', unit: '자루', color: '#FACC15' },
    { kind: 'cup', name: '컵', unit: '개', color: '#38BDF8' },
    { kind: 'duck', name: '오리', unit: '마리', color: '#FDE047' },
    { kind: 'bird', name: '새', unit: '마리', color: '#60A5FA' },
    { kind: 'fish', name: '물고기', unit: '마리', color: '#FB923C' },
    { kind: 'bear', name: '곰', unit: '마리', color: '#D97706' },
    { kind: 'cat', name: '고양이', unit: '마리', color: '#FBBF24' },
    { kind: 'dog', name: '강아지', unit: '마리', color: '#F59E0B' },
    { kind: 'rabbit', name: '토끼', unit: '마리', color: '#9CA3AF' },
    { kind: 'butterfly', name: '나비', unit: '마리', color: '#A78BFA' },
    { kind: 'flower', name: '꽃', unit: '송이', color: '#F472B6' },
    { kind: 'car', name: '자동차', unit: '대', color: '#3B82F6' }
  ];

  const ANIMALS = ITEMS.filter(function (it) { return it.unit === '마리'; });
  const THINGS = ITEMS.filter(function (it) { return it.unit === '개'; });

  const READ_NATIVE = ['', '하나', '둘', '셋', '넷', '다섯', '여섯', '일곱', '여덟', '아홉'];
  const READ_SINO = ['영', '일', '이', '삼', '사', '오', '육', '칠', '팔', '구'];
  const ORDINALS = ['', '첫째', '둘째', '셋째', '넷째', '다섯째', '여섯째', '일곱째', '여덟째', '아홉째'];

  function uniqueChoices(rng, correct, candidates) {
    const set = [String(correct)];
    candidates.forEach(function (c) {
      const s = String(c);
      if (s && set.indexOf(s) === -1 && set.length < 4) set.push(s);
    });
    return rng.shuffle(set);
  }

  MathBank.curriculum.registerUnit({
    id: '1-1-u1',
    semester: '1-1',
    semesterLabel: '1학년 1학기',
    num: 1,
    title: '9까지의 수',
    shortTitle: '1. 9까지의 수',
    emoji: '🔢',
    pages: '교과서 12~35쪽 · 익힘 5~20쪽',
    theme: { main: '#10B981', dark: '#047857', soft: '#ECFDF5', border: '#6EE7B7', light: '#D1FAE5' },
    summary: '0부터 9까지의 수를 세고, 쓰고, 읽고, 순서와 크기를 비교해요.',
    forbidden: '10 이상의 수, 덧셈·뺄셈 기호 금지',
    ready: true,
    phase: 1,
    unitConcept: {
      title: '9까지의 수 핵심 정리',
      points: [
        '1부터 9까지의 수는 <b>하나, 둘, 셋, 넷, 다섯, 여섯, 일곱, 여덟, 아홉</b> 또는 <b>일, 이, 삼, 사, 오, 육, 칠, 팔, 구</b>라고 읽어요.',
        '아무것도 없는 것은 <b>0</b>이라 쓰고 <b>영</b>이라고 읽어요. 순서를 말할 때는 <b>첫째, 둘째, 셋째…</b>라고 해요.',
        '오른쪽으로 갈수록 <b>1만큼 더 큰 수</b>, 왼쪽으로 갈수록 <b>1만큼 더 작은 수</b>가 되고, 두 수의 크기는 <b>&gt;, &lt;</b>로 비교해요.'
      ],
      example: {
        q: '5보다 1만큼 더 큰 수와 1만큼 더 작은 수는 각각 얼마일까요?',
        step: '5의 바로 다음 수는 6, 바로 앞 수는 4예요.',
        a: '1만큼 더 큰 수: 6, 1만큼 더 작은 수: 4'
      }
    },
    lessons: [
      {
        id: '1-1-u1-l1',
        order: 1,
        title: '1, 2, 3, 4, 5를 알아볼까요',
        pages: '교 16~19 · 익 6~7',
        summary: '1부터 5까지의 수를 세어 보고, 숫자로 쓰고 두 가지 방법으로 읽어요.',
        concept: {
          bullets: [
            '1, 2, 3, 4, 5는 각각 <b>하나·둘·셋·넷·다섯</b> 또는 <b>일·이·삼·사·오</b>라고 읽어요.',
            '물건의 개수를 셀 때는 손가락으로 하나씩 짚으며 빠뜨리지 않고 세어요.'
          ],
          exampleQ: '사과가 4개 있으면 어떻게 읽을까요?',
          exampleSteps: ['하나, 둘, 셋, 넷까지 세어요.', '숫자로 4라고 쓰고, ‘넷’ 또는 ‘사’라고 읽어요.'],
          exampleA: '4 (넷 / 사)'
        }
      },
      {
        id: '1-1-u1-l2',
        order: 2,
        title: '6, 7, 8, 9를 알아볼까요',
        pages: '교 20~23 · 익 8~9',
        summary: '6부터 9까지의 수를 세어 보고, 숫자로 쓰고 두 가지 방법으로 읽어요.',
        concept: {
          bullets: [
            '6, 7, 8, 9는 각각 <b>여섯·일곱·여덟·아홉</b> 또는 <b>육·칠·팔·구</b>라고 읽어요.',
            '10칸 틀에서 윗줄 5칸을 먼저 채우고 아랫줄을 세면 6~9를 쉽게 알 수 있어요.'
          ],
          exampleQ: '윗줄 5칸과 아랫줄 2칸이 채워진 10칸 틀의 수는 얼마일까요?',
          exampleSteps: ['윗줄이 5개, 아랫줄이 2개이므로 다섯 다음 여섯, 일곱이에요.'],
          exampleA: '7 (일곱 / 칠)'
        }
      },
      {
        id: '1-1-u1-l3',
        order: 3,
        title: '순서를 알아볼까요',
        pages: '교 24~25 · 익 10~11',
        summary: '첫째부터 아홉째까지 순서를 알고, 방향에 따라 몇째인지 말해요.',
        concept: {
          bullets: [
            '순서를 말할 때는 <b>첫째, 둘째, 셋째, 넷째, 다섯째, 여섯째, 일곱째, 여덟째, 아홉째</b>라고 해요.',
            '<b>앞에서</b> 셀 때와 <b>뒤에서</b> 셀 때, <b>왼쪽</b>과 <b>오른쪽</b>에서 셀 때의 순서를 구분해요.'
          ],
          exampleQ: '5명이 줄을 섰을 때, 앞에서 둘째 친구는 뒤에서 몇째일까요?',
          exampleSteps: ['앞에서 1, 2째이면 뒤에서 세면 5, 4, 3, 2, 1 순서에서 넷째예요.'],
          exampleA: '넷째'
        }
      },
      {
        id: '1-1-u1-l4',
        order: 4,
        title: '수의 순서를 알아볼까요',
        pages: '교 26~27 · 익 12~13',
        summary: '1부터 9까지의 수를 순서대로 세고, 거꾸로도 세어 보아요.',
        concept: {
          bullets: [
            '순서대로 세기: <b>1, 2, 3, 4, 5, 6, 7, 8, 9</b>',
            '거꾸로 세기: <b>9, 8, 7, 6, 5, 4, 3, 2, 1</b>'
          ],
          exampleQ: '7부터 거꾸로 세면 7 다음에는 어떤 수가 나올까요?',
          exampleSteps: ['9, 8, 7, 6, 5… 순서로 작아져요.'],
          exampleA: '6'
        }
      },
      {
        id: '1-1-u1-l5',
        order: 5,
        title: '1만큼 더 큰 수와 1만큼 더 작은 수를 알아볼까요',
        pages: '교 28~29 · 익 14~15',
        summary: '어떤 수보다 1만큼 더 큰 수와 1만큼 더 작은 수를 구해요.',
        concept: {
          bullets: [
            '어떤 수보다 <b>1만큼 더 큰 수</b>는 바로 <b>다음 수</b>예요. (예: 4보다 1만큼 더 큰 수 → 5)',
            '어떤 수보다 <b>1만큼 더 작은 수</b>는 바로 <b>앞 수</b>예요. (예: 4보다 1만큼 더 작은 수 → 3)'
          ],
          exampleQ: '6은 어떤 수보다 1만큼 더 큰 수일까요?',
          exampleSteps: ['6이 어떤 수의 바로 다음 수이므로, 6보다 1만큼 더 작은 수를 찾아요.'],
          exampleA: '5'
        }
      },
      {
        id: '1-1-u1-l6',
        order: 6,
        title: '0을 알아볼까요',
        pages: '교 30~31 · 익 16~17',
        summary: '아무것도 없는 것을 0으로 나타내고 영이라고 읽어요.',
        concept: {
          bullets: [
            '아무것도 없는 것을 <b>0</b>이라 쓰고 <b>영</b>이라고 읽어요.',
            '<b>0</b>은 1보다 1만큼 더 작은 수예요. (3, 2, 1, 0)'
          ],
          exampleQ: '접시에 사탕이 2개 있었는데 2개를 모두 먹으면 남은 사탕은 몇 개일까요?',
          exampleSteps: ['남은 사탕이 아무것도 없으므로 0개예요.'],
          exampleA: '0개'
        }
      },
      {
        id: '1-1-u1-l7',
        order: 7,
        title: '수의 크기를 비교해 볼까요',
        pages: '교 32~33 · 익 18~19',
        summary: '두 수의 크기를 비교하고 >, < 기호로 나타내어요.',
        concept: {
          bullets: [
            '5는 3보다 큽니다 → <b>5 &gt; 3</b> · 3은 5보다 작습니다 → <b>3 &lt; 5</b>',
            '벌어진 입(&gt;, &lt;) 쪽이 <b>더 큰 수</b>를 향해요!'
          ],
          exampleQ: '4와 7의 크기를 비교하면 어떤 기호가 들어갈까요?',
          exampleSteps: ['7이 4보다 더 크므로 7 쪽으로 입이 벌어져요.'],
          exampleA: '4 < 7'
        }
      },
      {
        id: '1-1-u1-l8',
        order: 8,
        title: '9까지의 수 문제를 해결해 볼까요',
        pages: '교 34~35 · 익 20',
        summary: '0부터 9까지의 수 세기, 순서, 크기 비교를 종합해 문제를 해결해요.',
        concept: {
          bullets: [
            '개수를 세어 숫자로 쓰고, 순서와 크기 비교 조건을 차례로 확인해요.',
            '‘~보다 크고 ~보다 작은 수’는 수의 순서를 떠올리면 쉽게 찾을 수 있어요.'
          ],
          exampleQ: '5보다 크고 8보다 작은 수는 모두 몇 개일까요?',
          exampleSteps: ['5와 8 사이의 수는 6, 7이에요.'],
          exampleA: '2개'
        }
      }
    ]
  });

  const templates = [
    /* ======================== LV.1 개념문제 (16종) ======================== */
    {
      id: 'u11_1_lv1_count_1to5',
      lessonIds: ['1-1-u1-l1'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const item = rng.pick(ITEMS);
        const n = rng.int(1, 5);
        return {
          fp: 'u11_1_c15_' + item.kind + '_' + n,
          lessonId: (ctx && ctx.lessonId) || '1-1-u1-l1',
          sourceTag: '교과서 개념',
          prompt: '그림에 있는 <b>' + ko.w(item.name, '은/는') + '</b> 모두 몇 ' + item.unit + '인가요?',
          speechText: item.name + '가 모두 몇 ' + item.unit + '인지 세어 보세요.',
          visual: { type: 'count-objects', kind: item.kind, count: n, perRow: 5, size: 'lg' },
          inputType: 'keypad',
          answer: String(n),
          answerDisplay: n + item.unit,
          answerUnit: item.unit,
          hints: [
            item.name + '를 하나씩 손가락으로 짚어 가며 세어 보세요.',
            '하나부터 ' + READ_NATIVE[n] + '까지 차례로 세어 봅니다.',
            n + item.unit + '예요!'
          ],
          explanation: item.name + ko.j(item.name, '이/가') + ' ' + n + item.unit + ' 있습니다.',
          parentTip: '아이가 손가락으로 하나씩 짚으며 ‘하나, 둘, …’ 하고 소리 내어 세도록 도와주세요.'
        };
      }
    },
    {
      id: 'u11_1_lv1_read_1to5',
      lessonIds: ['1-1-u1-l1'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const n = rng.int(1, 5);
        const item = rng.pick(ITEMS);
        const useNative = rng.bool();
        const pool = useNative ? READ_NATIVE.slice(1, 6) : READ_SINO.slice(1, 6);
        const ans = useNative ? READ_NATIVE[n] : READ_SINO[n];
        const choices = uniqueChoices(rng, ans, rng.shuffle(pool));
        const useTenFrame = rng.bool();
        const visual = useTenFrame
          ? { type: 'ten-frame', filled: n, total: 10, kind: item.kind, color: item.color }
          : { type: 'count-objects', kind: item.kind, count: n, perRow: 5, size: 'md' };
        return {
          fp: 'u11_1_r15_' + (useNative ? 'nat' : 'sin') + '_' + n + '_' + item.kind + '_' + (useTenFrame ? 'tf' : 'co'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u1-l1',
          sourceTag: '교과서 개념',
          prompt: '그림의 수를 바르게 읽은 것을 고르세요.',
          speechText: '그림에 있는 ' + item.name + '의 수를 알맞게 읽은 것을 골라 보세요.',
          visual: visual,
          inputType: 'choice',
          choices: choices,
          answer: ans,
          answerDisplay: ans,
          hints: [
            item.name + '의 개수를 먼저 세어 숫자로 떠올려 보세요.',
            n + ko.j(n, '은/는') + ' ‘' + READ_NATIVE[n] + '’ 또는 ‘' + READ_SINO[n] + '’라고 읽어요.',
            '정답은 ‘' + ans + '’이에요!'
          ],
          explanation: n + ko.j(n, '은/는') + ' ‘' + READ_NATIVE[n] + '’ 또는 ‘' + READ_SINO[n] + '’라고 읽으므로 정답은 ‘' + ans + '’입니다.',
          parentTip: '1~5는 ‘하나, 둘, 셋, 넷, 다섯’과 ‘일, 이, 삼, 사, 오’ 두 가지 읽기 모두 익숙해지게 해 주세요.'
        };
      }
    },
    {
      id: 'u11_1_lv1_count_6to9',
      lessonIds: ['1-1-u1-l2'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const item = rng.pick(ITEMS);
        const n = rng.int(6, 9);
        return {
          fp: 'u11_1_c69_' + item.kind + '_' + n,
          lessonId: (ctx && ctx.lessonId) || '1-1-u1-l2',
          sourceTag: '교과서 개념',
          prompt: '그림에 있는 <b>' + ko.w(item.name, '은/는') + '</b> 모두 몇 ' + item.unit + '인가요?',
          speechText: item.name + '가 모두 몇 ' + item.unit + '인지 세어 보세요.',
          visual: { type: 'count-objects', kind: item.kind, count: n, perRow: 5, size: 'md' },
          inputType: 'keypad',
          answer: String(n),
          answerDisplay: n + item.unit,
          answerUnit: item.unit,
          hints: [
            '윗줄에 5' + item.unit + '가 있어요. 5 다음부터 이어서 세어 보세요!',
            '다섯 다음 여섯부터 ' + READ_NATIVE[n] + '까지 세어 봅니다.',
            n + item.unit + '예요!'
          ],
          explanation: '윗줄에 5' + item.unit + ', 아랫줄에 ' + (n - 5) + item.unit + '가 있어 모두 ' + n + item.unit + '입니다.',
          parentTip: '5개씩 묶어 보고 나머지 1~4개를 이어 세면 6~9를 훨씬 빠르게 셀 수 있어요.'
        };
      }
    },
    {
      id: 'u11_1_lv1_tenframe_6to9',
      lessonIds: ['1-1-u1-l2'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const n = rng.int(6, 9);
        const item = rng.pick(ITEMS);
        const useNative = rng.bool();
        const pool = useNative ? READ_NATIVE.slice(6, 10) : READ_SINO.slice(6, 10);
        const ans = useNative ? READ_NATIVE[n] : READ_SINO[n];
        const choices = uniqueChoices(rng, ans, rng.shuffle(pool));
        return {
          fp: 'u11_1_tf69_' + (useNative ? 'nat' : 'sin') + '_' + n + '_' + item.kind,
          lessonId: (ctx && ctx.lessonId) || '1-1-u1-l2',
          sourceTag: '교과서 개념',
          prompt: '10칸 틀에 놓인 ' + item.name + '의 수를 바르게 읽은 것을 고르세요.',
          speechText: '10칸 틀에 놓인 그림의 수를 바르게 읽은 것을 골라 보세요.',
          visual: { type: 'ten-frame', filled: n, total: 10, kind: item.kind, color: item.color },
          inputType: 'choice',
          choices: choices,
          answer: ans,
          answerDisplay: ans,
          hints: [
            '윗줄 5칸이 모두 차 있고 아랫줄에 ' + (n - 5) + '칸이 더 있어요.',
            n + ko.j(n, '은/는') + ' ‘' + READ_NATIVE[n] + '’ 또는 ‘' + READ_SINO[n] + '’라고 읽어요.',
            '정답은 ‘' + ans + '’이에요!'
          ],
          explanation: '모두 ' + n + item.unit + '이므로 ‘' + ans + '’라고 읽습니다.',
          parentTip: '10칸 틀의 윗줄이 5칸임을 이용해 6, 7, 8, 9를 한눈에 알아보는 연습을 해 보세요.'
        };
      }
    },
    {
      id: 'u11_1_lv1_ordinal_front',
      lessonIds: ['1-1-u1-l3'],
      level: 1,
      layoutWidth: 'full',
      printWeight: 1.8,
      generate: function (rng, ctx) {
        const total = rng.int(5, 8);
        const pool = rng.sample(ITEMS, total);
        const k = rng.int(1, total);
        const target = pool[k - 1];
        const distractors = pool.filter(function (it) { return it.kind !== target.kind; }).map(function (it) { return it.name; });
        const choices = uniqueChoices(rng, target.name, rng.shuffle(distractors));
        return {
          fp: 'u11_1_of_' + total + '_' + k + '_' + pool.map(function (it) { return it.kind; }).join('-'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u1-l3',
          sourceTag: '교과서 개념',
          prompt: '<b>앞</b>에서 <b>' + ORDINALS[k] + '</b>에 있는 것은 무엇인가요?',
          speechText: '앞에서 ' + ORDINALS[k] + '에 있는 것을 골라 보세요.',
          visual: { type: 'ordinal-line', items: pool.map(function (it) { return it.kind; }), dir: 'left', endLabels: ['앞', '뒤'] },
          inputType: 'choice',
          choices: choices,
          answer: target.name,
          answerDisplay: target.name,
          hints: [
            '‘앞’ 글자가 있는 왼쪽부터 첫째, 둘째… 하고 세어 보세요.',
            '앞에서 ' + ORDINALS[k] + ' 자리까지 ' + k + '번 세어 봅니다.',
            target.name + '이에요!'
          ],
          explanation: '앞(왼쪽)부터 차례로 첫째, 둘째… 하고 세면 ' + ORDINALS[k] + '에 있는 것은 ' + target.name + '입니다.',
          parentTip: '어느 쪽이 ‘앞’인지 먼저 확인하고 첫째부터 손가락으로 짚으며 세게 하세요.'
        };
      }
    },
    {
      id: 'u11_1_lv1_ordinal_mark',
      lessonIds: ['1-1-u1-l3'],
      level: 1,
      layoutWidth: 'full',
      printWeight: 1.8,
      generate: function (rng, ctx) {
        const total = rng.int(5, 8);
        const pool = rng.sample(ANIMALS, total);
        const markIdx = rng.int(0, total - 1);
        const fromFront = rng.bool();
        // dir:'left' -> index 0 is 앞(left), index total-1 is 뒤(right)
        const ansOrd = fromFront ? (markIdx + 1) : (total - markIdx);
        const dirLabel = fromFront ? '앞' : '뒤';
        const ans = ORDINALS[ansOrd];
        const otherOrds = ORDINALS.slice(1, total + 1).filter(function (w) { return w !== ans; });
        const choices = uniqueChoices(rng, ans, rng.shuffle(otherOrds));
        return {
          fp: 'u11_1_om_' + total + '_' + markIdx + '_' + (fromFront ? 'F' : 'B') + '_' + pool.map(function (it) { return it.kind; }).join('-'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u1-l3',
          sourceTag: '교과서 개념',
          prompt: '표시된 동물은 <b>' + dirLabel + '</b>에서 몇째인가요?',
          speechText: '표시된 동물은 ' + dirLabel + '에서 몇째인지 골라 보세요.',
          visual: { type: 'ordinal-line', items: pool.map(function (it) { return it.kind; }), dir: 'left', mark: markIdx, endLabels: ['앞', '뒤'] },
          inputType: 'choice',
          choices: choices,
          answer: ans,
          answerDisplay: ans,
          hints: [
            '‘' + dirLabel + '’ 글자가 적힌 쪽에서부터 첫째, 둘째… 세어 보세요.',
            dirLabel + '에서부터 세면 표시된 곳까지 ' + ansOrd + '번 세게 돼요.',
            '정답은 ' + ans + '예요!'
          ],
          explanation: dirLabel + '에서부터 첫째, 둘째… 차례로 세면 표시된 동물은 ' + ans + '입니다.',
          parentTip: '‘앞에서’와 ‘뒤에서’는 세기 시작하는 방향이 정반대임을 짚어 주세요.'
        };
      }
    },
    {
      id: 'u11_1_lv1_num_strip_next',
      lessonIds: ['1-1-u1-l4'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const len = rng.int(4, 6);
        const start = rng.int(1, 10 - len);
        const blankIdx = rng.int(0, len - 1);
        const ans = start + blankIdx;
        const cells = [];
        for (let i = 0; i < len; i++) {
          cells.push(i === blankIdx ? null : (start + i));
        }
        return {
          fp: 'u11_1_nsn_' + start + '_' + len + '_' + blankIdx,
          lessonId: (ctx && ctx.lessonId) || '1-1-u1-l4',
          sourceTag: '교과서 개념',
          prompt: '수의 순서를 생각하여 <b>?</b>에 알맞은 수를 써넣으세요.',
          speechText: '빈칸에 알맞은 수는 얼마인가요?',
          visual: { type: 'number-strip', cells: cells, shape: 'box' },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            start + '부터 순서대로 수를 세어 보세요.',
            '앞의 수와 뒤의 수 사이를 살펴보아요.',
            '정답은 ' + ans + '이에요!'
          ],
          explanation: '수의 순서대로 세면 ' + start + '부터 ' + (start + len - 1) + '까지 이어지므로 ?는 ' + ans + '입니다.',
          parentTip: '1부터 9까지 순서대로 세기와 거꾸로 세기를 입으로 연습해 보세요.'
        };
      }
    },
    {
      id: 'u11_1_lv1_number_line_blank',
      lessonIds: ['1-1-u1-l4'],
      level: 1,
      layoutWidth: 'full',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        const start = rng.int(1, 5);
        const blankIdx = rng.int(1, 3);
        const ans = start + blankIdx;
        const ticks = [];
        for (let i = 0; i < 5; i++) {
          if (i === blankIdx) ticks.push({ label: String(start + i), blank: true, highlight: true });
          else ticks.push({ label: String(start + i) });
        }
        return {
          fp: 'u11_1_nlb_' + start + '_' + blankIdx,
          lessonId: (ctx && ctx.lessonId) || '1-1-u1-l4',
          sourceTag: '교과서 개념',
          prompt: '수직선의 빈칸(<b>□</b>)에 알맞은 수를 구하세요.',
          speechText: '수직선의 빈칸에 알맞은 수는 얼마인가요?',
          visual: { type: 'number-line', ticks: ticks },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '오른쪽으로 한 칸 갈 때마다 수가 1씩 커져요.',
            (ans - 1) + ' 다음 수이자 ' + (ans + 1) + ' 앞의 수예요.',
            ans + '이에요!'
          ],
          explanation: (ans - 1) + '보다 1만큼 더 크고 ' + (ans + 1) + '보다 1만큼 더 작은 수는 ' + ans + '입니다.',
          parentTip: '수직선에서 오른쪽은 큰 수, 왼쪽은 작은 수임을 확인해 주세요.'
        };
      }
    },
    {
      id: 'u11_1_lv1_one_more_less',
      lessonIds: ['1-1-u1-l5'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const isMore = rng.bool();
        const n = isMore ? rng.int(1, 8) : rng.int(2, 9);
        const ans = isMore ? (n + 1) : (n - 1);
        const item = rng.pick(ITEMS);
        const dirWord = isMore ? '1만큼 더 큰 수' : '1만큼 더 작은 수';
        const useTenFrame = rng.bool();
        const visual = useTenFrame
          ? { type: 'ten-frame', filled: n, total: 10, kind: item.kind, color: item.color }
          : { type: 'count-objects', kind: item.kind, count: n, perRow: 5, size: 'md' };
        return {
          fp: 'u11_1_oml_' + (isMore ? 'm' : 'l') + '_' + n + '_' + item.kind,
          lessonId: (ctx && ctx.lessonId) || '1-1-u1-l5',
          sourceTag: '교과서 개념',
          prompt: '그림의 수보다 <b>' + dirWord + '</b>는 얼마인가요?',
          speechText: '그림에 있는 ' + item.name + '의 수보다 ' + dirWord + '는 얼마인가요?',
          visual: visual,
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '먼저 그림의 ' + item.name + ' 수를 세어 보세요. 모두 ' + n + item.unit + '예요.',
            isMore ? (n + '에서 하나 더 세면 바로 다음 수예요.') : (n + '에서 하나 덜어 내면 바로 앞 수예요.'),
            ans + '이에요!'
          ],
          explanation: '그림의 수는 ' + n + '이고, ' + n + '보다 ' + dirWord + '는 ' + ans + '입니다.',
          parentTip: '‘1만큼 더 큰 수’는 바로 다음 수, ‘1만큼 더 작은 수’는 바로 앞 수로 바로 떠올리게 해 주세요.'
        };
      }
    },
    {
      id: 'u11_1_lv1_number_line_jump',
      lessonIds: ['1-1-u1-l5'],
      level: 1,
      layoutWidth: 'full',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        const isMore = rng.bool();
        const start = rng.int(1, 5);
        const fromIdx = isMore ? rng.int(0, 3) : rng.int(1, 4);
        const toIdx = isMore ? (fromIdx + 1) : (fromIdx - 1);
        const fromVal = start + fromIdx;
        const ans = start + toIdx;
        const ticks = [];
        for (let i = 0; i < 5; i++) {
          if (i === toIdx) ticks.push({ label: String(start + i), blank: true, highlight: true });
          else ticks.push({ label: String(start + i) });
        }
        const lbl = isMore ? '1만큼 더 큰 수' : '1만큼 더 작은 수';
        return {
          fp: 'u11_1_nlj_' + (isMore ? 'm' : 'l') + '_' + start + '_' + fromIdx,
          lessonId: (ctx && ctx.lessonId) || '1-1-u1-l5',
          sourceTag: '교과서 개념',
          prompt: '화살표를 따라가며 <b>□</b> 안에 알맞은 수를 구해 보세요.',
          speechText: fromVal + '보다 ' + lbl + '는 얼마인가요?',
          visual: {
            type: 'number-line',
            ticks: ticks,
            jumps: [{ fromIdx: fromIdx, toIdx: toIdx, label: isMore ? '1 큰 수' : '1 작은 수' }]
          },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            fromVal + '에서 화살표 방향을 살펴보세요.',
            fromVal + '보다 ' + lbl + '를 찾아요.',
            ans + '이에요!'
          ],
          explanation: fromVal + '보다 ' + lbl + '는 ' + ans + '입니다.',
          parentTip: '수직선에서 오른쪽 한 칸은 1만큼 더 큰 수, 왼쪽 한 칸은 1만큼 더 작은 수입니다.'
        };
      }
    },
    {
      id: 'u11_1_lv1_zero_count',
      lessonIds: ['1-1-u1-l6'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const item = rng.pick(THINGS);
        const total = rng.int(2, 7);
        // 0이 70% 이상 나오도록 하되 1~2도 섞어 변별력 유지
        const rem = rng.chance(0.7) ? 0 : rng.int(1, Math.min(2, total - 1));
        const crossed = total - rem;
        return {
          fp: 'u11_1_zc_' + item.kind + '_' + total + '_' + crossed,
          lessonId: (ctx && ctx.lessonId) || '1-1-u1-l6',
          sourceTag: '교과서 개념',
          prompt: item.name + ko.j(item.name, '이/가') + ' ' + total + '개 있었는데 ' + crossed + '개를 지웠습니다. 남은 ' + ko.w(item.name, '은/는') + ' 몇 개인가요?',
          speechText: item.name + '가 ' + total + '개에서 ' + crossed + '개를 지우면 몇 개 남나요?',
          visual: { type: 'count-objects', kind: item.kind, count: total, crossed: crossed, perRow: 5, size: 'md' },
          inputType: 'keypad',
          answer: String(rem),
          answerDisplay: rem + '개',
          answerUnit: '개',
          hints: [
            'X 표시가 되지 않고 남은 ' + item.name + '를 세어 보세요.',
            rem === 0 ? '모두 지워져서 아무것도 남지 않았어요!' : ('남은 ' + item.name + '가 ' + rem + '개 보여요.'),
            rem + '개예요!'
          ],
          explanation: rem === 0
            ? (total + '개에서 ' + crossed + '개를 모두 지워 아무것도 없으므로 0개입니다.')
            : (total + '개에서 ' + crossed + '개를 지우고 남은 ' + ko.w(item.name, '은/는') + ' ' + rem + '개입니다.'),
          parentTip: '‘아무것도 없다’를 수로 0이라고 쓰고 ‘영’이라고 읽는 것을 자연스럽게 익히게 해 주세요.'
        };
      }
    },
    {
      id: 'u11_1_lv1_zero_meaning',
      lessonIds: ['1-1-u1-l6'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const item = rng.pick(ITEMS);
        const useTenFrame = rng.bool();
        const visual = useTenFrame
          ? { type: 'ten-frame', filled: 0, total: 10, kind: item.kind, color: item.color }
          : { type: 'count-objects', kind: item.kind, count: 0, perRow: 5, size: 'md' };
        const distPool = ['1 (일)', '2 (이)', '5 (오)', '9 (구)', '1 (하나)'];
        const ans = '0 (영)';
        const choices = uniqueChoices(rng, ans, rng.shuffle(distPool));
        return {
          fp: 'u11_1_zm_' + item.kind + '_' + (useTenFrame ? 'tf' : 'co') + '_' + choices.join(','),
          lessonId: (ctx && ctx.lessonId) || '1-1-u1-l6',
          sourceTag: '교과서 개념',
          prompt: '그림처럼 아무것도 없는 것을 수로 쓰고 바르게 읽은 것을 고르세요.',
          speechText: '아무것도 없는 것을 수로 쓰고 바르게 읽은 것을 골라 보세요.',
          visual: visual,
          inputType: 'choice',
          choices: choices,
          answer: ans,
          answerDisplay: ans,
          hints: [
            '아무것도 없을 때 나타내는 수를 떠올려 보세요.',
            '숫자로는 0이라고 쓰고, ‘영’이라고 읽어요.',
            '정답은 ‘0 (영)’이에요!'
          ],
          explanation: '아무것도 없는 것은 0이라 쓰고 영이라고 읽습니다.',
          parentTip: '일상에서 접시가 비어 있거나 공이 0개일 때 ‘0(영)’이라고 말해 보게 하세요.'
        };
      }
    },
    {
      id: 'u11_1_lv1_compare_objects',
      lessonIds: ['1-1-u1-l7'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        const pair = rng.sample(ITEMS, 2);
        const a = rng.int(1, 9);
        let b = rng.int(1, 9);
        while (b === a) b = rng.int(1, 9);
        const askMore = rng.bool();
        const ansItem = askMore ? (a > b ? pair[0] : pair[1]) : (a < b ? pair[0] : pair[1]);
        const word = askMore ? '더 많은' : '더 적은';
        return {
          fp: 'u11_1_co_' + pair[0].kind + '_' + pair[1].kind + '_' + a + '_' + b + '_' + (askMore ? 'M' : 'L'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u1-l7',
          sourceTag: '교과서 개념',
          prompt: '수가 <b>' + word + '</b> 것은 어느 것인가요?',
          speechText: pair[0].name + '와 ' + pair[1].name + ' 중에서 수가 ' + word + ' 것을 골라 보세요.',
          visual: {
            type: 'count-objects',
            rows: [
              { kind: pair[0].kind, count: a, color: pair[0].color },
              { kind: pair[1].kind, count: b, color: pair[1].color }
            ],
            perRow: 5,
            size: 'sm'
          },
          inputType: 'choice',
          choices: rng.shuffle([pair[0].name, pair[1].name]),
          answer: ansItem.name,
          answerDisplay: ansItem.name,
          hints: [
            pair[0].name + ko.j(pair[0].name, '은/는') + ' ' + a + pair[0].unit + ', ' + pair[1].name + ko.j(pair[1].name, '은/는') + ' ' + b + pair[1].unit + '예요.',
            a + '와 ' + b + ' 중에서 ' + word + ' 수를 찾아요.',
            ansItem.name + '이에요!'
          ],
          explanation: pair[0].name + ' ' + a + pair[0].unit + '와 ' + pair[1].name + ' ' + b + pair[1].unit + '를 비교하면 ' + word + ' 것은 ' + ansItem.name + '입니다.',
          parentTip: '짝을 지어 비교하거나 개수를 세어 숫자로 비교하게 해 주세요.'
        };
      }
    },
    {
      id: 'u11_1_lv1_compare_symbol',
      lessonIds: ['1-1-u1-l7'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const a = rng.int(0, 9);
        let b = rng.int(0, 9);
        while (b === a) b = rng.int(0, 9);
        const ans = a > b ? '>' : '<';
        return {
          fp: 'u11_1_cs_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '1-1-u1-l7',
          sourceTag: '교과서 개념',
          prompt: '두 수의 크기를 비교하여 ○ 안에 알맞은 기호(<b>&gt;</b>, <b>&lt;</b>)를 고르세요.',
          speechText: a + '와 ' + b + '의 크기를 비교해 보세요.',
          visual: { type: 'compare-box', left: String(a), right: String(b) },
          inputType: 'compare',
          choices: ['>', '<'],
          answer: ans,
          answerDisplay: ans,
          hints: [
            '두 수 중에서 더 큰 수를 먼저 찾아요.',
            '벌어진 입 쪽이 더 큰 수(' + Math.max(a, b) + ')를 향해요.',
            a + ' ' + ans + ' ' + b + '예요!'
          ],
          explanation: Math.max(a, b) + ko.j(Math.max(a, b), '이/가') + ' ' + Math.min(a, b) + '보다 더 크므로 ' + a + ' ' + ans + ' ' + b + '입니다.',
          parentTip: '악어 입처럼 큰 수 쪽으로 입을 벌린다고 설명하면 1학년 아이가 쉽게 기억해요.'
        };
      }
    },
    {
      id: 'u11_1_lv1_u8_review_count',
      lessonIds: ['1-1-u1-l8'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const item = rng.pick(ITEMS);
        const n = rng.int(0, 9);
        return {
          fp: 'u11_1_u8rc_' + item.kind + '_' + n,
          lessonId: (ctx && ctx.lessonId) || '1-1-u1-l8',
          sourceTag: '교과서 개념',
          prompt: '10칸 틀에 있는 <b>' + ko.w(item.name, '은/는') + '</b> 모두 몇 ' + item.unit + '인가요?',
          speechText: '10칸 틀에 있는 ' + item.name + '가 모두 몇 ' + item.unit + '인지 세어 보세요.',
          visual: { type: 'ten-frame', filled: n, total: 10, kind: item.kind, color: item.color },
          inputType: 'keypad',
          answer: String(n),
          answerDisplay: n + item.unit,
          answerUnit: item.unit,
          hints: [
            n === 0 ? '10칸 틀이 모두 비어 있어요.' : '채워진 칸을 하나씩 세어 보세요.',
            n > 5 ? '윗줄이 5칸, 아랫줄이 ' + (n - 5) + '칸이에요.' : '0부터 5 사이의 수예요.',
            n + item.unit + '예요!'
          ],
          explanation: '10칸 틀에 놓인 ' + ko.w(item.name, '은/는') + ' ' + n + item.unit + '입니다.',
          parentTip: '0부터 9까지의 수를 10칸 틀에서 빠르고 정확하게 읽을 수 있는지 확인해 주세요.'
        };
      }
    },
    {
      id: 'u11_1_lv1_u8_review_compare',
      lessonIds: ['1-1-u1-l8'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const a = rng.int(0, 9);
        let b = rng.int(0, 9);
        while (b === a) b = rng.int(0, 9);
        const askBig = rng.bool();
        const ans = askBig ? Math.max(a, b) : Math.min(a, b);
        const word = askBig ? '더 큰' : '더 작은';
        return {
          fp: 'u11_1_u8rcmp_' + a + '_' + b + '_' + (askBig ? 'B' : 'S'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u1-l8',
          sourceTag: '교과서 개념',
          prompt: '두 수 중에서 <b>' + word + ' 수</b>는 얼마인가요?',
          speechText: a + '와 ' + b + ' 중에서 ' + word + ' 수는 얼마인가요?',
          visual: { type: 'number-strip', cells: [a, b], shape: 'box' },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '0부터 9까지 순서대로 셀 때 뒤에 나오는 수가 더 커요.',
            a + '와 ' + b + ' 중에서 ' + word + ' 수를 찾아요.',
            ans + '이에요!'
          ],
          explanation: a + '와 ' + b + ' 중에서 ' + word + ' 수는 ' + ans + '입니다.',
          parentTip: '0이 가장 작은 수이고 9가 가장 큰 수임을 다시 한번 짚어 주세요.'
        };
      }
    },
    /* ======================== LV.2 유형문제 (16종) ======================== */
    {
      id: 'u11_1_lv2_select_count_1to5',
      lessonIds: ['1-1-u1-l1'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.7,
      generate: function (rng, ctx) {
        const pair = rng.sample(ITEMS, 2);
        const a = rng.int(1, 5);
        const b = rng.int(1, 5);
        const askFirst = rng.bool();
        const target = askFirst ? pair[0] : pair[1];
        const ans = askFirst ? a : b;
        return {
          fp: 'u11_1_sc15_' + pair[0].kind + '_' + pair[1].kind + '_' + a + '_' + b + '_' + (askFirst ? '0' : '1'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u1-l1',
          sourceTag: '수학익힘 유형',
          prompt: '그림에서 <b>' + target.name + '</b>만 세면 몇 ' + target.unit + '인가요?',
          speechText: '그림에서 ' + target.name + '만 세어 보면 몇 ' + target.unit + '인가요?',
          visual: {
            type: 'count-objects',
            rows: [
              { kind: pair[0].kind, count: a, color: pair[0].color },
              { kind: pair[1].kind, count: b, color: pair[1].color }
            ],
            perRow: 5,
            size: 'sm'
          },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: ans + target.unit,
          answerUnit: target.unit,
          hints: [
            '두 종류 중에서 ‘' + target.name + '’만 골라서 세어요.',
            target.name + '를 하나씩 짚으며 세어 보세요.',
            ans + target.unit + '예요!'
          ],
          explanation: '그림에서 ' + target.name + ko.j(target.name, '은/는') + ' 모두 ' + ans + target.unit + ' 있습니다.',
          parentTip: '여러 물건이 섞여 있을 때 묻는 물건만 따로 세는 연습은 문장제 이해의 기초입니다.'
        };
      }
    },
    {
      id: 'u11_1_lv2_word_to_num_1to5',
      lessonIds: ['1-1-u1-l1'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        const n = rng.int(1, 5);
        const name = rng.pick(NAMES);
        const useNative = rng.bool();
        const word = useNative ? READ_NATIVE[n] : READ_SINO[n];
        return {
          fp: 'u11_1_wtn15_' + name + '_' + n + '_' + (useNative ? 'nat' : 'sin'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u1-l1',
          sourceTag: '수학익힘 유형',
          prompt: name + ko.j(name, '이가/가') + ' 말한 수를 숫자로 써 보세요.',
          speechText: name + '가 ‘' + word + '’이라고 말했어요. 숫자로 얼마인가요?',
          visual: { type: 'formula-card', html: '💬 ' + name + ': “<b>' + word + '</b>”' },
          inputType: 'keypad',
          answer: String(n),
          answerDisplay: String(n),
          hints: [
            '‘' + word + '’에 알맞은 숫자를 떠올려 보세요.',
            '1부터 차례대로 세어 ‘' + word + '’가 몇 번째 수인지 찾아요.',
            '숫자로 ' + n + '이에요!'
          ],
          explanation: '‘' + word + '’' + ko.j(word, '은/는') + ' 숫자로 ' + n + '입니다.',
          parentTip: '소리로 들은 수(하나~다섯, 일~오)를 바로 숫자로 쓰는 연습을 해 보세요.'
        };
      }
    },
    {
      id: 'u11_1_lv2_read_pair_6to9',
      lessonIds: ['1-1-u1-l2'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.7,
      generate: function (rng, ctx) {
        const n = rng.int(6, 9);
        const ans = READ_NATIVE[n] + ', ' + READ_SINO[n];
        const allPairs = [];
        for (let i = 6; i <= 9; i++) {
          if (i !== n) {
            allPairs.push(READ_NATIVE[i] + ', ' + READ_SINO[i]);
            allPairs.push(READ_NATIVE[i] + ', ' + READ_SINO[n]);
            allPairs.push(READ_NATIVE[n] + ', ' + READ_SINO[i]);
          }
        }
        const choices = uniqueChoices(rng, ans, rng.shuffle(allPairs));
        return {
          fp: 'u11_1_rp69_' + n + '_' + choices.join('|'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u1-l2',
          sourceTag: '수학익힘 유형',
          prompt: '수 <b>' + n + '</b>을 읽는 두 가지 방법을 바르게 짝지은 것을 고르세요.',
          speechText: '수 ' + n + '을 읽는 두 가지 방법을 바르게 짝지은 것을 골라 보세요.',
          visual: { type: 'formula-card', html: '<b style="font-size:1.5em">' + n + '</b>' },
          inputType: 'choice',
          choices: choices,
          answer: ans,
          answerDisplay: ans,
          hints: [
            '6은 여섯·육, 7은 일곱·칠, 8은 여덟·팔, 9는 아홉·구예요.',
            n + ko.j(n, '은/는') + ' ‘' + READ_NATIVE[n] + '’ 또는 ‘' + READ_SINO[n] + '’라고 읽어요.',
            '정답은 ‘' + ans + '’이에요!'
          ],
          explanation: n + ko.j(n, '은/는') + ' ‘' + READ_NATIVE[n] + '’과 ‘' + READ_SINO[n] + '’ 두 가지로 읽습니다.',
          parentTip: '6(여섯/육)~9(아홉/구)의 두 가지 읽기를 번갈아 말하기 놀이를 해 보세요.'
        };
      }
    },
    {
      id: 'u11_1_lv2_select_count_6to9',
      lessonIds: ['1-1-u1-l2'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.7,
      generate: function (rng, ctx) {
        const pair = rng.sample(ITEMS, 2);
        const a = rng.int(6, 9);
        const b = rng.int(2, 5);
        const swap = rng.bool();
        const rows = swap
          ? [{ kind: pair[1].kind, count: b, color: pair[1].color }, { kind: pair[0].kind, count: a, color: pair[0].color }]
          : [{ kind: pair[0].kind, count: a, color: pair[0].color }, { kind: pair[1].kind, count: b, color: pair[1].color }];
        const target = pair[0];
        return {
          fp: 'u11_1_sc69_' + pair[0].kind + '_' + pair[1].kind + '_' + a + '_' + b + '_' + (swap ? '1' : '0'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u1-l2',
          sourceTag: '수학익힘 유형',
          prompt: '그림에서 <b>' + target.name + '</b>만 세면 모두 몇 ' + target.unit + '인가요?',
          speechText: '그림에서 ' + target.name + '만 세면 모두 몇 ' + target.unit + '인가요?',
          visual: { type: 'count-objects', rows: rows, perRow: 5, size: 'sm' },
          inputType: 'keypad',
          answer: String(a),
          answerDisplay: a + target.unit,
          answerUnit: target.unit,
          hints: [
            target.name + ' 줄만 살펴보세요.',
            '한 줄에 5' + target.unit + '씩 있어요. 나머지 ' + (a - 5) + target.unit + '를 이어 세어 보세요.',
            a + target.unit + '예요!'
          ],
          explanation: target.name + ko.j(target.name, '은/는') + ' 5' + target.unit + '와 ' + (a - 5) + target.unit + '이므로 모두 ' + a + target.unit + '입니다.',
          parentTip: '개수가 많을 때는 5개씩 끊어서 세는 습관이 정확도를 높여 줍니다.'
        };
      }
    },
    {
      id: 'u11_1_lv2_ordinal_back_or_lr',
      lessonIds: ['1-1-u1-l3'],
      level: 2,
      layoutWidth: 'full',
      printWeight: 1.8,
      generate: function (rng, ctx) {
        const total = rng.int(6, 9);
        const pool = rng.sample(ITEMS, total);
        const useLR = rng.bool();
        const fromEnd = rng.bool(); // true = 뒤/오른쪽, false = 앞/왼쪽
        const k = rng.int(2, total - 1);
        // dir:'left' -> index 0 is 앞/왼쪽, index total-1 is 뒤/오른쪽
        const idx = fromEnd ? (total - k) : (k - 1);
        const target = pool[idx];
        const dirWord = useLR ? (fromEnd ? '오른쪽' : '왼쪽') : (fromEnd ? '뒤' : '앞');
        const endLabels = useLR ? ['왼쪽', '오른쪽'] : ['앞', '뒤'];
        const distractors = pool.filter(function (it) { return it.kind !== target.kind; }).map(function (it) { return it.name; });
        const choices = uniqueChoices(rng, target.name, rng.shuffle(distractors));
        return {
          fp: 'u11_1_oblr_' + total + '_' + k + '_' + (useLR ? 'LR' : 'FB') + '_' + (fromEnd ? 'E' : 'S') + '_' + pool[0].kind + '_' + pool[total - 1].kind,
          lessonId: (ctx && ctx.lessonId) || '1-1-u1-l3',
          sourceTag: '수학익힘 유형',
          prompt: '<b>' + dirWord + '</b>에서 <b>' + ORDINALS[k] + '</b>에 있는 것은 무엇인가요?',
          speechText: dirWord + '에서 ' + ORDINALS[k] + '에 있는 것을 골라 보세요.',
          visual: {
            type: 'ordinal-line',
            items: pool.map(function (it) { return it.kind; }),
            dir: 'left',
            endLabels: endLabels,
            showArrow: !useLR
          },
          inputType: 'choice',
          choices: choices,
          answer: target.name,
          answerDisplay: target.name,
          hints: [
            '‘' + dirWord + '’ 글자가 적힌 쪽부터 첫째, 둘째… 세어 보세요.',
            dirWord + '에서 ' + k + '번째에 놓인 것을 찾아요.',
            target.name + '이에요!'
          ],
          explanation: dirWord + '에서부터 ' + ORDINALS[k] + '에 있는 것은 ' + target.name + '입니다.',
          parentTip: '‘왼쪽에서/오른쪽에서’와 ‘앞에서/뒤에서’ 문제를 번갈아 풀며 방향 감각을 익혀 주세요.'
        };
      }
    },
    {
      id: 'u11_1_lv2_ordinal_count_to',
      lessonIds: ['1-1-u1-l3'],
      level: 2,
      layoutWidth: 'full',
      printWeight: 1.8,
      generate: function (rng, ctx) {
        const total = rng.int(6, ANIMALS.length);
        const pool = rng.sample(ANIMALS, total);
        const k = rng.int(2, total);
        const markIdx = k - 1;
        return {
          fp: 'u11_1_oct_' + total + '_' + k + '_' + pool[markIdx].kind,
          lessonId: (ctx && ctx.lessonId) || '1-1-u1-l3',
          sourceTag: '수학익힘 유형',
          prompt: '앞에서부터 세어 표시된 동물(<b>' + pool[markIdx].name + '</b>)<b>까지</b>는 모두 몇 마리인가요?',
          speechText: '앞에서부터 표시된 동물까지는 모두 몇 마리인가요?',
          visual: {
            type: 'ordinal-line',
            items: pool.map(function (it) { return it.kind; }),
            dir: 'left',
            mark: markIdx,
            endLabels: ['앞', '뒤']
          },
          inputType: 'keypad',
          answer: String(k),
          answerDisplay: k + '마리',
          answerUnit: '마리',
          hints: [
            '앞에서부터 표시된 동물까지 한 마리씩 세어 보세요.',
            '앞에서 ' + ORDINALS[k] + '에 있으므로 그 앞의 동물도 모두 함께 세어요.',
            k + '마리예요!'
          ],
          explanation: '앞에서 ' + ORDINALS[k] + '에 있는 동물까지는 모두 ' + k + '마리입니다.',
          parentTip: '‘셋째’(순서)와 ‘셋째까지 3마리’(개수)의 차이를 말로 설명해 보게 하세요.'
        };
      }
    },
    {
      id: 'u11_1_lv2_reverse_strip',
      lessonIds: ['1-1-u1-l4'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        const len = rng.int(4, 6);
        const start = rng.int(len, 9); // e.g., start=9, len=5 -> 9,8,7,6,5
        const blankIdx = rng.int(0, len - 1);
        const ans = start - blankIdx;
        const cells = [];
        for (let i = 0; i < len; i++) {
          cells.push(i === blankIdx ? null : (start - i));
        }
        return {
          fp: 'u11_1_rs_' + start + '_' + len + '_' + blankIdx,
          lessonId: (ctx && ctx.lessonId) || '1-1-u1-l4',
          sourceTag: '수학익힘 유형',
          prompt: '거꾸로 센 수입니다. <b>?</b>에 알맞은 수는 얼마인가요?',
          speechText: start + '부터 거꾸로 센 수에서 빈칸에 알맞은 수는 얼마인가요?',
          visual: { type: 'number-strip', cells: cells, shape: 'circle' },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '오른쪽으로 갈수록 수가 1씩 작아지고 있어요.',
            start + '부터 거꾸로 세어 보세요.',
            ans + '이에요!'
          ],
          explanation: start + '부터 거꾸로 1씩 작아지게 세면 ?에 들어갈 수는 ' + ans + '입니다.',
          parentTip: '9, 8, 7, 6, 5, 4, 3, 2, 1 거꾸로 세기는 뺄셈의 기초가 됩니다.'
        };
      }
    },
    {
      id: 'u11_1_lv2_two_blanks_order',
      lessonIds: ['1-1-u1-l4'],
      level: 2,
      layoutWidth: 'full',
      printWeight: 1.7,
      generate: function (rng, ctx) {
        const start = rng.int(1, 4);
        const ticks = [];
        const b1 = rng.int(1, 2);
        const b2 = rng.int(3, 4);
        const askFirst = rng.bool();
        const targetIdx = askFirst ? b1 : b2;
        const ans = start + targetIdx;
        for (let i = 0; i < 6; i++) {
          if (i === b1) ticks.push({ label: String(start + i), blank: true, arrowLabel: '㉠', highlight: askFirst });
          else if (i === b2) ticks.push({ label: String(start + i), blank: true, arrowLabel: '㉡', highlight: !askFirst });
          else ticks.push({ label: String(start + i) });
        }
        const mark = askFirst ? '㉠' : '㉡';
        return {
          fp: 'u11_1_tbo_' + start + '_' + b1 + '_' + b2 + '_' + mark,
          lessonId: (ctx && ctx.lessonId) || '1-1-u1-l4',
          sourceTag: '수학익힘 유형',
          prompt: '수직선에서 <b>' + mark + '</b>에 알맞은 수는 얼마인가요?',
          speechText: '수직선에서 ' + mark + '에 알맞은 수는 얼마인가요?',
          visual: { type: 'number-line', ticks: ticks },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            start + '부터 차례대로 한 칸씩 세어 보세요.',
            '색칠된 ' + mark + ' 자리까지 수를 세어 봅니다.',
            ans + '이에요!'
          ],
          explanation: start + '부터 순서대로 세면 ' + mark + ' 자리는 ' + ans + '입니다.',
          parentTip: '빈칸이 여러 개 있어도 처음 수부터 차례로 세면 헷갈리지 않습니다.'
        };
      }
    },
    {
      id: 'u11_1_lv2_reverse_one_more_less',
      lessonIds: ['1-1-u1-l5'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        const sayMore = rng.bool();
        // sayMore: "n은 □보다 1만큼 더 큰 수" -> □ = n - 1
        // !sayMore: "n은 □보다 1만큼 더 작은 수" -> □ = n + 1
        const n = sayMore ? rng.int(2, 9) : rng.int(1, 8);
        const ans = sayMore ? (n - 1) : (n + 1);
        const rel = sayMore ? '1만큼 더 큰 수' : '1만큼 더 작은 수';
        return {
          fp: 'u11_1_roml_' + (sayMore ? 'M' : 'L') + '_' + n,
          lessonId: (ctx && ctx.lessonId) || '1-1-u1-l5',
          sourceTag: '수학익힘 유형',
          prompt: '□ 안에 알맞은 수를 써넣으세요.',
          speechText: n + '은 네모보다 ' + rel + '입니다. 네모 안에 알맞은 수는 얼마인가요?',
          visual: {
            type: 'formula-card',
            html: '<b>' + ko.w(n, '은/는') + '</b> <span class="inline-blank"></span> 보다 <b>' + rel + '</b>입니다.'
          },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            n + ko.j(n, '이/가') + ' □보다 ' + rel + '래요. 그럼 □는 ' + n + '보다 어떨까요?',
            sayMore ? ('□는 ' + n + '보다 1만큼 더 작은 수예요.') : ('□는 ' + n + '보다 1만큼 더 큰 수예요.'),
            ans + '이에요!'
          ],
          explanation: n + ko.j(n, '은/는') + ' ' + ans + '보다 ' + rel + '이므로 □는 ' + ans + '입니다.',
          parentTip: '문장을 반대로 읽어 “□는 ' + n + '보다 1만큼 더 ' + (sayMore ? '작은' : '큰') + ' 수”로 바꾸어 생각하게 해 주세요.'
        };
      }
    },
    {
      id: 'u11_1_lv2_both_neighbors',
      lessonIds: ['1-1-u1-l5'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.7,
      generate: function (rng, ctx) {
        const n = rng.int(2, 8);
        const askBigger = rng.bool();
        const targetWord = askBigger ? '1만큼 더 큰 수' : '1만큼 더 작은 수';
        const ans = askBigger ? (n + 1) : (n - 1);
        const name = rng.pick(NAMES);
        return {
          fp: 'u11_1_bn_' + n + '_' + (askBigger ? 'B' : 'S') + '_' + name,
          lessonId: (ctx && ctx.lessonId) || '1-1-u1-l5',
          sourceTag: '수학익힘 유형',
          prompt: name + ko.j(name, '이가/가') + ' 고른 수 카드 <b>' + n + '</b>보다 <b>' + targetWord + '</b>는 얼마인가요?',
          speechText: name + '가 고른 수 ' + n + '보다 ' + targetWord + '는 얼마인가요?',
          visual: { type: 'number-strip', cells: [n - 1, n, n + 1], highlight: [1], shape: 'box' },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '수 배열에서 ' + n + '의 왼쪽과 오른쪽 수를 보세요.',
            askBigger ? (n + ' 바로 오른쪽에 있는 수예요.') : (n + ' 바로 왼쪽에 있는 수예요.'),
            ans + '이에요!'
          ],
          explanation: n + '보다 ' + targetWord + '는 ' + ans + '입니다.',
          parentTip: '어떤 수의 양옆에 있는 두 수가 각각 1만큼 더 작은 수와 1만큼 더 큰 수임을 확인해 주세요.'
        };
      }
    },
    {
      id: 'u11_1_lv2_zero_strip',
      lessonIds: ['1-1-u1-l6'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        const reverse = rng.bool();
        const len = rng.int(4, 6);
        const cells = [];
        let blankIdx;
        if (reverse) {
          // len-1, len-2, ..., 0 (0 is at last index, or 1/0)
          blankIdx = rng.chance(0.75) ? (len - 1) : (len - 2);
          for (let i = 0; i < len; i++) cells.push(i === blankIdx ? null : (len - 1 - i));
        } else {
          // 0, 1, 2, ...
          blankIdx = rng.chance(0.75) ? 0 : 1;
          for (let i = 0; i < len; i++) cells.push(i === blankIdx ? null : i);
        }
        const ans = reverse ? (len - 1 - blankIdx) : blankIdx;
        return {
          fp: 'u11_1_zs_' + (reverse ? 'R' : 'F') + '_' + len + '_' + blankIdx,
          lessonId: (ctx && ctx.lessonId) || '1-1-u1-l6',
          sourceTag: '수학익힘 유형',
          prompt: (reverse ? '1씩 작아지는' : '1씩 커지는') + ' 수입니다. <b>?</b>에 알맞은 수는 얼마인가요?',
          speechText: '규칙을 보고 빈칸에 알맞은 수를 구해 보세요.',
          visual: { type: 'number-strip', cells: cells, shape: 'circle' },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '1보다 1만큼 더 작은 수는 무엇일까요?',
            '아무것도 없는 것을 나타내는 수예요.',
            ans + '이에요!'
          ],
          explanation: '1보다 1만큼 더 작은 수는 0이므로 ?에 알맞은 수는 ' + ans + '입니다.',
          parentTip: '0이 1보다 1만큼 더 작은 수라는 것을 수 배열로 확인해 주세요.'
        };
      }
    },
    {
      id: 'u11_1_lv2_zero_compare',
      lessonIds: ['1-1-u1-l6'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        const n = rng.int(1, 9);
        const zeroLeft = rng.bool();
        const left = zeroLeft ? 0 : n;
        const right = zeroLeft ? n : 0;
        const ans = left > right ? '>' : '<';
        return {
          fp: 'u11_1_zcmp_' + left + '_' + right,
          lessonId: (ctx && ctx.lessonId) || '1-1-u1-l6',
          sourceTag: '수학익힘 유형',
          prompt: '0과 ' + n + '의 크기를 비교하여 알맞은 기호를 고르세요.',
          speechText: left + '와 ' + right + '의 크기를 비교해 보세요.',
          visual: { type: 'compare-box', left: String(left), right: String(right) },
          inputType: 'compare',
          choices: ['>', '<'],
          answer: ans,
          answerDisplay: ans,
          hints: [
            '0은 아무것도 없는 수이고, ' + n + ko.j(n, '은/는') + ' ' + n + '개 있는 수예요.',
            n + ko.j(n, '이/가') + ' 0보다 더 커요.',
            left + ' ' + ans + ' ' + right + '예요!'
          ],
          explanation: '0은 아무것도 없으므로 ' + n + '보다 작습니다. 따라서 ' + left + ' ' + ans + ' ' + right + '입니다.',
          parentTip: '0도 크기를 비교할 수 있는 수이며 1~9보다 작다는 것을 알려 주세요.'
        };
      }
    },
    {
      id: 'u11_1_lv2_compare_sentence',
      lessonIds: ['1-1-u1-l7'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.7,
      generate: function (rng, ctx) {
        const a = rng.int(0, 9);
        let b = rng.int(0, 9);
        while (b === a) b = rng.int(0, 9);
        const big = Math.max(a, b);
        const small = Math.min(a, b);
        const askCorrect = rng.bool();
        let ans, wrong;
        if (askCorrect) {
          ans = a > b ? (a + ko.j(a, '은/는') + ' ' + b + '보다 큽니다.') : (a + ko.j(a, '은/는') + ' ' + b + '보다 작습니다.');
          wrong = a > b ? (a + ko.j(a, '은/는') + ' ' + b + '보다 작습니다.') : (a + ko.j(a, '은/는') + ' ' + b + '보다 큽니다.');
        } else {
          ans = big + ko.j(big, '은/는') + ' ' + small + '보다 작습니다.';
          wrong = big + ko.j(big, '은/는') + ' ' + small + '보다 큽니다.';
        }
        const extra1 = small + ko.j(small, '은/는') + ' ' + big + '과 같습니다.';
        const choices = uniqueChoices(rng, ans, [wrong, extra1]);
        return {
          fp: 'u11_1_cmps_' + a + '_' + b + '_' + (askCorrect ? 'T' : 'F'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u1-l7',
          sourceTag: '수학익힘 유형',
          prompt: '두 수 <b>' + a + '</b>와 <b>' + b + '</b>의 크기를 ' + (askCorrect ? '<b>바르게</b>' : '<b>잘못</b>') + ' 말한 것을 고르세요.',
          speechText: a + '와 ' + b + '의 크기를 ' + (askCorrect ? '바르게' : '잘못') + ' 말한 것을 골라 보세요.',
          visual: { type: 'number-strip', cells: [a, b], shape: 'box' },
          inputType: 'choice',
          choices: choices,
          answer: ans,
          answerDisplay: ans,
          hints: [
            big + ko.j(big, '이/가') + ' ' + small + '보다 더 큰 수예요.',
            askCorrect ? '맞는 문장을 찾아요.' : '틀리게 말한 문장을 찾아요.',
            '정답은 ‘' + ans + '’이에요!'
          ],
          explanation: big + ko.j(big, '은/는') + ' ' + small + '보다 크고, ' + small + ko.j(small, '은/는') + ' ' + big + '보다 작습니다.',
          parentTip: '‘큽니다’와 ‘작습니다’를 문장으로 끝까지 읽고 판단하게 해 주세요.'
        };
      }
    },
    {
      id: 'u11_1_lv2_most_least',
      lessonIds: ['1-1-u1-l7'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        const cards = rng.sample([0, 1, 2, 3, 4, 5, 6, 7, 8, 9], 4);
        const askMax = rng.bool();
        const ans = askMax ? Math.max.apply(null, cards) : Math.min.apply(null, cards);
        const word = askMax ? '가장 큰 수' : '가장 작은 수';
        return {
          fp: 'u11_1_ml_' + cards.join('-') + '_' + (askMax ? 'M' : 'm'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u1-l7',
          sourceTag: '수학익힘 유형',
          prompt: '수 카드 중에서 <b>' + word + '</b>는 얼마인가요?',
          speechText: '네 장의 수 카드 중에서 ' + word + '는 얼마인가요?',
          visual: { type: 'number-strip', cells: cards, shape: 'box' },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '0부터 9까지의 수의 순서를 떠올려 보세요.',
            askMax ? '9에 가장 가까운 큰 수를 찾아요.' : '0에 가장 가까운 작은 수를 찾아요.',
            ans + '이에요!'
          ],
          explanation: cards.join(', ') + ' 중에서 ' + word + '는 ' + ans + '입니다.',
          parentTip: '세 개 이상의 수를 비교할 때는 작은 수부터 차례대로 늘어놓아 보게 하세요.'
        };
      }
    },
    {
      id: 'u11_1_lv2_u8_missing_order',
      lessonIds: ['1-1-u1-l8'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        const start = rng.int(0, 4);
        const len = 6;
        const blankIdx = rng.int(1, 4);
        const ans = start + blankIdx;
        const cells = [];
        for (let i = 0; i < len; i++) cells.push(i === blankIdx ? null : (start + i));
        return {
          fp: 'u11_1_u8mo_' + start + '_' + blankIdx,
          lessonId: (ctx && ctx.lessonId) || '1-1-u1-l8',
          sourceTag: '수학익힘 유형',
          prompt: '0부터 9까지의 수를 순서대로 쓸 때 <b>?</b>에 알맞은 수는 얼마인가요?',
          speechText: '순서대로 쓴 수에서 빈칸에 알맞은 수는 얼마인가요?',
          visual: { type: 'number-strip', cells: cells, shape: 'box' },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            start + '부터 1씩 커지는 수예요.',
            (ans - 1) + ' 다음이고 ' + (ans + 1) + ' 앞의 수를 찾아요.',
            ans + '이에요!'
          ],
          explanation: (ans - 1) + '과 ' + (ans + 1) + ' 사이의 수는 ' + ans + '입니다.',
          parentTip: '0이 포함된 수의 순서도 자연스럽게 이어서 읽을 수 있게 해 주세요.'
        };
      }
    },
    {
      id: 'u11_1_lv2_u8_compare_count',
      lessonIds: ['1-1-u1-l8'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.7,
      generate: function (rng, ctx) {
        const pair = rng.sample(ITEMS, 2);
        const a = rng.int(2, 9);
        let b = rng.int(2, 9);
        while (b === a) b = rng.int(2, 9);
        const ans = a > b ? '>' : '<';
        return {
          fp: 'u11_1_u8cc_' + pair[0].kind + '_' + pair[1].kind + '_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '1-1-u1-l8',
          sourceTag: '수학익힘 유형',
          prompt: pair[0].name + '의 수와 ' + pair[1].name + '의 수를 세어 크기를 비교해 보세요.',
          speechText: pair[0].name + '의 수와 ' + pair[1].name + '의 수를 세어 크기를 비교해 보세요.',
          visual: {
            type: 'count-objects',
            rows: [
              { kind: pair[0].kind, count: a, color: pair[0].color },
              { kind: pair[1].kind, count: b, color: pair[1].color }
            ],
            perRow: 5,
            size: 'sm'
          },
          inputType: 'compare',
          choices: ['>', '<'],
          answer: ans,
          answerDisplay: a + ' ' + ans + ' ' + b,
          hints: [
            pair[0].name + ko.j(pair[0].name, '은/는') + ' ' + a + pair[0].unit + ', ' + pair[1].name + ko.j(pair[1].name, '은/는') + ' ' + b + pair[1].unit + '예요.',
            a + '와 ' + b + ' 중에서 더 큰 수 쪽으로 입을 벌려요.',
            a + ' ' + ans + ' ' + b + '예요!'
          ],
          explanation: pair[0].name + ' ' + a + pair[0].unit + '와 ' + pair[1].name + ' ' + b + pair[1].unit + '를 비교하면 ' + a + ' ' + ans + ' ' + b + '입니다.',
          parentTip: '그림을 보고 수를 센 뒤 기호(>, <)로 나타내는 2단계 활동입니다.'
        };
      }
    },
    /* ======================== LV.3 응용문제 (8종) ======================== */
    {
      id: 'u11_1_lv3_more_needed_1to5',
      lessonIds: ['1-1-u1-l1'],
      level: 3,
      layoutWidth: 'half',
      printWeight: 2.2,
      generate: function (rng, ctx) {
        const item = rng.pick(ITEMS);
        const have = rng.int(1, 4);
        const target = rng.int(have + 1, 5);
        const need = target - have;
        return {
          fp: 'u11_1_mn15_' + item.kind + '_' + have + '_' + target,
          lessonId: (ctx && ctx.lessonId) || '1-1-u1-l1',
          sourceTag: '응용',
          prompt: item.name + ko.j(item.name, '이/가') + ' 그림만큼 있습니다. <b>' + target + item.unit + '</b>가 되려면 몇 ' + item.unit + ' 더 있어야 할까요?',
          speechText: item.name + '가 ' + target + item.unit + '가 되려면 몇 ' + item.unit + ' 더 있어야 할까요?',
          visual: { type: 'count-objects', kind: item.kind, count: have, perRow: 5, size: 'md' },
          inputType: 'keypad',
          answer: String(need),
          answerDisplay: need + item.unit,
          answerUnit: item.unit,
          hints: [
            '지금 있는 ' + ko.w(item.name, '은/는') + ' ' + have + item.unit + '예요.',
            have + '부터 ' + target + '까지 손가락을 펴며 이어 세어 보세요.',
            need + item.unit + ' 더 있어야 해요!'
          ],
          explanation: have + '에서 ' + target + '까지 이어 세면 ' + need + '번 더 세므로 ' + need + item.unit + ' 더 있어야 합니다.',
          parentTip: '덧셈 기호 없이도 ‘이어 세기’로 부족한 개수를 자연스럽게 찾을 수 있어요.'
        };
      }
    },
    {
      id: 'u11_1_lv3_tenframe_empty_6to9',
      lessonIds: ['1-1-u1-l2'],
      level: 3,
      layoutWidth: 'half',
      printWeight: 2.2,
      generate: function (rng, ctx) {
        const item = rng.pick(ITEMS);
        const filled = rng.int(6, 9);
        const target = rng.int(6, 9);
        // target > filled 이 되도록 보정하거나, 전체 10칸/9칸 중 빈칸 대신 '10칸 틀에서 비어 있는 칸' 또는 '9까지 채우기'
        const have = rng.int(5, 8);
        const goal = rng.int(have + 1, 9);
        const diff = goal - have;
        return {
          fp: 'u11_1_te69_' + item.kind + '_' + have + '_' + goal,
          lessonId: (ctx && ctx.lessonId) || '1-1-u1-l2',
          sourceTag: '응용',
          prompt: '10칸 틀에 ' + item.name + ko.j(item.name, '이/가') + ' 놓여 있습니다. 모두 <b>' + goal + item.unit + '</b>가 되려면 몇 ' + item.unit + ' 더 놓아야 할까요?',
          speechText: '10칸 틀의 ' + item.name + '가 모두 ' + goal + item.unit + '가 되려면 몇 ' + item.unit + ' 더 놓아야 할까요?',
          visual: { type: 'ten-frame', filled: have, total: 10, kind: item.kind, color: item.color },
          inputType: 'keypad',
          answer: String(diff),
          answerDisplay: diff + item.unit,
          answerUnit: item.unit,
          hints: [
            '지금 10칸 틀에 ' + item.name + ko.j(item.name, '이/가') + ' ' + have + item.unit + ' 있어요.',
            have + ' 다음 수부터 ' + goal + '까지 빈칸을 손가락으로 세어 보세요.',
            diff + item.unit + ' 더 놓아야 해요!'
          ],
          explanation: have + item.unit + '에서 ' + goal + item.unit + '가 되려면 ' + diff + '칸을 더 채워야 합니다.',
          parentTip: '10칸 틀의 빈칸을 짚어 보며 목표 수까지 몇 칸이 더 필요한지 세어 보게 하세요.'
        };
      }
    },
    {
      id: 'u11_1_lv3_ordinal_both_ways',
      lessonIds: ['1-1-u1-l3'],
      level: 3,
      layoutWidth: 'full',
      printWeight: 2.3,
      generate: function (rng, ctx) {
        const total = rng.int(6, ANIMALS.length);
        const pool = rng.sample(ANIMALS, total);
        const frontOrd = rng.int(2, total - 1);
        const target = pool[frontOrd - 1];
        const backOrd = total - frontOrd + 1;
        const ans = ORDINALS[backOrd];
        const distractors = ORDINALS.slice(1, total + 1).filter(function (w) { return w !== ans; });
        const choices = uniqueChoices(rng, ans, rng.shuffle(distractors));
        return {
          fp: 'u11_1_obw_' + total + '_' + frontOrd + '_' + target.kind,
          lessonId: (ctx && ctx.lessonId) || '1-1-u1-l3',
          sourceTag: '응용',
          prompt: '<b>' + target.name + '</b>는 앞에서 <b>' + ORDINALS[frontOrd] + '</b>에 있습니다. <b>뒤</b>에서 세면 몇째인가요?',
          speechText: target.name + '는 앞에서 ' + ORDINALS[frontOrd] + '에 있습니다. 뒤에서 세면 몇째인가요?',
          visual: {
            type: 'ordinal-line',
            items: pool.map(function (it) { return it.kind; }),
            dir: 'left',
            endLabels: ['앞', '뒤']
          },
          inputType: 'choice',
          choices: choices,
          answer: ans,
          answerDisplay: ans,
          hints: [
            '먼저 그림에서 ' + target.name + '가 어디에 있는지 찾아요.',
            '이제 ‘뒤’ 글자가 있는 오른쪽 끝에서부터 첫째, 둘째… 세어 보세요.',
            '뒤에서 ' + ans + '예요!'
          ],
          explanation: '모두 ' + total + '마리 중에서 앞에서 ' + ORDINALS[frontOrd] + '인 ' + target.name + '는 뒤에서 세면 ' + ans + '입니다.',
          parentTip: '같은 위치라도 앞에서 셀 때와 뒤에서 셀 때 순서 말이 달라짐을 그림으로 확인해 주세요.'
        };
      }
    },
    {
      id: 'u11_1_lv3_between_count',
      lessonIds: ['1-1-u1-l4'],
      level: 3,
      layoutWidth: 'half',
      printWeight: 2.2,
      generate: function (rng, ctx) {
        const a = rng.int(1, 5);
        const gap = rng.int(2, 4); // a와 b 사이의 수 개수: 1~3개
        const b = a + gap;
        if (b > 9) return null;
        const betweenCnt = gap - 1;
        const betweenList = [];
        for (let x = a + 1; x < b; x++) betweenList.push(x);
        return {
          fp: 'u11_1_bc_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '1-1-u1-l4',
          sourceTag: '응용',
          prompt: '<b>' + a + '</b>부터 순서대로 세어 <b>' + b + '</b>까지 가려고 합니다. ' + a + '와 ' + b + ' <b>사이</b>에 있는 수는 모두 몇 개인가요?',
          speechText: a + '와 ' + b + ' 사이에 있는 수는 모두 몇 개인가요?',
          visual: { type: 'number-strip', cells: [a, null, b], shape: 'box' },
          inputType: 'keypad',
          answer: String(betweenCnt),
          answerDisplay: betweenCnt + '개',
          answerUnit: '개',
          hints: [
            a + '와 ' + b + '는 빼고, 그 사이에 들어가는 수만 세어요.',
            '사이에 있는 수는 ' + betweenList.join(', ') + '이에요.',
            '모두 ' + betweenCnt + '개예요!'
          ],
          explanation: a + '와 ' + b + ' 사이에 있는 수는 ' + betweenList.join(', ') + '이므로 모두 ' + betweenCnt + '개입니다.',
          parentTip: '‘~와 ~ 사이’에는 양 끝의 두 수를 포함하지 않는다는 점을 꼭 짚어 주세요.'
        };
      }
    },
    {
      id: 'u11_1_lv3_two_step_one_more',
      lessonIds: ['1-1-u1-l5'],
      level: 3,
      layoutWidth: 'half',
      printWeight: 2.3,
      generate: function (rng, ctx) {
        const name = rng.pick(NAMES);
        const secret = rng.int(2, 8);
        const askBiggerFirst = rng.bool();
        // askBiggerFirst: "이 수보다 1만큼 더 작은 수는 secret-1. 이 수보다 1만큼 더 큰 수는?" -> secret + 1
        // !askBiggerFirst: "이 수보다 1만큼 더 큰 수는 secret+1. 이 수보다 1만큼 더 작은 수는?" -> secret - 1
        const given = askBiggerFirst ? (secret - 1) : (secret + 1);
        const ans = askBiggerFirst ? (secret + 1) : (secret - 1);
        const clueText = askBiggerFirst
          ? ('① 이 수보다 <b>1만큼 더 작은 수</b>는 <b>' + given + '</b>입니다.<br>② 이 수보다 <b>1만큼 더 큰 수</b>는 얼마일까요?')
          : ('① 이 수보다 <b>1만큼 더 큰 수</b>는 <b>' + given + '</b>입니다.<br>② 이 수보다 <b>1만큼 더 작은 수</b>는 얼마일까요?');
        return {
          fp: 'u11_1_tsom_' + name + '_' + secret + '_' + (askBiggerFirst ? 'B' : 'S'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u1-l5',
          sourceTag: '응용',
          prompt: name + ko.j(name, '이가/가') + ' 생각한 수에 대한 설명을 읽고 답을 구해 보세요.',
          speechText: name + '가 생각한 수보다 ' + (askBiggerFirst ? '1만큼 더 작은 수는 ' + given + '입니다. 이 수보다 1만큼 더 큰 수는' : '1만큼 더 큰 수는 ' + given + '입니다. 이 수보다 1만큼 더 작은 수는') + ' 얼마일까요?',
          visual: { type: 'clue-box', title: name + '의 수 수수께끼', html: clueText },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '먼저 ①을 보고 ' + name + '가 생각한 수가 얼마인지 찾아요.',
            name + '가 생각한 수는 ' + secret + '이에요!',
            secret + '보다 ' + (askBiggerFirst ? '1만큼 더 큰 수' : '1만큼 더 작은 수') + '는 ' + ans + '이에요!'
          ],
          explanation: '①에서 생각한 수는 ' + secret + '이고, ' + secret + '보다 ' + (askBiggerFirst ? '1만큼 더 큰 수' : '1만큼 더 작은 수') + '는 ' + ans + '입니다.',
          parentTip: '두 단계 문제를 풀 때는 첫째 단서로 원래 수를 먼저 찾고, 둘째 질문을 해결하게 하세요.'
        };
      }
    },
    {
      id: 'u11_1_lv3_zero_word',
      lessonIds: ['1-1-u1-l6'],
      level: 3,
      layoutWidth: 'half',
      printWeight: 2.2,
      generate: function (rng, ctx) {
        const name = rng.pick(NAMES);
        const item = rng.pick([
          { kind: 'cookie', name: '쿠키', unit: '개' },
          { kind: 'candy', name: '사탕', unit: '개' },
          { kind: 'apple', name: '사과', unit: '개' },
          { kind: 'strawberry', name: '딸기', unit: '개' }
        ]);
        const total = rng.int(3, 8);
        const rem = rng.chance(0.65) ? 0 : rng.int(1, 2);
        const eaten = total - rem;
        return {
          fp: 'u11_1_zw_' + name + '_' + item.kind + '_' + total + '_' + eaten,
          lessonId: (ctx && ctx.lessonId) || '1-1-u1-l6',
          sourceTag: '응용',
          prompt: '접시에 ' + item.name + ko.j(item.name, '이/가') + ' <b>' + total + '개</b> 있었습니다. ' + name + ko.j(name, '이가/가') + ' <b>' + eaten + '개</b>를 먹었다면 남은 ' + ko.w(item.name, '은/는') + ' 몇 개인가요?',
          speechText: '접시에 ' + item.name + '가 ' + total + '개 있었는데 ' + name + '가 ' + eaten + '개를 먹으면 몇 개 남나요?',
          visual: { type: 'count-objects', kind: item.kind, count: total, crossed: eaten, perRow: 5, size: 'md' },
          inputType: 'keypad',
          answer: String(rem),
          answerDisplay: rem + '개',
          answerUnit: '개',
          hints: [
            '처음 ' + total + '개에서 먹은 ' + eaten + '개만큼 X 표시를 따라 지워 보아요.',
            rem === 0 ? '모두 먹어서 접시가 텅 비었어요!' : ('지우지 않고 남은 ' + item.name + '를 세어 보세요.'),
            rem + '개예요!'
          ],
          explanation: rem === 0
            ? (total + '개를 모두 먹어 아무것도 남지 않았으므로 0개입니다.')
            : (total + '개에서 ' + eaten + '개를 먹고 남은 ' + ko.w(item.name, '은/는') + ' ' + rem + '개입니다.'),
          parentTip: '가지고 있던 것을 전부 다 먹거나 쓰면 0개가 된다는 것을 생활 이야기로 익혀 주세요.'
        };
      }
    },
    {
      id: 'u11_1_lv3_compare_condition',
      lessonIds: ['1-1-u1-l7'],
      level: 3,
      layoutWidth: 'half',
      printWeight: 2.3,
      generate: function (rng, ctx) {
        const a = rng.int(0, 5);
        const b = rng.int(a + 3, 9);
        const askBig = rng.bool();
        const ans = askBig ? (b - 1) : (a + 1);
        const word = askBig ? '가장 큰 수' : '가장 작은 수';
        const candList = [];
        for (let x = a + 1; x < b; x++) candList.push(x);
        return {
          fp: 'u11_1_cc_' + a + '_' + b + '_' + (askBig ? 'B' : 'S'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u1-l7',
          sourceTag: '응용',
          prompt: '<b>' + a + '</b>보다 크고 <b>' + b + '</b>보다 작은 수 중에서 <b>' + word + '</b>는 얼마인가요?',
          speechText: a + '보다 크고 ' + b + '보다 작은 수 중에서 ' + word + '는 얼마인가요?',
          visual: {
            type: 'clue-box',
            title: '조건에 맞는 수 찾기',
            html: '① <b>' + a + '</b>보다 큽니다.<br>② <b>' + b + '</b>보다 작습니다.'
          },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            a + '보다 크고 ' + b + '보다 작은 수를 모두 떠올려 보세요.',
            '조건에 맞는 수는 ' + candList.join(', ') + '이에요.',
            '그중에서 ' + word + '는 ' + ans + '이에요!'
          ],
          explanation: a + '보다 크고 ' + b + '보다 작은 수는 ' + candList.join(', ') + '이고, 이 중 ' + word + '는 ' + ans + '입니다.',
          parentTip: '‘~보다 크고 ~보다 작은 수’를 먼저 모두 적은 뒤 가장 큰/작은 수를 고르게 하세요.'
        };
      }
    },
    {
      id: 'u11_1_lv3_u8_story',
      lessonIds: ['1-1-u1-l8'],
      level: 3,
      layoutWidth: 'half',
      printWeight: 2.3,
      generate: function (rng, ctx) {
        const pair = rng.sample(NAMES, 2);
        const n1 = pair[0], n2 = pair[1];
        const a = rng.int(2, 8);
        const more = rng.bool();
        const ans = more ? (a + 1) : (a - 1);
        const item = rng.pick(THINGS);
        const rel = more ? '1' + item.unit + ' 더 많이' : '1' + item.unit + ' 더 적게';
        return {
          fp: 'u11_1_u8st_' + n1 + '_' + n2 + '_' + a + '_' + (more ? 'M' : 'L') + '_' + item.kind,
          lessonId: (ctx && ctx.lessonId) || '1-1-u1-l8',
          sourceTag: '응용',
          prompt: n1 + ko.j(n1, '은/는') + ' ' + item.name + '를 <b>' + a + item.unit + '</b> 가지고 있고, ' + n2 + ko.j(n2, '은/는') + ' ' + n1 + '보다 <b>' + rel + '</b> 가지고 있습니다. ' + n2 + ko.j(n2, '이가/가') + ' 가진 ' + ko.w(item.name, '은/는') + ' 몇 ' + item.unit + '인가요?',
          speechText: n1 + '는 ' + item.name + '를 ' + a + item.unit + ' 가지고 있고, ' + n2 + '는 ' + n1 + '보다 ' + rel + ' 가지고 있습니다. ' + n2 + '가 가진 ' + item.name + '는 몇 ' + item.unit + '인가요?',
          visual: { type: 'count-objects', kind: item.kind, count: a, perRow: 5, size: 'md' },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: ans + item.unit,
          answerUnit: item.unit,
          hints: [
            n1 + '가 가진 ' + item.name + ' 수는 ' + a + item.unit + '예요.',
            more ? (a + '보다 1만큼 더 큰 수를 찾아요.') : (a + '보다 1만큼 더 작은 수를 찾아요.'),
            ans + item.unit + '예요!'
          ],
          explanation: a + '보다 ' + (more ? '1만큼 더 큰 수' : '1만큼 더 작은 수') + '는 ' + ans + '이므로 ' + ans + item.unit + '입니다.',
          parentTip: '‘1개 더 많이’는 1만큼 더 큰 수, ‘1개 더 적게’는 1만큼 더 작은 수와 같은 뜻입니다.'
        };
      }
    },
    /* ======================== LV.4 ★심화문제 (4종) ======================== */
    {
      id: 'u11_1_lv4_ordinal_hidden',
      lessonIds: ['1-1-u1-l3', '1-1-u1-l8'],
      level: 4,
      layoutWidth: 'half',
      printWeight: 2.6,
      generate: function (rng, ctx) {
        const name = rng.pick(NAMES);
        const frontOrd = rng.int(2, 5);
        const backOrd = rng.int(2, 5);
        const total = frontOrd + backOrd - 1;
        const frontPeople = frontOrd - 1;
        const backPeople = backOrd - 1;
        return {
          fp: 'u11_1_oh_' + name + '_' + frontOrd + '_' + backOrd,
          lessonId: (ctx && ctx.lessonId) || '1-1-u1-l8',
          sourceTag: '★심화',
          prompt: '친구들이 한 줄로 서 있습니다. ' + name + ko.j(name, '은/는') + ' <b>앞에서 ' + ORDINALS[frontOrd] + '</b>이고, <b>뒤에서 ' + ORDINALS[backOrd] + '</b>입니다. 줄을 선 친구는 모두 몇 명인가요?',
          speechText: name + '는 앞에서 ' + ORDINALS[frontOrd] + '이고 뒤에서 ' + ORDINALS[backOrd] + '입니다. 줄을 선 친구는 모두 몇 명인가요?',
          visual: {
            type: 'clue-box',
            title: '줄 서기 추론',
            html: '• ' + name + ': 앞에서 <b>' + ORDINALS[frontOrd] + '</b><br>• ' + name + ': 뒤에서 <b>' + ORDINALS[backOrd] + '</b>'
          },
          inputType: 'keypad',
          answer: String(total),
          answerDisplay: total + '명',
          answerUnit: '명',
          hints: [
            name + ' 앞에 몇 명이 서 있고, 뒤에 몇 명이 서 있는지 그려 보아요.',
            name + ' 앞에 ' + frontPeople + '명, 뒤에 ' + backPeople + '명이 서 있어요. ' + name + '도 꼭 함께 세어야 해요!',
            '모두 세어 보면 ' + total + '명이에요!'
          ],
          explanation: name + ' 앞에 ' + frontPeople + '명, ' + name + ' 1명, ' + name + ' 뒤에 ' + backPeople + '명이 서 있으므로 모두 ' + total + '명입니다.',
          parentTip: '동그라미를 그려 ‘나’를 가운데 표시한 뒤 앞쪽과 뒤쪽 사람 수를 세어 보게 하세요.'
        };
      }
    },
    {
      id: 'u11_1_lv4_count_all_cases',
      lessonIds: ['1-1-u1-l7', '1-1-u1-l8'],
      level: 4,
      layoutWidth: 'half',
      printWeight: 2.5,
      generate: function (rng, ctx) {
        const a = rng.int(0, 5);
        const b = rng.int(a + 3, 9);
        const list = [];
        for (let x = a + 1; x < b; x++) list.push(x);
        const ans = list.length;
        return {
          fp: 'u11_1_cac_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '1-1-u1-l8',
          sourceTag: '★심화',
          prompt: '<b>' + a + '</b>보다 크고 <b>' + b + '</b>보다 작은 수는 모두 몇 개인가요?',
          speechText: a + '보다 크고 ' + b + '보다 작은 수는 모두 몇 개인가요?',
          visual: {
            type: 'clue-box',
            title: '조건에 맞는 수 모두 찾기',
            html: '<b>' + a + '</b> &lt; □ &lt; <b>' + b + '</b><br>□ 안에 들어갈 수 있는 수의 개수는?'
          },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: ans + '개',
          answerUnit: '개',
          hints: [
            a + '와 ' + b + '는 들어가지 않아요. 그 사이의 수를 차례로 적어 보세요.',
            '들어갈 수 있는 수는 ' + list.join(', ') + '이에요.',
            '모두 ' + ans + '개예요!'
          ],
          explanation: a + '보다 크고 ' + b + '보다 작은 수는 ' + list.join(', ') + '이므로 모두 ' + ans + '개입니다.',
          parentTip: '부등호(a < □ < b)의 뜻을 이해하고, 양 끝의 수를 제외해 빠짐없이 세는 연습입니다.'
        };
      }
    },
    {
      id: 'u11_1_lv4_second_card',
      lessonIds: ['1-1-u1-l4', '1-1-u1-l7', '1-1-u1-l8'],
      level: 4,
      layoutWidth: 'half',
      printWeight: 2.5,
      generate: function (rng, ctx) {
        const cards = rng.sample([0, 1, 2, 3, 4, 5, 6, 7, 8, 9], 4);
        const sorted = cards.slice().sort(function (x, y) { return x - y; });
        const askSecondBig = rng.bool();
        const ans = askSecondBig ? sorted[2] : sorted[1];
        const word = askSecondBig ? '두 번째로 큰 수' : '두 번째로 작은 수';
        return {
          fp: 'u11_1_sc2_' + cards.join('-') + '_' + (askSecondBig ? 'B' : 'S'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u1-l8',
          sourceTag: '★심화',
          prompt: '네 장의 수 카드 중에서 <b>' + word + '</b>는 얼마인가요?',
          speechText: '네 장의 수 카드 중에서 ' + word + '는 얼마인가요?',
          visual: { type: 'number-strip', cells: cards, shape: 'box' },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '먼저 네 수를 작은 수부터 큰 수까지 차례대로 늘어놓아 보세요.',
            '작은 수부터 늘어놓으면 ' + sorted.join(', ') + ' 순서예요.',
            word + '는 ' + ans + '이에요!'
          ],
          explanation: '카드의 수를 작은 수부터 순서대로 놓으면 ' + sorted.join(', ') + '이므로 ' + word + '는 ' + ans + '입니다.',
          parentTip: '‘두 번째로 큰(작은) 수’를 찾을 때는 먼저 전체를 순서대로 정렬하는 습관을 들여 주세요.'
        };
      }
    },
    {
      id: 'u11_1_lv4_secret_number',
      lessonIds: ['1-1-u1-l5', '1-1-u1-l6', '1-1-u1-l8'],
      level: 4,
      layoutWidth: 'half',
      printWeight: 2.7,
      generate: function (rng, ctx) {
        const a = rng.int(0, 6);
        const b = a + 3; // 사이 수: a+1, a+2
        const c1 = a + 1;
        const c2 = a + 2;
        const pickFirst = rng.bool();
        const ans = pickFirst ? c1 : c2;
        const excluded = pickFirst ? c2 : c1;
        const useMoreClue = rng.bool(); // excluded는 (excluded-1)보다 1 큰 수 / (excluded+1)보다 1 작은 수
        const clue3 = useMoreClue
          ? ('③ <b>' + (excluded - 1) + '</b>보다 1만큼 더 큰 수가 아닙니다.')
          : ('③ <b>' + (excluded + 1) + '</b>보다 1만큼 더 작은 수가 아닙니다.');
        return {
          fp: 'u11_1_sn_' + a + '_' + (pickFirst ? '1' : '2') + '_' + (useMoreClue ? 'M' : 'L'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u1-l8',
          sourceTag: '★심화',
          prompt: '세 가지 조건을 모두 만족하는 수는 얼마인가요?',
          speechText: a + '보다 크고 ' + b + '보다 작은 수 중에서 세 번째 조건까지 만족하는 수를 찾아보세요.',
          visual: {
            type: 'clue-box',
            title: '비밀의 수 찾기',
            html: '① <b>' + a + '</b>보다 큽니다.<br>② <b>' + b + '</b>보다 작습니다.<br>' + clue3
          },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '①과 ②를 모두 만족하는 수는 ' + c1 + '과 ' + c2 + ' 두 개뿐이에요.',
            '③에서 ‘아니다’라고 한 수는 ' + excluded + '이에요.',
            '남은 수는 ' + ans + '이에요!'
          ],
          explanation: a + '보다 크고 ' + b + '보다 작은 수는 ' + c1 + ', ' + c2 + '인데, ③ 조건에 따라 ' + excluded + '이 아니므로 정답은 ' + ans + '입니다.',
          parentTip: '조건이 여러 개일 때는 한 가지씩 차례대로 지워 나가며 추론하는 재미를 느끼게 해 주세요.'
        };
      }
    }
  ];

  MathBank.engine.registerTemplates('1-1-u1', templates);
})(window);
