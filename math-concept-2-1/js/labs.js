/* =========================================================
   js/labs.js · 교과서 시각화 렌더러 + 1단원 인터랙티브 디지털 교구 6종
   ========================================================= */
(function (global) {
  'use strict';
  const MathApp = (global.MathApp = global.MathApp || {});

  /* ---------- 공용 수 모형 SVG/HTML 조각 ---------- */
  function renderHundredBlock(small) {
    return '<div class="bt-hundred' + (small ? ' sm' : '') + '" title="백 모형 (100)"><span>100</span></div>';
  }
  function renderTenRod(small) {
    return '<div class="bt-ten' + (small ? ' sm' : '') + '" title="십 모형 (10)"><span>10</span></div>';
  }
  function renderOneCube(small) {
    return '<div class="bt-one' + (small ? ' sm' : '') + '" title="일 모형 (1)"></div>';
  }

  function renderBaseTenHTML(h, t, o, compact) {
    const hHTML = h > 0
      ? '<div class="bt-col bt-col-h">' +
          '<div class="bt-col-label h">백 모형 ' + h + '개</div>' +
          '<div class="bt-grid-h">' + Array(h).fill(0).map(function () { return renderHundredBlock(compact); }).join('') + '</div>' +
        '</div>'
      : '';
    const tHTML = t > 0
      ? '<div class="bt-col bt-col-t">' +
          '<div class="bt-col-label t">십 모형 ' + t + '개</div>' +
          '<div class="bt-grid-t">' + Array(t).fill(0).map(function () { return renderTenRod(compact); }).join('') + '</div>' +
        '</div>'
      : '';
    const oHTML = o > 0
      ? '<div class="bt-col bt-col-o">' +
          '<div class="bt-col-label o">일 모형 ' + o + '개</div>' +
          '<div class="bt-grid-o">' + Array(o).fill(0).map(function () { return renderOneCube(compact); }).join('') + '</div>' +
        '</div>'
      : '';
    return '<div class="bt-stage' + (compact ? ' compact' : '') + '">' + (hHTML + tHTML + oHTML || '<span class="bt-empty">0</span>') + '</div>';
  }

  /* ---------- 공용 문제/개념 시각 자료 렌더러 ---------- */
  function renderVisual(spec) {
    if (!spec || !spec.type) return '';

    if (spec.type === 'baseten') {
      return renderBaseTenHTML(spec.h || 0, spec.t || 0, spec.o || 0, true);
    }

    if (spec.type === 'ten-bundle') {
      return (
        '<div class="vis-bundle-eq">' +
          '<div class="vis-bundle-side">' +
            '<div class="bt-grid-t">' + Array(10).fill(0).map(function () { return renderTenRod(true); }).join('') + '</div>' +
            '<div class="vis-cap">십 모형 10개</div>' +
          '</div>' +
          '<div class="vis-arrow">➜</div>' +
          '<div class="vis-bundle-side">' +
            renderHundredBlock(false) +
            '<div class="vis-cap h">백 모형 1개 (100)</div>' +
          '</div>' +
        '</div>'
      );
    }

    if (spec.type === 'number-line') {
      const nums = spec.nums || [];
      return (
        '<div class="vis-numline">' +
          nums.map(function (n, idx) {
            const isHi = String(n) === String(spec.highlight);
            const isQ = n === '?';
            return (
              '<div class="nl-node' + (isHi ? ' hi' : '') + (isQ ? ' blank' : '') + '">' +
                '<div class="nl-bubble">' + n + '</div>' +
                '<div class="nl-tick"></div>' +
              '</div>' +
              (idx < nums.length - 1 ? '<div class="nl-seg"></div>' : '')
            );
          }).join('') +
        '</div>'
      );
    }

    if (spec.type === 'pv-cards') {
      const hVal = (spec.h || 0) * 100;
      const tVal = (spec.t || 0) * 10;
      const oVal = spec.o || 0;
      return (
        '<div class="vis-pvcards">' +
          '<div class="pv-mini h">' + (spec.hidePlace === 'h' ? '?' : hVal) + '</div>' +
          '<span class="pv-plus">+</span>' +
          '<div class="pv-mini t">' + (spec.hidePlace === 't' ? '?' : tVal) + '</div>' +
          '<span class="pv-plus">+</span>' +
          '<div class="pv-mini o">' + (spec.hidePlace === 'o' ? '?' : oVal) + '</div>' +
        '</div>'
      );
    }

    if (spec.type === 'underline-digit') {
      const chars = String(spec.num).split('');
      const colors = ['h', 't', 'o'];
      return (
        '<div class="vis-underline">' +
          chars.map(function (ch, idx) {
            const isTarget = idx === spec.pos;
            return '<span class="ul-digit ' + (isTarget ? 'target ' + colors[idx] : '') + '">' + ch + '</span>';
          }).join('') +
        '</div>'
      );
    }

    if (spec.type === 'bundles') {
      return (
        '<div class="vis-bundles-wrap">' +
          (spec.items || []).map(function (it) {
            const chips = [];
            for (let i = 0; i < it.count; i++) {
              chips.push('<span class="bundle-chip ' + it.color + '">' + (it.unitLabel || (it.color === 'hundreds' ? '100' : '10')) + '</span>');
            }
            return (
              '<div class="bundle-group">' +
                '<div class="bundle-title">' + it.label + ' (' + it.count + '개)</div>' +
                '<div class="bundle-chips">' + chips.join('') + '</div>' +
              '</div>'
            );
          }).join('') +
        '</div>'
      );
    }

    if (spec.type === 'shop') {
      return (
        '<div class="vis-shop">' +
          (spec.items || []).map(function (it) {
            return (
              '<div class="shop-card">' +
                '<div class="shop-emoji">' + it.emoji + '</div>' +
                '<div class="shop-name">' + it.name + '</div>' +
                '<div class="shop-price">' + it.price + '</div>' +
              '</div>'
            );
          }).join('') +
        '</div>'
      );
    }

    if (spec.type === 'grid-681-710') {
      const cells = [];
      for (let n = 681; n <= 710; n++) {
        cells.push('<span class="g-cell">' + n + '</span>');
      }
      return '<div class="vis-numgrid">' + cells.join('') + '</div>';
    }

    if (spec.type === 'compare-table') {
      const aStr = String(spec.a).padStart(3, '0');
      const bStr = String(spec.b).padStart(3, '0');
      return (
        '<div class="vis-cmp-table">' +
          '<div class="cmp-row head"><span>수</span><span class="h">백의 자리</span><span class="t">십의 자리</span><span class="o">일의 자리</span></div>' +
          '<div class="cmp-row"><b>' + spec.a + '</b><span class="h">' + aStr[0] + '</span><span class="t">' + aStr[1] + '</span><span class="o">' + aStr[2] + '</span></div>' +
          '<div class="cmp-row"><b>' + spec.b + '</b><span class="h">' + bStr[0] + '</span><span class="t">' + bStr[1] + '</span><span class="o">' + bStr[2] + '</span></div>' +
        '</div>'
      );
    }

    return '';
  }

  /* =========================================================
     인터랙티브 교구 6종 마운트
     ========================================================= */
  function mountLab(container, labType, config, onMissionHit) {
    if (!container) return;
    const hit = onMissionHit || function () {};

    /* -------------------------------------------------------
       LAB 1: 십 모형 10개 → 백 모형 변신 + 90/99 수직선 (1차시)
       ------------------------------------------------------- */
    if (labType === 'ten-to-hundred') {
      let mode = 'bundle'; // 'bundle' | 'line'
      let tens = 7;
      let bundled = false;
      let lineVal = 99;
      let jumped = false;

      function render1() {
        const total = bundled ? 100 : tens * 10;
        let bodyHTML = '';
        if (mode === 'bundle') {
          bodyHTML =
            '<div class="lab-readout">' +
              '<span class="lab-num ' + (bundled ? 'pop-gold' : '') + '">' + total + '</span>' +
              '<span class="lab-ko">' + MathApp.ko.readNumber(total) + '</span>' +
              '<button class="mini-speak-btn" id="l1-speak">🔊 읽어주기</button>' +
            '</div>' +
            '<div class="lab-canvas">' +
              (bundled
                ? '<div class="bundle-celebrate">' +
                    renderHundredBlock(false) +
                    '<div class="celebrate-msg">🎉 십 모형 10개가 모여 <b>백 모형 1개 (100)</b>가 되었어요!</div>' +
                  '</div>'
                : '<div class="bt-grid-t big">' +
                    Array(tens).fill(0).map(function () { return renderTenRod(false); }).join('') +
                  '</div>' +
                  '<div class="lab-hint-bar">현재 십 모형 <b>' + tens + '개</b> (10개를 모으면 변신해요!)</div>') +
            '</div>' +
            '<div class="lab-controls">' +
              '<button class="btn btn-soft" id="l1-minus" ' + (tens <= 1 || bundled ? 'disabled' : '') + '>− 십 모형 빼기</button>' +
              '<button class="btn btn-primary" id="l1-plus" ' + (bundled ? 'disabled' : '') + '>+ 십 모형 넣기 (' + tens + '/10)</button>' +
              '<button class="btn btn-outline" id="l1-reset">↺ 다시 하기</button>' +
            '</div>';
        } else {
          const pts = lineVal === 90 || (jumped && lineVal === 100 && jumped === 'from90')
            ? [60, 70, 80, 90, 100]
            : [95, 96, 97, 98, 99, 100];
          bodyHTML =
            '<div class="lab-readout">' +
              '<span class="lab-num ' + (lineVal === 100 ? 'pop-gold' : '') + '">' + lineVal + '</span>' +
              '<span class="lab-ko">' + MathApp.ko.readNumber(lineVal) + '</span>' +
            '</div>' +
            '<div class="lab-canvas">' +
              renderVisual({ type: 'number-line', nums: pts, highlight: lineVal }) +
              '<div class="lab-hint-bar">' +
                (lineVal === 100
                  ? '🎉 100(백)에 도착했어요!'
                  : lineVal === 99
                  ? '99에서 +1만큼 점프하면 얼마가 될까요?'
                  : '90에서 +10만큼 점프하면 얼마가 될까요?') +
              '</div>' +
            '</div>' +
            '<div class="lab-controls">' +
              '<button class="btn btn-soft" id="l1-set90">90부터 시작</button>' +
              '<button class="btn btn-soft" id="l1-set99">99부터 시작</button>' +
              (lineVal === 90
                ? '<button class="btn btn-success" id="l1-j10">🐸 +10 점프!</button>'
                : lineVal === 99
                ? '<button class="btn btn-success" id="l1-j1">🐸 +1 점프!</button>'
                : '<button class="btn btn-outline" id="l1-set99b">↺ 99로 돌아가기</button>') +
            '</div>';
        }

        container.innerHTML =
          '<div class="lab-tabs">' +
            '<button class="lab-tab ' + (mode === 'bundle' ? 'active' : '') + '" data-m="bundle">🧱 십 모형 10개 모으기</button>' +
            '<button class="lab-tab ' + (mode === 'line' ? 'active' : '') + '" data-m="line">🐸 90·99 수직선 점프</button>' +
          '</div>' + bodyHTML;

        container.querySelectorAll('.lab-tab').forEach(function (b) {
          b.addEventListener('click', function () {
            MathApp.sound.playTap();
            mode = b.getAttribute('data-m');
            render1();
          });
        });
        const sp = container.querySelector('#l1-speak');
        if (sp) sp.addEventListener('click', function () { MathApp.speech.speak(total + ', ' + MathApp.ko.readNumber(total), true); });
        const plus = container.querySelector('#l1-plus');
        if (plus) plus.addEventListener('click', function () {
          tens = Math.min(10, tens + 1);
          if (tens === 10) {
            bundled = true;
            MathApp.sound.playBundle();
            MathApp.sound.burstConfetti(22);
            MathApp.speech.speak('십 모형 열 개가 모여 백 모형 한 개, 100이 되었어요!');
            hit('m1');
          } else {
            MathApp.sound.playDigitPop(tens);
          }
          render1();
        });
        const minus = container.querySelector('#l1-minus');
        if (minus) minus.addEventListener('click', function () {
          MathApp.sound.playTap();
          tens = Math.max(1, tens - 1);
          render1();
        });
        const rst = container.querySelector('#l1-reset');
        if (rst) rst.addEventListener('click', function () {
          MathApp.sound.playTap();
          tens = 7; bundled = false; render1();
        });
        const s90 = container.querySelector('#l1-set90');
        if (s90) s90.addEventListener('click', function () { MathApp.sound.playTap(); lineVal = 90; jumped = false; render1(); });
        const s99 = container.querySelector('#l1-set99');
        if (s99) s99.addEventListener('click', function () { MathApp.sound.playTap(); lineVal = 99; jumped = false; render1(); });
        const s99b = container.querySelector('#l1-set99b');
        if (s99b) s99b.addEventListener('click', function () { MathApp.sound.playTap(); lineVal = 99; jumped = false; render1(); });
        const j10 = container.querySelector('#l1-j10');
        if (j10) j10.addEventListener('click', function () {
          lineVal = 100; jumped = 'from90';
          MathApp.sound.playCorrect();
          MathApp.speech.speak('90보다 10만큼 더 큰 수는 100이에요!');
          render1();
        });
        const j1 = container.querySelector('#l1-j1');
        if (j1) j1.addEventListener('click', function () {
          lineVal = 100; jumped = 'from99';
          MathApp.sound.playCorrect();
          MathApp.sound.burstConfetti(18);
          MathApp.speech.speak('99보다 1만큼 더 큰 수는 100이에요!');
          hit('m2');
          render1();
        });
      }
      render1();
      return;
    }

    /* -------------------------------------------------------
       LAB 2: 책 상자 묶기 & 몇백 만들기 (2차시)
       ------------------------------------------------------- */
    if (labType === 'hundreds-builder') {
      let h = 3;
      let extraTens = 10; // 교과서 18쪽: 100권 상자 3개 + 10권 상자 10개

      function render2() {
        const total = h * 100 + extraTens * 10;
        container.innerHTML =
          '<div class="lab-readout">' +
            '<span class="lab-num">' + total + '</span>' +
            '<span class="lab-ko">' + MathApp.ko.readNumber(total) + '</span>' +
            '<button class="mini-speak-btn" id="l2-speak">🔊 읽기</button>' +
          '</div>' +
          '<div class="lab-canvas">' +
            '<div class="bt-stage">' +
              '<div class="bt-col bt-col-h">' +
                '<div class="bt-col-label h">100권 상자 (백 모형) ' + h + '개</div>' +
                '<div class="bt-grid-h">' + Array(h).fill(0).map(function () { return renderHundredBlock(false); }).join('') + '</div>' +
              '</div>' +
              (extraTens > 0
                ? '<div class="bt-col bt-col-t">' +
                    '<div class="bt-col-label t">10권 상자 ' + extraTens + '개</div>' +
                    '<div class="bt-grid-t">' + Array(extraTens).fill(0).map(function () { return renderTenRod(true); }).join('') + '</div>' +
                  '</div>'
                : '') +
            '</div>' +
            (extraTens === 10
              ? '<div class="lab-hint-bar">10권 상자 10개를 하나로 합치면 100권 상자 1개가 돼요!</div>'
              : '<div class="lab-hint-bar">100이 <b>' + h + '개</b>이면 <b>' + (h * 100) + '</b>, <b>' + MathApp.ko.readNumber(h * 100) + '</b>이라고 읽어요!</div>') +
          '</div>' +
          '<div class="lab-controls">' +
            (extraTens === 10
              ? '<button class="btn btn-gold" id="l2-merge">📦 10권 상자 10개 합체하기!</button>'
              : '<button class="btn btn-soft" id="l2-minus" ' + (h <= 1 ? 'disabled' : '') + '>− 100 빼기</button>' +
                '<button class="btn btn-primary" id="l2-plus" ' + (h >= 9 ? 'disabled' : '') + '>+ 100 추가</button>' +
                '<button class="btn btn-outline" id="l2-reset">↺ 책 상자 다시</button>') +
          '</div>';

        container.querySelector('#l2-speak').addEventListener('click', function () {
          MathApp.speech.speak(total + ', ' + MathApp.ko.readNumber(total), true);
        });
        const merge = container.querySelector('#l2-merge');
        if (merge) merge.addEventListener('click', function () {
          extraTens = 0; h = 4;
          MathApp.sound.playBundle();
          MathApp.sound.burstConfetti(22);
          MathApp.speech.speak('100이 네 개가 되어 400, 사백이 되었어요!');
          hit('m1');
          render2();
        });
        const plus = container.querySelector('#l2-plus');
        if (plus) plus.addEventListener('click', function () {
          h = Math.min(9, h + 1);
          MathApp.sound.playDigitPop(h);
          if (h === 7) { hit('m2'); MathApp.sound.playCorrect(); MathApp.speech.speak('칠백 완성! 잘했어요!'); }
          render2();
        });
        const minus = container.querySelector('#l2-minus');
        if (minus) minus.addEventListener('click', function () {
          h = Math.max(1, h - 1);
          MathApp.sound.playTap();
          if (h === 7) { hit('m2'); MathApp.sound.playCorrect(); }
          render2();
        });
        const rst = container.querySelector('#l2-reset');
        if (rst) rst.addEventListener('click', function () {
          MathApp.sound.playTap(); h = 3; extraTens = 10; render2();
        });
      }
      render2();
      return;
    }

    /* -------------------------------------------------------
       LAB 3: 백·십·일 모형 자유 조립기 (3차시)
       ------------------------------------------------------- */
    if (labType === 'baseten-3digit') {
      let h = 2, t = 3, o = 1;

      function checkM3() {
        const val = h * 100 + t * 10 + o;
        if (val === 254) { hit('m1'); MathApp.sound.playCorrect(); MathApp.speech.speak('도서 대출증 254 완성! 이백오십사!'); }
        if (val === 407) { hit('m2'); MathApp.sound.playCorrect(); MathApp.speech.speak('407, 사백칠 완성! 십의 자리 0을 잘 기억했어요!'); }
      }

      function render3() {
        const val = h * 100 + t * 10 + o;
        container.innerHTML =
          '<div class="lab-readout color-digits">' +
            '<span class="d-h">' + h + '</span><span class="d-t">' + t + '</span><span class="d-o">' + o + '</span>' +
            '<span class="lab-ko">' + MathApp.ko.readNumber(val) + '</span>' +
            '<button class="mini-speak-btn" id="l3-speak">🔊 읽기</button>' +
          '</div>' +
          '<div class="lab-canvas">' +
            renderBaseTenHTML(h, t, o, true) +
            '<div class="lab-hint-bar">100이 <b class="c-h">' + h + '개</b>, 10이 <b class="c-t">' + t + '개</b>, 1이 <b class="c-o">' + o + '개</b> → <b>' + val + '</b> (' + MathApp.ko.readNumber(val) + ')</div>' +
          '</div>' +
          '<div class="stepper-3col">' +
            '<div class="st-box h"><div class="st-lbl">백 모형 (100)</div><div class="st-btns"><button id="h-m">−</button><b>' + h + '</b><button id="h-p">+</button></div></div>' +
            '<div class="st-box t"><div class="st-lbl">십 모형 (10)</div><div class="st-btns"><button id="t-m">−</button><b>' + t + '</b><button id="t-p">+</button></div></div>' +
            '<div class="st-box o"><div class="st-lbl">일 모형 (1)</div><div class="st-btns"><button id="o-m">−</button><b>' + o + '</b><button id="o-p">+</button></div></div>' +
          '</div>';

        container.querySelector('#l3-speak').addEventListener('click', function () {
          MathApp.speech.speak(val + ', ' + MathApp.ko.readNumber(val), true);
        });
        container.querySelector('#h-m').addEventListener('click', function () { if (h > 1) { h--; MathApp.sound.playTap(); checkM3(); render3(); } });
        container.querySelector('#h-p').addEventListener('click', function () { if (h < 9) { h++; MathApp.sound.playDigitPop(h); checkM3(); render3(); } });
        container.querySelector('#t-m').addEventListener('click', function () { if (t > 0) { t--; MathApp.sound.playTap(); checkM3(); render3(); } });
        container.querySelector('#t-p').addEventListener('click', function () { if (t < 9) { t++; MathApp.sound.playDigitPop(t); checkM3(); render3(); } });
        container.querySelector('#o-m').addEventListener('click', function () { if (o > 0) { o--; MathApp.sound.playTap(); checkM3(); render3(); } });
        container.querySelector('#o-p').addEventListener('click', function () { if (o < 9) { o++; MathApp.sound.playDigitPop(o); checkM3(); render3(); } });
      }
      render3();
      return;
    }

    /* -------------------------------------------------------
       LAB 4: 겹치고 펼치는 자릿값 카드 (4차시 · 교과서 꾸러미6)
       ------------------------------------------------------- */
    if (labType === 'place-value-cards') {
      let h = 3, t = 2, o = 3;
      let expanded = false;

      function checkM4() {
        const val = h * 100 + t * 10 + o;
        if (val === 323 && expanded) {
          hit('m1');
          MathApp.speech.speak('323을 펼치면 300 더하기 20 더하기 3! 앞의 3은 300, 뒤의 3은 3을 나타내요.');
        }
        if (val === 508) {
          hit('m2');
          MathApp.sound.playCorrect();
          MathApp.speech.speak('508 완성! 십의 자리 숫자가 0이에요.');
        }
      }

      function render4() {
        const val = h * 100 + t * 10 + o;
        const sameHO = h === o;
        container.innerHTML =
          '<div class="lab-canvas pv-arena">' +
            '<div class="pv-deck ' + (expanded ? 'expanded' : 'stacked') + '">' +
              '<div class="pv-card h">' +
                '<span class="pv-tag">백의 자리</span>' +
                '<div class="pv-digits"><span>' + h + '</span><span class="zero">0</span><span class="zero">0</span></div>' +
              '</div>' +
              '<div class="pv-card t">' +
                '<span class="pv-tag">십의 자리</span>' +
                '<div class="pv-digits"><span>' + t + '</span><span class="zero">0</span></div>' +
              '</div>' +
              '<div class="pv-card o">' +
                '<span class="pv-tag">일의 자리</span>' +
                '<div class="pv-digits"><span>' + o + '</span></div>' +
              '</div>' +
            '</div>' +
            '<div class="pv-eq-banner">' +
              '<b>' + val + '</b> = <span class="c-h">' + (h * 100) + '</span> + <span class="c-t">' + (t * 10) + '</span> + <span class="c-o">' + o + '</span>' +
            '</div>' +
            (sameHO
              ? '<div class="lab-hint-bar highlight">👀 같은 숫자 <b>' + h + '</b>가 두 개! 앞은 <b>' + (h * 100) + '</b>, 뒤는 <b>' + o + '</b>를 나타내요!</div>'
              : '<div class="lab-hint-bar">백의 자리 <b>' + h + '</b>(' + (h * 100) + '), 십의 자리 <b>' + t + '</b>(' + (t * 10) + '), 일의 자리 <b>' + o + '</b>(' + o + ')</div>') +
          '</div>' +
          '<div class="lab-controls">' +
            '<button class="btn ' + (expanded ? 'btn-primary' : 'btn-gold') + '" id="l4-toggle">' + (expanded ? '🎴 카드 겹치기 (합체)' : '👐 카드 펼치기 (분해)') + '</button>' +
            '<button class="btn btn-soft" id="l4-323">323 보기</button>' +
            '<button class="btn btn-soft" id="l4-508">508 만들기</button>' +
          '</div>' +
          '<div class="stepper-3col">' +
            '<div class="st-box h"><div class="st-lbl">백 카드</div><div class="st-btns"><button id="c4-hm">−</button><b>' + (h * 100) + '</b><button id="c4-hp">+</button></div></div>' +
            '<div class="st-box t"><div class="st-lbl">십 카드</div><div class="st-btns"><button id="c4-tm">−</button><b>' + (t * 10) + '</b><button id="c4-tp">+</button></div></div>' +
            '<div class="st-box o"><div class="st-lbl">일 카드</div><div class="st-btns"><button id="c4-om">−</button><b>' + o + '</b><button id="c4-op">+</button></div></div>' +
          '</div>';

        container.querySelector('#l4-toggle').addEventListener('click', function () {
          expanded = !expanded;
          MathApp.sound.playPop();
          checkM4();
          render4();
        });
        container.querySelector('#l4-323').addEventListener('click', function () { h = 3; t = 2; o = 3; expanded = true; MathApp.sound.playPop(); checkM4(); render4(); });
        container.querySelector('#l4-508').addEventListener('click', function () { h = 5; t = 0; o = 8; MathApp.sound.playPop(); checkM4(); render4(); });
        container.querySelector('#c4-hm').addEventListener('click', function () { if (h > 1) { h--; MathApp.sound.playTap(); checkM4(); render4(); } });
        container.querySelector('#c4-hp').addEventListener('click', function () { if (h < 9) { h++; MathApp.sound.playDigitPop(h); checkM4(); render4(); } });
        container.querySelector('#c4-tm').addEventListener('click', function () { if (t > 0) { t--; MathApp.sound.playTap(); checkM4(); render4(); } });
        container.querySelector('#c4-tp').addEventListener('click', function () { if (t < 9) { t++; MathApp.sound.playDigitPop(t); checkM4(); render4(); } });
        container.querySelector('#c4-om').addEventListener('click', function () { if (o > 0) { o--; MathApp.sound.playTap(); checkM4(); render4(); } });
        container.querySelector('#c4-op').addEventListener('click', function () { if (o < 9) { o++; MathApp.sound.playDigitPop(o); checkM4(); render4(); } });
      }
      render4();
      return;
    }

    /* -------------------------------------------------------
       LAB 5: 뛰어 세기 몬스터 기차 수직선 (5차시)
       ------------------------------------------------------- */
    if (labType === 'skip-count-line') {
      let trail = [380];
      let lastStep = 0;

      function render5() {
        const cur = trail[trail.length - 1];
        const prev = trail.length > 1 ? trail[trail.length - 2] : cur;
        const curStr = String(cur);
        const prevStr = String(prev);
        const digitsHTML = curStr.split('').map(function (ch, idx) {
          const changed = curStr.length !== prevStr.length || ch !== prevStr[idx];
          return '<span class="sk-digit' + (changed && trail.length > 1 ? ' changed' : '') + '">' + ch + '</span>';
        }).join('');

        const shown = trail.slice(-5);
        container.innerHTML =
          '<div class="lab-presets">' +
            '<span class="preset-lbl">출발 수:</span>' +
            '<button class="chip-btn ' + (trail[0] === 380 ? 'active' : '') + '" data-st="380">380</button>' +
            '<button class="chip-btn ' + (trail[0] === 215 ? 'active' : '') + '" data-st="215">215</button>' +
            '<button class="chip-btn ' + (trail[0] === 800 ? 'active' : '') + '" data-st="800">800</button>' +
            '<button class="chip-btn ' + (trail[0] === 997 ? 'active' : '') + '" data-st="997">997</button>' +
          '</div>' +
          '<div class="lab-readout">' +
            '<span class="lab-num">' + digitsHTML + '</span>' +
            '<span class="lab-ko">' + MathApp.ko.readNumber(cur) + '</span>' +
            (lastStep ? '<span class="step-tag">' + (lastStep > 0 ? '+' + lastStep : lastStep) + '</span>' : '') +
          '</div>' +
          '<div class="lab-canvas">' +
            '<div class="train-track">' +
              shown.map(function (n, idx) {
                const isLast = idx === shown.length - 1;
                return '<div class="train-car' + (isLast ? ' active' : '') + '">' + (isLast ? '🚂 ' : '') + n + '</div>' +
                  (idx < shown.length - 1 ? '<span class="train-link">→</span>' : '');
              }).join('') +
            '</div>' +
            '<div class="lab-hint-bar">' +
              (cur === 1000
                ? '🎉 999보다 1만큼 더 큰 수, <b>1000(천)</b>에 도착했어요!'
                : '점프 버튼을 누를 때마다 어느 자리 숫자가 반짝 바뀌는지 관찰해 봐요!') +
            '</div>' +
          '</div>' +
          '<div class="lab-controls wrap">' +
            '<button class="btn btn-soft" data-jmp="-100">−100</button>' +
            '<button class="btn btn-soft" data-jmp="-10">−10</button>' +
            '<button class="btn btn-primary" data-jmp="1">+1</button>' +
            '<button class="btn btn-primary" data-jmp="10">+10</button>' +
            '<button class="btn btn-success" data-jmp="100">+100</button>' +
          '</div>';

        container.querySelectorAll('[data-st]').forEach(function (b) {
          b.addEventListener('click', function () {
            MathApp.sound.playTap();
            trail = [Number(b.getAttribute('data-st'))];
            lastStep = 0;
            render5();
          });
        });
        container.querySelectorAll('[data-jmp]').forEach(function (b) {
          b.addEventListener('click', function () {
            const delta = Number(b.getAttribute('data-jmp'));
            const next = cur + delta;
            if (next < 0 || next > 1000) { MathApp.sound.playWrong(); return; }
            trail.push(next);
            lastStep = delta;
            if (next === 1000) {
              MathApp.sound.playBundle();
              MathApp.sound.burstConfetti(28);
              MathApp.speech.speak('와! 1000, 천에 도착했어요!');
              hit('m2');
            } else {
              MathApp.sound.playPop();
            }
            if (trail[0] === 380 && next === 410) {
              hit('m1');
              MathApp.sound.playCorrect();
              MathApp.speech.speak('380에서 10씩 세 번 뛰어 410에 도착했어요!');
            }
            render5();
          });
        });
      }
      render5();
      return;
    }

    /* -------------------------------------------------------
       LAB 6: 백→십→일 자릿값 비교 저울 (6차시)
       ------------------------------------------------------- */
    if (labType === 'compare-tower') {
      let a = 718, b = 712;
      let revealStep = 0; // 0: none, 1: hundreds, 2: tens, 3: ones

      function render6() {
        const aD = [Math.floor(a / 100), Math.floor((a % 100) / 10), a % 10];
        const bD = [Math.floor(b / 100), Math.floor((b % 100) / 10), b % 10];

        let decidedAt = -1;
        if (aD[0] !== bD[0]) decidedAt = 1;
        else if (aD[1] !== bD[1]) decidedAt = 2;
        else if (aD[2] !== bD[2]) decidedAt = 3;
        else decidedAt = 3;

        const isDecided = revealStep >= decidedAt;
        const sign = !isDecided ? '?' : (a > b ? '>' : a < b ? '<' : '=');

        function rowHTML(idx, label, cls) {
          const open = revealStep >= idx + 1;
          const eq = aD[idx] === bD[idx];
          const winA = aD[idx] > bD[idx];
          const winB = bD[idx] > aD[idx];
          const status = !open ? '잠김 🔒' : (eq ? '같아요! 다음 자리로' : (winA ? a + ' 쪽이 커요!' : b + ' 쪽이 커요!'));
          return (
            '<div class="ct-row ' + (open ? 'open ' + cls : 'locked') + '">' +
              '<div class="ct-val ' + (open && winA ? 'win' : '') + '">' + (open ? aD[idx] : '?') + '</div>' +
              '<div class="ct-mid"><div class="ct-lbl">' + label + '</div><div class="ct-st">' + status + '</div></div>' +
              '<div class="ct-val ' + (open && winB ? 'win' : '') + '">' + (open ? bD[idx] : '?') + '</div>' +
            '</div>'
          );
        }

        container.innerHTML =
          '<div class="lab-presets">' +
            '<span class="preset-lbl">비교 문제:</span>' +
            '<button class="chip-btn ' + (a === 718 && b === 712 ? 'active' : '') + '" data-pair="718,712">718 vs 712</button>' +
            '<button class="chip-btn ' + (a === 697 && b === 718 ? 'active' : '') + '" data-pair="697,718">697 vs 718</button>' +
            '<button class="chip-btn ' + (a === 257 && b === 274 ? 'active' : '') + '" data-pair="257,274">257 vs 274</button>' +
            '<button class="chip-btn" id="l6-rand">🎲 랜덤 두 수</button>' +
          '</div>' +
          '<div class="ct-header-nums">' +
            '<span class="ct-big ' + (isDecided && a > b ? 'win' : '') + '">' + a + '</span>' +
            '<span class="ct-sign ' + (isDecided ? 'decided' : '') + '">' + sign + '</span>' +
            '<span class="ct-big ' + (isDecided && b > a ? 'win' : '') + '">' + b + '</span>' +
          '</div>' +
          '<div class="ct-board">' +
            rowHTML(0, '① 백의 자리', 'h') +
            rowHTML(1, '② 십의 자리', 't') +
            rowHTML(2, '③ 일의 자리', 'o') +
          '</div>' +
          '<div class="lab-controls">' +
            (!isDecided
              ? '<button class="btn btn-primary" id="l6-next">🔍 ' + (revealStep === 0 ? '① 백의 자리 열기' : revealStep === 1 ? '② 십의 자리 열기' : '③ 일의 자리 열기') + '</button>'
              : '<button class="btn btn-success" id="l6-reset">✨ 비교 완료! 다시 해 보기</button>') +
          '</div>';

        container.querySelectorAll('[data-pair]').forEach(function (btn) {
          btn.addEventListener('click', function () {
            const parts = btn.getAttribute('data-pair').split(',');
            a = Number(parts[0]); b = Number(parts[1]); revealStep = 0;
            MathApp.sound.playTap();
            render6();
          });
        });
        container.querySelector('#l6-rand').addEventListener('click', function () {
          a = 100 + Math.floor(Math.random() * 899);
          b = 100 + Math.floor(Math.random() * 899);
          revealStep = 0;
          MathApp.sound.playTap();
          render6();
        });
        const nextBtn = container.querySelector('#l6-next');
        if (nextBtn) nextBtn.addEventListener('click', function () {
          revealStep++;
          MathApp.sound.playPop();
          if (revealStep >= decidedAt) {
            MathApp.sound.playCorrect();
            if (a === 718 && b === 712) hit('m1');
            else hit('m2');
            const big = a > b ? a : b;
            MathApp.speech.speak(a === b ? '두 수가 같아요!' : big + '쪽이 더 커요!');
          }
          render6();
        });
        const rst = container.querySelector('#l6-reset');
        if (rst) rst.addEventListener('click', function () { revealStep = 0; MathApp.sound.playTap(); render6(); });
      }
      render6();
      return;
    }
  }

  MathApp.labs = {
    renderVisual: renderVisual,
    mountLab: mountLab
  };
})(window);
