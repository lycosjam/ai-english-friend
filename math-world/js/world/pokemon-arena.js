/* =========================================================
   js/world/pokemon-arena.js · ⚡ 풀스크린 3D 포켓몬 스타디움 배틀 아레나 (GSAP 연동 퍼사드)
   - 하위 모듈: js/world/pokemon-arena/(arena-textures.js, arena-stadium.js, arena-cinematics.js)
   ========================================================= */
import * as THREE from '../../vendor/three.module.js';
import { disposeObject3D } from './three-utils.js?v=20261207l';
import {
  buildSkyAndLights,
  buildStadiumFloorAndStands,
  buildSearchlights,
  buildBokehParticles,
  createPokemonStand,
  buildPokemonStands
} from './pokemon-arena/arena-stadium.js?v=20261230a';
import {
  spawnBurstParticles,
  spawnShockwave,
  spawnLightning,
  playArenaIntro,
  playArenaAttack,
  playArenaCapture
} from './pokemon-arena/arena-cinematics.js?v=20261230a';

const WorldApp = (window.WorldApp = window.WorldApp || {});

export class PokemonBattleArenaStage {
  constructor(scene, camera, renderer, opts = {}) {
    this.scene = scene;
    this.camera = camera;
    this.renderer = renderer;
    this.opts = opts;
    this.disposed = false;

    const dex = WorldApp.pokemonDex;
    this.partnerId = opts.partnerId || 25;
    this.enemyId = opts.enemyId || 1;
    const pObj = dex ? dex.getPokemonById(this.partnerId) : { type: 'electric', stage: 0, rarity: 'C' };
    const eObj = dex ? dex.getPokemonById(this.enemyId) : { type: 'grass', stage: 0, rarity: 'C' };
    this.isBoss = opts.isBoss != null ? !!opts.isBoss : !!(dex && dex.isBossPokemon && dex.isBossPokemon(eObj));
    this.partnerEl = dex && dex.getElementColor ? dex.getElementColor(pObj.type) : { hex: '#FACC15', num: 0xFACC15 };
    this.enemyEl = dex && dex.getElementColor ? dex.getElementColor(eObj.type) : { hex: '#22C55E', num: 0x22C55E };

    this.root = new THREE.Group();
    this.root.name = 'PokemonBattleArenaStage';
    this.vfxGroup = new THREE.Group();
    this.root.add(this.vfxGroup);

    this.particles = [];
    this.particleGeos = [];
    this.shockwaves = [];
    this.bolts = [];
    this.searchlights = [];
    this.tweens = [];
    this.camShake = 0;
    this.camHome = new THREE.Vector3();
    this.camLook = new THREE.Vector3(-0.22, 1.05, -0.25);
    this.camCurrentPos = new THREE.Vector3();
    this.introPlaying = false;
    this.captureState = null;

    this._buildSkyAndLights();
    this._buildStadiumFloorAndStands();
    this._buildSearchlights();
    this._buildBokehParticles();
    this._buildPokemonStands();

    this.scene.add(this.root);
    this.updateViewport();
    this.playIntro();
  }

  _trackTween(tw) {
    if (tw) this.tweens.push(tw);
    return tw;
  }

  _buildSkyAndLights() {
    buildSkyAndLights(this);
  }

  _buildStadiumFloorAndStands() {
    buildStadiumFloorAndStands(this);
  }

  _buildSearchlights() {
    buildSearchlights(this);
  }

  _buildBokehParticles() {
    buildBokehParticles(this);
  }

  _createPokemonStand(pokeId, pos, scaleMul, elColor, isEnemy) {
    return createPokemonStand(this, pokeId, pos, scaleMul, elColor, isEnemy);
  }

  _buildPokemonStands() {
    buildPokemonStands(this);
  }

  updateViewport() {
    const el = this.renderer.domElement;
    const w = Math.max(240, el.clientWidth || window.innerWidth);
    const h = Math.max(240, el.clientHeight || window.innerHeight);
    const aspect = w / h;
    const isPortrait = aspect < 0.85;

    this.camera.fov = isPortrait ? 46 : 44;
    this.camera.aspect = aspect;

    const pull = isPortrait
      ? Math.min(1.80, Math.max(1.36, 0.80 / aspect))
      : 1.32;
    this.camHome.set(-2.7 * pull, 2.95 + (pull - 1) * 0.72, 7.1 * pull);
    this.camLook.set(-0.22, 1.05, -0.25);

    this.camera.setViewOffset(w, h, 0, Math.round(h * 0.14), w, h);
    this.camera.updateProjectionMatrix();

    if (!this.introPlaying) {
      this.camCurrentPos.copy(this.camHome);
      this.camera.position.copy(this.camHome);
      this.camera.lookAt(this.camLook);
    }
  }

  getProjectedScreenPos(target = 'enemy', yOffset = 1.9) {
    const stand = target === 'partner' ? this.partnerStand : this.enemyStand;
    const wp = new THREE.Vector3(
      stand.group.position.x,
      stand.group.position.y + yOffset * stand.scaleMul,
      stand.group.position.z
    );
    wp.project(this.camera);
    const rect = this.renderer.domElement.getBoundingClientRect();
    return {
      x: (wp.x * 0.5 + 0.5) * rect.width,
      y: (-wp.y * 0.5 + 0.5) * rect.height
    };
  }

  _spawnBurstParticles(origin, count, colorHex, speed = 3.2) {
    spawnBurstParticles(this, origin, count, colorHex, speed);
  }

  _spawnShockwave(origin, colorHex, maxScale = 3.4, horizontal = true) {
    spawnShockwave(this, origin, colorHex, maxScale, horizontal);
  }

  _spawnLightning(targetPos) {
    spawnLightning(this, targetPos);
  }

