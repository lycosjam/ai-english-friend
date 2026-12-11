/**
 * merge-rpg/js/core/merge-battle-sim.js (v3.0)
 * 15칸 보드 전원 출격 자동 전투 엔진 (3D 전장 + headless balance-sim 공용)
 */
import {
  BOARD_SLOTS, MONSTERS, RULES, SKILLS, getStageMultiplier
} from '../data/merge-config.js?v=20261211b';
import { computeUnitStats, getBoardUnits } from './merge-roster.js?v=20261211b';
import { consumeSelectedBooster } from './merge-shop.js?v=20261211b';
import { mergeStore } from './merge-store.js?v=20261211b';

const ARENA_MONSTER_POOLS = {
  1: ['slime', 'goblin', 'golem', 'bat', 'wolf', 'yeti'],
  2: ['scorp', 'lizard', 'giant', 'scarab', 'mummy', 'sphinx']
};

export function getStageInfo(stageNum, arenaNum = 1) {
  const arena = Math.max(1, Math.floor(Number(arenaNum) || 1));
  const stage = Math.max(1, Math.floor(Number(stageNum) || 1));
  const totalStage = (arena - 1) * RULES.MAX_STAGE_PER_ARENA + stage;
  const isBoss = (stage % 5 === 0);
  const mult = getStageMultiplier(stage, arena);
  const pool = ARENA_MONSTER_POOLS[((arena - 1) % 2) + 1];
  const escortCount = isBoss ? Math.min(4, 2 + Math.floor(totalStage / 75)) : 0;
  const waveCount = isBoss ? 1 : (totalStage >= 6 ? 2 : 1);
  const perWave = isBoss ? (1 + escortCount) : Math.min(6, 3 + Math.floor(totalStage / 50));
  const monsterCount = isBoss ? (1 + escortCount) : (waveCount * perWave);
  const bossMonsterId = pool[(Math.floor(totalStage / 5) - 1 + pool.length) % pool.length];
  return {
    arena,
    stage,
    isBoss,
    mult,
    waveCount,
    perWave,
    escortCount,
    monsterCount,
    bossMonsterId
  };
}

export class MergeBattleSim {
  constructor(hooks = {}) {
    this.hooks = hooks;
    this.running = false;
    this.finished = false;
    this.speed = 1;
    this.elapsed = 0;
    this.stage = 1;
    this.arena = 1;
    this.isBossStage = false;
    this.waveIndex = 0;
    this.waves = [];
    this.allies = [];
    this.enemies = [];
    this.projectiles = [];
    this.activeBooster = null;
    this.teamAtkBuffTimer = 0;
    this._enemySeq = 1;
    this._projSeq = 1;
  }

  setSpeed(spd) {
    this.speed = spd === 2 ? 2 : 1;
  }

  buildPreviewEnemies(stage, arena = 1) {
    this._enemySeq = 1;
    const waves = this._createStageWaves(stage, arena);
    return waves[0] || [];
  }

  start(opts = {}) {
    const state = opts.state || mergeStore.state;
    this.stage = Math.max(1, Math.floor(Number(opts.stage || state.stage.current) || 1));
    this.arena = Math.max(1, Math.floor(Number(opts.arena || state.arena) || 1));
    this.isBossStage = (this.stage % 5 === 0);
    this.elapsed = 0;
    this.finished = false;
    this.teamAtkBuffTimer = 0;
    this.projectiles = [];
    this._enemySeq = 1;
    this._projSeq = 1;

    this.activeBooster = opts.headless
      ? (opts.booster || null)
      : consumeSelectedBooster();

    this.allies = this._buildAllies(state, this.activeBooster);
    if (this.allies.length === 0) {
      return { ok: false, reason: 'no_allies' };
    }

    this.waves = this._createStageWaves(this.stage, this.arena);
    this.waveIndex = 0;
    this.enemies = this.waves[0] || [];
    this.running = true;

    if (this.hooks.onStart) this.hooks.onStart(this);
    return { ok: true, allies: this.allies, enemies: this.enemies };
  }

  stop() {
    if (!this.running) return;
    this.running = false;
    this.finished = true;
    this.projectiles = [];
    if (this.hooks.onStop) this.hooks.onStop(this);
  }

