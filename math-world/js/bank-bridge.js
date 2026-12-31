/* =========================================================
   math-world/js/bank-bridge.js · 통합 math-bank(C안) 멀티 가족 연동 브리지 퍼사드
   - 하위 분할: js/bridge/bank-cloud.js, js/bridge/bank-report-unit.js
   - WorldApp.bankBridge 공개 API 및 WorldApp.quiz.openUnitQuizModal 1단계 병합 유지
   ========================================================= */
(function (global) {
  'use strict';
  const WorldApp = (global.WorldApp = global.WorldApp || {});
  const parts = (WorldApp._bridgeParts = WorldApp._bridgeParts || {});
  const cloud = parts.cloud || {};
  const reportUnit = parts.reportUnit || {};

  function injectBridgeStyles() {
    if (typeof document === 'undefined' || document.getElementById('mw-bank-bridge-style')) return;
    const style = document.createElement('style');
    style.id = 'mw-bank-bridge-style';
    style.textContent = [
      '.mw-unit-meta { display:flex; align-items:center; justify-content:space-between; gap:6px; margin-bottom:8px; flex-wrap:wrap; }',
      '.mw-unit-badge { display:inline-flex; align-items:center; gap:4px; padding:4px 10px; border-radius:999px; background:#EFF6FF; border:1px solid #93C5FD; color:#1D4ED8; font-size:12px; font-weight:800; }',
      '.mw-unit-badge.is-wrong { background:#FFF1F2; border-color:#FDA4AF; color:#BE123C; }',
      '.mw-unit-visual { margin:8px 0 4px; padding:10px; border-radius:12px; background:#F8FAFC; border:1px solid #E2E8F0; overflow-x:auto; text-align:center; }',
      '.mw-unit-visual svg { max-width:100%; height:auto; }',
      '.mw-unit-prompt { font-size:15.5px; font-weight:800; color:#0F172A; line-height:1.5; word-break:keep-all; }',
      '.mw-unit-input-row { display:flex; gap:8px; margin-top:8px; }',
      '.mw-unit-text-input { flex:1 1 auto; min-height:48px; padding:0 12px; border-radius:12px; border:2px solid #93C5FD; font-size:18px; font-weight:800; text-align:center; color:#0F172A; background:#FFFFFF; }',
      '.mw-unit-hint-box { margin-top:8px; padding:10px 12px; border-radius:12px; background:#FFFBEB; border:1px solid #FCD34D; color:#92400E; font-size:13px; font-weight:700; line-height:1.45; }',
      '.mw-unit-exp-box { margin-top:8px; padding:10px 12px; border-radius:12px; background:#F0FDF4; border:1px solid #86EFAC; color:#166534; font-size:13px; font-weight:700; line-height:1.5; }'
    ].join('\n');
    document.head.appendChild(style);
  }

  parts.injectBridgeStyles = injectBridgeStyles;

  function openUnitQuizModal(opts) {
    injectBridgeStyles();
    if (typeof reportUnit.openUnitQuizModal === 'function') {
      return reportUnit.openUnitQuizModal(opts);
    }
  }

  if (typeof cloud.bindCloudSyncListeners === 'function') {
    cloud.bindCloudSyncListeners();
  }

  WorldApp.bankBridge = {
    syncFromCloud: cloud.syncFromCloud,
    syncInteropFromCloud: cloud.syncInteropFromCloud,
    syncFromCloudWithTimeout: cloud.syncFromCloudWithTimeout,
    getMountainConfig: cloud.getMountainConfig,
    getDesertConfig: cloud.getDesertConfig,
    saveDesertConfig: cloud.saveDesertConfig,
    getScopeSignature: cloud.getScopeSignature,
    reportMountainClear: reportUnit.reportMountainClear,
    reportSingleQuestion: reportUnit.reportSingleQuestion,
    reportTimeAttack: reportUnit.reportTimeAttack,
    openUnitQuizModal: openUnitQuizModal
  };

  WorldApp.quiz = Object.assign(WorldApp.quiz || {}, {
    openUnitQuizModal: openUnitQuizModal
  });
})(window);
