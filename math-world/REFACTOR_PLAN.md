# REFACTOR_PLAN.md — Math World 대형 파일 세분화 및 구조 리팩터링 설계서

> **작성 기준일:** 2026-12-30  
> **대상 범위:** `math-world/js/**`, `math-world/css/**`, `math-world/merge-rpg/**` (전수 99개 코드 파일)  
> **현행 PWA 캐시 버전 (`sw.js`):** `math-world-pwa-v128`  
> **현행 `index.html` 최대 `?v=`:** `20261228b` (`merge-launcher.js`) / `20261225o` (`quiz-unified.js`, `../math-bank/js/core/speech.js`)  
> **보호 범위 (무수정 원칙):** `../poket_eng/`, `../stickers/`, `../math-bank/` (공용 파일 수정 0건 설계), `vendor/**`, `data/**`

---

## 0. 리팩터링 불변 원칙 (Invariant Guardrails)

1. **얇은 퍼사드(Thin Facade) 보존:** 모든 분할 대상 원본 파일은 외부 호출부(`WorldApp.*`, `MythRPG.*`, `index.html`, `merge-rpg/` 연동부)가 1줄도 깨지지 않도록 진입점/위임 어댑터로 유지한다.
2. **표준 3대 분할 패턴 준수:**
   * **패턴 A — Classic Script IIFE 퍼사드** (표준 모델: `js/pet-care/` + `js/state.js`): 순수 설정/데이터 하위 모듈은 원본 직전 로드, 원본 API에 의존하는 하위 모듈은 원본 직후 로드하여 `WorldApp.*` 또는 `MythRPG.*` 하위 네임스페이스를 공유한다.
   * **패턴 B — ESM (`type="module"`) 퍼사드** (표준 모델: `js/world/pets/` + `js/world/hub-pets.js`): 원본 ESM 파일이 하위 디렉터리 모듈을 상대 `import`로 불러와 조합·재수출(`export`)한다. `index.html`에 `<script>` 태그를 추가할 필요가 없다.
   * **패턴 C — CSS 캐스케이드 분할:** 원본 CSS는 공통 토큰·기본 프레임만 남기고 도메인별 규칙을 `css/<도메인>/*.css`로 분리하여 `index.html` `<link rel="stylesheet">`에 원본 캐스케이드 순서대로 배치한다. (`@import` 금지 — 네트워크 직렬화 및 `?v=` 캐시 버스팅 누락 방지)
3. **ESM 싱글턴 `?v=` 일치 규칙 (핵심 리스크 방지):** 브라우저는 ESM 모듈을 쿼리 문자열 포함 전체 URL로 캐싱한다. 여러 파일이 공통으로 `import`하는 모듈(`myth-3d.js`, `playground-store.js`, `pokemon-3d-catalog.js`, `monster-catalog.js`, `three-utils.js`, `arena-config.js`)은 **`index.html`과 모든 내부 `import` 구문이 완전히 동일한 `?v=` 쿼리를 사용**해야 한다. (불일치 시 `CuteChibiHeroRig` 프로토타입 패치 누락 또는 스토어 이중 인스턴스 발생)
4. **`../math-bank/` 무수정 보장:** `MathBank.state`, `MathBank.cloud`, `MathBank.speech`, `MathBank.problemCard`, `MathBank.scratchpad`, `MathBank.visuals`, `MathBank.sound`, `MathBank.drillBank`, `MathBank.interop` 호출 인터페이스는 기존 브리지·퍼사드 내부에 그대로 보존하므로 `../math-bank/` 파일은 일절 수정하지 않는다.
5. **핵심 진입점·격리·터치 호환성 유지:**
   * 메인 HUD 진입점(`#btn-open-merge-rpg`, `#hud-merge-daily-row`, `#hud-play-timer`, `#btn-weapon-slot`, `#btn-jump` 등) 숨김/비활성화 금지.
   * 프로필별 `localStorage` 키(`{pid}` 분리: `mathworld_v2_profile_p_{pid}`, `math_world_playground_v1_{pid}`, `math_world_merge_v1_{pid}`, `mathworld_v2_play_used_p_{pid}`, `mw2_arcade_store_p_{pid}`, `mw_desert_daily_words_v1_{pid}`, `mathworld_v2_local_mtime_p_{pid}`)와 공용 런타임 키(`olympus_3d_unequip_v1`) 무변경 유지.
   * 모바일 세로모드 터치(Pointer Events: `pointerdown/move/up/cancel`, `setPointerCapture`) 이벤트 바인딩 및 정리(`removeEventListener`) 무결성 보존.

---

## 1. 전수 용량·줄 수 스캔 결과 및 문서 불일치 진단

### 1.1 전수 현황 요약 (총 99개 코드 파일)

| 영역 | 전체 파일 수 | 기준 초과 대상 수 | 비고 |
| :--- | :---: | :---: | :--- |
| `css/` | 7 | 4 | `pokemon.css`, `world.css`, `playground.css`, `quiz-unified.css` |
| `js/` (루트) | 29 | 16 | `myth-3d.js` ~ `marvel-art.js` (`shop.js` 8L 스텁 포함) |
| `js/world/` (하위 포함) | 25 | 12 | `world/pets/`(6개)는 분할 완료, `world/arena/`(5개) 중 3개 초과 |
| `js/pet-care/` | 6 | 0 | 표준 모델 (93L ~ 486L, 전수 통과) |
| `js/arcade/` | 6 | 0 | 119L ~ 218L (전수 통과) |
| `js/pokemon/` | 2 | 0 | `key-steps.js`(567L), `letter-paths.js`(157L) (전수 통과) |
| `merge-rpg/` (`css/`+`js/`) | 24 | 4 | `merge-main.js`, `merge-components.css`, `merge-3d-stage.js`, `merge-3d-env.js` |
| **합계** | **99** | **37** | **JS 32개 (≥700L 또는 ≥30KB) + CSS 5개 (≥800L 또는 ≥30KB)** |

> **참고:** 37개 분할 대상 외 나머지 62개 파일은 모두 기준선 미만이며(최대 `merge-store.js` 614L/19.0KB, `hub-partner-visual.js` 612L/22.9KB, `pet-care.css` 577L/21.6KB, `hub-pets.js` 556L/29.0KB) 이번 분할 대상에서 제외한다.

### 1.2 분할 대상 파일 우선순위 목록 (총 37개)

> **기준선:** JS 700줄 이상 또는 30KB(30,720B) 이상 / CSS 800줄 이상 또는 30KB(30,720B) 이상  
> **우선순위 기준:** P0(2,000L+ 또는 100KB+ 초대형), P1(1,200~1,999L 대형), P2(900~1,199L 중대형), P3(700~899L JS / 800~899L CSS / 30KB+ 바이트 초과)

| 우선순위 | 파일 경로 | 유형 | 현재 줄 수 | 현재 용량 | 분할 후 구성 (원본 포함) | 배정 배치 |
| :---: | :--- | :---: | :---: | :---: | :---: | :---: |
| **P0** | `js/myth-3d.js` | ESM | 4,686L | 194.0KB | 원본 퍼사드 + 하위 10모듈 (11개) | Batch 5 |
| **P0** | `js/world3d.js` | ESM | 3,041L | 114.5KB | 원본 퍼사드 + 하위 7모듈 (8개) | Batch 16 |
| **P0** | `js/app.js` | IIFE | 2,169L | 97.9KB | 원본 퍼사드 + 하위 6모듈 (7개) | Batch 17 |
| **P0** | `css/pokemon.css` | CSS | 2,073L | 50.1KB | 원본 베이스 + 하위 4파일 (5개) | Batch 2 |
| **P0** | `js/world/pokemon-3d-catalog.js` | ESM | 2,064L | 70.2KB | 원본 퍼사드 + 하위 5모듈 (6개) | Batch 4 |
| **P0** | `css/world.css` | CSS | 2,048L | 41.4KB | 원본 베이스 + 하위 4파일 (5개) | Batch 1 |
| **P0** | `js/myth-art.js` | IIFE | 1,158L | 105.3KB | 원본 퍼사드 + 하위 4모듈 (5개) | Batch 3 |
| **P1** | `js/quiz-unified.js` | IIFE | 1,893L | 78.2KB | 원본 퍼사드 + 하위 4모듈 (5개) | Batch 12 |
| **P1** | `js/state.js` | IIFE | 1,677L | 67.2KB | 원본 퍼사드 + 하위 5모듈 (6개) | Batch 15 |
| **P1** | `js/world/arena/arena-sled.js` | ESM | 1,567L | 58.9KB | 원본 퍼사드 + 하위 3모듈 (4개) | Batch 10 |
| **P1** | `js/world/map-hub.js` | ESM | 1,435L | 57.4KB | 원본 퍼사드 + 하위 3모듈 (4개) | Batch 6 |
| **P1** | `js/world/playground-catalog.js` | ESM | 1,346L | 44.7KB | 원본 퍼사드 + 하위 3모듈 (4개) | Batch 8 |
| **P1** | `js/world/pokemon-arena.js` | ESM | 1,323L | 43.5KB | 원본 퍼사드 + 하위 3모듈 (4개) | Batch 7 |
| **P1** | `js/world/arena/arena-race.js` | ESM | 1,308L | 48.3KB | 원본 퍼사드 + 하위 3모듈 (4개) | Batch 10 |
| **P1** | `js/quiz.js` | IIFE | 1,290L | 55.9KB | 원본 퍼사드 + 하위 3모듈 (4개) | Batch 12 |
| **P1** | `js/myth-data.js` | IIFE | 1,274L | 68.5KB | 원본 퍼사드 + 하위 3모듈 (4개) | Batch 3 |
| **P1** | `js/world/map-playground.js` | ESM | 1,239L | 39.1KB | 원본 퍼사드 + 하위 3모듈 (4개) | Batch 9 |
| **P1** | `js/marvel-3d.js` | ESM | 1,222L | 51.6KB | 원본 퍼사드 + 하위 3모듈 (4개) | Batch 6 |
| **P2** | `js/parent-settings.js` | IIFE | 1,139L | 58.7KB | 원본 퍼사드 + 하위 3모듈 (4개) | Batch 14 |
| **P2** | `css/playground.css` | CSS | 1,101L | 23.1KB | 원본 베이스 + 하위 2파일 (3개) | Batch 2 |
| **P2** | `js/world/playground-pets.js` | ESM | 1,072L | 36.6KB | 원본 퍼사드 + 하위 2모듈 (3개) | Batch 9 |
| **P2** | `merge-rpg/js/merge-main.js` | ESM | 1,064L | 37.0KB | 원본 퍼사드 + 하위 3모듈 (4개) | Batch 11 |
| **P2** | `js/shop-wardrobe.js` | IIFE | 1,039L | 43.4KB | 원본 퍼사드 + 하위 2모듈 (3개) | Batch 13 |
| **P2** | `js/playground-ui.js` | ESM | 1,030L | 36.3KB | 원본 퍼사드 + 하위 2모듈 (3개) | Batch 13 |
| **P2** | `js/world/arena/arena-shared.js` | ESM | 975L | 31.4KB | 원본 퍼사드 + 하위 2모듈 (3개) | Batch 10 |
| **P2** | `js/world/monster-catalog.js` | ESM | 913L | 49.8KB | 원본 퍼사드 + 하위 2모듈 (3개) | Batch 4 |
| **P3** | `merge-rpg/css/merge-components.css` | CSS | 875L | 20.0KB | 원본 베이스 + 하위 1파일 (2개) | Batch 2 |
| **P3** | `css/quiz-unified.css` | CSS | 856L | 15.5KB | 원본 베이스 + 하위 1파일 (2개) | Batch 1 |
| **P3** | `js/world/playground-store.js` | ESM | 838L | 26.6KB | 원본 퍼사드 + 하위 2모듈 (3개) | Batch 8 |
| **P3** | `js/pokemon-battle.js` | ESM | 836L | 33.9KB | 원본 퍼사드 + 하위 2모듈 (3개) | Batch 7 |
| **P3** | `js/pokemon-dex.js` | ESM | 835L | 36.2KB | 원본 퍼사드 + 하위 2모듈 (3개) | Batch 7 |
| **P3** | `merge-rpg/js/scene3d/merge-3d-stage.js` | ESM | 813L | 28.8KB | 원본 퍼사드 + 하위 2모듈 (3개) | Batch 11 |
| **P3** | `merge-rpg/js/scene3d/merge-3d-env.js` | ESM | 793L | 30.3KB | 원본 퍼사드 + 하위 2모듈 (3개) | Batch 11 |
| **P3** | `js/pet-care-ui.js` | IIFE | 789L | 38.5KB | 원본 퍼사드 + 하위 2모듈 (3개) | Batch 13 |
| **P3** | `js/bank-bridge.js` | IIFE | 751L | 31.4KB | 원본 퍼사드 + 하위 2모듈 (3개) | Batch 12 |
| **P3** | `js/parent-settings-quiz.js` | IIFE | 654L | 31.0KB | 원본 퍼사드 + 하위 1모듈 (2개) | Batch 14 |
| **P3** | `js/marvel-art.js` | IIFE | 517L | 35.6KB | 원본 퍼사드 + 하위 1모듈 (2개) | Batch 3 |

