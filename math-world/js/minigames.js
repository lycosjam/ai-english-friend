/* =========================================================
   js/minigames.js · 신전 게임장 스트레스 해소용 3D 미니게임 5종 엔진
   1) smash   : 대장간 파쇄장 (부수기 아레나 · 35초)
   2) parkour : 하늘섬 점프 파쿠르 (오르기 경주 · 50초)
   3) slime   : 슬라임 팡팡 목장 (무기 공격 방어전 · 35초)
   4) rain    : 보물 캐치! 낙하 소나기 (피하고 줍기 + 피버타임 · 35초)
   5) maze    : 미로 보물찾기 (랜덤 3D 미로 + 방향 화살표 · 60초)
   ========================================================= */
import * as THREE from '../../math-myth-2/vendor/three.module.js';

const WorldApp = (window.WorldApp = window.WorldApp || {});

export const ARCADE_CATALOG = [
  {
    id: 'smash',
    icon: '💥',
    name: '대장간 파쇄장',
    sub: '35초 동안 항아리·나무통·수정을 무기로 팡팡 부수자!',
    duration: 35,
    accent: '#F97316',
    actionIco: '⚔️',
    actionLabel: '무기 휘두르기!'
  },
  {
    id: 'parkour',
    icon: '☁️',
    name: '하늘섬 점프 파쿠르',
    sub: '스프링과 움직이는 발판을 점프해 정상 트로피까지!',
    duration: 50,
    accent: '#0EA5E9',
    actionIco: '⬆️',
    actionLabel: '점프!'
  },
  {
    id: 'slime',
    icon: '🟢',
    name: '슬라임 팡팡 목장',
    sub: '몰려오는 통통 슬라임을 멋진 무기로 날려 보내자!',
    duration: 35,
    accent: '#10B981',
    actionIco: '⚔️',
    actionLabel: '팡팡 공격!'
  },
  {
    id: 'rain',
    icon: '🌟',
    name: '보물 캐치! 낙하 소나기',
    sub: '떨어지는 코인·별사탕은 줍고, 빨간 돌덩이는 피하자!',
    duration: 35,
    accent: '#F59E0B',
    actionIco: '⚡',
    actionLabel: '대시 점프!'
  },
  {
    id: 'maze',
    icon: '🧭',
    name: '미로 보물찾기',
    sub: '노란 화살표를 따라 미로 속 황금 상자 3개를 찾아라!',
    duration: 60,
    accent: '#8B5CF6',
    actionIco: '🎁',
    actionLabel: '상자 열기!'
  }
];

WorldApp.arcadeCatalog = ARCADE_CATALOG;

function mMat(color, opts = {}) {
  return new THREE.MeshStandardMaterial({
    color,
    roughness: opts.rough ?? 0.56,
    metalness: opts.metal ?? 0.08,
    emissive: opts.emissive ?? 0x000000,
    emissiveIntensity: opts.emissiveIntensity ?? 0,
    flatShading: opts.flat !== false,
    transparent: !!opts.transparent,
    opacity: opts.opacity ?? 1,
    side: opts.doubleSide ? THREE.DoubleSide : THREE.FrontSide
  });
}

function playSfx(kind) {
  const mb = window.MathBank && window.MathBank.sound;
  const mr = window.MythRPG && window.MythRPG.audio;
  if (kind === 'hit') {
    if (mr) {
      const st = WorldApp.state && WorldApp.state.get ? WorldApp.state.get() : null;
      const wId = WorldApp.state && WorldApp.state.getEffectiveWeaponId
        ? WorldApp.state.getEffectiveWeaponId()
        : (st && st.equipped ? st.equipped.weaponId : null);
      const wObj = wId && window.MythRPG.data && window.MythRPG.data.getItem(wId);
      mr.playAttack((wObj && wObj.effect) || 'slash');
    } else if (mb) mb.playPop();
  } else if (kind === 'coin') {
    if (mb) mb.playCorrect();
  } else if (kind === 'pop') {
    if (mb) mb.playPop();
  } else if (kind === 'jump') {
    if (mr) mr.playJump();
    else if (mb) mb.playTap();
  } else if (kind === 'bad') {
    if (mr) mr.playGentleWrong();
    else if (mb) mb.playWrong();
  } else if (kind === 'win') {
    if (mb) { mb.playVictory(); mb.burstConfetti(32); }
  }
}

