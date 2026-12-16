/* =========================================================
   grades/g2/bank-2-1-u4.js · 2학년 1학기 4단원 [길이 재기 (cm)] 문제은행
   - 2022 개정 2-1 교과서(90~115쪽) & 수학익힘(53~66쪽) 100% 준수
   - 5개 전 차시 × 4단계(개념·유형·응용·심화) 완전 커버 · 34종 파라미터 템플릿
   - 선행 금지: m(미터), mm, km, 소수, ×·÷ 기호 절대 금지! (오직 cm만 사용)
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  const ko = MathBank.ko;

  const NAMES = ['지아', '수찬', '민준', '서연', '하윤', '도윤', '재이', '시우', '연우', '세미', '혜린', '슬기'];

  function uniqueChoices(rng, correct, candidates) {
    const set = [correct];
    candidates.forEach(function (c) {
      if (c && set.indexOf(c) === -1 && set.length < 4) set.push(c);
    });
    return rng.shuffle(set);
  }

  const templates = [
    /* ======================== LV.1 개념문제 (8종) ======================== */
    {
      id: 'u21_4_lv1_clip_count',
      lessonIds: ['2-1-u4-l1'],
      level: 1,
      layoutWidth: 'full',
      printWeight: 1.8,
      generate: function (rng, ctx) {
        const cnt = rng.int(3, 8);
        const unitName = rng.pick(['클립', '지우개']);
        const objLabel = rng.pick(['연필', '크레파스', '리본', '색연필']);
        return {
          fp: 'u21_4_cc_' + unitName + '_' + objLabel + '_' + cnt,
          lessonId: (ctx && ctx.lessonId) || '2-1-u4-l1',
          sourceTag: '교과서 개념',
          prompt: '<b>' + objLabel + '</b>의 길이는 <b>' + unitName + '</b> 몇 개의 길이와 같나요?',
          speechText: objLabel + '의 길이는 ' + unitName + ' 몇 개의 길이와 같나요?',
          visual: { type: 'clip-measure', count: cnt, unitName: unitName, objLabel: objLabel },
          inputType: 'keypad',
          answerUnit: '개',
          answer: String(cnt),
          answerDisplay: cnt + '개',
          hints: [objLabel + ' 아래에 나란히 놓인 ' + unitName + '의 개수를 세어 보세요.', '왼쪽부터 하나씩 세어 보면 빠뜨리지 않아요.', '모두 ' + cnt + '개예요!'],
          explanation: objLabel + ' 아래에 ' + unitName + '이 ' + cnt + '개 놓여 있으므로 ' + unitName + ' ' + cnt + '개의 길이와 같습니다.',
          parentTip: '여러 가지 임의 단위로 잴 때는 단위끼리 틈이 없게 일직선으로 놓아야 합니다.'
        };
      }
    },
    {
      id: 'u21_4_lv1_body_unit_pick',
      lessonIds: ['2-1-u4-l1'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const qs = [
          { q: '손가락을 쫙 폈을 때 엄지손가락 끝에서 새끼손가락 끝까지의 길이를 무엇이라고 하나요?', ans: '한 뼘', wrong: ['한 발자국', '한 걸음', '1 cm'] },
          { q: '양팔을 양옆으로 쭉 벌렸을 때 한쪽 손끝에서 다른 쪽 손끝까지의 길이를 무엇이라고 하나요?', ans: '양팔 벌린 길이', wrong: ['한 뼘', '발 길이', '손톱 너비'] },
          { q: '공책이나 필통처럼 작은 물건의 길이를 몸으로 재기에 가장 알맞은 단위는 무엇인가요?', ans: '한 뼘', wrong: ['양팔 벌린 길이', '운동장 한 바퀴', '발걸음'] }
        ];
        const it = rng.pick(qs);
        return {
          fp: 'u21_4_body_' + it.ans,
          lessonId: (ctx && ctx.lessonId) || '2-1-u4-l1',
          sourceTag: '익힘 핵심개념',
          prompt: it.q,
          speechText: it.q,
          inputType: 'choice',
          choices: uniqueChoices(rng, it.ans, it.wrong),
          answer: it.ans,
          answerDisplay: it.ans,
          hints: ['교과서에서 배운 몸의 길이 단위(한 뼘, 발 길이, 양팔 벌린 길이)를 떠올려 보세요.', '정답은 ‘' + it.ans + '’이에요!'],
          explanation: it.ans + '에 대한 바른 설명입니다.',
          parentTip: '아이와 직접 한 뼘과 양팔 벌린 길이를 펴 보며 몸 단위를 익혀 주세요.'
        };
      }
    },
    {
      id: 'u21_4_lv1_read_1cm_zero',
      lessonIds: ['2-1-u4-l2', '2-1-u4-l3'],
      level: 1,
      layoutWidth: 'full',
      printWeight: 1.8,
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
          lessonId: (ctx && ctx.lessonId) || '2-1-u4-l2',
          sourceTag: '교과서 개념',
          prompt: '자로 잰 <b>' + obj.name + '</b>의 길이는 몇 cm인가요?',
          speechText: '자로 잰 ' + obj.name + '의 길이는 몇 센티미터인가요?',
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
          hints: ['왼쪽 끝이 눈금 0에 맞추어져 있어요.', '오른쪽 끝이 가리키는 눈금을 그대로 읽어요.', len + ' cm예요!'],
          explanation: '눈금 0부터 ' + len + '까지이므로 길이는 ' + len + ' cm입니다.',
          parentTip: '‘cm’를 ‘센티미터’라고 바르게 읽고 쓰는 연습을 함께 해 주세요.'
        };
      }
    },
    {
      id: 'u21_4_lv1_cm_concept',
      lessonIds: ['2-1-u4-l2'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.4,
      generate: function (rng, ctx) {
        const qs = [
          { q: '<b>1 cm</b>를 바르게 읽은 것을 고르세요.', ans: '1센티미터', wrong: ['1센치', '1킬로', '1센티'] },
          { q: '자로 물건의 길이를 바르게 재는 방법을 고르세요.', ans: '물건의 한쪽 끝을 자의 눈금 0에 맞춘다.', wrong: ['물건의 끝을 자의 맨 끝부분에 맞춘다.', '자를 비스듬하게 기울여 잰다.', '눈금 1에서 시작해 끝 눈금을 그대로 읽는다.'] },
          { q: '누가 재어도 길이가 똑같이 나오도록 정한 단위는 무엇인가요?', ans: '1 cm', wrong: ['내 한 뼘', '친구 발걸음', '지우개 1개'] }
        ];
        const it = rng.pick(qs);
        return {
          fp: 'u21_4_con_' + it.ans,
          lessonId: (ctx && ctx.lessonId) || '2-1-u4-l2',
          sourceTag: '교과서 개념',
          prompt: it.q,
          speechText: it.q.replace(/<[^>]+>/g, ''),
          inputType: 'choice',
          choices: uniqueChoices(rng, it.ans, it.wrong),
          answer: it.ans,
          answerDisplay: it.ans,
          hints: ['사람마다 손 크기가 다르므로 모두 똑같은 자의 눈금(1 cm)을 써요.', '자로 잴 때는 물건 끝을 눈금 0에 맞추고 똑바로 재어요.', '정답은 ‘' + it.ans + '’이에요!'],
          explanation: '표준 단위 1 cm(1센티미터)로 재고, 눈금 0에 맞추어 반듯하게 재어야 정확합니다.',
          parentTip: '자의 플라스틱 여백 끝이 아니라 반드시 ‘숫자 0 눈금’에 맞추도록 강조해 주세요.'
        };
      }
    },
    {
      id: 'u21_4_lv1_estimate_cm',
      lessonIds: ['2-1-u4-l4', '2-1-u4-l5'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.4,
      generate: function (rng, ctx) {
        const items = [
          { name: '새 지우개 하나의 길이', ans: '약 5 cm', wrong: ['약 50 cm', '약 1 cm', '약 90 cm'] },
          { name: '새 연필 한 자루의 길이', ans: '약 18 cm', wrong: ['약 3 cm', '약 80 cm', '약 1 cm'] },
          { name: '동전(100원)의 지름', ans: '약 2 cm', wrong: ['약 20 cm', '약 50 cm', '약 80 cm'] },
          { name: '수학 교과서의 세로 길이', ans: '약 28 cm', wrong: ['약 4 cm', '약 95 cm', '약 1 cm'] },
          { name: '칫솔 한 개의 길이', ans: '약 16 cm', wrong: ['약 2 cm', '약 75 cm', '약 1 cm'] },
          { name: '풀통 하나의 길이', ans: '약 10 cm', wrong: ['약 1 cm', '약 60 cm', '약 95 cm'] }
        ];
        const it = rng.pick(items);
        return {
          fp: 'u21_4_est1_' + it.name,
          lessonId: (ctx && ctx.lessonId) || '2-1-u4-l4',
          sourceTag: '교과서 개념',
          prompt: '<b>' + it.name + '</b>로 가장 알맞게 어림한 것을 고르세요.',
          speechText: it.name + '로 가장 알맞게 어림한 것은 무엇인가요?',
          inputType: 'choice',
          choices: uniqueChoices(rng, it.ans, it.wrong),
          answer: it.ans,
          answerDisplay: it.ans,
          hints: ['손톱 폭이 약 1 cm, 내 한 뼘은 약 15 cm쯤 된다는 걸 떠올려 보세요!', it.name + '와 가장 비슷한 길이를 골라요.', '가장 알맞은 값은 ' + it.ans + '이에요!'],
          explanation: it.name + '는 ' + it.ans + ' 정도가 가장 알맞습니다.',
          parentTip: '‘약 1 cm = 손톱 폭, 약 15 cm = 한 뼘’을 몸 자로 기억하면 어림하기가 쉬워집니다.'
        };
      }
    },
    {
      id: 'u21_4_lv1_estimate_howto',
      lessonIds: ['2-1-u4-l4'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const ans = '길이를 이미 알고 있는 1 cm나 한 뼘과 비교하여 짐작한다.';
        return {
          fp: 'u21_4_est_how',
          lessonId: (ctx && ctx.lessonId) || '2-1-u4-l4',
          sourceTag: '익힘 핵심개념',
          prompt: '자가 없을 때 물건의 길이를 바르게 어림하는 방법을 고르세요.',
          speechText: '자가 없을 때 물건의 길이를 바르게 어림하는 방법은 무엇인가요?',
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, [
            '물건을 보지 않고 아무 숫자나 크게 말한다.',
            '무조건 모든 물건을 100 cm라고 적는다.',
            '가벼운 물건은 무조건 1 cm라고 한다.'
          ]),
          answer: ans,
          answerDisplay: ans,
          hints: ['내 손톱 너비(약 1 cm)나 한 뼘(약 15 cm)처럼 길이를 아는 기준과 비교해요!', '정답은 ‘' + ans + '’이에요!'],
          explanation: '길이를 알고 있는 기준 물건이나 몸의 길이와 비교해 짐작하는 것이 바른 어림 방법입니다.',
          parentTip: '어림하기는 찍기가 아니라 ‘기준 길이와의 비교’임을 아이에게 알려 주세요.'
        };
      }
    },
    {
      id: 'u21_4_lv1_cm_add_sub',
      lessonIds: ['2-1-u4-l3', '2-1-u4-l5'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.4,
      generate: function (rng, ctx) {
        const isAdd = rng.bool();
        if (isAdd) {
          const a = rng.int(12, 35);
          const b = rng.int(11, 28);
          const ans = a + b;
          return {
            fp: 'u21_4_add_' + a + '_' + b,
            lessonId: (ctx && ctx.lessonId) || '2-1-u4-l3',
            sourceTag: '교과서 개념',
            prompt: '<b>' + a + ' cm</b>짜리 색테이프와 <b>' + b + ' cm</b>짜리 색테이프를 겹치지 않게 이어 붙였습니다. 전체 길이는 몇 cm인가요?',
            speechText: a + ' 센티미터와 ' + b + ' 센티미터를 이어 붙이면 모두 몇 센티미터인가요?',
            visual: { type: 'tape-overlap', mode: 'concat', labelA: a + ' cm', labelB: b + ' cm', totalLabel: '전체 = ? cm' },
            inputType: 'keypad',
            answerUnit: 'cm',
            answer: String(ans),
            answerDisplay: ans + ' cm',
            hints: ['겹치지 않게 이어 붙였으므로 두 길이를 더해요.', a + ' + ' + b + '을 계산해 보세요.', a + ' + ' + b + ' = ' + ans + ' cm예요!'],
            explanation: a + ' + ' + b + ' = ' + ans + ' cm입니다.',
            parentTip: '같은 cm 단위끼리 더하거나 빼는 기본 길이 계산입니다.'
          };
        }
        const b = rng.int(12, 26);
        const diff = rng.int(7, 22);
        const a = b + diff;
        return {
          fp: 'u21_4_sub_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '2-1-u4-l3',
          sourceTag: '교과서 개념',
          prompt: '주황색 테이프(<b>' + a + ' cm</b>)는 파란색 테이프(<b>' + b + ' cm</b>)보다 몇 cm 더 긴가요?',
          speechText: a + ' 센티미터는 ' + b + ' 센티미터보다 몇 센티미터 더 긴가요?',
          visual: { type: 'tape-overlap', mode: 'diff', labelA: a + ' cm', labelB: b + ' cm', diffLabel: '차 = ? cm' },
          inputType: 'keypad',
          answerUnit: 'cm',
          answer: String(diff),
          answerDisplay: diff + ' cm',
          hints: ['긴 길이에서 짧은 길이를 빼서 차를 구해요.', a + ' − ' + b + '을 계산해 보세요.', a + ' − ' + b + ' = ' + diff + ' cm예요!'],
          explanation: a + ' − ' + b + ' = ' + diff + ' cm 더 깁니다.',
          parentTip: '두 물건의 길이 차이는 뺄셈으로 구함을 그림과 함께 확인해 주세요.'
        };
      }
    },
    {
      id: 'u21_4_lv1_compare_two_cm',
      lessonIds: ['2-1-u4-l2', '2-1-u4-l3'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.4,
      generate: function (rng, ctx) {
        const a = rng.int(14, 38);
        let b = a + rng.pick([-9, -5, -3, 3, 5, 9]);
        const ans = a > b ? '>' : '<';
        return {
          fp: 'u21_4_cmpcm_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '2-1-u4-l2',
          sourceTag: '교과서 개념',
          prompt: '두 길이의 크기를 비교하여 ○ 안에 <b>&gt;, &lt;</b>를 알맞게 써넣으세요.',
          speechText: a + ' 센티미터와 ' + b + ' 센티미터 중 어느 쪽이 더 긴가요?',
          visual: { type: 'compare-box', left: a + ' cm', right: b + ' cm' },
          inputType: 'compare',
          answer: ans,
          answerDisplay: ans,
          hints: ['같은 cm 단위이므로 숫자 크기를 바로 비교해요.', a + ' ' + ans + ' ' + b + '이에요!'],
          explanation: a + ' cm ' + ans + ' ' + b + ' cm입니다.',
          parentTip: 'cm 단위 비교의 기초 감각을 익히는 문제입니다.'
        };
      }
    },

    /* ======================== LV.2 유형문제 (9종) ======================== */
    {
      id: 'u21_4_lv2_unit_inverse',
      lessonIds: ['2-1-u4-l1'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        const n1 = rng.pick(NAMES);
        let n2 = rng.pick(NAMES);
        while (n2 === n1) n2 = rng.pick(NAMES);
        const c1 = rng.int(4, 6);
        const c2 = c1 + rng.int(2, 4);
        const askLonger = rng.bool();
        const ans = askLonger ? n1 : n2;
        return {
          fp: 'u21_4_inv_' + c1 + '_' + c2 + '_' + askLonger,
          lessonId: (ctx && ctx.lessonId) || '2-1-u4-l1',
          sourceTag: '익힘 핵심유형',
          prompt: '똑같은 책상의 가로 길이를 한 뼘으로 재었더니 ' + ko.w(n1, '은/는') + ' <b>' + c1 + '뼘</b>, ' + ko.w(n2, '은/는') + ' <b>' + c2 + '뼘</b>이었습니다. 한 뼘의 길이가 더 <b>' + (askLonger ? '긴' : '짧은') + '</b> 친구는 누구인가요?',
          speechText: '같은 책상을 재었을 때 ' + n1 + '는 ' + c1 + '뼘, ' + n2 + '는 ' + c2 + '뼘이라면 한 뼘이 더 ' + (askLonger ? '긴' : '짧은') + ' 친구는 누구인가요?',
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, [n1, n2, '둘이 같다', '알 수 없다']),
          answer: ans,
          answerDisplay: ans,
          hints: ['같은 길이를 잴 때 뼘이 길수록 적은 횟수로 다 잴 수 있어요!', c1 + '뼘 < ' + c2 + '뼘이므로 ' + n1 + '의 한 뼘이 더 길고, ' + n2 + '의 한 뼘이 더 짧아요.', '정답은 ' + ans + '이에요!'],
          explanation: '같은 길이를 더 적은 횟수(' + c1 + '뼘)로 잰 ' + n1 + '의 한 뼘이 더 길고, 더 많이(' + c2 + '뼘) 잰 ' + n2 + '의 한 뼘이 더 짧습니다.',
          parentTip: '‘단위가 길수록 숫자는 작아진다’는 반비례 직관은 초2 아이들이 가장 헷갈리는 핵심 개념입니다!'
        };
      }
    },
    {
      id: 'u21_4_lv2_ruler_nonzero',
      lessonIds: ['2-1-u4-l3'],
      level: 2,
      layoutWidth: 'full',
      printWeight: 1.9,
      generate: function (rng, ctx) {
        const start = rng.int(1, 5);
        const len = rng.int(4, 7);
        const end = start + len;
        const objName = rng.pick(['크레파스', '색연필', '나무 막대', '풀']);
        return {
          fp: 'u21_4_nz_' + start + '_' + end,
          lessonId: (ctx && ctx.lessonId) || '2-1-u4-l3',
          sourceTag: '익힘 핵심유형',
          prompt: '자의 눈금 <b>' + start + '</b>에서부터 잰 <b>' + objName + '</b>의 길이는 몇 cm인가요?',
          speechText: '눈금 ' + start + '에서 ' + end + '까지 놓인 ' + objName + '의 길이는 몇 센티미터인가요?',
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
          hints: ['눈금 0이 아니라 ' + start + '에서 시작했어요!', '끝 눈금에서 시작 눈금을 빼요: ' + end + ' − ' + start, end + ' − ' + start + ' = ' + len + ' cm예요!'],
          explanation: '끝 눈금 ' + end + '에서 시작 눈금 ' + start + '을 빼면 ' + end + ' − ' + start + ' = ' + len + ' cm입니다.',
          parentTip: '‘끝 눈금 − 시작 눈금’ 공식을 익히고, 눈금 칸을 직접 1, 2, 3... 세어 검산하게 해 주세요.'
        };
      }
    },
    {
      id: 'u21_4_lv2_ruler_find_end',
      lessonIds: ['2-1-u4-l2', '2-1-u4-l3'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        const start = rng.int(2, 6);
        const len = rng.int(5, 11);
        const end = start + len;
        return {
          fp: 'u21_4_fend_' + start + '_' + len,
          lessonId: (ctx && ctx.lessonId) || '2-1-u4-l3',
          sourceTag: '익힘 핵심유형',
          prompt: '길이가 <b>' + len + ' cm</b>인 연필의 왼쪽 끝을 자의 눈금 <b>' + start + '</b>에 맞추어 놓았습니다. 연필의 오른쪽 끝은 자의 눈금 얼마에 놓일까요?',
          speechText: len + ' 센티미터 연필을 눈금 ' + start + '에 맞추면 오른쪽 끝은 눈금 얼마에 놓일까요?',
          inputType: 'keypad',
          answer: String(end),
          answerDisplay: '눈금 ' + end,
          hints: ['눈금 ' + start + '에서 오른쪽으로 ' + len + ' cm만큼 더 가야 해요!', start + ' + ' + len + '을 계산해 보세요.', start + ' + ' + len + ' = ' + end + '이에요!'],
          explanation: '시작 눈금 ' + start + '에서 ' + len + '만큼 더하면 ' + start + ' + ' + len + ' = ' + end + '입니다.',
          parentTip: '‘끝 눈금 = 시작 눈금 + 물건 길이’ 거꾸로 추론 문제입니다.'
        };
      }
    },
    {
      id: 'u21_4_lv2_estimate_closest',
      lessonIds: ['2-1-u4-l4'],
      level: 2,
      layoutWidth: 'full',
      printWeight: 1.7,
      generate: function (rng, ctx) {
        const names = rng.shuffle(NAMES).slice(0, 4);
        const real = rng.int(16, 26);
        const d0 = rng.pick([1, 2]);
        const g0 = real + (rng.bool() ? d0 : -d0);
        const g1 = real + d0 + rng.int(3, 6);
        const g2 = real - d0 - rng.int(4, 7);
        const g3 = real + d0 + rng.int(8, 12);
        const ans = names[0];
        return {
          fp: 'u21_4_estc_' + real + '_' + d0,
          lessonId: (ctx && ctx.lessonId) || '2-1-u4-l4',
          sourceTag: '익힘 핵심유형',
          prompt: '필통의 길이를 어림해 보았습니다. 실제 필통의 길이가 <b>' + real + ' cm</b>일 때, 가장 <b>가깝게 어림한 친구</b>는 누구인가요?',
          speechText: '실제 길이가 ' + real + ' 센티미터일 때 가장 가깝게 어림한 친구는 누구인가요?',
          visual: {
            type: 'info-table',
            headers: ['이름', names[0], names[1], names[2], names[3]],
            rows: [['어림한 길이', g0 + ' cm', g1 + ' cm', g2 + ' cm', g3 + ' cm']]
          },
          inputType: 'choice',
          choices: rng.shuffle(names.slice()),
          answer: ans,
          answerDisplay: ans + ' (' + g0 + ' cm)',
          hints: ['각 친구의 어림값과 실제 길이(' + real + ' cm)의 차이를 구해 보세요.', ans + '의 차이는 딱 ' + d0 + ' cm예요!', '차이가 가장 작은 친구는 ' + ans + '이에요!'],
          explanation: '실제 길이 ' + real + ' cm와 차이가 ' + d0 + ' cm로 가장 작은 친구는 ' + ans + '입니다.',
          parentTip: '실제보다 조금 짧게 어림해도 차이가 더 작으면 더 정확하게 어림한 것입니다.'
        };
      }
    },
    {
      id: 'u21_4_lv2_clip_compare_objs',
      lessonIds: ['2-1-u4-l1', '2-1-u4-l5'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        const a = rng.int(7, 12);
        const b = rng.int(3, a - 2);
        const diff = a - b;
        return {
          fp: 'u21_4_cco_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '2-1-u4-l1',
          sourceTag: '익힘 핵심유형',
          prompt: '같은 클립으로 길이를 재었더니 풀은 <b>클립 ' + b + '개</b>, 가위는 <b>클립 ' + a + '개</b> 길이였습니다. 가위는 풀보다 클립 몇 개만큼 더 긴가요?',
          speechText: '클립 ' + a + '개 길이인 가위는 클립 ' + b + '개 길이인 풀보다 클립 몇 개 더 긴가요?',
          visual: {
            type: 'compare-bar',
            bars: [
              { label: '가위', value: a, text: '클립 ' + a + '개' },
              { label: '풀', value: b, text: '클립 ' + b + '개' }
            ],
            diff: { fromIdx: 0, toIdx: 1, label: '클립 ?개 더 김' }
          },
          inputType: 'keypad',
          answerUnit: '개',
          answer: String(diff),
          answerDisplay: diff + '개',
          hints: ['같은 클립으로 재었으므로 개수를 바로 빼서 비교할 수 있어요.', a + ' − ' + b + '을 계산해 보세요.', a + ' − ' + b + ' = ' + diff + '개만큼 더 길어요!'],
          explanation: a + ' − ' + b + ' = ' + diff + '개만큼 더 깁니다.',
          parentTip: '같은 단위로 재어야 두 물건의 길이를 바로 비교할 수 있음을 확인해 주세요.'
        };
      }
    },
    {
      id: 'u21_4_lv2_approx_ruler',
      lessonIds: ['2-1-u4-l4'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        const base = rng.int(5, 10);
        const nearHigh = rng.bool();
        const endPos = nearHigh ? (base + 0.8) : (base + 0.2);
        const desc = nearHigh ? (base + ' cm와 ' + (base + 1) + ' cm 사이이며 <b>' + (base + 1) + ' cm에 더 가깝습니다</b>') : (base + ' cm와 ' + (base + 1) + ' cm 사이이며 <b>' + base + ' cm에 더 가깝습니다</b>');
        const ans = (nearHigh ? (base + 1) : base) + ' cm';
        return {
          fp: 'u21_4_apr_' + base + '_' + nearHigh,
          lessonId: (ctx && ctx.lessonId) || '2-1-u4-l4',
          sourceTag: '익힘 핵심유형',
          prompt: '자로 크레파스를 재었더니 오른쪽 끝이 ' + desc + '. 크레파스의 길이는 <b>약 몇 cm</b>인가요?',
          speechText: base + '와 ' + (base + 1) + ' 사이에서 더 가까운 눈금으로 읽으면 약 몇 센티미터인가요?',
          visual: {
            type: 'ruler-measure',
            minVal: 0, maxVal: 12, step: 1,
            startVal: 0, endVal: endPos,
            objShape: 'bar', objColor: '#EC4899', objStroke: '#BE185D', objLabel: '크레파스'
          },
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, [
            (nearHigh ? base : base + 1) + ' cm',
            (base + 2) + ' cm',
            Math.max(1, base - 1) + ' cm'
          ]),
          answer: ans,
          answerDisplay: '약 ' + ans,
          hints: ['눈금 사이에 끝이 놓이면 더 가까운 쪽 눈금으로 ‘약 ○ cm’라고 읽어요!', '어느 숫자에 더 가깝다고 했는지 다시 읽어 보세요.', '약 ' + ans + '예요!'],
          explanation: '더 가까운 눈금이 ' + ans + '이므로 약 ' + ans + '라고 읽습니다.',
          parentTip: '2학년 1학기에서는 1 cm보다 작은 단위 대신 더 가까운 눈금으로 ‘약 ○ cm’라고 읽습니다.'
        };
      }
    },
    {
      id: 'u21_4_lv2_diff_unit_cannot_compare',
      lessonIds: ['2-1-u4-l1'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        const ans = '재는 단위(클립과 지우개)의 길이가 서로 다르기 때문입니다.';
        return {
          fp: 'u21_4_diffunit',
          lessonId: (ctx && ctx.lessonId) || '2-1-u4-l1',
          sourceTag: '익힘 핵심유형',
          prompt: '필통은 <b>클립 5개</b> 길이이고, 수첩은 <b>지우개 4개</b> 길이입니다. 숫자만 보고 “필통이 수첩보다 더 길다”고 바로 말할 수 <b>없는 이유</b>는 무엇인가요?',
          speechText: '클립 5개와 지우개 4개를 숫자만 보고 바로 비교할 수 없는 이유는 무엇인가요?',
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, [
            '5보다 4가 더 큰 수이기 때문입니다.',
            '클립과 지우개는 길이가 항상 같기 때문입니다.',
            '필통은 길이를 잴 수 없기 때문입니다.'
          ]),
          answer: ans,
          answerDisplay: ans,
          hints: ['클립 1개와 지우개 1개의 길이가 서로 달라요!', '단위가 다르면 개수만으로 어느 쪽이 긴지 비교할 수 없어요.'],
          explanation: '재는 단위의 길이가 서로 다르면 개수만으로 길이를 비교할 수 없습니다.',
          parentTip: '표준 단위(1 cm)가 왜 필요한지 이해하는 교과서 핵심 발문입니다.'
        };
      }
    },
    {
      id: 'u21_4_lv2_draw_line_cm',
      lessonIds: ['2-1-u4-l2', '2-1-u4-l3'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        const len = rng.int(6, 12);
        const ans = '눈금 0에 점을 찍고, 눈금 ' + len + '에 점을 찍어 반듯하게 잇는다.';
        return {
          fp: 'u21_4_draw_' + len,
          lessonId: (ctx && ctx.lessonId) || '2-1-u4-l2',
          sourceTag: '익힘 핵심유형',
          prompt: '자를 사용하여 길이가 <b>' + len + ' cm</b>인 곧은 선을 바르게 그리는 방법을 고르세요.',
          speechText: '자로 길이가 ' + len + ' 센티미터인 곧은 선을 바르게 그리는 방법은 무엇인가요?',
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, [
            '눈금 1에 점을 찍고, 눈금 ' + len + '에 점을 찍어 잇는다.',
            '눈금 0에 점을 찍고, 눈금 ' + (len - 1) + '에 점을 찍어 잇는다.',
            '눈금 2에 점을 찍고, 눈금 ' + (len + 1) + '에 점을 찍어 잇는다.'
          ]),
          answer: ans,
          answerDisplay: ans,
          hints: ['눈금 0에서 시작해야 눈금 ' + len + '까지가 정확히 ' + len + ' cm가 돼요!'],
          explanation: '눈금 0에서 눈금 ' + len + '까지 반듯하게 그어야 길이가 ' + len + ' cm가 됩니다.',
          parentTip: '자를 대고 선을 그을 때 자가 움직이지 않게 왼손으로 꾹 누르고 0부터 긋게 해 주세요.'
        };
      }
    },
    {
      id: 'u21_4_lv2_three_objs_order',
      lessonIds: ['2-1-u4-l3', '2-1-u4-l5'],
      level: 2,
      layoutWidth: 'full',
      printWeight: 1.7,
      generate: function (rng, ctx) {
        const a = rng.int(12, 16);
        const b = a + rng.int(4, 7);
        const c = b + rng.int(4, 7);
        const ans = '가 → 다 → 나';
        return {
          fp: 'u21_4_ord3_' + a + '_' + b + '_' + c,
          lessonId: (ctx && ctx.lessonId) || '2-1-u4-l5',
          sourceTag: '익힘 핵심유형',
          prompt: '세 색테이프 <b>가(' + c + ' cm)</b>, <b>나(' + a + ' cm)</b>, <b>다(' + b + ' cm)</b>를 <b>긴 것부터</b> 차례대로 나열한 것을 고르세요.',
          speechText: '세 색테이프를 긴 것부터 차례대로 나열한 것을 고르세요.',
          inputType: 'choice',
          choices: uniqueChoices(rng, ans, ['나 → 다 → 가', '가 → 나 → 다', '다 → 가 → 나']),
          answer: ans,
          answerDisplay: ans,
          hints: [
            c + ' cm(가) > ' + b + ' cm(다) > ' + a + ' cm(나) 순서예요!',
            '긴 것부터 쓰면 ' + ans + '예요!'
          ],
          explanation: c + ' > ' + b + ' > ' + a + '이므로 긴 것부터 차례대로 나열하면 ' + ans + '입니다.',
          parentTip: '각 기호 위에 숫자를 먼저 크게 써 놓고 크기 순서를 비교하게 해 주세요.'
        };
      }
    },

    /* ======================== LV.3 응용문제 (9종) ======================== */
    {
      id: 'u21_4_lv3_clip_to_cm',
      lessonIds: ['2-1-u4-l1', '2-1-u4-l5'],
      level: 3,
      layoutWidth: 'full',
      printWeight: 2.0,
      generate: function (rng, ctx) {
        const unitCm = rng.pick([3, 4, 5]);
        const count = rng.int(3, 6);
        const total = unitCm * count;
        const unitName = unitCm === 3 ? '클립' : '지우개';
        const objLabel = rng.pick(['연필', '책갈피', '리본', '색연필']);
        return {
          fp: 'u21_4_c2cm_' + unitCm + '_' + count,
          lessonId: (ctx && ctx.lessonId) || '2-1-u4-l5',
          sourceTag: '응용 · 단위 길이 환산',
          prompt: '<b>' + unitName + ' 1개의 길이가 ' + unitCm + ' cm</b>입니다. 그림과 같이 잰 <b>' + objLabel + '</b>의 길이는 모두 몇 cm인가요?',
          speechText: unitName + ' 1개가 ' + unitCm + ' 센티미터일 때 ' + count + '개 길이인 ' + objLabel + '은 몇 센티미터인가요?',
          visual: { type: 'clip-measure', count: count, unitName: unitName, objLabel: objLabel, unitCm: unitCm },
          inputType: 'keypad',
          answerUnit: 'cm',
          answer: String(total),
          answerDisplay: total + ' cm',
          hints: [unitName + '이 모두 ' + count + '개 놓여 있어요.', unitCm + ' cm를 ' + count + '번 더해요: ' + Array(count).fill(unitCm).join(' + '), '모두 더하면 ' + total + ' cm예요!'],
          explanation: unitCm + ' cm짜리 ' + unitName + '이 ' + count + '개이므로 ' + Array(count).fill(unitCm).join(' + ') + ' = ' + total + ' cm입니다.',
          parentTip: '곱셈을 배우기 전이므로 ' + unitCm + ' cm씩 뛰어 세기나 덧셈으로 구하도록 도와주세요.'
        };
      }
    },
    {
      id: 'u21_4_lv3_two_broken_rulers',
      lessonIds: ['2-1-u4-l3'],
      level: 3,
      layoutWidth: 'full',
      printWeight: 2.0,
      generate: function (rng, ctx) {
        const s1 = rng.int(2, 4), len1 = rng.int(4, 7), e1 = s1 + len1;
        const s2 = rng.int(3, 5), diff = rng.int(1, 3), len2 = len1 + diff, e2 = s2 + len2;
        return {
          fp: 'u21_4_2br_' + s1 + '_' + len1 + '_' + s2 + '_' + len2,
          lessonId: (ctx && ctx.lessonId) || '2-1-u4-l3',
          sourceTag: '응용 · 두 물건 길이 비교',
          prompt: '빨간 연필은 자의 눈금 <b>' + s1 + '</b>에서 <b>' + e1 + '</b>까지, 파란 연필은 눈금 <b>' + s2 + '</b>에서 <b>' + e2 + '</b>까지 놓여 있습니다. 두 연필 길이의 <b>합</b>은 몇 cm인가요?',
          speechText: '눈금 ' + s1 + '에서 ' + e1 + '까지인 연필과 눈금 ' + s2 + '에서 ' + e2 + '까지인 연필 길이의 합은 몇 센티미터인가요?',
          visual: {
            type: 'composite-pair',
            layout: 'col',
            fullWidth: true,
            items: [
              { label: '빨간 연필', visual: { type: 'ruler-error', mode: 'broken', minVal: s1 - 1, maxVal: e1 + 1, startVal: s1, endVal: e1, objShape: 'pencil', objColor: '#FB7185', objStroke: '#BE123C', objLabel: '빨강' } },
              { label: '파란 연필', visual: { type: 'ruler-error', mode: 'broken', minVal: s2 - 1, maxVal: e2 + 1, startVal: s2, endVal: e2, objShape: 'pencil', objColor: '#60A5FA', objStroke: '#1D4ED8', objLabel: '파랑' } }
            ]
          },
          inputType: 'keypad',
          answerUnit: 'cm',
          answer: String(len1 + len2),
          answerDisplay: (len1 + len2) + ' cm',
          hints: ['빨간 연필 길이 = ' + e1 + ' − ' + s1 + ' = ' + len1 + ' cm', '파란 연필 길이 = ' + e2 + ' − ' + s2 + ' = ' + len2 + ' cm', '두 연필의 합 = ' + len1 + ' + ' + len2 + ' = ' + (len1 + len2) + ' cm예요!'],
          explanation: '빨간 연필 ' + len1 + ' cm + 파란 연필 ' + len2 + ' cm = ' + (len1 + len2) + ' cm입니다.',
          parentTip: '각 연필의 실제 길이를 먼저 따로 구한 뒤 마지막에 더하도록 2단계로 나누어 주세요.'
        };
      }
    },
    {
      id: 'u21_4_lv3_cut_left_cm',
      lessonIds: ['2-1-u4-l3', '2-1-u4-l5'],
      level: 3,
      layoutWidth: 'full',
      printWeight: 1.9,
      generate: function (rng, ctx) {
        const total = rng.int(45, 75);
        const c1 = rng.int(12, 24);
        const c2 = rng.int(11, 22);
        const left = total - c1 - c2;
        if (left < 5) return null;
        return {
          fp: 'u21_4_cut_' + total + '_' + c1 + '_' + c2,
          lessonId: (ctx && ctx.lessonId) || '2-1-u4-l5',
          sourceTag: '응용 · 2단계 길이 문장제',
          prompt: '길이가 <b>' + total + ' cm</b>인 끈에서 <b>' + c1 + ' cm</b>를 잘라 쓰고, 다시 <b>' + c2 + ' cm</b>를 잘라 썼습니다. 남은 끈의 길이는 몇 cm인가요?',
          speechText: total + ' 센티미터 끈에서 ' + c1 + ' 센티미터와 ' + c2 + ' 센티미터를 잘라 쓰면 몇 센티미터가 남나요?',
          inputType: 'keypad',
          answerUnit: 'cm',
          answer: String(left),
          answerDisplay: left + ' cm',
          hints: ['잘라 쓴 끈은 모두 ' + c1 + ' + ' + c2 + ' = ' + (c1 + c2) + ' cm예요.', '처음 길이에서 잘라 쓴 길이를 빼요.', total + ' − ' + (c1 + c2) + ' = ' + left + ' cm예요!'],
          explanation: total + ' − (' + c1 + ' + ' + c2 + ') = ' + total + ' − ' + (c1 + c2) + ' = ' + left + ' cm입니다.',
          parentTip: '세 수의 뺄셈과 길이 개념을 함께 복습하는 문제입니다.'
        };
      }
    },
    {
      id: 'u21_4_lv3_span_approx_calc',
      lessonIds: ['2-1-u4-l4', '2-1-u4-l1'],
      level: 3,
      layoutWidth: 'full',
      printWeight: 1.9,
      generate: function (rng, ctx) {
        const span = rng.pick([12, 14, 15]);
        const cnt = rng.int(3, 5);
        const ans = span * cnt;
        return {
          fp: 'u21_4_spn_' + span + '_' + cnt,
          lessonId: (ctx && ctx.lessonId) || '2-1-u4-l4',
          sourceTag: '응용 · 내 한 뼘으로 어림',
          prompt: '지아의 한 뼘 길이는 약 <b>' + span + ' cm</b>입니다. 책상의 가로 길이를 한 뼘으로 재었더니 꼭 <b>' + cnt + '뼘</b>이었습니다. 책상의 가로 길이는 약 몇 cm인가요?',
          speechText: '한 뼘이 약 ' + span + ' 센티미터일 때 ' + cnt + '뼘이면 약 몇 센티미터인가요?',
          inputType: 'keypad',
          answerUnit: 'cm',
          answer: String(ans),
          answerDisplay: '약 ' + ans + ' cm',
          hints: ['한 뼘이 ' + span + ' cm이므로 ' + span + '을 ' + cnt + '번 더해요!', Array(cnt).fill(span).join(' + '), '모두 더하면 약 ' + ans + ' cm예요!'],
          explanation: Array(cnt).fill(span).join(' + ') + ' = ' + ans + ' cm입니다.',
          parentTip: '아이의 한 뼘 길이를 기준 삼아 집 안 물건 길이를 어림해 보는 활동과 똑같은 문제입니다.'
        };
      }
    },
    {
      id: 'u21_4_lv3_compare_3_objs',
      lessonIds: ['2-1-u4-l5'],
      level: 3,
      layoutWidth: 'full',
      printWeight: 2.0,
      generate: function (rng, ctx) {
        const a = rng.int(14, 24);
        const d1 = rng.int(4, 9);
        const d2 = rng.int(3, 8);
        const b = a + d1;
        const c = b - d2;
        return {
          fp: 'u21_4_c3_' + a + '_' + d1 + '_' + d2,
          lessonId: (ctx && ctx.lessonId) || '2-1-u4-l5',
          sourceTag: '응용 · 세 물건 길이',
          prompt: '세 색연필의 길이 설명을 보고, <b>초록 색연필</b>의 길이는 몇 cm인지 구해 보세요.',
          speechText: '빨강, 파랑, 초록 색연필의 단서를 보고 초록 색연필의 길이를 구해 보세요.',
          visual: {
            type: 'compare-bar',
            bars: [
              { label: '빨강', value: a, text: a + ' cm' },
              { label: '파랑', value: b, text: '빨강 + ' + d1 + ' cm', blank: true },
              { label: '초록', value: c, text: '파랑 − ' + d2 + ' cm (= ?)', blank: true }
            ]
          },
          inputType: 'keypad',
          answerUnit: 'cm',
          answer: String(c),
          answerDisplay: c + ' cm',
          hints: ['먼저 파란 색연필: ' + a + ' + ' + d1 + ' = ' + b + ' cm', '초록 색연필은 파란 색연필보다 ' + d2 + ' cm 짧아요.', b + ' − ' + d2 + ' = ' + c + ' cm예요!'],
          explanation: '파랑 = ' + a + ' + ' + d1 + ' = ' + b + ' cm, 초록 = ' + b + ' − ' + d2 + ' = ' + c + ' cm입니다.',
          parentTip: '빨강 → 파랑 → 초록 순서로 숫자를 옆에 적으며 풀면 틀리지 않습니다.'
        };
      }
    },
    {
      id: 'u21_4_lv3_short_ruler_twice',
      lessonIds: ['2-1-u4-l2', '2-1-u4-l3'],
      level: 3,
      layoutWidth: 'full',
      printWeight: 1.9,
      generate: function (rng, ctx) {
        const ruler = rng.pick([15, 20]);
        const extra = rng.int(4, ruler - 3);
        const total = ruler + ruler + extra;
        return {
          fp: 'u21_4_sr2_' + ruler + '_' + extra,
          lessonId: (ctx && ctx.lessonId) || '2-1-u4-l3',
          sourceTag: '응용 · 짧은 자로 재기',
          prompt: '길이가 <b>' + ruler + ' cm</b>인 짧은 자로 도화지의 가로 길이를 재었더니 자로 <b>2번</b> 재고 <b>' + extra + ' cm</b>가 더 있었습니다. 도화지의 가로 길이는 몇 cm인가요?',
          speechText: ruler + ' 센티미터 자로 2번 재고 ' + extra + ' 센티미터가 더 있으면 모두 몇 센티미터인가요?',
          inputType: 'keypad',
          answerUnit: 'cm',
          answer: String(total),
          answerDisplay: total + ' cm',
          hints: [ruler + ' cm 자로 2번 재면 ' + ruler + ' + ' + ruler + ' = ' + (ruler * 2) + ' cm예요.', '여기에 남은 ' + extra + ' cm를 더해요.', (ruler * 2) + ' + ' + extra + ' = ' + total + ' cm예요!'],
          explanation: ruler + ' + ' + ruler + ' + ' + extra + ' = ' + total + ' cm입니다.',
          parentTip: '자보다 긴 물건을 잴 때 이어 재는 원리를 덧셈식으로 확인합니다.'
        };
      }
    },
    {
      id: 'u21_4_lv3_estimate_check_diff',
      lessonIds: ['2-1-u4-l4', '2-1-u4-l5'],
      level: 3,
      layoutWidth: 'half',
      printWeight: 1.8,
      generate: function (rng, ctx) {
        const est = rng.int(18, 25);
        const diff = rng.int(2, 5);
        const isShorter = rng.bool();
        const real = isShorter ? (est + diff) : (est - diff);
        return {
          fp: 'u21_4_ecd_' + est + '_' + diff + '_' + isShorter,
          lessonId: (ctx && ctx.lessonId) || '2-1-u4-l4',
          sourceTag: '응용 · 어림과 실제 차이',
          prompt: '공책의 길이를 <b>' + est + ' cm</b>로 어림하여 자로 재어 보았더니, 어림한 길이가 실제 길이보다 <b>' + diff + ' cm 더 ' + (isShorter ? '짧았습니다' : '길었습니다') + '</b>. 공책의 실제 길이는 몇 cm인가요?',
          speechText: est + ' 센티미터로 어림했는데 실제보다 ' + diff + ' 센티미터 더 ' + (isShorter ? '짧았다면' : '길었다면') + ' 실제 길이는 몇 센티미터인가요?',
          inputType: 'keypad',
          answerUnit: 'cm',
          answer: String(real),
          answerDisplay: real + ' cm',
          hints: [
            isShorter ? ('어림한 길이(' + est + ' cm)가 실제보다 짧았으므로 실제 길이는 더 길어요!') : ('어림한 길이(' + est + ' cm)가 실제보다 길었으므로 실제 길이는 더 짧아요!'),
            est + (isShorter ? ' + ' : ' − ') + diff + ' = ' + real + ' cm예요!'
          ],
          explanation: est + (isShorter ? ' + ' : ' − ') + diff + ' = ' + real + ' cm입니다.',
          parentTip: '‘어림값이 실제보다 짧다/길다’ 문장을 거꾸로 해석해 실제 길이를 찾는 문제입니다.'
        };
      }
    },
    {
      id: 'u21_4_lv3_broken_ruler_3objs',
      lessonIds: ['2-1-u4-l3', '2-1-u4-l5'],
      level: 3,
      layoutWidth: 'full',
      printWeight: 1.9,
      generate: function (rng, ctx) {
        const sA = 2, eA = 9;   // 7 cm
        const sB = 4, eB = 13;  // 9 cm
        const sC = 1, eC = 7;   // 6 cm
        return {
          fp: 'u21_4_3brok',
          lessonId: (ctx && ctx.lessonId) || '2-1-u4-l3',
          sourceTag: '응용 · 부러진 자 비교',
          prompt: '부러진 자로 세 물건의 길이를 재었습니다. <b>가장 긴 물건</b>과 <b>가장 짧은 물건</b>의 길이 차이는 몇 cm인가요?',
          speechText: '부러진 자로 잰 세 물건 중 가장 긴 물건과 가장 짧은 물건의 길이 차이는 몇 센티미터인가요?',
          visual: {
            type: 'info-table',
            headers: ['물건', '시작 눈금', '끝 눈금'],
            rows: [
              ['가 연필', '2 cm', '9 cm'],
              ['나 크레파스', '4 cm', '13 cm'],
              ['다 지우개 띠', '1 cm', '7 cm']
            ]
          },
          inputType: 'keypad',
          answerUnit: 'cm',
          answer: '3',
          answerDisplay: '3 cm (나 9 cm − 다 6 cm)',
          hints: [
            '가 = 9 − 2 = 7 cm, 나 = 13 − 4 = 9 cm, 다 = 7 − 1 = 6 cm예요!',
            '가장 긴 나(9 cm)에서 가장 짧은 다(6 cm)를 빼면 9 − 6 = 3 cm예요!'
          ],
          explanation: '가 7 cm, 나 9 cm, 다 6 cm이므로 가장 긴 것과 가장 짧은 것의 차이는 9 − 6 = 3 cm입니다.',
          parentTip: '눈금 숫자 13만 보고 비교하지 않고 세 물건의 실제 길이를 각각 구한 뒤 비교하게 해 주세요.'
        };
      }
    },
    {
      id: 'u21_4_lv3_concat_three_tapes',
      lessonIds: ['2-1-u4-l5'],
      level: 3,
      layoutWidth: 'full',
      printWeight: 1.9,
      generate: function (rng, ctx) {
        const a = rng.int(8, 14);
        const b = rng.int(9, 15);
        const c = rng.int(7, 13);
        const ans = a + b + c;
        return {
          fp: 'u21_4_cat3_' + a + '_' + b + '_' + c,
          lessonId: (ctx && ctx.lessonId) || '2-1-u4-l5',
          sourceTag: '응용 · 세 테이프 잇기',
          prompt: '길이가 <b>' + a + ' cm</b>, <b>' + b + ' cm</b>, <b>' + c + ' cm</b>인 색테이프 3장을 겹치지 않게 한 줄로 이어 붙였습니다. 전체 길이는 몇 cm인가요?',
          speechText: a + ' 센티미터, ' + b + ' 센티미터, ' + c + ' 센티미터를 겹치지 않게 이으면 모두 몇 센티미터인가요?',
          visual: {
            type: 'path-distance',
            mode: 'linear',
            nodes: ['시작', '이음 1', '이음 2', '끝'],
            segments: [a + ' cm', b + ' cm', c + ' cm'],
            totalLabel: '전체 길이 = ? cm'
          },
          inputType: 'keypad',
          answerUnit: 'cm',
          answer: String(ans),
          answerDisplay: ans + ' cm',
          hints: [
            '세 테이프의 길이를 앞에서부터 차례대로 더해요!',
            a + ' + ' + b + ' = ' + (a + b) + ' cm, 여기에 ' + c + ' cm를 더하면 ' + ans + ' cm예요!'
          ],
          explanation: a + ' + ' + b + ' + ' + c + ' = ' + ans + ' cm입니다.',
          parentTip: '3단원의 세 수의 덧셈을 길이 측정 문장제에 적용하는 문제입니다.'
        };
      }
    },

    /* ======================== LV.4 ★심화문제 (8종) ======================== */
    {
      id: 'u21_4_lv4_overlap_cm',
      lessonIds: ['2-1-u4-l3', '2-1-u4-l5'],
      level: 4,
      layoutWidth: 'full',
      printWeight: 2.5,
      generate: function (rng, ctx) {
        const a = rng.int(18, 32);
        const b = rng.int(16, 28);
        const ov = rng.int(4, 9);
        const ans = a + b - ov;
        return {
          fp: 'u21_4_ov_' + a + '_' + b + '_' + ov,
          lessonId: (ctx && ctx.lessonId) || '2-1-u4-l5',
          sourceTag: '★심화 · 겹친 막대 (cm)',
          prompt: '길이가 <b>' + a + ' cm</b>와 <b>' + b + ' cm</b>인 두 종이 띠를 <b>' + ov + ' cm</b>만큼 겹쳐 붙였습니다. 이어 붙인 전체 길이는 몇 cm인가요?',
          speechText: a + ' 센티미터와 ' + b + ' 센티미터를 ' + ov + ' 센티미터 겹쳐 붙이면 전체 길이는 몇 센티미터인가요?',
          visual: {
            type: 'tape-overlap',
            mode: 'overlap',
            labelA: a + ' cm',
            labelB: b + ' cm',
            labelOverlap: ov + ' cm',
            totalLabel: '전체 길이 = ? cm'
          },
          inputType: 'keypad',
          answerUnit: 'cm',
          answer: String(ans),
          answerDisplay: ans + ' cm',
          hints: ['겹치지 않고 이었다면 ' + a + ' + ' + b + ' = ' + (a + b) + ' cm예요.', ov + ' cm만큼 겹쳤으므로 겹친 길이를 한 번 빼야 해요!', (a + b) + ' − ' + ov + ' = ' + ans + ' cm예요!'],
          explanation: '(' + a + ' + ' + b + ') − ' + ov + ' = ' + (a + b) + ' − ' + ov + ' = ' + ans + ' cm입니다.',
          parentTip: '2-2에서 다시 나오는 ‘겹친 테이프’의 cm 입문 버전입니다!'
        };
      }
    },
    {
      id: 'u21_4_lv4_find_overlap_cm',
      lessonIds: ['2-1-u4-l3', '2-1-u4-l5'],
      level: 4,
      layoutWidth: 'full',
      printWeight: 2.5,
      generate: function (rng, ctx) {
        const a = rng.int(22, 36);
        const b = rng.int(18, 30);
        const ov = rng.int(5, 11);
        const total = a + b - ov;
        return {
          fp: 'u21_4_fov_' + a + '_' + b + '_' + ov,
          lessonId: (ctx && ctx.lessonId) || '2-1-u4-l5',
          sourceTag: '★심화 · 겹친 길이 역산',
          prompt: '<b>' + a + ' cm</b>와 <b>' + b + ' cm</b> 막대를 조금 겹쳐 붙였더니 전체 길이가 <b>' + total + ' cm</b>가 되었습니다. 겹친 부분은 몇 cm인가요?',
          speechText: a + ' 센티미터와 ' + b + ' 센티미터를 겹쳐 전체가 ' + total + ' 센티미터가 되었다면 겹친 길이는 몇 센티미터인가요?',
          visual: {
            type: 'tape-overlap',
            mode: 'overlap',
            labelA: a + ' cm',
            labelB: b + ' cm',
            labelOverlap: '? cm',
            totalLabel: '전체 ' + total + ' cm'
          },
          inputType: 'keypad',
          answerUnit: 'cm',
          answer: String(ov),
          answerDisplay: ov + ' cm',
          hints: ['겹치지 않았을 때 합은 ' + a + ' + ' + b + ' = ' + (a + b) + ' cm예요.', '줄어든 길이가 바로 겹친 길이예요!', (a + b) + ' − ' + total + ' = ' + ov + ' cm예요!'],
          explanation: (a + b) + ' − ' + total + ' = ' + ov + ' cm만큼 겹쳤습니다.',
          parentTip: '‘겹치지 않은 합 − 실제 전체 길이 = 겹친 길이’ 원리를 그림으로 확인해 보세요.'
        };
      }
    },
    {
      id: 'u21_4_lv4_unit_convert_chain',
      lessonIds: ['2-1-u4-l1', '2-1-u4-l5'],
      level: 4,
      layoutWidth: 'full',
      printWeight: 2.5,
      generate: function (rng, ctx) {
        const clipCm = rng.pick([3, 4]);
        const eraserClips = 2;
        const pencilErasers = rng.int(2, 3);
        const eraserCm = clipCm * eraserClips;
        const pencilCm = eraserCm * pencilErasers;
        return {
          fp: 'u21_4_ucc_' + clipCm + '_' + pencilErasers,
          lessonId: (ctx && ctx.lessonId) || '2-1-u4-l1',
          sourceTag: '★심화 · 단위 이어 바꾸기',
          prompt: '다음 단서를 보고 <b>연필 한 자루의 길이</b>는 몇 cm인지 구해 보세요.',
          speechText: '클립, 지우개, 연필의 길이 관계를 보고 연필의 길이를 구해 보세요.',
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
          hints: ['먼저 지우개 1개의 길이를 구해요: ' + clipCm + ' + ' + clipCm + ' = ' + eraserCm + ' cm!', '연필은 지우개 ' + pencilErasers + '개 길이와 같아요.', Array(pencilErasers).fill(eraserCm).join(' + ') + ' = ' + pencilCm + ' cm예요!'],
          explanation: '지우개 1개 = ' + eraserCm + ' cm이므로 연필 = ' + Array(pencilErasers).fill(eraserCm).join(' + ') + ' = ' + pencilCm + ' cm입니다.',
          parentTip: '‘클립 → 지우개 → 연필’로 단계별로 길이를 바꾸어 적으면 깔끔하게 풀립니다!'
        };
      }
    },
    {
      id: 'u21_4_lv4_ruler_reverse_start',
      lessonIds: ['2-1-u4-l2', '2-1-u4-l3'],
      level: 4,
      layoutWidth: 'full',
      printWeight: 2.4,
      generate: function (rng, ctx) {
        const end = rng.int(12, 18);
        const len = rng.int(6, 10);
        const start = end - len;
        return {
          fp: 'u21_4_rst_' + end + '_' + len,
          lessonId: (ctx && ctx.lessonId) || '2-1-u4-l3',
          sourceTag: '★심화 · 시작 눈금 찾기',
          prompt: '길이가 <b>' + len + ' cm</b>인 크레파스를 자 위에 반듯하게 놓았더니 오른쪽 끝이 눈금 <b>' + end + '</b>에 닿았습니다. 크레파스의 <b>왼쪽 끝</b>은 자의 눈금 얼마에 놓여 있을까요?',
          speechText: len + ' 센티미터 크레파스의 오른쪽 끝이 눈금 ' + end + '에 있을 때 왼쪽 끝은 눈금 얼마일까요?',
          inputType: 'keypad',
          answer: String(start),
          answerDisplay: '눈금 ' + start,
          hints: ['끝 눈금(' + end + ')에서 왼쪽으로 ' + len + ' cm만큼 거꾸로 가야 해요!', end + ' − ' + len + '을 계산해 보세요.', end + ' − ' + len + ' = ' + start + '이에요!'],
          explanation: '시작 눈금 = 끝 눈금 − 길이 = ' + end + ' − ' + len + ' = ' + start + '입니다.',
          parentTip: '거꾸로 시작 눈금을 찾는 문제도 ‘끝 − 시작 = 길이’ 관계로 연결해 보세요.'
        };
      }
    },
    {
      id: 'u21_4_lv4_estimate_range',
      lessonIds: ['2-1-u4-l4', '2-1-u4-l5'],
      level: 4,
      layoutWidth: 'full',
      printWeight: 2.4,
      generate: function (rng, ctx) {
        const a = rng.int(15, 22);
        const b = a + rng.int(6, 10);
        const ans = a + Math.floor((b - a) / 2);
        return {
          fp: 'u21_4_rng_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '2-1-u4-l4',
          sourceTag: '★심화 · 조건으로 어림',
          prompt: '필통의 길이는 <b>' + a + ' cm보다 길고 ' + b + ' cm보다 짧습니다</b>. 다음 중 필통의 길이로 알맞은 것을 고르세요.',
          speechText: a + ' 센티미터보다 길고 ' + b + ' 센티미터보다 짧은 길이는 어느 것인가요?',
          inputType: 'choice',
          choices: uniqueChoices(rng, ans + ' cm', [
            (a - 2) + ' cm',
            (b + 3) + ' cm',
            (a - 5) + ' cm',
            (b + 6) + ' cm'
          ]),
          answer: ans + ' cm',
          answerDisplay: ans + ' cm',
          hints: [a + '보다 크고 ' + b + '보다 작은 수를 찾아야 해요.', '보기 중 ' + a + '과 ' + b + ' 사이에 있는 숫자는 하나뿐이에요!', '정답은 ' + ans + ' cm예요!'],
          explanation: a + ' < ' + ans + ' < ' + b + '이므로 알맞은 길이는 ' + ans + ' cm입니다.',
          parentTip: '두 기준 물건의 길이 사이에 놓이는 값을 찾는 어림 추론 문제입니다.'
        };
      }
    },
    {
      id: 'u21_4_lv4_overlap_three_strips',
      lessonIds: ['2-1-u4-l5'],
      level: 4,
      layoutWidth: 'full',
      printWeight: 2.5,
      generate: function (rng, ctx) {
        const len = rng.int(12, 18);
        const ov = rng.int(2, 4);
        // 3 strips of equal length len, overlapped at 2 joints by ov each
        const ans = len * 3 - ov * 2;
        return {
          fp: 'u21_4_ov3_' + len + '_' + ov,
          lessonId: (ctx && ctx.lessonId) || '2-1-u4-l5',
          sourceTag: '★심화 · 3장 겹쳐 잇기',
          prompt: '길이가 각각 <b>' + len + ' cm</b>인 색테이프 <b>3장</b>을 겹치는 부분이 각각 <b>' + ov + ' cm</b>가 되도록 한 줄로 이어 붙였습니다. 이어 붙인 전체 길이는 몇 cm인가요?',
          speechText: len + ' 센티미터 색테이프 3장을 겹치는 부분이 ' + ov + ' 센티미터씩 되게 이으면 전체 길이는 몇 센티미터인가요?',
          visual: {
            type: 'tape-overlap',
            mode: 'overlap3',
            labelEach: len + ' cm',
            labelOverlap: ov + ' cm',
            totalLabel: '전체 길이 = ? cm'
          },
          inputType: 'keypad',
          answerUnit: 'cm',
          answer: String(ans),
          answerDisplay: ans + ' cm',
          hints: [
            '겹치지 않고 3장을 이으면 ' + len + ' + ' + len + ' + ' + len + ' = ' + (len * 3) + ' cm예요.',
            '3장을 한 줄로 이으면 겹치는 곳은 3군데가 아니라 2군데예요!',
            (len * 3) + ' − (' + ov + ' + ' + ov + ') = ' + ans + ' cm예요!'
          ],
          explanation: '3장을 이으면 겹치는 곳이 2군데(' + (ov * 2) + ' cm)이므로 ' + (len * 3) + ' − ' + (ov * 2) + ' = ' + ans + ' cm입니다.',
          parentTip: '3장을 이을 때 겹치는 자리는 2곳(나무토막 자르기 원리)임을 그림으로 그려 확인해 주세요.'
        };
      }
    },
    {
      id: 'u21_4_lv4_find_piece_before_overlap',
      lessonIds: ['2-1-u4-l3', '2-1-u4-l5'],
      level: 4,
      layoutWidth: 'full',
      printWeight: 2.5,
      generate: function (rng, ctx) {
        const a = rng.int(16, 26);
        const b = rng.int(14, 24);
        const ov = rng.int(3, 6);
        const total = a + b - ov;
        return {
          fp: 'u21_4_fpbo_' + a + '_' + b + '_' + ov,
          lessonId: (ctx && ctx.lessonId) || '2-1-u4-l5',
          sourceTag: '★심화 · 겹치기 전 길이 찾기',
          prompt: '<b>' + a + ' cm</b> 색테이프와 길이를 모르는 파란 색테이프를 <b>' + ov + ' cm</b>만큼 겹쳐 붙였더니 전체 길이가 <b>' + total + ' cm</b>가 되었습니다. 파란 색테이프의 원래 길이는 몇 cm인가요?',
          speechText: a + ' 센티미터와 파란 색테이프를 ' + ov + ' 센티미터 겹쳐 전체가 ' + total + ' 센티미터가 되었다면 파란 색테이프는 몇 센티미터인가요?',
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
            '겹치기 전 두 테이프 길이의 합은 ' + total + ' + ' + ov + ' = ' + (total + ov) + ' cm예요!',
            '그중 빨간 테이프가 ' + a + ' cm이므로 파란 테이프 = ' + (total + ov) + ' − ' + a + ' = ' + b + ' cm예요!'
          ],
          explanation: '겹치기 전 합은 ' + total + ' + ' + ov + ' = ' + (total + ov) + ' cm이므로 파란 테이프는 ' + (total + ov) + ' − ' + a + ' = ' + b + ' cm입니다.',
          parentTip: '‘겹친 길이만큼 다시 더하면 겹치기 전 두 길이의 합이 된다’는 역산 사고력 문제입니다.'
        };
      }
    },
    {
      id: 'u21_4_lv4_unit_diff_in_cm',
      lessonIds: ['2-1-u4-l1', '2-1-u4-l5'],
      level: 4,
      layoutWidth: 'full',
      printWeight: 2.4,
      generate: function (rng, ctx) {
        const len = 24;
        // 24 cm = 4 cm clip x 6, or 6 cm eraser x 4
        return {
          fp: 'u21_4_udiff_24',
          lessonId: (ctx && ctx.lessonId) || '2-1-u4-l1',
          sourceTag: '★심화 · 단위 길이의 차',
          prompt: '똑같은 도화지의 가로 길이를 재었더니 <b>클립으로는 6번</b>, <b>지우개로는 4번</b>이었습니다. 클립 1개의 길이가 <b>4 cm</b>일 때, 지우개 1개는 클립 1개보다 몇 cm 더 긴가요?',
          speechText: '똑같은 도화지를 4 센티미터 클립으로 6번, 지우개로 4번 재었을 때 지우개는 클립보다 몇 센티미터 더 긴가요?',
          visual: {
            type: 'composite-pair',
            layout: 'col',
            fullWidth: true,
            items: [
              { label: '클립으로 재기 (1개 = 4 cm)', visual: { type: 'clip-measure', objLabel: '도화지 가로', unitName: '클립', count: 6, unitCm: 4 } },
              { label: '지우개로 재기 (1개 = ? cm)', visual: { type: 'clip-measure', objLabel: '도화지 가로', unitName: '지우개', count: 4 } }
            ]
          },
          inputType: 'keypad',
          answerUnit: 'cm',
          answer: '2',
          answerDisplay: '2 cm (지우개 6 cm − 클립 4 cm)',
          hints: [
            '먼저 도화지의 실제 가로 길이를 구해요: 4 cm씩 6번 = 4+4+4+4+4+4 = 24 cm!',
            '지우개 4번으로 24 cm이므로 지우개 1개는 6 cm예요 (6+6+6+6 = 24)!',
            '지우개(6 cm) − 클립(4 cm) = 2 cm 더 길어요!'
          ],
          explanation: '도화지 길이는 24 cm이므로 지우개 1개는 6 cm입니다. 따라서 6 − 4 = 2 cm 더 깁니다.',
          parentTip: '전체 길이를 먼저 구한 뒤 다른 단위의 1개 길이를 찾아 비교하는 종합 추론 문항입니다.'
        };
      }
    }
  ];

  MathBank.engine.registerTemplates('2-1-u4', templates);
})(window);
