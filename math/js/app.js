/* =========================================================
   js/app.js · 실제 토도수학 (E3hah3z0dAQ) 2D 플랫 벤토 홈 · 돌다리 맵 · 자유 모드 TV · 어른 설정
   ========================================================= */
(function (global) {
  'use strict';
  const SemApp = (global.SemApp = global.SemApp || {});

  const ui = {
    view: 'home', // 'home' | 'adventure-map' | 'free-mode' | 'principle-hub' | 'battle' | 'exam' | 'session'
    session: null // null | { kind, unitId, examId, customProblems }
  };

  function showToast(msg) {
    const root = document.getElementById('toast-root');
    if (!root) return;
    const el = document.createElement('div');
    el.className = 'toast-msg';
    el.textContent = msg;
    root.appendChild(el);
    setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 2500);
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
          '<button class="icon-btn" id="modal-close-btn">✕</button>' +
        '</div>' +
        '<div id="modal-body">' + bodyHTML + '</div>' +
      '</div>';

    root.querySelector('#modal-close-btn').addEventListener('click', closeModal);
    root.addEventListener('click', function (e) { if (e.target === root) closeModal(); });
    if (onMount) onMount(root.querySelector('#modal-body'));
  }

  /* ---------- 첫 프로필 만들기 ---------- */
  function openProfileCreateModal(isOnboarding) {
    const profiles = SemApp.state.getProfiles();
    let selAvatar = SemApp.state.AVATARS[0];

    const formHTML =
      '<div style="background:#FFFDF5;border:2px solid #FDE68A;border-radius:18px;padding:14px;">' +
        '<div style="font-size:14px;font-weight:900;margin-bottom:8px;">✨ 아이 이름과 아바타를 골라주세요</div>' +
        '<input id="new-prof-name" type="text" maxlength="12" placeholder="이름 또는 별명 (예: 지우, 송구름)" style="width:100%;padding:11px 13px;border-radius:14px;border:2px solid #93C5FD;font-size:16px;font-weight:800;margin-bottom:12px;" />' +
        '<div style="font-size:12px;font-weight:800;color:#64748B;margin-bottom:6px;">아바타 고르기</div>' +
        '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:16px;">' +
          SemApp.state.AVATARS.map(function (av, idx) {
            return '<button class="icon-btn" style="font-size:22px;border:2.5px solid ' + (idx === 0 ? '#2563EB' : 'transparent') + ';" data-av="' + av + '">' + av + '</button>';
          }).join('') +
        '</div>' +
        '<button class="btn btn-primary btn-block" id="create-prof-btn">🚀 셈탐험 2-1 시작하기!</button>' +
      '</div>';

    openModal(isOnboarding ? '🌟 셈탐험 2-1에 오신 걸 환영해요!' : '✨ 새 아이 프로필 추가', formHTML, function (body) {
      body.querySelectorAll('[data-av]').forEach(function (b) {
        b.addEventListener('click', function () {
          selAvatar = b.getAttribute('data-av');
          body.querySelectorAll('[data-av]').forEach(function (x) { x.style.borderColor = 'transparent'; });
          b.style.borderColor = '#2563EB';
        });
      });
      body.querySelector('#create-prof-btn').addEventListener('click', function () {
        const nm = (body.querySelector('#new-prof-name').value || '').trim() || ('탐험가' + (profiles.length + 1));
        SemApp.state.addProfile(nm, selAvatar, 'dragon');
        SemApp.sound.playVictory();
        SemApp.sound.burstConfetti(28);
        ui.view = 'home'; ui.session = null;
        closeModal();
        render();
        showToast('🎉 ' + nm + ' 탐험가님, 환영해요!');
      });
    });
  }

  /* ---------- 🔒 어른(선생님) 전용 대시보드 ---------- */
  function openParentDashboard() {
    const p = SemApp.state.getActiveProfile();
    if (!p) return;
    const profiles = SemApp.state.getProfiles();
    const ttsOn = SemApp.state.isTtsEnabled();
    const autoAdv = SemApp.state.isAutoAdvance();
    const curUnit = SemApp.curriculum.getUnit(p.currentUnitId || 'u3-3');
    const focusedType = SemApp.state.getFocusedProblemType();
    const acc = p.totalSolved ? Math.round((p.totalCorrect / p.totalSolved) * 100) : 0;
    const wrongCount = (p.wrongNotes || []).length;

    const TYPE_LABELS = {
      'mixed': '🎲 모든 유형 골고루',
      'horizontal-strategy': '✏️ 가로셈 여러 방법',
      'vertical-calc': '📐 세로셈 올림·내림',
      'dart-sum': '🎯 과녁 합 맞히기',
      'dart-diff': '🎯 과녁 차 맞히기',
      'pyramid': '🔺 연결 피라미드',
      'card-target': '🃏 수 카드 목표 식',
      'vertical-cards': '🧩 세로셈 카드 추론',
      'card-maxmin': '🏆 가장 큰/작은 수',
      'find-error': '🔍 틀린 계산 고치기',
      'tape-blank': '🎀 띠 그림 □ 구하기',
      'triangle-relation': '🔺 세 수 삼각형',
      'fill-blank': '⬜ 빈칸 □ 구하기',
      'three-calc': '🔢 세 수의 계산',
      'place-value': '🧱 자릿값 알기',
      'read-write': '✍️ 수 쓰고 읽기',
      'ox-concept': '⭕ O/X 개념 확인',
      'skip-train': '🚂 기차 뛰어 세기',
      'compare': '⚖️ 크기 비교',
      'group-bundle': '📦 묶어 세기',
      'times-compare': '✖️ 몇 배인지 알기',
      'repeated-add': '➕ 같은 수 더하기',
      'multiply-expr': '✖️ 곱셈식 구하기',
      'repeated-to-mul': '🔄 덧셈→곱셈식',
      'word-problem': '📖 생활 문장제'
    };

    const typeButtons = ['mixed'].concat(curUnit.problemTypes).map(function (tKey) {
      const isAct = focusedType === tKey || (focusedType !== 'mixed' && curUnit.problemTypes.indexOf(focusedType) === -1 && tKey === 'mixed');
      return '<button class="strategy-tab ' + (isAct ? 'active' : '') + '" data-focus-type="' + tKey + '">' + (TYPE_LABELS[tKey] || tKey) + '</button>';
    }).join('');

    const unitCards = SemApp.curriculum.UNITS.map(function (u) {
      const stages = SemApp.state.getUnitStages(u.id);
      const doneCnt = stages.filter(Boolean).length;
      const isCur = p.currentUnitId === u.id;
      return (
        '<button style="width:100%;text-align:left;padding:9px 12px;border-radius:14px;border:2px solid ' + (isCur ? '#2563EB' : '#E2E8F0') + ';background:' + (isCur ? '#EFF6FF' : '#FFFFFF') + ';display:flex;justify-content:space-between;align-items:center;gap:8px;" data-pick-unit="' + u.id + '">' +
          '<div><div style="font-size:11px;font-weight:800;color:#64748B;">' + u.chapterName + ' · ' + u.textbookPages + '</div>' +
          '<div style="font-size:13px;font-weight:900;color:#1E293B;">' + u.order + '. ' + u.title + (isCur ? ' (현재)' : '') + '</div></div>' +
          '<span class="pill ' + (doneCnt === 5 ? 'pill-green' : 'pill-gold') + '">' + doneCnt + '/5</span>' +
        '</button>'
      );
    }).join('');

    const profRows = profiles.map(function (pr) {
      const isAct = pr.id === p.id;
      return (
        '<div style="display:flex;align-items:center;justify-content:space-between;padding:8px 10px;border-radius:12px;border:2px solid ' + (isAct ? '#3B82F6' : '#E2E8F0') + ';background:' + (isAct ? '#EFF6FF' : '#F8FAFC') + ';">' +
          '<button style="display:flex;align-items:center;gap:8px;flex:1;text-align:left;" data-sw="' + pr.id + '">' +
            '<span style="font-size:22px;">' + pr.avatar + '</span>' +
            '<div><div style="font-weight:900;font-size:14px;">' + pr.name + (isAct ? ' (사용중)' : '') + '</div><div style="font-size:11px;color:#64748B;">총 ' + (pr.totalSolved || 0) + '문제 · 🔥 ' + (pr.streak || 0) + '일</div></div>' +
          '</button>' +
          (profiles.length > 1 ? '<button class="btn btn-soft btn-sm" data-delp="' + pr.id + '">삭제</button>' : '') +
        '</div>'
      );
    }).join('');

    const examHistory = SemApp.state.getExamHistory();
    const recentExamHTML = examHistory.length
      ? '<div style="background:#F0FDF4;border:1.5px solid #BBF7D0;border-radius:16px;padding:11px;">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">' +
            '<span style="font-size:13px;font-weight:900;color:#166534;">📝 최근 단원평가 성적</span>' +
            '<button class="btn btn-soft btn-sm" id="p-exam-go">단원평가 열기</button>' +
          '</div>' +
          '<div style="display:grid;gap:5px;">' +
            examHistory.slice(0, 3).map(function (h) {
              return '<div style="display:flex;justify-content:space-between;font-size:12px;font-weight:800;color:#1E293B;background:#FFFFFF;padding:6px 10px;border-radius:10px;">' +
                '<span>' + h.title + ' (' + h.date + ')</span>' +
                '<span style="color:#16A34A;">' + h.score + '점 (' + h.correct + '/' + h.total + ')</span>' +
              '</div>';
            }).join('') +
          '</div>' +
        '</div>'
      : '';

    const html =
      '<div style="display:grid;gap:12px;">' +
        '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;text-align:center;">' +
          '<div style="background:#EFF6FF;padding:9px;border-radius:14px;"><div style="font-size:11px;font-weight:800;color:#2563EB;">총 풀이</div><div style="font-size:18px;font-weight:900;">' + p.totalSolved + '</div></div>' +
          '<div style="background:#DCFCE7;padding:9px;border-radius:14px;"><div style="font-size:11px;font-weight:800;color:#16A34A;">정답률</div><div style="font-size:18px;font-weight:900;">' + acc + '%</div></div>' +
          '<div style="background:#FEF3C7;padding:9px;border-radius:14px;"><div style="font-size:11px;font-weight:800;color:#B45309;">단원평가</div><div style="font-size:18px;font-weight:900;">' + examHistory.length + '회</div></div>' +
        '</div>' +
        recentExamHTML +

        '<div style="display:grid;gap:7px;">' +
          '<div style="display:flex;align-items:center;justify-content:space-between;background:#F8FAFC;padding:9px 12px;border-radius:14px;border:1.5px solid #E2E8F0;">' +
            '<div><div style="font-weight:900;font-size:13px;">⚡ 정답 맞히면 자동 다음 문제</div><div style="font-size:11px;color:#64748B;">다음 버튼을 누르지 않아도 자동 진행해요</div></div>' +
            '<button class="btn btn-sm ' + (autoAdv ? 'btn-success' : 'btn-soft') + '" id="p-toggle-auto">' + (autoAdv ? 'ON' : 'OFF') + '</button>' +
          '</div>' +
          '<div style="display:flex;align-items:center;justify-content:space-between;background:#F8FAFC;padding:9px 12px;border-radius:14px;border:1.5px solid #E2E8F0;">' +
            '<div><div style="font-weight:900;font-size:13px;">🔊 한국어 자동 음성 안내 (TTS)</div><div style="font-size:11px;color:#64748B;">문제를 목소리로 읽어줘요</div></div>' +
            '<button class="btn btn-sm ' + (ttsOn ? 'btn-success' : 'btn-soft') + '" id="p-toggle-tts">' + (ttsOn ? 'ON' : 'OFF') + '</button>' +
          '</div>' +
        '</div>' +

        '<div style="background:#FFFBEB;border:1.5px solid #FDE68A;border-radius:16px;padding:11px;">' +
          '<div style="font-size:13px;font-weight:900;color:#92400E;margin-bottom:6px;">🔄 같은 유형의 다른 문제 집중 연습 (' + curUnit.title + ')</div>' +
          '<div class="strategy-tabs" style="margin-bottom:8px;">' + typeButtons + '</div>' +
          '<button class="btn btn-gold btn-sm btn-block" id="p-launch-focused">▶ 선택한 유형의 새 문제 바로 풀기</button>' +
        '</div>' +

        '<div>' +
          '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">' +
            '<span style="font-size:13px;font-weight:900;">📚 2-1 단원 변경</span>' +
            (wrongCount ? '<button class="btn btn-outline btn-sm" id="p-wrong-go">📝 오답 ' + wrongCount + '문제</button>' : '') +
          '</div>' +
          '<div style="display:grid;gap:6px;max-height:190px;overflow-y:auto;">' + unitCards + '</div>' +
        '</div>' +

        '<div>' +
          '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">' +
            '<span style="font-size:13px;font-weight:900;">👨‍👩‍👧‍👦 아이 프로필 전환</span>' +
            '<button class="btn btn-soft btn-sm" id="p-add-prof">+ 새 프로필</button>' +
          '</div>' +
          '<div style="display:grid;gap:6px;">' + profRows + '</div>' +
        '</div>' +

        '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">' +
          '<button class="btn btn-outline btn-sm" id="p-export">⬇️ 기록 백업 (JSON)</button>' +
          '<label class="btn btn-soft btn-sm" style="cursor:pointer;">⬆️ 백업 불러오기<input type="file" id="p-import" accept=".json" class="hidden"/></label>' +
        '</div>' +
      '</div>';

    openModal('🔒 선생님 · 부모님 설정', html, function (body) {
      body.querySelector('#p-toggle-auto').addEventListener('click', function () {
        SemApp.state.setAutoAdvance(!SemApp.state.isAutoAdvance());
        openParentDashboard();
      });
      body.querySelector('#p-toggle-tts').addEventListener('click', function () {
        SemApp.state.setTtsEnabled(!SemApp.state.isTtsEnabled());
        openParentDashboard();
      });
      body.querySelectorAll('[data-focus-type]').forEach(function (b) {
        b.addEventListener('click', function () {
          SemApp.sound.playTap();
          SemApp.state.setFocusedProblemType(b.getAttribute('data-focus-type'));
          openParentDashboard();
        });
      });
      body.querySelector('#p-launch-focused').addEventListener('click', function () {
        closeModal();
        startSession('stage4-workbook', curUnit.id);
      });
      const wBtn = body.querySelector('#p-wrong-go');
      if (wBtn) wBtn.addEventListener('click', function () { closeModal(); startSession('wrong-review', p.currentUnitId); });
      const exBtn = body.querySelector('#p-exam-go');
      if (exBtn) exBtn.addEventListener('click', function () { closeModal(); navigateView('exam'); });
      body.querySelectorAll('[data-pick-unit]').forEach(function (b) {
        b.addEventListener('click', function () {
          SemApp.state.setCurrentUnit(b.getAttribute('data-pick-unit'));
          SemApp.sound.playCorrect();
          ui.view = 'home'; ui.session = null;
          closeModal();
          render();
          showToast('🗺️ 오늘의 모험 단원을 변경했어요!');
        });
      });
      body.querySelectorAll('[data-sw]').forEach(function (b) {
        b.addEventListener('click', function () {
          SemApp.state.switchProfile(b.getAttribute('data-sw'));
          ui.view = 'home'; ui.session = null;
          closeModal(); render();
        });
      });
      body.querySelectorAll('[data-delp]').forEach(function (b) {
        b.addEventListener('click', function () {
          if (confirm('이 프로필을 삭제할까요?')) {
            SemApp.state.deleteProfile(b.getAttribute('data-delp'));
            openParentDashboard(); render();
          }
        });
      });
      body.querySelector('#p-add-prof').addEventListener('click', function () { closeModal(); openProfileCreateModal(false); });
      body.querySelector('#p-export').addEventListener('click', function () {
        const blob = new Blob([SemApp.state.exportJSON()], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url; a.download = 'sem-tamheom-2-1-backup-' + SemApp.state.getTodayKey() + '.json'; a.click();
        URL.revokeObjectURL(url);
        showToast('백업 파일을 저장했어요!');
      });
      body.querySelector('#p-import').addEventListener('change', function (e) {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        const r = new FileReader();
        r.onload = function () {
          if (SemApp.state.importJSON(r.result)) { closeModal(); render(); showToast('✅ 복원 완료!'); }
          else showToast('❌ 올바른 백업 파일이 아닙니다.');
        };
        r.readAsText(file);
      });
    });
  }

  function bindParentLockButton(btn) {
    if (!btn) return;
    const fill = btn.querySelector('.lock-fill');
    let timer = null, progress = 0, unlocked = false;
    function reset() { if (timer) { clearInterval(timer); timer = null; } progress = 0; if (fill) fill.style.width = '0%'; }
    function startHold(e) {
      if (e.type === 'mousedown' && e.button !== 0) return;
      unlocked = false; progress = 0;
      timer = setInterval(function () {
        progress += 10;
        if (fill) fill.style.width = Math.min(100, progress) + '%';
        if (progress >= 100) { unlocked = true; reset(); SemApp.sound.playCorrect(); openParentDashboard(); }
      }, 80);
    }
    function endHold() {
      if (!unlocked) {
        reset();
        openModal('🔒 어른(선생님) 전용 메뉴 확인',
          '<p style="font-size:14px;font-weight:700;color:#475569;margin:0 0 14px;">아이가 실수로 설정을 바꾸지 않도록 보호하고 있어요.<br><b>선생님</b> 버튼을 1초 길게 누르거나, 아래 어른 확인 버튼을 눌러주세요.</p>' +
          '<button class="btn btn-primary btn-block" id="confirm-adult-btn">👨‍👩‍👧 어른입니다 · 메뉴 열기</button>',
          function (b) {
            b.querySelector('#confirm-adult-btn').addEventListener('click', function () { closeModal(); openParentDashboard(); });
          });
      } else reset();
    }
    btn.addEventListener('mousedown', startHold);
    btn.addEventListener('touchstart', startHold, { passive: true });
    btn.addEventListener('mouseup', endHold);
    btn.addEventListener('touchend', endHold);
    btn.addEventListener('mouseleave', reset);
  }

  /* =========================================================
     1. 실제 토도수학 비대칭 벤토 홈 (영상 1:14 · 하단 탭 바 없음!)
     ========================================================= */
  function renderTodoBentoHome(appEl) {
    const p = SemApp.state.getActiveProfile();
    const curUnit = SemApp.curriculum.getUnit(p.currentUnitId || 'u3-3');
    const stages = SemApp.state.getUnitStages(curUnit.id);
    const doneCnt = stages.filter(Boolean).length;
    let activeStageNum = stages.indexOf(false) + 1;
    if (activeStageNum === 0) activeStageNum = 5;
    const isMuted = SemApp.sound.isMuted();
    const wrongCount = (p.wrongNotes || []).length;

    appEl.innerHTML =
      '<div class="tm-amber-world">' +
        '<header class="tm-topbar">' +
          '<button class="tm-user-pill" id="tm-profile-btn">' +
            '<span class="tm-user-avatar">' + p.avatar + '</span>' +
            '<span>' + p.name + '</span>' +
          '</button>' +
          '<div class="tm-topbar-right">' +
            '<button class="tm-teacher-pill" id="btn-parent-lock"><span class="lock-fill"></span><span>🔒 선생님</span></button>' +
            '<button class="tm-sound-pill" id="btn-mute" title="소리 켜기/끄기">' + (isMuted ? '🔇' : '🔊') + '</button>' +
          '</div>' +
        '</header>' +

        '<div class="tm-bento-wrap">' +
          '<div class="tm-bento-left">' +
            '<button class="tm-hero-card" id="bento-adventure">' +
              '<span class="tm-goal-pill"><span class="tm-goal-bang">!</span> 오늘의 목표 (' + doneCnt + '/5)</span>' +
              SemApp.mascots.surfingBoxMonster() +
              '<div class="tm-hero-copy">' +
                '<div class="tm-hero-title">오늘의 모험</div>' +
                '<div class="tm-hero-sub">2-1 단원 ' + curUnit.order + ' · 스테이지 ' + activeStageNum + '</div>' +
                '<div style="font-size:13px;font-weight:800;opacity:0.95;">' + curUnit.title + '</div>' +
              '</div>' +
            '</button>' +

            '<div class="tm-sub-row">' +
              '<button class="tm-sub-card blue" id="bento-principles">' +
                SemApp.mascots.orangeRoundMonster() +
                '<div><div class="tm-sub-title">원리 탐험</div><div class="tm-sub-meta">교구·펭귄 수직선</div></div>' +
              '</button>' +
              '<button class="tm-sub-card coral" id="bento-free">' +
                SemApp.mascots.abacusCardArt() +
                '<div><div class="tm-sub-title">자유 모드</div><div class="tm-sub-meta">2-1 전체 10단원</div></div>' +
              '</button>' +
            '</div>' +
          '</div>' +

          '<aside class="tm-bento-rail">' +
            '<button class="tm-rail-card" id="rail-battle">' +
              '<div class="tm-rail-pill">' + SemApp.mascots.railIconArt('battle') + '</div>' +
              '<span class="tm-rail-label">연산 배틀</span>' +
            '</button>' +
            '<button class="tm-rail-card" id="rail-strategy">' +
              '<div class="tm-rail-pill">' + SemApp.mascots.railIconArt('strategy') + '</div>' +
              '<span class="tm-rail-label">전략 연습</span>' +
            '</button>' +
            '<button class="tm-rail-card" id="rail-mission">' +
              '<div class="tm-rail-pill">' + SemApp.mascots.railIconArt('mission') + '</div>' +
              '<span class="tm-rail-label">오답 &amp; 도전' + (wrongCount ? ' (' + wrongCount + ')' : '') + '</span>' +
            '</button>' +
            '<button class="tm-rail-card" id="rail-exam">' +
              '<div class="tm-rail-pill">' + SemApp.mascots.railIconArt('exam') + '</div>' +
              '<span class="tm-rail-label">단원평가</span>' +
            '</button>' +
          '</aside>' +
        '</div>' +
      '</div>';

    bindParentLockButton(appEl.querySelector('#btn-parent-lock'));
    appEl.querySelector('#tm-profile-btn').addEventListener('click', function () { SemApp.sound.playTap(); openParentDashboard(); });
    appEl.querySelector('#btn-mute').addEventListener('click', function () {
      const m = SemApp.sound.toggleMute();
      SemApp.state.setMuted(m);
      render();
    });
    appEl.querySelector('#bento-adventure').addEventListener('click', function () { navigateView('adventure-map'); });
    appEl.querySelector('#bento-principles').addEventListener('click', function () { navigateView('principle-hub'); });
    appEl.querySelector('#bento-free').addEventListener('click', function () { navigateView('free-mode'); });
    appEl.querySelector('#rail-battle').addEventListener('click', function () { navigateView('battle'); });
    appEl.querySelector('#rail-strategy').addEventListener('click', function () { startSession('stage3-compare', curUnit.id); });
    appEl.querySelector('#rail-mission').addEventListener('click', function () {
      if (wrongCount > 0) startSession('wrong-review', curUnit.id);
      else startSession('stage4-workbook', curUnit.id);
    });
    appEl.querySelector('#rail-exam').addEventListener('click', function () { navigateView('exam'); });
  }

  /* =========================================================
     2. 「오늘의 모험」 해안 5단계 돌다리 스테이지 맵 (영상 1:38)
     ========================================================= */
  function renderAdventureMap(container) {
    const p = SemApp.state.getActiveProfile();
    const units = SemApp.curriculum.UNITS;
    const curUnit = SemApp.curriculum.getUnit(p.currentUnitId || 'u3-3');
    const uIdx = units.findIndex(function (u) { return u.id === curUnit.id; });
    const stages = SemApp.state.getUnitStages(curUnit.id);
    const doneCnt = stages.filter(Boolean).length;
    let activeIdx = stages.indexOf(false);
    if (activeIdx === -1) activeIdx = 4;

    const pedestals = SemApp.curriculum.STAGE_DEFS.map(function (sd, idx) {
      const isDone = stages[idx];
      const isCur = idx === activeIdx && !isDone;
      const cls = isDone ? 'done' : (isCur ? 'current' : '');
      return (
        '<button class="tm-pedestal-btn" data-launch-stage="' + sd.key + '">' +
          '<div class="tm-pedestal-stone ' + cls + '">' +
            (isDone ? '<span class="tm-pedestal-check">✓</span>' : '') +
            '<span>' + (isDone ? '🏆' : sd.icon) + '</span>' +
          '</div>' +
          '<span class="tm-pedestal-label">' + (idx + 1) + '. ' + sd.short + '</span>' +
        '</button>'
      );
    }).join('');

    container.innerHTML =
      '<div class="tm-coast-map">' +
        '<div class="tm-unit-switcher">' +
          '<button class="btn btn-soft btn-sm" id="prev-unit-btn">◀ 이전 단원</button>' +
          '<div style="text-align:center;">' +
            '<div style="font-size:11px;font-weight:900;color:#64748B;">' + curUnit.chapterName + ' (' + (uIdx + 1) + '/10)</div>' +
            '<div style="font-size:15px;font-weight:900;color:#1E293B;">' + curUnit.title + '</div>' +
          '</div>' +
          '<button class="btn btn-soft btn-sm" id="next-unit-btn">다음 단원 ▶</button>' +
        '</div>' +

        '<div class="tm-pedestal-grid">' + pedestals + '</div>' +

        '<button class="todo-play-cta" style="max-width:460px;" id="map-big-go">' +
          SemApp.curriculum.STAGE_DEFS[activeIdx].icon + ' ' + (activeIdx + 1) + '단계 「' + SemApp.curriculum.STAGE_DEFS[activeIdx].short + '」 출발! ▶' +
        '</button>' +
        '<div style="font-size:13px;font-weight:900;color:#134E4A;background:rgba(255,255,255,0.65);padding:6px 14px;border-radius:999px;">완료한 스테이지: ' + doneCnt + ' / 5 · ' + curUnit.textbookPages + '</div>' +
      '</div>';

    container.querySelector('#prev-unit-btn').addEventListener('click', function () {
      const prev = units[(uIdx - 1 + units.length) % units.length];
      SemApp.state.setCurrentUnit(prev.id);
      SemApp.sound.playTap();
      render();
    });
    container.querySelector('#next-unit-btn').addEventListener('click', function () {
      const next = units[(uIdx + 1) % units.length];
      SemApp.state.setCurrentUnit(next.id);
      SemApp.sound.playTap();
      render();
    });
    container.querySelector('#map-big-go').addEventListener('click', function () {
      SemApp.sound.playCombo();
      startSession(SemApp.curriculum.STAGE_DEFS[activeIdx].key, curUnit.id);
    });
    container.querySelectorAll('[data-launch-stage]').forEach(function (b) {
      b.addEventListener('click', function () {
        SemApp.sound.playTap();
        startSession(b.getAttribute('data-launch-stage'), curUnit.id);
      });
    });
  }

  /* =========================================================
     3. 「자유 모드」 초원 TV 모니터 10단원 그리드 (영상 3:24)
     ========================================================= */
  function renderFreeModeGrid(container) {
    const units = SemApp.curriculum.UNITS;
    const icons = ['🧱', '🚂', '🔟', '➕', '🐧', '✂️', '🎀', '🔢', '📦', '✖️'];

    const cards = units.map(function (u, i) {
      const stages = SemApp.state.getUnitStages(u.id);
      const done = stages.filter(Boolean).length;
      return (
        '<button class="tm-tv-card" data-tv-unit="' + u.id + '">' +
          '<div class="tm-tv-screen">' +
            '<span style="position:absolute;top:6px;right:8px;font-size:11px;font-weight:900;color:#D97706;">★ ' + done + '/5</span>' +
            '<span style="font-size:38px;">' + icons[i % icons.length] + '</span>' +
            '<span style="font-size:11px;font-weight:800;color:#475569;">' + u.chapterName + '</span>' +
          '</div>' +
          '<div class="tm-tv-nameplate">' + u.order + '. ' + u.title + '</div>' +
        '</button>'
      );
    }).join('');

    container.innerHTML =
      '<div class="tm-free-world">' +
        '<div class="tm-tv-grid">' + cards + '</div>' +
      '</div>';

    container.querySelectorAll('[data-tv-unit]').forEach(function (b) {
      b.addEventListener('click', function () {
        const uid = b.getAttribute('data-tv-unit');
        SemApp.state.setCurrentUnit(uid);
        SemApp.sound.playTap();
        navigateView('adventure-map');
      });
    });
  }

  /* =========================================================
     4. 「원리 탐험」 7종 교과서 교구 바로 열기 허브
     ========================================================= */
  function renderPrincipleHub(container) {
    const units = SemApp.curriculum.UNITS;
    const cards = units.map(function (u) {
      return (
        '<button class="card" style="text-align:left;display:flex;align-items:center;justify-content:space-between;gap:10px;padding:14px;" data-lab-u="' + u.id + '">' +
          '<div>' +
            '<span class="pill pill-' + u.color + '">' + u.chapterName + '</span>' +
            '<div style="font-weight:900;font-size:15px;margin-top:4px;">' + u.order + '. ' + u.labTitle + '</div>' +
            '<div style="font-size:12px;color:#64748B;font-weight:700;">' + u.title + '</div>' +
          '</div>' +
          '<span class="btn btn-primary btn-sm">열기 ▶</span>' +
        '</button>'
      );
    }).join('');

    container.innerHTML =
      '<div style="flex:1;background:#EFF6FF;padding:14px;">' +
        '<div style="max-width:920px;margin:0 auto;display:grid;grid-template-columns:repeat(auto-fill,minmax(290px,1fr));gap:10px;">' + cards + '</div>' +
      '</div>';

    container.querySelectorAll('[data-lab-u]').forEach(function (b) {
      b.addEventListener('click', function () {
        const uid = b.getAttribute('data-lab-u');
        SemApp.state.setCurrentUnit(uid);
        SemApp.sound.playTap();
        startSession('stage1-lab', uid);
      });
    });
  }

  function navigateView(view) {
    if (SemApp.speech) SemApp.speech.stop();
    SemApp.sound.playTap();
    ui.session = null;
    ui.view = view;
    global.scrollTo(0, 0);
    render();
  }

  function startSession(kind, unitId) {
    if (SemApp.speech) SemApp.speech.stop();
    ui.view = 'session';
    ui.session = { kind: kind, unitId: unitId };
    global.scrollTo(0, 0);
    render();
  }

  function startExamSession(examId, retryProblems) {
    if (SemApp.speech) SemApp.speech.stop();
    ui.view = 'session';
    ui.session = {
      kind: (retryProblems && retryProblems.length) ? 'exam-retry' : 'unit-exam',
      examId: examId,
      customProblems: retryProblems || null
    };
    global.scrollTo(0, 0);
    render();
  }

  /* ---------- 전체 앱 렌더링 ---------- */
  function render() {
    const appEl = document.getElementById('app');
    if (!appEl) return;

    const p = SemApp.state.getActiveProfile();
    if (!p) {
      appEl.innerHTML =
        '<div class="tm-amber-world" style="align-items:center;justify-content:center;padding:18px;">' +
          '<div class="card" style="max-width:440px;width:100%;text-align:center;padding:24px 20px;border:3px solid #1E293B;box-shadow:0 8px 0 #1E293B;">' +
            '<div style="max-width:220px;margin:0 auto 6px;">' + SemApp.mascots.surfingBoxMonster() + '</div>' +
            '<h1 style="margin:0 0 6px;font-size:26px;font-weight:900;color:#0284C7;">셈탐험 2-1</h1>' +
            '<p style="color:#475569;font-weight:800;margin:0 0 18px;font-size:14px;">토도수학 스타일로 즐기는 초등 2-1 원리·연산·게임!</p>' +
            '<button class="btn btn-primary btn-block" style="min-height:54px;font-size:17px;" id="first-start-btn">🚀 첫 번째 탐험가 만들기</button>' +
          '</div>' +
        '</div>';
      appEl.querySelector('#first-start-btn').addEventListener('click', function () { openProfileCreateModal(true); });
      return;
    }

    if (ui.view === 'home') {
      renderTodoBentoHome(appEl);
      return;
    }

    if (ui.view === 'session' && ui.session) {
      const kind = ui.session.kind;
      const uid = ui.session.unitId;
      if (kind === 'unit-exam' || kind === 'exam-retry') {
        const examDef = SemApp.exam.getExam(ui.session.examId);
        SemApp.practice.renderPracticeSession(appEl, {
          unitId: p.currentUnitId || 'u1-1',
          mode: kind,
          examId: examDef.id,
          examDef: examDef,
          customProblems: ui.session.customProblems
        }, function (dest, nextExamId, retryProbs) {
          if (dest === 'exam-retry') startExamSession(nextExamId, retryProbs);
          else if (dest === 'exam') navigateView('exam');
          else navigateView('home');
        });
      } else if (kind === 'stage1-lab' || kind === 'lab') {
        SemApp.practice.renderLabSession(appEl, uid, function (dest, nextUid, nextStageKey) {
          if (dest === 'next-stage') startSession(nextStageKey, nextUid);
          else navigateView(dest === 'home' ? 'home' : 'adventure-map');
        });
      } else if (kind === 'stage5-battle') {
        appEl.innerHTML = '<div class="tm-dark-shell" id="battle-shell"></div>';
        SemApp.battle.renderBattlePage(appEl.querySelector('#battle-shell'), function (d) {
          navigateView(d === 'exam' ? 'exam' : 'home');
        }, { autoStart: true, scope: SemApp.curriculum.getBattleScopeForUnit(uid), stageUnitId: uid });
      } else {
        SemApp.practice.renderPracticeSession(appEl, { unitId: uid, mode: kind }, function (dest, nextUid, nextStageKey) {
          if (dest === 'next-stage') startSession(nextStageKey, nextUid);
          else if (dest === 'battle') navigateView('battle');
          else navigateView('home');
        });
      }
      return;
    }

    // Sub-pages wrapped in authentic Todo Math dark-charcoal slim header
    const titleMap = {
      'adventure-map': '오늘의 모험',
      'free-mode': '자유 모드 · 2-1 전체 10단원',
      'principle-hub': '원리 탐험 · 교과서 교구',
      'battle': '연산 배틀',
      'exam': '단원평가 · 교과서 유형별 실전 평가'
    };

    appEl.innerHTML =
      '<div class="tm-dark-shell">' +
        '<header class="tm-dark-header">' +
          '<div class="tm-dark-left">' +
            '<button class="tm-back-circle" id="sub-back-btn" title="홈으로">‹</button>' +
            '<span class="tm-crumb">' + (titleMap[ui.view] || '셈탐험 2-1') + '</span>' +
          '</div>' +
          '<div class="tm-dark-actions">' +
            '<button class="tm-dark-btn yellow" id="sub-parent-btn">🔒 선생님</button>' +
          '</div>' +
        '</header>' +
        '<div id="sub-stage" style="flex:1;display:flex;flex-direction:column;"></div>' +
      '</div>';

    appEl.querySelector('#sub-back-btn').addEventListener('click', function () { navigateView('home'); });
    bindParentLockButton(appEl.querySelector('#sub-parent-btn'));

    const sub = appEl.querySelector('#sub-stage');
    if (ui.view === 'adventure-map') renderAdventureMap(sub);
    else if (ui.view === 'free-mode') renderFreeModeGrid(sub);
    else if (ui.view === 'principle-hub') renderPrincipleHub(sub);
    else if (ui.view === 'battle') SemApp.battle.renderBattlePage(sub, function (d) { navigateView(d === 'exam' ? 'exam' : 'home'); });
    else if (ui.view === 'exam') SemApp.exam.renderExamHub(sub, function (examId) { startExamSession(examId); });
  }

  SemApp.app = {
    render: render,
    showToast: showToast,
    openModal: openModal,
    closeModal: closeModal,
    navigateTab: function (t) { navigateView(t === 'collection' || t === 'pet' ? 'exam' : t); },
    navigateView: navigateView,
    startSession: startSession,
    startExamSession: startExamSession,
    openParentDashboard: openParentDashboard
  };

  document.addEventListener('DOMContentLoaded', function () {
    render();
  });
})(window);
