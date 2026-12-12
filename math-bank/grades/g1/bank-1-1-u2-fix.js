/* =========================================================
   grades/g1/bank-1-1-u2-fix.js · 1학년 1학기 2단원 [여러 가지 모양] 검수 수정 패치 (8종)
   - 표 렌더러 오류 수정 (data-table -> info-table)
   - 지문·그림 불일치 및 중복 유형 해소
   - 1-1-u2 선행 금지 준수: 덧셈·뺄셈 계산 제거 -> 직접 세기·비교·표 읽기로 전환
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  if (!MathBank.engine || typeof MathBank.engine.registerTemplates !== 'function') return;

  const ko = MathBank.ko;
  const g1 = MathBank.g1 || {};
  const SOLID_OF = g1.SOLID_OF || {
    box: 'box', dice: 'box', giftbox: 'box', book: 'box', tissuebox: 'box', milkcarton: 'box', cube: 'box',
    cylinder: 'cylinder', can: 'cylinder', drum: 'cylinder', pipe: 'cylinder', battery: 'cylinder', log: 'cylinder', roll: 'cylinder',
    sphere: 'sphere', ball: 'sphere', globe: 'sphere', orange: 'sphere', marble: 'sphere', basketball: 'sphere'
  };
  const SOLID_KO = g1.SOLID_KO || { box: '상자', cylinder: '둥근기둥', sphere: '공' };
  const SOLID_TYPES = ['box', 'cylinder', 'sphere'];
  const OBJS_BY_TYPE = {
    box: ['dice', 'giftbox', 'book', 'tissuebox', 'milkcarton', 'cube'],
    cylinder: ['can', 'drum', 'pipe', 'battery', 'log', 'roll'],
    sphere: ['ball', 'globe', 'orange', 'marble', 'basketball']
  };
  const NAMES = ['지아', '수찬', '민준', '서연', '하윤', '도윤', '재이', '시우', '연우', '세미', '혜린', '시율'];

  function shapeName(type) {
    return (SOLID_KO[type] || type) + ' 모양';
  }

  function countBySolid(objs) {
    const counts = { box: 0, cylinder: 0, sphere: 0 };
    objs.forEach(function (o) {
      const t = SOLID_OF[o];
      if (t) counts[t]++;
    });
    return counts;
  }

  function makeSolidItems(objs) {
    return objs.map(function (o) { return { obj: o }; });
  }

  function distinctInts(rng, count, min, max) {
    const pool = [];
    for (let i = min; i <= max; i++) pool.push(i);
    return rng.shuffle(pool).slice(0, count);
  }

  const fixedTemplates = [
    /* 1) 지문·그림 일치: 준비한 모양들 중 특정 모양 개수 세기 */
    {
      id: 'u11_2_lv1_model_count_one',
      lessonIds: ['1-1-u2-l3'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const name = rng.pick(NAMES);
        const targetType = rng.pick(SOLID_TYPES);
        const total = rng.int(5, 8);
        const modelItems = [];
        for (let i = 0; i < total; i++) {
          modelItems.push(rng.pick(['box', 'cube', 'cylinder', 'can', 'sphere', 'ball']));
        }
        const counts = countBySolid(modelItems);
        if (counts[targetType] === 0) {
          modelItems[rng.int(0, total - 1)] = targetType;
        }
        const finalCounts = countBySolid(modelItems);
        const ans = finalCounts[targetType];
        const tName = shapeName(targetType);
        const toy = rng.pick(['로봇', '성', '기차', '집', '자동차']);
        return {
          fp: 'u11_2_l3_mco_v2_' + targetType + '_' + modelItems.join('_'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u2-l3',
          sourceTag: '교과서 개념',
          prompt: name + ko.j(name, '이가/가') + ' ' + toy + ko.j(toy, '을/를') + ' 만들려고 준비한 모양들입니다. 준비한 <b>' + tName + '</b>은 모두 몇 개인가요?',
          speechText: name + ko.j(name, '이가/가') + ' 준비한 ' + tName + '은 모두 몇 개인가요?',
          visual: { type: 'solid-shapes', items: makeSolidItems(modelItems), size: 'sm' },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: ans + '개',
          answerUnit: '개',
          hints: [
            '그림의 모양을 하나씩 보며 ' + tName + '을 찾아보세요.',
            '크기나 무늬가 달라도 ' + tName + '이면 모두 세어야 해요.',
            tName + '은 모두 ' + ans + '개예요!'
          ],
          explanation: '준비한 모양 중에서 ' + tName + '을 하나씩 세어 보면 모두 ' + ans + '개입니다.',
          parentTip: '블록 놀이를 하기 전에 각 모양을 몇 개씩 준비했는지 함께 세어 보세요.'
        };
      }
    },

    /* 2) 지문·그림 일치: 준비한 모양들 중 가장 많은 모양 찾기 */
    {
      id: 'u11_2_lv1_model_most_used',
      lessonIds: ['1-1-u2-l3'],
      level: 1,
      layoutWidth: 'half',
      printWeight: 1.5,
      generate: function (rng, ctx) {
        const majorType = rng.pick(SOLID_TYPES);
        const others = SOLID_TYPES.filter(function (t) { return t !== majorType; });
        const cMajor = rng.int(3, 4);
        const c1 = rng.int(1, cMajor - 1);
        const c2 = rng.int(1, cMajor - 1);
        const objs = [];
        for (let i = 0; i < cMajor; i++) objs.push(rng.pick([majorType].concat(OBJS_BY_TYPE[majorType])));
        for (let j = 0; j < c1; j++) objs.push(rng.pick([others[0]].concat(OBJS_BY_TYPE[others[0]])));
        for (let k = 0; k < c2; k++) objs.push(rng.pick([others[1]].concat(OBJS_BY_TYPE[others[1]])));
        const shuffled = rng.shuffle(objs);
        const counts = countBySolid(shuffled);
        const ans = shapeName(majorType);
        const choices = rng.shuffle(['상자 모양', '둥근기둥 모양', '공 모양']);
        return {
          fp: 'u11_2_l3_mmu_v2_' + majorType + '_' + shuffled.join('_'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u2-l3',
          sourceTag: '교과서 개념',
          prompt: '작품을 만들기 위해 준비한 모양들입니다. <b>가장 많이 준비한 모양</b>은 무엇인가요?',
          speechText: '작품을 만들기 위해 준비한 모양들 중에서 가장 많이 준비한 모양은 무엇인가요?',
          visual: { type: 'solid-shapes', items: makeSolidItems(shuffled), size: 'sm' },
          inputType: 'choice',
          choices: choices,
          answer: ans,
          answerDisplay: ans,
          hints: [
            '상자 모양, 둥근기둥 모양, 공 모양이 각각 몇 개인지 세어 보세요.',
            '상자 ' + counts.box + '개, 둥근기둥 ' + counts.cylinder + '개, 공 ' + counts.sphere + '개예요.',
            '가장 수가 큰 ' + ans + '이 정답이에요!'
          ],
          explanation: '상자 모양 ' + counts.box + '개, 둥근기둥 모양 ' + counts.cylinder + '개, 공 모양 ' + counts.sphere + '개이므로 가장 많이 준비한 모양은 ' + ans + '입니다.',
          parentTip: '세 종류의 개수를 각각 적어 놓고 비교하면 실수를 줄일 수 있습니다.'
        };
      }
    },

    /* 3) 지문·그림 일치: 준비한 모양들 중 없는 모양 찾기 */
    {
      id: 'u11_2_lv2_model_unused_shape',
      lessonIds: ['1-1-u2-l3'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        const missingType = rng.pick(SOLID_TYPES);
        const usedTypes = SOLID_TYPES.filter(function (t) { return t !== missingType; });
        const c1 = rng.int(2, 3);
        const c2 = rng.int(2, 3);
        const objs = [];
        for (let i = 0; i < c1; i++) objs.push(rng.pick(OBJS_BY_TYPE[usedTypes[0]]));
        for (let j = 0; j < c2; j++) objs.push(rng.pick(OBJS_BY_TYPE[usedTypes[1]]));
        const shuffled = rng.shuffle(objs);
        const ans = shapeName(missingType);
        const choices = rng.shuffle(['상자 모양', '둥근기둥 모양', '공 모양']);
        const toy = rng.pick(['로봇', '동물', '우주선', '성']);
        return {
          fp: 'u11_2_l3_mus_v2_' + missingType + '_' + shuffled.join('_'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u2-l3',
          sourceTag: '수학익힘 유형',
          prompt: toy + ko.j(toy, '을/를') + ' 만들려고 준비한 모양들입니다. <b>준비하지 않은 모양</b>은 무엇인가요?',
          speechText: toy + ko.j(toy, '을/를') + ' 만들려고 준비한 모양들 중에서 준비하지 않은 모양은 무엇인가요?',
          visual: { type: 'solid-shapes', items: makeSolidItems(shuffled), size: 'sm' },
          inputType: 'choice',
          choices: choices,
          answer: ans,
          answerDisplay: ans,
          hints: [
            '상자 모양, 둥근기둥 모양, 공 모양 중 없는 것을 찾아요.',
            shapeName(usedTypes[0]) + '과 ' + shapeName(usedTypes[1]) + '은 준비했어요.',
            '준비하지 않은 모양은 ' + ans + '이에요!'
          ],
          explanation: shapeName(usedTypes[0]) + '과 ' + shapeName(usedTypes[1]) + '만 준비했으므로 준비하지 않은 모양은 ' + ans + '입니다.',
          parentTip: '없는 모양을 찾을 때는 세 가지 모양 이름을 차례로 짚어 가며 확인하게 해 주세요.'
        };
      }
    },

    /* 4) 선행 덧셈 제거: 표를 보고 가장 많이/적게 사용한 모양 찾기 */
    {
      id: 'u11_2_lv2_model_total_count',
      lessonIds: ['1-1-u2-l3'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        const name = rng.pick(NAMES);
        const vals = distinctInts(rng, 3, 1, 8);
        const counts = { box: vals[0], cylinder: vals[1], sphere: vals[2] };
        const askMost = rng.bool();
        const targetVal = askMost ? Math.max.apply(null, vals) : Math.min.apply(null, vals);
        const targetType = SOLID_TYPES.find(function (t) { return counts[t] === targetVal; });
        const ans = shapeName(targetType);
        const choices = rng.shuffle(['상자 모양', '둥근기둥 모양', '공 모양']);
        return {
          fp: 'u11_2_l3_mtc_v2_' + vals.join('_') + '_' + (askMost ? 'M' : 'L'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u2-l3',
          sourceTag: '수학익힘 유형',
          prompt: name + ko.j(name, '이가/가') + ' 작품을 만드는 데 사용한 모양의 수입니다. <b>가장 ' + (askMost ? '많이' : '적게') + ' 사용한 모양</b>은 무엇인가요?',
          speechText: name + ko.j(name, '이가/가') + ' 작품을 만드는 데 가장 ' + (askMost ? '많이' : '적게') + ' 사용한 모양은 무엇인가요?',
          visual: {
            type: 'info-table',
            headers: ['모양', '상자 모양', '둥근기둥 모양', '공 모양'],
            rows: [['사용한 수', counts.box + '개', counts.cylinder + '개', counts.sphere + '개']]
          },
          inputType: 'choice',
          choices: choices,
          answer: ans,
          answerDisplay: ans,
          hints: [
            '표에서 세 가지 모양의 개수를 각각 읽어 보세요.',
            '상자 ' + counts.box + '개, 둥근기둥 ' + counts.cylinder + '개, 공 ' + counts.sphere + '개예요.',
            '수가 가장 ' + (askMost ? '큰' : '작은') + ' ' + ans + '이 정답이에요!'
          ],
          explanation: '상자 모양 ' + counts.box + '개, 둥근기둥 모양 ' + counts.cylinder + '개, 공 모양 ' + counts.sphere + '개이므로 가장 ' + (askMost ? '많이' : '적게') + ' 사용한 모양은 ' + ans + '입니다.',
          parentTip: '표를 읽고 세 수의 크기를 비교해 가장 많은 것과 가장 적은 것을 찾는 연습입니다.'
        };
      }
    },

    /* 5) 선행 뺄셈 제거: 두 모양 중 더 많은/적은 모양 비교 */
    {
      id: 'u11_2_lv2_model_diff_count',
      lessonIds: ['1-1-u2-l3'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        const pair = rng.sample(SOLID_TYPES, 2);
        const typeA = pair[0];
        const typeB = pair[1];
        const cA = rng.int(3, 5);
        const cB = rng.int(1, cA - 1);
        const objs = [];
        for (let i = 0; i < cA; i++) objs.push(typeA);
        for (let j = 0; j < cB; j++) objs.push(typeB);
        const shuffled = rng.shuffle(objs);
        const askMore = rng.bool();
        const ans = shapeName(askMore ? typeA : typeB);
        const nameA = shapeName(typeA);
        const nameB = shapeName(typeB);
        const choices = rng.shuffle([nameA, nameB, '수가 같다']);
        return {
          fp: 'u11_2_l3_mdc_v2_' + typeA + '_' + cA + '_' + typeB + '_' + cB + '_' + (askMore ? 'M' : 'L'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u2-l3',
          sourceTag: '수학익힘 유형',
          prompt: '준비한 모양들 중에서 <b>' + nameA + '</b>과 <b>' + nameB + '</b> 중 수가 더 <b>' + (askMore ? '많은' : '적은') + '</b> 모양은 무엇인가요?',
          speechText: nameA + '과 ' + nameB + ' 중에서 수가 더 ' + (askMore ? '많은' : '적은') + ' 모양은 무엇인가요?',
          visual: { type: 'solid-shapes', items: makeSolidItems(shuffled), size: 'sm' },
          inputType: 'choice',
          choices: choices,
          answer: ans,
          answerDisplay: ans,
          hints: [
            nameA + '과 ' + nameB + '의 수를 각각 세어 보세요.',
            nameA + '은 ' + cA + '개, ' + nameB + '은 ' + cB + '개예요.',
            '수가 더 ' + (askMore ? '많은' : '적은') + ' 모양은 ' + ans + '이에요!'
          ],
          explanation: nameA + '은 ' + cA + '개, ' + nameB + '은 ' + cB + '개이므로 수가 더 ' + (askMore ? '많은' : '적은') + ' 모양은 ' + ans + '입니다.',
          parentTip: '두 모양의 개수를 각각 센 뒤 어느 쪽이 더 많은지 수의 크기로 비교해 보세요.'
        };
      }
    },

    /* 6) 선행 덧셈 제거: 두 친구 표를 보고 특정 모양을 더 많이/적게 사용한 친구 찾기 */
    {
      id: 'u11_2_lv3_model_two_students',
      lessonIds: ['1-1-u2-l3'],
      level: 3,
      layoutWidth: 'wide',
      printWeight: 2.2,
      generate: function (rng, ctx) {
        const pair = rng.sample(NAMES, 2);
        const n1 = pair[0];
        const n2 = pair[1];
        const targetType = rng.pick(SOLID_TYPES);
        const valsTarget = distinctInts(rng, 2, 1, 7);
        const map1 = { box: rng.int(1, 5), cylinder: rng.int(1, 5), sphere: rng.int(1, 5) };
        const map2 = { box: rng.int(1, 5), cylinder: rng.int(1, 5), sphere: rng.int(1, 5) };
        map1[targetType] = valsTarget[0];
        map2[targetType] = valsTarget[1];
        const askMore = rng.bool();
        const v1 = map1[targetType];
        const v2 = map2[targetType];
        const ans = askMore ? (v1 > v2 ? n1 : n2) : (v1 < v2 ? n1 : n2);
        const tName = shapeName(targetType);
        const choices = rng.shuffle([n1, n2, '둘 다 같다']);
        return {
          fp: 'u11_2_l3_mts_v2_' + targetType + '_' + v1 + '_' + v2 + '_' + (askMore ? 'M' : 'L'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u2-l3',
          sourceTag: '응용',
          prompt: n1 + ko.j(n1, '과/와') + ' ' + n2 + ko.j(n2, '이가/가') + ' 만든 작품에 사용한 모양의 수입니다. <b>' + tName + '</b>을 더 <b>' + (askMore ? '많이' : '적게') + '</b> 사용한 친구는 누구인가요?',
          speechText: tName + '을 더 ' + (askMore ? '많이' : '적게') + ' 사용한 친구는 누구인가요?',
          visual: {
            type: 'info-table',
            headers: ['이름', '상자 모양', '둥근기둥 모양', '공 모양'],
            rows: [
              [n1, map1.box + '개', map1.cylinder + '개', map1.sphere + '개'],
              [n2, map2.box + '개', map2.cylinder + '개', map2.sphere + '개']
            ]
          },
          inputType: 'choice',
          choices: choices,
          answer: ans,
          answerDisplay: ans,
          hints: [
            '표에서 ' + tName + ' 칸만 찾아 두 친구의 수를 확인해요.',
            n1 + '는 ' + v1 + '개, ' + n2 + '는 ' + v2 + '개 사용했어요.',
            '더 ' + (askMore ? '많이' : '적게') + ' 사용한 친구는 ' + ans + '예요!'
          ],
          explanation: tName + '은 ' + n1 + '가 ' + v1 + '개, ' + n2 + '가 ' + v2 + '개 사용했으므로 더 ' + (askMore ? '많이' : '적게') + ' 사용한 친구는 ' + ans + '입니다.',
          parentTip: '표에서 묻는 모양의 세로줄만 짚어 두 수를 비교하는 연습입니다.'
        };
      }
    },

    /* 7) 중복 해소: 줄지어 놓인 길(ordinal-line)에서 찾을 수 없는 모양 찾기 */
    {
      id: 'u11_2_lv2_path_missing_shape',
      lessonIds: ['1-1-u2-l4'],
      level: 2,
      layoutWidth: 'wide',
      printWeight: 1.6,
      generate: function (rng, ctx) {
        const missingType = rng.pick(SOLID_TYPES);
        const presentTypes = SOLID_TYPES.filter(function (t) { return t !== missingType; });
        const count1 = rng.int(2, 3);
        const count2 = rng.int(2, 3);
        const objs = [];
        for (let i = 0; i < count1; i++) objs.push(rng.pick(OBJS_BY_TYPE[presentTypes[0]]));
        for (let j = 0; j < count2; j++) objs.push(rng.pick(OBJS_BY_TYPE[presentTypes[1]]));
        const shuffled = rng.shuffle(objs);
        const ans = shapeName(missingType);
        const choices = rng.shuffle(['상자 모양', '둥근기둥 모양', '공 모양']);
        const place = rng.pick(['교실', '도서관', '거실', '놀이터']);
        return {
          fp: 'u11_2_l4_pms_v2_' + missingType + '_' + place + '_' + shuffled.join('_'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u2-l4',
          sourceTag: '수학익힘 유형',
          prompt: place + '에 줄지어 놓인 물건들을 앞에서부터 살펴보았습니다. 이 중에서 <b>찾을 수 없는 모양</b>은 무엇인가요?',
          speechText: place + '에 줄지어 놓인 물건들 중에서 찾을 수 없는 모양은 무엇인가요?',
          visual: { type: 'ordinal-line', items: shuffled, dir: 'left', endLabels: ['출발', '도착'] },
          inputType: 'choice',
          choices: choices,
          answer: ans,
          answerDisplay: ans,
          hints: [
            '출발부터 도착까지 물건들이 각각 어떤 모양인지 살펴보세요.',
            shapeName(presentTypes[0]) + '과 ' + shapeName(presentTypes[1]) + ' 물건은 있어요.',
            '따라서 찾을 수 없는 모양은 ' + ans + '이에요!'
          ],
          explanation: '줄지어 놓인 물건 중에는 ' + shapeName(presentTypes[0]) + '과 ' + shapeName(presentTypes[1]) + '만 있고 ' + ans + '은 없습니다.',
          parentTip: '출발선부터 하나씩 짚으며 세 모양 중 빠진 것을 찾아보게 해 주세요.'
        };
      }
    },

    /* 8) 표 렌더러 오류 수정(data-table -> info-table) + 선행 덧셈 제거 */
    {
      id: 'u11_2_lv2_table_solve',
      lessonIds: ['1-1-u2-l5'],
      level: 2,
      layoutWidth: 'half',
      printWeight: 1.7,
      generate: function (rng, ctx) {
        const place = rng.pick(['교실', '도서관', '미술실', '체육관']);
        const vals = distinctInts(rng, 3, 1, 8);
        const counts = { box: vals[0], cylinder: vals[1], sphere: vals[2] };
        const askMost = rng.bool();
        const targetVal = askMost ? Math.max.apply(null, vals) : Math.min.apply(null, vals);
        const targetType = SOLID_TYPES.find(function (t) { return counts[t] === targetVal; });
        const ans = shapeName(targetType);
        const choices = rng.shuffle(['상자 모양', '둥근기둥 모양', '공 모양']);
        return {
          fp: 'u11_2_l5_ts_v2_' + place + '_' + vals.join('_') + '_' + (askMost ? 'M' : 'L'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u2-l5',
          sourceTag: '수학익힘 유형',
          prompt: place + '에서 찾은 물건의 수입니다. <b>가장 ' + (askMost ? '많이' : '적게') + ' 찾은 모양</b>은 무엇인가요?',
          speechText: place + '에서 가장 ' + (askMost ? '많이' : '적게') + ' 찾은 모양은 무엇인가요?',
          visual: {
            type: 'info-table',
            headers: ['모양', '찾은 수'],
            rows: [
              ['상자 모양', counts.box + '개'],
              ['둥근기둥 모양', counts.cylinder + '개'],
              ['공 모양', counts.sphere + '개']
            ]
          },
          inputType: 'choice',
          choices: choices,
          answer: ans,
          answerDisplay: ans,
          hints: [
            '표에서 세 가지 모양의 찾은 수를 차례대로 읽어 보세요.',
            '상자 ' + counts.box + '개, 둥근기둥 ' + counts.cylinder + '개, 공 ' + counts.sphere + '개예요.',
            '가장 ' + (askMost ? '많이' : '적게') + ' 찾은 모양은 ' + ans + '이에요!'
          ],
          explanation: '상자 모양 ' + counts.box + '개, 둥근기둥 모양 ' + counts.cylinder + '개, 공 모양 ' + counts.sphere + '개이므로 가장 ' + (askMost ? '많이' : '적게') + ' 찾은 모양은 ' + ans + '입니다.',
          parentTip: '표를 읽고 수의 크기를 비교해 가장 많은 모양과 가장 적은 모양을 찾아보세요.'
        };
      }
    }
  ];

  MathBank.engine.registerTemplates('1-1-u2', fixedTemplates);
})(window);
