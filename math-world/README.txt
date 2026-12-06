[올림포스 3D 수학 월드 · math-world v1 배포 안내]

1. 압축을 풀면 나오는 `math-world` 폴더를 기존 GitHub 저장소(lycosjam/ai-english-friend)의
   루트 폴더 안에 `math-myth-2`, `math-bank-1`, `math-bank-2` 와 나란히 넣어 주세요.

   예시 폴더 구조:
   ai-english-friend/
   ├── math-bank-1/
   ├── math-bank-2/
   ├── math-myth-2/
   └── math-world/       <-- 여기에 압축 해제
       ├── index.html
       ├── css/world.css
       └── js/
           ├── stages.js
           ├── state.js
           ├── world3d.js
           ├── quiz.js
           ├── shop.js
           └── app.js

2. GitHub에 푸시하면 아래 주소로 바로 실행됩니다:
   https://lycosjam.github.io/ai-english-friend/math-world/

3. 주요 기능 요약:
   - 세로모드 최적화 (갤럭시 S25 & ALLDOCUBE iPlay 70 mini Pro)
   - 설정(⚙️)에서 1학년 모드(33단계) ↔ 2학년 모드(54단계, 덧·뺄셈 → 곱셈구구) 전환 및 프로필 분리
   - 초기 영웅: 꼬마 아폴론 / 초기 아이템: 나무 검 1개 (곡괭이 없음, 보유 무기로 채굴)
   - 중앙 무기 슬롯 버튼: 보유한 무기만 빠르게 교체
   - 산 던전(유일 개방): 바위→흙→비석 3단계 채굴, 힌트 없는 순수 연산, 문제당 캐쉬 지급
   - 90% 이상 정답 시 다음 단계 승급(+승급 캐쉬 보너스), 70~80% 유지, 60% 이하 하강
   - 던전 올클리어 시 통합 보상 상자(영웅·무기·투구·의상 전체 풀, 중복 시 정가 100% 캐쉬 환급)
