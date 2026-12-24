/* =========================================================
   grades/g2/variants/2-1-u2-lv12.js · 2학년 1학기 2단원 [여러 가지 도형] 변형·오개념·PDF전용 Lv.1~2 (11종)
   - 공용 7종 + PDF전용(paperOnly) 4종 (생활 물건 선 잇기 · 반완성 점판 그리기 · 모눈 2도형 그리기 · 쌓기나무 설명 선 잇기)
   - 단순 찾기 중복 제거 → 원 반례 까닭·변/꼭짓점 명칭 및 열림 원인 진단형으로 전면 교체
   - 선행 금지: 직각·정사각형·직사각형·평행사변형·사다리꼴·마름모·오각형·육각형·곱셈·나눗셈 기호 절대 금지
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  const H = MathBank.helpers;
  const ko = MathBank.ko;

  MathBank.helpers.registerVariants('2-1-u2', [
    /* ==================== Lv.1 변형·오개념·PDF전용 (4종) ==================== */
    {
      id: 'u21_2_v1_misc_oval_circle',
      lessonIds: ['2-1-u2-l3'],
      level: 1,
      family: 'f_find_circle',
      misconception: true,
      misconceptionCode: 'OVAL_SEMICIRCLE_WHY_NOT_CIRCLE',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const cases = [
          {
            fp: 'oval',
            kind: 'oval',
            col: '#EC4899',
            ans: '어느 쪽에서 보아도 똑같이 둥글지 않고 길쭉해서',
            wrongs: ['선이 중간에 끊어져 열려 있어서', '곧은 선이 3개 섞여 있어서', '크기가 작아서 원이 아님'],
            exp: '원은 어느 방향에서 보아도 똑같이 둥글어야 하는데, 길쭉하게 찌그러져 있어 원이 아닙니다.'
          },
          {
            fp: 'semi',
            kind: 'semicircle',
            col: '#F59E0B',
            ans: '곧은 선과 뾰족한 부분이 섞여 있어서',
            wrongs: ['선이 끊어져 열려 있어서', '어느 쪽에서 보아도 똑같이 둥글어서', '색깔이 진해서 원이 아님'],
            exp: '원은 뾰족한 부분과 곧은 선이 없어야 하는데, 아래쪽에 곧은 선과 양끝에 뾰족한 부분이 있어 원이 아닙니다.'
          },
          {
            fp: 'open',
            kind: 'open-circle',
            col: '#10B981',
            ans: '둥근 선이 중간에 끊어져 열려 있어서',
            wrongs: ['곧은 선 4개로 이루어져 있어서', '크기가 너무 커서 원이 아님', '뾰족한 꼭짓점이 3개 있어서'],
            exp: '원은 빈틈없이 이어져 둘러싸여 있어야 하는데, 끊어져 열린 곳이 있어 원이 아닙니다.'
          }
        ];
        const sc = rng.pick(cases);
        return {
          fp: 'u21_2_v1_ocw_' + sc.fp,
          lessonId: (ctx && ctx.lessonId) || '2-1-u2-l3',
          sourceTag: '★개념 특화 · 원이 아닌 까닭 진단',
          prompt: H.withJosa(name, '이/가') + ' 그림의 도형을 보고 둥근 선이 있으니까 <b>원</b>이라고 잘못 말했습니다. 틀린 까닭으로 알맞은 것은?',
          visual: {
            type: 'shape-gallery',
            items: [{ label: '주어진 도형', kind: sc.kind, color: sc.col }]
          },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, sc.ans, sc.wrongs),
          answer: sc.ans,
          answerDisplay: sc.ans,
          hints: ['원은 어느 방향에서 보아도 똑같이 둥글고, 곧은 선이나 끊어진 곳이 없어야 해요.'],
          explanation: sc.exp,
          parentTip: '둥근 선이 일부 있어도 길쭉하거나 곧은 선·끊어진 곳이 있으면 원이 아님을 까닭으로 진단합니다.'
        };
      }
    },
    {
      id: 'u21_2_v1_misc_open_curved',
      lessonIds: ['2-1-u2-l1', '2-1-u2-l2'],
      level: 1,
      family: 'f_parts_basic',
      misconception: true,
      misconceptionCode: 'POLY_PARTS_CONFUSE_WHY',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const lid = ctx && ctx.lessonId;
        const isTri = lid === '2-1-u2-l2' ? false : (lid === '2-1-u2-l1' ? true : rng.bool());
        const name = H.pickName(rng);
        const targetName = isTri ? '삼각형' : '사각형';
        const cnt = isTri ? 3 : 4;
        const kind = isTri ? 'triangle-tilt' : 'quad-tilt';
        const askSwap = rng.bool();
        if (askSwap) {
          const ans = '곧은 선이 변이고, 두 곧은 선이 만나는 점이 꼭짓점임';
          return {
            fp: 'u21_2_v1_pcw_sw_' + (isTri ? 't' : 'q'),
            lessonId: lid || (isTri ? '2-1-u2-l1' : '2-1-u2-l2'),
            sourceTag: '★개념 특화 · 변과 꼭짓점 뜻 진단',
            prompt: H.withJosa(name, '이/가') + ' ' + targetName + '에서 <b>뾰족한 점을 변</b>, <b>곧은 선을 꼭짓점</b>이라고 잘못 말했습니다. 바르게 바로잡은 설명은?',
            visual: {
              type: 'shape-gallery',
              items: [{ label: targetName, kind: kind, color: isTri ? '#6366F1' : '#10B981', showParts: true }]
            },
            inputType: 'choice',
            choices: H.buildConceptChoices(rng, ans, [
              '뾰족한 점이 변이고 곧은 선이 꼭짓점이 맞음',
              targetName + '에는 변은 있지만 꼭짓점은 없음',
              targetName + '에는 꼭짓점은 있지만 변은 없음'
            ]),
            answer: ans,
            answerDisplay: ans,
            hints: ['도형을 둘러싼 곧은 선을 ‘변’, 두 곧은 선이 만나 이루는 점을 ‘꼭짓점’이라고 불러요.'],
            explanation: targetName + '에서 곧은 선이 변(' + cnt + '개), 두 곧은 선이 만나는 점이 꼭짓점(' + cnt + '개)입니다.',
            parentTip: '변과 꼭짓점의 이름을 서로 뒤바꾸어 외우는 1~2차시 대표 오개념을 바로잡아 주세요.'
          };
        }
        const wrongCnt = cnt + 1;
        const ans = targetName + '의 변과 꼭짓점은 모두 ' + cnt + '개씩인데 1개 더 세었음';
        return {
          fp: 'u21_2_v1_pcw_cnt_' + (isTri ? 't' : 'q'),
          lessonId: lid || (isTri ? '2-1-u2-l1' : '2-1-u2-l2'),
          sourceTag: '★개념 특화 · 변·꼭짓점 개수 진단',
          prompt: H.withJosa(name, '이/가') + ' 그림의 ' + ko.w(targetName, '을/를') + ' 보고 <b>변은 ' + cnt + '개, 꼭짓점은 ' + wrongCnt + '개</b>라고 잘못 말했습니다. 틀린 까닭은?',
          visual: {
            type: 'shape-gallery',
            items: [{ label: targetName, kind: kind, color: isTri ? '#6366F1' : '#10B981', showParts: true }]
          },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, ans, [
            '꼭짓점이 변보다 항상 1개 더 많기 때문',
            ko.w(targetName, '은/는') + ' 변이 ' + wrongCnt + '개이고 꼭짓점이 ' + cnt + '개이기 때문',
            '바르게 말해서 틀린 곳이 없음'
          ]),
          answer: ans,
          answerDisplay: ans,
          hints: [ko.w(targetName, '은/는') + ' 변의 수와 꼭짓점의 수가 똑같이 ' + cnt + '개예요!'],
          explanation: ko.w(targetName, '은/는') + ' 변이 ' + cnt + '개, 꼭짓점도 ' + cnt + '개로 서로 같습니다.',
          parentTip: '변과 꼭짓점의 개수가 항상 같다는 성질을 통해 실수를 스스로 점검하게 해 주세요.'
        };
      }
    },
    {
      id: 'u21_2_p1_match_everyday',
      lessonIds: ['2-1-u2-l3', '2-1-u2-l7'],
      level: 1,
      family: 'f_everyday_shape',
      paperOnly: true,
      patternType: 'repr-switch',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const sets = [
          [
            { left: '트라이앵글 악기', right: '삼각형' },
            { left: '교실 칠판', right: '사각형' },
            { left: '100원 동전', right: '원' }
          ],
          [
            { left: '세모 모양 김밥', right: '삼각형' },
            { left: '수학 공책', right: '사각형' },
            { left: '둥근 접시', right: '원' }
          ],
          [
            { left: '옷걸이 모양', right: '삼각형' },
            { left: '교실 창문', right: '사각형' },
            { left: '자전거 바퀴', right: '원' }
          ]
        ];
        const picked = rng.pick(sets);
        const leftList = picked.map(function (p) { return p.left; });
        let rightList = rng.shuffle(picked.map(function (p) { return p.right; }));
        if (picked.every(function (p, i) { return rightList[i] === p.right; })) {
          rightList = rightList.slice(1).concat([rightList[0]]);
        }
        const ansText = picked.map(function (p) { return p.left + '-' + p.right; }).join(', ');
        return {
          fp: 'u21_2_p1_mev_' + leftList[0].slice(0, 4),
          lessonId: (ctx && ctx.lessonId) || '2-1-u2-l3',
          paperOnly: true,
          sourceTag: '익힘 원형 · PDF 선 잇기',
          prompt: '우리 주변의 물건과 닮은 도형 이름을 알맞게 <b>선으로 이어 보세요</b>.',
          inputType: 'paper-match',
          matchLeft: leftList,
          matchRight: rightList,
          matchGuide: '※ 물건과 알맞은 도형 이름을 연필로 이어 보세요.',
          answer: ansText,
          answerDisplay: ansText,
          hints: ['각 물건의 테두리 모양을 떠올려 보세요.', '삼각형·사각형·원 하나씩 짝지어요.'],
          explanation: ansText + '로 연결하면 바릅니다.',
          scoringCriteria: '3쌍을 모두 알맞게 선으로 이었으면 정답',
          parentTip: '익힘 19쪽 1번 원형입니다. 일상 물건을 본떴을 때 어떤 도형이 나오는지 함께 이야기해 주세요.'
        };
      }
    },
    {
      id: 'u21_2_p1_draw_tri_quad',
      lessonIds: ['2-1-u2-l1', '2-1-u2-l2'],
      level: 1,
      family: 'f_geoboard_complete',
      paperOnly: true,
      patternType: 'repr-switch',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const isTri = (ctx && ctx.lessonId === '2-1-u2-l2') ? false : ((ctx && ctx.lessonId === '2-1-u2-l1') ? true : rng.bool());
        const shapeName = isTri ? '삼각형' : '사각형';
        const segs = isTri
          ? [{ from: [1, 3], to: [4, 3], color: '#2563EB' }]
          : [{ from: [1, 1], to: [1, 3], color: '#2563EB' }, { from: [1, 3], to: [4, 3], color: '#2563EB' }];
        return {
          fp: 'u21_2_p1_dtq_' + (isTri ? 'tri' : 'quad'),
          lessonId: (ctx && ctx.lessonId) || (isTri ? '2-1-u2-l1' : '2-1-u2-l2'),
          paperOnly: true,
          sourceTag: '익힘 원형 · PDF 점판 완성',
          prompt: '점판에 그려진 선에 곧은 선을 더 그어 <b>' + shapeName + '</b>' + ko.j(shapeName, '을/를') + ' 완성해 보세요.',
          visual: {
            type: 'shape-draw-pad',
            mode: 'dots',
            title: shapeName + ' 완성하기',
            cols: 6,
            rows: 5,
            segments: segs,
            caption: '자를 대고 점과 점을 곧은 선으로 이어 보세요.'
          },
          inputType: 'paper-draw',
          drawGuide: '※ 빈틈없이 닫히도록 곧은 선을 그어 ' + ko.w(shapeName, '을/를') + ' 완성하세요.',
          answer: '변 ' + (isTri ? '3개' : '4개') + '로 닫힌 ' + shapeName,
          answerDisplay: '예시 답안: 주어진 선을 포함해 곧은 선 ' + (isTri ? '3개' : '4개') + '로 둘러싸인 ' + shapeName,
          hints: [
            isTri ? '주어진 선 밖의 점 1개를 골라 양쪽 끝점과 이어 보세요.' : '주어진 두 선 밖의 점 1개를 골라 나머지 두 끝점과 이어 보세요.',
            '변이 모두 ' + (isTri ? '3개' : '4개') + '이고 빈틈없이 닫혔는지 확인해요.'
          ],
          explanation: '주어진 선에 곧은 선을 이어 변 ' + (isTri ? '3개' : '4개') + ', 꼭짓점 ' + (isTri ? '3개' : '4개') + '가 되도록 닫으면 모두 정답입니다.',
          scoringCriteria: '① 주어진 선 활용 ② 곧은 선 사용 ③ 빈틈없이 닫힌 ' + shapeName + ' 완성 시 모두 정답',
          parentTip: '익힘 20쪽 3번·22쪽 3번 원형입니다. 아이가 그린 뒤 변과 꼭짓점 개수를 직접 세어 보게 해 주세요.'
        };
      }
    },

    /* ==================== Lv.2 변형·오개념·PDF전용 (7종) ==================== */
    {
      id: 'u21_2_v2_rotated_tri_quad',
      lessonIds: ['2-1-u2-l1', '2-1-u2-l2'],
      level: 2,
      family: 'f_find_quad',
      misconception: true,
      misconceptionCode: 'ROTATED_POLY_REJECT',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const isTri = (ctx && ctx.lessonId === '2-1-u2-l2') ? false : ((ctx && ctx.lessonId === '2-1-u2-l1') ? true : rng.bool());
        const name = isTri ? '삼각형' : '사각형';
        const cnt = isTri ? 3 : 4;
        const kind = isTri ? 'triangle-tilt' : 'quad-tilt';
        const ans = name + ' · 변 ' + cnt + '개 닫힘';
        return {
          fp: 'u21_2_v2_rot_' + (isTri ? 't' : 'q'),
          lessonId: (ctx && ctx.lessonId) || (isTri ? '2-1-u2-l1' : '2-1-u2-l2'),
          prompt: '기울어져 놓인 그림의 도형을 보고 <b>바르게 판단한 것</b>을 고르세요.',
          visual: {
            type: 'shape-gallery',
            items: [{ label: '기울어진 도형', kind: kind, color: isTri ? '#6366F1' : '#10B981', showParts: true }]
          },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, ans, isTri
            ? ['삼각형 아님 · 기울어짐', '삼각형 아님 · 변이 길쭉함', '삼각형 아님 · 거꾸로 놓임']
            : ['사각형 아님 · 기울어짐', '삼각형 · 뾰족함', '사각형 아님 · 거꾸로 놓임']),
          answer: ans,
          answerDisplay: ans,
          hints: ['도형을 옆으로 돌리거나 길쭉하게 그려도 변과 꼭짓점 수는 바뀌지 않아요.', '곧은 선 ' + cnt + '개로 둘러싸여 있으므로 ' + name + '이에요.'],
          explanation: '방향이 기울어져 있어도 곧은 선 ' + cnt + '개로 빈틈없이 둘러싸여 있으므로 ' + name + '입니다.',
          parentTip: '반듯하게 서 있는 도형만 삼각형·사각형이라고 여기는 고정관념을 깨 주는 개념 이해 문항입니다.'
        };
      }
    },
    {
      id: 'u21_2_v2_tangram_two_quads_why',
      lessonIds: ['2-1-u2-l4'],
      level: 2,
      family: 'f_tangram_classify',
      misconception: true,
      misconceptionCode: 'TANGRAM_TILT_QUAD_ERR',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const ans = '둘 다 변과 꼭짓점이 4개';
        return {
          fp: 'u21_2_v2_t2qw',
          lessonId: (ctx && ctx.lessonId) || '2-1-u2-l4',
          prompt: '칠교판의 <b>④번</b>과 <b>⑦번</b> 조각은 생긴 모양이 서로 다르지만 둘 다 <b>사각형</b>입니다. 그 까닭은 무엇인가요?',
          visual: { type: 'tangram-7', highlight: ['④', '⑦'] },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, ans, [
            '둘 다 크기가 똑같아서',
            '둘 다 변이 3개여서',
            '둘 다 색깔이 진해서'
          ]),
          answer: ans,
          answerDisplay: ans,
          hints: ['④번과 ⑦번 조각의 곧은 선(변)과 꼭짓점을 각각 세어 보세요.', '생김새가 달라도 변이 4개, 꼭짓점이 4개이면 모두 사각형이에요.'],
          explanation: '④번과 ⑦번 조각은 모양이 달라도 모두 곧은 선(변) 4개와 꼭짓점 4개로 이루어진 사각형입니다.',
          parentTip: '모양이 기울어져 있는 ⑦번도 사각형이라는 사실을 변·꼭짓점 4개 기준으로 확인해 주세요.'
        };
      }
    },
    {
      id: 'u21_2_v2_cube_dir_mirror',
      lessonIds: ['2-1-u2-l5'],
      level: 2,
      family: 'f_cube_direction',
      misconception: true,
      misconceptionCode: 'CUBE_LEFT_RIGHT_SWAP',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const askTarget = rng.pick(['ga', 'na']);
        const desc = askTarget === 'ga'
          ? '쌓기나무 3개를 옆으로 나란히 놓고, <b>맨 왼쪽</b> 나무 위에 1개를 쌓은 모양'
          : '쌓기나무 3개를 옆으로 나란히 놓고, <b>맨 오른쪽</b> 나무 위에 1개를 쌓은 모양';
        const ans = askTarget === 'ga' ? '가' : '나';
        return {
          fp: 'u21_2_v2_cdm_' + askTarget,
          lessonId: (ctx && ctx.lessonId) || '2-1-u2-l5',
          prompt: '가와 나는 둘 다 쌓기나무 4개로 만들었지만 방향이 다릅니다. 다음 설명에 맞는 모양은?<br/>“' + desc + '”',
          visual: {
            type: 'composite-pair',
            layout: 'row',
            items: [
              { label: '가', visual: { type: 'cube-stack-pos', grid: [[2, 1, 1]], showDir: true } },
              { label: '나', visual: { type: 'cube-stack-pos', grid: [[1, 1, 2]], showDir: true } }
            ]
          },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, ans, ['가', '나', '둘 다 맞음', '둘 다 틀림']),
          answer: ans,
          answerDisplay: ans,
          hints: ['‘▲ 앞’과 ‘오른쪽 ▶’ 표시를 보고 2층 나무가 맨 왼쪽인지 맨 오른쪽인지 확인하세요.', '설명과 일치하는 모양은 ' + ans + '예요.'],
          explanation: '가는 맨 왼쪽 위가 2층, 나는 맨 오른쪽 위가 2층이므로 설명에 맞는 모양은 ' + ans + '입니다.',
          parentTip: '같은 개수라도 왼쪽·오른쪽 방향이 바뀌면 서로 다른 쌓기나무 모양임을 확인해 주세요.'
        };
      }
    },
    {
      id: 'u21_2_v2_misc_cube_wrong_desc',
      lessonIds: ['2-1-u2-l6'],
      level: 2,
      family: 'f_cube_desc',
      misconception: true,
      misconceptionCode: 'CUBE_DESC_DIR_ERROR',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const cases = [
          {
            fp: 'w1',
            grid: [[1, 1, 1], [1, 0, 0]],
            wrong: '3개 나란히, 맨 왼쪽 뒤에 1개',
            ans: '3개 나란히, 맨 왼쪽 앞에 1개',
            wrongs: ['3개 나란히, 맨 오른쪽 앞에 1개', '3개 나란히, 맨 왼쪽 위에 1개', '4개 나란히, 맨 왼쪽 앞에 1개']
          },
          {
            fp: 'w2',
            grid: [[1, 1, 2]],
            wrong: '3개 나란히, 맨 왼쪽 위에 1개',
            ans: '3개 나란히, 맨 오른쪽 위에 1개',
            wrongs: ['3개 나란히, 가운데 위에 1개', '3개 나란히, 맨 오른쪽 앞에 1개', '4개 나란히, 맨 오른쪽 위에 1개']
          }
        ];
        const sc = rng.pick(cases);
        return {
          fp: 'u21_2_v2_cwd_' + sc.fp,
          lessonId: (ctx && ctx.lessonId) || '2-1-u2-l6',
          prompt: H.withJosa(name, '이/가') + ' 그림의 모양을 <b>“' + sc.wrong + '”</b>라고 잘못 설명했습니다. 바르게 고친 설명을 고르세요.',
          visual: { type: 'cube-stack-pos', grid: sc.grid, showDir: true },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, sc.ans, sc.wrongs),
          answer: sc.ans,
          answerDisplay: sc.ans,
          hints: ['‘▲ 앞’과 ‘오른쪽 ▶’ 표시를 보고 잘못 말한 방향을 찾아 고쳐 보세요.', '바른 설명은 ‘' + sc.ans + '’이에요.'],
          explanation: '그림의 방향 표시를 기준으로 고치면 ‘' + sc.ans + '’' + ko.j(sc.ans, '이/가') + ' 바른 설명입니다.',
          parentTip: '익힘 31쪽 3번 원형입니다. 앞↔뒤, 왼쪽↔오른쪽 혼동을 바로잡아 주세요.'
        };
      }
    },
    {
      id: 'u21_2_v2_cube_add_more',
      lessonIds: ['2-1-u2-l6'],
      level: 2,
      family: 'f_cube_count',
      patternType: 'blank-shift',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const shapes = [
          { fp: 'a', grid: [[2, 1, 1]], cur: 4 },
          { fp: 'b', grid: [[1, 2, 1], [0, 1, 0]], cur: 5 },
          { fp: 'c', grid: [[2, 1], [1, 0]], cur: 4 }
        ];
        const sc = rng.pick(shapes);
        const target = sc.cur + rng.int(2, 4);
        const need = target - sc.cur;
        return {
          fp: 'u21_2_v2_cam_' + sc.fp + '_' + target,
          lessonId: (ctx && ctx.lessonId) || '2-1-u2-l6',
          prompt: '쌓기나무를 모두 <b>' + target + '개</b> 사용하여 모양을 완성하려고 합니다. 그림에서 몇 개를 더 쌓아야 할까요?',
          visual: { type: 'cube-stack-pos', grid: sc.grid, showDir: true },
          inputType: 'keypad',
          answerUnit: '개',
          answer: String(need),
          answerDisplay: need + '개',
          hints: ['먼저 그림에 놓인 쌓기나무를 세어 보면 ' + sc.cur + '개예요.', target + ' − ' + sc.cur + ' = ' + need + '개를 더 쌓아야 해요.'],
          explanation: '그림에 ' + sc.cur + '개가 있으므로 ' + target + '개가 되려면 ' + target + ' − ' + sc.cur + ' = ' + need + '개를 더 쌓아야 합니다.',
          parentTip: '현재 쌓인 개수를 정확히 센 뒤 목표 개수와의 차이를 구하는 연습입니다.'
        };
      }
    },
    {
      id: 'u21_2_p2_draw_two_shapes',
      lessonIds: ['2-1-u2-l2', '2-1-u2-l7'],
      level: 2,
      family: 'f_geoboard_complete',
      paperOnly: true,
      patternType: 'repr-switch',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const useGrid = rng.bool();
        return {
          fp: 'u21_2_p2_d2s_' + (useGrid ? 'g' : 'd'),
          lessonId: (ctx && ctx.lessonId) || '2-1-u2-l2',
          paperOnly: true,
          sourceTag: '교과서 원형 · PDF 도형 그리기',
          prompt: (useGrid ? '모눈종이' : '점판') + '에 <b>삼각형 1개</b>와 <b>사각형 1개</b>를 자를 대고 직접 그려 보세요.',
          visual: {
            type: 'shape-draw-pad',
            mode: useGrid ? 'grid' : 'dots',
            panels: [
              { title: '삼각형 그리기', cols: 5, rows: 4 },
              { title: '사각형 그리기', cols: 5, rows: 4 }
            ],
            caption: '곧은 선으로 빈틈없이 둘러싸이게 그려 보세요.'
          },
          inputType: 'paper-draw',
          drawGuide: '※ 왼쪽 칸에 삼각형(변 3개), 오른쪽 칸에 사각형(변 4개)을 반듯하게 그려 보세요.',
          answer: '삼각형 1개(변 3·꼭짓점 3), 사각형 1개(변 4·꼭짓점 4)',
          answerDisplay: '예시 답안: 곧은 선으로 닫힌 삼각형 1개, 사각형 1개',
          hints: ['삼각형은 꼭짓점 3개, 사각형은 꼭짓점 4개를 먼저 찍어 이으면 쉬워요.', '선이 끊어지지 않고 모두 곧은 선인지 확인하세요.'],
          explanation: '왼쪽 칸에 곧은 선 3개로 닫힌 삼각형, 오른쪽 칸에 곧은 선 4개로 닫힌 사각형을 그리면 모두 정답입니다.',
          scoringCriteria: '① 왼쪽: 곧은 선 3개로 닫힌 삼각형 ② 오른쪽: 곧은 선 4개로 닫힌 사각형이면 모두 정답',
          parentTip: '교과서 57쪽 2번 원형입니다. 모양이 기울어져 있거나 길쭉해도 변과 꼭짓점 수가 맞으면 칭찬해 주세요.'
        };
      }
    },
    {
      id: 'u21_2_p2_match_cube_desc',
      lessonIds: ['2-1-u2-l6'],
      level: 2,
      family: 'f_cube_desc',
      paperOnly: true,
      patternType: 'repr-switch',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const pairs = [
          { left: '3개 나란히 놓은 모양', right: '모두 3개 · 1층' },
          { left: '3개 나란히 + 맨 오른쪽 위 1개', right: '모두 4개 · 2층' },
          { left: '4개 나란히 + 가운데 위 1개', right: '모두 5개 · 2층' }
        ];
        const leftList = pairs.map(function (p) { return p.left; });
        let rightList = rng.shuffle(pairs.map(function (p) { return p.right; }));
        if (pairs.every(function (p, i) { return rightList[i] === p.right; })) {
          rightList = rightList.slice(1).concat([rightList[0]]);
        }
        const ansText = pairs.map(function (p) { return p.left + ' → ' + p.right; }).join(' / ');
        return {
          fp: 'u21_2_p2_mcd',
          lessonId: (ctx && ctx.lessonId) || '2-1-u2-l6',
          paperOnly: true,
          sourceTag: '익힘 원형 · PDF 설명 선 잇기',
          prompt: '쌓기나무를 쌓은 설명과 알맞은 전체 개수·층수를 찾아 <b>선으로 이어 보세요</b>.',
          inputType: 'paper-match',
          matchLeft: leftList,
          matchRight: rightList,
          matchGuide: '※ 설명을 읽고 알맞은 개수·층수와 연필로 이어 보세요.',
          answer: ansText,
          answerDisplay: ansText,
          hints: ['1층에 놓인 개수와 2층에 올린 개수를 더해 전체 개수를 구해요.', '위에 쌓은 나무가 있으면 2층이 돼요.'],
          explanation: ansText + '로 연결하면 바릅니다.',
          scoringCriteria: '3쌍을 모두 알맞게 선으로 이었으면 정답',
          parentTip: '익힘 30쪽 1번처럼 설명 문장을 읽고 전체 개수와 층수를 대응시키는 연습입니다.'
        };
      }
    }
  ]);
})(window);
