/* =========================================================
 * math-world/eng-challenge/js/eng-child2-mode.js
 * 아이 2(미취학·입문) 전용 [한 음가 집중 학습 모드]
 * - 무스크롤 모바일 UI, 불필요한 안내문구/발음기호 제거
 * - 홈 노드 탭 → 버튼 하이라이트 + 음가 2회 재생 → 자동 입장
 * - TTS/음가 재생 중 아이 1과 동일하게 버튼 잠금(allowInterrupt: false)
 * - 단어 학습: c → a → t → 0.32s → cat 순차 재생 + 타일 하이라이트
 * - 미니 퀴즈: 4단어 순차 재생 → 단어 선택 시 재재생 → [정답 제출]
 * - 최종 보상 저장 버그 수정 (EngApp.state.save 연동)
 * ========================================================= */
(function (global) {
  'use strict';
  const EngApp = (global.EngApp = global.EngApp || {});

  const DATA_URL = './data/child2-phonemes.json?v=20270102j';
  const REWARD_COINS = 15;

  const DISTRACTOR_POOL = [
    { text: 'a', mp3s: ['short_a.mp3'] },
    { text: 'e', mp3s: ['short_e.mp3'] },
    { text: 'i', mp3s: ['short_i.mp3'] },
    { text: 'o', mp3s: ['short_o.mp3'] },
    { text: 'u', mp3s: ['short_u.mp3'] },
    { text: 'b', mp3s: ['b.mp3'] },
    { text: 'd', mp3s: ['d.mp3'] },
    { text: 'f', mp3s: ['f.mp3'] },
    { text: 'g', mp3s: ['g.mp3'] },
    { text: 'h', mp3s: ['h.mp3'] },
    { text: 'k', mp3s: ['k.mp3'] },
    { text: 'l', mp3s: ['l.mp3'] },
    { text: 'm', mp3s: ['m.mp3'] },
    { text: 'n', mp3s: ['n.mp3'] },
    { text: 'p', mp3s: ['p.mp3'] },
    { text: 'r', mp3s: ['r.mp3'] },
    { text: 's', mp3s: ['s.mp3'] },
    { text: 't', mp3s: ['t.mp3'] },
    { text: 'sh', mp3s: ['sh.mp3'] },
    { text: 'ch', mp3s: ['ch.mp3'] },
    { text: 'th', mp3s: ['th_s.mp3'] },
    { text: 'ng', mp3s: ['ng.mp3'] },
    { text: 'ee', mp3s: ['long_e.mp3'] },
    { text: 'oa', mp3s: ['long_o.mp3'] }
  ];

  let nodes = [];
  let loaded = false;
  let loadPromise = null;
  let enteringNode = false;

  function loadData() {
    if (loaded) return Promise.resolve(nodes);
    if (loadPromise) return loadPromise;
    loadPromise = fetch(DATA_URL, { cache: 'default' })
      .then(function (r) {
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return r.json();
      })
      .then(function (arr) {
        nodes = Array.isArray(arr) ? arr : [];
        loaded = true;
        return nodes;
      })
      .catch(function () {
        loaded = true;
        nodes = [];
        return nodes;
      });
    return loadPromise;
  }

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = a[i]; a[i] = a[j]; a[j] = tmp;
    }
    return a;
  }

  function getDoneList() {
    const prof = EngApp.state.getProfile();
    if (!Array.isArray(prof.child2Done)) prof.child2Done = [];
    return prof.child2Done;
  }

  function markNodeDone(nodeId) {
    const prof = EngApp.state.getProfile();
    if (!Array.isArray(prof.child2Done)) prof.child2Done = [];
    const first = prof.child2Done.indexOf(nodeId) < 0;
    const reward = first ? REWARD_COINS : 5;
    if (first) prof.child2Done.push(nodeId);
    if (EngApp.state.addCoins) {
      EngApp.state.addCoins(reward);
    } else {
      prof.coins = (Number(prof.coins) || 0) + reward;
      if (EngApp.state.save) EngApp.state.save();
    }
    if (EngApp.state.save) EngApp.state.save();
    return reward;
  }

  function isUnlockedForAllModes() {
    const st = EngApp.state.getState();
    return !!(st && st.sheetConfig && st.sheetConfig.child2AllowAllModes);
  }

  function isChild2Active() {
    const st = EngApp.state.getState();
    return !!(st && st.activeProfile === 'p2' && !isUnlockedForAllModes());
  }

  function getStickerUrl(wordObj) {
    if (EngApp.data && EngApp.data.getStickerUrl) {
      return EngApp.data.getStickerUrl(wordObj);
    }
    return '';
  }

  function buildChoicesForWord(node, wordObj) {
    const correctText = String(wordObj.targetText || '').toLowerCase();
    const correctMp3Key = (wordObj.targetMp3s || []).join(',');
    const picks = [{
      text: correctText,
      mp3s: wordObj.targetMp3s || node.targetMp3s || [],
      isCorrect: true
    }];
    const pool = shuffle(DISTRACTOR_POOL.filter(function (d) {
      const sameText = d.text.toLowerCase() === correctText;
      const sameMp3 = d.mp3s.join(',') === correctMp3Key;
      const targetIsShortVowel = correctMp3Key.indexOf('short_') === 0;
      const distIsShortVowel = d.mp3s[0].indexOf('short_') === 0;
      if (sameText || sameMp3) return false;
      if (targetIsShortVowel) return distIsShortVowel || d.text.length === 1;
      return true;
    }));
    const sameCat = pool.filter(function (d) {
      if (node.stage === 'stage1') return d.mp3s[0].indexOf('short_') === 0;
      if (node.stage === 'stage2') return d.text.length === 1 && d.mp3s[0].indexOf('short_') !== 0;
      return d.text.length >= 2;
    });
    const source = sameCat.length >= 3 ? sameCat : pool;
    for (let i = 0; i < source.length && picks.length < 4; i++) {
      picks.push({
        text: source[i].text,
        mp3s: source[i].mp3s,
        isCorrect: false
      });
    }
    return shuffle(picks);
  }

  function getDistractorWords(node, targetWordObj) {
    const nodeMp3Key = (node.targetMp3s || []).join(',');
    const nodeWords = new Set((node.words || []).map(function (w) { return w.word.toLowerCase(); }));
    const seen = new Set([targetWordObj.word.toLowerCase()]);
    const candidates = [];
    for (let i = 0; i < nodes.length; i++) {
      const other = nodes[i];
      if (other.id === node.id) continue;
      for (let j = 0; j < other.words.length; j++) {
        const ow = other.words[j];
        const wl = ow.word.toLowerCase();
        if (seen.has(wl) || nodeWords.has(wl)) continue;
        const hasTargetMp3 = (ow.tokens || []).some(function (t) {
          return (t.mp3s || []).join(',') === nodeMp3Key;
        });
        if (hasTargetMp3) continue;
        seen.add(wl);
        candidates.push(ow);
      }
    }
    return shuffle(candidates).slice(0, 3);
  }

  function renderMap(container) {
    if (!container) return;
    if (!loaded) {
      container.innerHTML = '<div class="c2-wrap"><div class="c2-card"><div class="c2-meaning">...</div></div></div>';
      loadData().then(function () { renderMap(container); });
      return;
    }

    const esc = EngApp.state.esc;
    const doneSet = new Set(getDoneList());
    const stageDefs = [
      { key: 'stage1', title: '1단계 · 단모음' },
      { key: 'stage2', title: '2단계 · 자음' },
      { key: 'stage3', title: '3단계 · 이중자음 · 장모음' }
    ];

    const sectionsHtml = stageDefs.map(function (sd) {
      const list = nodes.filter(function (n) { return n.stage === sd.key; });
      const sdDone = list.filter(function (n) { return doneSet.has(n.id); }).length;
      const cardsHtml = list.map(function (n) {
        const isDone = doneSet.has(n.id);
        const longCls = n.label.length > 5 ? ' is-long' : '';
        return (
          '<button type="button" class="c2-node' + (isDone ? ' is-done' : '') + '" data-c2-node="' + esc(n.id) + '">' +
            '<div class="c2-node-label' + longCls + '">' + esc(n.label) + '</div>' +
            '<div class="c2-node-meta">' + (isDone ? '완료' : (n.wordCount + '개')) + '</div>' +
          '</button>'
        );
      }).join('');
      return (
        '<section class="c2-stage-sec">' +
          '<div class="c2-stage-head">' +
            '<span class="c2-stage-title">' + esc(sd.title) + '</span>' +
            '<span class="c2-stage-cnt">' + sdDone + ' / ' + list.length + '</span>' +
          '</div>' +
          '<div class="c2-grid">' + cardsHtml + '</div>' +
        '</section>'
      );
    }).join('');

    container.innerHTML = '<div class="c2-wrap">' + sectionsHtml + '</div>';

    // 홈 노드 탭: 버튼 하이라이트 + 모든 버튼 잠금 + 음가 2회 재생 → 완료 시 입장
    container.querySelectorAll('[data-c2-node]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (enteringNode) return;
        const nid = btn.getAttribute('data-c2-node');
        const node = nodes.find(function (x) { return x.id === nid; });
        if (!node) return;
        const seq = EngApp.audioSeq;
        enteringNode = true;
        btn.classList.add('is-entering');
        container.querySelectorAll('[data-c2-node]').forEach(function (b) { b.disabled = true; });

        const enterNow = function () {
          enteringNode = false;
          btn.classList.remove('is-entering');
          container.querySelectorAll('[data-c2-node]').forEach(function (b) { b.disabled = false; });
          openNodeSession(node);
        };

        if (seq && seq.playSequence && node.targetMp3s && node.targetMp3s.length) {
          seq.playSequence([
            { kind: 'mp3', mp3s: node.targetMp3s, gapMs: 220 },
            { kind: 'mp3', mp3s: node.targetMp3s, gapMs: 180 }
          ], {
            allowInterrupt: false,
            onDone: enterNow
          });
        } else {
          enterNow();
        }
      });
    });
  }

  function openNodeSession(node) {
    const root = document.getElementById('eng-modal-root');
    if (!root || !node || !node.words || !node.words.length) return;
    const esc = EngApp.state.esc;
    const seq = EngApp.audioSeq;

    if (seq && seq.preloadPhonemes) {
      const mp3List = [];
      node.words.forEach(function (w) {
        (w.tokens || []).forEach(function (t) {
          (t.mp3s || []).forEach(function (m) { mp3List.push(m); });
        });
      });
      DISTRACTOR_POOL.forEach(function (d) { d.mp3s.forEach(function (m) { mp3List.push(m); }); });
      seq.preloadPhonemes(mp3List);
    }

    const totalSteps = node.words.length * 2;
    let disposed = false;

    function cleanup() {
      if (seq && seq.cancel) seq.cancel();
    }

    function close() {
      disposed = true;
      cleanup();
      root.innerHTML = '';
    }

    function clearHighlights() {
      root.querySelectorAll('.is-hl-active, .is-hl-word, .is-hl-pick, .is-playing').forEach(function (el) {
        el.classList.remove('is-hl-active', 'is-hl-word', 'is-hl-pick', 'is-playing');
      });
    }

    /* ---------- A & B: 단어 배우기 (무스크롤 · 재생 중 버튼 잠금) ---------- */
    function runWordStep(wordIdx) {
      if (disposed) return;
      cleanup();
      const w = node.words[wordIdx];
      const choices = buildChoicesForWord(node, w);
      let solved = false;
      const pct = Math.round(((wordIdx + 1) / totalSteps) * 100);
      const imgUrl = getStickerUrl(w);

      const tilesHtml = (w.tokens || []).map(function (tok, ti) {
        const isTarget = ti === w.targetTokenIdx;
        return (
          '<span class="c2-tile' + (isTarget ? ' is-blank' : '') + '" data-c2-tok="' + ti + '">' +
          (isTarget ? '?' : esc(tok.text)) +
          '</span>'
        );
      }).join('');

      const choicesHtml = choices.map(function (c, ci) {
        return '<button type="button" class="c2-choice-btn" data-c2-choice="' + ci + '">' + esc(c.text) + '</button>';
      }).join('');

      root.innerHTML =
        '<div class="eng-backdrop">' +
          '<div class="eng-modal is-toss-study is-c2-modal" role="dialog" aria-modal="true" aria-label="' + esc(node.label) + '">' +
            '<div class="eng-modal-head">' +
              '<h2 class="eng-modal-title">' + esc(node.label) + '</h2>' +
              '<button type="button" class="eng-modal-close" id="c2-close" aria-label="닫기">✕</button>' +
            '</div>' +
            '<div class="c2-modal-body">' +
              '<div>' +
                '<div class="c2-prog-row"><span>단어</span><span>' + (wordIdx + 1) + ' / ' + node.words.length + '</span></div>' +
                '<div class="c2-prog-track"><div class="c2-prog-fill" style="width:' + pct + '%"></div></div>' +
              '</div>' +
              '<div class="c2-card">' +
                '<div class="c2-target-badge">' + esc(node.label) + '</div>' +
                '<div class="c2-visual" id="c2-vis">' +
                  (imgUrl ? '<img src="' + esc(imgUrl) + '" alt="' + esc(w.word) + '" style="display:none;" id="c2-vis-img" onerror="this.remove();" />' : '') +
                  '<span class="c2-visual-placeholder" id="c2-vis-ph">?</span>' +
                '</div>' +
                '<div class="c2-word-row" id="c2-word-row">' + tilesHtml + '</div>' +
                '<div class="c2-meaning" id="c2-meaning"></div>' +
                '<div class="c2-fb" id="c2-fb"></div>' +
              '</div>' +
              '<div class="c2-choices" id="c2-choices">' + choicesHtml + '</div>' +
            '</div>' +
            '<div class="eng-modal-foot">' +
              '<button type="button" class="eng-btn eng-btn-soft" id="c2-replay">다시 듣기</button>' +
              '<button type="button" class="eng-btn eng-btn-blue" id="c2-next" style="flex:1;" disabled>다음</button>' +
            '</div>' +
          '</div>' +
        '</div>';

      const wordRow = document.getElementById('c2-word-row');
      const fbEl = document.getElementById('c2-fb');
      const meaningEl = document.getElementById('c2-meaning');
      const nextBtn = document.getElementById('c2-next');

      function playBlend() {
        if (disposed || !seq || !seq.playBlendSequence) return;
        clearHighlights();
        seq.playBlendSequence(w.tokens, w, {
          allowInterrupt: false,
          onCue: function (cue) {
            if (disposed) return;
            clearHighlights();
            if (cue.kind === 'mp3' && typeof cue.tokenIdx === 'number') {
              const tile = root.querySelector('[data-c2-tok="' + cue.tokenIdx + '"]');
              if (tile) tile.classList.add('is-hl-active');
            } else if (cue.isWholeWord && wordRow) {
              wordRow.classList.add('is-hl-word');
            }
          },
          onDone: function () {
            if (disposed) return;
            clearHighlights();
          }
        });
      }

      document.getElementById('c2-close').addEventListener('click', close);
      document.getElementById('c2-replay').addEventListener('click', playBlend);
      nextBtn.addEventListener('click', function () {
        if (!solved) return;
        if (wordIdx + 1 < node.words.length) runWordStep(wordIdx + 1);
        else runQuizStep(0);
      });

      root.querySelectorAll('[data-c2-choice]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          if (disposed || (seq && seq.isPlaying && seq.isPlaying())) return;
          const ci = Number(btn.getAttribute('data-c2-choice'));
          const picked = choices[ci];
          if (!picked) return;

          clearHighlights();
          const targetTile = root.querySelector('[data-c2-tok="' + w.targetTokenIdx + '"]');

          if (picked.isCorrect) {
            solved = true;
            btn.classList.add('is-ok');
            if (targetTile) {
              targetTile.textContent = w.targetText;
              targetTile.classList.remove('is-blank');
              targetTile.classList.add('is-hl-correct');
            }
            const img = document.getElementById('c2-vis-img');
            const ph = document.getElementById('c2-vis-ph');
            if (img) img.style.display = 'block';
            if (ph) ph.style.display = 'none';
            meaningEl.textContent = w.meaning;
            fbEl.className = 'c2-fb is-ok';
            fbEl.textContent = '정답!';
            nextBtn.disabled = false;
            nextBtn.textContent = wordIdx + 1 < node.words.length ? '다음' : '퀴즈 시작';

            if (seq && seq.playChoiceFeedback) {
              seq.playChoiceFeedback(picked.mp3s, w, true, {
                allowInterrupt: false,
                onCue: function (cue) {
                  if (disposed) return;
                  clearHighlights();
                  if (cue.isChoicePh) {
                    btn.classList.add('is-hl-pick');
                    if (targetTile) targetTile.classList.add('is-hl-active');
                  } else if (cue.isWholeWord && wordRow) {
                    wordRow.classList.add('is-hl-word');
                  }
                },
                onDone: function () {
                  if (disposed) return;
                  clearHighlights();
                }
              });
            }
          } else {
            btn.classList.add('is-bad');
            fbEl.className = 'c2-fb is-bad';
            fbEl.textContent = '다시 들어 보세요';
            if (seq && seq.playChoiceFeedback) {
              seq.playChoiceFeedback(picked.mp3s, w, false, {
                allowInterrupt: false,
                onCue: function () {
                  if (!disposed) btn.classList.add('is-hl-pick');
                },
                onDone: function () {
                  if (!disposed) btn.classList.remove('is-hl-pick');
                }
              });
            }
          }
        });
      });

      playBlend();
    }

    /* ---------- C: 마무리 4지선다 듣기 퀴즈 (순차 재생 → 선택 시 재재생 → 정답 제출) ---------- */
    function runQuizStep(qIdx) {
      if (disposed) return;
      cleanup();
      if (qIdx >= node.words.length) {
        const reward = markNodeDone(node.id);
        if (EngApp.main && EngApp.main.refreshViews) EngApp.main.refreshViews();
        root.innerHTML =
          '<div class="eng-backdrop">' +
            '<div class="eng-modal is-toss-study is-c2-modal" role="dialog" aria-modal="true" aria-label="완료">' +
              '<div class="eng-modal-head">' +
                '<h2 class="eng-modal-title">' + esc(node.label) + '</h2>' +
                '<button type="button" class="eng-modal-close" id="c2-close" aria-label="닫기">✕</button>' +
              '</div>' +
              '<div class="c2-modal-body">' +
                '<div class="c2-card">' +
                  '<div class="c2-target-badge">+' + reward + 'C</div>' +
                  '<div style="font-size:26px;font-weight:900;color:#191F28;margin:10px 0 4px;">완료!</div>' +
                '</div>' +
              '</div>' +
              '<div class="eng-modal-foot">' +
                '<button type="button" class="eng-btn eng-btn-blue" id="c2-finish" style="width:100%;">확인</button>' +
              '</div>' +
            '</div>' +
          '</div>';
        document.getElementById('c2-close').addEventListener('click', close);
        document.getElementById('c2-finish').addEventListener('click', close);
        return;
      }

      const targetWord = node.words[qIdx];
      const distractors = getDistractorWords(node, targetWord);
      const qChoices = shuffle([{ w: targetWord, isCorrect: true }].concat(
        distractors.map(function (dw) { return { w: dw, isCorrect: false }; })
      ));
      let selectedIdx = -1;
      let solved = false;
      const pct = Math.round(((node.words.length + qIdx + 1) / totalSteps) * 100);

      const rowsHtml = qChoices.map(function (c, ci) {
        const imgUrl = getStickerUrl(c.w);
        return (
          '<button type="button" class="c2-quiz-row" data-c2-qrow="' + ci + '">' +
            '<span class="c2-quiz-thumb">' + (imgUrl ? '<img src="' + esc(imgUrl) + '" alt="' + esc(c.w.word) + '" onerror="this.remove();" />' : '') + '</span>' +
            '<span class="c2-quiz-info">' +
              '<span class="c2-quiz-word" style="display:block;">' + esc(c.w.word) + '</span>' +
              '<span class="c2-quiz-ko">' + esc(c.w.meaning) + '</span>' +
            '</span>' +
          '</button>'
        );
      }).join('');

      root.innerHTML =
        '<div class="eng-backdrop">' +
          '<div class="eng-modal is-toss-study is-c2-modal" role="dialog" aria-modal="true" aria-label="퀴즈">' +
            '<div class="eng-modal-head">' +
              '<h2 class="eng-modal-title">' + esc(node.label) + ' 퀴즈</h2>' +
              '<button type="button" class="eng-modal-close" id="c2-close" aria-label="닫기">✕</button>' +
            '</div>' +
            '<div class="c2-modal-body">' +
              '<div>' +
                '<div class="c2-prog-row"><span>퀴즈</span><span>' + (qIdx + 1) + ' / ' + node.words.length + '</span></div>' +
                '<div class="c2-prog-track"><div class="c2-prog-fill" style="width:' + pct + '%"></div></div>' +
              '</div>' +
              '<div class="c2-card is-quiz-head">' +
                '<div class="c2-target-badge" style="margin-bottom:2px;">' + esc(node.label) + '</div>' +
                '<div class="c2-fb" id="c2-qfb"></div>' +
              '</div>' +
              '<div class="c2-quiz-list">' + rowsHtml + '</div>' +
            '</div>' +
            '<div class="eng-modal-foot">' +
              '<button type="button" class="eng-btn eng-btn-soft" id="c2-q-replay">다시 듣기</button>' +
              '<button type="button" class="eng-btn eng-btn-blue" id="c2-q-submit" style="flex:1;" disabled>정답 제출</button>' +
            '</div>' +
          '</div>' +
        '</div>';

      const qfb = document.getElementById('c2-qfb');
      const submitBtn = document.getElementById('c2-q-submit');

      function playAllWordsSequentially() {
        if (disposed || !seq || !seq.playSequence) return;
        clearHighlights();
        const cues = [];
        if (node.targetMp3s && node.targetMp3s.length) {
          cues.push({ kind: 'mp3', mp3s: node.targetMp3s, gapMs: 260 });
        }
        qChoices.forEach(function (c, ci) {
          cues.push({
            kind: 'en',
            text: c.w.word,
            lang: 'en-US',
            qIdxRow: ci,
            gapMs: ci === qChoices.length - 1 ? 80 : 280
          });
        });
        seq.playSequence(cues, {
          allowInterrupt: false,
          onCue: function (cue) {
            if (disposed) return;
            clearHighlights();
            if (typeof cue.qIdxRow === 'number') {
              const el = root.querySelector('[data-c2-qrow="' + cue.qIdxRow + '"]');
              if (el) el.classList.add('is-playing');
            }
          },
          onDone: function () {
            if (disposed) return;
            clearHighlights();
          }
        });
      }

      document.getElementById('c2-close').addEventListener('click', close);
      document.getElementById('c2-q-replay').addEventListener('click', playAllWordsSequentially);

      root.querySelectorAll('[data-c2-qrow]').forEach(function (rowBtn) {
        rowBtn.addEventListener('click', function () {
          if (disposed || solved || (seq && seq.isPlaying && seq.isPlaying())) return;
          const ci = Number(rowBtn.getAttribute('data-c2-qrow'));
          const item = qChoices[ci];
          if (!item) return;

          selectedIdx = ci;
          root.querySelectorAll('[data-c2-qrow]').forEach(function (r) {
            r.classList.remove('is-selected');
          });
          rowBtn.classList.add('is-selected');
          qfb.className = 'c2-fb';
          qfb.textContent = '';
          submitBtn.disabled = false;

          if (seq && seq.playWordOnce) {
            seq.playWordOnce(item.w, { allowInterrupt: false });
          }
        });
      });

      submitBtn.addEventListener('click', function () {
        if (disposed || (seq && seq.isPlaying && seq.isPlaying())) return;
        if (solved) {
          runQuizStep(qIdx + 1);
          return;
        }
        if (selectedIdx < 0) return;
        const item = qChoices[selectedIdx];
        const rowEl = root.querySelector('[data-c2-qrow="' + selectedIdx + '"]');
        if (!item) return;

        if (item.isCorrect) {
          solved = true;
          if (rowEl) {
            rowEl.classList.remove('is-selected', 'is-bad');
            rowEl.classList.add('is-ok');
          }
          qfb.className = 'c2-fb is-ok';
          qfb.textContent = '정답!';
          submitBtn.disabled = false;
          submitBtn.textContent = qIdx + 1 < node.words.length ? '다음 문제' : '보상 받기';
          if (seq && seq.playChoiceFeedback) {
            seq.playChoiceFeedback(node.targetMp3s, item.w, true, { allowInterrupt: false });
          }
        } else {
          if (rowEl) {
            rowEl.classList.remove('is-selected');
            rowEl.classList.add('is-bad');
          }
          selectedIdx = -1;
          submitBtn.disabled = true;
          qfb.className = 'c2-fb is-bad';
          qfb.textContent = '다시 골라 보세요';
          if (seq && seq.playWordOnce) {
            seq.playWordOnce(item.w, { allowInterrupt: false });
          }
        }
      });

      playAllWordsSequentially();
    }

    runWordStep(0);
  }

  EngApp.child2 = {
    loadData: loadData,
    isChild2Active: isChild2Active,
    renderMap: renderMap,
    openNodeSession: openNodeSession
  };
})(window);
