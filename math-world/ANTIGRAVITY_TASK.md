# Antigravity IDE 초저토큰 통합 작업 지시서 (`merge-rpg` → `math-world`)

> **에이전트 필독 (토큰 절약 규칙):**
> - 전체 폴더를 스캔하지 마세요. `merge-rpg/` 폴더 내부 코드는 이미 완성·검증되었으므로 **수정하거나 읽지 마세요.**
> - 아래 **정확히 5개 파일**의 지정된 위치에만 최소 패치를 적용하세요 (`../math-myth-2/` 등 상위 형제 폴더 수정 금지).

---

## 사전 준비 (사용자가 완료할 1단계)
압축 파일의 `merge-rpg/` 폴더를 그대로 `math-world/merge-rpg/` 위치에 복사해 둡니다.

---

## 파일별 최소 패치 5건

### 1) `math-world/index.html`
1. `<head>`의 `myhome.css` 바로 아래에 머지 RPG CSS 3개 추가 (캐시 버전 `?v=20261209a` 통일):
```html
  <link rel="stylesheet" href="./merge-rpg/css/merge-themes.css?v=20261209a" />
  <link rel="stylesheet" href="./merge-rpg/css/merge-layout.css?v=20261209a" />
  <link rel="stylesheet" href="./merge-rpg/css/merge-components.css?v=20261209a" />
```
2. 상단 HUD `#hud-top`의 `.hud-row-sub` 안쪽(`#btn-pokemon-dex` 근처)에 머지 RPG 바로가기 버튼 1개 추가:
```html
  <button type="button" class="hud-sub-pill" id="btn-open-merge-rpg" style="background:linear-gradient(135deg,#2563EB,#1D4ED8);color:#fff;border-color:#FACC15;">
    <span>⚔️ 영웅 합체</span>
  </button>
```
3. `<body>` 하단 `myhomeMain.js` 바로 아래에 진입 모듈 1줄 추가 (기존 `?v=` 쿼리들도 `?v=20261209a`로 통일):
```html
  <script type="module" src="./merge-rpg/js/merge-main.js?v=20261209a"></script>
```

---

### 2) `math-world/js/world/map-hub.js`
`buildHubGroup()` 내부(남서쪽 빈 잔디 구역, `colliders` 배열 직전)에 **영웅 합체 경기장** 포털과 충돌 박스 추가:
```js
  // (E) ⚔️ 영웅 합체 경기장 (머지 RPG 포털)
  const mergeGrp = new THREE.Group();
  mergeGrp.position.set(-7.4, 0, 7.8);
  const mBase = new THREE.Mesh(new THREE.CylinderGeometry(2.1, 2.35, 0.36, 16), toonMat(0xFFFDF5));
  mBase.position.y = 0.18;
  mBase.receiveShadow = true;
  const mArch = new THREE.Mesh(
    new THREE.TorusGeometry(1.45, 0.2, 10, 24, Math.PI),
    toonMat(0xFACC15, { emissive: 0xD97706, emissiveIntensity: 0.45 })
  );
  mArch.position.set(0, 0.85, 0);
  mArch.rotation.y = Math.PI / 2;
  const mGlow = new THREE.Mesh(
    new THREE.CircleGeometry(1.25, 20),
    toonMat(0x3B82F6, { emissive: 0x2563EB, emissiveIntensity: 0.72, transparent: true, opacity: 0.72 })
  );
  mGlow.position.set(0, 1.25, 0);
  mGlow.rotation.y = Math.PI / 2;
  const mPad = new THREE.Mesh(
    new THREE.TorusGeometry(1.42, 0.11, 8, 28),
    toonMat(0xFACC15, { emissive: 0xF59E0B, emissiveIntensity: 0.75 })
  );
  mPad.rotation.x = Math.PI / 2;
  mPad.position.set(2.6, 0.08, -0.4);
  const mLabel = createLabelSprite('⚔️ 영웅 합체 · 머지 RPG', { bg: 'rgba(29, 78, 216, 0.94)', border: '#FDE047', w: 4.3 });
  mLabel.position.set(0, 3.9, 0);
  mergeGrp.add(mBase, mArch, mGlow, mPad, mLabel);
  grp.add(mergeGrp);
  animated.push((t) => {
    mPad.scale.setScalar(1 + Math.sin(t * 3.6) * 0.07);
    mGlow.material.opacity = 0.6 + Math.sin(t * 4.2) * 0.16;
  });
  interactables.push({
    id: 'portal-merge-rpg',
    type: 'merge_rpg',
    x: -4.8,
    z: 7.4,
    radius: 2.45,
    actionIco: '⚔️',
    actionLabel: '영웅 합체 경기장 입장!',
    guide: '⚔️ 영웅을 소환·합체해서 3D 자동 전투에 도전해 보자!',
    mesh: mergeGrp
  });
```
`colliders` 배열에도 1줄 추가:
```js
  { minX: -9.5, maxX: -5.3, minZ: 5.7, maxZ: 9.9, topY: 3.4 },
```

---

### 3) `math-world/js/world3d.js`
1. `interactNearest()`의 `if (this.mode === 'hub')` 분기에 1줄 추가:
```js
  else if (target.type === 'merge_rpg' && this.cb.onEnterMergeRpg) this.cb.onEnterMergeRpg();
```
2. `_updateProximityUI()`의 허브 기본 가이드 배열 `spots`에 `'⚔️ 영웅 합체'` 추가.
3. `map-hub.js` import 쿼리 버전을 `?v=20261209a`로 갱신.

