/* =========================================================
 * js/town/police-3d.js · 경찰 수색 전용 3D 소품 & 범인 액터 빌더
 * - 3D 파란 경찰 모자 (영웅 머리 부착 / 실패 시 바닥 낙하 연출)
 * - 3D 범인 몬스터 액터 (monster-catalog.js 재활용 + 빼꼼 말풍선 + 터치 히트존)
 * - 3D 거대 그물 (체포 성공) · 3D 도주 연기 구름 (도주 실패)
 * ========================================================= */
import * as THREE from '../../vendor/three.module.js';
import { toonMat, disposeObject3D } from '../world/three-utils.js?v=20261207l';
import { MONSTER_PARTS, getMonsterMatOpts } from '../world/monster-catalog.js?v=20261230a';

export function buildPoliceHatMesh() {
  const g = new THREE.Group();
  g.name = 'TownPoliceHeroHat';
  g.position.set(0, 0.90, 0.03);

  // 남색 챙 (앞쪽 +Z)
  const visor = new THREE.Mesh(
    new THREE.CylinderGeometry(0.46, 0.50, 0.07, 18, 1, false, -Math.PI * 0.42, Math.PI * 0.84),
    toonMat(0x0F172A, { rough: 0.35 })
  );
  visor.position.set(0, 0.02, 0.16);
  visor.rotation.x = 0.14;
  g.add(visor);

  // 모자 띠 (짙은 남색 + 황금 라인)
  const band = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.45, 0.18, 18), toonMat(0x1E3A8A));
  band.position.y = 0.10;
  const goldTrim = new THREE.Mesh(
    new THREE.TorusGeometry(0.445, 0.024, 6, 20),
    toonMat(0xFACC15, { emissive: 0xF59E0B, emissiveIntensity: 0.32 })
  );
  goldTrim.rotation.x = Math.PI / 2;
  goldTrim.position.y = 0.05;
  g.add(band, goldTrim);

  // 위쪽 파란 경찰 모자 크라운 (살짝 넓어지는 팔각 실루엣)
  const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.54, 0.43, 0.24, 10), toonMat(0x2563EB));
  crown.position.y = 0.28;
  crown.castShadow = true;
  const topCap = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.54, 0.07, 10), toonMat(0x3B82F6));
  topCap.position.y = 0.42;
  g.add(crown, topCap);

  // 정면 황금 경찰 배지
  const badge = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.11, 0),
    toonMat(0xFACC15, { emissive: 0xF59E0B, emissiveIntensity: 0.5 })
  );
  badge.scale.set(1.0, 1.15, 0.45);
  badge.position.set(0, 0.24, 0.48);
  g.add(badge);

  return g;
}

function buildMonsterPartsInto(parent, monsterId) {
  const parts = MONSTER_PARTS[monsterId] || MONSTER_PARTS.slime;
  const matCache = new Map();
  const getMat = (c, o) => {
    const k = c + '|' + (o || '');
    if (!matCache.has(k)) {
      matCache.set(k, toonMat(c, getMonsterMatOpts(o, false)));
    }
    return matCache.get(k);
  };
  for (const [rawG, s, p, c, o, r, sc] of parts) {
    const mir = rawG !== rawG.toLowerCase();
    const g = rawG.toLowerCase();
    const geo = g === 's' ? new THREE.SphereGeometry(s[0], 10, 8)
      : g === 'c' ? new THREE.ConeGeometry(s[0], s[1], s[2] || 6)
      : g === 'y' ? new THREE.CylinderGeometry(s[0], s[1], s[2], s[3] || 8)
      : g === 'o' ? new THREE.OctahedronGeometry(s[0], 0)
      : new THREE.BoxGeometry(s[0], s[1], s[2]);
    const mat = getMat(c, o);
    for (const sg of (mir ? [1, -1] : [1])) {
      const m = new THREE.Mesh(geo, mat);
      m.position.set(p[0] * sg, p[1], p[2]);
      if (r) m.rotation.set(r[0], r[1] * sg, r[2] * sg);
      if (sc) m.scale.set(sc[0], sc[1], sc[2]);
      if (o !== 'n') m.castShadow = true;
      parent.add(m);
    }
  }
}

function createDynamicBubbleSprite() {
  const cvs = document.createElement('canvas');
  cvs.width = 384;
  cvs.height = 128;
  const ctx = cvs.getContext('2d');
  const tex = new THREE.CanvasTexture(cvs);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(2.55, 0.85, 1);
  sprite.renderOrder = 16;

  function draw(text, style = 'peek') {
    ctx.clearRect(0, 0, 384, 128);
    ctx.beginPath();
    ctx.roundRect(14, 12, 356, 86, 32);
    ctx.fillStyle = style === 'surrender'
      ? 'rgba(254, 240, 138, 0.96)'
      : (style === 'taunt' ? 'rgba(254, 202, 202, 0.96)' : 'rgba(255, 255, 255, 0.96)');
    ctx.fill();
    ctx.lineWidth = 7;
    ctx.strokeStyle = style === 'surrender'
      ? '#EA580C'
      : (style === 'taunt' ? '#DC2626' : '#2563EB');
    ctx.stroke();

    // 말풍선 아래 꼬리
    ctx.beginPath();
    ctx.moveTo(174, 96);
    ctx.lineTo(192, 118);
    ctx.lineTo(210, 96);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#0F172A';
    ctx.font = '900 40px "Jua", "Noto Sans KR", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 192, 56);
    tex.needsUpdate = true;
  }

  draw('👀 히히!', 'peek');
  return { sprite, draw };
}

