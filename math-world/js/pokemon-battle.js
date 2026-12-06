/* =========================================================
   js/pokemon-battle.js · 포켓몬 영단어 열쇠(1·5·3스텝) & 3D 포켓몬볼 배틀(4·6스텝 + 크리티컬 피니시)
   - Three.js 3D 축구장 배틀 아레나 + 2.5D 커스텀 셰이더 빌보드 스탠드 (300종 무수정 지원)
   - 세로모드 알파벳 따라쓰기: 원래 영단어 전체가 캔버스 바로 위에 항상 고정 표시됨
   - 전역 터치 발음: 4스텝 제외 모든 화면에서 영단어 터치→원어민 발음, 한글 뜻 터치→한국어 음성
   ========================================================= */
import * as THREE from '../../math-myth-2/vendor/three.module.js';

const WorldApp = (window.WorldApp = window.WorldApp || {});

function getDex() {
  return WorldApp.pokemonDex;
}

function getModalRoot() {
  let el = document.getElementById('world-modal-root');
  if (!el) {
    el = document.createElement('div');
    el.id = 'world-modal-root';
    document.body.appendChild(el);
  }
  return el;
}

function playSound(kind) {
  const mb = window.MathBank && window.MathBank.sound;
  const mr = window.MythRPG && window.MythRPG.audio;
  if (kind === 'ok') { if (mb) mb.playCorrect(); }
  else if (kind === 'bad') { if (mr) mr.playGentleWrong(); else if (mb) mb.playWrong(); }
  else if (kind === 'pop') { if (mb) mb.playPop(); }
  else if (kind === 'win') { if (mb) { mb.playVictory(); mb.burstConfetti(34); } }
  else if (kind === 'hit') { if (mr) mr.playAttack('slash'); else if (mb) mb.playPop(); }
}

function bindTouchSpeak(container) {
  const dex = getDex();
  if (!container || !dex) return;
  container.querySelectorAll('[data-speak-en]').forEach((el) => {
    el.addEventListener('click', (e) => {
      e.stopPropagation();
      dex.speakEnglish(el.getAttribute('data-speak-en'));
    });
  });
  container.querySelectorAll('[data-speak-ko]').forEach((el) => {
    el.addEventListener('click', (e) => {
      e.stopPropagation();
      dex.speakKorean(el.getAttribute('data-speak-ko'));
    });
  });
}

/* ===================== 알파벳 A-Z / a-z 따라쓰기 획 경로 (0..1 정규화 좌표) ===================== */
const LETTER_STROKES = {
  a: [
    [[0.66, 0.36], [0.54, 0.28], [0.36, 0.34], [0.30, 0.52], [0.36, 0.72], [0.54, 0.76], [0.68, 0.64]],
    [[0.68, 0.30], [0.68, 0.78]]
  ],
  b: [
    [[0.32, 0.16], [0.32, 0.80]],
    [[0.32, 0.44], [0.52, 0.34], [0.68, 0.46], [0.68, 0.66], [0.52, 0.78], [0.32, 0.72]]
  ],
  c: [
    [[0.68, 0.36], [0.54, 0.28], [0.34, 0.38], [0.30, 0.54], [0.36, 0.72], [0.54, 0.78], [0.68, 0.68]]
  ],
  d: [
    [[0.66, 0.42], [0.50, 0.34], [0.32, 0.46], [0.32, 0.66], [0.50, 0.78], [0.66, 0.68]],
    [[0.66, 0.16], [0.66, 0.80]]
  ],
  e: [
    [[0.32, 0.54], [0.70, 0.54], [0.66, 0.36], [0.50, 0.28], [0.32, 0.40], [0.32, 0.66], [0.48, 0.78], [0.68, 0.72]]
  ],
  f: [
    [[0.64, 0.22], [0.52, 0.16], [0.42, 0.26], [0.42, 0.80]],
    [[0.28, 0.44], [0.62, 0.44]]
  ],
  g: [
    [[0.66, 0.36], [0.50, 0.28], [0.32, 0.40], [0.32, 0.60], [0.50, 0.68], [0.66, 0.58]],
    [[0.66, 0.32], [0.66, 0.78], [0.54, 0.88], [0.36, 0.84]]
  ],
  h: [
    [[0.32, 0.16], [0.32, 0.80]],
    [[0.32, 0.46], [0.48, 0.34], [0.64, 0.44], [0.66, 0.80]]
  ],
  i: [
    [[0.50, 0.36], [0.50, 0.78]],
    [[0.50, 0.20], [0.50, 0.25]]
  ],
  j: [
    [[0.56, 0.34], [0.56, 0.76], [0.46, 0.88], [0.32, 0.82]],
    [[0.56, 0.18], [0.56, 0.23]]
  ],
  k: [
    [[0.32, 0.16], [0.32, 0.80]],
    [[0.66, 0.36], [0.34, 0.56], [0.68, 0.80]]
  ],
  l: [
    [[0.50, 0.16], [0.50, 0.80]]
  ],
  m: [
    [[0.22, 0.36], [0.22, 0.78]],
    [[0.22, 0.44], [0.36, 0.34], [0.50, 0.44], [0.50, 0.78]],
    [[0.50, 0.44], [0.64, 0.34], [0.78, 0.44], [0.78, 0.78]]
  ],
  n: [
    [[0.32, 0.34], [0.32, 0.78]],
    [[0.32, 0.44], [0.50, 0.32], [0.68, 0.44], [0.68, 0.78]]
  ],
  o: [
    [[0.50, 0.30], [0.32, 0.40], [0.30, 0.56], [0.36, 0.72], [0.52, 0.78], [0.68, 0.68], [0.70, 0.50], [0.64, 0.36], [0.50, 0.30]]
  ],
  p: [
    [[0.34, 0.32], [0.34, 0.88]],
    [[0.34, 0.38], [0.54, 0.32], [0.68, 0.44], [0.66, 0.62], [0.50, 0.70], [0.34, 0.64]]
  ],
  q: [
    [[0.66, 0.38], [0.50, 0.30], [0.32, 0.42], [0.34, 0.62], [0.50, 0.70], [0.66, 0.62]],
    [[0.66, 0.32], [0.66, 0.88]]
  ],
  r: [
    [[0.36, 0.34], [0.36, 0.78]],
    [[0.36, 0.46], [0.50, 0.34], [0.68, 0.36]]
  ],
  s: [
    [[0.66, 0.36], [0.50, 0.28], [0.34, 0.38], [0.42, 0.52], [0.62, 0.60], [0.66, 0.72], [0.48, 0.78], [0.32, 0.70]]
  ],
  t: [
    [[0.48, 0.18], [0.48, 0.74], [0.58, 0.78]],
    [[0.32, 0.38], [0.66, 0.38]]
  ],
  u: [
    [[0.32, 0.34], [0.32, 0.66], [0.46, 0.78], [0.66, 0.68]],
    [[0.66, 0.34], [0.66, 0.78]]
  ],
  v: [
    [[0.28, 0.34], [0.50, 0.78], [0.72, 0.34]]
  ],
  w: [
    [[0.20, 0.34], [0.34, 0.78], [0.50, 0.46], [0.66, 0.78], [0.80, 0.34]]
  ],
  x: [
    [[0.30, 0.34], [0.70, 0.78]],
    [[0.70, 0.34], [0.30, 0.78]]
  ],
  y: [
    [[0.30, 0.34], [0.50, 0.64]],
    [[0.70, 0.34], [0.42, 0.86]]
  ],
  z: [
    [[0.30, 0.34], [0.70, 0.34], [0.30, 0.78], [0.70, 0.78]]
  ],
  I: [
    [[0.34, 0.20], [0.66, 0.20]],
    [[0.50, 0.20], [0.50, 0.80]],
    [[0.34, 0.80], [0.66, 0.80]]
  ]
};

