/* =========================================================
   js/world/monster-catalog.js · 매스월드 & 머지 RPG 통합 몬스터 레지스트리 퍼사드
   - 기존 12종(숲·설산·사막·고대유적) + 그리스·로마 신화 12종 + 아이큐 군단 3종
   - 신규 악당 27종(삼국지 9종 + 마블 9종 + 그리스·로마 신화 9종) = 총 54종
   - 복셀 파츠는 하위 모듈(monsters/parts-classic-myth.js, monsters/parts-villains.js)에서 병합
   - 던전(dungeon-monsters.js) & 머지 RPG(merge-config / merge-3d-actors / merge-battle-sim) 단일 소스 연동
   ========================================================= */
import { CLASSIC_MYTH_MONSTER_PARTS } from './monsters/parts-classic-myth.js?v=20261230a';
import { VILLAIN_MONSTER_PARTS } from './monsters/parts-villains.js?v=20261230a';

export const MONSTER_MAT_OPTS_STANDARD = {
  y: { emissive: 0xFACC15, emissiveIntensity: 0.85 },
  c: { emissive: 0x38BDF8, emissiveIntensity: 0.90 },
  g: { emissive: 0x22C55E, emissiveIntensity: 0.85 },
  t: { emissive: 0x0891B2, emissiveIntensity: 0.45 },
  r: { emissive: 0xEF4444, emissiveIntensity: 0.88 },
  o: { emissive: 0xF97316, emissiveIntensity: 0.88 },
  p: { emissive: 0xA855F7, emissiveIntensity: 0.82 },
  k: { emissive: 0xEC4899, emissiveIntensity: 0.72 },
  s: { rough: 0.32 },
  m: { metal: 0.45, rough: 0.28 }
};

export const MONSTER_MAT_OPTS_TOON = {
  y: { emissive: 0xFACC15, emissiveIntensity: 0.75 },
  c: { emissive: 0x38BDF8, emissiveIntensity: 0.80 },
  g: { emissive: 0x22C55E, emissiveIntensity: 0.75 },
  t: { emissive: 0x0891B2, emissiveIntensity: 0.45 },
  r: { emissive: 0xEF4444, emissiveIntensity: 0.78 },
  o: { emissive: 0xF97316, emissiveIntensity: 0.78 },
  p: { emissive: 0xA855F7, emissiveIntensity: 0.74 },
  k: { emissive: 0xEC4899, emissiveIntensity: 0.65 }
};

export function getMonsterMatOpts(code, isToon = false) {
  if (!code) return {};
  return (isToon ? MONSTER_MAT_OPTS_TOON[code] : MONSTER_MAT_OPTS_STANDARD[code]) || {};
}

