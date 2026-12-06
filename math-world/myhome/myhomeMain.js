/**
 * myhome/myhomeMain.js
 * 올림포스 3D 수학 월드 - 마이홈 통합 진입·종료 컨트롤러
 * - myhomeStore / myhomeUI / myhomeScene 라이프사이클 일괄 관리
 * - 획득한 캐릭터 중 최대 3명 자유 이동(CuteChibiHeroRig 재활용) + 구경 모드 직접 조작
 * - 메인월드 ↔ 마이홈 왕복 시 WebGL·이벤트·오디오 누수 방지
 */

import { CuteChibiHeroRig } from '../../math-myth-2/js/myth-3d.js';
import { MYHOME_ITEMS, createInitialMyHomeState } from './myhomeCatalog.js';
import { myhomeStore } from './myhomeStore.js';
import { createFallbackHeroMesh } from './myhomeMeshes.js';
import { MyHomeScene } from './myhomeScene.js';
import { MyHomeUI } from './myhomeUI.js';

let activeInstance = null;
let sharedAudioCtx = null;

const ROOM_GREETINGS = [
  '우리 집 정말 멋지다! ✨',
  '방이 너무 아늑하고 좋아!',
  '침대가 폭신폭신해 보여!',
  '같이 놀아 줘서 고마워! 😄',
  '오늘은 어떤 가구를 놓을까?',
];

/**
 * 외부 오디오 파일 없이 가구·캐릭터 상호작용용 짧은 효과음 재생 (Web Audio API)
 */
function playInteractSfx(type, muted = false) {
  if (muted) return;
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    if (!sharedAudioCtx) sharedAudioCtx = new AudioCtx();
    if (sharedAudioCtx.state === 'suspended') sharedAudioCtx.resume();

    const now = sharedAudioCtx.currentTime;
    const playTone = (freq, startOffset, duration, wave = 'sine', vol = 0.12) => {
      const osc = sharedAudioCtx.createOscillator();
      const gain = sharedAudioCtx.createGain();
      osc.type = wave;
      osc.frequency.setValueAtTime(freq, now + startOffset);
      gain.gain.setValueAtTime(vol, now + startOffset);
      gain.gain.exponentialRampToValueAtTime(0.001, now + startOffset + duration);
      osc.connect(gain);
      gain.connect(sharedAudioCtx.destination);
      osc.start(now + startOffset);
      osc.stop(now + startOffset + duration);
    };

    if (type === 'chime') {
      playTone(659.25, 0, 0.25, 'triangle', 0.14);
      playTone(523.25, 0.2, 0.35, 'triangle', 0.14);
    } else if (type === 'bounce') {
      playTone(320, 0, 0.12, 'sine', 0.12);
      playTone(480, 0.08, 0.14, 'sine', 0.1);
    } else if (type === 'sparkle' || type === 'cheer') {
      playTone(880, 0, 0.12, 'sine', 0.09);
      playTone(1174.66, 0.07, 0.16, 'sine', 0.09);
      playTone(1567.98, 0.14, 0.2, 'sine', 0.08);
    }
  } catch {
    // 브라우저 오디오 정책 차단 시 조용히 무시
  }
}

function getHeroMetaDefault(heroId) {
  const data = window.MythRPG && window.MythRPG.data;
  const art = window.MythRPG && window.MythRPG.art;
  const hero = data && data.getHero ? data.getHero(heroId) : null;
  let thumbHtml = '🦸';
  if (hero && art && typeof art.renderHeroThumb === 'function') {
    try {
      thumbHtml = art.renderHeroThumb(hero, false);
    } catch (_) {}
  }
  return {
    id: heroId,
    name: (hero && hero.name) || heroId,
    quote: (hero && hero.quote) || '',
    accent: (hero && hero.accent) || '#339af0',
    thumbHtml,
  };
}

/**
 * CuteChibiHeroRig를 메인월드 벗기기 상태·activeRigs에 영향 없이 안전 생성
 */
