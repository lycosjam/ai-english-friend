/**
 * merge-rpg/js/scene3d/merge-3d-actors.js (v3.0)
 * 15칸 보드 3D 그리스 영웅(CuteChibiHeroRig 안전 래퍼 + 단계 스케일 + 대표 장비 + 발밑 숫자 배지 + 등급 링)
 * + 복셀 몬스터 12종 + 전투용 HP/스킬 게이지
 */
import { SKILLS, getTierBadgeText, getTierInfo } from '../data/merge-config.js?v=20261211d';
import { getHeroMeta } from '../data/merge-heroes.js?v=20261211d';

const golemParts = (b, h, sh, a, l, co, ey, op) => [
  ['b', [1.2, 1.1, .84], [0, 1.07, 0], b], ['b', [.66, .54, .6], [0, 1.8, .04], h],
  ['B', [.48, .32, .52], [.76, 1.49, 0], sh], ['B', [.39, .93, .43], [.83, .88, .12], a],
  ['B', [.41, .56, .47], [.34, .28, 0], l], ['o', [.23], [0, 1.09, .43], co, op], ['B', [.16, .1, .08], [.16, 1.82, .33], ey, op]
];
const E = 0x0F172A;
const MONSTER_PARTS = {
  slime: [['s',[.56],[0,.44,0],0x22C55E,'s',0,[1.1,.82,1.05]],['b',[.68,.24,.68],[0,.14,0],0x16A34A],['B',[.14,.16,.08],[.18,.48,.5],E,'n'],['B',[.06,.06,.04],[.21,.52,.54],0xFFFFFF,'n'],['b',[.08,.22,.08],[0,.94,0],0x15803D],['b',[.28,.08,.16],[.14,1.04,0],0x4ADE80,0,[0,0,.35]]],
  goblin: [['y',[.46,.5,1.02,8],[0,.68,0],0x78350F],['y',[.5,.52,.2,8],[0,1.24,0],0x22C55E],['C',[.12,.3,5],[.24,1.44,.05],0xF59E0B,0,[0,0,-.25]],['B',[.16,.12,.08],[.17,.84,.44],0xFEF08A,'y'],['B',[.22,.46,.22],[.56,.66,.08],0x92400E,0,[.3,0,-.25]],['B',[.24,.22,.28],[.22,.12,.04],0x451A03]],
  golem: golemParts(0x64748B,0x475569,0x22C55E,0x78716C,0x57534E,0x38BDF8,0x7DD3FC,'c'),
  giant: golemParts(0xD97706,0xB45309,0xFACC15,0xCA8A04,0x92400E,0xFEF08A,0xFEF08A,'y'),
  yeti: [...golemParts(0xF8FAFC,0xE0F2FE,0xBAE6FD,0xE2E8F0,0xCBD5E1,0x38BDF8,0xFEF08A,'y'),['b',[.54,.32,.12],[0,1.78,.36],0x38BDF8],['C',[.14,.36,5],[.36,2.2,.06],0x94A3B8,0,[0,0,-.45]]],
  bat: [['s',[.42],[0,.42,0],0x581C87],['C',[.13,.28,4],[.2,.84,0],0x3B0764,0,[0,0,-.25]],['B',[.62,.28,.08],[.56,.5,-.05],0x7E22CE,0,[0,-.25,-.28]],['B',[.13,.13,.08],[.14,.46,.38],0xFACC15,'y']],
  wolf: [['b',[.64,.54,1.08],[0,.62,-.04],0x93C5FD],['b',[.54,.48,.52],[0,.94,.54],0xE0F2FE],['b',[.28,.22,.3],[0,.84,.88],0xBAE6FD],['C',[.11,.26,4],[.18,1.28,.48],0x3B82F6],['c',[.14,.36,5],[0,1.02,-.08],0x38BDF8,'c'],['b',[.2,.2,.46],[0,.82,-.7],0xDBEAFE,0,[.45,0,0]],['B',[.18,.42,.18],[.22,.21,.34],0x60A5FA],['B',[.18,.42,.18],[.22,.21,-.38],0x60A5FA],['B',[.12,.1,.06],[.14,.98,.8],0x0EA5E9,'c']],
  scorp: [['b',[.64,.34,.78],[0,.3,0],0xEA580C],['B',[.22,.18,.46],[.38,.32,.44],0xF97316,0,[0,.3,0]],['b',[.2,.44,.2],[0,.54,-.44],0xC2410C,0,[.35,0,0]],['b',[.18,.36,.18],[0,.86,-.3],0xEA580C,0,[-.55,0,0]],['c',[.11,.26,5],[0,.96,-.08],0xFACC15,'y',[1.1,0,0]],['B',[.11,.11,.06],[.16,.38,.4],E,'n']],
  lizard: [['b',[.64,.44,1.06],[0,.46,0],0x65A30D],['b',[.52,.38,.56],[0,.68,.62],0x84CC16],['y',[.56,.56,.08,8],[0,.68,.36],0xF59E0B,0,[Math.PI/2,0,0]],['b',[.22,.2,.74],[0,.38,-.82],0x4D7C0F,0,[.18,0,0]],['B',[.2,.28,.22],[.36,.14,.3],0x4D7C0F],['B',[.2,.28,.22],[.36,.14,-.3],0x4D7C0F],['B',[.13,.13,.08],[.18,.74,.88],0xFACC15,'y']],
  scarab: [['s',[.48],[0,.42,0],0xFACC15,'m',0,[1.05,.72,1.25]],['b',[.24,.14,.72],[0,.66,-.02],0x06B6D4,'t'],['c',[.1,.3,4],[0,.56,.58],0xF59E0B,0,[.7,0,0]],['B',[.14,.16,.14],[.42,.16,.22],0x78350F],['B',[.14,.16,.14],[.42,.16,-.22],0x78350F],['B',[.1,.1,.06],[.16,.44,.56],E,'n']],
  mummy: [['b',[.64,.74,.46],[0,.8,0],0xFEF3C7],['b',[.56,.54,.52],[0,1.44,0],0xFDE68A],['b',[.58,.14,.54],[0,1.62,0],0xF59E0B],['b',[.44,.16,.08],[0,1.42,.24],0x1E293B,'n'],['B',[.12,.1,.06],[.12,1.42,.28],0x34D399,'g'],['B',[.2,.2,.66],[.42,.96,.34],0xFEF3C7],['B',[.24,.44,.26],[.18,.22,0],0xE7E5E4]],
  sphinx: [['b',[1.06,.84,1.38],[0,.66,-.06],0xEAB308,'m'],['b',[.68,.66,.66],[0,1.44,.56],0xFACC15,'m'],['b',[1.14,.72,.42],[0,1.48,.4],0x1D4ED8],['b',[1.18,.16,.46],[0,1.66,.42],0xFDE047],['b',[1.18,.14,.46],[0,1.32,.42],0xFDE047],['B',[.28,.26,.72],[.36,.16,.78],0xCA8A04],['B',[.34,.48,.46],[.38,.24,-.52],0xCA8A04],['B',[.15,.11,.08],[.16,1.48,.9],0x38BDF8,'c']]
};

