/* =========================================================
   js/arcade/shared.js · 신전 게임장 5종 공용 카탈로그·머티리얼·효과음·무기 파워
   ========================================================= */
import * as THREE from '../../../math-myth-2/vendor/three.module.js';

const WorldApp = (window.WorldApp = window.WorldApp || {});

export const ARCADE_CATALOG = [
  {
    id: 'smash',
    icon: '💥',
    name: '대장간 파쇄장',
    sub: '35초 동안 항아리·나무통·수정을 무기로 팡팡 부수자!',
    duration: 35,
    accent: '#F97316',
    actionIco: '⚔️',
    actionLabel: '무기 휘두르기!'
  },
  {
    id: 'parkour',
    icon: '☁️',
    name: '하늘섬 점프 파쿠르',
    sub: '스프링과 움직이는 발판을 점프해 정상 트로피까지!',
    duration: 50,
    accent: '#0EA5E9',
    actionIco: '⬆️',
    actionLabel: '점프!'
  },
  {
    id: 'slime',
    icon: '🟢',
    name: '슬라임 팡팡 목장',
    sub: '몰려오는 통통 슬라임을 멋진 무기로 날려 보내자!',
    duration: 35,
    accent: '#10B981',
    actionIco: '⚔️',
    actionLabel: '팡팡 공격!'
  },
  {
    id: 'rain',
    icon: '🌟',
    name: '보물 캐치! 낙하 소나기',
    sub: '떨어지는 코인·별사탕은 줍고, 빨간 돌덩이는 피하자!',
    duration: 35,
    accent: '#F59E0B',
    actionIco: '⚡',
    actionLabel: '대시 점프!'
  },
  {
    id: 'maze',
    icon: '🧭',
    name: '미로 보물찾기',
    sub: '노란 화살표를 따라 미로 속 황금 상자 3개를 찾아라!',
    duration: 60,
    accent: '#8B5CF6',
    actionIco: '🎁',
    actionLabel: '상자 열기!'
  }
];

export function mMat(color, opts = {}) {
  return new THREE.MeshStandardMaterial({
    color,
    roughness: opts.rough ?? 0.56,
    metalness: opts.metal ?? 0.08,
    emissive: opts.emissive ?? 0x000000,
    emissiveIntensity: opts.emissiveIntensity ?? 0,
    flatShading: opts.flat !== false,
    transparent: !!opts.transparent,
    opacity: opts.opacity ?? 1,
    side: opts.doubleSide ? THREE.DoubleSide : THREE.FrontSide
  });
}

export function playSfx(kind) {
  const mb = window.MathBank && window.MathBank.sound;
  const mr = window.MythRPG && window.MythRPG.audio;
  if (kind === 'hit') {
    if (mr) {
      const st = WorldApp.state && WorldApp.state.get ? WorldApp.state.get() : null;
      const wId = WorldApp.state && WorldApp.state.getEffectiveWeaponId
        ? WorldApp.state.getEffectiveWeaponId()
        : (st && st.equipped ? st.equipped.weaponId : null);
      const wObj = wId && window.MythRPG.data && window.MythRPG.data.getItem(wId);
      mr.playAttack((wObj && wObj.effect) || 'slash');
    } else if (mb) mb.playPop();
  } else if (kind === 'coin') {
    if (mb) mb.playCorrect();
  } else if (kind === 'pop') {
    if (mb) mb.playPop();
  } else if (kind === 'jump') {
    if (mr) mr.playJump();
    else if (mb) mb.playTap();
  } else if (kind === 'bad') {
    if (mr) mr.playGentleWrong();
    else if (mb) mb.playWrong();
  } else if (kind === 'win') {
    if (mb) { mb.playVictory(); mb.burstConfetti(32); }
  }
}

export function getWeaponPower() {
  if (!WorldApp.state) return { tier: 1, range: 2.8, oneShot: false };
  if (typeof WorldApp.state.getWeaponMiningHits === 'function') {
    const hits = WorldApp.state.getWeaponMiningHits();
    if (hits <= 1) return { tier: 4, range: 4.1, oneShot: true }; // 전설
    if (hits <= 2) return { tier: 3, range: 3.6, oneShot: true }; // 영웅
    if (hits <= 4) return { tier: 2, range: 3.2, oneShot: false }; // 희귀
    return { tier: 1, range: 2.8, oneShot: false }; // 일반
  }
  const s = WorldApp.state.get ? WorldApp.state.get() : null;
  const wId = s && s.equipped ? s.equipped.weaponId : null;
  const item = wId && window.MythRPG && window.MythRPG.data ? window.MythRPG.data.getItem(wId) : null;
  const r = (item && item.rarity) || 'common';
  if (r === 'legendary') return { tier: 4, range: 4.1, oneShot: true };
  if (r === 'epic') return { tier: 3, range: 3.6, oneShot: true };
  if (r === 'rare') return { tier: 2, range: 3.2, oneShot: false };
  return { tier: 1, range: 2.8, oneShot: false };
}