export function buildSuspectActor(monsterId) {
  const root = new THREE.Group();
  root.name = 'PoliceSuspectActor';

  const body = new THREE.Group();
  buildMonsterPartsInto(body, monsterId);

  // 몬스터 크기를 아담하게 정규화 (높이 ~1.4m 내외)
  const box = new THREE.Box3().setFromObject(body);
  const size = new THREE.Vector3();
  box.getSize(size);
  const maxDim = Math.max(0.8, size.y, size.x, size.z);
  const scale = Math.min(1.18, Math.max(0.68, 1.38 / maxDim));
  body.scale.setScalar(scale);
  if (Number.isFinite(box.min.y)) {
    body.position.y = -box.min.y * scale;
  }
  root.add(body);

  // 바닥 수배 링 & 그림자
  const ringMat = toonMat(0x3B82F6, { emissive: 0x2563EB, emissiveIntensity: 0.85 });
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.92, 0.08, 8, 24), ringMat);
  ring.rotation.x = Math.PI / 2;
  ring.position.y = 0.06;
  const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(0.75, 18),
    new THREE.MeshBasicMaterial({ color: 0x0F172A, transparent: true, opacity: 0.28 })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.025;
  root.add(ring, shadow);

  // 빼꼼/도발/항복 말풍선
  const bubble = createDynamicBubbleSprite();
  const bubbleBaseY = Math.max(1.85, size.y * scale + 0.72);
  bubble.sprite.position.set(0, bubbleBaseY, 0);
  root.add(bubble.sprite);

  // 미취학 아동 터치 편의용 넉넉한 히트 실린더
  const hitMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(1.15, 1.15, 2.35, 10),
    new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
  );
  hitMesh.position.y = 1.18;
  hitMesh.userData.policeSuspectHit = true;
  root.add(hitMesh);

  root.traverse((o) => {
    o.userData.policeSuspectHit = true;
  });

  return {
    group: root,
    body,
    ring,
    ringMat,
    bubbleSprite: bubble.sprite,
    bubbleBaseY,
    baseBodyY: body.position.y,
    setBubble(text, style) {
      bubble.draw(text, style);
    },
    dispose() {
      disposeObject3D(root);
    }
  };
}

export function buildCaptureNetMesh() {
  const g = new THREE.Group();
  g.name = 'PoliceCaptureNet';

  const netWire = new THREE.Mesh(
    new THREE.SphereGeometry(1.05, 12, 10),
    new THREE.MeshBasicMaterial({
      color: 0xFACC15,
      wireframe: true,
      transparent: true,
      opacity: 0.92
    })
  );
  const netGlow = new THREE.Mesh(
    new THREE.SphereGeometry(1.0, 14, 12),
    new THREE.MeshBasicMaterial({
      color: 0x38BDF8,
      transparent: true,
      opacity: 0.24,
      depthWrite: false
    })
  );
  const rim = new THREE.Mesh(
    new THREE.TorusGeometry(1.05, 0.06, 8, 22),
    toonMat(0xF59E0B, { emissive: 0xFACC15, emissiveIntensity: 0.55 })
  );
  rim.rotation.x = Math.PI / 2;
  g.add(netWire, netGlow, rim);
  return g;
}

export function buildSmokePuffGroup() {
  const g = new THREE.Group();
  g.name = 'PoliceFleeSmoke';
  const puffs = [];
  const mat = new THREE.MeshStandardMaterial({
    color: 0xF1F5F9,
    roughness: 0.85,
    transparent: true,
    opacity: 0.9
  });
  for (let i = 0; i < 6; i++) {
    const ang = (i / 6) * Math.PI * 2;
    const m = new THREE.Mesh(new THREE.DodecahedronGeometry(0.36 + (i % 2) * 0.1, 1), mat);
    m.position.set(Math.cos(ang) * 0.32, 0.45 + (i % 3) * 0.18, Math.sin(ang) * 0.32);
    g.add(m);
    puffs.push({ mesh: m, ang, speed: 1.2 + (i % 3) * 0.35 });
  }
  return { group: g, puffs, mat };
}

export function disposePoliceObject(obj) {
  if (!obj) return;
  if (obj.parent) obj.parent.remove(obj);
  disposeObject3D(obj);
}
