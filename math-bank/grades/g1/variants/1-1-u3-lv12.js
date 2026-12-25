/* =========================================================
   grades/g1/variants/1-1-u3-lv12.js · 1학년 1학기 3단원 [덧셈과 뺄셈] 변형·징검다리·PDF전용 Lv.1~2 (20종)
   - 공용 11종(Lv.1 1 + Lv.2 징검다리 10) + PDF전용(paperOnly) 9종(Lv.1 3 + Lv.2 6)
   - PDF전용 9종 전원 동일 차시·동일 family 모바일 폴백 100% & scoringCriteria 완비 (paper-match 전원 half)
   - 차시별 선행 차단: l1~l3(+, −, = 금지), l4~l5(−, 0 금지), l6~l7(0 특수식 금지), 전 차시 부등호(>, <)·10 이상 금지
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  const H = MathBank.helpers;
  const ko = MathBank.ko;

  function pickCountItem(rng) {
    const pool = H.ITEMS.filter(function (x) { return x.unit === '개'; });
    return rng.pick(pool);
  }

  MathBank.helpers.registerVariants('1-1-u3', [
    /* ==================== Lv.1 공용 변형 (1종 · l2 표현 전환) ==================== */
    {
      id: 'u11_3_v1_l2_repr_pic_to_pw',
      lessonIds: ['1-1-u3-l2'],
      level: 1,
      family: 'f_l2_repr_pw',
      patternType: 'repr-switch',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const pair = rng.shuffle(H.ITEMS.filter(function (x) { return x.unit === '개'; })).slice(0, 2);
        const a = rng.int(1, 5);
        const b = rng.int(1, 9 - a);
        const w = a + b;
        const askWhole = rng.bool();
        const ans = askWhole ? w : b;
        const misc = askWhole ? [Math.abs(a - b), a, b] : [w, a];
        const choices = H.buildNumChoices(rng, ans, misc, { min: 1, max: 9 });
        return {
          fp: 'u11_3_v1_rp_' + pair[0].kind + '_' + a + '_' + b + '_' + (askWhole ? 'W' : 'B'),
          lessonId: (ctx && ctx.lessonId) || '1-1-u3-l2',
          sourceTag: '표현 변환 · 그림→모으기·가르기',
          prompt: '왼쪽 그림을 오른쪽 <b>모으기와 가르기</b> 그림으로 바꾸었습니다. <b>?</b>에 알맞은 수는 얼마인가요?',
          visual: {
            type: 'composite-pair',
            layout: 'row',
            connector: '➜',
            items: [
              {
                label: pair[0].name + ' ' + a + '개 · ' + pair[1].name + ' ' + b + '개',
                visual: { type: 'count-objects', rows: [{ kind: pair[0].kind, count: a }, { kind: pair[1].kind, count: b }] }
              },
              {
                label: askWhole ? '모으기' : '가르기',
                visual: { type: 'part-whole', whole: askWhole ? '?' : w, a: a, b: askWhole ? b : '?' }
              }
            ]
          },
          inputType: 'choice',
          choices: choices,
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            '왼쪽 그림의 두 묶음 개수는 ' + ko.w(a, '과/와') + ' ' + b + '입니다.',
            askWhole ? ('두 수를 모으면 위쪽 전체 수 ' + ko.w(w, '이/가') + ' 돼요.') : ('전체 ' + ko.w(w, '을/를') + ' ' + ko.w(a, '과/와') + ' ' + ko.w(b, '으로/로') + ' 가를 수 있어요.')
          ],
          explanation: pair[0].name + ' ' + a + '개와 ' + pair[1].name + ' ' + b + '개를 모으면 모두 ' + w + '개이므로 ?에 알맞은 수는 ' + ans + '입니다.',
          parentTip: '구체물 그림과 모으기·가르기 도식을 연결해 전체(위)와 부분(아래)의 자리를 익혀 주세요.'
        };
      }
    },

    /* ==================== Lv.1 PDF전용 (paperOnly, 3종) ==================== */
    {
      id: 'u11_3_p1_l1_color_split_bar',
      lessonIds: ['1-1-u3-l1'],
      level: 1,
      family: 'f_l1_split_color',
      paperOnly: true,
      patternType: 'repr-switch',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const total = rng.int(5, 9);
        const a = rng.int(1, total - 1);
        const b = total - a;
        const useDots = rng.bool();
        return {
          fp: 'u11_3_p1_csb_' + (useDots ? 'd' : 'b') + '_' + total + '_' + a,
          lessonId: (ctx && ctx.lessonId) || '1-1-u3-l1',
          paperOnly: true,
          sourceTag: '익힘 원형 · PDF 두 색 칠하기',
          prompt: '전체 <b>' + total + (useDots ? '개' : '칸') + '</b>을 <b>' + ko.w(a, '과/와') + ' ' + b + '</b>' + ko.j(b, '으로/로') + ' 가르기 하여 두 가지 색으로 색칠해 보세요.',
          visual: { type: 'split-color-bar', mode: 'blank', style: useDots ? 'dots' : 'bar', total: total, caption: '앞 ' + a + (useDots ? '개' : '칸') + ko.j((useDots ? '개' : '칸'), '과/와') + ' 뒤 ' + b + (useDots ? '개' : '칸') + ko.j((useDots ? '개' : '칸'), '을/를') + ' 다른 색으로 칠해요.' },
          inputType: 'paper-draw',
          drawGuide: '※ 왼쪽 ' + a + (useDots ? '개' : '칸') + ko.j((useDots ? '개' : '칸'), '과/와') + ' 오른쪽 ' + b + (useDots ? '개' : '칸') + ko.j((useDots ? '개' : '칸'), '을/를') + ' 서로 다른 색으로 색칠해 보세요.',
          answer: a + ko.j(a, '과/와') + ' ' + b + ko.j(b, '으로/로') + ' 두 색 칠하기',
          answerDisplay: '예시: ' + a + (useDots ? '개' : '칸') + ko.j((useDots ? '개' : '칸'), '과/와') + ' ' + b + (useDots ? '개' : '칸') + ko.j((useDots ? '개' : '칸'), '을/를') + ' 두 가지 색으로 색칠',
          hints: ['전체 ' + total + (useDots ? '개' : '칸') + ko.j((useDots ? '개' : '칸'), '을/를') + ' 빠짐없이 두 가지 색으로 나누어 칠해요.'],
          explanation: ko.w(total, '을/를') + ' ' + ko.w(a, '과/와') + ' ' + ko.w(b, '으로/로') + ' 나누어 두 가지 색으로 모두 색칠하면 됩니다.',
          scoringCriteria: '전체 ' + total + (useDots ? '개' : '칸') + ko.j((useDots ? '개' : '칸'), '을/를') + ' 빠짐없이 ' + a + ko.j(a, '과/와') + ' ' + b + ko.j(b, '으로/로') + ' 구분해 두 색으로 칠했으면 정답',
          parentTip: '익힘 33쪽 5~6번 지필 활동 원형입니다. 색연필 두 자루로 직접 가르기 해 보게 하세요.'
        };
      }
    },
    {
      id: 'u11_3_p1_l4_match_pic_add',
      lessonIds: ['1-1-u3-l4'],
      level: 1,
      family: 'f_l4_pic_eq',
      paperOnly: true,
      patternType: 'repr-switch',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const sets = [
          [
            { left: '사과 3개와 2개 모으기', right: '3 + 2 = 5' },
            { left: '구슬 4개와 3개 모으기', right: '4 + 3 = 7' },
            { left: '사탕 5개와 3개 모으기', right: '5 + 3 = 8' }
          ],
          [
            { left: '별 2개와 4개 모으기', right: '2 + 4 = 6' },
            { left: '딸기 5개와 2개 모으기', right: '5 + 2 = 7' },
            { left: '블록 6개와 3개 모으기', right: '6 + 3 = 9' }
          ]
        ];
        const picked = rng.pick(sets);
        const leftList = picked.map(function (p) { return p.left; });
        let rightList = rng.shuffle(picked.map(function (p) { return p.right; }));
        if (rightList[0] === picked[0].right) rightList = [rightList[1], rightList[2], rightList[0]];
        return {
          fp: 'u11_3_p1_mpa_' + picked[0].right.replace(/\s+/g, ''),
          lessonId: (ctx && ctx.lessonId) || '1-1-u3-l4',
          paperOnly: true,
          sourceTag: '익힘 원형 · PDF 덧셈식 선 잇기',
          prompt: '이야기와 알맞은 <b>덧셈식</b>을 찾아 선으로 이어 보세요.',
          inputType: 'paper-match',
          matchLeft: leftList,
          matchRight: rightList,
          matchGuide: '※ 왼쪽 이야기와 알맞은 오른쪽 덧셈식을 선으로 이어 보세요.',
          answer: picked.map(function (p) { return p.left + ' — ' + p.right; }).join(' / '),
          answerDisplay: picked.map(function (p) { return p.left + ' — ' + p.right; }).join(', '),
          hints: ['두 수를 모으는 이야기는 덧셈식(+)으로 이어 주어요.'],
          explanation: picked.map(function (p) { return p.left + ' → ' + p.right; }).join(', ') + '으로 연결합니다.',
          scoringCriteria: '3쌍의 모으기 이야기와 덧셈식을 모두 바르게 선으로 이었으면 정답',
          parentTip: '익힘 38쪽 1번 원형입니다. 이야기 속 두 수와 합을 덧셈식과 짝지어 보세요.'
        };
      }
    },
    {
      id: 'u11_3_p1_l6_match_pic_sub',
      lessonIds: ['1-1-u3-l6'],
      level: 1,
      family: 'f_l6_pic_eq',
      paperOnly: true,
      patternType: 'repr-switch',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const sets = [
          [
            { left: '사과 5개 중 2개 덜어 내기', right: '5 − 2 = 3' },
            { left: '구슬 7개 중 3개 덜어 내기', right: '7 − 3 = 4' },
            { left: '사탕 8개 중 2개 덜어 내기', right: '8 − 2 = 6' }
          ],
          [
            { left: '딸기 6개 중 3개 덜어 내기', right: '6 − 3 = 3' },
            { left: '쿠키 8개 중 3개 덜어 내기', right: '8 − 3 = 5' },
            { left: '블록 9개 중 2개 덜어 내기', right: '9 − 2 = 7' }
          ]
        ];
        const picked = rng.pick(sets);
        const leftList = picked.map(function (p) { return p.left; });
        let rightList = rng.shuffle(picked.map(function (p) { return p.right; }));
        if (rightList[0] === picked[0].right) rightList = [rightList[1], rightList[2], rightList[0]];
        return {
          fp: 'u11_3_p1_mps_' + picked[0].right.replace(/\s+/g, ''),
          lessonId: (ctx && ctx.lessonId) || '1-1-u3-l6',
          paperOnly: true,
          sourceTag: '익힘 원형 · PDF 뺄셈식 선 잇기',
          prompt: '이야기와 알맞은 <b>뺄셈식</b>을 찾아 선으로 이어 보세요.',
          inputType: 'paper-match',
          matchLeft: leftList,
          matchRight: rightList,
          matchGuide: '※ 왼쪽 이야기와 알맞은 오른쪽 뺄셈식을 선으로 이어 보세요.',
          answer: picked.map(function (p) { return p.left + ' — ' + p.right; }).join(' / '),
          answerDisplay: picked.map(function (p) { return p.left + ' — ' + p.right; }).join(', '),
          hints: ['처음 수에서 덜어 낸 수를 빼는 식(−)과 연결해요.'],
          explanation: picked.map(function (p) { return p.left + ' → ' + p.right; }).join(', ') + '으로 연결합니다.',
          scoringCriteria: '3쌍의 덜어 내기 이야기와 뺄셈식을 모두 바르게 선으로 이었으면 정답',
          parentTip: '익힘 44쪽 1번 원형입니다. 전체 개수와 덜어 낸 개수를 뺄셈식과 연결해 보세요.'
        };
      }
    },

    /* ==================== Lv.2 징검다리 변형 (10종 · l1~l10 각 1종) ==================== */
    {
      id: 'u11_3_v2_l1_ring_toss_gather',
      lessonIds: ['1-1-u3-l1'],
      level: 2,
      family: 'f_l1_ring',
      patternType: 'repr-switch',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const r1 = rng.int(1, 5);
        const r2 = rng.int(1, 9 - r1);
        const tot = r1 + r2;
        const askR2 = rng.bool();
        if (askR2) {
          return {
            fp: 'u11_3_v2_rtg_R2_' + r1 + '_' + r2,
            lessonId: (ctx && ctx.lessonId) || '1-1-u3-l1',
            sourceTag: '교과서 원형 · 고리 던지기 가르기',
            prompt: H.withJosa(name, '이/가') + ' 고리 던지기를 두 번 해서 모두 <b>' + tot + '개</b>를 걸었습니다. 첫째 번에 <b>' + r1 + '개</b>를 걸었다면 둘째 번에 건 고리는 몇 개일까요?',
            visual: {
              type: 'info-table',
              headers: ['첫째 번', '둘째 번', '모두'],
              rows: [[r1 + '개', '?개', tot + '개']]
            },
            inputType: 'keypad',
            answerUnit: '개',
            answer: String(r2),
            answerDisplay: r2 + '개',
            hints: ['전체 ' + ko.w(tot, '을/를') + ' ' + ko.w(r1, '과/와') + ' 몇으로 가를 수 있는지 생각해요.', ko.w(tot, '은/는') + ' ' + ko.w(r1, '과/와') + ' ' + ko.w(r2, '으로/로') + ' 갈라져요.'],
            explanation: ko.w(tot, '을/를') + ' ' + ko.w(r1, '과/와') + ' ' + ko.w(r2, '으로/로') + ' 가를 수 있으므로 둘째 번에 건 고리는 ' + r2 + '개입니다.',
            parentTip: '교과서 61쪽 고리 던지기 표 원형입니다. 표를 보고 가르기 관계로 빈칸을 채워 보세요.'
          };
        }
        return {
          fp: 'u11_3_v2_rtg_T_' + r1 + '_' + r2,
          lessonId: (ctx && ctx.lessonId) || '1-1-u3-l1',
          sourceTag: '교과서 원형 · 고리 던지기 모으기',
          prompt: H.withJosa(name, '이/가') + ' 고리 던지기 첫째 번에 <b>' + r1 + '개</b>, 둘째 번에 <b>' + r2 + '개</b>를 걸었습니다. 고리를 모두 몇 개 걸었을까요?',
          visual: {
            type: 'info-table',
            headers: ['첫째 번', '둘째 번', '모두'],
            rows: [[r1 + '개', r2 + '개', '?개']]
          },
          inputType: 'keypad',
          answerUnit: '개',
          answer: String(tot),
          answerDisplay: tot + '개',
          hints: ['첫째 번 ' + r1 + '개와 둘째 번 ' + r2 + '개를 모으면 돼요.', ko.w(r1, '과/와') + ' ' + ko.w(r2, '을/를') + ' 모으면 ' + tot + '개예요.'],
          explanation: ko.w(r1, '과/와') + ' ' + ko.w(r2, '을/를') + ' 모으면 모두 ' + tot + '개입니다.',
          parentTip: '표에 적힌 두 횟수의 개수를 모아 합계를 구하는 1차시 징검다리입니다.'
        };
      }
    },
    {
      id: 'u11_3_v2_l2_split_rule_table',
      lessonIds: ['1-1-u3-l2'],
      level: 2,
      family: 'f_l2_split_rule',
      patternType: 'repr-switch',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const w = rng.pick([6, 7, 8, 9]);
        const b1 = w - 1, b2 = w - 2, b3 = w - 3, b4 = w - 4;
        return {
          fp: 'u11_3_v2_srt_' + w,
          lessonId: (ctx && ctx.lessonId) || '1-1-u3-l2',
          sourceTag: '징검다리 · 가르기 1씩 변하는 규칙',
          prompt: '수 <b>' + w + '</b>' + ko.j(w, '을/를') + ' 차례대로 가르기 한 표입니다. 규칙을 찾아 <b>㉠, ㉡</b>에 알맞은 수를 써넣으세요.',
          visual: {
            type: 'info-table',
            headers: ['왼쪽 수', '1', '2', '3', '4'],
            rows: [['오른쪽 수', String(b1), String(b2), '㉠', '㉡']]
          },
          inputType: 'multi-slot',
          slots: [
            { id: 'a', label: '㉠', maxLen: 1 },
            { id: 'b', label: '㉡', maxLen: 1 }
          ],
          answer: [String(b3), String(b4)],
          answerDisplay: '㉠ ' + b3 + ', ㉡ ' + b4,
          hints: [
            '왼쪽 수가 1씩 커질 때마다 오른쪽 수는 1씩 작아져요.',
            b1 + ', ' + b2 + ' 다음은 ' + b3 + ', ' + b4 + '입니다.'
          ],
          explanation: '전체 ' + ko.w(w, '이/가') + ' 같으므로 왼쪽 수가 1 커지면 오른쪽 수는 1 작아져 ㉠ ' + b3 + ', ㉡ ' + b4 + '입니다.',
          parentTip: '한쪽이 1 늘어나면 다른 쪽이 1 줄어드는 보존 원리는 이후 덧셈·뺄셈 사고의 핵심 기초입니다.'
        };
      }
    },
    {
      id: 'u11_3_v2_l3_pic_match_story',
      lessonIds: ['1-1-u3-l3'],
      level: 2,
      family: 'f_l3_pic_story',
      patternType: 'repr-switch',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const it = pickCountItem(rng);
        const total = rng.int(5, 9);
        let gone = rng.int(1, total - 2);
        if (gone * 2 === total) gone = gone > 1 ? gone - 1 : gone + 1;
        const rem = total - gone;
        const ans = it.name + ' ' + total + '개 중에서 ' + gone + '개를 덜어 내어 ' + rem + '개가 남았습니다.';
        const wrongs = [
          it.name + ' ' + total + '개와 ' + gone + '개를 모아 모두 ' + rem + '개가 되었습니다.',
          it.name + ' ' + gone + '개 중에서 ' + rem + '개를 덜어 내어 ' + total + '개가 남았습니다.',
          it.name + ' ' + total + '개 중에서 ' + rem + '개를 덜어 내어 ' + rem + '개가 남았습니다.'
        ];
        return {
          fp: 'u11_3_v2_pms_' + it.kind + '_' + total + '_' + gone,
          lessonId: (ctx && ctx.lessonId) || '1-1-u3-l3',
          sourceTag: '징검다리 · 그림에 알맞은 이야기',
          prompt: '그림을 보고 <b>바르게 만든 이야기</b>를 고르세요.',
          visual: { type: 'count-objects', kind: it.kind, count: total, crossed: gone, perRow: 5 },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, ans, wrongs),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '처음에 있던 ' + ko.w(it.name, '은/는') + ' 모두 ' + total + '개이고, X 표시가 ' + gone + '개예요.',
            '남은 것은 ' + rem + '개이므로 알맞은 이야기는 ‘' + ans + '’이에요.'
          ],
          explanation: '전체 ' + total + '개 중 ' + gone + '개를 덜어 내고 ' + rem + '개가 남은 그림입니다.',
          parentTip: '그림의 전체·덜어 낸 수·남은 수를 정확한 문장으로 구분하는 연습입니다.'
        };
      }
    },
    {
      id: 'u11_3_v2_l4_pencilcase_life_add',
      lessonIds: ['1-1-u3-l4'],
      level: 2,
      family: 'f_l4_life_add',
      patternType: 'repr-switch',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const name = H.pickName(rng);
        const a = rng.int(2, 5);
        const b = rng.int(1, 9 - a);
        const tot = a + b;
        return {
          fp: 'u11_3_v2_pla_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '1-1-u3-l4',
          sourceTag: '익힘 원형 · 필통 덧셈식',
          prompt: name + '의 필통 속에 연필이 <b>' + a + '자루</b>, 크레파스가 <b>' + b + '자루</b> 있습니다. 덧셈식 <b>㉠ + ㉡ = ㉢</b>의 <b>㉠, ㉡, ㉢</b>을 차례대로 써넣으세요.',
          visual: {
            type: 'composite-pair',
            layout: 'row',
            items: [
              { label: '연필 ' + a + '자루', visual: { type: 'count-objects', kind: 'pencil', count: a, perRow: 5 } },
              { label: '크레파스 ' + b + '자루', visual: { type: 'count-objects', kind: 'crayon', count: b, perRow: 5 } }
            ]
          },
          inputType: 'multi-slot',
          slots: [
            { id: 'a', label: '㉠ 연필', maxLen: 1 },
            { id: 'b', label: '㉡ 크레파스', maxLen: 1 },
            { id: 'c', label: '㉢ 모두', maxLen: 1 }
          ],
          answer: [String(a), String(b), String(tot)],
          answerDisplay: a + ' + ' + b + ' = ' + tot,
          hints: [
            '연필은 ' + a + '자루, 크레파스는 ' + b + '자루예요.',
            a + ' + ' + b + ' = ' + tot + '이므로 ㉠ ' + a + ', ㉡ ' + b + ', ㉢ ' + tot + '입니다.'
          ],
          explanation: '연필 ' + a + '자루와 크레파스 ' + b + '자루를 덧셈식으로 나타내면 ' + a + ' + ' + b + ' = ' + tot + '입니다.',
          parentTip: '익힘 39쪽 4번 원형입니다. 생활 속 두 학용품의 개수를 직접 덧셈식으로 완성해 보게 하세요.'
        };
      }
    },
    {
      id: 'u11_3_v2_l5_pattern_add_rule',
      lessonIds: ['1-1-u3-l5'],
      level: 2,
      family: 'f_l5_pattern',
      patternType: 'repr-switch',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const base = rng.pick([2, 3, 4, 5]);
        const s1 = base + 1, s2 = base + 2, s3 = base + 3, s4 = base + 4;
        return {
          fp: 'u11_3_v2_par_' + base,
          lessonId: (ctx && ctx.lessonId) || '1-1-u3-l5',
          sourceTag: '익힘 원형 · 규칙적 덧셈',
          prompt: '규칙을 살펴보고 <b>㉠, ㉡</b>에 알맞은 수를 차례대로 써넣으세요.',
          visual: {
            type: 'clue-box',
            title: '1씩 커지는 덧셈 규칙',
            clues: [
              base + ' + 1 = <b>' + s1 + '</b>',
              base + ' + 2 = <b>' + s2 + '</b>',
              base + ' + 3 = <b>㉠</b>',
              base + ' + 4 = <b>㉡</b>'
            ]
          },
          inputType: 'multi-slot',
          slots: [
            { id: 'a', label: '㉠', maxLen: 1 },
            { id: 'b', label: '㉡', maxLen: 1 }
          ],
          answer: [String(s3), String(s4)],
          answerDisplay: '㉠ ' + s3 + ', ㉡ ' + s4,
          hints: [
            '더하는 수가 1씩 커지면 합도 1씩 커져요.',
            s1 + ', ' + s2 + ' 다음은 ' + s3 + ', ' + s4 + '입니다.'
          ],
          explanation: '더하는 수가 1씩 커지므로 합도 1씩 커져 ㉠ = ' + s3 + ', ㉡ = ' + s4 + '입니다.',
          parentTip: '익힘 43쪽 7번 원형입니다. 더하는 수가 1 커질 때 합도 1 커지는 규칙을 발견하게 해 주세요.'
        };
      }
    },
    {
      id: 'u11_3_v2_l6_pw_to_sub_eq',
      lessonIds: ['1-1-u3-l6'],
      level: 2,
      family: 'f_l6_pw_sub',
      patternType: 'repr-switch',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const w = rng.int(4, 9);
        const a = rng.int(1, w - 1);
        const b = w - a;
        return {
          fp: 'u11_3_v2_pws_' + w + '_' + a,
          lessonId: (ctx && ctx.lessonId) || '1-1-u3-l6',
          sourceTag: '징검다리 · 가르기→뺄셈식',
          prompt: '가르기 그림을 보고 뺄셈식 <b>㉠ − ' + a + ' = ㉡</b>의 <b>㉠, ㉡</b>에 알맞은 수를 써넣으세요.',
          visual: { type: 'part-whole', whole: w, a: a, b: null },
          inputType: 'multi-slot',
          slots: [
            { id: 'a', label: '㉠ 전체', maxLen: 1 },
            { id: 'b', label: '㉡ 남은 수', maxLen: 1 }
          ],
          answer: [String(w), String(b)],
          answerDisplay: '㉠ ' + w + ', ㉡ ' + b + ' (' + w + ' − ' + a + ' = ' + b + ')',
          hints: [
            '뺄셈식의 맨 앞 ㉠에는 가장 큰 전체 수 ' + ko.w(w, '이/가') + ' 와요.',
            w + ' − ' + a + ' = ' + b + '이므로 ㉡은 ' + b + '입니다.'
          ],
          explanation: '가르기에서 전체는 ' + w + ', 나머지 부분은 ' + b + '이므로 ' + w + ' − ' + a + ' = ' + b + '입니다.',
          parentTip: '가르기의 위쪽 전체 수가 뺄셈식의 맨 앞에 놓인다는 원리를 다지는 징검다리입니다.'
        };
      }
    },
    {
      id: 'u11_3_v2_l7_sub_marble_machine',
      lessonIds: ['1-1-u3-l7'],
      level: 2,
      family: 'f_l7_machine',
      patternType: 'repr-switch',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const step = rng.pick([2, 3]);
        const ins = step === 2 ? [3, 6, 8] : [4, 7, 9];
        const outs = ins.map(function (x) { return x - step; });
        return {
          fp: 'u11_3_v2_smm_' + step,
          lessonId: (ctx && ctx.lessonId) || '1-1-u3-l7',
          sourceTag: '익힘 원형 · 구슬 빼기 기계',
          prompt: '구슬을 넣으면 <b>' + step + '만큼 빼져</b> 나오는 기계입니다. <b>㉠, ㉡</b>에 알맞은 수를 써넣으세요.',
          visual: { type: 'calc-machine', op: '−', step: step, inputs: ins, outputs: [outs[0], '㉠', '㉡'], caption: ins[0] + ' 구슬을 넣으면 ' + ins[0] + ' − ' + step + ' = ' + outs[0] + '!' },
          inputType: 'multi-slot',
          slots: [
            { id: 'a', label: '㉠', maxLen: 1 },
            { id: 'b', label: '㉡', maxLen: 1 }
          ],
          answer: [String(outs[1]), String(outs[2])],
          answerDisplay: '㉠ ' + outs[1] + ', ㉡ ' + outs[2],
          hints: [
            ins[1] + ' − ' + step + ' = ' + outs[1] + '이므로 ㉠은 ' + outs[1] + '입니다.',
            ins[2] + ' − ' + step + ' = ' + outs[2] + '이므로 ㉡은 ' + outs[2] + '입니다.'
          ],
          explanation: ins[1] + ' − ' + step + ' = ' + outs[1] + ', ' + ins[2] + ' − ' + step + ' = ' + outs[2] + '이므로 ㉠ = ' + outs[1] + ', ㉡ = ' + outs[2] + '입니다.',
          parentTip: '익힘 49쪽 8번 구슬 기계 원형입니다. 같은 수만큼 빼는 규칙을 재미있게 익혀 보세요.'
        };
      }
    },
    {
      id: 'u11_3_v2_l8_both_signs_zero',
      lessonIds: ['1-1-u3-l8'],
      level: 2,
      family: 'f_l8_both_signs',
      patternType: 'repr-switch',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const a = rng.int(2, 9);
        const b = rng.int(2, 8);
        const c = rng.int(1, 7);
        const correct = a + ' ○ 0 = ' + a;
        const wrongs = [
          '0 ○ ' + b + ' = ' + b,
          b + ' ○ ' + b + ' = 0',
          c + ' ○ 1 = ' + (c + 1)
        ];
        return {
          fp: 'u11_3_v2_bsz_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '1-1-u3-l8',
          sourceTag: '★개념 특화 · +와 − 둘 다 되는 식',
          prompt: '다음 중에서 ○ 안에 <b>+를 넣어도 되고 −를 넣어도 되는</b> 식은 어느 것일까요?',
          visual: { type: 'clue-box', title: '+, − 모두 성립하는 식', clues: ['두 기호를 차례로 넣어 모두 맞는 식을 찾아요.'] },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, correct, wrongs),
          answer: correct,
          answerDisplay: correct + ' (' + a + ' + 0 = ' + a + ', ' + a + ' − 0 = ' + a + ')',
          hints: [
            '어떤 수에 0을 더해도 그대로이고, 0을 빼도 그대로예요.',
            a + ' + 0 = ' + a + '이고 ' + a + ' − 0 = ' + a + '이므로 둘 다 맞아요.'
          ],
          explanation: a + ' + 0 = ' + a + ', ' + a + ' − 0 = ' + a + ko.j(a, '으로/로') + ' 두 기호 모두 성립하므로 정답은 ‘' + correct + '’입니다.',
          parentTip: '익힘 50쪽 2번(3 ○ 0 = 3)의 핵심 원리입니다. 0을 더하거나 빼도 값이 변하지 않음을 확인해 주세요.'
        };
      }
    },
    {
      id: 'u11_3_v2_l9_four_family_missing',
      lessonIds: ['1-1-u3-l9'],
      level: 2,
      family: 'f_l9_four_eqs',
      patternType: 'repr-switch',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const a = rng.int(1, 4);
        let b = rng.int(2, 9 - a);
        if (a === b) b = b < 9 - a ? b + 1 : b - 1;
        const c = a + b;
        const ans = c + ' − ' + b + ' = ' + a;
        const wrongs = [
          a + ' − ' + b + ' = ' + c,
          c + ' + ' + a + ' = ' + b,
          c + ' − ' + a + ' = ' + c
        ];
        return {
          fp: 'u11_3_v2_ffm_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '1-1-u3-l9',
          sourceTag: '교과서 원형 · 4식 가족 완성',
          prompt: '세 수 <b>' + a + ', ' + b + ', ' + c + '</b>로 만든 식 4개 중 빈칸에 들어갈 <b>마지막 한 식</b>은 어느 것일까요?',
          visual: {
            type: 'clue-box',
            title: '세 수 ' + a + ', ' + b + ', ' + c + '의 4식 가족',
            clues: [
              '① ' + a + ' + ' + b + ' = ' + c + ' &nbsp;|&nbsp; ② ' + b + ' + ' + a + ' = ' + c,
              '③ ' + c + ' − ' + a + ' = ' + b + ' &nbsp;|&nbsp; ④ <b>( ? )</b>'
            ]
          },
          inputType: 'choice',
          choices: H.buildConceptChoices(rng, ans, wrongs),
          answer: ans,
          answerDisplay: ans,
          hints: [
            '덧셈식 2개와 뺄셈식 1개가 이미 나와 있으니 나머지 뺄셈식 1개를 찾아요.',
            '전체 ' + c + '에서 ' + ko.w(b, '을/를') + ' 빼면 ' + ko.w(a, '이/가') + ' 남아요: ' + ans
          ],
          explanation: '세 수 ' + a + ', ' + b + ', ' + c + ko.j(c, '으로/로') + ' 만드는 나머지 뺄셈식은 ' + ans + '입니다.',
          parentTip: '세 수로 덧셈식 2개, 뺄셈식 2개를 모두 만들 수 있음을 확인하는 9차시 핵심 활동입니다.'
        };
      }
    },
    {
      id: 'u11_3_v2_l10_pic_both_eqs',
      lessonIds: ['1-1-u3-l10'],
      level: 2,
      family: 'f_l10_pic_both',
      patternType: 'repr-switch',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const pair = rng.shuffle(H.ITEMS.filter(function (x) { return x.unit === '개'; })).slice(0, 2);
        const a = rng.int(2, 5);
        const b = rng.int(1, 9 - a);
        const tot = a + b;
        return {
          fp: 'u11_3_v2_pbe_' + pair[0].kind + '_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '1-1-u3-l10',
          sourceTag: '교과서 원형 · 덧셈식+뺄셈식',
          prompt: pair[0].name + ' <b>' + a + '개</b>와 ' + pair[1].name + ' <b>' + b + '개</b> 그림을 보고 덧셈식과 뺄셈식의 <b>㉠, ㉡</b>을 완성하세요.<br><b>' + a + ' + ' + b + ' = ㉠</b> &nbsp;/&nbsp; <b>㉠ − ' + a + ' = ㉡</b>',
          visual: { type: 'count-objects', rows: [{ kind: pair[0].kind, count: a }, { kind: pair[1].kind, count: b }], perRow: 5 },
          inputType: 'multi-slot',
          slots: [
            { id: 'a', label: '㉠', maxLen: 1 },
            { id: 'b', label: '㉡', maxLen: 1 }
          ],
          answer: [String(tot), String(b)],
          answerDisplay: '㉠ ' + tot + ', ㉡ ' + b,
          hints: [
            '모두 몇 개인지 더하면 ' + a + ' + ' + b + ' = ' + tot + '이므로 ㉠은 ' + tot + '입니다.',
            tot + ' − ' + a + ' = ' + b + '이므로 ㉡은 ' + b + '입니다.'
          ],
          explanation: a + ' + ' + b + ' = ' + tot + ', ' + tot + ' − ' + a + ' = ' + b + '이므로 ㉠ = ' + tot + ', ㉡ = ' + b + '입니다.',
          parentTip: '교과서 85쪽 5번·익힘 54쪽 원형입니다. 한 그림에서 덧셈식과 뺄셈식을 함께 만들어 보세요.'
        };
      }
    },

    /* ==================== Lv.2 PDF전용 (paperOnly, 6종) ==================== */
    {
      id: 'u11_3_p2_l2_match_gather_target',
      lessonIds: ['1-1-u3-l2'],
      level: 2,
      family: 'f_l2_target_pair',
      paperOnly: true,
      patternType: 'repr-switch',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const target = rng.pick([7, 8, 9]);
        const pairs = target === 7
          ? [{ left: '1', right: '6' }, { left: '2', right: '5' }, { left: '3', right: '4' }]
          : (target === 8
            ? [{ left: '1', right: '7' }, { left: '2', right: '6' }, { left: '3', right: '5' }]
            : [{ left: '1', right: '8' }, { left: '2', right: '7' }, { left: '4', right: '5' }]);
        const leftList = pairs.map(function (p) { return p.left; });
        let rightList = rng.shuffle(pairs.map(function (p) { return p.right; }));
        if (rightList[0] === pairs[0].right) rightList = [rightList[1], rightList[2], rightList[0]];
        return {
          fp: 'u11_3_p2_mgt_' + target,
          lessonId: (ctx && ctx.lessonId) || '1-1-u3-l2',
          paperOnly: true,
          sourceTag: '익힘 원형 · PDF 목표 수 모으기 선 잇기',
          prompt: '두 수를 모으기 하여 <b>' + target + '</b>' + ko.j(target, '이/가') + ' 되는 것끼리 선으로 이어 보세요.',
          inputType: 'paper-match',
          matchLeft: leftList,
          matchRight: rightList,
          matchGuide: '※ 모아서 ' + ko.w(target, '이/가') + ' 되는 두 수를 선으로 이어 보세요.',
          answer: pairs.map(function (p) { return p.left + ' — ' + p.right; }).join(' / '),
          answerDisplay: pairs.map(function (p) { return p.left + ' — ' + p.right; }).join(', '),
          hints: ['왼쪽 수에 얼마를 모으면 ' + ko.w(target, '이/가') + ' 되는지 하나씩 찾아요.'],
          explanation: '모아서 ' + ko.w(target, '이/가') + ' 되는 짝은 ' + pairs.map(function (p) { return '(' + p.left + ', ' + p.right + ')'; }).join(', ') + '입니다.',
          scoringCriteria: '모아서 ' + ko.w(target, '이/가') + ' 되는 3쌍을 모두 바르게 선으로 이었으면 정답',
          parentTip: '익힘 35쪽 5번의 지필 선 잇기 원형입니다.'
        };
      }
    },
    {
      id: 'u11_3_p2_l3_write_story',
      lessonIds: ['1-1-u3-l3'],
      level: 2,
      family: 'f_l3_pic_story',
      paperOnly: true,
      patternType: 'repr-switch',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const it = pickCountItem(rng);
        const a = rng.int(2, 5);
        const b = rng.int(1, 9 - a);
        const tot = a + b;
        return {
          fp: 'u11_3_p2_ws_' + it.kind + '_' + a + '_' + b,
          lessonId: (ctx && ctx.lessonId) || '1-1-u3-l3',
          paperOnly: true,
          sourceTag: '익힘 원형 · PDF 이야기 쓰기',
          prompt: '그림을 보고 <b>모으기 이야기</b>를 한 문장으로 써 보세요.',
          visual: { type: 'count-objects', rows: [{ kind: it.kind, count: a }, { kind: it.kind, count: b }], perRow: 5 },
          inputType: 'paper-write',
          writeLines: 2,
          writeLabel: '내가 만든 모으기 이야기',
          answer: it.name + ' ' + a + '개와 ' + b + '개를 모으면 모두 ' + tot + '개입니다.',
          answerDisplay: '예시: ' + it.name + ' ' + a + '개와 ' + b + '개를 모으면 모두 ' + tot + '개입니다.',
          hints: ['‘' + a + '개와 ' + b + '개를 모으면 모두 ' + tot + '개’ 내용이 들어가게 써 보세요.'],
          explanation: it.name + ' ' + a + '개와 ' + b + '개를 모아 모두 ' + tot + '개가 되는 이야기를 쓰면 됩니다.',
          scoringCriteria: a + ', ' + b + ko.j(b, '을/를') + ' 모아 전체 ' + tot + '개가 된다는 취지의 문장이면 정답',
          parentTip: '익힘 37쪽 4번 의사소통 원형입니다. 아이가 자기 말로 수학 이야기를 써 보게 하세요.'
        };
      }
    },
    {
      id: 'u11_3_p2_l5_match_same_sum',
      lessonIds: ['1-1-u3-l5'],
      level: 2,
      family: 'f_l5_pattern',
      paperOnly: true,
      patternType: 'repr-switch',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const sets = [
          [
            { left: '3 + 5', right: '5 + 3' },
            { left: '1 + 6', right: '6 + 1' },
            { left: '4 + 5', right: '5 + 4' }
          ],
          [
            { left: '2 + 5', right: '5 + 2' },
            { left: '3 + 6', right: '6 + 3' },
            { left: '2 + 6', right: '6 + 2' }
          ]
        ];
        const picked = rng.pick(sets);
        const leftList = picked.map(function (p) { return p.left; });
        let rightList = rng.shuffle(picked.map(function (p) { return p.right; }));
        if (rightList[0] === picked[0].right) rightList = [rightList[1], rightList[2], rightList[0]];
        return {
          fp: 'u11_3_p2_mss_' + picked[0].left.replace(/\s+/g, ''),
          lessonId: (ctx && ctx.lessonId) || '1-1-u3-l5',
          paperOnly: true,
          sourceTag: '익힘 원형 · PDF 합 같은 식 잇기',
          prompt: '<b>합이 같은</b> 덧셈식끼리 선으로 이어 보세요.',
          inputType: 'paper-match',
          matchLeft: leftList,
          matchRight: rightList,
          matchGuide: '※ 두 수의 순서가 바뀐 식이나 합이 같은 식을 찾아 이어 보세요.',
          answer: picked.map(function (p) { return p.left + ' — ' + p.right; }).join(' / '),
          answerDisplay: picked.map(function (p) { return p.left + ' — ' + p.right; }).join(', '),
          hints: ['두 수의 순서를 바꾸어 더해도 합이 똑같아요.'],
          explanation: picked.map(function (p) { return p.left + ' = ' + p.right; }).join(', ') + '이므로 알맞게 이어 줍니다.',
          scoringCriteria: '합이 같은 3쌍의 덧셈식을 모두 바르게 선으로 이었으면 정답',
          parentTip: '익힘 42쪽 6번 원형입니다. 계산하지 않고도 교환 성질로 바로 짝지을 수 있음을 짚어 주세요.'
        };
      }
    },
    {
      id: 'u11_3_p2_l7_draw_slash_sub',
      lessonIds: ['1-1-u3-l7'],
      level: 2,
      family: 'f_l7_sub_blank',
      paperOnly: true,
      patternType: 'repr-switch',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const it = pickCountItem(rng);
        const total = rng.int(6, 9);
        const sub = rng.int(2, total - 2);
        const rem = total - sub;
        return {
          fp: 'u11_3_p2_dss_' + it.kind + '_' + total + '_' + sub,
          lessonId: (ctx && ctx.lessonId) || '1-1-u3-l7',
          paperOnly: true,
          sourceTag: '익힘 원형 · PDF / 긋고 빼기',
          prompt: it.name + ' <b>' + total + '개</b>에서 <b>' + sub + '개</b>를 / 표시로 그어 지우고, 남은 개수를 써 보세요.',
          visual: { type: 'count-objects', kind: it.kind, count: total, crossed: 0, perRow: 5 },
          inputType: 'paper-draw',
          needsAnswerBox: true,
          answerUnit: '개',
          drawGuide: '※ 그림에서 ' + sub + '개에 / 표시를 긋고, 뺄셈식(' + total + ' − ' + sub + ')의 답을 적어 보세요.',
          answer: String(rem),
          answerDisplay: sub + '개에 / 긋기, 남은 수 ' + rem + '개 (' + total + ' − ' + sub + ' = ' + rem + ')',
          hints: ['전체 ' + total + '개 중 ' + sub + '개에 /를 긋고 남은 개수를 세어요.'],
          explanation: total + '개 중 ' + sub + '개를 지우면 ' + total + ' − ' + sub + ' = ' + rem + '개가 남습니다.',
          scoringCriteria: '그림에 ' + sub + '개를 /로 지우고 답란에 ' + rem + '개를 바르게 썼으면 정답',
          parentTip: '직접 연필로 지워 보며 덜어 내기 뺄셈의 뜻을 손으로 익히는 지필 활동입니다.'
        };
      }
    },
    {
      id: 'u11_3_p2_l8_write_zero_story',
      lessonIds: ['1-1-u3-l8'],
      level: 2,
      family: 'f_l8_zero_blank',
      paperOnly: true,
      patternType: 'repr-switch',
      layoutWidth: 'full',
      generate: function (rng, ctx) {
        const a = rng.int(3, 8);
        const isSubSelf = rng.bool();
        const expr = isSubSelf ? (a + ' − ' + a + ' = 0') : (a + ' + 0 = ' + a);
        return {
          fp: 'u11_3_p2_wzs_' + (isSubSelf ? 'S' : 'A') + '_' + a,
          lessonId: (ctx && ctx.lessonId) || '1-1-u3-l8',
          paperOnly: true,
          sourceTag: '교과서 원형 · PDF 0 이야기 쓰기',
          prompt: '식 <b>' + expr + '</b>에 알맞은 생활 속 이야기를 한 문장으로 써 보세요.',
          visual: { type: 'clue-box', title: '0이 있는 식 이야기 만들기', clues: ['주어진 식: <b>' + expr + '</b>'] },
          inputType: 'paper-write',
          writeLines: 2,
          writeLabel: '내가 만든 이야기',
          answer: isSubSelf
            ? ('사과 ' + a + '개를 모두 먹었더니 남은 사과가 0개가 되었습니다.')
            : ('사과 ' + a + '개가 있었는데 더 받지 않아 그대로 ' + a + '개입니다.'),
          answerDisplay: isSubSelf
            ? ('예시: 감 ' + a + '개를 모두 땄더니 나무에 남은 감이 0개가 되었습니다.')
            : ('예시: 콩 ' + a + '개가 있었는데 0개를 더 받아 모두 ' + a + '개입니다.'),
          hints: [isSubSelf ? (a + '개를 모두 없애서 0개가 되는 이야기를 떠올려 보세요.') : (a + '개에 아무것도 더하지 않아 그대로 ' + a + '개인 이야기를 떠올려 보세요.')],
          explanation: isSubSelf ? ('같은 수 ' + a + '개를 모두 덜어 내 0이 되는 상황이면 알맞습니다.') : (a + '개에 0개를 더해 그대로 ' + a + '개인 상황이면 알맞습니다.'),
          scoringCriteria: '식 ' + expr + '의 뜻(모두 덜어 내어 0 / 아무것도 더하지 않아 그대로 ' + a + ')에 맞는 생활 이야기면 정답',
          parentTip: '교과서 80쪽 감 따기·콩 심기 활동처럼 0의 의미를 자기 문장으로 표현하게 해 주세요.'
        };
      }
    },
    {
      id: 'u11_3_p2_l9_color_expr_grid',
      lessonIds: ['1-1-u3-l9'],
      level: 2,
      family: 'f_l9_same_grid',
      paperOnly: true,
      patternType: 'repr-switch',
      layoutWidth: 'half',
      generate: function (rng, ctx) {
        const target = rng.pick([3, 4]);
        const cells = target === 3
          ? ['5 − 2', '9 − 7', '6 − 3', '4 − 1', '8 − 6', '7 − 4']
          : ['7 − 3', '8 − 5', '9 − 5', '6 − 2', '5 − 3', '4 − 0'];
        const ansList = target === 3 ? '5 − 2, 6 − 3, 4 − 1, 7 − 4 (4칸)' : '7 − 3, 9 − 5, 6 − 2, 4 − 0 (4칸)';
        return {
          fp: 'u11_3_p2_ceg_' + target,
          lessonId: (ctx && ctx.lessonId) || '1-1-u3-l9',
          paperOnly: true,
          sourceTag: '익힘 원형 · PDF 차 같은 식 색칠',
          prompt: '격자판에서 <b>차가 ' + target + '인 식</b>이 적힌 칸을 모두 찾아 색칠해 보세요.',
          visual: { type: 'expr-color-grid', mode: 'color-blank', title: '차가 ' + target + '인 칸 색칠하기', cols: 3, cells: cells },
          inputType: 'paper-draw',
          drawGuide: '※ 6개의 식을 모두 계산한 뒤 차가 ' + target + '인 칸만 색칠해 보세요.',
          answer: ansList,
          answerDisplay: ansList,
          hints: ['각 칸의 뺄셈을 차례대로 계산해 답이 ' + target + '인 칸만 색칠해요.'],
          explanation: '차가 ' + target + '인 칸은 ' + ansList + '입니다.',
          scoringCriteria: '차가 ' + target + '인 4칸만 빠짐없이 색칠하고 나머지 2칸은 비워 두었으면 정답',
          parentTip: '익힘 53쪽 2번 원형입니다. 6칸을 모두 계산하며 차가 같은 식을 한눈에 모아 보세요.'
        };
      }
    }
  ]);
})(window);
