/* =========================================================
 * eng-study/js/eng-main.js · 독립 영어 학습관 UI/UX 메인 컨트롤러
 * - 단독 실행(standalone) 기본 지원 (math-world 연동점 미연결)
 * - 4탭 네비게이션 + 풀스크린 세션/플래시카드 뷰 + 팝오버 + 뒤로가기 연동
 * - 기본 타이핑 모드: 글자 타일 조합(tiles)
 * - 실제 데이터/채점/TTS/보상 기능은 추후 코어 모듈에서 연결
 * ========================================================= */
import { esIcon } from './ui/eng-ui-icons.js?v=20261227a';
import { MOCK_CHAPTERS, MOCK_PACKS, MOCK_FAV_CHIPS } from './ui/eng-ui-mock.js?v=20261227a';
import { renderRoadmapTabHTML } from './ui/eng-ui-roadmap.js?v=20261227a';
import { renderSessionHTML } from './ui/eng-ui-session.js?v=20261227a';
import { renderVocabTabHTML, renderFlashcardHTML, getAllMockWords } from './ui/eng-ui-vocab.js?v=20261227a';
import { renderReviewTabHTML } from './ui/eng-ui-review.js?v=20261227a';
import { renderTraceTabHTML } from './ui/eng-ui-trace.js?v=20261227a';

const TABS = [
  { id: 'roadmap', label: '레벨업', icon: 'roadmap' },
  { id: 'vocab', label: '단어장', icon: 'vocab' },
  { id: 'review', label: '복습', icon: 'review' },
  { id: 'trace', label: '쓰기', icon: 'trace' }
];

const TAB_TITLES = {
  roadmap: { title: '영어 학습관', sub: '4단계 완전학습' },
  vocab: { title: '단어장', sub: '플래시카드 · 뜻 가리기' },
  review: { title: '복습 기록', sub: '오답노트 · 즐겨찾기' },
  trace: { title: '알파벳 쓰기', sub: '대·소문자 획순 연습' }
};

let active = null;

function createShellHTML(standalone) {
  const navHtml = TABS.map((t) => `
    <button type="button" class="es-tab-btn" data-action="nav-tab" data-tab="${t.id}">
      <span class="es-tab-ico">${esIcon(t.icon, 21)}</span>
      <span>${t.label}</span>
    </button>
  `).join('');

  const leftBtnHtml = standalone
    ? `<button type="button" class="es-back-btn" data-action="go-home" aria-label="처음 화면">
         ${esIcon('roadmap', 15)}
         <span>홈</span>
       </button>`
    : `<button type="button" class="es-back-btn" data-action="exit-app" aria-label="나가기">
         ${esIcon('back', 16)}
         <span>나가기</span>
       </button>`;

  return `
    <div class="es-shell">
      <header class="es-header" data-role="header">
        <div class="es-header-left">
          ${leftBtnHtml}
        </div>
        <div class="es-header-title-wrap">
          <h1 class="es-header-title" data-role="title">영어 학습관</h1>
          <span class="es-header-sub" data-role="sub">4단계 완전학습</span>
        </div>
        <div class="es-header-right">
          <div class="es-cash-pill" aria-label="보유 포인트">
            ${esIcon('coin', 16)}
            <span data-role="cash">120</span>
          </div>
        </div>
      </header>

      <main class="es-main" data-role="main"></main>

      <nav class="es-tabbar" data-role="tabbar" aria-label="하단 메뉴">
        ${navHtml}
      </nav>

      <div class="es-modal-backdrop is-hidden" data-role="modal-backdrop">
        <div class="es-modal-card" data-role="modal-card"></div>
      </div>

      <div class="es-toast" data-role="toast" role="status" aria-live="polite"></div>
    </div>
  `;
}

