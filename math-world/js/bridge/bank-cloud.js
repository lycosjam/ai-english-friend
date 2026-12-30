/* =========================================================
   math-world/js/bridge/bank-cloud.js · math-bank 멀티 가족 클라우드 동기화 및 설정 브리지
   - WorldApp._bridgeParts.cloud 등록 (bank-bridge.js 직전 로드)
   - MathBank.cloud 비동기 ESM 부착 레이스(tryAttachAuth) 보존
   ========================================================= */
(function (global) {
  'use strict';
  const WorldApp = (global.WorldApp = global.WorldApp || {});
  const parts = (WorldApp._bridgeParts = WorldApp._bridgeParts || {});

  function escHtml(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function getActiveChildId() {
    if (WorldApp.state && typeof WorldApp.state.getActiveProfileId === 'function') {
      return String(WorldApp.state.getActiveProfileId() || 'p1');
    }
    return 'p1';
  }

  let cloudSyncInFlight = null;
  let lastCloudSyncAt = 0;
  let cloudListenersBound = false;

  function applyProfilesSyncAndNotify() {
    if (WorldApp.state && typeof WorldApp.state.syncFromMathBank === 'function') {
      WorldApp.state.syncFromMathBank();
    }
    try {
      global.dispatchEvent(new CustomEvent('mathworld:bank-synced'));
    } catch (_) {}
  }

  function syncFromCloud(force) {
    const MB = global.MathBank;
    if (!MB || !MB.cloud || typeof MB.cloud.syncAll !== 'function') {
      applyProfilesSyncAndNotify();
      return Promise.resolve({ synced: false });
    }
    const now = Date.now();
    if (!force && now - lastCloudSyncAt < 30000) {
      return Promise.resolve({ synced: true, cached: true });
    }
    if (cloudSyncInFlight) return cloudSyncInFlight;
    cloudSyncInFlight = Promise.resolve(MB.cloud.syncAll())
      .then(function (res) {
        lastCloudSyncAt = Date.now();
        applyProfilesSyncAndNotify();
        return res || { synced: true };
      })
      .catch(function () {
        applyProfilesSyncAndNotify();
        return { synced: false };
      })
      .finally(function () {
        cloudSyncInFlight = null;
      });
    return cloudSyncInFlight;
  }

  /* 산 던전 입장 전 최신 설정 수신 (1) 같은 기기 다른 탭 localStorage 즉시 재로딩 -> (2) Firestore interopConfig 단일 문서 고속 조회 */
  function syncInteropFromCloud(timeoutMs) {
    const ms = Math.max(400, Math.min(5000, Number(timeoutMs) || 2200));
    const MB = global.MathBank;
    if (MB && MB.state && typeof MB.state.reloadFromLocal === 'function') {
      try { MB.state.reloadFromLocal(); } catch (_) {}
    }
    if (!MB || !MB.cloud || typeof MB.cloud.loadInteropOverrides !== 'function' || !MB.state || typeof MB.state.applyRemoteSnapshot !== 'function') {
      return Promise.resolve({ synced: false, localReloaded: true });
    }
    const fetchP = Promise.resolve(MB.cloud.loadInteropOverrides())
      .then(function (remoteInterop) {
        if (remoteInterop && typeof remoteInterop === 'object') {
          MB.state.applyRemoteSnapshot({ interopConfig: remoteInterop });
        }
        applyProfilesSyncAndNotify();
        return { synced: true, fastInterop: true };
      })
      .catch(function () {
        applyProfilesSyncAndNotify();
        return { synced: false, localReloaded: true };
      });
    const timerP = new Promise(function (resolve) {
      setTimeout(function () { resolve({ synced: false, timedOut: true, localReloaded: true }); }, ms);
    });
    return Promise.race([fetchP, timerP]);
  }

  /* 산/사막 던전 입장 전 최신 클라우드 설정 수신 대기 (오프라인/지연 시 timeoutMs 후 즉시 로컬 진행) */
  function syncFromCloudWithTimeout(force, timeoutMs) {
    const ms = Math.max(400, Math.min(5000, Number(timeoutMs) || 2200));
    const MB = global.MathBank;
    if (MB && MB.state && typeof MB.state.reloadFromLocal === 'function') {
      try { MB.state.reloadFromLocal(); } catch (_) {}
    }
    if (!MB || !MB.cloud) {
      applyProfilesSyncAndNotify();
      return Promise.resolve({ synced: false });
    }
    // 1.5초 이내에 방금 동기화했고 강제(force)가 아닐 때만 중복 요청 생략
    if (!force && Date.now() - lastCloudSyncAt < 1500 && !cloudSyncInFlight) {
      return Promise.resolve({ synced: true, recent: true });
    }
    // 던전 입장 시에는 300+ 문서 전체 syncAll을 중복 호출하지 않고 단일 설정 문서(interopConfig/default)만 고속 조회
    return syncInteropFromCloud(ms);
  }

  function bindCloudSyncListeners() {
    if (cloudListenersBound) return;
    cloudListenersBound = true;
    const MB = global.MathBank;
    if (MB && MB.state && typeof MB.state.onChange === 'function') {
      MB.state.onChange(function (ev) {
        if (!ev) return;
        if (ev.reason === 'remote_sync' || ev.reason === 'family_switch' || ev.reason === 'restore_snapshot' || ev.reason === 'interop_update') {
          applyProfilesSyncAndNotify();
        }
      });
    }
    let authAttached = false;
    function tryAttachAuth() {
      if (authAttached) return true;
      const c = global.MathBank && global.MathBank.cloud;
      if (c && typeof c.onAuthChange === 'function') {
        authAttached = true;
        c.onAuthChange(function (fctx) {
          if (fctx && fctx.signedIn && fctx.familyId && fctx.familyId !== 'local_guest') {
            syncInteropFromCloud(2200);
          }
        });
        return true;
      }
      return false;
    }
    if (!tryAttachAuth()) {
      setTimeout(tryAttachAuth, 600);
      setTimeout(tryAttachAuth, 1800);
    }
  }

  function getMountainConfig(childId) {
    const cid = String(childId || getActiveChildId());
    const fallback = {
      childId: cid,
      calcCount: 7,
      unitCount: 3,
      calcSource: 'world_stage',
      calcTopicIds: [],
      calcStyle: 'mix'
    };
    const MB = global.MathBank;
    if (!MB || !MB.interop || typeof MB.interop.getMountainConfig !== 'function') {
      return Promise.resolve(fallback);
    }
    return Promise.resolve(MB.interop.getMountainConfig(cid)).then(function (cfg) {
      return Object.assign({}, fallback, cfg || {});
    }).catch(function () {
      return fallback;
    });
  }

  function getDesertConfig(childId) {
    const cid = String(childId || getActiveChildId());
    const MB = global.MathBank;
    if (!MB || !MB.state || typeof MB.state.getDesertConfig !== 'function') {
      return null;
    }
    try {
      return MB.state.getDesertConfig(cid);
    } catch (_) {
      return null;
    }
  }

  function saveDesertConfig(childId, cfg) {
    const cid = String(childId || getActiveChildId());
    const MB = global.MathBank;
    if (!MB || !MB.state || typeof MB.state.setDesertConfig !== 'function') {
      return null;
    }
    try {
      return MB.state.setDesertConfig(cfg || {}, cid);
    } catch (_) {
      return null;
    }
  }

  function getScopeSignature(childId, grade) {
    const cid = String(childId || getActiveChildId());
    const g = Number(grade || (WorldApp.state && WorldApp.state.getBankGrade ? WorldApp.state.getBankGrade() : 1));
    const MB = global.MathBank;
    if (!MB || !MB.interop || typeof MB.interop.getScopeSignature !== 'function') {
      return Promise.resolve('');
    }
    return Promise.resolve(MB.interop.getScopeSignature(cid, g)).catch(function () {
      return '';
    });
  }

  parts.cloud = {
    escHtml: escHtml,
    getActiveChildId: getActiveChildId,
    applyProfilesSyncAndNotify: applyProfilesSyncAndNotify,
    syncFromCloud: syncFromCloud,
    syncInteropFromCloud: syncInteropFromCloud,
    syncFromCloudWithTimeout: syncFromCloudWithTimeout,
    bindCloudSyncListeners: bindCloudSyncListeners,
    getMountainConfig: getMountainConfig,
    getDesertConfig: getDesertConfig,
    saveDesertConfig: saveDesertConfig,
    getScopeSignature: getScopeSignature
  };
})(window);
