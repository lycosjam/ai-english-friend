/* =========================================================
   js/concept-theater.js · 1화면 슬라이드형 「원리 극장」
   단계별 애니메이션 + Google Live TTS 음성 싱크 (1단원 전 6차시 + 공용 폴백)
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
     1단원 6차시별 애니메이션 스토리보드 정의
     ========================================================= */
  const UNIT1_THEATERS = {
    'u1-l1': [
      {
        tab: '① 10이 10개 → 100',
        scenes: [
          {
            caption: '파란 <b>십 모형 9개</b>에 1개가 더 오면 모두 <b>10개</b>가 돼요!',
            speech: '파란 십 모형 아홉 개에 한 개가 더 오면, 모두 열 개가 돼요.',
            render: function () {
              return (
                '<div class="th-flex">' +
                  '<div class="bt-grid-t">' +
                    Array(9).fill(0).map(function () { return tRod(''); }).join('') +
                    tRod('th-pop-in th-glow-gold') +
                  '</div>' +
                  '<div class="th-pill blue th-pop-in">십 모형 10개!</div>' +
                '</div>'
              );
            }
          },
          {
            caption: '십 모형 10개를 빈틈없이 <b>가운데로 꾹 합치면…</b>',
            speech: '십 모형 열 개를 빈틈없이 가운데로 꾹 합쳐 볼까요?',
            render: function () {
              return (
                '<div class="th-flex">' +
                  '<div class="bt-grid-t th-squeeze">' +
                    Array(10).fill(0).map(function () { return tRod(''); }).join('') +
                  '</div>' +
                  '<div class="th-pill amber th-pulse">✨ 10개가 하나로 합체 중!</div>' +
                '</div>'
              );
            }
          },
          {
            caption: '짜잔! 초록 <b>백 모형 1개(100)</b>가 되고, <b>백</b>이라고 읽어요!',
            speech: '짜잔! 백 모형 한 개가 되었어요. 100은 백이라고 읽어요.',
            render: function () {
              return (
                '<div class="th-flex">' +
                  '<div class="th-hero-block th-pop-hero">' +
                    '<div class="bt-hundred"><span>100</span></div>' +
                    '<span class="th-sparkle s1">✨</span><span class="th-sparkle s2">⭐</span>' +
                  '</div>' +
                  '<div class="th-big-eq th-slide-up">10이 10개 = <b class="c-h">100 (백)</b></div>' +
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
            caption: '수직선 <b>90</b>에서 출발해 볼까요?',
            speech: '수직선 구십에서 출발해 볼까요?',
            render: function () {
              return MathApp.labs.renderVisual({
                type: 'number-line',
                nums: [90, 91, 92, 93, 94, 95, 96, 97, 98, 99, 100],
                highlight: 90
              });
            }
          },
          {
            caption: '<b>90에서 10만큼</b> 크게 점프하면 <b>100</b>에 도착해요!',
            speech: '구십에서 십만큼 크게 점프하면 백에 도착해요.',
            render: function () {
              return '<div class="th-pop-in">' + MathApp.labs.renderVisual({
                type: 'number-line',
                nums: [90, 91, 92, 93, 94, 95, 96, 97, 98, 99, 100],
                highlight: 100,
                arcs: [{ from: 0, to: 10, label: '+10', color: '#2563EB' }]
              }) + '</div>';
            }
          },
          {
            caption: '<b>99에서 1만큼</b> 한 걸음 더 가도 <b>100(백)</b>이에요!',
            speech: '구십구에서 일만큼 한 걸음 더 가도 백이에요.',
            render: function () {
              return '<div class="th-pop-in">' + MathApp.labs.renderVisual({
                type: 'number-line',
                nums: [90, 91, 92, 93, 94, 95, 96, 97, 98, 99, 100],
                highlight: 100,
                arcs: [
                  { from: 0, to: 10, label: '+10', color: '#2563EB' },
                  { from: 9, to: 10, label: '+1', color: '#EA580C' }
                ]
              }) + '</div>';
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
            caption: '백 모형이 1개면 100, 2개면 200… 차례로 세어 봐요!',
            speech: '백 모형이 한 개면 백, 두 개면 이백, 차례로 세어 봐요.',
            render: function () {
              return (
                '<div class="th-count-row">' +
                  '<div class="th-count-item th-stagger-1">' + hBlock() + '<b>100</b></div>' +
                  '<div class="th-count-item th-stagger-2">' + hBlock() + '<b>200</b></div>' +
                '</div>'
              );
            }
          },
          {
            caption: '3개면 300, <b>4개면 400</b>이 돼요!',
            speech: '세 개면 삼백, 네 개면 사백이 돼요.',
            render: function () {
              return (
                '<div class="th-count-row">' +
                  '<div class="th-count-item">' + hBlock() + '<b>100</b></div>' +
                  '<div class="th-count-item">' + hBlock() + '<b>200</b></div>' +
                  '<div class="th-count-item th-stagger-1">' + hBlock() + '<b>300</b></div>' +
                  '<div class="th-count-item th-stagger-2">' + hBlock('th-glow-gold') + '<b class="c-h">400</b></div>' +
                '</div>'
              );
            }
          },
          {
            caption: '100이 4개이면 <b>400</b>이라고 쓰고, <b>사백</b>이라고 읽어요!',
            speech: '백이 네 개이면 사백이라고 쓰고, 사백이라고 읽어요.',
            render: function () {
              return (
                '<div class="th-flex">' +
                  '<div class="th-slots">' +
                    '<div class="th-slot h filled th-pop-in"><small>백 모형 4개</small><b>4</b></div>' +
                    '<div class="th-slot t th-stagger-1"><small>십 모형</small><b>0</b></div>' +
                    '<div class="th-slot o th-stagger-2"><small>일 모형</small><b>0</b></div>' +
                  '</div>' +
                  '<div class="th-big-eq th-slide-up"><b class="c-h">400</b> = 사백</div>' +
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
            caption: '100권 상자 3개와 <b>10권 상자 10개</b>가 있어요.',
            speech: '백 권 상자 세 개와, 십 권 상자 열 개가 있어요.',
            render: function () {
              return (
                '<div class="th-flex">' +
                  '<div class="th-box-row">' +
                    '<span class="bundle-chip hundreds">100</span><span class="bundle-chip hundreds">100</span><span class="bundle-chip hundreds">100</span>' +
                    '<span class="th-plus">+</span>' +
                    '<div class="th-mini-tens th-pop-in">' +
                      Array(10).fill(0).map(function () { return '<span class="bundle-chip tens sm">10</span>'; }).join('') +
                    '</div>' +
                  '</div>' +
                '</div>'
              );
            }
          },
          {
            caption: '10권 상자 10개를 모으면 <b>100권 상자 1개</b>로 변신!',
            speech: '십 권 상자 열 개를 모으면, 백 권 상자 한 개로 변신해요.',
            render: function () {
              return (
                '<div class="th-flex">' +
                  '<div class="th-box-row">' +
                    '<span class="bundle-chip tens">10권 10개</span>' +
                    '<span class="vis-arrow th-pulse">➜</span>' +
                    '<span class="bundle-chip hundreds th-pop-hero">100권 1상자!</span>' +
                  '</div>' +
                '</div>'
              );
            }
          },
          {
            caption: '원래 3상자 + 새 1상자 = <b>100권 상자 4개, 400권</b>이에요!',
            speech: '원래 세 상자에 한 상자를 더하면, 모두 네 상자, 사백 권이에요.',
            render: function () {
              return (
                '<div class="th-flex">' +
                  '<div class="th-box-row">' +
                    '<span class="bundle-chip hundreds">100</span>' +
                    '<span class="bundle-chip hundreds">100</span>' +
                    '<span class="bundle-chip hundreds">100</span>' +
                    '<span class="bundle-chip hundreds th-pop-hero th-glow-gold">100</span>' +
                  '</div>' +
                  '<div class="th-big-eq th-slide-up">300 + 100 = <b class="c-h">400권</b></div>' +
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
            caption: '먼저 <b>백 모형 2개</b> → 백의 자리에 <b>2</b> (이백)!',
            speech: '먼저 백 모형 두 개! 백의 자리에 이, 이백이에요.',
            render: function () {
              return (
                '<div class="th-build-stage">' +
                  '<div class="th-bt-row">' +
                    '<div class="th-bt-grp active-h">' + hBlock() + hBlock() + '</div>' +
                    '<div class="th-bt-grp dim">' + Array(5).fill(0).map(function () { return tRod(); }).join('') + '</div>' +
                    '<div class="th-bt-grp dim">' + Array(4).fill(0).map(function () { return oCube(); }).join('') + '</div>' +
                  '</div>' +
                  '<div class="th-slots">' +
                    '<div class="th-slot h filled th-pop-hero"><small>백의 자리</small><b>2</b></div>' +
                    '<div class="th-slot t"><small>십의 자리</small><b>?</b></div>' +
                    '<div class="th-slot o"><small>일의 자리</small><b>?</b></div>' +
                  '</div>' +
                '</div>'
              );
            }
          },
          {
            caption: '다음 <b>십 모형 5개</b> → 십의 자리에 <b>5</b> (오십)!',
            speech: '다음은 십 모형 다섯 개! 십의 자리에 오, 오십이에요.',
            render: function () {
              return (
                '<div class="th-build-stage">' +
                  '<div class="th-bt-row">' +
                    '<div class="th-bt-grp dim">' + hBlock() + hBlock() + '</div>' +
                    '<div class="th-bt-grp active-t">' + Array(5).fill(0).map(function () { return tRod(); }).join('') + '</div>' +
                    '<div class="th-bt-grp dim">' + Array(4).fill(0).map(function () { return oCube(); }).join('') + '</div>' +
                  '</div>' +
                  '<div class="th-slots">' +
                    '<div class="th-slot h filled"><small>백의 자리</small><b>2</b></div>' +
                    '<div class="th-slot t filled th-pop-hero"><small>십의 자리</small><b>5</b></div>' +
                    '<div class="th-slot o"><small>일의 자리</small><b>?</b></div>' +
                  '</div>' +
                '</div>'
              );
            }
          },
          {
            caption: '마지막 <b>일 모형 4개</b> → 합치면 <b>254 (이백오십사)</b> 완성!',
            speech: '마지막으로 일 모형 네 개! 차례로 합치면 이백오십사가 돼요.',
            render: function () {
              return (
                '<div class="th-build-stage">' +
                  '<div class="th-bt-row">' +
                    '<div class="th-bt-grp">' + hBlock() + hBlock() + '</div>' +
                    '<div class="th-bt-grp">' + Array(5).fill(0).map(function () { return tRod(); }).join('') + '</div>' +
                    '<div class="th-bt-grp active-o">' + Array(4).fill(0).map(function () { return oCube(); }).join('') + '</div>' +
                  '</div>' +
                  '<div class="th-slots">' +
                    '<div class="th-slot h filled"><small>백의 자리</small><b>2</b></div>' +
                    '<div class="th-slot t filled"><small>십의 자리</small><b>5</b></div>' +
                    '<div class="th-slot o filled th-pop-hero"><small>일의 자리</small><b>4</b></div>' +
                  '</div>' +
                  '<div class="th-big-eq th-slide-up">254 · <b>이백오십사</b></div>' +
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
            caption: '백 모형 4개, 십 모형 <b>0개</b>, 일 모형 7개! 47이라고 쓰면 될까?',
            speech: '백 모형 네 개, 일 모형 일곱 개예요. 십 모형이 없으니까 사십칠이라고 쓰면 될까요?',
            render: function () {
              return (
                '<div class="th-build-stage">' +
                  '<div class="th-bt-row">' +
                    '<div class="th-bt-grp">' + hBlock() + hBlock() + hBlock() + hBlock() + '</div>' +
                    '<div class="th-empty-slot">십 모형<br/>0개</div>' +
                    '<div class="th-bt-grp">' + Array(7).fill(0).map(function () { return oCube(); }).join('') + '</div>' +
                  '</div>' +
                  '<div class="th-pill amber th-pop-in">🤔 4하고 7만 쓰면 47 아닐까?</div>' +
                '</div>'
              );
            }
          },
          {
            caption: '<b>눈으로 비교!</b> 47은 십 모형 4개, 407은 백 모형 4개! 크기가 완전 달라요!',
            speech: '아니에요! 사십칠은 십 모형이 네 개고, 사백칠은 큰 백 모형이 네 개예요. 크기가 완전히 달라요!',
            render: function () {
              return (
                '<div class="th-vs-grid">' +
                  '<div class="th-vs-box bad th-stagger-1">' +
                    '<div class="th-vs-head">❌ 47 (사십칠)</div>' +
                    '<div class="th-bt-row compact">' +
                      '<div class="th-bt-grp">' + Array(4).fill(0).map(function () { return tRod(); }).join('') + '</div>' +
                      '<div class="th-bt-grp">' + Array(7).fill(0).map(function () { return oCube(); }).join('') + '</div>' +
                    '</div>' +
                  '</div>' +
                  '<div class="th-vs-box good th-stagger-2">' +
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
            caption: '십 모형이 없어도 <b>0</b>으로 자리를 꼭 지켜 <b>407(사백칠)</b>이라고 써요!',
            speech: '십 모형이 없을 때도 십의 자리에 영을 꼭 써서 사백칠이라고 적어요.',
            render: function () {
              return (
                '<div class="th-flex">' +
                  '<div class="th-slots">' +
                    '<div class="th-slot h filled"><small>백의 자리</small><b>4</b></div>' +
                    '<div class="th-slot t filled th-pop-hero th-glow-gold"><small>자리 지킴이!</small><b>0</b></div>' +
                    '<div class="th-slot o filled"><small>일의 자리</small><b>7</b></div>' +
                  '</div>' +
                  '<div class="th-big-eq th-slide-up">407 · <b>사백칠</b></div>' +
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
            caption: '<b>323</b>에는 똑같이 생긴 숫자 <b>3</b>이 두 개 들어 있어요!',
            speech: '삼백이십삼에는 똑같이 생긴 숫자 삼이 두 개 들어 있어요.',
            render: function () {
              return (
                '<div class="th-flex">' +
                  '<div class="th-big-digits">' +
                    '<span class="th-d h th-pulse">3</span>' +
                    '<span class="th-d dim">2</span>' +
                    '<span class="th-d o th-pulse">3</span>' +
                  '</div>' +
                  '<div class="th-pill amber">두 숫자 3은 같은 크기일까?</div>' +
                '</div>'
              );
            }
          },
          {
            caption: '앞 <b>3</b>(백의 자리)은 큰 <b>백 모형 3개 = 300</b>을 나타내요!',
            speech: '앞에 있는 백의 자리 삼은 큰 백 모형 세 개, 삼백을 나타내요.',
            render: function () {
              return (
                '<div class="th-flex">' +
                  '<div class="th-big-digits sm">' +
                    '<span class="th-d h active">3</span><span class="th-d dim">2</span><span class="th-d dim">3</span>' +
                  '</div>' +
                  '<div class="th-bt-row th-pop-in">' + hBlock() + hBlock() + hBlock() + '</div>' +
                  '<div class="th-big-eq"><b class="c-h">백의 자리 3 = 300</b></div>' +
                '</div>'
              );
            }
          },
          {
            caption: '뒤 <b>3</b>(일의 자리)은 작은 <b>일 모형 3개 = 3</b>! 자리에 따라 크기가 달라요!',
            speech: '뒤에 있는 일의 자리 삼은 작은 일 모형 세 개, 그냥 삼이에요. 자리에 따라 크기가 달라요!',
            render: function () {
              return (
                '<div class="th-vs-grid">' +
                  '<div class="th-vs-box good th-stagger-1">' +
                    '<div class="th-vs-head">백의 자리 3 = 300</div>' +
                    '<div class="th-bt-row compact">' + hBlock() + hBlock() + hBlock() + '</div>' +
                  '</div>' +
                  '<div class="th-vs-box pink th-stagger-2">' +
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
            caption: '겹쳐진 숫자 카드 <b>323</b>을 옆으로 펼쳐 볼까요?',
            speech: '겹쳐진 숫자 카드 삼백이십삼을 옆으로 펼쳐 볼까요?',
            render: function () {
              return (
                '<div class="th-flex">' +
                  '<div class="pv-deck stacked" style="min-height:86px;">' +
                    '<div class="pv-card h"><div class="pv-digits"><span>3</span><span class="zero">0</span><span class="zero">0</span></div></div>' +
                    '<div class="pv-card t"><div class="pv-digits"><span>2</span><span class="zero">0</span></div></div>' +
                    '<div class="pv-card o"><div class="pv-digits"><span>3</span></div></div>' +
                  '</div>' +
                '</div>'
              );
            }
          },
          {
            caption: '짜잔! <b>300 + 20 + 3</b> 세 장의 자릿값 카드로 펼쳐졌어요!',
            speech: '짜잔! 삼백 더하기 이십 더하기 삼, 세 장의 카드로 펼쳐졌어요.',
            render: function () {
              return (
                '<div class="th-flex">' +
                  '<div class="vis-pvcards th-pop-in" style="border:none;background:transparent;padding:4px;">' +
                    '<div class="pv-mini h th-stagger-1">300</div>' +
                    '<span class="pv-plus">+</span>' +
                    '<div class="pv-mini t th-stagger-2">20</div>' +
                    '<span class="pv-plus">+</span>' +
                    '<div class="pv-mini o th-stagger-3">3</div>' +
                  '</div>' +
                  '<div class="th-big-eq th-slide-up">323 = <b class="c-h">300</b> + <b class="c-t">20</b> + <b class="c-o">3</b></div>' +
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
            caption: '<b>215</b>에서 <b>100씩</b> 뛰어 세면 어느 자리 숫자가 바뀔까요?',
            speech: '이백십오에서 백씩 뛰어 세면 어느 자리 숫자가 바뀔까요?',
            render: function () {
              return MathApp.labs.renderVisual({
                type: 'number-line',
                nums: [215, 315, 415, 515],
                highlight: 215
              });
            }
          },
          {
            caption: '+100 점프! <b>215 → 315</b>, 백의 자리만 <b>2 → 3</b>으로 커졌어요!',
            speech: '백만큼 점프! 이백십오에서 삼백십오로, 백의 자리만 이에서 삼으로 커졌어요.',
            render: function () {
              return (
                '<div class="th-flex">' +
                  MathApp.labs.renderVisual({
                    type: 'number-line',
                    nums: [215, 315, 415, 515],
                    highlight: 315,
                    arcs: [{ from: 0, to: 1, label: '+100', color: '#2563EB' }]
                  }) +
                  '<div class="th-big-eq th-pop-in"><span class="sk-digit changed">3</span>15 (백의 자리 +1!)</div>' +
                '</div>'
              );
            }
          },
          {
            caption: '<b>100씩</b> 뛰면 백의 자리, <b>10씩</b> 뛰면 십의 자리, <b>1씩</b> 뛰면 일의 자리가 1씩 커져요!',
            speech: '백씩 뛰면 백의 자리, 십씩 뛰면 십의 자리, 일씩 뛰면 일의 자리가 일씩 커져요.',
            render: function () {
              return (
                '<div class="th-flex">' +
                  MathApp.labs.renderVisual({
                    type: 'number-line',
                    nums: [215, 315, 415, 515],
                    highlight: 515,
                    arcs: [
                      { from: 0, to: 1, label: '+100', color: '#2563EB' },
                      { from: 1, to: 2, label: '+100', color: '#2563EB' },
                      { from: 2, to: 3, label: '+100', color: '#2563EB' }
                    ]
                  }) +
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
            caption: '996, 997, 998, <b>999</b>… 여기서 1만큼 더 커지면?',
            speech: '구백구십육, 구백구십칠, 구백구십팔, 구백구십구! 여기서 일만큼 더 커지면 얼마일까요?',
            render: function () {
              return MathApp.labs.renderVisual({
                type: 'number-line',
                nums: [996, 997, 998, 999, '?'],
                highlight: 999
              });
            }
          },
          {
            caption: '짜잔! <b>999보다 1만큼 더 큰 수는 1000</b>이고 <b>천</b>이라고 읽어요!',
            speech: '짜잔! 구백구십구보다 일만큼 더 큰 수는 천이에요.',
            render: function () {
              return (
                '<div class="th-flex">' +
                  '<div class="th-pop-in" style="width:100%;">' + MathApp.labs.renderVisual({
                    type: 'number-line',
                    nums: [996, 997, 998, 999, 1000],
                    highlight: 1000,
                    arcs: [{ from: 3, to: 4, label: '+1', color: '#EA580C' }]
                  }) + '</div>' +
                  '<div class="th-big-eq th-slide-up">999 + 1 = <b class="c-h">1000 (천)</b> 🎉</div>' +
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
            caption: '<b>718</b>과 <b>712</b> 비교! 먼저 <b>① 백의 자리</b>를 열어요 → 7과 7로 같아요!',
            speech: '칠백십팔과 칠백십이를 비교할 때는 먼저 백의 자리를 봐요. 칠과 칠로 같네요.',
            render: function () {
              return (
                '<div class="th-cmp-mini">' +
                  '<div class="th-cmp-line open h th-pop-in"><b>7</b><span>① 백의 자리: 같아요!</span><b>7</b></div>' +
                  '<div class="th-cmp-line locked"><b>?</b><span>② 십의 자리 🔒</span><b>?</b></div>' +
                  '<div class="th-cmp-line locked"><b>?</b><span>③ 일의 자리 🔒</span><b>?</b></div>' +
                '</div>'
              );
            }
          },
          {
            caption: '백의 자리가 같으면 <b>② 십의 자리</b>를 열어요 → 1과 1로 또 같아요!',
            speech: '백의 자리가 같으니까 십의 자리를 봐요. 일과 일로 또 같네요.',
            render: function () {
              return (
                '<div class="th-cmp-mini">' +
                  '<div class="th-cmp-line open h"><b>7</b><span>① 백의 자리: 같아요</span><b>7</b></div>' +
                  '<div class="th-cmp-line open t th-pop-in"><b>1</b><span>② 십의 자리: 또 같아요!</span><b>1</b></div>' +
                  '<div class="th-cmp-line locked"><b>?</b><span>③ 일의 자리 🔒</span><b>?</b></div>' +
                '</div>'
              );
            }
          },
          {
            caption: '<b>③ 일의 자리</b>는 <b>8 > 2</b>! 그래서 <b>718</b>이 더 커요! 👑',
            speech: '일의 자리는 팔이 이보다 커요! 그래서 칠백십팔이 더 큰 수예요.',
            render: function () {
              return (
                '<div class="th-cmp-mini">' +
                  '<div class="th-cmp-line open h"><b>7</b><span>① 백의 자리: 같아요</span><b>7</b></div>' +
                  '<div class="th-cmp-line open t"><b>1</b><span>② 십의 자리: 같아요</span><b>1</b></div>' +
                  '<div class="th-cmp-line open o th-pop-hero"><b class="win">8 👑</b><span>③ 일의 자리: 718 승!</span><b>2</b></div>' +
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
            caption: '<b>697</b>과 <b>718</b>은 백의 자리만 비교해도 <b>6 < 7</b>로 바로 알 수 있어요!',
            speech: '육백구십칠과 칠백십팔은 백의 자리만 봐도 칠백십팔이 더 커요.',
            render: function () {
              return (
                '<div class="th-gator-stage">' +
                  '<div class="th-g-num"><span class="c-h th-pulse">6</span>97</div>' +
                  '<div class="th-g-sign">?</div>' +
                  '<div class="th-g-num"><span class="c-h th-pulse">7</span>18</div>' +
                '</div>'
              );
            }
          },
          {
            caption: '부등호는 악어 입처럼 <b>더 큰 수 쪽으로 입을 쩍!</b> 벌려요!',
            speech: '부등호는 악어 입처럼 더 큰 수 쪽으로 입을 크게 벌려요. 육백구십칠은 칠백십팔보다 작아요.',
            render: function () {
              return (
                '<div class="th-gator-stage">' +
                  '<div class="th-g-num">697</div>' +
                  '<div class="th-g-sign decided th-pop-hero">&lt;</div>' +
                  '<div class="th-g-num win th-pop-in">718 🐊</div>' +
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
            caption: '<b>' + c.title + '</b> — ' + c.body,
            speech: c.speech || (c.title + '. ' + c.body),
            render: function () {
              return (
                '<div class="th-flex">' +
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

    function stopAutoPlay() {
      playing = false;
      playRunId++;
      if (playTimer) {
        clearTimeout(playTimer);
        playTimer = null;
      }
      MathApp.speech.stop();
    }

    function speakCurrentScene(onDone) {
      const sc = topics[topicIdx].scenes[sceneIdx];
      if (!sc) {
        if (onDone) onDone();
        return;
      }
      MathApp.speech.speak(sc.speech || sc.caption, true, onDone);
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
          render();
        }
      });
    }

    function render() {
      const topic = topics[topicIdx];
      const scenes = topic.scenes;
      const sc = scenes[sceneIdx];
      const ttsSt = MathApp.speech.getStatus();
      const voiceBadgeLabel = ttsSt.mode === 'live'
        ? '🤖 AI 음성'
        : '🔊 기기 음성';

      const tabsHTML = topics.length > 1
        ? '<div class="th-tabs">' +
            topics.map(function (tp, i) {
              return '<button class="th-tab' + (i === topicIdx ? ' active' : '') + '" data-tidx="' + i + '">' + tp.tab + '</button>';
            }).join('') +
          '</div>'
        : '';

      const dotsHTML = scenes.map(function (_, i) {
        return '<button class="th-dot' + (i === sceneIdx ? ' active' : i < sceneIdx ? ' done' : '') + '" data-sidx="' + i + '" aria-label="장면 ' + (i + 1) + '"></button>';
      }).join('');

      const isLastScene = sceneIdx >= scenes.length - 1;
      const hasNextTopic = topicIdx < topics.length - 1;
      const nextBtnText = !isLastScene
        ? '다음 장면 ▶'
        : hasNextTopic
        ? '다음 주제 ▶'
        : '처음부터 ↺';

      container.innerHTML =
        '<section class="theater-card">' +
          '<div class="th-head">' +
            '<span class="cc-tag">🎬 눈으로 보는 원리 극장</span>' +
            '<button class="th-voice-pill ' + (ttsSt.mode === 'live' ? 'live' : '') + '" id="th-voice-cfg" title="음성(구글 라이브 TTS) 설정">' +
              voiceBadgeLabel + ' ⚙️' +
            '</button>' +
          '</div>' +
          tabsHTML +
          '<div class="th-stage" id="th-stage">' +
            sc.render() +
          '</div>' +
          '<div class="th-caption-bar">' +
            '<div class="th-caption">' + sc.caption + '</div>' +
            '<button class="mini-speak-btn" id="th-speak" title="이 장면 다시 듣기">🔊</button>' +
          '</div>' +
          '<div class="th-dots-row">' +
            '<div class="th-dots">' + dotsHTML + '</div>' +
            '<span class="th-step-lbl">장면 ' + (sceneIdx + 1) + ' / ' + scenes.length + '</span>' +
          '</div>' +
          '<div class="th-controls">' +
            '<button class="btn btn-soft btn-sm" id="th-prev" ' + (sceneIdx === 0 && topicIdx === 0 ? 'disabled' : '') + '>◀ 이전</button>' +
            '<button class="btn ' + (playing ? 'btn-gold' : 'btn-primary') + ' btn-sm th-play-btn" id="th-play">' +
              (playing ? '⏹ 멈춤' : '▶ 원리 자동 보기') +
            '</button>' +
            '<button class="btn btn-outline btn-sm" id="th-next">' + nextBtnText + '</button>' +
          '</div>' +
        '</section>';

      container.querySelectorAll('[data-tidx]').forEach(function (b) {
        b.addEventListener('click', function () {
          stopAutoPlay();
          MathApp.sound.playTap();
          topicIdx = Number(b.getAttribute('data-tidx'));
          sceneIdx = 0;
          render();
        });
      });

      container.querySelectorAll('[data-sidx]').forEach(function (b) {
        b.addEventListener('click', function () {
          stopAutoPlay();
          MathApp.sound.playTap();
          sceneIdx = Number(b.getAttribute('data-sidx'));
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
        render();
        speakCurrentScene();
      });
    }

    render();
    return { stop: stopAutoPlay };
  }

  MathApp.theater = {
    mountTheater: mountTheater
  };
})(window);
