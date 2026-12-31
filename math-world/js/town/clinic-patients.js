/* =========================================================
 * js/town/clinic-patients.js · 3D 병원 랜덤 환자 풀 & 3D 스포너
 * - 포켓몬 27종 + 신화 19종 + 마블 12종 전체 풀 (현재 내 영웅 제외)
 * - 모든 환자 높이를 진료 침대에 맞춰 정규화하고 안전 dispose 제공
 * ========================================================= */
import * as THREE from '../../vendor/three.module.js';
import { CuteChibiHeroRig } from '../myth-3d.js?v=20261230a';
import {
  POKEMON_3D_IDS,
  buildPokemon3D,
  animatePokemon3D,
  disposePokemon3D
} from '../world/pokemon-3d-catalog.js?v=20261230a';

const POKEMON_KO_NAMES = {
  25: '피카츄', 26: '라이츄',
  656: '개구마르', 657: '개굴반장', 658: '개굴닌자',
  4: '파이리', 5: '리자드', 6: '리자몽',
  447: '리오르', 448: '루카리오',
  813: '염버니', 814: '래비풋', 815: '에이스번',
  132: '메타몽',
  1: '이상해씨', 2: '이상해풀', 3: '이상해꽃',
  7: '꼬부기', 8: '어니부기', 9: '거북왕',
  92: '고오스', 93: '고우스트', 94: '팬텀',
  133: '이브이', 134: '샤미드',
  446: '먹고자', 143: '잠만보'
};

export const MYTH_19_IDS = [
  'apollo_kid', 'hermes', 'theseus', 'hephaestus', 'perseus', 'odysseus',
  'nike', 'eros', 'athena', 'heracles', 'apollon', 'artemis', 'achilles',
  'aphrodite', 'ares', 'poseidon', 'hera', 'hades', 'zeus'
];

export const MARVEL_12_IDS = [
  'mv_ironman', 'mv_spiderman', 'mv_thor', 'mv_thanos',
  'mv_captain_america', 'mv_hulk', 'mv_dr_strange', 'mv_wolverine',
  'mv_scarlet_witch', 'mv_black_panther', 'mv_hawkeye', 'mv_venom'
];

const HERO_FALLBACK_NAMES = {
  apollo_kid: '꼬마 아폴론', hermes: '헤르메스', theseus: '테세우스',
  hephaestus: '헤파이스토스', perseus: '페르세우스', odysseus: '오디세우스',
  nike: '니케', eros: '에로스', athena: '아테나', heracles: '헤라클레스',
  apollon: '아폴론', artemis: '아르테미스', achilles: '아킬레우스',
  aphrodite: '아프로디테', ares: '아레스', poseidon: '포세이돈',
  hera: '헤라', hades: '하데스', zeus: '제우스',
  mv_ironman: '아이언맨', mv_spiderman: '스파이더맨', mv_thor: '토르',
  mv_thanos: '타노스', mv_captain_america: '캡틴 아메리카', mv_hulk: '헐크',
  mv_dr_strange: '닥터 스트레인지', mv_wolverine: '울버린',
  mv_scarlet_witch: '스칼렛 위치', mv_black_panther: '블랙 팬서',
  mv_hawkeye: '호크아이', mv_venom: '베놈'
};

function getHeroName(heroId) {
  const data = window.MythRPG && window.MythRPG.data;
  if (data && typeof data.getHero === 'function') {
    const h = data.getHero(heroId);
    if (h && h.id === heroId && h.name) return h.name;
  }
  return HERO_FALLBACK_NAMES[heroId] || '영웅 친구';
}

function getPokemonName(pokeId) {
  const dex = window.WorldApp && window.WorldApp.pokemonDex;
  if (dex && typeof dex.getPokemonById === 'function') {
    const p = dex.getPokemonById(pokeId);
    if (p && p.name) return p.name;
  }
  return POKEMON_KO_NAMES[pokeId] || '포켓몬 친구';
}

