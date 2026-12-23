/* =========================================================
   js/core/visuals-calc.js · 초등 1~3학년 덧셈·뺄셈 전략·세 수·오류 고치기 도판 플러그인
   - visuals.js / visuals-var.js 무수정 확장 (파일 비대화 방지)
   - 중복 로드 가드 포함: index.html 및 grades/manifest.json 동시 안전
   - 신규 도판 3종:
     1) calc-strategy-box : 여러 가지 계산 방법 (split10 가르기 / compensate 주고받기·밀기 / decompose 자릿값 분해)
     2) three-step-bridge : 세 수의 계산 아치(① 앞 두 수 → ② 최종 답) 도판
     3) calc-error-fix    : 잘못된 세로셈 원인 진단(diag) 및 바르게 고쳐 쓰기(fix · PDF전용) 도판
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  if (MathBank._visualsCalcLoaded) return;
  if (!MathBank.visuals || typeof MathBank.visuals.register !== 'function') return;
  MathBank._visualsCalcLoaded = true;

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function num(v) {
    return Number(v || 0).toFixed(1);
  }

  function isBlankTok(s) {
    const t = String(s == null ? '' : s).trim();
    return t === '?' || t === '□' || t === '㉠' || t === '㉡' || t === '★' || t === '';
  }

  /* ---------------------------------------------------------
     1. calc-strategy-box · 여러 가지 계산 방법 시각화
     --------------------------------------------------------- */
  function renderCalcStrategyBox(v) {
    const mode = v.mode || 'split10';
    const W = 460;

    if (mode === 'compensate') {
      const H = 136;
      const op = v.op || '+';
      const a1 = v.a1 != null ? String(v.a1) : '28';
      const b1 = v.b1 != null ? String(v.b1) : '19';
      const a2 = v.a2 != null ? String(v.a2) : '30';
      const b2 = v.b2 != null ? String(v.b2) : '□';
      const dA = v.deltaA != null ? String(v.deltaA) : '+2';
      const dB = v.deltaB != null ? String(v.deltaB) : '−2';
      const resLabel = v.resultLabel != null ? String(v.resultLabel) : '□';

      function box(cx, y, w, h, txt, fill, stroke, txCol, dashed) {
        const dash = dashed ? ' stroke-dasharray="4 3"' : '';
        return (
          '<rect x="' + num(cx - w / 2) + '" y="' + num(y) + '" width="' + w + '" height="' + h + '" rx="7" fill="' + fill + '" stroke="' + stroke + '" stroke-width="1.8"' + dash + '/>' +
          '<text x="' + num(cx) + '" y="' + num(y + h / 2 + 5.5) + '" text-anchor="middle" font-size="16" font-weight="900" fill="' + txCol + '">' + esc(txt) + '</text>'
        );
      }

      let svg = '<svg class="vis-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="보상 계산 전략 그림">';
      svg += '<rect x="4" y="4" width="' + (W - 8) + '" height="' + (H - 8) + '" rx="12" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="1.5"/>';

      // 상단 원래 식
      svg += box(112, 12, 74, 30, a1, '#EFF6FF', '#2563EB', '#1E3A8A', false);
      svg += '<text x="176" y="33" text-anchor="middle" font-size="17" font-weight="900" fill="#475569">' + esc(op) + '</text>';
      svg += box(240, 12, 74, 30, b1, '#FDF2F8', '#DB2777', '#9D174D', false);
      svg += '<text x="304" y="33" text-anchor="middle" font-size="17" font-weight="900" fill="#475569">=</text>';
      svg += box(366, 12, 74, 30, resLabel, isBlankTok(resLabel) ? '#FFFFFF' : '#ECFDF5', isBlankTok(resLabel) ? '#94A3B8' : '#059669', isBlankTok(resLabel) ? '#475569' : '#065F46', isBlankTok(resLabel));

      // 중간 변화 화살표 및 칩
      svg += '<line x1="112" y1="44" x2="112" y2="86" stroke="#2563EB" stroke-width="2"/>';
      svg += '<polygon points="112,89 107,81 117,81" fill="#2563EB"/>';
      svg += '<rect x="122" y="54" width="44" height="20" rx="10" fill="#DBEAFE" stroke="#2563EB" stroke-width="1.3"/>';
      svg += '<text x="144" y="68" text-anchor="middle" font-size="11.5" font-weight="900" fill="#1D4ED8">' + esc(dA) + '</text>';

      svg += '<line x1="240" y1="44" x2="240" y2="86" stroke="#DB2777" stroke-width="2"/>';
      svg += '<polygon points="240,89 235,81 245,81" fill="#DB2777"/>';
      svg += '<rect x="250" y="54" width="44" height="20" rx="10" fill="#FCE7F3" stroke="#DB2777" stroke-width="1.3"/>';
      svg += '<text x="272" y="68" text-anchor="middle" font-size="11.5" font-weight="900" fill="#BE185D">' + esc(dB) + '</text>';

      // 하단 바뀐 식
      const a2Blank = isBlankTok(a2);
      const b2Blank = isBlankTok(b2);
      svg += box(112, 92, 74, 32, a2, a2Blank ? '#FEF3C7' : '#DBEAFE', a2Blank ? '#D97706' : '#2563EB', a2Blank ? '#B45309' : '#1E3A8A', a2Blank);
      svg += '<text x="176" y="114" text-anchor="middle" font-size="17" font-weight="900" fill="#475569">' + esc(op) + '</text>';
      svg += box(240, 92, 74, 32, b2, b2Blank ? '#FEF3C7' : '#FCE7F3', b2Blank ? '#D97706' : '#DB2777', b2Blank ? '#B45309' : '#9D174D', b2Blank);
      svg += '<text x="304" y="114" text-anchor="middle" font-size="17" font-weight="900" fill="#475569">=</text>';
      svg += box(366, 92, 74, 32, resLabel, isBlankTok(resLabel) ? '#FEF3C7' : '#ECFDF5', isBlankTok(resLabel) ? '#D97706' : '#059669', isBlankTok(resLabel) ? '#B45309' : '#065F46', isBlankTok(resLabel));

      svg += '</svg>';
      return '<div class="vis-box">' + svg + (v.caption ? '<div class="vv-caption">' + esc(v.caption) + '</div>' : '') + '</div>';
    }

    if (mode === 'decompose') {
      const H = 134;
      const expr = v.expr || '27 + 35';
      const step1 = v.step1 || '십의 자리: 20 + 30 = 50';
      const step2 = v.step2 || '일의 자리: 7 + 5 = 12';
      const merge = v.merge || '50 + 12 = □';

      let svg = '<svg class="vis-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="자릿값 분해 계산">';
      svg += '<rect x="4" y="4" width="' + (W - 8) + '" height="' + (H - 8) + '" rx="12" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="1.5"/>';

      // 상단 식
      svg += '<rect x="140" y="12" width="180" height="28" rx="8" fill="#EFF6FF" stroke="#2563EB" stroke-width="1.8"/>';
      svg += '<text x="230" y="31" text-anchor="middle" font-size="15.5" font-weight="900" fill="#1E3A8A">' + esc(expr) + '</text>';

      // 분기 선
      svg += '<line x1="185" y1="40" x2="122" y2="52" stroke="#64748B" stroke-width="1.6"/>';
      svg += '<line x1="275" y1="40" x2="338" y2="52" stroke="#64748B" stroke-width="1.6"/>';

      // 좌·우 분해 상자
      svg += '<rect x="20" y="52" width="204" height="32" rx="8" fill="#FEF3C7" stroke="#D97706" stroke-width="1.6"/>';
      svg += '<text x="122" y="72.5" text-anchor="middle" font-size="12.5" font-weight="900" fill="#92400E">' + esc(step1) + '</text>';

      svg += '<rect x="236" y="52" width="204" height="32" rx="8" fill="#FCE7F3" stroke="#DB2777" stroke-width="1.6"/>';
      svg += '<text x="338" y="72.5" text-anchor="middle" font-size="12.5" font-weight="900" fill="#9D174D">' + esc(step2) + '</text>';

      // 하단 합치기
      svg += '<line x1="122" y1="84" x2="185" y2="96" stroke="#64748B" stroke-width="1.6"/>';
      svg += '<line x1="338" y1="84" x2="275" y2="96" stroke="#64748B" stroke-width="1.6"/>';
      svg += '<rect x="96" y="96" width="268" height="28" rx="8" fill="#ECFDF5" stroke="#059669" stroke-width="1.8"/>';
      svg += '<text x="230" y="115" text-anchor="middle" font-size="14" font-weight="900" fill="#065F46">' + esc(merge) + '</text>';

      svg += '</svg>';
      return '<div class="vis-box">' + svg + (v.caption ? '<div class="vv-caption">' + esc(v.caption) + '</div>' : '') + '</div>';
    }

    // Default mode: 'split10' (10 만들기 가르기 / 10에서 빼기 가르기)
    const H = 136;
    const op = v.op || '+';
    const leftVal = v.left != null ? String(v.left) : '17';
    const rightVal = v.right != null ? String(v.right) : '6';
    const splitSide = v.splitSide === 'left' ? 'left' : 'right';
    const part1 = v.part1 != null ? String(v.part1) : '3';
    const part2 = v.part2 != null ? String(v.part2) : '□';
    const stepText = v.stepText || '';
    const resLabel = v.resultLabel != null ? String(v.resultLabel) : '□';

    let svg = '<svg class="vis-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="가르기 계산 전략">';
    svg += '<rect x="4" y="4" width="' + (W - 8) + '" height="' + (H - 8) + '" rx="12" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="1.5"/>';

    const lx = 116, ox = 168, rx = 220, ex = 272, resX = 334;
    svg += '<rect x="' + (lx - 32) + '" y="12" width="64" height="30" rx="7" fill="#EFF6FF" stroke="#2563EB" stroke-width="1.8"/>';
    svg += '<text x="' + lx + '" y="32.5" text-anchor="middle" font-size="16" font-weight="900" fill="#1E3A8A">' + esc(leftVal) + '</text>';

    svg += '<text x="' + ox + '" y="33" text-anchor="middle" font-size="17" font-weight="900" fill="#475569">' + esc(op) + '</text>';

    svg += '<rect x="' + (rx - 32) + '" y="12" width="64" height="30" rx="7" fill="#FDF2F8" stroke="#DB2777" stroke-width="1.8"/>';
    svg += '<text x="' + rx + '" y="32.5" text-anchor="middle" font-size="16" font-weight="900" fill="#9D174D">' + esc(rightVal) + '</text>';

    svg += '<text x="' + ex + '" y="33" text-anchor="middle" font-size="17" font-weight="900" fill="#475569">=</text>';

    const rBlank = isBlankTok(resLabel);
    svg += '<rect x="' + (resX - 34) + '" y="12" width="68" height="30" rx="7" fill="' + (rBlank ? '#FFFFFF' : '#ECFDF5') + '" stroke="' + (rBlank ? '#94A3B8' : '#059669') + '" stroke-width="1.8"' + (rBlank ? ' stroke-dasharray="4 3"' : '') + '/>';
    svg += '<text x="' + resX + '" y="32.5" text-anchor="middle" font-size="16" font-weight="900" fill="' + (rBlank ? '#475569' : '#065F46') + '">' + esc(resLabel) + '</text>';

    // 가르기 가지
    const anchorX = splitSide === 'left' ? lx : rx;
    const p1x = anchorX - 42;
    const p2x = anchorX + 42;
    svg += '<line x1="' + anchorX + '" y1="42" x2="' + p1x + '" y2="58" stroke="#D97706" stroke-width="2"/>';
    svg += '<line x1="' + anchorX + '" y1="42" x2="' + p2x + '" y2="58" stroke="#D97706" stroke-width="2"/>';

    const p1B = isBlankTok(part1);
    const p2B = isBlankTok(part2);
    svg += '<rect x="' + (p1x - 28) + '" y="58" width="56" height="28" rx="7" fill="' + (p1B ? '#FEF3C7' : '#FFFFFF') + '" stroke="' + (p1B ? '#D97706' : '#F59E0B') + '" stroke-width="1.8"' + (p1B ? ' stroke-dasharray="4 3"' : '') + '/>';
    svg += '<text x="' + p1x + '" y="77" text-anchor="middle" font-size="14.5" font-weight="900" fill="#92400E">' + esc(part1) + '</text>';

    svg += '<rect x="' + (p2x - 28) + '" y="58" width="56" height="28" rx="7" fill="' + (p2B ? '#FEF3C7' : '#FFFFFF') + '" stroke="' + (p2B ? '#D97706' : '#F59E0B') + '" stroke-width="1.8"' + (p2B ? ' stroke-dasharray="4 3"' : '') + '/>';
    svg += '<text x="' + p2x + '" y="77" text-anchor="middle" font-size="14.5" font-weight="900" fill="#92400E">' + esc(part2) + '</text>';

    if (stepText) {
      svg += '<rect x="28" y="96" width="404" height="28" rx="8" fill="#ECFDF5" stroke="#10B981" stroke-width="1.4"/>';
      svg += '<text x="230" y="114.5" text-anchor="middle" font-size="12.5" font-weight="900" fill="#065F46">' + esc(stepText) + '</text>';
    }

    svg += '</svg>';
    return '<div class="vis-box">' + svg + (v.caption ? '<div class="vv-caption">' + esc(v.caption) + '</div>' : '') + '</div>';
  }

  /* ---------------------------------------------------------
     2. three-step-bridge · 세 수의 계산 아치(① → ②) 도판
     --------------------------------------------------------- */
  function renderThreeStepBridge(v) {
    const a = v.a != null ? String(v.a) : '15';
    const b = v.b != null ? String(v.b) : '19';
    const c = v.c != null ? String(v.c) : '21';
    const op1 = v.op1 || '+';
    const op2 = v.op2 || '−';
    const midVal = v.midVal != null ? String(v.midVal) : '①';
    const finVal = v.finVal != null ? String(v.finVal) : '②';
    const eqVal = v.eqVal != null ? String(v.eqVal) : '□';

    const W = 380, H = 134;
    const ax = 54, o1x = 104, bx = 154, o2x = 204, cx = 254, eqx = 296, rx = 338;

    let svg = '<svg class="vis-svg" style="max-width:380px;" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="세 수의 계산 순서 그림">';
    svg += '<rect x="3" y="3" width="' + (W - 6) + '" height="' + (H - 6) + '" rx="11" fill="#FAFCFF" stroke="#CBD5E1" stroke-width="1.4"/>';

    // 상단 수식
    svg += '<rect x="' + (ax - 24) + '" y="12" width="48" height="28" rx="6" fill="#EFF6FF" stroke="#2563EB" stroke-width="1.6"/>';
    svg += '<text x="' + ax + '" y="31.5" text-anchor="middle" font-size="15.5" font-weight="900" fill="#1E3A8A">' + esc(a) + '</text>';

    svg += '<text x="' + o1x + '" y="32" text-anchor="middle" font-size="16" font-weight="900" fill="#334155">' + esc(op1) + '</text>';

    svg += '<rect x="' + (bx - 24) + '" y="12" width="48" height="28" rx="6" fill="#EFF6FF" stroke="#2563EB" stroke-width="1.6"/>';
    svg += '<text x="' + bx + '" y="31.5" text-anchor="middle" font-size="15.5" font-weight="900" fill="#1E3A8A">' + esc(b) + '</text>';

    svg += '<text x="' + o2x + '" y="32" text-anchor="middle" font-size="16" font-weight="900" fill="#334155">' + esc(op2) + '</text>';

    svg += '<rect x="' + (cx - 24) + '" y="12" width="48" height="28" rx="6" fill="#FDF2F8" stroke="#DB2777" stroke-width="1.6"/>';
    svg += '<text x="' + cx + '" y="31.5" text-anchor="middle" font-size="15.5" font-weight="900" fill="#9D174D">' + esc(c) + '</text>';

    svg += '<text x="' + eqx + '" y="32" text-anchor="middle" font-size="16" font-weight="900" fill="#334155">=</text>';

    const eqBlank = isBlankTok(eqVal);
    svg += '<rect x="' + (rx - 24) + '" y="12" width="48" height="28" rx="6" fill="' + (eqBlank ? '#FFFFFF' : '#ECFDF5') + '" stroke="' + (eqBlank ? '#94A3B8' : '#059669') + '" stroke-width="1.6"' + (eqBlank ? ' stroke-dasharray="4 3"' : '') + '/>';
    svg += '<text x="' + rx + '" y="31.5" text-anchor="middle" font-size="15" font-weight="900" fill="' + (eqBlank ? '#475569' : '#065F46') + '">' + esc(eqVal) + '</text>';

    // ① 아치 (a, b → midBox)
    const midX = (ax + bx) / 2;
    svg += '<path d="M ' + ax + ' 40 L ' + ax + ' 52 L ' + bx + ' 52 L ' + bx + ' 40" fill="none" stroke="#2563EB" stroke-width="2"/>';
    svg += '<line x1="' + midX + '" y1="52" x2="' + midX + '" y2="60" stroke="#2563EB" stroke-width="2"/>';
    const midBlank = isBlankTok(midVal) || midVal === '①';
    svg += '<rect x="' + (midX - 30) + '" y="60" width="60" height="26" rx="6" fill="' + (midBlank ? '#FEF3C7' : '#DBEAFE') + '" stroke="' + (midBlank ? '#D97706' : '#2563EB') + '" stroke-width="1.8"' + (midBlank ? ' stroke-dasharray="4 3"' : '') + '/>';
    svg += '<text x="' + midX + '" y="78" text-anchor="middle" font-size="14" font-weight="900" fill="' + (midBlank ? '#B45309' : '#1E3A8A') + '">' + esc(midVal) + '</text>';
    svg += '<text x="' + (midX - 44) + '" y="78" text-anchor="middle" font-size="12" font-weight="900" fill="#2563EB">①</text>';

    // ② 아치 (midBox, c → finBox)
    const finX = (midX + cx) / 2;
    svg += '<path d="M ' + midX + ' 86 L ' + midX + ' 110 L ' + (finX - 32) + ' 110" fill="none" stroke="#DB2777" stroke-width="2"/>';
    svg += '<path d="M ' + (finX + 32) + ' 110 L ' + cx + ' 110 L ' + cx + ' 40" fill="none" stroke="#DB2777" stroke-width="2"/>';
    const finBlank = isBlankTok(finVal) || finVal === '②';
    svg += '<rect x="' + (finX - 32) + '" y="97" width="64" height="26" rx="6" fill="' + (finBlank ? '#FCE7F3' : '#ECFDF5') + '" stroke="' + (finBlank ? '#DB2777' : '#059669') + '" stroke-width="1.8"' + (finBlank ? ' stroke-dasharray="4 3"' : '') + '/>';
    svg += '<text x="' + finX + '" y="115" text-anchor="middle" font-size="14" font-weight="900" fill="' + (finBlank ? '#BE185D' : '#065F46') + '">' + esc(finVal) + '</text>';
    svg += '<text x="' + (finX - 46) + '" y="115" text-anchor="middle" font-size="12" font-weight="900" fill="#DB2777">②</text>';

    svg += '</svg>';
    return '<div class="vis-box vis-center">' + svg + (v.caption ? '<div class="vv-caption">' + esc(v.caption) + '</div>' : '') + '</div>';
  }

  /* ---------------------------------------------------------
     3. calc-error-fix · 잘못된 세로셈 진단 / 바르게 고쳐 쓰기
     --------------------------------------------------------- */
  function renderCalcErrorFix(v) {
    const mode = v.mode === 'fix' ? 'fix' : 'diag';
    const op = v.op || '+';
    const aStr = String(v.a != null ? v.a : '95');
    const bStr = String(v.b != null ? v.b : '27');
    const wrongStr = String(v.wrongResult != null ? v.wrongResult : '112');
    const alignError = v.alignError === 'left';
    const has3Cols = Math.max(aStr.length, bStr.length, wrongStr.length, Number(v.answerCols || 0)) >= 3;
    const cols = has3Cols ? 3 : 2;
    const colHeaders = has3Cols ? ['백', '십', '일'] : ['십', '일'];

    function drawVCard(ox, oy, w, h, title, isWrong, showBlankRes) {
      let g = '';
      const bd = isWrong ? '#FCA5A5' : '#93C5FD';
      const bg = isWrong ? '#FFF5F5' : '#FAFCFF';
      const titleBg = isWrong ? '#FEE2E2' : '#DBEAFE';
      const titleTx = isWrong ? '#B91C1C' : '#1D4ED8';
      const dash = showBlankRes ? ' stroke-dasharray="5 3"' : '';

      g += '<rect x="' + ox + '" y="' + oy + '" width="' + w + '" height="' + h + '" rx="10" fill="' + bg + '" stroke="' + bd + '" stroke-width="1.8"' + dash + '/>';
      g += '<rect x="' + (ox + 16) + '" y="' + (oy + 8) + '" width="' + (w - 32) + '" height="20" rx="10" fill="' + titleBg + '"/>';
      g += '<text x="' + num(ox + w / 2) + '" y="' + (oy + 22) + '" text-anchor="middle" font-size="11" font-weight="900" fill="' + titleTx + '">' + esc(title) + '</text>';

      const cellW = 30;
      const opW = 24;
      const totalGridW = opW + cols * cellW;
      const startX = ox + (w - totalGridW) / 2;
      const digitX = function (colIdx) { return startX + opW + colIdx * cellW + cellW / 2; };

      // 자리 헤더
      for (let c = 0; c < cols; c++) {
        g += '<text x="' + num(digitX(c)) + '" y="' + (oy + 42) + '" text-anchor="middle" font-size="10" font-weight="800" fill="#64748B">' + colHeaders[c] + '</text>';
      }

      // 첫째 수 a
      const aPad = aStr.padStart(cols, ' ');
      for (let c = 0; c < cols; c++) {
        const ch = aPad[c];
        if (ch !== ' ') {
          g += '<text x="' + num(digitX(c)) + '" y="' + (oy + 67) + '" text-anchor="middle" font-size="19" font-weight="900" fill="#0F172A">' + esc(ch) + '</text>';
        }
      }

      // 연산자 + 둘째 수 b
      g += '<text x="' + num(startX + opW / 2) + '" y="' + (oy + 94) + '" text-anchor="middle" font-size="18" font-weight="900" fill="#475569">' + esc(op) + '</text>';
      let bArr = Array(cols).fill(' ');
      if (isWrong && alignError && bStr.length === 1) {
        // 일의 자리 1자리 수를 십의 자리에 왼쪽 맞춤한 오류 시각화
        bArr[cols - 2] = bStr;
      } else {
        const bPad = bStr.padStart(cols, ' ');
        for (let c = 0; c < cols; c++) bArr[c] = bPad[c];
      }
      for (let c = 0; c < cols; c++) {
        if (bArr[c] !== ' ') {
          const bCol = (isWrong && alignError) ? '#DC2626' : '#0F172A';
          g += '<text x="' + num(digitX(c)) + '" y="' + (oy + 94) + '" text-anchor="middle" font-size="19" font-weight="900" fill="' + bCol + '">' + esc(bArr[c]) + '</text>';
        }
      }

      // 가로줄
      g += '<line x1="' + num(startX) + '" y1="' + (oy + 104) + '" x2="' + num(startX + totalGridW) + '" y2="' + (oy + 104) + '" stroke="#334155" stroke-width="2.2"/>';

      // 결과 행
      if (showBlankRes) {
        for (let c = 0; c < cols; c++) {
          const bx = startX + opW + c * cellW + 3;
          g += '<rect x="' + num(bx) + '" y="' + (oy + 111) + '" width="' + (cellW - 6) + '" height="24" rx="4" fill="#FFFFFF" stroke="#93C5FD" stroke-width="1.4" stroke-dasharray="3 2"/>';
        }
      } else {
        const wPad = wrongStr.padStart(cols, ' ');
        for (let c = 0; c < cols; c++) {
          if (wPad[c] !== ' ') {
            g += '<text x="' + num(digitX(c)) + '" y="' + (oy + 131) + '" text-anchor="middle" font-size="19" font-weight="900" fill="#DC2626">' + esc(wPad[c]) + '</text>';
          }
        }
      }
      return g;
    }

    if (mode === 'fix') {
      const W = 450, H = 154;
      let svg = '<svg class="vis-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="잘못된 세로셈 바르게 고치기">';
      svg += drawVCard(12, 6, 190, 142, v.wrongTitle || '잘못된 계산', true, false);
      svg += '<text x="225" y="84" text-anchor="middle" font-size="22" font-weight="900" fill="#2563EB">➜</text>';
      svg += drawVCard(248, 6, 190, 142, v.fixTitle || '바르게 계산하기', false, true);
      svg += '</svg>';
      return '<div class="vis-box vis-center">' + svg + (v.caption ? '<div class="vv-caption">' + esc(v.caption) + '</div>' : '') + '</div>';
    }

    // mode === 'diag'
    const W = 220, H = 154;
    let svg = '<svg class="vis-svg" style="max-width:220px;" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="잘못된 세로셈 진단">';
    svg += drawVCard(12, 6, 196, 142, v.wrongTitle || '잘못된 풀이', true, false);
    svg += '</svg>';
    return '<div class="vis-box vis-center">' + svg + (v.caption ? '<div class="vv-caption">' + esc(v.caption) + '</div>' : '') + '</div>';
  }

  MathBank.visuals.register('calc-strategy-box', renderCalcStrategyBox);
  MathBank.visuals.register('three-step-bridge', renderThreeStepBridge);
  MathBank.visuals.register('calc-error-fix', renderCalcErrorFix);
})(window);
