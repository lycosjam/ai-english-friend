/**
 * merge-rpg/js/scene3d/merge-3d-lounge.js
 * 3D 영웅 대기실 (컴팩트 3×3 배치 · 등급 아이콘+Lv.X 이름표 · 드래그 합성/경험치 · 물약 드래그 먹이기)
 */
import { GRADE_MAP } from '../data/merge-config.js?v=20261209o';
import { HERO_MAP } from '../data/merge-heroes.js?v=20261209o';
import { EQUIP_CATALOG_MAP } from '../data/merge-catalog.js?v=20261209o';
import { canUseAsMaterial, getRemainingExpToMax, previewFeedResult } from '../core/merge-roster.js?v=20261209o';
import { buildHeroActor3D, drawGradeGemOnCanvas, disposeObject3D } from './merge-3d-actors.js?v=20261209o';
import { Merge3DFx, mergeSfx, burstCelebrationConfetti } from './merge-3d-fx.js?v=20261209o';

if (typeof CanvasRenderingContext2D !== 'undefined' && !CanvasRenderingContext2D.prototype.roundRect) {
  CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h, r) {
    const rad = Math.min(r || 0, w / 2, h / 2);
    this.moveTo(x + rad, y);
    this.arcTo(x + w, y, x + w, y + h, rad);
    this.arcTo(x + w, y + h, x, y + h, rad);
    this.arcTo(x, y + h, x, y, rad);
    this.arcTo(x, y, x + w, y, rad);
    this.closePath();
    return this;
  };
}

let cachedDeps = null;

async function loadThreeDeps() {
  if (cachedDeps) return cachedDeps;
  try {
    const THREE = await import('../../../vendor/three.module.js');
    let CuteChibiHeroRig = null;
    try {
      const m3d = await import('../../../js/myth-3d.js');
      CuteChibiHeroRig = m3d.CuteChibiHeroRig || null;
    } catch (_) {}
    cachedDeps = { THREE, CuteChibiHeroRig, is3D: true };
  } catch (_) {
    cachedDeps = { THREE: null, CuteChibiHeroRig: null, is3D: false };
  }
  return cachedDeps;
}

// 세로 모바일 화면에서 좌우·상하 겹침 ZERO 검증 완료된 3×3 좌표
const LOUNGE_SLOTS = [
  { x: -1.62, z: -2.05 }, { x: 0.0, z: -2.05 }, { x: 1.62, z: -2.05 },
  { x: -1.62, z:  0.10 }, { x: 0.0, z:  0.10 }, { x: 1.62, z:  0.10 },
  { x: -1.62, z:  2.25 }, { x: 0.0, z:  2.25 }, { x: 1.62, z:  2.25 }
];

function resolveHeroEquips(hero, state) {
  const out = { heroId: hero.heroId, weaponId: null, outfitId: null, helmetId: null };
  ['weapon', 'armor', 'helm'].forEach((slot) => {
    const eqUid = hero.equips && hero.equips[slot];
    if (!eqUid) return;
    const eq = state.equipments.find((e) => e.uid === eqUid);
    const cat = eq && EQUIP_CATALOG_MAP[eq.catalogKey];
    if (!cat) return;
    if (slot === 'weapon') out.weaponId = cat.mythEquipId;
    else if (slot === 'armor') out.outfitId = cat.mythEquipId;
    else if (slot === 'helm') out.helmetId = cat.mythEquipId;
  });
  return out;
}

