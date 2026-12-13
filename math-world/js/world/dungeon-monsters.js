/* =========================================================
   js/world/dungeon-monsters.js · 던전 몬스터 빌더 & 순찰/피격/그로기 AI
   - monster-catalog.js 단일 소스 연동 (기존 12종 + 그리스·로마 신화 12종 + 아이큐 군단 3종 = 27종)
   - 소형 7(HP 6) · 중형 5(HP 8) · 발판 위 대형 3(HP 10)
   ========================================================= */
import * as THREE from '../../vendor/three.module.js';
import { toonMat } from './three-utils.js?v=20261207l';
import {
  MONSTER_PARTS,
  DUNGEON_MONSTER_WAVES,
  getMonsterMatOpts
} from './monster-catalog.js?v=20261213i';

const MED = new Set([1, 5, 6, 10, 11]);
const TIERS = {
  small: { maxHp: 6, spd: 1.35, hF: 7.2, hA: .22, hitR: .88, ringR: .96, lblY: 1.65, starY: 1.25 },
  medium: { maxHp: 8, spd: 1.08, hF: 5.8, hA: .18, hitR: .98, ringR: 1.15, lblY: 2.05, starY: 1.60 },
  large: { maxHp: 10, spd: 0.82, hF: 4.5, hA: .14, hitR: 1.08, ringR: 1.35, lblY: 2.55, starY: 2.05 }
};

export const MONSTER_WAVES = DUNGEON_MONSTER_WAVES;

