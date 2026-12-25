/* =========================================================
   js/world/pets/hub-egg-nest.js · 허브 섬 신비한 알 둥지 3D 모듈
   - 알 둥지 메쉬·금/빛 3단계 껍질 텍스처·빈 둥지 안내/트로피 라벨
   - 온기 흔들림·부화 빛기둥 연출·update/dispose 독립 관리
   ========================================================= */
import * as THREE from '../../../vendor/three.module.js';
import { createLabelSprite, toonMat, disposeObject3D } from '../three-utils.js?v=20261207l';

const WorldApp = (window.WorldApp = window.WorldApp || {});

export const HUB_EGG_NEST_POS = { x: 3.9, z: 3.6 };

export function createEggShellTexture(crackStage) {
  const cvs = document.createElement('canvas');
  cvs.width = 256;
  cvs.height = 256;
  const ctx = cvs.getContext('2d');

  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, '#FFFBEB');
  grad.addColorStop(0.55, '#FEF3C7');
  grad.addColorStop(1, '#FDE68A');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  const spots = [
    { x: 46, y: 84, rx: 18, ry: 22, c: 'rgba(110, 231, 183, 0.65)' },
    { x: 132, y: 120, rx: 22, ry: 18, c: 'rgba(251, 191, 36, 0.45)' },
    { x: 205, y: 92, rx: 16, ry: 20, c: 'rgba(147, 197, 253, 0.6)' },
    { x: 84, y: 176, rx: 20, ry: 16, c: 'rgba(249, 168, 212, 0.55)' },
    { x: 186, y: 178, rx: 17, ry: 21, c: 'rgba(110, 231, 183, 0.6)' }
  ];
  for (const s of spots) {
    ctx.beginPath();
    ctx.ellipse(s.x, s.y, s.rx, s.ry, 0.25, 0, Math.PI * 2);
    ctx.fillStyle = s.c;
    ctx.fill();
  }

  if (crackStage >= 1) {
    ctx.strokeStyle = crackStage >= 2 ? '#78350F' : '#92400E';
    ctx.lineWidth = crackStage >= 2 ? 6 : 3.5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    ctx.beginPath();
    ctx.moveTo(96, 84);
    ctx.lineTo(116, 108);
    ctx.lineTo(106, 128);
    ctx.lineTo(132, 146);
    ctx.lineTo(124, 166);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(116, 108);
    ctx.lineTo(142, 100);
    ctx.stroke();
  }

  if (crackStage >= 2) {
    ctx.strokeStyle = '#FEF08A';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(96, 84);
    ctx.lineTo(116, 108);
    ctx.lineTo(106, 128);
    ctx.lineTo(132, 146);
    ctx.lineTo(124, 166);
    ctx.stroke();

    ctx.strokeStyle = '#78350F';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(188, 96);
    ctx.lineTo(170, 122);
    ctx.lineTo(186, 144);
    ctx.lineTo(164, 164);
    ctx.stroke();

    const stars = [[70, 120], [156, 78], [202, 142], [118, 194]];
    ctx.fillStyle = '#FFFFFF';
    for (const [sx, sy] of stars) {
      ctx.beginPath();
      ctx.arc(sx, sy, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const tex = new THREE.CanvasTexture(cvs);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export class HubEggNest {
  constructor(opts = {}) {
    this.spawnBurst = typeof opts.spawnBurst === 'function' ? opts.spawnBurst : () => {};
    this._eggTexCache = new Map();

    this.eggActive = true;
    this.crackStage = 0;
    this.canHatch = false;
    this.pendingFinalChain = null;
    this.allCuratedEggsHatched = false;
    this._emptyNestLabelText = '';
    this._eggWiggleTimer = 0;
    this._eggHatchState = null;

    this._buildEggNest();
  }

  _buildEggNest() {
    this.group = new THREE.Group();
    this.group.name = 'HubEggNest';
    this.group.position.set(HUB_EGG_NEST_POS.x, 0, HUB_EGG_NEST_POS.z);

    const nestRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.74, 0.2, 10, 22),
      toonMat(0xB45309, { rough: 0.85 })
    );
    nestRing.rotation.x = Math.PI / 2;
    nestRing.position.y = 0.16;
    nestRing.castShadow = true;
    nestRing.receiveShadow = true;

    const nestFloor = new THREE.Mesh(
      new THREE.CylinderGeometry(0.68, 0.78, 0.18, 18),
      toonMat(0xD97706, { rough: 0.9 })
    );
    nestFloor.position.y = 0.09;
    nestFloor.receiveShadow = true;

    const strawRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.56, 0.11, 8, 18),
      toonMat(0xF59E0B, { rough: 0.85 })
    );
    strawRing.rotation.x = Math.PI / 2;
    strawRing.position.y = 0.22;

    this.group.add(nestFloor, nestRing, strawRing);

    this.eggAuraMat = toonMat(0xFACC15, {
      emissive: 0xF59E0B,
      emissiveIntensity: 0.85,
      transparent: true,
      opacity: 0.82
    });
    this.eggAuraRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.98, 0.075, 8, 28),
      this.eggAuraMat
    );
    this.eggAuraRing.rotation.x = Math.PI / 2;
    this.eggAuraRing.position.y = 0.06;
    this.eggAuraRing.visible = false;
    this.group.add(this.eggAuraRing);

    this.eggPivot = new THREE.Group();
    this.eggPivot.position.y = 0.22;

    const eggGeo = new THREE.SphereGeometry(0.5, 22, 18);
    eggGeo.scale(1.0, 1.28, 1.0);
    this.eggMat = new THREE.MeshStandardMaterial({
      map: this._getEggTexture(0),
      roughness: 0.45,
      metalness: 0.05
    });
    this.eggMesh = new THREE.Mesh(eggGeo, this.eggMat);
    this.eggMesh.position.y = 0.56;
    this.eggMesh.castShadow = true;
    this.eggMesh.userData.hubPetType = 'egg';
    this.eggPivot.add(this.eggMesh);
    this.group.add(this.eggPivot);

    this.hatchBeamMat = new THREE.MeshBasicMaterial({
      color: 0xFEF08A,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      depthWrite: false
    });
    this.hatchBeam = new THREE.Mesh(
      new THREE.CylinderGeometry(0.35, 0.85, 6.5, 20, 1, true),
      this.hatchBeamMat
    );
    this.hatchBeam.position.y = 3.25;
    this.hatchBeam.visible = false;
    this.group.add(this.hatchBeam);

    this.eggLabelNormal = createLabelSprite('🥚 신비한 알', {
      bg: 'rgba(180, 83, 9, 0.92)',
      border: '#FDE68A',
      fg: '#FFFBEB',
      w: 2.35,
      h: 0.62
    });
    this.eggLabelNormal.position.set(0, 2.05, 0);

    this.eggLabelReady = createLabelSprite('✨ 알 부화!', {
      bg: 'rgba(217, 119, 6, 0.96)',
      border: '#FEF08A',
      fg: '#FFFFFF',
      w: 2.45,
      h: 0.65
    });
    this.eggLabelReady.position.set(0, 2.05, 0);
    this.eggLabelReady.visible = false;

    this.eggTrophyGroup = new THREE.Group();
    this.eggTrophyGroup.position.set(0, 0.25, 0);
    const trophyBase = new THREE.Mesh(
      new THREE.CylinderGeometry(0.18, 0.24, 0.14, 14),
      toonMat(0xD97706, { rough: 0.45 })
    );
    trophyBase.position.y = 0.07;
    const trophyStar = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.28, 0),
      toonMat(0xFACC15, { emissive: 0xF59E0B, emissiveIntensity: 0.75 })
    );
    trophyStar.position.y = 0.42;
    this.eggTrophyGroup.add(trophyBase, trophyStar);
    this.eggTrophyGroup.visible = false;
    this.eggTrophyStar = trophyStar;

    this.eggLabelEmpty = null;
    this.group.add(this.eggLabelNormal, this.eggLabelReady, this.eggTrophyGroup);
  }

  _getEggTexture(stage) {
    const key = stage >= 2 ? 2 : (stage >= 1 ? 1 : 0);
    if (!this._eggTexCache.has(key)) {
      this._eggTexCache.set(key, createEggShellTexture(key));
    }
    return this._eggTexCache.get(key);
  }

  syncFromState(st) {
    if (st) {
      this.eggActive = !!(st.egg && st.egg.active);
      this.crackStage = Number(st.crackStage) || 0;
      this.canHatch = !!st.canHatch;
      this.pendingFinalChain = st.pendingFinalChain || null;
      this.allCuratedEggsHatched = !!st.allCuratedEggsHatched;
    }
    this._applyEggVisuals();
  }

  _applyEggVisuals() {
    this.eggPivot.visible = this.eggActive;
    this.eggLabelNormal.visible = this.eggActive && !this.canHatch;
    this.eggLabelReady.visible = this.eggActive && this.canHatch;
    this.eggAuraRing.visible = this.eggActive && (this.crackStage >= 2 || this.canHatch);
    this.eggTrophyGroup.visible = !this.eggActive && this.allCuratedEggsHatched;

    if (this.eggActive) {
      if (this.eggLabelEmpty) this.eggLabelEmpty.visible = false;
      const tex = this._getEggTexture(this.crackStage);
      if (this.eggMat.map !== tex) {
        this.eggMat.map = tex;
        this.eggMat.needsUpdate = true;
      }
      return;
    }

    let emptyText = '';
    if (this.allCuratedEggsHatched) {
      emptyText = '🏆 특별 3D 알 5/5 완료!';
    } else if (this.pendingFinalChain) {
      if (this.pendingFinalChain.isStandalone) {
        emptyText = '🥚 메타몽 단짝 Lv.2 시 새 알!';
      } else {
        const dex = WorldApp.pokemonDex;
        const info = (dex && typeof dex.getPokemonById === 'function')
          ? dex.getPokemonById(this.pendingFinalChain.finalId)
          : null;
        const finalName = (info && (info.ko || info.name)) || ('#' + this.pendingFinalChain.finalId);
        emptyText = '🥚 ' + finalName + ' 진화 시 새 알!';
      }
    }

    if (emptyText) {
      if (!this.eggLabelEmpty || this._emptyNestLabelText !== emptyText) {
        if (this.eggLabelEmpty) {
          this.group.remove(this.eggLabelEmpty);
          disposeObject3D(this.eggLabelEmpty);
        }
        this.eggLabelEmpty = createLabelSprite(emptyText, {
          bg: this.allCuratedEggsHatched ? 'rgba(217, 119, 6, 0.95)' : 'rgba(180, 83, 9, 0.90)',
          border: '#FDE68A',
          fg: '#FFFBEB',
          w: 3.15,
          h: 0.64
        });
        this.eggLabelEmpty.position.set(0, 1.52, 0);
        this.group.add(this.eggLabelEmpty);
        this._emptyNestLabelText = emptyText;
      }
      this.eggLabelEmpty.visible = true;
    } else if (this.eggLabelEmpty) {
      this.eggLabelEmpty.visible = false;
    }
  }

  setVisible(flag) {
    this.group.visible = !!flag;
  }

  getRaycastTargets() {
    return (this.eggActive && this.eggMesh && this.eggPivot.visible) ? [this.eggMesh] : [];
  }

  playEggWarmReaction(crackStage) {
    if (typeof crackStage === 'number') this.crackStage = crackStage;
    this._eggWiggleTimer = 0.65;
    this.spawnBurst(HUB_EGG_NEST_POS.x, 1.0, HUB_EGG_NEST_POS.z, 0xFDE047, 14);
    this.spawnBurst(HUB_EGG_NEST_POS.x, 0.85, HUB_EGG_NEST_POS.z, 0xFB923C, 8);
  }

  playEggHatch(onDone) {
    if (this._eggHatchState) return;
    this._eggHatchState = {
      elapsed: 0,
      duration: 0.9,
      onDone: typeof onDone === 'function' ? onDone : () => {}
    };
    this.hatchBeam.visible = true;
    this.hatchBeamMat.opacity = 0.1;
  }

  update(step, t) {
    if (this._eggHatchState) {
      const hs = this._eggHatchState;
      hs.elapsed += step;
      const p = Math.min(1, hs.elapsed / hs.duration);
      this.eggPivot.rotation.z = Math.sin(hs.elapsed * 38) * (0.28 + p * 0.22);
      this.eggPivot.position.y = 0.22 + Math.abs(Math.sin(hs.elapsed * 18)) * 0.22;
      this.hatchBeamMat.opacity = Math.min(0.85, p * 1.15);
      this.hatchBeam.scale.set(0.7 + p * 0.9, 1, 0.7 + p * 0.9);
      this.hatchBeam.rotation.y = hs.elapsed * 3.5;

      if (hs.elapsed >= hs.duration) {
        const doneCb = hs.onDone;
        this._eggHatchState = null;
        this.hatchBeam.visible = false;
        this.hatchBeamMat.opacity = 0;
        this.eggPivot.rotation.z = 0;
        this.eggPivot.position.y = 0.22;

        this.spawnBurst(HUB_EGG_NEST_POS.x, 1.1, HUB_EGG_NEST_POS.z, 0xFACC15, 24);
        this.spawnBurst(HUB_EGG_NEST_POS.x, 1.3, HUB_EGG_NEST_POS.z, 0xFFFFFF, 16);
        this.spawnBurst(HUB_EGG_NEST_POS.x, 1.0, HUB_EGG_NEST_POS.z, 0x38BDF8, 14);
        if (typeof window.confetti === 'function') {
          try { window.confetti({ particleCount: 55, spread: 72, origin: { y: 0.58 } }); } catch (_) {}
        }
        doneCb();
      }
    } else if (this.eggActive) {
      let rotZ = 0;
      let hopY = 0;
      if (this._eggWiggleTimer > 0) {
        this._eggWiggleTimer = Math.max(0, this._eggWiggleTimer - step);
        const decay = this._eggWiggleTimer / 0.65;
        rotZ = Math.sin(this._eggWiggleTimer * 28) * 0.26 * decay;
        hopY = Math.abs(Math.sin(this._eggWiggleTimer * 14)) * 0.12 * decay;
      } else if (this.crackStage >= 2 || this.canHatch) {
        const cycle = t % 2.4;
        if (cycle < 0.55) {
          hopY = Math.sin((cycle / 0.55) * Math.PI) * 0.24;
          rotZ = Math.sin((cycle / 0.55) * Math.PI * 4) * 0.14;
        }
      }
      this.eggPivot.rotation.z = rotZ;
      this.eggPivot.position.y = 0.22 + hopY;

      if (this.eggAuraRing.visible) {
        this.eggAuraRing.scale.setScalar(1 + Math.sin(t * 4.2) * 0.08);
        this.eggAuraMat.emissiveIntensity = 0.6 + Math.sin(t * 5.0) * 0.35;
      }
      const activeLbl = this.canHatch ? this.eggLabelReady : this.eggLabelNormal;
      if (activeLbl) activeLbl.position.y = 2.02 + Math.sin(t * 2.6) * 0.06;
    } else {
      if (this.eggTrophyGroup && this.eggTrophyGroup.visible && this.eggTrophyStar) {
        this.eggTrophyStar.rotation.y = t * 1.8;
        this.eggTrophyStar.position.y = 0.42 + Math.sin(t * 3.0) * 0.05;
      }
      if (this.eggLabelEmpty && this.eggLabelEmpty.visible) {
        this.eggLabelEmpty.position.y = 1.52 + Math.sin(t * 2.4) * 0.05;
      }
    }
  }

  dispose() {
    if (this.group.parent) this.group.parent.remove(this.group);
    disposeObject3D(this.group);
    this._eggTexCache.forEach((tex) => { try { tex.dispose(); } catch (_) {} });
    this._eggTexCache.clear();
  }
}
