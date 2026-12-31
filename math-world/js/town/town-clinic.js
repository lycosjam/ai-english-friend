/* =========================================================
 * js/town/town-clinic.js · 3D 직업 마을 병원 진료 루프 & UI 컨트롤러 (ESM)
 * - 3D 실내 무대 전환 · 랜덤 환자/증상 출제 · quiz-unified 1문제(subject:'math') 연동
 * - 정답: 산 던전 1문제 동일 캐쉬 지급 + 성공 코믹 연출 / 오답: 0원(차감 없음) + 실패 코믹 연출
 * - 미취학 아동 단순화: TTS·EXP·직급·레벨업·일일보너스·횟수제한·의사수첩·캐쉬차감 없음
 * ========================================================= */
import { ClinicIndoorStage } from './clinic-stage.js?v=20261231b';
import { pickRandomPatient } from './clinic-patients.js?v=20261231b';
import { pickRandomSymptom } from './clinic-fx.js?v=20261231b';

const WorldApp = (window.WorldApp = window.WorldApp || {});

let stage = null;
let uiEl = null;
let isOpenFlag = false;
let phase = 'idle'; // 'idle' | 'quiz' | 'animating' | 'result_ok' | 'result_fail'
let currentPatient = null;
let currentSymptom = null;
let lastPatientKey = null;
let lastSymptomId = null;
let lastEarnedCash = 0;
let quizBusy = false;
let sessionToken = 0;
let coinTimer = null;

