# 개념탐험 2-1 · 프로젝트 인수인계 가이드 (HANDOFF)

> **최종 업데이트:** 2026-11-30 (기준 커밋: `4101c92` · 1~3단원 완료 · 4단계 스튜디오 개편 완료)  
> 이 문서는 **초등학교 2학년 1학기 수학 개념·체험·확인·응용 학습 웹앱 (`개념탐험 2-1`)** 작업을 PC 로컬 환경이나 새 AI 대화창에서 바로 이어받기 위한 최신 설계·진행 현황·확장 가이드입니다.

---

## 1. 프로젝트 목표 및 4단계 학습 구조

아이가 단원별 수학을 공부할 때 글로만 된 교과서를 넘어 **애니메이션과 음성 싱크로 원리를 보고 → 교구를 직접 만져보고 → 확인·응용 문제를 단계별로 풀도록** 설계했습니다.

모든 일반 차시는 아래 **4단계 전용 스튜디오**(`concept → lab → check → apply`)를 따릅니다:
1. **1단계 · 개념 (`concept`)** — 전용 공간
   - 1화면 슬라이드형 **「🎬 눈으로 보는 원리 극장」** (`js/concept-theater.js`)
   - **Google Gemini 3.8 Live TTS**(`js/speech.js`)와 시각 요소의 **실시간 스포트라이트 싱크** (`👇` 포인터, 주변 디밍, 노래방 자막 하이라이트, 수직선 SVG 링, 원하는 요소/문구 탭 부분 재생)
2. **2단계 · 체험 (`lab`)** — 전용 공간
   - 교과서 '활동'을 옮긴 **인터랙티브 디지털 교구** (넓은 전용 캔버스 `.lab-dedicated`)
   - 스스로 조작해 보도록 유도하는 **미션 체크리스트** 2개
3. **3단계 · 개념 확인 (`check`)**
   - 교과서 마무리 + 수학익힘책 기본 문제 중심 (차시당 4문항 내외)
   - 오답 시 시각 자료·설명으로 이유 안내 + 오답 노트 자동 기록
4. **4단계 · 응용 문제 (`apply`)**
   - 수학익힘책 실력·추론·문장제·사고력 문제 (차시당 3~4문항)
   - 스스로 생각할 수 있는 **3단계 단계별 힌트(Scaffolding Hint Ladder)** 제공

*(단원 마무리 차시 `isReview: true`는 종합 확인 6문항 단일 단계로 구성됩니다.)*

---

## 2. PC에서 바로 이어서 작업하는 방법 (Quick Start)

```bash
# 1) 저장소 받기 (이미 있으면 git pull origin main)
git clone https://github.com/lycosjam/ai-english-friend.git
cd ai-english-friend

# 2) 로컬 미리보기 (순수 HTML/CSS/JS · npm 설치/빌드 없음)
python3 -m http.server 8000
# 브라우저에서 http://localhost:8000/math-concept-2-1/ 접속

# 3) 수정 후 배포 (GitHub Pages 자동 반영)
git add math-concept-2-1
git commit -m "작업 내용"
git push origin main
```

- **라이브 주소 (GitHub Pages):** `https://lycosjam.github.io/ai-english-friend/math-concept-2-1/`
- **로컬 문법 검증:** `for f in math-concept-2-1/js/*.js; do node --check "$f"; done`

---

## 3. Google Drive 준비 자료 (원본 & 인수인계)

| 파일명 | Drive File ID | 용도 |
| :--- | :--- | :--- |
| `HANDOFF.md` | `1lLBvidjWZG4bHJ1W2jbDIwOMad1dBshe` | 최신 인수인계 문서 (본 문서와 동기화) |
| `2학년_1학기_수학_교과서.pdf` | `1e_e520qtW0zISBo7aoRI2jxhOAudA8c8` | 2022 개정 국정교과서 (198쪽, 텍스트 추출 가능) · 개념/활동 원본 |
| `2학년_1학기_수학_수학익힘.pdf` | `1Vg1ZBaFLN3JCe4GuuAXZBe-q17ujcGMq` | 2022 개정 수학익힘책 (132쪽, p.111~132 정답 포함) · 확인/응용 문제 원본 |
| `2학년_2학기_수학_교과서.pdf` | `1aQF2IPjcT_hP39lAat0tRob88RL9g-90` | 추후 2학년 2학기 제작용 (2-1 완료 후 새 대화창에서 진행 예정) |
| `sem-tamheom-2-1.zip` | `1j8FNZtRD2_g2uWugeYl57nGj9bZz-BPa` | 디자인 참고 원본 (토도수학풍 2D 플랫 벤토 홈) |
| `gaenyeom-tamheom-2-1.zip` | `1ygD1Id2gPOGJeGFh2yAqgaduU6koswgp` | 초기 1단원 스냅샷 아카이브 (현재 최신 코드는 GitHub `main`이 원본!) |

---

## 4. 절대 지켜야 할 개발 규칙 & 주의사항

