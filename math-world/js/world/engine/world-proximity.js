/* =========================================================
 * js/world/engine/world-proximity.js
 * - 최근접 상호작용 탐색 · interactNearest · 근접 HUD 안내 · 수평 충돌 보정 · 가이드 화살표
 * - WorldEngine3D 인스턴스(engine)를 첫 인자로 받는 순수 위임 모듈 (순환 import 없음)
 * ========================================================= */

import { isTownUnlocked } from '../../town/town-store.js?v=20261231c';
import { interactTown, updateTownProximityUI } from '../../town/town-engine-mode.js?v=20261231a';

const WorldApp = (window.WorldApp = window.WorldApp || {});

export function findNearestHubTarget(engine) {
  const px = engine.playerPivot.position.x;
  const pz = engine.playerPivot.position.z;
  let best = null;
  let bestD = Infinity;
  for (const it of engine.hubData.interactables) {
    const d = Math.hypot(it.x - px, it.z - pz);
    if (d <= it.radius && d < bestD) { best = it; bestD = d; }
  }
  return best;
}

export function findNearestPlaygroundTarget(engine) {
  if (!engine.playgroundData) return null;
  const px = engine.playerPivot.position.x;
  const pz = engine.playerPivot.position.z;
  let best = null;
  let bestD = Infinity;
  for (const it of engine.playgroundData.interactables) {
    const d = Math.hypot(it.x - px, it.z - pz);
    if (d <= it.radius && d < bestD) { best = it; bestD = d; }
  }
  return best;
}

export function findNearestMineNode(engine, maxDist = 2.95) {
  if (!engine.dungeonData) return null;
  const px = engine.playerPivot.position.x;
  const py = engine.playerPivot.position.y;
  const pz = engine.playerPivot.position.z;
  let best = null;
  let bestD = Infinity;
  for (const n of engine.dungeonData.nodes) {
    if (n.phase === 'done') continue;
    if (Math.abs(n.y - py) > 0.65) continue;
    const reach = n.isMonster ? maxDist + 0.35 : maxDist;
    const d = Math.hypot(n.x - px, n.z - pz);
    if (d <= reach && d < bestD) { best = n; bestD = d; }
  }
  return best;
}

export function findNearestPokemonTarget(engine, maxDist = 3.15) {
  if (!engine.stadiumData) return null;
  const px = engine.playerPivot.position.x;
  const pz = engine.playerPivot.position.z;
  let best = null;
  let bestD = Infinity;

  for (const k of engine.stadiumData.mainKeys) {
    if (!k.group.visible) continue;
    const d = Math.hypot(k.x - px, k.z - pz);
    if (d <= maxDist && d < bestD) { best = { kind: 'mainKey', idx: k.idx, x: k.x, z: k.z }; bestD = d; }
  }
  for (const b of (engine.stadiumData.soccerBalls || [])) {
    if (!b.group.visible) continue;
    const d = Math.hypot(b.x - px, b.z - pz);
    if (d <= maxDist && d < bestD) { best = { kind: 'soccerBall', idx: b.idx, x: b.x, z: b.z }; bestD = d; }
  }
  const db = Math.hypot(0 - px, 0 - pz);
  if (db <= 3.3 && db < bestD) {
    best = { kind: 'pokeball', x: 0, z: 0 };
    bestD = db;
  }
  return best;
}

