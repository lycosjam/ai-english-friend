/* =========================================================
 * math-world/eng-challenge/js/eng-stage-word-focus.js
 * 포켓몬식 1단어 집중 학습 (3스텝 연속 진행)
 * 1) 만나기 (그림·뜻·발음)
 * 2) 핵심 음가 따라쓰기 (파닉스 핵심 음가만 4선지 쓰기 + 음가·단어 발음)
 * 3) 전체 단어 터치 완성 (블록 / 쿼티 전환, 피로도 최소화)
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
    const root = document.getElementById('eng-modal-root');
    if (root) root.innerHTML = '';
  }

  function stickerHtml(wordObj) {
    const url = EngApp.data && EngApp.data.getStickerUrl ? EngApp.data.getStickerUrl(wordObj) : '';
    if (!url) return '';
    const esc = EngApp.state.esc;
    return '<div class="st-sticker-mini"><img src="' + esc(url) + '" alt="' + esc(wordObj.word) + '" onerror="this.parentElement.style.display=\'none\'" /></div>';
  }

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

  function runWordFocusSession(title, wordObj, onFinish) {
    const root = document.getElementById('eng-modal-root');
    if (!root || !wordObj) return;
    const esc = EngApp.state.esc;
    const gen = EngApp.gen;
    const core = gen.extractCorePhonicsTarget(wordObj);
    const coreLetters = core.coreText.split('').filter(function (c) { return /[a-zA-Z]/.test(c); });
    if (!coreLetters.length) coreLetters.push('a');

    let step = 1; // 1: 만나기, 2: 핵심 음가 쓰기, 3: 전체 단어 터치 완성
    let traceMode = coreLetters.length > 1 && EngApp.state.getTraceMode ? EngApp.state.getTraceMode() : 'letter';
    let traceIdx = 0;
    let buildInputMode = 'blocks';
    let hadWrongBuild = false;
    let usedHint = false;
    let padCtrl = null;
    let autoTimer = null;
    let keyHandler = null;

    function cleanup() {
      clearTimeout(autoTimer);
      autoTimer = null;
      if (padCtrl) { padCtrl.destroy(); padCtrl = null; }
      if (keyHandler) { global.removeEventListener('keydown', keyHandler); keyHandler = null; }
    }

    function shell(stepLabel, pct, bodyHtml, footHtml) {
      return (
        '<div class="eng-backdrop">' +
          '<div class="eng-modal" role="dialog" aria-modal="true" aria-label="' + esc(title) + '">' +
            '<div class="eng-modal-head">' +
              '<h2 class="eng-modal-title">' + esc(title) + ' · ' + esc(stepLabel) + '</h2>' +
              '<button type="button" class="eng-modal-close" id="wf-close">✕</button>' +
            '</div>' +
            '<div class="eng-modal-body" style="text-align:center;">' +
              '<div class="st-prog-track"><div class="st-prog-fill" style="width:' + pct + '%"></div></div>' +
              bodyHtml +
            '</div>' +
            '<div class="eng-modal-foot">' + footHtml + '</div>' +
          '</div>' +
        '</div>'
      );
    }

    /* ---------- STEP 1: 단어 만나기 (소리·그림·뜻·핵심 음가) ---------- */
    function renderMeet() {
      cleanup();
      const body =
        '<div class="pk-card">' +
          stickerHtml(wordObj) +
          '<div style="font-family:Fredoka,sans-serif;font-size:38px;font-weight:700;color:#2B2620;line-height:1.1;">' + esc(wordObj.word) + '</div>' +
          (wordObj.syllables ? '<div style="font-size:13px;font-weight:800;color:#8C8275;margin-top:3px;">' + esc(wordObj.syllables) + '</div>' : '') +
          '<div class="pk-ko" style="margin-top:6px;">' + esc(wordObj.meaning) + '</div>' +
          '<div class="sp-badge">' + esc(core.phonicsLabel) + '</div>' +
          '<div style="margin-top:12px;display:flex;justify-content:center;gap:8px;flex-wrap:wrap;">' +
            '<button type="button" class="eng-btn eng-btn-blue" id="wf-spk-word" style="padding:8px 14px;font-size:13px;">단어 발음 듣기</button>' +
            (!core.isSight ? '<button type="button" class="eng-btn eng-btn-amber" id="wf-spk-ph" style="padding:8px 14px;font-size:13px;">핵심 음가 "' + esc(core.coreText) + '" 듣기</button>' : '') +
          '</div>' +
        '</div>' +
        '<div class="st-fb-line">소리를 들으며 단어와 핵심 음가를 눈에 담아 보세요!</div>';
      const foot = '<button type="button" class="eng-btn eng-btn-green" id="wf-go-trace" style="width:100%;">2단계 · 핵심 음가 따라쓰기 ▶</button>';

      root.innerHTML = shell('1/3 만나기', 33, body, foot);
      document.getElementById('wf-close').addEventListener('click', function () { cleanup(); closeModal(); });
      document.getElementById('wf-spk-word').addEventListener('click', function () { EngApp.state.speakEn(wordObj.word); });
      const phBtn = document.getElementById('wf-spk-ph');
      if (phBtn) phBtn.addEventListener('click', function () { gen.speakPhonicsAndWord(core.coreText, wordObj); });
      document.getElementById('wf-go-trace').addEventListener('click', function () {
        gen.playSfx('pop');
        step = 2;
        traceIdx = 0;
        renderCoreTrace();
      });
      gen.speakPhonicsAndWord(core.coreText, wordObj);
    }

    /* ---------- STEP 2: 핵심 음가만 4선지 따라쓰기 + 음가 발음 ---------- */
    function renderCoreTrace() {
      cleanup();
      const canToggle = coreLetters.length > 1;
      const effMode = canToggle ? traceMode : 'letter';
      const targetStr = effMode === 'letter' ? coreLetters[traceIdx] : core.coreText;
      const compact = core.slots.length >= 7;

      const wordSlotsHtml = core.slots.map(function (s) {
        if (!s.isAlpha) return '<span style="font-weight:900;color:#8C8275;padding:0 2px;">' + esc(s.ch) + '</span>';
        const cls = ['sp-slot', compact ? 'is-sm' : '', s.isBlank ? 'is-blank is-cur' : 'is-solid'];
        return '<span class="' + cls.join(' ') + '">' + esc(s.ch) + '</span>';
      }).join('');

      const modeSegHtml = canToggle
        ? '<div class="trace-mode-seg">' +
            '<button type="button" class="trace-seg-btn' + (traceMode === 'letter' ? ' is-on' : '') + '" data-wf-tmode="letter">한 글자씩</button>' +
            '<button type="button" class="trace-seg-btn' + (traceMode === 'word' ? ' is-on' : '') + '" data-wf-tmode="word">음가 묶음</button>' +
          '</div>'
        : '';

      const body =
        modeSegHtml +
        '<div class="trace-word-head">' +
          '<div style="text-align:left;">' +
            '<div style="font-size:12px;font-weight:800;color:#645B50;">' + esc(core.phonicsLabel) + '</div>' +
            '<div class="trace-word-ko" style="font-size:16px;">' + esc(wordObj.meaning) + ' · 핵심 <strong style="font-family:Fredoka,sans-serif;color:#D97706;">' + esc(core.coreText) + '</strong></div>' +
          '</div>' +
          '<button type="button" class="eng-btn eng-btn-blue" id="wf-tr-spk" style="padding:7px 11px;font-size:12.5px;">음가·단어</button>' +
        '</div>' +
        '<div class="sp-slots" style="margin:6px 0 8px;">' + wordSlotsHtml + '</div>' +
        '<div class="trace-bar">' +
          '<span>' + (effMode === 'letter' ? '핵심 글자 "' + esc(targetStr) + '" (' + (traceIdx + 1) + '/' + coreLetters.length + ')' : '핵심 음가 "' + esc(core.coreText) + '" 따라쓰기') + '</span>' +
          '<span id="wf-ink-pct">0%</span>' +
        '</div>' +
        '<div class="trace-pad-box">' +
          '<canvas id="wf-trace-canvas" class="trace-canvas' + (effMode === 'letter' ? ' is-tall' : '') + '"></canvas>' +
          '<div class="trace-pass-badge is-hidden" id="wf-pass-badge">참 잘했어요!</div>' +
        '</div>' +
        '<div style="display:flex;justify-content:space-between;gap:8px;">' +
          '<button type="button" class="eng-btn eng-btn-soft" id="wf-demo-btn" style="padding:7px 12px;font-size:12.5px;">획순 다시 보기</button>' +
          '<button type="button" class="eng-btn eng-btn-soft" id="wf-clear-btn" style="padding:7px 12px;font-size:12.5px;">지우기</button>' +
        '</div>';

      const foot = '<button type="button" class="eng-btn eng-btn-green" id="wf-tr-next" style="width:100%;" disabled>핵심 음가를 따라 쓰면 자동으로 통과돼요!</button>';
      root.innerHTML = shell('2/3 핵심 음가 쓰기', 66, body, foot);

      document.getElementById('wf-close').addEventListener('click', function () { cleanup(); closeModal(); });
      document.getElementById('wf-tr-spk').addEventListener('click', function () { gen.speakPhonicsAndWord(core.coreText, wordObj); });

      root.querySelectorAll('[data-wf-tmode]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          const nextM = btn.getAttribute('data-wf-tmode');
          if (nextM === traceMode) return;
          traceMode = nextM;
          traceIdx = 0;
          if (EngApp.state.setTraceMode) EngApp.state.setTraceMode(traceMode);
          renderCoreTrace();
        });
      });

      const pctEl = document.getElementById('wf-ink-pct');
      const nextBtn = document.getElementById('wf-tr-next');
      const badgeEl = document.getElementById('wf-pass-badge');

      function advanceTrace() {
        clearTimeout(autoTimer);
        if (effMode === 'letter' && traceIdx + 1 < coreLetters.length) {
          traceIdx += 1;
          renderCoreTrace();
        } else {
          step = 3;
          renderFullBuild();
        }
      }

      padCtrl = EngApp.tracePad.mount(document.getElementById('wf-trace-canvas'), {
        text: targetStr,
        mode: effMode,
        round: 1,
        onProgress: function (info) {
          if (pctEl) pctEl.textContent = Math.round((info.ratio || 0) * 100) + '%';
        },
        onPass: function () {
          const isLastCore = effMode === 'word' || traceIdx + 1 >= coreLetters.length;
          if (badgeEl) {
            badgeEl.textContent = isLastCore ? '"' + core.coreText + '" 완성! 발음 들어 봐요!' : '"' + targetStr + '" 완성!';
            badgeEl.classList.remove('is-hidden');
          }
          if (nextBtn) {
            nextBtn.disabled = false;
            nextBtn.textContent = isLastCore ? '3단계 · 전체 단어 완성 ▶' : '다음 글자 쓰기 ▶';
          }
          if (isLastCore) gen.speakPhonicsAndWord(core.coreText, wordObj);
          else EngApp.state.speakEn(targetStr);
          autoTimer = setTimeout(advanceTrace, isLastCore ? 1050 : 750);
        }
      });

      document.getElementById('wf-demo-btn').addEventListener('click', function () { if (padCtrl) padCtrl.replayDemo(); });
      document.getElementById('wf-clear-btn').addEventListener('click', function () { if (padCtrl) padCtrl.clear(); });
      nextBtn.addEventListener('click', advanceTrace);
    }

    /* ---------- STEP 3: 전체 단어 터치 완성 (블록 / 쿼티) ---------- */
    function renderFullBuild() {
      cleanup();
      const clean = core.clean;
      const slots = clean.split('').map(function (ch) {
        const isAlpha = /[a-zA-Z]/.test(ch);
        return { ch: ch, low: ch.toLowerCase(), isAlpha: isAlpha, filled: !isAlpha };
      });
      const tray = buildFullWordTray(clean);
      let cursor = slots.findIndex(function (s) { return !s.filled; });
      let solved = false;
      const compact = slots.length >= 7;

      const slotsHtml = function () {
        return slots.map(function (s, si) {
          if (!s.isAlpha) return '<span style="font-weight:900;color:#8C8275;padding:0 2px;">' + esc(s.ch) + '</span>';
          const cls = ['sp-slot', compact ? 'is-sm' : '', s.filled ? 'is-filled' : (si === cursor ? 'is-blank is-cur' : 'is-blank')];
          return '<span class="' + cls.join(' ') + '">' + (s.filled ? esc(s.ch) : '&nbsp;') + '</span>';
        }).join('');
      };

      const inputHtml = function () {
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
      };

      const body =
        '<div class="trace-mode-seg">' +
          '<button type="button" class="trace-seg-btn' + (buildInputMode === 'blocks' ? ' is-on' : '') + '" data-wf-imode="blocks">글자 블록</button>' +
          '<button type="button" class="trace-seg-btn' + (buildInputMode === 'qwerty' ? ' is-on' : '') + '" data-wf-imode="qwerty">쿼티 키보드</button>' +
        '</div>' +
        '<div class="pk-card">' +
          stickerHtml(wordObj) +
          '<div class="pk-ko">' + esc(wordObj.meaning) + '</div>' +
          '<div class="sp-slots" id="wf-b-slots">' + slotsHtml() + '</div>' +
        '</div>' +
        '<div id="wf-b-input">' + inputHtml() + '</div>' +
        '<div class="st-fb-line" id="wf-b-fb">알파벳을 차례대로 눌러 단어 전체를 완성해 보세요!</div>';

      const foot =
        '<button type="button" class="eng-btn eng-btn-soft" id="wf-b-spk">듣기</button>' +
        '<button type="button" class="eng-btn eng-btn-amber" id="wf-b-hint">힌트</button>' +
        '<button type="button" class="eng-btn eng-btn-green" id="wf-b-done" style="flex:1;" disabled>완료 ▶</button>';

      root.innerHTML = shell('3/3 전체 단어 완성', 100, body, foot);

      const slotsEl = document.getElementById('wf-b-slots');
      const inputEl = document.getElementById('wf-b-input');
      const fbEl = document.getElementById('wf-b-fb');
      const doneBtn = document.getElementById('wf-b-done');

      function finishFocus() {
        cleanup();
        const ok = !hadWrongBuild && !usedHint;
        if (ok) EngApp.state.removeWrongWord(wordObj.word);
        else EngApp.state.addWrongWord(wordObj.word);
        onFinish([{ word: wordObj.word, meaning: wordObj.meaning, ok: ok }]);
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
          slotsEl.innerHTML = slotsHtml();
          if (buildInputMode === 'blocks') {
            inputEl.innerHTML = inputHtml();
            bindInputs();
          }
          if (cursor < 0) {
            solved = true;
            gen.playSfx('win');
            EngApp.state.speakEn(wordObj.word);
            fbEl.className = 'st-fb-line is-ok';
            fbEl.textContent = '완성! "' + clean + '" 집중 학습 클리어!';
            doneBtn.disabled = false;
            autoTimer = setTimeout(finishFocus, 950);
          }
        } else {
          hadWrongBuild = true;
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
      document.getElementById('wf-b-spk').addEventListener('click', function () { EngApp.state.speakEn(wordObj.word); });
      document.getElementById('wf-close').addEventListener('click', function () { cleanup(); closeModal(); });
      doneBtn.addEventListener('click', finishFocus);

      keyHandler = function (e) {
        if (!solved && /^[a-zA-Z]$/.test(e.key)) handleChar(e.key.toLowerCase(), null, null);
      };
      global.addEventListener('keydown', keyHandler);
      EngApp.state.speakEn(wordObj.word);
    }

    renderMeet();
  }

  EngApp.stageWordFocus = { runWordFocusSession: runWordFocusSession };
})(window);
