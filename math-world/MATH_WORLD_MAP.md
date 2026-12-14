# MATH_WORLD_MAP.md — Math World 프로젝트 구조 지도

> **최종 동기화 기준:** 2026-12-15
> **PWA 캐시 버전 (`sw.js`):** `math-world-pwa-v48`
> **정적 리소스 쿼리 (`index.html`):** 최대 `?v=20261214h` (`merge-rpg` CSS `?v=20261211f`, `merge-main.js` `?v=20261214b`)

---

## 1. 프로젝트 개요 및 핵심 구조

`math-world`는 초등 학습 던전(산 던전·사막 던전·포켓몬 축구장)과 3D 영웅 수집·마이홈·영웅 합체 RPG(`merge-rpg`)가 결합된 모바일 중심 PWA 웹앱입니다.

* **2인 프로필 분리:** `localStorage` 기반 프로필별 세이브 관리 (마이홈 키: `math_world_myhome_v2_{pid}`)
* **외부 의존성 통합:** 과거 `../math-bank-1/`, `../math-bank-2/`, `../math-myth-2/` 의존성은 **모두 폐지**되었습니다.
  * 수학 문제은행·시각화·Firebase 동기화 → 통합 **`../math-bank/`** 직접 로드
  * 신화/삼국지 3D 영웅·오디오·아트 → **`math-world/js/` 내부 자체 내장**

---

## 2. 외부 공용 의존성 (`../math-bank/`)

`math-world/index.html`은 형제 폴더인 `../math-bank/`의 공용 리소스를 직접 참조합니다. (`../math-bank/` 수정 시 `math-world` 동작에 즉시 영향을 주므로 주의 필요)

* **공용 CSS (`../math-bank/css/`):**
  * `visuals-base.css`, `visuals-var.css`, `visuals-drill.css`, `problem-card.css`
* **공용 코어·데이터 JS (`../math-bank/js/`):**
  * 코어 유틸·시각화: `korean.js`, `sound.js`, `prng.js`, `speech.js`, `bank-helpers.js`, `visuals.js`, `visuals-var.js`, `visuals-drill.js`, `problem-card.js`
  * 문제은행 데이터 및 Firebase 동기화 모듈

---

## 3. 내부 디렉터리 및 모듈 지도

### 3.1 루트 파일
| 파일 | 역할 |
| :--- | :--- |
| `index.html` | 메인 엔트리포인트, HUD(`#btn-open-merge-rpg`, `#hud-merge-daily-row`, `#hud-play-timer`), 외부/내부 스크립트 로드 |
| `sw.js` | Service Worker (`CACHE_NAME = 'math-world-pwa-v48'`) |
| `manifest.webmanifest` | PWA 매니페스트 |
| `.ai-rules.md` | AI 작업 시 필수 준수 규칙 (형제 폴더 보호, 대용량 데이터 열기 금지 등) |
| `MYHOME_SPEC.md` | 마이홈 시스템 설계 문서 |

### 3.2 스타일 (`css/`)
* `css/world.css`: 메인 월드·HUD·모달 및 3D 라이브 클로즈업 돌봄 HUD 스타일 시트
* `css/quiz-unified.css`: 통합 문제은행 연동 및 반응형 퀴즈 UI 스타일

### 3.3 핵심 스크립트 (`js/`)
* **자체 내장 신화·삼국지 3D 자산 (구 `math-myth-2` 통합):**
  * `js/myth-data.js`, `js/myth-audio.js`, `js/myth-art.js`, `js/myth-3d.js`
* **마블 영웅 12인 확장 자산:**
  * `js/marvel-data.js`, `js/marvel-art.js`, `js/marvel-3d.js`
* **통합 문제은행 연동 & 반응형 퀴즈:**
  * `js/bank-bridge.js` (`../math-bank/` 연동 브리지)
  * `js/quiz-pool-loader.js` (퀴즈 데이터 풀 로더)
  * `js/quiz-unified.js` (통합 퀴즈 UI·진행 컨트롤러)
  * `js/parent-settings-quiz.js` (부모 설정 내 퀴즈 옵션 관리)
* **파트너 포켓몬 육성 UI:**
  * `js/pet-care-ui.js` (3D 라이브 클로즈업 돌봄 투명 HUD · 14종 3D 포켓몬 성격별 말풍선 대사 · 직접 문지르기 하트 트레일 FX · 열매/황금열매 실시간 먹이기 · 쓰다듬기 · 진화/단짝 레벨업 버튼 · 슬라이드 업 친구 교체/따라오기/특별 3D 알 시트)
* **내비게이션 및 편의 기능:**
  * `js/back-nav.js` (모바일/브라우저 뒤로가기 처리)
* **하위 도메인 모듈:**
  * `js/world3d.js`: 3D 월드맵 실시간 코어 엔진 (허브·던전·축구장·아케이드·포켓몬 배틀·3D 라이브 클로즈업 돌봄 카메라 및 문지르기/톡 탭 터치 라우팅)
  * `js/world/`: 월드 맵, 이동, 던전 진입 및 HUD 제어
  * `js/world/pokemon-3d-catalog.js`: 허브 섬 3D 포켓몬 카탈로그 (6계열 14종 3D 셀 셰이딩 모델 + 돌봄 교감 `careMood` 모션 + 미지원 포켓몬 2.5D 빌보드 자동 폴백)
  * `js/world/hub-pets.js`: 허브 섬·던전·축구장 3D/2.5D 하이브리드 파트너 포켓몬 컨트롤러(1마리 단독 방목 · 3D 라이브 클로즈업 돌봄 정면 응시/전용 구형 히트박스/랜덤 기쁨 모션 3종/손 위치 열매 발사 · 산 던전/사막 던전/포켓몬 축구장 1.8m 동행 및 발판 높이 보간 · 아케이드/배틀 아레나 자동 숨김 · 허브 전용 보물 냄새 이벤트/신비한 알 둥지/일일 응가 오브젝트 제어)
  * `js/arcade/`: 아케이드·미니게임 모듈
  * `js/pokemon/`: 포켓몬 축구장(영단어·파닉스) 모듈

### 3.4 확장 서브 앱
* **`myhome/`**: 마이홈 꾸미기·구경 모드 (`myhome/myhome.css`, `myhomeUI.js` 등)
* **`merge-rpg/`**: 수집·합성(머지) RPG 및 3인 자동 전투 (`merge-rpg/css/merge-*.css`, `merge-rpg/js/merge-main.js`, 상세 구조는 `merge-rpg/MERGE_RPG_MAP.md` 참조)
  * 현재 메인 HUD의 `#btn-open-merge-rpg` 버튼은 개방 상태(`is-hidden` 제거됨)입니다.

### 3.5 퀴즈 데이터 (`data/`)
* `data/desert-questions.json`: 사막 던전 기본 상식 문제
* `data/trivia/`: 확장 상식 퀴즈 데이터
* `data/english/`: 영단어·영어 퀴즈 데이터
* `data/source/`: 원본·참고 퀴즈 데이터

---

## 4. 캐시 갱신 체크리스트

코드 수정 후 모바일 기기 반영을 위해 아래 두 곳을 함께 갱신합니다.
1. `sw.js`: `math-world-pwa-v48` → 다음 버전 번호로 증가
2. `index.html`: 수정한 CSS/JS 파일의 `?v=YYYYMMDDx` 쿼리 스트링 갱신
