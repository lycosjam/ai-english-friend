/* =========================================================
   js/arcade/rain.js · 4. 보물 캐치! 낙하 소나기 (피하고 줍기 + 피버타임 · 35초)
   ========================================================= */
import * as THREE from '../../../math-myth-2/vendor/three.module.js';
import { mMat, playSfx } from './shared.js?v=20261207d';

export function createRainGame(host) {
  const grp = new THREE.Group();
  const radius = 10.4;

  const floor = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius + 0.5, 0.7, 30), mMat(0xFEF3C7));
  floor.position.y = -0.35;
  floor.receiveShadow = true;
  const rim = new THREE.Mesh(new THREE.TorusGeometry(radius, 0.25, 8, 32), mMat(0xF59E0B));
  rim.rotation.x = Math.PI / 2; rim.position.y = 0.04;
  grp.add(floor, rim);

  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.5, 3.6, 12), mMat(0xFFFDF7));
    col.position.set(Math.cos(a) * (radius + 0.8), 1.8, Math.sin(a) * (radius + 0.8));
    grp.add(col);
  }

  const drops = [];
  let spawnT = 0.15;
  let feverShown = false;
  let dizzyT = 0;

  function spawnDrop(isFever) {
    const ang = Math.random() * Math.PI * 2;
    const dist = Math.random() * (radius - 1.4);
    const x = Math.cos(ang) * dist;
    const z = Math.sin(ang) * dist;

    const r = Math.random();
    const kind = isFever
      ? (r < 0.45 ? 'star' : 'coin')
      : (r < 0.24 ? 'rock' : (r < 0.46 ? 'star' : 'coin'));

    const ringCol = kind === 'rock' ? 0xEF4444 : (kind === 'star' ? 0xEC4899 : 0xFACC15);
    const shadow = new THREE.Mesh(
      new THREE.RingGeometry(0.45, 0.88, 20),
      mMat(ringCol, { emissive: ringCol, emissiveIntensity: 0.7, transparent: true, opacity: 0.85, doubleSide: true })
    );
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.set(x, 0.05, z);
    grp.add(shadow);

    let objMesh;
    if (kind === 'coin') {
      objMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.48, 0.16, 16), mMat(0xFACC15, { emissive: 0xF59E0B, emissiveIntensity: 0.5 }));
      objMesh.rotation.x = Math.PI / 2;
    } else if (kind === 'star') {
      objMesh = new THREE.Mesh(new THREE.OctahedronGeometry(0.55, 0), mMat(0xF472B6, { emissive: 0xEC4899, emissiveIntensity: 0.65 }));
    } else {
      objMesh = new THREE.Mesh(new THREE.DodecahedronGeometry(0.68, 0), mMat(0x475569, { emissive: 0xDC2626, emissiveIntensity: 0.25 }));
    }
    const startY = 12.5;
    objMesh.position.set(x, startY, z);
    grp.add(objMesh);

    drops.push({
      kind, x, z, y: startY,
      fallSpd: kind === 'rock' ? 7.8 : 6.4,
      landed: false,
      stayT: kind === 'rock' ? 0.15 : 2.4,
      mesh: objMesh,
      shadow: shadow
    });
  }

  return {
    group: grp,
    skyColor: 0x60A5FA,
    bounds: radius - 0.8,
    isCircular: true,
    spawnPos: { x: 0, y: 0, z: 0 },
    platforms: [],
    onAction() { host.jump(); },
    onTap() { host.jump(); },
    update(dt, t, timeLeft) {
      const isFever = timeLeft <= 8;
      if (isFever && !feverShown) {
        feverShown = true;
        host.showToast('🌈 피버 타임! 돌덩이 끝! 보물 소나기가 쏟아져요!');
        playSfx('coin');
      }
      if (dizzyT > 0) dizzyT = Math.max(0, dizzyT - dt);

      spawnT -= dt;
      if (spawnT <= 0) {
        spawnDrop(isFever);
        if (isFever) spawnDrop(true);
        spawnT = isFever ? 0.22 : 0.42;
      }

      const px = host.playerPivot.position.x;
      const pz = host.playerPivot.position.z;

      for (let i = drops.length - 1; i >= 0; i--) {
        const d = drops[i];
        d.mesh.rotation.y = t * 4.0;
        if (!d.landed) {
          d.y -= d.fallSpd * dt;
          if (d.y <= 0.65) {
            d.y = 0.65;
            d.landed = true;
            if (d.kind === 'rock') {
              host.spawnBurst(d.x, 0.6, d.z, 0xEF4444, 12);
              const dist = Math.hypot(d.x - px, d.z - pz);
              if (dist < 1.35 && dizzyT <= 0) {
                dizzyT = 0.9;
                host.addScore(-10);
                playSfx('bad');
                host.showToast('🪨 아야! 빨간 원 돌덩이를 피하자! (-10점)');
              }
            }
          }
          d.mesh.position.y = d.y;
        } else {
          d.stayT -= dt;
        }

        if (d.kind !== 'rock' && d.y <= 2.1) {
          const dist = Math.hypot(d.x - px, d.z - pz);
          if (dist < 1.35) {
            const pts = d.kind === 'star' ? 30 : 12;
            host.addScore(pts);
            host.spawnBurst(d.x, 0.9, d.z, d.kind === 'star' ? 0xF472B6 : 0xFACC15, 14);
            playSfx('coin');
            grp.remove(d.mesh, d.shadow);
            drops.splice(i, 1);
            continue;
          }
        }

        if (d.landed && d.stayT <= 0) {
          grp.remove(d.mesh, d.shadow);
          drops.splice(i, 1);
        }
      }

      host.setGuide(
        isFever ? '🌈 피버 타임! 쏟아지는 코인과 별사탕을 모두 주워라!' : '🌟 노란·분홍 원은 줍고, 빨간 원 돌덩이는 피해 달리자!',
        '⬆️', '점프!', false
      );
    }
  };
}
