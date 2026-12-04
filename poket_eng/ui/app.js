// =====================================================================
// UI ENTRYPOINT (boot, Lobby, 3x3 Pokedex Binder, Booster Pack, Shop, Parental Gate, Options)
// =====================================================================
import { TYPES, POKEDEX, DEX_MAP, setPokeImg } from '../data/pokedex.js';
import { allWords, dayGroups, setStickerBase, loadLocalStickers, tryLoadCsvWords, buildDayGroups } from '../data/words.js';
import { wordCfg, wordRecs, gameState, getProfile, getChildName, loadAllStorage, saveGameState, loadResumeBattle, clearResumeBattle } from '../core/storage.js';
import { LiveTts, playSfx, playPokeCry, stopSpeech } from '../core/audio.js';
import { initBattle, startStage1, saveResumeBattle, restoreResumeBattle, qaSkipStage1, qaSkipBattleStage } from '../core/battle.js';

// =====================================================================
// UI HELPERS & NAVIGATION
// =====================================================================
const $ = id => document.getElementById(id);
let toastTimer = null;
function showToast(msg, kind = '') {
  const el = $('toast');
  clearTimeout(toastTimer);
  el.textContent = msg;
  el.className = 'toast show ' + kind;
  toastTimer = setTimeout(() => { el.className = 'toast'; }, 2300);
}

let currentScreen = 'lobby';
function showScreen(name) {
  currentScreen = name;
  ['lobbyScreen', 'stage1Screen', 'battleScreen', 'packScreen', 'dexScreen', 'shopScreen'].forEach(id => {
    $(id).classList.toggle('active', id === name + 'Screen');
  });
  const isNavScreen = ['lobby', 'dex', 'shop'].includes(name);
  $('bottomNav').classList.toggle('hidden', !isNavScreen);
  document.querySelectorAll('.nav-btn').forEach(b => b.classList.toggle('active', b.dataset.nav === name));
}

function renderTopBar() {
  const prof = getProfile();
  $('childNameTxt').textContent = getChildName();
  $('childSwitchBtn').classList.toggle('second', gameState.activeChild === 'second');
  $('pointVal').textContent = prof.points;
}

// =====================================================================
// LOBBY & WORD SELECTION (3~5 words)
// =====================================================================
let lobbySource = 'day'; // 'day' | 'weak' | 'random'
let lobbyDayIdx = 0;
let lobbyRandomCount = 3;
let lobbySelectedWords = [];

function getWeakWords() {
  const recBox = wordRecs[gameState.activeChild] || {};
  return allWords.filter(w => {
    const r = recBox[w.word.toLowerCase()];
    return r && (r.status === '헷갈려요' || r.status === '몰라요');
  });
}

function computeLobbyWords() {
  if (lobbySource === 'day') {
    if (!dayGroups.length) buildDayGroups();
    lobbyDayIdx = Math.max(0, Math.min(lobbyDayIdx, dayGroups.length - 1));
    const dg = dayGroups[lobbyDayIdx];
    lobbySelectedWords = dg ? dg.words.slice(0, 5) : allWords.slice(0, 3);
  } else if (lobbySource === 'weak') {
    const weak = getWeakWords();
    if (weak.length >= 3) lobbySelectedWords = weak.slice(0, Math.min(5, weak.length));
    else {
      // Fallback: mix weak words + starter words so user can always test Weak mode
      const fill = allWords.filter(w => !weak.some(x => x.word === w.word)).slice(0, 3 - weak.length);
      lobbySelectedWords = [...weak, ...fill];
    }
  } else {
    const shuffled = allWords.slice().sort(() => Math.random() - 0.5);
    lobbySelectedWords = shuffled.slice(0, lobbyRandomCount);
  }
}

