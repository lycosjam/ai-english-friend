# MERGE_RPG_MAP.md — 신화·삼국지 머지 RPG 초분할 아키텍처 & AI 작업 지도 (v2.1)

> **AI/에이전트 필독:** 기능 수정·밸런스 조정·UI/3D 변경 요청을 받으면 폴더 전체를 스캔하지 말고 **이 표만 보고 해당하는 1~2개 소형 파일만 열어 수정**하세요.

## 1. 절대 제약사항
1. **상위 형제 폴더 수정 금지:** `../math-myth-2/`, `../math-bank-1/`, `../math-bank-2/`, `../poket_eng/` 읽기 전용.
2. **CSS 완전 스코핑 & 다크모드 차단:** 모든 스타일은 `.mrg-root` 하위 `.mrg-` 접두사만 사용하며 `color-scheme: light only`와 `forced-color-adjust: none`을 유지.
3. **모바일 세로모드 원스크린 규칙:** `100dvh`, 전투 탭 외부 스크롤 금지(`.is-battle-mode`), 최소 터치 타겟 `44~54px`, `Pointer Events` 사용.
4. **3D 리소스 안전 원칙:** `CuteChibiHeroRig`는 반드시 `js/scene3d/merge-3d-actors.js`의 안전 래퍼(`dispose()` 분리 + `olympus_3d_unequip_v1` 원복)를 통해 생성.

## 2. 초분할 파일 지도 (수정 목적별 바로가기 · 총 24개 핵심 파일)