function getWeaponPower() {
  if (!WorldApp.state) return { tier: 1, range: 2.8, oneShot: false };
  if (typeof WorldApp.state.getWeaponMiningHits === 'function') {
    const hits = WorldApp.state.getWeaponMiningHits();
    if (hits <= 1) return { tier: 4, range: 4.1, oneShot: true };  // 전설
    if (hits <= 2) return { tier: 3, range: 3.6, oneShot: true };  // 영웅
    if (hits <= 4) return { tier: 2, range: 3.2, oneShot: false }; // 희귀
    return { tier: 1, range: 2.8, oneShot: false };                // 일반
  }
  const s = WorldApp.state.get ? WorldApp.state.get() : null;
  const wId = s && s.equipped ? s.equipped.weaponId : null;
  const item = wId && window.MythRPG && window.MythRPG.data ? window.MythRPG.data.getItem(wId) : null;
  const r = (item && item.rarity) || 'common';
  if (r === 'legendary') return { tier: 4, range: 4.1, oneShot: true };
  if (r === 'epic') return { tier: 3, range: 3.6, oneShot: true };
  if (r === 'rare') return { tier: 2, range: 3.2, oneShot: false };
  return { tier: 1, range: 2.8, oneShot: false };
}

/* ============================================================================
   1. 대장간 파쇄장 (smash)
   ============================================================================ */
