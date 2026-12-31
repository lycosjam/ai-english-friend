# MATH_WORLD_MAP.md — Math World 프로젝트 구조 지도

> **최종 동기화 기준:** 2026-12-31 (3D 직업 마을 배치 1~3 완료: `css/town/` 4 + `js/town/` 28 · 구조물 22종 · 경찰서 수색 미션)
> **PWA 캐시 버전 (`sw.js`):** `math-world-pwa-v132`
> **정적 리소스 쿼리 (`index.html`):** 기준 `?v=20261219a` · 최대 `?v=20261231c`

---

## 1. 프로젝트 개요 및 핵심 구조

`math-world`는 산 던전(연산·단원)·사막 던전(상식·영단어)·포켓몬 축구장/3D 배틀·포켓몬 야외 놀이터·챌린지 경기장(눈썰매·레이싱)·3D 직업 마을(배치 1~3: 마을 탐험·꾸미기 22종 + 3D 병원 실내 진료 + 🚓 경찰서 수색 미션)·신전 게임장(5종 아케이드)·크리스마스 산타 이벤트와 3D 영웅 수집(신화 19 + 마블 12)·3D 파트너 포켓몬 돌봄·영웅 합체 RPG(`merge-rpg/`)가 결합된 모바일 중심 PWA 웹앱입니다.

* **프로필별 `localStorage` 분리:** `{pid}` 기준으로 독립 저장
  * `mathworld_v2_profile_p_{pid}` (메인 프로필), `math_world_playground_v1_{pid}` (야외 놀이터), `math_world_town_v1_{pid}` (3D 직업 마을 — 건물/배치/잠금 `townUnlocked`/경찰서 `policeDaily`·`activeCase`), `math_world_merge_v1_{pid}` (영웅 합체 RPG), `mathworld_v2_play_used_p_{pid}` (이용시간), `mw2_arcade_store_p_{pid}` (게임장), `mw_desert_daily_words_v1_{pid}` (사막 일일 단어), `mathworld_v2_local_mtime_p_{pid}` (로컬 수정시각)
* **3D 직업 마을 부모 설정 테스트·잠금 해제 장치 (`js/town/town-parent-section.js`):** 부모 설정 → 관리 탭에서 `[🧪 직업 마을 테스트 입장]`(잠금 유지한 채 즉시 체험)과 `직업 마을 잠금 해제(아이 개방)` 토글(기본 OFF → ON 시 메인 허브 포털·상단 버튼 개방)을 제공합니다.
* **수동 클라우드 백업:** `js/world-cloud-sync.js`를 통해 부모 설정에서 명시적으로 Firestore `families/{familyId}/worldSaves/{pid}` (및 직전 1세대 백업 `{pid}_prev`)에 업로드·복원
* **과거 레거시 폐지 완료:** `../math-bank-1/`, `../math-bank-2/`, `../math-myth-2/` 의존성은 모두 폐지되었습니다.

---

## 2. 외부 의존성

### 2.1 `../math-bank/` (공용 자산 & 동기화 — 무수정 보호)
`index.html`은 `window.__MATH_WORLD_LIGHT_SYNC__ = true;` 경량 동기화 모드를 켠 뒤 형제 폴더 `../math-bank/`의 공용 리소스를 직접 로드합니다. (`../math-bank/` 공용 파일 수정 시 사용자 승인 후 양쪽 앱 동작과 `?v=`를 함께 동기화해야 합니다.)

* **공용 CSS (5종):** `visuals-base.css`, `visuals-var.css`, `visuals-drill.css`, `problem-card.css`, `scratchpad.css`
* **공용 코어 + 벤더 JS (23종):**
  * 코어 (22종): `korean.js`, `sound.js`, `prng.js`, `curriculum.js`, `bank-helpers.js`, `visual-objects.js`, `visuals.js`, `visuals-var.js`, `visuals-measure.js`, `visuals-place.js`, `visuals-shape.js`, `visuals-calc.js`, `visuals-classify.js`, `visuals-mul.js`, `visuals-drill.js`, `scratchpad.js`, `problem-card.js`, `drill-bank.js`, `engine.js`, `grade-loader.js`, `speech.js`, `interop-api.js`
  * 벤더 (1종): `../math-bank/vendor/perfect-freehand.js`
