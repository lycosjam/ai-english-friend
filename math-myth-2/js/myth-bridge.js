/* =========================================================
   js/myth-bridge.js · 기존 math-bank-2 연동 3대 인터페이스 + 배틀 퀴즈 래퍼
   + 비겹침 4단 배틀 레이아웃 (상단제어 / HUD / 3D무대 / 하단힌트방패)
   + 놀이 설명 누락 문제(u11_2_l2_ps_*) 자동 복구 표시 & 음성 읽기
   + 1학년 한글 보기 자동 이어 읽기 · 개별 듣기 · 들어보고 선택(2단계 터치)
   ========================================================= */
(function (global) {
  'use strict';
  const MythRPG = (global.MythRPG = global.MythRPG || {});

  const LISTEN_FIRST_KEY = 'olympus_g1_listen_first_v1';
  const SPEAKER_SVG =
    '<svg class="csb-svg" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" fill="currentColor" stroke="none"></polygon>' +
      '<path d="M15.5 8.5a5 5 0 0 1 0 7"></path>' +
      '<path d="M18.8 5.8a9 9 0 0 1 0 12.4"></path>' +
    '</svg>';
  const SPEAKER_SVG_SM =
    '<svg class="csb-svg" viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" fill="currentColor" stroke="none"></polygon>' +
      '<path d="M15.5 8.5a5 5 0 0 1 0 7"></path>' +
    '</svg>';

  let activeKeyHandler = null;
  let activeAutoTimer = null;
  let activeBattleViewer = null;
  let activeUnified3d = null;
  let activeSnapshotGetter = null;
  let pendingBattle3dMount = null;
  let pendingUnified3dMount = null;

  function loadListenFirstPref() {
    try {
      const v = global.localStorage.getItem(LISTEN_FIRST_KEY);
      if (v === '0') return false;
      if (v === '1') return true;
    } catch (_) {}
    return true;
  }

  function saveListenFirstPref(val) {
    try {
      global.localStorage.setItem(LISTEN_FIRST_KEY, val ? '1' : '0');
    } catch (_) {}
  }

  function normalizeMathSpeech(raw) {
    return String(raw || '')
      .replace(/<[^>]+>/g, ' ')
      .replace(/&gt;/g, ' 보다 크다 ')
      .replace(/&lt;/g, ' 보다 작다 ')
      .replace(/&amp;/g, ' ')
      .replace(/①/g, '1번')
      .replace(/②/g, '2번')
      .replace(/③/g, '3번')
      .replace(/④/g, '4번')
      .replace(/△/g, '세모')
      .replace(/□/g, '네모')
      .replace(/○/g, '동그라미')
      .replace(/★/g, '별')
      .replace(/♥/g, '하트')
      .replace(/◆/g, '마름모')
      .replace(/㉠/g, '기역')
      .replace(/㉡/g, '니은')
      .replace(/㉢/g, '디귿')
      .replace(/㉣/g, '리을')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function choiceHasKoreanOrSymbol(choiceText) {
    const plain = String(choiceText || '').replace(/<[^>]+>/g, ' ');
    return /[가-힣㉠㉡㉢㉣□△○★♥◆]/.test(plain);
  }

  function isCircledNumOnly(choiceText) {
    return /^[①②③④⑤]$/.test(String(choiceText || '').replace(/<[^>]+>/g, '').trim());
  }

  /* '설명하는 놀이' 문제(1-1-u2 응용 등)에 누락된 놀이 설명을 hints[0]에서 자동 추출 */
  function getMissingStoryClue(q) {
    if (!q) return '';
    const fp = String(q.fp || '');
    const prompt = String(q.prompt || '');
    const isPlayQ = fp.indexOf('u11_2_l2_ps_') === 0 || /설명하는\s*놀이/.test(prompt);
    if (!isPlayQ) return '';
    const firstHint = Array.isArray(q.hints) && q.hints[0] ? String(q.hints[0]).trim() : '';
    if (!firstHint || prompt.indexOf(firstHint) >= 0) return '';
    return firstHint;
  }

  function getEffectiveHints(q) {
    const hints = (q && Array.isArray(q.hints)) ? q.hints : [];
    return getMissingStoryClue(q) ? hints.slice(1) : hints;
  }

  function clearTimers() {
    if (activeAutoTimer) {
      global.clearTimeout(activeAutoTimer);
      activeAutoTimer = null;
    }
  }

  function disposeBattleViewer() {
    if (activeBattleViewer) {
      activeBattleViewer.dispose();
      activeBattleViewer = null;
    }
  }

  function disposeUnified3d() {
    if (activeUnified3d) {
      activeUnified3d.dispose();
      activeUnified3d = null;
    } else if (MythRPG.battle3d && typeof MythRPG.battle3d.dispose === 'function') {
      MythRPG.battle3d.dispose();
    }
  }

  function detach() {
    if (MythRPG.battleFx) MythRPG.battleFx.detach();
    clearTimers();
    disposeUnified3d();
    disposeBattleViewer();
    activeSnapshotGetter = null;
    pendingBattle3dMount = null;
    pendingUnified3dMount = null;
    if (activeKeyHandler) {
      global.removeEventListener('keydown', activeKeyHandler);
      activeKeyHandler = null;
    }
    if (global.MathBank && global.MathBank.speech) {
      global.MathBank.speech.stop();
    }
  }

  function getActiveSnapshot() {
    return activeSnapshotGetter ? activeSnapshotGetter() : null;
  }

  global.addEventListener('myth3d:ready', function () {
    if (pendingBattle3dMount && !activeBattleViewer && !activeUnified3d && MythRPG.viewer3d) {
      const fn = pendingBattle3dMount;
      pendingBattle3dMount = null;
      fn();
    }
  });

  global.addEventListener('mythbattle3d:ready', function () {
    if (pendingUnified3dMount && !activeUnified3d && MythRPG.battle3d) {
      const fn = pendingUnified3dMount;
      pendingUnified3dMount = null;
      fn();
    }
  });

  function buildCountsForDay(questionCount, dayNo) {
    const q = Math.max(4, Math.min(12, Math.floor(Number(questionCount) || 8)));
    if (dayNo === 1) {
      const lv1 = Math.ceil(q * 0.625);
      return { 1: lv1, 2: q - lv1, 3: 0, 4: 0 };
    }
    if (dayNo === 2) {
      const lv1 = Math.max(1, Math.floor(q * 0.375));
      return { 1: lv1, 2: q - lv1, 3: 0, 4: 0 };
    }
    const lv1 = Math.max(1, Math.floor(q * 0.25));
    const lv3 = q >= 6 ? 1 : 0;
    return { 1: lv1, 2: Math.max(1, q - lv1 - lv3), 3: lv3, 4: 0 };
  }

  function startDailyMission(container, params, callbacks) {
    detach();
    params = params || {};
    callbacks = callbacks || {};

    const resume = params.resumeSnapshot || null;
    const baseParams = (resume && resume.params) ? Object.assign({}, resume.params, params) : params;

    const unitId = baseParams.unit || '2-1-u1';
    const lessonId = baseParams.lesson || '';
    const isGrade1 =
      String(unitId).indexOf('1-') === 0 ||
      !!(MythRPG.state && MythRPG.state.STORE_KEY && String(MythRPG.state.STORE_KEY).indexOf('math_bank_1_') === 0);
    const isFreeReview = !!baseParams.freeReview;
    const isWrongMode = !!baseParams.wrongMode;
    const isBoss = !isFreeReview && !isWrongMode && MythRPG.state.isBossLesson(unitId, lessonId);
    const questionCount = isBoss ? 15 : Math.max(4, Math.min(20, Number(baseParams.questionCount) || 8));
    const dayNo = Math.max(1, Math.min(3, Number(baseParams.dayNo) || (MythRPG.state.getLessonStars(lessonId) + 1)));

    let roundSet = (resume && resume.roundSet) ? resume.roundSet : (baseParams.roundSet || null);
    if (!roundSet) {
      if (isBoss && global.MathBank.engine.buildCustomSet) {
        const bossSeed = 'BOSS-' + unitId + '-D' + dayNo + '-' + Date.now().toString(36);
        roundSet = global.MathBank.engine.buildCustomSet({
          seed: bossSeed,
          unitIds: [unitId],
          lessonIds: null,
          counts: { 1: 0, 2: 6, 3: 6, 4: 3 },
          layout: 'workbook',
          includeConcept: false,
          title: '단원 보스전 · ' + questionCount + '문제',
          subtitle: '단원 총정리 (유형·응용·심화)'
        });
      } else {
        const counts = buildCountsForDay(questionCount, dayNo);
        roundSet = global.MathBank.engine.buildMissionDaySet({
          unitId: unitId,
          lessonId: lessonId,
          dayNo: dayNo,
          totalDays: 3,
          counts: counts,
          fresh: !!baseParams.fresh
        });
      }
    }

    const questions = (roundSet && roundSet.questions) || [];
    if (!questions.length) {
      container.innerHTML = '<div class="empty-card">문제를 불러오지 못했어요. 월드맵으로 돌아가 다시 시도해 주세요!</div>';
      return;
    }

    const region = MythRPG.data.getRegion(unitId);
    const s = MythRPG.state.get();
    const weapon = MythRPG.data.getItem(s.equipped.weaponId);
    const attackEffect = (weapon && weapon.effect) || 'slash';
    const attackLabel = (weapon && weapon.effectLabel) || '공격';
    const monsterName = isBoss ? region.monster.bossName : region.monster.name;

    let total = questions.length;
    let idx = resume ? Math.max(0, Math.min(total - 1, Number(resume.idx) || 0)) : 0;
    let monsterHp = resume ? Math.max(1, Math.min(total, Number(resume.monsterHp) || (total - idx))) : total;
    let firstTryCorrect = resume ? Math.max(0, Number(resume.firstTryCorrect) || 0) : 0;
    let attemptCount = resume ? Math.max(0, Number(resume.attemptCount) || 0) : 0;
    let hintLevel = resume ? Math.max(0, Number(resume.hintLevel) || 0) : 0;
    let solved = false;
    let revealed = false;
    let typed = resume ? String(resume.typed || '') : '';
    let autoRead = !!s.settings.autoRead;
    let shieldGlow = resume ? !!resume.shieldGlow : false;
    let listenFirstMode = isGrade1 ? loadListenFirstPref() : false;
    let armedChoiceIdx = -1;

    const onQuestionAnswered = callbacks.onQuestionAnswered || function () {};
    const onMissionFinished = callbacks.onMissionFinished || function () {};
    const onExit = callbacks.onExit || function () {};

    function buildSnapshot() {
      const finishedCur = solved || revealed;
      const saveIdx = finishedCur ? (idx + 1) : idx;
      if (saveIdx >= total) return null;
      return {
        params: {
          semester: baseParams.semester || (region && region.semester) || '2-1',
          unit: unitId,
          lesson: lessonId,
          questionCount: questionCount,
          dayNo: dayNo,
          freeReview: isFreeReview,
          wrongMode: isWrongMode
        },
        roundSet: {
          missionStageLabel: (roundSet && roundSet.missionStageLabel) || '',
          questions: questions
        },
        idx: saveIdx,
        total: total,
        monsterHp: Math.max(1, monsterHp),
        firstTryCorrect: firstTryCorrect,
        attemptCount: finishedCur ? 0 : attemptCount,
        hintLevel: finishedCur ? 0 : hintLevel,
        typed: finishedCur ? '' : typed,
        shieldGlow: finishedCur ? false : shieldGlow
      };
    }

    function persistProgress(isLiveBattle) {
      const snap = buildSnapshot();
      if (!snap) {
        MythRPG.state.clearPausedBattle();
        return;
      }
      MythRPG.state.savePausedBattle(snap);
      if (isLiveBattle) {
        MythRPG.state.saveSession({ view: 'battle', battle: snap });
      }
    }

    activeSnapshotGetter = buildSnapshot;

    function getChoiceList(q) {
      if (q && Array.isArray(q.choices) && q.choices.length > 0) return q.choices;
      if (q && q.inputType === 'compare') {
        const p = String(q.prompt || '');
        if (String(q.answer) === '=' || p.indexOf('=') >= 0) return ['>', '=', '<'];
        return ['>', '<'];
      }
      return [];
    }

    function hasReadableChoices(q) {
      if (!q || q.inputType !== 'choice') return false;
      const list = getChoiceList(q);
      return list.length > 0 && list.some(choiceHasKoreanOrSymbol);
    }

    function clearReadingHighlights() {
      container.querySelectorAll('.is-reading-cue, .is-reading-prompt').forEach(function (el) {
        el.classList.remove('is-reading-cue', 'is-reading-prompt');
      });
    }

    function highlightPromptReading() {
      clearReadingHighlights();
      const pEl = container.querySelector('.q-prompt');
      if (pEl) pEl.classList.add('is-reading-prompt');
    }

    function highlightChoiceReading(ci) {
      clearReadingHighlights();
      const wrap = container.querySelector('.choice-item-wrap[data-choice-wrap="' + ci + '"]');
      if (wrap) wrap.classList.add('is-reading-cue');
    }

    function speakText(text) {
      if (global.MathBank && global.MathBank.speech) {
        global.MathBank.speech.speak(normalizeMathSpeech(text), true);
      }
    }

    function speakSingleChoice(ci, q) {
      const list = getChoiceList(q);
      if (ci < 0 || ci >= list.length) return;
      const spoken = normalizeMathSpeech(list[ci]);
      if (!spoken || !global.MathBank || !global.MathBank.speech) return;
      highlightChoiceReading(ci);
      global.MathBank.speech.speak(spoken, true, function () {
        clearReadingHighlights();
      });
    }

    function speakChoicesOnly(q) {
      const list = getChoiceList(q);
      if (!list.length || !global.MathBank || !global.MathBank.speech) return;
      const cues = list.map(function (c, i) {
        const sp = normalizeMathSpeech(c);
        const txt = isCircledNumOnly(c) ? (sp + '.') : ((i + 1) + '번, ' + sp + '.');
        return { text: txt, match: [(i + 1) + '번', sp] };
      });
      if (typeof global.MathBank.speech.speakSynced === 'function') {
        global.MathBank.speech.speakSynced(cues, {
          force: true,
          onCue: function (cueIdx) { highlightChoiceReading(cueIdx); },
          onEnd: function () { clearReadingHighlights(); }
        });
      } else {
        global.MathBank.speech.speak(cues.map(function (c) { return c.text; }).join(' '), true);
      }
    }

    function speakCurrent(q) {
      if (!q || !global.MathBank || !global.MathBank.speech) return;
      const rawPrompt = q.speechText || String(q.prompt || '').replace(/<[^>]+>/g, ' ');
      const storyClue = getMissingStoryClue(q);
      const promptSpoken = normalizeMathSpeech(rawPrompt + (storyClue ? ' ' + storyClue : ''));
      const shouldChainChoices = isGrade1 && hasReadableChoices(q);

      if (shouldChainChoices && typeof global.MathBank.speech.speakSynced === 'function') {
        const list = getChoiceList(q);
        const cues = [{ text: promptSpoken + '.', match: [] }];
        list.forEach(function (c, i) {
          const sp = normalizeMathSpeech(c);
          const txt = isCircledNumOnly(c) ? (sp + '.') : ((i + 1) + '번, ' + sp + '.');
          cues.push({ text: txt, match: [(i + 1) + '번', sp] });
        });
        global.MathBank.speech.speakSynced(cues, {
          force: true,
          onStart: function () { highlightPromptReading(); },
          onCue: function (cueIdx) {
            if (cueIdx === 0) highlightPromptReading();
            else highlightChoiceReading(cueIdx - 1);
          },
          onEnd: function () { clearReadingHighlights(); }
        });
      } else if (shouldChainChoices) {
        const list = getChoiceList(q);
        const full = promptSpoken + '. ' + list.map(function (c, i) {
          const sp = normalizeMathSpeech(c);
          return isCircledNumOnly(c) ? (sp + '.') : ((i + 1) + '번, ' + sp + '.');
        }).join(' ');
        speakText(full);
      } else {
        highlightPromptReading();
        global.MathBank.speech.speak(promptSpoken, true, function () {
          clearReadingHighlights();
        });
      }
    }

    function resetQuestionState() {
      clearTimers();
      clearReadingHighlights();
      attemptCount = 0;
      hintLevel = 0;
      solved = false;
      revealed = false;
      typed = '';
      shieldGlow = false;
      armedChoiceIdx = -1;
    }

    function triggerBattleHit(isWisdomHit) {
      monsterHp = Math.max(0, monsterHp - 1);
      MythRPG.audio.playAttack(attackEffect);
      if (activeBattleViewer && !activeUnified3d) {
        activeBattleViewer.playAttack();
      }

      const heroEl = container.querySelector('.bs-hero-wrap');
      const monsterEl = container.querySelector('.bs-monster-wrap');
      const fxHost = container.querySelector('#bs-fx-host');
      const hpBar = container.querySelector('#bs-hp-bar');
      const hpNum = container.querySelector('#bs-hp-num');

      if (!activeUnified3d && heroEl) {
        heroEl.classList.remove('is-attacking');
        void heroEl.offsetWidth;
        heroEl.classList.add('is-attacking');
      }
      if (fxHost) {
        if (activeUnified3d) {
          fxHost.innerHTML = '';
        } else {
          fxHost.innerHTML =
            '<div class="bs-fx-anim fx-type-' + attackEffect + '">' +
              MythRPG.art.renderAttackFX(attackEffect) +
            '</div>' +
            '<div class="bs-dmg-pop">' + (isWisdomHit ? '✨ -1' : '효과가 굉장했다! -1 💥') + '</div>';
        }
      }
      if (!activeUnified3d && monsterEl) {
        global.setTimeout(function () {
          monsterEl.classList.remove('is-hit');
          void monsterEl.offsetWidth;
          monsterEl.classList.add('is-hit');
          if (monsterHp <= 0) monsterEl.classList.add('is-defeated');
        }, 160);
      }
      if (hpBar && !MythRPG.battleFx) {
        hpBar.innerHTML = renderHpSegments(monsterHp, total);
      }
      if (hpNum) {
        hpNum.textContent = monsterHp + '/' + total;
      }
      if (MythRPG.battleFx) {
        MythRPG.battleFx.onHit({
          isWisdomHit: isWisdomHit,
          attackEffect: attackEffect,
          monsterHp: monsterHp,
          total: total,
          isBoss: isBoss
        });
      }
    }

    function renderHpSegments(hp, maxHp) {
      const ratio = maxHp > 0 ? hp / maxHp : 0;
      const tier = ratio > 0.55 ? 'is-high' : ratio > 0.28 ? 'is-mid' : 'is-low';
      let html = '';
      for (let i = 0; i < maxHp; i++) {
        html += '<span class="hp-seg ' + tier + (i < hp ? ' filled' : ' broken') + '"></span>';
      }
      return html;
    }

    function handleAnswerSubmit(val, q) {
      if (solved || revealed) return;
      const expected = String(q.answer).trim();
      const actual = String(val).trim();
      if (!actual) return;

      armedChoiceIdx = -1;
      clearReadingHighlights();
      attemptCount += 1;
      const isCorrect = actual === expected;

      if (isCorrect) {
        clearTimers();
        solved = true;
        shieldGlow = false;
        if (attemptCount <= 2 && hintLevel < 3) firstTryCorrect += 1;
        MythRPG.state.recordQuestionAttempt(true, q);
        if (params.wrongMode && q.originWrongKey) {
          MythRPG.state.removeWrongNote(q.originWrongKey);
        }
        if (global.MathBank && global.MathBank.speech) global.MathBank.speech.stop();

        renderLowerOnly(q);
        triggerBattleHit(false);
        persistProgress(true);
        MythRPG.audio.burstSparkles(18);

        onQuestionAnswered({ isCorrect: true, attemptCount: attemptCount, question: q, revealed: false });

        activeAutoTimer = global.setTimeout(function () {
          activeAutoTimer = null;
          if (!document.body.contains(container)) return;
          if (solved && idx < total) goNext(true);
        }, 1280);
      } else {
        if (attemptCount === 1) {
          MythRPG.state.recordQuestionAttempt(false, q);
        }
        const isTwoChoice = Array.isArray(q.choices) && q.choices.length <= 2;
        if (isTwoChoice) {
          clearTimers();
          revealed = true;
          shieldGlow = false;
          typed = '';
          MythRPG.audio.playGentleWrong();
          if (global.MathBank && global.MathBank.speech) global.MathBank.speech.stop();
          renderLowerOnly(q);
          triggerBattleHit(true);
          persistProgress(true);
          onQuestionAnswered({ isCorrect: false, attemptCount: attemptCount, question: q, revealed: true });
          speakText('아쉬워요! 정답을 확인하고 다음 문제로 넘어가요.');
          return;
        }
        shieldGlow = true;
        MythRPG.audio.playGentleWrong();
        if (activeBattleViewer && !activeUnified3d) {
          activeBattleViewer.playOneShot('Cheer');
        }
        const effHints = getEffectiveHints(q);
        if (hintLevel === 0 && effHints.length > 0) {
          hintLevel = 1;
        }
        typed = '';
        syncBattleView(false);
        if (MythRPG.battleFx) MythRPG.battleFx.onGuard();
        persistProgress(true);

        onQuestionAnswered({ isCorrect: false, attemptCount: attemptCount, question: q, revealed: false });
        speakText('괜찮아요! 힌트 방패를 보고 다시 도전해 볼까요?');
      }
    }

    function handleGiveUp(q) {
      if (solved || revealed) return;
      clearTimers();
      clearReadingHighlights();
      armedChoiceIdx = -1;
      revealed = true;
      shieldGlow = false;
      if (attemptCount === 0) {
        MythRPG.state.recordQuestionAttempt(false, q);
      }
      typed = '';
      if (global.MathBank && global.MathBank.speech) global.MathBank.speech.stop();
      renderLowerOnly(q);
      triggerBattleHit(true);
      persistProgress(true);
      onQuestionAnswered({ isCorrect: true, attemptCount: attemptCount + 1, question: q, revealed: true });
    }

    function openNextHint(q) {
      const hints = getEffectiveHints(q);
      if (!hints.length || solved || revealed) return;
      if (hintLevel < hints.length) {
        hintLevel += 1;
      }
      shieldGlow = false;
      MythRPG.audio.playShieldHint();
      syncBattleView(false);
      persistProgress(true);
      const txt = hints[hintLevel - 1];
      if (txt) speakText(hintLevel + '단계 힌트. ' + txt);
    }

    function goNext(isAuto) {
      clearTimers();
      clearReadingHighlights();
      if (global.MathBank && global.MathBank.speech) global.MathBank.speech.stop();
      if (!isAuto) MythRPG.audio.playTap();
      idx += 1;
      if (idx >= total) {
        MythRPG.state.clearPausedBattle();
        MythRPG.state.saveSession({ view: 'home', modal: null });
        detach();
        onMissionFinished({
          score: Math.round((firstTryCorrect / total) * 100),
          firstTryCorrect: firstTryCorrect,
          total: total,
          unit: unitId,
          lesson: lessonId,
          dayNo: dayNo,
          freeReview: isFreeReview,
          wrongMode: isWrongMode
        });
        return;
      }
      resetQuestionState();
      syncBattleView(true);
      if (MythRPG.battleFx) MythRPG.battleFx.onNextQuestion();
      persistProgress(true);
      if (autoRead && questions[idx]) speakCurrent(questions[idx]);
    }

    function buildQuestionCardHTML(q) {
      const lvl = global.MathBank.curriculum.getLevel(q.level || 1);
      const locked = solved || revealed;
      const ansText = q.answerDisplay || (String(q.answer) + (q.answerUnit ? ' ' + q.answerUnit : ''));
      const choices = getChoiceList(q);
      const readableChoices = hasReadableChoices(q);
      const showChoiceAudio = q.inputType === 'choice' && (isGrade1 || readableChoices);
      const useTwoTapConfirm = isGrade1 && listenFirstMode && readableChoices && !locked;

      let inputHTML = '';
      if (q.inputType === 'choice') {
        const cols = choices.length <= 3 ? 'cols-3' : 'cols-2';
        inputHTML =
          '<div class="choice-grid ' + cols + '">' +
          choices.map(function (c, i) {
            const isAns = String(c) === String(q.answer);
            const isArmed = useTwoTapConfirm && armedChoiceIdx === i;
            const stateCls = solved && isAns ? ' correct' : revealed && isAns ? ' revealed-ans' : isArmed ? ' is-armed' : '';
            if (showChoiceAudio) {
              const showNumBadge = !isCircledNumOnly(c);
              return (
                '<div class="choice-item-wrap" data-choice-wrap="' + i + '">' +
                  '<button type="button" class="choice-btn' + stateCls + '" data-choice="' + i + '" ' + (locked ? 'disabled' : '') + '>' +
                    (showNumBadge ? '<span class="choice-num-badge">' + (i + 1) + '</span>' : '') +
                    '<span class="choice-txt-main">' + c + '</span>' +
                    (useTwoTapConfirm ? '<span class="choice-armed-hint">한 번 더 누르면 선택</span>' : '') +
                  '</button>' +
                  '<button type="button" class="choice-speak-btn" data-choice-speak="' + i + '" title="' + (i + 1) + '번 보기 읽어주기" aria-label="' + (i + 1) + '번 보기 읽어주기">' +
                    SPEAKER_SVG +
                  '</button>' +
                '</div>'
              );
            }
            return '<button type="button" class="choice-btn' + stateCls + '" data-choice="' + i + '" ' + (locked ? 'disabled' : '') + '>' + c + '</button>';
          }).join('') +
          '</div>';
      } else if (q.inputType === 'compare') {
        inputHTML =
          '<div class="choice-grid cols-' + choices.length + ' compare-grid">' +
          choices.map(function (c, i) {
            const isAns = String(c) === String(q.answer);
            const stateCls = solved && isAns ? ' correct' : revealed && isAns ? ' revealed-ans' : '';
            return '<button type="button" class="choice-btn cmp-btn' + stateCls + '" data-choice="' + i + '" ' + (locked ? 'disabled' : '') + '>' + c + '</button>';
          }).join('') +
          '</div>';
      } else {
        inputHTML =
          '<div class="kp-wrap">' +
            '<div class="kp-display-box' + (revealed ? ' is-revealed' : solved ? ' is-solved' : '') + '">' +
              '<span class="kp-lbl">정답</span>' +
              '<span class="kp-val" id="kp-display">' + (locked ? q.answer : (typed || '___')) + '</span>' +
              (q.answerUnit ? '<span class="kp-unit">' + q.answerUnit + '</span>' : '') +
            '</div>' +
            '<div class="kp-grid">' +
              ['1', '2', '3', '4', '5', '6', '7', '8', '9', '⌫', '0', '확인'].map(function (k) {
                const cls = k === '확인' ? 'kp-key ok' : k === '⌫' ? 'kp-key del' : 'kp-key';
                return '<button type="button" class="' + cls + '" data-kp="' + k + '" ' + (locked ? 'disabled' : '') + '>' + k + '</button>';
              }).join('') +
            '</div>' +
          '</div>';
      }

      const storyClue = getMissingStoryClue(q);
      const storyClueHTML = storyClue
        ? '<div class="q-story-clue-box">' +
            '<div class="q-story-clue-head">놀이 설명</div>' +
            '<div class="q-story-clue-txt">' + storyClue + '</div>' +
          '</div>'
        : '';

      const hints = getEffectiveHints(q);
      const hasHintsShown = !locked && hintLevel > 0 && hints.length > 0;
      const canMoreHint = !locked && hintLevel < hints.length;
      const canGiveUp = !locked && (attemptCount > 0 || hintLevel > 0);

      const assistHTML = (hasHintsShown || canGiveUp)
        ? '<div class="hint-ladder myth-hint-ladder">' +
            (hasHintsShown
              ? '<div class="hint-bubbles">' +
                hints.slice(0, hintLevel).map(function (h, hi) {
                  return '<div class="hint-item">' +
                    '<div class="hint-item-head"><b>🛡️ 아테나의 ' + (hi + 1) + '단계 힌트</b>' +
                    '<button type="button" class="hint-speak-btn" data-hidx="' + hi + '" title="힌트 읽어주기">🔊</button></div>' +
                    '<div class="hint-item-txt">' + h + '</div>' +
                  '</div>';
                }).join('') +
                '</div>'
              : '') +
            '<div class="hint-actions">' +
              (canMoreHint
                ? '<button type="button" class="btn btn-gold btn-sm" id="btn-more-hint">🛡️ ' + (hintLevel + 1) + '단계 힌트 더 보기</button>'
                : '') +
              (canGiveUp
                ? '<button type="button" class="btn btn-soft btn-sm btn-giveup" id="btn-give-up">💡 정답 배우고 넘어가기</button>'
                : '') +
            '</div>' +
          '</div>'
        : '';

      let feedbackHTML = '';
      if (solved) {
        feedbackHTML =
          '<div class="q-feedback correct auto-adv" id="q-feedback">' +
            '<div class="fb-row fb-auto-row">' +
              '<div class="fb-text">' +
                '<div class="fb-title">⚡ 명중! 정답은 <span class="fb-ans-chip">' + ansText + '</span>! (' + attackLabel + ' 타격!)</div>' +
                '<div class="fb-desc">' + (idx < total - 1 ? '잠시 후 다음 문제가 나타나요...' : '몬스터를 물리쳤어요! 보상을 받으러 가요!') + '</div>' +
              '</div>' +
              '<button type="button" class="btn btn-success btn-sm fb-skip-wait" id="btn-next-q">' +
                (idx < total - 1 ? '다음 문제 ➜' : '보상 받기 🎁') +
              '</button>' +
            '</div>' +
            '<div class="fb-auto-bar" aria-hidden="true"><span class="fb-auto-fill"></span></div>' +
          '</div>';
      } else if (revealed) {
        feedbackHTML =
          '<div class="q-feedback revealed" id="q-feedback">' +
            '<div class="fb-row">' +
              '<div class="fb-text">' +
                '<div class="fb-title">💡 잘 배웠어요! 정답은 <span class="fb-ans-chip is-reveal">' + ansText + '</span>이에요</div>' +
                '<div class="fb-desc">' + (q.explanation || '다음에 비슷한 문제가 나오면 자신 있게 맞힐 수 있어요!') + '</div>' +
              '</div>' +
              '<button type="button" class="btn btn-primary btn-sm" id="btn-next-q">' +
                (idx < total - 1 ? '다음 문제 ➜' : '결과 보기 🏆') +
              '</button>' +
            '</div>' +
          '</div>';
      }

      const visualHTML = q.visual ? '<div class="q-visual">' + global.MathBank.visuals.render(q.visual) + '</div>' : '';

      const metaRightHTML =
        (isGrade1 && readableChoices
          ? '<button type="button" class="q-tts-pill ' + (listenFirstMode ? 'is-mode-on' : 'is-mode-off') + '" id="q-listen-mode" title="보기를 한 번 눌러 들어보고, 두 번째 눌러 정답을 고릅니다">' +
              (listenFirstMode ? '들어보고 선택' : '바로 선택') +
            '</button>'
          : '') +
        (showChoiceAudio
          ? '<button type="button" class="q-tts-pill" id="q-speak-choices" title="보기 전체 차례대로 읽어주기">' +
              SPEAKER_SVG_SM + '<span>보기 듣기</span>' +
            '</button>'
          : '') +
        '<button type="button" class="mini-speak-btn" id="q-speak" title="문제 읽어주기">🔊</button>';

      return (
        '<div class="quiz-card myth-quiz-card">' +
          '<div class="quiz-top myth-quiz-top">' +
            '<div class="q-meta-left">' +
              '<span class="q-count">문제 ' + (idx + 1) + ' / ' + total + '</span>' +
              '<span class="lvl-pill" style="background:' + lvl.soft + ';color:' + lvl.dark + ';border-color:' + lvl.color + ';">' + lvl.badge + '</span>' +
              (roundSet.missionStageLabel ? '<span class="myth-stage-pill">' + roundSet.missionStageLabel + '</span>' : '') +
            '</div>' +
            '<div class="q-meta-right">' + metaRightHTML + '</div>' +
          '</div>' +
          '<div class="q-body' + (q.inputType === 'keypad' ? ' has-keypad' : '') + '">' +
            '<div class="q-stem">' +
              '<div class="q-prompt-row">' +
                '<div class="q-prompt"><span class="q-num-circle">' + (idx + 1) + '</span><span class="q-prompt-text">' + q.prompt + '</span></div>' +
              '</div>' +
              storyClueHTML +
              visualHTML +
              assistHTML +
            '</div>' +
            '<div class="q-interact">' + inputHTML + '</div>' +
          '</div>' +
          feedbackHTML +
        '</div>'
      );
    }

    function bindLowerEvents(q) {
      const lower = container.querySelector('#battle-quiz-lower');
      if (!lower) return;
      const hints = getEffectiveHints(q);
      const readableChoices = hasReadableChoices(q);

      const speakBtn = lower.querySelector('#q-speak');
      if (speakBtn) {
        speakBtn.addEventListener('click', function () {
          MythRPG.audio.playTap();
          speakCurrent(q);
        });
      }

      const speakChoicesBtn = lower.querySelector('#q-speak-choices');
      if (speakChoicesBtn) {
        speakChoicesBtn.addEventListener('click', function () {
          MythRPG.audio.playTap();
          speakChoicesOnly(q);
        });
      }

      const listenModeBtn = lower.querySelector('#q-listen-mode');
      if (listenModeBtn) {
        listenModeBtn.addEventListener('click', function () {
          MythRPG.audio.playTap();
          listenFirstMode = !listenFirstMode;
          armedChoiceIdx = -1;
          saveListenFirstPref(listenFirstMode);
          renderLowerOnly(q);
        });
      }

      lower.querySelectorAll('[data-choice-speak]').forEach(function (btn) {
        btn.addEventListener('click', function (e) {
          e.stopPropagation();
          const ci = Number(btn.getAttribute('data-choice-speak'));
          speakSingleChoice(ci, q);
        });
      });

      lower.querySelectorAll('.hint-speak-btn').forEach(function (btn) {
        btn.addEventListener('click', function () {
          const hi = Number(btn.getAttribute('data-hidx'));
          if (hints[hi]) speakText((hi + 1) + '단계 힌트. ' + hints[hi]);
        });
      });

      const moreHintBtn = lower.querySelector('#btn-more-hint');
      if (moreHintBtn) {
        moreHintBtn.addEventListener('click', function () { openNextHint(q); });
      }

      const giveUpBtn = lower.querySelector('#btn-give-up');
      if (giveUpBtn) {
        giveUpBtn.addEventListener('click', function () { handleGiveUp(q); });
      }

      const choiceList = getChoiceList(q);
      lower.querySelectorAll('[data-choice]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          if (solved || revealed) return;
          const ci = Number(btn.getAttribute('data-choice'));
          if (ci < 0 || ci >= choiceList.length) return;

          if (isGrade1 && listenFirstMode && readableChoices) {
            if (armedChoiceIdx !== ci) {
              armedChoiceIdx = ci;
              lower.querySelectorAll('[data-choice]').forEach(function (b) {
                b.classList.toggle('is-armed', Number(b.getAttribute('data-choice')) === ci);
              });
              speakSingleChoice(ci, q);
              return;
            }
          }

          handleAnswerSubmit(choiceList[ci], q);
        });
      });

      lower.querySelectorAll('[data-kp]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          if (solved || revealed) return;
          const k = btn.getAttribute('data-kp');
          if (k === '확인') {
            handleAnswerSubmit(typed, q);
          } else if (k === '⌫') {
            MythRPG.audio.playTap();
            typed = typed.slice(0, -1);
            const disp = lower.querySelector('#kp-display');
            if (disp) disp.textContent = typed || '___';
            persistProgress(true);
          } else {
            MythRPG.audio.playPop();
            if (typed.length < 5) {
              typed += k;
              const disp = lower.querySelector('#kp-display');
              if (disp) disp.textContent = typed;
              persistProgress(true);
            }
          }
        });
      });

      const nextBtn = lower.querySelector('#btn-next-q');
      if (nextBtn) {
        nextBtn.addEventListener('click', function () { goNext(false); });
      }
    }

    function renderLowerOnly(q) {
      const lower = container.querySelector('#battle-quiz-lower');
      if (!lower) return;
      lower.innerHTML = buildQuestionCardHTML(q);
      bindLowerEvents(q);
    }

    function updateStageUI(clearFx) {
      const q = questions[idx];
      if (!q) return;
      const hints = getEffectiveHints(q);
      const hasMoreHint = !solved && !revealed && hintLevel < hints.length;

      const progNum = container.querySelector('#bs-progress-num');
      if (progNum) progNum.textContent = (idx + 1) + ' / ' + total;

      const autoBtn = container.querySelector('#bs-autoread');
      if (autoBtn) {
        autoBtn.classList.toggle('is-on', autoRead);
        autoBtn.textContent = '🔊 ' + (autoRead ? 'ON' : 'OFF');
      }

      const shieldBtn = container.querySelector('#bs-athena-shield');
      if (shieldBtn) {
        shieldBtn.classList.toggle('is-glowing', !!shieldGlow);
        shieldBtn.disabled = !hasMoreHint;
        const stxt = shieldBtn.querySelector('.shield-txt');
        if (stxt) {
          stxt.textContent = hasMoreHint
            ? (hintLevel === 0 ? '아테나의 힌트 방패' : '힌트 방패 (' + (hintLevel + 1) + '/' + hints.length + ')')
            : (hints.length ? '모든 힌트 열림 ✨' : '힌트 방패');
        }
      }

      if (clearFx) {
        const fxHost = container.querySelector('#bs-fx-host');
        if (fxHost) fxHost.innerHTML = '';
      }
    }

    function syncBattleView(clearFx) {
      const q = questions[idx];
      if (!q) return;
      updateStageUI(clearFx);
      renderLowerOnly(q);
    }

    function mountBattleShell() {
      const p = region.palette;
      const arenaBg = (region && region.mapBg) || './assets/bg-battle-arena.webp';
      const modeBadge = isWrongMode
        ? '🔄 오답 도전'
        : isFreeReview
          ? '📚 자유 복습'
          : (region.code + ' · ' + dayNo + '일 차');

      container.innerHTML =
        '<div class="battle-view">' +
          '<section class="battle-stage is-3d-arena" style="--bs-sky-top:' + p.skyTop + ';--bs-sky-bot:' + p.skyBot + ';--bs-ground:' + p.ground + ';--mon-type:' + (region.typeColor || '#0284C7') + ';--bs-arena-bg:url(\'' + arenaBg + '\');">' +
            /* 1) 최상단 제어 바 */
            '<div class="bs-top-ctrl">' +
              '<button type="button" class="bs-mini-btn" id="bs-exit" title="월드맵으로 돌아가기">← 월드맵</button>' +
              '<span class="bs-progress-pill">' +
                modeBadge + ' · <b id="bs-progress-num">' + (idx + 1) + ' / ' + total + '</b>' +
              '</span>' +
              '<button type="button" class="bs-mini-btn' + (autoRead ? ' is-on' : '') + '" id="bs-autoread" title="문제 자동 읽어주기">🔊 ' + (autoRead ? 'ON' : 'OFF') + '</button>' +
            '</div>' +

            /* 2) 상단 HUD 바 (좌: READY/ULT, 우: 몬스터 HP — 캐릭터와 100% 분리) */
            '<div class="bs-hud-dock">' +
              '<div class="bs-mid-bar">' +
                '<div class="bs-poke-plate">' +
                  '<div class="bpp-top">' +
                    '<span class="bpp-name">' + (isBoss ? '👑 ' : '') + monsterName + '</span>' +
                    '<span class="bpp-type" style="background:' + (region.typeColor || '#0284C7') + ';">' + (region.typeBadge || '⚡ 신화') + '</span>' +
                    '<span class="bs-hp-num" id="bs-hp-num">' + monsterHp + '/' + total + '</span>' +
                  '</div>' +
                  '<div class="bs-hp-bar" id="bs-hp-bar" aria-label="몬스터 체력">' + renderHpSegments(monsterHp, total) + '</div>' +
                '</div>' +
              '</div>' +
            '</div>' +

            /* 3) 중앙 3D 배틀 전용 무대 (가리는 UI 없음!) */
            '<div class="bs-stage-viewport">' +
              '<div class="battle-3d-arena-host" id="battle-3d-arena-host" aria-hidden="true"></div>' +
              '<div class="bs-fallback-row">' +
                '<div class="bs-hero-wrap">' +
                  '<div class="hero-3d-host is-battle-3d" id="battle-3d-host" aria-label="전투 중인 3D 영웅"></div>' +
                '</div>' +
                '<div class="bs-monster-wrap' + (monsterHp <= 0 ? ' is-defeated' : '') + '">' +
                  MythRPG.art.renderMonsterSVG(region.monster.id, isBoss) +
                '</div>' +
              '</div>' +
              '<div class="bs-fx-host" id="bs-fx-host" aria-hidden="true"></div>' +
            '</div>' +

            /* 4) 하단 힌트 방패 도크 (캐릭터 발밑 아래 배치) */
            '<div class="bs-bottom-bar">' +
              '<button type="button" class="athena-shield-btn" id="bs-athena-shield">' +
                '<span class="shield-ico">🛡️</span>' +
                '<span class="shield-txt">아테나의 힌트 방패</span>' +
              '</button>' +
            '</div>' +
          '</section>' +

          '<section class="battle-quiz-lower" id="battle-quiz-lower"></section>' +
        '</div>';

      const stageEl = container.querySelector('.battle-stage');
      const unifiedHost = container.querySelector('#battle-3d-arena-host');
      const battleHeroHost = container.querySelector('#battle-3d-host');

      function mountFallbackHero() {
        if (activeUnified3d || !battleHeroHost || !document.body.contains(battleHeroHost)) return;
        disposeBattleViewer();
        if (MythRPG.viewer3d) {
          activeBattleViewer = MythRPG.viewer3d.mount(battleHeroHost, {
            mode: 'battle',
            equipped: s.equipped
          });
        } else {
          battleHeroHost.innerHTML = MythRPG.art.renderPaperDoll(s.equipped, { className: 'is-battle', mood: 'idle' });
          pendingBattle3dMount = mountFallbackHero;
        }
      }

      function mountUnifiedBattle3D() {
        if (!unifiedHost || !document.body.contains(unifiedHost)) return;
        if (MythRPG.battle3d && typeof MythRPG.battle3d.mount === 'function') {
          disposeBattleViewer();
          disposeUnified3d();
          const mounted = MythRPG.battle3d.mount(unifiedHost, {
            unitId: unitId,
            region: region,
            equipped: s.equipped,
            isBoss: isBoss,
            monsterHp: monsterHp,
            total: total
          });
          if (mounted) {
            activeUnified3d = mounted;
            if (stageEl) stageEl.classList.add('has-unified-3d');
            if (isBoss && total > 0 && (monsterHp / total) <= 0.5 && monsterHp > 0) {
              mounted.setBossRage(true);
            }
            return;
          }
        } else {
          pendingUnified3dMount = mountUnifiedBattle3D;
        }
        mountFallbackHero();
      }
      mountUnifiedBattle3D();

      container.querySelector('#bs-exit').addEventListener('click', function () {
        persistProgress(false);
        detach();
        MythRPG.audio.playTap();
        onExit({ paused: true });
      });

      container.querySelector('#bs-autoread').addEventListener('click', function () {
        MythRPG.audio.playTap();
        autoRead = !autoRead;
        MythRPG.state.updateSettings({ autoRead: autoRead });
        updateStageUI(false);
        const curQ = questions[idx];
        if (autoRead && curQ && !solved && !revealed) speakCurrent(curQ);
      });

      const shieldBtn = container.querySelector('#bs-athena-shield');
      if (shieldBtn) {
        shieldBtn.addEventListener('click', function () {
          const curQ = questions[idx];
          if (curQ) openNextHint(curQ);
        });
      }

      syncBattleView(true);
      persistProgress(true);
      if (MythRPG.battleFx) {
        MythRPG.battleFx.initStage(container, {
          isBoss: isBoss,
          monsterHp: monsterHp,
          total: total
        });
      }
    }

    activeKeyHandler = function (e) {
      if (!document.body.contains(container)) {
        detach();
        return;
      }
      if (document.querySelector('.myth-modal-backdrop')) return;
      const tag = e.target && e.target.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (idx >= total) return;
      const q = questions[idx];
      if (solved || revealed) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          goNext(false);
        }
        return;
      }
      if (q.inputType !== 'keypad') return;
      if (e.key >= '0' && e.key <= '9') {
        if (typed.length < 5) {
          MythRPG.audio.playPop();
          typed += e.key;
          const disp = container.querySelector('#kp-display');
          if (disp) disp.textContent = typed;
          persistProgress(true);
        }
      } else if (e.key === 'Backspace') {
        if (typed.length > 0) {
          MythRPG.audio.playTap();
          typed = typed.slice(0, -1);
          const disp = container.querySelector('#kp-display');
          if (disp) disp.textContent = typed || '___';
          persistProgress(true);
        }
      } else if (e.key === 'Enter') {
        if (typed.length > 0) {
          e.preventDefault();
          handleAnswerSubmit(typed, q);
        }
      }
    };
    global.addEventListener('keydown', activeKeyHandler);

    mountBattleShell();
    if (autoRead && questions[idx]) speakCurrent(questions[idx]);
  }

  MythRPG.bridge = {
    startDailyMission: startDailyMission,
    detach: detach,
    getActiveSnapshot: getActiveSnapshot
  };
})(window);
