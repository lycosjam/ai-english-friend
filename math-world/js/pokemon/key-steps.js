/* =========================================================
   js/pokemon/key-steps.js · 포켓몬 영단어 열쇠 모달 (1스텝 음파 · 5스텝 한글 뜻 · 3스텝 따라쓰기)
   - 기존 js/pokemon-battle.js에서 열쇠 단계 UI 분리
   ========================================================= */
import { getPathSpecForChar, sampleSvgPathNorm, drawSmoothSamples } from './letter-paths.js?v=20261207f';

const WorldApp = (window.WorldApp = window.WorldApp || {});

export function getDex() {
  return WorldApp.pokemonDex;
}

export function getModalRoot() {
  let el = document.getElementById('world-modal-root');
  if (!el) {
    el = document.createElement('div');
    el.id = 'world-modal-root';
    document.body.appendChild(el);
  }
  return el;
}

export function playSound(kind) {
  const mb = window.MathBank && window.MathBank.sound;
  const mr = window.MythRPG && window.MythRPG.audio;
  if (kind === 'ok') { if (mb) mb.playCorrect(); }
  else if (kind === 'bad') { if (mr) mr.playGentleWrong(); else if (mb) mb.playWrong(); }
  else if (kind === 'pop') { if (mb) mb.playPop(); }
  else if (kind === 'win') { if (mb) { mb.playVictory(); mb.burstConfetti(34); } }
  else if (kind === 'hit') { if (mr) mr.playAttack('slash'); else if (mb) mb.playPop(); }
}

export function bindTouchSpeak(container) {
  const dex = getDex();
  if (!container || !dex) return;
  container.querySelectorAll('[data-speak-en]').forEach((el) => {
    el.addEventListener('click', (e) => {
      e.stopPropagation();
      if (dex.isSpeaking && dex.isSpeaking()) return;
      dex.speakEnglish(el.getAttribute('data-speak-en'));
    });
  });
  container.querySelectorAll('[data-speak-ko]').forEach((el) => {
    el.addEventListener('click', (e) => {
      e.stopPropagation();
      if (dex.isSpeaking && dex.isSpeaking()) return;
      dex.speakKorean(el.getAttribute('data-speak-ko'));
    });
  });
}