### 1.3 `MATH_WORLD_MAP.md` / `MERGE_RPG_MAP.md` / `.ai-rules.md` 불일치·누락 항목

Batch 18에서 일괄 현행화해야 할 실제 상태와의 불일치 목록:

1. **`sw.js` 캐시 버전 다중 불일치 (실제: `math-world-pwa-v128`)**
   * `MATH_WORLD_MAP.md`: 상단 `v123`, §3.1 표 `v120`, §4 체크리스트 `v79` (3곳 모두 불일치)
   * `.ai-rules.md`: 24행 `v90`
   * `MERGE_RPG_MAP.md`: 상단은 `v128` 일치, §3 체크리스트 64행은 `v114`
2. **`index.html` `?v=` 최대 버전 표기 누락**
   * `MATH_WORLD_MAP.md` 상단: 최대 `?v=20261225l`로 기재 → 실제는 `merge-launcher.js?v=20261228b`, `merge-components.css?v=20261228a`, `quiz-unified.js?v=20261225o`, `speech.js?v=20261225o`, `world.css?v=20261225n`, `parent-settings-quiz.js?v=20261225n`.
3. **`../math-bank/` 공용 리소스 누락 (`MATH_WORLD_MAP.md` §2.1)**
   * 누락 CSS 1종: `../math-bank/css/scratchpad.css` (공용 CSS 실제 5종)
   * 누락 JS 2종: `../math-bank/vendor/perfect-freehand.js`, `../math-bank/js/core/scratchpad.js` (공용 코어+벤더 JS 실제 23종)
4. **`js/world/arena/` 폴더 전체 누락 (`MATH_WORLD_MAP.md` §3.4)**
   * 실제 존재 5개 파일: `arena-config.js`(118L), `arena-manager.js`(187L), `arena-shared.js`(975L), `arena-race.js`(1,308L), `arena-sled.js`(1,567L) — 포켓몬 챌린지 경기장(눈썰매·레이싱) 모듈 일체가 지도에 미기재.
5. **파일 개수 및 줄 수 불일치**
   * `MATH_WORLD_MAP.md` §3.3 `js/` 루트 파일 수 표기 "31개" → 실제 루트 JS는 29개(`shop.js` 포함).
   * `MATH_WORLD_MAP.md` 내 주요 줄 수 오차: `quiz-unified.js`(미기재→1,893L), `pet-care-ui.js`(499L→789L), `pet-care.css`(459L→577L), `hub-pets.js`(481L→556L), `hub-partner-visual.js`(461L→612L), `map-playground.js`(1,114L→1,239L), `pokemon-3d-catalog.js`(1,993L→2,064L), `world3d.js`(3,022L→3,041L), `app.js`(2,155L→2,169L), `world.css`(2,037L→2,048L), `shop-wardrobe.js`(미기재→1,039L), `playground-ui.js`(미기재→1,030L), `playground.css`(미기재→1,101L), `playground-store.js`(미기재→838L).
   * `MERGE_RPG_MAP.md` 내 파일 수("23개"→실제 24개) 및 줄 수 오차: `merge-main.js`(868L→1,064L), `merge-components.css`(562L→875L), `merge-3d-env.js`(496L→793L), `merge-3d-stage.js`(774L→813L), `merge-ui-battle.js`(137L→279L), `merge-roster.js`(277L→407L), `merge-config.js`(148L→190L), `merge-store.js`(604L→614L).
6. **`.ai-rules.md` 16행 1,000줄 이상 대형 파일 목록 노후화**
   * 이미 분할 완료된 `js/world/hub-pets.js`(556L)가 남아 있고, 1,000줄 초과 7개(`js/quiz-unified.js`, `js/world/arena/arena-sled.js`, `js/world/arena/arena-race.js`, `css/playground.css`, `merge-rpg/js/merge-main.js`, `js/shop-wardrobe.js`, `js/playground-ui.js`)가 누락됨. 리팩터링 완료 후 1,000줄 초과 파일이 0개가 되도록 갱신 예정.

---

## 2. 파일별 의존성 및 분할 경계 상세 설계

모든 하위 모듈은 **단일 책임 · 모듈당 250~500줄 목표**로 설계한다.

### 2.1 스타일시트 분할 설계 (패턴 C · CSS 5개)

#### ① `css/world.css` (2,048L → 5파일)
* **원본 파일 역할 (`css/world.css`, ~350L):** CSS 변수(`:root`), 리셋, `#game-shell`, 3D 캔버스 래퍼, 공통 애니메이션·유틸리티(`.is-hidden`).
* **하위 모듈 분리안 (`css/world/`):**
  1. `css/world/hud.css` (~450L): 상단 2단 HUD(`#hud-top`), 토스트/캐쉬 플로우, 플레이 제한시간 게이지(L1970~2048), 하단 가이드 배너·조이스틱·무기 슬롯/드로어·점프 버튼.
  2. `css/world/modals-quiz.css` (~480L): 공통 모달 프레임, 연산 퀴즈 모달(키패드), 사막 던전 상식 퀴즈 모달.
  3. `css/world/modals-shop.css` (~420L): 꾸미기 가게 모달, 결과/가챠 모달, 부모 확인 게이트 & 부모 설정 모달, 콘페티.
  4. `css/world/responsive.css` (~380L): 태블릿(500px+) 보정(L1559~) 및 후반부 세로/단축 화면 반응형 오버라이드(L1627~1969).
* **로드 순서 (`index.html`):** `world.css` → `world/hud.css` → `world/modals-quiz.css` → `world/modals-shop.css` → `world/responsive.css` (반드시 `responsive.css`를 최하단 배치).
* **리스크 포인트:** `shop-wardrobe.js`와 `parent-settings.js`가 런타임에 `<style>`을 주입하므로 기존 클래스명(`.world-modal`, `.hud-pill` 등) 변경 금지. `@media` 쿼리 순서를 유지해야 태블릿·갤럭시 S25(360×780) 레이아웃이 유지됨.

#### ② `css/quiz-unified.css` (856L → 2파일)
* **원본 파일 역할 (`css/quiz-unified.css`, ~470L):** 통합 반응형 문제 모달 기본 레이아웃, 상단 툴바/`🔊`, 객관식 2×2 격자, 크기 비교, 숫자 입력창/키패드.
* **하위 모듈 분리안 (`css/quiz/`):**
  1. `css/quiz/quiz-unified-ext.css` (~390L): 가로/단축 스마트폰 압축 보정(L472~594) + 신규 공용 입력 5종(`decimal`, `multi-slot`, `fraction`, `chip-pad`, `equation`, L595~856).
* **로드 순서 (`index.html`):** `../math-bank/css/scratchpad.css` 직후 `quiz-unified.css` → `quiz/quiz-unified-ext.css`.
* **리스크 포인트:** `../math-bank/css/problem-card.css`와 `scratchpad.css`의 선택자 우선순위를 덮어쓰는 규칙이 있으므로 반드시 `math-bank` CSS 링크 뒤에 유지.

#### ③ `css/pokemon.css` (2,073L → 5파일)
* **원본 파일 역할 (`css/pokemon.css`, ~405L):** 포켓몬 상단 HUD 필·버튼, 공통 모달 컨테이너, 열쇠 1/3/5스텝(음파 듣기·알파벳 따라쓰기·4지선다), 전역 TTS 잠금 스타일.
* **하위 모듈 분리안 (`css/pokemon/`):**
  1. `css/pokemon/battle-stage.css` (~320L): 풀스크린 3D 스타디움 배틀 진입 숨김 규칙, 상단 62% 3D 무대 HUD, 메탈릭 배틀 플레이트, 이중 HP 게이지, 플로팅 데미지(L403~703).
  2. `css/pokemon/battle-panel.css` (~430L): 하단 38% 글래스 퀴즈 패널, 4스텝 파닉스 빈칸, 6스텝 문장 카드, 회심의 일격 마이크 버튼, 포획 하단 독, 진행 단계 아이콘 바(L704~1163, L1809~1983).
  3. `css/pokemon/holo-card.css` (~490L): 실물 TCG 3D 틸트 홀로그램 카드(C/R/SR/EX 프레임, `mix-blend-mode: color-dodge` 4개 포일 레이어, 카드 내부 레이아웃, L1164~1647).
  4. `css/pokemon/dex-responsive.css` (~430L): 포켓몬 카드 도감 모달(L1648~1790) + 세로모드 무스크롤 `100dvh` 최적화 `@media`(L1984~2073).
* **로드 순서 (`index.html`):** `pokemon.css` → `pokemon/battle-stage.css` → `pokemon/battle-panel.css` → `pokemon/holo-card.css` → `pokemon/dex-responsive.css`.
* **리스크 포인트:** `pokemon-dex.js`의 포인터 틸트 CSS 변수(`--mx`, `--my`, `--rx`, `--ry`, `--hyp`)와 `mix-blend-mode: color-dodge` 레이어 z-index 순서 보존 필수.

#### ④ `css/playground.css` (1,101L → 3파일)
* **원본 파일 역할 (`css/playground.css`, ~210L):** 놀이/편집 모드 셸 클래스 토글, 오버레이 루트, 상단 놀이터 액션 바, 하단 임시 배치/회전 플로팅 바(L1~206).
* **하위 모듈 분리안 (`css/playground/`):**
  1. `css/playground/drawers.css` (~340L): 하단 기구 9종 꾸미기 서랍, 보유 포켓몬 3마리 선택 시트, 태블릿 5열 보정(L207~543).
  2. `css/playground/arena-hud.css` (~560L): 챌린지 경기장(눈썰매·레이싱) 주행 숨김 규칙, 상단 컴팩트 HUD, Canvas 2D 미니맵, 아이템 배너, AI 경고, 카운트다운, 모드 선택 시트, 완주 결과 모달(L544~1101).
