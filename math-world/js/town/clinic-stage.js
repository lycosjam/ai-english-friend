/* =========================================================
 * js/town/clinic-stage.js · 3D 병원 실내 무대(고정 카메라 세트장) 씬 전환 컨트롤러
 * - 왼쪽: 내 영웅 + 3D 의사 반사경 머리띠 / 오른쪽 침대: 랜덤 3D 환자
 * - 실내 소품 빌더는 clinic-room-props.js로 분리, 나가기 시 마을 원복 & 완전 dispose
 * ========================================================= */
import * as THREE from '../../vendor/three.module.js';
import { CuteChibiHeroRig } from '../myth-3d.js?v=20261230a';
import { disposeObject3D } from '../world/three-utils.js?v=20261207l';
import { buildClinicRoomProps, buildDoctorHeadMirror } from './clinic-room-props.js?v=20261231b';
import { spawnClinicPatient3D } from './clinic-patients.js?v=20261231b';
import { ClinicFxController } from './clinic-fx.js?v=20261231b';

export class ClinicIndoorStage {
  constructor(engine, opts = {}) {
    this.engine = engine;
    this.disposed = false;
    this.paused = false;
    this.rafId = null;
    this.lastTs = 0;
    this.elapsed = 0;
    this.textures = [];
    this.returnPos = opts.returnPos || { x: 0, y: 0, z: 2.2 };

    // 기존 마을 씬 상태 백업 후 엔진 정지
    this.saved = {
      background: engine.scene.background,
      fog: engine.scene.fog,
      hemiIntensity: engine.hemiLight ? engine.hemiLight.intensity : 0.85,
      sunIntensity: engine.sunLight ? engine.sunLight.intensity : 1.35,
      sunPos: engine.sunLight ? engine.sunLight.position.clone() : new THREE.Vector3(14, 24, 16),
      playerVisible: engine.playerPivot.visible,
      shadowVisible: engine.playerShadow.visible,
      guideVisible: engine.guideArrow.visible,
      camFov: engine.camera.fov
    };

    engine.setPaused(true);
    if (engine.townData) engine.townData.group.visible = false;
    engine.playerPivot.visible = false;
    engine.playerShadow.visible = false;
    engine.guideArrow.visible = false;

    engine.scene.background = new THREE.Color(0xE0F2FE);
    engine.scene.fog = null;
    if (engine.hemiLight) engine.hemiLight.intensity = 1.15;
    if (engine.sunLight) {
      engine.sunLight.intensity = 1.35;
      engine.sunLight.position.set(4, 10, 9);
    }

    this.root = new THREE.Group();
    this.root.name = 'TownClinicIndoorStage';
    buildClinicRoomProps(this.root, this.textures);

    // 왼쪽: 내 영웅 + 3D 의사 반사경 머리띠
    this.doctorAnchor = new THREE.Group();
    this.doctorAnchor.position.set(-1.22, 0.02, 0.12);
    this.doctorAnchor.rotation.y = 0.42;
    this.root.add(this.doctorAnchor);

    const eq = (window.WorldApp && window.WorldApp.state && window.WorldApp.state.get)
      ? window.WorldApp.state.get().equipped
      : { heroId: 'apollo_kid' };
    this.doctorRig = new CuteChibiHeroRig(eq);
    this.doctorRig.root.scale.setScalar(0.92);
    this.doctorMirror = buildDoctorHeadMirror();
    if (this.doctorRig.headGroup) this.doctorRig.headGroup.add(this.doctorMirror);
    this.doctorAnchor.add(this.doctorRig.root);

    // 오른쪽 진료 침대 위: 랜덤 환자 앵커
    this.patientAnchor = new THREE.Group();
    this.patientAnchor.position.set(1.22, 0.74, -0.10);
    this.patientAnchor.rotation.y = -0.36;
    this.root.add(this.patientAnchor);

    this.patientEntry = null;
    this.fx = new ClinicFxController(this.root, this.doctorAnchor, this.patientAnchor);
    engine.scene.add(this.root);

    this._onResize = () => { this.updateCamera(); if (this.paused) this.renderOnce(); };
    this._onVisibility = () => {
      if (document.visibilityState === 'hidden') this._stopLoop();
      else if (!this.disposed && !this.paused) this._startLoop();
    };
    window.addEventListener('resize', this._onResize);
    document.addEventListener('visibilitychange', this._onVisibility);

    this.updateCamera();
    this._startLoop();
  }

  updateCamera() {
    if (this.disposed) return;
    const el = this.engine.renderer.domElement;
    const w = Math.max(240, el.clientWidth || window.innerWidth);
    const h = Math.max(240, el.clientHeight || window.innerHeight);
    const aspect = w / h;
    const isPortrait = aspect < 0.85;
    this.engine.camera.clearViewOffset();
    this.engine.camera.aspect = aspect;
    this.engine.camera.fov = isPortrait ? 48 : 42;
    const zDist = isPortrait ? Math.min(8.6, Math.max(6.4, 5.1 / aspect)) : 5.9;
    this.engine.camera.position.set(0, isPortrait ? 2.15 : 1.98, zDist);
    this.engine.camera.lookAt(0, 1.15, -0.15);
    this.engine.camera.updateProjectionMatrix();
  }

