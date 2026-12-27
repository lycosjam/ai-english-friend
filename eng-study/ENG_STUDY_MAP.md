# ENG_STUDY_MAP.md — 독립 영어 학습관 (`eng-study`) 구조 지도

> **최종 동기화 기준:** 2026-12-27 (단독 실행 UI/UX 프리뷰 버전)
> **실행 방법:** `eng-study/index.html` 단독 실행 (`math-world` 미연동)
> **추후 연동 예정:** 테스트 완료 후 `eng-launcher.js` 추가 및 `math-world` HUD/캐쉬/프로필 연결

## 디렉터리 구조 (`eng-study/`)
- `index.html`: 단독 실행 엔트리포인트 (`standalone: true`로 자동 마운트)
- `css/eng-layout.css`: `100dvh` 원스크린 셸, 상단 슬림 헤더, 하단 4탭 바, 강제 라이트 모드
- `css/eng-components.css`: 카드, 챕터 칩, Pack 4단계 노드, 4단계 풀스크린 세션, 인앱 키보드(기본 타일 조합 / QWERTY 전환), 단어장·플래시카드, 복습 칩 보드, 알파벳 쓰기 UI
- `js/eng-main.js`: 단독 UI/UX 라우팅, 탭·세션·플래시카드·팝오버 상태 관리
- `js/ui/eng-ui-icons.js`: 커스텀 SVG 아이콘 세트
- `js/ui/eng-ui-mock.js`: UI 프리뷰용 임시 목업 데이터 (추후 실제 단어 DB 교체 예정)
- `js/ui/eng-ui-roadmap.js`: 탭 1 레벨업 (주제별/파닉스별 필터 + 4단계 Pack 카드)
- `js/ui/eng-ui-session.js`: 4단계 풀스크린 학습 세션 UI 뼈대
- `js/ui/eng-ui-keyboard.js`: 인앱 키보드 UI (기본값: 글자 타일 조합 / QWERTY 전환)
- `js/ui/eng-ui-vocab.js`: 탭 2 단어장 목록 및 플래시카드(뜻 가리기 토글 · 예문 블러)
- `js/ui/eng-ui-review.js`: 탭 3 오답노트 · 즐겨찾기 칩 보드
- `js/ui/eng-ui-trace.js`: 탭 4 대·소문자 알파벳 쓰기 UI 뼈대
