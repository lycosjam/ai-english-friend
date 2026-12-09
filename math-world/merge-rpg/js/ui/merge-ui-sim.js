/**
 * merge-rpg/js/ui/merge-ui-sim.js
 * 단독 실행 전용 [테스트·치트 / 학습 시뮬] 도구 (통합 모드에서는 자동 숨김)
 * - 게임 진행 중 재화·장비·풀강·영웅 Lv.5·신화·합체재료·스테이지 점프 즉시 테스트 지원
 */
import { GRADE_MAP, GRADES } from '../data/merge-config.js?v=20261209r';
import { getHeroesByGrade } from '../data/merge-heroes.js?v=20261209r';
import { EQUIP_SLOTS, EQUIP_CATALOG_MAP, EQUIP_GRADE_MAP } from '../data/merge-catalog.js?v=20261209r';
import { mergeStore, uid } from '../core/merge-store.js?v=20261209r';
import { autoEquipParty } from '../core/merge-shop.js?v=20261209r';

let promoteBonus = false;
let simTab = 'cheat'; // 'cheat' | 'learn'

export function setPromoteBonus(flag) { promoteBonus = Boolean(flag); }
export function isPromoteBonus() { return promoteBonus; }
export function setSimTab(tab) { simTab = tab === 'learn' ? 'learn' : 'cheat'; }
export function getSimTab() { return simTab; }

export function runSimAction(kind, dungeonId) {
  if (kind === 'dungeon') {
    const res = mergeStore.recordDungeonClear(dungeonId, { promoted: dungeonId === 'mountain' && promoteBonus, grantCash: true });
    const names = { mountain: '산(+15문제)', desert: '사막(+15문제)', english: '영어(3단어)' };
    return `${names[dungeonId] || dungeonId}: +${res.cashGain}C, 소환권 +${res.ticketGain}, 물약 +${res.potionGain}${res.notes[0] ? ` (${res.notes[0]})` : ''}`;
  }
  if (kind === 'basic') {
    const r1 = mergeStore.recordDungeonClear('mountain', { promoted: promoteBonus, grantCash: true });
    const r2 = mergeStore.recordDungeonClear('desert', { grantCash: true });
    const r3 = mergeStore.recordDungeonClear('english', { grantCash: true });
    return `기본 1턴: +${r1.cashGain + r2.cashGain + r3.cashGain}C · 소환권 +${r1.ticketGain + r2.ticketGain + r3.ticketGain} · 물약 +${r1.potionGain + r2.potionGain}`;
  }
  if (kind === 'max') {
    const s = mergeStore.getState();
    let c = 0, t = 0, p = 0;
    for (let i = s.daily.dungeonClears.mountain; i < 3; i++) {
      const r = mergeStore.recordDungeonClear('mountain', { promoted: promoteBonus, grantCash: true });
      c += r.cashGain; t += r.ticketGain; p += r.potionGain;
    }
    for (let i = s.daily.dungeonClears.desert; i < 2; i++) {
      const r = mergeStore.recordDungeonClear('desert', { grantCash: true });
      c += r.cashGain; t += r.ticketGain; p += r.potionGain;
    }
    if (s.daily.dungeonClears.english < 1) {
      const r = mergeStore.recordDungeonClear('english', { grantCash: true });
      c += r.cashGain; t += r.ticketGain; p += r.potionGain;
    }
    return c === 0 ? '오늘 최대 학습 상한을 이미 채웠습니다. [다음 날]을 눌러 주세요.' : `최대 1턴: +${c}C · 소환권 +${t} · 물약 +${p}`;
  }
  if (kind === 'nextday') {
    mergeStore.resetDailyCounters(true);
    return `Day ${mergeStore.getState().simDay} 시작! 일일 상한·타이머 초기화`;
  }
  if (kind === 'timetest') {
    const s = mergeStore.getState();
    s.playTimer.locked = false;
    s.playTimer.pendingLockAfterBattle = false;
    s.playTimer.usedSec = Math.max(0, s.playTimer.limitSec - 15);
    mergeStore.save();
    mergeStore.notify('timer');
    return '남은 이용시간을 15초로 설정했습니다.';
  }
  return '';
}

