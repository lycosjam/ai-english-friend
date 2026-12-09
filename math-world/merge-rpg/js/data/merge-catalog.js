/**
 * merge-rpg/js/data/merge-catalog.js
 * 장비 3슬롯 × 4등급 · 1판용 소모품 2종 · 기존 dungeon-monsters.js 실데이터 12종
 */
import { RULES } from './merge-config.js?v=20261209f';

export const EQUIP_SLOTS = {
  weapon: { id: 'weapon', name: '무기', statLabel: '공격력',   statKey: 'atkPct', upgradeable: true },
  armor:  { id: 'armor',  name: '의상', statLabel: '체력',     statKey: 'hpPct',  upgradeable: true },
  helm:   { id: 'helm',   name: '투구', statLabel: '공격속도', statKey: 'spdPct', upgradeable: false }
};

export const EQUIP_GRADES = [
  { id: 'common',    name: '일반', price: 100,  waBase: 0.06, waStep: 0.01, upgradeCosts: [20, 20, 30, 30],      helmBonus: 0.08 },
  { id: 'uncommon',  name: '고급', price: 300,  waBase: 0.14, waStep: 0.02, upgradeCosts: [60, 80, 110, 150],    helmBonus: 0.16 },
  { id: 'rare',      name: '희귀', price: 700,  waBase: 0.25, waStep: 0.03, upgradeCosts: [150, 220, 330, 400],  helmBonus: 0.25 },
  { id: 'legendary', name: '전설', price: 1500, waBase: 0.40, waStep: 0.05, upgradeCosts: [300, 500, 800, 1200], helmBonus: 0.35 }
];

export const EQUIP_GRADE_MAP = Object.fromEntries(EQUIP_GRADES.map((g) => [g.id, g]));

// 기존 math-world myth-data.js 장비 ID 1:1 매핑
export const EQUIP_CATALOG = [
  { key: 'weapon_common',    slot: 'weapon', grade: 'common',    mythEquipId: 'weapon_wood',         name: '수련용 나무검' },
  { key: 'weapon_uncommon',  slot: 'weapon', grade: 'uncommon',  mythEquipId: 'weapon_iron_sword',   name: '청동 장검' },
  { key: 'weapon_rare',      slot: 'weapon', grade: 'rare',      mythEquipId: 'weapon_silver_spear', name: '은빛 용창' },
  { key: 'weapon_legendary', slot: 'weapon', grade: 'legendary', mythEquipId: 'weapon_zeus_bolt',    name: '황금 신화검' },

  { key: 'armor_common',     slot: 'armor',  grade: 'common',    mythEquipId: 'armor_trainee',       name: '견습 천갑옷' },
  { key: 'armor_uncommon',   slot: 'armor',  grade: 'uncommon',  mythEquipId: 'armor_bronze',        name: '청동 흉갑' },
  { key: 'armor_rare',       slot: 'armor',  grade: 'rare',      mythEquipId: 'armor_silver',        name: '백은 전포' },
  { key: 'armor_legendary',  slot: 'armor',  grade: 'legendary', mythEquipId: 'armor_gold_king',     name: '황금 용포' },

  { key: 'helm_common',      slot: 'helm',   grade: 'common',    mythEquipId: 'helm_trainee',        name: '바람 머리띠' },
  { key: 'helm_uncommon',    slot: 'helm',   grade: 'uncommon',  mythEquipId: 'helm_bronze',         name: '날개 청동투구' },
  { key: 'helm_rare',        slot: 'helm',   grade: 'rare',      mythEquipId: 'helm_wing_silver',    name: '질풍 은관' },
  { key: 'helm_legendary',   slot: 'helm',   grade: 'legendary', mythEquipId: 'helm_gold_crown',     name: '번개 황금관' }
];

export const EQUIP_CATALOG_MAP = Object.fromEntries(EQUIP_CATALOG.map((item) => [item.key, item]));

export const CONSUMABLES = {
  lightning_candy: { id: 'lightning_candy', name: '번개 사탕', price: 30, desc: '이번 전투 아군 전체 공속 +20%', spdBonus: 0.20, atkBonus: 0,    color: '#0ea5e9' },
  power_potion:    { id: 'power_potion',    name: '힘의 물약', price: 30, desc: '이번 전투 아군 전체 공격력 +15%', spdBonus: 0,    atkBonus: 0.15, color: '#ef4444' }
};

// 기존 math-world/js/world/dungeon-monsters.js 실데이터 12종 ID·이름·색상 1:1 일치
export const MONSTERS = [
  { id: 'slime',  name: '숲 슬라임',     color: '#22c55e', accent: '#4ade80', hover: 0 },
  { id: 'goblin', name: '통나무 도깨비', color: '#78350f', accent: '#a16207', hover: 0 },
  { id: 'golem',  name: '바위 골렘',     color: '#64748b', accent: '#38bdf8', hover: 0 },
  { id: 'bat',    name: '꼬마 박쥐',     color: '#581c87', accent: '#a855f7', hover: 0.38 },
  { id: 'wolf',   name: '얼음 늑대',     color: '#60a5fa', accent: '#bae6fd', hover: 0 },
  { id: 'yeti',   name: '눈보라 예티',   color: '#e2e8f0', accent: '#38bdf8', hover: 0 },
  { id: 'scorp',  name: '아기 전갈',     color: '#ea580c', accent: '#fb923c', hover: 0 },
  { id: 'lizard', name: '사막 도마뱀',   color: '#65a30d', accent: '#84cc16', hover: 0 },
  { id: 'giant',  name: '모래 거인',     color: '#d97706', accent: '#f59e0b', hover: 0 },
  { id: 'scarab', name: '황금 풍뎅이',   color: '#facc15', accent: '#06b6d4', hover: 0.08 },
  { id: 'mummy',  name: '미라 병사',     color: '#fde68a', accent: '#34d399', hover: 0 },
  { id: 'sphinx', name: '황금 스핑크스', color: '#eab308', accent: '#38bdf8', hover: 0 }
];

export const MONSTER_MAP = Object.fromEntries(MONSTERS.map((m) => [m.id, m]));

export function getEquipBonus(eq) {
  const g = EQUIP_GRADE_MAP[eq.grade];
  if (!g) return 0;
  if (eq.slot === 'helm') return g.helmBonus;
  return Number((g.waBase + (eq.level - 1) * g.waStep).toFixed(4));
}

export function getEquipUpgradeCost(eq) {
  const slotInfo = EQUIP_SLOTS[eq.slot];
  if (!slotInfo || !slotInfo.upgradeable || eq.level >= 5) return null;
  const g = EQUIP_GRADE_MAP[eq.grade];
  return g ? g.upgradeCosts[eq.level - 1] : null;
}

export function getSellRefund(eq) {
  if (!eq) return 0;
  const raw = (eq.totalSpent || 0) * RULES.SELL_REFUND_RATE;
  return Math.round(raw / 10) * 10;
}
