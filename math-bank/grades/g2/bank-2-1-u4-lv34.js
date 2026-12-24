/* =========================================================
   grades/g2/bank-2-1-u4-lv34.js · 2학년 1학기 4단원 [길이 재기 (cm)] 정석 Lv.3~4 (20종)
   - 구조화 분리 모듈: Lv.3 응용 9종 + Lv.4 ★심화 11종 (겹치기 최대 2종 상한 준수 · l1/l2 cm 선행 0%)
   - 선행 금지: m(미터), mm, km, 소수 표기, 곱셈·나눗셈 기호, '둘레'·'반비례'·'추이성' 용어 금지
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  const ko = MathBank.ko;
  const H = MathBank.helpers;

  const NAMES = ['지아', '수찬', '민준', '서연', '하윤', '도윤', '재이', '시우', '연우', '세미', '혜린', '슬기'];

  function uniqueChoices(rng, correct, candidates) {
    const set = [String(correct)];
    (candidates || []).forEach(function (c) {
      const s = String(c == null ? '' : c).trim();
      if (s && set.indexOf(s) === -1 && set.length < 4) set.push(s);
    });
    return rng.shuffle(set);
  }

  const templates = [
    /* ======================== LV.3 응용 (9종) ======================== */
    {
      id: 'u21_4_lv3_transitive_order',
      lessonIds: ['2-1-u4-l1', '2-1-u4-l7'],
      level: 3,
      family: 'f_indirect_order',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const useFour = rng.bool();
        const labels = useFour ? ['가', '나', '다', '라'] : ['가', '나', '다'];
        const perm = rng.shuffle(labels.slice());
        const askShortFirst = rng.bool();
        const ordered = askShortFirst ? perm.slice().reverse() : perm.slice();
        const clues = useFour
          ? rng.shuffle([
              '<b>' + perm[0] + '</b>' + ko.j(perm[0], '은/는') + ' <b>' + perm[1] + '</b>보다 깁니다.',
              '<b>' + perm[2] + '</b>' + ko.j(perm[2], '은/는') + ' <b>' + perm[1] + '</b>보다 짧습니다.',
              '<b>' + perm[3] + '</b>' + ko.j(perm[3], '은/는') + ' <b>' + perm[2] + '</b>보다 짧습니다.'
            ])
          : rng.shuffle([
              '<b>' + perm[0] + '</b>' + ko.j(perm[0], '은/는') + ' <b>' + perm[1] + '</b>보다 깁니다.',
              '<b>' + perm[2] + '</b>' + ko.j(perm[2], '은/는') + ' <b>' + perm[1] + '</b>보다 짧습니다.'
            ]);
        const ans = ordered.join(' ');
        const ansDisp = ordered.join(' → ');
        return {
          fp: 'u21_4_trord_' + perm.join('') + '_' + (askShortFirst ? 's' : 'l'),
          lessonId: (ctx && ctx.lessonId) || '2-1-u4-l1',
          sourceTag: '응용 · 간접 비교 추론',
          prompt: '단서를 읽고 색테이프 <b>' + labels.join(', ') + '</b>' + ko.j(labels[labels.length - 1], '을/를') + ' <b>' + (askShortFirst ? '짧은 것부터' : '긴 것부터') + '</b> 차례대로 기호를 써 보세요.',
          visual: {
            type: 'clue-box',
            title: '길이 비교 단서',
            clues: clues
          },
          inputType: 'chip-pad',
          chips: labels.slice(),
          chipSeparator: ' ',
          needsFormulaLine: false,
          answer: ans,
          answerDisplay: ansDisp,
          hints: [
            '단서를 보고 긴 쪽을 오른쪽(또는 위쪽)에 두고 차례로 줄을 세워 보세요.',
            (askShortFirst ? '짧은 것부터' : '긴 것부터') + ' 적으면 ' + ansDisp + '예요.'
          ],
          explanation: '긴 순서대로 정리하면 ' + perm.join(' > ') + '이므로 ' + (askShortFirst ? '짧은 것부터' : '긴 것부터') + ' 쓰면 ' + ansDisp + '입니다.',
          parentTip: '숫자 없이 길고 짧음의 단서를 이어 붙여 순서대로 줄 세우는 논리 추론 문제입니다.'
        };
      }
    },
    {
      id: 'u21_4_lv3_three_units_fewest',
      lessonIds: ['2-1-u4-l2'],
      level: 3,
      family: 'f_unit_inverse',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const names = rng.shuffle(NAMES.slice()).slice(0, 3);
        const unitSets = [
          ['수학책 긴 쪽', '한 뼘', '종이집게'],
          ['필통 긴 쪽', '지우개 긴 쪽', '바둑돌'],
          ['공책 긴 쪽', '크레파스', '클립']
        ];
        const units = rng.pick(unitSets);
        const target = rng.pick(['식탁의 가로 길이', '칠판의 가로 길이', '책상의 가로 길이']);
        const askFewest = rng.bool();
        const ans = askFewest ? names[0] : names[2];
        const clues = rng.shuffle([
          names[0] + ': <b>' + units[0] + '</b>',
          names[1] + ': <b>' + units[1] + '</b>',
          names[2] + ': <b>' + units[2] + '</b>'
        ]);
        return {
          fp: 'u21_4_3uf_' + units[0].slice(0, 2) + '_' + (askFewest ? 'f' : 'm'),
          lessonId: (ctx && ctx.lessonId) || '2-1-u4-l2',
          sourceTag: '익힘 심화 · 단위 길이와 잰 횟수',
          prompt: '세 친구가 똑같은 <b>' + target + '</b>' + ko.j(target, '을/를') + ' 서로 다른 단위로 재었습니다. 잰 횟수가 가장 <b>' + (askFewest ? '적은' : '많은') + '</b> 친구는 누구인가요?',
          visual: {
            type: 'clue-box',
            title: '친구별 측정 단위',
            clues: clues
          },
          inputType: 'choice',
          choices: rng.shuffle([names[0], names[1], names[2], '모두 같다']),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '세 단위의 실제 길이를 비교해 보세요: ' + units[0] + ' > ' + units[1] + ' > ' + units[2],
            askFewest
              ? ('가장 긴 단위(' + units[0] + ')로 잰 친구가 횟수가 가장 적어요.')
              : ('가장 짧은 단위(' + units[2] + ')로 잰 친구가 횟수가 가장 많아요.')
          ],
          explanation: (askFewest ? ('가장 긴 단위(' + units[0] + ')를 쓴 ') : ('가장 짧은 단위(' + units[2] + ')를 쓴 ')) + ko.w(ans, '이/가') + ' 잰 횟수가 가장 ' + (askFewest ? '적습니다.' : '많습니다.'),
          parentTip: '익힘 57쪽 3번처럼 세 단위의 길이를 먼저 비교한 뒤 단위가 길수록 횟수가 적어진다는 원리로 연결해 주세요.'
        };
      }
    },
    {
      id: 'u21_4_lv3_bent_path_compare',
      lessonIds: ['2-1-u4-l3'],
      level: 3,
      family: 'f_grid_path',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const presets = [
          { ga: [[0, 1], [2, 1], [2, 0], [5, 0], [5, 1]], na: [[0, 3], [5, 3]], gaSegs: [2, 1, 3, 1], naSegs: [5] },
          { ga: [[0, 1], [1, 1], [1, 0], [3, 0], [3, 1], [5, 1]], na: [[0, 3], [2, 3], [2, 4], [5, 4]], gaSegs: [1, 1, 2, 1, 2], naSegs: [2, 1, 3] },
          { ga: [[0, 0], [4, 0], [4, 1], [5, 1]], na: [[0, 3], [1, 3], [1, 2], [3, 2], [3, 4], [5, 4]], gaSegs: [4, 1, 1], naSegs: [1, 1, 2, 2, 2] },
          { ga: [[0, 1], [1, 1], [1, 0], [4, 0], [4, 1], [5, 1]], na: [[0, 3], [3, 3], [3, 4], [5, 4]], gaSegs: [1, 1, 3, 1, 1], naSegs: [3, 1, 2] }
        ];
        const p = rng.pick(presets);
        const lenA = p.gaSegs.reduce(function (s, v) { return s + v; }, 0);
        const lenB = p.naSegs.reduce(function (s, v) { return s + v; }, 0);
        const diff = Math.abs(lenA - lenB);
        const longer = lenA > lenB ? '가 길' : '나 길';
        const shorter = lenA > lenB ? '나 길' : '가 길';
        return {
          fp: 'u21_4_bpc_' + lenA + '_' + lenB + '_' + p.ga.length,
          lessonId: (ctx && ctx.lessonId) || '2-1-u4-l3',
          sourceTag: '응용 · 꺾인 두 길 비교',
          prompt: '한 칸이 <b>1 cm</b>인 점판에 두 길 <b>가 길(빨강)</b>과 <b>나 길(파랑)</b>이 있습니다. 더 긴 길은 더 짧은 길보다 몇 cm 더 긴가요?',
          visual: {
            type: 'geoboard-dots',
            cols: 6,
            rows: 5,
            openPaths: [
              { points: p.ga, color: '#EF4444' },
              { points: p.na, color: '#2563EB' }
            ],
            points: [
              { pos: p.ga[0], label: '가', color: '#EF4444' },
              { pos: p.na[0], label: '나', color: '#2563EB' }
            ],
            caption: '한 칸 = 1 cm (위: 가 길 / 아래: 나 길)'
          },
          inputType: 'keypad',
          answerUnit: 'cm',
          answer: String(diff),
          answerDisplay: diff + ' cm (' + longer + ' ' + Math.max(lenA, lenB) + ' cm − ' + shorter + ' ' + Math.min(lenA, lenB) + ' cm)',
          hints: [
            '가 길은 ' + p.gaSegs.join(' + ') + ' = ' + lenA + ' cm, 나 길은 ' + p.naSegs.join(' + ') + ' = ' + lenB + ' cm예요.',
            '두 길의 차이는 ' + Math.max(lenA, lenB) + ' − ' + Math.min(lenA, lenB) + ' = ' + diff + ' cm예요.'
          ],
          explanation: '가 길은 ' + lenA + ' cm, 나 길은 ' + lenB + ' cm이므로 ' + ko.w(longer, '이/가') + ' ' + Math.max(lenA, lenB) + ' − ' + Math.min(lenA, lenB) + ' = ' + diff + ' cm 더 깁니다.',
          parentTip: '출발·도착 위치가 비슷해 보여도 꺾인 구간 칸 수를 각각 정확히 세어 비교하게 해 주세요.'
        };
      }
    },
    {
      id: 'u21_4_lv3_fence_perimeter',
      lessonIds: ['2-1-u4-l3', '2-1-u4-l7'],
      level: 3,
      family: 'f_grid_path',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const w = rng.int(2, 4);
        const h = rng.int(2, 3);
        const x0 = rng.int(0, 5 - w);
        const y0 = rng.int(0, 4 - h);
        const pts = [[x0, y0], [x0 + w, y0], [x0 + w, y0 + h], [x0, y0 + h]];
        const total = w + h + w + h;
        const theme = rng.pick(['텃밭 울타리', '화단 테두리', '색종이 네 변']);
        return {
          fp: 'u21_4_fence_' + w + '_' + h + '_' + theme.slice(0, 2),
          lessonId: (ctx && ctx.lessonId) || '2-1-u4-l3',
          sourceTag: '응용 · 도형 네 변의 합',
          prompt: '한 칸의 길이가 <b>1 cm</b>인 점판에 그린 사각형 모양 <b>' + theme + '</b>의 네 변 길이를 모두 더하면 몇 cm인가요?',
          visual: {
            type: 'geoboard-dots',
            cols: 6,
            rows: 5,
            polygons: [{ points: pts, stroke: '#059669', fill: '#A7F3D0' }],
            caption: '한 칸의 길이 = 1 cm'
          },
          inputType: 'keypad',
          answerUnit: 'cm',
          answer: String(total),
          answerDisplay: total + ' cm',
          hints: [
            '가로 변은 ' + w + ' cm가 2개, 세로 변은 ' + h + ' cm가 2개예요.',
            w + ' + ' + h + ' + ' + w + ' + ' + h + ' = ' + total + ' cm예요.'
          ],
          explanation: '네 변의 길이는 각각 ' + w + ' cm, ' + h + ' cm, ' + w + ' cm, ' + h + ' cm이므로 모두 더하면 ' + w + ' + ' + h + ' + ' + w + ' + ' + h + ' = ' + total + ' cm입니다.',
          parentTip: '2단원 사각형의 네 변 개념과 1 cm 칸 세기를 결합한 연계 응용 문항입니다.'
        };
      }
    },
    {
      id: 'u21_4_lv3_clip_to_cm',
      lessonIds: ['2-1-u4-l3', '2-1-u4-l7'],
      level: 3,
      family: 'f_repeat_add',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const unitCm = rng.pick([3, 4, 5]);
        const count = rng.int(3, 6);
        const total = unitCm * count;
        const unitName = unitCm === 3 ? '클립' : '지우개';
        const objLabel = rng.pick(['연필', '책갈피', '리본', '색연필']);
        return {
          fp: 'u21_4_c2cm_' + unitCm + '_' + count,
          lessonId: (ctx && ctx.lessonId) || '2-1-u4-l3',
          sourceTag: '응용 · 단위 길이 환산',
          prompt: '<b>' + unitName + ' 1개의 길이가 ' + unitCm + ' cm</b>입니다. 그림과 같이 잰 <b>' + objLabel + '</b>의 길이는 모두 몇 cm인가요?',
          visual: { type: 'clip-measure', count: count, unitName: unitName, objLabel: objLabel, unitCm: unitCm },
          inputType: 'keypad',
          answerUnit: 'cm',
          answer: String(total),
          answerDisplay: total + ' cm',
          hints: [
            ko.w(unitName, '이/가') + ' 모두 ' + count + '개 놓여 있어요.',
            unitCm + ' cm를 ' + count + '번 더하면 ' + Array(count).fill(unitCm).join(' + ') + ' = ' + total + ' cm예요.'
          ],
          explanation: unitCm + ' cm짜리 ' + ko.w(unitName, '이/가') + ' ' + count + '개이므로 ' + Array(count).fill(unitCm).join(' + ') + ' = ' + total + ' cm입니다.',
          parentTip: '곱셈을 배우기 전이므로 ' + unitCm + ' cm씩 뛰어 세기나 덧셈으로 구하도록 도와주세요.'
        };
      }
    },
    {
      id: 'u21_4_lv3_inline_ruler_compare',
      lessonIds: ['2-1-u4-l4', '2-1-u4-l7'],
      level: 3,
      family: 'f_ruler_compare',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const s1 = rng.int(1, 3);
        const len1 = rng.int(3, 5);
        const e1 = s1 + len1;
        let len2 = rng.int(4, Math.min(7, 13 - e1));
        if (len2 === len1) len2 = (e1 + len1 + 1 <= 13) ? (len1 + 1) : (len1 - 1);
        const e2 = e1 + len2;
        const askSum = rng.bool();
        const ans = askSum ? (len1 + len2) : Math.abs(len2 - len1);
        const longerName = len2 > len1 ? '색연필' : '지우개';
        const shorterName = len2 > len1 ? '지우개' : '색연필';
        return {
          fp: 'u21_4_ilrc_' + s1 + '_' + e1 + '_' + e2 + '_' + (askSum ? 'sum' : 'diff'),
          lessonId: (ctx && ctx.lessonId) || '2-1-u4-l4',
          sourceTag: '응용 · 한 자 위 두 물건',
          prompt: askSum
            ? '자 위에 <b>지우개</b>와 <b>색연필</b>을 빈틈없이 이어 놓았습니다. 두 물건 길이의 <b>합</b>은 몇 cm인가요?'
            : '자 위에 <b>지우개</b>와 <b>색연필</b>을 이어 놓았습니다. <b>' + longerName + '</b>' + ko.j(longerName, '은/는') + ' <b>' + shorterName + '</b>보다 몇 cm 더 긴가요?',
          visual: {
            type: 'ruler-measure',
            layout: 'inline',
            minVal: 0, maxVal: 14, step: 1,
            objects: [
              { label: '지우개', startVal: s1, endVal: e1, shape: 'bar', color: '#F472B6', stroke: '#BE185D' },
              { label: '색연필', startVal: e1, endVal: e2, shape: 'pencil', color: '#38BDF8', stroke: '#0369A1' }
            ]
          },
          inputType: 'keypad',
          answerUnit: 'cm',
          answer: String(ans),
          answerDisplay: ans + ' cm',
          hints: [
            '지우개 = ' + e1 + ' − ' + s1 + ' = ' + len1 + ' cm, 색연필 = ' + e2 + ' − ' + e1 + ' = ' + len2 + ' cm예요.',
            askSum
              ? ('두 길이의 합은 ' + len1 + ' + ' + len2 + ' = ' + ans + ' cm예요.')
              : ('두 길이의 차이는 ' + Math.max(len1, len2) + ' − ' + Math.min(len1, len2) + ' = ' + ans + ' cm예요.')
          ],
          explanation: '지우개는 ' + len1 + ' cm, 색연필은 ' + len2 + ' cm이므로 ' + (askSum ? ('합은 ' + len1 + ' + ' + len2 + ' = ' + ans + ' cm입니다.') : ('차이는 ' + Math.max(len1, len2) + ' − ' + Math.min(len1, len2) + ' = ' + ans + ' cm입니다.')),
          parentTip: '눈금 0이 아닌 곳에서 이어 놓인 두 물건의 길이를 각각 구한 뒤 비교하도록 지도해 주세요.'
        };
      }
    },
    {
      id: 'u21_4_lv3_approx_nonzero',
      lessonIds: ['2-1-u4-l5', '2-1-u4-l7'],
      level: 3,
      family: 'f_approx_nonzero',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const start = rng.int(1, 4);
        const len = rng.int(4, 7);
        const isOver = rng.bool();
        const endNum = start + len;
        const endVal = endNum + (isOver ? 0.20 : -0.20);
        const maxVal = endNum + 2;
        const ans = '약 ' + len + ' cm';
        const numCands = [endNum, len + 1, Math.max(1, len - 1), len + 2, endNum + 1];
        const choices = H.buildNumChoices(rng, len, numCands, { min: 1, max: 15 }).map(function (s) {
          return '약 ' + s + ' cm';
        });
        return {
          fp: 'u21_4_apnz_' + start + '_' + len + '_' + (isOver ? 'o' : 'u'),
          lessonId: (ctx && ctx.lessonId) || '2-1-u4-l5',
          sourceTag: '응용 · 비0 눈금 약 ○ cm',
          prompt: '자의 눈금 <b>' + start + '</b>에서부터 잰 종이띠의 길이는 <b>약 몇 cm</b>인가요?',
          visual: {
            type: 'ruler-measure',
            minVal: 0, maxVal: maxVal, step: 1,
            startVal: start, endVal: endVal,
            objShape: 'bar', objColor: '#0EA5E9', objStroke: '#0369A1', objLabel: '종이띠'
          },
          inputType: 'choice',
          choices: choices,
          answer: ans,
          answerDisplay: ans,
          hints: [
            '오른쪽 끝이 가장 가까운 눈금은 ' + endNum + '이에요.',
            '눈금 ' + start + '에서 시작했으므로 ' + endNum + ' − ' + start + ' = ' + len + ', 즉 ' + ans + '예요.'
          ],
          explanation: '끝에 가까운 눈금 ' + endNum + '에서 시작 눈금 ' + ko.w(start, '을/를') + ' 빼면 ' + ans + '입니다.',
          parentTip: '교과서 109쪽 1번처럼 가까운 눈금 읽기와 비0 시작 뺄셈을 함께 적용하는 2단계 복합 유형입니다.'
        };
      }
    },
    {
      id: 'u21_4_lv3_benchmark_combo_est',
      lessonIds: ['2-1-u4-l6', '2-1-u4-l7'],
      level: 3,
      family: 'f_benchmark_combo',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const sets = [
          { fp: 'book', target: '수학책 세로 길이', items: '딱풀(약 10 cm) 2번과 지우개(약 5 cm) 1번', sumExpr: '10 + 10 + 5', ans: 25 },
          { fp: 'pencilcase', target: '긴 필통 길이', items: '딱풀(약 10 cm) 1번과 지우개(약 5 cm) 2번', sumExpr: '10 + 5 + 5', ans: 20 },
          { fp: 'notebook', target: '공책 가로 길이', items: '딱풀(약 10 cm) 1번, 지우개(약 5 cm) 1번, 손톱 폭(약 1 cm) 3번', sumExpr: '10 + 5 + 3', ans: 18 },
          { fp: 'sketch', target: '스케치북 가로 길이', items: '딱풀(약 10 cm) 3번과 지우개(약 5 cm) 1번', sumExpr: '10 + 10 + 10 + 5', ans: 35 },
          { fp: 'tray', target: '쟁반 가로 길이', items: '딱풀(약 10 cm) 2번과 손톱 폭(약 1 cm) 4번', sumExpr: '10 + 10 + 4', ans: 24 }
        ];
        const sc = rng.pick(sets);
        return {
          fp: 'u21_4_bce_' + sc.fp,
          lessonId: (ctx && ctx.lessonId) || '2-1-u4-l6',
          sourceTag: '교과서 원리 · 기준 조합 어림',
          prompt: '<b>' + sc.target + '</b>' + ko.j(sc.target, '을/를') + ' 어림했더니 <b>' + sc.items + '</b>' + ko.j(sc.items, '을/를') + ' 이어 놓은 길이와 비슷했습니다. ' + ko.w(sc.target, '은/는') + ' <b>약 몇 cm</b>인가요?',
          visual: {
            type: 'clue-box',
            title: '기준 길이로 어림하기',
            clues: [
              '기준: 손톱 폭 약 1 cm / 지우개 약 5 cm / 딱풀 약 10 cm',
              '잰 결과: <b>' + sc.items + '</b>'
            ]
          },
          inputType: 'keypad',
          answerUnit: 'cm',
          answer: String(sc.ans),
          answerDisplay: '약 ' + sc.ans + ' cm',
          hints: [
            '각 기준 물건의 길이를 모두 덧셈으로 합쳐 보세요.',
            sc.sumExpr + ' = ' + sc.ans + '이므로 약 ' + sc.ans + ' cm예요.'
          ],
          explanation: sc.sumExpr + ' = ' + sc.ans + '이므로 ' + ko.w(sc.target, '은/는') + ' 약 ' + sc.ans + ' cm입니다.',
          parentTip: '교과서 110~111쪽처럼 1 cm·5 cm·10 cm 기준을 조합해 어림하는 실전 원리 문항입니다.'
        };
      }
    },
    {
      id: 'u21_4_lv3_fork_path_compare',
      lessonIds: ['2-1-u4-l7'],
      level: 3,
      family: 'f_length_word',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const t1 = rng.int(11, 22);
        const t2 = rng.int(9, 18);
        const topSum = t1 + t2;
        const b1 = rng.int(10, 21);
        const b2 = rng.int(9, 19);
        const botSum = b1 + b2;
        if (Math.abs(topSum - botSum) < 2) return null;
        const diff = Math.abs(topSum - botSum);
        const shorter = topSum < botSum ? '윗길(돌멩이)' : '아랫길(나뭇잎)';
        return {
          fp: 'u21_4_fork_' + t1 + '_' + t2 + '_' + b1 + '_' + b2,
          lessonId: (ctx && ctx.lessonId) || '2-1-u4-l7',
          sourceTag: '응용 · 두 갈래 길 비교',
          prompt: '개미가 <b>집</b>에서 <b>먹이</b>까지 가는 두 갈래 길입니다. 더 가까운 길은 더 먼 길보다 몇 cm 더 짧은가요?',
          visual: {
            type: 'path-distance',
            mode: 'fork',
            startLabel: '집',
            endLabel: '먹이',
            topPath: { midLabel: '돌멩이', seg1: t1 + ' cm', seg2: t2 + ' cm' },
            botPath: { midLabel: '나뭇잎', seg1: b1 + ' cm', seg2: b2 + ' cm' }
          },
          inputType: 'keypad',
          answerUnit: 'cm',
          answer: String(diff),
          answerDisplay: diff + ' cm (' + shorter + ' 쪽이 더 가까움)',
          hints: [
            '윗길 = ' + t1 + ' + ' + t2 + ' = ' + topSum + ' cm, 아랫길 = ' + b1 + ' + ' + b2 + ' = ' + botSum + ' cm예요.',
            '두 길의 차이는 ' + Math.max(topSum, botSum) + ' − ' + Math.min(topSum, botSum) + ' = ' + diff + ' cm예요.'
          ],
          explanation: '윗길은 ' + topSum + ' cm, 아랫길은 ' + botSum + ' cm이므로 ' + shorter + ' 쪽이 ' + Math.max(topSum, botSum) + ' − ' + Math.min(topSum, botSum) + ' = ' + diff + ' cm 더 짧습니다.',
          parentTip: '각 경로의 전체 거리를 먼저 구한 뒤 두 거리를 빼는 2단계 길이 문장제입니다.'
        };
      }
    },

    /* ======================== LV.4 ★심화 (11종) ======================== */
    {
      id: 'u21_4_lv4_indirect_4strips_infer',
      lessonIds: ['2-1-u4-l1', '2-1-u4-l7'],
      level: 4,
      family: 'f_indirect_order',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const perm = rng.shuffle(['가', '나', '다', '라']);
        const ask2ndLong = rng.bool();
        const ans = ask2ndLong ? perm[1] : perm[2];
        const clues = rng.shuffle([
          '<b>' + perm[0] + '</b>' + ko.j(perm[0], '은/는') + ' <b>' + perm[2] + '</b>보다 깁니다.',
          '<b>' + perm[1] + '</b>' + ko.j(perm[1], '은/는') + ' <b>' + perm[0] + '</b>보다 짧고 <b>' + perm[2] + '</b>보다 깁니다.',
          '<b>' + perm[3] + '</b>' + ko.j(perm[3], '은/는') + ' <b>' + perm[2] + '</b>보다 짧습니다.'
        ]);
        return {
          fp: 'u21_4_4si_' + perm.join('') + '_' + (ask2ndLong ? 'l2' : 's2'),
          lessonId: (ctx && ctx.lessonId) || '2-1-u4-l1',
          sourceTag: '★심화 · 4개 길이 조건 추론',
          prompt: '네 색테이프 가, 나, 다, 라의 길이 비교 단서를 보고, <b>두 번째로 ' + (ask2ndLong ? '긴' : '짧은') + ' 색테이프</b>를 고르세요.',
          visual: { type: 'clue-box', title: '네 색테이프 길이 단서', clues: clues },
          inputType: 'choice',
          choices: ['가', '나', '다', '라'],
          answer: ans,
          answerDisplay: ans + ' (긴 순: ' + perm.join(' > ') + ')',
          hints: [
            '‘사이에 있다’는 단서(' + perm[0] + ' > ' + perm[1] + ' > ' + perm[2] + ')를 먼저 줄 세워 보세요.',
            '마지막에 ' + ko.w(perm[3], '을/를') + ' 붙이면 긴 순서대로 ' + perm.join(' > ') + '이므로 정답은 ' + ans + '예요.'
          ],
          explanation: '긴 순서대로 정리하면 ' + perm.join(' > ') + '이므로 두 번째로 ' + (ask2ndLong ? '긴' : '짧은') + ' 색테이프는 ' + ans + '입니다.',
          parentTip: '4개 대상을 ‘사이 조건’과 함께 간접 비교해 정확한 순위를 찾는 1차시 심화 추론입니다.'
        };
      }
    },
    {
      id: 'u21_4_lv4_indirect_ref_chain',
      lessonIds: ['2-1-u4-l1', '2-1-u4-l7'],
      level: 4,
      family: 'f_indirect_ref',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const perm = rng.shuffle(['가', '나', '다', '라']);
        // perm[0] > 빨간 막대 > perm[1] > 파란 막대 > perm[2] > perm[3]
        const askLongest = rng.bool();
        const ans = askLongest ? perm[0] : perm[1];
        const clues = rng.shuffle([
          '<b>파란 기준 막대</b>는 <b>빨간 기준 막대</b>보다 짧습니다.',
          '<b>' + perm[0] + '</b>만 <b>빨간 기준 막대</b>보다 깁니다.',
          '<b>' + perm[1] + '</b>' + ko.j(perm[1], '은/는') + ' <b>빨간 기준 막대</b>보다 짧고 <b>파란 기준 막대</b>보다 깁니다.',
          '<b>' + perm[2] + '</b>' + ko.j(perm[2], '과/와') + ' <b>' + perm[3] + '</b>' + ko.j(perm[3], '은/는') + ' 둘 다 <b>파란 기준 막대</b>보다 짧습니다.'
        ]);
        return {
          fp: 'u21_4_irc_' + perm.join('') + '_' + (askLongest ? '1' : '2'),
          lessonId: (ctx && ctx.lessonId) || '2-1-u4-l1',
          sourceTag: '★심화 · 기준 막대 2개 간접 추론',
          prompt: '빨간 기준 막대와 파란 기준 막대로 네 리본의 길이를 비교했습니다. ' + (askLongest ? '<b>가장 긴 리본</b>' : '<b>두 번째로 긴 리본</b>') + '은 어느 것인가요?',
          visual: { type: 'clue-box', title: '두 기준 막대 비교 단서', clues: clues },
          inputType: 'choice',
          choices: ['가', '나', '다', '라'],
          answer: ans,
          answerDisplay: ans,
          hints: [
            '빨간 막대 > 파란 막대 순서를 먼저 적고, 각 리본이 어느 구간에 들어가는지 표시해 보세요.',
            perm[0] + ' > 빨간 막대 > ' + perm[1] + ' > 파란 막대 > (' + perm[2] + ', ' + perm[3] + ') 순서예요!'
          ],
          explanation: perm[0] + ' > 빨간 막대 > ' + perm[1] + ' > 파란 막대 > (' + perm[2] + ', ' + perm[3] + ')이므로 정답은 ' + ans + '입니다.',
          parentTip: '두 개의 기준 막대를 사이에 두고 네 리본의 길이를 간접 비교하는 1차시 심화 추론입니다.'
        };
      }
    },
    {
      id: 'u21_4_lv4_pure_unit_chain',
      lessonIds: ['2-1-u4-l2', '2-1-u4-l7'],
      level: 4,
      family: 'f_pure_unit_chain',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const erasersPerObj = rng.int(3, 5);
        const clipsPerEraser = rng.pick([2, 3]);
        const ans = erasersPerObj * clipsPerEraser;
        const objName = rng.pick(['긴 필통', '동화책 세로', '스케치북 짧은 쪽', '리본']);
        return {
          fp: 'u21_4_puc_' + clipsPerEraser + '_' + erasersPerObj,
          lessonId: (ctx && ctx.lessonId) || '2-1-u4-l2',
          sourceTag: '★심화 · 임의 단위 연쇄 바꾸기',
          prompt: '단서를 보고 <b>' + objName + '</b>의 길이는 <b>클립</b> 몇 개의 길이와 같은지 구해 보세요.',
          visual: {
            type: 'clue-box',
            title: '단위 길이 관계',
            clues: [
              '지우개 1개의 길이는 <b>클립 ' + clipsPerEraser + '개</b>의 길이와 같습니다.',
              objName + '의 길이는 <b>지우개 ' + erasersPerObj + '개</b>의 길이와 같습니다.'
            ]
          },
          inputType: 'keypad',
          answerUnit: '개',
          answer: String(ans),
          answerDisplay: ans + '개',
          hints: [
            '지우개 1개를 클립 ' + clipsPerEraser + '개로 바꾸어 ' + erasersPerObj + '번 더해 보세요.',
            Array(erasersPerObj).fill(clipsPerEraser).join(' + ') + ' = ' + ans + '개예요.'
          ],
          explanation: '지우개 1개 = 클립 ' + clipsPerEraser + '개이므로 지우개 ' + erasersPerObj + '개는 ' + Array(erasersPerObj).fill(clipsPerEraser).join(' + ') + ' = ' + ans + '개와 같습니다.',
          parentTip: '표준 단위 없이도 지우개와 클립 사이의 길이 관계를 덧셈으로 이어 바꾸는 2차시 심화 문항입니다.'
        };
      }
    },
    {
      id: 'u21_4_lv4_make_cm_sticks_cases',
      lessonIds: ['2-1-u4-l3', '2-1-u4-l7'],
      level: 4,
      family: 'f_stick_combo',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const sets = [
          {
            fp: '2c_7',
            title: '1 cm, 2 cm 막대로 7 cm 만들기',
            clues: ['<b>1 cm 막대</b>와 <b>2 cm 막대</b>를 <b>각각 1개 이상</b> 사용해요.', '막대 개수의 조합이 다르면 서로 다른 방법이에요.'],
            prompt: '1 cm 막대와 2 cm 막대를 <b>각각 1개 이상씩</b> 이어 붙여 <b>7 cm</b>를 만드는 방법은 모두 몇 가지인가요?',
            ans: 3,
            list: '(2 cm 1개+1 cm 5개), (2 cm 2개+1 cm 3개), (2 cm 3개+1 cm 1개)'
          },
          {
            fp: '2c_9',
            title: '1 cm, 2 cm 막대로 9 cm 만들기',
            clues: ['<b>1 cm 막대</b>와 <b>2 cm 막대</b>를 <b>각각 1개 이상</b> 사용해요.', '막대 개수의 조합이 다르면 서로 다른 방법이에요.'],
            prompt: '1 cm 막대와 2 cm 막대를 <b>각각 1개 이상씩</b> 이어 붙여 <b>9 cm</b>를 만드는 방법은 모두 몇 가지인가요?',
            ans: 4,
            list: '(2 cm 1개+1 cm 7개), (2 cm 2개+1 cm 5개), (2 cm 3개+1 cm 3개), (2 cm 4개+1 cm 1개)'
          },
          {
            fp: '3c_8',
            title: '세 가지 막대로 8 cm 만들기',
            clues: ['<b>1 cm, 2 cm, 3 cm 막대</b>를 <b>세 종류 모두 1개 이상</b> 사용해요.', '합이 딱 <b>8 cm</b>가 되어야 해요.'],
            prompt: '1 cm, 2 cm, 3 cm 막대를 <b>세 종류 모두 1개 이상씩</b> 이어 붙여 <b>8 cm</b>를 만드는 방법은 모두 몇 가지인가요?',
            ans: 2,
            list: '(3 cm 1개+2 cm 2개+1 cm 1개), (3 cm 1개+2 cm 1개+1 cm 3개)'
          },
          {
            fp: '3c_9',
            title: '세 가지 막대로 9 cm 만들기',
            clues: ['<b>1 cm, 2 cm, 3 cm 막대</b>를 <b>세 종류 모두 1개 이상</b> 사용해요.', '합이 딱 <b>9 cm</b>가 되어야 해요.'],
            prompt: '1 cm, 2 cm, 3 cm 막대를 <b>세 종류 모두 1개 이상씩</b> 이어 붙여 <b>9 cm</b>를 만드는 방법은 모두 몇 가지인가요?',
            ans: 3,
            list: '(3 cm 2개+2 cm 1개+1 cm 1개), (3 cm 1개+2 cm 2개+1 cm 2개), (3 cm 1개+2 cm 1개+1 cm 4개)'
          }
        ];
        const sc = rng.pick(sets);
        return {
          fp: 'u21_4_msc_' + sc.fp,
          lessonId: (ctx && ctx.lessonId) || '2-1-u4-l3',
          sourceTag: '★심화 · 익힘 확장 막대 조합',
          prompt: sc.prompt,
          visual: { type: 'clue-box', title: sc.title, clues: sc.clues },
          inputType: 'keypad',
          answerUnit: '가지',
          answer: String(sc.ans),
          answerDisplay: sc.ans + '가지',
          hints: [
            '가장 긴 막대 개수를 1개, 2개, 3개... 순서대로 정하고 남은 길이를 채워 보세요.',
            '가능한 방법은 ' + sc.list + '로 모두 ' + sc.ans + '가지예요.'
          ],
          explanation: '긴 막대 개수부터 차례대로 표로 정리하면 ' + sc.list + '로 모두 ' + sc.ans + '가지입니다.',
          parentTip: '익힘 59쪽 5번(1·2·3 cm 막대로 목표 길이 만들기)을 체계적 경우의 수로 확장한 3차시 심화입니다.'
        };
      }
    },
    {
      id: 'u21_4_lv4_unit_diff_in_cm',
      lessonIds: ['2-1-u4-l3', '2-1-u4-l7'],
      level: 4,
      family: 'f_unit_chain',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const sets = [
          { total: 18, cCm: 3, cCnt: 6, eCm: 6, eCnt: 3 },
          { total: 20, cCm: 4, cCnt: 5, eCm: 5, eCnt: 4 },
          { total: 24, cCm: 4, cCnt: 6, eCm: 6, eCnt: 4 },
          { total: 24, cCm: 3, cCnt: 8, eCm: 8, eCnt: 3 },
          { total: 28, cCm: 4, cCnt: 7, eCm: 7, eCnt: 4 },
          { total: 30, cCm: 5, cCnt: 6, eCm: 6, eCnt: 5 }
        ];
        const s = rng.pick(sets);
        const diff = s.eCm - s.cCm;
        return {
          fp: 'u21_4_udiff_' + s.total + '_' + s.cCm,
          lessonId: (ctx && ctx.lessonId) || '2-1-u4-l3',
          sourceTag: '★심화 · 단위 길이 역산',
          prompt: '도화지의 가로 길이를 재었더니 <b>클립 ' + s.cCnt + '개</b>, <b>지우개 ' + s.eCnt + '개</b>와 같았습니다. 클립 1개가 <b>' + s.cCm + ' cm</b>일 때, 지우개 1개는 클립 1개보다 몇 cm 더 긴가요?',
          visual: {
            type: 'clip-measure',
            mode: 'dual-unit',
            objLabel: '도화지 가로',
            topUnitName: '클립',
            topCount: s.cCnt,
            bottomUnitName: '지우개',
            bottomCount: s.eCnt,
            caption: '클립 1개 = ' + s.cCm + ' cm / 지우개 1개 = ? cm'
          },
          inputType: 'keypad',
          answerUnit: 'cm',
          answer: String(diff),
          answerDisplay: diff + ' cm (지우개 ' + s.eCm + ' cm − 클립 ' + s.cCm + ' cm)',
          hints: [
            '도화지 전체 길이는 ' + s.cCm + ' cm를 ' + s.cCnt + '번 더한 ' + s.total + ' cm예요.',
            '지우개 ' + s.eCnt + '개가 ' + s.total + ' cm이므로 지우개 1개는 ' + s.eCm + ' cm예요. 따라서 ' + s.eCm + ' − ' + s.cCm + ' = ' + diff + ' cm!'
          ],
          explanation: '도화지 길이는 ' + s.total + ' cm이므로 지우개 1개는 ' + s.eCm + ' cm입니다. 따라서 ' + s.eCm + ' − ' + s.cCm + ' = ' + diff + ' cm 더 깁니다.',
          parentTip: '전체 길이를 먼저 구한 뒤 다른 단위 1개의 길이를 역산하는 다단계 심화 문항입니다.'
        };
      }
    },
    {
      id: 'u21_4_lv4_sparse_ruler_marks',
      lessonIds: ['2-1-u4-l4', '2-1-u4-l7'],
      level: 4,
      family: 'f_sparse_ruler',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const sets = [
          { marks: [2, 5, 9], valid: [3, 4, 7], invalid: [2, 5, 6, 8] },
          { marks: [1, 4, 10], valid: [3, 6, 9], invalid: [2, 4, 5, 7] },
          { marks: [2, 7, 11], valid: [4, 5, 9], invalid: [2, 3, 6, 8] },
          { marks: [1, 3, 8], valid: [2, 5, 7], invalid: [3, 4, 6, 8] },
          { marks: [3, 6, 11], valid: [3, 5, 8], invalid: [2, 4, 6, 7] }
        ];
        const s = rng.pick(sets);
        const askImpossible = rng.bool();
        let ansNum, wrongNums;
        if (askImpossible) {
          ansNum = rng.pick(s.invalid);
          wrongNums = s.valid.slice();
        } else {
          ansNum = rng.pick(s.valid);
          wrongNums = rng.shuffle(s.invalid.slice()).slice(0, 3);
        }
        const choices = rng.shuffle([ansNum].concat(wrongNums)).map(function (v) { return v + ' cm'; });
        return {
          fp: 'u21_4_spr_' + s.marks.join('-') + '_' + (askImpossible ? 'no' : 'ok') + '_' + ansNum,
          lessonId: (ctx && ctx.lessonId) || '2-1-u4-l4',
          sourceTag: '★심화 · 낡은 자 추론',
          prompt: '눈금이 <b>' + s.marks.join(', ') + '</b>만 남은 낡은 자가 있습니다. 이 자로 <b>한 번에 잴 수 ' + (askImpossible ? '없는' : '있는') + '</b> 길이를 고르세요.',
          visual: {
            type: 'ruler-error',
            mode: 'sparse',
            minVal: 0,
            maxVal: 12,
            marks: s.marks,
            caption: '남아 있는 눈금: ' + s.marks.join(', ')
          },
          inputType: 'choice',
          choices: choices,
          answer: ansNum + ' cm',
          answerDisplay: ansNum + ' cm',
          hints: [
            '두 눈금을 골라 큰 눈금에서 작은 눈금을 빼면 한 번에 잴 수 있는 길이가 나와요.',
            '잴 수 있는 길이는 ' + s.valid.join(' cm, ') + ' cm의 3가지예요.'
          ],
          explanation: '두 눈금의 차로 한 번에 잴 수 있는 길이는 ' + s.valid.join(' cm, ') + ' cm입니다. 따라서 ' + (askImpossible ? (ansNum + ' cm는 한 번에 잴 수 없습니다.') : (ansNum + ' cm를 한 번에 잴 수 있습니다.')),
          parentTip: '남은 눈금 3개에서 두 개씩 짝지어 뺄셈하는 시중 심화서 대표 사고력 유형입니다.'
        };
      }
    },
    {
      id: 'u21_4_lv4_folded_string',
      lessonIds: ['2-1-u4-l4', '2-1-u4-l7'],
      level: 4,
      family: 'f_fold_equalize',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const start = rng.int(1, 4);
        const halfLen = rng.int(4, 7);
        const end = start + halfLen;
        const total = halfLen + halfLen;
        return {
          fp: 'u21_4_fold_' + start + '_' + end,
          lessonId: (ctx && ctx.lessonId) || '2-1-u4-l4',
          sourceTag: '★심화 · 반으로 접은 끈',
          prompt: '긴 끈을 똑같이 <b>반으로 접어</b> 자로 재었더니 그림과 같았습니다. 이 끈을 똑바로 폈을 때 원래 길이는 몇 cm인가요?',
          visual: {
            type: 'string-compare',
            mode: 'folded-ruler',
            minVal: 0,
            maxVal: 12,
            startVal: start,
            endVal: end,
            objLabel: '반으로 접은 끈'
          },
          inputType: 'keypad',
          answerUnit: 'cm',
          answer: String(total),
          answerDisplay: total + ' cm',
          hints: [
            '먼저 반으로 접힌 길이를 구해요: ' + end + ' − ' + start + ' = ' + halfLen + ' cm예요.',
            '끈을 펴면 접힌 길이가 두 번 있으므로 ' + halfLen + ' + ' + halfLen + ' = ' + total + ' cm예요.'
          ],
          explanation: '반으로 접힌 길이는 ' + end + ' − ' + start + ' = ' + halfLen + ' cm이므로 폈을 때 원래 길이는 ' + halfLen + ' + ' + halfLen + ' = ' + total + ' cm입니다.',
          parentTip: '비0 눈금 뺄셈과 반으로 접은 끈의 2배 관계를 함께 추론하는 심화 문항입니다.'
        };
      }
    },
    {
      id: 'u21_4_lv4_approx_pin_range',
      lessonIds: ['2-1-u4-l5', '2-1-u4-l7'],
      level: 4,
      family: 'f_approx_boundary',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const target = rng.int(5, 9);
        const minVal = target - 2;
        const maxVal = target + 2;
        const askImpossible = rng.bool();
        const lbs = ['㉠', '㉡', '㉢', '㉣'];
        let specs;
        if (askImpossible) {
          const badLeft = rng.bool();
          specs = badLeft
            ? [
                { val: target - 0.85, ok: false },
                { val: target - 0.36, ok: true },
                { val: target + 0.04, ok: true },
                { val: target + 0.38, ok: true }
              ]
            : [
                { val: target - 0.38, ok: true },
                { val: target - 0.02, ok: true },
                { val: target + 0.36, ok: true },
                { val: target + 0.85, ok: false }
              ];
        } else {
          const pickPos = rng.pick([target - 0.24, target + 0.22]);
          specs = [
            { val: target - 1.35, ok: false },
            { val: target - 0.78, ok: false },
            { val: pickPos, ok: true },
            { val: target + 0.82, ok: false }
          ];
        }
        const pins = specs.map(function (s, idx) {
          return { val: s.val, label: lbs[idx], ok: s.ok };
        });
        const ansPin = pins.find(function (p) { return askImpossible ? !p.ok : p.ok; });
        const ans = ansPin.label;
        return {
          fp: 'u21_4_aprpin_' + target + '_' + (askImpossible ? 'no' : 'ok') + '_' + ans,
          lessonId: (ctx && ctx.lessonId) || '2-1-u4-l5',
          sourceTag: '★심화 · 약 ○ cm 경계 추론',
          prompt: '눈금 0에서 시작한 종이띠의 오른쪽 끝이 ㉠~㉣ 위치에 놓였습니다. 길이를 <b>약 ' + target + ' cm</b>라고 말할 수 <b>' + (askImpossible ? '없는' : '있는') + '</b> 위치는 어느 것인가요?',
          visual: {
            type: 'ruler-measure',
            minVal: minVal,
            maxVal: maxVal,
            step: 1,
            pins: pins.map(function (p) { return { val: p.val, label: p.label }; }),
            caption: '두 숫자 사이의 가운데 눈금보다 어느 쪽에 가까운지 살펴보세요.'
          },
          inputType: 'choice',
          choices: lbs.slice(),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '눈금 ' + ko.w(target, '을/를') + ' 기준으로 왼쪽·오른쪽 가운데 눈금 사이에 들어와야 눈금 ' + target + '에 가장 가까워요.',
            '약 ' + target + ' cm라고 말할 수 ' + (askImpossible ? '없는' : '있는') + ' 위치는 ' + ans + '이에요.'
          ],
          explanation: askImpossible
            ? (ko.w(ans, '은/는') + ' 눈금 ' + target + '보다 다른 눈금에 더 가까우므로 약 ' + target + ' cm라고 말할 수 없습니다.')
            : (ans + '만 눈금 ' + target + '에 가장 가까우므로 약 ' + target + ' cm라고 말할 수 있습니다.'),
          parentTip: '소수 표기 없이도 자의 가운데 눈금을 기준으로 ‘약 ○ cm’가 되는 범위를 직관적으로 찾는 5차시 심화입니다.'
        };
      }
    },
    {
      id: 'u21_4_lv4_estimate_master_pair',
      lessonIds: ['2-1-u4-l6', '2-1-u4-l7'],
      level: 4,
      family: 'f_estimate_master',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const sets = [
          {
            fp: 't20', target: 20,
            items: [{ name: '클립', cm: 3 }, { name: '지우개', cm: 5 }, { name: '딱풀', cm: 10 }, { name: '크레파스', cm: 9 }],
            ans: '딱풀 + 크레파스',
            wrongs: ['딱풀 + 지우개', '크레파스 + 지우개', '딱풀 + 클립'],
            sumTxt: '10 + 9 = 19 cm (차이 1 cm)'
          },
          {
            fp: 't25', target: 25,
            items: [{ name: '지우개', cm: 5 }, { name: '딱풀', cm: 10 }, { name: '칫솔', cm: 16 }, { name: '새 연필', cm: 18 }],
            ans: '칫솔 + 딱풀',
            wrongs: ['새 연필 + 지우개', '딱풀 + 지우개', '새 연필 + 딱풀'],
            sumTxt: '16 + 10 = 26 cm (차이 1 cm)'
          },
          {
            fp: 't15', target: 15,
            items: [{ name: '클립', cm: 3 }, { name: '지우개', cm: 5 }, { name: '딱풀', cm: 10 }, { name: '수첩', cm: 13 }],
            ans: '딱풀 + 지우개',
            wrongs: ['수첩 + 클립', '딱풀 + 클립', '수첩 + 지우개'],
            sumTxt: '10 + 5 = 15 cm (딱 맞음)'
          }
        ];
        const sc = rng.pick(sets);
        return {
          fp: 'u21_4_emp_' + sc.fp,
          lessonId: (ctx && ctx.lessonId) || '2-1-u4-l6',
          sourceTag: '★심화 · 교과서 어림 대장 놀이',
          prompt: '어림 대장 놀이에서 물건 <b>2개</b>를 이어 붙여 <b>약 ' + sc.target + ' cm</b>에 가장 가깝게 만들려고 합니다. 가장 알맞은 짝을 고르세요.',
          visual: {
            type: 'info-table',
            headers: ['물건'].concat(sc.items.map(function (it) { return it.name; })),
            rows: [['어림 길이'].concat(sc.items.map(function (it) { return '약 ' + it.cm + ' cm'; }))]
          },
          inputType: 'choice',
          choices: uniqueChoices(rng, sc.ans, sc.wrongs),
          answer: sc.ans,
          answerDisplay: sc.ans + ' (' + sc.sumTxt + ')',
          hints: [
            '각 보기 두 물건의 어림 길이를 더한 뒤 ' + sc.target + ' cm와의 차이를 비교해 보세요.',
            ko.w(sc.ans, '은/는') + ' ' + sc.sumTxt + '로 목표 길이에 가장 가까워요.'
          ],
          explanation: sc.ans + '의 합이 ' + sc.sumTxt + '이므로 약 ' + sc.target + ' cm에 가장 가깝습니다.',
          parentTip: '교과서 111쪽 어림 대장 놀이(물건을 여러 개 이어 붙여 목표 길이에 가깝게 만들기)의 심화 추론입니다.'
        };
      }
    },
    {
      id: 'u21_4_lv4_equalize_two_ribbons',
      lessonIds: ['2-1-u4-l7'],
      level: 4,
      family: 'f_fold_equalize',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const shortLen = rng.int(12, 22);
        const moveLen = rng.int(3, 8);
        const diff = moveLen + moveLen;
        const longLen = shortLen + diff;
        const targetLen = shortLen + moveLen;
        return {
          fp: 'u21_4_eqr_' + longLen + '_' + shortLen,
          lessonId: (ctx && ctx.lessonId) || '2-1-u4-l7',
          sourceTag: '★심화 · 길이 같게 옮기기',
          prompt: '빨간 리본은 <b>' + longLen + ' cm</b>, 파란 리본은 <b>' + shortLen + ' cm</b>입니다. 빨간 리본에서 몇 cm를 잘라 파란 리본에 이어 붙이면 두 리본의 길이가 똑같아질까요?',
          visual: {
            type: 'compare-bar',
            bars: [
              { label: '빨간 리본', value: longLen, text: longLen + ' cm' },
              { label: '파란 리본', value: shortLen, text: shortLen + ' cm' }
            ],
            diff: { fromIdx: 0, toIdx: 1, label: '차이 ' + diff + ' cm' }
          },
          inputType: 'keypad',
          answerUnit: 'cm',
          answer: String(moveLen),
          answerDisplay: moveLen + ' cm (둘 다 ' + targetLen + ' cm)',
          hints: [
            '두 리본의 길이 차이인 ' + diff + ' cm를 똑같이 둘로 나누어야 해요.',
            moveLen + ' + ' + moveLen + ' = ' + diff + '이므로 ' + moveLen + ' cm를 옮기면 둘 다 ' + targetLen + ' cm가 돼요.'
          ],
          explanation: '길이 차이 ' + diff + ' cm의 반인 ' + moveLen + ' cm를 잘라 옮기면 빨간 리본(' + longLen + ' − ' + moveLen + ' = ' + targetLen + ' cm)과 파란 리본(' + shortLen + ' + ' + moveLen + ' = ' + targetLen + ' cm)의 길이가 같아집니다.',
          parentTip: '차이(' + diff + ' cm)를 그대로 옮기면 오히려 반대가 된다는 점을 그림으로 확인시켜 주세요.'
        };
      }
    },
    {
      id: 'u21_4_lv4_overlap_three_strips',
      lessonIds: ['2-1-u4-l7'],
      level: 4,
      family: 'f_overlap',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const len = rng.int(12, 18);
        const ov = rng.int(2, 4);
        const ans = len * 3 - ov * 2;
        return {
          fp: 'u21_4_ov3_' + len + '_' + ov,
          lessonId: (ctx && ctx.lessonId) || '2-1-u4-l7',
          sourceTag: '★심화 · 3장 겹쳐 잇기',
          prompt: '길이가 각각 <b>' + len + ' cm</b>인 색테이프 <b>3장</b>을 겹치는 부분이 각각 <b>' + ov + ' cm</b>가 되도록 한 줄로 이어 붙였습니다. 전체 길이는 몇 cm인가요?',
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
            '3장을 한 줄로 이으면 겹치는 곳은 3군데가 아니라 2군데(' + (ov * 2) + ' cm)예요.',
            '(' + len + ' + ' + len + ' + ' + len + ') − (' + ov + ' + ' + ov + ') = ' + ans + ' cm예요.'
          ],
          explanation: '3장을 이으면 겹치는 곳이 2군데(' + (ov * 2) + ' cm)이므로 ' + (len * 3) + ' − ' + (ov * 2) + ' = ' + ans + ' cm입니다.',
          parentTip: '3장을 이을 때 겹치는 자리는 2곳임을 그림으로 꼭 확인해 주세요.'
        };
      }
    }
  ];

  MathBank.engine.registerTemplates('2-1-u4', templates);
})(window);
