/* =========================================================
   js/practice.js · v2 5단계 연산 트레이너 (1단계 원리 · 2단계 4지선다 · 3단계 여러 방법 비교 · 4단계 익힘 놀이)
   ========================================================= */
(function (global) {
  'use strict';
  const SemApp = (global.SemApp = global.SemApp || {});

  /* 토도수학 3×4 도킹 계산기 패드 (영상 2:08 · Stitch ② 음계 팝 연동) */
  function renderKeypadHTML(mode) {
    if (mode === 'compare') {
      return (
        '<div class="tm-calc-dock">' +
          '<div style="font-size:12px;font-weight:800;color:#CBD5E1;text-align:center;">알맞은 기호를 고르세요</div>' +
          '<div class="tm-calc-grid">' +
            '<button class="tm-calc-key" data-key="<">&lt;</button>' +
            '<button class="tm-calc-key" data-key="=">=</button>' +
            '<button class="tm-calc-key" data-key=">">&gt;</button>' +
          '</div>' +
          '<button class="tm-calc-key ok" style="width:100%;" data-key="submit">✓ 정답 확인</button>' +
        '</div>'
      );
    }
    if (mode === 'confirm-only') {
      return (
        '<div class="tm-calc-dock">' +
          '<div style="font-size:12px;font-weight:800;color:#CBD5E1;text-align:center;">노트에서 카드를 누른 뒤 확인하세요</div>' +
          '<button class="tm-calc-key del" style="width:100%;" data-key="clear">↩ 다시 고르기</button>' +
          '<button class="tm-calc-key ok" style="width:100%;min-height:64px;" data-key="submit">✓ 정답 확인</button>' +
        '</div>'
      );
    }
    return (
      '<div class="tm-calc-dock">' +
        '<div class="tm-calc-grid">' +
          [7, 8, 9, 4, 5, 6, 1, 2, 3].map(function (n) {
            return '<button class="tm-calc-key" data-key="' + n + '">' + n + '</button>';
          }).join('') +
          '<button class="tm-calc-key del" data-key="del">⌫</button>' +
          '<button class="tm-calc-key" data-key="0">0</button>' +
          '<button class="tm-calc-key ok" data-key="submit">✓</button>' +
        '</div>' +
      '</div>'
    );
  }

  function renderDartSVG(target, slices, selectedIndices) {
    const cx = 120, cy = 120, r = 104, rIn = 34;
    let paths = '';
    for (let i = 0; i < 6; i++) {
      const a0 = (-90 + i * 60) * Math.PI / 180;
      const a1 = (-90 + (i + 1) * 60) * Math.PI / 180;
      const x1 = cx + r * Math.cos(a0), y1 = cy + r * Math.sin(a0);
      const x2 = cx + r * Math.cos(a1), y2 = cy + r * Math.sin(a1);
      const midA = (a0 + a1) / 2;
      const tx = cx + 68 * Math.cos(midA), ty = cy + 68 * Math.sin(midA);
      const isSel = selectedIndices.indexOf(i) !== -1;
      const fill = isSel ? '#3B82F6' : (i % 2 === 0 ? '#FFFFFF' : '#FCE7F3');
      const txtFill = isSel ? '#FFFFFF' : '#1E293B';
      paths +=
        '<g class="dart-slice" data-slice="' + i + '">' +
          '<path d="M ' + cx + ' ' + cy + ' L ' + x1.toFixed(1) + ' ' + y1.toFixed(1) + ' A ' + r + ' ' + r + ' 0 0 1 ' + x2.toFixed(1) + ' ' + y2.toFixed(1) + ' Z" fill="' + fill + '" stroke="#F472B6" stroke-width="2.5"/>' +
          '<text x="' + tx.toFixed(1) + '" y="' + (ty + 7).toFixed(1) + '" text-anchor="middle" font-size="22" font-weight="900" fill="' + txtFill + '">' + slices[i] + '</text>' +
        '</g>';
    }
    return (
      '<svg class="dart-svg" viewBox="0 0 240 240">' +
        paths +
        '<circle cx="120" cy="120" r="' + rIn + '" fill="#EC4899" stroke="#FFFFFF" stroke-width="4"/>' +
        '<text x="120" y="129" text-anchor="middle" font-size="26" font-weight="900" fill="#FFFFFF">' + target + '</text>' +
      '</svg>'
    );
  }

  /* =========================================================
     1단계: 만지며 원리 보기 (타이핑 없음 · 한국어 음성 안내)
     ========================================================= */
  function renderLabSession(container, unitId, onExit) {
    const unit = SemApp.curriculum.getUnit(unitId);
    SemApp.state.setCurrentUnit(unitId);

    const introSpeech = '1단계 원리 놀이! ' + unit.title + '. ' + unit.summary;
    if (SemApp.speech) SemApp.speech.speak(introSpeech);

    container.innerHTML =
      '<div class="tm-dark-shell">' +
        '<header class="tm-dark-header">' +
          '<div class="tm-dark-left">' +
            '<button class="tm-back-circle" id="lab-back-btn" title="나가기">‹</button>' +
            '<span class="tm-crumb">원리 탐험 &gt; ' + unit.title + '</span>' +
          '</div>' +
          '<div class="tm-dark-actions">' +
            '<button class="tm-dark-btn yellow" id="lab-tts-btn">🔊 듣기</button>' +
          '</div>' +
        '</header>' +
        '<div style="flex:1;background:#EFF6FF;padding:12px 14px 20px;">' +
          '<div style="max-width:860px;margin:0 auto;display:flex;flex-direction:column;gap:12px;">' +
            '<div class="card" style="padding:14px;">' +
              '<div style="display:flex;align-items:center;gap:10px;margin-bottom:10px;">' +
                '<div class="clay-badge-circle" style="width:52px;height:52px;flex-shrink:0;"><img src="assets/img/penguin-3d.jpg" alt="펭귄" class="clay-img" style="width:46px;height:46px;"/></div>' +
                '<div>' +
                  '<span class="pill pill-' + unit.color + '">' + unit.chapterName + ' · ' + unit.textbookPages + '</span>' +
                  '<div style="font-size:14px;font-weight:800;color:#334155;margin-top:2px;">' + unit.summary + '</div>' +
                '</div>' +
              '</div>' +
              '<div id="lab-mount"></div>' +
            '</div>' +
            '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">' +
              '<button class="btn btn-gold btn-block" id="lab-complete-btn">🌟 1단계 완료!</button>' +
              '<button class="btn btn-success btn-block" id="lab-next-stage-btn">⚽ 2단계 연산 축구 →</button>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>';

    SemApp.labs.mountLab(container.querySelector('#lab-mount'), unit.labType, unit.sampleLab);

    container.querySelector('#lab-tts-btn').addEventListener('click', function () {
      if (SemApp.speech) SemApp.speech.speak(introSpeech, true);
    });
    container.querySelector('#lab-back-btn').addEventListener('click', function () {
      if (SemApp.speech) SemApp.speech.stop();
      SemApp.sound.playTap();
      onExit('home');
    });
    container.querySelector('#lab-complete-btn').addEventListener('click', function () {
      SemApp.state.completeStage(unitId, 0, 0);
      SemApp.sound.playStamp();
      SemApp.sound.burstConfetti(28);
      if (SemApp.speech) SemApp.speech.speak('우와! 1단계 원리 놀이를 멋지게 끝냈어!');
      SemApp.app.showToast('🌟 1단계 원리 놀이를 완료했어요!');
      onExit('home');
    });
    container.querySelector('#lab-next-stage-btn').addEventListener('click', function () {
      SemApp.state.completeStage(unitId, 0, 10);
      SemApp.sound.playCorrect();
      SemApp.sound.burstConfetti(20);
      onExit('next-stage', unitId, 'stage2-choice');
    });
  }

  /* =========================================================
     2~4단계 통합 문제 풀이 세션 + 단원평가(unit-exam / exam-retry)
     mode: 'stage2-choice' | 'stage3-compare' | 'stage4-workbook' | 'wrong-review' | 'unit-exam' | 'exam-retry'
     ========================================================= */
  function renderPracticeSession(container, opts, onFinish) {
    const unitId = opts.unitId || 'u3-1';
    const mode = opts.mode || 'stage4-workbook';
    const isExam = mode === 'unit-exam' || mode === 'exam-retry';
    const examDef = isExam ? (opts.examDef || SemApp.exam.getExam(opts.examId)) : null;
    const unit = SemApp.curriculum.getUnit(unitId);

    let compareBundle = null;
    let problems = [];
    let stageIndex = 3; // default stage 4 (idx 3)

    if (mode === 'unit-exam') {
      stageIndex = -1;
      problems = (opts.customProblems && opts.customProblems.length)
        ? opts.customProblems
        : SemApp.exam.buildExamProblems(examDef.id);
    } else if (mode === 'exam-retry') {
      stageIndex = -1;
      problems = (opts.customProblems && opts.customProblems.length)
        ? opts.customProblems
        : SemApp.exam.buildExamProblems(examDef.id);
    } else if (mode === 'stage2-choice') {
      stageIndex = 1;
      problems = SemApp.generator.generateStage2Choices(unitId, 4);
    } else if (mode === 'stage3-compare') {
      stageIndex = 2;
      compareBundle = SemApp.generator.generateStage3Compare(unitId);
      problems = compareBundle.steps;
    } else if (mode === 'wrong-review') {
      stageIndex = -1;
      const p = SemApp.state.getActiveProfile();
      const notes = (p && p.wrongNotes) ? p.wrongNotes.slice(0, 6) : [];
      problems = notes.map(function (n) {
        const fresh = SemApp.generator.generateProblem(n.unitId);
        if (n.simpleReplay && typeof n.answer === 'number') {
          return {
            unitId: n.unitId,
            type: 'simple-input',
            typeLabel: '오답 다시 풀기',
            prompt: n.prompt || '지난번에 틀렸던 문제를 다시 풀어 보세요!',
            visualText: n.expr,
            answer: n.answer,
            expr: n.expr,
            hint: n.hint || '원리를 떠올리며 차근차근 다시 계산해 보세요.',
            signature: n.signature,
            fromWrongNoteId: n.id
          };
        }
        fresh.fromWrongNoteId = n.id;
        return fresh;
      });
      if (!problems.length) problems = SemApp.generator.generateSession(unitId, 5);
    } else {
      stageIndex = 3;
      const focusedType = opts.forcedType || SemApp.state.getFocusedProblemType();
      problems = SemApp.generator.generateSession(unitId, opts.count || 5, focusedType);
    }

    let autoNextTimer = null;
    function clearAutoNext() {
      if (autoNextTimer) { clearTimeout(autoNextTimer); autoNextTimer = null; }
    }

    const session = {
      idx: 0,
      correctCount: 0,
      results: [],
      done: false,
      votingMethod: false,
      votedLabel: null,
      pState: null
    };

    function initProblemState(prob) {
      const ps = {
        checked: false,
        isCorrect: false,
        showHint: false,
        activeSlot: 'main',
        values: { main: '' },
        stratIdx: 0,
        selectedSlices: [],
        selectedCards: [],
        selectedChoice: null
      };

      if (prob.type === 'horizontal-strategy') {
        const st = prob.strategies[0];
        ps.values = {};
        if (st) {
          st.steps.forEach(function (_, i) { ps.values['s' + i] = ''; });
          ps.activeSlot = 's0';
        }
      } else if (prob.type === 'vertical-calc') {
        ps.values = { cH: '', cT: '', bT: '', bO: '', aH: '', aT: '', aO: '' };
        ps.activeSlot = 'aO';
      } else if (prob.type === 'pyramid' || prob.type === 'three-calc') {
        ps.values = { mid: '', main: '' };
        ps.activeSlot = 'mid';
      } else if (prob.type === 'vertical-cards') {
        ps.values = { topO: null, botT: null };
        ps.activeSlot = 'topO';
      } else if (prob.type === 'find-error') {
        ps.values = { main: '' };
        ps.selectedChoice = null;
        ps.activeSlot = 'main';
      }
      return ps;
    }

    function speakCurrentProblem() {
      const prob = problems[session.idx];
      if (prob && SemApp.speech) {
        SemApp.speech.speak(prob.prompt);
      }
    }

    session.pState = initProblemState(problems[0]);
    speakCurrentProblem();

    function openLabPopup(prob) {
      const pUnit = SemApp.curriculum.getUnit(prob.unitId);
      const initData = Object.assign({}, pUnit.sampleLab || {});
      if (prob.a != null && prob.b != null) { initData.a = prob.a; initData.b = prob.b; }
      if (prob.total != null && prob.partA != null) { initData.total = prob.total; initData.partA = prob.partA; }
      if (prob.per != null && prob.grp != null) {
        initData.perGroup = prob.per; initData.groups = prob.grp; initData.total = prob.per * prob.grp;
      }
      SemApp.app.openModal('💡 원리 교구로 직접 확인해요!', '<div id="popup-lab-mount"></div>', function (modalEl) {
        SemApp.labs.mountLab(modalEl.querySelector('#popup-lab-mount'), pUnit.labType, initData);
      });
    }

    function handleKey(key) {
      if (session.done || session.votingMethod) return;
      const prob = problems[session.idx];
      const ps = session.pState;
      if (ps.checked) {
        if (key === 'submit') nextProblem();
        return;
      }
      if (key === 'submit') { checkCurrent(); return; }

      SemApp.sound.playTap();
      if (key === 'clear') {
        ps.selectedSlices = [];
        ps.selectedCards = [];
        if (prob.type === 'vertical-cards') { ps.values.topO = null; ps.values.botT = null; ps.activeSlot = 'topO'; }
        draw();
        return;
      }
      if (prob.type === 'compare') {
        if (key === '<' || key === '=' || key === '>') { ps.values.main = key; draw(); }
        return;
      }

      const slot = ps.activeSlot;
      if (!slot || ps.values[slot] === undefined) return;
      if (key === 'del') {
        if (SemApp.sound.playSoftWoodPop) SemApp.sound.playSoftWoodPop();
        ps.values[slot] = String(ps.values[slot]).slice(0, -1);
        draw();
        return;
      }
      if (/^[0-9]$/.test(key)) {
        if (SemApp.sound.playDigitPop) SemApp.sound.playDigitPop(key);
        const cur = String(ps.values[slot] || '');
        const maxLen = (prob.type === 'vertical-calc') ? (slot === 'bO' ? 2 : 1) : 4;
        if (cur.length < maxLen) {
          ps.values[slot] = cur + key;
          if (prob.type === 'vertical-calc') {
            if (slot === 'aO') ps.activeSlot = 'aT';
            else if (slot === 'aT' && prob.vertical.hasHundreds) ps.activeSlot = 'aH';
          }
          draw();
        }
      }
    }

    function checkCurrent(directChoiceVal) {
      const prob = problems[session.idx];
      const ps = session.pState;
      let ok = false;

      if (prob.type === 'stage2-choice') {
        ps.selectedChoice = directChoiceVal;
        ok = Number(directChoiceVal) === Number(prob.answer);
      } else if (prob.type === 'horizontal-strategy') {
        const st = prob.strategies[ps.stratIdx];
        ok = st.steps.every(function (step, i) { return Number(ps.values['s' + i]) === step.blank; });
      } else if (prob.type === 'vertical-calc') {
        const v = prob.vertical;
        const userAns = (v.hasHundreds ? Number(ps.values.aH || 0) * 100 : 0) +
                        Number(ps.values.aT || 0) * 10 + Number(ps.values.aO || 0);
        const ansFilled = ps.values.aO !== '' && (v.answer < 10 || ps.values.aT !== '') && (!v.hasHundreds || ps.values.aH !== '');
        ok = ansFilled && userAns === v.answer;
      } else if (prob.type === 'dart-sum' || prob.type === 'dart-diff') {
        if (ps.selectedSlices.length === 2) {
          const v1 = prob.slices[ps.selectedSlices[0]];
          const v2 = prob.slices[ps.selectedSlices[1]];
          ok = prob.op === '+' ? (v1 + v2 === prob.target) : (Math.abs(v1 - v2) === prob.target);
        }
      } else if (prob.type === 'card-target') {
        if (ps.selectedCards.length === 2) {
          const c1 = prob.cards[ps.selectedCards[0]];
          const c2 = prob.cards[ps.selectedCards[1]];
          ok = prob.op === '+' ? (c1 + c2 === prob.target) : (c1 - c2 === prob.target);
        }
      } else if (prob.type === 'pyramid' || prob.type === 'three-calc') {
        ok = Number(ps.values.mid) === prob.midAnswer && Number(ps.values.main) === prob.answer;
      } else if (prob.type === 'vertical-cards') {
        if (ps.values.topO !== null && ps.values.botT !== null) {
          const topNum = prob.topT * 10 + prob.cards[ps.values.topO];
          const botNum = prob.cards[ps.values.botT] * 10 + prob.botO;
          const res = prob.op === '+' ? (topNum + botNum) : (topNum - botNum);
          ok = res === prob.result;
        }
      } else if (prob.type === 'find-error') {
        ok = ps.selectedChoice === prob.correctReasonIndex && Number(ps.values.main) === prob.answer;
      } else if (prob.type === 'choice') {
        ok = ps.selectedChoice === prob.answer;
      } else if (prob.type === 'compare') {
        ok = ps.values.main === prob.answer;
      } else {
        ok = ps.values.main !== '' && Number(ps.values.main) === prob.answer;
      }

      ps.checked = true;
      ps.isCorrect = ok;
      session.results.push({
        num: session.idx + 1,
        typeLabel: prob.typeLabel,
        expr: prob.expr || prob.prompt,
        ok: ok,
        prob: prob
      });
      if (ok) {
        session.correctCount++;
        SemApp.sound.playCorrect();
        SemApp.sound.burstConfetti(16);
        if (SemApp.speech) SemApp.speech.speak('정답이야!');
        if (SemApp.state.isAutoAdvance()) {
          clearAutoNext();
          autoNextTimer = setTimeout(function () {
            if (document.body.contains(container) && !session.done) {
              nextProblem();
            }
          }, 850);
        }
      } else {
        SemApp.sound.playWrong();
        if (SemApp.speech) SemApp.speech.speak('아쉬워! 다시 확인해 볼까?');
      }

      SemApp.state.recordAnswer(prob.unitId, ok, {
        id: 'wn_' + Date.now() + '_' + Math.floor(Math.random() * 999),
        unitId: prob.unitId,
        type: prob.type,
        prompt: prob.prompt,
        expr: prob.expr,
        answer: prob.answer,
        hint: prob.hint,
        signature: prob.signature,
        simpleReplay: typeof prob.answer === 'number',
        fromWrongNoteId: prob.fromWrongNoteId
      });

      draw();
    }

    function finalizeSession() {
      session.done = true;
      const pct = Math.round((session.correctCount / problems.length) * 100);
      if (mode === 'unit-exam' && examDef) {
        SemApp.state.recordExamResult({
          examId: examDef.id,
          title: examDef.title,
          score: pct,
          correct: session.correctCount,
          total: problems.length,
          details: session.results.map(function (r) {
            return { num: r.num, typeLabel: r.typeLabel, expr: r.expr, ok: r.ok };
          })
        });
      } else if (!isExam) {
        if (stageIndex >= 0) SemApp.state.completeStage(unitId, stageIndex, 0);
        else SemApp.state.completeDailyStep('practice', unitId, 0);
      }
      SemApp.sound.playVictory();
      SemApp.sound.burstConfetti(32);
      if (SemApp.speech) {
        SemApp.speech.speak(isExam
          ? ('단원평가를 마쳤어요! 점수는 ' + pct + '점이에요!')
          : '와아! 이번 단계를 멋지게 끝냈어요!');
      }
      session.summary = { score: pct };
      draw();
    }

    function nextProblem() {
      clearAutoNext();
      SemApp.sound.playTap();
      if (session.idx + 1 >= problems.length) {
        if (mode === 'stage3-compare' && compareBundle && compareBundle.isSameExprCompare && !session.votingMethod) {
          session.votingMethod = true;
          if (SemApp.speech) SemApp.speech.speak('똑같은 문제를 여러 방법으로 풀어봤어! 어떤 방법이 제일 쉬웠니?');
          draw();
          return;
        }
        finalizeSession();
      } else {
        session.idx++;
        session.pState = initProblemState(problems[session.idx]);
        speakCurrentProblem();
        draw();
      }
    }

    function swapSameTypeProblem() {
      clearAutoNext();
      SemApp.sound.playTap();
      const cur = problems[session.idx];
      if (!cur) return;
      if (mode === 'stage2-choice') {
        const fresh = SemApp.generator.generateStage2Choices(cur.unitId, 1)[0];
        if (fresh) problems[session.idx] = fresh;
      } else if (mode === 'stage3-compare') {
        compareBundle = SemApp.generator.generateStage3Compare(unitId);
        problems = compareBundle.steps;
        session.idx = 0;
      } else {
        let nextP = SemApp.generator.generateProblem(cur.unitId, cur.type);
        let guard = 0;
        while (nextP.signature === cur.signature && guard < 10) {
          nextP = SemApp.generator.generateProblem(cur.unitId, cur.type);
          guard++;
        }
        problems[session.idx] = nextP;
      }
      session.pState = initProblemState(problems[session.idx]);
      speakCurrentProblem();
      SemApp.app.showToast('🔄 같은 유형의 새로운 문제로 바꿨어요!');
      draw();
    }

    function onKeyDown(e) {
      if (!document.body.contains(container)) {
        global.removeEventListener('keydown', onKeyDown);
        return;
      }
      if (document.querySelector('#modal-root:not(.hidden)')) return;
      if (e.key >= '0' && e.key <= '9') { e.preventDefault(); handleKey(e.key); }
      else if (e.key === 'Backspace') { e.preventDefault(); handleKey('del'); }
      else if (e.key === 'Enter') { e.preventDefault(); handleKey('submit'); }
      else if (e.key === '<' || e.key === '>' || e.key === '=') { e.preventDefault(); handleKey(e.key); }
    }
    global.addEventListener('keydown', onKeyDown);

    function renderProblemBody(prob, ps) {
      if (prob.type === 'stage2-choice') {
        let visual = '';
        if (prob.visualBlocks) {
          visual = SemApp.labs.renderBlocksHTML(
            prob.visualBlocks.h || 0, prob.visualBlocks.t || 0, prob.visualBlocks.o || 0,
            { t2: prob.visualBlocks.t2 || 0, o2: prob.visualBlocks.o2 || 0 }
          );
        } else if (prob.per && prob.grp) {
          let clusters = '';
          for (let g = 0; g < prob.grp; g++) {
            let items = '';
            for (let k = 0; k < prob.per; k++) items += '<span>' + (prob.emoji || '🍎') + '</span>';
            clusters += '<div class="cluster-box">' + items + '</div>';
          }
          visual = '<div class="group-clusters">' + clusters + '</div>';
        } else if (prob.total && prob.partA) {
          const pctA = Math.round((prob.partA / prob.total) * 100);
          visual = '<div class="tape-diagram"><div class="tape-bar tape-total">' + prob.total + '</div><div class="tape-parts"><div class="tape-bar tape-part-a" style="width:' + pctA + '%">' + prob.partA + '</div><div class="tape-bar tape-part-b" style="flex:1">□</div></div></div>';
        } else if (prob.seq) {
          visual = '<div style="display:flex;justify-content:center;gap:6px;flex-wrap:wrap;">🚂 ' +
            prob.seq.map(function (n, idx) {
              return '<div class="pyramid-node" style="min-width:48px;height:38px;font-size:15px;">' + (idx === prob.blankIdx ? '?' : n) + '</div>';
            }).join('') + '</div>';
        }

        const cards = prob.choiceOptions.map(function (opt) {
          let cls = 'big-choice-card';
          if (ps.checked) {
            if (opt === prob.answer) cls += ' correct';
            else if (opt === ps.selectedChoice) cls += ' wrong';
          }
          return '<button class="' + cls + '" data-s2choice="' + opt + '"' + (ps.checked ? ' disabled' : '') + '>' + opt + '</button>';
        }).join('');

        return (
          visual +
          (prob.expr ? '<div class="expression-big" style="font-size:34px;">' + prob.expr + '</div>' : '') +
          '<div class="big-choice-grid">' + cards + '</div>'
        );
      }

      if (prob.type === 'horizontal-strategy') {
        const st = prob.strategies[ps.stratIdx] || prob.strategies[0];
        const tabs = prob.strategies.length > 1
          ? '<div class="strategy-tabs">' + prob.strategies.map(function (s, i) {
              return '<button class="strategy-tab ' + (i === ps.stratIdx ? 'active' : '') + '" data-strat="' + i + '">방법 ' + (i + 1) + ': ' + s.label + '</button>';
            }).join('') + '</div>'
          : '';
        const rows = st.steps.map(function (step, i) {
          const key = 's' + i;
          const val = ps.values[key] || '';
          const stateCls = ps.checked ? (Number(val) === step.blank ? ' correct' : ' wrong') : (ps.activeSlot === key ? ' active' : '');
          return (
            '<div class="strategy-step-row">' +
              '<span class="step-badge">' + (i + 1) + '단계</span>' +
              '<span>' + step.text + '</span>' +
              '<button class="slot-box sm' + stateCls + '" data-slot="' + key + '">' + (val || '?') + '</button>' +
              '<span>' + (step.suffix || '') + '</span>' +
            '</div>'
          );
        }).join('');
        return (
          '<div class="expression-big">' + prob.a + ' ' + prob.op + ' ' + prob.b + ' = ?</div>' +
          tabs +
          '<div class="strategy-steps-box">' +
            '<div style="font-size:13px;color:#334155;font-weight:800;">💡 ' + st.desc + '</div>' +
            rows +
          '</div>'
        );
      }

      if (prob.type === 'vertical-calc') {
        const v = prob.vertical;
        const showCarryH = v.op === '+' && v.hasHundreds;
        const showCarryT = v.op === '+';
        const showBorrow = v.op === '-';
        const borrowedVisual = showBorrow && (ps.values.bT !== '' || ps.values.bO !== '');
        const topHelperRow = showBorrow
          ? '<div></div><div></div>' +
            '<button class="v-helper-cell' + (ps.activeSlot === 'bT' ? ' active' : '') + (ps.values.bT ? ' filled' : '') + '" data-slot="bT">' + (ps.values.bT || '내림') + '</button>' +
            '<button class="v-helper-cell' + (ps.activeSlot === 'bO' ? ' active' : '') + (ps.values.bO ? ' filled' : '') + '" data-slot="bO">' + (ps.values.bO || '10') + '</button>'
          : '<div></div>' +
            (showCarryH ? '<button class="v-helper-cell hundreds' + (ps.activeSlot === 'cH' ? ' active' : '') + (ps.values.cH ? ' filled' : '') + '" data-slot="cH">' + (ps.values.cH || '올림') + '</button>' : '<div></div>') +
            (showCarryT ? '<button class="v-helper-cell' + (ps.activeSlot === 'cT' ? ' active' : '') + (ps.values.cT ? ' filled' : '') + '" data-slot="cT">' + (ps.values.cT || '올림') + '</button>' : '<div></div>') +
            '<div></div>';

        const stateH = ps.checked ? (Number(ps.values.aH) === v.ansH ? ' correct' : ' wrong') : (ps.activeSlot === 'aH' ? ' active' : '');
        const stateT = ps.checked ? (Number(ps.values.aT) === v.ansT ? ' correct' : ' wrong') : (ps.activeSlot === 'aT' ? ' active' : '');
        const stateO = ps.checked ? (Number(ps.values.aO) === v.ansO ? ' correct' : ' wrong') : (ps.activeSlot === 'aO' ? ' active' : '');

        return (
          '<div class="vertical-wrap">' +
            '<div class="vertical-grid">' +
              topHelperRow +
              '<div></div><div></div>' +
              '<div class="v-digit col-t' + (borrowedVisual ? ' borrowed' : '') + '">' + (v.aT || '') + '</div>' +
              '<div class="v-digit col-o">' + v.aO + '</div>' +
              '<div class="v-op">' + v.op + '</div><div></div>' +
              '<div class="v-digit col-t">' + (v.bT || '') + '</div>' +
              '<div class="v-digit col-o">' + v.bO + '</div>' +
              '<div class="v-line"></div>' +
              '<div></div>' +
              (v.hasHundreds ? '<button class="v-ans-cell' + stateH + '" data-slot="aH">' + (ps.values.aH || '') + '</button>' : '<div></div>') +
              '<button class="v-ans-cell' + stateT + '" data-slot="aT">' + (ps.values.aT || '') + '</button>' +
              '<button class="v-ans-cell' + stateO + '" data-slot="aO">' + (ps.values.aO || '') + '</button>' +
            '</div>' +
          '</div>'
        );
      }

      if (prob.type === 'dart-sum' || prob.type === 'dart-diff') {
        const picked = ps.selectedSlices.map(function (i) { return prob.slices[i]; });
        const eqPreview = picked.length === 2
          ? (prob.op === '+' ? picked[0] + ' + ' + picked[1] + ' = ' + (picked[0] + picked[1]) : Math.max(picked[0], picked[1]) + ' - ' + Math.min(picked[0], picked[1]) + ' = ' + Math.abs(picked[0] - picked[1]))
          : '과녁에서 2칸을 눌러 골라 보세요 (' + picked.length + '/2)';
        return '<div class="dart-container">' + renderDartSVG(prob.target, prob.slices, ps.selectedSlices) + '<div style="font-weight:900;font-size:15px;color:#2563EB;">' + eqPreview + '</div></div>';
      }

      if (prob.type === 'card-target') {
        const c1 = ps.selectedCards[0] != null ? prob.cards[ps.selectedCards[0]] : '?';
        const c2 = ps.selectedCards[1] != null ? prob.cards[ps.selectedCards[1]] : '?';
        return (
          '<div class="card-tray">' + prob.cards.map(function (val, i) {
            return '<button class="num-card-btn' + (ps.selectedCards.indexOf(i) !== -1 ? ' selected' : '') + '" data-card="' + i + '">' + val + '</button>';
          }).join('') + '</div>' +
          '<div class="expression-big" style="display:flex;align-items:center;justify-content:center;gap:10px;">' +
            '<span class="slot-box' + (ps.checked ? (ps.isCorrect ? ' correct' : ' wrong') : '') + '">' + c1 + '</span><span>' + prob.op + '</span>' +
            '<span class="slot-box' + (ps.checked ? (ps.isCorrect ? ' correct' : ' wrong') : '') + '">' + c2 + '</span><span>= ' + prob.target + '</span>' +
          '</div>'
        );
      }

      if (prob.type === 'pyramid') {
        const stMid = ps.checked ? (Number(ps.values.mid) === prob.midAnswer ? ' correct' : ' wrong') : (ps.activeSlot === 'mid' ? ' active' : '');
        const stMain = ps.checked ? (Number(ps.values.main) === prob.answer ? ' correct' : ' wrong') : (ps.activeSlot === 'main' ? ' active' : '');
        return (
          '<div class="pyramid-wrap">' +
            '<div class="pyramid-row"><div class="pyramid-node">' + prob.topA + '</div><span style="font-weight:900;color:#EC4899;">' + (prob.op === '+' ? '합' : '차') + '</span><div class="pyramid-node">' + prob.topB + '</div></div>' +
            '<div style="font-size:18px;color:#94A3B8;font-weight:900;">↘ ↙</div>' +
            '<div class="pyramid-row"><button class="slot-box' + stMid + '" data-slot="mid">' + (ps.values.mid || '?') + '</button><span style="font-weight:900;color:#EC4899;">' + (prob.op === '+' ? '합' : '차') + '</span><div class="pyramid-node">' + prob.sideC + '</div></div>' +
            '<div style="font-size:18px;color:#94A3B8;font-weight:900;">↘ ↙</div>' +
            '<button class="slot-box' + stMain + '" data-slot="main">' + (ps.values.main || '?') + '</button>' +
          '</div>'
        );
      }

      if (prob.type === 'vertical-cards') {
        const topOVal = ps.values.topO !== null ? prob.cards[ps.values.topO] : '?';
        const botTVal = ps.values.botT !== null ? prob.cards[ps.values.botT] : '?';
        const resStr = String(prob.result).padStart(3, ' ');
        return (
          '<div class="card-tray">' + prob.cards.map(function (val, i) {
            return '<button class="num-card-btn' + ((ps.values.topO === i || ps.values.botT === i) ? ' used' : '') + '" data-vcard="' + i + '">' + val + '</button>';
          }).join('') + '</div>' +
          '<div class="vertical-wrap"><div class="vertical-grid">' +
            '<div></div><div></div><div class="v-digit col-t">' + prob.topT + '</div><button class="v-ans-cell' + (ps.activeSlot === 'topO' ? ' active' : '') + '" data-slot="topO">' + topOVal + '</button>' +
            '<div class="v-op">' + prob.op + '</div><div></div><button class="v-ans-cell' + (ps.activeSlot === 'botT' ? ' active' : '') + '" data-slot="botT">' + botTVal + '</button><div class="v-digit col-o">' + prob.botO + '</div>' +
            '<div class="v-line"></div><div></div><div class="v-digit col-h">' + resStr[0].trim() + '</div><div class="v-digit col-t">' + resStr[1].trim() + '</div><div class="v-digit col-o">' + resStr[2].trim() + '</div>' +
          '</div></div>'
        );
      }

      if (prob.type === 'find-error') {
        const stMain = ps.checked ? (Number(ps.values.main) === prob.answer ? ' correct' : ' wrong') : ' active';
        return (
          '<div class="error-compare-grid">' +
            '<div class="error-box"><div style="font-size:12px;font-weight:900;color:#DC2626;margin-bottom:4px;">❌ 친구의 풀이</div><div style="font-size:24px;font-weight:900;line-height:1.2;">' + prob.a + '<br>' + prob.op + ' ' + prob.b + '<br><span style="border-top:2px solid #991B1B;color:#DC2626;">' + prob.wrongAns + '</span></div></div>' +
            '<div class="fix-box"><div style="font-size:12px;font-weight:900;color:#15803D;margin-bottom:6px;">✅ 옳은 답 고치기</div><div style="font-size:18px;font-weight:900;margin-bottom:6px;">' + prob.a + ' ' + prob.op + ' ' + prob.b + ' =</div><button class="slot-box' + stMain + '" data-slot="main">' + (ps.values.main || '?') + '</button></div>' +
          '</div>' +
          '<div class="choice-list">' + prob.choices.map(function (c, i) {
            let cls = 'choice-btn';
            if (ps.checked) { if (i === prob.correctReasonIndex) cls += ' correct'; else if (i === ps.selectedChoice) cls += ' wrong'; }
            else if (i === ps.selectedChoice) cls += ' selected';
            return '<button class="' + cls + '" data-choice="' + i + '"><span>' + (i + 1) + '.</span><span>' + c + '</span></button>';
          }).join('') + '</div>'
        );
      }

      if (prob.type === 'tape-blank') {
        const pctA = Math.round((prob.partA / prob.total) * 100);
        const stMain = ps.checked ? (ps.isCorrect ? ' correct' : ' wrong') : ' active';
        return '<div class="tape-diagram"><div class="tape-bar tape-total">' + prob.total + '</div><div class="tape-parts"><div class="tape-bar tape-part-a" style="width:' + pctA + '%">' + prob.partA + '</div><div class="tape-bar tape-part-b" style="flex:1">□</div></div></div>' +
               '<div class="expression-big" style="font-size:24px;">' + prob.eqText + '</div>' +
               '<div style="text-align:center;font-weight:900;font-size:16px;">□ = <button class="slot-box' + stMain + '" data-slot="main">' + (ps.values.main || '?') + '</button></div>';
      }

      if (prob.type === 'triangle-relation') {
        const stMain = ps.checked ? (ps.isCorrect ? ' correct' : ' wrong') : ' active';
        return '<div style="display:flex;flex-direction:column;align-items:center;gap:8px;padding:10px;background:#FEF3C7;border-radius:18px;border:2px solid #FCD34D;"><div class="pyramid-node" style="background:#fff;border-color:#F59E0B;">' + prob.total + '</div><div style="display:flex;gap:28px;"><div class="pyramid-node" style="background:#fff;border-color:#3B82F6;">' + prob.partA + '</div><div class="pyramid-node" style="background:#fff;border-color:#EC4899;">' + prob.partB + '</div></div></div>' +
               '<div class="expression-big" style="font-size:24px;">' + prob.eqPrefix + '</div>' +
               '<div style="text-align:center;font-weight:900;">□ = <button class="slot-box' + stMain + '" data-slot="main">' + (ps.values.main || '?') + '</button></div>';
      }

      if (prob.type === 'three-calc') {
        const stMid = ps.checked ? (Number(ps.values.mid) === prob.midAnswer ? ' correct' : ' wrong') : (ps.activeSlot === 'mid' ? ' active' : '');
        const stMain = ps.checked ? (Number(ps.values.main) === prob.answer ? ' correct' : ' wrong') : (ps.activeSlot === 'main' ? ' active' : '');
        return '<div class="expression-big">' + prob.a + ' ' + prob.op1 + ' ' + prob.b + ' ' + prob.op2 + ' ' + prob.c + '</div>' +
               '<div class="strategy-steps-box"><div class="strategy-step-row"><span class="step-badge">1단계</span> ' + prob.a + ' ' + prob.op1 + ' ' + prob.b + ' = <button class="slot-box sm' + stMid + '" data-slot="mid">' + (ps.values.mid || '?') + '</button></div>' +
               '<div class="strategy-step-row"><span class="step-badge">2단계</span> ' + (ps.values.mid || '①') + ' ' + prob.op2 + ' ' + prob.c + ' = <button class="slot-box sm' + stMain + '" data-slot="main">' + (ps.values.main || '?') + '</button></div></div>';
      }

      if (prob.type === 'skip-train') {
        const stMain = ps.checked ? (ps.isCorrect ? ' correct' : ' wrong') : ' active';
        const wagons = prob.seq.map(function (n, i) {
          return i === prob.blankIdx
            ? '<button class="slot-box sm' + stMain + '" data-slot="main">' + (ps.values.main || '?') + '</button>'
            : '<div class="pyramid-node" style="min-width:50px;height:38px;font-size:15px;">' + n + '</div>';
        }).join('<span style="font-weight:900;color:#94A3B8;">-</span>');
        return '<div style="display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:6px;padding:12px 0;">🚂 ' + wagons + '</div>';
      }

      if (prob.type === 'group-visual') {
        const stMain = ps.checked ? (ps.isCorrect ? ' correct' : ' wrong') : ' active';
        let clusters = '';
        for (let g = 0; g < prob.grp; g++) {
          let items = '';
          for (let k = 0; k < prob.per; k++) items += '<span>' + prob.emoji + '</span>';
          clusters += '<div class="cluster-box">' + items + '</div>';
        }
        return '<div class="group-clusters">' + clusters + '</div>' +
               (prob.showMulHint ? '<div class="expression-big" style="font-size:26px;">' + prob.per + ' × ' + prob.grp + ' = ?</div>' : '') +
               '<div style="text-align:center;font-weight:900;">정답: <button class="slot-box' + stMain + '" data-slot="main">' + (ps.values.main || '?') + '</button> ' + (prob.showCompare ? '배' : '개') + '</div>';
      }

      if (prob.type === 'compare') {
        const stMain = ps.checked ? (ps.isCorrect ? ' correct' : ' wrong') : ' active';
        return '<div class="expression-big" style="display:flex;align-items:center;justify-content:center;gap:12px;font-size:24px;"><span>' + prob.leftExpr + '</span><span class="slot-box' + stMain + '">' + (ps.values.main || '○') + '</span><span>' + prob.rightExpr + '</span></div>';
      }

      if (prob.type === 'choice') {
        return (prob.visualText ? '<div class="expression-big" style="font-size:20px;">' + prob.visualText + '</div>' : '') +
               '<div class="choice-list">' + prob.choices.map(function (c, i) {
                 let cls = 'choice-btn';
                 if (ps.checked) { if (i === prob.answer) cls += ' correct'; else if (i === ps.selectedChoice) cls += ' wrong'; }
                 else if (i === ps.selectedChoice) cls += ' selected';
                 return '<button class="' + cls + '" data-choice="' + i + '"><span>' + (i + 1) + '.</span><span>' + c + '</span></button>';
               }).join('') + '</div>';
      }

      if (prob.type === 'card-maxmin') {
        const stMain = ps.checked ? (ps.isCorrect ? ' correct' : ' wrong') : ' active';
        return '<div class="card-tray">' + prob.cards.map(function (c) { return '<div class="num-card-btn" style="display:flex;align-items:center;justify-content:center;">' + c + '</div>'; }).join('') + '</div>' +
               '<div style="text-align:center;font-weight:900;font-size:18px;">정답: <button class="slot-box' + stMain + '" data-slot="main">' + (ps.values.main || '?') + '</button></div>';
      }

      const stMain = ps.checked ? (ps.isCorrect ? ' correct' : ' wrong') : ' active';
      return (prob.visualBlocks ? SemApp.labs.renderBlocksHTML(prob.visualBlocks.h, prob.visualBlocks.t, prob.visualBlocks.o) : '') +
             (prob.visualText ? '<div class="expression-big" style="font-size:24px;">' + prob.visualText + '</div>' : '') +
             '<div style="text-align:center;font-weight:900;font-size:18px;">정답: <button class="slot-box' + stMain + '" data-slot="main">' + (ps.values.main || '?') + '</button></div>';
    }

    function draw() {
      // 3단계 완료 전: "어떤 방법이 제일 쉬웠어?" 투표 카드!
      if (session.votingMethod && !session.done) {
        const methods = problems.map(function (pr) { return pr.methodName || pr.typeLabel; });
        container.innerHTML =
          '<div class="card" style="text-align:center;padding:24px 16px;">' +
            '<div class="clay-badge-circle" style="width:92px;height:92px;margin:0 auto 10px;"><img src="assets/img/penguin-3d.jpg" alt="펭귄" class="clay-img" style="width:82px;height:82px;"/></div>' +
            '<h2 style="margin:0 0 6px;font-size:20px;font-weight:900;">🎉 똑같은 ' + compareBundle.exprTitle + ' = ' + compareBundle.answer + '!</h2>' +
            '<p style="color:#64748B;font-weight:700;margin:0 0 16px;">여러 가지 방법으로 풀어 봤어요! 나에게 제일 쉬웠던 방법을 골라 별 스티커를 붙여 주세요 ⭐</p>' +
            '<div style="display:grid;gap:10px;max-width:360px;margin:0 auto;">' +
              methods.map(function (m, i) {
                return '<button class="btn btn-outline btn-block" data-vote="' + m + '">⭐ 방법 ' + (i + 1) + ': ' + m + '</button>';
              }).join('') +
            '</div>' +
          '</div>';
        container.querySelectorAll('[data-vote]').forEach(function (b) {
          b.addEventListener('click', function () {
            const label = b.getAttribute('data-vote');
            SemApp.state.setPreferredStrategy(unitId, label);
            session.votedLabel = label;
            session.votingMethod = false;
            finalizeSession();
          });
        });
        return;
      }

      if (session.done) {
        global.removeEventListener('keydown', onKeyDown);
        const pct = Math.round((session.correctCount / problems.length) * 100);

        if (isExam) {
          const missedProbs = session.results
            .filter(function (r) { return !r.ok; })
            .map(function (r) { return r.prob; });
          const praise = pct === 100
            ? '완벽한 100점이에요! 교과서 모든 유형을 다 이해했어요!'
            : (pct >= 80 ? '아주 잘했어요! 틀린 유형만 한 번 더 확인해 볼까요?' : '끝까지 열심히 풀었어요! 틀린 문제를 다시 풀어 보며 실력을 다져요.');
          const rowsHTML = session.results.map(function (r) {
            return (
              '<div class="exam-report-row ' + (r.ok ? 'ok' : 'err') + '">' +
                '<div style="display:flex;align-items:center;gap:8px;min-width:0;">' +
                  '<span class="pill ' + (r.ok ? 'pill-green' : 'pill-pink') + '">' + r.num + '번</span>' +
                  '<div style="min-width:0;">' +
                    '<div style="font-size:13px;font-weight:900;color:#1E293B;">' + r.typeLabel + '</div>' +
                    '<div style="font-size:12px;font-weight:700;color:#64748B;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">' + r.expr + '</div>' +
                  '</div>' +
                '</div>' +
                '<span style="font-size:18px;font-weight:900;">' + (r.ok ? '⭕' : '❌') + '</span>' +
              '</div>'
            );
          }).join('');

          container.innerHTML =
            '<div class="tm-dark-shell">' +
              '<header class="tm-dark-header">' +
                '<div class="tm-dark-left">' +
                  '<button class="tm-back-circle" id="exam-done-back" title="단원평가 목록">‹</button>' +
                  '<span class="tm-crumb">단원평가 성적표 · ' + (examDef ? examDef.title : '') + '</span>' +
                '</div>' +
              '</header>' +
              '<div class="tm-exam-hub">' +
                '<div class="tm-exam-wrap" style="max-width:680px;">' +
                  '<div class="card" style="text-align:center;padding:22px 18px;">' +
                    '<div style="font-size:52px;margin-bottom:4px;">' + (pct === 100 ? '💯' : (pct >= 80 ? '🏆' : '📝')) + '</div>' +
                    '<h2 style="margin:0 0 4px;font-size:24px;font-weight:900;color:#1E293B;">' + pct + '점 (' + session.correctCount + ' / ' + problems.length + ' 정답)</h2>' +
                    '<p style="color:#475569;font-weight:700;margin:0 0 16px;font-size:14px;">' + praise + '</p>' +
                    '<div class="exam-report-list">' + rowsHTML + '</div>' +
                    (missedProbs.length
                      ? '<button class="btn btn-pink btn-block" style="margin-bottom:10px;" id="exam-retry-missed">📝 틀린 문제만 바로 다시 풀기 (' + missedProbs.length + '문항)</button>'
                      : '') +
                    '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">' +
                      '<button class="btn btn-soft" id="exam-go-list">📋 단원평가 목록</button>' +
                      '<button class="btn btn-primary" id="exam-go-home">🏠 홈으로</button>' +
                    '</div>' +
                  '</div>' +
                '</div>' +
              '</div>' +
            '</div>';

          container.querySelector('#exam-done-back').addEventListener('click', function () { onFinish('exam'); });
          container.querySelector('#exam-go-list').addEventListener('click', function () { onFinish('exam'); });
          container.querySelector('#exam-go-home').addEventListener('click', function () { onFinish('home'); });
          const retryBtn = container.querySelector('#exam-retry-missed');
          if (retryBtn) {
            retryBtn.addEventListener('click', function () {
              onFinish('exam-retry', examDef ? examDef.id : 'exam-ch1', missedProbs);
            });
          }
          return;
        }

        const nextStageMap = {
          'stage2-choice': { key: 'stage3-compare', label: '🔀 3단계(여러 방법 비교) →' },
          'stage3-compare': { key: 'stage4-workbook', label: '🧩 4단계(익힘책 놀이) →' },
          'stage4-workbook': { key: 'stage5-battle', label: '🐉 5단계(3D 보스 배틀!) →' }
        };
        const nxt = nextStageMap[mode];

        container.innerHTML =
          '<div class="tm-dark-shell">' +
            '<div style="flex:1;background:#EFF6FF;display:flex;align-items:center;justify-content:center;padding:18px;">' +
              '<div class="card" style="text-align:center;padding:28px 18px;max-width:440px;width:100%;">' +
                '<div style="font-size:64px;margin-bottom:8px;">' + (pct >= 80 ? '🏆' : '🌟') + '</div>' +
                '<h2 style="margin:0 0 6px;font-size:22px;font-weight:900;">단계 완료! 정말 멋져요!</h2>' +
                '<p style="color:#64748B;font-weight:700;margin:0 0 18px;">' + problems.length + '문제 중 <b>' + session.correctCount + '문제</b> 정답! (' + pct + '%)' +
                  (session.votedLabel ? '<br>내가 뽑은 최고 방법: <b>' + session.votedLabel + '</b>' : '') +
                '</p>' +
                '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;max-width:380px;margin:0 auto;">' +
                  '<button class="btn btn-soft" id="done-home">🗺️ 홈으로</button>' +
                  (nxt ? '<button class="btn btn-primary" id="done-next">' + nxt.label + '</button>' : '<button class="btn btn-primary" id="done-battle">⚔️ 연산 배틀</button>') +
                '</div>' +
              '</div>' +
            '</div>' +
          '</div>';
        container.querySelector('#done-home').addEventListener('click', function () { onFinish('home'); });
        const dNext = container.querySelector('#done-next');
        if (dNext) dNext.addEventListener('click', function () { onFinish('next-stage', unitId, nxt.key); });
        const dBat = container.querySelector('#done-battle');
        if (dBat) dBat.addEventListener('click', function () { onFinish('battle'); });
        return;
      }

      const prob = problems[session.idx];
      const ps = session.pState;
      const pct = Math.round(((session.idx + (ps.checked ? 1 : 0)) / problems.length) * 100);
      const hideKeypad = prob.type === 'stage2-choice';

      let keypadMode = 'number';
      if (prob.type === 'compare') keypadMode = 'compare';
      else if (prob.type === 'dart-sum' || prob.type === 'dart-diff' || prob.type === 'card-target' || prob.type === 'vertical-cards' || prob.type === 'choice') {
        keypadMode = 'confirm-only';
      }

      const compareStepper = (mode === 'stage3-compare' && compareBundle && compareBundle.isSameExprCompare)
        ? '<div class="compare-stepper">' + problems.map(function (pr, i) {
            const cls = i < session.idx ? 'done' : (i === session.idx ? 'active' : '');
            return '<div class="compare-step-pill ' + cls + '">' + (i < session.idx ? '✓ ' : '') + (pr.methodName || ('방법 ' + (i + 1))) + '</div>';
          }).join('') + '</div>'
        : '';

      const rawAnsDisplay = prob.type === 'choice' ? prob.choices[prob.answer] : prob.answer;
      const ansWithParticle = SemApp.ko ? SemApp.ko.w(rawAnsDisplay, '이에요/예요') : (rawAnsDisplay + '이에요');
      const feedbackHTML = ps.checked
        ? '<div class="feedback-banner ' + (ps.isCorrect ? 'ok' : 'err') + '">' +
            '<span>' + (ps.isCorrect ? '🎉 정답이에요! 아주 잘했어요!' : '💡 정답은 ' + ansWithParticle + '!') + '</span>' +
            '<button class="btn btn-sm ' + (ps.isCorrect ? 'btn-success' : 'btn-primary') + '" id="next-prob-btn">' + (session.idx + 1 >= problems.length ? '완료 →' : '다음 →') + '</button>' +
          '</div>'
        : '';

      const starSlotsHTML = problems.map(function (_, bi) {
        const isDone = bi < session.idx || (bi === session.idx && ps.checked && ps.isCorrect);
        const isAct = bi === session.idx && !isDone;
        return '<span class="tm-star-slot' + (isDone ? ' filled' : (isAct ? ' current' : '')) + '">★</span>';
      }).join('');

      const headerTitle = isExam
        ? ((mode === 'exam-retry' ? '틀린 문제 다시 풀기 · ' : '단원평가 · ') + (examDef ? examDef.title : '') + ' (' + (session.idx + 1) + '/' + problems.length + ')')
        : unit.title;

      const darkHeaderHTML =
        '<header class="tm-dark-header">' +
          '<div class="tm-dark-left">' +
            '<button class="tm-back-circle" id="sess-exit" title="나가기">‹</button>' +
            '<span class="tm-crumb">' + headerTitle + '</span>' +
          '</div>' +
          '<div class="tm-star-bar">' + starSlotsHTML + '</div>' +
          '<div class="tm-dark-actions">' +
            (!isExam ? '<button class="tm-dark-btn" id="btn-swap-same" title="같은 유형 다른 문제">🔄 다른 문제</button>' : '') +
            (!isExam ? '<button class="tm-dark-btn" id="btn-lab-pop" title="원리 교구">💡 교구</button>' : '') +
            '<button class="tm-dark-btn yellow" id="btn-speak-prob" title="다시 듣기">🔊</button>' +
          '</div>' +
        '</header>';

      // 2단계: 실제 토도수학 「연산 축구」 잔디 구장 + 2×2 알약 선택지 (영상 1:45)
      if (hideKeypad && prob.type === 'stage2-choice') {
        const soccerCards = prob.choiceOptions.map(function (opt) {
          let cls = 'tm-soccer-pill';
          if (ps.checked) {
            if (opt === prob.answer) cls += ' correct';
            else if (opt === ps.selectedChoice) cls += ' wrong';
          }
          return '<button class="' + cls + '" data-s2choice="' + opt + '"' + (ps.checked ? ' disabled' : '') + '>' + opt + '</button>';
        }).join('');

        container.innerHTML =
          '<div class="tm-dark-shell">' +
            darkHeaderHTML +
            '<div class="tm-soccer-arena">' +
              '<div class="tm-soccer-card">' +
                '<div class="tm-lime-eq">' + (prob.expr || prob.prompt) + '</div>' +
                (SemApp.mascots ? SemApp.mascots.soccerFieldSVG(ps.checked && ps.isCorrect) : '') +
                (prob.visualBlocks ? SemApp.labs.renderBlocksHTML(prob.visualBlocks.h || 0, prob.visualBlocks.t || 0, prob.visualBlocks.o || 0, { t2: prob.visualBlocks.t2 || 0, o2: prob.visualBlocks.o2 || 0 }) : '') +
                feedbackHTML +
              '</div>' +
              '<div class="tm-soccer-choices">' + soccerCards + '</div>' +
            '</div>' +
          '</div>';
      } else {
        // 3~4단계: 토도수학 「모눈노트 + 우측 3×4 도킹 계산기」 (영상 2:08, 5:51)
        const notebookBody =
          '<div class="tm-notebook-board">' +
            compareStepper +
            '<div class="problem-header-row">' +
              '<span class="pill pill-blue">' + prob.typeLabel + '</span>' +
            '</div>' +
            '<div class="problem-prompt">' + prob.prompt + '</div>' +
            renderProblemBody(prob, ps) +
            (ps.showHint ? '<div class="lab-guide">💬 힌트: ' + prob.hint + '</div>' : '') +
            feedbackHTML +
          '</div>';

        container.innerHTML =
          '<div class="tm-dark-shell">' +
            darkHeaderHTML +
            '<div class="tm-quiz-stage">' +
              '<div class="tm-quiz-split">' +
                notebookBody +
                renderKeypadHTML(keypadMode) +
              '</div>' +
            '</div>' +
          '</div>';
      }

      container.querySelector('#sess-exit').addEventListener('click', function () {
        clearAutoNext();
        global.removeEventListener('keydown', onKeyDown);
        if (SemApp.speech) SemApp.speech.stop();
        SemApp.sound.playTap();
        onFinish(isExam ? 'exam' : 'home');
      });
      container.querySelector('#btn-speak-prob').addEventListener('click', function () {
        if (SemApp.speech) SemApp.speech.speak(prob.prompt, true);
      });
      const swapBtn = container.querySelector('#btn-swap-same');
      if (swapBtn) swapBtn.addEventListener('click', swapSameTypeProblem);
      const labBtn = container.querySelector('#btn-lab-pop');
      if (labBtn) {
        labBtn.addEventListener('click', function () {
          SemApp.sound.playTap();
          openLabPopup(prob);
        });
      }
      const nextBtn = container.querySelector('#next-prob-btn');
      if (nextBtn) nextBtn.addEventListener('click', nextProblem);

      // 2단계 큰 4지선다 카드 클릭
      container.querySelectorAll('[data-s2choice]').forEach(function (b) {
        b.addEventListener('click', function () {
          if (ps.checked) return;
          checkCurrent(Number(b.getAttribute('data-s2choice')));
        });
      });

      container.querySelectorAll('[data-strat]').forEach(function (b) {
        b.addEventListener('click', function () {
          if (ps.checked) return;
          SemApp.sound.playTap();
          ps.stratIdx = Number(b.getAttribute('data-strat'));
          ps.values = {};
          prob.strategies[ps.stratIdx].steps.forEach(function (_, i) { ps.values['s' + i] = ''; });
          ps.activeSlot = 's0';
          draw();
        });
      });
      container.querySelectorAll('[data-slot]').forEach(function (el) {
        el.addEventListener('click', function () {
          if (ps.checked) return;
          SemApp.sound.playTap();
          ps.activeSlot = el.getAttribute('data-slot');
          draw();
        });
      });
      container.querySelectorAll('[data-slice]').forEach(function (el) {
        el.addEventListener('click', function () {
          if (ps.checked) return;
          SemApp.sound.playTap();
          const idx = Number(el.getAttribute('data-slice'));
          const pos = ps.selectedSlices.indexOf(idx);
          if (pos !== -1) ps.selectedSlices.splice(pos, 1);
          else if (ps.selectedSlices.length < 2) ps.selectedSlices.push(idx);
          else { ps.selectedSlices.shift(); ps.selectedSlices.push(idx); }
          draw();
        });
      });
      container.querySelectorAll('[data-card]').forEach(function (el) {
        el.addEventListener('click', function () {
          if (ps.checked) return;
          SemApp.sound.playTap();
          const idx = Number(el.getAttribute('data-card'));
          const pos = ps.selectedCards.indexOf(idx);
          if (pos !== -1) ps.selectedCards.splice(pos, 1);
          else if (ps.selectedCards.length < 2) ps.selectedCards.push(idx);
          draw();
        });
      });
      container.querySelectorAll('[data-vcard]').forEach(function (el) {
        el.addEventListener('click', function () {
          if (ps.checked) return;
          SemApp.sound.playTap();
          const idx = Number(el.getAttribute('data-vcard'));
          if (ps.values.topO === idx) ps.values.topO = null;
          else if (ps.values.botT === idx) ps.values.botT = null;
          else if (ps.activeSlot === 'topO' || ps.values.topO === null) { ps.values.topO = idx; ps.activeSlot = 'botT'; }
          else { ps.values.botT = idx; ps.activeSlot = 'topO'; }
          draw();
        });
      });
      container.querySelectorAll('[data-choice]').forEach(function (el) {
        el.addEventListener('click', function () {
          if (ps.checked) return;
          SemApp.sound.playTap();
          ps.selectedChoice = Number(el.getAttribute('data-choice'));
          draw();
        });
      });
      container.querySelectorAll('[data-key]').forEach(function (btn) {
        btn.addEventListener('click', function () { handleKey(btn.getAttribute('data-key')); });
      });
    }

    draw();
  }

  SemApp.practice = {
    renderLabSession: renderLabSession,
    renderPracticeSession: renderPracticeSession,
    renderKeypadHTML: renderKeypadHTML
  };
})(window);
