[올림포스 3D 수학 월드 · math-world 안내]

1. 저장소 구성 (과거 math-bank-1 / math-bank-2 / math-myth-2 폐지 완료)
   - math-world/  : 3D 수학 월드 메인 PWA (신화·마블 3D 자산 자체 내장)
   - ../math-bank/: 초등 1~3학년 통합 수학 문제은행·도판·TTS·멀티 가족 Firebase 동기화 공용 자산
   - ../poket_eng/: 포켓몬·영단어·파닉스 빈칸 로직 읽기 전용 참조 (수정 금지)

2. 주요 기능 구성
   - 산 던전(연산·단원 맞춤 출제 & 타임어택) / 사막 던전(상식·영단어 퀴즈)
   - 포켓몬 축구장(영단어·파닉스 턴제 배틀) & 3D 도감 & 3D 라이브 클로즈업 돌봄
   - 포켓몬 야외 놀이터 (독립 모듈: js/world/map-playground.js, 최대 3마리 자율 놀이)
   - 신전 게임장 5종 아케이드 미니게임 (js/arcade/*)
   - 마이홈 꾸미기 & 구경 모드 (myhome/, 독립 모듈)
   - 영웅 합체 RPG (merge-rpg/, 15칸 보드 2갈래 9단계 변신 & 자동 전투)
   - 크리스마스 허브 테마 & 산타 확정 선물상자 이벤트 (js/christmas-event.js)
   - 부모 설정 (아이 프로필 전환·출제 설정·플레이 시간·TTS·Firestore 수동 백업/복원)

3. 작업 참고 문서
   - 전체 구조 지도 : MATH_WORLD_MAP.md
   - AI 작업 규칙   : .ai-rules.md
   - 마이홈 명세    : MYHOME_SPEC.md
   - 영웅 합체 RPG  : merge-rpg/MERGE_RPG_MAP.md
   - 문제은행 지도  : ../math-bank/MATH_BANK_MAP.md
