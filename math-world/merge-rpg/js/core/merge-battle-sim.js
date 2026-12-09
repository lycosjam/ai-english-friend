/**
 * merge-rpg/js/core/merge-battle-sim.js
 * 세로 구도(상단 몬스터 -Z vs 하단 아군 +Z) 3인 자동 전투 시뮬레이션 엔진
 * - 스테이지 상승에 따라 몬스터 수 점진 증가 (일반 2→12마리 / 보스 호위 2→6마리)
 */
import {
  ROLES, SKILLS, RULES, FORMATION_SLOTS, getStageMultiplier
} from '../data/merge-config.js?v=20261209k';
import { HERO_MAP } from '../data/merge-heroes.js?v=20261209k';
import { CONSUMABLES, MONSTERS, EQUIP_CATALOG_MAP } from '../data/merge-catalog.js?v=20261209k';
import { mergeStore } from './merge-store.js?v=20261209k';
import { computeHeroStats } from './merge-roster.js?v=20261209k';

export function getStageInfo(stageNum, arenaNum = 1) {
  const arena = Math.max(1, Math.floor(Number(arenaNum) || 1));
  const stage = Math.max(1, Math.floor(Number(stageNum) || 1));
  const totalStage = (arena - 1) * RULES.MAX_STAGE_PER_ARENA + stage;
  const isBoss = stage % 5 === 0;
  const mult = getStageMultiplier(stage, arena);

  let monsterCount;
  let escortCount = 0;
  let waves;

  if (isBoss) {
    // 보스 1 + 호위 몬스터 (5단계 2마리 → 10~15단계 3마리 → 20~25단계 4마리 → 30~35단계 5마리 → 40+단계 6마리)
    escortCount = Math.min(6, 2 + Math.floor((totalStage - 5) / 10) + (totalStage >= 10 ? 1 : 0));
    if (totalStage === 5) escortCount = 2;
    else if (totalStage <= 15) escortCount = 3;
    else if (totalStage <= 25) escortCount = 4;
    else if (totalStage <= 35) escortCount = 5;
    else escortCount = 6;
    monsterCount = 1 + escortCount;
    waves = [monsterCount];
  } else {
    // 일반 스테이지 몬스터 수: 스테이지가 올라갈수록 점진 증가 (최대 12마리 · 2웨이브 분할)
    if (totalStage <= 2) monsterCount = 2;
    else if (totalStage <= 4) monsterCount = 3;
    else if (totalStage <= 9) monsterCount = 4;
    else if (totalStage <= 14) monsterCount = 5;
    else if (totalStage <= 19) monsterCount = 6;
    else if (totalStage <= 24) monsterCount = 7;
    else if (totalStage <= 29) monsterCount = 8;
    else if (totalStage <= 34) monsterCount = 9;
    else if (totalStage <= 39) monsterCount = 10;
    else if (totalStage <= 44) monsterCount = 11;
    else monsterCount = 12;

    waves = monsterCount <= 6
      ? [monsterCount]
      : [Math.ceil(monsterCount / 2), Math.floor(monsterCount / 2)];
  }

  const baseMonster = MONSTERS[(totalStage - 1) % MONSTERS.length];
  const bossMonster = MONSTERS[(Math.floor(totalStage / 5) * 3 + 2) % MONSTERS.length];
  const recommendedPower = Math.round((isBoss ? 360 : 210) * mult);

  return { arena, stage, totalStage, isBoss, mult, monsterCount, escortCount, waves, baseMonster, bossMonster, recommendedPower };
}

function resolveHeroMythEquips(hero, state) {
  const out = { heroId: hero.heroId, weaponId: null, outfitId: null, helmetId: null };
  ['weapon', 'armor', 'helm'].forEach((slot) => {
    const eqUid = hero.equips && hero.equips[slot];
    if (!eqUid) return;
    const eq = state.equipments.find((e) => e.uid === eqUid);
    const cat = eq && EQUIP_CATALOG_MAP[eq.catalogKey];
    if (!cat) return;
    if (slot === 'weapon') out.weaponId = cat.mythEquipId;
    else if (slot === 'armor') out.outfitId = cat.mythEquipId;
    else if (slot === 'helm') out.helmetId = cat.mythEquipId;
  });
  return out;
}

