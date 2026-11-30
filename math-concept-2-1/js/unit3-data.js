/* =========================================================
   js/unit3-data.js · 3단원「덧셈과 뺄셈」전 9차시 + 단원 마무리 콘텐츠
   2022 개정 초등 수학 2-1 교과서(60~89쪽) · 수학익힘(33~52쪽) 기반
   ========================================================= */
(function (global) {
  'use strict';
  const MathApp = (global.MathApp = global.MathApp || {});

  const UNIT3_LESSONS = [
    /* =======================================================
       1차시 · 여러 가지 방법으로 덧셈을 해 볼까요 (1) (교 64~65 · 익 34~35)
       ======================================================= */
    {
      id: 'u3-l1',
      chapterId: 'ch3',
      order: 1,
      badge: '1차시',
      title: '여러 가지 방법으로 덧셈을 해 볼까요 (1)',
      pages: '교과서 64~65쪽 · 익힘 34~35쪽',
      summary: '받아올림이 있는 (두 자리 수)+(한 자리 수)를 여러 방법으로 계산해요.',
      labType: 'add-carry-lab',
      labTitle: '받아올림 수모형 합체 & 세로셈 연동기',
      concepts: [{ tag: '교과서 64~65쪽', title: '17 + 6 받아올림 덧셈', body: '일 모형 10개를 십 모형 1개로 받아올림해요.', formula: '17 + 6 = 23' }],
      labConfig: {
        presets: [{ a: 17, b: 6, label: '17 + 6' }, { a: 22, b: 9, label: '22 + 9' }, { a: 39, b: 8, label: '39 + 8' }],
        missions: [
          { id: 'm1', text: '17 + 6에서 일 모형 10개를 모아 받아올림해 보세요!' },
          { id: 'm2', text: '십 모형까지 합쳐 정답 23을 완성해 보세요!' }
        ]
      },
      checkQuestions: [
        {
          qid: 'u3-l1-c1',
          source: '교과서 64~65쪽',
          type: 'keypad',
          prompt: '물고기 <b>17마리</b>와 동생이 잡은 <b>6마리</b>를 합치면 모두 몇 마리일까요?',
          visual: { type: 'vertical-calc', a: 17, b: 6, op: '+', blankResult: true },
          answer: '23',
          explanation: '7 + 6 = 13에서 10을 받아올림하면 10 + 10 + 3 = 23마리입니다.'
        },
        {
          qid: 'u3-l1-c2',
          source: '교과서 65쪽 3번',
          type: 'keypad',
          prompt: '<b>22 + 9</b>를 계산해 보세요.',
          visual: { type: 'vertical-calc', a: 22, b: 9, op: '+', blankResult: true },
          answer: '31',
          explanation: '2 + 9 = 11이므로 십의 자리에 1을 받아올림하면 31입니다.'
        },
        {
          qid: 'u3-l1-c3',
          source: '교과서 65쪽 3번',
          type: 'keypad',
          prompt: '<b>8 + 39</b>는 얼마일까요?',
          visual: { type: 'vertical-calc', a: 39, b: 8, op: '+', blankResult: true },
          answer: '47',
          explanation: '39에 1을 더해 40을 만들고 남은 7을 더하면 47입니다.'
        },
        {
          qid: 'u3-l1-c4',
          source: '익힘 34쪽',
          type: 'choice',
          prompt: '<b>27 + 5</b>를 계산할 때 <b>10을 만들어 더하는</b> 바른 방법은?',
          choices: [
            '5를 3과 2로 나누어 27+3=30, 30+2=32',
            '5를 1과 4로 나누어 27+1=28, 28+4=31',
            '27에서 5를 빼서 22',
            '7+5=12이므로 212'
          ],
          answer: '5를 3과 2로 나누어 27+3=30, 30+2=32',
          explanation: '27에 3을 더하면 깔끔한 30이 되고, 남은 2를 더해 32가 됩니다.'
        }
      ],
      applyQuestions: [
        {
          qid: 'u3-l1-a1',
          source: '익힘 35쪽 · 문장제',
          type: 'keypad',
          prompt: '어제 <b>28쪽</b>까지 읽은 동화책을 오늘 <b>7쪽</b> 더 읽었어요. 모두 몇 쪽까지 읽었을까요?',
          visual: { type: 'vertical-calc', a: 28, b: 7, op: '+', blankResult: true },
          answer: '35',
          hints: [
            '28 + 7을 계산하면 돼요!',
            '28에 2를 먼저 더하면 30! 7에서 2를 썼으니 5가 남아요.',
            '30 + 5 = 35쪽이에요!'
          ],
          explanation: '28 + 7 = 35쪽입니다.'
        },
        {
          qid: 'u3-l1-a2',
          source: '익힘 35쪽 · 크기 비교',
          type: 'choice',
          prompt: '계산 결과가 <b>가장 큰 것</b>은 어느 것일까요?',
          choices: ['18 + 7', '24 + 5', '27 + 6', '19 + 9'],
          answer: '27 + 6',
          hints: [
            '네 식의 값을 차례대로 계산해 봐요.',
            '18+7=25, 24+5=29, 27+6=33, 19+9=28이에요.',
            '33이 가장 크므로 27 + 6이 정답이에요!'
          ],
          explanation: '27 + 6 = 33으로 가장 큽니다.'
        },
        {
          qid: 'u3-l1-a3',
          source: '익힘 35쪽 · 오류 찾기',
          type: 'choice',
          prompt: '친구가 <b>36 + 8 = 34</b>라고 잘못 계산했어요. 무엇을 빠뜨렸을까요?',
          choices: [
            '일의 자리에서 올라온 받아올림 1을 십의 자리에 안 더했어요',
            '6과 8을 잘못 더해서 4가 나왔어요',
            '십의 자리 3에서 1을 빼야 했어요',
            '잘못된 곳이 없어요'
          ],
          answer: '일의 자리에서 올라온 받아올림 1을 십의 자리에 안 더했어요',
          hints: [
            '6 + 8 = 14! 십의 자리로 1이 올라가야 해요.',
            '십의 자리는 3이 아니라 3 + 1 = 4가 되어 정답은 44예요!'
          ],
          explanation: '6 + 8 = 14에서 올라온 1을 십의 자리 3에 더해 44가 되어야 합니다.'
        }
      ]
    },

    /* =======================================================
       2차시 · 여러 가지 방법으로 덧셈을 해 볼까요 (2) (교 66~69 · 익 36~37)
       ======================================================= */
    {
      id: 'u3-l2',
      chapterId: 'ch3',
      order: 2,
      badge: '2차시',
      title: '여러 가지 방법으로 덧셈을 해 볼까요 (2)',
      pages: '교과서 66~69쪽 · 익힘 36~37쪽',
      summary: '받아올림이 있는 (두 자리 수)+(두 자리 수)를 여러 전략과 세로셈으로 풀어요.',
      labType: 'add-carry-lab',
      labTitle: '두 자리 수 받아올림 수모형 합체기',
      concepts: [{ tag: '교과서 66~69쪽', title: '28 + 19 · 18 + 24', body: '여러 가지 어림·가르기 방법과 세로셈 받아올림을 익혀요.', formula: '28 + 19 = 47 · 18 + 24 = 42' }],
      labConfig: {
        presets: [{ a: 18, b: 24, label: '18 + 24' }, { a: 28, b: 19, label: '28 + 19' }, { a: 27, b: 35, label: '27 + 35' }],
        missions: [
          { id: 'm1', text: '18 + 24에서 일 모형 10개를 십 모형 1개로 받아올림해 보세요!' },
          { id: 'm2', text: '십 모형까지 모두 합쳐 42를 완성해 보세요!' }
        ]
      },
      checkQuestions: [
        {
          qid: 'u3-l2-c1',
          source: '교과서 66쪽',
          type: 'keypad',
          prompt: '페트병을 내가 <b>28개</b>, 동생이 <b>19개</b> 모았어요. 모두 몇 개일까요?',
          visual: { type: 'vertical-calc', a: 28, b: 19, op: '+', blankResult: true },
          answer: '47',
          explanation: '28 + 20 = 48에서 1을 빼면 47개! 세로셈으로도 8+9=17(1 받아올림), 1+2+1=4 → 47입니다.'
        },
        {
          qid: 'u3-l2-c2',
          source: '교과서 68쪽 2번',
          type: 'keypad',
          prompt: '<b>27 + 35</b>를 계산해 보세요.',
          visual: { type: 'vertical-calc', a: 27, b: 35, op: '+', blankResult: true },
          answer: '62',
          explanation: '7 + 5 = 12(1 받아올림), 1 + 2 + 3 = 6이므로 62입니다.'
        },
        {
          qid: 'u3-l2-c3',
          source: '교과서 69쪽 4번',
          type: 'keypad',
          prompt: '<b>42 + 29</b>는 얼마일까요?',
          visual: { type: 'vertical-calc', a: 42, b: 29, op: '+', blankResult: true },
          answer: '71',
          explanation: '2 + 9 = 11(1 받아올림), 1 + 4 + 2 = 7이므로 71입니다.'
        },
        {
          qid: 'u3-l2-c4',
          source: '교과서 69쪽 4번',
          type: 'keypad',
          prompt: '<b>13 + 27</b>은 얼마일까요?',
          visual: { type: 'vertical-calc', a: 13, b: 27, op: '+', blankResult: true },
          answer: '40',
          explanation: '3 + 7 = 10이므로 일의 자리에 0을 쓰고 십의 자리에 1을 받아올림해 40이 됩니다.'
        }
      ],
      applyQuestions: [
        {
          qid: 'u3-l2-a1',
          source: '교과서 67쪽 · 여러 가지 방법',
          type: 'choice',
          prompt: '<b>38 + 29</b>를 "38을 40으로 바꾸어" 계산하면 어떤 식과 같을까요?',
          choices: ['40 + 27', '40 + 31', '40 + 29', '36 + 30'],
          answer: '40 + 27',
          hints: [
            '38이 40이 되려면 2를 더했어요.',
            '전체 합이 같아지려면 다른 수 29에서는 2를 빼야 해요!',
            '29 − 2 = 27이므로 40 + 27 (= 67)과 같아요!'
          ],
          explanation: '38에 2를 더했으므로 29에서 2를 빼면 40 + 27 = 67로 같아집니다.'
        },
        {
          qid: 'u3-l2-a2',
          source: '익힘 37쪽 · 세로셈 추론',
          type: 'keypad',
          prompt: '세로셈에서 <b>□</b> 안에 들어갈 알맞은 숫자는 무엇일까요?',
          visual: { type: 'vertical-calc', a: 26, b: '□7', op: '+', result: 63 },
          answer: '3',
          hints: [
            '일의 자리 6 + 7 = 13! 십의 자리로 1이 받아올림 되었어요!',
            '십의 자리는 받아올림 1 + 2 + □ = 6이 되어야 해요.',
            '3 + □ = 6이므로 □ = 3이에요!'
          ],
          explanation: '일의 자리 받아올림 1 + 2 + 3 = 6이므로 □는 3입니다. (26 + 37 = 63)'
        },
        {
          qid: 'u3-l2-a3',
          source: '익힘 37쪽 · 문장제',
          type: 'keypad',
          prompt: '재활용 상자에 캔이 <b>35개</b>, 유리병이 <b>48개</b> 있어요. 캔과 유리병은 모두 몇 개일까요?',
          visual: { type: 'vertical-calc', a: 35, b: 48, op: '+', blankResult: true },
          answer: '83',
          hints: [
            '35 + 48을 계산해 봐요.',
            '5 + 8 = 13 (십의 자리에 1 받아올림), 1 + 3 + 4 = 8!',
            '모두 83개예요!'
          ],
          explanation: '35 + 48 = 83개입니다.'
        }
      ]
    },

    /* =======================================================
       3차시 · 덧셈을 해 볼까요 (합이 100 이상) (교 70~71 · 익 38~39)
       ======================================================= */
    {
      id: 'u3-l3',
      chapterId: 'ch3',
      order: 3,
      badge: '3차시',
      title: '덧셈을 해 볼까요',
      pages: '교과서 70~71쪽 · 익힘 38~39쪽',
      summary: '십의 자리에서 백의 자리로 받아올림이 있는 덧셈을 계산해요.',
      labType: 'add-carry-lab',
      labTitle: '100이 넘는 덧셈 받아올림 합체기',
      concepts: [{ tag: '교과서 70~71쪽', title: '62 + 53 = 115', body: '십 모형 10개가 모이면 백 모형 1개(100)로 받아올림해요.', formula: '62 + 53 = 115' }],
      labConfig: {
        presets: [{ a: 62, b: 53, label: '62 + 53' }, { a: 73, b: 31, label: '73 + 31' }, { a: 68, b: 59, label: '68 + 59' }],
        missions: [
          { id: 'm1', text: '62 + 53에서 일의 자리를 먼저 합쳐 보세요!' },
          { id: 'm2', text: '십 모형 10개를 백 모형 1개(100)로 받아올림해 115를 완성하세요!' }
        ]
      },
      checkQuestions: [
        {
          qid: 'u3-l3-c1',
          source: '교과서 70~71쪽',
          type: 'keypad',
          prompt: '두 마을에 물고기가 <b>62마리</b>와 <b>53마리</b> 있어요. 모두 몇 마리일까요?',
          visual: { type: 'vertical-calc', a: 62, b: 53, op: '+', blankResult: true },
          answer: '115',
          explanation: '2 + 3 = 5, 60 + 50 = 110이므로 모두 115마리입니다.'
        },
        {
          qid: 'u3-l3-c2',
          source: '교과서 71쪽 3번',
          type: 'keypad',
          prompt: '<b>73 + 31</b>을 계산해 보세요.',
          visual: { type: 'vertical-calc', a: 73, b: 31, op: '+', blankResult: true },
          answer: '104',
          explanation: '3 + 1 = 4, 70 + 30 = 100이므로 104입니다. (십의 자리에 0을 꼭 써요!)'
        },
        {
          qid: 'u3-l3-c3',
          source: '교과서 71쪽 3번',
          type: 'keypad',
          prompt: '<b>68 + 59</b>를 계산해 보세요.',
          visual: { type: 'vertical-calc', a: 68, b: 59, op: '+', blankResult: true },
          answer: '127',
          explanation: '8 + 9 = 17(1 받아올림), 1 + 6 + 5 = 12(백의 자리로 1 받아올림) → 127입니다.'
        },
        {
          qid: 'u3-l3-c4',
          source: '교과서 71쪽 3번',
          type: 'keypad',
          prompt: '<b>55 + 94</b>는 얼마일까요?',
          visual: { type: 'vertical-calc', a: 55, b: 94, op: '+', blankResult: true },
          answer: '149',
          explanation: '5 + 4 = 9, 50 + 90 = 140이므로 149입니다.'
        }
      ],
      applyQuestions: [
        {
          qid: 'u3-l3-a1',
          source: '교과서 71쪽 3번',
          type: 'keypad',
          prompt: '<b>86 + 37</b>을 계산해 보세요.',
          visual: { type: 'vertical-calc', a: 86, b: 37, op: '+', blankResult: true },
          answer: '123',
          hints: [
            '일의 자리 6 + 7 = 13! 십의 자리에 1을 받아올림해요.',
            '십의 자리 1 + 8 + 3 = 12! 백의 자리에 1을 받아올림해요.',
            '정답은 123이에요!'
          ],
          explanation: '6 + 7 = 13, 10 + 80 + 30 = 120이므로 123입니다.'
        },
        {
          qid: 'u3-l3-a2',
          source: '익힘 39쪽 · 어림 추론',
          type: 'multi',
          prompt: '계산 결과가 <b>100보다 큰 식</b>을 <b>모두</b> 골라 보세요!<br/><div class="clue-list">• <b>가</b>: 48 + 35<br/>• <b>나</b>: 64 + 42<br/>• <b>다</b>: 57 + 49<br/>• <b>라</b>: 39 + 52</div>',
          options: ['가', '나', '다', '라'],
          answer: ['나', '다'],
          hints: [
            '십의 자리끼리 먼저 더해 100이 넘는지 살펴봐요.',
            '가는 83, 나는 106, 다는 106, 라는 91이에요!',
            '100보다 큰 식은 나와 다예요!'
          ],
          explanation: '나(106)와 다(106)가 100보다 큽니다. (가=83, 라=91)'
        },
        {
          qid: 'u3-l3-a3',
          source: '익힘 39쪽 · 문장제',
          type: 'keypad',
          prompt: '도서관 1층에 동화책이 <b>76권</b>, 2층에 <b>58권</b> 있어요. 동화책은 모두 몇 권일까요?',
          visual: { type: 'vertical-calc', a: 76, b: 58, op: '+', blankResult: true },
          answer: '134',
          hints: [
            '76 + 58을 세로셈으로 계산해 봐요.',
            '6 + 8 = 14 (1 받아올림), 1 + 7 + 5 = 13!',
            '모두 134권이에요!'
          ],
          explanation: '76 + 58 = 134권입니다.'
        }
      ]
    },

    /* =======================================================
       4차시 · 여러 가지 방법으로 뺄셈을 해 볼까요 (1) (교 72~73 · 익 40~41)
       ======================================================= */
    {
      id: 'u3-l4',
      chapterId: 'ch3',
      order: 4,
      badge: '4차시',
      title: '여러 가지 방법으로 뺄셈을 해 볼까요 (1)',
      pages: '교과서 72~73쪽 · 익힘 40~41쪽',
      summary: '받아내림이 있는 (두 자리 수)−(한 자리 수)를 여러 방법으로 계산해요.',
      labType: 'sub-borrow-lab',
      labTitle: '십 모형 풀기 받아내림 체험기',
      concepts: [{ tag: '교과서 72~73쪽', title: '23 − 5 = 18', body: '일 모형이 부족하면 십 모형 1개를 일 모형 10개로 풀어 빼요.', formula: '23 − 5 = 18' }],
      labConfig: {
        presets: [{ a: 23, b: 5, label: '23 − 5' }, { a: 32, b: 7, label: '32 − 7' }, { a: 26, b: 9, label: '26 − 9' }],
        missions: [
          { id: 'm1', text: '23 − 5에서 십 모형 1개를 일 모형 10개로 풀어 보세요!' },
          { id: 'm2', text: '5만큼 덜어 내어 정답 18을 확인해 보세요!' }
        ]
      },
      checkQuestions: [
        {
          qid: 'u3-l4-c1',
          source: '교과서 72~73쪽',
          type: 'keypad',
          prompt: '펭귄 <b>23마리</b> 중에서 <b>5마리</b>가 떠났어요. 남은 펭귄은 몇 마리일까요?',
          visual: { type: 'vertical-calc', a: 23, b: 5, op: '−', blankResult: true },
          answer: '18',
          explanation: '십 모형 1개를 일 모형 10개로 풀어 13 − 5 = 8, 남은 10과 합쳐 18마리입니다.'
        },
        {
          qid: 'u3-l4-c2',
          source: '교과서 73쪽 3번',
          type: 'keypad',
          prompt: '<b>32 − 7</b>을 계산해 보세요.',
          visual: { type: 'vertical-calc', a: 32, b: 7, op: '−', blankResult: true },
          answer: '25',
          explanation: '32를 20과 12로 나누어 12 − 7 = 5, 20 + 5 = 25입니다.'
        },
        {
          qid: 'u3-l4-c3',
          source: '교과서 73쪽 3번',
          type: 'keypad',
          prompt: '<b>26 − 9</b>는 얼마일까요?',
          visual: { type: 'vertical-calc', a: 26, b: 9, op: '−', blankResult: true },
          answer: '17',
          explanation: '26 − 10 = 16에서 1을 더하면 17! (또는 16 − 9 = 7, 10 + 7 = 17)'
        },
        {
          qid: 'u3-l4-c4',
          source: '익힘 41쪽 4번',
          type: 'keypad',
          prompt: '슬기는 책을 <b>23권</b>, 지아는 <b>6권</b> 빌렸어요. 슬기는 지아보다 책을 몇 권 더 빌렸을까요?',
          visual: { type: 'vertical-calc', a: 23, b: 6, op: '−', blankResult: true },
          answer: '17',
          explanation: '23 − 6 = 17권 더 빌렸습니다.'
        }
      ],
      applyQuestions: [
        {
          qid: 'u3-l4-a1',
          source: '익힘 41쪽 · 비교 문장제',
          type: 'keypad',
          prompt: '수찬이는 책을 <b>21권</b>, 지아는 <b>6권</b> 빌렸어요. 수찬이는 지아보다 몇 권 더 빌렸을까요?',
          visual: { type: 'vertical-calc', a: 21, b: 6, op: '−', blankResult: true },
          answer: '15',
          hints: [
            '"몇 권 더 빌렸을까요?"는 큰 수에서 작은 수를 빼면 돼요!',
            '21 − 6! 십의 자리 2에서 1을 빌려와 11 − 6 = 5!',
            '남은 십의 자리 1과 합쳐 15권이에요!'
          ],
          explanation: '21 − 6 = 15권입니다.'
        },
        {
          qid: 'u3-l4-a2',
          source: '익힘 40쪽 응용 · 수 카드',
          type: 'choice',
          prompt: '계산 결과가 <b>20보다 작은 식</b>은 어느 것일까요?',
          choices: ['25 − 8', '32 − 9', '28 − 7', '31 − 6'],
          answer: '25 − 8',
          hints: [
            '네 식을 각각 계산해 봐요.',
            '25−8=17, 32−9=23, 28−7=21, 31−6=25예요.',
            '20보다 작은 것은 17인 25 − 8이에요!'
          ],
          explanation: '25 − 8 = 17로 유일하게 20보다 작습니다.'
        },
        {
          qid: 'u3-l4-a3',
          source: '익힘 41쪽 4번 변형',
          type: 'keypad',
          prompt: '재이는 책을 <b>32권</b>, 세미는 <b>9권</b> 빌렸어요. 재이는 세미보다 몇 권 더 빌렸을까요?',
          visual: { type: 'vertical-calc', a: 32, b: 9, op: '−', blankResult: true },
          answer: '23',
          hints: [
            '32 − 9를 계산해요.',
            '32에서 10을 먼저 빼면 22, 너무 많이 뺀 1을 더하면 23!',
            '정답은 23권이에요!'
          ],
          explanation: '32 − 9 = 23권입니다.'
        }
      ]
    },

    /* =======================================================
       5차시 · 여러 가지 방법으로 뺄셈을 해 볼까요 (2) (교 74~77 · 익 42~43)
       ======================================================= */
    {
      id: 'u3-l5',
      chapterId: 'ch3',
      order: 5,
      badge: '5차시',
      title: '여러 가지 방법으로 뺄셈을 해 볼까요 (2)',
      pages: '교과서 74~77쪽 · 익힘 42~43쪽',
      summary: '받아내림이 있는 (몇십)−(두 자리 수)를 여러 전략과 세로셈으로 풀어요.',
      labType: 'sub-borrow-lab',
      labTitle: '(몇십) − (두 자리 수) 받아내림 풀기',
      concepts: [{ tag: '교과서 74~77쪽', title: '40 − 18 · 30 − 13', body: '일 모형이 0개일 때 십 모형 1개를 10개로 풀어 계산해요.', formula: '40 − 18 = 22 · 30 − 13 = 17' }],
      labConfig: {
        presets: [{ a: 30, b: 13, label: '30 − 13' }, { a: 40, b: 18, label: '40 − 18' }, { a: 50, b: 27, label: '50 − 27' }],
        missions: [
          { id: 'm1', text: '30 − 13에서 십 모형 1개를 일 모형 10개로 풀어 보세요!' },
          { id: 'm2', text: '13만큼 빼서 정답 17을 완성해 보세요!' }
        ]
      },
      checkQuestions: [
        {
          qid: 'u3-l5-c1',
          source: '교과서 74쪽',
          type: 'keypad',
          prompt: '우유갑을 펭이는 <b>40개</b>, 친구는 <b>18개</b> 모았어요. 펭이가 몇 개 더 모았을까요?',
          visual: { type: 'vertical-calc', a: 40, b: 18, op: '−', blankResult: true },
          answer: '22',
          explanation: '40 − 10 = 30, 30 − 8 = 22개입니다.'
        },
        {
          qid: 'u3-l5-c2',
          source: '교과서 77쪽 3번',
          type: 'keypad',
          prompt: '<b>30 − 13</b>을 계산해 보세요.',
          visual: { type: 'vertical-calc', a: 30, b: 13, op: '−', blankResult: true },
          answer: '17',
          explanation: '30을 20과 10으로 나누어 10 − 3 = 7, 20 − 10 = 10 → 17입니다.'
        },
        {
          qid: 'u3-l5-c3',
          source: '교과서 77쪽 4번',
          type: 'keypad',
          prompt: '<b>50 − 34</b>는 얼마일까요?',
          visual: { type: 'vertical-calc', a: 50, b: 34, op: '−', blankResult: true },
          answer: '16',
          explanation: '10 − 4 = 6, 40 − 30 = 10이므로 16입니다.'
        },
        {
          qid: 'u3-l5-c4',
          source: '익힘 43쪽 4번',
          type: 'keypad',
          prompt: '재이는 사탕을 <b>40개</b> 가지고 있어요. 슬기에게 <b>11개</b>를 주면 몇 개가 남을까요?',
          visual: { type: 'vertical-calc', a: 40, b: 11, op: '−', blankResult: true },
          answer: '29',
          explanation: '40 − 11 = 29개 남습니다.'
        }
      ],
      applyQuestions: [
        {
          qid: 'u3-l5-a1',
          source: '익힘 42쪽 1번 · 여러 가지 방법',
          type: 'choice',
          prompt: '<b>30 − 19</b>를 "19를 20으로 바꾸어" 밀어서 계산하면 어떤 식과 같을까요?',
          choices: ['31 − 20', '29 − 20', '30 − 20', '32 − 20'],
          answer: '31 − 20',
          hints: [
            '19가 20이 되려면 +1만큼 밀었어요.',
            '뺄셈에서는 두 수 모두 똑같이 +1만큼 밀어야 차가 변하지 않아요!',
            '30 + 1 = 31이므로 31 − 20 (= 11)과 같아요!'
          ],
          explanation: '두 수에 똑같이 1을 더해 31 − 20 = 11로 쉽게 구할 수 있습니다.'
        },
        {
          qid: 'u3-l5-a2',
          source: '익힘 43쪽 3번 · 모두 고르기',
          type: 'multi',
          prompt: '계산 결과가 <b>15보다 큰 식</b>을 <b>모두</b> 골라 보세요!<br/><div class="clue-list">• <b>가</b>: 60 − 38<br/>• <b>나</b>: 40 − 26<br/>• <b>다</b>: 50 − 27<br/>• <b>라</b>: 30 − 14</div>',
          options: ['가', '나', '다', '라'],
          answer: ['가', '다', '라'],
          hints: [
            '네 식을 차례대로 계산해 봐요.',
            '가=22, 나=14, 다=23, 라=16이에요!',
            '15보다 큰 식은 가, 다, 라 세 개예요!'
          ],
          explanation: '가(22), 다(23), 라(16)는 15보다 큽니다. (나=14)'
        },
        {
          qid: 'u3-l5-a3',
          source: '익힘 43쪽 5번 · 생활 문장제',
          type: 'keypad',
          prompt: '이번 달 <b>30일</b> 중 <b>16일</b> 동안 전등 끄기 절약을 실천했어요. 실천하지 못한 날은 며칠일까요?',
          visual: { type: 'vertical-calc', a: 30, b: 16, op: '−', blankResult: true },
          answer: '14',
          hints: [
            '전체 30일에서 실천한 16일을 빼면 돼요.',
            '30 − 16! 10 − 6 = 4, 20 − 10 = 10!',
            '14일이에요!'
          ],
          explanation: '30 − 16 = 14일입니다.'
        }
      ]
    },

    /* =======================================================
       6차시 · 뺄셈을 해 볼까요 (교 78~79 · 익 44~45)
       ======================================================= */
    {
      id: 'u3-l6',
      chapterId: 'ch3',
      order: 6,
      badge: '6차시',
      title: '뺄셈을 해 볼까요',
      pages: '교과서 78~79쪽 · 익힘 44~45쪽',
      summary: '받아내림이 있는 (두 자리 수)−(두 자리 수)를 세로셈으로 정확히 계산해요.',
      labType: 'sub-borrow-lab',
      labTitle: '두 자리 수 받아내림 세로셈 연동기',
      concepts: [{ tag: '교과서 78~79쪽', title: '54 − 26 = 28', body: '십의 자리에서 1을 받아내림하여 일의 자리부터 계산해요.', formula: '54 − 26 = 28' }],
      labConfig: {
        presets: [{ a: 54, b: 26, label: '54 − 26' }, { a: 65, b: 18, label: '65 − 18' }, { a: 73, b: 49, label: '73 − 49' }],
        missions: [
          { id: 'm1', text: '54 − 26에서 십 모형 1개를 일 모형 10개로 풀어 보세요!' },
          { id: 'm2', text: '26만큼 빼서 정답 28을 완성해 보세요!' }
        ]
      },
      checkQuestions: [
        {
          qid: 'u3-l6-c1',
          source: '교과서 78~79쪽',
          type: 'keypad',
          prompt: '펭이 마을 펭귄 <b>54마리</b>는 이웃 마을 <b>26마리</b>보다 몇 마리 더 많을까요?',
          visual: { type: 'vertical-calc', a: 54, b: 26, op: '−', blankResult: true },
          answer: '28',
          explanation: '14 − 6 = 8, 40 − 20 = 20이므로 28마리 더 많습니다.'
        },
        {
          qid: 'u3-l6-c2',
          source: '교과서 79쪽 3번',
          type: 'keypad',
          prompt: '<b>42 − 23</b>을 계산해 보세요.',
          visual: { type: 'vertical-calc', a: 42, b: 23, op: '−', blankResult: true },
          answer: '19',
          explanation: '12 − 3 = 9, 30 − 20 = 10이므로 19입니다.'
        },
        {
          qid: 'u3-l6-c3',
          source: '교과서 79쪽 3번',
          type: 'keypad',
          prompt: '<b>65 − 18</b>은 얼마일까요?',
          visual: { type: 'vertical-calc', a: 65, b: 18, op: '−', blankResult: true },
          answer: '47',
          explanation: '15 − 8 = 7, 50 − 10 = 40이므로 47입니다.'
        },
        {
          qid: 'u3-l6-c4',
          source: '교과서 79쪽 3번',
          type: 'keypad',
          prompt: '<b>73 − 49</b>는 얼마일까요?',
          visual: { type: 'vertical-calc', a: 73, b: 49, op: '−', blankResult: true },
          answer: '24',
          explanation: '13 − 9 = 4, 60 − 40 = 20이므로 24입니다.'
        }
      ],
      applyQuestions: [
        {
          qid: 'u3-l6-a1',
          source: '익힘 45쪽 3번 · 바르게 고치기',
          type: 'keypad',
          prompt: '친구가 <b>95 − 27 = 78</b>이라고 잘못 계산했어요. 바르게 계산한 정답은 얼마일까요?',
          visual: { type: 'vertical-calc', a: 95, b: 27, op: '−', blankResult: true },
          answer: '68',
          hints: [
            '친구는 십의 자리 9에서 1을 빌려주고 줄이지 않았어요!',
            '9 → 8로 줄여서 8 − 2 = 6이 되어야 해요.',
            '15 − 7 = 8, 8 − 2 = 6 → 바른 답은 68이에요!'
          ],
          explanation: '십의 자리 9에서 1을 받아내림했으므로 8 − 2 = 6, 정답은 68입니다.'
        },
        {
          qid: 'u3-l6-a2',
          source: '익힘 45쪽 4번 · 수 카드 추론',
          type: 'choice',
          prompt: '세로셈에서 <b>□</b> 안에 들어갈 알맞은 숫자 카드는 어느 것일까요?',
          visual: { type: 'vertical-calc', a: 65, b: '□8', op: '−', result: 27 },
          choices: ['3', '4', '5'],
          answer: '3',
          hints: [
            '일의 자리 5에서 8을 뺄 수 없어 십의 자리 6에서 1을 빌려와 5가 되었어요!',
            '십의 자리는 5 − □ = 2가 되어야 해요.',
            '5 − 3 = 2이므로 □ = 3이에요! (65 − 38 = 27)'
          ],
          explanation: '6에서 1을 받아내림해 5가 되었으므로 5 − 3 = 2, □는 3입니다.'
        },
        {
          qid: 'u3-l6-a3',
          source: '익힘 44쪽 2번 · 차가 같은 식',
          type: 'choice',
          prompt: '<b>44 − 18</b>과 계산 결과가 <b>같은 식</b>은 어느 것일까요?',
          choices: ['73 − 47', '52 − 25', '33 − 15', '44 − 17'],
          answer: '73 − 47',
          hints: [
            '먼저 44 − 18을 계산해 봐요 (44 − 18 = 26).',
            '각 보기를 계산해 26이 나오는 식을 찾아요.',
            '73 − 47 = 26으로 똑같아요!'
          ],
          explanation: '44 − 18 = 26이고, 73 − 47 = 26으로 같습니다.'
        }
      ]
    },

    /* =======================================================
       7차시 · 세 수의 계산을 해 볼까요 (교 80~81 · 익 46~47)
       ======================================================= */
    {
      id: 'u3-l7',
      chapterId: 'ch3',
      order: 7,
      badge: '7차시',
      title: '세 수의 계산을 해 볼까요',
      pages: '교과서 80~81쪽 · 익힘 46~47쪽',
      summary: '덧셈과 뺄셈이 섞인 세 수의 식을 앞에서부터 차례대로 계산해요.',
      labType: 'three-num-train',
      labTitle: '세 수의 계산 ①→② 순서 체험판',
      concepts: [{ tag: '교과서 80~81쪽', title: '앞에서부터 차례대로 ① → ②!', body: '앞의 두 수를 먼저 계산하고, 그 결과에 세 번째 수를 계산해요.', formula: '15 + 19 − 21 = 13' }],
      labConfig: {
        missions: [
          { id: 'm1', text: '① 앞의 두 수 먼저 계산하기 버튼을 눌러 보세요!' },
          { id: 'm2', text: '② 남은 수 이어서 계산하기로 최종 답을 완성하세요!' }
        ]
      },
      checkQuestions: [
        {
          qid: 'u3-l7-c1',
          source: '교과서 80쪽',
          type: 'keypad',
          prompt: '북극곰 <b>15마리</b>에 <b>19마리</b>가 더 왔다가 <b>21마리</b>가 떠났어요. 남은 북극곰은 몇 마리일까요?',
          visual: { type: 'three-step-calc', n1: 15, op1: '+', n2: 19, op2: '−', n3: 21 },
          answer: '13',
          explanation: '① 15 + 19 = 34, ② 34 − 21 = 13마리입니다.'
        },
        {
          qid: 'u3-l7-c2',
          source: '교과서 81쪽 2번',
          type: 'keypad',
          prompt: '펭귄 <b>35마리</b> 중 <b>17마리</b>가 떠났다가 <b>16마리</b>가 돌아왔어요. 지금 펭귄은 몇 마리일까요?',
          visual: { type: 'three-step-calc', n1: 35, op1: '−', n2: 17, op2: '+', n3: 16 },
          answer: '34',
          explanation: '① 35 − 17 = 18, ② 18 + 16 = 34마리입니다.'
        },
        {
          qid: 'u3-l7-c3',
          source: '교과서 81쪽 3번',
          type: 'keypad',
          prompt: '<b>12 + 18 − 15</b>를 계산해 보세요.',
          visual: { type: 'three-step-calc', n1: 12, op1: '+', n2: 18, op2: '−', n3: 15 },
          answer: '15',
          explanation: '① 12 + 18 = 30, ② 30 − 15 = 15입니다.'
        },
        {
          qid: 'u3-l7-c4',
          source: '교과서 81쪽 3번',
          type: 'keypad',
          prompt: '<b>26 − 17 + 14</b>는 얼마일까요?',
          visual: { type: 'three-step-calc', n1: 26, op1: '−', n2: 17, op2: '+', n3: 14 },
          answer: '23',
          explanation: '① 26 − 17 = 9, ② 9 + 14 = 23입니다.'
        }
      ],
      applyQuestions: [
        {
          qid: 'u3-l7-a1',
          source: '익힘 47쪽 4번 · 문장제',
          type: 'keypad',
          prompt: '참새 <b>36마리</b>가 있었는데 <b>16마리</b>가 새로 날아왔고, 그 뒤 <b>14마리</b>가 날아갔어요. 남은 참새는 몇 마리일까요?',
          visual: { type: 'three-step-calc', n1: 36, op1: '+', n2: 16, op2: '−', n3: 14 },
          answer: '38',
          hints: [
            '식으로 쓰면 36 + 16 − 14예요.',
            '① 36 + 16 = 52!',
            '② 52 − 14 = 38마리예요!'
          ],
          explanation: '36 + 16 = 52, 52 − 14 = 38마리입니다.'
        },
        {
          qid: 'u3-l7-a2',
          source: '익힘 47쪽 5번 · 결과 비교',
          type: 'choice',
          prompt: '두 친구 중 <b>계산 결과가 더 큰 친구</b>는 누구일까요?<br/><div class="clue-list">• <b>수찬</b>: 37에서 18을 빼고 11을 더했어.<br/>• <b>연우</b>: 27에 18을 더하고 11을 뺐어.</div>',
          choices: ['연우', '수찬', '두 친구가 똑같아요'],
          answer: '연우',
          hints: [
            '수찬: 37 − 18 + 11을 계산해 봐요 (19 + 11 = 30).',
            '연우: 27 + 18 − 11을 계산해 봐요 (45 − 11 = 34).',
            '34가 30보다 크므로 연우가 더 커요!'
          ],
          explanation: '수찬은 30, 연우는 34이므로 연우의 계산 결과가 더 큽니다.'
        },
        {
          qid: 'u3-l7-a3',
          source: '익힘 47쪽 6번 · 가장 큰 결과 만들기',
          type: 'keypad',
          prompt: '세 수 <b>28, 15, 13</b>으로 <b>28 + □ − △</b> 식을 만들어 계산 결과가 <b>가장 크게</b> 하려면 답은 얼마일까요?',
          answer: '30',
          hints: [
            '결과가 가장 크려면 더하는 수(□)는 크게, 빼는 수(△)는 작게 놓아야 해요!',
            '15와 13 중 큰 15를 더하고 작은 13을 빼요 → 28 + 15 − 13!',
            '28 + 15 = 43, 43 − 13 = 30이에요!'
          ],
          explanation: '28 + 15 − 13 = 43 − 13 = 30이 가장 큰 결과입니다.'
        }
      ]
    },

    /* =======================================================
       8차시 · 덧셈과 뺄셈의 관계를 식으로 나타내 볼까요 (교 82~83 · 익 48~49)
       ======================================================= */
    {
      id: 'u3-l8',
      chapterId: 'ch3',
      order: 8,
      badge: '8차시',
      title: '덧셈과 뺄셈의 관계를 식으로 나타내 볼까요',
      pages: '교과서 82~83쪽 · 익힘 48~49쪽',
      summary: '덧셈식을 뺄셈식으로, 뺄셈식을 덧셈식으로 바꾸어 나타내요.',
      labType: 'relation-board',
      labTitle: '띠 그림 덧셈↔뺄셈 4짝꿍 관계판',
      concepts: [{ tag: '교과서 82~83쪽', title: '덧셈식 1개 ⇄ 뺄셈식 2개!', body: '전체와 두 부분의 관계를 알면 덧셈식과 뺄셈식을 자유롭게 바꿀 수 있어요.', formula: '7 + 3 = 10  ⇄  10 − 3 = 7, 10 − 7 = 3' }],
      labConfig: {
        missions: [
          { id: 'm1', text: '띠 그림 아래 덧셈식 버튼을 눌러 확인해 보세요!' },
          { id: 'm2', text: '뺄셈식 버튼도 눌러 짝꿍 식을 모두 체험해 보세요!' }
        ]
      },
      checkQuestions: [
        {
          qid: 'u3-l8-c1',
          source: '교과서 82쪽',
          type: 'choice',
          prompt: '덧셈식 <b>7 + 3 = 10</b>을 <b>뺄셈식</b>으로 바르게 나타낸 것은 어느 것일까요?',
          visual: { type: 'tape-diagram', whole: 10, partA: 7, partB: 3, wholeLabel: '전체 10', labelA: '7', labelB: '3' },
          choices: ['10 − 3 = 7', '7 − 3 = 10', '3 − 7 = 10', '10 − 7 = 13'],
          answer: '10 − 3 = 7',
          explanation: '전체 10에서 한 부분 3을 빼면 나머지 부분 7이 됩니다. (10 − 7 = 3도 맞아요!)'
        },
        {
          qid: 'u3-l8-c2',
          source: '교과서 83쪽 2번',
          type: 'choice',
          prompt: '뺄셈식 <b>12 − 5 = 7</b>을 <b>덧셈식</b>으로 바르게 나타낸 것은?',
          visual: { type: 'tape-diagram', whole: 12, partA: 5, partB: 7, wholeLabel: '전체 12', labelA: '5', labelB: '7' },
          choices: ['5 + 7 = 12', '12 + 5 = 7', '12 + 7 = 5', '7 + 7 = 12'],
          answer: '5 + 7 = 12',
          explanation: '두 부분 5와 7을 더하면 전체 12가 됩니다. (5 + 7 = 12, 7 + 5 = 12)'
        },
        {
          qid: 'u3-l8-c3',
          source: '익힘 48쪽 2번',
          type: 'keypad',
          prompt: '<b>15 + 8 = 23</b>의 관계를 이용해 <b>23 − 15</b>의 값을 바로 구해 보세요.',
          visual: { type: 'tape-diagram', whole: 23, partA: 15, partB: 8 },
          answer: '8',
          explanation: '15 + 8 = 23이므로 전체 23에서 15를 빼면 나머지 8이 됩니다.'
        },
        {
          qid: 'u3-l8-c4',
          source: '익힘 48쪽 3번',
          type: 'keypad',
          prompt: '<b>21 − 12 = 9</b>의 관계를 이용해 <b>12 + 9</b>의 값을 바로 구해 보세요.',
          visual: { type: 'tape-diagram', whole: 21, partA: 12, partB: 9 },
          answer: '21',
          explanation: '21 − 12 = 9이므로 12와 9를 더하면 전체 21이 됩니다.'
        }
      ],
      applyQuestions: [
        {
          qid: 'u3-l8-a1',
          source: '익힘 49쪽 4번 · 관계 추론',
          type: 'keypad',
          prompt: '<b>18 + 25 = 43</b>을 보고 <b>□ − 25 = 18</b>에서 □ 안에 알맞은 수를 구해 보세요.',
          visual: { type: 'tape-diagram', whole: '□', partA: 18, partB: 25 },
          answer: '43',
          hints: [
            '뺄셈식의 맨 앞 □는 가장 큰 "전체" 수예요!',
            '두 부분 18과 25를 더한 전체 수는 얼마인가요?',
            '18 + 25 = 43이므로 □ = 43이에요!'
          ],
          explanation: '18 + 25 = 43이므로 43 − 25 = 18입니다.'
        },
        {
          qid: 'u3-l8-a2',
          source: '익힘 49쪽 6번 · 수 카드 3장 고르기',
          type: 'choice',
          prompt: '수 카드 <b>5, 7, 12, 19</b> 중 세 장으로 <b>만들 수 없는 식</b>은 어느 것일까요?',
          choices: ['5 + 12 = 19', '5 + 7 = 12', '7 + 12 = 19', '19 − 7 = 12'],
          answer: '5 + 12 = 19',
          hints: [
            '각 식이 실제로 맞는지 하나씩 확인해 봐요!',
            '5 + 7 = 12 (O), 7 + 12 = 19 (O), 19 − 7 = 12 (O).',
            '5 + 12 = 17이지 19가 아니에요!'
          ],
          explanation: '5 + 12 = 17이므로 "5 + 12 = 19"는 만들 수 없습니다.'
        },
        {
          qid: 'u3-l8-a3',
          source: '익힘 49쪽 4번 ②',
          type: 'keypad',
          prompt: '<b>22 − 9 = 13</b>을 보고, <b>13 + □ = 22</b>에서 □ 안에 들어갈 수는 얼마일까요?',
          visual: { type: 'tape-diagram', whole: 22, partA: 13, partB: '□' },
          answer: '9',
          hints: [
            '22, 13, 9 세 수가 한 짝꿍이에요!',
            '13과 9를 더하면 22가 돼요.',
            '□ = 9예요!'
          ],
          explanation: '22 − 9 = 13의 덧셈 짝꿍 식은 13 + 9 = 22이므로 □ = 9입니다.'
        }
      ]
    },

    /* =======================================================
       9차시 · □가 사용된 식을 만들고 □의 값을 구해 볼까요 (교 84~85 · 익 50~51)
       ======================================================= */
    {
      id: 'u3-l9',
      chapterId: 'ch3',
      order: 9,
      badge: '9차시',
      title: '□가 사용된 식을 만들고 □의 값을 구해 볼까요',
      pages: '교과서 84~85쪽 · 익힘 50~51쪽',
      summary: '모르는 수를 □로 두고 덧셈식·뺄셈식을 만들어 □의 값을 구해요.',
      labType: 'box-solver-lab',
      labTitle: '□ 구하기 바둑돌 & 띠 그림 체험판',
      concepts: [{ tag: '교과서 84~85쪽', title: '5 + □ = 9 · 12 − □ = 9', body: '모르는 수를 □로 나타내어 식을 세우고 덧셈·뺄셈 관계로 □를 구해요.', formula: '5 + □ = 9 → □ = 4 · 12 − □ = 9 → □ = 3' }],
      labConfig: {
        missions: [
          { id: 'm1', text: '덧셈식 5 + □ = 9에서 □를 늘려 정답 4를 맞춰 보세요!' },
          { id: 'm2', text: '뺄셈식 12 − □ = 9를 골라 □의 값 3을 맞춰 보세요!' }
        ]
      },
      checkQuestions: [
        {
          qid: 'u3-l9-c1',
          source: '교과서 84쪽',
          type: 'keypad',
          prompt: '물고기 <b>5마리</b>에 □마리를 더 가져와 <b>9마리</b>가 되었어요. <b>5 + □ = 9</b>에서 □의 값은?',
          visual: { type: 'tape-diagram', whole: 9, partA: 5, partB: '□', wholeLabel: '전체 9', labelA: '처음 5', labelB: '더 온 □' },
          answer: '4',
          explanation: '5 + □ = 9이므로 □ = 9 − 5 = 4입니다.'
        },
        {
          qid: 'u3-l9-c2',
          source: '교과서 85쪽 2번',
          type: 'keypad',
          prompt: '새우 <b>12마리</b> 중 □마리가 없어져 <b>9마리</b>만 남았어요. <b>12 − □ = 9</b>에서 □의 값은?',
          visual: { type: 'tape-diagram', whole: 12, partA: 9, partB: '□', wholeLabel: '처음 12', labelA: '남은 9', labelB: '없어진 □' },
          answer: '3',
          explanation: '12 − □ = 9이므로 □ = 12 − 9 = 3입니다.'
        },
        {
          qid: 'u3-l9-c3',
          source: '교과서 85쪽 3번',
          type: 'keypad',
          prompt: '띠 그림에 알맞은 식 <b>6 + □ = 14</b>에서 □의 값은 얼마일까요?',
          visual: { type: 'tape-diagram', whole: 14, partA: 6, partB: '□' },
          answer: '8',
          explanation: '전체 14에서 6을 빼면 □ = 14 − 6 = 8입니다.'
        },
        {
          qid: 'u3-l9-c4',
          source: '익힘 50쪽 1번',
          type: 'choice',
          prompt: '펭귄 <b>9마리</b>에 몇 마리가 더 와서 <b>12마리</b>가 되었어요. 더 온 펭귄을 □로 하여 바르게 세운 식은?',
          choices: ['9 + □ = 12', '12 + 9 = □', '9 − □ = 12', '□ − 9 = 12'],
          answer: '9 + □ = 12',
          explanation: '처음 9마리에 □마리가 더해져 12마리가 되었으므로 "9 + □ = 12"입니다. (□ = 3)'
        }
      ],
      applyQuestions: [
        {
          qid: 'u3-l9-a1',
          source: '익힘 51쪽 4번 · 같은 □ 찾기',
          type: 'choice',
          prompt: '<b>9 + □ = 14</b>와 □ 안에 들어갈 수가 <b>같은 식</b>은 어느 것일까요?',
          choices: ['11 − □ = 6', '12 − □ = 5', '6 + □ = 13', '15 − □ = 8'],
          answer: '11 − □ = 6',
          hints: [
            '먼저 9 + □ = 14에서 □를 구해 봐요 (14 − 9 = 5).',
            '보기 중에서 □ = 5인 식을 찾아요!',
            '11 − 5 = 6이므로 "11 − □ = 6"의 □도 5예요!'
          ],
          explanation: '9 + 5 = 14와 11 − 5 = 6 모두 □ = 5입니다.'
        },
        {
          qid: 'u3-l9-a2',
          source: '익힘 51쪽 5번 · 버스 문장제',
          type: 'keypad',
          prompt: '버스에 <b>5명</b>이 타고 출발했는데 정류장에서 □명이 더 타서 <b>12명</b>이 되었어요. 정류장에서 탄 사람은 몇 명일까요?',
          visual: { type: 'tape-diagram', whole: 12, partA: 5, partB: '□', wholeLabel: '지금 12명', labelA: '처음 5명', labelB: '더 탄 □명' },
          answer: '7',
          hints: [
            '식으로 쓰면 5 + □ = 12예요.',
            '뺄셈식으로 바꾸어 □ = 12 − 5를 계산해요!',
            '12 − 5 = 7명이에요!'
          ],
          explanation: '5 + □ = 12이므로 □ = 12 − 5 = 7명입니다.'
        },
        {
          qid: 'u3-l9-a3',
          source: '익힘 51쪽 6번 · 병뚜껑 문장제',
          type: 'keypad',
          prompt: '병뚜껑 <b>17개</b> 중에서 □개를 사용하여 작품을 만들었더니 <b>8개</b>가 남았어요. 사용한 병뚜껑은 몇 개일까요?',
          visual: { type: 'tape-diagram', whole: 17, partA: 8, partB: '□', wholeLabel: '처음 17개', labelA: '남은 8개', labelB: '사용한 □개' },
          answer: '9',
          hints: [
            '식으로 쓰면 17 − □ = 8이에요.',
            '전체 17에서 남은 8을 빼면 사용한 개수가 나와요!',
            '17 − 8 = 9개예요!'
          ],
          explanation: '17 − □ = 8이므로 □ = 17 − 8 = 9개입니다.'
        }
      ]
    },

    /* =======================================================
       단원 마무리 · 수학이랑 확인해요 (교 86~87 · 익 52)
       ======================================================= */
    {
      id: 'u3-rev',
      chapterId: 'ch3',
      order: 10,
      badge: '단원 마무리',
      title: '3단원 종합 확인 · 덧셈과 뺄셈',
      pages: '교과서 86~87쪽 · 익힘 52쪽',
      summary: '받아올림 덧셈, 받아내림 뺄셈, 세 수의 계산, 관계식과 □까지 한 번에 확인해요!',
      isReview: true,
      applyQuestions: [
        {
          qid: 'u3-rev-1',
          source: '교과서 86쪽 1번',
          type: 'keypad',
          prompt: '<b>56 + 18</b>을 계산해 보세요.',
          visual: { type: 'vertical-calc', a: 56, b: 18, op: '+', blankResult: true },
          answer: '74',
          hints: ['6 + 8 = 14 (1 받아올림)', '1 + 5 + 1 = 7 → 74!'],
          explanation: '56 + 18 = 74입니다.'
        },
        {
          qid: 'u3-rev-2',
          source: '교과서 86쪽 1번',
          type: 'keypad',
          prompt: '<b>62 + 43</b>을 계산해 보세요.',
          visual: { type: 'vertical-calc', a: 62, b: 43, op: '+', blankResult: true },
          answer: '105',
          hints: ['2 + 3 = 5, 60 + 40 = 100!', '십의 자리 0을 꼭 써서 105예요!'],
          explanation: '62 + 43 = 105입니다.'
        },
        {
          qid: 'u3-rev-3',
          source: '교과서 86쪽 1번',
          type: 'keypad',
          prompt: '<b>75 − 27</b>을 계산해 보세요.',
          visual: { type: 'vertical-calc', a: 75, b: 27, op: '−', blankResult: true },
          answer: '48',
          hints: ['십의 자리 7을 6으로 줄이고 15 − 7 = 8!', '6 − 2 = 4 → 48!'],
          explanation: '75 − 27 = 48입니다.'
        },
        {
          qid: 'u3-rev-4',
          source: '교과서 86쪽 2번',
          type: 'keypad',
          prompt: '세 수의 계산 <b>27 + 19 − 16</b>의 값은 얼마일까요?',
          visual: { type: 'three-step-calc', n1: 27, op1: '+', n2: 19, op2: '−', n3: 16 },
          answer: '30',
          hints: ['① 27 + 19 = 46!', '② 46 − 16 = 30!'],
          explanation: '27 + 19 = 46, 46 − 16 = 30입니다.'
        },
        {
          qid: 'u3-rev-5',
          source: '교과서 86쪽 3번',
          type: 'choice',
          prompt: '아래 띠 그림으로 만들 수 <b>없는</b> 식은 어느 것일까요?',
          visual: { type: 'tape-diagram', whole: 24, partA: 16, partB: 8 },
          choices: ['16 − 8 = 24', '16 + 8 = 24', '24 − 8 = 16', '24 − 16 = 8'],
          answer: '16 − 8 = 24',
          hints: ['16과 8을 더하면 24, 24에서 8이나 16을 빼면 나머지 부분!', '16 − 8은 8이지 24가 아니에요.'],
          explanation: '16 − 8 = 8이므로 "16 − 8 = 24"는 틀린 식입니다.'
        },
        {
          qid: 'u3-rev-6',
          source: '교과서 87쪽 5번 · 암호 풀기',
          type: 'choice',
          prompt: '네 식을 계산해 암호 글자를 차례로 이어 보세요!<br/><div class="clue-list">① 29 + 19 = ? &nbsp; ② 51 − 27 = ?<br/>③ 33 + 12 − 17 = ? &nbsp; ④ 56 − 37 + 12 = ?<br/>🔑 <b>48=자 · 24=연 · 28=보 · 31=호 · 36=존</b></div>',
          choices: ['자연보호', '자연보존', '자보호연', '연자보호'],
          answer: '자연보호',
          hints: [
            '① 29+19=48(자), ② 51−27=24(연)!',
            '③ 33+12−17 = 45−17 = 28(보), ④ 56−37+12 = 19+12 = 31(호)!',
            '글자를 차례로 이으면 "자연보호"예요!'
          ],
          explanation: '①48(자) · ②24(연) · ③28(보) · ④31(호) → 암호는 "자연보호"입니다!'
        }
      ]
    }
  ];

  MathApp.curriculum.registerLessons(UNIT3_LESSONS);
})(window);
