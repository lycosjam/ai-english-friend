# MERGE_RPG_MAP.md — 영웅 합체 RPG (`merge-rpg`) 구조 지도

> **최종 동기화 기준:** 2026-12-14  
> **상위 앱 연동 (`math-world/index.html`):**  
> - CSS: `merge-rpg/css/merge-*.css?v=20261211f`  
> - JS: `merge-rpg/js/merge-main.js?v=20261213i`  
> - 상위 PWA 캐시: `math-world/sw.js` (`math-world-pwa-v41`)

---

## 1. 개요 및 진입점

`merge-rpg`는 `math-world` 내부에 통합된 수집·합성(머지) RPG 및 3인 자동 전투 서브 앱입니다.

* **메인 HUD 진입점:** `math-world/index.html`의 `#btn-open-merge-rpg` 버튼이 개방되어 있으며(`is-hidden` 제거됨), `#hud-merge-daily-row` 및 `#hud-play-timer`와 연동됩니다.
* **v2.5 레거시 정리 완료:** 과거 폐지 대상이었던 구버전(v2.5) 파일들은 정리되었으며, 현재는 `merge-main.js` 및 `merge-*.css` 구조로 통합 운영됩니다.

---

## 2. 디렉터리 구조 (`merge-rpg/`)

* **`css/`**: `merge-*.css` — 머지 보드, 3인 자동 전투 화면, 영웅 카드 및 모달 스타일 (`?v=20261211f`)
* **`js/`**: `merge-main.js` — 머지 RPG 메인 엔트리포인트, 상태 관리, 합성 로직 및 자동 전투 루프 (`?v=20261213i`)

---

## 3. 수정 시 체크리스트

1. `merge-rpg/css/` 또는 `merge-rpg/js/` 수정 시 **`math-world/index.html`**의 해당 `?v=` 쿼리를 함께 갱신합니다.
2. 주요 변경 시 **`math-world/sw.js`**의 `CACHE_NAME` 버전을 1단계 올립니다.