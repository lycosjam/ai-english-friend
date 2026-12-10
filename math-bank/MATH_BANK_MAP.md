# MATH_BANK_MAP.md — 초등 1~3학년 통합 수학 문제은행 · 학습지 허브 지도 (멀티 가족 지원)

> **AI/에이전트 필독:** 코드 수정·기능 추가 시 전체 폴더를 스캔하지 말고 **이 문서만 먼저 읽은 뒤**, 작업에 직접 필요한 1~2개 파일만 열어 수정하세요. `grades/**` 내부 문제 파일은 문항 내용 수정 요청이 아닌 한 열지 마세요.

---

## 1. 핵심 설계 원칙 & 제약사항

1. **멀티 가족(Multi-Family) & 프라이버시 원칙:**
   - GitHub 정적 코드에는 특정 가족·아이의 실명, 학교명, Gemini API 키를 하드코딩하지 않는다. (기본 프로필 예시는 `아이 1`, `아이 2` 등 중립 문구 사용)
   - 모든 학습·오답·통계·외부연동 설정은 **`/families/{familyId}/...`** 단위로 격리 저장하며, 타 가족 문서는 Firestore Security Rules로 읽기/쓰기를 차단한다.
   - 한 가정 내 부모 2명(엄마·아빠)의 서로 다른 구글 계정이 **6자리 가족 초대 코드**로 같은 `familyId`에 합류할 수 있다.
   - 비로그인 **로컬 체험 모드(Guest)**로도 전체 출제·채점·통계 기능을 사용할 수 있으며, 추후 로그인 시 로컬 데이터를 클라우드 가족 공간으로 병합한다.
2. **부모용 모바일 세로모드(Mobile-First) 최우선:**
   - 하단 4탭(`출제`, `채점·오답`, `통계`, `DB·연동`) 구조, 최소 터치 타겟 `44×44px`, `safe-area-inset` 준수.
   - 인앱 문제 풀기 UI는 메인 탭에 노출하지 않는다 (단원 문제 검수는 4번 `DB·연동` 탭 내 미리보기 모달로만 제공).
3. **연산 + 단원 + 오답 통합 출제:**
   - 연산 드릴과 단원 학습지를 별도 메뉴로 분리하지 않고 `tab-builder.js` 한 화면에서 블록 조합 후 `pdf-sheet.js`로 통합 A4 인쇄(여백 최소화)한다.
4. **`math-world` 하위 호환 유지:**
   - `js/core/drill-bank.js`는 반드시 `math-bank-1` 원본(1학년 13종·2학년 20종·3학년 10종)을 이관하며, `MathBank.drillBank.buildRound()` 시그니처와 기존 33개 `topicId` 이름을 변경·삭제하지 않는다.
   - `js/core/speech.js`는 `MathBank.speech.speak()` 인터페이스를 유지하되, API 키 미설정 가정은 오류 없이 기기 기본 Web Speech API로 폴백한다.
5. **Zero-install GitHub Pages 호환 & 캐시 갱신:**
   - 빌드 도구 없이 Classic Script(IIFE, `window.MathBank`) 기본 구조를 유지한다 (Firebase SDK만 `family-auth.js` / `firebase-sync.js` ESM 모듈로 캡슐화해 `window.MathBank.cloud` 노출).
   - JS/CSS 수정 시 `index.html`의 `?v=` 쿼리와 `sw.js`의 `CACHE_NAME` 버전을 함께 올린다.

---

## 2. 모듈별 역할 지도

