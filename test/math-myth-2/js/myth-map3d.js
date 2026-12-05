/* =========================================================
   js/myth-map3d.js · 2안: Three.js 실시간 3D 떠있는 섬 보드게임 월드맵
   - 12단원 그리스 로마 신화 테마별 3D 하늘섬·신전·나무·용암·파도·시계탑·구름 디오라마
   - 3D 대리석 발판 + 3D 황금 길 + 3D 펄럭이는 황금 깃발 + 3D 보스 몬스터
   - 내가 꾸민 바로 그 2등신 초귀요미 3D 영웅(CuteChibiHeroRig)이 직접 발판 위를 포물선 점프 이동!
   - 드래그로 3D 섬을 살짝 기울여 감상 + 발판 바로 아래 [일일도전] / [오답도전] 인라인 버튼 완벽 동기화
   ========================================================= */
import * as THREE from '../vendor/three.module.js';
import { CuteChibiHeroRig } from './myth-3d.js?v=20261202h';

const MythRPG = (window.MythRPG = window.MythRPG || {});
const texLoader = new THREE.TextureLoader();

const UNIT_THEMES = {
  '2-1-u1': { top: 0x6AD96E, rim: 0xFFFBEB, rock: 0x94A3B8, path: 0xFACC15, skyTop: '#38BDF8', skyBot: '#BAE6FD', prop: 'olympus' },
  '2-1-u2': { top: 0xE7BC7D, rim: 0xFEF3C7, rock: 0xB45309, path: 0xF59E0B, skyTop: '#38BDF8', skyBot: '#FDE68A', prop: 'maze' },
  '2-1-u3': { top: 0x57534E, rim: 0xF97316, rock: 0x292524, path: 0xFB923C, skyTop: '#7C2D12', skyBot: '#FDBA74', prop: 'forge' },
  '2-1-u4': { top: 0x38D9D6, rim: 0xE0F2FE, rock: 0x0369A1, path: 0xFDE047, skyTop: '#0284C7', skyBot: '#A5F3FC', prop: 'ocean' },
  '2-1-u5': { top: 0x86EFAC, rim: 0xFFFFFF, rock: 0x64748B, path: 0xFACC15, skyTop: '#2563EB', skyBot: '#DBEAFE', prop: 'academy' },
  '2-1-u6': { top: 0xFCD34D, rim: 0xFEF9C3, rock: 0xB45309, path: 0xF97316, skyTop: '#0EA5E9', skyBot: '#FEF3C7', prop: 'meadow' },
  '2-2-u1': { top: 0x7DD3A8, rim: 0xF3E8FF, rock: 0x6D28D9, path: 0xFACC15, skyTop: '#4F46E5', skyBot: '#DDD6FE', prop: 'oracle' },
  '2-2-u2': { top: 0x2DD4BF, rim: 0xE0E7FF, rock: 0x312E81, path: 0xFEF08A, skyTop: '#1E1B4B', skyBot: '#818CF8', prop: 'moon' },
  '2-2-u3': { top: 0xD9A05B, rim: 0xFEF3C7, rock: 0x78350F, path: 0xF59E0B, skyTop: '#0284C7', skyBot: '#FED7AA', prop: 'fortress' },
  '2-2-u4': { top: 0x7DD3FC, rim: 0xFEF08A, rock: 0x1D4ED8, path: 0xFACC15, skyTop: '#1E3A8A', skyBot: '#BAE6FD', prop: 'clock' },
  '2-2-u5': { top: 0xA7F3D0, rim: 0xF5D0FE, rock: 0x7E22CE, path: 0xF472B6, skyTop: '#9333EA', skyBot: '#FCE7F3', prop: 'festival' },
  '2-2-u6': { top: 0xDDD6FE, rim: 0xFACC15, rock: 0x4C1D95, path: 0xF97316, skyTop: '#4C1D95', skyBot: '#FDBA74', prop: 'typhon' }
};

function mat(color, opts = {}) {
  return new THREE.MeshStandardMaterial({
    color,
    roughness: opts.rough ?? 0.45,
    metalness: opts.metal ?? 0.08,
    emissive: opts.emissive ?? 0x000000,
    emissiveIntensity: opts.emissiveIntensity ?? 0,
    flatShading: !!opts.flat,
    transparent: !!opts.transparent,
    opacity: opts.opacity ?? 1
  });
}

/* 3D 섬 평원 위(x: -3.5..3.5, z: -2.1..2.1)에 여유롭게 배치되는 보드 좌표 (1단계 영웅과 보스 배지 겹침 0%!) */
function computeIslandPoints3D(count) {
  if (count === 4) {
    return [
      { x: -2.85, z: 1.45 },
      { x:  0.05, z: 1.55 },
      { x:  2.75, z: 0.25 },
      { x: -0.65, z: -1.75 }
    ];
  }
  if (count === 5) {
    return [
      { x: -2.95, z: 1.45 },
      { x: -0.15, z: 1.65 },
      { x:  2.75, z: 0.75 },
      { x:  1.65, z: -1.25 },
      { x: -1.45, z: -1.75 }
    ];
  }
  if (count === 6) {
    return [
      { x: -3.00, z: 1.40 },
      { x: -0.25, z: 1.68 },
      { x:  2.60, z: 1.25 },
      { x:  3.05, z: -0.55 },
      { x:  1.25, z: -1.72 },
      { x: -1.55, z: -1.75 }
    ];
  }
  if (count === 7) {
    return [
      { x: -3.15, z: 1.38 },
      { x: -1.00, z: 1.68 },
      { x:  1.20, z: 1.58 },
      { x:  3.10, z: 0.50 },
      { x:  2.40, z: -1.25 },
      { x:  0.25, z: -1.78 },
      { x: -1.85, z: -1.72 }
    ];
  }
  if (count === 9) {
    return [
      { x: -3.25, z: 1.50 },
      { x: -1.15, z: 1.72 },
      { x:  1.05, z: 1.68 },
      { x:  3.15, z: 1.15 },
      { x:  3.20, z: -0.30 },
      { x:  1.15, z: -0.35 },
      { x: -1.05, z: -0.35 },
      { x: -2.65, z: -1.68 },
      { x:  1.85, z: -1.78 }
    ];
  }
  const pts = [];
  for (let i = 0; i < count; i++) {
    const t = count <= 1 ? 0.5 : i / (count - 1);
    pts.push({
      x: -3.0 + t * 6.0,
      z: Math.sin(t * Math.PI * 2) * 1.45
    });
  }
  return pts;
}

