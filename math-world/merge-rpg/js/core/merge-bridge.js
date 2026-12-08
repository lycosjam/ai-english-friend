/**
 * merge-rpg/js/core/merge-bridge.js
 * 기존 math-world(WorldApp.state) 직결 브리지 · 단독 실행 자동 폴백
 * - 통합 모드: 캐쉬·프로필·음소거를 WorldApp.state와 실시간 공유 (중복 캐쉬 지급 방지)
 * - 단독 모드: 내장 로컬 프로필(p1/p2)로 독립 동작
 */

const STANDALONE_PROFILES = [
  { id: 'p1', name: '아이 1 (시율)' },
  { id: 'p2', name: '아이 2 (도율)' }
];

let mountOptions = null;

function getWorldState() {
  return (window.WorldApp && window.WorldApp.state) ? window.WorldApp.state : null;
}

export const mergeBridge = {
  configure(opts) {
    mountOptions = opts || null;
  },

  clearMount() {
    mountOptions = null;
  },

  isIntegrated() {
    return Boolean(getWorldState());
  },

  getProfiles() {
    const ws = getWorldState();
    if (ws && typeof ws.getProfiles === 'function') return ws.getProfiles();
    return STANDALONE_PROFILES;
  },

  getProfileId() {
    if (mountOptions && mountOptions.profileId) return String(mountOptions.profileId);
    const ws = getWorldState();
    if (ws && typeof ws.getActiveProfileId === 'function') return String(ws.getActiveProfileId());
    try {
      return window.localStorage.getItem('merge_rpg_active_profile_v2') || 'p1';
    } catch (_) {
      return 'p1';
    }
  },

  getProfileName() {
    const ws = getWorldState();
    if (ws && typeof ws.getProfileName === 'function') return ws.getProfileName();
    const pid = this.getProfileId();
    const hit = STANDALONE_PROFILES.find((p) => p.id === pid);
    return hit ? hit.name : '아이 1';
  },

  getCash(fallbackCash) {
    if (mountOptions && mountOptions.cashAdapter && typeof mountOptions.cashAdapter.getCash === 'function') {
      return mountOptions.cashAdapter.getCash();
    }
    const ws = getWorldState();
    if (ws && typeof ws.get === 'function') return Number(ws.get().cash) || 0;
    return Number(fallbackCash) || 0;
  },

  addCash(amount, standaloneSetter) {
    const gain = Math.max(0, Math.floor(Number(amount) || 0));
    if (gain <= 0) return this.getCash(0);
    if (mountOptions && mountOptions.cashAdapter && typeof mountOptions.cashAdapter.addCash === 'function') {
      return mountOptions.cashAdapter.addCash(gain);
    }
    const ws = getWorldState();
    if (ws && typeof ws.addCash === 'function') return ws.addCash(gain);
    if (typeof standaloneSetter === 'function') return standaloneSetter(gain);
    return gain;
  },

  spendCash(amount, standaloneSpender) {
    const cost = Math.max(0, Math.floor(Number(amount) || 0));
    if (cost <= 0) return true;
    if (mountOptions && mountOptions.cashAdapter && typeof mountOptions.cashAdapter.spendCash === 'function') {
      return Boolean(mountOptions.cashAdapter.spendCash(cost));
    }
    const ws = getWorldState();
    if (ws && typeof ws.spendCash === 'function') return Boolean(ws.spendCash(cost));
    if (typeof standaloneSpender === 'function') return Boolean(standaloneSpender(cost));
    return false;
  },

  isMuted() {
    if (mountOptions && typeof mountOptions.muted === 'boolean') return mountOptions.muted;
    const ws = getWorldState();
    if (ws && typeof ws.get === 'function') return Boolean(ws.get().settings && ws.get().settings.muted);
    return false;
  },

  setMuted(flag) {
    const next = Boolean(flag);
    if (mountOptions) mountOptions.muted = next;
    const ws = getWorldState();
    if (ws && typeof ws.updateSettings === 'function') {
      ws.updateSettings({ muted: next });
    }
    return next;
  },

  requestExit() {
    if (mountOptions && typeof mountOptions.onExit === 'function') {
      mountOptions.onExit();
      return true;
    }
    return false;
  }
};
