/* =========================================================
   js/unit2-data.js · 2단원「여러 가지 도형」전 6차시 + 단원 마무리 콘텐츠
   2022 개정 초등 수학 2-1 교과서(32~59쪽) · 수학익힘(19~32쪽) 기반
   ========================================================= */
(function (global) {
  'use strict';
  const MathApp = (global.MathApp = global.MathApp || {});

  const UNIT2_LESSONS = [
    /* =======================================================
       1차시 · 삼각형을 알아보고 찾아볼까요 (교과서 36~39쪽 · 익힘 20~21쪽)
       ======================================================= */
    {
      id: 'u2-l1',
      chapterId: 'ch2',
      order: 1,
      badge: '1차시',
      title: '삼각형을 알아보고 찾아볼까요',
      pages: '교과서 36~39쪽 · 익힘 20~21쪽',
      summary: '곧은 선 3개로 둘러싸인 삼각형을 알고 변과 꼭짓점을 찾아요.',
      labType: 'geoboard-tri',
      labTitle: '점판에 나만의 삼각형 그리기',
      concepts: [
        {
          tag: '교과서 36~37쪽',
          title: '삼각형은 변 3개, 꼭짓점 3개!',
          body: '곧은 선 3개로 둘러싸인 도형을 삼각형이라고 합니다.',
          formula: '삼각형: 변 3개 · 꼭짓점 3개'
        }
      ],
      labConfig: {
        missions: [
          { id: 'm1', text: '점판에서 점 3개를 톡톡 눌러 나만의 삼각형을 완성해 보세요!' },
          { id: 'm2', text: '✨ 변·꼭짓점 반짝 확인 버튼을 눌러 3개씩 세어 보세요!' }
        ]
      },
      checkQuestions: [
        {
          qid: 'u2-l1-c1',
          source: '교과서 37쪽 · 익힘 20쪽 2번',
          type: 'keypad',
          prompt: '삼각형은 곧은 선인 <b>변</b>이 몇 개 있을까요?',
          visual: { type: 'shape-diagram', kind: 'triangle-parts', size: 120 },
          answer: '3',
          explanation: '삼각형은 곧은 선 3개로 둘러싸여 있으므로 변이 3개입니다.'
        },
        {
          qid: 'u2-l1-c2',
          source: '교과서 37쪽 · 익힘 20쪽 2번',
          type: 'choice',
          prompt: '삼각형에서 곧은 선 2개가 만나는 뾰족한 점을 무엇이라고 부를까요?',
          visual: { type: 'shape-diagram', kind: 'triangle-parts', size: 120 },
          choices: ['꼭짓점', '변', '가운데점', '모서리'],
          answer: '꼭짓점',
          explanation: '도형에서 곧은 선 2개가 만나는 점을 "꼭짓점"이라고 합니다.'
        },
        {
          qid: 'u2-l1-c3',
          source: '교과서 39쪽 · 익힘 20쪽 1번',
          type: 'choice',
          prompt: '다음 중에서 <b>삼각형</b>은 어느 것일까요?',
          visual: {
            type: 'shape-gallery',
            items: [
              { tag: '가', kind: 'curved-tri' },
              { tag: '나', kind: 'open-tri' },
              { tag: '다', kind: 'triangle-tilted' },
              { tag: '라', kind: 'quad-square' }
            ]
          },
          choices: ['가', '나', '다', '라'],
          answer: '다',
          explanation: '가는 굽은 선이 있고, 나는 끝이 열려 있고, 라는 변이 4개예요. 곧은 선 3개로 닫힌 "다"가 삼각형입니다!'
        },
        {
          qid: 'u2-l1-c4',
          source: '교과서 39쪽',
          type: 'ox',
          prompt: '삼각형은 기울어져 있거나 길쭉해도 곧은 선 3개로 둘러싸여 있으면 모두 삼각형입니다.',
          visual: {
            type: 'shape-diagram',
            items: [
              { kind: 'triangle', label: '삼각형' },
              { kind: 'triangle-right', label: '세운 모양' },
              { kind: 'triangle-tilted', label: '기울어진 모양' }
            ],
            size: 76
          },
          answer: 'O',
          explanation: '맞아요! 방향이나 크기가 달라도 곧은 선 3개로 닫혀 있으면 모두 삼각형이에요.'
        }
      ],
      applyQuestions: [
        {
          qid: 'u2-l1-a1',
          source: '익힘 21쪽 4번 · 모두 찾기',
          type: 'multi',
          prompt: '다음 도형 중에서 <b>삼각형</b>을 <b>모두</b> 골라 보세요!',
          visual: {
            type: 'shape-gallery',
            items: [
              { tag: '가', kind: 'triangle' },
              { tag: '나', kind: 'curved-tri' },
              { tag: '다', kind: 'triangle-right' },
              { tag: '라', kind: 'open-tri' },
              { tag: '마', kind: 'triangle-tilted' },
              { tag: '바', kind: 'circle' }
            ]
          },
          options: ['가', '나', '다', '라', '마', '바'],
          answer: ['가', '다', '마'],
          hints: [
            '곧은 선 3개가 빈틈없이 이어져 있는 도형만 찾아봐요.',
            '나는 아래가 굽어 있고, 라는 끝이 열려 있고, 바는 둥근 원이에요.',
            '가, 다, 마 세 가지가 모두 삼각형이에요!'
          ],
          explanation: '가, 다, 마는 모두 곧은 선 3개로 둘러싸인 삼각형입니다.'
        },
        {
          qid: 'u2-l1-a2',
          source: '교과서 39쪽 응용 · 이유 설명',
          type: 'choice',
          prompt: '아래 그림의 도형이 <b>삼각형이 아닌 이유</b>로 알맞은 것은 무엇일까요?',
          visual: { type: 'shape-diagram', kind: 'curved-tri', size: 110 },
          choices: [
            '굽은 선이 있기 때문이에요',
            '크기가 너무 작기 때문이에요',
            '곧은 선이 4개이기 때문이에요',
            '색깔이 빨간색이기 때문이에요'
          ],
          answer: '굽은 선이 있기 때문이에요',
          hints: [
            '도형의 아래쪽 선을 자세히 살펴보세요!',
            '곧은 선인가요, 둥글게 휘어진 굽은 선인가요?',
            '삼각형은 3개의 선이 모두 곧은 선이어야 해요!'
          ],
          explanation: '아래쪽 선이 굽은 선이므로 삼각형이 아닙니다.'
        },
        {
          qid: 'u2-l1-a3',
          source: '익힘 20쪽 응용 · 변과 꼭짓점',
          type: 'keypad',
          prompt: '삼각형 모양의 깃발이 <b>2개</b> 있어요. 삼각형 2개의 <b>꼭짓점</b>은 모두 몇 개일까요?',
          visual: {
            type: 'shape-diagram',
            items: [
              { kind: 'triangle', label: '깃발 1' },
              { kind: 'triangle', label: '깃발 2' }
            ],
            size: 86
          },
          answer: '6',
          hints: [
            '삼각형 1개에는 꼭짓점이 몇 개 있나요?',
            '삼각형 1개에 꼭짓점이 3개 있어요.',
            '3개와 3개를 더하면 모두 6개예요!'
          ],
          explanation: '삼각형 1개에 꼭짓점이 3개이므로 2개이면 3 + 3 = 6개입니다.'
        }
      ]
    },

    /* =======================================================
       2차시 · 사각형을 알아보고 찾아볼까요 (교과서 40~43쪽 · 익힘 22~23쪽)
       ======================================================= */
    {
      id: 'u2-l2',
      chapterId: 'ch2',
      order: 2,
      badge: '2차시',
      title: '사각형을 알아보고 찾아볼까요',
      pages: '교과서 40~43쪽 · 익힘 22~23쪽',
      summary: '곧은 선 4개로 둘러싸인 사각형을 알고 여러 모양의 사각형을 찾아요.',
      labType: 'geoboard-quad',
      labTitle: '점판에 여러 가지 사각형 그리기',
      concepts: [
        {
          tag: '교과서 40~41쪽',
          title: '사각형은 변 4개, 꼭짓점 4개!',
          body: '곧은 선 4개로 둘러싸인 도형을 사각형이라고 합니다.',
          formula: '사각형: 변 4개 · 꼭짓점 4개'
        }
      ],
      labConfig: {
        missions: [
          { id: 'm1', text: '점판에서 점 4개를 이어 나만의 사각형을 그려 보세요!' },
          { id: 'm2', text: '예시 버튼에서 "기울어진 사각형"을 눌러 확인해 보세요!' }
        ]
      },
      checkQuestions: [
        {
          qid: 'u2-l2-c1',
          source: '교과서 41쪽 · 익힘 22쪽 2번',
          type: 'keypad',
          prompt: '사각형의 <b>꼭짓점</b>은 모두 몇 개일까요?',
          visual: { type: 'shape-diagram', kind: 'quad-parts', size: 120 },
          answer: '4',
          explanation: '사각형은 곧은 선 4개가 만나므로 변이 4개, 꼭짓점도 4개입니다.'
        },
        {
          qid: 'u2-l2-c2',
          source: '교과서 43쪽 · 익힘 22쪽 1번',
          type: 'choice',
          prompt: '다음 중에서 <b>사각형이 아닌 것</b>은 어느 것일까요?',
          visual: {
            type: 'shape-gallery',
            items: [
              { tag: '가', kind: 'quad-square' },
              { tag: '나', kind: 'quad-tilted' },
              { tag: '다', kind: 'curved-quad' },
              { tag: '라', kind: 'quad-trapezoid' }
            ]
          },
          choices: ['가', '나', '다', '라'],
          answer: '다',
          explanation: '"다"는 오른쪽 선이 굽은 선이므로 사각형이 아닙니다. 나, 라처럼 기울어지거나 모양이 달라도 곧은 선 4개로 닫혀 있으면 모두 사각형이에요!'
        },
        {
          qid: 'u2-l2-c3',
          source: '교과서 43쪽',
          type: 'ox',
          prompt: '아래 그림처럼 기울어져 있어도 곧은 선 4개로 둘러싸여 있으면 사각형입니다.',
          visual: { type: 'shape-diagram', kind: 'quad-tilted', size: 108 },
          answer: 'O',
          explanation: '맞아요! 변이 4개, 꼭짓점이 4개인 닫힌 도형이므로 사각형입니다.'
        },
        {
          qid: 'u2-l2-c4',
          source: '익힘 22쪽 응용',
          type: 'choice',
          prompt: '삼각형과 사각형을 비교할 때, <b>사각형</b>은 삼각형보다 변이 몇 개 더 많을까요?',
          visual: {
            type: 'shape-diagram',
            items: [
              { kind: 'triangle', label: '삼각형 (변 3개)' },
              { kind: 'quad-square', label: '사각형 (변 4개)' }
            ],
            size: 86
          },
          choices: ['1개 더 많아요', '2개 더 많아요', '3개 더 많아요', '똑같아요'],
          answer: '1개 더 많아요',
          explanation: '삼각형은 변이 3개, 사각형은 변이 4개이므로 사각형이 1개 더 많습니다.'
        }
      ],
      applyQuestions: [
        {
          qid: 'u2-l2-a1',
          source: '익힘 23쪽 4번 · 모두 찾기',
          type: 'multi',
          prompt: '다음 중에서 <b>사각형</b>을 <b>모두</b> 골라 보세요!',
          visual: {
            type: 'shape-gallery',
            items: [
              { tag: '가', kind: 'quad-rect' },
              { tag: '나', kind: 'pentagon' },
              { tag: '다', kind: 'quad-para' },
              { tag: '라', kind: 'open-quad' },
              { tag: '마', kind: 'quad-tilted' },
              { tag: '바', kind: 'triangle' }
            ]
          },
          options: ['가', '나', '다', '라', '마', '바'],
          answer: ['가', '다', '마'],
          hints: [
            '곧은 선이 딱 4개이고 빈틈없이 닫힌 도형을 찾아요.',
            '나는 변이 5개, 라는 끝이 열려 있고, 바는 변이 3개인 삼각형이에요.',
            '가, 다, 마 세 가지가 모두 사각형입니다!'
          ],
          explanation: '가, 다, 마는 모두 곧은 선 4개로 둘러싸인 사각형입니다.'
        },
        {
          qid: 'u2-l2-a2',
          source: '익힘 23쪽 5번 · 도형 세기',
          type: 'choice',
          prompt: '아래 집 그림은 <b>삼각형</b>과 <b>사각형</b>이 각각 몇 개씩 모여 있을까요?',
          visual: { type: 'shape-diagram', kind: 'house-composite', size: 168 },
          choices: [
            '삼각형 3개, 사각형 2개',
            '삼각형 1개, 사각형 2개',
            '삼각형 3개, 사각형 1개',
            '삼각형 2개, 사각형 3개'
          ],
          answer: '삼각형 3개, 사각형 2개',
          hints: [
            '초록색 지붕과 양옆 작은 지붕(삼각형)을 먼저 세어 봐요.',
            '초록 삼각형이 지붕 1개 + 왼쪽 1개 + 오른쪽 1개 = 모두 3개예요!',
            '파란 벽(1개)과 노란 문(1개)은 사각형이 2개예요!'
          ],
          explanation: '지붕과 양옆에 삼각형 3개, 집 벽과 문에 사각형 2개가 있습니다.'
        },
        {
          qid: 'u2-l2-a3',
          source: '익힘 22쪽 응용 · 추론',
          type: 'keypad',
          prompt: '사각형 모양의 색종이 1장과 삼각형 모양의 색종이 1장이 있어요. 두 도형의 <b>변</b>은 모두 합쳐 몇 개일까요?',
          visual: {
            type: 'shape-diagram',
            items: [
              { kind: 'quad-square', label: '사각형' },
              { kind: 'triangle', label: '삼각형' }
            ],
            size: 86
          },
          answer: '7',
          hints: [
            '사각형의 변은 몇 개인가요? (4개)',
            '삼각형의 변은 몇 개인가요? (3개)',
            '4 + 3 = 7개예요!'
          ],
          explanation: '사각형의 변 4개와 삼각형의 변 3개를 더하면 모두 7개입니다.'
        }
      ]
    },

    /* =======================================================
       3차시 · 원을 알아보고 찾아볼까요 (교과서 44~47쪽 · 익힘 24~25쪽)
       ======================================================= */
    {
      id: 'u2-l3',
      chapterId: 'ch2',
      order: 3,
      badge: '3차시',
      title: '원을 알아보고 찾아볼까요',
      pages: '교과서 44~47쪽 · 익힘 24~25쪽',
      summary: '어느 쪽에서 보아도 똑같이 둥근 원을 알고 특징을 말해요.',
      labType: 'circle-explorer',
      labTitle: '굴리기 원 판별기 & 크기 실험실',
      concepts: [
        {
          tag: '교과서 44~47쪽',
          title: '원은 어느 쪽에서 보아도 똑같이 둥글어요!',
          body: '원은 곧은 선(변)이 없고 뾰족한 부분(꼭짓점)도 없습니다.',
          formula: '원: 변 0개 · 꼭짓점 0개 · 어느 쪽에서 봐도 둥근 모양'
        }
      ],
      labConfig: {
        missions: [
          { id: 'm1', text: '굴리기 원 판별기에서 진짜 원 2개를 찾아 굴려 보세요!' },
          { id: 'm2', text: '크기 바꿔 보기 탭에서 원 크기를 조절해 보세요!' }
        ]
      },
      checkQuestions: [
        {
          qid: 'u2-l3-c1',
          source: '교과서 47쪽 · 익힘 24쪽 1번',
          type: 'choice',
          prompt: '다음 중에서 <b>원</b>은 어느 것일까요?',
          visual: {
            type: 'shape-gallery',
            items: [
              { tag: '가', kind: 'oval' },
              { tag: '나', kind: 'open-circle' },
              { tag: '다', kind: 'circle' },
              { tag: '라', kind: 'semicircle' }
            ]
          },
          choices: ['가', '나', '다', '라'],
          answer: '다',
          explanation: '가는 찌그러졌고, 나는 열려 있고, 라는 곧은 선이 섞여 있어요. 어느 쪽에서 보아도 똑같이 둥근 "다"가 원입니다!'
        },
        {
          qid: 'u2-l3-c2',
          source: '익힘 24쪽 2번',
          type: 'ox',
          prompt: '원은 뾰족한 부분(꼭짓점)이 하나도 없습니다.',
          visual: { type: 'shape-diagram', kind: 'circle', size: 100 },
          answer: 'O',
          explanation: '맞아요! 원은 곧은 선도 없고 뾰족한 꼭짓점도 없습니다.'
        },
        {
          qid: 'u2-l3-c3',
          source: '익힘 24쪽 2번',
          type: 'ox',
          prompt: '모든 원은 크기가 항상 똑같아야 합니다.',
          visual: {
            type: 'shape-diagram',
            items: [
              { kind: 'circle', label: '큰 원' },
              { kind: 'circle-sm', label: '작은 원' }
            ],
            size: 86
          },
          answer: 'X',
          explanation: '아니에요! 동전처럼 작은 원도 있고, 훌라후프처럼 큰 원도 있어요. 크기는 달라도 똑같이 둥글면 모두 원입니다.'
        },
        {
          qid: 'u2-l3-c4',
          source: '익힘 19쪽 3번 · 도형 수수께끼',
          type: 'choice',
          prompt: '재이가 말하는 도형은 무엇일까요?<br/><span class="quote-box">"내가 좋아하는 도형은 뾰족한 곳이 하나도 없고, 동전이나 시계에서 찾을 수 있어!"</span>',
          choices: ['원', '삼각형', '사각형', '칠교판'],
          answer: '원',
          explanation: '뾰족한 곳이 하나도 없고 동전·시계 모양과 같은 도형은 "원"입니다.'
        }
      ],
      applyQuestions: [
        {
          qid: 'u2-l3-a1',
          source: '익힘 24쪽 2번 · 모두 고르기',
          type: 'multi',
          prompt: '<b>원</b>에 대해 바르게 말한 친구를 <b>모두</b> 골라 보세요!<br/><div class="clue-list">• <b>가</b>: 원은 곧은 선으로만 되어 있어.<br/>• <b>나</b>: 원은 완전히 동그란 모양이야.<br/>• <b>다</b>: 원은 뾰족한 부분이 없어.<br/>• <b>라</b>: 모든 원은 크기가 똑같아.</div>',
          options: ['가', '나', '다', '라'],
          answer: ['나', '다'],
          hints: [
            '원에 곧은 선이나 뾰족한 부분이 있는지 떠올려 봐요.',
            '큰 원과 작은 원이 모두 원이 될 수 있어요! (라 탈락)',
            '바르게 말한 친구는 "나"와 "다" 두 명이에요!'
          ],
          explanation: '원은 완전히 동그란 모양이고 뾰족한 부분이 없습니다. (나, 다)'
        },
        {
          qid: 'u2-l3-a2',
          source: '익힘 25쪽 5번 · 추론',
          type: 'choice',
          prompt: '자전거 바퀴가 <b>원</b> 모양일 때와 <b>삼각형</b> 모양일 때를 비교하면 어떤 차이가 있을까요?',
          visual: {
            type: 'shape-diagram',
            items: [
              { kind: 'circle', label: '원 바퀴' },
              { kind: 'triangle', label: '삼각형 바퀴' }
            ],
            size: 86
          },
          choices: [
            '원 바퀴는 매끄럽게 잘 굴러가고, 삼각형 바퀴는 덜컹거려요',
            '삼각형 바퀴가 더 부드럽게 잘 굴러가요',
            '둘 다 똑같이 매끄럽게 굴러가요',
            '원 바퀴는 뾰족해서 굴러가지 않아요'
          ],
          answer: '원 바퀴는 매끄럽게 잘 굴러가고, 삼각형 바퀴는 덜컹거려요',
          hints: [
            '원에는 뾰족한 꼭짓점이 없지만 삼각형에는 뾰족한 꼭짓점이 3개 있어요.',
            '어느 쪽에서 보아도 똑같이 둥근 모양이어야 바퀴가 흔들리지 않고 잘 굴러가요!',
            '원 바퀴는 부드럽게 잘 굴러가고 삼각형 바퀴는 덜컹거려요!'
          ],
          explanation: '원은 어느 쪽에서 보아도 똑같이 둥글어 잘 굴러가지만, 삼각형은 뾰족한 부분이 있어 덜컹거립니다.'
        },
        {
          qid: 'u2-l3-a3',
          source: '익힘 24쪽 응용 · 모두 찾기',
          type: 'multi',
          prompt: '다음 중에서 <b>원</b>을 <b>모두</b> 찾아 골라 보세요!',
          visual: {
            type: 'shape-gallery',
            items: [
              { tag: '가', kind: 'circle' },
              { tag: '나', kind: 'oval' },
              { tag: '다', kind: 'open-circle' },
              { tag: '라', kind: 'circle-sm' },
              { tag: '마', kind: 'semicircle' },
              { tag: '바', kind: 'quad-square' }
            ]
          },
          options: ['가', '나', '다', '라', '마', '바'],
          answer: ['가', '라'],
          hints: [
            '크기가 달라도 어느 쪽에서 보아도 완전히 둥근 모양을 찾아요.',
            '나는 찌그러졌고, 다는 끊어져 있고, 마는 반달 모양이에요.',
            '큰 원 "가"와 작은 원 "라" 두 개가 원이에요!'
          ],
          explanation: '가와 라는 크기만 다를 뿐 어느 쪽에서 보아도 똑같이 둥근 원입니다.'
        }
      ]
    },

    /* =======================================================
       4차시 · 칠교판으로 모양을 만들어 볼까요 (교과서 48~51쪽 · 익힘 26~27쪽)
       ======================================================= */
    {
      id: 'u2-l4',
      chapterId: 'ch2',
      order: 4,
      badge: '4차시',
      title: '칠교판으로 모양을 만들어 볼까요',
      pages: '교과서 48~51쪽 · 익힘 26~27쪽',
      summary: '칠교판 7조각의 도형을 알고 조각을 모아 여러 모양을 만들어요.',
      labType: 'tangram-puzzle',
      labTitle: '칠교판 7조각 탐색 & 모양 퍼즐',
      concepts: [
        {
          tag: '교과서 48~50쪽',
          title: '칠교판은 삼각형 5개, 사각형 2개!',
          body: '칠교판은 모두 7조각으로 이루어져 있으며, 조각을 합쳐 새로운 삼각형·사각형을 만들 수 있어요.',
          formula: '칠교 7조각 = 삼각형 5개 + 사각형 2개'
        }
      ],
      labConfig: {
        missions: [
          { id: 'm1', text: '7조각 탐색에서 삼각형 조각과 사각형 조각을 각각 눌러 보세요!' },
          { id: 'm2', text: '모양 맞추기 퍼즐 탭에서 퍼즐을 1개 이상 완성해 보세요!' }
        ]
      },
      checkQuestions: [
        {
          qid: 'u2-l4-c1',
          source: '교과서 48쪽',
          type: 'keypad',
          prompt: '칠교 조각은 모두 몇 개일까요?',
          visual: { type: 'tangram-view', size: 170 },
          answer: '7',
          explanation: '칠교판은 이름 그대로 7개의 조각으로 이루어져 있습니다.'
        },
        {
          qid: 'u2-l4-c2',
          source: '교과서 48쪽 · 익힘 26쪽 1번',
          type: 'keypad',
          prompt: '칠교판 7조각 중에서 <b>삼각형</b> 모양의 조각은 모두 몇 개일까요?',
          visual: { type: 'tangram-view', size: 170 },
          answer: '5',
          explanation: '①, ②(큰 삼각형), ③, ⑤(작은 삼각형), ⑥(중간 삼각형)으로 삼각형은 모두 5개입니다.'
        },
        {
          qid: 'u2-l4-c3',
          source: '교과서 48쪽 · 익힘 26쪽 1번',
          type: 'choice',
          prompt: '칠교판 그림에서 <b>사각형</b> 모양의 조각 번호를 바르게 짝지은 것은?',
          visual: { type: 'tangram-view', size: 170 },
          choices: ['④, ⑦', '①, ②', '③, ⑤', '④, ⑥'],
          answer: '④, ⑦',
          explanation: '변이 4개인 사각형 조각은 ④번과 ⑦번, 모두 2개입니다.'
        },
        {
          qid: 'u2-l4-c4',
          source: '익힘 26쪽 2번',
          type: 'ox',
          prompt: '칠교 조각에는 삼각형, 사각형, 원이 모두 들어 있습니다.',
          visual: { type: 'tangram-view', size: 160 },
          answer: 'X',
          explanation: '아니에요! 칠교판에는 삼각형 5개와 사각형 2개만 있고, 원은 하나도 없습니다.'
        }
      ],
      applyQuestions: [
        {
          qid: 'u2-l4-a1',
          source: '익힘 26쪽 2번 · 모두 고르기',
          type: 'multi',
          prompt: '칠교 조각을 바르게 말한 친구를 <b>모두</b> 골라 보세요!<br/><div class="clue-list">• <b>가</b>: 칠교 조각 중 삼각형은 5개야.<br/>• <b>나</b>: 칠교 조각 중 사각형은 3개야.<br/>• <b>다</b>: 크기가 가장 큰 조각은 삼각형이야.<br/>• <b>라</b>: 칠교 조각에는 원도 들어 있어.</div>',
          visual: { type: 'tangram-view', size: 150 },
          options: ['가', '나', '다', '라'],
          answer: ['가', '다'],
          hints: [
            '삼각형은 5개, 사각형은 2개, 원은 0개예요.',
            '그림에서 가장 큰 ①, ②번 조각은 어떤 도형인가요?',
            '가(삼각형 5개)와 다(가장 큰 조각은 삼각형)가 맞아요!'
          ],
          explanation: '칠교판은 삼각형 5개, 사각형 2개이며 가장 큰 조각(①, ②)은 삼각형입니다.'
        },
        {
          qid: 'u2-l4-a2',
          source: '교과서 50쪽 3번 · 조각 합체',
          type: 'choice',
          prompt: '작은 삼각형 <b>③번과 ⑤번 두 조각</b>을 꼭 맞게 이어 붙이면 아래 중 어느 조각과 똑같은 크기가 될까요?',
          visual: { type: 'tangram-view', size: 160, highlightIds: [3, 5] },
          choices: ['④번 사각형', '①번 큰 삼각형', '②번 큰 삼각형', '칠교판 전체'],
          answer: '④번 사각형',
          hints: [
            '③번과 ⑤번은 칠교판에서 가장 작은 삼각형이에요.',
            '작은 삼각형 2개를 마주 보게 붙이면 바로 옆 ④번 사각형과 크기가 딱 맞아요!',
            '③ + ⑤ 두 조각으로 ④번 사각형(또는 ⑥번, ⑦번)을 만들 수 있어요.'
          ],
          explanation: '작은 삼각형 ③번과 ⑤번 2개를 합치면 ④번 사각형과 똑같은 크기가 됩니다.'
        },
        {
          qid: 'u2-l4-a3',
          source: '교과서 49~50쪽 응용 · 추론',
          type: 'keypad',
          prompt: '칠교판에서 <b>가장 큰 삼각형 ①번</b>과 똑같은 크기를 만들려면, 작은 삼각형 ③번·⑤번과 <b>사각형 ④번</b>을 합쳐 모두 몇 조각이 필요할까요?',
          visual: { type: 'tangram-view', size: 160, highlightIds: [1, 3, 4, 5] },
          answer: '3',
          hints: [
            '문제에 나온 조각 이름을 손가락으로 세어 봐요!',
            '③번(1개) + ⑤번(1개) + ④번(1개)을 모두 합치면 ①번 큰 삼각형이 돼요.',
            '모두 3조각이 필요해요!'
          ],
          explanation: '③번, ④번, ⑤번 모두 3조각을 합치면 ①번 큰 삼각형과 똑같은 크기가 됩니다.'
        }
      ]
    },

    /* =======================================================
       5차시 · 쌓은 모양을 알아볼까요 (교과서 52~53쪽 · 익힘 28~29쪽)
       ======================================================= */
    {
      id: 'u2-l5',
      chapterId: 'ch2',
      order: 5,
      badge: '5차시',
      title: '쌓은 모양을 알아볼까요',
      pages: '교과서 52~53쪽 · 익힘 28~29쪽',
      summary: '앞·뒤·왼쪽·오른쪽·위 말로 쌓기나무의 위치와 모양을 설명해요.',
      labType: 'cube-position-lab',
      labTitle: '쌓기나무 위치(위·앞·오른쪽·왼쪽) 탐험기',
      concepts: [
        {
          tag: '교과서 53쪽 이렇게 정해요',
          title: '앞쪽 · 오른쪽 · 왼쪽 · 위로 설명해요!',
          body: '내가 보고 있는 쪽이 앞쪽, 오른손이 있는 쪽이 오른쪽입니다.',
          formula: '기준 블록 → 위 / 앞 / 뒤 / 왼쪽 / 오른쪽'
        }
      ],
      labConfig: {
        missions: [
          { id: 'm1', text: '빨간 쌓기나무의 ⬆️위와 ➡️오른쪽에 각각 1개씩 놓아 보세요!' },
          { id: 'm2', text: '⬇️앞과 ⬅️왼쪽 버튼도 눌러 위치를 확인해 보세요!' }
        ]
      },
      checkQuestions: [
        {
          qid: 'u2-l5-c1',
          source: '교과서 53쪽 · 익힘 28쪽 2번',
          type: 'choice',
          prompt: '그림에서 <b>빨간색 쌓기나무의 오른쪽</b>에 있는 쌓기나무는 어느 것일까요?',
          visual: {
            type: 'cube-stack',
            cubes: [
              { x: 1, y: 1, z: 0, color: 'red' },
              { x: 1, y: 1, z: 1, color: 'wood', label: '㉠' },
              { x: 2, y: 1, z: 0, color: 'wood', label: '㉡' },
              { x: 1, y: 2, z: 0, color: 'wood', label: '㉢' },
              { x: 0, y: 1, z: 0, color: 'wood', label: '㉣' }
            ]
          },
          choices: ['㉠', '㉡', '㉢', '㉣'],
          answer: '㉡',
          explanation: '바닥의 "오른쪽 ↘" 화살표 방향에 놓인 쌓기나무는 ㉡입니다. (㉠ 위, ㉢ 앞, ㉣ 왼쪽)'
        },
        {
          qid: 'u2-l5-c2',
          source: '익힘 28쪽 2번',
          type: 'choice',
          prompt: '그림에서 <b>빨간색 쌓기나무의 앞</b>에 있는 쌓기나무는 어느 것일까요?',
          visual: {
            type: 'cube-stack',
            cubes: [
              { x: 1, y: 1, z: 0, color: 'red' },
              { x: 1, y: 1, z: 1, color: 'wood', label: '㉠' },
              { x: 2, y: 1, z: 0, color: 'wood', label: '㉡' },
              { x: 1, y: 2, z: 0, color: 'wood', label: '㉢' }
            ]
          },
          choices: ['㉠', '㉡', '㉢'],
          answer: '㉢',
          explanation: '내가 보고 있는 "↙ 앞" 방향에 놓인 쌓기나무는 ㉢입니다.'
        },
        {
          qid: 'u2-l5-c3',
          source: '교과서 53쪽',
          type: 'keypad',
          prompt: '아래 그림을 쌓는 데 사용한 쌓기나무는 모두 몇 개일까요?',
          visual: {
            type: 'cube-stack',
            cubes: [
              { x: 0, y: 0, z: 0, color: 'red' },
              { x: 0, y: 0, z: 1, color: 'wood' },
              { x: 1, y: 0, z: 0, color: 'wood' },
              { x: 2, y: 0, z: 0, color: 'wood' }
            ]
          },
          answer: '4',
          explanation: '빨간 쌓기나무 1개, 그 위에 1개, 오른쪽으로 나란히 2개가 있어 모두 4개입니다.'
        },
        {
          qid: 'u2-l5-c4',
          source: '익힘 29쪽 3번',
          type: 'choice',
          prompt: '아래 쌓은 모양을 바르게 설명한 것은 어느 것일까요?',
          visual: {
            type: 'cube-stack',
            cubes: [
              { x: 0, y: 0, z: 0, color: 'red' },
              { x: 0, y: 0, z: 1, color: 'wood' },
              { x: 1, y: 0, z: 0, color: 'wood' }
            ]
          },
          choices: [
            '빨간 쌓기나무 위에 1개, 오른쪽에 1개 있어요',
            '빨간 쌓기나무 위에 2개 있어요',
            '빨간 쌓기나무 왼쪽에 2개 있어요',
            '빨간 쌓기나무 앞에 2개 있어요'
          ],
          answer: '빨간 쌓기나무 위에 1개, 오른쪽에 1개 있어요',
          explanation: '빨간 쌓기나무 바로 위에 1개, 오른쪽에 1개가 놓여 있습니다.'
        }
      ],
      applyQuestions: [
        {
          qid: 'u2-l5-a1',
          source: '익힘 29쪽 4번 · 로봇 명령어',
          type: 'multi',
          prompt: '빨간 쌓기나무가 놓여 있을 때, 아래 모양을 만들려면 로봇에게 어떤 명령어를 <b>모두</b> 내려야 할까요?<br/><div class="clue-list">• <b>㉠</b>: 빨간 블록 <b>위</b>에 1개 놓기<br/>• <b>㉡</b>: 빨간 블록 <b>앞</b>에 1개 놓기<br/>• <b>㉢</b>: 빨간 블록 <b>오른쪽</b>에 1개 놓기<br/>• <b>㉣</b>: 빨간 블록 <b>왼쪽</b>에 1개 놓기</div>',
          visual: {
            type: 'cube-stack',
            cubes: [
              { x: 1, y: 0, z: 0, color: 'red' },
              { x: 1, y: 0, z: 1, color: 'wood' },
              { x: 1, y: 1, z: 0, color: 'wood' },
              { x: 2, y: 0, z: 0, color: 'wood' }
            ]
          },
          options: ['㉠', '㉡', '㉢', '㉣'],
          answer: ['㉠', '㉡', '㉢'],
          hints: [
            '빨간 쌓기나무 주변에서 나무 블록이 어디에 붙어 있는지 하나씩 찾아요.',
            '위(㉠), 앞(㉡), 오른쪽(㉢)에 각각 1개씩 있고 왼쪽(㉣)은 비어 있어요!',
            '필요한 명령어는 ㉠, ㉡, ㉢ 세 개예요!'
          ],
          explanation: '빨간 쌓기나무의 위(㉠), 앞(㉡), 오른쪽(㉢)에 각각 1개씩 놓으면 똑같은 모양이 됩니다.'
        },
        {
          qid: 'u2-l5-a2',
          source: '익힘 28쪽 1번 · 높이 쌓기 추론',
          type: 'choice',
          prompt: '쌓기나무를 쓰러지지 않게 <b>더 높이</b> 쌓으려면 어떻게 놓아야 할까요?',
          choices: [
            '아래 블록의 평평한 면에 딱 맞게 반듯하게 올려놓아요',
            '아래 블록의 모서리 끝에 아슬아슬하게 걸쳐 놓아요',
            '둥근 공 위에 쌓기나무를 올려놓아요',
            '바닥에 닿지 않게 공중에 띄워서 놓아요'
          ],
          answer: '아래 블록의 평평한 면에 딱 맞게 반듯하게 올려놓아요',
          hints: [
            '블록이 옆으로 튀어나오거나 비뚤어지면 쉽게 무너져요.',
            '아래 쌓기나무의 평평한 윗면에 딱 맞게 올려놓아야 튼튼해요!',
            '첫 번째 보기가 정답이에요!'
          ],
          explanation: '쌓기나무는 평평한 면끼리 딱 맞게 반듯하게 쌓아야 쓰러지지 않고 높이 쌓을 수 있습니다.'
        },
        {
          qid: 'u2-l5-a3',
          source: '교과서 53쪽 응용 · 숨은 블록 세기',
          type: 'keypad',
          prompt: '아래 모양을 만드는 데 사용한 쌓기나무는 <b>숨어 있는 아래층까지 모두</b> 몇 개일까요?',
          visual: {
            type: 'cube-stack',
            cubes: [
              { x: 0, y: 0, z: 0, color: 'wood' },
              { x: 0, y: 0, z: 1, color: 'blue' },
              { x: 1, y: 0, z: 0, color: 'wood' },
              { x: 0, y: 1, z: 0, color: 'wood' },
              { x: 1, y: 1, z: 0, color: 'wood' }
            ]
          },
          answer: '5',
          hints: [
            '먼저 1층 바닥에 몇 개가 놓여 있는지 세어 봐요 (2층 파란 블록 아래에도 1층 블록이 꼭 있어요!).',
            '1층에 4개(네모 모양)가 깔려 있고, 그 위에 2층 파란 블록이 1개 올라가 있어요.',
            '4 + 1 = 5개예요!'
          ],
          explanation: '1층에 4개(파란 블록 아래 숨은 1개 포함), 2층에 1개가 있어 모두 5개입니다.'
        }
      ]
    },

    /* =======================================================
       6차시 · 여러 가지 모양으로 쌓아 볼까요 (교과서 54~55쪽 · 익힘 30~31쪽)
       ======================================================= */
    {
      id: 'u2-l6',
      chapterId: 'ch2',
      order: 6,
      badge: '6차시',
      title: '여러 가지 모양으로 쌓아 볼까요',
      pages: '교과서 54~55쪽 · 익힘 30~31쪽',
      summary: '같은 개수의 쌓기나무로 여러 가지 모양을 만들고 설명해요.',
      labType: 'cube-builder-3d',
      labTitle: '3D 쌓기나무 자유 빌더 (4개·5개 쌓기)',
      concepts: [
        {
          tag: '교과서 54~55쪽',
          title: '같은 개수로 여러 가지 모양을 만들어요!',
          body: '쌓기나무 4개나 5개로 나란히, ㄴ자, 2층 계단 등 다양한 모양을 쌓을 수 있어요.',
          formula: '같은 개수라도 놓는 위치와 층수에 따라 모양이 달라져요!'
        }
      ],
      labConfig: {
        missions: [
          { id: 'm1', text: '쌓기나무 딱 4개로 나만의 모양을 만들어 보세요!' },
          { id: 'm2', text: '쌓기나무 5개로 2층 이상 높이 쌓아 보세요!' }
        ]
      },
      checkQuestions: [
        {
          qid: 'u2-l6-c1',
          source: '익힘 30쪽 1번',
          type: 'choice',
          prompt: '다음 설명대로 쌓은 모양은 어느 것일까요?<br/><span class="quote-box">"쌓기나무 3개가 옆으로 나란히 있고, 맨 오른쪽 쌓기나무 위에 1개가 있어요."</span>',
          visual: {
            type: 'cube-compare',
            items: [
              { tag: '가', cubes: [{x:0,y:0,z:0},{x:1,y:0,z:0},{x:2,y:0,z:0},{x:0,y:0,z:1,color:'blue'}] },
              { tag: '나', cubes: [{x:0,y:0,z:0},{x:1,y:0,z:0},{x:2,y:0,z:0},{x:2,y:0,z:1,color:'blue'}] },
              { tag: '다', cubes: [{x:0,y:0,z:0},{x:1,y:0,z:0},{x:2,y:0,z:0}] }
            ]
          },
          choices: ['가', '나', '다'],
          answer: '나',
          explanation: '가는 맨 왼쪽 위에, 다는 1층만 있어요. 맨 오른쪽 쌓기나무 위에 1개가 올라간 "나"가 정답입니다!'
        },
        {
          qid: 'u2-l6-c2',
          source: '익힘 30쪽 혼자서도 잘해요',
          type: 'multi',
          prompt: '<b>쌓기나무 4개</b>로 만든 모양을 <b>모두</b> 골라 보세요!',
          visual: {
            type: 'cube-compare',
            items: [
              { tag: '가', cubes: [{x:0,y:0,z:0},{x:1,y:0,z:0},{x:2,y:0,z:0},{x:1,y:1,z:0}] },
              { tag: '나', cubes: [{x:0,y:0,z:0},{x:1,y:0,z:0},{x:0,y:0,z:1,color:'blue'}] },
              { tag: '다', cubes: [{x:0,y:0,z:0},{x:1,y:0,z:0},{x:0,y:0,z:1,color:'blue'},{x:1,y:0,z:1,color:'blue'}] }
            ]
          },
          options: ['가', '나', '다'],
          answer: ['가', '다'],
          hints: [
            '각 모양의 쌓기나무 개수를 1층과 2층으로 나누어 세어 봐요.',
            '가는 1층에 4개, 나는 3개, 다는 1층 2개 + 2층 2개 = 4개예요!',
            '가와 다가 모두 4개로 만든 모양이에요!'
          ],
          explanation: '가는 1층에 4개, 다는 1층 2개 + 2층 2개로 모두 4개입니다. (나는 3개)'
        },
        {
          qid: 'u2-l6-c3',
          source: '교과서 55쪽',
          type: 'keypad',
          prompt: '아래 2층 모양을 만드는 데 사용한 쌓기나무는 모두 몇 개일까요?',
          visual: {
            type: 'cube-stack',
            cubes: [
              { x: 0, y: 0, z: 0, color: 'wood' },
              { x: 1, y: 0, z: 0, color: 'wood' },
              { x: 2, y: 0, z: 0, color: 'wood' },
              { x: 1, y: 0, z: 1, color: 'blue' },
              { x: 1, y: 1, z: 0, color: 'wood' }
            ]
          },
          answer: '5',
          explanation: '1층에 4개(옆으로 3개 + 가운데 앞 1개), 2층 가운데에 1개가 있어 모두 5개입니다.'
        },
        {
          qid: 'u2-l6-c4',
          source: '교과서 54쪽',
          type: 'ox',
          prompt: '쌓기나무 4개로 만들 수 있는 모양은 딱 한 가지뿐입니다.',
          answer: 'X',
          explanation: '아니에요! 나란히 놓기, ㄴ 모양, 2층 쌓기 등 여러 가지 모양을 만들 수 있습니다.'
        }
      ],
      applyQuestions: [
        {
          qid: 'u2-l6-a1',
          source: '익힘 30쪽 2번 · 1개 옮기기',
          type: 'choice',
          prompt: '왼쪽 모양에서 <b>파란 쌓기나무 1개</b>를 어느 쪽으로 옮기면 오른쪽 모양과 똑같아질까요?',
          visual: {
            type: 'cube-compare',
            items: [
              { tag: '왼쪽 모양', cubes: [{x:0,y:0,z:0},{x:1,y:0,z:0},{x:2,y:0,z:0},{x:0,y:0,z:1,color:'blue'}] },
              { tag: '오른쪽 모양', cubes: [{x:0,y:0,z:0},{x:1,y:0,z:0},{x:2,y:0,z:0},{x:1,y:0,z:1,color:'blue'}] }
            ]
          },
          choices: [
            '가운데 쌓기나무 위로 옮겨요',
            '맨 오른쪽 쌓기나무 위로 옮겨요',
            '맨 왼쪽 쌓기나무 앞으로 옮겨요',
            '옮기지 않아도 똑같아요'
          ],
          answer: '가운데 쌓기나무 위로 옮겨요',
          hints: [
            '두 모양의 1층은 모두 3개가 나란히 놓여 있어 똑같아요!',
            '2층에 올라간 파란 쌓기나무의 위치만 비교해 봐요.',
            '왼쪽 위에 있던 파란 블록을 가운데 쌓기나무 위로 옮기면 똑같아져요!'
          ],
          explanation: '맨 왼쪽 위에 있던 파란 블록을 가운데 블록 위로 옮기면 오른쪽 모양과 같아집니다.'
        },
        {
          qid: 'u2-l6-a2',
          source: '익힘 31쪽 3번 · 잘못된 설명 고치기',
          type: 'choice',
          prompt: '아래 모양을 보고 친구가 설명했어요. <b>틀리게 말한 부분</b>은 어디일까요?<br/><span class="quote-box">"쌓기나무 3개를 옆으로 나란히 놓았어. 그리고 맨 왼쪽 쌓기나무의 <b>앞</b>에 1개를 놓았어."</span>',
          visual: {
            type: 'cube-stack',
            cubes: [
              { x: 0, y: 0, z: 0, color: 'wood' },
              { x: 1, y: 0, z: 0, color: 'wood' },
              { x: 2, y: 0, z: 0, color: 'wood' },
              { x: 2, y: 1, z: 0, color: 'blue' }
            ]
          },
          choices: [
            '"맨 왼쪽"이 아니라 "맨 오른쪽" 쌓기나무의 앞이에요',
            '3개가 아니라 5개를 옆으로 나란히 놓았어요',
            '1층이 아니라 3층으로 쌓았어요',
            '틀린 부분이 없어요'
          ],
          answer: '"맨 왼쪽"이 아니라 "맨 오른쪽" 쌓기나무의 앞이에요',
          hints: [
            '나란히 놓인 3개 중에서 파란 쌓기나무가 어느 쪽 끝에 붙어 있는지 봐요.',
            '파란 쌓기나무는 맨 왼쪽이 아니라 맨 오른쪽 블록의 앞에 붙어 있어요!',
            '첫 번째 보기가 바르게 고친 설명이에요.'
          ],
          explanation: '파란 쌓기나무는 맨 오른쪽 쌓기나무의 앞에 놓여 있습니다.'
        },
        {
          qid: 'u2-l6-a3',
          source: '교과서 55쪽 응용 · 3층 탑 세기',
          type: 'keypad',
          prompt: '아래 계단 모양을 만드는 데 사용한 쌓기나무는 모두 몇 개일까요? (숨겨진 아래층까지 세어 보세요!)',
          visual: {
            type: 'cube-stack',
            cubes: [
              { x: 0, y: 0, z: 0, color: 'wood' },
              { x: 0, y: 0, z: 1, color: 'blue' },
              { x: 0, y: 0, z: 2, color: 'green' },
              { x: 1, y: 0, z: 0, color: 'wood' },
              { x: 1, y: 0, z: 1, color: 'blue' },
              { x: 2, y: 0, z: 0, color: 'wood' }
            ]
          },
          answer: '6',
          hints: [
            '기둥마다 몇 층인지 차례대로 세어 더해 봐요!',
            '맨 왼쪽 기둥 3개, 가운데 기둥 2개, 맨 오른쪽 기둥 1개예요.',
            '3 + 2 + 1 = 6개예요!'
          ],
          explanation: '왼쪽부터 3층(3개) + 2층(2개) + 1층(1개) = 모두 6개입니다.'
        }
      ]
    },

    /* =======================================================
       단원 마무리 · 수학이랑 확인해요 (교과서 56~57쪽 · 익힘 32쪽)
       ======================================================= */
    {
      id: 'u2-rev',
      chapterId: 'ch2',
      order: 7,
      badge: '단원 마무리',
      title: '2단원 종합 확인 · 여러 가지 도형',
      pages: '교과서 56~59쪽 · 익힘 32쪽',
      summary: '삼각형·사각형·원, 칠교판, 쌓기나무까지 2단원을 한 번에 확인해요!',
      isReview: true,
      applyQuestions: [
        {
          qid: 'u2-rev-1',
          source: '교과서 56쪽 1번',
          type: 'multi',
          prompt: '다음 도형 중에서 <b>삼각형</b>을 <b>모두</b> 골라 보세요!',
          visual: {
            type: 'shape-gallery',
            items: [
              { tag: '가', kind: 'triangle-right' },
              { tag: '나', kind: 'quad-trapezoid' },
              { tag: '다', kind: 'circle' },
              { tag: '라', kind: 'triangle-tilted' },
              { tag: '마', kind: 'curved-tri' },
              { tag: '바', kind: 'quad-tilted' }
            ]
          },
          options: ['가', '나', '다', '라', '마', '바'],
          answer: ['가', '라'],
          hints: [
            '곧은 선 3개로 닫혀 있는 도형만 찾아요.',
            '마는 굽은 선이 있어서 삼각형이 아니에요.',
            '가와 라 두 개가 삼각형이에요!'
          ],
          explanation: '가와 라는 모두 곧은 선 3개로 둘러싸인 삼각형입니다.'
        },
        {
          qid: 'u2-rev-2',
          source: '교과서 56쪽 응용',
          type: 'choice',
          prompt: '<b>변이 4개, 꼭짓점이 4개</b>인 도형은 무엇일까요?',
          choices: ['사각형', '삼각형', '원', '쌓기나무'],
          answer: '사각형',
          hints: [
            '삼각형은 3개, 원은 0개예요.',
            '변과 꼭짓점이 4개인 도형을 떠올려 봐요!'
          ],
          explanation: '곧은 선(변)이 4개, 꼭짓점이 4개인 도형은 사각형입니다.'
        },
        {
          qid: 'u2-rev-3',
          source: '교과서 47쪽 · 익힘 24쪽',
          type: 'choice',
          prompt: '<b>원</b>에 대한 설명으로 <b>틀린</b> 것은 어느 것일까요?',
          visual: { type: 'shape-diagram', kind: 'circle', size: 96 },
          choices: [
            '뾰족한 꼭짓점이 1개 있어요',
            '어느 쪽에서 보아도 똑같이 둥글어요',
            '곧은 선(변)이 하나도 없어요',
            '큰 원도 있고 작은 원도 있어요'
          ],
          answer: '뾰족한 꼭짓점이 1개 있어요',
          hints: [
            '원에는 뾰족한 부분이 몇 개 있을까요?',
            '원은 뾰족한 부분이 하나도(0개) 없어요!'
          ],
          explanation: '원은 뾰족한 꼭짓점이 하나도 없으므로 첫 번째 보기가 틀렸습니다.'
        },
        {
          qid: 'u2-rev-4',
          source: '교과서 48쪽 · 익힘 26쪽',
          type: 'choice',
          prompt: '칠교판 7조각의 구성으로 알맞은 것은 어느 것일까요?',
          visual: { type: 'tangram-view', size: 156 },
          choices: [
            '삼각형 5개, 사각형 2개',
            '삼각형 4개, 사각형 3개',
            '삼각형 3개, 사각형 3개, 원 1개',
            '삼각형 6개, 사각형 1개'
          ],
          answer: '삼각형 5개, 사각형 2개',
          hints: [
            '칠교판에는 원이 없어요!',
            '사각형은 ④번과 ⑦번 2개, 나머지 5개는 모두 삼각형이에요.'
          ],
          explanation: '칠교판 7조각은 삼각형 5개와 사각형 2개로 이루어져 있습니다.'
        },
        {
          qid: 'u2-rev-5',
          source: '교과서 56쪽 3번',
          type: 'choice',
          prompt: '아래 쌓은 모양을 바르게 설명한 것은 어느 것일까요?',
          visual: {
            type: 'cube-stack',
            cubes: [
              { x: 0, y: 0, z: 0, color: 'red' },
              { x: 1, y: 0, z: 0, color: 'wood' },
              { x: 1, y: 0, z: 1, color: 'blue' },
              { x: 0, y: 1, z: 0, color: 'wood' }
            ]
          },
          choices: [
            '빨간 블록 앞에 1개, 오른쪽에 1개, 그리고 오른쪽 블록 위에 1개 있어요',
            '빨간 블록 위에 2개, 오른쪽에 1개 있어요',
            '쌓기나무 4개가 한 줄로 나란히 있어요',
            '빨간 블록 왼쪽에 2개 있어요'
          ],
          answer: '빨간 블록 앞에 1개, 오른쪽에 1개, 그리고 오른쪽 블록 위에 1개 있어요',
          hints: [
            '빨간 블록을 기준으로 앞(↙)과 오른쪽(↘)에 각각 몇 개 있는지 확인해 봐요.',
            '파란 블록은 빨간 블록의 오른쪽 블록 위에 올라가 있어요!'
          ],
          explanation: '빨간 블록 앞에 1개, 오른쪽에 1개, 오른쪽 블록 위에 파란 블록 1개가 있어 모두 4개입니다.'
        },
        {
          qid: 'u2-rev-6',
          source: '교과서 55~56쪽 종합',
          type: 'keypad',
          prompt: '아래 모양을 쌓는 데 사용한 쌓기나무는 숨은 블록까지 모두 몇 개일까요?',
          visual: {
            type: 'cube-stack',
            cubes: [
              { x: 0, y: 0, z: 0, color: 'wood' },
              { x: 0, y: 0, z: 1, color: 'blue' },
              { x: 1, y: 0, z: 0, color: 'wood' },
              { x: 1, y: 0, z: 1, color: 'blue' },
              { x: 0, y: 1, z: 0, color: 'wood' }
            ]
          },
          answer: '5',
          hints: [
            '1층에 몇 개, 2층에 몇 개 있는지 따로 세어 더해 봐요.',
            '1층에 3개(파란 블록 아래 2개 + 앞쪽 1개), 2층에 파란 블록 2개예요.',
            '3 + 2 = 5개예요!'
          ],
          explanation: '1층에 3개, 2층에 2개가 쌓여 있으므로 모두 5개입니다.'
        }
      ]
    }
  ];

  MathApp.curriculum.registerLessons(UNIT2_LESSONS);
})(window);
