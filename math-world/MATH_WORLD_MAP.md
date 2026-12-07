# MATH_WORLD_MAP.md — 올림포스 3D 수학 월드 아키텍처 & AI 작업 지도

> **AI/에이전트 필독:** 코드 수정·기능 추가 요청을 받으면 전체 폴더를 스캔하지 말고 **이 문서만 먼저 읽은 뒤**, 작업에 직접 필요한 1~2개 파일만 열어 수정하세요.

---

## 1. 절대 제약사항 (Strictly Forbidden)

1. **상위 형제 폴더 읽기 전용 (절대 수정 금지):**
   - `../math-bank-1/` (연산 엔진·사운드·비주얼)
   - `../math-bank-2/` (하이브리드 구글 라이브 TTS `speech.js`)
   - `../math-myth-2/` (Three.js, `CuteChibiHeroRig`, 영웅·장비 데이터/아트/오디오)
   - `../poket_eng/` (300종 포켓몬 도감, 영단어 CSV/스티커, 파닉스 빈칸 로직)
2. **기존 게임과 세이브 완전 격리:**
   - `js/isolate.js`가 최우선 로드되어 `olympus_3d_unequip_v1` 키를 `mathworld_v2_unequip_runtime`으로 투명 리다이렉트합니다.
   - `speech.js`의 구글 라이브 TTS 공유 API 키만 정상 공유합니다.
3. **모바일 세로모드 최적화 유지:**
   - 타깃 기기: 갤럭시 S25, ALLDOCUBE iPlay 70 mini Pro.
   - `100dvh` 단일 화면, 외부 스크롤 금지, 최소 터치 타겟 `48×48px`, `safe-area-inset` 준수.
   - HTML5 Drag & Drop API 금지 — 반드시 **Pointer Events** 사용.
4. **배포 시 캐시 갱신 필수:**
   - JS/CSS/HTML 변경 시 `index.html`의 `?v=` 쿼리 문자열과 `sw.js`의 `CACHE_NAME` 버전을 함께 올려야 모바일 PWA에 즉시 반영됩니다.

---

## 2. 현재 파일 구조 & 모듈별 역할 (1~4단계 완료)

