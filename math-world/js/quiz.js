/* =========================================================
   js/quiz.js · 산 던전(연산 7 + 단원 3) & 사막 던전(상식 7 + 오늘의 영단어 3) 퀴즈 팝업
   ========================================================= */
(function (global) {
  'use strict';
  const WorldApp = (global.WorldApp = global.WorldApp || {});

  function getModalRoot() {
    return document.getElementById('world-modal-root');
  }

  function escHtml(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function renderVisualHTML(q, typedStr) {
    const v = q.visual || {};
    const shown = typedStr || '';
    if (v.type === 'vertical-calc') {
      return (
        '<div class="vcalc-box">' +
          '<div class="vcalc-op"></div><div class="vcalc-num">' + v.a + '</div>' +
          '<div class="vcalc-op">' + v.op + '</div><div class="vcalc-num">' + v.b + '</div>' +
          '<div class="vcalc-bar"></div>' +
          '<div class="vcalc-ans" id="q-typed-slot">' + (shown || '?') + '</div>' +
        '</div>'
      );
    }
    const rawHtml = v.html || ('<b>' + (q.prompt || '계산해 보세요') + '</b>');
    const filled = rawHtml.replace(
      /<span class="inline-blank"[^"]*><\/span>/g,
      '<span class="inline-blank" id="q-typed-slot">' + (shown || '?') + '</span>'
    );
    return '<div class="quiz-formula">' + filled + '</div>';
  }

  function openQuestionModal(opts) {
    const q = opts.question;
    const stage = opts.stage;
    const rockNo = opts.rockNo;
    const totalRocks = opts.totalRocks;
    const qCash = Number(q.cashReward) || (q.kind === 'unit' ? 10 : 5);
    const onSolved = opts.onSolved || function () {};
    const onWrong = opts.onWrong || function () {};
    const onCancel = opts.onCancel || function () {};
    const onOpenStageSelect = typeof opts.onOpenStageSelect === 'function' ? opts.onOpenStageSelect : null;
    const prog = (WorldApp.state && WorldApp.state.getMountainProgress)
      ? WorldApp.state.getMountainProgress(stage.grade, stage.index)
      : { stars: 0 };
    const stageTagInner = escHtml(stage.shortLabel) + ' ' + renderStarIcons(prog.stars);
    const stageTagHtml = onOpenStageSelect
      ? '<button type="button" class="quiz-stage-tag is-clickable" id="q-stage-tag-btn" title="단계 선택">' + stageTagInner + '</button>'
      : '<span class="quiz-stage-tag">' + stageTagInner + '</span>';

    const isChoiceUnit = q.kind === 'unit' && q.inputType === 'choice' && Array.isArray(q.options) && q.options.length >= 2;
    let typed = '';
    let selectedChoice = null;
    let firstTry = !opts.alreadyWrong;
    let locked = false;
    let autoReadTimer = null;

    const root = getModalRoot();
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
              '<button type="button" class="quiz-tts-btn" id="q-tts">🔊 읽어주기</button>' +
            '</div>' +
            '<div class="quiz-card" id="q-card">' +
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

    function speakNow(force) {
      const txt = q.speechText || String(q.prompt || '').replace(/<[^>]+>/g, ' ');
      if (global.MathBank && global.MathBank.speech && txt) {
        global.MathBank.speech.speak(txt, !!force);
      }
    }

    function cleanup() {
      if (autoReadTimer) {
        clearTimeout(autoReadTimer);
        autoReadTimer = null;
      }
      global.removeEventListener('keydown', onKeyDown);
      if (global.MathBank && global.MathBank.speech) global.MathBank.speech.stop();
    }

    const st = WorldApp.state.get().settings;
    if (st && st.autoRead && !st.muted) {
      autoReadTimer = setTimeout(function () {
        autoReadTimer = null;
        speakNow(false);
      }, 120);
    }

    document.getElementById('q-tts').addEventListener('click', function () {
      speakNow(true);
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
      choicesEl.addEventListener('click', function (e) {
        if (locked) return;
        const b = e.target.closest('[data-uans]');
        if (!b) return;
        selectedChoice = b.getAttribute('data-uans');
        choicesEl.querySelectorAll('[data-uans]').forEach(function (it) {
          it.classList.toggle('is-selected', it === b);
        });
        choiceSubBtn.disabled = false;
        if (global.MathBank && global.MathBank.sound) global.MathBank.sound.playTap();
      });
      choiceSubBtn.addEventListener('click', function () {
        if (locked || !selectedChoice) return;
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
      } else if (typed.length < 4) {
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

  function renderStarIcons(stars) {
    const val = Math.max(0, Math.min(3.0, Number(stars) || 0));
    let html = '<span class="m-stars-row" aria-label="별 ' + val.toFixed(1) + '점">';
    for (let i = 1; i <= 3; i++) {
      if (val >= i) {
        html += '<span class="m-star is-full">★</span>';
      } else if (val >= i - 0.5) {
        html += '<span class="m-star is-half">★</span>';
      } else {
        html += '<span class="m-star is-empty">☆</span>';
      }
    }
    html += '</span>';
    return html;
  }

  function openClearSummaryModal(summary, onOpenBox, onReturnHub, onNextStage, onRetrySame) {
    const root = getModalRoot();
    const tierMeta = {
      perfect: { label: 'PERFECT! (100%)', ico: '🏆', cls: 'is-perfect' },
      great:   { label: 'GREAT! (90%+)', ico: '🌟', cls: 'is-great' },
      good:    { label: 'GOOD! (70%+)', ico: '👍', cls: 'is-good' },
      retry:   { label: 'RETRY', ico: '🌱', cls: 'is-retry' }
    }[summary.tier || 'good'] || { label: '클리어!', ico: '🏆', cls: 'is-good' };

    const prevStars = Number(summary.prevStars || 0);
    const newStars = Number(summary.newStars || 0);
    const earnedStars = Number(summary.earnedStars || 0);
    const prevPct = Math.round((prevStars / 3.0) * 100);
    const newPct = Math.round((newStars / 3.0) * 100);
    const totalCash = (summary.earnedCash || 0) + (summary.levelUpBonus || 0);
    const totalBoxes = Number(summary.totalBoxes != null ? summary.totalBoxes : 1);

    const pills = [];
    if (summary.newlyMastered) {
      pills.push('<div class="refund-pill is-master">👑 3성 마스터 달성! 완주 보너스 +100 캐쉬 · 보물상자 +2개!</div>');
    }
    if (summary.unlockedNext && summary.nextStage) {
      pills.push('<div class="refund-pill">🔓 2.0별 돌파! 다음 단계 해금: ' + escHtml(summary.nextStage.shortLabel) + '</div>');
    }
    if (summary.outcome === 'down' && summary.nextStage) {
      pills.push('<div class="refund-pill" style="background:#EFF6FF;border-color:#60A5FA;color:#1D4ED8;">🌱 기초를 탄탄히! ' + escHtml(summary.nextStage.shortLabel) + '에서 복습하자!</div>');
    }
    if (!summary.isDailyPeak) {
      pills.push('<div class="refund-pill is-peak-warn">⚡ 오늘 ' + summary.dailyClearCount + '회차 등반 (일일 피크 3회 이후: 별 0.5배 · 일반 상자 미지급)</div>');
    } else {
      pills.push('<div class="refund-pill is-peak-ok">🔥 오늘 일일 피크 등반 ' + summary.dailyClearCount + ' / 3회 (별 100% + 상자 지급!)</div>');
    }

    const canOpenBox = (summary.pendingBoxes || 0) > 0;
    const prevIdx = summary.prevStage ? summary.prevStage.index : 0;
    const grade = summary.prevStage ? summary.prevStage.grade : 1;
    const totalStages = WorldApp.stages ? WorldApp.stages.getStages(grade).length : 1;
    const hasNextStage = newStars >= 2.0 && prevIdx < totalStages - 1;

    let actionBtnsHtml = '';
    if (hasNextStage) {
      actionBtnsHtml += '<button type="button" class="w-primary-btn is-green" id="res-next-stage" style="width:100%;">다음 단계로 가기 ▶</button>';
      if (newStars < 3.0) {
        actionBtnsHtml += '<button type="button" class="w-primary-btn" id="res-retry-same" style="width:100%;background:#F59E0B;">⭐ 별 3개 채우기 (한 번 더)</button>';
      }
    } else {
      actionBtnsHtml += '<button type="button" class="w-primary-btn is-green" id="res-retry-same" style="width:100%;">⛰️ 계속 도전하기</button>';
    }

    root.innerHTML =
      '<div class="w-backdrop">' +
        '<div class="w-modal" role="dialog" aria-modal="true" aria-label="산 던전 클리어">' +
          '<div class="w-modal-head">' +
            '<h2 class="w-modal-title">⛰️ ' + escHtml(summary.prevStage ? summary.prevStage.shortLabel : '산 던전') + ' 클리어!</h2>' +
          '</div>' +
          '<div class="w-modal-body">' +
            '<div class="result-box">' +
              '<div class="result-tier-badge ' + tierMeta.cls + '">' + tierMeta.ico + ' ' + tierMeta.label + '</div>' +
              '<h3 class="result-headline">' + summary.firstTryCorrect + ' / ' + summary.totalQuestions + ' 문제 첫 시도 정답!</h3>' +
              '<div class="mastery-gauge-card">' +
                '<div class="mastery-gauge-top">' +
                  renderStarIcons(newStars) +
                  '<span class="mastery-star-num">' + newStars.toFixed(1) + ' / 3.0' + (earnedStars > 0 ? (' <b class="mastery-plus">(+' + earnedStars.toFixed(earnedStars % 0.5 === 0 ? 1 : 2) + ')</b>') : '') + '</span>' +
                '</div>' +
                '<div class="mastery-bar-track">' +
                  '<div class="mastery-bar-fill" id="res-star-bar" style="width:' + prevPct + '%;"></div>' +
                  '<div class="mastery-bar-mark" style="left:66.6%;" title="2.0별 다음 단계 해금"></div>' +
                '</div>' +
                '<div class="mastery-bar-legend"><span>0</span><span>2.0 해금</span><span>3.0 👑마스터</span></div>' +
              '</div>' +
              pills.join('') +
              '<div class="result-stat-grid">' +
                '<div class="result-stat-card"><div class="result-stat-label">총 획득 캐쉬</div><div class="result-stat-val">💰 +' + totalCash + '</div></div>' +
                '<div class="result-stat-card"><div class="result-stat-label">획득 보물상자</div><div class="result-stat-val">🎁 +' + totalBoxes + '개</div></div>' +
              '</div>' +
              actionBtnsHtml +
              (canOpenBox ? '<button type="button" class="w-primary-btn" id="res-open-box" style="width:100%;">🎁 보상 상자 바로 열기! (보유 ' + summary.pendingBoxes + '개)</button>' : '') +
              '<button type="button" class="w-primary-btn is-blue" id="res-go-hub" style="width:100%;">🏝️ 메인 섬으로 돌아가기</button>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>';

    setTimeout(function () {
      const bar = document.getElementById('res-star-bar');
      if (bar) bar.style.width = newPct + '%';
    }, 80);

    const nextBtn = document.getElementById('res-next-stage');
    if (nextBtn && typeof onNextStage === 'function') {
      nextBtn.addEventListener('click', function () {
        root.innerHTML = '';
        onNextStage(prevIdx + 1);
      });
    }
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

  function subjectIcon(subj) {
    if (subj === '오늘의 영단어') return '🔤';
    if (subj === '과학') return '🔬';
    if (subj === '사회') return '🏛️';
    if (subj === '한국역사') return '📜';
    if (subj === '넌센스') return '😄';
    return '🌍';
  }

  function openDesertQuestionModal(opts) {
    const q = opts.question;
    const rockNo = opts.rockNo;
    const totalRocks = opts.totalRocks;
    const qCash = Number(q.cashReward) || (q.kind === 'english' ? 10 : 5);
    const onFinished = opts.onFinished || function () {};
    const onCancel = opts.onCancel || function () {};

    let answered = false;
    let wasCorrect = false;
    let hintShown = false;
    let autoReadTimer = null;
    let selectedBtn = null;
    let selectedAns = null;

    const root = getModalRoot();
    const isOX = q.type === 'ox';
    const isEngWord = q.kind === 'english' || q.type === 'english_choice';

    function speakWithLang(text, force, langOverride) {
      if (!text || !global.MathBank || !global.MathBank.speech) return;
      if (langOverride === 'en-US' && typeof global.speechSynthesis !== 'undefined' && global.speechSynthesis) {
        try {
          global.speechSynthesis.cancel();
          var utter = new SpeechSynthesisUtterance(String(text));
          utter.lang = 'en-US';
          var rate = (WorldApp.state && WorldApp.state.getEnglishTtsRate) ? WorldApp.state.getEnglishTtsRate() : 0.9;
          utter.rate = Math.max(0.5, Math.min(1.2, Number(rate) || 0.9));
          var voices = global.speechSynthesis.getVoices ? global.speechSynthesis.getVoices() : [];
          var enV = voices.find(function (v) { return /^en-US/i.test(v.lang); }) || voices.find(function (v) { return /^en/i.test(v.lang); });
          if (enV) utter.voice = enV;
          global.speechSynthesis.speak(utter);
          return;
        } catch (_) {}
      }
      global.MathBank.speech.speak(text, !!force);
    }

    function speakText(text, force) {
      speakWithLang(text, force, isEngWord ? 'en-US' : 'ko-KR');
    }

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
              '<div class="desert-choice-row">' +
                '<button type="button" class="desert-choice-btn" data-ans="' + escHtml(opt) + '">' +
                  '<span class="dc-num">' + (idx + 1) + '</span>' +
                  '<span class="dc-text">' + escHtml(opt) + '</span>' +
                '</button>' +
                '<button type="button" class="desert-opt-tts" data-opt-tts="' + idx + '" aria-label="보기 ' + (idx + 1) + ' 듣기" title="보기 읽어주기">🔊</button>' +
              '</div>'
            );
          }).join('') +
        '</div>'
      );

    const tagLabel = isEngWord
      ? '🔤 오늘의 영단어 · 뜻 고르기'
      : (subjectIcon(q.subject) + ' ' + escHtml(q.subject) + ' · ' + (isOX ? 'O/X 퀴즈' : '4지선다'));

    const qCardInner = isEngWord
      ? ('<div class="desert-q-text" style="font-size:28px;letter-spacing:0.5px;">' + escHtml(q.question) + '</div>' +
         '<div style="font-size:12.5px;font-weight:800;color:#0284c7;margin-top:4px;">알맞은 한글 뜻을 4개 중 골라 보세요!</div>')
      : ('<div class="desert-q-text">' + escHtml(q.question) + '</div>');

    root.innerHTML =
      '<div class="w-backdrop" id="desert-quiz-backdrop">' +
        '<div class="w-modal desert-modal" role="dialog" aria-modal="true" aria-label="사막 던전 퀴즈">' +
          '<div class="w-modal-head desert-head">' +
            '<h2 class="w-modal-title">🏜️ 사막 퀴즈 (' + rockNo + ' / ' + totalRocks + ')</h2>' +
            '<button type="button" class="w-close-btn" id="dq-close" aria-label="닫기">✕</button>' +
          '</div>' +
          '<div class="w-modal-body">' +
            '<div class="quiz-top-meta">' +
              '<span class="desert-subject-tag">' + tagLabel + '</span>' +
              '<button type="button" class="quiz-tts-btn" id="dq-tts">' + (isEngWord ? '🔊 단어 발음' : '🔊 문제 듣기') + '</button>' +
            '</div>' +
            '<div class="quiz-card desert-q-card" id="dq-card">' + qCardInner + '</div>' +
            '<div class="desert-hint-area">' +
              '<button type="button" class="desert-hint-btn" id="dq-hint-btn">💡 힌트 보기 (음성 읽기)</button>' +
              '<div class="desert-hint-box is-hidden" id="dq-hint-box" role="button" tabindex="0" title="눌러서 힌트 다시 듣기">' +
                '<div class="dh-head"><span>💡 힌트</span><span class="dh-tts-tag">🔊 다시 듣기</span></div>' +
                '<div class="dh-body">' + escHtml(q.hint || '천천히 생각해서 골라 보자!') + '</div>' +
              '</div>' +
            '</div>' +
            choicesHtml +
            '<button type="button" class="w-primary-btn is-blue" id="dq-submit-btn" style="width:100%;margin-top:4px;" disabled>✅ 확인 (정답 제출)</button>' +
            '<div class="quiz-feedback" id="dq-feedback"></div>' +
            '<div class="desert-explain-box is-hidden" id="dq-explain-box">' +
              '<div class="de-head">' +
                '<span>📖 해설</span>' +
                '<button type="button" class="de-tts-btn" id="dq-exp-tts">🔊 해설 듣기</button>' +
              '</div>' +
              '<div class="de-body" id="dq-exp-body"></div>' +
            '</div>' +
            '<button type="button" class="w-primary-btn is-green is-hidden" id="dq-next-btn" style="width:100%;margin-top:8px;">➡️ 다음으로</button>' +
          '</div>' +
        '</div>' +
      '</div>';

    function buildQuestionSpeech() {
      if (isEngWord) {
        return q.speechText || q.question;
      }
      if (isOX) {
        return q.question + ' 맞으면 O, 틀리면 X를 눌러 보세요.';
      }
      const optsRead = (q.options || []).map(function (o, i) {
        return (i + 1) + '번 ' + o;
      }).join(', ');
      return q.question + ' 보기: ' + optsRead;
    }

    function cleanup() {
      if (autoReadTimer) {
        clearTimeout(autoReadTimer);
        autoReadTimer = null;
      }
      try { if (global.speechSynthesis) global.speechSynthesis.cancel(); } catch (_) {}
      if (global.MathBank && global.MathBank.speech) global.MathBank.speech.stop();
    }

    const st = WorldApp.state.get().settings;
    if ((isEngWord || (st && st.autoRead)) && !(st && st.muted)) {
      autoReadTimer = setTimeout(function () {
        autoReadTimer = null;
        speakText(buildQuestionSpeech(), false);
      }, 120);
    }

    document.getElementById('dq-tts').addEventListener('click', function () {
      speakText(buildQuestionSpeech(), true);
    });

    const hintBtn = document.getElementById('dq-hint-btn');
    const hintBox = document.getElementById('dq-hint-box');
    function readHint() {
      const hTxt = q.hint || '천천히 생각해서 골라 보자!';
      speakWithLang('힌트예요. ' + hTxt, true, 'ko-KR');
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

    document.getElementById('dq-close').addEventListener('click', function () {
      cleanup();
      root.innerHTML = '';
      if (answered) {
        onFinished({ correct: wasCorrect });
      } else {
        onCancel();
      }
    });

    const choicesWrap = document.getElementById('dq-choices');
    const submitBtn = document.getElementById('dq-submit-btn');
    const fbEl = document.getElementById('dq-feedback');
    const expBox = document.getElementById('dq-explain-box');
    const expBody = document.getElementById('dq-exp-body');
    const nextBtn = document.getElementById('dq-next-btn');
    const cardEl = document.getElementById('dq-card');

    let expSpeechText = '';

    document.getElementById('dq-exp-tts').addEventListener('click', function () {
      if (expSpeechText) speakWithLang(expSpeechText, true, 'ko-KR');
    });

    nextBtn.addEventListener('click', function () {
      cleanup();
      root.innerHTML = '';
      onFinished({ correct: wasCorrect });
    });

    choicesWrap.addEventListener('click', function (e) {
      const optTtsBtn = e.target.closest('[data-opt-tts]');
      if (optTtsBtn) {
        e.stopPropagation();
        const idx = Number(optTtsBtn.getAttribute('data-opt-tts'));
        const txt = (q.options || [])[idx];
        if (txt) speakWithLang((idx + 1) + '번, ' + txt, true, 'ko-KR');
        return;
      }

      if (answered) return;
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
    });

    submitBtn.addEventListener('click', function () {
      if (answered || !selectedBtn) return;

      answered = true;
      if (autoReadTimer) { clearTimeout(autoReadTimer); autoReadTimer = null; }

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

      if (!WorldApp.state.get().settings.muted) {
        setTimeout(function () {
          if (document.getElementById('dq-explain-box')) {
            speakWithLang(expSpeechText, false, 'ko-KR');
          }
        }, 260);
      }
    });
  }

  function openDesertClearModal(summary, onRetry, onReturnHub) {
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

  function openMountainStageSelectModal(opts) {
    const root = getModalRoot();
    const grade = opts.grade === 2 ? 2 : 1;
    const stages = WorldApp.stages.getStages(grade);
    const unlockedCount = WorldApp.state.getUnlockedMountainStageCount(grade);
    const curIdx = WorldApp.state.get().stageIndex || 0;
    const daily = WorldApp.state.getDailyMountainClears();
    const savedDungeon = opts.savedDungeon || null;
    const onSelectStage = opts.onSelectStage || function () {};
    const onResumeDungeon = opts.onResumeDungeon || function () {};
    const onClose = opts.onClose || function () {};

    const showCount = Math.min(stages.length, unlockedCount + 1);
    const cardsHtml = [];
    for (let i = 0; i < showCount; i++) {
      const st = stages[i];
      const unlocked = i < unlockedCount;
      const prog = WorldApp.state.getMountainProgress(grade, i);
      const isCurrent = i === curIdx;
      const recHtml = prog.bestRecordSec != null
        ? '<span class="m-stage-rec">⏱️ ' + prog.bestRecordSec.toFixed(2) + '초</span>'
        : '';
      const masterHtml = prog.mastered
        ? '<span class="m-stage-crown">👑 마스터</span>'
        : '';

      if (unlocked) {
        cardsHtml.push(
          '<button type="button" class="m-stage-card' + (isCurrent ? ' is-current' : '') + (prog.mastered ? ' is-mastered' : '') + '" data-stage-idx="' + i + '">' +
            '<div class="m-stage-card-left">' +
              '<div class="m-stage-no">' + st.stageNo + '단계' + (isCurrent ? ' · 현재' : '') + '</div>' +
              '<div class="m-stage-name">' + escHtml(st.name) + ' <span class="m-stage-style">' + escHtml(st.styleLabel) + '</span></div>' +
              '<div class="m-stage-meta">' + renderStarIcons(prog.stars) + ' <span class="m-stage-star-txt">' + prog.stars.toFixed(1) + '/3.0</span>' + masterHtml + recHtml + '</div>' +
            '</div>' +
            '<div class="m-stage-go">등반 ▶</div>' +
          '</button>'
        );
      } else {
        cardsHtml.push(
          '<div class="m-stage-card is-locked">' +
            '<div class="m-stage-card-left">' +
              '<div class="m-stage-no">🔒 ' + st.stageNo + '단계 (잠김)</div>' +
              '<div class="m-stage-name">' + escHtml(st.name) + ' <span class="m-stage-style">' + escHtml(st.styleLabel) + '</span></div>' +
              '<div class="m-stage-meta"><span class="m-stage-lock-hint">이전 단계 별 2.0 달성 시 해금!</span></div>' +
            '</div>' +
          '</div>'
        );
      }
    }

    const resumeHtml = (savedDungeon && savedDungeon.grade === grade && Array.isArray(savedDungeon.questions) && savedDungeon.questions.length > 0)
      ? '<button type="button" class="w-primary-btn is-green" id="m-resume-btn" style="width:100%;margin-bottom:10px;">▶ 진행 중인 산 던전 이어하기 (' + Object.keys(savedDungeon.solvedMap || {}).length + '/' + savedDungeon.questions.length + ')</button>'
      : '';

    const peakText = daily.count < 3
      ? '🔥 오늘 일일 피크 ' + daily.count + ' / 3회 (별 100% + 보물상자 지급)'
      : '⚡ 오늘 일일 피크 3회 완료 (' + daily.count + '회차 진행 · 별 0.5배 · 일반 상자 미지급)';

    root.innerHTML =
      '<div class="w-backdrop">' +
        '<div class="w-modal m-select-modal" role="dialog" aria-modal="true" aria-label="산 던전 단계 선택">' +
          '<div class="w-modal-head">' +
            '<h2 class="w-modal-title">⛰️ 산 던전 · ' + grade + '학년 단계 선택 (' + unlockedCount + '/' + stages.length + ')</h2>' +
            '<button type="button" class="w-modal-close" id="m-sel-close">✕</button>' +
          '</div>' +
          '<div class="w-modal-body m-select-body">' +
            '<div class="m-peak-banner ' + (daily.count < 3 ? 'is-ok' : 'is-warn') + '">' + peakText + '</div>' +
            resumeHtml +
            '<div class="m-stage-list" id="m-stage-list">' + cardsHtml.join('') + '</div>' +
          '</div>' +
        '</div>' +
      '</div>';

    document.getElementById('m-sel-close').addEventListener('click', function () {
      root.innerHTML = '';
      onClose();
    });

    const resumeBtn = document.getElementById('m-resume-btn');
    if (resumeBtn) {
      resumeBtn.addEventListener('click', function () {
        root.innerHTML = '';
        onResumeDungeon();
      });
    }

    const listEl = document.getElementById('m-stage-list');
    listEl.addEventListener('click', function (e) {
      const btn = e.target.closest('[data-stage-idx]');
      if (!btn) return;
      const idx = Number(btn.getAttribute('data-stage-idx'));
      root.innerHTML = '';
      onSelectStage(idx);
    });

    const curBtn = listEl.querySelector('.m-stage-card.is-current');
    if (curBtn && curBtn.scrollIntoView) {
      setTimeout(function () { curBtn.scrollIntoView({ block: 'center', behavior: 'instant' }); }, 20);
    }
  }

  function openRecordBoardModal(opts) {
    const root = getModalRoot();
    const grade = opts.grade === 2 ? 2 : 1;
    const stages = WorldApp.stages.getStages(grade);
    const unlockedCount = WorldApp.state.getUnlockedMountainStageCount(grade);
    const onChallenge = opts.onChallenge || function () {};
    const onClose = opts.onClose || function () {};

    const rowsHtml = [];
    for (let i = 0; i < unlockedCount; i++) {
      const st = stages[i];
      const prog = WorldApp.state.getMountainProgress(grade, i);
      const recBadge = prog.bestRecordSec != null
        ? '<span class="ta-rec-badge has-rec">⏱️ ' + prog.bestRecordSec.toFixed(2) + '초</span>'
        : '<span class="ta-rec-badge no-rec">기록 없음</span>';

      rowsHtml.push(
        '<button type="button" class="m-stage-card ta-board-row" data-ta-idx="' + i + '">' +
          '<div class="m-stage-card-left">' +
            '<div class="m-stage-no">' + st.stageNo + '단계' + (prog.mastered ? ' 👑' : '') + '</div>' +
            '<div class="m-stage-name">' + escHtml(st.name) + ' <span class="m-stage-style">' + escHtml(st.styleLabel) + '</span></div>' +
            '<div class="m-stage-meta">' + recBadge + '</div>' +
          '</div>' +
          '<div class="m-stage-go is-gold">⚡ 도전</div>' +
        '</button>'
      );
    }

    root.innerHTML =
      '<div class="w-backdrop">' +
        '<div class="w-modal m-select-modal" role="dialog" aria-modal="true" aria-label="신기록 도전 게시판">' +
          '<div class="w-modal-head ta-board-head">' +
            '<h2 class="w-modal-title">🏆 신기록 도전 게시판 · ' + grade + '학년</h2>' +
            '<button type="button" class="w-modal-close" id="ta-board-close">✕</button>' +
          '</div>' +
          '<div class="w-modal-body m-select-body">' +
            '<div class="ta-rules-box">' +
              '<b>⚡ 3문제 타임어택 규칙 (3/3 전부 정답 시 인정!)</b><br/>' +
              '🥉 최초 기록 +30캐쉬 · 👑 신기록 경신 +100캐쉬 &amp; 상자 1개 · 🔥 1초 이내 아까운 실패 +15캐쉬' +
            '</div>' +
            '<div class="m-stage-list" id="ta-board-list">' + rowsHtml.join('') + '</div>' +
          '</div>' +
        '</div>' +
      '</div>';

    document.getElementById('ta-board-close').addEventListener('click', function () {
      root.innerHTML = '';
      onClose();
    });

    document.getElementById('ta-board-list').addEventListener('click', function (e) {
      const btn = e.target.closest('[data-ta-idx]');
      if (!btn) return;
      const idx = Number(btn.getAttribute('data-ta-idx'));
      root.innerHTML = '';
      onChallenge(idx);
    });
  }

  function openTimeAttackModal(opts) {
    const root = getModalRoot();
    const grade = opts.grade === 2 ? 2 : 1;
    const stageIndex = opts.stageIndex || 0;
    const onFinished = opts.onFinished || function () {};
    const onBackToBoard = opts.onBackToBoard || function () {};
    const onClose = opts.onClose || function () {};

    const gen = WorldApp.stages.generateDungeonQuestions(grade, stageIndex, 3);
    const stage = gen.stage;
    const questions = gen.questions;
    const prog = WorldApp.state.getMountainProgress(grade, stageIndex);

    let qIdx = 0;
    let typed = '';
    let locked = false;
    let finished = false;
    let startTime = performance.now();
    let rafId = null;
    const taRecords = [];

    function stopTimer() {
      if (rafId != null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    }

    function getElapsedSec() {
      return Math.max(0.01, (performance.now() - startTime) / 1000);
    }

    function tickTimer() {
      if (finished) return;
      const el = document.getElementById('ta-timer-val');
      if (el) el.textContent = getElapsedSec().toFixed(2) + '초';
      rafId = requestAnimationFrame(tickTimer);
    }

    function cleanup() {
      finished = true;
      stopTimer();
      global.removeEventListener('keydown', onKeyDown);
    }

    function showResult(res) {
      cleanup();
      let ico = '⏱️';
      let headline = '완주 완료! (' + res.elapsedSec.toFixed(2) + '초)';
      let subHtml = '';

      if (res.resultType === 'fail') {
        ico = '❌';
        headline = '아쉽다! 오답으로 기록 무효!';
        subHtml = '<div class="refund-pill" style="background:#FEF2F2;border-color:#F87171;color:#B91C1C;">3문제를 모두 한 번에 맞혀야 기록이 인정돼! 다시 도전해 보자!</div>';
      } else if (res.resultType === 'first') {
        ico = '🥉';
        headline = '최초 기록 수립! ' + res.elapsedSec.toFixed(2) + '초';
        subHtml = '<div class="refund-pill">🥉 첫 타임어택 기록 등록! 보너스 +30 캐쉬!</div>';
        if (global.MathBank && global.MathBank.sound) {
          global.MathBank.sound.playVictory();
          global.MathBank.sound.burstConfetti(26);
        }
      } else if (res.resultType === 'record') {
        ico = '👑';
        headline = '신기록 경신! ' + res.elapsedSec.toFixed(2) + '초';
        subHtml = '<div class="refund-pill is-master">👑 이전 기록(' + res.prevBest.toFixed(2) + '초)보다 ' + res.diffSec.toFixed(2) + '초 단축!<br/>+100 캐쉬 · 보물상자 +1개!</div>';
        if (global.MathBank && global.MathBank.sound) {
          global.MathBank.sound.playVictory();
          global.MathBank.sound.burstConfetti(42);
        }
      } else if (res.resultType === 'close') {
        ico = '🔥';
        headline = '아까운 실패! ' + res.elapsedSec.toFixed(2) + '초';
        subHtml = '<div class="refund-pill" style="background:#FFF7ED;border-color:#FB923C;color:#C2410C;">🔥 최고 기록(' + res.prevBest.toFixed(2) + '초)과 단 ' + res.diffSec.toFixed(2) + '초 차이!<br/>격려 보너스 +15 캐쉬!</div>';
        if (global.MathBank && global.MathBank.sound) global.MathBank.sound.playCorrect();
      } else {
        ico = '⏱️';
        headline = '완주! ' + res.elapsedSec.toFixed(2) + '초';
        subHtml = '<div class="refund-pill" style="background:#F1F5F9;border-color:#94A3B8;color:#334155;">현재 최고 기록: ' + res.bestRecordSec.toFixed(2) + '초 (조금 더 빠르게 도전해 보자!)</div>';
      }

      if (WorldApp.bankBridge && WorldApp.bankBridge.reportTimeAttack) {
        WorldApp.bankBridge.reportTimeAttack(grade, stage, taRecords);
      }
      onFinished(res);

      root.innerHTML =
        '<div class="w-backdrop">' +
          '<div class="w-modal" role="dialog" aria-modal="true" aria-label="타임어택 결과">' +
            '<div class="w-modal-head ta-board-head">' +
              '<h2 class="w-modal-title">🏆 타임어택 결과 · ' + escHtml(stage.shortLabel) + '</h2>' +
            '</div>' +
            '<div class="w-modal-body">' +
              '<div class="result-box">' +
                '<div class="result-big-ico">' + ico + '</div>' +
                '<h3 class="result-headline">' + headline + '</h3>' +
                subHtml +
                '<div class="result-stat-grid">' +
                  '<div class="result-stat-card"><div class="result-stat-label">최고 기록</div><div class="result-stat-val">⏱️ ' + (res.bestRecordSec != null ? res.bestRecordSec.toFixed(2) + '초' : '-') + '</div></div>' +
                  '<div class="result-stat-card"><div class="result-stat-label">획득 보상</div><div class="result-stat-val">💰 +' + res.cashGain + (res.boxGain > 0 ? ' · 🎁 +' + res.boxGain : '') + '</div></div>' +
                '</div>' +
                '<button type="button" class="w-primary-btn" id="ta-res-retry" style="width:100%;">🔁 같은 단계 다시 도전!</button>' +
                '<button type="button" class="w-primary-btn is-green" id="ta-res-board" style="width:100%;">📋 신기록 게시판으로</button>' +
                '<button type="button" class="w-primary-btn is-blue" id="ta-res-close" style="width:100%;">🏝️ 메인 섬으로 돌아가기</button>' +
              '</div>' +
            '</div>' +
          '</div>' +
        '</div>';

      document.getElementById('ta-res-retry').addEventListener('click', function () {
        root.innerHTML = '';
        openTimeAttackModal(opts);
      });
      document.getElementById('ta-res-board').addEventListener('click', function () {
        root.innerHTML = '';
        onBackToBoard();
      });
      document.getElementById('ta-res-close').addEventListener('click', function () {
        root.innerHTML = '';
        onClose();
      });
    }

    function renderQuestion() {
      const q = questions[qIdx];
      typed = '';
      const bestTxt = prog.bestRecordSec != null ? ('최고 ' + prog.bestRecordSec.toFixed(2) + '초') : '첫 기록 도전';

      root.innerHTML =
        '<div class="w-backdrop">' +
          '<div class="w-modal quiz-modal" role="dialog" aria-modal="true" aria-label="신기록 타임어택">' +
            '<div class="w-modal-head quiz-head ta-board-head">' +
              '<h2 class="w-modal-title">⚡ 타임어택 (' + (qIdx + 1) + ' / ' + questions.length + ')</h2>' +
              '<button type="button" class="w-close-btn" id="ta-close-btn" aria-label="닫기">✕</button>' +
            '</div>' +
            '<div class="w-modal-body">' +
              '<div class="ta-timer-bar">' +
                '<span class="ta-timer-live">⏱️ <b id="ta-timer-val">' + getElapsedSec().toFixed(2) + '초</b></span>' +
                '<span class="ta-timer-best">' + escHtml(bestTxt) + '</span>' +
              '</div>' +
              '<div class="quiz-top-meta">' +
                '<span class="quiz-stage-tag">' + grade + '학년 ' + escHtml(stage.shortLabel) + '</span>' +
              '</div>' +
              '<div class="quiz-card" id="ta-card">' +
                '<div class="quiz-prompt">' + (q.prompt || '계산해 보세요.') + '</div>' +
                '<div id="ta-visual-wrap">' + renderVisualHTML(q, typed) + '</div>' +
              '</div>' +
              '<div class="quiz-feedback" id="ta-feedback"></div>' +
              '<div class="keypad-grid" id="ta-keypad">' +
                ['1','2','3','4','5','6','7','8','9'].map(function (n) {
                  return '<button type="button" class="kp-btn" data-key="' + n + '">' + n + '</button>';
                }).join('') +
                '<button type="button" class="kp-btn kp-del" data-key="del">⌫ 지움</button>' +
                '<button type="button" class="kp-btn" data-key="0">0</button>' +
                '<button type="button" class="kp-btn kp-submit" data-key="ok">정답!</button>' +
              '</div>' +
            '</div>' +
          '</div>' +
        '</div>';

      document.getElementById('ta-close-btn').addEventListener('click', function () {
        cleanup();
        root.innerHTML = '';
        onBackToBoard();
      });

      document.getElementById('ta-keypad').addEventListener('click', function (e) {
        const btn = e.target.closest('[data-key]');
        if (!btn || locked || finished) return;
        handleKey(btn.getAttribute('data-key'));
      });
    }

    function updateDisplay() {
      const visWrap = document.getElementById('ta-visual-wrap');
      const q = questions[qIdx];
      if (!visWrap || !q) return;
      visWrap.innerHTML = renderVisualHTML(q, typed);
    }

    function handleKey(k) {
      if (locked || finished) return;
      if (k === 'del') {
        typed = typed.slice(0, -1);
        updateDisplay();
        if (global.MathBank && global.MathBank.sound) global.MathBank.sound.playTap();
        return;
      }
      if (k === 'ok') {
        if (typed === '') return;
        locked = true;
        const q = questions[qIdx];
        const ok = String(Number(typed)) === String(Number(q.answer)) || typed === String(q.answer).trim();
        if (ok) {
          taRecords.push({ q: q, correct: true });
          if (global.MathBank && global.MathBank.sound) global.MathBank.sound.playCorrect();
          qIdx += 1;
          if (qIdx >= questions.length) {
            const elapsed = getElapsedSec();
            const res = WorldApp.state.applyTimeAttackResult(grade, stageIndex, elapsed, true);
            showResult(res);
          } else {
            locked = false;
            renderQuestion();
          }
        } else {
          taRecords.push({ q: q, correct: false });
          if (global.MathBank && global.MathBank.sound) global.MathBank.sound.playWrong();
          const elapsed = getElapsedSec();
          const res = WorldApp.state.applyTimeAttackResult(grade, stageIndex, elapsed, false);
          showResult(res);
        }
        return;
      }
      if (/^\d$/.test(k) && typed.length < 4) {
        typed += k;
        updateDisplay();
        if (global.MathBank && global.MathBank.sound) global.MathBank.sound.playTap();
      }
    }

    function onKeyDown(e) {
      if (locked || finished) return;
      if (e.key >= '0' && e.key <= '9') {
        e.preventDefault();
        handleKey(e.key);
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        handleKey('del');
      } else if (e.key === 'Enter') {
        e.preventDefault();
        handleKey('ok');
      } else if (e.key === 'Escape') {
        e.preventDefault();
        cleanup();
        root.innerHTML = '';
        onBackToBoard();
      }
    }

    global.addEventListener('keydown', onKeyDown);
    startTime = performance.now();
    renderQuestion();
    tickTimer();
  }

  WorldApp.quiz = {
    openUnitQuizModal: function (opts) {
      if (WorldApp.bankBridge && WorldApp.bankBridge.openUnitQuizModal) {
        return WorldApp.bankBridge.openUnitQuizModal(opts);
      }
    },
    openQuestionModal: openQuestionModal,
    openClearSummaryModal: openClearSummaryModal,
    openMountainStageSelectModal: openMountainStageSelectModal,
    openRecordBoardModal: openRecordBoardModal,
    openTimeAttackModal: openTimeAttackModal,
    openDesertQuestionModal: openDesertQuestionModal,
    openDesertClearModal: openDesertClearModal
  };
})(window);
