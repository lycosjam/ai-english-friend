# MATH_BANK_MAP.md — 초등 1~3학년 통합 수학 문제은행 · 학습지 허브 지도 (멀티 가족 지원)

> **최종 동기화 기준:** 2027-01-01
> **PWA 캐시 버전 (`sw.js`):** `math-bank-hub-v119`
> **`index.html` 정적 리소스 쿼리:** 기준 `?v=20261219a` · 최대 `?v=20270101c` (`tab-inapp.js` `20270101c` · `drill-bank.js`·`tab-builder.js` `20270101b` · `state.js`·`interop-api.js`·`settings-modal.js`·`tab-bank-admin.js`·`sheet-builder.css`·`stats-table.css` `20270101a` · `pdf-sheet.js`·`app-shell.js`·`sheet-preview-modal.js`·`tab-grading.js`·`tab-stats.js` `20261231g` · `math-world/index.html` 공용 `drill-bank.js` 동시 갱신 및 `math-world/sw.js` `v137`)
>
> **AI/에이전트 필독:** 코드 수정·기능 추가 시 전체 폴더를 스캔하지 말고 **이 문서만 먼저 읽은 뒤**, 작업에 직접 필요한 1~2개 파일만 열어 수정하세요. `grades/**` 내부 문제 파일은 문항 내용 수정 요청이 아닌 한 열지 마세요.
> 대형 파일(`js/core/drill-principle.js` 2,189L, `js/data/state.js` 2,104L, `js/core/engine.js` 1,548L, `qa-gallery.html` 1,511L, `js/ui/tab-inapp.js` 1,389L, `js/core/visuals.js` 1,307L)은 전체 읽기 대신 검색·범위 조회를 우선하세요.

---

## 1. 핵심 설계 원칙 & 제약사항

1. **멀티 가족(Multi-Family) & 프라이버시 원칙:**
   - GitHub 정적 코드에는 특정 가족·아이의 실명, 학교명, Gemini API 키를 하드코딩하지 않는다. (기본 프로필 예시는 `아이 1`, `아이 2` 등 중립 문구 사용)
   - 모든 학습·오답·통계·외부연동 설정은 **`/families/{familyId}/...`** 단위로 격리 저장하며, 타 가족 문서는 Firestore Security Rules로 읽기/쓰기를 차단한다.
   - 한 가정 내 부모 2명(엄마·아빠)의 서로 다른 구글 계정이 **6자리 가족 초대 코드**로 같은 `familyId`에 합류할 수 있다.
   - 비로그인 **로컬 체험 모드(Guest)**로도 전체 출제·인앱풀기·채점·통계 기능을 사용할 수 있으며, 추후 로그인 시 로컬 데이터를 클라우드 가족 공간으로 병합한다.
2. **부모·아이 겸용 모바일 우선 5탭 구조 (Mobile-First):**
   - 하단 **5탭**(`출제`, `인앱풀기`, `채점·오답`, `통계`, `수학월드`) 구조, 최소 터치 타겟 `44×44px`, `safe-area-inset` 준수.
   - 2번 `인앱풀기` 탭(`js/ui/tab-inapp.js`)은 출제 탭 설정과 즉시 연동되는 전체화면 세로/가로 반응형 풀이 및 중도 저장 UI를 제공한다.
   - 5번 `수학월드` 탭(`js/ui/tab-bank-admin.js`)은 `[산 던전 연산 | 단원 범위]` 2분할 탭 구조로 아이별 `math-world` 출제 설정 및 토글형 문항 검수를 제공한다.
3. **연산(순수 + 원리·전략) + 단원 + 오답 통합 출제:**
   - 연산 드릴과 단원 학습지를 별도 메뉴로 분리하지 않고 `js/ui/tab-builder.js` 한 화면에서 블록 조합 후 `js/core/pdf-sheet.js`로 통합 A4 컬러 인쇄(여백 최소화 · 순수 연산 열 수 `auto`/`2`/`3` 선택 지원)하거나 `js/ui/tab-inapp.js`로 즉시 인앱 풀기까지 연결한다.
   - 학습 프리셋은 기본 3종(`연산` · `연산+단원` · `단원`)으로 구성되며, 편집창과 출제·수학월드 화면 모두에서 4줄 슬림 `Lv.1~4` 난이도별 문항 수를 직접 수정·저장할 수 있다. (사용자의 식 형태·열 수·PDF 세부 옵션은 유지)
