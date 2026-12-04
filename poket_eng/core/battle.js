// =====================================================================
// BATTLE ENGINE (STAGE 1 Energy Charge, STAGE 2~4 Spaced Repetition, EX Finish, Pause/Resume)
// =====================================================================
import { POKEDEX, DEX_MAP, TYPES, setPokeImg, isTypeSuperEffective, pickEnemyForStage } from '../data/pokedex.js';
import { allWords, setStickerImg, buildStage2Choices, buildStage3Choices, shuffle } from '../data/words.js';
import { gameState, getProfile, saveResumeSnapshot, loadResumeBattle, clearResumeBattle } from './storage.js';
import { playSfx, playPokeCry, speakText, stopSpeech } from './audio.js';

const $ = id => document.getElementById(id);

let uiHooks = {
  getCurrentScreen: () => 'lobby',
  showScreen: () => {},
  showToast: () => {},
  onExitToLobby: () => {},
  onVictory: () => {}
};
let eventsBound = false;

// =====================================================================
// STAGE 1: ENERGY CHARGE (4-Step Sequence + Soundwave Canvas)
// =====================================================================
let s1Words = [];
let s1Meta = { sourceType: 'day', dayCode: '' };
let s1Idx = 0;
let s1Step = 0; // 0: pure listen, 1: 2x listen + visual, 2: unlocked waiting tap, 3: meaning revealed
let s1WaveAnimId = null;
let s1WaveActive = false;

