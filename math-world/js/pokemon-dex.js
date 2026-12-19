/* =========================================================
   js/pokemon-dex.js · 포켓몬 영단어 커리큘럼 · TTS · 실물 3D 틸트 홀로그램 도감
   - ../poket_eng/data/pokedex.js (300종 포켓몬 · 11종 속성 · 아트워크 · 울음소리) 무수정 재활용
   - ../poket_eng/data/words.js (초등 영단어 · 유사 오답 · 스티커 로더) 무수정 재활용
   - ../poket_eng/core/battle.js (buildExMaskData 핵심 파닉스 빈칸) 무수정 재활용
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

const WorldApp = (window.WorldApp = window.WorldApp || {});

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
function isMuted() {
  const s = WorldApp.state && WorldApp.state.get ? WorldApp.state.get() : null;
  return !!(s && s.settings && s.settings.muted);
}

export function cleanWordText(t) {
  const sp = window.MathBank && window.MathBank.speech;
  if (sp && typeof sp.cleanWordText === 'function') return sp.cleanWordText(t);
  return String(t || '').replace(/\{\{/g, '').replace(/\}\}/g, '').replace(/\([^)]*\)/g, '').replace(/\s+/g, ' ').trim();
}

/* ===================== 전역 TTS 재생 중 버튼 잠금 관리 ===================== */
let _ttsBusy = false;
let _seqToken = 0;
const _ttsListeners = new Set();

function applyTtsLockDom(locked) {
  const root = document.getElementById('world-modal-root');
  if (root) root.classList.toggle('pk-tts-locked', !!locked);
}

function setTtsBusy(flag) {
  const next = !!flag;
  _ttsBusy = next;
  applyTtsLockDom(next);
  _ttsListeners.forEach((cb) => {
    try { cb(next); } catch (_) {}
  });
}

export function isSpeaking() {
  return _ttsBusy;
}

export function onSpeakingChange(cb) {
  if (typeof cb !== 'function') return () => {};
  _ttsListeners.add(cb);
  return () => _ttsListeners.delete(cb);
}

/* ===================== 통합 TTS 어댑터 (MathBank.speech 총괄 위임) ===================== */
function getSharedSpeech() {
  return (window.MathBank && window.MathBank.speech) ? window.MathBank.speech : null;
}

function parseSpeakArgs(arg2, arg3) {
  let onEnd = null;
  let lockUi = true;
  if (typeof arg2 === 'function') {
    onEnd = arg2;
    if (arg3 && typeof arg3 === 'object' && arg3.lockUi === false) lockUi = false;
  } else if (arg2 && typeof arg2 === 'object') {
    if (typeof arg2.onEnd === 'function') onEnd = arg2.onEnd;
    if (arg2.lockUi === false) lockUi = false;
  }
  return { onEnd, lockUi };
}

export function splitMixedSegments(rawText) {
  const sp = getSharedSpeech();
  if (sp && typeof sp.splitMixedSegments === 'function') {
    return sp.splitMixedSegments(rawText);
  }
  const s = String(rawText == null ? '' : rawText).trim();
  return s ? [{ text: s, lang: /[가-힣]/.test(s) ? 'ko' : 'en' }] : [];
}

export function stopSpeech() {
  _seqToken += 1;
  const sp = getSharedSpeech();
  if (sp && typeof sp.stop === 'function') {
    try { sp.stop(); } catch (_) {}
  }
  setTtsBusy(false);
}

function runDelegated(fnName, payload, arg2, arg3) {
  const { onEnd, lockUi } = parseSpeakArgs(arg2, arg3);
  const done = () => { if (typeof onEnd === 'function') onEnd(); };
  stopSpeech();
  const empty = Array.isArray(payload) ? !payload.length : !String(payload == null ? '' : payload).trim();
  if (empty || isMuted()) {
    if (onEnd) setTimeout(done, 140);
    return;
  }
  const sp = getSharedSpeech();
  if (!sp || typeof sp[fnName] !== 'function') {
    if (onEnd) setTimeout(done, 140);
    return;
  }
  const myTok = ++_seqToken;
  if (lockUi) setTtsBusy(true);
  sp[fnName](payload, {
    force: true,
    onEnd: () => {
      if (myTok === _seqToken && lockUi) setTtsBusy(false);
      done();
    }
  });
}