4. **`math-world` 공용 자산 하위 호환 유지:**
   - `../math-world/index.html`이 직접 로드하는 **공용 CSS 4종**(`css/visuals-base.css`, `css/visuals-var.css`, `css/visuals-drill.css`, `css/problem-card.css`)과 **공용 JS 19종**(`js/core/korean.js`, `js/core/sound.js`, `js/core/prng.js`, `js/core/curriculum.js`, `js/core/bank-helpers.js`, `js/core/visual-objects.js`, `js/core/visuals.js`, `js/core/visuals-var.js`, `js/core/visuals-drill.js`, `js/core/problem-card.js`, `js/core/drill-bank.js`, `js/core/engine.js`, `js/core/grade-loader.js`, `js/core/speech.js`, `js/core/interop-api.js`, `js/data/firebase-config.js`, `js/data/state.js`, `js/data/family-auth.js`, `js/data/firebase-sync.js`) 수정 시 `math-world` 호환성과 양쪽 `index.html`의 `?v=` 동시 갱신이 필수다.
   - `js/core/drill-bank.js`는 `MathBank.drillBank.buildRound()` 시그니처와 기존 33개 `topicId` 이름을 변경·삭제하지 않는다.
   - `js/core/speech.js`는 `MathBank.speech.speak()` 인터페이스를 유지하되, API 키 미설정 가정은 오류 없이 기기 기본 Web Speech API로 폴백한다.
5. **Zero-install GitHub Pages 호환 & 캐시·문서 갱신:**
   - 빌드 도구 없이 Classic Script(IIFE, `window.MathBank`) 기본 구조를 유지한다 (Firebase SDK만 `js/data/family-auth.js` / `js/data/firebase-sync.js` ESM 모듈로 캡슐화해 `window.MathBank.cloud` 노출).
   - JS/CSS 수정 시 `index.html`의 `?v=` 쿼리와 `sw.js`의 `CACHE_NAME` 버전을 함께 올리고, 모듈 추가·삭제·구조 변경 시 본 지도 문서를 함께 업데이트한다.

---

## 2. 모듈별 역할 지도

### 2.1 루트 · 설정 · 검수
| 경로 | 방식 | 1줄 역할 | 상태 |
| :--- | :---: | :--- | :---: |
| `index.html` | HTML | 모바일 5탭 셸, `#app-root`, `#print-root`, `#modal-root`, 공용 코어 로드 | 운영 중 |
| `sw.js` | SW | PWA 서비스 워커 (`CACHE_NAME = 'math-bank-hub-v119'`) | 운영 중 |
| `manifest.webmanifest` | JSON | PWA 웹앱 매니페스트 | 운영 중 |
| `firestore.rules` | Rules | 멀티 가족(`/families/{familyId}`) 격리 Firestore 보안 규칙 | 운영 중 |
| `qa-gallery.html` | HTML | 도판·문항 QA 검수 갤러리 (1,511L, 대형 파일 주의) | 운영 중 |
| `../scripts/audit-bank.js` | Node | CLI 범용 문제은행 전수 감사 스크립트 (8대 항목, 0 FAIL 기준) | 운영 중 |
| `../.agent/workflows/unit-audit-fix.md` | MD | 단원 검수·개편 2-Gate 반복 워크플로우 | 운영 중 |
| `icon.svg` | SVG | 앱 아이콘 | 운영 중 |
| `.antigravityignore` | Config | 대용량 문제 데이터·도판·형제 앱 제외 규칙 | 운영 중 |
| `grades/manifest.json` | JSON | 학년별 스크립트 동적 로드 매니페스트 (1·2학년 `ready: true`, 3학년 `ready: false`) | 운영 중 |