function esc(str) {
  return String(str == null ? '' : str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function getAppCtx() {
  return WorldApp._appCtx || {};
}

function getCurrentHeroId() {
  try {
    if (WorldApp.state && typeof WorldApp.state.get === 'function') {
      const eq = WorldApp.state.get().equipped;
      if (eq && eq.heroId) return eq.heroId;
    }
  } catch (_) {}
  return 'apollo_kid';
}

function playSfx(kind) {
  try {
    const muted = !!(WorldApp.state && WorldApp.state.get && WorldApp.state.get().settings && WorldApp.state.get().settings.muted);
    if (muted) return;
    if (kind === 'success') {
      if (window.MathBank && window.MathBank.sound) {
        window.MathBank.sound.playCorrect();
        if (window.MathBank.sound.burstConfetti) window.MathBank.sound.burstConfetti(26);
      }
    } else if (kind === 'fail') {
      if (window.MythRPG && window.MythRPG.audio && window.MythRPG.audio.playGentleWrong) {
        window.MythRPG.audio.playGentleWrong();
      } else if (window.MathBank && window.MathBank.sound) {
        window.MathBank.sound.playWrong();
      }
    } else if (window.MathBank && window.MathBank.sound) {
      window.MathBank.sound.playPop();
    }
  } catch (_) {}
}

function ensureUI() {
  if (uiEl && uiEl.parentNode) return uiEl;
  const shell = document.getElementById('game-shell') || document.body;
  let el = document.getElementById('town-clinic-ui');
  if (!el) {
    el = document.createElement('div');
    el.id = 'town-clinic-ui';
    el.className = 'town-clinic-ui';
    shell.appendChild(el);
  }
  uiEl = el;
  return el;
}

function getBubbleContent() {
  if (!currentSymptom) return { emoji: '🏥', text: '진료를 시작해요!', cls: 'is-idle' };
  if (phase === 'result_ok' || (phase === 'animating' && lastEarnedCash > 0)) {
    return {
      emoji: currentSymptom.successEmoji,
      text: currentSymptom.successText,
      cls: 'is-ok'
    };
  }
  if (phase === 'result_fail' || (phase === 'animating' && lastEarnedCash === 0)) {
    return {
      emoji: currentSymptom.failEmoji,
      text: currentSymptom.failText,
      cls: 'is-fail'
    };
  }
  return {
    emoji: currentSymptom.emoji,
    text: currentSymptom.idleText,
    cls: 'is-idle'
  };
}

function renderUI() {
  if (!isOpenFlag || !uiEl) return;
  const pName = currentPatient ? currentPatient.name : '친구';
  const sEmoji = currentSymptom ? currentSymptom.emoji : '🏥';
  const bubble = getBubbleContent();
  const isAnim = phase === 'animating' || phase === 'quiz';

  let primaryBtnHtml = '';
  if (phase === 'result_ok') {
    primaryBtnHtml = '<button type="button" class="clinic-btn is-next" data-clinic-act="next"><span>➡️</span><span>다음 환자</span></button>';
  } else if (phase === 'result_fail') {
    primaryBtnHtml = '<button type="button" class="clinic-btn is-retry" data-clinic-act="retry"><span>🔄</span><span>다시 치료하기</span></button>';
  } else {
    primaryBtnHtml = '<button type="button" class="clinic-btn is-treat" data-clinic-act="treat"' + (isAnim ? ' disabled' : '') + '><span>💉</span><span>치료하기</span></button>';
  }

  const coinBadgeHtml = (lastEarnedCash > 0 && (phase === 'animating' || phase === 'result_ok'))
    ? '<div class="clinic-coin-pop" role="status" aria-live="polite">💰 +' + lastEarnedCash + 'C 획득!</div>'
    : '';

  uiEl.innerHTML =
    '<div class="clinic-top-bar">' +
      '<div class="clinic-patient-pill">' + sEmoji + ' ' + esc(pName) + ' 환자</div>' +
    '</div>' +
    '<div class="clinic-stage-hud">' +
      coinBadgeHtml +
      '<div class="clinic-bubble ' + bubble.cls + '" role="status" aria-live="polite">' +
        '<span class="clinic-bubble-emoji" aria-hidden="true">' + bubble.emoji + '</span>' +
        '<span class="clinic-bubble-text">' + esc(bubble.text) + '</span>' +
      '</div>' +
    '</div>' +
    '<div class="clinic-bottom-bar">' +
      primaryBtnHtml +
      '<button type="button" class="clinic-btn is-exit" data-clinic-act="exit"' + (phase === 'quiz' ? ' disabled' : '') + '><span>🏘️</span><span>마을로</span></button>' +
    '</div>';
}

function spawnNextPatient() {
  const heroId = getCurrentHeroId();
  currentPatient = pickRandomPatient(heroId, lastPatientKey);
  currentSymptom = pickRandomSymptom(lastSymptomId);
  lastPatientKey = currentPatient.key;
  lastSymptomId = currentSymptom.id;
  lastEarnedCash = 0;
  phase = 'idle';
  if (stage) stage.setPatient(currentPatient, currentSymptom);
  renderUI();
}

function startTreatmentQuiz(isRetry) {
  if (!isOpenFlag || quizBusy) return;
  if (!WorldApp.quiz || typeof WorldApp.quiz.openSingleQuestion !== 'function') {
    const c = getAppCtx();
    if (c.showToast) c.showToast('⚠️ 퀴즈 모듈을 준비 중이에요!');
    return;
  }

  quizBusy = true;
  lastEarnedCash = 0;
  if (isRetry && stage && currentSymptom) {
    stage.resetSymptomIdle(currentSymptom);
  }
  phase = 'quiz';
  renderUI();
  if (stage) stage.setPaused(true);

  const token = sessionToken;
  WorldApp.quiz.openSingleQuestion({
    subject: 'math',
    title: '🏥 치료 문제 (1 / 1)',
    silent: true,
    isStale: function () { return !isOpenFlag || token !== sessionToken; },
    onResult: function (isCorrect, info) {
      quizBusy = false;
      if (!isOpenFlag || token !== sessionToken) return;
      if (stage) stage.setPaused(false);

      if (isCorrect) {
        const baseCash = Number(info && info.cashReward) || (info && info.question && info.question.kind === 'unit' ? 10 : 5);
        const reward = (WorldApp.state && WorldApp.state.calcQuestionCash)
          ? WorldApp.state.calcQuestionCash(baseCash)
          : { total: baseCash };
        if (WorldApp.state && WorldApp.state.addCash) WorldApp.state.addCash(reward.total);
        lastEarnedCash = reward.total;
        phase = 'animating';
        playSfx('success');
        const c = getAppCtx();
        if (c.syncHUD) c.syncHUD();
        if (c.showToast) c.showToast('💰 +' + reward.total + ' 캐쉬 획득!');
        renderUI();
        if (stage) {
          stage.playOutcome(true, function () {
            if (!isOpenFlag || token !== sessionToken) return;
            phase = 'result_ok';
            renderUI();
          });
        } else {
          phase = 'result_ok';
          renderUI();
        }
      } else {
        lastEarnedCash = 0;
        phase = 'animating';
        playSfx('fail');
        renderUI();
        if (stage) {
          stage.playOutcome(false, function () {
            if (!isOpenFlag || token !== sessionToken) return;
            phase = 'result_fail';
            renderUI();
          });
        } else {
          phase = 'result_fail';
          renderUI();
        }
      }
    },
    onCancel: function () {
      quizBusy = false;
      if (!isOpenFlag || token !== sessionToken) return;
      if (stage) stage.setPaused(false);
      phase = 'idle';
      renderUI();
    }
  });
}

function onClinicClick(e) {
  const btn = e.target.closest('[data-clinic-act]');
  if (!btn || btn.disabled) return;
  e.stopPropagation();
  const act = btn.getAttribute('data-clinic-act');
  if (act === 'treat') {
    playSfx('pop');
    startTreatmentQuiz(false);
  } else if (act === 'retry') {
    playSfx('pop');
    startTreatmentQuiz(true);
  } else if (act === 'next') {
    playSfx('pop');
    spawnNextPatient();
  } else if (act === 'exit') {
    playSfx('pop');
    exit();
  }
}

function stopPointerLeak(e) {
  if (e.target.closest('.clinic-btn')) e.stopPropagation();
}

function enter(target, passedEngine) {
  if (isOpenFlag) return;
  const c = getAppCtx();
  const engine = passedEngine || c.engine;
  if (!engine) return;

  if (c.closeWeaponDrawer) c.closeWeaponDrawer();
  if (c.resetJoystick) c.resetJoystick();

  sessionToken += 1;
  isOpenFlag = true;
  quizBusy = false;
  lastEarnedCash = 0;
  phase = 'idle';

  const returnPos = (target && Number.isFinite(target.x) && Number.isFinite(target.z))
    ? { x: target.x, y: 0, z: target.z }
    : { x: engine.playerPivot.position.x, y: 0, z: engine.playerPivot.position.z };

  const shell = document.getElementById('game-shell');
  if (shell) shell.classList.add('is-town-clinic');
  if (WorldApp.townPolice && typeof WorldApp.townPolice.syncZone === 'function') {
    WorldApp.townPolice.syncZone('clinic', engine);
  }

  stage = new ClinicIndoorStage(engine, { returnPos });

  const el = ensureUI();
  el.classList.remove('is-hidden');
  el.removeEventListener('click', onClinicClick);
  el.removeEventListener('pointerdown', stopPointerLeak);
  el.addEventListener('click', onClinicClick);
  el.addEventListener('pointerdown', stopPointerLeak);

  spawnNextPatient();
  playSfx('pop');
}

function cleanupInternal(restoreToTown) {
  if (!isOpenFlag && !stage) return;
  sessionToken += 1;
  isOpenFlag = false;
  quizBusy = false;
  phase = 'idle';
  lastEarnedCash = 0;
  if (coinTimer) { clearTimeout(coinTimer); coinTimer = null; }

  const shell = document.getElementById('game-shell');
  if (shell) shell.classList.remove('is-town-clinic');

  if (uiEl) {
    uiEl.removeEventListener('click', onClinicClick);
    uiEl.removeEventListener('pointerdown', stopPointerLeak);
    uiEl.innerHTML = '';
    uiEl.classList.add('is-hidden');
  }

  if (stage) {
    const ref = stage;
    stage = null;
    ref.dispose(restoreToTown);
  }
}

function exit() {
  cleanupInternal(true);
  const c = getAppCtx();
  if (WorldApp.townPolice && typeof WorldApp.townPolice.syncZone === 'function') {
    WorldApp.townPolice.syncZone('town', c.engine);
  }
  if (c.syncHUD) c.syncHUD();
}

function forceClose() {
  cleanupInternal(false);
}

WorldApp.townClinic = {
  enter,
  exit,
  forceClose,
  isOpen: () => isOpenFlag
};
