/* =========================================================
   js/pokemon-dex.js · 포켓몬 영단어 커리큘럼 · TTS · 실물 3D 틸트 홀로그램 도감 (ESM 퍼사드)
   - ../poket_eng/data/pokedex.js (300종 포켓몬 · 11종 속성 · 아트워크 · 울음소리) 무수정 재활용
   - ../poket_eng/data/words.js (초등 영단어 · 유사 오답 · 스티커 로더) 무수정 재활용
   - ../poket_eng/core/battle.js (buildExMaskData 핵심 파닉스 빈칸) 무수정 재활용
   - 하위 모듈: js/pokemon/(tts-adapter.js, holo-dex-ui.js)
   ========================================================= */
import {
  POKEDEX,
  TYPES,
  DEX_MAP,
  pokeArtUrl,
  pokeCryUrl,
  POKEBALL_SVG,
  isTypeSuperEffective
} from '../../poket_eng/data/pokedex.js';
import {
  STARTER_WORDS,
  allWords,
  tryLoadCsvWords,
  buildStage3Choices,
  setStickerImg,
  energyBadgeSvg,
  shuffle,
  isSynonym,
  loadLocalStickers
} from '../../poket_eng/data/words.js';
import { buildExMaskData } from '../../poket_eng/core/battle.js';
import {
  cleanWordText,
  isSpeaking,
  onSpeakingChange,
  splitMixedSegments,
  stopSpeech,
  speakEnglish,
  speakKorean,
  speakSequence,
  speakMixed,
  setPokeCryUrlResolver,
  playPokeCrySafe
} from './pokemon/tts-adapter.js?v=20261230a';
import { createHoloDexUI } from './pokemon/holo-dex-ui.js?v=20261230a';

const WorldApp = (window.WorldApp = window.WorldApp || {});

setPokeCryUrlResolver(pokeCryUrl);

export {
  cleanWordText,
  isSpeaking,
  onSpeakingChange,
  splitMixedSegments,
  stopSpeech,
  speakEnglish,
  speakKorean,
  speakSequence,
  speakMixed,
  playPokeCrySafe
};

/* 오프라인에서도 1·2학년 파닉스·주제·사이트워드·동사 커리큘럼이 풍부하도록 보충 단어 */
const EXTRA_CORE_WORDS = [
  { id: 101, word: 'cake', meaning: '케이크', phonics: '매직 e (a_e)', topic: '04 · 맛있는 음식', sentEn: 'I like sweet {{cake}}.', sentKo: '나는 달콤한 케이크를 좋아해요.', img: 'cake' },
  { id: 102, word: 'milk', meaning: '우유', phonics: '단모음 i (/ɪ/)', topic: '04 · 맛있는 음식', sentEn: 'Drink fresh {{milk}} every day.', sentKo: '매일 신선한 우유를 마셔요.', img: 'milk' },
  { id: 103, word: 'apple', meaning: '사과', phonics: '단모음 a (/æ/)', topic: '04 · 맛있는 음식', sentEn: 'This red {{apple}} is yummy.', sentKo: '이 빨간 사과는 맛있어요.', img: 'apple' },
  { id: 104, word: 'bread', meaning: '빵', phonics: '이중모음 ea (/e/)', topic: '04 · 맛있는 음식', sentEn: 'I eat warm {{bread}}.', sentKo: '나는 따뜻한 빵을 먹어요.', img: 'bread' },
  { id: 105, word: 'book', meaning: '책', phonics: '이중모음 oo 단음 (/ʊ/)', topic: '05 · 학교와 자연', sentEn: 'Open your {{book}} now.', sentKo: '지금 책을 펴 보세요.', img: 'book' },
  { id: 106, word: 'tree', meaning: '나무', phonics: '이중모음 ee (/iː/)', topic: '05 · 학교와 자연', sentEn: 'A tall {{tree}} is green.', sentKo: '키 큰 나무가 초록색이에요.', img: 'tree' },
  { id: 107, word: 'star', meaning: '별', phonics: 'R통제 ar (/ɑːr/)', topic: '05 · 학교와 자연', sentEn: 'Look at the bright {{star}}.', sentKo: '밝은 별을 보세요.', img: 'star' },
  { id: 108, word: 'rain', meaning: '비', phonics: '이중모음 ai (/eɪ/)', topic: '05 · 학교와 자연', sentEn: 'I like the cool {{rain}}.', sentKo: '나는 시원한 비가 좋아요.', img: 'rain' },
  { id: 109, word: 'ship', meaning: '배', phonics: '이중자음 sh (/ʃ/)', topic: '05 · 학교와 자연', sentEn: 'The big {{ship}} sails fast.', sentKo: '큰 배가 빨리 항해해요.', img: 'ship' },
  { id: 110, word: 'bike', meaning: '자전거', phonics: '매직 e (i_e)', topic: '05 · 학교와 자연', sentEn: 'I ride my blue {{bike}}.', sentKo: '나는 파란 자전거를 타요.', img: 'bike' },
  { id: 111, word: 'run', meaning: '달리다', phonics: '단모음 u (/ʌ/)', topic: '⚡ 기초 동사', sentEn: 'I can {{run}} very fast.', sentKo: '나는 아주 빨리 달릴 수 있어요.', img: 'run' },
  { id: 112, word: 'jump', meaning: '점프하다', phonics: '단모음 u (/ʌ/)', topic: '⚡ 기초 동사', sentEn: 'Frogs {{jump}} very high.', sentKo: '개구리는 아주 높이 점프해요.', img: 'jump' },
  { id: 113, word: 'swim', meaning: '수영하다', phonics: '단모음 i (/ɪ/)', topic: '⚡ 기초 동사', sentEn: 'Ducks {{swim}} in the pond.', sentKo: '오리는 연못에서 수영해요.', img: 'swim' },
  { id: 114, word: 'play', meaning: '놀다', phonics: '이중모음 ay (/eɪ/)', topic: '⚡ 기초 동사', sentEn: 'Let us {{play}} soccer now.', sentKo: '지금 축구를 하며 놀자.', img: 'play' },
  { id: 115, word: 'read', meaning: '읽다', phonics: '이중모음 ea (/iː/)', topic: '⚡ 기초 동사', sentEn: 'I {{read}} a fun story.', sentKo: '나는 재미있는 이야기를 읽어요.', img: 'read' }
];