### 2.2 공용 코어 (`js/core/`, 23개)
| 경로 | 방식 | 1줄 역할 | 상태 |
| :--- | :---: | :--- | :---: |
| `js/core/korean.js` | IIFE | 한국어 수 읽기(한자어·고유어·서수) & 조사 자동 보정 엔진 (`이에요/예요` 포함 `fixQuestion`) | 공용 |
| `js/core/sound.js` | IIFE | Web Audio API 합성 효과음 + 콘페티 | 공용 |
| `js/core/prng.js` | IIFE | 시드(Seed) 기반 의사난수 생성기 (Mulberry32) | 공용 |
| `js/core/speech.js` | IIFE | **통합 TTS 총괄 엔진** (Gemini Live 단일 WebSocket · IndexedDB 캐시(400개 LRU·구 `v1` 자동정리) · 한·영/수학/분수/나머지 정규화 · 영어 빈칸 무음 휴지 · 기기 폴백) | 공용 |
| `js/core/curriculum.js` | IIFE | 1~3학년 통합 단원 레지스트리 & 5단계 학습 프리셋(`STAGE_PROFILES`)·난이도 배분 유틸 | 공용 |
| `js/core/bank-helpers.js` | IIFE | 초등 1·2학년 변형·오개념 문제은행 공통 헬퍼 | 공용 |
| `js/core/visual-objects.js` | IIFE | 초등 1~2학년 사물 에셋 70종 카탈로그 (`../stickers/*.webp` 읽기 전용 연동 + SVG 폴백) | 공용 |
| `js/core/visuals.js` | IIFE | 인앱 & A4 컬러 인쇄 공용 벡터 SVG 도판 렌더러 (`vertical-steps`·`long-division`·`c1` 동전·`number-bond-box`·`rel-pair`·1·2학년 세로셈 점선 격자·올림/내림 보조행 `computeVerticalMarks` 포함, 대형 파일 주의) | 공용 |
| `js/core/visuals-var.js` | IIFE | 변형·오개념·응용심화 확장 SVG 도판 14종 | 공용 |
| `js/core/visuals-measure.js` | IIFE | 길이·측정·시각 확장 도판 플러그인 5종 (`string-compare`, `tape-split-calc`, `estimate-ref-bar`, `clock-minute-ring`, `time-strip-bar`) | 공용 |
| `js/core/visuals-place.js` | IIFE | 수·자릿값 확장 도판 플러그인 5종 (`base10-color-sheet`, `number-grid-chart`, `place-cards-overlap`, `near-hundred-bar`, `ineq-card-slots`) | 공용 |
| `js/core/visuals-shape.js` | IIFE | 도형·칠교·쌓기나무·규칙 확장 도판 플러그인 7종 (`shape-draw-pad`, `shape-split-cut`, `tangram-combo`, `cube-labeled-pos`, `pattern-bracelet-spiral`, `pattern-draw-strip`, `rule-table-custom`) | 공용 |
| `js/core/visuals-calc.js` | IIFE | 덧셈·뺄셈 전략·세 수·오류 고치기 확장 도판 플러그인 3종 (`calc-strategy-box`, `three-step-bridge`, `calc-error-fix`) | 공용 |
| `js/core/visuals-classify.js` | IIFE | 분류하기·표·그래프 확장 도판 플러그인 7종 (`classify-boxes`, `classify-tagged-cards`, `tally-table`, `jogakbo-patch`, `mark-graph`, `named-survey-grid`, `weather-month-grid`) | 공용 |
| `js/core/visuals-mul.js` | IIFE | 곱셈·곱셈구구·묶어 세기 확장 도판 플러그인 6종 (`mul-grid-array`, `mul-unequal-groups`, `mul-bar-ratio`, `mul-block-shape`, `mul-circle-pattern`, `mul-score-target`) | 공용 |
| `js/core/visuals-drill.js` | IIFE | 원리·전략 연산 드릴 전용 SVG 도판 11종 | 공용 |
| `js/core/problem-card.js` | IIFE | PDF·인앱풀기·산 던전 공용 문제 카드, `calc-steps`/`div-rem` + 신규 5종(`decimal`·`multi-slot`·`fraction`·`chip-pad`·`equation`) 검증, 자동 크기 맞춤 | 공용 |
| `js/core/drill-bank.js` | IIFE | 1·2·3학년 순수 연산 드릴 생성기 (총 85종: 1학년 22 · 2학년 26(2-1 덧셈·뺄셈·혼합 → 2-2 곱셈구구 단계별 정렬) · 3학년 37 / `buildExampleForRound`·최대 24문항·`MathBank.ko.fixQuestion` 자동 조사 교정) | 공용 |
| `js/core/scratchpad.js` | IIFE | `perfect-freehand` 기반 전체 패인 반투명 수학 연습장 오버레이 + 상단 도킹 1줄 툴바(`🔊` 다시 듣기 포함, `css/scratchpad.css`, 손가락/펜·모눈·획 지우개) | 공용 |
| `vendor/perfect-freehand.js` | IIFE | `perfect-freehand@1.2.3` 로컬 오프라인 번들 (MIT, 5KB) | 공용 |
| `js/core/drill-principle.js` | IIFE | 1·2·3학년 원리·전략 연산 드릴 생성기 (2,189L, 대형 파일 주의) | 운영 중 |
| `js/core/engine.js` | IIFE | 1~3학년 단원/변형/오개념 조합·`paperOnly` 판별·패밀리 중복 방지·도판 패킹 엔진 (대형 파일 주의) | 공용 |
| `js/core/pdf-sheet.js` | IIFE | 연산+단원+오답 통합 A4 컬러 학습지 + 정답표 조판 엔진 (순수 연산 열 수 `drillCols`: `auto`/`2`/`3` 선택 · 24문항 스마트 다열 · 상단 파란 예시 풀이 · 동일 배치 과정 정답지 · `inputType` 5종 · 차시 인라인 개념카드 · `paper-match` 지원) | 운영 중 |
| `js/core/grade-loader.js` | IIFE | `grades/manifest.json` 기반 학년별 스크립트 동적 지연 로더 | 공용 |
| `js/core/interop-api.js` | IIFE | 외부 웹앱(`math-world` 등) 아이별 통합 브리지 API (`unitLevelCounts` 난이도별 직접 출제 · 단원/차시별 모바일 보유 수 `byLevel`/`activePoolByLevel` 제공) | 공용 |