function renderLobby() {
  renderTopBar();
  syncQaButtons();
  const prof = getProfile();
  const partner = DEX_MAP.get(prof.partnerId) || POKEDEX[0];
  const tp = TYPES[partner.type] || TYPES.normal;

  setPokeImg($('partnerImg'), partner.id);
  $('partnerName').textContent = partner.ko;
  $('partnerTypeBadge').textContent = `${tp.icon} ${tp.ko}`;
  $('partnerTypeBadge').style.background = tp.color;
  $('partnerRarityBadge').textContent = partner.rarity;
  $('partnerRarityBadge').className = `rarity-badge rar-${partner.rarity}`;

  if (partner.rarity === 'EX') {
    $('partnerPassiveTxt').textContent = '✨ EX 패시브: STAGE 2·3 첫 오답 시 방어막 발동 (+100 HP 회복 차단!)';
  } else if (partner.rarity === 'SR') {
    $('partnerPassiveTxt').textContent = '⚡ SR 패시브: STAGE 4 첫 힌트 사용 시 보스 +100 HP 회복 면제!';
  } else {
    $('partnerPassiveTxt').textContent = `기본 공격력 100 HP · 상성 유리 시 +15P 보너스! (SR/EX로 진화 시 패시브 해금)`;
  }

  // Golden Gauge
  $('gaugeCountTxt').textContent = `${prof.goldenGauge} / 5`;
  const segs = $('gaugeSegs');
  segs.innerHTML = '';
  for (let i = 0; i < 5; i++) {
    const d = document.createElement('div');
    d.className = 'gauge-seg' + (i < prof.goldenGauge ? ' filled' : '');
    segs.appendChild(d);
  }

  // Resume Strip
  const resSnap = loadResumeBattle();
  const strip = $('resumeStrip');
  if (resSnap && resSnap.childKey === gameState.activeChild) {
    strip.classList.add('show');
    $('resumeStripTxt').textContent = `⚔️ 중단된 배틀: STAGE ${resSnap.stage} (${resSnap.enemyKo} · HP ${resSnap.enemyHp})`;
  } else {
    strip.classList.remove('show');
  }

  // Word source tabs
  document.querySelectorAll('.src-tab').forEach(b => b.classList.toggle('active', b.dataset.src === lobbySource));

  const ctrl = $('wpCtrl');
  ctrl.innerHTML = '';
  if (lobbySource === 'day') {
    const dg = dayGroups[lobbyDayIdx] || { dayCode: 'DAY 001', topic: '' };
    $('wpTitle').textContent = `${dg.dayCode} · ${dg.topic} (${lobbySelectedWords.length}단어)`;
    const prev = document.createElement('button');
    prev.className = 'mini-pill-btn'; prev.textContent = '◀';
    prev.disabled = lobbyDayIdx <= 0;
    prev.addEventListener('click', () => { lobbyDayIdx--; computeLobbyWords(); renderLobby(); });
    const next = document.createElement('button');
    next.className = 'mini-pill-btn'; next.textContent = '▶';
    next.disabled = lobbyDayIdx >= dayGroups.length - 1;
    next.addEventListener('click', () => { lobbyDayIdx++; computeLobbyWords(); renderLobby(); });
    ctrl.append(prev, next);
  } else if (lobbySource === 'weak') {
    const realWeak = getWeakWords().length;
    $('wpTitle').textContent = realWeak > 0
      ? `취약 단어 ${lobbySelectedWords.length}개 (클리어 시 하이퍼팩!)`
      : `취약 단어 없음 · 추천 연습 ${lobbySelectedWords.length}단어`;
  } else {
    $('wpTitle').textContent = `전체 풀 랜덤 ${lobbyRandomCount}단어`;
    [3, 4, 5].forEach(n => {
      const b = document.createElement('button');
      b.className = 'mini-pill-btn' + (lobbyRandomCount === n ? ' active' : '');
      b.textContent = `${n}개`;
      b.addEventListener('click', () => { lobbyRandomCount = n; computeLobbyWords(); renderLobby(); });
      ctrl.appendChild(b);
    });
    const shuf = document.createElement('button');
    shuf.className = 'mini-pill-btn'; shuf.textContent = '🔀';
    shuf.addEventListener('click', () => { computeLobbyWords(); renderLobby(); });
    ctrl.appendChild(shuf);
  }

  const wrap = $('lobbyWordChips');
  wrap.innerHTML = '';
  lobbySelectedWords.forEach(w => {
    const chip = document.createElement('div');
    const isSw = (w.topic || '').includes('사이트워드');
    chip.className = 'lobby-word-chip' + (isSw ? ' sw' : '');
    chip.innerHTML = `${isSw ? '⭐' : ''}<strong>${w.word}</strong><span>${w.meaning}</span>`;
    wrap.appendChild(chip);
  });
}

// =====================================================================
// VICTORY, 3-CARD MINI BOOSTER PACK & POINT ECONOMY (PRD §6.3~6.4)
// =====================================================================
let currentPackType = 'normal'; // 'normal' | 'hyper' | 'master' | 'type' | 'unowned'
let currentPackFilterType = 'fire';