export function interactNearest(engine) {
  if (engine.petCareActive) return;
  if (engine.mode === 'arcade') {
    if (engine.arcade) engine.arcade.triggerAction();
    return;
  }
  if (engine.mode === 'playground_arena') {
    if (engine.arenaManager) engine.arenaManager.triggerAction();
    return;
  }
  if (engine.mode === 'town' && engine.townData) { interactTown(engine); return; }
  if (engine.mode === 'playground' && engine.playgroundData) {
    if (engine.playgroundBuildMode) return;
    if (engine.heroPlayState) { engine.exitHeroPlaygroundItem(); return; }
    const target = engine._findNearestPlaygroundTarget();
    if (!target) return;
    if (target.type === 'exit_playground') {
      if (engine.cb.onExitPlayground) engine.cb.onExitPlayground();
      else engine.returnToHub();
    } else if (target.type === 'playground_arena_gate') {
      if (engine.cb.onOpenPlaygroundArena) engine.cb.onOpenPlaygroundArena();
    } else if (target.type === 'playground_house') {
      engine.startHeroHouseRest();
    } else if (target.type === 'playground_item' && target.uid) {
      engine.startHeroPlaygroundItem(target.uid);
    }
    return;
  }
  if (engine.mode === 'pokemon' && engine.stadiumData) {
    const near = engine._findNearestPokemonTarget(3.4);
    if (near && engine.cb.onPokemonInteract) engine.cb.onPokemonInteract(near);
    return;
  }
  if (engine.mode === 'hub') {
    const target = engine._findNearestHubTarget();
    if (!target) return;
    if (target.type === 'police_suspect' && WorldApp.townPolice) WorldApp.townPolice.triggerCatch();
    else if (target.type === 'shop' && engine.cb.onOpenShop) engine.cb.onOpenShop();
    else if (target.type === 'santa' && engine.cb.onSantaTap) engine.cb.onSantaTap();
    else if (target.type === 'santa_gift_box' && engine.cb.onOpenSantaGiftBox) engine.cb.onOpenSantaGiftBox();
    else if (target.type === 'board' && engine.cb.onOpenBoard) engine.cb.onOpenBoard();
    else if (target.type === 'mountain' && engine.cb.onEnterMountain) engine.cb.onEnterMountain();
    else if (target.type === 'desert' && engine.cb.onEnterDesert) engine.cb.onEnterDesert();
    else if (target.type === 'merge_rpg' && engine.cb.onEnterMergeRpg) engine.cb.onEnterMergeRpg();
    else if (target.type === 'town') {
      if (isTownUnlocked()) { if (engine.cb.onEnterTown) engine.cb.onEnterTown(); }
      else if (engine.cb.onToast) engine.cb.onToast('🚧 공사 중이에요!');
    } else if (target.type === 'pokemon') {
      if (WorldApp.state && WorldApp.state.isPokemonUnlocked && WorldApp.state.isPokemonUnlocked()) {
        if (engine.cb.onEnterPokemon) engine.cb.onEnterPokemon();
      } else if (engine.cb.onToast) {
        engine.cb.onToast('🔒 아직 잠겨 있어요! (준비 중)');
      }
    } else if (target.type === 'playground') {
      if (WorldApp.state && WorldApp.state.isPlaygroundUnlocked && WorldApp.state.isPlaygroundUnlocked()) {
        if (engine.cb.onEnterPlayground) engine.cb.onEnterPlayground();
      } else if (engine.cb.onToast) {
        engine.cb.onToast('🔒 아직 잠겨 있어요! 부모님 설정에서 열어 주세요.');
      }
    } else if (target.type === 'arcade') {
      if (WorldApp.state && WorldApp.state.isArcadeUnlocked && WorldApp.state.isArcadeUnlocked()) {
        if (engine.cb.onOpenArcade) engine.cb.onOpenArcade();
      } else if (engine.cb.onToast) {
        engine.cb.onToast('🔒 아직 잠겨 있어요! (준비 중)');
      }
    } else if (target.type === 'locked' && engine.cb.onToast) {
      engine.cb.onToast('🔒 아직 준비 중이야! 산·사막 던전으로 가자!');
    }
  } else if ((engine.mode === 'mountain' || engine.mode === 'desert') && engine.dungeonData) {
    if (engine.dungeonData.hasSummitChest && engine.dungeonData.chestGrp.visible) {
      const dc = Math.hypot(0 - engine.playerPivot.position.x, -13.2 - engine.playerPivot.position.z);
      if (dc <= 3.4 && engine.cb.onOpenSummitChest) {
        engine.cb.onOpenSummitChest();
        return;
      }
    }
    const near = engine._findNearestMineNode(3.2);
    if (near) engine.hitMineNode(near);
  }
}