* **로드 순서 (`index.html`):** `playground.css` → `playground/drawers.css` → `playground/arena-hud.css`.
* **리스크 포인트:** `.is-playground-arena` / `.is-playground-build` 바디/셸 상태 클래스가 `world.css` HUD를 숨기므로 반드시 `world.css` 계열보다 뒤에 로드.

#### ⑤ `merge-rpg/css/merge-components.css` (875L → 2파일)
* **원본 파일 역할 (`merge-rpg/css/merge-components.css`, ~405L):** 스테이지 바, 전장 플로팅 버튼, 임시 대기석 바, 하단 소환·출격 독, 데미지 플로팅, 공용 버튼, 상점 & 도감(L1~402).
* **하위 모듈 분리안 (`merge-rpg/css/`):**
  1. `merge-rpg/css/merge-modals.css` (~475L): 모달 내부 레이아웃, 휴지통 드롭 존, 유닛 상단 플로팅 성장/정리 팝오버, 2차 확인 모달(L403~875).
* **로드 순서 (`index.html`):** `merge-themes.css` → `merge-layout.css` → `merge-components.css` → `merge-modals.css`.
* **리스크 포인트:** `merge-rpg` 전용 CSS 변수(`--mr-*`)는 `merge-themes.css`에 정의되므로 로드 순서 고정.

---

### 2.2 영웅·장비 데이터 & 2D SVG 분할 설계 (패턴 A · Classic IIFE 3개)

#### ⑥ `js/myth-data.js` (1,274L → 4파일)
* **원본 파일 역할 (`js/myth-data.js`, ~180L):** `ITEMS`/`ITEM_MAP`/`SET_MAP`/`HERO_MAP` 조립, `HERO_RARITY_UPGRADE` 적용, 조회 헬퍼(`getHero`, `getItem`, `getSet`, `getRegion`, `getItemsByRarity`, `getHeroesByRarity`, `getCollectibleHeroes`, `getEquippedSetMatch`) 및 `MythRPG.data` 공개.
* **하위 모듈 분리안 (`js/myth/`):**
  1. `js/myth/data-config.js` (~260L): `RARITIES`, `BOX_TYPES`, `REGIONS`, `UNIT_ORDER`, `HERO_RARITY_UPGRADE` (`MythRPG._dataParts.config`).
  2. `js/myth/data-heroes.js` (~520L): 신화 영웅 19종(`HEROES`) 정적 정의 (`MythRPG._dataParts.heroes`).
  3. `js/myth/data-sets.js` (~350L): 영웅 세트(`SETS`) + 단독 무기(`STANDALONE_WEAPONS`) + 단독 투구(`STANDALONE_HELMETS`) (`MythRPG._dataParts.sets`).
* **로드 순서 (`index.html`):** `myth/data-config.js` → `myth/data-heroes.js` → `myth/data-sets.js` → `myth-data.js` → `marvel-data.js`.
* **리스크 포인트:** `marvel-data.js`가 로드 시 `MythRPG.data.HEROES`/`SETS`/`ITEMS`에 직접 push/등록하므로 `myth-data.js`가 기존 참조 객체(`HEROES`, `SETS`, `ITEMS`, `HERO_MAP`, `SET_MAP`, `ITEM_MAP`)를 그대로 노출해야 함.

#### ⑦ `js/myth-art.js` (1,158L / 105.3KB → 5파일)
* **원본 파일 역할 (`js/myth-art.js`, ~260L):** 4층 Paper-Doll 조립(`renderPaperDoll`, `renderItemThumb`, `renderHeroPortrait`), 몬스터/보물상자/공격 FX 진입점 및 `MythRPG.art` 공개.
* **하위 모듈 분리안 (`js/myth/`):**
  1. `js/myth/art-heroes.js` (~310L): 영웅 19종 앞/뒷머리 및 기본 몸체 SVG (`heroBackHair`, `heroFrontHair`, `renderHeroLayer`).
  2. `js/myth/art-outfits.js` (~190L): 의상 15종 SVG (`outfitBodySVG`, `renderOutfitLayer`).
  3. `js/myth/art-helmets.js` (~195L): 투구 15종 SVG (`helmetBodySVG`, `renderHelmetLayer`).
  4. `js/myth/art-weapons-fx.js` (~320L): 무기 15종 SVG(`weaponBodySVG`, `renderWeaponLayer`) + 몬스터 12종·보물상자·공격 FX SVG.
* **로드 순서 (`index.html`):** `myth/art-*.js` 4종 → `myth-art.js` → `marvel-art.js`.
* **리스크 포인트:** `marvel-art.js`가 `MythRPG.art` 메서드를 안전 래핑(monkey-patch)하므로 `MythRPG.art` 메서드 시그니처와 로드 순서(`myth-art.js` 직후 `marvel-art.js`) 엄수.

#### ⑧ `js/marvel-art.js` (517L / 35.6KB → 2파일)
* **원본 파일 역할 (`js/marvel-art.js`, ~220L): `isMarvelId`, 영웅 포트레이트(`mvBackHair`, `mvFrontHairAndFace`, `renderMarvelHeroPortrait`), 공격 FX 및 `MythRPG.art` 안전 래핑.
* **하위 모듈 분리안 (`js/myth/`):**
  1. `js/myth/marvel-art-gear.js` (~310L): 마블 12종 투구(`mvHelmetSVG`), 의상(`mvOutfitSVG`), 무기(`mvWeaponSVG`) SVG 템플릿 (`MythRPG._marvelArtGear`).
* **로드 순서 (`index.html`):** `myth-art.js` → `myth/marvel-art-gear.js` → `marvel-art.js`.
* **리스크 포인트:** SVG 문자열 용량이 크므로 템플릿 공백/속성 훼손 없이 그대로 이관.

---

### 2.3 3D 영웅·포켓몬·몬스터 카탈로그 분할 설계 (패턴 B · ESM 4개)

#### ⑨ `js/world/pokemon-3d-catalog.js` (2,064L → 6파일)
* **원본 파일 역할 (`js/world/pokemon-3d-catalog.js`, ~240L):** `CURATED_EGG_POOL`, `POKEMON_3D_IDS`, 빌더 레지스트리, 공개 API(`hasPokemon3D`, `buildPokemon3D`, `disposePokemon3D`), `ext-a/b` 및 신규 코어 빌더 통합.
* **하위 모듈 분리안 (`js/world/pets/`):**
  1. `js/world/pets/pokemon-3d-core.js` (~320L): 공용 셀 셰이딩 그라디언트(`dispose` 보호 마킹 포함), 외곽선 재질, 정교 파츠 조립 헬퍼 (`toonMat`, 귀·눈·팔다리 빌더).
  2. `js/world/pets/pokemon-3d-gen-electric-water.js` (~460L): 피카츄(25)·라이츄(26)·개구마르(656)·개굴반장(657)·개굴닌자(658).
  3. `js/world/pets/pokemon-3d-gen-fire.js` (~380L): 파이리(4)·리자드(5)·리자몽(6) + 공용 불꽃(`buildFlameTip`)·날개(`buildWing`).
  4. `js/world/pets/pokemon-3d-gen-fight-etc.js` (~480L): 리오르(447)·루카리오(448)·염버니(813)·래비풋(814)·에이스번(815)·메타몽(132).
  5. `js/world/pets/pokemon-3d-animate.js` (~260L): `animatePokemon3D(entry, dt, t, isMoving, careMood)` 전용 모션 엔진 (이동·돌봄 목욕/거품/헹구기·행복·졸림).
* **로드 순서 및 의존성:** `hub-partner-visual.js`, `playground-pets.js`, `playground-ui.js`, `arena-shared.js`는 모두 `pokemon-3d-catalog.js`만 import (단, 4곳 `?v=` 쿼리 통일). 기존 `pokemon-3d-ext-a.js`/`ext-b.js`가 받는 `helpers` 객체 계약을 `pokemon-3d-core.js`에서 100% 동일하게 제공.
* **리스크 포인트:** 공용 `gradientMap`/외곽선 `MeshBasicMaterial`에 `userData.shared = true` 보호 플래그가 누락되면 `disposePokemon3D` 호출 시 모든 포켓몬이 검게 깨짐.

#### ⑩ `js/world/monster-catalog.js` (913L → 3파일)
* **원본 파일 역할 (`js/world/monster-catalog.js`, ~250L):** `MONSTER_MAT_OPTS_STANDARD`, `MONSTER_MAT_OPTS_TOON`, `getMonsterMatOpts`, `MONSTER_CATALOG` (54종 메타), `MONSTER_CATALOG_MAP`, `DUNGEON_MONSTER_WAVES`, `WAVE_BANNER_LABELS`, `MERGE_CHAPTER_POOLS`, `MONSTER_PARTS` 통합 병합.
* **하위 모듈 분리안 (`js/world/monsters/`):**
  1. `js/world/monsters/parts-classic-myth.js` (~340L): 기존 12종 + 그리스·로마 신화 12종 + 아이큐 몬스터 3종 복셀 조형 파츠.
  2. `js/world/monsters/parts-villains.js` (~350L): 삼국지 악당 9종 + 마블 악당 9종 + 그리스·로마 악당 9종 복셀 조형 파츠.
* **로드 순서 및 의존성:** `dungeon-monsters.js`, `merge-config.js`, `merge-battle-sim.js`, `merge-3d-actors.js`는 `monster-catalog.js`만 import (4곳 `?v=` 일치 필수).
* **리스크 포인트:** `merge-rpg`는 54종 전체 파츠 키를 참조하므로 병합 시 키 누락 검증(`Object.keys(MONSTER_PARTS).length`) 필수.

#### ⑪ `js/myth-3d.js` (4,686L / 194.0KB → 11파일) — **최대 파일**
* **원본 파일 역할 (`js/myth-3d.js`, ~420L):** `export class CuteChibiHeroRig` 코어 골격 조립·애니메이션(`update`, `playAttack`, `setEquipment`, `dispose`) + `MythRPG._nativeCel3D = true` + `MythRPG.viewer3d` 공개 퍼사드.
* **하위 모듈 분리안 (`js/myth3d/`):**
  1. `js/myth3d/unequip-state.js` (~80L): 벗기기 상태 관리(`olympus_3d_unequip_v1` `localStorage` 동기화, 리스너 구독).
  2. `js/myth3d/cel-materials.js` (~160L): 3단계 셀 셰이딩 `gradientMap` 캐시, `mat`, 외곽선(`addOutline`, `applyOutlines`), `disposeSubtree` 공유 리소스 보호, 축구 유니폼 번호 텍스처 캐시.
  3. `js/myth3d/hero-palettes.js` (~160L): 27종 의상 팔레트 + 영웅별 20종 헤어/6종 앞머리/5종 눈매 매칭 테이블.
  4. `js/myth3d/builder-face-hair.js` (~480L): 눈 모양 5종 빌더, 20종 개성 헤어 + 6종 앞머리, 얼굴 개성(눈썹·수염·포인트 마크).
  5. `js/myth3d/builder-auras.js` (~500L): 영웅 고유 신화 상징 3D 소품·오라 (L805~1426, 필요 시 `builder-auras-a/b.js` 2분할).
  6. `js/myth3d/builder-grade-fx.js` (~260L): 부위별 × 등급별 독립 3D 이펙트 (L1427~1677).
  7. `js/myth3d/builder-outfits.js` (~520L): 27종 의상 3D 실루엣 빌더 + 벗기기 기본 튜닉 (L1708~2297).
  8. `js/myth3d/builder-helmets.js` (~520L): 47종 3D 투구 빌더(세트 27 + 공룡 8 + 동물 12, L2298~2961, 필요 시 `helmets-set.js` + `helmets-extra.js` 2분할).
  9. `js/myth3d/builder-weapons.js` (~520L): 47종 3D 무기 빌더(세트 27 + 푸드 20, L2962~3620, 필요 시 `weapons-set.js` + `weapons-food.js` 2분할).
  10. `js/myth3d/hero-viewer.js` (~480L): 대리석 받침대·구름·신전 기둥 무대 빌더 + 벗기기 버튼 UI + `Hero3DViewer` 클래스(Pointer Events 드래그 회전 포함, L4083~4674).