| 수정 목적 | 열어야 할 파일 (1개) | 크기 | 역할 요약 |
| :--- | :--- | :---: | :--- |
| 테마 색상 (안1 올림포스 / 안2 두루마리) · 다크모드 차단 | `css/merge-themes.css` | 3.5KB | `[data-theme="olympus"\|"scroll"]` 디자인 토큰, `light only` |
| 화면 골격·다이어트 HUD·3D 전장·춤추는 4탭 도크 | `css/merge-layout.css` | 10KB | 원스크린 전투 로비, 1줄 HUD, 4탭 아이콘 도크 |
| 장난감 입체 버튼·진형 독·카드·모달 스타일 | `css/merge-components.css` | 18.5KB | 대형 출격 버튼, 둥근 진형 슬롯, 일러스트 카드, 모달 |
| EXP·등급 전투력·천장·스킬·스테이지 배율 | `js/data/merge-config.js` | 4.4KB | 확정 밸런스 상수, 진형 좌표, 레벨/스테이지 공식 |
| 36명 영웅 명단·역할·스킬 배정 | `js/data/merge-heroes.js` | 7.7KB | 그리스 18 + 삼국지 18 (`apollo_kid` 포함, `myth-data.js` ID 일치) |
| 장비 가격·강화비·환급률·몬스터 12종 | `js/data/merge-catalog.js` | 5.3KB | 3슬롯×4등급(무기/의상 Lv.5, 투구 고정), `dungeon-monsters.js` 12종 |
| `WorldApp.state` 프로필·캐쉬·음소거 연동 | `js/core/merge-bridge.js` | 3.7KB | 통합/단독 자동 전환 어댑터 |
| 세이브·일일 상한·던전 훅·머지 전용 타이머 | `js/core/merge-store.js` | 12KB | 프로필별 JSON 저장(`math_world_merge_v1_{pid}`), 지연 잠금 |
| 소환 확률·4회차 보정·육성·Lv.5 합성·보호 | `js/core/merge-roster.js` | 11.6KB | 소환·물약/재료 소비(100% EXP 계승)·합성·잠금 필터 |
| 장비 구매·강화·자유 이동·60% 환급·소모품 | `js/core/merge-shop.js` | 5.7KB | 상점·강화·자동장착·판매·1판 부스터 |
| 자동 전투 AI·스킬 3종·보스 강타·스테이지 | `js/core/merge-battle-sim.js` | 15KB | 렌더러 독립 전투 엔진, ±10%·10% 1.5배 대박, 보스 보상 |
| **3D 전장 배경 (신전·폭포·무지개·구름·성곽·깃발)** | `js/scene3d/merge-3d-env.js` | 19.1KB | GLSL 스카이돔, 1024px 룬 바닥, 안1/안2/보스 3D 환경, 크리스탈 발판 |
| 3D 영웅·복셀 몬스터 12종·3D HP바·오라 | `js/scene3d/merge-3d-actors.js` | 12.6KB | `CuteChibiHeroRig` 안전 래퍼 + 12종 복셀 메쉬 |
| 3D 검기 궤적·별빛 스파크·다층 SFX·축포 | `js/scene3d/merge-3d-fx.js` | 11.9KB | Additive 검기 아크, 스파크, 꼬리 투사체, `canvas-confetti` |
| Three.js 3D 아레나 컨트롤러·보스 줌인 카메라 | `js/scene3d/merge-3d-stage.js` | 16.4KB | `vendor/three.module.js` 동적 로드, 세로 구도 전투, 2D 폴백 |
| **3D 영웅 대기실 (드래그&드롭 합성·경험치·짠! 연출)** | `js/scene3d/merge-3d-lounge.js` | 21KB | Pointer Events 3D 드래그 합성·경험치 먹이기, 3D 등장 시네마틱 |
| 컬러 RPG SVG 아이콘 · `MythRPG.art` 일러스트 직결 | `js/ui/merge-ui-icons.js` | 10.2KB | 4탭/역할/재화 컬러 SVG, `renderHeroThumb`·`renderItemThumb` 직결 |
| 다이어트 1줄 HUD · 춤추는 배지 · 부모님 설정 모달 | `js/ui/merge-ui-hud.js` | 4.5KB | 코인·뽑기권·물약 3개 + 톱니바퀴(안1/안2 테마·소리·시간) |
| 단독 QA 치트(장비·풀강·스테이지 점프) & 학습 시뮬 | `js/ui/merge-ui-sim.js` | 8.6KB | 통합 시 자동 숨김, 단독 실행 전용 테스트 패널 |
| 미취학 원스크린 3D 전투 로비 · 대형 `[출격!]` 버튼 | `js/ui/merge-ui-battle.js` | 5.6KB | 스크롤 ZERO 로비, 둥근 진형 독, 보유 시 노출 부스터 방울 |
| 영웅 뽑기 제단 · 점 3개 보너스 · 36종 도감 | `js/ui/merge-ui-summon.js` | 4.3KB | 1회/일괄 뽑기, 동그라미 천장 표시, 시네마틱 |
| 영웅 보관함(★5 별 표시) · 육성 · Lv.5 합체소 | `js/ui/merge-ui-heroes.js` | 14.2KB | 별 5개 레벨, 장비 일러스트, 2단계 확인, 합체 시네마틱 |
| 그림 중심 상점(장비 12종 일러스트) · 강화 · 판매 | `js/ui/merge-ui-shop.js` | 5.9KB | `MythRPG.art` 장비 썸네일, 무기·의상 Lv.5 강화, 60% 환급 |
| 진입/종료 컨트롤러 (`WorldApp.mergeRpg`) | `js/merge-main.js` | 22.6KB | `mount`/`unmount`/`isMounted`/`recordDungeonClear`/`getSummary` |

## 3. 공개 인터페이스 (`window.WorldApp.mergeRpg`)
- `mount({ parentEl, profileId, cashAdapter, muted, onExit })`
- `unmount({ invokeOnExit })`
- `isMounted()` → `boolean`
- `recordDungeonClear('mountain' | 'desert' | 'english_word' | 'english', opts)` → `{ ticketGain, potionGain, englishWordsToday, notes }`
- `getSummary()` → `{ tickets, potions, mergeReadyCount, stage }`

## 4. `localStorage` 키
- 통합 모드: `math_world_merge_v1_{profileId}` (프로필별 완전 분리)
- 단독 모드: `merge_rpg_standalone_v2_{profileId}`
- 테마 저장: `merge_rpg_theme_v1` (`'olympus'` | `'scroll'`)
