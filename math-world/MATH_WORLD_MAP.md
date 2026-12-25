# MATH_WORLD_MAP.md — Math World 프로젝트 구조 지도

> **최종 동기화 기준:** 2026-12-25
> **PWA 캐시 버전 (`sw.js`):** `math-world-pwa-v120`
> **정적 리소스 쿼리 (`index.html`):** 기준 `?v=20261219a` · 최대 `?v=20261225j` (3D 머리 장식 5종 · 허브 3D 공놀이 · 포켓몬 키우기 2.0 최종 완료)

---

## 1. 프로젝트 개요 및 핵심 구조

`math-world`는 산 던전(연산·단원)·사막 던전(상식·영단어)·포켓몬 축구장/3D 배틀·포켓몬 야외 놀이터·신전 게임장(5종 아케이드)·크리스마스 산타 이벤트와 3D 영웅 수집(신화 19 + 마블 12)·3D 파트너 포켓몬 돌봄·영웅 합체 RPG(`merge-rpg/`)가 결합된 모바일 중심 PWA 웹앱입니다.

* **프로필별 `localStorage` 분리:** `{pid}` 기준으로 독립 저장
  * `mathworld_v2_profile_p_{pid}` (메인 프로필), `math_world_playground_v1_{pid}` (야외 놀이터), `math_world_merge_v1_{pid}` (영웅 합체 RPG), `mathworld_v2_play_used_p_{pid}` (이용시간), `mw2_arcade_store_p_{pid}` (게임장), `mw_desert_daily_words_v1_{pid}` (사막 일일 단어)
* **수동 클라우드 백업:** `js/world-cloud-sync.js`를 통해 부모 설정에서 명시적으로 Firestore `families/{familyId}/worldSaves/{pid}` (및 직전 1세대 백업 `{pid}_prev`)에 업로드·복원
* **과거 레거시 폐지 완료:** `../math-bank-1/`, `../math-bank-2/`, `../math-myth-2/` 의존성은 모두 폐지되었습니다.

---

## 2. 외부 의존성

### 2.1 `../math-bank/` (공용 자산 & 동기화)
`index.html`은 `window.__MATH_WORLD_LIGHT_SYNC__ = true;` 경량 동기화 모드를 켠 뒤 형제 폴더 `../math-bank/`의 공용 리소스를 직접 로드합니다. (`../math-bank/` 공용 파일 수정 시 양쪽 앱 동작과 `?v=`를 함께 확인해야 합니다.)

* **공용 CSS (4종):** `visuals-base.css`, `visuals-var.css`, `visuals-drill.css`, `problem-card.css`
* **공용 코어 JS (21종):** `korean.js`, `sound.js`, `prng.js`, `curriculum.js`, `bank-helpers.js`, `visual-objects.js`, `visuals.js`, `visuals-var.js`, `visuals-measure.js`, `visuals-place.js`, `visuals-shape.js`, `visuals-calc.js`, `visuals-classify.js`, `visuals-mul.js`, `visuals-drill.js`, `problem-card.js`, `drill-bank.js`, `engine.js`, `grade-loader.js`, `speech.js`, `interop-api.js`
* **공용 데이터/동기화 JS (4종):** `firebase-config.js`, `state.js`, `family-auth.js` (ESM), `firebase-sync.js` (ESM)

### 2.2 `../poket_eng/` (읽기 전용 의존성 — 수정 금지)
* `js/pokemon-dex.js`가 `../../poket_eng/data/pokedex.js`, `../../poket_eng/data/words.js`, `../../poket_eng/core/battle.js`를 무수정 import하여 포켓몬·영단어·파닉스 빈칸 로직을 재활용합니다.

---

## 3. 내부 디렉터리 및 모듈 지도