function drawS1Wave() {
  const canvas = $('s1WaveCanvas');
  if (!canvas || uiHooks.getCurrentScreen() !== 'stage1') { s1WaveAnimId = null; return; }
  const ctx = canvas.getContext('2d');
  const W = canvas.width, H = canvas.height;
  ctx.clearRect(0, 0, W, H);
  const t = performance.now() * 0.006;
  const amp = s1WaveActive ? 34 : 7;

  [
    { color: 'rgba(29, 116, 232, 0.85)', freq: 0.032, phase: 0, mult: 1 },
    { color: 'rgba(32, 191, 107, 0.65)', freq: 0.025, phase: 1.5, mult: 0.72 },
    { color: 'rgba(245, 180, 0, 0.55)',  freq: 0.042, phase: 3.1, mult: 0.5 }
  ].forEach(w => {
    ctx.beginPath();
    ctx.strokeStyle = w.color;
    ctx.lineWidth = 4;
    for (let x = 0; x <= W; x += 4) {
      const env = Math.sin((x / W) * Math.PI);
      const y = H / 2 + Math.sin(x * w.freq + t + w.phase) * amp * w.mult * env;
      if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
  });
  s1WaveAnimId = requestAnimationFrame(drawS1Wave);
}

export function startStage1(words, meta = {}) {
  s1Words = words.slice();
  s1Meta = {
    sourceType: meta.sourceType || 'day',
    dayCode: meta.dayCode || ''
  };
  s1Idx = 0;
  uiHooks.showScreen('stage1');
  if (s1WaveAnimId) cancelAnimationFrame(s1WaveAnimId);
  s1WaveAnimId = requestAnimationFrame(drawS1Wave);
  runStage1Word();
}

function runStage1Word() {
  const w = s1Words[s1Idx];
  s1Step = 0;
  $('s1Counter').textContent = `${s1Idx + 1} / ${s1Words.length}`;
  $('s1EnergyFill').style.width = `${Math.round((s1Idx / s1Words.length) * 100)}%`;
  $('s1Card').classList.remove('pulse-ready');
  $('s1WaveCanvas').style.display = 'block';
  $('s1VisualBox').style.display = 'none';
  $('s1Meaning').style.display = 'none';
  $('s1NextBtn').disabled = true;
  $('s1NextBtn').textContent = s1Idx === s1Words.length - 1 ? '⚡ 배틀 출격! ▶' : '다음 단어 ▶';
  $('s1GuideTxt').textContent = '🎧 ① 눈을 감고 원어민 발음에 집중해요...';

  setStickerImg($('s1StickerImg'), w);
  $('s1WordEn').textContent = w.word;
  $('s1Phonics').textContent = w.phonics || w.topic || '핵심 영단어';
  $('s1Meaning').textContent = w.meaning;

  const token = s1Idx;
  s1WaveActive = true;
  speakText(w.word, 'en', () => {
    if (uiHooks.getCurrentScreen() !== 'stage1' || s1Idx !== token) return;
    // Step 2: Morph into visual + 2x playback
    s1Step = 1;
    $('s1WaveCanvas').style.display = 'none';
    $('s1VisualBox').style.display = 'flex';
    $('s1GuideTxt').textContent = '👀 ② 그림과 글자를 보며 2번 연속 들어요!';
    setTimeout(() => {
      if (uiHooks.getCurrentScreen() !== 'stage1' || s1Idx !== token) return;
      speakText(w.word, 'en', () => {
        if (uiHooks.getCurrentScreen() !== 'stage1' || s1Idx !== token) return;
        setTimeout(() => {
          if (uiHooks.getCurrentScreen() !== 'stage1' || s1Idx !== token) return;
          speakText(w.word, 'en', () => {
            if (uiHooks.getCurrentScreen() !== 'stage1' || s1Idx !== token) return;
            // Step 3: Unlock touch with pulse
            s1Step = 2;
            s1WaveActive = false;
            $('s1Card').classList.add('pulse-ready');
            $('s1GuideTxt').textContent = '👆 ③ 반짝이는 그림 카드를 터치해 뜻을 확인해요!';
          });
        }, 320);
      });
    }, 280);
  });
}

// =====================================================================
// BATTLE ENGINE (STAGE 2, 3, 4, EX + SPACED REPETITION HP)
// =====================================================================
let B = null; // Active battle state

export function startBattleFromStage2(words, meta = {}) {
  const sourceType = meta.sourceType || 'day';
  B = {
    childKey: gameState.activeChild,
    sourceType,
    dayCode: sourceType === 'day' ? (meta.dayCode || 'DAY 001') : '',
    words: words.slice(),
    stage: 2, // 2, 3, 4, 5 (EX)
    enemy: pickEnemyForStage(2),
    enemyHp: words.length * 100,
    enemyMaxHp: words.length * 100,
    queue: words.map(w => ({ wordObj: w, isShieldBreak: false })),
    healedWords: {}, // { [wordLower]: true } per stage (Safety Cap: max 1 heal per word)
    clearedWords: [], // words answered correctly in current stage (for shield-break filler)
    exShieldUsed: false, // EX partner passive (once across STAGE 2 & 3)
    srHintShieldUsed: false, // SR partner passive (once in STAGE 4)
    wordMissStats: {}, // { [wordLower]: missCount } for EX target priority
    aimedIdx: -1,
    currentChoices: [],
    stage3UsedHint: false,
    // Stage 4 / EX spelling state
    spellSlots: [], // [{ ch, fixed, filled, blockId }]
    spellBlocks: [], // [{ id, ch, used }]
    spellWrongs: 0,
    spellUsedHint: false,
    exTargetWord: null,
    superEffectiveWins: 0,
    exBonusEarned: false,
    locked: false
  };
  uiHooks.showScreen('battle');
  playPokeCry(B.enemy.id);
  renderBattleTurn();
  saveResumeBattle();
}

export function saveResumeBattle() {
  if (!B || uiHooks.getCurrentScreen() !== 'battle') return;
  saveResumeSnapshot({
    childKey: B.childKey,
    sourceType: B.sourceType,
    dayCode: B.dayCode,
    stage: B.stage,
    enemyId: B.enemy.id,
    enemyKo: B.enemy.ko,
    enemyHp: B.enemyHp,
    enemyMaxHp: B.enemyMaxHp,
    wordKeys: B.words.map(w => w.word),
    queueKeys: B.queue.map(q => ({ w: q.wordObj.word, sb: q.isShieldBreak })),
    healedWords: B.healedWords,
    exShieldUsed: B.exShieldUsed,
    srHintShieldUsed: B.srHintShieldUsed,
    wordMissStats: B.wordMissStats,
    superEffectiveWins: B.superEffectiveWins
  });
}

export function restoreResumeBattle() {
  const snap = loadResumeBattle();
  if (!snap) return;
  const byLow = new Map(allWords.map(w => [w.word.toLowerCase(), w]));
  const words = (snap.wordKeys || []).map(k => byLow.get(k.toLowerCase())).filter(Boolean);
  const queue = (snap.queueKeys || []).map(q => ({ wordObj: byLow.get(q.w.toLowerCase()), isShieldBreak: !!q.sb })).filter(q => q.wordObj);
  if (!words.length) { clearResumeBattle(); uiHooks.onExitToLobby(); return; }
  B = {
    childKey: snap.childKey,
    sourceType: snap.sourceType || 'day',
    dayCode: snap.dayCode || '',
    words,
    stage: snap.stage || 2,
    enemy: DEX_MAP.get(snap.enemyId) || pickEnemyForStage(snap.stage || 2),
    enemyHp: snap.enemyHp || words.length * 100,
    enemyMaxHp: snap.enemyMaxHp || words.length * 100,
    queue: queue.length ? queue : words.map(w => ({ wordObj: w, isShieldBreak: false })),
    healedWords: snap.healedWords || {},
    clearedWords: [],
    exShieldUsed: !!snap.exShieldUsed,
    srHintShieldUsed: !!snap.srHintShieldUsed,
    wordMissStats: snap.wordMissStats || {},
    aimedIdx: -1,
    currentChoices: [],
    stage3UsedHint: false,
    spellSlots: [],
    spellBlocks: [],
    spellWrongs: 0,
    spellUsedHint: false,
    exTargetWord: null,
    superEffectiveWins: snap.superEffectiveWins || 0,
    exBonusEarned: false,
    locked: false
  };
  uiHooks.showScreen('battle');
  if (B.stage === 5) {
    startExFinish();
  } else {
    renderBattleTurn();
  }
}

function advanceBattleStage() {
  const prof = getProfile();
  const partner = DEX_MAP.get(prof.partnerId) || POKEDEX[0];
  if (isTypeSuperEffective(partner.type, B.enemy.type)) {
    B.superEffectiveWins += 1;
    uiHooks.showToast('🔥 효과가 굉장했다! 상성 보너스 +15P 예약!', 'ok');
  }

  if (B.stage === 2) {
    B.stage = 3;
    B.enemy = pickEnemyForStage(3);
    B.enemyHp = B.words.length * 100;
    B.enemyMaxHp = B.words.length * 100;
    B.queue = shuffle(B.words).map(w => ({ wordObj: w, isShieldBreak: false }));
    B.healedWords = {};
    B.clearedWords = [];
    playPokeCry(B.enemy.id);
    uiHooks.showToast('⚔️ STAGE 3 · 야생 배틀 2 돌입!', 'ok');
    renderBattleTurn();
  } else if (B.stage === 3) {
    if (prof.settings.stage3BossOnly) {
      startExFinish();
      return;
    }
    B.stage = 4;
    B.enemy = pickEnemyForStage(4);
    B.enemyHp = B.words.length * 100;
    B.enemyMaxHp = B.words.length * 100;
    B.queue = shuffle(B.words).map(w => ({ wordObj: w, isShieldBreak: false }));
    B.healedWords = {};
    B.clearedWords = [];
    playPokeCry(B.enemy.id);
    uiHooks.showToast(`👑 보스 ${B.enemy.ko} 출현! STAGE 4 철자 결전!`, 'warn');
    renderBattleTurn();
  } else if (B.stage === 4) {
    startExFinish();
  } else {
    uiHooks.onVictory(B);
  }
  saveResumeBattle();
}

// =====================================================================
// EX CONTEXT FINISH & PHONICS MASKING (PRD §2.5)
// =====================================================================
export function pickExTargetWord() {
  // Priority 1: Sight word from today's words
  const sw = B.words.find(w => (w.topic || '').includes('사이트워드'));
  if (sw) return sw;
  // Priority 2: Most missed word in this battle
  let best = B.words[0], bestMiss = -1;
  B.words.forEach(w => {
    const m = B.wordMissStats[w.word.toLowerCase()] || 0;
    if (m > bestMiss) { bestMiss = m; best = w; }
  });
  return best;
}

export function buildExMaskData(wordObj) {
  // Extract actual word inside {{...}} from sentEn
  const m = (wordObj.sentEn || '').match(/\{\{(.*?)\}\}/);
  const actual = (m ? m[1] : wordObj.word.replace(/\([^)]*\)/g, '')).trim();
  const low = actual.toLowerCase();
  const ph = (wordObj.phonics || '').toLowerCase();

  const maskIdx = new Set();
  let distractorPool = 'aeiou';

  if (low.length <= 3) {
    // 3 letters or less: mask entire word
    for (let i = 0; i < low.length; i++) if (/[a-z]/.test(low[i])) maskIdx.add(i);
    distractorPool = 'aeioustnr';
  } else {
    // 4+ letters: phonics pattern masking
    let matched = false;
    // Magic e (a_e, i_e, o_e, u_e)
    if (ph.includes('매직') && low.endsWith('e') && low.length >= 4) {
      const vIdx = low.length - 3;
      if (/[aeiou]/.test(low[vIdx])) {
        maskIdx.add(vIdx);
        maskIdx.add(low.length - 1);
        distractorPool = 'aeiou';
        matched = true;
      }
    }
    // Digraphs / Vowel teams / R-controlled
    const patterns = ['ear','air','igh','sh','ch','th','ck','ng','nk','ai','ay','ee','ea','oa','oo','ow','ou','oi','oy','ar','er','ir','or','ur'];
    if (!matched) {
      for (const pat of patterns) {
        if (ph.includes(pat) && low.includes(pat)) {
          const idx = low.indexOf(pat);
          for (let k = 0; k < pat.length; k++) maskIdx.add(idx + k);
          distractorPool = /^(sh|ch|th|ck|ng|nk)$/.test(pat) ? 'scthkpmn' : 'aeiouy';
          matched = true;
          break;
        }
      }
    }
    // Fallback: first core vowel
    if (!matched) {
      const vPos = low.search(/[aeiou]/);
      if (vPos >= 0) maskIdx.add(vPos);
      else maskIdx.add(0);
      distractorPool = 'aeiou';
    }
  }

  const slots = [...low].map((ch, idx) => ({
    ch,
    fixed: !maskIdx.has(idx),
    filled: !maskIdx.has(idx),
    userCh: !maskIdx.has(idx) ? ch : '',
    blockId: null
  }));

  const needed = slots.filter(s => !s.fixed).map(s => s.ch);
  const extras = [];
  for (const c of shuffle([...distractorPool])) {
    if (extras.length >= 3) break;
    if (!needed.includes(c) && !extras.includes(c)) extras.push(c);
  }
  const blocks = shuffle([...needed, ...extras]).map((ch, i) => ({ id: i, ch, used: false }));
  return { actual, slots, blocks };
}

