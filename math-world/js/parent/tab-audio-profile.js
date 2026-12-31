/* =========================================================
 * js/parent/tab-audio-profile.js · 부모 설정 모달 [소리 / 프로필 관리] 모듈 (패턴 A)
 * - WorldApp._parentTabs.audioProfile 등록
 * - speechSynthesis voiceschanged 리스너 등록/해제 헬퍼 제공
 * ========================================================= */
(function (global) {
  'use strict';
  const WorldApp = (global.WorldApp = global.WorldApp || {});
  const parentTabs = (WorldApp._parentTabs = WorldApp._parentTabs || {});

  let ttsTestSeq = 0;
  const TTS_TEST_PHRASES = [
    '안녕하세요! 올림포스 수학 월드 음성이 정상적으로 연결되었습니다.',
    '반갑습니다! 올림포스 수학 월드 음성이 또렷하게 잘 들리나요?'
  ];

  function renderSoundTab(ctx) {
    const escAttr = ctx.escAttr;
    const s = ctx.s;
    const enTtsRate = ctx.enTtsRate;
    const openAcc = ctx.openAcc;
    const sp = ctx.sp;
    const spCfg = ctx.spCfg;
    const ttsBadgeCls = ctx.ttsBadgeCls;
    const ttsBadgeTxt = ctx.ttsBadgeTxt;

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

    return (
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
      '</details>'
    );
  }

  function bindSoundTab(ctx) {
    const sp = ctx.sp;
    const autoReadInp = document.getElementById('set-autoread');
    if (autoReadInp) {
      autoReadInp.addEventListener('change', function (e) {
        WorldApp.state.updateSettings({ autoRead: !!e.target.checked });
        ctx.onSettingsChanged();
      });
    }
    const soundInp = document.getElementById('set-sound');
    if (soundInp) {
      soundInp.addEventListener('change', function (e) {
        const muted = !e.target.checked;
        WorldApp.state.updateSettings({ muted: muted });
        if (global.MythRPG && global.MythRPG.audio) global.MythRPG.audio.setMuted(muted);
        ctx.onSettingsChanged();
      });
    }
    const enRateSel = document.getElementById('set-en-tts-rate');
    if (enRateSel) {
      enRateSel.addEventListener('change', function (e) {
        const applied = WorldApp.state.setEnglishTtsRate
          ? WorldApp.state.setEnglishTtsRate(Number(e.target.value))
          : Number(e.target.value);
        ctx.setStatusNotice('🗣️ 영어 TTS 속도를 ' + applied.toFixed(1) + '배속으로 설정했어요!');
        ctx.render();
      });
    }
    const ttsDeviceVoiceSel = document.getElementById('set-tts-device-voice');
    if (ttsDeviceVoiceSel) {
      ttsDeviceVoiceSel.addEventListener('change', function () {
        if (sp && sp.setLiveConfig) {
          sp.setLiveConfig({ deviceVoice: ttsDeviceVoiceSel.value });
          ctx.setStatusNotice('🗣️ 기기 TTS 음성을 변경했어요!');
          ctx.render();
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
          ctx.setStatusNotice('🔑 TTS 음성 설정을 저장했어요!');
          ctx.render();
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
        ctx.setStatusNotice('🔊 테스트 음성을 재생 중이에요...');
        ctx.render();
        const phrase = TTS_TEST_PHRASES[ttsTestSeq % TTS_TEST_PHRASES.length];
        ttsTestSeq += 1;
        sp.speak(phrase, true, function () {
          const after = sp.getStatus ? sp.getStatus() : {};
          if (after.mode !== 'live') ctx.setStatusNotice('⚪ 기기 기본 음성으로 정상 재생됨');
          else if (after.connected) ctx.setStatusNotice('🟢 구글 라이브 TTS 연결 성공!');
          else ctx.setStatusNotice('🟡 Live 지연으로 기기 음성 폴백됨');
          if (document.getElementById('set-close')) ctx.render();
        });
      });
    }
  }

  function renderProfileAccordion(ctx) {
    const escAttr = ctx.escAttr;
    const openAcc = ctx.openAcc;
    const activeId = ctx.activeId;
    const profileName = ctx.profileName;
    return (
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
      '</details>'
    );
  }

  function bindProfileAccordion(ctx) {
    const activeId = ctx.activeId;
    const profileName = ctx.profileName;
    const g = ctx.g;

    const renameBtn = document.getElementById('btn-rename-profile');
    if (renameBtn) {
      renameBtn.addEventListener('click', function () {
        const inp = document.getElementById('set-profile-name');
        const nextName = inp ? inp.value.trim() : '';
        if (!nextName) { ctx.setStatusNotice('⚠️ 아이 이름을 입력해 주세요.'); ctx.render(); return; }
        const savedName = WorldApp.state.renameProfile(activeId, nextName);
        ctx.setStatusNotice('✏️ 이름을 "' + savedName + '"(으)로 저장했어요!');
        ctx.onProfileRenamed(activeId, savedName);
        ctx.render();
      });
    }
    const addTestBtn = document.getElementById('btn-add-test-profile');
    if (addTestBtn) {
      addTestBtn.addEventListener('click', function () {
        if (!WorldApp.state.addTestProfile) return;
        ctx.onBeforeProfileSwitch();
        const created = WorldApp.state.addTestProfile({ grade: g, cash: 1000 });
        WorldApp.state.switchProfile(created.id);
        ctx.setStatusNotice('🧪 테스트 프로필 [' + created.name + '] 추가 완료!');
        ctx.onProfileSwitch(created.id);
        ctx.refreshCloudMeta(created.id, true);
        ctx.render();
      });
    }
    const delTestBtn = document.getElementById('btn-remove-test-profile');
    if (delTestBtn) {
      delTestBtn.addEventListener('click', function () {
        if (!WorldApp.state.removeTestProfile) return;
        if (!global.confirm('테스트 프로필 [' + profileName + ']을 삭제할까요?')) return;
        ctx.onBeforeProfileSwitch();
        if (WorldApp.state.removeTestProfile(activeId)) {
          ctx.setStatusNotice('🗑️ 테스트 프로필을 삭제했어요!');
          ctx.onProfileSwitch(WorldApp.state.getActiveProfileId());
          ctx.render();
        }
      });
    }
  }

  parentTabs.audioProfile = {
    renderSoundTab: renderSoundTab,
    bindSoundTab: bindSoundTab,
    renderProfileAccordion: renderProfileAccordion,
    bindProfileAccordion: bindProfileAccordion
  };
})(window);