function completeBattleVictory(battleState) {
  clearResumeBattle();
  const prof = getProfile();
  let bonusPoints = 0;
  const bonusMsgs = [];
  if (battleState.exBonusEarned) { bonusPoints += 10; bonusMsgs.push('EX 피니시 +10P'); }
  if (battleState.superEffectiveWins > 0) { const sp = battleState.superEffectiveWins * 15; bonusPoints += sp; bonusMsgs.push(`상성 승리 +${sp}P`); }
  prof.points += bonusPoints;

  // Golden Gauge increment (+2 for first DAY clear or weak words, +1 otherwise)
  let gaugeAdd = 1;
  if (battleState.sourceType === 'weak') gaugeAdd = 2;
  else if (battleState.sourceType === 'day' && battleState.dayCode && !prof.clearedDays[battleState.dayCode]) {
    prof.clearedDays[battleState.dayCode] = true;
    gaugeAdd = 2;
  }
  prof.goldenGauge += gaugeAdd;

  let packType = battleState.sourceType === 'weak' ? 'hyper' : 'normal';
  if (prof.goldenGauge >= 5) {
    prof.goldenGauge -= 5;
    packType = 'master';
    bonusMsgs.push('✨ 황금 마스터팩 천장 달성!');
  }
  saveGameState();
  renderTopBar();
  openPackScreen(packType, bonusMsgs.join(' · '));
}

function rollRarity(table) {
  const r = Math.random() * 100;
  let acc = 0;
  for (const [rar, pct] of table) {
    acc += pct;
    if (r <= acc) return rar;
  }
  return table[0][0];
}

function drawPackCards(packType, filterType) {
  const prof = getProfile();
  const pickFromPool = (rar, pool) => {
    const sub = pool.filter(p => p.rarity === rar);
    const list = sub.length ? sub : pool;
    return list[Math.floor(Math.random() * list.length)];
  };

  let pool = POKEDEX;
  if (packType === 'type' && filterType) {
    const tp = POKEDEX.filter(p => p.type === filterType);
    if (tp.length) pool = tp;
  }

  let s12Table, s3Table;
  if (packType === 'master') {
    s12Table = [['R', 75], ['SR', 20], ['EX', 5]];
    s3Table  = [['SR', 72], ['EX', 28]];
  } else if (packType === 'hyper') {
    s12Table = [['C', 60], ['R', 30], ['SR', 8.5], ['EX', 1.5]];
    s3Table  = [['R', 58], ['SR', 32], ['EX', 10]];
  } else {
    s12Table = [['C', 72], ['R', 23], ['SR', 4.5], ['EX', 0.5]];
    s3Table  = [['C', 35], ['R', 42], ['SR', 18], ['EX', 5]];
  }

  const c1 = pickFromPool(rollRarity(s12Table), pool);
  const c2 = pickFromPool(rollRarity(s12Table), pool);
  let c3 = pickFromPool(rollRarity(s3Table), pool);

  if (packType === 'unowned') {
    const unowned = POKEDEX.filter(p => !prof.cards[p.id]);
    if (unowned.length) c3 = unowned[Math.floor(Math.random() * unowned.length)];
  }
  return [c1, c2, c3];
}

const DUP_POINTS = { C: 10, R: 25, SR: 60, EX: 120 };

function openPackScreen(packType, bonusText = '', filterType = '') {
  currentPackType = packType;
  currentPackFilterType = filterType;
  showScreen('pack');
  $('packSealedView').style.display = 'flex';
  $('packOpenedView').style.display = 'none';
  $('packBonusTxt').textContent = bonusText;

  const foil = $('packFoil');
  if (packType === 'master') {
    foil.className = 'pack-foil master';
    $('packLabelTxt').textContent = '👑 황금 마스터팩';
    setPokeImg($('packArtImg'), 384);
  } else if (packType === 'hyper') {
    foil.className = 'pack-foil hyper';
    $('packLabelTxt').textContent = '🔥 하이퍼 부스터팩';
    setPokeImg($('packArtImg'), 6);
  } else if (packType === 'type') {
    foil.className = 'pack-foil normal';
    $('packLabelTxt').textContent = `${TYPES[filterType]?.icon || ''} ${TYPES[filterType]?.ko || ''} 속성 팩`;
    setPokeImg($('packArtImg'), 25);
  } else if (packType === 'unowned') {
    foil.className = 'pack-foil hyper';
    $('packLabelTxt').textContent = '🌟 미보유 확정 팩';
    setPokeImg($('packArtImg'), 151);
  } else {
    foil.className = 'pack-foil normal';
    $('packLabelTxt').textContent = '⚡ 일반 부스터팩';
    setPokeImg($('packArtImg'), 25);
  }
}