* **로드 순서 및 의존성:** `index.html`, `marvel-3d.js`, `world3d.js`, `merge-3d-stage.js` 4곳의 `myth-3d.js?v=` 쿼리를 반드시 동일 값으로 동기화!
* **리스크 포인트:**
  * `marvel-3d.js`가 `CuteChibiHeroRig.prototype`의 메서드(`buildOutfit`, `buildHelmet`, `buildWeapon`, `buildHeroBase` 등)를 직접 패치한다. 분할 시 `CuteChibiHeroRig.prototype` 메서드명과 내부 프로퍼티(`this.leftArm`, `this.rightArm`, `this.headGroup`, `this.weaponPivot` 등)를 100% 그대로 유지해야 한다!
  * 공용 `gradientMap`/outline 재질은 `cel-materials.js` 싱글턴으로 보관하고 `disposeSubtree`에서 제외해야 한다.

#### ⑫ `js/marvel-3d.js` (1,222L → 4파일)
* **원본 파일 역할 (`js/marvel-3d.js`, ~220L):** `CuteChibiHeroRig.prototype` 패치(양팔 버그 수정 + 마블 12인 위임 연결) 및 공용 마블 재질/분류 상수.
* **하위 모듈 분리안 (`js/myth3d/`):**
  1. `js/myth3d/marvel-face-aura.js` (~340L): 마블 12인 언마스크 3D 헤어, 얼굴 개성(수염·구레나룻·눈썹), 고유 3D 상징 오라(L158~487).
  2. `js/myth3d/marvel-outfit-helmet.js` (~430L): 마블 12종 3D 의상 + 12종 투구/마스크 빌더(L488~913).
  3. `js/myth3d/marvel-weapons.js` (~210L): 마블 12종 3D 무기 빌더(L914~1096).
* **로드 순서 및 의존성:** `index.html`에서 `myth-3d.js` 직후 `marvel-3d.js` 로드(변동 없음). `marvel-3d.js`는 `myth-3d.js`의 `cel-materials.js`를 재사용하거나 기존 `disposeSubtree` 가드를 유지.
* **리스크 포인트:** `myth-3d.js`와 동일한 `?v=`로 `CuteChibiHeroRig`를 import해야 프로토타입 패치가 `world3d.js` 및 `merge-rpg`에 반영됨.

---

### 2.4 3D 월드 맵 · 아레나 · 놀이터 · 챌린지 경기장 분할 설계 (패턴 B · ESM 10개)

#### ⑬ `js/world/map-hub.js` (1,435L → 4파일)
* **원본 파일 역할 (`js/world/map-hub.js`, ~300L):** `buildHubGroup(opts)` 조립 퍼사드, 섬 지형(바다·모래·잔디)·포털 5종·잠금 해제 토글(`setPlaygroundUnlocked`, `setArcadeUnlocked`, `setPokemonUnlocked`), `update(dt, elapsed)` 및 `dispose()` 위임.
* **하위 모듈 분리안 (`js/world/hub/`):**
  1. `js/world/hub/hub-landmarks.js` (~350L): 올림포스 신전, 산/사막/축구장/놀이터/아케이드 포털 랜드마크, 외곽 소품·나무·등불·표지판(L10~565).
  2. `js/world/hub/hub-christmas-scene.js` (~420L): 크리스마스 대형 트리(`buildChristmasTree`), 미니 선물, 산타 캐릭터 3D 빌더, 눈송이 파티클, 산타 구역 데코(L566~962).
  3. `js/world/hub/hub-christmas-gift.js` (~360L): 소환된 3D 선물상자(`createSummonedGiftBox`), 산타 상호작용 상태(`setChristmasActive`, `syncChristmasState`, `summonSantaGiftBox`, `bounceSummonedGiftBox`, `playSantaGreetReaction`, `dismissSantaGiftBox`, `getChristmasRaycastTargets`) 및 크리스마스 프레임 애니메이션(L963~1435).
* **로드 순서 및 의존성:** `world3d.js`만 import.
* **리스크 포인트:** `colliders`, `interactables`, `portals` 배열을 허브 코어와 크리스마스 모듈이 공유하므로 `ensureInList`로 중복/잔류 콜라이더 없이 토글되도록 참조 공유 유지 + `destroyGiftBoxNow` 시 `disposeObject3D` 누수 방지.

#### ⑭ `js/world/pokemon-arena.js` (1,323L → 4파일)
* **원본 파일 역할 (`js/world/pokemon-arena.js`, ~320L):** `export class PokemonBattleArenaStage` 퍼사드(생성자, 뷰포트·화면 좌표 투영 `getProjectedScreenPos`, `update`, `dispose`, GSAP 트윈 추적 `_trackTween`).
* **하위 모듈 분리안 (`js/world/pokemon-arena/`):**
  1. `js/world/pokemon-arena/arena-textures.js` (~340L): Canvas 2D 프로시저럴 텍스처 7종(`pkMakeTurfTexture`, `pkMakeCrowdTexture`, `pkMakeScoreboardTexture`, `pkMakeMagicCircleTexture`, `pkMakeBokehTexture`, `pkMakeSoftShadowTexture`, `pkMakeFallbackSpriteTexture`, `pkBuildLightningGeo`, L1~345).
  2. `js/world/pokemon-arena/arena-stadium.js` (~420L): 하늘·조명, 잔디·관중석·전광판, 서치라이트, 보케 파티클, 아군/적 포켓몬 스탠드 생성(L396~764).
  3. `js/world/pokemon-arena/arena-cinematics.js` (~360L): 버스트 파티클, 충격파, 번개 FX, `playIntro`, `playAttack`, `playCapture` 시퀀스(L806~1207).
* **로드 순서 및 의존성:** `world3d.js`만 import.
* **리스크 포인트:** `dispose()` 시 등록된 모든 GSAP tween kill + 생성된 `CanvasTexture` 및 Three.js geometry/material 완전 해제 필수.

#### ⑮ `js/world/playground-catalog.js` (1,346L → 4파일)
* **원본 파일 역할 (`js/world/playground-catalog.js`, ~380L):** `PLAYGROUND_GRID_SIZE/HALF`, `PLAYGROUND_CATALOG` 9종 메타, 격자·회전·월드 좌표/슬롯 계산 유틸, `buildPlaygroundItemMesh`, `setPreviewMode`, `WorldApp.playgroundCatalog` 공개.
* **하위 모듈 분리안 (`js/world/playground/`):**
  1. `js/world/playground/items-active.js` (~330L): 트램펄린(`buildTrampolineMesh`), 미끄럼틀(`buildSlideMesh`), 그네(`buildSwingMesh`), 볼풀(`buildBallpitMesh`).
  2. `js/world/playground/items-play.js` (~360L): 벤치(`buildBenchMesh`), 시소(`buildSeesawMesh`), 회전무대(`buildSpinnerMesh`), 스프링목마(`buildSpringHorseMesh`).
  3. `js/world/playground/items-carousel.js` (~260L): 회전목마(`buildCarouselMesh` — 가장 복잡한 다층 구조체).
* **로드 순서 및 의존성:** `playground-store.js`, `map-playground.js`, `playground-ui.js` 3곳의 `?v=` 일치 유지.
* **리스크 포인트:** `setPreviewMode`가 기구 내부 `mesh.material`을 반투명 고스트로 전환하므로 하위 빌더의 `userData` 애니메이션 핸들(`pivot`, `seats`, `balls` 등) 구조를 그대로 보존.

#### ⑯ `js/world/playground-store.js` (838L → 3파일)
* **원본 파일 역할 (`js/world/playground-store.js`, ~300L):** 프로필별 저장소(`math_world_playground_v1_{pid}`) 로드/세이브, 구독(`subscribePlaygroundStore`), `WorldApp.playgroundStore` 통합 API 공개.
* **하위 모듈 분리안 (`js/world/playground/`):**
  1. `js/world/playground/store-schema.js` (~270L): Keepout 영역 상수(`PORTAL_KEEPOUT_RECT`, `HOUSE_KEEPOUT_RECT`), 기본 스키마·정규화(`makeDefaultArenaData`, `sanitizeArenaData`, `makeDefaultPlaygroundData`, `sanitizePlaygroundData`), 격자 충돌 판정(`canPlaceAt`, `findNearestValidGrid`, `snapWorldToGrid`).
  2. `js/world/playground/store-actions.js` (~290L): 구매·배치·이동·회수(`buyPlaygroundItem` 등), 보유 포켓몬 3마리 배치 관리, 부모 관리 API, 챌린지 경기장 기록/티켓/보상 API.
* **로드 순서 및 의존성:** `playground-ui.js`, `map-playground.js`, `playground-pets.js` 3곳에서 싱글턴으로 import — **3곳 `?v=` 쿼리 완전 일치 필수**.
* **리스크 포인트:** 클로저 `_cache` / `_listeners`는 원본 `playground-store.js`가 단일 소유하고, 하위 액션 함수에는 `{ getState, save, emitChange }` 컨텍스트를 주입하여 상태 이원화 차단.

#### ⑰ `js/world/map-playground.js` (1,239L → 4파일)
* **원본 파일 역할 (`js/world/map-playground.js`, ~340L):** `export function buildPlaygroundGroup()` 퍼사드(쌍둥이 섬 지형, 설치 기구 동기화 `syncFromStore`, `rebuildDerivedPhysics`, `update`, `dispose`).
* **하위 모듈 분리안 (`js/world/playground/`):**
  1. `js/world/playground/map-structures.js` (~440L): 격자 오버레이(`buildGridOverlay`), 귀환 포털(`buildExitPortal`), 개방형 포켓몬 집(`buildPokemonHouse` + 침대 3개), 외곽 공원 소품(`buildPerimeterDecor`), 북쪽 챌린지 경기장 아치(`buildArenaEntrance`, L37~514).
  2. `js/world/playground/map-slots.js` (~200L): 영웅 & 포켓몬 공용 슬롯 예약·해제 관리자(`claimItemSlot`, `releaseItemSlot`, `claimHouseRestSlot`, `releaseHouseRestSlot`, `releaseActorFromAll`, `getAvailablePlayTargets`, L793~904).
  3. `js/world/playground/map-draft.js` (~310L): 바닥 레이캐스트, 임시 배치/이동 고스트 프리뷰, 회전·확정·가방 회수(`beginPlaceDraft`, `beginMoveDraft`, `updateDraftFromWorldPoint/ScreenPoint`, `rotateDraft`, `confirmDraft`, `storeDraftToBag`, `disposeDraftVisuals`, L905~1239).
* **로드 순서 및 의존성:** `world3d.js`만 import.
* **리스크 포인트:** `confirmDraft`/`cancelDraft`/`dispose` 시 고스트 메시 `disposeObject3D` 누수 및 기구 재배치 시 기존 슬롯 점유 펫 해제(`onLayoutChanged`) 연동 유지.