export function updateProximityUI(engine) {
  if (!engine.cb.onContextChange || engine.petCareActive) return;
  if (engine.mode === 'town' && engine.townData) { updateTownProximityUI(engine); return; }

  if (engine.mode === 'playground' && engine.playgroundData) {
    if (engine.playgroundBuildMode) {
      const draft = engine.playgroundData.getDraftState();
      if (draft) {
        const msg = draft.valid
          ? '👆 바닥을 드래그해 옮기고 회전 또는 ✓ 완료를 눌러 배치하세요!'
          : '🚫 빨간색 위치는 배치할 수 없어요! 빈 잔디 위로 드래그하세요.';
        engine.cb.onContextChange({ visible: false, guide: msg });
      } else {
        engine.cb.onContextChange({
          visible: false,
          guide: '🛠️ 바닥을 위아래로 끌어 화면을 옮기거나, 기구를 탭해 이동·편집하세요!'
        });
      }
      return;
    }

    if (engine.heroPlayState) {
      const nm = (engine.heroPlayState.itemDef && engine.heroPlayState.itemDef.name) || '놀이기구';
      engine.cb.onContextChange({
        visible: true,
        ico: '🏃',
        label: nm + '에서 내리기',
        guide: '🎉 ' + nm + ' 타는 중! 조이스틱을 움직이거나 점프하면 내려와요.'
      });
      return;
    }

    const near = engine._findNearestPlaygroundTarget();
    if (near) {
      engine.cb.onContextChange({
        visible: true,
        ico: near.actionIco,
        label: near.actionLabel,
        guide: near.guide
      });
    } else {
      engine.cb.onContextChange({
        visible: false,
        guide: '🎡 놀이기구 가까이 가서 타거나, 꾸미기 버튼으로 놀이터를 꾸며 보자!'
      });
    }
    return;
  }

  if (engine.mode === 'hub') {
    const playgroundOpen = !!(WorldApp.state && WorldApp.state.isPlaygroundUnlocked && WorldApp.state.isPlaygroundUnlocked());
    const arcadeOpen = !!(WorldApp.state && WorldApp.state.isArcadeUnlocked && WorldApp.state.isArcadeUnlocked());
    const pokemonOpen = !!(WorldApp.state && WorldApp.state.isPokemonUnlocked && WorldApp.state.isPokemonUnlocked());
    const townOpen = isTownUnlocked();
    const christmasOpen = !!(engine.hubData && engine.hubData.isChristmasActive && engine.hubData.isChristmasActive());
    const near = engine._findNearestHubTarget();
    if (near) {
      let ico = near.actionIco;
      let label = near.actionLabel;
      let guide = near.guide;
      if (near.type === 'mountain') {
        const saved = WorldApp.state.getActiveDungeon();
        if (saved && saved.grade === WorldApp.state.getGrade()) {
          const solvedCnt = Object.keys(saved.solvedMap || {}).length;
          label = '산 던전 이어하기 (' + solvedCnt + '/' + saved.questions.length + ')';
          guide = '⛰️ 하던 산 던전(' + solvedCnt + '/' + saved.questions.length + ')을 이어서 풀 수 있어!';
        }
      } else if (near.type === 'town' && !townOpen) {
        ico = '🔒'; label = '마을 공사 중'; guide = '🚧 공사 중이에요!';
      } else if (near.type === 'playground' && !playgroundOpen) {
        ico = '🔒'; label = '포켓몬 놀이터 잠겨 있어요'; guide = '🔒 부모님 설정에서 포켓몬 놀이터를 열어 주세요!';
      } else if (near.type === 'arcade' && !arcadeOpen) {
        ico = '🔒'; label = '신전 게임장 잠겨 있어요'; guide = '🔒 아직 잠겨 있어요! (준비 중)';
      } else if (near.type === 'pokemon' && !pokemonOpen) {
        ico = '🔒'; label = '포켓몬 던전 잠겨 있어요'; guide = '🔒 아직 잠겨 있어요! (준비 중)';
      }
      engine.cb.onContextChange({ visible: true, ico: ico, label: label, guide: guide });
    } else {
      const spots = [];
      if (christmasOpen) spots.push('🎅 산타 선물');
      spots.push('⛰️ 산 던전', '🏜️ 사막 던전', '⚔️ 영웅 합체');
      if (pokemonOpen) spots.push('⚽ 포켓몬 배틀');
      if (arcadeOpen) spots.push('🎮 게임장');
      if (playgroundOpen) spots.push('🎡 놀이터');
      if (townOpen) spots.push('🏘️ 마을');
      spots.push('🛍️ 꾸미기 가게');
      engine.cb.onContextChange({ visible: false, guide: spots.join(' · ') + '로 가 보자!' });
    }
    return;
  }

  if (engine.mode === 'pokemon' && engine.stadiumData) {
    const near = engine._findNearestPokemonTarget(3.3);
    const ready = engine.stadiumData.isBallReady();
    const battleCleared = !!(engine.stadiumData.isBattleCleared && engine.stadiumData.isBattleCleared());
    if (near) {
      if (near.kind === 'mainKey') {
        engine.cb.onContextChange({ visible: true, ico: '🔑', label: '영단어 열쇠 줍기!', guide: '🔑 영단어 열쇠를 눌러 문제를 풀고 열쇠와 캐쉬를 얻자!' });
      } else if (near.kind === 'soccerBall') {
        engine.cb.onContextChange({ visible: true, ico: '⚽', label: '축구공 퀴즈 풀기!', guide: '⚽ 축구공을 터치해서 퀴즈를 풀고 캐쉬를 받자!' });
      } else if (near.kind === 'pokeball') {
        engine.cb.onContextChange({
          visible: true,
          ico: ready ? '🔴' : '🔒',
          label: ready ? (battleCleared ? '포켓몬볼 다시 배틀!' : '포켓몬볼 3D 배틀 도전!') : '열쇠 3개가 필요해!',
          guide: ready
            ? '🔴 포켓몬볼을 터치해서 야생 포켓몬과 3D 배틀을 시작하자!'
            : '🔒 바닥의 황금 열쇠 3개를 먼저 모두 모아야 포켓몬볼이 열려!'
        });
      }
    } else {
      engine.cb.onContextChange({
        visible: false,
        guide: ready && battleCleared
          ? '⚽ 구장 안의 남은 축구공 퀴즈를 모두 풀어 10문제를 완성해 보자!'
          : (ready
            ? '🔴 중앙 포켓몬볼에서 배틀하고 구장 안 ⚽ 축구공 6개도 풀어 보자!'
            : '🔑 황금 열쇠 3개와 ⚽ 축구공 6개를 모두 풀어 10문제를 완성해 보자!')
      });
    }
    return;
  }

  if ((engine.mode === 'mountain' || engine.mode === 'desert') && engine.dungeonData) {
    const isMonsterWave = !!(engine.dungeonData.waveType && engine.dungeonData.waveType !== 'static');
    if (engine.dungeonData.hasSummitChest && engine.dungeonData.chestGrp.visible) {
      const dc = Math.hypot(0 - engine.playerPivot.position.x, -13.2 - engine.playerPivot.position.z);
      engine.cb.onContextChange({
        visible: dc <= 3.4,
        ico: '🎁',
        label: '보상 상자 열기!',
        guide: isMonsterWave
          ? '🎉 몬스터를 모두 퇴치했어! 화살표를 따라 정상 보물 상자를 열자!'
          : '🎉 바위를 모두 깼어! 화살표를 따라 정상 보물 상자를 열자!'
      });
      return;
    }

    const near = engine._findNearestMineNode(3.0);
    if (near) {
      if (near.isMonster) {
        if (near.phase === 'rock') {
          engine.cb.onContextChange({
            visible: true,
            ico: '⚔️',
            label: near.monsterName + ' 공격! (HP ' + near.hp + '/' + near.maxHp + ')',
            guide: '⚔️ ' + near.monsterName + '을(를) 톡톡 눌러 무기로 쓰러뜨려 봐!'
          });
        } else if (near.phase === 'stele') {
          const isDesert = engine.mode === 'desert';
          engine.cb.onContextChange({
            visible: true,
            ico: isDesert ? '🏜️' : '📜',
            label: '문제 풀기!',
            guide: isDesert
              ? '💫 기절한 ' + near.monsterName + '을(를) 눌러 상식 퀴즈를 풀어 보자!'
              : '💫 기절한 ' + near.monsterName + '을(를) 눌러 연산 문제를 풀어 보자!'
          });
        }
      } else if (near.phase === 'rock') {
        engine.cb.onContextChange({ visible: true, ico: '⚔️', label: '무기로 부수기! (' + near.hitsLeft + '타 남음)', guide: '⚔️ 바위를 톡톡 눌러 무기로 부숴 봐!' });
      } else if (near.phase === 'dirt') {
        engine.cb.onContextChange({ visible: true, ico: '💥', label: '흙 파내기!', guide: '💥 드러난 흙을 톡 눌러 파내자!' });
      } else if (near.phase === 'stele') {
        const isDesert = engine.mode === 'desert';
        engine.cb.onContextChange({
          visible: true,
          ico: isDesert ? '🏜️' : '📜',
          label: isDesert ? '상식 퀴즈 풀기!' : '연산 문제 풀기!',
          guide: isDesert ? '🏜️ 비석을 눌러 상식 퀴즈를 풀어 보자!' : '📜 비석을 눌러 연산 문제를 풀어 보자!'
        });
      }
    } else {
      let closest = null, bestD = Infinity;
      for (const n of engine.dungeonData.nodes) {
        if (n.phase === 'done') continue;
        const d = Math.hypot(n.x - engine.playerPivot.position.x, n.z - engine.playerPivot.position.z);
        if (d < bestD) { closest = n; bestD = d; }
      }
      const guideMsg = (closest && closest.isElevated && bestD < 5.5)
        ? (isMonsterWave
          ? '⬆️ 발판 위 대형 몬스터야! 이동하면서 점프 버튼으로 올라가 보자!'
          : '⬆️ 블록 위 바위야! 이동하면서 점프 버튼으로 올라가 보자!')
        : (isMonsterWave
          ? '🧭 발밑 노란 화살표를 따라 몬스터를 찾아가자!'
          : '🧭 발밑 노란 화살표를 따라 바위를 찾아가자!');
      engine.cb.onContextChange({ visible: false, guide: guideMsg });
    }
  }
}

