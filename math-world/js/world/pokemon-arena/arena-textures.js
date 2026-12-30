/* =========================================================
   js/world/pokemon-arena/arena-textures.js · 3D 포켓몬 스타디움 셰이더 & Canvas 2D 프로시저럴 텍스처
   ========================================================= */
import * as THREE from '../../../vendor/three.module.js';

export const PK_SKY_VERT = /* glsl */ `
  varying vec3 vWorldPos;
  void main() {
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

export const PK_SKY_FRAG = /* glsl */ `
  varying vec3 vWorldPos;
  void main() {
    float h = clamp(normalize(vWorldPos).y, -0.15, 1.0);
    vec3 horizon = vec3(0.99, 0.65, 0.34);
    vec3 midSky = vec3(0.22, 0.52, 0.92);
    vec3 zenith = vec3(0.11, 0.22, 0.52);
    vec3 col = mix(horizon, midSky, smoothstep(-0.04, 0.28, h));
    col = mix(col, zenith, smoothstep(0.24, 0.82, h));
    gl_FragColor = vec4(col, 1.0);
  }
`;

export const PK_STAND_VERT = /* glsl */ `
  uniform float uTime;
  uniform float uHitWobble;
  varying vec2 vUv;
  void main() {
    vUv = uv;
    vec3 pos = position;
    float breathe = sin(uTime * 2.9);
    float anchorY = uv.y;
    pos.y += anchorY * breathe * 0.036;
    pos.x *= 1.0 - breathe * 0.016;
    if (uHitWobble > 0.001) {
      pos.x += sin(uv.y * 14.0 + uTime * 46.0) * 0.16 * uHitWobble;
      pos.y -= 0.07 * uHitWobble * (1.0 - anchorY);
    }
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

export const PK_STAND_FRAG = /* glsl */ `
  uniform sampler2D uMap;
  uniform float uFlash;
  uniform float uAbsorb;
  uniform vec3 uElementColor;
  varying vec2 vUv;
  void main() {
    vec4 c = texture2D(uMap, vUv);
    if (c.a < 0.06) discard;
    vec3 col = c.rgb;
    float edge = smoothstep(0.32, 0.56, length(vUv - vec2(0.5)));
    col += uElementColor * edge * 0.09;
    col = mix(col, vec3(1.0, 0.99, 0.92), clamp(uFlash, 0.0, 1.0));
    if (uAbsorb > 0.001) {
      vec3 redBeam = vec3(1.0, 0.18, 0.28);
      col = mix(col, redBeam * 1.45, clamp(uAbsorb, 0.0, 1.0));
    }
    gl_FragColor = vec4(col, c.a);
  }
`;

export function pkMakeTurfTexture() {
  const cvs = document.createElement('canvas');
  cvs.width = 1024;
  cvs.height = 1024;
  const ctx = cvs.getContext('2d');
  const cx = 512, cy = 512;

  ctx.fillStyle = '#15803D';
  ctx.fillRect(0, 0, 1024, 1024);

  const stripeW = 1024 / 12;
  for (let i = 0; i < 12; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#15803D' : '#22C55E';
    ctx.fillRect(0, i * stripeW, 1024, stripeW);
  }

  const rad = ctx.createRadialGradient(cx, cy, 40, cx, cy, 512);
  rad.addColorStop(0, 'rgba(134, 239, 172, 0.22)');
  rad.addColorStop(0.65, 'rgba(22, 163, 74, 0.04)');
  rad.addColorStop(1, 'rgba(5, 46, 22, 0.42)');
  ctx.fillStyle = rad;
  ctx.fillRect(0, 0, 1024, 1024);

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.92)';
  ctx.lineWidth = 10;

  ctx.beginPath();
  ctx.arc(cx, cy, 456, 0, Math.PI * 2);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(56, cy);
  ctx.lineTo(968, cy);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(cx, cy, 118, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.arc(cx, cy, 14, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeRect(cx - 210, 82, 420, 150);
  ctx.strokeRect(cx - 210, 1024 - 232, 420, 150);

  ctx.beginPath();
  ctx.arc(cx, 232, 82, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx, 1024 - 232, 82, 1.15 * Math.PI, 1.85 * Math.PI);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(cvs);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

export function pkMakeCrowdTexture() {
  const cvs = document.createElement('canvas');
  cvs.width = 1024;
  cvs.height = 256;
  const ctx = cvs.getContext('2d');

  const bg = ctx.createLinearGradient(0, 0, 0, 256);
  bg.addColorStop(0, '#0F172A');
  bg.addColorStop(0.55, '#1E293B');
  bg.addColorStop(1, '#334155');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1024, 256);

  for (let row = 0; row < 6; row++) {
    const y = 26 + row * 34;
    ctx.fillStyle = row % 2 === 0 ? 'rgba(30, 58, 138, 0.85)' : 'rgba(15, 23, 42, 0.9)';
    ctx.fillRect(0, y, 1024, 28);
    ctx.fillStyle = 'rgba(148, 163, 184, 0.25)';
    ctx.fillRect(0, y, 1024, 2);
  }

  const palette = ['#FACC15', '#38BDF8', '#F472B6', '#4ADE80', '#FB923C', '#FFFFFF', '#C084FC'];
  for (let i = 0; i < 420; i++) {
    const x = (Math.sin(i * 78.233) * 0.5 + 0.5) * 1024;
    const row = i % 6;
    const y = 36 + row * 34 + (Math.cos(i * 19.7) * 5);
    ctx.fillStyle = palette[i % palette.length];
    ctx.globalAlpha = 0.55 + (i % 4) * 0.11;
    ctx.beginPath();
    ctx.arc(x, y, 3.2 + (i % 2) * 1.4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  const led = ctx.createLinearGradient(0, 224, 1024, 224);
  led.addColorStop(0, '#0284C7');
  led.addColorStop(0.25, '#FACC15');
  led.addColorStop(0.5, '#10B981');
  led.addColorStop(0.75, '#F97316');
  led.addColorStop(1, '#0284C7');
  ctx.fillStyle = led;
  ctx.fillRect(0, 228, 1024, 14);

  const tex = new THREE.CanvasTexture(cvs);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.repeat.set(3, 1);
  return tex;
}

export function pkMakeScoreboardTexture() {
  const cvs = document.createElement('canvas');
  cvs.width = 512;
  cvs.height = 224;
  const ctx = cvs.getContext('2d');

  const g = ctx.createLinearGradient(0, 0, 512, 224);
  g.addColorStop(0, '#020617');
  g.addColorStop(0.5, '#0F172A');
  g.addColorStop(1, '#1E1B4B');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 224);

  ctx.strokeStyle = '#38BDF8';
  ctx.lineWidth = 8;
  ctx.strokeRect(10, 10, 492, 204);
  ctx.strokeStyle = '#FACC15';
  ctx.lineWidth = 3;
  ctx.strokeRect(20, 20, 472, 184);

  ctx.fillStyle = '#FACC15';
  ctx.font = '900 34px "Jua", "Noto Sans KR", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('⚡ POKÉMON STADIUM ⚡', 256, 72);

  ctx.fillStyle = '#38BDF8';
  ctx.font = '800 22px "Noto Sans KR", sans-serif';
  ctx.fillText('CHAMPIONSHIP BATTLE ARENA', 256, 122);

  const cols = ['#22C55E', '#38BDF8', '#FACC15', '#F97316', '#EC4899'];
  for (let i = 0; i < 20; i++) {
    const bh = 18 + Math.abs(Math.sin(i * 0.72)) * 34;
    ctx.fillStyle = cols[i % cols.length];
    ctx.fillRect(54 + i * 20.5, 192 - bh, 14, bh);
  }

  const tex = new THREE.CanvasTexture(cvs);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function pkMakeMagicCircleTexture(colorHex) {
  const cvs = document.createElement('canvas');
  cvs.width = 256;
  cvs.height = 256;
  const ctx = cvs.getContext('2d');
  const cx = 128, cy = 128;

  ctx.clearRect(0, 0, 256, 256);

  const glow = ctx.createRadialGradient(cx, cy, 18, cx, cy, 124);
  glow.addColorStop(0, 'rgba(255,255,255,0.22)');
  glow.addColorStop(0.55, colorHex + '44');
  glow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 256, 256);

  ctx.strokeStyle = colorHex;
  ctx.shadowColor = colorHex;
  ctx.shadowBlur = 12;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(cx, cy, 110, 0, Math.PI * 2);
  ctx.stroke();

  ctx.lineWidth = 4;
  ctx.setLineDash([18, 12]);
  ctx.beginPath();
  ctx.arc(cx, cy, 92, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 2.5;
  for (let tri = 0; tri < 2; tri++) {
    ctx.beginPath();
    for (let i = 0; i <= 3; i++) {
      const a = (i / 3) * Math.PI * 2 + (tri * Math.PI) / 3;
      const x = cx + Math.cos(a) * 78;
      const y = cy + Math.sin(a) * 78;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  ctx.fillStyle = '#FFFFFF';
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(cx + Math.cos(a) * 101, cy + Math.sin(a) * 101, 4, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(cvs);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function pkMakeBokehTexture() {
  const cvs = document.createElement('canvas');
  cvs.width = 64;
  cvs.height = 64;
  const ctx = cvs.getContext('2d');
  const g = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
  g.addColorStop(0, 'rgba(255, 253, 230, 1)');
  g.addColorStop(0.35, 'rgba(250, 204, 21, 0.85)');
  g.addColorStop(0.7, 'rgba(251, 146, 60, 0.25)');
  g.addColorStop(1, 'rgba(251, 146, 60, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(cvs);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function pkMakeSoftShadowTexture() {
  const cvs = document.createElement('canvas');
  cvs.width = 128;
  cvs.height = 128;
  const ctx = cvs.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 6, 64, 64, 60);
  g.addColorStop(0, 'rgba(2, 6, 23, 0.62)');
  g.addColorStop(0.55, 'rgba(2, 6, 23, 0.30)');
  g.addColorStop(1, 'rgba(2, 6, 23, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(cvs);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function pkMakeFallbackSpriteTexture(colorHex) {
  const cvs = document.createElement('canvas');
  cvs.width = 256;
  cvs.height = 256;
  const ctx = cvs.getContext('2d');
  const g = ctx.createRadialGradient(128, 128, 18, 128, 128, 105);
  g.addColorStop(0, '#FFFFFF');
  g.addColorStop(0.45, colorHex || '#38BDF8');
  g.addColorStop(1, 'rgba(15,23,42,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(128, 128, 105, 0, Math.PI * 2);
  ctx.fill();
  const tex = new THREE.CanvasTexture(cvs);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function pkBuildLightningGeo(start, end, segments = 8) {
  const pts = [];
  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const p = new THREE.Vector3().lerpVectors(start, end, t);
    if (i > 0 && i < segments) {
      p.x += (Math.random() - 0.5) * 0.65;
      p.z += (Math.random() - 0.5) * 0.55;
    }
    pts.push(p);
  }
  const curve = new THREE.CatmullRomCurve3(pts);
  return new THREE.TubeGeometry(curve, segments * 3, 0.085, 6, false);
}