#### ⑱ `js/world/playground-pets.js` (1,072L → 3파일)
* **원본 파일 역할 (`js/world/playground-pets.js`, ~380L):** `export class PlaygroundPetsController` 퍼사드(엔트리 생성/해제, 말풍선 텍스처 캐시, `refreshFromState`, `onLayoutChanged`, `onPetTap`, `update`, `dispose`) + `WorldApp.PlaygroundPetsController`.
* **하위 모듈 분리안 (`js/world/playground/`):**
  1. `js/world/playground/pets-nav.js` (~340L): 장애물 회피(`_isPointBlocked`, `_resolveWalkCollisions`), 배회 지점 선택, 귀가/기상(`_sendEntryHome`, `_wakeUpAndExitHome`), 다음 활동 결정(`_chooseNextActivity`).
  2. `js/world/playground/pets-motions.js` (~380L): 기구 9종별 놀이 모션(`_updatePlayingMotion`), 침대 휴식 모션(`_updateRestingMotion`), 3D/2.5D 비주얼 포즈(`_applyVisualPose`).
* **로드 순서 및 의존성:** `world3d.js`가 동적 `import('./world/playground-pets.js?v=...')`로 로드 — 동적 import 경로 불변.
* **리스크 포인트:** `dispose()` 시 말풍선/스프라이트 캐시 텍스처 및 모든 엔트리 슬롯 예약 완전 해제 필수.

#### ⑲ `js/world/arena/arena-shared.js` (975L → 3파일)
* **원본 파일 역할 (`js/world/arena/arena-shared.js`, ~310L):** 포켓몬 ID 해석·표시명, 말풍선 스프라이트, `createArenaPokemonActor`, `CountdownController`, `computePodiumCamera`, `rollAutoArenaItem` + 하위 빌더 재수출(`export *`).
* **하위 모듈 분리안 (`js/world/arena/`):**
  1. `js/world/arena/arena-vehicles.js` (~350L): 썰매 튜브(`buildSledTubeMesh`), 미니 카트(`buildMiniKartMesh`), 아치(`buildStartFinishArch`), 깃발(`buildCheerFlag`), 관중석(`buildSpectatorStand`), 시상대(`buildPodiumStage`, L265~652).
  2. `js/world/arena/arena-items-3d.js` (~300L): 바나나 껍질, 기름 웅덩이, `?` 아이템 박스, 몬스터볼 투사체, 무적 스타 쉴드, 커브 방향 표지판 빌더(L722~945).
* **로드 순서 및 의존성:** `arena-manager.js`, `arena-sled.js`, `arena-race.js` 3곳이 import (`?v=` 통일).
* **리스크 포인트:** `arena-shared.js`에서 모든 기존 export 심볼을 그대로 re-export하여 호출부 무수정.

#### ⑳ `js/world/arena/arena-sled.js` (1,567L → 4파일)
* **원본 파일 역할 (`js/world/arena/arena-sled.js`, ~420L):** `export function createSledMode(ctx)` 주행 루프·충돌·순위·아이템 발동·시상식 전환 + 곡선 수학 함수 재수출.
* **하위 모듈 분리안 (`js/world/arena/`):**
  1. `js/world/arena/sled-math.js` (~160L): `getSledCenterX`, `getSlopeY`, `getSledPitch`, `getSledYaw`, `getSledCurvature`, `getSledSectorIndex`, `stepSledSmartSteer`, `buildSledMinimapData`.
  2. `js/world/arena/sled-track-mesh.js` (~450L): 곡선 설원 슬로프 리본 메시, 측벽 리본, InstancedMesh 경량 배경 소품(소나무·눈사람·깃발), 스타트/피니시 아치·관중석·시상대 배치.
  3. `js/world/arena/sled-props.js` (~480L): 별 픽업, 깃발 게이트, 빙판 부스트존, 무지개 점프대, 장애물, 구르는 눈덩이, 바나나·아이템 박스 빌더 및 배치 로직.
* **로드 순서 및 의존성:** `arena-manager.js`만 import.
* **리스크 포인트:** `InstancedMesh` 및 트랙 리본 지오메트리 `dispose()` 시 누수 금지, 포켓몬 튜브 정면 주행(`rotation.y = 0`) 규칙 보존.

#### ㉑ `js/world/arena/arena-race.js` (1,308L → 4파일)
* **원본 파일 역할 (`js/world/arena/arena-race.js`, ~450L):** `export function createRaceMode(ctx)` 주행 루프·AI·아이템·순위·시상식 + 트랙 수학 함수 재수출.
* **하위 모듈 분리안 (`js/world/arena/`):**
  1. `js/world/arena/race-math.js` (~220L): `createGrandPrixTrack`, `sampleCircuitTrack`, `stepSmartSteer`, `wrapDeltaS`, `computeLiveStandings`.
  2. `js/world/arena/race-track-mesh.js` (~400L): 초록 경기장 잔디, 입체 아스팔트 + 섹터 3 무지개 고가 다리 리본(`buildCircuitRibbonGeometry`, `buildShortcutRibbonGeometry`), InstancedMesh 중앙선·연석·타이어·나무, 아치·관중석·시상대.
  3. `js/world/arena/race-props.js` (~260L): 부스터 패드 5개, 바나나 20개, 기름 웅덩이 6개, `?` 아이템 박스 6줄×3개, 카트 스폰 배치.
* **로드 순서 및 의존성:** `arena-manager.js`만 import.
* **리스크 포인트:** 서킷 랩 래핑(`wrapDeltaS`) 및 미니맵 좌표 투영 정합성, `dispose()` 완전 해제.

---

### 2.5 영웅 합체 RPG (`merge-rpg/`) 분할 설계 (패턴 B · ESM 3개)

#### ㉒ `merge-rpg/js/merge-main.js` (1,064L → 4파일)
* **원본 파일 역할 (`merge-rpg/js/merge-main.js`, ~340L):** `mountMergeRpg`, `unmountMergeRpg`, `isMergeRpgMounted`, 공개 브리지 함수들(`recordDungeonClear`, `getDailyRewardStatus`, `getPlayTimeStatus`, `setPlayLimitMinutes`, `resetPlayTimer`, `reloadProfile`, `getMergeSummary`, `handleMergeRpgBack`), `WorldApp.mergeRpg` 등록, 단독 실행 부트.
* **하위 모듈 분리안 (`merge-rpg/js/app/`):**
  1. `merge-rpg/js/app/merge-shell.js` (~220L): `createShellHTML`, `renderNewHeroModalHTML`, 탭 전환·HUD/배틀/도감/상점 DOM 리프레시 조율.
  2. `merge-rpg/js/app/merge-board-actions.js` (~290L): 소환, 드래그 합체/이동/휴지통 확인 모달, 유닛 팝오버 성장·정리, Pointer Events 핸들러.
  3. `merge-rpg/js/app/merge-battle-loop.js` (~260L): 출격 시작/배속/중단, `MergeBattleSim` 틱-3D 스테이지 동기화, 보스 인트로, 승패 정산 모달 및 플레이 타임 타이머 틱.
* **로드 순서 및 의존성:** `merge-launcher.js`가 동적 `import('./merge-main.js?v=...')`로 로드 — 런처 및 `index.html` 진입 계약 불변.
* **리스크 포인트:** `unmountMergeRpg()` 시 모든 이벤트 리스너, `requestAnimationFrame`, 타이머, `Merge3DStage.dispose()`가 누수 없이 정리되어야 메인 3D 월드 복귀 시 WebGL 컨텍스트 충돌이 없음.

#### ㉓ `merge-rpg/js/scene3d/merge-3d-stage.js` (813L → 3파일)
* **원본 파일 역할 (`merge-rpg/js/scene3d/merge-3d-stage.js`, ~380L):** `export class Merge3DStage` 퍼사드(Three.js 초기화, 환경 전환, 보드·적·전투 프레임 동기화, FX 브리지, `dispose`).
* **하위 모듈 분리안 (`merge-rpg/js/scene3d/`):**
  1. `merge-rpg/js/scene3d/merge-3d-pointer.js` (~220L): `_bind3DEvents`, `_cancelDrag`, 슬롯 레이캐스트, 포인터 드래그·스냅·휴지통 호버 감지(Pointer Events 13개 참조 집중 관리).
  2. `merge-rpg/js/scene3d/merge-2d-fallback.js` (~240L): WebGL 미지원/실패 시 `_initFallback2D`, `_worldTo2D`, `_renderFallback2D` Canvas 2D 렌더러.
* **로드 순서 및 의존성:** `merge-main.js`만 import. 내부 동적 `import('../../../js/myth-3d.js?v=...')`는 `index.html`과 `?v=` 동기화 필수.
* **리스크 포인트:** 드래그 중 `pointercancel` 및 모달 이탈 시 `_cancelDrag()`가 반드시 호출되어야 고착 방지.

#### ㉔ `merge-rpg/js/scene3d/merge-3d-env.js` (793L → 3파일)
* **원본 파일 역할 (`merge-rpg/js/scene3d/merge-3d-env.js`, ~220L):** `buildArenaEnvironment(THREE, theme, isBoss)` 디스패처 및 `buildBoardGrid(THREE)`.
* **하위 모듈 분리안 (`merge-rpg/js/scene3d/`):**
  1. `merge-rpg/js/scene3d/merge-env-props.js` (~340L): 바닥·폭포 프로시저럴 텍스처, 스카이돔, 나무, 화로, 크리스탈, 운해, 부유 입자, 전쟁 깃발 공용 빌더(L1~407).
  2. `merge-rpg/js/scene3d/merge-env-themes.js` (~280L): 6대 전장 테마 빌더(적벽 화염 성채·어벤져스 타워·타이탄 폐허·로마 콜로세움·아틀란티스·타르타로스, L512~761).
* **로드 순서 및 의존성:** `merge-3d-stage.js`만 import.
* **리스크 포인트:** `disposeObject3D` 호출 경로 유지(`merge-3d-actors.js`와의 순환 참조 없도록 `merge-env-props.js`는 `THREE`만 의존).

---

### 2.6 퀴즈 · 문제은행 브리지 · 포켓몬 컨트롤러 분할 설계 (패턴 A/B · 5개)

#### ㉕ `js/quiz-unified.js` (1,893L → 5파일, 패턴 A)
* **원본 파일 역할 (`js/quiz-unified.js`, ~220L):** `WorldApp.quiz`에 통합 모달 어댑터(`openQuestionModal`, `openUnitQuizModal`, `openUnifiedQuestionModal`, `openUnifiedUnitQuizModal`) 등록 및 하위 조율.
* **하위 모듈 분리안 (`js/quiz/`):**
  1. `js/quiz/unified-core.js` (~200L): HTML 이스케이프, 정답 정규화·채점(`normalizeAns`, `checkAnswer`), `MathBank.visuals`/`problemCard` 렌더(`renderUnifiedVisual`, `fitModalVisuals`), `MathBank.speech` TTS 래퍼(`speakMixedText`, `bindTouchableSpeech`).
  2. `js/quiz/unified-inputs-html.js` (~300L): 입력 모드 감지(`detectInputMode`, `isExtendedMode`, `formatAnswerDisplay`) + 기본/확장 5종(`decimal`, `multi-slot`, `fraction`, `chip-pad`, `equation`) 및 `calc-steps`/`div-rem` HTML 빌더(`buildInputAreaHTML`).
  3. `js/quiz/unified-inputs-bind.js` (~360L): 확장 5종 입력 바인더(`bindExtendedInputMode`) 및 키패드/슬롯 포커스·제출 훅.
  4. `js/quiz/unified-modals.js` (~480L): `openUnifiedQuestionModal` + `openUnifiedUnitQuizModal` (전체화면 `✏️ 연습장` `MathBank.scratchpad` 연동, 키보드 단축키, 오답 피드백, TTS 타이머 cleanup — 필요 시 산 던전용/단원용 2파일로 추가 분리하여 각 ~420L 유지).