/* 원어민 영어 발음 재생 (MathBank.speech 총괄 엔진 위임 · 재생 중 버튼 자동 잠금) */
export function speakEnglish(text, arg2, arg3) {
  runDelegated('speakEnglish', text, arg2, arg3);
}

/* 한국어 음성 재생 (MathBank.speech 총괄 엔진 위임 · 재생 중 버튼 자동 잠금) */
export function speakKorean(text, arg2, arg3) {
  runDelegated('speakKorean', text, arg2, arg3);
}

/* 여러 음성을 순서대로 재생 (전체 시퀀스 동안 버튼 잠금 유지, lockUi: false 지원) */
export function speakSequence(items, arg2, arg3) {
  runDelegated('speakSequence', items, arg2, arg3);
}

/* 한·영·수학 혼합 텍스트 재생 (MathBank.speech 총괄 엔진 위임) */
export function speakMixed(text, arg2, arg3) {
  runDelegated('speakMixed', text, arg2, arg3);
}

export function playPokeCrySafe(id) {
  if (isMuted()) return;
  try {
    const a = new Audio(pokeCryUrl(id));
    a.volume = 0.34;
    a.play().catch(() => {});
  } catch (_) {}
}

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

/* ===================== 실물 TCG 퀄리티 3D 틸트 홀로그램 카드 (pokemon-cards-css 스타일) ===================== */
const RARITY_STYLES = {
  C:  { label: 'COMMON', short: 'C',  hp: 60,  power: 30,  stars: '●',   border: '#94A3B8', badge: '#64748B' },
  R:  { label: 'HOLO R', short: 'R',  hp: 90,  power: 50,  stars: '★',   border: '#38BDF8', badge: '#0284C7' },
  SR: { label: 'PRISM SR', short: 'SR', hp: 140, power: 90,  stars: '★★',  border: '#A855F7', badge: '#7C3AED' },
  EX: { label: 'FULL-ART EX', short: 'EX', hp: 220, power: 150, stars: '★★★', border: '#F59E0B', badge: '#D97706' }
};