/* --------------------- 1. 통합 몬스터 메타 54종 --------------------- */
export const MONSTER_CATALOG = [
  // [기존 12종: 산 던전 6 + 사막 던전 6]
  { id: 'slime', name: '숲 슬라임', theme: 'classic', tier: 'small', color: '#22c55e', accent: '#4ade80', accentHex: 0x4ADE80, hover: 0 },
  { id: 'goblin', name: '통나무 도깨비', theme: 'classic', tier: 'medium', color: '#78350f', accent: '#a16207', accentHex: 0xA16207, hover: 0 },
  { id: 'golem', name: '바위 골렘', theme: 'classic', tier: 'large', color: '#64748b', accent: '#38bdf8', accentHex: 0x38BDF8, hover: 0 },
  { id: 'bat', name: '꼬마 박쥐', theme: 'classic', tier: 'small', color: '#581c87', accent: '#a855f7', accentHex: 0xA855F7, hover: 0.42 },
  { id: 'wolf', name: '얼음 늑대', theme: 'classic', tier: 'medium', color: '#60a5fa', accent: '#bae6fd', accentHex: 0x60A5FA, hover: 0 },
  { id: 'yeti', name: '눈보라 예티', theme: 'classic', tier: 'large', color: '#e2e8f0', accent: '#38bdf8', accentHex: 0xBAE6FD, hover: 0 },
  { id: 'scorp', name: '아기 전갈', theme: 'classic', tier: 'small', color: '#ea580c', accent: '#fb923c', accentHex: 0xFB923C, hover: 0 },
  { id: 'lizard', name: '사막 도마뱀', theme: 'classic', tier: 'medium', color: '#65a30d', accent: '#84cc16', accentHex: 0x84CC16, hover: 0 },
  { id: 'giant', name: '모래 거인', theme: 'classic', tier: 'large', color: '#d97706', accent: '#f59e0b', accentHex: 0xF59E0B, hover: 0 },
  { id: 'scarab', name: '황금 풍뎅이', theme: 'classic', tier: 'small', color: '#facc15', accent: '#06b6d4', accentHex: 0xFACC15, hover: 0.08 },
  { id: 'mummy', name: '미라 병사', theme: 'classic', tier: 'medium', color: '#fde68a', accent: '#34d399', accentHex: 0x34D399, hover: 0 },
  { id: 'sphinx', name: '황금 스핑크스', theme: 'classic', tier: 'large', color: '#eab308', accent: '#38bdf8', accentHex: 0xFDE047, hover: 0 },

  // [그리스·로마 신화 12종: 4군단 × 3체급]
  // 1) 크레타 미궁 & 신전 군단 (greekA)
  { id: 'satyr', name: '장난꾸러기 사티로스', theme: 'greek', tier: 'small', color: '#b45309', accent: '#facc15', accentHex: 0xF59E0B, hover: 0 },
  { id: 'medusa', name: '석화 메두사', theme: 'greek', tier: 'medium', color: '#16a34a', accent: '#a855f7', accentHex: 0x22C55E, hover: 0 },
  { id: 'minotaur', name: '미궁의 미노타우로스', theme: 'greek', tier: 'large', color: '#991b1b', accent: '#ef4444', accentHex: 0xEF4444, hover: 0 },

  // 2) 올림포스 & 청동 군단 (greekB)
  { id: 'harpy', name: '폭풍 하피', theme: 'greek', tier: 'small', color: '#0284c7', accent: '#a855f7', accentHex: 0x38BDF8, hover: 0.42 },
  { id: 'cyclops', name: '외눈박이 키클롭스', theme: 'greek', tier: 'medium', color: '#78716c', accent: '#38bdf8', accentHex: 0x38BDF8, hover: 0 },
  { id: 'talos', name: '청동 거인 탈로스', theme: 'greek', tier: 'large', color: '#d97706', accent: '#f97316', accentHex: 0xF97316, hover: 0 },

  // 3) 헤라클레스 12과업 군단 (greekC)
  { id: 'erymanthian', name: '황금 엄니 멧돼지', theme: 'greek', tier: 'small', color: '#78350f', accent: '#fef08a', accentHex: 0xF59E0B, hover: 0 },
  { id: 'nemea_lion', name: '네메아의 황금사자', theme: 'greek', tier: 'medium', color: '#eab308', accent: '#ef4444', accentHex: 0xFACC15, hover: 0 },
  { id: 'hydra', name: '세 머리 히드라', theme: 'greek', tier: 'large', color: '#0d9488', accent: '#22c55e', accentHex: 0x10B981, hover: 0 },

  // 4) 하데스 명계 군단 (greekD)
  { id: 'shade_hoplite', name: '명계 유령병', theme: 'greek', tier: 'small', color: '#0ea5e9', accent: '#38bdf8', accentHex: 0x38BDF8, hover: 0.34 },
  { id: 'cerberus', name: '지옥견 케르베로스', theme: 'greek', tier: 'medium', color: '#1e293b', accent: '#ef4444', accentHex: 0xEF4444, hover: 0 },
  { id: 'typhon', name: '폭풍 거신 티폰', theme: 'greek', tier: 'large', color: '#3b0764', accent: '#f97316', accentHex: 0xF97316, hover: 0.14 },

  // [아이큐 몬스터 군단 3종: 소형·중형·대형(보스)]
  { id: 'iq_09', name: '아이큐 0.9', theme: 'iq', tier: 'small', color: '#f472b6', accent: '#facc15', accentHex: 0xF472B6, hover: 0, lblOff: 0.12 },
  { id: 'iq_100', name: '아이큐 100', theme: 'iq', tier: 'medium', color: '#2563eb', accent: '#facc15', accentHex: 0x38BDF8, hover: 0, lblOff: 0.28, nameY: 1.54 },
  { id: 'iq_9999', name: '아이큐 9999', theme: 'iq', tier: 'large', color: '#7c3aed', accent: '#38bdf8', accentHex: 0x38BDF8, hover: 0.22, lblOff: 0.56, bossNameY: 3.18 },

  // [신규 삼국지 악당 9종: 3군단 × 3체급]
  // 1) 황건적 군단
  { id: 'yellow_turban', name: '황건 졸병', theme: 'three_kingdoms', tier: 'small', color: '#eab308', accent: '#78350f', accentHex: 0xEAB308, hover: 0 },
  { id: 'zhang_liang', name: '요술사 장량', theme: 'three_kingdoms', tier: 'medium', color: '#f59e0b', accent: '#7c3aed', accentHex: 0xA855F7, hover: 0.28 },
  { id: 'zhang_jiao', name: '천공장군 장각', theme: 'three_kingdoms', tier: 'large', color: '#facc15', accent: '#38bdf8', accentHex: 0xFACC15, hover: 0.14 },
  // 2) 낙양 폭군 군단
  { id: 'xiliang_cavalry', name: '서량 철기병', theme: 'three_kingdoms', tier: 'small', color: '#334155', accent: '#dc2626', accentHex: 0xDC2626, hover: 0 },
  { id: 'hua_xiong', name: '맹장 화웅', theme: 'three_kingdoms', tier: 'medium', color: '#b91c1c', accent: '#f97316', accentHex: 0xF97316, hover: 0 },
  { id: 'dong_zhuo', name: '폭군 동탁', theme: 'three_kingdoms', tier: 'large', color: '#7f1d1d', accent: '#facc15', accentHex: 0xFACC15, hover: 0 },
  // 3) 어둠의 책략 군단
  { id: 'black_assassin', name: '흑갑 암살병', theme: 'three_kingdoms', tier: 'small', color: '#1e293b', accent: '#64748b', accentHex: 0x64748B, hover: 0 },
  { id: 'yuan_shu', name: '가짜 황제 원술', theme: 'three_kingdoms', tier: 'medium', color: '#ca8a04', accent: '#fef08a', accentHex: 0xFACC15, hover: 0 },
  { id: 'sima_yi', name: '어둠의 책사 사마의', theme: 'three_kingdoms', tier: 'large', color: '#4c1d95', accent: '#a855f7', accentHex: 0xA855F7, hover: 0.10 },

  // [신규 마블 악당 9종: 3군단 × 3체급]
  // 1) 기계·공중 군단
  { id: 'ultron_drone', name: '울트론 드론', theme: 'marvel', tier: 'small', color: '#94a3b8', accent: '#ef4444', accentHex: 0xEF4444, hover: 0.34 },
  { id: 'green_goblin', name: '그린 고블린', theme: 'marvel', tier: 'medium', color: '#16a34a', accent: '#f97316', accentHex: 0xF97316, hover: 0.40 },
  { id: 'ultron_prime', name: '울트론 프라임', theme: 'marvel', tier: 'large', color: '#64748b', accent: '#ef4444', accentHex: 0xEF4444, hover: 0.10 },
  // 2) 다크 지구 군단
  { id: 'hydra_agent', name: '히드라 요원', theme: 'marvel', tier: 'small', color: '#14532d', accent: '#facc15', accentHex: 0xFACC15, hover: 0 },
  { id: 'venom', name: '심비오트 베놈', theme: 'marvel', tier: 'medium', color: '#0f172a', accent: '#f8fafc', accentHex: 0xF8FAFC, hover: 0 },
  { id: 'doctor_doom', name: '닥터 둠', theme: 'marvel', tier: 'large', color: '#15803d', accent: '#94a3b8', accentHex: 0x22C55E, hover: 0.08 },
  // 3) 우주·인피니티 군단
  { id: 'chitauri', name: '치타우리 병사', theme: 'marvel', tier: 'small', color: '#475569', accent: '#38bdf8', accentHex: 0x38BDF8, hover: 0.32 },
  { id: 'loki', name: '장난의 신 로키', theme: 'marvel', tier: 'medium', color: '#15803d', accent: '#facc15', accentHex: 0xFACC15, hover: 0 },
  { id: 'thanos', name: '타이탄 타노스', theme: 'marvel', tier: 'large', color: '#6b21a8', accent: '#facc15', accentHex: 0xA855F7, hover: 0 },

  // [신규 그리스·로마 신화 악당 9종: 3군단 × 3체급]
  // 1) 심해·항해 군단
  { id: 'siren', name: '유혹의 세이렌', theme: 'greek_myth', tier: 'small', color: '#0891b2', accent: '#67e8f9', accentHex: 0x38BDF8, hover: 0.38 },
  { id: 'scylla', name: '바다 괴물 스킬라', theme: 'greek_myth', tier: 'medium', color: '#1e3a8a', accent: '#38bdf8', accentHex: 0x38BDF8, hover: 0 },
  { id: 'kraken', name: '심해 거수 크라켄', theme: 'greek_myth', tier: 'large', color: '#0f172a', accent: '#22d3ee', accentHex: 0x22D3EE, hover: 0 },
  // 2) 전설의 마수 군단
  { id: 'arachne', name: '거미 요괴 아라크네', theme: 'greek_myth', tier: 'small', color: '#3b0764', accent: '#c084fc', accentHex: 0xA855F7, hover: 0 },
  { id: 'chimera', name: '불꽃 키메라', theme: 'greek_myth', tier: 'medium', color: '#b45309', accent: '#ef4444', accentHex: 0xF97316, hover: 0 },
  { id: 'gigas', name: '신화 거인 기가스', theme: 'greek_myth', tier: 'large', color: '#450a0a', accent: '#f97316', accentHex: 0xF97316, hover: 0 },
  // 3) 티탄 최종 군단
  { id: 'erinyes', name: '복수의 여신 에리니에스', theme: 'greek_myth', tier: 'small', color: '#1e1b4b', accent: '#ef4444', accentHex: 0xEF4444, hover: 0.40 },
  { id: 'circe', name: '마녀 키르케', theme: 'greek_myth', tier: 'medium', color: '#6d28d9', accent: '#facc15', accentHex: 0xA855F7, hover: 0.14 },
  { id: 'kronos', name: '시간의 티탄 크로노스', theme: 'greek_myth', tier: 'large', color: '#18181b', accent: '#eab308', accentHex: 0xFACC15, hover: 0.12 }
];