function getStrokesForChar(ch) {
  if (LETTER_STROKES[ch]) return LETTER_STROKES[ch];
  const low = String(ch || 'a').toLowerCase();
  return LETTER_STROKES[low] || LETTER_STROKES.a;
}

/* ===================== 1. 열쇠 1 — 1스텝 (음파 듣기) ===================== */
export function openKeyStep1Modal(wordObj, callbacks = {}) {
  const dex = getDex();
  const onDone = callbacks.onDone || (() => {});
  const onCancel = callbacks.onCancel || (() => {});
  const root = getModalRoot();
  const cleanEn = dex.cleanWordText(wordObj.word);
  let revealed = false;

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
            '<div class="pk-wave-status" id="pk-wave-status">🎧 원어민 발음을 귀 기울여 들어 보자!</div>' +
          '</div>' +
          '<div class="pk-reveal-card is-hidden" id="pk-s1-reveal">' +
            '<img class="pk-sticker-img" id="pk-s1-img" alt="' + cleanEn + '" />' +
            '<button type="button" class="pk-big-word-btn" data-speak-en="' + cleanEn + '">' + cleanEn + ' 🔊</button>' +
            '<button type="button" class="pk-big-mean-btn" data-speak-ko="' + wordObj.meaning + '">' + wordObj.meaning + ' 🔊</button>' +
            (wordObj.phonics ? '<div class="pk-phonics-pill">🔤 ' + wordObj.phonics + '</div>' : '') +
            '<div class="pk-tts-tip">💡 영단어나 뜻을 누르면 소리가 다시 나와요!</div>' +
          '</div>' +
          '<div class="pk-step-footer">' +
            '<button type="button" class="w-primary-btn is-blue" id="pk-s1-replay" style="flex:0 0 auto;padding:12px 14px;">🔊 다시 듣기</button>' +
            '<button type="button" class="w-primary-btn is-green" id="pk-s1-ok" style="flex:1;" disabled>🔑 확인하고 열쇠 받기! (+5캐쉬)</button>' +
          '</div>' +
        '</div>' +
      '</div>' +
    '</div>';

  const imgEl = document.getElementById('pk-s1-img');
  if (imgEl) dex.setStickerImg(imgEl, wordObj);
  bindTouchSpeak(root);

  const revealCard = () => {
    if (revealed) return;
    revealed = true;
    const bars = document.getElementById('pk-wave-bars');
    const st = document.getElementById('pk-wave-status');
    const rev = document.getElementById('pk-s1-reveal');
    const okBtn = document.getElementById('pk-s1-ok');
    if (bars) bars.classList.remove('is-playing');
    if (st) st.textContent = '✨ 소리가 끝났어! 그림과 뜻을 확인해 보자!';
    if (rev) rev.classList.remove('is-hidden');
    if (okBtn) okBtn.disabled = false;
  };

  const playWave = () => {
    const bars = document.getElementById('pk-wave-bars');
    if (bars) bars.classList.add('is-playing');
    dex.speakEnglish(cleanEn, () => {
      if (bars) bars.classList.remove('is-playing');
      revealCard();
    });
  };

  playWave();

  document.getElementById('pk-s1-replay').addEventListener('click', playWave);
  document.getElementById('pk-s1-ok').addEventListener('click', () => {
    playSound('ok');
    root.innerHTML = '';
    onDone();
  });
  document.getElementById('pk-s1-close').addEventListener('click', () => {
    root.innerHTML = '';
    onCancel();
  });
}

/* ===================== 2. 열쇠 2 & 외곽 열쇠 — 5스텝 (한글 뜻 4지선다) ===================== */
export function openKeyStep5Modal(wordObj, opts = {}) {
  const dex = getDex();
  const title = opts.title || '🔑 열쇠 2 · 5스텝 한글 뜻 맞히기';
  const onDone = opts.onDone || (() => {});
  const onCancel = opts.onCancel || (() => {});
  const root = getModalRoot();
  const cleanEn = dex.cleanWordText(wordObj.word);
  const choices = dex.buildStep5Choices(wordObj);
  let locked = false;

  root.innerHTML =
    '<div class="w-backdrop">' +
      '<div class="w-modal pk-step-modal" role="dialog" aria-modal="true" aria-label="5스텝 한글 뜻 4지선다">' +
        '<div class="w-modal-head pk-modal-head">' +
          '<h2 class="w-modal-title">' + title + '</h2>' +
          '<button type="button" class="w-close-btn" id="pk-s5-close">✕</button>' +
        '</div>' +
        '<div class="w-modal-body pk-step-body">' +
          '<div class="pk-s5-prompt">' +
            '<button type="button" class="pk-big-word-btn" data-speak-en="' + cleanEn + '">' + cleanEn + ' 🔊</button>' +
            '<div class="pk-tts-tip">이 영단어의 한글 뜻은 무엇일까? (단어를 누르면 발음이 나와요!)</div>' +
          '</div>' +
          '<div class="pk-feedback" id="pk-s5-fb"></div>' +
          '<div class="pk-choice-grid">' +
            choices.map((c, idx) => (
              '<button type="button" class="pk-choice-btn" data-cidx="' + idx + '">' + c.meaning + '</button>'
            )).join('') +
          '</div>' +
        '</div>' +
      '</div>' +
    '</div>';

  bindTouchSpeak(root);
  dex.speakEnglish(cleanEn);

  root.querySelectorAll('[data-cidx]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (locked) return;
      const idx = Number(btn.getAttribute('data-cidx'));
      const pick = choices[idx];
      const fb = document.getElementById('pk-s5-fb');
      dex.speakKorean(pick.meaning);
      if (pick.isCorrect) {
        locked = true;
        btn.classList.add('is-correct');
        if (fb) {
          fb.className = 'pk-feedback is-ok';
          fb.textContent = '⭕ 정답! "' + cleanEn + '" = ' + wordObj.meaning + ' (+5캐쉬!)';
        }
        playSound('ok');
        setTimeout(() => {
          root.innerHTML = '';
          onDone();
        }, 720);
      } else {
        btn.classList.add('is-wrong');
        btn.disabled = true;
        if (fb) {
          fb.className = 'pk-feedback is-bad';
          fb.textContent = '앗, 다시 생각해 볼까? 단어를 눌러 소리를 들어 봐!';
        }
        playSound('bad');
      }
    });
  });

  document.getElementById('pk-s5-close').addEventListener('click', () => {
    root.innerHTML = '';
    onCancel();
  });
}

