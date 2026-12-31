/* =========================================================
 * js/world/engine/world-modes.js
 * - 모드 전환(산/사막 던전·포켓몬 축구장·아케이드·포켓몬 배틀·허브 귀환)
 * - 허브 테마/잠금/산타 선물 래퍼 및 씬 리소스 정리(disposeObject3D)
 * - WorldEngine3D 인스턴스(engine)를 첫 인자로 받는 순수 위임 모듈 (순환 import 없음)
 * ========================================================= */
import * as THREE from '../../../vendor/three.module.js';
import { disposeObject3D } from '../three-utils.js?v=20261207l';
import { buildDungeonGroup } from '../map-dungeon.js?v=20261213i';
import { buildStadiumGroup } from '../map-stadium.js?v=20261213j';
import { PokemonBattleArenaStage } from '../pokemon-arena.js?v=20261230a';

const WorldApp = (window.WorldApp = window.WorldApp || {});

/* ---------- 허브 잠금 상태 · 크리스마스 테마 · 산타 선물 ---------- */

export function refreshPlaygroundLockState(engine) {
  if (engine.hubData && typeof engine.hubData.setPlaygroundUnlocked === 'function') {
    const unlocked = !!(WorldApp.state && WorldApp.state.isPlaygroundUnlocked && WorldApp.state.isPlaygroundUnlocked());
    engine.hubData.setPlaygroundUnlocked(unlocked);
    if (engine.paused && !engine.suspended) engine.renderOnce();
  }
}

export function refreshArcadeLockState(engine) {
  if (engine.hubData && typeof engine.hubData.setArcadeUnlocked === 'function') {
    const unlocked = !!(WorldApp.state && WorldApp.state.isArcadeUnlocked && WorldApp.state.isArcadeUnlocked());
    engine.hubData.setArcadeUnlocked(unlocked);
    if (engine.paused && !engine.suspended) engine.renderOnce();
  }
}

export function refreshPokemonLockState(engine) {
  if (engine.hubData && typeof engine.hubData.setPokemonUnlocked === 'function') {
    const unlocked = !!(WorldApp.state && WorldApp.state.isPokemonUnlocked && WorldApp.state.isPokemonUnlocked());
    engine.hubData.setPokemonUnlocked(unlocked);
    if (engine.paused && !engine.suspended) engine.renderOnce();
  }
}

export function applyHubSkyAndFog(engine) {
  if (engine.mode !== 'hub') return;
  const isXmas = !!(engine.hubData && typeof engine.hubData.isChristmasActive === 'function' && engine.hubData.isChristmasActive());
  if (isXmas) {
    engine.scene.background = new THREE.Color(0xBAE6FD);
    engine.scene.fog = new THREE.Fog(0xE0F2FE, 30, 74);
  } else {
    engine.scene.background = new THREE.Color(0x7DD3FC);
    engine.scene.fog = new THREE.Fog(0xBAE6FD, 30, 72);
  }
}

export function refreshChristmasTheme(engine, opts = {}) {
  if (!engine.hubData || typeof engine.hubData.setChristmasActive !== 'function') return;
  const active = !!(WorldApp.state && WorldApp.state.isChristmasEventActive && WorldApp.state.isChristmasEventActive());
  const claimedToday = !!(WorldApp.state && WorldApp.state.hasClaimedChristmasGiftToday && WorldApp.state.hasClaimedChristmasGiftToday());
  if (opts && opts.clearBox && typeof engine.hubData.dismissSantaGiftBox === 'function') {
    engine.hubData.dismissSantaGiftBox(false);
  }
  engine.hubData.setChristmasActive(active, claimedToday);
  if (engine.mode === 'hub') {
    engine._applyHubSkyAndFog();
    engine._proxAcc = 0.2;
    engine._updateProximityUI();
  }
  if (engine.paused && !engine.suspended) engine.renderOnce();
}

export function hasSummonedSantaGiftBox(engine) {
  return !!(engine.hubData && typeof engine.hubData.hasSummonedGiftBox === 'function' && engine.hubData.hasSummonedGiftBox());
}

export function summonSantaGiftBox(engine) {
  if (!engine.hubData || typeof engine.hubData.summonSantaGiftBox !== 'function') return 'inactive';
  const res = engine.hubData.summonSantaGiftBox((x, y, z, col, cnt) => engine.spawnBurst(x, y, z, col, cnt));
  if (engine.mode === 'hub') {
    engine._proxAcc = 0.2;
    engine._updateProximityUI();
  }
  return res;
}

