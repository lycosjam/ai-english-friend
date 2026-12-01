/* =========================================================
   js/app.js · 개념탐험 2-1 메인 라우터 & 화면 렌더링
   토도수학풍 2D 플랫 벤토 홈 · 6단원 지도 · 차시별 3단계 학습 스튜디오
   ========================================================= */
(function (global) {
  'use strict';
  const MathApp = (global.MathApp = global.MathApp || {});

  const ui = {
    view: 'home', // 'home' | 'chapters' | 'unit-map' | 'lesson' | 'free-labs' | 'wrong-review'
    chapterId: 'ch1',
    lessonId: 'u1-l1',
    step: 'concept', // 'concept' | 'check' | 'apply'
    freeLabType: 'place-value-cards'
  };

  function showToast(msg) {
    const root = document.getElementById('toast-root');
    if (!root) return;
    const el = document.createElement('div');
    el.className = 'toast-msg';
    el.textContent = msg;
    root.appendChild(el);
    setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 2600);
  }

  function closeModal() {
    const root = document.getElementById('modal-root');
    if (!root) return;
    root.classList.add('hidden');
    root.setAttribute('aria-hidden', 'true');
    root.innerHTML = '';
  }

  function openModal(title, bodyHTML, onMount) {
    const root = document.getElementById('modal-root');
    if (!root) return;
    root.classList.remove('hidden');
    root.setAttribute('aria-hidden', 'false');
    root.innerHTML =
      '<div class="modal-card">' +
        '<div class="modal-header">' +
          '<h2>' + title + '</h2>' +
          '<button class="icon-btn" id="modal-close-btn" aria-label="닫기">✕</button>' +
        '</div>' +
        '<div id="modal-body">' + bodyHTML + '</div>' +
      '</div>';
    root.querySelector('#modal-close-btn').addEventListener('click', closeModal);
    root.onclick = function (e) { if (e.target === root) closeModal(); };
    if (onMount) onMount(root.querySelector('#modal-body'));
  }

  function openProfileCreateModal() {
    let selAvatar = MathApp.state.AVATARS[0];
    const html =
      '<div class="modal-box">' +
        '<div class="modal-lbl">✨ 아이 이름과 아바타를 골라주세요</div>' +
        '<input id="new-prof-name" type="text" maxlength="12" placeholder="이름 또는 별명 (예: 지우)" class="text-input" />' +
        '<div class="avatar-grid">' +
          MathApp.state.AVATARS.map(function (av, idx) {
            return '<button class="av-pick' + (idx === 0 ? ' active' : '') + '" data-av="' + av + '">' + av + '</button>';
          }).join('') +
        '</div>' +
        '<button class="btn btn-primary btn-block" id="create-prof-btn">🚀 프로필 만들기</button>' +
      '</div>';
    openModal('✨ 새 아이 프로필 추가', html, function (body) {
      body.querySelectorAll('[data-av]').forEach(function (b) {
        b.addEventListener('click', function () {
          selAvatar = b.getAttribute('data-av');
          body.querySelectorAll('[data-av]').forEach(function (x) { x.classList.remove('active'); });
          b.classList.add('active');
        });
      });
      body.querySelector('#create-prof-btn').addEventListener('click', function () {
        const nm = (body.querySelector('#new-prof-name').value || '').trim() || '탐험가';
        MathApp.state.addProfile(nm, selAvatar);
        MathApp.sound.playVictory();
        closeModal();
        render();
        showToast('🎉 ' + nm + ' 프로필로 전환했어요!');
      });
    });
  }

  /* ---------- 🤖 구글 라이브 TTS (Gemini 3.8 Live) 음성 설정 모달 ---------- */
  function openVoiceSettingsModal(onSaved) {
    const cfg = MathApp.speech.getLiveConfig();
    const st = MathApp.speech.getStatus();
    let selVoice = cfg.voice || 'Aoede';
    let selEngine = cfg.engine || 'auto';

    const statusHTML = st.mode === 'live'
      ? (cfg.sharedKey
          ? '<div class="voice-status ok">✅ 영어 앱(word.html)의 Gemini API 키가 자동 연동되어 있어요!</div>'
          : '<div class="voice-status ok">✅ 구글 라이브 TTS(Gemini 3.8 Live)가 활성화되어 있어요!</div>')
      : '<div class="voice-status soft">🔊 현재 기기 기본 음성을 사용 중이에요. Gemini API 키를 입력하면 자연스러운 AI 선생님 목소리로 바뀝니다.</div>';

    const html =
      '<div class="modal-box">' +
        statusHTML +
        '<div>' +
          '<div class="modal-lbl" style="margin-bottom:6px;">1. 음성 엔진 선택</div>' +
          '<div class="voice-opt-row">' +
            '<button class="v-opt' + (selEngine === 'auto' ? ' active' : '') + '" data-veng="auto">🤖 구글 라이브 TTS</button>' +
            '<button class="v-opt' + (selEngine === 'device' ? ' active' : '') + '" data-veng="device">🔊 기기 기본 음성</button>' +
          '</div>' +
        '</div>' +
        '<div>' +
          '<div class="modal-lbl" style="margin-bottom:6px;">2. AI 선생님 목소리</div>' +
          '<div class="voice-opt-row">' +
            '<button class="v-opt' + (selVoice === 'Aoede' ? ' active' : '') + '" data-vvoice="Aoede">👩 여자 선생님 (Aoede)</button>' +
            '<button class="v-opt' + (selVoice === 'Puck' ? ' active' : '') + '" data-vvoice="Puck">👨 남자 선생님 (Puck)</button>' +
          '</div>' +
        '</div>' +
        '<div>' +
          '<div class="modal-lbl" style="margin-bottom:4px;">3. Gemini API 키 <small style="color:#64748B;font-weight:700;">(' + (cfg.sharedKey ? '비워 두면 word.html 키 자동 사용' : '이 기기 브라우저에만 저장') + ')</small></div>' +
          '<input id="live-apikey-inp" type="password" class="text-input" placeholder="' + (cfg.sharedKey ? 'word.html 키 자동 연동 중 (변경 시 입력)' : 'AIza...') + '" value="' + (cfg.apiKey || '') + '" autocomplete="off" />' +
        '</div>' +
        '<div class="voice-btn-row">' +
          '<button class="btn btn-soft" id="live-test-btn">🔊 목소리 테스트</button>' +
          '<button class="btn btn-primary" id="live-save-btn">✓ 저장하기</button>' +
        '</div>' +
      '</div>';

    openModal('🤖 구글 라이브 TTS 음성 설정', html, function (body) {
      function applyDraft() {
        const keyVal = (body.querySelector('#live-apikey-inp').value || '').trim();
        MathApp.speech.setLiveConfig({ apiKey: keyVal, voice: selVoice, engine: selEngine });
      }
      body.querySelectorAll('[data-veng]').forEach(function (b) {
        b.addEventListener('click', function () {
          selEngine = b.getAttribute('data-veng');
          body.querySelectorAll('[data-veng]').forEach(function (x) { x.classList.remove('active'); });
          b.classList.add('active');
        });
      });
      body.querySelectorAll('[data-vvoice]').forEach(function (b) {
        b.addEventListener('click', function () {
          selVoice = b.getAttribute('data-vvoice');
          body.querySelectorAll('[data-vvoice]').forEach(function (x) { x.classList.remove('active'); });
          b.classList.add('active');
        });
      });
      body.querySelector('#live-test-btn').addEventListener('click', function () {
        applyDraft();
        MathApp.speech.speak('안녕하세요! 오늘도 재미있게 수학 원리를 탐험해 볼까요?', true);
        showToast(MathApp.speech.getStatus().mode === 'live' ? '🤖 구글 라이브 AI 음성으로 재생 중…' : '🔊 기기 기본 음성으로 재생 중…');
      });
      body.querySelector('#live-save-btn').addEventListener('click', function () {
        applyDraft();
        MathApp.sound.playCorrect();
        closeModal();
        if (typeof onSaved === 'function') onSaved();
        showToast('✅ 음성 설정을 저장했어요!');
      });
    });
  }

  /* ---------- 🔒 선생님 · 부모님 대시보드 ---------- */
  function openParentDashboard() {
    const p = MathApp.state.getActiveProfile();
    const profiles = MathApp.state.getProfiles();
    const ttsOn = MathApp.state.isTtsEnabled();
    const ttsSt = MathApp.speech.getStatus();
    const acc = p.totalSolved ? Math.round((p.totalCorrect / p.totalSolved) * 100) : 0;
    const readyChapters = MathApp.curriculum.CHAPTERS.filter(function (c) { return c.ready; });
    const allOpenLessons = MathApp.curriculum.getAllLessons();
    let totalDoneSteps = 0, totalAllSteps = 0;
    readyChapters.forEach(function (c) {
      const cp = MathApp.curriculum.getChapterProgress(c.id);
      totalDoneSteps += cp.doneSteps;
      totalAllSteps += cp.totalSteps;
    });
    const overallPct = totalAllSteps ? Math.round((totalDoneSteps / totalAllSteps) * 100) : 0;

    const lessonRows = allOpenLessons.map(function (l) {
      const ch = MathApp.curriculum.getChapter(l.chapterId);
      const prog = MathApp.state.getLessonProgress(l.id);
      const isCur = p.currentLessonId === l.id;
      return (
        '<button class="parent-lesson-row' + (isCur ? ' cur' : '') + '" data-jump-lesson="' + l.id + '">' +
          '<div><div class="pl-sub">' + ch.num + '단원 · ' + l.badge + ' · ' + l.pages + '</div><div class="pl-title">' + l.title + '</div></div>' +
          '<div class="pl-badges">' +
            (l.isReview
              ? '<span class="mini-dot ' + (prog.apply ? 'on' : '') + '">종합</span>'
              : '<span class="mini-dot ' + (prog.concept ? 'on' : '') + '">개념</span>' +
                '<span class="mini-dot ' + (prog.lab ? 'on' : '') + '">체험</span>' +
                '<span class="mini-dot ' + (prog.check ? 'on' : '') + '">확인</span>' +
                '<span class="mini-dot ' + (prog.apply ? 'on' : '') + '">응용</span>') +
          '</div>' +
        '</button>'
      );
    }).join('');

    const profRows = profiles.map(function (pr) {
      const isAct = pr.id === p.id;
      return (
        '<div class="prof-row' + (isAct ? ' active' : '') + '">' +
          '<button class="prof-pick" data-sw="' + pr.id + '">' +
            '<span class="prof-av">' + pr.avatar + '</span>' +
            '<div><b>' + pr.name + (isAct ? ' (사용중)' : '') + '</b><small>⭐ ' + (pr.stars || 0) + ' · 총 ' + (pr.totalSolved || 0) + '문제</small></div>' +
          '</button>' +
          (profiles.length > 1 ? '<button class="btn btn-soft btn-sm" data-delp="' + pr.id + '">삭제</button>' : '') +
        '</div>'
      );
    }).join('');

    const html =
      '<div class="parent-grid">' +
        '<div class="parent-stats">' +
          '<div class="pstat blue"><small>전체 진도 (1~' + readyChapters.length + '단원)</small><b>' + overallPct + '%</b></div>' +
          '<div class="pstat green"><small>정답률</small><b>' + acc + '%</b></div>' +
          '<div class="pstat gold"><small>모은 별</small><b>⭐ ' + (p.stars || 0) + '</b></div>' +
        '</div>' +
        '<div class="parent-toggle-row">' +
          '<div><b>🔊 한국어 음성 안내 (TTS)</b><small>개념 설명과 문제를 읽어줘요</small></div>' +
          '<button class="btn btn-sm ' + (ttsOn ? 'btn-success' : 'btn-soft') + '" id="p-tts">' + (ttsOn ? 'ON' : 'OFF') + '</button>' +
        '</div>' +
        '<div class="parent-toggle-row">' +
          '<div><b>🤖 구글 라이브 TTS (자연스러운 음성)</b><small>' + (ttsSt.mode === 'live' ? (ttsSt.sharedKey ? 'word.html 키 연동됨 · ' : '연결 준비됨 · ') + ttsSt.voice : 'API 키 설정 시 AI 선생님 음성 사용') + '</small></div>' +
          '<button class="btn btn-sm btn-gold" id="p-live-tts">설정 ⚙️</button>' +
        '</div>' +
        '<div>' +
          '<div class="parent-sec-head"><span>📚 열린 단원 차시 바로 이동 (1~' + readyChapters.length + '단원)</span></div>' +
          '<div class="parent-lesson-list">' + lessonRows + '</div>' +
        '</div>' +
        '<div>' +
          '<div class="parent-sec-head"><span>👨‍👩‍👧 아이 프로필</span><button class="btn btn-soft btn-sm" id="p-add">+ 새 프로필</button></div>' +
          '<div class="prof-list">' + profRows + '</div>' +
        '</div>' +
        '<div class="backup-row">' +
          '<button class="btn btn-outline btn-sm" id="p-export">⬇️ 학습 기록 백업</button>' +
          '<label class="btn btn-soft btn-sm" style="cursor:pointer;">⬆️ 백업 불러오기<input type="file" id="p-import" accept=".json" class="hidden"/></label>' +
        '</div>' +
      '</div>';

    openModal('🔒 선생님 · 부모님 관리', html, function (body) {
      body.querySelector('#p-tts').addEventListener('click', function () {
        MathApp.state.setTtsEnabled(!MathApp.state.isTtsEnabled());
        openParentDashboard();
      });
      body.querySelector('#p-live-tts').addEventListener('click', function () {
        openVoiceSettingsModal(function () { openParentDashboard(); });
      });
      body.querySelectorAll('[data-jump-lesson]').forEach(function (b) {
        b.addEventListener('click', function () {
          const lid = b.getAttribute('data-jump-lesson');
          MathApp.state.setCurrentLesson(lid);
          closeModal();
          openLesson(lid, 'concept');
        });
      });
      body.querySelector('#p-add').addEventListener('click', function () { closeModal(); openProfileCreateModal(); });
      body.querySelectorAll('[data-sw]').forEach(function (b) {
        b.addEventListener('click', function () {
          MathApp.state.switchProfile(b.getAttribute('data-sw'));
          closeModal(); render();
        });
      });
      body.querySelectorAll('[data-delp]').forEach(function (b) {
        b.addEventListener('click', function () {
          if (confirm('이 프로필을 삭제할까요?')) {
            MathApp.state.deleteProfile(b.getAttribute('data-delp'));
            openParentDashboard(); render();
          }
        });
      });
      body.querySelector('#p-export').addEventListener('click', function () {
        const blob = new Blob([MathApp.state.exportJSON()], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url; a.download = 'gaenyeom-2-1-backup-' + MathApp.state.getTodayKey() + '.json'; a.click();
        URL.revokeObjectURL(url);
        showToast('학습 기록 백업 파일을 저장했어요!');
      });
      body.querySelector('#p-import').addEventListener('change', function (e) {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        const r = new FileReader();
        r.onload = function () {
          if (MathApp.state.importJSON(r.result)) { closeModal(); render(); showToast('✅ 백업을 복원했어요!'); }
          else showToast('❌ 올바른 백업 파일이 아니에요.');
        };
        r.readAsText(file);
      });
    });
  }

  function bindParentLock(btn) {
    if (!btn) return;
    const fill = btn.querySelector('.lock-fill');
    let timer = null, progress = 0, unlocked = false;
    function reset() { if (timer) { clearInterval(timer); timer = null; } progress = 0; if (fill) fill.style.width = '0%'; }
    function startHold(e) {
      if (e.type === 'mousedown' && e.button !== 0) return;
      unlocked = false; progress = 0;
      timer = setInterval(function () {
        progress += 12;
        if (fill) fill.style.width = Math.min(100, progress) + '%';
        if (progress >= 100) { unlocked = true; reset(); MathApp.sound.playCorrect(); openParentDashboard(); }
      }, 75);
    }
    function endHold() {
      if (!unlocked) {
        reset();
        openModal('🔒 어른(선생님) 확인',
          '<p style="font-size:14px;font-weight:700;color:#475569;margin:0 0 14px;">선생님 버튼을 1초 길게 누르거나 아래 버튼을 눌러 관리 화면을 열 수 있어요.</p>' +
          '<button class="btn btn-primary btn-block" id="adult-ok">👨‍👩‍👧 어른입니다 · 열기</button>',
          function (b) { b.querySelector('#adult-ok').addEventListener('click', function () { closeModal(); openParentDashboard(); }); });
      } else reset();
    }
    btn.addEventListener('mousedown', startHold);
    btn.addEventListener('touchstart', startHold, { passive: true });
    btn.addEventListener('mouseup', endHold);
    btn.addEventListener('touchend', endHold);
    btn.addEventListener('mouseleave', reset);
  }

  let activeTheater = null;
  function stopActiveTheater() {
    if (activeTheater && typeof activeTheater.stop === 'function') {
      activeTheater.stop();
    }
    activeTheater = null;
  }

  /* ---------- 네비게이션 헬퍼 ---------- */
  function openLesson(lessonId, step) {
    stopActiveTheater();
    const lesson = MathApp.curriculum.getLesson(lessonId);
    ui.lessonId = lesson.id;
    ui.chapterId = lesson.chapterId;
    ui.step = lesson.isReview ? 'apply' : (step || 'concept');
    ui.view = 'lesson';
    MathApp.state.setCurrentLesson(lesson.id);
    MathApp.speech.stop();
    render();
    window.scrollTo(0, 0);
  }

  function navigate(viewName, extra) {
    stopActiveTheater();
    MathApp.speech.stop();
    ui.view = viewName;
    if (extra && extra.chapterId) ui.chapterId = extra.chapterId;
    if (extra && extra.freeLabType) ui.freeLabType = extra.freeLabType;
    render();
    window.scrollTo(0, 0);
  }

  /* =========================================================
     VIEW 1: 토도수학풍 2D 플랫 벤토 홈
     ========================================================= */
  function renderHome(appEl) {
    const p = MathApp.state.getActiveProfile();
    const curLesson = MathApp.curriculum.getLesson(p.currentLessonId || 'u1-l1');
    const curChapter = MathApp.curriculum.getChapter(curLesson.chapterId);
    const prog = MathApp.state.getLessonProgress(curLesson.id);
    const stepDone = curLesson.isReview
      ? (prog.apply ? 1 : 0)
      : ((prog.concept ? 1 : 0) + (prog.lab ? 1 : 0) + (prog.check ? 1 : 0) + (prog.apply ? 1 : 0));
    const stepTotal = curLesson.isReview ? 1 : 4;
    const nextStep = curLesson.isReview
      ? 'apply'
      : (!prog.concept ? 'concept' : !prog.lab ? 'lab' : !prog.check ? 'check' : 'apply');
    const nextStepName = nextStep === 'concept'
      ? '1단계 · 개념 보기'
      : nextStep === 'lab'
      ? '2단계 · 교구 체험'
      : nextStep === 'check'
      ? '3단계 · 개념 확인'
      : '4단계 · 응용 도전';
    const isMuted = MathApp.sound.isMuted();
    const wrongCount = (p.wrongNotes || []).length;
    const curChProg = MathApp.curriculum.getChapterProgress(curChapter.id);

    appEl.innerHTML =
      '<div class="tm-amber-world">' +
        '<header class="tm-topbar">' +
          '<button class="tm-user-pill" id="btn-prof">' +
            '<span class="tm-user-avatar">' + p.avatar + '</span>' +
            '<span>' + p.name + '</span>' +
          '</button>' +
          '<div class="tm-topbar-right">' +
            '<span class="tm-stat-counter">⭐ ' + (p.stars || 0) + '</span>' +
            '<button class="tm-teacher-pill" id="btn-parent-lock"><span class="lock-fill"></span><span>🔒 선생님</span></button>' +
            '<button class="tm-sound-pill" id="btn-mute" aria-label="소리">' + (isMuted ? '🔇' : '🔊') + '</button>' +
          '</div>' +
        '</header>' +

        '<main class="tm-bento-wrap">' +
          '<div class="tm-bento-left">' +
            '<button class="tm-hero-card" id="bento-today">' +
              '<span class="tm-goal-pill"><span class="tm-goal-bang">!</span> ' + curLesson.badge + ' (' + stepDone + '/' + stepTotal + ')</span>' +
              MathApp.mascots.surfingBoxMonster() +
              '<div class="tm-hero-copy">' +
                '<div class="tm-hero-title">오늘의 개념 탐험</div>' +
                '<div class="tm-hero-sub">' + nextStepName + '</div>' +
                '<div class="tm-hero-lesson">' + curChapter.num + '단원 · ' + curLesson.title + '</div>' +
              '</div>' +
            '</button>' +

            '<div class="tm-sub-row">' +
              '<button class="tm-sub-card blue" id="bento-labs">' +
                MathApp.mascots.labMonsterArt() +
                '<div><div class="tm-sub-title">자유 교구실</div><div class="tm-sub-meta">수모형·도형·덧셈뺄셈 교구</div></div>' +
              '</button>' +
              '<button class="tm-sub-card coral" id="bento-chapters">' +
                MathApp.mascots.mapBookArt() +
                '<div><div class="tm-sub-title">2-1 전체 단원</div><div class="tm-sub-meta">' + curChapter.num + '단원 ' + curChProg.pct + '% · 전 6단원</div></div>' +
              '</button>' +
            '</div>' +
          '</div>' +

          '<aside class="tm-bento-rail">' +
            '<button class="tm-rail-card" id="rail-concept">' +
              '<div class="tm-rail-pill">' + MathApp.mascots.railIconArt('concept') + '</div>' +
              '<span class="tm-rail-label">1. 개념</span>' +
            '</button>' +
            '<button class="tm-rail-card" id="rail-lab">' +
              '<div class="tm-rail-pill">' + MathApp.mascots.railIconArt('lab') + '</div>' +
              '<span class="tm-rail-label">2. 체험</span>' +
            '</button>' +
            '<button class="tm-rail-card" id="rail-check">' +
              '<div class="tm-rail-pill">' + MathApp.mascots.railIconArt('check') + '</div>' +
              '<span class="tm-rail-label">3. 개념 확인</span>' +
            '</button>' +
            '<button class="tm-rail-card" id="rail-apply">' +
              '<div class="tm-rail-pill">' + MathApp.mascots.railIconArt('apply') + '</div>' +
              '<span class="tm-rail-label">4. 응용 도전</span>' +
            '</button>' +
            '<button class="tm-rail-card tm-rail-wide" id="rail-wrong">' +
              '<div class="tm-rail-pill">' + MathApp.mascots.railIconArt('wrong') + '</div>' +
              '<span class="tm-rail-label">오답 노트' + (wrongCount ? ' (' + wrongCount + ')' : '') + '</span>' +
            '</button>' +
          '</aside>' +
        '</main>' +
      '</div>';

    bindParentLock(appEl.querySelector('#btn-parent-lock'));
    appEl.querySelector('#btn-prof').addEventListener('click', function () { MathApp.sound.playTap(); openParentDashboard(); });
    appEl.querySelector('#btn-mute').addEventListener('click', function () {
      const m = MathApp.sound.toggleMute();
      MathApp.state.setMuted(m);
      render();
    });
    appEl.querySelector('#bento-today').addEventListener('click', function () { MathApp.sound.playTap(); openLesson(curLesson.id, nextStep); });
    appEl.querySelector('#bento-labs').addEventListener('click', function () { MathApp.sound.playTap(); navigate('free-labs'); });
    appEl.querySelector('#bento-chapters').addEventListener('click', function () { MathApp.sound.playTap(); navigate('chapters'); });
    appEl.querySelector('#rail-concept').addEventListener('click', function () { MathApp.sound.playTap(); openLesson(curLesson.id, 'concept'); });
    appEl.querySelector('#rail-lab').addEventListener('click', function () { MathApp.sound.playTap(); openLesson(curLesson.id, 'lab'); });
    appEl.querySelector('#rail-check').addEventListener('click', function () { MathApp.sound.playTap(); openLesson(curLesson.id, curLesson.isReview ? 'apply' : 'check'); });
    appEl.querySelector('#rail-apply').addEventListener('click', function () { MathApp.sound.playTap(); openLesson(curLesson.id, 'apply'); });
    appEl.querySelector('#rail-wrong').addEventListener('click', function () { MathApp.sound.playTap(); navigate('wrong-review'); });
  }

  /* =========================================================
     VIEW 2: 초등 2-1 전 6단원 지도
     ========================================================= */
  function renderChapters(appEl) {
    const cards = MathApp.curriculum.CHAPTERS.map(function (ch) {
      const prog = MathApp.curriculum.getChapterProgress(ch.id);
      const manipPills = ch.manipulatives.map(function (m) {
        return '<span class="manip-tag">' + m + '</span>';
      }).join('');
      return (
        '<button class="ch-card ' + ch.color + (ch.ready ? ' ready' : ' upcoming') + '" data-ch="' + ch.id + '">' +
          '<div class="ch-top">' +
            '<span class="ch-emoji">' + ch.emoji + '</span>' +
            '<span class="ch-badge ' + (ch.ready ? 'open' : 'soon') + '">' + (ch.ready ? '학습 가능 · ' + prog.pct + '%' : '확장 예정') + '</span>' +
          '</div>' +
          '<h3 class="ch-title">' + ch.num + '단원. ' + ch.title + '</h3>' +
          '<div class="ch-pages">' + ch.textbookPages + ' · ' + ch.workbookPages + '</div>' +
          '<p class="ch-desc">' + ch.summary + '</p>' +
          '<div class="ch-manips">' + manipPills + '</div>' +
          (ch.ready
            ? '<div class="ch-bar"><div class="ch-bar-fill" style="width:' + prog.pct + '%"></div></div>'
            : '') +
        '</button>'
      );
    }).join('');

    appEl.innerHTML =
      '<div class="tm-dark-shell">' +
        '<header class="tm-dark-header">' +
          '<button class="dh-back" id="ch-home">◀ 홈</button>' +
          '<h1 class="dh-title">📚 초등 2학년 1학기 전체 단원</h1>' +
          '<span class="dh-pill">교과서 + 익힘책</span>' +
        '</header>' +
        '<main class="page-wrap">' +
          '<div class="page-intro">교과서 6개 단원을 차례대로 탐험해요! <b>' +
            MathApp.curriculum.CHAPTERS.filter(function (c) { return c.ready; }).map(function (c) { return c.num + '단원 ' + c.title; }).join(' · ') +
          '</b>이 열려 있어요.</div>' +
          '<div class="ch-grid">' + cards + '</div>' +
        '</main>' +
      '</div>';

    appEl.querySelector('#ch-home').addEventListener('click', function () { MathApp.sound.playTap(); navigate('home'); });
    appEl.querySelectorAll('[data-ch]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const ch = MathApp.curriculum.getChapter(btn.getAttribute('data-ch'));
        MathApp.sound.playTap();
        if (ch.ready) {
          navigate('unit-map', { chapterId: ch.id });
        } else {
          openModal(ch.emoji + ' ' + ch.num + '단원. ' + ch.title + ' (확장 예정)',
            '<div class="soon-modal">' +
              '<div class="ch-pages" style="margin-bottom:8px;">' + ch.textbookPages + ' · ' + ch.workbookPages + '</div>' +
              '<p style="margin:0 0 12px;font-weight:700;color:#334155;">' + ch.summary + '</p>' +
              '<div class="soon-sec"><b>🛠️ 준비될 디지털 교구</b><div class="ch-manips" style="margin-top:6px;">' +
                ch.manipulatives.map(function (m) { return '<span class="manip-tag">' + m + '</span>'; }).join('') +
              '</div></div>' +
              '<div class="soon-sec"><b>📖 교과서 차시 목록</b><ul class="soon-list">' +
                ch.plannedLessons.map(function (pl) { return '<li>' + pl + '</li>'; }).join('') +
              '</ul></div>' +
            '</div>');
        }
      });
    });
  }

  /* =========================================================
     VIEW 3: 단원 차시별 탐험 지도 (1단원: 6차시 + 단원 마무리)
     ========================================================= */
  function renderUnitMap(appEl) {
    const ch = MathApp.curriculum.getChapter(ui.chapterId);
    const lessons = MathApp.curriculum.getLessonsByChapter(ch.id);
    const chProg = MathApp.curriculum.getChapterProgress(ch.id);

    const rows = lessons.map(function (l) {
      const prog = MathApp.state.getLessonProgress(l.id);
      const allDone = l.isReview ? prog.apply : (prog.concept && prog.lab && prog.check && prog.apply);
      return (
        '<div class="lesson-card' + (allDone ? ' mastered' : '') + (l.isReview ? ' review' : '') + '">' +
          '<div class="lc-left">' +
            '<div class="lc-head">' +
              '<span class="lc-badge">' + l.badge + '</span>' +
              '<span class="lc-pages">' + l.pages + '</span>' +
              (allDone ? '<span class="lc-crown">🏆 완료</span>' : '') +
            '</div>' +
            '<h3 class="lc-title">' + l.title + '</h3>' +
            '<p class="lc-sum">' + l.summary + '</p>' +
          '</div>' +
          '<div class="lc-steps">' +
            (l.isReview
              ? '<button class="step-pill apply' + (prog.apply ? ' done' : '') + '" data-go="' + l.id + ':apply">🏆 단원 마무리 풀기 ' + (prog.apply ? '✓' : '➜') + '</button>'
              : '<button class="step-pill concept' + (prog.concept ? ' done' : '') + '" data-go="' + l.id + ':concept">🎬 1. 개념 ' + (prog.concept ? '✓' : '') + '</button>' +
                '<button class="step-pill lab' + (prog.lab ? ' done' : '') + '" data-go="' + l.id + ':lab">🖐️ 2. 체험 ' + (prog.lab ? '✓' : '') + '</button>' +
                '<button class="step-pill check' + (prog.check ? ' done' : '') + '" data-go="' + l.id + ':check">✅ 3. 개념 확인 ' + (prog.check ? '✓' : '') + '</button>' +
                '<button class="step-pill apply' + (prog.apply ? ' done' : '') + '" data-go="' + l.id + ':apply">🚀 4. 응용 문제 ' + (prog.apply ? '✓' : '') + '</button>') +
          '</div>' +
        '</div>'
      );
    }).join('');

    appEl.innerHTML =
      '<div class="tm-dark-shell">' +
        '<header class="tm-dark-header">' +
          '<button class="dh-back" id="um-back">◀ 단원 목록</button>' +
          '<h1 class="dh-title">' + ch.emoji + ' ' + ch.num + '단원. ' + ch.title + '</h1>' +
          '<span class="dh-pill">' + chProg.pct + '% 완료</span>' +
        '</header>' +
        '<main class="page-wrap">' +
          '<div class="unit-banner">' +
            '<div><b>' + ch.textbookPages + ' · ' + ch.workbookPages + '</b><p>' + ch.summary + '</p></div>' +
            '<div class="unit-ring">' + chProg.completedLessons + '/' + chProg.totalLessons + '</div>' +
          '</div>' +
          '<div class="lesson-list">' + rows + '</div>' +
        '</main>' +
      '</div>';

    appEl.querySelector('#um-back').addEventListener('click', function () { MathApp.sound.playTap(); navigate('chapters'); });
    appEl.querySelectorAll('[data-go]').forEach(function (b) {
      b.addEventListener('click', function () {
        const parts = b.getAttribute('data-go').split(':');
        MathApp.sound.playTap();
        openLesson(parts[0], parts[1]);
      });
    });
  }

  /* =========================================================
     VIEW 4: 차시별 4단계 학습 스튜디오 (개념 → 체험 → 확인 → 응용)
     ========================================================= */
  function renderLesson(appEl) {
    const lesson = MathApp.curriculum.getLesson(ui.lessonId);
    const prog = MathApp.state.getLessonProgress(lesson.id);
    const lessons = MathApp.curriculum.getLessonsByChapter(lesson.chapterId);
    const curIdx = lessons.findIndex(function (x) { return x.id === lesson.id; });
    const nextLesson = curIdx >= 0 && curIdx < lessons.length - 1 ? lessons[curIdx + 1] : null;

    const stepperHTML = lesson.isReview
      ? '<div class="stepper-bar single"><span class="st-tab active">🏆 단원 마무리 종합 확인 (6문제)</span></div>'
      : '<div class="stepper-bar">' +
          '<button class="st-tab' + (ui.step === 'concept' ? ' active' : '') + (prog.concept ? ' done' : '') + '" data-st="concept"><span>1</span> 개념' + (prog.concept ? ' ✓' : '') + '</button>' +
          '<button class="st-tab' + (ui.step === 'lab' ? ' active' : '') + (prog.lab ? ' done' : '') + '" data-st="lab"><span>2</span> 체험' + (prog.lab ? ' ✓' : '') + '</button>' +
          '<button class="st-tab' + (ui.step === 'check' ? ' active' : '') + (prog.check ? ' done' : '') + '" data-st="check"><span>3</span> 개념 확인' + (prog.check ? ' ✓' : '') + '</button>' +
          '<button class="st-tab' + (ui.step === 'apply' ? ' active' : '') + (prog.apply ? ' done' : '') + '" data-st="apply"><span>4</span> 응용 문제' + (prog.apply ? ' ✓' : '') + '</button>' +
        '</div>';

    appEl.innerHTML =
      '<div class="tm-dark-shell">' +
        '<header class="tm-dark-header">' +
          '<button class="dh-back" id="ls-back">◀ 차시 목록</button>' +
          '<div class="dh-center">' +
            '<h1 class="dh-title">' + lesson.badge + ' · ' + lesson.title + '</h1>' +
            '<div class="dh-sub">' + lesson.pages + '</div>' +
          '</div>' +
          '<button class="dh-home-btn" id="ls-home" aria-label="홈">🏠</button>' +
        '</header>' +
        stepperHTML +
        '<main class="page-wrap" id="lesson-body"></main>' +
      '</div>';

    appEl.querySelector('#ls-back').addEventListener('click', function () { MathApp.sound.playTap(); navigate('unit-map', { chapterId: lesson.chapterId }); });
    appEl.querySelector('#ls-home').addEventListener('click', function () { MathApp.sound.playTap(); navigate('home'); });
    appEl.querySelectorAll('[data-st]').forEach(function (b) {
      b.addEventListener('click', function () {
        MathApp.sound.playTap();
        openLesson(lesson.id, b.getAttribute('data-st'));
      });
    });

    const bodyEl = appEl.querySelector('#lesson-body');

    /* --- STEP 1: 개념 (눈으로 보는 원리 극장 전용 공간) --- */
    if (ui.step === 'concept') {
      bodyEl.innerHTML =
        '<div class="concept-stack">' +
          '<div id="theater-mount"></div>' +
          '<div class="step-footer-cta">' +
            '<button class="btn btn-success btn-lg btn-block" id="go-step-lab">🖐️ 개념을 이해했어요! 2단계 교구 체험하기 ➜</button>' +
          '</div>' +
        '</div>';

      if (MathApp.theater && MathApp.theater.mountTheater) {
        activeTheater = MathApp.theater.mountTheater(
          bodyEl.querySelector('#theater-mount'),
          lesson,
          openVoiceSettingsModal
        );
      }

      bodyEl.querySelector('#go-step-lab').addEventListener('click', function () {
        const isNew = MathApp.state.markStepComplete(lesson.id, 'concept');
        MathApp.sound.playCorrect();
        if (isNew) showToast('⭐ 1단계 개념 완료! 별 +1개 획득!');
        openLesson(lesson.id, 'lab');
      });
      return;
    }

    /* --- STEP 2: 체험 (인터랙티브 디지털 교구 전용 공간) --- */
    if (ui.step === 'lab') {
      const missionDone = {};
      const missions = (lesson.labConfig && lesson.labConfig.missions) || [];
      const missionsHTML = missions.length
        ? '<div class="mission-box" id="mission-box">' +
            '<div class="mission-title">🎯 직접 움직여 보며 미션 달성하기!</div>' +
            missions.map(function (m) {
              return '<div class="mission-row" data-mid="' + m.id + '"><span class="m-check">⬜</span><span>' + m.text + '</span></div>';
            }).join('') +
          '</div>'
        : '';

      bodyEl.innerHTML =
        '<div class="concept-stack">' +
          '<section class="lab-card lab-dedicated">' +
            '<div class="lab-head">' +
              '<span class="cc-tag lab">🖐️ 직접 만져보는 교구 체험</span>' +
              '<h2>' + lesson.labTitle + '</h2>' +
            '</div>' +
            missionsHTML +
            '<div id="lab-mount"></div>' +
          '</section>' +
          '<div class="step-footer-cta">' +
            '<button class="btn btn-primary btn-lg btn-block" id="go-step-check">✅ 체험을 마쳤어요! 3단계 개념 확인 풀기 ➜</button>' +
          '</div>' +
        '</div>';

      MathApp.labs.mountLab(bodyEl.querySelector('#lab-mount'), lesson.labType, lesson.labConfig, function (mid) {
        if (!missionDone[mid]) {
          missionDone[mid] = true;
          const row = bodyEl.querySelector('[data-mid="' + mid + '"]');
          if (row) {
            row.classList.add('done');
            const ck = row.querySelector('.m-check');
            if (ck) ck.textContent = '✅';
          }
          showToast('🌟 체험 미션 달성! 아주 잘했어요!');
        }
      });

      bodyEl.querySelector('#go-step-check').addEventListener('click', function () {
        const isNew = MathApp.state.markStepComplete(lesson.id, 'lab');
        MathApp.sound.playCorrect();
        if (isNew) showToast('⭐ 2단계 교구 체험 완료! 별 +1개 획득!');
        openLesson(lesson.id, 'check');
      });
      return;
    }

    /* --- STEP 3: 개념 확인 문제 --- */
    if (ui.step === 'check') {
      MathApp.quiz.mountQuiz(bodyEl, {
        mode: 'check',
        lessonId: lesson.id,
        lessonTitle: lesson.title,
        questions: lesson.checkQuestions,
        nextLabel: '🚀 4단계 응용 문제 도전하기 ➜',
        onComplete: function () {
          openLesson(lesson.id, 'apply');
        }
      });
      return;
    }

    /* --- STEP 4: 응용 문제 (3단계 힌트 포함) --- */
    MathApp.quiz.mountQuiz(bodyEl, {
      mode: 'apply',
      lessonId: lesson.id,
      lessonTitle: lesson.title,
      questions: lesson.applyQuestions,
      nextLabel: nextLesson ? ('다음 차시 (' + nextLesson.badge + ') 가기 ➜') : '🏆 단원 지도로 돌아가기',
      onComplete: function () {
        if (nextLesson) openLesson(nextLesson.id, nextLesson.isReview ? 'apply' : 'concept');
        else navigate('unit-map', { chapterId: lesson.chapterId });
      }
    });
  }

  /* =========================================================
     VIEW 5: 자유 교구실 (1·2단원 12종 디지털 교구 자유 체험)
     ========================================================= */
  function renderFreeLabs(appEl) {
    const LAB_LIST = [
      { id: 'ten-to-hundred', icon: '🧱', name: '십→백 합체' },
      { id: 'hundreds-builder', icon: '📦', name: '몇백 상자' },
      { id: 'baseten-3digit', icon: '🔢', name: '수모형 조립' },
      { id: 'place-value-cards', icon: '🎴', name: '자릿값 카드' },
      { id: 'skip-count-line', icon: '🚂', name: '뛰어 세기' },
      { id: 'compare-tower', icon: '⚖️', name: '크기 비교' },
      { id: 'geoboard-tri', icon: '🔺', name: '점판 삼각형' },
      { id: 'geoboard-quad', icon: '🟦', name: '점판 사각형' },
      { id: 'circle-explorer', icon: '⭕', name: '원 굴리기' },
      { id: 'tangram-puzzle', icon: '🧩', name: '칠교판 퍼즐' },
      { id: 'cube-position-lab', icon: '🧭', name: '쌓기 위치' },
      { id: 'cube-builder-3d', icon: '🏗️', name: '3D 쌓기나무' },
      { id: 'add-carry-lab', icon: '➕', name: '받아올림 합체' },
      { id: 'sub-borrow-lab', icon: '➖', name: '받아내림 풀기' },
      { id: 'three-num-train', icon: '🚦', name: '세 수 순서' },
      { id: 'relation-board', icon: '🔗', name: '덧셈·뺄셈 관계' },
      { id: 'box-solver-lab', icon: '🔲', name: '□ 구하기' }
    ];

    appEl.innerHTML =
      '<div class="tm-dark-shell">' +
        '<header class="tm-dark-header">' +
          '<button class="dh-back" id="fl-home">◀ 홈</button>' +
          '<h1 class="dh-title">🖐️ 자유 교구실 (' + LAB_LIST.length + '종)</h1>' +
          '<span class="dh-pill">자유 체험</span>' +
        '</header>' +
        '<main class="page-wrap">' +
          '<div class="lab-picker">' +
            LAB_LIST.map(function (it) {
              return '<button class="lp-btn' + (ui.freeLabType === it.id ? ' active' : '') + '" data-lt="' + it.id + '">' + it.icon + ' ' + it.name + '</button>';
            }).join('') +
          '</div>' +
          '<div class="lab-card" id="free-lab-stage"></div>' +
        '</main>' +
      '</div>';

    appEl.querySelector('#fl-home').addEventListener('click', function () { MathApp.sound.playTap(); navigate('home'); });
    appEl.querySelectorAll('[data-lt]').forEach(function (b) {
      b.addEventListener('click', function () {
        MathApp.sound.playTap();
        ui.freeLabType = b.getAttribute('data-lt');
        render();
      });
    });
    MathApp.labs.mountLab(appEl.querySelector('#free-lab-stage'), ui.freeLabType, {}, function () {});
  }

  /* =========================================================
     VIEW 6: 오답 노트 복습
     ========================================================= */
  function renderWrongReview(appEl) {
    const p = MathApp.state.getActiveProfile();
    const notes = p.wrongNotes || [];

    appEl.innerHTML =
      '<div class="tm-dark-shell">' +
        '<header class="tm-dark-header">' +
          '<button class="dh-back" id="wr-home">◀ 홈</button>' +
          '<h1 class="dh-title">📝 오답 노트 복습</h1>' +
          '<span class="dh-pill">' + notes.length + '문제</span>' +
        '</header>' +
        '<main class="page-wrap" id="wr-body"></main>' +
      '</div>';

    appEl.querySelector('#wr-home').addEventListener('click', function () { MathApp.sound.playTap(); navigate('home'); });
    const wrBody = appEl.querySelector('#wr-body');
    if (!notes.length) {
      wrBody.innerHTML =
        '<div class="summary-card">' +
          '<div class="summary-trophy">🌟</div>' +
          '<h2>틀린 문제가 하나도 없어요!</h2>' +
          '<p class="summary-sub">정말 대단해요! 새로운 차시에 도전해 볼까요?</p>' +
          '<button class="btn btn-primary" id="wr-go-ch">📚 단원 탐험하러 가기</button>' +
        '</div>';
      wrBody.querySelector('#wr-go-ch').addEventListener('click', function () { navigate('chapters'); });
      return;
    }

    MathApp.quiz.mountQuiz(wrBody, {
      mode: 'wrong',
      questions: notes.map(function (w) { return w.question; }).filter(Boolean),
      nextLabel: '🏠 홈으로 돌아가기',
      onComplete: function () { navigate('home'); }
    });
  }

  function render() {
    const appEl = document.getElementById('app');
    if (!appEl) return;
    if (ui.view === 'home') renderHome(appEl);
    else if (ui.view === 'chapters') renderChapters(appEl);
    else if (ui.view === 'unit-map') renderUnitMap(appEl);
    else if (ui.view === 'lesson') renderLesson(appEl);
    else if (ui.view === 'free-labs') renderFreeLabs(appEl);
    else if (ui.view === 'wrong-review') renderWrongReview(appEl);
  }

  function boot() {
    MathApp.sound.setMuted(MathApp.state.isMuted());
    MathApp.speech.setEnabled(MathApp.state.isTtsEnabled());
    render();
  }

  global.addEventListener('DOMContentLoaded', boot);
  MathApp.app = { render: render, openLesson: openLesson, navigate: navigate };
})(window);