function tearAndRevealPack() {
  playSfx('tear');
  setTimeout(() => playSfx('fanfare'), 180);
  const cards = drawPackCards(currentPackType, currentPackFilterType);
  const prof = getProfile();
  let dupPointsTotal = 0;
  let newCount = 0;

  const row = $('packRevealRow');
  row.innerHTML = '';

  cards.forEach((p, idx) => {
    const ownedBefore = (prof.cards[p.id] || 0) > 0;
    prof.cards[p.id] = (prof.cards[p.id] || 0) + 1;
    let ptGain = 0;
    if (ownedBefore) {
      ptGain = DUP_POINTS[p.rarity] || 10;
      prof.points += ptGain;
      dupPointsTotal += ptGain;
    } else {
      newCount += 1;
    }

    const tp = TYPES[p.type] || TYPES.normal;
    const cardEl = document.createElement('div');
    cardEl.className = `tcg-card holo-${p.rarity}`;
    cardEl.innerHTML = `
      <div class="tcg-top">
        <span style="color:${tp.color}">${tp.icon}</span>
        <span class="rarity-badge rar-${p.rarity}">${p.rarity}</span>
      </div>
      <div class="tcg-art-box"><img alt="${p.ko}" /></div>
      <div class="tcg-name">${p.ko}</div>
      <span class="tcg-tag ${ownedBefore ? 'dup' : 'new'}">${ownedBefore ? `중복 +${ptGain}P` : '✨ NEW!'}</span>`;
    setPokeImg(cardEl.querySelector('img'), p.id);
    cardEl.addEventListener('click', () => playPokeCry(p.id));
    row.appendChild(cardEl);

    if (idx === 2 && (p.rarity === 'SR' || p.rarity === 'EX')) {
      if (typeof window.confetti === 'function') window.confetti({ particleCount: 90, spread: 80, origin: { y: 0.6 } });
      playPokeCry(p.id);
    }
  });

  saveGameState();
  renderTopBar();
  $('packSummaryBox').textContent = `🎉 새 카드 ${newCount}장 등록 · 중복 포인트 +${dupPointsTotal}P 획득!`;
  $('packSealedView').style.display = 'none';
  $('packOpenedView').style.display = 'flex';
}

// Swipe or tap to tear pack
let packSwipeX = null;
$('packFoil').addEventListener('pointerdown', e => { packSwipeX = e.clientX; });
$('packFoil').addEventListener('pointerup', () => {
  if (packSwipeX === null) return;
  packSwipeX = null;
  tearAndRevealPack();
});
$('packDoneBtn').addEventListener('click', () => {
  playSfx('tap');
  showScreen('lobby');
  renderLobby();
});

// =====================================================================
// 3x3 POKEDEX BINDER & EVOLUTION (PRD §5.1 & §6.4)
// =====================================================================
let dexFilter = 'all';
let dexTypeFilter = 'all';
let dexPage = 0;

function getFilteredDex() {
  const prof = getProfile();
  let list = POKEDEX;
  if (dexFilter === 'owned') list = list.filter(p => (prof.cards[p.id] || 0) > 0);
  else if (dexFilter === 'evo') list = list.filter(p => (prof.cards[p.id] || 0) > 0 && p.evoTo && !prof.cards[p.evoTo]);
  if (dexTypeFilter !== 'all') list = list.filter(p => p.type === dexTypeFilter);
  return list;
}

function renderDex() {
  const prof = getProfile();
  const ownedTotal = Object.keys(prof.cards).filter(id => prof.cards[id] > 0).length;
  $('dexProgressTxt').textContent = `📖 도감 ${ownedTotal} / ${POKEDEX.length}`;
  document.querySelectorAll('[data-dexf]').forEach(b => b.classList.toggle('active', b.dataset.dexf === dexFilter));

  const list = getFilteredDex();
  const totalPages = Math.max(1, Math.ceil(list.length / 9));
  dexPage = Math.max(0, Math.min(dexPage, totalPages - 1));
  const slice = list.slice(dexPage * 9, dexPage * 9 + 9);

  const grid = $('dexGrid');
  grid.innerHTML = '';
  for (let i = 0; i < 9; i++) {
    const p = slice[i];
    const slot = document.createElement('div');
    if (!p) {
      slot.className = 'dex-slot';
      slot.style.opacity = '0.3';
      grid.appendChild(slot);
      continue;
    }
    const owned = (prof.cards[p.id] || 0) > 0;
    const isPartner = prof.partnerId === p.id;
    const canEvo = owned && p.evoTo && DEX_MAP.has(p.evoTo);
    slot.className = 'dex-slot ' + (owned ? 'owned' : 'unowned') + (isPartner ? ' partner' : '');
    slot.innerHTML = `
      <span class="dex-num">#${String(p.id).padStart(3, '0')}${isPartner ? ' ⭐' : ''}</span>
      ${canEvo ? '<span class="dex-evo-dot">진화</span>' : ''}
      <img alt="${p.ko}" />
      <span class="dex-name">${owned ? p.ko : '???'}</span>`;
    setPokeImg(slot.querySelector('img'), p.id);
    if (owned) slot.addEventListener('click', () => openCardDetail(p));
    grid.appendChild(slot);
  }

  $('dexPageTxt').textContent = `${dexPage + 1} / ${totalPages}`;
  $('dexPrevBtn').disabled = dexPage <= 0;
  $('dexNextBtn').disabled = dexPage >= totalPages - 1;
  $('dexJumpPrevBtn').disabled = dexPage <= 0;
  $('dexJumpNextBtn').disabled = dexPage >= totalPages - 1;
}

