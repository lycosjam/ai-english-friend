/* =========================================================
   grades/g2/variants/2-1-u4-lv12.js · 2학년 1학기 4단원 [길이 재기 (cm)] 변형·오개념 Lv.1~2 (8종)
   - 7차시 체계(l1~l7) lessonIds 정확 동기화
   - 선행 금지: m, mm, km, 소수 표기, ×·÷ 기호 절대 금지 (오직 cm와 약 ○ cm만 사용)
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  const H = MathBank.helpers;
  const ko = MathBank.ko;

  MathBank.helpers.registerVariants('2-1-u4', [
    /* ==================== Lv.1 기본변형 (4종) ==================== */
    {
      id: 'u21_4_v1_repr_ruler_zero',
      lessonIds: ['2-1-u4-l4'],
      level: 1,
      patternType: 'repr-switch',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const len = rng.int(4, 11);
        const obj = rng.pick([
          { shape: 'pencil', label: '연필' },
          { shape: 'bar', label: '색테이프' }
        ]);
        const choices = H.buildNumChoices(rng, len, [len + 1, len - 1, len + 2], { min: 1, max: 14, unit: ' cm' });
        return {
          fp: 'u21_4_v1_rz_' + len + '_' + obj.shape,
          lessonId: (ctx && ctx.lessonId) || '2-1-u4-l4',
          prompt: '눈금 0에 바르게 맞추어 잰 ' + obj.label + '의 길이는 몇 cm인가요?',
          visual: { type: 'ruler-error', mode: 'nonzero', minVal: 0, maxVal: 12, startVal: 0, endVal: len, objShape: obj.shape, objLabel: obj.label },
          inputType: 'choice',
          choices: choices,
          answer: len + ' cm',
          answerDisplay: len + ' cm',
          hints: [
            obj.label + '의 왼쪽 끝이 눈금 0에 정확히 맞춰져 있어요.',
            '오른쪽 끝이 가리키는 눈금을 읽어 보세요.',
            '길이는 ' + len + ' cm예요.'
          ],
          explanation: '눈금 0에서 시작하여 눈금 ' + len + '에서 끝나므로 길이는 ' + len + ' cm입니다.',
          parentTip: '물건의 한쪽 끝을 반드시 눈금 0에 맞춘 뒤 반대쪽 끝 눈금을 읽게 해 주세요.'
        };
      }
    },
    {
      id: 'u21_4_v1_misc_edge_zero',
      lessonIds: ['2-1-u4-l4'],
      level: 1,
      misconception: true,
      misconceptionCode: 'RULER_EDGE_ZERO',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const endVal = rng.int(5, 9);
        const choices = H.buildConceptChoices(
          rng,
          '자의 눈금 0이 아니라 맨 끝에 맞추어서',
          ['자의 색깔이 노란색이어서', '오른쪽 끝 눈금이 ' + endVal + '이어서', '연필이 너무 길어서']
        );
        return {
          fp: 'u21_4_v1_ez_' + endVal,
          lessonId: (ctx && ctx.lessonId) || '2-1-u4-l4',
          prompt: H.withJosa(name, '이/가') + ' 그림처럼 연필의 길이를 재고 <b>' + endVal + ' cm</b>라고 했습니다. 이 측정이 <b>잘못된 이유</b>는 무엇인가요?',
          visual: { type: 'ruler-error', mode: 'edge-zero', minVal: 0, maxVal: 11, startVal: 0, endVal: endVal, objShape: 'pencil', objLabel: '연필' },
          inputType: 'choice',
          choices: choices,
          answer: '자의 눈금 0이 아니라 맨 끝에 맞추어서',
          answerDisplay: '자의 눈금 0이 아니라 맨 끝에 맞추어서',
          hints: [
            '연필의 왼쪽 끝이 어디에 놓여 있는지 빨간 점선을 따라 보세요.',
            '눈금 0이 아니라 자의 맨 왼쪽 플라스틱 끝에 맞춰져 있어요!',
            '길이를 잴 때는 자의 끝이 아니라 눈금 0에 맞추어야 해요.'
          ],
          explanation: '눈금 0이 아닌 자의 맨 왼쪽 끝에 맞추면 실제 길이보다 짧게 재어집니다.',
          parentTip: '자의 맨 끝과 눈금 0 사이의 여백을 놓치고 자 끝에 대고 재는 대표 오개념을 짚어 주세요.'
        };
      }
    },
    {
      id: 'u21_4_v1_misc_tilted_ruler',
      lessonIds: ['2-1-u4-l4'],
      level: 1,
      misconception: true,
      misconceptionCode: 'RULER_TILTED_ERROR',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const endVal = rng.int(5, 9);
        const choices = H.buildConceptChoices(
          rng,
          '물건을 자와 나란하게 똑바로 놓지 않고 비스듬히 놓아서',
          ['눈금 0에서 시작해서', '눈금이 cm여서', '연필을 왼쪽에 두어서']
        );
        return {
          fp: 'u21_4_v1_tr_' + endVal,
          lessonId: (ctx && ctx.lessonId) || '2-1-u4-l4',
          prompt: H.withJosa(name, '이/가') + ' 그림처럼 자를 대고 길이를 쟀습니다. 바르게 재지 <b>못한 이유</b>는 무엇인가요?',
          visual: { type: 'ruler-error', mode: 'tilted', minVal: 0, maxVal: 11, startVal: 0, endVal: endVal, objShape: 'pencil', objLabel: '연필' },
          inputType: 'choice',
          choices: choices,
          answer: '물건을 자와 나란하게 똑바로 놓지 않고 비스듬히 놓아서',
          answerDisplay: '물건을 자와 나란하게 똑바로 놓지 않고 비스듬히 놓아서',
          hints: [
            '연필이 자의 눈금선과 나란하게 놓여 있는지 살펴보세요.',
            '연필이 위로 비스듬하게 기울어져 있어요!',
            '자와 물건이 비스듬하면 길이를 정확하게 잴 수 없어요.'
          ],
          explanation: '길이를 잴 때는 물건을 자와 나란하게 똑바로 맞대어 놓아야 합니다.',
          parentTip: '자를 비스듬히 대고 재면 실제 길이와 다르게 측정된다는 점을 확인해 주세요.'
        };
      }
    },
    {
      id: 'u21_4_v1_misc_direct_align',
      lessonIds: ['2-1-u4-l1'],
      level: 1,
      misconception: true,
      misconceptionCode: 'DIRECT_COMPARE_MISALIGN',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const redLen = rng.pick([4, 5]);
        const blueLen = redLen - 1;
        const shift = 2;
        const ans = '두 막대의 한쪽 끝을 나란히 맞추어 비교해야 하는데 어긋나게 놓아서';
        const choices = H.buildConceptChoices(rng, ans, [
          '빨간 막대가 위에 놓여 있어서',
          '두 막대의 색깔이 서로 달라서',
          '파란 막대를 더 짧게 그렸기 때문에'
        ]);
        return {
          fp: 'u21_4_v1_da_' + redLen + '_' + shift,
          lessonId: (ctx && ctx.lessonId) || '2-1-u4-l1',
          prompt: H.withJosa(name, '이/가') + ' 오른쪽 끝만 보고 “파란 막대가 빨간 막대보다 더 길다”고 틀리게 말했습니다. 잘못 비교한 <b>까닭</b>은 무엇인가요?',
          visual: {
            type: 'geoboard-dots',
            cols: 7,
            rows: 5,
            lines: [
              { from: [0, 1], to: [redLen, 1], color: '#EF4444', dashed: false },
              { from: [shift, 3], to: [shift + blueLen, 3], color: '#2563EB', dashed: false }
            ],
            points: [
              { pos: [0, 1], label: '빨강', color: '#EF4444' },
              { pos: [shift, 3], label: '파랑', color: '#2563EB' }
            ],
            caption: '위: 빨간 막대 / 아래: 파란 막대'
          },
          inputType: 'choice',
          choices: choices,
          answer: ans,
          answerDisplay: ans,
          hints: [
            '두 막대의 왼쪽 끝이 같은 세로줄에 맞추어져 있는지 살펴보세요.',
            '파란 막대가 오른쪽으로 밀려 있어 끝만 튀어나와 보여요!',
            '칸 수를 세면 빨강이 더 길지만, 한쪽 끝을 나란히 맞추어야 바로 비교할 수 있어요.'
          ],
          explanation: '길이를 직접 비교할 때는 두 막대의 한쪽 끝을 똑같이 맞춘 뒤 반대쪽 끝을 비교해야 합니다.',
          parentTip: '길이를 맞댈 때 ‘왼쪽(또는 한쪽) 끝 맞추기’를 가장 먼저 확인하게 해 주세요.'
        };
      }
    },

    /* ==================== Lv.2 유형변형 (4종) ==================== */
    {
      id: 'u21_4_v2_misc_count_ticks',
      lessonIds: ['2-1-u4-l4'],
      level: 2,
      misconception: true,
      misconceptionCode: 'RULER_COUNT_TICKS_NOT_SPACES',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const startVal = rng.int(2, 4);
        const len = rng.int(3, 6);
        const endVal = startVal + len;
        const tickCnt = len + 1;
        const choices = H.buildNumChoices(rng, len, [tickCnt, endVal, len - 1], { min: 1, max: 14, unit: ' cm' });
        return {
          fp: 'u21_4_v2_ct_' + startVal + '_' + endVal,
          lessonId: (ctx && ctx.lessonId) || '2-1-u4-l4',
          prompt: H.withJosa(name, '이/가') + ' 색테이프 아래의 눈금 숫자를 하나씩 세어 <b>' + tickCnt + ' cm</b>라고 틀렸습니다. 눈금 사이의 <b>칸 수</b>로 잰 실제 길이는 몇 cm인가요?',
          visual: { type: 'ruler-error', mode: 'nonzero', minVal: 0, maxVal: 12, startVal: startVal, endVal: endVal, objShape: 'bar', objLabel: '색테이프' },
          inputType: 'choice',
          choices: choices,
          answer: len + ' cm',
          answerDisplay: len + ' cm',
          hints: [
            '길이는 눈금 숫자의 개수가 아니라 눈금 사이의 "칸 수"를 세어야 해요!',
            startVal + '부터 ' + endVal + '까지 1 cm 칸이 몇 칸인지 세어 보세요.',
            endVal + ' − ' + startVal + ' = ' + len + '칸이므로 ' + len + ' cm예요.'
          ],
          explanation: '눈금 숫자는 ' + tickCnt + '개이지만 눈금 사이의 칸 수는 ' + endVal + ' − ' + startVal + ' = ' + len + '칸이므로 ' + len + ' cm입니다.',
          parentTip: '눈금 숫자(점)를 세어 1 cm 더 크게 답하는 오개념을 "점 사이 칸 세기"로 바로잡아 주세요.'
        };
      }
    },
    {
      id: 'u21_4_v2_misc_unit_gap',
      lessonIds: ['2-1-u4-l2'],
      level: 2,
      misconception: true,
      misconceptionCode: 'UNIT_GAP_OVERLAP_ERROR',
      patternType: 'error-diag',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const unitName = rng.pick(['클립', '지우개', '바둑돌', '성냥개비']);
        const ans = unitName + ' 사이에 빈틈이 없고 겹치지 않게 일직선으로 놓는다';
        const choices = H.buildConceptChoices(rng, ans, [
          unitName + ' 사이에 넓은 빈틈을 두고 놓는다',
          ko.w(unitName, '을/를') + ' 서로 겹쳐서 놓는다',
          '크기가 다른 ' + ko.w(unitName, '을/를') + ' 섞어서 놓는다'
        ]);
        return {
          fp: 'u21_4_v2_ug_' + unitName,
          lessonId: (ctx && ctx.lessonId) || '2-1-u4-l2',
          prompt: ko.w(unitName, '으로/로') + ' 공책의 길이를 바르게 재는 방법을 고르세요.',
          visual: { type: 'clip-measure', count: 5, unitName: unitName, objLabel: '공책' },
          inputType: 'choice',
          choices: choices,
          answer: ans,
          answerDisplay: ans,
          hints: [
            '단위 물건의 크기가 모두 같아야 정확히 잴 수 있어요.',
            '사이에 틈이 벌어지거나 서로 겹치면 개수가 달라져요.',
            '빈틈없이, 겹치지 않게, 일직선으로 놓아야 해요.'
          ],
          explanation: '같은 크기의 ' + ko.w(unitName, '을/를') + ' 빈틈이나 겹침 없이 일직선으로 이어 놓아야 정확히 잴 수 있습니다.',
          parentTip: '임의 단위로 잴 때의 3원칙(같은 크기, 빈틈없이, 겹침 없이)을 함께 확인해 주세요.'
        };
      }
    },
    {
      id: 'u21_4_v2_estimate_cm',
      lessonIds: ['2-1-u4-l6', '2-1-u4-l7'],
      level: 2,
      patternType: 'repr-switch',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const items = [
          { obj: '지우개의 짧은 쪽 길이', ans: '약 3 cm', wrongs: ['약 30 cm', '약 80 cm', '약 1 cm 미만'] },
          { obj: '새 연필 한 자루의 길이', ans: '약 18 cm', wrongs: ['약 2 cm', '약 90 cm', '약 5 cm'] },
          { obj: '어린이 한 뼘의 길이', ans: '약 14 cm', wrongs: ['약 2 cm', '약 70 cm', '약 4 cm'] },
          { obj: '수학 교과서 짧은 쪽 길이', ans: '약 21 cm', wrongs: ['약 3 cm', '약 95 cm', '약 6 cm'] }
        ];
        const sc = rng.pick(items);
        const choices = H.buildConceptChoices(rng, sc.ans, sc.wrongs);
        return {
          fp: 'u21_4_v2_est_' + sc.obj.slice(0, 4),
          lessonId: (ctx && ctx.lessonId) || '2-1-u4-l6',
          prompt: '<b>' + sc.obj + '</b>를 어림한 값으로 가장 알맞은 것은 어느 것인가요?',
          visual: { type: 'ruler-error', mode: 'nonzero', minVal: 0, maxVal: 10, startVal: 0, endVal: 1, objShape: 'bar', objLabel: '1 cm' },
          inputType: 'choice',
          choices: choices,
          answer: sc.ans,
          answerDisplay: sc.ans,
          hints: [
            '손가락 한 마디 너비가 약 1 cm, 한 뼘이 약 14 cm예요.',
            sc.obj + '를 머릿속에 떠올려 1 cm가 몇 번 들어갈지 생각해 보세요.',
            '가장 알맞은 어림값은 ' + sc.ans + '이에요.'
          ],
          explanation: sc.obj + '는 약 ' + sc.ans.replace('약 ', '') + ' 정도가 가장 알맞습니다.',
          parentTip: '몸의 기준(손가락 너비 약 1 cm, 한 뼘 약 14 cm)과 비교해 어림하는 습관을 길러 주세요.'
        };
      }
    },
    {
      id: 'u21_4_v2_misc_nonzero_read_end',
      lessonIds: ['2-1-u4-l4'],
      level: 2,
      misconception: true,
      misconceptionCode: 'RULER_NONZERO_READ_END',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const startVal = rng.int(2, 4);
        const len = rng.int(3, 6);
        const endVal = startVal + len;
        const choices = H.buildNumChoices(rng, len, [endVal, len + 1, Math.max(1, len - 1)], { min: 1, max: 14, unit: ' cm' });
        return {
          fp: 'u21_4_v2_nzre_' + startVal + '_' + endVal,
          lessonId: (ctx && ctx.lessonId) || '2-1-u4-l4',
          prompt: H.withJosa(name, '이/가') + ' 눈금 <b>' + startVal + '</b>에서 시작한 지우개의 끝 눈금을 그대로 읽어 <b>' + endVal + ' cm</b>라고 틀렸습니다. 지우개의 바른 길이는 몇 cm인가요?',
          visual: { type: 'ruler-error', mode: 'nonzero', minVal: 0, maxVal: 12, startVal: startVal, endVal: endVal, objShape: 'bar', objColor: '#38BDF8', objStroke: '#0284C7', objLabel: '지우개' },
          inputType: 'choice',
          choices: choices,
          answer: len + ' cm',
          answerDisplay: len + ' cm',
          hints: [
            '지우개의 왼쪽 끝이 눈금 0이 아니라 눈금 ' + startVal + '에 있어요!',
            '끝 눈금에서 시작 눈금을 빼야 해요: ' + endVal + ' − ' + startVal,
            endVal + ' − ' + startVal + ' = ' + len + ' cm예요!'
          ],
          explanation: '눈금 ' + startVal + '에서 시작해 ' + endVal + '에서 끝나므로 바른 길이는 ' + endVal + ' − ' + startVal + ' = ' + len + ' cm입니다.',
          parentTip: '익힘 61쪽 5번처럼 0이 아닌 눈금에서 시작했는데 끝 눈금 숫자만 읽어 틀리는 오개념을 교정해 주세요.'
        };
      }
    }
  ]);
})(window);
