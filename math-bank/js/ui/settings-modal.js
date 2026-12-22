/* =========================================================
   js/ui/settings-modal.js · 프리셋(레시피) 편집 · 아이 프로필 · 가족 6자리 코드 · 기기 여백 · 백업 · 데이터 관리 · TTS
   - 스마트폰 뒤로가기(History API) 닫기 지원
   - [개선] 통계 탭에서 제거한 아이별 데이터 초기화 기능을 설정 모달 내 데이터 관리 영역으로 안전 이동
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
  const RECIPE_ICONS = ['🌱', '✏️', '🔥', '🏆', '💎', '⚡', '☀️', '📘', '🔁', '🧮', '🎯', '🧩'];

  function openSettingsModal(opts) {
    opts = opts || {};
    const root = document.getElementById('modal-root');
    if (!root) return;

    let addingChild = false;
    let newAvatar = AVATARS[0];
    let busyCloud = false;
    let editingRecipeIdx = -1;
    let recipeDraft = null;
    let closed = false;

    function onVoicesChanged() {
      if (!closed) render();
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

    function ensureRecipeLevelCounts(d) {
      const cur = MathBank.curriculum;
      const mode = d.unitMode || 'review';
      const rawUnit = Math.max(0, Math.min(24, Math.floor(Number(d.unit || 0))));
      if (d.levelCounts && typeof d.levelCounts === 'object') {
        d.levelCounts = (cur && cur.normalizeLevelCounts)
          ? cur.normalizeLevelCounts(d.levelCounts)
          : {
              1: Math.max(0, Math.min(20, Math.floor(Number(d.levelCounts[1] || 0)))),
              2: Math.max(0, Math.min(20, Math.floor(Number(d.levelCounts[2] || 0)))),
              3: Math.max(0, Math.min(20, Math.floor(Number(d.levelCounts[3] || 0)))),
              4: Math.max(0, Math.min(20, Math.floor(Number(d.levelCounts[4] || 0))))
            };
      } else {
        d.levelCounts = (cur && cur.allocateStageLevelCounts)
          ? cur.allocateStageLevelCounts(mode, rawUnit)
          : { 1: 1, 2: Math.max(0, rawUnit - 1), 3: 0, 4: 0 };
      }
      d.unit = d.levelCounts[1] + d.levelCounts[2] + d.levelCounts[3] + d.levelCounts[4];
      if (d.includePaperOnly == null) d.includePaperOnly = true;
      return d;
    }

    function startEditRecipe(idx, recipes) {
      const cur = MathBank.curriculum;
      if (idx === 'new') {
        editingRecipeIdx = 'new';
        const initCounts = (cur && cur.allocateStageLevelCounts)
          ? cur.allocateStageLevelCounts('review', 8)
          : { 1: 1, 2: 5, 3: 2, 4: 0 };
        recipeDraft = {
          id: 'rc_' + Date.now().toString(36),
          ico: '🎯',
          name: '나만의 루틴',
          calc: 0,
          calcStyle: 'mix',
          unit: 8,
          unitMode: 'review',
          levelCounts: initCounts,
          includePaperOnly: true,
          includeConcept: false,
          wrong: 2,
          wrongMode: 'variant'
        };
      } else {
        const src = recipes[idx];
        if (!src) return;
        editingRecipeIdx = idx;
        recipeDraft = Object.assign({}, src, {
          levelCounts: src.levelCounts ? Object.assign({}, src.levelCounts) : null
        });
        ensureRecipeLevelCounts(recipeDraft);
      }
      render();
    }

    function renderRecipeEditorHTML() {
      if (editingRecipeIdx === -1 || !recipeDraft) return '';
      const d = ensureRecipeLevelCounts(recipeDraft);
      const levelsMeta = (MathBank.curriculum && Array.isArray(MathBank.curriculum.LEVELS))
        ? MathBank.curriculum.LEVELS
        : [
            { id: 1, name: '기본', color: '#10B981' },
            { id: 2, name: '유형', color: '#3B82F6' },
            { id: 3, name: '응용', color: '#F59E0B' },
            { id: 4, name: '심화', color: '#EC4899' }
          ];
      const lvlGridHTML = levelsMeta.map(function (lv) {
        const cnt = Number(d.levelCounts[lv.id] || 0);
        return (
          '<div class="set-lvl-cell' + (cnt === 0 ? ' is-zero' : '') + '">' +
          '<div class="set-lvl-head">' +
          '<span class="set-lvl-dot" style="background:' + lv.color + ';"></span>' +
          '<span class="set-lvl-name">Lv.' + lv.id + ' ' + esc(lv.name) + '</span>' +
          '</div>' +
          '<div class="mb-stepper is-compact">' +
          '<button type="button" class="mb-step-btn" data-rc-lvl="' + lv.id + ':-1">−</button>' +
          '<span class="mb-step-val tnum">' + cnt + '</span>' +
          '<button type="button" class="mb-step-btn" data-rc-lvl="' + lv.id + ':+1">+</button>' +
          '</div>' +
          '</div>'
        );
      }).join('');
      return (
        '<div class="set-recipe-editor">' +
        '<div style="font-size:13.5px;font-weight:800;color:var(--brand-700);">' +
        (editingRecipeIdx === 'new' ? '✨ 새 프리셋 추가' : '✏️ 프리셋 수정') +
        '</div>' +
        '<div class="mb-field">' +
        '<label>아이콘</label>' +
        '<div class="st-chip-scroll">' +
        RECIPE_ICONS.map(function (ico) {
          return '<button type="button" class="mb-chip' + (d.ico === ico ? ' is-selected' : '') + '" data-rc-ico="' + ico + '">' + ico + '</button>';
        }).join('') +
        '</div>' +
        '</div>' +
        '<div class="mb-field">' +
        '<label for="set-rc-name">프리셋 이름</label>' +
        '<input class="mb-input" id="set-rc-name" type="text" maxlength="16" value="' + esc(d.name) + '" placeholder="예: 평일 연산 루틴" />' +
        '</div>' +
        '<div class="sb-row-between" style="padding-top:2px;">' +
        '<span class="sb-label">🧮 연산 문항 수</span>' +
        '<div class="mb-stepper">' +
        '<button type="button" class="mb-step-btn" data-rc-step="calc:-2">−</button>' +
        '<span class="mb-step-val">' + d.calc + '</span>' +
        '<button type="button" class="mb-step-btn" data-rc-step="calc:+2">+</button>' +
        '</div>' +
        '</div>' +
        '<div class="mb-seg">' +
        [['mix', '연산 혼합'], ['horiz', '가로셈'], ['vert', '세로셈']].map(function (p) {
          return '<button type="button" class="mb-seg-btn' + (d.calcStyle === p[0] ? ' is-active' : '') + '" data-rc-cstyle="' + p[0] + '">' + p[1] + '</button>';
        }).join('') +
        '</div>' +
        '<div class="sb-row-between" style="padding-top:2px;">' +
        '<span class="sb-label">📘 단원 문항 수 <small style="color:var(--ink-500);font-weight:700;">(난이도 합계)</small></span>' +
        '<div class="mb-stepper">' +
        '<button type="button" class="mb-step-btn" data-rc-step="unit:-2">−</button>' +
        '<span class="mb-step-val tnum">' + d.unit + '</span>' +
        '<button type="button" class="mb-step-btn" data-rc-step="unit:+2">+</button>' +
        '</div>' +
        '</div>' +
        '<div class="sb-chip-wrap">' +
        [['concept', '🌱 1.개념'], ['review', '✏️ 2.유형'], ['apply', '🔥 3.응용'], ['unitTest', '🏆 4.평가'], ['miscTrap', '💎 5.심화']].map(function (p) {
          return '<button type="button" class="mb-chip' + (d.unitMode === p[0] ? ' is-selected' : '') + '" data-rc-umode="' + p[0] + '" style="min-height:32px;padding:0 10px;font-size:12px;">' + p[1] + '</button>';
        }).join('') +
        '</div>' +
        '<div class="set-lvl-box">' +
        '<div class="set-lvl-cap"><span>난이도별 문항 배분</span><span class="tnum">단계 선택 시 추천 비율 자동 입력</span></div>' +
        '<div class="set-lvl-grid">' + lvlGridHTML + '</div>' +
        '</div>' +
        '<div class="sb-chip-wrap">' +
        '<button type="button" class="mb-chip' + (d.includeConcept ? ' is-selected' : '') + '" id="set-rc-concept-toggle" style="min-height:32px;padding:0 10px;font-size:12px;">' + (d.includeConcept ? '✓ ' : '') + '단원·차시 개념박스 포함</button>' +
        '<button type="button" class="mb-chip' + (d.includePaperOnly !== false ? ' is-selected' : '') + '" id="set-rc-paper-toggle" style="min-height:32px;padding:0 10px;font-size:12px;">' + (d.includePaperOnly !== false ? '✓ ' : '') + 'PDF 전용 문항 포함</button>' +
        '</div>' +
        '<div class="sb-row-between" style="padding-top:2px;">' +
        '<span class="sb-label">🔁 오답 복습 수</span>' +
        '<div class="mb-stepper">' +
        '<button type="button" class="mb-step-btn" data-rc-step="wrong:-1">−</button>' +
        '<span class="mb-step-val">' + d.wrong + '</span>' +
        '<button type="button" class="mb-step-btn" data-rc-step="wrong:+1">+</button>' +
        '</div>' +
        '</div>' +
        '<div class="mb-seg">' +
        [['variant', '숫자 변형'], ['exact', '틀린 문제 그대로']].map(function (p) {
          return '<button type="button" class="mb-seg-btn' + (d.wrongMode === p[0] ? ' is-active' : '') + '" data-rc-wmode="' + p[0] + '">' + p[1] + '</button>';
        }).join('') +
        '</div>' +
        '<div class="set-btn-row">' +
        '<button type="button" class="mb-btn-surface" id="set-rc-cancel">취소</button>' +
        '<button type="button" class="mb-btn-primary" id="set-rc-save">프리셋 저장</button>' +
        '</div>' +
        '</div>'
      );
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

      const recipesListHTML = recipes.map(function (rc, idx) {
        return (
          '<div class="set-child-row">' +
          '<div class="set-child-info">' +
          '<span style="font-size:20px;">' + esc(rc.ico) + '</span>' +
          '<div style="min-width:0;">' +
          '<div style="font-size:13.5px;font-weight:800;color:var(--ink-900);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">' + esc(rc.name) + '</div>' +
          '<div class="tnum" style="font-size:11.5px;color:var(--ink-500);">' + esc(rc.desc) + '</div>' +
          '</div>' +
          '</div>' +
          '<div style="display:flex;align-items:center;gap:5px;flex-shrink:0;">' +
          '<button type="button" class="mb-btn-soft mb-btn-sm" data-rc-edit="' + idx + '">수정</button>' +
          (recipes.length > 1
            ? '<button type="button" class="mb-btn-danger-soft mb-btn-sm" data-rc-del="' + idx + '">삭제</button>'
            : '') +
          '</div>' +
          '</div>'
        );
      }).join('');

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
        '<h3 class="set-section-title">🔊 음성 읽어주기 (기기별 선택 설정)</h3>' +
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

      root.innerHTML =
        '<div class="mb-modal-backdrop" id="set-backdrop">' +
        '<div class="mb-modal-sheet" role="dialog" aria-modal="true" aria-label="설정">' +
        '<div class="mb-modal-head">' +
        '<h2>⚙️ 가족 · 프리셋 · 기기 설정</h2>' +
        '<button type="button" class="mb-icon-btn" id="set-close" aria-label="닫기">✕</button>' +
        '</div>' +
        '<div class="mb-modal-body">' +
        '<section class="set-section">' +
        '<h3 class="set-section-title">' +
        '<span>⚡ 1클릭 프리셋 편집 (' + recipes.length + '개)</span>' +
        '<div style="display:flex;gap:5px;">' +
        '<button type="button" class="mb-btn-soft mb-btn-sm" id="set-rc-add">+ 추가</button>' +
        '<button type="button" class="mb-btn-surface mb-btn-sm" id="set-rc-reset">초기화</button>' +
        '</div>' +
        '</h3>' +
        recipesListHTML +
        renderRecipeEditorHTML() +
        '</section>' +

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
        '</section>' +

        '<section class="set-section">' +
        '<h3 class="set-section-title">📱 이 기기 & A4 인쇄 여백 보정</h3>' +
        '<div class="mb-field">' +
        '<label for="set-dev-alias">기기 별칭</label>' +
        '<input class="mb-input" id="set-dev-alias" type="text" value="' + esc(device.alias || '') + '" />' +
        '</div>' +
        '<div class="mb-field">' +
        '<label>앱 처음 열 때 기본 탭</label>' +
        '<div class="mb-seg">' +
        [['builder', '출제'], ['inapp', '인앱풀기'], ['grading', '채점'], ['stats', '통계'], ['admin', 'DB']].map(function (p) {
          return '<button type="button" class="mb-seg-btn' + (device.defaultTab === p[0] ? ' is-active' : '') + '" data-dev-tab="' + p[0] + '">' + p[1] + '</button>';
        }).join('') +
        '</div>' +
        '</div>' +
        '<div class="sb-row-between" style="padding-top:2px;">' +
        '<span class="sb-label">A4 인쇄 여백 보정 (<span class="tnum">' + (device.printMarginMm >= 0 ? ('+' + device.printMarginMm) : device.printMarginMm) + 'mm</span>)</span>' +
        '<div class="mb-stepper">' +
        '<button type="button" class="mb-step-btn" data-margin-step="-1">−</button>' +
        '<span class="mb-step-val">' + device.printMarginMm + '</span>' +
        '<button type="button" class="mb-step-btn" data-margin-step="+1">+</button>' +
        '</div>' +
        '</div>' +
        '<button type="button" class="mb-btn-surface mb-btn-sm" id="set-save-device">기기 별칭 저장</button>' +
        '</section>' +

        '<section class="set-section">' +
        '<h3 class="set-section-title">💾 백업 · 복원 · 데이터 관리</h3>' +
        '<div class="set-btn-row">' +
        '<button type="button" class="mb-btn-soft" id="set-export-json">📤 JSON 백업 저장</button>' +
        '<button type="button" class="mb-btn-surface" id="set-import-json">📥 JSON 백업 복원</button>' +
        '</div>' +
        '<input type="file" id="set-import-file" accept=".json,application/json" style="display:none;" />' +
        '<button type="button" class="mb-btn-surface mb-btn-sm" id="set-import-legacy">♻️ 기존 1·2학년 문제은행 오답 가져오기</button>' +
        '<div style="border-top:1px dashed var(--border-strong);padding-top:9px;margin-top:2px;display:flex;flex-direction:column;gap:6px;">' +
        '<div style="font-size:11.5px;color:var(--ink-500);">현재 선택된 아이(<b>' + esc(activeChild.name) + '</b>)의 학습지·오답·통계 기록을 초기화합니다.</div>' +
        '<button type="button" class="mb-btn-danger-soft mb-btn-block" id="set-reset-active-child">🗑️ ' + esc(activeChild.name) + ' 학습지 · 오답 · 통계 초기화</button>' +
        '</div>' +
        '</section>' +

        ttsSectionHTML +
        '</div>' +
        '</div>' +
        '</div>';

      document.getElementById('set-close').addEventListener('click', function () { close(false); });
      document.getElementById('set-backdrop').addEventListener('click', function (e) {
        if (e.target.id === 'set-backdrop') close(false);
      });

      document.getElementById('set-rc-add').addEventListener('click', function () {
        startEditRecipe('new', recipes);
      });

      document.getElementById('set-rc-reset').addEventListener('click', function () {
        if (!global.confirm || global.confirm('1클릭 프리셋 목록을 기본값(5개)으로 되돌릴까요?')) {
          MathBank.state.resetRecipes();
          editingRecipeIdx = -1;
          recipeDraft = null;
          if (UI.showToast) UI.showToast('프리셋을 기본값으로 초기화했습니다.');
          render();
        }
      });

      root.querySelectorAll('[data-rc-edit]').forEach(function (b) {
        b.addEventListener('click', function () {
          startEditRecipe(Number(b.getAttribute('data-rc-edit')), recipes);
        });
      });

      root.querySelectorAll('[data-rc-del]').forEach(function (b) {
        b.addEventListener('click', function () {
          const idx = Number(b.getAttribute('data-rc-del'));
          const next = recipes.slice();
          next.splice(idx, 1);
          MathBank.state.saveRecipes(next);
          editingRecipeIdx = -1;
          recipeDraft = null;
          if (UI.showToast) UI.showToast('프리셋을 삭제했습니다.');
          render();
        });
      });

      if (recipeDraft) {
        const rcNameInput = document.getElementById('set-rc-name');
        if (rcNameInput) {
          rcNameInput.addEventListener('input', function () {
            recipeDraft.name = rcNameInput.value;
          });
        }
        root.querySelectorAll('[data-rc-ico]').forEach(function (b) {
          b.addEventListener('click', function () {
            recipeDraft.ico = b.getAttribute('data-rc-ico');
            render();
          });
        });
        root.querySelectorAll('[data-rc-step]').forEach(function (b) {
          b.addEventListener('click', function () {
            const p = b.getAttribute('data-rc-step').split(':');
            const k = p[0];
            const delta = Number(p[1]);
            if (k === 'calc') recipeDraft.calc = Math.max(0, Math.min(20, Number(recipeDraft.calc || 0) + delta));
            if (k === 'unit') {
              ensureRecipeLevelCounts(recipeDraft);
              const nextUnit = Math.max(0, Math.min(24, Number(recipeDraft.unit || 0) + delta));
              recipeDraft.levelCounts = (MathBank.curriculum && MathBank.curriculum.rescaleLevelCounts)
                ? MathBank.curriculum.rescaleLevelCounts(recipeDraft.levelCounts, nextUnit, recipeDraft.unitMode || 'review')
                : { 1: 0, 2: nextUnit, 3: 0, 4: 0 };
              recipeDraft.unit = nextUnit;
            }
            if (k === 'wrong') recipeDraft.wrong = Math.max(0, Math.min(12, Number(recipeDraft.wrong || 0) + delta));
            render();
          });
        });
        root.querySelectorAll('[data-rc-lvl]').forEach(function (b) {
          b.addEventListener('click', function () {
            ensureRecipeLevelCounts(recipeDraft);
            const p = b.getAttribute('data-rc-lvl').split(':');
            const lvl = Number(p[0]);
            const delta = Number(p[1]);
            const curVal = Number(recipeDraft.levelCounts[lvl] || 0);
            const curTotal = recipeDraft.levelCounts[1] + recipeDraft.levelCounts[2] + recipeDraft.levelCounts[3] + recipeDraft.levelCounts[4];
            let nextVal = Math.max(0, Math.min(20, curVal + delta));
            if (delta > 0 && curTotal >= 24) return;
            recipeDraft.levelCounts[lvl] = nextVal;
            recipeDraft.unit = recipeDraft.levelCounts[1] + recipeDraft.levelCounts[2] + recipeDraft.levelCounts[3] + recipeDraft.levelCounts[4];
            render();
          });
        });
        root.querySelectorAll('[data-rc-cstyle]').forEach(function (b) {
          b.addEventListener('click', function () { recipeDraft.calcStyle = b.getAttribute('data-rc-cstyle'); render(); });
        });
        root.querySelectorAll('[data-rc-umode]').forEach(function (b) {
          b.addEventListener('click', function () {
            const m = b.getAttribute('data-rc-umode');
            recipeDraft.unitMode = m;
            recipeDraft.includeConcept = (m === 'concept');
            const curUnit = Number(recipeDraft.unit || 0) > 0 ? Number(recipeDraft.unit) : 8;
            if (MathBank.curriculum && typeof MathBank.curriculum.allocateStageLevelCounts === 'function') {
              recipeDraft.levelCounts = MathBank.curriculum.allocateStageLevelCounts(m, curUnit);
              recipeDraft.unit = curUnit;
            }
            const prof = (MathBank.curriculum && typeof MathBank.curriculum.getStageProfile === 'function')
              ? MathBank.curriculum.getStageProfile(m)
              : null;
            if (prof) recipeDraft.miscRatio = prof.miscRatio;
            render();
          });
        });
        const rcConceptBtn = document.getElementById('set-rc-concept-toggle');
        if (rcConceptBtn) {
          rcConceptBtn.addEventListener('click', function () {
            recipeDraft.includeConcept = !recipeDraft.includeConcept;
            render();
          });
        }
        const rcPaperBtn = document.getElementById('set-rc-paper-toggle');
        if (rcPaperBtn) {
          rcPaperBtn.addEventListener('click', function () {
            recipeDraft.includePaperOnly = !(recipeDraft.includePaperOnly !== false);
            render();
          });
        }
        root.querySelectorAll('[data-rc-wmode]').forEach(function (b) {
          b.addEventListener('click', function () { recipeDraft.wrongMode = b.getAttribute('data-rc-wmode'); render(); });
        });
        document.getElementById('set-rc-cancel').addEventListener('click', function () {
          editingRecipeIdx = -1;
          recipeDraft = null;
          render();
        });
        document.getElementById('set-rc-save').addEventListener('click', function () {
          const nameVal = (document.getElementById('set-rc-name').value || '').trim();
          recipeDraft.name = nameVal || '맞춤 프리셋';
          const next = recipes.slice();
          if (editingRecipeIdx === 'new') next.push(recipeDraft);
          else next[editingRecipeIdx] = recipeDraft;
          MathBank.state.saveRecipes(next);
          editingRecipeIdx = -1;
          recipeDraft = null;
          if (UI.showToast) UI.showToast('프리셋을 저장했습니다.');
          render();
        });
      }

      document.getElementById('set-toggle-add').addEventListener('click', function () {
        addingChild = !addingChild;
        render();
      });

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
          if (UI.onboardingModal) UI.onboardingModal.open({ onDone: function () { openSettingsModal(opts); } });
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

      document.getElementById('set-save-device').addEventListener('click', function () {
        const alias = (document.getElementById('set-dev-alias').value || '').trim();
        MathBank.state.updateDevice({ alias: alias });
        if (UI.showToast) UI.showToast('기기 별칭을 저장했습니다.');
        render();
      });

      document.getElementById('set-export-json').addEventListener('click', function () {
        MathBank.backup.exportFamilyJSON().then(function () {
          if (UI.showToast) UI.showToast('가족 백업 JSON을 내보냈습니다.');
        });
      });

      const fileInput = document.getElementById('set-import-file');
      document.getElementById('set-import-json').addEventListener('click', function () {
        if (fileInput) fileInput.click();
      });
      if (fileInput) {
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

      document.getElementById('set-import-legacy').addEventListener('click', function () {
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
          MathBank.speech.speak('안녕하세요! 수학 문제은행 음성이 또렷하게 잘 들리나요?', true);
        });
      }
    }

    render();
  }

  UI.settingsModal = {
    open: openSettingsModal
  };
})(window);
