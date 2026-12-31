/* =========================================================
 * js/town/police-chase.js · 3D 경찰서 범인 수색 & 검거 통합 컨트롤러 (ESM)
 * - 수색 구역: 우리 마을('town') & 메인 섬('hub') 2곳 전용
 * - 3D 파란 경찰 모자 · 범인 스폰/탭 검거 · 수학 1문제 연동 · 보상/도주 루프
 * ========================================================= */
import {
  loadTownData,
  getPoliceDaily,
  getActivePoliceCase,
  setActivePoliceCase,
  incrementPoliceDailyCleared
} from './town-store.js?v=20261231c';
import {
  POLICE_REWARD_CASH,
  ZONE_LABELS,
  createNewPoliceCase,
  relocateCaseSpot
} from './police-data.js?v=20261231c';
import {
  buildPoliceHatMesh,
  buildSuspectActor,
  disposePoliceObject
} from './police-3d.js?v=20261231c';
import {
  createPoliceFxRunner,
  animateSuspectPeek,
  computeEdgeArrowState,
  playPoliceSfx,
  bindSuspectCanvasTap
} from './police-fx.js?v=20261231c';
import { PoliceUIController } from './police-ui.js?v=20261231c';

const WorldApp = (window.WorldApp = window.WorldApp || {});

const ui = new PoliceUIController();
const fx = createPoliceFxRunner();

let engineRef = null;
let currentZone = 'hub';
let buildModeHidden = false;
let hatMesh = null;
let suspectActor = null;
let quizBusy = false;
let sessionToken = 0;
let lastMonsterId = null;
let tapUnbind = null;
let syncedCaseKey = null;
let syncedZone = null;

function getAppCtx() { return WorldApp._appCtx || {}; }

function resolveEngine(optEngine) {
  if (optEngine) engineRef = optEngine;
  else if (!engineRef && getAppCtx().engine) engineRef = getAppCtx().engine;
  return engineRef;
}

function isChaseZone(z) { return z === 'hub' || z === 'town'; }

function getZoneInteractables(engine, zone) {
  if (!engine) return null;
  if (zone === 'hub' && engine.hubData) return engine.hubData.interactables;
  if (zone === 'town' && engine.townData) return engine.townData.interactables;
  return null;
}

function removeSuspectInteractable(engine) {
  if (!engine) return;
  ['hub', 'town'].forEach((z) => {
    const list = getZoneInteractables(engine, z);
    if (!list) return;
    for (let i = list.length - 1; i >= 0; i--) {
      if (list[i] && list[i].type === 'police_suspect') list.splice(i, 1);
    }
  });
}

function syncSuspectInteractable(engine, activeCase) {
  removeSuspectInteractable(engine);
  if (!engine || !activeCase || !suspectActor || fx.isActive() || buildModeHidden) return;
  if (currentZone !== activeCase.zone) return;
  const list = getZoneInteractables(engine, currentZone);
  if (!list) return;
  list.push({
    id: 'police-suspect',
    type: 'police_suspect',
    x: activeCase.spotX,
    z: activeCase.spotZ,
    radius: 2.35,
    actionIco: '🕸️',
    actionLabel: '잡았다!',
    guide: '🚨 범인 ' + activeCase.monsterName + ' 발견! [🕸️ 잡았다!]를 누르거나 범인을 탭하세요!'
  });
}

function detachHat() {
  if (hatMesh) { disposePoliceObject(hatMesh); hatMesh = null; }
}

function ensureHeroHat(engine, shouldWear) {
  if (!engine || !engine.heroRig || !engine.heroRig.headGroup) return;
  if (!shouldWear || fx.hasDroppedHat()) { detachHat(); return; }
  if (!hatMesh) { hatMesh = buildPoliceHatMesh(); engine.heroRig.headGroup.add(hatMesh); }
  else if (hatMesh.parent !== engine.heroRig.headGroup) engine.heroRig.headGroup.add(hatMesh);
}

function unbindTap() {
  if (tapUnbind) { tapUnbind(); tapUnbind = null; }
}

function despawnSuspect(engine) {
  unbindTap();
  fx.clear();
  removeSuspectInteractable(engine);
  if (suspectActor) {
    if (suspectActor.group.parent) suspectActor.group.parent.remove(suspectActor.group);
    suspectActor.dispose();
    suspectActor = null;
  }
  ui.updateEdgeArrow({ visible: false });
}

