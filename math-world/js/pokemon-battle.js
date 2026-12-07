/* =========================================================
   js/pokemon-battle.js · 포켓몬 영단어 열쇠(1·5·3스텝) & 풀스크린 3D 스타디움 배틀(4·6스텝 + 회심의 일격 + 몬스터볼 포획)
   - 기존 world3d.js 풀스크린 WebGL 3D 캔버스를 pokemon_battle 스타디움 아레나 모드로 직접 전환
   - 세로모드 알파벳 따라쓰기: 원래 영단어 전체가 캔버스 바로 위에 항상 고정 표시됨
   - 전역 터치 발음: 4스텝 제외 모든 화면에서 영단어 터치→원어민 발음, 한글 뜻 터치→한국어 음성
   ========================================================= */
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

/* ===================== 알파벳 A-Z / a-z 부드러운 SVG Cubic Bezier 따라쓰기 경로 (0..100 좌표계) ===================== */
const LETTER_PATHS = {
  a: [
    'M 68 38 C 62 27 42 26 34 38 C 26 50 28 69 42 76 C 53 81 65 74 68 63',
    'M 68 32 C 68 48 68 64 69 78'
  ],
  b: [
    'M 32 16 L 32 80',
    'M 32 45 C 40 30 62 30 69 44 C 75 56 70 72 56 78 C 45 81 36 77 32 70'
  ],
  c: [
    'M 69 38 C 60 26 39 27 32 42 C 26 55 31 73 46 78 C 57 81 65 76 70 68'
  ],
  d: [
    'M 67 43 C 60 30 39 30 32 44 C 26 57 31 73 46 78 C 56 81 64 75 67 66',
    'M 67 16 L 67 80'
  ],
  e: [
    'M 32 54 L 70 54 C 71 38 61 29 49 29 C 35 29 28 42 29 56 C 30 72 42 79 56 78 C 63 77 68 74 71 70'
  ],
  f: [
    'M 64 21 C 57 14 44 16 42 28 L 42 80',
    'M 29 44 L 62 44'
  ],
  g: [
    'M 67 38 C 60 27 41 27 34 39 C 27 51 32 66 46 69 C 56 71 64 65 67 58',
    'M 67 33 L 67 74 C 67 86 54 91 42 89 C 36 88 32 85 30 82'
  ],
  h: [
    'M 32 16 L 32 80',
    'M 32 47 C 39 32 59 31 65 44 C 67 51 67 66 67 80'
  ],
  i: [
    'M 50 36 L 50 78',
    'M 50 20 L 50 24'
  ],
  j: [
    'M 56 34 L 56 73 C 56 85 45 90 34 86 C 31 85 29 83 28 81',
    'M 56 18 L 56 22'
  ],
  k: [
    'M 32 16 L 32 80',
    'M 66 36 L 34 57',
    'M 42 52 L 68 80'
  ],
  l: [
    'M 50 16 L 50 80'
  ],
  m: [
    'M 21 35 L 21 78',
    'M 21 46 C 27 32 45 32 50 45 L 50 78',
    'M 50 46 C 56 32 74 32 79 45 L 79 78'
  ],
  n: [
    'M 32 34 L 32 78',
    'M 32 46 C 39 31 61 31 67 45 L 67 78'
  ],
  o: [
    'M 50 30 C 34 30 27 44 29 58 C 31 73 43 80 54 78 C 68 76 74 61 71 46 C 68 34 59 30 50 30'
  ],
  p: [
    'M 33 32 L 33 88',
    'M 33 42 C 41 29 62 30 68 44 C 73 56 66 69 52 71 C 43 72 36 68 33 62'
  ],
  q: [
    'M 67 41 C 60 29 40 29 33 42 C 27 54 32 69 47 71 C 57 72 64 67 67 60',
    'M 67 32 L 67 88'
  ],
  r: [
    'M 36 34 L 36 78',
    'M 36 48 C 42 34 56 32 67 36'
  ],
  s: [
    'M 66 37 C 59 27 40 27 35 37 C 31 46 39 51 52 54 C 65 57 71 65 65 73 C 58 81 40 81 32 71'
  ],
  t: [
    'M 48 18 L 48 70 C 48 78 55 81 63 78',
    'M 32 38 L 65 38'
  ],
  u: [
    'M 32 34 L 32 62 C 32 76 44 81 56 77 C 62 75 66 70 67 64',
    'M 67 34 L 67 78'
  ],
  v: [
    'M 28 34 L 50 78 L 72 34'
  ],
  w: [
    'M 20 34 L 34 78 L 50 45 L 66 78 L 80 34'
  ],
  x: [
    'M 30 34 L 70 78',
    'M 70 34 L 30 78'
  ],
  y: [
    'M 30 34 L 50 66',
    'M 70 34 L 42 88'
  ],
  z: [
    'M 30 34 L 70 34 L 30 78 L 70 78'
  ],
  I: [
    'M 34 20 L 66 20',
    'M 50 20 L 50 80',
    'M 34 80 L 66 80'
  ]
};

const _svgPathSampleCache = new Map();
let _svgPathProbe = null;

function getPathSpecForChar(ch) {
  if (LETTER_PATHS[ch]) return LETTER_PATHS[ch];
  const low = String(ch || 'a').toLowerCase();
  return LETTER_PATHS[low] || LETTER_PATHS.a;
}