  _buildAllies(state, booster) {
    const buffs = {
      hpBonus: booster ? (booster.hpBonus || 0) : 0,
      atkBonus: booster ? (booster.atkBonus || 0) : 0,
      spdBonus: booster ? (booster.spdBonus || 0) : 0
    };
    const placed = getBoardUnits(state);
    return placed.map(({ slotIdx, unit }) => {
      const slot = BOARD_SLOTS[slotIdx];
      const st = computeUnitStats(unit, buffs);
      return {
        id: unit.uid,
        side: 'ally',
        slotIdx,
        unit,
        heroId: unit.heroId,
        name: st.meta.name,
        meta: st.meta,
        branch: unit.branch,
        tier: unit.tier,
        transcend: unit.transcend || 0,
        role: st.role,
        skill: st.skill,
        maxHp: st.maxHp,
        hp: st.maxHp,
        atk: st.atk,
        spd: st.spd,
        range: st.range,
        x: slot.x,
        z: slot.z,
        homeX: slot.x,
        homeZ: slot.z,
        facing: Math.PI,
        alive: true,
        atkTimer: 0.25 + (slotIdx % 5) * 0.05,
        hitCount: 0,
        flashTimer: 0,
        moveSpeed: st.role === 'melee' ? 2.15 : 1.75
      };
    });
  }

  _createStageWaves(stage, arena) {
    const totalStage = (arena - 1) * RULES.MAX_STAGE_PER_ARENA + stage;
    const mult = getStageMultiplier(stage, arena);
    const isBoss = (stage % 5 === 0);
    const pool = ARENA_MONSTER_POOLS[((arena - 1) % 2) + 1];
    const baseHp = 480 * mult;
    const baseAtk = 32 * mult;

    if (isBoss) {
      const bossId = pool[(Math.floor(totalStage / 5) - 1 + pool.length) % pool.length];
      const escortId = pool[totalStage % pool.length];
      const escortCount = Math.min(4, 2 + Math.floor(totalStage / 75));
      const wave = [];

      wave.push(this._makeEnemy(bossId, {
        isBoss: true,
        hp: Math.round(baseHp * 3.6),
        atk: Math.round(baseAtk * 1.38),
        spd: 0.78,
        range: 1.55,
        x: 0,
        z: -2.45,
        scale: 1.55
      }));

      for (let i = 0; i < escortCount; i++) {
        const offset = (i - (escortCount - 1) / 2) * 1.25;
        wave.push(this._makeEnemy(escortId, {
          isBoss: false,
          hp: Math.round(baseHp * 0.85),
          atk: Math.round(baseAtk * 0.72),
          spd: 0.92,
          range: 1.15,
          x: offset,
          z: -1.35,
          scale: 0.92
        }));
      }
      return [wave];
    }

    const waveCount = totalStage >= 6 ? 2 : 1;
    const perWave = Math.min(6, 3 + Math.floor(totalStage / 50));
    const waves = [];

    for (let w = 0; w < waveCount; w++) {
      const wave = [];
      for (let i = 0; i < perWave; i++) {
        const mId = pool[(stage + w + i) % pool.length];
        const col = i % 3;
        const row = Math.floor(i / 3);
        const x = (col - 1) * 1.35 + (row * 0.22);
        const z = -1.65 - row * 1.02;
        wave.push(this._makeEnemy(mId, {
          isBoss: false,
          hp: Math.round(baseHp * (w === 1 ? 1.08 : 0.95)),
          atk: Math.round(baseAtk * 0.85),
          spd: 0.90,
          range: 1.15,
          x,
          z,
          scale: 0.96
        }));
      }
      waves.push(wave);
    }
    return waves;
  }

  _makeEnemy(monsterId, spec) {
    const meta = MONSTERS.find((m) => m.id === monsterId) || MONSTERS[0];
    return {
      id: `e_${this._enemySeq++}`,
      side: 'enemy',
      monsterId: meta.id,
      name: spec.isBoss ? `보스 ${meta.name}` : meta.name,
      color: meta.color,
      isBoss: !!spec.isBoss,
      maxHp: Math.max(20, spec.hp),
      hp: Math.max(20, spec.hp),
      atk: Math.max(2, spec.atk),
      spd: spec.spd || 0.9,
      range: spec.range || 1.15,
      x: spec.x,
      z: spec.z,
      facing: 0,
      scale: spec.scale || 1.0,
      alive: true,
      atkTimer: 0.45 + Math.random() * 0.35,
      hitCount: 0,
      slowTimer: 0,
      flashTimer: 0,
      moveSpeed: spec.isBoss ? 1.15 : 1.55
    };
  }

  step(rawDt) {
    if (!this.running || this.finished) return;
    const dt = Math.min(0.06, rawDt) * this.speed;
    this.elapsed += dt;

    if (this.teamAtkBuffTimer > 0) {
      this.teamAtkBuffTimer = Math.max(0, this.teamAtkBuffTimer - dt);
    }

    for (const a of this.allies) {
      if (a.flashTimer > 0) a.flashTimer = Math.max(0, a.flashTimer - dt);
    }
    for (const e of this.enemies) {
      if (e.flashTimer > 0) e.flashTimer = Math.max(0, e.flashTimer - dt);
    }

    // 시각 투사체 이동
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const p = this.projectiles[i];
      p.t += dt / p.dur;
      if (p.t >= 1) {
        this.projectiles.splice(i, 1);
      } else {
        p.x = p.sx + (p.tx - p.sx) * p.t;
        p.z = p.sz + (p.tz - p.sz) * p.t;
      }
    }

