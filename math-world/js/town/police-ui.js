/* =========================================================
 * js/town/police-ui.js · 3D 경찰서 수배 전단지 · 체포 결과 모달 · 상단 배지 · 방향 화살표 UI
 * - 네이티브 <dialog> showModal() 기반 접근성·포커스·백드롭 처리
 * ========================================================= */
import { ZONE_LABELS, POLICE_REWARD_CASH, getMonsterMeta } from './police-data.js?v=20261231c';

function esc(str) {
  return String(str == null ? '' : str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function renderStars(cleared, max) {
  let out = '';
  for (let i = 0; i < max; i++) {
    out += i < cleared ? '⭐' : '☆';
  }
  return out;
}

function bindLightDismissFallback(dialogEl) {
  if ('closedBy' in HTMLDialogElement.prototype) return;
  let pressedOutside = false;
  const isOutside = (e) => {
    const r = dialogEl.getBoundingClientRect();
    return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
  };
  dialogEl.addEventListener('pointerdown', (e) => {
    pressedOutside = isOutside(e);
  });
  dialogEl.addEventListener('pointerup', (e) => {
    if (pressedOutside && isOutside(e) && dialogEl.open) dialogEl.close('cancel');
  });
}

export class PoliceUIController {
  constructor() {
    this.hudEl = null;
    this.arrowEl = null;
    this.arrowCoreEl = null;
    this.dialogEl = null;
    this._onTravel = null;
    this._onDialogAction = null;
    this._onDialogDismiss = null;
  }

  _ensureHud() {
    if (this.hudEl && this.hudEl.parentNode) return this.hudEl;
    const shell = document.getElementById('game-shell') || document.body;
    const el = document.createElement('div');
    el.id = 'town-police-hud';
    el.className = 'mw-police-hud is-hidden';
    el.setAttribute('role', 'status');
    el.setAttribute('aria-live', 'polite');
    el.addEventListener('pointerdown', (e) => e.stopPropagation());
    el.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-police-travel]');
      if (btn) {
        e.stopPropagation();
        if (typeof this._onTravel === 'function') this._onTravel();
      }
    });
    shell.appendChild(el);
    this.hudEl = el;
    return el;
  }

  _ensureArrow() {
    if (this.arrowEl && this.arrowEl.parentNode) return this.arrowEl;
    const shell = document.getElementById('game-shell') || document.body;
    const el = document.createElement('div');
    el.id = 'town-police-arrow';
    el.className = 'mw-police-arrow is-hidden';
    el.setAttribute('aria-hidden', 'true');
    el.innerHTML = '<div class="mw-police-arrow-core"><div class="mw-police-arrow-tip"></div></div>';
    shell.appendChild(el);
    this.arrowEl = el;
    this.arrowCoreEl = el.querySelector('.mw-police-arrow-core');
    return el;
  }

  _ensureDialog() {
    if (this.dialogEl && this.dialogEl.parentNode) return this.dialogEl;
    const el = document.createElement('dialog');
    el.id = 'town-police-dialog';
    el.className = 'mw-police-dialog';
    el.setAttribute('closedby', 'any');
    el.setAttribute('aria-labelledby', 'police-modal-title');
    bindLightDismissFallback(el);

    el.addEventListener('pointerdown', (e) => e.stopPropagation());
    el.addEventListener('click', (e) => {
      const actBtn = e.target.closest('[data-police-act]');
      if (!actBtn) return;
      e.stopPropagation();
      const act = actBtn.getAttribute('data-police-act');
      if (el.open) el.close(act || 'close');
    });
    el.addEventListener('close', () => {
      const val = el.returnValue || '';
      el.returnValue = '';
      if (val && val !== 'cancel' && val !== 'close') {
        if (typeof this._onDialogAction === 'function') this._onDialogAction(val);
      } else if (typeof this._onDialogDismiss === 'function') {
        this._onDialogDismiss();
      }
    });

    document.body.appendChild(el);
    this.dialogEl = el;
    return el;
  }

  updateTopBadge({ visible, caseZone, currentZone, onTravel }) {
    const hud = this._ensureHud();
    this._onTravel = onTravel || null;
    if (!visible || !caseZone) {
      hud.classList.add('is-hidden');
      return;
    }
    const zoneName = ZONE_LABELS[caseZone] || '우리 마을';
    const needTravel = currentZone !== caseZone;
    const travelHtml = needTravel
      ? '<button type="button" class="mw-police-travel-btn" data-police-travel="1">' +
        (caseZone === 'hub' ? '🚀 섬으로' : '🚀 마을로') + '</button>'
      : '';
    hud.innerHTML =
      '<span class="mw-police-siren-dot" aria-hidden="true"></span>' +
      '<span class="mw-police-hud-text">🚨 범인 찾는 중 · ' + esc(zoneName) + '</span>' +
      travelHtml;
    hud.classList.remove('is-hidden');
  }

  updateEdgeArrow({ visible, x, y, angleDeg, blinkSec }) {
    const el = this._ensureArrow();
    if (!visible) {
      el.classList.add('is-hidden');
      return;
    }
    el.classList.remove('is-hidden');
    el.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0) rotate(' + angleDeg.toFixed(1) + 'deg)';
    if (this.arrowCoreEl) {
      this.arrowCoreEl.style.setProperty('--arrow-blink', blinkSec.toFixed(2) + 's');
    }
  }

  hideAllOverlay() {
    if (this.hudEl) this.hudEl.classList.add('is-hidden');
    if (this.arrowEl) this.arrowEl.classList.add('is-hidden');
  }

  isDialogOpen() {
    return !!(this.dialogEl && this.dialogEl.open);
  }

  closeDialog() {
    if (this.dialogEl && this.dialogEl.open) {
      this.dialogEl.close('cancel');
      return true;
    }
    return false;
  }

  openWantedModal({ caseData, daily, isContinuing, onAction, onDismiss }) {
    const dialog = this._ensureDialog();
    this._onDialogAction = onAction || null;
    this._onDialogDismiss = onDismiss || null;

    const cleared = daily ? daily.cleared : 0;
    const max = daily ? daily.max : 5;
    const remaining = daily ? daily.remaining : 5;
    const starsHtml = renderStars(cleared, max);

    if (remaining <= 0 && !isContinuing) {
      dialog.innerHTML =
        '<div class="mw-police-card is-success">' +
          '<button type="button" class="mw-police-close" data-police-act="close" aria-label="닫기">✕</button>' +
          '<div class="mw-police-banner">🚓 우리 마을 경찰서</div>' +
          '<h1 class="mw-police-title" id="police-modal-title">오늘 임무 완료!</h1>' +
          '<div class="mw-police-daily-row">' +
            '<span class="mw-police-stars">' + starsHtml + '</span>' +
            '<span>🚨 ' + cleared + ' / ' + max + '</span>' +
          '</div>' +
          '<div class="mw-police-peace">✨ 오늘 마을은 아주 평화로워요!<br/>내일 또 출동해요!</div>' +
          '<div class="mw-police-actions">' +
            '<button type="button" class="mw-police-btn is-primary" data-police-act="close" autofocus>👍 알겠어요</button>' +
          '</div>' +
        '</div>';
    } else {
      const meta = getMonsterMeta(caseData.monsterId);
      const zoneName = ZONE_LABELS[caseData.zone] || '우리 마을';
      const isHub = caseData.zone === 'hub';
      const dispatchLabel = isHub
        ? '🏝️ 섬으로 출동!'
        : (isContinuing ? '🚨 계속 수색하기' : '🚨 출동하기');
      const btnCls = isHub ? 'is-hub' : 'is-primary';

      dialog.innerHTML =
        '<div class="mw-police-card">' +
          '<button type="button" class="mw-police-close" data-police-act="close" aria-label="닫기">✕</button>' +
          '<div class="mw-police-banner">🚨 수배 전단지</div>' +
          '<h1 class="mw-police-title" id="police-modal-title">' + (isContinuing ? '범인을 찾는 중이에요!' : '범인을 잡아 주세요!') + '</h1>' +
          '<div class="mw-police-wanted-box">' +
            '<div class="mw-police-avatar" style="background:linear-gradient(135deg,' + esc(meta.color) + ',' + esc(meta.accent) + ');">👾</div>' +
            '<div class="mw-police-name">' + esc(caseData.monsterName) + '</div>' +
            '<div class="mw-police-speech">“' + esc(caseData.crimeText) + '”</div>' +
            '<div class="mw-police-zone-pill' + (isHub ? ' is-hub' : '') + '">📍 ' + esc(zoneName) + '</div>' +
          '</div>' +
          '<div class="mw-police-daily-row">' +
            '<span class="mw-police-stars">' + starsHtml + '</span>' +
            '<span>🚨 남은 횟수 ' + remaining + ' / ' + max + '</span>' +
          '</div>' +
          '<div class="mw-police-actions">' +
            '<button type="button" class="mw-police-btn ' + btnCls + '" data-police-act="dispatch" autofocus>' + dispatchLabel + '</button>' +
          '</div>' +
        '</div>';
    }

    if (!dialog.open) dialog.showModal();
  }

  openCaptureResultModal({ monsterName, daily, onAction, onDismiss }) {
    const dialog = this._ensureDialog();
    this._onDialogAction = onAction || null;
    this._onDialogDismiss = onDismiss || null;

    const cleared = daily ? daily.cleared : 1;
    const max = daily ? daily.max : 5;
    const starsHtml = renderStars(cleared, max);

    dialog.innerHTML =
      '<div class="mw-police-card is-success">' +
        '<button type="button" class="mw-police-close" data-police-act="keep-playing" aria-label="닫기">✕</button>' +
        '<div class="mw-police-banner">🚓 체포 완료!</div>' +
        '<h1 class="mw-police-title" id="police-modal-title">🎉 ' + esc(monsterName) + ' 검거!</h1>' +
        '<div class="mw-police-reward">💰 +' + POLICE_REWARD_CASH + 'C 보상 획득!</div>' +
        '<div class="mw-police-daily-row">' +
          '<span class="mw-police-stars">' + starsHtml + '</span>' +
          '<span>오늘 체포 ' + cleared + ' / ' + max + '</span>' +
        '</div>' +
        '<div class="mw-police-actions">' +
          '<button type="button" class="mw-police-btn is-primary" data-police-act="go-station" autofocus>🚓 경찰서로</button>' +
          '<button type="button" class="mw-police-btn is-secondary" data-police-act="keep-playing">계속 놀기</button>' +
        '</div>' +
      '</div>';

    if (!dialog.open) dialog.showModal();
  }

  dispose() {
    this.closeDialog();
    if (this.hudEl && this.hudEl.parentNode) this.hudEl.parentNode.removeChild(this.hudEl);
    if (this.arrowEl && this.arrowEl.parentNode) this.arrowEl.parentNode.removeChild(this.arrowEl);
    if (this.dialogEl && this.dialogEl.parentNode) this.dialogEl.parentNode.removeChild(this.dialogEl);
    this.hudEl = null;
    this.arrowEl = null;
    this.arrowCoreEl = null;
    this.dialogEl = null;
  }
}