export function bounceSantaGiftBox(engine) {
  if (!engine.hubData || typeof engine.hubData.bounceSummonedGiftBox !== 'function') return false;
  return engine.hubData.bounceSummonedGiftBox((x, y, z, col, cnt) => engine.spawnBurst(x, y, z, col, cnt));
}

export function playSantaGreetReaction(engine) {
  if (!engine.hubData || typeof engine.hubData.playSantaGreetReaction !== 'function') return;
  engine.hubData.playSantaGreetReaction((x, y, z, col, cnt) => engine.spawnBurst(x, y, z, col, cnt));
}

export function dismissSantaGiftBox(engine, withCelebration = false) {
  if (!engine.hubData || typeof engine.hubData.dismissSantaGiftBox !== 'function') return;
  engine.hubData.dismissSantaGiftBox(!!withCelebration, (x, y, z, col, cnt) => engine.spawnBurst(x, y, z, col, cnt));
  if (engine.mode === 'hub') {
    engine._proxAcc = 0.2;
    engine._updateProximityUI();
  }
  if (engine.paused && !engine.suspended) engine.renderOnce();
}

/* ---------- 씬 리소스 정리 (disposeObject3D 무결성 유지) ---------- */

export function disposeDungeonData(engine) {
  if (!engine.dungeonData) return;
  engine.scene.remove(engine.dungeonData.group);
  disposeObject3D(engine.dungeonData.group);
  engine.dungeonData = null;
}

export function disposeStadiumData(engine) {
  if (!engine.stadiumData) return;
  engine.scene.remove(engine.stadiumData.group);
  disposeObject3D(engine.stadiumData.group);
  engine.stadiumData = null;
}

export function disposePlaygroundData(engine) {
  if (engine.arenaManager && engine.arenaManager.isActive()) {
    engine.arenaManager.stop();
  }
  engine._arenaSwipePointer = null;
  engine.camera.fov = 48;
  engine.camera.far = 130;
  engine.camera.updateProjectionMatrix();
  engine.exitHeroPlaygroundItem(true);
  engine.playgroundBuildMode = false;
  engine._pgDragPointer = null;
  if (engine.playgroundPets) {
    if (engine.playgroundPets.group) engine.scene.remove(engine.playgroundPets.group);
    if (typeof engine.playgroundPets.dispose === 'function') engine.playgroundPets.dispose();
    engine.playgroundPets = null;
  }
  if (engine.playgroundData) {
    if (typeof engine.playgroundData.dispose === 'function') engine.playgroundData.dispose();
    else disposeObject3D(engine.playgroundData.group);
    engine.scene.remove(engine.playgroundData.group);
    engine.playgroundData = null;
  }
}

export function disposePokemonBattleStage(engine) {
  if (!engine.pokemonBattleStage) return;
  engine.pokemonBattleStage.dispose();
  engine.pokemonBattleStage = null;
  const shell = document.getElementById('game-shell');
  if (shell) shell.classList.remove('is-pokemon-battle');
  engine.camera.clearViewOffset();
  engine.camera.fov = 48;
  const w = Math.max(240, engine.container.clientWidth || window.innerWidth);
  const h = Math.max(240, engine.container.clientHeight || window.innerHeight);
  engine.camera.aspect = w / h;
  engine.camera.updateProjectionMatrix();
  if (engine._battleSavedState) {
    const sv = engine._battleSavedState;
    engine.scene.background = sv.background;
    engine.scene.fog = sv.fog;
    if (engine.hemiLight) engine.hemiLight.intensity = sv.hemiIntensity;
    if (engine.sunLight) {
      engine.sunLight.intensity = sv.sunIntensity;
      engine.sunLight.position.copy(sv.sunPos);
    }
    engine.playerPivot.visible = true;
    engine.playerShadow.visible = true;
    engine.guideArrow.visible = sv.guideVisible;
    engine._battleSavedState = null;
  }
}

/* ---------- 모드 전환 ---------- */

