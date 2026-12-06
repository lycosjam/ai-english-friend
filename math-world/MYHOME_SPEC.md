# MYHOME_SPEC.md — 올림포스 3D 수학 월드 '마이홈(집 꾸미기)' 기술 명세서

## 1. 프로젝트 개요 및 절대 제약사항

* **목적:** 기존 잠금(🔒) 상태의 '화산 던전'을 **마이홈(집 꾸미기)**으로 전환하여, 누적된 게임 내 캐쉬를 자연스럽게 소비하고 아이들이 자기만의 방을 꾸밀 수 있게 함.
* **타깃 환경:** Three.js 기반 모바일 세로모드 웹앱 (`100dvh`, 외부 스크롤 금지, 최소 터치 타겟 `48×48px`), 갤럭시 S25 및 ALLDOCUBE iPlay 70 mini Pro 최적화.
* **절대 금지 사항 (Strictly Forbidden):**
  1. 기존 `math-bank-1`, `math-bank-2`, `math-myth-2` 폴더 및 자산은 절대 수정하지 않는다.
  2. 기존 올림푸스 본게임 세이브·아이템과 완전 분리 상태를 유지한다.
  3. HTML5 Drag & Drop API는 모바일 호환성 문제로 사용하지 않으며, 반드시 **Pointer Events**만 사용한다.
  4. 메인월드 수정은 화산 던전 포탈을 마이홈 입구로 연결하고, 진입 시 메인월드 렌더 루프를 일시 정지하는 최소 훅(Hook)으로 제한한다.

---

## 2. 모듈 파일 구조 및 현재 구현 상태

```text
math-world/
├── MYHOME_SPEC.md              # 본 명세서 (Antigravity 기준 문서)
├── test-myhome.html            # 마이홈 단독 빠른 테스트 페이지 (테스트 5,000캐쉬)
├── (기존 메인월드·던전·상점 파일) # 화산 포탈 → 마이홈 진입 훅만 최소 수정
└── myhome/
    ├── myhomeCatalog.js        # [완료] 20종 유료 + 2종 기본 카탈로그, 방 확장 3단계, 좌표 헬퍼
    ├── myhomeStore.js          # [완료] 학년별 localStorage 세이브, 캐쉬 어댑터, 충돌/회전/보관 로직
    ├── myhomeMeshes.js         # [완료] 20종 프로시저럴 3D 메쉬 + CanvasTexture + dispose 유틸
    ├── myhomeScene.js          # [완료] 3D 방 디오라마, Raycaster 스냅, 고스트 배치, 시점 전환
    ├── myhomeUI.js             # [완료] 세로모드 오버레이 UI, 서랍 드래그, 플로팅 바, 상점 모달
    └── myhomeMain.js           # [완료] mount/unmount 통합 컨트롤러, Web Audio 효과음, ESC 종료
```

* **Phase 1 ~ 4:** 6개 모듈 코드 작성 완료 (단독 테스트 및 메인월드 연결 가능 상태).
* **Phase 5 (남은 작업):** 구경 모드 아폴론 이동(가상 조이스틱/점프)·가구 물리 충돌·파티클 연출·메인월드 왕복 메모리 검증.

---

## 3. 좌표계 · 레이어 · 세이브 규약

### 3.1 3D 좌표 및 원점 규약 (방 확장 시 기존 가구 좌표 보존)
* **격자 단위:** `MYHOME_CONFIG.GRID_UNIT = 0.5` (격자 1칸 = `0.5m`), 벽 높이 `2.6m`.
* **방 원점 고정:** 격자 `(gx = 0, gz = 0)`을 **북벽(`z = 0`)과 서벽(`x = 0`)이 만나는 모서리**로 고정한다. 방이 `6×6` → `8×8` → `10×10`으로 확장되어도 기존 바닥·벽 가구 좌표가 어긋나지 않는다.
* **메쉬 원점 규약 (`myhomeMeshes.js`):**
  * `floor` / `rug`: 바닥 중앙 `(0, 0, 0)`, 정면 `+Z`. 배치 시 `((gx + w/2) * 0.5, 0, (gz + d/2) * 0.5)`, `rotY = rot * (Math.PI / 2)`.
  * `wall`: 뒷면 중앙 `(0, 0, 0)`, 앞면 `+Z`. `wall_north`는 `z = 0.01, rotY = 0`, `wall_west`는 `x = 0.01, rotY = Math.PI / 2`.
* **4방향 회전 (`rot: 0 | 1 | 2 | 3`):** `rot`이 `1` 또는 `3`일 때 `getFootprint(itemId, rot)`으로 가로(`w`)와 깊이(`d`)를 스왑해 충돌 및 벽 경계를 계산한다.