function makeLoungeFloorTex(THREE, theme) {
  const cvs = document.createElement('canvas');
  cvs.width = 512;
  cvs.height = 512;
  const ctx = cvs.getContext('2d');
  const scroll = theme === 'scroll';

  const bg = ctx.createRadialGradient(256, 256, 20, 256, 256, 256);
  if (scroll) {
    bg.addColorStop(0, '#fdf5e6');
    bg.addColorStop(0.65, '#e8cfa4');
    bg.addColorStop(1, '#c49a64');
  } else {
    bg.addColorStop(0, '#ffffff');
    bg.addColorStop(0.65, '#fffbeb');
    bg.addColorStop(1, '#ecd6a3');
  }
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 512);

  ctx.strokeStyle = scroll ? 'rgba(138, 86, 36, 0.2)' : 'rgba(202, 152, 52, 0.22)';
  ctx.lineWidth = 3;
  for (let i = 0; i <= 8; i++) {
    const p = i * 64;
    ctx.beginPath(); ctx.moveTo(p, 0); ctx.lineTo(p, 512); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, p); ctx.lineTo(512, p); ctx.stroke();
  }

  ctx.strokeStyle = scroll ? 'rgba(185, 28, 28, 0.32)' : 'rgba(217, 119, 6, 0.35)';
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(256, 256, 185, 0, Math.PI * 2); ctx.stroke();

  const tex = new THREE.CanvasTexture(cvs);
  if (THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * 대기실 3D 이름표:
 * 1행: [등급 보석 아이콘] 영웅 이름 [Lv.X]
 * 2행: [등급 한글 배지] + 출전/잠금 태그 + ★ 레벨 별
 */
function createLoungeLabelSprite(THREE, hero, state) {
  const meta = HERO_MAP[hero.heroId];
  const g = GRADE_MAP[hero.grade];
  const partyIdx = state.party.indexOf(hero.uid);
  const inParty = partyIdx !== -1;
  const topPad = inParty ? 34 : 0;

  const cvs = document.createElement('canvas');
  cvs.width = 300;
  cvs.height = 104 + topPad;
  const ctx = cvs.getContext('2d');

  ctx.clearRect(0, 0, 300, cvs.height);

  if (inParty) {
    // 출전 중 전용 상단 배지 (이름표 위)
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath();
    ctx.roundRect(72, 2, 156, 28, 14);
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = '#fef08a';
    ctx.stroke();
    ctx.font = '900 17px "Jua","Noto Sans KR",sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#ffffff';
    ctx.fillText('⚔️ 출전 중', 150, 16);
  }

  // 어두운 둥근 카드 배경 + 선명한 등급색 테두리
  ctx.fillStyle = 'rgba(15, 23, 42, 0.86)';
  ctx.beginPath();
  ctx.roundRect(8, 6 + topPad, 284, 92, 20);
  ctx.fill();
  ctx.lineWidth = 4.5;
  ctx.strokeStyle = g.color;
  ctx.stroke();

  // 1행 좌측: 등급 컬러 보석/방패 아이콘
  drawGradeGemOnCanvas(ctx, hero.grade, 34, 34 + topPad, 15);

  // 1행 중앙: 영웅 이름
  ctx.font = '900 25px "Jua","Noto Sans KR",sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffffff';
  const shortName = meta.name.length > 6 ? meta.name.slice(0, 6) : meta.name;
  ctx.fillText(shortName, 56, 35 + topPad);

  // 1행 우측: 명확한 숫자 레벨 알약 (Lv.X)
  const lvTxt = `Lv.${hero.level}`;
  ctx.fillStyle = hero.level >= 5 ? '#f59e0b' : '#2563eb';
  ctx.beginPath();
  ctx.roundRect(216, 16 + topPad, 68, 34, 12);
  ctx.fill();
  ctx.font = '900 20px "Jua","Noto Sans KR",sans-serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff';
  ctx.fillText(lvTxt, 250, 34 + topPad);

  // 2행 좌측: 등급 한글 배지 (일반/고급/희귀/영웅/전설/신화)
  ctx.fillStyle = g.color;
  ctx.beginPath();
  ctx.roundRect(20, 60 + topPad, 64, 28, 10);
  ctx.fill();
  ctx.font = '900 18px "Jua","Noto Sans KR",sans-serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff';
  ctx.fillText(g.name, 52, 75 + topPad);

  // 2행 중앙/우측: 출전 태그 또는 잠금 + 별 표시
  ctx.textAlign = 'left';
  let curX = 94;
  if (inParty) {
    ctx.fillStyle = '#fde047';
    ctx.font = '900 18px "Jua","Noto Sans KR",sans-serif';
    ctx.fillText(`[${['앞', '중', '뒤'][partyIdx]}]`, curX, 75 + topPad);
    curX += 44;
  } else if (hero.locked) {
    ctx.fillStyle = '#fbbf24';
    ctx.font = '900 17px sans-serif';
    ctx.fillText('🔒', curX, 75 + topPad);
    curX += 26;
  }

  const stars = Math.min(5, hero.level);
  const starTxt = '★'.repeat(stars) + '☆'.repeat(Math.max(0, 5 - stars));
  ctx.font = '900 20px sans-serif';
  ctx.fillStyle = hero.level >= 5 ? '#fde047' : '#fbbf24';
  ctx.fillText(starTxt, curX, 75 + topPad);

  const tex = new THREE.CanvasTexture(cvs);
  if (THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false }));
  sprite.scale.set(1.26, inParty ? 0.58 : 0.44, 1);
  sprite.position.set(0, inParty ? 1.40 : 1.32, 0);
  sprite.renderOrder = 22;
  return sprite;
}

