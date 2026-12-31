/* =========================================================
 * js/town/clinic-fx.js · 3D 병원 코믹 연출·파티클 컨트롤러
 * - 🤒 감기 / 🩹 다침 / 🤢 배탈 성공·실패 슬랩스틱 3D 모션 제어
 * - 소품·증상 데이터는 clinic-fx-props.js로 분리 (400줄 상한 준수)
 * ========================================================= */
import * as THREE from '../../vendor/three.module.js';
import { toonMat, disposeObject3D } from '../world/three-utils.js?v=20261207l';
import {
  CLINIC_SYMPTOMS,
  pickRandomSymptom,
  buildGiantSyringe,
  buildRainbowPill,
  buildHeartMesh,
  buildShockMark,
  buildIdleSymptomProps,
  buildMummyWraps,
  buildDizzyStars
} from './clinic-fx-props.js?v=20261231b';

export { CLINIC_SYMPTOMS, pickRandomSymptom };

export class ClinicFxController {
  constructor(stageRoot, doctorAnchor, patientAnchor) {
    this.stageRoot = stageRoot;
    this.doctorAnchor = doctorAnchor;
    this.patientAnchor = patientAnchor;

    this.idleGroup = new THREE.Group();
    this.idleGroup.name = 'ClinicIdleSymptomFx';
    this.patientAnchor.add(this.idleGroup);

    this.actionGroup = new THREE.Group();
    this.actionGroup.name = 'ClinicActionFx';
    this.stageRoot.add(this.actionGroup);

    this.particles = [];
    this.symptomId = 'cold';
    this.phase = 'idle';
    this.phaseT = 0;
    this.phaseDur = 1.95;
    this.onPhaseDone = null;
    this.firedMid = false;
    this.idleRefs = {};
    this.actRefs = {};
    this.patientHeadY = 1.45;
    this.patientCenterY = 0.72;
    this.doctorBasePos = doctorAnchor.position.clone();
    this.patientBasePos = patientAnchor.position.clone();
  }

  _clearGroup(grp) {
    while (grp.children.length > 0) {
      const ch = grp.children[0];
      grp.remove(ch);
      disposeObject3D(ch);
    }
  }

  _clearParticles() {
    for (const p of this.particles) {
      if (p.mesh && p.mesh.parent) p.mesh.parent.remove(p.mesh);
      if (p.mesh) disposeObject3D(p.mesh);
    }
    this.particles.length = 0;
  }

  _spawnParticle(mesh, pos, vel, life, opts = {}) {
    mesh.position.copy(pos);
    this.actionGroup.add(mesh);
    this.particles.push({
      mesh,
      vel,
      life,
      maxLife: life,
      gravity: opts.gravity != null ? opts.gravity : -3.8,
      spin: opts.spin != null ? opts.spin : 4.5,
      grow: !!opts.grow
    });
  }

  _resetAnchors() {
    this.doctorAnchor.position.copy(this.doctorBasePos);
    this.doctorAnchor.rotation.set(0, 0.42, 0);
    this.doctorAnchor.scale.setScalar(1);
    this.patientAnchor.position.copy(this.patientBasePos);
    this.patientAnchor.rotation.set(0, -0.36, 0);
    this.patientAnchor.scale.setScalar(1);
  }

  setSymptom(symptomId, headY = 1.45, centerY = 0.72) {
    this.symptomId = symptomId;
    this.patientHeadY = headY;
    this.patientCenterY = centerY;
    this.phase = 'idle';
    this.phaseT = 0;
    this.onPhaseDone = null;
    this.firedMid = false;
    this._clearGroup(this.idleGroup);
    this._clearGroup(this.actionGroup);
    this._clearParticles();
    this._resetAnchors();
    this.idleGroup.visible = true;
    this.idleRefs = buildIdleSymptomProps(symptomId, headY, centerY, this.idleGroup);
    this.actRefs = {};
  }

