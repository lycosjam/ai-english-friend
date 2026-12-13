/* =========================================================
   js/ui/tab-grading.js · 2탭: 인쇄 회차 채점(스크롤 고정) · 재인쇄 · 학습지 삭제 · 오답노트
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  const UI = (MathBank.ui = MathBank.ui || {});

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function formatMDHM(iso) {
    if (!iso) return '-';
    const d = new Date(iso);
    if (isNaN(d.getTime())) return '-';
    return String(d.getMonth() + 1).padStart(2, '0') + '.' +
      String(d.getDate()).padStart(2, '0') + ' ' +
      String(d.getHours()).padStart(2, '0') + ':' +
      String(d.getMinutes()).padStart(2, '0');
  }

  function stripHtml(s) {
    return String(s || '').replace(/<br\s*\/?>|<\/(?:p|div|li)>/gi, ' ').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
  }

  let localState = null;

  function ensureLocalState() {
    if (!localState) {
      const saved = (MathBank.state && MathBank.state.loadUIState)
        ? MathBank.state.loadUIState('gradingState', null)
        : null;
      localState = Object.assign({
        subTab: 'sheets',
        activeSheetId: null,
        draftMarks: {},
        showAnswers: true,
        gradeMode: 'quick',
        noteFilter: 'all'
      }, saved || {});
    }
    return localState;
  }

  function persistLocalState() {
    if (localState && MathBank.state && MathBank.state.saveUIState) {
      MathBank.state.saveUIState('gradingState', localState);
    }
  }

  function openSheetForGrading(sheetId, opts) {
    const st = ensureLocalState();
    const sheet = MathBank.state.getSheetById(sheetId);
    if (!sheet) return;
    st.subTab = 'sheets';
    st.activeSheetId = sheet.id;
    st.draftMarks = Object.assign({}, sheet.marks || {});
    persistLocalState();
    if (!(opts && opts.skipHistory) && UI.history && UI.history.pushView) {
      UI.history.pushView({ mbTab: 'grading', mbSheetId: sheet.id });
    }
  }

  function syncFromHistory(sheetId) {
    const st = ensureLocalState();
    if (sheetId) {
      const sheet = MathBank.state.getSheetById(sheetId);
      if (sheet) {
        st.subTab = 'sheets';
        st.activeSheetId = sheet.id;
        st.draftMarks = Object.assign({}, sheet.marks || {});
      } else {
        st.activeSheetId = null;
      }
    } else {
      st.activeSheetId = null;
    }
    persistLocalState();
  }

  function reprintSavedSheet(sheet, child) {
    if (!sheet || !Array.isArray(sheet.rounds) || !sheet.rounds.length) return;
    if (!UI.previewModal || !UI.previewModal.printNow) return;
    const first = sheet.rounds[0] || {};
    UI.previewModal.printNow(
      sheet.rounds,
      child,
      { includeAnswers: true, includeConcept: !!first.includeConcept },
      { saveToHistory: false }
    );
    if (UI.showToast) UI.showToast('「' + (sheet.title || '학습지') + '」 재인쇄 창을 열었습니다.');
  }

  function confirmAndDeleteSheet(sheetId, sheetTitle, ctx) {
    const msg = '「' + (sheetTitle || '학습지') + '」 기록을 삭제할까요?\n삭제하면 해당 회차의 통계와 오답 기록도 함께 반영됩니다.';
    if (typeof global.confirm === 'function' && !global.confirm(msg)) return false;
    const childId = (ctx && ctx.child && ctx.child.id) || (MathBank.state.getActiveChildId ? MathBank.state.getActiveChildId() : null);
    const ok = (MathBank.state && typeof MathBank.state.deleteSolveRecord === 'function')
      ? MathBank.state.deleteSolveRecord(childId, sheetId, 'paper_sheet')
      : MathBank.state.deleteSheet(sheetId);
    if (ok) {
      const st = ensureLocalState();
      if (st.activeSheetId === sheetId) {
        st.activeSheetId = null;
        st.draftMarks = {};
        persistLocalState();
      }
      if (UI.showToast) UI.showToast('회차 기록을 삭제했습니다.');
      if (ctx && ctx.rerender) ctx.rerender();
    }
    return ok;
  }

  const CIRCLED_NUMS = ['①', '②', '③', '④', '⑤'];

  function formatConciseAnswer(q) {
    const raw = (q.answerDisplay != null && q.answerDisplay !== '')
      ? String(q.answerDisplay)
      : String(q.answer != null ? q.answer : '');
    if (q.inputType === 'choice' && Array.isArray(q.choices) && q.choices.length) {
      const norm = function (s) { return String(s == null ? '' : s).replace(/\s+/g, '').trim(); };
      const idx = q.choices.findIndex(function (c) {
        return norm(c) === norm(raw) || norm(c) === norm(q.answer);
      });
      if (idx >= 0 && idx < CIRCLED_NUMS.length) {
        return CIRCLED_NUMS[idx] + ' ' + raw;
      }
    }
    return raw;
  }

  function computeSheetSummary(sheet, marks) {
    let totalN = 0, wrongN = 0, unsureN = 0;
    (sheet.rounds || []).forEach(function (round, rIdx) {
      const qs = (round && round.questions) || [];
      qs.forEach(function (q, qIdx) {
        totalN++;
        const mk = marks['r' + rIdx + '_q' + qIdx] || 'correct';
        if (mk === 'wrong') wrongN++;
        else if (mk === 'unsure') unsureN++;
      });
    });
    const okN = Math.max(0, totalN - wrongN - unsureN);
    const estScore = totalN > 0 ? Math.round(((totalN - wrongN) / totalN) * 100) : 0;
    return { totalN: totalN, okN: okN, unsureN: unsureN, wrongN: wrongN, estScore: estScore };
  }

  function renderGradingWorkspace(container, child, sheet, ctx) {
    const st = ensureLocalState();
    const marks = st.draftMarks || {};
    const gradeMode = st.gradeMode === 'sheet' ? 'sheet' : 'quick';
    const sum = computeSheetSummary(sheet, marks);

    let workspaceBodyHTML = '';
    if (gradeMode === 'sheet' && MathBank.pdfSheet && MathBank.pdfSheet.renderBatchHTML) {
      const printProfile = {
        name: child.name || '학생',
        school: '초등 ' + (sheet.grade || child.grade || 1) + '학년',
        grade: sheet.grade || child.grade || 1
      };
      const sheetHTML = MathBank.pdfSheet.renderBatchHTML(sheet.rounds || [], printProfile, {
        includeConcept: false,
        includeAnswers: false,
        showLevelBadge: true,
        showUnitBadge: true,
        enableSlotTools: false,
        gradingMode: true,
        gradingMarks: marks,
        gradingShowAnswers: st.showAnswers
      });
      workspaceBodyHTML =
        '<div class="mb-card" style="padding:10px;">' +
          '<div style="font-size:12px;font-weight:700;color:var(--ink-500);margin-bottom:8px;text-align:center;">학습지 위 문항을 터치하면 제자리에서 O → ✕ → △ 순서로 채점됩니다.</div>' +
          '<div class="pv-stream is-fit" id="gr-sheet-stream" style="padding:6px 0;background:#E2E8F0;border-radius:12px;">' + sheetHTML + '</div>' +
        '</div>';
    } else {
      workspaceBodyHTML = (sheet.rounds || []).map(function (round, rIdx) {
        const qs = (round && round.questions) || [];
        const btns = qs.map(function (q, qIdx) {
          const key = 'r' + rIdx + '_q' + qIdx;
          const mk = marks[key] || 'correct';
          const cls = mk === 'wrong' ? 'is-wrong' : (mk === 'unsure' ? 'is-unsure' : 'is-correct');
          const markSym = mk === 'wrong' ? '✕' : (mk === 'unsure' ? '△' : 'O');
          const ans = formatConciseAnswer(q);

          return (
            '<button type="button" class="mb-grade-btn ' + cls + '" data-grade-key="' + key + '">' +
              '<span>' + (qIdx + 1) + '번</span>' +
              '<span class="gb-mark">' + markSym + '</span>' +
              (st.showAnswers ? '<span class="gr-ans-mini">' + esc(ans) + '</span>' : '') +
            '</button>'
          );
        }).join('');

        return (
          '<div class="mb-card">' +
            '<div class="mb-card-head">' +
              '<h3 class="mb-card-title">' + (sheet.rounds.length > 1 ? (round.roundNo + '회차 채점') : '문항 번호 터치 (O → ✕ → △)') + '</h3>' +
              '<span class="mb-card-sub tnum">' + qs.length + '문항</span>' +
            '</div>' +
            '<div class="gr-num-grid">' + btns + '</div>' +
          '</div>'
        );
      }).join('');
    }

    container.innerHTML =
      '<div class="mb-card">' +
        '<div class="mb-card-head">' +
          '<button type="button" class="mb-btn-surface mb-btn-sm" id="gr-back-list">← 목록</button>' +
          '<div style="display:flex;align-items:center;gap:5px;">' +
            '<button type="button" class="mb-btn-soft mb-btn-sm" id="gr-reprint-current" title="이 학습지 다시 인쇄">🖨️ 재인쇄</button>' +
            '<button type="button" class="mb-chip' + (st.showAnswers ? ' is-selected' : '') + '" id="gr-toggle-ans" style="min-height:36px;padding:0 10px;">' +
              (st.showAnswers ? '👁️ 정답' : '정답 숨김') +
            '</button>' +
            '<button type="button" class="mb-btn-danger-soft mb-btn-sm" id="gr-del-current" title="현재 회차 삭제">🗑️ 회차 삭제</button>' +
          '</div>' +
        '</div>' +
        '<div style="font-size:15.5px;font-weight:800;color:var(--ink-900);margin-bottom:4px;">' + esc(sheet.title) + '</div>' +
        '<div class="tnum" id="gr-live-summary" style="font-size:12.5px;color:var(--ink-500);margin-bottom:10px;">' +
          formatMDHM(sheet.createdAt) + ' · 예상 점수 <b style="color:var(--brand-700);">' + sum.estScore + '점</b> (O ' + sum.okN + ' · △ ' + sum.unsureN + ' · ✕ ' + sum.wrongN + ')' +
        '</div>' +
        '<div class="mb-seg">' +
          '<button type="button" class="mb-seg-btn' + (gradeMode === 'quick' ? ' is-active' : '') + '" data-gr-mode="quick">🔢 간편 채점</button>' +
          '<button type="button" class="mb-seg-btn' + (gradeMode === 'sheet' ? ' is-active' : '') + '" data-gr-mode="sheet">📄 학습지 위 채점</button>' +
        '</div>' +
      '</div>' +
      workspaceBodyHTML +
      '<div class="sb-action-dock">' +
        '<div class="sb-dock-btns">' +
          '<button type="button" class="mb-btn-soft" id="gr-reissue-wrong"' + (sum.wrongN + sum.unsureN === 0 ? ' disabled' : '') + '>🔁 틀린 문제 다시 뽑기</button>' +
          '<button type="button" class="mb-btn-primary" id="gr-save-done">✅ 채점 저장 · 통계 반영</button>' +
        '</div>' +
      '</div>';

    if (gradeMode === 'sheet') {
      const streamEl = document.getElementById('gr-sheet-stream');
      if (streamEl && UI.previewModal && UI.previewModal.scaleSheets) {
        setTimeout(function () { UI.previewModal.scaleSheets(streamEl, 'fit'); }, 20);
      }
    }

    function updateSummaryAndDockInPlace() {
      const s2 = computeSheetSummary(sheet, st.draftMarks || {});
      const sumEl = document.getElementById('gr-live-summary');
      if (sumEl) {
        sumEl.innerHTML =
          formatMDHM(sheet.createdAt) +
          ' · 예상 점수 <b style="color:var(--brand-700);">' + s2.estScore + '점</b>' +
          ' (O ' + s2.okN + ' · △ ' + s2.unsureN + ' · ✕ ' + s2.wrongN + ')';
      }
      const reissueBtnEl = document.getElementById('gr-reissue-wrong');
      if (reissueBtnEl) {
        reissueBtnEl.disabled = (s2.wrongN + s2.unsureN) === 0;
      }
    }

    function cycleMarkValue(k) {
      const cur = st.draftMarks[k] || 'correct';
      let next = 'correct';
      if (cur === 'correct') {
        st.draftMarks[k] = 'wrong';
        next = 'wrong';
      } else if (cur === 'wrong') {
        st.draftMarks[k] = 'unsure';
        next = 'unsure';
      } else {
        delete st.draftMarks[k];
        next = 'correct';
      }
      persistLocalState();
      return next;
    }

    document.getElementById('gr-back-list').addEventListener('click', function () {
      st.activeSheetId = null;
      persistLocalState();
      if (UI.history && UI.history.replaceView) UI.history.replaceView({ mbTab: 'grading', mbSheetId: null });
      ctx.rerender();
    });

    document.getElementById('gr-reprint-current').addEventListener('click', function () {
      reprintSavedSheet(sheet, child);
    });

    document.getElementById('gr-toggle-ans').addEventListener('click', function () {
      const y = global.scrollY || 0;
      st.showAnswers = !st.showAnswers;
      persistLocalState();
      ctx.rerender();
      setTimeout(function () { global.scrollTo && global.scrollTo(0, y); }, 30);
    });

    document.getElementById('gr-del-current').addEventListener('click', function () {
      confirmAndDeleteSheet(sheet.id, sheet.title, ctx);
    });

    container.querySelectorAll('[data-gr-mode]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        st.gradeMode = btn.getAttribute('data-gr-mode') || 'quick';
        persistLocalState();
        ctx.rerender();
      });
    });

    container.querySelectorAll('[data-grade-key]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const k = btn.getAttribute('data-grade-key');
        const next = cycleMarkValue(k);
        btn.classList.remove('is-correct', 'is-wrong', 'is-unsure');
        btn.classList.add(next === 'wrong' ? 'is-wrong' : (next === 'unsure' ? 'is-unsure' : 'is-correct'));
        const markEl = btn.querySelector('.gb-mark');
        if (markEl) markEl.textContent = next === 'wrong' ? '✕' : (next === 'unsure' ? '△' : 'O');
        updateSummaryAndDockInPlace();
      });
    });

    container.querySelectorAll('.pq-grade-card[data-slot-key]').forEach(function (card) {
      card.addEventListener('click', function (e) {
        e.preventDefault();
        const k = card.getAttribute('data-slot-key');
        const next = cycleMarkValue(k);
        card.classList.toggle('is-grade-wrong', next === 'wrong');
        card.classList.toggle('is-grade-unsure', next === 'unsure');
        const badgeEl = card.querySelector('.pq-grade-badge');
        if (badgeEl) {
          badgeEl.textContent = next === 'wrong' ? '✕ 틀림' : (next === 'unsure' ? '△ 아리송' : '');
        }
        updateSummaryAndDockInPlace();
      });
    });

    document.getElementById('gr-save-done').addEventListener('click', function () {
      const saved = MathBank.state.saveSheetGrading(sheet.id, st.draftMarks);
      if (saved && UI.showToast) {
        UI.showToast('채점 완료! ' + saved.score + '점 · 오답노트와 통계 표에 반영되었습니다.');
      }
      st.activeSheetId = null;
      persistLocalState();
      if (UI.history && UI.history.replaceView) UI.history.replaceView({ mbTab: 'grading', mbSheetId: null });
      ctx.rerender();
    });

    const reissueBtn = document.getElementById('gr-reissue-wrong');
    if (reissueBtn) {
      reissueBtn.addEventListener('click', function () {
        MathBank.state.saveSheetGrading(sheet.id, st.draftMarks);
        const notes = MathBank.state.getWrongNotesForChild(child.id, { grade: sheet.grade });
        if (!notes.length) return;
        const revRound = MathBank.engine.buildWrongNoteReviewSet(notes, Math.min(12, Math.max(4, notes.length * 2)), null, { grade: sheet.grade });
        UI.previewModal.open({
          rounds: [revRound],
          child: child,
          prefs: { includeAnswers: true, includeConcept: false }
        });
      });
    }
  }

  function renderGradingTab(container, ctx) {
    const st = ensureLocalState();
    const child = ctx.child;
    if (st.subTab === 'sheets' && st.activeSheetId) {
      const target = MathBank.state.getSheetById(st.activeSheetId);
      if (target && target.childId === child.id) {
        renderGradingWorkspace(container, child, target, ctx);
        return;
      }
      st.activeSheetId = null;
      persistLocalState();
    }

    const sheets = MathBank.state.getSheetsForChild(child.id);
    const notesAll = MathBank.state.getWrongNotesForChild(child.id, { includeMastered: true });
    const activeNotesCount = notesAll.filter(function (n) { return n.status !== 'mastered'; }).length;

    let bodyHTML = '';
    if (st.subTab === 'sheets') {
      if (!sheets.length) {
        bodyHTML =
          '<div class="mb-card mb-empty-box">' +
            '<div class="eb-ico">🖨️</div>' +
            '아직 인쇄한 학습지가 없어요.<br/><b>[출제]</b> 탭에서 학습지를 인쇄하면 이곳에 자동으로 쌓여 원터치 채점·재인쇄를 할 수 있습니다.' +
          '</div>';
      } else {
        bodyHTML = sheets.map(function (s, idx) {
          const roundNo = sheets.length - idx;
          const graded = !!s.gradedAt;
          const subDetail = graded
            ? ('O ' + (s.correctCount || 0) + ' · △ ' + (s.unsureCount || 0) + ' · ✕ ' + (s.wrongCount || 0))
            : (s.totalCount + '문항');
          return (
            '<div class="gr-sheet-row">' +
              '<button type="button" class="gr-sheet-item" data-open-sheet="' + esc(s.id) + '">' +
                '<div class="gr-sheet-meta">' +
                  '<div class="gr-sheet-title tnum">#' + roundNo + ' · ' + esc(s.title) + '</div>' +
                  '<div class="gr-sheet-sub tnum">' + formatMDHM(s.createdAt) + ' · ' + subDetail + '</div>' +
                '</div>' +
                '<span class="gr-score-pill tnum ' + (graded ? 'is-graded' : 'is-pending') + '">' +
                  (graded ? (s.score + '점') : '채점 대기') +
                '</span>' +
              '</button>' +
              '<button type="button" class="gr-sheet-print-btn" data-reprint-sheet="' + esc(s.id) + '" aria-label="재인쇄" title="이 학습지 재인쇄">🖨️</button>' +
              '<button type="button" class="gr-sheet-del-btn" data-del-sheet="' + esc(s.id) + '" data-del-title="' + esc(s.title) + '" aria-label="학습지 삭제" title="저장된 학습지 삭제">🗑️</button>' +
            '</div>'
          );
        }).join('');
      }
    } else {
      const filtered = notesAll.filter(function (w) {
        if (st.noteFilter === 'all') return w.status !== 'mastered';
        return w.status === st.noteFilter;
      });

      const statusLabel = { wrong: '✕ 틀림', unsure: '△ 애매', reviewing: '1회 정답', mastered: '졸업' };
      bodyHTML =
        '<div class="sb-chip-wrap">' +
          [['all', '진행 중 (' + activeNotesCount + ')'], ['wrong', '✕ 틀림'], ['unsure', '△ 애매'], ['reviewing', '복습 중'], ['mastered', '졸업']].map(function (p) {
            return '<button type="button" class="mb-chip' + (st.noteFilter === p[0] ? ' is-selected' : '') + '" data-note-flt="' + p[0] + '">' + p[1] + '</button>';
          }).join('') +
        '</div>' +
        (activeNotesCount > 0
          ? '<button type="button" class="mb-btn-primary mb-btn-block" id="wn-print-all">🖨️ 진행 중 오답 집중 학습지 뽑기 (' + activeNotesCount + '유형)</button>'
          : '') +
        (filtered.length
          ? filtered.map(function (w) {
              const stCls = 'is-' + (w.status || 'wrong');
              const cntParts = [];
              if (Number(w.wrongCount || 0) > 0) cntParts.push('오답 ' + w.wrongCount + '회');
              if (Number(w.unsureCount || 0) > 0) cntParts.push('애매 ' + w.unsureCount + '회');
              const cntLabel = cntParts.length ? cntParts.join(' · ') : (w.status === 'unsure' ? '애매 1회' : '오답 1회');
              return (
                '<div class="wn-item-card">' +
                  '<div class="wn-item-top">' +
                    '<div class="wn-badges">' +
                      '<span class="wn-tag ' + stCls + '">' + (statusLabel[w.status] || '오답') + '</span>' +
                      '<span class="wn-tag" style="background:var(--bg-track);color:var(--ink-700);">' + (w.kind === 'unit' ? ('단원 Lv.' + (w.level || 1)) : '연산') + '</span>' +
                      '<span class="tnum" style="font-size:11.5px;color:var(--ink-500);">' + cntLabel + '</span>' +
                    '</div>' +
                    '<div style="display:flex;gap:5px;">' +
                      (w.status !== 'mastered'
                        ? '<button type="button" class="mb-btn-soft mb-btn-sm" data-wn-master="' + esc(w.id) + '">졸업</button>'
                        : '<button type="button" class="mb-btn-surface mb-btn-sm" data-wn-reopen="' + esc(w.id) + '">재등록</button>') +
                      '<button type="button" class="mb-btn-danger-soft mb-btn-sm" data-wn-del="' + esc(w.id) + '">삭제</button>' +
                    '</div>' +
                  '</div>' +
                  '<div class="wn-prompt-txt">' + esc(stripHtml(w.prompt) || w.drillTopicId || '문항') + '</div>' +
                  '<div class="wn-ans-row">' +
                    '<span>정답: <b>' + esc(w.answer) + '</b></span>' +
                    '<span class="tnum">' + formatMDHM(w.lastWrongAt) + '</span>' +
                  '</div>' +
                '</div>'
              );
            }).join('')
          : '<div class="mb-card mb-empty-box"><div class="eb-ico">🎉</div>해당 조건의 오답이 없습니다.</div>');
    }

    container.innerHTML =
      '<div class="mb-seg">' +
        '<button type="button" class="mb-seg-btn' + (st.subTab === 'sheets' ? ' is-active' : '') + '" data-gr-sub="sheets">📋 인쇄 회차 채점 (' + sheets.length + ')</button>' +
        '<button type="button" class="mb-seg-btn' + (st.subTab === 'notes' ? ' is-active' : '') + '" data-gr-sub="notes">📝 오답노트 (' + activeNotesCount + ')</button>' +
      '</div>' +
      bodyHTML;

    container.querySelectorAll('[data-gr-sub]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        st.subTab = btn.getAttribute('data-gr-sub');
        st.activeSheetId = null;
        persistLocalState();
        ctx.rerender();
      });
    });

    container.querySelectorAll('[data-open-sheet]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        openSheetForGrading(btn.getAttribute('data-open-sheet'));
        ctx.rerender();
      });
    });

    container.querySelectorAll('[data-reprint-sheet]').forEach(function (btn) {
      btn.addEventListener('click', function (e) {
        e.stopPropagation();
        const target = MathBank.state.getSheetById(btn.getAttribute('data-reprint-sheet'));
        if (target) reprintSavedSheet(target, child);
      });
    });

    container.querySelectorAll('[data-del-sheet]').forEach(function (btn) {
      btn.addEventListener('click', function (e) {
        e.stopPropagation();
        confirmAndDeleteSheet(btn.getAttribute('data-del-sheet'), btn.getAttribute('data-del-title'), ctx);
      });
    });

    container.querySelectorAll('[data-note-flt]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        st.noteFilter = btn.getAttribute('data-note-flt');
        persistLocalState();
        ctx.rerender();
      });
    });

    container.querySelectorAll('[data-wn-master]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        MathBank.state.setWrongNoteStatus(btn.getAttribute('data-wn-master'), 'mastered');
        ctx.rerender();
      });
    });

    container.querySelectorAll('[data-wn-reopen]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        MathBank.state.setWrongNoteStatus(btn.getAttribute('data-wn-reopen'), 'wrong');
        ctx.rerender();
      });
    });

    container.querySelectorAll('[data-wn-del]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        MathBank.state.removeWrongNote(btn.getAttribute('data-wn-del'));
        ctx.rerender();
      });
    });

    const printAllBtn = document.getElementById('wn-print-all');
    if (printAllBtn) {
      printAllBtn.addEventListener('click', function () {
        const active = MathBank.state.getWrongNotesForChild(child.id, { grade: child.grade });
        const revRound = MathBank.engine.buildWrongNoteReviewSet(active, Math.min(16, Math.max(6, active.length * 2)), null, { grade: child.grade });
        UI.previewModal.open({
          rounds: [revRound],
          child: child,
          prefs: { includeAnswers: true, includeConcept: false }
        });
      });
    }
  }

  UI.tabGrading = {
    render: renderGradingTab,
    openSheetForGrading: openSheetForGrading,
    getActiveSheetId: function () { return ensureLocalState().activeSheetId; },
    syncFromHistory: syncFromHistory
  };
})(window);