/* ===================== 1. 열쇠 1 — 1스텝 (음파 2회 듣기 → 터치 공개 → 영단어·한글뜻 모두 터치 확인) ===================== */
export function openKeyStep1Modal(wordObj, callbacks = {}) {
  const dex = getDex();
  const onDone = callbacks.onDone || (() => {});
  const onCancel = callbacks.onCancel || (() => {});
  const root = getModalRoot();
  const cleanEn = dex.cleanWordText(wordObj.word);

  let audioDone = false;
  let revealed = false;
  let touchedEn = false;
  let touchedKo = false;
  let closed = false;

  root.innerHTML =
    '<div class="w-backdrop">' +
      '<div class="w-modal pk-step-modal" role="dialog" aria-modal="true" aria-label="1스텝 음파 듣기">' +
        '<div class="w-modal-head pk-modal-head">' +
          '<h2 class="w-modal-title">🔑 열쇠 1 · 1스텝 음파 듣기</h2>' +
          '<button type="button" class="w-close-btn" id="pk-s1-close">✕</button>' +
        '</div>' +
        '<div class="w-modal-body pk-step-body">' +
          '<div class="pk-wave-box" id="pk-wave-box">' +
            '<div class="pk-wave-bars is-playing" id="pk-wave-bars">' +
              '<span></span><span></span><span></span><span></span><span></span><span></span><span></span><span></span><span></span>' +
            '</div>' +
            '<div class="pk-wave-status" id="pk-wave-status">🎧 원어민 발음을 2번 귀 기울여 들어 보자! (1/2)</div>' +
          '</div>' +
          '<button type="button" class="pk-step1-tap-area is-hidden" id="pk-s1-tap">' +
            '<span class="pk-tap-hand">👆</span>' +
            '<span class="pk-tap-txt">화면을 터치해서 그림과 단어를 확인해 보자!</span>' +
          '</button>' +
          '<div class="pk-reveal-card is-hidden" id="pk-s1-reveal">' +
            '<img class="pk-sticker-img" id="pk-s1-img" alt="' + cleanEn + '" />' +
            '<button type="button" class="pk-big-word-btn" id="pk-s1-en-btn">' +
              '<span>' + cleanEn + '</span>' +
              '<span class="pk-touched-badge" id="pk-s1-en-chk">터치</span>' +
            '</button>' +
            '<button type="button" class="pk-big-mean-btn" id="pk-s1-ko-btn">' +
              '<span>' + wordObj.meaning + '</span>' +
              '<span class="pk-touched-badge" id="pk-s1-ko-chk">터치</span>' +
            '</button>' +
          '</div>' +
          '<div class="pk-step-footer">' +
            '<button type="button" class="w-primary-btn is-green" id="pk-s1-ok" style="flex:1;" disabled>🔑 열쇠 받기! (+5캐쉬)</button>' +
          '</div>' +
        '</div>' +
      '</div>' +
    '</div>';

  const imgEl = document.getElementById('pk-s1-img');
  if (imgEl) dex.setStickerImg(imgEl, wordObj);

  const waveBox = document.getElementById('pk-wave-box');
  const bars = document.getElementById('pk-wave-bars');
  const statusEl = document.getElementById('pk-wave-status');
  const tapArea = document.getElementById('pk-s1-tap');
  const revealEl = document.getElementById('pk-s1-reveal');
  const enBtn = document.getElementById('pk-s1-en-btn');
  const koBtn = document.getElementById('pk-s1-ko-btn');
  const enChk = document.getElementById('pk-s1-en-chk');
  const koChk = document.getElementById('pk-s1-ko-chk');
  const okBtn = document.getElementById('pk-s1-ok');

  function updateUnlockState() {
    if (touchedEn && touchedKo) {
      if (okBtn) okBtn.disabled = false;
      if (statusEl) statusEl.textContent = '✨ 영어와 한글을 모두 확인했어! 열쇠를 받아 보자!';
    } else if (revealed) {
      if (statusEl) statusEl.textContent = '👆 영어와 한글 뜻을 하나씩 눌러 소리를 들어 보자!';
    }
  }

  dex.speakSequence([
    {
      text: cleanEn,
      lang: 'en',
      pauseMs: 420,
      onStart: () => {
        if (closed) return;
        if (bars) bars.classList.add('is-playing');
        if (statusEl) statusEl.textContent = '🎧 원어민 발음을 귀 기울여 들어 보자! (1/2)';
      }
    },
    {
      text: cleanEn,
      lang: 'en',
      pauseMs: 0,
      onStart: () => {
        if (closed) return;
        if (statusEl) statusEl.textContent = '🎧 한 번 더 잘 들어 보자! (2/2)';
      }
    }
  ], () => {
    if (closed) return;
    audioDone = true;
    if (bars) bars.classList.remove('is-playing');
    if (statusEl) statusEl.textContent = '✨ 소리가 끝났어! 아래 화면을 터치해 봐!';
    if (tapArea) tapArea.classList.remove('is-hidden');
  });

  if (tapArea) {
    tapArea.addEventListener('click', () => {
      if (!audioDone || revealed || (dex.isSpeaking && dex.isSpeaking())) return;
      revealed = true;
      playSound('pop');
      tapArea.classList.add('is-hidden');
      if (waveBox) waveBox.classList.add('is-compact');
      if (revealEl) revealEl.classList.remove('is-hidden');
      updateUnlockState();
    });
  }

  if (enBtn) {
    enBtn.addEventListener('click', () => {
      if (dex.isSpeaking && dex.isSpeaking()) return;
      touchedEn = true;
      enBtn.classList.add('is-touched');
      if (enChk) enChk.textContent = '✓';
      dex.speakEnglish(cleanEn, () => {
        if (!closed) updateUnlockState();
      });
    });
  }

  if (koBtn) {
    koBtn.addEventListener('click', () => {
      if (dex.isSpeaking && dex.isSpeaking()) return;
      touchedKo = true;
      koBtn.classList.add('is-touched');
      if (koChk) koChk.textContent = '✓';
      dex.speakKorean(wordObj.meaning, () => {
        if (!closed) updateUnlockState();
      });
    });
  }

  okBtn.addEventListener('click', () => {
    if (!touchedEn || !touchedKo || (dex.isSpeaking && dex.isSpeaking())) return;
    closed = true;
    if (dex.stopSpeech) dex.stopSpeech();
    playSound('ok');
    root.innerHTML = '';
    onDone();
  });

  document.getElementById('pk-s1-close').addEventListener('click', () => {
    closed = true;
    if (dex.stopSpeech) dex.stopSpeech();
    root.innerHTML = '';
    onCancel();
  });
}