* **로드 순서 (`index.html`):** `quiz.js` 직후 `quiz/unified-core.js` → `quiz/unified-inputs-html.js` → `quiz/unified-inputs-bind.js` → `quiz/unified-modals.js` → `quiz-unified.js`.
* **리스크 포인트:** `WorldApp.quiz`는 `bank-bridge.js` → `quiz.js` → `quiz-unified.js` 3단계로 메서드가 병합/덮어쓰기되므로 이 3개 파일의 상대 로드 순서를 절대 변경하면 안 됨. `../math-bank/` 수정 없이 `MathBank.problemCard`/`scratchpad`/`visuals`/`speech` 그대로 호출.

#### ㉖ `js/quiz.js` (1,290L → 4파일, 패턴 A)
* **원본 파일 역할 (`js/quiz.js`, ~160L):** 공용 TTS/도판/별 아이콘 헬퍼(`WorldApp._quizShared`) + `WorldApp.quiz` 퍼사드 통합 공개.
* **하위 모듈 분리안 (`js/quiz/`):**
  1. `js/quiz/mountain-modal.js` (~370L): 레거시 폴백 연산 모달(`openQuestionModal`) + 산 던전 클리어 요약 모달(`openClearSummaryModal`, L112~474).
  2. `js/quiz/desert-modal.js` (~395L): 사막 던전 상식·영단어 퀴즈 모달(`openDesertQuestionModal`) + 사막 클리어 모달(`openDesertClearModal`, L475~868).
  3. `js/quiz/stage-records.js` (~425L): 히든 산 던전 스테이지 선택 모달(`openMountainStageSelectModal`), 기록 보드(`openRecordBoardModal`), 타임어택 모달(`openTimeAttackModal`, L869~1275).
* **로드 순서 (`index.html`):** `quiz/mountain-modal.js` → `quiz/desert-modal.js` → `quiz/stage-records.js` → `quiz.js` → `quiz-unified.js`.
* **리스크 포인트:** `cleanup()` 시 `keydown` 리스너 및 TTS 중지(`stopAllTts`) 누락 방지.

#### ㉗ `js/bank-bridge.js` (751L → 3파일, 패턴 A)
* **원본 파일 역할 (`js/bank-bridge.js`, ~180L):** `WorldApp.bankBridge` 공개, `WorldApp.quiz.openUnitQuizModal` 브리지 위임, 브리지 CSS 주입.
* **하위 모듈 분리안 (`js/bridge/`):**
  1. `js/bridge/bank-cloud.js` (~260L): 멀티 가족 클라우드 동기화(`syncFromCloud`, `syncInteropFromCloud`, `syncFromCloudWithTimeout`, `bindCloudSyncListeners`, `tryAttachAuth`), 산/사막 설정 조회·저장(`getMountainConfig`, `getDesertConfig`, `saveDesertConfig`, `getScopeSignature`).
  2. `js/bridge/bank-report-unit.js` (~340L): 외부 결과 분리 전송(`sendExternalReport`, `reportMountainClear`, `reportTimeAttack`) + 단원 퀴즈 세션 폴백 모달(`openUnitQuizModal`, `runUnitQuizSession`).
* **로드 순서 (`index.html`):** `../math-bank/js/data/firebase-sync.js` 직후 `bridge/bank-cloud.js` → `bridge/bank-report-unit.js` → `bank-bridge.js`.
* **리스크 포인트:** `../math-bank/` 공용 파일 무수정 원칙 엄수. `window.__MATH_WORLD_LIGHT_SYNC__ = true` 환경에서 `MathBank.cloud`가 비동기 ESM으로 늦게 붙는 레이스 컨디션(`tryAttachAuth` 폴링/이벤트) 보존 필수.

#### ㉘ `js/pokemon-dex.js` (835L → 3파일, 패턴 B · ESM)
* **원본 파일 역할 (`js/pokemon-dex.js`, ~260L):** `../../poket_eng/` 읽기 전용 import 유지, 커리큘럼/단어 풀 로더(`ensureWordBankReady`, `getCurriculumWords`, `pokeHomeArtUrl`), `WorldApp.pokemonDex` 통합 공개 및 모든 기존 `export` 재수출.
* **하위 모듈 분리안 (`js/pokemon/`):**
  1. `js/pokemon/tts-adapter.js` (~190L): 전역 TTS 잠금 DOM 관리(`isSpeaking`, `onSpeakingChange`, `applyTtsLockDom`), `MathBank.speech` 총괄 위임(`speakEnglish`, `speakKorean`, `speakSequence`, `speakMixed`, `stopSpeech`, `playPokeCrySafe`).
  2. `js/pokemon/holo-dex-ui.js` (~410L): 실물 TCG 3D 틸트 홀로그램 카드 렌더·Pointer Events 틸트 바인딩(L437~641) + 포켓몬 카드 도감 모달(L642~794).
* **로드 순서 및 의존성:** `index.html` 변경 없음. `WorldApp.pokemonDex`는 16개 파일에서 참조하므로 공개 메서드 100% 동일 유지.
* **리스크 포인트:** `../../poket_eng/` 상대 경로가 바뀌지 않도록 import는 원본 `js/pokemon-dex.js`에 고정!

#### ㉙ `js/pokemon-battle.js` (836L → 3파일, 패턴 B · ESM)
* **원본 파일 역할 (`js/pokemon-battle.js`, ~280L):** `openKeyStep1Modal`/`3`/`5` 재수출, `openPokeballBattleModal` 상태 머신(HUD·HP 바·플로팅 데미지·`closeAndDispose`), `WorldApp.pokemonBattle` 공개.
* **하위 모듈 분리안 (`js/pokemon/`):**
  1. `js/pokemon/battle-sfx.js` (~100L): 몬스터볼 전용 Web Audio 효과음(투척·흡수·흔들림·찰칵, L20~86).
  2. `js/pokemon/battle-steps.js` (~480L): 배틀 1단계(4스텝 파닉스 빈칸), 2단계(6스텝 문장), 보너스 회심의 일격/마이크 음성 인식, 3D 몬스터볼 포획 시퀀스 → 홀로그램 보상 모달(L302~830).
* **로드 순서 및 의존성:** `index.html` 변경 없음.
* **리스크 포인트:** `closeAndDispose` 시 마이크(`SpeechRecognition`), TTS, 3D 아레나 스테이지 종료 콜백 누락 금지.

---

### 2.7 상점 · 놀이터 UI · 돌봄 UI · 부모 설정 분할 설계 (5개)

#### ㉚ `js/shop-wardrobe.js` (1,039L → 3파일, 패턴 A)
* **원본 파일 역할 (`js/shop-wardrobe.js`, ~420L):** `openShopModal` 메인 컨트롤러, 3D 영웅 뷰어 마운트/해제(`disposeShopViewer`), `WorldApp.shop.openShopModal` 등록.
* **하위 모듈 분리안 (`js/shop/`):**
  1. `js/shop/wardrobe-styles.js` (~270L): 영웅 세트 전용 스타일 주입(`injectShopSetStyles`, L49~312).
  2. `js/shop/wardrobe-catalog.js` (~360L): 테마 분류·세트-영웅 매칭 헬퍼(`resolveSetTheme`, `resolveHeroForSet`, `buildSetEntries`, `getSetsForTheme`, `getStandaloneCollections`) 및 탭/카드 HTML 렌더러.
* **로드 순서 (`index.html`):** `shop/wardrobe-styles.js` → `shop/wardrobe-catalog.js` → `shop-wardrobe.js` → `shop-gacha.js`.
* **리스크 포인트:** `WorldApp.shop`은 `shop-wardrobe.js`, `shop-gacha.js`, `parent-settings.js` 3개 파일이 `Object.assign`으로 병합하므로 기존 병합 방식 유지.

#### ㉛ `js/playground-ui.js` (1,030L → 3파일, 패턴 B · ESM)
* **원본 파일 역할 (`js/playground-ui.js`, ~360L):** 마운트/언마운트, 이벤트 위임(`onRootClick`, `stopCanvasPointerLeak`), `handleBack`, `WorldApp.playgroundUI` 공개.
* **하위 모듈 분리안 (`js/playground-ui/`):**
  1. `js/playground-ui/ui-build-sheets.js` (~330L): 상단 액션 바, 임시 배치 조절 바, 기구 9종 꾸미기 서랍, 보유 포켓몬 3마리 선택 시트 렌더링 및 구매·배치 핸들러.
  2. `js/playground-ui/ui-arena-hud.js` (~380L): 경기장 모드 선택·기록 시트, 주행 HUD 스켈레톤, Canvas 2D 트랙 미니맵(`drawArenaMinimap`), 아이템 배너, 카운트다운, 완주 결과 모달.
* **로드 순서 및 의존성:** `index.html` 변경 없음. `playground-store.js` import `?v=` 일치 필수.
* **리스크 포인트:** `stopCanvasPointerLeak`의 Pointer Events 버블링 차단이 풀리면 UI 클릭 시 3D 캔버스 터치가 동시에 발동함.

#### ㉜ `js/pet-care-ui.js` (789L → 3파일, 패턴 A)
* **원본 파일 역할 (`js/pet-care-ui.js`, ~310L):** `openCareModal` 라이프사이클, 말풍선·스파크 FX, 먹이·무지개 케이크·공놀이 버튼 핸들러, `WorldApp.petCareUI` 공개.
* **하위 모듈 분리안 (`js/pet-care/`):** *(기존 표준 폴더 확장)*
  1. `js/pet-care/pet-care-sfx.js` (~135L): 돌봄 전용 Web Audio 효과음(쓰다듬기·목욕 거품·물 헹구기·먹이·케이크·진화, L40~138).
  2. `js/pet-care/pet-care-bath.js` (~360L): 2단계 비눗방울 목욕·스펀지 커서 Pointer Events 추적(`onWindowPointerMove/Down/Up`, `onBathRubMove`, `syncFoamUI`, `setBathPhase`, `startRinseFlow`).
* **로드 순서 (`index.html`):** `pet-care/pet-dialogues.js` → `pet-care/pet-care-sheet.js` → `pet-care/pet-care-sfx.js` → `pet-care/pet-care-bath.js` → `pet-care-ui.js`.
* **리스크 포인트:** `closeActiveCare()` 시 `window` 레벨 Pointer Events 리스너 제거 및 스펀지 커서 숨김 보장 필수.

#### ㉝ `js/parent-settings.js` (1,139L → 4파일, 패턴 A)
* **원본 파일 역할 (`js/parent-settings.js`, ~260L):** 탭 스타일 주입, 부모 확인 게이트(`openParentGateModal`), `openSettingsModal` 탭 프레임·공용 클라우드 메타 조회 및 `WorldApp.shop.openParentGateModal/openSettingsModal` 등록.
* **하위 모듈 분리안 (`js/parent/`):**
  1. `js/parent/tab-quiz-time.js` (~300L): 출제 설정 탭(`WorldApp.parentQuizUI` 마운트 연동) + 이용시간 제한·리셋 탭.
  2. `js/parent/tab-audio-profile.js` (~280L): 소리·영어 TTS 속도(`voiceschanged` 리스너 정리 포함) + 아이 프로필 관리·이름변경·테스트 프로필 추가/삭제.
  3. `js/parent/tab-admin-cloud.js` (~340L): 클라우드 수동 백업/복원(`WorldApp.cloudSync`), 스냅샷/프로필 스왑, 크리스마스 산타 수동 소환, 놀이터/장비 관리 도구.