export function enterPokemonBattleArena(engine, opts = {}) {
  if (engine.petCareActive) engine.exitPetCareMode();
  if (engine.mode === 'pokemon_battle') {
    engine._disposePokemonBattleStage();
  }
  engine.setSuspended(false);
  engine.setPaused(false);

  engine._battleSavedState = {
    prevMode: engine.mode,
    background: engine.scene.background,
    fog: engine.scene.fog,
    hemiIntensity: engine.hemiLight ? engine.hemiLight.intensity : 0.85,
    sunIntensity: engine.sunLight ? engine.sunLight.intensity : 1.35,
    sunPos: engine.sunLight ? engine.sunLight.position.clone() : new THREE.Vector3(14, 24, 16),
    guideVisible: engine.guideArrow.visible
  };

  if (engine.mode === 'hub') engine.dismissSantaGiftBox(false);
  if (engine.hubData) engine.hubData.group.visible = false;
  if (engine.hubPets) engine.hubPets.setSceneMode('hidden');
  if (engine.dungeonData) engine.dungeonData.group.visible = false;
  if (engine.stadiumData) engine.stadiumData.group.visible = false;
  if (engine.playgroundData) engine.playgroundData.group.visible = false;
  if (engine.townData) engine.townData.group.visible = false;
  engine.playerPivot.visible = false;
  engine.playerShadow.visible = false;
  engine.guideArrow.visible = false;

  engine.scene.background = new THREE.Color(0x0F172A);
  engine.scene.fog = new THREE.Fog(0x1E293B, 18, 48);
  if (engine.hemiLight) engine.hemiLight.intensity = 1.15;
  if (engine.sunLight) {
    engine.sunLight.intensity = 1.55;
    engine.sunLight.position.set(8, 16, 12);
  }

  engine.mode = 'pokemon_battle';
  if (WorldApp.townPolice) WorldApp.townPolice.syncZone('pokemon_battle', engine);
  const shell = document.getElementById('game-shell');
  if (shell) shell.classList.add('is-pokemon-battle');

  engine.pokemonBattleStage = new PokemonBattleArenaStage(engine.scene, engine.camera, engine.renderer, opts);
  engine.clock.getDelta();
}

export function exitPokemonBattleArena(engine) {
  if (engine.mode !== 'pokemon_battle' && !engine.pokemonBattleStage) return;
  const prevMode = (engine._battleSavedState && engine._battleSavedState.prevMode) || 'pokemon';
  engine._disposePokemonBattleStage();
  engine.mode = prevMode;
  if (prevMode === 'hub' && engine.hubData) {
    engine.hubData.group.visible = true;
    engine.refreshChristmasTheme();
  }
  if (engine.hubPets) {
    if (prevMode === 'hub') {
      engine.hubPets.setSceneMode('hub');
      engine.hubPets.refreshFromState();
    } else if (prevMode === 'mountain' || prevMode === 'desert') {
      engine.hubPets.setSceneMode('dungeon', engine.playerPivot.position, engine.dungeonData ? engine.dungeonData.bounds : undefined);
    } else if (prevMode === 'pokemon') {
      engine.hubPets.setSceneMode('stadium', engine.playerPivot.position, engine.stadiumData ? engine.stadiumData.bounds : undefined);
    } else {
      engine.hubPets.setSceneMode('hidden');
    }
  }
  if ((prevMode === 'mountain' || prevMode === 'desert') && engine.dungeonData) engine.dungeonData.group.visible = true;
  if (prevMode === 'pokemon' && engine.stadiumData) engine.stadiumData.group.visible = true;
  if (prevMode === 'playground' && engine.playgroundData) engine.playgroundData.group.visible = true;
  if (prevMode === 'town' && engine.townData) engine.townData.group.visible = true;
  if (WorldApp.townPolice) WorldApp.townPolice.syncZone(prevMode, engine);
  engine.setPaused(false);
  engine._snapCamera();
}

export function enterMountainDungeon(engine, rockCount, hitsPerRock, savedNodesState, waveType = 'static') {
  if (engine.petCareActive) engine.exitPetCareMode();
  if (engine.arcade) engine.arcade.stop();
  engine._disposePokemonBattleStage();
  engine._disposePlaygroundData();
  if (engine._disposeTownData) engine._disposeTownData();
  engine.dismissSantaGiftBox(false);
  engine.mode = 'mountain';
  if (WorldApp.townPolice) WorldApp.townPolice.syncZone('mountain', engine);
  engine.hubData.group.visible = false;
  engine._disposeDungeonData();
  engine._disposeStadiumData();
  engine.dungeonData = buildDungeonGroup('mountain', rockCount || 15, hitsPerRock || 6, savedNodesState || null, waveType || 'static');
  engine.scene.add(engine.dungeonData.group);
  engine.scene.background = new THREE.Color(0x93C5FD);
  engine.scene.fog = new THREE.Fog(0xBAE6FD, 30, 72);
  engine.guideArrow.visible = true;
  engine.resetPlayerPos(0, 0, 12.6);
  if (engine.hubPets) {
    engine.hubPets.setSceneMode('dungeon', engine.playerPivot.position, engine.dungeonData ? engine.dungeonData.bounds : undefined);
  }
  engine._snapCamera();
  if (engine.paused) engine.renderOnce();
}

