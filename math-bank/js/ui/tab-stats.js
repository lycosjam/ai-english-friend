/* =========================================================
   js/ui/tab-stats.js · 3탭: 연산 유형별 / 단원·회차·난이도별 / 기간별 통계 표 UI
   - 모바일 첫 열 고정 가로 스크롤 표 + 출처 필터(전체/학습지/수학월드) + CSV 내보내기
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
    mainTab: 'calc',       // 'calc' | 'unit' | 'period'
    unitView: 'matrix',    // 'matrix' | 'rounds' | 'difficulty'
    source: 'all',         // 'all' | 'paper_sheet' | 'math_world'
    range: '30d',          // '7d' | '14d' | '30d' | 'all'
    calcSort: 'default',   // 'default' | 'weak'
    includeEmptyUnits: false,
    granularity: 'week',   // 'day' | 'week' | 'month'
    periodScope: 'all'     // 'all' | 'calc' | 'unit'
  };
  let hydrated = false;

  function hydrateStatsState() {
    if (hydrated) return;
    hydrated = true;
    if (MathBank.state && MathBank.state.loadUIState) {
      const saved = MathBank.state.loadUIState('statsState', null);
      if (saved && typeof saved === 'object') Object.assign(st, saved);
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

  function renderCalcSection(child) {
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
        '<div class="mb-card mb-empty-box"><div class="eb-ico">🧮</div>선택한 기간에 기록된 연산 채점 이력이 아직 없어요.<br/>학습지 채점 또는 수학월드에서 문제를 풀면 유형별 표가 자동으로 채워집니다.</div>';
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

  function renderUnitSection(child) {
    const subNav =
      '<div class="mb-seg">' +
        [['matrix', '단원×난이도'], ['rounds', '회차별'], ['difficulty', '난이도별']].map(function (p) {
          return '<button type="button" class="mb-seg-btn' + (st.unitView === p[0] ? ' is-active' : '') + '" data-st-uview="' + p[0] + '">' + p[1] + '</button>';
        }).join('') +
      '</div>';

    if (st.unitView === 'matrix') {
      const tbl = MathBank.stats.getUnitMatrixTable(child.id, child.grade, {
        range: st.range,
        source: st.source,
        includeEmptyUnits: st.includeEmptyUnits
      });
      const sum = tbl.summary;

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

      return (
        subNav +
        '<div class="st-table-card">' +
          '<div class="st-table-head"><h3 class="mb-card-title">📘 단원 × 난이도 교차 표</h3>' + toggleBtn + '</div>' +
          '<div class="st-table-wrap">' +
            '<table class="st-table">' +
              '<thead><tr><th>단원</th><th>Lv.1<br/>기본</th><th>Lv.2<br/>유형</th><th>Lv.3<br/>응용</th><th>Lv.4<br/>심화</th><th>합계</th></tr></thead>' +
              '<tbody>' + rowsHTML + '</tbody>' +
              '<tfoot><tr><td>합계</td><td>' + cellHTML(sum.byLevel[1]) + '</td><td>' + cellHTML(sum.byLevel[2]) + '</td><td>' + cellHTML(sum.byLevel[3]) + '</td><td>' + cellHTML(sum.byLevel[4]) + '</td><td><div class="st-cell-stack"><span class="st-cell-cnt">' + sum.total + '문</span>' + accBadgeHTML(sum.accuracy) + '</div></td></tr></tfoot>' +
            '</table>' +
          '</div>' +
        '</div>'
      );
    }

    if (st.unitView === 'rounds') {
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
        const worldBadge = isWorld
          ? ' <span class="st-mini-tag" style="background:#EFF6FF;color:#1D4ED8;">수학월드</span>'
          : '';
        return (
          '<tr class="' + (clickable ? 'is-clickable' : '') + '"' + (clickable ? (' data-jump-sheet="' + esc(r.id) + '"') : '') + '>' +
            '<td><b>' + esc(r.dateLabel) + (r.roundNo ? (' #' + r.roundNo) : '') + '</b><span class="st-row-sub">' + (isWorld ? (r.grade + '학년') : (esc(r.sourceLabel) + ' · ' + r.grade + '학년')) + '</span></td>' +
            '<td style="text-align:left;max-width:155px;overflow:hidden;text-overflow:ellipsis;"><b>' + esc(r.title) + '</b>' + worldBadge + '</td>' +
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

    // difficulty
    const tbl = MathBank.stats.getDifficultySummaryTable(child.id, child.grade, {
      range: st.range,
      source: st.source
    });
    const m = tbl.misconception;
    const rowsHTML = tbl.rows.map(function (r) {
      return (
        '<tr>' +
          '<td><b>' + esc(r.label) + '</b></td>' +
          '<td>' + r.total + '</td>' +
          '<td>' + r.correct + '</td>' +
          '<td>' + r.unsure + '</td>' +
          '<td>' + r.wrong + '</td>' +
          '<td>' + accBadgeHTML(r.accuracy) + '</td>' +
        '</tr>'
      );
    }).join('');

    return (
      subNav +
      '<div class="st-table-card">' +
        '<div class="st-table-head"><h3 class="mb-card-title">🎯 난이도별 성취 표</h3><span class="mb-card-sub">' + child.grade + '학년 단원 문항</span></div>' +
        '<div class="st-table-wrap">' +
          '<table class="st-table">' +
            '<thead><tr><th>난이도</th><th>출제</th><th>O</th><th>△</th><th>✕</th><th>정답률</th></tr></thead>' +
            '<tbody>' + rowsHTML + '</tbody>' +
            '<tfoot><tr><td>🔍 오개념·함정 문항</td><td>' + m.total + '</td><td>' + m.correct + '</td><td>' + m.unsure + '</td><td>' + m.wrong + '</td><td>' + accBadgeHTML(m.accuracy) + '</td></tr></tfoot>' +
          '</table>' +
        '</div>' +
      '</div>'
    );
  }

  function renderPeriodSection(child) {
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
      return controlsHTML + '<div class="mb-card mb-empty-box"><div class="eb-ico">📈</div>선택한 기간에 표시할 흐름 데이터가 아직 없습니다.</div>';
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
      controlsHTML +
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

  function renderStatsTab(container, ctx) {
    hydrateStatsState();
    const child = ctx.child;

    const filterHeaderHTML =
      '<div class="mb-seg">' +
        [['calc', '🧮 연산 유형'], ['unit', '📘 단원·회차·난이도'], ['period', '📈 기간 흐름']].map(function (p) {
          return '<button type="button" class="mb-seg-btn' + (st.mainTab === p[0] ? ' is-active' : '') + '" data-st-main="' + p[0] + '">' + p[1] + '</button>';
        }).join('') +
      '</div>' +
      '<div class="st-filter-row">' +
        '<div class="st-chip-scroll">' +
          [['all', '전체 출처'], ['paper_sheet', '학습지'], ['math_bank_inapp', '인앱풀기'], ['math_world', '수학월드']].map(function (p) {
            return '<button type="button" class="mb-chip' + (st.source === p[0] ? ' is-selected' : '') + '" data-st-src="' + p[0] + '">' + p[1] + '</button>';
          }).join('') +
        '</div>' +
        '<div class="st-chip-scroll">' +
          [['7d', '7일'], ['14d', '14일'], ['30d', '30일'], ['all', '전체']].map(function (p) {
            return '<button type="button" class="mb-chip' + (st.range === p[0] ? ' is-selected' : '') + '" data-st-range="' + p[0] + '">' + p[1] + '</button>';
          }).join('') +
        '</div>' +
      '</div>';

    let contentHTML = '';
    if (st.mainTab === 'calc') contentHTML = renderCalcSection(child);
    else if (st.mainTab === 'unit') contentHTML = renderUnitSection(child);
    else contentHTML = renderPeriodSection(child);

    const exportBarHTML =
      '<div style="display:flex;flex-direction:column;gap:8px;">' +
        '<button type="button" class="mb-btn-soft mb-btn-block" id="st-export-csv">📥 현재 통계 표 CSV로 내보내기 (구글 시트 호환)</button>' +
        '<button type="button" class="mb-btn-danger-soft mb-btn-block" id="st-reset-child">🗑️ ' + esc(child.name) + ' 통계 · 학습지 · 오답 초기화</button>' +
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
    container.querySelectorAll('[data-st-uview]').forEach(function (b) {
      b.addEventListener('click', function () { st.unitView = b.getAttribute('data-st-uview'); persistStatsState(); ctx.rerender(); });
    });
    container.querySelectorAll('[data-st-gran]').forEach(function (b) {
      b.addEventListener('click', function () { st.granularity = b.getAttribute('data-st-gran'); persistStatsState(); ctx.rerender(); });
    });
    container.querySelectorAll('[data-st-scope]').forEach(function (b) {
      b.addEventListener('click', function () { st.periodScope = b.getAttribute('data-st-scope'); persistStatsState(); ctx.rerender(); });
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
        if (UI.showToast) UI.showToast('출제 장바구니에 담았습니다. 바로 확인해 보세요!');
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
        const tType = st.mainTab === 'calc'
          ? 'calc'
          : (st.mainTab === 'period' ? 'period' : (st.unitView === 'rounds' ? 'rounds' : 'unit'));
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

    const resetBtn = container.querySelector('#st-reset-child');
    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        if (!global.confirm('[' + child.name + ']의 저장된 학습지, 오답노트, 통계 기록을 모두 초기화할까요?\n(테스트용 초기화이며 되돌릴 수 없습니다.)')) return;
        if (MathBank.state && typeof MathBank.state.resetChildData === 'function') {
          MathBank.state.resetChildData(child.id);
          if (UI.showToast) UI.showToast(child.name + '의 통계와 기록을 초기화했습니다.');
          ctx.rerender();
        }
      });
    }
  }

  UI.tabStats = { render: renderStatsTab };
})(window);
