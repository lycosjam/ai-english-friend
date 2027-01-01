/* =========================================================
 * math-world/eng-challenge/js/eng-stage-word-focus.js
 * 1단어 집중 학습 (전 단계 고정 슬롯 · 3스텝 연속 진행)
 * 1) 음파 만나기 (음파 2회 -> 터치 그림+1회 -> 터치 영단어+한글뜻)
 * 2) 핵심 음가 따라쓰기 (고정 위치 핵심 음가 빈칸 + 4선지 쓰기 + 음가2회·단어1회)
 * 3) 전체 단어 완성 -> EngApp.stageWordBuild 위임
 * ========================================================= */
(function (global) {
  'use strict';
  const EngApp = (global.EngApp = global.EngApp || {});

  function closeModal() {
    if (EngApp.audioSeq) EngApp.audioSeq.cancel();
    const root = document.getElementById('eng-modal-root');
    if (root) root.innerHTML = '';
  }

  function buildWordSlotsHtml(slots, opts) {
    const esc = EngApp.state.esc;
    const o = opts || {};
    const compact = slots.length >= 7;
    return '<div class="sp-slots">' + slots.map(function (s, idx) {
      if (!s.isAlpha) {
        return '<span style="font-weight:900;color:#8C8275;padding:0 2px;">' + esc(s.ch) + '</span>';
      }
      if (o.revealAll) {
        const cls = ['sp-slot', compact ? 'is-sm' : '', o.highlightBlank && s.isBlank ? 'is-filled' : 'is-solid'];
        return '<span class="' + cls.join(' ') + '">' + esc(s.ch) + '</span>';
      }
      const isFilled = s.filled;
      const isCur = typeof o.cursor === 'number' ? idx === o.cursor : (s.isBlank && !isFilled);
      const cls = ['sp-slot', compact ? 'is-sm' : '', isFilled ? (s.isBlank ? 'is-filled' : 'is-solid') : (isCur ? 'is-blank is-cur' : 'is-blank')];
      return '<span class="' + cls.join(' ') + '">' + (isFilled ? esc(s.ch) : '&nbsp;') + '</span>';
    }).join('') + '</div>';
  }

  function updateAudioPill(label, isSpeaking) {
    const pill = document.getElementById('wf-audio-pill');
    const txt = document.getElementById('wf-audio-text');
    const vis = document.getElementById('wf-vis-btn');
    const wave = vis ? vis.querySelector('.wf-wave-wrap') : null;
    if (pill) pill.classList.toggle('is-speaking', !!isSpeaking);
    if (txt && label) txt.textContent = label;
    if (vis) vis.classList.toggle('is-playing', !!isSpeaking);
    if (wave) wave.classList.toggle('is-active', !!isSpeaking);
  }

  function runWordFocusSession(title, wordObj, onFinish) {
    const root = document.getElementById('eng-modal-root');
    if (!root || !wordObj) return;
    const esc = EngApp.state.esc;
    const gen = EngApp.gen;
    const seq = EngApp.audioSeq;
    const card = EngApp.fixedCard;
    const core = gen.extractCorePhonicsTarget(wordObj);
    const coreBlankIndices = [];
    core.slots.forEach(function (s, idx) {
      if (s.isAlpha && s.isBlank) coreBlankIndices.push(idx);
    });
    const coreLetters = coreBlankIndices.map(function (idx) { return core.slots[idx].ch; });
    if (!coreLetters.length) coreLetters.push('a');

    let meetSub = 0; // 0: 음파 2회, 1: 그림 + 1회, 2: 영단어 + 한글 뜻
    let meetBusy = false;
    let traceMode = coreLetters.length > 1 && EngApp.state.getTraceMode ? EngApp.state.getTraceMode() : 'letter';
    let traceIdx = 0;
    let padCtrl = null;
    let autoTimer = null;
    let keyHandler = null;
    let disposed = false;

    function cleanup() {
      clearTimeout(autoTimer);
      autoTimer = null;
      if (seq) seq.cancel();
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

    /* ---------- STEP 1: 음파 만나기 (3스텝 터치 전환 · 고정 슬롯) ---------- */
    function renderMeet(triggerAudio) {
      if (disposed) return;
      cleanup();
      meetBusy = !!triggerAudio;

      const tapHint = meetSub === 0
        ? (meetBusy ? '소리 듣는 중' : '터치해서 그림')
        : (meetSub === 1 ? (meetBusy ? '소리 듣는 중' : '터치해서 글자') : '');

      const fixedHtml = card.render({
        wordObj: wordObj,
        visualId: 'wf-vis-btn',
        visualMode: meetSub === 0 ? 'wave' : 'image',
        visualClickable: true,
        isPlaying: meetBusy,
        tapHint: tapHint,
        wordHtml: meetSub >= 2 ? buildWordSlotsHtml(core.slots, { revealAll: true }) : null,
        showMeaning: meetSub >= 2,
        audioLabel: meetBusy ? '소리 재생 준비 중' : (meetSub === 0 ? '2회 재생 완료' : (meetSub === 1 ? '그림 확인 완료' : core.phonicsLabel))
      });

      const dotsHtml = [0, 1, 2].map(function (i) {
        const cls = i < meetSub ? 'is-done' : (i === meetSub ? 'is-cur' : '');
        return '<span class="wf-step-dot ' + cls + '"></span>';
      }).join('');

      const guideMsg = meetSub === 0
        ? (meetBusy ? '음파를 보며 영단어 발음을 2번 들어 보세요!' : '음파를 터치하면 그림이 나타나요!')
        : (meetSub === 1
          ? (meetBusy ? '그림을 보며 발음을 1번 더 들어 보세요!' : '그림을 한 번 더 터치하면 글자와 뜻이 나와요!')
          : (meetBusy ? '영단어와 한글 뜻을 함께 들어 보세요!' : '그림·단어·뜻 위치를 기억하고 2단계로 가요!'));

      const nextLbl = meetSub === 0
        ? '그림 보기 (터치) ▶'
        : (meetSub === 1 ? '글자와 뜻 보기 (터치) ▶' : '2단계 · 핵심 음가 쓰기 ▶');

      const body =
        fixedHtml +
        '<div class="wf-step-dots">' + dotsHtml + '</div>' +
        '<div class="st-fb-line" id="wf-meet-fb">' + esc(guideMsg) + '</div>';

      const foot =
        '<button type="button" class="eng-btn eng-btn-soft" id="wf-m-replay"' + (meetBusy ? ' disabled' : '') + '>다시 듣기</button>' +
        '<button type="button" class="eng-btn eng-btn-green" id="wf-m-next" style="flex:1;"' + (meetBusy ? ' disabled' : '') + '>' + nextLbl + '</button>';

      root.innerHTML = shell('1/3 음파 만나기', 33, body, foot);

      const visBtn = document.getElementById('wf-vis-btn');
      function advanceMeet() {
        if (meetBusy || disposed) return;
        gen.playSfx('pop');
        if (meetSub === 0) { meetSub = 1; renderMeet(true); }
        else if (meetSub === 1) { meetSub = 2; renderMeet(true); }
        else { traceIdx = 0; renderCoreTrace(); }
      }

      document.getElementById('wf-close').addEventListener('click', function () { disposed = true; cleanup(); closeModal(); });
      document.getElementById('wf-m-next').addEventListener('click', advanceMeet);
      document.getElementById('wf-m-replay').addEventListener('click', function () { if (!meetBusy) renderMeet(true); });
      if (visBtn) {
        visBtn.addEventListener('click', function () {
          if (meetBusy) return;
          if (meetSub < 2) advanceMeet();
          else renderMeet(true);
        });
      }

      if (triggerAudio && seq) {
        const cb = {
          onCue: function (cue) { updateAudioPill(cue.label, true); },
          onDone: function () {
            if (disposed) return;
            meetBusy = false;
            renderMeet(false);
          }
        };
        if (meetSub === 0) seq.playWordTwice(wordObj, cb);
        else if (meetSub === 1) seq.playWordOnce(wordObj, cb);
        else seq.playWordAndMeaning(wordObj, cb);
      }
    }

    /* ---------- STEP 2: 핵심 음가 따라쓰기 (동일 고정 슬롯 유지) ---------- */
    function renderCoreTrace() {
      if (disposed) return;
      cleanup();
      const canToggle = coreLetters.length > 1;
      const effMode = canToggle ? traceMode : 'letter';
      const targetStr = effMode === 'letter' ? coreLetters[traceIdx] : core.coreText;
      let coreSolved = false;

      const traceSlots = core.slots.map(function (s, idx) {
        const blankOrder = coreBlankIndices.indexOf(idx);
        const alreadyDone = blankOrder >= 0 && effMode === 'letter' && blankOrder < traceIdx;
        return { ch: s.ch, low: s.low, isAlpha: s.isAlpha, isBlank: s.isBlank, filled: !s.isBlank || alreadyDone };
      });
      const curSlotIdx = effMode === 'letter' ? coreBlankIndices[traceIdx] : -1;

      const fixedHtml = card.render({
        wordObj: wordObj,
        visualId: 'wf-vis-btn',
        visualMode: 'image',
        visualClickable: true,
        wordSlotId: 'wf-trace-word-slot',
        wordHtml: buildWordSlotsHtml(traceSlots, { cursor: curSlotIdx }),
        showMeaning: true,
        audioLabel: core.phonicsLabel
      });

      const modeSegHtml = canToggle
        ? '<div class="trace-mode-seg" style="margin:8px 0 4px;">' +
          '<button type="button" class="trace-seg-btn' + (traceMode === 'letter' ? ' is-on' : '') + '" data-wf-tmode="letter">한 글자씩</button>' +
          '<button type="button" class="trace-seg-btn' + (traceMode === 'word' ? ' is-on' : '') + '" data-wf-tmode="word">음가 묶음</button>' +
          '</div>'
        : '';

      const body =
        fixedHtml +
        modeSegHtml +
        '<div class="trace-bar" style="margin-top:6px;">' +
        '<span>' + (effMode === 'letter'
          ? '빈칸 핵심 음가 따라쓰기 (' + (traceIdx + 1) + '/' + coreLetters.length + ')'
          : '빈칸 핵심 음가 묶음 따라쓰기') + '</span>' +
        '<span id="wf-ink-pct">0%</span>' +
        '</div>' +
        '<div class="trace-pad-box">' +
        '<canvas id="wf-trace-canvas" class="trace-canvas' + (effMode === 'letter' ? ' is-tall' : '') + '"></canvas>' +
        '<div class="trace-pass-badge is-hidden" id="wf-pass-badge">참 잘했어요!</div>' +
        '</div>' +
        '<div class="wf-trace-ctrl-row">' +
        '<button type="button" class="eng-btn eng-btn-soft" id="wf-demo-btn" style="padding:7px 12px;font-size:12.5px;">획순 다시 보기</button>' +
        '<button type="button" class="eng-btn eng-btn-soft" id="wf-clear-btn" style="padding:7px 12px;font-size:12.5px;">지우기</button>' +
        '</div>';

      const foot =
        '<button type="button" class="eng-btn eng-btn-blue" id="wf-tr-spk">음가·단어</button>' +
        '<button type="button" class="eng-btn eng-btn-green" id="wf-tr-next" style="flex:1;" disabled>빈칸 음가를 따라 써 보세요!</button>';

      root.innerHTML = shell('2/3 핵심 음가 쓰기', 66, body, foot);

      document.getElementById('wf-close').addEventListener('click', function () { disposed = true; cleanup(); closeModal(); });
      const visBtn = document.getElementById('wf-vis-btn');
      if (visBtn) {
        visBtn.addEventListener('click', function () {
          if (seq) seq.playWordOnce(wordObj, {
            onCue: function (c) { updateAudioPill(c.label, true); },
            onDone: function () { updateAudioPill(core.phonicsLabel, false); }
          });
        });
      }
      document.getElementById('wf-tr-spk').addEventListener('click', function () {
        if (seq) seq.playPhonicsTwiceAndWord(core.coreText, wordObj, {
          onCue: function (c) { updateAudioPill(c.label, true); },
          onDone: function () { updateAudioPill(core.phonicsLabel, false); }
        });
      });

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
      const wordSlotEl = document.getElementById('wf-trace-word-slot');

      function advanceTrace() {
        clearTimeout(autoTimer);
        if (effMode === 'letter' && traceIdx + 1 < coreLetters.length) {
          traceIdx += 1;
          renderCoreTrace();
        } else {
          launchFullBuild();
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
          if (coreSolved || disposed) return;
          coreSolved = true;
          const isLastCore = effMode === 'word' || traceIdx + 1 >= coreLetters.length;
          if (wordSlotEl) {
            if (isLastCore) {
              wordSlotEl.innerHTML = buildWordSlotsHtml(core.slots, { revealAll: true, highlightBlank: true });
            } else {
              traceSlots[curSlotIdx].filled = true;
              wordSlotEl.innerHTML = buildWordSlotsHtml(traceSlots, { cursor: -1 });
            }
          }
          if (badgeEl) {
            const ko = seq ? seq.getPhonemeLabel(core.coreText) : core.coreText;
            badgeEl.textContent = isLastCore
              ? ko + ' · ' + ko + ' · ' + core.clean + '!'
              : '"' + targetStr + '" 완성!';
            badgeEl.classList.remove('is-hidden');
          }
          if (nextBtn) {
            nextBtn.disabled = false;
            nextBtn.textContent = isLastCore ? '3단계 · 전체 단어 완성 ▶' : '다음 글자 쓰기 ▶';
          }
          if (isLastCore && seq) {
            seq.playPhonicsTwiceAndWord(core.coreText, wordObj, {
              onCue: function (c) { updateAudioPill(c.label, true); },
              onDone: function () {
                if (disposed) return;
                updateAudioPill('발음 완료!', false);
                autoTimer = setTimeout(advanceTrace, 650);
              }
            });
          } else {
            EngApp.state.speakEn(targetStr);
            autoTimer = setTimeout(advanceTrace, 750);
          }
        }
      });

      document.getElementById('wf-demo-btn').addEventListener('click', function () { if (padCtrl) padCtrl.replayDemo(); });
      document.getElementById('wf-clear-btn').addEventListener('click', function () { if (padCtrl) padCtrl.clear(); });
      nextBtn.addEventListener('click', advanceTrace);
    }

    /* ---------- STEP 3: 전체 단어 완성 위임 ---------- */
    function launchFullBuild() {
      if (disposed) return;
      cleanup();
      if (!EngApp.stageWordBuild) return;
      EngApp.stageWordBuild.renderFullBuildStep({
        root: root,
        wordObj: wordObj,
        core: core,
        shell: shell,
        buildWordSlotsHtml: buildWordSlotsHtml,
        updateAudioPill: updateAudioPill,
        isDisposed: function () { return disposed; },
        setAutoTimer: function (fn, ms) { clearTimeout(autoTimer); autoTimer = setTimeout(fn, ms); },
        setKeyHandler: function (fn) {
          if (keyHandler) global.removeEventListener('keydown', keyHandler);
          keyHandler = fn;
          global.addEventListener('keydown', keyHandler);
        },
        onClose: function () { disposed = true; cleanup(); closeModal(); },
        onComplete: function (ok) {
          disposed = true;
          cleanup();
          onFinish([{ word: wordObj.word, meaning: wordObj.meaning, ok: ok }]);
        }
      });
    }

    renderMeet(true);
  }

  EngApp.stageWordFocus = { runWordFocusSession: runWordFocusSession };
})(window);
