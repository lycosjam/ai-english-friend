/* =========================================================
   js/parent-settings.js · 부모 확인 게이트 & 부모님 관리 설정 모달
   - 산 던전 연산/단원은 math-bank DB·연동에서 관리
   - 현재 상태 저장/불러오기는 독립된 백업·복원 섹션으로 분리
   ========================================================= */
(function (global) {
  'use strict';
  const WorldApp = (global.WorldApp = global.WorldApp || {});
  const shop = (WorldApp.shop = WorldApp.shop || {});

  function getModalRoot() {
    if (typeof shop._getModalRoot === 'function') return shop._getModalRoot();
    return document.getElementById('world-modal-root');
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

  /* ===================== 2. 부모님 설정 모달 ===================== */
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

    let statusNotice = '';

    function render() {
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

      // 구글 라이브 TTS 상태 확인
      const sp = global.MathBank && global.MathBank.speech;
      const spSt = sp && sp.getStatus ? sp.getStatus() : { mode: 'device', hasKey: false, sharedKey: false, connected: false, voice: 'Aoede', engine: 'auto' };
      const spCfg = sp && sp.getLiveConfig ? sp.getLiveConfig() : { apiKey: '', voice: 'Aoede', engine: 'auto' };

      let ttsBadgeCls = 'is-device';
      let ttsBadgeTxt = '기기 기본 TTS';
      if (spSt.mode === 'live' && spSt.connected) {
        ttsBadgeCls = 'is-live';
        ttsBadgeTxt = '🟢 구글 라이브 TTS 연결됨';
      } else if (spSt.mode === 'live' && spSt.hasKey) {
        ttsBadgeCls = 'is-ready';
        ttsBadgeTxt = '🔵 구글 라이브 TTS 준비됨 (테스트 시 연결)';
      }

      const keySourceTxt = spSt.hasKey
        ? (spSt.sharedKey ? '다른 앱(word/문제은행) 공유 API 키 자동 연동 중' : '직접 입력된 API 키 사용 중')
        : 'API 키 미등록 (현재 기기 기본 음성으로 동작)';

      root.innerHTML =
        '<div class="w-backdrop">' +
          '<div class="w-modal settings-modal" role="dialog" aria-modal="true" aria-label="부모님 설정">' +
            '<div class="w-modal-head">' +
              '<h2 class="w-modal-title">⚙️ 부모님 관리 설정</h2>' +
              '<button type="button" class="w-close-btn" id="set-close">✕</button>' +
            '</div>' +
            '<div class="w-modal-body">' +
              (statusNotice ? '<div class="refund-pill" style="display:block;text-align:center;margin-bottom:10px;background:#DCFCE7;border-color:#22C55E;color:#15803D;">' + statusNotice + '</div>' : '') +

              // 1) 아이 프로필 선택 & 이름 변경 & 테스트 프로필 추가
              '<div class="setting-section">' +
                '<div class="setting-label"><span>👦 아이 프로필 선택 & 이름 변경</span><small style="color:#64748B;">문제은행 자동 연동</small></div>' +
                '<div class="grade-switch-row">' +
                  profiles.map(function (p) {
                    const isAct = p.id === activeId;
                    const dispGrade = p.bankGrade || p.grade;
                    return (
                      '<button type="button" class="grade-choice-btn' + (isAct ? ' active' : '') + '" data-profile-id="' + escAttr(p.id) + '">' +
                        escAttr(p.name) + '<br/><small style="font-size:11px;opacity:.85;">' + dispGrade + '학년</small>' +
                      '</button>'
                    );
                  }).join('') +
                '</div>' +
                '<div class="profile-rename-row">' +
                  '<input type="text" class="setting-input" id="set-profile-name" maxlength="12" placeholder="아이 이름 입력" value="' + escAttr(profileName) + '" />' +
                  '<button type="button" class="w-primary-btn is-blue" id="btn-rename-profile">✏️ 이름 저장</button>' +
                '</div>' +
                '<div class="btn-row-2" style="margin-top:8px;">' +
                  '<button type="button" class="w-primary-btn is-slate" id="btn-add-test-profile">🧪 테스트 프로필 추가</button>' +
                  (activeId !== 'p1' && activeId !== 'p2'
                    ? '<button type="button" class="w-primary-btn is-danger" id="btn-remove-test-profile">🗑️ 테스트 프로필 삭제</button>'
                    : '<button type="button" class="w-primary-btn is-slate" disabled style="opacity:0.45;">기본 슬롯 보호</button>') +
                '</div>' +
                '<div class="mini-hint">• 부모님 기기 테스트용 프로필(아이 3 등)을 따로 만들어 쓰면 실제 아이의 장비·통계와 섞이지 않습니다.<br/>• 학년 변경과 산 던전 출제(연산·단원)는 <b>수학 학습지 허브(문제은행)</b>에서 아이별로 설정하면 자동 반영됩니다.</div>' +
              '</div>' +

              '<div id="parent-quiz-settings-slot"></div>' +

              // 2) 현재 상태 백업 · 불러오기 & 프로필 데이터 맞바꾸기 (독립 섹션)
              '<div class="setting-section">' +
                '<div class="setting-label"><span>💾 현재 상태 백업 · 불러오기</span><small style="color:#0369A1;font-weight:800;">전체 프로필</small></div>' +
                '<div class="btn-row-2" style="margin-top:0;">' +
                  '<button type="button" class="w-primary-btn is-green" id="btn-save-stage-snap">💾 현재 상태 저장</button>' +
                  '<button type="button" class="w-primary-btn is-slate" id="btn-restore-snap"' + (snapMeta ? '' : ' disabled') + '>📂 저장본 불러오기</button>' +
                '</div>' +
                '<button type="button" class="w-primary-btn" id="btn-swap-p1-p2" style="width:100%;margin-top:8px;background:#7C3AED;">🔄 아이 1(p1) ↔ 아이 2(p2) 기기 데이터 맞바꾸기</button>' +
                '<div class="mini-hint">' + snapStr + '<br/>• 이 기기의 <b>아이 1</b>과 <b>아이 2</b>에 저장된 장비·캐쉬·포켓몬·마이홈·머지 데이터를 서로 맞바꿉니다. (실행 전 자동 백업됨)</div>' +
              '</div>' +

              // 3) 구글 라이브 TTS 연결 확인
              '<div class="setting-section">' +
                '<div class="setting-label"><span>🔊 구글 라이브 TTS 연결 확인</span></div>' +
                '<div class="tts-status-card">' +
                  '<div>상태: <span class="tts-badge ' + ttsBadgeCls + '" id="tts-st-badge">' + ttsBadgeTxt + '</span></div>' +
                  '<div>API 키: <b>' + keySourceTxt + '</b></div>' +
                '</div>' +
                '<div class="tts-select-grid">' +
                  '<select class="stage-select" id="set-tts-engine">' +
                    '<option value="auto"' + (spCfg.engine !== 'device' ? ' selected' : '') + '>엔진: 자동 (Live 우선)</option>' +
                    '<option value="device"' + (spCfg.engine === 'device' ? ' selected' : '') + '>엔진: 기기 기본만</option>' +
                  '</select>' +
                  '<select class="stage-select" id="set-tts-voice">' +
                    '<option value="Aoede"' + (spCfg.voice !== 'Puck' ? ' selected' : '') + '>👩 여자 선생님 (Aoede)</option>' +
                    '<option value="Puck"' + (spCfg.voice === 'Puck' ? ' selected' : '') + '>👨 남자 선생님 (Puck)</option>' +
                  '</select>' +
                '</div>' +
                '<input type="password" class="setting-input" id="set-tts-apikey" placeholder="Gemini API 키 직접 입력 (비워두면 공유 키 사용)" value="' + escAttr(spCfg.apiKey || '') + '" />' +
                '<div class="btn-row-2">' +
                  '<button type="button" class="w-primary-btn is-blue" id="btn-tts-save">🔑 키·음성 저장</button>' +
                  '<button type="button" class="w-primary-btn is-green" id="btn-tts-test">🔊 연결 테스트</button>' +
                '</div>' +
                '<div class="stage-row" style="margin-top:8px;">' +
                  '<span class="stage-row-title">🗣️ 영어 TTS 읽기 속도 (0.5배 ~ 1.0배)</span>' +
                  '<select class="stage-select" id="set-en-tts-rate">' +
                    '<option value="0.5"' + (enTtsRate === 0.5 ? ' selected' : '') + '>0.5배속 (아주 천천히)</option>' +
                    '<option value="0.6"' + (enTtsRate === 0.6 ? ' selected' : '') + '>0.6배속</option>' +
                    '<option value="0.7"' + (enTtsRate === 0.7 ? ' selected' : '') + '>0.7배속 (천천히)</option>' +
                    '<option value="0.8"' + (enTtsRate === 0.8 ? ' selected' : '') + '>0.8배속 (조금 천천히)</option>' +
                    '<option value="0.9"' + (enTtsRate === 0.9 ? ' selected' : '') + '>0.9배속</option>' +
                    '<option value="1.0"' + (enTtsRate === 1.0 ? ' selected' : '') + '>1.0배속 (기본 속도)</option>' +
                  '</select>' +
                '</div>' +
                '<div class="setting-toggle-row" style="margin-top:6px;">' +
                  '<span>문제 열릴 때 자동 읽어주기</span>' +
                  '<input type="checkbox" id="set-autoread" style="width:20px;height:20px;"' + (s.settings.autoRead ? ' checked' : '') + ' />' +
                '</div>' +
                '<div class="setting-toggle-row">' +
                  '<span>효과음 켜기</span>' +
                  '<input type="checkbox" id="set-sound" style="width:20px;height:20px;"' + (!s.settings.muted ? ' checked' : '') + ' />' +
                '</div>' +
              '</div>' +

              // 4) 마이홈 잠금 관리
              '<div class="setting-section">' +
                '<div class="setting-label"><span>🏠 마이홈 잠금 관리</span><small style="color:' + (myHomeUnlocked ? '#059669' : '#DC2626') + ';font-weight:800;">' + (myHomeUnlocked ? '🔓 개방됨' : '🔒 잠김 (기본)') + '</small></div>' +
                '<div class="setting-toggle-row">' +
                  '<span>마이홈 잠금 해제 (아이에게 공개)</span>' +
                  '<input type="checkbox" id="set-myhome-unlock" style="width:20px;height:20px;"' + (myHomeUnlocked ? ' checked' : '') + ' />' +
                '</div>' +
                '<div class="stage-row" style="margin-top:8px;">' +
                  '<span class="stage-row-title">📐 방 크기 테스트 (집 확장 확인 · 현재 Lv.' + curRoomLevel + ')</span>' +
                  '<div class="grade-switch-row" style="grid-template-columns:repeat(3,1fr);">' +
                    '<button type="button" class="grade-choice-btn' + (curRoomLevel === 1 ? ' active' : '') + '" data-room-lv="1">Lv.1<br/><small style="font-size:10.5px;opacity:.85;">6×6 기본</small></button>' +
                    '<button type="button" class="grade-choice-btn' + (curRoomLevel === 2 ? ' active' : '') + '" data-room-lv="2">Lv.2<br/><small style="font-size:10.5px;opacity:.85;">8×8 확장</small></button>' +
                    '<button type="button" class="grade-choice-btn' + (curRoomLevel === 3 ? ' active' : '') + '" data-room-lv="3">Lv.3<br/><small style="font-size:10.5px;opacity:.85;">10×10 대저택</small></button>' +
                  '</div>' +
                '</div>' +
                '<button type="button" class="w-primary-btn is-green" id="btn-test-myhome" style="width:100%;margin-top:8px;">🏠 부모님 테스트 입장 (' + escAttr(profileName) + ')</button>' +
                '<div class="btn-row-2">' +
                  '<button type="button" class="w-primary-btn" id="btn-unlock-myhome-all">✨ 가구 전체 개방</button>' +
                  '<button type="button" class="w-primary-btn is-danger" id="btn-reset-myhome">🔄 마이홈 초기화</button>' +
                '</div>' +
                '<div class="mini-hint">• 방 크기(Lv.1~3)와 <b>[가구 전체 개방]</b> 후 <b>[부모님 테스트 입장]</b>으로 확장 방·배치를 바로 확인해 보세요.</div>' +
              '</div>' +

              // 4-B) 플레이 제한 시간 설정
              '<div class="setting-section">' +
                '<div class="setting-label"><span>⏳ 플레이 제한 시간 설정</span><small style="color:#0369A1;font-weight:800;">' + remainLabel + '</small></div>' +
                '<div class="stage-row" style="margin-top:4px;">' +
                  '<span class="stage-row-title">하루 플레이 제한 시간 (기본 30분)</span>' +
                  '<select class="stage-select" id="set-play-limit">' +
                    '<option value="10"' + (playLimitMin === 10 ? ' selected' : '') + '>10분</option>' +
                    '<option value="15"' + (playLimitMin === 15 ? ' selected' : '') + '>15분</option>' +
                    '<option value="20"' + (playLimitMin === 20 ? ' selected' : '') + '>20분</option>' +
                    '<option value="30"' + (playLimitMin === 30 ? ' selected' : '') + '>30분 (기본)</option>' +
                    '<option value="45"' + (playLimitMin === 45 ? ' selected' : '') + '>45분</option>' +
                    '<option value="60"' + (playLimitMin === 60 ? ' selected' : '') + '>60분</option>' +
                    '<option value="0"' + (playLimitMin === 0 ? ' selected' : '') + '>무제한 (제한 없음)</option>' +
                  '</select>' +
                '</div>' +
                '<button type="button" class="w-primary-btn is-blue" id="btn-reset-play-time" style="width:100%;margin-top:8px;">🔄 오늘 남은 시간 초기화 (' + escAttr(profileName) + ')</button>' +
                (function () {
                  const mr = WorldApp.mergeRpg;
                  if (!mr || typeof mr.getPlayTimeStatus !== 'function') return '';
                  const ms = mr.getPlayTimeStatus();
                  const mMin = ms.limitMin;
                  const mRem = Math.floor(ms.remainSec / 60) + '분 ' + (ms.remainSec % 60) + '초 남음';
                  return '<div class="stage-row" style="margin-top:12px;padding-top:10px;border-top:1px dashed #CBD5E1;">' +
                    '<span class="stage-row-title">⚔️ 영웅 합체(머지 RPG) 하루 시간 · <b style="color:#2563EB;">' + mRem + '</b></span>' +
                    '<select class="stage-select" id="set-merge-play-limit">' +
                      '<option value="10"' + (mMin === 10 ? ' selected' : '') + '>10분</option>' +
                      '<option value="20"' + (mMin === 20 ? ' selected' : '') + '>20분 (기본)</option>' +
                      '<option value="30"' + (mMin === 30 ? ' selected' : '') + '>30분</option>' +
                      '<option value="45"' + (mMin === 45 ? ' selected' : '') + '>45분</option>' +
                      '<option value="60"' + (mMin === 60 ? ' selected' : '') + '>60분</option>' +
                      '<option value="120"' + (mMin === 120 ? ' selected' : '') + '>120분</option>' +
                    '</select>' +
                  '</div>' +
                  '<button type="button" class="w-primary-btn" id="btn-reset-merge-play-time" style="width:100%;margin-top:6px;">🔄 머지 RPG 남은 시간 초기화</button>';
                })() +
                '<div class="mini-hint">• 월드맵 왼쪽 상단 게이지에 남은 시간이 표시되며, 시간이 끝나면 부모님 설정에서 연장·초기화할 수 있어요.</div>' +
              '</div>' +

              // 5) 장비 관리 (모든 장비 개방 / 장비 초기화)
              '<div class="setting-section">' +
                '<div class="setting-label"><span>🧰 장비 관리 (' + escAttr(profileName) + ')</span></div>' +
                '<div class="btn-row-2" style="margin-top:0;">' +
                  '<button type="button" class="w-primary-btn" id="btn-unlock-all">✨ 모든 장비 개방</button>' +
                  '<button type="button" class="w-primary-btn is-danger" id="btn-reset-equip">🔄 장비 초기화</button>' +
                '</div>' +
                '<div class="mini-hint">• <b>장비 초기화</b>: 캐쉬 0, 기본 영웅(아폴론) + 나무 검 1개로 되돌림<br/>• <b>기존 올림푸스 수학게임</b>의 데이터와는 전혀 공유되지 않습니다.</div>' +
              '</div>' +

              '<button type="button" class="w-primary-btn is-blue" id="set-done" style="width:100%;">설정 닫기</button>' +
            '</div>' +
          '</div>' +
        '</div>';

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

      // 아이 프로필 전환 (전환 전에 현재 프로필 던전 진행 안전 저장)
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

      // 아이 이름 저장
      document.getElementById('btn-rename-profile').addEventListener('click', function () {
        const inp = document.getElementById('set-profile-name');
        const nextName = inp ? inp.value.trim() : '';
        if (!nextName) {
          statusNotice = '⚠️ 아이 이름을 입력해 주세요.';
          render();
          return;
        }
        const savedName = WorldApp.state.renameProfile(activeId, nextName);
        statusNotice = '✏️ 프로필 이름을 "' + savedName + '"(으)로 저장했어요!';
        onProfileRenamed(activeId, savedName);
        render();
      });


      // 테스트 프로필 추가(아이 3 등)
      const addTestBtn = document.getElementById('btn-add-test-profile');
      if (addTestBtn) {
        addTestBtn.addEventListener('click', function () {
          if (!WorldApp.state.addTestProfile) return;
          onBeforeProfileSwitch();
          const created = WorldApp.state.addTestProfile({ grade: g, cash: 1000 });
          WorldApp.state.switchProfile(created.id);
          statusNotice = '🧪 테스트 프로필 [' + created.name + ' · ' + created.bankGrade + '학년]을 추가하고 전환했어요!';
          onProfileSwitch(created.id);
          render();
        });
      }

      // 테스트 프로필 삭제 (p1, p2 기본 슬롯 보호)
      const delTestBtn = document.getElementById('btn-remove-test-profile');
      if (delTestBtn) {
        delTestBtn.addEventListener('click', function () {
          if (!WorldApp.state.removeTestProfile) return;
          if (!global.confirm('테스트 프로필 [' + profileName + ']을 삭제할까요?')) return;
          onBeforeProfileSwitch();
          const ok = WorldApp.state.removeTestProfile(activeId);
          if (ok) {
            statusNotice = '🗑️ 테스트 프로필을 삭제하고 기본 프로필로 돌아왔어요!';
            onProfileSwitch(WorldApp.state.getActiveProfileId());
            render();
          }
        });
      }

      // 현재 상태 전체 스냅샷 백업 저장
      document.getElementById('btn-save-stage-snap').addEventListener('click', function () {
        WorldApp.state.saveSnapshot();
        statusNotice = '💾 전체 아이 프로필 현재 상태 백업 저장 완료!';
        onSettingsChanged();
        render();
      });


      // 아이 1(p1) <-> 아이 2(p2) 기기 데이터 맞바꾸기
      const swapBtn = document.getElementById('btn-swap-p1-p2');
      if (swapBtn) {
        swapBtn.addEventListener('click', function () {
          const p1Meta = profiles.find(function (p) { return p.id === 'p1'; }) || { name: '아이 1', grade: 2 };
          const p2Meta = profiles.find(function (p) { return p.id === 'p2'; }) || { name: '아이 2', grade: 1 };
          const msg =
            '이 기기의 [' + p1Meta.name + ']와 [' + p2Meta.name + ']의 모든 게임 데이터(장비, 캐쉬, 포켓몬, 마이홈, 머지 영웅)를 서로 맞바꿀까요?\n\n' +
            '• 실행 직전 자동 백업이 저장됩니다.\n' +
            '• 각 슬롯의 학년 설정은 그대로 유지됩니다.';
          if (!global.confirm(msg)) return;
          onBeforeProfileSwitch();
          const res = WorldApp.state.swapProfilesData();
          if (global.MathBank && global.MathBank.sound) global.MathBank.sound.playVictory();
          statusNotice = '🔄 데이터 맞바꾸기 완료! 현재 [' + res.activeName + ' · ' + res.grade + '학년] 상태로 전환되었어요!';
          onSnapshotRestored();
          render();
        });
      }

      // 스냅샷 복원
      document.getElementById('btn-restore-snap').addEventListener('click', function () {
        if (!global.confirm('마지막으로 저장한 전체 아이 프로필 백업으로 복원할까요?')) return;
        if (WorldApp.state.restoreSnapshot()) {
          statusNotice = '📂 저장된 백업으로 복원했어요!';
          onSnapshotRestored();
          render();
        }
      });

      // 구글 라이브 TTS 설정 저장 & 테스트
      document.getElementById('btn-tts-save').addEventListener('click', function () {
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

      document.getElementById('btn-tts-test').addEventListener('click', function () {
        if (!sp) return;
        sp.setLiveConfig({
          engine: document.getElementById('set-tts-engine').value,
          voice: document.getElementById('set-tts-voice').value,
          apiKey: document.getElementById('set-tts-apikey').value.trim()
        });
        statusNotice = '🔊 테스트 음성을 재생하고 연결을 확인 중이에요...';
        render();
        const phrase = TTS_TEST_PHRASES[ttsTestSeq % TTS_TEST_PHRASES.length];
        ttsTestSeq += 1;
        sp.speak(phrase, true, function () {
          const after = sp.getStatus ? sp.getStatus() : {};
          if (after.mode !== 'live') {
            statusNotice = '⚪ 기기 기본 음성으로 정상 재생됨';
          } else if (after.connected) {
            statusNotice = '🟢 구글 라이브 TTS 연결 성공!';
          } else {
            statusNotice = '🟡 Live 연결 응답 지연으로 기기 음성 폴백됨';
          }
          if (document.getElementById('set-close')) render();
        });
      });

      document.getElementById('set-autoread').addEventListener('change', function (e) {
        WorldApp.state.updateSettings({ autoRead: !!e.target.checked });
        onSettingsChanged();
      });

      document.getElementById('set-sound').addEventListener('change', function (e) {
        const muted = !e.target.checked;
        WorldApp.state.updateSettings({ muted: muted });
        if (global.MythRPG && global.MythRPG.audio) global.MythRPG.audio.setMuted(muted);
        onSettingsChanged();
      });

      // 마이홈 잠금 해제 토글
      document.getElementById('set-myhome-unlock').addEventListener('change', function (e) {
        const nextUnlocked = !!e.target.checked;
        if (WorldApp.state.setMyHomeUnlocked) WorldApp.state.setMyHomeUnlocked(nextUnlocked);
        statusNotice = nextUnlocked
          ? '🔓 마이홈 잠금이 해제되었어요! 메인월드에서 입장할 수 있어요.'
          : '🔒 마이홈을 다시 잠갔어요.';
        onMyHomeLockChanged(nextUnlocked);
        render();
      });

      // 부모님 테스트 입장
      document.getElementById('btn-test-myhome').addEventListener('click', function () {
        root.innerHTML = '';
        onTestMyHome();
      });

      // 마이홈 가구 전체 개방
      document.getElementById('btn-unlock-myhome-all').addEventListener('click', function () {
        if (!WorldApp.myhome || typeof WorldApp.myhome.unlockAllFurniture !== 'function') {
          statusNotice = '⚠️ 마이홈 모듈을 불러오는 중이에요. 잠시 후 다시 시도해 주세요.';
          render();
          return;
        }
        if (!global.confirm(profileName + ' 프로필의 마이홈 모든 가구·벽장식·이불·벽지·바닥재를 개방할까요?')) return;
        WorldApp.myhome.unlockAllFurniture(activeId, g);
        if (global.MathBank && global.MathBank.sound) global.MathBank.sound.playVictory();
        statusNotice = '✨ ' + profileName + '의 마이홈 가구를 모두 개방했어요! [부모님 테스트 입장]으로 배치해 보세요.';
        render();
      });

      // 마이홈 초기화
      document.getElementById('btn-reset-myhome').addEventListener('click', function () {
        if (!WorldApp.myhome || typeof WorldApp.myhome.resetMyHome !== 'function') return;
        if (!global.confirm(profileName + ' 프로필의 마이홈 방 크기와 배치 가구를 초기 상태로 되돌릴까요?')) return;
        WorldApp.myhome.resetMyHome(activeId, g);
        statusNotice = '🔄 ' + profileName + '의 마이홈을 초기 상태로 되돌렸어요!';
        render();
      });

      // 마이홈 방 크기(집 확장 Lv.1~3) 즉시 전환
      root.querySelectorAll('[data-room-lv]').forEach(function (b) {
        b.addEventListener('click', function () {
          if (!WorldApp.myhome || typeof WorldApp.myhome.setRoomLevel !== 'function') return;
          const lv = Number(b.getAttribute('data-room-lv'));
          const applied = WorldApp.myhome.setRoomLevel(lv, activeId, g);
          const sizeTxt = applied === 3 ? '10×10 대저택' : (applied === 2 ? '8×8 확장 방' : '6×6 기본 방');
          statusNotice = '📐 ' + profileName + '의 마이홈 방 크기를 Lv.' + applied + ' (' + sizeTxt + ')으로 변경했어요!';
          render();
        });
      });

      // 영어 TTS 속도 변경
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

      // 플레이 제한 시간 변경
      const playLimitSel = document.getElementById('set-play-limit');
      if (playLimitSel) {
        playLimitSel.addEventListener('change', function (e) {
          const mins = WorldApp.state.setPlayLimitMinutes
            ? WorldApp.state.setPlayLimitMinutes(Number(e.target.value))
            : Number(e.target.value);
          statusNotice = mins <= 0
            ? '⏳ 플레이 제한 시간을 무제한으로 변경했어요!'
            : '⏳ 플레이 제한 시간을 ' + mins + '분으로 변경했어요!';
          onSettingsChanged();
          render();
        });
      }

      // 오늘 남은 시간 초기화
      const resetTimeBtn = document.getElementById('btn-reset-play-time');
      if (resetTimeBtn) {
        resetTimeBtn.addEventListener('click', function () {
          if (WorldApp.state.resetPlayTime) WorldApp.state.resetPlayTime();
          statusNotice = '🔄 ' + profileName + '의 오늘 플레이 시간을 초기화했어요!';
          onSettingsChanged();
          render();
        });
      }

      // 머지 RPG 제한 시간 변경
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

      // 머지 RPG 남은 시간 초기화
      const resetMergeBtn = document.getElementById('btn-reset-merge-play-time');
      if (resetMergeBtn) {
        resetMergeBtn.addEventListener('click', function () {
          if (WorldApp.mergeRpg && WorldApp.mergeRpg.resetPlayTimer) {
            WorldApp.mergeRpg.resetPlayTimer();
            statusNotice = '🔄 ' + profileName + '의 머지 RPG 남은 시간을 초기화했어요!';
            onSettingsChanged();
            render();
          }
        });
      }

      // 모든 장비 개방
      document.getElementById('btn-unlock-all').addEventListener('click', function () {
        if (!global.confirm(profileName + ' 프로필의 모든 영웅·무기·투구·의상을 개방할까요?')) return;
        WorldApp.state.unlockAllEquipment();
        if (global.MathBank && global.MathBank.sound) global.MathBank.sound.playVictory();
        statusNotice = '✨ ' + profileName + '의 모든 영웅과 장비를 개방했어요!';
        onSettingsChanged();
        render();
      });

      // 장비 초기화
      document.getElementById('btn-reset-equip').addEventListener('click', function () {
        if (!global.confirm(profileName + ' 프로필의 보유 캐쉬와 장비를 초기 상태(아폴론 + 나무 검 1개)로 되돌릴까요?')) return;
        WorldApp.state.resetEquipmentOnly();
        statusNotice = '🔄 ' + profileName + '의 장비를 초기 상태로 되돌렸어요!';
        onEquipmentReset();
        render();
      });

      const closeFn = function () {
        root.innerHTML = '';
        onClosed();
      };
      document.getElementById('set-close').addEventListener('click', closeFn);
      document.getElementById('set-done').addEventListener('click', closeFn);
    }

    render();
  }

  shop.openParentGateModal = openParentGateModal;
  shop.openSettingsModal = openSettingsModal;
})(window);