export function mountEngStudy(options = {}) {
  if (active) unmountEngStudy({ invokeOnExit: false });

  const standalone = options.standalone !== false;
  const parentEl = options.parentEl || document.body;
  const rootEl = document.createElement('div');
  rootEl.id = 'eng-study-root';
  rootEl.innerHTML = createShellHTML(standalone);
  parentEl.appendChild(rootEl);

  const refs = {
    header: rootEl.querySelector('[data-role="header"]'),
    title: rootEl.querySelector('[data-role="title"]'),
    sub: rootEl.querySelector('[data-role="sub"]'),
    cash: rootEl.querySelector('[data-role="cash"]'),
    main: rootEl.querySelector('[data-role="main"]'),
    tabbar: rootEl.querySelector('[data-role="tabbar"]'),
    modalBackdrop: rootEl.querySelector('[data-role="modal-backdrop"]'),
    modalCard: rootEl.querySelector('[data-role="modal-card"]'),
    toast: rootEl.querySelector('[data-role="toast"]')
  };

  const state = {
    tab: 'roadmap',
    groupBy: 'topic',
    chapterId: MOCK_CHAPTERS.topic[0].id,
    vocabChapterId: MOCK_CHAPTERS.topic[0].id,
    favorites: new Set(MOCK_FAV_CHIPS.map((c) => c.word)),
    typingMode: 'tiles', // 기본값: 글자 타일 조합
    mockPoints: 120,
    session: null,
    flashOpen: false,
    flashIndex: 0,
    hideMeaning: false,
    meaningPeeked: false,
    exampleRevealed: false,
    traceIndex: 0,
    traceCase: 'lower',
    modalOpen: false
  };

  let toastTimer = null;

  function showToast(msg) {
    if (!refs.toast || !msg) return;
    refs.toast.textContent = msg;
    refs.toast.classList.add('is-show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      if (refs.toast) refs.toast.classList.remove('is-show');
    }, 1800);
  }

  function openModal(html) {
    state.modalOpen = true;
    refs.modalCard.innerHTML = html;
    refs.modalBackdrop.classList.remove('is-hidden');
  }

  function closeModal() {
    state.modalOpen = false;
    refs.modalBackdrop.classList.add('is-hidden');
    refs.modalCard.innerHTML = '';
  }

  function render() {
    refs.cash.textContent = state.mockPoints.toLocaleString();
    const isOverlay = Boolean(state.session) || state.flashOpen;

    refs.header.style.display = isOverlay ? 'none' : 'flex';
    refs.tabbar.classList.toggle('is-hidden', isOverlay);
    refs.main.classList.toggle('is-fullscreen', isOverlay);

    if (state.session) {
      refs.main.innerHTML = renderSessionHTML(state.session);
      return;
    }

    if (state.flashOpen) {
      refs.main.innerHTML = renderFlashcardHTML(state);
      return;
    }

    const meta = TAB_TITLES[state.tab] || TAB_TITLES.roadmap;
    refs.title.textContent = meta.title;
    refs.sub.textContent = meta.sub;

    refs.tabbar.querySelectorAll('.es-tab-btn').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.tab === state.tab);
    });

    if (state.tab === 'roadmap') {
      refs.main.innerHTML = renderRoadmapTabHTML(state);
    } else if (state.tab === 'vocab') {
      refs.main.innerHTML = renderVocabTabHTML(state);
    } else if (state.tab === 'review') {
      refs.main.innerHTML = renderReviewTabHTML(state);
    } else if (state.tab === 'trace') {
      refs.main.innerHTML = renderTraceTabHTML(state);
    }
  }

  function openSession(packId, step) {
    const pack = MOCK_PACKS.find((p) => p.id === packId) || MOCK_PACKS[0];
    state.session = {
      pack,
      step: Number(step) || 1,
      wordIndex: 0,
      selectedChoice: '',
      hintOpen: false,
      typingMode: state.typingMode,
      typed: [],
      usedTileIndices: [],
      favorites: state.favorites
    };
    render();
  }

  function handleAction(action, el) {
    if (action === 'go-home') {
      if (state.tab !== 'roadmap') {
        state.tab = 'roadmap';
        refs.main.scrollTop = 0;
        render();
      } else {
        refs.main.scrollTop = 0;
        showToast('단독 UI 테스트 모드입니다.');
      }
      return;
    }
    if (action === 'exit-app') {
      unmountEngStudy({ invokeOnExit: true });
      return;
    }
    if (action === 'nav-tab') {
      state.tab = el.dataset.tab || 'roadmap';
      refs.main.scrollTop = 0;
      render();
      return;
    }
    if (action === 'set-groupby') {
      const next = el.dataset.groupby === 'phonics' ? 'phonics' : 'topic';
      state.groupBy = next;
      state.chapterId = MOCK_CHAPTERS[next][0].id;
      render();
      return;
    }
    if (action === 'select-chapter') {
      state.chapterId = el.dataset.chapter;
      render();
      return;
    }
    if (action === 'select-vocab-chapter') {
      state.vocabChapterId = el.dataset.chapter;
      render();
      return;
    }
    if (action === 'open-session') {
      openSession(el.dataset.packId, Number(el.dataset.step));
      return;
    }
    if (action === 'close-session') {
      state.session = null;
      render();
      return;
    }
    if (action === 'session-switch-step' && state.session) {
      state.session.step = Number(el.dataset.step) || 1;
      state.session.selectedChoice = '';
      state.session.hintOpen = false;
      state.session.typed = [];
      state.session.usedTileIndices = [];
      render();
      return;
    }
    if (action === 'session-toggle-hint' && state.session) {
      state.session.hintOpen = !state.session.hintOpen;
      render();
      return;
    }
    if (action === 'session-choice' && state.session) {
      state.session.selectedChoice = el.dataset.choice || '';
      const total = state.session.pack.words.length;
      state.session.wordIndex = (state.session.wordIndex + 1) % total;
      state.session.selectedChoice = '';
      state.session.hintOpen = false;
      showToast('UI 프리뷰: 다음 단어로 이동 (채점 기능 추후 연결)');
      render();
      return;
    }
    if (action === 'toggle-typing-mode' && state.session) {
      state.typingMode = state.typingMode === 'tiles' ? 'qwerty' : 'tiles';
      state.session.typingMode = state.typingMode;
      state.session.typed = [];
      state.session.usedTileIndices = [];
      render();
      return;
    }
    if (action === 'key-tile' && state.session) {
      const word = state.session.pack.words[state.session.wordIndex].word;
      const tIdx = Number(el.dataset.tileIdx);
      if (state.session.typed.length < word.length && !state.session.usedTileIndices.includes(tIdx)) {
        state.session.typed.push(el.dataset.char || '');
        state.session.usedTileIndices.push(tIdx);
        render();
      }
      return;
    }
    if (action === 'key-char' && state.session) {
      const word = state.session.pack.words[state.session.wordIndex].word;
      if (state.session.typed.length < word.length) {
        state.session.typed.push(el.dataset.char || '');
        render();
      }
      return;
    }
    if (action === 'key-back' && state.session) {
      if (state.session.typed.length > 0) {
        state.session.typed.pop();
        if (state.session.typingMode === 'tiles') {
          state.session.usedTileIndices.pop();
        }
        render();
      }
      return;
    }
    if (action === 'key-clear' && state.session) {
      state.session.typed = [];
      state.session.usedTileIndices = [];
      render();
      return;
    }
    if (action === 'session-submit-typing' && state.session) {
      const total = state.session.pack.words.length;
      state.session.wordIndex = (state.session.wordIndex + 1) % total;
      state.session.typed = [];
      state.session.usedTileIndices = [];
      showToast('UI 프리뷰: 정답 확인 완료 (채점·오답 반복 추후 연결)');
      render();
      return;
    }
    if (action === 'open-flashcard') {
      state.flashOpen = true;
      state.flashIndex = Number(el.dataset.wordIdx) || 0;
      state.meaningPeeked = false;
      state.exampleRevealed = false;
      render();
      return;
    }
    if (action === 'close-flashcard') {
      state.flashOpen = false;
      render();
      return;
    }
    if (action === 'flash-toggle-hide') {
      state.hideMeaning = !state.hideMeaning;
      state.meaningPeeked = false;
      render();
      return;
    }
    if (action === 'flash-peek-meaning') {
      state.meaningPeeked = true;
      render();
      return;
    }
    if (action === 'flash-toggle-example') {
      state.exampleRevealed = !state.exampleRevealed;
      render();
      return;
    }
    if (action === 'flash-prev') {
      const len = getAllMockWords().length;
      state.flashIndex = (state.flashIndex - 1 + len) % len;
      state.meaningPeeked = false;
      state.exampleRevealed = false;
      render();
      return;
    }
    if (action === 'flash-next') {
      const len = getAllMockWords().length;
      state.flashIndex = (state.flashIndex + 1) % len;
      state.meaningPeeked = false;
      state.exampleRevealed = false;
      render();
      return;
    }
    if (action === 'toggle-fav') {
      const w = el.dataset.word;
      if (w) {
        if (state.favorites.has(w)) state.favorites.delete(w);
        else state.favorites.add(w);
        render();
      }
      return;
    }
    if (action === 'review-chip-tap') {
      const word = el.dataset.word || '';
      const meaning = el.dataset.meaning || '';
      openModal(`
        <div style="text-align:center;display:flex;flex-direction:column;gap:8px;align-items:center;">
          <div class="es-word-big" style="font-size:30px;">${word}</div>
          <div class="es-meaning-big" style="font-size:18px;color:var(--es-text-sub);">${meaning}</div>
          <button type="button" class="es-btn-soft is-blue" data-action="stub-audio" data-word="${word}">
            ${esIcon('volume', 16)}
            <span>발음 듣기</span>
          </button>
        </div>
        <button type="button" class="es-btn-primary" data-action="close-modal">닫기</button>
      `);
      return;
    }
    if (action === 'close-modal') {
      closeModal();
      return;
    }
    if (action === 'trace-select') {
      state.traceIndex = Number(el.dataset.index) || 0;
      state.traceCase = el.dataset.case === 'upper' ? 'upper' : 'lower';
      render();
      return;
    }
    if (action === 'trace-case') {
      state.traceCase = el.dataset.case === 'upper' ? 'upper' : 'lower';
      render();
      return;
    }
    if (action === 'trace-prev') {
      state.traceIndex = (state.traceIndex + 25) % 26;
      render();
      return;
    }
    if (action === 'trace-next') {
      state.traceIndex = (state.traceIndex + 1) % 26;
      render();
      return;
    }
    if (action === 'stub-audio') {
      showToast(`"${el.dataset.word || ''}" 발음 재생 (추후 TTS 연결)`);
      return;
    }
    if (action === 'stub-review-start') {
      const label = el.dataset.kind === 'fav' ? '즐겨찾기' : '오답노트';
      showToast(`${label} 집중 복습 시작 (추후 기능 연결)`);
      return;
    }
    if (action === 'stub-trace-clear') {
      showToast('캔버스 초기화 (추후 획순 트레이싱 연결)');
    }
  }

  function onClick(e) {
    if (e.target === refs.modalBackdrop) {
      closeModal();
      return;
    }
    const target = e.target.closest('[data-action]');
    if (!target || !rootEl.contains(target)) return;
    e.stopPropagation();
    handleAction(target.dataset.action, target);
  }

  function onKeyDown(e) {
    if (e.key === 'Escape') {
      e.preventDefault();
      handleBack();
    }
  }

  function handleBack() {
    if (state.modalOpen) {
      closeModal();
      return true;
    }
    if (state.session) {
      state.session = null;
      render();
      return true;
    }
    if (state.flashOpen) {
      state.flashOpen = false;
      render();
      return true;
    }
    if (state.tab !== 'roadmap') {
      state.tab = 'roadmap';
      render();
      return true;
    }
    if (!standalone) {
      unmountEngStudy({ invokeOnExit: true });
      return true;
    }
    return false;
  }

  rootEl.addEventListener('click', onClick);
  window.addEventListener('keydown', onKeyDown);

  active = {
    rootEl,
    options,
    handleBack,
    cleanup() {
      clearTimeout(toastTimer);
      rootEl.removeEventListener('click', onClick);
      window.removeEventListener('keydown', onKeyDown);
      if (rootEl.parentNode) rootEl.parentNode.removeChild(rootEl);
    }
  };

  render();
  return active;
}

export function unmountEngStudy(opts = {}) {
  if (!active) return;
  const prev = active;
  active = null;
  prev.cleanup();
  if (opts.invokeOnExit !== false && typeof prev.options.onExit === 'function') {
    try { prev.options.onExit(); } catch (_) {}
  }
}

export function isEngStudyMounted() {
  return Boolean(active);
}

export const engStudyMain = {
  mount: mountEngStudy,
  unmount: unmountEngStudy,
  isMounted: isEngStudyMounted,
  handleBack() {
    return active ? Boolean(active.handleBack()) : false;
  }
};

export default engStudyMain;
