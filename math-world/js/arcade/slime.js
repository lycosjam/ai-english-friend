/* =========================================================
   js/arcade/slime.js · 3. 슬라임 팡팡 목장 (무기 공격 방어전 · 35초)
   ========================================================= */
import * as THREE from '../../../math-myth-2/vendor/three.module.js';
import { mMat, playSfx, getWeaponPower } from './shared.js?v=20261207d';

export function createSlimeGame(host) {
  const grp = new THREE.Group();
  const radius = 11.4;

  const floor = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius + 0.4, 0.7, 28), mMat(0x86EFAC));
  floor.position.y = -0.35;
  floor.receiveShadow = true;
  grp.add(floor);

  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.32, 1.2, 0.32), mMat(0xB45309));
    post.position.set(Math.cos(a) * radius, 0.6, Math.sin(a) * radius);
    grp.add(post);
  }

  const slimes = [];
  let spawnT = 0.3;
  let invulnT = 0;
  let combo = 0;

  function spawnSlime() {
    if (slimes.length >= 12) return;
    const ang = Math.random() * Math.PI * 2;
    const x = Math.cos(ang) * (radius - 1.2);
    const z = Math.sin(ang) * (radius - 1.2);

    const r = Math.random();
    const kind = r < 0.16 ? 'king' : (r < 0.46 ? 'blue' : 'green');
    const col = kind === 'king' ? 0xFACC15 : (kind === 'blue' ? 0x38BDF8 : 0x22C55E);
    const sc = kind === 'king' ? 1.38 : (kind === 'blue' ? 0.85 : 1.0);
    const spd = kind === 'blue' ? 3.5 : (kind === 'king' ? 1.9 : 2.5);
    const hp = (kind === 'king' && !getWeaponPower().oneShot) ? 2 : 1;
    const pts = kind === 'king' ? 50 : (kind === 'blue' ? 25 : 15);

    const g = new THREE.Group();
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.62, 14, 12), mMat(col, { emissive: col, emissiveIntensity: kind === 'king' ? 0.25 : 0.08 }));
    body.scale.set(1.12, 0.86, 1.12);
    body.position.y = 0.52;
    const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), mMat(0x0F172A));
    eyeL.position.set(-0.22, 0.62, 0.56);
    const eyeR = eyeL.clone(); eyeR.position.x = 0.22;
    g.add(body, eyeL, eyeR);

    if (kind === 'king') {
      const crown = new THREE.Mesh(new THREE.ConeGeometry(0.35, 0.45, 5), mMat(0xEF4444, { emissive: 0xF59E0B, emissiveIntensity: 0.4 }));
      crown.position.y = 1.22;
      g.add(crown);
    }

    g.scale.setScalar(sc);
    g.position.set(x, 0, z);
    grp.add(g);
    slimes.push({ kind, col, sc, spd, hp, pts, x, z, vx: 0, vz: 0, knockT: 0, hopPhase: Math.random() * 6, mesh: g });
  }

  for (let i = 0; i < 4; i++) spawnSlime();

  function attackSlimes() {
    const wp = getWeaponPower();
    host.heroRig.playAnim('attack', 0.30);
    const px = host.playerPivot.position.x;
    const pz = host.playerPivot.position.z;
    let hitAny = false;

    for (let i = slimes.length - 1; i >= 0; i--) {
      const sl = slimes[i];
      const d = Math.hypot(sl.x - px, sl.z - pz);
      if (d <= wp.range + 0.55) {
        hitAny = true;
        sl.hp -= 1;
        if (sl.hp <= 0) {
          grp.remove(sl.mesh);
          slimes.splice(i, 1);
          combo += 1;
          const gain = sl.pts + Math.min(20, combo * 2);
          host.addScore(gain);
          host.spawnBurst(sl.x, 0.8, sl.z, sl.col, sl.kind === 'king' ? 24 : 14);
        } else {
          const ang = Math.atan2(sl.z - pz, sl.x - px);
          sl.vx = Math.cos(ang) * 9;
          sl.vz = Math.sin(ang) * 9;
          sl.knockT = 0.28;
          host.spawnBurst(sl.x, 0.8, sl.z, 0xFEF08A, 10);
        }
      }
    }

    if (hitAny) playSfx('hit');
    else playSfx('pop');
  }

  return {
    group: grp,
    skyColor: 0x7DD3FC,
    bounds: radius - 0.9,
    isCircular: true,
    spawnPos: { x: 0, y: 0, z: 0 },
    platforms: [],
    onAction: attackSlimes,
    onTap: attackSlimes,
    update(dt) {
      if (invulnT > 0) invulnT = Math.max(0, invulnT - dt);
      const px = host.playerPivot.position.x;
      const pz = host.playerPivot.position.z;

      spawnT -= dt;
      if (spawnT <= 0) {
        spawnSlime();
        spawnT = 1.05;
      }

      for (const sl of slimes) {
        sl.hopPhase += dt * 7.5;
        if (sl.knockT > 0) {
          sl.knockT -= dt;
          sl.x += sl.vx * dt;
          sl.z += sl.vz * dt;
        } else {
          const dx = px - sl.x;
          const dz = pz - sl.z;
          const dist = Math.hypot(dx, dz) || 1;
          sl.x += (dx / dist) * sl.spd * dt;
          sl.z += (dz / dist) * sl.spd * dt;
          sl.mesh.rotation.y = Math.atan2(dx, dz);

          if (dist < 0.95 && invulnT <= 0 && host.playerPivot.position.y < 0.8) {
            invulnT = 1.2;
            combo = 0;
            playSfx('bad');
            host.showToast('💦 슬라임이 콩 부딪혔어! ⚔️ 무기로 날려 버리자!');
            const away = Math.atan2(sl.z - pz, sl.x - px);
            sl.vx = Math.cos(away) * 10;
            sl.vz = Math.sin(away) * 10;
            sl.knockT = 0.35;
          }
        }
        sl.mesh.position.set(sl.x, Math.abs(Math.sin(sl.hopPhase)) * 0.45, sl.z);
      }

      host.setGuide(
        combo >= 3 ? ('⚡ ' + combo + '콤보! 슬라임들을 시원하게 날려 버려!') : '⚔️ 몰려오는 슬라임을 화면 톡톡 눌러 무기로 팡팡 날려 보자!',
        '⚔️', '팡팡 공격!', true
      );
    }
  };
}