// Horizontal swipe on 3x3 binder
let dexTouchX = null;
$('dexGrid').addEventListener('pointerdown', e => { dexTouchX = e.clientX; });
$('dexGrid').addEventListener('pointerup', e => {
  if (dexTouchX === null) return;
  const dx = e.clientX - dexTouchX;
  dexTouchX = null;
  if (dx < -45) { dexPage++; renderDex(); }
  else if (dx > 45) { dexPage--; renderDex(); }
});

let detailPoke = null;
function openCardDetail(p) {
  detailPoke = p;
  playPokeCry(p.id);
  const prof = getProfile();
  const tp = TYPES[p.type] || TYPES.normal;
  $('detailModalTitle').textContent = `#${String(p.id).padStart(3, '0')} ${p.ko}`;

  const wrap = $('detailCardWrap');
  wrap.innerHTML = `
    <div class="tcg-card holo-${p.rarity}" id="tiltCard">
      <div class="tcg-top">
        <span style="color:${tp.color};font-size:12px">${tp.icon} ${tp.ko}</span>
        <span class="rarity-badge rar-${p.rarity}">${p.rarity}</span>
      </div>
      <div class="tcg-art-box"><img id="detailCardImg" alt="${p.ko}" /></div>
      <div class="tcg-name">${p.ko}</div>
      <span style="font-size:11px;font-weight:800;color:var(--ink-soft)">보유 ${prof.cards[p.id] || 0}장 · ATK 100</span>
    </div>`;
  setPokeImg($('detailCardImg'), p.id);

  // 3D Tilt interaction
  const tilt = $('tiltCard');
  tilt.addEventListener('pointermove', e => {
    const r = tilt.getBoundingClientRect();
    const rx = ((e.clientY - r.top) / r.height - 0.5) * -18;
    const ry = ((e.clientX - r.left) / r.width - 0.5) * 18;
    tilt.style.transform = `rotateX(${rx}deg) rotateY(${ry}deg)`;
  });
  tilt.addEventListener('pointerleave', () => { tilt.style.transform = ''; });

  $('detailPassiveInfo').textContent = p.rarity === 'EX'
    ? '✨ EX 패시브: STAGE 2·3 첫 오답 방어막 (적 회복 차단)'
    : p.rarity === 'SR'
      ? '⚡ SR 패시브: STAGE 4 첫 힌트 회복 패널티 면제'
      : '기본 공격력 100 HP · 진화 시 도감 등록 및 등급 상승!';

  const evoBtn = $('detailEvoBtn');
  const nextPoke = p.evoTo ? DEX_MAP.get(p.evoTo) : null;
  if (nextPoke) {
    const cost = p.stage === 0 ? 30 : 60;
    evoBtn.style.display = 'inline-flex';
    evoBtn.textContent = `✨ ${nextPoke.ko} 진화 (-${cost}P)`;
    evoBtn.disabled = prof.points < cost;
  } else {
    evoBtn.style.display = 'none';
  }

  $('cardDetailModal').classList.add('open');
}

$('detailSetPartnerBtn').addEventListener('click', () => {
  if (!detailPoke) return;
  const prof = getProfile();
  prof.partnerId = detailPoke.id;
  saveGameState();
  playSfx('fanfare');
  $('cardDetailModal').classList.remove('open');
  showToast(`⭐ ${detailPoke.ko}(이)가 파트너로 출전해요!`, 'ok');
  renderDex();
  renderLobby();
});

$('detailEvoBtn').addEventListener('click', () => {
  if (!detailPoke || !detailPoke.evoTo) return;
  const nextPoke = DEX_MAP.get(detailPoke.evoTo);
  if (!nextPoke) return;
  const prof = getProfile();
  const cost = detailPoke.stage === 0 ? 30 : 60;
  if (prof.points < cost) { showToast('포인트가 부족해요!', 'err'); return; }
  prof.points -= cost;
  prof.cards[nextPoke.id] = (prof.cards[nextPoke.id] || 0) + 1;
  if (prof.partnerId === detailPoke.id) prof.partnerId = nextPoke.id;
  saveGameState();
  renderTopBar();
  playSfx('fanfare');
  if (typeof window.confetti === 'function') window.confetti({ particleCount: 70, spread: 70, origin: { y: 0.5 } });
  showToast(`🎉 축하해요! ${detailPoke.ko} → ${nextPoke.ko}(으)로 진화했어요!`, 'ok');
  openCardDetail(nextPoke);
  renderDex();
});
$('closeDetailBtn').addEventListener('click', () => $('cardDetailModal').classList.remove('open'));
$('cardDetailModal').addEventListener('click', e => { if (e.target === $('cardDetailModal')) $('cardDetailModal').classList.remove('open'); });