export const MONSTER_CATALOG_MAP = Object.fromEntries(MONSTER_CATALOG.map((m) => [m.id, m]));

/* --------------------- 2. 3D 복셀 조형 파츠 통합 (총 54종) --------------------- */
export const MONSTER_PARTS = {
  ...CLASSIC_MYTH_MONSTER_PARTS,
  ...VILLAIN_MONSTER_PARTS
};

/* --------------------- 3. 산·사막 던전 군단 정의 (기존 4군단 + 그리스 4군단 + 아이큐 군단) --------------------- */
function makeWaveEntry(id) {
  const m = MONSTER_CATALOG_MAP[id] || MONSTER_CATALOG[0];
  return { id: m.id, name: m.name, accent: m.accentHex, hv: m.hover || 0, lblOff: m.lblOff || 0 };
}

export const DUNGEON_MONSTER_WAVES = {
  mountain: {
    iqA: { small: makeWaveEntry('iq_09'), medium: makeWaveEntry('iq_100'), large: makeWaveEntry('iq_9999') },
    monsterA: { small: makeWaveEntry('slime'), medium: makeWaveEntry('goblin'), large: makeWaveEntry('golem') },
    monsterB: { small: makeWaveEntry('bat'), medium: makeWaveEntry('wolf'), large: makeWaveEntry('yeti') },
    greekA: { small: makeWaveEntry('satyr'), medium: makeWaveEntry('medusa'), large: makeWaveEntry('minotaur') },
    greekC: { small: makeWaveEntry('erymanthian'), medium: makeWaveEntry('nemea_lion'), large: makeWaveEntry('hydra') }
  },
  desert: {
    iqA: { small: makeWaveEntry('iq_09'), medium: makeWaveEntry('iq_100'), large: makeWaveEntry('iq_9999') },
    monsterA: { small: makeWaveEntry('scorp'), medium: makeWaveEntry('lizard'), large: makeWaveEntry('giant') },
    monsterB: { small: makeWaveEntry('scarab'), medium: makeWaveEntry('mummy'), large: makeWaveEntry('sphinx') },
    greekB: { small: makeWaveEntry('harpy'), medium: makeWaveEntry('cyclops'), large: makeWaveEntry('talos') },
    greekD: { small: makeWaveEntry('shade_hoplite'), medium: makeWaveEntry('cerberus'), large: makeWaveEntry('typhon') }
  }
};

