/* =========================================================
   js/ui/settings-modal.js · 3탭 설정 모달(가족·아이 / 기기·음성 / 백업·관리) + 경량 프리셋 전용 모달
   - [개편] 기본 프리셋 3종(연산 · 연산+단원 · 단원) 기준 + 난이도별(Lv.1~4) 4줄 슬림 직접 수정 지원
   - [개편] 현재 출제 구성을 Lv.1~4 문항 수 포함 그대로 프리셋 저장(initialDraft) 지원
   - [개편] 설정 모달 3탭 구조화 + 기본 탭 라벨 '수학월드' 통일
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  const UI = (MathBank.ui = MathBank.ui || {});

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  const AVATARS = ['🦁', '🐻', '🐰', '🦊', '🐯', '🐼', '🐶', '🐱'];
  const RECIPE_ICONS = ['🧮', '⚡', '📘', '🎯', '🌱', '✏️', '🔥', '🏆', '💎', '☀️', '🔁', '🧩'];
  const LEVELS_FALLBACK = [
    { id: 1, name: '기본', color: '#10B981' },
    { id: 2, name: '유형', color: '#3B82F6' },
    { id: 3, name: '응용', color: '#F59E0B' },
    { id: 4, name: '심화', color: '#EC4899' }
  ];

  function getLevelsMeta() {
    return (MathBank.curriculum && Array.isArray(MathBank.curriculum.LEVELS))
      ? MathBank.curriculum.LEVELS
      : LEVELS_FALLBACK;
  }

  function normalizeLevelCounts(raw) {
    const src = (raw && typeof raw === 'object') ? raw : {};
    const out = { 1: 0, 2: 0, 3: 0, 4: 0 };
    [1, 2, 3, 4].forEach(function (lv) {
      const n = Math.floor(Number(src[lv] != null ? src[lv] : src[String(lv)]) || 0);
      out[lv] = Number.isFinite(n) ? Math.max(0, Math.min(20, n)) : 0;
    });
    return out;
  }

  function sumLevels(lc) {
    if (!lc) return 0;
    return Number(lc[1] || 0) + Number(lc[2] || 0) + Number(lc[3] || 0) + Number(lc[4] || 0);
  }

  function formatLevelsShort(lc) {
    const tags = { 1: '기', 2: '유', 3: '응', 4: '심' };
    const parts = [];
    [1, 2, 3, 4].forEach(function (lv) {
      const n = Number((lc && lc[lv]) || 0);
      if (n > 0) parts.push(tags[lv] + n);
    });
    return parts.join('·');
  }

  function inferUnitModeFromLevels(lc) {
    const c1 = Number((lc && lc[1]) || 0);
    const c2 = Number((lc && lc[2]) || 0);
    const c3 = Number((lc && lc[3]) || 0);
    const c4 = Number((lc && lc[4]) || 0);
    const tot = c1 + c2 + c3 + c4;
    if (tot <= 0) return 'review';
    if (c3 === 0 && c4 === 0 && c1 >= c2) return 'concept';
    if (c4 >= 2 && (c3 + c4) >= Math.ceil(tot * 0.6)) return 'miscTrap';
    if (c3 + c4 > c1 + c2) return 'apply';
    if (tot >= 12 && c1 > 0 && c2 > 0 && c3 > 0) return 'unitTest';
    return 'review';
  }

  function buildRecipeDesc(d) {
    const parts = [];
    const c = Number(d.calc || 0);
    const u = sumLevels(d.levelCounts);
    const w = Number(d.wrong || 0);
    if (c > 0) parts.push('연산 ' + c);
    if (u > 0) {
      const ls = formatLevelsShort(d.levelCounts);
      parts.push('단원 ' + u + (ls ? ' (' + ls + ')' : ''));
    }
    if (w > 0) parts.push('오답 ' + w);
    return parts.length ? parts.join(' · ') : '문항 없음';
  }

  /* =========================================================
     1) 경량 프리셋 전용 모달 (연산 수 · 단원 Lv.1~4 직접 조절 · 오답 수)
     ========================================================= */
  function openRecipeModal(opts) {
    opts = opts || {};
    const root = document.getElementById('modal-root');
    if (!root) return;

    let editingIdx = -1;
    let draft = null;
    let closed = false;

    if (opts.initialDraft && typeof opts.initialDraft === 'object') {
      const init = opts.initialDraft;
      editingIdx = 'new';
      const lc = init.levelCounts
        ? normalizeLevelCounts(init.levelCounts)
        : (Number(init.unit || 0) > 0
          ? normalizeLevelCounts(MathBank.curriculum && MathBank.curriculum.allocateStageLevelCounts
            ? MathBank.curriculum.allocateStageLevelCounts(init.unitMode || 'review', Number(init.unit || 0))
            : { 1: 2, 2: Math.max(0, Number(init.unit || 0) - 2), 3: 0, 4: 0 })
          : { 1: 0, 2: 0, 3: 0, 4: 0 });
      draft = {
        id: 'rc_' + Date.now().toString(36),
        ico: init.ico || '🎯',
        name: init.name || '내 학습 루틴',
        calc: Math.max(0, Math.min(24, Number(init.calc || 0))),
        calcStyle: 'mix',
        unit: sumLevels(lc),
        unitMode: init.unitMode || inferUnitModeFromLevels(lc),
        levelCounts: lc,
        includePaperOnly: true,
        includeConcept: !!init.includeConcept,
        wrong: Math.max(0, Math.min(12, Number(init.wrong || 0))),
        wrongMode: 'variant'
      };
    }

    function close(fromPopState) {
      if (closed) return;
      closed = true;
      root.innerHTML = '';
      if (UI.history && UI.history.unregisterModal) {
        UI.history.unregisterModal('recipes', !!fromPopState);
      }
      if (opts.onDone) opts.onDone();
    }

    if (UI.history && UI.history.registerModal) {
      UI.history.registerModal('recipes', close);
    }

    function startEdit(idx, recipes) {
      if (idx === 'new') {
        editingIdx = 'new';
        draft = {
          id: 'rc_' + Date.now().toString(36),
          ico: '🎯',
          name: '나만의 루틴',
          calc: 8,
          calcStyle: 'mix',
          unit: 8,
          unitMode: 'review',
          levelCounts: { 1: 2, 2: 4, 3: 2, 4: 0 },
          includePaperOnly: true,
          includeConcept: false,
          wrong: 0,
          wrongMode: 'variant'
        };
      } else {
        const src = recipes[idx];
        if (!src) return;
        editingIdx = idx;
        const lc = src.levelCounts
          ? normalizeLevelCounts(src.levelCounts)
          : (Number(src.unit || 0) > 0
            ? normalizeLevelCounts(MathBank.curriculum && MathBank.curriculum.allocateStageLevelCounts
              ? MathBank.curriculum.allocateStageLevelCounts(src.unitMode || 'review', Number(src.unit || 0))
              : { 1: 2, 2: Math.max(0, Number(src.unit || 0) - 2), 3: 0, 4: 0 })
            : { 1: 0, 2: 0, 3: 0, 4: 0 });
        draft = Object.assign({}, src, {
          calc: Math.max(0, Math.min(24, Number(src.calc || 0))),
          unit: sumLevels(lc),
          levelCounts: lc,
          wrong: Math.max(0, Math.min(12, Number(src.wrong || 0))),
          includeConcept: !!src.includeConcept
        });
      }
      render();
    }

    function renderEditorHTML() {
      if (editingIdx === -1 || !draft) return '';
      const d = draft;
      const lc = normalizeLevelCounts(d.levelCounts);
      d.levelCounts = lc;
      d.unit = sumLevels(lc);
      const levelsMeta = getLevelsMeta();

      const lvlRowsHTML = levelsMeta.map(function (lv) {
        const cnt = Number(lc[lv.id] || 0);
        return (
          '<div class="sb-lvl-row' + (cnt === 0 ? ' is-zero' : '') + '">' +
            '<div class="sb-lvl-left">' +
              '<span class="set-lvl-dot" style="background:' + lv.color + ';"></span>' +
              '<span class="sb-lvl-name">Lv.' + lv.id + ' ' + esc(lv.name) + '</span>' +
            '</div>' +
            '<div class="mb-stepper is-compact">' +
              '<button type="button" class="mb-step-btn" data-rcm-lvl="' + lv.id + ':-1">−</button>' +
              '<span class="mb-step-val tnum">' + cnt + '</span>' +
              '<button type="button" class="mb-step-btn" data-rcm-lvl="' + lv.id + ':+1">+</button>' +
            '</div>' +
          '</div>'
        );
      }).join('');

      return (
        '<div class="set-recipe-editor">' +
          '<div style="display:flex;align-items:center;justify-content:space-between;gap:6px;">' +
            '<span style="font-size:13.5px;font-weight:800;color:var(--brand-700);">' +
              (editingIdx === 'new' ? '✨ 새 프리셋 저장' : '✏️ 프리셋 수정') +
            '</span>' +
            '<span class="tnum" style="font-size:11.5px;color:var(--ink-500);font-weight:700;">' + esc(buildRecipeDesc(d)) + '</span>' +
          '</div>' +
          '<div class="mb-field">' +
            '<label for="rcm-name">프리셋 이름</label>' +
            '<input class="mb-input" id="rcm-name" type="text" maxlength="16" value="' + esc(d.name) + '" placeholder="예: 평일 연산+단원" />' +
          '</div>' +
          '<div class="mb-field">' +
            '<label>아이콘</label>' +
            '<div class="sb-chip-wrap">' +
              RECIPE_ICONS.map(function (ico) {
                return '<button type="button" class="mb-chip' + (d.ico === ico ? ' is-selected' : '') + '" data-rcm-ico="' + ico + '" style="min-height:32px;padding:0 9px;">' + ico + '</button>';
              }).join('') +
            '</div>' +
          '</div>' +
          '<div class="sb-row-between" style="padding-top:2px;">' +
            '<span class="sb-label">🧮 연산 문항 수</span>' +
            '<div class="mb-stepper">' +
              '<button type="button" class="mb-step-btn" data-rcm-step="calc:-2">−</button>' +
              '<span class="mb-step-val tnum">' + d.calc + '</span>' +
              '<button type="button" class="mb-step-btn" data-rcm-step="calc:+2">+</button>' +
            '</div>' +
          '</div>' +
          '<div class="sb-step-box" style="padding-top:4px;border-top:1px solid var(--border-subtle);">' +
            '<div class="sb-step-cap">' +
              '<span>📘 단원 난이도별 문항 수 (합계 ' + d.unit + '문항)</span>' +
              (d.unit > 0 ? '<button type="button" class="sb-text-btn" id="rcm-lvl-clear" style="min-height:22px;padding:0 4px;">0으로</button>' : '') +
            '</div>' +
            '<div class="sb-lvl-rows">' + lvlRowsHTML + '</div>' +
            (d.unit > 0
              ? '<button type="button" class="mb-chip' + (d.includeConcept ? ' is-selected' : '') + '" id="rcm-concept-toggle" style="min-height:32px;padding:0 10px;font-size:12px;align-self:flex-start;margin-top:2px;">' +
                  (d.includeConcept ? '✓ ' : '') + '단원·차시 개념박스 포함' +
                '</button>'
              : '') +
          '</div>' +
          '<div class="sb-row-between" style="padding-top:4px;border-top:1px solid var(--border-subtle);">' +
            '<span class="sb-label">🔁 오답 복습 수</span>' +
            '<div class="mb-stepper">' +
              '<button type="button" class="mb-step-btn" data-rcm-step="wrong:-1">−</button>' +
              '<span class="mb-step-val tnum">' + d.wrong + '</span>' +
              '<button type="button" class="mb-step-btn" data-rcm-step="wrong:+1">+</button>' +
            '</div>' +
          '</div>' +
          '<div style="font-size:11.5px;color:var(--ink-500);line-height:1.4;">※ 가로/세로·열 수·PDF 옵션 등 개인 설정은 프리셋을 눌러도 유지됩니다.</div>' +
          '<div class="set-btn-row">' +
            '<button type="button" class="mb-btn-surface" id="rcm-cancel">취소</button>' +
            '<button type="button" class="mb-btn-primary" id="rcm-save">프리셋 저장</button>' +
          '</div>' +
        '</div>'
      );
    }

    function render() {
      const recipes = MathBank.state.getRecipes ? MathBank.state.getRecipes() : [];
      const listHTML = recipes.map(function (rc, idx) {
        return (
          '<div class="set-child-row">' +
            '<div class="set-child-info">' +
              '<span style="font-size:20px;">' + esc(rc.ico) + '</span>' +
              '<div style="min-width:0;">' +
                '<div style="font-size:13.5px;font-weight:800;color:var(--ink-900);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">' + esc(rc.name) + '</div>' +
                '<div class="tnum" style="font-size:11.5px;color:var(--ink-500);">' + esc(rc.desc || buildRecipeDesc(rc)) + '</div>' +
              '</div>' +
            '</div>' +
            '<div style="display:flex;align-items:center;gap:5px;flex-shrink:0;">' +
              '<button type="button" class="mb-btn-soft mb-btn-sm" data-rcm-edit="' + idx + '">수정</button>' +
              (recipes.length > 1
                ? '<button type="button" class="mb-btn-danger-soft mb-btn-sm" data-rcm-del="' + idx + '">삭제</button>'
                : '') +
            '</div>' +
          '</div>'
        );
      }).join('');

      root.innerHTML =
        '<div class="mb-modal-backdrop" id="rcm-backdrop">' +
          '<div class="mb-modal-sheet" role="dialog" aria-modal="true" aria-label="프리셋 편집">' +
            '<div class="mb-modal-head">' +
              '<h2>🎯 학습 프리셋 편집</h2>' +
              '<button type="button" class="mb-icon-btn" id="rcm-close" aria-label="닫기">✕</button>' +
            '</div>' +
            '<div class="mb-modal-body">' +
              renderEditorHTML() +
              '<section class="set-section">' +
                '<h3 class="set-section-title">' +
                  '<span>저장된 프리셋 (' + recipes.length + '개)</span>' +
                  '<div style="display:flex;gap:5px;">' +
                    '<button type="button" class="mb-btn-soft mb-btn-sm" id="rcm-add">+ 추가</button>' +
                    '<button type="button" class="mb-btn-surface mb-btn-sm" id="rcm-reset">기본 3종</button>' +
                  '</div>' +
                '</h3>' +
                listHTML +
              '</section>' +
            '</div>' +
          '</div>' +
        '</div>';

      document.getElementById('rcm-close').addEventListener('click', function () { close(false); });
      document.getElementById('rcm-backdrop').addEventListener('click', function (e) {
        if (e.target.id === 'rcm-backdrop') close(false);
      });
      document.getElementById('rcm-add').addEventListener('click', function () {
        startEdit('new', recipes);
      });
      document.getElementById('rcm-reset').addEventListener('click', function () {
        if (!global.confirm || global.confirm('프리셋 목록을 기본값 3종(연산 · 연산+단원 · 단원)으로 되돌릴까요?')) {
          MathBank.state.resetRecipes();
          editingIdx = -1;
          draft = null;
          if (UI.showToast) UI.showToast('프리셋을 기본 3종으로 초기화했습니다.');
          render();
        }
      });

      root.querySelectorAll('[data-rcm-edit]').forEach(function (b) {
        b.addEventListener('click', function () {
          startEdit(Number(b.getAttribute('data-rcm-edit')), recipes);
        });
      });

      root.querySelectorAll('[data-rcm-del]').forEach(function (b) {
        b.addEventListener('click', function () {
          const idx = Number(b.getAttribute('data-rcm-del'));
          const next = recipes.slice();
          next.splice(idx, 1);
          MathBank.state.saveRecipes(next);
          editingIdx = -1;
          draft = null;
          if (UI.showToast) UI.showToast('프리셋을 삭제했습니다.');
          render();
        });
      });

      if (draft) {
        const nameInp = document.getElementById('rcm-name');
        if (nameInp) {
          nameInp.addEventListener('input', function () { draft.name = nameInp.value; });
        }
        root.querySelectorAll('[data-rcm-ico]').forEach(function (b) {
          b.addEventListener('click', function () {
            draft.ico = b.getAttribute('data-rcm-ico');
            render();
          });
        });
        root.querySelectorAll('[data-rcm-step]').forEach(function (b) {
          b.addEventListener('click', function () {
            const p = b.getAttribute('data-rcm-step').split(':');
            const k = p[0];
            const delta = Number(p[1]);
            if (k === 'calc') draft.calc = Math.max(0, Math.min(24, Number(draft.calc || 0) + delta));
            if (k === 'wrong') draft.wrong = Math.max(0, Math.min(12, Number(draft.wrong || 0) + delta));
            render();
          });
        });
        root.querySelectorAll('[data-rcm-lvl]').forEach(function (b) {
          b.addEventListener('click', function () {
            const p = b.getAttribute('data-rcm-lvl').split(':');
            const lv = Number(p[0]);
            const delta = Number(p[1]);
            const lc = normalizeLevelCounts(draft.levelCounts);
            const curTot = sumLevels(lc);
            if (delta > 0 && curTot >= 24) return;
            lc[lv] = Math.max(0, Math.min(20, lc[lv] + delta));
            draft.levelCounts = lc;
            draft.unit = sumLevels(lc);
            draft.unitMode = inferUnitModeFromLevels(lc);
            render();
          });
        });
        const lvlClearBtn = document.getElementById('rcm-lvl-clear');
        if (lvlClearBtn) {
          lvlClearBtn.addEventListener('click', function () {
            draft.levelCounts = { 1: 0, 2: 0, 3: 0, 4: 0 };
            draft.unit = 0;
            render();
          });
        }
        const conceptBtn = document.getElementById('rcm-concept-toggle');
        if (conceptBtn) {
          conceptBtn.addEventListener('click', function () {
            draft.includeConcept = !draft.includeConcept;
            render();
          });
        }
        document.getElementById('rcm-cancel').addEventListener('click', function () {
          editingIdx = -1;
          draft = null;
          render();
        });
        document.getElementById('rcm-save').addEventListener('click', function () {
          const nameVal = (document.getElementById('rcm-name').value || '').trim();
          draft.name = nameVal || '맞춤 프리셋';
          draft.levelCounts = normalizeLevelCounts(draft.levelCounts);
          draft.unit = sumLevels(draft.levelCounts);
          draft.unitMode = inferUnitModeFromLevels(draft.levelCounts);
          draft.desc = buildRecipeDesc(draft);
          const next = recipes.slice();
          if (editingIdx === 'new') next.push(draft);
          else next[editingIdx] = draft;
          MathBank.state.saveRecipes(next);
          const savedId = draft.id;
          editingIdx = -1;
          draft = null;
          if (UI.showToast) UI.showToast('프리셋을 저장했습니다.');
          if (typeof opts.onSaved === 'function') {
            opts.onSaved(savedId);
            close(false);
            return;
          }
          render();
        });
      }
    }

    render();
  }

  /* =========================================================
     2) 메인 설정 모달 (3탭: 가족·아이 / 기기·음성 / 백업·관리)
     ========================================================= */
  function openSettingsModal(opts) {
    opts = opts || {};
    const root = document.getElementById('modal-root');
    if (!root) return;

    const validTabs = ['family', 'device', 'data'];
    let activeSec = validTabs.indexOf(opts.initialTab) !== -1 ? opts.initialTab : 'family';
    let addingChild = false;
    let newAvatar = AVATARS[0];
    let busyCloud = false;
    let closed = false;

    function onVoicesChanged() {
      if (!closed && activeSec === 'device') render();
    }
    if (global.speechSynthesis && typeof global.speechSynthesis.addEventListener === 'function') {
      global.speechSynthesis.addEventListener('voiceschanged', onVoicesChanged);
    }

    function close(fromPopState) {
      if (closed) return;
      closed = true;
      if (global.speechSynthesis && typeof global.speechSynthesis.removeEventListener === 'function') {
        global.speechSynthesis.removeEventListener('voiceschanged', onVoicesChanged);
      }
      root.innerHTML = '';
      if (UI.history && UI.history.unregisterModal) {
        UI.history.unregisterModal('settings', !!fromPopState);
      }
      if (opts.onDone) opts.onDone();
    }

    if (UI.history && UI.history.registerModal) {
      UI.history.registerModal('settings', close);
    }

    function render() {
      const children = MathBank.state.getChildren();
      const activeChild = MathBank.state.getActiveChild ? MathBank.state.getActiveChild() : (children[0] || { id: 'p1', name: '아이 1' });
      const recipes = MathBank.state.getRecipes ? MathBank.state.getRecipes() : [];
      const device = MathBank.state.getDevice();
      const cloud = MathBank.cloud || null;
      const fctx = (cloud && cloud.getFamilyContext) ? cloud.getFamilyContext() : { configured: false, signedIn: false, familyId: 'local_guest' };
      const isCloud = !!(fctx.signedIn && fctx.familyId && fctx.familyId !== 'local_guest');
      const ttsCfg = (MathBank.speech && MathBank.speech.getLiveConfig) ? MathBank.speech.getLiveConfig() : null;

      let tabBodyHTML = '';

      if (activeSec === 'family') {
        const childrenHTML = children.map(function (c) {
          return (
            '<div class="set-child-row">' +
              '<div class="set-child-info">' +
                '<span style="font-size:20px;">' + esc(c.avatar || '🙂') + '</span>' +
                '<div>' +
                  '<div style="font-size:14px;font-weight:800;color:var(--ink-900);">' + esc(c.name) + ' <span style="font-size:11.5px;color:var(--ink-500);">(' + esc(c.id) + ')</span></div>' +
                  '<div style="font-size:12px;color:var(--ink-500);">초등 ' + c.grade + '학년</div>' +
                '</div>' +
              '</div>' +
              '<div style="display:flex;align-items:center;gap:5px;">' +
                '<select class="ad-mini-select" data-ch-grade="' + esc(c.id) + '" aria-label="학년">' +
                  [1, 2, 3].map(function (g) {
                    return '<option value="' + g + '"' + (Number(c.grade) === g ? ' selected' : '') + '>' + g + '학년</option>';
                  }).join('') +
                '</select>' +
                '<button type="button" class="mb-btn-surface mb-btn-sm" data-ch-rename="' + esc(c.id) + '">이름</button>' +
                (children.length > 1
                  ? '<button type="button" class="mb-btn-danger-soft mb-btn-sm" data-ch-archive="' + esc(c.id) + '">숨김</button>'
                  : '') +
              '</div>' +
            '</div>'
          );
        }).join('');

        const addChildFormHTML = !addingChild ? '' : (
          '<div class="mb-card" style="display:flex;flex-direction:column;gap:8px;box-shadow:none;">' +
            '<div class="mb-field">' +
              '<label for="set-new-name">아이 이름 (또는 별명)</label>' +
              '<input class="mb-input" id="set-new-name" type="text" placeholder="예: 아이 3" />' +
            '</div>' +
            '<div class="set-btn-row">' +
              '<select class="mb-input" id="set-new-grade">' +
                '<option value="1">초등 1학년</option>' +
                '<option value="2">초등 2학년</option>' +
                '<option value="3">초등 3학년</option>' +
              '</select>' +
              '<div class="st-chip-scroll">' +
                AVATARS.map(function (av) {
                  return '<button type="button" class="mb-chip' + (newAvatar === av ? ' is-selected' : '') + '" data-pick-av="' + av + '">' + av + '</button>';
                }).join('') +
              '</div>' +
            '</div>' +
            '<div class="set-btn-row">' +
              '<button type="button" class="mb-btn-surface" id="set-cancel-add">취소</button>' +
              '<button type="button" class="mb-btn-primary" id="set-confirm-add">아이 추가</button>' +
            '</div>' +
          '</div>'
        );

        const familyHTML = isCloud
          ? '<div style="font-size:13px;color:var(--ink-700);">연결됨: <b>' + esc(fctx.familyName || '우리 가족') + '</b> (' + esc(fctx.email) + ')</div>' +
            (fctx.joinCode
              ? '<div class="set-join-code-box">' +
                  '<div style="font-size:12px;font-weight:700;color:var(--brand-700);">배우자 폰 합류 코드 (24시간 유효)</div>' +
                  '<div class="set-join-code-num tnum">' + esc(fctx.joinCode) + '</div>' +
                  '<button type="button" class="mb-btn-soft mb-btn-sm" id="set-copy-code">📋 코드 복사</button>' +
                '</div>'
              : '') +
            '<div class="set-btn-row">' +
              '<button type="button" class="mb-btn-soft" id="set-issue-code"' + (busyCloud ? ' disabled' : '') + '>🔑 6자리 합류 코드 발급</button>' +
              '<button type="button" class="mb-btn-surface" id="set-sync-now"' + (busyCloud ? ' disabled' : '') + '>🔄 지금 동기화</button>' +
            '</div>' +
            '<button type="button" class="mb-btn-danger-soft mb-btn-block" id="set-sign-out">로그아웃 (로컬 모드 전환)</button>'
          : '<div style="font-size:13px;color:var(--ink-500);line-height:1.5;">현재 <b>로컬 체험 모드</b>입니다. 가족 공간을 연결하면 엄마·아빠 폰과 태블릿에서 출제·채점·통계가 실시간 동기화됩니다.</div>' +
            '<button type="button" class="mb-btn-primary mb-btn-block" id="set-open-onboarding">👨‍👩‍👧‍👦 구글 로그인 · 가족 연결하기</button>';

        tabBodyHTML =
          '<section class="set-section">' +
            '<h3 class="set-section-title"><span>👶 아이 프로필 (' + children.length + '명)</span>' +
              '<button type="button" class="mb-btn-soft mb-btn-sm" id="set-toggle-add">+ 아이 추가</button>' +
            '</h3>' +
            childrenHTML +
            addChildFormHTML +
          '</section>' +
          '<section class="set-section">' +
            '<h3 class="set-section-title">☁️ 가족 클라우드 동기화</h3>' +
            familyHTML +
          '</section>';
      } else if (activeSec === 'device') {
        const deviceVoices = (MathBank.speech && MathBank.speech.getDeviceVoices) ? MathBank.speech.getDeviceVoices() : [];
        const curDeviceVoice = (ttsCfg && ttsCfg.deviceVoice) || '';
        const hasSelectedInList = !curDeviceVoice || deviceVoices.some(function (v) {
          return v.uri === curDeviceVoice || v.name === curDeviceVoice;
        });
        const deviceVoiceOptionsHTML =
          '<option value=""' + (!curDeviceVoice ? ' selected' : '') + '>자동 선택 (추천 한국어 음성)</option>' +
          (!hasSelectedInList ? ('<option value="' + esc(curDeviceVoice) + '" selected>' + esc(curDeviceVoice) + '</option>') : '') +
          deviceVoices.map(function (v) {
            const isSel = curDeviceVoice && (v.uri === curDeviceVoice || v.name === curDeviceVoice);
            const label = v.name + (v.lang ? (' (' + v.lang + ')') : '');
            return '<option value="' + esc(v.uri) + '"' + (isSel ? ' selected' : '') + '>' + esc(label) + '</option>';
          }).join('');

        const ttsSectionHTML = !ttsCfg ? '' : (
          '<section class="set-section">' +
            '<h3 class="set-section-title">🔊 음성 읽어주기 (이 기기 설정)</h3>' +
            '<div class="mb-seg">' +
              [['auto', '자동 (키 있으면 Live)'], ['device', '기기 기본 음성만']].map(function (p) {
                return '<button type="button" class="mb-seg-btn' + (ttsCfg.engine === p[0] ? ' is-active' : '') + '" data-tts-eng="' + p[0] + '">' + p[1] + '</button>';
              }).join('') +
            '</div>' +
            '<div class="mb-field">' +
              '<label for="set-tts-device-voice">기기 기본 TTS 음성 선택</label>' +
              '<select class="mb-input" id="set-tts-device-voice">' +
                deviceVoiceOptionsHTML +
              '</select>' +
            '</div>' +
            '<div class="mb-field">' +
              '<label for="set-tts-key">Gemini Live API 키 (선택 · 이 기기 로컬에만 저장)</label>' +
              '<input class="mb-input" id="set-tts-key" type="password" placeholder="미입력 시 기기 기본 한국어 음성 자동 사용" value="' + esc(ttsCfg.apiKey || '') + '" />' +
            '</div>' +
            '<div class="set-btn-row">' +
              '<button type="button" class="mb-btn-surface mb-btn-sm" id="set-save-tts">음성 설정 저장</button>' +
              '<button type="button" class="mb-btn-soft mb-btn-sm" id="set-test-tts">🔊 테스트 재생</button>' +
            '</div>' +
          '</section>'
        );

        tabBodyHTML =
          '<section class="set-section">' +
            '<h3 class="set-section-title">📱 이 기기 & A4 인쇄 여백 보정</h3>' +
            '<div class="mb-field">' +
              '<label for="set-dev-alias">기기 별칭</label>' +
              '<input class="mb-input" id="set-dev-alias" type="text" value="' + esc(device.alias || '') + '" />' +
            '</div>' +
            '<div class="mb-field">' +
              '<label>앱 처음 열 때 기본 탭</label>' +
              '<div class="mb-seg">' +
                [['builder', '출제'], ['inapp', '인앱'], ['grading', '채점'], ['stats', '통계'], ['admin', '수학월드']].map(function (p) {
                  return '<button type="button" class="mb-seg-btn' + (device.defaultTab === p[0] ? ' is-active' : '') + '" data-dev-tab="' + p[0] + '" style="padding:0 6px;font-size:12px;">' + p[1] + '</button>';
                }).join('') +
              '</div>' +
            '</div>' +
            '<div class="sb-row-between" style="padding-top:2px;">' +
              '<span class="sb-label">A4 인쇄 여백 보정 (<span class="tnum">' + (device.printMarginMm >= 0 ? ('+' + device.printMarginMm) : device.printMarginMm) + 'mm</span>)</span>' +
              '<div class="mb-stepper">' +
                '<button type="button" class="mb-step-btn" data-margin-step="-1">−</button>' +
                '<span class="mb-step-val tnum">' + device.printMarginMm + '</span>' +
                '<button type="button" class="mb-step-btn" data-margin-step="+1">+</button>' +
              '</div>' +
            '</div>' +
            '<button type="button" class="mb-btn-surface mb-btn-sm" id="set-save-device">기기 별칭 저장</button>' +
          '</section>' +
          ttsSectionHTML;
      } else {
        tabBodyHTML =
          '<section class="set-section">' +
            '<h3 class="set-section-title">🎯 학습 프리셋 (' + recipes.length + '개)</h3>' +
            '<div style="font-size:12.5px;color:var(--ink-500);line-height:1.45;">출제 탭 상단의 빠른 학습 프리셋(연산 · 연산+단원 · 단원 등)을 추가·수정하거나 초기화할 수 있습니다.</div>' +
            '<button type="button" class="mb-btn-soft mb-btn-block" id="set-open-recipes">🎯 학습 프리셋 편집 열기</button>' +
          '</section>' +
          '<section class="set-section">' +
            '<h3 class="set-section-title">💾 백업 · 복원</h3>' +
            '<div class="set-btn-row">' +
              '<button type="button" class="mb-btn-soft" id="set-export-json">📤 JSON 백업 저장</button>' +
              '<button type="button" class="mb-btn-surface" id="set-import-json">📥 JSON 백업 복원</button>' +
            '</div>' +
            '<input type="file" id="set-import-file" accept=".json,application/json" style="display:none;" />' +
            '<button type="button" class="sb-text-btn" id="set-import-legacy" style="align-self:flex-start;padding-left:2px;">♻️ 기존 1·2학년 문제은행 오답 가져오기</button>' +
          '</section>' +
          '<section class="set-section">' +
            '<h3 class="set-section-title">🗑️ 아이별 데이터 초기화</h3>' +
            '<div style="font-size:12px;color:var(--ink-500);line-height:1.45;">현재 선택된 아이(<b>' + esc(activeChild.name) + '</b>)의 학습지·오답·통계 기록을 초기화합니다.</div>' +
            '<button type="button" class="mb-btn-danger-soft mb-btn-block" id="set-reset-active-child">🗑️ ' + esc(activeChild.name) + ' 학습지 · 오답 · 통계 초기화</button>' +
          '</section>';
      }

      root.innerHTML =
        '<div class="mb-modal-backdrop" id="set-backdrop">' +
          '<div class="mb-modal-sheet" role="dialog" aria-modal="true" aria-label="설정">' +
            '<div class="mb-modal-head">' +
              '<h2>⚙️ 설정</h2>' +
              '<button type="button" class="mb-icon-btn" id="set-close" aria-label="닫기">✕</button>' +
            '</div>' +
            '<div class="mb-modal-body">' +
              '<div class="mb-seg set-tab-seg">' +
                [['family', '👨‍👩‍👧‍👦 가족·아이'], ['device', '📱 기기·음성'], ['data', '💾 백업·관리']].map(function (p) {
                  return '<button type="button" class="mb-seg-btn' + (activeSec === p[0] ? ' is-active' : '') + '" data-set-tab="' + p[0] + '">' + p[1] + '</button>';
                }).join('') +
              '</div>' +
              tabBodyHTML +
            '</div>' +
          '</div>' +
        '</div>';

      document.getElementById('set-close').addEventListener('click', function () { close(false); });
      document.getElementById('set-backdrop').addEventListener('click', function (e) {
        if (e.target.id === 'set-backdrop') close(false);
      });

      root.querySelectorAll('[data-set-tab]').forEach(function (b) {
        b.addEventListener('click', function () {
          activeSec = b.getAttribute('data-set-tab') || 'family';
          addingChild = false;
          render();
        });
      });

      if (activeSec === 'family') {
        const toggleAddBtn = document.getElementById('set-toggle-add');
        if (toggleAddBtn) toggleAddBtn.addEventListener('click', function () { addingChild = !addingChild; render(); });

        root.querySelectorAll('[data-pick-av]').forEach(function (b) {
          b.addEventListener('click', function () {
            newAvatar = b.getAttribute('data-pick-av');
            render();
          });
        });

        const cancelAdd = document.getElementById('set-cancel-add');
        if (cancelAdd) cancelAdd.addEventListener('click', function () { addingChild = false; render(); });

        const confirmAdd = document.getElementById('set-confirm-add');
        if (confirmAdd) {
          confirmAdd.addEventListener('click', function () {
            const nm = (document.getElementById('set-new-name').value || '').trim();
            const gr = Number(document.getElementById('set-new-grade').value || 1);
            MathBank.state.addChild({ name: nm || ('아이 ' + (children.length + 1)), grade: gr, avatar: newAvatar });
            addingChild = false;
            if (UI.showToast) UI.showToast('새 아이 프로필을 추가했습니다.');
            render();
          });
        }

        root.querySelectorAll('[data-ch-grade]').forEach(function (sel) {
          sel.addEventListener('change', function () {
            MathBank.state.updateChild(sel.getAttribute('data-ch-grade'), { grade: Number(sel.value) });
            if (UI.showToast) UI.showToast('학년을 변경했습니다.');
            render();
          });
        });

        root.querySelectorAll('[data-ch-rename]').forEach(function (b) {
          b.addEventListener('click', function () {
            const cid = b.getAttribute('data-ch-rename');
            const cur = children.find(function (c) { return c.id === cid; });
            const nextName = global.prompt ? global.prompt('새 이름을 입력해 주세요:', (cur && cur.name) || '') : '';
            if (nextName && nextName.trim()) {
              MathBank.state.updateChild(cid, { name: nextName.trim() });
              render();
            }
          });
        });

        root.querySelectorAll('[data-ch-archive]').forEach(function (b) {
          b.addEventListener('click', function () {
            const cid = b.getAttribute('data-ch-archive');
            if (!global.confirm || global.confirm('이 아이 프로필을 목록에서 숨길까요? (기록은 유지됩니다)')) {
              MathBank.state.updateChild(cid, { archived: true });
              render();
            }
          });
        });

        const obBtn = document.getElementById('set-open-onboarding');
        if (obBtn) {
          obBtn.addEventListener('click', function () {
            closed = true;
            if (UI.history && UI.history.unregisterModal) UI.history.unregisterModal('settings', true);
            if (UI.onboardingModal) UI.onboardingModal.open({ onDone: function () { openSettingsModal(Object.assign({}, opts, { initialTab: 'family' })); } });
          });
        }

        const issueBtn = document.getElementById('set-issue-code');
        if (issueBtn && cloud) {
          issueBtn.addEventListener('click', function () {
            busyCloud = true;
            render();
            cloud.issueJoinCode().then(function () {
              busyCloud = false;
              if (UI.showToast) UI.showToast('6자리 합류 코드를 발급했습니다 (24시간 유효).');
              render();
            }).catch(function (err) {
              busyCloud = false;
              if (UI.showToast) UI.showToast((err && err.message) || '코드 발급 실패');
              render();
            });
          });
        }

        const copyCodeBtn = document.getElementById('set-copy-code');
        if (copyCodeBtn && fctx.joinCode) {
          copyCodeBtn.addEventListener('click', function () {
            if (global.navigator && global.navigator.clipboard) {
              global.navigator.clipboard.writeText(fctx.joinCode).then(function () {
                if (UI.showToast) UI.showToast('합류 코드 ' + fctx.joinCode + ' 복사 완료!');
              }).catch(function () {});
            }
          });
        }

        const syncBtn = document.getElementById('set-sync-now');
        if (syncBtn && cloud) {
          syncBtn.addEventListener('click', function () {
            busyCloud = true;
            render();
            cloud.syncAll().then(function () {
              busyCloud = false;
              if (UI.showToast) UI.showToast('클라우드 동기화를 완료했습니다.');
              render();
            }).catch(function () {
              busyCloud = false;
              if (UI.showToast) UI.showToast('동기화 중 오류가 발생했습니다.');
              render();
            });
          });
        }

        const signOutBtn = document.getElementById('set-sign-out');
        if (signOutBtn && cloud) {
          signOutBtn.addEventListener('click', function () {
            cloud.signOut().then(function () {
              if (UI.showToast) UI.showToast('로그아웃되었습니다.');
              render();
            });
          });
        }
      } else if (activeSec === 'device') {
        root.querySelectorAll('[data-dev-tab]').forEach(function (b) {
          b.addEventListener('click', function () {
            MathBank.state.updateDevice({ defaultTab: b.getAttribute('data-dev-tab') });
            render();
          });
        });

        root.querySelectorAll('[data-margin-step]').forEach(function (b) {
          b.addEventListener('click', function () {
            const next = Number(device.printMarginMm || 0) + Number(b.getAttribute('data-margin-step'));
            const updated = MathBank.state.updateDevice({ printMarginMm: next });
            if (UI.previewModal && UI.previewModal.applyPrintMarginOffset) {
              UI.previewModal.applyPrintMarginOffset(updated.printMarginMm);
            }
            render();
          });
        });

        const saveDevBtn = document.getElementById('set-save-device');
        if (saveDevBtn) {
          saveDevBtn.addEventListener('click', function () {
            const alias = (document.getElementById('set-dev-alias').value || '').trim();
            MathBank.state.updateDevice({ alias: alias });
            if (UI.showToast) UI.showToast('기기 별칭을 저장했습니다.');
            render();
          });
        }

        root.querySelectorAll('[data-tts-eng]').forEach(function (b) {
          b.addEventListener('click', function () {
            if (MathBank.speech) MathBank.speech.setLiveConfig({ engine: b.getAttribute('data-tts-eng') });
            render();
          });
        });

        const deviceVoiceSel = document.getElementById('set-tts-device-voice');
        if (deviceVoiceSel && MathBank.speech) {
          deviceVoiceSel.addEventListener('change', function () {
            MathBank.speech.setLiveConfig({ deviceVoice: deviceVoiceSel.value });
            if (UI.showToast) UI.showToast('기기 기본 TTS 음성을 변경했습니다.');
          });
        }

        const saveTtsBtn = document.getElementById('set-save-tts');
        if (saveTtsBtn && MathBank.speech) {
          saveTtsBtn.addEventListener('click', function () {
            const key = (document.getElementById('set-tts-key').value || '').trim();
            const devVoice = deviceVoiceSel ? deviceVoiceSel.value : '';
            MathBank.speech.setLiveConfig({ apiKey: key, deviceVoice: devVoice });
            if (UI.showToast) UI.showToast('이 기기의 음성 설정을 저장했습니다.');
            render();
          });
        }

        const testTtsBtn = document.getElementById('set-test-tts');
        if (testTtsBtn && MathBank.speech) {
          testTtsBtn.addEventListener('click', function () {
            const keyEl = document.getElementById('set-tts-key');
            const key = keyEl ? (keyEl.value || '').trim() : '';
            const devVoice = deviceVoiceSel ? deviceVoiceSel.value : '';
            MathBank.speech.setLiveConfig({ apiKey: key, deviceVoice: devVoice });
            MathBank.speech.speak('안녕하세요! 수학 문제은행 음성이 또렷하게 잘 들리나요?');
          });
        }
      } else {
        const openRecipesBtn = document.getElementById('set-open-recipes');
        if (openRecipesBtn) {
          openRecipesBtn.addEventListener('click', function () {
            closed = true;
            if (UI.history && UI.history.unregisterModal) UI.history.unregisterModal('settings', true);
            openRecipeModal({ onDone: opts.onDone });
          });
        }

        const expBtn = document.getElementById('set-export-json');
        if (expBtn) {
          expBtn.addEventListener('click', function () {
            MathBank.backup.exportFamilyJSON().then(function () {
              if (UI.showToast) UI.showToast('가족 백업 JSON을 내보냈습니다.');
            });
          });
        }

        const fileInput = document.getElementById('set-import-file');
        const impBtn = document.getElementById('set-import-json');
        if (impBtn && fileInput) {
          impBtn.addEventListener('click', function () { fileInput.click(); });
          fileInput.addEventListener('change', function (e) {
            const file = e.target.files && e.target.files[0];
            if (!file) return;
            const reader = new FileReader();
            reader.onload = function () {
              try {
                const res = MathBank.backup.importFamilyJSON(String(reader.result || ''), { mode: 'merge' });
                if (UI.showToast) UI.showToast('복원 완료! 학습지 ' + res.sheetsCount + '건 · 오답 ' + res.wrongNotesCount + '건 병합');
                render();
              } catch (err) {
                if (UI.showToast) UI.showToast((err && err.message) || '백업 파일을 읽을 수 없습니다.');
              }
            };
            reader.readAsText(file, 'utf-8');
          });
        }

        const legBtn = document.getElementById('set-import-legacy');
        if (legBtn) {
          legBtn.addEventListener('click', function () {
            const g1Child = children.find(function (c) { return Number(c.grade) === 1; });
            const g2Child = children.find(function (c) { return Number(c.grade) === 2; });
            const res = MathBank.state.importLegacyLocalStorage({
              1: g1Child ? g1Child.id : MathBank.state.getActiveChildId(),
              2: g2Child ? g2Child.id : MathBank.state.getActiveChildId()
            });
            if (UI.showToast) {
              UI.showToast(res.importedNotes > 0
                ? ('기존 문제은행 오답 ' + res.importedNotes + '건을 가져왔습니다.')
                : '이 브라우저에 저장된 기존 1·2학년 오답 기록이 없습니다.');
            }
          });
        }

        const resetChildBtn = document.getElementById('set-reset-active-child');
        if (resetChildBtn) {
          resetChildBtn.addEventListener('click', function () {
            const msg1 = '[' + activeChild.name + ']의 저장된 학습지, 오답노트, 통계 기록을 모두 초기화할까요?\n(되돌릴 수 없습니다.)';
            if (typeof global.confirm === 'function' && !global.confirm(msg1)) return;
            const msg2 = '정말로 [' + activeChild.name + ']의 모든 학습 기록을 삭제하시겠습니까?';
            if (typeof global.confirm === 'function' && !global.confirm(msg2)) return;
            if (MathBank.state && typeof MathBank.state.resetChildData === 'function') {
              MathBank.state.resetChildData(activeChild.id);
              if (UI.showToast) UI.showToast(activeChild.name + '의 학습지·오답·통계 기록을 초기화했습니다.');
              render();
            }
          });
        }
      }
    }

    render();
  }

  UI.settingsModal = {
    open: openSettingsModal,
    openRecipeModal: openRecipeModal
  };
})(window);