* **공용 데이터/동기화 JS (4종):** `firebase-config.js`, `state.js`, `family-auth.js` (ESM), `firebase-sync.js` (ESM)

### 2.2 `../poket_eng/` (읽기 전용 의존성 — 수정 금지)
* `js/pokemon-dex.js`가 `../../poket_eng/data/pokedex.js`, `../../poket_eng/data/words.js`, `../../poket_eng/core/battle.js`를 무수정 import하여 포켓몬·영단어·파닉스 빈칸 로직을 재활용합니다.

---

## 3. 내부 디렉터리 및 모듈 지도

### 3.1 루트 파일 · 번들
| 경로 | 역할 |
| :--- | :--- |
| `index.html` | 메인 엔트리포인트, HUD(`#btn-open-merge-rpg`, `#hud-merge-daily-row`, `#hud-play-timer`), 스크립트/스타일 로드 |
| `sw.js` | Service Worker (`CACHE_NAME = 'math-world-pwa-v132'`) |
| `manifest.webmanifest` | PWA 매니페스트 |
| `.ai-rules.md` | AI 작업 시 필수 준수 규칙 (400~450줄 파일 크기 상한·상시 구조화·GitHub `main` 동기화 규칙 포함) |
| `.antigravityignore` | 대용량 데이터·벤더·보호 폴더 제외 규칙 |
| `MATH_WORLD_MAP.md` | 본 프로젝트 구조 지도 |
| `REFACTOR_PLAN.md` | Batch 1~18 대형 파일 분할 리팩터링 설계서 |
| `README.txt` | 배포 및 주요 기능 요약 |
| `icons/` | PWA 아이콘 (`icon-192.png`, `icon-512.png`) |
| `vendor/` | Three.js 번들 (`three.module.js`, `three.core.js`) — 열기 금지 |

### 3.2 스타일 (`css/`, 총 19개 = 루트 6개 + 하위 폴더 13개)
* **`css/world/` (4개 — 기존 `css/world.css` 분할 완료):**
  * `css/world/hud.css` (561L), `css/world/modals-quiz.css` (496L), `css/world/modals-shop.css` (449L), `css/world/responsive.css` (542L)
* `css/pet-care.css` (577L): 파트너 포켓몬 돌봄 공통 요소 & 3D 라이브 클로즈업 HUD·머리 장식·공놀이·성장 수첩
* `css/arcade.css` (193L): 신전 게임장(5종 미니게임) 스타일
* `css/pokemon.css` (402L) + **`css/pokemon/` (4개):**
  * `css/pokemon/battle-stage.css` (301L), `css/pokemon/battle-panel.css` (460L), `css/pokemon/holo-card.css` (484L), `css/pokemon/dex-responsive.css` (426L)
* `css/quiz-unified.css` (594L) + **`css/quiz/` (1개):**
  * `css/quiz/quiz-unified-ext.css` (262L): 단축 화면 보정 및 신규 공용 입력 5종
* `css/playground.css` (206L) + **`css/playground/` (2개):**
  * `css/playground/drawers.css` (337L), `css/playground/arena-hud.css` (558L)
* **`css/town/` (4개 — 3D 직업 마을 · 공용 꾸미기 서랍 · 3D 병원 · 경찰서 수색 UI):**
  * `css/town/build-drawer-common.css` (271L), `css/town/town.css` (304L), `css/town/clinic.css` (249L), `css/town/police.css` (353L)
* `css/christmas.css` (227L): 산타 확정 선물상자 개봉 모달 & 크리스마스 UI

### 3.3 핵심 스크립트 (`js/` 루트, 31개)
* **초기화 · 상태 · 동기화:**
  * `js/isolate.js` (43L): 레거시 전역 키 격리 (최우선 로드)
  * `js/state.js` (284L): 프로필·재화·영웅·장비·포켓몬·던전 상태 퍼사드 (`js/state/`, `js/pet-care/` 조율)
  * `js/world-cloud-sync.js` (496L): Firestore 수동 클라우드 백업/복원 (`worldSaves/{pid}`, `_prev`)
  * `js/app.js` (460L): 메인 컨트롤러 퍼사드 (`js/app/` 하위 6모듈 조율)
  * `js/back-nav.js` (222L): 모바일/브라우저 뒤로가기 통합 핸들러