function sampleSvgPathNorm(dStr, stepCount = 48) {
  const key = dStr + '|' + stepCount;
  if (_svgPathSampleCache.has(key)) return _svgPathSampleCache.get(key);
  let pts = [];
  try {
    if (!_svgPathProbe) {
      _svgPathProbe = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    }
    _svgPathProbe.setAttribute('d', dStr);
    const total = _svgPathProbe.getTotalLength();
    if (total > 0.01) {
      for (let i = 0; i <= stepCount; i++) {
        const pt = _svgPathProbe.getPointAtLength((i / stepCount) * total);
        pts.push([pt.x / 100, pt.y / 100]);
      }
    }
  } catch (_) {}
  if (pts.length < 2) {
    pts = [[0.35, 0.35], [0.65, 0.65]];
  }
  _svgPathSampleCache.set(key, pts);
  return pts;
}

function drawSmoothSamples(ctx, samples, W, H, maxIdx) {
  const end = Math.min(samples.length - 1, typeof maxIdx === 'number' ? maxIdx : samples.length - 1);
  if (end < 1) return;
  ctx.beginPath();
  ctx.moveTo(samples[0][0] * W, samples[0][1] * H);
  for (let i = 1; i < end; i++) {
    const xc = ((samples[i][0] + samples[i + 1][0]) * 0.5) * W;
    const yc = ((samples[i][1] + samples[i + 1][1]) * 0.5) * H;
    ctx.quadraticCurveTo(samples[i][0] * W, samples[i][1] * H, xc, yc);
  }
  ctx.lineTo(samples[end][0] * W, samples[end][1] * H);
  ctx.stroke();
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

  // 2회 연속 발음 재생 (재생 중 버튼 자동 잠금)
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

    // 1) 4분할 점선 가이드 격자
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

    // 2) 현재 글자 연한 워터마크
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

    // 3) 이미 완성한 이전 획 (부드러운 핑크 곡선)
    for (let i = 0; i < strokeIdx; i++) {
      ctx.strokeStyle = '#EC4899';
      ctx.lineWidth = 17;
      drawSmoothSamples(ctx, allStrokeSamples[i], W, H);
    }

    // 4) 현재 획 회색 부드러운 트랙 가이드
    ctx.strokeStyle = '#CBD5E1';
    ctx.lineWidth = 22;
    drawSmoothSamples(ctx, curSamples, W, H);

    // 5) 따라 그린 핑크색 부드러운 곡선
    if (progressIdx > 0) {
      ctx.strokeStyle = '#EC4899';
      ctx.lineWidth = 17;
      drawSmoothSamples(ctx, curSamples, W, H, progressIdx);
    }

    // 6) 노란 시작점 / 현재 위치 점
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

/* ===================== 4. 몬스터볼 전용 Web Audio 효과음 (투척 / 흡수 / 흔들림 / 찰칵!) ===================== */
let _pkAudioCtx = null;
function getPkAudioCtx() {
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    if (!_pkAudioCtx) _pkAudioCtx = new AC();
    if (_pkAudioCtx.state === 'suspended') _pkAudioCtx.resume().catch(() => {});
    return _pkAudioCtx;
  } catch (_) {
    return null;
  }
}

function playBallSfx(kind) {
  const s = WorldApp.state && WorldApp.state.get ? WorldApp.state.get() : null;
  if (s && s.settings && s.settings.muted) return;
  const ctx = getPkAudioCtx();
  if (!ctx) return;
  const now = ctx.currentTime;
  try {
    if (kind === 'throw') {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(320, now);
      osc.frequency.exponentialRampToValueAtTime(760, now + 0.18);
      gain.gain.setValueAtTime(0.16, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
      osc.connect(gain); gain.connect(ctx.destination);
      osc.start(now); osc.stop(now + 0.23);
    } else if (kind === 'absorb') {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(920, now);
      osc.frequency.exponentialRampToValueAtTime(220, now + 0.30);
      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.32);
      osc.connect(gain); gain.connect(ctx.destination);
      osc.start(now); osc.stop(now + 0.34);
    } else if (kind === 'shake') {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(240, now);
      osc.frequency.exponentialRampToValueAtTime(160, now + 0.12);
      gain.gain.setValueAtTime(0.15, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
      osc.connect(gain); gain.connect(ctx.destination);
      osc.start(now); osc.stop(now + 0.16);
    } else if (kind === 'click') {
      // 찰칵! (짧은 기계음 + 맑은 포획 확정 화음)
      [1180, 1568, 2093].forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = idx === 0 ? 'square' : 'triangle';
        const st = now + idx * 0.055;
        osc.frequency.setValueAtTime(freq, st);
        gain.gain.setValueAtTime(idx === 0 ? 0.12 : 0.16, st);
        gain.gain.exponentialRampToValueAtTime(0.001, st + (idx === 0 ? 0.06 : 0.35));
        osc.connect(gain); gain.connect(ctx.destination);
        osc.start(st); osc.stop(st + 0.38);
      });
    }
  } catch (_) {}
}

