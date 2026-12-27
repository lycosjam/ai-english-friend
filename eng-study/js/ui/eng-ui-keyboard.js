/* =========================================================
 * eng-study/js/ui/eng-ui-keyboard.js · 인앱 키보드 UI 컴포넌트
 * - 기본값: 글자 타일 조합(tiles) / 전환 가능: 소문자 QWERTY(qwerty)
 * - 추후 정답 채점 및 오답 리트라이 큐는 eng-ui-session.js에서 연동
 * ========================================================= */
import { esIcon } from './eng-ui-icons.js?v=20261227a';

const QWERTY_ROWS = [
  ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'],
  ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l'],
  ['z', 'x', 'c', 'v', 'b', 'n', 'm']
];

export function renderKeyboardHTML(opts = {}) {
  const mode = opts.mode === 'qwerty' ? 'qwerty' : 'tiles';
  const word = String(opts.word || 'cake');
  const typed = Array.isArray(opts.typed) ? opts.typed : [];
  const tiles = Array.isArray(opts.tiles) && opts.tiles.length ? opts.tiles : word.split('');
  const usedIndices = new Set(Array.isArray(opts.usedTileIndices) ? opts.usedTileIndices : []);

  const slotsHtml = word.split('').map((_, idx) => {
    const ch = typed[idx] || '';
    const isFilled = Boolean(ch);
    const isActive = idx === typed.length;
    return `<span class="es-letter-slot ${isFilled ? 'is-filled' : ''} ${isActive ? 'is-active' : ''}">${ch}</span>`;
  }).join('');

  let padHtml = '';
  if (mode === 'tiles') {
    const tilesHtml = tiles.map((ch, idx) => {
      const used = usedIndices.has(idx);
      return `<button type="button" class="es-tile-btn ${used ? 'is-used' : ''}" data-action="key-tile" data-char="${ch}" data-tile-idx="${idx}">${ch}</button>`;
    }).join('');
    padHtml = `<div class="es-tile-grid" aria-label="글자 타일 조합">${tilesHtml}</div>`;
  } else {
    const rowsHtml = QWERTY_ROWS.map((row, rIdx) => {
      const keys = row.map((ch) => `<button type="button" class="es-qkey" data-action="key-char" data-char="${ch}">${ch}</button>`).join('');
      const backBtn = rIdx === 2
        ? `<button type="button" class="es-qkey is-wide" data-action="key-back" aria-label="지우기">${esIcon('backspace', 18)}</button>`
        : '';
      return `<div class="es-qwerty-row">${keys}${backBtn}</div>`;
    }).join('');
    padHtml = `<div class="es-qwerty-wrap" aria-label="소문자 QWERTY 키보드">${rowsHtml}</div>`;
  }

  return `
    <div class="es-typing-zone">
      <div class="es-typing-head">
        <button type="button" class="es-btn-soft is-blue" data-action="toggle-typing-mode">
          ${esIcon(mode === 'tiles' ? 'keyboard' : 'tiles', 16)}
          <span>${mode === 'tiles' ? 'QWERTY로 전환' : '타일 조합으로 전환'}</span>
        </button>
        <button type="button" class="es-btn-soft" data-action="key-clear">
          ${esIcon('refresh', 15)}
          <span>지우기</span>
        </button>
      </div>
      <div class="es-slots-row" aria-label="철자 입력 칸">${slotsHtml}</div>
      ${padHtml}
      <div class="es-typing-actions">
        <button type="button" class="es-btn-soft" data-action="key-back">
          ${esIcon('backspace', 16)}
          <span>한 글자 지우기</span>
        </button>
        <button type="button" class="es-btn-primary" data-action="session-submit-typing">
          ${esIcon('check', 18)}
          <span>정답 확인</span>
        </button>
      </div>
    </div>
  `;
}