export function enterDesertDungeon(engine, rockCount, hitsPerRock, waveType = 'static') {
  if (engine.petCareActive) engine.exitPetCareMode();
  if (engine.arcade) engine.arcade.stop();
  engine._disposePokemonBattleStage();
  engine._disposePlaygroundData();
  if (engine._disposeTownData) engine._disposeTownData();
  engine.dismissSantaGiftBox(false);
  engine.mode = 'desert';
  if (WorldApp.townPolice) WorldApp.townPolice.syncZone('desert', engine);
  engine.hubData.group.visible = false;
  engine._disposeDungeonData();
  engine._disposeStadiumData();
  engine.dungeonData = buildDungeonGroup('desert', rockCount || 15, hitsPerRock || 6, null, waveType || 'static');
  engine.scene.add(engine.dungeonData.group);
  engine.scene.background = new THREE.Color(0xFDE68A);
  engine.scene.fog = new THREE.Fog(0xFEF3C7, 30, 74);
  engine.guideArrow.visible = true;
  engine.resetPlayerPos(0, 0, 12.6);
  if (engine.hubPets) {
    engine.hubPets.setSceneMode('dungeon', engine.playerPivot.position, engine.dungeonData ? engine.dungeonData.bounds : undefined);
  }
  engine._snapCamera();
  if (engine.paused) engine.renderOnce();
}

export function enterPokemonStadium(engine, cycleState) {
  if (engine.petCareActive) engine.exitPetCareMode();
  if (engine.arcade) engine.arcade.stop();
  engine._disposePokemonBattleStage();
  engine._disposePlaygroundData();
  if (engine._disposeTownData) engine._disposeTownData();
  engine.dismissSantaGiftBox(false);
  engine.mode = 'pokemon';
  if (WorldApp.townPolice) WorldApp.townPolice.syncZone('pokemon', engine);
  engine.hubData.group.visible = false;
  engine._disposeDungeonData();
  engine._disposeStadiumData();
  engine.stadiumData = buildStadiumGroup(cycleState || null);
  engine.scene.add(engine.stadiumData.group);
  engine.scene.background = new THREE.Color(0x60A5FA);
  engine.scene.fog = new THREE.Fog(0xBAE6FD, 30, 72);
  engine.guideArrow.visible = true;
  engine.resetPlayerPos(0, 0, 8.6);
  if (engine.hubPets) {
    engine.hubPets.setSceneMode('stadium', engine.playerPivot.position, engine.stadiumData ? engine.stadiumData.bounds : undefined);
  }
  engine._snapCamera();
  if (engine.paused) engine.renderOnce();
}

export function syncPokemonStadium(engine, cycleState) {
  if (engine.stadiumData && engine.stadiumData.syncCycle) {
    engine.stadiumData.syncCycle(cycleState || null);
  }
}

export function enterArcadeGame(engine, gameId) {
  if (engine.petCareActive) engine.exitPetCareMode();
  engine._disposePokemonBattleStage();
  engine._disposePlaygroundData();
  if (engine._disposeTownData) engine._disposeTownData();
  engine.dismissSantaGiftBox(false);
  engine.hubData.group.visible = false;
  if (engine.hubPets) engine.hubPets.setSceneMode('hidden');
  engine._disposeDungeonData();
  engine._disposeStadiumData();
  engine.mode = 'arcade';
  if (WorldApp.townPolice) WorldApp.townPolice.syncZone('arcade', engine);
  engine.scene.background = new THREE.Color(0x7DD3FC);
  engine.scene.fog = new THREE.Fog(0xBAE6FD, 30, 72);
  if (engine.arcade) engine.arcade.start(gameId);
  engine.setPaused(false);
  engine._snapCamera();
}

export function returnToHub(engine) {
  if (engine.petCareActive) engine.exitPetCareMode();
  if (engine.arcade) engine.arcade.stop();
  engine._disposePokemonBattleStage();
  engine._disposePlaygroundData();
  if (engine._disposeTownData) engine._disposeTownData();
  engine.mode = 'hub';
  engine._disposeDungeonData();
  engine._disposeStadiumData();
  engine.hubData.group.visible = true;
  if (engine.hubPets) {
    engine.hubPets.setSceneMode('hub');
    engine.hubPets.refreshFromState();
  }
  engine.refreshChristmasTheme({ clearBox: true });
  engine.guideArrow.visible = false;
  engine.resetPlayerPos(0, 0, 6.8);
  engine._snapCamera();
  if (WorldApp.townPolice) WorldApp.townPolice.syncZone('hub', engine);
  if (engine.paused) engine.renderOnce();
}