    const aliveAllies = this.allies.filter((a) => a.alive);
    const aliveEnemies = this.enemies.filter((e) => e.alive);

    if (aliveAllies.length === 0) {
      this._finish(false);
      return;
    }

    if (aliveEnemies.length === 0) {
      if (this.waveIndex + 1 < this.waves.length) {
        this.waveIndex += 1;
        this.enemies = this.waves[this.waveIndex];
        if (this.hooks.onWaveChange) this.hooks.onWaveChange(this.waveIndex, this.enemies);
        return;
      }
      this._finish(true);
      return;
    }

    for (const a of aliveAllies) {
      const target = this._findNearest(a, aliveEnemies);
      if (!target) continue;
      a.facing = Math.atan2(target.x - a.x, target.z - a.z);
      const dist = this._dist(a, target);
      if (dist > a.range) {
        this._moveToward(a, target, a.moveSpeed * dt);
      } else {
        a.atkTimer -= dt;
        if (a.atkTimer <= 0) {
          a.atkTimer = 1 / Math.max(0.35, a.spd);
          this._allyAttack(a, target, aliveEnemies);
        }
      }
    }

    for (const e of aliveEnemies) {
      if (!e.alive) continue;
      if (e.slowTimer > 0) e.slowTimer = Math.max(0, e.slowTimer - dt);
      const slowMult = e.slowTimer > 0 ? (1 - SKILLS.slow.slowRate) : 1;

      const curAllies = aliveAllies.filter((a) => a.alive);
      const target = this._findNearest(e, curAllies);
      if (!target) continue;
      e.facing = Math.atan2(target.x - e.x, target.z - e.z);
      const dist = this._dist(e, target);
      if (dist > e.range) {
        this._moveToward(e, target, e.moveSpeed * slowMult * dt);
      } else {
        e.atkTimer -= dt * slowMult;
        if (e.atkTimer <= 0) {
          e.atkTimer = 1 / Math.max(0.3, e.spd);
          this._enemyAttack(e, target);
        }
      }
    }