* **문제은행 · 퀴즈 · 부모 설정:**
  * `js/stages.js` (542L): 산 던전 연산/단원 비율·복수 연산단계 출제 (1·2·3학년) 및 타임어택
  * `js/bank-bridge.js` (61L): `../math-bank/` 멀티 가족 연동 브리지 퍼사드 (`js/bridge/` 조율)
  * `js/quiz-pool-loader.js` (121L): 상식·영단어 정적 JSON 지연 로더 & 메모리 캐시
  * `js/desert-bank.js` (527L): 통합 상식·영단어 출제 엔진
  * `js/quiz.js` (143L): 산/사막 던전 퀴즈 팝업 컨트롤러 퍼사드 (`js/quiz/` 조율)
  * `js/quiz-unified.js` (144L): 통합 반응형 문제 모달 어댑터 퍼사드 + 단일 1문제 훅 `openSingleQuestion({ subject: 'math', onResult })`
  * `js/parent-settings-quiz.js` (337L): 사막(10)·축구공(6) 통합 출제 설정 UI 퍼사드
  * `js/parent-settings.js` (446L): 부모 확인 게이트 & 설정 모달 퍼사드 (`js/parent/` 조율)
* **영웅 · 장비 자산 (신화 19 + 마블 12):**
  * `js/myth-data.js` (148L), `js/myth-audio.js` (246L), `js/myth-art.js` (105L), `js/myth-3d.js` (525L)
  * `js/marvel-data.js` (412L), `js/marvel-art.js` (212L), `js/marvel-3d.js` (184L)
* **상점 · 이벤트 · 미니게임 · UI:**
  * `js/shop-wardrobe.js` (479L): 꾸미기 가게 퍼사드 (`js/shop/` 조율)
  * `js/shop-gacha.js` (158L): A안 통합 보상 상자 (5회 천장)
  * `js/shop.js` (8L): 분리 완료 안내 스텁
  * `js/christmas-event.js` (334L): 산타 확정 선물상자 개봉 모달
  * `js/arcade-ui.js` (220L): 신전 게임장 5종 선택 로비 & 결과 모달
  * `js/minigames.js` (218L): 신전 게임장 통합 매니저 (`js/arcade/*` 5종 연동)
  * `js/pet-care-ui.js` (499L): 3D 라이브 클로즈업 파트너 포켓몬 돌봄 HUD (`js/pet-care/` 조율)
  * `js/playground-ui.js` (292L): 포켓몬 야외 놀이터 HUD·챌린지 경기장 UI 퍼사드 (`js/playground-ui/` 조율)
* **포켓몬 · 3D 코어 엔진:**
  * `js/pokemon-dex.js` (391L): 포켓몬 영단어 커리큘럼·홀로그램 도감 퍼사드 (`../../poket_eng/` 읽기 전용 import)
  * `js/pokemon-battle.js` (273L): 포켓몬 축구장 턴제 배틀 컨트롤러 퍼사드
  * `js/world3d.js` (683L): 3D 월드맵 실시간 탐험 코어 엔진 퍼사드 (`js/world/engine/` 조율)

