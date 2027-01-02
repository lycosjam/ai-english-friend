/* =========================================================
 * math-world/eng-challenge/js/eng-child2-mode.js
 * 아이 2(알파벳·파닉스 입문) 전용 [한 음가 집중 학습 모드]
 * - 3단계 38개 노드: 단모음(5) → 기초 단일 자음(21) → 이중자음·장모음·oo(12)
 * - 문제 제시 시 c → a → t → 0.32s → cat 순차 재생 + 타일 하이라이트 동기화
 * - 보기 선택 피드백: 오답(음가만) / 정답(음가 → 단어 + 그림·뜻)
 * - 마무리 4지선다 듣기 퀴즈(3~4문제) + 코인 보상(+15C)
 * - 모든 재생 버튼 연속 탭 시 cancel()로 이전 재생·타이머 즉시 취소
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
    if (first) prof.child2Done.push(nodeId);
    prof.coins = (Number(prof.coins) || 0) + (first ? REWARD_COINS : 5);
    EngApp.state.save();
    return first ? REWARD_COINS : 5;
  }

  function isChild2Active() {
    const st = EngApp.state.getState();
    return st && st.activeProfile === 'p2' && !isUnlockedForAllModes();
  }

  function isUnlockedForAllModes() {
    const st = EngApp.state.getState();
    return !!(st && st.sheetConfig && st.sheetConfig.child2AllowAllModes);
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
      // Keep vowel distractors mostly vowels, consonant distractors mostly consonants
      const targetIsShortVowel = correctMp3Key.indexOf('short_') === 0;
      const distIsShortVowel = d.mp3s[0].indexOf('short_') === 0;
      if (sameText || sameMp3) return false;
      if (targetIsShortVowel) return distIsShortVowel || d.text.length === 1;
      return true;
    }));
    // Prioritize same category (short vowel vs consonant vs digraph)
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
        // Make sure distractor word doesn't contain target phoneme mp3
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
      container.innerHTML = '<div class="c2-wrap"><div class="c2-card"><div class="c2-meaning">음가 목록을 불러오는 중...</div></div></div>';
      loadData().then(function () { renderMap(container); });
      return;
    }

    const esc = EngApp.state.esc;
    const doneSet = new Set(getDoneList());
    const doneCount = nodes.filter(function (n) { return doneSet.has(n.id); }).length;

    const stageDefs = [
      { key: 'stage1', title: '1단계 · 핵심 단모음' },
      { key: 'stage2', title: '2단계 · 기초 단일 자음' },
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
            '<div class="c2-node-ipa">' + esc(n.ipa) + '</div>' +
            '<div class="c2-node-meta">' + (isDone ? '완료' : (n.wordCount + '단어')) + '</div>' +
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

    container.innerHTML =
      '<div class="c2-wrap">' +
        '<div class="c2-hero">' +
          '<div>' +
            '<h2 class="c2-hero-title">음가 하나씩 배우기</h2>' +
            '<p class="c2-hero-sub">소리를 듣고 빈칸을 채운 뒤 미니 퀴즈에 도전하세요</p>' +
          '</div>' +
          '<span class="c2-hero-pill">' + doneCount + ' / ' + nodes.length + '</span>' +
        '</div>' +
        sectionsHtml +
      '</div>';

    container.querySelectorAll('[data-c2-node]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const nid = btn.getAttribute('data-c2-node');
        const node = nodes.find(function (x) { return x.id === nid; });
        if (node) openNodeSession(node);
      });
    });
  }

  function openNodeSession(node) {
    const root = document.getElementById('eng-modal-root');
    if (!root || !node || !node.words || !node.words.length) return;
    const esc = EngApp.state.esc;
    const seq = EngApp.audioSeq;

    // Preload all phoneme mp3s for this node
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

    const totalSteps = node.words.length * 2; // learn words + mini quiz
    let stepIdx = 0; // 0..words.length-1 = learn, words.length..2*words.length-1 = quiz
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
      root.querySelectorAll('.is-hl-active, .is-hl-word, .is-hl-pick').forEach(function (el) {
        el.classList.remove('is-hl-active', 'is-hl-word', 'is-hl-pick');
      });
    }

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
          '<div class="eng-modal is-toss-study" role="dialog" aria-modal="true" aria-label="' + esc(node.label) + ' 학습">' +
            '<div class="eng-modal-head">' +
              '<h2 class="eng-modal-title">' + esc(node.label) + ' · ' + esc(node.ipa) + '</h2>' +
              '<button type="button" class="eng-modal-close" id="c2-close" aria-label="닫기">✕</button>' +
            '</div>' +
            '<div class="c2-modal-body">' +
              '<div class="c2-prog-row"><span>단어 배우기</span><span>' + (wordIdx + 1) + ' / ' + node.words.length + '</span></div>' +
              '<div class="c2-prog-track"><div class="c2-prog-fill" style="width:' + pct + '%"></div></div>' +
              '<div class="c2-card">' +
                '<div class="c2-target-badge">오늘의 음가 · ' + esc(node.label) + ' ' + esc(node.ipa) + '</div>' +
                '<div class="c2-visual" id="c2-vis">' +
                  (imgUrl ? '<img src="' + esc(imgUrl) + '" alt="' + esc(w.word) + '" style="display:none;" id="c2-vis-img" onerror="this.remove();" />' : '') +
                  '<span class="c2-visual-placeholder" id="c2-vis-ph">소리 듣고 맞추기</span>' +
                '</div>' +
                '<div class="c2-word-row" id="c2-word-row">' + tilesHtml + '</div>' +
                '<div class="c2-meaning" id="c2-meaning"></div>' +
                '<div class="c2-fb" id="c2-fb">차례대로 소리를 듣고 빈칸에 알맞은 음가를 누르세요</div>' +
              '</div>' +
              '<div class="c2-choices" id="c2-choices">' + choicesHtml + '</div>' +
            '</div>' +
            '<div class="eng-modal-foot">' +
              '<button type="button" class="eng-btn eng-btn-soft" id="c2-replay">다시 듣기</button>' +
              '<button type="button" class="eng-btn eng-btn-blue" id="c2-next" style="flex:1;" disabled>다음 단어</button>' +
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
          allowInterrupt: true,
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
        stepIdx = wordIdx + 1;
        if (stepIdx < node.words.length) runWordStep(stepIdx);
        else runQuizStep(0);
      });

      root.querySelectorAll('[data-c2-choice]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          if (disposed) return;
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
            fbEl.textContent = '정답! ' + w.word + ' (' + w.meaning + ')';
            nextBtn.disabled = false;
            nextBtn.textContent = wordIdx + 1 < node.words.length ? '다음 단어' : '미니 퀴즈 시작';

            if (seq && seq.playChoiceFeedback) {
              seq.playChoiceFeedback(picked.mp3s, w, true, {
                allowInterrupt: true,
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
            fbEl.textContent = '"' + picked.text + '" 소리가 아니에요. 다시 들어 보세요';
            if (seq && seq.playChoiceFeedback) {
              seq.playChoiceFeedback(picked.mp3s, w, false, {
                allowInterrupt: true,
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

      // Start sequential blend audio immediately on enter
      playBlend();
    }

    function runQuizStep(qIdx) {
      if (disposed) return;
      cleanup();
      if (qIdx >= node.words.length) {
        const reward = markNodeDone(node.id);
        if (EngApp.main && EngApp.main.refreshViews) EngApp.main.refreshViews();
        root.innerHTML =
          '<div class="eng-backdrop">' +
            '<div class="eng-modal is-toss-study" role="dialog" aria-modal="true" aria-label="완료">' +
              '<div class="eng-modal-head">' +
                '<h2 class="eng-modal-title">' + esc(node.label) + ' 학습 완료</h2>' +
                '<button type="button" class="eng-modal-close" id="c2-close" aria-label="닫기">✕</button>' +
              '</div>' +
              '<div class="c2-modal-body">' +
                '<div class="c2-card">' +
                  '<div class="c2-target-badge">코인 보상 +' + reward + 'C</div>' +
                  '<div style="font-size:22px;font-weight:900;color:#191F28;margin:8px 0 6px;">참 잘했어요</div>' +
                  '<div style="font-size:13.5px;font-weight:700;color:#6B7684;">' + esc(node.label) + ' ' + esc(node.ipa) + ' 단어와 미니 퀴즈를 모두 마쳤어요</div>' +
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
      let solved = false;
      const pct = Math.round(((node.words.length + qIdx + 1) / totalSteps) * 100);

      const rowsHtml = qChoices.map(function (c, ci) {
        const imgUrl = getStickerUrl(c.w);
        return (
          '<div class="c2-quiz-row" data-c2-qrow="' + ci + '">' +
            '<button type="button" class="c2-quiz-pick" data-c2-qpick="' + ci + '">' +
              '<span class="c2-quiz-thumb">' + (imgUrl ? '<img src="' + esc(imgUrl) + '" alt="' + esc(c.w.word) + '" onerror="this.remove();" />' : '') + '</span>' +
              '<span><span class="c2-quiz-word" style="display:block;">' + esc(c.w.word) + '</span><span class="c2-quiz-ko">' + esc(c.w.meaning) + '</span></span>' +
            '</button>' +
            '<button type="button" class="c2-quiz-spk" data-c2-qspk="' + ci + '">소리 듣기</button>' +
          '</div>'
        );
      }).join('');

      root.innerHTML =
        '<div class="eng-backdrop">' +
          '<div class="eng-modal is-toss-study" role="dialog" aria-modal="true" aria-label="미니 퀴즈">' +
            '<div class="eng-modal-head">' +
              '<h2 class="eng-modal-title">' + esc(node.label) + ' 미니 퀴즈</h2>' +
              '<button type="button" class="eng-modal-close" id="c2-close" aria-label="닫기">✕</button>' +
            '</div>' +
            '<div class="c2-modal-body">' +
              '<div class="c2-prog-row"><span>듣기 퀴즈</span><span>' + (qIdx + 1) + ' / ' + node.words.length + '</span></div>' +
              '<div class="c2-prog-track"><div class="c2-prog-fill" style="width:' + pct + '%"></div></div>' +
              '<div class="c2-card">' +
                '<div class="c2-target-badge">찾을 소리 · ' + esc(node.label) + ' ' + esc(node.ipa) + '</div>' +
                '<div style="font-size:15px;font-weight:900;color:#191F28;margin-top:4px;">' + esc(node.label) + ' 소리가 들어간 단어를 고르세요</div>' +
                '<div class="c2-fb" id="c2-qfb">각 단어의 소리 듣기 버튼을 눌러 비교해 보세요</div>' +
              '</div>' +
              '<div class="c2-quiz-list">' + rowsHtml + '</div>' +
            '</div>' +
            '<div class="eng-modal-foot">' +
              '<button type="button" class="eng-btn eng-btn-soft" id="c2-q-sound">음가 듣기</button>' +
              '<button type="button" class="eng-btn eng-btn-blue" id="c2-q-next" style="flex:1;" disabled>다음 문제</button>' +
            '</div>' +
          '</div>' +
        '</div>';

      const qfb = document.getElementById('c2-qfb');
      const nextBtn = document.getElementById('c2-q-next');

      function playTargetPhoneme() {
        if (disposed || !seq || !seq.playSequence) return;
        seq.playSequence([{ kind: 'mp3', mp3s: node.targetMp3s, gapMs: 60 }], { allowInterrupt: true });
      }

      document.getElementById('c2-close').addEventListener('click', close);
      document.getElementById('c2-q-sound').addEventListener('click', playTargetPhoneme);
      nextBtn.addEventListener('click', function () {
        if (solved) runQuizStep(qIdx + 1);
      });

      root.querySelectorAll('[data-c2-qspk]').forEach(function (btn) {
        btn.addEventListener('click', function (e) {
          e.stopPropagation();
          const ci = Number(btn.getAttribute('data-c2-qspk'));
          const item = qChoices[ci];
          if (item && seq && seq.playWordOnce) {
            seq.playWordOnce(item.w, { allowInterrupt: true });
          }
        });
      });

      root.querySelectorAll('[data-c2-qpick]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          if (disposed) return;
          const ci = Number(btn.getAttribute('data-c2-qpick'));
          const item = qChoices[ci];
          const rowEl = root.querySelector('[data-c2-qrow="' + ci + '"]');
          if (!item) return;

          if (item.isCorrect) {
            solved = true;
            if (rowEl) rowEl.classList.add('is-ok');
            qfb.className = 'c2-fb is-ok';
            qfb.textContent = '정답! ' + item.w.word + ' (' + item.w.meaning + ')';
            nextBtn.disabled = false;
            nextBtn.textContent = qIdx + 1 < node.words.length ? '다음 문제' : '완료 및 보상 받기';
            if (seq && seq.playChoiceFeedback) {
              seq.playChoiceFeedback(node.targetMp3s, item.w, true, { allowInterrupt: true });
            }
          } else {
            if (rowEl) rowEl.classList.add('is-bad');
            qfb.className = 'c2-fb is-bad';
            qfb.textContent = item.w.word + '에는 ' + node.label + ' 소리가 없어요';
            if (seq && seq.playWordOnce) {
              seq.playWordOnce(item.w, { allowInterrupt: true });
            }
          }
        });
      });

      playTargetPhoneme();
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
