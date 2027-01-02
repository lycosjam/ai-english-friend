/* =========================================================
 * math-world/eng-challenge/js/eng-stage-match-pick.js
 * ② Listen & Match (영단어 ↔ 한글 뜻 선 잇기)
 * ③ Pick the Spelling (고정 슬롯 카드 + 정밀 혼동 철자 고르기)
 * ========================================================= */
(function (global) {
  'use strict';
  const EngApp = (global.EngApp = global.EngApp || {});

  function closeModal() {
    if (EngApp.audioSeq) EngApp.audioSeq.cancel();
    const root = document.getElementById('eng-modal-root');
    if (root) root.innerHTML = '';
  }

  function updatePickAudio(label, isSpeaking) {
    const pill = document.getElementById('wf-audio-pill');
    const txt = document.getElementById('wf-audio-text');
    const vis = document.getElementById('pk-vis-btn');
    if (pill) pill.classList.toggle('is-speaking', !!isSpeaking);
    if (txt && label) txt.textContent = label;
    if (vis) vis.classList.toggle('is-playing', !!isSpeaking);
  }

  /* ---------- ② Listen & Match (탭-탭 선 잇기) ---------- */
  function runMatchSession(title, words, onFinish) {
    const root = document.getElementById('eng-modal-root');
    if (!root || !words || !words.length) return;
    const esc = EngApp.state.esc;
    const gen = EngApp.gen;

    const rounds = [];
    for (let i = 0; i < words.length; i += 3) rounds.push(words.slice(i, i + 3));

    let rIdx = 0;
    const allResults = [];
    let resizeHandler = null;
    let nextTimer = null;

    function cleanup() {
      clearTimeout(nextTimer);
      nextTimer = null;
      if (EngApp.audioSeq) EngApp.audioSeq.cancel();
      if (resizeHandler) {
        global.removeEventListener('resize', resizeHandler);
        resizeHandler = null;
      }
    }

    function paintRound() {
      cleanup();
      const batch = rounds[rIdx];
      const leftList = batch.map(function (w, i) { return { idx: i, w: w, key: w.word.toLowerCase() }; });
      let rightList = leftList.slice();
      if (rightList.length > 1) {
        const orig = rightList.map(function (x) { return x.key; }).join('|');
        for (let t = 0; t < 10; t++) {
          rightList = gen.shuffle(rightList);
          if (rightList.map(function (x) { return x.key; }).join('|') !== orig) break;
        }
      }

      let selLeft = null;
      let selRight = null;
      const matchedPairs = [];
      const missedKeys = {};
      const pct = Math.round(((rIdx + 1) / rounds.length) * 100);

      const leftHtml = leftList.map(function (item) {
        return '<button type="button" class="mt-card is-en" data-mt-l="' + esc(item.key) + '">' + esc(item.w.word) + '</button>';
      }).join('');
      const rightHtml = rightList.map(function (item) {
        return '<button type="button" class="mt-card" data-mt-r="' + esc(item.key) + '">' + esc(item.w.meaning) + '</button>';
      }).join('');

      root.innerHTML =
        '<div class="eng-backdrop">' +
        '<div class="eng-modal is-toss-study" role="dialog" aria-modal="true" aria-label="' + esc(title) + '">' +
        '<div class="eng-modal-head">' +
        '<h2 class="eng-modal-title">' + esc(title) + (rounds.length > 1 ? ' (' + (rIdx + 1) + '/' + rounds.length + ')' : '') + '</h2>' +
        '<button type="button" class="eng-modal-close" id="st-close">✕</button>' +
        '</div>' +
        '<div class="eng-modal-body">' +
        '<div class="st-prog-track"><div class="st-prog-fill" style="width:' + pct + '%"></div></div>' +
        '<div class="pl-desc">영단어를 눌러 소리를 듣고, 알맞은 한글 뜻과 이어 주세요!</div>' +
        '<div class="mt-board" id="mt-board">' +
        '<svg class="mt-svg" id="mt-svg"></svg>' +
        '<div class="mt-col">' + leftHtml + '</div>' +
        '<div></div>' +
        '<div class="mt-col">' + rightHtml + '</div>' +
        '</div>' +
        '<div class="st-fb-line" id="mt-fb">왼쪽 영단어와 오른쪽 한글 뜻을 차례로 눌러 보세요</div>' +
        '</div>' +
        '<div class="eng-modal-foot">' +
        '<button type="button" class="eng-btn eng-btn-blue" id="mt-next-btn" style="width:100%;" disabled>' +
        (rIdx + 1 < rounds.length ? '다음 묶음 ▶' : '선 잇기 완료 ▶') +
        '</button>' +
        '</div>' +
        '</div>' +
        '</div>';

      const board = document.getElementById('mt-board');
      const svg = document.getElementById('mt-svg');
      const fb = document.getElementById('mt-fb');
      const nextBtn = document.getElementById('mt-next-btn');

      function drawLines() {
        if (!board || !svg) return;
        const br = board.getBoundingClientRect();
        svg.setAttribute('viewBox', '0 0 ' + Math.max(1, br.width) + ' ' + Math.max(1, br.height));
        const paths = matchedPairs.map(function (pair) {
          const lEl = board.querySelector('[data-mt-l="' + CSS.escape(pair.key) + '"]');
          const rEl = board.querySelector('[data-mt-r="' + CSS.escape(pair.key) + '"]');
          if (!lEl || !rEl) return '';
          const lr = lEl.getBoundingClientRect();
          const rr = rEl.getBoundingClientRect();
          const x1 = lr.right - br.left;
          const y1 = lr.top + lr.height * 0.5 - br.top;
          const x2 = rr.left - br.left;
          const y2 = rr.top + rr.height * 0.5 - br.top;
          const cx = (x1 + x2) * 0.5;
          return (
            '<path d="M ' + x1 + ' ' + y1 + ' C ' + cx + ' ' + y1 + ' ' + cx + ' ' + y2 + ' ' + x2 + ' ' + y2 + '" ' +
            'fill="none" stroke="#258F37" stroke-width="4" stroke-linecap="round" />' +
            '<circle cx="' + x1 + '" cy="' + y1 + '" r="4.5" fill="#38B84E" />' +
            '<circle cx="' + x2 + '" cy="' + y2 + '" r="4.5" fill="#38B84E" />'
          );
        }).join('');
        svg.innerHTML = paths;
      }

      resizeHandler = drawLines;
      global.addEventListener('resize', resizeHandler);

      function clearSelections() {
        selLeft = null;
        selRight = null;
        board.querySelectorAll('.mt-card.is-sel').forEach(function (b) { b.classList.remove('is-sel'); });
      }

      function advanceRound() {
        cleanup();
        if (rIdx + 1 < rounds.length) { rIdx += 1; paintRound(); }
        else onFinish(allResults);
      }

      function tryPair() {
        if (!selLeft || !selRight) return;
        const lBtn = board.querySelector('[data-mt-l="' + CSS.escape(selLeft) + '"]');
        const rBtn = board.querySelector('[data-mt-r="' + CSS.escape(selRight) + '"]');
        const item = leftList.find(function (x) { return x.key === selLeft; });

        if (selLeft === selRight) {
          gen.playSfx('ok');
          if (lBtn) { lBtn.classList.remove('is-sel'); lBtn.classList.add('is-matched'); }
          if (rBtn) { rBtn.classList.remove('is-sel'); rBtn.classList.add('is-matched'); }
          matchedPairs.push({ key: selLeft });
          const cleanOk = !missedKeys[selLeft];
          if (item) {
            allResults.push({ word: item.w.word, meaning: item.w.meaning, ok: cleanOk });
            if (cleanOk) EngApp.state.removeWrongWord(item.w.word);
            else EngApp.state.addWrongWord(item.w.word);
            EngApp.state.speakEn(item.w.word);
          }
          clearSelections();
          drawLines();

          if (matchedPairs.length >= leftList.length) {
            fb.className = 'st-fb-line is-ok';
            fb.textContent = '모두 정확하게 연결했어요!';
            gen.playSfx('win');
            nextBtn.disabled = false;
            nextTimer = setTimeout(advanceRound, 850);
          } else {
            fb.className = 'st-fb-line is-ok';
            fb.textContent = '잘했어요! 나머지 단어도 이어 볼까요?';
          }
        } else {
          gen.playSfx('bad');
          missedKeys[selLeft] = true;
          fb.className = 'st-fb-line is-bad';
          fb.textContent = '앗, 뜻을 다시 한 번 생각해 볼까요?';
          if (lBtn) lBtn.classList.add('is-wrong');
          if (rBtn) rBtn.classList.add('is-wrong');
          setTimeout(function () {
            if (lBtn) lBtn.classList.remove('is-wrong');
            if (rBtn) rBtn.classList.remove('is-wrong');
          }, 380);
          clearSelections();
        }
      }

      board.querySelectorAll('[data-mt-l]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          const key = btn.getAttribute('data-mt-l');
          const item = leftList.find(function (x) { return x.key === key; });
          if (item) EngApp.state.speakEn(item.w.word);
          board.querySelectorAll('[data-mt-l].is-sel').forEach(function (b) { b.classList.remove('is-sel'); });
          selLeft = key;
          btn.classList.add('is-sel');
          tryPair();
        });
      });

      board.querySelectorAll('[data-mt-r]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          const key = btn.getAttribute('data-mt-r');
          board.querySelectorAll('[data-mt-r].is-sel').forEach(function (b) { b.classList.remove('is-sel'); });
          selRight = key;
          btn.classList.add('is-sel');
          tryPair();
        });
      });

      document.getElementById('st-close').addEventListener('click', function () { cleanup(); closeModal(); });
      nextBtn.addEventListener('click', advanceRound);
    }

    paintRound();
  }

  /* ---------- ③ Pick the Spelling (고정 슬롯 카드 + 정밀 혼동 철자 고르기) ---------- */
  function runPickSession(title, words, onFinish) {
    const root = document.getElementById('eng-modal-root');
    if (!root || !words || !words.length) return;
    const esc = EngApp.state.esc;
    const gen = EngApp.gen;
    const seq = EngApp.audioSeq;
    const card = EngApp.fixedCard;

    let idx = 0;
    const results = [];
    let autoTimer = null;

    function paint() {
      clearTimeout(autoTimer);
      if (seq) seq.cancel();
      const w = words[idx];
      const clean = gen.cleanWord(w.word);
      const wrong = gen.makeSpellingConfuser(w.word);
      const opts = gen.shuffle([
        { label: clean, ok: true },
        { label: wrong, ok: false }
      ]);
      const pct = Math.round(((idx + 1) / words.length) * 100);
      const fz = Math.max(clean.length, wrong.length) >= 9 ? '18px' : '24px';
      const defaultMeta = '뜻과 발음에 알맞은 철자를 고르세요';

      const fixedHtml = card
        ? card.render({
            wordObj: w,
            visualId: 'pk-vis-btn',
            visualMode: 'image',
            visualClickable: true,
            wordSlotId: 'pk-word-slot',
            wordHtml: null,
            showMeaning: true,
            audioLabel: defaultMeta
          })
        : '<div class="pk-card"><div class="pk-ko">' + esc(w.meaning) + '</div></div>';

      root.innerHTML =
        '<div class="eng-backdrop">' +
        '<div class="eng-modal is-fixed-flow is-toss-study" role="dialog" aria-modal="true" aria-label="' + esc(title) + '">' +
        '<div class="eng-modal-head">' +
        '<h2 class="eng-modal-title">' + esc(title) + ' (' + (idx + 1) + '/' + words.length + ')</h2>' +
        '<button type="button" class="eng-modal-close" id="st-close">✕</button>' +
        '</div>' +
        '<div class="eng-modal-body" style="text-align:center;">' +
        '<div class="st-prog-track"><div class="st-prog-fill" style="width:' + pct + '%"></div></div>' +
        fixedHtml +
        '<div class="pk-opt-row">' +
        opts.map(function (o, oi) {
          return '<button type="button" class="pk-opt-btn" style="font-size:' + fz + ';" data-pk="' + oi + '">' + esc(o.label) + '</button>';
        }).join('') +
        '</div>' +
        '<div class="st-fb-line" id="pk-fb"></div>' +
        '</div>' +
        '<div class="eng-modal-foot">' +
        '<button type="button" class="eng-btn eng-btn-soft" id="pk-spk">발음 듣기</button>' +
        '<button type="button" class="eng-btn eng-btn-blue" id="pk-next" style="flex:1;" disabled>다음 ▶</button>' +
        '</div>' +
        '</div>' +
        '</div>';

      let solved = false;
      let hadWrong = false;
      const fb = document.getElementById('pk-fb');
      const nextBtn = document.getElementById('pk-next');
      const wordSlot = document.getElementById('pk-word-slot');
      const visBtn = document.getElementById('pk-vis-btn');

      function speakCurrent() {
        if (seq) {
          seq.playWordOnce(w, {
            onCue: function (c) { updatePickAudio(c.label, true); },
            onDone: function () { updatePickAudio(solved ? '정답 · ' + clean : defaultMeta, false); }
          });
        } else {
          EngApp.state.speakEn(w.word);
        }
      }

      function goNext() {
        clearTimeout(autoTimer);
        if (seq) seq.cancel();
        if (idx + 1 < words.length) { idx += 1; paint(); }
        else onFinish(results);
      }

      document.getElementById('st-close').addEventListener('click', function () {
        clearTimeout(autoTimer);
        closeModal();
      });
      document.getElementById('pk-spk').addEventListener('click', speakCurrent);
      if (visBtn) visBtn.addEventListener('click', speakCurrent);
      nextBtn.addEventListener('click', goNext);

      root.querySelectorAll('[data-pk]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          if (solved) return;
          const opt = opts[Number(btn.getAttribute('data-pk'))];
          if (opt.ok) {
            solved = true;
            btn.classList.add('is-ok');
            gen.playSfx('ok');
            if (wordSlot) {
              wordSlot.innerHTML = '<div class="wf-word-text' + (clean.length >= 8 ? ' is-sm' : '') + '">' + esc(clean) + '</div>';
            }
            fb.className = 'st-fb-line is-ok';
            fb.textContent = '정답! "' + clean + '" 철자를 정확히 찾았어요!';
            results.push({ word: w.word, meaning: w.meaning, ok: !hadWrong });
            if (hadWrong) EngApp.state.addWrongWord(w.word);
            else EngApp.state.removeWrongWord(w.word);
            nextBtn.disabled = false;
            speakCurrent();
            autoTimer = setTimeout(goNext, 950);
          } else {
            hadWrong = true;
            btn.classList.add('is-bad');
            btn.disabled = true;
            gen.playSfx('bad');
            fb.className = 'st-fb-line is-bad';
            fb.textContent = '철자가 살짝 달라요! 소리를 듣고 다시 골라 봐요.';
          }
        });
      });

      speakCurrent();
    }

    paint();
  }

  EngApp.stageMatchPick = {
    runMatchSession: runMatchSession,
    runPickSession: runPickSession
  };
})(window);
