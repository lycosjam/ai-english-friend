/* =========================================================
   js/ui/tab-bank-admin.js · 4탭: 아이별 수학월드 산 던전(연산+원리·전략+단원) 출제 설정 · 문항 검수
   - 상단 아이 전환 시 아이별(byChild) 연산·단원 설정 즉시 분리 표시/저장
   - 순수 연산(drill-bank) + 원리·전략 연산(drill-principle · 여러 가지 방법) 모두 선택/혼합 출제 가능
   - 단원(비연산) 출제 범위는 선택한 아이의 프로필 학년(child.grade) 전용으로 고정
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  const UI = (MathBank.ui = MathBank.ui || {});

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  const GAME_STAGES = [
    { id: 'concept', label: '🌱 1. 차시 개념' },
    { id: 'review', label: '✏️ 2. 차시 유형' },
    { id: 'apply', label: '🔥 3. 차시 응용' },
    { id: 'unitTest', label: '🏆 4. 단원평가' },
    { id: 'miscTrap', label: '💎 5. 심화·클리닉' }
  ];

  const RATIO_PRESETS = [
    { id: 'calc_only', label: '연산만 (10+0)', calc: 10, unit: 0 },
    { id: 'mix_73', label: '혼합 기본 (7+3)', calc: 7, unit: 3 },
    { id: 'mix_55', label: '반반 (5+5)', calc: 5, unit: 5 },
    { id: 'unit_only', label: '단원만 (0+10)', calc: 0, unit: 10 }
  ];

  const STYLE_OPTIONS = [
    { id: 'mix', label: '가로·세로 혼합' },
    { id: 'horiz', label: '가로셈만' },
    { id: 'vert', label: '세로셈만' }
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
        unitGrade: cGrade,
        calcGrade: cGrade,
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
      v.lastChildGrade = cGrade;
      v.semester = 'all';
      v.openUnitId = '';
      v.showQaForUnit = '';
      persistViewStore();
    }
    v.unitGrade = cGrade;
    if (!v.calcGrade) v.calcGrade = cGrade;
    if (!v.semester || (v.semester !== 'all' && v.semester.indexOf(cGrade + '-') !== 0)) {
      v.semester = 'all';
    }
    return v;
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

  function groupDrillTopicsByCategory(topics) {
    const groups = [];
    const byCat = {};
    (topics || []).forEach(function (t) {
      const cat = t.category || '연산';
      if (!byCat[cat]) {
        byCat[cat] = { category: cat, items: [] };
        groups.push(byCat[cat]);
      }
      byCat[cat].items.push(t);
    });
    return groups;
  }

  function resolveAnyCalcTopic(id) {
    if (!id) return null;
    if (MathBank.principleDrill && MathBank.principleDrill.hasTopic && MathBank.principleDrill.hasTopic(id)) {
      const pt = MathBank.principleDrill.getTopic(id);
      if (pt) {
        return {
          id: pt.id,
          grade: pt.grade,
          shortLabel: pt.shortLabel || pt.label,
          label: pt.label,
          isPrinciple: true
        };
      }
    }
    if (MathBank.drillBank && MathBank.drillBank.getTopic) {
      const dt = MathBank.drillBank.getTopic(id);
      if (dt && dt.id === id) {
        return {
          id: dt.id,
          grade: dt.grade,
          shortLabel: dt.shortLabel || dt.label,
          label: dt.label,
          isPrinciple: false
        };
      }
    }
    return null;
  }

  function renderMountainCalcCard(child, mCfg, vState) {
    const selectedIds = Array.isArray(mCfg.calcTopicIds) ? mCfg.calcTopicIds : [];
    const selectedMap = {};
    selectedIds.forEach(function (id) { selectedMap[id] = true; });

    const countByGrade = { 1: 0, 2: 0, 3: 0 };
    const selectedTopicObjs = [];
    selectedIds.forEach(function (id) {
      const t = resolveAnyCalcTopic(id);
      if (t) {
        selectedTopicObjs.push(t);
        if (countByGrade[t.grade] != null) countByGrade[t.grade]++;
      }
    });

    const totalQ = Number(mCfg.calcCount || 0) + Number(mCfg.unitCount || 0);
    const ratioBadge = mCfg.calcCount > 0 && mCfg.unitCount > 0
      ? ('연산 ' + mCfg.calcCount + ' + 단원 ' + mCfg.unitCount)
      : (mCfg.calcCount > 0 ? ('연산만 ' + mCfg.calcCount + '문') : ('단원만 ' + mCfg.unitCount + '문'));

    const calcGrade = Number(vState.calcGrade || child.grade || 1);
    const gradeTopics = (MathBank.drillBank && MathBank.drillBank.getTopicsByGrade)
      ? MathBank.drillBank.getTopicsByGrade(calcGrade)
      : [];
    const catGroups = groupDrillTopicsByCategory(gradeTopics);
    const principleTopics = (MathBank.principleDrill && MathBank.principleDrill.getTopicsByGrade)
      ? MathBank.principleDrill.getTopicsByGrade(calcGrade)
      : [];

    const principleSectionHTML = !principleTopics.length ? '' : (
      '<div>' +
        '<div class="sb-cat-title" style="color:#4338CA;">🧩 원리·전략 연산 (여러 가지 방법 · 수직선·10프레임·가르기)</div>' +
        '<div class="sb-chip-wrap">' +
          principleTopics.map(function (pt) {
            const on = !!selectedMap[pt.id];
            return '<button type="button" class="mb-chip' + (on ? ' is-selected' : '') + '" data-mtn-topic="' + esc(pt.id) + '" style="min-height:34px;padding:0 10px;font-size:12px;' + (on ? 'background:#4F46E5;border-color:#4338CA;' : 'border-color:#A5B4FC;color:#3730A3;') + '">' +
              (on ? '✓ ' : '') + esc(pt.shortLabel || pt.label) +
            '</button>';
          }).join('') +
        '</div>' +
      '</div>'
    );

    const calcSectionHTML = mCfg.calcCount <= 0
      ? '<div style="font-size:12.5px;color:var(--ink-500);background:var(--bg-track);padding:10px 12px;border-radius:10px;line-height:1.45;margin-top:8px;">' +
          '현재 산 던전은 <b>단원(비연산) 문제만</b> 출제되도록 설정되어 있어요. 연산 문제를 함께 출제하려면 위에서 연산 문항 수를 1개 이상으로 올려 주세요.' +
        '</div>'
      : (
        '<div class="sb-step-box" style="margin-top:8px;">' +
          '<div style="display:flex;flex-direction:column;gap:8px;">' +
            '<div>' +
              '<div class="sb-cat-title" style="margin-top:0;">순수 연산 식 형태</div>' +
              '<div class="mb-seg">' +
                STYLE_OPTIONS.map(function (so) {
                  return '<button type="button" class="mb-seg-btn' + (mCfg.calcStyle === so.id ? ' is-active' : '') + '" data-mtn-style="' + so.id + '">' + so.label + '</button>';
                }).join('') +
              '</div>' +
            '</div>' +
            '<div>' +
              '<div class="sb-lesson-hd" style="margin-bottom:4px;">' +
                '<span>선택된 연산 단계 (' + selectedTopicObjs.length + '개 · 순수+원리 연산 혼합 가능)</span>' +
                (selectedTopicObjs.length
                  ? '<button type="button" class="mb-btn-surface mb-btn-sm" id="ad-calc-clear-all" style="min-height:26px;padding:0 8px;font-size:11px;">전체 해제</button>'
                  : '') +
              '</div>' +
              (selectedTopicObjs.length
                ? '<div class="sb-chip-wrap">' +
                    selectedTopicObjs.map(function (t) {
                      const prefix = t.isPrinciple ? '🧩 ' : '';
                      const pillStyle = t.isPrinciple
                        ? 'min-height:30px;padding:0 9px;font-size:11.5px;background:#4F46E5;border-color:#4338CA;'
                        : 'min-height:30px;padding:0 9px;font-size:11.5px;';
                      return '<button type="button" class="mb-chip is-selected" data-mtn-remove-topic="' + esc(t.id) + '" style="' + pillStyle + '">' +
                        prefix + t.grade + '학년 · ' + esc(t.shortLabel) + ' ✕</button>';
                    }).join('') +
                  '</div>'
                : '<div style="font-size:12px;color:var(--warn-ink);background:var(--warn-bg);padding:8px 10px;border-radius:10px;">' +
                    '아직 선택된 연산이 없습니다. 아래에서 학년·연산 단계를 1개 이상 눌러 주세요. (미선택 시 ' + child.grade + '학년 기본 연산으로 출제)' +
                  '</div>') +
            '</div>' +
            '<div>' +
              '<div class="mb-seg" style="margin-bottom:6px;">' +
                [1, 2, 3].map(function (g) {
                  const cnt = countByGrade[g] || 0;
                  return '<button type="button" class="mb-seg-btn' + (calcGrade === g ? ' is-active' : '') + '" data-calc-grade="' + g + '">' +
                    g + '학년' + (cnt > 0 ? (' (' + cnt + ')') : '') +
                  '</button>';
                }).join('') +
              '</div>' +
              '<div style="display:flex;justify-content:flex-end;gap:5px;margin-bottom:4px;">' +
                '<button type="button" class="mb-btn-soft mb-btn-sm" id="ad-calc-grade-on" style="min-height:28px;padding:0 9px;font-size:11.5px;">' + calcGrade + '학년 순수연산 전체</button>' +
                '<button type="button" class="mb-btn-surface mb-btn-sm" id="ad-calc-grade-off" style="min-height:28px;padding:0 9px;font-size:11.5px;">' + calcGrade + '학년 모두 해제</button>' +
              '</div>' +
              principleSectionHTML +
              catGroups.map(function (grp) {
                return (
                  '<div class="sb-cat-title">' + esc(grp.category) + '</div>' +
                  '<div class="sb-chip-wrap">' +
                    grp.items.map(function (t) {
                      const on = !!selectedMap[t.id];
                      return '<button type="button" class="mb-chip' + (on ? ' is-selected' : '') + '" data-mtn-topic="' + esc(t.id) + '" style="min-height:34px;padding:0 10px;font-size:12px;">' +
                        (on ? '✓ ' : '') + esc(t.shortLabel) +
                      '</button>';
                    }).join('') +
                  '</div>'
                );
              }).join('') +
            '</div>' +
          '</div>' +
        '</div>'
      );

    return (
      '<div class="mb-card">' +
        '<div class="mb-card-head">' +
          '<h2 class="mb-card-title">⛰️ ' + esc(child.avatar || '🙂') + ' ' + esc(child.name) + ' · 산 던전 출제 설정</h2>' +
          '<span class="mb-card-sub tnum">' + esc(ratioBadge) + ' (총 ' + totalQ + '문)</span>' +
        '</div>' +
        '<div style="font-size:12.5px;color:var(--ink-500);line-height:1.45;margin-bottom:10px;">' +
          '상단에서 선택한 <b>' + esc(child.name) + ' (' + child.grade + '학년)</b> 전용 설정입니다. 순수 연산과 원리·전략(여러 방법) 연산을 자유롭게 선택해 산 던전에 출제할 수 있습니다.' +
        '</div>' +
        '<div class="sb-step-box">' +
          '<div class="sb-step-cap"><span>산 던전 문항 구성 (총 10문항)</span></div>' +
          '<div class="sb-chip-wrap">' +
            RATIO_PRESETS.map(function (rp) {
              const on = mCfg.calcCount === rp.calc && mCfg.unitCount === rp.unit;
              return '<button type="button" class="mb-chip' + (on ? ' is-selected' : '') + '" data-mtn-preset="' + rp.calc + ':' + rp.unit + '" style="min-height:34px;padding:0 10px;font-size:12px;">' + rp.label + '</button>';
            }).join('') +
          '</div>' +
          '<div class="sb-row-between" style="padding-top:6px;">' +
            '<span class="sb-label">🧮 연산(순수·원리) 문항 수</span>' +
            '<div class="mb-stepper">' +
              '<button type="button" class="mb-step-btn" data-mtn-step="calc:-1">−</button>' +
              '<span class="mb-step-val tnum">' + mCfg.calcCount + '</span>' +
              '<button type="button" class="mb-step-btn" data-mtn-step="calc:+1">+</button>' +
            '</div>' +
          '</div>' +
          '<div class="sb-row-between" style="padding-top:4px;">' +
            '<span class="sb-label">📘 단원(비연산) 문항 수</span>' +
            '<div class="mb-stepper">' +
              '<button type="button" class="mb-step-btn" data-mtn-step="unit:-1">−</button>' +
              '<span class="mb-step-val tnum">' + mCfg.unitCount + '</span>' +
              '<button type="button" class="mb-step-btn" data-mtn-step="unit:+1">+</button>' +
            '</div>' +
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
        '<div class="mb-card mb-empty-box"><div class="eb-ico">🗂️</div>' +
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
      const sem1 = grade + '-1';
      const sem2 = grade + '-2';

      const filteredUnits = units.filter(function (u) {
        if (vState.semester !== 'all' && u.semester !== vState.semester) return false;
        return true;
      });

      const allEnabledUnits = units.filter(function (u) { return u.enabled; }).length;
      const otherSemEnabledUnits = units.filter(function (u) {
        return vState.semester !== 'all' && u.semester !== vState.semester && u.enabled;
      }).length;
      const totalLessons = filteredUnits.reduce(function (s, u) { return s + (u.lessonCount || 0); }, 0);
      const enabledLessons = filteredUnits.reduce(function (s, u) { return s + (u.enabledLessonCount || 0); }, 0);

      const bulkScopeLabel = vState.semester === sem1 ? '1학기' : (vState.semester === sem2 ? '2학기' : '전체');
      const mountainCardHTML = renderMountainCalcCard(child, mCfg, vState);

      const unitHeaderHTML =
        '<div class="mb-card">' +
          '<div class="mb-card-head">' +
            '<h2 class="mb-card-title">📘 ' + esc(child.name) + ' (' + grade + '학년) · 단원 출제 범위</h2>' +
            '<span class="mb-card-sub tnum">활성 ' + allEnabledUnits + '/' + units.length + '단원 (' + enabledLessons + '/' + totalLessons + '차시)</span>' +
          '</div>' +
          '<div style="font-size:12px;font-weight:700;color:var(--brand-700);background:var(--brand-50);border:1px solid var(--brand-200);padding:7px 10px;border-radius:10px;line-height:1.45;margin-bottom:10px;">' +
            '🔒 <b>' + esc(child.name) + ' (' + grade + '학년)</b> 프로필 학년 단원만 표시됩니다. 다른 아이 설정과 섞이지 않고, 켜진 단원·차시에서만 산 던전 단원문제가 출제됩니다.' +
          '</div>' +
          (mCfg.unitCount === 0
            ? '<div style="font-size:12px;color:var(--warn-ink);background:var(--warn-bg);padding:8px 10px;border-radius:10px;margin-bottom:8px;">' +
                '현재 산 던전의 단원 문항 수가 <b>0개</b>입니다. 위에서 단원 문항 수를 1개 이상으로 올리면 아래 범위에서 출제됩니다.' +
              '</div>'
            : (allEnabledUnits === 0 && units.length > 0
              ? '<div style="font-size:12px;color:var(--err-ink);background:var(--err-bg);border:1px solid var(--err-border);padding:8px 10px;border-radius:10px;margin-bottom:8px;">' +
                  '⚠️ 현재 ' + grade + '학년 단원이 모두 <b>OFF</b> 상태입니다. 출제할 단원을 1개 이상 켜 주세요!' +
                '</div>'
              : '')) +
          (otherSemEnabledUnits > 0
            ? '<div style="font-size:11.5px;color:var(--warn-ink);background:var(--warn-bg);padding:7px 10px;border-radius:10px;margin-bottom:8px;">' +
                '💡 다른 학기(' + (vState.semester === sem1 ? '2학기' : '1학기') + ')에도 활성 단원이 <b>' + otherSemEnabledUnits + '개</b> 켜져 있습니다. 전체 출제 범위를 보려면 <b>전체 학기</b>를 눌러 확인하세요.' +
              '</div>'
            : '') +
          '<div class="sb-step-box" style="margin-bottom:10px;">' +
            '<div class="sb-step-cap"><span>1. 단원 출제 단계 (5단계 프리셋)</span></div>' +
            '<div class="sb-chip-wrap">' +
              GAME_STAGES.map(function (stObj) {
                return '<button type="button" class="mb-chip' + (gameCfg.stageMode === stObj.id ? ' is-selected' : '') + '" data-game-stage="' + stObj.id + '">' + stObj.label + '</button>';
              }).join('') +
            '</div>' +
            '<div class="sb-chip-wrap" style="margin-top:2px;">' +
              '<button type="button" class="mb-chip' + (gameCfg.prioritizeWrong ? ' is-selected' : '') + '" id="ad-toggle-wrong-prio">' +
                (gameCfg.prioritizeWrong ? '✓ ' : '') + '🔁 오답노트 우선 출제 (30%)' +
              '</button>' +
            '</div>' +
          '</div>' +
          '<div class="st-filter-row">' +
            '<div class="st-chip-scroll">' +
              [['all', '전체 학기'], [sem1, '1학기'], [sem2, '2학기']].map(function (p) {
                return '<button type="button" class="mb-chip' + (vState.semester === p[0] ? ' is-selected' : '') + '" data-ad-sem="' + p[0] + '">' + p[1] + '</button>';
              }).join('') +
            '</div>' +
            (filteredUnits.length
              ? '<div style="display:flex;gap:5px;">' +
                  '<button type="button" class="mb-btn-soft mb-btn-sm" id="ad-bulk-on">' + bulkScopeLabel + ' ON</button>' +
                  '<button type="button" class="mb-btn-surface mb-btn-sm" id="ad-bulk-off">' + bulkScopeLabel + ' OFF</button>' +
                '</div>'
              : '') +
          '</div>' +
        '</div>';

      let listHTML = '';
      if (!filteredUnits.length) {
        listHTML =
          '<div class="mb-card mb-empty-box"><div class="eb-ico">🚧</div>초등 ' + grade + '학년 단원 데이터는 확장 슬롯(grades/g3)에 추가될 예정입니다.</div>';
      } else {
        listHTML = filteredUnits.map(function (u) {
          const isOpen = vState.openUnitId === u.id;
          const showQa = vState.showQaForUnit === u.id;
          const lessons = u.lessons || [];

          const bodyHTML = !isOpen ? '' : (
            '<div class="ad-tpl-list">' +
              '<div class="sb-lesson-hd">' +
                '<span>2. 차시 다중 선택 (' + u.enabledLessonCount + '/' + u.lessonCount + ' ON)</span>' +
                '<div style="display:flex;gap:4px;">' +
                  '<button type="button" class="mb-btn-soft mb-btn-sm" data-unit-lessons-all="' + esc(u.id) + '" data-val="1" style="min-height:28px;padding:0 8px;font-size:11.5px;">모두 켜기</button>' +
                  '<button type="button" class="mb-btn-surface mb-btn-sm" data-unit-lessons-all="' + esc(u.id) + '" data-val="0" style="min-height:28px;padding:0 8px;font-size:11.5px;">모두 끄기</button>' +
                '</div>' +
              '</div>' +
              '<div class="ad-lesson-grid">' +
                lessons.map(function (l) {
                  return (
                    '<button type="button" class="ad-lesson-chip' + (l.enabled ? ' is-selected' : '') + '" data-lesson-toggle="' + esc(l.id) + '" data-lesson-uid="' + esc(u.id) + '" data-lesson-cur="' + (l.enabled ? '1' : '0') + '">' +
                      '<span>' + (l.enabled ? '✓ ' : '') + l.order + '차시 · ' + esc(l.title) + '</span>' +
                    '</button>'
                  );
                }).join('') +
              '</div>' +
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
                : '') +
            '</div>'
          );

          return (
            '<section class="ad-unit-card">' +
              '<div class="ad-unit-head">' +
                '<button type="button" class="ad-unit-open-btn" data-ad-open-unit="' + esc(u.id) + '">' +
                  '<div class="ad-unit-title">' + (isOpen ? '▾ ' : '▸ ') + esc(u.semester + ' · ' + u.shortTitle) + '</div>' +
                  '<div class="ad-unit-sub tnum">차시 ' + u.enabledLessonCount + ' / ' + u.lessonCount + ' ON · 문항 ' + u.enabledTemplateCount + '유형</div>' +
                '</button>' +
                '<button type="button" class="ad-toggle' + (u.enabled ? ' is-on' : '') + '" data-unit-toggle="' + esc(u.id) + '" data-unit-cur="' + (u.enabled ? '1' : '0') + '">' + (u.enabled ? 'ON' : 'OFF') + '</button>' +
              '</div>' +
              bodyHTML +
            '</section>'
          );
        }).join('');
      }

      container.innerHTML = mountainCardHTML + unitHeaderHTML + listHTML;
      restoreScrollLock();

      /* ---------- 산 던전 출제 비율 & 연산 복수 선택 이벤트 ---------- */
      container.querySelectorAll('[data-mtn-preset]').forEach(function (b) {
        b.addEventListener('click', function () {
          captureScrollLock();
          const parts = String(b.getAttribute('data-mtn-preset') || '7:3').split(':');
          const cN = Math.max(0, Math.min(10, Number(parts[0]) || 0));
          const uN = Math.max(0, Math.min(10, Number(parts[1]) || 0));
          MathBank.state.setMountainConfig({ calcSource: 'bank_custom', calcCount: cN, unitCount: uN }, childId);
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
            MathBank.state.setMountainConfig({ calcSource: 'bank_custom', calcCount: nextCalc, unitCount: nextUnit }, childId);
          } else if (kind === 'unit') {
            const nextUnit = Math.max(0, Math.min(10, Number(mCfg.unitCount || 0) + delta));
            const nextCalc = 10 - nextUnit;
            MathBank.state.setMountainConfig({ calcSource: 'bank_custom', calcCount: nextCalc, unitCount: nextUnit }, childId);
          }
        });
      });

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
          persistViewStore();
          renderAdminTab(container, ctx);
        });
      });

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
          const pureList = (MathBank.drillBank && MathBank.drillBank.getTopicsByGrade) ? MathBank.drillBank.getTopicsByGrade(g) : [];
          const prinList = (MathBank.principleDrill && MathBank.principleDrill.getTopicsByGrade) ? MathBank.principleDrill.getTopicsByGrade(g) : [];
          const removeSet = {};
          pureList.forEach(function (t) { removeSet[t.id] = true; });
          prinList.forEach(function (t) { removeSet[t.id] = true; });
          const next = (Array.isArray(mCfg.calcTopicIds) ? mCfg.calcTopicIds : []).filter(function (id) { return !removeSet[id]; });
          MathBank.state.setMountainConfig({ calcSource: 'bank_custom', calcTopicIds: next }, childId);
        });
      }

      /* ---------- 단원(비연산) 출제 범위 이벤트 (아이별 분리 저장) ---------- */
      container.querySelectorAll('[data-game-stage]').forEach(function (b) {
        b.addEventListener('click', function () {
          captureScrollLock();
          const stId = b.getAttribute('data-game-stage');
          MathBank.state.setInteropGameConfig(grade, { stageMode: stId }, childId);
        });
      });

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
            if (uObj && uObj.enabledLessonCount === 0) {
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
      container.innerHTML = '<div class="mb-card mb-empty-box">단원 목록을 불러오지 못했습니다: ' + esc((err && err.message) || '') + '</div>';
    });
  }

  UI.tabBankAdmin = {
    render: renderAdminTab
  };
})(window);