export function resolveHorizontalCollisions(engine, activeEnv) {
  const r = 0.40;
  const py = engine.playerPivot.position.y;
  let px = engine.playerPivot.position.x;
  let pz = engine.playerPivot.position.z;

  const colliders = activeEnv.colliders || [];
  for (const c of colliders) {
    if (py >= c.topY - 0.34) continue;
    const minX = c.minX - r;
    const maxX = c.maxX + r;
    const minZ = c.minZ - r;
    const maxZ = c.maxZ + r;
    if (px > minX && px < maxX && pz > minZ && pz < maxZ) {
      const dLeft = px - minX;
      const dRight = maxX - px;
      const dFront = pz - minZ;
      const dBack = maxZ - pz;
      const m = Math.min(dLeft, dRight, dFront, dBack);
      if (m === dLeft) px = minX;
      else if (m === dRight) px = maxX;
      else if (m === dFront) pz = minZ;
      else pz = maxZ;
    }
  }

  if ((engine.mode === 'mountain' || engine.mode === 'desert') && activeEnv.nodes) {
    for (const n of activeEnv.nodes) {
      if (n.phase === 'done') continue;
      if (Math.abs(py - n.y) > 0.85) continue;
      const minSep = n.isMonster ? (n.hitRadius || 0.98) : 0.98;
      const dx = px - n.x;
      const dz = pz - n.z;
      const dist = Math.hypot(dx, dz);
      if (dist < minSep) {
        if (dist > 0.001) {
          px = n.x + (dx / dist) * minSep;
          pz = n.z + (dz / dist) * minSep;
        } else {
          pz = n.z + minSep;
        }
      }
    }
  }

  const lim = activeEnv.bounds;
  engine.playerPivot.position.x = Math.max(-lim, Math.min(lim, px));
  engine.playerPivot.position.z = Math.max(-lim, Math.min(lim, pz));
}

