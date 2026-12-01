/* =========================================================
   js/unit3-theater.js · 3단원「덧셈과 뺄셈」원리 극장 스토리보드 (전 9차시)
   수모형·가르기 나무·세로셈·띠 그림 시각화 + 실시간 TTS 스포트라이트 싱크
   ========================================================= */
(function (global) {
  'use strict';
  const MathApp = (global.MathApp = global.MathApp || {});

  function vCalc(spec) { return MathApp.unit3Visuals.renderVerticalCalc(spec); }
  function tape(spec) { return MathApp.unit3Visuals.renderTapeDiagram(spec); }
  function tStep(spec) { return MathApp.unit3Visuals.renderThreeStepCalc(spec); }
  function split(spec) { return MathApp.unit3Visuals.renderSplitCalc(spec); }
  function carryPic(spec) { return MathApp.unit3Visuals.renderCarryVisual(spec); }
  function borrowPic(spec) { return MathApp.unit3Visuals.renderBorrowVisual(spec); }
  function splitTree(spec) { return MathApp.unit3Visuals.renderSplitTreeVisual(spec); }
  function jumpSVG(spec) { return MathApp.unit3Visuals.renderJumpStrategySVG(spec); }
  function transferSVG(spec) { return MathApp.unit3Visuals.renderTransferVisualSVG(spec); }
  function shiftSVG(spec) { return MathApp.unit3Visuals.renderShiftBarSVG(spec); }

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
              return carryPic({ mode: 'ones', a: 17, b: 6, total: 23, aT: 1, aO: 7, bT: 0, bO: 6 });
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
              return splitTree({ a: 17, b: 6, b1: 3, b2: 3, round: 20, total: 23 });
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
              { target: 'jmp-0', html: '<b>방법 1 · 나누어 점프!</b> 19를 <b>10과 9</b>로 나누어요.', text: '방법 일! 나누어 점프하기! 십구를 십과 구로 나누어요.', match: ['방법일', '나누어', '십과'] },
              { target: 'jmp-1', html: '먼저 28에서 <b>+10</b> 크게 점프하면 <b>38</b>!', text: '먼저 이십팔에서 십을 크게 점프하면 삼십팔!', match: ['삼십팔', '38'] },
              { target: 'jmp-2', html: '이어서 <b>+9</b> 점프하면 <b>47</b> 도착!', text: '이어서 구를 더 점프하면 사십칠에 도착해요!', match: ['사십칠', '47'] }
            ],
            render: function () {
              return jumpSVG({
                mode: 'add-split',
                topText: '방법 1 · 19를 10과 9로 나누어 점프!',
                start: 28, step1: '+10', mid: 38, step2: '+9', end: 47
              });
            }
          },
          {
            cues: [
              { target: 'jmp-0', html: '<b>방법 2 · 크게 점프 후 1 되돌아오기!</b> 19는 <b>20보다 1 작아요</b>.', text: '방법 이! 십구는 이십보다 딱 일 작은 수예요.', match: ['방법이', '작은'] },
              { target: 'jmp-1', html: '그래서 먼저 28에서 편하게 <b>+20</b> 점프하면 <b>48</b>!', text: '그래서 먼저 이십팔에서 편하게 이십을 점프하면 사십팔!', match: ['사십팔', '48'] },
              { target: 'jmp-2', html: '1칸 더 갔으니 거꾸로 <b>−1</b> 돌아오면 <b>47</b>!', text: '한 칸 더 갔으니까 거꾸로 일 돌아오면 사십칠이에요!', match: ['돌아오면', '사십칠', '47'] }
            ],
            render: function () {
              return jumpSVG({
                mode: 'add-over',
                topText: '방법 2 · 19는 20보다 1 작아요! (+20 후 −1)',
                start: 28, step1: '+20', mid: 48, step2: '−1', end: 47
              });
            }
          },
          {
            cues: [
              { target: 'tr-0', html: '<b>방법 3 · 2를 건네줘서 30 만들기!</b> 28은 <b>2</b>만 더 있으면 30이에요.', text: '방법 삼! 이십팔은 이만 더 있으면 깔끔한 삼십이 돼요.', match: ['방법삼', '삼십'] },
              { target: 'tr-1', html: '19에서 <b>2를 떼어 28에게 건네주면</b> 19는 <b>17</b>이 돼요!', text: '십구에서 이를 떼어 이십팔에게 건네주면 십구는 십칠이 돼요!', match: ['건네주', '십칠', '17'] },
              { target: 'tr-2', html: '전체 개수는 그대로! 이제 쉬운 덧셈 <b>30 + 17 = 47</b>!', text: '전체 개수는 그대로니까, 쉬운 덧셈 삼십 더하기 십칠은 사십칠이에요!', match: ['사십칠', '47'] }
            ],
            render: function () {
              return transferSVG({ a: 28, b: 19, move: 2, newA: 30, newB: 17, total: 47 });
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
              return carryPic({ mode: 'tens', a: 62, b: 53, total: 115, aT: 6, aO: 2, bT: 5, bO: 3 });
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
              return borrowPic({ a: 23, b: 5, total: 18 });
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
              { target: 'jmp-0', html: '<b>방법 1 · 나누어 뒤로 점프!</b> 18을 <b>10과 8</b>로 나누어요.', text: '방법 일! 나누어 뒤로 점프하기! 십팔을 십과 팔로 나누어요.', match: ['방법일', '나누어', '십과'] },
              { target: 'jmp-1', html: '40에서 먼저 뒤로 <b>−10</b> 점프하면 <b>30</b>!', text: '사십에서 먼저 뒤로 십 점프하면 삼십!', match: ['삼십', '30'] },
              { target: 'jmp-2', html: '이어서 <b>−8</b> 더 뒤로 가면 <b>22</b> 도착!', text: '이어서 팔을 더 뒤로 가면 이십이에 도착해요!', match: ['이십이', '22'] }
            ],
            render: function () {
              return jumpSVG({
                mode: 'sub-split',
                topText: '방법 1 · 18을 10과 8로 나누어 뒤로 점프!',
                start: 40, step1: '−10', mid: 30, step2: '−8', end: 22
              });
            }
          },
          {
            cues: [
              { target: 'jmp-0', html: '<b>방법 2 · 크게 빼고 2 돌아오기!</b> 18은 <b>20보다 2 작아요</b>.', text: '방법 이! 십팔은 이십보다 이 작은 수예요.', match: ['방법이', '작은'] },
              { target: 'jmp-1', html: '40에서 편하게 <b>−20</b> 크게 빼면 <b>20</b>!', text: '사십에서 편하게 이십을 크게 빼면 이십!', match: ['크게빼면', '이십', '20'] },
              { target: 'jmp-2', html: '2칸 너무 많이 뺐으니 앞으로 <b>+2</b> 돌아오면 <b>22</b>!', text: '두 칸 너무 많이 뺐으니까 앞으로 이 돌아오면 이십이에요!', match: ['돌아오면', '이십이', '22'] }
            ],
            render: function () {
              return jumpSVG({
                mode: 'sub-over',
                topText: '방법 2 · 18은 20보다 2 작아요! (−20 후 +2)',
                start: 40, step1: '−20', mid: 20, step2: '+2', end: 22
              });
            }
          },
          {
            cues: [
              { target: 'sh-0', html: '<b>방법 3 · 똑같이 +2 밀기!</b> 18부터 40까지의 길이를 볼까요?', text: '방법 삼! 십팔부터 사십까지의 길이를 볼까요?', match: ['방법삼', '길이'] },
              { target: 'sh-1', html: '양쪽 끝을 똑같이 <b>+2</b> 밀어도 막대 길이는 그대로예요!', text: '양쪽 끝을 똑같이 이만큼 밀어도 막대 길이는 똑같아요!', match: ['밀어도', '똑같'] },
              { target: 'sh-2', html: '18→20, 40→42! 이제 쉬운 뺄셈 <b>42 − 20 = 22</b>!', text: '그래서 사십이 빼기 이십은 이십이가 돼요!', match: ['사십이', '이십이', '22'] }
            ],
            render: function () {
              return shiftSVG({ a: 40, b: 18, shift: 2, newA: 42, newB: 20, total: 22 });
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
              return (
                '<div class="th-vs-grid">' +
                  '<div class="th-vs-box bad th-cue-box" data-cue="sp-0">' +
                    '<div class="th-vs-head">❌ 5를 안 줄이면</div>' +
                    vCalc({ a: 54, b: 26, op: '−', result: 38 }) +
                  '</div>' +
                  '<div class="th-vs-box good th-cue-box" data-cue="sp-1">' +
                    '<div class="th-vs-head">⭕ 5 → 4로 줄이면</div>' +
                    vCalc({ a: 54, b: 26, op: '−', borrow: true, result: 28 }) +
                  '</div>' +
                '</div>'
              );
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
              return tape({
                whole: 10, partA: 7, partB: 3,
                wholeLabel: '전체 북극곰 10마리', labelA: '물 안', labelB: '물 밖',
                iconsA: '🐻‍❄️🐻‍❄️🐻‍❄️🐻‍❄️🐻‍❄️🐻‍❄️🐻‍❄️', iconsB: '🐻‍❄️🐻‍❄️🐻‍❄️'
              });
            }
          },
          {
            cues: [
              { target: 'tape-whole', html: '전체 <b>10</b>에서', text: '거꾸로 전체 십에서', match: ['전체', '십에서'] },
              { target: 'tape-b', html: '물 밖 <b>3</b>을 빼면', text: '물 밖 삼을 빼면', match: ['삼을', '빼면'] },
              { target: 'tape-a', html: '물 안 <b>7</b>이 남아요! (<b>10 − 3 = 7</b>)', text: '물 안 칠이 남아요! 십 빼기 삼은 칠!', match: ['칠이', '남아요'] }
            ],
            render: function () {
              return tape({
                whole: 10, partA: 7, partB: 3,
                wholeLabel: '전체 10마리', labelA: '남은 7마리', labelB: '빼는 3마리',
                iconsA: '🐻‍❄️🐻‍❄️🐻‍❄️🐻‍❄️🐻‍❄️🐻‍❄️🐻‍❄️', iconsB: '🐻‍❄️🐻‍❄️🐻‍❄️'
              });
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
              return tape({
                whole: 9, partA: 5, partB: '□',
                wholeLabel: '전체 9마리', labelA: '처음 5마리', labelB: '더 온 □마리',
                iconsA: '🐟🐟🐟🐟🐟', iconsB: '❓'
              });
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
              return tape({
                whole: 12, partA: 9, partB: '□',
                wholeLabel: '처음 12마리', labelA: '남은 9마리', labelB: '없어진 □마리',
                iconsA: '🦐🦐🦐🦐🦐🦐🦐🦐🦐', iconsB: '❓'
              });
            }
          }
        ]
      }
    ]
  });
})(window);