export class Merge3DLounge {
  constructor(container, callbacks = {}) {
    this.container = container;
    this.cb = callbacks;
    this.THREE = null;
    this.CuteChibiHeroRig = null;
    this.is3D = false;

    this.scene = null;
    this.camera = null;
    this.renderer = null;
    this.envGroup = null;
    this.actorsGroup = null;
    this.fx = null;
    this.overlayLayer = null;
    this.statusBadge = null;

    this.fallbackCanvas = null;
    this.fallbackCtx = null;

    this.theme = 'olympus';
    this.entries = [];
    this.stateRef = null;

    this.drag = null;
    this.externalHoverUid = null;
    this.externalHoverMode = 'none';
    this.cinematicLock = false;
    this.cinematicObj = null;

    this.disposed = false;
    this.rafId = null;
    this.lastTs = 0;
    this.raycaster = null;
    this.groundPlane = null;
  }

  async init(theme, heroesList, state) {
    this.theme = theme === 'scroll' ? 'scroll' : 'olympus';
    this.stateRef = state;
    const deps = await loadThreeDeps();
    if (this.disposed) return;

    this.THREE = deps.THREE;
    this.CuteChibiHeroRig = deps.CuteChibiHeroRig;
    this.is3D = deps.is3D;

    this.container.innerHTML = '';
    this.overlayLayer = document.createElement('div');
    this.overlayLayer.className = 'mrg-arena-fx-layer';

    this.statusBadge = document.createElement('div');
    this.statusBadge.className = 'mrg-lounge-drag-pill';
    this.overlayLayer.appendChild(this.statusBadge);

    if (this.is3D) {
      try {
        this._initThree();
        this.setHeroes(heroesList, state);
      } catch (err) {
        console.error('[Merge3DLounge] 3D init failed, falling back to 2D:', err);
        this.is3D = false;
        if (this.renderer) { try { this.renderer.dispose(); } catch (_) {} this.renderer = null; }
        this.container.innerHTML = '';
        this._initFallback2D();
        this.setHeroes(heroesList, state);
      }
    } else {
      this._initFallback2D();
      this.setHeroes(heroesList, state);
    }

    this.container.appendChild(this.overlayLayer);
    if (this.is3D && this._onResize) {
      requestAnimationFrame(() => { if (!this.disposed) this._onResize(); });
    }

    this.lastTs = performance.now();
    this._loop(this.lastTs);
  }

  _initThree() {
    const THREE = this.THREE;
    const w = Math.max(300, this.container.clientWidth || 400);
    const h = Math.max(280, this.container.clientHeight || 420);

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(44, w / h, 0.1, 80);
    this.camera.position.set(0, 10.2, 9.6);
    this.camera.lookAt(0, 0.2, 0.15);

    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    this.renderer.setSize(w, h);
    if (THREE.SRGBColorSpace) this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.shadowMap.enabled = true;
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    this.renderer.domElement.style.display = 'block';
    this.container.appendChild(this.renderer.domElement);

    const hemi = new THREE.HemisphereLight(0xFFFFFF, 0xFDE68A, 1.05);
    const sun = new THREE.DirectionalLight(0xFFFBEB, 1.35);
    sun.position.set(6, 14, 9);
    sun.castShadow = true;
    this.scene.add(hemi, sun);

    this.envGroup = new THREE.Group();
    this.actorsGroup = new THREE.Group();
    this.scene.add(this.envGroup, this.actorsGroup);

    this.raycaster = new THREE.Raycaster();
    this.groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
    this.fx = new Merge3DFx(THREE, this.scene, this.overlayLayer);

    this._buildRoomEnv();
    this._bindEvents(this.renderer.domElement);
  }

