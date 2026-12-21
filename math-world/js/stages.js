/* =========================================================
   js/stages.js · 산 던전 (아이별 DB·연동 연산/단원 비율·복수 연산단계 출제) & 타임어택
   - [개선] DB·연동에서 단원이 모두 OFF(allUnitsDisabled)일 때 하드코딩 임시 문제 대체 차단
     -> 연산 설정이 있으면 부족분만큼 연산 문제로 안전 충원, 단원만(0+10) 설정 시 안내 플래그 반환
   - [개선] 통일 문제카드(problem-card / quiz-unified) 호환 필드(choices, answerUnit) 보존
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
    { topicId: 'g1-compose',    name: '수 모으기 (10 이하)', supportsVert: true },
    { topicId: 'g1-split',      name: '10 만들기·가르기 □찾기', supportsVert: false },
    { topicId: 'g1-add-1d-nc',  name: '한 자리 덧셈 (9 이하)', supportsVert: true },
    { topicId: 'g1-sub-1d',     name: '한 자리 뺄셈 (9 이하)', supportsVert: true },
    { topicId: 'g1-box-9',      name: '9 이하 덧·뺄셈 □찾기', supportsVert: false },
    { topicId: 'g1-three-1d',   name: '한 자리 세 수의 계산', supportsVert: false },
    { topicId: 'g1-add-1d-c',   name: '받아올림 한 자리 덧셈', supportsVert: true },
    { topicId: 'g1-sub-teen',   name: '십몇 − 한 자리 받아내림', supportsVert: true },
    { topicId: 'g1-tens-nc',    name: '몇십 ± 몇십', supportsVert: true },
    { topicId: 'g1-2d1d-nc',    name: '두 자리 ± 한 자리(무)', supportsVert: true },
    { topicId: 'g1-2d2d-nc',    name: '두 자리 ± 두 자리(무)', supportsVert: true },
    { topicId: 'g1-add-2d1d-c', name: '두 자리 + 한 자리(올림)', supportsVert: true },
    { topicId: 'g1-sub-2d1d-b', name: '두 자리 − 한 자리(내림)', supportsVert: true }
  ];

  const G2_RAW = [
    { topicId: 'g2-add-2d1d-nc', name: '두 자리 + 한 자리(무)', supportsVert: true },
    { topicId: 'g2-sub-2d1d-nc', name: '두 자리 − 한 자리(무)', supportsVert: true },
    { topicId: 'g2-add-2d1d-c',  name: '두 자리 + 한 자리(올림)', supportsVert: true },
    { topicId: 'g2-sub-2d1d-b',  name: '두 자리 − 한 자리(내림)', supportsVert: true },
    { topicId: 'g2-add-2d2d-nc', name: '두 자리 + 두 자리(무)', supportsVert: true },
    { topicId: 'g2-sub-2d2d-nc', name: '두 자리 − 두 자리(무)', supportsVert: true },
    { topicId: 'g2-add-2d2d-c',  name: '두 자리 + 두 자리(올림)', supportsVert: true },
    { topicId: 'g2-sub-2d2d-b',  name: '두 자리 − 두 자리(내림)', supportsVert: true },
    { topicId: 'g2-three-2d',    name: '두 자리 세 수의 계산', supportsVert: false },
    { topicId: 'g2-addsub-box',  name: '덧셈·뺄셈 □찾기', supportsVert: false },
    { topicId: 'g2-mul-2',       name: '곱셈구구 2단', supportsVert: true },
    { topicId: 'g2-mul-5',       name: '곱셈구구 5단', supportsVert: true },
    { topicId: 'g2-mul-3',       name: '곱셈구구 3단', supportsVert: true },
    { topicId: 'g2-mul-4',       name: '곱셈구구 4단', supportsVert: true },
    { topicId: 'g2-mul-6',       name: '곱셈구구 6단', supportsVert: true },
    { topicId: 'g2-mul-7',       name: '곱셈구구 7단', supportsVert: true },
    { topicId: 'g2-mul-8',       name: '곱셈구구 8단', supportsVert: true },
    { topicId: 'g2-mul-9',       name: '곱셈구구 9단', supportsVert: true },
    { topicId: 'g2-mul-01',      name: '곱셈구구 0·1단', supportsVert: true },
    { topicId: 'g2-mul-box',     name: '곱셈구구 □찾기', supportsVert: false }
  ];

  const G3_RAW = [
    // 3-1 덧셈 · 뺄셈 (7)
    { topicId: 'g3-add-3d-nc',   name: '세 자리 + 세 자리(무)', supportsVert: true },
    { topicId: 'g3-add-3d-c1',   name: '세 자리 + 세 자리(올림1)', supportsVert: true },
    { topicId: 'g3-add-3d-c',    name: '세 자리 + 세 자리(올림2·3)', supportsVert: true },
    { topicId: 'g3-sub-3d-nc',   name: '세 자리 − 세 자리(무)', supportsVert: true },
    { topicId: 'g3-sub-3d-b1',   name: '세 자리 − 세 자리(내림1)', supportsVert: true },
    { topicId: 'g3-sub-3d-b',    name: '세 자리 − 세 자리(내림2)', supportsVert: true },
    { topicId: 'g3-three-3d',    name: '세 자리 세 수의 계산', supportsVert: false },
    // 3-1 나눗셈 · 곱셈 (5)
    { topicId: 'g3-div-basic',   name: '곱셈구구 나눗셈', supportsVert: false },
    { topicId: 'g3-div-box',     name: '나눗셈 □찾기', supportsVert: false },
    { topicId: 'g3-mul-tens',    name: '몇십 × 몇', supportsVert: true },
    { topicId: 'g3-mul-2d1d-nc', name: '두 자리 × 한 자리(무)', supportsVert: true },
    { topicId: 'g3-mul-2d1d-c',  name: '두 자리 × 한 자리(올림)', supportsVert: true },
    // 3-2 곱셈 (4)
    { topicId: 'g3-mul-3d1d-nc', name: '세 자리 × 한 자리(무)', supportsVert: true },
    { topicId: 'g3-mul-3d1d',    name: '세 자리 × 한 자리(올림)', supportsVert: true },
    { topicId: 'g3-mul-2d-tens', name: '몇십×몇십 · 두×몇십', supportsVert: true },
    { topicId: 'g3-mul-2d2d',    name: '두 자리 × 두 자리', supportsVert: true },
    // 3-2 나눗셈 (4)
    { topicId: 'g3-div-2d1d-nc', name: '두 자리 ÷ 한 자리(무)', supportsVert: true },
    { topicId: 'g3-div-2d1d',    name: '두 자리 ÷ 한 자리(내림)', supportsVert: true },
    { topicId: 'g3-div-2d1d-rem',name: '두 자리 ÷ 한 자리(나머지)', supportsVert: true },
    { topicId: 'g3-div-3d1d',    name: '세 자리 ÷ 한 자리', supportsVert: true },
    // 3-2 분수 (2)
    { topicId: 'g3-frac-unit',   name: '자연수의 단위분수', supportsVert: false },
    { topicId: 'g3-frac-cmp',    name: '가분수·대분수 크기비교', supportsVert: false }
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
    2: expandStages(2, G2_RAW),
    3: expandStages(3, G3_RAW)
  };

  function getStages(grade) {
    const g = Math.max(1, Math.min(3, Number(grade) || 1));
    return STAGES_BY_GRADE[g];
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

  function normalizeCalcVisual(visual) {
    if (!visual || typeof visual !== 'object') return visual;
    if (visual.html && typeof visual.html === 'string') {
      return Object.assign({}, visual, {
        html: visual.html.replace(/class="inline-blank[^"]*"/g, 'class="inline-blank"')
      });
    }
    return visual;
  }

  function normalizeCalcQuestion(q, fallbackTopicId, fallbackStyle, fallbackGrade, idx) {
    return Object.assign({}, q, {
      kind: 'calc',
      cashReward: 5,
      grade: Number(q.grade || fallbackGrade || 1),
      visual: normalizeCalcVisual(q.visual),
      drillTopicId: q.drillTopicId || fallbackTopicId || 'calc_unknown',
      drillStyle: q.drillStyle || fallbackStyle || 'mix',
      fp: q.fp || ('mw_calc_' + (q.drillTopicId || fallbackTopicId || 'x') + '_' + idx)
    });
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
      grade: stage.grade || 1,
      cashReward: 5,
      prompt: a + ' ' + op + ' ' + b + ' = ?',
      answer: String(ans),
      speechText: a + ' ' + (op === '×' ? '곱하기' : (op === '−' ? '빼기' : '더하기')) + ' ' + b + '는 얼마일까요?',
      visual: { type: 'formula-card', html: '<b>' + a + ' ' + op + ' ' + b + ' =</b> <span class="inline-blank"></span>' },
      drillTopicId: stage.topicId,
      drillStyle: stage.styleMode,
      fp: 'mw_fb_calc_' + stage.topicId + '_' + idx
    };
  }

  function generateCalcQuestions(grade, stageIndex, count) {
    const stage = getStage(grade, stageIndex);
    const rawCount = count != null ? Math.floor(Number(count)) : 7;
    const qCount = Math.max(0, Math.min(20, Number.isFinite(rawCount) ? rawCount : 7));
    const seed = makeFreshSeed(grade, stage.stageNo);

    if (qCount === 0) {
      return { stage: stage, questions: [], seed: seed };
    }

    const db = global.MathBank && global.MathBank.drillBank;
    if (db && typeof db.buildRound === 'function') {
      try {
        const res = db.buildRound({
          seed: seed,
          topicIds: [stage.topicId],
          styleMode: stage.styleMode,
          count: Math.max(4, qCount)
        });
        if (res && Array.isArray(res.questions) && res.questions.length > 0) {
          const out = res.questions.slice(0, qCount).map(function (q, i) {
            return normalizeCalcQuestion(q, stage.topicId, stage.styleMode, stage.grade, i);
          });
          while (out.length < qCount) {
            out.push(buildFallbackCalcQuestion(stage, out.length));
          }
          return { stage: stage, questions: out, seed: seed };
        }
      } catch (e) {
        console.warn('[stages.js] drillBank.buildRound fallback:', e);
      }
    }

    const fallbackList = [];
    for (let i = 0; i < qCount; i++) fallbackList.push(buildFallbackCalcQuestion(stage, i));
    return { stage: stage, questions: fallbackList, seed: seed };
  }

  function fetchCustomCalcQuestions(opts) {
    opts = opts || {};
    const rawCount = opts.count != null ? Math.floor(Number(opts.count)) : 7;
    const qCount = Math.max(0, Math.min(20, Number.isFinite(rawCount) ? rawCount : 7));
    const grade = Math.max(1, Math.min(3, Number(opts.bankGrade || opts.grade || 1)));
    const stage = getStage(grade, opts.stageIndex || 0);
    const seed = makeFreshSeed(grade, 0);

    if (qCount === 0) {
      return Promise.resolve({ stage: stage, questions: [], seed: seed });
    }

    const MB = global.MathBank;
    if (MB && MB.interop && typeof MB.interop.requestDrillQuestions === 'function') {
      return MB.interop.requestDrillQuestions({
        childId: opts.childId || 'p1',
        grade: grade,
        topicIds: Array.isArray(opts.topicIds) && opts.topicIds.length ? opts.topicIds : undefined,
        styleMode: opts.styleMode || 'mix',
        count: qCount,
        seed: seed,
        applyParentOverrides: true
      }).then(function (pack) {
        const rawQs = (pack && Array.isArray(pack.questions)) ? pack.questions : [];
        const out = rawQs.slice(0, qCount).map(function (q, i) {
          return normalizeCalcQuestion(q, stage.topicId, opts.styleMode || 'mix', q.grade || grade, i);
        });
        while (out.length < qCount) {
          out.push(buildFallbackCalcQuestion(stage, out.length));
        }
        return {
          stage: stage,
          questions: out,
          seed: (pack && pack.seed) || seed
        };
      }).catch(function () {
        return generateCalcQuestions(grade, opts.stageIndex || 0, qCount);
      });
    }

    return Promise.resolve(generateCalcQuestions(grade, opts.stageIndex || 0, qCount));
  }

  function buildFallbackUnitQuestions(grade, count) {
    const g = Number(grade) >= 2 ? 2 : 1;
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

    const out = [];
    for (let i = 0; i < count; i++) {
      const it = pool[i % pool.length];
      const opts = shuffleArray(it.choices);
      out.push({
        id: 'fb_unit_' + g + '_' + i + '_' + Math.random().toString(36).slice(2, 6),
        kind: 'unit',
        isFallbackUnit: true,
        grade: g,
        cashReward: 10,
        prompt: it.prompt,
        inputType: 'choice',
        options: opts,
        choices: opts.slice(),
        answer: it.answer,
        explanation: it.exp,
        speechText: it.prompt,
        unitId: 'fallback_u' + g,
        lessonId: null,
        templateId: null,
        level: 1,
        misconception: false,
        fp: 'mw_fb_unit_' + g + '_' + i
      });
    }
    return shuffleArray(out);
  }

  function fetchUnitQuestionsForMountain(opts) {
    opts = opts || {};
    const rawCount = opts.count != null ? Math.floor(Number(opts.count)) : 3;
    const count = Math.max(0, Math.min(10, Number.isFinite(rawCount) ? rawCount : 3));
    if (count === 0) {
      return Promise.resolve({ questions: [], seed: 'MW-UNIT-NONE-' + Date.now(), allUnitsDisabled: false });
    }

    const grade = Math.max(1, Math.min(3, Number(opts.bankGrade || opts.grade || 1)));
    const childId = opts.childId || 'p1';
    const MB = global.MathBank;

    if (!MB || !MB.interop || typeof MB.interop.requestUnitQuestions !== 'function') {
      return Promise.resolve({
        questions: buildFallbackUnitQuestions(grade, count),
        seed: 'MW-UNIT-FB-' + Date.now(),
        allUnitsDisabled: false
      });
    }

    return MB.interop.requestUnitQuestions({
      childId: childId,
      grade: grade,
      levels: [1, 2, 3],
      inputTypes: ['choice', 'keypad', 'compare', 'number', 'decimal', 'multi-slot', 'fraction', 'chip-pad', 'equation'],
      count: count,
      prioritizeWrongRate: 0.4,
      applyParentOverrides: true
    }).then(function (pack) {
      const rawQs = (pack && Array.isArray(pack.questions)) ? pack.questions : [];
      // 부모가 DB·연동에서 모든 단원을 의도적으로 OFF한 경우 임시 문항으로 덮어쓰지 않음!
      if (!rawQs.length && pack && pack.allUnitsDisabled) {
        return {
          questions: [],
          seed: (pack && pack.seed) || ('MW-UNIT-OFF-' + Date.now()),
          allUnitsDisabled: true
        };
      }

      const list = rawQs.slice(0, count).map(function (q, i) {
        const isChoice = q.inputType === 'choice' && Array.isArray(q.choices) && q.choices.length >= 2;
        const shuffledChoices = isChoice ? shuffleArray(q.choices) : [];
        return {
          id: String(q.id || ('unit_' + i + '_' + Math.random().toString(36).slice(2, 6))),
          kind: 'unit',
          grade: Number(q.grade || grade),
          cashReward: 10,
          prompt: q.prompt || '단원 문제를 풀어 보세요.',
          inputType: isChoice ? 'choice' : (q.inputType || 'number'),
          options: shuffledChoices,
          choices: shuffledChoices.slice(),
          slots: Array.isArray(q.slots) ? q.slots.slice() : undefined,
          fractionFocus: q.fractionFocus || undefined,
          allowEquivalent: q.allowEquivalent === true ? true : undefined,
          chips: Array.isArray(q.chips) ? q.chips.slice() : undefined,
          acceptAnswers: Array.isArray(q.acceptAnswers) ? q.acceptAnswers.slice() : undefined,
          chipSeparator: q.chipSeparator != null ? q.chipSeparator : undefined,
          ops: Array.isArray(q.ops) ? q.ops.slice() : undefined,
          maxLen: q.maxLen != null ? Number(q.maxLen) : undefined,
          visualHTML: q.visualHTML || '',
          visual: q.visual || null,
          hints: Array.isArray(q.hints) ? q.hints : [],
          answer: Array.isArray(q.answer) ? q.answer.slice() : String(q.answer != null ? q.answer : ''),
          answerDisplay: q.answerDisplay != null ? String(q.answerDisplay) : '',
          answerUnit: q.answerUnit || '',
          explanation: q.explanation || '',
          speechText: q.speechText || String(q.prompt || '').replace(/<[^>]+>/g, ' '),
          unitId: q.unitId || null,
          lessonId: q.lessonId || null,
          templateId: q.templateId || null,
          level: Number(q.effectiveLevel || q.level || 1),
          misconception: !!q.misconception,
          patternType: q.patternType || '',
          fromWrongNote: !!q.fromWrongNote,
          fp: q.fp || ('mw_unit_' + i)
        };
      });

      if (!list.length) {
        return {
          questions: [],
          seed: (pack && pack.seed) || ('MW-UNIT-EMPTY-' + Date.now()),
          allUnitsDisabled: true
        };
      }

      return {
        questions: list,
        seed: (pack && pack.seed) || ('MW-UNIT-' + Date.now()),
        allUnitsDisabled: false
      };
    }).catch(function () {
      return {
        questions: buildFallbackUnitQuestions(grade, count),
        seed: 'MW-UNIT-CATCH-' + Date.now(),
        allUnitsDisabled: false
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
    const grade = Number(opts.grade) >= 2 ? 2 : 1;
    const bankGrade = Math.max(1, Math.min(3, Number(opts.bankGrade || grade)));
    const stageIndex = Math.max(0, Math.floor(Number(opts.stageIndex) || 0));
    const childId = String(opts.childId || 'p1');

    const loadCfg = (opts.mountainConfig && typeof opts.mountainConfig === 'object')
      ? Promise.resolve(opts.mountainConfig)
      : ((global.MathBank && global.MathBank.interop && typeof global.MathBank.interop.getMountainConfig === 'function')
        ? global.MathBank.interop.getMountainConfig(childId)
        : Promise.resolve({ calcCount: 7, unitCount: 3, calcSource: 'world_stage', calcTopicIds: [], calcStyle: 'mix' }));

    return loadCfg.then(function (mCfg) {
      let calcCount = opts.calcCount != null ? Math.floor(Number(opts.calcCount)) : Math.floor(Number(mCfg.calcCount != null ? mCfg.calcCount : 7));
      let unitCount = opts.unitCount != null ? Math.floor(Number(opts.unitCount)) : Math.floor(Number(mCfg.unitCount != null ? mCfg.unitCount : 3));
      calcCount = Math.max(0, Math.min(10, Number.isFinite(calcCount) ? calcCount : 7));
      unitCount = Math.max(0, Math.min(10, Number.isFinite(unitCount) ? unitCount : 3));
      if (calcCount === 0 && unitCount === 0) {
        calcCount = 7;
        unitCount = 3;
      }

      const calcSource = opts.calcSource || mCfg.calcSource || 'world_stage';
      const calcTopicIds = Array.isArray(opts.calcTopicIds) ? opts.calcTopicIds : (Array.isArray(mCfg.calcTopicIds) ? mCfg.calcTopicIds : []);
      const calcStyle = opts.calcStyle || mCfg.calcStyle || 'mix';

      function loadCalc(cnt) {
        if (cnt <= 0) return Promise.resolve({ stage: getStage(grade, stageIndex), questions: [], seed: 'MW-CALC-NONE' });
        return (calcSource === 'bank_custom')
          ? fetchCustomCalcQuestions({
            childId: childId,
            grade: grade,
            bankGrade: bankGrade,
            stageIndex: stageIndex,
            topicIds: calcTopicIds,
            styleMode: calcStyle,
            count: cnt
          })
          : Promise.resolve(generateCalcQuestions(grade, stageIndex, cnt));
      }

      const unitPromise = fetchUnitQuestionsForMountain({
        childId: childId,
        grade: grade,
        bankGrade: bankGrade,
        count: unitCount
      });

      return unitPromise.then(function (unitGen) {
        const gotUnits = (unitGen && Array.isArray(unitGen.questions)) ? unitGen.questions : [];
        const allUnitsDisabled = !!(unitCount > 0 && unitGen && unitGen.allUnitsDisabled && gotUnits.length === 0);

        // 단원만(0+10) 설정인데 모든 단원이 OFF면 빈 결과 반환 (app.js에서 명확히 안내)
        if (allUnitsDisabled && calcCount === 0) {
          return {
            stage: getStage(grade, stageIndex),
            questions: [],
            calcCount: 0,
            unitCount: 0,
            calcSource: calcSource,
            calcTopicIds: calcTopicIds.slice(),
            calcStyle: calcStyle,
            allUnitsDisabled: true,
            unitFallbackToCalc: false,
            calcSeed: 'MW-CALC-NONE',
            unitSeed: unitGen.seed
          };
        }

        // 혼합 설정인데 단원이 모두 OFF면 부족분만큼 연산 문제로 안전 충원
        const extraCalc = allUnitsDisabled ? unitCount : Math.max(0, unitCount - gotUnits.length);
        const effCalcCount = Math.min(10, calcCount + extraCalc);

        return loadCalc(effCalcCount).then(function (calcGen) {
          const calcQs = (calcGen && Array.isArray(calcGen.questions)) ? calcGen.questions : [];
          const combined = shuffleArray(calcQs.concat(gotUnits));
          return {
            stage: (calcGen && calcGen.stage) || getStage(grade, stageIndex),
            questions: combined,
            calcCount: calcQs.length,
            unitCount: gotUnits.length,
            calcSource: calcSource,
            calcTopicIds: calcTopicIds.slice(),
            calcStyle: calcStyle,
            allUnitsDisabled: allUnitsDisabled,
            unitFallbackToCalc: allUnitsDisabled && effCalcCount > calcCount,
            calcSeed: calcGen.seed,
            unitSeed: unitGen.seed
          };
        });
      });
    });
  }

  WorldApp.stages = {
    getStages: getStages,
    getStage: getStage,
    generateDungeonQuestions: generateDungeonQuestions,
    generateMixedMountainDungeon: generateMixedMountainDungeon
  };
})(window);