  playOutcome(isSuccess, onDone) {
    this.phase = isSuccess ? 'success' : 'fail';
    this.phaseT = 0;
    this.phaseDur = 1.95;
    this.onPhaseDone = typeof onDone === 'function' ? onDone : null;
    this.firedMid = false;
    this._clearGroup(this.actionGroup);
    this._clearParticles();
    this._resetAnchors();
    this.actRefs = {};

    const { x: px, y: py, z: pz } = this.patientBasePos;
    const dx = this.doctorBasePos.x;

    if (isSuccess) {
      this.idleGroup.visible = false;
      if (this.symptomId === 'cold') {
        const syr = buildGiantSyringe();
        syr.position.set(dx + 0.5, 1.32, pz + 0.45);
        syr.scale.setScalar(0.01);
        this.actionGroup.add(syr);
        this.actRefs.syringe = syr;
      } else if (this.symptomId === 'hurt') {
        const ring = new THREE.Mesh(
          new THREE.TorusGeometry(0.65, 0.06, 10, 24),
          toonMat(0xFDE047, { emissive: 0xFACC15, emissiveIntensity: 0.6 })
        );
        ring.rotation.x = Math.PI / 2;
        ring.position.set(px, py + 0.4, pz);
        this.actionGroup.add(ring);
        this.actRefs.ointmentRing = ring;
        this._spawnRadial(18, new THREE.Vector3(px, py + 0.65, pz + 0.2),
          (i) => new THREE.Mesh(
            new THREE.OctahedronGeometry(0.11, 0),
            toonMat(i % 2 ? 0xFDE047 : 0x34D399, { emissive: 0xFACC15, emissiveIntensity: 0.5 })
          ), 2.1, 2.2, 1.45, { gravity: -2.4 });
      } else {
        const pill = buildRainbowPill();
        pill.position.set(dx + 0.35, 1.35, pz + 0.2);
        this.actionGroup.add(pill);
        this.actRefs.pill = pill;
        const aura = new THREE.Mesh(
          new THREE.TorusGeometry(0.68, 0.055, 10, 24),
          toonMat(0xF472B6, { emissive: 0xEC4899, emissiveIntensity: 0.5 })
        );
        aura.rotation.x = Math.PI / 2;
        aura.position.set(px, py + 0.5, pz);
        aura.visible = false;
        this.actionGroup.add(aura);
        this.actRefs.rainbowAura = aura;
      }
      return;
    }

    this.idleGroup.visible = this.symptomId === 'cold';
    if (this.symptomId === 'cold') {
      const flush = new THREE.Mesh(
        new THREE.SphereGeometry(0.64, 16, 12),
        new THREE.MeshBasicMaterial({ color: 0xEF4444, transparent: true, opacity: 0.36 })
      );
      flush.position.set(px, py + this.patientHeadY - 0.12, pz);
      const stars = buildDizzyStars(px, py + this.patientHeadY + 0.42, pz);
      this.actionGroup.add(flush, stars);
      this.actRefs.redFlush = flush;
      this.actRefs.dizzyStars = stars;
    } else if (this.symptomId === 'hurt') {
      const mummy = buildMummyWraps(px, py, pz);
      this.actionGroup.add(mummy);
      this.actRefs.mummy = mummy;
    } else {
      const bigBubble = new THREE.Mesh(
        new THREE.SphereGeometry(0.52, 20, 16),
        new THREE.MeshStandardMaterial({
          color: 0xF0ABFC, emissive: 0x38BDF8, emissiveIntensity: 0.25,
          transparent: true, opacity: 0.72, roughness: 0.1
        })
      );
      bigBubble.position.set(px - 0.15, py + this.patientCenterY, pz + 0.45);
      bigBubble.scale.setScalar(0.1);
      const shockD = buildShockMark();
      shockD.position.set(dx, 2.35, this.doctorBasePos.z);
      shockD.visible = false;
      const shockP = buildShockMark();
      shockP.position.set(px, py + this.patientHeadY + 0.55, pz);
      shockP.visible = false;
      this.actionGroup.add(bigBubble, shockD, shockP);
      this.actRefs.bigBubble = bigBubble;
      this.actRefs.shockD = shockD;
      this.actRefs.shockP = shockP;
    }
  }

  update(dt, elapsed, doctorRig, patientEntry) {
    this._updateParticles(dt);
    if (this.phase === 'idle') {
      this._updateIdle(elapsed, patientEntry);
      return;
    }
    this.phaseT += dt;
    const u = Math.min(1, this.phaseT / this.phaseDur);
    if (this.phase === 'success') this._updateSuccess(u, elapsed, doctorRig, patientEntry);
    else this._updateFail(dt, u, elapsed);

    if (this.phaseT >= this.phaseDur && this.onPhaseDone) {
      const cb = this.onPhaseDone;
      this.onPhaseDone = null;
      cb();
    }
  }