function addParts(parent, parts, flashMats) {
  const cache = new Map();
  const getMat = (c, o) => {
    const k = c + '|' + (o || '');
    if (!cache.has(k)) {
      const m = toonMat(c, getMonsterMatOpts(o, false));
      cache.set(k, m);
      flashMats.push({ mat: m, baseE: m.emissive.getHex(), baseI: m.emissiveIntensity });
    }
    return cache.get(k);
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

export function drawMonsterLabel(sprite, name, hp, maxHp, phase) {
  const d = sprite && sprite.userData && sprite.userData._hpLabel;
  if (!d) return;
  const { cvs, ctx, tex } = d, w = cvs.width, h = cvs.height, gr = phase === 'stele';
  ctx.clearRect(0, 0, w, h);
  ctx.beginPath(); ctx.roundRect(8, 8, w - 16, h - 16, 22);
  ctx.fillStyle = gr ? 'rgba(30,41,59,.95)' : 'rgba(15,23,42,.86)'; ctx.fill();
  ctx.lineWidth = 5; ctx.strokeStyle = gr ? '#FACC15' : 'rgba(226,232,240,.85)'; ctx.stroke();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#FFFFFF';
  const nameFont = name.length >= 9 ? '900 20px "Jua","Noto Sans KR",sans-serif' : '900 24px "Jua","Noto Sans KR",sans-serif';
  ctx.font = nameFont;
  if (gr) {
    ctx.fillText('💫 ' + name, w / 2, 33);
    ctx.fillStyle = '#FEF08A'; ctx.font = '900 22px "Jua","Noto Sans KR",sans-serif';
    ctx.fillText('문제 풀기!', w / 2, 65);
  } else {
    ctx.fillText(name + ' ' + hp + '/' + maxHp, w / 2, 33);
    const bw = w - 56, ratio = maxHp > 0 ? Math.max(0, Math.min(1, hp / maxHp)) : 0;
    ctx.beginPath(); ctx.roundRect(28, 54, bw, 20, 10);
    ctx.fillStyle = 'rgba(51,65,85,.95)'; ctx.fill();
    if (ratio > 0) {
      ctx.beginPath(); ctx.roundRect(28, 54, Math.max(14, bw * ratio), 20, 10);
      ctx.fillStyle = ratio > .55 ? '#22C55E' : (ratio > .25 ? '#FACC15' : '#EF4444'); ctx.fill();
    }
  }
  tex.needsUpdate = true;
}

function clampPatrol(x, z, hx, hz, r, bounds) {
  let nx = x, nz = z, dx = nx - hx, dz = nz - hz, d = Math.hypot(dx, dz);
  if (d > r && d > .001) { nx = hx + (dx / d) * r; nz = hz + (dz / d) * r; }
  const lim = bounds - .6;
  return { x: Math.max(-lim, Math.min(lim, nx)), z: Math.max(-lim, Math.min(lim, nz)) };
}

function pickTarget(hx, hz, r, bounds) {
  const a = Math.random() * Math.PI * 2, d = (.35 + Math.random() * .65) * r;
  return clampPatrol(hx + Math.cos(a) * d, hz + Math.sin(a) * d, hx, hz, r, bounds);
}

export function buildMonsterNode({ index, pt, theme, waveType, saved, bounds }) {
  const themeKey = theme === 'desert' ? 'desert' : 'mountain';
  const themeWaves = MONSTER_WAVES[themeKey] || MONSTER_WAVES.mountain;
  const wave = themeWaves[waveType] || themeWaves.monsterA || MONSTER_WAVES.mountain.monsterA;
  const tier = pt.hasBlock ? 'large' : (MED.has(index) ? 'medium' : 'small');
  const spec = wave[tier], st = TIERS[tier], maxHp = st.maxHp, patrolR = pt.hasBlock ? 1.2 : 2.2;

  let initPhase = saved && saved.phase ? saved.phase : 'rock';
  if (initPhase === 'dirt') initPhase = 'stele';
  let initHp = maxHp;
  if (initPhase === 'rock' && saved) {
    const sh = typeof saved.hp === 'number' ? saved.hp : saved.hitsLeft;
    if (typeof sh === 'number') initHp = Math.max(1, Math.min(maxHp, sh));
  } else if (initPhase !== 'rock') initHp = 0;

  const nodeGrp = new THREE.Group();
  nodeGrp.position.set(pt.x, pt.y, pt.z);
  const bodyGrp = new THREE.Group(), flashMats = [];
  addParts(bodyGrp, MONSTER_PARTS[spec.id] || MONSTER_PARTS.slime, flashMats);
  nodeGrp.add(bodyGrp);

  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(st.ringR, .075, 6, 20),
    toonMat(0xFEF08A, { emissive: 0xFACC15, emissiveIntensity: .72 })
  );
  ring.rotation.x = Math.PI / 2; ring.position.y = .06;
  nodeGrp.add(ring);

  const starsGrp = new THREE.Group();
  starsGrp.position.y = st.starY;
  const sGeo = new THREE.OctahedronGeometry(.14, 0), sMat = toonMat(0xFEF08A, { emissive: 0xFACC15, emissiveIntensity: .9 });
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2, stM = new THREE.Mesh(sGeo, sMat);
    stM.position.set(Math.cos(a) * .48, 0, Math.sin(a) * .48);
    starsGrp.add(stM);
  }
  nodeGrp.add(starsGrp);

  const cvs = document.createElement('canvas'); cvs.width = 320; cvs.height = 96;
  const tex = new THREE.CanvasTexture(cvs); tex.colorSpace = THREE.SRGBColorSpace;
  const labelSprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false }));
  labelSprite.scale.set(2.35, .7, 1);
  labelSprite.position.set(0, st.lblY + (spec.lblOff || 0), 0);
  labelSprite.renderOrder = 12;
  labelSprite.userData._hpLabel = { cvs, ctx: cvs.getContext('2d'), tex };
  drawMonsterLabel(labelSprite, spec.name, initHp, maxHp, initPhase);
  nodeGrp.add(labelSprite);

  const applyPose = (ph) => {
    const alive = ph !== 'done';
    nodeGrp.visible = labelSprite.visible = alive;
    ring.visible = starsGrp.visible = ph === 'stele';
    if (ph === 'stele') { bodyGrp.scale.set(1.08, .7, 1.08); bodyGrp.position.y = 0; }
    else if (ph === 'rock') bodyGrp.scale.set(1, 1, 1);
  };
  applyPose(initPhase);

  const initT = pickTarget(pt.x, pt.z, patrolR, bounds), seed = index * 1.37 + Math.random() * 2;
  const moveTo = (nx, nz) => {
    const p = clampPatrol(nx, nz, pt.x, pt.z, patrolR, bounds);
    nodeGrp.position.x = n.x = p.x; nodeGrp.position.z = n.z = p.z;
  };
  const n = {
    index, x: pt.x, y: pt.y, z: pt.z, homeX: pt.x, homeZ: pt.z, patrolRadius: patrolR,
    isElevated: !!pt.hasBlock, isMonster: true, tier, monsterName: spec.name, waveType,
    accentColor: spec.accent, hitRadius: st.hitR, phase: initPhase,
    hp: initHp, maxHp, hitsLeft: initHp, maxHits: maxHp,
    group: nodeGrp, bodyGrp, rockGrp: bodyGrp, dirtGrp: bodyGrp, steleGrp: starsGrp,
    ring, starsGrp, labelSprite, wobbleT: 0, flashT: 0, knockR: 0, kdx: 0, kdz: 0,
    tx: initT.x, tz: initT.z, waitT: Math.random() * .9,
    onHit(ax, az, dmg) {
      if (n.phase !== 'rock') return { knockedOut: false, hp: n.hp, maxHp };
      n.hp = n.hitsLeft = Math.max(0, n.hp - Math.max(1, Number(dmg) || 1));
      n.flashT = .22; n.wobbleT = 1;
      let kx = n.x - ax, kz = n.z - az, kd = Math.hypot(kx, kz);
      if (kd > .001) { kx /= kd; kz /= kd; } else { kx = 0; kz = -1; }
      n.kdx = kx; n.kdz = kz; n.knockR = .55;
      if (n.hp <= 0) { n.phase = 'stele'; applyPose('stele'); }
      drawMonsterLabel(labelSprite, spec.name, n.hp, maxHp, n.phase);
      return { knockedOut: n.phase === 'stele', hp: n.hp, maxHp };
    },
    onComplete() { n.phase = 'done'; n.hp = n.hitsLeft = 0; applyPose('done'); }
  };
  nodeGrp.traverse((ch) => { ch.userData.mineNodeIndex = index; });

  const updateFn = (t, dt) => {
    if (n.phase === 'done') return;
    if (n.flashT > 0) {
      n.flashT = Math.max(0, n.flashT - dt);
      const r = n.flashT / .22;
      for (const fm of flashMats) {
        if (r > 0) { fm.mat.emissive.setHex(0xFFFFFF); fm.mat.emissiveIntensity = .85 * r; }
        else { fm.mat.emissive.setHex(fm.baseE); fm.mat.emissiveIntensity = fm.baseI; }
      }
    }
    if (n.knockR > 0) {
      const step = Math.min(n.knockR, dt * 4.8);
      n.knockR = Math.max(0, n.knockR - step);
      moveTo(n.x + n.kdx * step, n.z + n.kdz * step);
    }
    if (n.phase === 'rock') {
      if (n.knockR <= 0) {
        if (n.waitT > 0) {
          n.waitT -= dt;
          bodyGrp.position.y = spec.hv + Math.abs(Math.sin(t * st.hF * .55 + seed)) * (st.hA * .45);
        } else {
          const dx = n.tx - n.x, dz = n.tz - n.z, dist = Math.hypot(dx, dz);
          if (dist < .16) {
            n.waitT = .5 + Math.random() * .8;
            const nt = pickTarget(pt.x, pt.z, patrolR, bounds);
            n.tx = nt.x; n.tz = nt.z;
          } else {
            const mv = Math.min(dist, st.spd * dt);
            moveTo(n.x + (dx / dist) * mv, n.z + (dz / dist) * mv);
            let rd = Math.atan2(dx, dz) - bodyGrp.rotation.y;
            while (rd > Math.PI) rd -= Math.PI * 2;
            while (rd < -Math.PI) rd += Math.PI * 2;
            bodyGrp.rotation.y += rd * Math.min(1, dt * 8);
            bodyGrp.position.y = spec.hv + Math.abs(Math.sin(t * st.hF + seed)) * st.hA;
          }
        }
      }
      if (n.wobbleT > 0) {
        n.wobbleT = Math.max(0, n.wobbleT - dt * 6);
        const s = 1 + Math.sin(n.wobbleT * Math.PI * 2) * .16;
        bodyGrp.scale.set(s, 1 / Math.sqrt(s), s);
      } else bodyGrp.scale.set(1, 1, 1);
    } else if (n.phase === 'stele') {
      ring.scale.setScalar(1 + Math.sin(t * 3.8 + index) * .08);
      starsGrp.rotation.y = t * 3.4;
      starsGrp.position.y = st.starY * .82 + Math.sin(t * 4.5 + index) * .06;
      const sw = 1 + Math.sin(t * 3.2 + index) * .03;
      bodyGrp.scale.set(1.08 * sw, .7 / sw, 1.08 * sw);
      bodyGrp.position.y = 0;
    }
  };
  return { nodeObj: n, updateFn };
}