let wordsReady = false;
let mergedWordPool = [];
let jsonWordBank = null;

function buildMergedPool() {
  let base;
  if (Array.isArray(jsonWordBank) && jsonWordBank.length > 0) {
    base = jsonWordBank.slice();
  } else {
    base = Array.isArray(allWords) && allWords.length ? allWords.slice() : STARTER_WORDS.slice();
  }
  const seen = new Set(base.map((w) => cleanWordText(w.word).toLowerCase()));
  EXTRA_CORE_WORDS.forEach((ew) => {
    const key = cleanWordText(ew.word).toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      base.push(ew);
    }
  });
  mergedWordPool = base;
}

export async function ensureWordBankReady() {
  if (wordsReady && mergedWordPool.length > 0) return mergedWordPool;
  try {
    await loadLocalStickers();
  } catch (_) {}

  // 1순위: 정적 words-852.json 최우선 로드 (quizPoolLoader 캐시 재활용)
  if (!jsonWordBank) {
    try {
      let loaded = null;
      if (WorldApp.quizPoolLoader && typeof WorldApp.quizPoolLoader.loadEnglishWords === 'function') {
        loaded = await WorldApp.quizPoolLoader.loadEnglishWords();
      } else {
        const res = await fetch('./data/english/words-852.json', { cache: 'no-cache' });
        if (res.ok) loaded = await res.json();
      }
      if (Array.isArray(loaded) && loaded.length > 0) {
        jsonWordBank = loaded;
      }
    } catch (_) {
      jsonWordBank = null;
    }
  }

  // 폴백: 정적 JSON 실패 시 기존 사용자 CSV / STARTER_WORDS + EXTRA_CORE_WORDS 사용
  if (!jsonWordBank) {
    let csvUrl = '';
    try {
      const raw = window.localStorage.getItem('word_day_app_cfg_v6');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.csvUrl) csvUrl = String(parsed.csvUrl).trim();
      }
    } catch (_) {}
    if (csvUrl) {
      try { await tryLoadCsvWords(csvUrl); } catch (_) {}
    }
  }

  buildMergedPool();
  wordsReady = true;
  return mergedWordPool;
}

function isSightOrVerb(w) {
  const top = String(w.topic || '');
  const ph = String(w.phonics || '');
  return top.includes('사이트워드') || top.includes('동사') || ph.includes('통암기') || ph.includes('관사');
}

function phonicsRank(w) {
  const ph = String(w.phonics || '');
  if (ph.includes('단모음')) return 1;
  if (ph.includes('매직')) return 2;
  if (ph.includes('이중모음') || ph.includes('모음 결합')) return 3;
  if (ph.includes('이중자음') || ph.includes('R통제')) return 4;
  return 5;
}

function topicRank(w) {
  const t = String(w.topic || '');
  if (t.includes('가족')) return 1;
  if (t.includes('몸')) return 2;
  if (t.includes('동물')) return 3;
  if (t.includes('음식')) return 4;
  if (t.includes('학교') || t.includes('자연')) return 5;
  return 6;
}

