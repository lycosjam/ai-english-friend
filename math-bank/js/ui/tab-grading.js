/* =========================================================
   js/ui/tab-grading.js · 3탭: 인쇄 회차 관리·채점 · 오답노트(출처 분리 · 1유형 1카드 · 선택 출제 · 도판 미리보기)
   - [개선] 학습지 PDF 상태 필터(전체/채점 대기/채점 완료), 고정 회차 번호(#sheetNo), 제목·메모 편집, 구성 배지, 저장본 A4 미리보기
   - [개선] 채점 화면 '이 회차 오답 다시 뽑기' 범위 분리 (수학월드·인앱 오답 혼입 차단)
   - [개선] 오답노트 상단 필터 2줄 압축(출처 칩 1줄 + 상태/정렬 셀렉트 1줄)으로 카드 노출 영역 확대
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

  const SOURCE_META = {
    paper_sheet: { ico: '🖨️', label: '학습지', full: '학습지 PDF', cls: 'is-src-paper' },
    math_bank_inapp: { ico: '✏️', label: '인앱', full: '인앱풀기', cls: 'is-src-inapp' },
    math_world: { ico: '🏔️', label: '수학월드', full: '수학월드', cls: 'is-src-world' }
  };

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
        sheetFilter: 'all',
        sheetSearch: '',
        noteSource: 'all',
        noteFilter: 'all',
        noteSort: 'recent',
        selectedNoteIds: {}
      }, saved || {});
      if (!localState.selectedNoteIds || typeof localState.selectedNoteIds !== 'object') {
        localState.selectedNoteIds = {};
      }
    }
    return localState;
  }

  function persistLocalState() {
    if (localState && MathBank.state && MathBank.state.saveUIState) {
      MathBank.state.saveUIState('gradingState', localState);
    }
  }

  function resolveUnitLabel(unitId) {
    if (!unitId) return '';
    if (MathBank.curriculum && typeof MathBank.curriculum.getUnit === 'function') {
      const u = MathBank.curriculum.getUnit(unitId);
      if (u) {
        const clean = String(u.shortTitle || u.title || '').replace(/^\d+\.\s*/, '');
        return (u.semester ? (u.semester + ' ') : '') + clean;
      }
    }
    if (MathBank.interop && typeof MathBank.interop.resolveUnitTitle === 'function') {
      const t = MathBank.interop.resolveUnitTitle(unitId);
      if (t && t !== unitId) {
        const sem = /^[1-3]-[12]-u/.test(unitId) ? (unitId.slice(0, 3) + ' ') : '';
        return sem + String(t).replace(/^\d+\.\s*/, '');
      }
    }
    return '';
  }

  function resolveCalcLabel(topicId, isPrinciple) {
    if (!topicId) return '연산';
    if (MathBank.interop && typeof MathBank.interop.resolveCalcTopicTitle === 'function') {
      const t = MathBank.interop.resolveCalcTopicTitle(topicId, isPrinciple);
      if (t) return t;
    }
    if (isPrinciple && MathBank.principleDrill && MathBank.principleDrill.hasTopic && MathBank.principleDrill.hasTopic(topicId)) {
      const pt = MathBank.principleDrill.getTopic(topicId);
      return (pt && (pt.shortLabel || pt.label)) || '원리연산';
    }
    if (MathBank.drillBank && MathBank.drillBank.getTopic) {
      const dt = MathBank.drillBank.getTopic(topicId);
      if (dt && dt.id === topicId) return dt.shortLabel || dt.label;
    }
    return '연산';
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

  function previewSavedSheet(sheet, child) {
    if (!sheet || !Array.isArray(sheet.rounds) || !sheet.rounds.length) return;
    if (!UI.previewModal || !UI.previewModal.open) return;
    const first = sheet.rounds[0] || {};
    UI.previewModal.open({
      rounds: sheet.rounds,
      child: child,
      readOnly: true,
      saveOnPrint: false,
      prefs: { includeAnswers: true, includeConcept: !!first.includeConcept }
    });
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

  function editSheetTitleAndMemo(sheet, ctx) {
    if (!sheet || !MathBank.state || !MathBank.state.updateSheetMeta) return;
    const root = document.getElementById('modal-root');
    if (!root) {
      const next = global.prompt ? global.prompt('학습지 제목을 입력하세요:', sheet.title || '') : '';
      if (next && next.trim()) {
        MathBank.state.updateSheetMeta(sheet.id, { title: next.trim() });
        if (ctx && ctx.rerender) ctx.rerender();
      }
      return;
    }

    let closed = false;
    function close(fromPopState) {
      if (closed) return;
      closed = true;
      root.innerHTML = '';
      if (UI.history && UI.history.unregisterModal) {
        UI.history.unregisterModal('sheet-meta', !!fromPopState);
      }
    }
    if (UI.history && UI.history.registerModal) {
      UI.history.registerModal('sheet-meta', close);
    }

    root.innerHTML =
      '<div class="mb-modal-backdrop" id="sm-backdrop">' +
        '<div class="mb-modal-sheet" role="dialog" aria-modal="true" aria-label="학습지 정보 수정">' +
          '<div class="mb-modal-head">' +
            '<h2>✏️ 학습지 #' + (sheet.sheetNo || '') + ' 정보 수정</h2>' +
            '<button type="button" class="mb-icon-btn" id="sm-close" aria-label="닫기">✕</button>' +
          '</div>' +
          '<div class="mb-modal-body">' +
            '<div class="mb-field">' +
              '<label for="sm-title">학습지 제목</label>' +
              '<input class="mb-input" id="sm-title" type="text" maxlength="48" value="' + esc(sheet.title || '') + '" placeholder="예: [2-1 분류하기] 주말 단원평가" />' +
            '</div>' +
            '<div class="mb-field">' +
              '<label for="sm-memo">부모 메모 (선택)</label>' +
              '<input class="mb-input" id="sm-memo" type="text" maxlength="80" value="' + esc(sheet.memo || '') + '" placeholder="예: 시간 15분 소요, 표 읽기 조금 헷갈림" />' +
            '</div>' +
            '<div class="set-btn-row">' +
              '<button type="button" class="mb-btn-surface" id="sm-cancel">취소</button>' +
              '<button type="button" class="mb-btn-primary" id="sm-save">저장</button>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>';

    document.getElementById('sm-close').addEventListener('click', function () { close(false); });
    document.getElementById('sm-cancel').addEventListener('click', function () { close(false); });
    document.getElementById('sm-backdrop').addEventListener('click', function (e) {
      if (e.target.id === 'sm-backdrop') close(false);
    });
    document.getElementById('sm-save').addEventListener('click', function () {
      const nextTitle = (document.getElementById('sm-title').value || '').trim();
      const nextMemo = (document.getElementById('sm-memo').value || '').trim();
      MathBank.state.updateSheetMeta(sheet.id, {
        title: nextTitle || sheet.title,
        memo: nextMemo
      });
      close(false);
      if (UI.showToast) UI.showToast('학습지 정보를 저장했습니다.');
      if (ctx && ctx.rerender) ctx.rerender();
    });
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

  function extractSheetMistakeEntries(sheet, marks) {
    const out = [];
    (sheet.rounds || []).forEach(function (round, rIdx) {
      const qs = (round && round.questions) || [];
      qs.forEach(function (q, qIdx) {
        const mk = marks['r' + rIdx + '_q' + qIdx] || 'correct';
        if (mk !== 'wrong' && mk !== 'unsure') return;
        out.push({
          id: 'sh_' + sheet.id + '_' + rIdx + '_' + qIdx,
          status: mk,
          kind: (q.isPureDrill || q.drillTopicId || q.kind === 'calc' || q.isPrincipleDrill)
            ? (q.isPrincipleDrill ? 'principle' : 'calc')
            : 'unit',
          grade: Number(q.grade || sheet.grade || 1),
          unitId: q.unitId || '',
          lessonId: q.lessonId || '',
          level: Number(q.level || 1),
          templateId: q.templateId || '',
          drillTopicId: q.drillTopicId || '',
          drillStyle: q.drillStyle || '',
          isPrincipleDrill: !!q.isPrincipleDrill,
          principleStrategy: q.principleStrategy || '',
          fp: q.fp || '',
          prompt: q.prompt || q.expr || '',
          answer: q.answerDisplay != null ? String(q.answerDisplay) : String(q.answer != null ? q.answer : ''),
          question: q,
          lastQuestion: q
        });
      });
    });
    return out;
  }

  function openWrongNoteDetailModal(note, child, ctx) {
    const root = document.getElementById('modal-root');
    if (!root || !note) return;

    let closed = false;
    function close(fromPopState) {
      if (closed) return;
      closed = true;
      root.innerHTML = '';
      if (UI.history && UI.history.unregisterModal) {
        UI.history.unregisterModal('wrong-detail', !!fromPopState);
      }
    }
    if (UI.history && UI.history.registerModal) {
      UI.history.registerModal('wrong-detail', close);
    }

    const q = note.lastQuestion || note.question || {};
    let visualHTML = '';
    if (q.visual && MathBank.visuals && typeof MathBank.visuals.render === 'function') {
      try { visualHTML = MathBank.visuals.render(q.visual) || ''; } catch (_) {}
    } else if (q.visualHTML) {
      visualHTML = q.visualHTML;
    }

    const unitLbl = note.kind === 'unit'
      ? (resolveUnitLabel(note.unitId) || (note.grade + '학년 단원')) + ' · Lv.' + (note.level || 1)
      : (note.isPrincipleDrill ? '원리연산 · ' : '연산 · ') + resolveCalcLabel(note.drillTopicId, note.isPrincipleDrill);

    const choicesHTML = (q.inputType === 'choice' && Array.isArray(q.choices) && q.choices.length)
      ? '<div class="ad-choice-grid">' +
          q.choices.map(function (c, i) {
            const norm = function (v) { return String(v == null ? '' : v).replace(/\s+/g, '').trim(); };
            const isAns = norm(c) === norm(q.answer) || norm(c) === norm(q.answerDisplay) || norm(c) === norm(note.answer);
            return '<div class="ad-choice-pill' + (isAns ? ' is-answer' : '') + '">' + (CIRCLED_NUMS[i] || ((i + 1) + '.')) + ' ' + esc(c) + '</div>';
          }).join('') +
        '</div>'
      : '';

    const expl = note.explanation || q.explanation || '';

    const histMap = (note.history && typeof note.history === 'object') ? note.history : {};
    const histEntries = Object.keys(histMap).map(function (sid) {
      return Object.assign({ sid: sid }, histMap[sid]);
    }).sort(function (a, b) {
      return String(b.at || '').localeCompare(String(a.at || ''));
    });

    const timelineHTML = histEntries.length
      ? '<div class="wn-timeline">' +
          '<div class="wn-timeline-hd">풀이 · 오답 이력 (' + histEntries.length + '회)</div>' +
          histEntries.slice(0, 12).map(function (e) {
            const sm = SOURCE_META[e.source] || SOURCE_META.paper_sheet;
            const ocCls = e.outcome === 'wrong' ? 'is-wrong' : (e.outcome === 'unsure' ? 'is-unsure' : 'is-mastered');
            const ocLbl = e.outcome === 'wrong'
              ? ('✕ 틀림' + (Number(e.wrongN) > 1 ? (' ' + e.wrongN + '문') : ''))
              : (e.outcome === 'unsure'
                ? ('△ 애매' + (Number(e.unsureN) > 1 ? (' ' + e.unsureN + '문') : ''))
                : 'O 정답');
            const refLabel = e.sheetNo ? (' #' + e.sheetNo) : '';
            return (
              '<div class="wn-tl-row">' +
                '<span class="tnum wn-tl-date">' + formatMDHM(e.at) + '</span>' +
                '<span class="wn-src-badge ' + sm.cls + '">' + sm.ico + ' ' + sm.label + refLabel + '</span>' +
                '<span class="wn-tag ' + ocCls + '">' + ocLbl + '</span>' +
              '</div>'
            );
          }).join('') +
        '</div>'
      : '';

    root.innerHTML =
      '<div class="mb-modal-backdrop" id="wnd-backdrop">' +
        '<div class="mb-modal-sheet" role="dialog" aria-modal="true" aria-label="오답 상세 보기">' +
          '<div class="mb-modal-head">' +
            '<h2>🔍 오답 유형 상세</h2>' +
            '<button type="button" class="mb-icon-btn" id="wnd-close" aria-label="닫기">✕</button>' +
          '</div>' +
          '<div class="mb-modal-body">' +
            '<div class="ad-preview-card">' +
              '<div class="wn-badges">' +
                '<span class="wn-tag" style="background:var(--brand-50);color:var(--brand-700);">' + esc(unitLbl) + '</span>' +
                '<span class="wn-tag is-wrong">누적 오답 ' + Number(note.wrongCount || 0) + '회</span>' +
                (Number(note.unsureCount || 0) > 0 ? '<span class="wn-tag is-unsure">애매 ' + note.unsureCount + '회</span>' : '') +
              '</div>' +
              '<div class="ad-preview-prompt">' + (q.prompt || esc(note.prompt || '문항 정보 없음')) + '</div>' +
              (visualHTML ? '<div class="ad-preview-visual">' + visualHTML + '</div>' : '') +
              choicesHTML +
              '<div style="padding:9px 11px;border-radius:10px;background:var(--ok-bg);color:var(--ok-ink);font-size:13px;font-weight:800;">정답: ' + esc(note.answer || q.answerDisplay || q.answer || '-') + '</div>' +
              (expl ? '<div style="padding:9px 11px;border-radius:10px;background:#F8FAFC;border:1px solid var(--border-subtle);font-size:12.5px;color:var(--ink-700);line-height:1.5;"><b>해설:</b> ' + esc(stripHtml(expl)) + '</div>' : '') +
            '</div>' +
            timelineHTML +
            '<div style="display:flex;flex-direction:column;gap:8px;">' +
              '<button type="button" class="mb-btn-primary mb-btn-block" id="wnd-drill-this">🖨️ 이 유형 변형 4문항 집중 뽑기</button>' +
              '<div class="set-btn-row">' +
                (note.status !== 'mastered'
                  ? '<button type="button" class="mb-btn-soft" id="wnd-master">✅ 졸업 처리</button>'
                  : '<button type="button" class="mb-btn-surface" id="wnd-reopen">🔁 오답 재등록</button>') +
                '<button type="button" class="mb-btn-danger-soft" id="wnd-del">🗑️ 삭제</button>' +
              '</div>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>';

    document.getElementById('wnd-close').addEventListener('click', function () { close(false); });
    document.getElementById('wnd-backdrop').addEventListener('click', function (e) {
      if (e.target.id === 'wnd-backdrop') close(false);
    });

    document.getElementById('wnd-drill-this').addEventListener('click', function () {
      const revRound = MathBank.engine.buildWrongNoteReviewSet([note], 4, null, {
        grade: note.grade || child.grade,
        title: '[유형 집중] ' + unitLbl
      });
      close(false);
      UI.previewModal.open({
        rounds: [revRound],
        child: child,
        prefs: { includeAnswers: true, includeConcept: false }
      });
    });

    const masterBtn = document.getElementById('wnd-master');
    if (masterBtn) {
      masterBtn.addEventListener('click', function () {
        MathBank.state.setWrongNoteStatus(note.id, 'mastered');
        close(false);
        if (ctx && ctx.rerender) ctx.rerender();
      });
    }
    const reopenBtn = document.getElementById('wnd-reopen');
    if (reopenBtn) {
      reopenBtn.addEventListener('click', function () {
        MathBank.state.setWrongNoteStatus(note.id, 'wrong');
        close(false);
        if (ctx && ctx.rerender) ctx.rerender();
      });
    }
    document.getElementById('wnd-del').addEventListener('click', function () {
      MathBank.state.removeWrongNote(note.id);
      close(false);
      if (ctx && ctx.rerender) ctx.rerender();
    });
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
          '<div style="display:flex;align-items:center;gap:5px;flex-wrap:wrap;justify-content:flex-end;">' +
            '<button type="button" class="mb-btn-surface mb-btn-sm" id="gr-edit-meta" title="제목·메모 수정">✏️</button>' +
            '<button type="button" class="mb-btn-soft mb-btn-sm" id="gr-reprint-current" title="이 학습지 다시 인쇄">🖨️ 재인쇄</button>' +
            '<button type="button" class="mb-chip' + (st.showAnswers ? ' is-selected' : '') + '" id="gr-toggle-ans" style="min-height:36px;padding:0 10px;">' +
              (st.showAnswers ? '👁️ 정답' : '정답 숨김') +
            '</button>' +
            '<button type="button" class="mb-btn-danger-soft mb-btn-sm" id="gr-del-current" title="현재 회차 삭제">🗑️</button>' +
          '</div>' +
        '</div>' +
        '<div style="font-size:15.5px;font-weight:800;color:var(--ink-900);margin-bottom:4px;">' +
          (sheet.sheetNo ? ('<span class="tnum" style="color:var(--brand-700);">#' + sheet.sheetNo + '</span> · ') : '') +
          esc(sheet.title) +
        '</div>' +
        (sheet.memo ? '<div style="font-size:12px;color:var(--ink-600,#475569);margin-bottom:6px;">💬 ' + esc(sheet.memo) + '</div>' : '') +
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
          '<button type="button" class="mb-btn-soft" id="gr-reissue-wrong"' + (sum.wrongN + sum.unsureN === 0 ? ' disabled' : '') + '>🔁 이 회차 오답 다시 뽑기</button>' +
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

    document.getElementById('gr-edit-meta').addEventListener('click', function () {
      editSheetTitleAndMemo(sheet, ctx);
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
        const sheetMistakes = extractSheetMistakeEntries(sheet, st.draftMarks);
        if (!sheetMistakes.length) return;
        const revTitle = '[오답 재출제] ' + (sheet.sheetNo ? ('#' + sheet.sheetNo + ' ') : '') + (sheet.title || '학습지');
        const revRound = MathBank.engine.buildWrongNoteReviewSet(
          sheetMistakes,
          Math.min(12, Math.max(4, sheetMistakes.length * 2)),
          null,
          { grade: sheet.grade, title: revTitle }
        );
        UI.previewModal.open({
          rounds: [revRound],
          child: child,
          prefs: { includeAnswers: true, includeConcept: false }
        });
      });
    }
  }

  function renderNoteSourceBadges(w) {
    const srcs = (Array.isArray(w.sources) && w.sources.length)
      ? w.sources
      : [w.source || 'paper_sheet'];
    const sc = w.sourceCounts || {};
    return srcs.map(function (sKey) {
      const m = SOURCE_META[sKey] || SOURCE_META.paper_sheet;
      const cnt = Number(sc[sKey] || 0);
      const suffix = (srcs.length > 1 && cnt > 0) ? (' ' + cnt) : '';
      return '<span class="wn-src-badge ' + m.cls + '">' + m.ico + ' ' + m.label + suffix + '</span>';
    }).join('');
  }

  function renderSheetCompositionBadges(s) {
    const tags = [];
    if (s.isWrongReview) {
      tags.push('<span class="gr-comp-tag is-rev">오답복습</span>');
    } else {
      if (Number(s.calcCount || 0) > 0) tags.push('<span class="gr-comp-tag is-calc">연산 ' + s.calcCount + '</span>');
      if (Number(s.principleCount || 0) > 0) tags.push('<span class="gr-comp-tag is-calc">원리 ' + s.principleCount + '</span>');
      if (Number(s.unitCount || 0) > 0) tags.push('<span class="gr-comp-tag is-unit">단원 ' + s.unitCount + '</span>');
      if (Number(s.wrongReviewCount || 0) > 0) tags.push('<span class="gr-comp-tag is-rev">복습 ' + s.wrongReviewCount + '</span>');
    }
    const uIds = Array.isArray(s.unitIds) ? s.unitIds : [];
    if (uIds.length) {
      const uLbl = resolveUnitLabel(uIds[0]);
      if (uLbl) {
        const extra = uIds.length > 1 ? (' 외 ' + (uIds.length - 1)) : '';
        tags.push('<span class="gr-comp-tag is-topic">' + esc(uLbl + extra) + '</span>');
      }
    }
    return tags.length ? ('<div class="gr-comp-row">' + tags.join('') + '</div>') : '';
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

    const sheetsAll = MathBank.state.getSheetsForChild(child.id);
    const pendingCnt = sheetsAll.filter(function (s) { return !s.gradedAt; }).length;
    const gradedCnt = sheetsAll.length - pendingCnt;

    const notesAll = MathBank.state.getWrongNotesForChild(child.id, { includeMastered: true });
    const activeNotesAll = notesAll.filter(function (n) { return n.status !== 'mastered'; });

    let bodyHTML = '';
    if (st.subTab === 'sheets') {
      const qTerm = String(st.sheetSearch || '').trim().toLowerCase();
      const filteredSheets = sheetsAll.filter(function (s) {
        if (st.sheetFilter === 'pending' && s.gradedAt) return false;
        if (st.sheetFilter === 'graded' && !s.gradedAt) return false;
        if (qTerm) {
          const unitNames = (s.unitIds || []).map(resolveUnitLabel).join(' ');
          const hay = (String(s.title || '') + ' ' + String(s.memo || '') + ' ' + unitNames + ' #' + String(s.sheetNo || '')).toLowerCase();
          if (hay.indexOf(qTerm) === -1) return false;
        }
        return true;
      });

      const filterBarHTML =
        '<div class="gr-toolbar-row">' +
          '<div class="st-chip-scroll is-3col">' +
            [
              ['all', '전체 (' + sheetsAll.length + ')'],
              ['pending', '채점 대기 (' + pendingCnt + ')'],
              ['graded', '채점 완료 (' + gradedCnt + ')']
            ].map(function (p) {
              return '<button type="button" class="mb-chip' + (st.sheetFilter === p[0] ? ' is-selected' : '') + '" data-sh-flt="' + p[0] + '">' + p[1] + '</button>';
            }).join('') +
          '</div>' +
          (sheetsAll.length >= 4
            ? '<input class="mb-input gr-search-input" id="gr-sheet-search" type="search" placeholder="제목·단원 검색" value="' + esc(st.sheetSearch || '') + '" />'
            : '') +
        '</div>';

      if (!sheetsAll.length) {
        bodyHTML =
          '<div class="mb-card mb-empty-box">' +
            '<div class="eb-ico">🖨️</div>' +
            '아직 인쇄한 학습지가 없어요.<br/><b>[출제]</b> 탭에서 학습지를 인쇄하면 이곳에 자동으로 쌓여 원터치 채점·재인쇄를 할 수 있습니다.' +
          '</div>';
      } else if (!filteredSheets.length) {
        bodyHTML = filterBarHTML +
          '<div class="mb-card mb-empty-box"><div class="eb-ico">🔍</div>선택한 조건의 학습지가 없습니다.</div>';
      } else {
        bodyHTML = filterBarHTML + filteredSheets.map(function (s, idx) {
          const roundNo = Number(s.sheetNo) > 0 ? Number(s.sheetNo) : (sheetsAll.length - idx);
          const graded = !!s.gradedAt;
          const subDetail = graded
            ? ('O ' + (s.correctCount || 0) + ' · △ ' + (s.unsureCount || 0) + ' · ✕ ' + (s.wrongCount || 0))
            : (s.totalCount + '문항');
          return (
            '<div class="gr-sheet-card">' +
              '<button type="button" class="gr-sheet-main" data-open-sheet="' + esc(s.id) + '">' +
                '<div class="gr-sheet-top">' +
                  '<div class="gr-sheet-title tnum"><span class="gr-no-tag">#' + roundNo + '</span> ' + esc(s.title) + '</div>' +
                  '<span class="gr-score-pill tnum ' + (graded ? 'is-graded' : 'is-pending') + '">' +
                    (graded ? (s.score + '점') : '채점 대기') +
                  '</span>' +
                '</div>' +
                '<div class="gr-sheet-sub tnum">' + formatMDHM(s.createdAt) + ' · ' + subDetail + '</div>' +
                renderSheetCompositionBadges(s) +
                (s.memo ? '<div class="gr-sheet-memo">💬 ' + esc(s.memo) + '</div>' : '') +
              '</button>' +
              '<div class="gr-sheet-actions">' +
                '<button type="button" class="gr-act-btn" data-preview-sheet="' + esc(s.id) + '" title="A4 미리보기">👁️ 보기</button>' +
                '<button type="button" class="gr-act-btn" data-edit-sheet="' + esc(s.id) + '" title="제목·메모 수정">✏️ 이름</button>' +
                '<button type="button" class="gr-act-btn is-brand" data-reprint-sheet="' + esc(s.id) + '" title="재인쇄">🖨️ 재인쇄</button>' +
                '<button type="button" class="gr-act-btn is-danger" data-del-sheet="' + esc(s.id) + '" data-del-title="' + esc(s.title) + '" title="삭제">🗑️</button>' +
              '</div>' +
            '</div>'
          );
        }).join('');
      }
    } else {
      const countBySource = {
        all: activeNotesAll.length,
        paper_sheet: 0,
        math_bank_inapp: 0,
        math_world: 0
      };
      activeNotesAll.forEach(function (w) {
        const srcs = (Array.isArray(w.sources) && w.sources.length) ? w.sources : [w.source || 'paper_sheet'];
        if (srcs.indexOf('paper_sheet') !== -1) countBySource.paper_sheet++;
        if (srcs.indexOf('math_bank_inapp') !== -1) countBySource.math_bank_inapp++;
        if (srcs.indexOf('math_world') !== -1) countBySource.math_world++;
      });

      const notesBySource = MathBank.state.getWrongNotesForChild(child.id, {
        includeMastered: true,
        source: st.noteSource || 'all',
        sortBy: st.noteSort || 'recent'
      });

      const filtered = notesBySource.filter(function (w) {
        if (st.noteFilter === 'all') return w.status !== 'mastered';
        return w.status === st.noteFilter;
      });

      const activeInCurrentSource = notesBySource.filter(function (w) { return w.status !== 'mastered'; });
      const selectedNotes = filtered.filter(function (w) { return !!st.selectedNoteIds[w.id]; });

      const statusLabel = { wrong: '✕ 틀림', unsure: '△ 애매', reviewing: '1회 정답', mastered: '졸업' };
      const srcFilterTitle = st.noteSource === 'all' ? '오답' : ((SOURCE_META[st.noteSource] ? SOURCE_META[st.noteSource].full : '') + ' 오답');

      bodyHTML =
        '<div class="wn-filter-box">' +
          '<div class="st-chip-scroll">' +
            [
              ['all', '전체 (' + countBySource.all + ')'],
              ['paper_sheet', '🖨️ 학습지 (' + countBySource.paper_sheet + ')'],
              ['math_bank_inapp', '✏️ 인앱 (' + countBySource.math_bank_inapp + ')'],
              ['math_world', '🏔️ 수학월드 (' + countBySource.math_world + ')']
            ].map(function (p) {
              return '<button type="button" class="mb-chip' + ((st.noteSource || 'all') === p[0] ? ' is-selected' : '') + '" data-note-src="' + p[0] + '">' + p[1] + '</button>';
            }).join('') +
          '</div>' +
          '<div class="wn-filter-compact-row">' +
            '<select class="wn-mini-select" id="wn-status-select" aria-label="오답 상태 필터">' +
              [
                ['all', '상태: 진행 중 (' + activeInCurrentSource.length + ')'],
                ['wrong', '상태: ✕ 틀림만'],
                ['unsure', '상태: △ 애매만'],
                ['reviewing', '상태: 복습 중'],
                ['mastered', '상태: ✅ 졸업']
              ].map(function (p) {
                return '<option value="' + p[0] + '"' + (st.noteFilter === p[0] ? ' selected' : '') + '>' + p[1] + '</option>';
              }).join('') +
            '</select>' +
            '<select class="wn-mini-select" id="wn-sort-select" aria-label="오답 정렬">' +
              '<option value="recent"' + (st.noteSort !== 'wrongCount' ? ' selected' : '') + '>정렬: 🕒 최신순</option>' +
              '<option value="wrongCount"' + (st.noteSort === 'wrongCount' ? ' selected' : '') + '>정렬: 🔥 오답 많은순</option>' +
            '</select>' +
          '</div>' +
        '</div>' +
        (filtered.length > 0
          ? '<div class="wn-print-bar">' +
              '<button type="button" class="mb-btn-primary" id="wn-print-target" style="flex:1;">' +
                (selectedNotes.length > 0
                  ? ('🖨️ 선택한 ' + selectedNotes.length + '유형 오답 학습지 뽑기')
                  : ('🖨️ ' + srcFilterTitle + ' 집중 학습지 뽑기 (' + Math.min(filtered.length, activeInCurrentSource.length || filtered.length) + '유형)')) +
              '</button>' +
              (selectedNotes.length > 0
                ? '<button type="button" class="mb-btn-surface mb-btn-sm" id="wn-clear-sel">해제</button>'
                : '') +
            '</div>'
          : '') +
        (filtered.length
          ? filtered.map(function (w) {
              const stCls = 'is-' + (w.status || 'wrong');
              const wCnt = Number(w.wrongCount || 0);
              const uCnt = Number(w.unsureCount || 0);
              const isHighRepeat = wCnt >= 2;
              const cntParts = [];
              if (wCnt > 0) cntParts.push((isHighRepeat ? '🔥 ' : '') + '오답 ' + wCnt + '회');
              if (uCnt > 0) cntParts.push('애매 ' + uCnt + '회');
              const cntLabel = cntParts.length ? cntParts.join(' · ') : (w.status === 'unsure' ? '애매 1회' : '오답 1회');

              const topicBadge = w.kind === 'unit'
                ? ((resolveUnitLabel(w.unitId) || (w.grade + '학년 단원')) + ' · Lv.' + (w.level || 1))
                : ((w.isPrincipleDrill ? '원리연산 · ' : '연산 · ') + resolveCalcLabel(w.drillTopicId, w.isPrincipleDrill));
              const isChecked = !!st.selectedNoteIds[w.id];

              return (
                '<div class="wn-item-card' + (isChecked ? ' is-checked' : '') + (isHighRepeat ? ' is-repeat' : '') + '">' +
                  '<div class="wn-item-top">' +
                    '<label class="wn-check-wrap">' +
                      '<input type="checkbox" class="wn-chk" data-wn-chk="' + esc(w.id) + '"' + (isChecked ? ' checked' : '') + ' />' +
                      '<div class="wn-badges">' +
                        '<span class="wn-tag ' + stCls + '">' + (statusLabel[w.status] || '오답') + '</span>' +
                        '<span class="wn-tag is-unit">' + esc(topicBadge) + '</span>' +
                        renderNoteSourceBadges(w) +
                      '</div>' +
                    '</label>' +
                    '<div style="display:flex;gap:4px;flex-shrink:0;">' +
                      (w.status !== 'mastered'
                        ? '<button type="button" class="mb-btn-soft mb-btn-sm" data-wn-master="' + esc(w.id) + '" style="min-height:30px;padding:0 9px;font-size:12px;">졸업</button>'
                        : '<button type="button" class="mb-btn-surface mb-btn-sm" data-wn-reopen="' + esc(w.id) + '" style="min-height:30px;padding:0 9px;font-size:12px;">재등록</button>') +
                      '<button type="button" class="mb-btn-danger-soft mb-btn-sm" data-wn-del="' + esc(w.id) + '" style="min-height:30px;padding:0 8px;font-size:12px;">삭제</button>' +
                    '</div>' +
                  '</div>' +
                  '<button type="button" class="wn-card-body-btn" data-wn-detail="' + esc(w.id) + '">' +
                    '<div class="wn-prompt-txt">' + esc(stripHtml(w.prompt) || w.drillTopicId || '문항') + '</div>' +
                    '<div class="wn-ans-row">' +
                      '<span>정답: <b>' + esc(w.answer) + '</b></span>' +
                      '<span class="tnum ' + (isHighRepeat ? 'wn-repeat-cnt' : '') + '">' + cntLabel + ' · ' + formatMDHM(w.lastWrongAt) + '</span>' +
                    '</div>' +
                  '</button>' +
                '</div>'
              );
            }).join('')
          : '<div class="mb-card mb-empty-box"><div class="eb-ico">🎉</div>해당 조건의 오답이 없습니다.</div>');
    }

    container.innerHTML =
      '<div class="mb-seg">' +
        '<button type="button" class="mb-seg-btn' + (st.subTab === 'sheets' ? ' is-active' : '') + '" data-gr-sub="sheets">📋 인쇄 학습지 (' + sheetsAll.length + ')</button>' +
        '<button type="button" class="mb-seg-btn' + (st.subTab === 'notes' ? ' is-active' : '') + '" data-gr-sub="notes">📝 오답노트 (' + activeNotesAll.length + ')</button>' +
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

    container.querySelectorAll('[data-sh-flt]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        st.sheetFilter = btn.getAttribute('data-sh-flt') || 'all';
        persistLocalState();
        ctx.rerender();
      });
    });

    const searchInput = document.getElementById('gr-sheet-search');
    if (searchInput) {
      searchInput.addEventListener('input', function () {
        st.sheetSearch = searchInput.value || '';
        persistLocalState();
        ctx.rerender();
        const nextInp = document.getElementById('gr-sheet-search');
        if (nextInp) {
          nextInp.focus();
          try { nextInp.setSelectionRange(nextInp.value.length, nextInp.value.length); } catch (_) {}
        }
      });
    }

    container.querySelectorAll('[data-open-sheet]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        openSheetForGrading(btn.getAttribute('data-open-sheet'));
        ctx.rerender();
      });
    });

    container.querySelectorAll('[data-preview-sheet]').forEach(function (btn) {
      btn.addEventListener('click', function (e) {
        e.stopPropagation();
        const target = MathBank.state.getSheetById(btn.getAttribute('data-preview-sheet'));
        if (target) previewSavedSheet(target, child);
      });
    });

    container.querySelectorAll('[data-edit-sheet]').forEach(function (btn) {
      btn.addEventListener('click', function (e) {
        e.stopPropagation();
        const target = MathBank.state.getSheetById(btn.getAttribute('data-edit-sheet'));
        if (target) editSheetTitleAndMemo(target, ctx);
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

    container.querySelectorAll('[data-note-src]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        st.noteSource = btn.getAttribute('data-note-src') || 'all';
        st.selectedNoteIds = {};
        persistLocalState();
        ctx.rerender();
      });
    });

    const statusSel = document.getElementById('wn-status-select');
    if (statusSel) {
      statusSel.addEventListener('change', function () {
        st.noteFilter = statusSel.value || 'all';
        st.selectedNoteIds = {};
        persistLocalState();
        ctx.rerender();
      });
    }

    const sortSel = document.getElementById('wn-sort-select');
    if (sortSel) {
      sortSel.addEventListener('change', function () {
        st.noteSort = sortSel.value === 'wrongCount' ? 'wrongCount' : 'recent';
        persistLocalState();
        ctx.rerender();
      });
    }

    container.querySelectorAll('[data-wn-chk]').forEach(function (chk) {
      chk.addEventListener('change', function () {
        const nid = chk.getAttribute('data-wn-chk');
        if (chk.checked) st.selectedNoteIds[nid] = true;
        else delete st.selectedNoteIds[nid];
        persistLocalState();
        ctx.rerender();
      });
    });

    const clearSelBtn = document.getElementById('wn-clear-sel');
    if (clearSelBtn) {
      clearSelBtn.addEventListener('click', function () {
        st.selectedNoteIds = {};
        persistLocalState();
        ctx.rerender();
      });
    }

    container.querySelectorAll('[data-wn-detail]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const nid = btn.getAttribute('data-wn-detail');
        const hit = notesAll.find(function (w) { return w.id === nid; });
        if (hit) openWrongNoteDetailModal(hit, child, ctx);
      });
    });

    container.querySelectorAll('[data-wn-master]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const nid = btn.getAttribute('data-wn-master');
        delete st.selectedNoteIds[nid];
        MathBank.state.setWrongNoteStatus(nid, 'mastered');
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
        const nid = btn.getAttribute('data-wn-del');
        delete st.selectedNoteIds[nid];
        MathBank.state.removeWrongNote(nid);
        ctx.rerender();
      });
    });

    const printTargetBtn = document.getElementById('wn-print-target');
    if (printTargetBtn) {
      printTargetBtn.addEventListener('click', function () {
        const srcList = MathBank.state.getWrongNotesForChild(child.id, {
          includeMastered: st.noteFilter === 'mastered',
          source: st.noteSource || 'all',
          sortBy: st.noteSort || 'recent'
        }).filter(function (w) {
          if (st.noteFilter === 'all') return w.status !== 'mastered';
          return w.status === st.noteFilter;
        });

        const picked = srcList.filter(function (w) { return !!st.selectedNoteIds[w.id]; });
        const pool = picked.length ? picked : srcList;
        if (!pool.length) return;

        const srcPrefix = st.noteSource === 'paper_sheet'
          ? '학습지 오답'
          : (st.noteSource === 'math_bank_inapp'
            ? '인앱 오답'
            : (st.noteSource === 'math_world' ? '수학월드 오답' : '오답노트'));
        const title = picked.length
          ? ('[선택 ' + srcPrefix + '] ' + picked.length + '유형 집중 복습')
          : ('[' + srcPrefix + '] ' + child.grade + '학년 맞춤 복습지');

        const revRound = MathBank.engine.buildWrongNoteReviewSet(
          pool,
          Math.min(16, Math.max(6, pool.length * 2)),
          null,
          { grade: child.grade, title: title }
        );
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