export function updateGuideArrow(engine) {
  const px = engine.playerPivot.position.x;
  const pz = engine.playerPivot.position.z;
  if (engine.mode === 'pokemon' && engine.stadiumData && engine.guideArrow.visible) {
    engine.guideArrow.position.set(px, engine.playerPivot.position.y + 0.05, pz);
    let tx = 0, tz = 0;
    let hasTarget = false;
    let bestD = Infinity;
    for (const k of engine.stadiumData.mainKeys) {
      if (!k.group.visible) continue;
      const d = Math.hypot(k.x - px, k.z - pz);
      if (d < bestD) { bestD = d; tx = k.x; tz = k.z; hasTarget = true; }
    }
    if (!hasTarget && engine.stadiumData.isBallReady() && !(engine.stadiumData.isBattleCleared && engine.stadiumData.isBattleCleared())) {
      tx = 0; tz = 0; hasTarget = true;
    }
    if (!hasTarget) {
      bestD = Infinity;
      for (const b of (engine.stadiumData.soccerBalls || [])) {
        if (!b.group.visible) continue;
        const d = Math.hypot(b.x - px, b.z - pz);
        if (d < bestD) { bestD = d; tx = b.x; tz = b.z; hasTarget = true; }
      }
    }
    engine.guideArrow.rotation.y = Math.atan2(tx - px, tz - pz);
  } else if ((engine.mode === 'mountain' || engine.mode === 'desert') && engine.dungeonData && engine.guideArrow.visible) {
    engine.guideArrow.position.set(px, engine.playerPivot.position.y + 0.05, pz);
    let tx = 0, tz = -13.2;
    let hasTarget = engine.dungeonData.hasSummitChest && engine.dungeonData.chestGrp.visible;
    if (!hasTarget) {
      let bestD = Infinity;
      for (const n of engine.dungeonData.nodes) {
        if (n.phase === 'done') continue;
        const d = Math.hypot(n.x - px, n.z - pz);
        if (d < bestD) { bestD = d; tx = n.x; tz = n.z; hasTarget = true; }
      }
    }
    if (hasTarget) {
      engine.guideArrow.rotation.y = Math.atan2(tx - px, tz - pz);
    }
  }
}