/* 1학년(파닉스 순) / 2학년(주제별 순) 커리큘럼 + 약 4~5단어마다 사이트워드·기초동사 1개 혼합 */
export function getCurriculumWords(grade) {
  if (!mergedWordPool.length) buildMergedPool();
  const g = Number(grade) === 2 ? 2 : 1;
  const specials = mergedWordPool.filter(isSightOrVerb);
  const regulars = mergedWordPool.filter((w) => !isSightOrVerb(w));

  regulars.sort((a, b) => {
    const ra = g === 1 ? phonicsRank(a) : topicRank(a);
    const rb = g === 1 ? phonicsRank(b) : topicRank(b);
    if (ra !== rb) return ra - rb;
    return (a.seq || a.id || 0) - (b.seq || b.id || 0);
  });

  const out = [];
  let spIdx = 0;
  for (let i = 0; i < regulars.length; i++) {
    out.push(regulars[i]);
    if ((i + 1) % 4 === 0 && spIdx < specials.length) {
      out.push(specials[spIdx++]);
    }
  }
  while (spIdx < specials.length) out.push(specials[spIdx++]);
  return out;
}

export function pokeHomeArtUrl(id) {
  return `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/home/${id}.png`;
}

export function pokeImgFallbackAttr(id) {
  const art = pokeArtUrl(id).replace(/'/g, "\\'");
  const ball = POKEBALL_SVG.replace(/'/g, "\\'");
  return `onerror="if(!this.dataset.fb){this.dataset.fb='1';this.src='${art}';}else{this.onerror=null;this.src='${ball}';}"`;
}

export const ELEMENT_COLORS = {
  electric: { hex: '#FACC15', num: 0xFACC15, glow: '#FEF08A' },
  water:    { hex: '#38BDF8', num: 0x38BDF8, glow: '#BAE6FD' },
  fire:     { hex: '#F97316', num: 0xF97316, glow: '#FDBA74' },
  grass:    { hex: '#22C55E', num: 0x22C55E, glow: '#86EFAC' },
  psychic:  { hex: '#C084FC', num: 0xC084FC, glow: '#E9D5FF' },
  dragon:   { hex: '#6366F1', num: 0x6366F1, glow: '#A5B4FC' },
  ghost:    { hex: '#8B5CF6', num: 0x8B5CF6, glow: '#DDD6FE' },
  fighting: { hex: '#EF4444', num: 0xEF4444, glow: '#FCA5A5' },
  steel:    { hex: '#94A3B8', num: 0x94A3B8, glow: '#E2E8F0' },
  fairy:    { hex: '#F472B6', num: 0xF472B6, glow: '#FBCFE8' },
  dark:     { hex: '#64748B', num: 0x64748B, glow: '#CBD5E1' },
  normal:   { hex: '#E2E8F0', num: 0xE2E8F0, glow: '#F8FAFC' }
};

export function getElementColor(typeKey) {
  return ELEMENT_COLORS[typeKey] || ELEMENT_COLORS.normal;
}

export function getEvoStageLabel(p) {
  if (!p) return '기본';
  if (p.stage >= 2 || (p.stage === 1 && !p.evoTo)) return '최종진화';
  if (p.stage === 1) return '1진화';
  return '기본';
}

export function isBossPokemon(p) {
  if (!p) return false;
  return p.stage >= 2 || p.rarity === 'EX' || p.rarity === 'SR';
}

export function getMeaningForWord(wordText) {
  const key = cleanWordText(wordText).toLowerCase();
  if (!key) return '';
  if (!mergedWordPool.length) buildMergedPool();
  const hit = mergedWordPool.find((w) => cleanWordText(w.word).toLowerCase() === key);
  if (hit && hit.meaning) return hit.meaning;
  const hitExtra = EXTRA_CORE_WORDS.find((w) => cleanWordText(w.word).toLowerCase() === key);
  if (hitExtra && hitExtra.meaning) return hitExtra.meaning;
  const hitStart = STARTER_WORDS.find((w) => cleanWordText(w.word).toLowerCase() === key);
  return (hitStart && hitStart.meaning) || '';
}

export function getWordForCursor(grade, cursorIdx) {
  const list = getCurriculumWords(grade);
  if (!list.length) return { word: STARTER_WORDS[0], index: 0, cursorIdx: 0, total: 1 };
  const idx = ((Math.floor(Number(cursorIdx) || 0) % list.length) + list.length) % list.length;
  return { word: list[idx], index: idx, cursorIdx: idx, total: list.length };
}

/* 5스텝: 영단어 보고 비슷한 한글 뜻 4지선다 */
export function buildStep5Choices(targetWord) {
  if (!mergedWordPool.length) buildMergedPool();
  const raw = buildStage3Choices(targetWord);
  if (Array.isArray(raw) && raw.length === 4) {
    return raw.map((c) => ({
      meaning: c.meaning,
      isCorrect: c.word.toLowerCase() === targetWord.word.toLowerCase()
    }));
  }
  const picked = [{ meaning: targetWord.meaning, isCorrect: true }];
  for (const w of shuffle(mergedWordPool)) {
    if (picked.length >= 4) break;
    if (w.word.toLowerCase() === targetWord.word.toLowerCase()) continue;
    if (picked.some((p) => isSynonym(p.meaning, w.meaning))) continue;
    picked.push({ meaning: w.meaning, isCorrect: false });
  }
  return shuffle(picked);
}

/* 6스텝: 문장 속 빈칸에 들어갈 스펠링·뜻이 비슷한 영단어 4지선다 */
export function buildStep6Choices(targetWord) {
  if (!mergedWordPool.length) buildMergedPool();
  const targetClean = cleanWordText(targetWord.word);
  const tLow = targetClean.toLowerCase();
  const picked = [targetWord];
  const used = new Set([tLow]);

  const tryAdd = (cand) => {
    if (picked.length >= 4) return;
    const cLow = cleanWordText(cand.word).toLowerCase();
    if (!cLow || used.has(cLow)) return;
    if (isSynonym(cand.meaning, targetWord.meaning)) return;
    used.add(cLow);
    picked.push(cand);
  };

  // 1순위: 같은 주제 또는 비슷한 스펠링(길이 차이 <= 1, 첫 글자/끝 글자 유사)
  const scored = mergedWordPool
    .filter((w) => cleanWordText(w.word).toLowerCase() !== tLow)
    .map((w) => {
      const wl = cleanWordText(w.word).toLowerCase();
      let score = 0;
      if (w.topic === targetWord.topic) score += 3;
      if (Math.abs(wl.length - tLow.length) <= 1) score += 2;
      if (wl[0] === tLow[0] || wl[wl.length - 1] === tLow[tLow.length - 1]) score += 2;
      return { w, score: score + Math.random() };
    })
    .sort((a, b) => b.score - a.score);

  scored.forEach((it) => tryAdd(it.w));
  return shuffle(picked).map((w) => ({
    word: cleanWordText(w.word),
    meaning: w.meaning,
    isCorrect: cleanWordText(w.word).toLowerCase() === tLow
  }));
}

export function pickWildPokemon(ownedCardsMap = {}) {
  const r = Math.random();
  let rarity = 'C';
  if (r < 0.06) rarity = 'EX';
  else if (r < 0.22) rarity = 'SR';
  else if (r < 0.50) rarity = 'R';
  else rarity = 'C';

  const pool = POKEDEX.filter((p) => p.rarity === rarity);
  const unowned = pool.filter((p) => !ownedCardsMap[String(p.id)]);
  const source = unowned.length > 0 && Math.random() < 0.78 ? unowned : pool;
  return source[Math.floor(Math.random() * source.length)] || POKEDEX[0];
}

export function getPokemonById(id) {
  return DEX_MAP.get(Number(id)) || POKEDEX[0];
}

export function getTypeMeta(typeKey) {
  return TYPES[typeKey] || TYPES.normal;
}

const { renderHoloCardHtml, bindHoloCardTilt, openDexModal } = createHoloDexUI({
  POKEDEX,
  DEX_MAP,
  getPokemonById,
  getTypeMeta,
  getElementColor,
  getEvoStageLabel,
  getMeaningForWord,
  pokeHomeArtUrl,
  pokeImgFallbackAttr
});

export { renderHoloCardHtml, bindHoloCardTilt, openDexModal };

WorldApp.pokemonDex = {
  POKEDEX,
  TYPES,
  POKEBALL_SVG,
  pokeArtUrl,
  pokeHomeArtUrl,
  pokeImgFallbackAttr,
  pokeCryUrl,
  ELEMENT_COLORS,
  getElementColor,
  getEvoStageLabel,
  isBossPokemon,
  getMeaningForWord,
  isTypeSuperEffective,
  buildExMaskData,
  setStickerImg,
  energyBadgeSvg,
  cleanWordText,
  splitMixedSegments,
  isSpeaking,
  onSpeakingChange,
  stopSpeech,
  speakEnglish,
  speakKorean,
  speakSequence,
  speakMixed,
  playPokeCrySafe,
  ensureWordBankReady,
  getCurriculumWords,
  getWordForCursor,
  buildStep5Choices,
  buildStep6Choices,
  pickWildPokemon,
  getPokemonById,
  getTypeMeta,
  renderHoloCardHtml,
  bindHoloCardTilt,
  openDexModal
};

window.dispatchEvent(new Event('pokemondex:ready'));
