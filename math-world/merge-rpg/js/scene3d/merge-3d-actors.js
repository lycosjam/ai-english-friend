/**
 * merge-rpg/js/scene3d/merge-3d-actors.js (v3.2)
 * 15칸 보드 3D 그리스 영웅(CuteChibiHeroRig 안전 래퍼 + 단계 스케일 + 대표 장비 + 발밑 숫자 배지 + 등급 링)
 * + 통합 monster-catalog.js 복셀 몬스터 27종(아이큐 군단 3종·그리스 신화 12종 포함)
 * + 일반·보스 몬스터 머리 위 이름표 스프라이트 + 전투용 HP/스킬 게이지
 */
import { SKILLS, getTierBadgeText, getTierInfo } from '../data/merge-config.js?v=20261213i';
import { getHeroMeta } from '../data/merge-heroes.js?v=20261211f';
import {
  MONSTER_PARTS,
  MONSTER_CATALOG_MAP,
  getMonsterMatOpts
} from '../../../js/world/monster-catalog.js?v=20261213i';

const IS_MOBILE_MERGE = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent || '') || (navigator.maxTouchPoints > 1);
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

function getMonsterNameplateTexture(THREE, rawName, isBoss, accentColor) {
  const cleanName = String(rawName || '몬스터').replace(/^보스\s+/, '').trim() || '몬스터';
  const key = `mon|${cleanName}|${isBoss ? 'B' : 'R'}|${accentColor || ''}`;
  if (_badgeTextureCache.has(key)) return _badgeTextureCache.get(key);

  const cvs = document.createElement('canvas');
  cvs.width = 320;
  cvs.height = 72;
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
  ctx.fillStyle = isBoss ? 'rgba(59, 7, 44, 0.94)' : 'rgba(15, 23, 42, 0.88)';
  ctx.fill();
  ctx.lineWidth = isBoss ? 5.5 : 4.2;
  ctx.strokeStyle = isBoss ? '#facc15' : (accentColor || '#f87171');
  ctx.stroke();

  const labelText = isBoss ? `👑 ${cleanName}` : cleanName;
  const len = cleanName.length;
  const fontSize = isBoss
    ? (len >= 9 ? 24 : (len >= 7 ? 27 : 31))
    : (len >= 9 ? 23 : (len >= 7 ? 27 : 32));
  ctx.font = `900 ${fontSize}px "Jua","Noto Sans KR",sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = isBoss ? '#fef08a' : '#ffffff';
  ctx.fillText(labelText, cvs.width / 2, cvs.height / 2 + 1);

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
  body.castShadow = !IS_MOBILE_MERGE;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.36, 12, 10), new THREE.MeshToonMaterial({ color: 0xFDE68A }));
  head.position.y = 1.22;
  head.castShadow = !IS_MOBILE_MERGE;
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
      // activeRigs 전역 목록에서만 분리 (지오메트리·재질은 유지)
      if (rig && rig.root && typeof rig.dispose === 'function') {
        const savedRoot = rig.root;
        rig.root = null;
        rig.dispose();
        rig.root = savedRoot;
      }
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
  rig.root.rotation.y = unit.branch === 'ranged' ? -0.24 : 0.24;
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

  // 발밑 단계 + 이름 배지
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
  const catalogMeta = MONSTER_CATALOG_MAP[enemy.monsterId] || null;
  const flashMats = [];
  const matCache = new Map();

  const getMat = (c, o) => {
    const k = `${c}|${o || ''}`;
    if (!matCache.has(k)) {
      const m = new THREE.MeshToonMaterial(Object.assign({ color: c }, getMonsterMatOpts(o, true)));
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
      if (o !== 'n' && !IS_MOBILE_MERGE) m.castShadow = true;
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

  const hoverY = catalogMeta && catalogMeta.hover ? catalogMeta.hover * sc : 0;

  // 일반·보스 몬스터 머리 위 상시 이름표 스프라이트
  const displayName = (catalogMeta && catalogMeta.name) || enemy.displayName || enemy.name || '몬스터';
  const nameTex = getMonsterNameplateTexture(
    THREE,
    displayName,
    Boolean(enemy.isBoss),
    (catalogMeta && catalogMeta.accent) || enemy.color
  );
  const nameMat = new THREE.SpriteMaterial({ map: nameTex, transparent: true, depthTest: false });
  nameMat.userData = { sharedTexture: true };
  const nameplate = new THREE.Sprite(nameMat);
  const nameY = enemy.isBoss
    ? ((catalogMeta && catalogMeta.bossNameY) || 2.58)
    : ((catalogMeta && catalogMeta.nameY) || 1.32);
  if (enemy.isBoss) {
    nameplate.scale.set(2.05, 0.46, 1);
  } else {
    nameplate.scale.set(1.36, 0.31, 1);
  }
  nameplate.position.set(0, nameY + hoverY, 0);
  nameplate.renderOrder = 24;
  root.add(nameplate);

  // 전투용 HP 바 (이름표 바로 위에 겹침 없이 배치)
  const hud = createHudSprite(THREE, false, enemy.isBoss, false);
  hud.position.set(0, nameY + (enemy.isBoss ? 0.46 : 0.32) + hoverY, 0);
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
    nameplate,
    hud,
    flashMats,
    hoverY,
    hopSeed: Math.random() * 6
  };
}

export function disposeObject3D(obj) {
  if (!obj) return;
  obj.traverse((ch) => {
    if (ch.geometry && !(ch.geometry.userData && ch.geometry.userData._sharedGeo)) {
      try { ch.geometry.dispose(); } catch (_) {}
    }
    if (ch.material) {
      const mats = Array.isArray(ch.material) ? ch.material : [ch.material];
      mats.forEach((m) => {
        if (!m || (m.userData && m.userData._sharedMat)) return;
        if (m.map && !(m.userData && m.userData.sharedTexture) && !(m.map.userData && m.map.userData._sharedTex)) {
          try { m.map.dispose(); } catch (_) {}
        }
        try { m.dispose(); } catch (_) {}
      });
    }
  });
}
