/* =========================================================
   js/arcade/smash.js · 1. 대장간 파쇄장 (부수기 아레나 · 35초)
   ========================================================= */
import * as THREE from '../../../math-myth-2/vendor/three.module.js';
import { mMat, playSfx, getWeaponPower } from './shared.js?v=20261207d';

export function createSmashGame(host) {
  const grp = new THREE.Group();
  const radius = 11.2;

  // 용암 바다 + 대장간 원형 바닥
  const lava = new THREE.Mesh(
    new THREE.PlaneGeometry(90, 90),
    mMat(0xEA580C, { emissive: 0xDC2626, emissiveIntensity: 0.45 })
  );
  lava.rotation.x = -Math.PI / 2;
  lava.position.y = -0.8;
  grp.add(lava);

  const floor = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius + 0.6, 0.8, 28), mMat(0x57534E));
  floor.position.y = -0.4;
  floor.receiveShadow = true;
  const rim = new THREE.Mesh(
    new THREE.TorusGeometry(radius, 0.28, 8, 32),
    mMat(0xF97316, { emissive: 0xEA580C, emissiveIntensity: 0.55 })
  );
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 0.04;
  grp.add(floor, rim);

  // 배경 화로 기둥 6개
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const p = new THREE.Mesh(new THREE.BoxGeometry(1.1, 2.8, 1.1), mMat(0x44403C));
    p.position.set(Math.cos(a) * (radius + 0.9), 1.4, Math.sin(a) * (radius + 0.9));
    const fl = new THREE.Mesh(new THREE.ConeGeometry(0.55, 1.1, 6), mMat(0xFACC15, { emissive: 0xF97316, emissiveIntensity: 0.85 }));
    fl.position.set(Math.cos(a) * (radius + 0.9), 3.3, Math.sin(a) * (radius + 0.9));
    grp.add(p, fl);
  }

  const objects = [];
  let spawnTimer = 0.2;
  let feverShown = false;
  let stunTimer = 0;
  let combo = 0;
  let comboDecay = 0;

  function spawnProp(isFever) {
    if (objects.length >= 16) return;
    const ang = Math.random() * Math.PI * 2;
    const dist = 2.0 + Math.random() * (radius - 3.0);
    const x = Math.cos(ang) * dist;
    const z = Math.sin(ang) * dist;

    for (const o of objects) {
      if (Math.hypot(o.x - x, o.z - z) < 1.9) return;
    }

    const r = Math.random();
    let kind = 'pot';
    if (isFever) {
      kind = r < 0.55 ? 'crystal' : (r < 0.90 ? 'barrel' : 'pot');
    } else {
      if (r < 0.14) kind = 'bomb';
      else if (r < 0.34) kind = 'crystal';
      else if (r < 0.66) kind = 'barrel';
      else kind = 'pot';
    }

    const g = new THREE.Group();
    g.position.set(x, 0, z);
    let hp = 1, pts = 10, burstCol = 0xD97706;

    if (kind === 'pot') {
      const body = new THREE.Mesh(new THREE.SphereGeometry(0.62, 12, 10), mMat(0xC2410C));
      body.scale.set(1, 1.15, 1);
      body.position.y = 0.62;
      const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.28, 0.32, 10), mMat(0xEA580C));
      neck.position.y = 1.22;
      g.add(body, neck);
      hp = 1; pts = 10; burstCol = 0xEA580C;
    } else if (kind === 'barrel') {
      const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 1.25, 12), mMat(0x92400E));
      cyl.position.y = 0.62;
      const band1 = new THREE.Mesh(new THREE.TorusGeometry(0.63, 0.06, 6, 16), mMat(0x475569));
      band1.rotation.x = Math.PI / 2; band1.position.y = 0.35;
      const band2 = band1.clone(); band2.position.y = 0.92;
      g.add(cyl, band1, band2);
      hp = getWeaponPower().oneShot ? 1 : 2;
      pts = 20; burstCol = 0xB45309;
    } else if (kind === 'crystal') {
      const c1 = new THREE.Mesh(new THREE.OctahedronGeometry(0.7, 0), mMat(0xFACC15, { emissive: 0xF59E0B, emissiveIntensity: 0.72 }));
      c1.scale.set(0.85, 1.45, 0.85);
      c1.position.y = 0.88;
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.85, 0.06, 6, 18), mMat(0xFEF08A, { emissive: 0xFACC15, emissiveIntensity: 0.8 }));
      ring.rotation.x = Math.PI / 2; ring.position.y = 0.06;
      g.add(c1, ring);
      hp = 1; pts = 35; burstCol = 0xFACC15;
    } else {
      // 폭탄 통 (피해야 함!)
      const b = new THREE.Mesh(new THREE.SphereGeometry(0.65, 14, 12), mMat(0x1E293B));
      b.position.y = 0.66;
      const warn = new THREE.Mesh(new THREE.TorusGeometry(0.72, 0.09, 6, 16), mMat(0xEF4444, { emissive: 0xDC2626, emissiveIntensity: 0.85 }));
      warn.rotation.x = Math.PI / 2; warn.position.y = 0.66;
      const fuse = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 8), mMat(0xF97316, { emissive: 0xFACC15, emissiveIntensity: 0.9 }));
      fuse.position.y = 1.38;
      g.add(b, warn, fuse);
      hp = 1; pts = -10; burstCol = 0xEF4444;
    }

    g.scale.setScalar(0.05);
    grp.add(g);
    objects.push({ kind, x, z, hp, pts, burstCol, mesh: g, age: 0, life: kind === 'bomb' ? 7.5 : 14, wobble: 0 });
  }

  for (let i = 0; i < 8; i++) spawnProp(false);

  function swingAttack() {
    if (stunTimer > 0) return;
    const wp = getWeaponPower();
    host.heroRig.playAnim('attack', 0.30);
    const px = host.playerPivot.position.x;
    const pz = host.playerPivot.position.z;
    let hitAny = false;
    let hitBomb = false;

    for (let i = objects.length - 1; i >= 0; i--) {
      const o = objects[i];
      const d = Math.hypot(o.x - px, o.z - pz);
      if (d <= wp.range) {
        hitAny = true;
        if (o.kind === 'bomb') {
          hitBomb = true;
          grp.remove(o.mesh);
          objects.splice(i, 1);
          host.spawnBurst(o.x, 0.9, o.z, 0xEF4444, 24);
          stunTimer = 0.7;
          combo = 0;
          host.addScore(-10);
          playSfx('bad');
          host.showToast('💣 앗! 빨간 폭탄 통이야! (-10점)');
          continue;
        }
        o.hp -= 1;
        o.wobble = 1.0;
        if (o.hp <= 0) {
          grp.remove(o.mesh);
          objects.splice(i, 1);
          combo += 1;
          comboDecay = 2.6;
          const mult = combo >= 5 ? 1.5 : 1;
          const gain = Math.round(o.pts * mult);
          host.addScore(gain);
          host.spawnBurst(o.x, 0.85, o.z, o.burstCol, o.kind === 'crystal' ? 20 : 12);
          if (o.kind === 'crystal') playSfx('coin');
        } else {
          host.spawnBurst(o.x, 0.8, o.z, o.burstCol, 6);
        }
      }
    }

    if (hitAny && !hitBomb) playSfx('hit');
    else if (!hitAny) playSfx('pop');
  }

  return {
    group: grp,
    skyColor: 0x7C2D12,
    bounds: radius - 0.8,
    isCircular: true,
    spawnPos: { x: 0, y: 0, z: 0 },
    platforms: [],
    onAction: swingAttack,
    onTap: swingAttack,
    update(dt, t, timeLeft) {
      const isFever = timeLeft <= 8;
      if (isFever && !feverShown) {
        feverShown = true;
        host.showToast('🔥 피버 타임! 황금 수정이 쏟아진다!');
        playSfx('coin');
      }
      if (stunTimer > 0) stunTimer = Math.max(0, stunTimer - dt);
      if (comboDecay > 0) {
        comboDecay -= dt;
        if (comboDecay <= 0) combo = 0;
      }

      spawnTimer -= dt;
      if (spawnTimer <= 0) {
        spawnProp(isFever);
        spawnTimer = isFever ? 0.35 : 0.72;
      }

      for (let i = objects.length - 1; i >= 0; i--) {
        const o = objects[i];
        o.age += dt;
        const popS = Math.min(1, o.age * 5.5);
        let sc = popS;
        if (o.wobble > 0) {
          o.wobble = Math.max(0, o.wobble - dt * 7);
          sc *= 1 + Math.sin(o.wobble * Math.PI * 2) * 0.2;
        }
        o.mesh.scale.setScalar(sc);
        if (o.kind === 'crystal') o.mesh.rotation.y = t * 2.4;
        if (o.kind === 'bomb') o.mesh.scale.setScalar(popS * (1 + Math.sin(t * 10) * 0.08));
        if (o.age >= o.life) {
          grp.remove(o.mesh);
          objects.splice(i, 1);
        }
      }

      const guide = isFever
        ? '🔥 피버 타임! 황금 수정을 화면 톡톡 눌러 부수자!'
        : (combo >= 3 ? ('💥 ' + combo + '연속 파쇄 중! 빨간 폭탄만 피해 봐!') : '⚔️ 항아리·나무통 가까이 가서 화면이나 버튼을 톡톡 눌러 부수자!');
      host.setGuide(guide, '⚔️', '무기 휘두르기!', true);
    }
  };
}
