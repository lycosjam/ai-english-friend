# MERGE_RPG_MAP.md — 올림포스 영웅 합체 v3.0 아키텍처 지도

- **핵심 컨셉:** 5×3(15칸) 단일 화면 3D 기지 + 그리스 신화 2갈래 9단계(18명) 순수 변신 머지 + 전원 출격 자동 전투
- **캐시 버전:** `?v=20261211e`
- **폐지된 v2.5 파일 (삭제 대상):** `js/data/merge-catalog.js`, `js/scene3d/merge-3d-lounge.js`, `js/ui/merge-ui-heroes.js`

## 파일 구조
- `css/merge-themes.css`, `css/merge-layout.css`, `css/merge-components.css` — 테마(`olympus`/`scroll`), `light only`, `.mrg-root` 스코핑, `100dvh`
- `js/data/merge-config.js` — 9단계 `TIERS`, `MERGE_TREES`, `BOARD_SLOTS`(15칸), `RULES`, 1판 부스터 3종, 몬스터 12종
- `js/data/merge-heroes.js` — 그리스 신화 18명 (`apollo_kid`→`theseus`→…→`poseidon` / `icarus`→…→`zeus`)
- `js/core/merge-bridge.js` — `WorldApp.state` 연동 브리지
- `js/core/merge-store.js` — v3 스키마 저장, 일일 무료 6장(접속2·산2·사막1·영어1), 이용시간 타이머
- `js/core/merge-roster.js` — 15칸 소환/이동/교체/즉시합체, 만석 T1 자동합체 + `overflowSlot`, T9 초월(`9+1`)
- `js/core/merge-shop.js` — 50C 추가 소환권(무제한) + 30C 부스터 3종
- `js/core/merge-battle-sim.js` — 최대 15명 자동 전투, 5타 스킬, 5스테이지 보스 첫 클리어 +50C, 전투 후 100% 복귀
- `js/scene3d/merge-3d-env.js`, `merge-3d-fx.js`, `merge-3d-actors.js`, `merge-3d-stage.js` — 3D 전장 및 5×3 격자 드래그
- `js/ui/merge-ui-icons.js`, `merge-ui-hud.js`, `merge-ui-battle.js`, `merge-ui-shop.js`, `merge-ui-summon.js`, `merge-ui-tutorial.js`, `merge-ui-sim.js`
- `js/merge-main.js` — `window.WorldApp.mergeRpg` 진입/종료 컨트롤러
- `index.html`, `balance-sim.html` — 단독 실행 및 30일 자동 밸런스 시뮬레이터