  playIntro() {
    playArenaIntro(this);
  }

  playAttack(opts = {}) {
    playArenaAttack(this, opts);
  }

  playCapture(opts = {}) {
    playArenaCapture(this, opts);
  }

  update(dt, elapsed) {
    if (this.disposed) return;

    [this.partnerStand, this.enemyStand].forEach((st) => {
      if (!st || !st.group.visible) return;
      st.uniforms.uTime.value = elapsed + st.phaseOffset;
      const bob = Math.sin(elapsed * 2.7 + st.phaseOffset) * 0.065;
      const tilt = Math.sin(elapsed * 1.9 + st.phaseOffset) * 0.042;
      st.plane.position.y = st.baseY + bob;
      st.plane.lookAt(this.camera.position);
      st.plane.rotateZ(tilt);

      st.magicInner.rotation.z = elapsed * 0.65 * (st.isEnemy ? -1 : 1);
      st.ringOuterGroup.rotation.y = elapsed * -0.92 * (st.isEnemy ? -1 : 1);
      const pulse = 1 + Math.sin(elapsed * 3.0 + st.phaseOffset) * 0.04;
      st.ringOuterGroup.scale.setScalar(pulse);
    });

    const swayAxis = new THREE.Vector3(0, 0, 1);
    const swayQ = new THREE.Quaternion();
    for (const sl of this.searchlights) {
      const ang = Math.sin(elapsed * 0.55 + sl.phase) * 0.16;
      swayQ.setFromAxisAngle(swayAxis, ang);
      sl.pivot.quaternion.copy(sl.baseQuat).multiply(swayQ);
      sl.mat.opacity = 0.095 + Math.sin(elapsed * 1.3 + sl.phase) * 0.025;
    }

    if (this.bokehPoints) {
      const arr = this.bokehPoints.geometry.attributes.position.array;
      for (let i = 0; i < this.bokehMeta.length; i++) {
        const m = this.bokehMeta[i];
        arr[i * 3 + 1] += m.speedY * dt;
        if (arr[i * 3 + 1] > 6.4) arr[i * 3 + 1] = 0.35;
        arr[i * 3] = m.baseX + Math.sin(elapsed * 0.9 + m.phase) * m.swayAmp;
        arr[i * 3 + 2] = m.baseZ + Math.cos(elapsed * 0.8 + m.phase) * m.swayAmp;
      }
      this.bokehPoints.geometry.attributes.position.needsUpdate = true;
    }

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.userData.life += dt;
      if (p.userData.life >= p.userData.maxLife) {
        this.vfxGroup.remove(p);
        if (p.material) p.material.dispose();
        this.particles.splice(i, 1);
      } else {
        p.position.x += p.userData.vx * dt;
        p.position.y += p.userData.vy * dt;
        p.position.z += p.userData.vz * dt;
        p.userData.vy -= p.userData.g * dt;
        p.rotation.x += 7 * dt;
        p.rotation.y += 6 * dt;
        const frac = 1 - p.userData.life / p.userData.maxLife;
        p.scale.setScalar(Math.max(0.01, frac));
        if (p.material) p.material.opacity = frac;
      }
    }

    for (let i = this.shockwaves.length - 1; i >= 0; i--) {
      const sw = this.shockwaves[i];
      sw.userData.life += dt;
      if (sw.userData.life >= sw.userData.maxLife) {
        this.vfxGroup.remove(sw);
        sw.geometry.dispose();
        sw.material.dispose();
        this.shockwaves.splice(i, 1);
      } else {
        const p = sw.userData.life / sw.userData.maxLife;
        sw.scale.setScalar(1 + p * sw.userData.maxScale);
        sw.material.opacity = Math.max(0, 0.92 * (1 - p));
      }
    }

    for (let i = this.bolts.length - 1; i >= 0; i--) {
      const b = this.bolts[i];
      b.userData.life += dt;
      if (b.userData.life >= b.userData.maxLife) {
        this.vfxGroup.remove(b);
        disposeObject3D(b);
        this.bolts.splice(i, 1);
      } else {
        const op = Math.max(0, 1 - b.userData.life / b.userData.maxLife);
        b.children.forEach((c) => { if (c.material) c.material.opacity = op; });
      }
    }

    let sx = 0, sy = 0, sz = 0;
    if (this.camShake > 0.002) {
      sx = (Math.random() - 0.5) * this.camShake;
      sy = (Math.random() - 0.5) * this.camShake * 0.85;
      sz = (Math.random() - 0.5) * this.camShake * 0.5;
      this.camShake = Math.max(0, this.camShake - dt * 1.45);
    }
    const idleX = this.introPlaying ? 0 : Math.sin(elapsed * 0.65) * 0.14;
    const idleY = this.introPlaying ? 0 : Math.cos(elapsed * 0.8) * 0.06;
    this.camera.position.set(
      this.camCurrentPos.x + idleX + sx,
      this.camCurrentPos.y + idleY + sy,
      this.camCurrentPos.z + sz
    );
    this.camera.lookAt(this.camLook);
  }

  dispose() {
    if (this.disposed) return;
    this.disposed = true;
    this.tweens.forEach((tw) => { try { tw.kill(); } catch (_) {} });
    this.tweens = [];
    [this.partnerStand, this.enemyStand].forEach((st) => {
      if (st && st.uniforms && st.uniforms.uMap && st.uniforms.uMap.value) {
        try { st.uniforms.uMap.value.dispose(); } catch (_) {}
      }
    });
    this.particleGeos.forEach((geo) => { try { geo.dispose(); } catch (_) {} });
    this.particleGeos = [];
    this.scene.remove(this.root);
    disposeObject3D(this.root);
    this.particles = [];
    this.shockwaves = [];
    this.bolts = [];
  }
}
