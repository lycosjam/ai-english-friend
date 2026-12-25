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
    tier1.scale.set(1.15, 0.58, 1.15);
    tier1.position.y = 0.16;
    tier1.castShadow = true;

    const tier2 = new THREE.Mesh(new THREE.SphereGeometry(0.24, 14, 10), brownMat);
    tier2.scale.set(1.08, 0.62, 1.08);
    tier2.position.y = 0.36;
    tier2.castShadow = true;

    const tier3 = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.28, 12), brownMat);
    tier3.position.y = 0.56;
    tier3.castShadow = true;

    const ringMat = toonMat(0xFACC15, {
      emissive: 0xF59E0B,
      emissiveIntensity: 0.75,
      transparent: true,
      opacity: 0.85
    });
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.055, 8, 22), ringMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.05;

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
      if (!this._poopEntries.has(p.id)) {
        this._poopEntries.set(p.id, this._createPoopEntry(p));
      } else {
        this._poopEntries.get(p.id).group.position.set(p.x, 0, p.z);
      }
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
        if (p && p.group && Math.hypot(p.group.position.x - spot.x, p.group.position.z - spot.z) < 1.5) {
          return false;
        }
      }
      return true;
    });
    const pool = candidates.length ? candidates : HUB_TREASURE_SPOTS;
    const spot = pool[Math.floor(Math.random() * pool.length)];

    const grp = new THREE.Group();
    grp.name = 'HubTreasureSpot';
    grp.position.set(spot.x, 0, spot.z);

    const mound = new THREE.Mesh(
      new THREE.ConeGeometry(0.46, 0.34, 14),
      toonMat(0xD97706, { rough: 0.72, emissive: 0x92400E, emissiveIntensity: 0.25 })
    );
    mound.position.y = 0.17;
    mound.castShadow = true;

    const gem = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.18, 0),
      toonMat(0xFACC15, { emissive: 0xF59E0B, emissiveIntensity: 0.9 })
    );
    gem.position.y = 0.42;

    const ringMat = toonMat(0xFEF08A, {
      emissive: 0xFACC15,
      emissiveIntensity: 0.95,
      transparent: true,
      opacity: 0.88
    });
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.06, 8, 24), ringMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.06;

    const hitMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.7, 0.75, 1.0, 12),
      new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false })
    );
    hitMesh.position.y = 0.5;
    hitMesh.userData = { hubPetType: 'treasure' };

    grp.add(mound, gem, ring, hitMesh);
    this._treasureGroup.add(grp);

    this._activeTreasure = {
      x: spot.x,
      z: spot.z,
      group: grp,
      gem,
      ring,
      ringMat,
      hitMesh,
      finderType: 'partner',
      finderId: partnerId
    };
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
    if (!this.canFindTreasure && this._activeTreasure) {
      this._clearActiveTreasure();
    }
  }

  setVisible(flag) {
    const show = !!flag;
    this._poopsGroup.visible = show;
    this._treasureGroup.visible = show;
  }

  hasPartnerTreasure() {
    return !!(this._activeTreasure && this._activeTreasure.finderType === 'partner');
  }

  getRaycastTargets() {
    const list = [];
    if (this._activeTreasure && this._activeTreasure.hitMesh && this._activeTreasure.group.visible) {
      list.push(this._activeTreasure.hitMesh);
    }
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

    if (!ctx.careMode && this.canFindTreasure && !this._activeTreasure && !ctx.evoActive) {
      this._treasureTimer -= step;
      if (this._treasureTimer <= 0) {
        this._spawnTreasureSpot(ctx.partnerId || 25);
        this._treasureTimer = 24.0;
      }
    }

    if (this._activeTreasure) {
      const tr = this._activeTreasure;
      if (tr.gem) {
        tr.gem.rotation.y = t * 2.6;
        tr.gem.position.y = 0.42 + Math.sin(t * 4.0) * 0.06;
      }
      if (tr.ring) {
        tr.ring.rotation.z = t * 1.8;
        tr.ring.scale.setScalar(1 + Math.sin(t * 4.5) * 0.1);
      }
      if (tr.ringMat) {
        tr.ringMat.emissiveIntensity = 0.7 + Math.sin(t * 5.2) * 0.3;
      }
    }

    return this._activeTreasure;
  }

  dispose() {
    this._clearActiveTreasure();
    for (const fb of this._flyingBerries) {
      if (fb && fb.mesh) {
        this._berriesGroup.remove(fb.mesh);
        disposeObject3D(fb.mesh);
      }
    }
    this._flyingBerries = [];
    this._poopEntries.clear();
    if (this.group.parent) this.group.parent.remove(this.group);
    disposeObject3D(this.group);
  }
}
