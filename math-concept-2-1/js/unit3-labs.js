/* =========================================================
   js/unit3-labs.js · 3단원「덧셈과 뺄셈」시각 자료 렌더러 + 인터랙티브 교구 5종
   세로셈 · 띠 그림 · 세 수 순서판 · 받아올림/받아내림 수모형 · □ 바둑돌 체험판
   ========================================================= */
(function (global) {
  'use strict';
  const MathApp = (global.MathApp = global.MathApp || {});

  /* =========================================================
     1. 3단원 공용 시각 자료 렌더러 4종
     ========================================================= */

  /* --- 1) 세로셈 계산판 (vertical-calc) --- */
  function renderVerticalCalc(spec) {
    const op = spec.op === '-' || spec.op === '−' ? '−' : '+';
    const aStr = String(spec.a);
    const bStr = String(spec.b);
    const hasRes = spec.result !== undefined && spec.result !== null;
    const resStr = hasRes ? String(spec.result) : '';
    const cols = Math.max(aStr.length, bStr.length, resStr.length, 2);

    const pad = function (s) {
      const out = s.split('');
      while (out.length < cols) out.unshift('');
      return out;
    };

    const aDigits = pad(aStr);
    const bDigits = pad(bStr);
    const rDigits = hasRes ? pad(resStr) : Array(cols).fill(spec.blankResult ? '?' : '');

    // Carry / borrow marks row above top number
    let markCells = '';
    if (spec.carry || spec.borrow) {
      markCells = '<span class="vc-op"></span>';
      for (let i = 0; i < cols; i++) {
        const fromRight = cols - 1 - i; // 0: ones, 1: tens, 2: hundreds
        let mark = '';
        let cls = 'vc-mark';
        let cue = '';
        if (spec.carry) {
          if (spec.carry === 'tens' && fromRight === 1) { mark = '1'; cls += ' carry th-cue-box'; cue = ' data-cue="vc-carry"'; }
          if (spec.carry === 'hundreds' && fromRight === 2) { mark = '1'; cls += ' carry th-cue-box'; cue = ' data-cue="vc-carry"'; }
          if (spec.carry === 'both' && (fromRight === 1 || fromRight === 2)) { mark = '1'; cls += ' carry th-cue-box'; cue = ' data-cue="vc-carry"'; }
        }
        if (spec.borrow) {
          if (fromRight === 1) { mark = String(Number(aDigits[i] || 0) - 1); cls += ' borrow-t th-cue-box'; cue = ' data-cue="vc-borrow"'; }
          if (fromRight === 0) { mark = '10'; cls += ' borrow-o th-cue-box'; cue = ' data-cue="vc-borrow"'; }
        }
        markCells += '<span class="' + cls + '"' + cue + '>' + mark + '</span>';
      }
    }

    const rowHTML = function (digits, rowPrefix, strikeTens) {
      let html = '<span class="vc-op">' + (rowPrefix || '') + '</span>';
      for (let i = 0; i < cols; i++) {
        const fromRight = cols - 1 - i;
        const placeCls = fromRight === 0 ? 'o' : fromRight === 1 ? 't' : 'h';
        const isBlank = digits[i] === '□' || digits[i] === '?';
        const isStruck = strikeTens && fromRight === 1;
        html += '<span class="vc-cell ' + placeCls + (isBlank ? ' blank' : '') + (isStruck ? ' struck' : '') + '">' + (digits[i] || '') + '</span>';
      }
      return html;
    };

    const gridStyle = 'grid-template-columns: 28px repeat(' + cols + ', 42px);';
    return (
      '<div class="vis-vcalc">' +
        '<div class="vc-box">' +
          (markCells ? '<div class="vc-row marks" style="' + gridStyle + '">' + markCells + '</div>' : '') +
          '<div class="vc-row top" style="' + gridStyle + '">' + rowHTML(aDigits, '', !!spec.borrow) + '</div>' +
          '<div class="vc-row bot" style="' + gridStyle + '">' + rowHTML(bDigits, op, false) + '</div>' +
          '<div class="vc-bar"></div>' +
          '<div class="vc-row res' + (spec.cueResult ? ' th-cue-box' : '') + '" style="' + gridStyle + '"' + (spec.cueResult ? ' data-cue="vc-res"' : '') + '>' + rowHTML(rDigits, '', false) + '</div>' +
        '</div>' +
        (spec.note ? '<div class="vc-note">' + spec.note + '</div>' : '') +
      '</div>'
    );
  }

  /* --- 2) 교과서 띠 그림 (tape-diagram) --- */
  function renderTapeDiagram(spec) {
    const whole = spec.whole !== undefined ? spec.whole : '?';
    const partA = spec.partA !== undefined ? spec.partA : '?';
    const partB = spec.partB !== undefined ? spec.partB : '?';
    const numA = typeof partA === 'number' ? partA : 5;
    const numB = typeof partB === 'number' ? partB : 5;
    const tot = Math.max(1, numA + numB);
    const flexA = Math.max(25, Math.min(75, Math.round((numA / tot) * 100)));
    const flexB = 100 - flexA;

    const isBlank = function (v) { return v === '?' || v === '□'; };

    return (
      '<div class="vis-tape">' +
        '<div class="tape-whole th-cue-box' + (isBlank(whole) ? ' blank' : '') + '" data-cue="tape-whole">' +
          '<small>' + (spec.wholeLabel || '전체') + '</small>' +
          '<b>' + whole + '</b>' +
        '</div>' +
        '<div class="tape-parts">' +
          '<div class="tape-part a th-cue-box' + (isBlank(partA) ? ' blank' : '') + '" style="flex:' + flexA + ';" data-cue="tape-a">' +
            '<small>' + (spec.labelA || '부분 1') + '</small>' +
            '<b>' + partA + '</b>' +
            (spec.iconsA ? '<div class="tape-icons">' + spec.iconsA + '</div>' : '') +
          '</div>' +
          '<div class="tape-part b th-cue-box' + (isBlank(partB) ? ' blank' : '') + '" style="flex:' + flexB + ';" data-cue="tape-b">' +
            '<small>' + (spec.labelB || '부분 2') + '</small>' +
            '<b>' + partB + '</b>' +
            (spec.iconsB ? '<div class="tape-icons">' + spec.iconsB + '</div>' : '') +
          '</div>' +
        '</div>' +
      '</div>'
    );
  }

  /* --- 3) 세 수의 계산 ①→② 순서도 (three-step-calc) --- */
  function renderThreeStepCalc(spec) {
    const s1Res = spec.step1Result !== undefined ? spec.step1Result : '?';
    const s2Res = spec.step2Result !== undefined ? spec.step2Result : '?';
    return (
      '<div class="vis-3step">' +
        '<div class="ts-expr">' +
          '<span class="ts-box s1 th-cue-box" data-cue="ts-1">' +
            '<small>① 먼저 계산</small>' +
            '<b>' + spec.n1 + ' ' + spec.op1 + ' ' + spec.n2 + ' = <span class="ts-val">' + s1Res + '</span></b>' +
          '</span>' +
          '<span class="vis-arrow">➜</span>' +
          '<span class="ts-box s2 th-cue-box" data-cue="ts-2">' +
            '<small>② 이어서 계산</small>' +
            '<b>' + s1Res + ' ' + spec.op2 + ' ' + spec.n3 + ' = <span class="ts-val">' + s2Res + '</span></b>' +
          '</span>' +
        '</div>' +
      '</div>'
    );
  }

  /* --- 4) 여러 가지 계산 전략 카드 (split-calc) --- */
  function renderSplitCalc(spec) {
    const steps = spec.steps || [];
    return (
      '<div class="vis-split">' +
        (spec.title ? '<div class="sp-title">' + spec.title + '</div>' : '') +
        '<div class="sp-steps">' +
          steps.map(function (st, idx) {
            return (
              '<div class="sp-step th-cue-box" data-cue="sp-' + idx + '">' +
                '<span class="sp-badge">' + (st.badge || ('단계 ' + (idx + 1))) + '</span>' +
                '<span class="sp-text">' + st.text + '</span>' +
              '</div>'
            );
          }).join('') +
        '</div>' +
      '</div>'
    );
  }

  MathApp.labs.registerVisual('vertical-calc', renderVerticalCalc);
  MathApp.labs.registerVisual('tape-diagram', renderTapeDiagram);
  MathApp.labs.registerVisual('three-step-calc', renderThreeStepCalc);
  MathApp.labs.registerVisual('split-calc', renderSplitCalc);

  /* =========================================================
     2. 3단원 인터랙티브 디지털 교구 5종 등록
     ========================================================= */
  function rodMini() { return '<div class="bt-ten sm"><span>10</span></div>'; }
  function cubeMini() { return '<div class="bt-one sm"></div>'; }
  function hunMini() { return '<div class="bt-hundred sm"><span>100</span></div>'; }

  /* --- LAB 1: 받아올림 수모형 합체 & 세로셈 연동기 (1·2·3차시) --- */
  MathApp.labs.registerLab('add-carry-lab', function (container, config, hit) {
    const PRESETS = (config && config.presets) || [
      { a: 17, b: 6, label: '17 + 6' },
      { a: 18, b: 24, label: '18 + 24' },
      { a: 28, b: 19, label: '28 + 19' },
      { a: 62, b: 53, label: '62 + 53' },
      { a: 68, b: 59, label: '68 + 59' }
    ];
    let pIdx = 0;
    let step = 0; // 0: start, 1: ones merged/carried, 2: tens merged/carried (done)

    function render() {
      const cur = PRESETS[pIdx];
      const aT = Math.floor(cur.a / 10), aO = cur.a % 10;
      const bT = Math.floor(cur.b / 10), bO = cur.b % 10;
      const sumO = aO + bO;
      const carryO = sumO >= 10 ? 1 : 0;
      const remO = sumO % 10;
      const sumT = aT + bT + carryO;
      const carryT = sumT >= 10 ? 1 : 0;
      const remT = sumT % 10;
      const total = cur.a + cur.b;

      const curH = step >= 2 ? carryT : 0;
      const curT = step === 0 ? (aT + bT) : step === 1 ? (aT + bT + carryO) : remT;
      const curO = step === 0 ? sumO : remO;

      const carryMark = step >= 2
        ? (carryO && carryT ? 'both' : carryT ? 'hundreds' : carryO ? 'tens' : null)
        : (step >= 1 && carryO ? 'tens' : null);

      const vSpec = {
        a: cur.a,
        b: cur.b,
        op: '+',
        carry: carryMark,
        result: step === 0 ? undefined : step === 1 ? ('?' + remO) : total,
        blankResult: step === 0
      };

      let msg = '먼저 ① 일 모형 ' + aO + '개와 ' + bO + '개를 합쳐 볼까요?';
      if (step === 1) {
        msg = carryO
          ? '🎉 일 모형 ' + sumO + '개 중 10개가 <b>십 모형 1개</b>로 받아올림 되었어요! 이제 ② 십 모형을 합쳐 봐요!'
          : '✅ 일 모형 ' + aO + ' + ' + bO + ' = ' + sumO + '! 이제 ② 십 모형을 합쳐 봐요!';
      } else if (step >= 2) {
        msg = carryT
          ? '🏆 십 모형 ' + sumT + '개 중 10개가 <b>백 모형 1개(100)</b>로 받아올림! 정답은 <b>' + total + '</b>이에요!'
          : '🏆 완성! ' + cur.a + ' + ' + cur.b + ' = <b>' + total + '</b>이에요!';
      }

      container.innerHTML =
        '<div class="lab-presets">' +
          '<span class="preset-lbl">문제 고르기:</span>' +
          PRESETS.map(function (pr, i) {
            return '<button class="chip-btn ' + (i === pIdx ? 'active' : '') + '" data-ap="' + i + '">' + pr.label + '</button>';
          }).join('') +
        '</div>' +
        '<div class="u3-split-arena">' +
          '<div class="u3-blocks-box">' +
            '<div class="bt-stage compact">' +
              (curH > 0 ? '<div class="bt-col"><div class="bt-col-label h">백 모형 ' + curH + '개</div><div class="bt-grid-h">' + Array(curH).fill(0).map(hunMini).join('') + '</div></div>' : '') +
              (curT > 0 ? '<div class="bt-col"><div class="bt-col-label t">십 모형 ' + curT + '개</div><div class="bt-grid-t">' + Array(curT).fill(0).map(rodMini).join('') + '</div></div>' : '') +
              '<div class="bt-col"><div class="bt-col-label o">일 모형 ' + curO + '개</div><div class="bt-grid-o">' + Array(curO).fill(0).map(cubeMini).join('') + '</div></div>' +
            '</div>' +
          '</div>' +
          '<div class="u3-vc-wrap">' + renderVerticalCalc(vSpec) + '</div>' +
        '</div>' +
        '<div class="lab-hint-bar ' + (step >= 2 ? 'highlight' : '') + '">' + msg + '</div>' +
        '<div class="lab-controls">' +
          (step === 0
            ? '<button class="btn btn-primary" id="ac-s1">' + (carryO ? '⚡ ① 일 모형 10개 모아 받아올림!' : '① 일의 자리 합치기') + '</button>'
            : step === 1
            ? '<button class="btn btn-success" id="ac-s2">' + (carryT ? '⚡ ② 십 모형 10개 모아 100 받아올림!' : '② 십의 자리 합쳐 완성!') + '</button>'
            : '<button class="btn btn-outline" id="ac-rst">↺ 다시 해 보기</button>') +
        '</div>';

      container.querySelectorAll('[data-ap]').forEach(function (b) {
        b.addEventListener('click', function () {
          pIdx = Number(b.getAttribute('data-ap'));
          step = 0;
          MathApp.sound.playTap();
          render();
        });
      });
      const b1 = container.querySelector('#ac-s1');
      if (b1) b1.addEventListener('click', function () {
        step = 1;
        MathApp.sound.playBundle();
        hit('m1');
        MathApp.speech.speak(carryO ? ('일 모형 ' + sumO + '개에서 열 개가 십 모형 한 개로 올라갔어요!') : ('일 모형은 모두 ' + sumO + '개예요!'));
        render();
      });
      const b2 = container.querySelector('#ac-s2');
      if (b2) b2.addEventListener('click', function () {
        step = 2;
        MathApp.sound.playCorrect();
        MathApp.sound.burstConfetti(18);
        hit('m2');
        MathApp.speech.speak(cur.a + ' 더하기 ' + cur.b + '는 ' + total + '이에요!');
        render();
      });
      const br = container.querySelector('#ac-rst');
      if (br) br.addEventListener('click', function () { step = 0; MathApp.sound.playTap(); render(); });
    }
    render();
  });

  /* --- LAB 2: 받아내림 십 모형 풀기 & 세로셈 연동기 (4·5·6차시) --- */
  MathApp.labs.registerLab('sub-borrow-lab', function (container, config, hit) {
    const PRESETS = (config && config.presets) || [
      { a: 23, b: 5, label: '23 − 5' },
      { a: 30, b: 13, label: '30 − 13' },
      { a: 40, b: 18, label: '40 − 18' },
      { a: 54, b: 26, label: '54 − 26' },
      { a: 65, b: 18, label: '65 − 18' }
    ];
    let pIdx = 0;
    let step = 0; // 0: start, 1: borrowed 1 ten -> 10 ones, 2: subtracted ones & tens (done)

    function render() {
      const cur = PRESETS[pIdx];
      const aT = Math.floor(cur.a / 10), aO = cur.a % 10;
      const bT = Math.floor(cur.b / 10), bO = cur.b % 10;
      const diff = cur.a - cur.b;
      const remT = Math.floor(diff / 10);
      const remO = diff % 10;

      const showT = step === 0 ? aT : step === 1 ? (aT - 1) : remT;
      const showO = step === 0 ? aO : step === 1 ? (aO + 10) : remO;

      const vSpec = {
        a: cur.a,
        b: cur.b,
        op: '−',
        borrow: step >= 1,
        result: step === 2 ? diff : undefined,
        blankResult: step < 2
      };

      let msg = '일 모형 ' + aO + '개에서 ' + bO + '개를 뺄 수 없어요! ① 십 모형 1개를 일 모형 10개로 풀어 볼까요?';
      if (step === 1) {
        msg = '🔓 십 모형 1개를 풀어 일 모형이 <b>' + (aO + 10) + '개</b>가 되었어요! 이제 ' + cur.b + '만큼 빼 볼까요?';
      } else if (step === 2) {
        msg = '🏆 완성! (' + (aO + 10) + ' − ' + bO + ' = ' + remO + ', ' + ((aT - 1) * 10) + ' − ' + (bT * 10) + ' = ' + (remT * 10) + ') 정답은 <b>' + diff + '</b>이에요!';
      }

      container.innerHTML =
        '<div class="lab-presets">' +
          '<span class="preset-lbl">문제 고르기:</span>' +
          PRESETS.map(function (pr, i) {
            return '<button class="chip-btn ' + (i === pIdx ? 'active' : '') + '" data-sp="' + i + '">' + pr.label + '</button>';
          }).join('') +
        '</div>' +
        '<div class="u3-split-arena">' +
          '<div class="u3-blocks-box">' +
            '<div class="bt-stage compact">' +
              '<div class="bt-col"><div class="bt-col-label t">십 모형 ' + showT + '개</div><div class="bt-grid-t">' + (showT > 0 ? Array(showT).fill(0).map(rodMini).join('') : '<span class="bt-empty">0</span>') + '</div></div>' +
              '<div class="bt-col"><div class="bt-col-label o">일 모형 ' + showO + '개</div><div class="bt-grid-o">' + (showO > 0 ? Array(showO).fill(0).map(cubeMini).join('') : '<span class="bt-empty">0</span>') + '</div></div>' +
            '</div>' +
          '</div>' +
          '<div class="u3-vc-wrap">' + renderVerticalCalc(vSpec) + '</div>' +
        '</div>' +
        '<div class="lab-hint-bar ' + (step >= 2 ? 'highlight' : '') + '">' + msg + '</div>' +
        '<div class="lab-controls">' +
          (step === 0
            ? '<button class="btn btn-gold" id="sb-s1">🔓 ① 십 모형 1개 → 일 모형 10개로 풀기!</button>'
            : step === 1
            ? '<button class="btn btn-success" id="sb-s2">✂️ ② ' + cur.b + '만큼 덜어 내기!</button>'
            : '<button class="btn btn-outline" id="sb-rst">↺ 다시 해 보기</button>') +
        '</div>';

      container.querySelectorAll('[data-sp]').forEach(function (b) {
        b.addEventListener('click', function () {
          pIdx = Number(b.getAttribute('data-sp'));
          step = 0;
          MathApp.sound.playTap();
          render();
        });
      });
      const b1 = container.querySelector('#sb-s1');
      if (b1) b1.addEventListener('click', function () {
        step = 1;
        MathApp.sound.playBundle();
        hit('m1');
        MathApp.speech.speak('십 모형 한 개를 일 모형 열 개로 풀어서 일 모형이 ' + (aO + 10) + '개가 되었어요!');
        render();
      });
      const b2 = container.querySelector('#sb-s2');
      if (b2) b2.addEventListener('click', function () {
        step = 2;
        MathApp.sound.playCorrect();
        MathApp.sound.burstConfetti(18);
        hit('m2');
        MathApp.speech.speak(cur.a + ' 빼기 ' + cur.b + '는 ' + diff + '이에요!');
        render();
      });
      const br = container.querySelector('#sb-rst');
      if (br) br.addEventListener('click', function () { step = 0; MathApp.sound.playTap(); render(); });
    }
    render();
  });

  /* --- LAB 3: 세 수의 계산 ①→② 순서 체험판 (7차시) --- */
  MathApp.labs.registerLab('three-num-train', function (container, config, hit) {
    const PRESETS = [
      { n1: 15, op1: '+', n2: 19, op2: '−', n3: 21, story: '북극곰 15마리 + 19마리 왔다가 21마리 떠남' },
      { n1: 35, op1: '−', n2: 17, op2: '+', n3: 16, story: '펭귄 35마리 중 17마리 떠났다가 16마리 돌아옴' },
      { n1: 12, op1: '+', n2: 18, op2: '−', n3: 15, story: '12 + 18 − 15' },
      { n1: 26, op1: '−', n2: 17, op2: '+', n3: 14, story: '26 − 17 + 14' }
    ];
    let pIdx = 0;
    let step = 0;

    function calc(a, op, b) { return op === '+' ? a + b : a - b; }

    function render() {
      const cur = PRESETS[pIdx];
      const r1 = calc(cur.n1, cur.op1, cur.n2);
      const r2 = calc(r1, cur.op2, cur.n3);

      container.innerHTML =
        '<div class="lab-presets">' +
          PRESETS.map(function (pr, i) {
            return '<button class="chip-btn ' + (i === pIdx ? 'active' : '') + '" data-tp="' + i + '">' + pr.n1 + pr.op1 + pr.n2 + pr.op2 + pr.n3 + '</button>';
          }).join('') +
        '</div>' +
        '<div class="lab-readout" style="font-size:15px;font-weight:900;color:#475569;">' + cur.story + '</div>' +
        renderThreeStepCalc({
          n1: cur.n1, op1: cur.op1, n2: cur.n2, op2: cur.op2, n3: cur.n3,
          step1Result: step >= 1 ? r1 : '?',
          step2Result: step >= 2 ? r2 : '?'
        }) +
        '<div class="lab-hint-bar ' + (step >= 2 ? 'highlight' : '') + '">' +
          (step === 0
            ? '세 수의 계산은 반드시 <b>앞의 두 수(①)</b>부터 먼저 계산해요!'
            : step === 1
            ? '✅ ① ' + cur.n1 + ' ' + cur.op1 + ' ' + cur.n2 + ' = <b>' + r1 + '</b>! 이제 ② 남은 수를 계산해요!'
            : '🎉 완성! ' + cur.n1 + ' ' + cur.op1 + ' ' + cur.n2 + ' ' + cur.op2 + ' ' + cur.n3 + ' = <b>' + r2 + '</b>!') +
        '</div>' +
        '<div class="lab-controls">' +
          (step === 0
            ? '<button class="btn btn-primary" id="tn-s1">① 앞의 두 수 먼저 계산하기!</button>'
            : step === 1
            ? '<button class="btn btn-success" id="tn-s2">② 남은 수 이어서 계산하기!</button>'
            : '<button class="btn btn-outline" id="tn-rst">↺ 다시 해 보기</button>') +
        '</div>';

      container.querySelectorAll('[data-tp]').forEach(function (b) {
        b.addEventListener('click', function () { pIdx = Number(b.getAttribute('data-tp')); step = 0; MathApp.sound.playTap(); render(); });
      });
      const b1 = container.querySelector('#tn-s1');
      if (b1) b1.addEventListener('click', function () {
        step = 1;
        MathApp.sound.playPop();
        hit('m1');
        MathApp.speech.speak('먼저 ' + cur.n1 + (cur.op1 === '+' ? ' 더하기 ' : ' 빼기 ') + cur.n2 + '는 ' + r1 + '이에요.');
        render();
      });
      const b2 = container.querySelector('#tn-s2');
      if (b2) b2.addEventListener('click', function () {
        step = 2;
        MathApp.sound.playCorrect();
        MathApp.sound.burstConfetti(18);
        hit('m2');
        MathApp.speech.speak(r1 + (cur.op2 === '+' ? ' 더하기 ' : ' 빼기 ') + cur.n3 + '는 ' + r2 + '이에요!');
        render();
      });
      const br = container.querySelector('#tn-rst');
      if (br) br.addEventListener('click', function () { step = 0; MathApp.sound.playTap(); render(); });
    }
    render();
  });

  /* --- LAB 4: 띠 그림 덧셈↔뺄셈 관계판 (8차시) --- */
  MathApp.labs.registerLab('relation-board', function (container, config, hit) {
    const PRESETS = [
      { a: 7, b: 3, w: 10, la: '물 안 곰', lb: '물 밖 곰', lw: '전체 북극곰' },
      { a: 5, b: 7, w: 12, la: '남은 펭귄', lb: '물에 간 펭귄', lw: '전체 펭귄' },
      { a: 15, b: 8, w: 23, la: '부분 1', lb: '부분 2', lw: '전체' },
      { a: 16, b: 8, w: 24, la: '부분 1', lb: '부분 2', lw: '전체' }
    ];
    let pIdx = 0;
    let activeEq = 0;
    let seenAdd = false;
    let seenSub = false;

    function render() {
      const cur = PRESETS[pIdx];
      const eqs = [
        { type: 'add', text: cur.a + ' + ' + cur.b + ' = ' + cur.w, desc: '두 부분을 더하면 전체 ' + cur.w + '가 돼요!' },
        { type: 'add', text: cur.b + ' + ' + cur.a + ' = ' + cur.w, desc: '더하는 순서를 바꾸어도 전체는 똑같이 ' + cur.w + '!' },
        { type: 'sub', text: cur.w + ' − ' + cur.b + ' = ' + cur.a, desc: '전체 ' + cur.w + '에서 ' + cur.b + '을 빼면 ' + cur.a + '이 남아요!' },
        { type: 'sub', text: cur.w + ' − ' + cur.a + ' = ' + cur.b, desc: '전체 ' + cur.w + '에서 ' + cur.a + '을 빼면 ' + cur.b + '이 남아요!' }
      ];

      container.innerHTML =
        '<div class="lab-presets">' +
          PRESETS.map(function (pr, i) {
            return '<button class="chip-btn ' + (i === pIdx ? 'active' : '') + '" data-rp="' + i + '">' + pr.a + ' · ' + pr.b + ' · ' + pr.w + '</button>';
          }).join('') +
        '</div>' +
        renderTapeDiagram({ whole: cur.w, partA: cur.a, partB: cur.b, wholeLabel: cur.lw, labelA: cur.la, labelB: cur.lb }) +
        '<div class="rel-eq-grid">' +
          eqs.map(function (eq, i) {
            return '<button class="rel-eq-btn ' + eq.type + (i === activeEq ? ' active' : '') + '" data-req="' + i + '">' +
              '<small>' + (eq.type === 'add' ? '덧셈식' : '뺄셈식') + '</small><b>' + eq.text + '</b></button>';
          }).join('') +
        '</div>' +
        '<div class="lab-hint-bar highlight">' + eqs[activeEq].desc + '</div>';

      container.querySelectorAll('[data-rp]').forEach(function (b) {
        b.addEventListener('click', function () { pIdx = Number(b.getAttribute('data-rp')); activeEq = 0; MathApp.sound.playTap(); render(); });
      });
      container.querySelectorAll('[data-req]').forEach(function (b) {
        b.addEventListener('click', function () {
          activeEq = Number(b.getAttribute('data-req'));
          const eq = eqs[activeEq];
          MathApp.sound.playPop();
          if (eq.type === 'add') seenAdd = true;
          if (eq.type === 'sub') seenSub = true;
          if (seenAdd) hit('m1');
          if (seenAdd && seenSub) hit('m2');
          MathApp.speech.speak(eq.text + '. ' + eq.desc);
          render();
        });
      });
    }
    render();
  });

  /* --- LAB 5: □ 구하기 바둑돌 & 짝꿍 식 체험판 (9차시) --- */
  MathApp.labs.registerLab('box-solver-lab', function (container, config, hit) {
    const PRESETS = [
      { mode: 'add', a: 5, whole: 9, ans: 4, label: '5 + □ = 9', story: '물고기 5마리에 □마리를 더 가져와 9마리가 됐어요!' },
      { mode: 'sub', a: 12, rem: 9, ans: 3, label: '12 − □ = 9', story: '새우 12마리 중 □마리가 없어져 9마리만 남았어요!' },
      { mode: 'add', a: 6, whole: 14, ans: 8, label: '6 + □ = 14', story: '6 + □ = 14에서 □는 얼마일까요?' },
      { mode: 'sub', a: 16, rem: 9, ans: 7, label: '16 − □ = 9', story: '16 − □ = 9에서 □는 얼마일까요?' }
    ];
    let pIdx = 0;
    let boxVal = 0;
    let solvedAdd = false;
    let solvedSub = false;

    function render() {
      const cur = PRESETS[pIdx];
      const isAdd = cur.mode === 'add';
      const isOk = boxVal === cur.ans;
      const curTotal = isAdd ? (cur.a + boxVal) : (cur.a - boxVal);
      const targetVal = isAdd ? cur.whole : cur.rem;
      const helperEq = isAdd
        ? (cur.whole + ' − ' + cur.a + ' = ' + cur.ans)
        : (cur.a + ' − ' + cur.rem + ' = ' + cur.ans);

      // Render visual stones
      let stonesHTML = '';
      if (isAdd) {
        stonesHTML =
          Array(cur.a).fill(0).map(function () { return '<span class="stone base"></span>'; }).join('') +
          Array(boxVal).fill(0).map(function () { return '<span class="stone added"></span>'; }).join('');
      } else {
        for (let i = 0; i < cur.a; i++) {
          const gone = i >= cur.a - boxVal;
          stonesHTML += '<span class="stone ' + (gone ? 'gone' : 'base') + '"></span>';
        }
      }

      container.innerHTML =
        '<div class="lab-presets">' +
          PRESETS.map(function (pr, i) {
            return '<button class="chip-btn ' + (i === pIdx ? 'active' : '') + '" data-bp="' + i + '">' + pr.label + '</button>';
          }).join('') +
        '</div>' +
        '<div style="text-align:center;font-size:13.5px;font-weight:900;color:#334155;margin-bottom:8px;">' + cur.story + '</div>' +
        renderTapeDiagram(
          isAdd
            ? { whole: cur.whole, partA: cur.a, partB: isOk ? cur.ans : '□', wholeLabel: '전체', labelA: '처음', labelB: '더한 수(□)' }
            : { whole: cur.a, partA: cur.rem, partB: isOk ? cur.ans : '□', wholeLabel: '처음 전체', labelA: '남은 수', labelB: '없어진 수(□)' }
        ) +
        '<div class="stone-tray">' + stonesHTML + '</div>' +
        '<div class="lab-hint-bar ' + (isOk ? 'highlight' : '') + '">' +
          (isOk
            ? '🎉 딱 맞았어요! □ = <b>' + cur.ans + '</b> (짝꿍 식: <b>' + helperEq + '</b>)'
            : '현재 ' + (isAdd ? (cur.a + ' + ' + boxVal + ' = ' + curTotal) : (cur.a + ' − ' + boxVal + ' = ' + curTotal)) + ' (목표: <b>' + targetVal + '</b>)') +
        '</div>' +
        '<div class="lab-controls">' +
          '<button class="btn btn-soft btn-sm" id="bx-minus" ' + (boxVal <= 0 ? 'disabled' : '') + '>− □ 줄이기</button>' +
          '<button class="btn btn-primary btn-sm" id="bx-plus" ' + (boxVal >= 10 ? 'disabled' : '') + '>+ □ 늘리기 (현재 ' + boxVal + ')</button>' +
        '</div>';

      container.querySelectorAll('[data-bp]').forEach(function (b) {
        b.addEventListener('click', function () { pIdx = Number(b.getAttribute('data-bp')); boxVal = 0; MathApp.sound.playTap(); render(); });
      });
      const bm = container.querySelector('#bx-minus');
      const bp = container.querySelector('#bx-plus');
      function updateVal(next) {
        boxVal = next;
        if (boxVal === cur.ans) {
          MathApp.sound.playCorrect();
          MathApp.sound.burstConfetti(18);
          if (isAdd) { solvedAdd = true; hit('m1'); }
          else { solvedSub = true; hit('m2'); }
          MathApp.speech.speak('정답! 네모는 ' + cur.ans + '이에요! ' + helperEq);
        } else {
          MathApp.sound.playDigitPop(boxVal);
        }
        render();
      }
      if (bm) bm.addEventListener('click', function () { if (boxVal > 0) updateVal(boxVal - 1); });
      if (bp) bp.addEventListener('click', function () { if (boxVal < 10) updateVal(boxVal + 1); });
    }
    render();
  });

  /* --- 3단원 원리 극장 전용 그림 도식 헬퍼 --- */
  function drawCubes(n, struck) {
    let out = '';
    for (let i = 0; i < n; i++) {
      const isX = struck && i >= n - struck;
      out += '<span class="u3-dot-cube' + (isX ? ' struck' : '') + '">' + (isX ? '×' : '') + '</span>';
    }
    return out;
  }
  function drawRods(n, highlightLast) {
    let out = '';
    for (let i = 0; i < n; i++) {
      const isHi = highlightLast && i === n - 1;
      out += '<span class="u3-rod' + (isHi ? ' glow' : '') + '">10</span>';
    }
    return out;
  }

  function renderCarryVisual(spec) {
    // spec: { mode: 'ones'|'tens', a, b, total, aT, aO, bT, bO }
    if (spec.mode === 'tens') {
      // e.g. 62 + 53 = 115: 6 tens + 5 tens -> 10 tens bundle -> 1 hundred!
      return (
        '<div class="u3-pic-stage">' +
          '<div class="u3-pic-card th-cue-box" data-cue="sp-0">' +
            '<span class="u3-pic-tag">① 일의 자리</span>' +
            '<div class="u3-pic-row">' +
              '<div class="u3-cube-grp">' + drawCubes(spec.aO) + '</div>' +
              '<span class="u3-op-sm">+</span>' +
              '<div class="u3-cube-grp">' + drawCubes(spec.bO) + '</div>' +
              '<span class="u3-op-sm">=</span>' +
              '<b class="u3-num-o">' + (spec.aO + spec.bO) + '</b>' +
            '</div>' +
          '</div>' +
          '<div class="u3-pic-card carry-hi th-cue-box" data-cue="sp-1">' +
            '<span class="u3-pic-tag t">② 십 모형 10개 → 백 모형 1개!</span>' +
            '<div class="u3-pic-row">' +
              '<div class="u3-bundle-10">' + drawRods(10) + '</div>' +
              '<span class="u3-arrow-big">➜</span>' +
              '<div class="u3-hun-sq">100</div>' +
              '<span class="u3-op-sm">+</span>' +
              drawRods(spec.aT + spec.bT - 10) +
            '</div>' +
          '</div>' +
          '<div class="u3-pic-result th-cue-box" data-cue="sp-2">' +
            '<div class="u3-hun-sq sm">100</div>' +
            '<span class="u3-op-sm">+</span>' +
            drawRods(1) +
            '<span class="u3-op-sm">+</span>' +
            '<div class="u3-cube-grp">' + drawCubes(spec.aO + spec.bO) + '</div>' +
            '<span class="u3-op-sm">=</span>' +
            '<b class="u3-res-badge">' + spec.total + '</b>' +
          '</div>' +
        '</div>'
      );
    }
    // ones carry: e.g. 17 + 6 = 23
    const sumO = spec.aO + spec.bO;
    const remO = sumO - 10;
    const finalT = spec.aT + spec.bT + 1;
    return (
      '<div class="u3-pic-stage">' +
        '<div class="u3-pic-card th-cue-box" data-cue="sp-0">' +
          '<span class="u3-pic-tag">① 일 모형 ' + spec.aO + ' + ' + spec.bO + ' = ' + sumO + '</span>' +
          '<div class="u3-pic-row">' +
            '<div class="u3-cube-grp">' + drawCubes(spec.aO) + '</div>' +
            '<span class="u3-op-sm">+</span>' +
            '<div class="u3-cube-grp">' + drawCubes(spec.bO) + '</div>' +
          '</div>' +
        '</div>' +
        '<div class="u3-pic-card carry-hi th-cue-box" data-cue="sp-1">' +
          '<span class="u3-pic-tag t">② 10개 묶어 십 모형 변신!</span>' +
          '<div class="u3-pic-row">' +
            '<div class="u3-bundle-10">' + drawCubes(10) + '</div>' +
            '<span class="u3-arrow-big">➜</span>' +
            drawRods(1, true) +
            '<span class="u3-op-sm">+</span>' +
            '<div class="u3-cube-grp">' + drawCubes(remO) + '</div>' +
          '</div>' +
        '</div>' +
        '<div class="u3-pic-result th-cue-box" data-cue="sp-2">' +
          drawRods(finalT, true) +
          '<span class="u3-op-sm">+</span>' +
          '<div class="u3-cube-grp">' + drawCubes(remO) + '</div>' +
          '<span class="u3-op-sm">=</span>' +
          '<b class="u3-res-badge">' + spec.total + '</b>' +
        '</div>' +
      '</div>'
    );
  }

  function renderBorrowVisual(spec) {
    // e.g. 23 - 5 = 18
    const aT = Math.floor(spec.a / 10), aO = spec.a % 10;
    const totalO = aO + 10;
    const remT = aT - 1 - Math.floor(spec.b / 10);
    const remO = totalO - (spec.b % 10);
    return (
      '<div class="u3-pic-stage">' +
        '<div class="u3-pic-card th-cue-box" data-cue="sp-0">' +
          '<span class="u3-pic-tag o">① 일 모형 ' + aO + '개에서 ' + (spec.b % 10) + '개 못 빼요!</span>' +
          '<div class="u3-pic-row">' +
            drawRods(aT) +
            '<div class="u3-cube-grp">' + drawCubes(aO) + '</div>' +
          '</div>' +
        '</div>' +
        '<div class="u3-pic-card carry-hi th-cue-box" data-cue="sp-1">' +
          '<span class="u3-pic-tag t">② 십 모형 1개 → 일 모형 10개 풀기!</span>' +
          '<div class="u3-pic-row">' +
            drawRods(1, true) +
            '<span class="u3-arrow-big">➜</span>' +
            '<div class="u3-bundle-10">' + drawCubes(10) + '</div>' +
            '<span class="u3-op-sm">+</span>' +
            '<div class="u3-cube-grp">' + drawCubes(aO) + '</div>' +
          '</div>' +
        '</div>' +
        '<div class="u3-pic-result th-cue-box" data-cue="sp-2">' +
          drawRods(remT) +
          '<div class="u3-cube-grp">' + drawCubes(totalO, spec.b % 10) + '</div>' +
          '<span class="u3-op-sm">=</span>' +
          '<b class="u3-res-badge">' + spec.total + '</b>' +
        '</div>' +
      '</div>'
    );
  }

  function renderSplitTreeVisual(spec) {
    // Visual number-bond tree: e.g. 17 + 6 -> 6 splits into 3 & 3 -> 17+3=20 -> 20+3=23
    return (
      '<div class="u3-tree-stage">' +
        '<svg viewBox="0 0 320 175" class="u3-tree-svg" xmlns="http://www.w3.org/2000/svg">' +
          '<g class="th-cue-box" data-cue="sp-0">' +
            '<rect x="26" y="14" width="66" height="44" rx="14" fill="#EFF6FF" stroke="#2563EB" stroke-width="3"/>' +
            '<text x="59" y="44" text-anchor="middle" font-size="24" font-weight="900" fill="#1D4ED8">' + spec.a + '</text>' +
            '<text x="114" y="43" text-anchor="middle" font-size="24" font-weight="900" fill="#475569">+</text>' +
            '<rect x="136" y="14" width="66" height="44" rx="14" fill="#FDF2F8" stroke="#EC4899" stroke-width="3"/>' +
            '<text x="169" y="44" text-anchor="middle" font-size="24" font-weight="900" fill="#BE185D">' + spec.b + '</text>' +
            '<rect x="216" y="18" width="90" height="36" rx="18" fill="#FEF3C7" stroke="#F59E0B" stroke-width="2.2"/>' +
            '<text x="261" y="41" text-anchor="middle" font-size="13" font-weight="900" fill="#92400E">목표 ' + spec.round + '!</text>' +
          '</g>' +
          '<g class="th-cue-box" data-cue="sp-1">' +
            '<line x1="156" y1="58" x2="122" y2="92" stroke="#EC4899" stroke-width="3.5" stroke-linecap="round"/>' +
            '<line x1="182" y1="58" x2="218" y2="92" stroke="#EC4899" stroke-width="3.5" stroke-linecap="round"/>' +
            '<circle cx="122" cy="108" r="20" fill="#FFFFFF" stroke="#EC4899" stroke-width="3"/>' +
            '<text x="122" y="116" text-anchor="middle" font-size="20" font-weight="900" fill="#BE185D">' + spec.b1 + '</text>' +
            '<circle cx="218" cy="108" r="20" fill="#FFFFFF" stroke="#EC4899" stroke-width="3"/>' +
            '<text x="218" y="116" text-anchor="middle" font-size="20" font-weight="900" fill="#BE185D">' + spec.b2 + '</text>' +
            '<path d="M59 58 Q59 108 100 108" fill="none" stroke="#2563EB" stroke-width="3" stroke-dasharray="5 4"/>' +
            '<rect x="22" y="134" width="124" height="32" rx="12" fill="#DBEAFE" stroke="#2563EB" stroke-width="2.5"/>' +
            '<text x="84" y="155" text-anchor="middle" font-size="15" font-weight="900" fill="#1D4ED8">' + spec.a + ' + ' + spec.b1 + ' = ' + spec.round + '</text>' +
          '</g>' +
          '<g class="th-cue-box" data-cue="sp-2">' +
            '<text x="163" y="156" text-anchor="middle" font-size="18" font-weight="900" fill="#475569">➜</text>' +
            '<rect x="180" y="134" width="124" height="32" rx="12" fill="#DCFCE7" stroke="#16A34A" stroke-width="2.5"/>' +
            '<text x="242" y="155" text-anchor="middle" font-size="16" font-weight="900" fill="#15803D">' + spec.round + ' + ' + spec.b2 + ' = ' + spec.total + '</text>' +
          '</g>' +
        '</svg>' +
      '</div>'
    );
  }

  /* --- 교과서 수직선 점프 전략 SVG (2차시 28+19 · 5차시 40−18) --- */
  function renderJumpStrategySVG(spec) {
    // spec.mode: 'add-split' | 'add-over' | 'sub-split' | 'sub-over'
    const isAdd = spec.mode === 'add-split' || spec.mode === 'add-over';
    const isOver = spec.mode === 'add-over' || spec.mode === 'sub-over';
    let inner = '';

    if (spec.mode === 'add-split') {
      // 28 + 19 -> 19 = 10 + 9 -> 28 --(+10)--> 38 --(+9)--> 47
      inner =
        '<g class="th-cue-box" data-cue="jmp-0">' +
          '<rect x="70" y="8" width="300" height="36" rx="18" fill="#FFFBEB" stroke="#F59E0B" stroke-width="2.5"/>' +
          '<text x="220" y="31" text-anchor="middle" font-size="16" font-weight="900" fill="#92400E">' + spec.topText + '</text>' +
        '</g>' +
        '<line x1="26" y1="146" x2="414" y2="146" stroke="#334155" stroke-width="3.5" stroke-linecap="round"/>' +
        '<polygon points="418,146 406,139 406,153" fill="#334155"/>' +
        '<polygon points="22,146 34,139 34,153" fill="#334155"/>' +
        '<circle cx="72" cy="146" r="7" fill="#1E293B"/>' +
        '<text x="72" y="178" text-anchor="middle" font-size="22" font-weight="900" fill="#1E293B">' + spec.start + '</text>' +
        '<g class="th-cue-box" data-cue="jmp-1">' +
          '<path d="M 74 138 Q 158 56 242 138" fill="none" stroke="#2563EB" stroke-width="4" stroke-linecap="round"/>' +
          '<polygon points="246,141 233,138 242,128" fill="#2563EB"/>' +
          '<rect x="122" y="64" width="72" height="30" rx="15" fill="#2563EB"/>' +
          '<text x="158" y="84" text-anchor="middle" font-size="17" font-weight="900" fill="#FFFFFF">' + spec.step1 + '</text>' +
          '<circle cx="246" cy="146" r="8" fill="#2563EB" stroke="#FFFFFF" stroke-width="2.5"/>' +
          '<text x="246" y="178" text-anchor="middle" font-size="22" font-weight="900" fill="#1D4ED8">' + spec.mid + '</text>' +
        '</g>' +
        '<g class="th-cue-box" data-cue="jmp-2">' +
          '<path d="M 250 138 Q 314 66 374 138" fill="none" stroke="#16A34A" stroke-width="4" stroke-linecap="round"/>' +
          '<polygon points="378,141 365,138 374,128" fill="#16A34A"/>' +
          '<rect x="280" y="70" width="66" height="30" rx="15" fill="#16A34A"/>' +
          '<text x="313" y="90" text-anchor="middle" font-size="17" font-weight="900" fill="#FFFFFF">' + spec.step2 + '</text>' +
          '<circle cx="378" cy="146" r="10" fill="#FACC15" stroke="#15803D" stroke-width="3"/>' +
          '<rect x="348" y="160" width="60" height="34" rx="12" fill="#DCFCE7" stroke="#16A34A" stroke-width="2.5"/>' +
          '<text x="378" y="184" text-anchor="middle" font-size="22" font-weight="900" fill="#15803D">' + spec.end + '</text>' +
        '</g>';
    } else if (spec.mode === 'add-over') {
      // 28 --(+20)--> 48 (over by 1!) --(-1 back)--> 47
      inner =
        '<g class="th-cue-box" data-cue="jmp-0">' +
          '<rect x="30" y="8" width="380" height="36" rx="18" fill="#FFFBEB" stroke="#F59E0B" stroke-width="2.5"/>' +
          '<text x="220" y="31" text-anchor="middle" font-size="16" font-weight="900" fill="#92400E">' + spec.topText + '</text>' +
        '</g>' +
        '<line x1="26" y1="138" x2="414" y2="138" stroke="#334155" stroke-width="3.5" stroke-linecap="round"/>' +
        '<polygon points="418,138 406,131 406,145" fill="#334155"/>' +
        '<polygon points="22,138 34,131 34,145" fill="#334155"/>' +
        '<circle cx="68" cy="138" r="7" fill="#1E293B"/>' +
        '<text x="68" y="170" text-anchor="middle" font-size="22" font-weight="900" fill="#1E293B">' + spec.start + '</text>' +
        '<g class="th-cue-box" data-cue="jmp-1">' +
          '<path d="M 72 130 Q 224 44 374 130" fill="none" stroke="#2563EB" stroke-width="4" stroke-linecap="round"/>' +
          '<polygon points="378,133 364,131 371,120" fill="#2563EB"/>' +
          '<rect x="186" y="54" width="76" height="32" rx="16" fill="#2563EB"/>' +
          '<text x="224" y="76" text-anchor="middle" font-size="18" font-weight="900" fill="#FFFFFF">' + spec.step1 + '</text>' +
          '<circle cx="378" cy="138" r="8" fill="#94A3B8" stroke="#1E293B" stroke-width="2"/>' +
          '<text x="378" y="170" text-anchor="middle" font-size="20" font-weight="900" fill="#64748B">' + spec.mid + '</text>' +
        '</g>' +
        '<g class="th-cue-box" data-cue="jmp-2">' +
          '<path d="M 374 148 Q 334 202 296 148" fill="none" stroke="#EC4899" stroke-width="4" stroke-linecap="round"/>' +
          '<polygon points="292,144 306,147 297,157" fill="#EC4899"/>' +
          '<rect x="300" y="178" width="66" height="28" rx="14" fill="#EC4899"/>' +
          '<text x="333" y="197" text-anchor="middle" font-size="16" font-weight="900" fill="#FFFFFF">' + spec.step2 + ' ↩</text>' +
          '<circle cx="290" cy="138" r="10" fill="#FACC15" stroke="#15803D" stroke-width="3"/>' +
          '<rect x="218" y="156" width="64" height="34" rx="12" fill="#DCFCE7" stroke="#16A34A" stroke-width="2.5"/>' +
          '<text x="250" y="180" text-anchor="middle" font-size="22" font-weight="900" fill="#15803D">' + spec.end + '</text>' +
        '</g>';
    } else if (spec.mode === 'sub-split') {
      // 40 --(-10)--> 30 --(-8)--> 22 (right to left!)
      inner =
        '<g class="th-cue-box" data-cue="jmp-0">' +
          '<rect x="70" y="8" width="300" height="36" rx="18" fill="#FFFBEB" stroke="#F59E0B" stroke-width="2.5"/>' +
          '<text x="220" y="31" text-anchor="middle" font-size="16" font-weight="900" fill="#92400E">' + spec.topText + '</text>' +
        '</g>' +
        '<line x1="26" y1="146" x2="414" y2="146" stroke="#334155" stroke-width="3.5" stroke-linecap="round"/>' +
        '<polygon points="418,146 406,139 406,153" fill="#334155"/>' +
        '<polygon points="22,146 34,139 34,153" fill="#334155"/>' +
        '<circle cx="372" cy="146" r="7" fill="#1E293B"/>' +
        '<text x="372" y="178" text-anchor="middle" font-size="22" font-weight="900" fill="#1E293B">' + spec.start + '</text>' +
        '<g class="th-cue-box" data-cue="jmp-1">' +
          '<path d="M 368 138 Q 284 56 202 138" fill="none" stroke="#2563EB" stroke-width="4" stroke-linecap="round"/>' +
          '<polygon points="198,141 211,138 202,128" fill="#2563EB"/>' +
          '<rect x="248" y="64" width="72" height="30" rx="15" fill="#2563EB"/>' +
          '<text x="284" y="84" text-anchor="middle" font-size="17" font-weight="900" fill="#FFFFFF">' + spec.step1 + '</text>' +
          '<circle cx="198" cy="146" r="8" fill="#2563EB" stroke="#FFFFFF" stroke-width="2.5"/>' +
          '<text x="198" y="178" text-anchor="middle" font-size="22" font-weight="900" fill="#1D4ED8">' + spec.mid + '</text>' +
        '</g>' +
        '<g class="th-cue-box" data-cue="jmp-2">' +
          '<path d="M 194 138 Q 130 66 70 138" fill="none" stroke="#16A34A" stroke-width="4" stroke-linecap="round"/>' +
          '<polygon points="66,141 79,138 70,128" fill="#16A34A"/>' +
          '<rect x="98" y="70" width="66" height="30" rx="15" fill="#16A34A"/>' +
          '<text x="131" y="90" text-anchor="middle" font-size="17" font-weight="900" fill="#FFFFFF">' + spec.step2 + '</text>' +
          '<circle cx="66" cy="146" r="10" fill="#FACC15" stroke="#15803D" stroke-width="3"/>' +
          '<rect x="36" y="160" width="60" height="34" rx="12" fill="#DCFCE7" stroke="#16A34A" stroke-width="2.5"/>' +
          '<text x="66" y="184" text-anchor="middle" font-size="22" font-weight="900" fill="#15803D">' + spec.end + '</text>' +
        '</g>';
    } else {
      // sub-over: 40 --(-20)--> 20 --(+2 forward)--> 22
      inner =
        '<g class="th-cue-box" data-cue="jmp-0">' +
          '<rect x="30" y="8" width="380" height="36" rx="18" fill="#FFFBEB" stroke="#F59E0B" stroke-width="2.5"/>' +
          '<text x="220" y="31" text-anchor="middle" font-size="16" font-weight="900" fill="#92400E">' + spec.topText + '</text>' +
        '</g>' +
        '<line x1="26" y1="138" x2="414" y2="138" stroke="#334155" stroke-width="3.5" stroke-linecap="round"/>' +
        '<polygon points="418,138 406,131 406,145" fill="#334155"/>' +
        '<polygon points="22,138 34,131 34,145" fill="#334155"/>' +
        '<circle cx="372" cy="138" r="7" fill="#1E293B"/>' +
        '<text x="372" y="170" text-anchor="middle" font-size="22" font-weight="900" fill="#1E293B">' + spec.start + '</text>' +
        '<g class="th-cue-box" data-cue="jmp-1">' +
          '<path d="M 368 130 Q 218 44 68 130" fill="none" stroke="#2563EB" stroke-width="4" stroke-linecap="round"/>' +
          '<polygon points="64,133 78,131 71,120" fill="#2563EB"/>' +
          '<rect x="180" y="54" width="76" height="32" rx="16" fill="#2563EB"/>' +
          '<text x="218" y="76" text-anchor="middle" font-size="18" font-weight="900" fill="#FFFFFF">' + spec.step1 + '</text>' +
          '<circle cx="64" cy="138" r="8" fill="#94A3B8" stroke="#1E293B" stroke-width="2"/>' +
          '<text x="64" y="170" text-anchor="middle" font-size="20" font-weight="900" fill="#64748B">' + spec.mid + '</text>' +
        '</g>' +
        '<g class="th-cue-box" data-cue="jmp-2">' +
          '<path d="M 68 148 Q 108 202 146 148" fill="none" stroke="#EC4899" stroke-width="4" stroke-linecap="round"/>' +
          '<polygon points="150,144 136,147 145,157" fill="#EC4899"/>' +
          '<rect x="76" y="178" width="66" height="28" rx="14" fill="#EC4899"/>' +
          '<text x="109" y="197" text-anchor="middle" font-size="16" font-weight="900" fill="#FFFFFF">↪ ' + spec.step2 + '</text>' +
          '<circle cx="152" cy="138" r="10" fill="#FACC15" stroke="#15803D" stroke-width="3"/>' +
          '<rect x="162" y="156" width="64" height="34" rx="12" fill="#DCFCE7" stroke="#16A34A" stroke-width="2.5"/>' +
          '<text x="194" y="180" text-anchor="middle" font-size="22" font-weight="900" fill="#15803D">' + spec.end + '</text>' +
        '</g>';
    }

    return (
      '<div class="u3-svg-stage">' +
        '<svg viewBox="0 0 440 212" class="u3-strat-svg" xmlns="http://www.w3.org/2000/svg">' + inner + '</svg>' +
      '</div>'
    );
  }

  /* --- 교과서 p.67 건네주기(28+19 → 30+17) 직관 SVG --- */
  function renderTransferVisualSVG(spec) {
    // spec: { a: 28, b: 19, move: 2, newA: 30, newB: 17, total: 47 }
    return (
      '<div class="u3-svg-stage">' +
        '<svg viewBox="0 0 440 212" class="u3-strat-svg" xmlns="http://www.w3.org/2000/svg">' +
          '<g class="th-cue-box" data-cue="tr-0">' +
            '<rect x="20" y="64" width="142" height="62" rx="14" fill="#DBEAFE" stroke="#2563EB" stroke-width="3"/>' +
            '<text x="74" y="92" text-anchor="middle" font-size="26" font-weight="900" fill="#1D4ED8">' + spec.a + '</text>' +
            '<text x="74" y="114" text-anchor="middle" font-size="12" font-weight="800" fill="#1E40AF">30까지 2 부족!</text>' +
            '<rect x="122" y="74" width="32" height="42" rx="8" fill="#FEF3C7" stroke="#D97706" stroke-width="2.5" stroke-dasharray="5 3"/>' +
            '<text x="138" y="101" text-anchor="middle" font-size="15" font-weight="900" fill="#B45309">+' + spec.move + '</text>' +
          '</g>' +
          '<text x="202" y="103" text-anchor="middle" font-size="26" font-weight="900" fill="#475569">+</text>' +
          '<g class="th-cue-box" data-cue="tr-1">' +
            '<rect x="242" y="64" width="176" height="62" rx="14" fill="#FCE7F3" stroke="#EC4899" stroke-width="3"/>' +
            '<rect x="250" y="74" width="38" height="42" rx="8" fill="#FACC15" stroke="#B45309" stroke-width="2.5"/>' +
            '<text x="269" y="101" text-anchor="middle" font-size="16" font-weight="900" fill="#78350F">−' + spec.move + '</text>' +
            '<text x="352" y="92" text-anchor="middle" font-size="26" font-weight="900" fill="#BE185D">' + spec.b + ' → ' + spec.newB + '</text>' +
            '<text x="352" y="114" text-anchor="middle" font-size="12" font-weight="800" fill="#9D174D">' + spec.move + '개 건네주고 남음</text>' +
            '<path d="M 268 72 Q 204 8 142 70" fill="none" stroke="#F59E0B" stroke-width="4" stroke-linecap="round"/>' +
            '<polygon points="138,74 143,60 153,69" fill="#F59E0B"/>' +
            '<rect x="152" y="12" width="108" height="28" rx="14" fill="#F59E0B"/>' +
            '<text x="206" y="31" text-anchor="middle" font-size="13.5" font-weight="900" fill="#FFFFFF">' + spec.move + '를 건네줘요!</text>' +
          '</g>' +
          '<g class="th-cue-box" data-cue="tr-2">' +
            '<rect x="52" y="148" width="336" height="52" rx="16" fill="#DCFCE7" stroke="#16A34A" stroke-width="3"/>' +
            '<text x="220" y="182" text-anchor="middle" font-size="25" font-weight="900" fill="#15803D">' + spec.newA + ' + ' + spec.newB + ' = ' + spec.total + '</text>' +
          '</g>' +
        '</svg>' +
      '</div>'
    );
  }

  /* --- 교과서 p.75 똑같이 밀기(40−18 → 42−20) 직관 SVG --- */
  function renderShiftBarSVG(spec) {
    // spec: { a: 40, b: 18, shift: 2, newA: 42, newB: 20, total: 22 }
    return (
      '<div class="u3-svg-stage">' +
        '<svg viewBox="0 0 440 212" class="u3-strat-svg" xmlns="http://www.w3.org/2000/svg">' +
          '<g class="th-cue-box" data-cue="sh-0">' +
            '<rect x="86" y="24" width="234" height="44" rx="12" fill="#DBEAFE" stroke="#2563EB" stroke-width="3"/>' +
            '<text x="203" y="52" text-anchor="middle" font-size="19" font-weight="900" fill="#1D4ED8">' + spec.a + ' − ' + spec.b + ' (사이의 거리)</text>' +
            '<text x="86" y="17" text-anchor="middle" font-size="15" font-weight="900" fill="#1E293B">' + spec.b + '</text>' +
            '<text x="320" y="17" text-anchor="middle" font-size="15" font-weight="900" fill="#1E293B">' + spec.a + '</text>' +
          '</g>' +
          '<g class="th-cue-box" data-cue="sh-1">' +
            '<path d="M 86 72 Q 108 102 128 118" fill="none" stroke="#F59E0B" stroke-width="3.5" stroke-linecap="round"/>' +
            '<polygon points="132,122 119,119 126,110" fill="#F59E0B"/>' +
            '<path d="M 320 72 Q 342 102 362 118" fill="none" stroke="#F59E0B" stroke-width="3.5" stroke-linecap="round"/>' +
            '<polygon points="366,122 353,119 360,110" fill="#F59E0B"/>' +
            '<rect x="148" y="82" width="166" height="30" rx="15" fill="#FEF3C7" stroke="#F59E0B" stroke-width="2.5"/>' +
            '<text x="231" y="102" text-anchor="middle" font-size="14" font-weight="900" fill="#92400E">양쪽 똑같이 +' + spec.shift + ' 밀기! ➔</text>' +
          '</g>' +
          '<g class="th-cue-box" data-cue="sh-2">' +
            '<rect x="132" y="126" width="234" height="46" rx="12" fill="#DCFCE7" stroke="#16A34A" stroke-width="3"/>' +
            '<text x="249" y="156" text-anchor="middle" font-size="22" font-weight="900" fill="#15803D">' + spec.newA + ' − ' + spec.newB + ' = ' + spec.total + '</text>' +
            '<line x1="26" y1="188" x2="414" y2="188" stroke="#64748B" stroke-width="2.5"/>' +
            '<circle cx="132" cy="188" r="5" fill="#16A34A"/>' +
            '<text x="132" y="206" text-anchor="middle" font-size="15" font-weight="900" fill="#15803D">' + spec.newB + '</text>' +
            '<circle cx="366" cy="188" r="5" fill="#16A34A"/>' +
            '<text x="366" y="206" text-anchor="middle" font-size="15" font-weight="900" fill="#15803D">' + spec.newA + '</text>' +
          '</g>' +
        '</svg>' +
      '</div>'
    );
  }

  MathApp.unit3Visuals = {
    renderVerticalCalc: renderVerticalCalc,
    renderTapeDiagram: renderTapeDiagram,
    renderThreeStepCalc: renderThreeStepCalc,
    renderSplitCalc: renderSplitCalc,
    renderCarryVisual: renderCarryVisual,
    renderBorrowVisual: renderBorrowVisual,
    renderSplitTreeVisual: renderSplitTreeVisual,
    renderJumpStrategySVG: renderJumpStrategySVG,
    renderTransferVisualSVG: renderTransferVisualSVG,
    renderShiftBarSVG: renderShiftBarSVG
  };
})(window);
