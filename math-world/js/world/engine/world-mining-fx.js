/* =========================================================
 * js/world/engine/world-mining-fx.js
 * - 파티클 머티리얼 풀 · 버스트 스폰/갱신 · 채굴/몬스터 타격/완료 · 무기 타격수/상태 내보내기
 * - WorldEngine3D 인스턴스(engine)를 첫 인자로 받는 순수 위임 모듈 (순환 import 없음)
 * ========================================================= */
import * as THREE from '../../../vendor/three.module.js';
import { toonMat } from '../three-utils.js?v=20261207l';

const WorldApp = (window.WorldApp = window.WorldApp || {});

export function getParticleMat(engine, colorHex) {
  if (!engine.particleMats[colorHex]) {
    engine.particleMats[colorHex] = toonMat(colorHex, { emissive: colorHex, emissiveIntensity: 0.3 });
  }
  return engine.particleMats[colorHex];
}

export function spawnBurst(engine, x, y, z, colorHex, count = 12) {
  const maxParticles = engine.isMobile ? 42 : 96;
  const actualCount = engine.isMobile ? Math.max(4, Math.round(count * 0.65)) : count;
  while (engine.particles.length + actualCount > maxParticles && engine.particles.length > 0) {
    const old = engine.particles.shift();
    engine.particleGroup.remove(old);
  }
  const m = engine._getParticleMat(colorHex);
  for (let i = 0; i < actualCount; i++) {
    const p = new THREE.Mesh(engine.particleGeo, m);
    p.position.set(x, y, z);
    const ang = Math.random() * Math.PI * 2;
    const spd = 1.8 + Math.random() * 3.2;
    p.userData = {
      vx: Math.cos(ang) * spd,
      vy: 3.2 + Math.random() * 3.4,
      vz: Math.sin(ang) * spd,
      life: 0,
      maxLife: 0.45 + Math.random() * 0.25
    };
    engine.particleGroup.add(p);
    engine.particles.push(p);
  }
}

export function updateParticles(engine, dt) {
  for (let i = engine.particles.length - 1; i >= 0; i--) {
    const p = engine.particles[i];
    p.userData.life += dt;
    if (p.userData.life >= p.userData.maxLife) {
      engine.particleGroup.remove(p);
      engine.particles.splice(i, 1);
    } else {
      p.position.x += p.userData.vx * dt;
      p.position.y += p.userData.vy * dt;
      p.position.z += p.userData.vz * dt;
      p.userData.vy -= 14 * dt;
      p.rotation.x += 8 * dt;
      p.rotation.y += 6 * dt;
      p.scale.setScalar(Math.max(0.01, 1 - p.userData.life / p.userData.maxLife));
    }
  }
}

export function updateWeaponMiningPower(engine, newMaxHits) {
  if (!engine.dungeonData) return;
  const mh = Math.max(1, Number(newMaxHits) || 6);
  for (const node of engine.dungeonData.nodes) {
    if (node.isMonster) continue;
    if (node.phase === 'rock') {
      const untouched = node.hitsLeft === node.maxHits;
      node.maxHits = mh;
      node.hitsLeft = untouched ? mh : Math.max(1, Math.min(node.hitsLeft, mh));
    } else {
      node.maxHits = mh;
    }
  }
  if (engine.cb.onNodesChanged) engine.cb.onNodesChanged(engine.exportNodesState());
}

export function exportNodesState(engine) {
  if (!engine.dungeonData) return [];
  return engine.dungeonData.nodes.map((n) => {
    if (n.isMonster) {
      return {
        isMonster: true,
        phase: n.phase,
        hp: n.hp,
        maxHp: n.maxHp,
        hitsLeft: n.hp,
        maxHits: n.maxHp,
        damaged: n.phase === 'rock' && n.hp < n.maxHp
      };
    }
    return {
      phase: n.phase,
      hitsLeft: n.hitsLeft,
      maxHits: n.maxHits,
      damaged: n.phase === 'rock' && n.hitsLeft < n.maxHits
    };
  });
}