/* ===================== 5. 풀스크린 3D 스타디움 포켓몬 배틀 (4스텝 → 6스텝 → 크리티컬 → 3D 몬스터볼 포획 → 실물 홀로그램 카드) ===================== */
export function openPokeballBattleModal(cycle, callbacks = {}) {
  const dex = getDex();
  const opts = cycle || {};
  const cbs = (callbacks && Object.keys(callbacks).length > 0) ? callbacks : opts;
  const engine = opts.engine || cbs.engine || null;
  const onProgressSaved = cbs.onProgressSaved || cbs.onProgressSave || (() => {});
  const onBattleCleared = cbs.onBattleCleared || (() => {});
  const onPartnerChanged = cbs.onPartnerChanged || (() => {});
  const onExitMidway = cbs.onExitMidway || cbs.onExit || (() => {});
  const onNextCycle = cbs.onNextCycle || cbs.onNextWord || (() => {});

  const pkState = WorldApp.state.getPokemonState();
  const partnerId = opts.partnerId || pkState.partnerId || 25;
  const enemyId = opts.wildId || opts.enemyId || 25;
  const partner = dex.getPokemonById(partnerId);
  const enemy = dex.getPokemonById(enemyId);
  const partnerType = dex.getTypeMeta(partner.type);
  const enemyType = dex.getTypeMeta(enemy.type);
  const partnerEl = dex.getElementColor ? dex.getElementColor(partner.type) : { hex: partnerType.color };
  const enemyEl = dex.getElementColor ? dex.getElementColor(enemy.type) : { hex: enemyType.color };
  const enemyIsBoss = dex.isBossPokemon ? dex.isBossPokemon(enemy) : (enemy.stage >= 2 || enemy.rarity === 'EX');
  const enemyStageBadge = enemy.rarity === 'EX'
    ? 'EX 보스'
    : (enemyIsBoss ? '👑 보스' : (dex.getEvoStageLabel ? dex.getEvoStageLabel(enemy) : '1단계'));
  const enemyLv = enemy.rarity === 'EX' ? 50 : (enemy.rarity === 'SR' ? 36 : (enemy.rarity === 'R' ? 22 : 12));
  const partnerLv = partner.rarity === 'EX' ? 50 : (partner.rarity === 'SR' ? 38 : (partner.rarity === 'R' ? 24 : 15));

  const wordObj = opts.wordObj || opts.word;
  const cleanEn = dex.cleanWordText(wordObj && wordObj.word ? wordObj.word : '');
  const prog = Object.assign({ step4Done: false, step6Done: false, cleared: false }, opts.battleProgress || {});

  const root = getModalRoot();
  let phase = prog.step6Done ? 'crit_choice' : (prog.step4Done ? 'step6' : 'step4');
  let enemyHp = prog.step6Done ? 10 : (prog.step4Done ? 45 : 100);
  let closed = false;
  let capturing = false;

  // 기존 world3d.js 풀스크린 3D 캔버스를 pokemon_battle 스타디움 아레나 모드로 전환!
  if (engine && engine.enterPokemonBattleArena) {
    engine.enterPokemonBattleArena({
      partnerId,
      enemyId,
      partnerType: partner.type,
      enemyType: enemy.type,
      isBoss: enemyIsBoss
    });
  }

  function hpColorClass(pct) {
    if (pct <= 20) return 'is-low';
    if (pct <= 50) return 'is-mid';
    return 'is-high';
  }

  function closeAndDispose(cb) {
    if (closed) return;
    closed = true;
    if (dex.stopSpeech) dex.stopSpeech();
    root.innerHTML = '';
    if (engine && engine.exitPokemonBattleArena) {
      engine.exitPokemonBattleArena();
    }
    if (typeof cb === 'function') cb();
  }

  // 풀스크린 100dvh 오버레이: 상단 3D 스타디움 무대 + 닌텐도 스타일 HUD + 하단 단계 아이콘 / 하단 글래스모피즘 퀴즈 패널
  root.innerHTML =
    '<div class="pk-battle-fullscreen" role="dialog" aria-modal="true" aria-label="포켓몬 풀스크린 3D 스타디움 배틀">' +
      '<div class="pk-battle-stage-zone">' +
        '<div class="pk-battle-topbar">' +
          '<div class="pk-battle-hud">' +
            // 좌상단: 야생 / 보스 포켓몬 플레이트
            '<div class="pk-hud-plate is-enemy' + (enemyIsBoss ? ' is-boss' : '') + '">' +
              '<div class="pk-hud-plate-inner">' +
                '<div class="pk-hud-meta">' +
                  '<span class="pk-hud-badge is-enemy">' + enemyStageBadge + '</span>' +
                  '<span class="pk-hud-lv">Lv.' + enemyLv + '</span>' +
                  '<span class="pk-hud-type-pill" style="background:' + enemyEl.hex + ';">' + enemyType.icon + ' ' + enemyType.ko + '</span>' +
                '</div>' +
                '<div class="pk-hud-name-row">' +
                  '<button type="button" class="pk-hud-name" data-speak-ko="' + enemy.ko + '">' + enemy.ko + '</button>' +
                  '<span class="pk-hud-hp-num" id="pk-enemy-hp-num">' + enemyHp + '/100</span>' +
                '</div>' +
                '<div class="pk-dual-hp">' +
                  '<span class="pk-hp-tag">HP</span>' +
                  '<div class="pk-hp-track">' +
                    '<div class="pk-hp-trail" id="pk-enemy-hp-trail" style="width:' + enemyHp + '%;"></div>' +
                    '<div class="pk-hp-fill ' + hpColorClass(enemyHp) + '" id="pk-enemy-hp" style="width:' + enemyHp + '%;"></div>' +
                  '</div>' +
                '</div>' +
              '</div>' +
            '</div>' +
            // 우상단: 내 파트너 포켓몬 플레이트
            '<div class="pk-hud-plate is-ally">' +
              '<div class="pk-hud-plate-inner">' +
                '<div class="pk-hud-meta">' +
                  '<span class="pk-hud-badge is-ally">파트너</span>' +
                  '<span class="pk-hud-lv">Lv.' + partnerLv + '</span>' +
                  '<span class="pk-hud-type-pill" style="background:' + partnerEl.hex + ';">' + partnerType.icon + ' ' + partnerType.ko + '</span>' +
                '</div>' +
                '<div class="pk-hud-name-row">' +
                  '<button type="button" class="pk-hud-name" data-speak-ko="' + partner.ko + '">' + partner.ko + '</button>' +
                  '<span class="pk-hud-hp-num">100/100</span>' +
                '</div>' +
                '<div class="pk-dual-hp">' +
                  '<span class="pk-hp-tag">HP</span>' +
                  '<div class="pk-hp-track">' +
                    '<div class="pk-hp-trail" style="width:100%;"></div>' +
                    '<div class="pk-hp-fill is-high" style="width:100%;"></div>' +
                  '</div>' +
                '</div>' +
              '</div>' +
            '</div>' +
          '</div>' +
          '<button type="button" class="pk-battle-exit-btn" id="pk-btl-close" title="잠시 나가기 (진행 저장)">✕ 나가기</button>' +
        '</div>' +
        '<div class="pk-dmg-layer" id="pk-dmg-layer"></div>' +
        '<div class="pk-capture-banner is-hidden" id="pk-capture-banner"></div>' +
        '<div class="pk-stage-steps" id="pk-stage-steps" aria-label="배틀 진행 단계">' +
          '<span class="pk-stage-step" data-step="step4" title="배틀 1단계">⚔️<span>1단계</span></span>' +
          '<span class="pk-stage-step-sep">›</span>' +
          '<span class="pk-stage-step" data-step="step6" title="배틀 2단계">📖<span>2단계</span></span>' +
          '<span class="pk-stage-step-sep">›</span>' +
          '<span class="pk-stage-step" data-step="crit" title="회심의 일격">⚡<span>회심</span></span>' +
        '</div>' +
      '</div>' +
      '<div class="pk-battle-glass-dock" id="pk-battle-panel"></div>' +
    '</div>';

  bindTouchSpeak(root);
  dex.playPokeCrySafe(enemyId);

  function updateStageSteps(cur) {
    const order = ['step4', 'step6', 'crit'];
    const activeIdx = cur === 'step4' ? 0 : (cur === 'step6' ? 1 : 2);
    root.querySelectorAll('.pk-stage-step').forEach((el) => {
      const st = el.getAttribute('data-step');
      const idx = order.indexOf(st);
      el.classList.toggle('is-active', idx === activeIdx);
      el.classList.toggle('is-done', idx >= 0 && idx < activeIdx);
    });
  }

  document.getElementById('pk-btl-close').addEventListener('click', () => {
    if (capturing) return;
    closeAndDispose(() => onExitMidway(prog));
  });

  function updateHpBar(val) {
    enemyHp = Math.max(0, Math.min(100, val));
    const fill = document.getElementById('pk-enemy-hp');
    const trail = document.getElementById('pk-enemy-hp-trail');
    const num = document.getElementById('pk-enemy-hp-num');
    if (fill) {
      fill.style.width = enemyHp + '%';
      fill.className = 'pk-hp-fill ' + hpColorClass(enemyHp);
    }
    if (trail) {
      setTimeout(() => {
        if (trail) trail.style.width = enemyHp + '%';
      }, 240);
    }
    if (num) num.textContent = enemyHp + '/100';
  }

  function spawnFloatingDamage(screenPos, text, isCritical) {
    const layer = document.getElementById('pk-dmg-layer');
    if (!layer) return;
    const x = screenPos && Number.isFinite(screenPos.x) ? screenPos.x : window.innerWidth * 0.68;
    const y = screenPos && Number.isFinite(screenPos.y) ? screenPos.y : window.innerHeight * 0.25;
    const el = document.createElement('div');
    el.className = 'pk-dmg-pop' + (isCritical ? ' is-crit' : '');
    el.textContent = text;
    el.style.left = Math.max(54, Math.min(window.innerWidth - 54, x)) + 'px';
    el.style.top = Math.max(88, Math.min(window.innerHeight * 0.50, y)) + 'px';
    layer.appendChild(el);

    if (window.gsap) {
      window.gsap.fromTo(
        el,
        { scale: isCritical ? 0.35 : 0.55, y: 12, opacity: 0 },
        {
          scale: isCritical ? 1.18 : 1.0,
          y: -46,
          opacity: 1,
          duration: 0.34,
          ease: 'back.out(2.0)',
          onComplete: () => {
            window.gsap.to(el, {
              y: -86,
              opacity: 0,
              duration: 0.65,
              delay: 0.28,
              ease: 'power2.in',
              onComplete: () => { if (el.parentNode) el.parentNode.removeChild(el); }
            });
          }
        }
      );
    } else {
      setTimeout(() => { if (el.parentNode) el.parentNode.removeChild(el); }, 1100);
    }
  }

  function setCaptureBanner(msg) {
    const b = document.getElementById('pk-capture-banner');
    if (!b) return;
    if (!msg) {
      b.classList.add('is-hidden');
      return;
    }
    b.textContent = msg;
    b.classList.remove('is-hidden');
    if (window.gsap) {
      window.gsap.fromTo(b, { scale: 0.82, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.24, ease: 'back.out(1.7)' });
    }
  }

  /* ----- 배틀 1단계: 4스텝 (영단어 빈칸 + 바로 아래 한글 뜻 · 영단어 전체 터치 발음 잠금, 한글 뜻 터치 TTS 유지!) ----- */
  function renderStep4() {
    const panel = document.getElementById('pk-battle-panel');
    if (!panel || closed) return;
    updateStageSteps('step4');
    const mask = dex.buildExMaskData(wordObj);
    const slots = mask.slots;
    const blocks = mask.blocks;
    let attackLocked = false;

    function draw() {
      const slotHtml = slots.map((s, idx) => {
        if (s.fixed) return '<span class="pk-s4-slot is-fixed">' + s.ch + '</span>';
        return '<button type="button" class="pk-s4-slot is-blank' + (s.filled ? ' is-filled' : '') + '" data-sidx="' + idx + '">' + (s.filled ? s.userCh : '') + '</button>';
      }).join('');

      const blkHtml = blocks.map((b) => (
        '<button type="button" class="pk-s4-blk' + (b.used ? ' is-used' : '') + '" data-bid="' + b.id + '"' + (b.used ? ' disabled' : '') + '>' + b.ch + '</button>'
      )).join('');

      panel.innerHTML =
        // 4스텝은 영단어 전체 발음 터치 의도적 잠금 (규칙 유지!)
        '<div class="pk-s4-slots">' + slotHtml + '</div>' +
        '<div class="pk-s4-mean-row">' +
          '<button type="button" class="pk-mean-pill" data-speak-ko="' + wordObj.meaning + '">' + wordObj.meaning + '</button>' +
        '</div>' +
        '<div class="pk-feedback is-glass" id="pk-s4-fb">빈칸에 알맞은 알파벳을 눌러 공격하자!</div>' +
        '<div class="pk-s4-blocks">' + blkHtml + '</div>';

      bindTouchSpeak(panel);

      panel.querySelectorAll('[data-sidx]').forEach((el) => {
        el.addEventListener('click', () => {
          if (attackLocked || (dex.isSpeaking && dex.isSpeaking())) return;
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

      panel.querySelectorAll('[data-bid]').forEach((el) => {
        el.addEventListener('click', () => {
          if (attackLocked || (dex.isSpeaking && dex.isSpeaking())) return;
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
              attackLocked = true;
              if (fb) { fb.className = 'pk-feedback is-glass is-ok'; fb.textContent = '⚡ 명중! ' + partner.ko + '의 에너지탄 발사!'; }
              playSound('hit');
              prog.step4Done = true;
              onProgressSaved(prog);

              const goNext = () => {
                if (closed) return;
                phase = 'step6';
                renderStep6();
              };
              if (engine && engine.playPokemonBattleAttack) {
                engine.playPokemonBattleAttack({
                  isCritical: false,
                  onImpact: (pos) => {
                    spawnFloatingDamage(pos, '-55 HP!', false);
                    updateHpBar(45);
                  },
                  onComplete: () => setTimeout(goNext, 260)
                });
              } else {
                updateHpBar(45);
                setTimeout(goNext, 800);
              }
            } else {
              if (fb) { fb.className = 'pk-feedback is-glass is-bad'; fb.textContent = '앗, 글자가 조금 달라! 뜻을 눌러 듣고 다시 넣어 보자!'; }
              playSound('bad');
              setTimeout(() => {
                if (closed) return;
                slots.forEach((s) => { if (!s.fixed) { s.filled = false; s.userCh = ''; s.blockId = null; } });
                blocks.forEach((b) => { b.used = false; });
                draw();
              }, 640);
            }
          }
        });
      });
    }

    draw();
  }

  /* ----- 배틀 2단계: 6스텝 (진입 시 한글 안내 + 영어 문장 2회 자동 재생 · 보기 선택 후 확인 버튼 제출) ----- */
  function renderStep6() {
    const panel = document.getElementById('pk-battle-panel');
    if (!panel || closed) return;
    updateStageSteps('step6');
    const choices = dex.buildStep6Choices(wordObj);
    const maskedEn = String(wordObj.sentEn || ('I see {{' + cleanEn + '}}.')).replace(/\{\{.*?\}\}/g, ' [ ___ ] ');
    const fullEn = dex.cleanWordText(wordObj.sentEn || cleanEn);
    let locked = false;
    let selectedIdx = null;

    panel.innerHTML =
      '<div class="pk-s6-sent-box is-glass">' +
        '<button type="button" class="pk-s6-en" data-speak-en="' + fullEn + '">' + maskedEn + '</button>' +
        '<button type="button" class="pk-s6-ko" data-speak-ko="' + wordObj.sentKo + '">' + wordObj.sentKo + '</button>' +
      '</div>' +
      '<div class="pk-feedback is-glass is-empty" id="pk-s6-fb"></div>' +
      '<div class="pk-choice-grid pk-choice-grid-3d">' +
        choices.map((c, idx) => (
          '<button type="button" class="pk-choice-btn pk-choice-3d is-en" data-s6idx="' + idx + '">' + c.word + '</button>'
        )).join('') +
      '</div>' +
      '<button type="button" class="w-primary-btn is-green pk-confirm-btn pk-s6-confirm" id="pk-s6-submit" disabled>확인</button>';

    bindTouchSpeak(panel);

    // 진입 시: 한글 멘트("문장에 알맞은 영단어를 골라 공격하자") → 영어 문장 2회 연속 재생 (재생 중 버튼 자동 잠금)
    dex.speakSequence([
      { text: '문장에 알맞은 영단어를 골라 공격하자', lang: 'ko', pauseMs: 360 },
      { text: fullEn, lang: 'en', pauseMs: 440 },
      { text: fullEn, lang: 'en', pauseMs: 0 }
    ]);

    const submitBtn = document.getElementById('pk-s6-submit');
    const choiceBtns = Array.from(panel.querySelectorAll('[data-s6idx]'));

    choiceBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        if (locked || btn.disabled || (dex.isSpeaking && dex.isSpeaking())) return;
        const idx = Number(btn.getAttribute('data-s6idx'));
        selectedIdx = idx;
        choiceBtns.forEach((b) => b.classList.toggle('is-selected', b === btn));
        if (submitBtn) submitBtn.disabled = false;
        playSound('pop');
        dex.speakEnglish(choices[idx].word);
      });
    });

    if (submitBtn) {
      submitBtn.addEventListener('click', () => {
        if (locked || selectedIdx === null || (dex.isSpeaking && dex.isSpeaking())) return;
        const pick = choices[selectedIdx];
        const btn = choiceBtns[selectedIdx];
        const fb = document.getElementById('pk-s6-fb');
        if (pick.isCorrect) {
          locked = true;
          if (btn) {
            btn.classList.remove('is-selected');
            btn.classList.add('is-correct');
          }
          submitBtn.disabled = true;
          if (fb) {
            fb.className = 'pk-feedback is-glass is-ok';
            fb.textContent = '💥 대성공! ' + enemy.ko + '의 체력이 간당간당해!';
          }
          playSound('hit');
          prog.step6Done = true;
          onProgressSaved(prog);

          const goNext = () => {
            if (closed) return;
            phase = 'crit_choice';
            renderCritChoice();
          };
          if (engine && engine.playPokemonBattleAttack) {
            engine.playPokemonBattleAttack({
              isCritical: false,
              onImpact: (pos) => {
                spawnFloatingDamage(pos, '-35 HP!', false);
                updateHpBar(10);
              },
              onComplete: () => setTimeout(goNext, 260)
            });
          } else {
            updateHpBar(10);
            setTimeout(goNext, 800);
          }
        } else {
          if (btn) {
            btn.classList.remove('is-selected');
            btn.classList.add('is-wrong');
            btn.disabled = true;
          }
          selectedIdx = null;
          submitBtn.disabled = true;
          if (fb) {
            fb.className = 'pk-feedback is-glass is-bad';
            fb.textContent = '아쉬워! 문장을 눌러 듣고 다른 단어를 골라 확인을 눌러 봐!';
          }
          playSound('bad');
        }
      });
    }
  }

  /* ----- 보너스 선택: 회심의 일격 or 바로 몬스터볼 포획 ----- */
  function renderCritChoice() {
    const panel = document.getElementById('pk-battle-panel');
    if (!panel || closed) return;
    updateStageSteps('crit');
    panel.innerHTML =
      '<div class="pk-crit-desc is-glass">' +
        '<b>' + enemy.ko + '</b> 체력이 거의 다 떨어졌어!<br/>원어민 발음을 따라 외쳐 <b>⚡ 회심의 일격(+15캐쉬)</b>으로 마무리할까?' +
      '</div>' +
      '<div class="pk-crit-btns">' +
        '<button type="button" class="pk-glass-cta is-gold" id="pk-try-crit">🎤 회심의 일격 도전! (+15캐쉬)</button>' +
        '<button type="button" class="pk-glass-cta is-catch" id="pk-skip-crit">🔴 바로 몬스터볼 던지기!</button>' +
      '</div>';

    document.getElementById('pk-try-crit').addEventListener('click', () => {
      if (dex.isSpeaking && dex.isSpeaking()) return;
      renderCritMicStep();
    });
    document.getElementById('pk-skip-crit').addEventListener('click', () => {
      if (dex.isSpeaking && dex.isSpeaking()) return;
      startCaptureSequence(0);
    });
  }

  function renderCritMicStep() {
    const panel = document.getElementById('pk-battle-panel');
    if (!panel || closed) return;
    updateStageSteps('crit');
    let listening = false;

    panel.innerHTML =
      '<div class="pk-feedback is-glass" id="pk-crit-fb">🎧 원어민 발음을 잘 들어 보자!</div>' +
      '<div class="pk-crit-replay-row">' +
        '<button type="button" class="pk-mini-glass-btn pk-crit-replay-btn" id="pk-crit-hear">다시 듣기</button>' +
      '</div>' +
      '<div class="pk-mic-zone">' +
        '<button type="button" class="pk-mic-wave-btn" id="pk-crit-mic">' +
          '<span class="pk-mic-ring r1"></span>' +
          '<span class="pk-mic-ring r2"></span>' +
          '<span class="pk-mic-core">🎤</span>' +
          '<span class="pk-mic-lbl" id="pk-mic-lbl">눌러서 공격 외치기!</span>' +
        '</button>' +
        '<button type="button" class="pk-mini-glass-btn is-pass" id="pk-crit-pass">🔴 바로 포획</button>' +
      '</div>';

    const fb = document.getElementById('pk-crit-fb');
    const micBtn = document.getElementById('pk-crit-mic');
    const micLbl = document.getElementById('pk-mic-lbl');

    const hearWord = () => {
      if (dex.isSpeaking && dex.isSpeaking()) return;
      if (fb) { fb.className = 'pk-feedback is-glass'; fb.textContent = '🎧 원어민 발음을 잘 들어 보자!'; }
      dex.speakEnglish(cleanEn, () => {
        if (!closed && fb && !listening) fb.textContent = '🎤 마이크 버튼을 누르고 영단어를 힘차게 외쳐 봐!';
      });
    };
    hearWord();

    document.getElementById('pk-crit-hear').addEventListener('click', hearWord);
    document.getElementById('pk-crit-pass').addEventListener('click', () => {
      if (dex.isSpeaking && dex.isSpeaking()) return;
      startCaptureSequence(0);
    });

    micBtn.addEventListener('click', () => {
      if (listening || capturing || (dex.isSpeaking && dex.isSpeaking())) return;
      listening = true;
      micBtn.classList.add('is-listening');
      if (micLbl) micLbl.textContent = '듣는 중... 크게 외쳐!';
      if (fb) { fb.className = 'pk-feedback is-glass'; fb.textContent = '🎤 지금 영단어를 따라 말해 봐!'; }

      let resolved = false;
      let stream = null;
      let recog = null;
      let aCtx = null;

      const finishAttempt = (success, heardTxt) => {
        if (resolved) return;
        resolved = true;
        listening = false;
        micBtn.classList.remove('is-listening');
        try { if (recog) recog.stop(); } catch (_) {}
        try { if (stream) stream.getTracks().forEach((t) => t.stop()); } catch (_) {}
        try { if (aCtx) aCtx.close(); } catch (_) {}

        if (success) {
          if (fb) {
            fb.className = 'pk-feedback is-glass is-ok';
            fb.textContent = '⚡ 회심의 일격 발동!' + (heardTxt ? (' ("' + heardTxt + '")') : '') + ' (+15캐쉬!)';
          }
          if (micLbl) micLbl.textContent = '⚡ 크리티컬!';
          playSound('hit');
          if (engine && engine.playPokemonBattleAttack) {
            engine.playPokemonBattleAttack({
              isCritical: true,
              onImpact: (pos) => {
                spawnFloatingDamage(pos, '⚡ 회심의 일격! -100 HP!', true);
                updateHpBar(0);
              },
              onComplete: () => setTimeout(() => startCaptureSequence(15), 320)
            });
          } else {
            updateHpBar(0);
            setTimeout(() => startCaptureSequence(15), 600);
          }
        } else {
          if (micLbl) micLbl.textContent = '🎤 다시 공격 외치기!';
          if (fb) {
            fb.className = 'pk-feedback is-glass is-bad';
            fb.textContent = '조금 더 크게 외쳐 볼까? 발음 흉내만 내도 크리티컬!';
          }
          playSound('bad');
        }
      };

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
              if (rms > 0.042) loudFrames += 1;
              if (loudFrames >= 3) {
                finishAttempt(true, '');
                return;
              }
              requestAnimationFrame(checkVol);
            };
            requestAnimationFrame(checkVol);
          })
          .catch(() => {});
      }

      setTimeout(() => {
        if (!resolved) finishAttempt(false, '');
      }, 2800);
    });
  }

  /* ----- 최종 클리어: 3D 몬스터볼 포획 연출 → 실물 홀로그램 카드 획득 모달 ----- */
  function startCaptureSequence(critBonus) {
    if (capturing || closed) return;
    capturing = true;
    updateHpBar(0);

    const panel = document.getElementById('pk-battle-panel');
    if (panel) {
      panel.innerHTML =
        '<div class="pk-capture-dock-msg">' +
          '<div class="pk-capture-ball-ico">🔴</div>' +
          '<div class="pk-capture-dock-txt" id="pk-cap-dock-txt">몬스터볼을 던졌어! ' + enemy.ko + '을(를) 잡는 중...</div>' +
        '</div>';
    }

    const updateDockTxt = (txt) => {
      const el = document.getElementById('pk-cap-dock-txt');
      if (el) el.textContent = txt;
    };

    if (engine && engine.playPokemonBattleCapture) {
      engine.playPokemonBattleCapture({
        onThrow: () => {
          playBallSfx('throw');
          setCaptureBanner('🔴 가라! 몬스터볼!');
        },
        onAbsorb: () => {
          playBallSfx('absorb');
          setCaptureBanner('✨ 붉은 빛으로 ' + enemy.ko + ' 흡수!');
          updateDockTxt(enemy.ko + '이(가) 몬스터볼 안으로 들어갔어!');
        },
        onShake: (num) => {
          playBallSfx('shake');
          const dots = '.'.repeat(num);
          setCaptureBanner('두근두근' + dots + ' (' + num + '/3)');
          updateDockTxt('흔들흔들' + dots + ' 제발 잡혀라! (' + num + '/3)');
        },
        onCaught: (pos) => {
          playBallSfx('click');
          playSound('win');
          dex.playPokeCrySafe(enemyId);
          spawnFloatingDamage(pos, '⭐ 찰칵! 포획 성공!', true);
          setCaptureBanner('🎉 찰칵! 야생 ' + enemy.ko + ' 포획 성공!');
          updateDockTxt('🎉 신난다! ' + enemy.ko + ' 실물 홀로그램 카드를 획득했어!');
          setTimeout(() => showHoloRewardModal(critBonus), 1050);
        }
      });
    } else {
      playBallSfx('click');
      playSound('win');
      dex.playPokeCrySafe(enemyId);
      setTimeout(() => showHoloRewardModal(critBonus), 450);
    }
  }

  function showHoloRewardModal(critBonus) {
    if (closed) return;
    prog.cleared = true;

    const rewardInfo = onBattleCleared({
      enemyId,
      wildId: enemyId,
      wordText: cleanEn,
      critBonus: critBonus || 0,
      critical: (critBonus || 0) > 0
    }) || {};

    const curPk = WorldApp.state.getPokemonState();
    let isNowPartner = (curPk.partnerId || 25) === enemyId;

    const renderReward = () => {
      root.innerHTML =
        '<div class="w-backdrop pk-reward-backdrop">' +
          '<div class="w-modal pk-reward-modal" role="dialog" aria-modal="true" aria-label="포켓몬 홀로그램 카드 획득">' +
            '<div class="w-modal-head pk-modal-head pk-reward-head">' +
              '<h2 class="w-modal-title">🎉 ' + enemy.ko + ' 포획 완료!</h2>' +
              '<button type="button" class="w-close-btn" id="pk-win-close">✕</button>' +
            '</div>' +
            '<div class="w-modal-body pk-reward-body">' +
              '<div class="pk-tilt-hint">👆 카드를 손가락으로 기울여 홀로그램 광택을 감상해 보세요!</div>' +
              dex.renderHoloCardHtml(enemyId, rewardInfo.card || { words: [cleanEn] }, {
                stampWord: cleanEn,
                stampMeaning: wordObj && wordObj.meaning ? wordObj.meaning : ''
              }) +
              '<div class="pk-reward-summary">' +
                '<b>' + enemy.ko + '</b> 실물 홀로그램 카드 획득! ' +
                '<span class="pk-reward-cash">+' + (rewardInfo.bonusCash || (critBonus > 0 ? 20 : 15)) + '캐쉬</span>' +
                (critBonus > 0 ? ' <span class="pk-reward-crit-tag">⚡ 회심의 일격!</span>' : '') +
              '</div>' +
              '<div class="pk-reward-actions">' +
                '<button type="button" class="w-primary-btn ' + (isNowPartner ? 'is-slate' : 'is-gold') + '" id="pk-win-partner"' + (isNowPartner ? ' disabled' : '') + '>' +
                  (isNowPartner ? '⭐ 현재 파트너' : '⭐ 파트너로 지정하기') +
                '</button>' +
                '<div class="pk-reward-row">' +
                  '<button type="button" class="w-primary-btn is-blue" id="pk-win-stay">⚽ 구장 복습</button>' +
                  '<button type="button" class="w-primary-btn is-green" id="pk-win-next">✨ 다음 새 단어!</button>' +
                '</div>' +
              '</div>' +
            '</div>' +
          '</div>' +
        '</div>';

      dex.bindHoloCardTilt(root);
      if (window.gsap) {
        const cardEl = root.querySelector('.pk-holo-card');
        if (cardEl) {
          window.gsap.fromTo(
            cardEl,
            { scale: 0.55, rotateY: -36, opacity: 0 },
            { scale: 1, rotateY: 0, opacity: 1, duration: 0.65, ease: 'back.out(1.45)' }
          );
        }
      }

      const partnerBtn = document.getElementById('pk-win-partner');
      if (partnerBtn && !isNowPartner) {
        partnerBtn.addEventListener('click', () => {
          WorldApp.state.setPokemonPartner(enemyId);
          dex.playPokeCrySafe(enemyId);
          isNowPartner = true;
          onPartnerChanged({ id: enemyId, name: enemy.ko, ko: enemy.ko });
          renderReward();
        });
      }
      document.getElementById('pk-win-close').addEventListener('click', () => {
        closeAndDispose(() => onExitMidway(prog));
      });
      document.getElementById('pk-win-stay').addEventListener('click', () => {
        closeAndDispose(() => onExitMidway(prog));
      });
      document.getElementById('pk-win-next').addEventListener('click', () => {
        closeAndDispose(() => onNextCycle());
      });
    };

    renderReward();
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