### 3.1 루트 파일 · 번들
| 경로 | 역할 |
| :--- | :--- |
| `index.html` | 메인 엔트리포인트, HUD(`#btn-open-merge-rpg`, `#hud-merge-daily-row`, `#hud-play-timer`), 스크립트 로드 |
| `sw.js` | Service Worker (`CACHE_NAME = 'math-world-pwa-v120'`) |
| `manifest.webmanifest` | PWA 매니페스트 |
| `.ai-rules.md` | AI 작업 시 필수 준수 규칙 |
| `.antigravityignore` | 대용량 데이터·벤더·보호 폴더 제외 규칙 |
| `MATH_WORLD_MAP.md` | 본 프로젝트 구조 지도 |
| `README.txt` | 배포 및 주요 기능 요약 |
| `icons/` | PWA 아이콘 (`icon-192.png`, `icon-512.png`) |
| `vendor/` | Three.js 번들 (`three.module.js`, `three.core.js`) — 열기 금지 |

### 3.2 스타일 (`css/`, 7개)
* `css/world.css` (2,037L, 대형): 메인 월드·HUD·모달 스타일
* `css/pet-care.css` (459L): 파트너 포켓몬 돌봄 공통 요소 & 3D 라이브 클로즈업 HUD·머리 장식·공놀이·성장 수첩 스타일
* `css/pokemon.css` (2,073L, 대형): 포켓몬 배틀·축구장·홀로그램 도감 스타일
* `css/playground.css`: 포켓몬 야외 놀이터 HUD·기구 서랍·포켓몬 시트 스타일
* `css/quiz-unified.css`: 산 던전 통합 반응형 문제 모달 스타일
* `css/christmas.css`: 산타 확정 선물상자 개봉 모달 & 크리스마스 UI 스타일
* `css/arcade.css`: 신전 게임장(5종 미니게임) 스타일

### 3.3 핵심 스크립트 (`js/`, 31개)
* **초기화 · 상태 · 동기화:**
  * `js/isolate.js`: 레거시 전역 키 격리 (최우선 로드)
  * `js/state.js` (1,677L, 대형): 프로필·재화·영웅·장비·포켓몬·던전 상태 관리 및 `math-bank` 프로필 동기화 (돌봄 상태는 `js/pet-care/` 위임 어댑터)
  * `js/world-cloud-sync.js`: Firestore 수동 클라우드 백업/복원 (`worldSaves/{pid}`, `_prev`)
  * `js/app.js` (2,155L, 대형): 메인 컨트롤러
  * `js/back-nav.js`: 모바일/브라우저 뒤로가기 통합 핸들러
* **문제은행 · 퀴즈 · 부모 설정:**
  * `js/stages.js`: 산 던전 연산/단원 비율·복수 연산단계 출제 (1·2·3학년) 및 타임어택
  * `js/bank-bridge.js`: `../math-bank/` 멀티 가족 연동 브리지 (고속 `interopConfig` 수신, 결과 분리 전송)
  * `js/quiz-pool-loader.js`: 상식·영단어 정적 JSON 지연 로더 & 메모리 캐시
  * `js/desert-bank.js`: 통합 상식·영단어 출제 엔진
  * `js/quiz.js` (1,291L, 대형): 산/사막 던전 퀴즈 팝업 컨트롤러
  * `js/quiz-unified.js`: 통합 반응형 문제 모달 어댑터 (`calc-steps` 과정 빈칸/바로 답 전환 · `div-rem` · 신규 5종 `decimal`·`multi-slot`·`fraction`·`chip-pad`·`equation` · 전체화면 `✏️ 연습장` + 상단 툴바/`🔊` 지원)
  * `js/parent-settings-quiz.js`: 사막(10)·축구공(6) 통합 출제 설정 UI
  * `js/parent-settings.js` (1,139L, 대형): 부모 확인 게이트 & 설정 모달 (출제·시간·소리·관리)
* **영웅 · 장비 자산 (자체 내장 신화 + 마블 확장):**
  * `js/myth-data.js` (1,274L, 대형), `js/myth-audio.js`, `js/myth-art.js` (1,158L, 대형), `js/myth-3d.js` (4,686L, 초대형)
  * `js/marvel-data.js`, `js/marvel-art.js`, `js/marvel-3d.js` (1,222L, 대형)