// =====================================================================
// POINT SHOP & STARTER SELECTION & OPTIONS
// =====================================================================
let shopSelectedType = 'fire';
function renderShop() {
  const prof = getProfile();
  const picker = $('shopTypePicker');
  picker.innerHTML = '';
  ['fire', 'water', 'electric', 'grass', 'psychic', 'dragon'].forEach(tKey => {
    const t = TYPES[tKey];
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'mini-pill-btn' + (shopSelectedType === tKey ? ' active' : '');
    b.textContent = `${t.icon} ${t.ko}`;
    b.addEventListener('click', () => { shopSelectedType = tKey; renderShop(); });
    picker.appendChild(b);
  });
  $('buyTypePackBtn').disabled = prof.points < 60;
  $('buyNewPackBtn').disabled = prof.points < 100;
  $('buyMasterPackBtn').disabled = prof.points < 200;
}

$('buyTypePackBtn').addEventListener('click', () => {
  const prof = getProfile();
  if (prof.points < 60) return;
  prof.points -= 60; saveGameState(); renderTopBar();
  openPackScreen('type', `${TYPES[shopSelectedType].ko} 속성 팩 구매!`, shopSelectedType);
});
$('buyNewPackBtn').addEventListener('click', () => {
  const prof = getProfile();
  if (prof.points < 100) return;
  prof.points -= 100; saveGameState(); renderTopBar();
  openPackScreen('unowned', '미보유 확정 팩 구매!');
});
$('buyMasterPackBtn').addEventListener('click', () => {
  const prof = getProfile();
  if (prof.points < 200) return;
  prof.points -= 200; saveGameState(); renderTopBar();
  openPackScreen('master', '황금 마스터팩 구매!');
});

function checkStarterModal() {
  const prof = getProfile();
  if (prof.starterChosen) return;
  $('starterModalTitle').textContent = `🌟 ${getChildName()}의 첫 파트너를 골라주세요!`;
  const grid = $('starterGrid');
  grid.innerHTML = '';
  [25, 4, 7, 1].forEach(id => {
    const p = DEX_MAP.get(id);
    const tp = TYPES[p.type];
    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'starter-card';
    card.innerHTML = `<img alt="${p.ko}" /><strong style="font-size:15px">${p.ko}</strong><span class="type-badge" style="background:${tp.color}">${tp.icon} ${tp.ko}</span>`;
    setPokeImg(card.querySelector('img'), p.id);
    card.addEventListener('click', () => {
      prof.starterChosen = true;
      prof.cards[p.id] = 1;
      prof.partnerId = p.id;
      saveGameState();
      playSfx('fanfare');
      playPokeCry(p.id);
      $('starterModal').classList.remove('open');
      showToast(`🎉 ${p.ko}(을)를 첫 파트너로 선택했어요!`, 'ok');
      renderLobby();
    });
    grid.appendChild(card);
  });
  $('starterModal').classList.add('open');
}

function syncQaButtons() {
  const show = getProfile().settings.qaSkip !== false;
  $('s1QaSkipBtn').classList.toggle('hidden', !show);
  $('battleQaSkipBtn').classList.toggle('hidden', !show);
}

let gateAns = 0;
function openParentalGate() {
  const a = 3 + Math.floor(Math.random() * 6);
  const b = 2 + Math.floor(Math.random() * 6);
  gateAns = a + b;
  $('gateQuestion').textContent = `${a} + ${b} = ?`;
  $('gateError').textContent = '';
  const opts = new Set([gateAns]);
  while (opts.size < 4) opts.add(Math.max(2, gateAns + Math.floor(Math.random() * 7) - 3));
  const box = $('gateOptions');
  box.innerHTML = '';
  [...opts].sort(() => Math.random() - 0.5).forEach(n => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'gate-opt-btn';
    btn.textContent = n;
    btn.addEventListener('click', () => {
      if (n === gateAns) {
        playSfx('tap');
        $('gateModal').classList.remove('open');
        renderOptionsModal();
        $('optionsModal').classList.add('open');
      } else {
        playSfx('wrong');
        $('gateError').textContent = '부모님과 함께 다시 풀어 주세요.';
      }
    });
    box.appendChild(btn);
  });
  $('gateModal').classList.add('open');
}

