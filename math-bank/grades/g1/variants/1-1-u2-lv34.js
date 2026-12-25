/* =========================================================
   grades/g1/variants/1-1-u2-lv34.js · 1학년 1학기 2단원 [여러 가지 모양] 오개념·심화·PDF전용 Lv.3~4 (12종)
   - Lv.3 인과형 오개념 5종(전 차시 1종씩) + Lv.4 차시별 심화 5종(고유 family) + PDF전용 서술형 2종(Lv.3)
   - 가짜 오개념 완전 제거 · l1에 2차시 성질 침범 0% · +, −, =, >, < 연산 기호 0%
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  const H = MathBank.helpers;
  const ko = MathBank.ko;

  const SOLID_KO = { box: '상자', cylinder: '둥근기둥', sphere: '공' };
  const OBJ_KO = {
    box: '상자', dice: '주사위', giftbox: '선물 상자', book: '책', tissuebox: '휴지 상자', milkcarton: '우유갑', cube: '쌓기 블록',
    cylinder: '둥근기둥', can: '통조림 캔', drum: '북', pipe: '파이프', battery: '건전지', log: '통나무', roll: '휴지심',
    sphere: '공', ball: '축구공', globe: '지구본', orange: '오렌지', marble: '구슬', basketball: '농구공'
  };

  function shapeName(type) {
    return (SOLID_KO[type] || type) + ' 모양';
  }

  function objName(obj) {
    return OBJ_KO[obj] || obj;
  }

  MathBank.helpers.registerVariants('1-1-u2', [
    /* ==================== Lv.3 인과형 오개념 진단 (5종 · l1~l5 각 1종) ==================== */
    {
      id: 'u11_2_v3_l1_misc_size_pose_why',
      lessonIds: ['1-1-u2-l1'],
      level: 3,
      family: 'f_l1_misc_pose',
      misconception: true,
      misconceptionCode: 'SIZE_COLOR_POSE_NOT_SHAPE_WHY',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const cases = [
          {
            fp: 'size_box',
            a: 'giftbox', b: 'dice', shape: '상자 모양',
            wrongClaim: '크기와 색깔이 달라서 서로 다른 모양',
            ans: '크기와 색깔이 달라도 둘 다 같은 상자 모양이기 때문',
            wrongs: ['크기가 큰 물건만 상자 모양이기 때문', '색깔이 같아야만 같은 모양이기 때문', '바르게 말해서 틀린 곳이 없음']
          },
          {
            fp: 'size_sph',
            a: 'basketball', b: 'marble', shape: '공 모양',
            wrongClaim: '구슬이 너무 작아서 농구공과 다른 모양',
            ans: '크기가 달라도 전체 생김새가 둘 다 공 모양이기 때문',
            wrongs: ['작은 물건은 공 모양이 될 수 없기 때문', '무늬가 달라서 다른 모양이기 때문', '바르게 말해서 틀린 곳이 없음']
          },
          {
            fp: 'pose_cyl',
            a: 'log', b: 'can', shape: '둥근기둥 모양',
            wrongClaim: '통나무는 옆으로 누워 있어서 캔과 다른 모양',
            ans: '세우거나 눕혀 놓아도 둘 다 같은 둥근기둥 모양이기 때문',
            wrongs: ['눕혀 놓으면 모양 이름이 바뀌기 때문', '나무로 만든 물건은 둥근기둥이 아니기 때문', '바르게 말해서 틀린 곳이 없음']
          }
        ];
        const sc = rng.pick(cases);
        return {
          fp: 'u11_2_v3_spw_' + sc.fp,
          lessonId: (ctx && ctx.lessonId) || '1-1-u2-l1',
          sourceTag: '★개념 특화 · 크기·방향 불변 진단',
          prompt: H.withJosa(name, '이/가') + ' 그림의 두 물건을 보고 <b>‘' + sc.wrongClaim + '’</b>이라고 잘못 말했습니다. 틀린 까닭으로 알맞은 것은?',
          visual: {
            type: 'composite-pair',
            layout: 'row',
            connector: 'vs',
            items: [
              { label: objName(sc.a), visual: { type: 'solid-shapes', items: [{ obj: sc.a }] } },
              { label: objName(sc.b), visual: { type: 'solid-shapes', items: [{ obj: sc.b }] } }
            ]
          },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, sc.ans, sc.wrongs),
          answer: sc.ans,
          answerDisplay: sc.ans,
          hints: [
            '모양을 찾을 때는 크기, 색깔, 놓인 방향이 아니라 전체 생김새를 봐요.',
            ko.w(objName(sc.a), '과/와') + ' ' + ko.w(objName(sc.b), '은/는') + ' 모두 ' + sc.shape + '입니다.'
          ],
          explanation: '크기·색깔·놓인 방향이 달라도 ' + ko.w(objName(sc.a), '과/와') + ' ' + ko.w(objName(sc.b), '은/는') + ' 모두 ' + sc.shape + '입니다.',
          parentTip: '크기·색·방향이 바뀌어도 같은 입체 모양임을 진단하는 1차시 핵심 오개념 문항입니다.'
        };
      }
    },
    {
      id: 'u11_2_v3_l2_misc_stack_collapse_why',
      lessonIds: ['1-1-u2-l2'],
      level: 3,
      family: 'f_l2_misc_collapse',
      misconception: true,
      misconceptionCode: 'UNSTABLE_STACK_WHY',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const isBall = rng.bool();
        const layers = isBall ? ['sphere', 'box'] : ['cyl-h', 'box'];
        const ans = isBall
          ? '공 모양에는 평평한 부분이 없어 위에 올린 상자가 굴러 떨어짐'
          : '둥근기둥을 눕히면 위쪽이 둥글어서 올린 상자가 미끄러져 쓰러짐';
        const wrongs = isBall
          ? ['상자 모양이 너무 가벼워서 날아감', '공 모양이 뾰족해서 올릴 수 없음', '쓰러지지 않고 아주 튼튼하게 쌓임']
          : ['둥근기둥은 원래 어떻게 놓아도 쌓을 수 없음', '상자 모양에 평평한 부분이 없어서 쓰러짐', '쓰러지지 않고 아주 튼튼하게 쌓임'];
        return {
          fp: 'u11_2_v3_scw_' + (isBall ? 'ball' : 'cylh'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u2-l2',
          sourceTag: '★개념 특화 · 쌓기 실패 까닭 진단',
          prompt: H.withJosa(name, '이/가') + ' 그림처럼 ' + (isBall ? '<b>공 모양 위에</b>' : '<b>눕힌 둥근기둥 위에</b>') + ' 상자 모양을 높이 쌓으려다 쓰러뜨렸습니다. 쓰러진 까닭으로 알맞은 것은?',
          visual: {
            type: 'solid-action-scene',
            mode: 'stack-tower',
            layers: layers,
            unstable: true,
            caption: isBall ? '공 모양 위에 상자 올리기' : '눕힌 둥근기둥 위에 상자 올리기'
          },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, ans, wrongs),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '위로 튼튼하게 쌓으려면 아래쪽 모양의 위가 평평해야 해요.',
            isBall ? '공 모양은 평평한 부분이 하나도 없어요.' : '둥근기둥은 세워 놓아야 평평한 부분 위에 쌓을 수 있어요.'
          ],
          explanation: ans + '.',
          parentTip: '익힘 25쪽 4번 원형입니다. 단순히 “쓰러진다”를 넘어 평평한 부분의 유무로 까닭을 설명하게 해 주세요.'
        };
      }
    },
    {
      id: 'u11_2_v3_l3_misc_build_count_why',
      lessonIds: ['1-1-u2-l3'],
      level: 3,
      family: 'f_l3_misc_cnt',
      misconception: true,
      misconceptionCode: 'BUILD_PART_MISCLASS_WHY',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const cases = [
          {
            fp: 'car_wheel',
            preset: 'car',
            title: '자동차 작품',
            claim: '둥근기둥 모양은 0개이고 공 모양이 3개',
            ans: '눕혀 놓은 둥근기둥 바퀴 2개를 공 모양으로 잘못 세어서',
            wrongs: ['자동차에는 원래 둥근기둥 모양이 없어서', '상자 모양 차체를 둥근기둥으로 세어서', '바르게 세어서 틀린 곳이 없음']
          },
          {
            fp: 'seesaw_board',
            preset: 'seesaw',
            title: '시소 작품',
            claim: '상자 모양은 1개뿐이고 긴 판은 상자 모양이 아님',
            ans: '납작하고 길쭉한 판도 평평한 부분만 있는 상자 모양인데 빠뜨려서',
            wrongs: ['긴 판은 둥근기둥 모양이기 때문', '시소에는 상자 모양이 하나도 없기 때문', '바르게 세어서 틀린 곳이 없음']
          }
        ];
        const sc = rng.pick(cases);
        return {
          fp: 'u11_2_v3_bcw_' + sc.fp,
          lessonId: (ctx && ctx.lessonId) || '1-1-u2-l3',
          sourceTag: '★개념 특화 · 작품 부품 오분류 진단',
          prompt: H.withJosa(name, '이/가') + ' 그림의 <b>' + sc.title + '</b>을 보고 <b>‘' + sc.claim + '’</b>라고 잘못 말했습니다. 틀린 까닭으로 알맞은 것은?',
          visual: { type: 'solid-build', mode: 'single', preset: sc.preset, caption: sc.title },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, sc.ans, sc.wrongs),
          answer: sc.ans,
          answerDisplay: sc.ans,
          hints: [
            sc.fp === 'car_wheel' ? '자동차 바퀴는 옆으로 눕혀 놓은 둥근기둥 모양이에요.' : '시소의 길고 납작한 판도 상자 모양에 포함돼요.',
            '따라서 틀린 까닭은 ‘' + sc.ans + '’입니다.'
          ],
          explanation: sc.ans + ' 개수를 잘못 세었습니다.',
          parentTip: '작품 속에서 눕혀 쓰인 바퀴(둥근기둥)나 납작한 판(상자)을 놓치는 3차시 대표 오개념을 진단합니다.'
        };
      }
    },
    {
      id: 'u11_2_v3_l4_misc_maze_or_card_why',
      lessonIds: ['1-1-u2-l4'],
      level: 3,
      family: 'f_l4_misc_why',
      misconception: true,
      misconceptionCode: 'MAZE_OR_CARD_RULE_ERR_WHY',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const useMaze = rng.bool();
        if (useMaze) {
          const dests = ['보건실', '도서관', '체육관', '교실'];
          const ans = '두 번째 갈림길에서 둥근기둥(㉢) 대신 공 모양(㉣)으로 잘못 가서';
          return {
            fp: 'u11_2_v3_mzw_1',
            lessonId: (ctx && ctx.lessonId) || '1-1-u2-l4',
            sourceTag: '★개념 특화 · 길 따라가기 오류 진단',
            prompt: H.withJosa(name, '이/가') + ' ‘상자 모양 → 둥근기둥 모양’ 순서로 길을 따라가다가 빨간 점선처럼 <b>도서관</b>에 잘못 도착했습니다. 틀린 까닭으로 알맞은 것은?',
            visual: {
              type: 'shape-maze-path',
              mode: 'error-diag',
              rule: ['box', 'cylinder'],
              step1: ['dice', 'ball'],
              step2: ['can', 'orange', 'book', 'drum'],
              destinations: dests,
              wrongPath: { s1Idx: 0, s2Idx: 1 }
            },
            inputType: 'choice',
            choices: H.buildConceptChoices(rng, ans, [
              '첫 번째 갈림길에서 상자 모양(㉠)을 잘못 골라서',
              '도서관이 원래 바른 도착지여서 틀리지 않음',
              '길 순서를 거꾸로 출발해서'
            ]),
            answer: ans,
            answerDisplay: ans + ' (바른 도착지: 보건실)',
            hints: [
              '첫째 갈림길 ㉠은 상자 모양(주사위)으로 바르게 갔어요.',
              '둘째 갈림길에서는 둥근기둥(㉢)으로 가야 하는데 공 모양(㉣)으로 갔어요.'
            ],
            explanation: '첫째 ㉠(상자 모양)은 맞았지만, 둘째 갈림길에서 둥근기둥(㉢) 대신 공 모양(㉣)으로 가서 도서관에 잘못 도착했습니다.',
            parentTip: '어느 갈림길에서 규칙과 다른 모양을 골랐는지 빨간 점선 경로를 따라가며 스스로 찾아보게 하세요.'
          };
        }
        const ans = '물건 이름은 달라도 둘 다 같은 상자 모양이므로 가져갈 수 있음';
        return {
          fp: 'u11_2_v3_mcw_1',
          lessonId: (ctx && ctx.lessonId) || '1-1-u2-l4',
          sourceTag: '★개념 특화 · 카드 놀이 규칙 진단',
          prompt: H.withJosa(name, '이/가') + ' 같은 모양 찾기 놀이에서 <b>주사위</b>와 <b>선물 상자</b> 카드를 뒤집고, 물건 이름이 다르다며 다시 뒤집어 놓았습니다. 잘못 생각한 까닭은?',
          visual: {
            type: 'shape-card-grid',
            mode: 'flip-pair',
            cards: [{ obj: 'dice', label: '①' }, { obj: 'giftbox', label: '②' }],
            caption: '① 주사위  ·  ② 선물 상자'
          },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, ans, [
            '물건 이름이 똑같아야만 카드를 가져갈 수 있음',
            '주사위는 공 모양이고 선물 상자는 상자 모양임',
            '바르게 판단해서 틀린 곳이 없음'
          ]),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '같은 모양 찾기 놀이는 물건 이름이 아니라 ‘모양’이 같으면 카드를 가져가요.',
            '주사위와 선물 상자는 둘 다 상자 모양이에요.'
          ],
          explanation: '주사위와 선물 상자는 물건 이름은 달라도 모두 상자 모양이므로 카드를 가져갈 수 있습니다.',
          parentTip: '교과서 51쪽 카드 놀이에서 물건 이름이 다르면 다른 모양이라고 착각하는 오개념을 교정합니다.'
        };
      }
    },
    {
      id: 'u11_2_v3_l5_misc_table_or_riddle_why',
      lessonIds: ['1-1-u2-l5'],
      level: 3,
      family: 'f_l5_misc_why',
      misconception: true,
      misconceptionCode: 'ZERO_TABLE_OR_ONE_CLUE_WHY',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const useZero = rng.bool();
        if (useZero) {
          const ans = '공 모양이 0개이므로 가장 적은 모양은 둥근기둥이 아니라 공 모양임';
          return {
            fp: 'u11_2_v3_zt_1',
            lessonId: (ctx && ctx.lessonId) || '1-1-u2-l5',
            sourceTag: '★개념 특화 · 0개 표 비교 오류 진단',
            prompt: H.withJosa(name, '이/가') + ' 표를 보고 <b>‘가장 적게 찾은 모양은 둥근기둥 모양’</b>이라고 잘못 말했습니다. 틀린 까닭으로 알맞은 것은?',
            visual: {
              type: 'info-table',
              headers: ['모양', '상자 모양', '둥근기둥 모양', '공 모양'],
              rows: [['찾은 수', '5개', '2개', '0개']]
            },
            inputType: 'choice',
            choices: H.buildConceptChoices(rng, ans, [
              '0은 수가 아니므로 비교할 때 빼야 함',
              '상자 모양 5개가 가장 적은 수임',
              '바르게 말해서 틀린 곳이 없음'
            ]),
            answer: ans,
            answerDisplay: ans,
            hints: [
              '1단원에서 배운 0도 개수에 포함되며, 0은 2보다 더 작은 수예요.',
              '따라서 0개인 공 모양이 가장 적게 찾은 모양입니다.'
            ],
            explanation: '0은 2보다 작은 수이므로 가장 적게 찾은 모양은 둥근기둥(2개)이 아니라 공 모양(0개)입니다.',
            parentTip: '표에 0개가 있을 때 0을 빼고 비교하는 대표 오개념을 1단원 0 개념과 연결해 교정합니다.'
          };
        }
        const ans = '‘굴러가지 않는다’ 조건을 놓치고 평평한 부분만 있는 상자가 아닌 둥근기둥을 고름';
        return {
          fp: 'u11_2_v3_oc_1',
          lessonId: (ctx && ctx.lessonId) || '1-1-u2-l5',
          sourceTag: '★개념 특화 · 조건 누락 오류 진단',
          prompt: H.withJosa(name, '이/가') + ' 두 조건을 읽고 <b>‘평평한 부분이 있으니까 통조림 캔!’</b>이라고 잘못 골랐습니다. 틀린 까닭으로 알맞은 것은?',
          visual: {
            type: 'clue-box',
            title: '찾는 모양 조건',
            clues: ['① 평평한 부분이 있어요.', '② 어느 쪽으로 놓아도 굴러가지 않아요.']
          },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, ans, [
            '통조림 캔에는 평평한 부분이 하나도 없음',
            '상자 모양은 평평한 부분이 없음',
            '바르게 골라서 틀린 곳이 없음'
          ]),
          answer: ans,
          answerDisplay: ans + ' (바른 답: 상자 모양)',
          hints: [
            '통조림 캔(둥근기둥 모양)은 ①번 조건은 맞지만, 눕히면 굴러가므로 ②번 조건에 맞지 않아요.',
            '두 조건을 모두 만족하는 모양은 상자 모양뿐이에요.'
          ],
          explanation: '통조림 캔은 눕히면 굴러가므로 두 번째 조건에 맞지 않습니다. 두 조건을 모두 만족하는 모양은 상자 모양입니다.',
          parentTip: '첫 번째 조건만 보고 성급하게 답을 고르는 실수를 방지하는 5차시 조건 확인 훈련입니다.'
        };
      }
    },

    /* ==================== Lv.4 차시별 ★심화 (5종 · 전 문항 고유 family) ==================== */
    {
      id: 'u11_2_v4_l1_dual_condition_pick',
      lessonIds: ['1-1-u2-l1'],
      level: 4,
      family: 'f_l1_grid_cond',
      patternType: 'condition-filter',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const labels = ['①', '②', '③', '④', '⑤', '⑥', '⑦', '⑧', '⑨'];
        const cells = ['dice', 'can', 'ball', 'orange', 'giftbox', 'drum', 'roll', 'book', 'marble'];
        const cases = [
          { fp: 'c1', clues: ['맨 윗줄에 놓여 있어요.', '공 모양이에요.'], ans: '③', obj: 'ball' },
          { fp: 'c2', clues: ['가운데 줄에 놓여 있어요.', '둥근기둥 모양이에요.'], ans: '⑥', obj: 'drum' },
          { fp: 'c3', clues: ['맨 아랫줄에 놓여 있어요.', '상자 모양이에요.'], ans: '⑧', obj: 'book' },
          { fp: 'c4', clues: ['맨 왼쪽 세로줄에 놓여 있어요.', '둥근기둥 모양이에요.'], ans: '⑦', obj: 'roll' }
        ];
        const sc = rng.pick(cases);
        const others = labels.filter(function (l) { return l !== sc.ans; });
        return {
          fp: 'u11_2_v4_dcp_' + sc.fp,
          lessonId: (ctx && ctx.lessonId) || '1-1-u2-l1',
          sourceTag: '★심화 · 위치와 모양 교차 추리',
          prompt: '9칸 물건판에서 아래 두 조건을 모두 만족하는 물건의 번호를 고르세요.<br/>• ' + sc.clues[0] + '<br/>• ' + sc.clues[1],
          visual: { type: 'shape-card-grid', mode: 'grid-color', cells: cells, labels: labels, caption: '위치와 모양 두 조건을 모두 확인하세요.' },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, sc.ans, rng.shuffle(others).slice(0, 3)),
          answer: sc.ans,
          answerDisplay: sc.ans + ' (' + objName(sc.obj) + ')',
          hints: [
            '먼저 ‘' + sc.clues[0] + '’에 해당하는 3칸만 손가락으로 짚어 보세요.',
            '그 3칸 중에서 ‘' + sc.clues[1] + '’ 조건에 맞는 물건은 ' + sc.ans + ' ' + objName(sc.obj) + '입니다.'
          ],
          explanation: '위치 조건과 모양 조건을 모두 만족하는 물건은 ' + sc.ans + ' ' + objName(sc.obj) + '입니다.',
          parentTip: '2차시 성질 용어 없이 위치와 겉모습 분류만으로 해결하는 1차시 심화 교차 추리입니다.'
        };
      }
    },
    {
      id: 'u11_2_v4_l2_stable_tower_order',
      lessonIds: ['1-1-u2-l2'],
      level: 4,
      family: 'f_l2_tower_ord',
      patternType: 'cross-inference',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const cases = [
          {
            fp: 't1',
            ans: '맨 아래: 상자 → 가운데: 세운 둥근기둥 → 맨 위: 공',
            wrongs: [
              '맨 아래: 공 → 가운데: 상자 → 맨 위: 세운 둥근기둥',
              '맨 아래: 상자 → 가운데: 공 → 맨 위: 세운 둥근기둥',
              '맨 아래: 눕힌 둥근기둥 → 가운데: 상자 → 맨 위: 공'
            ]
          },
          {
            fp: 't2',
            ans: '맨 아래: 세운 둥근기둥 → 가운데: 상자 → 맨 위: 공',
            wrongs: [
              '맨 아래: 눕힌 둥근기둥 → 가운데: 공 → 맨 위: 상자',
              '맨 아래: 공 → 가운데: 세운 둥근기둥 → 맨 위: 상자',
              '맨 아래: 세운 둥근기둥 → 가운데: 공 → 맨 위: 상자'
            ]
          }
        ];
        const sc = rng.pick(cases);
        return {
          fp: 'u11_2_v4_sto_' + sc.fp,
          lessonId: (ctx && ctx.lessonId) || '1-1-u2-l2',
          sourceTag: '★심화 · 3층 탑 쓰러지지 않는 순서',
          prompt: '상자 모양, 둥근기둥 모양, 공 모양을 한 개씩 사용하여 <b>쓰러지지 않게 3층으로 쌓는 방법</b>으로 알맞은 것은?',
          visual: { type: 'solid-action-scene', mode: 'stack-tower', layers: ['box', 'cyl-v', 'sphere'], unstable: false, caption: '아래부터 차례대로 어떻게 놓아야 할까요?' },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, sc.ans, sc.wrongs),
          answer: sc.ans,
          answerDisplay: sc.ans,
          hints: [
            '공 모양 위에는 다른 모양을 올릴 수 없으므로 공 모양은 반드시 맨 위에 와야 해요.',
            '둥근기둥 모양은 평평한 부분이 위아래로 오도록 ‘세워서’ 놓아야 쌓을 수 있어요.'
          ],
          explanation: '공 모양은 맨 위에, 상자 모양과 세운 둥근기둥 모양을 아래쪽에 놓아야 쓰러지지 않으므로 ‘' + sc.ans + '’이 바릅니다.',
          parentTip: '세 모양의 쌓기 조건과 둥근기둥의 놓는 방향까지 동시에 추론하는 2차시 심화 문항입니다.'
        };
      }
    },
    {
      id: 'u11_2_v4_l3_build_role_swap',
      lessonIds: ['1-1-u2-l3'],
      level: 4,
      family: 'f_l3_role_swap',
      patternType: 'cross-inference',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const cases = [
          {
            fp: 'car_box_wheel',
            preset: 'car',
            q: '그림의 <b>자동차</b>에서 바퀴(둥근기둥 모양)를 <b>상자 모양</b>으로 바꾸어 끼우면 어떤 변화가 생길까요?',
            ans: '둥근 부분이 없어져 바퀴가 데굴데굴 잘 굴러가지 않는다',
            wrongs: ['어느 방향으로나 더 잘 굴러간다', '자동차의 전체 모양 개수가 줄어든다', '아무 변화 없이 똑같이 잘 굴러간다']
          },
          {
            fp: 'castle_ball_pillar',
            preset: 'castle',
            q: '그림의 <b>성</b>에서 양쪽 기둥(세운 둥근기둥 모양)을 <b>공 모양</b>으로 바꾸면 어떤 일이 생길까요?',
            ans: '공 모양 위에 꼭대기 모양을 안정적으로 쌓기 어려워 쓰러진다',
            wrongs: ['평평한 부분이 더 넓어져 성이 더 튼튼해진다', '성의 기둥이 전혀 굴러가지 않는다', '성 벽이 둥근 모양으로 바뀐다']
          }
        ];
        const sc = rng.pick(cases);
        return {
          fp: 'u11_2_v4_brs_' + sc.fp,
          lessonId: (ctx && ctx.lessonId) || '1-1-u2-l3',
          sourceTag: '★심화 · 작품 부품 교체 예측',
          prompt: sc.q,
          visual: { type: 'solid-build', mode: 'single', preset: sc.preset, caption: '부품의 역할을 생각해 보세요.' },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, sc.ans, sc.wrongs),
          answer: sc.ans,
          answerDisplay: sc.ans,
          hints: [
            '바꾸기 전 모양과 바꾼 뒤 모양의 성질(쌓기·굴리기) 차이를 비교해 보세요.',
            '정답은 ‘' + sc.ans + '’입니다.'
          ],
          explanation: sc.ans + '.',
          parentTip: '작품에서 각 모양이 맡은 역할(바퀴: 굴리기, 기둥: 쌓기)을 성질과 연결해 예측하는 3차시 심화입니다.'
        };
      }
    },
    {
      id: 'u11_2_v4_l4_card_game_winner',
      lessonIds: ['1-1-u2-l4'],
      level: 4,
      family: 'f_l4_card_win',
      patternType: 'case-count',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const cases = [
          {
            fp: 'w1',
            cards: [
              { obj: 'dice', label: '①' }, { obj: 'can', label: '②' }, { obj: 'giftbox', label: '③' },
              { obj: 'ball', label: '④' }, { obj: 'book', label: '⑤' }, { obj: 'tissuebox', label: '⑥' }
            ],
            ans: '상자 모양 (2쌍)',
            wrongs: ['둥근기둥 모양 (2쌍)', '공 모양 (2쌍)', '짝을 지을 수 있는 모양이 없음'],
            exp: '상자 모양 카드가 4장(①, ③, ⑤, ⑥)이므로 2장씩 2쌍을 가장 많이 가져갈 수 있습니다.'
          },
          {
            fp: 'w2',
            cards: [
              { obj: 'can', label: '①' }, { obj: 'orange', label: '②' }, { obj: 'drum', label: '③' },
              { obj: 'roll', label: '④' }, { obj: 'dice', label: '⑤' }, { obj: 'battery', label: '⑥' }
            ],
            ans: '둥근기둥 모양 (2쌍)',
            wrongs: ['상자 모양 (2쌍)', '공 모양 (2쌍)', '짝을 지을 수 있는 모양이 없음'],
            exp: '둥근기둥 모양 카드가 4장(①, ③, ④, ⑥)이므로 2장씩 2쌍을 가장 많이 가져갈 수 있습니다.'
          },
          {
            fp: 'w3',
            cards: [
              { obj: 'ball', label: '①' }, { obj: 'dice', label: '②' }, { obj: 'orange', label: '③' },
              { obj: 'globe', label: '④' }, { obj: 'can', label: '⑤' }, { obj: 'marble', label: '⑥' }
            ],
            ans: '공 모양 (2쌍)',
            wrongs: ['상자 모양 (2쌍)', '둥근기둥 모양 (2쌍)', '짝을 지을 수 있는 모양이 없음'],
            exp: '공 모양 카드가 4장(①, ③, ④, ⑥)이므로 2장씩 2쌍을 가장 많이 가져갈 수 있습니다.'
          }
        ];
        const sc = rng.pick(cases);
        return {
          fp: 'u11_2_v4_cgw_' + sc.fp,
          lessonId: (ctx && ctx.lessonId) || '1-1-u2-l4',
          sourceTag: '★심화 · 6장 카드 짝짓기 추론',
          prompt: '같은 모양 2장씩 짝을 지어 카드를 가져가려고 합니다. <b>짝을 가장 많이 만들 수 있는 모양</b>은 어느 것인가요?',
          visual: { type: 'shape-card-grid', mode: 'flip-pair', cards: sc.cards, caption: '같은 모양 2장마다 1쌍이 돼요.' },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, sc.ans, sc.wrongs),
          answer: sc.ans,
          answerDisplay: sc.ans,
          hints: [
            '6장 카드의 모양을 각각 분류해 몇 장씩 있는지 세어 보세요.',
            '4장이 있는 모양은 2장씩 2쌍을 만들 수 있어요.'
          ],
          explanation: sc.exp,
          parentTip: '6장 카드에서 같은 모양을 찾아 2장씩 묶어 짝의 수를 비교하는 4차시 심화 추론입니다.'
        };
      }
    },
    {
      id: 'u11_2_v4_l5_two_boxes_total',
      lessonIds: ['1-1-u2-l5'],
      level: 4,
      family: 'f_l5_two_boxes',
      patternType: 'composite-interpret',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const cases = [
          {
            fp: 'b1',
            a: [{ obj: 'box' }, { obj: 'can' }, { obj: 'ball' }],
            b: [{ obj: 'dice' }, { obj: 'giftbox' }, { obj: 'drum' }],
            ask: '상자 모양',
            ans: 3,
            detail: '가 상자에 1개(상자), 나 상자에 2개(주사위, 선물 상자)가 있어 이어 세면 모두 3개'
          },
          {
            fp: 'c1',
            a: [{ obj: 'can' }, { obj: 'log' }, { obj: 'ball' }],
            b: [{ obj: 'drum' }, { obj: 'box' }, { obj: 'roll' }],
            ask: '둥근기둥 모양',
            ans: 4,
            detail: '가 상자에 2개(캔, 통나무), 나 상자에 2개(북, 휴지심)가 있어 이어 세면 모두 4개'
          },
          {
            fp: 's1',
            a: [{ obj: 'ball' }, { obj: 'orange' }, { obj: 'can' }],
            b: [{ obj: 'marble' }, { obj: 'globe' }, { obj: 'dice' }],
            ask: '공 모양',
            ans: 4,
            detail: '가 상자에 2개(축구공, 오렌지), 나 상자에 2개(구슬, 지구본)가 있어 이어 세면 모두 4개'
          }
        ];
        const sc = rng.pick(cases);
        return {
          fp: 'u11_2_v4_tbt_' + sc.fp,
          lessonId: (ctx && ctx.lessonId) || '1-1-u2-l5',
          sourceTag: '★심화 · 두 상자 통합 세기',
          prompt: '가 상자와 나 상자에 들어 있는 물건을 모두 모았을 때, <b>' + sc.ask + '</b>은 모두 몇 개인가요?',
          visual: {
            type: 'composite-pair',
            layout: 'row',
            connector: '그리고',
            items: [
              { label: '가 상자', visual: { type: 'solid-shapes', items: sc.a } },
              { label: '나 상자', visual: { type: 'solid-shapes', items: sc.b } }
            ]
          },
          inputType: 'keypad',
          answerUnit: '개',
          answer: String(sc.ans),
          answerDisplay: sc.ans + '개',
          hints: [
            '가 상자에서 ' + ko.w(sc.ask, '을/를') + ' 먼저 세고, 나 상자의 ' + ko.w(sc.ask, '을/를') + ' 이어서 세어 보세요.',
            sc.detail + '입니다.'
          ],
          explanation: sc.detail + '입니다.',
          parentTip: '덧셈 기호 없이 두 상자의 같은 모양 물건을 손가락으로 짚어 이어 세는 5차시 종합 심화입니다.'
        };
      }
    },

    /* ==================== Lv.3 PDF 전용 서술형 (paperOnly 2종) ==================== */
    {
      id: 'u11_2_p3_l2_write_collapse_why',
      lessonIds: ['1-1-u2-l2'],
      level: 3,
      family: 'f_l2_misc_collapse',
      paperOnly: true,
      misconception: true,
      misconceptionCode: 'STACK_COLLAPSE_EXPLAIN',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const isBall = rng.bool();
        const layers = isBall ? ['sphere', 'box'] : ['cyl-h', 'box'];
        const ex = isBall
          ? '공 모양은 평평한 부분이 없고 둥글어서 위에 상자를 올리면 굴러 떨어집니다.'
          : '둥근기둥을 눕히면 위쪽이 둥글어서 위에 상자를 올리면 미끄러져 쓰러집니다.';
        return {
          fp: 'u11_2_p3_wcw_' + (isBall ? 'ball' : 'cylh'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u2-l2',
          paperOnly: true,
          sourceTag: '익힘 원형 · PDF 높이 쌓기 예측 서술',
          prompt: '그림처럼 ' + (isBall ? '<b>공 모양 위에</b>' : '<b>눕힌 둥근기둥 위에</b>') + ' 상자 모양을 올려 높이 쌓으려고 합니다. <b>어떤 일이 생길지 까닭과 함께</b> 써 보세요.',
          visual: {
            type: 'solid-action-scene',
            mode: 'stack-tower',
            layers: layers,
            unstable: true,
            caption: '높이 쌓기 놀이 장면'
          },
          inputType: 'paper-write',
          writeLines: 2,
          writeLabel: '생길 일과 그 까닭',
          answer: ex,
          answerDisplay: '예시: ' + ex,
          hints: [
            '먼저 잘 쌓일지, 쓰러질지 생각해 보세요.',
            '평평한 부분과 둥근 부분을 떠올려 까닭을 한 문장으로 적어 보세요.'
          ],
          explanation: ex,
          scoringCriteria: '‘쓰러진다/굴러 떨어진다’ 결과와 ‘평평한 부분이 없다/둥글어서’ 취지의 까닭이 함께 들어가면 정답',
          parentTip: '익힘 25쪽 4번 의사소통 원형입니다. 아이가 자기 말로 쌓기 결과와 이유를 문장으로 쓰게 해 주세요.'
        };
      }
    },
    {
      id: 'u11_2_p3_l5_write_school_shape',
      lessonIds: ['1-1-u2-l5'],
      level: 3,
      family: 'f_l5_school_obj',
      paperOnly: true,
      patternType: 'repr-switch',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const cases = [
          { fp: 'box', shape: '상자 모양', ex: '교실 사물함과 책은 상자 모양이고, 평평한 부분만 있어서 차곡차곡 쌓기 좋아요.' },
          { fp: 'cyl', shape: '둥근기둥 모양', ex: '물통과 딱풀 통은 둥근기둥 모양이고, 평평한 부분으로 세워 두기 좋아요.' },
          { fp: 'sph', shape: '공 모양', ex: '체육관 농구공과 축구공은 공 모양이고, 둥근 부분만 있어서 어느 쪽으로나 잘 굴러가요.' }
        ];
        const sc = rng.pick(cases);
        return {
          fp: 'u11_2_p3_wss_' + sc.fp,
          lessonId: (ctx && ctx.lessonId) || '1-1-u2-l5',
          paperOnly: true,
          sourceTag: '교과서 확인 · PDF 생활 속 모양 쓰기',
          prompt: '우리 학교나 집에서 볼 수 있는 <b>' + sc.shape + '</b> 물건 한 가지를 쓰고, 그 모양이 쓰기에 좋은 까닭을 한 문장으로 써 보세요.',
          visual: { type: 'solid-shapes', items: [{ label: sc.shape, obj: sc.fp === 'box' ? 'box' : (sc.fp === 'cyl' ? 'cylinder' : 'sphere') }], size: 'lg' },
          inputType: 'paper-write',
          writeLines: 2,
          writeLabel: '찾은 물건과 좋은 까닭',
          answer: sc.ex,
          answerDisplay: '예시: ' + sc.ex,
          hints: [
            '교실, 도서관, 체육관이나 집 안에서 본 ' + sc.shape + ' 물건을 떠올려 보세요.',
            '평평한 부분·둥근 부분이나 쌓기·굴리기 특징을 넣어 문장으로 써 보세요.'
          ],
          explanation: sc.shape + '에 맞는 실제 물건 이름과 모양 특징을 바르게 연결해 쓰면 모두 정답입니다.',
          scoringCriteria: sc.shape + '에 해당하는 실제 물건 이름 1가지 이상과 그 모양의 특징(쌓기/굴리기/세우기 등)이 바르게 연결되었으면 정답',
          parentTip: '교과서 54~55쪽·익힘 30쪽 원형입니다. 배운 세 모양을 생활 속 물건과 연결해 표현하는 마무리 활동입니다.'
        };
      }
    }
  ]);
})(window);
