/* =========================================================
 * eng-study/js/ui/eng-ui-review.js · 탭 3 복습 기록 칩 보드 UI
 * - 상단: 오답노트 칩 보드 / 하단: 즐겨찾기 칩 보드
 * ========================================================= */
import { esIcon } from './eng-ui-icons.js?v=20261227a';
import { MOCK_WRONG_CHIPS } from './eng-ui-mock.js?v=20261227a';
import { getAllMockWords } from './eng-ui-vocab.js?v=20261227a';

export function renderReviewTabHTML(state) {
  const wrongList = MOCK_WRONG_CHIPS;
  const allWords = getAllMockWords();
  const favList = Array.from(state.favorites).map((w) => {
    const found = allWords.find((item) => item.word === w);
    return { word: w, meaning: found ? found.meaning : '즐겨찾기 단어' };
  });

  const wrongChipsHtml = wrongList.length
    ? wrongList.map((item) => `
        <button type="button" class="es-word-chip" data-action="review-chip-tap" data-word="${item.word}" data-meaning="${item.meaning}">
          ${item.word}
        </button>
      `).join('')
    : '<div class="es-empty-board">틀린 단어가 아직 없어요.</div>';

  const favChipsHtml = favList.length
    ? favList.map((item) => `
        <button type="button" class="es-word-chip is-fav" data-action="review-chip-tap" data-word="${item.word}" data-meaning="${item.meaning}">
          ${item.word}
        </button>
      `).join('')
    : '<div class="es-empty-board">별표를 눌러 즐겨찾기 단어를 모아 보세요.</div>';

  return `
    <section class="es-card">
      <div class="es-card-head">
        <h2 class="es-card-title">${esIcon('review', 18)} 오답노트 총 ${wrongList.length}단어</h2>
        <button type="button" class="es-btn-soft is-blue" data-action="stub-review-start" data-kind="wrong">
          ${esIcon('search', 15)}
          <span>오답 복습</span>
        </button>
      </div>
      <div class="es-chip-board" aria-label="오답노트 단어 칩">${wrongChipsHtml}</div>
    </section>

    <section class="es-card">
      <div class="es-card-head">
        <h2 class="es-card-title">${esIcon('starFill', 18)} 즐겨찾기 총 ${favList.length}단어</h2>
        <button type="button" class="es-btn-soft is-blue" data-action="stub-review-start" data-kind="fav">
          ${esIcon('search', 15)}
          <span>즐겨찾기 복습</span>
        </button>
      </div>
      <div class="es-chip-board" aria-label="즐겨찾기 단어 칩">${favChipsHtml}</div>
    </section>
  `;
}