### 3.2 배치 레이어별 충돌 규칙
| 레이어 | 스냅 대상 | 충돌 규칙 | 비고 |
| :--- | :--- | :--- | :--- |
| `floor` | 바닥 `0.5m` 격자 | `floor`끼리만 충돌 (`rug`와 공존) | 침대, 장농, 책상, 소파, 진열장 |
| `rug` | 바닥 `0.5m` 격자 (`y=0.01`) | `rug`끼리만 충돌 (`floor`와 공존) | 구름 러그 |
| `wall` | 북벽 또는 서벽, 높이 3단(`[1.1, 1.55, 1.95]`) | 같은 벽의 `wall`끼리만 충돌 | 벽시계, 뻐꾸기 시계, 거울, 창문 |
| `bedding` | 배치된 침대 선택 후 교체 | 충돌 없음 (`placed.skinId` 갱신) | 1회 영구 해금 (`unique: true`) |
| `wallpaper` / `flooring` | 서랍 탭 시 방 전체 재질 교체 | 충돌 없음 | 1회 영구 해금 (`unique: true`) |

### 3.3 세이브 스키마 (`localStorage`)
* **저장 키:** 1·2학년 자동 분리 — `math_world_myhome_v1_g1` / `math_world_myhome_v1_g2`
* **잔여 수량 계산:** `inventory[itemId]`는 총 보유 수량만 저장하며, 배치 가능 수량은 `총 보유 수량 - placed 내 동일 itemId 개수`로 실시간 계산한다.

```json
{
  "roomLevel": 1,
  "wallpaperId": "wall_cream",
  "floorId": "floor_oak",
  "inventory": { "blanket_white": 1, "wall_cream": 1, "floor_oak": 1, "bed_basic": 1, "clock_round": 1 },
  "placed": [
    { "uid": "starter_bed", "itemId": "bed_basic", "surface": "floor", "gx": 0, "gz": 0, "gy": 0, "rot": 0, "skinId": "blanket_white" },
    { "uid": "starter_clock", "itemId": "clock_round", "surface": "wall_north", "gx": 3, "gz": 0, "gy": 1.55, "rot": 0 }
  ]
}
```

---

## 4. 모듈별 주요 공개 API 요약

### `myhome/myhomeCatalog.js`
* 상수: `MYHOME_CONFIG`, `ROOM_LEVELS` (Lv.1 6×6 무료 / Lv.2 8×8 1,500 / Lv.3 10×10 3,500), `SHOP_TABS`, `DRAWER_TABS`, `MYHOME_ITEMS`, `ITEM_MAP`
* 함수: `getItemById(id)`, `getItemsByShopTab(tab)`, `getItemsByDrawerTab(tab)`, `getRoomLevelConfig(level)`, `getFootprint(itemId, rot)`, `createInitialMyHomeState(includeStarterGift)`

### `myhome/myhomeStore.js`
* 싱글톤 `myhomeStore`:
  * `init({ storageKey, cashAdapter, includeStarterGift })`, `subscribe(fn)`, `getState()`, `getCash()`, `getGridSize()`
  * `getOwnedCount(id)`, `getPlacedCount(id)`, `getRemainingCount(id)`, `getPlacedByUid(uid)`, `getOwnedBeddingIds()`, `getNextRoomLevel()`
  * `buyItem(id)`, `expandRoom()`, `canPlace(params)`, `placeNewItem(params)`, `movePlacedItem(uid, params)`
  * `rotatePlacedItem(uid)` (벽 근처 1칸 자동 보정 포함), `cycleWallHeight(uid)`, `storePlacedItem(uid)`, `setBedSkin(uid, skinId)`, `applyTheme(id)`

### `myhome/myhomeMeshes.js`
* `createFurnitureMesh(itemId, { skinId, isGhost })` — 추후 GLB 교체 시 이 함수 내부 분기만 확장.
* `createBeddingMaterial(skinId)`, `createWallpaperMaterial(itemId, w, h)`, `createFloorMaterial(itemId, size)`
* `applyBeddingSkin(bedGroup, skinId)`, `applyGhostMaterial(group, isValid)`, `disposeObject3D(root)`
* **사전 심어진 훅:** 침대 이불 메쉬 `userData.isBlanket = true`, 시계 바늘 그룹 `userData.clockHands`.

### `myhome/myhomeScene.js`
* 클래스 `MyHomeScene(container, { onSelectChange, onSelectScreenMove, onToast, onInteract })`
* 주요 메서드: `startNewItemDrag(itemId, x, y)`, `updateExternalDrag(x, y)`, `endExternalDrag(x, y)`, `selectFurniture(uid)`, `cycleCameraView()`, `setMode('edit'|'view')`, `setAvatar(mesh)`, `triggerInteraction(uid)`, `dispose()`
* 모바일 터치 보정: `FINGER_OFFSET_Y = 48px`, 드래그 중 카메라 회전 자동 잠금, `pixelRatio <= 2`.

### `myhome/myhomeUI.js`
* 클래스 `MyHomeUI(parentEl, { onExit, onModeChange })`
* `.mh-root` 범위로 CSS 완전 격리 (`id="myhome-ui-styles-v1"`).
* 서랍 제스처 판별: 가로 `14px` 이상 이동 시 스크롤 유지, 위로 `24px` 이상 드래그 시 `scene.startNewItemDrag()` 전환.
* 주요 메서드: `getCanvasContainer()`, `bindScene(scene)`, `setSelection(info)`, `updateFloatingPos(pos)`, `showToast(msg)`, `openShop()`, `closeShop()`, `destroy()`

