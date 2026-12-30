/* =========================================================
   math-world/js/quiz-unified.js · 산 던전 & 단원 퀴즈 통합 반응형 어댑터 퍼사드
   - 하위 분할: js/quiz/unified-core.js, unified-inputs-html.js, unified-inputs-bind.js,
     unified-modals.js, unified-unit-modal.js
   - WorldApp.quiz 3단계 최종 병합 (bank-bridge -> quiz -> quiz-unified) 및 WorldApp.bankBridge 연동 유지
   ========================================================= */
(function (global) {
  'use strict';
  const WorldApp = (global.WorldApp = global.WorldApp || {});
  const ns = WorldApp._quizUnified || {};
  const openUnifiedQuestionModal = ns.openUnifiedQuestionModal;
  const openUnifiedUnitQuizModal = ns.openUnifiedUnitQuizModal;

  // 기존 WorldApp.quiz / WorldApp.bankBridge 인터페이스에 안전하게 연결
  WorldApp.quiz = WorldApp.quiz || {};
  if (typeof openUnifiedQuestionModal === 'function') {
    WorldApp.quiz.openQuestionModal = openUnifiedQuestionModal;
    WorldApp.quiz.openUnifiedQuestionModal = openUnifiedQuestionModal;
  }
  if (typeof openUnifiedUnitQuizModal === 'function') {
    WorldApp.quiz.openUnitQuizModal = openUnifiedUnitQuizModal;
    WorldApp.quiz.openUnifiedUnitQuizModal = openUnifiedUnitQuizModal;
    if (WorldApp.bankBridge) {
      WorldApp.bankBridge.openUnitQuizModal = openUnifiedUnitQuizModal;
    }
  }
})(window);