* **상점 · 이벤트 · 미니게임 · UI:**
  * `js/shop-wardrobe.js`: 꾸미기 가게 (3D 미리보기·구매·장착·영웅 세트)
  * `js/shop-gacha.js`: A안 통합 보상 상자 (5회 천장)
  * `js/shop.js`: 분리 완료 안내 스텁 (8줄)
  * `js/christmas-event.js`: 산타 확정 선물상자 개봉 모달
  * `js/arcade-ui.js`: 신전 게임장 5종 선택 로비 & 결과 모달
  * `js/minigames.js`: 신전 게임장 통합 매니저 (`js/arcade/*` 5종 연동)
  * `js/pet-care-ui.js` (499L): 3D 라이브 클로즈업 파트너 포켓몬 돌봄 HUD (청결도·비눗방울 목욕·무지개 케이크·공놀이 진입 버튼 포함)
  * `js/playground-ui.js`: 포켓몬 야외 놀이터 HUD·기구 꾸미기·포켓몬 배치 UI
* **포켓몬 · 3D 코어 엔진:**
  * `js/pokemon-dex.js` (835L): 포켓몬 영단어 커리큘럼·3D 틸트 홀로그램 도감·`MathBank.speech` TTS 위임 어댑터 (`../../poket_eng/` 읽기 전용 import)
  * `js/pokemon-battle.js`: 포켓몬 축구장 턴제 배틀 컨트롤러
  * `js/world3d.js` (3,022L, 대형): 3D 월드맵 실시간 탐험 코어 엔진 (허브·던전·축구장·아케이드·놀이터·배틀·라이브 돌봄·공놀이)

### 3.4 하위 도메인 모듈
* **`js/pet-care/` (6개):**
  * `js/pet-care/pet-config.js` (93L): 돌봄 밸런스(`PET_CARE_BALANCE`, 목욕·청결도·케이크·공놀이)·머리 장식 5종(`PET_ACCESSORY_CATALOG`)·허브 응가 좌표(`HUB_POOP_SPOTS`)
  * `js/pet-care/pet-sanitize.js` (332L): 돌봄 기본 스키마·정규화(장식/공놀이 하위 호환)·성장/알 계산·응가 스폰 헬퍼 (`WorldApp.petSanitize`)
  * `js/pet-care/pet-state.js` (486L): 돌봄 시계·쓰다듬기·목욕·케이크·열매·알 부화·진화(별 머리띠/황금 왕관 자동 무료 해금) 상태 로직 (`WorldApp.petState`)
  * `js/pet-care/pet-extras.js` (176L): 머리 장식 구매·착용(`buyPetAccessory`, `equipPetAccessory`)·공놀이 기록(`recordPetFetch`)·허브 보물 수령(`claimHubTreasure`) 확장 모듈 (`WorldApp.petExtras`)
  * `js/pet-care/pet-dialogues.js` (225L): 27종 3D 포켓몬 + 폴백 성격별·목욕·케이크 말풍선 대사 (`WorldApp.petDialogues`)
  * `js/pet-care/pet-care-sheet.js` (302L): 보유 포켓몬 교체·🎀 머리 장식 구매/착용·성장 수첩 5칸 스탬프·따라오기·🎾 공놀이·알 현황 슬라이드 시트 (`WorldApp.petCareSheet`)
