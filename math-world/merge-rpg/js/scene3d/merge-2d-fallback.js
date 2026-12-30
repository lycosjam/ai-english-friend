/**
 * merge-rpg/js/scene3d/merge-2d-fallback.js
 * WebGL 미지원/초기화 실패 시 Canvas 2D 전장 렌더러 및 2D 포인터 입력 폴백 모듈
 */
import { BOARD_SLOTS, getTierInfo } from '../data/merge-config.js?v=20261228b';
import { Merge3DFx } from './merge-3d-fx.js?v=20261214a';

export function worldTo2D(wx, wz) {
  return { x: 220 + wx * 62, y: 175 + wz * 42 };
}

export function initStageFallback2D(stage) {
  const cvs = document.createElement('canvas');
  cvs.width = 440;
  cvs.height = 360;
  cvs.className = 'mrg-fallback-canvas';
  stage.container.appendChild(cvs);
  stage.fallbackCanvas = cvs;
  stage.fallbackCtx = cvs.getContext('2d');
  stage.fx = new Merge3DFx(null, null, stage.overlayLayer);

  let drag2D = null;
  const toPt = (e) => {
    const rect = cvs.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * cvs.width,
      y: ((e.clientY - rect.top) / rect.height) * cvs.height
    };
  };
  const hitSlot = (px, py) => {
    let best = -1;
    let bestD = 32;
    BOARD_SLOTS.forEach((sl) => {
      const p = stage._worldTo2D(sl.x, sl.z);
      const d = Math.hypot(px - p.x, py - p.y);
      if (d < bestD) { bestD = d; best = sl.idx; }
    });
    return best;
  };

  stage._cancelFallbackDrag = () => {
    drag2D = null;
  };

  stage._onFallbackPointerDown = (e) => {
    if (stage._inBattle || !stage._stateRef) return;
    const pt = toPt(e);
    const idx = hitSlot(pt.x, pt.y);
    if (idx >= 0 && stage._stateRef.board[idx]) {
      drag2D = { fromIdx: idx, startX: e.clientX, startY: e.clientY };
    } else if (stage.cb.onClearSelection) {
      stage.cb.onClearSelection();
    }
  };
  stage._onFallbackPointerUp = (e) => {
    if (!drag2D || stage._inBattle) { drag2D = null; return; }
    const pt = toPt(e);
    const toIdx = hitSlot(pt.x, pt.y);
    const { fromIdx, startX, startY } = drag2D;
    drag2D = null;
    const moved = Math.hypot(e.clientX - startX, e.clientY - startY) > 8;
    if (moved && stage.cb.isPointOverTrash && stage.cb.isPointOverTrash(e.clientX, e.clientY)) {
      if (stage.cb.onDropTrash) stage.cb.onDropTrash(fromIdx);
    } else if (moved && toIdx >= 0 && toIdx !== fromIdx && stage.cb.onDropSlot) {
      stage.cb.onDropSlot(fromIdx, toIdx);
    } else if (!moved && stage.cb.onSelectSlot) {
      stage.cb.onSelectSlot(fromIdx);
    }
  };
  stage._onFallbackPointerCancel = () => {
    drag2D = null;
  };

  cvs.addEventListener('pointerdown', stage._onFallbackPointerDown);
  cvs.addEventListener('pointerup', stage._onFallbackPointerUp);
  cvs.addEventListener('pointercancel', stage._onFallbackPointerCancel);
}

export function unbindStageFallback2D(stage) {
  if (stage._cancelFallbackDrag) {
    stage._cancelFallbackDrag();
    stage._cancelFallbackDrag = null;
  }
  if (stage.fallbackCanvas) {
    if (stage._onFallbackPointerDown) {
      stage.fallbackCanvas.removeEventListener('pointerdown', stage._onFallbackPointerDown);
    }
    if (stage._onFallbackPointerUp) {
      stage.fallbackCanvas.removeEventListener('pointerup', stage._onFallbackPointerUp);
    }
    if (stage._onFallbackPointerCancel) {
      stage.fallbackCanvas.removeEventListener('pointercancel', stage._onFallbackPointerCancel);
    }
  }
  stage._onFallbackPointerDown = null;
  stage._onFallbackPointerUp = null;
  stage._onFallbackPointerCancel = null;
}

export function renderStageFallback2D(stage, dt) {
  const ctx = stage.fallbackCtx;
  if (!ctx) return;
  if (stage.fx) stage.fx.update(dt);
  const w = stage.fallbackCanvas.width;
  const h = stage.fallbackCanvas.height;
  ctx.clearRect(0, 0, w, h);

  const g = ctx.createLinearGradient(0, 0, 0, h);
  if (stage.isBoss) {
    g.addColorStop(0, '#581c87');
    g.addColorStop(0.5, '#ea580c');
    g.addColorStop(1, '#92400e');
  } else {
    g.addColorStop(0, '#0ea5e9');
    g.addColorStop(0.45, '#e0f2fe');
    g.addColorStop(1, '#fffbeb');
  }
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);

  if (!stage._inBattle) {
    BOARD_SLOTS.forEach((sl) => {
      const pt = stage._worldTo2D(sl.x, sl.z);
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      ctx.strokeStyle = '#d97706';
      ctx.lineWidth = 2;
      ctx.fillRect(pt.x - 24, pt.y - 16, 48, 32);
      ctx.strokeRect(pt.x - 24, pt.y - 16, 48, 32);
    });
  }

  const allies = stage._inBattle && stage._simRef ? stage._simRef.allies : (
    stage._stateRef
      ? stage._stateRef.board.map((u, i) => (u ? { ...u, ...BOARD_SLOTS[i], alive: true } : null)).filter(Boolean)
      : []
  );
  const enemies = stage._inBattle && stage._simRef ? stage._simRef.enemies : stage._previewEnemies;

  allies.forEach((u) => {
    if (!u.alive) return;
    const pt = stage._worldTo2D(u.x, u.z);
    const tInfo = getTierInfo(u.tier);
    ctx.fillStyle = tInfo.color;
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = '900 12px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(String(u.tier), pt.x, pt.y);
  });

  enemies.forEach((e) => {
    if (!e.alive) return;
    const pt = stage._worldTo2D(e.x, e.z);
    const rad = e.isBoss ? 22 : 14;
    ctx.fillStyle = e.color || '#ef4444';
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, rad, 0, Math.PI * 2);
    ctx.fill();
    const label = e.isBoss
      ? `👑 ${e.displayName || String(e.name || '').replace(/^보스\s+/, '')}`
      : (e.displayName || e.name || '');
    if (label) {
      ctx.font = e.isBoss ? '900 12px "Jua","Noto Sans KR",sans-serif' : '800 11px "Jua","Noto Sans KR",sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'bottom';
      ctx.fillStyle = e.isBoss ? '#fef08a' : '#ffffff';
      ctx.strokeStyle = 'rgba(15,23,42,0.9)';
      ctx.lineWidth = 3;
      ctx.strokeText(label, pt.x, pt.y - rad - 4);
      ctx.fillText(label, pt.x, pt.y - rad - 4);
    }
  });
}
