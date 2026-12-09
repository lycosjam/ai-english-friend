# Antigravity IDE 초저토큰 v2.1 업그레이드 지시서 (`merge-rpg` → `math-world`)

> **에이전트 필독 (토큰 절약 규칙):**
> - 전체 폴더를 스캔하지 마세요. `merge-rpg/` 폴더 내부 코드는 이미 완성·검증되었으므로 **절대 읽거나 수정하지 마세요.**
> - 상위 형제 폴더(`../math-myth-2/` 등) 수정 금지.
> - 이미 이전 1차 통합(`map-hub.js`, `world3d.js`, `app.js`)이 되어 있다면 **아래 [빠른 업그레이드: 2개 파일 패치]만 실행**하세요!

---

## 사전 준비 (사용자가 완료할 1단계)
압축 파일의 `merge-rpg/` 폴더 전체를 기존 `math-world/merge-rpg/`에 **그대로 덮어쓰기** 합니다.
*(신설된 `js/scene3d/merge-3d-env.js`와 개편된 CSS/UI/3D 파일이 한 번에 반영됩니다.)*

---

## [빠른 업그레이드] 이미 1차 통합된 경우 — 2개 파일만 최소 수정

### 1) `math-world/index.html`
1. `<head>` 상단 `viewport` 메타 태그 바로 아래에 삼성 인터넷 강제 다크모드 차단 메타 1줄 추가:
```html
  <meta name="color-scheme" content="light only" />
```
2. `<head>`의 Google Fonts 링크에 `Black+Han+Sans` 추가 (선택 사항 — 기존 `Jua` 유지):
```html
  <link href="https://fonts.googleapis.com/css2?family=Black+Han+Sans&family=Jua&family=Noto+Sans+KR:wght@600;700;800;900&display=swap" rel="stylesheet" />
```
3. `<head>`의 `gsap.min.js` 바로 아래에 축하 축포 오픈소스 `canvas-confetti` CDN 1줄 추가:
```html
  <script src="https://cdn.jsdelivr.net/npm/canvas-confetti@1.9.3/dist/confetti.browser.min.js"></script>
```
4. `merge-rpg` CSS 3줄과 `merge-main.js`의 캐시 쿼리 버전을 `?v=20261209b`로 갱신:
```html
  <link rel="stylesheet" href="./merge-rpg/css/merge-themes.css?v=20261209b" />
  <link rel="stylesheet" href="./merge-rpg/css/merge-layout.css?v=20261209b" />
  <link rel="stylesheet" href="./merge-rpg/css/merge-components.css?v=20261209b" />
```
```html
  <script type="module" src="./merge-rpg/js/merge-main.js?v=20261209b"></script>
```

### 2) `math-world/sw.js`
1번째 줄 `CACHE_NAME`을 1단계 올리기 (예: `v22` → `v23`):
```js
const CACHE_NAME = 'math-world-pwa-v23';
```

---

## [확인용 체크리스트 — 패치 후 1분 검증]
1. 삼성 인터넷 다크모드에서도 **안 1(밝은 올림포스 아이보리·황금 UI)**가 검정으로 뒤집히지 않고 밝게 유지되는지 확인
2. 전투 탭 첫 화면에서 **스크롤 없이** 화려한 3D 부유 아레나(신전 기둥·폭포·무지개·구름 바다·화로·크리스탈 발판) + 진형 3슬롯 + 대형 **`[출격!]`** 버튼이 한 화면에 모두 들어오는지 확인
3. 전투 시 3D 검기 궤적·별빛 스파크·승리 시 `canvas-confetti` 축포가 터지는지 확인
4. 영웅 탭·상점 탭에서 기존 `MythRPG.art` 실물 영웅/장비 일러스트가 정상 표시되는지 확인
5. 상단 우측 톱니바퀴(`⚙️`) 안에서 **`안1 올림포스` ↔ `안2 두루마리`** 전환 시 3D 성벽·붉은 깃발·벚꽃 배경으로 즉시 바뀌는지 확인

---

## [참고] 아직 1차 통합을 하지 않은 경우에만 확인 (기존 3개 파일 연동 요약)
- `js/world/map-hub.js`: 남서쪽(`-7.4, 7.8`, 패드 `-4.8, 7.4`)에 `type: 'merge_rpg'` 포털 추가
- `js/world3d.js`: `interactNearest()`에 `else if (target.type === 'merge_rpg' && this.cb.onEnterMergeRpg) this.cb.onEnterMergeRpg();` 추가
- `js/app.js`: `openMergeRpg()`(`WorldApp.mergeRpg.mount(...)`), `#btn-open-merge-rpg` 클릭 바인딩, 산/사막/영어(`english_word`) 던전 보상 훅 3곳, 글로벌 타이머 중복 차감 가드(`WorldApp.mergeRpg.isMounted()`) 유지
