/* =========================================================
   js/arcade/parkour.js · 2. 하늘섬 점프 파쿠르 (오르기 경주 · 50초)
   ========================================================= */
import * as THREE from '../../../math-myth-2/vendor/three.module.js';
import { mMat, playSfx } from './shared.js?v=20261207d';

export function createParkourGame(host) {
  const grp = new THREE.Group();

  // 아래 구름 바다
  const cloudSea = new THREE.Mesh(
    new THREE.PlaneGeometry(110, 110),
    mMat(0xE0F2FE, { emissive: 0xBAE6FD, emissiveIntensity: 0.25 })
  );
  cloudSea.rotation.x = -Math.PI / 2;
  cloudSea.position.y = -3.5;
  grp.add(cloudSea);

  // 나선형 + 직관적 발판 코스 14개 (체크포인트 3곳, 스프링 2곳, 이동 발판 3곳)
  const specs = [
    { x: 0, y: 0.0, z: 10.0, w: 4.4, d: 4.4, type: 'checkpoint' },
    { x: 0, y: 0.9, z: 5.8, w: 3.0, d: 3.0, type: 'normal' },
    { x: 3.6, y: 1.8, z: 3.2, w: 2.9, d: 2.9, type: 'normal' },
    { x: 4.0, y: 2.6, z: -0.6, w: 2.8, d: 2.8, type: 'spring' },
    { x: 1.0, y: 4.8, z: -4.2, w: 4.0, d: 4.0, type: 'checkpoint' },
    { x: -3.2, y: 5.5, z: -4.0, w: 2.8, d: 2.8, type: 'moving', ampX: 1.4, spd: 1.5 },
    { x: -6.4, y: 6.4, z: -0.5, w: 2.8, d: 2.8, type: 'normal' },
    { x: -5.5, y: 7.4, z: 3.4, w: 2.8, d: 2.8, type: 'moving', ampZ: 1.3, spd: 1.6 },
    { x: -1.8, y: 8.2, z: 5.2, w: 4.0, d: 4.0, type: 'checkpoint' },
    { x: 2.2, y: 9.0, z: 4.4, w: 2.7, d: 2.7, type: 'spring' },
    { x: 4.2, y: 11.4, z: 0.8, w: 2.8, d: 2.8, type: 'normal' },
    { x: 1.8, y: 12.2, z: -2.6, w: 2.7, d: 2.7, type: 'moving', ampX: 1.5, spd: 1.8 },
    { x: -1.6, y: 13.0, z: -4.8, w: 2.8, d: 2.8, type: 'normal' },
    { x: 0.0, y: 13.9, z: -8.6, w: 4.8, d: 4.8, type: 'summit' }
  ];

  const platforms = [];
  const stars = [];
  let checkpoint = { x: 0, y: 0.1, z: 10.0, idx: 0 };
  let finished = false;
  let trophyMesh = null;

  specs.forEach((sp, i) => {
    const col = sp.type === 'checkpoint' ? 0x4ADE80
      : sp.type === 'spring' ? 0x38BDF8
      : sp.type === 'summit' ? 0xFACC15
      : sp.type === 'moving' ? 0xC084FC
      : 0xFDE68A;

    const mesh = new THREE.Mesh(new THREE.BoxGeometry(sp.w, 0.55, sp.d), mMat(col));
    mesh.position.set(sp.x, sp.y - 0.275, sp.z);
    mesh.receiveShadow = true;
    grp.add(mesh);

    const pl = {
      idx: i,
      type: sp.type,
      baseX: sp.x,
      baseZ: sp.z,
      w: sp.w,
      d: sp.d,
      minX: sp.x - sp.w / 2,
      maxX: sp.x + sp.w / 2,
      minZ: sp.z - sp.d / 2,
      maxZ: sp.z + sp.d / 2,
      topY: sp.y,
      ampX: sp.ampX || 0,
      ampZ: sp.ampZ || 0,
      spd: sp.spd || 0,
      mesh: mesh,
      prevX: sp.x,
      prevZ: sp.z
    };

    if (sp.type === 'spring') {
      const pad = new THREE.Mesh(
        new THREE.CylinderGeometry(0.85, 0.95, 0.22, 16),
        mMat(0xFACC15, { emissive: 0xF59E0B, emissiveIntensity: 0.7 })
      );
      pad.position.set(0, 0.36, 0);
      mesh.add(pad);
    }

    if (sp.type === 'summit') {
      const cup = new THREE.Group();
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.72, 0.4, 14), mMat(0xB45309));
      base.position.y = 0.5;
      const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.72, 0), mMat(0xFEF08A, { emissive: 0xFACC15, emissiveIntensity: 0.9 }));
      star.position.y = 1.55;
      cup.add(base, star);
      cup.position.set(sp.x, sp.y, sp.z);
      grp.add(cup);
      trophyMesh = cup;
    } else if (i > 0 && i % 2 === 1) {
      const sMesh = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.38, 0),
        mMat(0xFEF08A, { emissive: 0xF59E0B, emissiveIntensity: 0.8 })
      );
      sMesh.position.set(sp.x, sp.y + 0.95, sp.z);
      grp.add(sMesh);
      stars.push({ mesh: sMesh, pl, collected: false });
    }

    platforms.push(pl);
  });

  // 구름 장식
  for (let i = 0; i < 14; i++) {
    const cg = new THREE.Mesh(new THREE.SphereGeometry(1.4 + (i % 3) * 0.5, 10, 8), mMat(0xFFFFFF, { transparent: true, opacity: 0.85 }));
    cg.scale.set(1.5, 0.65, 1.1);
    cg.position.set(Math.sin(i * 2.1) * 16, i * 1.1 - 1, Math.cos(i * 1.7) * 15);
    grp.add(cg);
  }

  return {
    group: grp,
    skyColor: 0x38BDF8,
    bounds: 18,
    isCircular: false,
    noFloorClamp: true,
    spawnPos: { x: 0, y: 0.05, z: 10.0 },
    platforms: platforms,
    onAction() { host.jump(); },
    onTap() { host.jump(); },
    update(dt, t, timeLeft) {
      const pPos = host.playerPivot.position;

      for (const pl of platforms) {
        if (pl.type === 'moving') {
          pl.prevX = pl.mesh.position.x;
          pl.prevZ = pl.mesh.position.z;
          const nx = pl.baseX + Math.sin(t * pl.spd + pl.idx) * pl.ampX;
          const nz = pl.baseZ + Math.cos(t * pl.spd + pl.idx) * pl.ampZ;
          pl.mesh.position.x = nx;
          pl.mesh.position.z = nz;
          pl.minX = nx - pl.w / 2;
          pl.maxX = nx + pl.w / 2;
          pl.minZ = nz - pl.d / 2;
          pl.maxZ = nz + pl.d / 2;

          if (host.isGrounded() &&
              pPos.x >= pl.minX && pPos.x <= pl.maxX &&
              pPos.z >= pl.minZ && pPos.z <= pl.maxZ &&
              Math.abs(pPos.y - pl.topY) < 0.25) {
            pPos.x += (nx - pl.prevX);
            pPos.z += (nz - pl.prevZ);
          }
        }

        if (pPos.x >= pl.minX && pPos.x <= pl.maxX &&
            pPos.z >= pl.minZ && pPos.z <= pl.maxZ &&
            Math.abs(pPos.y - pl.topY) < 0.32) {
          if (pl.type === 'spring' && host.getVelY() <= 0.5) {
            host.setVelY(14.2);
            host.heroRig.playAnim('jump', 0.7);
            host.spawnBurst(pl.mesh.position.x, pl.topY + 0.2, pl.mesh.position.z, 0x38BDF8, 14);
            playSfx('jump');
            host.showToast('🚀 스프링 슈퍼 점프!');
          } else if (pl.type === 'checkpoint' && pl.idx > checkpoint.idx) {
            checkpoint = { x: pl.baseX, y: pl.topY + 0.1, z: pl.baseZ, idx: pl.idx };
            host.addScore(30);
            host.spawnBurst(pl.baseX, pl.topY + 0.5, pl.baseZ, 0x4ADE80, 16);
            playSfx('coin');
            host.showToast('🚩 체크포인트 도착! (+30점)');
          }
        }
      }

      for (const st of stars) {
        if (st.collected) continue;
        st.mesh.position.x = st.pl.mesh.position.x;
        st.mesh.position.z = st.pl.mesh.position.z;
        st.mesh.rotation.y = t * 3.0;
        st.mesh.position.y = st.pl.topY + 0.95 + Math.sin(t * 4 + st.pl.idx) * 0.16;
        if (Math.hypot(st.mesh.position.x - pPos.x, st.mesh.position.z - pPos.z) < 1.25 &&
            Math.abs(st.mesh.position.y - (pPos.y + 0.6)) < 1.3) {
          st.collected = true;
          st.mesh.visible = false;
          host.addScore(20);
          host.spawnBurst(st.mesh.position.x, st.mesh.position.y, st.mesh.position.z, 0xFACC15, 14);
          playSfx('coin');
        }
      }

      if (pPos.y < checkpoint.y - 4.2) {
        pPos.set(checkpoint.x, checkpoint.y + 0.4, checkpoint.z);
        host.setVelY(0);
        playSfx('pop');
        host.showToast('☁️ 체크포인트에서 다시 점프!');
      }

      if (trophyMesh && !finished) {
        trophyMesh.rotation.y = t * 2.2;
        const summit = platforms[platforms.length - 1];
        const dSum = Math.hypot(summit.baseX - pPos.x, summit.baseZ - pPos.z);
        if (dSum < 1.8 && Math.abs(pPos.y - summit.topY) < 1.5) {
          finished = true;
          const timeBonus = Math.round(timeLeft * 4);
          host.addScore(150 + timeBonus);
          host.spawnBurst(summit.baseX, summit.topY + 1.5, summit.baseZ, 0xFACC15, 36);
          playSfx('win');
          host.showToast('🏆 하늘섬 정상 정복! (+' + (150 + timeBonus) + '점)');
          host.finishNow();
        }
      }

      let nextTarget = platforms[platforms.length - 1];
      for (const pl of platforms) {
        if (pl.topY > pPos.y + 0.35) { nextTarget = pl; break; }
      }
      host.pointArrowTo(nextTarget.mesh.position.x, nextTarget.mesh.position.z);
      host.setGuide('☁️ 이동하면서 점프! 노란 화살표 방향 발판으로 올라가자!', '⬆️', '점프!', false);
    }
  };
}
