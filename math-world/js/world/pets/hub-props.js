/* =========================================================
   js/world/pets/hub-props.js · 허브 섬 응가·열매·보물 3D 소품 모듈
   - 일일 응가 생성/동기화/청소 FX
   - 날아가는 열매 포물선 궤적 & 착탄 콜백
   - 보물 냄새 스팟 생성/제거/발굴 FX
   ========================================================= */
import * as THREE from '../../../vendor/three.module.js';
import { toonMat, disposeObject3D } from '../three-utils.js?v=20261207l';

export const HUB_TREASURE_SPOTS = [
  { x: -6.8, z: 3.4 },
  { x: -5.4, z: -2.2 },
  { x: 6.2, z: -2.6 },
  { x: 7.0, z: 2.2 },
  { x: -2.2, z: 8.2 },
  { x: 2.6, z: 8.0 }
];

export class HubProps {
  constructor(opts = {}) {
    this.spawnBurst = typeof opts.spawnBurst === 'function' ? opts.spawnBurst : () => {};
    this.onBerryImpact = typeof opts.onBerryImpact === 'function' ? opts.onBerryImpact : () => {};
    this.onTreasureChange = typeof opts.onTreasureChange === 'function' ? opts.onTreasureChange : () => {};

    this.group = new THREE.Group();
    this.group.name = 'HubPropsGroup';

    this._poopEntries = new Map();
    this._poopsGroup = new THREE.Group();
    this._poopsGroup.name = 'HubPoopsGroup';

    this._treasureGroup = new THREE.Group();
    this._treasureGroup.name = 'HubTreasureGroup';

    this._berriesGroup = new THREE.Group();
    this._berriesGroup.name = 'HubBerriesGroup';

    this.group.add(this._poopsGroup, this._treasureGroup, this._berriesGroup);

    this._flyingBerries = [];
    this._fetchBall = null;
    this.canFindTreasure = false;
    this._treasureTimer = 12.0;
    this._activeTreasure = null;
  }

