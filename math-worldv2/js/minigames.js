/* =========================================================
   js/minigames.js · 신전 게임장 통합 매니저 (5종 게임 js/arcade/* 로 분리)
   - world3d.js 의 import { ArcadeManager } from './minigames.js' 100% 호환 유지
   ========================================================= */
import * as THREE from '../../math-myth-2/vendor/three.module.js';
import { ARCADE_CATALOG } from './arcade/shared.js?v=20261207d';
import { createSmashGame } from './arcade/smash.js?v=20261207d';
import { createParkourGame } from './arcade/parkour.js?v=20261207d';
import { createSlimeGame } from './arcade/slime.js?v=20261207d';
import { createRainGame } from './arcade/rain.js?v=20261207d';
import { createMazeGame } from './arcade/maze.js?v=20261207d';

const WorldApp = (window.WorldApp = window.WorldApp || {});
WorldApp.arcadeCatalog = ARCADE_CATALOG;

export { ARCADE_CATALOG };

const GAME_FACTORIES = {
  smash: createSmashGame,
  parkour: createParkourGame,
  slime: createSlimeGame,
  rain: createRainGame,
  maze: createMazeGame
};

export class ArcadeManager {
  constructor(engineHooks) {
    this.hooks = engineHooks;
    this.active = null;
    this.gameMeta = null;
    this.score = 0;
    this.timeLeft = 0;
    this.ended = false;
  }

  isActive() {
    return !!this.active;
  }

  getActiveEnv() {
    if (!this.active) return null;
    return {
      bounds: this.active.bounds,
      isCircular: !!this.active.isCircular,
      noFloorClamp: !!this.active.noFloorClamp,
      platforms: this.active.platforms || [],
      wallBoxes: this.active.wallBoxes || []
    };
  }

  /* world3d 이동 루프에서 호출할 경계·미로 벽 슬라이딩 충돌 보정 유틸 */
  clampPlayerPosition(pos, playerRadius = 0.45) {
    if (!this.active || !pos) return;
    const lim = this.active.bounds || 12;
    if (this.active.isCircular) {
      const dist = Math.hypot(pos.x, pos.z);
      if (dist > lim) {
        pos.x = (pos.x / dist) * lim;
        pos.z = (pos.z / dist) * lim;
      }
    } else {
      pos.x = Math.max(-lim, Math.min(lim, pos.x));
      pos.z = Math.max(-lim, Math.min(lim, pos.z));
    }

    const walls = this.active.wallBoxes;
    if (walls && walls.length) {
      for (let i = 0; i < walls.length; i++) {
        const w = walls[i];
        const cx = Math.max(w.minX, Math.min(w.maxX, pos.x));
        const cz = Math.max(w.minZ, Math.min(w.maxZ, pos.z));
        const dx = pos.x - cx;
        const dz = pos.z - cz;
        const dSq = dx * dx + dz * dz;
        if (dSq < playerRadius * playerRadius) {
          const d = Math.sqrt(dSq);
          if (d > 0.0001) {
            const push = playerRadius - d;
            pos.x += (dx / d) * push;
            pos.z += (dz / d) * push;
          } else {
            const dl = Math.abs(pos.x - w.minX);
            const dr = Math.abs(w.maxX - pos.x);
            const dt = Math.abs(pos.z - w.minZ);
            const db = Math.abs(w.maxZ - pos.z);
            const m = Math.min(dl, dr, dt, db);
            if (m === dl) pos.x = w.minX - playerRadius;
            else if (m === dr) pos.x = w.maxX + playerRadius;
            else if (m === dt) pos.z = w.minZ - playerRadius;
            else pos.z = w.maxZ + playerRadius;
          }
        }
      }
    }
  }

