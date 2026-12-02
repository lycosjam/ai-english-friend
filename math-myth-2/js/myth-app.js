/* =========================================================
   js/myth-app.js · 올림포스 수학 모험 메인 컨트롤러 (WorldMapView ↔ BattleQuizView)
   ========================================================= */
(function (global) {
  'use strict';
  const MythRPG = (global.MythRPG = global.MythRPG || {});

  let view = 'home'; // 'home' | 'battle'
  let heroMood = 'idle';
  let heroLine = '';
  let lastHeroId = '';
  let jumpFromLessonId = null;

  const CHEER_LINES = [
    '오늘도 힘차게 올림포스 모험 떠나자! ⚡',
    '8문제만 풀면 모험 상자를 열 수 있어! 🎁',
    '장비를 모아서 멋지게 꾸며 보자! 🛡️',
    '차근차근 풀면 어떤 몬스터도 거뜬해! 🌟',
    '별 3개를 채우면 황금 깃발이 꽂혀! 🚩'
  ];

  function getRoot() {
    return document.getElementById('app-root');
  }

  function renderHome() {
    view = 'home';
    MythRPG.bridge.detach();
    const s = MythRPG.state.get();
    MythRPG.audio.setMuted(!!s.settings.muted);

    const unitId = s.progress.unit;
    const lessonId = s.progress.lesson;
    const unit = global.MathBank.curriculum.getUnit(unitId) || global.MathBank.curriculum.getUnit('2-1-u1');
    const region = MythRPG.data.getRegion(unit.id);
    const lessons = unit.lessons || [];
    const lessonIdx = Math.max(0, lessons.findIndex(function (l) { return l.id === lessonId; }));
    const activeLesson = lessons[lessonIdx] || lessons[0];
    const isBoss = lessonIdx === lessons.length - 1;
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

    const stageLabels = { 1: '교과서 개념', 2: '수학익힘 기본', 3: '수학익힘 마무리' };
    const unitOrderIdx = MythRPG.data.UNIT_ORDER.indexOf(unit.id);
    const canPrevUnit = unitOrderIdx > 0;
    const canNextUnit = unitOrderIdx >= 0 && unitOrderIdx < MythRPG.data.UNIT_ORDER.length - 1;

    const root = getRoot();
    root.innerHTML =
      '<div class="myth-shell">' +
        /* 1. 상단 바 (12%) */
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
              '<span>✨ 별 조각</span><b>' + s.collection.starShards + '</b>' +
            '</div>' +
            '<div class="tb-stat-pill is-pity" title="상자 5회 개봉 시 영웅+ 미보유 확정!">' +
              '<span>🎁 천장</span><b>' + s.collection.boxPityCount + '/5</b>' +
            '</div>' +
            (pendingBoxCnt > 0
              ? '<button type="button" class="myth-btn is-gold is-sm pulse-btn" id="btn-open-pending">🎁 상자 열기 (' + pendingBoxCnt + ')</button>'
              : '') +
            '<button type="button" class="tb-nav-btn" id="btn-wardrobe">' +
              '🎒 장비 도감' +
              (claimableSets > 0 ? '<span class="nav-dot">' + claimableSets + '</span>' : '') +
            '</button>' +
            '<button type="button" class="tb-nav-btn" id="btn-heroes">⚡ 영웅 도감</button>' +
            '<button type="button" class="tb-nav-btn" id="btn-free-review">📚 자유 복습</button>' +
            '<button type="button" class="tb-icon-btn" id="btn-settings" title="설정 & 백업" aria-label="설정">⚙️</button>' +
          '</div>' +
        '</header>' +

        /* 2. 메인 2단 구성 (좌측 35% 영웅 스테이지 + 우측 65% 신화 월드맵) */
        '<main class="home-grid">' +
          '<aside class="hero-stage-card">' +
            '<div class="hs-arch-head">' +
              '<span class="hs-hero-name">' + hero.name + '</span>' +
              '<span class="hs-hero-title">' + hero.title + '</span>' +
            '</div>' +

            '<div class="hs-stage-wrap" id="hs-hero-tap" role="button" tabindex="0" aria-label="영웅 터치해 응원 듣기">' +
              (heroLine ? '<div class="hs-bubble">' + heroLine + '</div>' : '') +
              MythRPG.art.renderPaperDoll(s.equipped, { className: 'is-home-hero', mood: heroMood }) +
              '<div class="hs-pedestal" aria-hidden="true"></div>' +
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
          '</aside>' +

          '<section class="worldmap-panel">' +
            '<div class="wm-panel-head">' +
              '<div class="wmp-title-grp">' +
                '<span class="wmp-sem-tag">' + (unit.semester === '2-1' ? '2학년 1학기' : '2학년 2학기') + ' · ' + unit.num + '단원</span>' +
                '<h1 class="wmp-region-title">' + region.regionName + '</h1>' +
                '<span class="wmp-math-sub">' + unit.title + '</span>' +
              '</div>' +
              '<div class="wmp-boss-reward' + (unitHeroUnlocked ? ' is-unlocked' : '') + '">' +
                '<div class="wmp-br-face">' + MythRPG.art.renderHeroPortrait(unitHero.id, !unitHeroUnlocked) + '</div>' +
                '<div class="wmp-br-txt">' +
                  '<small>' + (unitHeroUnlocked ? '✓ 단원 영웅 해금 완료!' : '👑 보스 돌파 보상') + '</small>' +
                  '<b>' + unitHero.name + '</b>' +
                '</div>' +
              '</div>' +
            '</div>' +

            '<div class="wm-board-host" id="wm-board-host"></div>' +

            '<div class="wm-action-dock">' +
              '<div class="wad-info">' +
                '<div class="wad-lesson-row">' +
                  '<span class="wad-step-pill">' + (isBoss ? '👑 보스 ' : '') + (lessonIdx + 1) + '차시</span>' +
                  '<strong class="wad-lesson-title">' + activeLesson.title + '</strong>' +
                '</div>' +
                '<div class="wad-meta-row">' +
                  '<span class="wad-stars">' +
                    [1, 2, 3].map(function (n) { return lessonStars >= n ? '★' : '☆'; }).join('') +
                  '</span>' +
                  '<span class="wad-day-txt">' +
                    (lessonCleared
                      ? '황금 깃발 완료! 다시 도전해도 모험 상자를 받아요'
                      : ('오늘 ' + nextDayNo + '일 차 · ' + (stageLabels[nextDayNo] || '교과서+익힘') + (nextDayNo === 3 ? ' (돌파전!)' : ''))) +
                  '</span>' +
                '</div>' +
              '</div>' +
              '<button type="button" class="myth-btn ' + (isBoss && nextDayNo === 3 ? 'is-gold' : 'is-green') + ' is-xl wad-cta" id="btn-start-mission">' +
                (isBoss && nextDayNo === 3
                  ? '👑 보스전 ' + qPerDay + '문제 출발!'
                  : '⚔️ 오늘의 미션 ' + qPerDay + '문제 출발!') +
              '</button>' +
            '</div>' +
          '</section>' +
        '</main>' +
      '</div>';

    // 월드맵 렌더링
    MythRPG.map.renderWorldMap(root.querySelector('#wm-board-host'), {
      unitId: unit.id,
      selectedLessonId: activeLesson.id,
      equipped: s.equipped,
      jumpFromLessonId: jumpFromLessonId,
      onSelectLesson: function (lid) {
        jumpFromLessonId = null;
        MythRPG.state.setSelection(unit.id, lid);
        renderHome();
      }
    });
    jumpFromLessonId = null;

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
        onChanged: function () { renderHome(); },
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
    root.querySelector('#btn-heroes').addEventListener('click', function () { openWardrobe('heroes'); });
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

    root.querySelector('#btn-free-review').addEventListener('click', function () {
      MythRPG.audio.playTap();
      MythRPG.modals.openFreeReview({
        onStartQuiz: function (opts) {
          launchBattle(opts);
        }
      });
    });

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

    const heroTap = root.querySelector('#hs-hero-tap');
    heroTap.addEventListener('click', function () {
      MythRPG.audio.playJump();
      heroMood = 'happy';
      heroLine = Math.random() < 0.45
        ? hero.quote
        : CHEER_LINES[Math.floor(Math.random() * CHEER_LINES.length)];
      renderHome();
      global.setTimeout(function () {
        if (view === 'home') {
          heroMood = 'idle';
        }
      }, 1600);
    });

    root.querySelector('#btn-start-mission').addEventListener('click', function () {
      MythRPG.audio.playPop();
      launchBattle({
        semester: unit.semester,
        unit: unit.id,
        lesson: activeLesson.id,
        questionCount: qPerDay,
        dayNo: nextDayNo,
        freeReview: false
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
