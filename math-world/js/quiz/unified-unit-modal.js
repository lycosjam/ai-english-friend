/* =========================================================
   math-world/js/quiz/unified-unit-modal.js · 단원 퀴즈 통합 반응형 모달
   - WorldApp._quizUnified.openUnifiedUnitQuizModal 등록 (unified-modals.js 직후 로드)
   - 키보드 단축키 및 TTS/타이머 cleanup 누수 방지
   ========================================================= */
(function (global) {
  'use strict';
  const WorldApp = (global.WorldApp = global.WorldApp || {});
  const ns = (WorldApp._quizUnified = WorldApp._quizUnified || {});

  function openUnifiedUnitQuizModal(opts) {
    const core = ns.core || {};
    const inputsHtml = ns.inputsHtml || {};
    const inputsBind = ns.inputsBind || {};

    const getModalRoot = core.getModalRoot;
    const escHtml = core.escHtml;
    const stripHtml = core.stripHtml;
    const normalizeAns = core.normalizeAns;
    const checkAnswer = core.checkAnswer;
    const renderUnifiedVisual = core.renderUnifiedVisual;
    const fitModalVisuals = core.fitModalVisuals;
    const stopAllTts = core.stopAllTts;
    const speakMixedText = core.speakMixedText;
    const speakChoiceIfAllowed = core.speakChoiceIfAllowed;
    const bindTouchableSpeech = core.bindTouchableSpeech;

    const detectInputMode = inputsHtml.detectInputMode;
    const isExtendedMode = inputsHtml.isExtendedMode;
    const formatAnswerDisplay = inputsHtml.formatAnswerDisplay;
    const buildInputAreaHTML = inputsHtml.buildInputAreaHTML;

    const bindExtendedInputMode = inputsBind.bindExtendedInputMode;

    opts = opts || {};
    const root = getModalRoot();
    const MB = global.MathBank;
    const onRewardCash = typeof opts.onRewardCash === 'function' ? opts.onRewardCash : function () {};
    const onClosed = typeof opts.onClosed === 'function' ? opts.onClosed : function () {};

    if (!root || !MB || !MB.interop || typeof MB.interop.requestUnitQuestions !== 'function') {
      if (root) root.innerHTML = '';
      onClosed();
      return;
    }

    const childId = opts.childId || (WorldApp.state && WorldApp.state.getActiveProfileId ? String(WorldApp.state.getActiveProfileId() || 'p1') : 'p1');
    const grade = Number(opts.grade || (WorldApp.state && WorldApp.state.getBankGrade ? WorldApp.state.getBankGrade() : (WorldApp.state && WorldApp.state.getGrade ? WorldApp.state.getGrade() : 1)));
    const count = Math.max(3, Math.min(10, Number(opts.count || 5)));

    root.innerHTML =
      '<div class="w-backdrop">' +
        '<div class="w-modal" role="dialog" aria-modal="true" aria-label="단원 퀴즈 불러오는 중">' +
          '<div class="w-modal-head"><h2 class="w-modal-title">📘 ' + grade + '학년 단원 퀴즈</h2></div>' +
          '<div class="w-modal-body" style="text-align:center;padding:28px 16px;font-weight:800;color:#1D4ED8;">' +
            '문제은행에서 ' + grade + '학년 단원 문제를 불러오는 중이에요...' +
          '</div>' +
        '</div>' +
      '</div>';

    MB.interop.requestUnitQuestions({
      childId: childId,
      grade: grade,
      levels: Array.isArray(opts.levels) && opts.levels.length ? opts.levels : [1, 2, 3],
      inputTypes: ['choice', 'keypad', 'compare', 'number', 'decimal', 'multi-slot', 'fraction', 'chip-pad', 'equation'],
      count: count,
      prioritizeWrongRate: 0.3,
      applyParentOverrides: true
    }).then(function (pack) {
      const qs = (pack && Array.isArray(pack.questions)) ? pack.questions : [];
      if (!qs.length) {
        root.innerHTML =
          '<div class="w-backdrop">' +
            '<div class="w-modal" role="dialog" aria-modal="true" aria-label="단원 퀴즈 안내">' +
              '<div class="w-modal-head">' +
                '<h2 class="w-modal-title">📘 ' + grade + '학년 단원 퀴즈</h2>' +
                '<button type="button" class="w-close-btn" id="uq-empty-close" aria-label="닫기">✕</button>' +
              '</div>' +
              '<div class="w-modal-body" style="text-align:center;padding:22px 14px;line-height:1.6;">' +
                '<div style="font-size:30px;margin-bottom:8px;">🗂️</div>' +
                '<b>출제할 단원 문제가 아직 없어요.</b><br/>' +
                '문제은행 앱의 <b>[DB·연동]</b> 탭에서 ' + grade + '학년 단원 연동을 켜 주세요.' +
                '<button type="button" class="w-primary-btn is-blue" id="uq-empty-ok" style="width:100%;margin-top:14px;">돌아가기</button>' +
              '</div>' +
            '</div>' +
          '</div>';
        const closeEmpty = function () { root.innerHTML = ''; onClosed(); };
        document.getElementById('uq-empty-close').addEventListener('click', closeEmpty);
        document.getElementById('uq-empty-ok').addEventListener('click', closeEmpty);
        return;
      }

      const records = [];
      let qIdx = 0;
      let totalCash = 0;
      let firstTryCorrectCount = 0;
      let activeCleanup = function () { stopAllTts(); };

      function finishSession(completedAll) {
        if (typeof activeCleanup === 'function') activeCleanup();
        if (records.length > 0 && MB.interop && MB.interop.reportExternalResult) {
          Promise.resolve(MB.interop.reportExternalResult({
            childId: childId,
            source: 'math_world_unit',
            sessionId: 'MW-UNIT-' + (pack.seed || Date.now()),
            title: '수학월드 ' + grade + '학년 단원 퀴즈',
            playedAt: new Date().toISOString(),
            grade: grade,
            items: records
          })).catch(function () {});
        }
        if (!completedAll) {
          root.innerHTML = '';
          onClosed();
          return;
        }
        if (MB.sound) {
          MB.sound.playVictory();
          if (MB.sound.burstConfetti) MB.sound.burstConfetti(28);
        }
        root.innerHTML =
          '<div class="w-backdrop">' +
            '<div class="w-modal" role="dialog" aria-modal="true" aria-label="단원 퀴즈 완료">' +
              '<div class="w-modal-head"><h2 class="w-modal-title">📘 ' + grade + '학년 단원 퀴즈 완료!</h2></div>' +
              '<div class="w-modal-body">' +
                '<div class="result-box">' +
                  '<div class="result-big-ico">🎓</div>' +
                  '<h3 class="result-headline">' + firstTryCorrectCount + ' / ' + qs.length + ' 문제 첫 시도 정답!</h3>' +
                  '<div class="result-stat-grid">' +
                    '<div class="result-stat-card"><div class="result-stat-label">정답 수</div><div class="result-stat-val">⭕ ' + firstTryCorrectCount + '개</div></div>' +
                    '<div class="result-stat-card"><div class="result-stat-label">획득 캐쉬</div><div class="result-stat-val">💰 +' + totalCash + '</div></div>' +
                  '</div>' +
                  '<button type="button" class="w-primary-btn is-green" id="uq-retry" style="width:100%;">📘 새 단원 문제 한 번 더!</button>' +
                  '<button type="button" class="w-primary-btn is-blue" id="uq-exit" style="width:100%;margin-top:6px;">🏝️ 메인 섬으로 돌아가기</button>' +
                '</div>' +
              '</div>' +
            '</div>' +
          '</div>';
        document.getElementById('uq-retry').addEventListener('click', function () {
          openUnifiedUnitQuizModal(opts);
        });
        document.getElementById('uq-exit').addEventListener('click', function () {
          root.innerHTML = '';
          onClosed();
        });
      }

      function renderCurrent() {
        const q = Object.assign({ kind: 'unit' }, qs[qIdx]);
        const modeInfo = detectInputMode(q);
        const hasChoices = modeInfo.mode === 'choice' || modeInfo.mode === 'compare';
        const hints = Array.isArray(q.hints) ? q.hints.filter(Boolean).slice(0, 2) : [];
        let answered = false;
        let selectedVal = null;
        let typed = '';
        let hintIdx = 0;
        let currentHintText = '';
        let expSpeechText = '';
        let choicesLocked = hasChoices;
        let choiceUnlockTimer = null;
        let autoReadTimer = null;

        let unitKeyHandler = null;
        function cleanupCurrent() {
          if (autoReadTimer) {
            clearTimeout(autoReadTimer);
            autoReadTimer = null;
          }
          if (choiceUnlockTimer) {
            clearTimeout(choiceUnlockTimer);
            choiceUnlockTimer = null;
          }
          if (unitKeyHandler) {
            global.removeEventListener('keydown', unitKeyHandler);
            unitKeyHandler = null;
          }
          stopAllTts();
        }

        if (typeof activeCleanup === 'function') activeCleanup();
        activeCleanup = cleanupCurrent;

        const visualHTML = renderUnifiedVisual(q, '', false);
        const inputAreaHtml = buildInputAreaHTML(modeInfo, q, false);

        root.innerHTML =
          '<div class="w-backdrop">' +
            '<div class="w-modal quiz-modal mwq-modal" role="dialog" aria-modal="true" aria-label="단원 퀴즈">' +
              '<div class="w-modal-head quiz-head">' +
                '<h2 class="w-modal-title">📘 단원 퀴즈 (' + (qIdx + 1) + ' / ' + qs.length + ')</h2>' +
                '<button type="button" class="w-close-btn" id="q-close" aria-label="닫기">✕</button>' +
              '</div>' +
              '<div class="mwq-body">' +
                '<section class="mwq-question-pane">' +
                  '<div class="mwq-meta-row">' +
                    '<div class="mwq-meta-left">' +
                      '<span class="quiz-stage-tag">Lv.' + (q.effectiveLevel || q.level || 1) + ' · ' + escHtml(q.unitId || '') + '</span>' +
                    '</div>' +
                    '<div class="mwq-meta-tools">' +
                      (hints.length ? '<button type="button" class="mwq-tool-btn" id="uq-hint-btn">💡 힌트 0/' + hints.length + '</button>' : '') +
                    '</div>' +
                  '</div>' +
                  '<div class="mw-q-card" id="uq-card" role="button" tabindex="0" aria-label="문제 다시 듣기" style="cursor:pointer;touch-action:manipulation;">' +
                    '<div class="mw-q-prompt">' + (q.prompt || '') + '</div>' +
                    (visualHTML ? '<div class="mw-q-visual">' + visualHTML + '</div>' : '') +
                  '</div>' +
                  (hints.length ? '<div class="mwq-hint-box is-hidden" id="uq-hint-box" role="button" tabindex="0" aria-label="힌트 다시 듣기" style="cursor:pointer;touch-action:manipulation;"></div>' : '') +
                '</section>' +
                '<section class="mwq-answer-pane">' +
                  '<div id="uq-input-wrap">' + inputAreaHtml + '</div>' +
                  '<div class="quiz-feedback" id="uq-fb"></div>' +
                  '<div class="mwq-exp-box is-hidden" id="uq-exp" role="button" tabindex="0" aria-label="해설 다시 듣기" style="cursor:pointer;touch-action:manipulation;"></div>' +
                  '<button type="button" class="w-primary-btn is-green is-hidden" id="uq-next" style="width:100%;">' + (qIdx + 1 < qs.length ? '➡️ 다음 문제' : '🎓 결과 보기') + '</button>' +
                '</section>' +
              '</div>' +
            '</div>' +
          '</div>';

        fitModalVisuals(root);

        function getPromptSpeechText() {
          if (global.MathBank && global.MathBank.speech && typeof global.MathBank.speech.getPromptSpeechText === 'function') {
            return global.MathBank.speech.getPromptSpeechText(q);
          }
          return stripHtml(q.prompt) || q.speechText || '';
        }

        const st = (WorldApp.state && WorldApp.state.get) ? WorldApp.state.get().settings : {};
        if (st && st.autoRead && !st.muted) {
          autoReadTimer = setTimeout(function () {
            autoReadTimer = null;
            const txt = getPromptSpeechText();
            if (txt) speakMixedText(txt, 'prompt');
          }, 120);
        }

        document.getElementById('q-close').addEventListener('click', function () {
          cleanupCurrent();
          finishSession(false);
        });

        bindTouchableSpeech(document.getElementById('uq-card'), function () {
          if (autoReadTimer) { clearTimeout(autoReadTimer); autoReadTimer = null; }
          return getPromptSpeechText();
        }, { ignoreWhileSpeaking: true, role: 'prompt' });

        const hintBtn = document.getElementById('uq-hint-btn');
        const hintBox = document.getElementById('uq-hint-box');
        if (hintBtn && hintBox && hints.length) {
          hintBtn.addEventListener('click', function () {
            if (answered) return;
            const cur = hints[Math.min(hintIdx, hints.length - 1)];
            if (hintIdx < hints.length) hintIdx++;
            currentHintText = cur;
            hintBtn.textContent = '💡 힌트 ' + hintIdx + '/' + hints.length;
            hintBtn.classList.add('is-hint-active');
            hintBox.textContent = '💡 ' + cur;
            hintBox.classList.remove('is-hidden');
            if (MB.sound && MB.sound.playHint) MB.sound.playHint();
            if (autoReadTimer) { clearTimeout(autoReadTimer); autoReadTimer = null; }
            const cleanHint = String(cur || '').replace(/^\s*(?:💡\s*)?(?:힌트(?:예요)?\s*[.:：\-]?\s*)/, '').trim() || String(cur || '').trim();
            currentHintText = cleanHint;
            speakMixedText(cleanHint, 'hint');
          });
          bindTouchableSpeech(hintBox, function () {
            if (autoReadTimer) { clearTimeout(autoReadTimer); autoReadTimer = null; }
            return currentHintText;
          }, { ignoreWhileSpeaking: true, role: 'hint' });
        }

        const fbEl = document.getElementById('uq-fb');
        const expEl = document.getElementById('uq-exp');
        const nextBtn = document.getElementById('uq-next');

        bindTouchableSpeech(expEl, function () {
          if (autoReadTimer) { clearTimeout(autoReadTimer); autoReadTimer = null; }
          return expSpeechText;
        }, { ignoreWhileSpeaking: true, role: 'explanation' });

        function submitVal(val) {
          const isEmptyVal = Array.isArray(val)
            ? val.every(function (v) { return !normalizeAns(v); })
            : !normalizeAns(val);
          if (answered || isEmptyVal) return;
          answered = true;
          if (autoReadTimer) { clearTimeout(autoReadTimer); autoReadTimer = null; }
          if (choiceUnlockTimer) { clearTimeout(choiceUnlockTimer); choiceUnlockTimer = null; }
          stopAllTts();

          const ok = checkAnswer(val, q);
          const usedHints = hintIdx > 0;
          const outcome = ok ? (usedHints ? 'unsure' : 'correct') : 'wrong';
          const ansDispText = formatAnswerDisplay(q);

          if (hasChoices) {
            root.querySelectorAll('[data-mwq-ans]').forEach(function (b) {
              b.disabled = true;
              const v = b.getAttribute('data-mwq-ans');
              if (checkAnswer(v, q)) b.classList.add('is-correct');
              else if (v === selectedVal && !ok) b.classList.add('is-wrong');
            });
            const sb = document.getElementById('mwq-submit');
            if (sb) sb.classList.add('is-hidden');
          } else {
            const iw = document.getElementById('uq-input-wrap');
            if (iw) iw.style.display = 'none';
          }

          if (ok) {
            if (!usedHints) firstTryCorrectCount++;
            const gain = Number(onRewardCash(5) || 5);
            totalCash += gain;
            if (MB.sound) MB.sound.playCorrect();
            fbEl.className = 'quiz-feedback is-ok';
            fbEl.textContent = usedHints ? ('👏 힌트로 해결했어요! +' + gain + ' 캐쉬') : ('🎉 정답이에요! +' + gain + ' 캐쉬!');
          } else {
            if (global.MythRPG && global.MythRPG.audio) global.MythRPG.audio.playGentleWrong();
            else if (MB.sound) MB.sound.playWrong();
            fbEl.className = 'quiz-feedback is-bad';
            fbEl.textContent = '아쉬워요! 정답은 「' + ansDispText + '」 이에요.';
          }

          records.push({
            kind: 'unit',
            grade: grade,
            drillTopicId: null,
            drillStyle: null,
            unitId: q.unitId || null,
            lessonId: q.lessonId || null,
            templateId: q.templateId || null,
            level: Number(q.effectiveLevel || q.level || 1),
            misconception: !!q.misconception,
            fp: q.fp || ('mw_u_' + qIdx),
            result: outcome,
            firstTry: ok && !usedHints,
            prompt: q.prompt || '',
            answer: ansDispText,
            visual: q.visual || null
          });

          const rawExp = q.explanation || ('정답은 ' + escHtml(ansDispText) + '입니다.');
          expEl.innerHTML = '<b>해설:</b> ' + rawExp;
          expSpeechText = stripHtml(expEl.textContent);
          expEl.classList.remove('is-hidden');
          nextBtn.classList.remove('is-hidden');
        }

        if (hasChoices) {
          const wrap = document.getElementById('mwq-choices');
          const sb = document.getElementById('mwq-submit');
          if (wrap) {
            wrap.classList.add('is-tap-locked');
            wrap.querySelectorAll('[data-mwq-ans]').forEach(function (b) {
              b.disabled = true;
            });
            choiceUnlockTimer = setTimeout(function () {
              choiceUnlockTimer = null;
              choicesLocked = false;
              wrap.classList.remove('is-tap-locked');
              if (!answered) {
                wrap.querySelectorAll('[data-mwq-ans]').forEach(function (b) {
                  b.disabled = false;
                });
              }
            }, 850);
          }
          wrap.addEventListener('click', function (e) {
            if (answered || choicesLocked) return;
            const b = e.target.closest('[data-mwq-ans]');
            if (!b) return;
            selectedVal = b.getAttribute('data-mwq-ans');
            wrap.querySelectorAll('[data-mwq-ans]').forEach(function (it) {
              it.classList.toggle('is-selected', it === b);
            });
            sb.disabled = false;
            if (MB.sound) MB.sound.playTap();
            speakChoiceIfAllowed(selectedVal, modeInfo.mode, autoReadTimer);
          });
          sb.addEventListener('click', function () {
            if (answered || choicesLocked || !selectedVal) return;
            submitVal(selectedVal);
          });
        } else if (isExtendedMode(modeInfo.mode)) {
          const extCtrl = bindExtendedInputMode(modeInfo.mode, q, {
            isLocked: function () { return answered; },
            onSubmit: function (val) { submitVal(val); }
          });
          if (extCtrl && typeof extCtrl.onKeyDown === 'function') {
            unitKeyHandler = function (e) {
              if (answered) return;
              extCtrl.onKeyDown(e);
            };
            global.addEventListener('keydown', unitKeyHandler);
          }
        } else if (modeInfo.mode === 'keypad') {
          const disp = document.getElementById('mwq-num-disp');
          const valEl = document.getElementById('mwq-num-val');
          const kp = document.getElementById('mwq-keypad');
          kp.addEventListener('click', function (e) {
            const btn = e.target.closest('[data-key]');
            if (!btn || answered) return;
            const k = btn.getAttribute('data-key');
            if (MB.sound) MB.sound.playTap();
            if (k === 'del') {
              typed = typed.slice(0, -1);
            } else if (k === 'ok') {
              submitVal(typed);
              return;
            } else if (/^\d$/.test(k) && typed.length < 6) {
              typed += k;
            }
            if (disp && valEl) {
              disp.classList.toggle('is-empty', !typed);
              valEl.textContent = typed || '정답 입력';
            }
          });
        } else {
          const ti = document.getElementById('mwq-text-input');
          const sb = document.getElementById('mwq-submit');
          sb.addEventListener('click', function () { submitVal(ti ? ti.value : ''); });
        }

        nextBtn.addEventListener('click', function () {
          cleanupCurrent();
          qIdx++;
          if (qIdx >= qs.length) finishSession(true);
          else renderCurrent();
        });
      }

      renderCurrent();
    }).catch(function () {
      root.innerHTML = '';
      onClosed();
    });
  }

  ns.openUnifiedUnitQuizModal = openUnifiedUnitQuizModal;
})(window);
