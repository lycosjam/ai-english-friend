/* =========================================================
 * js/world/map-hub.js · 메인월드 (올림포스 허브 섬) 3D 맵 빌더 ESM 퍼사드
 * - 하위 js/world/hub/(hub-landmarks.js, hub-christmas-scene.js, hub-christmas-gift.js) 조합
 * - colliders / interactables / animated 배열 참조 공유 및 buildHubGroup 반환 API 100% 보존
 * ========================================================= */
import * as THREE from '../../vendor/three.module.js';
import { toonMat } from './three-utils.js?v=20261207l';
import { buildHubLandmarks } from './hub/hub-landmarks.js?v=20261230a';
import { buildTownHubPortal } from '../town/town-hub-portal.js?v=20261231c';
import { buildChristmasScene, SANTA_POS, GIFT_BOX_POS } from './hub/hub-christmas-scene.js?v=20261230a';
import { createChristmasGiftController } from './hub/hub-christmas-gift.js?v=20261230a';

const WorldApp = (window.WorldApp = window.WorldApp || {});

export function buildHubGroup(opts = {}) {
  const isMobile = !!opts.isMobile;
  const grp = new THREE.Group();
  grp.name = 'HubWorld';
  const interactables = [];
  const animated = [];

  // 섬 지형 (바다 · 모래 · 잔디 · 십자 길 · 중앙 광장 · 꽃밭)
  const ocean = new THREE.Mesh(
    new THREE.PlaneGeometry(150, 150),
    toonMat(0x38BDF8, { rough: 0.35, metal: 0.1 })
  );
  ocean.rotation.x = -Math.PI / 2;
  ocean.position.y = -0.55;
  grp.add(ocean);

  const sandBase = new THREE.Mesh(new THREE.BoxGeometry(27.5, 1.1, 27.5), toonMat(0xFDE68A));
  sandBase.position.y = -0.62;
  sandBase.receiveShadow = true;
  grp.add(sandBase);

  const grassTop = new THREE.Mesh(new THREE.BoxGeometry(25, 0.5, 25), toonMat(0x4ADE80));
  grassTop.position.y = -0.25;
  grassTop.receiveShadow = true;
  grp.add(grassTop);

  const pathNS = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.08, 22), toonMat(0xFEF3C7));
  pathNS.position.y = 0.02;
  pathNS.receiveShadow = true;
  const pathEW = new THREE.Mesh(new THREE.BoxGeometry(22, 0.08, 3.2), toonMat(0xFEF3C7));
  pathEW.position.y = 0.02;
  pathEW.receiveShadow = true;
  grp.add(pathNS, pathEW);

  const plaza = new THREE.Mesh(new THREE.CylinderGeometry(2.8, 2.8, 0.1, 24), toonMat(0xFFFBEB));
  plaza.position.y = 0.03;
  plaza.receiveShadow = true;
  grp.add(plaza);

  const flowersGroup = new THREE.Group();
  flowersGroup.name = 'HubFlowers';
  const flowerCols = [0xF472B6, 0xFACC15, 0xFFFFFF, 0xC084FC];
  for (let i = 0; i < 28; i++) {
    const fx = Math.sin(i * 12.7) * 10.5;
    const fz = Math.cos(i * 19.3) * 10.5;
    if (Math.abs(fx) < 2.2 || Math.abs(fz) < 2.2) continue;
    const fl = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.24, 0.24), toonMat(flowerCols[i % flowerCols.length]));
    fl.position.set(fx, 0.12, fz);
    flowersGroup.add(fl);
  }
  grp.add(flowersGroup);

  // 랜드마크 · 포털 8종 · 외곽 나무 · 콜라이더 조립
  const {
    colliders,
    hubTrees,
    setPlaygroundUnlocked,
    setArcadeUnlocked,
    setPokemonUnlocked
  } = buildHubLandmarks({ grp, interactables, animated, WorldApp });

  const { setTownUnlocked } = buildTownHubPortal({ grp, interactables, animated, colliders });
  animated.push((t, dt) => {
    if (WorldApp.townPolice && WorldApp.townPolice.tickZone) WorldApp.townPolice.tickZone('hub', t, dt || 0.016);
  });

  // 크리스마스 허브 3D 씬 & 산타/선물상자 컨트롤러 조립 (colliders/interactables 참조 공유)
  const sceneRefs = buildChristmasScene({
    grp,
    isMobile,
    terrainMats: { ocean, sandBase, grassTop, pathNS, pathEW, plaza },
    hubTrees
  });

  const xmasCtrl = createChristmasGiftController({
    grp,
    flowersGroup,
    interactables,
    colliders,
    animated,
    sceneRefs
  });

  // 초기 상태 동기화
  const initXmasActive = !!(WorldApp.state && WorldApp.state.isChristmasEventActive && WorldApp.state.isChristmasEventActive());
  const initXmasClaimed = !!(WorldApp.state && WorldApp.state.hasClaimedChristmasGiftToday && WorldApp.state.hasClaimedChristmasGiftToday());
  xmasCtrl.setChristmasActive(initXmasActive, initXmasClaimed);

  return {
    group: grp,
    interactables,
    animated,
    platforms: [],
    colliders,
    bounds: 11.4,
    setPlaygroundUnlocked,
    setArcadeUnlocked,
    setPokemonUnlocked,
    setTownUnlocked,
    setChristmasActive: xmasCtrl.setChristmasActive,
    syncChristmasState: xmasCtrl.syncChristmasState,
    isChristmasActive: xmasCtrl.isChristmasActive,
    hasSummonedGiftBox: xmasCtrl.hasSummonedGiftBox,
    summonSantaGiftBox: xmasCtrl.summonSantaGiftBox,
    bounceSummonedGiftBox: xmasCtrl.bounceSummonedGiftBox,
    playSantaGreetReaction: xmasCtrl.playSantaGreetReaction,
    dismissSantaGiftBox: xmasCtrl.dismissSantaGiftBox,
    getChristmasRaycastTargets: xmasCtrl.getChristmasRaycastTargets,
    santaPos: SANTA_POS,
    giftBoxPos: GIFT_BOX_POS
  };
}
