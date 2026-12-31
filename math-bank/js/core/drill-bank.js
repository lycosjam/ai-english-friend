/* =========================================================
   js/drill-bank.js · 초등 1·2·3학년 세분화 순수 연산 드릴 엔진
   - 일일수학(11math) · 아이스크림 AI 매일수학(dmath) 스타일
   - 문장제·개념 0%, 순수 계산식 & 전용 미니 도판만 출제
   - 1학년(22종) · 2학년(26종: 2-1 덧셈·뺄셈·혼합·세수·□ 14 + 2-2 곱셈구구 12) · 3학년(37종: 3-1 20 + 3-2 17)
   - 단일 집중 출제 / 복수 유형(타 학년 포함) 자유 혼합 출제 / 4~24문항
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});

  const THEME_G1 = { main: '#10B981', dark: '#047857', soft: '#ECFDF5', border: '#6EE7B7' };
  const THEME_G2_AS = { main: '#EC4899', dark: '#BE185D', soft: '#FDF2F8', border: '#F9A8D4' };
  const THEME_G2_MUL = { main: '#8B5CF6', dark: '#6D28D9', soft: '#F5F3FF', border: '#C4B5FD' };
  const THEME_G3_AS = { main: '#2563EB', dark: '#1D4ED8', soft: '#EFF6FF', border: '#93C5FD' };
  const THEME_G3_MD = { main: '#F59E0B', dark: '#B45309', soft: '#FFFBEB', border: '#FCD34D' };
  const THEME_G3_FR = { main: '#0D9488', dark: '#0F766E', soft: '#F0FDFA', border: '#5EEAD4' };

  const DRILL_TOPICS = [
    /* ===================== 1학년 연산 (22종: 기존 13 + 신규 9) ===================== */
    // 1-1 가르기 · 모으기 (3종)
    { id: 'g1-compose', grade: 1, category: '1-1 가르기 · 모으기', label: '수 모으기 (합 10 이하)', shortLabel: '수 모으기', supportsVert: true, theme: THEME_G1 },
    { id: 'g1-split-9', grade: 1, category: '1-1 가르기 · 모으기', label: '두 수로 가르기 (합 9 이하)', shortLabel: '9이하 가르기', supportsVert: false, theme: THEME_G1 },
    { id: 'g1-split', grade: 1, category: '1-1 가르기 · 모으기', label: '10 만들기 · 가르기 (□ 찾기)', shortLabel: '10 가르기', supportsVert: false, theme: THEME_G1 },

    // 1-1 9까지의 덧셈 · 뺄셈 (4종)
    { id: 'g1-add-1d-nc', grade: 1, category: '1-1 9까지의 덧셈 · 뺄셈', label: '한 자리 + 한 자리 (합 9 이하)', shortLabel: '9이하 덧셈', supportsVert: true, theme: THEME_G1 },
    { id: 'g1-sub-1d', grade: 1, category: '1-1 9까지의 덧셈 · 뺄셈', label: '한 자리 − 한 자리 (차 9 이하)', shortLabel: '9이하 뺄셈', supportsVert: true, theme: THEME_G1 },
    { id: 'g1-box-9', grade: 1, category: '1-1 9까지의 덧셈 · 뺄셈', label: '9이하 덧셈·뺄셈 □ 찾기', shortLabel: '9이하 □찾기', supportsVert: false, theme: THEME_G1 },
    { id: 'g1-rel-1d', grade: 1, category: '1-1 9까지의 덧셈 · 뺄셈', label: '한 자리 덧셈·뺄셈의 관계', shortLabel: '1자리 ±관계', supportsVert: false, theme: THEME_G1 },

    // 1-2 두 자리 덧셈 · 뺄셈 (올림·내림 없음, 5종)
    { id: 'g1-tens-plus-ones', grade: 1, category: '1-2 두 자리 덧셈 · 뺄셈', label: '(몇십) + (몇)', shortLabel: '몇십+몇', supportsVert: true, theme: THEME_G1 },
    { id: 'g1-tens-nc', grade: 1, category: '1-2 두 자리 덧셈 · 뺄셈', label: '(몇십) ± (몇십)', shortLabel: '몇십±몇십', supportsVert: true, theme: THEME_G1 },
    { id: 'g1-2d1d-nc', grade: 1, category: '1-2 두 자리 덧셈 · 뺄셈', label: '(몇십몇) ± (몇) (올림·내림 없음)', shortLabel: '몇십몇±몇', supportsVert: true, theme: THEME_G1 },
    { id: 'g1-2d2d-nc', grade: 1, category: '1-2 두 자리 덧셈 · 뺄셈', label: '(몇십몇) ± (몇십몇) (올림·내림 없음)', shortLabel: '두±두(무)', supportsVert: true, theme: THEME_G1 },
    { id: 'g1-rel-2d', grade: 1, category: '1-2 두 자리 덧셈 · 뺄셈', label: '두 자리 덧셈·뺄셈의 관계 (올림·내림 없음)', shortLabel: '2자리 ±관계', supportsVert: false, theme: THEME_G1 },

    // 1-2 10 만들기 · 세 수 · 받아올림 · 받아내림 (8종)
    { id: 'g1-sub-from-10', grade: 1, category: '1-2 세 수 · 받아올림 · 받아내림', label: '10에서 빼기 (10 − 몇)', shortLabel: '10에서 빼기', supportsVert: true, theme: THEME_G1 },
    { id: 'g1-three-make10-a', grade: 1, category: '1-2 세 수 · 받아올림 · 받아내림', label: '합이 10이 되는 세 수 덧셈 (힌트)', shortLabel: '10세수(힌트)', supportsVert: false, theme: THEME_G1 },
    { id: 'g1-three-make10-b', grade: 1, category: '1-2 세 수 · 받아올림 · 받아내림', label: '합이 10이 되는 세 수 덧셈 (스스로)', shortLabel: '10세수(스스로)', supportsVert: false, theme: THEME_G1 },
    { id: 'g1-three-1d', grade: 1, category: '1-2 세 수 · 받아올림 · 받아내림', label: '한 자리 세 수의 계산', shortLabel: '세 수(1학년)', supportsVert: false, theme: THEME_G1 },
    { id: 'g1-add-1d-c', grade: 1, category: '1-2 세 수 · 받아올림 · 받아내림', label: '한 자리 + 한 자리 (받아올림)', shortLabel: '한+한(올림)', supportsVert: true, theme: THEME_G1 },
    { id: 'g1-sub-teen', grade: 1, category: '1-2 세 수 · 받아올림 · 받아내림', label: '십몇 − 한 자리 (받아내림)', shortLabel: '십몇−한', supportsVert: true, theme: THEME_G1 },
    { id: 'g1-addsub-cb-mix', grade: 1, category: '1-2 세 수 · 받아올림 · 받아내림', label: '받아올림 덧셈·받아내림 뺄셈 혼합', shortLabel: '올림·내림 혼합', supportsVert: true, theme: THEME_G1 },
    { id: 'g1-three-1d-cb', grade: 1, category: '1-2 세 수 · 받아올림 · 받아내림', label: '세 수의 계산 (받아올림·내림)', shortLabel: '세 수(올림·내림)', supportsVert: false, theme: THEME_G1 },

    // 1학년 심화(2학년 연계) (2종)
    { id: 'g1-add-2d1d-c', grade: 1, category: '1학년 심화(2학년 연계)', label: '두 자리 + 한 자리 (받아올림)', shortLabel: '두+한(올림)', supportsVert: true, theme: THEME_G1 },
    { id: 'g1-sub-2d1d-b', grade: 1, category: '1학년 심화(2학년 연계)', label: '두 자리 − 한 자리 (받아내림)', shortLabel: '두−한(내림)', supportsVert: true, theme: THEME_G1 },

    /* ===================== 2학년 연산 (26종 · 교육과정 단계별 순서) ===================== */
    // 2-1 덧셈 (5종)
    { id: 'g2-add-2d1d-nc', grade: 2, category: '2-1 덧셈', label: '두 자리 + 한 자리 (올림 없음)', shortLabel: '두+한(무)', supportsVert: true, theme: THEME_G2_AS },
    { id: 'g2-add-2d1d-c', grade: 2, category: '2-1 덧셈', label: '두 자리 + 한 자리 (올림 있음)', shortLabel: '두+한(올림)', supportsVert: true, theme: THEME_G2_AS },
    { id: 'g2-add-2d2d-nc', grade: 2, category: '2-1 덧셈', label: '두 자리 + 두 자리 (올림 없음)', shortLabel: '두+두(무)', supportsVert: true, theme: THEME_G2_AS },
    { id: 'g2-add-2d2d-c', grade: 2, category: '2-1 덧셈', label: '두 자리 + 두 자리 (올림 있음)', shortLabel: '두+두(올림)', supportsVert: true, theme: THEME_G2_AS },
    { id: 'g2-add-2d2d-c2', grade: 2, category: '2-1 덧셈', label: '두 자리 + 두 자리 (올림 2번 · 합 100 이상)', shortLabel: '두+두(올림2)', supportsVert: true, theme: THEME_G2_AS },

    // 2-1 뺄셈 (4종)
    { id: 'g2-sub-2d1d-nc', grade: 2, category: '2-1 뺄셈', label: '두 자리 − 한 자리 (내림 없음)', shortLabel: '두−한(무)', supportsVert: true, theme: THEME_G2_AS },
    { id: 'g2-sub-2d1d-b', grade: 2, category: '2-1 뺄셈', label: '두 자리 − 한 자리 (내림 있음)', shortLabel: '두−한(내림)', supportsVert: true, theme: THEME_G2_AS },
    { id: 'g2-sub-2d2d-nc', grade: 2, category: '2-1 뺄셈', label: '두 자리 − 두 자리 (내림 없음)', shortLabel: '두−두(무)', supportsVert: true, theme: THEME_G2_AS },
    { id: 'g2-sub-2d2d-b', grade: 2, category: '2-1 뺄셈', label: '두 자리 − 두 자리 (내림 있음)', shortLabel: '두−두(내림)', supportsVert: true, theme: THEME_G2_AS },

    // 2-1 혼합 · 세 수 · □ (5종)
    { id: 'g2-addsub-2d1d-mix', grade: 2, category: '2-1 혼합 · 세 수 · □', label: '두 자리 ± 한 자리 (올림·내림 혼합)', shortLabel: '두±한 혼합', supportsVert: true, theme: THEME_G2_AS },
    { id: 'g2-addsub-2d2d-mix', grade: 2, category: '2-1 혼합 · 세 수 · □', label: '두 자리 ± 두 자리 (올림·내림 혼합)', shortLabel: '두±두 혼합', supportsVert: true, theme: THEME_G2_AS },
    { id: 'g2-three-2d1d', grade: 2, category: '2-1 혼합 · 세 수 · □', label: '두 자리 ± 한 자리 ± 한 자리', shortLabel: '두±한±한', supportsVert: false, theme: THEME_G2_AS },
    { id: 'g2-three-2d', grade: 2, category: '2-1 혼합 · 세 수 · □', label: '두 자리 세 수의 계산', shortLabel: '세 수(2학년)', supportsVert: false, theme: THEME_G2_AS },
    { id: 'g2-addsub-box', grade: 2, category: '2-1 혼합 · 세 수 · □', label: '덧셈·뺄셈 □ 찾기', shortLabel: '± □ 찾기', supportsVert: false, theme: THEME_G2_AS },

    // 2-2 곱셈구구 (12종)
    { id: 'g2-mul-2', grade: 2, category: '2-2 곱셈구구', label: '2단', shortLabel: '2단', supportsVert: true, theme: THEME_G2_MUL },
    { id: 'g2-mul-3', grade: 2, category: '2-2 곱셈구구', label: '3단', shortLabel: '3단', supportsVert: true, theme: THEME_G2_MUL },
    { id: 'g2-mul-4', grade: 2, category: '2-2 곱셈구구', label: '4단', shortLabel: '4단', supportsVert: true, theme: THEME_G2_MUL },
    { id: 'g2-mul-5', grade: 2, category: '2-2 곱셈구구', label: '5단', shortLabel: '5단', supportsVert: true, theme: THEME_G2_MUL },
    { id: 'g2-mul-6', grade: 2, category: '2-2 곱셈구구', label: '6단', shortLabel: '6단', supportsVert: true, theme: THEME_G2_MUL },
    { id: 'g2-mul-7', grade: 2, category: '2-2 곱셈구구', label: '7단', shortLabel: '7단', supportsVert: true, theme: THEME_G2_MUL },
    { id: 'g2-mul-8', grade: 2, category: '2-2 곱셈구구', label: '8단', shortLabel: '8단', supportsVert: true, theme: THEME_G2_MUL },
    { id: 'g2-mul-9', grade: 2, category: '2-2 곱셈구구', label: '9단', shortLabel: '9단', supportsVert: true, theme: THEME_G2_MUL },
    { id: 'g2-mul-01', grade: 2, category: '2-2 곱셈구구', label: '0·1단', shortLabel: '0·1단', supportsVert: true, theme: THEME_G2_MUL },
    { id: 'g2-mul-box-r', grade: 2, category: '2-2 곱셈구구', label: '곱셈 □ 찾기 (뒤 수)', shortLabel: '× □(뒤)', supportsVert: false, theme: THEME_G2_MUL },
    { id: 'g2-mul-box-l', grade: 2, category: '2-2 곱셈구구', label: '곱셈 □ 찾기 (앞 수)', shortLabel: '□ ×(앞)', supportsVert: false, theme: THEME_G2_MUL },
    { id: 'g2-mul-box', grade: 2, category: '2-2 곱셈구구', label: '곱셈 □ 찾기 (혼합)', shortLabel: '× □ 찾기', supportsVert: false, theme: THEME_G2_MUL },

    /* ===================== 3학년 연산 (37종 · 3-1 20 + 3-2 17) ===================== */
    // 3-1 덧셈 · 뺄셈 (11종)
    { id: 'g3-add-3d-h0', grade: 3, category: '3-1 덧셈 · 뺄셈', label: '몇백 · 몇백몇십의 덧셈 (올림 없음)', shortLabel: '몇백+몇백', supportsVert: true, theme: THEME_G3_AS },
    { id: 'g3-add-3d-nc', grade: 3, category: '3-1 덧셈 · 뺄셈', label: '세 자리 + 세 자리 (올림 없음)', shortLabel: '세+세(무)', supportsVert: true, theme: THEME_G3_AS },
    { id: 'g3-add-3d-c1', grade: 3, category: '3-1 덧셈 · 뺄셈', label: '세 자리 + 세 자리 (올림 1번)', shortLabel: '세+세(올림1)', supportsVert: true, theme: THEME_G3_AS },
    { id: 'g3-add-3d-c2', grade: 3, category: '3-1 덧셈 · 뺄셈', label: '세 자리 + 세 자리 (올림 2번)', shortLabel: '세+세(올림2)', supportsVert: true, theme: THEME_G3_AS },
    { id: 'g3-add-3d-c3', grade: 3, category: '3-1 덧셈 · 뺄셈', label: '세 자리 + 세 자리 (올림 3번)', shortLabel: '세+세(올림3)', supportsVert: true, theme: THEME_G3_AS },
    { id: 'g3-sub-3d-h0', grade: 3, category: '3-1 덧셈 · 뺄셈', label: '몇백 · 몇백몇십의 뺄셈 (내림 없음)', shortLabel: '몇백−몇백', supportsVert: true, theme: THEME_G3_AS },
    { id: 'g3-sub-3d-nc', grade: 3, category: '3-1 덧셈 · 뺄셈', label: '세 자리 − 세 자리 (내림 없음)', shortLabel: '세−세(무)', supportsVert: true, theme: THEME_G3_AS },
    { id: 'g3-sub-3d-b1', grade: 3, category: '3-1 덧셈 · 뺄셈', label: '세 자리 − 세 자리 (내림 1번)', shortLabel: '세−세(내림1)', supportsVert: true, theme: THEME_G3_AS },
    { id: 'g3-sub-3d-b', grade: 3, category: '3-1 덧셈 · 뺄셈', label: '세 자리 − 세 자리 (내림 2번)', shortLabel: '세−세(내림2)', supportsVert: true, theme: THEME_G3_AS },
    { id: 'g3-addsub-3d', grade: 3, category: '3-1 덧셈 · 뺄셈', label: '세 자리 덧셈 · 뺄셈 혼합', shortLabel: '세±세 혼합', supportsVert: true, theme: THEME_G3_AS },
    { id: 'g3-three-3d', grade: 3, category: '3-1 덧셈 · 뺄셈', label: '세 자리 세 수의 계산', shortLabel: '세 수(3학년)', supportsVert: false, theme: THEME_G3_AS },

    // 3-1 나눗셈 · 곱셈 (9종)
    { id: 'g3-div-basic', grade: 3, category: '3-1 나눗셈 · 곱셈', label: '곱셈구구 나눗셈 (몫 구하기)', shortLabel: '기초 나눗셈', supportsVert: false, theme: THEME_G3_MD },
    { id: 'g3-div-rel', grade: 3, category: '3-1 나눗셈 · 곱셈', label: '곱셈과 나눗셈의 관계', shortLabel: '×·÷ 관계', supportsVert: false, theme: THEME_G3_MD },
    { id: 'g3-div-box', grade: 3, category: '3-1 나눗셈 · 곱셈', label: '나눗셈 □ 찾기', shortLabel: '÷ □ 찾기', supportsVert: false, theme: THEME_G3_MD },
    { id: 'g3-mul-tens', grade: 3, category: '3-1 나눗셈 · 곱셈', label: '몇십 × 몇', shortLabel: '몇십×몇', supportsVert: true, theme: THEME_G3_MD },
    { id: 'g3-mul-2d1d-nc', grade: 3, category: '3-1 나눗셈 · 곱셈', label: '두 자리 × 한 자리 (올림 없음)', shortLabel: '두×한(무)', supportsVert: true, theme: THEME_G3_MD },
    { id: 'g3-mul-2d1d-c10', grade: 3, category: '3-1 나눗셈 · 곱셈', label: '두 자리 × 한 자리 (십의 자리 올림)', shortLabel: '두×한(십올림)', supportsVert: true, theme: THEME_G3_MD },
    { id: 'g3-mul-2d1d-c1', grade: 3, category: '3-1 나눗셈 · 곱셈', label: '두 자리 × 한 자리 (일의 자리 올림)', shortLabel: '두×한(일올림)', supportsVert: true, theme: THEME_G3_MD },
    { id: 'g3-mul-2d1d-c12', grade: 3, category: '3-1 나눗셈 · 곱셈', label: '두 자리 × 한 자리 (십·일의 자리 올림)', shortLabel: '두×한(둘다)', supportsVert: true, theme: THEME_G3_MD },
    { id: 'g3-mul-2d1d-c', grade: 3, category: '3-1 나눗셈 · 곱셈', label: '두 자리 × 한 자리 (올림 종합)', shortLabel: '두×한(종합)', supportsVert: true, theme: THEME_G3_MD },

    // 3-2 곱셈 (5종)
    { id: 'g3-mul-3d1d-nc', grade: 3, category: '3-2 곱셈', label: '세 자리 × 한 자리 (올림 없음)', shortLabel: '세×한(무)', supportsVert: true, theme: THEME_G3_MD },
    { id: 'g3-mul-3d1d', grade: 3, category: '3-2 곱셈', label: '세 자리 × 한 자리 (올림 있음)', shortLabel: '세×한(올림)', supportsVert: true, theme: THEME_G3_MD },
    { id: 'g3-mul-tens-tens', grade: 3, category: '3-2 곱셈', label: '몇십 × 몇십', shortLabel: '몇십×몇십', supportsVert: true, theme: THEME_G3_MD },
    { id: 'g3-mul-2d-tens', grade: 3, category: '3-2 곱셈', label: '두 자리 × 몇십', shortLabel: '두×몇십', supportsVert: true, theme: THEME_G3_MD },
    { id: 'g3-mul-2d2d', grade: 3, category: '3-2 곱셈', label: '두 자리 × 두 자리', shortLabel: '두×두', supportsVert: true, theme: THEME_G3_MD },

    // 3-2 나눗셈 (7종)
    { id: 'g3-div-tens', grade: 3, category: '3-2 나눗셈', label: '몇십 ÷ 몇 (내림 없음)', shortLabel: '몇십÷몇', supportsVert: true, theme: THEME_G3_MD },
    { id: 'g3-div-2d1d-nc', grade: 3, category: '3-2 나눗셈', label: '두 자리 ÷ 한 자리 (내림 없음)', shortLabel: '두÷한(무)', supportsVert: true, theme: THEME_G3_MD },
    { id: 'g3-div-2d1d', grade: 3, category: '3-2 나눗셈', label: '두 자리 ÷ 한 자리 (내림 있음, 나머지 없음)', shortLabel: '두÷한(내림)', supportsVert: true, theme: THEME_G3_MD },
    { id: 'g3-div-2d1d-rem', grade: 3, category: '3-2 나눗셈', label: '두 자리 ÷ 한 자리 (나머지 있음)', shortLabel: '두÷한(나머지)', supportsVert: true, theme: THEME_G3_MD },
    { id: 'g3-div-3d1d-nr', grade: 3, category: '3-2 나눗셈', label: '세 자리 ÷ 한 자리 (나머지 없음)', shortLabel: '세÷한(무)', supportsVert: true, theme: THEME_G3_MD },
    { id: 'g3-div-3d1d', grade: 3, category: '3-2 나눗셈', label: '세 자리 ÷ 한 자리 (나머지 있음)', shortLabel: '세÷한(나머지)', supportsVert: true, theme: THEME_G3_MD },
    { id: 'g3-div-check', grade: 3, category: '3-2 나눗셈', label: '나눗셈의 검산 (확인하기)', shortLabel: '나눗셈 검산', supportsVert: false, theme: THEME_G3_MD },

    // 3-2 분수 (5종)
    { id: 'g3-frac-unit', grade: 3, category: '3-2 분수', label: '자연수의 단위분수 구하기', shortLabel: '수의 단위분수', supportsVert: false, theme: THEME_G3_FR },
    { id: 'g3-frac-proper', grade: 3, category: '3-2 분수', label: '자연수의 진분수만큼 구하기', shortLabel: '수의 진분수', supportsVert: false, theme: THEME_G3_FR },
    { id: 'g3-frac-m2i', grade: 3, category: '3-2 분수', label: '대분수 → 가분수 나타내기', shortLabel: '대분수→가분수', supportsVert: false, theme: THEME_G3_FR },
    { id: 'g3-frac-i2m', grade: 3, category: '3-2 분수', label: '가분수 → 대분수 나타내기', shortLabel: '가분수→대분수', supportsVert: false, theme: THEME_G3_FR },
    { id: 'g3-frac-cmp', grade: 3, category: '3-2 분수', label: '가분수·대분수 크기 비교', shortLabel: '분수 크기비교', supportsVert: false, theme: THEME_G3_FR }
  ];

  // 기존 topicId 호환 별칭
  const LEGACY_MAP = {
    'mul-all': 'g2-mul-2',
    'mul-2345': 'g2-mul-2',
    'mul-6789': 'g2-mul-7',
    'mul-01': 'g2-mul-01',
    'mul-box': 'g2-mul-box',
    'add-2d-1d': 'g2-add-2d1d-c',
    'add-2d-2d': 'g2-add-2d2d-c',
    'sub-2d-1d': 'g2-sub-2d1d-b',
    'sub-2d-2d': 'g2-sub-2d2d-b',
    'addsub-mix': 'g2-add-2d2d-c',
    'three-num': 'g2-three-2d',
    'g3-add-3d-c': 'g3-add-3d-c2'
  };

  function getTopic(id) {
    const resolved = LEGACY_MAP[id] || id;
    return DRILL_TOPICS.find(function (t) { return t.id === resolved; }) || DRILL_TOPICS[0];
  }

  function getTopicsByGrade(grade) {
    return DRILL_TOPICS.filter(function (t) { return t.grade === Number(grade); });
  }

  function opSpeech(op) {
    if (op === '+') return '더하기';
    if (op === '−') return '빼기';
    if (op === '×') return '곱하기';
    if (op === '÷') return '나누기';
    return op;
  }

  function buildBinaryCalc(op, a, b, ans, useVert, topic, hints) {
    const fp = 'dr_' + topic.id + '_' + a + op + b + (useVert ? '_v' : '_h');
    const drillHTML = useVert
      ? MathBank.visuals.render({ type: 'vertical-calc', op: op, a: a, b: b, compact: true })
      : '<span class="drill-n">' + a + '</span><span class="drill-op">' + op + '</span><span class="drill-n">' + b + '</span><span class="drill-op">=</span>';

    const visual = useVert
      ? { type: 'vertical-calc', op: op, a: a, b: b, compact: false }
      : { type: 'formula-card', html: '<b>' + a + ' ' + op + ' ' + b + ' =</b> <span class="inline-blank"></span>' };

    return {
      fp: fp,
      unitId: topic.grade === 2 && op === '×' ? '2-2-u2' : '',
      gradeLabel: topic.grade + '학년 연산 · ' + topic.shortLabel,
      drillTopicId: topic.id,
      level: 1,
      isPureDrill: true,
      drillStyle: useVert ? 'vert' : 'horiz',
      drillHTML: drillHTML,
      prompt: '계산해 보세요.',
      speechText: a + ' ' + opSpeech(op) + ' ' + b + '는 얼마인가요?',
      visual: visual,
      inputType: 'keypad',
      answer: String(ans),
      answerDisplay: String(ans),
      hints: hints,
      explanation: a + ' ' + op + ' ' + b + ' = ' + ans + '입니다.'
    };
  }

  function buildBoxCalc(op, a, b, result, hideLeft, topic, hints) {
    const ans = hideLeft ? a : b;
    const fp = 'dr_box_' + topic.id + '_' + a + op + b + '_' + (hideLeft ? 'L' : 'R');
    const drillHTML = hideLeft
      ? '<span class="drill-blank is-box"></span><span class="drill-op">' + op + '</span><span class="drill-n">' + b + '</span><span class="drill-op">=</span><span class="drill-n">' + result + '</span>'
      : '<span class="drill-n">' + a + '</span><span class="drill-op">' + op + '</span><span class="drill-blank is-box"></span><span class="drill-op">=</span><span class="drill-n">' + result + '</span>';
    const formulaHTML = hideLeft
      ? '<span class="inline-blank sm"></span> <b>' + op + ' ' + b + ' = ' + result + '</b>'
      : '<b>' + a + ' ' + op + '</b> <span class="inline-blank sm"></span> <b>= ' + result + '</b>';
    return {
      fp: fp,
      unitId: topic.grade === 2 && op === '×' ? '2-2-u2' : '',
      gradeLabel: topic.grade + '학년 연산 · ' + topic.shortLabel,
      drillTopicId: topic.id,
      level: 2,
      isPureDrill: true,
      drillStyle: 'horiz',
      drillHTML: drillHTML,
      prompt: '□ 안에 알맞은 수를 써넣으세요.',
      speechText: hideLeft
        ? ('네모 ' + opSpeech(op) + ' ' + b + '는 ' + result + '. 네모는 얼마인가요?')
        : (a + ' ' + opSpeech(op) + ' 네모는 ' + result + '. 네모는 얼마인가요?'),
      visual: { type: 'formula-card', html: formulaHTML },
      inputType: 'keypad',
      answer: String(ans),
      answerDisplay: String(ans),
      hints: hints,
      explanation: a + ' ' + op + ' ' + b + ' = ' + result + '이므로 □ = ' + ans + '입니다.'
    };
  }

  function buildThreeCalc(a, op1, b, op2, c, mid, ans, topic) {
    const fp = 'dr_3_' + topic.id + '_' + a + op1 + b + op2 + c;
    return {
      fp: fp,
      unitId: '',
      gradeLabel: topic.grade + '학년 연산 · ' + topic.shortLabel,
      drillTopicId: topic.id,
      level: 2,
      isPureDrill: true,
      drillStyle: 'horiz',
      drillWide: true,
      drillHTML:
        '<span class="drill-n">' + a + '</span><span class="drill-op">' + op1 + '</span>' +
        '<span class="drill-n">' + b + '</span><span class="drill-op">' + op2 + '</span>' +
        '<span class="drill-n">' + c + '</span><span class="drill-op">=</span>',
      prompt: '앞에서부터 차례대로 계산해 보세요.',
      speechText: a + ' ' + opSpeech(op1) + ' ' + b + ' ' + opSpeech(op2) + ' ' + c + '는 얼마인가요?',
      visual: { type: 'formula-card', html: '<b>' + a + ' ' + op1 + ' ' + b + ' ' + op2 + ' ' + c + ' =</b> <span class="inline-blank"></span>' },
      inputType: 'keypad',
      answer: String(ans),
      answerDisplay: String(ans),
      hints: [
        '앞의 두 수부터 먼저 계산해요: ' + a + ' ' + op1 + ' ' + b + ' = ' + mid,
        mid + ' ' + op2 + ' ' + c + '를 계산해 보세요.',
        '정답은 ' + ans + '이에요!'
      ],
      explanation: a + ' ' + op1 + ' ' + b + ' = ' + mid + ', ' + mid + ' ' + op2 + ' ' + c + ' = ' + ans + '입니다.'
    };
  }

  function buildRelPairCalc(a, b, sum, mode, topic) {
    const isAdd2Sub = mode !== 'sub2add';
    const base = isAdd2Sub
      ? { a: a, op: '+', b: b, res: sum }
      : { a: sum, op: '−', b: a, res: b };
    const t1 = isAdd2Sub
      ? { a: sum, op: '−', b: b, tag: '①', answer: a }
      : { a: b, op: '+', b: a, tag: '①', answer: sum };
    const t2 = isAdd2Sub
      ? { a: sum, op: '−', b: a, tag: '②', answer: b }
      : { a: a, op: '+', b: b, tag: '②', answer: sum };
    const ans1 = String(t1.answer);
    const ans2 = String(t2.answer);
    const visualData = {
      type: 'rel-pair',
      base: base,
      targets: [t1, t2],
      compact: false
    };
    const drillHTML = MathBank.visuals.render({
      type: 'rel-pair',
      base: base,
      targets: [t1, t2],
      compact: true
    });
    const maxLen = sum >= 10 ? 2 : 1;
    const fp = 'dr_rel_' + topic.id + '_' + (isAdd2Sub ? 'a2s' : 's2a') + '_' + a + '_' + b;
    return {
      fp: fp,
      unitId: '',
      gradeLabel: topic.grade + '학년 연산 · ' + topic.shortLabel,
      drillTopicId: topic.id,
      level: 2,
      isPureDrill: true,
      drillStyle: 'horiz',
      drillWide: true,
      drillHTML: drillHTML,
      prompt: isAdd2Sub
        ? '덧셈식을 보고 두 뺄셈식의 빈칸을 채워 보세요.'
        : '뺄셈식을 보고 두 덧셈식의 빈칸을 채워 보세요.',
      speechText: isAdd2Sub
        ? (a + ' 더하기 ' + b + '는 ' + sum + '입니다. ' + sum + ' 빼기 ' + b + '과 ' + sum + ' 빼기 ' + a + '은 각각 얼마인가요?')
        : (sum + ' 빼기 ' + a + '는 ' + b + '입니다. ' + b + ' 더하기 ' + a + '와 ' + a + ' 더하기 ' + b + '는 각각 얼마인가요?'),
      visual: visualData,
      inputType: 'multi-slot',
      slots: [
        { id: 's1', label: '①', maxLen: Math.max(2, maxLen) },
        { id: 's2', label: '②', maxLen: Math.max(2, maxLen) }
      ],
      answer: [ans1, ans2],
      answerDisplay: '① ' + ans1 + ', ② ' + ans2,
      hints: isAdd2Sub
        ? [
            '덧셈식 ' + a + ' + ' + b + ' = ' + sum + '에서 전체 수 ' + sum + '에서 한 수를 빼면 나머지 수가 나와요!',
            '① ' + sum + ' − ' + b + ' = ' + ans1 + ', ② ' + sum + ' − ' + a + ' = ' + ans2 + '이에요.'
          ]
        : [
            '뺄셈식 ' + sum + ' − ' + a + ' = ' + b + '에서 두 부분 수 ' + a + '과 ' + b + '를 더하면 전체 수 ' + sum + '이 돼요!',
            '① ' + b + ' + ' + a + ' = ' + ans1 + ', ② ' + a + ' + ' + b + ' = ' + ans2 + '이에요.'
          ],
      explanation: isAdd2Sub
        ? (a + ' + ' + b + ' = ' + sum + '이므로 ' + sum + ' − ' + b + ' = ' + ans1 + ', ' + sum + ' − ' + a + ' = ' + ans2 + '입니다.')
        : (sum + ' − ' + a + ' = ' + b + '이므로 ' + b + ' + ' + a + ' = ' + ans1 + ', ' + a + ' + ' + b + ' = ' + ans2 + '입니다.')
    };
  }

  function buildMake10ThreeCalc(nums, ringIdxA, ringIdxB, showRing, topic) {
    const a = nums[0], b = nums[1], c = nums[2];
    const p1 = nums[ringIdxA], p2 = nums[ringIdxB];
    const extraIdx = 3 - ringIdxA - ringIdxB;
    const extra = nums[extraIdx];
    const ans = 10 + extra;
    function wrapNum(n, idx, isCard) {
      if (showRing && (idx === ringIdxA || idx === ringIdxB)) {
        return '<span class="drill-ten-ring">' + n + '</span>';
      }
      return isCard ? ('<b>' + n + '</b>') : ('<span class="drill-n">' + n + '</span>');
    }
    const drillHTML =
      wrapNum(a, 0, false) + '<span class="drill-op">+</span>' +
      wrapNum(b, 1, false) + '<span class="drill-op">+</span>' +
      wrapNum(c, 2, false) + '<span class="drill-op">=</span>';
    const cardHTML =
      wrapNum(a, 0, true) + ' <b>+</b> ' +
      wrapNum(b, 1, true) + ' <b>+</b> ' +
      wrapNum(c, 2, true) + ' <b>=</b> <span class="inline-blank"></span>';
    const fp = 'dr_m10_' + topic.id + '_' + a + '_' + b + '_' + c;
    return {
      fp: fp,
      unitId: '',
      gradeLabel: topic.grade + '학년 연산 · ' + topic.shortLabel,
      drillTopicId: topic.id,
      level: showRing ? 1 : 2,
      isPureDrill: true,
      drillStyle: 'horiz',
      drillWide: true,
      drillHTML: drillHTML,
      prompt: showRing
        ? '동그라미 친 두 수로 10을 먼저 만들어 계산해 보세요.'
        : '합이 10이 되는 두 수를 O로 묶고 계산해 보세요.',
      speechText: a + ' 더하기 ' + b + ' 더하기 ' + c + '는 얼마인가요? 합이 10이 되는 두 수를 먼저 더해 보세요.',
      visual: { type: 'formula-card', html: cardHTML },
      inputType: 'keypad',
      answer: String(ans),
      answerDisplay: String(ans),
      hints: [
        '합이 10이 되는 두 수를 먼저 더해요: ' + p1 + ' + ' + p2 + ' = 10',
        '10 + ' + extra + ' = ' + ans + '이에요!'
      ],
      explanation: p1 + ' + ' + p2 + ' = 10이고, 10 + ' + extra + ' = ' + ans + '입니다.'
    };
  }

  /* ---------- 3학년 연산 보조 함수 (받아올림/내림 판정 · 과정 빈칸 · 세로 나눗셈 · 분수) ---------- */
  const PLACE_NAMES = ['일의', '십의', '백의', '천의', '만의'];

  function countAddCarries(a, b) {
    let x = a, y = b, c = 0, count = 0;
    while (x > 0 || y > 0) {
      const s = (x % 10) + (y % 10) + c;
      if (s >= 10) { c = 1; count++; }
      else c = 0;
      x = Math.floor(x / 10);
      y = Math.floor(y / 10);
    }
    return count;
  }

  function countSubBorrows(a, b) {
    let x = a, y = b, br = 0, count = 0;
    while (x > 0 || y > 0) {
      const d = (x % 10) - br - (y % 10);
      if (d < 0) { br = 1; count++; }
      else br = 0;
      x = Math.floor(x / 10);
      y = Math.floor(y / 10);
    }
    return count;
  }

  function mulHasCarry(a, b) {
    let x = a, carry = 0;
    while (x > 0) {
      const p = (x % 10) * b + carry;
      if (p >= 10) return true;
      carry = Math.floor(p / 10);
      x = Math.floor(x / 10);
    }
    return false;
  }

  function buildVerticalStepSpec(op, a, b) {
    if (op === '×' && b >= 11 && b % 10 !== 0) {
      const b1 = b % 10;
      const b10d = Math.floor(b / 10);
      const b10 = b10d * 10;
      const p1 = a * b1;
      const p2Raw = a * b10d;
      const p2Full = a * b10;
      const ans = a * b;
      const cols = Math.max(4, String(ans).length, String(a).length, String(b).length);
      return {
        mode: 'mul-2row',
        op: op,
        a: a,
        b: b,
        cols: cols,
        ans: ans,
        steps: [
          {
            id: 'p1',
            kind: 'partial1',
            expected: String(p1),
            display: String(p1),
            len: String(p1).length,
            shift: 0,
            label: '일의 자리 곱 (' + a + ' × ' + b1 + ')',
            hint: a + '에 일의 자리 ' + b1 + '을 곱해 보세요.'
          },
          {
            id: 'p2',
            kind: 'partial2',
            expected: String(p2Raw),
            accept: [String(p2Raw), String(p2Full)],
            display: String(p2Raw),
            len: String(p2Raw).length,
            shift: 1,
            label: '십의 자리 곱 (' + a + ' × ' + b10 + ')',
            hint: a + ' × ' + b10d + '을 구해 한 자리 왼쪽에 써요.'
          },
          {
            id: 'sum',
            kind: 'total',
            expected: String(ans),
            display: String(ans),
            len: String(ans).length,
            shift: 0,
            label: '두 곱 더하기',
            hint: p1 + ' + ' + p2Full + '을 더해 보세요.'
          }
        ]
      };
    }

    const ans = op === '+' ? a + b : (op === '−' ? a - b : a * b);
    const ansStr = String(ans);
    const cols = Math.max(String(a).length, String(b).length, ansStr.length);
    const steps = [];
    let carry = 0;
    let borrow = 0;
    const isMulTens = op === '×' && b >= 10 && b % 10 === 0;
    const mulB = isMulTens ? Math.floor(b / 10) : b;

    for (let placeIdx = 0; placeIdx < ansStr.length; placeIdx++) {
      const expDigit = ansStr[ansStr.length - 1 - placeIdx];
      const placeName = PLACE_NAMES[placeIdx] || ((placeIdx + 1) + '번째');
      let carryOut = 0;
      let borrowOut = 0;
      let hint = placeName + ' 자리를 계산해 보세요.';

      if (op === '+') {
        const da = Math.floor(a / Math.pow(10, placeIdx)) % 10;
        const db = Math.floor(b / Math.pow(10, placeIdx)) % 10;
        const sum = da + db + carry;
        carryOut = sum >= 10 ? 1 : 0;
        if (placeIdx === ansStr.length - 1 && da === 0 && db === 0 && carry > 0) {
          hint = '받아올림한 ' + carry + '을 그대로 써요.';
        } else {
          hint = da + ' + ' + db + (carry ? (' + ' + carry) : '') + ' = ' + sum + (carryOut ? (' → ' + expDigit + ' 쓰고 ' + carryOut + ' 올림!') : '이에요.');
        }
        carry = carryOut;
      } else if (op === '−') {
        const da = Math.floor(a / Math.pow(10, placeIdx)) % 10;
        const db = Math.floor(b / Math.pow(10, placeIdx)) % 10;
        const curA = da - borrow;
        if (curA < db) {
          borrowOut = 1;
          hint = (curA + 10) + ' − ' + db + ' = ' + expDigit + '이에요. (앞 자리에서 10 받아내림!)';
        } else {
          hint = curA + ' − ' + db + ' = ' + expDigit + '이에요.';
        }
        borrow = borrowOut;
      } else if (op === '×') {
        if (isMulTens && placeIdx === 0) {
          carryOut = 0;
          hint = b + '의 일의 자리가 0이므로 일의 자리에 0을 써요.';
        } else {
          const srcIdx = isMulTens ? (placeIdx - 1) : placeIdx;
          const da = Math.floor(a / Math.pow(10, srcIdx)) % 10;
          const prod = da * mulB + carry;
          carryOut = Math.floor(prod / 10);
          if (placeIdx === ansStr.length - 1 && Math.floor(a / Math.pow(10, srcIdx)) === 0 && carry > 0) {
            hint = '받아올림한 ' + carry + '을 그대로 써요.';
          } else {
            hint = da + ' × ' + mulB + (carry ? (' + ' + carry) : '') + ' = ' + prod + (carryOut ? (' → ' + expDigit + ' 쓰고 ' + carryOut + ' 올림!') : '이에요.');
          }
          carry = carryOut;
        }
      }

      steps.push({
        id: 'd' + placeIdx,
        kind: 'digit',
        col: cols - 1 - placeIdx,
        placeIdx: placeIdx,
        expected: expDigit,
        display: expDigit,
        len: 1,
        carryOut: carryOut,
        borrowOut: borrowOut,
        label: placeName + ' 자리',
        hint: hint
      });
    }

    return {
      mode: 'digit',
      op: op,
      a: a,
      b: b,
      cols: cols,
      ans: ans,
      steps: steps
    };
  }

  function buildBinaryStepCalc(op, a, b, ans, topic, hints) {
    const spec = buildVerticalStepSpec(op, a, b);
    const isTall = spec.mode === 'mul-2row';
    const fp = 'dr_' + topic.id + '_' + a + op + b + '_v';
    const drillHTML = MathBank.visuals.render({ type: 'vertical-calc', op: op, a: a, b: b, compact: true, extraSpace: isTall });

    return {
      fp: fp,
      unitId: '',
      gradeLabel: topic.grade + '학년 연산 · ' + topic.shortLabel,
      drillTopicId: topic.id,
      level: isTall ? 2 : 1,
      isPureDrill: true,
      drillStyle: 'vert',
      drillTall: isTall,
      drillHTML: drillHTML,
      prompt: '빈칸을 차례대로 채워 계산해 보세요.',
      speechText: a + ' ' + opSpeech(op) + ' ' + b + '는 얼마인가요?',
      visual: { type: 'vertical-steps', spec: spec },
      inputType: 'calc-steps',
      calcSteps: spec.steps,
      answer: String(ans),
      answerDisplay: String(ans),
      hints: hints,
      explanation: a + ' ' + op + ' ' + b + ' = ' + ans + '입니다.'
    };
  }

  function buildLongDivisionSpec(a, b) {
    const digits = String(a).split('').map(Number);
    const n = digits.length;
    let cur = 0;
    let started = false;
    const quotientCols = [];
    for (let k = 0; k < n; k++) quotientCols.push(null);
    const rows = [];
    const steps = [];

    for (let col = 0; col < n; col++) {
      cur = cur * 10 + digits[col];
      if (!started && cur < b && col < n - 1) continue;
      started = true;

      const placeName = PLACE_NAMES[n - 1 - col] || ((col + 1) + '번째');
      const qDigit = Math.floor(cur / b);
      const prod = qDigit * b;
      const rem = cur - prod;

      const qStepIdx = steps.length;
      steps.push({
        id: 'q' + col,
        kind: 'quotient',
        col: col,
        expected: String(qDigit),
        display: String(qDigit),
        len: 1,
        label: placeName + ' 몫',
        hint: cur + '을 ' + b + '로 나눈 몫을 구해 보세요.'
      });
      quotientCols[col] = qStepIdx;

      const prodStr = String(prod);
      const prodStepIdx = steps.length;
      steps.push({
        id: 'p' + col,
        kind: 'prod',
        endCol: col,
        span: Math.max(1, prodStr.length),
        expected: prodStr,
        display: prodStr,
        len: prodStr.length,
        label: '곱한 수 (' + b + ' × ' + qDigit + ')',
        hint: b + '에 몫 ' + qDigit + '을 곱해 보세요.'
      });
      rows.push({ kind: 'prod', endCol: col, span: Math.max(1, prodStr.length), stepIdx: prodStepIdx });

      const barSpan = Math.max(String(cur).length, prodStr.length);
      rows.push({ kind: 'bar', startCol: Math.max(0, col - barSpan + 1), endCol: col });

      if (col < n - 1) {
        const nextDigit = digits[col + 1];
        const nextCur = rem * 10 + nextDigit;
        const bringStr = rem > 0 ? String(nextCur) : String(nextDigit);
        const bringStepIdx = steps.length;
        steps.push({
          id: 'b' + col,
          kind: 'bring',
          endCol: col + 1,
          span: bringStr.length,
          expected: bringStr,
          accept: [bringStr, String(nextCur)],
          display: bringStr,
          len: bringStr.length,
          label: '빼고 내린 수',
          hint: cur + ' − ' + prod + ' = ' + rem + '이고, 다음 자리 ' + nextDigit + '을 내려 써요.'
        });
        rows.push({ kind: 'bring', endCol: col + 1, span: bringStr.length, stepIdx: bringStepIdx });
      } else {
        const remStr = String(rem);
        const remStepIdx = steps.length;
        steps.push({
          id: 'r',
          kind: 'rem',
          endCol: col,
          span: Math.max(1, remStr.length),
          expected: remStr,
          display: remStr,
          len: Math.max(1, remStr.length),
          label: '나머지',
          hint: cur + ' − ' + prod + '을 계산해 보세요.'
        });
        rows.push({ kind: 'rem', endCol: col, span: Math.max(1, remStr.length), stepIdx: remStepIdx });
      }

      cur = rem;
    }

    return {
      dividend: a,
      divisor: b,
      digits: digits,
      quotientCols: quotientCols,
      rows: rows,
      steps: steps,
      quotient: Math.floor(a / b),
      remainder: a % b
    };
  }

  function buildLongDivCalc(a, b, topic, isRemTopic, hints) {
    const spec = buildLongDivisionSpec(a, b);
    const q = spec.quotient;
    const r = spec.remainder;
    const ansStr = (isRemTopic || r > 0) ? (q + '…' + r) : String(q);
    const ansDisp = r > 0
      ? ('몫 ' + q + ', 나머지 ' + r)
      : (isRemTopic ? ('몫 ' + q + ', 나머지 0') : String(q));
    return {
      fp: 'dr_' + topic.id + '_' + a + '÷' + b + '_v',
      unitId: '',
      gradeLabel: topic.grade + '학년 연산 · ' + topic.shortLabel,
      drillTopicId: topic.id,
      level: 2,
      isPureDrill: true,
      drillStyle: 'vert',
      drillTall: true,
      drillHTML: MathBank.visuals.render({ type: 'long-division', spec: spec, compact: true, showBoxes: false }),
      prompt: '빈칸을 차례대로 채워 나눗셈을 해 보세요.',
      speechText: isRemTopic
        ? (a + ' 나누기 ' + b + '의 몫과 나머지를 구해 보세요.')
        : (a + ' 나누기 ' + b + '는 얼마인가요?'),
      visual: { type: 'long-division', spec: spec },
      inputType: 'calc-steps',
      calcSteps: spec.steps,
      expectedQuotient: String(q),
      expectedRemainder: String(r),
      hasRemainderInput: !!isRemTopic,
      answer: ansStr,
      answerDisplay: ansDisp,
      hints: hints,
      explanation: r > 0
        ? (a + ' ÷ ' + b + ' = ' + q + ' … ' + r + ' (검산: ' + b + ' × ' + q + ' + ' + r + ' = ' + a + ')')
        : (a + ' ÷ ' + b + ' = ' + q + ' (검산: ' + b + ' × ' + q + ' = ' + a + ')')
    };
  }

  function buildDivRemCalc(a, b, topic, hints) {
    const q = Math.floor(a / b);
    const r = a % b;
    return {
      fp: 'dr_' + topic.id + '_' + a + '÷' + b + '_h',
      unitId: '',
      gradeLabel: topic.grade + '학년 연산 · ' + topic.shortLabel,
      drillTopicId: topic.id,
      level: 2,
      isPureDrill: true,
      drillStyle: 'horiz',
      drillHTML:
        '<span class="drill-n">' + a + '</span><span class="drill-op">÷</span>' +
        '<span class="drill-n">' + b + '</span><span class="drill-op">=</span>',
      prompt: '나눗셈의 몫과 나머지를 구해 보세요.',
      speechText: a + ' 나누기 ' + b + '의 몫과 나머지를 구해 보세요.',
      visual: { type: 'formula-card', html: '<b>' + a + ' ÷ ' + b + '</b>' },
      inputType: 'div-rem',
      expectedQuotient: String(q),
      expectedRemainder: String(r),
      answer: q + '…' + r,
      answerDisplay: '몫 ' + q + ', 나머지 ' + r,
      hints: hints,
      explanation: a + ' ÷ ' + b + ' = ' + q + ' … ' + r + ' (검산: ' + b + ' × ' + q + ' + ' + r + ' = ' + a + ')'
    };
  }

  function renderFracHTML(f) {
    const frac = '<span class="mb-frac"><span class="mb-frac-n">' + f.n + '</span><span class="mb-frac-d">' + f.d + '</span></span>';
    if (f.w && f.w > 0) {
      return '<span class="mb-frac-wrap"><span class="mb-frac-w">' + f.w + '</span>' + frac + '</span>';
    }
    return '<span class="mb-frac-wrap">' + frac + '</span>';
  }

  function fracSpeech(f) {
    if (f.w && f.w > 0) {
      return f.w + '와 ' + f.d + '분의 ' + f.n;
    }
    return f.d + '분의 ' + f.n;
  }

  function makePureItem(rng, rawTopicId, styleMode) {
    const q = makePureItemRaw(rng, rawTopicId, styleMode);
    if (q && MathBank.ko && typeof MathBank.ko.fixQuestion === 'function') {
      MathBank.ko.fixQuestion(q);
    }
    return q;
  }

  function makePureItemRaw(rng, rawTopicId, styleMode) {
    const topic = getTopic(rawTopicId);
    const id = topic.id;
    const useVert = topic.supportsVert && (styleMode === 'vert' || (styleMode === 'mix' && rng.chance(0.45)));

    /* ---------- 1학년 ---------- */
    if (id === 'g1-compose') {
      const sum = rng.chance(0.45) ? 10 : rng.int(3, 9);
      const a = rng.int(1, sum - 1);
      const b = sum - a;
      return buildBinaryCalc('+', a, b, sum, useVert, topic, [
        a + '에서 ' + b + '만큼 이어 세어 보세요.',
        a + '과 ' + b + '를 모으면 얼마가 될까요?',
        a + ' + ' + b + ' = ' + sum + '이에요!'
      ]);
    }
    if (id === 'g1-split-9') {
      const whole = rng.int(2, 9);
      const a = rng.int(1, whole - 1);
      const b = whole - a;
      const hideLeft = rng.chance(0.5);
      const ans = hideLeft ? a : b;
      const shown = hideLeft ? b : a;
      const visSpec = {
        type: 'number-bond-box',
        whole: whole,
        left: hideLeft ? null : a,
        right: hideLeft ? b : null,
        blankSide: hideLeft ? 'left' : 'right',
        answer: ans,
        compact: false
      };
      const drillHTML = MathBank.visuals.render(Object.assign({}, visSpec, { compact: true }));
      return {
        fp: 'dr_' + topic.id + '_' + whole + '_' + a + '_' + (hideLeft ? 'L' : 'R'),
        unitId: '',
        gradeLabel: topic.grade + '학년 연산 · ' + topic.shortLabel,
        drillTopicId: topic.id,
        level: 1,
        isPureDrill: true,
        drillStyle: 'horiz',
        drillHTML: drillHTML,
        prompt: '두 수로 가르기 표의 빈칸에 알맞은 수를 써넣으세요.',
        speechText: whole + '을 ' + shown + '과 얼마로 가를 수 있나요?',
        visual: visSpec,
        inputType: 'keypad',
        answer: String(ans),
        answerDisplay: String(ans),
        hints: [
          whole + '을 두 수로 가르면 ' + shown + '과 얼마가 될까요?',
          shown + '에 얼마를 더하면 ' + whole + '이 되는지 생각해 보세요.',
          whole + '은 ' + a + '과 ' + b + '로 가를 수 있어요!'
        ],
        explanation: whole + '은 ' + a + '과 ' + b + '로 가를 수 있으므로 빈칸은 ' + ans + '입니다.'
      };
    }
    if (id === 'g1-split') {
      const a = rng.int(1, 9);
      const b = 10 - a;
      const hideLeft = rng.chance(0.5);
      return buildBoxCalc('+', a, b, 10, hideLeft, topic, [
        '10이 되는 짝꿍 수를 떠올려 보세요!',
        '손가락 10개 중에서 ' + (hideLeft ? b : a) + '개를 접으면 몇 개가 남을까요?',
        a + ' + ' + b + ' = 10이므로 □ = ' + (hideLeft ? a : b) + '이에요!'
      ]);
    }
    if (id === 'g1-add-1d-nc') {
      const a = rng.int(1, 8);
      const b = rng.int(1, 9 - a);
      return buildBinaryCalc('+', a, b, a + b, useVert, topic, [
        a + '에서 ' + b + '만큼 세어 올라가 보세요.',
        a + ' + ' + b + ' = ' + (a + b) + '이에요!'
      ]);
    }
    if (id === 'g1-add-1d-c') {
      const a = rng.int(2, 9);
      const b = rng.int(11 - a, 9);
      const need = 10 - a;
      return buildBinaryCalc('+', a, b, a + b, useVert, topic, [
        a + '에 ' + need + '을 먼저 더해 10을 만들어 보세요!',
        b + '를 ' + need + '과 ' + (b - need) + '로 가르면 10 + ' + (b - need) + '예요.',
        a + ' + ' + b + ' = ' + (a + b) + '이에요!'
      ]);
    }
    if (id === 'g1-sub-1d') {
      const a = rng.int(2, 9);
      const b = rng.int(1, a - 1);
      return buildBinaryCalc('−', a, b, a - b, useVert, topic, [
        a + '에서 ' + b + '만큼 거꾸로 세어 보세요.',
        a + ' − ' + b + ' = ' + (a - b) + '이에요!'
      ]);
    }
    if (id === 'g1-rel-1d') {
      const sum = rng.int(3, 9);
      let a = rng.int(1, sum - 1);
      if (a === sum - a) a = a > 1 ? a - 1 : a + 1;
      const b = sum - a;
      const mode = rng.chance(0.55) ? 'add2sub' : 'sub2add';
      return buildRelPairCalc(a, b, sum, mode, topic);
    }
    if (id === 'g1-sub-from-10') {
      const b = rng.int(1, 9);
      return buildBinaryCalc('−', 10, b, 10 - b, useVert, topic, [
        '10이 되는 짝꿍 수를 떠올려 보세요!',
        '10 − ' + b + ' = ' + (10 - b) + '이에요!'
      ]);
    }
    if (id === 'g1-sub-teen') {
      const a = rng.int(11, 18);
      const ones = a - 10;
      const b = rng.int(ones + 1, 9);
      return buildBinaryCalc('−', a, b, a - b, useVert, topic, [
        a + '을 10과 ' + ones + '으로 갈라 보세요!',
        '10 − ' + b + ' = ' + (10 - b) + '이고, 여기에 ' + ones + '을 더해요.',
        a + ' − ' + b + ' = ' + (a - b) + '이에요!'
      ]);
    }
    if (id === 'g1-addsub-cb-mix') {
      if (rng.chance(0.5)) {
        const a = rng.int(2, 9);
        const b = rng.int(11 - a, 9);
        const need = 10 - a;
        return buildBinaryCalc('+', a, b, a + b, useVert, topic, [
          '덧셈 기호(+)를 확인하고 ' + a + '에 ' + need + '을 먼저 더해 10을 만들어요!',
          a + ' + ' + b + ' = ' + (a + b) + '이에요!'
        ]);
      } else {
        const a = rng.int(11, 18);
        const ones = a - 10;
        const b = rng.int(ones + 1, 9);
        return buildBinaryCalc('−', a, b, a - b, useVert, topic, [
          '뺄셈 기호(−)를 확인하고 ' + a + '을 10과 ' + ones + '으로 갈라 10에서 먼저 빼요!',
          a + ' − ' + b + ' = ' + (a - b) + '이에요!'
        ]);
      }
    }
    if (id === 'g1-three-make10-a' || id === 'g1-three-make10-b') {
      const showRing = id === 'g1-three-make10-a';
      const p1 = rng.int(1, 9);
      const p2 = 10 - p1;
      let extra = rng.int(1, 9);
      for (let t = 0; t < 20 && (extra === p1 || extra === p2); t++) {
        extra = rng.int(1, 9);
      }
      if (extra === p1 || extra === p2) {
        extra = (p1 !== 1 && p2 !== 1) ? 1 : ((p1 !== 2 && p2 !== 2) ? 2 : 3);
      }
      const pairPos = rng.pick(['ab', 'bc', 'ac']);
      if (pairPos === 'ab') return buildMake10ThreeCalc([p1, p2, extra], 0, 1, showRing, topic);
      if (pairPos === 'bc') return buildMake10ThreeCalc([extra, p1, p2], 1, 2, showRing, topic);
      return buildMake10ThreeCalc([p1, extra, p2], 0, 2, showRing, topic);
    }
    if (id === 'g1-three-1d-cb') {
      if (rng.chance(0.5)) {
        const a = rng.int(2, 8);
        const b = rng.int(2, Math.min(9, 18 - a));
        const minC = Math.max(1, 11 - a - b);
        const maxC = Math.min(9, 19 - a - b);
        const c = rng.int(minC, maxC);
        return buildThreeCalc(a, '+', b, '+', c, a + b, a + b + c, topic);
      } else if (rng.chance(0.5)) {
        const a = rng.int(11, 17);
        const ones = a - 10;
        const b = rng.int(ones + 1, Math.min(9, a - 2));
        const mid = a - b;
        const c = rng.int(1, mid - 1);
        return buildThreeCalc(a, '−', b, '−', c, mid, mid - c, topic);
      } else {
        const a = rng.int(12, 19);
        const ones = a - 10;
        const b = rng.int(1, ones);
        const mid = a - b;
        const midOnes = mid - 10;
        const c = rng.int(midOnes + 1, 9);
        return buildThreeCalc(a, '−', b, '−', c, mid, mid - c, topic);
      }
    }
    if (id === 'g1-tens-plus-ones') {
      const t = rng.int(1, 9);
      const o = rng.int(1, 9);
      const a = t * 10;
      return buildBinaryCalc('+', a, o, a + o, useVert, topic, [
        '10개씩 묶음 ' + t + '개(' + a + ')와 낱개 ' + o + '개를 모으면 얼마일까요?',
        a + ' + ' + o + ' = ' + (a + o) + '이에요!'
      ]);
    }
    if (id === 'g1-2d1d-nc') {
      if (rng.chance(0.5)) {
        const t = rng.int(1, 8), o1 = rng.int(1, 8), o2 = rng.int(1, 9 - o1);
        const a = t * 10 + o1;
        return buildBinaryCalc('+', a, o2, a + o2, useVert, topic, [
          '십의 자리는 그대로 두고 일의 자리끼리만 더해요: ' + o1 + ' + ' + o2 + ' = ' + (o1 + o2),
          a + ' + ' + o2 + ' = ' + (a + o2) + '이에요!'
        ]);
      } else {
        const t = rng.int(1, 8), o1 = rng.int(2, 9), o2 = rng.int(1, o1 - 1);
        const a = t * 10 + o1;
        return buildBinaryCalc('−', a, o2, a - o2, useVert, topic, [
          '십의 자리는 그대로 두고 일의 자리끼리만 빼요: ' + o1 + ' − ' + o2 + ' = ' + (o1 - o2),
          a + ' − ' + o2 + ' = ' + (a - o2) + '이에요!'
        ]);
      }
    }
    if (id === 'g1-three-1d') {
      const mode = rng.pick(['pp', 'pm', 'mp', 'mm']);
      if (mode === 'pp') {
        const a = rng.int(2, 7), b = rng.int(2, 8), c = rng.int(1, Math.min(7, 18 - a - b));
        return buildThreeCalc(a, '+', b, '+', c, a + b, a + b + c, topic);
      } else if (mode === 'pm') {
        const a = rng.int(3, 8), b = rng.int(2, 7);
        const c = rng.int(1, Math.min(8, a + b - 1));
        return buildThreeCalc(a, '+', b, '−', c, a + b, a + b - c, topic);
      } else if (mode === 'mp') {
        const a = rng.int(5, 9), b = rng.int(1, a - 1), c = rng.int(1, 8);
        return buildThreeCalc(a, '−', b, '+', c, a - b, a - b + c, topic);
      } else {
        const a = rng.int(3, 9), b = rng.int(1, a - 1), mid = a - b;
        const c = rng.int(1, mid);
        return buildThreeCalc(a, '−', b, '−', c, mid, mid - c, topic);
      }
    }
    if (id === 'g1-box-9') {
      if (rng.chance(0.5)) {
        const sum = rng.int(3, 9), a = rng.int(1, sum - 1), b = sum - a;
        return buildBoxCalc('+', a, b, sum, rng.chance(0.5), topic, [
          sum + '이 되려면 얼마가 더 필요할까요?',
          a + ' + ' + b + ' = ' + sum + '이에요!'
        ]);
      } else {
        const whole = rng.int(3, 9), b = rng.int(1, whole - 1), res = whole - b;
        return buildBoxCalc('−', whole, b, res, rng.chance(0.5), topic, [
          '덧셈과 뺄셈의 관계를 떠올려 보세요!',
          whole + ' − ' + b + ' = ' + res + '이에요!'
        ]);
      }
    }
    if (id === 'g1-tens-nc') {
      if (rng.chance(0.5)) {
        const t1 = rng.int(1, 7), t2 = rng.int(1, 9 - t1);
        const a = t1 * 10, b = t2 * 10;
        return buildBinaryCalc('+', a, b, a + b, useVert, topic, [
          '10개씩 묶음끼리 더해요: ' + t1 + ' + ' + t2 + ' = ' + (t1 + t2),
          a + ' + ' + b + ' = ' + (a + b) + '이에요!'
        ]);
      } else {
        const t1 = rng.int(3, 9), t2 = rng.int(1, t1 - 1);
        const a = t1 * 10, b = t2 * 10;
        return buildBinaryCalc('−', a, b, a - b, useVert, topic, [
          '10개씩 묶음끼리 빼요: ' + t1 + ' − ' + t2 + ' = ' + (t1 - t2),
          a + ' − ' + b + ' = ' + (a - b) + '이에요!'
        ]);
      }
    }
    if (id === 'g1-2d2d-nc') {
      if (rng.chance(0.5)) {
        const t1 = rng.int(1, 7), t2 = rng.int(1, 9 - t1);
        const o1 = rng.int(1, 8), o2 = rng.int(1, 9 - o1);
        const a = t1 * 10 + o1, b = t2 * 10 + o2;
        return buildBinaryCalc('+', a, b, a + b, useVert, topic, [
          '일의 자리끼리: ' + o1 + ' + ' + o2 + ' = ' + (o1 + o2),
          '십의 자리끼리: ' + t1 + ' + ' + t2 + ' = ' + (t1 + t2) + ' → ' + (a + b)
        ]);
      } else {
        const t1 = rng.int(3, 9), t2 = rng.int(1, t1 - 1);
        const o1 = rng.int(2, 9), o2 = rng.int(1, o1 - 1);
        const a = t1 * 10 + o1, b = t2 * 10 + o2;
        return buildBinaryCalc('−', a, b, a - b, useVert, topic, [
          '일의 자리끼리: ' + o1 + ' − ' + o2 + ' = ' + (o1 - o2),
          '십의 자리끼리: ' + t1 + ' − ' + t2 + ' = ' + (t1 - t2) + ' → ' + (a - b)
        ]);
      }
    }
    if (id === 'g1-rel-2d') {
      let a = 24, b = 5;
      if (rng.chance(0.45)) {
        const t1 = rng.int(1, 8), o1 = rng.int(1, 8), o2 = rng.int(1, 9 - o1);
        a = t1 * 10 + o1;
        b = o2;
      } else {
        for (let tryN = 0; tryN < 80; tryN++) {
          const t1 = rng.int(1, 7), t2 = rng.int(1, 9 - t1);
          const o1 = rng.int(1, 8), o2 = rng.int(1, 9 - o1);
          const ca = t1 * 10 + o1, cb = t2 * 10 + o2;
          if (ca !== cb && ca + cb <= 99 && countAddCarries(ca, cb) === 0) {
            a = ca;
            b = cb;
            break;
          }
        }
      }
      const mode = rng.chance(0.55) ? 'add2sub' : 'sub2add';
      return buildRelPairCalc(a, b, a + b, mode, topic);
    }
    if (id === 'g1-add-2d1d-c') {
      const t = rng.int(1, 8), o1 = rng.int(3, 9), b = rng.int(10 - o1, 9);
      const a = t * 10 + o1;
      return buildBinaryCalc('+', a, b, a + b, useVert, topic, [
        '일의 자리끼리 더하면 ' + o1 + ' + ' + b + ' = ' + (o1 + b) + ' (10을 십의 자리로 올림!)',
        a + ' + ' + b + ' = ' + (a + b) + '이에요!'
      ]);
    }
    if (id === 'g1-sub-2d1d-b') {
      const t = rng.int(2, 9), o1 = rng.int(0, 6), b = rng.int(o1 + 1, 9);
      const a = t * 10 + o1;
      return buildBinaryCalc('−', a, b, a - b, useVert, topic, [
        '십의 자리에서 10을 빌려와 ' + (10 + o1) + ' − ' + b + ' = ' + (10 + o1 - b),
        a + ' − ' + b + ' = ' + (a - b) + '이에요!'
      ]);
    }

    /* ---------- 2학년 덧셈·뺄셈 ---------- */
    if (id === 'g2-add-2d1d-nc') {
      const t = rng.int(1, 8), o1 = rng.int(1, 8), b = rng.int(1, 9 - o1);
      const a = t * 10 + o1;
      return buildBinaryCalc('+', a, b, a + b, useVert, topic, [
        '일의 자리끼리 더해요: ' + o1 + ' + ' + b + ' = ' + (o1 + b),
        a + ' + ' + b + ' = ' + (a + b) + '이에요!'
      ]);
    }
    if (id === 'g2-add-2d1d-c') {
      const t = rng.int(1, 8), o1 = rng.int(2, 9), b = rng.int(10 - o1, 9);
      const a = t * 10 + o1;
      return buildBinaryCalc('+', a, b, a + b, useVert, topic, [
        '일의 자리 ' + o1 + ' + ' + b + ' = ' + (o1 + b) + ' → 십의 자리로 1 받아올림!',
        '십의 자리는 ' + t + ' + 1 = ' + (t + 1) + '이 돼요.',
        a + ' + ' + b + ' = ' + (a + b) + '이에요!'
      ]);
    }
    if (id === 'g2-add-2d2d-nc') {
      const t1 = rng.int(1, 7), t2 = rng.int(1, 9 - t1);
      const o1 = rng.int(1, 8), o2 = rng.int(1, 9 - o1);
      const a = t1 * 10 + o1, b = t2 * 10 + o2;
      return buildBinaryCalc('+', a, b, a + b, useVert, topic, [
        '일의 자리: ' + o1 + ' + ' + o2 + ' = ' + (o1 + o2),
        '십의 자리: ' + t1 + ' + ' + t2 + ' = ' + (t1 + t2),
        a + ' + ' + b + ' = ' + (a + b) + '이에요!'
      ]);
    }
    if (id === 'g2-add-2d2d-c') {
      const t1 = rng.int(1, 7), t2 = rng.int(1, Math.min(7, 8 - t1));
      const o1 = rng.int(2, 9), o2 = rng.int(10 - o1, 9);
      const a = t1 * 10 + o1, b = t2 * 10 + o2;
      return buildBinaryCalc('+', a, b, a + b, useVert, topic, [
        '일의 자리: ' + o1 + ' + ' + o2 + ' = ' + (o1 + o2) + ' → 1 받아올림!',
        '십의 자리: ' + t1 + ' + ' + t2 + ' + 1 = ' + (t1 + t2 + 1),
        a + ' + ' + b + ' = ' + (a + b) + '이에요!'
      ]);
    }
    if (id === 'g2-add-2d2d-c2') {
      const o1 = rng.int(1, 9), o2 = rng.int(10 - o1, 9);
      const t1 = rng.int(1, 9), t2 = rng.int(Math.max(1, 9 - t1), 9);
      const a = t1 * 10 + o1, b = t2 * 10 + o2;
      return buildBinaryCalc('+', a, b, a + b, useVert, topic, [
        '일의 자리: ' + o1 + ' + ' + o2 + ' = ' + (o1 + o2) + ' → 십의 자리로 1 올림!',
        '십의 자리: ' + t1 + ' + ' + t2 + ' + 1 = ' + (t1 + t2 + 1) + ' → 백의 자리로 1 올림!',
        a + ' + ' + b + ' = ' + (a + b) + '이에요!'
      ]);
    }
    if (id === 'g2-sub-2d1d-nc') {
      const t = rng.int(1, 9), o1 = rng.int(2, 9), b = rng.int(1, o1 - 1);
      const a = t * 10 + o1;
      return buildBinaryCalc('−', a, b, a - b, useVert, topic, [
        '일의 자리끼리 빼요: ' + o1 + ' − ' + b + ' = ' + (o1 - b),
        a + ' − ' + b + ' = ' + (a - b) + '이에요!'
      ]);
    }
    if (id === 'g2-sub-2d1d-b') {
      const t = rng.int(2, 9), o1 = rng.int(0, 7), b = rng.int(o1 + 1, 9);
      const a = t * 10 + o1;
      return buildBinaryCalc('−', a, b, a - b, useVert, topic, [
        o1 + '에서 ' + b + '을 뺄 수 없으니 십의 자리에서 10을 받아내려요!',
        (10 + o1) + ' − ' + b + ' = ' + (10 + o1 - b) + ', 십의 자리는 ' + (t - 1) + '이 남아요.',
        a + ' − ' + b + ' = ' + (a - b) + '이에요!'
      ]);
    }
    if (id === 'g2-sub-2d2d-nc') {
      const t1 = rng.int(3, 9), t2 = rng.int(1, t1 - 1);
      const o1 = rng.int(2, 9), o2 = rng.int(1, o1 - 1);
      const a = t1 * 10 + o1, b = t2 * 10 + o2;
      return buildBinaryCalc('−', a, b, a - b, useVert, topic, [
        '일의 자리: ' + o1 + ' − ' + o2 + ' = ' + (o1 - o2),
        '십의 자리: ' + t1 + ' − ' + t2 + ' = ' + (t1 - t2),
        a + ' − ' + b + ' = ' + (a - b) + '이에요!'
      ]);
    }
    if (id === 'g2-sub-2d2d-b') {
      const t1 = rng.int(3, 9), t2 = rng.int(1, t1 - 2);
      const o1 = rng.int(0, 7), o2 = rng.int(o1 + 1, 9);
      const a = t1 * 10 + o1, b = t2 * 10 + o2;
      return buildBinaryCalc('−', a, b, a - b, useVert, topic, [
        '일의 자리에서 받아내림해요: ' + (10 + o1) + ' − ' + o2 + ' = ' + (10 + o1 - o2),
        '십의 자리: ' + (t1 - 1) + ' − ' + t2 + ' = ' + (t1 - 1 - t2),
        a + ' − ' + b + ' = ' + (a - b) + '이에요!'
      ]);
    }
    if (id === 'g2-addsub-2d1d-mix') {
      if (rng.chance(0.5)) {
        const t = rng.int(1, 8), o1 = rng.int(2, 9), b = rng.int(10 - o1, 9);
        const a = t * 10 + o1;
        return buildBinaryCalc('+', a, b, a + b, useVert, topic, [
          '덧셈 기호(+) 확인! 일의 자리 ' + o1 + ' + ' + b + ' = ' + (o1 + b) + ' (1 올림)',
          a + ' + ' + b + ' = ' + (a + b) + '이에요!'
        ]);
      } else {
        const t = rng.int(2, 9), o1 = rng.int(0, 7), b = rng.int(o1 + 1, 9);
        const a = t * 10 + o1;
        return buildBinaryCalc('−', a, b, a - b, useVert, topic, [
          '뺄셈 기호(−) 확인! 십의 자리에서 10을 받아내려 ' + (10 + o1) + ' − ' + b + ' = ' + (10 + o1 - b),
          a + ' − ' + b + ' = ' + (a - b) + '이에요!'
        ]);
      }
    }
    if (id === 'g2-addsub-2d2d-mix') {
      if (rng.chance(0.5)) {
        const t1 = rng.int(1, 8), t2 = rng.int(1, 8);
        const o1 = rng.int(2, 9), o2 = rng.int(10 - o1, 9);
        const a = t1 * 10 + o1, b = t2 * 10 + o2;
        return buildBinaryCalc('+', a, b, a + b, useVert, topic, [
          '덧셈 기호(+) 확인! 일의 자리 ' + o1 + ' + ' + o2 + ' = ' + (o1 + o2) + ' → 1 올림!',
          a + ' + ' + b + ' = ' + (a + b) + '이에요!'
        ]);
      } else {
        const t1 = rng.int(3, 9), t2 = rng.int(1, t1 - 2);
        const o1 = rng.int(0, 7), o2 = rng.int(o1 + 1, 9);
        const a = t1 * 10 + o1, b = t2 * 10 + o2;
        return buildBinaryCalc('−', a, b, a - b, useVert, topic, [
          '뺄셈 기호(−) 확인! 일의 자리 받아내림: ' + (10 + o1) + ' − ' + o2 + ' = ' + (10 + o1 - o2),
          a + ' − ' + b + ' = ' + (a - b) + '이에요!'
        ]);
      }
    }
    if (id === 'g2-three-2d1d') {
      const mode = rng.pick(['pp', 'mm', 'pm', 'mp']);
      if (mode === 'pp') {
        const t = rng.int(1, 7), o = rng.int(3, 9), b = rng.int(10 - o, 9);
        const a = t * 10 + o, mid = a + b, c = rng.int(2, 9);
        return buildThreeCalc(a, '+', b, '+', c, mid, mid + c, topic);
      } else if (mode === 'mm') {
        const t = rng.int(3, 9), o = rng.int(0, 6), b = rng.int(o + 1, 9);
        const a = t * 10 + o, mid = a - b, c = rng.int(2, 9);
        return buildThreeCalc(a, '−', b, '−', c, mid, mid - c, topic);
      } else if (mode === 'pm') {
        const t = rng.int(2, 8), o = rng.int(2, 9), b = rng.int(10 - o, 9);
        const a = t * 10 + o, mid = a + b, c = rng.int(2, 9);
        return buildThreeCalc(a, '+', b, '−', c, mid, mid - c, topic);
      } else {
        const t = rng.int(2, 8), o = rng.int(0, 6), b = rng.int(o + 1, 9);
        const a = t * 10 + o, mid = a - b, c = rng.int(2, 9);
        return buildThreeCalc(a, '−', b, '+', c, mid, mid + c, topic);
      }
    }
    if (id === 'g2-three-2d') {
      const mode = rng.pick(['pm', 'mp', 'pp', 'mm']);
      if (mode === 'pm') {
        const a = rng.int(15, 48), b = rng.int(12, 35), mid = a + b;
        const c = rng.int(11, Math.min(39, mid - 5));
        return buildThreeCalc(a, '+', b, '−', c, mid, mid - c, topic);
      } else if (mode === 'mp') {
        const a = rng.int(35, 85), b = rng.int(12, a - 10), mid = a - b;
        const c = rng.int(11, Math.min(35, 99 - mid));
        return buildThreeCalc(a, '−', b, '+', c, mid, mid + c, topic);
      } else if (mode === 'pp') {
        const a = rng.int(12, 35), b = rng.int(12, 30), c = rng.int(10, 99 - a - b);
        return buildThreeCalc(a, '+', b, '+', c, a + b, a + b + c, topic);
      } else {
        const a = rng.int(45, 99), b = rng.int(11, Math.min(45, a - 12)), mid = a - b;
        const c = rng.int(10, mid - 1);
        return buildThreeCalc(a, '−', b, '−', c, mid, mid - c, topic);
      }
    }
    if (id === 'g2-addsub-box') {
      const isAdd = rng.chance(0.5);
      const hideLeft = rng.chance(0.45);
      if (isAdd) {
        const a = rng.int(12, 48), b = rng.int(11, 45), sum = a + b;
        return buildBoxCalc('+', a, b, sum, hideLeft, topic, [
          '덧셈에서 모르는 수는 합에서 다른 수를 빼서 구해요!',
          sum + ' − ' + (hideLeft ? b : a) + ' = ' + (hideLeft ? a : b),
          '□ = ' + (hideLeft ? a : b) + '이에요!'
        ]);
      } else {
        const b = rng.int(11, 38), diff = rng.int(12, 49), a = b + diff;
        return buildBoxCalc('−', a, b, diff, hideLeft, topic, [
          hideLeft ? ('빼기 앞의 큰 수 □는 ' + diff + ' + ' + b + '로 구해요!') : ('빼는 수 □는 ' + a + ' − ' + diff + '로 구해요!'),
          '□ = ' + (hideLeft ? a : b) + '이에요!'
        ]);
      }
    }

    /* ---------- 2학년 곱셈구구 (개별 단) ---------- */
    const mulMatch = /^g2-mul-([2-9])$/.exec(id);
    if (mulMatch) {
      const dan = Number(mulMatch[1]);
      const b = rng.int(1, 9);
      const ans = dan * b;
      return buildBinaryCalc('×', dan, b, ans, useVert, topic, [
        dan + '단 곱셈구구를 떠올려 보세요.',
        b > 1 ? (dan + ' × ' + (b - 1) + ' = ' + (dan * (b - 1)) + '에서 ' + dan + '을 더해 보세요.') : (dan + '이 1개면 ' + dan + '이에요.'),
        dan + ' × ' + b + ' = ' + ans + '이에요!'
      ]);
    }
    if (id === 'g2-mul-01') {
      const z = rng.pick([0, 1]);
      const n = rng.int(1, 9);
      const flip = rng.chance(0.5);
      const a = flip ? n : z;
      const b = flip ? z : n;
      const ans = a * b;
      return buildBinaryCalc('×', a, b, ans, useVert, topic, [
        z === 0 ? '어떤 수에 0을 곱하면 언제나 0이에요!' : '어떤 수에 1을 곱하면 그 수 그대로예요!',
        a + ' × ' + b + ' = ' + ans + '이에요!'
      ]);
    }
    if (id === 'g2-mul-box-r') {
      const a = rng.int(2, 9), b = rng.int(2, 9), prod = a * b;
      return buildBoxCalc('×', a, b, prod, false, topic, [
        a + '단에서 곱이 ' + prod + '이 되는 식을 찾아요.',
        a + ' × ' + b + ' = ' + prod + '이므로 □ = ' + b + '이에요!'
      ]);
    }
    if (id === 'g2-mul-box-l') {
      const a = rng.int(2, 9), b = rng.int(2, 9), prod = a * b;
      return buildBoxCalc('×', a, b, prod, true, topic, [
        b + '을 곱해서 ' + prod + '이 되는 수를 찾아요.',
        a + ' × ' + b + ' = ' + prod + '이므로 □ = ' + a + '이에요!'
      ]);
    }
    if (id === 'g2-mul-box') {
      const a = rng.int(2, 9), b = rng.int(2, 9), prod = a * b;
      const hideLeft = rng.chance(0.45);
      return buildBoxCalc('×', a, b, prod, hideLeft, topic, [
        (hideLeft ? b : a) + '단에서 곱이 ' + prod + '이 되는 식을 찾아요.',
        a + ' × ' + b + ' = ' + prod + '이므로 □ = ' + (hideLeft ? a : b) + '이에요!'
      ]);
    }

    /* ---------- 3-1 덧셈 · 뺄셈 (11종 · 네 자리 제외) ---------- */
    if (id === 'g3-add-3d-h0') {
      let a = 230, b = 450;
      for (let t = 0; t < 80; t++) {
        const isH = rng.chance(0.4);
        const h1 = rng.int(1, 7), h2 = rng.int(1, 9 - h1);
        const t1 = isH ? 0 : rng.int(1, 8), t2 = isH ? 0 : rng.int(1, 9 - t1);
        const ca = h1 * 100 + t1 * 10, cb = h2 * 100 + t2 * 10;
        if (ca + cb < 1000 && countAddCarries(ca, cb) === 0) { a = ca; b = cb; break; }
      }
      const hints = [
        '백의 자리와 십의 자리를 각각 더해 보아요.',
        a + ' + ' + b + ' = ' + (a + b) + '이에요!'
      ];
      return buildBinaryCalc('+', a, b, a + b, useVert, topic, hints);
    }
    if (id === 'g3-add-3d-nc') {
      const h1 = rng.int(1, 7), h2 = rng.int(1, 9 - h1);
      const t1 = rng.int(0, 8), t2 = rng.int(0, 9 - t1);
      const o1 = rng.int(1, 8), o2 = rng.int(1, 9 - o1);
      const a = h1 * 100 + t1 * 10 + o1, b = h2 * 100 + t2 * 10 + o2;
      const hints = [
        '일의 자리 → 십의 자리 → 백의 자리 순서대로 더해요.',
        a + ' + ' + b + ' = ' + (a + b) + '이에요!'
      ];
      return buildBinaryCalc('+', a, b, a + b, useVert, topic, hints);
    }
    if (id === 'g3-add-3d-c1') {
      let a = 347, b = 225;
      for (let t = 0; t < 160; t++) {
        const ca = rng.int(111, 899), cb = rng.int(101, 899);
        if (countAddCarries(ca, cb) === 1) { a = ca; b = cb; break; }
      }
      const hints = [
        '받아올림이 1번만 생겨요. 어느 자리인지 찾아 표시해 두어요!',
        a + ' + ' + b + ' = ' + (a + b) + '이에요!'
      ];
      return buildBinaryCalc('+', a, b, a + b, useVert, topic, hints);
    }
    if (id === 'g3-add-3d-c2') {
      let a = 568, b = 375;
      for (let t = 0; t < 200; t++) {
        const ca = rng.int(145, 899), cb = rng.int(145, 899);
        if (countAddCarries(ca, cb) === 2) { a = ca; b = cb; break; }
      }
      const hints = [
        '받아올림이 2번 생겨요. 올림한 1을 빠뜨리지 말고 더해요!',
        a + ' + ' + b + ' = ' + (a + b) + '이에요!'
      ];
      return buildBinaryCalc('+', a, b, a + b, useVert, topic, hints);
    }
    if (id === 'g3-add-3d-c3') {
      let a = 678, b = 589;
      for (let t = 0; t < 240; t++) {
        const ca = rng.int(255, 989), cb = rng.int(255, 989);
        if (countAddCarries(ca, cb) === 3) { a = ca; b = cb; break; }
      }
      const hints = [
        '일·십·백의 자리에서 모두 받아올림이 생겨 1000이 넘어요!',
        a + ' + ' + b + ' = ' + (a + b) + '이에요!'
      ];
      return buildBinaryCalc('+', a, b, a + b, useVert, topic, hints);
    }
    if (id === 'g3-sub-3d-h0') {
      let a = 780, b = 240;
      for (let t = 0; t < 80; t++) {
        const isH = rng.chance(0.4);
        const h1 = rng.int(3, 9), h2 = rng.int(1, h1 - 1);
        const t1 = isH ? 0 : rng.int(2, 9), t2 = isH ? 0 : rng.int(1, t1);
        const ca = h1 * 100 + t1 * 10, cb = h2 * 100 + t2 * 10;
        if (ca > cb && countSubBorrows(ca, cb) === 0) { a = ca; b = cb; break; }
      }
      const hints = [
        '백의 자리와 십의 자리에서 각각 빼 보아요.',
        a + ' − ' + b + ' = ' + (a - b) + '이에요!'
      ];
      return buildBinaryCalc('−', a, b, a - b, useVert, topic, hints);
    }
    if (id === 'g3-sub-3d-nc') {
      const h1 = rng.int(3, 9), h2 = rng.int(1, h1 - 1);
      const t1 = rng.int(1, 9), t2 = rng.int(0, t1);
      const o1 = rng.int(2, 9), o2 = rng.int(1, o1);
      const a = h1 * 100 + t1 * 10 + o1, b = h2 * 100 + t2 * 10 + o2;
      const hints = [
        '일의 자리 → 십의 자리 → 백의 자리 순서대로 빼요.',
        a + ' − ' + b + ' = ' + (a - b) + '이에요!'
      ];
      return buildBinaryCalc('−', a, b, a - b, useVert, topic, hints);
    }
    if (id === 'g3-sub-3d-b1') {
      let a = 763, b = 382;
      for (let t = 0; t < 160; t++) {
        const ca = rng.int(210, 999), cb = rng.int(101, ca - 20);
        if (countSubBorrows(ca, cb) === 1) { a = ca; b = cb; break; }
      }
      const hints = [
        '받아내림이 1번만 생겨요. 빌려 준 자리는 1 작아져요!',
        a + ' − ' + b + ' = ' + (a - b) + '이에요!'
      ];
      return buildBinaryCalc('−', a, b, a - b, useVert, topic, hints);
    }
    if (id === 'g3-sub-3d-b') {
      let a = 702, b = 484;
      for (let t = 0; t < 180; t++) {
        const ca = rng.int(300, 988), cb = rng.int(111, ca - 25);
        if (countSubBorrows(ca, cb) === 2) { a = ca; b = cb; break; }
      }
      const hints = [
        '받아내림이 2번 생겨요. 십의 자리와 백의 자리를 꼼꼼히 확인해요!',
        a + ' − ' + b + ' = ' + (a - b) + '이에요!'
      ];
      return buildBinaryCalc('−', a, b, a - b, useVert, topic, hints);
    }
    if (id === 'g3-addsub-3d') {
      if (rng.chance(0.5)) {
        let a = 468, b = 357;
        for (let t = 0; t < 160; t++) {
          const ca = rng.int(125, 899), cb = rng.int(125, 899);
          if (countAddCarries(ca, cb) >= 1) { a = ca; b = cb; break; }
        }
        return buildBinaryCalc('+', a, b, a + b, useVert, topic, [
          '덧셈 기호(+)를 확인하고 각 자리의 받아올림을 챙겨요.',
          a + ' + ' + b + ' = ' + (a + b) + '이에요!'
        ]);
      }
      let a = 732, b = 458;
      for (let t = 0; t < 160; t++) {
        const ca = rng.int(250, 995), cb = rng.int(111, ca - 25);
        if (countSubBorrows(ca, cb) >= 1) { a = ca; b = cb; break; }
      }
      return buildBinaryCalc('−', a, b, a - b, useVert, topic, [
        '뺄셈 기호(−)를 확인하고 받아내림을 꼼꼼히 계산해요.',
        a + ' − ' + b + ' = ' + (a - b) + '이에요!'
      ]);
    }
    if (id === 'g3-three-3d') {
      const mode = rng.pick(['pm', 'mp', 'pp', 'mm']);
      if (mode === 'pm') {
        const a = rng.int(120, 580), b = rng.int(110, 410), mid = a + b;
        const c = rng.int(100, Math.min(480, mid - 20));
        return buildThreeCalc(a, '+', b, '−', c, mid, mid - c, topic);
      } else if (mode === 'mp') {
        const a = rng.int(320, 950), b = rng.int(110, a - 100), mid = a - b;
        const c = rng.int(110, Math.min(550, 999 - mid));
        return buildThreeCalc(a, '−', b, '+', c, mid, mid + c, topic);
      } else if (mode === 'pp') {
        const a = rng.int(110, 380), b = rng.int(110, 350), c = rng.int(100, 320);
        return buildThreeCalc(a, '+', b, '+', c, a + b, a + b + c, topic);
      } else {
        const a = rng.int(580, 990), b = rng.int(110, 320), mid = a - b;
        const c = rng.int(100, Math.max(105, mid - 20));
        return buildThreeCalc(a, '−', b, '−', c, mid, mid - c, topic);
      }
    }

    /* ---------- 3-1 나눗셈 · 곱셈 (9종) ---------- */
    if (id === 'g3-div-basic') {
      const b = rng.int(2, 9), q = rng.int(2, 9), a = b * q;
      return buildBinaryCalc('÷', a, b, q, false, topic, [
        b + '단 곱셈구구에서 ' + b + ' × □ = ' + a + '이 되는 수를 찾아요!',
        b + ' × ' + q + ' = ' + a + '이므로 몫은 ' + q + '이에요!'
      ]);
    }
    if (id === 'g3-div-rel') {
      let f1 = rng.int(2, 9), f2 = rng.int(2, 9);
      if (f1 === f2) f2 = f1 < 9 ? f1 + 1 : f1 - 1;
      const prod = f1 * f2;
      const mulToDiv = rng.chance(0.5);
      if (mulToDiv) {
        const askDivisor = rng.chance(0.5);
        const ans = askDivisor ? f1 : f2;
        const shown = askDivisor ? f2 : f1;
        return {
          fp: 'dr_' + topic.id + '_m2d_' + f1 + '_' + f2 + '_' + (askDivisor ? '1' : '2'),
          unitId: '',
          gradeLabel: topic.grade + '학년 연산 · ' + topic.shortLabel,
          drillTopicId: topic.id,
          level: 1,
          isPureDrill: true,
          drillStyle: 'horiz',
          drillHTML:
            '<div class="drill-rel-wrap">' +
              '<div class="drill-rel-hint">' + f1 + ' × ' + f2 + ' = ' + prod + '</div>' +
              '<div class="drill-rel-eq"><span class="drill-n">' + prod + '</span><span class="drill-op">÷</span><span class="drill-n">' + shown + '</span><span class="drill-op">=</span><span class="drill-blank is-box"></span></div>' +
            '</div>',
          prompt: '곱셈식을 보고 나눗셈의 몫을 구해 보세요.',
          speechText: f1 + ' 곱하기 ' + f2 + '는 ' + prod + '입니다. ' + prod + ' 나누기 ' + shown + '은 얼마인가요?',
          visual: { type: 'formula-card', html: '<div style="font-size:.85em;color:#64748B;margin-bottom:4px;">' + f1 + ' × ' + f2 + ' = ' + prod + '</div><b>' + prod + ' ÷ ' + shown + ' =</b> <span class="inline-blank sm"></span>' },
          inputType: 'keypad',
          answer: String(ans),
          answerDisplay: String(ans),
          hints: [
            f1 + ' × ' + f2 + ' = ' + prod + '을 나눗셈으로 바꾸어 보아요.',
            prod + ' ÷ ' + shown + ' = ' + ans + '이에요!'
          ],
          explanation: f1 + ' × ' + f2 + ' = ' + prod + '이므로 ' + prod + ' ÷ ' + shown + ' = ' + ans + '입니다.'
        };
      }
      const askFirst = rng.chance(0.5);
      const ans = askFirst ? f1 : f2;
      const shown = askFirst ? f2 : f1;
      return {
        fp: 'dr_' + topic.id + '_d2m_' + f1 + '_' + f2 + '_' + (askFirst ? '1' : '2'),
        unitId: '',
        gradeLabel: topic.grade + '학년 연산 · ' + topic.shortLabel,
        drillTopicId: topic.id,
        level: 1,
        isPureDrill: true,
        drillStyle: 'horiz',
        drillHTML:
          '<div class="drill-rel-wrap">' +
            '<div class="drill-rel-hint">' + prod + ' ÷ ' + f1 + ' = ' + f2 + '</div>' +
            '<div class="drill-rel-eq"><span class="drill-n">' + shown + '</span><span class="drill-op">×</span><span class="drill-blank is-box"></span><span class="drill-op">=</span><span class="drill-n">' + prod + '</span></div>' +
          '</div>',
        prompt: '나눗셈식을 보고 □ 안에 알맞은 수를 구해 보세요.',
        speechText: prod + ' 나누기 ' + f1 + '은 ' + f2 + '입니다. ' + shown + ' 곱하기 네모는 ' + prod + '일 때 네모는 얼마인가요?',
        visual: { type: 'formula-card', html: '<div style="font-size:.85em;color:#64748B;margin-bottom:4px;">' + prod + ' ÷ ' + f1 + ' = ' + f2 + '</div><b>' + shown + ' ×</b> <span class="inline-blank sm"></span> <b>= ' + prod + '</b>' },
        inputType: 'keypad',
        answer: String(ans),
        answerDisplay: String(ans),
        hints: [
          '나눗셈식 ' + prod + ' ÷ ' + f1 + ' = ' + f2 + '는 곱셈식 ' + f1 + ' × ' + f2 + ' = ' + prod + '과 연결되어 있어요.',
          shown + ' × ' + ans + ' = ' + prod + '이므로 □ = ' + ans + '이에요!'
        ],
        explanation: prod + ' ÷ ' + f1 + ' = ' + f2 + '이므로 ' + shown + ' × ' + ans + ' = ' + prod + '입니다.'
      };
    }
    if (id === 'g3-div-box') {
      const b = rng.int(2, 9), q = rng.int(1, 9), a = b * q;
      const hideLeft = rng.chance(0.55);
      return buildBoxCalc('÷', a, b, q, hideLeft, topic, [
        hideLeft
          ? ('□ = ' + q + ' × ' + b + ' 로 구할 수 있어요!')
          : (b + ' × ' + q + ' = ' + a + '이 되는 나누는 수를 찾아요.'),
        '□ = ' + (hideLeft ? a : b) + '이에요!'
      ]);
    }
    if (id === 'g3-mul-tens') {
      const t = rng.int(1, 9), a = t * 10, b = rng.int(2, 9);
      const hints = [
        t + ' × ' + b + ' = ' + (t * b) + '에 0을 하나 붙여요.',
        a + ' × ' + b + ' = ' + (a * b) + '이에요!'
      ];
      return buildBinaryCalc('×', a, b, a * b, useVert, topic, hints);
    }
    if (id === 'g3-mul-2d1d-nc') {
      const b = rng.pick([2, 3, 4]);
      const maxD = Math.floor(9 / b);
      const t = rng.int(1, maxD), o = rng.int(1, maxD);
      const a = t * 10 + o;
      const hints = [
        '일의 자리 ' + o + ' × ' + b + ' = ' + (o * b) + ', 십의 자리 ' + (t * 10) + ' × ' + b + ' = ' + (t * 10 * b),
        a + ' × ' + b + ' = ' + (a * b) + '이에요!'
      ];
      return buildBinaryCalc('×', a, b, a * b, useVert, topic, hints);
    }
    if (id === 'g3-mul-2d1d-c10' || id === 'g3-mul-2d1d-c1' || id === 'g3-mul-2d1d-c12' || id === 'g3-mul-2d1d-c') {
      const sub = id === 'g3-mul-2d1d-c10' ? 'tens'
        : (id === 'g3-mul-2d1d-c1' ? 'ones'
        : (id === 'g3-mul-2d1d-c12' ? 'both' : rng.pick(['tens', 'ones', 'both'])));
      let a = sub === 'tens' ? 42 : (sub === 'ones' ? 16 : 36);
      let b = sub === 'tens' ? 3 : 4;
      for (let tryN = 0; tryN < 200; tryN++) {
        const cb = rng.int(2, 9);
        const ct = rng.int(1, 9);
        const co = rng.int(1, 9);
        const c1 = Math.floor((co * cb) / 10);
        const onesCarry = co * cb >= 10;
        const tensCarry = ct * cb + c1 >= 10;
        if (sub === 'tens' && !onesCarry && tensCarry) { a = ct * 10 + co; b = cb; break; }
        if (sub === 'ones' && onesCarry && !tensCarry) { a = ct * 10 + co; b = cb; break; }
        if (sub === 'both' && onesCarry && tensCarry) { a = ct * 10 + co; b = cb; break; }
      }
      const o = a % 10, t = Math.floor(a / 10);
      const hints = [
        '일의 자리 ' + o + ' × ' + b + ' = ' + (o * b) + (o * b >= 10 ? (' (올림 ' + Math.floor((o * b) / 10) + '!)') : ''),
        '십의 자리 ' + t + ' × ' + b + '에 받아올림을 더해 계산해요.',
        a + ' × ' + b + ' = ' + (a * b) + '이에요!'
      ];
      return buildBinaryCalc('×', a, b, a * b, useVert, topic, hints);
    }

    /* ---------- 3-2 곱셈 (5종) ---------- */
    if (id === 'g3-mul-3d1d-nc') {
      let a = 213, b = 3;
      for (let tryN = 0; tryN < 120; tryN++) {
        const cb = rng.int(2, 4);
        const maxD = Math.floor(9 / cb);
        const ch = rng.int(1, maxD), ct = rng.int(0, maxD), co = rng.int(1, maxD);
        const ca = ch * 100 + ct * 10 + co;
        if (!mulHasCarry(ca, cb)) { a = ca; b = cb; break; }
      }
      const hints = [
        '각 자리에 ' + b + '을 올림 없이 차례대로 곱해요.',
        a + ' × ' + b + ' = ' + (a * b) + '이에요!'
      ];
      return buildBinaryCalc('×', a, b, a * b, useVert, topic, hints);
    }
    if (id === 'g3-mul-3d1d') {
      let a = 247, b = 4;
      for (let tryN = 0; tryN < 120; tryN++) {
        const ca = rng.int(112, 899);
        const cb = rng.int(2, 9);
        if (mulHasCarry(ca, cb)) { a = ca; b = cb; break; }
      }
      const hints = [
        '일의 자리 → 십의 자리 → 백의 자리 순서로 ' + b + '을 곱해 올려요.',
        a + ' × ' + b + ' = ' + (a * b) + '이에요!'
      ];
      return buildBinaryCalc('×', a, b, a * b, useVert, topic, hints);
    }
    if (id === 'g3-mul-tens-tens') {
      const a1 = rng.int(1, 9), b1 = rng.int(1, 9);
      const a = a1 * 10, b = b1 * 10;
      const hints = [
        a1 + ' × ' + b1 + ' = ' + (a1 * b1) + '에 0을 두 개 붙여요.',
        a + ' × ' + b + ' = ' + (a * b) + '이에요!'
      ];
      return buildBinaryCalc('×', a, b, a * b, useVert, topic, hints);
    }
    if (id === 'g3-mul-2d-tens') {
      let a = rng.int(11, 99);
      if (a % 10 === 0) a += rng.int(1, 9);
      const b = rng.int(1, 9) * 10;
      const hints = [
        a + ' × ' + Math.floor(b / 10) + ' = ' + (a * Math.floor(b / 10)) + '에 0을 하나 붙여요.',
        a + ' × ' + b + ' = ' + (a * b) + '이에요!'
      ];
      return buildBinaryCalc('×', a, b, a * b, useVert, topic, hints);
    }
    if (id === 'g3-mul-2d2d') {
      let a = rng.int(12, 89);
      let b = rng.int(11, 89);
      if (b % 10 === 0) b += rng.int(1, 9);
      const b1 = b % 10, b10 = Math.floor(b / 10) * 10;
      const hints = [
        '먼저 ' + a + ' × ' + b1 + ' = ' + (a * b1) + ', 다음 ' + a + ' × ' + b10 + ' = ' + (a * b10),
        '두 값을 더하면 ' + (a * b1) + ' + ' + (a * b10) + ' = ' + (a * b) + '이에요!'
      ];
      return useVert ? buildBinaryStepCalc('×', a, b, a * b, topic, hints) : buildBinaryCalc('×', a, b, a * b, false, topic, hints);
    }

    /* ---------- 3-2 나눗셈 (7종) ---------- */
    if (id === 'g3-div-tens') {
      const b = rng.int(2, 4);
      const qt = rng.int(1, Math.floor(9 / b));
      const a = b * qt * 10;
      const q = Math.floor(a / b);
      const hints = [
        Math.floor(a / 10) + ' ÷ ' + b + ' = ' + qt + '에 0을 하나 붙여요.',
        a + ' ÷ ' + b + ' = ' + q + '이에요!'
      ];
      return useVert ? buildLongDivCalc(a, b, topic, false, hints) : buildBinaryCalc('÷', a, b, q, false, topic, hints);
    }
    if (id === 'g3-div-2d1d-nc') {
      let a = 84, b = 4;
      for (let tryN = 0; tryN < 120; tryN++) {
        const cb = rng.int(2, 4);
        const qt = rng.int(1, Math.floor(9 / cb));
        const qo = rng.int(1, Math.floor(9 / cb));
        const ca = (qt * 10 + qo) * cb;
        if (ca >= 22 && ca <= 99) { a = ca; b = cb; break; }
      }
      const q = Math.floor(a / b);
      const hints = [
        '십의 자리와 일의 자리를 각각 ' + b + '로 나누어 몫을 구해요.',
        b + ' × ' + q + ' = ' + a + '이므로 몫은 ' + q + '이에요!'
      ];
      return useVert ? buildLongDivCalc(a, b, topic, false, hints) : buildBinaryCalc('÷', a, b, q, false, topic, hints);
    }
    if (id === 'g3-div-2d1d') {
      let a = 45, b = 3;
      for (let tryN = 0; tryN < 160; tryN++) {
        const cb = rng.int(2, 7);
        const cq = rng.int(11, Math.max(12, Math.floor(99 / cb)));
        const ca = cb * cq;
        const tens = Math.floor(ca / 10);
        if (ca <= 99 && tens >= cb && tens % cb !== 0) { a = ca; b = cb; break; }
      }
      const q = Math.floor(a / b);
      const hints = [
        '십의 자리를 ' + b + '로 나눈 나머지와 일의 자리를 내려 함께 나누어요.',
        b + ' × ' + q + ' = ' + a + '이므로 정답은 ' + q + '이에요!'
      ];
      return useVert ? buildLongDivCalc(a, b, topic, false, hints) : buildBinaryCalc('÷', a, b, q, false, topic, hints);
    }
    if (id === 'g3-div-2d1d-rem') {
      let a = 44, b = 3;
      const twoDigitQ = rng.chance(0.55);
      for (let tryN = 0; tryN < 180; tryN++) {
        const cb = rng.int(2, 9);
        const minA = twoDigitQ ? Math.max(11, cb * 10) : Math.max(11, cb * 2);
        const maxA = twoDigitQ ? 99 : Math.min(99, cb * 10 - 1);
        if (minA >= maxA) continue;
        const ca = rng.int(minA, maxA);
        if (ca % cb !== 0) { a = ca; b = cb; break; }
      }
      const q = Math.floor(a / b), r = a % b;
      const hints = [
        '나머지는 나누는 수(' + b + ')보다 항상 작아야 해요!',
        b + ' × ' + q + ' + ' + r + ' = ' + a + '이므로 몫 ' + q + ', 나머지 ' + r + '이에요!'
      ];
      return useVert ? buildLongDivCalc(a, b, topic, true, hints) : buildDivRemCalc(a, b, topic, hints);
    }
    if (id === 'g3-div-3d1d-nr') {
      let a = 432, b = 4;
      for (let tryN = 0; tryN < 180; tryN++) {
        const cb = rng.int(2, 9);
        const minQ = Math.ceil(100 / cb);
        const maxQ = Math.floor(999 / cb);
        const cq = rng.int(minQ, maxQ);
        const ca = cb * cq;
        if (ca >= 100 && ca <= 999) { a = ca; b = cb; break; }
      }
      const q = Math.floor(a / b);
      const hints = [
        '백의 자리에서 못 나누면 십의 자리까지 묶어서 나누어 보세요!',
        b + ' × ' + q + ' = ' + a + '이므로 몫은 ' + q + '이에요!'
      ];
      return useVert ? buildLongDivCalc(a, b, topic, false, hints) : buildBinaryCalc('÷', a, b, q, false, topic, hints);
    }
    if (id === 'g3-div-3d1d') {
      let a = 505, b = 4;
      for (let tryN = 0; tryN < 180; tryN++) {
        const cb = rng.int(2, 9);
        const ca = rng.int(100, 999);
        if (ca % cb !== 0) { a = ca; b = cb; break; }
      }
      const q = Math.floor(a / b), r = a % b;
      const hints = [
        '백의 자리에서 못 나누면 십의 자리까지 묶어서 나누어 보세요!',
        '나머지는 나누는 수(' + b + ')보다 작아야 해요. (' + a + ' = ' + b + ' × ' + q + ' + ' + r + ')'
      ];
      return useVert ? buildLongDivCalc(a, b, topic, true, hints) : buildDivRemCalc(a, b, topic, hints);
    }
    if (id === 'g3-div-check') {
      let a = 47, b = 5;
      for (let tryN = 0; tryN < 160; tryN++) {
        const cb = rng.int(2, 9);
        const ca = rng.int(Math.max(13, cb * 2), 99);
        if (ca % cb !== 0) { a = ca; b = cb; break; }
      }
      const q = Math.floor(a / b), r = a % b;
      const hidePart = rng.pick(['rem', 'quot', 'div']);
      let eqPrint, eqVis, ans, speechEq;
      if (hidePart === 'rem') {
        ans = r;
        eqPrint = '<span class="drill-n">' + b + '</span><span class="drill-op">×</span><span class="drill-n">' + q + '</span><span class="drill-op">+</span><span class="drill-blank is-box"></span><span class="drill-op">=</span><span class="drill-n">' + a + '</span>';
        eqVis = '<b>' + b + ' × ' + q + ' +</b> <span class="inline-blank sm"></span> <b>= ' + a + '</b>';
        speechEq = b + ' 곱하기 ' + q + ' 더하기 네모는 ' + a;
      } else if (hidePart === 'quot') {
        ans = q;
        eqPrint = '<span class="drill-n">' + b + '</span><span class="drill-op">×</span><span class="drill-blank is-box"></span><span class="drill-op">+</span><span class="drill-n">' + r + '</span><span class="drill-op">=</span><span class="drill-n">' + a + '</span>';
        eqVis = '<b>' + b + ' ×</b> <span class="inline-blank sm"></span> <b>+ ' + r + ' = ' + a + '</b>';
        speechEq = b + ' 곱하기 네모 더하기 ' + r + '는 ' + a;
      } else {
        ans = a;
        eqPrint = '<span class="drill-n">' + b + '</span><span class="drill-op">×</span><span class="drill-n">' + q + '</span><span class="drill-op">+</span><span class="drill-n">' + r + '</span><span class="drill-op">=</span><span class="drill-blank is-box"></span>';
        eqVis = '<b>' + b + ' × ' + q + ' + ' + r + ' =</b> <span class="inline-blank sm"></span>';
        speechEq = b + ' 곱하기 ' + q + ' 더하기 ' + r + '는 얼마인가요';
      }
      return {
        fp: 'dr_' + topic.id + '_' + a + '_' + b + '_' + hidePart,
        unitId: '',
        gradeLabel: topic.grade + '학년 연산 · ' + topic.shortLabel,
        drillTopicId: topic.id,
        level: 2,
        isPureDrill: true,
        drillStyle: 'horiz',
        drillHTML:
          '<div class="drill-rel-wrap">' +
            '<div class="drill-rel-hint">' + a + ' ÷ ' + b + ' = ' + q + ' … ' + r + '</div>' +
            '<div class="drill-rel-eq">' + eqPrint + '</div>' +
          '</div>',
        prompt: '나눗셈이 맞는지 확인하는 식의 □ 안에 알맞은 수를 구해 보세요.',
        speechText: a + ' 나누기 ' + b + '는 몫 ' + q + ', 나머지 ' + r + '입니다. 확인하는 식 ' + speechEq + '에서 빈칸은 얼마인가요?',
        visual: { type: 'formula-card', html: '<div style="font-size:.85em;color:#64748B;margin-bottom:4px;">' + a + ' ÷ ' + b + ' = ' + q + ' … ' + r + '</div>' + eqVis },
        inputType: 'keypad',
        answer: String(ans),
        answerDisplay: String(ans),
        hints: [
          '나눗셈 검산: (나누는 수) × (몫) + (나머지) = (나누어지는 수)',
          b + ' × ' + q + ' + ' + r + ' = ' + a + '이므로 답은 ' + ans + '이에요!'
        ],
        explanation: b + ' × ' + q + ' + ' + r + ' = ' + a + '이므로 빈칸에 알맞은 수는 ' + ans + '입니다.'
      };
    }

    /* ---------- 3-2 분수 (5종) ---------- */
    if (id === 'g3-frac-unit') {
      const den = rng.int(2, 9);
      const unitVal = rng.int(2, 12);
      const total = den * unitVal;
      const fHTML = renderFracHTML({ n: 1, d: den });
      return {
        fp: 'dr_' + topic.id + '_' + total + '_1_' + den,
        unitId: '',
        gradeLabel: topic.grade + '학년 연산 · ' + topic.shortLabel,
        drillTopicId: topic.id,
        level: 1,
        isPureDrill: true,
        drillStyle: 'horiz',
        drillHTML:
          '<span class="drill-n">' + total + '</span><span class="drill-op">의</span>' +
          fHTML + '<span class="drill-op">=</span>',
        prompt: '자연수의 분수만큼 구해 보세요.',
        speechText: total + '의 ' + den + '분의 1은 얼마인가요?',
        visual: { type: 'formula-card', html: '<b>' + total + '의</b> ' + fHTML + ' <b>=</b> <span class="inline-blank"></span>' },
        inputType: 'keypad',
        answer: String(unitVal),
        answerDisplay: String(unitVal),
        hints: [
          total + '을 똑같이 ' + den + '묶음으로 나눈 1묶음의 크기를 구해요.',
          total + ' ÷ ' + den + ' = ' + unitVal + '이에요!'
        ],
        explanation: total + '의 1/' + den + '은 ' + total + ' ÷ ' + den + ' = ' + unitVal + '입니다.'
      };
    }
    if (id === 'g3-frac-proper') {
      const den = rng.int(3, 9);
      const num = rng.int(2, den - 1);
      const unitVal = rng.int(2, 9);
      const total = den * unitVal;
      const ans = unitVal * num;
      const fHTML = renderFracHTML({ n: num, d: den });
      return {
        fp: 'dr_' + topic.id + '_' + total + '_' + num + '_' + den,
        unitId: '',
        gradeLabel: topic.grade + '학년 연산 · ' + topic.shortLabel,
        drillTopicId: topic.id,
        level: 2,
        isPureDrill: true,
        drillStyle: 'horiz',
        drillHTML:
          '<span class="drill-n">' + total + '</span><span class="drill-op">의</span>' +
          fHTML + '<span class="drill-op">=</span>',
        prompt: '자연수의 분수만큼 구해 보세요.',
        speechText: total + '의 ' + den + '분의 ' + num + '은 얼마인가요?',
        visual: { type: 'formula-card', html: '<b>' + total + '의</b> ' + fHTML + ' <b>=</b> <span class="inline-blank"></span>' },
        inputType: 'keypad',
        answer: String(ans),
        answerDisplay: String(ans),
        hints: [
          '먼저 1묶음(' + total + ' ÷ ' + den + ' = ' + unitVal + ')을 구한 뒤 ' + num + '묶음을 구해요.',
          unitVal + ' × ' + num + ' = ' + ans + '이에요!'
        ],
        explanation: total + '을 ' + den + '묶음으로 나눈 1묶음은 ' + unitVal + '이므로 ' + num + '묶음은 ' + unitVal + ' × ' + num + ' = ' + ans + '입니다.'
      };
    }
    if (id === 'g3-frac-m2i') {
      const den = rng.int(2, 9);
      const w = rng.int(1, 5);
      const n = rng.int(1, den - 1);
      const impN = w * den + n;
      const fHTML = renderFracHTML({ w: w, n: n, d: den });
      return {
        fp: 'dr_' + topic.id + '_' + w + '_' + n + '_' + den,
        unitId: '',
        gradeLabel: topic.grade + '학년 연산 · ' + topic.shortLabel,
        drillTopicId: topic.id,
        level: 2,
        isPureDrill: true,
        drillStyle: 'horiz',
        drillHTML:
          fHTML + '<span class="drill-op">=</span>' +
          '<span class="p-frac-blank"><span class="p-frac-stack"><span class="p-frac-box"></span><span class="p-frac-bar"></span><span class="p-frac-box"></span></span></span>',
        prompt: '대분수를 가분수로 나타내어 보세요.',
        speechText: w + '와 ' + den + '분의 ' + n + '을 가분수로 나타내면 얼마인가요?',
        visual: { type: 'formula-card', html: fHTML + ' <b>=</b> <span class="inline-blank sm">?</span>' },
        inputType: 'fraction',
        allowEquivalent: false,
        answer: impN + '/' + den,
        answerDisplay: impN + '/' + den,
        hints: [
          '자연수 ' + w + '은 ' + den + '분의 ' + (w * den) + '과 같아요.',
          '분자는 ' + w + ' × ' + den + ' + ' + n + ' = ' + impN + '이므로 ' + impN + '/' + den + '이에요!'
        ],
        explanation: '자연수 ' + w + '을 ' + (w * den) + '/' + den + '으로 바꾸어 더하면 ' + impN + '/' + den + '입니다.'
      };
    }
    if (id === 'g3-frac-i2m') {
      const den = rng.int(2, 9);
      const w = rng.int(1, 5);
      const n = rng.int(1, den - 1);
      const impN = w * den + n;
      const fHTML = renderFracHTML({ n: impN, d: den });
      return {
        fp: 'dr_' + topic.id + '_' + impN + '_' + den,
        unitId: '',
        gradeLabel: topic.grade + '학년 연산 · ' + topic.shortLabel,
        drillTopicId: topic.id,
        level: 2,
        isPureDrill: true,
        drillStyle: 'horiz',
        drillHTML:
          fHTML + '<span class="drill-op">=</span>' +
          '<span class="p-frac-blank"><span class="p-ans-box xs"></span><span class="p-frac-stack"><span class="p-frac-box"></span><span class="p-frac-bar"></span><span class="p-frac-box"></span></span></span>',
        prompt: '가분수를 대분수로 나타내어 보세요.',
        speechText: den + '분의 ' + impN + '을 대분수로 나타내면 얼마인가요?',
        visual: { type: 'formula-card', html: fHTML + ' <b>=</b> <span class="inline-blank sm">?</span>' },
        inputType: 'fraction',
        allowEquivalent: false,
        answer: w + ' ' + n + '/' + den,
        answerDisplay: w + '과 ' + n + '/' + den,
        hints: [
          impN + ' ÷ ' + den + '의 몫이 자연수 부분, 나머지가 분자가 돼요.',
          impN + ' ÷ ' + den + ' = ' + w + ' … ' + n + '이므로 ' + w + '과 ' + n + '/' + den + '이에요!'
        ],
        explanation: impN + ' ÷ ' + den + ' = ' + w + ' … ' + n + '이므로 대분수로 나타내면 ' + w + '과 ' + n + '/' + den + '입니다.'
      };
    }

    // g3-frac-cmp (가분수·대분수 크기 비교)
    const den = rng.int(3, 9);
    let left, right, leftVal, rightVal;
    if (rng.chance(0.5)) {
      const isMixed = rng.chance(0.5);
      let v1 = rng.int(den + 1, den * 5 - 1);
      let v2 = rng.int(den + 1, den * 5 - 1);
      if (isMixed && v1 % den === 0) v1 += 1;
      if (isMixed && v2 % den === 0) v2 += 1;
      leftVal = v1;
      rightVal = v2;
      left = isMixed ? { w: Math.floor(v1 / den), n: v1 % den, d: den } : { n: v1, d: den };
      right = isMixed ? { w: Math.floor(v2 / den), n: v2 % den, d: den } : { n: v2, d: den };
    } else {
      const w = rng.int(1, 4);
      const n = rng.int(1, den - 1);
      const mixedVal = w * den + n;
      const offset = rng.pick([-2, -1, 0, 1, 2]);
      const impVal = Math.max(den + 1, mixedVal + offset);
      const mixedObj = { w: w, n: n, d: den };
      const impObj = { n: impVal, d: den };
      if (rng.chance(0.5)) {
        left = impObj; leftVal = impVal;
        right = mixedObj; rightVal = mixedVal;
      } else {
        left = mixedObj; leftVal = mixedVal;
        right = impObj; rightVal = impVal;
      }
    }
    const cmpAns = leftVal > rightVal ? '>' : (leftVal < rightVal ? '<' : '=');
    const lHTML = renderFracHTML(left);
    const rHTML = renderFracHTML(right);
    const lSp = fracSpeech(left);
    const rSp = fracSpeech(right);
    return {
      fp: 'dr_' + topic.id + '_' + leftVal + '_' + rightVal + '_' + den + '_' + (left.w ? 'm' : 'i'),
      unitId: '',
      gradeLabel: topic.grade + '학년 연산 · ' + topic.shortLabel,
      drillTopicId: topic.id,
      level: 2,
      isPureDrill: true,
      drillStyle: 'horiz',
      drillHTML: lHTML + '<span class="drill-cmp-circle"></span>' + rHTML,
      prompt: '두 분수의 크기를 비교하여 ○ 안에 >, =, < 를 알맞게 골라 보세요.',
      speechText: lSp + '와 ' + rSp + '의 크기를 비교해 보세요.',
      visual: { type: 'formula-card', html: lHTML + ' <span class="inline-circle">○</span> ' + rHTML },
      inputType: 'compare',
      choices: ['>', '=', '<'],
      answer: cmpAns,
      answerDisplay: cmpAns,
      hints: [
        '두 분수를 모두 가분수(또는 모두 대분수)로 바꾸어 비교해 보세요!',
        leftVal + '/' + den + ' 와 ' + rightVal + '/' + den + ' 의 크기를 비교하면 ' + cmpAns + '예요.'
      ],
      explanation: lSp + ' = ' + leftVal + '/' + den + ', ' + rSp + ' = ' + rightVal + '/' + den + ' 이므로 ' + cmpAns + ' 입니다.'
    };
  }

  function makeVariant(wrongNote, rng, usedFps) {
    const topicId = (wrongNote && (wrongNote.drillTopicId || (wrongNote.question && wrongNote.question.drillTopicId))) || 'g2-mul-2';
    const style = (wrongNote && (wrongNote.drillStyle || (wrongNote.question && wrongNote.question.drillStyle))) || 'horiz';
    let lastQ = null;
    for (let t = 0; t < 28; t++) {
      const q = makePureItem(rng, topicId, style);
      lastQ = q;
      if (!usedFps || !usedFps[q.fp]) {
        if (usedFps) usedFps[q.fp] = true;
        return q;
      }
    }
    return lastQ;
  }

  function buildExampleForRound(topicIdsOrOpts, styleMode, seed) {
    let rawTopics, mode, baseSeed;
    if (topicIdsOrOpts && !Array.isArray(topicIdsOrOpts) && typeof topicIdsOrOpts === 'object') {
      rawTopics = topicIdsOrOpts.topicIds;
      mode = topicIdsOrOpts.styleMode || 'mix';
      baseSeed = topicIdsOrOpts.seed || 'EX';
    } else {
      rawTopics = topicIdsOrOpts;
      mode = styleMode || 'mix';
      baseSeed = seed || 'EX';
    }
    const list = (Array.isArray(rawTopics) && rawTopics.length) ? rawTopics : ['g2-mul-2'];
    const primaryTopic = getTopic(list[0]);
    const exRng = MathBank.prng.create(String(baseSeed) + '-EX');
    const sampleQ = makePureItem(exRng, primaryTopic.id, mode);
    let solvedHTML = sampleQ.drillHTML || '';
    if (sampleQ.visual && (sampleQ.visual.type === 'number-bond-box' || sampleQ.visual.type === 'rel-pair')) {
      solvedHTML = MathBank.visuals.render(Object.assign({}, sampleQ.visual, { compact: true, solved: true }));
    }
    return {
      topicId: primaryTopic.id,
      topicLabel: primaryTopic.label,
      shortLabel: primaryTopic.shortLabel,
      prompt: sampleQ.prompt || '계산해 보세요.',
      drillStyle: sampleQ.drillStyle || 'horiz',
      drillWide: !!sampleQ.drillWide,
      drillHTML: sampleQ.drillHTML || '',
      solvedHTML: solvedHTML,
      answer: sampleQ.answer,
      answerDisplay: sampleQ.answerDisplay || (Array.isArray(sampleQ.answer) ? sampleQ.answer.join(', ') : String(sampleQ.answer != null ? sampleQ.answer : '')),
      explanation: sampleQ.explanation || '',
      question: sampleQ
    };
  }

  function buildDrillRound(opts) {
    opts = opts || {};
    const seed = opts.seed || MathBank.prng.makeCode('DR');
    const rng = MathBank.prng.create(seed);
    const rawTopics = (opts.topicIds && opts.topicIds.length) ? opts.topicIds : ['g2-mul-2'];
    const topicIds = rawTopics.map(function (id) { return getTopic(id).id; });
    const count = Math.max(4, Math.min(24, Number(opts.count || 20)));
    const styleMode = opts.styleMode || 'mix';
    const usedFps = opts.sharedUsedFps || {};

    const questions = [];
    const topicQueue = [];
    for (let i = 0; i < count; i++) {
      topicQueue.push(topicIds[i % topicIds.length]);
    }
    const shuffledTopics = rng.shuffle(topicQueue);

    for (let i = 0; i < count; i++) {
      const tid = shuffledTopics[i];
      let chosen = null;
      for (let attempt = 0; attempt < 28; attempt++) {
        const cand = makePureItem(rng, tid, styleMode);
        chosen = cand;
        if (!usedFps[cand.fp]) {
          usedFps[cand.fp] = true;
          break;
        }
      }
      chosen.num = i + 1;
      questions.push(chosen);
    }

    const topicObjs = topicIds.map(getTopic);
    const grades = [];
    topicObjs.forEach(function (t) {
      if (grades.indexOf(t.grade) === -1) grades.push(t.grade);
    });
    grades.sort(function (a, b) { return a - b; });

    const ribbonLabel = grades.length === 1
      ? ('초등 ' + grades[0] + '학년 · 순수 연산 드릴')
      : ('초등 ' + grades.join('·') + '학년 · 혼합 연산 드릴');

    const title = topicObjs.length <= 3
      ? topicObjs.map(function (t) { return t.shortLabel; }).join(' + ') + ' 연산 드릴'
      : (grades.length === 1 ? grades[0] + '학년 ' : '') + '혼합 연산 드릴 (' + topicObjs.length + '개 유형)';

    const styleLabel = styleMode === 'horiz' ? '가로셈' : styleMode === 'vert' ? '세로셈' : '가로+세로 혼합';
    const primaryTheme = topicObjs[0].theme;

    return {
      seed: seed,
      roundNo: opts.roundNo || 1,
      title: title,
      ribbonLabel: ribbonLabel,
      subtitle: '순수 연산 ' + count + '문항 · ' + styleLabel,
      unitIds: [],
      isPureDrill: true,
      layout: 'drill',
      includeConcept: false,
      theme: primaryTheme,
      drillExample: buildExampleForRound(topicIds, styleMode, seed),
      questions: questions
    };
  }

  function buildDrillBatch(opts) {
    const n = Math.max(1, Math.min(7, Number(opts.roundsCount || 1)));
    const baseSeed = opts.seed || MathBank.prng.makeCode('DR');
    const sharedUsedFps = {};
    const rounds = [];
    for (let r = 1; r <= n; r++) {
      rounds.push(buildDrillRound(Object.assign({}, opts, {
        seed: n === 1 ? baseSeed : (baseSeed + '-R' + r),
        roundNo: r,
        sharedUsedFps: sharedUsedFps
      })));
    }
    return rounds;
  }

  MathBank.drillBank = {
    TOPICS: DRILL_TOPICS,
    getTopic: getTopic,
    getTopicsByGrade: getTopicsByGrade,
    makeVariant: makeVariant,
    buildExampleForRound: buildExampleForRound,
    buildRound: buildDrillRound,
    buildBatch: buildDrillBatch
  };
})(window);