### 2.3 데이터 · 동기화 (`js/data/`, 6개)
| 경로 | 방식 | 1줄 역할 | 상태 |
| :--- | :---: | :--- | :---: |
| `js/data/firebase-config.js` | IIFE | Firebase 공개 웹 설정 + 신규 가족 생성 초대 정책 | 공용 |
| `js/data/state.js` | IIFE | 멀티 가족 로컬 캐시·아이 프로필·기본 프리셋 3종(`연산`/`연산+단원`/`단원`)·산 던전 `unitLevelCounts`·회차 채점·오답 상태 머신 (2,223L, 대형 파일 주의) | 공용 |
| `js/data/stats-engine.js` | IIFE | 종이/인앱/수학월드 통합 연산·단원·기간별 통계 집계 엔진 | 운영 중 |
| `js/data/drive-backup.js` | IIFE | 가족별 JSON 백업/복원 & 통계 CSV 내보내기 | 운영 중 |
| `js/data/family-auth.js` | ESM→Global | 구글 로그인, 가족 공간 생성/6자리 초대코드 합류, 게스트 병합 | 공용 |
| `js/data/firebase-sync.js` | ESM→Global | `families/{familyId}` Firestore 실시간 동기화 + 오프라인 큐 | 공용 |

### 2.4 UI 계층 (`js/ui/`, 9개)
| 경로 | 방식 | 1줄 역할 | 상태 |
| :--- | :---: | :--- | :---: |
| `js/ui/app-shell.js` | IIFE | 상단 아이/학년 스위처, 가족 동기화 배지(클라우드 시 설정 가족탭 직결), 하단 5탭(`출제`·`인앱풀기`·`채점·오답`·`통계`·`수학월드`), History API 뒤로가기 | 운영 중 |
| `js/ui/onboarding-modal.js` | IIFE | 첫 실행 가이드 (체험 시작 / 새 가족 만들기 / 6자리 배우자 합류) | 운영 중 |
| `js/ui/settings-modal.js` | IIFE | 3탭 설정 모달(`가족·아이` / `기기·음성` / `백업·관리`) + 경량 프리셋 전용 모달(`openRecipeModal` · 기본 3종 + 4줄 `Lv.1~4` 직접 수정 + 현재 구성 저장) | 운영 중 |
| `js/ui/sheet-preview-modal.js` | IIFE | 1:1 A4 미리보기, 제목 수정, 선택형 문항 편집, `drillCols` 전달, `window.print()` | 운영 중 |
| `js/ui/tab-builder.js` | IIFE | 1탭 `출제`: 프리셋 3종(`+ 현재 저장`), 연산(선택 유형 기반 인쇄·배치 옵션 조건부 노출 · `drillCols` 자동/2열/3열 + 원리·전략), 단원 1줄 아코디언 + 상단 취소 바 + 4줄 `Lv.1~4` 직접 설정, 오답 통합 빌더 | 운영 중 |
| `js/ui/tab-inapp.js` | IIFE | 2탭 `인앱풀기`: 출제 탭 설정 연동 세로/가로 전체화면 풀이·세로 나눗셈/두×두 기본 바로 답 입력(`🧩 단계 빈칸` 선택 토글)·신규 `inputType` 5종·중도 저장 (대형 파일 주의) | 운영 중 |
| `js/ui/tab-grading.js` | IIFE | 3탭 `채점·오답`: 회차 목록, 원터치 채점, 오답노트 2줄 압축 필터(출처 칩 + 상태/정렬 셀렉트)·선택 재출제 | 운영 중 |
| `js/ui/tab-stats.js` | IIFE | 4탭 `통계`: 한눈에 요약 대시보드 · 단원/연산 2분할 상세 표(오개념 요약 행 통합) · 학습 기록 | 운영 중 |
| `js/ui/tab-bank-admin.js` | IIFE | 5탭 `수학월드`: 10문항 비율 프리셋(`10+0`/`7+3`/`5+5`/`0+10`), `[산 던전 연산 | 단원·난이도]` 2분할 탭, 단원 1줄 아코디언 + 상단 취소 바 + 4줄 `Lv.1~4` 직접 설정(연산=10−단원 자동 연동), `🔍 검수` 토글 | 운영 중 |

