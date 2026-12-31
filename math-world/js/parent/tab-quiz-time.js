/* =========================================================
 * js/parent/tab-quiz-time.js · 부모 설정 모달 [출제 / 시간] 탭 (패턴 A)
 * - WorldApp._parentTabs.quizTime 등록
 * ========================================================= */
(function (global) {
  'use strict';
  const WorldApp = (global.WorldApp = global.WorldApp || {});
  const parentTabs = (WorldApp._parentTabs = WorldApp._parentTabs || {});

  function renderQuizTab() {
    return '<div id="parent-quiz-settings-slot"></div>';
  }

  function renderTimeTab(ctx) {
    const playLimitMin = ctx.playLimitMin;
    const remainLabel = ctx.remainLabel;
    const mr = WorldApp.mergeRpg;
    let mergeHtml = '';
    if (mr && typeof mr.getPlayTimeStatus === 'function') {
      const ms = mr.getPlayTimeStatus();
      const mMin = ms.limitMin;
      const mRem = Math.floor(ms.remainSec / 60) + '분 ' + String(ms.remainSec % 60).padStart(2, '0') + '초 남음';
      mergeHtml =
        '<div class="ps-card">' +
        '<div class="ps-card-head"><span>⚔️ 영웅 합체(머지 RPG)</span><small>' + mRem + '</small></div>' +
        '<select class="stage-select" id="set-merge-play-limit">' +
        '<option value="10"' + (mMin === 10 ? ' selected' : '') + '>10분</option>' +
        '<option value="20"' + (mMin === 20 ? ' selected' : '') + '>20분 (기본)</option>' +
        '<option value="30"' + (mMin === 30 ? ' selected' : '') + '>30분</option>' +
        '<option value="45"' + (mMin === 45 ? ' selected' : '') + '>45분</option>' +
        '<option value="60"' + (mMin === 60 ? ' selected' : '') + '>60분</option>' +
        '<option value="120"' + (mMin === 120 ? ' selected' : '') + '>120분</option>' +
        '</select>' +
        '<button type="button" class="w-primary-btn ps-btn-fix" id="btn-reset-merge-play-time" style="width:100%;">🔄 머지 시간 초기화</button>' +
        '</div>';
    }
    return (
      '<div class="ps-card">' +
      '<div class="ps-card-head"><span>⏳ 월드맵 하루 시간</span><small>' + remainLabel + '</small></div>' +
      '<select class="stage-select" id="set-play-limit">' +
      '<option value="10"' + (playLimitMin === 10 ? ' selected' : '') + '>10분</option>' +
      '<option value="15"' + (playLimitMin === 15 ? ' selected' : '') + '>15분</option>' +
      '<option value="20"' + (playLimitMin === 20 ? ' selected' : '') + '>20분</option>' +
      '<option value="30"' + (playLimitMin === 30 ? ' selected' : '') + '>30분 (기본)</option>' +
      '<option value="45"' + (playLimitMin === 45 ? ' selected' : '') + '>45분</option>' +
      '<option value="60"' + (playLimitMin === 60 ? ' selected' : '') + '>60분</option>' +
      '<option value="0"' + (playLimitMin === 0 ? ' selected' : '') + '>무제한</option>' +
      '</select>' +
      '<button type="button" class="w-primary-btn is-blue ps-btn-fix" id="btn-reset-play-time" style="width:100%;">🔄 오늘 시간 초기화</button>' +
      '</div>' +
      mergeHtml
    );
  }

  function bindQuizTab(ctx) {
    const pqSlot = document.getElementById('parent-quiz-settings-slot');
    if (pqSlot && WorldApp.parentQuizUI && typeof WorldApp.parentQuizUI.mount === 'function') {
      WorldApp.parentQuizUI.mount(pqSlot, {
        profileId: ctx.activeId,
        profileName: ctx.profileName,
        onSaved: function (msg) {
          ctx.setStatusNotice(msg);
          ctx.onSettingsChanged();
          ctx.render();
        }
      });
    }
  }

  function bindTimeTab(ctx) {
    const profileName = ctx.profileName;

    const playLimitSel = document.getElementById('set-play-limit');
    if (playLimitSel) {
      playLimitSel.addEventListener('change', function (e) {
        const mins = WorldApp.state.setPlayLimitMinutes
          ? WorldApp.state.setPlayLimitMinutes(Number(e.target.value))
          : Number(e.target.value);
        ctx.setStatusNotice(mins <= 0 ? '⏳ 플레이 제한 시간을 무제한으로 변경했어요!' : '⏳ 플레이 제한 시간을 ' + mins + '분으로 변경했어요!');
        ctx.onSettingsChanged();
        ctx.render();
      });
    }
    const resetTimeBtn = document.getElementById('btn-reset-play-time');
    if (resetTimeBtn) {
      resetTimeBtn.addEventListener('click', function () {
        if (WorldApp.state.resetPlayTime) WorldApp.state.resetPlayTime();
        ctx.setStatusNotice('🔄 ' + profileName + '의 오늘 플레이 시간을 초기화했어요!');
        ctx.onSettingsChanged();
        ctx.render();
      });
    }
    const mergeLimitSel = document.getElementById('set-merge-play-limit');
    if (mergeLimitSel) {
      mergeLimitSel.addEventListener('change', function (e) {
        if (WorldApp.mergeRpg && WorldApp.mergeRpg.setPlayLimitMinutes) {
          const st = WorldApp.mergeRpg.setPlayLimitMinutes(Number(e.target.value));
          ctx.setStatusNotice('⚔️ 머지 RPG 제한 시간을 ' + st.limitMin + '분으로 변경했어요!');
          ctx.onSettingsChanged();
          ctx.render();
        }
      });
    }
    const resetMergeBtn = document.getElementById('btn-reset-merge-play-time');
    if (resetMergeBtn) {
      resetMergeBtn.addEventListener('click', function () {
        if (WorldApp.mergeRpg && WorldApp.mergeRpg.resetPlayTimer) {
          WorldApp.mergeRpg.resetPlayTimer();
          ctx.setStatusNotice('🔄 ' + profileName + '의 머지 RPG 시간을 초기화했어요!');
          ctx.onSettingsChanged();
          ctx.render();
        }
      });
    }
  }

  parentTabs.quizTime = {
    renderQuizTab: renderQuizTab,
    renderTimeTab: renderTimeTab,
    bindQuizTab: bindQuizTab,
    bindTimeTab: bindTimeTab
  };
})(window);