  setPatient(patientSpec, symptom) {
    if (this.patientEntry) {
      this.patientAnchor.remove(this.patientEntry.group);
      this.patientEntry.dispose();
      this.patientEntry = null;
    }
    this.patientEntry = spawnClinicPatient3D(patientSpec);
    this.patientAnchor.add(this.patientEntry.group);
    this.fx.setSymptom(symptom.id, this.patientEntry.headY, this.patientEntry.centerY);
    this.doctorRig.setMood(false);
    this.patientEntry.setHappy(false);
    if (this.paused) this.renderOnce();
  }

  resetSymptomIdle(symptom) {
    if (!this.patientEntry) return;
    this.fx.setSymptom(symptom.id, this.patientEntry.headY, this.patientEntry.centerY);
    this.doctorRig.setMood(false);
    this.patientEntry.setHappy(false);
    if (this.paused) this.renderOnce();
  }

  playOutcome(isSuccess, onDone) {
    if (isSuccess) {
      this.doctorRig.playAnim('cheer', 1.4);
      if (this.patientEntry) this.patientEntry.setHappy(true);
    } else {
      this.doctorRig.setMood(false);
      if (this.patientEntry) this.patientEntry.setHappy(false);
    }
    this.fx.playOutcome(isSuccess, onDone);
  }

  setPaused(flag) {
    const next = !!flag;
    if (this.paused === next) return;
    this.paused = next;
    if (next) this._stopLoop();
    else if (!this.disposed) this._startLoop();
  }

  renderOnce() {
    if (!this.disposed) this.engine.renderer.render(this.engine.scene, this.engine.camera);
  }

  _stopLoop() {
    if (this.rafId != null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  _startLoop() {
    if (this.rafId != null || this.disposed || this.paused) return;
    this.lastTs = performance.now();
    const step = (ts) => {
      if (this.disposed || this.paused) {
        this.rafId = null;
        return;
      }
      this.rafId = requestAnimationFrame(step);
      const dt = Math.min(0.05, Math.max(0.001, (ts - this.lastTs) / 1000));
      this.lastTs = ts;
      this.elapsed += dt;

      if (this.doctorRig) this.doctorRig.update(dt);
      if (this.patientEntry) {
        const mood = this.fx.phase === 'success' ? 'happy' : 'idle';
        this.patientEntry.update(dt, this.elapsed, mood);
      }
      if (this.fx) this.fx.update(dt, this.elapsed, this.doctorRig, this.patientEntry);
      this.engine.renderer.render(this.engine.scene, this.engine.camera);
    };
    this.rafId = requestAnimationFrame(step);
  }

  dispose(restoreToTown = true) {
    if (this.disposed) return;
    this.disposed = true;
    this._stopLoop();
    window.removeEventListener('resize', this._onResize);
    document.removeEventListener('visibilitychange', this._onVisibility);

    if (this.fx) { this.fx.dispose(); this.fx = null; }
    if (this.patientEntry) {
      this.patientAnchor.remove(this.patientEntry.group);
      this.patientEntry.dispose();
      this.patientEntry = null;
    }
    if (this.doctorRig) {
      this.doctorAnchor.remove(this.doctorRig.root);
      this.doctorRig.dispose();
      this.doctorRig = null;
    }
    this.textures.forEach((t) => { try { t.dispose(); } catch (_) {} });
    this.textures.length = 0;

    if (this.root) {
      this.engine.scene.remove(this.root);
      disposeObject3D(this.root);
      this.root = null;
    }

    const sv = this.saved;
    this.engine.scene.background = sv.background;
    this.engine.scene.fog = sv.fog;
    if (this.engine.hemiLight) this.engine.hemiLight.intensity = sv.hemiIntensity;
    if (this.engine.sunLight) {
      this.engine.sunLight.intensity = sv.sunIntensity;
      this.engine.sunLight.position.copy(sv.sunPos);
    }
    this.engine.camera.clearViewOffset();
    this.engine.camera.fov = sv.camFov || 48;
    this.engine.camera.updateProjectionMatrix();

    this.engine.playerPivot.visible = true;
    this.engine.playerShadow.visible = sv.shadowVisible;
    this.engine.guideArrow.visible = sv.guideVisible;

    if (restoreToTown && this.engine.mode === 'town' && this.engine.townData) {
      this.engine.townData.group.visible = true;
      this.engine.resetPlayerPos(this.returnPos.x, 0, this.returnPos.z);
      this.engine._snapCamera();
      this.engine._proxAcc = 0.2;
      this.engine._updateProximityUI();
      this.engine.setPaused(false);
    } else if (!this.engine.suspended) {
      this.engine.setPaused(false);
    }
  }
}