  _updateIdle(t, patientEntry) {
    const pBase = this.patientBasePos;
    if (this.symptomId === 'cold') {
      this.patientAnchor.position.x = pBase.x + Math.sin(t * 44) * 0.045;
      this.patientAnchor.rotation.z = Math.sin(t * 36) * 0.06;
      if (this.idleRefs.snotBubble) this.idleRefs.snotBubble.scale.setScalar(0.72 + Math.sin(t * 3.8) * 0.42);
    } else if (this.symptomId === 'hurt') {
      this.patientAnchor.position.y = pBase.y + Math.abs(Math.sin(t * 4.5)) * 0.06;
      this.patientAnchor.rotation.z = Math.sin(t * 4.5) * 0.08;
      if (this.idleRefs.sweatDrops) {
        this.idleRefs.sweatDrops.forEach((d, idx) => {
          d.position.y = this.patientHeadY - 0.1 + ((t * 0.9 + idx * 0.5) % 1) * -0.26;
        });
      }
    } else if (this.symptomId === 'stomach') {
      this.patientAnchor.rotation.x = 0.18 + Math.sin(t * 5.2) * 0.06;
      if (this.idleRefs.greenAura) {
        this.idleRefs.greenAura.rotation.y = t * 2.4;
        this.idleRefs.greenAura.position.y = Math.sin(t * 4.0) * 0.08;
      }
      if (patientEntry && patientEntry.rig) {
        patientEntry.rig.armL.rotation.x = -0.75;
        patientEntry.rig.armR.rotation.x = -0.75;
      }
    }
  }

  _spawnRadial(count, origin, factory, speed, lift, life, opts) {
    for (let i = 0; i < count; i++) {
      const ang = (i / count) * Math.PI * 2;
      this._spawnParticle(
        factory(i),
        origin,
        new THREE.Vector3(Math.cos(ang) * speed, lift + Math.random() * 1.6, Math.sin(ang) * (speed * 0.75)),
        life,
        opts
      );
    }
  }