function startExFinish() {
  B.stage = 5;
  B.enemyHp = 0;
  B.exTargetWord = pickExTargetWord();
  const mask = buildExMaskData(B.exTargetWord);
  B.spellSlots = mask.slots;
  B.spellBlocks = mask.blocks;
  B.spellWrongs = 0;
  B.spellUsedHint = false;
  uiHooks.showToast('⚡ 보스가 그로기 상태! EX 문맥 피니시로 포획하세요!', 'warn');
  renderBattleTurn();
  if (getProfile().settings.koHelper) {
    speakText(B.exTargetWord.sentKo, 'ko');
  }
}

// =====================================================================
// RENDER BATTLE SCREEN & INTERACTIONS
// =====================================================================
function renderArenaHud() {
  const prof = getProfile();
  const partner = DEX_MAP.get(prof.partnerId) || POKEDEX[0];
  const et = TYPES[B.enemy.type] || TYPES.normal;

  const badge = $('battleStageBadge');
  const field = $('arenaField');
  field.className = 'arena-field' + (B.stage === 4 ? ' boss-bg' : B.stage === 5 ? ' ex-bg' : '');

  if (B.stage === 2) { badge.textContent = 'STAGE 2 · 야생 배틀 1 (듣기)'; badge.className = 'stage-badge'; }
  else if (B.stage === 3) { badge.textContent = prof.settings.stage3BossOnly ? 'STAGE 3 · 보스 결전 (읽기)' : 'STAGE 3 · 야생 배틀 2 (읽기)'; badge.className = 'stage-badge' + (prof.settings.stage3BossOnly ? ' boss' : ''); }
  else if (B.stage === 4) { badge.textContent = 'STAGE 4 · 보스 결전 (철자)'; badge.className = 'stage-badge boss'; }
  else { badge.textContent = '⚡ EX 문맥 피니시!'; badge.className = 'stage-badge ex'; }

  const curItem = B.queue[0];
  $('battleMetaPill').textContent = B.stage === 5
    ? '그로기 포획 찬스!'
    : (curItem?.isShieldBreak ? '🛡️ 방어막 깨기!' : `남은 ${B.queue.length}문제`);

  $('enemyName').textContent = (B.stage >= 4 ? '보스 ' : '야생 ') + B.enemy.ko;
  $('enemyTypeBadge').textContent = `${et.icon} ${et.ko}`;
  $('enemyTypeBadge').style.background = et.color;
  $('enemyHpTxt').textContent = B.stage === 5 ? '그로기 (0 HP)' : `${B.enemyHp} / ${B.enemyMaxHp} HP`;

  // Segmented HP Bar
  const segWrap = $('enemyHpSegments');
  segWrap.innerHTML = '';
  const totalSegs = Math.max(1, Math.ceil(B.enemyMaxHp / 100));
  const aliveSegs = Math.ceil(B.enemyHp / 100);
  for (let i = 0; i < totalSegs; i++) {
    const seg = document.createElement('div');
    let cls = 'hp-seg';
    if (i < aliveSegs) {
      cls += ' alive';
      if (aliveSegs === 1) cls += ' low';
      if (i >= B.words.length) cls += ' healed';
    }
    seg.className = cls;
    segWrap.appendChild(seg);
  }

  setPokeImg($('enemyImg'), B.enemy.id);
  setPokeImg($('battlePartnerImg'), partner.id);
  $('enemySpriteBox').classList.toggle('groggy', B.stage === 5);
  $('enemySpriteBox').classList.toggle('locked', B.aimedIdx >= 0);
}