function createSmashGame(host) {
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

    // 너무 겹치지 않게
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

  // 초기 오브젝트 배치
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

/* ============================================================================
   2. 하늘섬 점프 파쿠르 (parkour)
   ============================================================================ */
function createParkourGame(host) {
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
    { x: 0,    y: 0.0,  z: 10.0, w: 4.4, d: 4.4, type: 'checkpoint' },
    { x: 0,    y: 0.9,  z: 5.8,  w: 3.0, d: 3.0, type: 'normal' },
    { x: 3.6,  y: 1.8,  z: 3.2,  w: 2.9, d: 2.9, type: 'normal' },
    { x: 4.0,  y: 2.6,  z: -0.6, w: 2.8, d: 2.8, type: 'spring' },     // 높이 점프!
    { x: 1.0,  y: 4.8,  z: -4.2, w: 4.0, d: 4.0, type: 'checkpoint' }, // 체크포인트 1
    { x: -3.2, y: 5.5,  z: -4.0, w: 2.8, d: 2.8, type: 'moving', ampX: 1.4, spd: 1.5 },
    { x: -6.4, y: 6.4,  z: -0.5, w: 2.8, d: 2.8, type: 'normal' },
    { x: -5.5, y: 7.4,  z: 3.4,  w: 2.8, d: 2.8, type: 'moving', ampZ: 1.3, spd: 1.6 },
    { x: -1.8, y: 8.2,  z: 5.2,  w: 4.0, d: 4.0, type: 'checkpoint' }, // 체크포인트 2
    { x: 2.2,  y: 9.0,  z: 4.4,  w: 2.7, d: 2.7, type: 'spring' },     // 스프링 2!
    { x: 4.2,  y: 11.4, z: 0.8,  w: 2.8, d: 2.8, type: 'normal' },
    { x: 1.8,  y: 12.2, z: -2.6, w: 2.7, d: 2.7, type: 'moving', ampX: 1.5, spd: 1.8 },
    { x: -1.6, y: 13.0, z: -4.8, w: 2.8, d: 2.8, type: 'normal' },
    { x: 0.0,  y: 13.9, z: -8.6, w: 4.8, d: 4.8, type: 'summit' }      // 정상!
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
      // 코스 중간 수집 별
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
    noFloorClamp: true, // 발판 아래로 떨어질 수 있음!
    spawnPos: { x: 0, y: 0.05, z: 10.0 },
    platforms: platforms,
    onAction() { host.jump(); },
    onTap() { host.jump(); },
    update(dt, t, timeLeft) {
      const pPos = host.playerPivot.position;

      // 이동 발판 업데이트 & 플레이어 함께 이동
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

          // 플레이어가 이 발판 위에 서 있으면 같이 태워 이동
          if (host.isGrounded() &&
              pPos.x >= pl.minX && pPos.x <= pl.maxX &&
              pPos.z >= pl.minZ && pPos.z <= pl.maxZ &&
              Math.abs(pPos.y - pl.topY) < 0.25) {
            pPos.x += (nx - pl.prevX);
            pPos.z += (nz - pl.prevZ);
          }
        }

        // 발판 착지 이벤트 (스프링 / 체크포인트)
        if (pPos.x >= pl.minX && pPos.x <= pl.maxX &&
            pPos.z >= pl.minZ && pPos.z <= pl.maxZ &&
            Math.abs(pPos.y - pl.topY) < 0.32) {
          if (pl.type === 'spring' && host.getVelY() <= 0.5) {
            host.setVelY(14.2); // 슈퍼 스프링 점프!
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

      // 별 수집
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

      // 낙하 시 체크포인트로 즉시 부드럽게 복귀 (짜증 0%)
      if (pPos.y < checkpoint.y - 4.2) {
        pPos.set(checkpoint.x, checkpoint.y + 0.4, checkpoint.z);
        host.setVelY(0);
        playSfx('pop');
        host.showToast('☁️ 체크포인트에서 다시 점프!');
      }

      // 정상 트로피 터치 체크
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

      // 다음 발판 방향 화살표 표시
      let nextTarget = platforms[platforms.length - 1];
      for (const pl of platforms) {
        if (pl.topY > pPos.y + 0.35) { nextTarget = pl; break; }
      }
      host.pointArrowTo(nextTarget.mesh.position.x, nextTarget.mesh.position.z);
      host.setGuide('☁️ 이동하면서 점프! 노란 화살표 방향 발판으로 올라가자!', '⬆️', '점프!', false);
    }
  };
}

/* ============================================================================
   3. 슬라임 팡팡 목장 (slime)
   ============================================================================ */
function createSlimeGame(host) {
  const grp = new THREE.Group();
  const radius = 11.4;

  const floor = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius + 0.4, 0.7, 28), mMat(0x86EFAC));
  floor.position.y = -0.35;
  floor.receiveShadow = true;
  grp.add(floor);

  // 목장 울타리 기둥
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
          // 킹 슬라임 넉백!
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
    update(dt, t) {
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

          // 플레이어와 부딪히면 살짝 튕기기 (무적 1.2초, 게임오버 없음)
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

/* ============================================================================
   4. 보물 캐치! 낙하 소나기 (rain)
   ============================================================================ */
function createRainGame(host) {
  const grp = new THREE.Group();
  const radius = 10.4;

  const floor = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius + 0.5, 0.7, 30), mMat(0xFEF3C7));
  floor.position.y = -0.35;
  floor.receiveShadow = true;
  const rim = new THREE.Mesh(new THREE.TorusGeometry(radius, 0.25, 8, 32), mMat(0xF59E0B));
  rim.rotation.x = Math.PI / 2; rim.position.y = 0.04;
  grp.add(floor, rim);

  // 대리석 기둥 장식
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

        // 코인/별사탕 캐치 (공중 또는 바닥)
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

/* ============================================================================
   5. 미로 보물찾기 (maze)
   ============================================================================ */