---

### 4) `math-world/js/app.js`
1. `openMyHome()` 바로 아래에 `openMergeRpg()` 함수 추가 (`myhome`과 동일한 WebGL 일시정지/복귀 패턴):
```js
  function openMergeRpg() {
    if (!WorldApp.mergeRpg || typeof WorldApp.mergeRpg.mount !== 'function') {
      showToast('⚔️ 영웅 합체 경기장을 불러오는 중이에요! 잠시 후 다시 눌러 주세요.');
      return;
    }
    closeWeaponDrawer();
    resetJoystickFn();
    if (engine && engine.setSuspended) engine.setSuspended(true);
    else pauseEngine();

    const s = WorldApp.state.get();
    WorldApp.mergeRpg.mount({
      profileId: WorldApp.state.getActiveProfileId(),
      parentEl: document.body,
      cashAdapter: {
        getCash: function () { return WorldApp.state.get().cash; },
        addCash: function (amt) { return WorldApp.state.addCash(amt); },
        spendCash: function (amt) { return WorldApp.state.spendCash(amt); }
      },
      muted: !!(s.settings && s.settings.muted),
      onExit: function () {
        WorldApp.state.sync3DUnequipRuntime();
        if (engine) {
          if (engine.setSuspended) engine.setSuspended(false);
          engine.setPaused(false);
          engine.refreshHero(WorldApp.state.get().equipped, null);
        }
        syncHUD();
      }
    });
  }
```
2. `bindUI()`에 상단 바로가기 버튼 바인딩 추가:
```js
  const mergeBtn = document.getElementById('btn-open-merge-rpg');
  if (mergeBtn) mergeBtn.addEventListener('click', openMergeRpg);
```
3. `syncHUD()`에서 던전/게임장/포켓몬 배틀 중에는 `#btn-open-merge-rpg`를 숨기고, 허브에서는 표시:
```js
  const mergeBtn = document.getElementById('btn-open-merge-rpg');
  if (mergeBtn) mergeBtn.classList.toggle('is-hidden', inDungeon || inArcade || inPokemon);
```
4. `WorldApp.world3d.create(...)` 콜백 객체에 `onEnterMergeRpg: openMergeRpg` 추가.
5. **기존 3개 학습 던전 보상 훅 연결 (캐쉬는 이미 지급되므로 소환권·물약만 자동 적립):**
   - `openSummitChest()` 내부 `applyDungeonClear(...)` 직후:
     ```js
     if (WorldApp.mergeRpg && WorldApp.mergeRpg.recordDungeonClear) {
       const mr = WorldApp.mergeRpg.recordDungeonClear('mountain', { correctCount: firstTry, promoted: clearInfo.outcome === 'up' });
       if (mr.ticketGain || mr.potionGain) showToast('🎟️ 소환권 +' + mr.ticketGain + ' · 🧪 물약 +' + mr.potionGain);
     }
     ```
   - `finishDesertDungeon()` 내부 `applyDesertClear(...)` 직후:
     ```js
     if (WorldApp.mergeRpg && WorldApp.mergeRpg.recordDungeonClear) {
       const mr = WorldApp.mergeRpg.recordDungeonClear('desert', { correctCount: correctCount });
       if (mr.ticketGain || mr.potionGain) showToast('🎟️ 소환권 +' + mr.ticketGain + ' · 🧪 물약 +' + mr.potionGain);
     }
     ```
   - `handlePokemonInteract()`의 `onBattleCleared` 내부 `grantPokemonCard(...)` 직후 (영단어 3개 완료 시 소환권 1장 지급):
     ```js
     if (WorldApp.mergeRpg && WorldApp.mergeRpg.recordDungeonClear) {
       const mr = WorldApp.mergeRpg.recordDungeonClear('english_word');
       if (mr.ticketGain) showToast('🎟️ 영단어 3개 완료! 영웅 소환권 +1 획득!');
     }
     ```
6. `boot()` 하단의 글로벌 1초 `setInterval` 타이머에서 머지 RPG 실행 중 중복 차감 방지 가드 1줄 추가:
```js
  const isMergeOpen = !!(WorldApp.mergeRpg && WorldApp.mergeRpg.isMounted && WorldApp.mergeRpg.isMounted());
  if (isParentOpen || isMergeOpen) {
    syncPlayTimerHUD();
    return;
  }
```

---

### 5) `math-world/sw.js`
1번째 줄 캐시 이름 버전업:
```js
const CACHE_NAME = 'math-world-pwa-v22';
```

---

## 검증 체크리스트 (패치 후 1분 확인)
1. 허브 섬 남서쪽 **영웅 합체 경기장** 포털과 상단 `⚔️ 영웅 합체` 버튼으로 머지 RPG(안 A 3D 전투 로비)가 열리는지 확인
2. Three.js 3D 전장에 `CuteChibiHeroRig` 꼬마 아폴론과 복셀 몬스터가 표시되고, 상단 `안1 올림포스` ↔ `안2 두루마리` 전환이 즉시 반영되는지 확인
3. `◀ 모험 지도` 클릭 시 메인월드 3D가 정상 복구되고 콘솔 에러가 없는지 확인
4. 산 던전 15문제·사막 던전 15문제·포켓몬 영단어 3개 완료 시 소환권·물약이 정상 적립되고 캐쉬가 중복 지급되지 않는지 확인