  _buildRoomEnv() {
    const THREE = this.THREE;
    if (!THREE || !this.envGroup) return;
    while (this.envGroup.children.length > 0) {
      const ch = this.envGroup.children.pop();
      this.envGroup.remove(ch);
      disposeObject3D(ch);
    }

    const scroll = this.theme === 'scroll';
    this.scene.background = new THREE.Color(scroll ? 0xFDE68A : 0xBAE6FD);

    const floorTex = makeLoungeFloorTex(THREE, this.theme);
    const floor = new THREE.Mesh(
      new THREE.CylinderGeometry(4.6, 4.85, 0.3, 36),
      new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.5 })
    );
    floor.scale.set(0.82, 1, 1.05);
    floor.position.set(0, -0.15, 0.1);
    floor.receiveShadow = true;
    this.envGroup.add(floor);

    const rim = new THREE.Mesh(
      new THREE.TorusGeometry(4.65, 0.14, 10, 40),
      new THREE.MeshToonMaterial({ color: scroll ? 0xB45309 : 0xF59E0B })
    );
    rim.rotation.x = Math.PI / 2;
    rim.scale.set(0.82, 1.05, 1);
    rim.position.set(0, 0.02, 0.1);
    this.envGroup.add(rim);

    // 뒤쪽 난간 기둥
    const colColor = scroll ? 0x991B1B : 0xFFFDF5;
    [-3.1, -1.55, 0, 1.55, 3.1].forEach((px) => {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 2.2, 8), new THREE.MeshToonMaterial({ color: colColor }));
      col.position.set(px, 1.1, -4.6);
      const cap = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.18, 0.54), new THREE.MeshToonMaterial({ color: 0xFACC15 }));
      cap.position.set(px, 2.25, -4.6);
      this.envGroup.add(col, cap);
    });
    const beam = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.3, 0.65), new THREE.MeshToonMaterial({ color: scroll ? 0x78350F : 0xFFFDF5 }));
    beam.position.set(0, 2.46, -4.6);
    this.envGroup.add(beam);

    // 9개 컴팩트 대기실 발판
    LOUNGE_SLOTS.forEach((slot) => {
      const tile = new THREE.Mesh(
        new THREE.CylinderGeometry(0.48, 0.54, 0.05, 20),
        new THREE.MeshToonMaterial({ color: scroll ? 0xF3E6CC : 0xFEF9E7 })
      );
      tile.position.set(slot.x, 0.02, slot.z);
      this.envGroup.add(tile);
    });
  }

  _initFallback2D() {
    const cvs = document.createElement('canvas');
    cvs.width = 440;
    cvs.height = 460;
    cvs.className = 'mrg-fallback-canvas';
    this.container.appendChild(cvs);
    this.fallbackCanvas = cvs;
    this.fallbackCtx = cvs.getContext('2d');
    this.fx = new Merge3DFx(null, null, this.overlayLayer);
    this._bindEvents(cvs);
  }

  _worldTo2D(wx, wz) {
    return { x: 220 + wx * 78, y: 230 + wz * 64 };
  }

  _2DToWorld(px, py) {
    return { x: (px - 220) / 78, z: (py - 230) / 64 };
  }

  setTheme(themeId) {
    this.theme = themeId === 'scroll' ? 'scroll' : 'olympus';
    if (this.is3D) this._buildRoomEnv();
  }

  setHeroes(heroesList, state) {
    const THREE = this.THREE;
    this.stateRef = state;
    this.drag = null;
    this.externalHoverUid = null;
    this._hideStatusBadge();

    if (this.is3D && this.actorsGroup) {
      while (this.actorsGroup.children.length > 0) {
        const ch = this.actorsGroup.children.pop();
        this.actorsGroup.remove(ch);
        disposeObject3D(ch);
      }
    }
    this.entries = [];

    const slice = (heroesList || []).slice(0, 9);
    slice.forEach((hero, idx) => {
      const slot = LOUNGE_SLOTS[idx];
      const meta = HERO_MAP[hero.heroId];
      const g = GRADE_MAP[hero.grade];

      if (this.is3D) {
        const unitLike = {
          uid: hero.uid,
          side: 'ally',
          meta,
          grade: hero.grade,
          level: hero.level,
          role: meta.role,
          skill: meta.skill,
          mythEquips: resolveHeroEquips(hero, state),
          x: slot.x,
          z: slot.z,
          hp: 100,
          maxHp: 100
        };
        const actor = buildHeroActor3D(THREE, this.CuteChibiHeroRig, unitLike);
        if (actor.hud) {
          actor.root.remove(actor.hud);
          disposeObject3D(actor.hud);
        }
        if (actor.hitMesh) {
          actor.root.remove(actor.hitMesh);
          disposeObject3D(actor.hitMesh);
        }

        const label = createLoungeLabelSprite(THREE, hero, state);
        actor.root.add(label);

        // 컴팩트 3D 영웅 크기 (0.46) — 9명이 겹침·잘림 없이 한눈에 보임
        if (actor.rig && actor.rig.root) {
          actor.rig.root.scale.setScalar(0.46);
          actor.rig.root.rotation.y = 0;
        }

        const ring = new THREE.Mesh(
          new THREE.TorusGeometry(0.50, 0.055, 8, 26),
          new THREE.MeshBasicMaterial({ color: g.hex })
        );
        ring.rotation.x = Math.PI / 2;
        ring.position.y = 0.06;
        actor.root.add(ring);

        const hitMesh = new THREE.Mesh(
          new THREE.CylinderGeometry(0.62, 0.62, 1.55, 10),
          new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
        );
        hitMesh.position.y = 0.78;
        hitMesh.userData.loungeUid = hero.uid;
        actor.root.add(hitMesh);

        actor.root.position.set(slot.x, 0, slot.z);
        this.actorsGroup.add(actor.root);

        this.entries.push({
          uid: hero.uid,
          hero,
          meta,
          grade: g,
          slotIdx: idx,
          baseX: slot.x,
          baseZ: slot.z,
          curX: slot.x,
          curZ: slot.z,
          root: actor.root,
          rig: actor.rig,
          aura: actor.aura,
          ring,
          hitMesh,
          phase: idx * 0.9
        });
      } else {
        this.entries.push({
          uid: hero.uid,
          hero,
          meta,
          grade: g,
          slotIdx: idx,
          baseX: slot.x,
          baseZ: slot.z,
          curX: slot.x,
          curZ: slot.z,
          phase: idx * 0.9
        });
      }
    });
  }

  /**
   * 외부(플로팅 물약 드래그 등)에서 화면 좌표로 가장 가까운 3D 영웅을 탐색
   */
  hitTestHeroAtScreen(clientX, clientY) {
    const direct = this._pickEntryAt(clientX, clientY);
    if (direct) return direct.hero;
    const gp = this._screenToGround(clientX, clientY);
    if (!gp) return null;
    let best = null, bestD = 1.05;
    for (const en of this.entries) {
      const d = Math.hypot(en.baseX - gp.x, en.baseZ - gp.z);
      if (d < bestD) { bestD = d; best = en.hero; }
    }
    return best;
  }

  setExternalHover(heroUid, mode, labelText) {
    this.externalHoverUid = heroUid || null;
    this.externalHoverMode = mode || 'none';
    if (labelText) this._showStatusBadge(labelText, mode);
    else this._hideStatusBadge();
  }

  _evaluateInteraction(srcHero, dstHero) {
    if (!srcHero || !dstHero || srcHero.uid === dstHero.uid) return { mode: 'none' };

    if (srcHero.grade === dstHero.grade && srcHero.level >= 5 && dstHero.level >= 5) {
      const cA = canUseAsMaterial(srcHero, 'merge', { allowParty: true });
      const cB = canUseAsMaterial(dstHero, 'merge', { allowParty: true });
      if (cA.ok && cB.ok) {
        return { mode: 'merge', label: '✨ 합성 가능! 놓으면 합체!' };
      }
      const reason = !cA.ok ? cA.reason : cB.reason;
      return { mode: 'blocked', label: `합성 불가 (${reason})` };
    }

    const remainExp = getRemainingExpToMax(dstHero);
    if (remainExp <= 0) {
      return {
        mode: 'blocked',
        label: dstHero.grade === 'mythic' ? '최대 레벨(Lv.20)이에요!' : 'Lv.5 최대 레벨! 같은 등급 Lv.5끼리 합성해요!'
      };
    }

    const feedChk = canUseAsMaterial(srcHero, 'feed');
    if (!feedChk.ok) {
      return { mode: 'blocked', label: `재료 불가 (${feedChk.reason})` };
    }

    const prev = previewFeedResult(dstHero.uid, srcHero.uid);
    const lvTxt = prev && prev.leveledUp ? `Lv.${prev.beforeLevel}→Lv.${prev.afterLevel}!` : `+${prev ? prev.expGain : 0} EXP`;
    return { mode: 'feed', label: `🧪 경험치 먹이기! (${lvTxt})` };
  }

  _showStatusBadge(text, mode) {
    if (!this.statusBadge) return;
    this.statusBadge.textContent = text;
    this.statusBadge.className = `mrg-lounge-drag-pill is-show is-${mode || 'info'}`;
  }

  _hideStatusBadge() {
    if (!this.statusBadge) return;
    this.statusBadge.className = 'mrg-lounge-drag-pill';
  }

  _screenToGround(clientX, clientY) {
    if (this.is3D) {
      const rect = this.renderer.domElement.getBoundingClientRect();
      if (clientX < rect.left || clientX > rect.right || clientY < rect.top || clientY > rect.bottom) return null;
      const ndc = new this.THREE.Vector2(
        ((clientX - rect.left) / rect.width) * 2 - 1,
        -((clientY - rect.top) / rect.height) * 2 + 1
      );
      this.raycaster.setFromCamera(ndc, this.camera);
      const hitPt = new this.THREE.Vector3();
      if (this.raycaster.ray.intersectPlane(this.groundPlane, hitPt)) {
        return { x: Math.max(-3.0, Math.min(3.0, hitPt.x)), z: Math.max(-3.0, Math.min(3.2, hitPt.z)) };
      }
      return null;
    }
    const rect = this.fallbackCanvas.getBoundingClientRect();
    const px = ((clientX - rect.left) / rect.width) * this.fallbackCanvas.width;
    const py = ((clientY - rect.top) / rect.height) * this.fallbackCanvas.height;
    return this._2DToWorld(px, py);
  }

  _pickEntryAt(clientX, clientY) {
    if (this.is3D) {
      const rect = this.renderer.domElement.getBoundingClientRect();
      if (clientX < rect.left || clientX > rect.right || clientY < rect.top || clientY > rect.bottom) return null;
      const ndc = new this.THREE.Vector2(
        ((clientX - rect.left) / rect.width) * 2 - 1,
        -((clientY - rect.top) / rect.height) * 2 + 1
      );
      this.raycaster.setFromCamera(ndc, this.camera);
      const hitMeshes = this.entries.map((en) => en.hitMesh).filter(Boolean);
      const hits = this.raycaster.intersectObjects(hitMeshes, false);
      if (hits.length > 0) {
        const uid = hits[0].object.userData.loungeUid;
        return this.entries.find((en) => en.uid === uid) || null;
      }
      return null;
    }
    const rect = this.fallbackCanvas.getBoundingClientRect();
    const px = ((clientX - rect.left) / rect.width) * this.fallbackCanvas.width;
    const py = ((clientY - rect.top) / rect.height) * this.fallbackCanvas.height;
    let best = null, bestD = 38;
    this.entries.forEach((en) => {
      const pt = this._worldTo2D(en.curX, en.curZ);
      const d = Math.hypot(px - pt.x, py - pt.y);
      if (d < bestD) { bestD = d; best = en; }
    });
    return best;
  }

  _bindEvents(dom) {
    dom.style.touchAction = 'none';

    this._onPointerDown = (e) => {
      if (this.cinematicLock) return;
      const entry = this._pickEntryAt(e.clientX, e.clientY);
      if (!entry) return;
      try { dom.setPointerCapture(e.pointerId); } catch (_) {}
      this.drag = {
        entry,
        pointerId: e.pointerId,
        startX: e.clientX,
        startY: e.clientY,
        dragging: false,
        hoverEntry: null,
        hoverResult: { mode: 'none' }
      };
    };

    this._onPointerMove = (e) => {
      if (!this.drag || e.pointerId !== this.drag.pointerId) return;
      const distPx = Math.hypot(e.clientX - this.drag.startX, e.clientY - this.drag.startY);
      if (!this.drag.dragging && distPx > 12) {
        this.drag.dragging = true;
        mergeSfx.pop();
        this._showStatusBadge('다른 영웅 위에 놓아 합성하거나 경험치를 먹여요!', 'info');
      }
      if (!this.drag.dragging) return;

      const gp = this._screenToGround(e.clientX, e.clientY);
      if (!gp) return;
      this.drag.entry.curX = gp.x;
      this.drag.entry.curZ = gp.z;

      let nearest = null;
      let bestD = 1.05;
      for (const other of this.entries) {
        if (other.uid === this.drag.entry.uid) continue;
        const d = Math.hypot(other.baseX - gp.x, other.baseZ - gp.z);
        if (d < bestD) { bestD = d; nearest = other; }
      }
      this.drag.hoverEntry = nearest;
      if (nearest) {
        const evalRes = this._evaluateInteraction(this.drag.entry.hero, nearest.hero);
        this.drag.hoverResult = evalRes;
        this._showStatusBadge(evalRes.label, evalRes.mode);
      } else {
        this.drag.hoverResult = { mode: 'none' };
        this._showStatusBadge('다른 영웅 위에 놓아 합성하거나 경험치를 먹여요!', 'info');
      }
    };

    this._onPointerUp = (e) => {
      if (!this.drag || e.pointerId !== this.drag.pointerId) return;
      try { dom.releasePointerCapture(e.pointerId); } catch (_) {}
      const d = this.drag;
      this.drag = null;
      this._hideStatusBadge();

      d.entry.curX = d.entry.baseX;
      d.entry.curZ = d.entry.baseZ;

      if (!d.dragging) {
        if (this.cb.onTapHero) this.cb.onTapHero(d.entry.uid);
        return;
      }

      if (d.hoverEntry) {
        const res = d.hoverResult;
        if (res.mode === 'merge' && this.cb.onDropMerge) {
          this.cb.onDropMerge(d.entry.uid, d.hoverEntry.uid);
        } else if (res.mode === 'feed' && this.cb.onDropFeed) {
          this.cb.onDropFeed(d.hoverEntry.uid, d.entry.uid);
        } else if (res.mode === 'blocked' && this.cb.onDropBlocked) {
          this.cb.onDropBlocked(res.label);
        }
      }
    };

    dom.addEventListener('pointerdown', this._onPointerDown);
    dom.addEventListener('pointermove', this._onPointerMove);
    dom.addEventListener('pointerup', this._onPointerUp);
    dom.addEventListener('pointercancel', this._onPointerUp);

    this._onResize = () => {
      if (!this.is3D || !this.renderer || !this.camera || this.disposed) return;
      const w = Math.max(260, this.container.clientWidth || 400);
      const h = Math.max(240, this.container.clientHeight || 400);
      this.renderer.setSize(w, h);
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
    };
    window.addEventListener('resize', this._onResize);
  }

  /**
   * 3D 합성 빛기둥·축포 이펙트 후 -> 사진(일러스트 카드) 확인 모달로 자연스럽게 연결
   */
  playMergeFlash(gradeId, onComplete) {
    this.cinematicLock = true;
    const g = GRADE_MAP[gradeId] || GRADE_MAP.common;
    mergeSfx.summon();
    burstCelebrationConfetti('big');

    if (!this.is3D) {
      setTimeout(() => {
        this.cinematicLock = false;
        if (onComplete) onComplete();
      }, 650);
      return;
    }

    const THREE = this.THREE;
    this.fx.spawnRing(0, 0.1, g.hex, 3.8, 0.75);
    this.fx.spawnRing(0, 0.1, 0xFACC15, 2.8, 0.65);
    this.fx.spawnSparkBurst(0, 1.0, 0.1, g.hex, 24);
    this.fx.spawnSparkBurst(0, 1.3, 0.1, 0xFACC15, 16);

    const beam = new THREE.Mesh(
      new THREE.CylinderGeometry(0.95, 1.25, 6.8, 20, 1, true),
      new THREE.MeshBasicMaterial({
        color: g.hex,
        transparent: true,
        opacity: 0.55,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      })
    );
    beam.position.set(0, 3.3, 0.1);
    this.scene.add(beam);

    if (window.gsap) {
      window.gsap.to(beam.material, { opacity: 0, duration: 0.85, ease: 'power2.out' });
    }

    setTimeout(() => {
      if (this.disposed) return;
      this.scene.remove(beam);
      disposeObject3D(beam);
      this.cinematicLock = false;
      if (onComplete) onComplete();
    }, 850);
  }

  playFeedEffect(targetUid, leveledUp) {
    const entry = this.entries.find((e) => e.uid === targetUid);
    mergeSfx.coin();
    if (leveledUp) burstCelebrationConfetti('normal');
    if (!entry) return;

    if (this.is3D) {
      this.fx.spawnRing(entry.baseX, entry.baseZ, leveledUp ? 0xFACC15 : 0x10B981, 1.9, 0.62);
      this.fx.spawnSparkBurst(entry.baseX, 0.9, entry.baseZ, leveledUp ? 0xFACC15 : 0x34D399, leveledUp ? 18 : 10);
      if (entry.rig && typeof entry.rig.playAnim === 'function') entry.rig.playAnim('cheer', 0.9);
      const pt = this._projectScreen(entry.baseX, 1.4, entry.baseZ);
      this.fx.spawnDamagePop(pt.x, pt.y, leveledUp ? `LEVEL UP! Lv.${entry.hero.level}` : 'EXP UP!', {
        big: true,
        color: leveledUp ? '#fde047' : '#34d399'
      });
    }
  }

  _projectScreen(wx, wy, wz) {
    if (this.is3D && this.camera) {
      const v = new this.THREE.Vector3(wx, wy, wz);
      v.project(this.camera);
      const w = this.container.clientWidth || 400;
      const h = this.container.clientHeight || 400;
      return { x: (v.x * 0.5 + 0.5) * w, y: (-v.y * 0.5 + 0.5) * h };
    }
    const pt = this._worldTo2D(wx, wz);
    return { x: pt.x, y: pt.y - 20 };
  }

  _loop(ts) {
    if (this.disposed) return;
    const dt = Math.min(0.05, Math.max(0.001, (ts - this.lastTs) / 1000));
    this.lastTs = ts;
    const elapsed = ts * 0.001;

    if (this.is3D) this._render3D(dt, elapsed);
    else this._renderFallback2D(dt, elapsed);

    this.rafId = requestAnimationFrame((t) => this._loop(t));
  }

  _render3D(dt, elapsed) {
    this.fx.update(dt);

    const draggedUid = this.drag && this.drag.dragging ? this.drag.entry.uid : null;
    const hoverUid = (this.drag && this.drag.hoverEntry ? this.drag.hoverEntry.uid : null) || this.externalHoverUid;
    const hoverMode = (this.drag && this.drag.hoverEntry ? this.drag.hoverResult.mode : null) || this.externalHoverMode;

    for (const en of this.entries) {
      const isDragged = en.uid === draggedUid;
      const isHovered = en.uid === hoverUid;

      if (en.rig && typeof en.rig.update === 'function') en.rig.update(dt);
      if (en.aura) en.aura.rotation.y += dt * 1.4;

      const targetY = isDragged ? 0.85 : Math.abs(Math.sin(elapsed * 2.4 + en.phase)) * 0.06;
      en.root.position.x += (en.curX - en.root.position.x) * Math.min(1, dt * 18);
      en.root.position.z += (en.curZ - en.root.position.z) * Math.min(1, dt * 18);
      en.root.position.y += (targetY - en.root.position.y) * Math.min(1, dt * 16);

      if (en.ring) {
        if (isDragged) {
          en.ring.material.color.setHex(0xFACC15);
          en.ring.scale.setScalar(1.22);
        } else if (isHovered) {
          const col = hoverMode === 'merge' ? 0xFACC15 : (hoverMode === 'feed' ? 0x10B981 : 0xEF4444);
          en.ring.material.color.setHex(col);
          en.ring.scale.setScalar(1.26 + Math.sin(elapsed * 12) * 0.08);
        } else {
          en.ring.material.color.setHex(en.grade.hex);
          en.ring.scale.setScalar(1.0);
        }
      }
    }

    const bx = this.drag && this.drag.dragging ? 0 : Math.sin(elapsed * 0.45) * 0.14;
    this.camera.position.set(bx, 10.2, 9.6);
    this.camera.lookAt(0, 0.2, 0.15);
    this.renderer.render(this.scene, this.camera);
  }

  _renderFallback2D(dt, elapsed) {
    const ctx = this.fallbackCtx;
    if (!ctx) return;
    this.fx.update(dt);
    const w = this.fallbackCanvas.width, h = this.fallbackCanvas.height;
    ctx.clearRect(0, 0, w, h);

    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, this.theme === 'scroll' ? '#fde68a' : '#bae6fd');
    g.addColorStop(1, this.theme === 'scroll' ? '#e8cfa4' : '#fffbeb');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    const draggedUid = this.drag && this.drag.dragging ? this.drag.entry.uid : null;
    const hoverUid = (this.drag && this.drag.hoverEntry ? this.drag.hoverEntry.uid : null) || this.externalHoverUid;
    const hoverMode = (this.drag && this.drag.hoverEntry ? this.drag.hoverResult.mode : null) || this.externalHoverMode;

    LOUNGE_SLOTS.forEach((slot) => {
      const pt = this._worldTo2D(slot.x, slot.z);
      ctx.fillStyle = 'rgba(255, 253, 245, 0.72)';
      ctx.strokeStyle = 'rgba(217, 155, 38, 0.45)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(pt.x, pt.y + 10, 28, 14, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });

    const sorted = [...this.entries].sort((a, b) => (a.uid === draggedUid ? 1 : (b.uid === draggedUid ? -1 : a.curZ - b.curZ)));
    sorted.forEach((en) => {
      const pt = this._worldTo2D(en.curX, en.curZ);
      const isDrag = en.uid === draggedUid;
      const isHov = en.uid === hoverUid;
      const dy = isDrag ? -16 : Math.sin(elapsed * 3 + en.phase) * 2;

      ctx.fillStyle = en.meta.colors[0];
      ctx.beginPath();
      ctx.arc(pt.x, pt.y + dy, isDrag ? 22 : 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = isHov ? (hoverMode === 'merge' ? '#facc15' : (hoverMode === 'feed' ? '#10b981' : '#ef4444')) : en.grade.color;
      ctx.lineWidth = isHov || isDrag ? 4 : 2.5;
      ctx.stroke();

      ctx.font = '900 10.5px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#0f172a';
      ctx.fillText(`[${en.grade.name}] ${en.meta.name} Lv.${en.hero.level}`, pt.x, pt.y + dy - 24);
    });
  }

  dispose() {
    this.disposed = true;
    if (this.rafId) cancelAnimationFrame(this.rafId);
    if (this._onResize) window.removeEventListener('resize', this._onResize);
    const dom = this.is3D ? (this.renderer && this.renderer.domElement) : this.fallbackCanvas;
    if (dom && this._onPointerDown) {
      dom.removeEventListener('pointerdown', this._onPointerDown);
      dom.removeEventListener('pointermove', this._onPointerMove);
      dom.removeEventListener('pointerup', this._onPointerUp);
      dom.removeEventListener('pointercancel', this._onPointerUp);
    }
    if (this.fx) this.fx.clearAll();
    if (this.scene) disposeObject3D(this.scene);
    if (this.renderer) { this.renderer.dispose(); this.renderer = null; }
    this.entries = [];
  }
}
