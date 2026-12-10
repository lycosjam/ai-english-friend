/* =========================================================
   js/data/drive-backup.js · 가족별 Google Drive JSON 백업/복원 & 통계 CSV 내보내기
   - 안드로이드 스마트폰에서는 Web Share API로 구글 드라이브 앱에 직접 공유 지원
   - CSV는 UTF-8 BOM(\uFEFF)을 포함해 구글 시트/엑셀에서 한글 깨짐 방지
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});

  function todayTag() {
    const d = new Date();
    return String(d.getFullYear()) +
      String(d.getMonth() + 1).padStart(2, '0') +
      String(d.getDate()).padStart(2, '0');
  }

  function csvCell(val) {
    const s = val == null ? '' : String(val);
    if (/[",\r\n]/.test(s)) return '"' + s.replace(/"/g, '""') + '"';
    return s;
  }

  function toCSV(headers, rows) {
    const lines = [headers.map(csvCell).join(',')];
    (rows || []).forEach(function (r) {
      lines.push(r.map(csvCell).join(','));
    });
    return '\uFEFF' + lines.join('\r\n');
  }

  function deliverFile(filename, content, mimeType) {
    if (typeof document === 'undefined' || typeof Blob === 'undefined') {
      return Promise.resolve({ ok: true, filename: filename, content: content, mode: 'memory' });
    }
    const blob = new Blob([content], { type: mimeType });

    // 안드로이드 등 모바일에서 Web Share File 지원 시 Google Drive로 바로 공유 가능
    try {
      if (global.navigator && typeof global.navigator.share === 'function' && typeof File === 'function') {
        const file = new File([blob], filename, { type: mimeType });
        if (typeof global.navigator.canShare === 'function' && global.navigator.canShare({ files: [file] })) {
          return global.navigator.share({ files: [file], title: filename })
            .then(function () { return { ok: true, filename: filename, mode: 'share' }; })
            .catch(function () { return triggerDownload(filename, blob); });
        }
      }
    } catch (_) {}

    return Promise.resolve(triggerDownload(filename, blob));
  }

  function triggerDownload(filename, blob) {
    const url = global.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(function () {
      a.remove();
      global.URL.revokeObjectURL(url);
    }, 300);
    return { ok: true, filename: filename, mode: 'download' };
  }

  function buildBackupPayload() {
    const snap = MathBank.state.exportRawSnapshot();
    return {
      app: 'math-bank-hub',
      schemaVersion: 2,
      exportedAt: new Date().toISOString(),
      familyId: MathBank.state.getFamilyId(),
      data: snap
    };
  }

  function exportFamilyJSON() {
    const payload = buildBackupPayload();
    const safeName = String(payload.data.familyName || 'family').replace(/[^a-zA-Z0-9가-힣_-]/g, '_');
    const filename = 'mathbank_backup_' + safeName + '_' + todayTag() + '.json';
    return deliverFile(filename, JSON.stringify(payload, null, 2), 'application/json;charset=utf-8');
  }

  function importFamilyJSON(rawTextOrObj, opts) {
    opts = opts || {};
    let parsed = rawTextOrObj;
    if (typeof rawTextOrObj === 'string') {
      parsed = JSON.parse(rawTextOrObj);
    }
    if (!parsed || parsed.app !== 'math-bank-hub' || !parsed.data) {
      throw new Error('올바른 문제은행 백업 JSON 파일이 아닙니다.');
    }
    if (opts.mode === 'replace') {
      MathBank.state.replaceFullSnapshot(parsed.data);
    } else {
      MathBank.state.applyRemoteSnapshot(parsed.data);
    }
    if (MathBank.cloud && typeof MathBank.cloud.syncAll === 'function' && MathBank.cloud.getUid && MathBank.cloud.getUid()) {
      MathBank.cloud.syncAll().catch(function () {});
    }
    return {
      ok: true,
      mode: opts.mode === 'replace' ? 'replace' : 'merge',
      sheetsCount: (parsed.data.sheets || []).length,
      wrongNotesCount: (parsed.data.wrongNotes || []).length
    };
  }

  function buildStatsCSVString(childId, tableType, opts) {
    opts = opts || {};
    const child = (MathBank.state.getChildren(true) || []).find(function (c) { return c.id === childId; }) || { name: childId, grade: 1 };

    if (tableType === 'calc') {
      const tbl = MathBank.stats.getCalcTypeTable(childId, opts);
      return toCSV(
        ['학년', '분류', '연산 유형', '출제 수', '정답(O)', '애매(△)', '오답(✕)', '정답률(%)', '추이'],
        tbl.rows.map(function (r) {
          return [r.grade + '학년', r.category, r.label, r.total, r.correct, r.unsure, r.wrong, r.accuracy != null ? r.accuracy : '-', r.recentTrend];
        })
      );
    }

    if (tableType === 'unit') {
      const tbl = MathBank.stats.getUnitMatrixTable(childId, opts.grade != null ? opts.grade : child.grade, opts);
      return toCSV(
        ['학기', '단원', 'Lv1(출제/정답률)', 'Lv2(출제/정답률)', 'Lv3(출제/정답률)', 'Lv4(출제/정답률)', '합계 출제', '전체 정답률(%)'],
        tbl.rows.map(function (r) {
          function fmt(c) { return c.total ? (c.total + '문(' + c.accuracy + '%)') : '-'; }
          return [r.semester, r.shortTitle, fmt(r.byLevel[1]), fmt(r.byLevel[2]), fmt(r.byLevel[3]), fmt(r.byLevel[4]), r.total, r.accuracy != null ? r.accuracy : '-'];
        })
      );
    }

    if (tableType === 'rounds') {
      const tbl = MathBank.stats.getRoundHistoryTable(childId, opts);
      return toCSV(
        ['날짜', '출처', '학년', '제목', '출제 수', '정답(O)', '애매(△)', '오답(✕)', '정답률(%)'],
        tbl.rows.map(function (r) {
          return [r.dateLabel, r.sourceLabel, r.grade + '학년', r.title, r.total, r.correct, r.unsure, r.wrong, r.accuracy != null ? r.accuracy : '미채점'];
        })
      );
    }

    const tbl = MathBank.stats.getPeriodTrendTable(childId, opts);
    return toCSV(
      ['기간', '학습 회차', '총 출제 수', '연산 정답률(%)', '단원 정답률(%)', '전체 정답률(%)', '오답 졸업 수'],
      tbl.rows.map(function (r) {
        return [
          r.periodLabel,
          r.sessionCount,
          r.total,
          r.calcAccuracy != null ? r.calcAccuracy : '-',
          r.unitAccuracy != null ? r.unitAccuracy : '-',
          r.overallAccuracy != null ? r.overallAccuracy : '-',
          r.resolvedWrongCount
        ];
      })
    );
  }

  function exportStatsCSV(childId, tableType, opts) {
    const csv = buildStatsCSVString(childId, tableType || 'period', opts);
    const filename = 'mathbank_stats_' + (tableType || 'period') + '_' + (childId || 'p1') + '_' + todayTag() + '.csv';
    return deliverFile(filename, csv, 'text/csv;charset=utf-8');
  }

  MathBank.backup = {
    buildBackupPayload: buildBackupPayload,
    exportFamilyJSON: exportFamilyJSON,
    importFamilyJSON: importFamilyJSON,
    buildStatsCSVString: buildStatsCSVString,
    exportStatsCSV: exportStatsCSV
  };
})(window);
