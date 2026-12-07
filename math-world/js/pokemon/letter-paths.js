/* =========================================================
   js/pokemon/letter-paths.js · 알파벳 A-Z / a-z 부드러운 SVG Cubic Bezier 따라쓰기 경로 (0..100 좌표계)
   - 기존 js/pokemon-battle.js에서 정적 경로 데이터 & 샘플링 유틸 분리
   ========================================================= */

export const LETTER_PATHS = {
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

export function getPathSpecForChar(ch) {
  if (LETTER_PATHS[ch]) return LETTER_PATHS[ch];
  const low = String(ch || 'a').toLowerCase();
  return LETTER_PATHS[low] || LETTER_PATHS.a;
}

export function sampleSvgPathNorm(dStr, stepCount = 48) {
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

export function drawSmoothSamples(ctx, samples, W, H, maxIdx) {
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
