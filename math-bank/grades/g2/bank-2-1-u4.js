/* =========================================================
   grades/g2/bank-2-1-u4.js · 2학년 1학기 4단원 [길이 재기 (cm)] 정석 Lv.1~2 (24종)
   - 2022 개정 2-1 교과서(90~115쪽) & 수학익힘(53~66쪽) 원형 완전 복원
   - 구조화 분리: 정석 Lv.3~4는 bank-2-1-u4-lv34.js, 변형·PDF전용은 variants/2-1-u4-*.js
   - 선행 금지: m(미터), mm, km, 소수 표기, 곱셈·나눗셈 기호 금지 (cm와 약 ○ cm만 사용)
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  const ko = MathBank.ko;

  const NAMES = ['지아', '수찬', '민준', '서연', '하윤', '도윤', '재이', '시우', '연우', '세미', '혜린', '슬기'];

  function uniqueChoices(rng, correct, candidates) {
    const set = [String(correct)];
    (candidates || []).forEach(function (c) {
      const s = String(c == null ? '' : c).trim();
      if (s && set.indexOf(s) === -1 && set.length < 4) set.push(s);
    });
    return rng.shuffle(set);
  }

  function pickTwoNames(rng) {
    const arr = rng.shuffle(NAMES.slice());
    return [arr[0], arr[1]];
  }

  const templates = [
    /* ======================== LV.1 기본·개념 (11종) ======================== */
    {
      id: 'u21_4_lv1_indirect_compare_method',
      lessonIds: ['2-1-u4-l1'],
      level: 1,
      family: 'f_indirect_method',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const scenarios = [
          { fp: 'door_board', q: '<b>교실 문</b>과 <b>칠판의 가로 길이</b>를 직접 맞댈 수 없을 때, 비교하는 가장 알맞은 방법은?' },
          { fp: 'leaves', q: '서로 다른 나무에 달린 <b>두 나뭇잎의 길이</b>를 따지 않고 비교하는 가장 알맞은 방법은?' },
          { fp: 'desks', q: '멀리 떨어진 <b>두 무거운 책상의 가로 길이</b>를 옮기지 않고 비교하는 가장 알맞은 방법은?' },
          { fp: 'window', q: '<b>교실 창문의 가로와 세로 길이</b>를 직접 맞댈 수 없을 때, 비교하는 가장 알맞은 방법은?' }
        ];
        const sc = rng.pick(scenarios);
        const ans = '종이띠나 끈에 본떠 비교';
        return {
          fp: 'u21_4_ind_' + sc.fp,
          lessonId: (ctx && ctx.lessonId) || '2-1-u4-l1',
          sourceTag: '교과서 개념',
          prompt: sc.q,
          visual: {
            type: 'clue-box',
            title: '직접 맞댈 수 없을 때',
            clues: ['물건을 옮기지 않고 정확하게 길이를 비교해요.']
          },
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, [
            '멀리서 눈으로만 짐작',
            '손으로 들어 무게 비교',
            '물건의 색깔로 비교'
          ]),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '종이띠나 끈처럼 옮길 수 있는 것에 두 길이를 그대로 본떠요.',
            '본뜬 두 종이띠의 한쪽 끝을 맞추어 비교하면 정확해요.'
          ],
          explanation: '직접 맞댈 수 없는 물건은 종이띠나 끈에 길이를 본뜬 뒤 한쪽 끝을 맞추어 비교합니다.',
          parentTip: '교과서 94~95쪽·익힘 54쪽 1번의 간접 비교 원리를 일상 물건과 연결해 확인해 주세요.'
        };
      }
    },
    {
      id: 'u21_4_lv1_strip_order_3',
      lessonIds: ['2-1-u4-l1'],
      level: 1,
      family: 'f_visual_compare',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const labels = ['가', '나', '다'];
        const vals = rng.shuffle([28, 56, 86]);
        const pairs = labels.map(function (lb, i) { return { label: lb, val: vals[i] }; });
        const askShortFirst = rng.bool();
        const sorted = pairs.slice().sort(function (x, y) { return askShortFirst ? (x.val - y.val) : (y.val - x.val); });
        const ans = sorted.map(function (p) { return p.label; }).join(' ');
        const ansDisp = sorted.map(function (p) { return p.label; }).join(' → ');
        return {
          fp: 'u21_4_stord_' + vals.join('-') + '_' + (askShortFirst ? 's' : 'l'),
          lessonId: (ctx && ctx.lessonId) || '2-1-u4-l1',
          sourceTag: '익힘 핵심개념',
          prompt: '종이띠로 본뜬 세 길이 <b>가, 나, 다</b>를 <b>' + (askShortFirst ? '짧은 것부터' : '긴 것부터') + '</b> 차례대로 기호를 써 보세요.',
          visual: {
            type: 'compare-bar',
            bars: pairs.map(function (p) { return { label: p.label, value: p.val, text: '' }; })
          },
          inputType: 'chip-pad',
          chips: labels.slice(),
          chipSeparator: ' ',
          answer: ans,
          answerDisplay: ansDisp,
          hints: [
            '왼쪽 끝이 모두 똑같이 맞추어져 있어요.',
            '오른쪽 끝을 보고 ' + (askShortFirst ? '가장 짧은 띠부터' : '가장 긴 띠부터') + ' 차례로 찾아요.'
          ],
          explanation: (askShortFirst ? '짧은 것부터' : '긴 것부터') + ' 차례대로 나열하면 ' + ansDisp + '입니다.',
          parentTip: '익힘 54~55쪽 2~3번처럼 숫자 없이 종이띠의 오른쪽 끝을 시각적으로 비교하는 연습입니다.'
        };
      }
    },
    {
      id: 'u21_4_lv1_align_start_why',
      lessonIds: ['2-1-u4-l1'],
      level: 1,
      family: 'f_indirect_method',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const askHow = rng.bool();
        if (askHow) {
          const ans = '두 막대의 한쪽 끝을 똑같이 맞춤';
          return {
            fp: 'u21_4_asw_how',
            lessonId: (ctx && ctx.lessonId) || '2-1-u4-l1',
            sourceTag: '교과서 원리 · 끝 맞추기',
            prompt: '그림처럼 두 막대 가, 나의 길이를 바로 비교하려면 먼저 어떻게 놓아야 할까요?',
            visual: {
              type: 'string-compare',
              mode: 'staggered-bars',
              maxGrid: 10,
              showGrid: false,
              bars: [
                { label: '가', start: 0, length: 6 },
                { label: '나', start: 3, length: 5 }
              ],
              caption: '두 막대의 왼쪽 끝이 어긋나 있어요.'
            },
            inputType: 'choice',
            choices: uniqueChoices(rng, ans, [
              '오른쪽 끝이 더 나온 쪽을 긴 것으로 정함',
              '색깔이 더 진한 막대를 긴 것으로 정함',
              '두 막대를 멀리 떨어뜨려 놓음'
            ]),
            answer: ans,
            answerDisplay: ans,
            hints: ['출발 위치가 다르면 오른쪽 끝만 보고 길이를 정확히 알 수 없어요.', '두 막대의 한쪽 끝을 똑같이 맞춘 뒤 반대쪽 끝을 비교해야 해요.'],
            explanation: '길이를 직접 비교할 때는 두 물건의 한쪽 끝을 똑같이 맞춘 뒤 반대쪽 끝을 비교해야 정확합니다.',
            parentTip: '직접 비교의 핵심 조건인 ‘한쪽 끝 맞추기’ 원리를 그림으로 확인해 주세요.'
          };
        }
        const ans = '왼쪽 끝이 맞지 않아 정확히 알 수 없음';
        return {
          fp: 'u21_4_asw_why',
          lessonId: (ctx && ctx.lessonId) || '2-1-u4-l1',
          sourceTag: '교과서 원리 · 끝 맞추기',
          prompt: '그림을 보고 “오른쪽 끝이 더 나온 나 막대가 더 길다”라고 말하면 잘못된 까닭은 무엇인가요?',
          visual: {
            type: 'string-compare',
            mode: 'staggered-bars',
            maxGrid: 10,
            showGrid: false,
            bars: [
              { label: '가', start: 0, length: 6 },
              { label: '나', start: 3, length: 5 }
            ],
            caption: '두 막대의 시작 위치가 서로 달라요.'
          },
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, [
            '두 막대의 색깔이 달라서',
            '막대가 2개밖에 없어서',
            '왼쪽 끝보다 오른쪽 끝이 더 중요해서'
          ]),
          answer: ans,
          answerDisplay: ans,
          hints: ['가 막대와 나 막대의 왼쪽 시작 위치가 같은지 보세요.', '시작 위치가 어긋나 있으므로 오른쪽 끝만 보고 비교하면 안 돼요.'],
          explanation: '왼쪽 끝이 똑같이 맞추어져 있지 않으면 오른쪽 끝 위치만 보고 어느 쪽이 더 긴지 판단할 수 없습니다.',
          parentTip: '1차시 길이 비교의 기초인 출발선 정렬 원리를 스스로 설명하게 해 주세요.'
        };
      }
    },
    {
      id: 'u21_4_lv1_clip_count',
      lessonIds: ['2-1-u4-l2', '2-1-u4-l7'],
      level: 1,
      family: 'f_unit_count',
      drillEligible: true,
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const cnt = rng.int(3, 8);
        const unitName = rng.pick(['클립', '지우개']);
        const objLabel = rng.pick(['연필', '크레파스', '리본', '색연필']);
        return {
          fp: 'u21_4_cc_' + unitName + '_' + objLabel + '_' + cnt,
          lessonId: (ctx && ctx.lessonId) || '2-1-u4-l2',
          sourceTag: '교과서 개념',
          prompt: '<b>' + objLabel + '</b>의 길이는 <b>' + unitName + '</b> 몇 개의 길이와 같나요?',
          visual: { type: 'clip-measure', count: cnt, unitName: unitName, objLabel: objLabel },
          inputType: 'keypad',
          answerUnit: '개',
          answer: String(cnt),
          answerDisplay: cnt + '개',
          hints: [
            objLabel + ' 아래에 나란히 놓인 ' + unitName + '의 개수를 왼쪽부터 세어 보세요.',
            '모두 ' + cnt + '개예요.'
          ],
          explanation: objLabel + ' 아래에 ' + ko.w(unitName, '이/가') + ' ' + cnt + '개 놓여 있으므로 ' + unitName + ' ' + cnt + '개의 길이와 같습니다.',
          parentTip: '임의 단위로 잴 때는 단위끼리 빈틈이나 겹침 없이 일직선으로 놓아야 합니다.'
        };
      }
    },
    {
      id: 'u21_4_lv1_body_unit_pick',
      lessonIds: ['2-1-u4-l2'],
      level: 1,
      family: 'f_body_unit',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const qs = [
          { fp: 'span_def', q: '엄지손가락과 검지손가락을 완전히 펴서 벌렸을 때의 길이를 무엇이라고 하나요?', ans: '한 뼘', wrong: ['한 발자국', '한 걸음', '손톱 너비'] },
          { fp: 'arm_def', q: '양팔을 양옆으로 쭉 벌렸을 때 양손 끝 사이의 길이를 무엇이라고 하나요?', ans: '양팔 벌린 길이', wrong: ['한 뼘', '발 길이', '손톱 너비'] },
          { fp: 'small_obj', q: '공책이나 필통처럼 작은 물건의 길이를 몸으로 재기에 알맞은 단위는?', ans: '한 뼘', wrong: ['양팔 벌린 길이', '한 걸음', '발걸음'] }
        ];
        const it = rng.pick(qs);
        return {
          fp: 'u21_4_body_' + it.fp,
          lessonId: (ctx && ctx.lessonId) || '2-1-u4-l2',
          sourceTag: '교과서 개념',
          prompt: it.q,
          inputType: 'choice',
          choices: uniqueChoices(rng, it.ans, it.wrong),
          answer: it.ans,
          answerDisplay: it.ans,
          hints: [
            '교과서에서 배운 몸의 길이 단위(한 뼘, 발 길이, 양팔 벌린 길이)를 떠올려 보세요.',
            '정답은 ‘' + it.ans + '’이에요.'
          ],
          explanation: '‘' + it.ans + '’에 대한 바른 설명입니다.',
          parentTip: '아이와 직접 한 뼘(엄지~검지)과 양팔 벌린 길이를 펴 보며 몸 단위를 익혀 주세요.'
        };
      }
    },
    {
      id: 'u21_4_lv1_cm_concept',
      lessonIds: ['2-1-u4-l3'],
      level: 1,
      family: 'f_cm_unit',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const qs = [
          { fp: 'read', q: '<b>1 cm</b>를 바르게 읽은 것을 고르세요.', ans: '1센티미터', wrong: ['1센치', '1센티', '10센티미터'] },
          { fp: 'std', q: '누가 재어도 길이가 똑같이 나오도록 정한 표준 단위는 무엇인가요?', ans: '1 cm', wrong: ['내 한 뼘', '친구 발걸음', '지우개 1개'] },
          { fp: 'why', q: '친구마다 3뼘으로 자른 끈의 길이가 서로 다른 까닭은 무엇인가요?', ans: '한 뼘 길이가 달라서', wrong: ['끈 색깔이 달라서', '가위가 서로 달라서', '3번을 잘못 세어서'] }
        ];
        const it = rng.pick(qs);
        return {
          fp: 'u21_4_con_' + it.fp,
          lessonId: (ctx && ctx.lessonId) || '2-1-u4-l3',
          sourceTag: '교과서 개념',
          prompt: it.q,
          inputType: 'choice',
          choices: uniqueChoices(rng, it.ans, it.wrong),
          answer: it.ans,
          answerDisplay: it.ans,
          hints: [
            '사람마다 손 크기가 다르므로 모두 똑같이 잴 수 있는 표준 단위 1 cm를 써요.',
            '1 cm는 ‘1센티미터’라고 읽어요.'
          ],
          explanation: '사람마다 몸의 길이가 다르기 때문에 모두가 똑같이 잴 수 있는 표준 단위 1 cm(1센티미터)를 사용합니다.',
          parentTip: '교과서 100~102쪽의 표준 단위 1 cm 필요성과 바른 읽기를 함께 확인해 주세요.'
        };
      }
    },
    {
      id: 'u21_4_lv1_1cm_count_equiv',
      lessonIds: ['2-1-u4-l3', '2-1-u4-l7'],
      level: 1,
      family: 'f_cm_unit',
      drillEligible: true,
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const n = rng.int(3, 15);
        const askCount = rng.bool();
        if (askCount) {
          return {
            fp: 'u21_4_1eq_c_' + n,
            lessonId: (ctx && ctx.lessonId) || '2-1-u4-l3',
            sourceTag: '익힘 핵심개념',
            prompt: '<b>' + n + ' cm</b>는 <b>1 cm</b>가 몇 번인 길이인가요?',
            visual: { type: 'formula-card', html: '<b>' + n + ' cm = 1 cm가</b> <span class="inline-blank"></span> <b>번</b>' },
            inputType: 'keypad',
            answerUnit: '번',
            answer: String(n),
            answerDisplay: n + '번',
            hints: ['1 cm가 1번이면 1 cm예요.', n + ' cm는 1 cm가 ' + n + '번인 길이예요.'],
            explanation: n + ' cm는 1 cm가 ' + n + '번인 길이입니다.',
            parentTip: '익힘 58쪽 2번처럼 cm 길이와 ‘1 cm가 몇 번’인지 양방향으로 바꾸어 보세요.'
          };
        }
        return {
          fp: 'u21_4_1eq_l_' + n,
          lessonId: (ctx && ctx.lessonId) || '2-1-u4-l3',
          sourceTag: '익힘 핵심개념',
          prompt: '<b>1 cm</b>가 <b>' + n + '번</b>인 길이는 몇 cm인가요?',
          visual: { type: 'formula-card', html: '<b>1 cm가 ' + n + '번 =</b> <span class="inline-blank"></span> <b>cm</b>' },
          inputType: 'keypad',
          answerUnit: 'cm',
          answer: String(n),
          answerDisplay: n + ' cm',
          hints: ['1 cm가 1번이면 1 cm예요.', '1 cm가 ' + n + '번이면 ' + n + ' cm예요.'],
          explanation: '1 cm가 ' + n + '번인 길이는 ' + n + ' cm입니다.',
          parentTip: '1 cm가 여러 번 모인 길이로 cm의 양감을 길러 주세요.'
        };
      }
    },
    {
      id: 'u21_4_lv1_read_1cm_zero',
      lessonIds: ['2-1-u4-l4', '2-1-u4-l7'],
      level: 1,
      family: 'f_ruler_zero',
      drillEligible: true,
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const len = rng.int(3, 11);
        const objs = [
          { name: '연필', shape: 'pencil', col: '#F97316', st: '#C2410C' },
          { name: '지우개 띠', shape: 'bar', col: '#3B82F6', st: '#1D4ED8' },
          { name: '크레파스', shape: 'bar', col: '#EC4899', st: '#BE185D' },
          { name: '색연필', shape: 'pencil', col: '#10B981', st: '#047857' }
        ];
        const obj = rng.pick(objs);
        return {
          fp: 'u21_4_r0_' + obj.name + '_' + len,
          lessonId: (ctx && ctx.lessonId) || '2-1-u4-l4',
          sourceTag: '교과서 개념',
          prompt: '자로 잰 <b>' + obj.name + '</b>의 길이는 몇 cm인가요?',
          visual: {
            type: 'ruler-measure',
            minVal: 0, maxVal: 12, step: 1,
            startVal: 0, endVal: len,
            objShape: obj.shape, objColor: obj.col, objStroke: obj.st, objLabel: obj.name
          },
          inputType: 'keypad',
          answerUnit: 'cm',
          answer: String(len),
          answerDisplay: len + ' cm',
          hints: ['왼쪽 끝이 눈금 0에 맞추어져 있어요.', '오른쪽 끝이 가리키는 눈금을 읽으면 ' + len + ' cm예요.'],
          explanation: '눈금 0부터 ' + len + '까지이므로 길이는 ' + len + ' cm입니다.',
          parentTip: '눈금 0에 맞추어 재고 반대쪽 끝 눈금을 읽는 기본 측정 연습입니다.'
        };
      }
    },
    {
      id: 'u21_4_lv1_approx_ruler',
      lessonIds: ['2-1-u4-l5', '2-1-u4-l7'],
      level: 1,
      family: 'f_approx_read',
      drillEligible: true,
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const base = rng.int(3, 9);
        const nearHigh = rng.bool();
        const endPos = nearHigh ? (base + 0.82) : (base + 0.18);
        const target = nearHigh ? (base + 1) : base;
        const ans = '약 ' + target + ' cm';
        const objName = rng.pick(['크레파스', '종이띠', '나뭇가지', '지우개']);
        return {
          fp: 'u21_4_apr_' + base + '_' + (nearHigh ? 'h' : 'l'),
          lessonId: (ctx && ctx.lessonId) || '2-1-u4-l5',
          sourceTag: '교과서 개념',
          prompt: '자로 잰 <b>' + objName + '</b>의 길이는 <b>약 몇 cm</b>인지 고르세요.',
          visual: {
            type: 'ruler-measure',
            minVal: 0, maxVal: 12, step: 1,
            startVal: 0, endVal: endPos,
            objShape: 'bar', objColor: '#EC4899', objStroke: '#BE185D', objLabel: objName
          },
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, [
            '약 ' + (nearHigh ? base : base + 1) + ' cm',
            '약 ' + (target + 2) + ' cm',
            '약 ' + Math.max(1, target - 2) + ' cm'
          ]),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '눈금 사이에 끝이 있으면 더 가까운 쪽 눈금으로 ‘약 ○ cm’라고 읽어요.',
            '오른쪽 끝이 눈금 ' + target + '에 더 가까우므로 ' + ans + '예요.'
          ],
          explanation: '오른쪽 끝이 눈금 ' + target + '에 더 가까우므로 ' + ans + '라고 읽습니다.',
          parentTip: '2학년 1학기에서는 1 cm보다 작은 단위 대신 가까운 눈금으로 ‘약 ○ cm’라고 읽습니다.'
        };
      }
    },
    {
      id: 'u21_4_lv1_approx_rule_ox',
      lessonIds: ['2-1-u4-l5'],
      level: 1,
      family: 'f_approx_reason',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const askWrong = rng.bool();
        if (askWrong) {
          const ans = '먼 쪽의 눈금 숫자를 읽음';
          return {
            fp: 'u21_4_arox_w',
            lessonId: (ctx && ctx.lessonId) || '2-1-u4-l5',
            sourceTag: '익힘 원형 · 약 ○ cm 원리',
            prompt: '물건의 끝이 자의 눈금 사이에 놓였을 때 길이를 읽는 방법으로 <b>잘못된 것</b>을 고르세요.',
            inputType: 'choice',
            choices: uniqueChoices(rng, ans, [
              '가까운 쪽의 눈금 숫자를 읽음',
              '숫자 앞에 ‘약’을 붙여 말함',
              '실제 길이가 조금 달라도 같은 약 ○ cm일 수 있음'
            ]),
            answer: ans,
            answerDisplay: ans,
            hints: ['눈금과 눈금 사이에 끝이 있으면 더 가까운 쪽 숫자를 읽고 앞에 ‘약’을 붙여요.', '잘못된 설명은 ‘' + ans + '’이에요.'],
            explanation: '길이가 자의 눈금 사이에 있을 때는 가까운 쪽의 눈금 숫자를 읽고 숫자 앞에 ‘약’을 붙여 말합니다.',
            parentTip: '익힘 63쪽 4번 원형입니다. ‘가까운 쪽 눈금 + 약 붙이기’ 약속을 확실히 정리해 주세요.'
          };
        }
        const ans = '가까운 쪽 숫자를 읽고 ‘약’을 붙임';
        return {
          fp: 'u21_4_arox_r',
          lessonId: (ctx && ctx.lessonId) || '2-1-u4-l5',
          sourceTag: '익힘 원형 · 약 ○ cm 원리',
          prompt: '두 나뭇가지의 실제 길이가 조금 다른데도 모두 <b>약 9 cm</b>라고 말하는 까닭으로 알맞은 것은?',
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, [
            '먼 쪽 숫자를 읽고 ‘약’을 붙임',
            '항상 작은 쪽 눈금만 읽음',
            '자의 눈금 0을 안 맞추고 잼'
          ]),
          answer: ans,
          answerDisplay: ans,
          hints: ['9 cm보다 조금 짧거나 조금 길어도 9에 가장 가까우면 모두 약 9 cm예요.', '정답은 ‘' + ans + '’이에요.'],
          explanation: '길이가 자의 눈금 사이에 있을 때 가까운 쪽 숫자를 읽고 ‘약’을 붙여 말하므로 실제 길이가 조금 달라도 모두 약 9 cm가 될 수 있습니다.',
          parentTip: '교과서 109쪽·익힘 63쪽 4번 원형으로 ‘약 ○ cm’의 뜻을 짚어 주세요.'
        };
      }
    },
    {
      id: 'u21_4_lv1_benchmark_1_5_10',
      lessonIds: ['2-1-u4-l6'],
      level: 1,
      family: 'f_estimate_sense',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const cases = [
          { fp: 'b1', len: '약 1 cm', ans: '엄지손톱의 너비', wrongs: ['새 지우개의 긴 쪽', '딱풀 하나의 길이', '수학책의 세로 길이'] },
          { fp: 'b5', len: '약 5 cm', ans: '새 지우개의 긴 쪽', wrongs: ['엄지손톱의 너비', '딱풀 하나의 길이', '새 연필 한 자루'] },
          { fp: 'b10', len: '약 10 cm', ans: '딱풀 하나의 길이', wrongs: ['엄지손톱의 너비', '새 지우개의 긴 쪽', '교실 칠판의 가로'] }
        ];
        const sc = rng.pick(cases);
        return {
          fp: 'u21_4_bm1510_' + sc.fp,
          lessonId: (ctx && ctx.lessonId) || '2-1-u4-l6',
          sourceTag: '교과서 110~111쪽 원형 · 기준 길이',
          prompt: '어림할 때 기준이 되는 길이 <b>' + sc.len + '</b>에 가장 가까운 물건이나 몸의 부분은 어느 것인가요?',
          visual: { type: 'clue-box', title: '어림 기준 찾기', clues: ['기준 길이: <b>' + sc.len + '</b>'] },
          inputType: 'choice',
          choices: uniqueChoices(rng, sc.ans, sc.wrongs),
          answer: sc.ans,
          answerDisplay: sc.ans,
          hints: ['교과서 대표 어림 기준은 엄지손톱 너비(약 1 cm), 지우개(약 5 cm), 딱풀(약 10 cm)이에요.'],
          explanation: sc.len + '에 가장 가까운 기준은 ‘' + sc.ans + '’입니다.',
          parentTip: '교과서 110~111쪽처럼 1 cm·5 cm·10 cm 기준을 머릿속에 익혀 두면 어떤 물건도 정확히 어림할 수 있습니다.'
        };
      }
    },

    /* ======================== LV.2 핵심 유형 (13종) ======================== */
    {
      id: 'u21_4_lv2_ref_bar_compare',
      lessonIds: ['2-1-u4-l1'],
      level: 2,
      family: 'f_visual_compare',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const refVal = 58;
        const labels = ['가', '나', '다'];
        const askLonger = rng.bool();
        const wantPair = rng.bool();
        const vals = askLonger
          ? (wantPair ? [32, 76, 88] : [30, 42, 86])
          : (wantPair ? [28, 42, 84] : [30, 76, 88]);
        const shuffledVals = rng.shuffle(vals.slice());
        const items = labels.map(function (lb, i) { return { label: lb, val: shuffledVals[i] }; });
        const matchLabels = items.filter(function (it) { return askLonger ? (it.val > refVal) : (it.val < refVal); }).map(function (it) { return it.label; });
        const ans = matchLabels.join(', ');
        const allOpts = wantPair ? ['가, 나', '가, 다', '나, 다', '가, 나, 다'] : ['가', '나', '다', '없다'];
        const fills = ['#FDE68A', '#FBCFE8', '#A7F3D0'];
        const strokes = ['#D97706', '#DB2777', '#059669'];
        const bars = [{ label: '기준 막대', value: refVal, text: '', fill: '#BFDBFE', color: '#2563EB' }]
          .concat(items.map(function (it, idx) {
            return { label: it.label, value: it.val, text: '', fill: fills[idx], color: strokes[idx] };
          }));
        return {
          fp: 'u21_4_refc_' + shuffledVals.join('-') + '_' + (askLonger ? 'l' : 's') + '_' + (wantPair ? '2' : '1'),
          lessonId: (ctx && ctx.lessonId) || '2-1-u4-l1',
          sourceTag: '익힘 핵심유형',
          prompt: '종이띠로 본뜬 길이입니다. <b>기준 막대</b>보다 더 <b>' + (askLonger ? '긴' : '짧은') + '</b> 것을 ' + (wantPair ? '모두 ' : '') + '고르세요.',
          visual: { type: 'compare-bar', bars: bars },
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, allOpts),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '맨 위 기준 막대의 오른쪽 끝과 가, 나, 다의 오른쪽 끝을 비교해 보세요.',
            '기준 막대보다 더 ' + (askLonger ? '긴' : '짧은') + ' 것은 ' + ans + '입니다.'
          ],
          explanation: '기준 막대보다 더 ' + (askLonger ? '긴' : '짧은') + ' 것은 ' + ans + '입니다.',
          parentTip: '익힘 55쪽 4번(놀이 기구 키 비교)처럼 기준 막대와 여러 대상을 간접 비교하는 유형입니다.'
        };
      }
    },
    {
      id: 'u21_4_lv2_curved_vs_straight',
      lessonIds: ['2-1-u4-l1'],
      level: 2,
      family: 'f_length_conserve',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const curvedIdx = rng.bool() ? 0 : 1;
        const askLonger = rng.bool();
        const labels = ['가 끈', '나 끈'];
        const curvedLabel = labels[curvedIdx];
        const straightLabel = labels[1 - curvedIdx];
        const ans = askLonger ? curvedLabel : straightLabel;
        return {
          fp: 'u21_4_cvs_' + curvedIdx + '_' + (askLonger ? 'l' : 's'),
          lessonId: (ctx && ctx.lessonId) || '2-1-u4-l1',
          sourceTag: '교과서 · 길이 보존',
          prompt: '양쪽 끝 위치가 똑같이 맞춰진 두 끈을 똑바로 폈을 때, 실제로 더 <b>' + (askLonger ? '긴' : '짧은') + '</b> 끈은 어느 것인가요?',
          visual: {
            type: 'string-compare',
            mode: 'curved-vs-straight',
            curvedIdx: curvedIdx,
            labels: labels,
            caption: '두 끈의 양쪽 끝은 같은 세로선에 놓여 있어요.'
          },
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, ['가 끈', '나 끈', '길이가 같다', '알 수 없다']),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '양쪽 끝 위치가 같아도 구불구불한 끈을 팽팽하게 펴면 훨씬 길어져요.',
            '따라서 ' + ko.w(curvedLabel, '이/가') + ' 더 길고 ' + ko.w(straightLabel, '이/가') + ' 더 짧아요.'
          ],
          explanation: '양쪽 끝이 같더라도 구부러진 ' + ko.w(curvedLabel, '을/를') + ' 펴면 곧은 ' + straightLabel + '보다 더 길어지므로 더 ' + (askLonger ? '긴' : '짧은') + ' 끈은 ' + ans + '입니다.',
          parentTip: '끝 위치만 보고 길이가 같다고 착각하기 쉬운 길이 보존 개념을 짚어 주세요.'
        };
      }
    },
    {
      id: 'u21_4_lv2_dual_unit_measure',
      lessonIds: ['2-1-u4-l2', '2-1-u4-l7'],
      level: 2,
      family: 'f_unit_count',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const pairs = [
          { topCnt: 6, botCnt: 3 },
          { topCnt: 8, botCnt: 4 },
          { topCnt: 6, botCnt: 2 },
          { topCnt: 9, botCnt: 3 },
          { topCnt: 4, botCnt: 2 }
        ];
        const p = rng.pick(pairs);
        const objLabel = rng.pick(['색연필', '연필', '붓', '리본']);
        return {
          fp: 'u21_4_dual_' + objLabel + '_' + p.topCnt + '_' + p.botCnt,
          lessonId: (ctx && ctx.lessonId) || '2-1-u4-l2',
          sourceTag: '교과서 원형 · 두 단위 측정',
          prompt: '<b>' + objLabel + '</b>의 길이는 <b>클립</b>으로 몇 번, <b>지우개</b>로 몇 번인지 각각 써넣으세요.',
          visual: {
            type: 'clip-measure',
            mode: 'dual-unit',
            objLabel: objLabel,
            topUnitName: '클립',
            topCount: p.topCnt,
            bottomUnitName: '지우개',
            bottomCount: p.botCnt
          },
          inputType: 'multi-slot',
          slots: [
            { id: 'clip', label: '클립(번)', maxLen: 2 },
            { id: 'eraser', label: '지우개(번)', maxLen: 2 }
          ],
          answer: [String(p.topCnt), String(p.botCnt)],
          answerDisplay: '클립 ' + p.topCnt + '번, 지우개 ' + p.botCnt + '번',
          hints: [
            '위쪽 클립과 아래쪽 지우개의 개수를 각각 세어 보세요.',
            '클립은 ' + p.topCnt + '번, 지우개는 ' + p.botCnt + '번이에요.'
          ],
          explanation: objLabel + '의 길이는 클립으로 ' + p.topCnt + '번, 지우개로 ' + p.botCnt + '번입니다.',
          parentTip: '교과서 112쪽 2번 원형입니다. 같은 물건이라도 단위가 길수록 잰 횟수가 적음을 함께 확인해 주세요.'
        };
      }
    },
    {
      id: 'u21_4_lv2_single_unit_estimate',
      lessonIds: ['2-1-u4-l2'],
      level: 2,
      family: 'f_visual_estimate',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const ratio = rng.pick([3, 4, 5]);
        const unitName = rng.pick(['종이집게', '지우개']);
        const objLabel = rng.pick(['붓', '색연필', '풀통', '리본']);
        const ans = '약 ' + ratio + '번';
        const wrongPool = [
          '약 ' + Math.max(1, ratio - 2) + '번',
          '약 ' + (ratio + 3) + '번',
          '약 ' + (ratio + 5) + '번',
          '약 1번'
        ];
        return {
          fp: 'u21_4_sest_' + unitName + '_' + ratio,
          lessonId: (ctx && ctx.lessonId) || '2-1-u4-l2',
          sourceTag: '익힘 원형 · 단위 어림',
          prompt: '그림을 보고 <b>' + objLabel + '</b>의 길이는 <b>' + unitName + '</b>로 몇 번쯤인지 가장 알맞은 것을 고르세요.',
          visual: {
            type: 'clip-measure',
            mode: 'single-estimate',
            ratio: ratio,
            unitName: unitName,
            objLabel: objLabel,
            caption: '기준 단위 1개: ' + unitName
          },
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, wrongPool),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '아래 놓인 ' + unitName + ' 1개의 길이가 ' + objLabel + ' 안에 몇 번 들어갈지 눈으로 이어 보세요.',
            '약 ' + ratio + '번쯤 들어가요.'
          ],
          explanation: unitName + ' 1개의 길이를 빈틈없이 이어 놓으면 약 ' + ratio + '번쯤 들어갑니다.',
          parentTip: '익힘 57쪽 4번(붓과 종이집게) 원형으로 단위 1개를 기준으로 반복 어림하는 감각을 기릅니다.'
        };
      }
    },
    {
      id: 'u21_4_lv2_unit_inverse',
      lessonIds: ['2-1-u4-l2'],
      level: 2,
      family: 'f_unit_inverse',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const pair = pickTwoNames(rng);
        const n1 = pair[0], n2 = pair[1];
        const c1 = rng.int(4, 6);
        const c2 = c1 + rng.int(2, 4);
        const askLonger = rng.bool();
        const ans = askLonger ? n1 : n2;
        return {
          fp: 'u21_4_inv_' + c1 + '_' + c2 + '_' + (askLonger ? 'l' : 's'),
          lessonId: (ctx && ctx.lessonId) || '2-1-u4-l2',
          sourceTag: '익힘 핵심유형',
          prompt: '똑같은 책상의 가로 길이를 한 뼘으로 재었더니 ' + ko.w(n1, '은/는') + ' <b>' + c1 + '뼘</b>, ' + ko.w(n2, '은/는') + ' <b>' + c2 + '뼘</b>이었습니다. 한 뼘의 길이가 더 <b>' + (askLonger ? '긴' : '짧은') + '</b> 친구는 누구인가요?',
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, [n1, n2, '둘이 같다', '알 수 없다']),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '같은 길이를 잴 때 뼘이 길수록 적은 횟수로 다 잴 수 있어요.',
            c1 + '뼘 < ' + c2 + '뼘이므로 ' + n1 + '의 한 뼘이 더 길어요.'
          ],
          explanation: '같은 길이를 더 적은 횟수(' + c1 + '뼘)로 잰 ' + n1 + '의 한 뼘이 더 길고, 더 많이(' + c2 + '뼘) 잰 ' + n2 + '의 한 뼘이 더 짧습니다.',
          parentTip: '‘단위가 길수록 잰 횟수는 적어진다’는 단위 길이와 횟수의 관계를 꼭 확인해 주세요.'
        };
      }
    },
    {
      id: 'u21_4_lv2_ant_grid_path',
      lessonIds: ['2-1-u4-l3'],
      level: 2,
      family: 'f_grid_path',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const startY = rng.int(1, 3);
        const dx1 = rng.int(1, 3);
        const dyDir = startY >= 2 ? -1 : 1;
        const dy1Len = rng.int(1, startY >= 2 ? startY : (4 - startY));
        const p0 = [0, startY];
        const p1 = [dx1, startY];
        const p2 = [dx1, startY + dyDir * dy1Len];
        const dx2 = rng.int(1, Math.min(2, 5 - dx1));
        const p3 = [dx1 + dx2, p2[1]];
        const pts = [p0, p1, p2, p3];
        let dy2Len = 0;
        if (rng.bool()) {
          const roomDown = 4 - p3[1];
          const roomUp = p3[1];
          if (roomDown >= 1) {
            dy2Len = rng.int(1, Math.min(2, roomDown));
            pts.push([p3[0], p3[1] + dy2Len]);
          } else if (roomUp >= 1) {
            dy2Len = rng.int(1, Math.min(2, roomUp));
            pts.push([p3[0], p3[1] - dy2Len]);
          }
        }
        const segs = [dx1, dy1Len, dx2];
        if (dy2Len > 0) segs.push(dy2Len);
        const total = segs.reduce(function (s, v) { return s + v; }, 0);
        const endPt = pts[pts.length - 1];
        return {
          fp: 'u21_4_ant_' + pts.map(function (p) { return p[0] + 'x' + p[1]; }).join('_'),
          lessonId: (ctx && ctx.lessonId) || '2-1-u4-l3',
          sourceTag: '익힘 핵심유형',
          prompt: '한 칸의 길이가 <b>1 cm</b>인 점판에서 개미가 선을 따라 <b>출발</b>에서 <b>도착</b>까지 움직였습니다. 개미가 움직인 거리는 모두 몇 cm인가요?',
          visual: {
            type: 'geoboard-dots',
            cols: 6,
            rows: 5,
            openPaths: [{ points: pts, color: '#EA580C' }],
            points: [
              { pos: p0, label: '출발', color: '#16A34A' },
              { pos: endPt, label: '도착', color: '#DC2626' }
            ],
            caption: '한 칸의 길이 = 1 cm'
          },
          inputType: 'keypad',
          answerUnit: 'cm',
          answer: String(total),
          answerDisplay: total + ' cm',
          hints: [
            '꺾인 선을 구간별로 나누어 점과 점 사이의 칸 수를 세어 보세요.',
            segs.join(' + ') + ' = ' + total + ' cm예요.'
          ],
          explanation: '구간별 칸 수를 모두 더하면 ' + segs.join(' + ') + ' = ' + total + ' cm입니다.',
          parentTip: '익힘 59쪽 4번처럼 점이 아니라 ‘점과 점 사이의 칸 수’를 1 cm씩 세게 지도해 주세요.'
        };
      }
    },
    {
      id: 'u21_4_lv2_1cm_tiles_count',
      lessonIds: ['2-1-u4-l3'],
      level: 2,
      family: 'f_cm_tiles',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const cnt = rng.int(4, 9);
        const objLabel = rng.pick(['색연필', '지우개 띠', '크레파스', '리본', '붓']);
        return {
          fp: 'u21_4_1cmt_' + objLabel + '_' + cnt,
          lessonId: (ctx && ctx.lessonId) || '2-1-u4-l3',
          sourceTag: '교과서 원형 · 1 cm 막대 세기',
          prompt: '길이가 <b>1 cm</b>인 파란 막대를 빈틈없이 이어 놓았습니다. <b>' + objLabel + '</b>의 길이는 몇 cm인가요?',
          visual: {
            type: 'clip-measure',
            mode: 'cm-tiles',
            count: cnt,
            objLabel: objLabel,
            caption: '파란 막대 1개의 길이 = 1 cm'
          },
          inputType: 'keypad',
          answerUnit: 'cm',
          answer: String(cnt),
          answerDisplay: cnt + ' cm',
          hints: ['1 cm 막대가 몇 개 이어져 있는지 왼쪽부터 세어 보세요.', '1 cm가 ' + cnt + '번이므로 ' + cnt + ' cm예요.'],
          explanation: '1 cm 막대가 ' + cnt + '개 빈틈없이 이어져 있으므로 ' + objLabel + '의 길이는 ' + cnt + ' cm입니다.',
          parentTip: '교과서 103쪽 5번 원형입니다. 자 눈금 없이 1 cm 단위를 반복해 세는 감각을 길러 주세요.'
        };
      }
    },
    {
      id: 'u21_4_lv2_ruler_nonzero',
      lessonIds: ['2-1-u4-l4', '2-1-u4-l7'],
      level: 2,
      family: 'f_ruler_nonzero',
      drillEligible: true,
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const start = rng.int(1, 5);
        const len = rng.int(4, 7);
        const end = start + len;
        const objName = rng.pick(['크레파스', '색연필', '나무 막대', '풀']);
        return {
          fp: 'u21_4_nz_' + start + '_' + end,
          lessonId: (ctx && ctx.lessonId) || '2-1-u4-l4',
          sourceTag: '익힘 핵심유형',
          prompt: '자의 눈금 <b>' + start + '</b>에서부터 잰 <b>' + objName + '</b>의 길이는 몇 cm인가요?',
          visual: {
            type: 'ruler-measure',
            minVal: 0, maxVal: 13, step: 1,
            startVal: start, endVal: end,
            objShape: 'pencil', objColor: '#8B5CF6', objStroke: '#5B21B6', objLabel: objName
          },
          inputType: 'keypad',
          answerUnit: 'cm',
          answer: String(len),
          answerDisplay: len + ' cm',
          hints: [
            '눈금 0이 아니라 ' + start + '에서 시작했으므로 끝 눈금에서 시작 눈금을 빼요.',
            end + ' − ' + start + ' = ' + len + ' cm예요.'
          ],
          explanation: '끝 눈금 ' + end + '에서 시작 눈금 ' + ko.w(start, '을/를') + ' 빼면 ' + end + ' − ' + start + ' = ' + len + ' cm입니다.',
          parentTip: '‘끝 눈금 − 시작 눈금’으로 구하고 1 cm 칸을 직접 세어 검산하게 해 주세요.'
        };
      }
    },
    {
      id: 'u21_4_lv2_ruler_find_endpoint',
      lessonIds: ['2-1-u4-l4'],
      level: 2,
      family: 'f_ruler_endpoint',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const findEnd = rng.bool();
        if (findEnd) {
          const start = rng.int(2, 6);
          const len = rng.int(5, 11);
          const end = start + len;
          return {
            fp: 'u21_4_fep_e_' + start + '_' + len,
            lessonId: (ctx && ctx.lessonId) || '2-1-u4-l4',
            sourceTag: '익힘 핵심유형',
            prompt: '길이가 <b>' + len + ' cm</b>인 연필의 왼쪽 끝을 자의 눈금 <b>' + start + '</b>에 맞추었습니다. 오른쪽 끝은 자의 눈금 얼마에 놓일까요?',
            inputType: 'keypad',
            answer: String(end),
            answerDisplay: '눈금 ' + end,
            hints: [
              '눈금 ' + start + '에서 오른쪽으로 ' + len + ' cm만큼 더 가야 해요.',
              start + ' + ' + len + ' = ' + end + '이에요.'
            ],
            explanation: '시작 눈금 ' + start + '에서 ' + len + '만큼 더하면 ' + start + ' + ' + len + ' = ' + end + '입니다.',
            parentTip: '‘끝 눈금 = 시작 눈금 + 길이’ 관계를 이해하는 문제입니다.'
          };
        }
        const end = rng.int(12, 18);
        const len = rng.int(5, 10);
        const start = end - len;
        return {
          fp: 'u21_4_fep_s_' + end + '_' + len,
          lessonId: (ctx && ctx.lessonId) || '2-1-u4-l4',
          sourceTag: '익힘 핵심유형',
          prompt: '길이가 <b>' + len + ' cm</b>인 크레파스를 자 위에 반듯하게 놓았더니 오른쪽 끝이 눈금 <b>' + end + '</b>에 닿았습니다. 왼쪽 끝은 자의 눈금 얼마에 놓여 있을까요?',
          inputType: 'keypad',
          answer: String(start),
          answerDisplay: '눈금 ' + start,
          hints: [
            '끝 눈금 ' + end + '에서 왼쪽으로 ' + len + ' cm만큼 거꾸로 가야 해요.',
            end + ' − ' + len + ' = ' + start + '이에요.'
          ],
          explanation: '시작 눈금 = 끝 눈금 − 길이 = ' + end + ' − ' + len + ' = ' + start + '입니다.',
          parentTip: '시작 눈금과 끝 눈금 사이의 관계를 덧셈과 뺄셈으로 자유롭게 오가며 익혀 주세요.'
        };
      }
    },
    {
      id: 'u21_4_lv2_two_ruler_slots',
      lessonIds: ['2-1-u4-l4', '2-1-u4-l7'],
      level: 2,
      family: 'f_ruler_nonzero',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const aStart = rng.pick([0, 1, 2]);
        const bStart = aStart === 0 ? rng.int(1, 4) : rng.pick([0, 2, 3, 4]);
        const aLen = rng.int(3, Math.min(7, 12 - aStart));
        let bLen = rng.int(3, Math.min(7, 12 - bStart));
        if (bLen === aLen) {
          bLen = (bStart + aLen + 1 <= 12) ? (aLen + 1) : (aLen - 1);
        }
        const aEnd = aStart + aLen;
        const bEnd = bStart + bLen;
        return {
          fp: 'u21_4_2rs_' + aStart + '_' + aEnd + '_' + bStart + '_' + bEnd,
          lessonId: (ctx && ctx.lessonId) || '2-1-u4-l4',
          sourceTag: '교과서 원형 · 두 물건 재기',
          prompt: '자로 잰 두 과자 <b>가, 나</b>의 길이를 각각 몇 cm인지 써넣으세요.',
          visual: {
            type: 'ruler-measure',
            layout: 'stacked',
            minVal: 0, maxVal: 12, step: 1,
            objects: [
              { label: '가', startVal: aStart, endVal: aEnd, shape: 'bar', color: '#F472B6', stroke: '#BE185D' },
              { label: '나', startVal: bStart, endVal: bEnd, shape: 'bar', color: '#38BDF8', stroke: '#0369A1' }
            ]
          },
          inputType: 'multi-slot',
          slots: [
            { id: 'a', label: '가(cm)', maxLen: 2 },
            { id: 'b', label: '나(cm)', maxLen: 2 }
          ],
          answer: [String(aLen), String(bLen)],
          answerDisplay: '가 ' + aLen + ' cm, 나 ' + bLen + ' cm',
          hints: [
            '시작 눈금이 0이 아니면 끝 눈금에서 시작 눈금을 빼야 해요.',
            '가: ' + aEnd + ' − ' + aStart + ' = ' + aLen + ' cm, 나: ' + bEnd + ' − ' + bStart + ' = ' + bLen + ' cm예요.'
          ],
          explanation: '가 과자는 ' + (aStart === 0 ? (aLen + ' cm') : (aEnd + ' − ' + aStart + ' = ' + aLen + ' cm')) + ', 나 과자는 ' + (bStart === 0 ? (bLen + ' cm') : (bEnd + ' − ' + bStart + ' = ' + bLen + ' cm')) + '입니다.',
          parentTip: '교과서 112쪽 3번처럼 한 자 위에서 0 시작과 비0 시작 물건을 함께 읽는 연습입니다.'
        };
      }
    },
    {
      id: 'u21_4_lv2_approx_who_right',
      lessonIds: ['2-1-u4-l5'],
      level: 2,
      family: 'f_approx_read',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const names = rng.shuffle(NAMES.slice()).slice(0, 3);
        const base = rng.int(4, 9);
        const nearHigh = rng.bool();
        const endPos = nearHigh ? (base + 0.80) : (base + 0.20);
        const rightCm = nearHigh ? (base + 1) : base;
        const wrong1 = nearHigh ? base : (base + 1);
        const wrong2 = nearHigh ? (base + 2) : Math.max(1, base - 1);
        const entries = rng.shuffle([
          { name: names[0], cm: rightCm, ok: true },
          { name: names[1], cm: wrong1, ok: false },
          { name: names[2], cm: wrong2, ok: false }
        ]);
        const ans = names[0];
        const speechStr = entries.map(function (e) {
          return '<b>' + e.name + '</b>: “약 ' + e.cm + ' cm”';
        }).join(' / ');
        return {
          fp: 'u21_4_awr_' + base + '_' + (nearHigh ? 'h' : 'l'),
          lessonId: (ctx && ctx.lessonId) || '2-1-u4-l5',
          sourceTag: '익힘 원형 · 약 ○ cm 판별',
          prompt: '자의 그림을 보고 종이띠의 길이를 알맞게 말한 친구는 누구인가요?<br/>' + speechStr,
          visual: {
            type: 'ruler-measure',
            minVal: 0, maxVal: 12, step: 1,
            startVal: 0, endVal: endPos,
            objShape: 'bar', objColor: '#0EA5E9', objStroke: '#0369A1', objLabel: '종이띠'
          },
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, [names[0], names[1], names[2], '모두 틀림']),
          answer: ans,
          answerDisplay: ans + ' (약 ' + rightCm + ' cm)',
          hints: [
            '종이띠의 오른쪽 끝이 눈금 ' + ko.w(base, '과/와') + ' ' + (base + 1) + ' 중 어디에 더 가까운지 보세요.',
            '눈금 ' + rightCm + '에 더 가까우므로 바르게 말한 친구는 ' + ans + '입니다.'
          ],
          explanation: '오른쪽 끝이 눈금 ' + rightCm + '에 가장 가까우므로 약 ' + rightCm + ' cm라고 말한 ' + ko.w(ans, '이/가') + ' 바르게 말했습니다.',
          parentTip: '익힘 63쪽 3번 원형입니다. 눈금 사이 끝을 보고 더 가까운 숫자를 고르는지 확인해 주세요.'
        };
      }
    },
    {
      id: 'u21_4_lv2_approx_two_slots',
      lessonIds: ['2-1-u4-l5', '2-1-u4-l7'],
      level: 2,
      family: 'f_approx_read',
      drillEligible: true,
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const aCm = rng.int(4, 9);
        let bCm = rng.int(4, 10);
        if (bCm === aCm) bCm = aCm >= 9 ? (aCm - 2) : (aCm + 2);
        const aEnd = aCm + rng.pick([-0.22, 0.22]);
        const bEnd = bCm + rng.pick([-0.22, 0.22]);
        return {
          fp: 'u21_4_ap2s_' + aCm + '_' + bCm,
          lessonId: (ctx && ctx.lessonId) || '2-1-u4-l5',
          sourceTag: '익힘 원형 · 두 물건 약 ○ cm',
          prompt: '자로 잰 두 막대 <b>가, 나</b>의 길이는 각각 <b>약 몇 cm</b>인지 빈칸에 써넣으세요.',
          visual: {
            type: 'ruler-measure',
            layout: 'stacked',
            minVal: 0, maxVal: 12, step: 1,
            objects: [
              { label: '가', startVal: 0, endVal: aEnd, shape: 'bar', color: '#F472B6', stroke: '#BE185D' },
              { label: '나', startVal: 0, endVal: bEnd, shape: 'bar', color: '#38BDF8', stroke: '#0369A1' }
            ]
          },
          inputType: 'multi-slot',
          slots: [
            { id: 'a', label: '가 약(cm)', maxLen: 2 },
            { id: 'b', label: '나 약(cm)', maxLen: 2 }
          ],
          answer: [String(aCm), String(bCm)],
          answerDisplay: '가 약 ' + aCm + ' cm, 나 약 ' + bCm + ' cm',
          hints: [
            '각 막대의 오른쪽 끝이 어느 눈금에 가장 가까운지 찾아보세요.',
            '가는 눈금 ' + aCm + '에, 나는 눈금 ' + bCm + '에 가장 가까워요.'
          ],
          explanation: '가는 약 ' + aCm + ' cm, 나는 약 ' + bCm + ' cm입니다.',
          parentTip: '익힘 66쪽 수학이랑 원형입니다. 한 자 위에서 두 물건의 가까운 눈금을 각각 정확히 읽게 해 주세요.'
        };
      }
    },
    {
      id: 'u21_4_lv2_estimate_closest',
      lessonIds: ['2-1-u4-l6', '2-1-u4-l7'],
      level: 2,
      family: 'f_estimate_diff',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const names = rng.shuffle(NAMES.slice()).slice(0, 4);
        const real = rng.int(12, 24);
        const d0 = rng.pick([1, 2]);
        const g0 = real + (rng.bool() ? d0 : -d0);
        const g1 = real + d0 + rng.int(2, 5);
        const g2 = Math.max(2, real - d0 - rng.int(3, 6));
        const g3 = real + d0 + rng.int(6, 10);
        const entries = rng.shuffle([
          { name: names[0], val: g0, diff: Math.abs(g0 - real) },
          { name: names[1], val: g1, diff: Math.abs(g1 - real) },
          { name: names[2], val: g2, diff: Math.abs(g2 - real) },
          { name: names[3], val: g3, diff: Math.abs(g3 - real) }
        ]);
        const ans = names[0];
        return {
          fp: 'u21_4_estc_' + real + '_' + g0 + '_' + g1,
          lessonId: (ctx && ctx.lessonId) || '2-1-u4-l6',
          sourceTag: '익힘 핵심유형',
          prompt: '네 친구가 필통의 길이를 어림했습니다. 실제 길이가 <b>' + real + ' cm</b>일 때, 가장 가깝게 어림한 친구는 누구인가요?',
          visual: {
            type: 'info-table',
            headers: ['이름'].concat(entries.map(function (e) { return e.name; })),
            rows: [['어림한 길이'].concat(entries.map(function (e) { return e.val + ' cm'; }))]
          },
          inputType: 'choice',
          choices: rng.shuffle(names.slice()),
          answer: ans,
          answerDisplay: ans + ' (' + g0 + ' cm)',
          hints: [
            '각 친구의 어림값과 실제 길이(' + real + ' cm)의 차이를 구해 보세요.',
            '차이가 ' + d0 + ' cm로 가장 작은 친구는 ' + ans + '입니다.'
          ],
          explanation: '실제 길이 ' + real + ' cm와 차이가 ' + d0 + ' cm로 가장 작은 친구는 ' + ans + '입니다.',
          parentTip: '익힘 65쪽 5번 유형입니다. 실제보다 조금 짧게 어림해도 차이가 더 작으면 더 정확합니다.'
        };
      }
    }
  ];

  MathBank.engine.registerTemplates('2-1-u4', templates);
})(window);