1. **저장소 격리 (매우 중요!)**
   - 대상 저장소: `lycosjam/ai-english-friend` (`main` 브랜치)
   - **오직 `math-concept-2-1/` 폴더 내부만 수정/추가**합니다.
   - 루트의 기존 영어 앱(`index_v*.html`, `word.html` 등)과 기존 `math/` 폴더는 **절대 수정·덮어쓰기 금지!**
2. **Zero-install 정적 스택**
   - 순수 HTML / CSS / Vanilla JS만 사용합니다. 외부 CDN·번들러·빌드 도구 없이 GitHub Pages에서 즉시 동작해야 합니다.
3. **2022 개정 초등 2-1 교육과정 선행 금지 (교과서 PDF 검증 필수)**
   - 각 단원 제작 전 반드시 교과서/익힘책 PDF 해당 쪽수를 직접 확인합니다.
   - **1단원**: 곱셈 기호 `×` 사용 금지 (곱셈은 6단원에서 처음 도입).
   - **2단원**: `삼각형`, `사각형`, `원`, `변`, `꼭짓점`, `칠교판`, `쌓기나무`, `앞/뒤/왼쪽/오른쪽/위`만 사용 (`직각`, `정사각형`, `직사각형`, `평행사변형`, `사다리꼴`, `마름모`, `오각형`, `육각형` 금지).
   - **4·5·6단원**: 6단원에서 비로소 `몇의 몇 배`와 `×` 기호 도입. 4·5단원에서도 미학습 용어/기호 혼입 주의.
4. **모바일(360~430px) 레이아웃 & 수직선 표준**
   - `.concept-stack`은 `grid-template-columns: minmax(0, 1fr)`, 카드/자식 컨테이너는 `min-width: 0; max-width: 100%` 유지 (가로 넘침 방지).
   - 수직선은 반드시 `js/labs.js`의 반응형 SVG 수직선(`renderVisual` `'number-line'`)을 사용 (연속 직선 + 양끝 화살표 + 큰 눈금 + 10등분 작은 눈금 + 베지어 점프 호).
5. **임시 검수용 이전/다음 버튼 (`[TEMP_REVIEW_NAV]`)**
   - 사용자가 모든 단원 문제를 빠르게 검수할 수 있도록 `js/problem-engine.js`에 `ENABLE_TEMP_NEXT_BTN = true` (`◀ 이전` / `다음 ▶`)와 `css/styles.css`의 `.temp-review-nav`가 활성화되어 있습니다.
   - **전체 단원 검수가 끝날 때까지 유지**하고, 사용자가 제거를 요청할 때 `[TEMP_REVIEW_NAV]` 주석 블록을 일괄 삭제하세요.
6. **Gemini 3.8 Live TTS 연동 규칙 (`js/speech.js`)**
   - 엔드포인트: `wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContent`
   - 모델: `models/gemini-3.8-live` (`Aoede` / `Puck`, 24kHz PCM 재생, 메모리 캐시 + Web Speech API 자동 폴백).
   - 같은 도메인(`lycosjam.github.io`)의 `word.html`과 `localStorage['tent_reader_live_v3']` 키를 공유해 API 키를 자동 재사용합니다.
   - 배치 트랜스크립트 스킵 방지 로직(문자 위치 비례 타임스탬프 + `MIN_DWELL_SEC = 0.52` + 0.55초 최소 간격 + `turnComplete` 재보정)을 유지하세요.

---

## 5. 파일 구조 (`math-concept-2-1/`)

```text
math-concept-2-1/
├── index.html              # 앱 진입점 (classic <script> 순서 로딩)
├── HANDOFF.md              # 본 인수인계 가이드
├── icon.svg                # PWA 아이콘
├── manifest.webmanifest    # 태블릿 홈 화면 추가 매니페스트
├── css/styles.css          # 전체 반응형 스타일 (벤토 홈 + 4단계 스튜디오 + 원리 극장 + 교구 + 퀴즈)
└── js/
    ├── korean.js           # 숫자 한글 읽기(254→이백오십사, 1000→천) & 조사 자동 엔진
    ├── sound.js            # WebAudio 효과음 + 콘페티
    ├── speech.js           # Google Gemini 3.8 Live TTS + Web Speech 폴백 + speakSynced 엔진
    ├── mascots.js          # 인라인 SVG 마스코트 & 4단계 홈 레일 아이콘
    ├── state.js            # 프로필, 4단계 진도(concept/lab/check/apply), 별, 오답노트, JSON 백업
    ├── curriculum.js       # 2-1 전 6단원 메타데이터 + registerLessons() + 진도 계산
    ├── labs.js             # 공용 시각 렌더러(SVG 수직선 등) + 1단원 교구 6종 + registerVisual/registerLab 훅
    ├── concept-theater.js  # 1화면 「원리 극장」 + 스포트라이트 싱크 + progressive 조립 + registerTheaters 훅
    ├── problem-engine.js   # 3단계 확인 / 4단계 응용(3단계 힌트) 공용 퀴즈 엔진 (+ [TEMP_REVIEW_NAV])
    ├── unit1-data.js       # 1단원(세 자리 수) 6차시 + 마무리 (49문항)
    ├── unit2-labs.js       # 2단원 시각 자료 + 교구 6종 (점판, 원, 칠교판, 쌓기나무 3D 등)
    ├── unit2-theater.js    # 2단원 원리 극장 6차시 (5차시 progressive 3D 조립 포함)
    ├── unit2-data.js       # 2단원(여러 가지 도형) 6차시 + 마무리 (48문항)
    ├── unit3-labs.js       # 3단원 시각 자료 4종 + 교구 5종 (받아올림/내림, 세 수, 띠 그림, □ 구하기)
    ├── unit3-theater.js    # 3단원 원리 극장 9차시
    ├── unit3-data.js       # 3단원(덧셈과 뺄셈) 9차시 + 마무리 (69문항)
    └── app.js              # 라우터 (홈, 6단원 지도, 단원 차시 지도, 4단계 스튜디오, 자유 교구실 17종, 오답노트, 선생님 대시보드)
```