/* --------------------- 3D 섬 배경 장식 (신전·나무·기둥·구름·단원 테마 소품) --------------------- */
function buildIslandScenery(theme) {
  const grp = new THREE.Group();
  const marbleM = mat(0xFFFDF7, { rough: 0.34, metal: 0.06 });
  const goldM = mat(0xFACC15, { metal: 0.72, rough: 0.22, emissive: 0xB45309, emissiveIntensity: 0.1 });
  const leafM = mat(theme.prop === 'meadow' ? 0xEAB308 : theme.prop === 'moon' ? 0x0D9488 : 0x22C55E, { rough: 0.55 });
  const trunkM = mat(0x92400E, { rough: 0.7 });

  // 1. 3D 하늘섬 지형 (윗면 잔디/대리석 고원 + 황금 테두리 + 각진 바위 아랫면)
  const plateau = new THREE.Mesh(new THREE.CylinderGeometry(4.75, 4.55, 0.52, 28), mat(theme.top, { rough: 0.58 }));
  plateau.scale.set(1.16, 1, 0.80);
  plateau.position.y = -0.26;

  const rim = new THREE.Mesh(new THREE.TorusGeometry(4.65, 0.14, 10, 36), mat(theme.rim, { rough: 0.35, metal: 0.12 }));
  rim.rotation.x = Math.PI / 2;
  rim.scale.set(1.16, 0.80, 1);
  rim.position.y = -0.04;

  const rockUpper = new THREE.Mesh(new THREE.CylinderGeometry(4.55, 2.75, 1.55, 14), mat(theme.rock, { rough: 0.78, flat: true }));
  rockUpper.scale.set(1.14, 1, 0.78);
  rockUpper.position.y = -1.28;

  const rockTip = new THREE.Mesh(new THREE.ConeGeometry(2.65, 1.65, 10), mat(theme.rock, { rough: 0.82, flat: true }));
  rockTip.rotation.x = Math.PI;
  rockTip.scale.set(1.1, 1, 0.76);
  rockTip.position.y = -2.84;

  grp.add(plateau, rim, rockUpper, rockTip);

  // 2. 뒤쪽 중앙 미니어처 3D 올림포스 황금 돔 신전 (보스·랜드마크)
  const temple = new THREE.Group();
  const tBase = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 1.05, 0.22, 18), marbleM);
  tBase.position.y = 0.11;
  temple.add(tBase);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.095, 0.96, 10), marbleM);
    col.position.set(Math.sin(a) * 0.72, 0.70, Math.cos(a) * 0.72);
    temple.add(col);
  }
  const tRoofRing = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 0.96, 0.16, 18), marbleM);
  tRoofRing.position.y = 1.24;
  const tDome = new THREE.Mesh(
    new THREE.SphereGeometry(0.76, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.52),
    theme.prop === 'forge'
      ? mat(0xF97316, { emissive: 0xEA580C, emissiveIntensity: 0.45, rough: 0.3 })
      : theme.prop === 'ocean'
        ? mat(0x38BDF8, { emissive: 0x0284C7, emissiveIntensity: 0.3, rough: 0.2 })
        : theme.prop === 'academy'
          ? mat(0x2563EB, { rough: 0.3 })
          : theme.prop === 'typhon'
            ? mat(0x7C3AED, { emissive: 0x6D28D9, emissiveIntensity: 0.5, rough: 0.22, metal: 0.35 })
            : goldM
  );
  tDome.position.y = 1.30;
  const finial = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 0), goldM);
  finial.position.y = 2.16;
  temple.add(tRoofRing, tDome, finial);
  temple.position.set(0.0, 0, -2.92);
  grp.add(temple);

  // 3. 섬 가장자리 3D 동글 나무 & 신전 미니 기둥 (중앙 보드 경로를 절대 가리지 않도록 외곽만 배치!)
  function addCuteTree(x, z, s = 1) {
    const tg = new THREE.Group();
    const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 0.5, 8), trunkM);
    tr.position.y = 0.25;
    const f1 = new THREE.Mesh(new THREE.SphereGeometry(0.38, 12, 10), leafM);
    f1.position.y = 0.72;
    const f2 = new THREE.Mesh(new THREE.SphereGeometry(0.28, 10, 10), leafM);
    f2.position.set(0.18, 0.92, 0.08);
    tg.add(tr, f1, f2);
    tg.position.set(x, 0, z);
    tg.scale.setScalar(s);
    grp.add(tg);
  }

  function addMiniPillar(x, z, h = 0.95) {
    const pg = new THREE.Group();
    const s = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, h, 10), marbleM);
    s.position.y = h * 0.5;
    const cap = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.1, 0.32), goldM);
    cap.position.y = h + 0.04;
    pg.add(s, cap);
    pg.position.set(x, 0, z);
    grp.add(pg);
  }

  if (theme.prop === 'forge') {
    const lavaM = mat(0xF97316, { emissive: 0xF97316, emissiveIntensity: 0.75, rough: 0.2 });
    [[-4.1, -1.3], [4.1, -1.2], [-4.3, 0.5], [4.3, 0.4]].forEach(([x, z]) => {
      const crystal = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.95, 6), lavaM);
      crystal.position.set(x, 0.46, z);
      crystal.rotation.z = (x < 0 ? 0.18 : -0.18);
      grp.add(crystal);
    });
  } else if (theme.prop === 'typhon') {
    // 최종 보스 티폰의 정상: 보라 폭풍 크리스탈 & 황금 번개 기둥!
    const stormM = mat(0x9333EA, { emissive: 0x7C3AED, emissiveIntensity: 0.72, rough: 0.18 });
    const magmaM = mat(0xF97316, { emissive: 0xEA580C, emissiveIntensity: 0.75, rough: 0.2 });
    [[-4.15, -1.25], [4.15, -1.20], [-4.35, 0.45], [4.35, 0.40]].forEach(([x, z], idx) => {
      const crystal = new THREE.Mesh(new THREE.ConeGeometry(0.28, 1.12, 6), idx % 2 === 0 ? stormM : magmaM);
      crystal.position.set(x, 0.54, z);
      crystal.rotation.z = (x < 0 ? 0.20 : -0.20);
      grp.add(crystal);
    });
    const stormRing = new THREE.Mesh(new THREE.TorusGeometry(0.75, 0.08, 10, 24), magmaM);
    stormRing.rotation.x = Math.PI * 0.42;
    stormRing.position.set(0, 2.55, -2.92);
    grp.add(stormRing);
  } else if (theme.prop === 'ocean') {
    const coralM = mat(0xFB7185, { rough: 0.35 });
    const aquaM = mat(0x67E8F9, { emissive: 0x06B6D4, emissiveIntensity: 0.45, rough: 0.2 });
    [[-4.0, -1.3], [4.0, -1.2]].forEach(([x, z]) => {
      const coral = new THREE.Mesh(new THREE.CapsuleGeometry(0.14, 0.55, 6, 10), coralM);
      coral.position.set(x, 0.42, z);
      coral.rotation.z = x < 0 ? 0.25 : -0.25;
      grp.add(coral);
    });
    const orb = new THREE.Mesh(new THREE.SphereGeometry(0.32, 16, 16), aquaM);
    orb.position.set(0, 2.35, -2.92);
    grp.add(orb);
  } else {
    addCuteTree(-4.15, -1.25, 0.95);
    addCuteTree( 4.15, -1.15, 1.0);
    addCuteTree(-4.35,  0.45, 0.78);
    addCuteTree( 4.35,  0.35, 0.82);
  }

  addMiniPillar(-2.15, -2.72, 1.05);
  addMiniPillar( 2.15, -2.72, 1.05);
  addMiniPillar(-4.15,  1.65, 0.75);
  addMiniPillar( 4.15,  1.65, 0.75);

  if (theme.prop === 'clock') {
    const gear = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.1, 10, 16), goldM);
    gear.position.set(0, 2.55, -2.92);
    grp.add(gear);
  } else if (theme.prop === 'moon') {
    const moon = new THREE.Mesh(
      new THREE.TorusGeometry(0.45, 0.11, 10, 20, Math.PI * 1.35),
      mat(0xFEF08A, { emissive: 0xFACC15, emissiveIntensity: 0.7, rough: 0.15 })
    );
    moon.position.set(0, 2.65, -2.92);
    moon.rotation.z = Math.PI * 0.65;
    grp.add(moon);
  }

  return grp;
}

