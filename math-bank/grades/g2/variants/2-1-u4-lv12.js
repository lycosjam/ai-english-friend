/* =========================================================
   grades/g2/variants/2-1-u4-lv12.js · 2학년 1학기 4단원 [길이 재기 (cm)] 변형·오개념·PDF전용 Lv.1~2 (11종)
   - 공용 8종 + PDF전용(paperOnly) 3종 (선 잇기 · 자 작도 · 점판 길 그리기)
   - 본문(bank-2-1-u4.js)과 중복되는 가짜 변형 제거, 전 문항 family 동기화
   - 선행 금지: m(미터), mm, km, 소수 표기, 곱셈·나눗셈 기호 절대 금지
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  const H = MathBank.helpers;
  const ko = MathBank.ko;

  MathBank.helpers.registerVariants('2-1-u4', [
    /* ==================== Lv.1 변형·오개념·PDF전용 (4종) ==================== */
    {
      id: 'u21_4_v1_estimate_cm',
      lessonIds: ['2-1-u4-l6'],
      level: 1,
      family: 'f_estimate_sense',
      patternType: 'repr-switch',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const items = [
          { name: '새 지우개의 긴 쪽 길이', ans: '약 5 cm', wrong: ['약 50 cm', '약 1 cm', '약 90 cm'] },
          { name: '새 연필 한 자루의 길이', ans: '약 18 cm', wrong: ['약 3 cm', '약 80 cm', '약 1 cm'] },
          { name: '100원 동전의 너비', ans: '약 2 cm', wrong: ['약 20 cm', '약 50 cm', '약 80 cm'] },
          { name: '수학 교과서의 세로 길이', ans: '약 28 cm', wrong: ['약 4 cm', '약 95 cm', '약 1 cm'] },
          { name: '칫솔 한 개의 길이', ans: '약 16 cm', wrong: ['약 2 cm', '약 75 cm', '약 1 cm'] },
          { name: '딱풀 하나의 길이', ans: '약 10 cm', wrong: ['약 1 cm', '약 60 cm', '약 95 cm'] }
        ];
        const it = rng.pick(items);
        return {
          fp: 'u21_4_v1_est_' + it.name.slice(0, 6),
          lessonId: (ctx && ctx.lessonId) || '2-1-u4-l6',
          prompt: '<b>' + it.name + '</b>' + ko.j(it.name, '으로/로') + ' 가장 알맞게 어림한 것을 고르세요.',
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, it.ans, it.wrong),
          answer: it.ans,
          answerDisplay: it.ans,
          hints: [
            '손톱 폭은 약 1 cm, 지우개는 약 5 cm, 딱풀은 약 10 cm예요.',
            ko.w(it.name, '은/는') + ' ' + it.ans + ' 정도가 가장 알맞아요.'
          ],
          explanation: ko.w(it.name, '은/는') + ' ' + it.ans + ' 정도가 가장 알맞습니다.',
          parentTip: '1 cm(손톱 폭), 5 cm(지우개), 10 cm(딱풀)를 기준 삼아 일상 물건의 길이를 어림해 보세요.'
        };
      }
    },
    {
      id: 'u21_4_v1_misc_edge_zero',
      lessonIds: ['2-1-u4-l4'],
      level: 1,
      family: 'f_ruler_error',
      misconception: true,
      misconceptionCode: 'RULER_EDGE_ZERO',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const endVal = rng.int(5, 9);
        const ans = '눈금 0이 아닌 자 끝에 맞춤';
        return {
          fp: 'u21_4_v1_ez_' + endVal,
          lessonId: (ctx && ctx.lessonId) || '2-1-u4-l4',
          prompt: H.withJosa(name, '이/가') + ' 그림처럼 연필의 길이를 재고 <b>' + endVal + ' cm</b>라고 했습니다. 잘못 잰 까닭은 무엇인가요?',
          visual: { type: 'ruler-error', mode: 'edge-zero', minVal: 0, maxVal: 11, startVal: 0, endVal: endVal, objShape: 'pencil', objLabel: '연필' },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, ans, [
            '오른쪽 끝 눈금을 잘못 읽음',
            '연필을 비스듬히 놓음',
            '눈금 1에서 시작해서 잼'
          ]),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '연필의 왼쪽 끝이 눈금 0이 아니라 자의 맨 왼쪽 끝에 맞춰져 있어요.',
            '길이를 잴 때는 자의 끝이 아니라 눈금 0에 맞추어야 해요.'
          ],
          explanation: '눈금 0이 아니라 자의 맨 왼쪽 끝에 맞추어 재면 바르게 잴 수 없습니다.',
          parentTip: '교과서 107쪽 3번처럼 자의 맨 끝과 눈금 0 사이의 여백을 놓치는 대표 오개념을 짚어 주세요.'
        };
      }
    },
    {
      id: 'u21_4_v1_misc_tilted_ruler',
      lessonIds: ['2-1-u4-l4'],
      level: 1,
      family: 'f_ruler_error',
      misconception: true,
      misconceptionCode: 'RULER_TILTED_ERROR',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const endVal = rng.int(5, 9);
        const ans = '물건을 자와 비스듬히 놓음';
        return {
          fp: 'u21_4_v1_tr_' + endVal,
          lessonId: (ctx && ctx.lessonId) || '2-1-u4-l4',
          prompt: H.withJosa(name, '이/가') + ' 그림처럼 자를 대고 연필의 길이를 쟀습니다. 바르게 재지 못한 까닭은 무엇인가요?',
          visual: { type: 'ruler-error', mode: 'tilted', minVal: 0, maxVal: 11, startVal: 0, endVal: endVal, objShape: 'pencil', objLabel: '연필' },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, ans, [
            '눈금 0이 아닌 자 끝에 맞춤',
            '눈금 1에서 시작해서 잼',
            '자가 연필보다 너무 짧음'
          ]),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '연필이 자의 눈금선과 나란하게 놓여 있는지 살펴보세요.',
            '연필이 위로 비스듬히 기울어져 있어서 정확히 잴 수 없어요.'
          ],
          explanation: '길이를 잴 때는 물건을 자와 나란하게 똑바로 맞대어 놓아야 합니다.',
          parentTip: '물건을 자와 나란히 똑바로 대지 않으면 실제 길이와 다르게 측정됨을 확인해 주세요.'
        };
      }
    },
    {
      id: 'u21_4_p1_match_estimate',
      lessonIds: ['2-1-u4-l6'],
      level: 1,
      family: 'f_estimate_sense',
      paperOnly: true,
      patternType: 'repr-switch',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const pool = [
          { left: '엄지손톱 폭', right: '약 1 cm' },
          { left: '100원 동전', right: '약 2 cm' },
          { left: '새 지우개', right: '약 5 cm' },
          { left: '딱풀 통', right: '약 10 cm' },
          { left: '새 연필', right: '약 18 cm' },
          { left: '수학책 세로', right: '약 28 cm' }
        ];
        const picked = rng.shuffle(pool.slice()).slice(0, 4);
        const leftList = picked.map(function (p) { return p.left; });
        let rightList = rng.shuffle(picked.map(function (p) { return p.right; }));
        // 모든 쌍이 같은 행에 오지 않도록 1회 섞기 보정
        if (picked.every(function (p, idx) { return rightList[idx] === p.right; })) {
          rightList = rightList.slice(1).concat([rightList[0]]);
        }
        const pairText = picked.map(function (p) { return p.left + '-' + p.right; }).join(', ');
        return {
          fp: 'u21_4_p1_me_' + leftList.join('_'),
          lessonId: (ctx && ctx.lessonId) || '2-1-u4-l6',
          paperOnly: true,
          sourceTag: '익힘 원형 · PDF 선 잇기',
          prompt: '물건의 실제 길이에 가장 가까운 어림값을 찾아 <b>선으로 이어 보세요</b>.',
          inputType: 'paper-match',
          matchLeft: leftList,
          matchRight: rightList,
          matchGuide: '※ 왼쪽 물건과 오른쪽 어림 길이를 연필로 이어 보세요.',
          answer: pairText,
          answerDisplay: pairText,
          hints: [
            '가장 짧은 물건과 가장 긴 물건부터 먼저 이어 보세요.',
            '지우개 약 5 cm, 딱풀 약 10 cm, 연필 약 18 cm를 기준으로 비교해요.'
          ],
          explanation: pairText + '로 연결하면 바릅니다.',
          scoringCriteria: '4쌍을 모두 알맞게 선으로 이었으면 정답',
          parentTip: '익힘 65쪽 4번 원형입니다. 아이가 선을 이은 뒤 왜 그렇게 생각했는지 말로 확인해 보세요.'
        };
      }
    },

    /* ==================== Lv.2 변형·오개념·PDF전용 (7종) ==================== */
    {
      id: 'u21_4_v2_staggered_bars_compare',
      lessonIds: ['2-1-u4-l1'],
      level: 2,
      family: 'f_visual_compare',
      misconception: true,
      misconceptionCode: 'DIRECT_COMPARE_MISALIGN',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        // 오른쪽 끝이 더 튀어나온 짧은 막대(함정) vs 실제 가장 긴 막대
        const presets = [
          {
            bars: [
              { label: '가', start: 0, length: 6 },
              { label: '나', start: 3, length: 5 },
              { label: '다', start: 1, length: 4 }
            ]
          },
          {
            bars: [
              { label: '가', start: 3, length: 5 },
              { label: '나', start: 0, length: 7 },
              { label: '다', start: 4, length: 4 }
            ]
          },
          {
            bars: [
              { label: '가', start: 2, length: 4 },
              { label: '나', start: 4, length: 5 },
              { label: '다', start: 0, length: 6 }
            ]
          }
        ];
        const sc = rng.pick(presets);
        const askLongest = rng.bool();
        const sorted = sc.bars.slice().sort(function (a, b) { return askLongest ? (b.length - a.length) : (a.length - b.length); });
        const ans = sorted[0].label;
        return {
          fp: 'u21_4_v2_stag_' + sc.bars.map(function (b) { return b.start + '-' + b.length; }).join('_') + '_' + (askLongest ? 'l' : 's'),
          lessonId: (ctx && ctx.lessonId) || '2-1-u4-l1',
          prompt: '세 막대 <b>가, 나, 다</b>의 왼쪽 끝이 어긋나게 놓여 있습니다. 칸 수를 비교하여 실제로 가장 <b>' + (askLongest ? '긴' : '짧은') + '</b> 막대를 고르세요.',
          visual: {
            type: 'string-compare',
            mode: 'staggered-bars',
            maxGrid: 10,
            showGrid: true,
            bars: sc.bars,
            caption: '점선 1칸의 길이는 모두 같습니다.'
          },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, ans, ['가', '나', '다', '모두 같다']),
          answer: ans,
          answerDisplay: ans + ' (' + sorted[0].length + '칸)',
          hints: [
            '오른쪽 끝 위치만 보지 말고 각 막대가 점선 몇 칸인지 세어 보세요.',
            sc.bars.map(function (b) { return b.label + ' ' + b.length + '칸'; }).join(', ') + '이므로 정답은 ' + ans + '예요.'
          ],
          explanation: sc.bars.map(function (b) { return b.label + '(' + b.length + '칸)'; }).join(', ') + '이므로 실제로 가장 ' + (askLongest ? '긴' : '짧은') + ' 막대는 ' + ans + '입니다.',
          parentTip: '왼쪽 끝이 맞지 않을 때 오른쪽 끝만 보고 착각하는 오개념을 점선 칸 세기로 교정합니다.'
        };
      }
    },
    {
      id: 'u21_4_v2_scale_benchmark_est',
      lessonIds: ['2-1-u4-l6'],
      level: 2,
      family: 'f_visual_estimate',
      patternType: 'repr-switch',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const sets = [
          { partName: '지우개', partCm: 5, ratio: 3, target: '필통' },
          { partName: '지우개', partCm: 5, ratio: 4, target: '책받침' },
          { partName: '클립', partCm: 3, ratio: 4, target: '풀통' },
          { partName: '클립', partCm: 3, ratio: 5, target: '색연필' },
          { partName: '딱풀', partCm: 10, ratio: 3, target: '스케치북' }
        ];
        const s = rng.pick(sets);
        const total = s.partCm * s.ratio;
        const ans = '약 ' + total + ' cm';
        const wrongs = [
          '약 ' + (total - s.partCm) + ' cm',
          '약 ' + (total + s.partCm) + ' cm',
          '약 ' + (total + s.partCm * 2) + ' cm'
        ];
        return {
          fp: 'u21_4_v2_scest_' + s.partCm + '_' + s.ratio,
          lessonId: (ctx && ctx.lessonId) || '2-1-u4-l6',
          prompt: '<b>' + s.partName + '</b> 1개의 길이가 <b>약 ' + s.partCm + ' cm</b>입니다. 그림을 보고 <b>' + s.target + '</b>의 전체 길이는 약 몇 cm인지 어림해 보세요.',
          visual: {
            type: 'path-distance',
            mode: 'scale',
            ratio: s.ratio,
            totalLabel: s.target + ' 전체 = 약 ? cm',
            partLabel: s.partName + ' ' + s.partCm + ' cm',
            restLabel: '나머지 부분',
            leftLabel: '시작',
            midLabel: '1번',
            rightLabel: '끝'
          },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, ans, wrongs),
          answer: ans,
          answerDisplay: ans,
          hints: [
            s.partName + '가 전체에 모두 ' + s.ratio + '번 들어가는 길이예요.',
            s.partCm + ' cm를 ' + s.ratio + '번 더하면 ' + Array(s.ratio).fill(s.partCm).join(' + ') + ' = ' + total + ' cm예요.'
          ],
          explanation: s.partName + '(약 ' + s.partCm + ' cm)가 약 ' + s.ratio + '번 들어가므로 ' + Array(s.ratio).fill(s.partCm).join(' + ') + ' = ' + total + ', 즉 ' + ans + '입니다.',
          parentTip: '기준 물건이 전체 길이에 몇 번 들어가는지 눈으로 가늠해 어림하는 교과서 핵심 활동입니다.'
        };
      }
    },
    {
      id: 'u21_4_v2_approx_compare_pair',
      lessonIds: ['2-1-u4-l5'],
      level: 2,
      family: 'f_approx_reason',
      patternType: 'composite-interpret',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const target = rng.int(5, 9);
        const gaIsLonger = rng.bool();
        const askLonger = rng.bool();
        const gaEnd = gaIsLonger ? (target + 0.24) : (target - 0.24);
        const naEnd = gaIsLonger ? (target - 0.24) : (target + 0.24);
        const winner = askLonger ? (gaIsLonger ? '가' : '나') : (gaIsLonger ? '나' : '가');
        const ans = winner + ' 색테이프';
        return {
          fp: 'u21_4_v2_acp_' + target + '_' + (gaIsLonger ? 'g' : 'n') + '_' + (askLonger ? 'l' : 's'),
          lessonId: (ctx && ctx.lessonId) || '2-1-u4-l5',
          prompt: '두 색테이프 가, 나는 모두 <b>약 ' + target + ' cm</b>입니다. 그림을 보고 실제 길이가 더 <b>' + (askLonger ? '긴' : '짧은') + '</b> 것을 고르세요.',
          visual: {
            type: 'ruler-measure',
            layout: 'stacked',
            minVal: 0, maxVal: 12, step: 1,
            objects: [
              { label: '가', startVal: 0, endVal: gaEnd, shape: 'bar', color: '#F472B6', stroke: '#BE185D' },
              { label: '나', startVal: 0, endVal: naEnd, shape: 'bar', color: '#38BDF8', stroke: '#0369A1' }
            ]
          },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, ans, ['가 색테이프', '나 색테이프', '실제 길이가 같다', '알 수 없다']),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '둘 다 눈금 ' + target + '에 가장 가까워 약 ' + target + ' cm로 읽어요.',
            '하지만 눈금 ' + target + '보다 오른쪽으로 조금 더 나온 쪽이 실제 길이가 더 길어요.'
          ],
          explanation: '둘 다 약 ' + target + ' cm이지만 ' + ans + '가 눈금 ' + target + '보다 ' + (askLonger ? '조금 더 길어서' : '조금 더 짧아서') + ' 실제 길이가 더 ' + (askLonger ? '깁니다.' : '짧습니다.'),
          parentTip: '익힘 63쪽 4번처럼 같은 ‘약 ○ cm’라도 실제 길이는 조금 다를 수 있음을 한 자 위에서 확인해 보세요.'
        };
      }
    },
    {
      id: 'u21_4_v2_cm_add_sub',
      lessonIds: ['2-1-u4-l7'],
      level: 2,
      family: 'f_length_word',
      patternType: 'repr-switch',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const isAdd = rng.bool();
        if (isAdd) {
          const a = rng.int(12, 35);
          const b = rng.int(11, 28);
          const ans = a + b;
          return {
            fp: 'u21_4_v2_add_' + a + '_' + b,
            lessonId: (ctx && ctx.lessonId) || '2-1-u4-l7',
            prompt: '<b>' + a + ' cm</b> 색테이프와 <b>' + b + ' cm</b> 색테이프를 겹치지 않게 이어 붙였습니다. 전체 길이는 몇 cm인가요?',
            visual: { type: 'tape-overlap', mode: 'concat', labelA: a + ' cm', labelB: b + ' cm', totalLabel: '전체 = ? cm' },
            inputType: 'keypad',
            answerUnit: 'cm',
            answer: String(ans),
            answerDisplay: ans + ' cm',
            hints: ['겹치지 않게 이어 붙였으므로 두 길이를 더해요.', a + ' + ' + b + ' = ' + ans + ' cm예요.'],
            explanation: a + ' + ' + b + ' = ' + ans + ' cm입니다.',
            parentTip: '같은 cm 단위끼리 더하는 기본 길이 계산입니다.'
          };
        }
        const b = rng.int(12, 26);
        const diff = rng.int(7, 22);
        const a = b + diff;
        return {
          fp: 'u21_4_v2_sub_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '2-1-u4-l7',
          prompt: '주황색 테이프(<b>' + a + ' cm</b>)는 파란색 테이프(<b>' + b + ' cm</b>)보다 몇 cm 더 긴가요?',
          visual: { type: 'tape-overlap', mode: 'diff', labelA: a + ' cm', labelB: b + ' cm', diffLabel: '차 = ? cm' },
          inputType: 'keypad',
          answerUnit: 'cm',
          answer: String(diff),
          answerDisplay: diff + ' cm',
          hints: ['긴 길이에서 짧은 길이를 빼서 차이를 구해요.', a + ' − ' + b + ' = ' + diff + ' cm예요.'],
          explanation: a + ' − ' + b + ' = ' + diff + ' cm 더 깁니다.',
          parentTip: '두 물건의 길이 차이는 뺄셈으로 구함을 그림과 함께 확인해 주세요.'
        };
      }
    },
    {
      id: 'u21_4_p2_draw_ruler_seg',
      lessonIds: ['2-1-u4-l4'],
      level: 2,
      family: 'f_ruler_endpoint',
      paperOnly: true,
      patternType: 'repr-switch',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const isColorBar = rng.bool();
        const start = isColorBar ? rng.pick([0, 1, 2]) : rng.pick([0, 2, 3]);
        const len = rng.int(4, Math.min(8, 11 - start));
        const end = start + len;
        return {
          fp: 'u21_4_p2_drs_' + (isColorBar ? 'c' : 'l') + '_' + start + '_' + len,
          lessonId: (ctx && ctx.lessonId) || '2-1-u4-l4',
          paperOnly: true,
          sourceTag: '교과서 원형 · PDF 작도',
          prompt: isColorBar
            ? '눈금 <b>' + start + '</b>에서 시작하여 길이가 <b>' + len + ' cm</b>인 색연필이 되도록 빈 막대를 색칠하고, 끝 눈금을 써 보세요.'
            : '자의 눈금 <b>' + start + '</b>의 시작점에서부터 길이가 <b>' + len + ' cm</b>인 곧은 선을 긋고, 끝점에 ○표 하세요.',
          visual: {
            type: 'ruler-error',
            mode: 'draw-guide',
            guideStyle: isColorBar ? 'color-bar' : 'line-dot',
            minVal: 0,
            maxVal: 12,
            startVal: start,
            caption: '시작 눈금: ' + start + ' / 목표 길이: ' + len + ' cm'
          },
          inputType: 'paper-draw',
          needsAnswerBox: isColorBar,
          answerUnit: isColorBar ? '' : '',
          drawGuide: isColorBar ? '※ 눈금 ' + start + '부터 알맞은 눈금까지 색칠한 뒤 끝 눈금을 적으세요.' : '※ 위 점선 위에 ' + len + ' cm만큼 선을 긋고 끝 눈금에 ○표 하세요.',
          answer: '눈금 ' + start + ' → 눈금 ' + end,
          answerDisplay: '눈금 ' + start + '부터 눈금 ' + end + '까지 (' + len + ' cm)',
          hints: [
            '시작 눈금 ' + start + '에서 오른쪽으로 ' + len + '칸 세어 가세요.',
            start + ' + ' + len + ' = ' + end + '이므로 눈금 ' + end + '까지 그리면 돼요.'
          ],
          explanation: '눈금 ' + start + '에서 시작해 ' + len + ' cm만큼 가면 끝 눈금은 ' + start + ' + ' + len + ' = ' + end + '입니다.',
          scoringCriteria: '눈금 ' + start + '부터 눈금 ' + end + '까지 정확히 ' + (isColorBar ? '색칠' : '선을 긋고 끝점 표시') + '했으면 정답',
          parentTip: '교과서 105쪽 1번·익힘 61쪽 4번 원형입니다. 눈금 0이 아닌 시작점에서 칸을 세어 긋는 연습까지 확장했습니다.'
        };
      }
    },
    {
      id: 'u21_4_p2_draw_grid_path',
      lessonIds: ['2-1-u4-l3'],
      level: 2,
      family: 'f_grid_path',
      paperOnly: true,
      patternType: 'repr-switch',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const target = rng.pick([6, 7, 8, 9]);
        const startY = rng.pick([1, 2, 3]);
        return {
          fp: 'u21_4_p2_dgp_' + target + '_' + startY,
          lessonId: (ctx && ctx.lessonId) || '2-1-u4-l3',
          paperOnly: true,
          sourceTag: '익힘 확장 · PDF 점판 그리기',
          prompt: '한 칸이 <b>1 cm</b>인 점판에서 <b>출발</b>점부터 점과 점을 이어 <b>한 번 이상 꺾인 ' + target + ' cm 길</b>을 직접 그려 보세요.',
          visual: {
            type: 'geoboard-dots',
            cols: 6,
            rows: 5,
            points: [{ pos: [0, startY], label: '출발', color: '#16A34A' }],
            caption: '한 칸의 길이 = 1 cm (가로·세로 선만 사용)'
          },
          inputType: 'paper-draw',
          drawGuide: '※ 출발점에서 가로·세로로 한 번 이상 꺾어 총 ' + target + '칸을 이어 보세요.',
          answer: '총 ' + target + '칸 꺾인 길',
          answerDisplay: '예시 답안: 한 번 이상 꺾이고 총 ' + target + '칸(' + target + ' cm)인 길',
          hints: [
            '가로와 세로로 선을 그어 지나간 칸 수가 모두 ' + target + '칸이 되게 하세요.',
            '예를 들어 오른쪽으로 3칸, 아래로 ' + (target - 3) + '칸처럼 나누어 그릴 수 있어요.'
          ],
          explanation: '가로·세로 점선을 따라 한 번 이상 꺾으면서 지나간 칸의 합이 ' + target + '칸이면 모두 정답입니다.',
          scoringCriteria: '① 출발점에서 시작 ② 대각선 없이 가로·세로만 사용 ③ 1회 이상 꺾임 ④ 총 ' + target + '칸이면 모두 정답',
          parentTip: '정답이 여러 가지로 열려 있는 작도 활동입니다. 아이가 그린 길의 칸 수를 소리 내어 함께 세어 검산해 주세요.'
        };
      }
    }
    ,
    {
      id: 'u21_4_v2_misc_absurd_estimate',
      lessonIds: ['2-1-u4-l6'],
      level: 2,
      family: 'f_estimate_sense',
      misconception: true,
      misconceptionCode: 'ABSURD_CM_ESTIMATE',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const sets = [
          {
            fp: 's1',
            wrong: '새 지우개의 길이: 약 50 cm',
            rights: ['엄지손톱의 너비: 약 1 cm', '딱풀의 길이: 약 10 cm', '새 연필의 길이: 약 18 cm'],
            fix: '새 지우개는 약 5 cm 정도예요.'
          },
          {
            fp: 's2',
            wrong: '수학책 세로 길이: 약 3 cm',
            rights: ['100원 동전의 너비: 약 2 cm', '지우개의 긴 쪽: 약 5 cm', '칫솔의 길이: 약 16 cm'],
            fix: '수학책 세로는 약 28 cm 정도예요.'
          },
          {
            fp: 's3',
            wrong: '엄지손톱의 너비: 약 15 cm',
            rights: ['새 지우개의 길이: 약 5 cm', '딱풀의 길이: 약 10 cm', '젓가락의 길이: 약 20 cm'],
            fix: '엄지손톱의 너비는 약 1 cm 정도예요.'
          },
          {
            fp: 's4',
            wrong: '리모컨의 길이: 약 2 cm',
            rights: ['클립의 길이: 약 3 cm', '딱풀의 길이: 약 10 cm', '새 연필의 길이: 약 18 cm'],
            fix: '리모컨의 길이는 약 18~20 cm 정도예요.'
          }
        ];
        const sc = rng.pick(sets);
        return {
          fp: 'u21_4_v2_mae_' + sc.fp,
          lessonId: (ctx && ctx.lessonId) || '2-1-u4-l6',
          prompt: '우리 주변 물건의 길이를 어림했습니다. 실제 길이와 비교해 <b>터무니없이 잘못 어림한 것</b>을 고르세요.',
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, sc.wrong, sc.rights),
          answer: sc.wrong,
          answerDisplay: sc.wrong,
          hints: [
            '손톱 폭 약 1 cm, 지우개 약 5 cm, 딱풀 약 10 cm, 연필 약 18 cm를 떠올려 보세요.',
            sc.fix
          ],
          explanation: sc.fix + ' 따라서 ‘' + sc.wrong + '’은 실제 길이와 크게 다릅니다.',
          parentTip: '익힘 65쪽 4번처럼 터무니없는 어림값을 걸러 내며 1·5·10·20 cm 양감을 다져 주세요.'
        };
      }
    }
  ]);
})(window);
