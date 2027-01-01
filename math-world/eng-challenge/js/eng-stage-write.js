/* =========================================================
 * math-world/eng-challenge/js/eng-stage-write.js
 * ① 따라쓰기 모달 컨트롤러 (한 글자씩 / 전체 단어 선택 + 획순 시범 + 자동 통과 스냅)
 * ========================================================= */
(function (global) {
  'use strict';
  const EngApp = (global.EngApp = global.EngApp || {});

  function closeModal() {
    const root = document.getElementById('eng-modal-root');
    if (root) root.innerHTML = '';
  }

  function runWriteSession(title, words, onFinish) {
    const root = document.getElementById('eng-modal-root');
    if (!root || !words || !words.length) return;
    const esc = EngApp.state.esc;

    let mode = EngApp.state.getTraceMode ? EngApp.state.getTraceMode() : 'letter';
    let wIdx = 0;
    let cIdx = 0;   // letter 모드 현재 글자 인덱스
    let round = 1;  // 1: 획순 시범 + 따라쓰기, 2: 연한 기억 쓰기
    let padCtrl = null;
    let autoTimer = null;
    const results = words.map(function (w) { return { word: w.word, meaning: w.meaning, ok: true }; });

    function cleanup() {
      clearTimeout(autoTimer);
      autoTimer = null;
      if (padCtrl) { padCtrl.destroy(); padCtrl = null; }
    }

    function getCleanLetters(wordObj) {
      const clean = EngApp.data.cleanWord(wordObj.word);
      const arr = clean.split('').filter(function (ch) { return /[a-zA-Z]/.test(ch); });
      return arr.length ? arr : ['a'];
    }

    function advanceAfterPass() {
      const w = words[wIdx];
      const letters = getCleanLetters(w);

      if (mode === 'letter') {
        if (cIdx + 1 < letters.length) {
          cIdx += 1;
          paint();
          return;
        }
        // 한 단어의 모든 글자를 다 썼을 때 단어 전체 발음 재생
        EngApp.state.speakEn(w.word);
        if (round === 1) {
          round = 2;
          cIdx = 0;
          paint();
          return;
        }
        if (wIdx + 1 < words.length) {
          wIdx += 1;
          round = 1;
          cIdx = 0;
          paint();
          return;
        }
        cleanup();
        onFinish(results);
      } else {
        EngApp.state.speakEn(w.word);
        if (round === 1) {
          round = 2;
          paint();
          return;
        }
        if (wIdx + 1 < words.length) {
          wIdx += 1;
          round = 1;
          paint();
          return;
        }
        cleanup();
        onFinish(results);
      }
    }

    function paint() {
      cleanup();
      const w = words[wIdx];
      const clean = EngApp.data.cleanWord(w.word);
      const letters = getCleanLetters(w);
      if (cIdx >= letters.length) cIdx = 0;

      const totalRounds = words.length * 2;
      const curRoundNum = wIdx * 2 + round;
      const pct = Math.round((curRoundNum / totalRounds) * 100);

      const letterStripHtml = mode === 'letter'
        ? '<div class="trace-letter-strip">' + letters.map(function (ch, idx) {
            const cls = idx < cIdx ? 'is-done' : (idx === cIdx ? 'is-cur' : '');
            return '<span class="tl-ch ' + cls + '">' + esc(ch) + '</span>';
          }).join('') + '</div>'
        : '';

      const subGuide = round === 1
        ? (mode === 'letter' ? '1회차 · 획순 시범을 보고 한 글자씩 따라 써요' : '1회차 · 4선지 위 단어를 따라 써요')
        : (mode === 'letter' ? '2회차 · 연한 선을 보며 기억해서 써요' : '2회차 · 연한 선을 보며 단어를 써요');

      root.innerHTML =
        '<div class="eng-backdrop">' +
          '<div class="eng-modal" role="dialog" aria-modal="true" aria-label="' + esc(title) + '">' +
            '<div class="eng-modal-head">' +
              '<h2 class="eng-modal-title">' + esc(title) + ' (' + (wIdx + 1) + '/' + words.length + ')</h2>' +
              '<button type="button" class="eng-modal-close" id="st-close">✕</button>' +
            '</div>' +
            '<div class="eng-modal-body">' +
              '<div class="st-prog-track"><div class="st-prog-fill" style="width:' + pct + '%"></div></div>' +
              '<div class="trace-mode-seg" role="tablist" aria-label="따라쓰기 모드">' +
                '<button type="button" class="trace-seg-btn' + (mode === 'letter' ? ' is-on' : '') + '" data-tmode="letter">한 글자씩</button>' +
                '<button type="button" class="trace-seg-btn' + (mode === 'word' ? ' is-on' : '') + '" data-tmode="word">전체 단어</button>' +
              '</div>' +
              '<div class="trace-word-head">' +
                '<div>' +
                  '<div class="trace-word-en">' + esc(w.word) + '</div>' +
                  (w.syllables ? '<div class="trace-word-syl">' + esc(w.syllables) + '</div>' : '') +
                  '<div class="trace-word-ko">' + esc(w.meaning) + '</div>' +
                '</div>' +
                '<button type="button" class="eng-btn eng-btn-blue" id="tr-speak-btn" style="padding:8px 12px;font-size:13px;">발음 듣기</button>' +
              '</div>' +
              letterStripHtml +
              '<div class="trace-bar">' +
                '<span id="tr-guide-txt">' + esc(subGuide) + '</span>' +
                '<span id="tr-ink-pct">0%</span>' +
              '</div>' +
              '<div class="trace-pad-box" id="tr-pad-box">' +
                '<canvas id="tr-canvas" class="trace-canvas' + (mode === 'letter' ? ' is-tall' : '') + '"></canvas>' +
                '<div class="trace-pass-badge is-hidden" id="tr-pass-badge">참 잘했어요!</div>' +
              '</div>' +
              '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">' +
                '<button type="button" class="eng-btn eng-btn-soft" id="tr-demo-btn" style="padding:8px 12px;font-size:12.5px;">획순 다시 보기</button>' +
                '<button type="button" class="eng-btn eng-btn-soft" id="tr-clear-btn" style="padding:8px 12px;font-size:12.5px;">지우기</button>' +
              '</div>' +
            '</div>' +
            '<div class="eng-modal-foot">' +
              '<button type="button" class="eng-btn eng-btn-green" id="tr-next-btn" style="width:100%;" disabled>글자 위를 따라 쓰면 자동으로 통과돼요!</button>' +
            '</div>' +
          '</div>' +
        '</div>';

      document.getElementById('st-close').addEventListener('click', function () {
        cleanup();
        closeModal();
      });

      document.getElementById('tr-speak-btn').addEventListener('click', function () {
        EngApp.state.speakEn(w.word);
      });

      root.querySelectorAll('[data-tmode]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          const nextMode = btn.getAttribute('data-tmode');
          if (nextMode === mode) return;
          mode = nextMode;
          cIdx = 0;
          if (EngApp.state.setTraceMode) EngApp.state.setTraceMode(mode);
          paint();
        });
      });

      const pctEl = document.getElementById('tr-ink-pct');
      const nextBtn = document.getElementById('tr-next-btn');
      const badgeEl = document.getElementById('tr-pass-badge');
      const targetStr = mode === 'letter' ? letters[cIdx] : clean;

      padCtrl = EngApp.tracePad.mount(document.getElementById('tr-canvas'), {
        text: targetStr,
        mode: mode,
        round: round,
        onProgress: function (info) {
          if (pctEl) pctEl.textContent = Math.round((info.ratio || 0) * 100) + '%';
        },
        onPass: function () {
          if (badgeEl) {
            badgeEl.textContent = mode === 'letter'
              ? '"' + targetStr + '" 완성! 참 잘했어요!'
              : '"' + clean + '" 완성! 멋져요!';
            badgeEl.classList.remove('is-hidden');
          }
          if (nextBtn) {
            nextBtn.disabled = false;
            nextBtn.textContent = '통과! 다음으로 넘어가요 ▶';
          }
          if (mode === 'letter') {
            EngApp.state.speakEn(targetStr);
          } else {
            EngApp.state.speakEn(w.word);
          }
          clearTimeout(autoTimer);
          autoTimer = setTimeout(advanceAfterPass, 850);
        }
      });

      document.getElementById('tr-demo-btn').addEventListener('click', function () {
        if (padCtrl) padCtrl.replayDemo();
      });
      document.getElementById('tr-clear-btn').addEventListener('click', function () {
        if (padCtrl) padCtrl.clear();
      });
      nextBtn.addEventListener('click', function () {
        clearTimeout(autoTimer);
        advanceAfterPass();
      });

      if (cIdx === 0 && round === 1) {
        EngApp.state.speakEn(w.word);
      }
    }

    paint();
  }

  EngApp.stageWrite = { runWriteSession: runWriteSession };
})(window);