/* --------------------- 3D 펄럭이는 황금 깃발 빌더 --------------------- */
function buildGoldenFlag3D() {
  const fg = new THREE.Group();
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.042, 1.15, 8), mat(0x92400E, { metal: 0.4, rough: 0.35 }));
  pole.position.y = 0.58;
  const ball = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 10), mat(0xFEF08A, { emissive: 0xFACC15, emissiveIntensity: 0.45 }));
  ball.position.y = 1.18;

  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.lineTo(0.68, -0.18);
  shape.lineTo(0, -0.42);
  shape.closePath();
  const cloth = new THREE.Mesh(
    new THREE.ExtrudeGeometry(shape, { depth: 0.035, bevelEnabled: false }),
    mat(0xFACC15, { metal: 0.55, rough: 0.22, emissive: 0xF59E0B, emissiveIntensity: 0.25 })
  );
  cloth.position.set(0.03, 1.10, -0.017);
  fg.add(pole, ball, cloth);
  fg.userData = { cloth };
  return fg;
}

/* --------------------- 실시간 3D 월드맵 인스턴스 --------------------- */
class WorldMap3D {
  constructor(container, opts) {
    this.container = container;
    this.opts = opts;
    this.disposed = false;
    this.unitId = opts.unitId;
    this.selectedLessonId = opts.selectedLessonId;
    this.wrongCount = Math.max(0, Number(opts.wrongCount) || 0);
    this.qPerDay = Number(opts.qPerDay) || 8;
    this.onSelectLesson = opts.onSelectLesson || function () {};
    this.onStartDaily = opts.onStartDaily || function () {};
    this.onStartWrong = opts.onStartWrong || function () {};

    const unit = window.MathBank.curriculum.getUnit(this.unitId);
    const region = MythRPG.data.getRegion(this.unitId);
    this.lessons = (unit && unit.lessons) || [];
    this.region = region;
    this.theme = UNIT_THEMES[this.unitId] || UNIT_THEMES['2-1-u1'];
    this.points = computeIslandPoints3D(this.lessons.length);

    // 컨테이너 구성 (3D WebGL 캔버스 + 투영된 선명한 HTML 라벨/인라인 버튼 레이어)
    container.innerHTML =
      '<div class="map3d-shell" style="background:linear-gradient(180deg,' + this.theme.skyTop + ' 0%,' + this.theme.skyBot + ' 100%);">' +
        '<div class="map3d-canvas-host"></div>' +
        '<div class="map3d-hint" aria-hidden="true">🌀 드래그해 3D 섬 둘러보기</div>' +
        '<div class="map3d-overlay"></div>' +
      '</div>';

    this.shell = container.querySelector('.map3d-shell');
    this.canvasHost = container.querySelector('.map3d-canvas-host');
    this.overlay = container.querySelector('.map3d-overlay');

    const w = Math.max(200, container.clientWidth || 640);
    const h = Math.max(200, container.clientHeight || 480);

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(36, w / h, 0.1, 80);

    this.renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    this.renderer.setSize(w, h);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.14;

    this.canvas = this.renderer.domElement;
    this.canvas.className = 'map3d-canvas';
    this.canvasHost.appendChild(this.canvas);

    // 밝고 화사한 하늘섬 조명
    const hemi = new THREE.HemisphereLight(0xFFFDF8, 0x7DD3FC, 1.55);
    const sun = new THREE.DirectionalLight(0xFFF7E0, 1.55);
    sun.position.set(6, 12, 7);
    const rim = new THREE.DirectionalLight(0x7DD3FC, 0.85);
    rim.position.set(-7, 6, -5);
    this.scene.add(hemi, sun, rim);

    // 섬 전체 회전·부유 컨테이너
    this.islandPivot = new THREE.Group();
    this.scene.add(this.islandPivot);
    this.islandBob = new THREE.Group();
    this.islandPivot.add(this.islandBob);

    // 1. 3D 섬 지형 + 테마 소품
    this.islandBob.add(buildIslandScenery(this.theme));

    // 2. 섬 주변 떠다니는 3D 구름
    this.clouds = [];
    const cloudM = mat(0xFFFFFF, { rough: 0.55, emissive: 0xE0F2FE, emissiveIntensity: 0.15 });
    [
      [-6.2, -1.1, -2.4, 1.15],
      [ 6.3, -0.9, -2.0, 1.25],
      [-5.6, -1.6,  2.2, 0.95],
      [ 5.8, -1.4,  2.4, 1.05],
      [ 0.2, -2.2, -4.4, 1.45]
    ].forEach(([cx, cy, cz, cs]) => {
      const cg = new THREE.Group();
      [[0, 0, 0, 0.72], [-0.55, -0.1, 0.05, 0.54], [0.58, -0.12, 0.04, 0.52], [0.18, 0.28, -0.05, 0.5]].forEach(([px, py, pz, r]) => {
        const p = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 10), cloudM);
        p.position.set(px, py, pz);
        cg.add(p);
      });
      cg.position.set(cx, cy, cz);
      cg.scale.setScalar(cs);
      cg.userData = { baseY: cy, phase: Math.random() * 6.28 };
      this.islandPivot.add(cg);
      this.clouds.push(cg);
    });

    // 3. 3D 황금 길 (CatmullRomCurve3 + TubeGeometry)
    if (this.points.length >= 2) {
      const curvePts = this.points.map((p) => new THREE.Vector3(p.x, 0.08, p.z));
      const curve = new THREE.CatmullRomCurve3(curvePts);
      const pathGeo = new THREE.TubeGeometry(curve, this.points.length * 14, 0.24, 10, false);
      const pathMesh = new THREE.Mesh(pathGeo, mat(this.theme.path, { metal: 0.35, rough: 0.34, emissive: this.theme.path, emissiveIntensity: 0.12 }));
      pathMesh.scale.y = 0.28;
      pathMesh.position.y = 0.05;
      this.islandBob.add(pathMesh);
    }

    // 4. 3D 대리석 발판 + 3D 황금 깃발 + 보스 몬스터 스탠디
    this.tileMeshes = [];
    this.hitTargets = [];
    this.flags = [];
    this.bossSprite = null;
    this.activeRing = null;

    this.lessons.forEach((lesson, i) => {
      const pt = this.points[i];
      const cleared = MythRPG.state.isLessonCleared(lesson.id);
      const isBoss = i === this.lessons.length - 1;
      const isActive = lesson.id === this.selectedLessonId;

      const tileGrp = new THREE.Group();
      tileGrp.position.set(pt.x, 0, pt.z);
      tileGrp.userData = { lessonId: lesson.id, idx: i };

      const radius = isBoss ? 0.78 : 0.62;
      const discColor = isActive ? 0x38BDF8 : (isBoss || cleared ? 0xFACC15 : 0xF8FAFC);
      const sideColor = isActive ? 0x0284C7 : (isBoss || cleared ? 0xD97706 : 0xCBD5E1);

      const disc = new THREE.Mesh(
        new THREE.CylinderGeometry(radius, radius + 0.08, 0.28, 24),
        [mat(sideColor, { rough: 0.38, metal: 0.18 }), mat(discColor, { rough: 0.28, metal: 0.2 }), mat(sideColor)]
      );
      disc.position.y = 0.14;
      disc.userData = { lessonId: lesson.id };
      tileGrp.add(disc);
      this.hitTargets.push(disc);

      const rimRing = new THREE.Mesh(
        new THREE.TorusGeometry(radius + 0.02, 0.055, 10, 26),
        mat(isBoss ? 0xFEF08A : 0xFFFFFF, { metal: 0.45, rough: 0.25 })
      );
      rimRing.rotation.x = Math.PI / 2;
      rimRing.position.y = 0.28;
      tileGrp.add(rimRing);

      if (cleared) {
        const flag = buildGoldenFlag3D();
        flag.position.set(radius * 0.72, 0.26, -0.18);
        tileGrp.add(flag);
        this.flags.push(flag);
      }

      if (isBoss) {
        const monSrc = './assets/mon-' + region.monster.id + '.webp';
        texLoader.load(monSrc, (tex) => {
          if (this.disposed) return;
          tex.colorSpace = THREE.SRGBColorSpace;
          const spMat = new THREE.SpriteMaterial({ map: tex, transparent: true });
          const sp = new THREE.Sprite(spMat);
          sp.scale.set(1.55, 1.55, 1);
          sp.position.set(0, 1.25, -0.35);
          tileGrp.add(sp);
          this.bossSprite = sp;
          this._syncBossSpritePos();
        });
      }

      this.islandBob.add(tileGrp);
      this.tileMeshes.push({ grp: tileGrp, disc, lesson, pt, isBoss, radius });
    });

    // 활성 발판 발광 회전 링
    this.activeRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.84, 0.06, 10, 32),
      mat(0x7DD3FC, { emissive: 0x38BDF8, emissiveIntensity: 0.9, rough: 0.15 })
    );
    this.activeRing.rotation.x = Math.PI / 2;
    this.islandBob.add(this.activeRing);

    // 5. 내가 꾸민 바로 그 2등신 초귀요미 3D 영웅을 발판 위에 직접 배치!!
    this.heroPivot = new THREE.Group();
    this.mapHero = new CuteChibiHeroRig(opts.equipped);
    this.mapHero.root.scale.setScalar(0.68);
    this.heroPivot.add(this.mapHero.root);

    // 발밑 접촉 그림자
    const heroShadow = new THREE.Mesh(
      new THREE.CircleGeometry(0.42, 22),
      new THREE.MeshBasicMaterial({ color: 0x0F172A, transparent: true, opacity: 0.28 })
    );
    heroShadow.rotation.x = -Math.PI / 2;
    heroShadow.position.y = 0.015;
    this.heroPivot.add(heroShadow);
    this.islandBob.add(this.heroPivot);

    // 점프 궤적 상태 & 3D 착지 먼지/반짝이
    this.jumpState = null;
    this.sparkles = [];
    this.sparkleGroup = new THREE.Group();
    this.islandBob.add(this.sparkleGroup);

    const activeIdx = Math.max(0, this.lessons.findIndex((l) => l.id === this.selectedLessonId));
    const startPt = this.points[activeIdx] || { x: 0, z: 0 };
    this.heroPivot.position.set(startPt.x, 0.28, startPt.z);
    this.activeRing.position.set(startPt.x, 0.30, startPt.z);

    if (opts.jumpFromLessonId && opts.jumpFromLessonId !== this.selectedLessonId) {
      const fromIdx = this.lessons.findIndex((l) => l.id === opts.jumpFromLessonId);
      if (fromIdx >= 0 && fromIdx !== activeIdx) {
        this._startHeroJump(this.points[fromIdx], startPt);
      }
    }

    // 드래그 3D 시점 기울기 + 클릭 레이캐스팅
    this.yaw = 0;
    this.targetYaw = 0;
    this.lastProjYaw = 999;
    this.isDragging = false;
    this.dragDist = 0;
    this.lastX = 0;
    this.raycaster = new THREE.Raycaster();
    this.clock = new THREE.Clock();
    this._projVec = new THREE.Vector3();

    this._buildOverlayDOM();
    this._updateCameraForSize(w, h);
    this._bindEvents();
    this._bindResize();
    if (container.dataset) container.dataset.ready3d = '1';
    this._tick();
  }

  _syncBossSpritePos() {
    if (!this.bossSprite) return;
    const bossLesson = this.lessons[this.lessons.length - 1];
    const heroOnBoss = bossLesson && bossLesson.id === this.selectedLessonId;
    this.bossBaseY = heroOnBoss ? 1.55 : 1.15;
    this.bossSprite.position.set(heroOnBoss ? 0.65 : 0, this.bossBaseY, heroOnBoss ? -0.55 : -0.15);
    this.bossSprite.scale.setScalar(heroOnBoss ? 1.25 : 1.52);
  }

  _startHeroJump(fromPt, toPt) {
    this.jumpState = {
      fromX: fromPt.x,
      fromZ: fromPt.z,
      toX: toPt.x,
      toZ: toPt.z,
      t: 0,
      dur: 0.46
    };
    const angle = Math.atan2(toPt.x - fromPt.x, toPt.z - fromPt.z);
    this.mapHero.root.rotation.y = angle * 0.45;
    this.mapHero.playAnim('jump', 0.5);
  }

  _burstLandingSparkles(x, z) {
    const geo = new THREE.OctahedronGeometry(0.11, 0);
    const mGold = mat(0xFACC15, { emissive: 0xFACC15, emissiveIntensity: 0.85 });
    for (let i = 0; i < 12; i++) {
      const sp = new THREE.Mesh(geo, mGold);
      const a = (i / 12) * Math.PI * 2;
      sp.position.set(x, 0.4, z);
      sp.userData = { vx: Math.cos(a) * 1.6, vy: 1.5 + Math.random() * 0.9, vz: Math.sin(a) * 1.6, life: 0, maxLife: 0.45 };
      this.sparkleGroup.add(sp);
      this.sparkles.push(sp);
    }
  }

  _updateCameraForSize(w, h) {
    const aspect = Math.max(0.42, w / Math.max(1, h));
    this.camera.aspect = aspect;
    if (aspect < 0.95) {
      // 세로 모바일/태블릿: 섬 좌우 테두리 + 하단 인라인 버튼 여백까지 100% 프레임 수납!
      const pull = Math.min(1.76, 1.18 / Math.max(0.54, aspect));
      this.camera.position.set(0, 8.4 * pull, 10.6 * pull);
      this.camera.lookAt(0, -0.72, 0.52);
    } else if (aspect > 1.75) {
      // 초와이드 가로 스마트폰(S25U 가로 915x412)
      this.camera.position.set(0, 8.4, 11.4);
      this.camera.lookAt(0, -0.75, 0.45);
    } else {
      // DeX / iPlay 70 mini Pro 가로: 3D 하늘섬 좌우 끝 + 구름 + 하단 버튼 여백 완벽 수납!
      this.camera.position.set(0, 8.5, 11.5);
      this.camera.lookAt(0, -0.82, 0.42);
    }
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
    this.lastProjYaw = 999;
  }

  _buildOverlayDOM() {
    this.pinEls = [];
    this.inlineEl = null;
    const html = this.lessons.map((lesson, i) => {
      const stars = MythRPG.state.getLessonStars(lesson.id);
      const cleared = MythRPG.state.isLessonCleared(lesson.id);
      const isBoss = i === this.lessons.length - 1;
      const isActive = lesson.id === this.selectedLessonId;
      const nextDayNo = cleared ? 3 : Math.min(3, stars + 1);
      const lockInfo = (MythRPG.state.isLessonUnlocked)
        ? MythRPG.state.isLessonUnlocked(this.unitId, lesson.id)
        : { unlocked: true, reason: null, wrongCount: 0 };
      const isLocked = !lockInfo.unlocked;
      const starIcons = [1, 2, 3].map((n) => '<span class="tile-star' + (stars >= n ? ' lit' : '') + '">★</span>').join('');
      const shortTitle = MythRPG.map.shortenLessonTitle(lesson.title);

      let inlineHTML = '';
      if (isActive) {
        const paused = MythRPG.state.loadPausedBattle ? MythRPG.state.loadPausedBattle() : null;
        const canResumeDaily = !!(paused && paused.params && !paused.params.freeReview && !paused.params.wrongMode && paused.params.lesson === lesson.id);
        const canResumeWrong = !!(paused && paused.params && paused.params.wrongMode);
        const isBossFinal = isBoss && !cleared && nextDayNo === 3;
        const dayTag = canResumeDaily
          ? ((paused.idx + 1) + '/' + paused.total)
          : (cleared ? '재도전' : (nextDayNo === 3 ? '돌파전' : (nextDayNo + '일차')));
        const dailyLabel = canResumeDaily
          ? '▶ 이어하기'
          : (isBossFinal ? '👑 보스도전' : '⚔️ 일일도전');
        const wrongBtnHTML = this.wrongCount > 0
          ? '<button type="button" class="tia-btn is-wrong" id="btn-inline-wrong" data-action="wrong" aria-label="오답도전 ' + this.wrongCount + '문제">' +
              (canResumeWrong ? '▶ 오답 이어하기 <span class="tia-cnt">' + (paused.idx + 1) + '/' + paused.total + '</span>' : '🔄 오답도전 <span class="tia-cnt">' + this.wrongCount + '</span>') +
            '</button>'
          : '';
        if (isLocked) {
          const lockMsg = lockInfo.reason === 'wrong_notes'
            ? ('📝 오답 ' + lockInfo.wrongCount + '문제 해결 후 보스전!')
            : (lockInfo.reason === 'unit_locked' ? '🔒 이전 단원 보스 격파 필요' : '🔒 이전 차시 별 3개 돌파 필요');
          inlineHTML =
            '<div class="tile-inline-actions map3d-inline-actions is-locked-actions" id="map3d-inline-actions" role="group" aria-label="잠긴 스테이지 안내">' +
              '<span class="tia-lock-msg">' + lockMsg + '</span>' +
              wrongBtnHTML +
            '</div>';
        } else {
          inlineHTML =
            '<div class="tile-inline-actions map3d-inline-actions" id="map3d-inline-actions" role="group" aria-label="스테이지 도전 버튼">' +
              '<button type="button" class="tia-btn ' + (canResumeDaily ? 'is-boss-cta' : (isBossFinal ? 'is-boss-cta' : 'is-daily')) + '" id="btn-inline-daily" data-action="daily" title="' + lesson.title + ' · ' + this.qPerDay + '문제">' +
                '<span class="tia-main">' + dailyLabel + '</span>' +
                '<span class="tia-day">' + dayTag + '</span>' +
              '</button>' +
              wrongBtnHTML +
            '</div>';
        }
      }

      return (
        '<div class="map3d-pin' + (isActive ? ' is-active' : '') + (isBoss ? ' is-boss' : '') + (cleared ? ' is-cleared' : '') + (isLocked ? ' is-locked' : '') + '" data-pin-idx="' + i + '">' +
          '<button type="button" class="map-tile-btn map3d-pin-btn" data-lesson-id="' + lesson.id + '" aria-label="' + (i + 1) + '차시 ' + lesson.title + '">' +
            '<div class="map3d-badge-row">' +
              '<span class="map3d-num">' + (isLocked ? '🔒' : (isBoss ? '👑 보스' : (i + 1))) + '</span>' +
              '<span class="tile-stars">' + starIcons + '</span>' +
            '</div>' +
            '<div class="tile-label">' + shortTitle + '</div>' +
          '</button>' +
          inlineHTML +
        '</div>'
      );
    }).join('');

    this.overlay.innerHTML = html;

    this.overlay.querySelectorAll('.map3d-pin').forEach((el) => {
      this.pinEls.push(el);
    });
    this.inlineEl = this.overlay.querySelector('#map3d-inline-actions');

    this.overlay.querySelectorAll('.map3d-pin-btn').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const lid = btn.getAttribute('data-lesson-id');
        if (lid && lid !== this.selectedLessonId) {
          MythRPG.audio.playTap();
          this.selectLesson(lid, true);
          this.onSelectLesson(lid);
        }
      });
    });

    const dailyBtn = this.overlay.querySelector('#btn-inline-daily');
    if (dailyBtn) {
      dailyBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        MythRPG.audio.playPop();
        this.onStartDaily();
      });
    }
    const wrongBtn = this.overlay.querySelector('#btn-inline-wrong');
    if (wrongBtn) {
      wrongBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        MythRPG.audio.playPop();
        this.onStartWrong();
      });
    }
    this.lastProjYaw = 999;
  }

  /* 같은 단원 안에서 발판 선택 시 WebGL 재생성 없이 3D 영웅이 포물선 점프!! */
  selectLesson(lessonId, animateJump) {
    const prevIdx = this.lessons.findIndex((l) => l.id === this.selectedLessonId);
    const nextIdx = this.lessons.findIndex((l) => l.id === lessonId);
    if (nextIdx < 0) return;

    this.selectedLessonId = lessonId;

    // 발판 색상 즉시 갱신
    this.tileMeshes.forEach((tm) => {
      const isAct = tm.lesson.id === lessonId;
      const cleared = MythRPG.state.isLessonCleared(tm.lesson.id);
      const discColor = isAct ? 0x38BDF8 : (tm.isBoss || cleared ? 0xFACC15 : 0xF8FAFC);
      const sideColor = isAct ? 0x0284C7 : (tm.isBoss || cleared ? 0xD97706 : 0xCBD5E1);
      tm.disc.material[0].color.setHex(sideColor);
      tm.disc.material[1].color.setHex(discColor);
    });

    const nextPt = this.points[nextIdx];
    this.activeRing.position.set(nextPt.x, 0.30, nextPt.z);

    if (animateJump && prevIdx >= 0 && prevIdx !== nextIdx) {
      this._startHeroJump(this.points[prevIdx], nextPt);
    } else {
      this.heroPivot.position.set(nextPt.x, 0.28, nextPt.z);
    }

    this._syncBossSpritePos();
    this._buildOverlayDOM();
    this._projectOverlayPins(true);
  }

  updateEquipped(equipped) {
    if (this.mapHero) {
      this.mapHero.applyEquipped(equipped, 'set');
    }
  }

  updateMeta(wrongCount, qPerDay) {
    this.wrongCount = Math.max(0, Number(wrongCount) || 0);
    if (qPerDay) this.qPerDay = Number(qPerDay);
    this._buildOverlayDOM();
    this._projectOverlayPins(true);
  }

  _projectOverlayPins(force) {
    if (!force && Math.abs(this.yaw - this.lastProjYaw) < 0.0008) return;
    this.lastProjYaw = this.yaw;

    const w = this.container.clientWidth || 640;
    const h = this.container.clientHeight || 480;
    this.islandPivot.updateMatrixWorld(true);

    this.tileMeshes.forEach((tm, i) => {
      const pin = this.pinEls[i];
      if (!pin) return;
      // islandPivot 기준 투영 → 버튼이 위아래로 흔들리지 않아 터치/클릭이 100% 안정적!
      this._projVec.set(tm.pt.x, 0.08, tm.pt.z + tm.radius * 0.85);
      this.islandPivot.localToWorld(this._projVec);
      this._projVec.project(this.camera);

      const sx = (this._projVec.x * 0.5 + 0.5) * w;
      const sy = (-this._projVec.y * 0.5 + 0.5) * h;
      pin.style.left = Math.round(sx) + 'px';
      pin.style.top = Math.round(sy) + 'px';

      if (tm.lesson.id === this.selectedLessonId && this.inlineEl) {
        const iw = this.inlineEl.offsetWidth || 180;
        const ih = this.inlineEl.offsetHeight || 44;
        const pinH = pin.offsetHeight || 46;
        const half = iw / 2;
        let shiftX = 0;
        if (sx - half < 8) shiftX = (8 - (sx - half));
        else if (sx + half > w - 8) shiftX = (w - 8) - (sx + half);
        this.inlineEl.style.transform = 'translateX(calc(-50% + ' + Math.round(shiftX) + 'px))';

        // 하단 가장자리 잘림 절대 방지 (Stage 2 등 맨 앞 발판에서도 일일도전·오답도전 100% 표시!)
        const desiredBottom = sy + pinH + 6 + ih;
        if (desiredBottom > h - 6) {
          const safeTop = Math.max(pinH - 2, (h - 6 - ih) - sy);
          this.inlineEl.style.top = Math.round(safeTop) + 'px';
        } else {
          this.inlineEl.style.top = 'calc(100% + 6px)';
        }
      }
    });
  }

  _bindEvents() {
    const el = this.canvas;
    const onDown = (e) => {
      this.isDragging = true;
      this.dragDist = 0;
      this.lastX = e.clientX;
      if (el.setPointerCapture) {
        try { el.setPointerCapture(e.pointerId); } catch (_) {}
      }
    };
    const onMove = (e) => {
      if (!this.isDragging) return;
      const dx = e.clientX - this.lastX;
      this.lastX = e.clientX;
      this.dragDist += Math.abs(dx);
      this.targetYaw = Math.max(-0.42, Math.min(0.42, this.targetYaw + dx * 0.0045));
    };
    const onUp = (e) => {
      if (!this.isDragging) return;
      this.isDragging = false;
      if (this.dragDist < 8) {
        // 3D 발판 직접 클릭 레이캐스팅!
        const rect = el.getBoundingClientRect();
        const ndc = new THREE.Vector2(
          ((e.clientX - rect.left) / rect.width) * 2 - 1,
          -((e.clientY - rect.top) / rect.height) * 2 + 1
        );
        this.raycaster.setFromCamera(ndc, this.camera);
        const hits = this.raycaster.intersectObjects(this.hitTargets, false);
        if (hits.length) {
          const lid = hits[0].object.userData.lessonId;
          if (lid && lid !== this.selectedLessonId) {
            MythRPG.audio.playTap();
            this.selectLesson(lid, true);
            this.onSelectLesson(lid);
          }
        }
      }
    };
    el.addEventListener('pointerdown', onDown);
    el.addEventListener('pointermove', onMove);
    el.addEventListener('pointerup', onUp);
    el.addEventListener('pointercancel', onUp);
    this._cleanupEvents = () => {
      el.removeEventListener('pointerdown', onDown);
      el.removeEventListener('pointermove', onMove);
      el.removeEventListener('pointerup', onUp);
      el.removeEventListener('pointercancel', onUp);
    };
  }

  refreshLayout() {
    if (this.disposed || !this.container) return;
    const w = Math.max(180, this.container.clientWidth);
    const h = Math.max(180, this.container.clientHeight);
    this._updateCameraForSize(w, h);
    this._projectOverlayPins(true);
  }

  _bindResize() {
    if (typeof ResizeObserver !== 'undefined') {
      this._ro = new ResizeObserver(() => {
        this.refreshLayout();
      });
      this._ro.observe(this.container);
    }
  }

  _tick() {
    if (this.disposed) return;
    this._raf = window.requestAnimationFrame(() => this._tick());
    if (document.querySelector('#myth-modal-root .myth-modal-backdrop')) {
      this.clock.getDelta();
      return;
    }
    const dt = Math.min(0.05, this.clock.getDelta());
    const elapsed = this.clock.elapsedTime;

    // 섬 부드러운 둥실 부유 & 드래그 틸트
    this.islandBob.position.y = Math.sin(elapsed * 1.15) * 0.11;
    this.yaw += (this.targetYaw - this.yaw) * 0.12;
    this.islandPivot.rotation.y = this.yaw;

    // 구름 둥둥
    this.clouds.forEach((c) => {
      c.position.y = c.userData.baseY + Math.sin(elapsed * 0.8 + c.userData.phase) * 0.14;
    });

    // 황금 깃발 펄럭임 & 활성 링 펄스
    this.flags.forEach((f, idx) => {
      f.userData.cloth.rotation.y = Math.sin(elapsed * 4.2 + idx) * 0.18;
    });
    const pulse = 1 + Math.sin(elapsed * 4.5) * 0.06;
    this.activeRing.scale.set(pulse, pulse, 1);

    // 보스 몬스터 부드러운 호버링
    if (this.bossSprite) {
      this.bossSprite.position.y = (this.bossBaseY || 1.15) + Math.sin(elapsed * 2.8) * 0.09;
    }

    // 내 3D 영웅 애니메이션 + 발판 간 3D 포물선 점프!
    if (this.jumpState) {
      const js = this.jumpState;
      js.t += dt;
      const u = Math.min(1, js.t / js.dur);
      const ease = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
      const x = js.fromX + (js.toX - js.fromX) * ease;
      const z = js.fromZ + (js.toZ - js.fromZ) * ease;
      const arcY = Math.sin(u * Math.PI) * 1.65;
      this.heroPivot.position.set(x, 0.28 + arcY, z);
      if (u >= 1) {
        this.heroPivot.position.set(js.toX, 0.28, js.toZ);
        this.mapHero.root.rotation.y = 0;
        this._burstLandingSparkles(js.toX, js.toZ);
        this.jumpState = null;
      }
    } else {
      this.mapHero.root.rotation.y *= 0.86;
    }
    this.mapHero.update(dt);

    // 착지 반짝이 파티클
    for (let i = this.sparkles.length - 1; i >= 0; i--) {
      const s = this.sparkles[i];
      s.userData.life += dt;
      if (s.userData.life >= s.userData.maxLife) {
        this.sparkleGroup.remove(s);
        this.sparkles.splice(i, 1);
      } else {
        s.position.x += s.userData.vx * dt;
        s.position.y += s.userData.vy * dt;
        s.position.z += s.userData.vz * dt;
        s.userData.vy -= 4.2 * dt;
        s.scale.setScalar(Math.max(0.01, 1 - s.userData.life / s.userData.maxLife));
      }
    }

    this.renderer.render(this.scene, this.camera);
    this._projectOverlayPins();
  }

  dispose() {
    this.disposed = true;
    if (this._raf) window.cancelAnimationFrame(this._raf);
    if (this._cleanupEvents) this._cleanupEvents();
    if (this._ro) this._ro.disconnect();
    try {
      this.renderer.dispose();
      this.renderer.forceContextLoss();
    } catch (_) {}
    if (this.canvas && this.canvas.parentNode) {
      this.canvas.parentNode.removeChild(this.canvas);
    }
  }
}

let activeMap = null;

function mount(container, opts) {
  dispose();
  if (!container) return null;
  try {
    activeMap = new WorldMap3D(container, opts);
    return activeMap;
  } catch (err) {
    console.warn('3D WorldMap fallback:', err);
    return null;
  }
}

function dispose() {
  if (activeMap) {
    activeMap.dispose();
    activeMap = null;
  }
}

function getActive() {
  return activeMap;
}

MythRPG.map3d = {
  mount,
  dispose,
  getActive
};

window.dispatchEvent(new Event('mythmap3d:ready'));