* **`js/world/` (15개):**
  * `js/world/three-utils.js`: 공용 머티리얼·라벨·복셀 소품·메모리 해제
  * `js/world/monster-catalog.js`: 던전·머지RPG 통합 몬스터 27종 레지스트리
  * `js/world/map-hub.js` (1,435L, 대형): 올림포스 허브 섬 3D 맵 빌더
  * `js/world/map-dungeon.js`: 산/사막 던전 공용 3D 맵 빌더
  * `js/world/dungeon-monsters.js`: 던전 몬스터 빌더 & 순찰/피격 AI
  * `js/world/map-stadium.js`: 포켓몬 배틀 축구장 스타디움 3D 맵 빌더
  * `js/world/pokemon-arena.js` (1,323L, 대형): 풀스크린 3D 포켓몬 스타디움 배틀 아레나
  * `js/world/pokemon-3d-catalog.js` (1,993L, 대형): 11계열 27종 3D 셀 셰이딩 포켓몬 카탈로그 (`pets/pokemon-3d-ext-a/b` 통합)
  * `js/world/hub-pets.js` (481L): 허브·던전·축구장 3D/2.5D 파트너 포켓몬 퍼사드 컨트롤러 (머리 장식·3D 공놀이·목욕 거품·무지개 댄스·`js/world/pets/` 조율)
  * **`js/world/pets/` (6개):**
    * `js/world/pets/hub-egg-nest.js` (489L): 신비한 알 둥지 3D 빌드·껍질 텍스처·온기/부화 빛기둥 모듈
    * `js/world/pets/hub-props.js` (478L): 허브 응가·날아가는 열매/무지개 케이크·3D 공놀이(2회 바운스·물어오기)·보물 냄새 스팟 소품 모듈
    * `js/world/pets/hub-partner-visual.js` (461L): 파트너 3D/2.5D 비주얼·`accessoryAnchor` 실시간 부착·말풍선·진화 빛기둥 모듈
    * `js/world/pets/pet-accessories-3d.js` (285L): `toonMat` 기반 3D 머리 장식 5종 빌더(`ribbon`, `sunglasses`, `explorer`, `starband`, `crown`)·27종 오프셋(`HEAD_OFFSET_BY_ID`)·안전 dispose 모듈
    * `js/world/pets/pokemon-3d-ext-a.js` (354L): 3D 셀 셰이딩 확장 A — 이상해씨(1·2·3)·꼬부기(7·8·9) 계열 6종
    * `js/world/pets/pokemon-3d-ext-b.js` (341L): 3D 셀 셰이딩 확장 B — 고오스(92·93·94)·이브이(133·134)·잠만보(446·143) 계열 7종
  * `js/world/map-playground.js` (1,114L, 대형): 포켓몬 야외 놀이터 3D 맵 빌더
  * `js/world/playground-catalog.js` (1,346L, 대형): 놀이터 기구 9종 카탈로그 & 3D 빌더
  * `js/world/playground-pets.js` (1,072L, 대형): 놀이터 자율 놀이 & 휴식 AI (최대 3마리)
  * `js/world/playground-store.js`: 놀이터 프로필별 세이브 & 배치 엔진
* **`js/arcade/` (6개):** `js/arcade/shared.js`, `js/arcade/smash.js`, `js/arcade/parkour.js`, `js/arcade/slime.js`, `js/arcade/rain.js`, `js/arcade/maze.js`
* **`js/pokemon/` (2개):** `js/pokemon/key-steps.js`, `js/pokemon/letter-paths.js`

### 3.5 확장 서브 앱
* **`merge-rpg/`** (23개 코드 파일 — 경량 `merge-launcher.js` 선로드 + 본체 `merge-main.js` 클릭 시 동적 지연 로딩, 상세는 `merge-rpg/MERGE_RPG_MAP.md` 참조)

### 3.6 정적 데이터 (`data/` — 열기 금지)
* `data/quiz-manifest.json`: 상식 5영역(`science`, `society`, `history`, `general`, `nonsense`) × `미취학`/`1-2학년` 매니페스트
* `data/desert-questions.json`: 사막 던전 기본 상식 문제
* `data/trivia/`: 상식 확장 JSON 10개 (`science`/`society`/`history`/`general`/`nonsense` × `pre`/`g12`)
* `data/english/`: 영단어 데이터 (`words-index.json`, `words-852.json`)

---

## 4. 대형 파일 주의 & 캐시 갱신 체크리스트

* **토큰 절약:** 위에서 `(대형)` 또는 `(초대형)`으로 표시된 1,000줄 이상 파일은 전체 열람 대신 검색 및 필요한 줄 범위만 조회하세요.
* **캐시 및 문서 갱신:**
  1. `sw.js`: `math-world-pwa-v79` → 다음 버전 번호로 증가
  2. `index.html`: 수정한 CSS/JS 파일의 `?v=YYYYMMDDx` 쿼리 스트링 갱신 (`../math-bank/` 공용 파일 수정 시 `../math-bank/index.html`도 동시 갱신)
  3. 모듈 추가·삭제·구조 변경 시 본 문서(`MATH_WORLD_MAP.md`) 및 하위 앱 문서(`merge-rpg/MERGE_RPG_MAP.md`) 함께 동기화
