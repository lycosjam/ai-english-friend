# .ai-rules.md — Math World AI 작업 규칙

이 프로젝트(`math-world`)를 수정하거나 기능을 추가할 때 AI 어시스턴트는 아래 규칙을 반드시 준수합니다.

## 1. 작업 전 문서 확인
* 작업 시작 전 `MATH_WORLD_MAP.md`를 먼저 읽고 모듈 구조와 최신 캐시 버전을 파악합니다.
* `merge-rpg/` 관련 작업 시 `merge-rpg/MERGE_RPG_MAP.md`, 마이홈 작업 시 `MYHOME_SPEC.md`를 함께 확인합니다.

## 2. 대용량 데이터 파일 열기 금지 (토큰 절약)
아래 경로의 대용량 JSON/데이터 파일은 명시적 요청이 없는 한 전체 내용을 열거나 출력하지 않습니다. 구조 파악이 필요할 때는 앞부분 몇 줄만 샘플로 확인합니다.
* `data/desert-questions.json`
* `data/trivia/` 하위 파일 전체
* `data/english/` 하위 파일 전체
* `data/source/` 하위 파일 전체

## 3. 형제 폴더 무단 수정 금지
현재 워크스페이스의 형제 폴더는 다음과 같습니다.
* `../math-bank` (통합 수학 문제은행·공용 시각화/코어 모듈)
* `../poket_eng` (포켓몬 영어 단어 학습 웹앱)

`math-world` 작업 중 위 형제 폴더의 파일을 무단으로 수정하지 않습니다. 만약 `../math-bank`의 공용 CSS/JS 수정이 불가피한 경우, 반드시 사용자에게 먼저 알리고 승인을 받은 뒤 작업합니다.

## 4. 캐시 버스팅(Cache Busting) 유지
* `index.html`에서 로드하는 CSS/JS를 수정했다면 해당 태그의 `?v=` 쿼리를 최신 버전으로 올립니다.
* 주요 변경 사항이 있을 때는 `sw.js`의 캐시 버전(`math-world-pwa-v41` 기준)을 1단계 올립니다.

## 5. 기존 기능 및 진입점 보호
* 메인 HUD의 `#btn-open-merge-rpg` 등 개방된 기능 진입점을 임의로 숨기거나(`is-hidden` 추가 등) 비활성화하지 않습니다.
* 2인 프로필 분리 구조(`localStorage` 프로필별 키)와 모바일 세로모드 터치(Pointer Events) 호환성을 깨뜨리지 않습니다.