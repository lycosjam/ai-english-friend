/* =========================================================
   math-world/js/quiz-unified.js · 산 던전 & 단원 퀴즈 통합 반응형 어댑터 퍼사드
   - 하위 분할: js/quiz/unified-core.js, unified-inputs-html.js, unified-inputs-bind.js,
                unified-modals.js, unified-unit-modal.js
   - WorldApp.quiz 3단계 최종 병합 (bank-bridge -> quiz -> quiz-unified) 및 WorldApp.bankBridge 연동 유지
   - [개선] openSingleQuestion(마을 직업탐험): 정답/오답 시 아이별·일별 누적 통계·오답노트 자동 전송
   ========================================================= */
(function (global) {
  'use strict';
  const WorldApp = (global.WorldApp = global.WorldApp || {});
  const ns = WorldApp._quizUnified || {};
  const openUnifiedQuestionModal = ns.openUnifiedQuestionModal;
  const openUnifiedUnitQuizModal = ns.openUnifiedUnitQuizModal;

  function pickOneMathQuestion() {
    const state = WorldApp.state;
    const stages = WorldApp.stages;
    const pid = (state && state.getActiveProfileId) ? state.getActiveProfileId() : 'p1';
    const g = (state && state.getGrade) ? state.getGrade() : 1;
    const bankGrade = (state && state.getBankGrade) ? state.getBankGrade() : g;
    const stObj = (state && state.get) ? state.get() : {};
    const stageIdx = Math.max(0, Math.floor(Number(stObj.stageIndex) || 0));

    const cfgP = (WorldApp.bankBridge && typeof WorldApp.bankBridge.getMountainConfig === 'function')
      ? WorldApp.bankBridge.getMountainConfig(pid).catch(function () { return null; })
      : Promise.resolve(null);

    return cfgP.then(function (rawCfg) {
      const mCfg = rawCfg || { calcCount: 7, unitCount: 3, calcSource: 'world_stage', calcTopicIds: [], calcStyle: 'mix' };
      const cCnt = Math.max(0, Number(mCfg.calcCount != null ? mCfg.calcCount : 7));
      const uCnt = Math.max(0, Number(mCfg.unitCount != null ? mCfg.unitCount : 3));
      const wantUnit = uCnt > 0 && (cCnt <= 0 || Math.random() < (uCnt / (cCnt + uCnt)));

      if (!stages || typeof stages.generateMixedMountainDungeon !== 'function') {
        const fb = stages && stages.generateDungeonQuestions ? stages.generateDungeonQuestions(g, stageIdx, 1) : null;
        return fb && fb.questions && fb.questions[0]
          ? { question: fb.questions[0], stage: fb.stage, profileId: pid, grade: g, bankGrade: bankGrade }
          : null;
      }

      const req = Object.assign({}, mCfg, { calcCount: wantUnit ? 0 : 1, unitCount: wantUnit ? 1 : 0 });
      return stages.generateMixedMountainDungeon({
        grade: g,
        bankGrade: bankGrade,
        stageIndex: stageIdx,
        childId: pid,
        mountainConfig: req
      }).then(function (gen) {
        if (gen && Array.isArray(gen.questions) && gen.questions[0]) {
          return { question: gen.questions[0], stage: gen.stage, profileId: pid, grade: g, bankGrade: bankGrade };
        }
        const fb = stages.generateDungeonQuestions(g, stageIdx, 1);
        return fb && fb.questions && fb.questions[0]
          ? { question: fb.questions[0], stage: fb.stage, profileId: pid, grade: g, bankGrade: bankGrade }
          : null;
      });
    });
  }

  function openSingleQuestion(opts) {
    opts = opts || {};
    const subject = opts.subject || 'math';
    const onResult = typeof opts.onResult === 'function' ? opts.onResult : function () {};
    const onCancel = typeof opts.onCancel === 'function' ? opts.onCancel : function () {};

    if (typeof openUnifiedQuestionModal !== 'function' || subject !== 'math') {
      onCancel();
      return;
    }

    const isStale = typeof opts.isStale === 'function' ? opts.isStale : function () { return false; };

    pickOneMathQuestion().then(function (picked) {
      if (isStale()) return;
      if (!picked || !picked.question) {
        onCancel();
        return;
      }
      const q = picked.question;
      const baseCash = Number(q.cashReward) || (q.kind === 'unit' ? 10 : 5);
      let resolved = false;
      let reported = false;
      let wrongTimer = null;

      function emitResult(ok) {
        if (reported) return;
        reported = true;
        if (WorldApp.bankBridge && typeof WorldApp.bankBridge.reportSingleQuestion === 'function') {
          WorldApp.bankBridge.reportSingleQuestion({
            question: q,
            stage: picked.stage,
            correct: !!ok,
            profileId: picked.profileId,
            grade: picked.grade,
            bankGrade: picked.bankGrade
          });
        }
        onResult(ok, { question: q, cashReward: ok ? baseCash : 0, subject: subject });
      }

      openUnifiedQuestionModal({
        question: q,
        stage: picked.stage,
        rockNo: 1,
        totalRocks: 1,
        _silent: !!opts.silent,
        onWrong: function () {
          if (resolved) return;
          resolved = true;
          const modal = document.getElementById('mwq-modal');
          if (modal) modal.style.pointerEvents = 'none';
          wrongTimer = setTimeout(function () {
            wrongTimer = null;
            const closeBtn = document.getElementById('q-close');
            if (closeBtn) closeBtn.click();
            emitResult(false);
          }, 520);
        },
        onSolved: function () {
          if (resolved) return;
          resolved = true;
          if (wrongTimer) { clearTimeout(wrongTimer); wrongTimer = null; }
          emitResult(true);
        },
        onCancel: function () {
          if (wrongTimer) {
            clearTimeout(wrongTimer);
            wrongTimer = null;
            emitResult(false);
            return;
          }
          if (!resolved) onCancel();
        }
      });

      if (opts.title) {
        const titleEl = document.querySelector('#mwq-modal .w-modal-title');
        if (titleEl) titleEl.textContent = String(opts.title);
      }
    }).catch(function () {
      if (!isStale()) onCancel();
    });
  }

  // 기존 WorldApp.quiz / WorldApp.bankBridge 인터페이스에 안전하게 연결
  WorldApp.quiz = WorldApp.quiz || {};
  if (typeof openUnifiedQuestionModal === 'function') {
    WorldApp.quiz.openQuestionModal = openUnifiedQuestionModal;
    WorldApp.quiz.openUnifiedQuestionModal = openUnifiedQuestionModal;
    WorldApp.quiz.openSingleQuestion = openSingleQuestion;
  }
  if (typeof openUnifiedUnitQuizModal === 'function') {
    WorldApp.quiz.openUnitQuizModal = openUnifiedUnitQuizModal;
    WorldApp.quiz.openUnifiedUnitQuizModal = openUnifiedUnitQuizModal;
    if (WorldApp.bankBridge) {
      WorldApp.bankBridge.openUnitQuizModal = openUnifiedUnitQuizModal;
    }
  }
})(window);
