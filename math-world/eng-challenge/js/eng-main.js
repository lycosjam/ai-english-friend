/* =========================================================
 * math-world/eng-challenge/js/eng-main.js
 * 4탭 전환 · 상단 하늘 헤더 동기화 · 멀티 가족 프로필/시트 설정 모달
 * ========================================================= */
(function (global) {
  'use strict';
  const EngApp = (global.EngApp = global.EngApp || {});

  let activeTab = 'levelup';

  const HERO_META = {
    self: {
      title: '자율학습',
      sub: '원하는 PACK 범위를 골라 플래시·시험·따라쓰기를 자유롭게 연습해요',
      svg: '<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 9h8M8 13h5M14 16l2 2 3-3"/></svg>'
    },
    review: {
      title: '복습 기록',
      sub: '학습 시 오답노트와 즐겨찾기한 단어들을 확인할 수 있습니다',
      svg: '<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c0 1.7 2.7 3 6 3s6-1.3 6-3v-5"/></svg>'
    }
  };

  function renderTopbar() {
    const st = EngApp.state.getState();
    const prof = EngApp.state.getProfile();
    const pack = EngApp.data.getPackByNo(prof.currentPack || 1);

    document.getElementById('top-profile-name').textContent = prof.name || '아이 1';
    document.getElementById('top-coin-val').textContent = String(prof.coins || 0);
    document.getElementById('top-heart-val').textContent = String(prof.hearts || 5);

    const syncDot = document.getElementById('top-sync-dot');
    const hasSheet = !!(st.sheetConfig && st.sheetConfig.csvUrl);
    syncDot.classList.toggle('is-sheet', hasSheet);
    syncDot.title = hasSheet ? '구글 시트 설정됨 (2단계 연동 예정)' : '내장 데이터 · 로컬 저장';

    const packCard = document.getElementById('top-pack-card');
    const hero = document.getElementById('top-hero-banner');
    const showPackCard = activeTab === 'levelup' || activeTab === 'book';

    packCard.classList.toggle('is-hidden', !showPackCard);
    hero.classList.toggle('is-hidden', showPackCard);

    if (showPackCard && pack) {
      document.getElementById('top-pack-lv').textContent = 'PACK ' + pack.packNo;
      document.getElementById('top-pack-title').textContent = 'PACK ' + pack.packNo + '. ' + pack.theme;
      document.getElementById('top-pack-words').textContent = pack.words.map(function (w) { return w.word; }).join(' · ');
    } else if (HERO_META[activeTab]) {
      document.getElementById('top-hero-title').textContent = HERO_META[activeTab].title;
      document.getElementById('top-hero-sub').textContent = HERO_META[activeTab].sub;
      document.getElementById('top-hero-badge').innerHTML = HERO_META[activeTab].svg;
    }
  }

  function refreshViews() {
    renderTopbar();
    EngApp.roadmap.render(document.getElementById('view-levelup'));
    EngApp.tabs.renderBook(document.getElementById('view-book'));
    EngApp.tabs.renderSelf(document.getElementById('view-self'));
    EngApp.tabs.renderReview(document.getElementById('view-review'));
  }

  function switchTab(tabName) {
    activeTab = tabName;
    document.querySelectorAll('.eng-nav-btn').forEach(function (btn) {
      const on = btn.getAttribute('data-tab') === tabName;
      btn.classList.toggle('active', on);
      btn.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    document.querySelectorAll('.eng-tab-view').forEach(function (sec) {
      sec.classList.toggle('active', sec.id === 'view-' + tabName);
    });
    renderTopbar();
    const sheet = document.getElementById('eng-main-sheet');
    if (sheet) sheet.scrollTop = 0;
  }

  function openSettingsModal() {
    const root = document.getElementById('eng-modal-root');
    if (!root) return;
    const st = EngApp.state.getState();
    const sc = st.sheetConfig || {};
    const esc = EngApp.state.esc;

    root.innerHTML =
      '<div class="eng-backdrop" id="cfg-backdrop">' +
        '<div class="eng-modal" role="dialog" aria-modal="true" aria-label="프로필 및 구글 시트 설정">' +
          '<div class="eng-modal-head">' +
            '<h2 class="eng-modal-title">프로필 · 시트 설정</h2>' +
            '<button type="button" class="eng-modal-close" id="cfg-close">✕</button>' +
          '</div>' +
          '<div class="eng-modal-body">' +
            '<div class="cfg-grp">' +
              '<label class="cfg-lbl">1. 학습 아이 선택</label>' +
              '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">' +
                '<button type="button" class="eng-btn ' + (st.activeProfile === 'p1' ? 'eng-btn-blue' : 'eng-btn-cream') + '" data-pick-prof="p1">' + esc(st.profiles.p1.name) + ' (첫째)</button>' +
                '<button type="button" class="eng-btn ' + (st.activeProfile === 'p2' ? 'eng-btn-blue' : 'eng-btn-cream') + '" data-pick-prof="p2">' + esc(st.profiles.p2.name) + ' (둘째)</button>' +
              '</div>' +
            '</div>' +
            '<div class="cfg-grp" style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">' +
              '<div><label class="cfg-lbl" for="cfg-p1">아이 1 이름</label><input id="cfg-p1" class="cfg-inp" value="' + esc(st.profiles.p1.name) + '" maxlength="12" /></div>' +
              '<div><label class="cfg-lbl" for="cfg-p2">아이 2 이름</label><input id="cfg-p2" class="cfg-inp" value="' + esc(st.profiles.p2.name) + '" maxlength="12" /></div>' +
            '</div>' +
            '<div class="cfg-grp">' +
              '<label class="cfg-lbl" for="cfg-csv">2. 가족별 단어장 구글 시트 CSV URL (선택)</label>' +
              '<input id="cfg-csv" type="url" class="cfg-inp" placeholder="비워두면 내장 초등 852단어로 자동 실행" value="' + esc(sc.csvUrl || '') + '" />' +
              '<div class="cfg-help">다른 가족도 각자 구글 시트 주소를 입력해 독립적으로 사용할 수 있습니다.</div>' +
            '</div>' +
            '<div class="cfg-grp">' +
              '<label class="cfg-lbl" for="cfg-gas">3. Apps Script 웹앱 URL (/exec · 선택)</label>' +
              '<input id="cfg-gas" type="url" class="cfg-inp" placeholder="https://script.google.com/macros/s/.../exec" value="' + esc(sc.webhookUrl || '') + '" />' +
            '</div>' +
            '<div class="cfg-grp">' +
              '<label class="cfg-lbl" for="cfg-rate">4. 발음 속도</label>' +
              '<select id="cfg-rate" class="self-select">' +
                '<option value="1.0"' + (Number(sc.ttsRate) >= 0.95 ? ' selected' : '') + '>1.0x (보통)</option>' +
                '<option value="0.85"' + (Number(sc.ttsRate) >= 0.75 && Number(sc.ttsRate) < 0.95 ? ' selected' : '') + '>0.85x (천천히 · 권장)</option>' +
                '<option value="0.65"' + (Number(sc.ttsRate) < 0.75 ? ' selected' : '') + '>0.65x (아주 천천히)</option>' +
              '</select>' +
            '</div>' +
            '<div class="cfg-grp">' +
              '<button type="button" class="eng-btn eng-btn-soft" id="cfg-reset-btn" style="width:100%;color:#E11D48;">현재 아이 테스트 진도 초기화</button>' +
            '</div>' +
          '</div>' +
          '<div class="eng-modal-foot">' +
            '<button type="button" class="eng-btn eng-btn-blue" id="cfg-save-btn" style="width:100%;">설정 저장</button>' +
          '</div>' +
        '</div>' +
      '</div>';

    let pickedProf = st.activeProfile;
    const close = function () { root.innerHTML = ''; };

    document.getElementById('cfg-close').addEventListener('click', close);
    document.getElementById('cfg-backdrop').addEventListener('click', function (e) {
      if (e.target === e.currentTarget) close();
    });

    root.querySelectorAll('[data-pick-prof]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        pickedProf = btn.getAttribute('data-pick-prof');
        root.querySelectorAll('[data-pick-prof]').forEach(function (b) {
          const on = b.getAttribute('data-pick-prof') === pickedProf;
          b.className = 'eng-btn ' + (on ? 'eng-btn-blue' : 'eng-btn-cream');
        });
      });
    });

    document.getElementById('cfg-reset-btn').addEventListener('click', function () {
      if (!global.confirm('현재 아이의 테스트 진행 기록을 초기화할까요?')) return;
      EngApp.state.resetCurrentProgress();
      close();
      refreshViews();
      EngApp.state.showToast('진행 기록을 초기화했어요');
    });

    document.getElementById('cfg-save-btn').addEventListener('click', function () {
      EngApp.state.updateSettings({
        activeProfile: pickedProf,
        p1Name: (document.getElementById('cfg-p1').value || '').trim() || '아이 1',
        p2Name: (document.getElementById('cfg-p2').value || '').trim() || '아이 2',
        sheetConfig: {
          csvUrl: (document.getElementById('cfg-csv').value || '').trim(),
          webhookUrl: (document.getElementById('cfg-gas').value || '').trim(),
          ttsRate: Number(document.getElementById('cfg-rate').value) || 0.85
        }
      });
      close();
      refreshViews();
      EngApp.state.showToast('설정을 저장했어요!', 'ok');
    });
  }

  function bindGlobalEvents() {
    document.querySelectorAll('.eng-nav-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        switchTab(btn.getAttribute('data-tab'));
      });
    });

    document.getElementById('btn-open-settings').addEventListener('click', openSettingsModal);

    document.getElementById('btn-scroll-current').addEventListener('click', function () {
      if (activeTab === 'book') {
        EngApp.tabs.scrollBookToPack(EngApp.state.getProfile().currentPack || 1);
      } else {
        EngApp.roadmap.scrollToCurrent();
      }
    });

    document.getElementById('btn-open-toc').addEventListener('click', function () {
      EngApp.roadmap.openTocModal(function (packNo) {
        if (activeTab === 'book') EngApp.tabs.scrollBookToPack(packNo);
        else EngApp.roadmap.scrollToPack(packNo);
      });
    });
  }

  function boot() {
    bindGlobalEvents();
    refreshViews();
    switchTab('levelup');
  }

  EngApp.main = {
    boot: boot,
    refreshViews: refreshViews,
    switchTab: switchTab
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})(window);