const MOPT = {
  y: { emissive: 0xFACC15, emissiveIntensity: 0.75 },
  c: { emissive: 0x38BDF8, emissiveIntensity: 0.80 },
  g: { emissive: 0x22C55E, emissiveIntensity: 0.75 },
  t: { emissive: 0x0891B2, emissiveIntensity: 0.45 }
};

const _badgeTextureCache = new Map();

function getHeroNameplateTexture(THREE, badgeText, heroName, tierColor, branch) {
  const key = `${badgeText}|${heroName}|${tierColor}|${branch}`;
  if (_badgeTextureCache.has(key)) return _badgeTextureCache.get(key);

  const cvs = document.createElement('canvas');
  cvs.width = 256;
  cvs.height = 68;
  const ctx = cvs.getContext('2d');
  ctx.clearRect(0, 0, cvs.width, cvs.height);

  const r = 28;
  const x = 6, y = 6, w = cvs.width - 12, h = cvs.height - 12;
  ctx.beginPath();
  if (ctx.roundRect) {
    ctx.roundRect(x, y, w, h, r);
  } else {
    ctx.rect(x, y, w, h);
  }
  ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
  ctx.fill();
  ctx.lineWidth = 4.5;
  ctx.strokeStyle = branch === 'ranged' ? '#38bdf8' : '#fb923c';
  ctx.stroke();

  // 왼쪽 단계 배지 원
  ctx.beginPath();
  ctx.arc(38, 34, 22, 0, Math.PI * 2);
  ctx.fillStyle = tierColor || '#64748b';
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#ffffff';
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.font = badgeText.length >= 3 ? '900 22px "Jua","Noto Sans KR",sans-serif' : '900 28px "Jua","Noto Sans KR",sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(badgeText, 38, 36);

  // 오른쪽 영웅 이름
  const shortName = heroName.replace('꼬마 ', '');
  const fontSize = shortName.length >= 6 ? 23 : (shortName.length >= 5 ? 26 : 30);
  ctx.font = `900 ${fontSize}px "Jua","Noto Sans KR",sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffffff';
  ctx.fillText(shortName, 152, 36);

  const tex = new THREE.CanvasTexture(cvs);
  if (THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  _badgeTextureCache.set(key, tex);
  return tex;
}

function createHudSprite(THREE, isAlly, isBoss, hasSkill) {
  const cvs = document.createElement('canvas');
  cvs.width = 160;
  cvs.height = hasSkill ? 42 : 28;
  const ctx = cvs.getContext('2d');
  const tex = new THREE.CanvasTexture(cvs);
  if (THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
  const sprite = new THREE.Sprite(mat);
  const wScale = isBoss ? 1.55 : 0.92;
  const hScale = wScale * (cvs.height / cvs.width);
  sprite.scale.set(wScale, hScale, 1);
  sprite.renderOrder = 22;
  sprite.userData._hud = { cvs, ctx, tex, isAlly, isBoss, hasSkill, lastKey: '' };
  return sprite;
}

export function updateHudSprite(sprite, hp, maxHp, skillId = null, hitCount = 0) {
  const d = sprite && sprite.userData && sprite.userData._hud;
  if (!d) return;
  const ratio = maxHp > 0 ? Math.max(0, Math.min(1, hp / maxHp)) : 0;
  const pct = Math.round(ratio * 40);
  const key = `${pct}|${hitCount || 0}`;
  if (d.lastKey === key) return;
  d.lastKey = key;

  const { cvs, ctx, tex, isAlly, isBoss, hasSkill } = d;
  const w = cvs.width;
  ctx.clearRect(0, 0, w, cvs.height);

  // HP 바
  const bx = 6, by = 4, bw = w - 12, bh = 18;
  ctx.fillStyle = 'rgba(15,23,42,0.85)';
  ctx.fillRect(bx - 2, by - 2, bw + 4, bh + 4);
  ctx.fillStyle = isAlly
    ? (ratio > 0.35 ? '#22c55e' : '#f59e0b')
    : (isBoss ? '#f97316' : '#ef4444');
  ctx.fillRect(bx, by, Math.round(bw * ratio), bh);

  // 스킬 4칸 게이지
  if (isAlly && hasSkill && skillId && SKILLS[skillId]) {
    const skCol = SKILLS[skillId].color;
    const stepW = Math.floor((bw - 12) / 4);
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = i < (hitCount || 0) ? skCol : 'rgba(255,255,255,0.28)';
      ctx.fillRect(bx + i * (stepW + 4), 28, stepW, 9);
    }
  }
  tex.needsUpdate = true;
}

function buildFallbackHeroGroup(THREE, meta) {
  const grp = new THREE.Group();
  const c1 = parseInt((meta.colors[0] || '#3b82f6').slice(1), 16);
  const c3 = parseInt((meta.colors[2] || '#1e3a8a').slice(1), 16);
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.70, 0.46), new THREE.MeshToonMaterial({ color: c1 }));
  body.position.y = 0.54;
  body.castShadow = true;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.36, 12, 10), new THREE.MeshToonMaterial({ color: 0xFDE68A }));
  head.position.y = 1.22;
  head.castShadow = true;
  const cap = new THREE.Mesh(new THREE.SphereGeometry(0.38, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshToonMaterial({ color: c3 }));
  cap.position.y = 1.25;
  grp.add(body, head, cap);
  return { root: grp, playAnim() {}, update() {}, dispose() {} };
}

export function buildHeroActor3D(THREE, CuteChibiHeroRig, unit, slotIdx) {
  const meta = getHeroMeta(unit.heroId);
  const tierInfo = getTierInfo(unit.tier);
  const root = new THREE.Group();
  let rig = null;

  if (CuteChibiHeroRig) {
    let prevRaw = null;
    try { prevRaw = window.localStorage.getItem('olympus_3d_unequip_v1'); } catch (_) {}
    try {
      const eq = {
        heroId: meta.id,
        helmetId: meta.visualEquips?.helmetId || null,
        outfitId: meta.visualEquips?.outfitId || null,
        weaponId: meta.visualEquips?.weaponId || null
      };
      const runtimeUnequip = {
        helmet: !eq.helmetId,
        outfit: !eq.outfitId,
        weapon: !eq.weaponId
      };
      try { window.localStorage.setItem('olympus_3d_unequip_v1', JSON.stringify(runtimeUnequip)); } catch (_) {}
      rig = new CuteChibiHeroRig(eq);
      if (typeof rig.dispose === 'function') rig.dispose(); // 전역 activeRigs 분리
    } catch (_) {
      rig = null;
    } finally {
      try {
        if (prevRaw !== null) window.localStorage.setItem('olympus_3d_unequip_v1', prevRaw);
        else window.localStorage.removeItem('olympus_3d_unequip_v1');
      } catch (_) {}
    }
  }

  if (!rig) rig = buildFallbackHeroGroup(THREE, meta);
  const s = 0.84 * (tierInfo.scale3d || 0.85);
  rig.root.scale.setScalar(s);
  rig.root.rotation.y = unit.branch === 'ranged' ? -0.24 : 0.24; // 대기 중 얼굴·무기가 잘 보이는 사선 정면
  root.add(rig.root);

  // 근거리(주황) / 원거리(하늘) 계열 구분 바닥 링
  const branchHex = unit.branch === 'ranged' ? 0x0EA5E9 : 0xF97316;
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(0.36, 0.49, 24),
    new THREE.MeshBasicMaterial({
      color: branchHex,
      transparent: true,
      opacity: 0.90,
      side: THREE.DoubleSide
    })
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.04;
  root.add(ring);

  // 고단계(7~9단계/초월) 추가 황금 오라 링
  let aura = null;
  if (unit.tier >= 7 || (unit.transcend || 0) > 0) {
    aura = new THREE.Mesh(
      new THREE.TorusGeometry(0.51, 0.035, 6, 20),
      new THREE.MeshBasicMaterial({ color: (unit.transcend || 0) > 0 ? 0xFACC15 : tierInfo.hex })
    );
    aura.rotation.x = Math.PI / 2;
    aura.position.y = 0.075;
    root.add(aura);
  }

  // 발밑 단계 + 이름 배지 ('1 아폴론', '2 테세우스', '9+1 제우스')
  const badgeText = getTierBadgeText(unit.tier, unit.transcend || 0);
  const badgeTex = getHeroNameplateTexture(THREE, badgeText, meta.name, tierInfo.color, unit.branch);
  const badgeMat = new THREE.SpriteMaterial({ map: badgeTex, transparent: true, depthTest: false });
  badgeMat.userData = { sharedTexture: true };
  const badge = new THREE.Sprite(badgeMat);
  badge.scale.set(1.04, 0.276, 1);
  badge.position.set(0, 0.20, 0.50);
  badge.renderOrder = 25;
  root.add(badge);

  // 그림자
  const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(0.42, 16),
    new THREE.MeshBasicMaterial({ color: 0x0F172A, transparent: true, opacity: 0.25 })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.02;
  root.add(shadow);

  // 전투용 HP/스킬 바 (대기 중 숨김)
  const hud = createHudSprite(THREE, true, false, Boolean(meta.skill));
  hud.position.set(0, 1.32 + tierInfo.scale3d * 0.82, 0);
  hud.visible = false;
  updateHudSprite(hud, 1, 1, meta.skill, 0);
  root.add(hud);

  const flashMats = [];
  rig.root.traverse((o) => {
    if (o.isMesh && o.material && o.material.emissive) {
      flashMats.push({ mat: o.material, baseE: o.material.emissive.getHex(), baseI: o.material.emissiveIntensity || 0 });
    }
  });

  // 드래그 선택용 히트 실린더
  const hitMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.54, 0.54, 1.85, 10),
    new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
  );
  hitMesh.position.y = 0.92;
  hitMesh.userData.allySlotIdx = slotIdx;
  root.add(hitMesh);

  return {
    uid: unit.uid,
    side: 'ally',
    slotIdx,
    unit,
    meta,
    root,
    rig,
    ring,
    aura,
    badge,
    hud,
    hitMesh,
    flashMats
  };
}

export function buildMonsterActor3D(THREE, enemy) {
  const root = new THREE.Group();
  const bodyGrp = new THREE.Group();
  const parts = MONSTER_PARTS[enemy.monsterId] || MONSTER_PARTS.slime;
  const flashMats = [];
  const matCache = new Map();

  const getMat = (c, o) => {
    const k = `${c}|${o || ''}`;
    if (!matCache.has(k)) {
      const m = new THREE.MeshToonMaterial(Object.assign({ color: c }, MOPT[o] || {}));
      matCache.set(k, m);
      flashMats.push({ mat: m, baseE: m.emissive.getHex(), baseI: m.emissiveIntensity || 0 });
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
      bodyGrp.add(m);
    }
  }

  const sc = enemy.isBoss ? 1.08 : 0.60;
  bodyGrp.scale.setScalar(sc);
  bodyGrp.rotation.y = 0; // 아래쪽(+Z) 아군 주시
  root.add(bodyGrp);

  const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(enemy.isBoss ? 0.72 : 0.36, 18),
    new THREE.MeshBasicMaterial({ color: 0x0F172A, transparent: true, opacity: 0.28 })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.02;
  root.add(shadow);

  const slowRing = new THREE.Mesh(
    new THREE.RingGeometry(enemy.isBoss ? 0.70 : 0.38, enemy.isBoss ? 0.86 : 0.50, 20),
    new THREE.MeshBasicMaterial({ color: 0x38BDF8, transparent: true, opacity: 0.85, side: THREE.DoubleSide })
  );
  slowRing.rotation.x = -Math.PI / 2;
  slowRing.position.y = 0.06;
  slowRing.visible = false;
  root.add(slowRing);

  const hud = createHudSprite(THREE, false, enemy.isBoss, false);
  hud.position.set(0, enemy.isBoss ? 2.45 : 1.38, 0);
  hud.visible = false;
  updateHudSprite(hud, enemy.hp, enemy.maxHp);
  root.add(hud);

  root.position.set(enemy.x, 0, enemy.z);
  return {
    id: enemy.id,
    side: 'enemy',
    root,
    bodyGrp,
    slowRing,
    hud,
    flashMats,
    hopSeed: Math.random() * 6
  };
}

export function disposeObject3D(obj) {
  if (!obj) return;
  obj.traverse((ch) => {
    if (ch.geometry) {
      try { ch.geometry.dispose(); } catch (_) {}
    }
    if (ch.material) {
      const mats = Array.isArray(ch.material) ? ch.material : [ch.material];
      mats.forEach((m) => {
        if (!m) return;
        if (m.map && !(m.userData && m.userData.sharedTexture)) {
          try { m.map.dispose(); } catch (_) {}
        }
        try { m.dispose(); } catch (_) {}
      });
    }
  });
}
