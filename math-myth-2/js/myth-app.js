/* =========================================================
   js/myth-app.js · 올림포스 수학 모험 메인 컨트롤러 (WorldMapView ↔ BattleQuizView)
   - 좌측: 실시간 360° 회전 3D 피규어 영웅 스테이지
   - 우측: 3D 아이소메트릭 월드맵 + 활성 발판 바로 아래 [일일도전] / [오답도전] 인라인 버튼
   ========================================================= */
(function (global) {
  'use strict';
  const MythRPG = (global.MythRPG = global.MythRPG || {});

  let view = 'home'; // 'home' | 'battle'
  let heroLine = '';
  let lastHeroId = '';
  let jumpFromLessonId = null;
  let homeViewer = null;
  let bubbleTimer = null;
  let toastTimer = null;
  let ignorePopCount = 0;
  let lastBackGuardTs = 0;
  let historyInitialized = false;

  const CHEER_LINES = [
    '오늘도 힘차게 올림포스 모험 떠나자! ⚡',
    '손가락으로 나를 360도 빙글빙글 돌려 봐! 🌀',
    '8문제만 풀면 모험 상자를 열 수 있어! 🎁',
    '장비를 모아서 멋지게 꾸며 보자! 🛡️',
    '차근차근 풀면 어떤 몬스터도 거뜬해! 🌟',
    '별 3개를 채우면 황금 깃발이 꽂혀! 🚩'
  ];

  function showToast(text) {
    if (!text) return;
    let el = document.getElementById('myth-toast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'myth-toast';
      el.className = 'myth-toast';
      el.setAttribute('role', 'status');
      el.setAttribute('aria-live', 'polite');
      document.body.appendChild(el);
    }
    el.textContent = text;
    el.classList.add('is-show');
    if (toastTimer) global.clearTimeout(toastTimer);
    toastTimer = global.setTimeout(function () {
      el.classList.remove('is-show');
    }, 2400);
  }

  function applyOrientationPref(pref, showFeedback) {
    const mode = pref || 'auto';
    const so = global.screen && global.screen.orientation;
    if (!so) {
      if (showFeedback) showToast('📱 기기를 가로·세로로 돌리면 자동으로 맞춰져요!');
      return;
    }
    try {
      if (mode === 'auto') {
        if (typeof so.unlock === 'function') so.unlock();
        if (showFeedback) showToast('🔄 가로·세로 자동 회전 모드로 설정했어요!');
      } else if (typeof so.lock === 'function') {
        const target = mode === 'portrait' ? 'portrait' : 'landscape';
        const res = so.lock(target);
        if (res && typeof res.then === 'function') {
          res.then(function () {
            if (showFeedback) showToast(mode === 'portrait' ? '📱 세로 모드로 고정했어요!' : '📺 가로 모드로 고정했어요!');
          }).catch(function () {
            if (showFeedback) showToast('📱 기기 회전에 따라 가로·세로가 자동 전환돼요!');
          });
        }
      }
    } catch (_) {
      if (showFeedback) showToast('📱 기기 회전에 따라 가로·세로가 자동 전환돼요!');
    }
  }

  function initHistoryGuard() {
    if (historyInitialized || !global.history || !global.history.pushState) return;
    historyInitialized = true;
    try {
      global.history.replaceState({ mythNav: 'guard' }, '');
      global.history.pushState({ mythNav: 'home' }, '');
    } catch (_) {}
  }

  function pushNavState(kind, detail) {
    if (!global.history || !global.history.pushState) return;
    try {
      const cur = global.history.state;
      if (cur && cur.mythNav === kind && (!detail || cur.detail === detail)) return;
      global.history.pushState({ mythNav: kind, detail: detail || '' }, '');
    } catch (_) {}
  }

  function popNavStateIfCurrent(kind) {
    if (!global.history || !global.history.back) return;
    try {
      const cur = global.history.state;
      if (cur && cur.mythNav === kind) {
        ignorePopCount += 1;
        global.history.back();
      }
    } catch (_) {}
  }

  function flushStateForBackground() {
    MythRPG.state.save();
    if (view === 'battle' && MythRPG.bridge && MythRPG.bridge.getActiveSnapshot) {
      const snap = MythRPG.bridge.getActiveSnapshot();
      if (snap) {
        MythRPG.state.savePausedBattle(snap);
        MythRPG.state.saveSession({ view: 'battle', battle: snap });
        return;
      }
    }
    const existing = MythRPG.state.loadSession();
    if (MythRPG.modals && MythRPG.modals.isOpen && MythRPG.modals.isOpen() && existing && existing.modal === 'wardrobe') {
      MythRPG.state.saveSession(existing);
    } else {
      MythRPG.state.saveSession({ view: 'home', modal: null });
    }
  }

  function getRoot() {
    return document.getElementById('app-root');
  }

  function disposeHomeViewer() {
    if (homeViewer) {
      homeViewer.dispose();
      homeViewer = null;
    }
  }

  function updateHeroBubbleInPlace(text) {
    heroLine = text;
    const bubble = document.getElementById('hs-bubble');
    if (bubble) {
      bubble.textContent = text;
      bubble.classList.remove('is-pop');
      void bubble.offsetWidth;
      bubble.classList.add('is-pop');
    }
  }

  function mountHomeHero3D(equipped, hero) {
    disposeHomeViewer();
    const host = document.getElementById('home-3d-host');
    if (!host) return;

    function handleTap() {
      MythRPG.audio.playJump();
      const line = Math.random() < 0.4
        ? hero.quote
        : CHEER_LINES[Math.floor(Math.random() * CHEER_LINES.length)];
      updateHeroBubbleInPlace(line);
      if (bubbleTimer) global.clearTimeout(bubbleTimer);
      bubbleTimer = global.setTimeout(function () { bubbleTimer = null; }, 1800);
    }

    if (MythRPG.viewer3d) {
      homeViewer = MythRPG.viewer3d.mount(host, {
        mode: 'home',
        equipped: equipped,
        onTap: handleTap
      });
    } else {
      // 3D 모듈 로딩 직전 폴백 표시 후 myth3d:ready 시 자동 승격
      host.innerHTML = MythRPG.art.renderPaperDoll(equipped, { className: 'is-home-hero', mood: 'idle' });
    }
  }

  global.addEventListener('myth3d:ready', function () {
    if (view === 'home' && !homeViewer) {
      const s = MythRPG.state.get();
      const hero = MythRPG.data.getHero(s.equipped.heroId);
      mountHomeHero3D(s.equipped, hero);
    }
  });

  global.addEventListener('mythmap3d:ready', function () {
    if (view === 'home' && MythRPG.map3d && !MythRPG.map3d.getActive()) {
      renderMapBoardOnly();
    }
  });

  function startDailyForCurrent() {
    const s = MythRPG.state.get();
    const unit = global.MathBank.curriculum.getUnit(s.progress.unit) || global.MathBank.curriculum.getUnit('2-1-u1');
    const lessons = unit.lessons || [];
    const activeLesson = lessons.find(function (l) { return l.id === s.progress.lesson; }) || lessons[0];

    if (MythRPG.state.isLessonUnlocked) {
      const lockInfo = MythRPG.state.isLessonUnlocked(unit.id, activeLesson.id);
      if (!lockInfo.unlocked) {
        MythRPG.audio.playTap();
        if (lockInfo.reason === 'wrong_notes') {
          showToast('📝 남은 오답 ' + lockInfo.wrongCount + '문제를 먼저 해결해야 보스전에 도전할 수 있어요!');
        } else if (lockInfo.reason === 'unit_locked') {
          showToast('🔒 이전 단원 보스를 먼저 격파해 주세요!');
        } else {
          showToast('🔒 이전 차시(별 3개)를 먼저 완료해 주세요!');
        }
        return;
      }
    }

    // 같은 스테이지에 진행 중이던 도전이 있으면 자동으로 이어가기!
    const paused = MythRPG.state.loadPausedBattle();
    if (paused && paused.params && !paused.params.freeReview && !paused.params.wrongMode && paused.params.lesson === activeLesson.id) {
      launchBattle({ resumeSnapshot: paused });
      return;
    }

    const stars = MythRPG.state.getLessonStars(activeLesson.id);
    const cleared = MythRPG.state.isLessonCleared(activeLesson.id);
    const nextDayNo = cleared ? 3 : Math.min(3, stars + 1);
    const qPerDay = s.progress.questionsPerDay || 8;

    launchBattle({
      semester: unit.semester,
      unit: unit.id,
      lesson: activeLesson.id,
      questionCount: qPerDay,
      dayNo: nextDayNo,
      freeReview: false,
      fresh: true
    });
  }

  function startWrongChallengeForCurrent() {
    const s = MythRPG.state.get();
    const allNotes = s.progress.wrongNotes || [];
    if (!allNotes.length) return;
    const paused = MythRPG.state.loadPausedBattle();
    if (paused && paused.params && paused.params.wrongMode) {
      launchBattle({ resumeSnapshot: paused });
      return;
    }
    const unitNotes = allNotes.filter(function (n) { return n.unitId === s.progress.unit; });
    const otherNotes = allNotes.filter(function (n) { return n.unitId !== s.progress.unit; });
    const picked = unitNotes.concat(otherNotes).slice(0, 8);
    const roundSet = global.MathBank.engine.buildWrongNoteVariantQuiz(picked);
    launchBattle({
      unit: s.progress.unit,
      lesson: s.progress.lesson,
      roundSet: roundSet,
      freeReview: true,
      wrongMode: true
    });
  }

  function renderMapBoardOnly() {
    const host = document.getElementById('wm-board-host');
    if (!host) return;
    const s = MythRPG.state.get();
    const unit = global.MathBank.curriculum.getUnit(s.progress.unit) || global.MathBank.curriculum.getUnit('2-1-u1');
    const lessons = unit.lessons || [];
    const activeLesson = lessons.find(function (l) { return l.id === s.progress.lesson; }) || lessons[0];
    const wrongCount = (s.progress.wrongNotes || []).length;
    const qPerDay = s.progress.questionsPerDay || 8;

    MythRPG.map.renderWorldMap(host, {
      unitId: unit.id,
      selectedLessonId: activeLesson.id,
      equipped: s.equipped,
      wrongCount: wrongCount,
      qPerDay: qPerDay,
      jumpFromLessonId: jumpFromLessonId,
      onSelectLesson: function (lid) {
        jumpFromLessonId = null;
        MythRPG.state.setSelection(unit.id, lid);
        // 3D 맵이 활성 상태면 내부에서 3D 영웅 점프로 이미 처리 완료! 2D 폴백일 때만 다시 그리기
        if (!MythRPG.map3d || !MythRPG.map3d.getActive()) {
          renderMapBoardOnly();
        }
      },
      onStartDaily: startDailyForCurrent,
      onStartWrong: startWrongChallengeForCurrent
    });
    jumpFromLessonId = null;
  }

  function renderHome() {
    view = 'home';
    MythRPG.bridge.detach();
    disposeHomeViewer();
    if (MythRPG.map && MythRPG.map.disposeWorldMap) MythRPG.map.disposeWorldMap();

    const s = MythRPG.state.get();
    MythRPG.audio.setMuted(!!s.settings.muted);
    if (!MythRPG.modals || !MythRPG.modals.isOpen || !MythRPG.modals.isOpen()) {
      MythRPG.state.saveSession({ view: 'home', modal: null });
    }

    const unitId = s.progress.unit;
    const lessonId = s.progress.lesson;
    const unit = global.MathBank.curriculum.getUnit(unitId) || global.MathBank.curriculum.getUnit('2-1-u1');
    const region = MythRPG.data.getRegion(unit.id);
    const lessons = unit.lessons || [];
    const lessonIdx = Math.max(0, lessons.findIndex(function (l) { return l.id === lessonId; }));
    const activeLesson = lessons[lessonIdx] || lessons[0];
    const lessonStars = MythRPG.state.getLessonStars(activeLesson.id);
    const lessonCleared = MythRPG.state.isLessonCleared(activeLesson.id);
    const nextDayNo = lessonCleared ? 3 : Math.min(3, lessonStars + 1);
    const qPerDay = s.progress.questionsPerDay || 8;

    const hero = MythRPG.data.getHero(s.equipped.heroId);
    if (hero.id !== lastHeroId) {
      lastHeroId = hero.id;
      heroLine = hero.quote;
    }
    const eqHelmet = MythRPG.data.getItem(s.equipped.helmetId);
    const eqOutfit = MythRPG.data.getItem(s.equipped.outfitId);
    const eqWeapon = MythRPG.data.getItem(s.equipped.weaponId);
    const setMatch = MythRPG.data.getEquippedSetMatch(s.equipped);

    const isUnitCleared = MythRPG.state.isUnitCleared(unit.id);
    const isFinalTyphonUnit = unit.id === '2-2-u6';
    const claimableSets = MythRPG.state.getClaimableSetCount();
    const pendingBoxCnt = s.collection.pendingBoxes.length;

    const unitOrderIdx = MythRPG.data.UNIT_ORDER.indexOf(unit.id);
    const canPrevUnit = unitOrderIdx > 0;
    const nextUnitId = (unitOrderIdx >= 0 && unitOrderIdx < MythRPG.data.UNIT_ORDER.length - 1)
      ? MythRPG.data.UNIT_ORDER[unitOrderIdx + 1]
      : null;
    const canNextUnit = !!(nextUnitId && (!MythRPG.state.isUnitUnlocked || MythRPG.state.isUnitUnlocked(nextUnitId)));

    const root = getRoot();
    root.innerHTML =
      '<div class="myth-shell">' +
        /* 1. 상단 HUD 바 */
        '<header class="myth-topbar">' +
          '<div class="tb-left">' +
            '<div class="tb-brand" title="올림포스 수학 모험">' +
              '<img src="./icon.svg" alt="" class="tb-logo"/>' +
              '<span class="tb-brand-txt">올림포스 수학</span>' +
            '</div>' +
            '<div class="tb-unit-switcher">' +
              '<button type="button" class="tb-arrow" id="btn-prev-unit" ' + (!canPrevUnit ? 'disabled' : '') + ' aria-label="이전 단원">◀</button>' +
              '<button type="button" class="tb-unit-pill" id="btn-open-atlas" title="12단원 전체 지도 보기">' +
                '<span class="tb-u-code">' + region.code + '</span>' +
                '<span class="tb-u-name">' + unit.title + ' · ' + region.regionName + '</span>' +
                '<span class="tb-u-caret">▾</span>' +
              '</button>' +
              '<button type="button" class="tb-arrow" id="btn-next-unit" ' + (!canNextUnit ? 'disabled' : '') + ' aria-label="다음 단원">▶</button>' +
            '</div>' +
          '</div>' +

          '<div class="tb-right">' +
            '<div class="tb-stat-pill is-shard" title="별 조각으로 원하는 그리스 신·장비를 확정 소환할 수 있어요">' +
              '<span>✨</span><b>' + s.collection.starShards + '</b>' +
            '</div>' +
            '<div class="tb-stat-pill is-pity" title="상자 5회 개봉 시 영웅+ 미보유 그리스 신·장비 확정!">' +
              '<span>🎁</span><b>' + s.collection.boxPityCount + '/5</b>' +
            '</div>' +
            (pendingBoxCnt > 0
              ? '<button type="button" class="myth-btn is-gold is-sm pulse-btn" id="btn-open-pending">🎁 상자 (' + pendingBoxCnt + ')</button>'
              : '') +
            '<button type="button" class="tb-nav-btn" id="btn-wardrobe">' +
              '🎒 도감' +
              (claimableSets > 0 ? '<span class="nav-dot">' + claimableSets + '</span>' : '') +
            '</button>' +
            '<button type="button" class="tb-nav-btn is-hide-xs" id="btn-heroes">⚡ 영웅</button>' +
            '<button type="button" class="tb-nav-btn is-hide-xs" id="btn-free-review">📚 복습</button>' +
            '<button type="button" class="tb-icon-btn tb-cloud-btn" id="btn-cloud-sync" title="구글 드라이브 동기화" aria-label="구글 드라이브 동기화">' +
              '<svg class="tb-cloud-svg" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="M6.5 19h11a4.5 4.5 0 0 0 .9-8.9A6 6 0 0 0 6.8 8.3 4 4 0 0 0 6.5 19Z"/></svg>' +
              '<span class="tb-cloud-dot" aria-hidden="true"></span>' +
            '</button>' +
            '<button type="button" class="tb-icon-btn" id="btn-settings" title="설정 & 백업" aria-label="설정">⚙️</button>' +
          '</div>' +
        '</header>' +

        /* 2. 메인 2단 구성 (좌측 35% 360° 3D 영웅 스테이지 + 우측 65% 풀-높이 3D 월드맵) */
        '<main class="home-grid">' +
          '<aside class="hero-stage-card">' +
            '<div class="hs-stage-wrap">' +
              '<div class="hs-arch-head">' +
                '<span class="hs-hero-name">' + hero.name + '</span>' +
                '<span class="hs-hero-title">' + hero.title + '</span>' +
              '</div>' +
              '<div class="hs-bubble" id="hs-bubble">' + (heroLine || hero.quote) + '</div>' +
              '<div class="hero-3d-host is-home-3d" id="home-3d-host" aria-label="360도 돌려보는 내 3D 영웅"></div>' +
              '<div class="rotate-360-hint" aria-hidden="true">↻ 360° 돌려봐!</div>' +
            '</div>' +

            '<div class="hs-meta-col">' +
              '<div class="hs-mobile-title">' +
                '<span class="hs-hero-name">' + hero.name + '</span>' +
                '<span class="hs-hero-title">' + hero.title + '</span>' +
              '</div>' +
              '<div class="hs-set-badge' + (setMatch ? ' is-full' : '') + '">' +
                (setMatch
                  ? '🌟 ' + setMatch.name + ' 완성!'
                  : '⚔️ ' + (eqWeapon ? eqWeapon.effectLabel + ' 공격 준비!' : '나만의 영웅 조합')) +
              '</div>' +

              '<div class="hs-slots">' +
                [
                  { lbl: '투구', it: eqHelmet },
                  { lbl: '의상', it: eqOutfit },
                  { lbl: '무기', it: eqWeapon }
                ].map(function (slot) {
                  const rar = slot.it ? MythRPG.data.RARITIES[slot.it.rarity] : MythRPG.data.RARITIES.common;
                  return (
                    '<button type="button" class="hs-slot-btn" data-open-wardrobe="items" style="--rar-color:' + rar.color + ';--rar-soft:' + rar.soft + ';">' +
                      '<div class="hs-slot-ico">' + (slot.it ? MythRPG.art.renderItemThumb(slot.it, false) : '') + '</div>' +
                      '<div class="hs-slot-txt"><span>' + slot.lbl + '</span><b>' + (slot.it ? slot.it.name : '-') + '</b></div>' +
                    '</button>'
                  );
                }).join('') +
              '</div>' +

              '<button type="button" class="myth-btn is-gold is-block hs-dress-btn" id="btn-dress-up">' +
                '👕 옷 갈아입히기 & 도감' +
                (claimableSets > 0 ? ' <span class="btn-badge">보상 ' + claimableSets + '</span>' : '') +
              '</button>' +
            '</div>' +
          '</aside>' +

          '<section class="worldmap-panel">' +
            '<div class="wm-panel-head">' +
              '<div class="wmp-title-grp">' +
                '<span class="wmp-sem-tag">' + (unit.semester === '2-1' ? '2-1' : '2-2') + ' · ' + unit.num + '단원</span>' +
                '<h1 class="wmp-region-title">' + region.regionName + '</h1>' +
                '<span class="wmp-math-sub">' + unit.title + '</span>' +
              '</div>' +
              (function () {
                const paused = MythRPG.state.loadPausedBattle();
                if (paused && paused.total) {
                  return (
                    '<div class="wmp-resume-wrap">' +
                      '<button type="button" class="wmp-resume-btn" id="btn-resume-paused" title="진행 중이던 수학 도전 이어하기">' +
                        '▶ 이어하기 <b>' + (paused.idx + 1) + '/' + paused.total + '</b>' +
                      '</button>' +
                      '<button type="button" class="wmp-resume-x" id="btn-discard-paused" title="진행 중인 도전 취소" aria-label="이어하기 취소">✕</button>' +
                    '</div>'
                  );
                }
                return (
                  '<div class="wmp-boss-reward' + (isUnitCleared ? ' is-unlocked' : '') + (isFinalTyphonUnit ? ' is-typhon' : '') + '" title="단원 보스를 물리치면 황금상자 2개 + 별 조각 10개를 받아요!">' +
                    '<div class="wmp-br-face is-chest"><img src="./assets/chest-gold.webp" alt="" class="wmp-chest-ico" draggable="false"/></div>' +
                    '<div class="wmp-br-txt">' +
                      '<small>' + (isUnitCleared ? '✓ 정복 완료' : (isFinalTyphonUnit ? '🌪️ 최종 보스 티폰' : '👑 보스 보상')) + '</small>' +
                      '<b>황금상자 ×2 · ✨10</b>' +
                    '</div>' +
                  '</div>'
                );
              })() +
            '</div>' +

            '<div class="wm-board-host" id="wm-board-host"></div>' +
          '</section>' +
        '</main>' +
      '</div>';

    // 3D 피규어 & 월드맵 렌더링
    mountHomeHero3D(s.equipped, hero);
    renderMapBoardOnly();

    const resumeBtn = root.querySelector('#btn-resume-paused');
    if (resumeBtn) {
      resumeBtn.addEventListener('click', function () {
        const paused = MythRPG.state.loadPausedBattle();
        if (paused) {
          MythRPG.audio.playPop();
          launchBattle({ resumeSnapshot: paused });
        }
      });
    }
    const discardBtn = root.querySelector('#btn-discard-paused');
    if (discardBtn) {
      discardBtn.addEventListener('click', function () {
        MythRPG.audio.playTap();
        MythRPG.state.clearPausedBattle();
        renderHome();
      });
    }

    // 이벤트 바인딩
    root.querySelector('#btn-prev-unit').addEventListener('click', function () {
      if (!canPrevUnit) return;
      MythRPG.audio.playTap();
      MythRPG.state.setSelection(MythRPG.data.UNIT_ORDER[unitOrderIdx - 1]);
      renderHome();
    });
    root.querySelector('#btn-next-unit').addEventListener('click', function () {
      if (!canNextUnit) return;
      MythRPG.audio.playTap();
      MythRPG.state.setSelection(MythRPG.data.UNIT_ORDER[unitOrderIdx + 1]);
      renderHome();
    });
    root.querySelector('#btn-open-atlas').addEventListener('click', function () {
      MythRPG.audio.playTap();
      MythRPG.modals.openAtlas(unit.id, function (uid) {
        MythRPG.state.setSelection(uid);
        renderHome();
      });
    });

    function openWardrobe(tab) {
      MythRPG.audio.playTap();
      MythRPG.modals.openWardrobe({
        initialTab: tab,
        onClosed: function (dirty) {
          if (dirty) renderHome();
        },
        onJumpUnit: function (uid) {
          MythRPG.state.setSelection(uid);
          renderHome();
        },
        onOpenBox: function (bType) {
          MythRPG.modals.openBox(bType, { onDone: renderHome });
        }
      });
    }

    root.querySelector('#btn-wardrobe').addEventListener('click', function () { openWardrobe('items'); });
    root.querySelector('#btn-dress-up').addEventListener('click', function () { openWardrobe('items'); });
    const heroesBtn = root.querySelector('#btn-heroes');
    if (heroesBtn) heroesBtn.addEventListener('click', function () { openWardrobe('heroes'); });
    root.querySelectorAll('[data-open-wardrobe]').forEach(function (btn) {
      btn.addEventListener('click', function () { openWardrobe('items'); });
    });

    const pendingBtn = root.querySelector('#btn-open-pending');
    if (pendingBtn) {
      pendingBtn.addEventListener('click', function () {
        const bType = MythRPG.state.consumePendingBox(0);
        if (bType) {
          MythRPG.audio.playPop();
          MythRPG.modals.openBox(bType, { onDone: renderHome });
        }
      });
    }

    const freeReviewBtn = root.querySelector('#btn-free-review');
    if (freeReviewBtn) {
      freeReviewBtn.addEventListener('click', function () {
        MythRPG.audio.playTap();
        MythRPG.modals.openFreeReview({
          onStartQuiz: function (opts) {
            launchBattle(opts);
          }
        });
      });
    }

    function openSettingsDialog() {
      MythRPG.audio.playTap();
      MythRPG.modals.openSettings({
        onChanged: function () { renderHome(); },
        onOpenBox: function (bType) {
          MythRPG.modals.openBox(bType, { onDone: renderHome });
        },
        onSimClear: function () {
          handleMissionFinished({
            score: 100,
            firstTryCorrect: qPerDay,
            total: qPerDay,
            unit: unit.id,
            lesson: activeLesson.id,
            dayNo: nextDayNo,
            freeReview: false,
            wrongMode: false
          });
        }
      });
    }

    root.querySelector('#btn-settings').addEventListener('click', openSettingsDialog);

    const cloudBtn = root.querySelector('#btn-cloud-sync');
    if (cloudBtn) {
      updateCloudButtonUI();
      cloudBtn.addEventListener('click', function () {
        if (!MythRPG.sync) {
          openSettingsDialog();
          return;
        }
        const st = MythRPG.sync.getStatus();
        if (st.state === 'connected') {
          MythRPG.audio.playTap();
          MythRPG.sync.syncNow('auto').then(function (res) {
            showToast((res && res.ok) ? (res.message || '☁️ 동기화 완료!') : ('⚠️ ' + ((res && res.error) || '동기화 실패')));
          });
        } else if (st.state === 'reauth') {
          MythRPG.audio.playTap();
          MythRPG.sync.connect({ mode: 'auto' }).then(function (res) {
            showToast((res && res.ok) ? (res.message || '☁️ 구글 드라이브 재연결 완료!') : ('⚠️ ' + ((res && res.error) || '재연결 실패')));
          });
        } else {
          openSettingsDialog();
        }
      });
    }
  }

  function handleMissionFinished(summary) {
    MythRPG.state.clearPausedBattle();
    popNavStateIfCurrent('battle');
    if (summary.wrongMode) {
      // 오답도전 정복 보상: 별 조각 +3개 + 모험 나무상자 1개!
      MythRPG.state.addStarShards(3);
      renderHome();
      MythRPG.modals.openClear(summary, {
        wrongMode: true,
        boxType: 'wood',
        bonusShards: 3
      }, {
        onOpenRewardBox: function (boxType) {
          MythRPG.modals.openBox(boxType, { onDone: renderHome });
        },
        onBackToMap: renderHome
      });
      return;
    }

    if (summary.freeReview) {
      const bonus = summary.score >= 80 ? 2 : 1;
      MythRPG.state.addStarShards(bonus);
      renderHome();
      MythRPG.modals.openClear(summary, { bonusShards: bonus }, {
        onBackToMap: renderHome
      });
      return;
    }

    const prevLessonId = summary.lesson;
    const clearRes = MythRPG.state.completeDailyMission(summary.unit, summary.lesson, summary);
    if (clearRes.brokeThrough) {
      jumpFromLessonId = prevLessonId;
    }
    renderHome();
    MythRPG.modals.openClear(summary, clearRes, {
      onOpenRewardBox: function (boxType) {
        MythRPG.modals.openBox(boxType, {
          onDone: function () {
            renderHome();
          }
        });
      },
      onBackToMap: renderHome
    });
  }

  function launchBattle(params) {
    view = 'battle';
    disposeHomeViewer();
    if (MythRPG.map && MythRPG.map.disposeWorldMap) MythRPG.map.disposeWorldMap();
    pushNavState('battle');
    const root = getRoot();
    MythRPG.bridge.startDailyMission(root, params, {
      onQuestionAnswered: function () {
        // 배틀 스테이지 내부 애니메이션은 bridge에서 즉각 처리
      },
      onMissionFinished: handleMissionFinished,
      onExit: function (info) {
        popNavStateIfCurrent('battle');
        renderHome();
        if (info && info.paused) {
          const pb = MythRPG.state.loadPausedBattle();
          if (pb) showToast('💾 진행 상태(' + (pb.idx + 1) + '/' + pb.total + ')가 저장됐어요! 이어하기로 계속하세요');
        }
      }
    });
  }

  /* Android 뒤로가기(popstate) 완벽 대응: 앱 종료·진행 유실 방지! */
  global.addEventListener('popstate', function () {
    if (ignorePopCount > 0) {
      ignorePopCount -= 1;
      return;
    }
    // 1) 열려있는 모달(옷장·설정·지도·상자)을 먼저 닫기
    if (MythRPG.modals && MythRPG.modals.isOpen && MythRPG.modals.isOpen()) {
      MythRPG.modals.closeFromBack();
      return;
    }
    // 2) 배틀 중 뒤로가기 → 현재 문제·체력·입력값 그대로 저장 후 월드맵 복귀!
    if (view === 'battle') {
      const snap = MythRPG.bridge && MythRPG.bridge.getActiveSnapshot ? MythRPG.bridge.getActiveSnapshot() : null;
      if (snap) MythRPG.state.savePausedBattle(snap);
      MythRPG.state.saveSession({ view: 'home', modal: null });
      renderHome();
      if (snap) {
        showToast('💾 ' + (snap.idx + 1) + '/' + snap.total + ' 진행 저장됨! 이어하기로 바로 계속하세요');
      }
      return;
    }
    // 3) 홈에서 실수 뒤로가기 1회 방지 (2초 내 재입력 시 OS 종료 허용, 상태는 자동 저장됨)
    const now = Date.now();
    if (now - lastBackGuardTs < 2200) {
      flushStateForBackground();
      return;
    }
    lastBackGuardTs = now;
    flushStateForBackground();
    try { global.history.pushState({ mythNav: 'home' }, ''); } catch (_) {}
    showToast('💾 진행 상태 자동 저장됨 · 한 번 더 누르면 종료해요');
  });

  function updateCloudButtonUI() {
    const btn = document.getElementById('btn-cloud-sync');
    if (!btn || !MythRPG.sync) return;
    const st = MythRPG.sync.getStatus();
    btn.classList.toggle('is-connected', st.state === 'connected');
    btn.classList.toggle('is-reauth', st.state === 'reauth');
    btn.classList.toggle('is-syncing', st.state === 'syncing');
    if (st.state === 'syncing') btn.title = '구글 드라이브 동기화 중...';
    else if (st.state === 'connected') btn.title = '구글 드라이브 연결됨 (' + (st.userEmail || '자동 동기화') + ') · 눌러서 즉시 동기화';
    else if (st.state === 'reauth') btn.title = '구글 드라이브 재연결 필요 · 눌러서 바로 이어하기';
    else btn.title = '구글 드라이브 다기기 동기화 설정';
  }

  /* OS 홈버튼 · 앱 전환 · 화면 꺼짐 · 새로고침 시 현재 상태 100% 자동 저장 + 복귀 시 클라우드 동기화! */
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'hidden') {
      flushStateForBackground();
    } else if (document.visibilityState === 'visible') {
      if (MythRPG.sync && MythRPG.sync.autoSyncOnWake) {
        MythRPG.sync.autoSyncOnWake();
      }
    }
  });
  global.addEventListener('pagehide', flushStateForBackground);
  global.addEventListener('beforeunload', flushStateForBackground);

  /* 가로↔세로 회전 시 3D 월드맵/피규어 레이아웃 즉시 보정 */
  let orientTimer = null;
  function handleOrientationResize() {
    if (orientTimer) global.clearTimeout(orientTimer);
    orientTimer = global.setTimeout(function () {
      if (view === 'home' && MythRPG.map3d && MythRPG.map3d.getActive()) {
        const m = MythRPG.map3d.getActive();
        if (m && typeof m.refreshLayout === 'function') m.refreshLayout();
      }
    }, 160);
  }
  global.addEventListener('orientationchange', handleOrientationResize);
  global.addEventListener('resize', handleOrientationResize);

  function boot() {
    if (!global.MathBank || !global.MathBank.curriculum || !global.MathBank.engine) {
      const root = getRoot();
      if (root) {
        root.innerHTML = '<div style="padding:40px;text-align:center;font-weight:900;">math-bank-2 문제은행 모듈을 불러오지 못했어요. 경로를 확인해 주세요.</div>';
      }
      return;
    }
    const s = MythRPG.state.get();
    MythRPG.audio.setMuted(!!s.settings.muted);
    heroLine = MythRPG.data.getHero(s.equipped.heroId).quote;
    initHistoryGuard();

    if (MythRPG.sync) {
      MythRPG.sync.onStatusChange(updateCloudButtonUI);
      MythRPG.sync.onRemoteApplied(function () {
        if (view === 'home' && (!MythRPG.modals || !MythRPG.modals.isOpen || !MythRPG.modals.isOpen())) {
          renderHome();
        }
        showToast('☁️ 구글 드라이브의 최신 진행 상태를 불러왔어요!');
      });
    }

    if (s.settings.orientationPref && s.settings.orientationPref !== 'auto') {
      applyOrientationPref(s.settings.orientationPref, false);
    }

    // 홈버튼·앱 전환·재실행 시 마지막 화면(배틀 문제/체력/입력값 또는 옷장 탭) 그대로 이어가기!
    const session = MythRPG.state.loadSession();
    if (session && session.view === 'battle' && session.battle && session.battle.roundSet && session.battle.roundSet.questions && session.battle.idx < session.battle.roundSet.questions.length) {
      launchBattle({ resumeSnapshot: session.battle });
      showToast('⚡ 진행 중이던 도전(' + (session.battle.idx + 1) + '/' + session.battle.total + ')을 바로 이어서 시작해요!');
      return;
    }

    renderHome();
    if (MythRPG.sync && MythRPG.sync.autoSyncOnWake) {
      MythRPG.sync.autoSyncOnWake();
    }
    if (session && session.modal === 'wardrobe') {
      MythRPG.modals.openWardrobe({
        initialTab: session.wardrobeTab || 'items',
        onClosed: function (dirty) {
          if (dirty) renderHome();
        },
        onJumpUnit: function (uid) {
          MythRPG.state.setSelection(uid);
          renderHome();
        },
        onOpenBox: function (bType) {
          MythRPG.modals.openBox(bType, { onDone: renderHome });
        }
      });
    }
  }

  global.addEventListener('DOMContentLoaded', boot);

  MythRPG.app = {
    renderHome: renderHome,
    launchBattle: launchBattle,
    isInBattle: function () { return view === 'battle'; },
    notifyModalOpened: function (name) { pushNavState('modal', name); },
    notifyModalClosed: function () { popNavStateIfCurrent('modal'); },
    applyOrientationPref: applyOrientationPref,
    showToast: showToast
  };
})(window);