### `myhome/myhomeMain.js`
* `mountMyHome({ grade, parentEl, cashAdapter, onExit, createAvatar, includeStarterGift })`
* `unmountMyHome({ invokeOnExit })`, `isMyHomeMounted()`

---

## 5. 메인월드 연동 가이드 (최소 수정 원칙)

1. **포탈 교체:** 메인월드의 잠금 화산 던전(`volcano`)을 `id: 'myhome'`, `label: '🏠 마이홈'`, `locked: false`로 변경.
2. **메인월드 RAF 일시 정지:** WebGL 컨텍스트 2개 동시 가동으로 인한 모바일 발열·프레임 드롭 방지를 위해, `mountMyHome()` 호출 직전 메인월드 `animate()`를 중단하고 `onExit` 콜백에서 캐쉬 HUD 갱신 후 재개한다.
3. **캐쉬 어댑터 연결:** `cashAdapter: { getCash: () => worldSave.cash, spendCash: (amt) => { ... } }`를 주입해 기존 `math-world` 캐쉬와 실시간 동기화한다.
4. **Three.js import 확인:** `index.html`에 `<script type="importmap">`으로 `"three"` 경로가 매핑되어 있는지 확인(없으면 메인월드와 동일한 CDN 주소로 매핑 추가).

---

## 6. 남은 작업: Phase 5 상세 요구사항 (구경 모드 · 상호작용 · 최적화)

Antigravity에서 Phase 5 구현 시 아래 항목을 추가한다.

### 6.1 구경 모드 아바타(꼬마 아폴론) 스폰 및 이동
* `[꾸미기 / 구경]` 전환 시 `createAvatar` 콜백으로 현재 장착 중인 후드·무기가 반영된 아폴론 메쉬를 전달받는다(콜백 미제공 시 `myhomeMeshes.js`의 간단한 기본 아폴론 프로시저럴 폴백 사용).
* 스폰 위치는 방 중앙 우선, 가구와 겹치면 빈 바닥 격자 탐색 후 배치.
* **모바일 조작 UI (`myhomeUI.js` — 구경 모드에서만 표시):**
  * 좌하단: 반투명 가상 조이스틱 (`110×110px`, Pointer Events 기반, 카메라 방위각 `camCur.azimuth` 기준으로 이동 방향 보정).
  * 우하단: 대형 `[⬆️ 점프]` 버튼 (`64×64px`).
  * PC 테스트용 보조: `WASD` / 방향키 이동 + `Space` 점프 지원.

### 6.2 이동 물리 및 가구 충돌 (`myhomeScene.js`)
* **방 경계 제한:** `x, z`를 `[0.25, sizeM - 0.25]` 범위로 클램프.
* **`rug` 레이어:** 충돌 무시, 자유롭게 걸어다님.
* **`floor` 레이어 AABB 충돌:**
  * 낮은 가구(`heightM <= 0.75`, 예: 침대·소파): 점프 중 발 높이(`avatar.position.y`)가 가구 상단 근처이면 위로 올라설 수 있고, 침대 착지 시 자동으로 `triggerInteraction(uid)`(반동 + 별 파티클) 발동.
  * 높은 가구(`heightM > 0.75`, 예: 장농·진열장·책상): 수평 이동 차단(슬라이딩 처리로 모서리 걸림 방지).
* **중력 및 점프:** `jumpVel = 4.6`, `gravity = -13.5`, 이동 중 가벼운 좌우 뒤뚱거림(걷기 보빙) 애니메이션 적용.

### 6.3 3D 미니 파티클 연출 (`myhomeScene.js`)
* `triggerInteraction(uid)` 호출 시 소형 공용 지오메트리 풀(8~12개)로 0.6초간 흩어지는 파티클 생성:
  * `bounce` (침대/소파): 노란 별/원형 입자 위로 팡 튀어오름.
  * `sparkle` (거울/대리석 장농/트로피 진열장): 하얀/하늘색 반짝임 상승.
  * 아바타가 거울(`mirror_oval`, `mirror_gold`) 앞 `0.8m` 이내로 접근 시 쿨다운(3초)을 두고 자동 `sparkle` 발동.

### 6.4 완료 검증 체크리스트
- [ ] 메인월드 ↔ 마이홈 10회 연속 왕복 시 콘솔 에러, WebGL 컨텍스트 손실, FPS 저하가 없는지 확인.
- [ ] 구경 모드에서 아폴론이 장농을 뚫지 않고, 러그 위는 통과하며, 침대 위로 점프할 수 있는지 확인.
- [ ] 구경 모드 전환 시 하단 인벤토리 서랍·플로팅 바·바닥 격자선이 완전히 숨겨지고, 꾸미기 모드 복귀 시 원상 복구되는지 확인.
- [ ] 1학년·2학년 모드 전환 시 각 학년의 마이홈 방 크기·배치 가구·인벤토리가 서로 섞이지 않는지 확인.
