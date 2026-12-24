/* =========================================================
   grades/g2/variants/2-1-u5-lv34.js · 2학년 1학기 5단원 [분류하기] 변형·오개념·PDF전용 Lv.3~4 (11종)
   - 공용 10종(Lv.3 5 + Lv.4 5) + PDF전용(paperOnly) 1종(Lv.3 문방구·학급 제안 편지 쓰기)
   - 상자 이동 방향 오개념을 인과형 진단으로 격상 + l1·l2 전용 Lv.4 심화 2종 신설
   - 선행 금지: 그래프 용어·도판, 곱셈·나눗셈 기호, 상호 배타성·포함-배제·벤다이어그램 용어 절대 금지
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  const H = MathBank.helpers;
  const ko = MathBank.ko;

  MathBank.helpers.registerVariants('2-1-u5', [
    /* ==================== Lv.3 응용변형·오개념·PDF전용 (6종) ==================== */
    {
      id: 'u21_5_v3_diff_crit_compare_ox',
      lessonIds: ['2-1-u5-l2', '2-1-u5-l4'],
      level: 3,
      family: 'f_same_diff_why',
      misconception: true,
      misconceptionCode: 'DIFF_CRITERIA_EFFECT_ERR',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const askRight = rng.bool();
        if (askRight) {
          const ans = '항목별 개수는 달라지지만 전체 합계는 같다';
          return {
            fp: 'u21_5_v3_dco_r',
            lessonId: (ctx && ctx.lessonId) || '2-1-u5-l2',
            prompt: '똑같은 블록 15개를 지아는 <b>색깔별</b>로, 수찬이는 <b>모양별</b>로 분류했습니다. 두 분류 결과를 비교한 설명 중 <b>바른 것</b>을 고르세요.',
            inputType: 'choice',
            choices: H.buildConceptChoices(rng, ans, [
              '항목별 개수도 같고 전체 합계도 같다',
              '기준이 달라지면 전체 합계도 달라진다',
              '두 친구 중 한 명의 분류 기준은 틀렸다'
            ]),
            answer: ans,
            answerDisplay: ans,
            hints: [
              '색깔별과 모양별은 기준이 다르므로 나뉘는 항목과 개수는 달라질 수 있어요.',
              '하지만 블록 자체는 그대로 15개이므로 전체 합계는 똑같아요.'
            ],
            explanation: '같은 자료를 서로 다른 기준으로 분류하면 항목별 개수는 달라질 수 있지만 전체 합계는 변하지 않습니다.',
            parentTip: '교과서 125쪽 4번 원형입니다. 기준이 다를 때 달라지는 점(항목·개수)과 같은 점(전체 합계)을 구별해 주세요.'
          };
        }
        const ans = '기준이 달라지면 전체 합계도 바뀐다';
        return {
          fp: 'u21_5_v3_dco_w',
          lessonId: (ctx && ctx.lessonId) || '2-1-u5-l2',
          prompt: '똑같은 카드를 서로 다른 두 기준(색깔별, 크기별)으로 분류했습니다. 두 결과를 비교한 설명 중 <b>잘못된 것</b>을 고르세요.',
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, ans, [
            '두 분류의 전체 합계는 똑같다',
            '기준에 따라 나뉘는 묶음 수가 다를 수 있다',
            '같은 카드라도 기준마다 다른 모둠에 들어갈 수 있다'
          ]),
          answer: ans,
          answerDisplay: ans,
          hints: ['기준을 바꾸어도 카드가 새로 생기거나 사라지지 않아요.', '잘못된 설명은 ‘' + ans + '’이에요.'],
          explanation: '기준이 바뀌어도 전체 합계는 항상 같으므로 ‘' + ans + '’' + ko.j(ans, '이/가') + ' 잘못된 설명입니다.',
          parentTip: '기준이 달라져도 변하지 않는 성질(전체 합계 보존)을 오개념 보기로 확인합니다.'
        };
      }
    },
    {
      id: 'u21_5_v3_interpret_ox',
      lessonIds: ['2-1-u5-l4', '2-1-u5-l5'],
      level: 3,
      family: 'f_result_ox',
      patternType: 'extra-info',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const c = rng.int(2, 4);
        const b = rng.int(c + 1, 6);
        const a = rng.int(b + 1, Math.min(9, b + c));
        const tot = a + b + c;
        const ok = '전체 학생 수는 모두 ' + tot + '명이다.';
        const bad1 = '축구를 좋아하는 학생이 가장 적다.';
        const bad2 = '피구와 달리기 학생 수의 합이 축구보다 적다.';
        const bad3 = '달리기를 좋아하는 학생이 피구보다 많다.';
        return {
          fp: 'u21_5_v3_ox_' + a + '_' + b + '_' + c,
          lessonId: (ctx && ctx.lessonId) || '2-1-u5-l4',
          prompt: '우리 반 학생들이 좋아하는 운동을 분류한 표입니다. 표를 보고 <b>바르게 설명한 것</b>을 고르세요.',
          visual: {
            type: 'data-table',
            title: '좋아하는 운동',
            rowHead: '운동', valHead: '학생 수(명)',
            cols: [{ label: '축구', val: a }, { label: '피구', val: b }, { label: '달리기', val: c }],
            totalVal: '?'
          },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, ok, [bad1, bad2, bad3]),
          answer: ok,
          answerDisplay: ok,
          hints: ['세 운동의 학생 수를 모두 더하면 ' + a + ' + ' + b + ' + ' + c + ' = ' + tot + '명이에요.', '바르게 설명한 문장은 ‘' + ok + '’예요.'],
          explanation: a + ' + ' + b + ' + ' + c + ' = ' + tot + '명이므로 ‘' + ok + '’' + ko.j(ok, '이/가') + ' 옳습니다.',
          parentTip: '표의 숫자와 각 문장을 하나씩 대조해 참·거짓을 가리는 해석 문해력 연습입니다.'
        };
      }
    },
    {
      id: 'u21_5_v3_wrong_box_move_count',
      lessonIds: ['2-1-u5-l4', '2-1-u5-l5'],
      level: 3,
      family: 'f_wrong_box',
      misconception: true,
      misconceptionCode: 'BOX_MOVE_DIR_ERR_WHY',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const themes = [
          ['인형 상자', '블록 상자', '로봇 상자'],
          ['과일 상자', '간식 상자', '음료 상자']
        ];
        const boxes = rng.pick(themes);
        const counts = [rng.int(5, 11), rng.int(5, 11), rng.int(5, 11)];
        const idxs = rng.shuffle([0, 1, 2]);
        const srcIdx = idxs[0];
        const destIdx = idxs[1];
        const move = rng.pick([1, 2]);
        if (counts[srcIdx] - move < 2) return null;
        const newSrc = counts[srcIdx] - move;
        const newDest = counts[destIdx] + move;
        const total = counts[0] + counts[1] + counts[2];
        const ans = ko.w(boxes[srcIdx], '은/는') + ' ' + newSrc + '개로 줄고, ' + ko.w(boxes[destIdx], '은/는') + ' ' + newDest + '개로 늘어남';
        return {
          fp: 'u21_5_v3_wbm_' + counts.join('-') + '_' + srcIdx + '_' + destIdx + '_' + move,
          lessonId: (ctx && ctx.lessonId) || '2-1-u5-l4',
          sourceTag: '★개념 특화 · 상자 이동 변화 진단',
          prompt: '잘못 분류된 물건 <b>' + move + '개</b>를 <b>' + boxes[srcIdx] + '</b>에서 <b>' + boxes[destIdx] + '</b>로 옮겼습니다. ' + H.withJosa(name, '이/가') + ' 두 상자 모두 ' + move + '개씩 늘어났다고 잘못 말했습니다. 바르게 고친 결과는?',
          visual: {
            type: 'data-table',
            title: '옮기기 전 상자별 물건 수',
            rowHead: '상자', valHead: '개수(개)',
            cols: boxes.map(function (b, i) { return { label: b, val: counts[i] }; }),
            totalVal: total
          },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, ans, [
            ko.w(boxes[srcIdx], '은/는') + ' ' + (counts[srcIdx] + move) + '개로 늘고, ' + ko.w(boxes[destIdx], '은/는') + ' ' + Math.max(1, counts[destIdx] - move) + '개로 줄어듦',
            '두 상자 모두 ' + move + '개씩 늘어나 합계가 커짐',
            '옮기기 전과 두 상자 개수가 그대로 같음'
          ]),
          answer: ans,
          answerDisplay: ans + ' (전체 합계 ' + total + '개 유지)',
          hints: [
            '물건을 꺼낸 ' + ko.w(boxes[srcIdx], '은/는') + ' ' + move + '개 줄고, 넣은 ' + ko.w(boxes[destIdx], '은/는') + ' ' + move + '개 늘어나요.',
            boxes[srcIdx] + ': ' + counts[srcIdx] + ' − ' + move + ' = ' + newSrc + '개, ' + boxes[destIdx] + ': ' + counts[destIdx] + ' + ' + move + ' = ' + newDest + '개예요!'
          ],
          explanation: '꺼낸 상자는 줄고(' + newSrc + '개) 넣은 상자는 늘어나며(' + newDest + '개), 전체 합계는 ' + total + '개로 변하지 않습니다.',
          parentTip: '잘못 분류된 물건을 옮길 때 나가는 상자는 줄고 들어오는 상자는 늘어나지만 전체 합계는 유지됨을 진단합니다.'
        };
      }
    },
    {
      id: 'u21_5_v3_sum_two_categories',
      lessonIds: ['2-1-u5-l4'],
      level: 3,
      family: 'f_result_read',
      patternType: 'extra-info',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const a = rng.int(4, 8), b = rng.int(5, 9), c = rng.int(3, 6), d = rng.int(2, 5);
        const ans = a + c;
        return {
          fp: 'u21_5_v3_s2c_' + a + '_' + b + '_' + c + '_' + d,
          lessonId: (ctx && ctx.lessonId) || '2-1-u5-l4',
          prompt: '과일을 종류별로 분류한 표입니다. <b>사과</b>와 <b>포도</b>를 합치면 모두 몇 개인가요?',
          visual: {
            type: 'data-table',
            title: '과일별 개수',
            rowHead: '과일', valHead: '개수(개)',
            cols: [{ label: '사과', val: a }, { label: '바나나', val: b }, { label: '포도', val: c }, { label: '딸기', val: d }],
            totalVal: a + b + c + d
          },
          inputType: 'keypad',
          answerUnit: '개',
          answer: String(ans),
          answerDisplay: ans + '개',
          hints: ['표에서 사과(' + a + '개)와 포도(' + c + '개)만 골라 더해요.', a + ' + ' + c + ' = ' + ans + '개예요.'],
          explanation: '사과(' + a + '개) + 포도(' + c + '개) = ' + ans + '개입니다.',
          parentTip: '여러 항목 중 질문이 요구하는 두 항목만 정확히 골라 더하는 표 읽기 연습입니다.'
        };
      }
    },
    {
      id: 'u21_5_v3_misc_bad_tally_count',
      lessonIds: ['2-1-u5-l3'],
      level: 3,
      family: 'f_tally_check',
      misconception: true,
      misconceptionCode: 'TALLY_BUNDLE_AS_4',
      patternType: 'error-diag',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const bundles = rng.pick([1, 2]);
        const rem = rng.int(1, 3);
        const realVal = bundles * 5 + rem;
        const wrongVal = bundles * 4 + rem;
        const other1 = rng.int(6, 9);
        const other2 = rng.int(5, 8);
        const ans = '한 묶음을 5개가 아닌 4개로 잘못 셈';
        return {
          fp: 'u21_5_v3_mbtc_' + bundles + '_' + rem,
          lessonId: (ctx && ctx.lessonId) || '2-1-u5-l3',
          prompt: H.withJosa(name, '이/가') + ' 표의 <b>플라스틱</b> 표시를 보고 <b>' + wrongVal + '개</b>라고 잘못 세었습니다(실제는 ' + realVal + '개). ' + H.withJosa(name, '이/가') + ' 어떤 실수를 했을까요?',
          visual: {
            type: 'tally-table',
            title: '재활용품 세기 표',
            headLabel: '종류',
            tallyHead: '세면서 표시하기 (한 묶음 = 5개)',
            showCountCol: false,
            rows: [
              { label: '플라스틱', count: realVal },
              { label: '캔', count: other1 },
              { label: '비닐', count: other2 }
            ]
          },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, ans, [
            '남은 막대 ' + rem + '개를 안 세었음',
            '캔과 비닐을 함께 더해서 셈',
            '한 묶음을 10개로 잘못 셈'
          ]),
          answer: ans,
          answerDisplay: ans + ' (실제 ' + realVal + '개)',
          hints: [
            '세로선 4개에 대각선 1개까지 합쳐서 한 묶음이 5개예요.',
            '대각선 1개를 빼고 4개로 세면 ' + wrongVal + '개가 되어 틀려요.'
          ],
          explanation: '가로지르는 대각선까지 포함해 한 묶음이 5개이므로, ' + bundles + '묶음과 낱개 ' + rem + '개는 ' + realVal + '개입니다.',
          parentTip: '5개 묶음 표시에서 대각선을 세지 않고 4개로 착각하는 대표 오개념을 진단합니다.'
        };
      }
    },
    {
      id: 'u21_5_p3_write_result_letter',
      lessonIds: ['2-1-u5-l4', '2-1-u5-l5'],
      level: 3,
      family: 'f_result_decision',
      paperOnly: true,
      patternType: 'repr-switch',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const sets = [
          {
            fp: 'pencil',
            title: '우리 반 친구들이 사용하는 연필',
            rowHead: '연필', valHead: '자루 수', unit: '자루',
            labels: ['육각 연필', '둥근 연필', '삼각 연필'],
            who: '문방구 주인',
            hintAct: '가장 많이 사용하는 연필을 더 많이 준비해 달라고 제안해 보세요.'
          },
          {
            fp: 'book',
            title: '나눔 독서 책 종류별 분류',
            rowHead: '책 종류', valHead: '권 수', unit: '권',
            labels: ['동화책', '과학책', '만화책'],
            who: '도서실 선생님',
            hintAct: '가장 많은 종류의 책을 놓을 칸을 더 넓게(많이) 준비하자고 제안해 보세요.'
          }
        ];
        const sc = rng.pick(sets);
        const vals = rng.shuffle([4, 7, 11]);
        const maxVal = Math.max.apply(null, vals);
        const best = sc.labels[vals.indexOf(maxVal)];
        return {
          fp: 'u21_5_p3_wrl_' + sc.fp + '_' + vals.join('-'),
          lessonId: (ctx && ctx.lessonId) || '2-1-u5-l4',
          paperOnly: true,
          sourceTag: '익힘 원형 · PDF 결과 제안 서술',
          prompt: '분류표를 보고 <b>가장 많은 항목</b>과 <b>그 이유를 넣어 ' + sc.who + '께 전하는 제안 글</b>을 써 보세요.',
          visual: {
            type: 'data-table',
            title: sc.title,
            rowHead: sc.rowHead, valHead: sc.valHead,
            cols: sc.labels.map(function (lb, i) { return { label: lb, val: vals[i] }; }),
            totalVal: vals[0] + vals[1] + vals[2]
          },
          inputType: 'paper-write',
          needsAnswerBox: true,
          answerPrefix: '가장 많은 항목:',
          writeLines: 2,
          writeLabel: sc.who + '께 보내는 제안 글',
          answer: best,
          answerDisplay: best + ' (' + maxVal + sc.unit + '로 가장 많으므로 더 많이 준비해 주세요.)',
          hints: ['표에서 숫자가 가장 큰 항목은 ' + best + '(' + maxVal + sc.unit + ')예요.', sc.hintAct],
          explanation: ko.w(best, '이/가') + ' ' + maxVal + sc.unit + '로 가장 많으므로 ' + ko.w(best, '을/를') + ' 더 많이 준비하는 것이 좋습니다.',
          scoringCriteria: '가장 많은 항목(' + best + ') 정확히 쓰고, 분류 결과를 근거로 더 많이 준비하자고 서술 시 정답',
          parentTip: '익힘 75쪽 2번 원형입니다. 분류 결과를 근거로 실생활 제안을 문장으로 써 보는 활동입니다.'
        };
      }
    },

    /* ==================== Lv.4 ★심화변형 (5종) ==================== */
    {
      id: 'u21_5_v4_valid_criteria_filter',
      lessonIds: ['2-1-u5-l1', '2-1-u5-l5'],
      level: 4,
      family: 'f_crit_logic',
      patternType: 'condition-filter',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const cases = [
          {
            fp: 'btn',
            target: '빨강·파랑·노랑 색깔의 원·사각형 단추 모음',
            ans: '모양 (원 / 사각형)',
            wrongs: [
              '색깔 (빨강 / 파랑) — 노랑 단추가 빠짐',
              '빨간색 단추와 원 모양 단추 — 빨간 원이 겹침',
              '예쁜 단추와 안 예쁜 단추 — 사람마다 다름'
            ],
            exp: '노랑이 빠지는 기준(누락), 빨간 원이 겹치는 기준(겹침), 사람마다 다른 기준(주관)은 모두 잘못되었으므로 ‘모양 (원 / 사각형)’만 옳습니다.'
          },
          {
            fp: 'sock',
            target: '줄무늬·점무늬·민무늬의 긴 양말·짧은 양말 모음',
            ans: '양말 길이 (긴 양말 / 짧은 양말)',
            wrongs: [
              '무늬 (줄무늬 / 점무늬) — 민무늬 양말이 빠짐',
              '긴 양말과 줄무늬 양말 — 긴 줄무늬가 겹침',
              '따뜻해 보이는 양말과 아닌 양말 — 사람마다 다름'
            ],
            exp: '민무늬가 빠지거나 긴 줄무늬가 겹치거나 주관적인 기준은 모두 잘못되었으므로 ‘양말 길이 (긴 양말 / 짧은 양말)’만 빠짐과 겹침이 없습니다.'
          }
        ];
        const sc = rng.pick(cases);
        return {
          fp: 'u21_5_v4_vcf_' + sc.fp,
          lessonId: (ctx && ctx.lessonId) || '2-1-u5-l1',
          sourceTag: '★심화 · 빠짐·겹침·객관 3조건 판별',
          prompt: '<b>' + sc.target + '</b>' + ko.j(sc.target, '을/를') + ' <b>빠짐없이, 겹침없이, 누가 나누어도 같게</b> 분류할 수 있는 올바른 기준은?',
          visual: {
            type: 'clue-box',
            title: '좋은 분류 기준의 3가지 조건',
            clues: ['① 어느 물건도 빠지지 않음', '② 한 물건이 두 상자에 겹치지 않음', '③ 사람마다 결과가 똑같음']
          },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, sc.ans, sc.wrongs),
          answer: sc.ans,
          answerDisplay: sc.ans,
          hints: ['빠지는 물건이 없는지, 양쪽에 겹치는 물건이 없는지, 사람마다 생각이 다르지 않은지 3가지를 모두 확인해요.'],
          explanation: sc.exp,
          parentTip: '좋은 분류 기준의 3조건(빠짐 없음 · 겹침 없음 · 객관성)을 종합해 판별하는 1차시 심화 문항입니다.'
        };
      }
    },
    {
      id: 'u21_5_v4_two_step_card_deduce',
      lessonIds: ['2-1-u5-l2', '2-1-u5-l5'],
      level: 4,
      family: 'f_two_step_cls',
      patternType: 'cross-inference',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const cases = [
          {
            fp: 'btn',
            title: '단추 카드 6개',
            kind: 'button',
            items: [
              { label: '㉠', color: 'red', shape: 'circle', holes: 2 },
              { label: '㉡', color: 'red', shape: 'circle', holes: 4 },
              { label: '㉢', color: 'red', shape: 'square', holes: 4 },
              { label: '㉣', color: 'blue', shape: 'circle', holes: 4 },
              { label: '㉤', color: 'blue', shape: 'square', holes: 2 },
              { label: '㉥', color: 'yellow', shape: 'triangle', holes: 4 }
            ],
            step1: '먼저 <b>색깔</b>로 나누어 <b>빨강 모둠</b>을 고릅니다.',
            step2: '빨강 모둠을 다시 <b>구멍의 수</b>로 나누어 <b>구멍 4개</b>를 고릅니다.',
            step3: '그중에서 <b>원 모양</b> 단추는 어느 것인가요?',
            ans: '㉡',
            wrongs: ['㉠', '㉢', '㉣'],
            exp: '빨강 모둠(㉠, ㉡, ㉢) → 구멍 4개(㉡, ㉢) → 원 모양 단추는 ㉡입니다.'
          },
          {
            fp: 'flag',
            title: '깃발 카드 6개',
            kind: 'flag',
            items: [
              { label: '㉠', color: 'blue', shape: 'triangle', pattern: 'stripe' },
              { label: '㉡', color: 'blue', shape: 'triangle', pattern: 'dot' },
              { label: '㉢', color: 'blue', shape: 'rect', pattern: 'dot' },
              { label: '㉣', color: 'red', shape: 'triangle', pattern: 'dot' },
              { label: '㉤', color: 'yellow', shape: 'rect', pattern: 'stripe' },
              { label: '㉥', color: 'green', shape: 'triangle', pattern: 'plain' }
            ],
            step1: '먼저 <b>모양</b>으로 나누어 <b>삼각형 모둠</b>을 고릅니다.',
            step2: '삼각형 모둠을 다시 <b>무늬</b>로 나누어 <b>점무늬</b>를 고릅니다.',
            step3: '그중에서 <b>파랑</b> 깃발은 어느 것인가요?',
            ans: '㉡',
            wrongs: ['㉠', '㉢', '㉣'],
            exp: '삼각형 모둠(㉠, ㉡, ㉣, ㉥) → 점무늬(㉡, ㉣) → 파랑 깃발은 ㉡입니다.'
          }
        ];
        const sc = rng.pick(cases);
        return {
          fp: 'u21_5_v4_2scd_' + sc.fp,
          lessonId: (ctx && ctx.lessonId) || '2-1-u5-l2',
          sourceTag: '★심화 · 차례로 기준 분류 기호 추론',
          prompt: sc.step1 + '<br/>' + sc.step2 + '<br/>' + sc.step3,
          visual: { type: 'classify-tagged-cards', title: sc.title, kind: sc.kind, cols: 3, items: sc.items },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, sc.ans, sc.wrongs),
          answer: sc.ans,
          answerDisplay: sc.ans,
          hints: ['한 단계씩 조건에 맞지 않는 카드를 손가락으로 가리며 좁혀 보세요.', sc.exp],
          explanation: sc.exp,
          parentTip: '여러 기준을 차례대로 적용해 후보를 좁혀 최종 카드 1장을 찾는 2차시 심화 분류 추론입니다.'
        };
      }
    },
    {
      id: 'u21_5_v4_2x2_chain_deduce',
      lessonIds: ['2-1-u5-l5'],
      level: 4,
      family: 'f_2x2_deduce',
      patternType: 'cross-inference',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const r1c1 = rng.int(2, 6);
        const r1c2 = rng.int(2, 6);
        const r2c1 = rng.int(2, 6);
        const r2c2 = rng.int(2, 6);
        const row1Tot = r1c1 + r1c2;
        const col1Tot = r1c1 + r2c1;
        const col2Tot = r1c2 + r2c2;
        const row2Tot = r2c1 + r2c2;
        return {
          fp: 'u21_5_v4_2cd_' + r1c1 + '_' + r1c2 + '_' + r2c1 + '_' + r2c2,
          lessonId: (ctx && ctx.lessonId) || '2-1-u5-l5',
          prompt: '색깔과 모양 두 가지 기준으로 분류한 표입니다. 가로와 세로의 합계를 차례로 이용해 <b>★</b>에 알맞은 수를 구해 보세요.',
          visual: {
            type: 'info-table',
            headers: ['색깔 / 모양', '원', '사각형', '합계'],
            rows: [
              ['빨간색', r1c1 + '개', '□', row1Tot + '개'],
              ['파란색', r2c1 + '개', '△', '★'],
              ['합계', col1Tot + '개', col2Tot + '개', '·']
            ]
          },
          inputType: 'keypad',
          answerUnit: '개',
          answer: String(row2Tot),
          answerDisplay: row2Tot + '개 (□=' + r1c2 + ', △=' + r2c2 + ')',
          hints: [
            '먼저 빨간 사각형 □ = ' + row1Tot + ' − ' + r1c1 + ' = ' + r1c2 + '개예요.',
            '다음 파란 사각형 △ = ' + col2Tot + ' − ' + r1c2 + ' = ' + r2c2 + '개이므로 ★ = ' + r2c1 + ' + ' + r2c2 + ' = ' + row2Tot + '개예요.'
          ],
          explanation: '□ = ' + r1c2 + '개, △ = ' + r2c2 + '개이므로 ★ = ' + r2c1 + ' + ' + r2c2 + ' = ' + row2Tot + '개입니다.',
          parentTip: '가로 합계와 세로 합계를 번갈아 사용해 빈칸 2개를 연쇄적으로 복원하는 3단계 심화 문항입니다.'
        };
      }
    },
    {
      id: 'u21_5_v4_merge_two_boxes',
      lessonIds: ['2-1-u5-l4', '2-1-u5-l5'],
      level: 4,
      family: 'f_merge_boxes',
      patternType: 'composite-interpret',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const a1 = rng.int(3, 6), b1 = rng.int(4, 7), c1 = rng.int(2, 5);
        const a2 = rng.int(4, 7), b2 = rng.int(2, 5), c2 = rng.int(3, 6);
        const sA = a1 + a2, sB = b1 + b2, sC = c1 + c2;
        const maxV = Math.max(sA, sB, sC);
        if ([sA, sB, sC].filter(function (v) { return v === maxV; }).length > 1) return null;
        const ans = sA === maxV ? '원' : (sB === maxV ? '삼각형' : '사각형');
        return {
          fp: 'u21_5_v4_mbox_' + a1 + b1 + c1 + '_' + a2 + b2 + c2,
          lessonId: (ctx && ctx.lessonId) || '2-1-u5-l5',
          prompt: '가 상자와 나 상자의 블록을 한곳에 모두 쏟아 다시 모양별로 분류했습니다. <b>가장 많은 모양</b>은 무엇인가요?',
          visual: {
            type: 'info-table',
            headers: ['상자', '원', '삼각형', '사각형'],
            rows: [
              ['가 상자', a1 + '개', b1 + '개', c1 + '개'],
              ['나 상자', a2 + '개', b2 + '개', c2 + '개']
            ]
          },
          inputType: 'choice',
          choices: rng.shuffle(['원', '삼각형', '사각형', '모두 같다']),
          answer: ans,
          answerDisplay: ans + ' (' + maxV + '개)',
          hints: [
            '모양마다 가 상자와 나 상자의 개수를 각각 더해요.',
            '원 ' + sA + '개, 삼각형 ' + sB + '개, 사각형 ' + sC + '개이므로 가장 많은 모양은 ' + ans + '이에요.'
          ],
          explanation: '합치면 원 ' + sA + '개, 삼각형 ' + sB + '개, 사각형 ' + sC + '개이므로 가장 많은 모양은 ' + ans + '입니다.',
          parentTip: '두 상자 자료를 항목별로 합친 뒤 순위를 비교하는 심화 문항입니다.'
        };
      }
    },
    {
      id: 'u21_5_v4_move_to_tie',
      lessonIds: ['2-1-u5-l5'],
      level: 4,
      family: 'f_move_tie',
      patternType: 'cross-inference',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const low = rng.int(3, 6);
        const move = rng.pick([2, 3]);
        const diff = move + move;
        const high = low + diff;
        const c3 = rng.int(4, 7);
        return {
          fp: 'u21_5_v4_mtie_' + high + '_' + low,
          lessonId: (ctx && ctx.lessonId) || '2-1-u5-l5',
          prompt: '구슬을 색깔별로 분류했더니 빨강 <b>' + high + '개</b>, 파랑 <b>' + low + '개</b>, 노랑 <b>' + c3 + '개</b>였습니다. 빨강 구슬 중 몇 개를 파랑 구슬로 바꾸면 빨강과 파랑의 개수가 <b>똑같아질까요</b>?',
          visual: {
            type: 'compare-bar',
            bars: [
              { label: '빨강', value: high, text: high + '개' },
              { label: '파랑', value: low, text: low + '개' },
              { label: '노랑', value: c3, text: c3 + '개' }
            ],
            diff: { fromIdx: 0, toIdx: 1, label: '차이 ' + diff + '개' }
          },
          inputType: 'keypad',
          answerUnit: '개',
          answer: String(move),
          answerDisplay: move + '개 (둘 다 ' + (low + move) + '개)',
          hints: [
            '빨강(' + high + '개)과 파랑(' + low + '개)의 차이는 ' + diff + '개예요.',
            '차이의 절반인 ' + move + '개를 바꾸면 둘 다 ' + (low + move) + '개로 같아져요.'
          ],
          explanation: '차이 ' + diff + '개의 절반인 ' + move + '개를 바꾸면 빨강과 파랑이 모두 ' + (low + move) + '개로 같아집니다.',
          parentTip: '‘차이의 절반을 옮긴다’는 사고력 원리를 분류표 비교에 적용해 보세요.'
        };
      }
    }
  ]);
})(window);
