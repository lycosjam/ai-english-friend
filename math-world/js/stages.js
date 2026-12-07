/* =========================================================
   js/stages.js · 초등 1학년(33단계) · 2학년(54단계) 세분화 순수 연산 단계표
   - 기존 math-bank-1/js/drill-bank.js 의 1학년 13종 · 2학년 20종을
     가로셈 → 세로셈 → 가로+세로 혼합으로 세분화
   - 2학년은 덧셈·뺄셈 10종 완료 후 곱셈구구(2→5→3→4→6→7→8→9→0·1단→□찾기) 순서
   - 던전 입장 시마다 crypto 난수 기반 고유 시드로 매번 새로운 문제 15개 출제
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
    { topicId: 'g1-compose',    name: '수 모으기 (10 이하)',     supportsVert: true },
    { topicId: 'g1-split',      name: '10 만들기·가르기 □찾기',  supportsVert: false },
    { topicId: 'g1-add-1d-nc',  name: '한 자리 덧셈 (9 이하)',   supportsVert: true },
    { topicId: 'g1-sub-1d',     name: '한 자리 뺄셈 (9 이하)',   supportsVert: true },
    { topicId: 'g1-box-9',      name: '9 이하 덧·뺄셈 □찾기',    supportsVert: false },
    { topicId: 'g1-three-1d',   name: '한 자리 세 수의 계산',    supportsVert: false },
    { topicId: 'g1-add-1d-c',   name: '받아올림 한 자리 덧셈',   supportsVert: true },
    { topicId: 'g1-sub-teen',   name: '십몇 − 한 자리 받아내림', supportsVert: true },
    { topicId: 'g1-tens-nc',    name: '몇십 ± 몇십',             supportsVert: true },
    { topicId: 'g1-2d1d-nc',    name: '두 자리 ± 한 자리(무)',   supportsVert: true },
    { topicId: 'g1-2d2d-nc',    name: '두 자리 ± 두 자리(무)',   supportsVert: true },
    { topicId: 'g1-add-2d1d-c', name: '두 자리 + 한 자리(올림)', supportsVert: true },
    { topicId: 'g1-sub-2d1d-b', name: '두 자리 − 한 자리(내림)', supportsVert: true }
  ];

  const G2_RAW = [
    // Part A: 덧셈·뺄셈 먼저 완료
    { topicId: 'g2-add-2d1d-nc', name: '두 자리 + 한 자리(무)',   supportsVert: true },
    { topicId: 'g2-sub-2d1d-nc', name: '두 자리 − 한 자리(무)',   supportsVert: true },
    { topicId: 'g2-add-2d1d-c',  name: '두 자리 + 한 자리(올림)', supportsVert: true },
    { topicId: 'g2-sub-2d1d-b',  name: '두 자리 − 한 자리(내림)', supportsVert: true },
    { topicId: 'g2-add-2d2d-nc', name: '두 자리 + 두 자리(무)',   supportsVert: true },
    { topicId: 'g2-sub-2d2d-nc', name: '두 자리 − 두 자리(무)',   supportsVert: true },
    { topicId: 'g2-add-2d2d-c',  name: '두 자리 + 두 자리(올림)', supportsVert: true },
    { topicId: 'g2-sub-2d2d-b',  name: '두 자리 − 두 자리(내림)', supportsVert: true },
    { topicId: 'g2-three-2d',    name: '두 자리 세 수의 계산',    supportsVert: false },
    { topicId: 'g2-addsub-box',  name: '덧셈·뺄셈 □찾기',         supportsVert: false },
    // Part B: 곱셈구구
    { topicId: 'g2-mul-2',       name: '곱셈구구 2단',            supportsVert: true },
    { topicId: 'g2-mul-5',       name: '곱셈구구 5단',            supportsVert: true },
    { topicId: 'g2-mul-3',       name: '곱셈구구 3단',            supportsVert: true },
    { topicId: 'g2-mul-4',       name: '곱셈구구 4단',            supportsVert: true },
    { topicId: 'g2-mul-6',       name: '곱셈구구 6단',            supportsVert: true },
    { topicId: 'g2-mul-7',       name: '곱셈구구 7단',            supportsVert: true },
    { topicId: 'g2-mul-8',       name: '곱셈구구 8단',            supportsVert: true },
    { topicId: 'g2-mul-9',       name: '곱셈구구 9단',            supportsVert: true },
    { topicId: 'g2-mul-01',      name: '곱셈구구 0·1단',          supportsVert: true },
    { topicId: 'g2-mul-box',     name: '곱셈구구 □찾기',          supportsVert: false }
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

  function generateDungeonQuestions(grade, stageIndex, count) {
    const stage = getStage(grade, stageIndex);
    const wantCount = Math.max(1, Math.min(20, Number(count) || 15));
    const qCount = Math.max(4, wantCount);

    if (global.MathBank && global.MathBank.drillBank && global.MathBank.drillBank.buildRound) {
      const seed = makeFreshSeed(stage.grade, stage.stageNo);
      const round = global.MathBank.drillBank.buildRound({
        seed: seed,
        topicIds: [stage.topicId],
        count: qCount,
        styleMode: stage.styleMode
      });
      if (round && Array.isArray(round.questions) && round.questions.length) {
        return {
          seed: seed,
          stage: stage,
          questions: round.questions.slice(0, wantCount).map(function (q, idx) {
            return {
              num: idx + 1,
              fp: q.fp || ('q_' + idx),
              prompt: q.prompt || '계산해 보세요.',
              speechText: q.speechText || '',
              visual: q.visual || null,
              answer: String(q.answer),
              hints: [] // 연산 문제 힌트 없음
            };
          })
        };
      }
    }

    const fallbackQs = [];
    for (let i = 0; i < wantCount; i++) {
      const a = Math.floor(Math.random() * 8) + 1;
      const b = Math.floor(Math.random() * (9 - a)) + 1;
      fallbackQs.push({
        num: i + 1,
        fp: 'fb_' + i + '_' + a + '_' + b,
        prompt: '계산해 보세요.',
        speechText: a + ' 더하기 ' + b + '는 얼마인가요?',
        visual: { type: 'formula-card', html: '<b>' + a + ' + ' + b + ' =</b> <span class="inline-blank"></span>' },
        answer: String(a + b),
        hints: []
      });
    }
    return { seed: makeFreshSeed(stage.grade, stage.stageNo), stage: stage, questions: fallbackQs };
  }

  WorldApp.stages = {
    getStages: getStages,
    getStage: getStage,
    generateDungeonQuestions: generateDungeonQuestions
  };
})(window);