const TYPE_CARD_THEMES = {
  electric: { bg1: '#FEF08A', bg2: '#F59E0B', bg3: '#B45309', ink: '#1E293B', frame: '#FACC15', artBg: 'radial-gradient(circle at 50% 42%, #FEF9C3 0%, #FACC15 55%, #B45309 100%)' },
  fire:     { bg1: '#FED7AA', bg2: '#F97316', bg3: '#9A3412', ink: '#1E293B', frame: '#FB923C', artBg: 'radial-gradient(circle at 50% 42%, #FFEDD5 0%, #F97316 55%, #7C2D12 100%)' },
  water:    { bg1: '#BAE6FD', bg2: '#0EA5E9', bg3: '#1E3A8A', ink: '#0F172A', frame: '#38BDF8', artBg: 'radial-gradient(circle at 50% 42%, #E0F2FE 0%, #0284C7 55%, #1E3A8A 100%)' },
  grass:    { bg1: '#BBF7D0', bg2: '#22C55E', bg3: '#14532D', ink: '#0F172A', frame: '#4ADE80', artBg: 'radial-gradient(circle at 50% 42%, #DCFCE7 0%, #16A34A 55%, #14532D 100%)' },
  psychic:  { bg1: '#E9D5FF', bg2: '#A855F7', bg3: '#4C1D95', ink: '#1E1B4B', frame: '#C084FC', artBg: 'radial-gradient(circle at 50% 42%, #F3E8FF 0%, #9333EA 55%, #3B0764 100%)' },
  ghost:    { bg1: '#DDD6FE', bg2: '#6D28D9', bg3: '#2E1065', ink: '#F8FAFC', frame: '#A78BFA', artBg: 'radial-gradient(circle at 50% 42%, #EDE9FE 0%, #6D28D9 55%, #1E1B4B 100%)' },
  dragon:   { bg1: '#C7D2FE', bg2: '#6366F1', bg3: '#1E1B4B', ink: '#F8FAFC', frame: '#818CF8', artBg: 'radial-gradient(circle at 50% 42%, #E0E7FF 0%, #4F46E5 50%, #1E1B4B 100%)' },
  dark:     { bg1: '#CBD5E1', bg2: '#334155', bg3: '#0F172A', ink: '#F8FAFC', frame: '#64748B', artBg: 'radial-gradient(circle at 50% 42%, #475569 0%, #1E293B 55%, #020617 100%)' },
  steel:    { bg1: '#E2E8F0', bg2: '#94A3B8', bg3: '#334155', ink: '#0F172A', frame: '#CBD5E1', artBg: 'radial-gradient(circle at 50% 42%, #F8FAFC 0%, #94A3B8 55%, #334155 100%)' },
  fairy:    { bg1: '#FBCFE8', bg2: '#EC4899', bg3: '#831843', ink: '#1E293B', frame: '#F472B6', artBg: 'radial-gradient(circle at 50% 42%, #FCE7F3 0%, #EC4899 55%, #831843 100%)' },
  fighting: { bg1: '#FECACA', bg2: '#DC2626', bg3: '#7F1D1D', ink: '#1E293B', frame: '#EF4444', artBg: 'radial-gradient(circle at 50% 42%, #FEE2E2 0%, #DC2626 55%, #7F1D1D 100%)' },
  normal:   { bg1: '#F1F5F9', bg2: '#CBD5E1', bg3: '#64748B', ink: '#0F172A', frame: '#E2E8F0', artBg: 'radial-gradient(circle at 50% 42%, #FFFFFF 0%, #CBD5E1 55%, #475569 100%)' }
};

