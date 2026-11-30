/* =========================================================
   js/unit2-theater.js · 2단원「여러 가지 도형」원리 극장 스토리보드 (전 6차시)
   실시간 TTS-시각 스포트라이트 싱크 + 노래방 자막 + 터치 듣기
   ========================================================= */
(function (global) {
  'use strict';
  const MathApp = (global.MathApp = global.MathApp || {});

  function shp(kind, opts) {
    return MathApp.unit2Visuals.renderShapeSVG(kind, opts || {});
  }
  function cubes(list, opts) {
    return MathApp.unit2Visuals.renderCubeStackSVG(list, opts || {});
  }

  MathApp.theater.registerTheaters({
    /* =======================================================
       1차시 · 삼각형을 알아보고 찾아볼까요
       ======================================================= */
    'u2-l1': [
      {
        tab: '① 변 3개 · 꼭짓점 3개',
        scenes: [
          {
            cues: [
              { target: 'tri-sides', html: '<b>곧은 선 3개</b>로 둘러싸인 도형이 삼각형이에요!', text: '곧은 선 세 개로 둘러싸인 도형이 삼각형이에요!', match: ['곧은선', '세개'] },
              { target: 'tri-verts', html: '곧은 선 2개가 만나는 뾰족한 점을 <b>꼭짓점</b>이라 해요.', text: '곧은 선 두 개가 만나는 뾰족한 점을 꼭짓점이라고 해요.', match: ['뾰족', '꼭짓점'] }
            ],
            render: function () {
              return (
                '<div class="th-flex">' +
                  shp('triangle-parts', { size: 128 }) +
                '</div>'
              );
            }
          },
          {
            cues: [
              { target: 'p-side', html: '삼각형은 <b>변이 3개</b>,', text: '삼각형은 변이 세 개,', match: ['변이', '세개'] },
              { target: 'p-vert', html: '<b>꼭짓점이 3개</b>예요!', text: '꼭짓점이 세 개예요!', match: ['꼭짓점'] },
              { target: 'tri-tilted', html: '기울어져 있어도 곧은 선 3개면 모두 삼각형!', text: '기울어져 있어도 곧은 선 세 개로 둘러싸여 있으면 모두 삼각형이에요.', match: ['기울어져', '모두'] }
            ],
            render: function () {
              return (
                '<div class="th-flex">' +
                  '<div class="th-cue-row">' +
                    '<div class="th-place-chip h th-cue-box" data-cue="p-side">변 3개</div>' +
                    '<div class="th-place-chip o th-cue-box" data-cue="p-vert">꼭짓점 3개</div>' +
                  '</div>' +
                  '<div class="th-cue-box" data-cue="tri-tilted">' + shp('triangle-tilted', { size: 92 }) + '</div>' +
                '</div>'
              );
            }
          }
        ]
      },
      {
        tab: '② 삼각형이 아닌 것!',
        scenes: [
          {
            cues: [
              { target: 'ok-tri', html: '<b>삼각형</b>은 곧은 선 3개가 빈틈없이 닫혀 있어요.', text: '삼각형은 곧은 선 세 개가 빈틈없이 닫혀 있어요.', match: ['삼각형', '닫혀'] },
              { target: 'bad-curve', html: '<b>굽은 선</b>이 있거나,', text: '굽은 선이 있거나,', match: ['굽은'] },
              { target: 'bad-open', html: '<b>끝이 열려</b> 있으면 삼각형이 아니에요!', text: '끝이 열려 있으면 삼각형이 아니에요!', match: ['열려', '아니에요'] }
            ],
            render: function () {
              return (
                '<div class="th-vs-grid cols-3">' +
                  '<div class="th-vs-box good th-cue-box" data-cue="ok-tri">' +
                    '<div class="th-vs-head">⭕ 삼각형</div>' +
                    shp('triangle', { size: 68 }) +
                  '</div>' +
                  '<div class="th-vs-box bad th-cue-box" data-cue="bad-curve">' +
                    '<div class="th-vs-head">❌ 굽은 선</div>' +
                    shp('curved-tri', { size: 68 }) +
                  '</div>' +
                  '<div class="th-vs-box bad th-cue-box" data-cue="bad-open">' +
                    '<div class="th-vs-head">❌ 끝이 열림</div>' +
                    shp('open-tri', { size: 68 }) +
                  '</div>' +
                '</div>'
              );
            }
          }
        ]
      }
    ],

    /* =======================================================
       2차시 · 사각형을 알아보고 찾아볼까요
       ======================================================= */
    'u2-l2': [
      {
        tab: '① 변 4개 · 꼭짓점 4개',
        scenes: [
          {
            cues: [
              { target: 'quad-sides', html: '<b>곧은 선(변) 4개</b>로 둘러싸인 도형이 사각형이에요!', text: '곧은 선 네 개로 둘러싸인 도형이 사각형이에요!', match: ['곧은선', '네개'] },
              { target: 'quad-verts', html: '두 변이 만나는 <b>꼭짓점도 4개</b>예요!', text: '두 변이 만나는 꼭짓점도 네 개예요!', match: ['꼭짓점'] }
            ],
            render: function () {
              return (
                '<div class="th-flex">' +
                  shp('quad-parts', { size: 128 }) +
                '</div>'
              );
            }
          },
          {
            cues: [
              { target: 'q-rect', html: '길쭉해도 사각형,', text: '길쭉해도 사각형,', match: ['길쭉'] },
              { target: 'q-tilt', html: '기울어져도 사각형,', text: '기울어져도 사각형,', match: ['기울어'] },
              { target: 'q-trap', html: '곧은 선 4개로 닫혀 있으면 모두 <b>사각형</b>이에요!', text: '곧은 선 네 개로 닫혀 있으면 모두 사각형이에요!', match: ['모두', '사각형'] }
            ],
            render: function () {
              return (
                '<div class="th-vs-grid cols-3">' +
                  '<div class="th-vs-box good th-cue-box" data-cue="q-rect">' +
                    '<div class="th-vs-head">⭕ 길쭉</div>' +
                    shp('quad-rect', { size: 68 }) +
                  '</div>' +
                  '<div class="th-vs-box good th-cue-box" data-cue="q-tilt">' +
                    '<div class="th-vs-head">⭕ 기울어짐</div>' +
                    shp('quad-tilted', { size: 68 }) +
                  '</div>' +
                  '<div class="th-vs-box good th-cue-box" data-cue="q-trap">' +
                    '<div class="th-vs-head">⭕ 위가 좁음</div>' +
                    shp('quad-trapezoid', { size: 68 }) +
                  '</div>' +
                '</div>'
              );
            }
          }
        ]
      },
      {
        tab: '② 사각형이 아닌 것!',
        scenes: [
          {
            cues: [
              { target: 'qb-curve', html: '<b>굽은 선</b>이 있거나,', text: '굽은 선이 있거나,', match: ['굽은'] },
              { target: 'qb-open', html: '<b>끝이 열려</b> 있거나,', text: '끝이 열려 있거나,', match: ['열려'] },
              { target: 'qb-5', html: '곧은 선이 <b>5개</b>면 사각형이 아니에요!', text: '곧은 선이 다섯 개면 사각형이 아니에요!', match: ['다섯', '5개', '아니에요'] }
            ],
            render: function () {
              return (
                '<div class="th-vs-grid cols-3">' +
                  '<div class="th-vs-box bad th-cue-box" data-cue="qb-curve">' +
                    '<div class="th-vs-head">❌ 굽은 선</div>' +
                    shp('curved-quad', { size: 68 }) +
                  '</div>' +
                  '<div class="th-vs-box bad th-cue-box" data-cue="qb-open">' +
                    '<div class="th-vs-head">❌ 끝이 열림</div>' +
                    shp('open-quad', { size: 68 }) +
                  '</div>' +
                  '<div class="th-vs-box bad th-cue-box" data-cue="qb-5">' +
                    '<div class="th-vs-head">❌ 변이 5개</div>' +
                    shp('pentagon', { size: 68 }) +
                  '</div>' +
                '</div>'
              );
            }
          }
        ]
      }
    ],

    /* =======================================================
       3차시 · 원을 알아보고 찾아볼까요
       ======================================================= */
    'u2-l3': [
      {
        tab: '① 원의 특징',
        scenes: [
          {
            cues: [
              { target: 'c-lg', html: '어느 쪽에서 보아도 <b>똑같이 둥근</b> 도형이 원이에요!', text: '어느 쪽에서 보아도 똑같이 둥근 도형이 원이에요!', match: ['둥근', '원이에요'] },
              { target: 'c-zero', html: '원은 <b>변이 없고, 뾰족한 꼭짓점도 없어요</b>!', text: '원은 곧은 선인 변이 없고, 뾰족한 꼭짓점도 없어요.', match: ['변이', '꼭짓점'] },
              { target: 'c-sm', html: '크기가 작아도 똑같이 둥글면 모두 <b>원</b>이에요!', text: '크기가 작아도 똑같이 둥글면 모두 원이에요!', match: ['크기', '작아도'] }
            ],
            render: function () {
              return (
                '<div class="th-flex">' +
                  '<div class="th-cue-row">' +
                    '<div class="th-cue-box" data-cue="c-lg">' + shp('circle', { size: 92 }) + '</div>' +
                    '<div class="th-cue-box" data-cue="c-sm">' + shp('circle-sm', { size: 72 }) + '</div>' +
                  '</div>' +
                  '<div class="th-place-chip o th-cue-box" data-cue="c-zero">곧은 선(변) 0개 · 뾰족한 곳(꼭짓점) 0개</div>' +
                '</div>'
              );
            }
          }
        ]
      },
      {
        tab: '② 원이 아닌 것!',
        scenes: [
          {
            cues: [
              { target: 'cb-oval', html: '길쭉하게 <b>찌그러진 모양</b>이나,', text: '길쭉하게 찌그러진 모양이나,', match: ['찌그러'] },
              { target: 'cb-open', html: '<b>끝이 끊어져 열린</b> 모양,', text: '끝이 끊어져 열린 모양,', match: ['끊어져', '열린'] },
              { target: 'cb-semi', html: '<b>곧은 선이 섞인 반달</b>은 원이 아니에요!', text: '곧은 선이 섞인 반달 모양은 원이 아니에요!', match: ['반달', '아니에요'] }
            ],
            render: function () {
              return (
                '<div class="th-vs-grid cols-3">' +
                  '<div class="th-vs-box bad th-cue-box" data-cue="cb-oval">' +
                    '<div class="th-vs-head">❌ 찌그러짐</div>' +
                    shp('oval', { size: 68 }) +
                  '</div>' +
                  '<div class="th-vs-box bad th-cue-box" data-cue="cb-open">' +
                    '<div class="th-vs-head">❌ 열려 있음</div>' +
                    shp('open-circle', { size: 68 }) +
                  '</div>' +
                  '<div class="th-vs-box bad th-cue-box" data-cue="cb-semi">' +
                    '<div class="th-vs-head">❌ 곧은 선 섞임</div>' +
                    shp('semicircle', { size: 68 }) +
                  '</div>' +
                '</div>'
              );
            }
          }
        ]
      }
    ],

    /* =======================================================
       4차시 · 칠교판으로 모양을 만들어 볼까요
       ======================================================= */
    'u2-l4': [
      {
        tab: '① 칠교판 7조각 구성',
        scenes: [
          {
            cues: [
              { target: ['tg-triangle', 'chip-t5'], html: '칠교판 7조각 중 <b>삼각형이 5개</b>(①②③⑤⑥),', text: '칠교판 일곱 조각 중에서 삼각형은 다섯 개,', match: ['삼각형', '다섯', '5개'] },
              { target: ['tg-quad', 'chip-q2'], html: '<b>사각형이 2개</b>(④⑦)예요!', text: '사각형은 두 개예요!', match: ['사각형', '두개', '2개'] },
              { target: 'chip-c0', html: '칠교판에는 <b>원이 하나도 없어요</b>!', text: '칠교판에는 원이 하나도 없어요!', match: ['원이', '하나도', '없어요'] }
            ],
            render: function () {
              return (
                '<div class="th-flex">' +
                  MathApp.labs.renderVisual({ type: 'tangram-view', size: 148, cueByType: true }) +
                  '<div class="th-chip-row">' +
                    '<span class="th-place-chip h th-cue-box" data-cue="chip-t5">삼각형 5개</span>' +
                    '<span class="th-place-chip t th-cue-box" data-cue="chip-q2">사각형 2개</span>' +
                    '<span class="th-place-chip o th-cue-box" data-cue="chip-c0">원 0개</span>' +
                  '</div>' +
                '</div>'
              );
            }
          }
        ]
      },
      {
        tab: '② 조각 합쳐 새 도형!',
        scenes: [
          {
            cues: [
              { target: 'tg-combo-tri', html: '작은 삼각형 <b>③ + ⑤</b>를 붙이면 <b>큰 삼각형</b>도 되고,', text: '작은 삼각형 삼 번과 오 번을 붙이면 큰 삼각형도 되고,', match: ['삼각형'] },
              { target: 'tg-combo-sq', html: '돌려 붙이면 <b>사각형</b>도 만들 수 있어요!', text: '돌려서 붙이면 사각형도 만들 수 있어요!', match: ['사각형'] }
            ],
            render: function () {
              return (
                '<div class="th-vs-grid">' +
                  '<div class="th-vs-box good th-cue-box" data-cue="tg-combo-tri">' +
                    '<div class="th-vs-head">③ + ⑤ → 삼각형</div>' +
                    '<svg width="96" height="74" viewBox="0 0 120 90" class="u2-svg">' +
                      '<polygon points="60,12 60,78 16,78" fill="#F472B6" stroke="#1E293B" stroke-width="3"/>' +
                      '<polygon points="60,12 104,78 60,78" fill="#A78BFA" stroke="#1E293B" stroke-width="3"/>' +
                      '<text x="44" y="66" text-anchor="middle" font-size="14" font-weight="900">③</text>' +
                      '<text x="76" y="66" text-anchor="middle" font-size="14" font-weight="900">⑤</text>' +
                    '</svg>' +
                  '</div>' +
                  '<div class="th-vs-box good th-cue-box" data-cue="tg-combo-sq">' +
                    '<div class="th-vs-head">③ + ⑤ → 사각형</div>' +
                    '<svg width="96" height="74" viewBox="0 0 120 90" class="u2-svg">' +
                      '<polygon points="28,14 92,14 28,78" fill="#F472B6" stroke="#1E293B" stroke-width="3"/>' +
                      '<polygon points="92,14 92,78 28,78" fill="#A78BFA" stroke="#1E293B" stroke-width="3"/>' +
                      '<text x="48" y="38" text-anchor="middle" font-size="14" font-weight="900">③</text>' +
                      '<text x="72" y="64" text-anchor="middle" font-size="14" font-weight="900">⑤</text>' +
                    '</svg>' +
                  '</div>' +
                '</div>'
              );
            }
          }
        ]
      }
    ],

    /* =======================================================
       5차시 · 쌓은 모양을 알아볼까요
       ======================================================= */
    'u2-l5': [
      {
        tab: '① 앞·오른쪽·위 약속',
        scenes: [
          {
            progressive: true,
            cues: [
              { target: 'c-red', html: '가운데 <b>빨간 쌓기나무</b>를 기준으로 봐요!', text: '가운데 빨간 쌓기나무를 기준으로 봐요!', match: ['빨간', '기준'] },
              { target: 'c-top', html: '바로 <b>위</b>에 1개,', text: '바로 위에 한 개,', match: ['위에', '한개'] },
              { target: 'c-right', html: '오른손 쪽이 <b>오른쪽</b>,', text: '오른손 쪽이 오른쪽,', match: ['오른쪽', '오른손'] },
              { target: 'c-front', html: '내가 보는 쪽이 <b>앞쪽</b>이에요!', text: '내가 보고 있는 쪽이 앞쪽이에요!', match: ['앞쪽', '보고'] }
            ],
            render: function () {
              return (
                '<div class="th-flex">' +
                  cubes([
                    { x: 1, y: 1, z: 0, color: 'red', label: '기준', cue: 'c-red' },
                    { x: 1, y: 1, z: 1, color: 'blue', label: '위', cue: 'c-top' },
                    { x: 2, y: 1, z: 0, color: 'green', label: '오른쪽', cue: 'c-right' },
                    { x: 1, y: 2, z: 0, color: 'purple', label: '앞', cue: 'c-front' }
                  ], { showDirections: true }) +
                '</div>'
              );
            }
          }
        ]
      },
      {
        tab: '② 설명대로 쌓기 (교53쪽)',
        scenes: [
          {
            progressive: true,
            cues: [
              { target: 's-1', html: '① 먼저 <b>빨간 쌓기나무 1개</b>를 놓고,', text: '먼저 빨간 쌓기나무를 한 개 놓아요.', match: ['빨간', '놓아요'] },
              { target: 's-2', html: '② 그 <b>위에 1개</b>,', text: '그 위에 한 개를 올리고,', match: ['위에', '올리고'] },
              { target: 's-3', html: '③ 빨간 쌓기나무 <b>오른쪽에 1개</b> 놓으면 3개 완성!', text: '빨간 쌓기나무 오른쪽에 한 개를 놓으면 모두 세 개 완성!', match: ['오른쪽', '세개', '완성'] }
            ],
            render: function () {
              return (
                '<div class="th-flex">' +
                  cubes([
                    { x: 0, y: 0, z: 0, color: 'red', label: '①', cue: 's-1' },
                    { x: 0, y: 0, z: 1, color: 'wood', label: '②', cue: 's-2' },
                    { x: 1, y: 0, z: 0, color: 'wood', label: '③', cue: 's-3' }
                  ], { showDirections: true }) +
                '</div>'
              );
            }
          }
        ]
      }
    ],

    /* =======================================================
       6차시 · 여러 가지 모양으로 쌓아 볼까요
       ======================================================= */
    'u2-l6': [
      {
        tab: '① 같은 4개, 다른 모양!',
        scenes: [
          {
            cues: [
              { target: 'm-line', html: '4개를 <b>나란히</b> 놓아도 4개,', text: '쌓기나무 네 개를 나란히 놓아도 네 개,', match: ['나란히'] },
              { target: 'm-l', html: '<b>ㄴ 모양</b>으로 놓아도 4개,', text: '니은 모양으로 놓아도 네 개,', match: ['니은', '모양'] },
              { target: 'm-2f', html: '<b>2층으로 쌓아도</b> 4개! 여러 모양을 만들 수 있어요!', text: '이 층으로 쌓아도 네 개! 같은 개수로 여러 모양을 만들 수 있어요.', match: ['이층', '2층', '여러'] }
            ],
            render: function () {
              return MathApp.labs.renderVisual({
                type: 'cube-compare',
                showDirections: false,
                items: [
                  { tag: '나란히 4개', cue: 'm-line', cubes: [{x:0,y:0,z:0},{x:1,y:0,z:0},{x:2,y:0,z:0},{x:3,y:0,z:0}] },
                  { tag: 'ㄴ 모양 4개', cue: 'm-l', cubes: [{x:0,y:0,z:0},{x:1,y:0,z:0},{x:2,y:0,z:0},{x:0,y:1,z:0}] },
                  { tag: '2층 4개', cue: 'm-2f', cubes: [{x:0,y:0,z:0},{x:1,y:0,z:0},{x:2,y:0,z:0},{x:0,y:0,z:1,color:'blue'}] }
                ]
              });
            }
          }
        ]
      },
      {
        tab: '② 숨은 아래층 꼭 세기!',
        scenes: [
          {
            cues: [
              { target: 'h-top', html: '2층에 올라간 <b>파란 블록</b>은 공중에 뜰 수 없어요!', text: '이 층에 올라간 파란 블록은 공중에 뜰 수 없어요.', match: ['파란', '공중'] },
              { target: 'h-under', html: '그 바로 아래 <b>1층 받침 블록</b>까지 꼭 함께 세어야 해요!', text: '그 바로 아래 일 층 받침 블록까지 꼭 함께 세어야 모두 네 개가 돼요!', match: ['아래', '받침', '네개'] }
            ],
            render: function () {
              return (
                '<div class="th-flex">' +
                  cubes([
                    { x: 0, y: 0, z: 0, color: 'red', label: '숨은1층', cue: 'h-under' },
                    { x: 0, y: 0, z: 1, color: 'blue', label: '2층', cue: 'h-top' },
                    { x: 1, y: 0, z: 0, color: 'wood' },
                    { x: 0, y: 1, z: 0, color: 'wood' }
                  ], { showDirections: true }) +
                '</div>'
              );
            }
          }
        ]
      }
    ]
  });
})(window);