export function hitMineNode(engine, node) {
  if (!node || node.phase === 'done') return;

  const dx = node.x - engine.playerPivot.position.x;
  const dz = node.z - engine.playerPivot.position.z;
  engine.playerPivot.rotation.y = Math.atan2(dx, dz);

  if (node.isMonster) {
    if (node.phase === 'rock') {
      engine.heroRig.playAnim('attack', 0.32);
      const dmg = (WorldApp.state && WorldApp.state.getWeaponAttackPower)
        ? WorldApp.state.getWeaponAttackPower()
        : 1;
      const res = node.onHit
        ? node.onHit(engine.playerPivot.position.x, engine.playerPivot.position.z, dmg)
        : { knockedOut: false };
      engine.spawnBurst(node.x, node.y + 0.9, node.z, node.accentColor || 0x38BDF8, 10);
      engine.spawnBurst(node.x, node.y + 0.75, node.z, 0xFFFFFF, 7);
      if (window.MythRPG && window.MythRPG.audio) {
        const st = WorldApp.state.get();
        const isBare = !!st.unequipped.weapon || !st.equipped.weaponId;
        const w = !isBare && window.MythRPG.data ? window.MythRPG.data.getItem(st.equipped.weaponId) : null;
        window.MythRPG.audio.playAttack((w && w.effect) || 'slash');
      }
      if ((res && res.knockedOut) || node.phase === 'stele') {
        engine.spawnBurst(node.x, node.y + 1.1, node.z, 0xFACC15, 18);
        if (window.MathBank && window.MathBank.sound) window.MathBank.sound.playPop();
      }
      if (engine.cb.onNodesChanged) engine.cb.onNodesChanged(engine.exportNodesState());
    } else if (node.phase === 'stele') {
      if (engine.cb.onOpenQuiz) engine.cb.onOpenQuiz(node.index);
    }
    return;
  }

  if (node.phase === 'rock') {
    engine.heroRig.playAnim('attack', 0.32);
    node.wobbleT = 1.0;
    node.hitsLeft -= 1;
    engine.spawnBurst(node.x, node.y + 0.9, node.z, 0x38BDF8, 10);
    engine.spawnBurst(node.x, node.y + 0.7, node.z, 0x94A3B8, 8);
    if (window.MythRPG && window.MythRPG.audio) {
      const st = WorldApp.state.get();
      const isBare = !!st.unequipped.weapon || !st.equipped.weaponId;
      const w = !isBare && window.MythRPG.data ? window.MythRPG.data.getItem(st.equipped.weaponId) : null;
      window.MythRPG.audio.playAttack((w && w.effect) || 'slash');
    }
    if (node.hitsLeft <= 0) {
      node.phase = 'dirt';
      node.hitsLeft = 1;
      node.rockGrp.visible = false;
      node.dirtGrp.visible = true;
      engine.spawnBurst(node.x, node.y + 0.8, node.z, 0xFACC15, 16);
    }
    if (engine.cb.onNodesChanged) engine.cb.onNodesChanged(engine.exportNodesState());
  } else if (node.phase === 'dirt') {
    engine.heroRig.playAnim('attack', 0.30);
    node.wobbleT = 1.0;
    node.phase = 'stele';
    node.dirtGrp.visible = false;
    node.steleGrp.visible = true;
    engine.spawnBurst(node.x, node.y + 0.7, node.z, 0xB45309, 14);
    engine.spawnBurst(node.x, node.y + 1.1, node.z, 0xFEF08A, 12);
    if (window.MathBank && window.MathBank.sound) window.MathBank.sound.playPop();
    if (engine.cb.onNodesChanged) engine.cb.onNodesChanged(engine.exportNodesState());
  } else if (node.phase === 'stele') {
    if (engine.cb.onOpenQuiz) engine.cb.onOpenQuiz(node.index);
  }
}

export function completeMineNode(engine, nodeIndex) {
  if (!engine.dungeonData) return;
  const node = engine.dungeonData.nodes[nodeIndex];
  if (!node) return;
  node.phase = 'done';
  if (node.isMonster) {
    if (node.onComplete) node.onComplete();
    engine.spawnBurst(node.x, node.y + 1.0, node.z, 0xFACC15, 22);
    engine.spawnBurst(node.x, node.y + 1.25, node.z, 0xFEF08A, 12);
  } else {
    node.rockGrp.visible = false;
    node.dirtGrp.visible = false;
    node.steleGrp.visible = false;
    node.ring.visible = false;
    engine.spawnBurst(node.x, node.y + 1.0, node.z, 0xFACC15, 22);
  }
  engine.heroRig.playAnim('cheer', 0.75);

  const remain = engine.dungeonData.nodes.filter((n) => n.phase !== 'done').length;
  if (remain === 0 && engine.dungeonData.hasSummitChest) {
    engine.dungeonData.chestGrp.visible = true;
    engine.spawnBurst(0, 1.2, -13.2, 0xFACC15, 34);
  }
  if (engine.cb.onNodesChanged) engine.cb.onNodesChanged(engine.exportNodesState());
}
