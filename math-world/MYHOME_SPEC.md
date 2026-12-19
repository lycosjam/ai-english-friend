# MYHOME_SPEC.md — Math World 마이홈 시스템 명세

> **최종 동기화 기준:** 2026-12-19
> **관련 문서:** `MATH_WORLD_MAP.md`, `.ai-rules.md`

---

## 1. 작업 원칙 및 보호 범위

* 마이홈 관련 파일은 `myhome/` 하위에 격리하여 관리합니다.
* 포켓몬 야외 놀이터(`js/world/map-playground.js`, `js/world/playground-*.js`)는 마이홈과 **완전 독립 모듈**입니다.
* 형제 폴더(`../math-bank/`, `../poket_eng/`)의 파일은 무단 수정하지 않습니다. (과거 `math-bank-1/2`, `math-myth-2` 경로는 폐지됨)
* 모바일 세로모드 터치(Pointer Events) 및 프로필별 분리 구조를 항상 유지합니다.

---

## 2. 파일 구조 (`myhome/`, 7개)

| 파일 | 줄 수 | 역할 |
| :--- | :---: | :--- |
| `myhome/myhome.css` | 532L | 마이홈 세로모드 오버레이 UI 전용 스타일 시트 |
| `myhome/myhomeCatalog.js` | 474L | 1차 가구 20종 · 기본 무료 벽지/바닥재 2종 · 방 확장 3단계 카탈로그 |
| `myhome/myhomeStore.js` | 641L | 마이홈 상태 · 세이브(`math_world_myhome_v2_{pid}`) · 배치 검증 스토어 |
| `myhome/myhomeMeshes.js` | 848L | 3D 프로시저럴 메쉬 & `CanvasTexture` 팩토리 |
| `myhome/myhomeScene.js` | 1,673L | 3D 디오라마 · Raycaster 배치 · 카메라 엔진 *(대형 파일 주의: 범위 조회 우선)* |
| `myhome/myhomeUI.js` | 706L | 오버레이 UI 렌더링, 가구 배치 · 상점 · 구경 모드 인터랙션 제어 |
| `myhome/myhomeMain.js` | 434L | `myhomeStore` / `myhomeUI` / `myhomeScene` 라이프사이클 통합 진입·종료 컨트롤러 |

---

## 3. 데이터 저장 규칙 (프로필별 분리 + 수동 클라우드 백업)

* **로컬 세이브 키:** `math_world_myhome_v2_{pid}`
  * 구버전 키(`math_world_myhome_v1_g1`, `math_world_myhome_v1_g2`)는 폐지되었으며, 활성 프로필 ID(`{pid}`)별로 `localStorage`에 독립 저장됩니다.
* **클라우드 백업:** `js/world-cloud-sync.js`의 수동 업로드·복원 번들에 `myhome` 항목으로 포함되어 Firestore `families/{familyId}/worldSaves/{pid}` (및 `_prev`)에 저장됩니다.
* **저장 항목:** 보유 가구 목록, 배치 좌표/회전 상태, 배경/바닥 테마, 아바타/영웅 배치 정보 등

---

## 4. 구현 단계 현황

* **Phase 1~4 (완료):** 마이홈 기본 룸 렌더링, 가구 상점·구매 연동, 드래그/터치 배치, 프로필별 저장(`v2_{pid}`), `myhome/myhome.css` 스타일 분리
* **Phase 5 (구경 모드):** 아바타 이동·충돌 처리·파티클 효과 등 상호작용 기능 *(유지 및 최적화 진행)*