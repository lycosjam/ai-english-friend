# MERGE_RPG_MAP.md — 영웅 합체 RPG (`merge-rpg`) 구조 지도

> **최종 동기화 기준:** 2026-12-30 (총 31개 코드 파일: CSS 4개 + JS 27개)
> **상위 앱 연동 (`../index.html`):**
> - CSS: `css/merge-themes.css?v=20261219a`, `css/merge-layout.css?v=20261219a`, `css/merge-components.css?v=20261230a`, `css/merge-modals.css?v=20261230a`
> - JS: `js/merge-launcher.js?v=20261228b` (진입 클릭 시 `js/merge-main.js?v=20261230a` 동적 지연 로딩)
> - 상위 PWA 캐시: `../sw.js` (`math-world-pwa-v129`)

---

## 1. 개요 및 진입점

`merge-rpg`는 `math-world` 내부에 통합된 **15칸(5×3) 원스크린 순수 변신 머지 RPG (v3.3)** 및 전원 출격 자동 전투 서브 앱입니다.

* **메인 HUD 진입점:** `../index.html`의 `#btn-open-merge-rpg` 버튼(개방 상태 유지), `#hud-merge-daily-row`, `#hud-play-timer` 연동
* **공개 인터페이스:** `window.WorldApp.mergeRpg` (`../js/app.js` 및 `../js/parent-settings.js` 직결)
* **프로필별 저장 키:** `math_world_merge_v1_{pid}`
* **상위/외부 자산 연동:** `../js/myth-data.js`, `../js/myth-3d.js`, `../js/world/monster-catalog.js` (통합 54종 몬스터: 삼국지·마블·그리스신화 악당 27종 추가), `../vendor/three.module.js`

---

## 2. 디렉터리 구조 (`merge-rpg/`, 총 31개 코드 파일)

### 2.1 스타일 (`css/`, 4개)
* `css/merge-themes.css` (60L): 듀얼 비주얼 테마 및 강제 다크모드 차단
* `css/merge-layout.css` (418L): 15칸 원스크린(`100dvh`) 레이아웃 · 슬림 HUD · 3탭 네비게이션
* `css/merge-components.css` (402L): 스테이지 바 · 부스터 칩 · 소환/출격 독 · 도감 · 상점 컴포넌트
* `css/merge-modals.css` (473L): 모달 내부 레이아웃 · 휴지통 드롭 존 · 유닛 플로팅 팝오버 · 2차 확인 모달

### 2.2 진입 컨트롤러 (`js/`, 2개)
* `js/merge-launcher.js` (120L): 경량 진입 래퍼 (HUD·던전 클리어·타이머 즉시 응답 + 클릭 시 `merge-main.js` 동적 `import()`)
* `js/merge-main.js` (539L): 통합 진입·종료 컨트롤러 퍼사드 (`js/app/` 하위 모듈 조율)

### 2.3 앱 분할 모듈 (`js/app/`, 3개)
* `js/app/merge-shell.js` (203L): UI 셸 마운트 · 탭 전환 · 오버레이 관리
* `js/app/merge-board-actions.js` (330L): 보드 소환 · 드래그/합체 · 상점 · 유닛 액션 핸들러
* `js/app/merge-battle-loop.js` (219L): 자동 전투 진입/종료 · 보상 · 웨이브 진행 루프

### 2.4 코어 로직 (`js/core/`, 5개)
* `js/core/merge-store.js` (614L): 15칸 보드 상태 · 일일 무료 소환권 · 캐쉬·부스터·도감·이용시간 저장소
* `js/core/merge-roster.js` (407L): 소환 · 드래그 이동/교체/합체 변신 · 9단계 초월 · 전투력 계산
* `js/core/merge-battle-sim.js` (559L): 15칸 보드 전원 출격 자동 전투 시뮬레이션 엔진
* `js/core/merge-shop.js` (65L): 추가 소환권 및 1판용 부스터 3종 캐쉬 상점 로직
* `js/core/merge-bridge.js` (113L): `WorldApp.state` 직결 브리지 · 단독 실행 자동 폴백

### 2.5 데이터 (`js/data/`, 2개)
* `js/data/merge-config.js` (190L): 2갈래 9단계 규칙, 부스터 3종, 통합 몬스터 54종 설정
* `js/data/merge-heroes.js` (154L): 그리스 신화 전용 2갈래 9단계(총 18명) 영웅 명단

### 2.6 3D 씬 (`js/scene3d/`, 8개)
* `js/scene3d/merge-3d-stage.js` (564L): Three.js 단일 WebGL 3D 전장 퍼사드 · 자동 전투 루프
* `js/scene3d/merge-3d-pointer.js` (192L): 3D 전장 포인터 드래그/탭 입력 핸들러
* `js/scene3d/merge-2d-fallback.js` (176L): WebGL 미지원/복구 시 2D 폴백 렌더러
* `js/scene3d/merge-3d-actors.js` (439L): 3D 그리스 영웅 래퍼 & 통합 54종 복셀 몬스터 빌더
* `js/scene3d/merge-3d-env.js` (144L): 프로시저럴 3D 아레나 환경 조립 퍼사드
* `js/scene3d/merge-env-props.js` (402L): 3D 아레나 지형 소품 · 5×3 격자 빌더
* `js/scene3d/merge-env-themes.js` (314L): 챕터/테마별 3D 아레나 환경 프리셋
* `js/scene3d/merge-3d-fx.js` (364L): 3D 검기 · 스킬 링 · 데미지 팝 · SFX · 축포 FX

### 2.7 UI (`js/ui/`, 7개)
* `js/ui/merge-ui-battle.js` (279L): 풀스크린 3D 아레나 + 상단 스테이지 바 / 하단 소환·출격 독
* `js/ui/merge-ui-hud.js` (155L): 상단 HUD (`← 나가기`, 타이틀, 재화 칩, 단독 테스트/부모 설정)
* `js/ui/merge-ui-summon.js` (83L): 그리스 신화 18종 영웅 도감 화면
* `js/ui/merge-ui-shop.js` (56L): 캐쉬 상점 UI
* `js/ui/merge-ui-icons.js` (79L): 컬러 RPG SVG 아이콘 세트 및 `MythRPG.art` 연결
* `js/ui/merge-ui-tutorial.js` (25L): 2단계 안내 배너
* `js/ui/merge-ui-sim.js` (97L): 단독 실행 전용 테스트 패널 (통합 모드 자동 숨김)

---

## 3. 수정 시 체크리스트

1. `css/` 또는 `js/` 수정 시 **`../index.html`**의 해당 `?v=` 쿼리를 함께 갱신합니다. (내부 ESM 상대 import에 `?v=`가 있으면 함께 확인)
2. 주요 변경 시 **`../sw.js`**의 `CACHE_NAME`(`math-world-pwa-v129` 기준)을 1단계 올립니다.
3. 모듈 추가·삭제·구조 변경 시 본 문서(`MERGE_RPG_MAP.md`)와 `../MATH_WORLD_MAP.md`를 함께 동기화합니다.