// 상단(-Z) 다열 몬스터 배치 좌표 생성 (좌우 x:-2.35..+2.35, 상하 z:-1.45..-3.95)
function layoutTopGrid(count, startZ = -1.55, rowStep = 1.05, maxCols = 3) {
  const pts = [];
  let left = count;
  let row = 0;
  while (left > 0) {
    const inRow = Math.min(maxCols, left);
    const span = inRow === 1 ? 0 : (inRow === 2 ? 1.9 : (inRow === 3 ? 3.5 : 4.2));
    for (let c = 0; c < inRow; c++) {
      const x = inRow === 1 ? 0 : (-span / 2 + (span * c) / (inRow - 1));
      const z = startZ - row * rowStep - (c % 2 === 1 && inRow >= 3 ? 0.18 : 0);
      pts.push({ x, z });
    }
    left -= inRow;
    row += 1;
  }
  return pts;
}

export class MergeBattleSim {
  constructor(callbacks = {}) {
    this.cb = callbacks;
    this.running = false;
    this.speed = 1;
    this.stageInfo = null;
    this.waveIndex = 0;
    this.allies = [];
    this.enemies = [];
    this.projectiles = [];
    this.partyAtkBuffTimer = 0;
    this.activeConsumable = null;
    this.elapsed = 0;
    this._projSeq = 0;
  }

  setSpeed(spd) {
    this.speed = spd === 2 ? 2 : 1;
  }

  emit(type, payload) {
    if (typeof this.cb.onEvent === 'function') this.cb.onEvent(type, payload);
  }

  buildPreview(stageNum, arenaNum) {
    const s = mergeStore.getState();
    const arena = arenaNum || s.arena || 1;
    this.stageInfo = getStageInfo(stageNum, arena);
    this.waveIndex = 0;
    this.projectiles = [];
    this.partyAtkBuffTimer = 0;
    this.activeConsumable = null;
    this.allies = this._buildAllies(s, null);
    this._spawnWave(0);
    return this.getSnapshot();
  }

  start(stageNum, arenaNum) {
    const s = mergeStore.getState();
    if (s.party.filter(Boolean).length === 0) {
      return { ok: false, reason: '출전할 영웅을 1명 이상 배치해 주세요.' };
    }
    this.running = true;

    let cons = null;
    if (s.selectedConsumable && (s.consumables[s.selectedConsumable] || 0) > 0) {
      s.consumables[s.selectedConsumable] -= 1;
      cons = CONSUMABLES[s.selectedConsumable];
      if (s.consumables[s.selectedConsumable] <= 0) s.selectedConsumable = null;
      mergeStore.save();
      mergeStore.notify('consumable');
    }

    const arena = arenaNum || s.arena || 1;
    this.activeConsumable = cons;
    this.stageInfo = getStageInfo(stageNum, arena);
    this.waveIndex = 0;
    this.projectiles = [];
    this.partyAtkBuffTimer = 0;
    this.elapsed = 0;
    this.allies = this._buildAllies(s, cons);
    this._spawnWave(0);
    this.emit('start', { stageInfo: this.stageInfo, consumable: cons });
    return { ok: true, consumableUsed: cons };
  }

  stop() {
    this.running = false;
  }

  _buildAllies(state, cons) {
    const list = [];
    state.party.forEach((hUid, idx) => {
      if (!hUid) return;
      const hero = state.heroes.find((h) => h.uid === hUid);
      if (!hero) return;
      const meta = HERO_MAP[hero.heroId];
      const role = ROLES[meta.role];
      const buffs = cons ? { atkBonus: cons.atkBonus, spdBonus: cons.spdBonus } : {};
      const st = computeHeroStats(hero, state, buffs);
      const pos = FORMATION_SLOTS[idx];

      list.push({
        uid: hero.uid,
        side: 'ally',
        meta,
        grade: hero.grade,
        level: hero.level,
        role: meta.role,
        skill: meta.skill,
        mythEquips: resolveHeroMythEquips(hero, state),
        slotIdx: idx,
        x: pos.x,
        z: pos.z,
        facing: Math.PI, // 위쪽(-Z) 몬스터 주시
        hp: st.maxHp,
        maxHp: st.maxHp,
        baseAtk: st.atk,
        baseSpd: st.spd,
        range: role.range,
        moveSpd: 1.85,
        cooldown: 0.30 + idx * 0.08,
        hitCount: 0,
        alive: true,
        radius: 0.38,
        flashTimer: 0
      });
    });
    return list;
  }

