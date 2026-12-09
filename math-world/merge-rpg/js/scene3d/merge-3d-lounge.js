/**
 * merge-rpg/js/scene3d/merge-3d-lounge.js
 * 3D 영웅 대기실 (Pointer Events 드래그앤드롭 합성 · 경험치 먹이기 · 짠! 3D 등장 연출)
 * - 최대 9명(3×3)씩 쾌적한 3D 대기실 배치 (페이지 전환 지원 · 단일 WebGL 컨텍스트 유지)
 * - math-world 통합/단독(상위 assets 존재) 시 Three.js + CuteChibiHeroRig 풀 3D, 없으면 2D 자동 폴백
 */
import { GRADE_MAP, ROLES } from '../data/merge-config.js?v=20261209g';
import { HERO_MAP } from '../data/merge-heroes.js?v=20261209g';
import { EQUIP_CATALOG_MAP } from '../data/merge-catalog.js?v=20261209g';
import { canUseAsMaterial, getRemainingExpToMax, previewFeedResult, isInParty } from '../core/merge-roster.js?v=20261209g';
import { buildHeroActor3D, disposeObject3D } from './merge-3d-actors.js?v=20261209g';
import { Merge3DFx, mergeSfx, burstCelebrationConfetti } from './merge-3d-fx.js?v=20261209g';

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

