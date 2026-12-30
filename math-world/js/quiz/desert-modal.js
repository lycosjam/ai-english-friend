/* =========================================================
   js/quiz/desert-modal.js · 사막 던전 상식·영단어 퀴즈 모달 & 클리어 모달
   - WorldApp._quizParts.desert 등록 (quiz.js 직전 로드)
   - 호출 시점 WorldApp._quizShared 공용 헬퍼 참조
   ========================================================= */
(function (global) {
  'use strict';
  const WorldApp = (global.WorldApp = global.WorldApp || {});
  const parts = (WorldApp._quizParts = WorldApp._quizParts || {});

  function subjectIcon(subj) {
    if (subj === '오늘의 영단어' || subj === '영어' || subj === '영단어') return '🔤';
    if (subj === '과학') return '🔬';
    if (subj === '사회') return '🏛️';
    if (subj === '한국역사') return '📜';
    if (subj === '일반상식') return '🌍';
    if (subj === '넌센스') return '😄';
    return '🌍';
  }

  function openDesertQuestionModal(opts) {
    const shared = WorldApp._quizShared || {};
    const getModalRoot = shared.getModalRoot;
    const escHtml = shared.escHtml;
    const isMuted = shared.isMuted;
    const stopAllTts = shared.stopAllTts;
    const speakMixedText = shared.speakMixedText;
    const bindTouchableSpeech = shared.bindTouchableSpeech;

    const q = opts.question;
    const rockNo = opts.rockNo;
    const totalRocks = opts.totalRocks;
    const modalTitle = opts.modalTitle || '🏜️ 사막 퀴즈';
    const qCash = Number(q.cashReward) || (q.kind === 'english' ? 10 : 5);
    const onFinished = opts.onFinished || function () {};
    const onCancel = opts.onCancel || function () {};

    let answered = false;
    let wasCorrect = false;
    let hintShown = false;
    let choicesLocked = true;
    let choiceUnlockTimer = null;
    let autoReadTimer = null;
    let postSubmitTimer = null;
    let selectedBtn = null;
    let selectedAns = null;

    const root = getModalRoot();
    const isOX = q.type === 'ox';
    const isEngWord = q.kind === 'english' || q.type === 'english_choice' ||
      q.type === 'en_to_ko' || q.type === 'ko_to_en' || q.type === 'sentence_blank';
    const wordType = isEngWord
      ? (q.wordType || q.englishType || (q.type === 'ko_to_en' || q.type === 'sentence_blank' || q.type === 'en_to_ko' ? q.type : 'en_to_ko'))
      : '';

    // 모달 진입 시 기존 포켓몬/수학월드 TTS 및 잠금 상태 즉시 정리
    stopAllTts();

    const choicesHtml = isOX
      ? (
        '<div class="desert-ox-grid" id="dq-choices">' +
          '<button type="button" class="desert-ox-btn is-o" data-ans="O">' +
            '<span class="ox-mark">⭕</span><span class="ox-txt">O (맞아요)</span>' +
          '</button>' +
          '<button type="button" class="desert-ox-btn is-x" data-ans="X">' +
            '<span class="ox-mark">❌</span><span class="ox-txt">X (틀려요)</span>' +
          '</button>' +
        '</div>'
      )
      : (
        '<div class="desert-choices" id="dq-choices">' +
          (q.options || []).map(function (opt, idx) {
            return (
              '<button type="button" class="desert-choice-btn" data-ans="' + escHtml(opt) + '">' +
                '<span class="dc-num">' + (idx + 1) + '</span>' +
                '<span class="dc-text">' + escHtml(opt) + '</span>' +
              '</button>'
            );
          }).join('') +
        '</div>'
      );

    const engTypeLabel = wordType === 'ko_to_en'
      ? '영단어 고르기'
      : (wordType === 'sentence_blank' ? '예문 빈칸' : '뜻 고르기');
    const tagLabel = isEngWord
      ? (subjectIcon(q.subject || '영어') + ' ' + escHtml(q.subject || '영어') + ' · ' + engTypeLabel)
      : (subjectIcon(q.subject) + ' ' + escHtml(q.subject) + ' · ' + (isOX ? 'O/X 퀴즈' : '4지선다'));

    const defaultSubGuide = wordType === 'ko_to_en'
      ? '뜻에 알맞은 영단어를 골라 보세요!'
      : (wordType === 'sentence_blank'
        ? '빈칸에 들어갈 알맞은 영단어를 골라 보세요!'
        : (isEngWord ? '알맞은 한글 뜻을 4개 중 골라 보세요!' : ''));
    const guideText = q.subGuide != null ? String(q.subGuide) : defaultSubGuide;
    const subPromptText = q.subPrompt != null ? String(q.subPrompt) : '';
    const fullSentenceEn = isEngWord && wordType === 'sentence_blank'
      ? (q.fullSentenceEn || String(q.question || '').replace(/_{2,}/g, String(q.answer || '')))
      : '';

    let qCardInner = '';
    if (isEngWord && wordType === 'sentence_blank') {
      const highlighted = escHtml(q.question || '').replace(
        /_{2,}/g,
        '<span style="display:inline-block;padding:0 8px;margin:0 2px;border-bottom:3px solid #2563EB;color:#2563EB;font-weight:900;background:#EFF6FF;border-radius:6px;">_____</span>'
      );
      qCardInner =
        '<button type="button" id="dq-prompt-btn" style="display:block;width:100%;background:none;border:none;padding:0;margin:0;cursor:pointer;touch-action:manipulation;text-align:inherit;font:inherit;color:inherit;" aria-label="문제 다시 듣기">' +
          '<div class="desert-q-text" style="font-size:21px;line-height:1.5;letter-spacing:0.2px;">' + highlighted + '</div>' +
          (subPromptText ? '<div style="font-size:13.5px;font-weight:700;color:#475569;margin-top:8px;line-height:1.45;">' + escHtml(subPromptText) + '</div>' : '') +
          (guideText ? '<div style="font-size:12.5px;font-weight:800;color:#0284c7;margin-top:6px;">' + escHtml(guideText) + '</div>' : '') +
        '</button>';
    } else if (isEngWord && wordType === 'ko_to_en') {
      qCardInner =
        '<button type="button" id="dq-prompt-btn" style="display:block;width:100%;background:none;border:none;padding:0;margin:0;cursor:pointer;touch-action:manipulation;text-align:inherit;font:inherit;color:inherit;" aria-label="뜻 다시 듣기">' +
          '<div class="desert-q-text" style="font-size:26px;letter-spacing:0.2px;">' + escHtml(q.question) + '</div>' +
          (subPromptText ? '<div style="font-size:13px;font-weight:700;color:#475569;margin-top:6px;">' + escHtml(subPromptText) + '</div>' : '') +
          (guideText ? '<div style="font-size:12.5px;font-weight:800;color:#0284c7;margin-top:4px;">' + escHtml(guideText) + '</div>' : '') +
        '</button>';
    } else if (isEngWord) {
      qCardInner =
        '<button type="button" id="dq-prompt-btn" style="display:block;width:100%;background:none;border:none;padding:0;margin:0;cursor:pointer;touch-action:manipulation;text-align:inherit;font:inherit;color:inherit;" aria-label="단어 발음 다시 듣기">' +
          '<div class="desert-q-text" style="font-size:28px;letter-spacing:0.5px;">' + escHtml(q.question) + '</div>' +
          (subPromptText ? '<div style="font-size:13px;font-weight:700;color:#475569;margin-top:6px;">' + escHtml(subPromptText) + '</div>' : '') +
          (guideText ? '<div style="font-size:12.5px;font-weight:800;color:#0284c7;margin-top:4px;">' + escHtml(guideText) + '</div>' : '') +
        '</button>';
    } else {
      qCardInner =
        '<button type="button" id="dq-prompt-btn" style="display:block;width:100%;background:none;border:none;padding:0;margin:0;cursor:pointer;touch-action:manipulation;text-align:inherit;font:inherit;color:inherit;" aria-label="문제 다시 듣기">' +
          '<div class="desert-q-text">' + escHtml(q.question) + '</div>' +
          (subPromptText ? '<div style="font-size:13px;font-weight:700;color:#475569;margin-top:6px;">' + escHtml(subPromptText) + '</div>' : '') +
          (guideText ? '<div style="font-size:12.5px;font-weight:800;color:#0284c7;margin-top:4px;">' + escHtml(guideText) + '</div>' : '') +
        '</button>';
    }

    root.innerHTML =
      '<div class="w-backdrop" id="desert-quiz-backdrop">' +
        '<div class="w-modal desert-modal" role="dialog" aria-modal="true" aria-label="' + escHtml(modalTitle) + '">' +
          '<div class="w-modal-head desert-head">' +
            '<h2 class="w-modal-title">' + escHtml(modalTitle) + ' (' + rockNo + ' / ' + totalRocks + ')</h2>' +
            '<button type="button" class="w-close-btn" id="dq-close" aria-label="닫기">✕</button>' +
          '</div>' +
          '<div class="w-modal-body">' +
            '<div class="quiz-top-meta">' +
              '<span class="desert-subject-tag">' + tagLabel + '</span>' +
            '</div>' +
            '<div class="quiz-card desert-q-card" id="dq-card" style="cursor:pointer;touch-action:manipulation;">' + qCardInner + '</div>' +
            '<div class="desert-hint-area">' +
              '<button type="button" class="desert-hint-btn" id="dq-hint-btn">💡 힌트 보기</button>' +
              '<div class="desert-hint-box is-hidden" id="dq-hint-box" role="button" tabindex="0" aria-label="힌트 다시 듣기" style="cursor:pointer;touch-action:manipulation;">' +
                '<div class="dh-head"><span>💡 힌트</span></div>' +
                '<div class="dh-body">' + escHtml(q.hint || '천천히 생각해서 골라 보자!') + '</div>' +
              '</div>' +
            '</div>' +
            choicesHtml +
            '<button type="button" class="w-primary-btn is-blue" id="dq-submit-btn" style="width:100%;margin-top:4px;" disabled>✅ 확인 (정답 제출)</button>' +
            '<div class="quiz-feedback" id="dq-feedback"></div>' +
            '<div class="desert-explain-box is-hidden" id="dq-explain-box" role="button" tabindex="0" aria-label="해설 다시 듣기" style="cursor:pointer;touch-action:manipulation;">' +
              '<div class="de-head">' +
                '<span>📖 해설</span>' +
              '</div>' +
              '<div class="de-body" id="dq-exp-body"></div>' +
            '</div>' +
            '<button type="button" class="w-primary-btn is-green is-hidden" id="dq-next-btn" style="width:100%;margin-top:8px;">➡️ 다음으로</button>' +
          '</div>' +
        '</div>' +
      '</div>';

    const choicesWrap = document.getElementById('dq-choices');
    if (choicesWrap) {
      choicesWrap.classList.add('is-tap-locked');
      choicesWrap.querySelectorAll('[data-ans]').forEach(function (b) {
        b.disabled = true;
      });
      choiceUnlockTimer = setTimeout(function () {
        choiceUnlockTimer = null;
        choicesLocked = false;
        choicesWrap.classList.remove('is-tap-locked');
        if (!answered) {
          choicesWrap.querySelectorAll('[data-ans]').forEach(function (b) {
            b.disabled = false;
          });
        }
      }, 850);
    }

    function getPromptSpeechText() {
      if (isEngWord) {
        if (wordType === 'sentence_blank') {
          if (answered && fullSentenceEn) return fullSentenceEn;
          if (q.speechText) return q.speechText;
          if (subPromptText) return String(q.question || '') + '. ' + subPromptText;
          return String(q.question || '');
        }
        if (wordType === 'ko_to_en') {
          return q.speechText || q.question || '';
        }
        return q.speechText || q.cleanWord || q.question || '';
      }
      return q.speechText || String(q.question || '');
    }

    function speakPrompt() {
      if (autoReadTimer) { clearTimeout(autoReadTimer); autoReadTimer = null; }
      if (postSubmitTimer) { clearTimeout(postSubmitTimer); postSubmitTimer = null; }
      const txt = getPromptSpeechText();
      if (txt) speakMixedText(txt);
    }

    function cleanup() {
      if (autoReadTimer) {
        clearTimeout(autoReadTimer);
        autoReadTimer = null;
      }
      if (postSubmitTimer) {
        clearTimeout(postSubmitTimer);
        postSubmitTimer = null;
      }
      if (choiceUnlockTimer) {
        clearTimeout(choiceUnlockTimer);
        choiceUnlockTimer = null;
      }
      stopAllTts();
    }

    const st = WorldApp.state.get().settings;
    if ((isEngWord || (st && st.autoRead)) && !isMuted()) {
      autoReadTimer = setTimeout(function () {
        autoReadTimer = null;
        speakPrompt();
      }, 120);
    }

    const cardEl = document.getElementById('dq-card');
    if (cardEl) {
      cardEl.addEventListener('click', function () {
        speakPrompt();
      });
    }

    const hintBtn = document.getElementById('dq-hint-btn');
    const hintBox = document.getElementById('dq-hint-box');
    function readHint() {
      if (autoReadTimer) { clearTimeout(autoReadTimer); autoReadTimer = null; }
      if (postSubmitTimer) { clearTimeout(postSubmitTimer); postSubmitTimer = null; }
      if (isMuted()) { stopAllTts(); return; }
      const rawHint = String(q.hint || '천천히 생각해서 골라 보자!');
      const hTxt = rawHint.replace(/^\s*(?:💡\s*)?(?:힌트(?:예요)?\s*[.:：\-]?\s*)/, '').trim() || rawHint.trim();
      speakMixedText(hTxt);
    }
    hintBtn.addEventListener('click', function () {
      if (!hintShown) {
        hintShown = true;
        hintBtn.classList.add('is-hidden');
        hintBox.classList.remove('is-hidden');
        if (global.MathBank && global.MathBank.sound) global.MathBank.sound.playHint();
      }
      readHint();
    });
    hintBox.addEventListener('click', readHint);
    hintBox.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        readHint();
      }
    });

    document.getElementById('dq-close').addEventListener('click', function () {
      cleanup();
      root.innerHTML = '';
      if (answered) {
        onFinished({ correct: wasCorrect });
      } else {
        onCancel();
      }
    });

    const submitBtn = document.getElementById('dq-submit-btn');
    const fbEl = document.getElementById('dq-feedback');
    const expBox = document.getElementById('dq-explain-box');
    const expBody = document.getElementById('dq-exp-body');
    const nextBtn = document.getElementById('dq-next-btn');

    let expSpeechText = '';

    bindTouchableSpeech(expBox, function () {
      if (autoReadTimer) { clearTimeout(autoReadTimer); autoReadTimer = null; }
      if (postSubmitTimer) { clearTimeout(postSubmitTimer); postSubmitTimer = null; }
      return expSpeechText;
    });

    nextBtn.addEventListener('click', function () {
      cleanup();
      root.innerHTML = '';
      onFinished({ correct: wasCorrect });
    });

    choicesWrap.addEventListener('click', function (e) {
      if (answered || choicesLocked) return;
      const btn = e.target.closest('[data-ans]');
      if (!btn) return;

      selectedBtn = btn;
      selectedAns = btn.getAttribute('data-ans');
      choicesWrap.querySelectorAll('[data-ans]').forEach(function (b) {
        b.classList.toggle('is-selected', b === btn);
      });
      submitBtn.disabled = false;
      if (global.MathBank && global.MathBank.sound && global.MathBank.sound.playPop) {
        global.MathBank.sound.playPop();
      }

      if (autoReadTimer) { clearTimeout(autoReadTimer); autoReadTimer = null; }
      if (postSubmitTimer) { clearTimeout(postSubmitTimer); postSubmitTimer = null; }
      stopAllTts();
      if (!isMuted() && selectedAns) {
        const choiceSpeech = (!isEngWord && isOX)
          ? (selectedAns === 'O' ? 'O, 맞아요' : 'X, 틀려요')
          : selectedAns;
        speakMixedText(choiceSpeech);
      }
    });

    submitBtn.addEventListener('click', function () {
      if (answered || choicesLocked || !selectedBtn) return;

      answered = true;
      if (autoReadTimer) { clearTimeout(autoReadTimer); autoReadTimer = null; }
      if (postSubmitTimer) { clearTimeout(postSubmitTimer); postSubmitTimer = null; }
      if (choiceUnlockTimer) { clearTimeout(choiceUnlockTimer); choiceUnlockTimer = null; }
      stopAllTts();

      wasCorrect = selectedAns === q.answer;
      submitBtn.classList.add('is-hidden');

      choicesWrap.querySelectorAll('[data-ans]').forEach(function (b) {
        b.disabled = true;
        b.classList.remove('is-selected');
        const val = b.getAttribute('data-ans');
        if (val === q.answer) b.classList.add('is-correct');
        else if (b === selectedBtn && !wasCorrect) b.classList.add('is-wrong');
      });

      const ansLabel = q.answer === 'O' ? 'O, 맞아요' : q.answer === 'X' ? 'X, 틀려요' : q.answer;
      const expTxt = q.explanation || '';

      if (wasCorrect) {
        if (global.MathBank && global.MathBank.sound) global.MathBank.sound.playCorrect();
        fbEl.className = 'quiz-feedback is-ok';
        fbEl.textContent = '🎉 정답이야! +' + qCash + ' 캐쉬!';
        expSpeechText = '정답이에요! ' + expTxt;
      } else {
        if (global.MythRPG && global.MythRPG.audio) global.MythRPG.audio.playGentleWrong();
        fbEl.className = 'quiz-feedback is-bad';
        fbEl.textContent = '아쉬워요! 정답은 「' + q.answer + '」 이에요.';
        cardEl.classList.remove('shake');
        void cardEl.offsetWidth;
        cardEl.classList.add('shake');
        expSpeechText = '아쉬워요. 정답은 ' + ansLabel + ' 입니다. ' + expTxt;
      }

      expBody.textContent = expTxt || ('정답은 ' + q.answer + '입니다.');
      expBox.classList.remove('is-hidden');
      nextBtn.classList.remove('is-hidden');

      if (!isMuted()) {
        postSubmitTimer = setTimeout(function () {
          postSubmitTimer = null;
          if (!document.getElementById('dq-explain-box')) return;
          if (isEngWord && wordType === 'sentence_blank' && fullSentenceEn) {
            speakMixedText(fullSentenceEn);
          } else {
            speakMixedText(expSpeechText);
          }
        }, 260);
      }
    });
  }

  function openDesertClearModal(summary, onRetry, onReturnHub) {
    const shared = WorldApp._quizShared || {};
    const getModalRoot = shared.getModalRoot;
    const root = getModalRoot();

    root.innerHTML =
      '<div class="w-backdrop">' +
        '<div class="w-modal" role="dialog" aria-modal="true" aria-label="사막 던전 완료">' +
          '<div class="w-modal-head desert-head">' +
            '<h2 class="w-modal-title">🏜️ 사막 던전 ' + (summary.totalQuestions || 10) + '문제 완료!</h2>' +
          '</div>' +
          '<div class="w-modal-body">' +
            '<div class="result-box">' +
              '<div class="result-big-ico">🐪</div>' +
              '<h3 class="result-headline">' + summary.correctCount + ' / ' + summary.totalQuestions + ' 문제 정답!</h3>' +
              '<div class="result-stat-grid">' +
                '<div class="result-stat-card"><div class="result-stat-label">정답 수</div><div class="result-stat-val">⭕ ' + summary.correctCount + '개</div></div>' +
                '<div class="result-stat-card"><div class="result-stat-label">획득 캐쉬</div><div class="result-stat-val">💰 +' + summary.earnedCash + '</div></div>' +
              '</div>' +
              '<button type="button" class="w-primary-btn" id="dres-retry" style="width:100%;">🏜️ 다시 도전!</button>' +
              '<button type="button" class="w-primary-btn is-blue" id="dres-go-hub" style="width:100%;">🏝️ 메인 섬으로 돌아가기</button>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>';

    document.getElementById('dres-retry').addEventListener('click', function () {
      root.innerHTML = '';
      onRetry();
    });
    document.getElementById('dres-go-hub').addEventListener('click', function () {
      root.innerHTML = '';
      onReturnHub();
    });
  }

  parts.desert = {
    openDesertQuestionModal: openDesertQuestionModal,
    openDesertClearModal: openDesertClearModal
  };
})(window);