function generateMazeGrid(size = 9) {
  // 1 = 벽, 0 = 길 (홀수 크기)
  const grid = Array.from({ length: size }, () => Array(size).fill(1));
  const dirs = [[0, -2], [2, 0], [0, 2], [-2, 0]];

  function carve(cx, cz) {
    grid[cz][cx] = 0;
    const shuffled = dirs.slice().sort(() => Math.random() - 0.5);
    for (const [dx, dz] of shuffled) {
      const nx = cx + dx, nz = cz + dz;
      if (nx > 0 && nx < size - 1 && nz > 0 && nz < size - 1 && grid[nz][nx] === 1) {
        grid[cz + dz / 2][cx + dx / 2] = 0;
        carve(nx, nz);
      }
    }
  }
  carve(1, 1);

  // 저학년 아이가 막다른 길에서 답답하지 않도록 순환 통로 5곳 추가 개방
  let opened = 0;
  for (let tries = 0; tries < 40 && opened < 5; tries++) {
    const rx = 1 + Math.floor(Math.random() * (size - 2));
    const rz = 1 + Math.floor(Math.random() * (size - 2));
    if (grid[rz][rx] === 1) {
      const horizOpen = grid[rz][rx - 1] === 0 && grid[rz][rx + 1] === 0;
      const vertOpen = grid[rz - 1][rx] === 0 && grid[rz + 1][rx] === 0;
      if (horizOpen || vertOpen) {
        grid[rz][rx] = 0;
        opened += 1;
      }
    }
  }
  return grid;
}

