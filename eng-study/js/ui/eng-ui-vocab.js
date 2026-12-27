/* =========================================================
 * eng-study/js/ui/eng-ui-vocab.js · 탭 2 단어장 & 플래시카드 UI
 * - 목록 뷰 + 플래시카드 상세(단어 뜻 가리기 토글 · 예문 블러 터치 공개)
 * ========================================================= */
import { esIcon } from './eng-ui-icons.js?v=20261227a';
import { MOCK_CHAPTERS, MOCK_PACKS } from './eng-ui-mock.js?v=20261227a';

export function getAllMockWords() {
  return MOCK_PACKS.flatMap((p) => p.words);
}

export function renderVocabTabHTML(state) {
  const chapters = MOCK_CHAPTERS.topic;
  const activeChapter = state.vocabChapterId || chapters[0].id;
  const words = getAllMockWords();

  const chipsHtml = chapters.map((ch) => `
    <button type="button"
      class="es-filter-chip ${ch.id === activeChapter ? 'is-active' : ''}"
      data-action="select-vocab-chapter"
      data-chapter="${ch.id}">
      ${ch.label}
    </button>
  `).join('');

  const listHtml = words.map((w, idx) => {
    const isFav = state.favorites.has(w.word);
    return `
      <div class="es-vocab-row" data-action="open-flashcard" data-word-idx="${idx}">
        <div class="es-vocab-thumb">${w.word.slice(0, 1).toUpperCase()}</div>
        <div class="es-vocab-info">
          <div class="es-vocab-en">${w.word}</div>
          <div class="es-vocab-ko">${w.meaning}</div>
        </div>
        <button type="button" class="es-icon-btn" data-action="stub-audio" data-word="${w.word}" aria-label="발음 듣기">
          ${esIcon('volume', 17)}
        </button>
        <button type="button" class="es-icon-btn ${isFav ? 'is-fav' : ''}" data-action="toggle-fav" data-word="${w.word}" aria-label="즐겨찾기">
          ${esIcon(isFav ? 'starFill' : 'star', 17)}
        </button>
      </div>
    `;
  }).join('');

  return `
    <section class="es-card">
      <div class="es-card-head">
        <h2 class="es-card-title">${esIcon('vocab', 18)} 주제별 단어장</h2>
        <button type="button" class="es-btn-soft is-blue" data-action="open-flashcard" data-word-idx="0">
          카드 보기
        </button>
      </div>
      <div class="es-chip-scroll">${chipsHtml}</div>
    </section>

    <section class="es-vocab-list" aria-label="단어 목록">
      ${listHtml}
    </section>
  `;
}

export function renderFlashcardHTML(state) {
  const words = getAllMockWords();
  const idx = Math.max(0, Math.min(words.length - 1, state.flashIndex || 0));
  const w = words[idx];
  const isFav = state.favorites.has(w.word);
  const meaningHidden = state.hideMeaning && !state.meaningPeeked;

  return `
    <div class="es-flashcard-wrap">
      <div class="es-session-bar">
        <button type="button" class="es-icon-btn" data-action="close-flashcard" aria-label="목록으로">
          ${esIcon('back', 18)}
        </button>
        <span style="flex:1;text-align:center;font-size:14px;font-weight:800;color:var(--es-text-sub);">
          플래시카드 (${idx + 1} / ${words.length})
        </span>
        <button type="button" class="es-icon-btn ${isFav ? 'is-fav' : ''}" data-action="toggle-fav" data-word="${w.word}" aria-label="즐겨찾기">
          ${esIcon(isFav ? 'starFill' : 'star', 18)}
        </button>
      </div>

      <div class="es-flashcard">
        <div class="es-sticker-box" style="width:110px;height:110px;">
          ${esIcon('image', 32)}
          <span>스티커 영역</span>
        </div>

        <div class="es-word-big">${w.word}</div>
        <div class="es-phonetic">${w.phonetic}</div>

        <button type="button" class="es-btn-soft is-blue" data-action="stub-audio" data-word="${w.word}">
          ${esIcon('volume', 16)}
          <span>발음 듣기</span>
        </button>

        ${meaningHidden
          ? `<button type="button" class="es-meaning-mask" data-action="flash-peek-meaning">터치해서 뜻 확인</button>`
          : `<div class="es-meaning-big">${w.meaning}</div>`
        }

        <div class="es-example-box ${state.exampleRevealed ? '' : 'is-blurred'}" data-action="flash-toggle-example">
          <div class="es-example-text">
            <div class="es-example-en">${w.sentEn}</div>
            <div class="es-example-ko">${w.sentKo}</div>
          </div>
          ${state.exampleRevealed ? '' : '<span class="es-blur-badge">터치해서 예문 보기</span>'}
        </div>
      </div>

      <div class="es-toggle-row">
        <span>단어 뜻 가리기</span>
        <button type="button"
          class="es-switch ${state.hideMeaning ? 'is-on' : ''}"
          data-action="flash-toggle-hide"
          role="switch"
          aria-checked="${state.hideMeaning ? 'true' : 'false'}"
          aria-label="단어 뜻 가리기 토글"></button>
      </div>

      <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
        <button type="button" class="es-btn-soft" style="min-height:48px;" data-action="flash-prev">
          ${esIcon('chevronLeft', 18)}
          <span>이전 카드</span>
        </button>
        <button type="button" class="es-btn-primary" data-action="flash-next">
          <span>다음 카드</span>
          ${esIcon('chevronRight', 18)}
        </button>
      </div>
    </div>
  `;
}
