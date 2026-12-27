/* =========================================================
 * eng-study/js/ui/eng-ui-session.js · 4단계 학습 세션 풀스크린 UI 뼈대
 * - Step 1(학습) / Step 2(시험) / Step 3(타이핑: 기본 타일 조합) / Step 4(스피드)
 * - 추후 실제 채점·오답 큐·타이머·캐쉬 지급 로직 연동 예정
 * ========================================================= */
import { esIcon } from './eng-ui-icons.js?v=20261227a';
import { renderKeyboardHTML } from './eng-ui-keyboard.js?v=20261227a';

const STEP_META = [
  { step: 1, label: '1. 학습' },
  { step: 2, label: '2. 시험' },
  { step: 3, label: '3. 타이핑' },
  { step: 4, label: '4. 스피드' }
];

export function renderSessionHTML(session) {
  const words = session.pack.words;
  const wordObj = words[session.wordIndex] || words[0];
  const step = session.step || 1;
  const pct = Math.round(((session.wordIndex + 1) / words.length) * 100);
  const isFav = session.favorites.has(wordObj.word);

  const stagePillsHtml = STEP_META.map((m) => `
    <button type="button"
      class="es-stage-pill ${m.step === step ? 'is-active' : ''}"
      data-action="session-switch-step"
      data-step="${m.step}">
      ${m.label}
    </button>
  `).join('');

  let promptHtml = '';
  let inputHtml = '';

  if (step === 1) {
    promptHtml = `
      <div class="es-prompt-card">
        <div class="es-sticker-box">
          ${esIcon('image', 28)}
          <span>스티커 영역</span>
        </div>
        <div class="es-word-big">${wordObj.word}</div>
        <div class="es-phonetic">${wordObj.phonetic}</div>
        <div class="es-audio-row">
          <button type="button" class="es-btn-soft is-blue" data-action="stub-audio" data-word="${wordObj.word}">
            ${esIcon('volume', 16)}
            <span>발음 듣기</span>
          </button>
        </div>
      </div>
    `;
    inputHtml = renderChoicesHTML(wordObj.choices, session.selectedChoice);
  } else if (step === 2) {
    promptHtml = `
      <div class="es-prompt-card">
        <div class="es-word-big">${wordObj.word}</div>
        <div class="es-phonetic">${wordObj.phonetic}</div>
        <div class="es-audio-row">
          <button type="button" class="es-btn-soft is-blue" data-action="stub-audio" data-word="${wordObj.word}">
            ${esIcon('volume', 16)}
            <span>발음 듣기</span>
          </button>
          <button type="button" class="es-btn-soft" data-action="session-toggle-hint">
            ${esIcon('bulb', 16)}
            <span>${session.hintOpen ? '힌트 닫기' : '그림 힌트'}</span>
          </button>
        </div>
        ${session.hintOpen ? `<div class="es-sticker-box" style="width:74px;height:74px;">${esIcon('image', 22)}<span>힌트</span></div>` : ''}
      </div>
    `;
    inputHtml = renderChoicesHTML(wordObj.choices, session.selectedChoice);
  } else if (step === 3) {
    promptHtml = `
      <div class="es-prompt-card" style="min-height:150px;padding:14px;">
        <div class="es-sticker-box" style="width:72px;height:72px;">
          ${esIcon('image', 22)}
          <span>스티커</span>
        </div>
        <div class="es-meaning-big">${wordObj.meaning}</div>
        <div class="es-audio-row">
          <button type="button" class="es-btn-soft is-blue" data-action="stub-audio" data-word="${wordObj.word}">
            ${esIcon('volume', 16)}
            <span>발음 듣기</span>
          </button>
        </div>
      </div>
    `;
    inputHtml = renderKeyboardHTML({
      mode: session.typingMode,
      word: wordObj.word,
      typed: session.typed,
      tiles: wordObj.tiles,
      usedTileIndices: session.usedTileIndices
    });
  } else {
    const r = 26;
    const c = 2 * Math.PI * r;
    const dashOffset = c * 0.2;
    promptHtml = `
      <div class="es-prompt-card">
        <div class="es-timer-ring" aria-label="10초 타이머">
          <svg width="64" height="64" viewBox="0 0 64 64">
            <circle cx="32" cy="32" r="${r}" fill="none" stroke="#E5E8EB" stroke-width="6"/>
            <circle cx="32" cy="32" r="${r}" fill="none" stroke="#3182F6" stroke-width="6"
              stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${dashOffset.toFixed(1)}" stroke-linecap="round"/>
          </svg>
          <span class="es-timer-num">10</span>
        </div>
        <div class="es-word-big">${wordObj.word}</div>
        <div class="es-phonetic">${wordObj.phonetic}</div>
      </div>
    `;
    inputHtml = renderChoicesHTML(wordObj.choices, session.selectedChoice);
  }

  return `
    <div class="es-session">
      <div class="es-session-top">
        <div class="es-session-bar">
          <button type="button" class="es-icon-btn" data-action="close-session" aria-label="세션 나가기">
            ${esIcon('back', 18)}
          </button>
          <div class="es-progress-track">
            <div class="es-progress-fill" style="width:${pct}%"></div>
          </div>
          <span class="es-progress-cnt">${session.wordIndex + 1}/${words.length}</span>
          <button type="button" class="es-icon-btn ${isFav ? 'is-fav' : ''}" data-action="toggle-fav" data-word="${wordObj.word}" aria-label="즐겨찾기">
            ${esIcon(isFav ? 'starFill' : 'star', 18)}
          </button>
        </div>
        <div class="es-stage-pills" aria-label="단계 UI 미리보기 전환">
          ${stagePillsHtml}
        </div>
      </div>

      <div class="es-session-body">
        ${promptHtml}
        ${inputHtml}
      </div>
    </div>
  `;
}

function renderChoicesHTML(choices, selected) {
  const items = (choices || []).map((choice, idx) => `
    <button type="button"
      class="es-choice-btn ${selected === choice ? 'is-selected' : ''}"
      data-action="session-choice"
      data-choice="${choice}">
      <span>${idx + 1}. ${choice}</span>
      ${esIcon('chevronRight', 18)}
    </button>
  `).join('');
  return `<div class="es-choice-list">${items}</div>`;
}