function updateAttackButton() {
  const btn = $('attackBtn');
  if (B.stage === 2 || B.stage === 3) {
    const ready = B.aimedIdx >= 0 && !B.locked;
    btn.disabled = !ready;
    btn.className = 'attack-btn' + (ready ? ' ready' : '');
    btn.textContent = ready ? '⚡ 공격! (터치해서 발사)' : '👆 아래 카드를 먼저 골라 조준하세요';
    $('enemySpriteBox').classList.toggle('locked', ready);
  } else {
    const allFilled = B.spellSlots.length > 0 && B.spellSlots.every(s => s.filled);
    const ready = allFilled && !B.locked;
    btn.disabled = !ready;
    btn.className = 'attack-btn' + (ready ? (B.stage === 5 ? ' ready ex-mode' : ' ready') : '');
    btn.textContent = ready
      ? (B.stage === 5 ? '⚡ EX 필살기 발사!' : '⚡ 공격! (철자 판정)')
      : '🧱 빈칸을 모두 채우면 공격 버튼이 켜져요';
    $('enemySpriteBox').classList.toggle('locked', ready);
  }
}

function renderBattleTurn() {
  B.locked = false;
  B.aimedIdx = -1;
  B.stage3UsedHint = false;
  $('feedbackSheet').classList.remove('show');
  $('wordFlashBanner').classList.remove('show');
  renderArenaHud();

  const prof = getProfile();
  const curItem = B.queue[0];

  if (B.stage === 2 || B.stage === 3) {
    $('choicesGrid').style.display = 'grid';
    $('spellArea').style.display = 'none';
    $('battleHintBtn').style.display = 'none';

    const w = curItem.wordObj;
    if (B.stage === 2) {
      $('promptLabel').textContent = curItem.isShieldBreak ? '🛡️ 적의 방어막을 깨세요! (소리를 듣고 찾기)' : '🎧 소리를 듣고 알맞은 그림을 고르세요!';
      $('promptWord').textContent = '🔊 ???';
      $('promptSub').textContent = '발음을 다시 들으려면 오른쪽 버튼을 누르세요';
      $('battleSpeakBtn').textContent = '🔊 다시 듣기';
      B.currentChoices = buildStage2Choices(w, B.words);
      speakText(w.word, 'en');
    } else {
      $('promptLabel').textContent = curItem.isShieldBreak ? '🛡️ 방어막 깨기! 단어를 읽고 뜻을 고르세요' : '👀 영단어를 읽고 뜻을 고르세요 (노힌트 = 크리티컬!)';
      $('promptWord').textContent = w.word;
      $('promptSub').textContent = w.phonics || '';
      $('battleSpeakBtn').textContent = '🔊 발음 힌트';
      B.currentChoices = buildStage3Choices(w);
    }

    const grid = $('choicesGrid');
    grid.innerHTML = '';
    B.currentChoices.forEach((opt, idx) => {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'choice-card' + (B.stage === 3 ? ' text-only' : '');
      if (B.stage === 2) {
        card.innerHTML = `<img alt="${opt.meaning}" /><span class="c-ko">${opt.meaning}</span>`;
        setStickerImg(card.querySelector('img'), opt);
      } else {
        card.innerHTML = `<span class="c-ko">${opt.meaning}</span>`;
      }
      card.addEventListener('click', () => {
        if (B.locked) return;
        playSfx('tap');
        B.aimedIdx = idx;
        grid.querySelectorAll('.choice-card').forEach((c, i) => c.classList.toggle('aimed', i === idx));
        updateAttackButton();
        // Second child Korean TTS helper: speak meaning on every card tap
        if (prof.settings.koHelper) {
          speakText(opt.meaning, 'ko');
        }
      });
      grid.appendChild(card);
    });
  } else if (B.stage === 4) {
    $('choicesGrid').style.display = 'none';
    $('spellArea').style.display = 'flex';
    $('exSentenceBox').style.display = 'none';
    $('battleHintBtn').style.display = 'inline-flex';
    $('battleSpeakBtn').textContent = '🔊 발음';

    const w = curItem.wordObj;
    const cleanTarget = w.word.replace(/\([^)]*\)/g, '').trim().toLowerCase();
    B.spellSlots = [...cleanTarget].map(ch => {
      const isLet = /[a-z]/.test(ch);
      return { ch, fixed: !isLet, filled: !isLet, userCh: !isLet ? ch : '', blockId: null };
    });
    const needed = B.spellSlots.filter(s => !s.fixed).map(s => s.ch);
    const extras = [];
    for (const c of shuffle([...'abcdefghijklmnopqrstuvwxyz'])) {
      if (extras.length >= 2) break;
      if (!needed.includes(c) && !extras.includes(c)) extras.push(c);
    }
    B.spellBlocks = shuffle([...needed, ...extras]).map((ch, i) => ({ id: i, ch, used: false }));
    B.spellWrongs = 0;
    B.spellUsedHint = false;

    $('promptLabel').textContent = '🧱 뜻과 소리를 보고 철자를 조립하세요!';
    $('promptWord').textContent = w.meaning;
    $('promptSub').textContent = w.phonics || '';
    if (prof.settings.koHelper) speakText(w.meaning, 'ko');
    renderSpellUI();
  } else if (B.stage === 5) {
    $('choicesGrid').style.display = 'none';
    $('spellArea').style.display = 'flex';
    $('exSentenceBox').style.display = 'flex';
    $('battleHintBtn').style.display = 'none';
    $('battleSpeakBtn').textContent = '🔊 예문 듣기';

    const w = B.exTargetWord;
    $('promptLabel').textContent = '⚡ 보스 그로기! 문장 속 빈칸을 완성해 포획하세요!';
    $('promptWord').textContent = w.meaning;
    $('promptSub').textContent = w.phonics || '';
    const maskedSentence = (w.sentEn || '').replace(/\{\{(.*?)\}\}/g, ' [ _____ ] ');
    $('exSentEn').textContent = maskedSentence;
    $('exSentKo').textContent = w.sentKo || '';
    renderSpellUI();
  }

  updateAttackButton();
}

