/* =========================================================
   math-myth-1/js/myth-g1-ui.js
   1학년 월드맵 모달(11단원) + 홈/도감/자유복습 UI 최소 텍스트·링크 보정
   ========================================================= */
(function (global) {
  'use strict';
  const MythRPG = (global.MythRPG = global.MythRPG || {});

  // 1) 전체 지도 모달(11단원: 1-1 5단원 + 1-2 6단원) 오버라이드
  if (MythRPG.modals) {
    MythRPG.modals.openAtlasModal = function (currentUnitId, onSelectUnit) {
      const root = document.getElementById('myth-modal-root');
      if (!root) return;

      function close() {
        if (MythRPG.modals.close) MythRPG.modals.close();
        else root.innerHTML = '';
      }

      function buildSemGrid(sem, label) {
        const units = global.MathBank.curriculum.getUnitsBySemester(sem) || [];
        return (
          '<div class="atlas-sec">' +
            '<div class="atlas-sec-title">' + label + '</div>' +
            '<div class="atlas-grid">' +
              units.map(function (u) {
                const reg = MythRPG.data.getRegion(u.id);
                const clearedCnt = u.lessons.filter(function (l) { return MythRPG.state.isLessonCleared(l.id); }).length;
                const isUnitDone = MythRPG.state.isUnitCleared(u.id);
                const isCur = u.id === currentUnitId;
                const isTyphon = u.id === '1-2-u6';
                return (
                  '<button type="button" class="atlas-card' + (isCur ? ' is-cur' : '') + (isUnitDone ? ' is-done' : '') + (isTyphon ? ' is-final-boss' : '') + '" data-atlas-unit="' + u.id + '">' +
                    '<div class="ac-top">' +
                      '<span class="ac-code">' + reg.code + '</span>' +
                      '<span class="ac-prog">' + (isUnitDone ? '👑 정복!' : (clearedCnt + '/' + u.lessons.length + ' 차시')) + '</span>' +
                    '</div>' +
                    '<div class="ac-region">' + reg.regionName + '</div>' +
                    '<div class="ac-math">' + u.title + '</div>' +
                    '<div class="ac-hero">' +
                      '<span class="ac-hero-dot">' + (isTyphon ? '🌪️ 최종보스 티폰 · 👑×2' : ('👑 ' + reg.monster.bossName + ' · 황금×2')) + '</span>' +
                    '</div>' +
                  '</button>'
                );
              }).join('') +
            '</div>' +
          '</div>'
        );
      }

      root.innerHTML =
        '<div class="myth-modal-backdrop" id="at-backdrop">' +
          '<div class="myth-modal atlas-modal" role="dialog" aria-modal="true">' +
            '<div class="sm-head">' +
              '<h2>🗺️ 올림포스 11단원 월드맵 이동</h2>' +
              '<button type="button" class="modal-x-btn" id="at-close">✕</button>' +
            '</div>' +
            '<div class="sm-body atlas-body">' +
              buildSemGrid('1-1', '🌸 1학년 1학기 (1~5단원)') +
              buildSemGrid('1-2', '🍂 1학년 2학기 (1~6단원 · 최종 보스 티폰!)') +
            '</div>' +
          '</div>' +
        '</div>';

      const closeBtn = root.querySelector('#at-close');
      const backdrop = root.querySelector('#at-backdrop');
      if (closeBtn) closeBtn.addEventListener('click', close);
      if (backdrop) {
        backdrop.addEventListener('click', function (e) {
          if (e.target.id === 'at-backdrop') close();
        });
      }
      root.querySelectorAll('[data-atlas-unit]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          const uid = btn.getAttribute('data-atlas-unit');
          if (MythRPG.audio && MythRPG.audio.playTap) MythRPG.audio.playTap();
          close();
          if (typeof onSelectUnit === 'function') onSelectUnit(uid);
        });
      });
    };
  }

  // 2) 홈/모달 DOM 내 잔여 2학년 표기(학기 배지, 티폰 배지, 기본영웅 라벨, math-bank-2 링크) 보정
  function patchAppDOM() {
    const appRoot = document.getElementById('app-root');
    if (appRoot) {
      const s = MythRPG.state && MythRPG.state.get();
      const unitId = s && s.progress ? s.progress.unit : '1-1-u1';
      const unit = global.MathBank && global.MathBank.curriculum && global.MathBank.curriculum.getUnit(unitId);

      const semTag = appRoot.querySelector('.wmp-sem-tag');
      if (semTag && unit) {
        const expected = unit.semester + ' · ' + unit.num + '단원';
        if (semTag.textContent !== expected) semTag.textContent = expected;
      }

      const bossReward = appRoot.querySelector('.wmp-boss-reward');
      if (bossReward && unit) {
        const isFinal = unit.id === '1-2-u6';
        const isCleared = MythRPG.state.isUnitCleared(unit.id);
        if (isFinal && !bossReward.classList.contains('is-typhon')) {
          bossReward.classList.add('is-typhon');
        } else if (!isFinal && bossReward.classList.contains('is-typhon')) {
          bossReward.classList.remove('is-typhon');
        }
        const small = bossReward.querySelector('.wmp-br-txt small');
        if (small && !isCleared && isFinal && small.textContent !== '🌪️ 최종 보스 티폰') {
          small.textContent = '🌪️ 최종 보스 티폰';
        }
      }
    }

    const modalRoot = document.getElementById('myth-modal-root');
    if (modalRoot) {
      const bankLink = modalRoot.querySelector('a[href="../math-bank-2/"]');
      if (bankLink) {
        bankLink.setAttribute('href', '../math-bank-1/');
        bankLink.textContent = '기존 문제은행(math-bank-1) 열기 ↗';
      }

      const heraclesPill = modalRoot.querySelector('[data-hero-card="heracles"] .hdc-rar-pill');
      if (heraclesPill && heraclesPill.textContent !== '기본') {
        heraclesPill.textContent = '기본';
      }
      const apolloPill = modalRoot.querySelector('[data-hero-card="apollo_kid"] .hdc-rar-pill');
      if (apolloPill && apolloPill.textContent !== '일반') {
        apolloPill.textContent = '일반';
      }
    }
  }

  function startObserver() {
    patchAppDOM();
    const Observer = global.MutationObserver;
    if (!Observer) return;
    const obs = new Observer(patchAppDOM);
    const appRoot = document.getElementById('app-root');
    const modalRoot = document.getElementById('myth-modal-root');
    if (appRoot) obs.observe(appRoot, { childList: true, subtree: true });
    if (modalRoot) obs.observe(modalRoot, { childList: true, subtree: true });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', startObserver);
  } else {
    startObserver();
  }
})(window);
