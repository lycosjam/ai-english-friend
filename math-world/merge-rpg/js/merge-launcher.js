/**
 * merge-rpg/js/merge-launcher.js
 * 영웅 합체 RPG 경량 진입 래퍼 (초기 로딩 최적화)
 * - 허브 HUD 일일 소환권/던전 클리어 카운트/부모 설정 타이머는 경량 스토어로 즉시 응답
 * - 무거운 3D 전장·UI 본체(merge-main.js 및 하위 14개 모듈)는 버튼 클릭 시 동적 import()
 */
import { mergeBridge } from './core/merge-bridge.js?v=20261211f';
import { mergeStore } from './core/merge-store.js?v=20261214b';
import { findMergeablePairs } from './core/merge-roster.js?v=20261211f';

let loadedMain = null;
let loadPromise = null;
let cancelRequested = false;

function loadFullMain() {
  if (loadedMain) return Promise.resolve(loadedMain);
  if (loadPromise) return loadPromise;
  loadPromise = import('./merge-main.js?v=20261219c')
    .then((mod) => {
      const main = (mod && (mod.mergeRpgMain || mod.default)) || window.WorldApp?.mergeRpg;
      if (!main || typeof main.mount !== 'function') {
        throw new Error('merge-main.js did not export mergeRpgMain');
      }
      loadedMain = main;
      return main;
    })
    .catch((err) => {
      loadPromise = null;
      throw err;
    });
  return loadPromise;
}

const mergeLauncher = {
  mount(options = {}) {
    if (loadedMain) return loadedMain.mount(options);
    cancelRequested = false;
    return loadFullMain()
      .then((main) => {
        if (cancelRequested) {
          if (typeof options.onExit === 'function') {
            try { options.onExit(); } catch (_) {}
          }
          return null;
        }
        return main.mount(options);
      })
      .catch((err) => {
        console.error('[MergeRPG] lazy load failed:', err);
        if (typeof options.onExit === 'function') {
          try { options.onExit(); } catch (_) {}
        }
        return null;
      });
  },
  unmount(opts) {
    if (loadedMain) {
      loadedMain.unmount(opts);
      return;
    }
    cancelRequested = true;
  },
  isMounted() {
    return loadedMain ? Boolean(loadedMain.isMounted()) : false;
  },
  handleBack() {
    if (loadedMain) return Boolean(loadedMain.handleBack());
    if (loadPromise) {
      cancelRequested = true;
      return true;
    }
    return false;
  },
  recordDungeonClear(dungeonId, opts = {}) {
    return loadedMain
      ? loadedMain.recordDungeonClear(dungeonId, opts)
      : mergeStore.recordDungeonClear(dungeonId, opts);
  },
  getDailyRewardStatus() {
    return loadedMain
      ? loadedMain.getDailyRewardStatus()
      : mergeStore.getDailyRewardStatus();
  },
  getPlayTimeStatus() {
    return loadedMain
      ? loadedMain.getPlayTimeStatus()
      : mergeStore.getPlayTimeStatus();
  },
  setPlayLimitMinutes(minutes) {
    return loadedMain
      ? loadedMain.setPlayLimitMinutes(minutes)
      : mergeStore.setPlayLimitMinutes(minutes);
  },
  resetPlayTimer() {
    return loadedMain
      ? loadedMain.resetPlayTimer()
      : mergeStore.resetPlayTimer();
  },
  reloadProfile(profileId) {
    return loadedMain
      ? loadedMain.reloadProfile(profileId)
      : mergeStore.loadProfile(profileId || mergeBridge.getProfileId());
  },
  getSummary() {
    if (loadedMain) return loadedMain.getSummary();
    const base = mergeStore.getSummary();
    return Object.assign(base, {
      potions: 0,
      mergeReadyCount: findMergeablePairs(mergeStore.state).length
    });
  }
};

const WorldApp = (window.WorldApp = window.WorldApp || {});
if (!WorldApp.mergeRpg) {
  WorldApp.mergeRpg = mergeLauncher;
}
window.dispatchEvent(new Event('mergerpg:ready'));

export default mergeLauncher;