function renderSpellUI() {
  const slotsRow = $('spellSlotsRow');
  slotsRow.innerHTML = '';
  B.spellSlots.forEach((slot, idx) => {
    const el = document.createElement('button');
    el.type = 'button';
    el.className = 's-slot' + (slot.fixed ? ' fixed' : (slot.filled ? ' filled' : ''));
    el.textContent = slot.filled ? slot.userCh : '';
    el.dataset.sidx = idx;
    if (!slot.fixed) {
      el.addEventListener('click', () => {
        if (B.locked || !slot.filled) return;
        playSfx('tap');
        const blk = B.spellBlocks.find(b => b.id === slot.blockId);
        if (blk) blk.used = false;
        slot.filled = false;
        slot.userCh = '';
        slot.blockId = null;
        renderSpellUI();
        updateAttackButton();
      });
    }
    slotsRow.appendChild(el);
  });

  const blocksGrid = $('spellBlocksGrid');
  blocksGrid.innerHTML = '';
  B.spellBlocks.forEach(blk => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'l-block' + (blk.used ? ' used' : '');
    btn.textContent = blk.ch;
    btn.addEventListener('click', () => {
      if (B.locked || blk.used) return;
      const targetSlot = B.spellSlots.find(s => !s.fixed && !s.filled);
      if (!targetSlot) return;
      playSfx('tap');
      blk.used = true;
      targetSlot.filled = true;
      targetSlot.userCh = blk.ch;
      targetSlot.blockId = blk.id;
      renderSpellUI();
      updateAttackButton();
    });
    blocksGrid.appendChild(btn);
  });
}