* **로드 순서 (`index.html`):** `parent-settings-quiz.js` → `parent/tab-quiz-time.js` → `parent/tab-audio-profile.js` → `parent/tab-admin-cloud.js` → `parent-settings.js`.
* **리스크 포인트:** 모달 닫힘 시 `speechSynthesis.removeEventListener('voiceschanged', onVoicesChanged)` 정리 누락 방지.

#### ㉞ `js/parent-settings-quiz.js` (654L / 31.0KB → 2파일, 패턴 A)
* **원본 파일 역할 (`js/parent-settings-quiz.js`, ~360L):** `mount`, `renderSection`, `bindEvents`, `WorldApp.parentQuizUI` 공개.
* **하위 모듈 분리안 (`js/parent/`):**
  1. `js/parent/quiz-config-meta.js` (~310L): 인라인 스타일 주입(`injectStyles`), 상식·영단어 매니페스트/인덱스 메타 로더(`loadMeta`, `extractSubjectsAndLevels`, `extractWordsIndex`, `buildLevelChoices`, `reconcileDraftWithMeta`).
* **로드 순서 (`index.html`):** `parent/quiz-config-meta.js` → `parent-settings-quiz.js`.
* **리스크 포인트:** 사막 10문항·축구공 6문항 합계 계산(`calcTotal`) 및 `state.setDesertConfig(pid, cfg)` 프로필 ID 바인딩 보존.

---

### 2.8 핵심 상태 · 3D 엔진 · 메인 컨트롤러 분할 설계 (3개 — 최후반 단독 배치)

#### ㉟ `js/state.js` (1,677L → 6파일, 패턴 A — `js/pet-care/` 표준 확장)
* **원본 파일 역할 (`js/state.js`, ~360L):** 내부 `_profiles`, `_activeProfileId`, `_state` 단일 소유권 유지, `init`, `save`, `get`, 프로필 전환/동기화 코어, 하위 도메인 모듈 위임 메서드(기존 `WorldApp.petState` 위임과 동일 형태), `WorldApp.state` 전체 공개(27개 파일 호출부 100% 불변).
* **하위 모듈 분리안 (`js/state/`):**
  1. `js/state/state-schemas.js` (~260L, `state.js` 직전 로드): 기본 스키마·정규화 순수 함수(`makeDefaultStageProgress`, `sanitizeStageProgress`, `makeDefaultDesertConfig`, `sanitizeDesertConfig`, `sanitizeWrongWords`, `sanitizeNonMathDeck`, `makeDefaultChristmasGift`, `sanitizeChristmasGift`, `makeDefaultProfile`).
  2. `js/state/state-profiles.js` (~320L, `state.js` 직후 로드): `localStorage` 프로필 목록·로드/세이브, `MathBank.state` 동기화(`syncFromMathBank`, `pushProfilePatchToMathBank`), 테스트 프로필 추가/삭제, 스냅샷·프로필 데이터 스왑(`swapProfilesData`).
  3. `js/state/state-economy-equip.js` (~280L, `state.js` 직후 로드): 등급·가격·무기 타격수/공격력, 캐쉬(`addCash`/`spendCash`), 구매·장착·벗기기(`buyEntry`/`equip`/`toggleUnequip`/`sync3DUnequipRuntime`), 보상 상자(`openRewardBox`), 장비 전체 해금/초기화.
  4. `js/state/state-dungeons.js` (~320L, `state.js` 직후 로드): 활성 던전 세션, 산 던전 진행·클리어·타임어택, 사막 던전 기록·출제 설정·오답 단어·비수학 덱.
  5. `js/state/state-modes-events.js` (~260L, `state.js` 직후 로드): 플레이 타임 제한·타이머(`mathworld_v2_play_used_p_{pid}`), 아케이드 기록, 포켓몬 사이클·카드·커서, 크리스마스 산타 이벤트·확정 3종 선물.
* **로드 순서 (`index.html`):** `pet-care/pet-config.js` → `state/state-schemas.js` → `state.js` → `state/state-profiles.js` → `state/state-economy-equip.js` → `state/state-dungeons.js` → `state/state-modes-events.js` → `pet-care/pet-sanitize.js` → `pet-care/pet-state.js` → `pet-care/pet-extras.js`.
* **리스크 포인트:** `state.js`의 클로저 상태(`_state`, `_profiles`, `_activeProfileId`)는 `WorldApp._stateInternal` 인터널 액세서(또는 `WorldApp.state`의 `_getInternal()`)로 하위 모듈과 안전하게 공유하며, `localStorage` 키 이름·접두사(`{pid}`)는 1바이트도 변경 금지.

#### ㊱ `js/world3d.js` (3,041L → 8파일, 패턴 B · ESM)
* **원본 파일 역할 (`js/world3d.js`, ~480L):** `class WorldEngine3D` 씬·카메라·렌더러·라이트·플레이어 초기화, `_tick(now)` 메인 루프, 공용 상태 게터, `dispose()`, `WorldApp.world3d = { create }` 공개.
* **하위 모듈 분리안 (`js/world/engine/`):**
  1. `js/world/engine/world-input.js` (~420L): `_bindEvents`, Pointer Events 카메라 회전/줌/탭 감지, `_handleCanvasTap`(허브·던전·포켓몬·놀이터·돌봄·산타 분기).
  2. `js/world/engine/world-petcare-cam.js` (~220L): 라이브 클로즈업 돌봄 카메라(`_computePetCareCameraTargets`, `_hitTestCarePet`, `_getCareBerryLaunchWorldPos`, `enterPetCareMode`, `exitPetCareMode`, `refreshPetCareAnchor`, 허브 펫 위임 래퍼).
  3. `js/world/engine/world-modes.js` (~420L): 모드 전환(`enterMountainDungeon`, `enterDesertDungeon`, `enterPokemonStadium`, `enterArcadeGame`, `enterPokemonBattleArena`, `exitPokemonBattleArena`, `returnToHub`) 및 씬 리소스 정리(`_disposeDungeonData`, `_disposeStadiumData`, `_disposePlaygroundData`, `_disposePokemonBattleStage`).
  4. `js/world/engine/world-playground-mode.js` (~360L): 놀이터 진입/퇴장, `PlaygroundPetsController` 지연 로딩, 드래프트 API 브리지, 챌린지 경기장 진입/퇴장(`enterPlaygroundArena`, `exitPlaygroundArena`).
  5. `js/world/engine/world-playground-ride.js` (~460L): 영웅 놀이기구 9종 탑승·집 휴식 물리 및 포즈 애니메이션(`_resetHeroRigLimbs`, `startHeroPlaygroundItem`, `startHeroHouseRest`, `exitHeroPlaygroundItem`, `_updateHeroPlaygroundRide`, L1512~1950).
  6. `js/world/engine/world-mining-fx.js` (~300L): 파티클 머티리얼 풀, `spawnBurst`, `_updateParticles`, 채굴 타격·완료(`hitMineNode`, `completeMineNode`), 무기 타격수 갱신, `exportNodesState`.
  7. `js/world/engine/world-proximity.js` (~400L): 최근접 상호작용 탐색(`_findNearestHubTarget`, `_findNearestPlaygroundTarget`, `_findNearestMineNode`, `_findNearestPokemonTarget`), `interactNearest`, `_updateProximityUI`, `_resolveHorizontalCollisions`.
* **로드 순서 및 의존성:** `index.html` 변경 없음(ESM). 하위 모듈은 `WorldEngine3D` 인스턴스 `engine`을 첫 인자로 받는 순수 위임 함수/헬퍼 클래스로 구성하여 순환 import 원천 차단.
* **리스크 포인트:** `_bindEvents()`의 Pointer Events가 `dispose()` 시 정확히 해제되어야 하며, 모드 전환마다 이전 씬의 geometry/material/texture `disposeObject3D` 호출이 누락되면 모바일 Safari/Android WebGL OOM 발생.

#### ㊲ `js/app.js` (2,169L → 7파일, 패턴 A)
* **원본 파일 역할 (`js/app.js`, ~360L):** 공용 런타임 컨텍스트(`WorldApp._appCtx`: `engine`, `showToast`, `pauseEngine`, `syncHUD`, `returnToHub`), `bindJoystick`(Pointer Events), `bindUI`, `boot()`, `waitAndBoot()`.
* **하위 모듈 분리안 (`js/app/`):**
  1. `js/app/app-hud.js` (~320L): `showToast`, `syncHUD`, `renderWeaponSlot`, `renderWeaponDrawer`, `closeWeaponDrawer`, `syncAudioAndCameraFromState`, 플레이 타이머 HUD 갱신.
  2. `js/app/app-dungeons.js` (~460L): 산 던전(`launchMountainStage`, `startOrResumeMountainDungeon`, `openHiddenMountainStageSelect`, `openRecordBoard`, `openSummitChest`), 사막 던전(`startDesertDungeon`, `finishDesertDungeon`, `buildSharedDeckCtx`), `openDungeonQuiz`, `persistDungeonSession`.
  3. `js/app/app-pokemon-flow.js` (~380L): 포켓몬 축구장 사이클(`pickPokemonSoccerQuestions`, `ensureActivePokemonCycle`, `enterPokemonStadium`, `startNextPokemonWordCycle`, `openPokemonDex`, `handlePokemonInteract`, `openPokemonTurnCompleteModal`).
  4. `js/app/app-submodes.js` (~260L): 꾸미기 가게(`openShop`), 가챠(`openGacha`), 영웅 합체 RPG 진입(`openMergeRpg` — `#btn-open-merge-rpg` 연동 보존), 아케이드 로비/진입/결과, 놀이터 진입/퇴장, 부모 설정 플로우(`openParentSettingsFlow`).
  5. `js/app/app-hub-pets.js` (~360L): 허브 파트너 탭·돌봄 HUD 연동(`handleHubPetTap`, `handleHubRoamingTap`, `handlePlaygroundPetTap`, `handleHubTreasureTap`, `handleHubPoopTap`, `handleHubEggTap`, `pickEggHatchPokemon`).
  6. `js/app/app-christmas.js` (~200L): 크리스마스 효과음(`playChristmasSfx`), 산타 탭·선물상자 개봉·부모 수동 소환(`handleSantaTap`, `handleOpenSantaGiftBox`, `handleParentChristmasSummon`).
* **로드 순서 (`index.html`):** `pet-care-ui.js` 직후 `app/app-hud.js` → `app/app-dungeons.js` → `app/app-pokemon-flow.js` → `app/app-submodes.js` → `app/app-hub-pets.js` → `app/app-christmas.js` → `app.js` → `back-nav.js`.
* **리스크 포인트:** `app.js`의 `bindUI()`와 `waitAndBoot()`가 DOM 이벤트·`#btn-open-merge-rpg`·조이스틱 `setPointerCapture`를 최종 연결하므로 모든 하위 도메인 함수는 `WorldApp._app`에 등록 후 `app.js`에서 일괄 참조한다. `back-nav.js`가 참조하는 전역/DOM ID 변경 금지.

---

## 3. 배치(Batch)별 실행 로드맵 (1 Batch = 1 New Chat)