export function renderHoloCardHtml(pokeId, cardRecord, opts = {}) {
  const p = getPokemonById(pokeId);
  const t = getTypeMeta(p.type);
  const ec = getElementColor(p.type);
  const rs = RARITY_STYLES[p.rarity] || RARITY_STYLES.C;
  const theme = TYPE_CARD_THEMES[p.type] || TYPE_CARD_THEMES.normal;
  const words = (cardRecord && Array.isArray(cardRecord.words) && cardRecord.words.length)
    ? cardRecord.words
    : [];
  const lastWord = opts.stampWord || (words.length ? words[words.length - 1] : '');
  const cleanStamp = lastWord && lastWord !== 'START' ? cleanWordText(lastWord) : '';
  const stampMeaning = cleanStamp ? (opts.stampMeaning || getMeaningForWord(cleanStamp)) : '';
  const evoStageLbl = getEvoStageLabel(p);
  const evoNext = p.evoTo ? getPokemonById(p.evoTo) : null;
  const compactCls = opts.compact ? ' is-compact' : '';
  const hpVal = rs.hp + ((p.id % 5) * 10);
  const dexNo = 'No.' + String(p.id).padStart(3, '0');

  return (
    '<div class="pk-holo-wrap' + compactCls + '">' +
      '<div class="pk-holo-card pk-rarity-' + p.rarity + ' pk-type-' + p.type + '" data-tilt-card="1"' +
        ' style="--card-bg1:' + theme.bg1 + ';--card-bg2:' + theme.bg2 + ';--card-bg3:' + theme.bg3 + ';--card-ink:' + theme.ink + ';--card-frame:' + theme.frame + ';--art-bg:' + theme.artBg + ';--el-color:' + ec.hex + ';--pointer-x:50%;--pointer-y:50%;--rotate-x:0deg;--rotate-y:0deg;--mx:50%;--my:50%;--posx:50%;--posy:50%;--hyp:0;--o:0.45;">' +
        '<div class="pk-card-inner">' +
          '<div class="pk-tcg-head">' +
            '<span class="pk-tcg-stage">' + evoStageLbl + '</span>' +
            '<span class="pk-card-name" data-speak-ko="' + p.ko + '">' + p.ko + '</span>' +
            '<span class="pk-tcg-hp"><small>HP</small>' + hpVal + '</span>' +
            '<span class="pk-tcg-orb" style="background:' + ec.hex + ';" title="' + t.ko + '">' + t.icon + '</span>' +
          '</div>' +
          '<div class="pk-card-art-frame">' +
            '<button type="button" class="pk-card-art-box" data-cry-id="' + p.id + '" title="터치하면 포켓몬 울음소리가 나와요!">' +
              '<img class="pk-card-art" src="' + pokeHomeArtUrl(p.id) + '" alt="' + p.ko + '" ' + pokeImgFallbackAttr(p.id) + ' />' +
            '</button>' +
            '<div class="pk-tcg-caption">' + dexNo + ' · ' + t.ko + ' 타입 · ' + rs.label + '</div>' +
          '</div>' +
          '<div class="pk-tcg-skill">' +
            (cleanStamp
              ? '<button type="button" class="pk-word-stamp" data-speak-pair-en="' + cleanStamp + '" data-speak-pair-ko="' + stampMeaning + '">' +
                  '<span class="pk-skill-orb" style="background:' + ec.hex + ';">' + t.icon + '</span>' +
                  '<span class="pk-skill-word-col">' +
                    '<span class="pk-skill-word">' + cleanStamp + '</span>' +
                    (stampMeaning ? '<span class="pk-skill-mean">' + stampMeaning + '</span>' : '') +
                  '</span>' +
                  '<span class="pk-skill-dmg">' + rs.power + '</span>' +
                '</button>'
              : '<div class="pk-word-stamp is-starter">' +
                  '<span class="pk-skill-orb" style="background:' + ec.hex + ';">⭐</span>' +
                  '<span class="pk-skill-word-col">' +
                    '<span class="pk-skill-word">기본 파트너</span>' +
                    '<span class="pk-skill-mean">함께 모험하는 첫 친구</span>' +
                  '</span>' +
                  '<span class="pk-skill-dmg">' + rs.power + '</span>' +
                '</div>') +
          '</div>' +
          '<div class="pk-tcg-foot">' +
            '<span class="pk-card-evo">' + dexNo + ' · ' + (evoNext ? ('진화 → ' + evoNext.ko) : '✨ 최종진화') + '</span>' +
            '<span class="pk-tcg-stars">' + rs.stars + ' ' + rs.short + '</span>' +
          '</div>' +
        '</div>' +
        '<div class="pk-card-prism"></div>' +
        '<div class="pk-card-shine"></div>' +
        '<div class="pk-card-sparkle"></div>' +
        '<div class="pk-card-glare"></div>' +
      '</div>' +
    '</div>'
  );
}