  _spawnWave(wIdx) {
    this.waveIndex = wIdx;
    const info = this.stageInfo;
    const count = info.waves[wIdx];
    const mult = info.mult;
    this.enemies = [];

    if (info.isBoss) {
      const escorts = info.escortCount;
      // 호위 수가 늘어나면 개체당 스탯을 부드럽게 분배
      const escortShare = Math.pow(2 / Math.max(2, escorts), 0.45);
      const escortHp = Math.round(150 * escortShare * mult);
      const escortAtk = Math.round(9.5 * escortShare * mult);
      const bossHp = Math.round(160 * 5.2 * mult);
      const bossAtk = Math.round(10 * 2.6 * mult);

      const ePts = layoutTopGrid(escorts, -1.45, 0.95, 3);
      ePts.forEach((pt, idx) => {
        const mTpl = MONSTERS[(info.stage - 1 + idx) % MONSTERS.length];
        this.enemies.push({
          uid: `escort_${idx}`,
          side: 'enemy',
          monsterId: mTpl.id,
          name: mTpl.name,
          color: mTpl.color,
          accent: mTpl.accent,
          isBoss: false,
          x: pt.x,
          z: pt.z,
          facing: 0, // 아래쪽(+Z) 아군 주시
          hp: escortHp,
          maxHp: escortHp,
          atk: escortAtk,
          baseSpd: 0.72,
          range: 1.05,
          moveSpd: 1.35,
          cooldown: 0.65 + idx * 0.14,
          hitCount: 0,
          slowTimer: 0,
          telegraphTimer: 0,
          alive: true,
          radius: 0.36,
          flashTimer: 0
        });
      });

      this.enemies.push({
        uid: 'boss',
        side: 'enemy',
        monsterId: info.bossMonster.id,
        name: `보스 ${info.bossMonster.name}`,
        color: info.bossMonster.color,
        accent: info.bossMonster.accent,
        isBoss: true,
        x: 0.0,
        z: escorts > 3 ? -3.65 : -3.15,
        facing: 0,
        hp: bossHp,
        maxHp: bossHp,
        atk: bossAtk,
        baseSpd: 0.75,
        range: 1.45,
        moveSpd: 1.15,
        cooldown: 0.95,
        hitCount: 0,
        slowTimer: 0,
        telegraphTimer: 0,
        alive: true,
        radius: 0.65,
        flashTimer: 0
      });
    } else {
      // 몬스터 수가 늘어날수록 개체당 스탯을 완만히 보정해 물량전 손맛 유지
      const swarmFactor = Math.pow(3 / Math.max(2, info.monsterCount), 0.55);
      const hp = Math.max(45, Math.round(160 * swarmFactor * mult));
      const atk = Math.max(4, Math.round(10 * swarmFactor * mult));
      const maxCols = count >= 4 ? 3 : count;
      const pts = layoutTopGrid(count, -1.55, 1.08, maxCols);

      for (let i = 0; i < count; i++) {
        const mTpl = MONSTERS[(info.stage - 1 + i + wIdx * 2) % MONSTERS.length];
        this.enemies.push({
          uid: `e_${wIdx}_${i}`,
          side: 'enemy',
          monsterId: mTpl.id,
          name: mTpl.name,
          color: mTpl.color,
          accent: mTpl.accent,
          isBoss: false,
          x: pts[i].x,
          z: pts[i].z,
          facing: 0,
          hp,
          maxHp: hp,
          atk,
          baseSpd: 0.72,
          range: 1.05,
          moveSpd: 1.42,
          cooldown: 0.50 + (i % 4) * 0.14,
          hitCount: 0,
          slowTimer: 0,
          telegraphTimer: 0,
          alive: true,
          radius: 0.36,
          flashTimer: 0
        });
      }
    }
  }