// 3×3 3D 대기실 타일 좌표 (세로 모바일 화면에 딱 맞게 중앙 배치)
const LOUNGE_SLOTS = [
  { x: -1.85, z: -1.65 }, { x: 0.0, z: -1.65 }, { x: 1.85, z: -1.65 },
  { x: -1.85, z:  0.10 }, { x: 0.0, z:  0.10 }, { x: 1.85, z:  0.10 },
  { x: -1.85, z:  1.85 }, { x: 0.0, z:  1.85 }, { x: 1.85, z:  1.85 }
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

  // 따뜻한 대리석/바닥 격자 타일
  ctx.strokeStyle = scroll ? 'rgba(138, 86, 36, 0.2)' : 'rgba(202, 152, 52, 0.22)';
  ctx.lineWidth = 3;
  for (let i = 0; i <= 8; i++) {
    const p = i * 64;
    ctx.beginPath(); ctx.moveTo(p, 0); ctx.lineTo(p, 512); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, p); ctx.lineTo(512, p); ctx.stroke();
  }

  // 중앙 황금 장식 원
  ctx.strokeStyle = scroll ? 'rgba(185, 28, 28, 0.35)' : 'rgba(217, 119, 6, 0.38)';
  ctx.lineWidth = 7;
  ctx.beginPath(); ctx.arc(256, 256, 178, 0, Math.PI * 2); ctx.stroke();

  const tex = new THREE.CanvasTexture(cvs);
  if (THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createLoungeLabelSprite(THREE, hero, state) {
  const cvs = document.createElement('canvas');
  cvs.width = 256;
  cvs.height = 96;
  const ctx = cvs.getContext('2d');
  const meta = HERO_MAP[hero.heroId];
  const g = GRADE_MAP[hero.grade];
  const partyIdx = state.party.indexOf(hero.uid);

  ctx.clearRect(0, 0, 256, 96);
  // 둥근 배지 배경
  ctx.fillStyle = 'rgba(15, 23, 42, 0.78)';
  ctx.beginPath();
  ctx.roundRect(14, 6, 228, 82, 18);
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = g.color;
  ctx.stroke();

  // 이름 + 출전/잠금 태그
  ctx.font = '900 24px "Jua","Noto Sans KR",sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffffff';
  const prefix = partyIdx !== -1 ? `[${['앞', '중', '뒤'][partyIdx]}] ` : (hero.locked ? '🔒 ' : '');
  ctx.fillText(prefix + meta.name, 128, 32);

  // 별(★) 레벨 표시
  const stars = Math.min(5, hero.level);
  const starTxt = '★'.repeat(stars) + '☆'.repeat(Math.max(0, 5 - stars)) + (hero.level > 5 ? `+${hero.level - 5}` : '');
  ctx.font = '900 22px sans-serif';
  ctx.fillStyle = hero.level >= 5 ? '#fde047' : '#fbbf24';
  ctx.fillText(starTxt, 128, 65);

  const tex = new THREE.CanvasTexture(cvs);
  if (THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false }));
  sprite.scale.set(1.52, 0.56, 1);
  sprite.position.set(0, 1.62, 0);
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
    this.bannerEl = null;

    this.fallbackCanvas = null;
    this.fallbackCtx = null;

    this.theme = 'olympus';
    this.entries = []; // { uid, hero, slotIdx, baseX, baseZ, root, rig, ring, hitMesh, aura, phase }
    this.stateRef = null;

    // Drag state
    this.drag = null; // { entry, pointerId, startX, startY, dragging, hoverEntry, hoverResult }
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

    this.bannerEl = document.createElement('div');
    this.bannerEl.className = 'mrg-lounge-ta-da';
    this.overlayLayer.appendChild(this.bannerEl);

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
    this.camera = new THREE.PerspectiveCamera(42, w / h, 0.1, 80);
    this.camera.position.set(0, 7.8, 7.6);
    this.camera.lookAt(0, 0.3, 0.1);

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

    // 대기실 바닥
    const floorTex = makeLoungeFloorTex(THREE, this.theme);
    const floor = new THREE.Mesh(
      new THREE.CylinderGeometry(4.5, 4.7, 0.3, 36),
      new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.5 })
    );
    floor.position.set(0, -0.15, 0.1);
    floor.receiveShadow = true;
    this.envGroup.add(floor);

    const rim = new THREE.Mesh(
      new THREE.TorusGeometry(4.55, 0.14, 10, 40),
      new THREE.MeshToonMaterial({ color: scroll ? 0xB45309 : 0xF59E0B })
    );
    rim.rotation.x = Math.PI / 2;
    rim.position.set(0, 0.02, 0.1);
    this.envGroup.add(rim);

    // 뒤쪽 난간 기둥 & 장식 나무
    const colColor = scroll ? 0x991B1B : 0xFFFDF5;
    const capColor = 0xFACC15;
    [-3.1, -1.55, 0, 1.55, 3.1].forEach((px) => {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 2.2, 8), new THREE.MeshToonMaterial({ color: colColor }));
      col.position.set(px, 1.1, -3.5);
      const cap = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.18, 0.54), new THREE.MeshToonMaterial({ color: capColor }));
      cap.position.set(px, 2.25, -3.5);
      this.envGroup.add(col, cap);
    });
    const beam = new THREE.Mesh(new THREE.BoxGeometry(7.0, 0.3, 0.65), new THREE.MeshToonMaterial({ color: scroll ? 0x78350F : 0xFFFDF5 }));
    beam.position.set(0, 2.46, -3.5);
    this.envGroup.add(beam);

    // 9개 대기실 발판 베이스 (항상 은은하게 보여 자리 감각 제공)
    LOUNGE_SLOTS.forEach((slot) => {
      const tile = new THREE.Mesh(
        new THREE.CylinderGeometry(0.62, 0.68, 0.05, 20),
        new THREE.MeshToonMaterial({ color: scroll ? 0xF3E6CC : 0xFEF9E7 })
      );
      tile.position.set(slot.x, 0.02, slot.z);
      this.envGroup.add(tile);
    });
  }

  _initFallback2D() {
    const cvs = document.createElement('canvas');
    cvs.width = 440;
    cvs.height = 420;
    cvs.className = 'mrg-fallback-canvas';
    this.container.appendChild(cvs);
    this.fallbackCanvas = cvs;
    this.fallbackCtx = cvs.getContext('2d');
    this.fx = new Merge3DFx(null, null, this.overlayLayer);
    this._bindEvents(cvs);
  }

  _worldTo2D(wx, wz) {
    return { x: 220 + wx * 72, y: 205 + wz * 64 };
  }

  _2DToWorld(px, py) {
    return { x: (px - 220) / 72, z: (py - 205) / 64 };
  }

  setTheme(themeId) {
    this.theme = themeId === 'scroll' ? 'scroll' : 'olympus';
    if (this.is3D) this._buildRoomEnv();
  }

  setHeroes(heroesList, state) {
    const THREE = this.THREE;
    this.stateRef = state;
    this.drag = null;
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
        const actor = buildHeroActor3D(this.THREE, this.CuteChibiHeroRig, unitLike);
        // 기존 전투용 HP바 제거 후 대기실 전용 이름+별 라벨로 교체
        if (actor.hud) {
          actor.root.remove(actor.hud);
          disposeObject3D(actor.hud);
        }
        const label = createLoungeLabelSprite(this.THREE, hero, state);
        actor.root.add(label);

        // 대기실에서는 카메라 정면(+Z)을 바라보고 귀여운 대기 모션
        if (actor.rig && actor.rig.root) {
          actor.rig.root.scale.setScalar(0.68);
          actor.rig.root.rotation.y = 0;
        }

        // 바닥 등급 링 (드래그 시 하이라이트용)
        const ring = new THREE.Mesh(
          new THREE.TorusGeometry(0.66, 0.065, 8, 28),
          new THREE.MeshBasicMaterial({ color: g.hex })
        );
        ring.rotation.x = Math.PI / 2;
        ring.position.y = 0.07;
        actor.root.add(ring);

        // 넉넉한 터치 히트 실린더 (미취학 아이 손가락 터치 최적화)
        const hitMesh = new THREE.Mesh(
          new THREE.CylinderGeometry(0.72, 0.72, 1.85, 12),
          new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
        );
        hitMesh.position.y = 0.9;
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
   * 드래그 중인 영웅(src)을 대상 영웅(dst) 위에 올렸을 때 합성 / 경험치 가능 여부 판정
   */
  _evaluateInteraction(srcHero, dstHero) {
    if (!srcHero || !dstHero || srcHero.uid === dstHero.uid) return { mode: 'none' };

    // 1순위: 같은 등급 + 둘 다 Lv.5 (신화/잠금 제외) → 합성!
    if (srcHero.grade === dstHero.grade && srcHero.level >= 5 && dstHero.level >= 5) {
      const cA = canUseAsMaterial(srcHero, 'merge', { allowParty: true });
      const cB = canUseAsMaterial(dstHero, 'merge', { allowParty: true });
      if (cA.ok && cB.ok) {
        return { mode: 'merge', label: '✨ 합성 가능! 놓으면 합체!' };
      }
      const reason = !cA.ok ? cA.reason : cB.reason;
      return { mode: 'blocked', label: `합성 불가 (${reason})` };
    }

    // 2순위: 대상 영웅이 최대 레벨 미만이면 → 경험치 먹이기!
    const remainExp = getRemainingExpToMax(dstHero);
    if (remainExp <= 0) {
      return {
        mode: 'blocked',
        label: dstHero.grade === 'mythic' ? '최대 레벨(Lv.20)이에요!' : '★5 최대 레벨! 같은 등급 ★5끼리 합성해요!'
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
      const ndc = new this.THREE.Vector2(
        ((clientX - rect.left) / rect.width) * 2 - 1,
        -((clientY - rect.top) / rect.height) * 2 + 1
      );
      this.raycaster.setFromCamera(ndc, this.camera);
      const hitPt = new this.THREE.Vector3();
      if (this.raycaster.ray.intersectPlane(this.groundPlane, hitPt)) {
        return { x: Math.max(-3.2, Math.min(3.2, hitPt.x)), z: Math.max(-2.7, Math.min(2.8, hitPt.z)) };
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
    let best = null, bestD = 42;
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

      // 가장 가까운 다른 영웅 탐색 (자석 스냅 반경 1.15)
      let nearest = null;
      let bestD = 1.15;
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

      // 원위치 복귀
      d.entry.curX = d.entry.baseX;
      d.entry.curZ = d.entry.baseZ;

      if (!d.dragging) {
        // 짧은 탭 → 영웅 상세(장비·물약·출전·잠금) 열기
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
   * 3D 합체 "짠!" 등장 시네마틱 → 완료 후 대기실 슬롯으로 자연스럽게 안착
   */
  playMergeEmergence(newHeroInstance, state, onComplete) {
    this.cinematicLock = true;
    const meta = HERO_MAP[newHeroInstance.heroId];
    const g = GRADE_MAP[newHeroInstance.grade];

    mergeSfx.summon();
    burstCelebrationConfetti('big');

    // 상단 "짠!" 축하 배너 표시
    if (this.bannerEl) {
      this.bannerEl.innerHTML = `
        <span class="mrg-tada-grade" style="background:${g.color}">${g.name}</span>
        <strong>짠! ${meta.name} 등장!</strong>
      `;
      this.bannerEl.classList.add('is-show');
    }

    if (!this.is3D) {
      setTimeout(() => {
        if (this.bannerEl) this.bannerEl.classList.remove('is-show');
        this.cinematicLock = false;
        if (onComplete) onComplete();
      }, 1700);
      return;
    }

    // 3D 빛기둥 + 신규 영웅 중앙 짠! 등장 + 회전·환호 → 대기실 안착
    const THREE = this.THREE;
    this.fx.spawnRing(0, 0.1, g.hex, 3.6, 0.9);
    this.fx.spawnRing(0, 0.1, 0xFACC15, 2.8, 0.7);
    this.fx.spawnSparkBurst(0, 1.1, 0.1, g.hex, 22);
    this.fx.spawnSparkBurst(0, 1.3, 0.1, 0xFACC15, 16);

    const beam = new THREE.Mesh(
      new THREE.CylinderGeometry(1.05, 1.25, 6.5, 20, 1, true),
      new THREE.MeshBasicMaterial({
        color: g.hex,
        transparent: true,
        opacity: 0.45,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      })
    );
    beam.position.set(0, 3.2, 0.1);
    this.scene.add(beam);

    const unitLike = {
      uid: newHeroInstance.uid,
      side: 'ally',
      meta,
      grade: newHeroInstance.grade,
      level: newHeroInstance.level,
      role: meta.role,
      skill: meta.skill,
      mythEquips: resolveHeroEquips(newHeroInstance, state),
      x: 0,
      z: 0.1,
      hp: 100,
      maxHp: 100
    };
    const starActor = buildHeroActor3D(THREE, this.CuteChibiHeroRig, unitLike);
    if (starActor.hud) { starActor.root.remove(starActor.hud); disposeObject3D(starActor.hud); }
    if (starActor.rig && starActor.rig.root) {
      starActor.rig.root.scale.setScalar(1.05);
      starActor.rig.root.rotation.y = 0;
      if (typeof starActor.rig.playAnim === 'function') starActor.rig.playAnim('cheer', 1.5);
    }
    starActor.root.position.set(0, 2.6, 0.1);
    this.scene.add(starActor.root);

    this.cinematicObj = { starActor, beam, t: 0, dur: 1.95 };

    if (window.gsap) {
      window.gsap.to(starActor.root.position, { y: 0.12, duration: 0.55, ease: 'bounce.out' });
      window.gsap.to(beam.material, { opacity: 0, duration: 1.2, delay: 0.5 });
    } else {
      starActor.root.position.y = 0.12;
    }

    setTimeout(() => {
      if (this.disposed) return;
      if (this.bannerEl) this.bannerEl.classList.remove('is-show');
      this.scene.remove(beam);
      disposeObject3D(beam);
      this.scene.remove(starActor.root);
      disposeObject3D(starActor.root);
      this.cinematicObj = null;
      this.cinematicLock = false;
      if (onComplete) onComplete();
    }, 1950);
  }

  /**
   * 3D 경험치 먹이기 레벨업 반짝 연출
   */
  playFeedEffect(targetUid, leveledUp) {
    const entry = this.entries.find((e) => e.uid === targetUid);
    mergeSfx.coin();
    if (leveledUp) burstCelebrationConfetti('normal');
    if (!entry) return;

    if (this.is3D) {
      this.fx.spawnRing(entry.baseX, entry.baseZ, leveledUp ? 0xFACC15 : 0x10B981, 2.0, 0.65);
      this.fx.spawnSparkBurst(entry.baseX, 1.0, entry.baseZ, leveledUp ? 0xFACC15 : 0x34D399, leveledUp ? 18 : 10);
      if (entry.rig && typeof entry.rig.playAnim === 'function') entry.rig.playAnim('cheer', 0.9);
      const pt = this._projectScreen(entry.baseX, 1.6, entry.baseZ);
      this.fx.spawnDamagePop(pt.x, pt.y, leveledUp ? 'LEVEL UP! ★' : 'EXP UP!', { big: true, color: leveledUp ? '#fde047' : '#34d399' });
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

    if (this.cinematicObj && this.cinematicObj.starActor) {
      const sa = this.cinematicObj.starActor;
      if (sa.rig && typeof sa.rig.update === 'function') sa.rig.update(dt);
      if (sa.rig && sa.rig.root) sa.rig.root.rotation.y = Math.sin(elapsed * 5.0) * 0.45;
      if (sa.aura) sa.aura.rotation.y += dt * 3.0;
    }

    const draggedUid = this.drag && this.drag.dragging ? this.drag.entry.uid : null;
    const hoverUid = this.drag && this.drag.hoverEntry ? this.drag.hoverEntry.uid : null;
    const hoverMode = this.drag && this.drag.hoverResult ? this.drag.hoverResult.mode : 'none';

    for (const en of this.entries) {
      const isDragged = en.uid === draggedUid;
      const isHovered = en.uid === hoverUid;

      if (en.rig && typeof en.rig.update === 'function') en.rig.update(dt);
      if (en.aura) en.aura.rotation.y += dt * 1.4;

      const targetY = isDragged ? 0.85 : Math.abs(Math.sin(elapsed * 2.4 + en.phase)) * 0.07;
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
          en.ring.scale.setScalar(1.25 + Math.sin(elapsed * 12) * 0.08);
        } else {
          en.ring.material.color.setHex(en.grade.hex);
          en.ring.scale.setScalar(1.0);
        }
      }
    }

    // 대기실 전체가 살아 보이도록 카메라 미세 호흡
    const bx = this.drag && this.drag.dragging ? 0 : Math.sin(elapsed * 0.5) * 0.18;
    this.camera.position.set(bx, 7.8, 7.6);
    this.camera.lookAt(0, 0.3, 0.1);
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
    const hoverUid = this.drag && this.drag.hoverEntry ? this.drag.hoverEntry.uid : null;
    const hoverMode = this.drag && this.drag.hoverResult ? this.drag.hoverResult.mode : 'none';

    LOUNGE_SLOTS.forEach((slot) => {
      const pt = this._worldTo2D(slot.x, slot.z);
      ctx.fillStyle = 'rgba(255, 253, 245, 0.72)';
      ctx.strokeStyle = 'rgba(217, 155, 38, 0.45)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(pt.x, pt.y + 12, 34, 18, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });

    const sorted = [...this.entries].sort((a, b) => (a.uid === draggedUid ? 1 : (b.uid === draggedUid ? -1 : a.curZ - b.curZ)));
    sorted.forEach((en) => {
      const pt = this._worldTo2D(en.curX, en.curZ);
      const isDrag = en.uid === draggedUid;
      const isHov = en.uid === hoverUid;
      const dy = isDrag ? -18 : Math.sin(elapsed * 3 + en.phase) * 2;

      ctx.fillStyle = en.meta.colors[0];
      ctx.beginPath();
      ctx.arc(pt.x, pt.y + dy, isDrag ? 26 : 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = isHov ? (hoverMode === 'merge' ? '#facc15' : (hoverMode === 'feed' ? '#10b981' : '#ef4444')) : en.grade.color;
      ctx.lineWidth = isHov || isDrag ? 4.5 : 3;
      ctx.stroke();

      ctx.font = '900 11px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#0f172a';
      ctx.fillText(`${en.meta.name} ★${en.hero.level}`, pt.x, pt.y + dy - 28);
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
