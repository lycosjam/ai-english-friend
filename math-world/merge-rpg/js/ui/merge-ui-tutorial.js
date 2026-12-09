/**
 * merge-rpg/js/ui/merge-ui-tutorial.js
 * 초기 접속 인터랙티브 체험학습 (경험치 물약 · 합체 진화 · 캐쉬 장비/부스터 구매 & 강화)
 * - 체험에 사용한 영웅·장비·부스터는 완료 후 그대로 유저에게 지급
 * - balance-sim.html 에서도 applyCompletedTutorialState()를 호출해 동일 초기 능력치 동기화
 */
import { mergeStore } from '../core/merge-store.js?v=20261209s';
import {
  usePotion, mergeHeroes, createTutorialHelperHero, autoSelectBestParty
} from '../core/merge-roster.js?v=20261209s';
import {
  buyEquipment, buyConsumable, upgradeEquipment, autoEquipParty
} from '../core/merge-shop.js?v=20261209s';
import { svgIcon, heroPortraitSvg, equipThumbSvg, gradeIconTag } from './merge-ui-icons.js?v=20261209s';

export function runTutorialStepAction(step) {
  const s = mergeStore.getState();

  if (step === 1) {
    // 1단계: 체험용 경험치 물약 2개 지급 후 꼬마 아폴론에게 먹여 Lv.5 달성
    const target = s.heroes.find((h) => h.heroId === 'apollo_kid' && h.grade === 'common') || s.heroes[0];
    if (target && target.level < 5) {
      s.potions = (s.potions || 0) + 2;
      mergeStore.save();
      usePotion(target.uid, 2);
    }
    return { ok: true, nextStep: 2, toast: '🧪 경험치 물약 2개로 Lv.5 달성!' };
  }

  if (step === 2) {
    // 2단계: 체험용 Lv.5 동료(위연) 지급 후 Lv.5 꼬마 아폴론과 합체 -> 고급 영웅(페르세우스) 획득
    const baseHero = s.heroes.find((h) => h.heroId === 'apollo_kid' && h.grade === 'common' && h.level >= 5)
      || s.heroes.find((h) => h.grade === 'common' && h.level >= 5);
    if (baseHero) {
      const helper = createTutorialHelperHero('weiyan', 5);
      mergeHeroes(baseHero.uid, helper.uid, { allowPartyReplace: true, forceHeroId: 'perseus' });
      autoSelectBestParty();
      autoEquipParty();
    }
    return { ok: true, nextStep: 3, toast: '✨ 합체 성공! 고급 영웅 페르세우스 탄생!' };
  }

  if (step === 3) {
    // 3단계: 체험용 캐쉬 150C 지급 -> 천갑옷(100C) + 번개 사탕(30C) + 무기 Lv.2 강화(20C) + 자동 장착
    mergeStore.addCash(150);
    buyEquipment('armor_common');
    buyConsumable('lightning_candy');
    const starterWeapon = s.equipments.find((e) => e.slot === 'weapon' && e.level < 5);
    if (starterWeapon) upgradeEquipment(starterWeapon.uid);
    autoSelectBestParty();
    autoEquipParty();
    s.tutorialDone = true;
    mergeStore.save();
    mergeStore.notify('tutorial');
    return { ok: true, nextStep: 4, toast: '🛍️ 장비 구매·강화 & 번개 사탕 획득 완료!' };
  }

  s.tutorialDone = true;
  mergeStore.save();
  mergeStore.notify('tutorial');
  return { ok: true, nextStep: 4, toast: '🎉 체험학습 완료! 선물이 모두 지급되었어요!' };
}

/**
 * 1~3단계 체험학습 보상을 한 번에 적용 (바로 시작 / balance-sim.html 동기화 공용)
 */
export function applyCompletedTutorialState() {
  const s = mergeStore.getState();
  if (s.tutorialDone) return s;
  runTutorialStepAction(1);
  runTutorialStepAction(2);
  runTutorialStepAction(3);
  return mergeStore.getState();
}

