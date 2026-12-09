/**
 * merge-rpg/js/scene3d/merge-3d-actors.js
 * 3D 영웅(CuteChibiHeroRig 안전 래퍼 + 등급 오라) · 복셀 몬스터 12종 · 3D HP/스킬 게이지
 */
import { GRADE_MAP, SKILLS } from '../data/merge-config.js?v=20261209r';

const golemParts = (b, h, sh, a, l, co, ey, op) => [
  ['b', [1.2, 1.1, .84], [0, 1.07, 0], b], ['b', [.66, .54, .6], [0, 1.8, .04], h],
  ['B', [.48, .32, .52], [.76, 1.49, 0], sh], ['B', [.39, .93, .43], [.83, .88, .12], a],
  ['B', [.41, .56, .47], [.34, .28, 0], l], ['o', [.23], [0, 1.09, .43], co, op], ['B', [.16, .1, .08], [.16, 1.82, .33], ey, op]
];
const E = 0x0F172A;
const MONSTER_PARTS = {
  slime:  [['s',[.56],[0,.44,0],0x22C55E,'s',0,[1.1,.82,1.05]],['b',[.68,.24,.68],[0,.14,0],0x16A34A],['B',[.14,.16,.08],[.18,.48,.5],E,'n'],['B',[.06,.06,.04],[.21,.52,.54],0xFFFFFF,'n'],['b',[.08,.22,.08],[0,.94,0],0x15803D],['b',[.28,.08,.16],[.14,1.04,0],0x4ADE80,0,[0,0,.35]]],
  goblin: [['y',[.46,.5,1.02,8],[0,.68,0],0x78350F],['y',[.5,.52,.2,8],[0,1.24,0],0x22C55E],['C',[.12,.3,5],[.24,1.44,.05],0xF59E0B,0,[0,0,-.25]],['B',[.16,.12,.08],[.17,.84,.44],0xFEF08A,'y'],['B',[.22,.46,.22],[.56,.66,.08],0x92400E,0,[.3,0,-.25]],['B',[.24,.22,.28],[.22,.12,.04],0x451A03]],
  golem:  golemParts(0x64748B,0x475569,0x22C55E,0x78716C,0x57534E,0x38BDF8,0x7DD3FC,'c'),
  giant:  golemParts(0xD97706,0xB45309,0xFACC15,0xCA8A04,0x92400E,0xFEF08A,0xFEF08A,'y'),
  yeti:   [...golemParts(0xF8FAFC,0xE0F2FE,0xBAE6FD,0xE2E8F0,0xCBD5E1,0x38BDF8,0xFEF08A,'y'),['b',[.54,.32,.12],[0,1.78,.36],0x38BDF8],['C',[.14,.36,5],[.36,2.2,.06],0x94A3B8,0,[0,0,-.45]]],
  bat:    [['s',[.42],[0,.42,0],0x581C87],['C',[.13,.28,4],[.2,.84,0],0x3B0764,0,[0,0,-.25]],['B',[.62,.28,.08],[.56,.5,-.05],0x7E22CE,0,[0,-.25,-.28]],['B',[.13,.13,.08],[.14,.46,.38],0xFACC15,'y']],
  wolf:   [['b',[.64,.54,1.08],[0,.62,-.04],0x93C5FD],['b',[.54,.48,.52],[0,.94,.54],0xE0F2FE],['b',[.28,.22,.3],[0,.84,.88],0xBAE6FD],['C',[.11,.26,4],[.18,1.28,.48],0x3B82F6],['c',[.14,.36,5],[0,1.02,-.08],0x38BDF8,'c'],['b',[.2,.2,.46],[0,.82,-.7],0xDBEAFE,0,[.45,0,0]],['B',[.18,.42,.18],[.22,.21,.34],0x60A5FA],['B',[.18,.42,.18],[.22,.21,-.38],0x60A5FA],['B',[.12,.1,.06],[.14,.98,.8],0x0EA5E9,'c']],
  scorp:  [['b',[.64,.34,.78],[0,.3,0],0xEA580C],['B',[.22,.18,.46],[.38,.32,.44],0xF97316,0,[0,.3,0]],['b',[.2,.44,.2],[0,.54,-.44],0xC2410C,0,[.35,0,0]],['b',[.18,.36,.18],[0,.86,-.3],0xEA580C,0,[-.55,0,0]],['c',[.11,.26,5],[0,.96,-.08],0xFACC15,'y',[1.1,0,0]],['B',[.11,.11,.06],[.16,.38,.4],E,'n']],
  lizard: [['b',[.64,.44,1.06],[0,.46,0],0x65A30D],['b',[.52,.38,.56],[0,.68,.62],0x84CC16],['y',[.56,.56,.08,8],[0,.68,.36],0xF59E0B,0,[Math.PI/2,0,0]],['b',[.22,.2,.74],[0,.38,-.82],0x4D7C0F,0,[.18,0,0]],['B',[.2,.28,.22],[.36,.14,.3],0x4D7C0F],['B',[.2,.28,.22],[.36,.14,-.3],0x4D7C0F],['B',[.13,.13,.08],[.18,.74,.88],0xFACC15,'y']],
  scarab: [['s',[.48],[0,.42,0],0xFACC15,'m',0,[1.05,.72,1.25]],['b',[.24,.14,.72],[0,.66,-.02],0x06B6D4,'t'],['c',[.1,.3,4],[0,.56,.58],0xF59E0B,0,[.7,0,0]],['B',[.14,.16,.14],[.42,.16,.22],0x78350F],['B',[.14,.16,.14],[.42,.16,-.22],0x78350F],['B',[.1,.1,.06],[.16,.44,.56],E,'n']],
  mummy:  [['b',[.64,.74,.46],[0,.8,0],0xFEF3C7],['b',[.56,.54,.52],[0,1.44,0],0xFDE68A],['b',[.58,.14,.54],[0,1.62,0],0xF59E0B],['b',[.44,.16,.08],[0,1.42,.24],0x1E293B,'n'],['B',[.12,.1,.06],[.12,1.42,.28],0x34D399,'g'],['B',[.2,.2,.66],[.42,.96,.34],0xFEF3C7],['B',[.24,.44,.26],[.18,.22,0],0xE7E5E4]],
  sphinx: [['b',[1.06,.84,1.38],[0,.66,-.06],0xEAB308,'m'],['b',[.68,.66,.66],[0,1.44,.56],0xFACC15,'m'],['b',[1.14,.72,.42],[0,1.48,.4],0x1D4ED8],['b',[1.18,.16,.46],[0,1.66,.42],0xFDE047],['b',[1.18,.14,.46],[0,1.32,.42],0xFDE047],['B',[.28,.26,.72],[.36,.16,.78],0xCA8A04],['B',[.34,.48,.46],[.38,.24,-.52],0xCA8A04],['B',[.15,.11,.08],[.16,1.48,.9],0x38BDF8,'c']]
};

