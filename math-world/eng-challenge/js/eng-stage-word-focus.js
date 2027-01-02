/* =========================================================
 * math-world/eng-challenge/js/eng-stage-word-focus.js
 * 1단어 집중 학습 (부모설정 체크박스 기반 동적 스텝 파이프라인)
 * 1) listen       : 소리·그림·뜻 인지 (포켓몬 9바 파동 · 단어 2회 → 터치 전환)
 * 2) phonicsMatch : 핵심 음가 빈칸 터치 맞추기 (유사 음가 4지선다 · 실제 IPA mp3 2회)
 *                   - 오답 터치 시: 선택한 오답 음가 mp3 2회 재생 후 버튼 재클릭 잠금
 *                   - 통암기 단어: 단어 발음 2회 + 글자 블록 순서 터치
 * 3) trace        : 핵심 음가 따라쓰기 (부모설정 옵션 · 실제 IPA mp3 2회 + 단어 1회)
 * 4) blockBuild   : 전체 단어 글자 블록 완성 (EngApp.stageWordBuild 위임)
 * 5) qwertyBuild  : 전체 단어 쿼티 키보드 완성 (부모설정 옵션)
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
    const extraCompact = slots.length >= 10;
    return '<div class="sp-slots' + (extraCompact ? ' is-xs' : '') + '">' + slots.map(function (s, idx) {
      if (!s.isAlpha) {
        return '<span class="sp-punct">' + esc(s.ch) + '</span>';
      }
      if (o.revealAll) {
        const cls = ['sp-slot', compact ? 'is-sm' : '', o.highlightBlank && s.isBlank ? 'is-filled' : 'is-solid'];
        return '<span class="' + cls.join(' ') + '">' + esc(s.ch) + '</span>';
      }
      const isFilled = s.filled;
      const isCur = typeof o.cursor === 'number'
        ? idx === o.cursor
        : (s.isBlank && !isFilled);
      const cls = [
        'sp-slot',
        compact ? 'is-sm' : '',
        isFilled
          ? (s.isBlank ? 'is-filled' : 'is-solid')
          : (isCur ? 'is-blank is-cur' : 'is-blank')
      ];
      return '<span class="' + cls.join(' ') + '">' + (isFilled ? esc(s.ch) : '&nbsp;') + '</span>';
    }).join('') + '</div>';
  }

  function setPlayingState(isSpeaking) {
    const cardEl = document.getElementById('wf-card-btn');
    const vis = document.getElementById('wf-vis-btn');
    const bars = vis ? vis.querySelector('.wf-pk-wave-bars') : null;
    if (cardEl) cardEl.classList.toggle('is-playing', !!isSpeaking);
    if (vis) vis.classList.toggle('is-playing', !!isSpeaking);
    if (bars) bars.classList.toggle('is-playing', !!isSpeaking);
  }

  function buildSightTray(cleanStr) {
    const gen = EngApp.gen;
    const letters = cleanStr.toLowerCase().split('').filter(function (c) { return /[a-z]/.test(c); });
    const alpha = 'abcdefghijklmnopqrstuvwxyz';
    const extras = [];
    const needExtra = letters.length <= 3 ? 3 : 2;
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

  function buildActiveStepList() {
    if (EngApp.state.isQuickReviewMode && EngApp.state.isQuickReviewMode()) {
      return [{ key: 'phonicsMatch', label: '음가 맞추기' }];
    }
    const cfg = EngApp.state.getStudySteps ? EngApp.state.getStudySteps() : {
      listen: true, phonicsMatch: true, trace: false, blockBuild: true, qwertyBuild: false
    };
    const steps = [];
    if (cfg.listen) steps.push({ key: 'listen', label: '소리 듣기' });
    if (cfg.phonicsMatch) steps.push({ key: 'phonicsMatch', label: '음가 맞추기' });
    if (cfg.trace) steps.push({ key: 'trace', label: '음가 따라쓰기' });
    if (cfg.blockBuild) steps.push({ key: 'blockBuild', label: '블록 완성' });
    if (cfg.qwertyBuild) steps.push({ key: 'qwertyBuild', label: '키보드 완성' });
    if (!steps.length) steps.push({ key: 'phonicsMatch', label: '음가 맞추기' });
    return steps;
  }

  function runWordFocusSession(title, wordObj, onFinish) {
    const root = document.getElementById('eng-modal-root');
    if (!root || !wordObj) return;
    const esc = EngApp.state.esc;
    const gen = EngApp.gen;
    const seq = EngApp.audioSeq;
    const card = EngApp.fixedCard;
    const ph = EngApp.phonics;

    const clean = ph ? ph.cleanWord(wordObj.word) : gen.cleanWord(wordObj.word);
    const phOpts = EngApp.state.getPhonicsOptions ? EngApp.state.getPhonicsOptions() : { difficulty: 'basic', maxBlanks: 2 };
    const blankQuestions = ph ? ph.selectBlankQuestions(wordObj, phOpts) : [];
    const activeSteps = buildActiveStepList();

    // 해당 단어와 모든 4지선다 보기의 mp3 즉시 프리로드
    if (seq && seq.preloadPhonemes) {
      const preloadList = [];
      blankQuestions.forEach(function (q) {
        (q.mp3s || []).forEach(function (m) { preloadList.push(m); });
        (q.choices || []).forEach(function (c) {
          (c.mp3s || []).forEach(function (m) { preloadList.push(m); });
        });
      });
      seq.preloadPhonemes(preloadList);
    }

    const fullSlots = clean.split('').map(function (ch) {
      const isAlpha = /[a-zA-Z]/.test(ch);
      return { ch: ch, low: ch.toLowerCase(), isAlpha: isAlpha, isBlank: false, filled: true };
    });

    let stepCursor = 0;
    let sessionHadWrong = false;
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
        '<div class="eng-modal is-fixed-flow is-toss-study" role="dialog" aria-modal="true" aria-label="' + esc(title) + '">' +
        '<div class="eng-modal-head">' +
        '<h2 class="eng-modal-title">' + esc(title) + ' · ' + esc(stepLabel) + '</h2>' +
        '<button type="button" class="eng-modal-close" id="wf-close" aria-label="닫기">✕</button>' +
        '</div>' +
        '<div class="eng-modal-body">' +
        '<div class="st-prog-track"><div class="st-prog-fill" style="width:' + pct + '%"></div></div>' +
        bodyHtml +
        '</div>' +
        '<div class="eng-modal-foot">' + footHtml + '</div>' +
        '</div>' +
        '</div>'
      );
    }

    function stepBadgeText() {
      const st = activeSteps[stepCursor] || activeSteps[0];
      return (stepCursor + 1) + '/' + activeSteps.length + ' ' + st.label;
    }

    function stepPct() {
      return Math.round(((stepCursor + 1) / activeSteps.length) * 100);
    }

    function completeSession() {
      disposed = true;
      cleanup();
      const ok = !sessionHadWrong;
      if (ok) EngApp.state.removeWrongWord(wordObj.word);
      else EngApp.state.addWrongWord(wordObj.word);
      onFinish([{ word: wordObj.word, meaning: wordObj.meaning, ok: ok }]);
    }

    function runCurrentStep() {
      if (disposed) return;
      if (stepCursor >= activeSteps.length) {
        completeSession();
        return;
      }
      const st = activeSteps[stepCursor];
      if (st.key === 'listen') startListenStep();
      else if (st.key === 'phonicsMatch') startPhonicsMatchStep();
      else if (st.key === 'trace') startTraceStep();
      else if (st.key === 'blockBuild') startWordBuildStep('blocks');
      else if (st.key === 'qwertyBuild') startWordBuildStep('qwerty');
      else { stepCursor++; runCurrentStep(); }
    }

    function nextStep() {
      stepCursor += 1;
      runCurrentStep();
    }

    const isStage3Word = String(wordObj.studyStage || '').trim() === '3단계' && !!(wordObj.sentEn || wordObj.sentKo);

    function formatStage3Sent(sentEn) {
      return esc(sentEn || '').replace(/\{\{(.*?)\}\}/g, '<strong style="color:#0F62C6;background:#E8F4FF;padding:0 5px;border-radius:6px;">$1</strong>');
    }

    function buildStage3SentBoxHtml(btnId, hiddenInitially) {
      if (!isStage3Word) return '';
      return (
        '<div class="wf-s3-sent-box" id="' + esc(btnId) + '-box" style="margin-top:8px;padding:10px 12px;border-radius:14px;background:#F2F8FF;border:1.5px solid #CFE3FF;text-align:left;' + (hiddenInitially ? 'display:none;' : '') + '">' +
          '<div style="display:flex;align-items:flex-start;justify-content:space-between;gap:8px;">' +
            '<div style="min-width:0;flex:1;">' +
              '<div style="font-size:11px;font-weight:800;color:#1E6FE8;margin-bottom:2px;">예문으로 익히기</div>' +
              '<div style="font-family:Fredoka,Quicksand,sans-serif;font-size:15px;font-weight:600;color:#191F28;line-height:1.35;">' + formatStage3Sent(wordObj.sentEn) + '</div>' +
              (wordObj.sentKo ? '<div style="font-size:12px;font-weight:700;color:#4E5968;margin-top:3px;">' + esc(wordObj.sentKo) + '</div>' : '') +
            '</div>' +
            '<button type="button" class="eng-btn eng-btn-soft" id="' + esc(btnId) + '" style="flex-shrink:0;padding:6px 10px;font-size:12px;white-space:nowrap;">문장 듣기</button>' +
          '</div>' +
        '</div>'
      );
    }

    function bindStage3SentBtn(btnId) {
      const btn = document.getElementById(btnId);
      if (!btn || !wordObj.sentEn) return;
      btn.addEventListener('click', function (e) {
        e.stopPropagation();
        clearTimeout(autoTimer);
        autoTimer = null;
        if (seq && seq.playSentence) {
          seq.playSentence(wordObj.sentEn, {
            onCue: function () { setPlayingState(true); },
            onDone: function () { if (!disposed) setPlayingState(false); }
          });
        } else {
          EngApp.state.speakEn(String(wordObj.sentEn || '').replace(/\{\{|\}\}/g, ''));
        }
      });
    }

    /* =======================================================
     * STEP A: 소리·그림·뜻 인지 (포켓몬 9바 파동 · 고정 위치)
     * ======================================================= */
    function startListenStep() {
      let meetSub = 0; // 0: 파동+2회, 1: 그림+1회, 2: 글자+뜻
      let meetBusy = false;

      const isQuick = EngApp.state.isQuickReviewMode && EngApp.state.isQuickReviewMode();

      function renderMeet(triggerAudio) {
        if (disposed) return;
        cleanup();
        const shouldPlay = !!triggerAudio && !isQuick;
        meetBusy = shouldPlay;

        const fixedHtml = card.render({
          wordObj: wordObj,
          cardId: 'wf-card-btn',
          cardClickable: !meetBusy,
          visualId: 'wf-vis-btn',
          visualMode: meetSub === 0 ? 'wave' : 'image',
          isPlaying: meetBusy,
          wordHtml: meetSub >= 2 ? buildWordSlotsHtml(fullSlots, { revealAll: true }) : null,
          showMeaning: meetSub >= 2
        });

        const dotsHtml = [0, 1, 2].map(function (i) {
          const cls = i < meetSub ? 'is-done' : (i === meetSub ? 'is-cur' : '');
          return '<span class="wf-step-dot ' + cls + '"></span>';
        }).join('');

        const guideText = isQuick
          ? '빠른 검수 모드 (무음 · 터치로 즉시 이동)'
          : (meetSub === 0
              ? '소리를 듣고 카드를 터치하세요'
              : (meetSub === 1 ? '그림을 보고 한 번 더 터치하세요' : '단어와 뜻을 확인하고 다음으로 넘어가세요'));

        const nextLbl = meetSub === 0
          ? '그림 보기'
          : (meetSub === 1 ? '단어·뜻 보기' : '다음 단계');

        const body =
          fixedHtml +
          '<div class="wf-lower-zone">' +
          '<div class="wf-guide-copy">' + esc(guideText) + '</div>' +
          (meetSub >= 2 ? buildStage3SentBoxHtml('wf-m-sent-btn', false) : '') +
          '<div class="wf-step-dots">' + dotsHtml + '</div>' +
          '</div>';

        const foot =
          '<button type="button" class="eng-btn eng-btn-soft" id="wf-m-replay"' + (meetBusy ? ' disabled' : '') + '>다시 듣기</button>' +
          '<button type="button" class="eng-btn eng-btn-blue" id="wf-m-next" style="flex:1;"' + (meetBusy ? ' disabled' : '') + '>' + nextLbl + '</button>';

        root.innerHTML = shell(stepBadgeText(), stepPct(), body, foot);
        if (meetSub >= 2) bindStage3SentBtn('wf-m-sent-btn');

        const cardBtn = document.getElementById('wf-card-btn');
        function advanceMeet() {
          if (meetBusy || disposed) return;
          if (!isQuick) gen.playSfx('pop');
          if (meetSub === 0) { meetSub = 1; renderMeet(true); }
          else if (meetSub === 1) { meetSub = 2; renderMeet(true); }
          else nextStep();
        }

        document.getElementById('wf-close').addEventListener('click', function () { disposed = true; cleanup(); closeModal(); });
        document.getElementById('wf-m-next').addEventListener('click', advanceMeet);
        document.getElementById('wf-m-replay').addEventListener('click', function () {
          if (meetBusy || disposed || !seq) return;
          const cb = {
            onCue: function () { setPlayingState(true); },
            onDone: function () { if (!disposed) setPlayingState(false); }
          };
          if (meetSub === 0) seq.playWordTwice(wordObj, cb);
          else if (meetSub === 1) seq.playWordOnce(wordObj, cb);
          else seq.playWordAndMeaning(wordObj, cb);
        });
        if (cardBtn) cardBtn.addEventListener('click', advanceMeet);

        if (shouldPlay && seq) {
          const cb = {
            onCue: function () { setPlayingState(true); },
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

      renderMeet(!isQuick);
    }

    /* =======================================================
     * STEP B: 핵심 음가 빈칸 터치 맞추기
     * - 파닉스 단어: 유사 음가 4지선다 (오답 시 선택한 음가 mp3 2회 후 잠금)
     * - 통암기 단어: 전체 빈칸 + 글자 블록 순서 터치
     * ======================================================= */
    function startPhonicsMatchStep() {
      let qIdx = 0;

      function renderQuestion() {
        if (disposed) return;
        cleanup();
        if (qIdx >= blankQuestions.length) {
          nextStep();
          return;
        }
        const q = blankQuestions[qIdx];
        if (q.type === 'sight_full') {
          renderSightBlank(q);
        } else {
          renderPhonicsChoiceBlank(q);
        }
      }

      /* B-1: 파닉스 유사 음가 4지선다 */
      function renderPhonicsChoiceBlank(q) {
        const choices = q.choices.map(function (c, i) {
          return { idx: i, label: c.label, mp3s: c.mp3s, isCorrect: c.isCorrect, locked: false };
        });
        let solved = false;
        let audioBusy = false;

        const metaTagHtml = q.isException
          ? '<div class="wf-meta-row"><span class="wf-tag-pill is-warn">예외 음가</span>' +
            (wordObj.note ? '<span class="wf-meta-note">' + esc(wordObj.note) + '</span>' : '') + '</div>'
          : (q.isMagicE
              ? '<div class="wf-meta-row"><span class="wf-tag-pill is-blue">매직 e 동시 빈칸</span></div>'
              : '');

        const fixedHtml = card.render({
          wordObj: wordObj,
          cardId: 'wf-card-btn',
          cardClickable: true,
          visualId: 'wf-vis-btn',
          visualMode: 'image',
          wordSlotId: 'wf-ph-word-slot',
          wordHtml: buildWordSlotsHtml(q.slots),
          showMeaning: true
        });

        const choicesHtml = choices.map(function (c) {
          return (
            '<button type="button" class="ph-choice-btn" data-ph-choice="' + c.idx + '">' +
            '<span class="ph-choice-label">' + esc(c.label) + '</span>' +
            '</button>'
          );
        }).join('');

        const body =
          fixedHtml +
          '<div class="wf-lower-zone">' +
          metaTagHtml +
          '<div class="ph-choice-grid" id="wf-ph-grid">' + choicesHtml + '</div>' +
          '<div class="st-fb-line" id="wf-ph-fb"></div>' +
          buildStage3SentBoxHtml('wf-ph-sent-btn', true) +
          '</div>';

        const foot =
          '<button type="button" class="eng-btn eng-btn-soft" id="wf-ph-replay">다시 듣기</button>' +
          '<button type="button" class="eng-btn eng-btn-blue" id="wf-ph-next" style="flex:1;" disabled>음가를 선택하세요</button>';

        root.innerHTML = shell(stepBadgeText(), stepPct(), body, foot);
        bindStage3SentBtn('wf-ph-sent-btn');

        const fbEl = document.getElementById('wf-ph-fb');
        const nextBtn = document.getElementById('wf-ph-next');
        const wordSlotEl = document.getElementById('wf-ph-word-slot');
        const replayBtn = document.getElementById('wf-ph-replay');

        function setChoiceButtonsBusy(busy) {
          audioBusy = !!busy;
          root.querySelectorAll('[data-ph-choice]').forEach(function (b) {
            const ci = Number(b.getAttribute('data-ph-choice'));
            const c = choices[ci];
            b.disabled = solved || c.locked || audioBusy;
          });
        }

        // 진입 & 다시 듣기: 영단어 1회
        function playTargetPrompt() {
          if (solved || disposed || !seq) return;
          seq.playWordOnce(wordObj, {
            onCue: function () { setPlayingState(true); },
            onDone: function () {
              if (!disposed) setPlayingState(false);
            }
          });
        }

        function goNextBlank() {
          clearTimeout(autoTimer);
          qIdx += 1;
          renderQuestion();
        }

        document.getElementById('wf-close').addEventListener('click', function () { disposed = true; cleanup(); closeModal(); });
        replayBtn.addEventListener('click', function () {
          if (audioBusy || disposed || (seq && seq.isPlaying && seq.isPlaying())) return;
          playTargetPrompt();
        });
        const cardBtn = document.getElementById('wf-card-btn');
        if (cardBtn) {
          cardBtn.addEventListener('click', function () {
            if (audioBusy || disposed || !seq || (seq.isPlaying && seq.isPlaying())) return;
            seq.playWordOnce(wordObj, {
              onCue: function () { setPlayingState(true); },
              onDone: function () { if (!disposed) setPlayingState(false); }
            });
          });
        }
        nextBtn.addEventListener('click', goNextBlank);

        root.querySelectorAll('[data-ph-choice]').forEach(function (btn) {
          btn.addEventListener('click', function () {
            if (solved || audioBusy || disposed || (seq && seq.isPlaying && seq.isPlaying())) return;
            const ci = Number(btn.getAttribute('data-ph-choice'));
            const picked = choices[ci];
            if (!picked || picked.locked) return;

            if (picked.isCorrect) {
              solved = true;
              gen.playSfx('ok');
              btn.classList.add('is-ok');
              setChoiceButtonsBusy(true);
              if (wordSlotEl) {
                wordSlotEl.innerHTML = buildWordSlotsHtml(q.slots, { revealAll: true, highlightBlank: true });
              }
              fbEl.className = 'st-fb-line is-ok';
              fbEl.textContent = '정답! ' + clean;
              const s3Box = document.getElementById('wf-ph-sent-btn-box');
              if (s3Box) s3Box.style.display = 'block';
              nextBtn.disabled = false;
              nextBtn.textContent = qIdx + 1 < blankQuestions.length ? '다음 빈칸' : '다음 단계';

              // 정답 터치: 선택한 음가(.mp3) 1회 → 영단어 1회
              if (seq) {
                seq.playPhonemeAndWordOnce(picked.mp3s, wordObj, {
                  onCue: function () { setPlayingState(true); },
                  onDone: function () {
                    if (disposed) return;
                    setPlayingState(false);
                    if (!isStage3Word) {
                      autoTimer = setTimeout(goNextBlank, 550);
                    }
                  }
                });
              } else if (!isStage3Word) {
                autoTimer = setTimeout(goNextBlank, 700);
              }
            } else {
              // 오답 터치: 선택한 음가(.mp3) 1회 → 정답 영단어 1회 재생 후 해당 보기 잠금
              sessionHadWrong = true;
              picked.locked = true;
              gen.playSfx('bad');
              btn.classList.add('is-locked-bad');
              btn.disabled = true;

              if (seq) {
                btn.classList.add('is-playing-wrong');
                fbEl.className = 'st-fb-line is-bad';
                fbEl.textContent = '"' + picked.label + '" 소리와 "' + clean + '" 비교해 보세요';
                seq.playPhonemeAndWordOnce(picked.mp3s, wordObj, {
                  onCue: function () { setPlayingState(true); },
                  onDone: function () {
                    if (disposed) return;
                    setPlayingState(false);
                    btn.classList.remove('is-playing-wrong');
                    btn.disabled = true;
                    fbEl.className = 'st-fb-line';
                    fbEl.textContent = '다른 음가를 골라 보세요';
                  }
                });
              } else {
                fbEl.className = 'st-fb-line is-bad';
                fbEl.textContent = '오답 ("' + picked.label + '" 잠금됨) · 다른 음가를 선택하세요';
              }
            }
          });
        });

        // 진입 시 영단어 1회 자동 재생
        playTargetPrompt();
      }

      /* B-2: 통암기(미적용) 단어 전체 빈칸 — 글자 블록 순서 터치 */
      function renderSightBlank(q) {
        const slots = q.slots.map(function (s) { return Object.assign({}, s); });
        const tray = buildSightTray(clean);
        let cursor = slots.findIndex(function (s) { return !s.filled; });
        let solved = false;

        function renderTrayHtml() {
          return '<div class="sp-tray">' + tray.map(function (t) {
            return '<button type="button" class="sp-chip' + (t.used ? ' is-used' : '') + '" data-sg-tid="' + t.id + '">' + esc(t.ch) + '</button>';
          }).join('') + '</div>';
        }

        const fixedHtml = card.render({
          wordObj: wordObj,
          cardId: 'wf-card-btn',
          cardClickable: true,
          visualId: 'wf-vis-btn',
          visualMode: 'image',
          wordSlotId: 'wf-sg-slots',
          wordHtml: buildWordSlotsHtml(slots, { cursor: cursor }),
          showMeaning: true
        });

        const body =
          fixedHtml +
          '<div class="wf-lower-zone">' +
          '<div class="wf-meta-row"><span class="wf-tag-pill is-amber">통암기 단어</span></div>' +
          '<div id="wf-sg-tray">' + renderTrayHtml() + '</div>' +
          '<div class="st-fb-line" id="wf-sg-fb">단어 발음을 듣고 글자를 순서대로 눌러 보세요</div>' +
          buildStage3SentBoxHtml('wf-sg-sent-btn', true) +
          '</div>';

        const foot =
          '<button type="button" class="eng-btn eng-btn-soft" id="wf-sg-replay">단어 다시 듣기</button>' +
          '<button type="button" class="eng-btn eng-btn-amber" id="wf-sg-hint">힌트</button>' +
          '<button type="button" class="eng-btn eng-btn-blue" id="wf-sg-next" style="flex:1;" disabled>다음 단계</button>';

        root.innerHTML = shell(stepBadgeText(), stepPct(), body, foot);
        bindStage3SentBtn('wf-sg-sent-btn');

        const slotsEl = document.getElementById('wf-sg-slots');
        const trayEl = document.getElementById('wf-sg-tray');
        const fbEl = document.getElementById('wf-sg-fb');
        const nextBtn = document.getElementById('wf-sg-next');

        function handleLetter(ch, btnEl, tileObj) {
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
            slotsEl.innerHTML = buildWordSlotsHtml(slots, { cursor: cursor });
            trayEl.innerHTML = renderTrayHtml();
            bindTray();
            if (cursor < 0) {
              solved = true;
              gen.playSfx('ok');
              fbEl.className = 'st-fb-line is-ok';
              fbEl.textContent = '완성! ' + clean;
              const s3Box = document.getElementById('wf-sg-sent-btn-box');
              if (s3Box) s3Box.style.display = 'block';
              nextBtn.disabled = false;
              if (seq) {
                seq.playWordOnce(wordObj, {
                  onCue: function () { setPlayingState(true); },
                  onDone: function () {
                    if (disposed) return;
                    setPlayingState(false);
                    if (!isStage3Word) {
                      autoTimer = setTimeout(nextStep, 600);
                    }
                  }
                });
              } else if (!isStage3Word) {
                autoTimer = setTimeout(nextStep, 700);
              }
            }
          } else {
            sessionHadWrong = true;
            gen.playSfx('bad');
            fbEl.className = 'st-fb-line is-bad';
            fbEl.textContent = '다른 글자예요. 발음을 다시 듣고 눌러 보세요';
            if (btnEl) {
              btnEl.classList.add('is-wrong');
              setTimeout(function () { btnEl.classList.remove('is-wrong'); }, 300);
            }
          }
        }

        function bindTray() {
          trayEl.querySelectorAll('[data-sg-tid]').forEach(function (btn) {
            btn.addEventListener('click', function () {
              const tile = tray.find(function (t) { return t.id === Number(btn.getAttribute('data-sg-tid')); });
              if (tile && !tile.used) handleLetter(tile.ch, btn, tile);
            });
          });
        }
        bindTray();

        function replayWord() {
          if (!seq || disposed) return;
          seq.playWordTwice(wordObj, {
            onCue: function () { setPlayingState(true); },
            onDone: function () { if (!disposed) setPlayingState(false); }
          });
        }

        document.getElementById('wf-close').addEventListener('click', function () { disposed = true; cleanup(); closeModal(); });
        document.getElementById('wf-sg-replay').addEventListener('click', replayWord);
        const cardBtn = document.getElementById('wf-card-btn');
        if (cardBtn) cardBtn.addEventListener('click', replayWord);
        document.getElementById('wf-sg-hint').addEventListener('click', function () {
          if (solved || cursor < 0) return;
          sessionHadWrong = true;
          handleLetter(slots[cursor].low, null, null);
        });
        nextBtn.addEventListener('click', nextStep);

        keyHandler = function (e) {
          if (!solved && /^[a-zA-Z]$/.test(e.key)) handleLetter(e.key.toLowerCase(), null, null);
        };
        global.addEventListener('keydown', keyHandler);

        // 통암기 단어는 단어 발음 2회 자동 재생
        replayWord();
      }

      renderQuestion();
    }

    /* =======================================================
     * STEP C: 핵심 음가 따라쓰기 (부모설정으로 켰을 때 실행)
     * ======================================================= */
    function startTraceStep() {
      const q = blankQuestions[0] || {
        type: 'sight_full',
        clean: clean,
        slots: fullSlots.map(function (s) { return Object.assign({}, s, { isBlank: s.isAlpha, filled: !s.isAlpha }); }),
        mp3s: []
      };
      const blankIndices = [];
      q.slots.forEach(function (s, idx) {
        if (s.isAlpha && s.isBlank) blankIndices.push(idx);
      });
      const targetLetters = blankIndices.map(function (idx) { return q.slots[idx].ch; });
      if (!targetLetters.length) { nextStep(); return; }

      const coreText = targetLetters.join('');
      let traceMode = targetLetters.length > 1 && EngApp.state.getTraceMode ? EngApp.state.getTraceMode() : 'letter';
      let traceIdx = 0;

      function renderTrace() {
        if (disposed) return;
        cleanup();
        const canToggle = targetLetters.length > 1 && !q.isMagicE;
        const effMode = canToggle ? traceMode : 'letter';
        const targetStr = effMode === 'letter' ? targetLetters[traceIdx] : coreText;
        let solved = false;

        const traceSlots = q.slots.map(function (s, idx) {
          const ord = blankIndices.indexOf(idx);
          const doneBefore = ord >= 0 && effMode === 'letter' && ord < traceIdx;
          return { ch: s.ch, low: s.low, isAlpha: s.isAlpha, isBlank: s.isBlank, filled: !s.isBlank || doneBefore };
        });
        const curSlotIdx = effMode === 'letter' ? blankIndices[traceIdx] : -1;

        const fixedHtml = card.render({
          wordObj: wordObj,
          cardId: 'wf-card-btn',
          cardClickable: true,
          visualId: 'wf-vis-btn',
          visualMode: 'image',
          wordSlotId: 'wf-trace-word-slot',
          wordHtml: buildWordSlotsHtml(traceSlots, { cursor: curSlotIdx }),
          showMeaning: true
        });

        const modeSegHtml = canToggle
          ? '<div class="trace-mode-seg" style="margin:0 0 6px;">' +
            '<button type="button" class="trace-seg-btn' + (traceMode === 'letter' ? ' is-on' : '') + '" data-wf-tmode="letter">한 글자씩</button>' +
            '<button type="button" class="trace-seg-btn' + (traceMode === 'word' ? ' is-on' : '') + '" data-wf-tmode="word">음가 묶음</button>' +
            '</div>'
          : '';

        const body =
          fixedHtml +
          '<div class="wf-lower-zone">' +
          modeSegHtml +
          '<div class="wf-trace-pad-box">' +
          '<button type="button" class="wf-pad-float-btn is-left" id="wf-demo-btn">시범</button>' +
          '<button type="button" class="wf-pad-float-btn is-right" id="wf-clear-btn">지우기</button>' +
          '<canvas id="wf-trace-canvas" class="wf-trace-canvas"></canvas>' +
          '<div class="trace-pass-badge is-hidden" id="wf-pass-badge"></div>' +
          '</div>' +
          '</div>';

        const foot =
          '<button type="button" class="eng-btn eng-btn-soft" id="wf-tr-spk">음가·단어</button>' +
          '<button type="button" class="eng-btn eng-btn-blue" id="wf-tr-next" style="flex:1;" disabled>빈칸 글자를 따라 써 보세요</button>';

        root.innerHTML = shell(stepBadgeText(), stepPct(), body, foot);

        document.getElementById('wf-close').addEventListener('click', function () { disposed = true; cleanup(); closeModal(); });
        const cardBtn = document.getElementById('wf-card-btn');
        if (cardBtn) {
          cardBtn.addEventListener('click', function () {
            if (seq) seq.playWordOnce(wordObj, {
              onCue: function () { setPlayingState(true); },
              onDone: function () { setPlayingState(false); }
            });
          });
        }
        document.getElementById('wf-tr-spk').addEventListener('click', function () {
          if (!seq) return;
          if (q.mp3s && q.mp3s.length) {
            seq.playPhonemeTwiceAndWord(q.mp3s, wordObj, {
              onCue: function () { setPlayingState(true); },
              onDone: function () { setPlayingState(false); }
            });
          } else {
            seq.playWordTwice(wordObj, {
              onCue: function () { setPlayingState(true); },
              onDone: function () { setPlayingState(false); }
            });
          }
        });

        root.querySelectorAll('[data-wf-tmode]').forEach(function (btn) {
          btn.addEventListener('click', function () {
            const nextM = btn.getAttribute('data-wf-tmode');
            if (nextM === traceMode) return;
            traceMode = nextM;
            traceIdx = 0;
            if (EngApp.state.setTraceMode) EngApp.state.setTraceMode(traceMode);
            renderTrace();
          });
        });

        const nextBtn = document.getElementById('wf-tr-next');
        const badgeEl = document.getElementById('wf-pass-badge');
        const wordSlotEl = document.getElementById('wf-trace-word-slot');

        function advanceTrace() {
          clearTimeout(autoTimer);
          if (effMode === 'letter' && traceIdx + 1 < targetLetters.length) {
            traceIdx += 1;
            renderTrace();
          } else {
            nextStep();
          }
        }

        padCtrl = EngApp.tracePad.mount(document.getElementById('wf-trace-canvas'), {
          text: targetStr,
          mode: effMode,
          round: 1,
          plain: true,
          onPass: function () {
            if (solved || disposed) return;
            solved = true;
            const isLast = effMode === 'word' || traceIdx + 1 >= targetLetters.length;
            if (wordSlotEl) {
              if (isLast) {
                wordSlotEl.innerHTML = buildWordSlotsHtml(q.slots, { revealAll: true, highlightBlank: true });
              } else {
                traceSlots[curSlotIdx].filled = true;
                wordSlotEl.innerHTML = buildWordSlotsHtml(traceSlots, { cursor: -1 });
              }
            }
            if (badgeEl) {
              badgeEl.textContent = isLast ? clean : targetStr;
              badgeEl.classList.remove('is-hidden');
            }
            if (nextBtn) {
              nextBtn.disabled = false;
              nextBtn.textContent = isLast ? '다음 단계' : '다음 글자 쓰기';
            }
            if (isLast && seq) {
              if (q.mp3s && q.mp3s.length) {
                seq.playPhonemeTwiceAndWord(q.mp3s, wordObj, {
                  onCue: function () { setPlayingState(true); },
                  onDone: function () {
                    if (disposed) return;
                    setPlayingState(false);
                    autoTimer = setTimeout(advanceTrace, 600);
                  }
                });
              } else {
                seq.playWordOnce(wordObj, {
                  onCue: function () { setPlayingState(true); },
                  onDone: function () {
                    if (disposed) return;
                    setPlayingState(false);
                    autoTimer = setTimeout(advanceTrace, 600);
                  }
                });
              }
            } else {
              autoTimer = setTimeout(advanceTrace, 620);
            }
          }
        });

        document.getElementById('wf-demo-btn').addEventListener('click', function () { if (padCtrl) padCtrl.replayDemo(); });
        document.getElementById('wf-clear-btn').addEventListener('click', function () { if (padCtrl) padCtrl.clear(); });
        nextBtn.addEventListener('click', advanceTrace);

        // 진입 시 해당 음가 mp3 2회 재생
        if (traceIdx === 0 && seq) {
          if (q.mp3s && q.mp3s.length) seq.playPhonemeTwice(q.mp3s);
          else seq.playWordOnce(wordObj);
        }
      }

      renderTrace();
    }

    /* =======================================================
     * STEP D/E: 전체 단어 완성 (블록 / 쿼티 키보드)
     * ======================================================= */
    function startWordBuildStep(fixedInputMode) {
      if (disposed) return;
      cleanup();
      if (!EngApp.stageWordBuild) { nextStep(); return; }
      EngApp.stageWordBuild.renderFullBuildStep({
        root: root,
        wordObj: wordObj,
        clean: clean,
        inputMode: fixedInputMode, // 'blocks' | 'qwerty'
        stepLabel: stepBadgeText(),
        stepPct: stepPct(),
        shell: shell,
        buildWordSlotsHtml: buildWordSlotsHtml,
        updateAudioPill: function (_lbl, isSpeaking) { setPlayingState(isSpeaking); },
        isDisposed: function () { return disposed; },
        setAutoTimer: function (fn, ms) { clearTimeout(autoTimer); autoTimer = setTimeout(fn, ms); },
        setKeyHandler: function (fn) {
          if (keyHandler) global.removeEventListener('keydown', keyHandler);
          keyHandler = fn;
          global.addEventListener('keydown', keyHandler);
        },
        onClose: function () { disposed = true; cleanup(); closeModal(); },
        onComplete: function (ok) {
          if (!ok) sessionHadWrong = true;
          nextStep();
        }
      });
    }

    runCurrentStep();
  }

  EngApp.stageWordFocus = { runWordFocusSession: runWordFocusSession };
})(window);
