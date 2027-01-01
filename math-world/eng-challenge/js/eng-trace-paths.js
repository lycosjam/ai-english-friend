/* =========================================================
 * math-world/eng-challenge/js/eng-trace-paths.js
 * 4선지 기준(yTop=18, yMid=44, yBase=72, yBot=90) 알파벳 획순 경로 & 샘플러
 * - 한 글자씩 모드 & 전체 단어 모드 공용 (폰트-경로 어긋남 0%)
 * ========================================================= */
(function (global) {
  'use strict';
  const EngApp = (global.EngApp = global.EngApp || {});

  // 각 글자 좌표계: x in [0..100], y in [0..100] (yTop=18, yMid=44, yBase=72, yBot=90)
  // w: 전체 단어 배치 시 상대 폭 비율 (기본 0.72)
  const GLYPHS = {
    a: { w: 0.74, strokes: [
      'M 70 50 C 64 43 44 43 35 51 C 27 59 29 70 43 72 C 55 73 66 68 70 60',
      'M 70 44 L 70 72'
    ]},
    b: { w: 0.74, strokes: [
      'M 32 18 L 32 72',
      'M 32 52 C 40 42 62 42 69 52 C 74 60 69 71 54 72 C 43 73 36 69 32 64'
    ]},
    c: { w: 0.68, strokes: [
      'M 69 49 C 61 42 40 42 33 52 C 27 61 33 72 48 72 C 58 72 66 69 70 64'
    ]},
    d: { w: 0.74, strokes: [
      'M 68 51 C 61 42 40 42 33 52 C 27 61 33 72 48 72 C 58 72 65 68 68 62',
      'M 68 18 L 68 72'
    ]},
    e: { w: 0.72, strokes: [
      'M 31 58 L 70 58 C 71 48 61 43 50 43 C 36 43 29 51 30 60 C 31 69 42 73 56 72 C 63 71 67 69 70 66'
    ]},
    f: { w: 0.56, strokes: [
      'M 66 22 C 58 16 45 18 44 29 L 44 72',
      'M 30 44 L 62 44'
    ]},
    g: { w: 0.74, strokes: [
      'M 68 50 C 61 42 41 42 34 51 C 27 59 33 69 47 71 C 57 72 65 67 68 61',
      'M 68 44 L 68 78 C 68 87 56 91 44 90 C 38 89 34 87 32 84'
    ]},
    h: { w: 0.74, strokes: [
      'M 32 18 L 32 72',
      'M 32 53 C 39 42 60 42 66 51 L 68 72'
    ]},
    i: { w: 0.36, strokes: [
      'M 50 44 L 50 72',
      'M 50 28 L 50 32'
    ]},
    j: { w: 0.44, strokes: [
      'M 56 44 L 56 77 C 56 87 46 91 36 88 C 33 87 31 85 30 83',
      'M 56 28 L 56 32'
    ]},
    k: { w: 0.70, strokes: [
      'M 32 18 L 32 72',
      'M 66 44 L 34 58',
      'M 42 54 L 68 72'
    ]},
    l: { w: 0.36, strokes: [
      'M 50 18 L 50 72'
    ]},
    m: { w: 0.96, strokes: [
      'M 18 44 L 18 72',
      'M 18 53 C 24 42 44 42 50 52 L 50 72',
      'M 50 53 C 56 42 76 42 82 52 L 82 72'
    ]},
    n: { w: 0.74, strokes: [
      'M 32 44 L 32 72',
      'M 32 53 C 39 42 61 42 67 52 L 68 72'
    ]},
    o: { w: 0.74, strokes: [
      'M 50 43 C 34 43 27 52 29 61 C 31 70 42 73 53 72 C 67 70 73 60 70 51 C 67 45 59 43 50 43'
    ]},
    p: { w: 0.74, strokes: [
      'M 32 44 L 32 90',
      'M 32 51 C 40 42 62 42 68 52 C 73 61 66 71 52 72 C 43 73 36 69 32 64'
    ]},
    q: { w: 0.74, strokes: [
      'M 68 51 C 61 42 40 42 33 52 C 27 61 33 71 48 72 C 58 72 65 68 68 63',
      'M 68 44 L 68 90'
    ]},
    r: { w: 0.56, strokes: [
      'M 36 44 L 36 72',
      'M 36 53 C 42 44 55 43 66 46'
    ]},
    s: { w: 0.68, strokes: [
      'M 66 48 C 59 42 40 42 35 49 C 31 54 39 57 52 59 C 65 61 70 66 64 70 C 57 74 39 73 32 67'
    ]},
    t: { w: 0.54, strokes: [
      'M 48 22 L 48 64 C 48 70 55 73 63 71',
      'M 32 44 L 64 44'
    ]},
    u: { w: 0.74, strokes: [
      'M 32 44 L 32 61 C 32 70 44 73 56 71 C 62 69 66 66 68 61',
      'M 68 44 L 68 72'
    ]},
    v: { w: 0.70, strokes: [
      'M 28 44 L 50 72 L 72 44'
    ]},
    w: { w: 0.94, strokes: [
      'M 18 44 L 33 72 L 50 51 L 67 72 L 82 44'
    ]},
    x: { w: 0.70, strokes: [
      'M 30 44 L 70 72',
      'M 70 44 L 30 72'
    ]},
    y: { w: 0.70, strokes: [
      'M 30 44 L 50 67',
      'M 70 44 L 40 90'
    ]},
    z: { w: 0.68, strokes: [
      'M 30 44 L 70 44 L 30 72 L 70 72'
    ]},
    I: { w: 0.52, strokes: [
      'M 34 18 L 66 18',
      'M 50 18 L 50 72',
      'M 34 72 L 66 72'
    ]}
  };

  const sampleCache = new Map();
  let probeEl = null;

  function getGlyph(ch) {
    if (GLYPHS[ch]) return GLYPHS[ch];
    const low = String(ch || 'a').toLowerCase();
    return GLYPHS[low] || GLYPHS.a;
  }

  function samplePath(dStr, steps) {
    const count = steps || 36;
    const key = dStr + '|' + count;
    if (sampleCache.has(key)) return sampleCache.get(key);
    const pts = [];
    try {
      if (!probeEl) probeEl = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      probeEl.setAttribute('d', dStr);
      const total = probeEl.getTotalLength();
      if (total > 0.01) {
        for (let i = 0; i <= count; i++) {
          const p = probeEl.getPointAtLength((i / count) * total);
          pts.push([p.x / 100, p.y / 100]);
        }
      }
    } catch (_) {}
    if (pts.length < 2) pts.push([0.35, 0.44], [0.65, 0.72]);
    sampleCache.set(key, pts);
    return pts;
  }

  // 글자 1개 또는 단어 전체를 캔버스 픽셀 좌표의 획 배열로 변환
  // 반환: [{ charIdx, strokeIdx, isDot, pts: [{x, y}, ...] }, ...]
  function layoutWordStrokes(wordStr, cssW, cssH) {
    const chars = String(wordStr || '').split('').filter(function (c) { return /[a-zA-Z]/.test(c); });
    if (!chars.length) chars.push('a');

    const padX = 18;
    const usableW = Math.max(120, cssW - padX * 2);
    const cellH = cssH;
    const gapUnit = 0.08;
    let totalUnits = 0;
    const glyphs = chars.map(function (ch) { return getGlyph(ch); });
    glyphs.forEach(function (g, i) {
      totalUnits += g.w + (i > 0 ? gapUnit : 0);
    });

    // 한 글자일 때는 캔버스 높이 비율로 크게, 여러 글자일 때는 가로 폭에 맞춤
    const maxScaleByH = cellH;
    const maxScaleByW = usableW / Math.max(0.5, totalUnits);
    const scale = Math.min(maxScaleByH, maxScaleByW);

    const drawW = totalUnits * scale;
    let curX = (cssW - drawW) * 0.5;
    // 세로는 4선지(18, 44, 72, 90)에 그대로 고정(scaleY = cssH)
    const strokesOut = [];

    chars.forEach(function (ch, cIdx) {
      const g = glyphs[cIdx];
      const boxW = g.w * scale;
      // 각 글자의 0..100 X범위를 boxW 중심에 매핑
      const cellX0 = curX + (boxW - scale) * 0.5;
      g.strokes.forEach(function (dStr, sIdx) {
        const normPts = samplePath(dStr, 32);
        const pxPts = normPts.map(function (np) {
          return { x: cellX0 + np[0] * scale, y: np[1] * cssH };
        });
        const first = pxPts[0];
        const last = pxPts[pxPts.length - 1];
        const span = Math.hypot(last.x - first.x, last.y - first.y);
        strokesOut.push({
          ch: ch,
          charIdx: cIdx,
          strokeIdx: sIdx,
          isDot: span < 12,
          pts: pxPts
        });
      });
      curX += boxW + gapUnit * scale;
    });

    return { chars: chars, scale: scale, strokes: strokesOut };
  }

  // 부드러운 칭찬 효과음 (WebAudio)
  let sfxCtx = null;
  function playChime(kind) {
    try {
      if (!sfxCtx) sfxCtx = new (global.AudioContext || global.webkitAudioContext)();
      if (sfxCtx.state === 'suspended') sfxCtx.resume();
      const now = sfxCtx.currentTime;
      const notes = kind === 'word' ? [523.25, 659.25, 783.99, 1046.5] : [587.33, 880];
      notes.forEach(function (freq, idx) {
        const osc = sfxCtx.createOscillator();
        const gain = sfxCtx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now + idx * 0.065);
        gain.gain.setValueAtTime(0.001, now + idx * 0.065);
        gain.gain.linearRampToValueAtTime(0.14, now + idx * 0.065 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.065 + 0.28);
        osc.connect(gain);
        gain.connect(sfxCtx.destination);
        osc.start(now + idx * 0.065);
        osc.stop(now + idx * 0.065 + 0.30);
      });
    } catch (_) {}
  }

  EngApp.tracePaths = {
    getGlyph: getGlyph,
    layoutWordStrokes: layoutWordStrokes,
    playChime: playChime
  };
})(window);
