/* =========================================================
 * math-world/eng-challenge/js/eng-stage-word-build.js
 * 1단어 집중 학습 · 전체 단어 완성 (청크 블록 / 글자 블록 / 쿼티 키보드)
 * ========================================================= */
(function (global) {
  'use strict';
  const EngApp = (global.EngApp = global.EngApp || {});
  const QWERTY = [
    ['q','w','e','r','t','y','u','i','o','p'],
    ['a','s','d','f','g','h','j','k','l'],
    ['z','x','c','v','b','n','m']
  ];

  function buildFullWordTray(cleanStr) {
    const gen = EngApp.gen;
    const letters = cleanStr.toLowerCase().split('').filter(function (c) { return /[a-z]/.test(c); });
    const alpha = 'abcdefghijklmnopqrstuvwxyz';
    const extras = [];
    const needExtra = letters.length >= 7 ? 1 : 2;
    let guard = 0;
    while (extras.length < needExtra && guard < 60) {
      guard++;
      const ch = alpha[Math.floor(Math.random() * alpha.length)];
      if (letters.indexOf(ch) < 0 && extras.indexOf(ch) < 0) extras.push(ch);
    }
    return gen.shuffle(letters.concat(extras)).map(function (ch, i) {
      return { id: i, ch: ch, used: false };
    });
  }

  function renderChunkSlotsHtml(chunks, cursor, mergedWord) {
    const esc = EngApp.state.esc;
    if (mergedWord) {
      const smCls = mergedWord.length >= 10 ? ' is-sm' : '';
      return '<div class="sp-slots is-chunk-mode"><span class="sp-chunk-merged' + smCls + '">' + esc(mergedWord) + '</span></div>';
    }
    const html = chunks.map(function (ck, idx) {
      const isCur = idx === cursor;
      const cls = ['sp-slot', 'is-chunk'];
      if (ck.filled) cls.push('is-filled');
      else if (isCur) cls.push('is-blank', 'is-cur');
      else cls.push('is-blank');
      const minW = Math.max(46, Math.min(116, ck.text.length * 14 + 20));
      const box = '<span class="' + cls.join(' ') + '" style="min-width:' + minW + 'px;">' + (ck.filled ? esc(ck.text) : '&nbsp;') + '</span>';
      const sep = ck.sepAfter
        ? '<span class="sp-chunk-sep' + (ck.sepAfter === '-' ? ' is-hyphen' : '') + '">' + esc(ck.sepAfter) + '</span>'
        : '';
      return box + sep;
    }).join('');
    return '<div class="sp-slots is-chunk-mode">' + html + '</div>';
  }

  function renderChunkBuildStep(ctx, buildSpec) {
    const root = ctx.root;
    const wordObj = ctx.wordObj;
    const esc = EngApp.state.esc;
    const gen = EngApp.gen;
    const seq = EngApp.audioSeq;
    const card = EngApp.fixedCard;
    const clean = buildSpec.clean;
    const isQuick = EngApp.state.isQuickReviewMode && EngApp.state.isQuickReviewMode();

    const chunks = buildSpec.chunks.map(function (c) { return Object.assign({}, c); });
    const tray = buildSpec.tray.map(function (t) { return Object.assign({}, t); });
    let cursor = 0;
    let hadWrong = false;
    let usedHint = false;
    let solved = false;

    function inputHtml() {
      return '<div class="sp-tray is-chunk-mode">' + tray.map(function (t) {
        return '<button type="button" class="sp-chip is-chunk' + (t.used ? ' is-used' : '') + '" data-wf-cid="' + t.id + '">' + esc(t.ch) + '</button>';
      }).join('') + '</div>';
    }

    const fixedHtml = card.render({
      wordObj: wordObj,
      cardId: 'wf-card-btn',
      cardClickable: true,
      visualId: 'wf-vis-btn',
      visualMode: 'image',
      visualClickable: true,
      wordSlotId: 'wf-b-slots',
      wordHtml: renderChunkSlotsHtml(chunks, cursor, ''),
      showMeaning: true
    });

    const isCompound = buildSpec.kindKey === 'compound';
    const guideCopy = isCompound
      ? '두 단어 조각을 순서대로 합쳐 단어를 완성하세요'
      : '음절 조각을 차례대로 눌러 단어를 완성하세요';

    const body =
      fixedHtml +
      '<div class="wf-lower-zone">' +
      '<div id="wf-b-input">' + inputHtml() + '</div>' +
      '<div class="st-fb-line" id="wf-b-fb">' + guideCopy + '</div>' +
      '</div>';

    const foot =
      '<button type="button" class="eng-btn eng-btn-soft" id="wf-b-spk">듣기</button>' +
      '<button type="button" class="eng-btn eng-btn-amber" id="wf-b-hint">힌트</button>' +
      '<button type="button" class="eng-btn eng-btn-blue" id="wf-b-done" style="flex:1;" disabled>완료</button>';

    root.innerHTML = ctx.shell(ctx.stepLabel || '전체 단어 완성', ctx.stepPct || 100, body, foot);

    const slotsEl = document.getElementById('wf-b-slots');
    const inputEl = document.getElementById('wf-b-input');
    const fbEl = document.getElementById('wf-b-fb');
    const doneBtn = document.getElementById('wf-b-done');

    function finishFocus() {
      const ok = !hadWrong && !usedHint;
      ctx.onComplete(ok);
    }

    function speakCurrent() {
      if (seq) {
        seq.playWordOnce(wordObj, {
          onCue: function (c) { ctx.updateAudioPill(c.label, true); },
          onDone: function () { ctx.updateAudioPill('', false); }
        });
      } else {
        EngApp.state.speakEn(wordObj.word);
      }
    }

    function handleChunk(tileObj, btnEl) {
      if (solved || cursor < 0 || cursor >= chunks.length) return;
      const expected = chunks[cursor].low;
      if (tileObj && tileObj.low === expected) {
        if (!isQuick) gen.playSfx('pop');
        chunks[cursor].filled = true;
        tileObj.used = true;
        cursor = chunks.findIndex(function (c) { return !c.filled; });
        if (cursor < 0) {
          solved = true;
          slotsEl.innerHTML = renderChunkSlotsHtml(chunks, -1, clean);
          inputEl.innerHTML = inputHtml();
          bindInputs();
          if (!isQuick) gen.playSfx('win');
          fbEl.className = 'st-fb-line is-ok';
          fbEl.textContent = '완성! ' + clean;
          doneBtn.disabled = false;
          if (!isQuick && seq) {
            seq.playWordOnce(wordObj, {
              onCue: function (c) { ctx.updateAudioPill(c.label, true); },
              onDone: function () {
                if (ctx.isDisposed()) return;
                ctx.updateAudioPill('', false);
                ctx.setAutoTimer(finishFocus, 600);
              }
            });
          } else if (!isQuick) {
            EngApp.state.speakEn(wordObj.word);
            ctx.setAutoTimer(finishFocus, 850);
          }
        } else {
          slotsEl.innerHTML = renderChunkSlotsHtml(chunks, cursor, '');
          inputEl.innerHTML = inputHtml();
          bindInputs();
        }
      } else {
        hadWrong = true;
        if (!isQuick) gen.playSfx('bad');
        fbEl.className = 'st-fb-line is-bad';
        fbEl.textContent = '다른 조각이에요. 발음을 듣고 다시 눌러 보세요';
        if (btnEl) {
          btnEl.classList.add('is-wrong');
          setTimeout(function () { btnEl.classList.remove('is-wrong'); }, 320);
        }
      }
    }

    function bindInputs() {
      inputEl.querySelectorAll('[data-wf-cid]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          const tile = tray.find(function (t) { return t.id === Number(btn.getAttribute('data-wf-cid')); });
          if (tile && !tile.used) handleChunk(tile, btn);
        });
      });
    }

    bindInputs();

    document.getElementById('wf-b-hint').addEventListener('click', function () {
      if (solved || cursor < 0) return;
      usedHint = true;
      const expected = chunks[cursor].low;
      const tile = tray.find(function (t) { return !t.used && t.low === expected; });
      if (tile) handleChunk(tile, null);
    });
    document.getElementById('wf-b-spk').addEventListener('click', speakCurrent);
    const cardBtn = document.getElementById('wf-card-btn');
    if (cardBtn) cardBtn.addEventListener('click', speakCurrent);
    document.getElementById('wf-close').addEventListener('click', ctx.onClose);
    doneBtn.addEventListener('click', finishFocus);

    // 청크 모드에서는 낱글자 키보드 입력으로 오답이 나지 않도록 비활성화
    ctx.setKeyHandler(function () {});

    if (!isQuick) {
      speakCurrent();
    }
  }

  function renderFullBuildStep(ctx) {
    const root = ctx.root;
    const wordObj = ctx.wordObj;
    const esc = EngApp.state.esc;
    const gen = EngApp.gen;
    const seq = EngApp.audioSeq;
    const card = EngApp.fixedCard;
    const clean = ctx.clean || (ctx.core && ctx.core.clean) || gen.cleanWord(wordObj.word);
    const buildInputMode = ctx.inputMode === 'qwerty' ? 'qwerty' : 'blocks';

    // 글자 블록 모드(blockBuild)일 때만 청크 조립 분기 (쿼티 키보드는 1글자 입력 유지)
    if (buildInputMode === 'blocks' && EngApp.phonics && EngApp.phonics.buildWordBuildSpec) {
      const useChunks = EngApp.state.isLongWordChunkBuildEnabled
        ? EngApp.state.isLongWordChunkBuildEnabled()
        : true;
      const spec = EngApp.phonics.buildWordBuildSpec(wordObj, { useChunks: useChunks });
      if (spec && spec.mode === 'chunks' && spec.chunks.length >= 2) {
        renderChunkBuildStep(ctx, spec);
        return;
      }
    }

    const slots = clean.split('').map(function (ch) {
      const isAlpha = /[a-zA-Z]/.test(ch);
      return { ch: ch, low: ch.toLowerCase(), isAlpha: isAlpha, isBlank: isAlpha, filled: !isAlpha };
    });
    const tray = buildFullWordTray(clean);
    let cursor = slots.findIndex(function (s) { return !s.filled; });
    let hadWrong = false;
    let usedHint = false;
    let solved = false;

    function inputHtml() {
      if (buildInputMode === 'qwerty') {
        return '<div class="sp-qwerty">' + QWERTY.map(function (row) {
          return '<div class="sp-qrow">' + row.map(function (ch) {
            return '<button type="button" class="sp-qkey" data-wf-key="' + ch + '">' + ch + '</button>';
          }).join('') + '</div>';
        }).join('') + '</div>';
      }
      return '<div class="sp-tray">' + tray.map(function (t) {
        return '<button type="button" class="sp-chip' + (t.used ? ' is-used' : '') + '" data-wf-tid="' + t.id + '">' + esc(t.ch) + '</button>';
      }).join('') + '</div>';
    }

    const fixedHtml = card.render({
      wordObj: wordObj,
      cardId: 'wf-card-btn',
      cardClickable: true,
      visualId: 'wf-vis-btn',
      visualMode: 'image',
      visualClickable: true,
      wordSlotId: 'wf-b-slots',
      wordHtml: ctx.buildWordSlotsHtml(slots, { cursor: cursor }),
      showMeaning: true
    });

    const guideCopy = buildInputMode === 'qwerty'
      ? '키보드로 알파벳을 차례대로 입력해 단어를 완성하세요'
      : '글자 블록을 차례대로 눌러 단어를 완성하세요';

    const body =
      fixedHtml +
      '<div class="wf-lower-zone">' +
      '<div id="wf-b-input">' + inputHtml() + '</div>' +
      '<div class="st-fb-line" id="wf-b-fb">' + guideCopy + '</div>' +
      '</div>';

    const foot =
      '<button type="button" class="eng-btn eng-btn-soft" id="wf-b-spk">듣기</button>' +
      '<button type="button" class="eng-btn eng-btn-amber" id="wf-b-hint">힌트</button>' +
      '<button type="button" class="eng-btn eng-btn-blue" id="wf-b-done" style="flex:1;" disabled>완료</button>';

    root.innerHTML = ctx.shell(ctx.stepLabel || '전체 단어 완성', ctx.stepPct || 100, body, foot);

    const slotsEl = document.getElementById('wf-b-slots');
    const inputEl = document.getElementById('wf-b-input');
    const fbEl = document.getElementById('wf-b-fb');
    const doneBtn = document.getElementById('wf-b-done');

    function finishFocus() {
      const ok = !hadWrong && !usedHint;
      ctx.onComplete(ok);
    }

    function speakCurrent() {
      if (seq) {
        seq.playWordOnce(wordObj, {
          onCue: function (c) { ctx.updateAudioPill(c.label, true); },
          onDone: function () { ctx.updateAudioPill('', false); }
        });
      } else {
        EngApp.state.speakEn(wordObj.word);
      }
    }

    function handleChar(ch, btnEl, tileObj) {
      if (solved || cursor < 0 || cursor >= slots.length) return;
      const expected = slots[cursor].low;
      if (String(ch).toLowerCase() === expected) {
        gen.playSfx('pop');
        slots[cursor].filled = true;
        if (tileObj) tileObj.used = true;
        else {
          const mt = tray.find(function (t) { return !t.used && t.ch === expected; });
          if (mt) mt.used = true;
        }
        cursor = slots.findIndex(function (s) { return !s.filled; });
        slotsEl.innerHTML = ctx.buildWordSlotsHtml(slots, { cursor: cursor });
        if (buildInputMode === 'blocks') {
          inputEl.innerHTML = inputHtml();
          bindInputs();
        }
        if (cursor < 0) {
          solved = true;
          gen.playSfx('win');
          fbEl.className = 'st-fb-line is-ok';
          fbEl.textContent = '완성! ' + clean;
          doneBtn.disabled = false;
          if (seq) {
            seq.playWordOnce(wordObj, {
              onCue: function (c) { ctx.updateAudioPill(c.label, true); },
              onDone: function () {
                if (ctx.isDisposed()) return;
                ctx.updateAudioPill('', false);
                ctx.setAutoTimer(finishFocus, 600);
              }
            });
          } else {
            EngApp.state.speakEn(wordObj.word);
            ctx.setAutoTimer(finishFocus, 850);
          }
        }
      } else {
        hadWrong = true;
        gen.playSfx('bad');
        fbEl.className = 'st-fb-line is-bad';
        fbEl.textContent = '다른 글자예요. 발음을 듣고 다시 눌러 보세요';
        if (btnEl) {
          btnEl.classList.add('is-wrong');
          setTimeout(function () { btnEl.classList.remove('is-wrong'); }, 300);
        }
      }
    }

    function bindInputs() {
      inputEl.querySelectorAll('[data-wf-tid]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          const tile = tray.find(function (t) { return t.id === Number(btn.getAttribute('data-wf-tid')); });
          if (tile && !tile.used) handleChar(tile.ch, btn, tile);
        });
      });
      inputEl.querySelectorAll('[data-wf-key]').forEach(function (btn) {
        btn.addEventListener('click', function () { handleChar(btn.getAttribute('data-wf-key'), btn, null); });
      });
    }

    bindInputs();

    document.getElementById('wf-b-hint').addEventListener('click', function () {
      if (solved || cursor < 0) return;
      usedHint = true;
      handleChar(slots[cursor].low, null, null);
    });
    document.getElementById('wf-b-spk').addEventListener('click', speakCurrent);
    const cardBtn = document.getElementById('wf-card-btn');
    if (cardBtn) cardBtn.addEventListener('click', speakCurrent);
    document.getElementById('wf-close').addEventListener('click', ctx.onClose);
    doneBtn.addEventListener('click', finishFocus);

    ctx.setKeyHandler(function (e) {
      if (!solved && /^[a-zA-Z]$/.test(e.key)) handleChar(e.key.toLowerCase(), null, null);
    });
    if (!(EngApp.state.isQuickReviewMode && EngApp.state.isQuickReviewMode())) {
      speakCurrent();
    }
  }

  EngApp.stageWordBuild = { renderFullBuildStep: renderFullBuildStep };
})(window);
