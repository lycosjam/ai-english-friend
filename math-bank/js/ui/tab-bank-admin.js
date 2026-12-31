/* =========================================================
   js/ui/tab-bank-admin.js · 5탭 '수학월드': 아이별 산 던전(연산+단원) 출제 설정 · 문항 검수
   - [개편] 상단 2분할 탭([산 던전 연산 | 단원·난이도]) + 빠른 비율 프리셋(연산만/7+3/5+5/단원만)
   - [개편] 단원·차시 1줄 아코디언 + 상단 선택 요약·원터치 취소 바 (출제 탭과 동일 UX)
   - [개편] 기존 5단계 칩 → 항상 보이는 4줄 슬림 난이도별(Lv.1~4) 보유 수 + 직접 스테퍼로 단순화
            (Lv.1~4 합계 = 단원 문항 수, 연산 문항 수 = 10 − 단원 합계 자동 연동)
   - [유지] 개별 문항 검수(QA)는 상단 '🔍 검수' 토글 ON 시에만 노출
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  const UI = (MathBank.ui = MathBank.ui || {});

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  const RATIO_PRESETS = [
    { id: 'calc_only', label: '🧮 연산만 (10+0)', calc: 10, unit: 0 },
    { id: 'mix_73', label: '⚡ 연산+단원 (7+3)', calc: 7, unit: 3 },
    { id: 'mix_55', label: '⚡ 반반 (5+5)', calc: 5, unit: 5 },
    { id: 'unit_only', label: '📘 단원만 (0+10)', calc: 0, unit: 10 }
  ];

  const STYLE_OPTIONS = [
    { id: 'mix', label: '가로·세로 혼합' },
    { id: 'horiz', label: '가로셈만' },
    { id: 'vert', label: '세로셈만' }
  ];

  const LEVELS_FALLBACK = [
    { id: 1, name: '기본', color: '#10B981' },
    { id: 2, name: '유형', color: '#3B82F6' },
    { id: 3, name: '응용', color: '#F59E0B' },
    { id: 4, name: '심화', color: '#EC4899' }
  ];

  let viewByChild = null;
  let renderSeq = 0;
  let pendingScrollY = null;

  function captureScrollLock() {
    const y = global.scrollY || (document.documentElement && document.documentElement.scrollTop) || 0;
    pendingScrollY = y;
    try {
      const h = Math.max(
        document.body ? document.body.scrollHeight : 0,
        document.documentElement ? document.documentElement.scrollHeight : 0
      );
      if (h > 0 && document.body) {
        document.body.style.minHeight = h + 'px';
      }
    } catch (_) {}
  }

  function restoreScrollLock() {
    const y = pendingScrollY;
    pendingScrollY = null;
    try {
      if (document.body) document.body.style.minHeight = '';
    } catch (_) {}
    if (y != null && y > 0 && global.scrollTo) {
      global.scrollTo(0, y);
      if (typeof global.requestAnimationFrame === 'function') {
        global.requestAnimationFrame(function () { global.scrollTo(0, y); });
      }
    }
  }

  function ensureViewStore() {
    if (!viewByChild) {
      const saved = (MathBank.state && MathBank.state.loadUIState)
        ? MathBank.state.loadUIState('adminStateByChild', null)
        : null;
      viewByChild = (saved && typeof saved === 'object') ? saved : {};
    }
    return viewByChild;
  }

  function persistViewStore() {
    if (viewByChild && MathBank.state && MathBank.state.saveUIState) {
      MathBank.state.saveUIState('adminStateByChild', viewByChild);
    }
  }

  function getChildViewState(child) {
    const store = ensureViewStore();
    const cid = String((child && child.id) || 'p1');
    const cGrade = Math.max(1, Math.min(3, Number((child && child.grade) || 1)));
    if (!store[cid] || typeof store[cid] !== 'object') {
      store[cid] = {
        subTab: 'calc',
        unitGrade: cGrade,
        calcGrade: cGrade,
        calcCat: '',
        calcSelOpen: false,
        unitSelOpen: true,
        qaMode: false,
        lastChildGrade: cGrade,
        semester: 'all',
        openUnitId: '',
        showQaForUnit: ''
      };
    }
    const v = store[cid];
    if (v.lastChildGrade !== cGrade) {
      v.unitGrade = cGrade;
      v.calcGrade = cGrade;
      v.calcCat = '';
      v.lastChildGrade = cGrade;
      v.semester = 'all';
      v.openUnitId = '';
      v.showQaForUnit = '';
      persistViewStore();
    }
    if (v.subTab !== 'calc' && v.subTab !== 'unit') v.subTab = 'calc';
    if (v.unitSelOpen == null) v.unitSelOpen = true;
    v.unitGrade = cGrade;
    if (!v.calcGrade) v.calcGrade = cGrade;
    if (!v.semester || (v.semester !== 'all' && v.semester.indexOf(cGrade + '-') !== 0)) {
      v.semester = 'all';
    }
    return v;
  }

  function sumLevels(lc) {
    if (!lc) return 0;
    return Number(lc[1] || 0) + Number(lc[2] || 0) + Number(lc[3] || 0) + Number(lc[4] || 0);
  }

  function allocateForCount(mode, total) {
    const t = Math.max(0, Math.min(10, Math.floor(Number(total) || 0)));
    if (t <= 0) return { 1: 0, 2: 0, 3: 0, 4: 0 };
    if (MathBank.curriculum && typeof MathBank.curriculum.allocateStageLevelCounts === 'function') {
      return MathBank.curriculum.allocateStageLevelCounts(mode || 'review', t);
    }
    const c1 = Math.max(0, Math.floor(t * 0.3));
    const c3 = t >= 4 ? Math.floor(t * 0.25) : 0;
    const c2 = Math.max(0, t - c1 - c3);
    return { 1: c1, 2: c2, 3: c3, 4: 0 };
  }

  function rescaleMountainLevels(curLc, nextTotal, fallbackMode) {
    const t = Math.max(0, Math.min(10, Math.floor(Number(nextTotal) || 0)));
    if (t <= 0) return { 1: 0, 2: 0, 3: 0, 4: 0 };
    const curSum = sumLevels(curLc);
    if (curSum <= 0) return allocateForCount(fallbackMode || 'review', t);
    if (curSum === t) {
      return { 1: Number(curLc[1] || 0), 2: Number(curLc[2] || 0), 3: Number(curLc[3] || 0), 4: Number(curLc[4] || 0) };
    }
    const activeLvs = [1, 2, 3, 4].filter(function (lv) { return Number(curLc[lv] || 0) > 0; });
    const out = { 1: 0, 2: 0, 3: 0, 4: 0 };
    let assigned = 0;
    const rems = [];
    activeLvs.forEach(function (lv) {
      const exact = (Number(curLc[lv] || 0) / curSum) * t;
      const fl = Math.floor(exact);
      out[lv] = fl;
      assigned += fl;
      rems.push({ lv: lv, rem: exact - fl, base: Number(curLc[lv] || 0) });
    });
    rems.sort(function (a, b) {
      if (b.rem !== a.rem) return b.rem - a.rem;
      return b.base - a.base;
    });
    let idx = 0;
    while (assigned < t && rems.length) {
      out[rems[idx % rems.length].lv] += 1;
      assigned++;
      idx++;
    }
    return out;
  }

  function resolveEffectiveLevelCounts(mCfg, gameCfg) {
    const uCount = Math.max(0, Math.min(10, Number((mCfg && mCfg.unitCount) || 0)));
    if (mCfg && mCfg.unitLevelCounts && typeof mCfg.unitLevelCounts === 'object') {
      const lc = {
        1: Math.max(0, Math.min(10, Number(mCfg.unitLevelCounts[1] || 0))),
        2: Math.max(0, Math.min(10, Number(mCfg.unitLevelCounts[2] || 0))),
        3: Math.max(0, Math.min(10, Number(mCfg.unitLevelCounts[3] || 0))),
        4: Math.max(0, Math.min(10, Number(mCfg.unitLevelCounts[4] || 0)))
      };
      if (sumLevels(lc) === uCount) return lc;
      return rescaleMountainLevels(lc, uCount, gameCfg && gameCfg.stageMode);
    }
    return allocateForCount(gameCfg && gameCfg.stageMode, uCount);
  }

  function formatByLevelMiniText(byLevel, total) {
    const tags = { 1: '기', 2: '유', 3: '응', 4: '심' };
    const parts = [];
    [1, 2, 3, 4].forEach(function (lv) {
      const c = Number((byLevel && byLevel[lv]) || 0);
      if (c > 0) parts.push(tags[lv] + c);
    });
    const tot = Number(total || 0);
    if (tot === 0) return '0종';
    return tot + '종' + (parts.length ? (' · ' + parts.join(' ')) : '');
  }

  function validateTemplateSample(tplId) {
    const tpl = MathBank.engine && MathBank.engine.getTemplateById ? MathBank.engine.getTemplateById(tplId) : null;
    if (!tpl) return { ok: false, issues: ['템플릿을 찾을 수 없음'], sample: null };
    try {
      const rng = MathBank.prng.create('QA-' + tplId + '-' + Math.floor(Math.random() * 99999));
      const q = MathBank.engine.instantiateTemplate(tpl, rng, {}, 8, {});
      if (!q) return { ok: false, issues: ['문항 생성 결과 없음'], sample: null };
      const issues = [];
      if (!q.prompt || !String(q.prompt).trim()) issues.push('문제 지문 누락');
      if (q.answer == null || String(q.answer).trim() === '') issues.push('정답 누락');
      if (q.inputType === 'choice') {
        if (!Array.isArray(q.choices) || q.choices.length < 2) issues.push('보기 부족');
      }
      return { ok: issues.length === 0, issues: issues, sample: q };
    } catch (e) {
      return { ok: false, issues: ['생성 오류: ' + (e && e.message ? e.message : 'unknown')], sample: null };
    }
  }

  function openTemplatePreviewModal(tplMeta) {
    const root = document.getElementById('modal-root');
    if (!root) return;

    let closed = false;
    function close(fromPopState) {
      if (closed) return;
      closed = true;
      root.innerHTML = '';
      if (UI.history && UI.history.unregisterModal) UI.history.unregisterModal('admin_preview', !!fromPopState);
    }
    if (UI.history && UI.history.registerModal) UI.history.registerModal('admin_preview', close);

    function draw() {
      const check = validateTemplateSample(tplMeta.id);
      const q = check.sample;
      const visualHTML = (q && q.visual && MathBank.visuals && MathBank.visuals.render)
        ? MathBank.visuals.render(q.visual)
        : '';

      const choicesHTML = (q && q.inputType === 'choice' && Array.isArray(q.choices))
        ? '<div class="ad-choice-grid">' +
            q.choices.map(function (c) {
              const isAns = String(c) === String(q.answer) || String(c) === String(q.answerDisplay || '');
              return '<div class="ad-choice-pill' + (isAns ? ' is-answer' : '') + '">' + esc(c) + (isAns ? ' ✓' : '') + '</div>';
            }).join('') +
          '</div>'
        : '';

      root.innerHTML =
        '<div class="mb-modal-backdrop" id="ad-pv-backdrop">' +
          '<div class="mb-modal-sheet" role="dialog" aria-modal="true" aria-label="문항 검수 미리보기">' +
            '<div class="mb-modal-head">' +
              '<h2>🔍 문항 검수 미리보기</h2>' +
              '<button type="button" class="mb-icon-btn" id="ad-pv-close" aria-label="닫기">✕</button>' +
            '</div>' +
            '<div class="mb-modal-body">' +
              '<div class="ad-tpl-tags">' +
                '<span class="ad-tag">Lv.' + tplMeta.baseLevel + '</span>' +
                (tplMeta.variant ? '<span class="ad-tag is-var">변형</span>' : '') +
                (tplMeta.misconception ? '<span class="ad-tag is-misc">오개념</span>' : '') +
                (check.ok
                  ? '<span class="ad-tag" style="background:var(--ok-bg);color:var(--ok-ink);">✓ 정상</span>'
                  : ('<span class="ad-tag is-warn">⚠ ' + esc(check.issues.join(', ')) + '</span>')) +
              '</div>' +
              (q
                ? '<div class="ad-preview-card">' +
                    '<div class="ad-preview-prompt">' + q.prompt + '</div>' +
                    (visualHTML ? '<div class="ad-preview-visual">' + visualHTML + '</div>' : '') +
                    choicesHTML +
                    '<div style="font-size:13px;color:var(--ink-700);padding-top:6px;border-top:1px solid var(--border-subtle);">' +
                      '<div><b>정답:</b> ' + esc(q.answerDisplay || q.answer) + '</div>' +
                      (q.explanation ? '<div style="margin-top:4px;color:var(--ink-500);"><b>해설:</b> ' + q.explanation + '</div>' : '') +
                    '</div>' +
                  '</div>'
                : '<div class="mb-empty-box">문항 미리보기를 생성하지 못했습니다.</div>') +
              '<div class="set-btn-row">' +
                '<button type="button" class="mb-btn-soft" id="ad-pv-reroll">🎲 새 숫자로 검수</button>' +
                '<button type="button" class="mb-btn-primary" id="ad-pv-ok">확인</button>' +
              '</div>' +
            '</div>' +
          '</div>' +
        '</div>';

      document.getElementById('ad-pv-close').addEventListener('click', function () { close(false); });
      document.getElementById('ad-pv-ok').addEventListener('click', function () { close(false); });
      document.getElementById('ad-pv-backdrop').addEventListener('click', function (e) {
        if (e.target.id === 'ad-pv-backdrop') close(false);
      });
      document.getElementById('ad-pv-reroll').addEventListener('click', draw);
    }

    draw();
  }

  function renderRatioSummaryCard(child, mCfg, effLevels) {
    const cN = Number(mCfg.calcCount || 0);
    const uN = Number(mCfg.unitCount || 0);
    const lvlShort = (MathBank.curriculum && typeof MathBank.curriculum.formatLevelCountsShort === 'function' && uN > 0)
      ? MathBank.curriculum.formatLevelCountsShort(effLevels)
      : '';
    const ratioBadge = cN > 0 && uN > 0
      ? ('연산 ' + cN + ' + 단원 ' + uN + (lvlShort ? (' (' + lvlShort + ')') : ''))
      : (cN > 0 ? ('연산만 ' + cN + '문') : ('단원만 ' + uN + '문' + (lvlShort ? (' (' + lvlShort + ')') : '')));

    return (
      '<div class="mb-card">' +
        '<div class="mb-card-head" style="margin-bottom:8px;">' +
          '<h2 class="mb-card-title">⛰️ ' + esc(child.avatar || '🙂') + ' ' + esc(child.name) + ' · 산 던전 (10문항)</h2>' +
          '<span class="mb-card-sub tnum">' + esc(ratioBadge) + '</span>' +
        '</div>' +
        '<div class="sb-chip-wrap">' +
          RATIO_PRESETS.map(function (rp) {
            const on = cN === rp.calc && uN === rp.unit;
            return '<button type="button" class="mb-chip' + (on ? ' is-selected' : '') + '" data-mtn-preset="' + rp.calc + ':' + rp.unit + '" style="min-height:34px;padding:0 10px;font-size:12px;">' + rp.label + '</button>';
          }).join('') +
        '</div>' +
      '</div>'
    );
  }

  function renderMountainCalcCard(child, mCfg, vState) {
    const selectedIds = Array.isArray(mCfg.calcTopicIds) ? mCfg.calcTopicIds : [];
    const selectedMap = {};
    selectedIds.forEach(function (id) { selectedMap[id] = true; });

    const countByGrade = { 1: 0, 2: 0, 3: 0 };
    const selectedTopicObjs = [];
    if (MathBank.drillBank && MathBank.drillBank.getTopic) {
      selectedIds.forEach(function (id) {
        const t = MathBank.drillBank.getTopic(id);
        if (t && t.id === id) {
          selectedTopicObjs.push(t);
          if (countByGrade[t.grade] != null) countByGrade[t.grade]++;
        }
      });
    }

    const calcGrade = Number(vState.calcGrade || child.grade || 1);
    const gradeTopics = (MathBank.drillBank && MathBank.drillBank.getTopicsByGrade)
      ? MathBank.drillBank.getTopicsByGrade(calcGrade)
      : [];

    const calcByCat = {};
    const catOrder = [];
    const selCountByCat = {};
    gradeTopics.forEach(function (t) {
      const cat = t.category || '연산';
      if (!calcByCat[cat]) {
        calcByCat[cat] = [];
        catOrder.push(cat);
      }
      calcByCat[cat].push(t);
      if (selectedMap[t.id]) selCountByCat[cat] = (selCountByCat[cat] || 0) + 1;
    });

    const activeCat = catOrder.indexOf(vState.calcCat) !== -1
      ? vState.calcCat
      : (catOrder.find(function (c) { return selCountByCat[c]; }) || catOrder[0] || '');

    const nSel = selectedTopicObjs.length;
    const selSummaryText = nSel
      ? ('선택 ' + nSel + '개' + [1, 2, 3].filter(function (g) { return countByGrade[g]; }).map(function (g) {
          return ' · ' + g + '학년 ' + countByGrade[g];
        }).join(''))
      : '미선택 시 ' + child.grade + '학년 기본 연산 출제';

    const badgeHTML = function (n, extra) {
      return n ? ' <span class="sb-mini-badge tnum' + (extra || '') + '">' + n + '</span>' : '';
    };

    const activeIsBridge = activeCat.indexOf('2학년 연계') !== -1;

    const calcSectionHTML = mCfg.calcCount <= 0
      ? '<div style="font-size:12.5px;color:var(--ink-500);background:var(--bg-track);padding:10px 12px;border-radius:10px;line-height:1.45;margin-top:8px;">' +
          '현재 산 던전은 <b>단원 문제만 (0+10)</b> 설정되어 있어요. 연산을 함께 출제하려면 위에서 비율을 바꾸거나 연산 문항 수를 올려 주세요.' +
        '</div>'
      : (
        '<div class="sb-step-box" style="margin-top:10px;gap:9px;">' +
          '<div class="sb-calc-sel-row">' +
            '<span class="sb-calc-sel-sum tnum' + (nSel ? '' : ' is-empty') + '">' + esc(selSummaryText) + '</span>' +
            (nSel
              ? '<span class="sb-calc-sel-actions">' +
                  '<button type="button" class="sb-text-btn" id="ad-calc-sel-toggle">' + (vState.calcSelOpen ? '접기 ▴' : '펼치기 ▾') + '</button>' +
                  '<button type="button" class="sb-text-btn" id="ad-calc-clear-all">전체 해제</button>' +
                '</span>'
              : '') +
          '</div>' +
          (nSel && vState.calcSelOpen
            ? '<div class="sb-chip-wrap sb-calc-sel-chips">' +
                selectedTopicObjs.map(function (t) {
                  return '<button type="button" class="mb-chip is-selected" data-mtn-remove-topic="' + esc(t.id) + '">' + t.grade + '학년 · ' + esc(t.shortLabel) + ' ✕</button>';
                }).join('') +
              '</div>'
            : '') +
          '<div class="mb-seg">' +
            [1, 2, 3].map(function (g) {
              return '<button type="button" class="mb-seg-btn' + (calcGrade === g ? ' is-active' : '') + '" data-calc-grade="' + g + '">' +
                g + '학년' + badgeHTML(countByGrade[g], calcGrade === g ? ' is-on' : '') +
              '</button>';
            }).join('') +
          '</div>' +
          (catOrder.length > 1
            ? '<div class="sb-cat-tabs" role="tablist">' +
                catOrder.map(function (cat) {
                  const isBridge = cat.indexOf('2학년 연계') !== -1;
                  const label = isBridge ? cat.replace('(2학년 연계)', '').trim() : cat;
                  const on = cat === activeCat;
                  return '<button type="button" role="tab" aria-selected="' + (on ? 'true' : 'false') + '" class="sb-cat-tab' + (on ? ' is-active' : '') + (isBridge ? ' is-bridge' : '') + '" data-ad-calc-cat="' + esc(cat) + '">' +
                    esc(label) + badgeHTML(selCountByCat[cat], on ? ' is-on' : '') + '</button>';
                }).join('') +
              '</div>'
            : '') +
          (activeCat
            ? '<div class="sb-calc-cat-block' + (activeIsBridge ? ' is-bridge' : '') + '">' +
                '<div class="ad-cat-toolbar">' +
                  (activeIsBridge
                    ? '<span class="sb-cat-badge">2학년 연계</span>'
                    : '<span class="ad-cat-hint">복수 선택 가능 · 타 학년 혼합 가능</span>') +
                  '<div class="ad-cat-bulk">' +
                    '<button type="button" class="sb-text-btn" id="ad-calc-grade-on">' + calcGrade + '학년 전체</button>' +
                    '<button type="button" class="sb-text-btn" id="ad-calc-grade-off">해제</button>' +
                  '</div>' +
                '</div>' +
                '<div class="sb-chip-wrap">' +
                  calcByCat[activeCat].map(function (t) {
                    const on = !!selectedMap[t.id];
                    return '<button type="button" class="mb-chip sb-topic-chip' + (on ? ' is-selected' : '') + '" data-mtn-topic="' + esc(t.id) + '">' +
                      (on ? '✓ ' : '') + esc(t.shortLabel) +
                    '</button>';
                  }).join('') +
                '</div>' +
              '</div>'
            : '') +
          '<div style="border-top:1px solid var(--border-subtle);padding-top:8px;">' +
            '<div class="sb-step-cap" style="margin-bottom:5px;"><span>식 형태</span></div>' +
            '<div class="mb-seg">' +
              STYLE_OPTIONS.map(function (so) {
                return '<button type="button" class="mb-seg-btn' + (mCfg.calcStyle === so.id ? ' is-active' : '') + '" data-mtn-style="' + so.id + '">' + so.label + '</button>';
              }).join('') +
            '</div>' +
          '</div>' +
        '</div>'
      );

    return (
      '<div class="mb-card">' +
        '<div class="sb-row-between" style="padding-top:0;">' +
          '<span class="sb-label">🧮 연산 문항 수 <small class="tnum" style="color:var(--ink-500);font-weight:700;">(단원 ' + mCfg.unitCount + '문항 자동 연동)</small></span>' +
          '<div class="mb-stepper">' +
            '<button type="button" class="mb-step-btn" data-mtn-step="calc:-1">−</button>' +
            '<span class="mb-step-val tnum">' + mCfg.calcCount + '</span>' +
            '<button type="button" class="mb-step-btn" data-mtn-step="calc:+1">+</button>' +
          '</div>' +
        '</div>' +
        calcSectionHTML +
      '</div>'
    );
  }

  function renderAdminTab(container, ctx) {
    const child = (ctx && ctx.child) || (MathBank.state && MathBank.state.getActiveChild()) || { id: 'p1', name: '아이 1', grade: 2, avatar: '🦁' };
    const childId = String(child.id || 'p1');
    const vState = getChildViewState(child);
    const grade = Math.max(1, Math.min(3, Number(child.grade || 1)));
    const mySeq = ++renderSeq;

    if (!MathBank.gradeLoader || !MathBank.gradeLoader.isLoaded(grade)) {
      container.innerHTML =
        '<div class="mb-card mb-empty-box"><div class="eb-ico">🏔️</div>' +
        esc(child.name) + '의 초등 ' + grade + '학년 단원 문제은행을 불러오는 중입니다...</div>';
    }

    MathBank.interop.getInteropCatalog(grade, { childId: childId }).then(function (catalog) {
      if (mySeq !== renderSeq) return;
      const units = (catalog && catalog.units) || [];
      const gameCfg = (catalog && catalog.gameConfig) || { stageMode: 'review', prioritizeWrong: true };
      const mCfg = (catalog && catalog.mountainConfig) || {
        calcCount: 7,
        unitCount: 3,
        calcSource: 'bank_custom',
        calcTopicIds: [],
        calcStyle: 'mix'
      };
      const effLevels = resolveEffectiveLevelCounts(mCfg, gameCfg);
      const activePoolByLevel = (catalog && catalog.activePoolByLevel) || { 1: 0, 2: 0, 3: 0, 4: 0 };
      const activePoolTotal = Number((catalog && catalog.activePoolTotal) || 0);

      const sem1 = grade + '-1';
      const sem2 = grade + '-2';

      const filteredUnits = units.filter(function (u) {
        if (vState.semester !== 'all' && u.semester !== vState.semester) return false;
        return true;
      });

      const allEnabledUnits = units.filter(function (u) { return u.enabled; });
      const enabledCountBySem = {};
      allEnabledUnits.forEach(function (u) {
        enabledCountBySem[u.semester] = (enabledCountBySem[u.semester] || 0) + 1;
      });

      const bulkScopeLabel = vState.semester === sem1 ? '1학기' : (vState.semester === sem2 ? '2학기' : '전체');
      const badgeHTML = function (n, extra) {
        return n ? ' <span class="sb-mini-badge tnum' + (extra || '') + '">' + n + '</span>' : '';
      };

      const ratioCardHTML = renderRatioSummaryCard(child, mCfg, effLevels);

      const topSwitchHTML =
        '<div class="mb-seg">' +
          '<button type="button" class="mb-seg-btn' + (vState.subTab === 'calc' ? ' is-active' : '') + '" data-ad-sub="calc">🧮 산 던전 연산 (' + Number(mCfg.calcCount || 0) + '문)</button>' +
          '<button type="button" class="mb-seg-btn' + (vState.subTab === 'unit' ? ' is-active' : '') + '" data-ad-sub="unit">📘 단원 · 난이도 (' + Number(mCfg.unitCount || 0) + '문)</button>' +
        '</div>';

      let bodyHTML = '';
      if (vState.subTab === 'calc') {
        bodyHTML = renderMountainCalcCard(child, mCfg, vState);
      } else {
        const cancelChips = [];
        let enabledLessonsTotal = 0;
        allEnabledUnits.forEach(function (u) {
          const cleanName = String(u.shortTitle || u.title || '').replace(/^\d+\.\s*/, '');
          const lessons = u.lessons || [];
          const onLessons = lessons.filter(function (l) { return l.enabled; });
          enabledLessonsTotal += onLessons.length;
          if (!lessons.length || onLessons.length === lessons.length) {
            cancelChips.push({
              label: u.semester + ' ' + cleanName + ' (전체)',
              attr: 'data-ad-disable-unit="' + esc(u.id) + '"'
            });
          } else {
            onLessons.forEach(function (l) {
              cancelChips.push({
                label: u.semester + ' ' + cleanName + ' · ' + l.order + '차시',
                attr: 'data-ad-disable-lesson="' + esc(u.id) + '::' + esc(l.id) + '"'
              });
            });
          }
        });

        const selSummaryTxt = allEnabledUnits.length
          ? ('활성 ' + allEnabledUnits.length + '/' + units.length + '단원 · ' + enabledLessonsTotal + '차시 (보유 ' + activePoolTotal + '종)')
          : '활성 단원 없음 · 아래에서 단원이나 차시를 켜 주세요';

        const selBarHTML =
          '<div class="sb-sel-bar" style="padding-top:0;margin-bottom:8px;">' +
            '<div class="sb-calc-sel-row">' +
              '<span class="sb-calc-sel-sum tnum' + (allEnabledUnits.length ? '' : ' is-empty') + '">' + esc(selSummaryTxt) + '</span>' +
              (allEnabledUnits.length
                ? '<span class="sb-calc-sel-actions">' +
                    '<button type="button" class="sb-text-btn" id="ad-unit-sel-toggle">' + (vState.unitSelOpen ? '접기 ▴' : '펼치기 ▾') + '</button>' +
                    '<button type="button" class="sb-text-btn" id="ad-unit-clear-all">전체 끄기</button>' +
                  '</span>'
                : '') +
            '</div>' +
            (allEnabledUnits.length && vState.unitSelOpen
              ? '<div class="sb-chip-wrap sb-calc-sel-chips">' +
                  cancelChips.map(function (ch) {
                    return '<button type="button" class="mb-chip is-selected" ' + ch.attr + '>' + esc(ch.label) + ' ✕</button>';
                  }).join('') +
                '</div>'
              : '') +
          '</div>';

        const levelsMeta = (MathBank.curriculum && Array.isArray(MathBank.curriculum.LEVELS))
          ? MathBank.curriculum.LEVELS
          : LEVELS_FALLBACK;
        let hasLevelOverflow = false;
        const unitLvlRowsHTML = levelsMeta.map(function (lv) {
          const cnt = Number(effLevels[lv.id] || 0);
          const avail = Number(activePoolByLevel[lv.id] || 0);
          const isOver = cnt > 0 && cnt > avail;
          if (isOver) hasLevelOverflow = true;
          return (
            '<div class="sb-lvl-row' + (cnt === 0 ? ' is-zero' : '') + (isOver ? ' is-over' : '') + '">' +
              '<div class="sb-lvl-left">' +
                '<span class="set-lvl-dot" style="background:' + lv.color + ';"></span>' +
                '<span class="sb-lvl-name">Lv.' + lv.id + ' ' + esc(lv.name) + '</span>' +
                '<span class="sb-lvl-avail tnum' + (isOver ? ' is-over' : '') + '">' +
                  (isOver ? ('보유 ' + avail + ' · 초과') : ('보유 ' + avail + '종')) +
                '</span>' +
              '</div>' +
              '<div class="mb-stepper is-compact">' +
                '<button type="button" class="mb-step-btn" data-mtn-lvl="' + lv.id + ':-1">−</button>' +
                '<span class="mb-step-val tnum">' + cnt + '</span>' +
                '<button type="button" class="mb-step-btn" data-mtn-lvl="' + lv.id + ':+1">+</button>' +
              '</div>' +
            '</div>'
          );
        }).join('');

        const levelCardHTML =
          '<div class="mb-card">' +
            '<div class="mb-card-head" style="margin-bottom:8px;">' +
              '<h2 class="mb-card-title">🎚️ 단원 난이도별 문항 수</h2>' +
              '<div style="display:flex;align-items:center;gap:6px;">' +
                (hasLevelOverflow ? '<button type="button" class="sb-fit-pool-btn" id="ad-btn-fit-pool">보유 맞춤</button>' : '') +
                '<span class="tnum" style="font-size:12px;font-weight:800;color:var(--brand-700);">단원 ' + mCfg.unitCount + ' · 연산 ' + mCfg.calcCount + '</span>' +
              '</div>' +
            '</div>' +
            '<div class="sb-lvl-rows">' + unitLvlRowsHTML + '</div>' +
            '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-top:9px;flex-wrap:wrap;">' +
              '<button type="button" class="mb-chip' + (gameCfg.prioritizeWrong ? ' is-selected' : '') + '" id="ad-toggle-wrong-prio" style="min-height:32px;padding:0 10px;font-size:12px;">' +
                (gameCfg.prioritizeWrong ? '✓ ' : '') + '🔁 오답노트 우선 출제 (30%)' +
              '</button>' +
              (mCfg.unitCount > 0 ? '<button type="button" class="sb-text-btn" id="ad-lvl-zero">단원 0문항(연산만)</button>' : '') +
            '</div>' +
          '</div>';

        const unitScopeHTML = !filteredUnits.length
          ? '<div class="mb-empty-box" style="padding:16px;">🚧 초등 ' + grade + '학년 단원 데이터는 확장 슬롯(grades/g3)에 추가될 예정입니다.</div>'
          : '<div class="sb-uacc-list">' +
              filteredUnits.map(function (u) {
                const isOpen = vState.openUnitId === u.id;
                const showQa = !!vState.qaMode && vState.showQaForUnit === u.id;
                const lessons = u.lessons || [];
                const isAllOn = u.enabled && (!lessons.length || u.enabledLessonCount === u.lessonCount);
                const isPartOn = u.enabled && lessons.length > 0 && u.enabledLessonCount > 0 && u.enabledLessonCount < u.lessonCount;

                const subTxt = isAllOn
                  ? ('전체 차시 ON · 보유 ' + (u.mobileCount || 0) + '종')
                  : (isPartOn
                    ? (u.enabledLessonCount + '/' + u.lessonCount + '차시 ON · 보유 ' + (u.mobileCount || 0) + '종')
                    : ('OFF · 보유 ' + (u.mobileCount || 0) + '종'));

                const toggleLbl = isAllOn ? '✓ 전체' : (isPartOn ? (u.enabledLessonCount + '차시') : 'OFF');
                const toggleCls = isAllOn ? ' is-all' : (isPartOn ? ' is-part' : '');

                const qaBlockHTML = !vState.qaMode ? '' : (
                  '<button type="button" class="mb-btn-surface mb-btn-sm mb-btn-block" data-toggle-qa="' + esc(u.id) + '" style="margin-top:4px;">' +
                    (showQa ? '▲ 문항 검수 목록 접기' : ('🔍 문항 검수 · 개별 숨김 (' + u.enabledTemplateCount + '/' + u.templateCount + '유형)')) +
                  '</button>' +
                  (showQa
                    ? u.templates.map(function (t) {
                        return (
                          '<div class="ad-tpl-row' + (!t.enabled ? ' is-disabled' : '') + '">' +
                            '<div class="ad-tpl-top">' +
                              '<div class="ad-tpl-tags">' +
                                '<span class="ad-tag">Lv.' + t.baseLevel + '</span>' +
                                (t.variant ? '<span class="ad-tag is-var">변형</span>' : '<span class="ad-tag">기본</span>') +
                                (t.misconception ? '<span class="ad-tag is-misc">오개념</span>' : '') +
                                '<span class="ad-tpl-id" style="font-size:11.5px;color:var(--ink-500);">' + esc(t.id) + '</span>' +
                              '</div>' +
                              '<div style="display:flex;gap:5px;flex-shrink:0;">' +
                                '<button type="button" class="mb-btn-soft mb-btn-sm" data-tpl-preview="' + esc(t.id) + '" data-tpl-unit="' + esc(u.id) + '">👁️ 검수</button>' +
                                '<button type="button" class="ad-toggle' + (t.templateExplicitEnabled ? ' is-on' : '') + '" data-tpl-toggle="' + esc(t.id) + '" data-tpl-cur="' + (t.templateExplicitEnabled ? '1' : '0') + '" style="min-width:50px;">' + (t.templateExplicitEnabled ? '노출' : '숨김') + '</button>' +
                              '</div>' +
                            '</div>' +
                          '</div>'
                        );
                      }).join('')
                    : '')
                );

                const unitAccBodyHTML = !isOpen ? '' : (
                  '<div class="sb-uacc-body">' +
                    '<div class="sb-uacc-body-hd">' +
                      '<span>차시 다중 선택 (모바일 출제 가능 보유 수)</span>' +
                      '<div style="display:flex;gap:4px;">' +
                        '<button type="button" class="sb-text-btn" data-unit-lessons-all="' + esc(u.id) + '" data-val="1" style="min-height:24px;padding:0 5px;">모두 켜기</button>' +
                        '<button type="button" class="sb-text-btn" data-unit-lessons-all="' + esc(u.id) + '" data-val="0" style="min-height:24px;padding:0 5px;">모두 끄기</button>' +
                      '</div>' +
                    '</div>' +
                    '<div class="sb-chip-wrap">' +
                      lessons.map(function (l) {
                        return (
                          '<button type="button" class="sb-lesson-chip' + (l.enabled ? ' is-selected' : '') + '" data-lesson-toggle="' + esc(l.id) + '" data-lesson-uid="' + esc(u.id) + '" data-lesson-cur="' + (l.enabled ? '1' : '0') + '">' +
                            '<span class="sb-lesson-title">' + (l.enabled ? '✓ ' : '') + l.order + '차시 · ' + esc(l.title) + '</span>' +
                            '<span class="sb-lesson-stat tnum">' + esc(formatByLevelMiniText(l.byLevel, l.mobileCount)) + '</span>' +
                          '</button>'
                        );
                      }).join('') +
                    '</div>' +
                    qaBlockHTML +
                  '</div>'
                );

                return (
                  '<div class="sb-uacc-item' + (u.enabled ? ' is-selected' : '') + (isOpen ? ' is-open' : '') + '">' +
                    '<div class="sb-uacc-row">' +
                      '<button type="button" class="sb-uacc-open" data-ad-open-unit="' + esc(u.id) + '">' +
                        '<span class="sb-uacc-arrow">' + (isOpen ? '▾' : '▸') + '</span>' +
                        '<div class="sb-uacc-info">' +
                          '<div class="sb-uacc-title">' + esc(u.semester + ' · ' + u.shortTitle) + '</div>' +
                          '<div class="sb-uacc-sub tnum">' + esc(subTxt) + '</div>' +
                        '</div>' +
                      '</button>' +
                      '<button type="button" class="sb-uacc-toggle' + toggleCls + '" data-unit-toggle="' + esc(u.id) + '" data-unit-cur="' + (isAllOn ? '1' : '0') + '">' + toggleLbl + '</button>' +
                    '</div>' +
                    unitAccBodyHTML +
                  '</div>'
                );
              }).join('') +
            '</div>';

        const unitCardHTML =
          '<div class="mb-card">' +
            '<div class="mb-card-head" style="margin-bottom:8px;">' +
              '<h2 class="mb-card-title">📘 ' + esc(child.name) + ' (' + grade + '학년) · 단원·차시</h2>' +
              '<button type="button" class="mb-chip ad-qa-toggle-btn' + (vState.qaMode ? ' is-selected' : '') + '" id="ad-toggle-qa-mode">' +
                (vState.qaMode ? '✓ 검수 모드' : '🔍 검수') +
              '</button>' +
            '</div>' +
            selBarHTML +
            (allEnabledUnits.length === 0 && units.length > 0 && mCfg.unitCount > 0
              ? '<div style="font-size:12px;color:var(--err-ink);background:var(--err-bg);border:1px solid var(--err-border);padding:8px 10px;border-radius:10px;margin-bottom:8px;">' +
                  '⚠️ 현재 ' + grade + '학년 단원이 모두 <b>OFF</b> 상태입니다. 출제할 단원이나 차시를 1개 이상 켜 주세요!' +
                '</div>'
              : '') +
            '<div class="st-filter-row" style="margin-bottom:9px;">' +
              '<div class="mb-seg" style="flex:1;">' +
                [['all', '전체', allEnabledUnits.length], [sem1, '1학기', enabledCountBySem[sem1] || 0], [sem2, '2학기', enabledCountBySem[sem2] || 0]].map(function (p) {
                  const on = vState.semester === p[0];
                  return '<button type="button" class="mb-seg-btn' + (on ? ' is-active' : '') + '" data-ad-sem="' + p[0] + '" style="padding:0 6px;font-size:12px;">' +
                    p[1] + badgeHTML(p[2], on ? ' is-on' : '') +
                  '</button>';
                }).join('') +
              '</div>' +
              (filteredUnits.length
                ? '<div style="display:flex;gap:4px;flex-shrink:0;">' +
                    '<button type="button" class="mb-btn-soft mb-btn-sm" id="ad-bulk-on" style="min-height:34px;padding:0 9px;font-size:11.5px;">' + bulkScopeLabel + ' ON</button>' +
                    '<button type="button" class="mb-btn-surface mb-btn-sm" id="ad-bulk-off" style="min-height:34px;padding:0 9px;font-size:11.5px;">OFF</button>' +
                  '</div>'
                : '') +
            '</div>' +
            unitScopeHTML +
          '</div>';

        bodyHTML = unitCardHTML + levelCardHTML;
      }

      container.innerHTML = ratioCardHTML + topSwitchHTML + bodyHTML;
      restoreScrollLock();

      /* ---------- 공통 탭 & 10문항 비율 이벤트 ---------- */
      container.querySelectorAll('[data-ad-sub]').forEach(function (b) {
        b.addEventListener('click', function () {
          const nextSub = b.getAttribute('data-ad-sub') || 'calc';
          if (vState.subTab === nextSub) return;
          vState.subTab = nextSub;
          persistViewStore();
          renderAdminTab(container, ctx);
        });
      });

      container.querySelectorAll('[data-mtn-preset]').forEach(function (b) {
        b.addEventListener('click', function () {
          captureScrollLock();
          const parts = String(b.getAttribute('data-mtn-preset') || '7:3').split(':');
          const cN = Math.max(0, Math.min(10, Number(parts[0]) || 0));
          const uN = Math.max(0, Math.min(10, Number(parts[1]) || 0));
          const nextLc = rescaleMountainLevels(effLevels, uN, gameCfg.stageMode);
          MathBank.state.setMountainConfig({
            calcSource: 'bank_custom',
            calcCount: cN,
            unitCount: uN,
            unitLevelCounts: nextLc
          }, childId);
        });
      });

      container.querySelectorAll('[data-mtn-step]').forEach(function (b) {
        b.addEventListener('click', function () {
          captureScrollLock();
          const parts = String(b.getAttribute('data-mtn-step') || '').split(':');
          const kind = parts[0];
          const delta = Number(parts[1] || 0);
          if (kind === 'calc') {
            const nextCalc = Math.max(0, Math.min(10, Number(mCfg.calcCount || 0) + delta));
            const nextUnit = 10 - nextCalc;
            const nextLc = rescaleMountainLevels(effLevels, nextUnit, gameCfg.stageMode);
            MathBank.state.setMountainConfig({
              calcSource: 'bank_custom',
              calcCount: nextCalc,
              unitCount: nextUnit,
              unitLevelCounts: nextLc
            }, childId);
          }
        });
      });

      /* ---------- 연산 설정 이벤트 ---------- */
      container.querySelectorAll('[data-mtn-style]').forEach(function (b) {
        b.addEventListener('click', function () {
          captureScrollLock();
          const stId = b.getAttribute('data-mtn-style');
          MathBank.state.setMountainConfig({ calcSource: 'bank_custom', calcStyle: stId }, childId);
        });
      });

      container.querySelectorAll('[data-calc-grade]').forEach(function (b) {
        b.addEventListener('click', function () {
          captureScrollLock();
          vState.calcGrade = Number(b.getAttribute('data-calc-grade') || 1);
          vState.calcCat = '';
          persistViewStore();
          renderAdminTab(container, ctx);
        });
      });

      container.querySelectorAll('[data-ad-calc-cat]').forEach(function (b) {
        b.addEventListener('click', function () {
          captureScrollLock();
          vState.calcCat = b.getAttribute('data-ad-calc-cat') || '';
          persistViewStore();
          renderAdminTab(container, ctx);
        });
      });

      const selToggleBtn = document.getElementById('ad-calc-sel-toggle');
      if (selToggleBtn) {
        selToggleBtn.addEventListener('click', function () {
          captureScrollLock();
          vState.calcSelOpen = !vState.calcSelOpen;
          persistViewStore();
          renderAdminTab(container, ctx);
        });
      }

      container.querySelectorAll('[data-mtn-topic]').forEach(function (b) {
        b.addEventListener('click', function () {
          captureScrollLock();
          const tid = b.getAttribute('data-mtn-topic');
          const cur = Array.isArray(mCfg.calcTopicIds) ? mCfg.calcTopicIds.slice() : [];
          const idx = cur.indexOf(tid);
          if (idx >= 0) cur.splice(idx, 1);
          else cur.push(tid);
          MathBank.state.setMountainConfig({ calcSource: 'bank_custom', calcTopicIds: cur }, childId);
        });
      });

      container.querySelectorAll('[data-mtn-remove-topic]').forEach(function (b) {
        b.addEventListener('click', function () {
          captureScrollLock();
          const tid = b.getAttribute('data-mtn-remove-topic');
          const cur = (Array.isArray(mCfg.calcTopicIds) ? mCfg.calcTopicIds : []).filter(function (id) { return id !== tid; });
          MathBank.state.setMountainConfig({ calcSource: 'bank_custom', calcTopicIds: cur }, childId);
        });
      });

      const clearAllCalcBtn = document.getElementById('ad-calc-clear-all');
      if (clearAllCalcBtn) {
        clearAllCalcBtn.addEventListener('click', function () {
          captureScrollLock();
          MathBank.state.setMountainConfig({ calcSource: 'bank_custom', calcTopicIds: [] }, childId);
          if (UI.showToast) UI.showToast(child.name + '의 선택 연산을 모두 해제했습니다.');
        });
      }

      const calcGradeOnBtn = document.getElementById('ad-calc-grade-on');
      if (calcGradeOnBtn) {
        calcGradeOnBtn.addEventListener('click', function () {
          captureScrollLock();
          const g = Number(vState.calcGrade || child.grade || 1);
          const list = (MathBank.drillBank && MathBank.drillBank.getTopicsByGrade) ? MathBank.drillBank.getTopicsByGrade(g) : [];
          const next = Array.isArray(mCfg.calcTopicIds) ? mCfg.calcTopicIds.slice() : [];
          list.forEach(function (t) {
            if (next.indexOf(t.id) === -1) next.push(t.id);
          });
          MathBank.state.setMountainConfig({ calcSource: 'bank_custom', calcTopicIds: next }, childId);
        });
      }

      const calcGradeOffBtn = document.getElementById('ad-calc-grade-off');
      if (calcGradeOffBtn) {
        calcGradeOffBtn.addEventListener('click', function () {
          captureScrollLock();
          const g = Number(vState.calcGrade || child.grade || 1);
          const list = (MathBank.drillBank && MathBank.drillBank.getTopicsByGrade) ? MathBank.drillBank.getTopicsByGrade(g) : [];
          const removeSet = {};
          list.forEach(function (t) { removeSet[t.id] = true; });
          const next = (Array.isArray(mCfg.calcTopicIds) ? mCfg.calcTopicIds : []).filter(function (id) { return !removeSet[id]; });
          MathBank.state.setMountainConfig({ calcSource: 'bank_custom', calcTopicIds: next }, childId);
        });
      }

      /* ---------- 단원·차시 1줄 아코디언 + 상단 취소 바 + 4줄 난이도 이벤트 ---------- */
      const unitSelToggleBtn = document.getElementById('ad-unit-sel-toggle');
      if (unitSelToggleBtn) {
        unitSelToggleBtn.addEventListener('click', function () {
          captureScrollLock();
          vState.unitSelOpen = !vState.unitSelOpen;
          persistViewStore();
          renderAdminTab(container, ctx);
        });
      }

      const unitClearAllBtn = document.getElementById('ad-unit-clear-all');
      if (unitClearAllBtn) {
        unitClearAllBtn.addEventListener('click', function () {
          captureScrollLock();
          const unitPatch = {};
          units.forEach(function (u) { unitPatch[u.id] = { enabled: false }; });
          MathBank.state.setInteropBatch({ units: unitPatch }, childId);
          if (UI.showToast) UI.showToast(child.name + '의 모든 단원을 껐습니다.');
        });
      }

      container.querySelectorAll('[data-ad-disable-unit]').forEach(function (b) {
        b.addEventListener('click', function () {
          captureScrollLock();
          const uid = b.getAttribute('data-ad-disable-unit');
          const unitPatch = {};
          unitPatch[uid] = { enabled: false };
          MathBank.state.setInteropBatch({ units: unitPatch }, childId);
        });
      });

      container.querySelectorAll('[data-ad-disable-lesson]').forEach(function (b) {
        b.addEventListener('click', function () {
          captureScrollLock();
          const parts = String(b.getAttribute('data-ad-disable-lesson') || '').split('::');
          const uid = parts[0];
          const lid = parts[1];
          if (!uid || !lid) return;
          const patches = { lessons: {} };
          patches.lessons[lid] = { enabled: false };
          MathBank.state.setInteropBatch(patches, childId);
        });
      });

      container.querySelectorAll('[data-mtn-lvl]').forEach(function (b) {
        b.addEventListener('click', function () {
          captureScrollLock();
          const parts = String(b.getAttribute('data-mtn-lvl') || '').split(':');
          const lv = Number(parts[0]);
          const delta = Number(parts[1] || 0);
          const nextLc = Object.assign({ 1: 0, 2: 0, 3: 0, 4: 0 }, effLevels);
          const curSum = sumLevels(nextLc);
          if (delta > 0 && curSum >= 10) return;
          nextLc[lv] = Math.max(0, Math.min(10, Number(nextLc[lv] || 0) + delta));
          const nextUnit = sumLevels(nextLc);
          const nextCalc = 10 - nextUnit;
          MathBank.state.setMountainConfig({
            calcSource: 'bank_custom',
            calcCount: nextCalc,
            unitCount: nextUnit,
            unitLevelCounts: nextLc
          }, childId);
        });
      });

      const lvlZeroBtn = document.getElementById('ad-lvl-zero');
      if (lvlZeroBtn) {
        lvlZeroBtn.addEventListener('click', function () {
          captureScrollLock();
          MathBank.state.setMountainConfig({
            calcSource: 'bank_custom',
            calcCount: 10,
            unitCount: 0,
            unitLevelCounts: { 1: 0, 2: 0, 3: 0, 4: 0 }
          }, childId);
        });
      }

      const fitPoolBtn = document.getElementById('ad-btn-fit-pool');
      if (fitPoolBtn) {
        fitPoolBtn.addEventListener('click', function () {
          captureScrollLock();
          const nextLc = { 1: 0, 2: 0, 3: 0, 4: 0 };
          [1, 2, 3, 4].forEach(function (lv) {
            nextLc[lv] = Math.min(Number(effLevels[lv] || 0), Number(activePoolByLevel[lv] || 0));
          });
          const nextUnit = Math.min(10, sumLevels(nextLc));
          const nextCalc = 10 - nextUnit;
          MathBank.state.setMountainConfig({
            calcSource: 'bank_custom',
            calcCount: nextCalc,
            unitCount: nextUnit,
            unitLevelCounts: nextLc
          }, childId);
          if (UI.showToast) UI.showToast('활성 범위 보유 수에 맞춰 단원 ' + nextUnit + ' · 연산 ' + nextCalc + '으로 조정했습니다.');
        });
      }

      const qaModeBtn = document.getElementById('ad-toggle-qa-mode');
      if (qaModeBtn) {
        qaModeBtn.addEventListener('click', function () {
          captureScrollLock();
          vState.qaMode = !vState.qaMode;
          if (!vState.qaMode) vState.showQaForUnit = '';
          persistViewStore();
          renderAdminTab(container, ctx);
        });
      }

      const wrongPrioBtn = document.getElementById('ad-toggle-wrong-prio');
      if (wrongPrioBtn) {
        wrongPrioBtn.addEventListener('click', function () {
          captureScrollLock();
          MathBank.state.setInteropGameConfig(grade, { prioritizeWrong: !gameCfg.prioritizeWrong }, childId);
        });
      }

      container.querySelectorAll('[data-ad-sem]').forEach(function (b) {
        b.addEventListener('click', function () {
          captureScrollLock();
          vState.semester = b.getAttribute('data-ad-sem');
          persistViewStore();
          renderAdminTab(container, ctx);
        });
      });

      const bulkOn = document.getElementById('ad-bulk-on');
      if (bulkOn) {
        bulkOn.addEventListener('click', function () {
          captureScrollLock();
          const unitPatch = {};
          const lessonPatch = {};
          filteredUnits.forEach(function (u) {
            unitPatch[u.id] = { enabled: true };
            (u.lessons || []).forEach(function (l) {
              lessonPatch[l.id] = { enabled: true };
            });
          });
          MathBank.state.setInteropBatch({ units: unitPatch, lessons: lessonPatch }, childId);
          if (UI.showToast) UI.showToast(child.name + '의 ' + bulkScopeLabel + ' 단원·차시를 모두 켰습니다.');
        });
      }

      const bulkOff = document.getElementById('ad-bulk-off');
      if (bulkOff) {
        bulkOff.addEventListener('click', function () {
          captureScrollLock();
          const unitPatch = {};
          filteredUnits.forEach(function (u) {
            unitPatch[u.id] = { enabled: false };
          });
          MathBank.state.setInteropBatch({ units: unitPatch }, childId);
          if (UI.showToast) UI.showToast(child.name + '의 ' + bulkScopeLabel + ' 단원을 모두 껐습니다.');
        });
      }

      container.querySelectorAll('[data-ad-open-unit]').forEach(function (b) {
        b.addEventListener('click', function () {
          captureScrollLock();
          const uid = b.getAttribute('data-ad-open-unit');
          vState.openUnitId = vState.openUnitId === uid ? '' : uid;
          if (vState.openUnitId !== vState.showQaForUnit) vState.showQaForUnit = '';
          persistViewStore();
          renderAdminTab(container, ctx);
        });
      });

      container.querySelectorAll('[data-unit-toggle]').forEach(function (b) {
        b.addEventListener('click', function () {
          captureScrollLock();
          const uid = b.getAttribute('data-unit-toggle');
          const nextOn = b.getAttribute('data-unit-cur') !== '1';
          const unitPatch = {};
          unitPatch[uid] = { enabled: nextOn };
          const lessonPatch = {};
          if (nextOn) {
            const uObj = units.find(function (x) { return x.id === uid; });
            if (uObj) {
              (uObj.lessons || []).forEach(function (l) {
                lessonPatch[l.id] = { enabled: true };
              });
            }
          }
          MathBank.state.setInteropBatch({ units: unitPatch, lessons: lessonPatch }, childId);
        });
      });

      container.querySelectorAll('[data-lesson-toggle]').forEach(function (b) {
        b.addEventListener('click', function () {
          captureScrollLock();
          const lid = b.getAttribute('data-lesson-toggle');
          const uid = b.getAttribute('data-lesson-uid');
          const nextOn = b.getAttribute('data-lesson-cur') !== '1';
          const patches = { lessons: {} };
          patches.lessons[lid] = { enabled: nextOn };
          if (nextOn) {
            patches.units = {};
            patches.units[uid] = { enabled: true };
          }
          MathBank.state.setInteropBatch(patches, childId);
        });
      });

      container.querySelectorAll('[data-unit-lessons-all]').forEach(function (b) {
        b.addEventListener('click', function () {
          captureScrollLock();
          const uid = b.getAttribute('data-unit-lessons-all');
          const on = b.getAttribute('data-val') === '1';
          const uObj = units.find(function (x) { return x.id === uid; });
          if (!uObj) return;
          const unitPatch = {};
          unitPatch[uid] = { enabled: on };
          const lessonPatch = {};
          (uObj.lessons || []).forEach(function (l) {
            lessonPatch[l.id] = { enabled: on };
          });
          MathBank.state.setInteropBatch({ units: unitPatch, lessons: lessonPatch }, childId);
        });
      });

      container.querySelectorAll('[data-toggle-qa]').forEach(function (b) {
        b.addEventListener('click', function () {
          captureScrollLock();
          const uid = b.getAttribute('data-toggle-qa');
          vState.showQaForUnit = vState.showQaForUnit === uid ? '' : uid;
          persistViewStore();
          renderAdminTab(container, ctx);
        });
      });

      container.querySelectorAll('[data-tpl-toggle]').forEach(function (b) {
        b.addEventListener('click', function () {
          captureScrollLock();
          const tid = b.getAttribute('data-tpl-toggle');
          const nextOn = b.getAttribute('data-tpl-cur') !== '1';
          MathBank.state.setInteropOverride('templates', tid, { enabled: nextOn }, childId);
        });
      });

      container.querySelectorAll('[data-tpl-preview]').forEach(function (b) {
        b.addEventListener('click', function () {
          const tid = b.getAttribute('data-tpl-preview');
          const uid = b.getAttribute('data-tpl-unit');
          const unitObj = units.find(function (u) { return u.id === uid; });
          const tplMeta = unitObj && unitObj.templates.find(function (t) { return t.id === tid; });
          if (tplMeta) openTemplatePreviewModal(tplMeta);
        });
      });
    }).catch(function (err) {
      if (mySeq !== renderSeq) return;
      restoreScrollLock();
      console.warn('단원 문제은행 카탈로그 로드 오류:', err);
      container.innerHTML =
        '<div class="mb-card mb-empty-box">' +
          '<div class="eb-ico">⚠️</div>' +
          '<div>단원 목록을 불러오지 못했습니다: ' + esc((err && err.message) || '') + '</div>' +
          '<button type="button" class="mb-btn mb-btn-outline" id="btn-retry-admin-catalog" style="margin-top:10px;">다시 불러오기</button>' +
        '</div>';
      const retryBtn = container.querySelector('#btn-retry-admin-catalog');
      if (retryBtn) {
        retryBtn.addEventListener('click', function () {
          renderAdminTab(container, ctx);
        });
      }
    });
  }

  UI.tabBankAdmin = { render: renderAdminTab };
})(window);