function buildSafeHeroRig(heroId, { isPlayer = false, equipped = null, unequipped = null } = {}) {
  try {
    const data = window.MythRPG && window.MythRPG.data;
    const prevRaw = window.localStorage.getItem('olympus_3d_unequip_v1');

    let eqPayload;
    let runtimeUnequip;
    if (isPlayer || (equipped && heroId === equipped.heroId)) {
      const eq = equipped || { heroId, helmetId: null, outfitId: null, weaponId: null };
      const un = unequipped || { helmet: false, outfit: false, weapon: false };
      eqPayload = {
        heroId: eq.heroId || heroId,
        helmetId: eq.helmetId || null,
        outfitId: eq.outfitId || null,
        weaponId: eq.weaponId || null,
      };
      runtimeUnequip = {
        helmet: !!un.helmet || !eqPayload.helmetId,
        outfit: !!un.outfit || !eqPayload.outfitId,
        weapon: !!un.weapon || !eqPayload.weaponId,
      };
    } else {
      // 방 친구: 고유 의상이 있으면 착용, 투구·무기는 벗고 편안한 모습으로 산책!
      const sigOutfitId = `armor_${heroId}`;
      const hasSigOutfit = Boolean(data && data.getItem && data.getItem(sigOutfitId));
      eqPayload = {
        heroId,
        helmetId: null,
        outfitId: hasSigOutfit ? sigOutfitId : null,
        weaponId: null,
      };
      runtimeUnequip = {
        helmet: true,
        outfit: !hasSigOutfit,
        weapon: true,
      };
    }

    try {
      window.localStorage.setItem('olympus_3d_unequip_v1', JSON.stringify(runtimeUnequip));
    } catch (_) {}

    const rig = new CuteChibiHeroRig(eqPayload);
    // myth-3d.js 전역 activeRigs에서 분리하여 메인월드 이벤트 간섭 및 메모리 누수 원천 차단
    rig.dispose();

    try {
      if (prevRaw !== null) window.localStorage.setItem('olympus_3d_unequip_v1', prevRaw);
      else window.localStorage.removeItem('olympus_3d_unequip_v1');
    } catch (_) {}

    return rig;
  } catch (err) {
    console.warn('[MyHome] CuteChibiHeroRig 생성 폴백:', err);
    const meta = getHeroMetaDefault(heroId);
    return createFallbackHeroMesh(meta.accent);
  }
}

/**
 * 마이홈 진입 (mount)
 * @param {Object} [options]
 * @param {string} [options.profileId] - 아이 프로필 ID (예: 'p1', 'p2')
 * @param {number} [options.grade=1] - 호환용 학년 번호 (1 또는 2)
 * @param {HTMLElement} [options.parentEl=document.body]
 * @param {{ getCash: () => number, spendCash: (amount: number) => boolean }} [options.cashAdapter]
 * @param {string[]} [options.unlockedHeroes] - 보유 중인 영웅 ID 목록
 * @param {Object} [options.equipped] - 현재 장착 장비
 * @param {Object} [options.unequipped] - 현재 벗기기 상태
 * @param {boolean} [options.muted=false] - 음소거 여부
 * @param {() => void} [options.onExit] - [← 월드] 클릭으로 마이홈이 닫힌 직후 콜백
 * @param {() => Object|null} [options.createAvatar] - 커스텀 아바타 생성 콜백
 * @param {boolean} [options.includeStarterGift=true] - 최초 방문 시 기본 침대·시계 지급 여부
 */