function showDamagePopup(text, isHeal = false) {
  const pop = $('dmgPopup');
  pop.textContent = text;
  pop.className = 'dmg-popup' + (isHeal ? ' heal' : '');
  void pop.offsetWidth;
  pop.classList.add('show');
}

function animateHit(isCrit) {
  playSfx(isCrit ? 'crit' : 'hit');
  $('partnerSpriteBox').classList.add('lunge');
  $('enemySpriteBox').classList.add('hit');
  $('arenaField').classList.add('shake');
  showDamagePopup(isCrit ? 'CRITICAL -100!' : '-100 HP', false);
  setTimeout(() => {
    $('partnerSpriteBox').classList.remove('lunge');
    $('enemySpriteBox').classList.remove('hit');
    $('arenaField').classList.remove('shake');
  }, 380);
}

function executeAttack() {
  if (!B || B.locked) return;
  const prof = getProfile();
  const partner = DEX_MAP.get(prof.partnerId) || POKEDEX[0];

  // ===== STAGE 2 & STAGE 3 SUBMIT =====
  if (B.stage === 2 || B.stage === 3) {
    if (B.aimedIdx < 0) return;
    B.locked = true;
    const curItem = B.queue[0];
    const target = curItem.wordObj;
    const chosen = B.currentChoices[B.aimedIdx];
    const isCorrect = chosen.word.toLowerCase() === target.word.toLowerCase();

    if (isCorrect) {
      const isCrit = B.stage === 3 && !B.stage3UsedHint;
      animateHit(isCrit);
      if (!curItem.isShieldBreak) {
        B.enemyHp = Math.max(0, B.enemyHp - 100);
        if (!B.clearedWords.some(w => w.word === target.word)) B.clearedWords.push(target);
      } else {
        showDamagePopup('방어막 파괴!', false);
      }
      renderArenaHud();

      // Stage 2: Flash English word spelling on correct hit
      if (B.stage === 2) {
        $('wordFlashText').textContent = target.word;
        $('wordFlashSub').textContent = target.meaning;
        $('wordFlashBanner').classList.add('show');
      }
      speakText(target.word, 'en');

      setTimeout(() => {
        B.queue.shift();
        if (B.queue.length === 0 || B.enemyHp <= 0) {
          advanceBattleStage();
        } else {
          renderBattleTurn();
          saveResumeBattle();
        }
      }, 950);
    } else {
      // WRONG in STAGE 2 / 3 -> 1.5s correction + Spaced Repetition +100 HP (with Safety Cap & EX Shield)
      const wKey = target.word.toLowerCase();
      B.wordMissStats[wKey] = (B.wordMissStats[wKey] || 0) + 1;
      playSfx('wrong');

      const canHeal = !curItem.isShieldBreak && !B.healedWords[wKey];
      let healedNow = false;
      let shieldBlocked = false;

      if (canHeal) {
        if (partner.rarity === 'EX' && !B.exShieldUsed) {
          B.exShieldUsed = true;
          shieldBlocked = true;
          uiHooks.showToast('🛡️ EX 파트너 방어막 발동! 적 +100 HP 회복을 막았어요!', 'ok');
        } else {
          B.healedWords[wKey] = true;
          B.enemyHp += 100;
          B.enemyMaxHp = Math.max(B.enemyMaxHp, B.enemyHp);
          healedNow = true;
          playSfx('heal');
          showDamagePopup('+100 HP 회복!', true);
        }
      }
      renderArenaHud();

      // Show 1.5s correction banner
      setStickerImg($('fbImg'), target);
      $('fbTitle').textContent = shieldBlocked
        ? '🛡️ EX 방어막으로 회복 차단! 정답을 확인해요'
        : (healedNow ? '🍓 적이 열매를 먹었어요 (+100 HP 회복) · 정답 확인!' : '정답을 다시 확인해요 (최대 회복 제한 적용)');
      $('fbAns').textContent = `${target.word} · ${target.meaning}`;
      $('feedbackSheet').classList.add('show');
      speakText(target.word, 'en');

      setTimeout(() => {
        B.queue.shift();
        if (healedNow) {
          // Insert spaced repetition 2x: after 1 other word + at end of stage
          if (B.queue.length === 0) {
            // Last-1-word exception: insert Shield Break turn between retries
            const filler = B.clearedWords.find(w => w.word.toLowerCase() !== wKey) || B.words.find(w => w.word.toLowerCase() !== wKey);
            if (filler) {
              B.queue.push({ wordObj: filler, isShieldBreak: true });
            }
            B.queue.push({ wordObj: target, isShieldBreak: false });
            B.queue.push({ wordObj: target, isShieldBreak: false });
          } else {
            B.queue.splice(1, 0, { wordObj: target, isShieldBreak: false });
            B.queue.push({ wordObj: target, isShieldBreak: false });
          }
        } else {
          // Already healed once (Safety Cap) or EX Shield: 1x retry at end without HP gain
          B.queue.push({ wordObj: target, isShieldBreak: false });
        }
        renderBattleTurn();
        saveResumeBattle();
      }, 1600);
    }
    return;
  }

  // ===== STAGE 4 (BOSS SPELLING) SUBMIT =====
  if (B.stage === 4) {
    const curItem = B.queue[0];
    const target = curItem.wordObj;
    const wKey = target.word.toLowerCase();
    const wrongIndices = [];
    B.spellSlots.forEach((s, idx) => {
      if (!s.fixed && s.userCh !== s.ch) wrongIndices.push(idx);
    });

    if (wrongIndices.length === 0) {
      B.locked = true;
      animateHit(B.spellWrongs === 0 && !B.spellUsedHint);
      B.enemyHp = Math.max(0, B.enemyHp - 100);
      renderArenaHud();
      speakText(target.word, 'en');

      // Check stubborn recovery: 3+ wrongs OR hint used (unless SR passive or safety cap)
      const needsRecovery = (B.spellWrongs >= 3 || B.spellUsedHint) && !B.healedWords[wKey];
      setTimeout(() => {
        B.queue.shift();
        if (needsRecovery) {
          if (B.spellUsedHint && B.spellWrongs < 3 && partner.rarity === 'SR' && !B.srHintShieldUsed) {
            B.srHintShieldUsed = true;
            uiHooks.showToast('⚡ SR 패시브 발동! 힌트 회복 패널티가 면제됐어요!', 'ok');
          } else {
            B.healedWords[wKey] = true;
            B.enemyHp += 100;
            B.enemyMaxHp = Math.max(B.enemyMaxHp, B.enemyHp);
            B.queue.push({ wordObj: target, isShieldBreak: false });
            playSfx('heal');
            showDamagePopup('끈질긴 회복 +100!', true);
            uiHooks.showToast('🍓 보스가 +100 HP 회복했어요! 힌트 없이 한 번 더 조립해요!', 'warn');
            renderArenaHud();
          }
        }
        if (B.queue.length === 0 || B.enemyHp <= 0) {
          advanceBattleStage();
        } else {
          renderBattleTurn();
          saveResumeBattle();
        }
      }, 950);
    } else {
      B.spellWrongs += 1;
      B.wordMissStats[wKey] = (B.wordMissStats[wKey] || 0) + 1;
      playSfx('wrong');
      // Shake only wrong slots & return their blocks
      const slotBtns = $('spellSlotsRow').querySelectorAll('.s-slot');
      wrongIndices.forEach(idx => {
        if (slotBtns[idx]) slotBtns[idx].classList.add('wrong-shake');
      });
      setTimeout(() => {
        wrongIndices.forEach(idx => {
          const s = B.spellSlots[idx];
          const blk = B.spellBlocks.find(b => b.id === s.blockId);
          if (blk) blk.used = false;
          s.filled = false; s.userCh = ''; s.blockId = null;
        });
        renderSpellUI();
        updateAttackButton();
      }, 380);
    }
    return;
  }

  // ===== STAGE 5 (EX CONTEXT FINISH) SUBMIT =====
  if (B.stage === 5) {
    const wrongIndices = [];
    B.spellSlots.forEach((s, idx) => {
      if (!s.fixed && s.userCh !== s.ch) wrongIndices.push(idx);
    });
    if (wrongIndices.length === 0) {
      B.locked = true;
      B.exBonusEarned = true;
      animateHit(true);
      playSfx('fanfare');
      $('exSentEn').textContent = (B.exTargetWord.sentEn || '').replace(/\{\{|\}\}/g, '');
      if (typeof window.confetti === 'function') window.confetti({ particleCount: 75, spread: 70, origin: { y: 0.55 } });
      speakText(B.exTargetWord.sentEn, 'en', () => {
        setTimeout(() => uiHooks.onVictory(B), 500);
      });
    } else {
      playSfx('wrong');
      uiHooks.showToast('🔊 완성 예문을 한 번 듣고 다시 도전해 보세요! (HP 회복 없음)', 'warn');
      speakText(B.exTargetWord.sentEn, 'en');
      const slotBtns = $('spellSlotsRow').querySelectorAll('.s-slot');
      wrongIndices.forEach(idx => { if (slotBtns[idx]) slotBtns[idx].classList.add('wrong-shake'); });
      setTimeout(() => {
        wrongIndices.forEach(idx => {
          const s = B.spellSlots[idx];
          const blk = B.spellBlocks.find(b => b.id === s.blockId);
          if (blk) blk.used = false;
          s.filled = false; s.userCh = ''; s.blockId = null;
        });
        renderSpellUI();
        updateAttackButton();
      }, 420);
    }
  }
}