let draftLiveVoice = 'female';
function renderOptionsModal() {
  const s = getProfile().settings;
  LiveTts.loadCfg();
  draftLiveVoice = LiveTts.getVoice();
  $('optApiKeyInput').value = LiveTts.getKey();
  $('liveTtsTestMsg').textContent = '';
  document.querySelectorAll('[data-live-voice]').forEach(b => b.classList.toggle('active', b.dataset.liveVoice === draftLiveVoice));
  $('optKoHelperToggle').classList.toggle('on', !!s.koHelper);
  $('optStage3BossToggle').classList.toggle('on', !!s.stage3BossOnly);
  $('optSoundToggle').classList.toggle('on', !!s.soundOn);
  $('optQaSkipToggle').classList.toggle('on', s.qaSkip !== false);
  $('wordBridgeStatus').textContent = `연동 단어 풀: ${allWords.length}단어 (${dayGroups.length}개 DAY) · 현재 프로필: ${getChildName()}`;
  syncQaButtons();
}

$('openOptsBtn').addEventListener('click', () => { playSfx('tap'); openParentalGate(); });
$('closeGateBtn').addEventListener('click', () => $('gateModal').classList.remove('open'));
$('gateModal').addEventListener('click', e => { if (e.target === $('gateModal')) $('gateModal').classList.remove('open'); });
$('closeOptsBtn').addEventListener('click', () => $('optionsModal').classList.remove('open'));
$('optionsModal').addEventListener('click', e => { if (e.target === $('optionsModal')) $('optionsModal').classList.remove('open'); });

document.querySelectorAll('[data-live-voice]').forEach(b => {
  b.addEventListener('click', () => {
    draftLiveVoice = b.dataset.liveVoice;
    document.querySelectorAll('[data-live-voice]').forEach(x => x.classList.toggle('active', x.dataset.liveVoice === draftLiveVoice));
  });
});
$('optSaveApiKeyBtn').addEventListener('click', () => {
  LiveTts.saveCfg($('optApiKeyInput').value.trim(), draftLiveVoice);
  playSfx('tap');
  $('liveTtsTestMsg').style.color = '#115e32';
  $('liveTtsTestMsg').textContent = '✓ API 키와 목소리가 저장되었어요! (word.html과 자동 공유)';
  showToast('🤖 Google Live TTS 설정을 저장했어요!', 'ok');
});
$('optTestLiveBtn').addEventListener('click', () => {
  const msg = $('liveTtsTestMsg');
  msg.style.color = '#1252ad';
  msg.textContent = '연결 확인 중...';
  LiveTts.testKey($('optApiKeyInput').value.trim(), (ok, text) => {
    msg.style.color = ok ? '#115e32' : '#b51f3b';
    msg.textContent = text;
  });
});
$('optClearTtsCacheBtn').addEventListener('click', async () => {
  await LiveTts.clearCache();
  $('liveTtsTestMsg').style.color = '#115e32';
  $('liveTtsTestMsg').textContent = '✓ 저장된 Google Live 음성 캐시를 비웠어요.';
});

$('optKoHelperToggle').addEventListener('click', () => { const s = getProfile().settings; s.koHelper = !s.koHelper; saveGameState(); renderOptionsModal(); });
$('optStage3BossToggle').addEventListener('click', () => { const s = getProfile().settings; s.stage3BossOnly = !s.stage3BossOnly; saveGameState(); renderOptionsModal(); });
$('optSoundToggle').addEventListener('click', () => { const s = getProfile().settings; s.soundOn = !s.soundOn; saveGameState(); renderOptionsModal(); });
$('optQaSkipToggle').addEventListener('click', () => { const s = getProfile().settings; s.qaSkip = (s.qaSkip === false); saveGameState(); renderOptionsModal(); });

$('optUnlockAllDexBtn').addEventListener('click', () => {
  const prof = getProfile();
  prof.starterChosen = true;
  POKEDEX.forEach(p => { prof.cards[p.id] = Math.max(1, prof.cards[p.id] || 0); });
  prof.points += 500;
  saveGameState();
  renderTopBar();
  renderLobby();
  renderDex();
  playSfx('fanfare');
  $('optionsModal').classList.remove('open');
  showScreen('dex');
  renderDex();
  showToast('🔓 300종 도감 전체 오픈 + 500P 지급 완료!', 'ok');
});
$('optResetDexBtn').addEventListener('click', () => {
  const prof = getProfile();
  prof.cards = { [prof.partnerId || 25]: 1 };
  prof.points = 0;
  prof.goldenGauge = 0;
  saveGameState();
  renderTopBar();
  renderLobby();
  renderDex();
  showToast('🔒 현재 프로필 도감·포인트를 초기화했어요.', 'warn');
});

