/* =========================================================
   js/stages.js · 산 던전 (연산 7 + 단원풀이 3 = 총 10문항 랜덤 혼합) & 타임어택
   ========================================================= */
(function (global) {
  'use strict';
  const WorldApp = (global.WorldApp = global.WorldApp || {});

  const STYLE_META = {
    horiz: { suffix: '가로셈', badge: '가로' },
    vert:  { suffix: '세로셈', badge: '세로' },
    mix:   { suffix: '가로·세로 혼합', badge: '혼합' }
  };

  const G1_RAW = [
    { topicId: 'g1-compose', name: '수 모으기 (10 이하)', supportsVert: true },
    { topicId: 'g1-split', name: '10 만들기·가르기 □찾기', supportsVert: false },
    { topicId: 'g1-add-1d-nc', name: '한 자리 덧셈 (9 이하)', supportsVert: true },
    { topicId: 'g1-sub-1d', name: '한 자리 뺄셈 (9 이하)', supportsVert: true },
    { topicId: 'g1-box-9', name: '9 이하 덧·뺄셈 □찾기', supportsVert: false },
    { topicId: 'g1-three-1d', name: '한 자리 세 수의 계산', supportsVert: false },
    { topicId: 'g1-add-1d-c', name: '받아올림 한 자리 덧셈', supportsVert: true },
    { topicId: 'g1-sub-teen', name: '십몇 − 한 자리 받아내림', supportsVert: true },
    { topicId: 'g1-tens-nc', name: '몇십 ± 몇십', supportsVert: true },
    { topicId: 'g1-2d1d-nc', name: '두 자리 ± 한 자리(무)', supportsVert: true },
    { topicId: 'g1-2d2d-nc', name: '두 자리 ± 두 자리(무)', supportsVert: true },
    { topicId: 'g1-add-2d1d-c', name: '두 자리 + 한 자리(올림)', supportsVert: true },
    { topicId: 'g1-sub-2d1d-b', name: '두 자리 − 한 자리(내림)', supportsVert: true }
  ];

  const G2_RAW = [
    { topicId: 'g2-add-2d1d-nc', name: '두 자리 + 한 자리(무)', supportsVert: true },
    { topicId: 'g2-sub-2d1d-nc', name: '두 자리 − 한 자리(무)', supportsVert: true },
    { topicId: 'g2-add-2d1d-c', name: '두 자리 + 한 자리(올림)', supportsVert: true },
    { topicId: 'g2-sub-2d1d-b', name: '두 자리 − 한 자리(내림)', supportsVert: true },
    { topicId: 'g2-add-2d2d-nc', name: '두 자리 + 두 자리(무)', supportsVert: true },
    { topicId: 'g2-sub-2d2d-nc', name: '두 자리 − 두 자리(무)', supportsVert: true },
    { topicId: 'g2-add-2d2d-c', name: '두 자리 + 두 자리(올림)', supportsVert: true },
    { topicId: 'g2-sub-2d2d-b', name: '두 자리 − 두 자리(내림)', supportsVert: true },
    { topicId: 'g2-three-2d', name: '두 자리 세 수의 계산', supportsVert: false },
    { topicId: 'g2-addsub-box', name: '덧셈·뺄셈 □찾기', supportsVert: false },
    { topicId: 'g2-mul-2', name: '곱셈구구 2단', supportsVert: true },
    { topicId: 'g2-mul-5', name: '곱셈구구 5단', supportsVert: true },
    { topicId: 'g2-mul-3', name: '곱셈구구 3단', supportsVert: true },
    { topicId: 'g2-mul-4', name: '곱셈구구 4단', supportsVert: true },
    { topicId: 'g2-mul-6', name: '곱셈구구 6단', supportsVert: true },
    { topicId: 'g2-mul-7', name: '곱셈구구 7단', supportsVert: true },
    { topicId: 'g2-mul-8', name: '곱셈구구 8단', supportsVert: true },
    { topicId: 'g2-mul-9', name: '곱셈구구 9단', supportsVert: true },
    { topicId: 'g2-mul-01', name: '곱셈구구 0·1단', supportsVert: true },
    { topicId: 'g2-mul-box', name: '곱셈구구 □찾기', supportsVert: false }
  ];

  function expandStages(grade, rawList) {
    const out = [];
    rawList.forEach(function (item) {
      const styles = item.supportsVert ? ['horiz', 'vert', 'mix'] : ['horiz'];
      styles.forEach(function (st) {
        const idx = out.length;
        const sm = STYLE_META[st];
        out.push({
          index: idx,
          stageNo: idx + 1,
          grade: grade,
          topicId: item.topicId,
          styleMode: st,
          name: item.name,
          styleLabel: item.supportsVert ? sm.badge : '가로',
          fullLabel: (idx + 1) + '단계 · ' + item.name + (item.supportsVert ? ' (' + sm.badge + ')' : ''),
          shortLabel: (idx + 1) + '단계 ' + item.name + (item.supportsVert ? '(' + sm.badge + ')' : '')
        });
      });
    });
    return out;
  }

  const STAGES_BY_GRADE = {
    1: expandStages(1, G1_RAW),
    2: expandStages(2, G2_RAW)
  };

  function getStages(grade) {
    return STAGES_BY_GRADE[Number(grade) === 2 ? 2 : 1];
  }

  function getStage(grade, stageIndex) {
    const list = getStages(grade);
    const i = Math.max(0, Math.min(list.length - 1, Math.floor(Number(stageIndex) || 0)));
    return list[i];
  }

  function shuffleArray(arr) {
    const out = arr.slice();
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = out[i];
      out[i] = out[j];
      out[j] = tmp;
    }
    return out;
  }

  function makeFreshSeed(grade, stageNo) {
    let randPart = '';
    try {
      if (global.crypto && global.crypto.getRandomValues) {
        const arr = new Uint32Array(2);
        global.crypto.getRandomValues(arr);
        randPart = arr[0].toString(36) + '-' + arr[1].toString(36);
      }
    } catch (_) {}
    if (!randPart) randPart = Math.random().toString(36).slice(2) + '-' + Math.floor(Math.random() * 999999);
    return 'MW2-G' + grade + '-S' + stageNo + '-' + Date.now().toString(36) + '-' + randPart;
  }

  function buildFallbackCalcQuestion(stage, idx) {
    const isMul = String(stage.topicId || '').indexOf('mul-') !== -1;
    let a = 6 + (idx % 7);
    let b = 3 + ((idx * 2) % 6);
    let op = '+';
    let ans = a + b;
    if (isMul) {
      const danMatch = String(stage.topicId || '').match(/mul-(\d+)/);
      a = danMatch ? Math.min(9, Math.max(2, Number(danMatch[1]) || 2)) : 3;
      b = ((idx % 8) + 2);
      op = '×';
      ans = a * b;
    } else if (String(stage.topicId || '').indexOf('sub') !== -1) {
      op = '−';
      if (a < b) { const t = a; a = b; b = t; }
      if (a === b) a += 2;
      ans = a - b;
    }
    return {
      id: 'fb_calc_' + idx + '_' + Math.random().toString(36).slice(2, 6),
      kind: 'calc',
      cashReward: 5,
      prompt: a + ' ' + op + ' ' + b + ' = ?',
      answer: String(ans),
      speechText: a + ' ' + (op === '×' ? '곱하기' : (op === '−' ? '빼기' : '더하기')) + ' ' + b + '는 얼마일까요?',
      visual: { type: 'inline-blank', html: '<b>' + a + ' ' + op + ' ' + b + ' = <span class="inline-blank"></span></b>' },
      drillTopicId: stage.topicId,
      drillStyle: stage.styleMode,
      fp: 'mw_fb_calc_' + stage.topicId + '_' + idx
    };
  }

  function generateCalcQuestions(grade, stageIndex, count) {
    const stage = getStage(grade, stageIndex);
    const qCount = Math.max(1, Math.min(20, Number(count) || 7));
    const seed = makeFreshSeed(grade, stage.stageNo);

    if (global.MathBank && global.MathBank.drillBank && typeof global.MathBank.drillBank.generate === 'function') {
      try {
        const res = global.MathBank.drillBank.generate({
          grade: grade,
          topicId: stage.topicId,
          styleMode: stage.styleMode,
          count: qCount,
          seed: seed
        });
        if (res && Array.isArray(res.questions) && res.questions.length > 0) {
          const out = res.questions.slice(0, qCount).map(function (q, i) {
            return Object.assign({}, q, {
              kind: 'calc',
              cashReward: 5,
              drillTopicId: q.drillTopicId || stage.topicId,
              drillStyle: q.drillStyle || stage.styleMode,
              fp: q.fp || ('mw_calc_' + stage.topicId + '_' + i)
            });
          });
          while (out.length < qCount) {
            out.push(buildFallbackCalcQuestion(stage, out.length));
          }
          return { stage: stage, questions: out, seed: seed };
        }
      } catch (e) {
        console.warn('[stages.js] drillBank fallback:', e);
      }
    }

    const fallbackList = [];
    for (let i = 0; i < qCount; i++) fallbackList.push(buildFallbackCalcQuestion(stage, i));
    return { stage: stage, questions: fallbackList, seed: seed };
  }

  function buildFallbackUnitQuestions(grade, count) {
    const g = Number(grade) === 2 ? 2 : 1;
    const pool = g === 2
      ? [
          { prompt: '사과가 한 줄에 4개씩 3줄 있어요. 모두 몇 개일까요?', answer: '12', choices: ['10', '12', '14', '16'], exp: '4개씩 3줄이므로 4 × 3 = 12개예요.' },
          { prompt: '25원에서 8원을 썼어요. 남은 돈은 몇 원일까요?', answer: '17', choices: ['15', '17', '18', '19'], exp: '25 − 8 = 17원이 남아요.' },
          { prompt: '시계 긴바늘이 6에 있고 짧은바늘이 3과 4 사이에 있어요. 몇 시 몇 분일까요?', answer: '3시 30분', choices: ['3시 15분', '3시 30분', '4시 30분', '6시 15분'], exp: '짧은바늘이 3을 넘었고 긴바늘이 6(30분)을 가리켜요.' },
          { prompt: '삼각형 꼭짓점은 몇 개일까요?', answer: '3', choices: ['2', '3', '4', '5'], exp: '삼각형은 변 3개, 꼭짓점 3개예요.' }
        ]
      : [
          { prompt: '7을 3과 □로 가를 때 □ 안에 알맞은 수는 무엇일까요?', answer: '4', choices: ['3', '4', '5', '6'], exp: '3 + 4 = 7이므로 □는 4예요.' },
          { prompt: '새가 5마리 앉아 있다가 2마리가 날아갔어요. 몇 마리 남았을까요?', answer: '3', choices: ['2', '3', '4', '7'], exp: '5 − 2 = 3마리가 남아요.' },
          { prompt: '10보다 2 큰 수는 무엇일까요?', answer: '12', choices: ['8', '11', '12', '20'], exp: '10에서 2만큼 더 가면 12예요.' },
          { prompt: '네모난 모양의 변은 몇 개일까요?', answer: '4', choices: ['2', '3', '4', '6'], exp: '사각형은 곧은 선분 4개로 이루어져 있어요.' }
        ];

    return shuffleArray(pool).slice(0, count).map(function (it, i) {
      return {
        id: 'fb_unit_' + g + '_' + i + '_' + Math.random().toString(36).slice(2, 6),
        kind: 'unit',
        cashReward: 10,
        prompt: it.prompt,
        inputType: 'choice',
        options: shuffleArray(it.choices),
        answer: it.answer,
        explanation: it.exp,
        speechText: it.prompt,
        unitId: 'fallback_u' + g,
        lessonId: null,
        templateId: null,
        level: 1,
        misconception: false,
        fp: 'mw_fb_unit_' + g + '_' + i
      };
    });
  }

  function fetchUnitQuestionsForMountain(opts) {
    opts = opts || {};
    const count = Math.max(1, Math.min(10, Number(opts.count) || 3));
    const grade = Number(opts.grade) === 2 ? 2 : 1;
    const childId = opts.childId || 'p1';
    const MB = global.MathBank;

    if (!MB || !MB.interop || typeof MB.interop.requestUnitQuestions !== 'function') {
      return Promise.resolve({
        questions: buildFallbackUnitQuestions(grade, count),
        seed: 'MW-UNIT-FB-' + Date.now()
      });
    }

    return MB.interop.requestUnitQuestions({
      childId: childId,
      grade: grade,
      levels: [1, 2, 3],
      inputTypes: ['choice', 'number'],
      count: count,
      prioritizeWrongRate: 0.4,
      applyParentOverrides: true
    }).then(function (pack) {
      const rawQs = (pack && Array.isArray(pack.questions)) ? pack.questions : [];
      const list = rawQs.slice(0, count).map(function (q, i) {
        const isChoice = q.inputType === 'choice' && Array.isArray(q.choices) && q.choices.length >= 2;
        return {
          id: String(q.id || ('unit_' + i + '_' + Math.random().toString(36).slice(2, 6))),
          kind: 'unit',
          cashReward: 10,
          prompt: q.prompt || '단원 문제를 풀어 보세요.',
          inputType: isChoice ? 'choice' : 'number',
          options: isChoice ? shuffleArray(q.choices) : [],
          visualHTML: q.visualHTML || '',
          visual: q.visual || null,
          hints: Array.isArray(q.hints) ? q.hints : [],
          answer: String(q.answer != null ? q.answer : ''),
          answerDisplay: q.answerDisplay != null ? String(q.answerDisplay) : '',
          explanation: q.explanation || '',
          speechText: q.speechText || String(q.prompt || '').replace(/<[^>]+>/g, ' '),
          unitId: q.unitId || null,
          lessonId: q.lessonId || null,
          templateId: q.templateId || null,
          level: Number(q.effectiveLevel || q.level || 1),
          misconception: !!q.misconception,
          fromWrongNote: !!q.fromWrongNote,
          fp: q.fp || ('mw_unit_' + i)
        };
      });

      while (list.length < count) {
        list.push(buildFallbackUnitQuestions(grade, 1)[0]);
      }

      return {
        questions: list,
        seed: (pack && pack.seed) || ('MW-UNIT-' + Date.now())
      };
    }).catch(function () {
      return {
        questions: buildFallbackUnitQuestions(grade, count),
        seed: 'MW-UNIT-CATCH-' + Date.now()
      };
    });
  }

  function generateDungeonQuestions(grade, stageIndex, count) {
    const qCount = Math.max(1, Math.min(20, Number(count) || 10));
    const gen = generateCalcQuestions(grade, stageIndex, qCount);
    return {
      stage: gen.stage,
      questions: shuffleArray(gen.questions),
      seed: gen.seed
    };
  }

  function generateMixedMountainDungeon(opts) {
    opts = opts || {};
    const grade = Number(opts.grade) === 2 ? 2 : 1;
    const stageIndex = Math.max(0, Math.floor(Number(opts.stageIndex) || 0));
    const calcCount = Math.max(0, Math.min(10, Number(opts.calcCount != null ? opts.calcCount : 7)));
    const unitCount = Math.max(0, Math.min(10, Number(opts.unitCount != null ? opts.unitCount : 3)));
    const childId = opts.childId || 'p1';

    const calcGen = generateCalcQuestions(grade, stageIndex, calcCount);
    return fetchUnitQuestionsForMountain({
      childId: childId,
      grade: grade,
      count: unitCount
    }).then(function (unitGen) {
      const combined = shuffleArray(calcGen.questions.concat(unitGen.questions));
      return {
        stage: calcGen.stage,
        questions: combined,
        calcSeed: calcGen.seed,
        unitSeed: unitGen.seed
      };
    });
  }

  WorldApp.stages = {
    getStages: getStages,
    getStage: getStage,
    generateDungeonQuestions: generateDungeonQuestions,
    generateMixedMountainDungeon: generateMixedMountainDungeon
  };
})(window);
