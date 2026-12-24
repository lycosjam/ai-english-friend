/* =========================================================
   grades/g2/variants/2-1-u4-lv34.js · 2학년 1학기 4단원 [길이 재기 (cm)] 변형·오개념·PDF전용 Lv.3~4 (15종)
   - 공용 13종(Lv.3 7 + Lv.4 6) + PDF전용(paperOnly) 2종(Lv.3 서술형 2종)
   - 인과형 오개념 추론(빈틈·겹침 증감, 자 여백·기울임 대소 방향, 먼 눈금 오독, 어림 오차 비교) + 차시별 심화 보강
   - 선행 금지: m(미터), mm, km, 소수 표기, 곱셈·나눗셈 기호, '둘레'·'반비례'·'추이성' 절대 금지
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  const H = MathBank.helpers;
  const ko = MathBank.ko;

  MathBank.helpers.registerVariants('2-1-u4', [
    /* ==================== Lv.3 응용변형·오개념·PDF전용 (9종) ==================== */
    {
      id: 'u21_4_v3_staggered_diff_grid',
      lessonIds: ['2-1-u4-l1'],
      level: 3,
      family: 'f_visual_compare',
      patternType: 'composite-interpret',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const presets = [
          { bars: [{ label: '가', start: 0, length: 7 }, { label: '나', start: 4, length: 5 }, { label: '다', start: 2, length: 3 }], diff: 4, longLb: '가', shortLb: '다', maxL: 7, minL: 3 },
          { bars: [{ label: '가', start: 3, length: 4 }, { label: '나', start: 0, length: 8 }, { label: '다', start: 5, length: 3 }], diff: 5, longLb: '나', shortLb: '다', maxL: 8, minL: 3 },
          { bars: [{ label: '가', start: 4, length: 3 }, { label: '나', start: 1, length: 6 }, { label: '다', start: 2, length: 8 }], diff: 5, longLb: '다', shortLb: '가', maxL: 8, minL: 3 }
        ];
        const sc = rng.pick(presets);
        return {
          fp: 'u21_4_v3_sdg_' + sc.longLb + '_' + sc.shortLb + '_' + sc.diff,
          lessonId: (ctx && ctx.lessonId) || '2-1-u4-l1',
          sourceTag: '응용 · 어긋난 막대 칸 수 차이',
          prompt: '세 막대 <b>가, 나, 다</b>의 왼쪽 끝이 어긋나게 놓여 있습니다. <b>가장 긴 막대</b>는 <b>가장 짧은 막대</b>보다 점선 몇 칸 더 긴가요?',
          visual: {
            type: 'string-compare',
            mode: 'staggered-bars',
            maxGrid: 10,
            showGrid: true,
            bars: sc.bars,
            caption: '점선 1칸의 길이는 모두 같습니다.'
          },
          inputType: 'keypad',
          answerUnit: '칸',
          answer: String(sc.diff),
          answerDisplay: sc.diff + '칸 (' + sc.longLb + ' ' + sc.maxL + '칸 − ' + sc.shortLb + ' ' + sc.minL + '칸)',
          hints: [
            '각 막대의 칸 수를 세어 보세요: ' + sc.bars.map(function (b) { return b.label + ' ' + b.length + '칸'; }).join(', '),
            '가장 긴 ' + sc.maxL + '칸에서 가장 짧은 ' + sc.minL + '칸을 빼면 ' + sc.diff + '칸이에요.'
          ],
          explanation: '가장 긴 막대 ' + sc.longLb + '(' + sc.maxL + '칸) − 가장 짧은 막대 ' + sc.shortLb + '(' + sc.minL + '칸) = ' + sc.diff + '칸 더 깁니다.',
          parentTip: '표준 단위 없이 점선 칸 수 비교만으로 가장 긴 막대와 가장 짧은 막대의 차이를 구하는 1차시 응용입니다.'
        };
      }
    },
    {
      id: 'u21_4_v3_misc_gap_direction',
      lessonIds: ['2-1-u4-l2'],
      level: 3,
      family: 'f_unit_error_dir',
      misconception: true,
      misconceptionCode: 'UNIT_GAP_OVERLAP_DIR',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const isGap = rng.bool();
        const cnt = rng.int(4, 6);
        const unitName = rng.pick(['클립', '지우개']);
        const objLabel = rng.pick(['색연필', '필통', '크레파스']);
        const ans = isGap ? (cnt + '개보다 많아진다') : (cnt + '개보다 적어진다');
        const opp = isGap ? (cnt + '개보다 적어진다') : (cnt + '개보다 많아진다');
        return {
          fp: 'u21_4_v3_mgd_' + (isGap ? 'gap' : 'ov') + '_' + cnt + '_' + unitName,
          lessonId: (ctx && ctx.lessonId) || '2-1-u4-l2',
          prompt: '그림처럼 ' + ko.w(unitName, '을/를') + ' ' + (isGap ? '<b>사이에 빈틈을 두고</b>' : '<b>서로 겹쳐서</b>') + ' 놓았더니 <b>' + cnt + '개</b>였습니다. 빈틈이나 겹침 없이 바르게 다시 재면 개수는 어떻게 될까요?',
          visual: {
            type: 'clip-measure',
            mode: isGap ? 'gap' : 'overlap',
            count: cnt,
            unitName: unitName,
            objLabel: objLabel,
            caption: (isGap ? '빈틈을 두고 ' : '겹쳐서 ') + '놓은 ' + unitName + ': ' + cnt + '개'
          },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, ans, [opp, '그대로 ' + cnt + '개이다', '알 수 없다']),
          answer: ans,
          answerDisplay: ans,
          hints: [
            isGap
              ? '빈틈을 없애고 바짝 붙이면 남는 공간에 ' + ko.w(unitName, '이/가') + ' 더 들어가요.'
              : '겹친 부분을 펼치면 ' + cnt + '개만 놓아도 물건 길이를 넘어가므로 개수가 줄어요.',
            '따라서 바르게 재면 ' + ans + '!'
          ],
          explanation: isGap
            ? ('빈틈을 메워 바르게 놓으면 더 많은 ' + ko.w(unitName, '이/가') + ' 들어가므로 ' + ans + '.')
            : ('겹친 부분을 펼쳐 바르게 놓으면 더 적은 개수로 다 잴 수 있으므로 ' + ans + '.'),
          parentTip: '빈틈이 있으면 실제보다 적게, 겹치면 실제보다 많게 측정된다는 인과형 오개념 추론입니다.'
        };
      }
    },
    {
      id: 'u21_4_v3_misc_edge_direction',
      lessonIds: ['2-1-u4-l4'],
      level: 3,
      family: 'f_ruler_error_dir',
      misconception: true,
      misconceptionCode: 'RULER_ERROR_DIRECTION',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const isEdge = rng.bool();
        const endVal = rng.int(5, 9);
        const ans = endVal + ' cm보다 길다';
        return {
          fp: 'u21_4_v3_med_' + (isEdge ? 'ez' : 'tl') + '_' + endVal,
          lessonId: (ctx && ctx.lessonId) || '2-1-u4-l4',
          prompt: H.withJosa(name, '이/가') + ' 그림처럼 ' + (isEdge ? '자의 맨 끝에 맞추어' : '연필을 비스듬히 놓고') + ' 끝 눈금 <b>' + endVal + '</b>' + ko.j(endVal, '을/를') + ' 읽었습니다. 연필의 <b>실제 길이</b>는 ' + endVal + ' cm와 비교해 어떠한가요?',
          visual: {
            type: 'ruler-error',
            mode: isEdge ? 'edge-zero' : 'tilted',
            minVal: 0,
            maxVal: 11,
            startVal: 0,
            endVal: endVal,
            objShape: 'pencil',
            objLabel: '연필'
          },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, ans, [
            endVal + ' cm보다 짧다',
            '딱 ' + endVal + ' cm이다',
            '비교할 수 없다'
          ]),
          answer: ans,
          answerDisplay: ans,
          hints: [
            isEdge
              ? '눈금 0의 왼쪽 여백만큼 연필이 더 왼쪽에서 시작했어요.'
              : '비스듬히 기울인 연필을 자와 나란하게 내리면 오른쪽 끝이 눈금 ' + endVal + '보다 더 오른쪽으로 나가요.',
            '따라서 실제 길이는 ' + ans + '!'
          ],
          explanation: isEdge
            ? ('눈금 0보다 왼쪽 여백에서 시작했으므로 실제 연필 길이는 ' + endVal + ' cm보다 더 깁니다.')
            : ('기울어진 연필을 자와 나란히 똑바로 놓으면 눈금 ' + ko.w(endVal, '을/를') + ' 넘어가므로 실제 길이는 ' + endVal + ' cm보다 더 깁니다.'),
          parentTip: '단순히 “잘못 쟀다”를 넘어 측정값이 실제보다 크거나 작아지는 방향까지 추론하게 해 주세요.'
        };
      }
    },
    {
      id: 'u21_4_v3_make_cm_sticks',
      lessonIds: ['2-1-u4-l3', '2-1-u4-l7'],
      level: 3,
      family: 'f_stick_combo',
      patternType: 'condition-filter',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const target = rng.pick([7, 8, 9]);
        const askImpossible = rng.bool();
        const bank = {
          7: {
            valid: ['3cm 2, 1cm 1', '3cm 1, 2cm 2', '2cm 3, 1cm 1', '2cm 2, 1cm 3'],
            invalid: ['3cm 2, 2cm 1', '2cm 3, 3cm 1', '3cm 1, 2cm 1', '2cm 2, 1cm 2']
          },
          8: {
            valid: ['3cm 2, 2cm 1', '3cm 2, 1cm 2', '2cm 3, 1cm 2', '2cm 4개'],
            invalid: ['3cm 2, 1cm 1', '3cm 3개', '2cm 3, 1cm 1', '3cm 1, 2cm 2']
          },
          9: {
            valid: ['3cm 3개', '3cm 1, 2cm 3', '2cm 4, 1cm 1', '3cm 2, 1cm 3'],
            invalid: ['3cm 2, 2cm 1', '3cm 2, 1cm 2', '2cm 3, 1cm 2', '3cm 1, 2cm 2']
          }
        }[target];
        let ans, choices, promptText;
        if (askImpossible) {
          ans = rng.pick(bank.invalid);
          choices = rng.shuffle([ans].concat(rng.shuffle(bank.valid.slice()).slice(0, 3)));
          promptText = '1 cm, 2 cm, 3 cm 막대를 이어 붙여 <b>' + target + ' cm</b>를 만들려고 합니다. <b>만들 수 없는</b> 조합을 고르세요.';
        } else {
          ans = rng.pick(bank.valid);
          choices = rng.shuffle([ans].concat(rng.shuffle(bank.invalid.slice()).slice(0, 3)));
          promptText = '1 cm, 2 cm, 3 cm 막대를 이어 붙여 <b>' + target + ' cm</b>를 만들려고 합니다. <b>알맞은</b> 조합을 고르세요.';
        }
        return {
          fp: 'u21_4_v3_stk_' + target + '_' + (askImpossible ? 'no' : 'ok') + '_' + ans.slice(0, 6),
          lessonId: (ctx && ctx.lessonId) || '2-1-u4-l3',
          prompt: promptText,
          visual: {
            type: 'clue-box',
            title: '막대 길이 조합',
            clues: [
              '막대 종류: <b>1 cm, 2 cm, 3 cm</b> (보기 숫자는 개수)',
              '목표 길이: <b>' + target + ' cm</b>'
            ]
          },
          inputType: 'choice',
          choices: choices,
          answer: ans,
          answerDisplay: ans,
          hints: [
            '각 보기의 막대 길이를 덧셈으로 차례로 더해 보세요.',
            askImpossible
              ? ('합이 ' + target + ' cm가 되지 않는 보기가 정답이에요.')
              : ('합이 딱 ' + target + ' cm가 되는 보기가 정답이에요.')
          ],
          explanation: askImpossible
            ? ('‘' + ans + '’ 조합은 모두 더했을 때 ' + target + ' cm가 되지 않습니다.')
            : ('‘' + ans + '’ 조합을 모두 더하면 ' + target + ' cm가 됩니다.'),
          parentTip: '익힘 59쪽 5번처럼 여러 막대의 길이를 덧셈으로 합쳐 목표 길이를 만드는 연습입니다.'
        };
      }
    },
    {
      id: 'u21_4_v3_misc_approx_far_tick',
      lessonIds: ['2-1-u4-l5'],
      level: 3,
      family: 'f_approx_error',
      misconception: true,
      misconceptionCode: 'APPROX_FAR_TICK_ERR',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const base = rng.int(4, 9);
        const nearHigh = rng.bool();
        const endPos = nearHigh ? (base + 0.80) : (base + 0.20);
        const rightCm = nearHigh ? (base + 1) : base;
        const wrongCm = nearHigh ? base : (base + 1);
        const ans = '가까운 ' + rightCm + ' 대신 먼 ' + ko.w(wrongCm, '을/를') + ' 읽음';
        return {
          fp: 'u21_4_v3_maft_' + base + '_' + (nearHigh ? 'h' : 'l'),
          lessonId: (ctx && ctx.lessonId) || '2-1-u4-l5',
          prompt: H.withJosa(name, '이/가') + ' 그림을 보고 나뭇가지의 길이를 <b>“약 ' + wrongCm + ' cm”</b>라고 잘못 말했습니다. 틀린 까닭으로 알맞은 것은?',
          visual: {
            type: 'ruler-measure',
            minVal: 0, maxVal: 12, step: 1,
            startVal: 0, endVal: endPos,
            objShape: 'bar', objColor: '#10B981', objStroke: '#047857', objLabel: '나뭇가지'
          },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, ans, [
            '눈금 0에 맞추지 않고 재었음',
            '나뭇가지를 비스듬히 놓았음',
            '‘약’을 붙이지 않고 읽었음'
          ]),
          answer: ans,
          answerDisplay: ans + ' (바른 길이: 약 ' + rightCm + ' cm)',
          hints: [
            '나뭇가지의 왼쪽 끝은 눈금 0에 바르게 맞춰져 있어요.',
            '오른쪽 끝이 눈금 ' + ko.w(base, '과/와') + ' ' + (base + 1) + ' 중 어디에 더 가까운지 살펴보세요.'
          ],
          explanation: '오른쪽 끝이 눈금 ' + rightCm + '에 더 가까우므로 약 ' + rightCm + ' cm라고 읽어야 하는데, 더 먼 눈금 ' + ko.w(wrongCm, '을/를') + ' 읽어 틀렸습니다.',
          parentTip: '눈금 0 맞추기와 가까운 눈금 읽기를 구별해 잘못된 까닭을 정확히 진단하는 5차시 오개념 문항입니다.'
        };
      }
    },
    {
      id: 'u21_4_v3_misc_estimate_diff_why',
      lessonIds: ['2-1-u4-l6'],
      level: 3,
      family: 'f_estimate_diff',
      misconception: true,
      misconceptionCode: 'ESTIMATE_LESS_IS_WORSE_ERR',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const names = H.pickNames(rng, 2);
        const target = rng.pick([15, 18, 20]);
        const better = target - 1;
        const worse = target + 3;
        const ans = names[0] + ' · 실제보다 작아도 차이(1 cm)가 더 작음';
        return {
          fp: 'u21_4_v3_medw_' + target,
          lessonId: (ctx && ctx.lessonId) || '2-1-u4-l6',
          sourceTag: '★개념 특화 · 어림 오차 비교 오개념',
          prompt: '실제 길이가 <b>' + target + ' cm</b>인 연필을 ' + H.withJosa(names[0], '은/는') + ' <b>' + better + ' cm</b>, ' + H.withJosa(names[1], '은/는') + ' <b>' + worse + ' cm</b>로 어림했습니다. ' + H.withJosa(names[1], '이/가') + ' “내 수가 더 크니 내가 더 가깝게 어림했어”라고 잘못 말했습니다. 바르게 판단한 것은?',
          visual: {
            type: 'info-table',
            headers: ['구분', '실제 길이', names[0], names[1]],
            rows: [['길이', target + ' cm', better + ' cm', worse + ' cm']]
          },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, ans, [
            names[1] + ' · 실제 길이보다 크게 어림해야 더 가까움',
            names[1] + ' · 어림한 숫자가 더 크기 때문',
            '두 친구의 차이가 똑같음'
          ]),
          answer: ans,
          answerDisplay: ans,
          hints: [
            names[0] + '의 차이: ' + target + ' − ' + better + ' = 1 cm, ' + names[1] + '의 차이: ' + worse + ' − ' + target + ' = 3 cm예요!',
            '어림한 값이 실제보다 작아도 실제 길이와의 차이가 작을수록 더 가깝게 어림한 거예요.'
          ],
          explanation: names[0] + '의 차이는 1 cm, ' + names[1] + '의 차이는 3 cm이므로 ' + H.withJosa(names[0], '이/가') + ' 더 가깝게 어림했습니다.',
          parentTip: '실제 길이보다 작게 어림하면 틀리다고 착각하는 오개념을 차이 비교로 바로잡는 6차시 문항입니다.'
        };
      }
    },
    {
      id: 'u21_4_v3_reverse_compare_cm',
      lessonIds: ['2-1-u4-l7'],
      level: 3,
      family: 'f_reverse_compare',
      patternType: 'reverse-word',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const redIsLonger = rng.bool();
        const a = rng.int(16, 28);
        const d = rng.int(5, 9);
        const ans = redIsLonger ? (a - d) : (a + d);
        const trap = redIsLonger ? (a + d) : (a - d);
        const choices = H.buildNumChoices(rng, ans, [trap, ans + 1, ans - 1], { min: 5, max: 45, unit: ' cm' });
        return {
          fp: 'u21_4_v3_rcc_' + (redIsLonger ? 'l' : 's') + '_' + a + '_' + d,
          lessonId: (ctx && ctx.lessonId) || '2-1-u4-l7',
          prompt: '빨간 리본의 길이는 <b>' + a + ' cm</b>입니다. 빨간 리본은 파란 리본보다 <b>' + d + ' cm 더 ' + (redIsLonger ? '깁니다' : '짧습니다') + '</b>. 파란 리본의 길이는 몇 cm인가요?',
          visual: {
            type: 'compare-bar',
            bars: [
              { label: '빨간 리본', value: a, text: a + ' cm' },
              { label: '파란 리본', value: ans, text: '□ cm', blank: true }
            ],
            diff: { fromIdx: 0, toIdx: 1, label: '차이 ' + d + ' cm' }
          },
          inputType: 'choice',
          choices: choices,
          answer: ans + ' cm',
          answerDisplay: ans + ' cm',
          hints: [
            redIsLonger
              ? ('빨간 리본이 더 길므로 파란 리본은 ' + a + ' cm보다 짧아요.')
              : ('빨간 리본이 더 짧으므로 파란 리본은 ' + a + ' cm보다 길어요.'),
            a + (redIsLonger ? ' − ' : ' + ') + d + ' = ' + ans + ' cm예요.'
          ],
          explanation: '파란 리본은 빨간 리본보다 ' + d + ' cm 더 ' + (redIsLonger ? '짧으므로 ' + a + ' − ' : '길므로 ' + a + ' + ') + d + ' = ' + ans + ' cm입니다.',
          parentTip: '“더 길다/짧다”는 말만 보고 덧·뺄셈을 찍지 않도록 누가 더 긴지 비교 띠로 먼저 확인하게 해 주세요.'
        };
      }
    },
    {
      id: 'u21_4_p3_write_ruler_error',
      lessonIds: ['2-1-u4-l4'],
      level: 3,
      family: 'f_ruler_error_dir',
      paperOnly: true,
      misconception: true,
      misconceptionCode: 'RULER_ERROR_EXPLAIN',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const mode = rng.pick(['edge-zero', 'tilted', 'nonzero']);
        if (mode === 'nonzero') {
          const s = rng.int(2, 4);
          const len = rng.int(4, 6);
          const e = s + len;
          return {
            fp: 'u21_4_p3_wre_nz_' + s + '_' + e,
            lessonId: (ctx && ctx.lessonId) || '2-1-u4-l4',
            paperOnly: true,
            sourceTag: '익힘 원형 · PDF 서술형',
            prompt: H.withJosa(name, '이/가') + ' 그림을 보고 “지우개의 길이는 <b>' + e + ' cm</b>야”라고 잘못 말했습니다. 지우개의 바른 길이를 쓰고, 그렇게 구한 까닭을 써 보세요.',
            visual: { type: 'ruler-error', mode: 'nonzero', minVal: 0, maxVal: 12, startVal: s, endVal: e, objShape: 'bar', objColor: '#38BDF8', objStroke: '#0284C7', objLabel: '지우개' },
            inputType: 'paper-write',
            needsAnswerBox: true,
            answerPrefix: '바른 길이:',
            answerUnit: 'cm',
            writeLines: 2,
            writeLabel: '까닭 쓰기',
            answer: len + ' cm',
            answerDisplay: len + ' cm (눈금 ' + s + '부터 ' + e + '까지 1 cm가 ' + len + '번이므로)',
            hints: [
              '눈금 0이 아니라 눈금 ' + s + '에서 시작했어요.',
              '1 cm 칸이 몇 번 들어가는지(' + e + ' − ' + s + ') 써 보세요.'
            ],
            explanation: '눈금 ' + s + '에서 시작해 ' + e + '에서 끝나므로 1 cm가 ' + len + '번(' + e + ' − ' + s + ' = ' + len + ') 들어가 ' + len + ' cm입니다.',
            scoringCriteria: '바른 길이 ' + len + ' cm + “눈금 ' + s + '에서 시작 / 1 cm가 ' + len + '번 / ' + e + '−' + s + '” 중 1개 이상 포함 시 정답',
            parentTip: '익힘 61쪽 5번 의사소통 원형입니다. 아이가 자기 말로 까닭을 설명하는지 확인해 주세요.'
          };
        }
        const endVal = rng.int(6, 9);
        const isEdge = mode === 'edge-zero';
        return {
          fp: 'u21_4_p3_wre_' + mode + '_' + endVal,
          lessonId: (ctx && ctx.lessonId) || '2-1-u4-l4',
          paperOnly: true,
          sourceTag: '교과서 원형 · PDF 서술형',
          prompt: H.withJosa(name, '이/가') + ' 그림처럼 연필의 길이를 재었습니다. <b>잘못 잰 까닭</b>과 <b>바르게 재는 방법</b>을 써 보세요.',
          visual: { type: 'ruler-error', mode: mode, minVal: 0, maxVal: 11, startVal: 0, endVal: endVal, objShape: 'pencil', objLabel: '연필' },
          inputType: 'paper-write',
          writeLines: 2,
          writeLabel: '잘못 잰 까닭과 바른 방법',
          answer: isEdge ? '눈금 0이 아닌 자 끝에 맞춤 → 눈금 0에 맞추어 잰다' : '연필을 비스듬히 놓음 → 자와 나란히 똑바로 놓는다',
          answerDisplay: isEdge ? '예시: 눈금 0이 아닌 자 끝에 맞추었기 때문 → 눈금 0에 맞추어 재야 합니다.' : '예시: 연필을 자와 비스듬히 놓았기 때문 → 자와 나란하게 똑바로 놓고 재야 합니다.',
          hints: [
            isEdge ? '연필의 왼쪽 끝이 눈금 0에 닿아 있는지 보세요.' : '연필이 자의 눈금선과 나란히 놓여 있는지 보세요.',
            '어떻게 고쳐서 재어야 하는지 함께 적어 보세요.'
          ],
          explanation: isEdge
            ? '자의 맨 끝이 아니라 눈금 0에 연필의 한쪽 끝을 맞추어 재어야 합니다.'
            : '연필을 자와 나란하게 똑바로 맞대어 놓고 재어야 합니다.',
          scoringCriteria: isEdge ? '“눈금 0에 맞추지 않음 / 자 끝에 맞춤” 뜻이 들어가면 정답' : '“비스듬히 놓음 / 똑바로(나란히) 놓지 않음” 뜻이 들어가면 정답',
          parentTip: '교과서 107쪽 3번 의사소통 활동의 서술형 원형입니다.'
        };
      }
    },
    {
      id: 'u21_4_p3_write_estimate_why',
      lessonIds: ['2-1-u4-l6'],
      level: 3,
      family: 'f_visual_estimate',
      paperOnly: true,
      patternType: 'repr-switch',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const sets = [
          { partName: '지우개', partCm: 5, ratio: 3, target: '필통' },
          { partName: '지우개', partCm: 5, ratio: 4, target: '공책' },
          { partName: '딱풀', partCm: 10, ratio: 3, target: '스케치북' }
        ];
        const s = rng.pick(sets);
        const total = s.partCm * s.ratio;
        return {
          fp: 'u21_4_p3_wew_' + s.partCm + '_' + s.ratio,
          lessonId: (ctx && ctx.lessonId) || '2-1-u4-l6',
          paperOnly: true,
          sourceTag: '교과서 원형 · PDF 어림 설명',
          prompt: '<b>' + s.partName + '</b>(약 ' + s.partCm + ' cm)와 비교하여 <b>' + s.target + '</b>의 길이를 어림하고, <b>어떻게 어림했는지</b> 써 보세요.',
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
          inputType: 'paper-write',
          needsAnswerBox: true,
          answerPrefix: '어림 길이: 약',
          answerUnit: 'cm',
          writeLines: 2,
          writeLabel: '어림한 방법 설명',
          answer: '약 ' + total + ' cm',
          answerDisplay: '약 ' + total + ' cm (' + s.partName + ' ' + s.partCm + ' cm가 약 ' + s.ratio + '번 들어가므로)',
          hints: [
            s.partName + ' 길이가 전체에 몇 번 들어가는지 세어 보세요.',
            s.partCm + ' cm를 ' + s.ratio + '번 더해 어림한 까닭을 문장으로 적어 보세요.'
          ],
          explanation: s.partName + '(약 ' + s.partCm + ' cm)가 약 ' + s.ratio + '번 들어가므로 ' + Array(s.ratio).fill(s.partCm).join(' + ') + ' = ' + total + ', 즉 약 ' + total + ' cm로 어림할 수 있습니다.',
          scoringCriteria: '어림값 약 ' + total + ' cm(±2 cm 허용) + 기준 물건(' + s.partName + ')이 약 ' + s.ratio + '번 들어간다는 근거 서술 시 정답',
          parentTip: '6차시 성취기준 “길이를 어림하고 어떻게 어림했는지 말하기”를 그대로 구현한 서술형 문항입니다.'
        };
      }
    },

    /* ==================== Lv.4 ★심화변형 (6종) ==================== */
    {
      id: 'u21_4_v4_pure_unit_compare_diff',
      lessonIds: ['2-1-u4-l2', '2-1-u4-l7'],
      level: 4,
      family: 'f_pure_unit_cmp',
      patternType: 'cross-inference',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const erasersA = rng.int(3, 5);
        const clipsB = rng.int(4, 7);
        const clipsA = erasersA * 2;
        if (clipsA === clipsB) return null;
        const diff = Math.abs(clipsA - clipsB);
        const longer = clipsA > clipsB ? '가 리본' : '나 리본';
        return {
          fp: 'u21_4_v4_pucd_' + erasersA + '_' + clipsB,
          lessonId: (ctx && ctx.lessonId) || '2-1-u4-l2',
          sourceTag: '★심화 · 다른 단위로 잰 두 길이 비교',
          prompt: '단서를 보고 더 긴 리본은 더 짧은 리본보다 <b>클립 몇 개</b>만큼 더 긴지 구해 보세요.',
          visual: {
            type: 'clue-box',
            title: '두 리본의 길이 단서',
            clues: [
              '지우개 1개의 길이는 <b>클립 2개</b>의 길이와 같습니다.',
              '가 리본은 <b>지우개 ' + erasersA + '개</b>, 나 리본은 <b>클립 ' + clipsB + '개</b>의 길이와 같습니다.'
            ]
          },
          inputType: 'keypad',
          answerUnit: '개',
          answer: String(diff),
          answerDisplay: diff + '개 (' + longer + ' 쪽이 더 김)',
          hints: [
            '먼저 가 리본을 클립으로 바꾸면 ' + Array(erasersA).fill(2).join(' + ') + ' = ' + clipsA + '개예요!',
            '가(' + clipsA + '개)와 나(' + clipsB + '개)의 차이는 ' + Math.max(clipsA, clipsB) + ' − ' + Math.min(clipsA, clipsB) + ' = ' + diff + '개예요.'
          ],
          explanation: '가 리본은 클립 ' + clipsA + '개, 나 리본은 클립 ' + clipsB + '개이므로 ' + longer + ' 쪽이 클립 ' + diff + '개만큼 더 깁니다.',
          parentTip: '서로 다른 임의 단위로 잰 두 길이를 같은 단위(클립)로 통일해 비교하는 2차시 심화 문항입니다.'
        };
      }
    },
    {
      id: 'u21_4_v4_unit_convert_chain',
      lessonIds: ['2-1-u4-l3', '2-1-u4-l7'],
      level: 4,
      family: 'f_unit_chain',
      patternType: 'cross-inference',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const clipCm = rng.pick([3, 4]);
        const eraserClips = 2;
        const pencilErasers = rng.int(2, 3);
        const eraserCm = clipCm * eraserClips;
        const pencilCm = eraserCm * pencilErasers;
        return {
          fp: 'u21_4_v4_ucc_' + clipCm + '_' + pencilErasers,
          lessonId: (ctx && ctx.lessonId) || '2-1-u4-l3',
          prompt: '다음 단서를 보고 <b>연필 한 자루의 길이</b>는 몇 cm인지 구해 보세요.',
          visual: {
            type: 'clue-box',
            title: '길이 관계 단서',
            clues: [
              '클립 1개의 길이는 <b>' + clipCm + ' cm</b>입니다.',
              '지우개 1개의 길이는 <b>클립 2개</b>의 길이와 같습니다.',
              '연필 1자루의 길이는 <b>지우개 ' + pencilErasers + '개</b>의 길이와 같습니다.'
            ]
          },
          inputType: 'keypad',
          answerUnit: 'cm',
          answer: String(pencilCm),
          answerDisplay: pencilCm + ' cm',
          hints: [
            '먼저 지우개 1개 = ' + clipCm + ' + ' + clipCm + ' = ' + eraserCm + ' cm예요.',
            '연필은 지우개 ' + pencilErasers + '개이므로 ' + Array(pencilErasers).fill(eraserCm).join(' + ') + ' = ' + pencilCm + ' cm예요.'
          ],
          explanation: '지우개 1개 = ' + eraserCm + ' cm이므로 연필 = ' + Array(pencilErasers).fill(eraserCm).join(' + ') + ' = ' + pencilCm + ' cm입니다.',
          parentTip: '‘클립 → 지우개 → 연필’ 순서로 단계별 길이를 적으며 풀면 실수가 줄어듭니다.'
        };
      }
    },
    {
      id: 'u21_4_v4_broken_ruler_3objs',
      lessonIds: ['2-1-u4-l4', '2-1-u4-l7'],
      level: 4,
      family: 'f_ruler_compare',
      patternType: 'composite-interpret',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const lens = rng.shuffle([4, 5, 6, 7, 8, 9, 10]).slice(0, 3);
        const sortedLens = lens.slice().sort(function (x, y) { return x - y; });
        const diff = sortedLens[2] - sortedLens[0];
        if (diff < 2) return null;
        const objs = [
          { name: '가 연필', s: rng.int(1, 5), len: lens[0] },
          { name: '나 크레파스', s: rng.int(1, 5), len: lens[1] },
          { name: '다 지우개 띠', s: rng.int(1, 5), len: lens[2] }
        ];
        const longest = objs.reduce(function (a, b) { return b.len > a.len ? b : a; });
        const shortest = objs.reduce(function (a, b) { return b.len < a.len ? b : a; });
        return {
          fp: 'u21_4_v4_3brok_' + objs.map(function (o) { return o.s + '-' + (o.s + o.len); }).join('_'),
          lessonId: (ctx && ctx.lessonId) || '2-1-u4-l4',
          prompt: '부러진 자로 세 물건의 길이를 재었습니다. <b>가장 긴 물건</b>과 <b>가장 짧은 물건</b>의 길이 차이는 몇 cm인가요?',
          visual: {
            type: 'info-table',
            headers: ['물건', '시작 눈금', '끝 눈금'],
            rows: objs.map(function (o) { return [o.name, o.s + ' cm', (o.s + o.len) + ' cm']; })
          },
          inputType: 'keypad',
          answerUnit: 'cm',
          answer: String(diff),
          answerDisplay: diff + ' cm (' + longest.name.split(' ')[0] + ' ' + longest.len + ' cm − ' + shortest.name.split(' ')[0] + ' ' + shortest.len + ' cm)',
          hints: [
            objs.map(function (o) { return o.name.split(' ')[0] + ' = ' + (o.s + o.len) + ' − ' + o.s + ' = ' + o.len + ' cm'; }).join(', ') + '예요.',
            '가장 긴 ' + longest.len + ' cm에서 가장 짧은 ' + shortest.len + ' cm를 빼면 ' + diff + ' cm예요.'
          ],
          explanation: objs.map(function (o) { return o.name.split(' ')[0] + ' ' + o.len + ' cm'; }).join(', ') + '이므로 차이는 ' + longest.len + ' − ' + shortest.len + ' = ' + diff + ' cm입니다.',
          parentTip: '세 물건의 실제 길이를 모두 구한 뒤 최댓값과 최솟값을 골라 빼는 3단계 복합 문항입니다.'
        };
      }
    },
    {
      id: 'u21_4_v4_approx_nonzero_pin',
      lessonIds: ['2-1-u4-l5', '2-1-u4-l7'],
      level: 4,
      family: 'f_approx_boundary',
      patternType: 'cross-inference',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const start = rng.int(2, 4);
        const targetLen = rng.int(4, 6);
        const targetEnd = start + targetLen;
        const minVal = targetEnd - 2;
        const maxVal = targetEnd + 2;
        const lbs = ['㉠', '㉡', '㉢', '㉣'];
        const pickDelta = rng.pick([-0.24, 0.24]);
        const specs = [
          { val: targetEnd - 1.28, ok: false },
          { val: targetEnd - 0.78, ok: false },
          { val: targetEnd + pickDelta, ok: true },
          { val: targetEnd + 0.84, ok: false }
        ];
        const pins = specs.map(function (s, idx) { return { val: s.val, label: lbs[idx], ok: s.ok }; });
        const ans = pins.find(function (p) { return p.ok; }).label;
        return {
          fp: 'u21_4_v4_anp_' + start + '_' + targetLen + '_' + (pickDelta > 0 ? 'p' : 'm'),
          lessonId: (ctx && ctx.lessonId) || '2-1-u4-l5',
          sourceTag: '★심화 · 비0 시작 약 ○ cm 끝 위치',
          prompt: '길이가 <b>약 ' + targetLen + ' cm</b>인 종이띠의 왼쪽 끝을 자의 눈금 <b>' + start + '</b>에 맞추었습니다. 오른쪽 끝이 놓일 수 있는 위치는 ㉠~㉣ 중 어느 것인가요?',
          visual: {
            type: 'ruler-measure',
            minVal: minVal,
            maxVal: maxVal,
            step: 1,
            pins: pins.map(function (p) { return { val: p.val, label: p.label }; }),
            caption: '시작 눈금: ' + start + ' / 종이띠 길이: 약 ' + targetLen + ' cm'
          },
          inputType: 'choice',
          choices: lbs.slice(),
          answer: ans,
          answerDisplay: ans + ' (눈금 ' + targetEnd + ' 근처)',
          hints: [
            '눈금 ' + start + '에서 약 ' + targetLen + ' cm만큼 오른쪽으로 가면 눈금 ' + start + ' + ' + targetLen + ' = ' + targetEnd + ' 근처여야 해요!',
            '눈금 ' + targetEnd + '에 가장 가까운 위치는 ' + ans + '이에요.'
          ],
          explanation: '시작 눈금 ' + start + '에서 약 ' + targetLen + ' cm를 더하면 끝은 눈금 ' + targetEnd + '에 가장 가까워야 하므로 정답은 ' + ans + '입니다.',
          parentTip: '비0 눈금 덧셈(' + start + '+' + targetLen + '=' + targetEnd + ')과 약 ○ cm의 가까운 눈금 경계를 결합한 5차시 심화입니다.'
        };
      }
    },
    {
      id: 'u21_4_v4_estimate_target_error',
      lessonIds: ['2-1-u4-l6', '2-1-u4-l7'],
      level: 4,
      family: 'f_estimate_master',
      patternType: 'cross-inference',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const real = rng.int(14, 24);
        const err = rng.int(2, 4);
        const isShort = rng.bool();
        const ans = isShort ? (real - err) : (real + err);
        return {
          fp: 'u21_4_v4_ete_' + real + '_' + err + '_' + (isShort ? 's' : 'l'),
          lessonId: (ctx && ctx.lessonId) || '2-1-u4-l6',
          sourceTag: '★심화 · 어림 오차 역추론',
          prompt: H.withJosa(name, '이/가') + ' 필통의 길이를 어림한 뒤 자로 재어 보았습니다. 단서를 보고 ' + H.withJosa(name, '이/가') + ' <b>어림한 길이</b>는 약 몇 cm인지 구해 보세요.',
          visual: {
            type: 'clue-box',
            title: '어림과 실제 길이 단서',
            clues: [
              '자로 잰 실제 필통의 길이는 <b>' + real + ' cm</b>입니다.',
              '어림한 길이와 실제 길이의 차이는 <b>' + err + ' cm</b>입니다.',
              '어림한 길이는 실제 길이보다 <b>' + (isShort ? '짧습니다' : '깁니다') + '</b>.'
            ]
          },
          inputType: 'keypad',
          answerUnit: 'cm',
          answer: String(ans),
          answerDisplay: '약 ' + ans + ' cm',
          hints: [
            '차이가 ' + err + ' cm인 수는 ' + (real - err) + ' cm와 ' + (real + err) + ' cm 두 가지예요.',
            '실제 길이보다 ' + (isShort ? '짧으므로 ' + (real - err) : '길므로 ' + (real + err)) + ' cm예요!'
          ],
          explanation: real + ' cm와 차이가 ' + err + ' cm이고 실제보다 ' + (isShort ? '짧으므로 ' + real + ' − ' + err : '길므로 ' + real + ' + ' + err) + ' = ' + ans + ' cm입니다.',
          parentTip: '실제 길이·오차·대소 조건 세 가지를 결합해 어림값을 역추론하는 6차시 심화 문항입니다.'
        };
      }
    },
    {
      id: 'u21_4_v4_find_piece_before_overlap',
      lessonIds: ['2-1-u4-l7'],
      level: 4,
      family: 'f_overlap',
      patternType: 'cross-inference',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const a = rng.int(16, 26);
        const b = rng.int(14, 24);
        const ov = rng.int(3, 6);
        const total = a + b - ov;
        return {
          fp: 'u21_4_v4_fpbo_' + a + '_' + b + '_' + ov,
          lessonId: (ctx && ctx.lessonId) || '2-1-u4-l7',
          prompt: '<b>' + a + ' cm</b> 색테이프와 길이를 모르는 파란 색테이프를 <b>' + ov + ' cm</b>만큼 겹쳐 붙였더니 전체 길이가 <b>' + total + ' cm</b>가 되었습니다. 파란 색테이프의 원래 길이는 몇 cm인가요?',
          visual: {
            type: 'tape-overlap',
            mode: 'overlap',
            labelA: a + ' cm',
            labelB: '? cm',
            labelOverlap: ov + ' cm',
            totalLabel: '전체 ' + total + ' cm'
          },
          inputType: 'keypad',
          answerUnit: 'cm',
          answer: String(b),
          answerDisplay: b + ' cm',
          hints: [
            '겹치기 전 두 테이프의 합은 ' + total + ' + ' + ov + ' = ' + (total + ov) + ' cm예요.',
            '파란 색테이프 = ' + (total + ov) + ' − ' + a + ' = ' + b + ' cm예요.'
          ],
          explanation: '겹치기 전 합은 ' + total + ' + ' + ov + ' = ' + (total + ov) + ' cm이므로 파란 색테이프는 ' + (total + ov) + ' − ' + a + ' = ' + b + ' cm입니다.',
          parentTip: '겹친 길이만큼 다시 더하면 겹치기 전 두 길이의 합이 되는 역산 원리를 확인해 주세요.'
        };
      }
    }
  ]);
})(window);
