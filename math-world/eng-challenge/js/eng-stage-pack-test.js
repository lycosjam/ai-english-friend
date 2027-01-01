/* =========================================================
 * math-world/eng-challenge/js/eng-stage-pack-test.js
 * ④ 3단어 종합 4단계 테스트 연속 러너 + 비슷한 뜻 4지선다 세션
 * 순서: 1) 선 잇기 → 2) 혼동 철자 고르기 → 3) 비슷한 뜻 4지선다 → 4) 문장 빈칸 완성
 * ========================================================= */
(function (global) {
  'use strict';
  const EngApp = (global.EngApp = global.EngApp || {});

  function closeModal() {
    const root = document.getElementById('eng-modal-root');
    if (root) root.innerHTML = '';
  }

  function stickerHtml(wordObj) {
    const url = EngApp.data && EngApp.data.getStickerUrl ? EngApp.data.getStickerUrl(wordObj) : '';
    if (!url) return '';
    const esc = EngApp.state.esc;
    return '<div class="st-sticker-mini"><img src="' + esc(url) + '" alt="' + esc(wordObj.word) + '" onerror="this.parentElement.style.display=\'none\'" /></div>';
  }

  /* ---------- 비슷한 뜻 4지선다 세션 (유사 의미군 오답) ---------- */
  function runMeaningQuizSession(title, words, onFinish) {
    const root = document.getElementById('eng-modal-root');
    if (!root || !words || !words.length) return;
    const esc = EngApp.state.esc;
    const gen = EngApp.gen;

    let idx = 0;
    const results = [];
    let autoTimer = null;

    function paint() {
      clearTimeout(autoTimer);
      const w = words[idx];
      const opts = EngApp.semantic
        ? EngApp.semantic.buildMeaningChoices(w)
        : [{ label: w.meaning, ok: true }];
      const pct = Math.round(((idx + 1) / words.length) * 100);

      const optHtml = opts.map(function (o, oi) {
        const fz = o.label.length >= 9 ? '14.5px' : (o.label.length >= 6 ? '16.5px' : '18px');
        return '<button type="button" class="quiz-opt-btn" style="font-size:' + fz + ';" data-mq="' + oi + '">' + esc(o.label) + '</button>';
      }).join('');

      root.innerHTML =
        '<div class="eng-backdrop">' +
          '<div class="eng-modal" role="dialog" aria-modal="true" aria-label="' + esc(title) + '">' +
            '<div class="eng-modal-head">' +
              '<h2 class="eng-modal-title">' + esc(title) + ' (' + (idx + 1) + '/' + words.length + ')</h2>' +
              '<button type="button" class="eng-modal-close" id="st-close">✕</button>' +
            '</div>' +
            '<div class="eng-modal-body" style="text-align:center;">' +
              '<div class="st-prog-track"><div class="st-prog-fill" style="width:' + pct + '%"></div></div>' +
              '<div class="pk-card">' +
                stickerHtml(w) +
                '<div style="font-size:12.5px;font-weight:800;color:#645B50;margin-bottom:4px;">비슷한 뜻 중에서 정확한 한글 뜻을 고르세요</div>' +
                '<div style="font-family:Fredoka,sans-serif;font-size:34px;font-weight:700;color:#2B2620;">' + esc(w.word) + '</div>' +
              '</div>' +
              '<div class="quiz-opt-grid">' + optHtml + '</div>' +
              '<div class="st-fb-line" id="mq-fb"></div>' +
            '</div>' +
            '<div class="eng-modal-foot">' +
              '<button type="button" class="eng-btn eng-btn-soft" id="mq-spk">발음 듣기</button>' +
              '<button type="button" class="eng-btn eng-btn-blue" id="mq-next" style="flex:1;" disabled>다음 ▶</button>' +
            '</div>' +
          '</div>' +
        '</div>';

      let solved = false;
      let hadWrong = false;
      const fb = document.getElementById('mq-fb');
      const nextBtn = document.getElementById('mq-next');

      function goNext() {
        clearTimeout(autoTimer);
        if (idx + 1 < words.length) { idx += 1; paint(); }
        else onFinish(results);
      }

      document.getElementById('st-close').addEventListener('click', function () {
        clearTimeout(autoTimer);
        closeModal();
      });
      document.getElementById('mq-spk').addEventListener('click', function () { EngApp.state.speakEn(w.word); });
      nextBtn.addEventListener('click', goNext);

      root.querySelectorAll('[data-mq]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          if (solved) return;
          const opt = opts[Number(btn.getAttribute('data-mq'))];
          if (opt.ok) {
            solved = true;
            btn.classList.add('is-ok');
            gen.playSfx('ok');
            fb.className = 'st-fb-line is-ok';
            fb.textContent = '정답! "' + w.word + '" = ' + w.meaning;
            results.push({ word: w.word, meaning: w.meaning, ok: !hadWrong });
            if (hadWrong) EngApp.state.addWrongWord(w.word);
            else EngApp.state.removeWrongWord(w.word);
            nextBtn.disabled = false;
            autoTimer = setTimeout(goNext, 850);
          } else {
            hadWrong = true;
            btn.classList.add('is-bad');
            btn.disabled = true;
            gen.playSfx('bad');
            fb.className = 'st-fb-line is-bad';
            fb.textContent = '비슷하지만 다른 뜻이에요! 다시 골라 볼까요?';
          }
        });
      });

      EngApp.state.speakEn(w.word);
    }

    paint();
  }

  /* ---------- ④ 3단어 종합 4단계 테스트 연속 러너 ---------- */
  function runPackTestSession(packNo, words, onFinish) {
    if (!words || !words.length) return;
    const prefix = 'PACK ' + packNo + ' 종합';
    const tally = {};
    words.forEach(function (w) {
      tally[w.word] = { word: w.word, meaning: w.meaning, ok: true };
    });

    function mergeResults(partResults) {
      (partResults || []).forEach(function (r) {
        if (tally[r.word] && !r.ok) tally[r.word].ok = false;
      });
    }

    function finalizeAll() {
      const finalList = words.map(function (w) {
        const rec = tally[w.word] || { word: w.word, meaning: w.meaning, ok: true };
        if (rec.ok) EngApp.state.removeWrongWord(rec.word);
        else EngApp.state.addWrongWord(rec.word);
        return rec;
      });
      onFinish(finalList);
    }

    // 1/4 선 잇기 → 2/4 혼동 철자 → 3/4 비슷한 뜻 4지선다 → 4/4 문장 빈칸 완성
    EngApp.stageMatchPick.runMatchSession(prefix + ' (1/4 선 잇기)', words, function (r1) {
      mergeResults(r1);
      EngApp.stageMatchPick.runPickSession(prefix + ' (2/4 철자 고르기)', words, function (r2) {
        mergeResults(r2);
        runMeaningQuizSession(prefix + ' (3/4 뜻 4지선다)', words, function (r3) {
          mergeResults(r3);
          EngApp.stageSpellSent.runSentenceSession(prefix + ' (4/4 문장 완성)', words, function (r4) {
            mergeResults(r4);
            finalizeAll();
          });
        });
      });
    });
  }

  EngApp.stagePackTest = {
    runMeaningQuizSession: runMeaningQuizSession,
    runPackTestSession: runPackTestSession
  };
})(window);