/* 손가락 드래그 / 마우스 3D 기울기(Tilt) + pokemon-cards-css 다층 홀로그램(Foil + Prism + Sparkle + Glare) 바인딩 */
export function bindHoloCardTilt(containerEl) {
  if (!containerEl) return;
  containerEl.querySelectorAll('[data-tilt-card="1"]').forEach((card) => {
    let activePid = null;

    const applyTilt = (clientX, clientY) => {
      const rect = card.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const px = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
      const py = Math.max(0, Math.min(1, (clientY - rect.top) / rect.height));
      const rotY = (px - 0.5) * 34;
      const rotX = (0.5 - py) * 28;
      const hyp = Math.min(1, Math.hypot(px - 0.5, py - 0.5) * 1.65);

      const pxPct = `${(px * 100).toFixed(1)}%`;
      const pyPct = `${(py * 100).toFixed(1)}%`;
      const bgX = `${(50 + (px - 0.5) * 72).toFixed(1)}%`;
      const bgY = `${(50 + (py - 0.5) * 72).toFixed(1)}%`;

      card.classList.add('is-tilting');
      card.style.setProperty('--pointer-x', pxPct);
      card.style.setProperty('--pointer-y', pyPct);
      card.style.setProperty('--rotate-x', `${rotX.toFixed(1)}deg`);
      card.style.setProperty('--rotate-y', `${rotY.toFixed(1)}deg`);
      card.style.setProperty('--mx', pxPct);
      card.style.setProperty('--my', pyPct);
      card.style.setProperty('--posx', bgX);
      card.style.setProperty('--posy', bgY);
      card.style.setProperty('--hyp', hyp.toFixed(2));
      card.style.setProperty('--o', '0.96');
      card.style.transform = `perspective(800px) rotateX(${rotX.toFixed(1)}deg) rotateY(${rotY.toFixed(1)}deg) scale3d(1.045, 1.045, 1.045)`;
    };

    const resetTilt = () => {
      activePid = null;
      card.classList.remove('is-tilting');
      card.style.setProperty('--pointer-x', '50%');
      card.style.setProperty('--pointer-y', '50%');
      card.style.setProperty('--rotate-x', '0deg');
      card.style.setProperty('--rotate-y', '0deg');
      card.style.setProperty('--mx', '50%');
      card.style.setProperty('--my', '50%');
      card.style.setProperty('--posx', '50%');
      card.style.setProperty('--posy', '50%');
      card.style.setProperty('--hyp', '0');
      card.style.setProperty('--o', '0.45');
      card.style.transform = 'perspective(800px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)';
    };

    card.addEventListener('pointerdown', (e) => {
      if (e.target.closest('button[data-speak-pair-en], button[data-speak-en], button[data-speak-ko]')) return;
      activePid = e.pointerId;
      if (card.setPointerCapture) {
        try { card.setPointerCapture(e.pointerId); } catch (_) {}
      }
      applyTilt(e.clientX, e.clientY);
    });
    card.addEventListener('pointermove', (e) => {
      if (activePid !== null && e.pointerId === activePid) {
        applyTilt(e.clientX, e.clientY);
      } else if (e.pointerType === 'mouse') {
        applyTilt(e.clientX, e.clientY);
      }
    });
    card.addEventListener('pointerup', resetTilt);
    card.addEventListener('pointercancel', resetTilt);
    card.addEventListener('pointerleave', resetTilt);
  });

  // 일러스트 터치 → 실제 포켓몬 울음소리 재생
  containerEl.querySelectorAll('[data-cry-id]').forEach((el) => {
    el.addEventListener('click', (e) => {
      e.stopPropagation();
      const cid = Number(el.getAttribute('data-cry-id'));
      if (cid) {
        playPokeCrySafe(cid);
        el.classList.remove('is-cry-pop');
        void el.offsetWidth;
        el.classList.add('is-cry-pop');
      }
    });
  });

  // 정복한 영단어 & 한글 뜻 스탬프 배지 터치 → 영어 발음 후 한글 뜻 재생
  containerEl.querySelectorAll('[data-speak-pair-en]').forEach((el) => {
    el.addEventListener('click', (e) => {
      e.stopPropagation();
      if (isSpeaking()) return;
      const en = el.getAttribute('data-speak-pair-en');
      const ko = el.getAttribute('data-speak-pair-ko');
      const seq = [{ text: en, lang: 'en', pauseMs: 220 }];
      if (ko) seq.push({ text: ko, lang: 'ko', pauseMs: 0 });
      speakSequence(seq);
    });
  });

  // 전역 터치 발음 바인딩
  containerEl.querySelectorAll('[data-speak-en]').forEach((el) => {
    el.addEventListener('click', (e) => {
      e.stopPropagation();
      if (isSpeaking()) return;
      speakEnglish(el.getAttribute('data-speak-en'));
    });
  });
  containerEl.querySelectorAll('[data-speak-ko]').forEach((el) => {
    el.addEventListener('click', (e) => {
      e.stopPropagation();
      if (isSpeaking()) return;
      speakKorean(el.getAttribute('data-speak-ko'));
    });
  });
}

