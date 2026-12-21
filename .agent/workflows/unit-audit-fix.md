---
description: 초등 수학 전 단원 반복 검수·개편 2-Gate 워크플로우
---

# 단원 검수 · 개편 워크플로우 (`unit-audit-fix`)

모바일·리모트 GitHub 환경에서 `math-bank` 및 `math-world`의 단원별 문항·도판 품질을 일관되게 유지하기 위한 2-Gate 절차입니다.

---

## 0. 교과서 화풍 & 도판 원칙 (이모지 전면 금지)

- **이모지 금지:** 도판 SVG/HTML 내부에 유니코드 이모지(`U+1F300~1FAFF`) 및 이모지 팩(Fluent/Noto)을 절대 사용하지 않는다.
- **한국 초등 수학교과서 선화 화풍:**
  - 외곽선: `stroke="#1E293B"`, 두께 `1.8~2.2px`, `stroke-linecap="round"`, `stroke-linejoin="round"`
  - 채색: 플랫 파스텔 단색 (그라데이션 · 광택 · 캐릭터 표정 장식 금지)
  - 측정 사물(눈금자·클립 등): **0° 수평 정렬**, `ruler-measure`에는 절대 스티커(`vo-img`) 미사용
- **도판 선택 우선순위:**
  1. 기존 `math-bank/js/core/visuals.js` · `visuals-var.js` 렌더러 옵션 확장
  2. 수학 구조·측정·분류 소품은 교과서 선화 SVG 직접 구현 (`visuals-var.js` 또는 `visuals-g1/g2.js`)
  3. 복잡한 실생활 사물은 `MathBank.visualObjects` 사용 (`stickers/` 원본 절대 수정 금지, 읽기 전용 상대경로 참조)

---

## Gate 1 · 검수 · 설계 (코드 수정 금지)

1. `math-bank/MATH_BANK_MAP.md`, `math-world/MATH_WORLD_MAP.md`, `math-world/.ai-rules.md`를 먼저 읽고 규칙을 확인한다.
2. 사용자가 제공한 단원 명세표 또는 채팅 첨부 PDF와 기존 `curriculum-g*.js` · `bank-*.js` · `variants/*.js`를 대조한다.
   - **주의:** 첨부 PDF는 절대 저장소에 커밋하지 않는다.
   - 실명·학교명·API 키를 저장소에 넣지 않는다.
3. 다음 항목을 **Implementation Plan(구현 계획서)**으로 정리해 보고하고 **사용자 승인 전까지 코드를 수정하지 않는다.**
   - 차시표(교과서/익힘 쪽수, 핵심 개념, 선행 금지 범위)
   - 기존 문항 `lessonIds` 재배정표
   - 누락 개념 / 선행 침범 / 도판·음성·채점 결함 수정 목록
   - 신규/확장 도판 설계(선화 SVG vs `visualObjects`)

---

## Gate 2 · 구현 · 검증

1. **도판 4종 동기화** (신규/확장 도판이 있는 경우):
   - 렌더러(`visuals.js` / `visuals-var.js` / `visuals-g*.js`)
   - 스타일(`css/visuals-base.css` / `css/visuals-var.css`)
   - A4 조판 폭 판정(`js/core/engine.js` `resolvePrintWidth`)
   - 필요 시 `grades/manifest.json` 등록
2. **문항 수정:** `curriculum-g*.js`, `bank-{unitId}.js`, `variants/{unitId}-lv12.js`, `variants/{unitId}-lv34.js` 반영.
   - 숫자 읽기 문항 등 음성 노출 위험 문항은 `speechText` 명시 + 숫자는 도판(`formula-card`)으로 분리.
   - 비수식 추론/카드 조합 문항은 `needsFormulaLine: false` 지정.
3. **자동 감사 실행 (0 FAIL 필수):**
   ```bash
   node scripts/audit-bank.js --unit {unitId} --trials 30
   ```
   - FAIL 0건, exit code 0 확인.
4. **브라우저 3규격 검증** (브라우저 도구 사용 가능 시):
   - `math-bank/qa-gallery.html` (해당 단원 필터, 콘솔 에러 0건)
   - `math-bank/index.html` (인앱풀기 렌더링, 콘솔 에러 0건)
   - `math-world/index.html` (공용 코어 로드 및 콘솔 에러 0건)
5. **캐시 버스팅 · 서비스 워커 · 문서 동기화:**
   - `math-bank/index.html`, `math-world/index.html` (공용 파일 + `grade-loader.js` 포함), `math-bank/qa-gallery.html`의 `?v=` 갱신
   - `math-bank/sw.js`, `math-world/sw.js` `CACHE_NAME` 1단계 증가
   - `MATH_BANK_MAP.md`, `MATH_WORLD_MAP.md`, `math-world/.ai-rules.md` 버전·모듈 목록 동기화