  start(gameId) {
    this.stop();
    const meta = ARCADE_CATALOG.find((g) => g.id === gameId) || ARCADE_CATALOG[0];
    this.gameMeta = meta;
    this.score = 0;
    this.timeLeft = meta.duration;
    this.ended = false;

    const hostApi = {
      playerPivot: this.hooks.playerPivot,
      heroRig: this.hooks.heroRig,
      spawnBurst: (x, y, z, col, cnt) => this.hooks.spawnBurst(x, y, z, col, cnt),
      jump: () => this.hooks.jump(),
      isGrounded: () => this.hooks.isGrounded(),
      getVelY: () => this.hooks.getVelY(),
      setVelY: (v) => this.hooks.setVelY(v),
      pointArrowTo: (tx, tz) => this.hooks.pointArrowTo(tx, tz),
      getTimeLeft: () => this.timeLeft,
      addScore: (delta) => {
        this.score = Math.max(0, this.score + Math.round(delta));
        this._emitHud();
      },
      showToast: (msg) => { if (this.hooks.onToast) this.hooks.onToast(msg); },
      setGuide: (guide, ico, label, showBtn) => {
        if (this.hooks.onGuideUpdate) {
          this.hooks.onGuideUpdate({ guide, ico, label, visible: !!showBtn });
        }
      },
      finishNow: () => { this._complete(); }
    };

    const factory = GAME_FACTORIES[meta.id] || createMazeGame;
    this.active = factory(hostApi);

    this.hooks.scene.add(this.active.group);
    this.hooks.scene.background = new THREE.Color(this.active.skyColor || 0x7DD3FC);
    const sp = this.active.spawnPos || { x: 0, y: 0, z: 0 };
    this.hooks.resetPlayerPos(sp.x, sp.y, sp.z);
    this.hooks.showGuideArrow(meta.id === 'parkour' || meta.id === 'maze');
    this._emitHud();
  }

  stop() {
    if (this.active && this.active.group) {
      this.hooks.scene.remove(this.active.group);
      const seenGeo = new Set();
      const seenMat = new Set();
      this.active.group.traverse((obj) => {
        if (obj.geometry && !seenGeo.has(obj.geometry)) {
          seenGeo.add(obj.geometry);
          try { obj.geometry.dispose(); } catch (_) {}
        }
        const mats = Array.isArray(obj.material) ? obj.material : (obj.material ? [obj.material] : []);
        for (const m of mats) {
          if (!m || seenMat.has(m)) continue;
          seenMat.add(m);
          if (m.map) { try { m.map.dispose(); } catch (_) {} }
          try { m.dispose(); } catch (_) {}
        }
      });
    }
    this.active = null;
    this.gameMeta = null;
    this.ended = false;
    this.hooks.showGuideArrow(false);
  }

  triggerAction() {
    if (this.active && !this.ended && this.active.onAction) {
      this.active.onAction();
    }
  }

  triggerTap() {
    if (this.active && !this.ended && this.active.onTap) {
      this.active.onTap();
    }
  }

  _emitHud() {
    if (this.hooks.onHudUpdate && this.gameMeta) {
      this.hooks.onHudUpdate({
        gameId: this.gameMeta.id,
        name: this.gameMeta.name,
        icon: this.gameMeta.icon,
        score: this.score,
        timeLeft: Math.ceil(Math.max(0, this.timeLeft))
      });
    }
  }

  _complete() {
    if (this.ended || !this.gameMeta) return;
    this.ended = true;
    // 보너스 캐쉬 계산 (스트레스 해소용 보너스: 15 ~ 35 캐쉬)
    const cashReward = Math.min(35, Math.max(15, 15 + Math.floor(this.score / 25)));
    const payload = {
      gameId: this.gameMeta.id,
      name: this.gameMeta.name,
      icon: this.gameMeta.icon,
      score: this.score,
      cashReward: cashReward
    };
    if (this.hooks.onFinish) this.hooks.onFinish(payload);
  }

  update(dt, elapsed) {
    if (!this.active || this.ended) return;
    const prevSec = Math.ceil(this.timeLeft);
    this.timeLeft -= dt;
    if (Math.ceil(this.timeLeft) !== prevSec) {
      this._emitHud();
    }
    if (this.timeLeft <= 0) {
      this.timeLeft = 0;
      this._emitHud();
      this._complete();
      return;
    }
    if (this.active.update) {
      this.active.update(dt, elapsed, this.timeLeft);
    }
  }
}
