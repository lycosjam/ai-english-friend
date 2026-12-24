/* =========================================================
   grades/g2/variants/2-1-u5-lv12.js · 2학년 1학기 5단원 [분류하기] 변형·오개념·PDF전용 Lv.1~2 (10종)
   - 공용 6종(오개념 6종) + PDF전용(paperOnly) 4종 (기준 까닭 서술 · 가게 선 잇기 · 조각보 5묶음 그리기 · 기호 분류 쓰기)
   - 선행 금지: 그래프 용어·도판, 곱셈·나눗셈 기호, 상호 배타성·포함-배제·벤다이어그램 용어 절대 금지
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  const H = MathBank.helpers;
  const ko = MathBank.ko;

  function makeBoard(rng) {
    const rC = rng.int(2, 4), bC = rng.int(2, 4), gC = rng.int(1, 3);
    const items = [];
    const shapes = ['circle', 'square', 'triangle'];
    const cols = [
      { hex: '#EF4444', name: '빨간색', cnt: rC },
      { hex: '#3B82F6', name: '파란색', cnt: bC },
      { hex: '#10B981', name: '초록색', cnt: gC }
    ];
    let idx = 0;
    cols.forEach(function (c) {
      for (let i = 0; i < c.cnt; i++) {
        items.push({ shape: shapes[idx % 3], color: c.hex, colorName: c.name });
        idx++;
      }
    });
    return { items: rng.shuffle(items), rC: rC, bC: bC, gC: gC, total: items.length };
  }

  MathBank.helpers.registerVariants('2-1-u5', [
    /* ==================== Lv.1 변형·오개념·PDF전용 (3종) ==================== */
    {
      id: 'u21_5_v1_misc_overlap_criteria',
      lessonIds: ['2-1-u5-l1'],
      level: 1,
      family: 'f_overlap_crit',
      misconception: true,
      misconceptionCode: 'OVERLAPPING_CRITERIA',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const pairs = [
          { a: '빨간색', b: '삼각형', both: '빨간 삼각형' },
          { a: '파란색', b: '원', both: '파란 원' },
          { a: '큰 도형', b: '사각형', both: '큰 사각형' }
        ];
        const p = rng.pick(pairs);
        const ans = ko.w(p.both, '이/가') + ' 양쪽 상자에 모두 겹쳐서';
        return {
          fp: 'u21_5_v1_ovc_' + p.a + '_' + p.b,
          lessonId: (ctx && ctx.lessonId) || '2-1-u5-l1',
          prompt: H.withJosa(name, '이/가') + ' 도형 카드를 <b>‘' + p.a + '’</b>' + ko.j(p.a, '과/와') + ' <b>‘' + p.b + '’</b> 두 상자로 나누려고 합니다. 이 분류 기준이 <b>잘못된 까닭</b>은?',
          visual: {
            type: 'classify-boxes',
            mode: 'overlap',
            leftLabel: p.a + ' 상자',
            rightLabel: p.b + ' 상자',
            leftText: '',
            midText: p.both + '?',
            rightText: '',
            bottomText: '한 번에 한 가지 기준으로 나누어야 해요!'
          },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, ans, [
            '카드의 개수가 10장보다 적어서',
            '상자가 2개뿐이어서 너무 적어서',
            '도형 카드는 원래 분류할 수 없어서'
          ]),
          answer: ans,
          answerDisplay: ans,
          hints: [
            p.both + ' 카드는 왼쪽 상자와 오른쪽 상자 중 어디에 넣어야 할지 정할 수 없어요.',
            '서로 다른 두 기준을 섞으면 겹치는 카드가 생기므로 한 번에 한 가지 기준만 써야 해요.'
          ],
          explanation: ko.w(p.a, '과/와') + ' ' + p.b + '처럼 두 기준을 섞으면 ' + ko.w(p.both, '이/가') + ' 양쪽 상자에 모두 들어가므로 한 번에 한 가지 기준으로 분류해야 합니다.',
          parentTip: '분류의 핵심 조건인 ‘겹침 없음’을 두 겹침 상자 그림으로 직관적으로 짚어 주세요.'
        };
      }
    },
    {
      id: 'u21_5_p1_write_bad_criteria',
      lessonIds: ['2-1-u5-l1'],
      level: 1,
      family: 'f_why_bad_crit',
      paperOnly: true,
      misconception: true,
      misconceptionCode: 'SUBJECTIVE_CRIT_EXPLAIN',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const cases = [
          { fp: 'toy', left: '재미있는 장난감', right: '재미없는 장난감', itemsL: ['로봇', '인형'], itemsR: ['블록', '공'] },
          { fp: 'fruit', left: '맛있는 과일', right: '맛없는 과일', itemsL: ['사과', '딸기'], itemsR: ['레몬', '포도'] },
          { fp: 'cloth', left: '예쁜 옷', right: '안 예쁜 옷', itemsL: ['원피스', '티셔츠'], itemsR: ['바지', '외투'] }
        ];
        const sc = rng.pick(cases);
        return {
          fp: 'u21_5_p1_wbc_' + sc.fp,
          lessonId: (ctx && ctx.lessonId) || '2-1-u5-l1',
          paperOnly: true,
          sourceTag: '익힘 원형 · PDF 서술형',
          prompt: '물건을 그림처럼 <b>‘' + sc.left + '’</b>' + ko.j(sc.left, '과/와') + ' <b>‘' + sc.right + '’</b>' + ko.j(sc.right, '으로/로') + ' 분류했습니다. <b>분류 기준으로 알맞지 않은 까닭</b>을 써 보세요.',
          visual: {
            type: 'classify-boxes',
            mode: 'boxes',
            boxes: [
              { title: sc.left, items: sc.itemsL },
              { title: sc.right, items: sc.itemsR }
            ]
          },
          inputType: 'paper-write',
          writeLines: 2,
          writeLabel: '분류 기준으로 알맞지 않은 까닭',
          answer: '사람마다 생각이 달라 분류 결과가 다르게 나오기 때문입니다.',
          answerDisplay: '예시: 사람마다 생각하는 기준이 달라서 누가 분류하느냐에 따라 결과가 다르게 나오기 때문입니다.',
          hints: ['친구마다 ‘' + sc.left + '’이라고 고르는 물건이 똑같을지 생각해 보세요.', '사람마다 기준이 다르다는 뜻이 들어가게 문장으로 적어 보세요.'],
          explanation: '사람마다 생각이 달라 분류 결과가 서로 다르게 나오므로 올바른 분류 기준이 아닙니다.',
          scoringCriteria: '“사람마다 생각이 다르다 / 분류 결과가 다르게 나온다” 취지 포함 시 정답',
          parentTip: '익힘 69쪽 4번 의사소통 원형입니다. 아이가 자기 말로 객관적 기준의 필요성을 쓰게 해 주세요.'
        };
      }
    },
    {
      id: 'u21_5_p1_match_shop_goods',
      lessonIds: ['2-1-u5-l2'],
      level: 1,
      family: 'f_group_assign',
      paperOnly: true,
      patternType: 'repr-switch',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const sets = [
          [
            { left: '변신 로봇 · 곰 인형', right: '장난감 가게' },
            { left: '고등어 · 갈치', right: '생선 가게' },
            { left: '운동화 · 장화', right: '신발 가게' }
          ],
          [
            { left: '연필 · 지우개', right: '학용품 가게' },
            { left: '사과 · 포도', right: '과일 가게' },
            { left: '바지 · 외투', right: '옷 가게' }
          ]
        ];
        const picked = rng.pick(sets);
        const leftList = picked.map(function (p) { return p.left; });
        let rightList = rng.shuffle(picked.map(function (p) { return p.right; }));
        if (picked.every(function (p, i) { return rightList[i] === p.right; })) {
          rightList = rightList.slice(1).concat([rightList[0]]);
        }
        const ansText = picked.map(function (p) { return p.left + ' → ' + p.right; }).join(' / ');
        return {
          fp: 'u21_5_p1_msg_' + leftList[0].slice(0, 4),
          lessonId: (ctx && ctx.lessonId) || '2-1-u5-l2',
          paperOnly: true,
          sourceTag: '익힘 원형 · PDF 가게 선 잇기',
          prompt: '물건을 알맞은 가게에 들어가도록 <b>선으로 이어 보세요</b>.',
          inputType: 'paper-match',
          matchLeft: leftList,
          matchRight: rightList,
          matchGuide: '※ 왼쪽 물건 묶음과 오른쪽 가게를 연필로 이어 보세요.',
          answer: ansText,
          answerDisplay: ansText,
          hints: ['왼쪽 물건들이 어느 가게에서 파는 물건인지 떠올려 보세요.', '3쌍을 하나씩 알맞게 연결해요.'],
          explanation: ansText + '로 연결하면 바릅니다.',
          scoringCriteria: '3쌍을 모두 알맞게 선으로 이었으면 정답',
          parentTip: '익힘 71쪽 3번 원형입니다. 물건의 종류(가게) 기준으로 정확히 연결하게 해 주세요.'
        };
      }
    },

    /* ==================== Lv.2 변형·오개념·PDF전용 (7종) ==================== */
    {
      id: 'u21_5_v2_misc_wrong_box_item',
      lessonIds: ['2-1-u5-l2', '2-1-u5-l5'],
      level: 2,
      family: 'f_wrong_box',
      misconception: true,
      misconceptionCode: 'WRONG_BOX_CLASSIFY',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const sets = [
          [
            { box: '인형 상자', items: ['곰 인형', '토끼 인형', '강아지 인형'] },
            { box: '블록 상자', items: ['나무 블록', '네모 블록', '세모 블록'] },
            { box: '로봇 상자', items: ['변신 로봇', '우주 로봇', '소방 로봇'] }
          ],
          [
            { box: '과일 바구니', items: ['사과', '포도', '바나나'] },
            { box: '학용품 통', items: ['연필', '지우개', '공책'] },
            { box: '탈것 상자', items: ['장난감 버스', '장난감 기차', '장난감 배'] }
          ]
        ];
        const set = rng.pick(sets);
        const idxs = rng.shuffle([0, 1, 2]);
        const srcIdx = idxs[0];
        const destIdx = idxs[1];
        const wrongItem = rng.pick(set[destIdx].items);
        const boxes = set.map(function (b, i) {
          let list = b.items.slice();
          if (i === destIdx) list = list.filter(function (x) { return x !== wrongItem; });
          if (i === srcIdx) list = rng.shuffle(list.concat([wrongItem]));
          return { title: b.box, items: list };
        });
        const ans = set[destIdx].box;
        return {
          fp: 'u21_5_v2_wbx_' + srcIdx + '_' + destIdx + '_' + wrongItem,
          lessonId: (ctx && ctx.lessonId) || '2-1-u5-l2',
          prompt: '물건을 종류별로 분류했는데 <b>' + set[srcIdx].box + '</b>에 잘못 들어간 물건이 1개 있습니다. 이 물건은 어느 곳으로 옮겨야 할까요?',
          visual: { type: 'classify-boxes', mode: 'boxes', title: '상자별 정리 상태', boxes: boxes },
          inputType: 'choice',
          choices: rng.shuffle([set[0].box, set[1].box, set[2].box, '옮길 물건이 없다']),
          answer: ans,
          answerDisplay: ans + ' (' + wrongItem + ')',
          hints: [set[srcIdx].box + ' 안에 다른 종류인 ‘' + wrongItem + '’' + ko.j(wrongItem, '이/가') + ' 섞여 있어요.', ko.w(wrongItem, '은/는') + ' ' + ko.w(ans, '으로/로') + ' 옮겨야 해요.'],
          explanation: set[srcIdx].box + '에 잘못 들어간 ‘' + wrongItem + '’' + ko.j(wrongItem, '은/는') + ' ' + ko.w(ans, '으로/로') + ' 옮겨야 합니다.',
          parentTip: '교과서 132쪽 3번 원형입니다. 잘못 분류된 물건을 찾아 제자리로 고쳐 놓는 연습입니다.'
        };
      }
    },
    {
      id: 'u21_5_v2_misc_mixed_criteria_why',
      lessonIds: ['2-1-u5-l3'],
      level: 2,
      family: 'f_count_board',
      misconception: true,
      misconceptionCode: 'MIXED_CRITERIA_ERROR',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const bd = makeBoard(rng);
        const redCircles = bd.items.filter(function (it) { return it.colorName === '빨간색' && it.shape === 'circle'; }).length;
        if (redCircles === 0 || redCircles === bd.rC) return null;
        const ans = '모양 상관없이 빨간색을 모두 세어야 함';
        return {
          fp: 'u21_5_v2_mcw_' + bd.rC + '_' + redCircles,
          lessonId: (ctx && ctx.lessonId) || '2-1-u5-l3',
          prompt: '도형 카드를 <b>색깔</b> 기준으로 분류하는데 ' + H.withJosa(name, '이/가') + ' 빨간색 카드를 <b>' + redCircles + '개</b>라고 잘못 셌습니다(실제는 ' + bd.rC + '개). ' + H.withJosa(name, '이/가') + ' 어떤 실수를 했을까요?',
          visual: { type: 'classify-board', title: '색깔 기준으로 분류하기', items: bd.items },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, ans, [
            '파란색과 초록색을 합쳐서 세어야 함',
            '빨간색 원만 세고 나머지는 버려야 함',
            '색깔이 아니라 크기만 보아야 함'
          ]),
          answer: ans,
          answerDisplay: ans + ' (' + bd.rC + '개)',
          hints: [
            '분류 기준이 ‘색깔’일 때는 원·삼각형·사각형 모양과 상관없이 빨간색을 모두 세어야 해요.',
            H.withJosa(name, '은/는') + ' 빨간 원(' + redCircles + '개)만 세고 빨간 삼각형·사각형을 빼먹었어요.'
          ],
          explanation: '색깔 기준으로 분류할 때는 모양에 관계없이 빨간색 카드를 모두 세어야 ' + bd.rC + '개가 됩니다.',
          parentTip: '한 가지 기준(색깔)으로 분류할 때 다른 속성(모양)에 끌려 일부를 누락하는 오개념을 바로잡습니다.'
        };
      }
    },
    {
      id: 'u21_5_v2_misc_tally_mismatch',
      lessonIds: ['2-1-u5-l3'],
      level: 2,
      family: 'f_tally_read',
      misconception: true,
      misconceptionCode: 'TALLY_COUNT_MISMATCH',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const themes = [
          { title: '재활용품 세기', head: '종류', labels: ['종이', '플라스틱', '캔'] },
          { title: '단추 모양 세기', head: '모양', labels: ['원', '삼각형', '사각형'] }
        ];
        const th = rng.pick(themes);
        const trueVals = rng.shuffle([6, 7, 8, 9, 10, 11, 12, 13]).slice(0, 3);
        const errIdx = rng.int(0, 2);
        const shownVals = trueVals.slice();
        shownVals[errIdx] = trueVals[errIdx] + rng.pick([-1, 1, 2]);
        const ans = th.labels[errIdx];
        return {
          fp: 'u21_5_v2_tmis_' + th.head + '_' + trueVals.join('-') + '_' + errIdx,
          lessonId: (ctx && ctx.lessonId) || '2-1-u5-l3',
          prompt: '5개씩 묶어 세면서 표시한 결과를 오른쪽 칸에 숫자로 옮겨 적었습니다. <b>숫자를 잘못 적은 항목</b>을 고르세요.',
          visual: {
            type: 'tally-table',
            title: th.title,
            headLabel: th.head,
            tallyHead: '세면서 표시 (한 묶음 = 5)',
            countHead: '적은 수',
            showCountCol: true,
            rows: th.labels.map(function (lb, i) {
              return { label: lb, count: trueVals[i], shownCount: shownVals[i] + '개' };
            })
          },
          inputType: 'choice',
          choices: rng.shuffle(th.labels.concat(['모두 바르게 적음'])),
          answer: ans,
          answerDisplay: ans + ' (실제 ' + trueVals[errIdx] + '개)',
          hints: [
            '대각선이 그어진 한 묶음은 5개예요. 표시와 오른쪽 숫자를 줄마다 비교해 보세요.',
            ko.w(ans, '은/는') + ' 실제 ' + trueVals[errIdx] + '개인데 ' + shownVals[errIdx] + '개로 잘못 적혀 있어요.'
          ],
          explanation: ko.w(ans, '은/는') + ' 5묶음 표시가 ' + trueVals[errIdx] + '개인데 표에 ' + shownVals[errIdx] + '개로 잘못 적혔습니다.',
          parentTip: '5개 묶음 표시를 숫자로 옮겨 적을 때 스스로 검산하는 습관을 길러 주세요.'
        };
      }
    },
    {
      id: 'u21_5_v2_misc_total_mismatch',
      lessonIds: ['2-1-u5-l3', '2-1-u5-l5'],
      level: 2,
      family: 'f_tally_check',
      misconception: true,
      misconceptionCode: 'TOTAL_SUM_MISMATCH',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const bd = makeBoard(rng);
        const labels = ['빨간색', '파란색', '초록색'];
        const realVals = [bd.rC, bd.bC, bd.gC];
        const errIdx = rng.int(0, 2);
        const shownVals = realVals.slice();
        shownVals[errIdx] = realVals[errIdx] > 1 ? (realVals[errIdx] - 1) : (realVals[errIdx] + 1);
        const ans = labels[errIdx];
        const others = labels.filter(function (_, i) { return i !== errIdx; });
        return {
          fp: 'u21_5_v2_tm_' + realVals.join('-') + '_' + errIdx,
          lessonId: (ctx && ctx.lessonId) || '2-1-u5-l3',
          prompt: H.withJosa(name, '이/가') + ' 위 카드를 색깔별로 세어 표로 정리했는데 <b>한 칸을 잘못 세었습니다</b>. 잘못 센 항목은 어느 것인가요?',
          visual: {
            type: 'composite-pair',
            layout: 'col',
            items: [
              { label: '카드 모음 (' + bd.total + '개)', visual: { type: 'classify-board', items: bd.items } },
              {
                label: name + '의 표',
                visual: {
                  type: 'data-table',
                  rowHead: '색깔', valHead: '개수',
                  cols: labels.map(function (lb, i) { return { label: lb, val: shownVals[i] }; }),
                  totalVal: bd.total
                }
              }
            ]
          },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, ans, others.concat(['모두 바르다'])),
          answer: ans,
          answerDisplay: ans + ' (실제 ' + realVals[errIdx] + '개)',
          hints: [
            '표의 세 숫자를 더하면 ' + (shownVals[0] + shownVals[1] + shownVals[2]) + '개로 전체 ' + bd.total + '개와 맞지 않아요.',
            '카드 모음과 표를 색깔별로 비교하면 ' + ko.w(ans, '이/가') + ' 실제 ' + realVals[errIdx] + '개예요.'
          ],
          explanation: '실제 ' + ans + ' 카드는 ' + realVals[errIdx] + '개인데 표에 ' + shownVals[errIdx] + '개로 잘못 적혀 있습니다.',
          parentTip: '세 항목의 합이 전체 개수와 다를 때 어느 칸을 다시 세어야 하는지 검산하게 해 주세요.'
        };
      }
    },
    {
      id: 'u21_5_v2_misc_total_invariant',
      lessonIds: ['2-1-u5-l4', '2-1-u5-l5'],
      level: 2,
      family: 'f_total_invariant',
      misconception: true,
      misconceptionCode: 'TOTAL_NOT_INVARIANT',
      patternType: 'error-diag',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const a = rng.int(4, 7), b = rng.int(3, 6), c = rng.int(2, 5);
        const total = a + b + c;
        const ans = total + '개 · 전체 수는 안 바뀜';
        return {
          fp: 'u21_5_v2_ti_' + a + '_' + b + '_' + c,
          lessonId: (ctx && ctx.lessonId) || '2-1-u5-l4',
          prompt: '블록을 <b>색깔별</b>로 분류한 표입니다. 같은 블록을 <b>모양별</b>로 다시 분류하면 전체 블록 수는 어떻게 될까요? (' + H.withJosa(name, '은/는') + ' 바뀐다고 생각했어요.)',
          visual: {
            type: 'data-table',
            title: '색깔별 블록 수',
            rowHead: '색깔', valHead: '개수',
            cols: [{ label: '빨강', val: a }, { label: '파랑', val: b }, { label: '노랑', val: c }],
            totalVal: total
          },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, ans, [
            (total + 2) + '개 · 기준이 늘어서',
            (total - 2) + '개 · 모양이 적어서',
            '다시 세어 봐야 알 수 있음'
          ]),
          answer: ans,
          answerDisplay: ans,
          hints: ['분류 기준만 바꾸었을 뿐 블록을 더 넣거나 빼지 않았어요.', '따라서 전체 합계는 그대로 ' + total + '개예요.'],
          explanation: '분류 기준이 바뀌어도 전체 물건 개수는 변하지 않으므로 그대로 ' + total + '개입니다.',
          parentTip: '기준이 바뀌면 각 항목의 수는 달라지지만 전체 합계는 언제나 같음을 짚어 주세요.'
        };
      }
    },
    {
      id: 'u21_5_p2_draw_jogakbo_tally',
      lessonIds: ['2-1-u5-l3', '2-1-u5-l5'],
      level: 2,
      family: 'f_jogakbo_cls',
      paperOnly: true,
      patternType: 'repr-switch',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const c0 = rng.int(3, 5);
        const c1 = rng.int(3, 5);
        const c2 = 12 - c0 - c1;
        if (c2 < 2 || c2 > 6) return null;
        const pool = [];
        for (let i = 0; i < c0; i++) pool.push('red');
        for (let i = 0; i < c1; i++) pool.push('blue');
        for (let i = 0; i < c2; i++) pool.push('yellow');
        const flat = rng.shuffle(pool);
        const grid = [flat.slice(0, 4), flat.slice(4, 8), flat.slice(8, 12)];
        return {
          fp: 'u21_5_p2_djgb_' + c0 + '_' + c1 + '_' + c2,
          lessonId: (ctx && ctx.lessonId) || '2-1-u5-l3',
          paperOnly: true,
          sourceTag: '교과서 원형 · PDF 조각보 5묶음 세기',
          prompt: '전통 조각보의 천 조각을 <b>색깔별</b>로 분류하여, 표에 <b>5개씩 묶어 표시하고 개수</b>를 써넣으세요.',
          visual: {
            type: 'composite-pair',
            layout: 'col',
            items: [
              { label: '전통 조각보 (12조각)', visual: { type: 'jogakbo-patch', grid: grid, legend: ['red', 'blue', 'yellow'] } },
              {
                label: '색깔별 세기 표',
                visual: {
                  type: 'tally-table',
                  headLabel: '색깔',
                  tallyHead: '세면서 표시하기 (5개씩 묶기)',
                  countHead: '조각 수(개)',
                  showCountCol: true,
                  rows: [
                    { label: '빨강', blankTally: true, shownCount: 'blank' },
                    { label: '파랑', blankTally: true, shownCount: 'blank' },
                    { label: '노랑', blankTally: true, shownCount: 'blank' }
                  ],
                  totalVal: '12개'
                }
              }
            ]
          },
          inputType: 'paper-draw',
          drawGuide: '※ 조각보에서 센 조각에 / 표시를 하며 표에 5개씩 묶어 그리고 개수를 써 보세요.',
          answer: '빨강 ' + c0 + '개, 파랑 ' + c1 + '개, 노랑 ' + c2 + '개',
          answerDisplay: '빨강 ' + c0 + '개, 파랑 ' + c1 + '개, 노랑 ' + c2 + '개 (합계 12개)',
          hints: ['조각보의 색깔을 하나씩 지워 가며 표에 막대 표시를 그리세요.', '세 색깔의 합이 12개가 되는지 꼭 확인해요.'],
          explanation: '빨강 ' + c0 + '개, 파랑 ' + c1 + '개, 노랑 ' + c2 + '개로 모두 12개입니다.',
          scoringCriteria: '5묶음 표시와 개수(빨강 ' + c0 + ', 파랑 ' + c1 + ', 노랑 ' + c2 + ')가 모두 맞으면 정답',
          parentTip: '교과서 128쪽·135쪽 원형입니다. 아이가 5번째 막대를 대각선으로 묶어 표시하는지 살펴봐 주세요.'
        };
      }
    },
    {
      id: 'u21_5_p2_draw_tagged_classify',
      lessonIds: ['2-1-u5-l2'],
      level: 2,
      family: 'f_tagged_classify',
      paperOnly: true,
      patternType: 'repr-switch',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const useSock = rng.bool();
        if (useSock) {
          return {
            fp: 'u21_5_p2_dtc_sock',
            lessonId: (ctx && ctx.lessonId) || '2-1-u5-l2',
            paperOnly: true,
            sourceTag: '교과서 원형 · PDF 기호 분류 쓰기',
            prompt: '양말 6개를 <b>무늬</b>에 따라 분류하여 <b>줄무늬 / 점무늬 / 민무늬</b>에 해당하는 기호를 모두 써 보세요.',
            visual: {
              type: 'classify-tagged-cards',
              title: '양말 카드 모음',
              kind: 'sock',
              cols: 3,
              items: [
                { label: '㉠', color: 'red', pattern: 'stripe' },
                { label: '㉡', color: 'blue', pattern: 'dot' },
                { label: '㉢', color: 'yellow', pattern: 'plain' },
                { label: '㉣', color: 'green', pattern: 'stripe' },
                { label: '㉤', color: 'red', pattern: 'dot' },
                { label: '㉥', color: 'blue', pattern: 'plain' }
              ]
            },
            inputType: 'paper-write',
            writeLines: 3,
            writeLabel: '무늬별 기호 쓰기 (줄무늬 / 점무늬 / 민무늬)',
            answer: '줄무늬: ㉠, ㉣ / 점무늬: ㉡, ㉤ / 민무늬: ㉢, ㉥',
            answerDisplay: '줄무늬: ㉠, ㉣ / 점무늬: ㉡, ㉤ / 민무늬: ㉢, ㉥',
            hints: ['색깔은 무시하고 무늬만 살펴보세요.', '6개의 기호가 빠짐과 겹침 없이 한 번씩만 들어가야 해요.'],
            explanation: '줄무늬는 ㉠, ㉣, 점무늬는 ㉡, ㉤, 민무늬는 ㉢, ㉥입니다.',
            scoringCriteria: '줄무늬(㉠,㉣) · 점무늬(㉡,㉤) · 민무늬(㉢,㉥) 6개 기호를 빠짐없이 분류했으면 정답',
            parentTip: '교과서 132쪽 2번 원형입니다. 기호를 쓴 뒤 전체 6개가 빠짐없이 들어갔는지 세어 보게 해 주세요.'
          };
        }
        return {
          fp: 'u21_5_p2_dtc_btn',
          lessonId: (ctx && ctx.lessonId) || '2-1-u5-l2',
          paperOnly: true,
          sourceTag: '익힘 원형 · PDF 기호 분류 쓰기',
          prompt: '단추 6개를 <b>구멍의 수</b>에 따라 분류하여 <b>구멍 2개 / 구멍 4개</b>에 해당하는 기호를 모두 써 보세요.',
          visual: {
            type: 'classify-tagged-cards',
            title: '단추 카드 모음',
            kind: 'button',
            cols: 3,
            items: [
              { label: '㉠', color: 'red', shape: 'circle', holes: 2 },
              { label: '㉡', color: 'blue', shape: 'square', holes: 4 },
              { label: '㉢', color: 'yellow', shape: 'circle', holes: 4 },
              { label: '㉣', color: 'green', shape: 'triangle', holes: 2 },
              { label: '㉤', color: 'red', shape: 'square', holes: 4 },
              { label: '㉥', color: 'blue', shape: 'circle', holes: 2 }
            ]
          },
          inputType: 'paper-write',
          writeLines: 2,
          writeLabel: '구멍 수별 기호 쓰기 (구멍 2개 / 구멍 4개)',
          answer: '구멍 2개: ㉠, ㉣, ㉥ / 구멍 4개: ㉡, ㉢, ㉤',
          answerDisplay: '구멍 2개: ㉠, ㉣, ㉥ / 구멍 4개: ㉡, ㉢, ㉤',
          hints: ['색깔과 모양은 무시하고 단추 구멍 개수만 세어 보세요.', '6개 기호가 모두 한 번씩만 들어가야 해요.'],
          explanation: '구멍 2개는 ㉠, ㉣, ㉥, 구멍 4개는 ㉡, ㉢, ㉤입니다.',
          scoringCriteria: '구멍 2개(㉠,㉣,㉥) · 구멍 4개(㉡,㉢,㉤) 모두 바르게 적었으면 정답',
          parentTip: '익힘 70쪽 2번 원형입니다. 한 가지 기준(구멍 수)만으로 6개를 빠짐없이 나누는 연습입니다.'
        };
      }
    }
  ]);
})(window);
