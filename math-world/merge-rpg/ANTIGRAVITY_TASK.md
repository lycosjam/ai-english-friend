# Antigravity IDE 초저토큰 v2.4 작업 지시서 (math-world 진입 차단 + 단독 테스트 모드)

> **에이전트 필독 (토큰 절약 규칙):**
> - 전체 폴더를 스캔하지 마세요. `merge-rpg/` 폴더 내부 코드는 이미 완성·검증되었으므로 **절대 읽거나 수정하지 마세요.**
> - 상위 형제 폴더(`../math-myth-2/` 등) 수정 금지.
> - 목적: 미완성 개발 단계이므로 **메인 `math-world`에서는 아이들이 진입할 수 없게 차단**하고, 개발자는 **`math-world/merge-rpg/index.html`로 단독 실행·테스트**할 수 있게 유지합니다.

---

## 사전 준비 (사용자가 완료할 1단계)
압축 파일의 `merge-rpg/` 폴더 전체를 기존 `math-world/merge-rpg/`에 **그대로 덮어쓰기** 합니다.

---

## `math-world` 진입 차단 최소 패치 (4개 파일)

### 1) `math-world/index.html`
1. 상단 HUD의 `#btn-open-merge-rpg` 버튼에 `is-hidden` 클래스를 추가해 화면에서 숨깁니다:
```html
  <button type="button" class="hud-sub-pill is-hidden" id="btn-open-merge-rpg" style="background:linear-gradient(135deg,#2563EB,#1D4ED8);color:#fff;border-color:#FACC15;">
    <span>⚔️ 영웅 합체</span>
  </button>
```
2. `<head>`에 아래 2줄이 없다면 추가합니다 (이미 있으면 유지):
```html
  <meta name="color-scheme" content="light only" />
  <script src="https://cdn.jsdelivr.net/npm/canvas-confetti@1.9.3/dist/confetti.browser.min.js"></script>
```
3. `merge-rpg` CSS 3줄과 `merge-main.js` 쿼리 버전을 `?v=20261209e`로 맞춥니다.

### 2) `math-world/js/world/map-hub.js`
남서쪽 영웅 합체 포털(`portal-merge-rpg`)을 **준비 중 잠금 상태**로 표시합니다:
- `mPad` 재질 색상을 `0x64748B` (회색)으로 변경
- `mLabel` 텍스트를 `'🔒 영웅 합체 (준비 중)'`, 배경을 `'rgba(51, 65, 85, 0.92)'`로 변경
- `interactables` 항목의 `actionIco: '🔒'`, `actionLabel: '영웅 합체 (준비 중)'`, `guide: '🔒 영웅 합체 경기장은 아직 준비 중이에요!'`로 변경

### 3) `math-world/js/app.js`
1. `openMergeRpg()` 함수 최상단에 진입 차단 2줄 추가 (메인 월드에서 클릭·포털 진입 불가):
```js
  function openMergeRpg() {
    showToast('🔒 영웅 합체 경기장은 아직 준비 중이에요!');
    return;
    // (아래 기존 mount 코드는 개발 완료 후 위 2줄만 지우면 즉시 재개방됨)
```
2. `syncHUD()`에서 `#btn-open-merge-rpg`를 항상 숨김 유지:
```js
  const mergeBtn = document.getElementById('btn-open-merge-rpg');
  if (mergeBtn) mergeBtn.classList.add('is-hidden');
```

### 4) `math-world/sw.js`
1번째 줄 캐시 이름 버전업:
```js
const CACHE_NAME = 'math-world-pwa-v26';
```

---

## 단독 실행 및 테스트 방법 (개발자 전용)
- 브라우저에서 **`math-world/merge-rpg/index.html`** (예: 로컬 서버 `http://localhost:포트/math-world/merge-rpg/` 또는 GitHub Pages `.../math-world/merge-rpg/`)로 직접 접속합니다.
- `math-world`의 3D 영웅(`CuteChibiHeroRig`)·`MythRPG.art` 일러스트·효과음은 그대로 불러오면서, 세이브 데이터는 단독 전용 키(`merge_rpg_standalone_v2_*`)로 완전히 분리되어 아이들 실제 기록에 영향을 주지 않습니다.
- 화면 상단의 **`테스트 ▲/▼`** 패널에서 아래 기능을 진행 중 언제든 바로 테스트할 수 있습니다:
  - **재화·소모품:** `+5,000C` · `뽑기 +10` · `물약 +20` · `부스터 +5`
  - **장비·영웅 즉시 테스트:** `전설장비`(지급+자동장착) · `장비풀강`(보유 무기/의상 Lv.5) · `출전Lv.5` · `신화+1` · `합체재료+2`
  - **스테이지 즉시 이동:** `1 ~ 200` 숫자 직접 입력 후 `[이동]` 또는 `1 / 5B / 15B / 30B / 50B / +5` 원터치 점프
  - **전투 중단 & 즉시 강화:** 전투 중 우측 **`[중단]`** 버튼 또는 하단 탭 터치로 즉시 멈추고 아이템 구매·강화·합체 후 재도전 가능
