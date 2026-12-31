/* =========================================================
 * js/parent-settings.js · 부모 확인 게이트 & 부모님 관리 설정 모달 (퍼사드)
 * - 하위 모듈 (패턴 A): js/parent/tab-quiz-time.js, tab-audio-profile.js, tab-admin-cloud.js
 * - 상단 아이 선택 바 + 4개 심플 탭 (📚 출제 / ⏳ 시간 / 🔊 소리 / 🧰 관리)
 * - WorldApp.shop.openParentGateModal / WorldApp.shop.openSettingsModal 등록 보존
 * ========================================================= */
(function (global) {
  'use strict';
  const WorldApp = (global.WorldApp = global.WorldApp || {});
  const shop = (WorldApp.shop = WorldApp.shop || {});
  const parentTabs = (WorldApp._parentTabs = WorldApp._parentTabs || {});

  function getModalRoot() {
    if (typeof shop._getModalRoot === 'function') return shop._getModalRoot();
    return document.getElementById('world-modal-root');
  }

  function injectTabStyles() {
    if (typeof document === 'undefined' || document.getElementById('mw-parent-settings-tab-style')) return;
    const st = document.createElement('style');
    st.id = 'mw-parent-settings-tab-style';
    st.textContent = [
      '.ps-child-bar { display:flex; flex-wrap:wrap; gap:6px; margin-bottom:10px; }',
      '.ps-child-pill { flex:1 1 auto; min-width:86px; min-height:40px; padding:6px 10px; border-radius:11px; border:1.5px solid #CBD5E1; background:#FFFFFF; color:#334155; font-size:12.5px; font-weight:800; cursor:pointer; display:inline-flex; align-items:center; justify-content:center; gap:5px; line-height:1.2; }',
      '.ps-child-pill small { font-size:10.5px; opacity:0.8; font-weight:700; }',
      '.ps-child-pill.is-active { background:#2563EB; border-color:#1D4ED8; color:#FFFFFF; }',
      '.ps-tab-bar { display:grid; grid-template-columns:repeat(4,1fr); gap:5px; margin-bottom:12px; padding:4px; border-radius:12px; background:#E2E8F0; }',
      '.ps-tab-btn { min-height:38px; padding:5px 2px; border:none; border-radius:9px; background:transparent; color:#475569; font-size:12.5px; font-weight:800; cursor:pointer; }',
      '.ps-tab-btn.is-active { background:#FFFFFF; color:#1D4ED8; box-shadow:0 1px 4px rgba(15,23,42,0.12); }',
      '.ps-notice { padding:8px 10px; border-radius:10px; background:#DCFCE7; border:1px solid #86EFAC; color:#166534; font-size:12.5px; font-weight:800; text-align:center; margin-bottom:10px; }',
      '.ps-card { background:#FFFFFF; border:1px solid #E2E8F0; border-radius:12px; padding:12px; margin-bottom:10px; display:flex; flex-direction:column; gap:8px; }',
      '.ps-card-head { display:flex; align-items:center; justify-content:space-between; gap:8px; font-size:13.5px; font-weight:800; color:#0F172A; }',
      '.ps-card-head small { font-size:11.5px; font-weight:800; color:#0369A1; }',
      '.ps-acc { background:#FFFFFF; border:1px solid #E2E8F0; border-radius:12px; padding:8px 12px; margin-bottom:8px; }',
      '.ps-acc > summary { min-height:38px; display:flex; align-items:center; justify-content:space-between; gap:8px; font-size:13.5px; font-weight:800; color:#0F172A; cursor:pointer; list-style:none; }',
      '.ps-acc > summary::-webkit-details-marker { display:none; }',
      '.ps-acc-body { padding-top:10px; border-top:1px dashed #E2E8F0; display:flex; flex-direction:column; gap:8px; }',
      '.ps-btn-fix { white-space:normal !important; word-break:keep-all; line-height:1.25; font-size:13px !important; padding:10px 8px !important; }',
      '.ps-row-2 { display:grid; grid-template-columns:1fr 1fr; gap:8px; }',
      '.ps-row-3 { display:grid; grid-template-columns:repeat(3,1fr); gap:6px; }',
      '.ps-cloud-box { background:#F8FAFC; border:1px solid #E2E8F0; border-radius:10px; padding:9px 10px; display:flex; flex-direction:column; gap:5px; font-size:12px; color:#334155; line-height:1.4; }',
      '.ps-cloud-row { display:flex; align-items:center; justify-content:space-between; gap:6px; flex-wrap:wrap; }',
      '.ps-cloud-meta { font-size:11.5px; color:#475569; word-break:keep-all; }',
      '.ps-cloud-meta strong { color:#0F172A; }',
      '.ps-cloud-mini-btn { padding:4px 8px; border-radius:8px; border:1px solid #CBD5E1; background:#FFFFFF; color:#334155; font-size:11.5px; font-weight:800; cursor:pointer; }',
      '.ps-seg-btn { min-height:44px; padding:6px 4px; border-radius:10px; border:1.5px solid #CBD5E1; background:#F8FAFC; color:#334155; font-size:12px; font-weight:800; line-height:1.25; word-break:keep-all; cursor:pointer; }',
      '.ps-seg-btn.is-active { background:#DC2626; border-color:#B91C1C; color:#FFFFFF; box-shadow:0 2px 6px rgba(220,38,38,0.22); }',
      '.ps-seg-btn.is-active.is-off { background:#475569; border-color:#334155; box-shadow:none; }',
      '.ps-xmas-status { display:flex; align-items:center; justify-content:space-between; gap:8px; background:#FEF2F2; border:1px solid #FECACA; border-radius:10px; padding:8px 10px; font-size:12.5px; font-weight:800; color:#7F1D1D; }'
    ].join('\n');
    document.head.appendChild(st);
  }

  /* ===================== 1. 부모 확인 게이트 (설정 입장 전 곱셈 문제) ===================== */
  const PARENT_GATE_POOL = [
    { a: 12, b: 4 }, { a: 13, b: 4 }, { a: 14, b: 3 }, { a: 15, b: 3 },
    { a: 16, b: 3 }, { a: 17, b: 3 }, { a: 18, b: 3 }, { a: 19, b: 3 },
    { a: 14, b: 4 }, { a: 15, b: 4 }, { a: 16, b: 4 }, { a: 12, b: 6 },
    { a: 13, b: 5 }, { a: 14, b: 5 }, { a: 12, b: 7 }, { a: 13, b: 6 },
    { a: 17, b: 4 }, { a: 18, b: 4 }
  ];

  function makeParentQuiz() {
    const p = PARENT_GATE_POOL[Math.floor(Math.random() * PARENT_GATE_POOL.length)];
    const ans = p.a * p.b;
    const set = {};
    set[ans] = true;
    const deltas = [-12, -10, -8, -6, -4, -3, 3, 4, 6, 8, 10, 12];
    const choices = [ans];
    while (choices.length < 4) {
      const d = deltas[Math.floor(Math.random() * deltas.length)];
      const cand = ans + d;
      if (cand > 15 && !set[cand]) { set[cand] = true; choices.push(cand); }
    }
    for (let i = choices.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = choices[i]; choices[i] = choices[j]; choices[j] = tmp;
    }
    return { expr: p.a + ' × ' + p.b + ' = ?', ans: ans, choices: choices };
  }

  function openParentGateModal(opts) {
    opts = opts || {};
    const onPassed = opts.onPassed || function () {};
    const onCancel = opts.onCancel || function () {};
    const root = getModalRoot();
    let quiz = makeParentQuiz();
    let errText = '';

    function render() {
      root.innerHTML =
        '<div class="w-backdrop">' +
        '<div class="w-modal gate-modal" style="max-width:390px;" role="dialog" aria-modal="true" aria-label="부모님 확인">' +
        '<div class="w-modal-head">' +
        '<h2 class="w-modal-title">🔒 부모님 확인</h2>' +
        '<button type="button" class="w-close-btn" id="pg-close">✕</button>' +
        '</div>' +
        '<div class="w-modal-body">' +
        '<div class="result-box">' +
        '<div style="font-size:14px;font-weight:800;color:#475569;">설정 메뉴는 부모님 전용이에요.<br/>아래 곱셈의 정답을 눌러 입장해 주세요.</div>' +
        '<div class="pg-expr">' + quiz.expr + '</div>' +
        (errText ? '<div style="color:#DC2626;font-weight:800;font-size:13px;">' + errText + '</div>' : '') +
        '<div class="pg-choices">' +
        quiz.choices.map(function (c) {
          return '<button type="button" class="pg-choice-btn" data-ans="' + c + '">' + c + '</button>';
        }).join('') +
        '</div>' +
        '</div>' +
        '</div>' +
        '</div>' +
        '</div>';

      document.getElementById('pg-close').addEventListener('click', function () {
        root.innerHTML = '';
        onCancel();
      });

      root.querySelectorAll('.pg-choice-btn').forEach(function (b) {
        b.addEventListener('click', function () {
          const v = Number(b.getAttribute('data-ans'));
          if (v === quiz.ans) {
            if (global.MathBank && global.MathBank.sound) global.MathBank.sound.playPop();
            root.innerHTML = '';
            onPassed();
          } else {
            if (global.MythRPG && global.MythRPG.audio) global.MythRPG.audio.playGentleWrong();
            errText = '앗, 틀렸어요! 새 문제로 다시 확인해 주세요.';
            quiz = makeParentQuiz();
            render();
          }
        });
      });
    }
    render();
  }

  function escAttr(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/"/g, '&quot;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  /* ===================== 2. 부모님 설정 모달 (4탭 단순화 퍼사드) ===================== */
  function openSettingsModal(opts) {
    opts = opts || {};
    const onBeforeProfileSwitch = opts.onBeforeProfileSwitch || opts.onBeforeGradeSwitch || function () {};
    const onProfileSwitch = opts.onProfileSwitch || opts.onGradeSwitch || function () {};
    const onProfileRenamed = opts.onProfileRenamed || function () {};
    const onSnapshotRestored = opts.onSnapshotRestored || function () {};
    const onEquipmentReset = opts.onEquipmentReset || function () {};
    const onSettingsChanged = opts.onSettingsChanged || function () {};
    const onPlaygroundDataChanged = opts.onPlaygroundDataChanged || function () {};
    const onChristmasModeChanged = opts.onChristmasModeChanged || function () {};
    const onChristmasResetToday = opts.onChristmasResetToday || function () {};
    const onChristmasSummonTest = opts.onChristmasSummonTest || function () {};
    const onTownLockChanged = opts.onTownLockChanged || function () {};
    const onTestTown = opts.onTestTown || function () {};
    const onClosed = opts.onClosed || function () {};
    const root = getModalRoot();

    injectTabStyles();

    let activeTab = 'quiz'; // 'quiz' | 'time' | 'sound' | 'manage'
    let statusNotice = '';
    const openAcc = { cloud: true, town: true, profile: true, christmas: true, equip: false, backup: false, tts: false };

    let cloudBusy = false;
    let cloudMetaPid = '';
    let cloudMetaState = 'idle'; // 'idle' | 'loading' | 'loaded' | 'error'
    let cloudMeta = null;
    let cloudMetaErr = '';
    let isModalOpen = true;

    function getCloudState() {
      return {
        cloudBusy: cloudBusy,
        cloudMetaPid: cloudMetaPid,
        cloudMetaState: cloudMetaState,
        cloudMeta: cloudMeta,
        cloudMetaErr: cloudMetaErr
      };
    }

    function setCloudState(patch) {
      if (!patch) return;
      if ('cloudBusy' in patch) cloudBusy = patch.cloudBusy;
      if ('cloudMetaPid' in patch) cloudMetaPid = patch.cloudMetaPid;
      if ('cloudMetaState' in patch) cloudMetaState = patch.cloudMetaState;
      if ('cloudMeta' in patch) cloudMeta = patch.cloudMeta;
      if ('cloudMetaErr' in patch) cloudMetaErr = patch.cloudMetaErr;
    }

    function refreshCloudMeta(pid, force) {
      const cs = WorldApp.cloudSync;
      if (!cs) return;
      const auth = cs.getAuthStatus();
      if (!auth.ready) {
        cloudMetaPid = pid;
        cloudMetaState = 'idle';
        cloudMeta = null;
        cloudMetaErr = '';
        return;
      }
      if (!force && cloudMetaPid === pid && (cloudMetaState === 'loading' || cloudMetaState === 'loaded')) {
        return;
      }
      cloudMetaPid = pid;
      cloudMetaState = 'loading';
      cloudMetaErr = '';
      cs.fetchCloudMeta(pid)
        .then(function (meta) {
          if (!isModalOpen || cloudMetaPid !== pid) return;
          cloudMeta = meta;
          cloudMetaState = 'loaded';
          render();
        })
        .catch(function (err) {
          if (!isModalOpen || cloudMetaPid !== pid) return;
          cloudMeta = null;
          cloudMetaState = 'error';
          cloudMetaErr = (err && err.message) ? err.message : '클라우드 조회 실패';
          render();
        });
    }

    if (WorldApp.cloudSync && typeof WorldApp.cloudSync.onAuthChange === 'function') {
      WorldApp.cloudSync.onAuthChange(function () {
        if (!isModalOpen) return;
        const pid = WorldApp.state.getActiveProfileId();
        if (activeTab === 'manage') refreshCloudMeta(pid, true);
        render();
      });
    }

    root.innerHTML =
      '<div class="w-backdrop">' +
      '<div class="w-modal settings-modal" role="dialog" aria-modal="true" aria-label="부모님 설정">' +
      '<div class="w-modal-head">' +
      '<h2 class="w-modal-title">⚙️ 부모님 관리 설정</h2>' +
      '<button type="button" class="w-close-btn" id="set-close">✕</button>' +
      '</div>' +
      '<div class="w-modal-body">' +
      '<div id="ps-body-inner"></div>' +
      '<button type="button" class="w-primary-btn is-blue ps-btn-fix" id="set-done" style="width:100%;margin-top:8px;">설정 닫기</button>' +
      '</div>' +
      '</div>' +
      '</div>';

    function onVoicesChanged() {
      if (isModalOpen && activeTab === 'sound') render();
    }
    if (global.speechSynthesis && typeof global.speechSynthesis.addEventListener === 'function') {
      global.speechSynthesis.addEventListener('voiceschanged', onVoicesChanged);
    }

    function cleanupVoicesListener() {
      if (global.speechSynthesis && typeof global.speechSynthesis.removeEventListener === 'function') {
        global.speechSynthesis.removeEventListener('voiceschanged', onVoicesChanged);
      }
    }

    const closeFn = function () {
      isModalOpen = false;
      cleanupVoicesListener();
      root.innerHTML = '';
      onClosed();
    };
    document.getElementById('set-close').addEventListener('click', closeFn);
    document.getElementById('set-done').addEventListener('click', closeFn);

    function closeForAction(fn) {
      isModalOpen = false;
      cleanupVoicesListener();
      root.innerHTML = '';
      fn();
    }

    function render() {
      const bodyInner = document.getElementById('ps-body-inner');
      if (!bodyInner) return;
      const profiles = WorldApp.state.getProfiles();
      const activeId = WorldApp.state.getActiveProfileId();
      const profileName = WorldApp.state.getProfileName();
      const g = WorldApp.state.getGrade();
      const s = WorldApp.state.get();
      const enTtsRate = WorldApp.state.getEnglishTtsRate ? WorldApp.state.getEnglishTtsRate() : 1.0;
      const playLimitMin = WorldApp.state.getPlayLimitMinutes ? WorldApp.state.getPlayLimitMinutes() : 30;
      const playTimeSt = WorldApp.state.getPlayTimeStatus ? WorldApp.state.getPlayTimeStatus() : { isUnlimited: false, remainSec: 1800 };
      const remainLabel = playTimeSt.isUnlimited
        ? '무제한'
        : (Math.floor(playTimeSt.remainSec / 60) + '분 ' + String(playTimeSt.remainSec % 60).padStart(2, '0') + '초 남음');
      const snapMeta = WorldApp.state.getSnapshotMeta();
      const snapStr = snapMeta
        ? ('마지막 백업: ' + new Date(snapMeta.savedAt).toLocaleString('ko-KR'))
        : '저장된 백업 없음';

      const sp = global.MathBank && global.MathBank.speech;
      const spSt = sp && sp.getStatus ? sp.getStatus() : { mode: 'device', hasKey: false, sharedKey: false, connected: false, voice: 'Aoede', engine: 'auto' };
      const spCfg = sp && sp.getLiveConfig ? sp.getLiveConfig() : { apiKey: '', voice: 'Aoede', engine: 'auto' };

      let ttsBadgeCls = 'is-device';
      let ttsBadgeTxt = '기기 기본 TTS';
      if (spSt.mode === 'live' && spSt.connected) {
        ttsBadgeCls = 'is-live';
        ttsBadgeTxt = '🟢 Live 연결됨';
      } else if (spSt.mode === 'live' && spSt.hasKey) {
        ttsBadgeCls = 'is-ready';
        ttsBadgeTxt = '🔵 Live 준비됨';
      }

      const ctx = {
        root: root,
        escAttr: escAttr,
        profiles: profiles,
        activeId: activeId,
        profileName: profileName,
        g: g,
        s: s,
        openAcc: openAcc,
        playLimitMin: playLimitMin,
        remainLabel: remainLabel,
        enTtsRate: enTtsRate,
        snapMeta: snapMeta,
        snapStr: snapStr,
        sp: sp,
        spSt: spSt,
        spCfg: spCfg,
        ttsBadgeCls: ttsBadgeCls,
        ttsBadgeTxt: ttsBadgeTxt,
        isModalOpen: function () { return isModalOpen; },
        setStatusNotice: function (msg) { statusNotice = msg; },
        getCloudState: getCloudState,
        setCloudState: setCloudState,
        refreshCloudMeta: refreshCloudMeta,
        render: render,
        closeForSummon: function () { closeForAction(onChristmasSummonTest); },
        closeForTownTest: function () { closeForAction(onTestTown); },
        onBeforeProfileSwitch: onBeforeProfileSwitch,
        onProfileSwitch: onProfileSwitch,
        onProfileRenamed: onProfileRenamed,
        onSnapshotRestored: onSnapshotRestored,
        onEquipmentReset: onEquipmentReset,
        onSettingsChanged: onSettingsChanged,
        onPlaygroundDataChanged: onPlaygroundDataChanged,
        onChristmasModeChanged: onChristmasModeChanged,
        onChristmasResetToday: onChristmasResetToday,
        onTownLockChanged: onTownLockChanged
      };

      const childBarHtml =
        '<div class="ps-child-bar">' +
        profiles.map(function (p) {
          const isAct = p.id === activeId;
          const dispGrade = p.bankGrade || p.grade;
          return (
            '<button type="button" class="ps-child-pill' + (isAct ? ' is-active' : '') + '" data-profile-id="' + escAttr(p.id) + '">' +
            '<span>' + escAttr(p.name) + '</span>' +
            '<small>' + dispGrade + '학년</small>' +
            '</button>'
          );
        }).join('') +
        '</div>';

      const tabs = [
        { id: 'quiz', label: '📚 출제' },
        { id: 'time', label: '⏳ 시간' },
        { id: 'sound', label: '🔊 소리' },
        { id: 'manage', label: '🧰 관리' }
      ];
      const tabBarHtml =
        '<div class="ps-tab-bar" role="tablist">' +
        tabs.map(function (t) {
          return '<button type="button" role="tab" class="ps-tab-btn' + (activeTab === t.id ? ' is-active' : '') + '" data-ps-tab="' + t.id + '">' + t.label + '</button>';
        }).join('') +
        '</div>';

      let tabBodyHtml = '';
      if (activeTab === 'quiz') {
        tabBodyHtml = parentTabs.quizTime ? parentTabs.quizTime.renderQuizTab(ctx) : '<div id="parent-quiz-settings-slot"></div>';
      } else if (activeTab === 'time') {
        tabBodyHtml = parentTabs.quizTime ? parentTabs.quizTime.renderTimeTab(ctx) : '';
      } else if (activeTab === 'sound') {
        tabBodyHtml = parentTabs.audioProfile ? parentTabs.audioProfile.renderSoundTab(ctx) : '';
      } else {
        tabBodyHtml = parentTabs.adminCloud ? parentTabs.adminCloud.renderManageTab(ctx) : '';
      }

      bodyInner.innerHTML =
        childBarHtml +
        tabBarHtml +
        (statusNotice ? '<div class="ps-notice">' + statusNotice + '</div>' : '') +
        tabBodyHtml;

      // 상단 아이 프로필 전환
      root.querySelectorAll('[data-profile-id]').forEach(function (b) {
        b.addEventListener('click', function () {
          const nextPid = b.getAttribute('data-profile-id');
          if (nextPid && nextPid !== WorldApp.state.getActiveProfileId()) {
            onBeforeProfileSwitch();
            WorldApp.state.switchProfile(nextPid);
            statusNotice = '👦 ' + WorldApp.state.getProfileName() + ' 프로필로 전환했어요!';
            onProfileSwitch(nextPid);
            if (activeTab === 'manage') refreshCloudMeta(nextPid, true);
            render();
          }
        });
      });

      // 탭 전환
      root.querySelectorAll('[data-ps-tab]').forEach(function (b) {
        b.addEventListener('click', function () {
          const nextTab = b.getAttribute('data-ps-tab');
          if (nextTab && nextTab !== activeTab) {
            activeTab = nextTab;
            statusNotice = '';
            if (activeTab === 'manage') refreshCloudMeta(WorldApp.state.getActiveProfileId(), true);
            render();
          }
        });
      });

      // 아코디언 상태 기억
      root.querySelectorAll('[data-acc]').forEach(function (d) {
        d.addEventListener('toggle', function () {
          const key = d.getAttribute('data-acc');
          if (key) openAcc[key] = !!d.open;
        });
      });

      // 탭별 이벤트 바인딩 위임
      if (parentTabs.quizTime) {
        parentTabs.quizTime.bindQuizTab(ctx);
        parentTabs.quizTime.bindTimeTab(ctx);
      }
      if (parentTabs.audioProfile) {
        parentTabs.audioProfile.bindSoundTab(ctx);
      }
      if (parentTabs.adminCloud) {
        parentTabs.adminCloud.bindManageTab(ctx);
      }
    }

    render();
  }

  shop.openParentGateModal = openParentGateModal;
  shop.openSettingsModal = openSettingsModal;
})(window);
