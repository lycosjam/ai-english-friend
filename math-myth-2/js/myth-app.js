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

  const CHEER_LINES = [
    '오늘도 힘차게 올림포스 모험 떠나자! ⚡',
    '손가락으로 나를 360도 빙글빙글 돌려 봐! 🌀',
    '8문제만 풀면 모험 상자를 열 수 있어! 🎁',
    '장비를 모아서 멋지게 꾸며 보자! 🛡️',
    '차근차근 풀면 어떤 몬스터도 거뜬해! 🌟',
    '별 3개를 채우면 황금 깃발이 꽂혀! 🚩'
  ];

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
      freeReview: false
    });
  }

  function startWrongChallengeForCurrent() {
    const s = MythRPG.state.get();
    const allNotes = s.progress.wrongNotes || [];
    if (!allNotes.length) return;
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

    const unitHero = MythRPG.data.getHero(region.heroId);
    const unitHeroUnlocked = s.collection.unlockedHeroes.indexOf(unitHero.id) >= 0;
    const claimableSets = MythRPG.state.getClaimableSetCount();
    const pendingBoxCnt = s.collection.pendingBoxes.length;

    const unitOrderIdx = MythRPG.data.UNIT_ORDER.indexOf(unit.id);
    const canPrevUnit = unitOrderIdx > 0;
    const canNextUnit = unitOrderIdx >= 0 && unitOrderIdx < MythRPG.data.UNIT_ORDER.length - 1;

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
            '<div class="tb-stat-pill is-shard" title="도감 확정 제작소에서 원하는 장비 제작에 사용해요">' +
              '<span>✨</span><b>' + s.collection.starShards + '</b>' +
            '</div>' +
            '<div class="tb-stat-pill is-pity" title="상자 5회 개봉 시 영웅+ 미보유 확정!">' +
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
              '<div class="wmp-boss-reward' + (unitHeroUnlocked ? ' is-unlocked' : '') + '">' +
                '<div class="wmp-br-face">' + MythRPG.art.renderHeroPortrait(unitHero.id, !unitHeroUnlocked) + '</div>' +
                '<div class="wmp-br-txt">' +
                  '<small>' + (unitHeroUnlocked ? '✓ 해금 완료' : '👑 보스 보상') + '</small>' +
                  '<b>' + unitHero.name + '</b>' +
                '</div>' +
              '</div>' +
            '</div>' +

            '<div class="wm-board-host" id="wm-board-host"></div>' +
          '</section>' +
        '</main>' +
      '</div>';

    // 3D 피규어 & 월드맵 렌더링
    mountHomeHero3D(s.equipped, hero);
    renderMapBoardOnly();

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

    root.querySelector('#btn-settings').addEventListener('click', function () {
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
            freeReview: false
          });
        }
      });
    });
  }

  function handleMissionFinished(summary) {
    if (summary.freeReview) {
      renderHome();
      MythRPG.modals.openClear(summary, null, {
        onBackToMap: renderHome
      });
      return;
    }

    const prevLessonId = summary.lesson;
    const clearRes = MythRPG.state.completeDailyMission(summary.unit, summary.lesson);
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
    const root = getRoot();
    MythRPG.bridge.startDailyMission(root, params, {
      onQuestionAnswered: function () {
        // 배틀 스테이지 내부 애니메이션은 bridge에서 즉각 처리
      },
      onMissionFinished: handleMissionFinished,
      onExit: function () {
        renderHome();
      }
    });
  }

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
    renderHome();
  }

  global.addEventListener('DOMContentLoaded', boot);

  MythRPG.app = {
    renderHome: renderHome,
    launchBattle: launchBattle
  };
})(window);
