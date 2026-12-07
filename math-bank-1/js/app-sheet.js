/* js/app-sheet.js · A4 컬러 학습지 만들기 탭 */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  const A = MathBank._app;
  const S = A.state;

  function renderSheetBuilder() {
    const st = MathBank.state.get();
    const allWrong = st.wrongNotes || [];
    const isWrongSrc = S.sheetState.source === 'wrong';

    let rounds = [];
    let pdfPrefs = {
      includeConcept: S.sheetState.includeConcept,
      includeAnswers: S.sheetState.includeAnswers,
      explainMode: 'hard',
      showLevelBadge: true
    };
    let sidebarBlocksHTML = '';
    let emptyPreviewHTML = '<div class="empty-preview">난이도별 문항 수를 1개 이상 선택해 주세요.</div>';
    let toolbarTitle = '📄 A4 컬러 학습지 미리보기';

    if (isWrongSrc) {
      toolbarTitle = '📝 오답노트 유형 맞춤 학습지 미리보기';

      // 저장된 오답에서 범위 칩 생성 (전체 / 차시(활성 시) / 단원별 / 연산 드릴)
      const allReadyUnits = MathBank.curriculum.getReadyUnits();
      const scopeChips = [{ id: 'all', label: '전체 오답 (' + allWrong.length + ')' }];

      let lessonLabel = '';
      if (S.sheetState.wrongScope && S.sheetState.wrongScope.indexOf('lesson:') === 0) {
        const lid = S.sheetState.wrongScope.slice(7);
        const lMatches = allWrong.filter(function (w) { return w.lessonId === lid; });
        if (lMatches.length > 0) {
          let foundLesson = null;
          allReadyUnits.forEach(function (u) {
            (u.lessons || []).forEach(function (l) {
              if (l.id === lid) foundLesson = l;
            });
          });
          lessonLabel = foundLesson ? foundLesson.title : '선택 차시';
          scopeChips.push({ id: S.sheetState.wrongScope, label: '📌 ' + lessonLabel + ' (' + lMatches.length + ')' });
        } else {
          S.sheetState.wrongScope = 'all';
        }
      }

      function isDrillWrong(w) {
        return !!(w && (w.drillTopicId || !w.unitId));
      }

      allReadyUnits.forEach(function (u) {
        const cnt = allWrong.filter(function (w) { return !isDrillWrong(w) && w.unitId === u.id; }).length;
        if (cnt > 0) {
          scopeChips.push({ id: u.id, label: u.emoji + ' ' + u.shortTitle + ' (' + cnt + ')' });
        }
      });

      const drillWrongCnt = allWrong.filter(isDrillWrong).length;
      if (drillWrongCnt > 0) {
        scopeChips.push({ id: 'drill', label: '⚡ 연산 드릴 (' + drillWrongCnt + ')' });
      }

      function filterByScope(scope) {
        if (scope === 'all') return allWrong.slice();
        if (scope === 'drill') return allWrong.filter(isDrillWrong);
        if (scope && scope.indexOf('lesson:') === 0) {
          const lid = scope.slice(7);
          return allWrong.filter(function (w) { return w.lessonId === lid; });
        }
        return allWrong.filter(function (w) { return !isDrillWrong(w) && w.unitId === scope; });
      }

      let filteredWrong = filterByScope(S.sheetState.wrongScope);
      if (!filteredWrong.length && allWrong.length > 0) {
        S.sheetState.wrongScope = 'all';
        filteredWrong = allWrong.slice();
      }

      let wrongTitle = '오답노트 유형 맞춤 학습지';
      if (S.sheetState.wrongScope === 'drill') {
        wrongTitle = '연산 드릴 · 오답 유형 복습지';
      } else if (S.sheetState.wrongScope.indexOf('lesson:') === 0 && lessonLabel) {
        wrongTitle = lessonLabel + ' · 오답 유형 복습지';
      } else if (S.sheetState.wrongScope !== 'all') {
        const su = MathBank.curriculum.getUnit(S.sheetState.wrongScope);
        if (su) wrongTitle = su.shortTitle + ' · 오답 유형 복습지';
      }

      pdfPrefs = {
        includeConcept: false,
        includeAnswers: S.sheetState.includeAnswers,
        explainMode: S.sheetState.wrongExplainAll ? 'all' : 'hard',
        showLevelBadge: true
      };

      if (filteredWrong.length > 0) {
        rounds = MathBank.engine.buildWrongNoteMultiRoundBatch(
          filteredWrong,
          S.sheetState.wrongCountMode,
          S.sheetState.roundsCount,
          { seed: S.sheetState.seed, title: wrongTitle }
        );
      }

      const countChoices = ['exact', 8, 10, 12, 16, 20];
      emptyPreviewHTML =
        '<div class="empty-preview empty-wrong-preview">' +
          '<div class="ec-ico">📝</div>' +
          '<h3>아직 저장된 오답이 없어요!</h3>' +
          '<p>인앱에서 문제를 풀다 틀리거나 <b>[🤷 몰라요]</b>를 누르면<br/>여기에 자동으로 모여 <b>같은 유형 · 다른 숫자 PDF</b>로 만들 수 있어요.</p>' +
          '<div style="margin-top:14px;"><button class="btn btn-primary" id="sh-go-learn">📘 단원 학습하러 가기</button></div>' +
        '</div>';

      sidebarBlocksHTML = allWrong.length > 0
        ? '<div class="cs-block">' +
            '<div class="cs-label-row">' +
              '<span class="cs-label">1. 오답 범위 고르기</span>' +
              '<span class="total-badge rose">' + filteredWrong.length + '개 유형</span>' +
            '</div>' +
            '<p class="cs-mini-note">틀렸던 문제와 <b>같은 유형 · 다른 숫자</b>로 자동 변형 출제돼요.</p>' +
            '<div class="simple-chip-wrap">' +
              scopeChips.map(function (sc) {
                return '<button class="simple-chip sm' + (S.sheetState.wrongScope === sc.id ? ' active' : '') + '" data-sh-wscope="' + A.esc(sc.id) + '">' + A.esc(sc.label) + '</button>';
              }).join('') +
            '</div>' +
          '</div>' +

          '<div class="cs-block">' +
            '<div class="cs-label">2. 문항 수 (1회 기준)</div>' +
            '<div class="seg3">' +
              countChoices.map(function (c) {
                const active = S.sheetState.wrongCountMode === c;
                const lbl = c === 'exact' ? ('오답수(' + filteredWrong.length + ')') : (c + '문항');
                return '<button class="seg-btn' + (active ? ' active' : '') + '" data-sh-wcnt="' + c + '">' + lbl + '</button>';
              }).join('') +
            '</div>' +
          '</div>' +

          '<div class="cs-block cs-inline-opts">' +
            '<label class="inline-sel"><span>회차</span>' +
              '<select id="sh-rounds">' +
                [1, 2, 3, 4, 5, 6, 7].map(function (n) {
                  return '<option value="' + n + '"' + (S.sheetState.roundsCount === n ? ' selected' : '') + '>' + n + '회</option>';
                }).join('') +
              '</select>' +
            '</label>' +
            '<label class="chk-inline"><input type="checkbox" id="sh-wexp"' + (S.sheetState.wrongExplainAll ? ' checked' : '') + '/> 전체해설</label>' +
            '<label class="chk-inline"><input type="checkbox" id="sh-ans"' + (S.sheetState.includeAnswers ? ' checked' : '') + '/> 정답지</label>' +
            '<button class="btn btn-soft btn-sm" id="sh-reroll">🎲 새 숫자</button>' +
          '</div>'
        : '<div class="cs-block">' +
            '<div class="cs-empty-hint">아직 저장된 오답이 없어요.<br/>단원 학습에서 틀리거나 <b>[🤷 몰라요]</b>를 누른 문제가 여기에 모여요.</div>' +
          '</div>';
    } else {
      const firstUnitObj = S.sheetState.unitIds.length ? MathBank.curriculum.getUnit(S.sheetState.unitIds[0]) : null;
      const hasInCurrentSem = S.sheetState.unitIds.some(function (uid) {
        const u = MathBank.curriculum.getUnit(uid);
        return u && u.semester === S.sheetState.semester;
      });
      if (firstUnitObj && !hasInCurrentSem) {
        S.sheetState.semester = firstUnitObj.semester;
      }
      const readyUnits = MathBank.curriculum.getReadyUnits(S.sheetState.semester);
      const totalQ = A.sumCounts(S.sheetState.counts);

      const singleUnit = S.sheetState.unitIds.length === 1
        ? MathBank.curriculum.getUnit(S.sheetState.unitIds[0])
        : null;

      const lessonIds = (singleUnit && S.sheetState.lessonId && S.sheetState.lessonId !== 'all')
        ? [S.sheetState.lessonId]
        : null;

      rounds = totalQ > 0
        ? MathBank.engine.buildMultiRoundBatch({
            seed: S.sheetState.seed,
            unitIds: S.sheetState.unitIds,
            lessonIds: lessonIds,
            counts: Object.assign({}, S.sheetState.counts),
            layout: 'workbook',
            includeConcept: S.sheetState.includeConcept
          }, S.sheetState.roundsCount)
        : [];

      const unitChips = readyUnits.map(function (u) {
        const on = S.sheetState.unitIds.indexOf(u.id) !== -1;
        return '<button class="simple-chip' + (on ? ' active' : '') + '" data-sh-unit="' + u.id + '">' + u.emoji + ' ' + A.esc(u.shortTitle) + '</button>';
      }).join('');

      const lessonSel = singleUnit && singleUnit.lessons && singleUnit.lessons.length
        ? '<select class="clean-select" id="sh-lesson">' +
            '<option value="all"' + (S.sheetState.lessonId === 'all' ? ' selected' : '') + '>단원 전체</option>' +
            singleUnit.lessons.map(function (l) {
              return '<option value="' + l.id + '"' + (S.sheetState.lessonId === l.id ? ' selected' : '') + '>' + l.order + '차시. ' + A.esc(l.title) + '</option>';
            }).join('') +
          '</select>'
        : '';

      const presetRow = MathBank.curriculum.PRESETS.map(function (p) {
        const active = p.counts[1] === S.sheetState.counts[1] &&
          p.counts[2] === S.sheetState.counts[2] &&
          p.counts[3] === S.sheetState.counts[3] &&
          p.counts[4] === S.sheetState.counts[4];
        return '<button class="simple-chip sm' + (active ? ' active' : '') + '" data-sh-preset="' + p.id + '">' + p.emoji + ' ' + A.esc(p.name) + '</button>';
      }).join('');

      const steppers = MathBank.curriculum.LEVELS.map(function (lvl) {
        const v = Number(S.sheetState.counts[lvl.id] || 0);
        return (
          '<div class="clean-stepper" style="--l-main:' + lvl.color + ';--l-soft:' + lvl.soft + ';--l-dark:' + lvl.dark + ';">' +
            '<span class="cs-lvl-name">' + (lvl.id === 4 ? '★심화' : lvl.name) + '</span>' +
            '<div class="cs-step-btns">' +
              '<button class="s-btn" data-s-lvl="' + lvl.id + '" data-s-d="-1">−</button>' +
              '<input type="number" min="0" max="30" class="s-inp" data-s-inp="' + lvl.id + '" value="' + v + '"/>' +
              '<button class="s-btn" data-s-lvl="' + lvl.id + '" data-s-d="1">+</button>' +
            '</div>' +
          '</div>'
        );
      }).join('');

      sidebarBlocksHTML =
        '<div class="cs-block">' +
          '<div class="cs-label">1. 학기 · 단원 고르기</div>' +
          '<div class="seg2">' +
            '<button class="seg-btn' + (S.sheetState.semester === '1-1' ? ' active' : '') + '" data-sh-sem="1-1">1학년 1학기</button>' +
            '<button class="seg-btn' + (S.sheetState.semester === '1-2' ? ' active' : '') + '" data-sh-sem="1-2">1학년 2학기</button>' +
          '</div>' +
          '<div class="simple-chip-wrap">' + unitChips + '</div>' +
          lessonSel +
        '</div>' +

        '<div class="cs-block">' +
          '<div class="cs-label-row">' +
            '<span class="cs-label">2. 난이도별 문항 수</span>' +
            '<span class="total-badge' + (totalQ === 0 ? ' zero' : '') + '">총 ' + totalQ + '문항</span>' +
          '</div>' +
          '<div class="simple-chip-wrap">' + presetRow + '</div>' +
          '<div class="clean-stepper-grid">' + steppers + '</div>' +
        '</div>' +

        '<div class="cs-block cs-inline-opts">' +
          '<label class="inline-sel"><span>회차</span>' +
            '<select id="sh-rounds">' +
              [1, 2, 3, 4, 5, 6, 7].map(function (n) {
                return '<option value="' + n + '"' + (S.sheetState.roundsCount === n ? ' selected' : '') + '>' + n + '회</option>';
              }).join('') +
            '</select>' +
          '</label>' +
          '<label class="chk-inline"><input type="checkbox" id="sh-concept"' + (S.sheetState.includeConcept ? ' checked' : '') + '/> 개념박스</label>' +
          '<label class="chk-inline"><input type="checkbox" id="sh-ans"' + (S.sheetState.includeAnswers ? ' checked' : '') + '/> 정답지</label>' +
          '<button class="btn btn-soft btn-sm" id="sh-reroll">🎲 새 숫자</button>' +
        '</div>';
    }

    const previewHTML = rounds.length
      ? MathBank.pdfSheet.renderBatchHTML(rounds, st.profile, pdfPrefs)
      : emptyPreviewHTML;
    const totalSheets = (previewHTML.match(/class="a4-sheet /g) || []).length;

    A.appRoot.innerHTML =
      '<div class="page-shell">' +
        A.renderTopNav() +
        '<div class="clean-studio-grid">' +
          '<aside class="clean-sidebar">' +
            '<div class="cs-head">' +
              '<h1>🖨️ 학습지 만들기</h1>' +
              '<p>단원별 학습지와 오답노트 유형 복습지를 A4 PDF로 제작해요.</p>' +
            '</div>' +

            '<div class="seg2 sh-src-tabs">' +
              '<button class="seg-btn' + (!isWrongSrc ? ' active' : '') + '" data-sh-src="curriculum">📘 단원별 학습지</button>' +
              '<button class="seg-btn' + (isWrongSrc ? ' active is-rose' : '') + '" data-sh-src="wrong">📝 오답노트 유형' + (allWrong.length ? ' (' + allWrong.length + ')' : '') + '</button>' +
            '</div>' +

            sidebarBlocksHTML +

            '<div class="cs-cta">' +
              '<button class="btn btn-primary btn-lg btn-block" id="sh-print" ' + (!rounds.length ? 'disabled' : '') + '>🖨️ A4 컬러 PDF 저장 (' + totalSheets + '쪽)</button>' +
              '<button class="btn btn-success btn-lg btn-block" id="sh-play" ' + (!rounds.length ? 'disabled' : '') + '>📱 인앱에서 바로 풀기</button>' +
            '</div>' +
          '</aside>' +

          '<section class="studio-preview-pane">' +
            '<div class="preview-toolbar">' +
              '<span><b>' + toolbarTitle + '</b> · 총 ' + totalSheets + '쪽</span>' +
              '<div class="ptb-right">' +
                (rounds.length ? A.renderPreviewZoomToggle() : '') +
                (rounds.length ? '<button class="btn btn-gold btn-sm" id="sh-parent-ans">👩‍👧 부모 확인용 정답표</button>' : '') +
                '<span class="ptb-tip">인쇄 시 [PDF로 저장] · [배경 그래픽 켜기]</span>' +
              '</div>' +
            '</div>' +
            '<div class="preview-paper-stream" id="preview-stream">' + previewHTML + '</div>' +
          '</section>' +
        '</div>' +
      '</div>';

    A.bindTopNav();
    A.bindPreviewZoom();

    A.appRoot.querySelectorAll('[data-sh-src]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const nextSrc = btn.getAttribute('data-sh-src');
        if (nextSrc === S.sheetState.source) return;
        MathBank.sound.playTap();
        S.sheetState.source = nextSrc;
        S.sheetState.seed = MathBank.prng.makeCode(nextSrc === 'wrong' ? 'REV' : 'WB');
        renderSheetBuilder();
      });
    });

    const goLearnBtn = document.getElementById('sh-go-learn');
    if (goLearnBtn) {
      goLearnBtn.addEventListener('click', function () {
        MathBank.sound.playTap();
        S.currentView = 'learn';
        A.render();
      });
    }

    A.appRoot.querySelectorAll('[data-sh-wscope]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        MathBank.sound.playTap();
        S.sheetState.wrongScope = btn.getAttribute('data-sh-wscope') || 'all';
        S.sheetState.seed = MathBank.prng.makeCode('REV');
        renderSheetBuilder();
      });
    });

    A.appRoot.querySelectorAll('[data-sh-wcnt]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        MathBank.sound.playTap();
        const raw = btn.getAttribute('data-sh-wcnt');
        S.sheetState.wrongCountMode = raw === 'exact' ? 'exact' : (Number(raw) || 8);
        renderSheetBuilder();
      });
    });

    const wExpChk = document.getElementById('sh-wexp');
    if (wExpChk) {
      wExpChk.addEventListener('change', function (e) {
        S.sheetState.wrongExplainAll = e.target.checked;
        renderSheetBuilder();
      });
    }

    A.appRoot.querySelectorAll('[data-sh-sem]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const sem = btn.getAttribute('data-sh-sem');
        if (sem === S.sheetState.semester) return;
        MathBank.sound.playTap();
        S.sheetState.semester = sem;
        const list = MathBank.curriculum.getReadyUnits(sem);
        S.sheetState.unitIds = list.length ? [list[0].id] : ['1-1-u1'];
        S.sheetState.lessonId = 'all';
        renderSheetBuilder();
      });
    });

    A.appRoot.querySelectorAll('[data-sh-unit]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        MathBank.sound.playTap();
        const uid = btn.getAttribute('data-sh-unit');
        const idx = S.sheetState.unitIds.indexOf(uid);
        if (idx >= 0) {
          if (S.sheetState.unitIds.length > 1) S.sheetState.unitIds.splice(idx, 1);
        } else {
          S.sheetState.unitIds.push(uid);
        }
        S.sheetState.lessonId = 'all';
        renderSheetBuilder();
      });
    });

    const lEl = document.getElementById('sh-lesson');
    if (lEl) {
      lEl.addEventListener('change', function () {
        S.sheetState.lessonId = lEl.value;
        renderSheetBuilder();
      });
    }

    A.appRoot.querySelectorAll('[data-sh-preset]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        MathBank.sound.playTap();
        const p = MathBank.curriculum.PRESETS.find(function (x) { return x.id === btn.getAttribute('data-sh-preset'); });
        if (p) {
          S.sheetState.counts = Object.assign({}, p.counts);
          S.sheetState.includeConcept = p.includeConcept;
          renderSheetBuilder();
        }
      });
    });

    A.appRoot.querySelectorAll('[data-s-lvl]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        MathBank.sound.playPop();
        const lvl = Number(btn.getAttribute('data-s-lvl'));
        const d = Number(btn.getAttribute('data-s-d'));
        S.sheetState.counts[lvl] = Math.max(0, Math.min(30, (Number(S.sheetState.counts[lvl]) || 0) + d));
        renderSheetBuilder();
      });
    });

    A.appRoot.querySelectorAll('[data-s-inp]').forEach(function (inp) {
      inp.addEventListener('change', function () {
        const lvl = Number(inp.getAttribute('data-s-inp'));
        S.sheetState.counts[lvl] = Math.max(0, Math.min(30, Math.floor(Number(inp.value) || 0)));
        renderSheetBuilder();
      });
    });

    const roundsSel = document.getElementById('sh-rounds');
    if (roundsSel) {
      roundsSel.addEventListener('change', function (e) {
        S.sheetState.roundsCount = Number(e.target.value) || 1;
        renderSheetBuilder();
      });
    }
    const conceptChk = document.getElementById('sh-concept');
    if (conceptChk) {
      conceptChk.addEventListener('change', function (e) {
        S.sheetState.includeConcept = e.target.checked;
        renderSheetBuilder();
      });
    }
    const ansChk = document.getElementById('sh-ans');
    if (ansChk) {
      ansChk.addEventListener('change', function (e) {
        S.sheetState.includeAnswers = e.target.checked;
        renderSheetBuilder();
      });
    }
    const rerollBtn = document.getElementById('sh-reroll');
    if (rerollBtn) {
      rerollBtn.addEventListener('click', function () {
        MathBank.sound.playPop();
        S.sheetState.seed = MathBank.prng.makeCode(isWrongSrc ? 'REV' : 'WB');
        renderSheetBuilder();
      });
    }

    const parentAnsBtn = document.getElementById('sh-parent-ans');
    if (parentAnsBtn) {
      parentAnsBtn.addEventListener('click', function () {
        if (!rounds.length) return;
        MathBank.sound.playTap();
        A.openParentAnswerModal(rounds, pdfPrefs);
      });
    }

    document.getElementById('sh-print').addEventListener('click', function () {
      if (!rounds.length) return;
      MathBank.sound.playTap();
      MathBank.pdfSheet.triggerPrint(rounds, st.profile, pdfPrefs);
    });

    document.getElementById('sh-play').addEventListener('click', function () {
      if (!rounds.length) return;
      MathBank.sound.playTap();
      MathBank.state.clearSession('standalone:sheet');
      A.launchTrackedStandaloneQuiz({
        sessionKey: 'standalone:sheet',
        roundSet: rounds[0],
        mode: isWrongSrc ? 'wrong' : 'bank',
        returnView: isWrongSrc ? 'wrong' : 'learn',
        doneLabel: isWrongSrc ? '오답 노트로 ➜' : '단원 학습으로 ➜',
        onOpenPDF: function () { A.openSheetWithParentGate(); }
      });
    });
  }


  A.renderSheetBuilder = renderSheetBuilder;
})(window);
