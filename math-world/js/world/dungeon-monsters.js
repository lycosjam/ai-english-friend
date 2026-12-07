/* =========================================================
   js/world/dungeon-monsters.js · 던전 3주기 몬스터 빌더 & 순찰/피격/그로기 AI
   - 산/사막 × monsterA/monsterB (4군 12종) 복셀 메쉬 + 3D HP바 + 순찰/넉백/그로기
   - 소형 7(HP 6) · 중형 5(HP 8) · 발판 위 대형 3(HP 10)
   ========================================================= */
import * as THREE from '../../../math-myth-2/vendor/three.module.js';
import { toonMat } from './three-utils.js?v=20261207l';

const MED = new Set([1, 5, 6, 10, 11]);
const TIERS = {
  small:  { maxHp: 6,  spd: 1.35, hF: 7.2, hA: .22, hitR: .88, ringR: .96, lblY: 1.65, starY: 1.25 },
  medium: { maxHp: 8,  spd: 1.08, hF: 5.8, hA: .18, hitR: .98, ringR: 1.15, lblY: 2.05, starY: 1.60 },
  large:  { maxHp: 10, spd: 0.82, hF: 4.5, hA: .14, hitR: 1.08, ringR: 1.35, lblY: 2.55, starY: 2.05 }
};

export const MONSTER_WAVES = {
  mountain: {
    monsterA: {
      small:  { id: 'slime',  name: '숲 슬라임',     accent: 0x4ADE80, hv: 0 },
      medium: { id: 'goblin', name: '통나무 도깨비', accent: 0xA16207, hv: 0 },
      large:  { id: 'golem',  name: '바위 골렘',     accent: 0x38BDF8, hv: 0 }
    },
    monsterB: {
      small:  { id: 'bat',  name: '꼬마 박쥐',   accent: 0xA855F7, hv: .42 },
      medium: { id: 'wolf', name: '얼음 늑대',   accent: 0x60A5FA, hv: 0 },
      large:  { id: 'yeti', name: '눈보라 예티', accent: 0xBAE6FD, hv: 0 }
    }
  },
  desert: {
    monsterA: {
      small:  { id: 'scorp',  name: '아기 전갈',   accent: 0xFB923C, hv: 0 },
      medium: { id: 'lizard', name: '사막 도마뱀', accent: 0x84CC16, hv: 0 },
      large:  { id: 'giant',  name: '모래 거인',   accent: 0xF59E0B, hv: 0 }
    },
    monsterB: {
      small:  { id: 'scarab', name: '황금 풍뎅이',   accent: 0xFACC15, hv: .08 },
      medium: { id: 'mummy',  name: '미라 병사',     accent: 0x34D399, hv: 0 },
      large:  { id: 'sphinx', name: '황금 스핑크스', accent: 0xFDE047, hv: 0 }
    }
  }
};

const MOPT = {
  y: { emissive: 0xFACC15, emissiveIntensity: .85 },
  c: { emissive: 0x38BDF8, emissiveIntensity: .9 },
  g: { emissive: 0x22C55E, emissiveIntensity: .85 },
  t: { emissive: 0x0891B2, emissiveIntensity: .45 },
  s: { rough: .32 },
  m: { metal: .4, rough: .32 }
};