/* ===================== 2. 열쇠 2 & 외곽 열쇠 — 5스텝 (한글 뜻 4지선다 + 확인 버튼 제출) ===================== */
export function openKeyStep5Modal(wordObj, opts = {}) {
  const dex = getDex();
  const title = opts.title || '🔑 열쇠 2 · 5스텝 한글 뜻 맞히기';
  const onDone = opts.onDone || (() => {});
  const onCancel = opts.onCancel || (() => {});
  const root = getModalRoot();
  const cleanEn = dex.cleanWordText(wordObj.word);
  const choices = dex.buildStep5Choices(wordObj);
  let locked = false;
  let selectedIdx = null;

  root.innerHTML =
    '<div class="w-backdrop">' +
      '<div class="w-modal pk-step-modal" role="dialog" aria-modal="true" aria-label="5스텝 한글 뜻 4지선다">' +
        '<div class="w-modal-head pk-modal-head">' +
          '<h2 class="w-modal-title">' + title + '</h2>' +
          '<button type="button" class="w-close-btn" id="pk-s5-close">✕</button>' +
        '</div>' +
        '<div class="w-modal-body pk-step-body">' +
          '<div class="pk-s5-prompt">' +
            '<button type="button" class="pk-big-word-btn" data-speak-en="' + cleanEn + '">' + cleanEn + '</button>' +
          '</div>' +
          '<div class="pk-feedback" id="pk-s5-fb"></div>' +
          '<div class="pk-choice-grid">' +
            choices.map((c, idx) => (
              '<button type="button" class="pk-choice-btn" data-cidx="' + idx + '">' + c.meaning + '</button>'
            )).join('') +
          '</div>' +
          '<div class="pk-step-footer">' +
            '<button type="button" class="w-primary-btn is-green pk-confirm-btn" id="pk-s5-submit" disabled>확인</button>' +
          '</div>' +
        '</div>' +
      '</div>' +
    '</div>';

  bindTouchSpeak(root);
  dex.speakEnglish(cleanEn);

  const submitBtn = document.getElementById('pk-s5-submit');
  const choiceBtns = Array.from(root.querySelectorAll('[data-cidx]'));

  choiceBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      if (locked || btn.disabled || (dex.isSpeaking && dex.isSpeaking())) return;
      const idx = Number(btn.getAttribute('data-cidx'));
      selectedIdx = idx;
      choiceBtns.forEach((b) => b.classList.toggle('is-selected', b === btn));
      if (submitBtn) submitBtn.disabled = false;
      playSound('pop');
      dex.speakKorean(choices[idx].meaning);
    });
  });

  if (submitBtn) {
    submitBtn.addEventListener('click', () => {
      if (locked || selectedIdx === null || (dex.isSpeaking && dex.isSpeaking())) return;
      const pick = choices[selectedIdx];
      const btn = choiceBtns[selectedIdx];
      const fb = document.getElementById('pk-s5-fb');
      if (pick.isCorrect) {
        locked = true;
        if (btn) {
          btn.classList.remove('is-selected');
          btn.classList.add('is-correct');
        }
        submitBtn.disabled = true;
        if (fb) {
          fb.className = 'pk-feedback is-ok';
          fb.textContent = '⭕ 정답! "' + cleanEn + '" = ' + wordObj.meaning + ' (+5캐쉬!)';
        }
        playSound('ok');
        setTimeout(() => {
          if (dex.stopSpeech) dex.stopSpeech();
          root.innerHTML = '';
          onDone();
        }, 700);
      } else {
        if (btn) {
          btn.classList.remove('is-selected');
          btn.classList.add('is-wrong');
          btn.disabled = true;
        }
        selectedIdx = null;
        submitBtn.disabled = true;
        if (fb) {
          fb.className = 'pk-feedback is-bad';
          fb.textContent = '앗, 다시 생각해 볼까? 다른 뜻을 골라 확인을 눌러 봐!';
        }
        playSound('bad');
      }
    });
  }

  document.getElementById('pk-s5-close').addEventListener('click', () => {
    if (dex.stopSpeech) dex.stopSpeech();
    root.innerHTML = '';
    onCancel();
  });
}