/* ===================== 포켓몬 카드 도감 모달 ===================== */
export function openDexModal(opts = {}) {
  const onPartnerChanged = opts.onPartnerChanged || (() => {});
  const onClosed = opts.onClosed || (() => {});
  let root = document.getElementById('world-modal-root');
  if (!root) {
    root = document.createElement('div');
    root.id = 'world-modal-root';
    document.body.appendChild(root);
  }

  let tab = 'owned'; // 'owned' | 'all'
  let inspectId = null;

  function render() {
    const pk = WorldApp.state.getPokemonState();
    const cardsMap = pk.cards || {};
    const ownedIds = Object.keys(cardsMap).map(Number).filter((id) => DEX_MAP.has(id));
    const partnerId = pk.partnerId || 25;

    if (inspectId !== null) {
      const p = getPokemonById(inspectId);
      const rec = cardsMap[String(inspectId)] || null;
      const isPartner = partnerId === inspectId;
      const words = (rec && Array.isArray(rec.words)) ? rec.words.filter((w) => w !== 'START') : [];

      root.innerHTML =
        '<div class="w-backdrop">' +
          '<div class="w-modal pk-dex-modal" role="dialog" aria-modal="true" aria-label="포켓몬 카드 상세">' +
            '<div class="w-modal-head pk-modal-head">' +
              '<button type="button" class="pk-back-btn" id="pk-det-back">← 도감</button>' +
              '<h2 class="w-modal-title">' + p.ko + ' 카드</h2>' +
              '<button type="button" class="w-close-btn" id="pk-dex-close">✕</button>' +
            '</div>' +
            '<div class="w-modal-body pk-det-body">' +
              '<div class="pk-tilt-hint">👆 카드를 드래그하면 3D 홀로그램이 반짝여요 · 일러스트 터치→울음소리!</div>' +
              renderHoloCardHtml(inspectId, rec) +
              (words.length > 0
                ? '<div class="pk-word-chips">' +
                    words.map((w) => {
                      const cw = cleanWordText(w);
                      const cm = getMeaningForWord(cw);
                      return '<button type="button" class="pk-word-chip" data-speak-pair-en="' + cw + '" data-speak-pair-ko="' + cm + '">' + cw + (cm ? (' · ' + cm) : '') + '</button>';
                    }).join('') +
                  '</div>'
                : '') +
              '<div class="pk-det-actions">' +
                '<button type="button" class="w-primary-btn is-blue" id="pk-det-cry">울음소리</button>' +
                (rec
                  ? '<button type="button" class="w-primary-btn ' + (isPartner ? 'is-slate' : 'is-green') + '" id="pk-det-partner"' + (isPartner ? ' disabled' : '') + '>' +
                      (isPartner ? '⭐ 현재 파트너' : '⭐ 파트너로 지정하기') +
                    '</button>'
                  : '<button type="button" class="w-primary-btn is-slate" disabled>🔒 아직 미보유</button>') +
              '</div>' +
            '</div>' +
          '</div>' +
        '</div>';

      bindHoloCardTilt(root);
      document.getElementById('pk-det-back').addEventListener('click', () => {
        stopSpeech();
        inspectId = null;
        render();
      });
      document.getElementById('pk-dex-close').addEventListener('click', () => {
        stopSpeech();
        root.innerHTML = '';
        onClosed();
      });
      document.getElementById('pk-det-cry').addEventListener('click', () => {
        if (isSpeaking()) return;
        playPokeCrySafe(inspectId);
        speakKorean(p.ko);
      });
      const partnerBtn = document.getElementById('pk-det-partner');
      if (partnerBtn && rec && !isPartner) {
        partnerBtn.addEventListener('click', () => {
          WorldApp.state.setPokemonPartner(inspectId);
          playPokeCrySafe(inspectId);
          onPartnerChanged({ id: inspectId, name: p.ko, ko: p.ko });
          render();
        });
      }
      return;
    }

    const list = tab === 'owned'
      ? POKEDEX.filter((p) => !!cardsMap[String(p.id)])
      : POKEDEX;

    const partnerP = getPokemonById(partnerId);

    root.innerHTML =
      '<div class="w-backdrop">' +
        '<div class="w-modal pk-dex-modal" role="dialog" aria-modal="true" aria-label="포켓몬 카드 도감">' +
          '<div class="w-modal-head pk-modal-head">' +
            '<h2 class="w-modal-title">📖 포켓몬 도감 (' + ownedIds.length + '/' + POKEDEX.length + ')</h2>' +
            '<button type="button" class="w-close-btn" id="pk-dex-close">✕</button>' +
          '</div>' +
          '<div class="w-modal-body">' +
            '<div class="pk-partner-banner">' +
              '<img class="pk-partner-mini" src="' + pokeHomeArtUrl(partnerP.id) + '" alt="' + partnerP.ko + '" ' + pokeImgFallbackAttr(partnerP.id) + ' />' +
              '<div class="pk-partner-info"><b>⭐ 현재 파트너: ' + partnerP.ko + '</b><small>보유 카드를 눌러 실물 3D 홀로그램 감상 & 파트너 교체!</small></div>' +
            '</div>' +
            '<div class="pk-dex-tabs">' +
              '<button type="button" class="pk-dex-tab' + (tab === 'owned' ? ' is-active' : '') + '" data-dtab="owned">보유 카드 (' + ownedIds.length + ')</button>' +
              '<button type="button" class="pk-dex-tab' + (tab === 'all' ? ' is-active' : '') + '" data-dtab="all">전체 도감 (' + POKEDEX.length + ')</button>' +
            '</div>' +
            '<div class="pk-dex-grid">' +
              list.map((p) => {
                const rec = cardsMap[String(p.id)];
                const owned = !!rec;
                const isPart = partnerId === p.id;
                const rs = RARITY_STYLES[p.rarity] || RARITY_STYLES.C;
                return (
                  '<button type="button" class="pk-dex-tile' + (owned ? ' is-owned' : ' is-locked') + (isPart ? ' is-partner' : '') + '" data-pid="' + p.id + '" style="' + (owned ? ('border-color:' + rs.border + ';') : '') + '">' +
                    '<span class="pk-tile-rar" style="background:' + (owned ? rs.badge : '#94A3B8') + ';color:#FFFFFF;">' + p.rarity + '</span>' +
                    (isPart ? '<span class="pk-tile-star">⭐</span>' : '') +
                    '<img class="pk-tile-img" loading="lazy" src="' + pokeHomeArtUrl(p.id) + '" alt="' + p.ko + '" ' + pokeImgFallbackAttr(p.id) + ' />' +
                    '<span class="pk-tile-name">' + (owned ? p.ko : '???') + '</span>' +
                  '</button>'
                );
              }).join('') +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>';

    document.getElementById('pk-dex-close').addEventListener('click', () => {
      stopSpeech();
      root.innerHTML = '';
      onClosed();
    });
    root.querySelectorAll('[data-dtab]').forEach((b) => {
      b.addEventListener('click', () => {
        tab = b.getAttribute('data-dtab');
        render();
      });
    });
    root.querySelectorAll('[data-pid]').forEach((b) => {
      b.addEventListener('click', () => {
        const pid = Number(b.getAttribute('data-pid'));
        if (!cardsMap[String(pid)]) return;
        inspectId = pid;
        playPokeCrySafe(pid);
        render();
      });
    });
  }

  render();
}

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