| 경로 | 크기 | 방식 | 1줄 역할 | 상태 |
| :--- | :---: | :---: | :--- | :--- |
| `index.html` | 9KB | HTML | 메인 셸, 2단 HUD, 하단 컨트롤 독, 스크립트 로드 진입점 | `?v=20261207l` |
| `sw.js` | 1.3KB | SW | Network-first PWA 캐시 (`math-world-pwa-v19`) | 배포 시 버전업 |
| `js/isolate.js` | 1.8KB | IIFE | `localStorage` 키 격리 (`<head>` 최우선 로드) | 유지 |
| `js/stages.js` | 7.8KB | IIFE | 1학년(33단계)·2학년(54단계) 세분화 연산 단계표 & 문제 생성 | 경량 (유지) |
| `js/desert-bank.js` | 4.0KB | IIFE | `data/desert-questions.json` 비동기 로더·미출제 우선 셔플 | 경량 (유지) |
| `js/state.js` | 49KB | IIFE | 프로필(2명), 캐쉬, 던전 3주기 순환(`dungeonCycle`), 무기 공격력, 가챠, 스냅샷 | 코어 상태 |
| `js/world3d.js` | 47KB | ESM | Three.js 메인 탐험 코어 엔진 (바위 채굴 & 몬스터 전투/그로기 연동) | **3단계 완료** |
| `js/world/three-utils.js` | 4KB | ESM | 3D 라벨, 툰 머티리얼, `disposeObject3D`, 복셀 나무·선인장 | **3단계 신설** |
| `js/world/map-hub.js` | 20KB | ESM | 메인월드 허브 섬 빌더 (가게·던전 포털·마이홈·게임장·게시판) | **3단계 신설** |
| `js/world/map-dungeon.js` | 10KB | ESM | 산·사막 던전 공용 3D 맵 (1회차 바위·흙·비석 / 2~3회차 몬스터 웨이브 위임) | **3주기 순환 연동** |
| `js/world/dungeon-monsters.js` | 14KB | ESM | 산·사막 4군 12종 복셀 몬스터 메쉬, 3D HP바, 구역 순찰 AI, 피격·그로기 연출 | **신설** |
| `js/world/map-stadium.js` | 11KB | ESM | 포켓몬 배틀 축구장 3D 맵 (황금 열쇠 3개·보너스 열쇠·포켓몬볼) | **3단계 신설** |
| `js/world/pokemon-arena.js` | 45KB | ESM | 풀스크린 3D 포켓몬 스타디움 배틀 아레나 (셰이더·GSAP) | **3단계 신설** |
| `js/minigames.js` | 7KB | ESM | 신전 게임장 통합 매니저 (`ArcadeManager`, `js/arcade/*` 위임) | **2단계 완료** |
| `js/arcade/shared.js` | 4KB | ESM | 5종 카탈로그(`ARCADE_CATALOG`), 머티리얼·효과음·무기 파워 | **2단계 신설** |
| `js/arcade/{smash,parkour,slime,rain,maze}.js` | 각 5~8KB | ESM | 3D 미니게임 5종 개별 모듈 | **2단계 신설** |
| `js/arcade-ui.js` | 7.8KB | IIFE | 신전 게임장 로비 & 결과 모달 UI | 경량 (유지) |
| `js/shop-wardrobe.js` | 15KB | IIFE | 꾸미기 가게 모달 (3D 미리보기·구매·장착·벗기기) | **2단계 신설** |
| `js/shop-gacha.js` | 7KB | IIFE | 보상 상자(가챠) 모달 (A안 확률·천장·중복 환급) | **2단계 신설** |
| `js/parent-settings.js` | 31KB | IIFE | 부모 확인 게이트(곱셈) & 부모님 관리 설정 모달 | **2단계 신설** |
| `js/quiz.js` | 45KB | IIFE | 산 연산 키패드, 사막 상식, 단계 선택, 기록판/타임어택 모달 | 퀴즈 UI |
| `js/pokemon-dex.js` | 51KB | ESM | 보충 영단어, 전역 TTS 잠금, 3D 홀로그램 도감 모달 | 도감·TTS |
| `js/pokemon-battle.js` | 34KB | ESM | 풀스크린 3D 스타디움 배틀(4·6스텝·회심·포획) (구 60KB → 34KB) | **4단계 완료** |
| `js/pokemon/key-steps.js` | 20KB | ESM | 포켓몬 영단어 열쇠 모달 (1스텝 음파·5스텝 뜻·3스텝 따라쓰기) | **4단계 신설** |
| `js/pokemon/letter-paths.js` | 4KB | ESM | 알파벳 A-Z / a-z SVG 베지어 따라쓰기 경로 & 샘플링 유틸 | **4단계 신설** |
| `js/app.js` | 45KB | IIFE | 전체 HUD 동기화, 조이스틱/점프 바인딩, 각 모듈 이벤트 연결 | 진입 컨트롤러 |
| `myhome/myhomeUI.js` | 27KB | ESM | 마이홈 세로모드 오버레이 UI 로직 (구 41KB → 27KB) | **4단계 완료** |
| `myhome/myhome.css` | 12KB | CSS | 마이홈 오버레이 UI 전용 스타일시트 (`myhomeUI.js`에서 추출) | **4단계 신설** |
| `myhome/*` (기타 5파일) | 133KB | ESM | `myhomeMain`, `myhomeScene`, `myhomeMeshes`, `myhomeStore`, `myhomeCatalog` | 상세 `MYHOME_SPEC.md` |
| `css/*.css` (3파일) | 95KB | CSS | `world.css`, `arcade.css`, `pokemon.css` | 세로모드 전용 |
| `data/desert-questions.json` | 115KB | JSON | 초등 1~2학년 상식 문제 데이터 | **로직 작업 시 열기 금지** |

---

## 3. 스크립트 로드 순서 & `window.WorldApp` 공개 인터페이스

### 3.1 `index.html` 로드 순서 (외부 → 내부)
1. **외부 재활용 (수정 금지):**
   - `../math-bank-1/js/{korean,sound,prng,visuals,drill-bank}.js`
   - `../math-bank-2/js/speech.js`
   - `../math-myth-2/js/{myth-data,myth-audio,myth-art}.js` + `myth-3d.js` (`type="module"`)
2. **내부 모듈:**
   - CSS: `css/world.css`, `css/arcade.css`, `css/pokemon.css`, `myhome/myhome.css`
   - `js/isolate.js` (`<head>`)
   - `js/stages.js` → `js/desert-bank.js` → `js/state.js`
   - `type="module"`: `js/pokemon-dex.js`, `js/pokemon-battle.js` (내부에서 `pokemon/key-steps.js` → `pokemon/letter-paths.js` 로드), `js/world3d.js` (내부에서 `minigames.js` → `arcade/*.js` 및 `world/*.js` 로드), `myhome/myhomeMain.js`
   - `js/quiz.js` → `js/shop-wardrobe.js` → `js/shop-gacha.js` → `js/parent-settings.js` → `js/arcade-ui.js` → `js/app.js`

