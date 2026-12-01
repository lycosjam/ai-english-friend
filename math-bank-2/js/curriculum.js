/* =========================================================
   js/curriculum.js · 2022 개정 초등 2학년 수학 전 12단원 마스터 정의
   2학년 2학기(우선 구현: 1·2단원 ready) + 2학년 1학기(확장 로드맵)
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});

  const LEVELS = [
    { id: 1, key: 'basic', name: '기본', badge: 'Lv.1 기본', desc: '교과서 개념 확인 · 기본 읽기·연산', color: '#10B981', soft: '#ECFDF5', dark: '#047857' },
    { id: 2, key: 'type', name: '유형', badge: 'Lv.2 유형', desc: '수학익힘 핵심 유형 · □ 구하기 · 1단계 문장제', color: '#3B82F6', soft: '#EFF6FF', dark: '#1D4ED8' },
    { id: 3, key: 'apply', name: '응용', badge: 'Lv.3 응용', desc: '2단계 복합 문장제 · 역산 · 조건 해석', color: '#F59E0B', soft: '#FEF3C7', dark: '#B45309' },
    { id: 4, key: 'advanced', name: '심화', badge: 'Lv.4 ★심화', desc: '사고력 · 경시 입문 · 조건 추론', color: '#EC4899', soft: '#FDF2F8', dark: '#BE185D' }
  ];

  const PRESETS = [
    {
      id: 'standard',
      name: '표준 20',
      emoji: '📘',
      desc: '기본 6 · 유형 8 · 응용 4 · 심화 2',
      counts: { 1: 6, 2: 8, 3: 4, 4: 2 },
      layout: 'workbook',
      includeConcept: true
    },
    {
      id: 'basic20',
      name: '기본만 20',
      emoji: '🌱',
      desc: '처음 배우는 단원 · 기본 20문항',
      counts: { 1: 20, 2: 0, 3: 0, 4: 0 },
      layout: 'workbook',
      includeConcept: true
    },
    {
      id: 'advanced20',
      name: '심화만 20',
      emoji: '🔥',
      desc: '상위권 도전 · 심화 20문항',
      counts: { 1: 0, 2: 0, 3: 0, 4: 20 },
      layout: 'workbook',
      includeConcept: false
    },
    {
      id: 'mix15',
      name: '알찬 15',
      emoji: '🎯',
      desc: '기본 5 · 유형 5 · 응용 3 · 심화 2',
      counts: { 1: 5, 2: 5, 3: 3, 4: 2 },
      layout: 'workbook',
      includeConcept: true
    }
  ];

  const UNITS = [
    /* ===================== 2학년 2학기 (우선 구현) ===================== */
    {
      id: '2-2-u1',
      semester: '2-2',
      semesterLabel: '2학년 2학기',
      num: 1,
      title: '네 자리 수',
      shortTitle: '1. 네 자리 수',
      emoji: '🏛️',
      pages: '교과서 12~29쪽 · 익힘 5~18쪽',
      theme: { main: '#10B981', dark: '#047857', soft: '#ECFDF5', border: '#6EE7B7', light: '#D1FAE5' },
      summary: '1000과 네 자리 수의 자릿값, 뛰어 세기, 크기 비교를 익혀요.',
      forbidden: '만(10000) 이상, 네 자리 수 덧셈·뺄셈 금지',
      ready: true,
      phase: 1,
      unitConcept: {
        title: '네 자리 수 핵심 정리',
        points: [
          '100이 10개이면 <b>1000</b>(천)이에요. 천의 자리 · 백의 자리 · 십의 자리 · 일의 자리 순서로 써요.',
          '자릿값 전개: <b>2937 = 2000 + 900 + 30 + 7</b> (0이 있는 자리는 읽지 않아요. 예: 7057 → 칠천오십칠)',
          '크기 비교는 <b>천의 자리부터</b> 차례로 비교하고, 수 카드로 가장 작은 수를 만들 때 <b>0은 천의 자리에 올 수 없어요</b>!'
        ],
        example: {
          q: '1000이 3개, 100이 0개, 10이 4개, 1이 8개인 수는?',
          step: '천의 자리 3, 백의 자리 0, 십의 자리 4, 일의 자리 8',
          a: '3048 (삼천사십팔)'
        }
      },
      lessons: [
        {
          id: '2-2-u1-l1', order: 1, title: '천을 알아볼까요', pages: '교 16~17 · 익 6~7',
          summary: '100이 10개 모이면 1000(천)이 됨을 알고 1000 만들기 짝꿍을 찾아요.',
          concept: {
            bullets: [
              '100이 10개이면 <b>1000</b>이라 쓰고 <b>천</b>이라고 읽어요.',
              '999보다 1 큰 수, 990보다 10 큰 수, 900보다 100 큰 수는 모두 <b>1000</b>이에요.'
            ],
            exampleQ: '800보다 얼마만큼 더 큰 수가 1000일까요?',
            exampleSteps: ['800에서 100씩 뛰어 세면 900, 1000!', '100씩 2번 뛰었으므로 200만큼 더 커요.'],
            exampleA: '200'
          }
        },
        {
          id: '2-2-u1-l2', order: 2, title: '몇천을 알아볼까요', pages: '교 18~19 · 익 8~9',
          summary: '1000이 여러 개인 수(2000~9000)를 쓰고 읽어요.',
          concept: {
            bullets: [
              '1000이 6개이면 <b>6000</b>이라 쓰고 <b>육천</b>이라고 읽어요.',
              '100 모형 10개 = 1000 모형 1개! (예: 100이 20개면 2000)'
            ],
            exampleQ: '천 모형이 4개, 백 모형이 10개 있으면 얼마일까요?',
            exampleSteps: ['백 모형 10개는 천 모형 1개(1000)와 같아요.', '천 모형이 모두 4 + 1 = 5개이므로 5000이에요.'],
            exampleA: '5000'
          }
        },
        {
          id: '2-2-u1-l3', order: 3, title: '네 자리 수를 알아볼까요', pages: '교 20~21 · 익 10~11',
          summary: '천·백·십·일 모형으로 네 자리 수를 쓰고 정확히 읽어요.',
          concept: {
            bullets: [
              '1000이 5개, 100이 4개, 10이 2개, 1이 3개이면 <b>5423</b>(오천사백이십삼)이에요.',
              '비어 있는 자리는 숫자 <b>0</b>을 쓰고, 읽을 때는 0이 있는 자리를 읽지 않아요. (예: 3040 → 삼천사십)'
            ],
            exampleQ: '‘칠천육십구’를 숫자로 쓰면 얼마일까요?',
            exampleSteps: ['천의 자리 7, 백의 자리는 없으므로 0, 십의 자리 6, 일의 자리 9'],
            exampleA: '7069'
          }
        },
        {
          id: '2-2-u1-l4', order: 4, title: '각 자리의 숫자는 얼마를 나타낼까요', pages: '교 22~23 · 익 12~13',
          summary: '같은 숫자라도 놓인 자리에 따라 나타내는 값이 다름을 알아요.',
          concept: {
            bullets: [
              '4729에서 4는 <b>4000</b>, 7은 <b>700</b>, 2는 <b>20</b>, 9는 <b>9</b>를 나타내요.',
              '네 자리 수는 각 자리 값의 합으로 나타낼 수 있어요: <b>4729 = 4000 + 700 + 20 + 9</b>'
            ],
            exampleQ: '6842에서 숫자 8이 나타내는 값은 얼마일까요?',
            exampleSteps: ['8은 백의 자리에 있어요.', '따라서 8이 나타내는 값은 800이에요.'],
            exampleA: '800'
          }
        },
        {
          id: '2-2-u1-l5', order: 5, title: '뛰어 세어 볼까요', pages: '교 24~25 · 익 14~15',
          summary: '1000씩·100씩·10씩·1씩 앞뒤로 뛰어 세며 자리 바뀜을 익혀요.',
          concept: {
            bullets: [
              '1000씩 뛰어 세면 <b>천의 자리</b>, 100씩 뛰어 세면 <b>백의 자리</b> 숫자가 1씩 커져요.',
              '9에서 1이 더 커지면 윗자리로 올라가요! (예: 3980 → 3990 → <b>4000</b>)'
            ],
            exampleQ: '2750부터 100씩 3번 뛰어 센 수는 얼마일까요?',
            exampleSteps: ['2750 → 2850 → 2950 → 3050'],
            exampleA: '3050'
          }
        },
        {
          id: '2-2-u1-l6', order: 6, title: '수의 크기를 비교해 볼까요', pages: '교 26~27 · 익 16~17',
          summary: '높은 자리(천의 자리)부터 차례대로 비교하고 수 카드로 수를 만들어요.',
          concept: {
            bullets: [
              '두 네 자리 수는 <b>천의 자리 → 백의 자리 → 십의 자리 → 일의 자리</b> 순서로 비교해요.',
              '수 카드로 가장 작은 네 자리 수를 만들 때, <b>0은 맨 앞(천의 자리)에 올 수 없어요!</b>'
            ],
            exampleQ: '수 카드 [4, 0, 7, 2]로 만들 수 있는 가장 작은 네 자리 수는?',
            exampleSteps: ['0을 빼고 가장 작은 2를 천의 자리에 놓아요.', '남은 0, 4, 7을 작은 순서대로 놓으면 2047!'],
            exampleA: '2047'
          }
        }
      ]
    },
    {
      id: '2-2-u2',
      semester: '2-2',
      semesterLabel: '2학년 2학기',
      num: 2,
      title: '곱셈구구',
      shortTitle: '2. 곱셈구구',
      emoji: '✖️',
      pages: '교과서 32~59쪽 · 익힘 19~38쪽',
      theme: { main: '#8B5CF6', dark: '#6D28D9', soft: '#F5F3FF', border: '#C4B5FD', light: '#EDE9FE' },
      summary: '2~9단 곱셈구구와 1단·0의 곱, 곱셈표 규칙, 생활 문장제를 정복해요.',
      forbidden: '나눗셈(÷), 두 자리 수 × 한 자리 수 금지',
      ready: true,
      phase: 1,
      unitConcept: {
        title: '곱셈구구 핵심 정리',
        points: [
          '곱하는 수가 1씩 커지면 곱은 <b>그 단의 수만큼 커져요</b>. (예: 7 × 6 = 7 × 5 + 7 = 42)',
          '<b>1 × 어떤 수 = 어떤 수</b>, <b>0 × 어떤 수 = 0</b> (어떤 수에 0을 곱하면 언제나 0!)',
          '곱하는 두 수의 <b>순서를 바꾸어 곱해도 결과는 같아요</b>. (예: 3 × 8 = 8 × 3 = 24)'
        ],
        example: {
          q: '사탕이 한 봉지에 7개씩 6봉지 있고, 낱개로 5개 더 있습니다. 사탕은 모두 몇 개일까요?',
          step: '봉지 속 사탕: 7 × 6 = 42(개) → 낱개 더하기: 42 + 5 = 47(개)',
          a: '47개'
        }
      },
      lessons: [
        {
          id: '2-2-u2-l1', order: 1, title: '2단 곱셈구구를 알아볼까요', pages: '교 36~37 · 익 20~21',
          summary: '2씩 뛰어 세며 2단 곱셈구구를 익혀요.',
          concept: {
            bullets: ['2씩 묶어 세면 2단 곱셈구구가 돼요: 2, 4, 6, 8, 10, 12, 14, 16, 18', '곱하는 수가 1 커질 때마다 곱이 <b>2씩</b> 커져요.'],
            exampleQ: '젓가락이 2개씩 7쌍 있습니다. 모두 몇 개일까요?',
            exampleSteps: ['2씩 7묶음이므로 2 × 7 = 14'],
            exampleA: '14개'
          }
        },
        {
          id: '2-2-u2-l2', order: 2, title: '5단 곱셈구구를 알아볼까요', pages: '교 38~39 · 익 22~23',
          summary: '5씩 커지며 일의 자리가 5, 0으로 반복되는 5단을 익혀요.',
          concept: {
            bullets: ['5단 곱셈구구는 <b>5씩</b> 커져요: 5, 10, 15, 20, 25, 30, 35, 40, 45', '5단의 일의 자리 숫자는 항상 <b>5</b> 아니면 <b>0</b>이에요!'],
            exampleQ: '5 × 8은 5 × 7보다 얼마 더 클까요?',
            exampleSteps: ['5단은 곱하는 수가 1 커질 때마다 5씩 커져요.', '5 × 7 = 35, 5 × 8 = 40이므로 5 더 커요.'],
            exampleA: '5'
          }
        },
        {
          id: '2-2-u2-l3', order: 3, title: '3단, 6단 곱셈구구를 알아볼까요', pages: '교 40~43 · 익 24~25',
          summary: '3단과 6단을 익히고 6단이 3단의 2배임을 발견해요.',
          concept: {
            bullets: ['3단은 3씩 커지고, 6단은 6씩 커져요.', '같은 수를 곱하면 <b>6단의 곱은 3단 곱의 2배</b>예요! (예: 3×4=12, 6×4=24)'],
            exampleQ: '공책이 6권씩 4묶음 있습니다. 모두 몇 권일까요?',
            exampleSteps: ['6 × 4 = 24'],
            exampleA: '24권'
          }
        },
        {
          id: '2-2-u2-l4', order: 4, title: '4단, 8단 곱셈구구를 알아볼까요', pages: '교 44~47 · 익 26~27',
          summary: '4단과 8단을 익히고 8단이 4단의 2배임을 이해해요.',
          concept: {
            bullets: ['4단은 4씩, 8단은 8씩 커져요.', '8 × 5는 4 × 5(=20)의 2배인 <b>40</b>이에요!'],
            exampleQ: '우유가 8갑씩 6상자 있습니다. 모두 몇 갑일까요?',
            exampleSteps: ['8 × 6 = 48'],
            exampleA: '48갑'
          }
        },
        {
          id: '2-2-u2-l5', order: 5, title: '7단 곱셈구구를 알아볼까요', pages: '교 48~49 · 익 28~29',
          summary: '7씩 뛰어 세며 7단 곱셈구구를 익혀요.',
          concept: {
            bullets: ['7단은 7씩 커져요: 7, 14, 21, 28, 35, 42, 49, 56, 63', '7 × 6이 헷갈릴 때는 7 × 5(=35)에 7을 더해 <b>42</b>를 구해요!'],
            exampleQ: '일주일은 7일입니다. 4주일은 모두 며칠일까요?',
            exampleSteps: ['7일씩 4번이므로 7 × 4 = 28'],
            exampleA: '28일'
          }
        },
        {
          id: '2-2-u2-l6', order: 6, title: '9단 곱셈구구를 알아볼까요', pages: '교 50~51 · 익 30~31',
          summary: '9단의 신기한 규칙(십의 자리+1, 일의 자리-1, 자릿수 합=9)을 익혀요.',
          concept: {
            bullets: ['9단은 곱하는 수가 1 커질 때 <b>십의 자리는 1 커지고, 일의 자리는 1 작아져요</b>.', '9단 곱(9~81)의 십의 자리와 일의 자리 숫자를 더하면 항상 <b>9</b>예요! (예: 9×7=63 → 6+3=9)'],
            exampleQ: '9 × 8은 얼마일까요?',
            exampleSteps: ['9 × 8 = 72 (7 + 2 = 9로 검산할 수 있어요!)'],
            exampleA: '72'
          }
        },
        {
          id: '2-2-u2-l7', order: 7, title: '1단 곱셈구구와 0의 곱을 알아볼까요', pages: '교 52~53 · 익 32~33',
          summary: '1을 곱하면 그대로, 0을 곱하면 항상 0이 되는 원리를 익혀요.',
          concept: {
            bullets: ['어떤 수에 <b>1</b>을 곱하면 <b>그 수 그대로</b> 나와요. (1 × 7 = 7, 7 × 1 = 7)', '어떤 수에 <b>0</b>을 곱하면 <b>언제나 0</b>이에요! (0 × 8 = 0, 8 × 0 = 0)'],
            exampleQ: '사과가 0개씩 놓인 접시가 6개 있습니다. 사과는 모두 몇 개일까요?',
            exampleSteps: ['0 × 6 = 0'],
            exampleA: '0개'
          }
        },
        {
          id: '2-2-u2-l8', order: 8, title: '곱셈표를 만들어 볼까요', pages: '교 54~55 · 익 34~35',
          summary: '곱셈표의 규칙과 같은 곱이 나오는 여러 곱셈식을 찾아요.',
          concept: {
            bullets: ['두 수의 순서를 바꾸어 곱해도 곱은 같아요: <b>4 × 6 = 6 × 4 = 24</b>', '곱이 12인 식: 2×6, 3×4, 4×3, 6×2 / 곱이 24인 식: 3×8, 4×6, 6×4, 8×3'],
            exampleQ: '3 × 8과 곱이 같은 4단 곱셈구구는 무엇일까요?',
            exampleSteps: ['3 × 8 = 24', '4단에서 24가 되는 식은 4 × 6 = 24!'],
            exampleA: '6 (4 × 6 = 24)'
          }
        },
        {
          id: '2-2-u2-l9', order: 9, title: '곱셈구구로 문제를 해결해 볼까요', pages: '교 56~59 · 익 36~38',
          summary: '생활 문장제·2단계 응용·심화 추론 문제를 곱셈구구로 해결해요.',
          concept: {
            bullets: ['‘~씩 ~묶음’, ‘~의 ~배’ 문장을 보면 <b>곱셈식</b>을 먼저 세워요.', '2단계 문제는 <b>곱셈을 먼저 계산</b>한 뒤 남은 수를 더하거나 빼요!'],
            exampleQ: '지우개 6개씩 4묶음을 사서 친구에게 5개를 주었습니다. 남은 지우개는 몇 개일까요?',
            exampleSteps: ['전체: 6 × 4 = 24(개)', '남은 개수: 24 − 5 = 19(개)'],
            exampleA: '19개'
          }
        }
      ]
    },
    {
      id: '2-2-u3',
      semester: '2-2',
      semesterLabel: '2학년 2학기',
      num: 3,
      title: '길이 재기',
      shortTitle: '3. 길이 재기',
      emoji: '📏',
      pages: '교과서 62~79쪽 · 익힘 39~52쪽',
      theme: { main: '#F97316', dark: '#C2410C', soft: '#FFF7ED', border: '#FDBA74', light: '#FFEDD5' },
      summary: '1 m = 100 cm, 자로 재기, 길이의 합과 차, 길이 어림하기를 익혀요.',
      forbidden: 'mm, km, 소수 금지',
      ready: true,
      phase: 2,
      unitConcept: {
        title: '길이 재기 핵심 정리',
        points: [
          '<b>100 cm = 1 m</b> (1미터)예요. 예: <b>2 m 35 cm = 235 cm</b>, <b>408 cm = 4 m 8 cm</b>',
          '길이의 합·차는 <b>m는 m끼리, cm는 cm끼리</b> 계산하고, 100 cm가 되면 1 m로 받아올림해요.',
          '색테이프를 겹쳐 붙였을 때: <b>전체 길이 = (첫째 길이 + 둘째 길이) − 겹친 길이</b>!'
        ],
        example: {
          q: '1 m 70 cm + 1 m 50 cm는 얼마일까요?',
          step: 'cm끼리: 70+50=120 cm = 1 m 20 cm, m끼리: 1+1+1 = 3 m',
          a: '3 m 20 cm (320 cm)'
        }
      },
      lessons: [
        {
          id: '2-2-u3-l1', order: 1, title: 'cm보다 더 큰 단위를 알아볼까요', pages: '교 66~67 · 익 40~41',
          summary: '1 m = 100 cm 관계를 알고 몇 m 몇 cm와 몇 cm를 자유롭게 바꿔요.',
          concept: {
            bullets: ['100 cm는 <b>1 m</b>(1미터)와 같아요.', '<b>3 m 45 cm = 345 cm</b>, <b>207 cm = 2 m 7 cm</b>'],
            exampleQ: '2 m 40 cm는 몇 cm일까요?',
            exampleSteps: ['2 m = 200 cm', '200 cm + 40 cm = 240 cm'],
            exampleA: '240 cm'
          }
        },
        {
          id: '2-2-u3-l2', order: 2, title: '자로 길이를 재어 볼까요', pages: '교 68~69 · 익 42~43',
          summary: '눈금자에서 길이를 정확히 읽고 0이 아닌 눈금에서 잰 길이도 구해요.',
          concept: {
            bullets: ['눈금 0에서 시작하면 끝 눈금이 그대로 길이예요.', '0이 아닌 눈금에서 시작하면 <b>(끝 눈금 − 시작 눈금)</b>으로 구해요.'],
            exampleQ: '자의 눈금 2 cm에서 11 cm까지 놓인 연필의 길이는?',
            exampleSteps: ['11 − 2 = 9'],
            exampleA: '9 cm'
          }
        },
        {
          id: '2-2-u3-l3', order: 3, title: '길이의 합을 구해 볼까요', pages: '교 70~71 · 익 44~45',
          summary: 'm는 m끼리, cm는 cm끼리 더하고 100 cm를 1 m로 받아올림해요.',
          concept: {
            bullets: ['m는 m끼리, cm는 cm끼리 더해요.', 'cm의 합이 100 이상이면 <b>100 cm = 1 m</b>로 올려요!'],
            exampleQ: '1 m 60 cm + 2 m 55 cm는 얼마일까요?',
            exampleSteps: ['60 + 55 = 115 cm = 1 m 15 cm', '1 m + 2 m + 1 m = 4 m'],
            exampleA: '4 m 15 cm'
          }
        },
        {
          id: '2-2-u3-l4', order: 4, title: '길이의 차를 구해 볼까요', pages: '교 72~73 · 익 46~47',
          summary: '두 길이의 차를 구하고 cm가 부족할 때 1 m를 100 cm로 받아내림해요.',
          concept: {
            bullets: ['m는 m끼리, cm는 cm끼리 빼요.', '앞의 cm가 작으면 <b>1 m를 100 cm로 빌려와</b> 계산해요.'],
            exampleQ: '3 m 20 cm − 1 m 50 cm는 얼마일까요?',
            exampleSteps: ['3 m 20 cm = 2 m 120 cm', '120 − 50 = 70 cm, 2 − 1 = 1 m'],
            exampleA: '1 m 70 cm'
          }
        },
        {
          id: '2-2-u3-l5', order: 5, title: '길이를 어림해 볼까요', pages: '교 74~77 · 익 48~51',
          summary: '알맞은 단위(cm, m)를 고르고 생활 속 물건의 길이를 어림해요.',
          concept: {
            bullets: ['연필·공책·지우개는 <b>cm</b>, 교실 문·칠판·복도는 <b>m</b>가 어울려요.', '기준이 되는 내 한 뼘·양팔 길이를 떠올려 어림해요.'],
            exampleQ: '교실 칠판의 가로 길이에 알맞은 단위는?',
            exampleSteps: ['칠판은 1 m(100 cm)보다 훨씬 길어요.'],
            exampleA: 'm (약 4 m)'
          }
        },
        {
          id: '2-2-u3-l6', order: 6, title: '길이 재기 문제를 해결해 볼까요', pages: '교 78~79 · 익 52',
          summary: '겹쳐 붙인 색테이프와 여러 조건의 길이 문장제를 해결해요.',
          concept: {
            bullets: ['겹쳐 붙인 테이프: <b>전체 길이 = A + B − 겹친 길이</b>', '세 물건 비교 문제는 그림으로 길이를 차례대로 그려 봐요.'],
            exampleQ: '40 cm와 50 cm 테이프를 10 cm 겹쳐 붙이면 전체 길이는?',
            exampleSteps: ['40 + 50 − 10 = 80'],
            exampleA: '80 cm'
          }
        }
      ]
    },
    {
      id: '2-2-u4',
      semester: '2-2',
      semesterLabel: '2학년 2학기',
      num: 4,
      title: '시각과 시간',
      shortTitle: '4. 시각과 시간',
      emoji: '⏰',
      pages: '교과서 82~103쪽 · 익힘 53~68쪽',
      theme: { main: '#0EA5E9', dark: '#0369A1', soft: '#F0F9FF', border: '#7DD3FC', light: '#E0F2FE' },
      summary: '몇 시 몇 분(전), 1시간=60분, 걸린 시간, 하루=24시간, 달력을 익혀요.',
      forbidden: '초(seconds), 윤년 금지',
      ready: true,
      phase: 2,
      unitConcept: {
        title: '시각과 시간 핵심 정리',
        points: [
          '긴바늘(분침) 작은 눈금 1칸 = <b>1분</b>, 숫자 1칸 = <b>5분</b>. 예: 7시 50분 = <b>8시 10분 전</b>',
          '<b>1시간 = 60분</b>, <b>하루 = 24시간</b> (오전 12시간 + 오후 12시간)',
          '<b>1주일 = 7일</b>, <b>1년 = 12개월</b>. 같은 요일은 날짜가 7씩 커져요!'
        ],
        example: {
          q: '2시 40분부터 3시 25분까지 걸린 시간은 몇 분일까요?',
          step: '2시 40분 → 3시(20분) + 3시 → 3시 25분(25분)',
          a: '45분'
        }
      },
      lessons: [
        {
          id: '2-2-u4-l1', order: 1, title: '몇 시 몇 분을 읽어 볼까요 (1)', pages: '교 86~87 · 익 54~55',
          summary: '긴바늘이 가리키는 숫자에 5씩 뛰어 세어 5분 단위로 시각을 읽어요.',
          concept: {
            bullets: ['짧은바늘이 막 지난 숫자가 <b>시</b>예요.', '긴바늘은 숫자 1칸마다 <b>5분</b>씩 커져요.'],
            exampleQ: '짧은바늘이 4와 5 사이, 긴바늘이 7을 가리키면 몇 시 몇 분?',
            exampleSteps: ['시: 4시, 분: 5 × 7 = 35분'],
            exampleA: '4시 35분'
          }
        },
        {
          id: '2-2-u4-l2', order: 2, title: '몇 시 몇 분을 읽어 볼까요 (2)', pages: '교 88~89 · 익 56~57',
          summary: '작은 눈금 1칸(1분)까지 세어 정확한 몇 시 몇 분을 읽어요.',
          concept: {
            bullets: ['작은 눈금 1칸은 <b>1분</b>이에요.', '가까운 5분 눈금에서 작은 눈금을 1씩 더 세어 읽어요.'],
            exampleQ: '긴바늘이 숫자 4에서 작은 눈금 3칸 더 갔으면 몇 분?',
            exampleSteps: ['20분 + 3분 = 23분'],
            exampleA: '23분'
          }
        },
        {
          id: '2-2-u4-l3', order: 3, title: '여러 가지 방법으로 시각을 읽어 볼까요', pages: '교 90~91 · 익 58~59',
          summary: '다음 정시까지 남은 분을 세어 ‘몇 시 몇 분 전’으로 읽어요.',
          concept: {
            bullets: ['<b>○시 50분 = (○+1)시 10분 전</b>처럼 읽을 수 있어요.', '60에서 현재 분을 빼면 ‘몇 분 전’인지 알 수 있어요!'],
            exampleQ: '8시 55분을 ‘몇 시 몇 분 전’으로 읽으면?',
            exampleSteps: ['9시까지 60 − 55 = 5분 남았어요.'],
            exampleA: '9시 5분 전'
          }
        },
        {
          id: '2-2-u4-l4', order: 4, title: '1시간을 알아볼까요', pages: '교 92~93 · 익 60~61',
          summary: '1시간 = 60분 관계를 알고 몇 시간 몇 분과 몇 분을 서로 바꿔요.',
          concept: {
            bullets: ['긴바늘이 시계를 한 바퀴 돌면 <b>60분 = 1시간</b>이에요.', '예: <b>1시간 25분 = 85분</b>, <b>90분 = 1시간 30분</b>'],
            exampleQ: '1시간 35분은 몇 분일까요?',
            exampleSteps: ['60분 + 35분 = 95분'],
            exampleA: '95분'
          }
        },
        {
          id: '2-2-u4-l5', order: 5, title: '걸린 시간을 알아볼까요', pages: '교 94~95 · 익 62~63',
          summary: '시작 시각과 끝난 시각으로 걸린 시간과 거꾸로 시작 시각을 구해요.',
          concept: {
            bullets: ['정시를 넘길 때는 <b>정시까지 걸린 분 + 정시 이후 분</b>으로 나누어 더해요.', '끝난 시각에서 걸린 시간을 거꾸로 빼면 시작 시각을 알 수 있어요.'],
            exampleQ: '3시 45분부터 4시 20분까지 걸린 시간은?',
            exampleSteps: ['3시 45분→4시(15분), 4시→4시 20분(20분)', '15 + 20 = 35분'],
            exampleA: '35분'
          }
        },
        {
          id: '2-2-u4-l6', order: 6, title: '하루의 시간을 알아볼까요', pages: '교 96~97 · 익 64~65',
          summary: '하루 = 24시간과 오전·오후 시간의 흐름을 이해해요.',
          concept: {
            bullets: ['<b>하루 = 24시간</b> = 오전 12시간 + 오후 12시간', '오전 11시에서 2시간 뒤는 <b>오후 1시</b>예요.'],
            exampleQ: '오전 10시부터 오후 2시까지는 몇 시간일까요?',
            exampleSteps: ['오전 10시→낮 12시(2시간) + 낮 12시→오후 2시(2시간)'],
            exampleA: '4시간'
          }
        },
        {
          id: '2-2-u4-l7', order: 7, title: '달력을 알아볼까요', pages: '교 98~103 · 익 66~68',
          summary: '1주일 = 7일, 1년 = 12개월과 달력에서 날짜·요일을 추론해요.',
          concept: {
            bullets: ['<b>1주일 = 7일</b>, <b>1년 = 12개월</b>이에요.', '달력에서 바로 아래 칸은 <b>+7일</b>(같은 요일)이에요.'],
            exampleQ: '5월 6일이 화요일이면 2주일 뒤는 몇 월 며칠일까요?',
            exampleSteps: ['2주일 = 14일', '6 + 14 = 20일 (화요일)'],
            exampleA: '5월 20일'
          }
        }
      ]
    },
    {
      id: '2-2-u5',
      semester: '2-2',
      semesterLabel: '2학년 2학기',
      num: 5,
      title: '표와 그래프',
      shortTitle: '5. 표와 그래프',
      emoji: '📊',
      pages: '교과서 106~125쪽 · 익힘 69~80쪽',
      theme: { main: '#F59E0B', dark: '#B45309', soft: '#FFFBEB', border: '#FCD34D', light: '#FEF3C7' },
      summary: '자료를 분류해 표와 ○ 그래프로 나타내고 해석·추론하는 힘을 길러요.',
      forbidden: '막대그래프·그림그래프 용어 금지',
      ready: true,
      phase: 3,
      unitConcept: {
        title: '표와 그래프 핵심 정리',
        points: [
          '<b>표</b>는 항목별 수와 <b>합계</b>를 한눈에 정확히 알 수 있어 편리해요.',
          '<b>그래프(○)</b>는 어느 항목이 가장 많고 적은지 <b>높낮이로 쉽게 비교</b>할 수 있어요.',
          '표의 빈칸은 <b>합계에서 나머지 항목의 합을 빼서</b> 구해요!'
        ],
        example: {
          q: '전체 20명 중 사과 6명, 포도 5명, 딸기 4명이면 바나나는 몇 명?',
          step: '20 − (6 + 5 + 4) = 20 − 15 = 5',
          a: '5명'
        }
      },
      lessons: [
        {
          id: '2-2-u5-l1', order: 1, title: '자료를 분류하여 표로 나타내 볼까요', pages: '교 110~111 · 익 70~71',
          summary: '원자료를 빠짐없이 세어 표로 정리하고 합계를 구해요.',
          concept: {
            bullets: ['하나씩 지워 가며 세면 빠뜨리거나 중복하지 않아요.', '각 항목의 수를 모두 더하면 <b>합계</b>와 같아야 해요.'],
            exampleQ: '사과 4, 포도 6, 딸기 5이면 합계는?',
            exampleSteps: ['4 + 6 + 5 = 15'],
            exampleA: '15'
          }
        },
        {
          id: '2-2-u5-l2', order: 2, title: '자료를 조사하여 표로 나타내 볼까요', pages: '교 112~113 · 익 72~73',
          summary: '조사 순서를 익히고 조사한 표에서 빈칸과 차이를 구해요.',
          concept: {
            bullets: ['조사 순서: <b>주제 정하기 → 조사 방법 정하기 → 조사하기 → 표로 나타내기</b>', '빈칸 수 = 합계 − (다른 항목들의 합)'],
            exampleQ: '합계가 18명이고 다른 세 항목의 합이 13명이면 남은 항목은?',
            exampleSteps: ['18 − 13 = 5'],
            exampleA: '5명'
          }
        },
        {
          id: '2-2-u5-l3', order: 3, title: '자료를 분류하여 그래프로 나타내 볼까요', pages: '교 114~115 · 익 74~75',
          summary: '표의 수를 ○ 그래프로 옮기고 ○ 개수를 정확히 읽어요.',
          concept: {
            bullets: ['항목의 수만큼 아래칸부터 차례로 <b>○</b>를 그려요.', '○가 가장 높이 쌓인 항목이 가장 많아요.'],
            exampleQ: '그래프에서 딸기 칸에 ○가 7개 그려져 있으면 몇 명?',
            exampleSteps: ['○ 1개 = 1명이므로 7명이에요.'],
            exampleA: '7명'
          }
        },
        {
          id: '2-2-u5-l4', order: 4, title: '표와 그래프를 보고 무엇을 알 수 있을까요', pages: '교 116~119 · 익 76~77',
          summary: '가장 많은·적은 항목, 두 항목의 차·합, 그래프 해석을 익혀요.',
          concept: {
            bullets: ['가장 많은 항목과 가장 적은 항목의 차 = <b>(가장 큰 수) − (가장 작은 수)</b>', '표는 정확한 수와 합계, 그래프는 많고 적음 비교가 쉬워요.'],
            exampleQ: '가장 많은 항목이 8명, 가장 적은 항목이 3명이면 차이는?',
            exampleSteps: ['8 − 3 = 5'],
            exampleA: '5명'
          }
        },
        {
          id: '2-2-u5-l5', order: 5, title: '표와 그래프 문제를 해결해 볼까요', pages: '교 120~125 · 익 78~80',
          summary: '전학생 추가 변동과 조건 단서로 빈 표를 복원하는 심화 문제를 풀어요.',
          concept: {
            bullets: ['조건을 읽고 <b>확실히 아는 항목부터</b> 수를 적어 나가요.', '두 항목의 합과 차 단서를 함께 써서 빈칸을 찾아요.'],
            exampleQ: 'A와 B의 합이 11명이고 A가 B보다 3명 많으면 A는?',
            exampleSteps: ['4 + 7 = 11이고 7 − 4 = 3!'],
            exampleA: '7명'
          }
        }
      ]
    },
    {
      id: '2-2-u6',
      semester: '2-2',
      semesterLabel: '2학년 2학기',
      num: 6,
      title: '규칙 찾기',
      shortTitle: '6. 규칙 찾기',
      emoji: '🧩',
      pages: '교과서 128~145쪽 · 익힘 81~94쪽',
      theme: { main: '#EC4899', dark: '#BE185D', soft: '#FDF2F8', border: '#F9A8D4', light: '#FCE7F3' },
      summary: '무늬·쌓기나무·덧셈표·곱셈표·생활 속 규칙을 찾고 추론해요.',
      forbidden: '수열 공식·문자식 금지',
      ready: true,
      phase: 3,
      unitConcept: {
        title: '규칙 찾기 핵심 정리',
        points: [
          '<b>무늬 규칙</b>: 몇 개씩 한 묶음이 되풀이되는지(2개·3개·4개 반복) 먼저 찾아요.',
          '<b>쌓기나무 규칙</b>: 첫째 → 둘째 → 셋째로 갈 때 <b>몇 개씩 늘어나는지</b> 세어 봐요.',
          '<b>덧셈표·곱셈표 규칙</b>: 가로·세로·대각선(↘, ↙)으로 얼마씩 커지는지 확인해요!'
        ],
        example: {
          q: '● ▲ ■ ● ▲ ■ ... 규칙에서 10번째 모양은?',
          step: '3개씩 반복: 3, 6, 9번째가 ■ → 10번째는 다시 첫 번째 ●!',
          a: '● (동그라미)'
        }
      },
      lessons: [
        {
          id: '2-2-u6-l1', order: 1, title: '무늬에서 규칙을 찾아볼까요', pages: '교 132~135 · 익 82~85',
          summary: '한 줄 무늬와 2차원 격자 무늬에서 되풀이되는 규칙을 찾아요.',
          concept: {
            bullets: ['반복되는 기본 묶음을 <b>괄호로 묶어</b> 보면 다음 모양이 바로 보여요.', '격자 무늬는 가로줄과 세로줄의 밀림 규칙을 함께 봐요.'],
            exampleQ: '● ▲ ● ▲ ● □ 에서 □에 알맞은 모양은?',
            exampleSteps: ['(● ▲)가 반복되므로 ● 다음은 ▲!'],
            exampleA: '▲'
          }
        },
        {
          id: '2-2-u6-l2', order: 2, title: '쌓은 모양에서 규칙을 찾아볼까요', pages: '교 136~137 · 익 86~87',
          summary: '쌓기나무가 단계마다 늘어나는 규칙을 찾아 다음 개수를 구해요.',
          concept: {
            bullets: ['첫째, 둘째, 셋째 개수를 숫자로 적고 <b>늘어난 수</b>를 비교해요.', '같은 수씩 늘어나거나(예: +2), 1·2·3·4씩 늘어나는 규칙도 있어요.'],
            exampleQ: '쌓기나무가 2개, 4개, 6개씩 늘어날 때 다섯째는 몇 개?',
            exampleSteps: ['2 → 4 → 6 → 8 → 10'],
            exampleA: '10개'
          }
        },
        {
          id: '2-2-u6-l3', order: 3, title: '덧셈표에서 규칙을 찾아볼까요', pages: '교 138~139 · 익 88~89',
          summary: '덧셈표의 가로·세로·대각선 규칙으로 빈칸과 찢어진 표를 채워요.',
          concept: {
            bullets: ['덧셈표에서 오른쪽(→)·아래(↓)로 1칸 가면 <b>1씩 커져요</b>.', '대각선 ↘ 방향은 <b>2씩 커지고</b>, ↙ 방향은 <b>모두 같아요</b>!'],
            exampleQ: '덧셈표에서 ↘ 대각선이 4, 6, 8, ★이면 ★은?',
            exampleSteps: ['2씩 커지므로 8 + 2 = 10'],
            exampleA: '10'
          }
        },
        {
          id: '2-2-u6-l4', order: 4, title: '곱셈표에서 규칙을 찾아볼까요', pages: '교 140~141 · 익 90~91',
          summary: '곱셈표의 단별 뛰어 세기와 대칭 규칙으로 빈칸을 구해요.',
          concept: {
            bullets: ['곱셈표에서 각 줄은 그 <b>단의 수만큼</b>씩 커져요.', '찢어진 표는 가로·세로 차이로 몇 단인지 먼저 찾아요.'],
            exampleQ: '곱셈표의 한 가로줄이 12, 16, ★, 24이면 ★은?',
            exampleSteps: ['4씩 커지는 4단! 16 + 4 = 20'],
            exampleA: '20'
          }
        },
        {
          id: '2-2-u6-l5', order: 5, title: '생활에서 규칙을 찾아볼까요', pages: '교 142~143 · 익 92~93',
          summary: '수 배열표·달력·자리 번호 등 생활 속 규칙으로 빈칸을 찾아요.',
          concept: {
            bullets: ['백의 수 배열표: 오른쪽 +1, 아래쪽 <b>+10</b>, 대각선 ↘ <b>+11</b>', '달력: 오른쪽 +1일, 아래쪽 <b>+7일</b>'],
            exampleQ: '수 배열표에서 24의 바로 아래 칸 수는?',
            exampleSteps: ['아래로 1칸 가면 10 커져요: 24 + 10 = 34'],
            exampleA: '34'
          }
        },
        {
          id: '2-2-u6-l6', order: 6, title: '규칙 찾기 문제를 해결해 볼까요', pages: '교 144~145 · 익 94',
          summary: 'N번째 모양 찾기, 계차 증가 규칙, 복합 수 배열 추론을 해결해요.',
          concept: {
            bullets: ['반복 무늬의 N번째는 <b>묶음 크기만큼 뛰어 세어</b> 가까운 배수에서 찾아요.', '늘어나는 수가 1, 2, 3, 4...씩 커지는 규칙도 차근차근 적어 봐요!'],
            exampleQ: '1, 2, 4, 7, 11, ★에서 ★은?',
            exampleSteps: ['+1, +2, +3, +4 다음은 +5! 11 + 5 = 16'],
            exampleA: '16'
          }
        }
      ]
    },

    /* ===================== 2학년 1학기 (Phase 4 확장) ===================== */
    {
      id: '2-1-u1', semester: '2-1', semesterLabel: '2학년 1학기', num: 1,
      title: '세 자리 수', shortTitle: '1. 세 자리 수', emoji: '🧱',
      pages: '교과서 12~31쪽 · 익힘 5~18쪽',
      theme: { main: '#10B981', dark: '#047857', soft: '#ECFDF5', border: '#6EE7B7', light: '#D1FAE5' },
      summary: '100과 세 자리 수, 자릿값, 뛰어 세기, 크기 비교 (Phase 4 예정)',
      ready: false, phase: 4, lessons: []
    },
    {
      id: '2-1-u2', semester: '2-1', semesterLabel: '2학년 1학기', num: 2,
      title: '여러 가지 도형', shortTitle: '2. 여러 가지 도형', emoji: '🔺',
      pages: '교과서 32~59쪽 · 익힘 19~32쪽',
      theme: { main: '#6366F1', dark: '#4338CA', soft: '#EEF2FF', border: '#A5B4FC', light: '#E0E7FF' },
      summary: '원·삼각형·사각형, 변·꼭짓점, 칠교판, 쌓기나무 위치 (Phase 4 예정)',
      ready: false, phase: 4, lessons: []
    },
    {
      id: '2-1-u3', semester: '2-1', semesterLabel: '2학년 1학기', num: 3,
      title: '덧셈과 뺄셈', shortTitle: '3. 덧셈과 뺄셈', emoji: '➕',
      pages: '교과서 60~89쪽 · 익힘 33~52쪽',
      theme: { main: '#EC4899', dark: '#BE185D', soft: '#FDF2F8', border: '#F9A8D4', light: '#FCE7F3' },
      summary: '받아올림·받아내림 두 자리 수 계산, □ 구하기, 세 수 계산 (Phase 4 예정)',
      ready: false, phase: 4, lessons: []
    },
    {
      id: '2-1-u4', semester: '2-1', semesterLabel: '2학년 1학기', num: 4,
      title: '길이 재기', shortTitle: '4. 길이 재기', emoji: '📐',
      pages: '교과서 90~115쪽 · 익힘 53~66쪽',
      theme: { main: '#F97316', dark: '#C2410C', soft: '#FFF7ED', border: '#FDBA74', light: '#FFEDD5' },
      summary: '여러 단위로 재기, 1 cm 알기, 자로 재기, 어림하기 (Phase 4 예정)',
      ready: false, phase: 4, lessons: []
    },
    {
      id: '2-1-u5', semester: '2-1', semesterLabel: '2학년 1학기', num: 5,
      title: '분류하기', shortTitle: '5. 분류하기', emoji: '🗂️',
      pages: '교과서 116~135쪽 · 익힘 67~76쪽',
      theme: { main: '#F59E0B', dark: '#B45309', soft: '#FFFBEB', border: '#FCD34D', light: '#FEF3C7' },
      summary: '기준에 따라 분류하고 세어 결과 말하기 (Phase 4 예정)',
      ready: false, phase: 4, lessons: []
    },
    {
      id: '2-1-u6', semester: '2-1', semesterLabel: '2학년 1학기', num: 6,
      title: '곱셈', shortTitle: '6. 곱셈', emoji: '🌟',
      pages: '교과서 136~155쪽 · 익힘 77~90쪽',
      theme: { main: '#8B5CF6', dark: '#6D28D9', soft: '#F5F3FF', border: '#C4B5FD', light: '#EDE9FE' },
      summary: '묶어 세기, 몇의 몇 배, 곱셈식(×)으로 나타내기 (Phase 4 예정)',
      ready: false, phase: 4, lessons: []
    }
  ];

  MathBank.curriculum = {
    LEVELS: LEVELS,
    PRESETS: PRESETS,
    UNITS: UNITS,
    getLevel: function (id) {
      return LEVELS.find(function (l) { return l.id === Number(id); }) || LEVELS[0];
    },
    getUnit: function (id) {
      return UNITS.find(function (u) { return u.id === id; }) || UNITS[0];
    },
    getUnitsBySemester: function (sem) {
      return UNITS.filter(function (u) { return u.semester === sem; });
    },
    getReadyUnits: function (sem) {
      return UNITS.filter(function (u) { return u.ready && (!sem || u.semester === sem); });
    },
    getLesson: function (unitId, lessonId) {
      const u = this.getUnit(unitId);
      if (!u || !u.lessons) return null;
      return u.lessons.find(function (l) { return l.id === lessonId; }) || null;
    }
  };
})(window);
