/* =========================================================
 * js/parent-settings.js · 부모 확인 게이트 & 부모님 관리 설정 모달
 * - 상단 아이 선택 바 + 4개 심플 탭 (📚 출제 / ⏳ 시간 / 🔊 소리 / 🧰 관리)
 * - 🧰 관리 탭: 포켓몬 놀이터 잠금/개방 토글 · 데이터 초기화 · 테스트용 전체 기구 개방 · 바로 입장
 * - 모바일 세로모드 글자 넘침·무한 스크롤 제거
 * ========================================================= */
(function (global) {
  'use strict';
  const WorldApp = (global.WorldApp = global.WorldApp || {});
  const shop = (WorldApp.shop = WorldApp.shop || {});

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

  let ttsTestSeq = 0;
  const TTS_TEST_PHRASES = [
    '안녕하세요! 올림포스 수학 월드 음성이 정상적으로 연결되었습니다.',
    '반갑습니다! 올림포스 수학 월드 음성이 또렷하게 잘 들리나요?'
  ];

  /* ===================== 2. 부모님 설정 모달 (4탭 단순화) ===================== */
  function openSettingsModal(opts) {
    opts = opts || {};
    const onBeforeProfileSwitch = opts.onBeforeProfileSwitch || opts.onBeforeGradeSwitch || function () {};
    const onProfileSwitch = opts.onProfileSwitch || opts.onGradeSwitch || function () {};
    const onProfileRenamed = opts.onProfileRenamed || function () {};
    const onSnapshotRestored = opts.onSnapshotRestored || function () {};
    const onEquipmentReset = opts.onEquipmentReset || function () {};
    const onSettingsChanged = opts.onSettingsChanged || function () {};
    const onPlaygroundLockChanged = opts.onPlaygroundLockChanged || function () {};
    const onPlaygroundDataChanged = opts.onPlaygroundDataChanged || function () {};
    const onTestPlayground = opts.onTestPlayground || function () {};
    const onChristmasModeChanged = opts.onChristmasModeChanged || function () {};
    const onChristmasResetToday = opts.onChristmasResetToday || function () {};
    const onChristmasSummonTest = opts.onChristmasSummonTest || function () {};
    const onClosed = opts.onClosed || function () {};
    const root = getModalRoot();

    injectTabStyles();

    let activeTab = 'quiz'; // 'quiz' | 'time' | 'sound' | 'manage'
    let statusNotice = '';
    let openAcc = { cloud: true, profile: true, christmas: true, equip: false, backup: false, tts: false };

    let cloudBusy = false;
    let cloudMetaPid = '';
    let cloudMetaState = 'idle'; // 'idle' | 'loading' | 'loaded' | 'error'
    let cloudMeta = null;
    let cloudMetaErr = '';
    let isModalOpen = true;

    function formatCloudTime(isoOrMs) {
      if (!isoOrMs) return '';
      try {
        const d = new Date(isoOrMs);
        if (isNaN(d.getTime())) return '';
        return d.toLocaleString('ko-KR', { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' });
      } catch (_) {
        return '';
      }
    }

    function formatSummaryLine(sum) {
      if (!sum) return '데이터 없음';
      return '캐쉬 ' + Number(sum.cash || 0).toLocaleString('ko-KR') +
        ' · 영웅 ' + (sum.heroCount || 0) +
        ' · 장비 ' + (sum.itemCount || 0) +
        ' · 포켓몬 ' + (sum.pokemonCount || 0) +
        ' · 풀이 ' + (sum.totalSolved || 0);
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

    const closeFn = function () {
      isModalOpen = false;
      if (global.speechSynthesis && typeof global.speechSynthesis.removeEventListener === 'function') {
        global.speechSynthesis.removeEventListener('voiceschanged', onVoicesChanged);
      }
      root.innerHTML = '';
      onClosed();
    };
    document.getElementById('set-close').addEventListener('click', closeFn);
    document.getElementById('set-done').addEventListener('click', closeFn);

    function render() {
      const bodyInner = document.getElementById('ps-body-inner');
      if (!bodyInner) return;
      const profiles = WorldApp.state.getProfiles();
      const activeId = WorldApp.state.getActiveProfileId();
      const profileName = WorldApp.state.getProfileName();
      const g = WorldApp.state.getGrade();
      const s = WorldApp.state.get();
      const playgroundUnlocked = WorldApp.state.isPlaygroundUnlocked ? WorldApp.state.isPlaygroundUnlocked() : false;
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
        tabBodyHtml = '<div id="parent-quiz-settings-slot"></div>';
      } else if (activeTab === 'time') {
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
        tabBodyHtml =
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
          mergeHtml;
      } else if (activeTab === 'sound') {
        const deviceVoices = (sp && sp.getDeviceVoices) ? sp.getDeviceVoices() : [];
        const curDeviceVoice = (spCfg && spCfg.deviceVoice) || '';
        const hasSelectedInList = !curDeviceVoice || deviceVoices.some(function (v) {
          return v.uri === curDeviceVoice || v.name === curDeviceVoice;
        });
        const deviceVoiceOptionsHtml =
          '<option value=""' + (!curDeviceVoice ? ' selected' : '') + '>기기 TTS: 자동 선택 (추천 한국어)</option>' +
          (!hasSelectedInList ? ('<option value="' + escAttr(curDeviceVoice) + '" selected>' + escAttr(curDeviceVoice) + '</option>') : '') +
          deviceVoices.map(function (v) {
            const isSel = curDeviceVoice && (v.uri === curDeviceVoice || v.name === curDeviceVoice);
            const label = v.name + (v.lang ? (' (' + v.lang + ')') : '');
            return '<option value="' + escAttr(v.uri) + '"' + (isSel ? ' selected' : '') + '>' + escAttr(label) + '</option>';
          }).join('');

        tabBodyHtml =
          '<div class="ps-card">' +
          '<div class="setting-toggle-row">' +
          '<span>문제 자동 읽어주기</span>' +
          '<input type="checkbox" id="set-autoread" style="width:20px;height:20px;"' + (s.settings.autoRead ? ' checked' : '') + ' />' +
          '</div>' +
          '<div class="setting-toggle-row">' +
          '<span>효과음 켜기</span>' +
          '<input type="checkbox" id="set-sound" style="width:20px;height:20px;"' + (!s.settings.muted ? ' checked' : '') + ' />' +
          '</div>' +
          '<div class="stage-row" style="margin-top:4px;">' +
          '<span class="stage-row-title">🗣️ 영어 읽기 속도</span>' +
          '<select class="stage-select" id="set-en-tts-rate">' +
          '<option value="0.5"' + (enTtsRate === 0.5 ? ' selected' : '') + '>0.5배속 (아주 천천히)</option>' +
          '<option value="0.6"' + (enTtsRate === 0.6 ? ' selected' : '') + '>0.6배속</option>' +
          '<option value="0.7"' + (enTtsRate === 0.7 ? ' selected' : '') + '>0.7배속 (천천히)</option>' +
          '<option value="0.8"' + (enTtsRate === 0.8 ? ' selected' : '') + '>0.8배속 (조금 천천히)</option>' +
          '<option value="0.9"' + (enTtsRate === 0.9 ? ' selected' : '') + '>0.9배속</option>' +
          '<option value="1.0"' + (enTtsRate === 1.0 ? ' selected' : '') + '>1.0배속 (기본)</option>' +
          '</select>' +
          '</div>' +
          '</div>' +
          '<details class="ps-acc" data-acc="tts"' + (openAcc.tts ? ' open' : '') + '>' +
          '<summary><span>🎙️ TTS 음성 설정 (Live · 기기)</span><span class="tts-badge ' + ttsBadgeCls + '">' + ttsBadgeTxt + '</span></summary>' +
          '<div class="ps-acc-body">' +
          '<div class="ps-row-2">' +
          '<select class="stage-select" id="set-tts-engine">' +
          '<option value="auto"' + (spCfg.engine !== 'device' ? ' selected' : '') + '>자동 (Live 우선)</option>' +
          '<option value="device"' + (spCfg.engine === 'device' ? ' selected' : '') + '>기기 기본만</option>' +
          '</select>' +
          '<select class="stage-select" id="set-tts-voice">' +
          '<option value="Aoede"' + (spCfg.voice !== 'Puck' ? ' selected' : '') + '>👩 Aoede</option>' +
          '<option value="Puck"' + (spCfg.voice === 'Puck' ? ' selected' : '') + '>👨 Puck</option>' +
          '</select>' +
          '</div>' +
          '<select class="stage-select" id="set-tts-device-voice">' +
          deviceVoiceOptionsHtml +
          '</select>' +
          '<input type="password" class="setting-input" id="set-tts-apikey" placeholder="Gemini API 키 (비우면 공유 키 사용)" value="' + escAttr(spCfg.apiKey || '') + '" />' +
          '<div class="ps-row-2">' +
          '<button type="button" class="w-primary-btn is-blue ps-btn-fix" id="btn-tts-save">🔑 저장</button>' +
          '<button type="button" class="w-primary-btn is-green ps-btn-fix" id="btn-tts-test">🔊 테스트</button>' +
          '</div>' +
          '</div>' +
          '</details>';
      } else {
        const cs = WorldApp.cloudSync;
        const auth = cs && cs.getAuthStatus ? cs.getAuthStatus() : { available: false, signedIn: false, ready: false, needsOnboarding: false, email: '', familyName: '' };
        if (auth.ready && cloudMetaPid !== activeId) {
          refreshCloudMeta(activeId, false);
        }
        const localSum = cs && cs.getLocalSummary ? cs.getLocalSummary(activeId) : null;

        let cloudBadgeHtml = '<small style="color:#64748B;">⚪ 미로그인</small>';
        if (auth.ready) {
          cloudBadgeHtml = '<small style="color:#059669;">🟢 ' + escAttr(auth.familyName || '가족 연결됨') + '</small>';
        } else if (auth.signedIn && auth.needsOnboarding) {
          cloudBadgeHtml = '<small style="color:#D97706;">🟡 가족 미연결</small>';
        }

        let cloudInnerHtml = '';
        if (!auth.signedIn) {
          cloudInnerHtml =
            '<div class="ps-cloud-box">' +
            '<div class="ps-cloud-meta"><strong>상태:</strong> 구글 계정에 로그인되어 있지 않아요.</div>' +
            '<div class="ps-cloud-meta">부모 폰·아이 기기 모두 같은 가족 계정으로 로그인하면, 원할 때 버튼으로 캐쉬·아이템·진행상황을 주고받을 수 있어요.</div>' +
            '</div>' +
            '<button type="button" class="w-primary-btn is-blue ps-btn-fix" id="btn-cloud-google-login" style="width:100%;"' + (cloudBusy ? ' disabled' : '') + '>🔐 구글 로그인</button>';
        } else if (auth.needsOnboarding || !auth.ready) {
          cloudInnerHtml =
            '<div class="ps-cloud-box">' +
            '<div class="ps-cloud-meta"><strong>계정:</strong> ' + escAttr(auth.email || auth.displayName || '구글 계정') + '</div>' +
            '<div class="ps-cloud-meta">구글 로그인은 되었지만 아직 <strong>가족 공간</strong>에 연결되지 않았어요. 문제은행(math-bank)에서 가족을 만들거나 6자리 합류 코드를 입력해 주세요.</div>' +
            '</div>' +
            '<a class="w-primary-btn is-blue ps-btn-fix" href="../math-bank/" target="_blank" rel="noopener" style="width:100%;text-align:center;text-decoration:none;display:block;box-sizing:border-box;">📚 문제은행에서 가족 연결하기</a>';
        } else {
          let cloudLineHtml = '<span style="color:#64748B;">확인 전</span>';
          if (cloudMetaState === 'loading') {
            cloudLineHtml = '<span style="color:#2563EB;">클라우드 저장본 조회 중...</span>';
          } else if (cloudMetaState === 'error') {
            cloudLineHtml = '<span style="color:#DC2626;">조회 실패: ' + escAttr(cloudMetaErr || '오류') + '</span>';
          } else if (cloudMetaState === 'loaded') {
            if (cloudMeta && cloudMeta.exists) {
              const tStr = formatCloudTime(cloudMeta.updatedAt || cloudMeta.updatedAtMs);
              const devStr = cloudMeta.deviceHint ? (' · ' + escAttr(cloudMeta.deviceHint)) : '';
              cloudLineHtml =
                (tStr ? '<span>' + escAttr(tStr) + devStr + '</span><br/>' : '') +
                escAttr(formatSummaryLine(cloudMeta.summary));
            } else {
              cloudLineHtml = '<span style="color:#64748B;">아직 저장된 클라우드 데이터가 없어요.</span>';
            }
          }
          const canDownload = Boolean(!cloudBusy && cloudMetaState === 'loaded' && cloudMeta && cloudMeta.exists);
          const prevBk = cloudMeta && cloudMeta.prevBackup && cloudMeta.prevBackup.exists ? cloudMeta.prevBackup : null;
          let prevBkHtml = '';
          if (prevBk) {
            const pTime = formatCloudTime(prevBk.updatedAt || prevBk.updatedAtMs);
            const pCash = Number((prevBk.summary && prevBk.summary.cash) || 0).toLocaleString('ko-KR');
            const pSolved = Number((prevBk.summary && prevBk.summary.totalSolved) || 0);
            prevBkHtml =
              '<button type="button" class="w-primary-btn is-slate ps-btn-fix" id="btn-cloud-restore-prev" style="width:100%;"' + (cloudBusy ? ' disabled' : '') + '>' +
              '↩️ 직전 클라우드 백업 복구 (' + (pTime ? escAttr(pTime) + ' · ' : '') + '캐쉬 ' + pCash + ' · 풀이 ' + pSolved + ')' +
              '</button>';
          }
          cloudInnerHtml =
            '<div class="ps-cloud-box">' +
            '<div class="ps-cloud-row">' +
            '<span class="ps-cloud-meta"><strong>🟢 ' + escAttr(auth.familyName || '우리 가족') + '</strong>' + (auth.email ? ' (' + escAttr(auth.email) + ')' : '') + '</span>' +
            '<button type="button" class="ps-cloud-mini-btn" id="btn-cloud-refresh"' + (cloudBusy ? ' disabled' : '') + '>🔄 새로고침</button>' +
            '</div>' +
            '<div class="ps-cloud-meta"><strong>📱 현재 기기 (' + escAttr(profileName) + '):</strong><br/>' + escAttr(formatSummaryLine(localSum)) + '</div>' +
            '<div class="ps-cloud-meta"><strong>☁️ 클라우드 (' + escAttr(profileName) + '):</strong><br/>' + cloudLineHtml + '</div>' +
            '</div>' +
            '<div class="ps-row-2">' +
            '<button type="button" class="w-primary-btn is-blue ps-btn-fix" id="btn-cloud-upload"' + (cloudBusy ? ' disabled' : '') + '>⬆️ 지금 클라우드로 올리기</button>' +
            '<button type="button" class="w-primary-btn is-green ps-btn-fix" id="btn-cloud-download"' + (canDownload ? '' : ' disabled') + '>⬇️ 클라우드에서 가져오기</button>' +
            '</div>' +
            prevBkHtml +
            '<div class="mini-hint">수동 동기화 전용 · 올리기 전 최신본 재확인 &amp; 직전 클라우드 1세대 자동 백업</div>';
        }

        tabBodyHtml =
          '<details class="ps-acc" data-acc="cloud"' + (openAcc.cloud ? ' open' : '') + '>' +
          '<summary><span>☁️ 클라우드 수동 동기화</span>' + cloudBadgeHtml + '</summary>' +
          '<div class="ps-acc-body">' +
          cloudInnerHtml +
          '</div>' +
          '</details>' +

          '<details class="ps-acc" data-acc="profile"' + (openAcc.profile ? ' open' : '') + '>' +
          '<summary><span>👦 프로필 이름 · 테스트 슬롯</span><small style="color:#64748B;">' + escAttr(profileName) + '</small></summary>' +
          '<div class="ps-acc-body">' +
          '<div class="profile-rename-row">' +
          '<input type="text" class="setting-input" id="set-profile-name" maxlength="12" placeholder="아이 이름 입력" value="' + escAttr(profileName) + '" />' +
          '<button type="button" class="w-primary-btn is-blue ps-btn-fix" id="btn-rename-profile">이름 저장</button>' +
          '</div>' +
          '<div class="ps-row-2">' +
          '<button type="button" class="w-primary-btn is-slate ps-btn-fix" id="btn-add-test-profile">🧪 테스트 추가</button>' +
          (activeId !== 'p1' && activeId !== 'p2'
            ? '<button type="button" class="w-primary-btn is-danger ps-btn-fix" id="btn-remove-test-profile">🗑️ 테스트 삭제</button>'
            : '<button type="button" class="w-primary-btn is-slate ps-btn-fix" disabled style="opacity:0.45;">기본 슬롯 보호</button>') +
          '</div>' +
          '</div>' +
          '</details>' +

          (function () {
            const xSt = (WorldApp.state && WorldApp.state.getChristmasGiftStatus)
              ? WorldApp.state.getChristmasGiftStatus(activeId)
              : { mode: 'auto', eventActive: false, claimedToday: false, totalClaims: 0 };
            const modeLabel = xSt.mode === 'on'
              ? '🎄 강제 ON'
              : (xSt.mode === 'off' ? '⚪ 꺼짐' : (xSt.eventActive ? '🎄 자동 활성' : '⚪ 기간 외'));
            const modeColor = xSt.eventActive ? '#DC2626' : '#64748B';
            const claimText = xSt.claimedToday
              ? ('✅ 오늘 수령 완료' + (xSt.totalClaims > 0 ? ' (누적 ' + xSt.totalClaims + '회)' : ''))
              : '🎁 미수령 (산타 터치 가능)';
            const claimColor = xSt.claimedToday ? '#15803D' : '#B45309';
            return (
              '<details class="ps-acc" data-acc="christmas"' + (openAcc.christmas ? ' open' : '') + '>' +
              '<summary><span>🎄 크리스마스 이벤트 &amp; 산타</span><small style="color:' + modeColor + ';">' + modeLabel + '</small></summary>' +
              '<div class="ps-acc-body">' +
              '<div class="ps-row-3">' +
              '<button type="button" class="ps-seg-btn' + (xSt.mode === 'auto' ? ' is-active' : '') + '" data-xmas-mode="auto">자동<br/>(12/25까지)</button>' +
              '<button type="button" class="ps-seg-btn' + (xSt.mode === 'on' ? ' is-active' : '') + '" data-xmas-mode="on">강제 켜기<br/>(ON)</button>' +
              '<button type="button" class="ps-seg-btn' + (xSt.mode === 'off' ? ' is-active is-off' : '') + '" data-xmas-mode="off">끄기<br/>(OFF)</button>' +
              '</div>' +
              '<div class="ps-xmas-status">' +
              '<span>👦 ' + escAttr(profileName) + ' 오늘 상태</span>' +
              '<span style="color:' + claimColor + ';">' + claimText + '</span>' +
              '</div>' +
              '<button type="button" class="w-primary-btn ps-btn-fix" id="btn-christmas-summon" style="width:100%;background:linear-gradient(135deg,#EF4444,#DC2626);">🎅 산타 선물상자 바로 소환</button>' +
              '<button type="button" class="w-primary-btn is-slate ps-btn-fix" id="btn-christmas-reset-today" style="width:100%;">🎁 오늘 선물 수령 초기화</button>' +
              '<div class="mini-hint">자동 모드는 2026-12-25까지 활성화되며 12/26부터 기존 메인섬으로 자동 복원됩니다.</div>' +
              '</div>' +
              '</details>'
            );
          })() +

          '<details class="ps-acc" data-acc="equip"' + (openAcc.equip ? ' open' : '') + '>' +
          '<summary><span>🧰 장비 관리</span><small style="color:#64748B;">' + escAttr(profileName) + '</small></summary>' +
          '<div class="ps-acc-body">' +
          '<div class="ps-row-2">' +
          '<button type="button" class="w-primary-btn ps-btn-fix" id="btn-unlock-all">✨ 모든 장비 개방</button>' +
          '<button type="button" class="w-primary-btn is-danger ps-btn-fix" id="btn-reset-equip">🔄 장비 초기화</button>' +
          '</div>' +
          '</div>' +
          '</details>' +

          '<details class="ps-acc" data-acc="backup"' + (openAcc.backup ? ' open' : '') + '>' +
          '<summary><span>💾 백업 · 복원 · 맞바꾸기</span><small style="color:#64748B;">전체</small></summary>' +
          '<div class="ps-acc-body">' +
          '<div class="ps-row-2">' +
          '<button type="button" class="w-primary-btn is-green ps-btn-fix" id="btn-save-stage-snap">💾 현재 저장</button>' +
          '<button type="button" class="w-primary-btn is-slate ps-btn-fix" id="btn-restore-snap"' + (snapMeta ? '' : ' disabled') + '>📂 불러오기</button>' +
          '</div>' +
          '<button type="button" class="w-primary-btn ps-btn-fix" id="btn-swap-p1-p2" style="width:100%;background:#7C3AED;">🔄 p1 ↔ p2 기기 데이터 맞바꾸기</button>' +
          '<div class="mini-hint">' + snapStr + '</div>' +
          '</div>' +
          '</details>';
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

      // 1) 출제 탭 마운트
      const pqSlot = document.getElementById('parent-quiz-settings-slot');
      if (pqSlot && WorldApp.parentQuizUI && typeof WorldApp.parentQuizUI.mount === 'function') {
        WorldApp.parentQuizUI.mount(pqSlot, {
          profileId: activeId,
          profileName: profileName,
          onSaved: function (msg) {
            statusNotice = msg;
            onSettingsChanged();
            render();
          }
        });
      }

      // 2) 시간 탭 이벤트
      const playLimitSel = document.getElementById('set-play-limit');
      if (playLimitSel) {
        playLimitSel.addEventListener('change', function (e) {
          const mins = WorldApp.state.setPlayLimitMinutes
            ? WorldApp.state.setPlayLimitMinutes(Number(e.target.value))
            : Number(e.target.value);
          statusNotice = mins <= 0 ? '⏳ 플레이 제한 시간을 무제한으로 변경했어요!' : '⏳ 플레이 제한 시간을 ' + mins + '분으로 변경했어요!';
          onSettingsChanged();
          render();
        });
      }
      const resetTimeBtn = document.getElementById('btn-reset-play-time');
      if (resetTimeBtn) {
        resetTimeBtn.addEventListener('click', function () {
          if (WorldApp.state.resetPlayTime) WorldApp.state.resetPlayTime();
          statusNotice = '🔄 ' + profileName + '의 오늘 플레이 시간을 초기화했어요!';
          onSettingsChanged();
          render();
        });
      }
      const mergeLimitSel = document.getElementById('set-merge-play-limit');
      if (mergeLimitSel) {
        mergeLimitSel.addEventListener('change', function (e) {
          if (WorldApp.mergeRpg && WorldApp.mergeRpg.setPlayLimitMinutes) {
            const st = WorldApp.mergeRpg.setPlayLimitMinutes(Number(e.target.value));
            statusNotice = '⚔️ 머지 RPG 제한 시간을 ' + st.limitMin + '분으로 변경했어요!';
            onSettingsChanged();
            render();
          }
        });
      }
      const resetMergeBtn = document.getElementById('btn-reset-merge-play-time');
      if (resetMergeBtn) {
        resetMergeBtn.addEventListener('click', function () {
          if (WorldApp.mergeRpg && WorldApp.mergeRpg.resetPlayTimer) {
            WorldApp.mergeRpg.resetPlayTimer();
            statusNotice = '🔄 ' + profileName + '의 머지 RPG 시간을 초기화했어요!';
            onSettingsChanged();
            render();
          }
        });
      }

      // 3) 소리 탭 이벤트
      const autoReadInp = document.getElementById('set-autoread');
      if (autoReadInp) {
        autoReadInp.addEventListener('change', function (e) {
          WorldApp.state.updateSettings({ autoRead: !!e.target.checked });
          onSettingsChanged();
        });
      }
      const soundInp = document.getElementById('set-sound');
      if (soundInp) {
        soundInp.addEventListener('change', function (e) {
          const muted = !e.target.checked;
          WorldApp.state.updateSettings({ muted: muted });
          if (global.MythRPG && global.MythRPG.audio) global.MythRPG.audio.setMuted(muted);
          onSettingsChanged();
        });
      }
      const enRateSel = document.getElementById('set-en-tts-rate');
      if (enRateSel) {
        enRateSel.addEventListener('change', function (e) {
          const applied = WorldApp.state.setEnglishTtsRate
            ? WorldApp.state.setEnglishTtsRate(Number(e.target.value))
            : Number(e.target.value);
          statusNotice = '🗣️ 영어 TTS 속도를 ' + applied.toFixed(1) + '배속으로 설정했어요!';
          render();
        });
      }
      const ttsDeviceVoiceSel = document.getElementById('set-tts-device-voice');
      if (ttsDeviceVoiceSel) {
        ttsDeviceVoiceSel.addEventListener('change', function () {
          if (sp && sp.setLiveConfig) {
            sp.setLiveConfig({ deviceVoice: ttsDeviceVoiceSel.value });
            statusNotice = '🗣️ 기기 TTS 음성을 변경했어요!';
            render();
          }
        });
      }
      const ttsSaveBtn = document.getElementById('btn-tts-save');
      if (ttsSaveBtn) {
        ttsSaveBtn.addEventListener('click', function () {
          if (sp && sp.setLiveConfig) {
            sp.setLiveConfig({
              engine: document.getElementById('set-tts-engine').value,
              voice: document.getElementById('set-tts-voice').value,
              deviceVoice: ttsDeviceVoiceSel ? ttsDeviceVoiceSel.value : '',
              apiKey: document.getElementById('set-tts-apikey').value.trim()
            });
            statusNotice = '🔑 TTS 음성 설정을 저장했어요!';
            render();
          }
        });
      }
      const ttsTestBtn = document.getElementById('btn-tts-test');
      if (ttsTestBtn) {
        ttsTestBtn.addEventListener('click', function () {
          if (!sp) return;
          sp.setLiveConfig({
            engine: document.getElementById('set-tts-engine').value,
            voice: document.getElementById('set-tts-voice').value,
            deviceVoice: ttsDeviceVoiceSel ? ttsDeviceVoiceSel.value : '',
            apiKey: document.getElementById('set-tts-apikey').value.trim()
          });
          statusNotice = '🔊 테스트 음성을 재생 중이에요...';
          render();
          const phrase = TTS_TEST_PHRASES[ttsTestSeq % TTS_TEST_PHRASES.length];
          ttsTestSeq += 1;
          sp.speak(phrase, true, function () {
            const after = sp.getStatus ? sp.getStatus() : {};
            if (after.mode !== 'live') statusNotice = '⚪ 기기 기본 음성으로 정상 재생됨';
            else if (after.connected) statusNotice = '🟢 구글 라이브 TTS 연결 성공!';
            else statusNotice = '🟡 Live 지연으로 기기 음성 폴백됨';
            if (document.getElementById('set-close')) render();
          });
        });
      }

      // 4) 관리 탭 이벤트
      const cloudLoginBtn = document.getElementById('btn-cloud-google-login');
      if (cloudLoginBtn) {
        cloudLoginBtn.addEventListener('click', function () {
          const cs = WorldApp.cloudSync;
          if (!cs || cloudBusy) return;
          cloudBusy = true;
          statusNotice = '🔐 구글 로그인 창을 여는 중...';
          render();
          cs.signInGoogle()
            .then(function (st) {
              cloudBusy = false;
              if (st && st.ready) {
                statusNotice = '🟢 ' + (st.familyName || '우리 가족') + '에 로그인했어요!';
                if (WorldApp.bankBridge && typeof WorldApp.bankBridge.syncFromCloud === 'function') {
                  WorldApp.bankBridge.syncFromCloud(true).catch(function () {});
                }
                refreshCloudMeta(WorldApp.state.getActiveProfileId(), true);
              } else if (st && st.signedIn) {
                statusNotice = '🟡 로그인 완료! 문제은행에서 가족 공간을 먼저 연결해 주세요.';
              } else {
                statusNotice = '⚪ 로그인이 취소되었어요.';
              }
              if (isModalOpen) render();
            })
            .catch(function (err) {
              cloudBusy = false;
              statusNotice = '⚠️ 로그인 실패: ' + ((err && err.message) ? err.message : '오류가 발생했어요.');
              if (isModalOpen) render();
            });
        });
      }
      const cloudRefreshBtn = document.getElementById('btn-cloud-refresh');
      if (cloudRefreshBtn) {
        cloudRefreshBtn.addEventListener('click', function () {
          if (cloudBusy) return;
          statusNotice = '';
          refreshCloudMeta(activeId, true);
          render();
        });
      }
      const cloudUploadBtn = document.getElementById('btn-cloud-upload');
      if (cloudUploadBtn) {
        cloudUploadBtn.addEventListener('click', function () {
          const cs = WorldApp.cloudSync;
          if (!cs || cloudBusy) return;

          cloudBusy = true;
          statusNotice = '🔍 클라우드 최신 상태를 확인하는 중...';
          render();

          cs.inspectUploadRisk(activeId)
            .then(function (risk) {
              if (!isModalOpen) { cloudBusy = false; return null; }
              cloudMetaPid = activeId;
              cloudMetaState = 'loaded';
              cloudMeta = risk.liveCloudMeta;

              const localNow = risk.localSummary;
              const liveCloud = risk.liveCloudMeta;

              if (risk.hasRisk) {
                const warnLines = [
                  '⚠️ 주의! 클라우드 데이터가 더 최신이거나 진행도가 높습니다!',
                  '',
                  risk.reasons.map(function (r) { return '• ' + r; }).join('\n'),
                  '',
                  '📱 현재 기기: ' + formatSummaryLine(localNow),
                  '☁️ 최신 클라우드: ' + formatSummaryLine(liveCloud && liveCloud.summary),
                  '',
                  '그래도 현재 기기 데이터로 클라우드를 덮어쓸까요?'
                ];
                if (!global.confirm(warnLines.join('\n'))) {
                  cloudBusy = false;
                  statusNotice = '🛡️ 업로드를 취소했어요. (클라우드 최신본 보호됨)';
                  render();
                  return null;
                }
                const secondCheck = [
                  '🛑 한 번 더 확인합니다!',
                  '',
                  '정말로 [' + profileName + ']의 최신/상위 클라우드 데이터를 현재 기기 데이터로 덮어쓸까요?',
                  '(덮어쓰기 직전 기존 클라우드 데이터는 직전 백업으로 자동 보관됩니다.)'
                ];
                if (!global.confirm(secondCheck.join('\n'))) {
                  cloudBusy = false;
                  statusNotice = '🛡️ 업로드를 취소했어요. (클라우드 최신본 보호됨)';
                  render();
                  return null;
                }
              } else {
                const msgLines = [
                  '[' + profileName + '] 프로필의 현재 기기 데이터를 클라우드에 올릴까요?',
                  '',
                  '📱 현재 기기: ' + formatSummaryLine(localNow)
                ];
                if (liveCloud && liveCloud.exists) {
                  msgLines.push('☁️ 기존 클라우드: ' + formatSummaryLine(liveCloud.summary));
                  msgLines.push('', '기존 클라우드 저장본은 직전 백업으로 보관 후 덮어씁니다.');
                }
                if (!global.confirm(msgLines.join('\n'))) {
                  cloudBusy = false;
                  statusNotice = '';
                  render();
                  return null;
                }
              }

              statusNotice = '⬆️ 클라우드로 올리는 중...';
              render();
              return cs.uploadProfile(activeId);
            })
            .then(function (res) {
              if (!res) return;
              cloudBusy = false;
              cloudMetaPid = activeId;
              cloudMetaState = 'loaded';
              cloudMeta = {
                exists: true,
                profileId: activeId,
                profileName: profileName,
                updatedAt: res.updatedAt,
                updatedAtMs: res.updatedAtMs,
                deviceHint: res.deviceHint,
                summary: res.summary,
                prevBackup: res.prevBackup || (cloudMeta && cloudMeta.prevBackup) || { exists: false }
              };
              if (global.MathBank && global.MathBank.sound) global.MathBank.sound.playVictory();
              statusNotice = '⬆️ [' + profileName + '] 데이터를 클라우드에 올렸어요!';
              if (isModalOpen) render();
            })
            .catch(function (err) {
              cloudBusy = false;
              statusNotice = '⚠️ 업로드 실패: ' + ((err && err.message) ? err.message : '오류가 발생했어요.');
              if (isModalOpen) render();
            });
        });
      }
      const cloudDownloadBtn = document.getElementById('btn-cloud-download');
      if (cloudDownloadBtn) {
        cloudDownloadBtn.addEventListener('click', function () {
          const cs = WorldApp.cloudSync;
          if (!cs || cloudBusy) return;
          const localNow = cs.getLocalSummary(activeId);
          const msgLines = [
            '클라우드에 저장된 [' + profileName + '] 데이터를 이 기기로 가져올까요?',
            '',
            '☁️ 클라우드: ' + (cloudMeta && cloudMeta.summary ? formatSummaryLine(cloudMeta.summary) : '저장본 있음'),
            '📱 현재 기기: ' + formatSummaryLine(localNow),
            '',
            '현재 기기 데이터는 로컬 백업 후 클라우드 데이터로 교체됩니다.'
          ];
          if (!global.confirm(msgLines.join('\n'))) return;

          cloudBusy = true;
          statusNotice = '⬇️ 클라우드에서 가져오는 중...';
          render();
          onBeforeProfileSwitch();
          cs.downloadProfile(activeId)
            .then(function (res) {
              cloudBusy = false;
              const prevBkKeep = cloudMeta && cloudMeta.prevBackup ? cloudMeta.prevBackup : { exists: false };
              cloudMetaPid = activeId;
              cloudMetaState = 'loaded';
              cloudMeta = {
                exists: true,
                profileId: activeId,
                profileName: profileName,
                updatedAt: res.updatedAt,
                updatedAtMs: res.updatedAtMs,
                deviceHint: res.deviceHint,
                summary: res.summary,
                prevBackup: prevBkKeep
              };
              if (global.MathBank && global.MathBank.sound) global.MathBank.sound.playVictory();
              statusNotice = '⬇️ 클라우드에서 [' + profileName + '] 데이터를 가져왔어요!';
              onSnapshotRestored();
              onPlaygroundDataChanged();
              if (isModalOpen) render();
            })
            .catch(function (err) {
              cloudBusy = false;
              statusNotice = '⚠️ 가져오기 실패: ' + ((err && err.message) ? err.message : '오류가 발생했어요.');
              if (isModalOpen) render();
            });
        });
      }
      const cloudRestorePrevBtn = document.getElementById('btn-cloud-restore-prev');
      if (cloudRestorePrevBtn) {
        cloudRestorePrevBtn.addEventListener('click', function () {
          const cs = WorldApp.cloudSync;
          if (!cs || cloudBusy) return;
          const prevBk = cloudMeta && cloudMeta.prevBackup && cloudMeta.prevBackup.exists ? cloudMeta.prevBackup : null;
          if (!prevBk) return;
          const pTime = formatCloudTime(prevBk.updatedAt || prevBk.updatedAtMs);
          const msgLines = [
            '[' + profileName + ']의 클라우드 저장본을 직전 백업으로 되돌릴까요?',
            '',
            '↩️ 복구할 직전 백업' + (pTime ? ' (' + pTime + ')' : '') + ': ' + formatSummaryLine(prevBk.summary),
            '☁️ 현재 클라우드: ' + formatSummaryLine(cloudMeta && cloudMeta.summary),
            '',
            '복구 후 필요하면 [⬇️ 클라우드에서 가져오기]를 눌러 이 기기에도 반영할 수 있어요.'
          ];
          if (!global.confirm(msgLines.join('\n'))) return;

          cloudBusy = true;
          statusNotice = '↩️ 직전 클라우드 백업을 복구하는 중...';
          render();
          cs.restorePrevBackup(activeId)
            .then(function (restored) {
              cloudBusy = false;
              cloudMetaPid = activeId;
              cloudMetaState = 'loaded';
              cloudMeta = restored;
              if (global.MathBank && global.MathBank.sound) global.MathBank.sound.playVictory();
              statusNotice = '↩️ 직전 클라우드 백업으로 되돌렸어요! 필요시 [가져오기]를 눌러주세요.';
              if (isModalOpen) render();
            })
            .catch(function (err) {
              cloudBusy = false;
              statusNotice = '⚠️ 백업 복구 실패: ' + ((err && err.message) ? err.message : '오류가 발생했어요.');
              if (isModalOpen) render();
            });
        });
      }

      const renameBtn = document.getElementById('btn-rename-profile');
      if (renameBtn) {
        renameBtn.addEventListener('click', function () {
          const inp = document.getElementById('set-profile-name');
          const nextName = inp ? inp.value.trim() : '';
          if (!nextName) { statusNotice = '⚠️ 아이 이름을 입력해 주세요.'; render(); return; }
          const savedName = WorldApp.state.renameProfile(activeId, nextName);
          statusNotice = '✏️ 이름을 "' + savedName + '"(으)로 저장했어요!';
          onProfileRenamed(activeId, savedName);
          render();
        });
      }
      const addTestBtn = document.getElementById('btn-add-test-profile');
      if (addTestBtn) {
        addTestBtn.addEventListener('click', function () {
          if (!WorldApp.state.addTestProfile) return;
          onBeforeProfileSwitch();
          const created = WorldApp.state.addTestProfile({ grade: g, cash: 1000 });
          WorldApp.state.switchProfile(created.id);
          statusNotice = '🧪 테스트 프로필 [' + created.name + '] 추가 완료!';
          onProfileSwitch(created.id);
          refreshCloudMeta(created.id, true);
          render();
        });
      }
      const delTestBtn = document.getElementById('btn-remove-test-profile');
      if (delTestBtn) {
        delTestBtn.addEventListener('click', function () {
          if (!WorldApp.state.removeTestProfile) return;
          if (!global.confirm('테스트 프로필 [' + profileName + ']을 삭제할까요?')) return;
          onBeforeProfileSwitch();
          if (WorldApp.state.removeTestProfile(activeId)) {
            statusNotice = '🗑️ 테스트 프로필을 삭제했어요!';
            onProfileSwitch(WorldApp.state.getActiveProfileId());
            render();
          }
        });
      }

      // 4-1) 크리스마스 이벤트 모드 · 산타 선물상자 소환 · 오늘 수령 초기화
      root.querySelectorAll('[data-xmas-mode]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          const nextMode = btn.getAttribute('data-xmas-mode') || 'auto';
          const applied = WorldApp.state.setChristmasMode ? WorldApp.state.setChristmasMode(nextMode) : nextMode;
          const activeNow = WorldApp.state.isChristmasEventActive ? WorldApp.state.isChristmasEventActive() : false;
          if (applied === 'on') {
            statusNotice = '🎄 크리스마스 이벤트를 강제 켜기(ON)로 전환했어요!';
          } else if (applied === 'off') {
            statusNotice = '⚪ 크리스마스 이벤트를 끄기(OFF)로 전환했어요.';
          } else {
            statusNotice = activeNow
              ? '🎄 크리스마스 자동 모드 (2026-12-25까지 활성 중!)'
              : '⚪ 크리스마스 자동 모드 (기간 외 · 기본 메인섬)';
          }
          onChristmasModeChanged(applied, activeNow);
          render();
        });
      });

      const xmasSummonBtn = document.getElementById('btn-christmas-summon');
      if (xmasSummonBtn) {
        xmasSummonBtn.addEventListener('click', function () {
          isModalOpen = false;
          if (global.speechSynthesis && typeof global.speechSynthesis.removeEventListener === 'function') {
            global.speechSynthesis.removeEventListener('voiceschanged', onVoicesChanged);
          }
          root.innerHTML = '';
          onChristmasSummonTest();
        });
      }

      const xmasResetBtn = document.getElementById('btn-christmas-reset-today');
      if (xmasResetBtn) {
        xmasResetBtn.addEventListener('click', function () {
          if (WorldApp.state.resetChristmasGiftToday) {
            WorldApp.state.resetChristmasGiftToday(activeId);
          }
          statusNotice = '🎁 ' + profileName + '의 오늘 산타 선물 수령 상태를 초기화했어요!';
          onChristmasResetToday(activeId);
          render();
        });
      }

      const unlockAllBtn = document.getElementById('btn-unlock-all');
      if (unlockAllBtn) {
        unlockAllBtn.addEventListener('click', function () {
          if (!global.confirm(profileName + ' 프로필의 모든 영웅·장비를 개방할까요?')) return;
          WorldApp.state.unlockAllEquipment();
          if (global.MathBank && global.MathBank.sound) global.MathBank.sound.playVictory();
          statusNotice = '✨ 모든 영웅과 장비를 개방했어요!';
          onSettingsChanged();
          render();
        });
      }
      const resetEquipBtn = document.getElementById('btn-reset-equip');
      if (resetEquipBtn) {
        resetEquipBtn.addEventListener('click', function () {
          if (!global.confirm(profileName + ' 프로필의 보유 캐쉬와 장비를 초기화할까요?')) return;
          WorldApp.state.resetEquipmentOnly();
          statusNotice = '🔄 장비를 초기 상태로 되돌렸어요!';
          onEquipmentReset();
          render();
        });
      }
      const saveSnapBtn = document.getElementById('btn-save-stage-snap');
      if (saveSnapBtn) {
        saveSnapBtn.addEventListener('click', function () {
          WorldApp.state.saveSnapshot();
          statusNotice = '💾 전체 프로필 백업 저장 완료!';
          onSettingsChanged();
          render();
        });
      }
      const restoreSnapBtn = document.getElementById('btn-restore-snap');
      if (restoreSnapBtn) {
        restoreSnapBtn.addEventListener('click', function () {
          if (!global.confirm('마지막 저장 백업으로 복원할까요?')) return;
          if (WorldApp.state.restoreSnapshot()) {
            statusNotice = '📂 저장된 백업으로 복원했어요!';
            onSnapshotRestored();
            render();
          }
        });
      }
      const swapBtn = document.getElementById('btn-swap-p1-p2');
      if (swapBtn) {
        swapBtn.addEventListener('click', function () {
          const p1Meta = profiles.find(function (p) { return p.id === 'p1'; }) || { name: '아이 1' };
          const p2Meta = profiles.find(function (p) { return p.id === 'p2'; }) || { name: '아이 2' };
          if (!global.confirm('[' + p1Meta.name + ']와 [' + p2Meta.name + ']의 기기 데이터를 서로 맞바꿀까요? (실행 전 자동 백업됨)')) return;
          onBeforeProfileSwitch();
          const res = WorldApp.state.swapProfilesData();
          if (global.MathBank && global.MathBank.sound) global.MathBank.sound.playVictory();
          statusNotice = '🔄 데이터 맞바꾸기 완료! (' + res.activeName + ')';
          onSnapshotRestored();
          render();
        });
      }
    }

    render();
  }

  shop.openParentGateModal = openParentGateModal;
  shop.openSettingsModal = openSettingsModal;
})(window);