### 3.2 `window.WorldApp` 네임스페이스 요약
- **`WorldApp.state`**: 프로필(2명), 캐쉬, 산/사막/게임장/포켓몬 상태, 가챠, 스냅샷 백업
- **`WorldApp.stages`**: `getStages`, `getStage`, `generateDungeonQuestions`
- **`WorldApp.desertBank`**: `load`, `pickQuestions`, `getTotalCount`
- **`WorldApp.world3d`**: `create(container, callbacks)` (`js/world3d.js` + `js/world/*`)
- **`WorldApp.shop`**: `openShopModal`(`shop-wardrobe.js`), `openGachaModal`(`shop-gacha.js`), `openParentGateModal` & `openSettingsModal`(`parent-settings.js`)
- **`WorldApp.quiz`**: `openQuestionModal`, `openDesertQuestionModal`, `openClearSummaryModal`, `openDesertClearModal`, `openMountainStageSelectModal`, `openRecordBoardModal`, `openTimeAttackModal`
- **`WorldApp.arcadeCatalog` / `WorldApp.arcadeUI`**: 5종 카탈로그(`arcade/shared.js`), `openLobbyModal`, `openResultModal`
- **`WorldApp.pokemonDex` / `WorldApp.pokemonBattle`**: 단어/TTS/도감, 열쇠 스텝(`pokemon/key-steps.js`)·배틀(`pokemon-battle.js`)
- **`WorldApp.myhome`**: `mount`, `unmount`, `getRoomLevel`, `setRoomLevel`, `unlockAllFurniture`, `resetMyHome`

> **참고 (부모님 설정 진입 방식):** 상단 `⚙️` 또는 아이 이름 버튼을 **1초간 길게 누름(Long Press)** → 곱셈 확인 게이트 통과 후 열림 (`js/app.js`의 `bindLongPress`).

---

## 4. `localStorage` 키 규약

| 키 | 용도 | 분리 기준 |
| :--- | :--- | :--- |
| `mathworld_v2_profiles_list` | 아이 프로필 목록 (`p1`, `p2`) | 전역 |
| `mathworld_v2_active_profile` | 현재 활성 프로필 ID | 전역 |
| `mathworld_v2_profile_p_{pid}` | 아이별 전체 상태 (캐쉬·장비·산/사막/게임장/포켓몬) | 프로필별 |
| `mathworld_v2_saved_snapshot` | 부모 설정 백업 스냅샷 (v3) | 전역 |
| `mathworld_v2_unequip_runtime` | `isolate.js`가 리다이렉트하는 장비 벗기기 런타임 키 | 런타임 |
| `mathworld_v2_{myhome|arcade|pokemon}_unlocked` | 콘텐츠 잠금 해제 여부 (`'1'` / `'0'`) | 전역 |
| `math_world_myhome_v2_{pid}` | 마이홈 가구·인벤토리·방 크기 (구버전 `v1_g1/g2` 자동 이관) | 프로필별 |
| `mw2_arcade_store_p_{pid}` | 게임장 최고기록 폴백 저장소 | 프로필별 |

---

## 5. 단계별 토큰 최적화 리팩토링 로드맵 (완료)

- [x] **1단계 (기반 잡기):** `MATH_WORLD_MAP.md`, `.ai-rules.md`, 루트 `.antigravityignore` 구축
- [x] **2단계 (최고 가성비):**
  - `js/shop.js` (53KB) → `js/shop-wardrobe.js`, `js/shop-gacha.js`, `js/parent-settings.js` 3분할
  - `js/minigames.js` (45KB) → `js/minigames.js` (7KB 매니저) + `js/arcade/{shared,smash,parkour,slime,rain,maze}.js` 6파일 분리
- [x] **3단계 (최대 토큰 절감):**
  - `js/world3d.js` (135KB) → `js/world3d.js` (44KB 코어 엔진) + `js/world/{three-utils,map-hub,map-dungeon,map-stadium,pokemon-arena}.js` 5파일 분리
- [x] **4단계 (데이터·UI 경량화):**
  - `js/pokemon-battle.js` (60KB) → `js/pokemon-battle.js` (34KB) + `js/pokemon/key-steps.js` (20KB) + `js/pokemon/letter-paths.js` (4KB) 3분할
  - `myhome/myhomeUI.js` (41KB) → `myhome/myhomeUI.js` (27KB) + `myhome/myhome.css` (12KB) 분리
  - `index.html` (`?v=20261207f`), `sw.js` (`math-world-pwa-v13`) 갱신