### 3.4 하위 도메인 모듈 (`js/` 하위, 147개)
* **`js/app/` (6개):** `app-hud.js` (341L), `app-dungeons.js` (547L), `app-pokemon-flow.js` (382L), `app-submodes.js` (392L), `app-hub-pets.js` (397L), `app-christmas.js` (167L)
* **`js/arcade/` (6개):** `shared.js` (119L), `smash.js` (218L), `parkour.js` (215L), `slime.js` (153L), `rain.js` (150L), `maze.js` (185L)
* **`js/bridge/` (2개):** `bank-cloud.js` (218L), `bank-report-unit.js` (552L)
* **`js/myth/` (8개):** `data-config.js` (264L), `data-heroes.js` (614L, 39.0KB), `data-sets.js` (308L), `art-heroes.js` (321L), `art-outfits.js` (191L), `art-helmets.js` (202L), `art-weapons-fx.js` (417L, 39.2KB), `marvel-art-gear.js` (324L)
* **`js/myth3d/` (15개):** `unequip-state.js` (99L), `cel-materials.js` (200L), `hero-palettes.js` (127L), `builder-face-hair.js` (519L), `builder-auras.js` (628L), `builder-grade-fx.js` (257L), `builder-outfits.js` (596L), `builder-helmets.js` (670L), `builder-weapons.js` (35L), `weapons-set.js` (382L), `weapons-food.js` (281L), `hero-viewer.js` (571L), `marvel-face-aura.js` (336L), `marvel-outfit-helmet.js` (448L), `marvel-weapons.js` (188L)
* **`js/parent/` (4개):** `quiz-config-meta.js` (368L), `tab-quiz-time.js` (123L), `tab-audio-profile.js` (242L), `tab-admin-cloud.js` (536L)
* **`js/pet-care/` (8개):** `pet-config.js` (93L), `pet-sanitize.js` (332L), `pet-state.js` (486L), `pet-extras.js` (176L), `pet-dialogues.js` (225L), `pet-care-sheet.js` (302L), `pet-care-sfx.js` (111L), `pet-care-bath.js` (285L)
* **`js/playground-ui/` (2개):** `ui-build-sheets.js` (294L), `ui-arena-hud.js` (559L)
* **`js/pokemon/` (6개):** `key-steps.js` (567L), `letter-paths.js` (157L), `tts-adapter.js` (137L), `holo-dex-ui.js` (388L), `battle-sfx.js` (71L), `battle-steps.js` (591L)
* **`js/quiz/` (8개):** `mountain-modal.js` (391L), `desert-modal.js` (420L), `stage-records.js` (437L), `unified-core.js` (193L), `unified-inputs-html.js` (312L), `unified-inputs-bind.js` (620L), `unified-modals.js` (503L), `unified-unit-modal.js` (439L)
* **`js/shop/` (2개):** `wardrobe-styles.js` (276L), `wardrobe-catalog.js` (351L)
* **`js/state/` (5개):** `state-schemas.js` (229L), `state-profiles.js` (530L), `state-economy-equip.js` (228L), `state-dungeons.js` (394L), `state-modes-events.js` (409L)
* **`js/town/` (28개 — 3D 직업 마을 배치 1~3: 22종 구조물 · 3D 병원 · 🚓 경찰서 수색):**
  * 마을 탐험·꾸미기 22종·저장·부모설정 (17개): `build-cam-pan.js` (128L), `town-data.js` (362L), `town-store-schema.js` (260L), `town-store.js` (297L), `town-models-buildings.js` (250L), `town-models-decor.js` (194L), `town-models-ext-buildings.js` (313L), `town-models-ext-decor.js` (174L), `town-models.js` (128L), `town-structures.js` (116L), `town-draft.js` (296L), `map-town.js` (303L), `town-hub-portal.js` (111L), `town-engine-mode.js` (353L), `town-ui-views.js` (147L), `town-ui.js` (289L), `town-parent-section.js` (93L)
  * 3D 병원 실내 무대·환자 스폰·코믹 연출·진료 컨트롤러 (6개): `clinic-room-props.js` (194L), `clinic-stage.js` (238L), `clinic-patients.js` (200L), `clinic-fx-props.js` (210L), `clinic-fx.js` (396L), `town-clinic.js` (339L)
  * 🚓 경찰서 수색 미션 (마을+메인 섬 · 3D 경찰 모자 · 거대 그물/메롱 연출 · 일일 5회) (5개): `police-data.js` (183L), `police-3d.js` (256L), `police-fx.js` (270L), `police-ui.js` (262L), `police-chase.js` (388L)