function findHeroSignatureEquipped(heroId) {
  const data = window.MythRPG && window.MythRPG.data;
  let outfitId = 'armor_trainee';
  let helmetId = null;
  if (data && Array.isArray(data.SETS)) {
    const matched = data.SETS.find((s) => s && (s.heroId === heroId || s.id === heroId || s.id === ('set_' + heroId)));
    if (matched) {
      if (matched.outfit && matched.outfit.id) outfitId = matched.outfit.id;
      if (matched.helmet && matched.helmet.id) helmetId = matched.helmet.id;
    }
  }
  return { heroId, outfitId, helmetId, weaponId: null };
}

export function buildPatientPool(currentHeroId) {
  const excludeId = String(currentHeroId || '');
  const pool = [];

  POKEMON_3D_IDS.forEach((pokeId) => {
    pool.push({
      key: 'pokemon:' + pokeId,
      kind: 'pokemon',
      id: pokeId,
      name: getPokemonName(pokeId),
      badge: '포켓몬'
    });
  });

  MYTH_19_IDS.forEach((heroId) => {
    if (heroId === excludeId) return;
    pool.push({
      key: 'myth:' + heroId,
      kind: 'myth',
      id: heroId,
      name: getHeroName(heroId),
      badge: '신화 영웅'
    });
  });

  MARVEL_12_IDS.forEach((heroId) => {
    if (heroId === excludeId) return;
    pool.push({
      key: 'marvel:' + heroId,
      kind: 'marvel',
      id: heroId,
      name: getHeroName(heroId),
      badge: '마블 영웅'
    });
  });

  return pool;
}

export function pickRandomPatient(currentHeroId, lastKey = null) {
  const pool = buildPatientPool(currentHeroId);
  if (!pool.length) {
    return { key: 'pokemon:25', kind: 'pokemon', id: 25, name: '피카츄', badge: '포켓몬' };
  }
  let candidates = pool;
  if (lastKey && pool.length > 1) {
    candidates = pool.filter((item) => item.key !== lastKey);
  }
  return candidates[Math.floor(Math.random() * candidates.length)];
}

export function spawnClinicPatient3D(patientSpec) {
  const holder = new THREE.Group();
  holder.name = 'ClinicPatientHolder';

  if (patientSpec.kind === 'pokemon') {
    const built = buildPokemon3D(patientSpec.id);
    if (built && built.group) {
      built.group.updateMatrixWorld(true);
      const box = new THREE.Box3().setFromObject(built.group);
      const size = new THREE.Vector3();
      box.getSize(size);
      const rawH = Math.max(0.45, size.y || 1.0);
      const targetH = 1.24;
      const sc = Math.max(0.68, Math.min(1.42, targetH / rawH));
      built.group.scale.setScalar(sc);
      built.group.position.y = -box.min.y * sc;
      holder.add(built.group);

      const finalH = Math.max(1.0, rawH * sc);
      return {
        spec: patientSpec,
        group: holder,
        kind: 'pokemon',
        headY: Math.min(1.55, finalH * 0.92),
        centerY: finalH * 0.48,
        update(dt, elapsed, mood) {
          animatePokemon3D(built, dt, elapsed, false, mood || 'idle');
        },
        setHappy(flag) {
          // animatePokemon3D mood로 처리
          holder.userData.isHappy = !!flag;
        },
        dispose() {
          disposePokemon3D(built);
        }
      };
    }
  }

  // 신화 19종 & 마블 12종 영웅 3D 환자 (무기 없이 깔끔하게 배치)
  const eq = findHeroSignatureEquipped(patientSpec.id);
  const rig = new CuteChibiHeroRig(eq);
  rig.root.scale.setScalar(0.84);
  holder.add(rig.root);

  return {
    spec: patientSpec,
    group: holder,
    kind: patientSpec.kind,
    rig,
    headY: 1.48,
    centerY: 0.72,
    update(dt) {
      rig.update(dt);
    },
    setHappy(flag) {
      rig.setMood(!!flag);
    },
    dispose() {
      rig.dispose();
    }
  };
}
