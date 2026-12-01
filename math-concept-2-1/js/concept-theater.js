/* =========================================================
   js/concept-theater.js · 1화면 슬라이드형 「원리 극장」
   실시간 TTS-시각 스포트라이트 싱크 (포인터 👇 + 노래방 자막 + 터치 듣기)
   ========================================================= */
(function (global) {
  'use strict';
  const MathApp = (global.MathApp = global.MathApp || {});

  function hBlock(cls) {
    return '<div class="bt-hundred sm ' + (cls || '') + '"><span>100</span></div>';
  }
  function tRod(cls) {
    return '<div class="bt-ten sm ' + (cls || '') + '"><span>10</span></div>';
  }
  function oCube(cls) {
    return '<div class="bt-one sm ' + (cls || '') + '"></div>';
  }

  /* =========================================================
     1단원 6차시별 실시간 TTS 싱크 스토리보드
     각 scene.cues: [{ target, html, text, match }]
     - target: 슬라이드 내 [data-cue="..."] 요소 ID (문자열, 배열, 또는 'all')
     - html: 자막 바에 표시되는 짧은 조각 (강조 시 노래방 하이라이트)
     - text: TTS가 자연스럽게 읽을 한국어 문장 조각
     - match: Gemini Live outputTranscription 키워드 매칭 앵커
     ========================================================= */
  const UNIT1_THEATERS = {
    'u1-l1': [
      {
        tab: '① 10이 10개 → 100',
        scenes: [
          {
            cues: [
              { target: 'rods-9', html: '파란 <b>십 모형 9개</b>에', text: '파란 십 모형 아홉 개에', match: ['아홉', '9개'] },
              { target: 'rod-10', html: '<b>1개</b>가 더 오면', text: '한 개가 더 오면,', match: ['한개', '1개', '더오면'] },
              { target: 'pill-10', html: '모두 <b>10개</b>가 돼요!', text: '모두 열 개가 돼요!', match: ['모두', '열개', '10개'] }
            ],
            render: function () {
              return (
                '<div class="th-flex">' +
                  '<div class="th-cue-row">' +
                    '<div class="th-cue-box" data-cue="rods-9">' +
                      '<div class="bt-grid-t">' + Array(9).fill(0).map(function () { return tRod(''); }).join('') + '</div>' +
                    '</div>' +
                    '<div class="th-cue-box" data-cue="rod-10">' +
                      tRod('th-glow-gold') +
                    '</div>' +
                  '</div>' +
                  '<div class="th-pill blue th-cue-box" data-cue="pill-10">십 모형 10개!</div>' +
                '</div>'
              );
            }
          },
          {
            cues: [
              { target: 'squeeze-10', html: '<b>십 모형 10개</b>를 빈틈없이', text: '십 모형 열 개를 빈틈없이', match: ['십모형', '열개'] },
              { target: 'merge-pill', html: '<b>가운데로 꾹 합쳐</b> 볼까요?', text: '가운데로 꾹 합쳐 볼까요?', match: ['가운데', '합쳐'] }
            ],
            render: function () {
              return (
                '<div class="th-flex">' +
                  '<div class="th-cue-box" data-cue="squeeze-10">' +
                    '<div class="bt-grid-t th-squeeze">' + Array(10).fill(0).map(function () { return tRod(''); }).join('') + '</div>' +
                  '</div>' +
                  '<div class="th-pill amber th-cue-box" data-cue="merge-pill">✨ 10개가 하나로 합체!</div>' +
                '</div>'
              );
            }
          },
          {
            cues: [
              { target: 'hero-100', html: '짜잔! 초록 <b>백 모형 1개</b>가 되었어요!', text: '짜잔! 초록 백 모형 한 개가 되었어요!', match: ['백모형', '한개'] },
              { target: 'eq-100', html: '<b>100</b>은 <b>백</b>이라고 읽어요.', text: '100은 백이라고 읽어요.', match: ['백이라고', '읽어요'] }
            ],
            render: function () {
              return (
                '<div class="th-flex">' +
                  '<div class="th-hero-block th-cue-box" data-cue="hero-100">' +
                    '<div class="bt-hundred"><span>100</span></div>' +
                    '<span class="th-sparkle s1">✨</span><span class="th-sparkle s2">⭐</span>' +
                  '</div>' +
                  '<div class="th-big-eq th-cue-box" data-cue="eq-100">10이 10개 = <b class="c-h">100 (백)</b></div>' +
                '</div>'
              );
            }
          }
        ]
      },
      {
        tab: '② 수직선에서 100',
        scenes: [
          {
            cues: [
              { target: 'nl-pt-0', html: '수직선 <b>90</b>에서', text: '수직선 구십에서', match: ['구십', '90'] },
              { target: 'nl-arc-0', html: '<b>+10만큼</b> 크게 점프하면', text: '십만큼 크게 점프하면', match: ['십만큼', '점프'] },
              { target: 'nl-pt-10', html: '<b>100</b>에 도착해요!', text: '백에 도착해요!', match: ['백에', '도착', '100'] }
            ],
            render: function () {
              return MathApp.labs.renderVisual({
                type: 'number-line',
                nums: [90, 91, 92, 93, 94, 95, 96, 97, 98, 99, 100],
                highlight: 100,
                arcs: [{ from: 0, to: 10, label: '+10', color: '#2563EB' }]
              });
            }
          },
          {
            cues: [
              { target: 'nl-pt-4', html: '이번엔 <b>99</b>에서', text: '이번엔 구십구에서', match: ['구십구', '99'] },
              { target: 'nl-arc-0', html: '<b>+1만큼</b> 한 걸음 더 가도', text: '일만큼 한 걸음 더 가도', match: ['일만큼', '1만큼', '한걸음'] },
              { target: 'nl-pt-5', html: '<b>100(백)</b>이에요!', text: '백이에요!', match: ['백이에요', '100'] }
            ],
            render: function () {
              return MathApp.labs.renderVisual({
                type: 'number-line',
                nums: [95, 96, 97, 98, 99, 100],
                highlight: 100,
                arcs: [{ from: 4, to: 5, label: '+1', color: '#EA580C' }]
              });
            }
          }
        ]
      }
    ],

    'u1-l2': [
      {
        tab: '① 몇백 읽기 (400)',
        scenes: [
          {
            cues: [
              { target: 'b1', html: '백 모형 1개면 <b>100</b>,', text: '백 모형이 한 개면 백,', match: ['한개', '백'] },
              { target: 'b2', html: '2개면 <b>200</b>,', text: '두 개면 이백,', match: ['두개', '이백', '200'] },
              { target: 'b3', html: '3개면 <b>300</b>,', text: '세 개면 삼백,', match: ['세개', '삼백', '300'] },
              { target: 'b4', html: '4개면 <b>400</b>이 돼요!', text: '네 개면 사백이 돼요!', match: ['네개', '사백', '400'] }
            ],
            render: function () {
              return (
                '<div class="th-count-row">' +
                  '<div class="th-count-item th-cue-box" data-cue="b1">' + hBlock() + '<b>100</b></div>' +
                  '<div class="th-count-item th-cue-box" data-cue="b2">' + hBlock() + '<b>200</b></div>' +
                  '<div class="th-count-item th-cue-box" data-cue="b3">' + hBlock() + '<b>300</b></div>' +
                  '<div class="th-count-item th-cue-box" data-cue="b4">' + hBlock('th-glow-gold') + '<b class="c-h">400</b></div>' +
                '</div>'
              );
            }
          },
          {
            cues: [
              { target: 'sl-h4', html: '100이 4개니까 백의 자리에 <b>4</b>,', text: '백이 네 개니까 백의 자리에 사,', match: ['백의자리', '사'] },
              { target: ['sl-t0', 'sl-o0'], html: '십·일의 자리는 <b>0, 0</b>을 써서', text: '십의 자리와 일의 자리는 영을 써서', match: ['십의자리', '영을'] },
              { target: 'eq-400', html: '<b>400(사백)</b>이라고 읽어요!', text: '사백이라고 읽어요!', match: ['사백이라고', '읽어요'] }
            ],
            render: function () {
              return (
                '<div class="th-flex">' +
                  '<div class="th-slots">' +
                    '<div class="th-slot h filled th-cue-box" data-cue="sl-h4"><small>백 모형 4개</small><b>4</b></div>' +
                    '<div class="th-slot t th-cue-box" data-cue="sl-t0"><small>십 모형</small><b>0</b></div>' +
                    '<div class="th-slot o th-cue-box" data-cue="sl-o0"><small>일 모형</small><b>0</b></div>' +
                  '</div>' +
                  '<div class="th-big-eq th-cue-box" data-cue="eq-400"><b class="c-h">400</b> = 사백</div>' +
                '</div>'
              );
            }
          }
        ]
      },
      {
        tab: '② 10권 상자 합체',
        scenes: [
          {
            cues: [
              { target: 'box-300', html: '<b>100권 상자 3개</b>와', text: '백 권 상자 세 개와', match: ['백권', '세개'] },
              { target: 'box-10x10', html: '<b>10권 상자 10개</b>가 있어요.', text: '십 권 상자 열 개가 있어요.', match: ['십권', '열개'] }
            ],
            render: function () {
              return (
                '<div class="th-flex">' +
                  '<div class="th-box-row">' +
                    '<div class="th-cue-box th-box-row" data-cue="box-300">' +
                      '<span class="bundle-chip hundreds">100</span><span class="bundle-chip hundreds">100</span><span class="bundle-chip hundreds">100</span>' +
                    '</div>' +
                    '<span class="th-plus">+</span>' +
                    '<div class="th-mini-tens th-cue-box" data-cue="box-10x10">' +
                      Array(10).fill(0).map(function () { return '<span class="bundle-chip tens sm">10</span>'; }).join('') +
                    '</div>' +
                  '</div>' +
                '</div>'
              );
            }
          },
          {
            cues: [
              { target: 'tens-grp', html: '<b>10권 상자 10개</b>를 모으면', text: '십 권 상자 열 개를 모으면', match: ['열개', '모으면'] },
              { target: 'new-100', html: '<b>100권 상자 1개</b>로 변신!', text: '백 권 상자 한 개로 변신해요!', match: ['백권', '변신'] }
            ],
            render: function () {
              return (
                '<div class="th-flex">' +
                  '<div class="th-box-row">' +
                    '<span class="bundle-chip tens th-cue-box" data-cue="tens-grp">10권 10개</span>' +
                    '<span class="vis-arrow">➜</span>' +
                    '<span class="bundle-chip hundreds th-cue-box" data-cue="new-100">100권 1상자!</span>' +
                  '</div>' +
                '</div>'
              );
            }
          },
          {
            cues: [
              { target: 'all-4', html: '원래 3상자 + 새 1상자 = <b>4상자</b>,', text: '원래 세 상자에 한 상자를 더하면 네 상자,', match: ['세상자', '네상자'] },
              { target: 'eq-400b', html: '모두 <b>400권</b>이에요!', text: '모두 사백 권이에요!', match: ['모두', '사백권'] }
            ],
            render: function () {
              return (
                '<div class="th-flex">' +
                  '<div class="th-box-row th-cue-box" data-cue="all-4">' +
                    '<span class="bundle-chip hundreds">100</span>' +
                    '<span class="bundle-chip hundreds">100</span>' +
                    '<span class="bundle-chip hundreds">100</span>' +
                    '<span class="bundle-chip hundreds th-glow-gold">100</span>' +
                  '</div>' +
                  '<div class="th-big-eq th-cue-box" data-cue="eq-400b">300 + 100 = <b class="c-h">400권</b></div>' +
                '</div>'
              );
            }
          }
        ]
      }
    ],

    'u1-l3': [
      {
        tab: '① 254 차례로 합체',
        scenes: [
          {
            cues: [
              { target: 'bt-h', html: '먼저 <b>백 모형 2개</b>!', text: '먼저 백 모형 두 개!', match: ['백모형', '두개'] },
              { target: 'sl-h', html: '백의 자리에 <b>2</b> (이백)!', text: '백의 자리에 이, 이백이에요.', match: ['백의자리', '이백'] }
            ],
            render: function () {
              return (
                '<div class="th-build-stage">' +
                  '<div class="th-bt-row">' +
                    '<div class="th-bt-grp active-h th-cue-box" data-cue="bt-h">' + hBlock() + hBlock() + '</div>' +
                    '<div class="th-bt-grp dim">' + Array(5).fill(0).map(function () { return tRod(); }).join('') + '</div>' +
                    '<div class="th-bt-grp dim">' + Array(4).fill(0).map(function () { return oCube(); }).join('') + '</div>' +
                  '</div>' +
                  '<div class="th-slots">' +
                    '<div class="th-slot h filled th-cue-box" data-cue="sl-h"><small>백의 자리</small><b>2</b></div>' +
                    '<div class="th-slot t"><small>십의 자리</small><b>?</b></div>' +
                    '<div class="th-slot o"><small>일의 자리</small><b>?</b></div>' +
                  '</div>' +
                '</div>'
              );
            }
          },
          {
            cues: [
              { target: 'bt-t', html: '다음 <b>십 모형 5개</b>!', text: '다음은 십 모형 다섯 개!', match: ['십모형', '다섯'] },
              { target: 'sl-t', html: '십의 자리에 <b>5</b> (오십)!', text: '십의 자리에 오, 오십이에요.', match: ['십의자리', '오십'] }
            ],
            render: function () {
              return (
                '<div class="th-build-stage">' +
                  '<div class="th-bt-row">' +
                    '<div class="th-bt-grp dim">' + hBlock() + hBlock() + '</div>' +
                    '<div class="th-bt-grp active-t th-cue-box" data-cue="bt-t">' + Array(5).fill(0).map(function () { return tRod(); }).join('') + '</div>' +
                    '<div class="th-bt-grp dim">' + Array(4).fill(0).map(function () { return oCube(); }).join('') + '</div>' +
                  '</div>' +
                  '<div class="th-slots">' +
                    '<div class="th-slot h filled"><small>백의 자리</small><b>2</b></div>' +
                    '<div class="th-slot t filled th-cue-box" data-cue="sl-t"><small>십의 자리</small><b>5</b></div>' +
                    '<div class="th-slot o"><small>일의 자리</small><b>?</b></div>' +
                  '</div>' +
                '</div>'
              );
            }
          },
          {
            cues: [
              { target: 'bt-o', html: '마지막 <b>일 모형 4개</b>!', text: '마지막으로 일 모형 네 개!', match: ['일모형', '네개'] },
              { target: 'sl-o', html: '일의 자리에 <b>4</b>,', text: '일의 자리에 사!', match: ['일의자리'] },
              { target: 'eq-254', html: '합치면 <b>254 (이백오십사)</b> 완성!', text: '차례로 합치면 이백오십사가 돼요.', match: ['합치면', '이백오십사', '254'] }
            ],
            render: function () {
              return (
                '<div class="th-build-stage">' +
                  '<div class="th-bt-row">' +
                    '<div class="th-bt-grp">' + hBlock() + hBlock() + '</div>' +
                    '<div class="th-bt-grp">' + Array(5).fill(0).map(function () { return tRod(); }).join('') + '</div>' +
                    '<div class="th-bt-grp active-o th-cue-box" data-cue="bt-o">' + Array(4).fill(0).map(function () { return oCube(); }).join('') + '</div>' +
                  '</div>' +
                  '<div class="th-slots">' +
                    '<div class="th-slot h filled"><small>백의 자리</small><b>2</b></div>' +
                    '<div class="th-slot t filled"><small>십의 자리</small><b>5</b></div>' +
                    '<div class="th-slot o filled th-cue-box" data-cue="sl-o"><small>일의 자리</small><b>4</b></div>' +
                  '</div>' +
                  '<div class="th-big-eq th-cue-box" data-cue="eq-254">254 · <b>이백오십사</b></div>' +
                '</div>'
              );
            }
          }
        ]
      },
      {
        tab: '② 0 주의! 47 vs 407',
        scenes: [
          {
            cues: [
              { target: 'bt-h4', html: '<b>백 모형 4개</b>,', text: '백 모형 네 개,', match: ['백모형', '네개'] },
              { target: 'bt-t0', html: '<b>십 모형은 0개</b>,', text: '십 모형은 없고,', match: ['십모형', '없고'] },
              { target: 'bt-o7', html: '<b>일 모형 7개</b>예요. 47이라고 쓸까?', text: '일 모형 일곱 개예요. 사십칠이라고 쓰면 될까요?', match: ['일모형', '일곱', '사십칠'] }
            ],
            render: function () {
              return (
                '<div class="th-build-stage">' +
                  '<div class="th-bt-row">' +
                    '<div class="th-bt-grp th-cue-box" data-cue="bt-h4">' + hBlock() + hBlock() + hBlock() + hBlock() + '</div>' +
                    '<div class="th-empty-slot th-cue-box" data-cue="bt-t0">십 모형<br/>0개</div>' +
                    '<div class="th-bt-grp th-cue-box" data-cue="bt-o7">' + Array(7).fill(0).map(function () { return oCube(); }).join('') + '</div>' +
                  '</div>' +
                  '<div class="th-pill amber">🤔 4하고 7만 쓰면 47 아닐까?</div>' +
                '</div>'
              );
            }
          },
          {
            cues: [
              { target: 'vs-47', html: '<b>47</b>은 십 모형이 4개고,', text: '아니에요! 사십칠은 십 모형이 네 개고,', match: ['사십칠', '47'] },
              { target: 'vs-407', html: '<b>407</b>은 큰 백 모형이 4개예요!', text: '사백칠은 큰 백 모형이 네 개예요.', match: ['사백칠', '407'] },
              { target: 'all', html: '크기가 완전히 달라요!', text: '크기가 완전히 달라요!', match: ['크기', '달라'] }
            ],
            render: function () {
              return (
                '<div class="th-vs-grid">' +
                  '<div class="th-vs-box bad th-cue-box" data-cue="vs-47">' +
                    '<div class="th-vs-head">❌ 47 (사십칠)</div>' +
                    '<div class="th-bt-row compact">' +
                      '<div class="th-bt-grp">' + Array(4).fill(0).map(function () { return tRod(); }).join('') + '</div>' +
                      '<div class="th-bt-grp">' + Array(7).fill(0).map(function () { return oCube(); }).join('') + '</div>' +
                    '</div>' +
                  '</div>' +
                  '<div class="th-vs-box good th-cue-box" data-cue="vs-407">' +
                    '<div class="th-vs-head">⭕ 407 (사백칠)</div>' +
                    '<div class="th-bt-row compact">' +
                      '<div class="th-bt-grp wrap2">' + hBlock() + hBlock() + hBlock() + hBlock() + '</div>' +
                      '<div class="th-bt-grp">' + Array(7).fill(0).map(function () { return oCube(); }).join('') + '</div>' +
                    '</div>' +
                  '</div>' +
                '</div>'
              );
            }
          },
          {
            cues: [
              { target: 'sl-zero', html: '십 모형이 없어도 <b>0</b>으로 자리를 꼭 지켜', text: '십 모형이 없을 때도 십의 자리에 영을 꼭 써서', match: ['십의자리', '영을'] },
              { target: 'eq-407', html: '<b>407(사백칠)</b>이라고 써요!', text: '사백칠이라고 적어요!', match: ['사백칠', '407'] }
            ],
            render: function () {
              return (
                '<div class="th-flex">' +
                  '<div class="th-slots">' +
                    '<div class="th-slot h filled"><small>백의 자리</small><b>4</b></div>' +
                    '<div class="th-slot t filled th-cue-box th-glow-gold" data-cue="sl-zero"><small>자리 지킴이!</small><b>0</b></div>' +
                    '<div class="th-slot o filled"><small>일의 자리</small><b>7</b></div>' +
                  '</div>' +
                  '<div class="th-big-eq th-cue-box" data-cue="eq-407">407 · <b>사백칠</b></div>' +
                '</div>'
              );
            }
          }
        ]
      }
    ],

    'u1-l4': [
      {
        tab: '① 두 3의 크기 비교',
        scenes: [
          {
            cues: [
              { target: 'd-h', html: '323에서 <b>앞의 백의 자리 3</b>과', text: '삼백이십삼에서 앞에 있는 백의 자리 삼과', match: ['앞에', '백의자리'] },
              { target: 'd-o', html: '<b>뒤의 일의 자리 3</b>은 같은 크기일까요?', text: '뒤에 있는 일의 자리 삼은 같은 크기일까요?', match: ['뒤에', '일의자리'] }
            ],
            render: function () {
              return (
                '<div class="th-flex">' +
                  '<div class="th-big-digits">' +
                    '<span class="th-d h th-cue-box" data-cue="d-h">3</span>' +
                    '<span class="th-d dim">2</span>' +
                    '<span class="th-d o th-cue-box" data-cue="d-o">3</span>' +
                  '</div>' +
                  '<div class="th-pill amber">두 숫자 3은 같은 크기일까?</div>' +
                '</div>'
              );
            }
          },
          {
            cues: [
              { target: 'box-300', html: '백의 자리 3은 <b>큰 백 모형 3개 = 300</b>,', text: '앞의 백의 자리 삼은 큰 백 모형 세 개, 삼백이고,', match: ['백모형', '삼백', '300'] },
              { target: 'box-3', html: '일의 자리 3은 <b>작은 일 모형 3개 = 3</b>이에요!', text: '뒤의 일의 자리 삼은 작은 일 모형 세 개, 그냥 삼이에요!', match: ['일모형', '그냥삼'] }
            ],
            render: function () {
              return (
                '<div class="th-vs-grid">' +
                  '<div class="th-vs-box good th-cue-box" data-cue="box-300">' +
                    '<div class="th-vs-head">백의 자리 3 = 300</div>' +
                    '<div class="th-bt-row compact">' + hBlock() + hBlock() + hBlock() + '</div>' +
                  '</div>' +
                  '<div class="th-vs-box pink th-cue-box" data-cue="box-3">' +
                    '<div class="th-vs-head">일의 자리 3 = 3</div>' +
                    '<div class="th-bt-row compact">' + oCube() + oCube() + oCube() + '</div>' +
                  '</div>' +
                '</div>'
              );
            }
          }
        ]
      },
      {
        tab: '② 자릿값 카드 펼치기',
        scenes: [
          {
            cues: [
              { target: 'pv-stack', html: '겹쳐진 숫자 카드 <b>323</b>을 옆으로 펼쳐 볼까요?', text: '겹쳐진 숫자 카드 삼백이십삼을 옆으로 펼쳐 볼까요?', match: ['323', '펼쳐'] }
            ],
            render: function () {
              return (
                '<div class="th-flex">' +
                  '<div class="pv-deck stacked th-cue-box" data-cue="pv-stack" style="min-height:86px;">' +
                    '<div class="pv-card h"><div class="pv-digits"><span>3</span><span class="zero">0</span><span class="zero">0</span></div></div>' +
                    '<div class="pv-card t"><div class="pv-digits"><span>2</span><span class="zero">0</span></div></div>' +
                    '<div class="pv-card o"><div class="pv-digits"><span>3</span></div></div>' +
                  '</div>' +
                '</div>'
              );
            }
          },
          {
            cues: [
              { target: 'pv-h', html: '백의 자리 <b>300</b>,', text: '백의 자리 삼백,', match: ['삼백', '300'] },
              { target: 'pv-t', html: '십의 자리 <b>20</b>,', text: '십의 자리 이십,', match: ['이십', '20'] },
              { target: 'pv-o', html: '일의 자리 <b>3</b>으로 펼쳐져요!', text: '일의 자리 삼으로 펼쳐져요!', match: ['일의자리', '삼으로'] }
            ],
            render: function () {
              return (
                '<div class="th-flex">' +
                  '<div class="vis-pvcards" style="border:none;background:transparent;padding:4px;">' +
                    '<div class="pv-mini h th-cue-box" data-cue="pv-h">300</div>' +
                    '<span class="pv-plus">+</span>' +
                    '<div class="pv-mini t th-cue-box" data-cue="pv-t">20</div>' +
                    '<span class="pv-plus">+</span>' +
                    '<div class="pv-mini o th-cue-box" data-cue="pv-o">3</div>' +
                  '</div>' +
                  '<div class="th-big-eq">323 = <b class="c-h">300</b> + <b class="c-t">20</b> + <b class="c-o">3</b></div>' +
                '</div>'
              );
            }
          }
        ]
      }
    ],

    'u1-l5': [
      {
        tab: '① 수직선 뛰어 세기',
        scenes: [
          {
            cues: [
              { target: 'nl-pt-0', html: '<b>215</b>에서 출발해', text: '이백십오에서 출발해', match: ['이백십오', '215'] },
              { target: ['nl-arc-0', 'nl-arc-1', 'nl-arc-2'], html: '<b>100씩</b> 뛰어 세면', text: '백씩 뛰어 세면', match: ['백씩', '100씩', '뛰어'] },
              { target: ['nl-pt-1', 'nl-pt-2', 'nl-pt-3', 'dig-100'], html: '<b>백의 자리</b>만 2→3→4→5로 커져요!', text: '삼백십오, 사백십오, 오백십오! 백의 자리만 일씩 커져요.', match: ['삼백십오', '315', '백의자리'] }
            ],
            render: function () {
              return (
                '<div class="th-flex">' +
                  MathApp.labs.renderVisual({
                    type: 'number-line',
                    nums: [215, 315, 415, 515],
                    highlight: 515,
                    arcs: [
                      { from: 0, to: 1, label: '+100', color: '#059669' },
                      { from: 1, to: 2, label: '+100', color: '#059669' },
                      { from: 2, to: 3, label: '+100', color: '#059669' }
                    ]
                  }) +
                  '<div class="th-place-chip h th-cue-box" data-cue="dig-100">+100 → 백의 자리 (<b>2→3→4→5</b>)</div>' +
                '</div>'
              );
            }
          },
          {
            cues: [
              { target: 'nl-pt-0', html: '이번엔 <b>215</b>에서', text: '이번엔 이백십오에서', match: ['이백십오', '215'] },
              { target: ['nl-arc-0', 'nl-arc-1', 'nl-arc-2'], html: '<b>10씩</b> 뛰어 세면', text: '십씩 뛰어 세면', match: ['십씩', '10씩', '뛰어'] },
              { target: ['nl-pt-1', 'nl-pt-2', 'nl-pt-3', 'dig-10'], html: '<b>십의 자리</b>만 1→2→3→4로 커져요!', text: '이백이십오, 이백삼십오, 이백사십오! 십의 자리만 일씩 커져요.', match: ['이백이십오', '225', '십의자리'] }
            ],
            render: function () {
              return (
                '<div class="th-flex">' +
                  MathApp.labs.renderVisual({
                    type: 'number-line',
                    nums: [215, 225, 235, 245],
                    highlight: 245,
                    arcs: [
                      { from: 0, to: 1, label: '+10', color: '#2563EB' },
                      { from: 1, to: 2, label: '+10', color: '#2563EB' },
                      { from: 2, to: 3, label: '+10', color: '#2563EB' }
                    ]
                  }) +
                  '<div class="th-place-chip t th-cue-box" data-cue="dig-10">+10 → 십의 자리 (<b>1→2→3→4</b>)</div>' +
                '</div>'
              );
            }
          },
          {
            cues: [
              { target: 'nl-pt-0', html: '마지막으로 <b>215</b>에서', text: '마지막으로 이백십오에서', match: ['이백십오', '215'] },
              { target: ['nl-arc-0', 'nl-arc-1', 'nl-arc-2'], html: '<b>1씩</b> 뛰어 세면', text: '일씩 뛰어 세면', match: ['일씩', '1씩', '뛰어'] },
              { target: ['nl-pt-1', 'nl-pt-2', 'nl-pt-3', 'dig-1'], html: '<b>일의 자리</b>만 5→6→7→8로 커져요!', text: '이백십육, 이백십칠, 이백십팔! 일의 자리만 일씩 커져요.', match: ['이백십육', '216', '일의자리'] }
            ],
            render: function () {
              return (
                '<div class="th-flex">' +
                  MathApp.labs.renderVisual({
                    type: 'number-line',
                    nums: [215, 216, 217, 218],
                    highlight: 218,
                    arcs: [
                      { from: 0, to: 1, label: '+1', color: '#DB2777' },
                      { from: 1, to: 2, label: '+1', color: '#DB2777' },
                      { from: 2, to: 3, label: '+1', color: '#DB2777' }
                    ]
                  }) +
                  '<div class="th-place-chip o th-cue-box" data-cue="dig-1">+1 → 일의 자리 (<b>5→6→7→8</b>)</div>' +
                '</div>'
              );
            }
          }
        ]
      },
      {
        tab: '② 999 다음은 1000!',
        scenes: [
          {
            cues: [
              { target: 'nl-pt-3', html: '<b>999</b>에서', text: '구백구십구에서', match: ['구백구십구', '999'] },
              { target: 'nl-arc-0', html: '<b>+1만큼</b> 더 커지면', text: '일만큼 더 커지면', match: ['일만큼', '커지면'] },
              { target: ['nl-pt-4', 'eq-1000'], html: '드디어 <b>1000(천)</b>이에요! 🎉', text: '드디어 천! 1000이라고 쓰고 천이라고 읽어요!', match: ['드디어', '천', '1000'] }
            ],
            render: function () {
              return (
                '<div class="th-flex">' +
                  MathApp.labs.renderVisual({
                    type: 'number-line',
                    nums: [996, 997, 998, 999, 1000],
                    highlight: 1000,
                    arcs: [{ from: 3, to: 4, label: '+1', color: '#EA580C' }]
                  }) +
                  '<div class="th-big-eq th-cue-box" data-cue="eq-1000">999 + 1 = <b class="c-h">1000 (천)</b> 🎉</div>' +
                '</div>'
              );
            }
          }
        ]
      }
    ],

    'u1-l6': [
      {
        tab: '① 백→십→일 순서 비교',
        scenes: [
          {
            cues: [
              { target: 'row-h', html: '먼저 <b>① 백의 자리</b> → 7과 7로 같아요!', text: '먼저 백의 자리를 열어요. 칠과 칠로 같네요.', match: ['백의자리', '칠과'] },
              { target: 'row-t', html: '다음 <b>② 십의 자리</b> → 1과 1로 또 같아요!', text: '다음엔 십의 자리를 열어요. 일과 일로 또 같네요.', match: ['십의자리', '일과'] }
            ],
            render: function () {
              return (
                '<div class="th-cmp-mini">' +
                  '<div class="th-cmp-line open h th-cue-box" data-cue="row-h"><b>7</b><span>① 백의 자리: 같아요!</span><b>7</b></div>' +
                  '<div class="th-cmp-line open t th-cue-box" data-cue="row-t"><b>1</b><span>② 십의 자리: 또 같아요!</span><b>1</b></div>' +
                  '<div class="th-cmp-line locked"><b>?</b><span>③ 일의 자리 🔒</span><b>?</b></div>' +
                '</div>'
              );
            }
          },
          {
            cues: [
              { target: 'o-left', html: '일의 자리 왼쪽은 <b>8</b>,', text: '일의 자리를 보면 왼쪽은 팔,', match: ['왼쪽', '팔'] },
              { target: 'o-right', html: '오른쪽은 <b>2</b>예요.', text: '오른쪽은 이예요.', match: ['오른쪽', '이예요'] },
              { target: 'o-win', html: '<b>8 > 2</b>이므로 <b>718</b>이 더 커요! 👑', text: '팔이 더 크니까 칠백십팔이 더 큰 수예요!', match: ['칠백십팔', '718', '큰수'] }
            ],
            render: function () {
              return (
                '<div class="th-flex">' +
                  '<div class="th-cmp-mini">' +
                    '<div class="th-cmp-line open h"><b>7</b><span>① 백의 자리: 같아요</span><b>7</b></div>' +
                    '<div class="th-cmp-line open t"><b>1</b><span>② 십의 자리: 같아요</span><b>1</b></div>' +
                    '<div class="th-cmp-line open o">' +
                      '<b class="win th-cue-box" data-cue="o-left">8 👑</b>' +
                      '<span>③ 일의 자리 비교!</span>' +
                      '<b class="th-cue-box" data-cue="o-right">2</b>' +
                    '</div>' +
                  '</div>' +
                  '<div class="th-big-eq th-cue-box" data-cue="o-win"><b>718 &gt; 712</b> (718 승!)</div>' +
                '</div>'
              );
            }
          }
        ]
      },
      {
        tab: '② 부등호 입 방향',
        scenes: [
          {
            cues: [
              { target: 'g-6', html: '<b>697</b>의 백의 자리는 <b>6</b>,', text: '육백구십칠의 백의 자리는 육,', match: ['육백구십칠', '697'] },
              { target: 'g-7', html: '<b>718</b>의 백의 자리는 <b>7</b>이에요.', text: '칠백십팔의 백의 자리는 칠이에요.', match: ['칠백십팔', '718'] },
              { target: ['g-sign', 'g-7'], html: '악어 입처럼 <b>더 큰 수 쪽으로 입을 쩍!</b>', text: '악어 입처럼 더 큰 수 칠백십팔 쪽으로 입을 크게 벌려요!', match: ['악어', '입을', '벌려'] }
            ],
            render: function () {
              return (
                '<div class="th-gator-stage">' +
                  '<div class="th-g-num th-cue-box" data-cue="g-6"><span class="c-h">6</span>97</div>' +
                  '<div class="th-g-sign decided th-cue-box" data-cue="g-sign">&lt;</div>' +
                  '<div class="th-g-num win th-cue-box" data-cue="g-7"><span class="c-h">7</span>18 🐊</div>' +
                '</div>'
              );
            }
          }
        ]
      }
    ]
  };

  /* 공용 폴백: 커스텀 스토리보드가 없는 차시도 1화면 슬라이드 극장으로 자동 변환 */
  function buildFallbackTopics(lesson) {
    return (lesson.concepts || []).map(function (c, idx) {
      return {
        tab: '①②③④'.charAt(idx) + ' ' + c.tag,
        scenes: [
          {
            cues: [
              {
                target: 'fb-main',
                html: '<b>' + c.title + '</b> — ' + c.body,
                text: c.speech || (c.title + '. ' + c.body)
              }
            ],
            render: function () {
              return (
                '<div class="th-flex th-cue-box" data-cue="fb-main">' +
                  (c.visual ? MathApp.labs.renderVisual(c.visual) : '') +
                  (c.formula ? '<div class="cc-formula" style="width:100%;">' + c.formula + '</div>' : '') +
                '</div>'
              );
            }
          }
        ]
      };
    });
  }

  function mountTheater(container, lesson, onOpenVoiceSettings) {
    if (!container || !lesson) return;
    const topics = UNIT1_THEATERS[lesson.id] || buildFallbackTopics(lesson);
    if (!topics.length) return;

    let topicIdx = 0;
    let sceneIdx = 0;
    let playing = false;
    let playTimer = null;
    let playRunId = 0;
    let activeCueIdx = -1;
    let isBuffering = false;

    function stopAutoPlay() {
      playing = false;
      isBuffering = false;
      playRunId++;
      if (playTimer) {
        clearTimeout(playTimer);
        playTimer = null;
      }
      MathApp.speech.stop();
    }

    function collectTargetIds(cue) {
      if (!cue || !cue.target || cue.target === 'all') return [];
      return Array.isArray(cue.target) ? cue.target : [cue.target];
    }

    function applyCueHighlight(cueIdx, keepFinal) {
      activeCueIdx = cueIdx;
      const sc = topics[topicIdx].scenes[sceneIdx];
      if (!sc) return;
      const cues = sc.cues || [];
      const isProg = !!sc.progressive;
      const stageEl = container.querySelector('#th-stage');
      const capEl = container.querySelector('#th-caption');

      // Update karaoke caption segments
      if (capEl) {
        capEl.querySelectorAll('[data-cap]').forEach(function (el) {
          const ci = Number(el.getAttribute('data-cap'));
          el.classList.toggle('speaking', cueIdx >= 0 && ci === cueIdx);
          el.classList.toggle('spoken', cueIdx >= 0 && ci < cueIdx);
        });
      }

      // Update visual stage spotlight + pointer + dimming (or progressive assembly)
      if (!stageEl) return;
      const cueEls = stageEl.querySelectorAll('[data-cue]');

      if (isProg) {
        // Progressive assembly mode: start with only cue 0 visible; assemble 0..cueIdx without dimming earlier blocks!
        const revealUpTo = keepFinal ? cues.length - 1 : (cueIdx < 0 ? 0 : cueIdx);
        const visibleSet = {};
        for (let i = 0; i <= revealUpTo && i < cues.length; i++) {
          collectTargetIds(cues[i]).forEach(function (id) { visibleSet[id] = true; });
        }
        const activeSet = {};
        if (cueIdx >= 0 && !keepFinal && cues[cueIdx]) {
          collectTargetIds(cues[cueIdx]).forEach(function (id) { activeSet[id] = true; });
        }
        cueEls.forEach(function (el) {
          const id = el.getAttribute('data-cue');
          const shown = !!visibleSet[id];
          const isAct = !!activeSet[id];
          el.classList.remove('th-cue-dim');
          el.classList.toggle('th-build-hidden', !shown);
          el.classList.toggle('th-build-shown', shown);
          el.classList.toggle('th-cue-active', isAct);
        });
        return;
      }

      if (cueIdx < 0 || !cues[cueIdx]) {
        cueEls.forEach(function (el) {
          el.classList.remove('th-cue-active', 'th-cue-dim', 'th-build-hidden', 'th-build-shown');
        });
        return;
      }

      const target = cues[cueIdx].target;
      const isAll = target === 'all';
      const targetList = Array.isArray(target) ? target : [target];

      cueEls.forEach(function (el) {
        const id = el.getAttribute('data-cue');
        const hit = isAll || targetList.indexOf(id) !== -1;
        el.classList.toggle('th-cue-active', hit);
        el.classList.toggle('th-cue-dim', !hit);
      });
    }

    function updateSpeakingIndicator(waiting) {
      isBuffering = !!waiting;
      const pill = container.querySelector('#th-live-ind');
      if (!pill) return;
      if (waiting) {
        pill.textContent = '🎙️ 준비 중…';
        pill.className = 'th-live-ind waiting';
      } else if (activeCueIdx >= 0) {
        pill.textContent = '🔊 설명 중';
        pill.className = 'th-live-ind speaking';
      } else {
        pill.textContent = '';
        pill.className = 'th-live-ind idle';
      }
    }

    function speakCurrentScene(onDone) {
      const sc = topics[topicIdx].scenes[sceneIdx];
      if (!sc || !sc.cues || !sc.cues.length) {
        if (onDone) onDone();
        return;
      }
      const myRun = playRunId;
      applyCueHighlight(-1);
      updateSpeakingIndicator(true);

      MathApp.speech.speakSynced(sc.cues, {
        force: true,
        onStart: function () {
          if (myRun !== playRunId) return;
          updateSpeakingIndicator(false);
        },
        onCue: function (ci) {
          if (myRun !== playRunId) return;
          applyCueHighlight(ci);
          updateSpeakingIndicator(false);
        },
        onEnd: function () {
          if (myRun !== playRunId) return;
          if (!playing) {
            applyCueHighlight(-1, !!sc.progressive);
            updateSpeakingIndicator(false);
          }
          if (onDone) onDone();
        }
      });
    }

    function speakSingleCue(ci) {
      const sc = topics[topicIdx].scenes[sceneIdx];
      if (!sc || !sc.cues || !sc.cues[ci]) return;
      stopAutoPlay();
      const myRun = playRunId;
      applyCueHighlight(ci);
      updateSpeakingIndicator(true);
      MathApp.speech.speakSynced([sc.cues[ci]], {
        force: true,
        onStart: function () {
          if (myRun !== playRunId) return;
          updateSpeakingIndicator(false);
        },
        onCue: function () {
          if (myRun !== playRunId) return;
          applyCueHighlight(ci);
        },
        onEnd: function () {
          if (myRun !== playRunId) return;
          applyCueHighlight(-1, !!sc.progressive);
          updateSpeakingIndicator(false);
        }
      });
    }

    function runAutoStep(runId) {
      if (!playing || runId !== playRunId) return;
      render();
      speakCurrentScene(function () {
        if (!playing || runId !== playRunId) return;
        const scenes = topics[topicIdx].scenes;
        if (sceneIdx < scenes.length - 1) {
          playTimer = setTimeout(function () {
            if (!playing || runId !== playRunId) return;
            sceneIdx++;
            MathApp.sound.playPop();
            runAutoStep(runId);
          }, 550);
        } else {
          playing = false;
          const curSc = scenes[sceneIdx];
          render();
          if (curSc && curSc.progressive) applyCueHighlight(-1, true);
        }
      });
    }

    function render() {
      const topic = topics[topicIdx];
      const scenes = topic.scenes;
      const sc = scenes[sceneIdx];
      const cues = sc.cues || [];
      const ttsSt = MathApp.speech.getStatus();
      const voiceBadgeLabel = ttsSt.mode === 'live'
        ? '🤖 AI'
        : '🔊 음성';

      const tabsHTML = topics.length > 1
        ? '<div class="th-tabs">' +
            topics.map(function (tp, i) {
              return '<button class="th-tab' + (i === topicIdx ? ' active' : '') + '" data-tidx="' + i + '">' + tp.tab + '</button>';
            }).join('') +
          '</div>'
        : '<div class="th-single-title">' + (topic.tab || '🎬 핵심 원리') + '</div>';

      const dotsHTML = scenes.map(function (_, i) {
        return '<button class="th-dot' + (i === sceneIdx ? ' active' : i < sceneIdx ? ' done' : '') + '" data-sidx="' + i + '" aria-label="장면 ' + (i + 1) + '"></button>';
      }).join('');

      const stageDotsHTML = scenes.length > 1
        ? '<div class="th-stage-dots">' +
            '<div class="th-dots">' + dotsHTML + '</div>' +
            '<span class="th-step-lbl">' + (sceneIdx + 1) + '/' + scenes.length + '</span>' +
          '</div>'
        : '';

      const captionSegsHTML = cues.map(function (c, i) {
        return '<span class="th-cap-seg" data-cap="' + i + '">' + c.html + '</span>';
      }).join(' ');

      const isLastScene = sceneIdx >= scenes.length - 1;
      const hasNextTopic = topicIdx < topics.length - 1;
      const nextBtnText = !isLastScene
        ? '다음 장면 ▶'
        : hasNextTopic
        ? '다음 주제 ▶'
        : '처음부터 ↺';

      container.innerHTML =
        '<section class="theater-card">' +
          '<div class="th-topbar">' +
            tabsHTML +
            '<button class="th-voice-pill ' + (ttsSt.mode === 'live' ? 'live' : '') + '" id="th-voice-cfg" title="음성(구글 라이브 TTS) 설정">' +
              voiceBadgeLabel + ' ⚙️' +
            '</button>' +
          '</div>' +
          '<div class="th-stage" id="th-stage">' +
            stageDotsHTML +
            '<div class="th-live-ind idle" id="th-live-ind"></div>' +
            '<div class="th-stage-inner" id="th-stage-inner">' +
              sc.render() +
            '</div>' +
          '</div>' +
          '<div class="th-caption-bar">' +
            '<div class="th-caption" id="th-caption">' + captionSegsHTML + '</div>' +
            '<button class="mini-speak-btn" id="th-speak" title="이 장면 싱크 재생">🔊</button>' +
          '</div>' +
          '<div class="th-controls">' +
            '<button class="btn btn-soft btn-sm" id="th-prev" ' + (sceneIdx === 0 && topicIdx === 0 ? 'disabled' : '') + '>◀ 이전</button>' +
            '<button class="btn ' + (playing ? 'btn-gold' : 'btn-primary') + ' btn-sm th-play-btn" id="th-play">' +
              (playing ? '⏹ 멈춤' : '▶ 자동 보기') +
            '</button>' +
            '<button class="btn btn-outline btn-sm" id="th-next">' + nextBtnText + '</button>' +
          '</div>' +
        '</section>';

      // Bind tap-to-focus on caption phrases
      container.querySelectorAll('[data-cap]').forEach(function (el) {
        el.addEventListener('click', function () {
          MathApp.sound.playTap();
          speakSingleCue(Number(el.getAttribute('data-cap')));
        });
      });

      // Bind tap-to-focus directly on slide visual elements!
      container.querySelectorAll('#th-stage [data-cue]').forEach(function (el) {
        el.style.cursor = 'pointer';
        el.addEventListener('click', function () {
          const cid = el.getAttribute('data-cue');
          const foundIdx = cues.findIndex(function (c) {
            if (c.target === cid) return true;
            if (Array.isArray(c.target) && c.target.indexOf(cid) !== -1) return true;
            return false;
          });
          if (foundIdx >= 0) {
            MathApp.sound.playTap();
            speakSingleCue(foundIdx);
          }
        });
      });

      container.querySelectorAll('[data-tidx]').forEach(function (b) {
        b.addEventListener('click', function () {
          stopAutoPlay();
          MathApp.sound.playTap();
          topicIdx = Number(b.getAttribute('data-tidx'));
          sceneIdx = 0;
          activeCueIdx = -1;
          render();
        });
      });

      container.querySelectorAll('[data-sidx]').forEach(function (b) {
        b.addEventListener('click', function () {
          stopAutoPlay();
          MathApp.sound.playTap();
          sceneIdx = Number(b.getAttribute('data-sidx'));
          activeCueIdx = -1;
          render();
          speakCurrentScene();
        });
      });

      container.querySelector('#th-speak').addEventListener('click', function () {
        stopAutoPlay();
        speakCurrentScene();
      });

      container.querySelector('#th-voice-cfg').addEventListener('click', function () {
        stopAutoPlay();
        MathApp.sound.playTap();
        if (onOpenVoiceSettings) onOpenVoiceSettings(render);
      });

      container.querySelector('#th-play').addEventListener('click', function () {
        MathApp.sound.playTap();
        if (playing) {
          stopAutoPlay();
          applyCueHighlight(-1);
          render();
          return;
        }
        if (sceneIdx >= topics[topicIdx].scenes.length - 1) {
          sceneIdx = 0;
        }
        playing = true;
        playRunId++;
        runAutoStep(playRunId);
      });

      container.querySelector('#th-prev').addEventListener('click', function () {
        stopAutoPlay();
        MathApp.sound.playTap();
        if (sceneIdx > 0) {
          sceneIdx--;
        } else if (topicIdx > 0) {
          topicIdx--;
          sceneIdx = topics[topicIdx].scenes.length - 1;
        }
        activeCueIdx = -1;
        render();
        speakCurrentScene();
      });

      container.querySelector('#th-next').addEventListener('click', function () {
        stopAutoPlay();
        MathApp.sound.playPop();
        if (!isLastScene) {
          sceneIdx++;
        } else if (hasNextTopic) {
          topicIdx++;
          sceneIdx = 0;
        } else {
          sceneIdx = 0;
        }
        activeCueIdx = -1;
        render();
        speakCurrentScene();
      });

      if (sc.progressive) {
        applyCueHighlight(-1);
      }

      if (typeof requestAnimationFrame === 'function') {
        requestAnimationFrame(fitStageContent);
      } else {
        fitStageContent();
      }
    }

    function fitStageContent() {
      const stage = container.querySelector('#th-stage');
      const inner = container.querySelector('#th-stage-inner');
      if (!stage || !inner) return;
      inner.style.transform = 'none';
      const availW = Math.max(120, stage.clientWidth - 28);
      const availH = Math.max(120, stage.clientHeight - 54);
      const natW = Math.max(1, inner.scrollWidth);
      const natH = Math.max(1, inner.scrollHeight);
      const scale = Math.max(0.68, Math.min(1.8, Math.min(availW / natW, availH / natH)));
      inner.style.transform = 'scale(' + scale.toFixed(3) + ')';
    }

    function onWindowResize() {
      fitStageContent();
    }
    if (global.addEventListener) {
      global.addEventListener('resize', onWindowResize);
    }

    function destroyTheater() {
      stopAutoPlay();
      if (global.removeEventListener) {
        global.removeEventListener('resize', onWindowResize);
      }
    }

    render();
    return { stop: destroyTheater };
  }

  function registerTheaters(map) {
    if (!map || typeof map !== 'object') return;
    Object.keys(map).forEach(function (k) {
      UNIT1_THEATERS[k] = map[k];
    });
  }

  MathApp.theater = {
    mountTheater: mountTheater,
    registerTheaters: registerTheaters
  };
})(window);
