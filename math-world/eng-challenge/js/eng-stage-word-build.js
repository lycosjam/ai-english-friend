/* =========================================================
 * math-world/eng-challenge/js/eng-stage-word-build.js
 * 1단어 집중 학습 · Step 3 전체 단어 완성 (고정 슬롯 + 블록/쿼티)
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

  function renderFullBuildStep(ctx) {
    const root = ctx.root;
    const wordObj = ctx.wordObj;
    const core = ctx.core;
    const esc = EngApp.state.esc;
    const gen = EngApp.gen;
    const seq = EngApp.audioSeq;
    const card = EngApp.fixedCard;
    const clean = core.clean;

    const slots = clean.split('').map(function (ch) {
      const isAlpha = /[a-zA-Z]/.test(ch);
      return { ch: ch, low: ch.toLowerCase(), isAlpha: isAlpha, isBlank: isAlpha, filled: !isAlpha };
    });
    const tray = buildFullWordTray(clean);
    let cursor = slots.findIndex(function (s) { return !s.filled; });
    let buildInputMode = 'blocks';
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
      visualId: 'wf-vis-btn',
      visualMode: 'image',
      visualClickable: true,
      wordSlotId: 'wf-b-slots',
      wordHtml: ctx.buildWordSlotsHtml(slots, { cursor: cursor }),
      showMeaning: true,
      audioLabel: '전체 철자 조립'
    });

    const body =
      fixedHtml +
      '<div class="wf-lower-zone">' +
      '<div class="trace-mode-seg" style="margin:0 0 6px;">' +
      '<button type="button" class="trace-seg-btn is-on" data-wf-imode="blocks">글자 블록</button>' +
      '<button type="button" class="trace-seg-btn" data-wf-imode="qwerty">쿼티 키보드</button>' +
      '</div>' +
      '<div id="wf-b-input">' + inputHtml() + '</div>' +
      '<div class="st-fb-line" id="wf-b-fb">알파벳을 차례대로 눌러 단어를 완성해 보세요!</div>' +
      '</div>';

    const foot =
      '<button type="button" class="eng-btn eng-btn-soft" id="wf-b-spk">듣기</button>' +
      '<button type="button" class="eng-btn eng-btn-amber" id="wf-b-hint">힌트</button>' +
      '<button type="button" class="eng-btn eng-btn-green" id="wf-b-done" style="flex:1;" disabled>완료 ▶</button>';

    root.innerHTML = ctx.shell('3/3 전체 단어 완성', 100, body, foot);

    const slotsEl = document.getElementById('wf-b-slots');
    const inputEl = document.getElementById('wf-b-input');
    const fbEl = document.getElementById('wf-b-fb');
    const doneBtn = document.getElementById('wf-b-done');

    function finishFocus() {
      const ok = !hadWrong && !usedHint;
      if (ok) EngApp.state.removeWrongWord(wordObj.word);
      else EngApp.state.addWrongWord(wordObj.word);
      ctx.onComplete(ok);
    }

    function speakCurrent() {
      if (seq) {
        seq.playWordOnce(wordObj, {
          onCue: function (c) { ctx.updateAudioPill(c.label, true); },
          onDone: function () { ctx.updateAudioPill('전체 철자 조립', false); }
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
          fbEl.textContent = '완성! "' + clean + '" 집중 학습 클리어!';
          doneBtn.disabled = false;
          if (seq) {
            seq.playWordOnce(wordObj, {
              onCue: function (c) { ctx.updateAudioPill(c.label, true); },
              onDone: function () {
                if (ctx.isDisposed()) return;
                ctx.updateAudioPill('완성!', false);
                ctx.setAutoTimer(finishFocus, 650);
              }
            });
          } else {
            EngApp.state.speakEn(wordObj.word);
            ctx.setAutoTimer(finishFocus, 950);
          }
        }
      } else {
        hadWrong = true;
        gen.playSfx('bad');
        fbEl.className = 'st-fb-line is-bad';
        fbEl.textContent = '살짝 달라요! 발음을 듣고 다시 눌러 볼까요?';
        if (btnEl) {
          btnEl.classList.add('is-wrong');
          setTimeout(function () { btnEl.classList.remove('is-wrong'); }, 320);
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
    root.querySelectorAll('[data-wf-imode]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const nm = btn.getAttribute('data-wf-imode');
        if (nm === buildInputMode) return;
        buildInputMode = nm;
        root.querySelectorAll('[data-wf-imode]').forEach(function (b) {
          b.classList.toggle('is-on', b.getAttribute('data-wf-imode') === buildInputMode);
        });
        inputEl.innerHTML = inputHtml();
        bindInputs();
      });
    });

    document.getElementById('wf-b-hint').addEventListener('click', function () {
      if (solved || cursor < 0) return;
      usedHint = true;
      handleChar(slots[cursor].low, null, null);
    });
    document.getElementById('wf-b-spk').addEventListener('click', speakCurrent);
    const visBtn = document.getElementById('wf-vis-btn');
    if (visBtn) visBtn.addEventListener('click', speakCurrent);
    document.getElementById('wf-close').addEventListener('click', ctx.onClose);
    doneBtn.addEventListener('click', finishFocus);

    ctx.setKeyHandler(function (e) {
      if (!solved && /^[a-zA-Z]$/.test(e.key)) handleChar(e.key.toLowerCase(), null, null);
    });
    speakCurrent();
  }

  EngApp.stageWordBuild = { renderFullBuildStep: renderFullBuildStep };
})(window);