> **실행 전략:** 저위험 독립 도메인(CSS → 데이터/SVG → 3D 카탈로그)부터 시작해 3D 씬 → 서브앱 → 퀴즈/UI → 코어 상태/3D엔진/앱 컨트롤러 순으로 점진 분할한다.  
> **배치별 `?v=` 운영 원칙:** 각 배치는 수정·신규 생성된 파일의 `index.html` 및 내부 ESM `import` `?v=`만 최신으로 맞추고, 최종 **Batch 18**에서 전체 문서(`MATH_WORLD_MAP.md`, `MERGE_RPG_MAP.md`, `.ai-rules.md`)와 `sw.js` 최종 캐시 버전을 일괄 정리·검수한다. (중간 배포가 필요하면 해당 배치에서 `sw.js` 1단계 범프 가능)

| Batch | 대상 원본 파일 | 생성될 하위 파일 (신규 폴더 포함) | 권장 모델 / 사고추론 | 필수 검증 명령 |
| :---: | :--- | :--- | :---: | :--- |
| **Batch 1** | `css/world.css`, `css/quiz-unified.css` | `css/world/hud.css`, `modals-quiz.css`, `modals-shop.css`, `responsive.css`, `css/quiz/quiz-unified-ext.css` (5개) | **Helium / Medium** | CSS 중괄호 밸런스·`index.html` `<link>` 순서·`@media` 위치 검증 스크립트 |
| **Batch 2** | `css/pokemon.css`, `css/playground.css`, `merge-rpg/css/merge-components.css` | `css/pokemon/battle-stage.css`, `battle-panel.css`, `holo-card.css`, `dex-responsive.css`, `css/playground/drawers.css`, `arena-hud.css`, `merge-rpg/css/merge-modals.css` (7개) | **Helium / Medium** | CSS 중괄호 밸런스·`index.html` `<link>` 순서·실제 파일 존재 검증 |
| **Batch 3** | `js/myth-data.js`, `js/myth-art.js`, `js/marvel-art.js` | `js/myth/data-config.js`, `data-heroes.js`, `data-sets.js`, `art-heroes.js`, `art-outfits.js`, `art-helmets.js`, `art-weapons-fx.js`, `marvel-art-gear.js` (8개) | **Helium / Medium** | `node --check` 전수 + `index.html` 로드 순서 + `MythRPG.data`/`MythRPG.art` 키 수 일치 점검 |
| **Batch 4** | `js/world/pokemon-3d-catalog.js`, `js/world/monster-catalog.js` | `js/world/pets/pokemon-3d-core.js`, `pokemon-3d-gen-electric-water.js`, `pokemon-3d-gen-fire.js`, `pokemon-3d-gen-fight-etc.js`, `pokemon-3d-animate.js`, `js/world/monsters/parts-classic-myth.js`, `parts-villains.js` (7개) | **Helium / High** | `node --check` + ESM 상대 import 실존/쿼리 일치 + 27종 포켓몬·54종 몬스터 키 전수 점검 |
| **Batch 5** | `js/myth-3d.js` *(4,686L 단독)* | `js/myth3d/unequip-state.js`, `cel-materials.js`, `hero-palettes.js`, `builder-face-hair.js`, `builder-auras.js`, `builder-grade-fx.js`, `builder-outfits.js`, `builder-helmets.js`, `builder-weapons.js`, `hero-viewer.js` (10개) | **Neon / High** | `node --check` + `CuteChibiHeroRig` export·프로토타입 메서드 확인 + 4곳 `myth-3d.js?v=` 일치 검증 |
| **Batch 6** | `js/marvel-3d.js`, `js/world/map-hub.js` | `js/myth3d/marvel-face-aura.js`, `marvel-outfit-helmet.js`, `marvel-weapons.js`, `js/world/hub/hub-landmarks.js`, `hub-christmas-scene.js`, `hub-christmas-gift.js` (6개) | **Neon / Medium** | `node --check` + `marvel-3d.js`→`myth-3d.js` `?v=` 일치 + `buildHubGroup` 반환 API 키 검증 |
| **Batch 7** | `js/world/pokemon-arena.js`, `js/pokemon-dex.js`, `js/pokemon-battle.js` | `js/world/pokemon-arena/arena-textures.js`, `arena-stadium.js`, `arena-cinematics.js`, `js/pokemon/tts-adapter.js`, `holo-dex-ui.js`, `battle-sfx.js`, `battle-steps.js` (7개) | **Neon / Medium** | `node --check` + `../../poket_eng/` 경로 무변경 + `WorldApp.pokemonDex`/`pokemonBattle` API 키 검증 |
| **Batch 8** | `js/world/playground-catalog.js`, `js/world/playground-store.js` | `js/world/playground/items-active.js`, `items-play.js`, `items-carousel.js`, `store-schema.js`, `store-actions.js` (5개) | **Helium / High** | `node --check` + `playground-store.js?v=` 3곳 일치 + `{pid}` 저장 키 무변경 검증 |
| **Batch 9** | `js/world/map-playground.js`, `js/world/playground-pets.js` | `js/world/playground/map-structures.js`, `map-slots.js`, `map-draft.js`, `pets-nav.js`, `pets-motions.js` (5개) | **Neon / Medium** | `node --check` + `buildPlaygroundGroup`/`PlaygroundPetsController` export·`dispose` 누수 점검 |
| **Batch 10** | `js/world/arena/arena-shared.js`, `arena-sled.js`, `arena-race.js` | `js/world/arena/arena-vehicles.js`, `arena-items-3d.js`, `sled-math.js`, `sled-track-mesh.js`, `sled-props.js`, `race-math.js`, `race-track-mesh.js`, `race-props.js` (8개) | **Neon / High** | `node --check` + `arena-manager.js` import 심볼 100% 일치 + `disposeObject3D` 호출 검증 |
| **Batch 11** | `merge-rpg/js/merge-main.js`, `scene3d/merge-3d-stage.js`, `scene3d/merge-3d-env.js` | `merge-rpg/js/app/merge-shell.js`, `merge-board-actions.js`, `merge-battle-loop.js`, `merge-rpg/js/scene3d/merge-3d-pointer.js`, `merge-2d-fallback.js`, `merge-env-props.js`, `merge-env-themes.js` (7개) | **Neon / High** | `node --check` + `WorldApp.mergeRpg` 공개 메서드 + `merge-launcher.js` 동적 import `?v=` 일치 검증 |
| **Batch 12** | `js/quiz-unified.js`, `js/quiz.js`, `js/bank-bridge.js` | `js/quiz/unified-core.js`, `unified-inputs-html.js`, `unified-inputs-bind.js`, `unified-modals.js`, `mountain-modal.js`, `desert-modal.js`, `stage-records.js`, `js/bridge/bank-cloud.js`, `bank-report-unit.js` (9개) | **Neon / High** | `node --check` + `index.html` `bank-bridge→quiz→quiz-unified` 순서 + `../math-bank/` 수정 0건 확인 |
| **Batch 13** | `js/shop-wardrobe.js`, `js/playground-ui.js`, `js/pet-care-ui.js` | `js/shop/wardrobe-styles.js`, `wardrobe-catalog.js`, `js/playground-ui/ui-build-sheets.js`, `ui-arena-hud.js`, `js/pet-care/pet-care-sfx.js`, `pet-care-bath.js` (6개) | **Helium / High** | `node --check` + Pointer Events 등록/해제 쌍 점검 + `WorldApp.shop/playgroundUI/petCareUI` API 검증 |
| **Batch 14** | `js/parent-settings.js`, `js/parent-settings-quiz.js` | `js/parent/quiz-config-meta.js`, `tab-quiz-time.js`, `tab-audio-profile.js`, `tab-admin-cloud.js` (4개) | **Helium / Medium** | `node --check` + `index.html` 로드 순서 + `WorldApp.parentQuizUI`/`WorldApp.shop` 등록 확인 |
| **Batch 15** | `js/state.js` *(1,677L 단독)* | `js/state/state-schemas.js`, `state-profiles.js`, `state-economy-equip.js`, `state-dungeons.js`, `state-modes-events.js` (5개) | **Neon / High** | `node --check` + `WorldApp.state` 80+ 공개 메서드 전수 일치 + `{pid}` 키 목록 무변경 검증 |
| **Batch 16** | `js/world3d.js` *(3,041L 단독)* | `js/world/engine/world-input.js`, `world-petcare-cam.js`, `world-modes.js`, `world-playground-mode.js`, `world-playground-ride.js`, `world-mining-fx.js`, `world-proximity.js` (7개) | **Neon / High** | `node --check` + `WorldEngine3D` 공개 메서드·`WorldApp.world3d` 일치 + Pointer Events/`dispose` 점검 |
| **Batch 17** | `js/app.js` *(2,169L 단독)* | `js/app/app-hud.js`, `app-dungeons.js`, `app-pokemon-flow.js`, `app-submodes.js`, `app-hub-pets.js`, `app-christmas.js` (6개) | **Neon / High** | `node --check` + `#btn-open-merge-rpg`/조이스틱 Pointer Events/`back-nav.js` 호환성 검증 |
| **Batch 18** | `MATH_WORLD_MAP.md`, `merge-rpg/MERGE_RPG_MAP.md`, `.ai-rules.md`, `index.html`, `sw.js` | *(신규 소스 없음 — 문서 현행화 · `?v=` 전수 동기화 · `sw.js` 캐시 범프 · 최종 검수)* | **Helium / Medium** | 전수 `node --check` + 전수 줄 수 스캔(기준 초과 0건 확인) + ESM `?v=` 싱글턴 일괄 점검 + `git status` 보호폴더 무변경 확인 |

---

## 4. 배치 공통 필수 검증 커맨드 세트

각 배치 완료 직후 아래 명령으로 구문·경로·보호 범위를 자동 점검한다.

```bash
# 1) 수정·신규 JS 구문 전수 검사 (ESM/Classic 모두 지원)
find math-world/js math-world/merge-rpg/js -name '*.js' -print0 | xargs -0 -n1 node --check

# 2) index.html <script>/<link> 로컬 파일 실존 및 중복 로드 검사
python3 -c "
import os, re
base = 'math-world'
html = open(os.path.join(base, 'index.html')).read()
refs = re.findall(r'(?:src|href)=\"(\./[^\"]+)\"', html)
missing = [r for r in refs if not os.path.exists(os.path.join(base, r.split('?')[0]))]
print('LOCAL REFS:', len(refs), '| MISSING:', missing)
"

# 3) ESM 싱글턴 ?v= 불일치 검사 (동일 파일에 서로 다른 ?v=가 걸려 있는지 탐지)
python3 -c "
import os, re
from collections import defaultdict
base = 'math-world'
seen = defaultdict(set)
for dp, _, fns in os.walk(base):
    if any(skip in dp for skip in ('vendor', 'data', 'icons')): continue
    for fn in fns:
        if not fn.endswith(('.js', '.html')): continue
        p = os.path.join(dp, fn)
        txt = open(p, errors='replace').read()
        for m in re.finditer(r'[\'\"]([./a-zA-Z0-9_-]+\.js)\?v=([a-zA-Z0-9]+)[\'\"]', txt):
            norm = os.path.normpath(os.path.join(dp, m.group(1)))
            seen[norm].add(m.group(2))
conflicts = {k: sorted(v) for k, v in seen.items() if len(v) > 1}
print('ESM VERSION CONFLICTS:', conflicts)
"

# 4) 보호 폴더(poket_eng, stickers, math-bank) 무수정 확인
git status --short -- poket_eng stickers math-bank
```
