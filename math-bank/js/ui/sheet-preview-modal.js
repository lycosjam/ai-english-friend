/* =========================================================
   js/ui/sheet-preview-modal.js · 실제 출력 1:1 A4 미리보기 · 선택형 문항 편집 · 뒤로가기 지원
   - [개선] 인쇄 전 제목 바로 수정 지원 & 저장된 학습지 읽기 전용 미리보기(readOnly) 모드 지원
   - [개선] 연산 드릴 열 수(drillCols: 'auto' | '2' | '3') 전달 지원
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  const UI = (MathBank.ui = MathBank.ui || {});

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function applyPrintMarginOffset(marginDeltaMm) {
    const delta = Math.max(-3, Math.min(5, Number(marginDeltaMm) || 0));
    let styleEl = document.getElementById('mb-print-margin-style');
    if (!styleEl) {
      styleEl = document.createElement('style');
      styleEl.id = 'mb-print-margin-style';
      document.head.appendChild(styleEl);
    }
    const padT = Math.max(7, 12 + delta);
    const padH = Math.max(8, 13 + delta);
    const padB = Math.max(7, 11 + delta);
    styleEl.textContent =
      '.a4-sheet { padding: ' + padT + 'mm ' + padH + 'mm ' + padB + 'mm ' + padH + 'mm; }\n' +
      '@media print { @page { size: A4 portrait; margin: 0; } .a4-sheet { padding: ' + padT + 'mm ' + padH + 'mm ' + padB + 'mm ' + padH + 'mm !important; } }';
  }

  function scalePreviewSheets(streamEl, zoomMode) {
    if (!streamEl) return;
    streamEl.classList.toggle('is-fit', zoomMode === 'fit');
    streamEl.classList.toggle('is-actual', zoomMode === 'actual');

    const sheets = Array.from(streamEl.querySelectorAll('.a4-sheet'));
    if (!sheets.length) return;

    const availW = Math.max(260, streamEl.clientWidth - 20);
    sheets.forEach(function (sheet) {
      let slot = sheet.parentElement;
      if (!slot || !slot.classList.contains('pv-a4-slot')) {
        slot = document.createElement('div');
        slot.className = 'pv-a4-slot';
        sheet.parentNode.insertBefore(slot, sheet);
        slot.appendChild(sheet);
      }
      sheet.style.transform = 'none';
      const rawW = sheet.offsetWidth || 794;
      const rawH = sheet.offsetHeight || 1123;
      if (zoomMode === 'fit') {
        const scale = Math.min(1, availW / rawW);
        slot.style.width = Math.floor(rawW * scale) + 'px';
        slot.style.height = Math.floor(rawH * scale) + 'px';
        sheet.style.transform = 'scale(' + scale.toFixed(4) + ')';
      } else {
        slot.style.width = Math.ceil(rawW) + 'px';
        slot.style.height = Math.ceil(rawH) + 'px';
        sheet.style.transform = 'none';
      }
    });
  }

  function printRoundsNow(rounds, childProfile, prefs, opts) {
    opts = opts || {};
    const device = MathBank.state ? MathBank.state.getDevice() : { printMarginMm: 0 };
    applyPrintMarginOffset(device.printMarginMm || 0);

    let savedSheet = null;
    if (opts.saveToHistory !== false && MathBank.state && MathBank.state.savePrintedSheet) {
      const first = Array.isArray(rounds) ? rounds[0] : rounds;
      savedSheet = MathBank.state.savePrintedSheet({
        childId: childProfile && childProfile.id ? childProfile.id : MathBank.state.getActiveChildId(),
        grade: (first && first.grade) || (childProfile && childProfile.grade) || 1,
        title: (first && first.title) || '맞춤 일일학습지',
        seed: (first && first.seed) || '',
        rounds: Array.isArray(rounds) ? rounds : [rounds]
      });
    }

    const printProfile = {
      name: (childProfile && childProfile.name) || '학생',
      school: '초등 ' + ((childProfile && childProfile.grade) || 1) + '학년',
      grade: (childProfile && childProfile.grade) || 1
    };

    MathBank.pdfSheet.triggerPrint(rounds, printProfile, Object.assign({
      includeConcept: false,
      includeAnswers: true,
      showCalcStepBoxes: false,
      drillVertGuide: true,
      drillShowExample: true,
      drillProcessAnswer: true,
      drillCols: 'auto',
      explainMode: 'hard',
      showLevelBadge: true,
      showUnitBadge: true,
      enableSlotTools: false
    }, prefs || {}, { enableSlotTools: false }));

    return savedSheet;
  }

  function openPreviewModal(opts) {
    opts = opts || {};
    const root = document.getElementById('modal-root');
    if (!root) return;

    const device = MathBank.state ? MathBank.state.getDevice() : { printMarginMm: 0 };
    applyPrintMarginOffset(device.printMarginMm || 0);

    let rounds = JSON.parse(JSON.stringify(Array.isArray(opts.rounds) ? opts.rounds : [opts.rounds]));
    const child = opts.child || (MathBank.state ? MathBank.state.getActiveChild() : { id: 'p1', name: '아이 1', grade: 1 });
    const readOnly = !!opts.readOnly;
    const saveOnPrint = opts.saveOnPrint !== undefined ? !!opts.saveOnPrint : !readOnly;
    const basePrefs = Object.assign({
      includeConcept: false,
      includeAnswers: true,
      showCalcStepBoxes: false,
      drillVertGuide: true,
      drillShowExample: true,
      drillProcessAnswer: true,
      drillCols: 'auto',
      explainMode: 'hard',
      showLevelBadge: true,
      showUnitBadge: true
    }, opts.prefs || {});
    let zoomMode = 'fit';
    let editMode = false;
    let closed = false;

    function close(fromPopState) {
      if (closed) return;
      closed = true;
      global.removeEventListener('resize', onResize);
      root.innerHTML = '';
      if (UI.history && UI.history.unregisterModal) {
        UI.history.unregisterModal('preview', !!fromPopState);
      }
      if (opts.onClose) opts.onClose();
    }

    if (UI.history && UI.history.registerModal) {
      UI.history.registerModal('preview', close);
    }

    function onResize() {
      scalePreviewSheets(document.getElementById('pv-stream'), zoomMode);
    }

    function collectUsedFps() {
      const m = {};
      rounds.forEach(function (r) {
        (r.questions || []).forEach(function (q) { if (q && q.fp) m[q.fp] = true; });
      });
      return m;
    }

    function handleSlotAction(act, slotIdx) {
      const r0 = rounds[0];
      if (!r0 || !Array.isArray(r0.questions)) return;
      const qs = r0.questions;
      if (slotIdx < 0 || slotIdx >= qs.length) return;
      const curQ = qs[slotIdx];

      if (act === 'lock') {
        curQ._slotLocked = !curQ._slotLocked;
      } else if (act === 'up' && slotIdx > 0) {
        const tmp = qs[slotIdx - 1];
        qs[slotIdx - 1] = curQ;
        qs[slotIdx] = tmp;
      } else if (act === 'down' && slotIdx < qs.length - 1) {
        const tmp = qs[slotIdx + 1];
        qs[slotIdx + 1] = curQ;
        qs[slotIdx] = tmp;
      } else if (act === 'del' && qs.length > 1) {
        qs.splice(slotIdx, 1);
      } else if (act === 'num' || act === 'type') {
        const nextQ = MathBank.engine.rerollSingleQuestion(curQ, act === 'num' ? 'numbers' : 'type', {
          usedFps: collectUsedFps(),
          unitIds: r0.unitIds || []
        });
        if (nextQ) {
          nextQ.kind = curQ.kind;
          nextQ.isPureDrill = curQ.isPureDrill;
          nextQ.isPrincipleDrill = curQ.isPrincipleDrill;
          nextQ._reviewTag = curQ._reviewTag;
          qs[slotIdx] = nextQ;
        }
      }

      qs.forEach(function (q, i) {
        q.num = i + 1;
        q._slotIdx = i;
      });
      render();
    }

    function render() {
      const first = rounds[0] || { title: '학습지', questions: [] };
      first.questions.forEach(function (q, i) { q._slotIdx = i; });
      const printProfile = {
        name: child.name || '학생',
        school: '초등 ' + (child.grade || 1) + '학년',
        grade: child.grade || 1
      };
      const renderPrefs = Object.assign({}, basePrefs, { enableSlotTools: !readOnly && editMode });
      const htmlSheets = MathBank.pdfSheet.renderBatchHTML(rounds, printProfile, renderPrefs);
      const sheetCount = (htmlSheets.match(/class="a4-sheet /g) || []).length;

      const footerHTML = readOnly
        ? '<div class="pv-footer-bar" style="grid-template-columns:1fr 1.4fr;">' +
            '<button type="button" class="mb-btn-surface" id="pv-close-foot">닫기</button>' +
            '<button type="button" class="mb-btn-primary" id="pv-print-now">🖨️ 이 학습지 재인쇄</button>' +
          '</div>'
        : '<div class="pv-footer-bar">' +
            '<button type="button" class="mb-btn-soft" id="pv-reroll-all"' + (typeof opts.onRegenerate === 'function' ? '' : ' disabled') + '>🎲 전체 새로 섞기</button>' +
            '<button type="button" class="mb-btn-primary" id="pv-print-now">🖨️ PDF 저장 · 인쇄</button>' +
          '</div>';

      root.innerHTML =
        '<div class="mb-modal-backdrop" id="pv-backdrop">' +
          '<div class="pv-modal-full" role="dialog" aria-modal="true" aria-label="A4 미리보기">' +
            '<div class="pv-toolbar">' +
              '<div class="pv-title-col">' +
                '<div class="pv-title-row">' +
                  '<div class="pv-title-txt">' + esc(first.title) + '</div>' +
                  (!readOnly ? '<button type="button" class="mb-btn-surface mb-btn-sm pv-rename-btn" id="pv-rename-title" title="학습지 제목 변경">✏️</button>' : '') +
                '</div>' +
                '<div class="tnum pv-sub-meta">' +
                  first.questions.length + '문항·' + sheetCount + '쪽' +
                  '<span class="pv-sub-detail"> · ' + (readOnly ? '저장된 학습지 확인' : (editMode ? '개별 문항 편집 중' : '실제 출력 모습')) + '</span>' +
                '</div>' +
              '</div>' +
              '<div class="pv-ctrl-col">' +
                '<div class="mb-seg">' +
                  '<button type="button" class="mb-seg-btn' + (zoomMode === 'fit' ? ' is-active' : '') + '" data-pv-zoom="fit">한눈에</button>' +
                  '<button type="button" class="mb-seg-btn' + (zoomMode === 'actual' ? ' is-active' : '') + '" data-pv-zoom="actual">100%</button>' +
                '</div>' +
                (!readOnly ? '<button type="button" class="mb-chip pv-edit-btn' + (editMode ? ' is-selected' : '') + '" id="pv-toggle-edit">' + (editMode ? '✓ 편집' : '✏️ 편집') + '</button>' : '') +
                '<button type="button" class="mb-icon-btn pv-close-btn" id="pv-close" aria-label="닫기">✕</button>' +
              '</div>' +
            '</div>' +
            '<div class="pv-stream ' + (zoomMode === 'fit' ? 'is-fit' : 'is-actual') + '" id="pv-stream">' + htmlSheets + '</div>' +
            footerHTML +
          '</div>' +
        '</div>';

      const streamEl = document.getElementById('pv-stream');
      setTimeout(function () { scalePreviewSheets(streamEl, zoomMode); }, 20);

      document.getElementById('pv-close').addEventListener('click', function () { close(false); });
      const footClose = document.getElementById('pv-close-foot');
      if (footClose) footClose.addEventListener('click', function () { close(false); });

      document.getElementById('pv-backdrop').addEventListener('click', function (e) {
        if (e.target.id === 'pv-backdrop') close(false);
      });

      const renameBtn = document.getElementById('pv-rename-title');
      if (renameBtn) {
        renameBtn.addEventListener('click', function () {
          const next = global.prompt ? global.prompt('학습지 제목을 입력하세요:', first.title || '') : '';
          if (next && next.trim()) {
            rounds.forEach(function (r) { r.title = next.trim(); });
            render();
          }
        });
      }

      const editBtn = document.getElementById('pv-toggle-edit');
      if (editBtn) {
        editBtn.addEventListener('click', function () {
          editMode = !editMode;
          render();
        });
      }

      root.querySelectorAll('[data-pv-zoom]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          zoomMode = btn.getAttribute('data-pv-zoom') || 'fit';
          render();
        });
      });

      root.querySelectorAll('[data-slot-act]').forEach(function (btn) {
        btn.addEventListener('click', function (e) {
          e.stopPropagation();
          handleSlotAction(btn.getAttribute('data-slot-act'), Number(btn.getAttribute('data-slot-idx')));
        });
      });

      const rerollBtn = document.getElementById('pv-reroll-all');
      if (rerollBtn) {
        rerollBtn.addEventListener('click', function () {
          if (typeof opts.onRegenerate === 'function') {
            const fresh = opts.onRegenerate();
            if (fresh && fresh.length) {
              rounds = JSON.parse(JSON.stringify(fresh));
              render();
            }
          }
        });
      }

      document.getElementById('pv-print-now').addEventListener('click', function () {
        const saved = printRoundsNow(rounds, child, basePrefs, { saveToHistory: saveOnPrint });
        if (UI.showToast) {
          UI.showToast(saveOnPrint
            ? '인쇄 회차가 저장되었습니다. 채점 탭에서 바로 채점할 수 있어요.'
            : '저장된 학습지 재인쇄 창을 열었습니다.');
        }
        if (typeof opts.onPrinted === 'function') opts.onPrinted(saved);
      });
    }

    global.addEventListener('resize', onResize);
    render();
  }

  UI.previewModal = {
    open: openPreviewModal,
    printNow: printRoundsNow,
    applyPrintMarginOffset: applyPrintMarginOffset,
    scaleSheets: scalePreviewSheets
  };
})(window);