    if (this.elapsed >= 45) {
      this._finish(false);
    }
  }

  _spawnProjectile(ally, target) {
    if (this.hooks.headless) return;
    this.projectiles.push({
      id: `p_${this._projSeq++}`,
      sx: ally.x,
      sz: ally.z,
      tx: target.x,
      tz: target.z,
      x: ally.x,
      z: ally.z,
      t: 0,
      dur: 0.20,
      angle: Math.atan2(target.x - ally.x, target.z - ally.z),
      color: (ally.meta && ally.meta.colors && ally.meta.colors[0]) || '#38bdf8'
    });
  }

  _allyAttack(ally, target, aliveEnemies) {
    if (this.hooks.onAttack) this.hooks.onAttack(ally, target);
    if (ally.role === 'ranged') this._spawnProjectile(ally, target);

    const buffMult = this.teamAtkBuffTimer > 0 ? (1 + SKILLS.atk_buff.atkBonus) : 1;
    const variance = 1 + (Math.random() * 2 - 1) * RULES.DAMAGE_VARIANCE;
    const isLucky = Math.random() < RULES.LUCKY_HIT_CHANCE;
    const critMult = isLucky ? RULES.LUCKY_HIT_MULT : 1;

    ally.hitCount += 1;
    const triggerSkill = !!ally.skill && ally.hitCount > RULES.SKILL_TRIGGER_HITS;

    if (triggerSkill) {
      ally.hitCount = 0;
      if (ally.skill === 'atk_buff') {
        this.teamAtkBuffTimer = SKILLS.atk_buff.duration;
        if (this.hooks.onSkill) this.hooks.onSkill(ally, SKILLS.atk_buff, target);
      } else if (ally.skill === 'slow') {
        for (const e of aliveEnemies) {
          if (e.alive && this._dist(target, e) <= SKILLS.slow.radius) {
            e.slowTimer = SKILLS.slow.duration;
          }
        }
        if (this.hooks.onSkill) this.hooks.onSkill(ally, SKILLS.slow, target);
      } else if (ally.skill === 'aoe') {
        const aoeDmg = Math.max(1, Math.round(ally.atk * buffMult * SKILLS.aoe.multiplier * variance));
        for (const e of aliveEnemies) {
          if (e.alive && this._dist(target, e) <= SKILLS.aoe.radius) {
            this._damageEnemy(ally, e, aoeDmg, true);
          }
        }
        if (this.hooks.onSkill) this.hooks.onSkill(ally, SKILLS.aoe, target);
        return;
      }
    }

    const dmg = Math.max(1, Math.round(ally.atk * buffMult * variance * critMult));
    this._damageEnemy(ally, target, dmg, isLucky);
  }

  _damageEnemy(ally, enemy, dmg, isCrit = false) {
    if (!enemy.alive) return;
    enemy.hp = Math.max(0, enemy.hp - dmg);
    enemy.flashTimer = 0.14;
    if (this.hooks.onHit) this.hooks.onHit(ally, enemy, dmg, isCrit, 'ally');
    if (enemy.hp <= 0) {
      enemy.alive = false;
      if (this.hooks.onDeath) this.hooks.onDeath(enemy, 'enemy');
    }
  }

  _enemyAttack(enemy, target) {
    if (!target.alive) return;
    enemy.hitCount += 1;
    const isSlam = enemy.isBoss && enemy.hitCount > RULES.BOSS_TRIGGER_HITS;
    if (isSlam) {
      enemy.hitCount = 0;
      if (this.hooks.onBossSlam) this.hooks.onBossSlam(enemy, target);
    } else if (enemy.isBoss && enemy.hitCount === RULES.BOSS_TRIGGER_HITS) {
      if (this.hooks.onBossTelegraph) this.hooks.onBossTelegraph(enemy, target);
    }

    const variance = 1 + (Math.random() * 2 - 1) * RULES.DAMAGE_VARIANCE;
    const mult = isSlam ? RULES.BOSS_SLAM_MULT : 1;
    const dmg = Math.max(1, Math.round(enemy.atk * mult * variance));

    target.hp = Math.max(0, target.hp - dmg);
    target.flashTimer = 0.14;
    if (this.hooks.onHit) this.hooks.onHit(enemy, target, dmg, isSlam, 'enemy');
    if (target.hp <= 0) {
      target.alive = false;
      if (this.hooks.onDeath) this.hooks.onDeath(target, 'ally');
    }
  }

  _finish(victory) {
    this.running = false;
    this.finished = true;
    this.projectiles = [];

    let bossCashReward = 0;
    let advancedStage = false;
    let arenaAdvanced = false;
    let nextArena = this.arena;

    if (victory && !this.hooks.headless) {
      const s = mergeStore.state;
      s.stats.totalBattlesWon = (s.stats.totalBattlesWon || 0) + 1;

      const stageKey = `${this.arena}_${this.stage}`;
      if (this.isBossStage && !s.stage.bossRewardedStages[stageKey]) {
        s.stage.bossRewardedStages[stageKey] = true;
        bossCashReward = RULES.BOSS_CLEAR_CASH;
        mergeStore.addCash(bossCashReward, 'boss_clear');
      }

      if (this.stage > (s.stage.highestCleared || 0)) {
        s.stage.highestCleared = this.stage;
      }
      if (this.stage === s.stage.current) {
        if (this.stage < RULES.MAX_STAGE_PER_ARENA) {
          s.stage.current = this.stage + 1;
          advancedStage = true;
        } else {
          s.arena = this.arena + 1;
          s.stage.current = 1;
          s.stage.highestCleared = 0;
          advancedStage = true;
          arenaAdvanced = true;
          nextArena = s.arena;
        }
      }
      mergeStore.save('battle_win');
    }

    const result = {
      victory,
      stage: this.stage,
      arena: this.arena,
      isBoss: this.isBossStage,
      elapsed: Number(this.elapsed.toFixed(2)),
      bossCashReward,
      bossPotionReward: 0,
      advancedStage,
      arenaAdvanced,
      nextArena
    };
    if (this.hooks.onFinish) this.hooks.onFinish(result);
    return result;
  }

  _dist(a, b) {
    return Math.hypot(a.x - b.x, a.z - b.z);
  }

  _findNearest(src, list) {
    let best = null;
    let bestD = Infinity;
    for (const item of list) {
      if (!item.alive) continue;
      const d = this._dist(src, item);
      if (d < bestD) {
        bestD = d;
        best = item;
      }
    }
    return best;
  }

  _moveToward(unit, target, stepDist) {
    const dx = target.x - unit.x;
    const dz = target.z - unit.z;
    const d = Math.hypot(dx, dz);
    if (d <= 0.001) return;
    const move = Math.min(stepDist, d);
    unit.x += (dx / d) * move;
    unit.z += (dz / d) * move;
  }
}

export function runHeadlessBattle(state, stage, arena = 1, booster = null) {
  let finalResult = { victory: false, elapsed: 45, bossCashReward: 0, bossPotionReward: 0 };
  const sim = new MergeBattleSim({
    headless: true,
    onFinish: (res) => { finalResult = res; }
  });
  const started = sim.start({ state, stage, arena, booster, headless: true });
  if (!started.ok) return finalResult;

  sim.setSpeed(1);
  let guard = 0;
  while (sim.running && guard < 1200) {
    sim.step(0.05);
    guard += 1;
  }
  return finalResult;
}
