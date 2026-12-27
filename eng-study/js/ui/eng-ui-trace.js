/* =========================================================
 * eng-study/js/ui/eng-ui-trace.js · 탭 4 알파벳 쓰기 UI 뼈대
 * - 상단 A~Z / a~z 진행 바 + 중앙 가이드 스테이지 + 하단 대/소문자 전환
 * - 추후 Canvas 포인터 트레이싱 및 letter-paths.js 연동 예정
 * ========================================================= */
import { esIcon } from './eng-ui-icons.js?v=20261227a';
import { ALPHABET_UPPER, ALPHABET_LOWER } from './eng-ui-mock.js?v=20261227a';

export function renderTraceTabHTML(state) {
  const idx = Math.max(0, Math.min(25, state.traceIndex || 0));
  const isUpper = state.traceCase === 'upper';
  const upperChar = ALPHABET_UPPER[idx];
  const lowerChar = ALPHABET_LOWER[idx];
  const activeChar = isUpper ? upperChar : lowerChar;

  const upperRowHtml = ALPHABET_UPPER.map((ch, i) => `
    <button type="button"
      class="es-alpha-pill ${isUpper && i === idx ? 'is-active' : ''}"
      data-action="trace-select"
      data-index="${i}"
      data-case="upper">${ch}</button>
  `).join('');

  const lowerRowHtml = ALPHABET_LOWER.map((ch, i) => `
    <button type="button"
      class="es-alpha-pill ${!isUpper && i === idx ? 'is-active' : ''}"
      data-action="trace-select"
      data-index="${i}"
      data-case="lower">${ch}</button>
  `).join('');

  return `
    <section class="es-alpha-strip" aria-label="알파벳 선택 바">
      <div class="es-alpha-row">${upperRowHtml}</div>
      <div class="es-alpha-row">${lowerRowHtml}</div>
    </section>

    <section class="es-trace-stage" aria-label="알파벳 따라쓰기 캔버스 영역">
      <span class="es-trace-guide-badge">${isUpper ? '대문자' : '소문자'} · 획순 캔버스 영역</span>
      <div class="es-trace-tools">
        <button type="button" class="es-icon-btn" data-action="stub-trace-clear" aria-label="다시 쓰기">
          ${esIcon('refresh', 17)}
        </button>
        <button type="button" class="es-icon-btn" data-action="stub-audio" data-word="${activeChar}" aria-label="알파벳 소리">
          ${esIcon('volume', 17)}
        </button>
      </div>
      <div class="es-trace-glyph">${activeChar}</div>
    </section>

    <section class="es-trace-controls" aria-label="알파벳 전환 컨트롤">
      <button type="button" class="es-nav-arrow-btn" data-action="trace-prev" aria-label="이전 알파벳">
        ${esIcon('chevronLeft', 22)}
      </button>
      <button type="button" class="es-case-btn ${isUpper ? 'is-active' : ''}" data-action="trace-case" data-case="upper">
        <small>대문자</small>
        <strong>${upperChar}</strong>
      </button>
      <button type="button" class="es-case-btn ${!isUpper ? 'is-active' : ''}" data-action="trace-case" data-case="lower">
        <small>소문자</small>
        <strong>${lowerChar}</strong>
      </button>
      <button type="button" class="es-nav-arrow-btn" data-action="trace-next" aria-label="다음 알파벳">
        ${esIcon('chevronRight', 22)}
      </button>
    </section>
  `;
}