| 경로 | 방식 | 1줄 역할 | 상태 |
| :--- | :---: | :--- | :---: |
| `index.html` | HTML | 모바일 4탭 셸, `#app-root`, `#print-root`, 공용 코어 로드 | Step 4 예정 |
| `js/core/curriculum.js` | IIFE | 1~3학년 공용 단원 레지스트리 (`registerUnit`, `registerUnits`, `getUnitsByGrade`) | Step 2 예정 |
| `js/core/drill-bank.js` | IIFE | 1·2·3학년 순수 연산 생성기 (`math-bank-1` 이관, `math-world` 공용) | 이관 완료 |
| `js/core/drill-principle.js` | IIFE | 1·2·3학년 원리·전략 연산 생성기 | 이관 완료 |
| `js/core/engine.js` | IIFE | 1~3학년 공용 단원/변형/오개념 조합·레이아웃 패킹 엔진 | Step 2 개편 |
| `js/core/pdf-sheet.js` | IIFE | 연산+단원+오답 통합 A4 컬러 학습지 + 정답표 조판 엔진 | Step 2 개편 |
| `js/core/grade-loader.js` | IIFE | `grades/manifest.json` 기반 학년별 스크립트 동적 로더 | Step 2 예정 |
| `js/core/interop-api.js` | IIFE | `math-world` 등 외부 웹앱용 멀티 가족 브리지 API | Step 2 예정 |
| `js/data/firebase-config.js` | IIFE | Firebase 공개 설정 + 신규 가족 생성 초대 정책 | Step 3 예정 |
| `js/data/family-auth.js` | ESM→Global | 구글 로그인, 가족 공간 생성/초대코드 합류, 게스트→클라우드 병합 | Step 3 예정 |
| `js/data/firebase-sync.js` | ESM→Global | `families/{familyId}` 기준 Firestore 실시간 동기화 + 오프라인 큐 | Step 3 예정 |
| `js/data/state.js` | IIFE | 동적 아이 목록(1~N명), 기기 설정, 회차 이력, 오답노트 로컬 캐시 | Step 3 예정 |
| `js/data/stats-engine.js` | IIFE | 연산 유형별 / 단원·회차·난이도별 / 기간별(일·주·월) 통계 표 계산기 | Step 3 예정 |
| `js/data/drive-backup.js` | IIFE | 각 가정용 JSON/CSV 백업 내보내기·복원 | Step 3 예정 |
| `js/ui/app-shell.js` | IIFE | 상단 아이/학년 스위처, 가족 동기화 배지, 하단 4탭 라우터 | Step 4 예정 |
| `js/ui/onboarding-modal.js` | IIFE | 첫 실행 가이드(체험 시작 / 새 가족 만들기 / 초대코드로 합류) | Step 4 예정 |
| `js/ui/tab-builder.js` | IIFE | 1탭: 빠른 레시피 + 연산/단원/오답 통합 장바구니 + 고정 액션바 | Step 4 예정 |
| `js/ui/tab-grading.js` | IIFE | 2탭: 인쇄 회차 목록, 원터치 `O/△/✕` 채점, 오답 필터·재출제 | Step 4 예정 |
| `js/ui/tab-stats.js` | IIFE | 3탭: 연산 유형별 / 단원·회차·난이도별 / 기간별 흐름 표 UI | Step 4 예정 |
| `js/ui/tab-bank-admin.js` | IIFE | 4탭: 단원 문제 검수, 난이도(`Lv1~4`)·외부연동(`enabled`) 오버라이드 | Step 4 예정 |
| `js/ui/sheet-preview-modal.js` | IIFE | 모바일 A4 미리보기, 개별 슬롯 리롤/잠금, `window.print()` | Step 4 예정 |
| `js/ui/settings-modal.js` | IIFE | 아이 추가/편집, 가족 초대코드 발급/합류, 기기 여백 보정, 백업 | Step 4 예정 |

---

## 3. 저장소 규약 (멀티 가족 격리 · 로컬 캐시 + Firestore)

### 3.1 `localStorage` 키
- `mathbank_hub_family_id`: 현재 접속 가족 ID (`local_guest` | Firestore `familyId`)
- `mathbank_hub_active_child`: 현재 선택 아이 ID (`p1`, `p2`, `p3`...)
- `mathbank_hub_device_id`: 기기 고유 UUID
- `mathbank_hub_cache_v1_{familyId}`: 가족별 오프라인 캐시
- `mathbank_hub_pending_queue_{familyId}`: 가족별 오프라인 쓰기 큐
- `mathbank_live_tts_v1`: 기기별 선택적 TTS 설정 (미설정 시 브라우저 기본 TTS 폴백)

### 3.2 Firestore 컬렉션 (`/families/{familyId}/...`)
- `/system/inviteCodes/{appInviteCode}`: 신규 가족 공간 생성용 초대 코드
- `/users/{uid}`: `{ email, displayName, familyId, role, joinedAt }`
- `/families/{familyId}`: `{ name, memberUids, joinCode, joinCodeExpiresAt, createdAt }`
  - `devices/{deviceId}`, `children/{childId}`, `sheets/{sheetId}`, `wrongNotes/{childId}__{noteKey}`, `solveEvents/{eventId}`, `statsRollup/{childId}_{YYYYMM}`, `interopConfig/default`
