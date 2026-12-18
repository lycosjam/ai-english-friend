/* =========================================================
   js/quiz.js · 산 던전(연산/단원 맞춤 출제 · 5단계 별 보상) & 사막 던전(상식 7 + 영단어 3) 퀴즈 팝업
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

  let _fbSeqToken = 0;
  let _fbSpeakTimer = null;
  let _fbWatchTimer = null;

  function isMuted() {
    const curSt = WorldApp.state && WorldApp.state.get && WorldApp.state.get().settings;
    return !!(curSt && curSt.muted);
  }

  function stopAllTts() {
    _fbSeqToken += 1;
    if (_fbSpeakTimer) { clearTimeout(_fbSpeakTimer); _fbSpeakTimer = null; }
    if (_fbWatchTimer) { clearTimeout(_fbWatchTimer); _fbWatchTimer = null; }
    if (WorldApp.pokemonDex && typeof WorldApp.pokemonDex.stopSpeech === 'function') {
      try { WorldApp.pokemonDex.stopSpeech(); } catch (_) {}
    }
    if (global.MathBank && global.MathBank.speech && typeof global.MathBank.speech.stop === 'function') {
      try { global.MathBank.speech.stop(); } catch (_) {}
    }
    if (typeof global.speechSynthesis !== 'undefined' && global.speechSynthesis) {
      try { global.speechSynthesis.cancel(); } catch (_) {}
    }
    try {
      if (document && document.body) document.body.classList.remove('pk-tts-locked');
      const mRoot = getModalRoot();
      if (mRoot) mRoot.classList.remove('pk-tts-locked');
    } catch (_) {}
  }

  function normalizeFallbackSpeech(rawText) {
    let s = String(rawText == null ? '' : rawText);
    s = s.replace(/\{\{|\}\}/g, '');
    s = s.replace(/[()（）]/g, ' ');
    s = s.replace(/([A-Za-z0-9가-힣])\s*(?:_{2,}|□+)\s*([A-Za-z0-9가-힣])/g, '$1, $2');
    s = s.replace(/([A-Za-z0-9가-힣])\s*(?:_{2,}|□+)\s*([.,!?])/g, '$1$2');
    s = s.replace(/_{2,}|□+/g, ' ');
    s = s.replace(/(^|\s)_+(?=\s|$)/g, ' ');
    return s.replace(/\s+/g, ' ').trim();
  }

  function splitMixedFallback(rawText) {
    if (WorldApp.pokemonDex && typeof WorldApp.pokemonDex.splitMixedSegments === 'function') {
      return WorldApp.pokemonDex.splitMixedSegments(rawText);
    }
    const s = normalizeFallbackSpeech(rawText);
    if (!s) return [];
    const enWordRe = /[A-Za-z]+(?:['’\-][A-Za-z]+)*/g;
    const rawParts = [];
    let lastIdx = 0;
    let m;
    while ((m = enWordRe.exec(s)) !== null) {
      if (m.index > lastIdx) rawParts.push({ text: s.slice(lastIdx, m.index), isEnMatch: false });
      rawParts.push({ text: m[0], isEnMatch: true });
      lastIdx = m.index + m[0].length;
    }
    if (lastIdx < s.length) rawParts.push({ text: s.slice(lastIdx), isEnMatch: false });
    const segs = [];
    let pendingEn = '';
    let pendingPunct = '';
    const flushEn = function () {
      const t = (pendingEn + pendingPunct).replace(/\s+/g, ' ').trim();
      if (t) segs.push({ text: t, lang: 'en' });
      pendingEn = '';
      pendingPunct = '';
    };
    for (let i = 0; i < rawParts.length; i++) {
      const p = rawParts[i];
      if (p.isEnMatch) {
        if (pendingEn) {
          pendingEn = pendingEn + (pendingPunct.replace(/['"”’]/g, ' ') || ' ') + p.text;
          pendingPunct = '';
        } else {
          pendingEn = p.text;
          pendingPunct = '';
        }
        continue;
      }
      const gap = p.text;
      const hasHangulOrMath = /[가-힣ㄱ-ㅎㅏ-ㅣ+×÷=<>%‰°]/.test(gap);
      const hasAnyContent = /[가-힣ㄱ-ㅎㅏ-ㅣ0-9+×÷=<>%‰°]/.test(gap);
      if (!hasAnyContent) { if (pendingEn) pendingPunct += gap; continue; }
      if (pendingEn && !hasHangulOrMath) { pendingPunct += gap; continue; }
      if (pendingEn) {
        const lp = gap.match(/^(['"”’.,!?]+)\s*/);
        if (lp) {
          pendingPunct += lp[1].replace(/['"”’]/g, '');
          flushEn();
          const rest = gap.slice(lp[0].length).trim();
          if (rest) segs.push({ text: rest, lang: 'ko' });
        } else {
          flushEn();
          if (gap.trim()) segs.push({ text: gap.trim(), lang: 'ko' });
        }
      } else if (gap.trim()) {
        segs.push({ text: gap.trim(), lang: 'ko' });
      }
    }
    if (pendingEn) flushEn();
    return segs;
  }

  function speakMixedText(rawText) {
    stopAllTts();
    if (!rawText || isMuted()) return;
    const text = String(rawText).trim();
    if (!text) return;
    if (WorldApp.pokemonDex && typeof WorldApp.pokemonDex.speakMixed === 'function') {
      WorldApp.pokemonDex.speakMixed(text, { lockUi: false });
      return;
    }
    const segs = splitMixedFallback(text);
    if (!segs.length) return;
    if (typeof global.speechSynthesis === 'undefined' || !global.speechSynthesis) {
      if (global.MathBank && global.MathBank.speech && typeof global.MathBank.speech.speak === 'function') {
        global.MathBank.speech.speak(segs.map(function (it) { return it.text; }).join(' '), true);
      }
      return;
    }
    const myTok = ++_fbSeqToken;
    const enRate = (WorldApp.state && WorldApp.state.getEnglishTtsRate)
      ? Math.max(0.5, Math.min(1.0, Number(WorldApp.state.getEnglishTtsRate()) || 0.9))
      : 0.9;
    const voices = global.speechSynthesis.getVoices ? global.speechSynthesis.getVoices() : [];
    const enV = voices.find(function (v) { return /^en-US/i.test(v.lang); }) || voices.find(function (v) { return /^en/i.test(v.lang); });
    const koV = (global.MathBank && global.MathBank.speech && typeof global.MathBank.speech.pickKoreanVoice === 'function' && global.MathBank.speech.pickKoreanVoice()) ||
      voices.find(function (v) { return /^ko/i.test(v.lang); });

    function runSeg(idx) {
      if (myTok !== _fbSeqToken || isMuted() || idx >= segs.length) return;
      const seg = segs[idx];
      let done = false;
      const next = function () {
        if (done) return;
        done = true;
        if (_fbWatchTimer) { clearTimeout(_fbWatchTimer); _fbWatchTimer = null; }
        if (myTok !== _fbSeqToken || isMuted()) return;
        if (idx + 1 < segs.length) {
          _fbSpeakTimer = setTimeout(function () { _fbSpeakTimer = null; runSeg(idx + 1); }, 80);
        }
      };
      try {
        const u = new SpeechSynthesisUtterance(seg.text);
        u.lang = seg.lang === 'en' ? 'en-US' : 'ko-KR';
        if (seg.lang === 'en' && enV) u.voice = enV;
        else if (seg.lang !== 'en' && koV) u.voice = koV;
        u.rate = seg.lang === 'en' ? enRate : 0.96;
        u.onend = next;
        u.onerror = next;
        global.speechSynthesis.speak(u);
        _fbWatchTimer = setTimeout(next, Math.round(Math.max(1500, Math.min(6000, seg.text.length * 145 + 1100)) / Math.max(0.5, u.rate)));
      } catch (_) {
        next();
      }
    }
    runSeg(0);
  }

  function bindTouchableSpeech(el, getTextFn) {
    if (!el) return;
    el.addEventListener('click', function () {
      const txt = getTextFn();
      if (txt) speakMixedText(txt);
    });
    el.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        const txt = getTextFn();
        if (txt) speakMixedText(txt);
      }
    });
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
      /<span class="inline-blank[^"]*"[^>]*><\/span>/g,
      '<span class="inline-blank" id="q-typed-slot">' + (shown || '?') + '</span>'
    );
    return '<div class="quiz-formula">' + filled + '</div>';
  }

  function renderStarIcons(stars, maxStars) {
    const total = maxStars || 5;
    const val = Math.max(0, Math.min(total, Math.floor(Number(stars) || 0)));
    let html = '<span class="m-stars-row" aria-label="별 ' + val + '개 / ' + total + '개" style="display:inline-flex;gap:2px;align-items:center;">';
    for (let i = 1; i <= total; i++) {
      if (i <= val) {
        html += '<span class="m-star is-full" style="color:#F59E0B;text-shadow:0 1px 2px rgba(245,158,11,0.35);">★</span>';
      } else {
        html += '<span class="m-star is-empty" style="color:#FCD34D;opacity:0.42;">★</span>';
      }
    }
    html += '</span>';
    return html;
  }

  function openQuestionModal(opts) {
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
    const curIdx = WorldApp.state.get().stageIndex || 0;
    const daily = WorldApp.state.getDailyMountainClears();
    const savedDungeon = opts.savedDungeon || null;
    const onSelectStage = opts.onSelectStage || function () {};
    const onResumeDungeon = opts.onResumeDungeon || function () {};
    const onClose = opts.onClose || function () {};

    const cardsHtml = [];
    for (let i = 0; i < stages.length; i++) {
      const st = stages[i];
      const prog = WorldApp.state.getMountainProgress(grade, i);
      const isCurrent = i === curIdx;
      const recHtml = prog.bestRecordSec != null
        ? '<span class="m-stage-rec">⏱️ ' + prog.bestRecordSec.toFixed(2) + '초</span>'
        : '';
      const bestStarHtml = prog.stars > 0
        ? (renderStarIcons(prog.stars, 5) + ' <span class="m-stage-star-txt">최고 ' + prog.stars + '/5</span>')
        : '<span class="m-stage-star-txt" style="opacity:0.65;">자유 선택 가능</span>';

      cardsHtml.push(
        '<button type="button" class="m-stage-card' + (isCurrent ? ' is-current' : '') + (prog.stars >= 5 ? ' is-mastered' : '') + '" data-stage-idx="' + i + '">' +
          '<div class="m-stage-card-left">' +
            '<div class="m-stage-no">' + st.stageNo + '단계' + (isCurrent ? ' · 현재' : '') + '</div>' +
            '<div class="m-stage-name">' + escHtml(st.name) + ' <span class="m-stage-style">' + escHtml(st.styleLabel) + '</span></div>' +
            '<div class="m-stage-meta">' + bestStarHtml + recHtml + '</div>' +
          '</div>' +
          '<div class="m-stage-go">등반 ▶</div>' +
        '</button>'
      );
    }

    const resumeHtml = (savedDungeon && savedDungeon.grade === grade && Array.isArray(savedDungeon.questions) && savedDungeon.questions.length > 0)
      ? '<button type="button" class="w-primary-btn is-green" id="m-resume-btn" style="width:100%;margin-bottom:10px;">▶ 진행 중인 산 던전 이어하기 (' + Object.keys(savedDungeon.solvedMap || {}).length + '/' + savedDungeon.questions.length + ')</button>'
      : '';

    const peakText = daily.count < 3
      ? '🎁 오늘 보상 상자 ' + daily.count + ' / 3회 (완주 시 상자 지급 · 만점 2개!)'
      : '⚡ 오늘 상자 보상 3회 완료 (' + daily.count + '회차 진행 · 별과 캐쉬는 계속 지급!)';

    root.innerHTML =
      '<div class="w-backdrop">' +
        '<div class="w-modal m-select-modal" role="dialog" aria-modal="true" aria-label="산 던전 단계 선택">' +
          '<div class="w-modal-head">' +
            '<h2 class="w-modal-title">⛰️ 산 던전 · ' + grade + '학년 연산 단계 (' + stages.length + '단계)</h2>' +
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
    let boardGrade = opts.grade === 2 ? 2 : 1;
    const onChallenge = opts.onChallenge || function () {};
    const onClose = opts.onClose || function () {};

    function drawBoard() {
      const stages = WorldApp.stages.getStages(boardGrade);
      const rowsHtml = stages.map(function (st, i) {
        const prog = WorldApp.state.getMountainProgress(boardGrade, i);
        const recBadge = prog.bestRecordSec != null
          ? '<span class="ta-rec-badge has-rec">⏱️ ' + prog.bestRecordSec.toFixed(2) + '초</span>'
          : '<span class="ta-rec-badge no-rec">기록 없음</span>';

        return (
          '<button type="button" class="m-stage-card ta-board-row" data-ta-idx="' + i + '">' +
            '<div class="m-stage-card-left">' +
              '<div class="m-stage-no">' + st.stageNo + '단계' + (prog.stars >= 5 ? ' 👑' : '') + '</div>' +
              '<div class="m-stage-name">' + escHtml(st.name) + ' <span class="m-stage-style">' + escHtml(st.styleLabel) + '</span></div>' +
              '<div class="m-stage-meta">' + recBadge + '</div>' +
            '</div>' +
            '<div class="m-stage-go is-gold">⚡ 도전</div>' +
          '</button>'
        );
      });

      root.innerHTML =
        '<div class="w-backdrop">' +
          '<div class="w-modal m-select-modal" role="dialog" aria-modal="true" aria-label="신기록 도전 게시판">' +
            '<div class="w-modal-head ta-board-head">' +
              '<h2 class="w-modal-title">🏆 신기록 도전 게시판 · ' + boardGrade + '학년 (' + stages.length + '단계)</h2>' +
              '<button type="button" class="w-modal-close" id="ta-board-close">✕</button>' +
            '</div>' +
            '<div class="w-modal-body m-select-body">' +
              '<div class="grade-switch-row" style="margin-bottom:8px;">' +
                '<button type="button" class="grade-choice-btn' + (boardGrade === 1 ? ' active' : '') + '" data-ta-grade="1">1학년 전체 (33단계)</button>' +
                '<button type="button" class="grade-choice-btn' + (boardGrade === 2 ? ' active' : '') + '" data-ta-grade="2">2학년 전체 (54단계)</button>' +
              '</div>' +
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

      root.querySelectorAll('[data-ta-grade]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          const nextG = Number(btn.getAttribute('data-ta-grade'));
          if (nextG !== boardGrade) {
            boardGrade = nextG;
            drawBoard();
          }
        });
      });

      document.getElementById('ta-board-list').addEventListener('click', function (e) {
        const btn = e.target.closest('[data-ta-idx]');
        if (!btn) return;
        const idx = Number(btn.getAttribute('data-ta-idx'));
        root.innerHTML = '';
        onChallenge(idx, boardGrade);
      });
    }

    drawBoard();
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
      if (/^\d$/.test(k) && typed.length < 5) {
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
    openDesertQuestionModal: openDesertQuestionModal,
    openDesertClearModal: openDesertClearModal,
    openMountainStageSelectModal: openMountainStageSelectModal,
    openRecordBoardModal: openRecordBoardModal,
    openTimeAttackModal: openTimeAttackModal
  };
})(window);
