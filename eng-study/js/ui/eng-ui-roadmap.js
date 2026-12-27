/* =========================================================
 * eng-study/js/ui/eng-ui-roadmap.js · 탭 1 레벨업 (Pack 로드맵) UI
 * - [주제별 | 파닉스별] 필터 + 가로 챕터 칩 + 4단계 Pack 카드
 * ========================================================= */
import { esIcon } from './eng-ui-icons.js?v=20261227a';
import { MOCK_CHAPTERS, MOCK_PACKS } from './eng-ui-mock.js?v=20261227a';

const STEP_LABELS = [
  { step: 1, label: '1. 학습' },
  { step: 2, label: '2. 시험' },
  { step: 3, label: '3. 타이핑' },
  { step: 4, label: '4. 스피드' }
];

export function renderRoadmapTabHTML(state) {
  const groupBy = state.groupBy === 'phonics' ? 'phonics' : 'topic';
  const chapters = MOCK_CHAPTERS[groupBy] || MOCK_CHAPTERS.topic;
  const activeChapter = state.chapterId || chapters[0].id;

  const chapterChipsHtml = chapters.map((ch) => `
    <button type="button"
      class="es-filter-chip ${ch.id === activeChapter ? 'is-active' : ''}"
      data-action="select-chapter"
      data-chapter="${ch.id}">
      ${ch.label}
    </button>
  `).join('');

  const packsHtml = MOCK_PACKS.map((pack) => {
    const mastered = STEP_LABELS.every((s) => pack.steps[s.step] === 'done');
    const preview = pack.words.map((w) => w.word).join(' · ');

    const nodesHtml = STEP_LABELS.map((s) => {
      const st = pack.steps[s.step] || 'todo';
      const cls = st === 'done' ? 'is-done' : (st === 'current' ? 'is-current' : '');
      const badge = st === 'done' ? esIcon('check', 14) : String(s.step);
      return `
        <button type="button"
          class="es-step-node ${cls}"
          data-action="open-session"
          data-pack-id="${pack.id}"
          data-step="${s.step}">
          <span class="es-step-num">${badge}</span>
          <span class="es-step-lbl">${s.label.slice(3)}</span>
        </button>
      `;
    }).join('');

    return `
      <article class="es-pack-card ${mastered ? 'is-mastered' : ''}">
        <div class="es-pack-top">
          <span class="es-pack-badge">${pack.title} · ${pack.words.length}단어</span>
          <span class="es-pack-reward">${esIcon('coin', 14)} +${pack.reward} 캐쉬</span>
        </div>
        <div class="es-pack-words">${preview}</div>
        <div class="es-step-track">${nodesHtml}</div>
      </article>
    `;
  }).join('');

  return `
    <section class="es-card">
      <div class="es-seg-control" role="tablist" aria-label="단어 분류 방식">
        <button type="button" class="es-seg-btn ${groupBy === 'topic' ? 'is-active' : ''}" data-action="set-groupby" data-groupby="topic">주제별</button>
        <button type="button" class="es-seg-btn ${groupBy === 'phonics' ? 'is-active' : ''}" data-action="set-groupby" data-groupby="phonics">파닉스별</button>
      </div>
      <div class="es-chip-scroll" aria-label="챕터 선택">${chapterChipsHtml}</div>
    </section>

    <section class="es-pack-list" aria-label="학습 팩 목록">
      ${packsHtml}
    </section>
  `;
}