  step(rawDt) {
    if (!this.running) return;
    const dt = Math.min(0.05, rawDt) * this.speed;
    this.elapsed += dt;
    if (this.partyAtkBuffTimer > 0) this.partyAtkBuffTimer = Math.max(0, this.partyAtkBuffTimer - dt);

    const aliveAllies = this.allies.filter((a) => a.alive);
    const aliveEnemies = this.enemies.filter((e) => e.alive);
    if (aliveAllies.length === 0) { this._finish(false); return; }
    if (aliveEnemies.length === 0) {
      if (this.waveIndex + 1 < this.stageInfo.waves.length) {
        this._spawnWave(this.waveIndex + 1);
        this.emit('wave', { waveIndex: this.waveIndex, enemies: this.enemies });
      } else {
        this._finish(true);
        return;
      }
    }

    for (const a of aliveAllies) {
      if (a.flashTimer > 0) a.flashTimer = Math.max(0, a.flashTimer - dt);
      const { target, dist } = this._findNearest(a, this.enemies);
      if (!target) continue;
      a.facing = Math.atan2(target.x - a.x, target.z - a.z);
      if (dist > a.range + target.radius) {
        a.x += ((target.x - a.x) / dist) * a.moveSpd * dt;
        a.z += ((target.z - a.z) / dist) * a.moveSpd * dt;
      } else {
        a.cooldown -= dt;
        if (a.cooldown <= 0) {
          this._allyAttack(a, target);
          a.cooldown = 1 / Math.max(0.3, a.baseSpd);
        }
      }
    }

    for (const e of aliveEnemies) {
      if (e.flashTimer > 0) e.flashTimer = Math.max(0, e.flashTimer - dt);
      if (e.slowTimer > 0) e.slowTimer = Math.max(0, e.slowTimer - dt);
      const slowMult = e.slowTimer > 0 ? (1 - SKILLS.slow.slowRate) : 1.0;

      if (e.telegraphTimer > 0) {
        e.telegraphTimer -= dt;
        if (e.telegraphTimer <= 0) {
          const { target } = this._findNearest(e, this.allies);
          if (target) {
            const { dmg } = this._rollDamage(e.atk * RULES.BOSS_SLAM_MULT, false);
            this._applyDamage(target, dmg, false, '#ef4444', true);
            this.emit('boss_slam', { attacker: e, target });
          }
          e.cooldown = 1 / Math.max(0.25, e.baseSpd * slowMult);
        }
        continue;
      }

      const { target, dist } = this._findNearest(e, this.allies);
      if (!target) continue;
      e.facing = Math.atan2(target.x - e.x, target.z - e.z);
      if (dist > e.range + target.radius) {
        e.x += ((target.x - e.x) / dist) * e.moveSpd * slowMult * dt;
        e.z += ((target.z - e.z) / dist) * e.moveSpd * slowMult * dt;
      } else {
        e.cooldown -= dt;
        if (e.cooldown <= 0) {
          e.hitCount += 1;
          if (e.isBoss && e.hitCount > RULES.BOSS_TRIGGER_HITS) {
            e.hitCount = 0;
            e.telegraphTimer = 0.75;
            this.emit('boss_telegraph', { attacker: e, target });
          } else {
            const { dmg } = this._rollDamage(e.atk, false);
            this.emit('attack', { attacker: e, target });
            this._applyDamage(target, dmg, false, '#fca5a5', false);
            e.cooldown = 1 / Math.max(0.25, e.baseSpd * slowMult);
          }
        }
      }
    }

    // 몬스터끼리 살짝 겹침 방지(부드러운 분산)
    for (let i = 0; i < aliveEnemies.length; i++) {
      for (let j = i + 1; j < aliveEnemies.length; j++) {
        const a = aliveEnemies[i], b = aliveEnemies[j];
        const dx = b.x - a.x, dz = b.z - a.z;
        const d = Math.hypot(dx, dz);
        const minSep = a.radius + b.radius + 0.14;
        if (d > 0.001 && d < minSep) {
          const push = (minSep - d) * 0.35;
          const nx = dx / d, nz = dz / d;
          a.x -= nx * push; a.z -= nz * push;
          b.x += nx * push; b.z += nz * push;
        }
      }
    }

    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const p = this.projectiles[i];
      if (!p.target.alive) { this.projectiles.splice(i, 1); continue; }
      const dx = p.target.x - p.x;
      const dz = p.target.z - p.z;
      const d = Math.hypot(dx, dz);
      p.angle = Math.atan2(dx, dz);
      const step = p.speed * dt;
      if (d <= step + p.target.radius * 0.45) {
        this._applyDamage(p.target, p.dmg, p.isLucky, null, false);
        this.projectiles.splice(i, 1);
      } else {
        p.x += (dx / d) * step;
        p.z += (dz / d) * step;
      }
    }
  }

  _findNearest(unit, list) {
    let best = null, bestDist = Infinity;
    for (const t of list) {
      if (!t.alive) continue;
      const d = Math.hypot(t.x - unit.x, t.z - unit.z);
      if (d < bestDist) { bestDist = d; best = t; }
    }
    return { target: best, dist: bestDist };
  }

  _rollDamage(base, allowLucky) {
    const v = 1 + (Math.random() * 2 - 1) * RULES.DAMAGE_VARIANCE;
    let dmg = base * v;
    let isLucky = false;
    if (allowLucky && Math.random() < RULES.LUCKY_HIT_CHANCE) {
      dmg *= RULES.LUCKY_HIT_MULT;
      isLucky = true;
    }
    return { dmg: Math.max(1, Math.round(dmg)), isLucky };
  }

  _applyDamage(target, dmg, isLucky, colorOverride, isBossSlam) {
    if (!target.alive) return;
    target.hp = Math.max(0, target.hp - dmg);
    target.flashTimer = 0.16;
    this.emit('hit', { target, dmg, isLucky, colorOverride, isBossSlam });
    if (target.hp <= 0) {
      target.alive = false;
      this.emit('unit_die', { unit: target });
    }
  }

  _allyAttack(a, target) {
    const atkMult = this.partyAtkBuffTimer > 0 ? (1 + SKILLS.atk_buff.atkBonus) : 1.0;
    const effAtk = a.baseAtk * atkMult;

    if (a.role === 'special' && a.skill) {
      if (a.hitCount >= RULES.SKILL_TRIGGER_HITS) {
        a.hitCount = 0;
        this._triggerSkill(a, target, effAtk);
        return;
      }
      a.hitCount += 1;
    }

    const { dmg, isLucky } = this._rollDamage(effAtk, true);
    this.emit('attack', { attacker: a, target });
    if (a.role === 'melee') {
      this._applyDamage(target, dmg, isLucky, null, false);
    } else {
      const proj = {
        id: `p_${++this._projSeq}`,
        x: a.x,
        z: a.z - 0.25,
        angle: Math.atan2(target.x - a.x, target.z - a.z),
        target,
        speed: 8.6,
        dmg,
        isLucky,
        color: a.meta.colors[0]
      };
      this.projectiles.push(proj);
      this.emit('projectile_spawn', proj);
    }
  }

  _triggerSkill(a, target, effAtk) {
    const sk = SKILLS[a.skill];
    this.emit('skill', { caster: a, target, skill: sk });

    if (a.skill === 'atk_buff') {
      this.partyAtkBuffTimer = sk.duration;
    } else if (a.skill === 'slow') {
      this.enemies.filter((e) => e.alive).forEach((e) => {
        if (Math.hypot(e.x - target.x, e.z - target.z) <= sk.radius) e.slowTimer = sk.duration;
      });
      const { dmg, isLucky } = this._rollDamage(effAtk, true);
      this._applyDamage(target, dmg, isLucky, '#38bdf8', false);
    } else if (a.skill === 'aoe') {
      this.enemies.filter((e) => e.alive).forEach((e) => {
        if (Math.hypot(e.x - target.x, e.z - target.z) <= sk.radius) {
          const { dmg, isLucky } = this._rollDamage(effAtk * sk.multiplier, true);
          this._applyDamage(e, dmg, isLucky, '#fde047', false);
        }
      });
    }
  }

  _finish(victory) {
    this.running = false;
    const s = mergeStore.getState();
    const stNum = this.stageInfo.stage;
    const arenaNum = this.stageInfo.arena || s.arena || 1;
    const totalStage = this.stageInfo.totalStage || ((arenaNum - 1) * RULES.MAX_STAGE_PER_ARENA + stNum);
    const bossKey = arenaNum > 1 ? `${arenaNum}-${stNum}` : String(stNum);
    let bossPotionReward = 0;
    let arenaAdvanced = false;
    let nextArena = arenaNum;

    if (victory) {
      s.stats.totalBattlesWon += 1;
      if (totalStage > s.stage.highestCleared) s.stage.highestCleared = totalStage;
      if (arenaNum === (s.arena || 1) && stNum === s.stage.current) {
        if (stNum >= RULES.MAX_STAGE_PER_ARENA) {
          s.arena = arenaNum + 1;
          s.stage.current = 1;
          arenaAdvanced = true;
          nextArena = s.arena;
        } else {
          s.stage.current = stNum + 1;
        }
      }
      if (this.stageInfo.isBoss && !s.stage.bossRewardedStages[bossKey]) {
        s.stage.bossRewardedStages[bossKey] = true;
        s.potions += 1;
        bossPotionReward = 1;
      }
      mergeStore.save();
      mergeStore.notify('battle_win');
    }

    const lockedNow = mergeStore.finalizePendingTimeLock();
    const result = {
      victory,
      arena: arenaNum,
      stage: stNum,
      totalStage,
      isBoss: this.stageInfo.isBoss,
      bossPotionReward,
      lockedNow,
      arenaAdvanced,
      nextArena
    };
    this.emit('finish', result);
    if (typeof this.cb.onFinish === 'function') this.cb.onFinish(result);
  }

  getSnapshot() {
    return {
      running: this.running,
      stageInfo: this.stageInfo,
      allies: this.allies,
      enemies: this.enemies,
      projectiles: this.projectiles,
      partyAtkBuffTimer: this.partyAtkBuffTimer,
      activeConsumable: this.activeConsumable
    };
  }
}