function spawnSuspect(engine, activeCase) {
  despawnSuspect(engine);
  if (!engine || !activeCase || buildModeHidden) return;
  suspectActor = buildSuspectActor(activeCase.monsterId);
  suspectActor.group.position.set(activeCase.spotX, 0, activeCase.spotZ);
  engine.scene.add(suspectActor.group);
  syncSuspectInteractable(engine, activeCase);
  tapUnbind = bindSuspectCanvasTap(engine, {
    canTap: () => !engine.paused && !buildModeHidden && !fx.isActive() && !quizBusy && !!suspectActor && engine.mode === currentZone,
    getActor: () => suspectActor,
    onHit: (dist) => {
      if (dist <= 5.2) triggerCatch();
      else if (getAppCtx().showToast) getAppCtx().showToast('🏃 범인 가까이 다가가서 탭해 잡아 보자!');
    }
  });
}

export function syncZone(zone, optEngine = null) {
  const engine = resolveEngine(optEngine);
  currentZone = zone || (engine ? engine.mode : 'hub');
  if (currentZone !== 'town') buildModeHidden = false;

  const activeCase = getActivePoliceCase();
  syncedZone = currentZone;
  syncedCaseKey = activeCase ? (activeCase.caseId + '|' + activeCase.spotX + '|' + activeCase.spotZ) : null;

  if (!isChaseZone(currentZone) || !activeCase) {
    despawnSuspect(engine);
    detachHat();
    ui.hideAllOverlay();
    return;
  }

  ensureHeroHat(engine, !buildModeHidden);
  ui.updateTopBadge({
    visible: !buildModeHidden,
    caseZone: activeCase.zone,
    currentZone,
    onTravel: travelToCaseZone
  });

  if (currentZone === activeCase.zone && !buildModeHidden) {
    spawnSuspect(engine, activeCase);
  } else {
    despawnSuspect(engine);
  }
}

export function onLeaveZone(zone) {
  if (zone === currentZone) {
    despawnSuspect(resolveEngine());
    ui.updateEdgeArrow({ visible: false });
  }
}

export function setBuildMode(isBuild) {
  buildModeHidden = !!isBuild;
  syncZone(currentZone, resolveEngine());
}

export function travelToCaseZone() {
  const activeCase = getActivePoliceCase();
  if (!activeCase) return;
  const c = getAppCtx();
  const sub = WorldApp._app && WorldApp._app.submodes;
  playPoliceSfx('pop');
  if (activeCase.zone === 'hub' && c.returnToHub) {
    c.returnToHub();
  } else if (activeCase.zone === 'town' && sub && typeof sub.enterTown === 'function') {
    sub.enterTown({ forceTest: true });
  }
}

function goToPoliceStation() {
  const sub = WorldApp._app && WorldApp._app.submodes;
  playPoliceSfx('pop');
  if (currentZone !== 'town' && sub && typeof sub.enterTown === 'function') {
    sub.enterTown({ forceTest: true });
  }
  const eng = resolveEngine();
  if (eng && eng.mode === 'town' && eng.townData) {
    const policeIt = (eng.townData.interactables || []).find((it) => it.type === 'town_police');
    if (policeIt) {
      eng.resetPlayerPos(policeIt.x, 0, policeIt.z + 0.35);
      eng._snapCamera();
      setTimeout(() => openStation(), 80);
      return;
    }
    openStation();
  }
}

export function openStation() {
  const engine = resolveEngine();
  if (!engine || quizBusy || fx.isActive()) return;
  const daily = getPoliceDaily();
  const existing = getActivePoliceCase();
  const townPlaced = loadTownData().placed || [];

  const isContinuing = !!existing;
  const caseData = existing || (daily.remaining > 0 ? createNewPoliceCase(lastMonsterId, townPlaced) : null);

  playPoliceSfx('pop');
  engine.setPaused(true);

  ui.openWantedModal({
    caseData,
    daily,
    isContinuing,
    onAction(act) {
      engine.setPaused(false);
      if (act !== 'dispatch' || !caseData) return;
      const saved = isContinuing ? caseData : setActivePoliceCase(caseData);
      if (!saved) return;
      lastMonsterId = saved.monsterId;
      playPoliceSfx('pop');
      const c = getAppCtx();
      if (saved.zone === 'hub' && currentZone !== 'hub') {
        if (c.returnToHub) c.returnToHub();
        syncZone('hub', resolveEngine());
        if (c.showToast) c.showToast('🚨 메인 섬으로 출동! 파란 화살표를 따라 범인을 찾아보세요!');
      } else {
        syncZone(currentZone, engine);
        if (c.showToast) c.showToast('🚨 출동! ' + (ZONE_LABELS[saved.zone] || '우리 마을') + '에 숨은 범인을 찾아보세요!');
      }
    },
    onDismiss() {
      engine.setPaused(false);
    }
  });
}