const golemParts = (b, h, sh, a, l, co, ey, op) => [
  ['b',[1.2,1.1,.84],[0,1.07,0],b],['b',[.66,.54,.6],[0,1.8,.04],h],
  ['B',[.48,.32,.52],[.76,1.49,0],sh],['B',[.39,.93,.43],[.83,.88,.12],a],
  ['B',[.41,.56,.47],[.34,.28,0],l],['o',[.23],[0,1.09,.43],co,op],['B',[.16,.1,.08],[.16,1.82,.33],ey,op]
];
const E = 0x0F172A;
const PARTS = {
  slime:[['s',[.56],[0,.44,0],0x22C55E,'s',0,[1.1,.82,1.05]],['b',[.68,.24,.68],[0,.14,0],0x16A34A],['B',[.14,.16,.08],[.18,.48,.5],E,'n'],['B',[.06,.06,.04],[.21,.52,.54],0xFFFFFF,'n'],['b',[.08,.22,.08],[0,.94,0],0x15803D],['b',[.28,.08,.16],[.14,1.04,0],0x4ADE80,0,[0,0,.35]]],
  goblin:[['y',[.46,.5,1.02,8],[0,.68,0],0x78350F],['y',[.5,.52,.2,8],[0,1.24,0],0x22C55E],['C',[.12,.3,5],[.24,1.44,.05],0xF59E0B,0,[0,0,-.25]],['B',[.16,.12,.08],[.17,.84,.44],0xFEF08A,'y'],['B',[.22,.46,.22],[.56,.66,.08],0x92400E,0,[.3,0,-.25]],['B',[.24,.22,.28],[.22,.12,.04],0x451A03]],
  golem:golemParts(0x64748B,0x475569,0x22C55E,0x78716C,0x57534E,0x38BDF8,0x7DD3FC,'c'),
  giant:golemParts(0xD97706,0xB45309,0xFACC15,0xCA8A04,0x92400E,0xFEF08A,0xFEF08A,'y'),
  yeti:[...golemParts(0xF8FAFC,0xE0F2FE,0xBAE6FD,0xE2E8F0,0xCBD5E1,0x38BDF8,0xFEF08A,'y'),['b',[.54,.32,.12],[0,1.78,.36],0x38BDF8],['C',[.14,.36,5],[.36,2.2,.06],0x94A3B8,0,[0,0,-.45]]],
  bat:[['s',[.42],[0,.42,0],0x581C87],['C',[.13,.28,4],[.2,.84,0],0x3B0764,0,[0,0,-.25]],['B',[.62,.28,.08],[.56,.5,-.05],0x7E22CE,0,[0,-.25,-.28]],['B',[.13,.13,.08],[.14,.46,.38],0xFACC15,'y']],
  wolf:[['b',[.64,.54,1.08],[0,.62,-.04],0x93C5FD],['b',[.54,.48,.52],[0,.94,.54],0xE0F2FE],['b',[.28,.22,.3],[0,.84,.88],0xBAE6FD],['C',[.11,.26,4],[.18,1.28,.48],0x3B82F6],['c',[.14,.36,5],[0,1.02,-.08],0x38BDF8,'c'],['b',[.2,.2,.46],[0,.82,-.7],0xDBEAFE,0,[.45,0,0]],['B',[.18,.42,.18],[.22,.21,.34],0x60A5FA],['B',[.18,.42,.18],[.22,.21,-.38],0x60A5FA],['B',[.12,.1,.06],[.14,.98,.8],0x0EA5E9,'c']],
  scorp:[['b',[.64,.34,.78],[0,.3,0],0xEA580C],['B',[.22,.18,.46],[.38,.32,.44],0xF97316,0,[0,.3,0]],['b',[.2,.44,.2],[0,.54,-.44],0xC2410C,0,[.35,0,0]],['b',[.18,.36,.18],[0,.86,-.3],0xEA580C,0,[-.55,0,0]],['c',[.11,.26,5],[0,.96,-.08],0xFACC15,'y',[1.1,0,0]],['B',[.11,.11,.06],[.16,.38,.4],E,'n']],
  lizard:[['b',[.64,.44,1.06],[0,.46,0],0x65A30D],['b',[.52,.38,.56],[0,.68,.62],0x84CC16],['y',[.56,.56,.08,8],[0,.68,.36],0xF59E0B,0,[Math.PI/2,0,0]],['b',[.22,.2,.74],[0,.38,-.82],0x4D7C0F,0,[.18,0,0]],['B',[.2,.28,.22],[.36,.14,.3],0x4D7C0F],['B',[.2,.28,.22],[.36,.14,-.3],0x4D7C0F],['B',[.13,.13,.08],[.18,.74,.88],0xFACC15,'y']],
  scarab:[['s',[.48],[0,.42,0],0xFACC15,'m',0,[1.05,.72,1.25]],['b',[.24,.14,.72],[0,.66,-.02],0x06B6D4,'t'],['c',[.1,.3,4],[0,.56,.58],0xF59E0B,0,[.7,0,0]],['B',[.14,.16,.14],[.42,.16,.22],0x78350F],['B',[.14,.16,.14],[.42,.16,-.22],0x78350F],['B',[.1,.1,.06],[.16,.44,.56],E,'n']],
  mummy:[['b',[.64,.74,.46],[0,.8,0],0xFEF3C7],['b',[.56,.54,.52],[0,1.44,0],0xFDE68A],['b',[.58,.14,.54],[0,1.62,0],0xF59E0B],['b',[.44,.16,.08],[0,1.42,.24],0x1E293B,'n'],['B',[.12,.1,.06],[.12,1.42,.28],0x34D399,'g'],['B',[.2,.2,.66],[.42,.96,.34],0xFEF3C7],['B',[.24,.44,.26],[.18,.22,0],0xE7E5E4]],
  sphinx:[['b',[1.06,.84,1.38],[0,.66,-.06],0xEAB308,'m'],['b',[.68,.66,.66],[0,1.44,.56],0xFACC15,'m'],['b',[1.14,.72,.42],[0,1.48,.4],0x1D4ED8],['b',[1.18,.16,.46],[0,1.66,.42],0xFDE047],['b',[1.18,.14,.46],[0,1.32,.42],0xFDE047],['B',[.28,.26,.72],[.36,.16,.78],0xCA8A04],['B',[.34,.48,.46],[.38,.24,-.52],0xCA8A04],['B',[.15,.11,.08],[.16,1.48,.9],0x38BDF8,'c']]
};

function addParts(parent, parts, flashMats) {
  const cache = new Map();
  const getMat = (c, o) => {
    const k = c + '|' + (o || '');
    if (!cache.has(k)) {
      const m = toonMat(c, MOPT[o] || {});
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
  ctx.fillStyle = '#FFFFFF'; ctx.font = '900 24px "Jua","Noto Sans KR",sans-serif';
  if (gr) {
    ctx.fillText('💫 ' + name, w / 2, 33);
    ctx.fillStyle = '#FEF08A'; ctx.font = '900 22px "Jua","Noto Sans KR",sans-serif';
    ctx.fillText('문제 풀기!', w / 2, 65);
  } else {
    ctx.fillText(name + '  ' + hp + '/' + maxHp, w / 2, 33);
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
  const wave = (MONSTER_WAVES[theme === 'desert' ? 'desert' : 'mountain'] || {})[waveType] || MONSTER_WAVES.mountain.monsterA;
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
  addParts(bodyGrp, PARTS[spec.id] || PARTS.slime, flashMats);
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
  labelSprite.scale.set(2.35, .7, 1); labelSprite.position.set(0, st.lblY, 0); labelSprite.renderOrder = 12;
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
