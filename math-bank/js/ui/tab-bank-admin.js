/* =========================================================
   js/ui/tab-bank-admin.js · 4탭: 1~3학년 단원 문제 검수 · 난이도/외부연동(math-world) 설정 콘솔
   - 인앱 문제 풀기 대신 부모가 외부 앱 공급 문제의 활성화·난이도·가중치·품질을 점검하는 화면
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  const UI = (MathBank.ui = MathBank.ui || {});

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  const ad = {
    grade: null,
    semester: 'all',     // 'all' | '{g}-1' | '{g}-2'
    levelFilter: 'all',  // 'all' | '1' | '2' | '3' | '4'
    sourceFilter: 'all', // 'all' | 'base' | 'variant' | 'misconception'
    openUnitId: ''
  };
  let adminHydrated = false;

  function hydrateAdminState() {
    if (adminHydrated) return;
    adminHydrated = true;
    if (MathBank.state && MathBank.state.loadUIState) {
      const saved = MathBank.state.loadUIState('adminState', null);
      if (saved && typeof saved === 'object') Object.assign(ad, saved);
    }
  }

  function persistAdminState() {
    if (MathBank.state && MathBank.state.saveUIState) {
      MathBank.state.saveUIState('adminState', ad);
    }
  }

  let renderSeq = 0;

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
        if (!Array.isArray(q.choices) || q.choices.length < 2) {
          issues.push('보기 부족');
        } else {
          const ansStr = String(q.answerDisplay || q.answer);
          const hasAns = q.choices.some(function (c) { return String(c) === ansStr || String(c) === String(q.answer); });
          if (!hasAns) issues.push('보기에 정답 미포함');
        }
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
      if (UI.history && UI.history.unregisterModal) {
        UI.history.unregisterModal('admin_preview', !!fromPopState);
      }
    }
    if (UI.history && UI.history.registerModal) {
      UI.history.registerModal('admin_preview', close);
    }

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
          '<div class="mb-modal-sheet" role="dialog" aria-modal="true" aria-label="외부 앱 문제 검수">' +
            '<div class="mb-modal-head">' +
              '<h2>🔍 외부 앱 문제 검수 미리보기</h2>' +
              '<button type="button" class="mb-icon-btn" id="ad-pv-close" aria-label="닫기">✕</button>' +
            '</div>' +
            '<div class="mb-modal-body">' +
              '<div class="ad-tpl-tags">' +
                '<span class="ad-tag">' + esc(tplMeta.id) + '</span>' +
                '<span class="ad-tag is-var">적용 Lv.' + tplMeta.effectiveLevel + '</span>' +
                (tplMeta.misconception ? '<span class="ad-tag is-misc">오개념</span>' : '') +
                (check.ok ? '<span class="ad-tag" style="background:var(--ok-bg);color:var(--ok-ink);">✓ 검증 정상</span>' : ('<span class="ad-tag is-warn">⚠ ' + esc(check.issues.join(', ')) + '</span>')) +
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

  function renderAdminTab(container, ctx) {
    hydrateAdminState();
    if (ad.grade == null) ad.grade = Number(ctx.child.grade || 1);
    const grade = ad.grade;
    const mySeq = ++renderSeq;

    container.innerHTML =
      '<div class="mb-card mb-empty-box"><div class="eb-ico">🗂️</div>초등 ' + grade + '학년 단원 문제은행을 불러오는 중입니다...</div>';

    MathBank.interop.getInteropCatalog(grade).then(function (catalog) {
      if (mySeq !== renderSeq) return;
      const units = (catalog && catalog.units) || [];
      const sem1 = grade + '-1';
      const sem2 = grade + '-2';

      const filteredUnits = units.filter(function (u) {
        if (ad.semester !== 'all' && u.semester !== ad.semester) return false;
        return true;
      });

      const totalTpls = units.reduce(function (s, u) { return s + u.templateCount; }, 0);
      const enabledTpls = units.reduce(function (s, u) { return s + u.enabledTemplateCount; }, 0);

      const headerHTML =
        '<div class="mb-card">' +
          '<div class="mb-card-head">' +
            '<h2 class="mb-card-title">🗂️ 단원 DB · 외부 앱 연동</h2>' +
            '<span class="mb-card-sub tnum">연동 활성 ' + enabledTpls + ' / ' + totalTpls + '유형</span>' +
          '</div>' +
          '<div style="font-size:12.5px;color:var(--ink-500);line-height:1.45;margin-bottom:10px;">' +
            '수학월드 등 다른 웹앱에서 불러갈 단원 문제의 <b>노출 여부·난이도·출현 가중치</b>를 조절하고 검수합니다.' +
          '</div>' +
          '<div class="mb-seg" style="margin-bottom:8px;">' +
            [1, 2, 3].map(function (g) {
              return '<button type="button" class="mb-seg-btn' + (grade === g ? ' is-active' : '') + '" data-ad-grade="' + g + '">' + g + '학년</button>';
            }).join('') +
          '</div>' +
          '<div class="st-filter-row">' +
            '<div class="st-chip-scroll">' +
              [['all', '전체 학기'], [sem1, '1학기'], [sem2, '2학기']].map(function (p) {
                return '<button type="button" class="mb-chip' + (ad.semester === p[0] ? ' is-selected' : '') + '" data-ad-sem="' + p[0] + '">' + p[1] + '</button>';
              }).join('') +
            '</div>' +
            '<div class="st-chip-scroll">' +
              [['all', '전체 Lv'], ['1', 'Lv.1'], ['2', 'Lv.2'], ['3', 'Lv.3'], ['4', 'Lv.4']].map(function (p) {
                return '<button type="button" class="mb-chip' + (ad.levelFilter === p[0] ? ' is-selected' : '') + '" data-ad-lvl="' + p[0] + '">' + p[1] + '</button>';
              }).join('') +
            '</div>' +
          '</div>' +
          '<div class="st-chip-scroll" style="margin-top:6px;">' +
            [['all', '전체 유형'], ['base', '기본만'], ['variant', '변형만'], ['misconception', '오개념만']].map(function (p) {
              return '<button type="button" class="mb-chip' + (ad.sourceFilter === p[0] ? ' is-selected' : '') + '" data-ad-src="' + p[0] + '">' + p[1] + '</button>';
            }).join('') +
          '</div>' +
        '</div>';

      let listHTML = '';
      if (!filteredUnits.length) {
        listHTML =
          '<div class="mb-card mb-empty-box"><div class="eb-ico">🚧</div>초등 ' + grade + '학년 단원 데이터는 확장 슬롯(`grades/g3/`)에 추가될 예정입니다.<br/>3학년 순수·원리 연산은 출제 탭에서 바로 사용할 수 있어요.</div>';
      } else {
        listHTML = filteredUnits.map(function (u) {
          const isOpen = ad.openUnitId === u.id;
          const visibleTpls = u.templates.filter(function (t) {
            if (ad.levelFilter !== 'all' && String(t.effectiveLevel) !== ad.levelFilter) return false;
            if (ad.sourceFilter === 'base' && t.variant) return false;
            if (ad.sourceFilter === 'variant' && !t.variant) return false;
            if (ad.sourceFilter === 'misconception' && !t.misconception) return false;
            return true;
          });

          const tplListHTML = !isOpen ? '' : (
            '<div class="ad-tpl-list">' +
              (visibleTpls.length
                ? visibleTpls.map(function (t) {
                    return (
                      '<div class="ad-tpl-row' + (!t.enabled ? ' is-disabled' : '') + '">' +
                        '<div class="ad-tpl-top">' +
                          '<div class="ad-tpl-id">' + esc(t.id) + '</div>' +
                          '<button type="button" class="ad-toggle' + (t.enabled ? ' is-on' : '') + '" data-tpl-toggle="' + esc(t.id) + '" data-tpl-cur="' + (t.enabled ? '1' : '0') + '">' + (t.enabled ? '연동 ON' : 'OFF') + '</button>' +
                        '</div>' +
                        '<div class="ad-tpl-tags">' +
                          '<span class="ad-tag">원본 Lv.' + t.baseLevel + '</span>' +
                          (t.variant ? '<span class="ad-tag is-var">변형</span>' : '') +
                          (t.misconception ? '<span class="ad-tag is-misc">오개념</span>' : '') +
                          (t.patternType ? '<span class="ad-tag">' + esc(t.patternType) + '</span>' : '') +
                        '</div>' +
                        '<div class="ad-tpl-controls">' +
                          '<div style="display:flex;gap:6px;align-items:center;">' +
                            '<select class="ad-mini-select" data-tpl-lvl="' + esc(t.id) + '" aria-label="외부 난이도">' +
                              [1, 2, 3, 4].map(function (lv) {
                                return '<option value="' + lv + '"' + (t.effectiveLevel === lv ? ' selected' : '') + '>외부 Lv.' + lv + '</option>';
                              }).join('') +
                            '</select>' +
                            '<select class="ad-mini-select" data-tpl-weight="' + esc(t.id) + '" aria-label="출현 빈도">' +
                              [1, 2, 3].map(function (w) {
                                return '<option value="' + w + '"' + (t.weight === w ? ' selected' : '') + '>빈도 ×' + w + '</option>';
                              }).join('') +
                            '</select>' +
                          '</div>' +
                          '<button type="button" class="mb-btn-soft mb-btn-sm" data-tpl-preview="' + esc(t.id) + '" data-tpl-unit="' + esc(u.id) + '">👁️ 검수</button>' +
                        '</div>' +
                      '</div>'
                    );
                  }).join('')
                : '<div class="mb-empty-box" style="padding:14px;">필터에 맞는 문제 유형이 없습니다.</div>') +
            '</div>'
          );

          return (
            '<section class="ad-unit-card">' +
              '<div class="ad-unit-head">' +
                '<button type="button" class="ad-unit-open-btn" data-ad-open-unit="' + esc(u.id) + '">' +
                  '<div class="ad-unit-title">' + (isOpen ? '▾ ' : '▸ ') + esc(u.semester + ' · ' + u.shortTitle) + '</div>' +
                  '<div class="ad-unit-sub tnum">연동 ' + u.enabledTemplateCount + ' / ' + u.templateCount + '유형 (필터 ' + visibleTpls.length + '건)</div>' +
                '</button>' +
                '<button type="button" class="ad-toggle' + (u.enabled ? ' is-on' : '') + '" data-unit-toggle="' + esc(u.id) + '" data-unit-cur="' + (u.enabled ? '1' : '0') + '">' + (u.enabled ? 'ON' : 'OFF') + '</button>' +
              '</div>' +
              tplListHTML +
            '</section>'
          );
        }).join('');
      }

      container.innerHTML = headerHTML + listHTML;

      // 이벤트 바인딩
      container.querySelectorAll('[data-ad-grade]').forEach(function (b) {
        b.addEventListener('click', function () {
          ad.grade = Number(b.getAttribute('data-ad-grade'));
          ad.semester = 'all';
          ad.openUnitId = '';
          persistAdminState();
          renderAdminTab(container, ctx);
        });
      });
      container.querySelectorAll('[data-ad-sem]').forEach(function (b) {
        b.addEventListener('click', function () { ad.semester = b.getAttribute('data-ad-sem'); persistAdminState(); renderAdminTab(container, ctx); });
      });
      container.querySelectorAll('[data-ad-lvl]').forEach(function (b) {
        b.addEventListener('click', function () { ad.levelFilter = b.getAttribute('data-ad-lvl'); persistAdminState(); renderAdminTab(container, ctx); });
      });
      container.querySelectorAll('[data-ad-src]').forEach(function (b) {
        b.addEventListener('click', function () { ad.sourceFilter = b.getAttribute('data-ad-src'); persistAdminState(); renderAdminTab(container, ctx); });
      });
      container.querySelectorAll('[data-ad-open-unit]').forEach(function (b) {
        b.addEventListener('click', function () {
          const uid = b.getAttribute('data-ad-open-unit');
          ad.openUnitId = ad.openUnitId === uid ? '' : uid;
          persistAdminState();
          renderAdminTab(container, ctx);
        });
      });

      container.querySelectorAll('[data-unit-toggle]').forEach(function (b) {
        b.addEventListener('click', function () {
          const uid = b.getAttribute('data-unit-toggle');
          const nextOn = b.getAttribute('data-unit-cur') !== '1';
          MathBank.state.setInteropOverride('units', uid, { enabled: nextOn });
          if (UI.showToast) UI.showToast(uid + ' 단원 외부 연동을 ' + (nextOn ? '켰습니다.' : '껐습니다.'));
        });
      });

      container.querySelectorAll('[data-tpl-toggle]').forEach(function (b) {
        b.addEventListener('click', function () {
          const tid = b.getAttribute('data-tpl-toggle');
          const nextOn = b.getAttribute('data-tpl-cur') !== '1';
          MathBank.state.setInteropOverride('templates', tid, { enabled: nextOn });
        });
      });

      container.querySelectorAll('[data-tpl-lvl]').forEach(function (sel) {
        sel.addEventListener('change', function () {
          const tid = sel.getAttribute('data-tpl-lvl');
          MathBank.state.setInteropOverride('templates', tid, { levelOverride: Number(sel.value) });
          if (UI.showToast) UI.showToast('외부 앱 난이도를 Lv.' + sel.value + '로 변경했습니다.');
        });
      });

      container.querySelectorAll('[data-tpl-weight]').forEach(function (sel) {
        sel.addEventListener('change', function () {
          const tid = sel.getAttribute('data-tpl-weight');
          MathBank.state.setInteropOverride('templates', tid, { weight: Number(sel.value) });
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
      container.innerHTML = '<div class="mb-card mb-empty-box">단원 목록을 불러오지 못했습니다: ' + esc((err && err.message) || '') + '</div>';
    });
  }

  UI.tabBankAdmin = { render: renderAdminTab };
})(window);