/* ===================== 3. 열쇠 3 — 3스텝 (알파벳 따라쓰기 · 원래 글자 상시 시야 고정!) ===================== */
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
  let userTrail = [];
  let starPopTimer = null;

  root.innerHTML =
    '<div class="w-backdrop">' +
      '<div class="w-modal pk-trace-modal" role="dialog" aria-modal="true" aria-label="3스텝 알파벳 따라쓰기">' +
        '<div class="w-modal-head pk-modal-head">' +
          '<h2 class="w-modal-title">🔑 열쇠 3 · 3스텝 따라쓰기</h2>' +
          '<button type="button" class="w-close-btn" id="pk-s3-close">✕</button>' +
        '</div>' +
        '<div class="w-modal-body pk-trace-body">' +
          // ★ 핵심 UX: 원래 영단어 전체와 한글 뜻이 캔버스 바로 위 시야에 항상 고정 표시!
          '<div class="pk-trace-word-strip">' +
            '<div class="pk-trace-letters" id="pk-trace-letters" data-speak-en="' + cleanEn + '" title="누르면 영어 발음 재생"></div>' +
            '<div class="pk-trace-meta-row">' +
              '<button type="button" class="pk-trace-mean-chip" data-speak-ko="' + wordObj.meaning + '">💬 ' + wordObj.meaning + ' 🔊</button>' +
              '<button type="button" class="pk-trace-speak-chip" data-speak-en="' + cleanEn + '">🔊 단어 듣기</button>' +
            '</div>' +
          '</div>' +
          '<div class="pk-trace-pad-wrap">' +
            '<canvas id="pk-trace-canvas" width="240" height="240"></canvas>' +
            '<div class="pk-trace-star-fx is-hidden" id="pk-trace-star">⭐ 참 잘했어!</div>' +
          '</div>' +
          '<div class="pk-trace-guide" id="pk-trace-guide">🟡 노란 점에서 회색 길을 따라 분홍 선으로 그어 보자!</div>' +
        '</div>' +
      '</div>' +
    '</div>';

  bindTouchSpeak(root);
  dex.speakEnglish(cleanEn);

  const canvas = document.getElementById('pk-trace-canvas');
  const ctx = canvas.getContext('2d');
  const guideEl = document.getElementById('pk-trace-guide');
  const lettersEl = document.getElementById('pk-trace-letters');
  const starEl = document.getElementById('pk-trace-star');

  function renderWordStrip() {
    lettersEl.innerHTML = letters.map((ch, idx) => {
      const cls = idx < letterIdx ? 'is-done' : (idx === letterIdx ? 'is-current' : 'is-todo');
      return '<span class="pk-tl-char ' + cls + '">' + ch + '</span>';
    }).join('');
  }

  /* 정규화 경로를 촘촘한 샘플 포인트로 보간 */
  function samplePolyline(pts, stepCount = 32) {
    if (pts.length < 2) return pts.slice();
    const out = [];
    let totalLen = 0;
    const segLens = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]);
      segLens.push(l);
      totalLen += l;
    }
    if (totalLen < 0.001) return [pts[0], pts[pts.length - 1]];
    for (let s = 0; s <= stepCount; s++) {
      let target = (s / stepCount) * totalLen;
      let acc = 0;
      for (let i = 0; i < segLens.length; i++) {
        if (acc + segLens[i] >= target || i === segLens.length - 1) {
          const frac = segLens[i] > 0 ? Math.max(0, Math.min(1, (target - acc) / segLens[i])) : 0;
          out.push([
            pts[i][0] + (pts[i + 1][0] - pts[i][0]) * frac,
            pts[i][1] + (pts[i + 1][1] - pts[i][1]) * frac
          ]);
          break;
        }
        acc += segLens[i];
      }
    }
    return out;
  }

  let curSamples = [];

  function loadCurrentStroke() {
    const ch = letters[letterIdx];
    const strokes = getStrokesForChar(ch);
    const rawPts = strokes[strokeIdx] || strokes[0];
    curSamples = samplePolyline(rawPts, 30);
    progressIdx = 0;
    userTrail = [];
    renderWordStrip();
    redrawCanvas();
  }

  function redrawCanvas() {
    const W = canvas.width;
    const H = canvas.height;
    ctx.clearRect(0, 0, W, H);

    // 1) 4분할 점선 가이드 격자
    ctx.fillStyle = '#FFFDF7';
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = '#CBD5E1';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([6, 6]);
    ctx.beginPath();
    ctx.moveTo(W / 2, 10); ctx.lineTo(W / 2, H - 10);
    ctx.moveTo(10, H / 2); ctx.lineTo(W - 10, H / 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // 2) 현재 글자 연한 워터마크 (모양 전체 인지 보조)
    const ch = letters[letterIdx];
    ctx.save();
    ctx.fillStyle = 'rgba(148, 163, 184, 0.16)';
    ctx.font = '800 176px "Noto Sans KR", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(ch, W / 2, H / 2 + 8);
    ctx.restore();

    const strokes = getStrokesForChar(ch);

    // 3) 이미 완성한 이전 획 (선명한 핑크색)
    for (let i = 0; i < strokeIdx; i++) {
      const pts = strokes[i];
      ctx.strokeStyle = '#EC4899';
      ctx.lineWidth = 18;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      pts.forEach((p, idx) => {
        if (idx === 0) ctx.moveTo(p[0] * W, p[1] * H);
        else ctx.lineTo(p[0] * W, p[1] * H);
      });
      ctx.stroke();
    }

    // 4) 현재 획 회색 트랙 가이드
    const curPts = strokes[strokeIdx] || strokes[0];
    ctx.strokeStyle = '#CBD5E1';
    ctx.lineWidth = 22;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    curPts.forEach((p, idx) => {
      if (idx === 0) ctx.moveTo(p[0] * W, p[1] * H);
      else ctx.lineTo(p[0] * W, p[1] * H);
    });
    ctx.stroke();

    // 5) 따라 그린 핑크색 선
    if (progressIdx > 0 || userTrail.length > 1) {
      ctx.strokeStyle = '#EC4899';
      ctx.lineWidth = 18;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      for (let i = 0; i <= progressIdx && i < curSamples.length; i++) {
        const p = curSamples[i];
        if (i === 0) ctx.moveTo(p[0] * W, p[1] * H);
        else ctx.lineTo(p[0] * W, p[1] * H);
      }
      ctx.stroke();
    }

    // 6) 노란 시작점 (현재 따라갈 목표 지점 강조)
    const dotPt = curSamples[Math.min(progressIdx, curSamples.length - 1)];
    if (dotPt) {
      ctx.fillStyle = 'rgba(250, 204, 21, 0.35)';
      ctx.beginPath();
      ctx.arc(dotPt[0] * W, dotPt[1] * H, 20, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#FACC15';
      ctx.strokeStyle = '#D97706';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(dotPt[0] * W, dotPt[1] * H, 12, 0, Math.PI * 2);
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
    const ch = letters[letterIdx];
    const strokes = getStrokesForChar(ch);
    if (strokeIdx + 1 < strokes.length) {
      strokeIdx += 1;
      showStarPraise('⭐ 잘했어! 다음 획!');
      loadCurrentStroke();
      return;
    }

    // 글자 1개 완성!
    letterIdx += 1;
    strokeIdx = 0;
    if (letterIdx >= letters.length) {
      renderWordStrip();
      showStarPraise('🎉 완성! ' + cleanEn + ' (+5캐쉬!)');
      playSound('ok');
      dex.speakEnglish(cleanEn);
      setTimeout(() => {
        root.innerHTML = '';
        onDone();
      }, 800);
    } else {
      showStarPraise('⭐ 멋져! 다음 글자 "' + letters[letterIdx] + '"!');
      loadCurrentStroke();
    }
  }

  canvas.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    const [nx, ny] = getNormPos(e);
    const startPt = curSamples[progressIdx] || curSamples[0];
    const d = Math.hypot(nx - startPt[0], ny - startPt[1]);
    if (d <= 0.22) {
      drawing = true;
      activePid = e.pointerId;
      canvas.setPointerCapture?.(e.pointerId);
      if (curSamples.length <= 2 || Math.hypot(curSamples[0][0] - curSamples[curSamples.length - 1][0], curSamples[0][1] - curSamples[curSamples.length - 1][1]) < 0.08) {
        // 점 찍기(i, j의 점)는 터치만으로 즉시 완성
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

    // 현재 진행 위치 앞쪽 몇 칸 안에서 가장 가까운 포인트 탐색
    const lookAhead = Math.min(curSamples.length - 1, progressIdx + 6);
    let bestIdx = progressIdx;
    let bestD = Infinity;
    for (let i = progressIdx; i <= lookAhead; i++) {
      const d = Math.hypot(nx - curSamples[i][0], ny - curSamples[i][1]);
      if (d < bestD) { bestD = d; bestIdx = i; }
    }

    if (bestD > 0.24) {
      // 획 이탈 시 부드럽게 시작점 복귀
      drawing = false;
      activePid = null;
      progressIdx = 0;
      userTrail = [];
      if (guideEl) guideEl.textContent = '↩️ 회색 길 밖으로 나갔어! 노란 점에서 다시 천천히 그어 보자!';
      redrawCanvas();
      return;
    }

    if (bestIdx > progressIdx) {
      progressIdx = bestIdx;
      userTrail.push([nx, ny]);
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
      userTrail = [];
      redrawCanvas();
    }
  };
  canvas.addEventListener('pointerup', endDraw);
  canvas.addEventListener('pointercancel', endDraw);

  loadCurrentStroke();

  document.getElementById('pk-s3-close').addEventListener('click', () => {
    clearTimeout(starPopTimer);
    root.innerHTML = '';
    onCancel();
  });
}

/* ===================== 4. Three.js 3D 배틀 아레나 + 2.5D 셰이더 빌보드 스탠드 ===================== */
class PokemonBattleArena3D {
  constructor(container, partnerId, enemyId) {
    this.container = container;
    this.disposed = false;
    this.rafId = null;
    this.attackAnim = null;
    this.hitFlash = 0;

    const w = Math.max(260, container.clientWidth || 340);
    const h = Math.max(170, container.clientHeight || 200);

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x0F172A);

    this.camera = new THREE.PerspectiveCamera(40, w / h, 0.1, 60);
    this.camera.position.set(0, 2.75, 6.4);
    this.camera.lookAt(0, 0.95, 0);

    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.setSize(w, h);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.innerHTML = '';
    container.appendChild(this.renderer.domElement);

    const hemi = new THREE.HemisphereLight(0xFFFFFF, 0x166534, 1.0);
    const spot = new THREE.DirectionalLight(0xFFFBEB, 1.15);
    spot.position.set(3, 8, 5);
    this.scene.add(hemi, spot);

    // 축구장 스타일 3D 배틀 잔디 아레나
    const turf = new THREE.Mesh(
      new THREE.CylinderGeometry(4.4, 4.7, 0.35, 32),
      new THREE.MeshStandardMaterial({ color: 0x22C55E, roughness: 0.72 })
    );
    turf.position.y = -0.18;
    const centerRing = new THREE.Mesh(
      new THREE.RingGeometry(1.0, 1.12, 32),
      new THREE.MeshBasicMaterial({ color: 0xFFFFFF, side: THREE.DoubleSide })
    );
    centerRing.rotation.x = -Math.PI / 2;
    centerRing.position.y = 0.015;
    const outerRim = new THREE.Mesh(
      new THREE.TorusGeometry(4.35, 0.1, 8, 40),
      new THREE.MeshStandardMaterial({ color: 0xFACC15, emissive: 0xF59E0B, emissiveIntensity: 0.55 })
    );
    outerRim.rotation.x = Math.PI / 2;
    outerRim.position.y = 0.05;
    this.scene.add(turf, centerRing, outerRim);

    // 2.5D 커스텀 셰이더 빌보드 스탠드 (왼쪽 파트너, 오른쪽 야생 포켓몬)
    this.partnerStand = this._createBillboardStand(partnerId, -1.65, 0.35, 0x38BDF8);
    this.enemyStand = this._createBillboardStand(enemyId, 1.65, -0.35, 0xF43F5E);
    this.scene.add(this.partnerStand.group, this.enemyStand.group);

    this.particles = [];
    this.pGeo = new THREE.OctahedronGeometry(0.11, 0);
    this.pMatCrit = new THREE.MeshBasicMaterial({ color: 0xFACC15 });
    this.pMatHit = new THREE.MeshBasicMaterial({ color: 0x38BDF8 });

    this.clock = new THREE.Clock();
    this._tick();
  }

  _createBillboardStand(pokeId, x, z, ringColor) {
    const dex = getDex();
    const grp = new THREE.Group();
    grp.position.set(x, 0, z);

    const ped = new THREE.Mesh(
      new THREE.CylinderGeometry(0.85, 0.95, 0.14, 24),
      new THREE.MeshStandardMaterial({ color: ringColor, emissive: ringColor, emissiveIntensity: 0.35 })
    );
    ped.position.y = 0.07;
    grp.add(ped);

    const texLoader = new THREE.TextureLoader();
    texLoader.setCrossOrigin('anonymous');
    const tex = texLoader.load(dex.pokeArtUrl(pokeId));
    tex.colorSpace = THREE.SRGBColorSpace;

    const mat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      uniforms: {
        uMap: { value: tex },
        uFlash: { value: 0.0 },
        uTime: { value: 0.0 }
      },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform sampler2D uMap;
        uniform float uFlash;
        varying vec2 vUv;
        void main() {
          vec4 c = texture2D(uMap, vUv);
          if (c.a < 0.08) discard;
          vec3 col = mix(c.rgb, vec3(1.0, 0.96, 0.72), clamp(uFlash, 0.0, 1.0));
          gl_FragColor = vec4(col, c.a);
        }
      `
    });

    const plane = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 2.1), mat);
    plane.position.y = 1.18;
    grp.add(plane);

    return { group: grp, plane, mat, baseX: x, baseZ: z };
  }

  playAttackEffect(isCritical = false) {
    this.attackAnim = { t: 0, dur: isCritical ? 0.65 : 0.45, crit: isCritical };
    this.hitFlash = 1.0;
    const mat = isCritical ? this.pMatCrit : this.pMatHit;
    const cnt = isCritical ? 22 : 12;
    for (let i = 0; i < cnt; i++) {
      const m = new THREE.Mesh(this.pGeo, mat);
      m.position.set(this.enemyStand.baseX, 1.1, this.enemyStand.baseZ);
      const a = Math.random() * Math.PI * 2;
      const sp = 1.6 + Math.random() * (isCritical ? 3.2 : 2.0);
      m.userData = { vx: Math.cos(a) * sp, vy: 1.5 + Math.random() * 2.5, vz: Math.sin(a) * sp, life: 0, max: 0.6 };
      this.scene.add(m);
      this.particles.push(m);
    }
  }

  _tick() {
    if (this.disposed) return;
    this.rafId = requestAnimationFrame(() => this._tick());
    const dt = Math.min(0.05, this.clock.getDelta());
    const t = this.clock.elapsedTime;

    this.partnerStand.plane.position.y = 1.18 + Math.sin(t * 3.0) * 0.07;
    this.enemyStand.plane.position.y = 1.18 + Math.sin(t * 2.7 + 1.4) * 0.07;
    this.partnerStand.plane.lookAt(this.camera.position);
    this.enemyStand.plane.lookAt(this.camera.position);

    if (this.attackAnim) {
      this.attackAnim.t += dt;
      const p = Math.min(1, this.attackAnim.t / this.attackAnim.dur);
      const lunge = Math.sin(p * Math.PI);
      this.partnerStand.group.position.x = this.partnerStand.baseX + lunge * 1.4;
      this.enemyStand.group.position.x = this.enemyStand.baseX + Math.sin(p * Math.PI * 6) * 0.16 * (1 - p);
      if (p >= 1) {
        this.partnerStand.group.position.x = this.partnerStand.baseX;
        this.enemyStand.group.position.x = this.enemyStand.baseX;
        this.attackAnim = null;
      }
    }

    if (this.hitFlash > 0) {
      this.hitFlash = Math.max(0, this.hitFlash - dt * 2.8);
      this.enemyStand.mat.uniforms.uFlash.value = this.hitFlash;
    }

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.userData.life += dt;
      if (p.userData.life >= p.userData.max) {
        this.scene.remove(p);
        this.particles.splice(i, 1);
      } else {
        p.position.x += p.userData.vx * dt;
        p.position.y += p.userData.vy * dt;
        p.position.z += p.userData.vz * dt;
        p.userData.vy -= 5.0 * dt;
        p.scale.setScalar(Math.max(0.01, 1 - p.userData.life / p.userData.max));
      }
    }

    this.renderer.render(this.scene, this.camera);
  }

  dispose() {
    if (this.disposed) return;
    this.disposed = true;
    if (this.rafId) cancelAnimationFrame(this.rafId);
    const seenG = new Set();
    const seenM = new Set();
    this.scene.traverse((o) => {
      if (o.geometry && !seenG.has(o.geometry)) { seenG.add(o.geometry); try { o.geometry.dispose(); } catch (_) {} }
      const ms = Array.isArray(o.material) ? o.material : (o.material ? [o.material] : []);
      ms.forEach((m) => {
        if (!m || seenM.has(m)) return;
        seenM.add(m);
        if (m.uniforms && m.uniforms.uMap && m.uniforms.uMap.value) {
          try { m.uniforms.uMap.value.dispose(); } catch (_) {}
        }
        if (m.map) { try { m.map.dispose(); } catch (_) {} }
        try { m.dispose(); } catch (_) {}
      });
    });
    this.pGeo?.dispose();
    this.pMatCrit?.dispose();
    this.pMatHit?.dispose();
    this.renderer.dispose();
    if (this.renderer.domElement.parentNode) {
      this.renderer.domElement.parentNode.removeChild(this.renderer.domElement);
    }
  }
}

/* ===================== 5. 중앙 포켓몬볼 3D 배틀 모달 (4스텝 → 6스텝 → 크리티컬 피니시 → 카드 획득) ===================== */
export function openPokeballBattleModal(cycle, callbacks = {}) {
  const dex = getDex();
  const opts = cycle || {};
  const cbs = (callbacks && Object.keys(callbacks).length > 0) ? callbacks : opts;
  const onProgressSaved = cbs.onProgressSaved || cbs.onProgressSave || (() => {});
  const onBattleCleared = cbs.onBattleCleared || (() => {});
  const onExitMidway = cbs.onExitMidway || cbs.onExit || (() => {});
  const onNextCycle = cbs.onNextCycle || cbs.onNextWord || (() => {});

  const pkState = WorldApp.state.getPokemonState();
  const partnerId = opts.partnerId || pkState.partnerId || 25;
  const enemyId = opts.wildId || opts.enemyId || 25;
  const partner = dex.getPokemonById(partnerId);
  const enemy = dex.getPokemonById(enemyId);
  const wordObj = opts.wordObj || opts.word;
  const cleanEn = dex.cleanWordText(wordObj && wordObj.word ? wordObj.word : '');
  const prog = Object.assign({ step4Done: false, step6Done: false, cleared: false }, opts.battleProgress || {});

  const root = getModalRoot();
  let arena = null;
  let phase = prog.step6Done ? 'crit_choice' : (prog.step4Done ? 'step6' : 'step4');
  let enemyHp = prog.step6Done ? 10 : (prog.step4Done ? 45 : 100);

  function closeAndDispose(cb) {
    if (arena) { arena.dispose(); arena = null; }
    root.innerHTML = '';
    if (typeof cb === 'function') cb();
  }

  // 상단 3D 아레나 + HP 바 + 하단 단계별 패널 구조
  root.innerHTML =
    '<div class="w-backdrop">' +
      '<div class="w-modal pk-battle-modal" role="dialog" aria-modal="true" aria-label="포켓몬 3D 배틀">' +
        '<div class="w-modal-head pk-modal-head">' +
          '<h2 class="w-modal-title">⚽ 포켓몬 배틀 · ' + enemy.ko + '</h2>' +
          '<button type="button" class="w-close-btn" id="pk-btl-close" title="잠시 나가기 (진행 저장)">✕</button>' +
        '</div>' +
        '<div class="pk-arena-shell">' +
          '<div class="pk-hp-overlay">' +
            '<div class="pk-hp-chip is-ally"><span>⭐ ' + partner.ko + '</span><div class="pk-hp-bar"><div class="pk-hp-fill is-ally" style="width:100%;"></div></div></div>' +
            '<div class="pk-hp-chip is-enemy"><span>🔥 ' + enemy.ko + '</span><div class="pk-hp-bar"><div class="pk-hp-fill is-enemy" id="pk-enemy-hp" style="width:' + enemyHp + '%;"></div></div></div>' +
          '</div>' +
          '<div class="pk-arena-canvas" id="pk-arena-canvas"></div>' +
        '</div>' +
        '<div class="w-modal-body pk-battle-panel" id="pk-battle-panel"></div>' +
      '</div>' +
    '</div>';

  arena = new PokemonBattleArena3D(document.getElementById('pk-arena-canvas'), partnerId, enemyId);
  dex.playPokeCrySafe(enemyId);

  document.getElementById('pk-btl-close').addEventListener('click', () => {
    closeAndDispose(() => onExitMidway(prog));
  });

  function updateHpBar(val) {
    enemyHp = Math.max(0, Math.min(100, val));
    const el = document.getElementById('pk-enemy-hp');
    if (el) el.style.width = enemyHp + '%';
  }

  /* ----- 배틀 1단계: 4스텝 (핵심 파닉스 음가 빈칸 · 터치 발음 제외!) ----- */
  function renderStep4() {
    const panel = document.getElementById('pk-battle-panel');
    const mask = dex.buildExMaskData(wordObj);
    const slots = mask.slots;
    const blocks = mask.blocks;

    function draw() {
      const slotHtml = slots.map((s, idx) => {
        if (s.fixed) return '<span class="pk-s4-slot is-fixed">' + s.ch + '</span>';
        return '<button type="button" class="pk-s4-slot is-blank' + (s.filled ? ' is-filled' : '') + '" data-sidx="' + idx + '">' + (s.filled ? s.userCh : '_') + '</button>';
      }).join('');

      const blkHtml = blocks.map((b) => (
        '<button type="button" class="pk-s4-blk" data-bid="' + b.id + '"' + (b.used ? ' disabled' : '') + '>' + b.ch + '</button>'
      )).join('');

      panel.innerHTML =
        '<div class="pk-phase-tag">⚔️ 배틀 1단계 · 4스텝 핵심 파닉스 빈칸</div>' +
        '<div class="pk-s4-hint-row">' +
          '<button type="button" class="pk-mean-pill" data-speak-ko="' + wordObj.meaning + '">뜻: ' + wordObj.meaning + ' 🔊</button>' +
          (wordObj.phonics ? '<span class="pk-phonics-pill">' + wordObj.phonics + '</span>' : '') +
        '</div>' +
        // 4스텝에서는 영단어 터치 발음 의도적으로 제외 (스펙 준수)
        '<div class="pk-s4-slots">' + slotHtml + '</div>' +
        '<div class="pk-feedback" id="pk-s4-fb">빈칸에 알맞은 파닉스 글자를 눌러 채워 보자!</div>' +
        '<div class="pk-s4-blocks">' + blkHtml + '</div>';

      bindTouchSpeak(panel);

      // 채워진 빈칸을 누르면 되돌리기
      panel.querySelectorAll('[data-sidx]').forEach((el) => {
        el.addEventListener('click', () => {
          const si = Number(el.getAttribute('data-sidx'));
          const sl = slots[si];
          if (!sl || sl.fixed || !sl.filled) return;
          const blk = blocks.find((b) => b.id === sl.blockId);
          if (blk) blk.used = false;
          sl.filled = false;
          sl.userCh = '';
          sl.blockId = null;
          draw();
        });
      });

      // 글자 블록 선택
      panel.querySelectorAll('[data-bid]').forEach((el) => {
        el.addEventListener('click', () => {
          const bid = Number(el.getAttribute('data-bid'));
          const blk = blocks.find((b) => b.id === bid);
          if (!blk || blk.used) return;
          const empty = slots.find((s) => !s.fixed && !s.filled);
          if (!empty) return;
          empty.filled = true;
          empty.userCh = blk.ch;
          empty.blockId = blk.id;
          blk.used = true;
          playSound('pop');

          const allFilled = slots.every((s) => s.fixed || s.filled);
          draw();

          if (allFilled) {
            const ok = slots.every((s) => s.fixed || s.userCh.toLowerCase() === s.ch.toLowerCase());
            const fb = document.getElementById('pk-s4-fb');
            if (ok) {
              if (fb) { fb.className = 'pk-feedback is-ok'; fb.textContent = '⚡ 명중! ' + partner.ko + '의 파닉스 공격!'; }
              playSound('hit');
              arena.playAttackEffect(false);
              updateHpBar(45);
              prog.step4Done = true;
              onProgressSaved(prog);
              setTimeout(() => {
                phase = 'step6';
                renderStep6();
              }, 820);
            } else {
              if (fb) { fb.className = 'pk-feedback is-bad'; fb.textContent = '앗, 글자가 조금 달라! 다시 넣어 보자!'; }
              playSound('bad');
              setTimeout(() => {
                slots.forEach((s) => { if (!s.fixed) { s.filled = false; s.userCh = ''; s.blockId = null; } });
                blocks.forEach((b) => { b.used = false; });
                draw();
              }, 620);
            }
          }
        });
      });
    }

    draw();
  }

  /* ----- 배틀 2단계: 6스텝 (문장 속 빈칸 4지선다) ----- */
  function renderStep6() {
    const panel = document.getElementById('pk-battle-panel');
    const choices = dex.buildStep6Choices(wordObj);
    const maskedEn = String(wordObj.sentEn || ('I see {{' + cleanEn + '}}.')).replace(/\{\{.*?\}\}/g, ' [ ___ ] ');
    const fullEn = dex.cleanWordText(wordObj.sentEn || cleanEn);
    let locked = false;

    panel.innerHTML =
      '<div class="pk-phase-tag">⚔️ 배틀 2단계 · 6스텝 문장 속 단어 찾기</div>' +
      '<div class="pk-s6-sent-box">' +
        '<button type="button" class="pk-s6-en" data-speak-en="' + fullEn + '">' + maskedEn + ' 🔊</button>' +
        '<button type="button" class="pk-s6-ko" data-speak-ko="' + wordObj.sentKo + '">' + wordObj.sentKo + ' 🔊</button>' +
      '</div>' +
      '<div class="pk-feedback" id="pk-s6-fb">빈칸에 알맞은 영단어를 골라 공격하자!</div>' +
      '<div class="pk-choice-grid">' +
        choices.map((c, idx) => (
          '<button type="button" class="pk-choice-btn is-en" data-s6idx="' + idx + '">' + c.word + '</button>'
        )).join('') +
      '</div>';

    bindTouchSpeak(panel);

    panel.querySelectorAll('[data-s6idx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (locked) return;
        const idx = Number(btn.getAttribute('data-s6idx'));
        const pick = choices[idx];
        const fb = document.getElementById('pk-s6-fb');
        dex.speakEnglish(pick.word);
        if (pick.isCorrect) {
          locked = true;
          btn.classList.add('is-correct');
          if (fb) { fb.className = 'pk-feedback is-ok'; fb.textContent = '💥 대성공! ' + enemy.ko + '이(가) 흔들리고 있어!'; }
          playSound('hit');
          arena.playAttackEffect(false);
          updateHpBar(10);
          prog.step6Done = true;
          onProgressSaved(prog);
          setTimeout(() => {
            phase = 'crit_choice';
            renderCritChoice();
          }, 820);
        } else {
          btn.classList.add('is-wrong');
          btn.disabled = true;
          if (fb) { fb.className = 'pk-feedback is-bad'; fb.textContent = '아쉬워! 문장 뜻을 눌러 듣고 다시 골라 봐!'; }
          playSound('bad');
        }
      });
    });
  }

  /* ----- 보너스 피니시 선택 & 크리티컬 회심의 일격 (따라 말하기) ----- */
  function renderCritChoice() {
    const panel = document.getElementById('pk-battle-panel');
    panel.innerHTML =
      '<div class="pk-phase-tag">⚡ 보너스 피니시 · 회심의 일격 (선택)</div>' +
      '<div class="pk-crit-desc">' +
        '<b>' + enemy.ko + '</b> 체력이 거의 다 떨어졌어!<br/>원어민 발음을 듣고 따라 외쳐 <b>크리티컬(+15캐쉬)</b>에 도전할까?' +
      '</div>' +
      '<div class="pk-crit-btns">' +
        '<button type="button" class="w-primary-btn" id="pk-try-crit" style="width:100%;">⚡ 크리티컬 따라 말하기 도전! (+15캐쉬)</button>' +
        '<button type="button" class="w-primary-btn is-green" id="pk-skip-crit" style="width:100%;">🎾 바로 포켓몬 잡기!</button>' +
      '</div>';

    document.getElementById('pk-try-crit').addEventListener('click', renderCritMicStep);
    document.getElementById('pk-skip-crit').addEventListener('click', () => finishAndReward(0));
  }

  function renderCritMicStep() {
    const panel = document.getElementById('pk-battle-panel');
    let listening = false;

    panel.innerHTML =
      '<div class="pk-phase-tag">🎤 회심의 일격 · 발음만 듣고 따라 말하기!</div>' +
      '<div class="pk-crit-desc">소리를 잘 듣고 아래 <b>[🎤 공격 외치기!]</b> 버튼을 눌러 따라 말해 봐!</div>' +
      '<div class="pk-feedback" id="pk-crit-fb">🔊 발음을 재생 중이에요...</div>' +
      '<div class="pk-crit-btns">' +
        '<button type="button" class="w-primary-btn is-blue" id="pk-crit-hear" style="width:100%;">🔊 발음 다시 듣기</button>' +
        '<button type="button" class="w-primary-btn" id="pk-crit-mic" style="width:100%;">🎤 공격 외치기!</button>' +
        '<button type="button" class="w-primary-btn is-slate" id="pk-crit-pass" style="width:100%;">🎾 그냥 바로 잡기</button>' +
      '</div>';

    const fb = document.getElementById('pk-crit-fb');
    const micBtn = document.getElementById('pk-crit-mic');

    const hearWord = () => {
      if (fb) { fb.className = 'pk-feedback'; fb.textContent = '🎧 잘 들어 보자!'; }
      dex.speakEnglish(cleanEn, () => {
        if (fb) fb.textContent = '🎤 이제 [공격 외치기!]를 누르고 따라 말해 봐!';
      });
    };
    hearWord();

    document.getElementById('pk-crit-hear').addEventListener('click', hearWord);
    document.getElementById('pk-crit-pass').addEventListener('click', () => finishAndReward(0));

    micBtn.addEventListener('click', () => {
      if (listening) return;
      listening = true;
      micBtn.disabled = true;
      micBtn.textContent = '🎤 듣는 중... 크게 외쳐 봐!';
      if (fb) { fb.className = 'pk-feedback'; fb.textContent = '🎤 지금 영단어를 따라 말해 봐!'; }

      let resolved = false;
      let stream = null;
      let recog = null;
      let aCtx = null;

      const finishAttempt = (success, heardTxt) => {
        if (resolved) return;
        resolved = true;
        listening = false;
        try { if (recog) recog.stop(); } catch (_) {}
        try { if (stream) stream.getTracks().forEach((t) => t.stop()); } catch (_) {}
        try { if (aCtx) aCtx.close(); } catch (_) {}

        if (success) {
          if (fb) {
            fb.className = 'pk-feedback is-ok';
            fb.textContent = '⚡ 회심의 일격(크리티컬) 발동!' + (heardTxt ? (' ("' + heardTxt + '")') : '') + ' (+15캐쉬!)';
          }
          playSound('win');
          arena.playAttackEffect(true);
          updateHpBar(0);
          setTimeout(() => finishAndReward(15), 900);
        } else {
          micBtn.disabled = false;
          micBtn.textContent = '🎤 다시 공격 외치기!';
          if (fb) {
            fb.className = 'pk-feedback is-bad';
            fb.textContent = '다시 공격해 보자! 조금 더 크게 따라 말해 봐!';
          }
          playSound('bad');
        }
      };

      // 1) Web Speech API (SpeechRecognition)
      const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (SR) {
        try {
          recog = new SR();
          recog.lang = 'en-US';
          recog.interimResults = true;
          recog.maxAlternatives = 3;
          recog.onresult = (ev) => {
            let txt = '';
            for (let i = 0; i < ev.results.length; i++) {
              txt += ev.results[i][0].transcript + ' ';
            }
            if (txt.trim().length > 0) finishAttempt(true, txt.trim());
          };
          recog.start();
        } catch (_) {}
      }

      // 2) 마이크 볼륨 감지 병행 (저학년 아이 발음 흉내도 관대하게 성공 판정!)
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        navigator.mediaDevices.getUserMedia({ audio: true })
          .then((s) => {
            if (resolved) { s.getTracks().forEach((t) => t.stop()); return; }
            stream = s;
            const AC = window.AudioContext || window.webkitAudioContext;
            if (!AC) return;
            aCtx = new AC();
            const src = aCtx.createMediaStreamSource(s);
            const an = aCtx.createAnalyser();
            an.fftSize = 256;
            src.connect(an);
            const data = new Uint8Array(an.frequencyBinCount);
            let loudFrames = 0;
            const checkVol = () => {
              if (resolved) return;
              an.getByteTimeDomainData(data);
              let sum = 0;
              for (let i = 0; i < data.length; i++) {
                const v = (data[i] - 128) / 128;
                sum += v * v;
              }
              const rms = Math.sqrt(sum / data.length);
              if (rms > 0.045) loudFrames += 1;
              if (loudFrames >= 4) {
                finishAttempt(true, '');
                return;
              }
              requestAnimationFrame(checkVol);
            };
            requestAnimationFrame(checkVol);
          })
          .catch(() => {
            // 마이크 권한이 없거나 미지원 환경이면 SpeechRecognition 결과 또는 타임아웃으로 안내
          });
      }

      setTimeout(() => {
        if (!resolved) finishAttempt(false, '');
      }, 2800);
    });
  }

  /* ----- 최종 클리어 & 실물 퀄리티 포켓몬 카드 획득! ----- */
  function finishAndReward(critBonus) {
    updateHpBar(0);
    prog.cleared = true;
    playSound('win');
    dex.playPokeCrySafe(enemyId);

    const rewardInfo = onBattleCleared({
      enemyId,
      wildId: enemyId,
      wordText: cleanEn,
      critBonus: critBonus || 0,
      critical: (critBonus || 0) > 0
    }) || {};

    const panel = document.getElementById('pk-battle-panel');
    panel.innerHTML =
      '<div class="pk-phase-tag" style="background:#FEF3C7;color:#B45309;">🎉 포켓몬 포획 성공!</div>' +
      dex.renderHoloCardHtml(enemyId, rewardInfo.card || { words: [cleanEn] }, { stampWord: cleanEn, compact: true }) +
      '<div class="pk-crit-desc" style="margin-top:6px;">' +
        '<b>' + enemy.ko + '</b> 카드 획득!' +
        (critBonus > 0 ? (' · ⚡ 크리티컬 보너스 <b>+' + critBonus + '캐쉬</b>!') : '') +
      '</div>' +
      '<div class="pk-det-actions">' +
        '<button type="button" class="w-primary-btn is-blue" id="pk-win-stay">⚽ 구장에서 보너스 연습</button>' +
        '<button type="button" class="w-primary-btn is-green" id="pk-win-next">✨ 다음 새 단어로!</button>' +
      '</div>';

    dex.bindHoloCardTilt(panel);
    document.getElementById('pk-win-stay').addEventListener('click', () => {
      closeAndDispose(() => onExitMidway(prog));
    });
    document.getElementById('pk-win-next').addEventListener('click', () => {
      closeAndDispose(() => onNextCycle());
    });
  }

  if (phase === 'step4') renderStep4();
  else if (phase === 'step6') renderStep6();
  else renderCritChoice();
}

WorldApp.pokemonBattle = {
  openKeyStep1Modal,
  openKeyStep5Modal,
  openKeyStep3TraceModal,
  openPokeballBattleModal
};

window.dispatchEvent(new Event('pokemonbattle:ready'));
