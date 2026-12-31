/* =========================================================
   js/ui/tab-stats.js · 4탭: 한눈에 요약 대시보드 · 단원/연산 상세 · 학습 기록
   - [개선] 첫 화면 '한눈에 요약' 대시보드: KPI · 출처 비중 바 · 취약 TOP 3 원클릭 복습 · 단원 신호등 바(클릭 시 Lv.1~4 펼침) · SVG 추이 차트
   - [개선] 상세 표 하위 탭 2분할([단원별 | 연산별]) 단순화 + 단원×난이도 표 하단에 오개념·함정 요약 행 통합
   - [개선] 위험한 '데이터 초기화' 버튼 제거 (⚙️ 설정 모달 내부로 이동)
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  const UI = (MathBank.ui = MathBank.ui || {});

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  const st = {
    mainTab: 'overview',
    detailView: 'unit',
    historyView: 'rounds',
    source: 'all',
    range: '30d',
    calcSort: 'weak',
    includeEmptyUnits: false,
    granularity: 'week',
    periodScope: 'all',
    expandedUnitId: ''
  };
  let hydrated = false;

  function hydrateStatsState() {
    if (hydrated) return;
    hydrated = true;
    if (MathBank.state && MathBank.state.loadUIState) {
      const saved = MathBank.state.loadUIState('statsState', null);
      if (saved && typeof saved === 'object') {
        Object.assign(st, saved);
        if (['overview', 'detail', 'history'].indexOf(st.mainTab) === -1) {
          st.mainTab = 'overview';
        }
        if (['unit', 'calc'].indexOf(st.detailView) === -1) {
          st.detailView = 'unit';
        }
        if (['rounds', 'period'].indexOf(st.historyView) === -1) {
          st.historyView = 'rounds';
        }
      }
    }
  }

  function persistStatsState() {
    if (MathBank.state && MathBank.state.saveUIState) {
      MathBank.state.saveUIState('statsState', st);
    }
  }

  function accBadgeHTML(acc) {
    if (acc == null) return '<span class="st-acc is-none">-</span>';
    const cls = acc >= 85 ? 'is-high' : (acc >= 70 ? 'is-mid' : 'is-low');
    return '<span class="st-acc ' + cls + '">' + acc + '%</span>';
  }

  function trendHTML(tr) {
    if (tr === 'up') return '<span class="st-trend is-up">▲ 상승</span>';
    if (tr === 'down') return '<span class="st-trend is-down">▼ 하락</span>';
    if (tr === 'flat') return '<span class="st-trend is-flat">─ 유지</span>';
    return '<span class="st-trend is-new">NEW</span>';
  }

  function renderTrendSVG(series) {
    if (!Array.isArray(series) || !series.length) return '';
    const W = 340;
    const H = 132;
    const padL = 24;
    const padR = 16;
    const padT = 18;
    const padB = 26;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;
    const n = series.length;
    const maxTotal = Math.max(10, series.reduce(function (mx, p) { return Math.max(mx, Number(p.total || 0)); }, 0));
    const slotW = plotW / Math.max(1, n);
    const barW = Math.min(26, Math.max(10, slotW * 0.48));

    let barsSVG = '';
    const linePts = [];
    let labelsSVG = '';

    series.forEach(function (pt, idx) {
      const cx = padL + slotW * idx + slotW / 2;
      const tot = Number(pt.total || 0);
      const bh = Math.max(2, Math.round((tot / maxTotal) * plotH));
      const bx = cx - barW / 2;
      const by = padT + plotH - bh;
      barsSVG +=
        '<rect x="' + bx.toFixed(1) + '" y="' + by.toFixed(1) + '" width="' + barW.toFixed(1) + '" height="' + bh.toFixed(1) + '" rx="4" fill="#DBEAFE" />' +
        '<text x="' + cx.toFixed(1) + '" y="' + Math.max(12, by - 3).toFixed(1) + '" text-anchor="middle" font-size="9" font-weight="700" fill="#64748B">' + tot + '</text>';

      if (pt.accuracy != null) {
        const ay = padT + plotH - (Math.max(0, Math.min(100, pt.accuracy)) / 100) * plotH;
        linePts.push({ x: cx, y: ay, acc: pt.accuracy });
      }
      labelsSVG += '<text x="' + cx.toFixed(1) + '" y="' + (H - 8) + '" text-anchor="middle" font-size="9.5" font-weight="700" fill="#475569">' + esc(pt.label) + '</text>';
    });

    let lineSVG = '';
    if (linePts.length >= 2) {
      const d = linePts.map(function (p, i) {
        return (i === 0 ? 'M' : 'L') + p.x.toFixed(1) + ',' + p.y.toFixed(1);
      }).join(' ');
      lineSVG += '<path d="' + d + '" fill="none" stroke="#2563EB" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" />';
    }
    linePts.forEach(function (p) {
      const dotCol = p.acc >= 85 ? '#059669' : (p.acc >= 70 ? '#D97706' : '#E11D48');
      lineSVG +=
        '<circle cx="' + p.x.toFixed(1) + '" cy="' + p.y.toFixed(1) + '" r="3.6" fill="#FFFFFF" stroke="' + dotCol + '" stroke-width="2.2" />' +
        '<text x="' + p.x.toFixed(1) + '" y="' + Math.max(11, p.y - 6).toFixed(1) + '" text-anchor="middle" font-size="9" font-weight="800" fill="' + dotCol + '">' + p.acc + '%</text>';
    });

    const y70 = padT + plotH * 0.30;
    const gridSVG =
      '<line x1="' + padL + '" y1="' + y70.toFixed(1) + '" x2="' + (W - padR) + '" y2="' + y70.toFixed(1) + '" stroke="#CBD5E1" stroke-width="1" stroke-dasharray="3,3" />' +
      '<line x1="' + padL + '" y1="' + (padT + plotH) + '" x2="' + (W - padR) + '" y2="' + (padT + plotH) + '" stroke="#CBD5E1" stroke-width="1" />';

    return (
      '<svg class="st-trend-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="기간별 학습 추이 그래프">' +
        gridSVG + barsSVG + lineSVG + labelsSVG +
      '</svg>'
    );
  }

  function renderOverviewSection(child) {
    const ov = MathBank.stats.getOverviewDashboard(child.id, child.grade, {
      range: st.range,
      source: st.source
    });
    const kpi = ov.kpi;

    const kpiHTML =
      '<div class="st-kpi-grid is-4col">' +
        '<div class="st-kpi-item"><span class="st-kpi-lbl">풀이 문항</span><span class="st-kpi-val tnum">' + kpi.total + '문</span></div>' +
        '<div class="st-kpi-item"><span class="st-kpi-lbl">전체 정답률</span><span class="st-kpi-val is-brand tnum">' + (kpi.accuracy != null ? (kpi.accuracy + '%') : '-') + '</span></div>' +
        '<button type="button" class="st-kpi-item is-btn" id="st-go-wrong"><span class="st-kpi-lbl">진행 중 오답</span><span class="st-kpi-val is-err tnum">' + kpi.activeWrongCount + '유형</span></button>' +
        '<button type="button" class="st-kpi-item is-btn" id="st-go-pending"><span class="st-kpi-lbl">채점 대기</span><span class="st-kpi-val ' + (kpi.pendingSheets > 0 ? 'is-warn' : 'is-ok') + ' tnum">' + kpi.pendingSheets + '건</span></button>' +
      '</div>';

    const sb = ov.sourceBreakdown;
    const srcCardHTML =
      '<div class="mb-card st-ov-card">' +
        '<div class="mb-card-head" style="margin-bottom:6px;">' +
          '<h3 class="mb-card-title">📊 출처별 학습 비중</h3>' +
          '<span class="mb-card-sub tnum">총 ' + sb.allTotal + '문항</span>' +
        '</div>' +
        (sb.allTotal > 0
          ? '<div class="st-src-bar">' +
              sb.items.filter(function (x) { return x.total > 0; }).map(function (x) {
                return '<div class="st-src-seg" style="width:' + Math.max(4, x.pct) + '%;background:' + x.color + ';" title="' + esc(x.label) + ' ' + x.pct + '%"></div>';
              }).join('') +
            '</div>' +
            '<div class="st-src-legend">' +
              sb.items.map(function (x) {
                return (
                  '<div class="st-src-leg-item">' +
                    '<span class="st-src-dot" style="background:' + x.color + ';"></span>' +
                    '<span class="st-src-name">' + x.ico + ' ' + x.label + '</span>' +
                    '<span class="st-src-stat tnum">' + x.total + '문 (' + x.pct + '%)' + (x.accuracy != null ? (' · ' + x.accuracy + '%') : '') + '</span>' +
                  '</div>'
                );
              }).join('') +
            '</div>'
          : '<div class="st-mini-empty">선택한 기간에 기록된 풀이 이력이 없습니다.</div>') +
      '</div>';

    const weakHTML =
      '<div class="mb-card st-ov-card">' +
        '<div class="mb-card-head" style="margin-bottom:6px;">' +
          '<h3 class="mb-card-title">🔥 집중 보완 TOP 3</h3>' +
          '<span class="mb-card-sub">정답률 낮은 순</span>' +
        '</div>' +
        (ov.weakTop.length
          ? '<div class="st-weak-list">' +
              ov.weakTop.map(function (w, idx) {
                const btnAttr = w.kind === 'unit'
                  ? ('data-add-unit="' + esc(w.unitId) + '" data-add-grade="' + w.grade + '"')
                  : ('data-add-calc="' + esc(w.topicId) + '" data-add-grade="' + w.grade + '"');
                return (
                  '<div class="st-weak-row">' +
                    '<span class="st-weak-rank tnum">' + (idx + 1) + '</span>' +
                    '<div class="st-weak-info">' +
                      '<div class="st-weak-title">' + esc(w.label) + '</div>' +
                      '<div class="st-weak-sub tnum">' + esc(w.subLabel) + ' · ' + w.total + '문 중 ✕' + w.wrong + (w.unsure > 0 ? (' · △' + w.unsure) : '') + '</div>' +
                    '</div>' +
                    accBadgeHTML(w.accuracy) +
                    '<button type="button" class="st-mini-add is-weak" ' + btnAttr + '>복습+</button>' +
                  '</div>'
                );
              }).join('') +
            '</div>'
          : '<div class="st-mini-empty">아직 취약으로 분류된 유형이 없어요. 꾸준히 잘 풀고 있습니다!</div>') +
      '</div>';

    const unitBarsHTML =
      '<div class="mb-card st-ov-card">' +
        '<div class="mb-card-head" style="margin-bottom:6px;">' +
          '<h3 class="mb-card-title">📘 ' + child.grade + '학년 단원별 성취도</h3>' +
          '<span class="mb-card-sub">단원 터치 시 난이도 상세</span>' +
        '</div>' +
        (ov.unitBars.length
          ? '<div class="st-ubar-list">' +
              ov.unitBars.map(function (u) {
                const isOpen = st.expandedUnitId === u.unitId;
                const pct = u.accuracy != null ? u.accuracy : 0;
                const lvDetailHTML = !isOpen ? '' : (
                  '<div class="st-ubar-detail">' +
                    [1, 2, 3, 4].map(function (lv) {
                      const c = u.byLevel[lv];
                      const lvNames = { 1: 'Lv.1 기본', 2: 'Lv.2 유형', 3: 'Lv.3 응용', 4: 'Lv.4 심화' };
                      return (
                        '<div class="st-ubar-lv-cell">' +
                          '<span class="st-ubar-lv-lbl">' + lvNames[lv] + '</span>' +
                          '<span class="tnum" style="font-size:11.5px;font-weight:700;">' + (c.total ? (c.total + '문') : '-') + '</span>' +
                          accBadgeHTML(c.accuracy) +
                        '</div>'
                      );
                    }).join('') +
                    '<div class="st-ubar-actions">' +
                      '<button type="button" class="mb-btn-soft mb-btn-sm" data-add-unit="' + esc(u.unitId) + '" data-add-grade="' + u.grade + '">🖨️ 이 단원 학습지 담기</button>' +
                    '</div>' +
                  '</div>'
                );

                return (
                  '<div class="st-ubar-item">' +
                    '<button type="button" class="st-ubar-head" data-ov-unit="' + esc(u.unitId) + '">' +
                      '<div class="st-ubar-top">' +
                        '<span class="st-ubar-name">' + esc((u.semester ? (u.semester + ' ') : '') + u.shortTitle) + '</span>' +
                        '<span class="st-ubar-meta tnum">' + u.total + '문 · ' + accBadgeHTML(u.accuracy) + '</span>' +
                      '</div>' +
                      '<div class="st-ubar-track">' +
                        '<div class="st-ubar-fill is-' + u.status + '" style="width:' + Math.max(4, pct) + '%;"></div>' +
                      '</div>' +
                    '</button>' +
                    lvDetailHTML +
                  '</div>'
                );
              }).join('') +
            '</div>'
          : '<div class="st-mini-empty">선택한 기간의 ' + child.grade + '학년 단원 풀이 기록이 아직 없습니다.</div>') +
      '</div>';

    const trendHTMLBlock = !ov.trendSeries.length ? '' : (
      '<div class="mb-card st-ov-card">' +
        '<div class="mb-card-head" style="margin-bottom:4px;">' +
          '<h3 class="mb-card-title">📈 ' + (ov.trendGranularity === 'day' ? '최근 일별 학습 추이' : '최근 주간 학습 추이') + '</h3>' +
          '<span class="mb-card-sub">막대: 문항 수 · 선: 정답률</span>' +
        '</div>' +
        renderTrendSVG(ov.trendSeries) +
      '</div>'
    );

    return kpiHTML + srcCardHTML + weakHTML + unitBarsHTML + trendHTMLBlock;
  }

  function renderCalcTable(child) {
    const tbl = MathBank.stats.getCalcTypeTable(child.id, {
      range: st.range,
      source: st.source,
      sortBy: st.calcSort
    });
    const sum = tbl.summary;

    const kpiHTML =
      '<div class="st-kpi-grid is-4col">' +
        '<div class="st-kpi-item"><span class="st-kpi-lbl">연산 출제</span><span class="st-kpi-val tnum">' + sum.total + '문</span></div>' +
        '<div class="st-kpi-item"><span class="st-kpi-lbl">정답률</span><span class="st-kpi-val is-brand tnum">' + (sum.accuracy != null ? (sum.accuracy + '%') : '-') + '</span></div>' +
        '<div class="st-kpi-item"><span class="st-kpi-lbl">✕ 틀림</span><span class="st-kpi-val is-err tnum">' + sum.wrong + '문</span></div>' +
        '<div class="st-kpi-item"><span class="st-kpi-lbl">△ 애매</span><span class="st-kpi-val is-warn tnum">' + sum.unsure + '문</span></div>' +
      '</div>';

    if (!tbl.rows.length) {
      return kpiHTML +
        '<div class="mb-card mb-empty-box"><div class="eb-ico">🧮</div>선택한 기간에 기록된 연산 채점 이력이 아직 없어요.<br/>학습지 채점·인앱풀기·수학월드에서 연산 문제를 풀면 자동으로 집계됩니다.</div>';
    }

    const bodyRows = tbl.rows.map(function (r) {
      return (
        '<tr>' +
          '<td><b>' + esc(r.label) + '</b><span class="st-row-sub">' + r.grade + '학년 · ' + esc(r.category) + '</span></td>' +
          '<td>' + r.total + '</td>' +
          '<td>' + r.correct + '</td>' +
          '<td>' + r.unsure + '</td>' +
          '<td>' + r.wrong + '</td>' +
          '<td>' + accBadgeHTML(r.accuracy) + '</td>' +
          '<td>' + trendHTML(r.recentTrend) + '</td>' +
          '<td><button type="button" class="st-mini-add' + (r.weakFlag ? ' is-weak' : '') + '" data-add-calc="' + esc(r.topicId) + '" data-add-grade="' + r.grade + '">' + (r.weakFlag ? '집중+' : '+출제') + '</button></td>' +
        '</tr>'
      );
    }).join('');

    return (
      kpiHTML +
      '<div class="st-table-card">' +
        '<div class="st-table-head">' +
          '<h3 class="mb-card-title">🧮 연산 유형별 성취 표</h3>' +
          '<button type="button" class="mb-chip' + (st.calcSort === 'weak' ? ' is-selected' : '') + '" id="st-toggle-weak-sort">' +
            (st.calcSort === 'weak' ? '✓ 취약순 정렬' : '취약순 보기') +
          '</button>' +
        '</div>' +
        '<div class="st-table-wrap">' +
          '<table class="st-table">' +
            '<thead><tr><th>연산 유형</th><th>출제</th><th>O</th><th>△</th><th>✕</th><th>정답률</th><th>추이</th><th>담기</th></tr></thead>' +
            '<tbody>' + bodyRows + '</tbody>' +
            '<tfoot><tr><td>합계</td><td>' + sum.total + '</td><td>' + sum.correct + '</td><td>' + sum.unsure + '</td><td>' + sum.wrong + '</td><td>' + accBadgeHTML(sum.accuracy) + '</td><td colspan="2">-</td></tr></tfoot>' +
          '</table>' +
        '</div>' +
      '</div>'
    );
  }

  function renderDetailSection(child) {
    const subNav =
      '<div class="mb-seg">' +
        [['unit', '📘 단원별 (Lv.1~4)'], ['calc', '🧮 연산별']].map(function (p) {
          return '<button type="button" class="mb-seg-btn' + (st.detailView === p[0] ? ' is-active' : '') + '" data-st-dview="' + p[0] + '">' + p[1] + '</button>';
        }).join('') +
      '</div>';

    if (st.detailView === 'calc') {
      return subNav + renderCalcTable(child);
    }

    const tbl = MathBank.stats.getUnitMatrixTable(child.id, child.grade, {
      range: st.range,
      source: st.source,
      includeEmptyUnits: st.includeEmptyUnits
    });
    const sum = tbl.summary;
    const diffTbl = (MathBank.stats && typeof MathBank.stats.getDifficultySummaryTable === 'function')
      ? MathBank.stats.getDifficultySummaryTable(child.id, child.grade, { range: st.range, source: st.source })
      : null;
    const misc = diffTbl && diffTbl.misconception ? diffTbl.misconception : null;

    const toggleBtn =
      '<button type="button" class="mb-chip' + (st.includeEmptyUnits ? ' is-selected' : '') + '" id="st-toggle-empty-units">' +
        (st.includeEmptyUnits ? '✓ 미출제 포함' : '미출제 단원 보기') +
      '</button>';

    if (!tbl.rows.length) {
      return subNav +
        '<div class="mb-card">' +
          '<div class="mb-card-head"><h3 class="mb-card-title">📘 단원 × 난이도 표</h3>' + toggleBtn + '</div>' +
          '<div class="mb-empty-box" style="padding:18px 8px;">선택한 기간의 ' + child.grade + '학년 단원 풀이 기록이 아직 없어요.</div>' +
        '</div>';
    }

    const cellHTML = function (c) {
      if (!c || !c.total) return '<span class="st-acc is-none">-</span>';
      const sub = [];
      if (c.wrong > 0) sub.push('<span class="st-mini-tag is-wrong">✕' + c.wrong + '</span>');
      if (c.unsure > 0) sub.push('<span class="st-mini-tag is-unsure">△' + c.unsure + '</span>');
      return '<div class="st-cell-stack"><span class="st-cell-cnt">' + c.total + '문</span>' + accBadgeHTML(c.accuracy) + (sub.length ? '<div class="st-cell-sub-badges">' + sub.join('') + '</div>' : '') + '</div>';
    };

    const rowsHTML = tbl.rows.map(function (r) {
      return (
        '<tr>' +
          '<td><b>' + esc(r.shortTitle) + '</b><span class="st-row-sub">' + esc(r.semester || (r.grade + '학년')) + '</span></td>' +
          '<td>' + cellHTML(r.byLevel[1]) + '</td>' +
          '<td>' + cellHTML(r.byLevel[2]) + '</td>' +
          '<td>' + cellHTML(r.byLevel[3]) + '</td>' +
          '<td>' + cellHTML(r.byLevel[4]) + '</td>' +
          '<td><div class="st-cell-stack"><span class="st-cell-cnt">' + r.total + '문</span>' + accBadgeHTML(r.accuracy) + '</div></td>' +
        '</tr>'
      );
    }).join('');

    const miscRowHTML = (misc && misc.total > 0)
      ? '<tr class="is-misc-row">' +
          '<td>🔍 오개념·함정</td>' +
          '<td colspan="4" style="text-align:right;padding-right:10px;">출제 ' + misc.total + '문 (O ' + misc.correct + ' · △ ' + misc.unsure + ' · ✕ ' + misc.wrong + ')</td>' +
          '<td>' + accBadgeHTML(misc.accuracy) + '</td>' +
        '</tr>'
      : '';

    return (
      subNav +
      '<div class="st-table-card">' +
        '<div class="st-table-head"><h3 class="mb-card-title">📘 단원 × 난이도 교차 표</h3>' + toggleBtn + '</div>' +
        '<div class="st-table-wrap">' +
          '<table class="st-table">' +
            '<thead><tr><th>단원</th><th>Lv.1<br/>기본</th><th>Lv.2<br/>유형</th><th>Lv.3<br/>응용</th><th>Lv.4<br/>심화</th><th>합계</th></tr></thead>' +
            '<tbody>' + rowsHTML + '</tbody>' +
            '<tfoot>' +
              '<tr><td>합계</td><td>' + cellHTML(sum.byLevel[1]) + '</td><td>' + cellHTML(sum.byLevel[2]) + '</td><td>' + cellHTML(sum.byLevel[3]) + '</td><td>' + cellHTML(sum.byLevel[4]) + '</td><td><div class="st-cell-stack"><span class="st-cell-cnt">' + sum.total + '문</span>' + accBadgeHTML(sum.accuracy) + '</div></td></tr>' +
              miscRowHTML +
            '</tfoot>' +
          '</table>' +
        '</div>' +
      '</div>'
    );
  }

  function renderHistorySection(child) {
    const subNav =
      '<div class="mb-seg">' +
        [['rounds', '📋 회차별 기록'], ['period', '📈 기간별 흐름']].map(function (p) {
          return '<button type="button" class="mb-seg-btn' + (st.historyView === p[0] ? ' is-active' : '') + '" data-st-hview="' + p[0] + '">' + p[1] + '</button>';
        }).join('') +
      '</div>';

    if (st.historyView === 'period') {
      const tbl = MathBank.stats.getPeriodTrendTable(child.id, {
        range: st.range,
        source: st.source,
        granularity: st.granularity,
        scope: st.periodScope
      });

      const controlsHTML =
        '<div class="st-filter-row">' +
          '<div class="mb-seg" style="flex:1;">' +
            [['day', '일별'], ['week', '주간'], ['month', '월별']].map(function (p) {
              return '<button type="button" class="mb-seg-btn' + (st.granularity === p[0] ? ' is-active' : '') + '" data-st-gran="' + p[0] + '">' + p[1] + '</button>';
            }).join('') +
          '</div>' +
          '<div class="mb-seg" style="flex:1;">' +
            [['all', '전체'], ['calc', '연산만'], ['unit', '단원만']].map(function (p) {
              return '<button type="button" class="mb-seg-btn' + (st.periodScope === p[0] ? ' is-active' : '') + '" data-st-scope="' + p[0] + '">' + p[1] + '</button>';
            }).join('') +
          '</div>' +
        '</div>';

      if (!tbl.rows.length) {
        return subNav + controlsHTML + '<div class="mb-card mb-empty-box"><div class="eb-ico">📈</div>선택한 기간에 표시할 흐름 데이터가 아직 없습니다.</div>';
      }

      const rowsHTML = tbl.rows.slice().reverse().map(function (r) {
        return (
          '<tr>' +
            '<td><b>' + esc(r.periodLabel) + '</b></td>' +
            '<td>' + r.sessionCount + '회</td>' +
            '<td>' + r.total + '</td>' +
            '<td>' + accBadgeHTML(r.calcAccuracy) + '</td>' +
            '<td>' + accBadgeHTML(r.unitAccuracy) + '</td>' +
            '<td>' + accBadgeHTML(r.overallAccuracy) + '</td>' +
            '<td>' + (r.resolvedWrongCount ? ('<b style="color:var(--ok-ink);">' + r.resolvedWrongCount + '건</b>') : '-') + '</td>' +
          '</tr>'
        );
      }).join('');

      return (
        subNav + controlsHTML +
        '<div class="st-table-card">' +
          '<div class="st-table-head"><h3 class="mb-card-title">📈 기간별 학습 흐름 표</h3><span class="mb-card-sub">최신 기간 상단</span></div>' +
          '<div class="st-table-wrap">' +
            '<table class="st-table">' +
              '<thead><tr><th>기간</th><th>회차</th><th>총 출제</th><th>연산률</th><th>단원률</th><th>전체률</th><th>오답졸업</th></tr></thead>' +
              '<tbody>' + rowsHTML + '</tbody>' +
            '</table>' +
          '</div>' +
        '</div>'
      );
    }

    const tbl = MathBank.stats.getRoundHistoryTable(child.id, {
      range: st.range,
      source: st.source
    });
    if (!tbl.rows.length) {
      return subNav + '<div class="mb-card mb-empty-box"><div class="eb-ico">📋</div>표시할 학습 회차 기록이 없습니다.</div>';
    }
    const rowsHTML = tbl.rows.map(function (r) {
      const clickable = r.source === 'paper_sheet';
      const isWorld = !!(r.isMathWorld || String(r.source || '').indexOf('math_world') === 0);
      const srcTag = r.source === 'paper_sheet'
        ? '<span class="st-mini-tag" style="background:#EFF6FF;color:#1D4ED8;">학습지</span>'
        : (r.source === 'math_bank_inapp'
          ? '<span class="st-mini-tag" style="background:#ECFDF5;color:#047857;">인앱</span>'
          : '<span class="st-mini-tag" style="background:#F5F3FF;color:#6D28D9;">수학월드</span>');
      return (
        '<tr class="' + (clickable ? 'is-clickable' : '') + '"' + (clickable ? (' data-jump-sheet="' + esc(r.id) + '"') : '') + '>' +
          '<td><b>' + esc(r.dateLabel) + (r.roundNo ? (' #' + r.roundNo) : '') + '</b><span class="st-row-sub">' + (isWorld ? (r.grade + '학년') : (esc(r.sourceLabel) + ' · ' + r.grade + '학년')) + '</span></td>' +
          '<td style="text-align:left;max-width:165px;overflow:hidden;text-overflow:ellipsis;"><b>' + esc(r.title) + '</b> ' + srcTag + '</td>' +
          '<td>' + r.total + '</td>' +
          '<td>' + (r.graded ? (r.correct + '/' + r.unsure + '/' + r.wrong) : '-') + '</td>' +
          '<td>' + (r.graded ? accBadgeHTML(r.accuracy) : '<span class="st-acc is-mid">대기</span>') + '</td>' +
          '<td><button type="button" class="mb-btn-danger-soft mb-btn-sm" style="min-height:28px;padding:0 8px;font-size:12px;" data-del-round="' + esc(r.id) + '" data-del-source="' + esc(r.source) + '" data-del-title="' + esc(r.title) + '" aria-label="회차 삭제" title="이 회차 삭제">🗑️</button></td>' +
        '</tr>'
      );
    }).join('');

    return (
      subNav +
      '<div class="st-table-card">' +
        '<div class="st-table-head"><h3 class="mb-card-title">📋 회차별 성취 표</h3><span class="mb-card-sub">학습지 행 터치 시 채점 이동</span></div>' +
        '<div class="st-table-wrap">' +
          '<table class="st-table">' +
            '<thead><tr><th>날짜·회차</th><th>학습 제목</th><th>문항</th><th>O/△/✕</th><th>정답률</th><th>삭제</th></tr></thead>' +
            '<tbody>' + rowsHTML + '</tbody>' +
          '</table>' +
        '</div>' +
      '</div>'
    );
  }

  function renderStatsTab(container, ctx) {
    hydrateStatsState();
    const child = ctx.child;

    const filterHeaderHTML =
      '<div class="mb-seg">' +
        [['overview', '📊 한눈에 요약'], ['detail', '📘 단원·연산'], ['history', '🗓️ 학습 기록']].map(function (p) {
          return '<button type="button" class="mb-seg-btn' + (st.mainTab === p[0] ? ' is-active' : '') + '" data-st-main="' + p[0] + '">' + p[1] + '</button>';
        }).join('') +
      '</div>' +
      '<div class="st-filter-card">' +
        '<div class="st-chip-scroll">' +
          [['all', '전체 출처'], ['paper_sheet', '🖨️ 학습지'], ['math_bank_inapp', '✏️ 인앱'], ['math_world', '🏔️ 수학월드']].map(function (p) {
            return '<button type="button" class="mb-chip' + (st.source === p[0] ? ' is-selected' : '') + '" data-st-src="' + p[0] + '" style="min-height:32px;font-size:12px;">' + p[1] + '</button>';
          }).join('') +
        '</div>' +
        '<div class="st-range-pills">' +
          [['7d', '7일'], ['14d', '14일'], ['30d', '30일'], ['all', '전체']].map(function (p) {
            return '<button type="button" class="st-range-btn' + (st.range === p[0] ? ' is-active' : '') + '" data-st-range="' + p[0] + '">' + p[1] + '</button>';
          }).join('') +
        '</div>' +
      '</div>';

    let contentHTML = '';
    if (st.mainTab === 'overview') contentHTML = renderOverviewSection(child);
    else if (st.mainTab === 'detail') contentHTML = renderDetailSection(child);
    else contentHTML = renderHistorySection(child);

    const exportBarHTML =
      '<div style="display:flex;flex-direction:column;gap:8px;">' +
        '<button type="button" class="mb-btn-soft mb-btn-block" id="st-export-csv">📥 현재 통계 표 CSV로 내보내기 (구글 시트 호환)</button>' +
      '</div>';

    container.innerHTML = filterHeaderHTML + contentHTML + exportBarHTML;

    container.querySelectorAll('[data-st-main]').forEach(function (b) {
      b.addEventListener('click', function () { st.mainTab = b.getAttribute('data-st-main'); persistStatsState(); ctx.rerender(); });
    });
    container.querySelectorAll('[data-st-src]').forEach(function (b) {
      b.addEventListener('click', function () { st.source = b.getAttribute('data-st-src'); persistStatsState(); ctx.rerender(); });
    });
    container.querySelectorAll('[data-st-range]').forEach(function (b) {
      b.addEventListener('click', function () { st.range = b.getAttribute('data-st-range'); persistStatsState(); ctx.rerender(); });
    });
    container.querySelectorAll('[data-st-dview]').forEach(function (b) {
      b.addEventListener('click', function () { st.detailView = b.getAttribute('data-st-dview'); persistStatsState(); ctx.rerender(); });
    });
    container.querySelectorAll('[data-st-hview]').forEach(function (b) {
      b.addEventListener('click', function () { st.historyView = b.getAttribute('data-st-hview'); persistStatsState(); ctx.rerender(); });
    });
    container.querySelectorAll('[data-st-gran]').forEach(function (b) {
      b.addEventListener('click', function () { st.granularity = b.getAttribute('data-st-gran'); persistStatsState(); ctx.rerender(); });
    });
    container.querySelectorAll('[data-st-scope]').forEach(function (b) {
      b.addEventListener('click', function () { st.periodScope = b.getAttribute('data-st-scope'); persistStatsState(); ctx.rerender(); });
    });

    const goWrongBtn = document.getElementById('st-go-wrong');
    if (goWrongBtn) {
      goWrongBtn.addEventListener('click', function () {
        if (MathBank.state && MathBank.state.loadUIState && MathBank.state.saveUIState) {
          const gs = MathBank.state.loadUIState('gradingState', {}) || {};
          gs.subTab = 'notes';
          gs.activeSheetId = null;
          MathBank.state.saveUIState('gradingState', gs);
        }
        ctx.navigateTo('grading');
      });
    }

    const goPendingBtn = document.getElementById('st-go-pending');
    if (goPendingBtn) {
      goPendingBtn.addEventListener('click', function () {
        if (MathBank.state && MathBank.state.loadUIState && MathBank.state.saveUIState) {
          const gs = MathBank.state.loadUIState('gradingState', {}) || {};
          gs.subTab = 'sheets';
          gs.sheetFilter = 'pending';
          gs.activeSheetId = null;
          MathBank.state.saveUIState('gradingState', gs);
        }
        ctx.navigateTo('grading');
      });
    }

    container.querySelectorAll('[data-ov-unit]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const uid = btn.getAttribute('data-ov-unit');
        st.expandedUnitId = st.expandedUnitId === uid ? '' : uid;
        persistStatsState();
        ctx.rerender();
      });
    });

    const weakSortBtn = document.getElementById('st-toggle-weak-sort');
    if (weakSortBtn) {
      weakSortBtn.addEventListener('click', function () {
        st.calcSort = st.calcSort === 'weak' ? 'default' : 'weak';
        persistStatsState();
        ctx.rerender();
      });
    }

    const emptyUnitsBtn = document.getElementById('st-toggle-empty-units');
    if (emptyUnitsBtn) {
      emptyUnitsBtn.addEventListener('click', function () {
        st.includeEmptyUnits = !st.includeEmptyUnits;
        persistStatsState();
        ctx.rerender();
      });
    }

    container.querySelectorAll('[data-add-calc]').forEach(function (b) {
      b.addEventListener('click', function () {
        const tid = b.getAttribute('data-add-calc');
        const g = Number(b.getAttribute('data-add-grade') || child.grade);
        if (UI.tabBuilder && UI.tabBuilder.addWeakCalcTopic) {
          UI.tabBuilder.addWeakCalcTopic(g, tid);
        }
        if (UI.showToast) UI.showToast('취약 연산 유형을 출제 장바구니에 담았습니다!');
        ctx.navigateTo('builder');
      });
    });

    container.querySelectorAll('[data-add-unit]').forEach(function (b) {
      b.addEventListener('click', function () {
        const uid = b.getAttribute('data-add-unit');
        const g = Number(b.getAttribute('data-add-grade') || child.grade);
        if (UI.tabBuilder && UI.tabBuilder.addWeakUnitForBuilder) {
          UI.tabBuilder.addWeakUnitForBuilder(g, uid);
        }
        if (UI.showToast) UI.showToast('취약 단원을 출제 장바구니에 담았습니다!');
        ctx.navigateTo('builder');
      });
    });

    container.querySelectorAll('[data-del-round]').forEach(function (btn) {
      btn.addEventListener('click', function (e) {
        e.stopPropagation();
        e.preventDefault();
        const rid = btn.getAttribute('data-del-round');
        const src = btn.getAttribute('data-del-source') || '';
        const title = btn.getAttribute('data-del-title') || '학습 회차';
        const msg = '「' + title + '」 기록을 삭제할까요?\n삭제하면 해당 회차의 통계와 오답 기록도 함께 반영됩니다.';
        if (typeof global.confirm === 'function' && !global.confirm(msg)) return;
        if (MathBank.state && typeof MathBank.state.deleteSolveRecord === 'function') {
          const ok = MathBank.state.deleteSolveRecord(child.id, rid, src);
          if (ok) {
            if (UI.showToast) UI.showToast('회차 기록을 삭제했습니다.');
            ctx.rerender();
          }
        }
      });
    });

    container.querySelectorAll('[data-jump-sheet]').forEach(function (tr) {
      tr.addEventListener('click', function (e) {
        if (e && e.target && e.target.closest && e.target.closest('[data-del-round]')) return;
        ctx.navigateTo('grading', { openSheetId: tr.getAttribute('data-jump-sheet') });
      });
    });

    const csvBtn = document.getElementById('st-export-csv');
    if (csvBtn) {
      csvBtn.addEventListener('click', function () {
        const tType = st.mainTab === 'detail'
          ? (st.detailView === 'calc' ? 'calc' : 'unit')
          : (st.mainTab === 'history' ? (st.historyView === 'period' ? 'period' : 'rounds') : 'unit');
        MathBank.backup.exportStatsCSV(child.id, tType, {
          range: st.range,
          source: st.source,
          grade: child.grade,
          granularity: st.granularity,
          scope: st.periodScope
        }).then(function () {
          if (UI.showToast) UI.showToast('통계 CSV 파일을 생성했습니다.');
        });
      });
    }
  }

  UI.tabStats = { render: renderStatsTab };
})(window);