export function mountMyHome(options = {}) {
  if (activeInstance) {
    unmountMyHome({ invokeOnExit: false });
  }

  const {
    profileId = null,
    grade = 1,
    parentEl = document.body,
    cashAdapter = null,
    unlockedHeroes = null,
    equipped = null,
    unequipped = null,
    muted = false,
    onExit = null,
    createAvatar = null,
    includeStarterGift = true,
  } = options;

  const storageKey = profileId
    ? `math_world_myhome_v2_${String(profileId)}`
    : `math_world_myhome_v1_g${grade === 2 ? 2 : 1}`;
  const legacyStorageKey =
    profileId === 'p1'
      ? 'math_world_myhome_v1_g1'
      : profileId === 'p2'
      ? 'math_world_myhome_v1_g2'
      : null;

  const ownedHeroes =
    Array.isArray(unlockedHeroes) && unlockedHeroes.length > 0
      ? Array.from(new Set(unlockedHeroes.filter(Boolean)))
      : [(equipped && equipped.heroId) || 'apollo_kid'];
  const preferredHeroId = (equipped && equipped.heroId) || ownedHeroes[0] || 'apollo_kid';

  // 1. 스토어 초기화 (아이 프로필별 독립 세이브 & 메인월드 캐쉬 연동)
  myhomeStore.init({
    storageKey,
    legacyStorageKey,
    cashAdapter,
    includeStarterGift,
  });

  // 2. 세로모드 오버레이 UI 마운트
  const ui = new MyHomeUI(parentEl, {
    onExit: () => unmountMyHome({ invokeOnExit: true }),
    getUnlockedHeroes: () => ownedHeroes,
    getHeroMeta: getHeroMetaDefault,
    preferredHeroId,
    onModeChange: (mode) => {
      if (mode === 'view' && activeInstance && !activeInstance.avatarLoaded) {
        const avatarRig =
          typeof createAvatar === 'function'
            ? createAvatar()
            : buildSafeHeroRig(preferredHeroId, { isPlayer: true, equipped, unequipped });
        if (avatarRig) {
          activeInstance.scene.setAvatar(avatarRig, preferredHeroId);
          activeInstance.avatarLoaded = true;
        }
      }
    },
  });

  // 3. 3D 디오라마 씬 생성 및 UI 상호 바인딩
  const scene = new MyHomeScene(ui.getCanvasContainer(), {
    onSelectChange: (info) => ui.setSelection(info),
    onSelectScreenMove: (pos) => ui.updateFloatingPos(pos),
    onToast: (msg) => ui.showToast(msg),
    onInteract: (_uid, interactType) => {
      playInteractSfx(interactType, muted);
      if (interactType === 'chime') ui.showToast('🔔 띵동! 시계가 울렸어요.');
      else if (interactType === 'bounce') ui.showToast('✨ 폭신폭신해요!');
      else if (interactType === 'sparkle') ui.showToast('✨ 반짝반짝 빛나요!');
    },
    onHeroTap: ({ name, quote }) => {
      playInteractSfx('cheer', muted);
      const line =
        Math.random() < 0.45 && quote
          ? quote
          : ROOM_GREETINGS[Math.floor(Math.random() * ROOM_GREETINGS.length)];
      ui.showToast(`💬 ${name}: ${line}`);
    },
  });

  ui.bindScene(scene);

  // 4. 획득한 캐릭터 중 최대 3명 자유 이동 배치 & 선택 변경 실시간 동기화
  const syncRoamingHeroesToScene = () => {
    const heroIds = myhomeStore.resolveRoomHeroes(ownedHeroes, preferredHeroId);
    const descriptors = heroIds.map((hid) => {
      const meta = getHeroMetaDefault(hid);
      return {
        heroId: hid,
        name: meta.name,
        quote: meta.quote,
        rig: buildSafeHeroRig(hid, { isPlayer: false, equipped, unequipped }),
      };
    });
    scene.setRoamingHeroes(descriptors);
  };

  syncRoamingHeroesToScene();

  const unsubHeroes = myhomeStore.subscribe((_st, reason) => {
    if (reason === 'heroes' || reason === 'reset') {
      syncRoamingHeroesToScene();
    }
  });

  // PC 작업·테스트 시 ESC 키로 빠른 닫기 지원
  const onKeyDown = (e) => {
    if (e.key === 'Escape') {
      if (ui.shopOpen) {
        ui.closeShop();
      } else if (ui.heroesModalOpen) {
        ui.closeHeroesModal();
      } else {
        unmountMyHome({ invokeOnExit: true });
      }
    }
  };
  window.addEventListener('keydown', onKeyDown);

  activeInstance = {
    ui,
    scene,
    onExit,
    onKeyDown,
    unsubHeroes,
    avatarLoaded: false,
  };

  return activeInstance;
}

/**
 * 마이홈 종료 및 WebGL·DOM 완전 정리 (unmount)
 * @param {Object} [opts]
 * @param {boolean} [opts.invokeOnExit=false] - 메인월드 복귀 콜백 실행 여부
 */
export function unmountMyHome({ invokeOnExit = false } = {}) {
  if (!activeInstance) return;

  const { ui, scene, onExit, onKeyDown, unsubHeroes } = activeInstance;
  activeInstance = null; // 재귀 호출 방지용 선행 초기화

  window.removeEventListener('keydown', onKeyDown);
  unsubHeroes?.();
  ui.destroy();
  scene.dispose();

  if (invokeOnExit && typeof onExit === 'function') {
    onExit();
  }
}

export function isMyHomeMounted() {
  return Boolean(activeInstance);
}