const MOPT = {
  y: { emissive: 0xFACC15, emissiveIntensity: 0.75 },
  c: { emissive: 0x38BDF8, emissiveIntensity: 0.80 },
  g: { emissive: 0x22C55E, emissiveIntensity: 0.75 },
  t: { emissive: 0x0891B2, emissiveIntensity: 0.45 }
};

/**
 * 3D Canvas 이름표 좌측에 그리는 등급별 컬러 보석/방패 아이콘
 */
export function drawGradeGemOnCanvas(ctx, gradeId, cx, cy, r = 13) {
  const g = GRADE_MAP[gradeId] || GRADE_MAP.common;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = g.color;
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2.6;

  ctx.beginPath();
  if (gradeId === 'common') {
    ctx.arc(0, 0, r * 0.88, 0, Math.PI * 2);
  } else if (gradeId === 'uncommon') {
    ctx.moveTo(0, -r);
    ctx.lineTo(r * 0.92, 0);
    ctx.lineTo(0, r);
    ctx.lineTo(-r * 0.92, 0);
    ctx.closePath();
  } else if (gradeId === 'rare') {
    for (let i = 0; i < 6; i++) {
      const a = (i * Math.PI) / 3 - Math.PI / 6;
      const px = Math.cos(a) * r, py = Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
  } else if (gradeId === 'epic') {
    ctx.moveTo(0, -r * 1.05);
    ctx.lineTo(r * 0.88, -r * 0.35);
    ctx.lineTo(r * 0.65, r * 0.92);
    ctx.lineTo(0, r * 1.1);
    ctx.lineTo(-r * 0.65, r * 0.92);
    ctx.lineTo(-r * 0.88, -r * 0.35);
    ctx.closePath();
  } else if (gradeId === 'legendary') {
    // 왕관 형태
    ctx.moveTo(-r * 0.95, r * 0.72);
    ctx.lineTo(-r * 0.95, -r * 0.45);
    ctx.lineTo(-r * 0.38, r * 0.08);
    ctx.lineTo(0, -r * 0.95);
    ctx.lineTo(r * 0.38, r * 0.08);
    ctx.lineTo(r * 0.95, -r * 0.45);
    ctx.lineTo(r * 0.95, r * 0.72);
    ctx.closePath();
  } else {
    // 신화 8각 별
    for (let i = 0; i < 16; i++) {
      const a = (i * Math.PI) / 8 - Math.PI / 2;
      const rad = i % 2 === 0 ? r * 1.12 : r * 0.56;
      const px = Math.cos(a) * rad, py = Math.sin(a) * rad;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
  }
  ctx.fill();
  ctx.stroke();

  // 중앙 반짝임 하이라이트
  ctx.fillStyle = 'rgba(255,255,255,0.68)';
  ctx.beginPath();
  ctx.arc(-r * 0.24, -r * 0.26, r * 0.22, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function createHudSprite(THREE, unit) {
  const cvs = document.createElement('canvas');
  cvs.width = 300;
  cvs.height = 92;
  const ctx = cvs.getContext('2d');
  const tex = new THREE.CanvasTexture(cvs);
  if (THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(unit.isBoss ? 2.25 : 1.56, unit.isBoss ? 0.69 : 0.48, 1);
  sprite.position.set(0, unit.isBoss ? 2.55 : (unit.side === 'ally' ? 1.62 : 1.40), 0);
  sprite.renderOrder = 20;
  sprite.userData._hud = { cvs, ctx, tex, lastKey: '' };
  updateHudSprite(sprite, unit);
  return sprite;
}

export function updateHudSprite(sprite, unit) {
  const d = sprite && sprite.userData && sprite.userData._hud;
  if (!d) return;
  const key = `${unit.hp}|${unit.maxHp}|${unit.hitCount || 0}|${unit.slowTimer > 0 ? 1 : 0}|${unit.level || 0}`;
  if (d.lastKey === key) return;
  d.lastKey = key;

  const { cvs, ctx, tex } = d;
  const w = cvs.width, h = cvs.height;
  ctx.clearRect(0, 0, w, h);

  if (unit.side === 'ally') {
    const g = GRADE_MAP[unit.grade] || GRADE_MAP.common;
    // 어두운 둥근 이름표 바 + 등급색 테두리
    ctx.fillStyle = 'rgba(15, 23, 42, 0.84)';
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(10, 4, w - 20, 38, 14);
    else ctx.rect(10, 4, w - 20, 38);
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = g.color;
    ctx.stroke();

    // 이름 왼쪽 등급 아이콘
    drawGradeGemOnCanvas(ctx, unit.grade, 30, 23, 12);

    // 영웅 이름
    ctx.font = '900 21px "Jua","Noto Sans KR",sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#ffffff';
    ctx.fillText(unit.meta.name, 48, 24);

    // 오른쪽 숫자 레벨 배지 (Lv.X)
    const lvTxt = `Lv.${unit.level}`;
    ctx.font = '900 18px "Jua","Noto Sans KR",sans-serif';
    ctx.textAlign = 'right';
    ctx.fillStyle = unit.level >= 5 ? '#fde047' : '#93c5fd';
    ctx.fillText(lvTxt, w - 20, 24);
  } else {
    ctx.font = '900 24px "Jua","Noto Sans KR",sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = 5;
    ctx.strokeStyle = 'rgba(15,23,42,0.88)';
    ctx.strokeText(unit.name, w / 2, 23);
    ctx.fillStyle = unit.isBoss ? '#fde047' : '#ffffff';
    ctx.fillText(unit.name, w / 2, 23);
  }

  // HP 바
  const bx = 24, by = 48, bw = w - 48, bh = 18;
  const ratio = unit.maxHp > 0 ? Math.max(0, Math.min(1, unit.hp / unit.maxHp)) : 0;
  ctx.fillStyle = 'rgba(15,23,42,0.85)';
  ctx.fillRect(bx - 2, by - 2, bw + 4, bh + 4);
  ctx.fillStyle = unit.side === 'ally' ? '#22c55e' : (unit.isBoss ? '#f97316' : '#ef4444');
  ctx.fillRect(bx, by, Math.round(bw * ratio), bh);

  // 특수형 4칸 스킬 게이지
  if (unit.side === 'ally' && unit.role === 'special' && unit.skill) {
    const skColor = SKILLS[unit.skill].color;
    const stepW = Math.floor((bw - 18) / 4);
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = i < (unit.hitCount || 0) ? skColor : 'rgba(255,255,255,0.28)';
      ctx.fillRect(bx + i * (stepW + 6), 72, stepW, 10);
    }
  }
  tex.needsUpdate = true;
}

function buildGradeAura(THREE, gradeId) {
  if (!['epic', 'legendary', 'mythic'].includes(gradeId)) return null;
  const g = GRADE_MAP[gradeId];
  const grp = new THREE.Group();
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(0.40, 0.56, 24),
    new THREE.MeshBasicMaterial({ color: g.hex, transparent: true, opacity: 0.78, side: THREE.DoubleSide })
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.05;
  grp.add(ring);

  if (gradeId === 'mythic') {
    const inner = new THREE.Mesh(
      new THREE.TorusGeometry(0.48, 0.036, 6, 16),
      new THREE.MeshBasicMaterial({ color: 0xFACC15 })
    );
    inner.rotation.x = Math.PI / 2;
    inner.position.y = 0.08;
    grp.add(inner);
  }
  return grp;
}

function buildFallbackHeroGroup(THREE, unit) {
  const grp = new THREE.Group();
  const c1 = parseInt(unit.meta.colors[0].slice(1), 16);
  const c3 = parseInt(unit.meta.colors[2].slice(1), 16);
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.72, 0.48), new THREE.MeshToonMaterial({ color: c1 }));
  body.position.y = 0.56;
  body.castShadow = true;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.38, 12, 10), new THREE.MeshToonMaterial({ color: 0xFDE68A }));
  head.position.y = 1.25;
  head.castShadow = true;
  const cap = new THREE.Mesh(new THREE.SphereGeometry(0.4, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshToonMaterial({ color: c3 }));
  cap.position.y = 1.28;
  grp.add(body, head, cap);
  return { root: grp, playAnim() {}, update() {}, dispose() {} };
}

/**
 * CuteChibiHeroRig를 기존 math-world 전역 activeRigs·벗기기 키 간섭 없이 안전 생성
 */
export function buildHeroActor3D(THREE, CuteChibiHeroRig, unit) {
  const root = new THREE.Group();
  let rig = null;

  if (CuteChibiHeroRig) {
    let prevRaw = null;
    try { prevRaw = window.localStorage.getItem('olympus_3d_unequip_v1'); } catch (_) {}
    try {
      const eq = unit.mythEquips || { heroId: unit.meta.id, helmetId: null, outfitId: null, weaponId: null };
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

  if (!rig) rig = buildFallbackHeroGroup(THREE, unit);
  rig.root.scale.setScalar(0.58);
  rig.root.rotation.y = Math.PI; // 위쪽(-Z) 몬스터 주시
  root.add(rig.root);

  const aura = buildGradeAura(THREE, unit.grade);
  if (aura) root.add(aura);

  const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(0.38, 18),
    new THREE.MeshBasicMaterial({ color: 0x0F172A, transparent: true, opacity: 0.25 })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.02;
  root.add(shadow);

  const hud = createHudSprite(THREE, unit);
  root.add(hud);

  const flashMats = [];
  rig.root.traverse((o) => {
    if (o.isMesh && o.material && o.material.emissive) {
      flashMats.push({ mat: o.material, baseE: o.material.emissive.getHex(), baseI: o.material.emissiveIntensity || 0 });
    }
  });

  const hitMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.68, 0.68, 1.75, 10),
    new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
  );
  hitMesh.position.y = 0.88;
  hitMesh.userData.allySlotIdx = typeof unit.slotIdx === 'number' ? unit.slotIdx : -1;
  root.add(hitMesh);

  root.position.set(unit.x, 0, unit.z);
  return { uid: unit.uid, side: 'ally', slotIdx: unit.slotIdx, root, rig, aura, hud, hitMesh, flashMats, walkPhase: Math.random() * 6 };
}

export function buildMonsterActor3D(THREE, unit) {
  const root = new THREE.Group();
  const bodyGrp = new THREE.Group();
  const parts = MONSTER_PARTS[unit.monsterId] || MONSTER_PARTS.slime;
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

  const sc = unit.isBoss ? 1.12 : 0.62;
  bodyGrp.scale.setScalar(sc);
  bodyGrp.rotation.y = 0; // 아래쪽(+Z) 아군 주시
  root.add(bodyGrp);

  const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(unit.isBoss ? 0.74 : 0.38, 18),
    new THREE.MeshBasicMaterial({ color: 0x0F172A, transparent: true, opacity: 0.28 })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.02;
  root.add(shadow);

  const slowRing = new THREE.Mesh(
    new THREE.RingGeometry(unit.isBoss ? 0.72 : 0.40, unit.isBoss ? 0.88 : 0.52, 20),
    new THREE.MeshBasicMaterial({ color: 0x38BDF8, transparent: true, opacity: 0.85, side: THREE.DoubleSide })
  );
  slowRing.rotation.x = -Math.PI / 2;
  slowRing.position.y = 0.06;
  slowRing.visible = false;
  root.add(slowRing);

  const hud = createHudSprite(THREE, unit);
  root.add(hud);

  root.position.set(unit.x, 0, unit.z);
  return { uid: unit.uid, side: 'enemy', root, bodyGrp, slowRing, hud, flashMats, hopSeed: Math.random() * 6 };
}

export function disposeObject3D(obj) {
  if (!obj) return;
  obj.traverse((ch) => {
    if (ch.geometry) ch.geometry.dispose();
    if (ch.material) {
      const mats = Array.isArray(ch.material) ? ch.material : [ch.material];
      mats.forEach((m) => {
        if (m.map) m.map.dispose();
        m.dispose();
      });
    }
  });
}
