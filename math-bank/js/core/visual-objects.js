/* =========================================================
   js/core/visual-objects.js · 초등 1~2학년 수학용 사물 에셋 카탈로그
   - 저장소 루트 ./stickers/ (읽기 전용 투명 WebP 70종) 직접 참조
   - 자기 자신의 <script src>에서 stickers/ 절대 경로를 자동 추론하므로
     math-bank/, math-world/, qa-gallery.html 양쪽에서 경로 수정 없이 작동
   - 눈금자 측정(ruler-measure)에는 절대 사용하지 않음 (allowRuler: false)
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});

  let detectedStickersBase = '../stickers/';

  (function detectSelfBase() {
    try {
      if (typeof document === 'undefined') return;
      let cur = document.currentScript;
      if (!cur) {
        const list = document.getElementsByTagName('script');
        for (let i = list.length - 1; i >= 0; i--) {
          const s = list[i].getAttribute('src') || '';
          if (s.indexOf('visual-objects.js') !== -1) {
            cur = list[i];
            break;
          }
        }
      }
      if (cur && cur.src) {
        const scriptUrl = new URL(cur.src, global.location ? global.location.href : 'http://localhost/');
        const path = scriptUrl.pathname;
        const idx = path.indexOf('/math-bank/js/core/visual-objects.js');
        if (idx !== -1) {
          detectedStickersBase = scriptUrl.origin + path.slice(0, idx) + '/stickers/';
        } else {
          detectedStickersBase = new URL('../../../stickers/', scriptUrl).href;
        }
      }
    } catch (_) {}
  })();

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function def(key, ko, unit, cat, subCat, opts) {
    opts = opts || {};
    return {
      file: key + '.webp',
      ko: ko,
      unit: unit,
      cat: cat,
      subCat: subCat,
      legs: opts.legs != null ? opts.legs : null,
      wings: opts.wings != null ? opts.wings : false,
      habitat: opts.habitat || null,
      movePlace: opts.movePlace || null,
      wheels: opts.wheels != null ? opts.wheels : null,
      wearPart: opts.wearPart || null,
      pair: !!opts.pair,
      solidShape: opts.solidShape || null,
      allowRuler: false
    };
  }

  const CATALOG = {
    // 1. 동물 (18)
    fish:     def('fish',     '물고기',   '마리', 'animal', 'water',  { legs: 0, wings: false, habitat: 'water', movePlace: 'water' }),
    snail:    def('snail',    '달팽이',   '마리', 'animal', 'bug',    { legs: 0, wings: false, habitat: 'land',  movePlace: 'land' }),
    bird:     def('bird',     '새',       '마리', 'animal', 'bird',   { legs: 2, wings: true,  habitat: 'air',   movePlace: 'air' }),
    duck:     def('duck',     '오리',     '마리', 'animal', 'bird',   { legs: 2, wings: true,  habitat: 'water', movePlace: 'water' }),
    chicken:  def('chicken',  '닭',       '마리', 'animal', 'bird',   { legs: 2, wings: true,  habitat: 'land',  movePlace: 'land' }),
    cat:      def('cat',      '고양이',   '마리', 'animal', 'mammal', { legs: 4, wings: false, habitat: 'land',  movePlace: 'land' }),
    dog:      def('dog',      '강아지',   '마리', 'animal', 'mammal', { legs: 4, wings: false, habitat: 'land',  movePlace: 'land' }),
    rabbit:   def('rabbit',   '토끼',     '마리', 'animal', 'mammal', { legs: 4, wings: false, habitat: 'land',  movePlace: 'land' }),
    bear:     def('bear',     '곰',       '마리', 'animal', 'mammal', { legs: 4, wings: false, habitat: 'land',  movePlace: 'land' }),
    cow:      def('cow',      '소',       '마리', 'animal', 'mammal', { legs: 4, wings: false, habitat: 'land',  movePlace: 'land' }),
    elephant: def('elephant', '코끼리',   '마리', 'animal', 'mammal', { legs: 4, wings: false, habitat: 'land',  movePlace: 'land' }),
    fox:      def('fox',      '여우',     '마리', 'animal', 'mammal', { legs: 4, wings: false, habitat: 'land',  movePlace: 'land' }),
    frog:     def('frog',     '개구리',   '마리', 'animal', 'amp',    { legs: 4, wings: false, habitat: 'water', movePlace: 'land' }),
    horse:    def('horse',    '말',       '마리', 'animal', 'mammal', { legs: 4, wings: false, habitat: 'land',  movePlace: 'land' }),
    lion:     def('lion',     '사자',     '마리', 'animal', 'mammal', { legs: 4, wings: false, habitat: 'land',  movePlace: 'land' }),
    monkey:   def('monkey',   '원숭이',   '마리', 'animal', 'mammal', { legs: 4, wings: false, habitat: 'land',  movePlace: 'land' }),
    pig:      def('pig',      '돼지',     '마리', 'animal', 'mammal', { legs: 4, wings: false, habitat: 'land',  movePlace: 'land' }),
    bee:      def('bee',      '꿀벌',     '마리', 'animal', 'bug',    { legs: 6, wings: true,  habitat: 'air',   movePlace: 'air' }),

    // 2. 탈것 (10)
    car:      def('car',      '자동차',   '대', 'vehicle', 'road',  { movePlace: 'road',  wheels: 4 }),
    bus:      def('bus',      '버스',     '대', 'vehicle', 'road',  { movePlace: 'road',  wheels: 4 }),
    taxi:     def('taxi',     '택시',     '대', 'vehicle', 'road',  { movePlace: 'road',  wheels: 4 }),
    truck:    def('truck',    '트럭',     '대', 'vehicle', 'road',  { movePlace: 'road',  wheels: 4 }),
    bike:     def('bike',     '자전거',   '대', 'vehicle', 'road',  { movePlace: 'road',  wheels: 2 }),
    train:    def('train',    '기차',     '대', 'vehicle', 'rail',  { movePlace: 'rail',  wheels: 8 }),
    subway:   def('subway',   '지하철',   '대', 'vehicle', 'rail',  { movePlace: 'rail',  wheels: 8 }),
    boat:     def('boat',     '보트',     '척', 'vehicle', 'water', { movePlace: 'water', wheels: 0 }),
    ship:     def('ship',     '배',       '척', 'vehicle', 'water', { movePlace: 'water', wheels: 0 }),
    airplane: def('airplane', '비행기',   '대', 'vehicle', 'air',   { movePlace: 'air',   wheels: 3, wings: true }),

    // 3. 과일·음식·간식 (15)
    apple:      def('apple',      '사과',   '개',   'food', 'fruit',     { solidShape: 'sphere' }),
    banana:     def('banana',     '바나나', '개',   'food', 'fruit',     { solidShape: null }),
    grape:      def('grape',      '포도',   '송이', 'food', 'fruit',     { solidShape: null }),
    orange:     def('orange',     '오렌지', '개',   'food', 'fruit',     { solidShape: 'sphere' }),
    watermelon: def('watermelon', '수박',   '통',   'food', 'fruit',     { solidShape: 'sphere' }),
    tomato:     def('tomato',     '토마토', '개',   'food', 'vegetable', { solidShape: 'sphere' }),
    carrot:     def('carrot',     '당근',   '개',   'food', 'vegetable', { solidShape: null }),
    potato:     def('potato',     '감자',   '개',   'food', 'vegetable', { solidShape: null }),
    bread:      def('bread',      '빵',     '개',   'food', 'meal',      { solidShape: 'box' }),
    cake:       def('cake',       '케이크', '개',   'food', 'snack',     { solidShape: 'cylinder' }),
    candy:      def('candy',      '사탕',   '개',   'food', 'snack',     { solidShape: 'sphere' }),
    cookie:     def('cookie',     '쿠키',   '개',   'food', 'snack',     { solidShape: 'cylinder' }),
    doughnut:   def('doughnut',   '도넛',   '개',   'food', 'snack',     { solidShape: null }),
    egg:        def('egg',        '달걀',   '개',   'food', 'meal',      { solidShape: 'sphere' }),
    milk:       def('milk',       '우유',   '개',   'food', 'drink',     { solidShape: 'box' }),

    // 4. 학용품·생활·장난감 (12)
    book:     def('book',     '책',       '권',   'school', 'stationery', { solidShape: 'box' }),
    notebook: def('notebook', '공책',     '권',   'school', 'stationery', { solidShape: 'box' }),
    pencil:   def('pencil',   '연필',     '자루', 'school', 'stationery', { solidShape: 'cylinder' }),
    crayon:   def('crayon',   '크레파스', '자루', 'school', 'stationery', { solidShape: 'cylinder' }),
    scissors: def('scissors', '가위',     '개',   'school', 'stationery', { solidShape: null }),
    cup:      def('cup',      '컵',       '개',   'living', 'dish',       { solidShape: 'cylinder' }),
    bottle:   def('bottle',   '병',       '개',   'living', 'dish',       { solidShape: 'cylinder' }),
    spoon:    def('spoon',    '숟가락',   '개',   'living', 'dish',       { solidShape: null }),
    umbrella: def('umbrella', '우산',     '개',   'living', 'weather',    { solidShape: null }),
    doll:     def('doll',     '인형',     '개',   'toy',    'figure',     { solidShape: null }),
    robot:    def('robot',    '로봇',     '개',   'toy',    'figure',     { solidShape: 'box' }),
    fan:      def('fan',      '선풍기',   '대',   'living', 'appliance',  { solidShape: null }),

    // 5. 의류·소품 (7)
    shirt: def('shirt', '셔츠',   '벌', 'wear', 'top',    { wearPart: 'top' }),
    coat:  def('coat',  '외투',   '벌', 'wear', 'top',    { wearPart: 'top' }),
    pants: def('pants', '바지',   '벌', 'wear', 'bottom', { wearPart: 'bottom' }),
    skirt: def('skirt', '치마',   '벌', 'wear', 'bottom', { wearPart: 'bottom' }),
    cap:   def('cap',   '모자',   '개', 'wear', 'head',   { wearPart: 'head' }),
    sock:  def('sock',  '양말',   '짝', 'wear', 'foot',   { wearPart: 'foot', pair: true }),
    shoe:  def('shoe',  '신발',   '짝', 'wear', 'foot',   { wearPart: 'foot', pair: true }),

    // 6. 입체 모양·자연물 (8)
    box:        def('box',        '상자',     '개',   'shape',  'box',      { solidShape: 'box' }),
    cube:       def('cube',       '주사위',   '개',   'shape',  'box',      { solidShape: 'box' }),
    drum:       def('drum',       '북',       '개',   'shape',  'cylinder', { solidShape: 'cylinder' }),
    log:        def('log',        '통나무',   '개',   'shape',  'cylinder', { solidShape: 'cylinder' }),
    ball:       def('ball',       '공',       '개',   'shape',  'sphere',   { solidShape: 'sphere' }),
    basketball: def('basketball', '농구공',   '개',   'shape',  'sphere',   { solidShape: 'sphere' }),
    flower:     def('flower',     '꽃',       '송이', 'nature', 'plant',    { solidShape: null }),
    star:       def('star',       '별',       '개',   'nature', 'sky',      { solidShape: null })
  };

  function has(key) {
    return !!key && Object.prototype.hasOwnProperty.call(CATALOG, key);
  }

  function get(key) {
    return has(key) ? CATALOG[key] : null;
  }

  function url(key) {
    if (!has(key)) return '';
    return detectedStickersBase + CATALOG[key].file;
  }

  function filter(criteria) {
    const keys = Object.keys(CATALOG);
    const out = [];
    for (let i = 0; i < keys.length; i++) {
      const k = keys[i];
      const item = CATALOG[k];
      let matched = true;
      if (typeof criteria === 'function') {
        matched = !!criteria(item, k);
      } else if (criteria && typeof criteria === 'object') {
        const ck = Object.keys(criteria);
        for (let j = 0; j < ck.length; j++) {
          const prop = ck[j];
          if (item[prop] !== criteria[prop]) {
            matched = false;
            break;
          }
        }
      }
      if (matched) out.push(Object.assign({ key: k }, item));
    }
    return out;
  }

  function renderHTML(key, opts) {
    opts = opts || {};
    const fallbackHTML = opts.fallbackHTML != null ? String(opts.fallbackHTML) : '';
    if (!has(key)) return fallbackHTML;
    const item = CATALOG[key];
    const size = Math.max(12, Math.min(240, Number(opts.size) || 40));
    const alt = opts.alt != null ? String(opts.alt) : item.ko;
    const extraCls = opts.className ? (' ' + esc(opts.className)) : '';
    const imgUrl = url(key);
    const fbInner = fallbackHTML || esc(alt);

    return (
      '<span class="vo-wrap' + extraCls + '" style="--vo-sz:' + size + 'px;">' +
        '<img class="vo-img" src="' + esc(imgUrl) + '" alt="' + esc(alt) + '" loading="eager" decoding="sync" ' +
          'onerror="this.style.display=\'none\';if(this.nextElementSibling)this.nextElementSibling.style.display=\'inline-flex\';" />' +
        '<span class="vo-fallback" style="display:none;">' + fbInner + '</span>' +
      '</span>'
    );
  }

  MathBank.visualObjects = {
    CATALOG: CATALOG,
    get: get,
    has: has,
    url: url,
    filter: filter,
    renderHTML: renderHTML
  };
})(window);