export function runCheatAction(kind, value) {
  const s = mergeStore.getState();

  if (kind === 'cash') {
    mergeStore.addCash(5000);
    return '테스트 지급: +5,000 캐쉬!';
  }
  if (kind === 'tickets') {
    s.tickets += 10;
    mergeStore.save();
    mergeStore.notify('cheat');
    return '테스트 지급: 뽑기권 +10장!';
  }
  if (kind === 'potions') {
    s.potions += 20;
    mergeStore.save();
    mergeStore.notify('cheat');
    return '테스트 지급: 경험치 물약 +20개!';
  }
  if (kind === 'boosters') {
    s.consumables.lightning_candy = (s.consumables.lightning_candy || 0) + 5;
    s.consumables.power_potion = (s.consumables.power_potion || 0) + 5;
    mergeStore.save();
    mergeStore.notify('cheat');
    return '테스트 지급: 번개 사탕 +5 · 힘의 물약 +5!';
  }
  if (kind === 'legend_gear') {
    ['weapon_legendary', 'armor_legendary', 'helm_legendary'].forEach((key) => {
      const cat = EQUIP_CATALOG_MAP[key];
      const g = EQUIP_GRADE_MAP[cat.grade];
      s.equipments.push({
        uid: uid('eq'),
        catalogKey: cat.key,
        slot: cat.slot,
        grade: cat.grade,
        level: 1,
        totalSpent: g.price,
        equippedBy: null
      });
    });
    autoEquipParty();
    return '전설 무기·의상·투구 1세트 지급 & 자동장착!';
  }
  if (kind === 'max_gear') {
    let cnt = 0;
    s.equipments.forEach((eq) => {
      const sl = EQUIP_SLOTS[eq.slot];
      if (sl && sl.upgradeable && eq.level < 5) {
        const g = EQUIP_GRADE_MAP[eq.grade];
        for (let lv = eq.level; lv < 5; lv++) {
          eq.totalSpent = (eq.totalSpent || 0) + (g.upgradeCosts[lv - 1] || 0);
        }
        eq.level = 5;
        cnt += 1;
      }
    });
    mergeStore.save();
    mergeStore.notify('equip');
    return cnt > 0 ? `보유 무기·의상 ${cnt}개 즉시 Lv.5 풀강!` : '이미 모든 무기·의상이 최대 레벨입니다.';
  }
  if (kind === 'party_lv5') {
    let cnt = 0;
    s.party.forEach((hUid) => {
      if (!hUid) return;
      const h = s.heroes.find((x) => x.uid === hUid);
      if (!h) return;
      const maxLv = GRADE_MAP[h.grade].maxLevel;
      if (h.grade === 'mythic') h.level = Math.min(maxLv, h.level + 5);
      else h.level = maxLv;
      h.exp = 0;
      cnt += 1;
    });
    mergeStore.save();
    mergeStore.notify('levelup');
    return `출전 영웅 ${cnt}명 즉시 레벨업 완료!`;
  }
  if (kind === 'mythic') {
    const pool = getHeroesByGrade('mythic');
    const chosen = pool[Math.floor(Math.random() * pool.length)];
    const inst = {
      uid: uid('hero'),
      heroId: chosen.id,
      grade: 'mythic',
      level: 1,
      exp: 0,
      locked: true,
      equips: { weapon: null, armor: null, helm: null },
      createdAt: Date.now()
    };
    s.heroes.push(inst);
    s.codex[chosen.id] = true;
    const emptySlot = s.party.indexOf(null);
    if (emptySlot !== -1) s.party[emptySlot] = inst.uid;
    mergeStore.save();
    mergeStore.notify('summon');
    return `신화 영웅 [${chosen.name}] 즉시 합류!`;
  }
  if (kind === 'merge_pair') {
    // 현재 보유 중인 가장 높은 합성 가능 등급(신화 제외) 또는 일반 등급으로 Lv.5 재료 2명 지급
    let bestOrder = 0;
    s.heroes.forEach((h) => {
      const ord = GRADE_MAP[h.grade].order;
      if (ord < 5 && ord > bestOrder) bestOrder = ord;
    });
    const gradeObj = GRADES[bestOrder] || GRADES[0];
    const pool = getHeroesByGrade(gradeObj.id);
    for (let i = 0; i < 2; i++) {
      const chosen = pool[Math.floor(Math.random() * pool.length)];
      s.heroes.push({
        uid: uid('hero'),
        heroId: chosen.id,
        grade: gradeObj.id,
        level: 5,
        exp: 0,
        locked: false,
        equips: { weapon: null, armor: null, helm: null },
        createdAt: Date.now()
      });
      s.codex[chosen.id] = true;
    }
    mergeStore.save();
    mergeStore.notify('cheat');
    return `[${gradeObj.name} ★5] 합체 재료 2명 지급! (합체 탭 확인)`;
  }
  if (kind === 'stage') {
    const target = Math.max(1, Math.min(200, Math.floor(Number(value) || 1)));
    const arena = Math.floor((target - 1) / 100) + 1;
    const stageInArena = ((target - 1) % 100) + 1;
    s.arena = arena;
    s.stage.current = stageInArena;
    s.stage.highestCleared = Math.max(s.stage.highestCleared || 0, target - 1);
    mergeStore.save();
    mergeStore.notify('stage_jump');
    return `제${arena}경기장 ST.${stageInArena}${stageInArena % 5 === 0 ? ' (BOSS)' : ''}로 즉시 이동!`;
  }
  return '';
}