---

## 6. 현재 완료 현황 (1~3단원 완료 · 총 166문항 · 교구 17종)

### ✅ 1단원 · 세 자리 수 (`ch1` · 교 12~31 · 익 5~18)
- 6차시 + 마무리 = 7모듈, **49문항** (확인 24 + 응용 25)
- 교구 6종: `ten-to-hundred`, `hundreds-builder`, `baseten-3digit`, `place-value-cards`, `skip-count-line`, `compare-tower`
- 원리 극장: 6차시 전체 (`js/concept-theater.js` 내장, 5차시 `+100`/`+10`/`+1` 3장면 분리 완료)

### ✅ 2단원 · 여러 가지 도형 (`ch2` · 교 32~59 · 익 19~32)
- 6차시 + 마무리 = 7모듈, **48문항**
- 교구 6종 (`js/unit2-labs.js`): `geoboard-tri`, `geoboard-quad`, `circle-explorer`, `tangram-puzzle`, `cube-position-lab`, `cube-builder-3d`
- 원리 극장 (`js/unit2-theater.js`): 6차시 전체 (5차시 1번 나무부터 순차 낙하 조립 `progressive: true` 적용)

### ✅ 3단원 · 덧셈과 뺄셈 (`ch3` · 교 60~89 · 익 33~52)
- 9차시 + 마무리 = 10모듈, **69문항** (모든 산술 검산 완료)
- 시각 자료 4종 + 교구 5종 (`js/unit3-labs.js`): `vertical-calc`, `tape-diagram`, `three-step-calc`, `split-calc` / `add-carry-lab`, `sub-borrow-lab`, `three-num-train`, `relation-board`, `box-solver-lab`
- 원리 극장 (`js/unit3-theater.js`): 9차시 전체

---

## 7. 남은 작업 로드맵 (4~6단원 + 최종 마무리)

### 새 단원 추가 표준 절차 (모듈러 플러그인 패턴)
기존 엔진을 수정하지 않고 아래 파일만 추가/연결하면 됩니다:
1. 교과서/익힘책 PDF에서 해당 단원 전체 쪽수 텍스트 추출 및 용어·활동·정답 검증
2. `js/unitN-labs.js` 생성 → `MathApp.labs.registerVisual(...)`, `MathApp.labs.registerLab(...)`
3. `js/unitN-theater.js` 생성 → `MathApp.theater.registerTheaters({ 'uN-l1': ... })`
4. `js/unitN-data.js` 생성 → `MathApp.curriculum.registerLessons([...])`
5. `js/curriculum.js`에서 해당 단원 `ready: true`로 전환
6. `index.html`에 `unitN-labs.js`, `unitN-theater.js`, `unitN-data.js` `<script>` 추가
7. `js/app.js`의 `renderFreeLabs` 목록에 새 교구 추가 (선생님 대시보드는 열린 단원을 자동 집계)
8. `css/styles.css`에 해당 단원 전용 스타일 추가 및 `node --check` + 산술/데이터 무결성 검증 후 커밋·푸시

### 남은 단원 목록
- **🔜 4단원 · 길이 재기 (`ch4`)** — 교 90~115 · 익 53~66 · 6차시 + 마무리
  - 핵심 교구: 여러 단위 비교기(클립·지우개 등), 물건에 드래그하는 가상 `cm` 자(눈금 0 맞추기 & 중간 눈금에서 재기), 어림하기 체험판
- **🔜 5단원 · 분류하기 (`ch5`)** — 교 116~135 · 익 67~76 · 3차시 + 마무리
  - 핵심 교구: 드래그 분류 바구니, 기준 바꾸기(색깔/모양/크기) 비교 및 분류 결과 세기 집계판
- **🔜 6단원 · 곱셈 (`ch6`)** — 교 136~155 · 익 77~90 · 6차시 + 마무리
  - 핵심 교구: 묶어 세기 체험판, 몇의 몇 배 비교 막대, 동수누가 덧셈식 → 곱셈식(`×`) 변환기
- **🧹 2-1 최종 마무리**
  - 사용자 검수 완료 후 `[TEMP_REVIEW_NAV]` (`ENABLE_TEMP_NEXT_BTN` 및 `.temp-review-nav`) 제거
  - 2학년 2학기(`math-concept-2-2/`)는 새 대화창에서 본 설계를 재사용해 시작
