/* =========================================================
   js/parent-settings.js · 부모 확인 게이트 & 부모님 관리 설정 모달
   - 상단 아이 선택 바 + 4개 심플 탭 (📚 출제 / ⏳ 시간 / 🔊 소리 / 🧰 관리)
   - 모바일 세로모드 글자 넘침·무한 스크롤 제거
   ========================================================= */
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
      '.ps-row-3 { display:grid; grid-template-columns:repeat(3,1fr); gap:6px; }'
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
    const onMyHomeLockChanged = opts.onMyHomeLockChanged || function () {};
    const onTestMyHome = opts.onTestMyHome || function () {};
    const onClosed = opts.onClosed || function () {};
    const root = getModalRoot();

    injectTabStyles();

    let activeTab = 'quiz'; // 'quiz' | 'time' | 'sound' | 'manage'
    let statusNotice = '';
    let openAcc = { profile: true, myhome: false, equip: false, backup: false, tts: false };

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

    const closeFn = function () {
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
      const myHomeUnlocked = WorldApp.state.isMyHomeUnlocked ? WorldApp.state.isMyHomeUnlocked() : false;
      const enTtsRate = WorldApp.state.getEnglishTtsRate ? WorldApp.state.getEnglishTtsRate() : 1.0;
      const playLimitMin = WorldApp.state.getPlayLimitMinutes ? WorldApp.state.getPlayLimitMinutes() : 30;
      const playTimeSt = WorldApp.state.getPlayTimeStatus ? WorldApp.state.getPlayTimeStatus() : { isUnlimited: false, remainSec: 1800 };
      const remainLabel = playTimeSt.isUnlimited
        ? '무제한'
        : (Math.floor(playTimeSt.remainSec / 60) + '분 ' + String(playTimeSt.remainSec % 60).padStart(2, '0') + '초 남음');
      const curRoomLevel = (WorldApp.myhome && typeof WorldApp.myhome.getRoomLevel === 'function')
        ? WorldApp.myhome.getRoomLevel(activeId, g)
        : 1;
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
            '<summary><span>🎙️ 구글 라이브 TTS 설정</span><span class="tts-badge ' + ttsBadgeCls + '">' + ttsBadgeTxt + '</span></summary>' +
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
              '<input type="password" class="setting-input" id="set-tts-apikey" placeholder="Gemini API 키 (비우면 공유 키 사용)" value="' + escAttr(spCfg.apiKey || '') + '" />' +
              '<div class="ps-row-2">' +
                '<button type="button" class="w-primary-btn is-blue ps-btn-fix" id="btn-tts-save">🔑 저장</button>' +
                '<button type="button" class="w-primary-btn is-green ps-btn-fix" id="btn-tts-test">🔊 테스트</button>' +
              '</div>' +
            '</div>' +
          '</details>';
      } else {
        tabBodyHtml =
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

          '<details class="ps-acc" data-acc="myhome"' + (openAcc.myhome ? ' open' : '') + '>' +
            '<summary><span>🏠 마이홈 잠금 · 방 테스트</span><small style="color:' + (myHomeUnlocked ? '#059669' : '#DC2626') + ';">' + (myHomeUnlocked ? '🔓 개방' : '🔒 잠김') + '</small></summary>' +
            '<div class="ps-acc-body">' +
              '<div class="setting-toggle-row">' +
                '<span>아이에게 마이홈 공개</span>' +
                '<input type="checkbox" id="set-myhome-unlock" style="width:20px;height:20px;"' + (myHomeUnlocked ? ' checked' : '') + ' />' +
              '</div>' +
              '<div class="ps-row-3">' +
                '<button type="button" class="grade-choice-btn' + (curRoomLevel === 1 ? ' active' : '') + '" data-room-lv="1">Lv.1<br/><small>6×6</small></button>' +
                '<button type="button" class="grade-choice-btn' + (curRoomLevel === 2 ? ' active' : '') + '" data-room-lv="2">Lv.2<br/><small>8×8</small></button>' +
                '<button type="button" class="grade-choice-btn' + (curRoomLevel === 3 ? ' active' : '') + '" data-room-lv="3">Lv.3<br/><small>10×10</small></button>' +
              '</div>' +
              '<button type="button" class="w-primary-btn is-green ps-btn-fix" id="btn-test-myhome" style="width:100%;">🏠 테스트 입장</button>' +
              '<div class="ps-row-2">' +
                '<button type="button" class="w-primary-btn ps-btn-fix" id="btn-unlock-myhome-all">✨ 가구 개방</button>' +
                '<button type="button" class="w-primary-btn is-danger ps-btn-fix" id="btn-reset-myhome">🔄 초기화</button>' +
              '</div>' +
            '</div>' +
          '</details>' +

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
      const ttsSaveBtn = document.getElementById('btn-tts-save');
      if (ttsSaveBtn) {
        ttsSaveBtn.addEventListener('click', function () {
          if (sp && sp.setLiveConfig) {
            sp.setLiveConfig({
              engine: document.getElementById('set-tts-engine').value,
              voice: document.getElementById('set-tts-voice').value,
              apiKey: document.getElementById('set-tts-apikey').value.trim()
            });
            statusNotice = '🔑 구글 라이브 TTS 설정을 저장했어요!';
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
      const myHomeUnlockInp = document.getElementById('set-myhome-unlock');
      if (myHomeUnlockInp) {
        myHomeUnlockInp.addEventListener('change', function (e) {
          const nextUnlocked = !!e.target.checked;
          if (WorldApp.state.setMyHomeUnlocked) WorldApp.state.setMyHomeUnlocked(nextUnlocked);
          statusNotice = nextUnlocked ? '🔓 마이홈 잠금을 해제했어요!' : '🔒 마이홈을 다시 잠갔어요.';
          onMyHomeLockChanged(nextUnlocked);
          render();
        });
      }
      root.querySelectorAll('[data-room-lv]').forEach(function (b) {
        b.addEventListener('click', function () {
          if (!WorldApp.myhome || typeof WorldApp.myhome.setRoomLevel !== 'function') return;
          const applied = WorldApp.myhome.setRoomLevel(Number(b.getAttribute('data-room-lv')), activeId, g);
          statusNotice = '📐 마이홈 방 크기를 Lv.' + applied + '로 변경했어요!';
          render();
        });
      });
      const testMyHomeBtn = document.getElementById('btn-test-myhome');
      if (testMyHomeBtn) {
        testMyHomeBtn.addEventListener('click', function () { root.innerHTML = ''; onTestMyHome(); });
      }
      const unlockMyHomeBtn = document.getElementById('btn-unlock-myhome-all');
      if (unlockMyHomeBtn) {
        unlockMyHomeBtn.addEventListener('click', function () {
          if (!WorldApp.myhome || typeof WorldApp.myhome.unlockAllFurniture !== 'function') {
            statusNotice = '⚠️ 마이홈 모듈을 불러오는 중이에요.'; render(); return;
          }
          if (!global.confirm(profileName + ' 프로필의 마이홈 모든 가구를 개방할까요?')) return;
          WorldApp.myhome.unlockAllFurniture(activeId, g);
          if (global.MathBank && global.MathBank.sound) global.MathBank.sound.playVictory();
          statusNotice = '✨ 마이홈 가구를 모두 개방했어요!';
          render();
        });
      }
      const resetMyHomeBtn = document.getElementById('btn-reset-myhome');
      if (resetMyHomeBtn) {
        resetMyHomeBtn.addEventListener('click', function () {
          if (!WorldApp.myhome || typeof WorldApp.myhome.resetMyHome !== 'function') return;
          if (!global.confirm(profileName + ' 프로필의 마이홈을 초기화할까요?')) return;
          WorldApp.myhome.resetMyHome(activeId, g);
          statusNotice = '🔄 마이홈을 초기화했어요!';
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
