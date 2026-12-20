/* =========================================================
 * js/world/arena/arena-manager.js · 놀이터 통합 경기장 매니저 (단일 진입점)
 * - world3d.js와 개별 모드(arena-sled.js, arena-race.js)를 연결
 * - API: start(mode, opts), update(dt, inputX, jumpPressed, elapsed, camera),
 *        triggerAction(), triggerSwipe(dir), stop(), getHudState(), getCameraTargets()
 * ========================================================= */
import { resolveArenaPetIds, CountdownController } from './arena-shared.js?v=20261220d';
import { createSledMode } from './arena-sled.js?v=20261220d';
import { createRaceMode } from './arena-race.js?v=20261220d';

function playCountdownSound(text) {
  try {
    const s = window.MathBank && window.MathBank.sound;
    if (!s) return;
    if (text === 'GO!') s.playCorrect();
    else if (text) s.playPop();
  } catch (_) {}
}

export class PlaygroundArenaManager {
  constructor(opts = {}) {
    this.scene = opts.scene || null;
    this.playerPivot = opts.playerPivot || null;
    this.heroRig = opts.heroRig || null;
    this.spawnBurst = typeof opts.spawnBurst === 'function' ? opts.spawnBurst : () => {};
    this.onHudUpdate = typeof opts.onHudUpdate === 'function' ? opts.onHudUpdate : () => {};
    this.onCountdown = typeof opts.onCountdown === 'function' ? opts.onCountdown : () => {};
    this.onFinish = typeof opts.onFinish === 'function' ? opts.onFinish : () => {};
    this.onToast = typeof opts.onToast === 'function' ? opts.onToast : () => {};
    this.isMobile = !!opts.isMobile;

    this.activeMode = null;
    this.modeName = null;
    this.countdown = null;
    this.bestScore = 0;
    this.bestTimeSec = null;
    this._hudAcc = 0;
    this._lastHudKey = '';
  }

  start(mode, opts = {}) {
    this.stop();

    const targetMode = mode === 'race' ? 'race' : 'sled';
    const petIds = resolveArenaPetIds(opts.activePetIds);
    this.modeName = targetMode;
    this.bestScore = Math.max(0, Math.floor(Number(opts.bestScore) || 0));
    this.bestTimeSec = (opts.bestTimeSec != null && Number.isFinite(Number(opts.bestTimeSec)) && Number(opts.bestTimeSec) > 0)
      ? Math.round(Number(opts.bestTimeSec) * 100) / 100
      : null;

    const ctx = {
      scene: this.scene,
      playerPivot: this.playerPivot,
      heroRig: this.heroRig,
      spawnBurst: this.spawnBurst,
      onToast: this.onToast,
      petIds,
      isMobile: this.isMobile,
      onFinish: (result) => {
        this.onFinish(result);
      }
    };

    this.activeMode = targetMode === 'race' ? createRaceMode(ctx) : createSledMode(ctx);
    this._hudAcc = 0;
    this._lastHudKey = '';

    this.countdown = new CountdownController((text) => {
      this.onCountdown(text);
      if (text) playCountdownSound(text);
      if (text === 'GO!' && this.activeMode) {
        this.activeMode.setPhase('racing');
      }
    });
    this.countdown.start();
    this.onHudUpdate(this.getHudState());
  }

  update(dt, inputX = 0, jumpPressed = false, elapsed = 0, camera = null) {
    if (!this.activeMode) return;

    if (this.countdown && this.countdown.isActive()) {
      this.countdown.update(dt);
    }

    if (jumpPressed) {
      this.triggerAction();
    }

    this.activeMode.update(dt, inputX, elapsed, camera);

    this._hudAcc += dt;
    if (this._hudAcc >= 0.055) {
      this._hudAcc = 0;
      const hud = this.getHudState();
      const bannerSeq = hud.itemBanner ? hud.itemBanner.seq : 0;
      const key = `${hud.phase}|${hud.score}|${hud.timeSec}|${hud.remainMeters}|${hud.progressPct}|${hud.sector}|${hud.rank}|${hud.boostActive}|${hud.starActive}|${hud.incomingWarning}|${bannerSeq}|${Math.round((hud.boostReadyRatio || 0) * 20)}`;
      if (key !== this._lastHudKey || hud.phase === 'racing') {
        this._lastHudKey = key;
        this.onHudUpdate(hud);
      }
    }
  }

  triggerAction() {
    if (!this.activeMode) return false;
    return this.activeMode.triggerAction();
  }

  triggerSwipe(dir) {
    if (!this.activeMode || typeof this.activeMode.triggerSwipe !== 'function') return;
    this.activeMode.triggerSwipe(dir);
  }

  stop() {
    if (this.activeMode) {
      try { this.activeMode.dispose(); } catch (_) {}
      this.activeMode = null;
    }
    this.modeName = null;
    this.countdown = null;
    this._hudAcc = 0;
    this._lastHudKey = '';
    this.onCountdown('');

    if (this.playerPivot) {
      this.playerPivot.rotation.set(0, 0, 0);
    }
    if (this.heroRig) {
      if (this.heroRig.root) this.heroRig.root.rotation.set(0, 0, 0);
      if (this.heroRig.legL) this.heroRig.legL.rotation.x = 0;
      if (this.heroRig.legR) this.heroRig.legR.rotation.x = 0;
      if (this.heroRig.armL) this.heroRig.armL.rotation.x = 0;
      if (this.heroRig.armR) this.heroRig.armR.rotation.x = 0;
      if (this.heroRig.bodyBounce) {
        this.heroRig.bodyBounce.position.y = 0;
        this.heroRig.bodyBounce.rotation.x = 0;
      }
    }
  }

  isActive() {
    return !!this.activeMode;
  }

  getArenaMode() {
    return this.modeName;
  }

  getHudState() {
    if (!this.activeMode) {
      return {
        mode: null,
        phase: 'idle',
        score: 0,
        bestScore: 0,
        timeSec: 0,
        bestTimeSec: null,
        remainMeters: 0,
        progressPct: 0,
        sector: 1,
        totalSectors: 5,
        sectorName: '',
        lap: 1,
        totalLaps: 1,
        rank: 1,
        totalRacers: 4,
        boostReadyRatio: 1,
        boostActive: false,
        countdownText: '',
        minimap: null
      };
    }
    const base = this.activeMode.getHudState();
    return Object.assign({}, base, {
      bestScore: this.bestScore,
      bestTimeSec: this.bestTimeSec,
      countdownText: this.countdown ? this.countdown.getText() : ''
    });
  }

  getCameraTargets() {
    if (!this.activeMode) return null;
    return this.activeMode.getCameraTargets();
  }
}
