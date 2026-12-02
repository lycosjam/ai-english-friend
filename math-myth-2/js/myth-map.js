/* =========================================================
   js/myth-map.js · 3D 아이소메트릭 신화 디오라마 보드게임 월드맵 렌더러
   ========================================================= */
(function (global) {
  'use strict';
  const MythRPG = (global.MythRPG = global.MythRPG || {});

  /* 3D 떠있는 섬의 중앙 평원(x: 18~82%, y: 23~68%) 안에 배치하여 발판 아래 인라인 버튼 공간까지 확보 */
  function computeBoardPoints(count) {
    if (count === 4) {
      return [
        { x: 24, y: 65 }, { x: 48, y: 54 }, { x: 72, y: 42 }, { x: 52, y: 24 }
      ];
    }
    if (count === 5) {
      return [
        { x: 22, y: 66 }, { x: 46, y: 66 }, { x: 74, y: 54 }, { x: 52, y: 38 }, { x: 72, y: 23 }
      ];
    }
    if (count === 6) {
      return [
        { x: 23, y: 66 }, { x: 50, y: 68 }, { x: 76, y: 60 },
        { x: 74, y: 34 }, { x: 48, y: 27 }, { x: 24, y: 27 }
      ];
    }
    if (count === 7) {
      return [
        { x: 20, y: 67 }, { x: 41, y: 68 }, { x: 62, y: 65 }, { x: 80, y: 55 },
        { x: 70, y: 31 }, { x: 47, y: 26 }, { x: 24, y: 26 }
      ];
    }
    if (count === 9) {
      return [
        { x: 18, y: 68 }, { x: 38, y: 68 }, { x: 58, y: 68 }, { x: 78, y: 65 },
        { x: 82, y: 46 }, { x: 60, y: 45 }, { x: 38, y: 45 },
        { x: 22, y: 25 }, { x: 72, y: 24 }
      ];
    }
    const pts = [];
    for (let i = 0; i < count; i++) {
      const t = count === 1 ? 0.5 : i / (count - 1);
      pts.push({
        x: Math.round(20 + t * 60),
        y: Math.round(46 + Math.sin(t * Math.PI * 2) * 18)
      });
    }
    return pts;
  }

  function buildSmoothPath(pts) {
    if (!pts.length) return '';
    const mapped = pts.map(function (p) { return { x: p.x * 10, y: p.y * 5.2 }; });
    let d = 'M ' + mapped[0].x + ' ' + mapped[0].y;
    for (let i = 1; i < mapped.length; i++) {
      const prev = mapped[i - 1];
      const cur = mapped[i];
      const midY = (prev.y + cur.y) / 2;
      if (Math.abs(cur.y - prev.y) > 85 && Math.abs(cur.x - prev.x) < 170) {
        const ctrlX = Math.max(prev.x, cur.x) + 105;
        d += ' Q ' + ctrlX + ' ' + midY + ' ' + cur.x + ' ' + cur.y;
      } else {
        d += ' Q ' + prev.x + ' ' + cur.y + ' ' + cur.x + ' ' + cur.y;
      }
    }
    return d;
  }

  function renderGoldenFlagSVG() {
    return (
      '<svg class="tile-flag-svg" viewBox="0 0 42 50" aria-hidden="true">' +
        '<defs>' +
          '<linearGradient id="flg_g" x1="0" y1="0" x2="1" y2="1">' +
            '<stop offset="0%" stop-color="#FEF08A"/>' +
            '<stop offset="100%" stop-color="#F59E0B"/>' +
          '</linearGradient>' +
        '</defs>' +
        '<rect x="10" y="6" width="5" height="39" rx="2.5" fill="#B45309" stroke="#451A03" stroke-width="1.8"/>' +
        '<path d="M15 8 L38 16 L15 27 Z" fill="url(#flg_g)" stroke="#92400E" stroke-width="2" stroke-linejoin="round"/>' +
        '<polygon points="22,13 23.4,16 26.6,16 24,18 25,21 22,19 19,21 20,18 17.4,16 20.6,16" fill="#FFFFFF"/>' +
        '<circle cx="12.5" cy="6" r="4" fill="#FEF08A" stroke="#92400E" stroke-width="1.8"/>' +
      '</svg>'
    );
  }

  function shortenLessonTitle(title) {
    const raw = String(title || '').trim();
    if (/문제를 해결/.test(raw)) return '단원 보스전';
    if (/뛰어 세어/.test(raw)) return '뛰어 세기';
    if (/크기를 비교/.test(raw)) return '크기 비교';
    if (/길이의 합/.test(raw)) return '길이의 합';
    if (/길이의 차/.test(raw)) return '길이의 차';
    if (/자로 길이를/.test(raw)) return '자로 재기';
    if (/길이를 어림/.test(raw)) return '길이 어림';
    if (/길이를 재어/.test(raw)) return '길이 재기';
    if (/각 자리의 숫자/.test(raw)) return '자릿값';
    if (/걸린 시간/.test(raw)) return '걸린 시간';
    if (/하루의 시간/.test(raw)) return '하루의 시간';
    if (/묶어 세어/.test(raw)) return '묶어 세기';
    if (/몇의 몇 배/.test(raw)) return '몇의 몇 배';
    if (/곱셈표를/.test(raw)) return '곱셈표 만들기';
    if (/1단 곱셈구구/.test(raw)) return '1단과 0의 곱';
    if (/칠교판/.test(raw)) return '칠교판 모양';
    if (/쌓은 모양/.test(raw)) return '쌓은 모양';
    if (/세 수의 계산/.test(raw)) return '세 수의 계산';
    if (/덧셈과 뺄셈의 관계/.test(raw)) return '□ 구하기';
    if (/기준에 따라/.test(raw)) return '기준별 분류';
    if (/분류하고 세/.test(raw)) return '분류해 세기';
    if (/분류한 결과/.test(raw)) return '분류 결과';
    if (/표로 나타내/.test(raw)) return '표 만들기';
    if (/그래프로 나타내/.test(raw)) return '그래프 그리기';
    if (/무엇을 알 수/.test(raw)) return '표·그래프 해석';
    if (/무늬에서 규칙/.test(raw)) return '무늬 규칙';
    if (/덧셈표에서 규칙/.test(raw)) return '덧셈표 규칙';
    if (/곱셈표에서 규칙/.test(raw)) return '곱셈표 규칙';
    if (/생활에서 규칙/.test(raw)) return '생활 속 규칙';
    return raw
      .replace(/을 알아볼까요/g, '')
      .replace(/를 알아볼까요/g, '')
      .replace(/해 볼까요/g, '')
      .replace(/구해 볼까요/g, '')
      .replace(/읽어 볼까요/g, '')
      .replace(/만들어 볼까요/g, '')
      .replace(/찾아볼까요/g, '')
      .replace(/나타내 볼까요/g, '')
      .replace(/재어 볼까요/g, '')
      .replace(/세어 볼까요/g, '')
      .replace(/분류해 볼까요/g, '')
      .replace(/말해 볼까요/g, '')
      .replace(/[을를]$/g, '')
      .trim();
  }

  function disposeWorldMap() {
    if (MythRPG.map3d && MythRPG.map3d.dispose) {
      MythRPG.map3d.dispose();
    }
  }

  function renderWorldMap(container, opts) {
    if (MythRPG.map3d && MythRPG.map3d.mount) {
      const mounted = MythRPG.map3d.mount(container, opts);
      if (mounted) return mounted;
    }

    const unitId = opts.unitId;
    const selectedLessonId = opts.selectedLessonId;
    const equipped = opts.equipped;
    const wrongCount = Math.max(0, Number(opts.wrongCount) || 0);
    const qPerDay = Number(opts.qPerDay) || 8;
    const onSelectLesson = opts.onSelectLesson || function () {};
    const onStartDaily = opts.onStartDaily || function () {};
    const onStartWrong = opts.onStartWrong || function () {};
    const jumpFromLessonId = opts.jumpFromLessonId || null;

    const unit = global.MathBank.curriculum.getUnit(unitId);
    const region = MythRPG.data.getRegion(unitId);
    const lessons = (unit && unit.lessons) || [];
    const pts = computeBoardPoints(lessons.length);
    const pathD = buildSmoothPath(pts);

    const nodesHTML = lessons.map(function (lesson, i) {
      const pt = pts[i];
      const stars = MythRPG.state.getLessonStars(lesson.id);
      const cleared = MythRPG.state.isLessonCleared(lesson.id);
      const isBoss = i === lessons.length - 1;
      const isActive = lesson.id === selectedLessonId;
      const nextDayNo = cleared ? 3 : Math.min(3, stars + 1);
      const starIcons = [1, 2, 3].map(function (n) {
        return '<span class="tile-star' + (stars >= n ? ' lit' : '') + '">★</span>';
      }).join('');

      const cls = [
        'map-tile',
        cleared ? 'is-cleared' : '',
        isBoss ? 'is-boss' : '',
        isActive ? 'is-active' : '',
        (isActive && jumpFromLessonId && jumpFromLessonId !== lesson.id) ? 'just-arrived' : ''
      ].filter(Boolean).join(' ');

      const bossMiniHTML = (isBoss && !isActive)
        ? '<div class="map-boss-token" aria-hidden="true">' +
            MythRPG.art.renderMonsterSVG(region.monster.id, true) +
          '</div>'
        : '';

      let inlineActionsHTML = '';
      if (isActive) {
        const alignCls = pt.x <= 26 ? ' is-align-left' : pt.x >= 74 ? ' is-align-right' : '';
        const isBossFinal = isBoss && !cleared && nextDayNo === 3;
        const dayTag = cleared ? '재도전' : (nextDayNo === 3 ? '돌파전' : (nextDayNo + '일차'));
        const dailyLabel = isBossFinal ? '👑 보스도전' : '⚔️ 일일도전';
        const wrongBtnHTML = wrongCount > 0
          ? '<button type="button" class="tia-btn is-wrong" id="btn-inline-wrong" data-action="wrong" aria-label="오답도전 ' + wrongCount + '문제">' +
              '🔄 오답도전 <span class="tia-cnt">' + wrongCount + '</span>' +
            '</button>'
          : '';

        inlineActionsHTML =
          '<div class="tile-inline-actions' + alignCls + '" role="group" aria-label="스테이지 도전 버튼">' +
            '<button type="button" class="tia-btn ' + (isBossFinal ? 'is-boss-cta' : 'is-daily') + '" id="btn-inline-daily" data-action="daily" title="' + lesson.title + ' · ' + qPerDay + '문제">' +
              '<span class="tia-main">' + dailyLabel + '</span>' +
              '<span class="tia-day">' + dayTag + '</span>' +
            '</button>' +
            wrongBtnHTML +
          '</div>';
      }

      return (
        '<div class="' + cls + '" style="left:' + pt.x + '%;top:' + pt.y + '%;">' +
          '<button type="button" class="map-tile-btn" data-lesson-id="' + lesson.id + '" ' +
            'aria-label="' + (i + 1) + '차시 ' + lesson.title + '">' +
            (isActive
              ? '<div class="map-hero-token" title="내 영웅 위치">' +
                  MythRPG.art.renderPaperDoll(equipped, { className: 'is-map-mini', mood: 'idle' }) +
                '</div>'
              : '') +
            bossMiniHTML +
            (cleared ? '<div class="map-flag">' + renderGoldenFlagSVG() + '</div>' : '') +
            (isBoss ? '<div class="map-boss-badge">👑 보스</div>' : '') +
            '<div class="tile-disc">' +
              '<span class="tile-num">' + (isBoss ? '👑' : (i + 1)) + '</span>' +
            '</div>' +
            '<div class="tile-stars" aria-label="별 ' + stars + '개">' + starIcons + '</div>' +
            '<div class="tile-label">' + shortenLessonTitle(lesson.title) + '</div>' +
          '</button>' +
          inlineActionsHTML +
        '</div>'
      );
    }).join('');

    container.innerHTML =
      '<div class="map-canvas is-3d-diorama" style="--map-pill:' + region.palette.pill + ';background-image:url(\'' + region.mapBg + '\');">' +
        '<div class="map-3d-vignette" aria-hidden="true"></div>' +
        '<svg class="map-path-svg" viewBox="0 0 1000 520" preserveAspectRatio="none" aria-hidden="true">' +
          '<path d="' + pathD + '" fill="none" stroke="rgba(15,23,42,0.34)" stroke-width="30" stroke-linecap="round" stroke-linejoin="round" transform="translate(0,7)"/>' +
          '<path d="' + pathD + '" fill="none" stroke="' + region.palette.pathStroke + '" stroke-width="24" stroke-linecap="round" stroke-linejoin="round"/>' +
          '<path d="' + pathD + '" fill="none" stroke="' + region.palette.path + '" stroke-width="15" stroke-linecap="round" stroke-linejoin="round"/>' +
          '<path d="' + pathD + '" fill="none" stroke="#FFFFFF" stroke-width="4" stroke-dasharray="10 14" stroke-linecap="round" opacity="0.9"/>' +
        '</svg>' +
        '<div class="map-nodes-layer">' + nodesHTML + '</div>' +
      '</div>';

    container.querySelectorAll('.map-tile-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const lid = btn.getAttribute('data-lesson-id');
        MythRPG.audio.playTap();
        onSelectLesson(lid);
      });
    });

    const dailyBtn = container.querySelector('#btn-inline-daily');
    if (dailyBtn) {
      dailyBtn.addEventListener('click', function (e) {
        e.stopPropagation();
        MythRPG.audio.playPop();
        onStartDaily();
      });
    }

    const wrongBtn = container.querySelector('#btn-inline-wrong');
    if (wrongBtn) {
      wrongBtn.addEventListener('click', function (e) {
        e.stopPropagation();
        MythRPG.audio.playPop();
        onStartWrong();
      });
    }
    return null;
  }

  MythRPG.map = {
    renderWorldMap: renderWorldMap,
    disposeWorldMap: disposeWorldMap,
    shortenLessonTitle: shortenLessonTitle
  };
})(window);