function createMazeGame(host) {
  const grp = new THREE.Group();
  const N = 9;
  const cell = 2.6;
  const half = (N * cell) / 2;
  const grid = generateMazeGrid(N);
  const wallBoxes = [];

  const floor = new THREE.Mesh(new THREE.BoxGeometry(N * cell + 2, 0.5, N * cell + 2), mMat(0xFEF3C7));
  floor.position.y = -0.25;
  floor.receiveShadow = true;
  grp.add(floor);

  const openCells = [];
  for (let r = 0; r < N; r++) {
    for (let c = 0; c < N; c++) {
      const wx = (c + 0.5) * cell - half;
      const wz = (r + 0.5) * cell - half;
      if (grid[r][c] === 1) {
        const isEdge = r === 0 || c === 0 || r === N - 1 || c === N - 1;
        const wall = new THREE.Mesh(
          new THREE.BoxGeometry(cell, 1.9, cell),
          mMat(isEdge ? 0x15803D : 0x22C55E)
        );
        wall.position.set(wx, 0.95, wz);
        wall.castShadow = true;
        grp.add(wall);
        wallBoxes.push({ minX: wx - cell / 2, maxX: wx + cell / 2, minZ: wz - cell / 2, maxZ: wz + cell / 2 });
      } else if (!(r === 1 && c === 1)) {
        openCells.push({ x: wx, z: wz, dist: Math.hypot(r - 1, c - 1) });
      }
    }
  }

  // 먼 위치 위주로 황금 보물상자 3개 배치
  openCells.sort((a, b) => b.dist - a.dist);
  const chestSpots = [];
  for (const cand of openCells) {
    if (chestSpots.every((s) => Math.hypot(s.x - cand.x, s.z - cand.z) > cell * 2.2)) {
      chestSpots.push(cand);
      if (chestSpots.length >= 3) break;
    }
  }

  const chests = chestSpots.map((pt) => {
    const cg = new THREE.Group();
    const base = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.72, 0.85), mMat(0xB45309));
    base.position.y = 0.36;
    const lid = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.32, 0.9), mMat(0xFACC15, { emissive: 0xF59E0B, emissiveIntensity: 0.45 }));
    lid.position.y = 0.86;
    const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), mMat(0x38BDF8, { emissive: 0x38BDF8, emissiveIntensity: 0.85 }));
    gem.position.y = 1.45;
    cg.add(base, lid, gem);
    cg.position.set(pt.x, 0, pt.z);
    grp.add(cg);
    return { x: pt.x, z: pt.z, mesh: cg, gem, opened: false };
  });

  // 남은 길에 반짝 코인 주머니 8개 배치
  const coins = [];
  const rest = openCells.filter((p) => !chestSpots.includes(p)).sort(() => Math.random() - 0.5).slice(0, 8);
  rest.forEach((pt) => {
    const cm = new THREE.Mesh(new THREE.OctahedronGeometry(0.36, 0), mMat(0xFACC15, { emissive: 0xF59E0B, emissiveIntensity: 0.7 }));
    cm.position.set(pt.x, 0.75, pt.z);
    grp.add(cm);
    coins.push({ x: pt.x, z: pt.z, mesh: cm, taken: false });
  });

  const startX = 1.5 * cell - half;
  const startZ = 1.5 * cell - half;
  let openedCount = 0;

  function tryOpenNearbyChest(timeLeft) {
    const px = host.playerPivot.position.x;
    const pz = host.playerPivot.position.z;
    for (const ch of chests) {
      if (ch.opened) continue;
      if (Math.hypot(ch.x - px, ch.z - pz) < 2.2) {
        ch.opened = true;
        ch.mesh.visible = false;
        openedCount += 1;
        host.addScore(60);
        host.spawnBurst(ch.x, 1.0, ch.z, 0xFACC15, 24);
        host.heroRig.playAnim('cheer', 0.65);
        playSfx('coin');
        host.showToast('🎁 보물 상자 발견! (' + openedCount + ' / 3)');

        if (openedCount >= chests.length) {
          const bonus = Math.round((timeLeft || 0) * 3);
          host.addScore(bonus);
          playSfx('win');
          host.showToast('🏆 미로 보물 3개 모두 찾았어! 시간 보너스 +' + bonus + '점!');
          host.finishNow();
        }
        return true;
      }
    }
    return false;
  }

  return {
    group: grp,
    skyColor: 0xBAE6FD,
    bounds: half - 0.5,
    isCircular: false,
    wallBoxes: wallBoxes,
    spawnPos: { x: startX, y: 0, z: startZ },
    platforms: [],
    onAction() { tryOpenNearbyChest(host.getTimeLeft()); },
    onTap() { tryOpenNearbyChest(host.getTimeLeft()); },
    update(dt, t, timeLeft) {
      const px = host.playerPivot.position.x;
      const pz = host.playerPivot.position.z;

      // 코인 자동 줍기
      for (const c of coins) {
        if (c.taken) continue;
        c.mesh.rotation.y = t * 3.2;
        if (Math.hypot(c.x - px, c.z - pz) < 1.15) {
          c.taken = true;
          c.mesh.visible = false;
          host.addScore(15);
          host.spawnBurst(c.x, 0.8, c.z, 0xFACC15, 10);
          playSfx('pop');
        }
      }

      // 가장 가까운 미개봉 상자 찾기 + 자동 근접 열기
      let nearest = null, bestD = Infinity;
      for (const ch of chests) {
        if (ch.opened) continue;
        ch.gem.rotation.y = t * 2.8;
        ch.gem.position.y = 1.45 + Math.sin(t * 4) * 0.14;
        const d = Math.hypot(ch.x - px, ch.z - pz);
        if (d < bestD) { bestD = d; nearest = ch; }
      }

      if (nearest) {
        host.pointArrowTo(nearest.x, nearest.z);
        if (bestD < 1.45) {
          tryOpenNearbyChest(timeLeft);
        } else {
          const nearTxt = bestD < 4.5 ? '🔥 아주 가까워! 보물 상자가 코앞이야!' : '🧭 노란 화살표를 따라 미로 속 황금 상자를 찾자! (' + openedCount + '/3)';
          host.setGuide(nearTxt, '🎁', '상자 열기!', bestD < 2.2);
        }
      }
    }
  };
}