// QA Quick Stage Skip Handlers
$('s1QaSkipBtn').addEventListener('click', qaSkipStage1);
$('battleQaSkipBtn').addEventListener('click', qaSkipBattleStage);

// =====================================================================
// GLOBAL EVENTS & BOOT
// =====================================================================
$('brandHomeBtn').addEventListener('click', () => {
  if (currentScreen === 'battle') saveResumeBattle();
  stopSpeech();
  showScreen('lobby');
  renderLobby();
});
$('childSwitchBtn').addEventListener('click', () => {
  if (currentScreen === 'battle') saveResumeBattle();
  stopSpeech();
  gameState.activeChild = gameState.activeChild === 'first' ? 'second' : 'first';
  saveGameState();
  playSfx('tap');
  computeLobbyWords();
  showScreen('lobby');
  renderLobby();
  checkStarterModal();
  showToast(`👤 ${getChildName()} 프로필로 전환했어요!`, 'ok');
});

document.querySelectorAll('.nav-btn').forEach(b => {
  b.addEventListener('click', () => {
    playSfx('tap');
    const nav = b.dataset.nav;
    showScreen(nav);
    if (nav === 'lobby') renderLobby();
    else if (nav === 'dex') renderDex();
    else if (nav === 'shop') renderShop();
  });
});

document.querySelectorAll('.src-tab').forEach(b => {
  b.addEventListener('click', () => {
    playSfx('tap');
    lobbySource = b.dataset.src;
    computeLobbyWords();
    renderLobby();
  });
});

$('lobbyChangePartnerBtn').addEventListener('click', () => { showScreen('dex'); renderDex(); });
$('partnerPreviewBox').addEventListener('click', () => { showScreen('dex'); renderDex(); });
$('lobbyCryBtn').addEventListener('click', () => playPokeCry(getProfile().partnerId));
$('startBattleBtn').addEventListener('click', () => {
  playSfx('tap');
  if (!lobbySelectedWords.length) computeLobbyWords();
  const dayCode = lobbySource === 'day' ? (dayGroups[lobbyDayIdx]?.dayCode || 'DAY 001') : '';
  startStage1(lobbySelectedWords, { sourceType: lobbySource, dayCode });
});
$('resumeBattleBtn').addEventListener('click', () => { playSfx('tap'); restoreResumeBattle(); });
$('discardResumeBtn').addEventListener('click', () => { clearResumeBattle(); renderLobby(); });

document.querySelectorAll('[data-dexf]').forEach(b => {
  b.addEventListener('click', () => { dexFilter = b.dataset.dexf; dexPage = 0; renderDex(); });
});
$('dexTypeSelect').addEventListener('change', e => { dexTypeFilter = e.target.value; dexPage = 0; renderDex(); });
$('dexPrevBtn').addEventListener('click', () => { dexPage--; renderDex(); });
$('dexNextBtn').addEventListener('click', () => { dexPage++; renderDex(); });
$('dexJumpPrevBtn').addEventListener('click', () => { dexPage = Math.max(0, dexPage - 5); renderDex(); });
$('dexJumpNextBtn').addEventListener('click', () => { dexPage += 5; renderDex(); });

// Back button guard during battle
try {
  history.replaceState({ pokeRoot: true }, '', location.href);
  history.pushState({ pokeGuard: true }, '', location.href);
  window.addEventListener('popstate', () => {
    if (currentScreen === 'battle' || currentScreen === 'stage1') {
      saveResumeBattle();
      try { history.pushState({ pokeGuard: true }, '', location.href); } catch (e) {}
      showToast('🛡️ 배틀 진행 중! 실수 방지를 위해 화면을 유지해요', 'warn');
    }
  });
} catch (e) {}

async function boot() {
  initBattle({
    getCurrentScreen: () => currentScreen,
    showScreen,
    showToast,
    onExitToLobby: () => {
      showScreen('lobby');
      renderLobby();
    },
    onVictory: completeBattleVictory
  });
  loadAllStorage();
  setStickerBase(wordCfg.stickerBase);
  await loadLocalStickers();
  await tryLoadCsvWords(wordCfg.csvUrl);
  const idx = dayGroups.findIndex(g => g.dayCode === wordCfg.dayCode);
  if (idx >= 0) lobbyDayIdx = idx;
  computeLobbyWords();
  syncQaButtons();
  renderLobby();
  checkStarterModal();
}

boot();
