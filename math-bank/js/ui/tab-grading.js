/* =========================================================
   js/ui/tab-grading.js · 2탭: 인쇄 회차 원터치 채점(O/△/✕) & 오답노트 관리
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
    return String(s || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  }

  const localState = {
    subTab: 'sheets',        // 'sheets' | 'notes'
    activeSheetId: null,
    draftMarks: {},
    showAnswers: true,
    noteFilter: 'all'        // 'all' | 'wrong' | 'unsure' | 'reviewing' | 'mastered'
  };

  function openSheetForGrading(sheetId) {
    const sheet = MathBank.state.getSheetById(sheetId);
    if (!sheet) return;
    localState.subTab = 'sheets';
    localState.activeSheetId = sheet.id;
    localState.draftMarks = Object.assign({}, sheet.marks || {});
  }

  function renderGradingWorkspace(container, child, sheet, ctx) {
    const marks = localState.draftMarks || {};
    let totalN = 0, wrongN = 0, unsureN = 0;

    const roundsHTML = (sheet.rounds || []).map(function (round, rIdx) {
      const qs = (round && round.questions) || [];
      const btns = qs.map(function (q, qIdx) {
        totalN++;
        const key = 'r' + rIdx + '_q' + qIdx;
        const mk = marks[key] || 'correct';
        if (mk === 'wrong') wrongN++;
        else if (mk === 'unsure') unsureN++;

        const cls = mk === 'wrong' ? 'is-wrong' : (mk === 'unsure' ? 'is-unsure' : 'is-correct');
        const markSym = mk === 'wrong' ? '✕' : (mk === 'unsure' ? '△' : 'O');
        const ans = q.answerDisplay != null && q.answerDisplay !== ''
          ? String(q.answerDisplay)
          : String(q.answer != null ? q.answer : '');

        return (
          '<button type="button" class="mb-grade-btn ' + cls + '" data-grade-key="' + key + '">' +
            '<span>' + (qIdx + 1) + '번</span>' +
            '<span class="gb-mark">' + markSym + '</span>' +
            (localState.showAnswers ? '<span class="gr-ans-mini">' + esc(ans) + '</span>' : '') +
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

    const estScore = totalN > 0 ? Math.round(((totalN - wrongN) / totalN) * 100) : 0;

    container.innerHTML =
      '<div class="mb-card">' +
        '<div class="mb-card-head">' +
          '<button type="button" class="mb-btn-surface mb-btn-sm" id="gr-back-list">← 목록</button>' +
          '<button type="button" class="mb-chip' + (localState.showAnswers ? ' is-selected' : '') + '" id="gr-toggle-ans">' +
            (localState.showAnswers ? '👁️ 정답 표시 중' : '정답 숨김') +
          '</button>' +
        '</div>' +
        '<div style="font-size:15.5px;font-weight:800;color:var(--ink-900);margin-bottom:4px;">' + esc(sheet.title) + '</div>' +
        '<div class="tnum" style="font-size:12.5px;color:var(--ink-500);">' +
          formatMDHM(sheet.createdAt) + ' · 예상 점수 <b style="color:var(--brand-700);">' + estScore + '점</b> (O ' + (totalN - wrongN - unsureN) + ' · △ ' + unsureN + ' · ✕ ' + wrongN + ')' +
        '</div>' +
      '</div>' +
      roundsHTML +
      '<div class="sb-action-dock">' +
        '<div class="sb-dock-btns">' +
          '<button type="button" class="mb-btn-soft" id="gr-reissue-wrong"' + (wrongN + unsureN === 0 ? ' disabled' : '') + '>🔁 틀린 문제 다시 뽑기</button>' +
          '<button type="button" class="mb-btn-primary" id="gr-save-done">✅ 채점 저장 · 통계 반영</button>' +
        '</div>' +
      '</div>';

    document.getElementById('gr-back-list').addEventListener('click', function () {
      localState.activeSheetId = null;
      ctx.rerender();
    });

    document.getElementById('gr-toggle-ans').addEventListener('click', function () {
      localState.showAnswers = !localState.showAnswers;
      ctx.rerender();
    });

    container.querySelectorAll('[data-grade-key]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const k = btn.getAttribute('data-grade-key');
        const cur = localState.draftMarks[k] || 'correct';
        if (cur === 'correct') localState.draftMarks[k] = 'wrong';
        else if (cur === 'wrong') localState.draftMarks[k] = 'unsure';
        else delete localState.draftMarks[k];
        ctx.rerender();
      });
    });

    document.getElementById('gr-save-done').addEventListener('click', function () {
      const saved = MathBank.state.saveSheetGrading(sheet.id, localState.draftMarks);
      if (saved && UI.showToast) {
        UI.showToast('채점 완료! ' + saved.score + '점 · 오답노트와 통계 표에 반영되었습니다.');
      }
      localState.activeSheetId = null;
      ctx.rerender();
    });

    const reissueBtn = document.getElementById('gr-reissue-wrong');
    if (reissueBtn) {
      reissueBtn.addEventListener('click', function () {
        MathBank.state.saveSheetGrading(sheet.id, localState.draftMarks);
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
    const child = ctx.child;
    if (localState.subTab === 'sheets' && localState.activeSheetId) {
      const target = MathBank.state.getSheetById(localState.activeSheetId);
      if (target && target.childId === child.id) {
        renderGradingWorkspace(container, child, target, ctx);
        return;
      }
      localState.activeSheetId = null;
    }

    const sheets = MathBank.state.getSheetsForChild(child.id);
    const notesAll = MathBank.state.getWrongNotesForChild(child.id, { includeMastered: true });
    const activeNotesCount = notesAll.filter(function (n) { return n.status !== 'mastered'; }).length;

    let bodyHTML = '';
    if (localState.subTab === 'sheets') {
      if (!sheets.length) {
        bodyHTML =
          '<div class="mb-card mb-empty-box">' +
            '<div class="eb-ico">🖨️</div>' +
            '아직 인쇄한 학습지가 없어요.<br/><b>[출제]</b> 탭에서 학습지를 인쇄하면 이곳에 자동으로 쌓여 원터치 채점을 할 수 있습니다.' +
          '</div>';
      } else {
        bodyHTML = sheets.map(function (s, idx) {
          const roundNo = sheets.length - idx;
          const graded = !!s.gradedAt;
          return (
            '<button type="button" class="gr-sheet-item" data-open-sheet="' + s.id + '">' +
              '<div class="gr-sheet-meta">' +
                '<div class="gr-sheet-title tnum">#' + roundNo + ' · ' + esc(s.title) + '</div>' +
                '<div class="gr-sheet-sub tnum">' + formatMDHM(s.createdAt) + ' · ' + s.totalCount + '문항</div>' +
              '</div>' +
              '<span class="gr-score-pill tnum ' + (graded ? 'is-graded' : 'is-pending') + '">' +
                (graded ? (s.score + '점') : '채점 대기') +
              '</span>' +
            '</button>'
          );
        }).join('');
      }
    } else {
      const filtered = notesAll.filter(function (w) {
        if (localState.noteFilter === 'all') return w.status !== 'mastered';
        return w.status === localState.noteFilter;
      });

      const statusLabel = { wrong: '✕ 틀림', unsure: '△ 애매', reviewing: '1회 정답', mastered: '졸업' };
      bodyHTML =
        '<div class="sb-chip-wrap">' +
          [['all', '진행 중 (' + activeNotesCount + ')'], ['wrong', '✕ 틀림'], ['unsure', '△ 애매'], ['reviewing', '복습 중'], ['mastered', '졸업']].map(function (p) {
            return '<button type="button" class="mb-chip' + (localState.noteFilter === p[0] ? ' is-selected' : '') + '" data-note-flt="' + p[0] + '">' + p[1] + '</button>';
          }).join('') +
        '</div>' +
        (activeNotesCount > 0
          ? '<button type="button" class="mb-btn-primary mb-btn-block" id="wn-print-all">🖨️ 진행 중 오답 집중 학습지 뽑기 (' + activeNotesCount + '유형)</button>'
          : '') +
        (filtered.length
          ? filtered.map(function (w) {
              const stCls = 'is-' + (w.status || 'wrong');
              return (
                '<div class="wn-item-card">' +
                  '<div class="wn-item-top">' +
                    '<div class="wn-badges">' +
                      '<span class="wn-tag ' + stCls + '">' + (statusLabel[w.status] || '오답') + '</span>' +
                      '<span class="wn-tag" style="background:var(--bg-track);color:var(--ink-700);">' + (w.kind === 'unit' ? ('단원 Lv.' + (w.level || 1)) : '연산') + '</span>' +
                      '<span class="tnum" style="font-size:11.5px;color:var(--ink-500);">오답 ' + (w.wrongCount || 1) + '회</span>' +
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
        '<button type="button" class="mb-seg-btn' + (localState.subTab === 'sheets' ? ' is-active' : '') + '" data-gr-sub="sheets">📋 인쇄 회차 채점 (' + sheets.length + ')</button>' +
        '<button type="button" class="mb-seg-btn' + (localState.subTab === 'notes' ? ' is-active' : '') + '" data-gr-sub="notes">📝 오답노트 (' + activeNotesCount + ')</button>' +
      '</div>' +
      bodyHTML;

    container.querySelectorAll('[data-gr-sub]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        localState.subTab = btn.getAttribute('data-gr-sub');
        localState.activeSheetId = null;
        ctx.rerender();
      });
    });

    container.querySelectorAll('[data-open-sheet]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        openSheetForGrading(btn.getAttribute('data-open-sheet'));
        ctx.rerender();
      });
    });

    container.querySelectorAll('[data-note-flt]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        localState.noteFilter = btn.getAttribute('data-note-flt');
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
    openSheetForGrading: openSheetForGrading
  };
})(window);