/* ============================================================================
   통합 미니게임 매니저
   ============================================================================ */
export class ArcadeManager {
  constructor(engineHooks) {
    this.hooks = engineHooks; // { scene, playerPivot, heroRig, spawnBurst, resetPlayerPos, showGuideArrow, pointArrowTo, jump, isGrounded, getVelY, setVelY, onHudUpdate, onGuideUpdate, onToast, onFinish }
    this.active = null;
    this.gameMeta = null;
    this.score = 0;
    this.timeLeft = 0;
    this.ended = false;
  }

  isActive() {
    return !!this.active;
  }

  getActiveEnv() {
    if (!this.active) return null;
    return {
      bounds: this.active.bounds,
      isCircular: !!this.active.isCircular,
      noFloorClamp: !!this.active.noFloorClamp,
      platforms: this.active.platforms || [],
      wallBoxes: this.active.wallBoxes || []
    };
  }

  /* world3d 이동 루프에서 호출할 경계·미로 벽 슬라이딩 충돌 보정 유틸 */
  clampPlayerPosition(pos, playerRadius = 0.45) {
    if (!this.active || !pos) return;
    const lim = this.active.bounds || 12;
    if (this.active.isCircular) {
      const dist = Math.hypot(pos.x, pos.z);
      if (dist > lim) {
        pos.x = (pos.x / dist) * lim;
        pos.z = (pos.z / dist) * lim;
      }
    } else {
      pos.x = Math.max(-lim, Math.min(lim, pos.x));
      pos.z = Math.max(-lim, Math.min(lim, pos.z));
    }

    const walls = this.active.wallBoxes;
    if (walls && walls.length) {
      for (let i = 0; i < walls.length; i++) {
        const w = walls[i];
        const cx = Math.max(w.minX, Math.min(w.maxX, pos.x));
        const cz = Math.max(w.minZ, Math.min(w.maxZ, pos.z));
        const dx = pos.x - cx;
        const dz = pos.z - cz;
        const dSq = dx * dx + dz * dz;
        if (dSq < playerRadius * playerRadius) {
          const d = Math.sqrt(dSq);
          if (d > 0.0001) {
            const push = playerRadius - d;
            pos.x += (dx / d) * push;
            pos.z += (dz / d) * push;
          } else {
            // 중심이 박스 내부에 있을 때 가장 가까운 면으로 밀어냄
            const dl = Math.abs(pos.x - w.minX);
            const dr = Math.abs(w.maxX - pos.x);
            const dt = Math.abs(pos.z - w.minZ);
            const db = Math.abs(w.maxZ - pos.z);
            const m = Math.min(dl, dr, dt, db);
            if (m === dl) pos.x = w.minX - playerRadius;
            else if (m === dr) pos.x = w.maxX + playerRadius;
            else if (m === dt) pos.z = w.minZ - playerRadius;
            else pos.z = w.maxZ + playerRadius;
          }
        }
      }
    }
  }

