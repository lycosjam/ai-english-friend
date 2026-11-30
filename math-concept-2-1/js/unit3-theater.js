/* =========================================================
   js/unit3-theater.js · 3단원「덧셈과 뺄셈」원리 극장 스토리보드 (전 9차시)
   실시간 TTS-시각 스포트라이트 싱크 + 노래방 자막 + 터치 듣기
   ========================================================= */
(function (global) {
  'use strict';
  const MathApp = (global.MathApp = global.MathApp || {});

  function vCalc(spec) { return MathApp.unit3Visuals.renderVerticalCalc(spec); }
  function tape(spec) { return MathApp.unit3Visuals.renderTapeDiagram(spec); }
  function tStep(spec) { return MathApp.unit3Visuals.renderThreeStepCalc(spec); }
  function split(spec) { return MathApp.unit3Visuals.renderSplitCalc(spec); }

  MathApp.theater.registerTheaters({
    /* 1차시 · 여러 가지 방법으로 덧셈 (1) · 17 + 6 = 23 */
    'u3-l1': [
      {
        tab: '① 일 모형 받아올림',
        scenes: [
          {
            cues: [
              { target: 'sp-0', html: '<b>17 + 6</b>! 먼저 일의 자리 <b>7 + 6 = 13</b>을 더해요.', text: '십칠 더하기 육! 먼저 일의 자리 칠 더하기 육은 십삼이에요.', match: ['일의자리', '십삼', '13'] },
              { target: 'sp-1', html: '13에서 <b>10을 십의 자리로 받아올림</b>해요!', text: '십삼에서 십을 십의 자리로 받아올림해요!', match: ['받아올림'] },
              { target: 'sp-2', html: '십이 1+1=<b>2개(20)</b>, 일이 <b>3개</b> → <b>23</b>!', text: '십이 두 개 이십, 일이 세 개라서 이십삼이 돼요!', match: ['이십삼', '23'] }
            ],
            render: function () {
              return split({
                title: '17 + 6 수모형 받아올림',
                steps: [
                  { badge: '① 일의 자리', text: '7 + 6 = <b>13</b> (10이 넘어요!)' },
                  { badge: '② 받아올림', text: '13 → <b>십 모형 1개(10)</b> + 일 모형 3개' },
                  { badge: '③ 합치기', text: '10 + 10 + 3 = <b class="c-h">23</b>' }
                ]
              });
            }
          }
        ]
      },
      {
        tab: '② 10 만들어 더하기',
        scenes: [
          {
            cues: [
              { target: 'sp-0', html: '17을 <b>20</b>으로 만들려면 <b>3</b>이 필요해요!', text: '십칠을 이십으로 만들려면 삼이 필요해요!', match: ['이십', '20', '삼이'] },
              { target: 'sp-1', html: '6을 <b>3과 3</b>으로 가르기해서 17+3=<b>20</b>!', text: '육을 삼과 삼으로 가르기해서 십칠 더하기 삼은 이십!', match: ['가르기', '이십'] },
              { target: 'sp-2', html: '남은 3을 더하면 <b>20 + 3 = 23</b>!', text: '남은 삼을 더하면 이십 더하기 삼은 이십삼이에요!', match: ['이십삼', '23'] }
            ],
            render: function () {
              return split({
                title: '17 + 6 가르기 전략',
                steps: [
                  { badge: '① 목표', text: '17 + <b>3</b> = <b>20</b> (깔끔한 몇십!)' },
                  { badge: '② 가르기', text: '6을 <b>3</b>과 <b>3</b>으로 나누어요' },
                  { badge: '③ 마무리', text: '20 + 3 = <b class="c-t">23</b>' }
                ]
              });
            }
          }
        ]
      }
    ],

    /* 2차시 · 여러 가지 방법으로 덧셈 (2) · 28 + 19, 18 + 24 */
    'u3-l2': [
      {
        tab: '① 28 + 19 세 가지 방법',
        scenes: [
          {
            cues: [
              { target: 'sp-0', html: '<b>방법 1</b>: 10 먼저 더하고(38) 9 더 더하기 → <b>47</b>!', text: '방법 일! 십을 먼저 더하고 구를 더 더하면 사십칠!', match: ['방법일', '먼저'] },
              { target: 'sp-1', html: '<b>방법 2</b>: 20 먼저 더하고(48) 1 빼기 → <b>47</b>!', text: '방법 이! 이십을 먼저 더하고 일을 빼도 사십칠!', match: ['방법이', '이십'] },
              { target: 'sp-2', html: '<b>방법 3</b>: 28을 <b>30</b>으로 만들고 19에서 2 빼기(17) → <b>47</b>!', text: '방법 삼! 이십팔을 삼십으로 바꾸어 더해도 사십칠이에요!', match: ['방법삼', '삼십'] }
            ],
            render: function () {
              return split({
                title: '28 + 19 = 47 여러 가지 방법 (교 66~67쪽)',
                steps: [
                  { badge: '방법 1', text: '28 + 10 = 38 → 38 + 9 = <b>47</b>' },
                  { badge: '방법 2', text: '28 + 20 = 48 → 48 − 1 = <b>47</b>' },
                  { badge: '방법 3', text: '30 + 17 = <b class="c-h">47</b> (+2, −2)' }
                ]
              });
            }
          }
        ]
      },
      {
        tab: '② 세로셈 받아올림 (18+24)',
        scenes: [
          {
            cues: [
              { target: 'vc-carry', html: '일의 자리 <b>8 + 4 = 12</b>! 십의 자리 위에 <b>받아올림 1</b>을 작게 써요.', text: '일의 자리 팔 더하기 사는 십이! 십의 자리 위에 받아올림 일을 작게 써요.', match: ['받아올림', '작게'] },
              { target: 'vc-res', html: '십의 자리 <b>1 + 1 + 2 = 4</b>! 정답은 <b>42</b>예요!', text: '십의 자리 일 더하기 일 더하기 이는 사! 정답은 사십이에요!', match: ['사십이', '42', '정답'] }
            ],
            render: function () {
              return vCalc({ a: 18, b: 24, op: '+', carry: 'tens', result: 42, cueResult: true, note: '일의 자리 8+4=12 → 십의 자리로 1 받아올림!' });
            }
          }
        ]
      }
    ],

    /* 3차시 · 덧셈을 해 볼까요 (합이 100 이상 · 62 + 53 = 115) */
    'u3-l3': [
      {
        tab: '① 십의 자리 받아올림 (62+53)',
        scenes: [
          {
            cues: [
              { target: 'sp-0', html: '일의 자리 <b>2 + 3 = 5</b>를 먼저 써요.', text: '일의 자리 이 더하기 삼은 오를 먼저 써요.', match: ['일의자리', '오를'] },
              { target: 'sp-1', html: '십의 자리 <b>60 + 50 = 110</b>! 십 모형 10개가 <b>백 모형 1개(100)</b>로!', text: '십의 자리 육십 더하기 오십은 백십! 십 모형 열 개가 백 모형 한 개로 올라가요.', match: ['백십', '백모형'] },
              { target: 'sp-2', html: '백의 자리에 <b>1</b>, 십의 자리에 <b>1</b>, 일의 자리에 <b>5</b> → <b>115</b>!', text: '그래서 정답은 백십오가 돼요!', match: ['백십오', '115'] }
            ],
            render: function () {
              return split({
                title: '62 + 53 = 115 (교 70~71쪽)',
                steps: [
                  { badge: '① 일의 자리', text: '2 + 3 = <b>5</b>' },
                  { badge: '② 십의 자리', text: '60 + 50 = <b>110</b> (백의 자리로 1 받아올림!)' },
                  { badge: '③ 합치기', text: '110 + 5 = <b class="c-h">115</b>' }
                ]
              });
            }
          }
        ]
      },
      {
        tab: '② 세로셈 한눈에 보기',
        scenes: [
          {
            cues: [
              { target: 'vc-carry', html: '십의 자리 6+5=11에서 <b>10(100)을 백의 자리로</b> 받아올림!', text: '십의 자리 육 더하기 오는 십일! 백의 자리로 일을 받아올림해요.', match: ['백의자리', '받아올림'] },
              { target: 'vc-res', html: '차례로 써 내려가면 <b>115</b> 완성!', text: '차례로 써 내려가면 백십오 완성!', match: ['백십오', '115'] }
            ],
            render: function () {
              return vCalc({ a: 62, b: 53, op: '+', carry: 'hundreds', result: 115, cueResult: true, note: '십 모형 10개 = 백 모형 1개 (100)!' });
            }
          }
        ]
      }
    ],

    /* 4차시 · 여러 가지 방법으로 뺄셈 (1) · 23 − 5 = 18 */
    'u3-l4': [
      {
        tab: '① 십 모형 1개 풀기 (23−5)',
        scenes: [
          {
            cues: [
              { target: 'sp-0', html: '일 모형 <b>3개에서 5개를 뺄 수 없어요</b>!', text: '일 모형 세 개에서 다섯 개를 뺄 수 없어요!', match: ['뺄수없어', '세개'] },
              { target: 'sp-1', html: '십 모형 1개를 <b>일 모형 10개로 풀어</b> 13개를 만들어요!', text: '십 모형 한 개를 일 모형 열 개로 풀어 열세 개를 만들어요!', match: ['풀어', '열세', '13'] },
              { target: 'sp-2', html: '<b>13 − 5 = 8</b>, 남은 십 모형 10과 합치면 <b>18</b>!', text: '십삼 빼기 오는 팔! 남은 십과 합치면 십팔이에요!', match: ['십팔', '18'] }
            ],
            render: function () {
              return split({
                title: '23 − 5 = 18 받아내림 (교 72~73쪽)',
                steps: [
                  { badge: '① 문제 발견', text: '3에서 5를 뺄 수 없어요!' },
                  { badge: '② 받아내림', text: '23 → <b>10</b>과 <b>13</b>으로 풀기' },
                  { badge: '③ 뺄셈 완성', text: '13 − 5 = 8 → 10 + 8 = <b class="c-t">18</b>' }
                ]
              });
            }
          }
        ]
      },
      {
        tab: '② 세로셈 받아내림',
        scenes: [
          {
            cues: [
              { target: 'vc-borrow', html: '십의 자리 <b>2</b>를 <b>1</b>로 줄이고, 일의 자리에 <b>10</b>을 빌려와요!', text: '십의 자리 이를 일로 줄이고, 일의 자리에 십을 빌려와요!', match: ['빌려', '줄이고'] },
              { target: 'vc-res', html: '<b>13 − 5 = 8</b>, 십의 자리 1 그대로 → <b>18</b>!', text: '십삼 빼기 오는 팔, 십의 자리 일 그대로 내려와 십팔이에요!', match: ['십팔', '18'] }
            ],
            render: function () {
              return vCalc({ a: 23, b: 5, op: '−', borrow: true, result: 18, cueResult: true, note: '2에서 1 빌려주고 일의 자리에 +10!' });
            }
          }
        ]
      }
    ],

    /* 5차시 · 여러 가지 방법으로 뺄셈 (2) · 40 − 18, 30 − 13 */
    'u3-l5': [
      {
        tab: '① 40 − 18 세 가지 방법',
        scenes: [
          {
            cues: [
              { target: 'sp-0', html: '<b>방법 1</b>: 10 먼저 빼고(30) 8 더 빼기 → <b>22</b>!', text: '방법 일! 십을 먼저 빼고 팔을 더 빼면 이십이!', match: ['방법일', '먼저'] },
              { target: 'sp-1', html: '<b>방법 2</b>: 20 먼저 빼고(20) 너무 많이 뺀 2 더하기 → <b>22</b>!', text: '방법 이! 이십을 먼저 빼고 이를 더해도 이십이!', match: ['방법이', '이십'] },
              { target: 'sp-2', html: '<b>방법 3</b>: 둘 다 +2 밀어 <b>42 − 20 = 22</b>!', text: '방법 삼! 둘 다 이만큼 밀어서 사십이 빼기 이십은 이십이에요!', match: ['방법삼', '밀어서'] }
            ],
            render: function () {
              return split({
                title: '40 − 18 = 22 여러 가지 방법 (교 74~75쪽)',
                steps: [
                  { badge: '방법 1', text: '40 − 10 = 30 → 30 − 8 = <b>22</b>' },
                  { badge: '방법 2', text: '40 − 20 = 20 → 20 + 2 = <b>22</b>' },
                  { badge: '방법 3', text: '42 − 20 = <b class="c-h">22</b> (둘 다 +2 밀기)' }
                ]
              });
            }
          }
        ]
      },
      {
        tab: '② 30 − 13 세로셈 (일 모형 0개!)',
        scenes: [
          {
            cues: [
              { target: 'vc-borrow', html: '일 모형이 <b>0개</b>! 십의 자리 3을 <b>2</b>로 줄이고 <b>10</b>을 빌려와요!', text: '일 모형이 영 개! 십의 자리 삼을 이로 줄이고 십을 빌려와요!', match: ['빌려', '줄이고'] },
              { target: 'vc-res', html: '<b>10 − 3 = 7</b>, <b>2 − 1 = 1</b> → 정답은 <b>17</b>!', text: '십 빼기 삼은 칠, 이 빼기 일은 일! 정답은 십칠이에요!', match: ['십칠', '17'] }
            ],
            render: function () {
              return vCalc({ a: 30, b: 13, op: '−', borrow: true, result: 17, cueResult: true, note: '30 → 20과 10으로 나누어 계산해요!' });
            }
          }
        ]
      }
    ],

    /* 6차시 · 뺄셈을 해 볼까요 · 54 − 26 = 28 */
    'u3-l6': [
      {
        tab: '① 54 − 26 받아내림 세로셈',
        scenes: [
          {
            cues: [
              { target: 'vc-borrow', html: '4에서 6을 뺄 수 없어요! 십의 자리 <b>5 → 4</b>, 일의 자리에 <b>+10</b>!', text: '사에서 육을 뺄 수 없어요! 십의 자리 오를 사로 줄이고 일의 자리에 십을 빌려와요!', match: ['사로', '빌려'] },
              { target: 'vc-res', html: '<b>14 − 6 = 8</b>, <b>4 − 2 = 2</b> → 정답은 <b>28</b>!', text: '십사 빼기 육은 팔, 사 빼기 이는 이! 정답은 이십팔이에요!', match: ['이십팔', '28'] }
            ],
            render: function () {
              return vCalc({ a: 54, b: 26, op: '−', borrow: true, result: 28, cueResult: true, note: '5에서 1을 빌려주었으니 5−2가 아니라 4−2예요!' });
            }
          }
        ]
      },
      {
        tab: '② 자주 하는 실수 주의!',
        scenes: [
          {
            cues: [
              { target: 'sp-0', html: '<b>주의!</b> 십의 자리에서 1을 빌려주고 <b>안 줄이는 실수</b>가 가장 많아요!', text: '주의하세요! 십의 자리에서 일을 빌려주고 안 줄이는 실수가 가장 많아요!', match: ['실수', '줄이는'] },
              { target: 'sp-1', html: '54 − 26에서 <b>5 − 2 = 38 (❌)</b>이 아니라 <b>4 − 2 = 28 (⭕)</b>!', text: '오십사 빼기 이십육은 삼십팔이 아니라, 사 빼기 이로 이십팔이에요!', match: ['이십팔', '28'] }
            ],
            render: function () {
              return split({
                title: '받아내림 실수 예방 체크!',
                steps: [
                  { badge: '❌ 실수', text: '5에서 1을 안 줄여 38로 쓰기' },
                  { badge: '⭕ 정답', text: '5 → <b>4</b>로 꼭 줄여서 4 − 2 = 2 → <b class="c-h">28</b>!' }
                ]
              });
            }
          }
        ]
      }
    ],

    /* 7차시 · 세 수의 계산을 해 볼까요 · 15 + 19 − 21 */
    'u3-l7': [
      {
        tab: '① 앞에서부터 ① → ②!',
        scenes: [
          {
            cues: [
              { target: 'ts-1', html: '<b>① 앞의 두 수 먼저!</b> 15 + 19 = <b>34</b>를 구해요.', text: '먼저 앞의 두 수! 십오 더하기 십구는 삼십사를 구해요.', match: ['먼저', '삼십사', '34'] },
              { target: 'ts-2', html: '<b>② 이어서 남은 수!</b> 34 − 21 = <b>13</b> 완성!', text: '이어서 남은 수! 삼십사 빼기 이십일은 십삼 완성!', match: ['이어서', '십삼', '13'] }
            ],
            render: function () {
              return tStep({ n1: 15, op1: '+', n2: 19, op2: '−', n3: 21, step1Result: 34, step2Result: 13 });
            }
          }
        ]
      },
      {
        tab: '② 뺄셈이 먼저 나올 때도!',
        scenes: [
          {
            cues: [
              { target: 'ts-1', html: '<b>① 앞의 뺄셈 먼저!</b> 35 − 17 = <b>18</b>!', text: '앞에 뺄셈이 있어도 앞에서부터! 삼십오 빼기 십칠은 십팔!', match: ['십팔', '18'] },
              { target: 'ts-2', html: '<b>② 이어서 덧셈!</b> 18 + 16 = <b>34</b>예요!', text: '이어서 십팔 더하기 십육은 삼십사예요!', match: ['삼십사', '34'] }
            ],
            render: function () {
              return tStep({ n1: 35, op1: '−', n2: 17, op2: '+', n3: 16, step1Result: 18, step2Result: 34 });
            }
          }
        ]
      }
    ],

    /* 8차시 · 덧셈과 뺄셈의 관계 · 7, 3, 10 */
    'u3-l8': [
      {
        tab: '① 띠 그림으로 덧셈↔뺄셈',
        scenes: [
          {
            cues: [
              { target: ['tape-a', 'tape-b'], html: '물 안 <b>7마리</b>와 물 밖 <b>3마리</b>를 더하면', text: '물 안 일곱 마리와 물 밖 세 마리를 더하면', match: ['일곱', '세마리'] },
              { target: 'tape-whole', html: '전체 <b>10마리</b>! (<b>7 + 3 = 10</b>)', text: '전체 열 마리! 칠 더하기 삼은 십이에요.', match: ['전체', '열마리', '10'] }
            ],
            render: function () {
              return tape({ whole: 10, partA: 7, partB: 3, wholeLabel: '전체 북극곰', labelA: '물 안', labelB: '물 밖' });
            }
          },
          {
            cues: [
              { target: 'tape-whole', html: '전체 <b>10</b>에서', text: '거꾸로 전체 십에서', match: ['전체', '십에서'] },
              { target: 'tape-b', html: '물 밖 <b>3</b>을 빼면', text: '물 밖 삼을 빼면', match: ['삼을', '빼면'] },
              { target: 'tape-a', html: '물 안 <b>7</b>이 남아요! (<b>10 − 3 = 7</b>)', text: '물 안 칠이 남아요! 십 빼기 삼은 칠!', match: ['칠이', '남아요'] }
            ],
            render: function () {
              return tape({ whole: 10, partA: 7, partB: 3, wholeLabel: '전체 10', labelA: '남은 7', labelB: '빼는 3' });
            }
          }
        ]
      }
    ],

    /* 9차시 · □가 사용된 식과 □의 값 구하기 */
    'u3-l9': [
      {
        tab: '① 덧셈식 5 + □ = 9',
        scenes: [
          {
            cues: [
              { target: 'tape-a', html: '처음 물고기 <b>5마리</b>에', text: '처음 물고기 다섯 마리에', match: ['다섯', '5'] },
              { target: 'tape-b', html: '<b>□마리</b>를 더 가져와', text: '네모 마리를 더 가져와', match: ['네모'] },
              { target: 'tape-whole', html: '전체 <b>9마리</b>! <b>□ = 9 − 5 = 4</b>예요!', text: '전체 아홉 마리가 됐어요! 네모는 구 빼기 오, 사예요!', match: ['아홉', '구빼기', '사예요'] }
            ],
            render: function () {
              return tape({ whole: 9, partA: 5, partB: '□', wholeLabel: '전체 9마리', labelA: '처음 5마리', labelB: '더 온 □마리' });
            }
          }
        ]
      },
      {
        tab: '② 뺄셈식 12 − □ = 9',
        scenes: [
          {
            cues: [
              { target: 'tape-whole', html: '처음 새우 <b>12마리</b> 중', text: '처음 새우 열두 마리 중에서', match: ['열두', '12'] },
              { target: 'tape-b', html: '<b>□마리</b>가 없어져', text: '네모 마리가 없어져', match: ['네모', '없어져'] },
              { target: 'tape-a', html: '<b>9마리</b> 남았어요! <b>□ = 12 − 9 = 3</b>!', text: '아홉 마리 남았어요! 네모는 십이 빼기 구, 삼이에요!', match: ['아홉', '삼이에요'] }
            ],
            render: function () {
              return tape({ whole: 12, partA: 9, partB: '□', wholeLabel: '처음 12마리', labelA: '남은 9마리', labelB: '없어진 □마리' });
            }
          }
        ]
      }
    ]
  });
})(window);