  _updateSuccess(u, t, doctorRig, patientEntry) {
    const pBase = this.patientBasePos;
    if (this.symptomId === 'cold') {
      const syr = this.actRefs.syringe;
      if (syr) {
        syr.visible = u < 0.46;
        if (syr.visible) {
          const p = u / 0.46;
          syr.scale.setScalar(Math.min(1.15, p * 3.2));
          syr.position.x = THREE.MathUtils.lerp(this.doctorBasePos.x + 0.4, pBase.x - 0.65, Math.min(1, p * 1.35));
          if (syr.userData.plunger) syr.userData.plunger.position.x = Math.max(0, (p - 0.45) * 0.8);
        }
      }
      if (u >= 0.42 && !this.firedMid) {
        this.firedMid = true;
        this._spawnRadial(14, new THREE.Vector3(pBase.x, pBase.y + 0.9, pBase.z + 0.1),
          (i) => buildHeartMesh(i % 2 ? 0xF43F5E : 0xFB7185), 2.2, 2.8, 1.4, { gravity: -2.8 });
      }
      if (u >= 0.42) {
        const flipU = Math.min(1, (u - 0.42) / 0.48);
        this.patientAnchor.position.y = pBase.y + Math.sin(flipU * Math.PI) * 1.25;
        this.patientAnchor.rotation.x = -flipU * Math.PI * 2;
      }
    } else if (this.symptomId === 'hurt') {
      if (this.actRefs.ointmentRing) {
        this.actRefs.ointmentRing.rotation.z = t * 4;
        this.actRefs.ointmentRing.position.y = pBase.y + 0.3 + Math.sin(u * Math.PI) * 1.1;
        this.actRefs.ointmentRing.scale.setScalar(0.8 + Math.sin(u * Math.PI) * 0.55);
      }
      this.patientAnchor.position.y = pBase.y + Math.abs(Math.sin(u * Math.PI * 3)) * 0.72;
      if (patientEntry && patientEntry.rig) {
        patientEntry.rig.armL.rotation.x = -2.6;
        patientEntry.rig.armR.rotation.x = -2.6;
      }
    } else {
      const pill = this.actRefs.pill;
      if (pill && u < 0.42) {
        const p = u / 0.42;
        pill.position.x = THREE.MathUtils.lerp(this.doctorBasePos.x + 0.35, pBase.x, p);
        pill.position.y = 1.25 + Math.sin(p * Math.PI) * 1.2;
        pill.rotation.z = p * Math.PI * 4;
      } else if (pill) pill.visible = false;
      if (u >= 0.40 && !this.firedMid) {
        this.firedMid = true;
        if (this.actRefs.rainbowAura) this.actRefs.rainbowAura.visible = true;
        const cols = [0xF43F5E, 0xFACC15, 0x34D399, 0x38BDF8, 0xA855F7];
        this._spawnRadial(16, new THREE.Vector3(pBase.x, pBase.y + 0.85, pBase.z),
          (i) => new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), toonMat(cols[i % cols.length])),
          2.0, 2.4, 1.4, { gravity: -2.2 });
      }
      if (u >= 0.40) {
        this.patientAnchor.position.y = pBase.y + Math.abs(Math.sin(t * 11)) * 0.35;
        this.patientAnchor.rotation.y = -0.36 + Math.sin(t * 10) * 0.48;
        this.patientAnchor.rotation.z = Math.sin(t * 10) * 0.16;
        if (this.actRefs.rainbowAura) this.actRefs.rainbowAura.rotation.z = t * 5;
      }
    }
    if (doctorRig && u > 0.35) this.doctorAnchor.position.y = this.doctorBasePos.y + Math.abs(Math.sin(t * 9)) * 0.16;
  }

  _updateFail(dt, u, t) {
    const pBase = this.patientBasePos;
    if (this.symptomId === 'cold') {
      if (this.actRefs.dizzyStars) this.actRefs.dizzyStars.rotation.y = t * 5.2;
      if (this.actRefs.redFlush) this.actRefs.redFlush.scale.setScalar(1 + Math.sin(t * 16) * 0.08);
      this.patientAnchor.rotation.z = Math.sin(t * 10) * 0.18;
      if (Math.random() < dt * 11 && u < 0.88) {
        const puff = new THREE.Mesh(
          new THREE.SphereGeometry(0.16, 10, 8),
          new THREE.MeshStandardMaterial({ color: 0xE2E8F0, transparent: true, opacity: 0.78 })
        );
        this._spawnParticle(puff,
          new THREE.Vector3(pBase.x + (Math.random() - 0.5) * 0.4, pBase.y + this.patientHeadY + 0.1, pBase.z),
          new THREE.Vector3((Math.random() - 0.5) * 0.7, 1.9 + Math.random() * 0.9, (Math.random() - 0.5) * 0.4),
          0.85, { gravity: 0.4, grow: true });
      }
    } else if (this.symptomId === 'hurt') {
      if (this.actRefs.mummy) {
        this.actRefs.mummy.children.forEach((band, idx) => {
          band.scale.setScalar(Math.max(0.01, Math.min(1, (u * 2.2) - idx * 0.14)));
        });
        this.actRefs.mummy.rotation.z = Math.sin(t * 9.5) * 0.28;
      }
      this.patientAnchor.rotation.z = Math.sin(t * 9.5) * 0.28;
      this.patientAnchor.position.x = pBase.x + Math.sin(t * 5.2) * 0.22;
    } else {
      const bb = this.actRefs.bigBubble;
      if (bb && u < 0.44) {
        const s = 0.12 + (u / 0.44) * 2.25;
        bb.scale.set(s * (1 + Math.sin(t * 24) * 0.08), s, s);
      } else if (bb && !this.firedMid) {
        this.firedMid = true;
        bb.visible = false;
        if (this.actRefs.shockD) this.actRefs.shockD.visible = true;
        if (this.actRefs.shockP) this.actRefs.shockP.visible = true;
        this._spawnRadial(20, new THREE.Vector3(pBase.x - 0.1, pBase.y + 0.85, pBase.z + 0.4),
          (i) => new THREE.Mesh(
            new THREE.SphereGeometry(0.14 + Math.random() * 0.08, 10, 8),
            new THREE.MeshStandardMaterial({ color: i % 2 ? 0xE0F2FE : 0xF0ABFC, transparent: true, opacity: 0.8 })
          ), 3.0, 2.2, 1.15, { gravity: -1.8, grow: true });
      }
      if (u >= 0.44) {
        const recoilU = Math.min(1, (u - 0.44) / 0.36);
        const hop = Math.sin(recoilU * Math.PI) * 0.78;
        const back = Math.sin(recoilU * Math.PI) * 0.45;
        this.doctorAnchor.position.set(this.doctorBasePos.x - back, this.doctorBasePos.y + hop, this.doctorBasePos.z);
        this.doctorAnchor.rotation.z = Math.sin(recoilU * Math.PI) * 0.25;
        this.patientAnchor.position.set(pBase.x + back * 0.65, pBase.y + hop, pBase.z);
        this.patientAnchor.rotation.z = -Math.sin(recoilU * Math.PI) * 0.25;
      }
    }
  }

  _updateParticles(dt) {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        if (p.mesh && p.mesh.parent) p.mesh.parent.remove(p.mesh);
        if (p.mesh) disposeObject3D(p.mesh);
        this.particles.splice(i, 1);
        continue;
      }
      p.vel.y += p.gravity * dt;
      p.mesh.position.addScaledVector(p.vel, dt);
      p.mesh.rotation.y += p.spin * dt;
      const ratio = p.life / p.maxLife;
      const sc = p.grow ? (1 + (1 - ratio) * 0.75) * Math.min(1, ratio * 3) : Math.max(0.05, ratio);
      p.mesh.scale.setScalar(sc);
    }
  }

  dispose() {
    this._clearGroup(this.idleGroup);
    this._clearGroup(this.actionGroup);
    this._clearParticles();
    if (this.idleGroup.parent) this.idleGroup.parent.remove(this.idleGroup);
    if (this.actionGroup.parent) this.actionGroup.parent.remove(this.actionGroup);
  }
}
