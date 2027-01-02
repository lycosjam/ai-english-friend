/* =========================================================
 * math-world/eng-challenge/js/eng-stage-pack-test.js
 * ④ 3단어 종합 4단계 테스트 연속 러너 + 비슷한 뜻 4지선다 세션 (고정 슬롯 적용)
 * 순서: 1) 선 잇기 → 2) 혼동 철자 고르기 → 3) 비슷한 뜻 4지선다 → 4) 문장 빈칸 완성
 * ========================================================= */
(function (global) {
  'use strict';
  const EngApp = (global.EngApp = global.EngApp || {});

  function closeModal() {
    if (EngApp.audioSeq) EngApp.audioSeq.cancel();
    const root = document.getElementById('eng-modal-root');
    if (root) root.innerHTML = '';
  }

  function updateQuizAudio(label, isSpeaking) {
    const pill = document.getElementById('wf-audio-pill');
    const txt = document.getElementById('wf-audio-text');
    const vis = document.getElementById('mq-vis-btn');
    if (pill) pill.classList.toggle('is-speaking', !!isSpeaking);
    if (txt && label) txt.textContent = label;
    if (vis) vis.classList.toggle('is-playing', !!isSpeaking);
  }

  /* ---------- 비슷한 뜻 4지선다 세션 (고정 슬롯 카드 · 유사 의미군 오답) ---------- */
  function runMeaningQuizSession(title, words, onFinish) {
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
      const clean = gen.cleanWord ? gen.cleanWord(w.word) : w.word;
      const opts = EngApp.semantic
        ? EngApp.semantic.buildMeaningChoices(w)
        : [{ label: w.meaning, ok: true }];
      const pct = Math.round(((idx + 1) / words.length) * 100);
      const defaultMeta = '비슷한 뜻 중에서 정확한 한글 뜻을 고르세요';

      const optHtml = opts.map(function (o, oi) {
        const fz = o.label.length >= 9 ? '14.5px' : (o.label.length >= 6 ? '16.5px' : '18px');
        return '<button type="button" class="quiz-opt-btn" style="font-size:' + fz + ';" data-mq="' + oi + '">' + esc(o.label) + '</button>';
      }).join('');

      const wordHtml = '<div class="wf-word-text' + (clean.length >= 8 ? ' is-sm' : '') + '">' + esc(clean) + '</div>';
      const fixedHtml = card
        ? card.render({
            wordObj: w,
            visualId: 'mq-vis-btn',
            visualMode: 'image',
            visualClickable: true,
            wordHtml: wordHtml,
            showMeaning: false,
            audioLabel: defaultMeta
          })
        : '<div class="pk-card"><div class="wf-word-text">' + esc(clean) + '</div></div>';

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
      const visBtn = document.getElementById('mq-vis-btn');
      const meaningSlot = root.querySelector('.wf-slot-meaning');

      function speakCurrent() {
        if (seq) {
          seq.playWordOnce(w, {
            onCue: function (c) { updateQuizAudio(c.label, true); },
            onDone: function () { updateQuizAudio(solved ? '정답 · ' + w.meaning : defaultMeta, false); }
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
      document.getElementById('mq-spk').addEventListener('click', speakCurrent);
      if (visBtn) visBtn.addEventListener('click', speakCurrent);
      nextBtn.addEventListener('click', goNext);

      root.querySelectorAll('[data-mq]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          if (solved) return;
          const opt = opts[Number(btn.getAttribute('data-mq'))];
          if (opt.ok) {
            solved = true;
            btn.classList.add('is-ok');
            gen.playSfx('ok');
            if (meaningSlot) {
              meaningSlot.innerHTML = '<div class="wf-meaning-text">' + esc(w.meaning) + '</div>';
            }
            fb.className = 'st-fb-line is-ok';
            fb.textContent = '정답! "' + w.word + '" = ' + w.meaning;
            results.push({ word: w.word, meaning: w.meaning, ok: !hadWrong });
            if (hadWrong) EngApp.state.addWrongWord(w.word);
            else EngApp.state.removeWrongWord(w.word);
            nextBtn.disabled = false;
            updateQuizAudio('정답 · ' + w.meaning, false);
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

      if (!(EngApp.state.isQuickReviewMode && EngApp.state.isQuickReviewMode())) {
        speakCurrent();
      }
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
