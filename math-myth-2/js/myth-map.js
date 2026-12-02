/* =========================================================
   js/myth-map.js · 보드게임형 신화 월드맵 렌더러 (무스크롤 한 화면 S자 경로)
   ========================================================= */
(function (global) {
  'use strict';
  const MythRPG = (global.MythRPG = global.MythRPG || {});

  /* 차시 수(4~9)에 따라 1000x540 캔버스에 완벽히 들어맞는 S자 보드게임 좌표 생성 */
  function computeBoardPoints(count) {
    const presets = {
      4: [
        { x: 14, y: 74 }, { x: 38, y: 46 }, { x: 62, y: 66 }, { x: 86, y: 34 }
      ],
      5: [
        { x: 12, y: 76 }, { x: 32, y: 42 }, { x: 52, y: 72 }, { x: 72, y: 42 }, { x: 88, y: 28 }
      ],
      6: [
        { x: 13, y: 76 }, { x: 37, y: 76 }, { x: 63, y: 68 },
        { x: 84, y: 50 }, { x: 60, y: 28 }, { x: 84, y: 22 }
      ],
      7: [
        { x: 12, y: 78 }, { x: 35, y: 78 }, { x: 60, y: 76 }, { x: 85, y: 66 },
        { x: 74, y: 38 }, { x: 48, y: 30 }, { x: 82, y: 20 }
      ],
      9: [
        { x: 11, y: 80 }, { x: 32, y: 80 }, { x: 54, y: 80 }, { x: 77, y: 76 },
        { x: 87, y: 54 }, { x: 64, y: 50 }, { x: 38, y: 50 }, { x: 18, y: 34 },
        { x: 82, y: 22 }
      ]
    };
    // 깔끔한 2행 S-커브 (6, 7, 9차시가 시각적으로 가장 안정적!)
    if (count === 6) {
      return [
        { x: 14, y: 76 }, { x: 48, y: 78 }, { x: 83, y: 72 },
        { x: 80, y: 34 }, { x: 47, y: 30 }, { x: 17, y: 28 }
      ];
    }
    if (count === 7) {
      return [
        { x: 12, y: 78 }, { x: 37, y: 78 }, { x: 63, y: 78 }, { x: 86, y: 68 },
        { x: 76, y: 30 }, { x: 48, y: 28 }, { x: 18, y: 28 }
      ];
    }
    if (count === 9) {
      return [
        { x: 11, y: 80 }, { x: 33, y: 80 }, { x: 56, y: 80 }, { x: 80, y: 78 },
        { x: 88, y: 51 }, { x: 62, y: 51 }, { x: 34, y: 51 },
        { x: 16, y: 25 }, { x: 76, y: 24 }
      ];
    }
    if (presets[count]) return presets[count];
    const pts = [];
    for (let i = 0; i < count; i++) {
      const t = count === 1 ? 0.5 : i / (count - 1);
      pts.push({
        x: Math.round(12 + t * 76),
        y: Math.round(52 + Math.sin(t * Math.PI * 2) * 24)
      });
    }
    return pts;
  }

  function buildSmoothPath(pts) {
    if (!pts.length) return '';
    // SVG viewBox 1000 x 520 기준
    const mapped = pts.map(function (p) { return { x: p.x * 10, y: p.y * 5.2 }; });
    let d = 'M ' + mapped[0].x + ' ' + mapped[0].y;
    for (let i = 1; i < mapped.length; i++) {
      const prev = mapped[i - 1];
      const cur = mapped[i];
      const midX = (prev.x + cur.x) / 2;
      const midY = (prev.y + cur.y) / 2;
      if (Math.abs(cur.y - prev.y) > 90 && Math.abs(cur.x - prev.x) < 160) {
        // 우측 커브 턴
        const ctrlX = Math.max(prev.x, cur.x) + 115;
        d += ' Q ' + ctrlX + ' ' + midY + ' ' + cur.x + ' ' + cur.y;
      } else {
        d += ' Q ' + prev.x + ' ' + cur.y + ' ' + cur.x + ' ' + cur.y;
      }
    }
    return d;
  }

  function renderScenerySVG(region) {
    const p = region.palette;
    let decor = '';
    switch (region.scenery) {
      case 'clouds':
        decor =
          '<g opacity="0.85">' +
            '<path d="M55 96 C55 76 80 70 94 82 C106 66 138 68 146 86 C164 86 170 108 152 114 L64 114 C48 114 44 98 55 96 Z" fill="#FFFFFF"/>' +
            '<path d="M770 84 C770 68 794 64 806 74 C818 58 848 60 856 76 C874 78 878 96 862 102 L780 102 C764 102 762 88 770 84 Z" fill="#FFFFFF"/>' +
            '<rect x="442" y="28" width="116" height="12" rx="4" fill="#FFFBEB" stroke="#CBD5E1" stroke-width="2"/>' +
            '<polygon points="434,28 500,6 566,28" fill="#FEF3C7" stroke="#F59E0B" stroke-width="2"/>' +
            '<rect x="454" y="40" width="12" height="44" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="2"/>' +
            '<rect x="494" y="40" width="12" height="44" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="2"/>' +
            '<rect x="534" y="40" width="12" height="44" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="2"/>' +
          '</g>';
        break;
      case 'ocean':
        decor =
          '<g opacity="0.6">' +
            '<circle cx="95" cy="95" r="14" fill="#FFFFFF" stroke="#22D3EE" stroke-width="3"/>' +
            '<circle cx="122" cy="64" r="8" fill="#FFFFFF" stroke="#22D3EE" stroke-width="2.5"/>' +
            '<circle cx="885" cy="112" r="16" fill="#FFFFFF" stroke="#22D3EE" stroke-width="3"/>' +
            '<circle cx="852" cy="72" r="9" fill="#FFFFFF" stroke="#22D3EE" stroke-width="2.5"/>' +
            '<path d="M40 480 Q95 445 150 480 T260 480 T370 480 T480 480 T590 480 T700 480 T810 480 T960 480 L960 520 L40 520 Z" fill="#67E8F9" opacity="0.5"/>' +
          '</g>';
        break;
      case 'forge':
        decor =
          '<g opacity="0.65">' +
            '<polygon points="40,260 155,70 270,260" fill="#FB923C"/>' +
            '<polygon points="122,126 155,70 188,126 168,116 155,134 142,116" fill="#FEF08A"/>' +
            '<circle cx="840" cy="86" r="24" fill="#FDE047" opacity="0.7"/>' +
            '<circle cx="882" cy="128" r="10" fill="#FB923C" opacity="0.7"/>' +
          '</g>';
        break;
      case 'moonforest':
        decor =
          '<g opacity="0.88">' +
            '<path d="M876 34 C842 36 832 76 856 96 C874 110 898 100 904 86 C882 92 864 78 866 56 C867 46 872 39 876 34 Z" fill="#FEF08A" stroke="#F59E0B" stroke-width="2.6" stroke-linejoin="round"/>' +
            '<polygon points="78,240 116,134 154,240" fill="#6366F1" opacity="0.28"/>' +
            '<polygon points="134,240 166,154 198,240" fill="#4F46E5" opacity="0.28"/>' +
            '<circle cx="290" cy="60" r="4" fill="#FFFFFF"/><circle cx="620" cy="48" r="5" fill="#FEF08A"/><circle cx="720" cy="80" r="3.5" fill="#FFFFFF"/>' +
          '</g>';
        break;
      case 'stadium':
        decor =
          '<g opacity="0.7">' +
            '<path d="M40 180 Q500 50 960 180" fill="none" stroke="#FFFFFF" stroke-width="8" stroke-dasharray="20 14"/>' +
            '<path d="M90 50 L74 82 L88 82 L82 108 L104 72 L90 72 Z" fill="#FACC15" opacity="0.8"/>' +
            '<path d="M900 54 L884 86 L898 86 L892 112 L914 76 L900 76 Z" fill="#FACC15" opacity="0.8"/>' +
          '</g>';
        break;
      default:
        decor =
          '<g opacity="0.72">' +
            '<circle cx="890" cy="76" r="34" fill="#FEF08A"/>' +
            '<path d="M70 100 C70 84 94 78 106 88 C118 72 146 76 154 90 C168 92 172 108 156 112 L78 112 C64 112 62 102 70 100 Z" fill="#FFFFFF"/>' +
            '<path d="M680 86 C680 74 698 68 708 76 C718 64 742 66 748 78 C760 80 764 92 752 96 L686 96 C676 96 674 88 680 86 Z" fill="#FFFFFF"/>' +
          '</g>';
        break;
    }
    return (
      '<defs>' +
        '<linearGradient id="map-sky-grad" x1="0" y1="0" x2="0" y2="1">' +
          '<stop offset="0%" stop-color="' + p.skyTop + '"/>' +
          '<stop offset="68%" stop-color="' + p.skyBot + '"/>' +
          '<stop offset="100%" stop-color="' + p.ground + '"/>' +
        '</linearGradient>' +
      '</defs>' +
      '<rect x="0" y="0" width="1000" height="520" fill="url(#map-sky-grad)"/>' +
      '<path d="M0 320 Q250 265 500 315 T1000 305 L1000 520 L0 520 Z" fill="' + p.ground + '" opacity="0.85"/>' +
      '<path d="M0 400 Q280 365 560 408 T1000 390 L1000 520 L0 520 Z" fill="#FFFFFF" opacity="0.38"/>' +
      decor
    );
  }

  function renderGoldenFlagSVG() {
    return (
      '<svg class="tile-flag-svg" viewBox="0 0 40 48" aria-hidden="true">' +
        '<rect x="10" y="6" width="4" height="38" rx="2" fill="#92400E" stroke="#1E293B" stroke-width="2"/>' +
        '<path d="M14 8 L36 15 L14 25 Z" fill="#FACC15" stroke="#1E293B" stroke-width="2.4" stroke-linejoin="round"/>' +
        '<circle cx="12" cy="6" r="3.5" fill="#FEF08A" stroke="#1E293B" stroke-width="2"/>' +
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

  function renderWorldMap(container, opts) {
    const unitId = opts.unitId;
    const selectedLessonId = opts.selectedLessonId;
    const equipped = opts.equipped;
    const onSelectLesson = opts.onSelectLesson || function () {};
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

      return (
        '<button type="button" class="' + cls + '" data-lesson-id="' + lesson.id + '" ' +
          'style="left:' + pt.x + '%;top:' + pt.y + '%;" ' +
          'aria-label="' + (i + 1) + '차시 ' + lesson.title + '">' +
          (isActive
            ? '<div class="map-hero-token" title="내 영웅 위치">' +
                MythRPG.art.renderPaperDoll(equipped, { className: 'is-map-mini', mood: 'idle' }) +
              '</div>'
            : '') +
          (cleared ? '<div class="map-flag">' + renderGoldenFlagSVG() + '</div>' : '') +
          (isBoss && !isActive ? '<div class="map-boss-badge">👑 보스</div>' : '') +
          '<div class="tile-disc">' +
            '<span class="tile-num">' + (isBoss ? '👑' : (i + 1)) + '</span>' +
          '</div>' +
          '<div class="tile-stars" aria-label="별 ' + stars + '개">' + starIcons + '</div>' +
          '<div class="tile-label">' + shortenLessonTitle(lesson.title) + '</div>' +
        '</button>'
      );
    }).join('');

    container.innerHTML =
      '<div class="map-canvas" style="--map-pill:' + region.palette.pill + ';">' +
        '<svg class="map-bg-svg" viewBox="0 0 1000 520" preserveAspectRatio="none" aria-hidden="true">' +
          renderScenerySVG(region) +
          '<path d="' + pathD + '" fill="none" stroke="' + region.palette.pathStroke + '" stroke-width="26" stroke-linecap="round" stroke-linejoin="round" opacity="0.35"/>' +
          '<path d="' + pathD + '" fill="none" stroke="' + region.palette.path + '" stroke-width="18" stroke-linecap="round" stroke-linejoin="round"/>' +
          '<path d="' + pathD + '" fill="none" stroke="#FFFFFF" stroke-width="4" stroke-dasharray="12 14" stroke-linecap="round"/>' +
        '</svg>' +
        '<div class="map-nodes-layer">' + nodesHTML + '</div>' +
      '</div>';

    container.querySelectorAll('.map-tile').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const lid = btn.getAttribute('data-lesson-id');
        MythRPG.audio.playTap();
        onSelectLesson(lid);
      });
    });
  }

  MythRPG.map = {
    renderWorldMap: renderWorldMap,
    shortenLessonTitle: shortenLessonTitle
  };
})(window);
