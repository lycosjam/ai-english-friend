/* =========================================================
   js/core/bank-helpers.js · 초등 1·2학년 변형·오개념 문제은행 공통 헬퍼
   - 중복 어휘/조사/오답 생성 코드를 중앙화해 variants/*.js 토큰 크기 절감
   - 오개념 기반 선다형 생성(buildConceptChoices, buildNumChoices) + 조사 정규화 중복 방지
   - 변형/오개념 메타데이터 표준 등록(makeVariant, registerVariants)
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});

  const NAMES = ['지아', '수찬', '민준', '서연', '하윤', '도윤', '재이', '시우', '연우', '세미', '혜린', '시율'];

  const ITEMS = [
    { kind: 'apple', name: '사과', unit: '개', cat: 'fruit' },
    { kind: 'strawberry', name: '딸기', unit: '개', cat: 'fruit' },
    { kind: 'carrot', name: '당근', unit: '개', cat: 'food' },
    { kind: 'cookie', name: '쿠키', unit: '개', cat: 'snack' },
    { kind: 'candy', name: '사탕', unit: '개', cat: 'snack' },
    { kind: 'star', name: '별 스티커', unit: '장', cat: 'sticker' },
    { kind: 'heart', name: '하트 스티커', unit: '장', cat: 'sticker' },
    { kind: 'ball', name: '구슬', unit: '개', cat: 'toy' },
    { kind: 'block', name: '블록', unit: '개', cat: 'toy' },
    { kind: 'balloon', name: '풍선', unit: '개', cat: 'toy' },
    { kind: 'crayon', name: '크레파스', unit: '자루', cat: 'school' },
    { kind: 'pencil', name: '연필', unit: '자루', cat: 'school' },
    { kind: 'duck', name: '오리', unit: '마리', cat: 'animal' },
    { kind: 'bird', name: '새', unit: '마리', cat: 'animal' },
    { kind: 'rabbit', name: '토끼', unit: '마리', cat: 'animal' },
    { kind: 'flower', name: '꽃', unit: '송이', cat: 'nature' }
  ];

  const SHOP_ITEMS = [
    { name: '지우개', unit: '개', price100: 300, price1000: 1000 },
    { name: '연필', unit: '자루', price100: 500, price1000: 1000 },
    { name: '공책', unit: '권', price100: 800, price1000: 2000 },
    { name: '색연필', unit: '통', price100: 900, price1000: 3000 },
    { name: '필통', unit: '개', price100: 1200, price1000: 4000 },
    { name: '풀', unit: '개', price100: 600, price1000: 1000 },
    { name: '스케치북', unit: '권', price100: 1000, price1000: 2000 }
  ];

  const VARIANT_LABELS = {
    1: { key: 'basic-var', tag: '기본 변형', short: '기본변형' },
    2: { key: 'type-var', tag: '유형 변형', short: '유형변형' },
    3: { key: 'apply-var', tag: '응용 변형', short: '응용변형' },
    4: { key: 'adv-var', tag: '심화 변형', short: '★심화변형' }
  };

  function josa(word, pair) {
    if (MathBank.ko && typeof MathBank.ko.j === 'function') return MathBank.ko.j(word, pair);
    return String(pair || '').split('/')[0];
  }

  const PERSON_NAME_SET = {};
  NAMES.concat(['지호', '슬기']).forEach(function (nm) { PERSON_NAME_SET[nm] = true; });

  function withJosa(word, pair) {
    const w = String(word);
    if (PERSON_NAME_SET[w]) {
      if (pair === '이/가' || pair === '가/이') return w + josa(w, '이가/가');
      if (pair === '은/는' || pair === '는/은') return w + (josa(w, '은/는') === '은' ? '이는' : '는');
    }
    return w + josa(word, pair);
  }

  function pickName(rng) {
    return rng.pick(NAMES);
  }

  function pickNames(rng, count) {
    return rng.shuffle(NAMES).slice(0, Math.max(1, count || 2));
  }

  function pickItem(rng, category) {
    const pool = category ? ITEMS.filter(function (it) { return it.cat === category; }) : ITEMS;
    return rng.pick(pool.length ? pool : ITEMS);
  }

  function pickShopItems(rng, count) {
    return rng.shuffle(SHOP_ITEMS).slice(0, Math.max(1, count || 3));
  }

  function distinctInts(rng, count, min, max) {
    const pool = [];
    for (let i = min; i <= max; i++) pool.push(i);
    return rng.shuffle(pool).slice(0, Math.max(1, count));
  }

  function choiceDedupKey(s) {
    return String(s == null ? '' : s)
      .replace(/([0-9가-힣])[과와]\s/g, '$1& ')
      .replace(/\s+/g, '')
      .trim();
  }

  /* 정답 + 대표 오개념(misconceptions)을 최우선으로 배치한 4지선다 */
  function buildConceptChoices(rng, correct, misconceptions, fallbacks) {
    const out = [String(correct)];
    const seen = [choiceDedupKey(correct)];
    function pushList(list) {
      (list || []).forEach(function (item) {
        const s = String(item == null ? '' : item).trim();
        const k = choiceDedupKey(s);
        if (s && seen.indexOf(k) === -1 && out.length < 4) {
          seen.push(k);
          out.push(s);
        }
      });
    }
    pushList(misconceptions);
    pushList(fallbacks);
    return rng.shuffle(out);
  }

  /* 숫자형 4지선다: 대표 오개념 숫자를 먼저 넣고 부족분만 근접 난수로 보충 */
  function buildNumChoices(rng, correctNum, misconceptionNums, opts) {
    opts = opts || {};
    const minVal = opts.min != null ? opts.min : 0;
    const maxVal = opts.max != null ? opts.max : 9999;
    const unit = opts.unit ? String(opts.unit) : '';
    const ansNum = Number(correctNum);
    const nums = [ansNum];

    (misconceptionNums || []).forEach(function (n) {
      const v = Number(n);
      if (Number.isFinite(v) && v >= minVal && v <= maxVal && nums.indexOf(v) === -1 && nums.length < 4) {
        nums.push(v);
      }
    });

    const deltas = opts.deltas || [-10, -2, -1, 1, 2, 10, -5, 5, 3, -3];
    let guard = 0;
    while (nums.length < 4 && guard < 40) {
      const cand = ansNum + deltas[guard % deltas.length] + (guard >= deltas.length ? (guard - deltas.length + 1) : 0);
      if (cand >= minVal && cand <= maxVal && nums.indexOf(cand) === -1) {
        nums.push(cand);
      }
      guard++;
    }

    return rng.shuffle(nums.map(function (n) { return unit ? (n + unit) : String(n); }));
  }

  /* 변형/오개념 템플릿 표준 래퍼 (engine.js 필터와 1:1 연동) */
  function makeVariant(cfg) {
    const lvl = Number(cfg.level || 1);
    const meta = VARIANT_LABELS[lvl] || VARIANT_LABELS[1];
    const isMisc = !!cfg.misconception;
    const baseGen = cfg.generate;

    return Object.assign({}, cfg, {
      level: lvl,
      variant: true,
      variantCategory: cfg.variantCategory || meta.key,
      misconception: isMisc,
      misconceptionCode: cfg.misconceptionCode || '',
      patternType: cfg.patternType || (isMisc ? 'error-diag' : 'variant'),
      sourceTag: cfg.sourceTag || (isMisc ? ('오개념 · ' + meta.short) : meta.tag),
      generate: function (rng, ctx) {
        const q = baseGen(rng, ctx);
        if (!q) return null;
        q.variant = true;
        q.misconception = q.misconception != null ? !!q.misconception : isMisc;
        q.misconceptionCode = q.misconceptionCode || cfg.misconceptionCode || '';
        q.patternType = q.patternType || cfg.patternType || '';
        q.sourceTag = q.sourceTag || cfg.sourceTag || (q.misconception ? ('오개념 · ' + meta.short) : meta.tag);
        return q;
      }
    });
  }

  function registerVariants(unitId, list) {
    if (!MathBank.engine || typeof MathBank.engine.registerTemplates !== 'function') return;
    const wrapped = (list || []).map(makeVariant);
    MathBank.engine.registerTemplates(unitId, wrapped);
  }

  MathBank.helpers = {
    NAMES: NAMES,
    ITEMS: ITEMS,
    SHOP_ITEMS: SHOP_ITEMS,
    VARIANT_LABELS: VARIANT_LABELS,
    josa: josa,
    withJosa: withJosa,
    pickName: pickName,
    pickNames: pickNames,
    pickItem: pickItem,
    pickShopItems: pickShopItems,
    distinctInts: distinctInts,
    buildConceptChoices: buildConceptChoices,
    buildNumChoices: buildNumChoices,
    makeVariant: makeVariant,
    registerVariants: registerVariants
  };
})(window);
