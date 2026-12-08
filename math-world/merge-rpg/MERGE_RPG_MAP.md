# MERGE_RPG_MAP.md — 신화·삼국지 머지 RPG 초분할 아키텍처 & AI 작업 지도

> **AI/에이전트 필독:** 기능 수정·밸런스 조정·UI 변경 요청을 받으면 폴더 전체를 읽지 말고 **이 표만 보고 해당하는 1~2개 소형 파일만 열어 수정**하세요.

## 1. 절대 제약사항
1. **상위 형제 폴더 수정 금지:** `../math-myth-2/`, `../math-bank-1/`, `../math-bank-2/`, `../poket_eng/` 읽기 전용.
2. **CSS 완전 스코핑:** 모든 스타일은 `.mrg-root` 하위 `.mrg-` 접두사만 사용 (`math-world` 전역 CSS 오염 금지).
3. **모바일 세로모드 규칙:** `100dvh`, 외부 스크롤 금지, 최소 터치 타겟 `44~48px`, `Pointer Events` 사용.
4. **3D 리소스 안전 원칙:** `CuteChibiHeroRig`는 반드시 `js/scene3d/merge-3d-actors.js`의 안전 래퍼(`dispose()` 분리 + `olympus_3d_unequip_v1` 원복)를 통해 생성.

## 2. 초분할 파일 지도 (수정 목적별 바로가기)

| 수정 목적 | 열어야 할 파일 (1개) | 크기 | 역할 요약 |
| :--- | :--- | :---: | :--- |
| 테마 색상 (안1 올림포스 / 안2 두루마리) | `css/merge-themes.css` | 3KB | `[data-theme="olympus"\|"scroll"]` 디자인 토큰 |
| 화면 골격·HUD·3D 전장 크기·하단 도크 | `css/merge-layout.css` | 8KB | 세로모드 오버레이 셸, HUD, 3D 컨테이너, 토스트 |
| 버튼·카드·리본·모달 스타일 | `css/merge-components.css` | 17KB | 입체 게임 버튼, 영웅/소환/상점 카드, 모달 |
| EXP·등급 전투력·천장·스킬·스테이지 배율 | `js/data/merge-config.js` | 4KB | 확정 밸런스 상수, 진형 좌표, 레벨/스테이지 공식 |
| 36명 영웅 명단·역할·스킬 배정 | `js/data/merge-heroes.js` | 8KB | 그리스 18 + 삼국지 18 (`apollo_kid` 포함, `myth-data.js` ID 일치) |
| 장비 가격·강화비·환급률·몬스터 12종 | `js/data/merge-catalog.js` | 5KB | 3슬롯×4등급(무기/의상 Lv.5, 투구 고정), `dungeon-monsters.js` 12종 |
| `WorldApp.state` 프로필·캐쉬·음소거 연동 | `js/core/merge-bridge.js` | 4KB | 통합/단독 자동 전환 어댑터 |
| 세이브·일일 상한·던전 훅·머지 전용 타이머 | `js/core/merge-store.js` | 12KB | 프로필별 JSON 저장(`math_world_merge_v1_{pid}`), 지연 잠금 |
| 소환 확률·4회차 보정·육성·Lv.5 합성·보호 | `js/core/merge-roster.js` | 12KB | 소환·물약/재료 소비(100% EXP 계승)·합성·잠금 필터 |
| 장비 구매·강화·자유 이동·60% 환급·소모품 | `js/core/merge-shop.js` | 6KB | 상점·강화·자동장착·판매·1판 부스터 |
| 자동 전투 AI·스킬 3종·보스 강타·스테이지 | `js/core/merge-battle-sim.js` | 15KB | 렌더러 독립 전투 엔진, ±10%·10% 1.5배 대박, 보스 보상 |
| 3D 영웅·복셀 몬스터 12종·3D HP바·오라 | `js/scene3d/merge-3d-actors.js` | 13KB | `CuteChibiHeroRig` 안전 래퍼 + 12종 복셀 메쉬 |
| 3D 투사체·링 이펙트·데미지 팝업·효과음 | `js/scene3d/merge-3d-fx.js` | 6KB | GSAP 데미지 팝업, 화면 흔들림, Web Audio SFX |
| Three.js 3D 아레나·안1/안2 배경·발판 탭 | `js/scene3d/merge-3d-stage.js` | 18KB | `vendor/three.module.js` 동적 로드 + 단독 2D 자동 폴백 |
| SVG 아이콘 · 36명 치비 초상화 | `js/ui/merge-ui-icons.js` | 4KB | 이모지 없는 게임형 벡터 아이콘 |
| 상단 HUD · 하단 배지 · 보호자 시간 모달 | `js/ui/merge-ui-hud.js` | 5KB | `[◀ 모험 지도]`, 테마 전환, 타이머, 알림 배지 |
| 단독 테스트용 가상 학습 시뮬레이터 | `js/ui/merge-ui-sim.js` | 5KB | 통합 모드에서는 자동 숨김 |
| 3D 전투 로비 · 진형 · 결과 모달 | `js/ui/merge-ui-battle.js` | 6KB | 안 A 로비, 부스터 선택, 승패 모달 |
| 영웅 소환 제단 · 36종 도감 · 시네마틱 | `js/ui/merge-ui-summon.js` | 4KB | 1회/일괄 소환, 천장 표시, 도감 |
| 영웅 보관함 · 상세 · 재료 먹이기 · 합체소 | `js/ui/merge-ui-heroes.js` | 14KB | Lv.5 합체, 2단계 확인 팝업, 합체 시네마틱 |
| 장비 상점 · 보관함 · 강화 · 판매 | `js/ui/merge-ui-shop.js` | 5KB | 무기·의상 강화, 60% 환급, 전설 판매 확인 |
| 진입/종료 컨트롤러 (`WorldApp.mergeRpg`) | `js/merge-main.js` | 22KB | `mount`/`unmount`/`isMounted`/`recordDungeonClear`/`getSummary` |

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