export const WAVE_BANNER_LABELS = {
  mountain: {
    iqA: '🧠 아이큐 몬스터 군단',
    monsterA: '🌿 숲속 정령군',
    monsterB: '❄️ 설산 야수군',
    greekA: '🏛️ 크레타 미궁군',
    greekC: '🦁 헤라클레스 12과업군'
  },
  desert: {
    iqA: '🧠 아이큐 몬스터 군단',
    monsterA: '🦎 모래 파충류·벌레군',
    monsterB: '🏛️ 고대 유적 수호자군',
    greekB: '⚙️ 올림포스 청동군',
    greekD: '🔥 하데스 명계군'
  }
};

/* --------------------- 4. 머지 RPG 챕터별 몬스터 풀 (8챕터 순환 · 경기장 테마 연동) --------------------- */
export const MERGE_CHAPTER_POOLS = [
  {
    id: 'iq_and_labyrinth',
    name: '아이큐 군단 & 크레타 미궁',
    arenaTheme: 'olympus',
    regular: ['satyr', 'iq_09', 'iq_100', 'harpy', 'medusa', 'cyclops'],
    escorts: ['iq_09', 'iq_100', 'satyr', 'harpy'],
    bosses: ['iq_9999', 'minotaur', 'talos', 'medusa']
  },
  {
    id: 'three_kingdoms_war',
    name: '삼국지: 황건적 & 낙양 폭군군',
    arenaTheme: 'red_cliff',
    regular: ['yellow_turban', 'xiliang_cavalry', 'zhang_liang', 'hua_xiong', 'black_assassin', 'yuan_shu'],
    escorts: ['yellow_turban', 'xiliang_cavalry', 'black_assassin', 'zhang_liang'],
    bosses: ['zhang_jiao', 'dong_zhuo', 'hua_xiong', 'sima_yi']
  },
  {
    id: 'marvel_earth',
    name: '마블: 기계 & 다크 지구 군단',
    arenaTheme: 'stark_tower',
    regular: ['ultron_drone', 'hydra_agent', 'green_goblin', 'venom', 'chitauri', 'loki'],
    escorts: ['ultron_drone', 'hydra_agent', 'chitauri', 'green_goblin'],
    bosses: ['ultron_prime', 'venom', 'doctor_doom', 'loki']
  },
  {
    id: 'greek_sea_beasts',
    name: '그리스 신화: 심해 & 전설의 마수군',
    arenaTheme: 'atlantis',
    regular: ['siren', 'arachne', 'scylla', 'chimera', 'erymanthian', 'nemea_lion'],
    escorts: ['siren', 'arachne', 'erymanthian', 'scylla'],
    bosses: ['kraken', 'chimera', 'gigas', 'hydra']
  },
  {
    id: 'three_kingdoms_scheme',
    name: '삼국지: 어둠의 책략 총결전',
    arenaTheme: 'scroll',
    regular: ['black_assassin', 'yellow_turban', 'yuan_shu', 'zhang_liang', 'xiliang_cavalry', 'hua_xiong'],
    escorts: ['black_assassin', 'yellow_turban', 'xiliang_cavalry', 'yuan_shu'],
    bosses: ['sima_yi', 'dong_zhuo', 'zhang_jiao', 'yuan_shu']
  },
  {
    id: 'marvel_infinity',
    name: '마블: 우주 & 인피니티 군단',
    arenaTheme: 'titan_ruins',
    regular: ['chitauri', 'ultron_drone', 'loki', 'green_goblin', 'hydra_agent', 'venom'],
    escorts: ['chitauri', 'ultron_drone', 'loki', 'green_goblin'],
    bosses: ['thanos', 'doctor_doom', 'ultron_prime', 'loki']
  },
  {
    id: 'greek_titan_underworld',
    name: '그리스 신화: 티탄 & 타르타로스',
    arenaTheme: 'tartarus',
    regular: ['erinyes', 'shade_hoplite', 'circe', 'cerberus', 'arachne', 'chimera'],
    escorts: ['erinyes', 'shade_hoplite', 'circe', 'cerberus'],
    bosses: ['kronos', 'gigas', 'typhon', 'cerberus']
  },
  {
    id: 'colosseum_allstar',
    name: '콜로세움: 전설 악당 총결전',
    arenaTheme: 'colosseum',
    regular: ['slime', 'goblin', 'wolf', 'scorp', 'mummy', 'iq_100', 'yellow_turban', 'ultron_drone'],
    escorts: ['slime', 'bat', 'scarab', 'siren'],
    bosses: ['thanos', 'dong_zhuo', 'kronos', 'sphinx']
  }
];