export function qaSkipStage1() {
  stopSpeech();
  if (s1WaveAnimId) cancelAnimationFrame(s1WaveAnimId);
  s1WaveAnimId = null;
  playSfx('tap');
  startBattleFromStage2(s1Words, s1Meta);
}

export function qaSkipBattleStage() {
  if (!B) return;
  stopSpeech();
  playSfx('tap');
  if (B.stage === 5) {
    B.exBonusEarned = true;
    uiHooks.onVictory(B);
  } else {
    B.enemyHp = 0;
    advanceBattleStage();
  }
}

export function initBattle(hooks = {}) {
  uiHooks = { ...uiHooks, ...hooks };
  if (eventsBound) return;
  eventsBound = true;

  // Stage 1 events
  $('s1Card').addEventListener('click', () => {
    if (s1Step < 2) return;
    const w = s1Words[s1Idx];
    if (s1Step === 2) {
      s1Step = 3;
      playSfx('tap');
      $('s1Card').classList.remove('pulse-ready');
      $('s1Meaning').style.display = 'inline-block';
      $('s1EnergyFill').style.width = `${Math.round(((s1Idx + 1) / s1Words.length) * 100)}%`;
      $('s1NextBtn').disabled = false;
      $('s1GuideTxt').textContent = '✨ 에너지 충전 완료! 다음으로 넘어가요!';
      if (getProfile().settings.koHelper) {
        speakText(w.meaning, 'ko');
      } else {
        speakText(w.word, 'en');
      }
    } else {
      speakText(w.word, 'en');
    }
  });
  $('s1ReplayBtn').addEventListener('click', () => {
    const w = s1Words[s1Idx];
    if (w) speakText(w.word, 'en');
  });
  $('s1NextBtn').addEventListener('click', () => {
    playSfx('tap');
    if (s1Idx + 1 < s1Words.length) {
      s1Idx++;
      runStage1Word();
    } else {
      if (s1WaveAnimId) cancelAnimationFrame(s1WaveAnimId);
      s1WaveAnimId = null;
      playSfx('fanfare');
      startBattleFromStage2(s1Words, s1Meta);
    }
  });
  $('s1ExitBtn').addEventListener('click', () => {
    stopSpeech();
    if (s1WaveAnimId) cancelAnimationFrame(s1WaveAnimId);
    s1WaveAnimId = null;
    uiHooks.onExitToLobby();
  });

  // Battle Arena events
  $('attackBtn').addEventListener('click', executeAttack);
  $('enemySpriteBox').addEventListener('click', () => {
    if (!$('attackBtn').disabled) executeAttack();
  });
  $('battleSpeakBtn').addEventListener('click', () => {
    if (!B) return;
    if (B.stage === 5) { speakText(B.exTargetWord.sentEn, 'en'); return; }
    const w = B.queue[0]?.wordObj;
    if (!w) return;
    if (B.stage === 3) B.stage3UsedHint = true;
    speakText(w.word, 'en');
  });
  $('exSentenceBox').addEventListener('click', () => {
    if (B && B.exTargetWord) speakText(B.exTargetWord.sentEn, 'en');
  });
  $('battleHintBtn').addEventListener('click', () => {
    if (!B || B.stage !== 4 || B.locked) return;
    const emptySlot = B.spellSlots.find(s => !s.fixed && !s.filled);
    if (!emptySlot) return;
    B.spellUsedHint = true;
    const blk = B.spellBlocks.find(b => !b.used && b.ch === emptySlot.ch);
    if (blk) {
      blk.used = true;
      emptySlot.filled = true;
      emptySlot.userCh = blk.ch;
      emptySlot.blockId = blk.id;
      playSfx('tap');
      renderSpellUI();
      updateAttackButton();
    }
  });
  $('battlePauseBtn').addEventListener('click', () => {
    stopSpeech();
    saveResumeBattle();
    uiHooks.showToast('⏸ 배틀이 저장되었어요! 로비에서 이어할 수 있어요.', 'ok');
    uiHooks.onExitToLobby();
  });
}