export function renderTutorialModalHTML(step = 1) {
  const dots = [1, 2, 3, 4].map((n) =>
    `<span class="mrg-tut-dot ${n === step ? 'is-on' : (n < step ? 'is-done' : '')}"></span>`
  ).join('');

  if (step === 1) {
    return `
      <div class="mrg-result mrg-tut-box">
        <div class="mrg-tut-dots">${dots}</div>
        <h3>${svgIcon('potion', 22)} 체험학습 1/3 · 경험치 물약</h3>
        <div class="mrg-tut-visual">
          ${heroPortraitSvg('apollo_kid', 68)}
          <span class="mrg-tut-arrow">+ ${svgIcon('potion', 26)}×2 →</span>
          <div class="mrg-tut-badge-col">
            ${gradeIconTag('common')}
            <strong>Lv.1 → Lv.5!</strong>
          </div>
        </div>
        <p class="mrg-modal-sub">
          던전에서 모은 <strong>경험치 물약</strong>을 영웅에게 먹이면<br/>
          레벨이 쑥쑥 올라 <strong>Lv.5 만렙</strong>이 돼요!
        </p>
        <div class="mrg-modal-actions">
          <button type="button" class="mrg-btn-primary" data-action="tutorial-step" data-step="1">${svgIcon('potion', 18)} 물약 먹여서 Lv.5 만들기!</button>
          <button type="button" class="mrg-btn-secondary" data-action="tutorial-skip">바로 선물 받고 시작</button>
        </div>
      </div>
    `;
  }

  if (step === 2) {
    return `
      <div class="mrg-result mrg-tut-box">
        <div class="mrg-tut-dots">${dots}</div>
        <h3>${svgIcon('navMerge', 22)} 체험학습 2/3 · 영웅 합체 진화</h3>
        <div class="mrg-tut-visual">
          ${heroPortraitSvg('apollo_kid', 52)}
          <span class="mrg-tut-arrow">+</span>
          ${heroPortraitSvg('weiyan', 52)}
          <span class="mrg-tut-arrow">→</span>
          ${heroPortraitSvg('perseus', 68)}
        </div>
        <p class="mrg-modal-sub">
          <strong>Lv.5가 된 같은 등급 영웅 2명</strong>을 합치면<br/>
          더 강력한 <strong>고급 등급 영웅</strong>으로 진화해요!
        </p>
        <div class="mrg-modal-actions">
          <button type="button" class="mrg-btn-primary" data-action="tutorial-step" data-step="2">${svgIcon('sparkle', 18)} 고급 영웅으로 합체하기!</button>
        </div>
      </div>
    `;
  }

  if (step === 3) {
    return `
      <div class="mrg-result mrg-tut-box">
        <div class="mrg-tut-dots">${dots}</div>
        <h3>${svgIcon('navShop', 22)} 체험학습 3/3 · 캐쉬 상점 & 강화</h3>
        <div class="mrg-tut-visual">
          ${equipThumbSvg('weapon_common', 54)}
          ${equipThumbSvg('armor_common', 54)}
          <span class="mrg-art-wrap" style="width:54px;height:54px;background:#e0f2fe;border:2px solid #0ea5e9;">${svgIcon('bolt', 30)}</span>
        </div>
        <p class="mrg-modal-sub">
          <strong>캐쉬</strong>로 상점에서 <strong>장비와 반짝 부스터</strong>를 사고,<br/>
          장비를 <strong>강화(Lv.2)</strong>해 영웅 능력치를 더 높일 수 있어요!
        </p>
        <div class="mrg-modal-actions">
          <button type="button" class="mrg-btn-primary" data-action="tutorial-step" data-step="3">${svgIcon('cash', 18)} 장비·부스터 사고 강화하기!</button>
        </div>
      </div>
    `;
  }

  return `
    <div class="mrg-result is-win mrg-tut-box">
      <div class="mrg-tut-dots">${dots}</div>
      <h3>${svgIcon('crown', 24)} 체험학습 완료!</h3>
      <div class="mrg-reward-box">
        체험에 쓴 <strong>고급 페르세우스 · Lv.2 나무검 · 천갑옷 · 번개 사탕</strong>을 모두 선물로 드렸어요!
      </div>
      <p class="mrg-modal-sub">
        경기장 오른쪽 버튼으로 <strong>최강 유닛·장비 자동장착</strong>,<br/>
        왼쪽 아래 <strong>반짝 부스터</strong>를 눌러 첫 전투에 출격해 봐요!
      </p>
      <div class="mrg-modal-actions">
        <button type="button" class="mrg-btn-primary" data-action="close-modal">⚔️ 첫 전투 시작하기!</button>
      </div>
    </div>
  `;
}
