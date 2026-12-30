/* =========================================================
   js/quiz/mountain-modal.js · 산 던전 레거시 폴백 연산 모달 & 클리어 요약 모달
   - WorldApp._quizParts.mountain 등록 (quiz.js 직전 로드)
   - 호출 시점 WorldApp._quizShared 공용 헬퍼 참조
   ========================================================= */
(function (global) {
  'use strict';
  const WorldApp = (global.WorldApp = global.WorldApp || {});
  const parts = (WorldApp._quizParts = WorldApp._quizParts || {});

  function openQuestionModal(opts) {
    const shared = WorldApp._quizShared || {};
    const getModalRoot = shared.getModalRoot;
    const escHtml = shared.escHtml;
    const stopAllTts = shared.stopAllTts;
    const speakMixedText = shared.speakMixedText;
    const bindTouchableSpeech = shared.bindTouchableSpeech;
    const renderVisualHTML = shared.renderVisualHTML;

    const q = opts.question;
    const stage = opts.stage || { grade: 1, index: 0, shortLabel: '산 던전' };
    const rockNo = opts.rockNo;
    const totalRocks = opts.totalRocks;
    const qCash = Number(q.cashReward) || (q.kind === 'unit' ? 10 : 5);
    const onSolved = opts.onSolved || function () {};
    const onWrong = opts.onWrong || function () {};
    const onCancel = opts.onCancel || function () {};
    const onOpenStageSelect = typeof opts.onOpenStageSelect === 'function' ? opts.onOpenStageSelect : null;

    const topTagLabel = q.kind === 'unit'
      ? ('📘 ' + (q.grade ? (q.grade + '학년 ') : '') + '단원풀이')
      : (q.gradeLabel ? escHtml(q.gradeLabel) : escHtml(stage.shortLabel));
    const stageTagHtml = (onOpenStageSelect && q.kind !== 'unit')
      ? '<button type="button" class="quiz-stage-tag is-clickable" id="q-stage-tag-btn" title="단계 선택">' + topTagLabel + '</button>'
      : '<span class="quiz-stage-tag">' + topTagLabel + '</span>';

    const isChoiceUnit = q.kind === 'unit' && q.inputType === 'choice' && Array.isArray(q.options) && q.options.length >= 2;
    let typed = '';
    let selectedChoice = null;
    let firstTry = !opts.alreadyWrong;
    let locked = false;
    let choiceLocked = isChoiceUnit;
    let choiceUnlockTimer = null;
    let autoReadTimer = null;

    const root = getModalRoot();
    stopAllTts();

    const inputAreaHtml = isChoiceUnit
      ? ('<div class="desert-choices" id="q-unit-choices">' +
          q.options.map(function (opt, idx) {
            return (
              '<div class="desert-choice-row">' +
                '<button type="button" class="desert-choice-btn" data-uans="' + escHtml(opt) + '">' +
                  '<span class="dc-num">' + (idx + 1) + '</span>' +
                  '<span class="dc-text">' + escHtml(opt) + '</span>' +
                '</button>' +
              '</div>'
            );
          }).join('') +
        '</div>' +
        '<button type="button" class="w-primary-btn is-blue" id="q-choice-submit" style="width:100%;margin-top:8px;" disabled>✅ 정답 확인</button>')
      : ('<div id="q-visual-wrap">' + renderVisualHTML(q, '') + '</div>' +
        '<div class="keypad-grid" id="q-keypad">' +
          ['1','2','3','4','5','6','7','8','9'].map(function (n) {
            return '<button type="button" class="kp-btn" data-key="' + n + '">' + n + '</button>';
          }).join('') +
          '<button type="button" class="kp-btn kp-del" data-key="del">⌫ 지움</button>' +
          '<button type="button" class="kp-btn" data-key="0">0</button>' +
          '<button type="button" class="kp-btn kp-submit" data-key="ok">정답!</button>' +
        '</div>');

    const kindBadge = q.kind === 'unit' ? '📘 단원풀이' : '📜 비석 연산';

    root.innerHTML =
      '<div class="w-backdrop" id="quiz-backdrop">' +
        '<div class="w-modal quiz-modal" role="dialog" aria-modal="true" aria-label="산 던전 문제">' +
          '<div class="w-modal-head quiz-head">' +
            '<h2 class="w-modal-title">' + kindBadge + ' (' + rockNo + ' / ' + totalRocks + ')</h2>' +
            '<button type="button" class="w-close-btn" id="q-close" aria-label="닫기">✕</button>' +
          '</div>' +
          '<div class="w-modal-body">' +
            '<div class="quiz-top-meta">' +
              stageTagHtml +
            '</div>' +
            '<div class="quiz-card" id="q-card" role="button" tabindex="0" aria-label="문제 다시 듣기" style="cursor:pointer;touch-action:manipulation;">' +
              '<div class="quiz-prompt">' + (q.prompt || '문제를 풀어 보세요.') + '</div>' +
              (q.visualHTML ? '<div class="mw-unit-visual">' + q.visualHTML + '</div>' : '') +
            '</div>' +
            '<div class="quiz-feedback" id="q-feedback"></div>' +
            inputAreaHtml +
          '</div>' +
        '</div>' +
      '</div>';

    const cardEl = document.getElementById('q-card');
    const visWrap = document.getElementById('q-visual-wrap');
    const fbEl = document.getElementById('q-feedback');

    function getPromptSpeechText() {
      if (global.MathBank && global.MathBank.speech && typeof global.MathBank.speech.getPromptSpeechText === 'function') {
        return global.MathBank.speech.getPromptSpeechText(q);
      }
      return String(q.prompt || '').replace(/<[^>]+>/g, ' ').trim() || q.speechText || '';
    }

    function speakNow() {
      if (autoReadTimer) { clearTimeout(autoReadTimer); autoReadTimer = null; }
      const txt = getPromptSpeechText();
      if (txt) speakMixedText(txt);
    }

    function cleanup() {
      if (autoReadTimer) {
        clearTimeout(autoReadTimer);
        autoReadTimer = null;
      }
      if (choiceUnlockTimer) {
        clearTimeout(choiceUnlockTimer);
        choiceUnlockTimer = null;
      }
      global.removeEventListener('keydown', onKeyDown);
      stopAllTts();
    }

    const st = WorldApp.state.get().settings;
    if (st && st.autoRead && !st.muted) {
      autoReadTimer = setTimeout(function () {
        autoReadTimer = null;
        speakNow();
      }, 120);
    }

    bindTouchableSpeech(cardEl, function () {
      if (autoReadTimer) { clearTimeout(autoReadTimer); autoReadTimer = null; }
      return getPromptSpeechText();
    });

    const stageTagBtn = document.getElementById('q-stage-tag-btn');
    if (stageTagBtn && onOpenStageSelect) {
      stageTagBtn.addEventListener('click', function () {
        closeModal();
        onOpenStageSelect();
      });
    }

    function closeModal() {
      if (locked) return;
      cleanup();
      root.innerHTML = '';
      onCancel();
    }

    document.getElementById('q-close').addEventListener('click', closeModal);

    function refreshTyped() {
      if (visWrap) visWrap.innerHTML = renderVisualHTML(q, typed);
    }

    function markSolved() {
      locked = true;
      if (autoReadTimer) { clearTimeout(autoReadTimer); autoReadTimer = null; }
      if (choiceUnlockTimer) { clearTimeout(choiceUnlockTimer); choiceUnlockTimer = null; }
      stopAllTts();
      if (global.MathBank && global.MathBank.sound) global.MathBank.sound.playCorrect();
      fbEl.className = 'quiz-feedback is-ok';
      fbEl.textContent = '🎉 정답이야! +' + qCash + ' 캐쉬!';
      setTimeout(function () {
        cleanup();
        root.innerHTML = '';
        onSolved({ firstTry: firstTry });
      }, 480);
    }

    function markWrong() {
      firstTry = false;
      onWrong();
      if (global.MythRPG && global.MythRPG.audio) global.MythRPG.audio.playGentleWrong();
      fbEl.className = 'quiz-feedback is-bad';
      fbEl.textContent = '앗, 다시 한 번 생각해 보자!';
      cardEl.classList.remove('shake');
      void cardEl.offsetWidth;
      cardEl.classList.add('shake');
    }

    if (isChoiceUnit) {
      const choicesEl = document.getElementById('q-unit-choices');
      const choiceSubBtn = document.getElementById('q-choice-submit');
      if (choicesEl) {
        choicesEl.classList.add('is-tap-locked');
        choicesEl.querySelectorAll('[data-uans]').forEach(function (b) {
          b.disabled = true;
        });
        choiceUnlockTimer = setTimeout(function () {
          choiceUnlockTimer = null;
          choiceLocked = false;
          choicesEl.classList.remove('is-tap-locked');
          if (!locked) {
            choicesEl.querySelectorAll('[data-uans]').forEach(function (b) {
              b.disabled = false;
            });
          }
        }, 850);
      }
      choicesEl.addEventListener('click', function (e) {
        if (locked || choiceLocked) return;
        const b = e.target.closest('[data-uans]');
        if (!b) return;
        selectedChoice = b.getAttribute('data-uans');
        choicesEl.querySelectorAll('[data-uans]').forEach(function (it) {
          it.classList.toggle('is-selected', it === b);
        });
        choiceSubBtn.disabled = false;
        if (global.MathBank && global.MathBank.sound) global.MathBank.sound.playTap();
        if (autoReadTimer) { clearTimeout(autoReadTimer); autoReadTimer = null; }
        if (selectedChoice) speakMixedText(selectedChoice);
      });
      choiceSubBtn.addEventListener('click', function () {
        if (locked || choiceLocked || !selectedChoice) return;
        stopAllTts();
        const normA = String(selectedChoice).replace(/\s+/g, '').trim();
        const normAns = String(q.answer || '').replace(/\s+/g, '').trim();
        const normDisp = String(q.answerDisplay || '').replace(/\s+/g, '').trim();
        if (normA === normAns || (normDisp && normA === normDisp)) {
          markSolved();
        } else {
          markWrong();
        }
      });
    }

    function submitKeypadAnswer() {
      if (locked || !typed) return;
      stopAllTts();
      const normTyped = String(typed).replace(/\s+/g, '').trim();
      const normAns = String(q.answer || '').replace(/\s+/g, '').trim();
      const normDisp = String(q.answerDisplay || '').replace(/\s+/g, '').trim();
      if (normTyped === normAns || (normDisp && normTyped === normDisp)) {
        markSolved();
      } else {
        typed = '';
        refreshTyped();
        markWrong();
      }
    }

    function handleKey(k) {
      if (locked || isChoiceUnit) return;
      if (global.MathBank && global.MathBank.sound) global.MathBank.sound.playTap();
      if (k === 'del') {
        typed = typed.slice(0, -1);
        refreshTyped();
      } else if (k === 'ok') {
        submitKeypadAnswer();
      } else if (typed.length < 5) {
        typed += k;
        refreshTyped();
      }
    }

    function onKeyDown(e) {
      if (locked) return;
      if (!isChoiceUnit && e.key >= '0' && e.key <= '9') {
        e.preventDefault();
        handleKey(e.key);
      } else if (!isChoiceUnit && e.key === 'Backspace') {
        e.preventDefault();
        handleKey('del');
      } else if (!isChoiceUnit && e.key === 'Enter') {
        e.preventDefault();
        handleKey('ok');
      } else if (e.key === 'Escape') {
        e.preventDefault();
        closeModal();
      }
    }

    global.addEventListener('keydown', onKeyDown);

    const kpEl = document.getElementById('q-keypad');
    if (kpEl) {
      kpEl.addEventListener('click', function (e) {
        const btn = e.target.closest('[data-key]');
        if (!btn || locked) return;
        handleKey(btn.getAttribute('data-key'));
      });
    }
  }

  function openClearSummaryModal(summary, onOpenBox, onReturnHub, onNextStage, onRetrySame) {
    const shared = WorldApp._quizShared || {};
    const getModalRoot = shared.getModalRoot;
    const escHtml = shared.escHtml;
    const renderStarIcons = shared.renderStarIcons;

    const root = getModalRoot();
    const stars = Math.max(1, Math.min(5, Math.floor(Number(summary.stars) || 1)));
    const tierStyles = {
      5: { ico: '🏆', label: '퍼펙트 영웅! (만점)', cls: 'is-perfect', bg: '#FEF3C7', border: '#F59E0B', color: '#B45309' },
      4: { ico: '🌟', label: '최고의 실력!', cls: 'is-great', bg: '#DBEAFE', border: '#3B82F6', color: '#1D4ED8' },
      3: { ico: '✨', label: '멋진 모험가!', cls: 'is-good', bg: '#DCFCE7', border: '#22C55E', color: '#15803D' },
      2: { ico: '💪', label: '씩씩한 도전자!', cls: 'is-good', bg: '#E0F2FE', border: '#38BDF8', color: '#0369A1' },
      1: { ico: '🌱', label: '끝까지 해냈어!', cls: 'is-good', bg: '#F0FDF4', border: '#4ADE80', color: '#166534' }
    };
    const meta = tierStyles[stars] || tierStyles[1];

    const earnedCash = Number(summary.earnedCash || 0);
    const bonusCash = Number(summary.tierBonusCash != null ? summary.tierBonusCash : (summary.levelUpBonus || 0));
    const totalCash = earnedCash + bonusCash;
    const totalBoxes = Number(summary.totalBoxes != null ? summary.totalBoxes : 0);

    const modalTitle = summary.customTitle
      ? summary.customTitle
      : (summary.prevStage ? summary.prevStage.shortLabel : '산 던전');

    const pills = [];
    pills.push(
      '<div class="refund-pill" style="background:#EFF6FF;border-color:#93C5FD;color:#1D4ED8;">' +
        '⭐ 별 ' + stars + '개 보상! 클리어 보너스 +' + bonusCash + 'C (문제 보상 +' + earnedCash + 'C 포함)' +
      '</div>'
    );
    if (summary.isDailyPeak) {
      pills.push(
        '<div class="refund-pill is-peak-ok">' +
          '🎁 오늘 보상 상자 ' + summary.dailyClearCount + ' / 3회 (보물상자 +' + totalBoxes + '개 지급!)' +
        '</div>'
      );
    } else {
      pills.push(
        '<div class="refund-pill is-peak-warn">' +
          '⚡ 오늘 ' + summary.dailyClearCount + '회차 완주 (하루 3회 상자 보상 완료 · 별과 캐쉬는 계속 지급!)' +
        '</div>'
      );
    }

    const canOpenBox = (summary.pendingBoxes || 0) > 0;
    const prevIdx = summary.prevStage ? summary.prevStage.index : 0;

    root.innerHTML =
      '<div class="w-backdrop">' +
        '<div class="w-modal" role="dialog" aria-modal="true" aria-label="산 던전 클리어">' +
          '<div class="w-modal-head">' +
            '<h2 class="w-modal-title">⛰️ ' + escHtml(modalTitle) + ' 완료!</h2>' +
          '</div>' +
          '<div class="w-modal-body">' +
            '<div class="result-box">' +
              '<div class="result-tier-badge ' + meta.cls + '" style="background:' + meta.bg + ';border:2px solid ' + meta.border + ';color:' + meta.color + ';">' +
                meta.ico + ' ' + escHtml(summary.tierLabel || meta.label) +
              '</div>' +
              '<div style="font-size:34px;line-height:1.15;margin:8px 0 4px;letter-spacing:3px;">' +
                renderStarIcons(stars, 5) +
              '</div>' +
              '<h3 class="result-headline">' + summary.firstTryCorrect + ' / ' + summary.totalQuestions + ' 문제 첫 시도 정답!</h3>' +
              pills.join('') +
              '<div class="result-stat-grid">' +
                '<div class="result-stat-card"><div class="result-stat-label">총 획득 캐쉬</div><div class="result-stat-val">💰 +' + totalCash + '</div></div>' +
                '<div class="result-stat-card"><div class="result-stat-label">획득 보물상자</div><div class="result-stat-val">🎁 +' + totalBoxes + '개</div></div>' +
              '</div>' +
              '<button type="button" class="w-primary-btn is-green" id="res-retry-same" style="width:100%;">⛰️ 산 던전 한 번 더 도전!</button>' +
              (canOpenBox ? '<button type="button" class="w-primary-btn" id="res-open-box" style="width:100%;">🎁 보상 상자 바로 열기! (보유 ' + summary.pendingBoxes + '개)</button>' : '') +
              '<button type="button" class="w-primary-btn is-blue" id="res-go-hub" style="width:100%;">🏝️ 메인 섬으로 돌아가기</button>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>';

    const retryBtn = document.getElementById('res-retry-same');
    if (retryBtn && typeof onRetrySame === 'function') {
      retryBtn.addEventListener('click', function () {
        root.innerHTML = '';
        onRetrySame(prevIdx);
      });
    }
    const openBtn = document.getElementById('res-open-box');
    if (openBtn) {
      openBtn.addEventListener('click', function () {
        root.innerHTML = '';
        onOpenBox();
      });
    }
    document.getElementById('res-go-hub').addEventListener('click', function () {
      root.innerHTML = '';
      onReturnHub();
    });
  }

  parts.mountain = {
    openQuestionModal: openQuestionModal,
    openClearSummaryModal: openClearSummaryModal
  };
})(window);