* **`js/world/` (루트 13개 + 하위 폴더 49개 = 62개):**
  * 루트 (13개): `three-utils.js` (121L), `monster-catalog.js` (239L), `map-hub.js` (126L), `map-dungeon.js` (255L), `dungeon-monsters.js` (232L), `map-stadium.js` (322L), `pokemon-arena.js` (288L), `pokemon-3d-catalog.js` (55L), `hub-pets.js` (556L), `map-playground.js` (392L), `playground-catalog.js` (487L), `playground-pets.js` (473L), `playground-store.js` (271L)
  * **`js/world/arena/` (13개 — 포켓몬 챌린지 경기장: 눈썰매·레이싱):** `arena-config.js` (118L), `arena-manager.js` (187L), `arena-shared.js` (378L), `arena-vehicles.js` (395L), `arena-items-3d.js` (230L), `arena-race.js` (660L), `race-math.js` (227L), `race-track-mesh.js` (282L), `race-props.js` (280L), `arena-sled.js` (649L), `sled-math.js` (160L), `sled-track-mesh.js` (360L), `sled-props.js` (555L)
  * **`js/world/engine/` (7개):** `world-input.js`, `world-petcare-cam.js`, `world-modes.js`, `world-playground-mode.js`, `world-playground-ride.js`, `world-mining-fx.js`, `world-proximity.js`
  * **`js/world/hub/` (3개):** `hub-landmarks.js` (522L), `hub-christmas-scene.js` (390L), `hub-christmas-gift.js` (533L)
  * **`js/world/monsters/` (2개):** `parts-classic-myth.js` (351L), `parts-villains.js` (353L)
  * **`js/world/pets/` (11개):** `hub-egg-nest.js` (489L), `hub-props.js` (478L), `hub-partner-visual.js` (612L), `pet-accessories-3d.js` (285L), `pokemon-3d-core.js` (358L), `pokemon-3d-animate.js` (247L), `pokemon-3d-gen-electric-water.js` (562L), `pokemon-3d-gen-fire.js` (372L), `pokemon-3d-gen-fight-etc.js` (561L), `pokemon-3d-ext-a.js` (354L), `pokemon-3d-ext-b.js` (341L)
  * **`js/world/playground/` (10개):** `items-active.js` (331L), `items-play.js` (379L), `items-carousel.js` (181L), `store-schema.js` (358L), `store-actions.js` (419L), `map-structures.js` (493L), `map-slots.js` (125L), `map-draft.js` (325L), `pets-nav.js` (351L), `pets-motions.js` (317L)
  * **`js/world/pokemon-arena/` (3개):** `arena-textures.js` (341L), `arena-stadium.js` (388L), `arena-cinematics.js` (409L)

### 3.5 확장 서브 앱
* **`merge-rpg/`** (31개 코드 파일 — CSS 4 + JS 27; 경량 `merge-launcher.js` 선로드 + 본체 `merge-main.js` 클릭 시 동적 지연 로딩, 상세는 `merge-rpg/MERGE_RPG_MAP.md` 참조)

### 3.6 정적 데이터 (`data/` — 14개 JSON, 열기 금지)
* `data/quiz-manifest.json`: 상식 5영역(`science`, `society`, `history`, `general`, `nonsense`) × `미취학`/`1-2학년` 매니페스트
* `data/desert-questions.json`: 사막 던전 기본 상식 문제
* `data/trivia/`: 상식 확장 JSON 10개 (`science`/`society`/`history`/`general`/`nonsense` × `pre`/`g12`)
* `data/english/`: 영단어 데이터 (`words-index.json`, `words-852.json`)

---

## 4. 대형 파일 주의 & 캐시 갱신 체크리스트

* **대형 파일 현황:** Batch 1~17 구조 분할 완료 및 3D 직업 마을 배치 1~3 전 신규·수정 파일 **400줄 이하** 유지 (`.ai-rules.md` §6 상시 구조화 규칙 적용).
* **캐시 및 문서 갱신:**
  1. `sw.js`: `math-world-pwa-v132` → 다음 버전 번호로 증가
  2. `index.html`: 수정한 CSS/JS 파일의 `?v=YYYYMMDDx` 쿼리 스트링 갱신 (`../math-bank/` 공용 파일 수정 시 `../math-bank/index.html`도 동시 갱신)
  3. 모듈 추가·삭제·구조 변경 시 본 문서(`MATH_WORLD_MAP.md`), 하위 앱 문서(`merge-rpg/MERGE_RPG_MAP.md`), 규칙 문서(`.ai-rules.md`) 함께 동기화