export function renderSimDrawerHTML(state, currentSelectedStage) {
  const curSt = currentSelectedStage || state.stage.current;
  const tabBar = `
    <div class="mrg-sim-head">
      <div class="mrg-sim-tabs">
        <button type="button" class="mrg-sim-tab ${simTab === 'cheat' ? 'is-active' : ''}" data-action="sim-tab" data-tab="cheat">테스트 · 치트</button>
        <button type="button" class="mrg-sim-tab ${simTab === 'learn' ? 'is-active' : ''}" data-action="sim-tab" data-tab="learn">학습 시뮬 (Day ${state.simDay})</button>
      </div>
      <div class="mrg-sim-minis">
        <button type="button" class="mrg-mini-btn" data-action="switch-profile">${state.profileId === 'p1' ? '아이2' : '아이1'}</button>
        <button type="button" class="mrg-mini-btn is-danger" data-action="sim-reset">초기화</button>
      </div>
    </div>
  `;

  if (simTab === 'cheat') {
    return `
      ${tabBar}
      <div class="mrg-sim-row is-4">
        <button type="button" class="mrg-sim-btn is-dark" data-action="cheat-run" data-kind="cash">+5,000C</button>
        <button type="button" class="mrg-sim-btn is-primary" data-action="cheat-run" data-kind="tickets">뽑기 +10</button>
        <button type="button" class="mrg-sim-btn is-accent" data-action="cheat-run" data-kind="potions">물약 +20</button>
        <button type="button" class="mrg-sim-btn" data-action="cheat-run" data-kind="boosters">부스터 +5</button>
      </div>
      <div class="mrg-sim-row is-5">
        <button type="button" class="mrg-sim-btn" data-action="cheat-run" data-kind="legend_gear">전설장비</button>
        <button type="button" class="mrg-sim-btn" data-action="cheat-run" data-kind="max_gear">장비풀강</button>
        <button type="button" class="mrg-sim-btn" data-action="cheat-run" data-kind="party_lv5">출전Lv.5</button>
        <button type="button" class="mrg-sim-btn" data-action="cheat-run" data-kind="mythic">신화+1</button>
        <button type="button" class="mrg-sim-btn" data-action="cheat-run" data-kind="merge_pair">합체재료+2</button>
      </div>
      <div class="mrg-sim-stage-row">
        <span class="mrg-sim-st-lbl">스테이지</span>
        <input type="number" id="mrgStageJumpInput" class="mrg-sim-st-input" min="1" max="200" value="${curSt}" />
        <button type="button" class="mrg-sim-st-go" data-action="cheat-stage-go">이동</button>
        <button type="button" class="mrg-sim-st-q" data-action="cheat-stage-quick" data-stage="1">1</button>
        <button type="button" class="mrg-sim-st-q" data-action="cheat-stage-quick" data-stage="5">5B</button>
        <button type="button" class="mrg-sim-st-q" data-action="cheat-stage-quick" data-stage="15">15B</button>
        <button type="button" class="mrg-sim-st-q" data-action="cheat-stage-quick" data-stage="30">30B</button>
        <button type="button" class="mrg-sim-st-q" data-action="cheat-stage-quick" data-stage="50">50B</button>
        <button type="button" class="mrg-sim-st-q is-plus" data-action="cheat-stage-delta" data-delta="5">+5</button>
      </div>
    `;
  }

  const tCnt = (state.daily.ticketsClaimed.mountain ? 1 : 0) + (state.daily.ticketsClaimed.desert ? 1 : 0) + (state.daily.ticketsClaimed.english ? 1 : 0);
  const pCnt = state.daily.potionsClaimed.mountain + state.daily.potionsClaimed.desert;
  return `
    ${tabBar}
    <div class="mrg-sim-row">
      <button type="button" class="mrg-sim-btn" data-action="sim-dungeon" data-id="mountain">산 +15문제<small>물약 ${state.daily.potionsClaimed.mountain}/3</small></button>
      <button type="button" class="mrg-sim-btn" data-action="sim-dungeon" data-id="desert">사막 +15문제<small>물약 ${state.daily.potionsClaimed.desert}/2</small></button>
      <button type="button" class="mrg-sim-btn" data-action="sim-dungeon" data-id="english">영어 3단어<small>${state.daily.ticketsClaimed.english ? '완료' : '뽑기권 1'}</small></button>
    </div>
    <div class="mrg-sim-row">
      <button type="button" class="mrg-sim-btn is-primary" data-action="sim-basic">기본 1턴</button>
      <button type="button" class="mrg-sim-btn is-accent" data-action="sim-max">최대 1턴</button>
      <button type="button" class="mrg-sim-btn is-dark" data-action="sim-nextday">다음 날 (Day+1)</button>
    </div>
    <div class="mrg-sim-footer">
      <label class="mrg-sim-chk">
        <input type="checkbox" data-action="sim-promote" ${promoteBonus ? 'checked' : ''} /> 산 승급(+25C)
      </label>
      <span class="mrg-sim-status">오늘 뽑기권 ${tCnt}/3 · 물약 ${pCnt}/5</span>
      <button type="button" class="mrg-mini-btn" data-action="sim-timetest">15초 테스트</button>
    </div>
  `;
}
export function renderSimModalHTML(state, currentSelectedStage) {
  const curSt = currentSelectedStage || state.stage.current;
  const tCnt = (state.daily.ticketsClaimed.mountain ? 1 : 0) + (state.daily.ticketsClaimed.desert ? 1 : 0) + (state.daily.ticketsClaimed.english ? 1 : 0);
  const pCnt = state.daily.potionsClaimed.mountain + state.daily.potionsClaimed.desert;

  const tabs = `
    <div class="mrg-sub-tabs" style="margin-bottom:10px;">
      <button type="button" class="mrg-sub-tab ${simTab === 'cheat' ? 'is-active' : ''}" data-action="sim-tab" data-tab="cheat">테스트 · 치트</button>
      <button type="button" class="mrg-sub-tab ${simTab === 'learn' ? 'is-active' : ''}" data-action="sim-tab" data-tab="learn">학습 시뮬 (Day ${state.simDay})</button>
    </div>
  `;

  const body = simTab === 'cheat'
    ? `
      <div class="mrg-exp-box">
        <div class="mrg-exp-top"><span>재화 · 소모품 즉시 지급</span></div>
        <div class="mrg-sim-modal-grid is-2">
          <button type="button" class="mrg-mini-btn is-primary" data-action="cheat-run" data-kind="cash">+5,000 캐쉬</button>
          <button type="button" class="mrg-mini-btn is-primary" data-action="cheat-run" data-kind="tickets">뽑기권 +10장</button>
          <button type="button" class="mrg-mini-btn is-accent" data-action="cheat-run" data-kind="potions">경험치 물약 +20</button>
          <button type="button" class="mrg-mini-btn is-accent" data-action="cheat-run" data-kind="boosters">부스터 각 +5개</button>
        </div>
      </div>

      <div class="mrg-exp-box">
        <div class="mrg-exp-top"><span>장비 · 영웅 · 합체 즉시 테스트</span></div>
        <div class="mrg-sim-modal-grid is-3">
          <button type="button" class="mrg-mini-btn" data-action="cheat-run" data-kind="legend_gear">전설장비 세트</button>
          <button type="button" class="mrg-mini-btn" data-action="cheat-run" data-kind="max_gear">보유장비 Lv.5</button>
          <button type="button" class="mrg-mini-btn" data-action="cheat-run" data-kind="party_lv5">출전영웅 Lv.5</button>
          <button type="button" class="mrg-mini-btn" data-action="cheat-run" data-kind="mythic">신화영웅 +1</button>
          <button type="button" class="mrg-mini-btn is-accent" data-action="cheat-run" data-kind="merge_pair">합체재료 ★5 ×2</button>
          <button type="button" class="mrg-mini-btn" data-action="auto-equip">최강 자동장착</button>
        </div>
      </div>

      <div class="mrg-exp-box">
        <div class="mrg-exp-top"><span>스테이지 즉시 이동 (현재 STAGE ${curSt})</span></div>
        <div class="mrg-parent-row" style="margin-bottom:8px;">
          <input type="number" id="mrgStageJumpInput" min="1" max="200" value="${curSt}" style="flex:1;" />
          <button type="button" class="mrg-mini-btn is-primary" data-action="cheat-stage-go">스테이지 이동</button>
        </div>
        <div class="mrg-sim-modal-grid is-6">
          <button type="button" class="mrg-mini-btn" data-action="cheat-stage-quick" data-stage="1">1</button>
          <button type="button" class="mrg-mini-btn" data-action="cheat-stage-quick" data-stage="5">5B</button>
          <button type="button" class="mrg-mini-btn" data-action="cheat-stage-quick" data-stage="15">15B</button>
          <button type="button" class="mrg-mini-btn" data-action="cheat-stage-quick" data-stage="30">30B</button>
          <button type="button" class="mrg-mini-btn" data-action="cheat-stage-quick" data-stage="50">50B</button>
          <button type="button" class="mrg-mini-btn is-accent" data-action="cheat-stage-delta" data-delta="5">+5</button>
        </div>
      </div>
    `
    : `
      <div class="mrg-exp-box">
        <div class="mrg-exp-top"><span>던전 1회 클리어 시뮬</span><span>뽑기권 ${tCnt}/3 · 물약 ${pCnt}/5</span></div>
        <div class="mrg-sim-modal-grid is-3" style="margin-bottom:8px;">
          <button type="button" class="mrg-mini-btn" data-action="sim-dungeon" data-id="mountain">산 +15문제</button>
          <button type="button" class="mrg-mini-btn" data-action="sim-dungeon" data-id="desert">사막 +15문제</button>
          <button type="button" class="mrg-mini-btn" data-action="sim-dungeon" data-id="english">영어 3단어</button>
        </div>
        <div class="mrg-sim-modal-grid is-3">
          <button type="button" class="mrg-mini-btn is-primary" data-action="sim-basic">기본 1턴</button>
          <button type="button" class="mrg-mini-btn is-accent" data-action="sim-max">최대 1턴</button>
          <button type="button" class="mrg-mini-btn" data-action="sim-nextday">다음 날(+1)</button>
        </div>
        <div class="mrg-btn-row" style="margin-top:8px;justify-content:space-between;">
          <label style="font-size:12px;font-weight:800;display:flex;align-items:center;gap:5px;">
            <input type="checkbox" data-action="sim-promote" ${promoteBonus ? 'checked' : ''} /> 산 승급(+25C)
          </label>
          <button type="button" class="mrg-mini-btn" data-action="sim-timetest">15초 남김 테스트</button>
        </div>
      </div>
    `;

  return `
    <h3>테스트 설정</h3>
    ${tabs}
    ${body}
    <div class="mrg-btn-row" style="justify-content:space-between;margin-top:8px;">
      <button type="button" class="mrg-mini-btn" data-action="switch-profile">${state.profileId === 'p1' ? '아이 2 프로필 전환' : '아이 1 프로필 전환'}</button>
      <button type="button" class="mrg-mini-btn is-danger" data-action="sim-reset">데이터 초기화</button>
    </div>
    <div class="mrg-modal-actions">
      <button type="button" class="mrg-btn-secondary" data-action="close-modal">닫기</button>
    </div>
  `;
}
