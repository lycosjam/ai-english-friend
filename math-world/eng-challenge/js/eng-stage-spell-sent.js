/* =========================================================
 * math-world/eng-challenge/js/eng-stage-spell-sent.js
 * ④ Spell it (파닉스 음가 · 사이트워드 빈칸 + 글자 블록/쿼티 전환)
 * ⑤ Sentence Time (Word Bank 문장 빈칸 + 선택 문장 자동 발음 대기 + 따라 읽기)
 * ========================================================= */
(function (global) {
  'use strict';
  const EngApp = (global.EngApp = global.EngApp || {});
  const QWERTY = [
    ['q','w','e','r','t','y','u','i','o','p'],
    ['a','s','d','f','g','h','j','k','l'],
    ['z','x','c','v','b','n','m']
  ];

  function closeModal() {
    if (EngApp.audioSeq) EngApp.audioSeq.cancel();
    const root = document.getElementById('eng-modal-root');
    if (root) root.innerHTML = '';
  }

  function buildStickerHtml(wordObj) {
    const url = EngApp.data && EngApp.data.getStickerUrl ? EngApp.data.getStickerUrl(wordObj) : '';
    if (!url) return '';
    const esc = EngApp.state.esc;
    return (
      '<div class="st-sticker-mini">' +
      '<img src="' + esc(url) + '" alt="' + esc(wordObj.word) + '" onerror="this.parentElement.style.display=\'none\'" />' +
      '</div>'
    );
  }

  /* ---------- ④ Spell it (파닉스 / 사이트워드 빈칸 쓰기) ---------- */
  function runSpellSession(title, words, onFinish) {
    const root = document.getElementById('eng-modal-root');
    if (!root || !words || !words.length) return;
    const esc = EngApp.state.esc;
    const gen = EngApp.gen;

    let idx = 0;
    let inputMode = 'blocks';
    const results = [];
    let autoTimer = null;
    let keyHandler = null;

    function cleanup() {
      clearTimeout(autoTimer);
      autoTimer = null;
      if (EngApp.audioSeq) EngApp.audioSeq.cancel();
      if (keyHandler) { global.removeEventListener('keydown', keyHandler); keyHandler = null; }
    }

    function paintWord() {
      cleanup();
      const w = words[idx];
      const spec = gen.buildSpellSpec(w);
      const slots = spec.slots;
      const tray = spec.tray;
      let cursor = slots.findIndex(function (s) { return !s.filled; });
      let wrongCnt = 0;
      let usedHint = false;
      let solved = false;
      const pct = Math.round(((idx + 1) / words.length) * 100);
      const compact = slots.length >= 7;

      function advanceCursor() {
        cursor = slots.findIndex(function (s) { return !s.filled; });
      }

      function renderSlotsHtml() {
        return slots.map(function (s, si) {
          if (!s.isAlpha) return '<span style="font-weight:900;color:#8C8275;padding:0 2px;">' + esc(s.ch) + '</span>';
          const cls = ['sp-slot'];
          if (compact) cls.push('is-sm');
          if (!s.isBlank) cls.push('is-solid');
          else if (s.filled) cls.push('is-filled');
          else if (si === cursor) cls.push('is-blank is-cur');
          else cls.push('is-blank');
          return '<span class="' + cls.join(' ') + '">' + (s.filled ? esc(s.ch) : '&nbsp;') + '</span>';
        }).join('');
      }

      function renderInputAreaHtml() {
        if (inputMode === 'qwerty') {
          return '<div class="sp-qwerty">' + QWERTY.map(function (row) {
            return '<div class="sp-qrow">' + row.map(function (ch) {
              return '<button type="button" class="sp-qkey" data-sp-key="' + ch + '">' + ch + '</button>';
            }).join('') + '</div>';
          }).join('') + '</div>';
        }
        return '<div class="sp-tray">' + tray.map(function (t) {
          return '<button type="button" class="sp-chip' + (t.used ? ' is-used' : '') + '" data-sp-tid="' + t.id + '">' + esc(t.ch) + '</button>';
        }).join('') + '</div>';
      }

      root.innerHTML =
        '<div class="eng-backdrop">' +
        '<div class="eng-modal" role="dialog" aria-modal="true" aria-label="' + esc(title) + '">' +
        '<div class="eng-modal-head">' +
        '<h2 class="eng-modal-title">' + esc(title) + ' (' + (idx + 1) + '/' + words.length + ')</h2>' +
        '<button type="button" class="eng-modal-close" id="st-close">✕</button>' +
        '</div>' +
        '<div class="eng-modal-body" style="text-align:center;">' +
        '<div class="st-prog-track"><div class="st-prog-fill" style="width:' + pct + '%"></div></div>' +
        '<div class="trace-mode-seg">' +
        '<button type="button" class="trace-seg-btn' + (inputMode === 'blocks' ? ' is-on' : '') + '" data-sp-mode="blocks">글자 블록</button>' +
        '<button type="button" class="trace-seg-btn' + (inputMode === 'qwerty' ? ' is-on' : '') + '" data-sp-mode="qwerty">쿼티 키보드</button>' +
        '</div>' +
        '<div class="pk-card">' +
        buildStickerHtml(w) +
        '<div class="pk-ko">' + esc(w.meaning) + '</div>' +
        (spec.isSight ? '<div class="sp-badge">통암기 단어</div>' : '') +
        '<div class="sp-slots" id="sp-slots">' + renderSlotsHtml() + '</div>' +
        '</div>' +
        '<div id="sp-input-wrap">' + renderInputAreaHtml() + '</div>' +
        '<div class="st-fb-line" id="sp-fb">빈칸에 들어갈 알파벳을 골라 주세요</div>' +
        '</div>' +
        '<div class="eng-modal-foot">' +
        '<button type="button" class="eng-btn eng-btn-soft" id="sp-spk">듣기</button>' +
        '<button type="button" class="eng-btn eng-btn-amber" id="sp-hint">힌트</button>' +
        '<button type="button" class="eng-btn eng-btn-blue" id="sp-next" style="flex:1;" disabled>다음 ▶</button>' +
        '</div>' +
        '</div>' +
        '</div>';

      const slotsEl = document.getElementById('sp-slots');
      const inputWrap = document.getElementById('sp-input-wrap');
      const fbEl = document.getElementById('sp-fb');
      const nextBtn = document.getElementById('sp-next');

      function goNext() {
        cleanup();
        if (idx + 1 < words.length) { idx += 1; paintWord(); }
        else onFinish(results);
      }

      function onWordSolved() {
        solved = true;
        gen.playSfx('ok');
        EngApp.state.speakEn(w.word);
        fbEl.className = 'st-fb-line is-ok';
        fbEl.textContent = '완성! "' + spec.clean + '" 아주 잘했어요!';
        const cleanOk = wrongCnt === 0 && !usedHint;
        results.push({ word: w.word, meaning: w.meaning, ok: cleanOk });
        if (cleanOk) EngApp.state.removeWrongWord(w.word);
        else EngApp.state.addWrongWord(w.word);
        nextBtn.disabled = false;
        autoTimer = setTimeout(goNext, 900);
      }

      function handleLetter(ch, btnEl, tileObj) {
        if (solved || cursor < 0 || cursor >= slots.length) return;
        const expected = slots[cursor].low;
        if (String(ch).toLowerCase() === expected) {
          gen.playSfx('pop');
          slots[cursor].filled = true;
          if (tileObj) tileObj.used = true;
          else {
            const matchTile = tray.find(function (t) { return !t.used && t.ch === expected; });
            if (matchTile) matchTile.used = true;
          }
          advanceCursor();
          slotsEl.innerHTML = renderSlotsHtml();
          if (inputMode === 'blocks') {
            inputWrap.innerHTML = renderInputAreaHtml();
            bindInputButtons();
          }
          if (cursor < 0) onWordSolved();
        } else {
          wrongCnt += 1;
          gen.playSfx('bad');
          fbEl.className = 'st-fb-line is-bad';
          fbEl.textContent = '조금 달라요! 소리를 듣고 다시 골라 볼까요?';
          if (btnEl) {
            btnEl.classList.remove('is-wrong');
            void btnEl.offsetWidth;
            btnEl.classList.add('is-wrong');
            setTimeout(function () { btnEl.classList.remove('is-wrong'); }, 340);
          }
        }
      }

      function bindInputButtons() {
        inputWrap.querySelectorAll('[data-sp-tid]').forEach(function (btn) {
          btn.addEventListener('click', function () {
            const tid = Number(btn.getAttribute('data-sp-tid'));
            const tile = tray.find(function (t) { return t.id === tid; });
            if (tile && !tile.used) handleLetter(tile.ch, btn, tile);
          });
        });
        inputWrap.querySelectorAll('[data-sp-key]').forEach(function (btn) {
          btn.addEventListener('click', function () {
            handleLetter(btn.getAttribute('data-sp-key'), btn, null);
          });
        });
      }

      bindInputButtons();

      root.querySelectorAll('[data-sp-mode]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          const nextMode = btn.getAttribute('data-sp-mode');
          if (nextMode === inputMode) return;
          inputMode = nextMode;
          root.querySelectorAll('[data-sp-mode]').forEach(function (b) {
            b.classList.toggle('is-on', b.getAttribute('data-sp-mode') === inputMode);
          });
          inputWrap.innerHTML = renderInputAreaHtml();
          bindInputButtons();
        });
      });

      document.getElementById('sp-hint').addEventListener('click', function () {
        if (solved || cursor < 0) return;
        usedHint = true;
        const expected = slots[cursor].low;
        fbEl.className = 'st-fb-line';
        fbEl.textContent = '힌트: "' + expected + '" 글자를 채웠어요!';
        handleLetter(expected, null, null);
      });
      document.getElementById('sp-spk').addEventListener('click', function () { EngApp.state.speakEn(w.word); });
      document.getElementById('st-close').addEventListener('click', function () { cleanup(); closeModal(); });
      nextBtn.addEventListener('click', goNext);

      keyHandler = function (e) {
        if (!solved && /^[a-zA-Z]$/.test(e.key)) handleLetter(e.key.toLowerCase(), null, null);
      };
      global.addEventListener('keydown', keyHandler);

      if (cursor < 0) onWordSolved();
      else EngApp.state.speakEn(w.word);
    }

    paintWord();
  }

  /* ---------- ⑤ Sentence Time (1번부터 자동 발음 · 번호 전환 시 해당 문장 발음 대기) ---------- */
  function runSentenceSession(title, words, onFinish) {
    const root = document.getElementById('eng-modal-root');
    if (!root || !words || !words.length) return;
    const esc = EngApp.state.esc;
    const gen = EngApp.gen;
    const seq = EngApp.audioSeq;

    const batches = [];
    for (let i = 0; i < words.length; i += 3) batches.push(words.slice(i, i + 3));

    let bIdx = 0;
    const allResults = [];
    let nextSpeakTimer = null;
    let disposed = false;

    function clearAudioTimers() {
      clearTimeout(nextSpeakTimer);
      nextSpeakTimer = null;
      if (seq) seq.cancel();
    }

    function paintBatch() {
      clearAudioTimers();
      const batch = batches[bIdx];
      const states = batch.map(function (w) {
        return {
          w: w,
          clean: gen.cleanWord(w.word),
          sentText: w.sentEn || ('I see {{' + gen.cleanWord(w.word) + '}}.'),
          filled: false,
          reads: 0,
          hadWrong: false
        };
      });
      const bank = gen.shuffle(states.map(function (st, si) {
        return { si: si, label: st.clean, used: false };
      }));
      let activeIdx = 0;
      const pct = Math.round(((bIdx + 1) / batches.length) * 100);

      function speakSentence(si, onDone) {
        clearAudioTimers();
        const st = states[si];
        if (!st || disposed) return;
        if (seq && seq.playSentence) {
          seq.playSentence(st.sentText, {
            onDone: function () {
              if (!disposed && typeof onDone === 'function') onDone();
            }
          });
        } else {
          EngApp.state.speakEn(st.sentText);
          if (typeof onDone === 'function') {
            nextSpeakTimer = setTimeout(function () {
              if (!disposed) onDone();
            }, 1400);
          }
        }
      }

      function renderBody() {
        const bankHtml = bank.map(function (b, bi) {
          return '<button type="button" class="sn-bank-chip' + (b.used ? ' is-used' : '') + '" data-sn-bank="' + bi + '">' + esc(b.label) + '</button>';
        }).join('');

        const cardsHtml = states.map(function (st, si) {
          const cls = st.filled ? 'is-done' : (si === activeIdx ? 'is-active' : '');
          const sentHtml = gen.formatSentenceHtml(st.sentText, st.w.sentSw, st.filled ? st.clean : '');
          const dotsHtml = [0, 1, 2].map(function (di) {
            return '<button type="button" class="sn-dot-btn' + (di < st.reads ? ' is-on' : '') + '" data-sn-read="' + si + '" aria-label="따라 읽기 ' + (di + 1) + '">' + (di < st.reads ? '✓' : (di + 1)) + '</button>';
          }).join('');
          return (
            '<div class="sn-card ' + cls + '" data-sn-card="' + si + '">' +
            '<div class="sn-en">' + (si + 1) + '. ' + sentHtml + '</div>' +
            '<div class="sn-ko">' + esc(st.w.sentKo || st.w.meaning) + '</div>' +
            (st.filled
              ? '<div class="sn-read-row">' +
                '<button type="button" class="eng-btn eng-btn-soft" style="padding:5px 10px;font-size:12px;" data-sn-spk="' + si + '">문장 듣기</button>' +
                '<div class="sn-dots"><span style="font-size:11.5px;font-weight:800;color:#645B50;align-self:center;margin-right:2px;">따라 읽기</span>' + dotsHtml + '</div>' +
                '</div>'
              : '') +
            '</div>'
          );
        }).join('');

        const allFilled = states.every(function (s) { return s.filled; });
        root.innerHTML =
          '<div class="eng-backdrop">' +
          '<div class="eng-modal is-toss-study" role="dialog" aria-modal="true" aria-label="' + esc(title) + '">' +
          '<div class="eng-modal-head">' +
          '<h2 class="eng-modal-title">' + esc(title) + (batches.length > 1 ? ' (' + (bIdx + 1) + '/' + batches.length + ')' : '') + '</h2>' +
          '<button type="button" class="eng-modal-close" id="st-close">✕</button>' +
          '</div>' +
          '<div class="eng-modal-body">' +
          '<div class="st-prog-track"><div class="st-prog-fill" style="width:' + pct + '%"></div></div>' +
          '<div class="pl-desc">문장 소리를 듣고 보기에서 알맞은 단어를 골라 보세요!</div>' +
          '<div class="sn-bank">' + bankHtml + '</div>' +
          '<div>' + cardsHtml + '</div>' +
          '<div class="st-fb-line" id="sn-fb">' + (allFilled ? '문장을 모두 완성했어요! 소리 내어 읽어 보고 완료를 누르세요.' : ((activeIdx + 1) + '번 문장을 듣고 알맞은 단어를 골라 보세요')) + '</div>' +
          '</div>' +
          '<div class="eng-modal-foot">' +
          '<button type="button" class="eng-btn eng-btn-green" id="sn-next" style="width:100%;"' + (allFilled ? '' : ' disabled') + '>' +
          (bIdx + 1 < batches.length ? '다음 문장 묶음 ▶' : '문장 완성 완료 ▶') +
          '</button>' +
          '</div>' +
          '</div>' +
          '</div>';

        document.getElementById('st-close').addEventListener('click', function () {
          disposed = true;
          clearAudioTimers();
          closeModal();
        });

        root.querySelectorAll('[data-sn-card]').forEach(function (card) {
          card.addEventListener('click', function () {
            const ci = Number(card.getAttribute('data-sn-card'));
            if (states[ci].filled) return;
            const changed = ci !== activeIdx;
            activeIdx = ci;
            if (changed) renderBody();
            speakSentence(ci);
          });
        });

        root.querySelectorAll('[data-sn-bank]').forEach(function (btn) {
          btn.addEventListener('click', function () {
            const bItem = bank[Number(btn.getAttribute('data-sn-bank'))];
            const target = states[activeIdx];
            if (!bItem || bItem.used || !target || target.filled) return;
            if (bItem.label.toLowerCase() === target.clean.toLowerCase()) {
              const solvedIdx = activeIdx;
              bItem.used = true;
              target.filled = true;
              gen.playSfx('ok');
              const nextOpen = states.findIndex(function (s) { return !s.filled; });
              if (nextOpen >= 0) activeIdx = nextOpen;
              renderBody();
              speakSentence(solvedIdx, function () {
                if (nextOpen >= 0 && !states[nextOpen].filled && activeIdx === nextOpen) {
                  nextSpeakTimer = setTimeout(function () {
                    if (!disposed && !states[nextOpen].filled && activeIdx === nextOpen) {
                      speakSentence(nextOpen);
                    }
                  }, 420);
                }
              });
            } else {
              target.hadWrong = true;
              gen.playSfx('bad');
              const fb = document.getElementById('sn-fb');
              if (fb) { fb.className = 'st-fb-line is-bad'; fb.textContent = '문장 소리와 뜻을 다시 듣고 골라 볼까요?'; }
              btn.classList.add('is-wrong');
              setTimeout(function () { btn.classList.remove('is-wrong'); }, 340);
            }
          });
        });

        root.querySelectorAll('[data-sn-spk]').forEach(function (btn) {
          btn.addEventListener('click', function (e) {
            e.stopPropagation();
            speakSentence(Number(btn.getAttribute('data-sn-spk')));
          });
        });

        root.querySelectorAll('[data-sn-read]').forEach(function (btn) {
          btn.addEventListener('click', function (e) {
            e.stopPropagation();
            const si = Number(btn.getAttribute('data-sn-read'));
            const st = states[si];
            if (!st) return;
            st.reads = Math.min(3, st.reads + 1);
            gen.playSfx('pop');
            renderBody();
            speakSentence(si);
          });
        });

        document.getElementById('sn-next').addEventListener('click', function () {
          clearAudioTimers();
          states.forEach(function (st) {
            const ok = !st.hadWrong;
            allResults.push({ word: st.w.word, meaning: st.w.meaning, ok: ok });
            if (ok) EngApp.state.removeWrongWord(st.w.word);
            else EngApp.state.addWrongWord(st.w.word);
          });
          if (bIdx + 1 < batches.length) { bIdx += 1; paintBatch(); }
          else { disposed = true; onFinish(allResults); }
        });
      }

      renderBody();
      // 진입 시 1번 문장을 먼저 들려주고 단어 선택 대기 (빠른 검수 모드 제외)
      if (!(EngApp.state.isQuickReviewMode && EngApp.state.isQuickReviewMode())) {
        speakSentence(0);
      }
    }

    paintBatch();
  }

  EngApp.stageSpellSent = {
    runSpellSession: runSpellSession,
    runSentenceSession: runSentenceSession
  };
})(window);