### 2.5 스타일 (`css/`, 11개)
* **공용 (`../math-world/index.html` 참조):** `css/visuals-base.css`, `css/visuals-var.css`, `css/visuals-drill.css`, `css/problem-card.css`
* **앱 전용:** `css/ui-tokens.css`, `css/app-mobile.css`, `css/sheet-builder.css`, `css/sheet-v3.css`, `css/stats-table.css`, `css/inapp-solve.css`, `css/print.css`

### 2.6 학년별 문제 데이터 (`grades/`)
* **`grades/g1/`**: `visuals-g1.js`, `bank-1-1-u1~u5.js`, `bank-1-1-u2-fix.js`, `bank-1-2-u1~u6.js`, `variants/` (22개)
* **`grades/g2/`**: `curriculum-g2.js`, `bank-2-1-u1~u6.js` + `bank-2-1-u1~u6-lv34.js`, `bank-2-2-u1~u6.js` + `bank-2-2-u1~u6-lv34.js` (전 12단원 `lv34` 분리 완료), `variants/` (24개) — `2-1` (6단원 43차시 425종: u1 7/76, u2 7/67, u3 10/81, u4 7/70, u5 5/62, u6 7/69) · `2-2` (6단원 45차시 503종: u1 7/75, u2 10/86, u3 7/88, u4 8/96, u5 6/80, u6 7/78) · 총 928종
* **`grades/g3/`**: 확장 대기 (`variants/.gitkeep`)

---

## 3. 저장소 규약 (멀티 가족 격리 · 로컬 캐시 + Firestore)

### 3.1 `localStorage` 키
- `mathbank_hub_family_id`: 현재 접속 가족 ID (`local_guest` | Firestore `familyId`)
- `mathbank_hub_active_child`: 현재 선택 아이 ID (`p1`, `p2`, `p3`...)
- `mathbank_hub_device_id`: 기기 고유 UUID
- `mathbank_hub_cache_v1_{familyId}`: 가족별 오프라인 캐시
- `mathbank_hub_pending_queue_{familyId}`: 가족별 오프라인 쓰기 큐
- `mathbank_hub_ui_state_v1`: 앱 UI 상태(활성 탭 등) 영속화
- `mathbank_live_tts_v1`: 기기별 선택적 TTS 설정 (미설정 시 브라우저 기본 TTS 폴백)

### 3.2 Firestore 컬렉션 (`firestore.rules` 기준)
- `/appInvites/{inviteCode}`: 운영자 발급 신규 가족 생성용 초대 코드 (단건 `get`만 허용, `list`/`write` 차단)
- `/users/{uid}`: 사용자-가족 매핑 (본인 문서만 읽기/쓰기)
- `/joinCodes/{code}`: 6자리 배우자 합류 코드 인덱스 (단건 `get`만 허용, `list` 차단)
- `/families/{familyId}`: 가족 공간 루트 문서 (`ownerUid`, `memberUids`, `joinCode`, `joinCodeExpiresAt`, `inviteCode`)
  - `devices/{deviceId}`, `children/{childId}`, `sheets/{sheetId}`, `wrongNotes/{childId}__{noteKey}`, `solveEvents/{eventId}`, `statsRollup/{childId}_{YYYYMM}`, `interopConfig/default`
  - `worldSaves/{profileId}`, `worldSaves/{profileId}_prev` (`math-world` 수동 클라우드 백업 및 1세대 직전 백업)
