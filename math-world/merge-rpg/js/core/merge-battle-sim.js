/**
 * merge-rpg/js/core/merge-battle-sim.js (v3.3)
 * 15칸 보드 전원 출격 자동 전투 엔진 (3D 전장 + headless balance-sim 공용)
 * - 통합 monster-catalog.js 연동: 54종 몬스터(삼국지·마블·그리스신화 악당 포함) 8챕터 순환 + 경기장 테마 연동
 */
import {
  BOARD_SLOTS, MONSTERS, RULES, SKILLS, getStageMultiplier
} from '../data/merge-config.js?v=20261228b';
import { MERGE_CHAPTER_POOLS } from '../../../js/world/monster-catalog.js?v=20261230a';
import { computeUnitStats, getBoardUnits } from './merge-roster.js?v=20261228a';
import { consumeSelectedBooster } from './merge-shop.js?v=20261228a';
import { mergeStore } from './merge-store.js?v=20261228b';

function getChapterForTotalStage(totalStage) {
  const chapterIdx = Math.floor(Math.max(0, totalStage - 1) / 20) % MERGE_CHAPTER_POOLS.length;
  return MERGE_CHAPTER_POOLS[chapterIdx] || MERGE_CHAPTER_POOLS[0];
}

export function getStageInfo(stageNum, arenaNum = 1) {
  const arena = Math.max(1, Math.floor(Number(arenaNum) || 1));
  const stage = Math.max(1, Math.floor(Number(stageNum) || 1));
  const totalStage = (arena - 1) * RULES.MAX_STAGE_PER_ARENA + stage;
  const mod = totalStage % 5;
  const isBoss = (mod === 0);
  const mult = getStageMultiplier(stage, arena);
  const chapter = getChapterForTotalStage(totalStage);

  let waveCount = 1, perWave = 3, escortCount = 0;
  if (isBoss) {
    waveCount = 1; escortCount = 2; perWave = 3;
  } else if (mod === 1) {
    waveCount = 1; perWave = 3;
  } else if (mod === 2) {
    waveCount = 2; perWave = 3;
  } else if (mod === 3) {
    waveCount = 1; perWave = 4;
  } else {
    waveCount = 2; perWave = 4;
  }
  const monsterCount = waveCount * perWave;
  const bossIdxInChapter = Math.floor(((totalStage - 1) % 20) / 5);
  const bossPool = chapter.bosses && chapter.bosses.length ? chapter.bosses : chapter.regular;
  const bossMonsterId = bossPool[bossIdxInChapter % bossPool.length];
  const bossMeta = MONSTERS.find((m) => m.id === bossMonsterId) || MONSTERS[0];

  return {
    arena,
    stage,
    isBoss,
    mult,
    waveCount,
    perWave,
    escortCount,
    monsterCount,
    bossMonsterId,
    bossName: bossMeta ? bossMeta.name : '',
    chapterId: chapter.id,
    chapterName: chapter.name,
    arenaTheme: chapter.arenaTheme || 'olympus'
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
    const mod = totalStage % 5;
    const chapter = getChapterForTotalStage(totalStage);
    const pool = chapter.regular;

    // 5스테이지 순환(보스/3정예/6무리/4균형/8떼거지) 실전 체감 난이도 균일화 보정
    const modMults = [1.12, 0.95, 0.95, 0.97, 1.01];
    const mAdj = modMults[mod] || 1.0;
    const totalHp = 2200 * mult * mAdj;
    const totalAtk = 115 * mult * mAdj;

    if (mod === 0) {
      const bossIdx = Math.floor(((totalStage - 1) % 20) / 5);
      const bossPool = chapter.bosses && chapter.bosses.length ? chapter.bosses : pool;
      const escortPool = chapter.escorts && chapter.escorts.length ? chapter.escorts : pool;
      const bossId = bossPool[bossIdx % bossPool.length];
      const escortIdL = escortPool[bossIdx % escortPool.length];
      const escortIdR = escortPool[(bossIdx + 1) % escortPool.length];
      const bossHp = Math.round(totalHp * 0.60);
      const bossAtk = Math.round(totalAtk * 0.52);
      const escHp = Math.round(totalHp * 0.20);
      const escAtk = Math.round(totalAtk * 0.24);

      return [[
        this._makeEnemy(bossId, {
          isBoss: true, hp: bossHp, atk: bossAtk,
          spd: 0.80, range: 1.55, x: 0, z: -2.45, scale: 1.55
        }),
        this._makeEnemy(escortIdL, {
          isBoss: false, hp: escHp, atk: escAtk,
          spd: 0.90, range: 1.15, x: -1.25, z: -1.45, scale: 0.90
        }),
        this._makeEnemy(escortIdR, {
          isBoss: false, hp: escHp, atk: escAtk,
          spd: 0.90, range: 1.15, x: 1.25, z: -1.45, scale: 0.90
        })
      ]];
    }

    // 5스테이지 순환 마릿수 패턴: 1(3정예) -> 2(6무리) -> 3(4균형) -> 4(8떼거지) -> 5(보스+호위2)
    let waveCount = 1, perWave = 3, unitScale = 1.08;
    if (mod === 1) { waveCount = 1; perWave = 3; unitScale = 1.12; }
    else if (mod === 2) { waveCount = 2; perWave = 3; unitScale = 0.94; }
    else if (mod === 3) { waveCount = 1; perWave = 4; unitScale = 1.02; }
    else { waveCount = 2; perWave = 4; unitScale = 0.88; }

    const nTotal = waveCount * perWave;
    const hpEach = Math.max(20, Math.round(totalHp / nTotal));
    const atkEach = Math.max(2, Math.round(totalAtk / perWave));
    const waves = [];

    for (let w = 0; w < waveCount; w++) {
      const wave = [];
      for (let i = 0; i < perWave; i++) {
        const mId = pool[(totalStage + w * 2 + i) % pool.length];
        const x = (i - (perWave - 1) / 2) * 1.18;
        const z = -1.65 - (i % 2) * 0.25;
        wave.push(this._makeEnemy(mId, {
          isBoss: false,
          hp: hpEach,
          atk: atkEach,
          spd: 0.90,
          range: 1.15,
          x,
          z,
          scale: unitScale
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
      displayName: meta.name,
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