export function triggerCatch() {
  const engine = resolveEngine();
  const activeCase = getActivePoliceCase();
  if (!engine || !activeCase || quizBusy || fx.isActive() || buildModeHidden) return;
  if (!WorldApp.quiz || typeof WorldApp.quiz.openSingleQuestion !== 'function') {
    const c = getAppCtx();
    if (c.showToast) c.showToast('⚠️ 퀴즈 모듈을 준비 중이에요!');
    return;
  }

  quizBusy = true;
  playPoliceSfx('pop');
  engine.setPaused(true);
  const token = sessionToken;

  WorldApp.quiz.openSingleQuestion({
    subject: 'math',
    title: '🚓 범인 검거 문제 (1 / 1)',
    silent: true,
    isStale: () => token !== sessionToken,
    onResult(isCorrect) {
      quizBusy = false;
      if (token !== sessionToken) return;
      engine.setPaused(false);
      const c = getAppCtx();

      if (isCorrect) {
        if (WorldApp.state && typeof WorldApp.state.addCash === 'function') {
          WorldApp.state.addCash(POLICE_REWARD_CASH);
        }
        const daily = incrementPoliceDailyCleared();
        playPoliceSfx('success');
        if (c.syncHUD) c.syncHUD();
        if (c.showToast) c.showToast('🎉 체포 성공! 💰 +' + POLICE_REWARD_CASH + 'C 보상 획득!');
        removeSuspectInteractable(engine);
        unbindTap();
        ui.updateEdgeArrow({ visible: false });
        fx.startCapture(engine, suspectActor, { x: activeCase.spotX, z: activeCase.spotZ }, () => {
          if (token !== sessionToken) return;
          despawnSuspect(engine);
          detachHat();
          ui.hideAllOverlay();
          engine.setPaused(true);
          ui.openCaptureResultModal({
            monsterName: activeCase.monsterName,
            daily,
            onAction(act) {
              engine.setPaused(false);
              if (act === 'go-station') goToPoliceStation();
            },
            onDismiss() {
              engine.setPaused(false);
            }
          });
        });
      } else {
        playPoliceSfx('fail');
        removeSuspectInteractable(engine);
        unbindTap();
        detachHat();
        fx.startFlee(engine, suspectActor, { x: activeCase.spotX, z: activeCase.spotZ }, () => {
          if (token !== sessionToken) return;
          const moved = relocateCaseSpot(activeCase, loadTownData().placed || []);
          if (moved) setActivePoliceCase(moved);
          syncZone(currentZone, engine);
          if (c.showToast) c.showToast('😜 범인이 다른 곳으로 도망갔어요! 다시 찾아 잡아 보세요!');
        });
      }
    }
  });
}

export function tickZone(zone, elapsed, dt) {
  const engine = resolveEngine();
  if (!engine || engine.mode !== zone) return;
  const activeCase = getActivePoliceCase();

  const keyNow = activeCase ? (activeCase.caseId + '|' + activeCase.spotX + '|' + activeCase.spotZ) : null;
  if ((syncedZone !== zone || syncedCaseKey !== keyNow) && !fx.isActive()) {
    syncZone(zone, engine);
  }
  if (!activeCase && !fx.isActive()) return;

  ensureHeroHat(engine, !buildModeHidden && !!activeCase);
  if (fx.isActive()) {
    fx.tick(dt || 0.016, suspectActor);
    return;
  }

  if (suspectActor && activeCase && currentZone === activeCase.zone && !buildModeHidden) {
    animateSuspectPeek(suspectActor, elapsed);
    ui.updateEdgeArrow(computeEdgeArrowState(engine, suspectActor));
  } else {
    ui.updateEdgeArrow({ visible: false });
  }
}

export function onProfileChanged() {
  sessionToken += 1;
  quizBusy = false;
  ui.closeDialog();
  const engine = resolveEngine();
  despawnSuspect(engine);
  detachHat();
  syncedZone = null;
  syncedCaseKey = null;
  if (engine) syncZone(engine.mode, engine);
}

export function handleBack() {
  return ui.isDialogOpen() ? ui.closeDialog() : false;
}

export function cleanup() {
  sessionToken += 1;
  quizBusy = false;
  despawnSuspect(resolveEngine());
  detachHat();
  ui.hideAllOverlay();
  ui.closeDialog();
}

WorldApp.townPolice = {
  openStation,
  triggerCatch,
  syncZone,
  tickZone,
  onLeaveZone,
  setBuildMode,
  travelToCaseZone,
  onProfileChanged,
  handleBack,
  cleanup
};
