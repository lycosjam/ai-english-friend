/* =========================================================
   grades/g2/variants/2-2-u3-lv34.js · 2학년 2학기 3단원 [길이 재기 (m·cm)] 변형·오개념·PDF전용 Lv.3~4 (18종)
   - 공용 16종(Lv.3 9 + Lv.4 7) + PDF전용(paperOnly) 2종 (차보다 긴 길이 색칠 · 생활 문장 쓰기)
   - 받아올림·받아내림 원인 진단형 오개념, 눈금 시작 오차 방향 추론, 겹침 미차감 오차 추론 포함
   - 선행·표현 금지: mm, km, 소수, ×·÷ 기호, UI 버튼 문구 절대 금지
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  const H = MathBank.helpers;
  const ko = MathBank.ko;

  function fmtLen(totalCm) {
    const m = Math.floor(totalCm / 100);
    const cm = totalCm % 100;
    if (m === 0) return cm + ' cm';
    if (cm === 0) return m + ' m';
    return m + ' m ' + cm + ' cm';
  }

  MathBank.helpers.registerVariants('2-2-u3', [
    /* ==================== Lv.3 응용변형·오개념·PDF전용 (8종) ==================== */
    {
      id: 'u22_3_v3_misc_add_carry_why',
      lessonIds: ['2-2-u3-l3', '2-2-u3-l7'],
      level: 3,
      family: 'f_add_carry',
      misconception: true,
      misconceptionCode: 'MCM_ADD_CARRY_OMIT_WHY',
      patternType: 'error-diag',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const m1 = rng.int(1, 3), m2 = rng.int(1, 3);
        const cm1 = rng.pick([55, 65, 70, 75, 80]);
        const cm2 = rng.pick([45, 50, 55, 60, 65].filter(function (v) { return (cm1 + v) > 100 && (cm1 + v) % 100 !== 0; }));
        const sumCm = cm1 + cm2;
        const rightM = m1 + m2 + 1;
        const rightCm = sumCm - 100;
        const dropCarry = rng.bool();
        const wrongM = m1 + m2;
        const wrongCm = dropCarry ? rightCm : sumCm;
        const ans = dropCarry
          ? '100 cm를 1 m로 받아올려 m에 더하지 않음'
          : 'cm 합이 100 cm가 넘는데 1 m로 바꾸지 않음';
        return {
          fp: 'u22_3_v3_acw_' + (dropCarry ? 'd_' : 'k_') + m1 + '_' + cm1 + '_' + m2 + '_' + cm2,
          lessonId: (ctx && ctx.lessonId) || '2-2-u3-l3',
          prompt: H.withJosa(name, '이/가') + ' 길이의 합을 잘못 구했습니다. <b>틀린 까닭</b>으로 알맞은 것을 고르세요.',
          visual: {
            type: 'tape-split-calc',
            mode: 'vcalc-error',
            op: '+',
            m1: m1, cm1: cm1, m2: m2, cm2: cm2,
            wrongM: wrongM, wrongCm: wrongCm,
            errKind: 'omitCarry',
            title: name + '의 풀이'
          },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, ans, [
            '덧셈 대신 뺄셈으로 거꾸로 계산함',
            '1 m는 10 cm인데 100 cm로 잘못 바꿈',
            'cm의 일의 자리 숫자를 잘못 적음'
          ]),
          answer: ans,
          answerDisplay: ans + ' (바른 답: ' + rightM + ' m ' + rightCm + ' cm)',
          hints: [
            'cm끼리 더하면 ' + cm1 + ' + ' + cm2 + ' = ' + sumCm + ' cm예요.',
            sumCm + ' cm = 1 m ' + rightCm + ' cm이므로 1 m를 m 자리에 꼭 올려 더해야 해요.'
          ],
          explanation: cm1 + ' + ' + cm2 + ' = ' + sumCm + ' cm = 1 m ' + rightCm + ' cm이므로 바른 답은 ' + rightM + ' m ' + rightCm + ' cm입니다.',
          parentTip: 'cm 합이 100 이상일 때 100 cm = 1 m 받아올림을 빠뜨리는 대표 오개념의 원인을 진단합니다.'
        };
      }
    },
    {
      id: 'u22_3_v3_misc_borrow_10_why',
      lessonIds: ['2-2-u3-l4', '2-2-u3-l7'],
      level: 3,
      family: 'f_sub_borrow',
      misconception: true,
      misconceptionCode: 'MCM_BORROW_ERR_WHY',
      patternType: 'error-diag',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const m2 = rng.int(1, 3);
        const m1 = m2 + rng.int(2, 4);
        const cm1 = rng.pick([15, 20, 25, 30, 35]);
        const cm2 = rng.pick([55, 60, 65, 75, 80]);
        const rightM = m1 - 1 - m2;
        const rightCm = 100 + cm1 - cm2;
        const noDecM = rng.bool();
        const wrongM = noDecM ? (m1 - m2) : rightM;
        const wrongCm = noDecM ? rightCm : (cm2 - cm1);
        const ans = noDecM
          ? '1 m를 받아내림하고도 m에서 1을 안 줄임'
          : '받아내림하지 않고 큰 cm에서 작은 cm를 거꾸로 뺌';
        return {
          fp: 'u22_3_v3_b10w_' + (noDecM ? 'nd_' : 'rv_') + m1 + '_' + cm1 + '_' + m2 + '_' + cm2,
          lessonId: (ctx && ctx.lessonId) || '2-2-u3-l4',
          prompt: H.withJosa(name, '이/가') + ' 길이의 차를 잘못 구했습니다. <b>어디서 실수했는지</b> 알맞은 까닭을 고르세요.',
          visual: {
            type: 'tape-split-calc',
            mode: 'vcalc-error',
            op: '−',
            m1: m1, cm1: cm1, m2: m2, cm2: cm2,
            wrongM: wrongM, wrongCm: wrongCm,
            errKind: 'borrow10',
            title: name + '의 풀이'
          },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, ans, [
            noDecM ? '받아내림하지 않고 큰 cm에서 작은 cm를 거꾸로 뺌' : '1 m를 받아내림하고도 m에서 1을 안 줄임',
            '뺄셈 기호를 덧셈 기호로 착각해 더함',
            '바르게 계산해서 틀린 곳이 없음'
          ]),
          answer: ans,
          answerDisplay: ans + ' (바른 답: ' + rightM + ' m ' + rightCm + ' cm)',
          hints: [
            cm1 + ' cm에서 ' + cm2 + ' cm를 뺄 수 없으므로 ' + m1 + ' m에서 1 m(= 100 cm)를 받아내려야 해요.',
            'm는 ' + (m1 - 1) + ' − ' + m2 + ' = ' + rightM + ' m, cm는 ' + (100 + cm1) + ' − ' + cm2 + ' = ' + rightCm + ' cm예요.'
          ],
          explanation: '바르게 받아내림하면 ' + rightM + ' m ' + rightCm + ' cm이므로 ‘' + ans + '’ 실수를 했습니다.',
          parentTip: '받아내림 후 m을 1 줄이지 않거나 아래 cm에서 위 cm를 거꾸로 빼는 대표 오류를 스스로 진단하게 해 주세요.'
        };
      }
    },
    {
      id: 'u22_3_v3_reverse_compare_mcm',
      lessonIds: ['2-2-u3-l4', '2-2-u3-l7'],
      level: 3,
      family: 'f_compare_diff',
      patternType: 'reverse-word',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const names = H.pickNames(rng, 2);
        const m1 = rng.int(3, 5), cm1 = rng.int(15, 35);
        const dM = 1, dCm = rng.int(45, 75);
        const tot1 = m1 * 100 + cm1;
        const diff = dM * 100 + dCm;
        const ansTot = tot1 - diff;
        const ansM = Math.floor(ansTot / 100), ansCm = ansTot % 100;
        const ans = ansM + ' m ' + ansCm + ' cm';
        const trapAdd = Math.floor((tot1 + diff) / 100) + ' m ' + ((tot1 + diff) % 100) + ' cm';
        return {
          fp: 'u22_3_v3_rcm_' + tot1 + '_' + diff,
          lessonId: (ctx && ctx.lessonId) || '2-2-u3-l7',
          prompt: H.withJosa(names[0], '이/가') + ' 가진 끈의 길이는 <b>' + m1 + ' m ' + cm1 + ' cm</b>입니다. 이 끈은 ' + names[1] + '의 끈보다 <b>' + dM + ' m ' + dCm + ' cm 더 깁니다</b>. ' + names[1] + '의 끈은 얼마인가요?',
          visual: {
            type: 'compare-bar',
            bars: [
              { label: names[0], value: tot1, text: m1 + ' m ' + cm1 + ' cm' },
              { label: names[1], value: ansTot, text: '□ m □ cm', blank: true }
            ],
            diff: { fromIdx: 0, toIdx: 1, label: names[0] + ' 끈이 ' + dM + ' m ' + dCm + ' cm 더 김' }
          },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, ans, [trapAdd, (ansM + 1) + ' m ' + ansCm + ' cm', ansM + ' m ' + Math.abs(dCm - cm1) + ' cm']),
          answer: ans,
          answerDisplay: ans,
          hints: [
            names[1] + '의 끈이 더 짧으므로 빼야 해요.',
            cm1 + ' cm에서 ' + dCm + ' cm를 뺄 수 없으니 1 m를 100 cm로 받아내려요.'
          ],
          explanation: m1 + ' m ' + cm1 + ' cm − ' + dM + ' m ' + dCm + ' cm = ' + ans + '입니다.',
          parentTip: '‘더 깁니다’라는 표현에 속아 더하지 않도록 비교 띠 그림으로 뺄셈임을 먼저 확인해 주세요.'
        };
      }
    },
    {
      id: 'u22_3_v3_extra_three_ribbons',
      lessonIds: ['2-2-u3-l3', '2-2-u3-l7'],
      level: 3,
      family: 'f_tape_concat',
      patternType: 'extra-info',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const a = rng.int(120, 170);
        let b = rng.int(130, 180);
        if ((a + b) % 100 === 0) b += 5;
        const trap = rng.int(90, 140);
        const sum = a + b;
        const ans = fmtLen(sum);
        return {
          fp: 'u22_3_v3_etr_' + a + '_' + b + '_' + trap,
          lessonId: (ctx && ctx.lessonId) || '2-2-u3-l7',
          prompt: '빨간 끈 <b>' + a + ' cm</b>, 노란 끈 <b>' + trap + ' cm</b>, 파란 끈 <b>' + b + ' cm</b>가 있습니다. <b>빨간 끈과 파란 끈</b>을 겹치지 않게 이은 전체 길이는 얼마인가요?',
          visual: {
            type: 'compare-bar',
            bars: [
              { label: '빨간 끈', value: a, text: a + ' cm' },
              { label: '노란 끈', value: trap, text: trap + ' cm' },
              { label: '파란 끈', value: b, text: b + ' cm' }
            ]
          },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, ans, [fmtLen(a + trap), fmtLen(sum - 100), fmtLen(b + trap)], [fmtLen(sum + 10), fmtLen(sum - 10)]),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '노란 끈 ' + trap + ' cm는 계산에 넣지 않는 정보예요.',
            '빨간 끈 ' + a + ' cm + 파란 끈 ' + b + ' cm = ' + sum + ' cm = ' + ans + '예요.'
          ],
          explanation: a + ' cm + ' + b + ' cm = ' + sum + ' cm = ' + ans + '입니다.',
          parentTip: '필요한 두 끈만 골라 더한 뒤 m와 cm로 바꾸어 답하는 2단계 연습입니다.'
        };
      }
    },
    {
      id: 'u22_3_v3_misc_unit_inverse_why',
      lessonIds: ['2-2-u3-l5'],
      level: 3,
      family: 'f_unit_inverse',
      misconception: true,
      misconceptionCode: 'LONGER_UNIT_MORE_COUNT_ERR',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const names = H.pickNames(rng, 2);
        const obj = rng.pick(['신발장의 길이', '교실 칠판의 가로 길이', '복도 게시판의 길이']);
        const ans = '단위가 길수록 한 번에 많이 재어지므로 횟수가 적어짐';
        return {
          fp: 'u22_3_v3_uiw_' + obj.slice(0, 3),
          lessonId: (ctx && ctx.lessonId) || '2-2-u3-l5',
          prompt: H.withJosa(names[0], '은/는') + ' 양팔로, ' + H.withJosa(names[1], '은/는') + ' 한 뼘으로 같은 <b>' + obj + '</b>' + ko.j(obj, '을/를') + ' 재었습니다. “양팔이 더 기니까 ' + names[0] + '의 잰 횟수가 더 많을 거야”라는 말이 <b>틀린 까닭</b>은?',
          visual: {
            type: 'clue-box',
            title: '단위 길이와 잰 횟수 생각하기',
            clues: [
              '<b>' + names[0] + '</b>: 양팔 벌린 길이(약 1 m)로 잼',
              '<b>' + names[1] + '</b>: 한 뼘 길이(약 12 cm)로 잼'
            ]
          },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, ans, [
            '양팔과 한 뼘의 길이가 똑같기 때문',
            '어떤 단위로 재어도 횟수는 항상 같음',
            '한 뼘이 양팔보다 훨씬 더 길기 때문'
          ]),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '큰 보폭으로 걸으면 적은 걸음 만에 도착하고, 작은 보폭으로 걸으면 많이 걸어야 해요.',
            '단위가 길수록 잰 횟수는 적어져요!'
          ],
          explanation: '같은 길이를 잴 때 단위가 길수록 한 번에 많이 재어지므로 잰 횟수는 적어집니다.',
          parentTip: '익힘 49쪽 5번 연계입니다. “단위가 길면 횟수도 크다”는 대표 오개념을 반박해 보게 해 주세요.'
        };
      }
    },
    {
      id: 'u22_3_v3_misc_ruler_start_dir',
      lessonIds: ['2-2-u3-l2', '2-2-u3-l7'],
      level: 3,
      family: 'f_ruler_offset',
      misconception: true,
      misconceptionCode: 'NONZERO_START_ERROR_DIR',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const startErr = rng.pick([2, 3]);
        const endVal = rng.pick([140, 150, 160, 170]);
        const realVal = endVal - startErr;
        const ans = endVal + ' cm보다 ' + startErr + ' cm 더 짧다';
        return {
          fp: 'u22_3_v3_rsd_' + startErr + '_' + endVal,
          lessonId: (ctx && ctx.lessonId) || '2-2-u3-l2',
          prompt: H.withJosa(name, '이/가') + ' 책상의 한쪽 끝을 눈금 0이 아니라 <b>눈금 ' + startErr + '</b>에 맞추고 끝 눈금 <b>' + endVal + '</b>' + ko.j(endVal, '을/를') + ' 읽었습니다. 책상의 <b>실제 길이</b>는 ' + endVal + ' cm와 비교해 어떠한가요?',
          visual: {
            type: 'ruler-measure',
            mode: 'zoom-meter',
            errorStartVal: startErr,
            endVal: endVal,
            objLabel: '책상',
            objColor: '#A78BFA',
            objStroke: '#6D28D9'
          },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, ans, [
            endVal + ' cm보다 ' + startErr + ' cm 더 길다',
            '딱 ' + endVal + ' cm이다',
            endVal + ' cm보다 10 cm 더 짧다'
          ]),
          answer: ans,
          answerDisplay: ans + ' (실제 길이: ' + realVal + ' cm)',
          hints: [
            '0부터 ' + startErr + ' cm까지의 빈 구간은 책상이 없는 부분이에요.',
            '실제 길이는 ' + endVal + ' − ' + startErr + ' = ' + realVal + ' cm이므로 ' + endVal + ' cm보다 ' + startErr + ' cm 더 짧아요.'
          ],
          explanation: '눈금 ' + startErr + '부터 ' + endVal + '까지이므로 실제 길이는 ' + endVal + ' − ' + startErr + ' = ' + realVal + ' cm, 즉 ' + ans + '.',
          parentTip: '눈금 0보다 오른쪽에서 시작했을 때 끝 눈금보다 실제 길이가 짧아진다는 인과 방향을 추론합니다.'
        };
      }
    },
    {
      id: 'u22_3_p3_draw_diff_longer',
      lessonIds: ['2-2-u3-l4', '2-2-u3-l7'],
      level: 3,
      family: 'f_diff_filter',
      paperOnly: true,
      patternType: 'condition-filter',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const m1 = rng.int(7, 9), c1 = rng.int(40, 75);
        const m2 = rng.int(1, 2), c2 = rng.int(3, 18);
        const diffCm = (m1 - m2) * 100 + (c1 - c2);
        const ok1 = diffCm + 16;
        const ok2 = diffCm + 42;
        const no1 = diffCm - 18;
        const no2 = diffCm;
        const cards = rng.shuffle([
          { val: ok1, txt: fmtLen(ok1), ok: true },
          { val: ok2, txt: fmtLen(ok2), ok: true },
          { val: no1, txt: fmtLen(no1), ok: false },
          { val: no2, txt: fmtLen(no2), ok: false }
        ]);
        const ansList = cards.filter(function (c) { return c.ok; }).map(function (c) { return c.txt; });
        return {
          fp: 'u22_3_p3_ddl_' + m1 + '_' + c1 + '_' + m2 + '_' + c2,
          lessonId: (ctx && ctx.lessonId) || '2-2-u3-l4',
          paperOnly: true,
          sourceTag: '익힘 47쪽 원형 · PDF 조건 색칠',
          prompt: '두 막대의 길이의 차를 먼저 구하고, 그 <b>차보다 긴 길이 카드</b>를 모두 찾아 색칠해 보세요.',
          visual: {
            type: 'composite-pair',
            layout: 'col',
            fullWidth: true,
            items: [
              {
                label: '두 막대의 길이',
                visual: {
                  type: 'compare-bar',
                  bars: [
                    { label: '긴 막대', value: m1 * 100 + c1, text: m1 + ' m ' + c1 + ' cm' },
                    { label: '짧은 막대', value: m2 * 100 + c2, text: m2 + ' m ' + c2 + ' cm' }
                  ],
                  diff: { fromIdx: 0, toIdx: 1, label: '차 = □ m □ cm' }
                }
              },
              {
                label: '길이 카드 (차보다 긴 것 색칠)',
                visual: { type: 'digit-cards', cards: cards.map(function (c) { return c.txt; }), fullWidth: true }
              }
            ]
          },
          inputType: 'paper-draw',
          needsAnswerBox: true,
          answerPrefix: '두 막대의 차:',
          drawGuide: '※ 두 막대의 차를 구한 뒤 차보다 긴 카드 2장을 색칠해 보세요. (차와 같은 카드는 제외)',
          answer: fmtLen(diffCm),
          answerDisplay: '차 ' + fmtLen(diffCm) + ' / 색칠할 카드: ' + ansList.join(', '),
          hints: [
            '두 막대의 차는 ' + m1 + ' m ' + c1 + ' cm − ' + m2 + ' m ' + c2 + ' cm = ' + fmtLen(diffCm) + '예요.',
            fmtLen(diffCm) + '보다 긴 카드만 골라 색칠하세요.'
          ],
          explanation: '두 막대의 차는 ' + fmtLen(diffCm) + '이므로 이보다 긴 카드는 ' + ansList.join(', ') + '입니다.',
          scoringCriteria: '두 막대의 차 ' + fmtLen(diffCm) + ' 확인 + ' + ansList.join(', ') + ' 2장 정확히 색칠 시 정답',
          parentTip: '익힘 47쪽 5번(차보다 긴 길이 모두 찾아 색칠하기) PDF 원형입니다.'
        };
      }
    },
    {
      id: 'u22_3_p3_write_len_sentence',
      lessonIds: ['2-2-u3-l6', '2-2-u3-l7'],
      level: 3,
      family: 'f_est_ref_obj',
      paperOnly: true,
      patternType: 'repr-switch',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const sets = [
          ['1 m', '3 m', '5 m'],
          ['1 m', '2 m', '10 m']
        ];
        const picked = rng.pick(sets);
        return {
          fp: 'u22_3_p3_wls_' + picked.join(''),
          lessonId: (ctx && ctx.lessonId) || '2-2-u3-l7',
          paperOnly: true,
          sourceTag: '교과서 79쪽 원형 · PDF 문장 만들기',
          prompt: '주어진 길이 카드 중 하나를 골라 보기와 같이 <b>생활 속 물건의 길이를 어림하는 문장</b>을 만들어 써 보세요.<br><span class="prompt-hi">보기: 우리 반 사물함의 높이는 약 1 m입니다.</span>',
          visual: { type: 'digit-cards', cards: picked },
          inputType: 'paper-write',
          writeLines: 2,
          writeLabel: '내가 만든 길이 어림 문장',
          answer: '예: 우리 반 칠판 긴 쪽의 길이는 약 3 m입니다.',
          answerDisplay: '예시: 우리 반 칠판 가로 길이는 약 3 m입니다. / 축구 골대 가로는 약 5 m입니다.',
          hints: [
            '고른 길이에 어울리는 교실·운동장·집 주변 물건을 하나 떠올려 문장으로 적어 보세요.'
          ],
          explanation: '1 m(사물함·야구 방망이), 2 m(방문 높이), 3 m(칠판 가로), 5 m(축구 골대), 10 m(버스 길이) 등 알맞은 물건을 연결해 쓰면 됩니다.',
          scoringCriteria: '제시된 길이 카드 중 하나를 사용하고 실제 물건의 대략적 길이에 타당한 문장 작성 시 정답',
          parentTip: '교과서 79쪽 6번 의사소통 원형입니다. 아이가 고른 물건이 실제 길이와 비슷한지 함께 이야기해 보세요.'
        };
      }
    },

    /* ==================== Lv.4 심화변형 (4종) ==================== */
    {
      id: 'u22_3_v4_path_choice_min',
      lessonIds: ['2-2-u3-l4', '2-2-u3-l7'],
      level: 4,
      family: 'f_path_compare',
      patternType: 'cross-inference',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const a1 = rng.int(120, 160), a2 = rng.int(130, 170);
        const b1 = rng.int(140, 180), b2 = rng.int(110, 160);
        let sumA = a1 + a2;
        let sumB = b1 + b2;
        if (sumA === sumB) sumB += 20;
        const shorter = sumA < sumB ? '가 길' : '나 길';
        const diff = Math.abs(sumA - sumB);
        const ans = ko.w(shorter, '이/가') + ' ' + diff + ' cm 더 짧다';
        const other = shorter === '가 길' ? '나 길' : '가 길';
        return {
          fp: 'u22_3_v4_pcm_' + sumA + '_' + sumB,
          lessonId: (ctx && ctx.lessonId) || '2-2-u3-l7',
          prompt: '집에서 학교까지 가는 두 길의 거리를 비교한 것으로 바른 것은 어느 것인가요?',
          visual: {
            type: 'path-distance',
            mode: 'fork',
            startLabel: '집',
            endLabel: '학교',
            topPath: { midLabel: '가 길', seg1: fmtLen(a1), seg2: fmtLen(a2) },
            botPath: { midLabel: '나 길', seg1: fmtLen(b1), seg2: fmtLen(b2) }
          },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, ans, [
            ko.w(other, '이/가') + ' ' + diff + ' cm 더 짧다',
            ko.w(shorter, '이/가') + ' ' + (diff + 10) + ' cm 더 짧다',
            '두 길의 거리가 같다'
          ]),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '가 길 전체 거리는 ' + a1 + ' + ' + a2 + ' = ' + sumA + ' cm예요.',
            '나 길 전체 거리는 ' + b1 + ' + ' + b2 + ' = ' + sumB + ' cm예요.',
            '두 거리의 차는 ' + diff + ' cm이므로 ‘' + ans + '’가 맞아요.'
          ],
          explanation: '가 길은 ' + sumA + ' cm, 나 길은 ' + sumB + ' cm이므로 ' + ko.w(shorter, '이/가') + ' ' + diff + ' cm 더 짧습니다.',
          parentTip: '모두 cm로 바꾸어 두 경로의 합을 각각 구한 뒤 비교하게 해 주세요.'
        };
      }
    },
    {
      id: 'u22_3_v4_longjump_4friends_slot',
      lessonIds: ['2-2-u3-l4', '2-2-u3-l7'],
      level: 4,
      family: 'f_4way_table_diff',
      patternType: 'cross-inference',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const names = H.pickNames(rng, 4);
        const minV = 100 + rng.int(45, 78);
        const mid1 = minV + rng.int(18, 35);
        const mid2 = mid1 + rng.int(18, 35);
        let maxV = minV + 100 + rng.int(12, 65);
        if ((maxV - minV) % 100 === 0) maxV += 5;
        const diff = maxV - minV;
        const diffM = Math.floor(diff / 100);
        const diffCm = diff % 100;
        const entries = rng.shuffle([
          { name: names[0], val: minV, txt: fmtLen(minV) },
          { name: names[1], val: mid1, txt: mid1 + ' cm' },
          { name: names[2], val: mid2, txt: fmtLen(mid2) },
          { name: names[3], val: maxV, txt: maxV + ' cm' }
        ]);
        return {
          fp: 'u22_3_v4_lj4_' + minV + '_' + maxV,
          lessonId: (ctx && ctx.lessonId) || '2-2-u3-l7',
          prompt: '네 친구의 제자리멀리뛰기 기록입니다. <b>가장 멀리 뛴 친구</b>와 <b>가장 적게 뛴 친구</b>의 기록 차를 빈칸에 써넣으세요.',
          visual: {
            type: 'info-table',
            headers: ['이름', '멀리뛰기 기록'],
            rows: entries.map(function (e) { return [e.name, e.txt]; })
          },
          inputType: 'multi-slot',
          slots: [
            { id: 'm', label: 'm', maxLen: 2 },
            { id: 'cm', label: 'cm', maxLen: 2 }
          ],
          answer: [String(diffM), String(diffCm)],
          answerDisplay: fmtLen(diff),
          hints: [
            '모두 cm 단위로 바꾸어 가장 큰 기록(' + maxV + ' cm)과 가장 작은 기록(' + minV + ' cm)을 찾아요.',
            maxV + ' − ' + minV + ' = ' + diff + ' cm = ' + diffM + ' m ' + diffCm + ' cm예요.'
          ],
          explanation: '가장 멀리 뛴 기록(' + maxV + ' cm) − 가장 적게 뛴 기록(' + minV + ' cm) = ' + diff + ' cm = ' + fmtLen(diff) + '입니다.',
          parentTip: '서로 다른 표기(cm와 m·cm)를 통일해 최댓값·최솟값을 찾고 차를 구하는 종합 심화 문항입니다.'
        };
      }
    },
    {
      id: 'u22_3_v4_overlap_no_sub_why',
      lessonIds: ['2-2-u3-l4', '2-2-u3-l7'],
      level: 4,
      family: 'f_overlap_diag',
      misconception: true,
      misconceptionCode: 'OVERLAP_FORGET_SUB_DIR',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const a = rng.pick([60, 70, 80, 90]);
        const b = rng.pick([50, 60, 70, 80]);
        const ov = rng.pick([10, 15, 20]);
        const wrongSum = a + b;
        const rightLen = a + b - ov;
        const ans = '실제 길이보다 ' + ov + ' cm 더 길게 구함';
        return {
          fp: 'u22_3_v4_ons_' + a + '_' + b + '_' + ov,
          lessonId: (ctx && ctx.lessonId) || '2-2-u3-l7',
          prompt: H.withJosa(name, '이/가') + ' ' + a + ' cm와 ' + b + ' cm 색테이프를 <b>' + ov + ' cm 겹쳐</b> 이어 붙인 길이를 구하면서 두 길이를 그대로 더해 <b>' + wrongSum + ' cm</b>라고 썼습니다. ' + name + '의 답은 실제 길이와 비교해 어떠한가요?',
          visual: {
            type: 'tape-overlap',
            mode: 'overlap',
            labelA: a + ' cm',
            labelB: b + ' cm',
            labelOverlap: ov + ' cm',
            totalLabel: name + '의 답: ' + wrongSum + ' cm (?)'
          },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, ans, [
            '실제 길이보다 ' + ov + ' cm 더 짧게 구함',
            '실제 길이보다 ' + (ov + ov) + ' cm 더 길게 구함',
            '실제 길이와 똑같이 바르게 구함'
          ]),
          answer: ans,
          answerDisplay: ans + ' (실제 길이: ' + rightLen + ' cm)',
          hints: [
            '겹친 부분 ' + ov + ' cm가 두 테이프에 한 번씩 모두 두 번 더해져 버렸어요.',
            '따라서 겹친 길이 ' + ov + ' cm만큼 실제 길이(' + rightLen + ' cm)보다 더 길게 구한 거예요.'
          ],
          explanation: '겹친 ' + ov + ' cm를 한 번 빼지 않아 실제 길이(' + rightLen + ' cm)보다 ' + ov + ' cm 더 길게 구했습니다.',
          parentTip: '겹친 테이프에서 왜 겹친 길이를 한 번 빼야 하는지 오차의 방향과 크기로 깊게 진단합니다.'
        };
      }
    },
    {
      id: 'u22_3_v4_est_partition_reverse',
      lessonIds: ['2-2-u3-l6', '2-2-u3-l7'],
      level: 4,
      family: 'f_est_partition',
      patternType: 'cross-inference',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const swing = rng.pick([4, 5, 6]);
        const leftDist = rng.pick([4, 6, 8]);
        const rightDist = rng.pick([4, 6, 8, 10]);
        const total = leftDist + swing + rightDist;
        return {
          fp: 'u22_3_v4_epr_' + total + '_' + leftDist + '_' + swing,
          lessonId: (ctx && ctx.lessonId) || '2-2-u3-l6',
          prompt: '왼쪽 나무에서 오른쪽 나무까지의 전체 거리가 약 <b>' + total + ' m</b>입니다. 그림을 보고 <b>그네 끝에서 오른쪽 나무까지의 거리</b>를 어림하면 약 몇 m인가요?',
          visual: {
            type: 'path-distance',
            mode: 'linear',
            nodes: ['왼쪽 나무', '그네 시작', '그네 끝', '오른쪽 나무'],
            segments: ['약 ' + leftDist + ' m', '약 ' + swing + ' m', '약 ? m'],
            totalLabel: '전체 거리 = 약 ' + total + ' m'
          },
          inputType: 'keypad',
          answerUnit: 'm',
          answer: String(rightDist),
          answerDisplay: '약 ' + rightDist + ' m',
          hints: [
            '왼쪽 나무에서 그네 끝까지의 거리를 먼저 더해요: ' + leftDist + ' + ' + swing + ' = 약 ' + (leftDist + swing) + ' m',
            '전체 거리 ' + total + ' m에서 ' + (leftDist + swing) + ' m를 빼면 약 ' + rightDist + ' m예요.'
          ],
          explanation: '전체 ' + total + ' m에서 왼쪽 구간과 그네의 합(' + leftDist + ' + ' + swing + ' = ' + (leftDist + swing) + ' m)을 빼면 약 ' + rightDist + ' m입니다.',
          parentTip: '익힘 51쪽 5번 공원 구간 어림을 전체에서 부분 구간을 거꾸로 찾는 심화 역추론으로 확장했습니다.'
        };
      }
    },
    {
      id: 'u22_3_v3_misc_0place_swap_why',
      lessonIds: ['2-2-u3-l1', '2-2-u3-l7'],
      level: 3,
      family: 'f_compare_len',
      misconception: true,
      misconceptionCode: 'MCM_ONES_AS_TENS_CM',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const m = rng.int(2, 8);
        const d = rng.int(3, 9);
        const rightVal = m * 100 + d;
        const wrongVal = m * 100 + d * 10;
        const ans = d + ' cm는 일의 자리 숫자 ' + d + '인데 십의 자리에 잘못 써서 ' + (d * 10) + ' cm가 됨';
        return {
          fp: 'u22_3_v3_0psw_' + m + '_' + d,
          lessonId: (ctx && ctx.lessonId) || '2-2-u3-l1',
          sourceTag: '★개념 특화 · 십의 자리 0 함정 진단',
          prompt: H.withJosa(name, '이/가') + ' <b>' + m + ' m ' + d + ' cm</b>와 <b>' + wrongVal + ' cm</b>가 똑같은 길이라고 잘못 말했습니다. 틀린 까닭으로 알맞은 것은?',
          visual: { type: 'formula-card', html: '<b>' + m + ' m ' + d + ' cm</b> &nbsp;≠&nbsp; <b>' + wrongVal + ' cm</b> (?)' },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, ans, [
            m + ' m가 ' + (m * 10) + ' cm이기 때문',
            'm와 cm는 서로 바꿀 수 없는 단위이기 때문',
            '두 길이는 실제로 똑같아서 틀린 곳이 없음'
          ]),
          answer: ans,
          answerDisplay: ans + ' (' + m + ' m ' + d + ' cm = ' + rightVal + ' cm)',
          hints: [
            m + ' m ' + d + ' cm는 ' + (m * 100) + ' cm + ' + d + ' cm = ' + rightVal + ' cm예요.',
            wrongVal + ' cm는 ' + m + ' m ' + (d * 10) + ' cm와 같아요!'
          ],
          explanation: m + ' m ' + d + ' cm = ' + rightVal + ' cm이고, ' + wrongVal + ' cm = ' + m + ' m ' + (d * 10) + ' cm이므로 일의 자리와 십의 자리를 혼동했습니다.',
          parentTip: '‘3 m 9 cm = 390 cm’ 착각을 십의 자리 0의 역할과 연결해 짚어 주세요.'
        };
      }
    },
    {
      id: 'u22_3_v3_misc_curved_measure_why',
      lessonIds: ['2-2-u3-l2', '2-2-u3-l5'],
      level: 3,
      family: 'f_measure_principle',
      misconception: true,
      misconceptionCode: 'CURVED_TAPE_MEASURE_ERR',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const ans = '줄자가 굽어 있으면 구부러진 만큼 더 쓰여 실제보다 길게 재어짐';
        return {
          fp: 'u22_3_v3_cmw',
          lessonId: (ctx && ctx.lessonId) || '2-2-u3-l2',
          sourceTag: '★개념 특화 · 곧게 펴서 재는 까닭',
          prompt: H.withJosa(name, '이/가') + ' 책상의 길이를 줄자로 잴 때 줄자를 팽팽하게 펴지 않고 <b>구불구불하게</b> 대어 재었습니다. 바르게 쟀을 때와 비교해 어떻게 될까요?',
          visual: {
            type: 'string-compare',
            mode: 'curved-vs-straight',
            curvedIdx: 1,
            labels: ['곧은 줄자', '굽은 줄자'],
            caption: '같은 끝점 사이에 놓인 곧은 줄자와 굽은 줄자 비교'
          },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, ans, [
            '줄자가 굽어 있으면 실제 길이보다 더 짧게 재어짐',
            '줄자가 굽어 있어도 끝만 맞추면 실제 길이와 똑같음',
            'cm 단위가 m 단위로 저절로 바뀜'
          ]),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '그림에서 똑같은 두 끝점 사이를 지날 때 굽은 줄자가 곧은 줄자보다 더 많은 길이를 써요!',
            '따라서 굽은 줄자로 눈금을 읽으면 실제 책상 길이보다 더 긴 숫자가 나와요.'
          ],
          explanation: '줄자가 구부러지면 같은 구간에 줄자가 더 많이 들어가므로 실제보다 더 길게 재어집니다.',
          parentTip: '자로 길이를 잴 때 왜 반듯하고 팽팽하게 놓아야 하는지 그림으로 직관적으로 이해하는 문항입니다.'
        };
      }
    },
    {
      id: 'u22_3_v3_misc_diff_unit_add_why',
      lessonIds: ['2-2-u3-l3', '2-2-u3-l4'],
      level: 3,
      family: 'f_unit_add_why',
      misconception: true,
      misconceptionCode: 'MIX_M_AND_CM_ADD_ERR',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const m1 = rng.int(2, 5);
        const cm1 = rng.pick([20, 30, 40]);
        const cm2 = rng.pick([15, 25, 35]);
        const rightCm = cm1 + cm2;
        const wrongM = m1 + cm2;
        const ans = cm2 + ' cm는 cm끼리 더해야 하는데 m 자리에 잘못 더함';
        return {
          fp: 'u22_3_v3_duaw_' + m1 + '_' + cm1 + '_' + cm2,
          lessonId: (ctx && ctx.lessonId) || '2-2-u3-l3',
          sourceTag: '★개념 특화 · 같은 단위끼리 계산하는 까닭',
          prompt: H.withJosa(name, '이/가') + ' <b>' + m1 + ' m ' + cm1 + ' cm + ' + cm2 + ' cm</b>를 계산하면서 <b>' + wrongM + ' m ' + cm1 + ' cm</b>라고 잘못 썼습니다. 틀린 까닭은?',
          visual: { type: 'formula-card', html: '<b>' + m1 + ' m ' + cm1 + ' cm + ' + cm2 + ' cm</b> &nbsp;≠&nbsp; <b>' + wrongM + ' m ' + cm1 + ' cm</b> (?)' },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, ans, [
            '100 cm를 1 m로 받아올림하지 않았기 때문',
            '덧셈 대신 뺄셈을 했기 때문',
            '단위가 달라도 숫자끼리 아무 데나 더해도 됨'
          ]),
          answer: ans,
          answerDisplay: ans + ' (바른 답: ' + m1 + ' m ' + rightCm + ' cm)',
          hints: [
            cm2 + ' cm의 단위는 m가 아니라 cm예요!',
            '같은 단위인 ' + cm1 + ' cm와 ' + cm2 + ' cm끼리 더해 ' + m1 + ' m ' + rightCm + ' cm로 구해야 해요.'
          ],
          explanation: '길이의 합은 반드시 m는 m끼리, cm는 cm끼리 계산해야 하므로 바른 답은 ' + m1 + ' m ' + rightCm + ' cm입니다.',
          parentTip: '‘왜 같은 단위끼리 더해야 하는가?’를 오개념 반례로 체감하게 해 주세요.'
        };
      }
    },
    {
      id: 'u22_3_v4_place_clue_len',
      lessonIds: ['2-2-u3-l1', '2-2-u3-l7'],
      level: 4,
      family: 'f_len_clue',
      patternType: 'cross-inference',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const m = rng.int(3, 8);
        const ones = rng.int(2, 9);
        const total = m * 100 + ones;
        const ans = total + ' cm';
        return {
          fp: 'u22_3_v4_pcl_' + m + '_' + ones,
          lessonId: (ctx && ctx.lessonId) || '2-2-u3-l1',
          sourceTag: '★심화 · 자릿값 3단서 숨은 길이',
          prompt: '세 가지 설명을 모두 만족하는 길이는 몇 cm인가요?',
          visual: {
            type: 'clue-box',
            title: '숨은 길이 찾기 단서',
            clues: [
              '<b>' + m + ' m</b>보다 길고 <b>' + m + ' m 10 cm</b>보다 짧습니다.',
              'cm로 나타내었을 때 일의 자리 숫자가 <b>' + ones + '</b>입니다.',
              '십의 자리 숫자는 <b>0</b>입니다.'
            ]
          },
          inputType: 'keypad',
          answerUnit: 'cm',
          answer: String(total),
          answerDisplay: ans + ' (' + m + ' m ' + ones + ' cm)',
          hints: [
            m + ' m = ' + (m * 100) + ' cm이고, ' + m + ' m 10 cm = ' + (m * 100 + 10) + ' cm예요.',
            '그 사이에서 일의 자리가 ' + ones + '인 수는 ' + total + ' cm예요!'
          ],
          explanation: (m * 100) + ' cm와 ' + (m * 100 + 10) + ' cm 사이에서 일의 자리 숫자가 ' + ones + '인 길이는 ' + total + ' cm(' + m + ' m ' + ones + ' cm)입니다.',
          parentTip: '덧뺄셈 없이 1차시 단위 범위와 자릿값 조건만으로 길이를 추론하는 심화 문항입니다.'
        };
      }
    },
    {
      id: 'u22_3_v4_add_three_tape_max',
      lessonIds: ['2-2-u3-l3', '2-2-u3-l7'],
      level: 4,
      family: 'f_add_pair_target',
      patternType: 'cross-inference',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const m1 = rng.int(1, 2), c1 = rng.pick([45, 55, 65]);
        const m2 = m1 + 1, c2 = rng.pick([65, 75, 85]);
        const m3 = m2 + 1, c3 = rng.pick([55, 65, 75]);
        // 가장 긴 두 끈: (m2, c2) + (m3, c3) -> 받아올림 확실히 발생
        const sumTot = (m2 + m3) * 100 + c2 + c3;
        const ansM = Math.floor(sumTot / 100);
        const ansCm = sumTot % 100;
        const cards = rng.shuffle([
          m1 + ' m ' + c1 + ' cm',
          m2 + ' m ' + c2 + ' cm',
          m3 + ' m ' + c3 + ' cm'
        ]);
        return {
          fp: 'u22_3_v4_a3m_' + m2 + '_' + c2 + '_' + m3 + '_' + c3,
          lessonId: (ctx && ctx.lessonId) || '2-2-u3-l3',
          sourceTag: '★심화 · 가장 긴 두 끈 받아올림 합',
          prompt: '세 색테이프 중 <b>두 개를 골라 겹치지 않게 이어 붙여</b> 만들 수 있는 <b>가장 긴 길이</b>를 빈칸에 써넣으세요.',
          visual: { type: 'digit-cards', cards: cards, fullWidth: true },
          inputType: 'multi-slot',
          slots: [
            { id: 'm', label: 'm', maxLen: 2 },
            { id: 'cm', label: 'cm', maxLen: 2 }
          ],
          answer: [String(ansM), String(ansCm)],
          answerDisplay: ansM + ' m ' + ansCm + ' cm',
          hints: [
            '가장 긴 두 끈은 ' + m3 + ' m ' + c3 + ' cm와 ' + m2 + ' m ' + c2 + ' cm예요.',
            'cm 합이 ' + (c2 + c3) + ' cm(= 1 m ' + ansCm + ' cm)이므로 1 m를 받아올려 ' + ansM + ' m ' + ansCm + ' cm예요.'
          ],
          explanation: '가장 긴 두 끈을 더하면 ' + m3 + ' m ' + c3 + ' cm + ' + m2 + ' m ' + c2 + ' cm = ' + ansM + ' m ' + ansCm + ' cm입니다.',
          parentTip: '세 길이 크기 비교 + 100 cm 받아올림 덧셈을 결합한 3차시 전용 심화 문항입니다.'
        };
      }
    },
    {
      id: 'u22_3_v4_body_est_compare_two',
      lessonIds: ['2-2-u3-l5', '2-2-u3-l7'],
      level: 4,
      family: 'f_body_multi',
      patternType: 'cross-inference',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const names = H.pickNames(rng, 2);
        const s1 = 15, c1 = rng.pick([4, 5]); // 60 or 75 cm
        const s2 = 12, c2 = c1 + 1;           // 60 or 72 cm -> ensure distinct!
        let tot1 = s1 * c1;
        let tot2 = s2 * c2;
        if (tot1 === tot2) tot2 = s2 * (c2 + 1);
        const realC2 = tot2 / s2;
        const winner = tot1 > tot2 ? names[0] : names[1];
        const diff = Math.abs(tot1 - tot2);
        const ans = winner + '의 책상이 약 ' + diff + ' cm 더 길다';
        const loser = winner === names[0] ? names[1] : names[0];
        return {
          fp: 'u22_3_v4_bect_' + tot1 + '_' + tot2,
          lessonId: (ctx && ctx.lessonId) || '2-2-u3-l5',
          sourceTag: '★심화 · 서로 다른 한 뼘 어림 비교',
          prompt: H.withJosa(names[0], '과/와') + ' ' + names[1] + '의 한 뼘 길이로 각자의 책상 가로를 재어 어림했습니다. 두 책상의 길이를 바르게 비교한 것은?',
          visual: {
            type: 'clue-box',
            title: '두 친구의 한 뼘 어림 기록',
            clues: [
              '<b>' + names[0] + '</b>: 한 뼘 약 <b>' + s1 + ' cm</b> → 책상 길이 꼭 <b>' + c1 + '뼘</b>',
              '<b>' + names[1] + '</b>: 한 뼘 약 <b>' + s2 + ' cm</b> → 책상 길이 꼭 <b>' + realC2 + '뼘</b>'
            ]
          },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, ans, [
            loser + '의 책상이 약 ' + diff + ' cm 더 길다',
            '두 책상의 어림 길이가 똑같다',
            winner + '의 책상이 약 ' + (diff + 10) + ' cm 더 길다'
          ]),
          answer: ans,
          answerDisplay: ans + ' (' + names[0] + ' 약 ' + tot1 + ' cm, ' + names[1] + ' 약 ' + tot2 + ' cm)',
          hints: [
            names[0] + ' 책상: ' + s1 + ' cm를 ' + c1 + '번 더하면 약 ' + tot1 + ' cm예요.',
            names[1] + ' 책상: ' + s2 + ' cm를 ' + realC2 + '번 더하면 약 ' + tot2 + ' cm예요.'
          ],
          explanation: names[0] + ' 책상은 약 ' + tot1 + ' cm, ' + names[1] + ' 책상은 약 ' + tot2 + ' cm이므로 ' + ans + '.',
          parentTip: '뼘 수만 보고 비교하지 않고 각자의 기준 한 뼘 길이를 곱(반복 덧셈)해 비교하는 5차시 심화 문항입니다.'
        };
      }
    }
  ]);
})(window);
