/* =========================================================
   js/pokemon-battle.js · 풀스크린 3D 스타디움 배틀(4·6스텝 + 회심의 일격 + 몬스터볼 포획) ESM 퍼사드
   - 열쇠 스텝(1·5·3스텝), 알파벳 SVG 경로, 효과음, 배틀 스텝 UI는 js/pokemon/* 로 분리됨
   - WorldApp.pokemonBattle 공개 인터페이스 100% 유지
   ========================================================= */
import {
  getDex,
  getModalRoot,
  bindTouchSpeak,
  openKeyStep1Modal,
  openKeyStep5Modal,
  openKeyStep3TraceModal
} from './pokemon/key-steps.js?v=20261207f';
import { createBattleSteps } from './pokemon/battle-steps.js?v=20261230a';

const WorldApp = (window.WorldApp = window.WorldApp || {});

export { openKeyStep1Modal, openKeyStep5Modal, openKeyStep3TraceModal };

/* ===================== 풀스크린 3D 스타디움 포켓몬 배틀 ===================== */
export function openPokeballBattleModal(cycle, callbacks = {}) {
  const dex = getDex();
  const opts = cycle || {};
  const cbs = (callbacks && Object.keys(callbacks).length > 0) ? callbacks : opts;
  const engine = opts.engine || cbs.engine || null;
  const onProgressSaved = cbs.onProgressSaved || cbs.onProgressSave || (() => {});
  const onBattleCleared = cbs.onBattleCleared || (() => {});
  const onPartnerChanged = cbs.onPartnerChanged || (() => {});
  const onExitMidway = cbs.onExitMidway || cbs.onExit || (() => {});
  const onNextCycle = cbs.onNextCycle || cbs.onNextWord || (() => {});

  const pkState = WorldApp.state.getPokemonState();
  const partnerId = opts.partnerId || pkState.partnerId || 25;
  const enemyId = opts.wildId || opts.enemyId || 25;
  const partner = dex.getPokemonById(partnerId);
  const enemy = dex.getPokemonById(enemyId);
  const partnerType = dex.getTypeMeta(partner.type);
  const enemyType = dex.getTypeMeta(enemy.type);
  const partnerEl = dex.getElementColor ? dex.getElementColor(partner.type) : { hex: partnerType.color };
  const enemyEl = dex.getElementColor ? dex.getElementColor(enemy.type) : { hex: enemyType.color };
  const enemyIsBoss = dex.isBossPokemon ? dex.isBossPokemon(enemy) : (enemy.stage >= 2 || enemy.rarity === 'EX');
  const enemyStageBadge = enemy.rarity === 'EX'
    ? 'EX 보스'
    : (enemyIsBoss ? '👑 보스' : (dex.getEvoStageLabel ? dex.getEvoStageLabel(enemy) : '1단계'));
  const enemyLv = enemy.rarity === 'EX' ? 50 : (enemy.rarity === 'SR' ? 36 : (enemy.rarity === 'R' ? 22 : 12));
  const partnerLv = partner.rarity === 'EX' ? 50 : (partner.rarity === 'SR' ? 38 : (partner.rarity === 'R' ? 24 : 15));

  const wordObj = opts.wordObj || opts.word;
  const cleanEn = dex.cleanWordText(wordObj && wordObj.word ? wordObj.word : '');
  const prog = Object.assign({ step4Done: false, step6Done: false, cleared: false }, opts.battleProgress || {});

  const root = getModalRoot();
  let phase = prog.step6Done ? 'crit_choice' : (prog.step4Done ? 'step6' : 'step4');
  let enemyHp = prog.step6Done ? 10 : (prog.step4Done ? 45 : 100);
  let closed = false;
  let capturing = false;
  let stepsApi = null;

  if (engine && engine.enterPokemonBattleArena) {
    engine.enterPokemonBattleArena({
      partnerId,
      enemyId,
      partnerType: partner.type,
      enemyType: enemy.type,
      isBoss: enemyIsBoss
    });
  }

  function hpColorClass(pct) {
    if (pct <= 20) return 'is-low';
    if (pct <= 50) return 'is-mid';
    return 'is-high';
  }

  function closeAndDispose(cb) {
    if (closed) return;
    closed = true;
    if (stepsApi && stepsApi.cleanupActiveMic) stepsApi.cleanupActiveMic();
    if (dex.stopSpeech) dex.stopSpeech();
    root.innerHTML = '';
    if (engine && engine.exitPokemonBattleArena) {
      engine.exitPokemonBattleArena();
    }
    if (typeof cb === 'function') cb();
  }

  root.innerHTML =
    '<div class="pk-battle-fullscreen" role="dialog" aria-modal="true" aria-label="포켓몬 풀스크린 3D 스타디움 배틀">' +
      '<div class="pk-battle-stage-zone">' +
        '<div class="pk-battle-topbar">' +
          '<div class="pk-battle-hud">' +
            '<div class="pk-hud-plate is-enemy' + (enemyIsBoss ? ' is-boss' : '') + '">' +
              '<div class="pk-hud-plate-inner">' +
                '<div class="pk-hud-meta">' +
                  '<span class="pk-hud-badge is-enemy">' + enemyStageBadge + '</span>' +
                  '<span class="pk-hud-lv">Lv.' + enemyLv + '</span>' +
                  '<span class="pk-hud-type-pill" style="background:' + enemyEl.hex + ';">' + enemyType.icon + ' ' + enemyType.ko + '</span>' +
                '</div>' +
                '<div class="pk-hud-name-row">' +
                  '<button type="button" class="pk-hud-name" data-speak-ko="' + enemy.ko + '">' + enemy.ko + '</button>' +
                  '<span class="pk-hud-hp-num" id="pk-enemy-hp-num">' + enemyHp + '/100</span>' +
                '</div>' +
                '<div class="pk-dual-hp">' +
                  '<span class="pk-hp-tag">HP</span>' +
                  '<div class="pk-hp-track">' +
                    '<div class="pk-hp-trail" id="pk-enemy-hp-trail" style="width:' + enemyHp + '%;"></div>' +
                    '<div class="pk-hp-fill ' + hpColorClass(enemyHp) + '" id="pk-enemy-hp" style="width:' + enemyHp + '%;"></div>' +
                  '</div>' +
                '</div>' +
              '</div>' +
            '</div>' +
            '<div class="pk-hud-plate is-ally">' +
              '<div class="pk-hud-plate-inner">' +
                '<div class="pk-hud-meta">' +
                  '<span class="pk-hud-badge is-ally">파트너</span>' +
                  '<span class="pk-hud-lv">Lv.' + partnerLv + '</span>' +
                  '<span class="pk-hud-type-pill" style="background:' + partnerEl.hex + ';">' + partnerType.icon + ' ' + partnerType.ko + '</span>' +
                '</div>' +
                '<div class="pk-hud-name-row">' +
                  '<button type="button" class="pk-hud-name" data-speak-ko="' + partner.ko + '">' + partner.ko + '</button>' +
                  '<span class="pk-hud-hp-num">100/100</span>' +
                '</div>' +
                '<div class="pk-dual-hp">' +
                  '<span class="pk-hp-tag">HP</span>' +
                  '<div class="pk-hp-track">' +
                    '<div class="pk-hp-trail" style="width:100%;"></div>' +
                    '<div class="pk-hp-fill is-high" style="width:100%;"></div>' +
                  '</div>' +
                '</div>' +
              '</div>' +
            '</div>' +
          '</div>' +
          '<button type="button" class="pk-battle-exit-btn" id="pk-btl-close" title="잠시 나가기 (진행 저장)">✕ 나가기</button>' +
        '</div>' +
        '<div class="pk-dmg-layer" id="pk-dmg-layer"></div>' +
        '<div class="pk-capture-banner is-hidden" id="pk-capture-banner"></div>' +
        '<div class="pk-stage-steps" id="pk-stage-steps" aria-label="배틀 진행 단계">' +
          '<span class="pk-stage-step" data-step="step4" title="배틀 1단계">⚔️<span>1단계</span></span>' +
          '<span class="pk-stage-step-sep">›</span>' +
          '<span class="pk-stage-step" data-step="step6" title="배틀 2단계">📖<span>2단계</span></span>' +
          '<span class="pk-stage-step-sep">›</span>' +
          '<span class="pk-stage-step" data-step="crit" title="회심의 일격">⚡<span>회심</span></span>' +
        '</div>' +
      '</div>' +
      '<div class="pk-battle-glass-dock" id="pk-battle-panel"></div>' +
    '</div>';

  bindTouchSpeak(root);
  dex.playPokeCrySafe(enemyId);

  function updateStageSteps(cur) {
    const order = ['step4', 'step6', 'crit'];
    const activeIdx = cur === 'step4' ? 0 : (cur === 'step6' ? 1 : 2);
    root.querySelectorAll('.pk-stage-step').forEach((el) => {
      const st = el.getAttribute('data-step');
      const idx = order.indexOf(st);
      el.classList.toggle('is-active', idx === activeIdx);
      el.classList.toggle('is-done', idx >= 0 && idx < activeIdx);
    });
  }

  document.getElementById('pk-btl-close').addEventListener('click', () => {
    if (capturing) return;
    closeAndDispose(() => onExitMidway(prog));
  });

  function updateHpBar(val) {
    enemyHp = Math.max(0, Math.min(100, val));
    const fill = document.getElementById('pk-enemy-hp');
    const trail = document.getElementById('pk-enemy-hp-trail');
    const num = document.getElementById('pk-enemy-hp-num');
    if (fill) {
      fill.style.width = enemyHp + '%';
      fill.className = 'pk-hp-fill ' + hpColorClass(enemyHp);
    }
    if (trail) {
      setTimeout(() => {
        if (trail) trail.style.width = enemyHp + '%';
      }, 240);
    }
    if (num) num.textContent = enemyHp + '/100';
  }

  function spawnFloatingDamage(screenPos, text, isCritical) {
    const layer = document.getElementById('pk-dmg-layer');
    if (!layer) return;
    const x = screenPos && Number.isFinite(screenPos.x) ? screenPos.x : window.innerWidth * 0.68;
    const y = screenPos && Number.isFinite(screenPos.y) ? screenPos.y : window.innerHeight * 0.25;
    const el = document.createElement('div');
    el.className = 'pk-dmg-pop' + (isCritical ? ' is-crit' : '');
    el.textContent = text;
    el.style.left = Math.max(54, Math.min(window.innerWidth - 54, x)) + 'px';
    el.style.top = Math.max(88, Math.min(window.innerHeight * 0.50, y)) + 'px';
    layer.appendChild(el);

    if (window.gsap) {
      window.gsap.fromTo(
        el,
        { scale: isCritical ? 0.35 : 0.55, y: 12, opacity: 0 },
        {
          scale: isCritical ? 1.18 : 1.0,
          y: -46,
          opacity: 1,
          duration: 0.34,
          ease: 'back.out(2.0)',
          onComplete: () => {
            window.gsap.to(el, {
              y: -86,
              opacity: 0,
              duration: 0.65,
              delay: 0.28,
              ease: 'power2.in',
              onComplete: () => { if (el.parentNode) el.parentNode.removeChild(el); }
            });
          }
        }
      );
    } else {
      setTimeout(() => { if (el.parentNode) el.parentNode.removeChild(el); }, 1100);
    }
  }

  function setCaptureBanner(msg) {
    const b = document.getElementById('pk-capture-banner');
    if (!b) return;
    if (!msg) {
      b.classList.add('is-hidden');
      return;
    }
    b.textContent = msg;
    b.classList.remove('is-hidden');
    if (window.gsap) {
      window.gsap.fromTo(b, { scale: 0.82, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.24, ease: 'back.out(1.7)' });
    }
  }

  stepsApi = createBattleSteps({
    dex,
    engine,
    root,
    partner,
    enemy,
    enemyId,
    wordObj,
    cleanEn,
    prog,
    onProgressSaved,
    onBattleCleared,
    onPartnerChanged,
    onExitMidway,
    onNextCycle,
    isClosed: () => closed,
    isCapturing: () => capturing,
    setCapturing: (v) => { capturing = !!v; },
    setPhase: (p) => { phase = p; },
    updateStageSteps,
    updateHpBar,
    spawnFloatingDamage,
    setCaptureBanner,
    closeAndDispose
  });

  if (phase === 'step4') stepsApi.renderStep4();
  else if (phase === 'step6') stepsApi.renderStep6();
  else stepsApi.renderCritChoice();
}

WorldApp.pokemonBattle = {
  openKeyStep1Modal,
  openKeyStep5Modal,
  openKeyStep3TraceModal,
  openPokeballBattleModal
};