/* ===================== 3. 열쇠 3 — 3스텝 (부드러운 SVG 베지어 알파벳 따라쓰기) ===================== */
export function openKeyStep3TraceModal(wordObj, callbacks = {}) {
  const dex = getDex();
  const onDone = callbacks.onDone || (() => {});
  const onCancel = callbacks.onCancel || (() => {});
  const root = getModalRoot();
  const cleanEn = dex.cleanWordText(wordObj.word);
  const letters = [...cleanEn].filter((c) => /[a-zA-Z]/.test(c));
  if (!letters.length) letters.push('a');

  let letterIdx = 0;
  let strokeIdx = 0;
  let progressIdx = 0;
  let drawing = false;
  let activePid = null;
  let starPopTimer = null;

  root.innerHTML =
    '<div class="w-backdrop">' +
      '<div class="w-modal pk-trace-modal" role="dialog" aria-modal="true" aria-label="3스텝 알파벳 따라쓰기">' +
        '<div class="w-modal-head pk-modal-head">' +
          '<h2 class="w-modal-title">🔑 열쇠 3 · 3스텝 따라쓰기</h2>' +
          '<button type="button" class="w-close-btn" id="pk-s3-close">✕</button>' +
        '</div>' +
        '<div class="w-modal-body pk-trace-body">' +
          '<div class="pk-trace-word-strip">' +
            '<div class="pk-trace-letters" id="pk-trace-letters" data-speak-en="' + cleanEn + '" title="누르면 영어 발음 재생"></div>' +
            '<div class="pk-trace-meta-row">' +
              '<button type="button" class="pk-trace-mean-chip" data-speak-ko="' + wordObj.meaning + '">' + wordObj.meaning + '</button>' +
            '</div>' +
          '</div>' +
          '<div class="pk-trace-pad-wrap">' +
            '<canvas id="pk-trace-canvas" width="240" height="240"></canvas>' +
            '<div class="pk-trace-star-fx is-hidden" id="pk-trace-star">⭐ 참 잘했어!</div>' +
          '</div>' +
          '<div class="pk-trace-guide" id="pk-trace-guide">🟡 노란 점에서 부드러운 회색 길을 따라 그어 보자!</div>' +
        '</div>' +
      '</div>' +
    '</div>';

  bindTouchSpeak(root);
  dex.speakEnglish(cleanEn);

  const canvas = document.getElementById('pk-trace-canvas');
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const CSS_SIZE = 236;
  canvas.width = Math.round(CSS_SIZE * dpr);
  canvas.height = Math.round(CSS_SIZE * dpr);
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const guideEl = document.getElementById('pk-trace-guide');
  const lettersEl = document.getElementById('pk-trace-letters');
  const starEl = document.getElementById('pk-trace-star');

  function renderWordStrip() {
    lettersEl.innerHTML = letters.map((ch, idx) => {
      const cls = idx < letterIdx ? 'is-done' : (idx === letterIdx ? 'is-current' : 'is-todo');
      return '<span class="pk-tl-char ' + cls + '">' + ch + '</span>';
    }).join('');
  }

  let curSamples = [];
  let allStrokeSamples = [];

  function loadCurrentStroke() {
    const ch = letters[letterIdx];
    const pathSpecs = getPathSpecForChar(ch);
    allStrokeSamples = pathSpecs.map((d) => sampleSvgPathNorm(d, 48));
    curSamples = allStrokeSamples[strokeIdx] || allStrokeSamples[0];
    progressIdx = 0;
    renderWordStrip();
    redrawCanvas();
  }

  function redrawCanvas() {
    const W = CSS_SIZE;
    const H = CSS_SIZE;
    ctx.clearRect(0, 0, W, H);

    ctx.fillStyle = '#FFFDF7';
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = '#CBD5E1';
    ctx.lineWidth = 1.4;
    ctx.setLineDash([6, 6]);
    ctx.beginPath();
    ctx.moveTo(W / 2, 10); ctx.lineTo(W / 2, H - 10);
    ctx.moveTo(10, H / 2); ctx.lineTo(W - 10, H / 2);
    ctx.stroke();
    ctx.setLineDash([]);

    const ch = letters[letterIdx];
    ctx.save();
    ctx.fillStyle = 'rgba(148, 163, 184, 0.14)';
    ctx.font = '800 172px "Noto Sans KR", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(ch, W / 2, H / 2 + 8);
    ctx.restore();

    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    for (let i = 0; i < strokeIdx; i++) {
      ctx.strokeStyle = '#EC4899';
      ctx.lineWidth = 17;
      drawSmoothSamples(ctx, allStrokeSamples[i], W, H);
    }

    ctx.strokeStyle = '#CBD5E1';
    ctx.lineWidth = 22;
    drawSmoothSamples(ctx, curSamples, W, H);

    if (progressIdx > 0) {
      ctx.strokeStyle = '#EC4899';
      ctx.lineWidth = 17;
      drawSmoothSamples(ctx, curSamples, W, H, progressIdx);
    }

    const dotPt = curSamples[Math.min(progressIdx, curSamples.length - 1)];
    if (dotPt) {
      ctx.fillStyle = 'rgba(250, 204, 21, 0.35)';
      ctx.beginPath();
      ctx.arc(dotPt[0] * W, dotPt[1] * H, 19, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#FACC15';
      ctx.strokeStyle = '#D97706';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(dotPt[0] * W, dotPt[1] * H, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  }

  function showStarPraise(msg) {
    if (!starEl) return;
    starEl.textContent = msg;
    starEl.classList.remove('is-hidden');
    clearTimeout(starPopTimer);
    starPopTimer = setTimeout(() => {
      starEl.classList.add('is-hidden');
    }, 680);
  }

  function getNormPos(e) {
    const rect = canvas.getBoundingClientRect();
    return [
      (e.clientX - rect.left) / rect.width,
      (e.clientY - rect.top) / rect.height
    ];
  }

  function completeStroke() {
    drawing = false;
    activePid = null;
    playSound('pop');
    if (strokeIdx + 1 < allStrokeSamples.length) {
      strokeIdx += 1;
      showStarPraise('⭐ 잘했어! 다음 획!');
      loadCurrentStroke();
      return;
    }

    letterIdx += 1;
    strokeIdx = 0;
    if (letterIdx >= letters.length) {
      renderWordStrip();
      showStarPraise('🎉 완성! ' + cleanEn + ' (+5캐쉬!)');
      playSound('ok');
      dex.speakEnglish(cleanEn);
      setTimeout(() => {
        if (dex.stopSpeech) dex.stopSpeech();
        root.innerHTML = '';
        onDone();
      }, 820);
    } else {
      showStarPraise('⭐ 멋져! 다음 글자 "' + letters[letterIdx] + '"!');
      loadCurrentStroke();
    }
  }

  canvas.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    if (dex.isSpeaking && dex.isSpeaking()) return;
    const [nx, ny] = getNormPos(e);
    const startPt = curSamples[progressIdx] || curSamples[0];
    const d = Math.hypot(nx - startPt[0], ny - startPt[1]);
    if (d <= 0.22) {
      drawing = true;
      activePid = e.pointerId;
      canvas.setPointerCapture?.(e.pointerId);
      const span = Math.hypot(
        curSamples[0][0] - curSamples[curSamples.length - 1][0],
        curSamples[0][1] - curSamples[curSamples.length - 1][1]
      );
      if (curSamples.length <= 2 || span < 0.08) {
        progressIdx = curSamples.length - 1;
        redrawCanvas();
        completeStroke();
      }
    } else if (guideEl) {
      guideEl.textContent = '🟡 노란 동그라미에서 시작해 보자!';
    }
  });

  canvas.addEventListener('pointermove', (e) => {
    if (!drawing || e.pointerId !== activePid) return;
    e.preventDefault();
    const [nx, ny] = getNormPos(e);

    const lookAhead = Math.min(curSamples.length - 1, progressIdx + 10);
    let bestIdx = progressIdx;
    let bestD = Infinity;
    for (let i = progressIdx; i <= lookAhead; i++) {
      const d = Math.hypot(nx - curSamples[i][0], ny - curSamples[i][1]);
      if (d < bestD) { bestD = d; bestIdx = i; }
    }

    if (bestD > 0.24) {
      drawing = false;
      activePid = null;
      progressIdx = 0;
      if (guideEl) guideEl.textContent = '↩️ 회색 길 밖으로 나갔어! 노란 점에서 다시 천천히 그어 보자!';
      redrawCanvas();
      return;
    }

    if (bestIdx > progressIdx) {
      progressIdx = bestIdx;
      redrawCanvas();
      if (progressIdx >= curSamples.length - 2) {
        progressIdx = curSamples.length - 1;
        redrawCanvas();
        completeStroke();
      }
    }
  });

  const endDraw = (e) => {
    if (e.pointerId !== activePid) return;
    drawing = false;
    activePid = null;
    if (progressIdx < curSamples.length - 2) {
      progressIdx = 0;
      redrawCanvas();
    }
  };
  canvas.addEventListener('pointerup', endDraw);
  canvas.addEventListener('pointercancel', endDraw);

  loadCurrentStroke();

  document.getElementById('pk-s3-close').addEventListener('click', () => {
    clearTimeout(starPopTimer);
    if (dex.stopSpeech) dex.stopSpeech();
    root.innerHTML = '';
    onCancel();
  });
}