  start(gameId) {
    this.stop();
    const meta = ARCADE_CATALOG.find((g) => g.id === gameId) || ARCADE_CATALOG[0];
    this.gameMeta = meta;
    this.score = 0;
    this.timeLeft = meta.duration;
    this.ended = false;

    const hostApi = {
      playerPivot: this.hooks.playerPivot,
      heroRig: this.hooks.heroRig,
      spawnBurst: (x, y, z, col, cnt) => this.hooks.spawnBurst(x, y, z, col, cnt),
      jump: () => this.hooks.jump(),
      isGrounded: () => this.hooks.isGrounded(),
      getVelY: () => this.hooks.getVelY(),
      setVelY: (v) => this.hooks.setVelY(v),
      pointArrowTo: (tx, tz) => this.hooks.pointArrowTo(tx, tz),
      getTimeLeft: () => this.timeLeft,
      addScore: (delta) => {
        this.score = Math.max(0, this.score + Math.round(delta));
        this._emitHud();
      },
      showToast: (msg) => { if (this.hooks.onToast) this.hooks.onToast(msg); },
      setGuide: (guide, ico, label, showBtn) => {
        if (this.hooks.onGuideUpdate) {
          this.hooks.onGuideUpdate({ guide, ico, label, visible: !!showBtn });
        }
      },
      finishNow: () => { this._complete(); }
    };

    if (meta.id === 'smash') this.active = createSmashGame(hostApi);
    else if (meta.id === 'parkour') this.active = createParkourGame(hostApi);
    else if (meta.id === 'slime') this.active = createSlimeGame(hostApi);
    else if (meta.id === 'rain') this.active = createRainGame(hostApi);
    else this.active = createMazeGame(hostApi);

    this.hooks.scene.add(this.active.group);
    this.hooks.scene.background = new THREE.Color(this.active.skyColor || 0x7DD3FC);
    const sp = this.active.spawnPos || { x: 0, y: 0, z: 0 };
    this.hooks.resetPlayerPos(sp.x, sp.y, sp.z);
    this.hooks.showGuideArrow(meta.id === 'parkour' || meta.id === 'maze');
    this._emitHud();
  }

  stop() {
    if (this.active && this.active.group) {
      this.hooks.scene.remove(this.active.group);
      const seenGeo = new Set();
      const seenMat = new Set();
      this.active.group.traverse((obj) => {
        if (obj.geometry && !seenGeo.has(obj.geometry)) {
          seenGeo.add(obj.geometry);
          try { obj.geometry.dispose(); } catch (_) {}
        }
        const mats = Array.isArray(obj.material) ? obj.material : (obj.material ? [obj.material] : []);
        for (const m of mats) {
          if (!m || seenMat.has(m)) continue;
          seenMat.add(m);
          if (m.map) { try { m.map.dispose(); } catch (_) {} }
          try { m.dispose(); } catch (_) {}
        }
      });
    }
    this.active = null;
    this.gameMeta = null;
    this.ended = false;
    this.hooks.showGuideArrow(false);
  }

  triggerAction() {
    if (this.active && !this.ended && this.active.onAction) {
      this.active.onAction();
    }
  }

  triggerTap() {
    if (this.active && !this.ended && this.active.onTap) {
      this.active.onTap();
    }
  }

  _emitHud() {
    if (this.hooks.onHudUpdate && this.gameMeta) {
      this.hooks.onHudUpdate({
        gameId: this.gameMeta.id,
        name: this.gameMeta.name,
        icon: this.gameMeta.icon,
        score: this.score,
        timeLeft: Math.ceil(Math.max(0, this.timeLeft))
      });
    }
  }

  _complete() {
    if (this.ended || !this.gameMeta) return;
    this.ended = true;
    // 보너스 캐쉬 계산 (스트레스 해소용 보너스: 15 ~ 35 캐쉬)
    const cashReward = Math.min(35, Math.max(15, 15 + Math.floor(this.score / 25)));
    const payload = {
      gameId: this.gameMeta.id,
      name: this.gameMeta.name,
      icon: this.gameMeta.icon,
      score: this.score,
      cashReward: cashReward
    };
    if (this.hooks.onFinish) this.hooks.onFinish(payload);
  }

  update(dt, elapsed) {
    if (!this.active || this.ended) return;
    const prevSec = Math.ceil(this.timeLeft);
    this.timeLeft -= dt;
    if (Math.ceil(this.timeLeft) !== prevSec) {
      this._emitHud();
    }
    if (this.timeLeft <= 0) {
      this.timeLeft = 0;
      this._emitHud();
      this._complete();
      return;
    }
    this.active.update(dt, elapsed, this.timeLeft);
  }
}
