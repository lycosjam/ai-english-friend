/* =========================================================
 * math-world/eng-challenge/js/eng-stage-play.js
 * ⑥ Play 3종 로테이션 (PACK 번호 순환: 미로 → 미니 워드서치 → 애너그램)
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

  function renderShell(title, bodyHtml, footHtml) {
    const esc = EngApp.state.esc;
    return (
      '<div class="eng-backdrop">' +
        '<div class="eng-modal" role="dialog" aria-modal="true" aria-label="' + esc(title) + '">' +
          '<div class="eng-modal-head">' +
            '<h2 class="eng-modal-title">' + esc(title) + '</h2>' +
            '<button type="button" class="eng-modal-close" id="st-close">✕</button>' +
          '</div>' +
          '<div class="eng-modal-body">' + bodyHtml + '</div>' +
          '<div class="eng-modal-foot">' + footHtml + '</div>' +
        '</div>' +
      '</div>'
    );
  }

  /* ---------- Play 1: 단어 길찾기 미로 (4x6) ---------- */
  function runMaze(title, words, onFinish) {
    const root = document.getElementById('eng-modal-root');
    if (!root || !words.length) return;
    const esc = EngApp.state.esc, gen = EngApp.gen;
    const pz = gen.buildMazePuzzle(words);
    const targetLow = new Set(pz.targets.map(function (t) { return t.toLowerCase(); }));
    const visited = new Set(['0,0']);
    let curR = 0, curC = 0, cleared = false, wrongCnt = 0, autoTimer = null;

    function finishMaze() {
      clearTimeout(autoTimer);
      onFinish(words.map(function (w) { return { word: w.word, meaning: w.meaning, ok: wrongCnt <= 2 }; }));
    }

    function paint() {
      const chipsHtml = pz.targets.map(function (t) { return '<span class="pl-chip">' + esc(t) + '</span>'; }).join('');
      let cellsHtml = '';
      for (let r = 0; r < pz.rows; r++) {
        for (let c = 0; c < pz.cols; c++) {
          const val = pz.grid[r][c], key = r + ',' + c;
          const isStart = r === 0 && c === 0, isGoal = r === pz.rows - 1 && c === pz.cols - 1;
          const cls = ['mz-cell', visited.has(key) ? 'is-step' : (isStart ? 'is-start' : (isGoal ? 'is-goal' : ''))];
          const sub = isStart ? '<span style="font-size:8px;">START</span>' : (isGoal ? '<span style="font-size:8px;">GOAL</span>' : '');
          cellsHtml += '<button type="button" class="' + cls.join(' ') + '" data-mz="' + key + '" style="font-size:' + (val.length >= 7 ? '10px' : '12px') + ';">' + sub + '<span>' + esc(val) + '</span></button>';
        }
      }
      const body =
        '<div class="pl-desc">오늘의 단어만 밟고 상하좌우로 이동해 GOAL에 도착해요!</div>' +
        '<div class="pl-chips">' + chipsHtml + '</div>' +
        '<div class="mz-grid" id="mz-grid">' + cellsHtml + '</div>' +
        '<div class="st-fb-line' + (cleared ? ' is-ok' : '') + '" id="mz-fb">' + (cleared ? 'GOAL 도착! 미로 탈출 성공!' : '초록 칸 옆에 있는 오늘의 단어를 눌러 이동하세요') + '</div>';
      const foot = '<button type="button" class="eng-btn eng-btn-green" id="mz-done" style="width:100%;"' + (cleared ? '' : ' disabled') + '>미로 완료 ▶</button>';
      root.innerHTML = renderShell(title, body, foot);

      document.getElementById('st-close').addEventListener('click', function () { clearTimeout(autoTimer); closeModal(); });
      document.getElementById('mz-done').addEventListener('click', finishMaze);
      root.querySelectorAll('[data-mz]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          if (cleared) return;
          const p = btn.getAttribute('data-mz').split(','), r = Number(p[0]), c = Number(p[1]), key = r + ',' + c;
          const fb = document.getElementById('mz-fb');
          if (visited.has(key)) return;
          if (Math.abs(r - curR) + Math.abs(c - curC) !== 1) {
            fb.className = 'st-fb-line is-bad';
            fb.textContent = '바로 옆(상·하·좌·우) 칸으로만 이동할 수 있어요!';
            return;
          }
          const val = pz.grid[r][c];
          if (targetLow.has(val.toLowerCase())) {
            visited.add(key); curR = r; curC = c;
            gen.playSfx('pop'); EngApp.state.speakEn(val);
            if (r === pz.rows - 1 && c === pz.cols - 1) {
              cleared = true; gen.playSfx('win'); paint();
              autoTimer = setTimeout(finishMaze, 900);
            } else paint();
          } else {
            wrongCnt += 1; gen.playSfx('bad');
            fb.className = 'st-fb-line is-bad';
            fb.textContent = '"' + val + '"은(는) 오늘의 단어가 아니에요!';
            btn.classList.add('is-wrong');
            setTimeout(function () { btn.classList.remove('is-wrong'); }, 320);
          }
        });
      });
    }
    paint();
  }

  /* ---------- Play 2: 미니 워드서치 (드래그 + 시작/끝 탭 지원) ---------- */
  function runWordSearch(title, words, onFinish) {
    const root = document.getElementById('eng-modal-root');
    if (!root || !words.length) return;
    const esc = EngApp.state.esc, gen = EngApp.gen;
    const pz = gen.buildWordSearchPuzzle(words);
    const foundCells = new Set();
    let dragging = false, startRC = null, selKeys = [], autoTimer = null;

    function finishWs() {
      clearTimeout(autoTimer);
      onFinish(words.map(function (w) { return { word: w.word, meaning: w.meaning, ok: true }; }));
    }

    function lineCells(r0, c0, r1, c1) {
      if (r0 !== r1 && c0 !== c1) return [];
      const out = [], dr = r1 === r0 ? 0 : (r1 > r0 ? 1 : -1), dc = c1 === c0 ? 0 : (c1 > c0 ? 1 : -1);
      for (let r = r0, c = c0; ; r += dr, c += dc) {
        out.push(r + ',' + c);
        if (r === r1 && c === c1) break;
      }
      return out;
    }

    function syncHighlights() {
      const gridEl = document.getElementById('ws-grid');
      if (!gridEl) return;
      const selSet = new Set(selKeys);
      gridEl.querySelectorAll('[data-ws]').forEach(function (el) {
        const k = el.getAttribute('data-ws');
        el.classList.toggle('is-sel', selSet.has(k));
        el.classList.toggle('is-found', foundCells.has(k));
      });
    }

    function tryMatch() {
      if (!selKeys.length) return false;
      const joined = selKeys.join('|'), rev = selKeys.slice().reverse().join('|');
      const hit = pz.placements.find(function (p) {
        return !p.found && (p.cells.join('|') === joined || p.cells.join('|') === rev);
      });
      if (!hit) return false;
      hit.found = true;
      hit.cells.forEach(function (k) { foundCells.add(k); });
      selKeys = []; startRC = null;
      gen.playSfx('ok'); EngApp.state.speakEn(hit.word);
      if (pz.placements.every(function (p) { return p.found; })) {
        gen.playSfx('win'); paint(); autoTimer = setTimeout(finishWs, 900);
      } else paint();
      return true;
    }

    function paint() {
      const allFound = pz.placements.every(function (p) { return p.found; });
      const chipsHtml = pz.placements.map(function (p) {
        return '<span class="pl-chip' + (p.found ? ' is-found' : '') + '">' + esc(p.word) + ' (' + esc(p.meaning) + ')</span>';
      }).join('');
      let cellsHtml = '';
      for (let r = 0; r < pz.size; r++) {
        for (let c = 0; c < pz.size; c++) {
          const k = r + ',' + c;
          cellsHtml += '<div class="ws-cell' + (foundCells.has(k) ? ' is-found' : '') + '" data-ws="' + k + '">' + esc(pz.grid[r][c]) + '</div>';
        }
      }
      const body =
        '<div class="pl-desc">가로(→)·세로(↓)로 숨은 단어를 드래그하거나 첫 글자→끝 글자를 눌러 찾아요!</div>' +
        '<div class="pl-chips">' + chipsHtml + '</div>' +
        '<div class="ws-grid" id="ws-grid" style="grid-template-columns:repeat(' + pz.size + ',1fr);">' + cellsHtml + '</div>' +
        '<div class="st-fb-line' + (allFound ? ' is-ok' : '') + '" id="ws-fb">' + (allFound ? '숨은 단어를 모두 찾았어요!' : '찾을 단어를 손가락으로 쭉 그어 보세요') + '</div>';
      const foot = '<button type="button" class="eng-btn eng-btn-green" id="ws-done" style="width:100%;"' + (allFound ? '' : ' disabled') + '>워드서치 완료 ▶</button>';
      root.innerHTML = renderShell(title, body, foot);

      document.getElementById('st-close').addEventListener('click', function () { clearTimeout(autoTimer); closeModal(); });
      document.getElementById('ws-done').addEventListener('click', finishWs);

      const gridEl = document.getElementById('ws-grid');
      function cellAt(x, y) {
        const el = document.elementFromPoint(x, y);
        const cell = el && el.closest ? el.closest('[data-ws]') : null;
        if (!cell) return null;
        const p = cell.getAttribute('data-ws').split(',');
        return [Number(p[0]), Number(p[1])];
      }

      gridEl.addEventListener('pointerdown', function (e) {
        if (allFound) return;
        const rc = cellAt(e.clientX, e.clientY);
        if (!rc) return;
        e.preventDefault();
        if (!dragging && startRC && (startRC[0] !== rc[0] || startRC[1] !== rc[1])) {
          const line = lineCells(startRC[0], startRC[1], rc[0], rc[1]);
          if (line.length > 1) { selKeys = line; if (tryMatch()) return; }
        }
        dragging = true; startRC = rc; selKeys = [rc[0] + ',' + rc[1]];
        syncHighlights();
      });
      gridEl.addEventListener('pointermove', function (e) {
        if (!dragging || !startRC) return;
        const rc = cellAt(e.clientX, e.clientY);
        if (!rc) return;
        const line = lineCells(startRC[0], startRC[1], rc[0], rc[1]);
        if (line.length) { selKeys = line; syncHighlights(); }
      });
      const endDrag = function () {
        if (!dragging) return;
        dragging = false;
        if (selKeys.length > 1 && !tryMatch()) { selKeys = []; startRC = null; }
        syncHighlights();
      };
      gridEl.addEventListener('pointerup', endDrag);
      gridEl.addEventListener('pointercancel', endDrag);
    }
    paint();
  }

  /* ---------- Play 3: 글자 조각 퍼즐 (애너그램) ---------- */
  function runAnagram(title, words, onFinish) {
    const root = document.getElementById('eng-modal-root');
    if (!root || !words.length) return;
    const esc = EngApp.state.esc, gen = EngApp.gen;
    let idx = 0, autoTimer = null;
    const results = [];

    function paintWord() {
      clearTimeout(autoTimer);
      const w = words[idx], pz = gen.buildAnagramPuzzle(w);
      let cursor = 0, wrongCnt = 0, solved = false;
      const pct = Math.round(((idx + 1) / words.length) * 100);
      const compact = pz.slots.length >= 7;

      const slotsHtml = function () {
        return pz.slots.map(function (s, si) {
          const cls = ['sp-slot', compact ? 'is-sm' : '', s.filled ? 'is-filled' : (si === cursor ? 'is-blank is-cur' : 'is-blank')];
          return '<span class="' + cls.join(' ') + '">' + (s.filled ? esc(s.ch) : '&nbsp;') + '</span>';
        }).join('');
      };
      const tilesHtml = function () {
        return pz.tiles.map(function (t) {
          return '<button type="button" class="sp-chip' + (t.used ? ' is-used' : '') + '" data-an-tid="' + t.id + '">' + esc(t.ch) + '</button>';
        }).join('');
      };

      const body =
        '<div class="st-prog-track"><div class="st-prog-fill" style="width:' + pct + '%"></div></div>' +
        '<div class="pl-desc">뒤섞인 글자 조각을 순서대로 눌러 영단어를 완성해요!</div>' +
        '<div class="pk-card">' + stickerHtml(w) + '<div class="pk-ko">' + esc(w.meaning) + '</div><div class="sp-slots" id="an-slots">' + slotsHtml() + '</div></div>' +
        '<div class="sp-tray" id="an-tray">' + tilesHtml() + '</div>' +
        '<div class="st-fb-line" id="an-fb">첫 글자부터 차례로 눌러 보세요</div>';
      const foot =
        '<button type="button" class="eng-btn eng-btn-soft" id="an-spk">듣기</button>' +
        '<button type="button" class="eng-btn eng-btn-blue" id="an-next" style="flex:1;" disabled>다음 ▶</button>';
      root.innerHTML = renderShell(title + ' (' + (idx + 1) + '/' + words.length + ')', body, foot);

      const slotsEl = document.getElementById('an-slots'), trayEl = document.getElementById('an-tray');
      const fbEl = document.getElementById('an-fb'), nextBtn = document.getElementById('an-next');
      const goNext = function () {
        clearTimeout(autoTimer);
        if (idx + 1 < words.length) { idx += 1; paintWord(); }
        else onFinish(results);
      };

      function bindTiles() {
        trayEl.querySelectorAll('[data-an-tid]').forEach(function (btn) {
          btn.addEventListener('click', function () {
            if (solved || cursor >= pz.slots.length) return;
            const tile = pz.tiles.find(function (t) { return t.id === Number(btn.getAttribute('data-an-tid')); });
            if (!tile || tile.used) return;
            if (tile.ch === pz.slots[cursor].ch) {
              tile.used = true; pz.slots[cursor].filled = true; cursor += 1;
              gen.playSfx('pop');
              slotsEl.innerHTML = slotsHtml(); trayEl.innerHTML = tilesHtml(); bindTiles();
              if (cursor >= pz.slots.length) {
                solved = true; gen.playSfx('ok'); EngApp.state.speakEn(w.word);
                fbEl.className = 'st-fb-line is-ok'; fbEl.textContent = '완성! "' + pz.clean + '" 퍼즐 클리어!';
                const ok = wrongCnt <= 1;
                results.push({ word: w.word, meaning: w.meaning, ok: ok });
                if (ok) EngApp.state.removeWrongWord(w.word); else EngApp.state.addWrongWord(w.word);
                nextBtn.disabled = false;
                autoTimer = setTimeout(goNext, 900);
              }
            } else {
              wrongCnt += 1; gen.playSfx('bad');
              fbEl.className = 'st-fb-line is-bad'; fbEl.textContent = '다른 글자 조각을 눌러 볼까요?';
              btn.classList.add('is-wrong');
              setTimeout(function () { btn.classList.remove('is-wrong'); }, 320);
            }
          });
        });
      }

      bindTiles();
      document.getElementById('an-spk').addEventListener('click', function () { EngApp.state.speakEn(w.word); });
      document.getElementById('st-close').addEventListener('click', function () { clearTimeout(autoTimer); closeModal(); });
      nextBtn.addEventListener('click', goNext);
      EngApp.state.speakEn(w.word);
    }
    paintWord();
  }

  function runPlaySession(packNo, words, onFinish) {
    const rot = (Math.max(1, Number(packNo) || 1) - 1) % 3;
    const title = 'PACK ' + packNo + ' · ' + EngApp.data.getPlayNameForPack(packNo);
    if (rot === 0) runMaze(title, words, onFinish);
    else if (rot === 1) runWordSearch(title, words, onFinish);
    else runAnagram(title, words, onFinish);
  }

  EngApp.stagePlay = { runPlaySession: runPlaySession, runMaze: runMaze, runWordSearch: runWordSearch, runAnagram: runAnagram };
})(window);
