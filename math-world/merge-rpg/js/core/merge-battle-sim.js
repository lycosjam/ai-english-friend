/**
 * merge-rpg/js/core/merge-battle-sim.js
 * 렌더러 독립형 3인 자동 전투 시뮬레이션 엔진 (3D 월드 좌표계 x:-5.2..5.2, z:-2.2..2.2)
 * - 앞·중·뒤 진형, 역할 AI, 특수형 4타→5타 자동 스킬 3종, ±10%·10% 1.5배 대박, 보스 강타 예고
 */
import {
  ROLES, SKILLS, RULES, FORMATION_SLOTS, getStageMultiplier
} from '../data/merge-config.js';
import { HERO_MAP } from '../data/merge-heroes.js';
import { CONSUMABLES, MONSTERS, EQUIP_CATALOG_MAP } from '../data/merge-catalog.js';
import { mergeStore } from './merge-store.js';
import { computeHeroStats } from './merge-roster.js';

export function getStageInfo(stageNum) {
  const isBoss = stageNum % 5 === 0;
  const mult = getStageMultiplier(stageNum);
  let monsterCount = 3;
  if (!isBoss) {
    if (stageNum >= 26) monsterCount = 5;
    else if (stageNum >= 11) monsterCount = 4;
  }
  const waves = isBoss
    ? [3]
    : (monsterCount <= 3 ? [monsterCount] : [Math.ceil(monsterCount / 2), Math.floor(monsterCount / 2)]);
  const baseMonster = MONSTERS[(stageNum - 1) % MONSTERS.length];
  const bossMonster = MONSTERS[(Math.floor(stageNum / 5) * 3 + 2) % MONSTERS.length];
  const recommendedPower = Math.round((isBoss ? 360 : 210) * mult);

  return { stage: stageNum, isBoss, mult, monsterCount, waves, baseMonster, bossMonster, recommendedPower };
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

  buildPreview(stageNum) {
    const s = mergeStore.getState();
    this.stageInfo = getStageInfo(stageNum);
    this.waveIndex = 0;
    this.projectiles = [];
    this.partyAtkBuffTimer = 0;
    this.activeConsumable = null;
    this.allies = this._buildAllies(s, null);
    this._spawnWave(0);
    return this.getSnapshot();
  }

  start(stageNum) {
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

    this.activeConsumable = cons;
    this.stageInfo = getStageInfo(stageNum);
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
        hp: st.maxHp,
        maxHp: st.maxHp,
        baseAtk: st.atk,
        baseSpd: st.spd,
        range: role.range,
        moveSpd: 1.95,
        cooldown: 0.32 + idx * 0.08,
        hitCount: 0,
        alive: true,
        radius: 0.52,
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
      const escortHp = Math.round(160 * 1.1 * mult);
      const escortAtk = Math.round(10 * 1.1 * mult);
      const bossHp = Math.round(160 * 5.5 * mult);
      const bossAtk = Math.round(10 * 2.8 * mult);

      [{ x: 2.35, z: -1.25 }, { x: 2.35, z: 1.25 }].forEach((p, idx) => {
        this.enemies.push({
          uid: `escort_${idx}`,
          side: 'enemy',
          monsterId: info.baseMonster.id,
          name: info.baseMonster.name,
          color: info.baseMonster.color,
          accent: info.baseMonster.accent,
          isBoss: false,
          x: p.x,
          z: p.z,
          hp: escortHp,
          maxHp: escortHp,
          atk: escortAtk,
          baseSpd: 0.72,
          range: 1.35,
          moveSpd: 1.45,
          cooldown: 0.65 + idx * 0.2,
          hitCount: 0,
          slowTimer: 0,
          telegraphTimer: 0,
          alive: true,
          radius: 0.50,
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
        x: 3.75,
        z: 0.0,
        hp: bossHp,
        maxHp: bossHp,
        atk: bossAtk,
        baseSpd: 0.75,
        range: 1.75,
        moveSpd: 1.20,
        cooldown: 0.95,
        hitCount: 0,
        slowTimer: 0,
        telegraphTimer: 0,
        alive: true,
        radius: 0.88,
        flashTimer: 0
      });
    } else {
      const hp = Math.round(160 * mult);
      const atk = Math.round(10 * mult);
      const zs = count === 1 ? [0] : count === 2 ? [-1.05, 1.05] : [-1.45, 0, 1.45];
      for (let i = 0; i < count; i++) {
        const mTpl = MONSTERS[(info.stage - 1 + i + wIdx) % MONSTERS.length];
        this.enemies.push({
          uid: `e_${wIdx}_${i}`,
          side: 'enemy',
          monsterId: mTpl.id,
          name: mTpl.name,
          color: mTpl.color,
          accent: mTpl.accent,
          isBoss: false,
          x: 2.85 + (i % 2) * 0.75,
          z: zs[i % zs.length],
          hp,
          maxHp: hp,
          atk,
          baseSpd: 0.72,
          range: 1.35,
          moveSpd: 1.50,
          cooldown: 0.55 + i * 0.14,
          hitCount: 0,
          slowTimer: 0,
          telegraphTimer: 0,
          alive: true,
          radius: 0.50,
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

    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const p = this.projectiles[i];
      if (!p.target.alive) { this.projectiles.splice(i, 1); continue; }
      const dx = p.target.x - p.x;
      const dz = p.target.z - p.z;
      const d = Math.hypot(dx, dz);
      const step = p.speed * dt;
      if (d <= step + p.target.radius * 0.4) {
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
        x: a.x + 0.35,
        z: a.z,
        target,
        speed: 8.8,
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
    let bossPotionReward = 0;

    if (victory) {
      s.stats.totalBattlesWon += 1;
      if (stNum > s.stage.highestCleared) s.stage.highestCleared = stNum;
      if (stNum === s.stage.current) s.stage.current = stNum + 1;
      if (this.stageInfo.isBoss && !s.stage.bossRewardedStages[String(stNum)]) {
        s.stage.bossRewardedStages[String(stNum)] = true;
        s.potions += 1;
        bossPotionReward = 1;
      }
      mergeStore.save();
      mergeStore.notify('battle_win');
    }

    const lockedNow = mergeStore.finalizePendingTimeLock();
    const result = { victory, stage: stNum, isBoss: this.stageInfo.isBoss, bossPotionReward, lockedNow };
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