  _createPoopEntry(poopData) {
    const grp = new THREE.Group();
    grp.name = 'HubPoop_' + poopData.id;
    grp.position.set(poopData.x, 0, poopData.z);
    const brownMat = toonMat(0x92400E, { rough: 0.78 });
    const tier1 = new THREE.Mesh(new THREE.SphereGeometry(0.32, 14, 10), brownMat);
    tier1.scale.set(1.15, 0.58, 1.15); tier1.position.y = 0.16; tier1.castShadow = true;
    const tier2 = new THREE.Mesh(new THREE.SphereGeometry(0.24, 14, 10), brownMat);
    tier2.scale.set(1.08, 0.62, 1.08); tier2.position.y = 0.36; tier2.castShadow = true;
    const tier3 = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.28, 12), brownMat);
    tier3.position.y = 0.56; tier3.castShadow = true;
    const ringMat = toonMat(0xFACC15, { emissive: 0xF59E0B, emissiveIntensity: 0.75, transparent: true, opacity: 0.85 });
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.055, 8, 22), ringMat);
    ring.rotation.x = Math.PI / 2; ring.position.y = 0.05;
    const hitMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.62, 0.68, 0.9, 12),
      new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
    );
    hitMesh.position.y = 0.45;
    hitMesh.userData = { hubPetType: 'poop', poopId: poopData.id };
    grp.add(tier1, tier2, tier3, ring, hitMesh);
    this._poopsGroup.add(grp);
    return { id: poopData.id, group: grp, ring, ringMat, hitMesh };
  }

  _syncPoops(poopsList) {
    const list = Array.isArray(poopsList) ? poopsList : [];
    const activeIds = new Set();
    for (const p of list) {
      if (!p || !p.id) continue;
      activeIds.add(p.id);
      if (!this._poopEntries.has(p.id)) this._poopEntries.set(p.id, this._createPoopEntry(p));
      else this._poopEntries.get(p.id).group.position.set(p.x, 0, p.z);
    }
    for (const [id, entry] of this._poopEntries.entries()) {
      if (!activeIds.has(id)) {
        this._poopsGroup.remove(entry.group);
        disposeObject3D(entry.group);
        this._poopEntries.delete(id);
      }
    }
  }

  _spawnTreasureSpot(partnerId) {
    if (this._activeTreasure) return;
    const candidates = HUB_TREASURE_SPOTS.filter((spot) => {
      for (const p of this._poopEntries.values()) {
        if (p && p.group && Math.hypot(p.group.position.x - spot.x, p.group.position.z - spot.z) < 1.5) return false;
      }
      return true;
    });
    const pool = candidates.length ? candidates : HUB_TREASURE_SPOTS;
    const spot = pool[Math.floor(Math.random() * pool.length)];

    const grp = new THREE.Group();
    grp.name = 'HubTreasureSpot';
    grp.position.set(spot.x, 0, spot.z);
    const mound = new THREE.Mesh(new THREE.ConeGeometry(0.46, 0.34, 14), toonMat(0xD97706, { rough: 0.72, emissive: 0x92400E, emissiveIntensity: 0.25 }));
    mound.position.y = 0.17; mound.castShadow = true;
    const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 0), toonMat(0xFACC15, { emissive: 0xF59E0B, emissiveIntensity: 0.9 }));
    gem.position.y = 0.42;
    const ringMat = toonMat(0xFEF08A, { emissive: 0xFACC15, emissiveIntensity: 0.95, transparent: true, opacity: 0.88 });
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.06, 8, 24), ringMat);
    ring.rotation.x = Math.PI / 2; ring.position.y = 0.06;
    const hitMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.7, 0.75, 1.0, 12),
      new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
    );
    hitMesh.position.y = 0.5;
    hitMesh.userData = { hubPetType: 'treasure' };
    grp.add(mound, gem, ring, hitMesh);
    this._treasureGroup.add(grp);

    this._activeTreasure = { x: spot.x, z: spot.z, group: grp, gem, ring, ringMat, hitMesh, finderType: 'partner', finderId: partnerId };
    this.onTreasureChange();
  }

  _clearActiveTreasure() {
    if (!this._activeTreasure) return;
    const tr = this._activeTreasure;
    this._activeTreasure = null;
    this._treasureGroup.remove(tr.group);
    disposeObject3D(tr.group);
    this.onTreasureChange();
  }

  syncFromState(st) {
    if (!st) return;
    this.canFindTreasure = !!st.canFindTreasure;
    this._syncPoops(st.care && st.care.poops);
    if (!this.canFindTreasure && this._activeTreasure) this._clearActiveTreasure();
  }

  setVisible(flag) {
    const show = !!flag;
    this._poopsGroup.visible = show;
    this._treasureGroup.visible = show;
  }

  hasPartnerTreasure() { return !!(this._activeTreasure && this._activeTreasure.finderType === 'partner'); }

  getRaycastTargets() {
    const list = [];
    if (this._activeTreasure && this._activeTreasure.hitMesh && this._activeTreasure.group.visible) list.push(this._activeTreasure.hitMesh);
    for (const entry of this._poopEntries.values()) {
      if (entry && entry.hitMesh && entry.group.visible) list.push(entry.hitMesh);
    }
    return list;
  }

  _createCakeMesh() {
    const grp = new THREE.Group();
    const layers = [
      { y: -0.07, r: 0.25, h: 0.08, c: 0xF472B6 },
      { y: 0.01, r: 0.23, h: 0.08, c: 0xFACC15 },
      { y: 0.09, r: 0.21, h: 0.08, c: 0x38BDF8 }
    ];
    for (const l of layers) {
      const m = new THREE.Mesh(new THREE.CylinderGeometry(l.r, l.r, l.h, 14), toonMat(l.c, { emissive: l.c, emissiveIntensity: 0.22 }));
      m.position.y = l.y;
      grp.add(m);
    }
    const cream = new THREE.Mesh(new THREE.CylinderGeometry(0.215, 0.215, 0.04, 14), toonMat(0xFFFDF7, { emissive: 0xFFFFFF, emissiveIntensity: 0.18 }));
    cream.position.y = 0.145;
    const berry = new THREE.Mesh(new THREE.SphereGeometry(0.065, 10, 8), toonMat(0xEF4444, { emissive: 0xDC2626, emissiveIntensity: 0.35 }));
    berry.position.y = 0.21;
    grp.add(cream, berry);
    return grp;
  }

  playFeedReaction(kind, growthTierUp, launchWorldPos, ctx = {}) {
    const isCake = kind === 'cake';
    const isGolden = kind === 'golden';
    let berryMesh;
    if (isCake) {
      berryMesh = this._createCakeMesh();
    } else {
      const berryMat = toonMat(isGolden ? 0xFACC15 : 0xEF4444, {
        emissive: isGolden ? 0xF59E0B : 0xB91C1C,
        emissiveIntensity: isGolden ? 0.65 : 0.28
      });
      berryMesh = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 10), berryMat);
      const leaf = new THREE.Mesh(
        new THREE.ConeGeometry(0.06, 0.14, 6),
        toonMat(0x22C55E, { emissive: 0x16A34A, emissiveIntensity: 0.25 })
      );
      leaf.position.set(0.04, 0.17, 0);
      leaf.rotation.z = -0.4;
      berryMesh.add(leaf);
    }

    const petPos = ctx.petPos || { x: 0, y: 0, z: 0 };
    const startPos = new THREE.Vector3();
    if (launchWorldPos && Number.isFinite(Number(launchWorldPos.x))) {
      startPos.set(Number(launchWorldPos.x), Number(launchWorldPos.y), Number(launchWorldPos.z));
    } else if (ctx.careMode && ctx.careCameraPos) {
      const dirX = ctx.careCameraPos.x - petPos.x;
      const dirZ = ctx.careCameraPos.z - petPos.z;
      const len = Math.hypot(dirX, dirZ) || 1;
      startPos.set(petPos.x + (dirX / len) * 1.9, petPos.y + 0.65, petPos.z + (dirZ / len) * 1.9);
    } else if (ctx.playerPivot) {
      startPos.set(ctx.playerPivot.position.x, ctx.playerPivot.position.y + 1.15, ctx.playerPivot.position.z);
    } else {
      startPos.set(petPos.x, petPos.y + 1.4, petPos.z + 1.6);
    }
    berryMesh.position.copy(startPos);
    this._berriesGroup.add(berryMesh);

    this._flyingBerries.push({
      mesh: berryMesh,
      startPos,
      elapsed: 0,
      duration: isCake ? 0.48 : (ctx.careMode ? 0.40 : 0.42),
      arcHeight: isCake ? 0.96 : (ctx.careMode ? 0.78 : 1.15),
      isGolden,
      isCake,
      growthTierUp: !!growthTierUp
    });
  }

  playPoopCleanReaction(x, z) {
    const px = Number.isFinite(Number(x)) ? Number(x) : 0;
    const pz = Number.isFinite(Number(z)) ? Number(z) : 0;
    this.spawnBurst(px, 0.55, pz, 0x38BDF8, 14);
    this.spawnBurst(px, 0.72, pz, 0xFACC15, 12);
  }

  playTreasureDigReaction(x, z) {
    const tx = Number.isFinite(Number(x)) ? Number(x) : (this._activeTreasure ? this._activeTreasure.x : 0);
    const tz = Number.isFinite(Number(z)) ? Number(z) : (this._activeTreasure ? this._activeTreasure.z : 0);
    this.spawnBurst(tx, 0.6, tz, 0xFACC15, 20);
    this.spawnBurst(tx, 0.8, tz, 0x38BDF8, 14);
    this.spawnBurst(tx, 0.7, tz, 0xFFFFFF, 10);
    this._clearActiveTreasure();
    this._treasureTimer = 24.0;
  }

  _createFetchBallMesh() {
    const grp = new THREE.Group();
    const ball = new THREE.Mesh(
      new THREE.SphereGeometry(0.18, 14, 12),
      toonMat(0xBEF264, { emissive: 0x65A30D, emissiveIntensity: 0.25 })
    );
    ball.castShadow = true;
    const seam1 = new THREE.Mesh(new THREE.TorusGeometry(0.175, 0.022, 8, 20), toonMat(0xFFFFFF, { emissive: 0xFFFFFF, emissiveIntensity: 0.2 }));
    seam1.rotation.y = Math.PI * 0.35;
    seam1.rotation.x = Math.PI * 0.18;
    const seam2 = new THREE.Mesh(new THREE.TorusGeometry(0.175, 0.02, 8, 20), toonMat(0xF97316, { emissive: 0xEA580C, emissiveIntensity: 0.2 }));
    seam2.rotation.y = -Math.PI * 0.35;
    seam2.rotation.x = -Math.PI * 0.18;
    grp.add(ball, seam1, seam2);

    const shadow = new THREE.Mesh(
      new THREE.CircleGeometry(0.22, 16),
      new THREE.MeshBasicMaterial({ color: 0x0F172A, transparent: true, opacity: 0.25 })
    );
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = 0.03;
    return { mesh: grp, shadow };
  }

  _findOpenGrassTarget(hx, hz, yaw, bounds, colliders, nestPos) {
    const lim = Math.max(3.0, (Number(bounds) || 11.4) - 1.5);
    const cols = Array.isArray(colliders) ? colliders : [];
    const dists = [5.8, 4.9, 4.1, 6.6];
    const angOffsets = [0, 0.35, -0.35, 0.72, -0.72, 1.35, -1.35, Math.PI];
    for (const angOff of angOffsets) {
      const ang = yaw + angOff;
      const dx = Math.sin(ang), dz = Math.cos(ang);
      for (const dist of dists) {
        const tx = hx + dx * dist, tz = hz + dz * dist;
        if (Math.abs(tx) > lim || Math.abs(tz) > lim) continue;
        if (nestPos && Math.hypot(tx - nestPos.x, tz - nestPos.z) < 1.8) continue;
        let blocked = false;
        for (const c of cols) {
          if (tx > c.minX - 0.85 && tx < c.maxX + 0.85 && tz > c.minZ - 0.85 && tz < c.maxZ + 0.85) { blocked = true; break; }
        }
        if (!blocked) return new THREE.Vector3(tx, 0.18, tz);
      }
    }
    return new THREE.Vector3(Math.max(-lim, Math.min(lim, hx * 0.4)), 0.18, Math.max(-lim, Math.min(lim, hz * 0.4)));
  }

  throwFetchBall(heroPos, heroYaw, bounds, colliders, nestPos, onComplete) {
    this.clearFetchBall();
    const hx = heroPos ? (Number(heroPos.x) || 0) : 0;
    const hy = heroPos ? Math.max(0, Number(heroPos.y) || 0) : 0;
    const hz = heroPos ? (Number(heroPos.z) || 0) : 0;
    const yaw = Number.isFinite(Number(heroYaw)) ? Number(heroYaw) : 0;
    const startPos = new THREE.Vector3(hx + Math.sin(yaw) * 0.55, hy + 1.15, hz + Math.cos(yaw) * 0.55);
    const landPos = this._findOpenGrassTarget(hx, hz, yaw, bounds, colliders, nestPos);
    const { mesh, shadow } = this._createFetchBallMesh();
    mesh.position.copy(startPos);
    shadow.position.set(startPos.x, 0.03, startPos.z);
    this._berriesGroup.add(mesh, shadow);
    this.spawnBurst(startPos.x, startPos.y, startPos.z, 0xD9F99D, 6);
    this._fetchBall = {
      mesh, shadow, startPos, landPos, pos: startPos.clone(),
      phase: 'THROWING', elapsed: 0, bounce1Done: false, bounce2Done: false,
      onComplete: typeof onComplete === 'function' ? onComplete : null
    };
    return this._fetchBall;
  }

  getFetchBall() { return this._fetchBall; }

  attachFetchBallToPet() {
    if (!this._fetchBall) return false;
    this._fetchBall.phase = 'CARRIED';
    this._fetchBall.shadow.visible = false;
    this.spawnBurst(this._fetchBall.pos.x, 0.35, this._fetchBall.pos.z, 0xBEF264, 8);
    return true;
  }

  completeFetchBall(petPos, visualH) {
    const fb = this._fetchBall;
    if (!fb) return;
    const cb = fb.onComplete;
    const px = petPos ? petPos.x : fb.pos.x;
    const py = (petPos ? petPos.y : 0) + (visualH || 1.1) * 0.72;
    const pz = petPos ? petPos.z : fb.pos.z;
    this.spawnBurst(px, py, pz, 0xBEF264, 14);
    this.spawnBurst(px, py + 0.16, pz, 0xFACC15, 12);
    this.spawnBurst(px, py + 0.08, pz, 0xF472B6, 10);
    this.clearFetchBall();
    if (cb) cb();
  }

  clearFetchBall() {
    if (!this._fetchBall) return;
    const fb = this._fetchBall;
    this._fetchBall = null;
    if (fb.mesh) { this._berriesGroup.remove(fb.mesh); disposeObject3D(fb.mesh); }
    if (fb.shadow) { this._berriesGroup.remove(fb.shadow); disposeObject3D(fb.shadow); }
  }

  _updateFetchBall(step, ctx) {
    const fb = this._fetchBall;
    if (!fb) return;
    if (fb.phase === 'THROWING') {
      fb.elapsed += step;
      const sx = fb.startPos.x, sy = fb.startPos.y, sz = fb.startPos.z;
      const lx = fb.landPos.x, lz = fb.landPos.z;
      let horizP = 1, y = 0.18;
      if (fb.elapsed < 0.56) {
        const u = fb.elapsed / 0.56;
        horizP = u * 0.72;
        y = sy * (1 - u) + 0.18 * u + Math.sin(u * Math.PI) * 2.1;
      } else if (fb.elapsed < 0.90) {
        if (!fb.bounce1Done) {
          fb.bounce1Done = true;
          this.spawnBurst(sx + (lx - sx) * 0.72, 0.22, sz + (lz - sz) * 0.72, 0xD9F99D, 6);
        }
        const u = (fb.elapsed - 0.56) / 0.34;
        horizP = 0.72 + u * 0.20;
        y = 0.18 + Math.sin(u * Math.PI) * 0.85;
      } else if (fb.elapsed < 1.10) {
        if (!fb.bounce2Done) {
          fb.bounce2Done = true;
          this.spawnBurst(sx + (lx - sx) * 0.92, 0.20, sz + (lz - sz) * 0.92, 0xD9F99D, 4);
        }
        const u = (fb.elapsed - 0.90) / 0.20;
        horizP = 0.92 + u * 0.08;
        y = 0.18 + Math.sin(u * Math.PI) * 0.22;
      } else {
        fb.bounce1Done = true; fb.bounce2Done = true;
        fb.phase = 'GROUNDED';
      }
      fb.pos.set(sx + (lx - sx) * horizP, y, sz + (lz - sz) * horizP);
      fb.mesh.position.copy(fb.pos);
      fb.mesh.rotation.x += step * 11.0;
      fb.mesh.rotation.z += step * 7.5;
      fb.shadow.visible = true;
      fb.shadow.position.set(fb.pos.x, 0.03, fb.pos.z);
      fb.shadow.scale.setScalar(Math.max(0.45, 1.0 - (y - 0.18) * 0.22));
    } else if (fb.phase === 'GROUNDED') {
      fb.mesh.rotation.y += step * 2.5;
    } else if (fb.phase === 'CARRIED' && ctx.petPos) {
      const yaw = Number(ctx.partnerYaw) || 0;
      const sc = Number(ctx.currentScale) || 0.9;
      const vh = Number(ctx.visualHeight) || 1.1;
      const fwd = 0.52 * sc;
      fb.pos.set(ctx.petPos.x + Math.sin(yaw) * fwd, ctx.petPos.y + vh * 0.44, ctx.petPos.z + Math.cos(yaw) * fwd);
      fb.mesh.position.copy(fb.pos);
      fb.mesh.rotation.y += step * 5.0;
    }
  }

  update(step, t, ctx = {}) {
    if (this._poopEntries.size > 0) {
      let idx = 0;
      for (const entry of this._poopEntries.values()) {
        const phase = t * 3.8 + idx * 1.4;
        if (entry.ring) entry.ring.scale.setScalar(1 + Math.sin(phase) * 0.09);
        if (entry.ringMat) entry.ringMat.emissiveIntensity = 0.55 + Math.sin(phase * 1.2) * 0.3;
        idx++;
      }
    }

    if (this._flyingBerries.length > 0 && ctx.petPos) {
      const petPos = ctx.petPos;
      const visualH = ctx.visualHeight || 1.1;
      for (let i = this._flyingBerries.length - 1; i >= 0; i--) {
        const fb = this._flyingBerries[i];
        fb.elapsed += step;
        const p = Math.min(1, fb.elapsed / fb.duration);
        const endY = petPos.y + visualH * 0.58;
        const arc = Math.sin(p * Math.PI) * (fb.arcHeight || 1.15);

        fb.mesh.position.set(
          fb.startPos.x + (petPos.x - fb.startPos.x) * p,
          fb.startPos.y + (endY - fb.startPos.y) * p + arc,
          fb.startPos.z + (petPos.z - fb.startPos.z) * p
        );
        fb.mesh.rotation.y += step * 8.5;
        fb.mesh.scale.setScalar(1 - p * 0.25);

        if (p >= 1) {
          this._berriesGroup.remove(fb.mesh);
          disposeObject3D(fb.mesh);
          this._flyingBerries.splice(i, 1);

          if (fb.isCake) {
            this.spawnBurst(petPos.x, petPos.y + visualH * 0.75, petPos.z, 0xF472B6, 16);
            this.spawnBurst(petPos.x, petPos.y + visualH * 0.9, petPos.z, 0xFACC15, 16);
            this.spawnBurst(petPos.x, petPos.y + visualH * 0.82, petPos.z, 0x38BDF8, 14);
            this.spawnBurst(petPos.x, petPos.y + visualH * 0.68, petPos.z, 0x4ADE80, 12);
          } else {
            this.spawnBurst(petPos.x, petPos.y + visualH * 0.72, petPos.z, fb.isGolden ? 0xFACC15 : 0xF472B6, 16);
            if (fb.isGolden) this.spawnBurst(petPos.x, petPos.y + visualH * 0.85, petPos.z, 0xFEF08A, 14);
          }
          if (fb.growthTierUp) {
            this.spawnBurst(petPos.x, petPos.y + visualH * 0.92, petPos.z, 0xFACC15, 22);
            this.spawnBurst(petPos.x, petPos.y + visualH * 0.75, petPos.z, 0x4ADE80, 14);
          }
          this.onBerryImpact(fb);
        }
      }
    }

    this._updateFetchBall(step, ctx);

    if (!ctx.careMode && this.canFindTreasure && !this._activeTreasure && !ctx.evoActive) {
      this._treasureTimer -= step;
      if (this._treasureTimer <= 0) {
        this._spawnTreasureSpot(ctx.partnerId || 25);
        this._treasureTimer = 24.0;
      }
    }

    if (this._activeTreasure) {
      const tr = this._activeTreasure;
      if (tr.gem) { tr.gem.rotation.y = t * 2.6; tr.gem.position.y = 0.42 + Math.sin(t * 4.0) * 0.06; }
      if (tr.ring) { tr.ring.rotation.z = t * 1.8; tr.ring.scale.setScalar(1 + Math.sin(t * 4.5) * 0.1); }
      if (tr.ringMat) tr.ringMat.emissiveIntensity = 0.7 + Math.sin(t * 5.2) * 0.3;
    }

    return this._activeTreasure;
  }

  dispose() {
    this._clearActiveTreasure();
    this.clearFetchBall();
    for (const fb of this._flyingBerries) {
      if (fb && fb.mesh) { this._berriesGroup.remove(fb.mesh); disposeObject3D(fb.mesh); }
    }
    this._flyingBerries = [];
    this._poopEntries.clear();
    if (this.group.parent) this.group.parent.remove(this.group);
    disposeObject3D(this.group);
  }
}