function resolveMyHomeStorageKeys(profileId = null, grade = 1) {
  const storageKey = profileId
    ? `math_world_myhome_v2_${String(profileId)}`
    : `math_world_myhome_v1_g${grade === 2 ? 2 : 1}`;
  const legacyStorageKey =
    profileId === 'p1'
      ? 'math_world_myhome_v1_g1'
      : profileId === 'p2'
      ? 'math_world_myhome_v1_g2'
      : null;
  return { storageKey, legacyStorageKey };
}

/**
 * 부모님 설정용: 지정 아이 프로필의 마이홈 가구·이불·벽지·바닥재 전체 개방 (방 최대 크기 포함)
 */
export function unlockAllFurniture(profileId = null, grade = 1) {
  const { storageKey, legacyStorageKey } = resolveMyHomeStorageKeys(profileId, grade);
  try {
    let raw = window.localStorage.getItem(storageKey);
    if (!raw && legacyStorageKey) raw = window.localStorage.getItem(legacyStorageKey);
    const state = raw ? myhomeStore.normalizeState(JSON.parse(raw), true) : createInitialMyHomeState(true);
    MYHOME_ITEMS.forEach((item) => {
      const minCount = item.unique ? 1 : 2;
      state.inventory[item.id] = Math.max(Number(state.inventory[item.id]) || 0, minCount);
    });
    window.localStorage.setItem(storageKey, JSON.stringify(state));
    if (myhomeStore.storageKey === storageKey) {
      myhomeStore.load(true);
      myhomeStore.notify('buy');
    }
    return true;
  } catch (err) {
    console.warn('[MyHome] 가구 전체 개방 실패:', err);
    return false;
  }
}

/**
 * 부모님 설정용: 지정 아이 프로필의 마이홈 상태 초기화
 */
export function resetMyHome(profileId = null, grade = 1) {
  const { storageKey } = resolveMyHomeStorageKeys(profileId, grade);
  try {
    const fresh = createInitialMyHomeState(true);
    window.localStorage.setItem(storageKey, JSON.stringify(fresh));
    if (myhomeStore.storageKey === storageKey) {
      myhomeStore.load(true);
      myhomeStore.notify('reset');
    }
    return true;
  } catch (err) {
    console.warn('[MyHome] 마이홈 초기화 실패:', err);
    return false;
  }
}

/**
 * 부모님 설정용: 지정 아이 프로필의 마이홈 방 크기 단계 조회 (1 | 2 | 3)
 */
export function getRoomLevel(profileId = null, grade = 1) {
  const { storageKey, legacyStorageKey } = resolveMyHomeStorageKeys(profileId, grade);
  try {
    let raw = window.localStorage.getItem(storageKey);
    if (!raw && legacyStorageKey) raw = window.localStorage.getItem(legacyStorageKey);
    if (!raw) return 1;
    const parsed = myhomeStore.normalizeState(JSON.parse(raw), true);
    return parsed.roomLevel || 1;
  } catch (_) {
    return 1;
  }
}

/**
 * 부모님 설정용: 지정 아이 프로필의 마이홈 방 크기(집 확장 Lv.1~3) 즉시 변경
 */
export function setRoomLevel(level, profileId = null, grade = 1) {
  const { storageKey, legacyStorageKey } = resolveMyHomeStorageKeys(profileId, grade);
  const nextLevel = Math.min(3, Math.max(1, Math.floor(Number(level) || 1)));
  try {
    let raw = window.localStorage.getItem(storageKey);
    if (!raw && legacyStorageKey) raw = window.localStorage.getItem(legacyStorageKey);
    const state = raw ? myhomeStore.normalizeState(JSON.parse(raw), true) : createInitialMyHomeState(true);
    state.roomLevel = nextLevel;
    window.localStorage.setItem(storageKey, JSON.stringify(state));
    if (myhomeStore.storageKey === storageKey) {
      myhomeStore.load(true);
      myhomeStore.notify('expand');
    }
    return nextLevel;
  } catch (err) {
    console.warn('[MyHome] 방 크기 변경 실패:', err);
    return 1;
  }
}

export const myhomeMain = {
  mount: mountMyHome,
  unmount: unmountMyHome,
  isMounted: isMyHomeMounted,
  unlockAllFurniture,
  resetMyHome,
  getRoomLevel,
  setRoomLevel,
};

const WorldApp = (window.WorldApp = window.WorldApp || {});
WorldApp.myhome = myhomeMain;
window.dispatchEvent(new Event('myhome:ready'));

export default myhomeMain;
