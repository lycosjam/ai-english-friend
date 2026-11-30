/* =========================================================
   js/labs.js · 교과서 2-1 인터랙티브 원리 교구 7종
   단독 원리 탐험 & 문제 풀이 중 [원리 교구로 보기] 팝업 공용 지원
   ========================================================= */
(function (global) {
  'use strict';
  const SemApp = (global.SemApp = global.SemApp || {});

  function renderBlocksHTML(h, t, o, opts) {
    opts = opts || {};
    const t2 = opts.t2 || 0;
    const o2 = opts.o2 || 0;
    const borrowedOnes = opts.borrowedOnes || 0;
    const crossedT = opts.crossedT || 0;
    const crossedO = opts.crossedO || 0;

    let hHtml = '';
    for (let i = 0; i < h; i++) hHtml += '<div class="block-100" title="백 모형 100"></div>';

    let tHtml = '';
    for (let i = 0; i < t; i++) {
      const cls = i >= t - crossedT ? 'block-10 crossed' : 'block-10';
      tHtml += '<div class="' + cls + '" title="십 모형 10"></div>';
    }
    for (let i = 0; i < t2; i++) {
      tHtml += '<div class="block-10 second" title="더하는 십 모형 10"></div>';
    }

    let oHtml = '';
    const totalNormalO = o + borrowedOnes;
    for (let i = 0; i < totalNormalO; i++) {
      const isBorrowed = i >= o;
      const isCrossed = i >= totalNormalO - crossedO;
      const cls = 'block-1' + (isBorrowed ? ' borrowed-one' : '') + (isCrossed ? ' crossed' : '');
      oHtml += '<div class="' + cls + '" title="일 모형 1"></div>';
    }
    for (let i = 0; i < o2; i++) {
      oHtml += '<div class="block-1 second" title="더하는 일 모형 1"></div>';
    }

    return (
      '<div class="baseten-cols">' +
        '<div class="baseten-col"><div class="baseten-col-head h">백 모형 (' + h + ')</div><div class="baseten-items">' + (hHtml || '<span style="color:#CBD5E1;font-size:12px;">없음</span>') + '</div></div>' +
        '<div class="baseten-col"><div class="baseten-col-head t">십 모형 (' + (t + t2 - crossedT) + ')</div><div class="baseten-items">' + (tHtml || '<span style="color:#CBD5E1;font-size:12px;">없음</span>') + '</div></div>' +
        '<div class="baseten-col"><div class="baseten-col-head o">일 모형 (' + (o + o2 + borrowedOnes - crossedO) + ')</div><div class="baseten-items">' + (oHtml || '<span style="color:#CBD5E1;font-size:12px;">없음</span>') + '</div></div>' +
      '</div>'
    );
  }

  /* ---------------------------------------------------------
     1. 백·십·일 모형 자릿값 교구 (1단원 u1-1)
     --------------------------------------------------------- */
  function mountBaseTenPlace(container, initial) {
    const st = {
      h: (initial && initial.h != null) ? initial.h : 2,
      t: (initial && initial.t != null) ? initial.t : 8,
      o: (initial && initial.o != null) ? initial.o : 9
    };

    function draw() {
      const val = st.h * 100 + st.t * 10 + st.o;
      const kor = SemApp.generator.numberToKorean(val);
      const canBundleO = st.o >= 10;
      const canBundleT = st.t >= 10;

      container.innerHTML =
        '<div class="lab-board">' +
          '<div class="lab-guide">🧱 모형을 직접 추가해 보세요! 일 모형이 10개 모이면 십 모형 1개로, 십 모형이 10개 모이면 백 모형 1개로 변신해요.</div>' +
          '<div style="text-align:center;background:#fff;border-radius:14px;padding:10px;border:1.5px solid #E2E8F0;">' +
            '<div style="font-size:32px;font-weight:900;color:#1E293B;">' + val + ' <span style="font-size:16px;color:#2563EB;">(' + kor + ')</span></div>' +
            '<div style="font-size:13px;font-weight:800;color:#64748B;">' +
              '<span style="color:#10B981;">' + (st.h * 100) + '</span> + ' +
              '<span style="color:#3B82F6;">' + (st.t * 10) + '</span> + ' +
              '<span style="color:#EC4899;">' + st.o + '</span>' +
            '</div>' +
          '</div>' +
          renderBlocksHTML(st.h, st.t, st.o) +
          (canBundleO ? '<button class="btn btn-pink btn-block" data-act="bundle-o">✨ 일 모형 10개 묶어서 → 십 모형 1개 만들기!</button>' : '') +
          (canBundleT ? '<button class="btn btn-success btn-block" data-act="bundle-t">✨ 십 모형 10개 묶어서 → 백 모형 1개 만들기!</button>' : '') +
          '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;">' +
            '<button class="btn btn-soft btn-sm" data-act="add-h">+ 백 모형</button>' +
            '<button class="btn btn-soft btn-sm" data-act="add-t">+ 십 모형</button>' +
            '<button class="btn btn-soft btn-sm" data-act="add-o">+ 일 모형</button>' +
          '</div>' +
          '<div style="display:flex;gap:6px;justify-content:center;">' +
            '<button class="btn btn-outline btn-sm" data-act="preset-99">99에서 +1 해보기</button>' +
            '<button class="btn btn-soft btn-sm" data-act="reset">초기화</button>' +
          '</div>' +
        '</div>';

      container.querySelectorAll('[data-act]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          SemApp.sound.playTap();
          const a = btn.getAttribute('data-act');
          if (a === 'add-h' && st.h < 9) st.h++;
          else if (a === 'add-t' && st.t < 12) st.t++;
          else if (a === 'add-o' && st.o < 14) st.o++;
          else if (a === 'bundle-o' && st.o >= 10) { st.o -= 10; st.t += 1; SemApp.sound.playCorrect(); }
          else if (a === 'bundle-t' && st.t >= 10) { st.t -= 10; st.h += 1; SemApp.sound.playCorrect(); }
          else if (a === 'preset-99') { st.h = 0; st.t = 9; st.o = 9; }
          else if (a === 'reset') { st.h = 1; st.t = 2; st.o = 5; }
          draw();
        });
      });
    }
    draw();
  }

  /* ---------------------------------------------------------
     2. 100·10·1 뛰어 세기 수직선 (1단원 u1-2 · 교과서 p.25)
     --------------------------------------------------------- */
  function mountSkipCount(container, initial) {
    const st = {
      step: (initial && initial.step) || 10,
      start: (initial && initial.start) || 380,
      jumps: 1
    };

    function draw() {
      const nums = [];
      for (let i = 0; i < 6; i++) nums.push(st.start + st.step * i);
      const cells = nums.map(function (n, idx) {
        const revealed = idx <= st.jumps;
        return '<div class="pyramid-node" style="min-width:52px;height:40px;font-size:15px;' +
          (revealed ? 'background:#ECFDF5;border-color:#10B981;color:#047857;' : 'background:#F8FAFC;color:#94A3B8;') + '">' +
          (revealed ? n : '?') + '</div>';
      }).join('<span style="font-weight:900;color:#3B82F6;">→</span>');

      container.innerHTML =
        '<div class="lab-board">' +
          '<div class="lab-guide">🚂 뛰어 세기 단위를 고르고 [점프!]를 눌러 어떤 자리 숫자가 변하는지 관찰해 보세요.</div>' +
          '<div class="strategy-tabs" style="justify-content:center;">' +
            '<button class="strategy-tab ' + (st.step === 100 ? 'active' : '') + '" data-step="100">100씩 (400부터)</button>' +
            '<button class="strategy-tab ' + (st.step === 10 ? 'active' : '') + '" data-step="10">10씩 (380부터)</button>' +
            '<button class="strategy-tab ' + (st.step === 1 ? 'active' : '') + '" data-step="1">1씩 (995→1000)</button>' +
          '</div>' +
          '<div style="display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:5px;padding:8px 0;">' + cells + '</div>' +
          '<div style="text-align:center;font-size:13px;font-weight:800;color:#475569;">현재 수: <span style="color:#2563EB;font-size:18px;">' + nums[st.jumps] + '</span> (' + SemApp.generator.numberToKorean(nums[st.jumps]) + ')</div>' +
          '<div style="display:flex;gap:8px;justify-content:center;">' +
            '<button class="btn btn-primary btn-sm" data-act="jump" ' + (st.jumps >= 5 ? 'disabled' : '') + '>🦘 +' + st.step + ' 점프!</button>' +
            '<button class="btn btn-soft btn-sm" data-act="reset">처음으로</button>' +
          '</div>' +
        '</div>';

      container.querySelectorAll('[data-step]').forEach(function (b) {
        b.addEventListener('click', function () {
          SemApp.sound.playTap();
          const s = Number(b.getAttribute('data-step'));
          st.step = s;
          st.start = s === 100 ? 400 : (s === 10 ? 380 : 995);
          st.jumps = 0;
          draw();
        });
      });
      const jBtn = container.querySelector('[data-act="jump"]');
      if (jBtn) jBtn.addEventListener('click', function () {
        SemApp.sound.playCorrect();
        st.jumps = Math.min(5, st.jumps + 1);
        draw();
      });
      container.querySelector('[data-act="reset"]').addEventListener('click', function () {
        SemApp.sound.playTap();
        st.jumps = 0;
        draw();
      });
    }
    draw();
  }

  /* ---------------------------------------------------------
     3. 10프레임 가르기 받아올림 교구 (3단원 u3-1 · 교과서 p.65)
     --------------------------------------------------------- */
  function mountTenFrameAdd(container, initial) {
    const a = (initial && initial.a) || 17;
    const b = (initial && initial.b) || 6;
    const need = (10 - (a % 10)) % 10 || 0;
    const st = { moved: 0 };

    function renderFrame(filledA, filledB) {
      let html = '<div class="ten-frame">';
      for (let i = 0; i < 10; i++) {
        if (i < filledA) html += '<div class="tf-cell tf-dot-a">●</div>';
        else if (i < filledA + filledB) html += '<div class="tf-cell tf-dot-b">▲</div>';
        else html += '<div class="tf-cell"></div>';
      }
      html += '</div>';
      return html;
    }

    function draw() {
      const tensA = Math.floor(a / 10);
      const onesA = a % 10;
      const movedB = st.moved;
      const remainB = b - movedB;
      const nextTen = a + need;

      let framesHtml = '';
      if (tensA >= 1) framesHtml += renderFrame(10, 0);
      if (tensA >= 2) framesHtml += '<div style="display:flex;align-items:center;font-weight:900;color:#EC4899;">×' + tensA + '</div>';
      framesHtml += renderFrame(onesA, movedB);
      framesHtml += renderFrame(0, remainB);

      const done = movedB === need;
      container.innerHTML =
        '<div class="lab-board">' +
          '<div class="lab-guide">🔵 <b>' + a + ' + ' + b + '</b>: 초록 세모(▲)를 옮겨 10프레임을 꽉 채우면 몇십이 만들어져요!</div>' +
          '<div class="tenframes-row">' + framesHtml + '</div>' +
          '<div style="text-align:center;background:#fff;padding:10px;border-radius:12px;border:1.5px solid #E2E8F0;font-weight:900;font-size:15px;">' +
            (done
              ? '<span style="color:#16A34A;">완성!</span> ' + SemApp.ko.w(b, '을/를') + ' <b>' + need + '</b>' + SemApp.ko.j(need, '과/와') + ' <b>' + remainB + '</b>' + SemApp.ko.j(remainB, '으로/로') + ' 갈라서 → ' + a + ' + ' + need + ' = <b>' + nextTen + '</b>,  ' + nextTen + ' + ' + remainB + ' = <span style="color:#2563EB;font-size:20px;">' + (a + b) + '</span>'
              : '빈칸이 <b>' + (need - movedB) + '칸</b> 남았어요! 아래 버튼을 눌러 옮겨 보세요.') +
          '</div>' +
          '<div style="display:flex;gap:8px;justify-content:center;">' +
            '<button class="btn btn-success btn-sm" data-act="move" ' + (done ? 'disabled' : '') + '>➡️ ▲ 옮겨서 10 채우기 (' + movedB + '/' + need + ')</button>' +
            '<button class="btn btn-soft btn-sm" data-act="reset">다시 하기</button>' +
          '</div>' +
        '</div>';

      const mBtn = container.querySelector('[data-act="move"]');
      if (mBtn) mBtn.addEventListener('click', function () {
        if (st.moved < need) {
          st.moved++;
          if (st.moved === need) SemApp.sound.playCorrect(); else SemApp.sound.playTap();
          draw();
        }
      });
      container.querySelector('[data-act="reset"]').addEventListener('click', function () {
        SemApp.sound.playTap();
        st.moved = 0;
        draw();
      });
    }
    draw();
  }

  /* ---------------------------------------------------------
     4. 여러 가지 덧셈 원리 3탭 (3단원 u3-2 · 교과서 p.67~71)
        ① 100 수 배열표 점프 ② 구슬 수판(레켄렉) ③ 백·십·일 모형 합체
     --------------------------------------------------------- */
  function mountAddMulti(container, initial) {
    const a = (initial && initial.a) || 28;
    const b = (initial && initial.b) || 19;
    const aOver = (initial && initial.aOver) || 62;
    const bOver = (initial && initial.bOver) || 53;

    const st = {
      tab: (a + b >= 100) ? 'blocks' : 'chart',
      chartStep: 0,
      beadMoved: false,
      blockStep: 0
    };

    function draw() {
      let body = '';

      if (st.tab === 'chart') {
        const roundB = Math.ceil(b / 10) * 10;
        const over = roundB - b;
        const mid = a + roundB;
        const ans = a + b;
        const startRow = Math.floor((a - 1) / 10) * 10 + 1;
        const endRow = Math.min(100, startRow + 39);
        let grid = '<div class="hundred-grid">';
        for (let n = startRow; n <= endRow; n++) {
          let cls = 'h-cell';
          if (n === a) cls += ' start';
          else if (st.chartStep >= 1 && n === mid) cls += ' mid';
          if (st.chartStep >= 2 && n === ans) cls += ' end';
          grid += '<div class="' + cls + '">' + n + '</div>';
        }
        grid += '</div>';

        body =
          '<div class="lab-guide">🗺️ <b>교과서 67쪽 수 배열표 전략</b>: ' + a + ' + ' + SemApp.ko.w(b, '을/를') + ' 계산할 때 가까운 <b>' + roundB + '</b>' + SemApp.ko.j(roundB, '을/를') + ' 먼저 더한 뒤 <b>' + over + '</b>' + SemApp.ko.j(over, '을/를') + ' 빼요!</div>' +
          grid +
          '<div style="text-align:center;font-weight:900;font-size:15px;">' +
            (st.chartStep === 0 ? '출발: <b>' + a + '</b>' :
             st.chartStep === 1 ? a + ' + ' + roundB + ' = <b style="color:#2563EB;">' + mid + '</b> (아래로 ' + (roundB / 10) + '칸!)' :
             mid + ' - ' + over + ' = <b style="color:#16A34A;font-size:20px;">' + ans + '</b> (왼쪽으로 ' + over + '칸!)') +
          '</div>' +
          '<div style="display:flex;gap:8px;justify-content:center;">' +
            '<button class="btn btn-primary btn-sm" data-act="chart-next" ' + (st.chartStep >= 2 ? 'disabled' : '') + '>' +
              (st.chartStep === 0 ? '⬇️ +' + roundB + ' 먼저 더하기' : '⬅️ -' + over + ' 돌려 빼기') +
            '</button>' +
            '<button class="btn btn-soft btn-sm" data-act="chart-reset">초기화</button>' +
          '</div>';
      } else if (st.tab === 'rekenrek') {
        const need = (10 - (a % 10)) % 10;
        const newA = a + need;
        const newB = b - need;
        function renderRod(count, highlightLast) {
          let left = '';
          let right = '';
          for (let i = 0; i < 10; i++) {
            const color = i < 5 ? 'red' : 'white';
            if (i < count) {
              const mv = (highlightLast && i >= count - highlightLast) ? ' moved' : '';
              left += '<div class="bead ' + color + mv + '"></div>';
            } else {
              right += '<div class="bead ' + color + '" style="opacity:0.35;"></div>';
            }
          }
          return '<div class="rekenrek-rod"><div class="bead-group">' + left + '</div><div class="bead-spacer"></div><div class="bead-group">' + right + '</div></div>';
        }
        const aOnes = a % 10;
        const bOnes = b % 10;
        const topDisp = st.beadMoved ? 10 : aOnes;
        const botDisp = st.beadMoved ? Math.max(0, bOnes - need) : bOnes;

        body =
          '<div class="lab-guide">🔴 <b>교과서 67쪽 구슬 수판 전략</b>: ' + a + '에 <b>' + need + '</b>' + SemApp.ko.j(need, '을/를') + ' 더해 ' + SemApp.ko.w(newA, '을/를') + ' 만들고, ' + b + '에서 ' + SemApp.ko.w(need, '을/를') + ' 빼면 전체 합이 같아요!</div>' +
          '<div class="rekenrek-frame">' +
            '<div style="font-size:12px;font-weight:900;color:#92400E;">윗 수 (' + (st.beadMoved ? newA : a) + ') — 일의 자리 줄</div>' +
            renderRod(topDisp, st.beadMoved ? need : 0) +
            '<div style="font-size:12px;font-weight:900;color:#92400E;margin-top:4px;">아랫 수 (' + (st.beadMoved ? newB : b) + ') — 일의 자리 줄</div>' +
            renderRod(botDisp, 0) +
          '</div>' +
          '<div style="text-align:center;font-weight:900;font-size:16px;">' +
            (st.beadMoved
              ? a + ' + ' + b + '  =  <span style="color:#2563EB;">' + newA + ' + ' + newB + '</span>  =  <span style="color:#16A34A;font-size:20px;">' + (a + b) + '</span>'
              : a + ' + ' + b + ' → 구슬 ' + need + '개를 위로 옮겨 보세요!') +
          '</div>' +
          '<div style="display:flex;gap:8px;justify-content:center;">' +
            '<button class="btn btn-pink btn-sm" data-act="bead-toggle">' + (st.beadMoved ? '↩️ 원래대로' : '⬆️ 구슬 ' + need + '개 옮겨 ' + newA + ' 만들기!') + '</button>' +
          '</div>';
      } else {
        // 백·십·일 모형 합체 (62 + 53 = 115 등 합 100 초과)
        const n1 = (a + b >= 100) ? a : aOver;
        const n2 = (a + b >= 100) ? b : bOver;
        const t1 = Math.floor(n1 / 10), o1 = n1 % 10;
        const t2 = Math.floor(n2 / 10), o2 = n2 % 10;
        let h = 0, t = t1, o = o1, addT = t2, addO = o2;
        if (st.blockStep >= 1) {
          o = o1 + o2; addO = 0;
          if (o >= 10) { o -= 10; t += 1; }
        }
        if (st.blockStep >= 2) {
          t = t + addT; addT = 0;
          if (t >= 10) { t -= 10; h += 1; }
        }

        body =
          '<div class="lab-guide">🧱 <b>교과서 71쪽 합이 100 넘는 덧셈</b>: <b>' + n1 + ' + ' + n2 + '</b>에서 십 모형이 10개 넘으면 <b>백 모형 1개</b>로 합체해요!</div>' +
          renderBlocksHTML(h, t, o, { t2: addT, o2: addO }) +
          '<div style="text-align:center;font-weight:900;font-size:15px;">' +
            (st.blockStep === 0 ? '먼저 일 모형(' + o1 + ' + ' + o2 + ')부터 모아 볼까요?' :
             st.blockStep === 1 ? '이제 십 모형을 합쳐 10개가 넘으면 백 모형으로 바꿔요!' :
             '완성! ' + n1 + ' + ' + n2 + ' = <span style="color:#10B981;font-size:21px;">' + (n1 + n2) + '</span>') +
          '</div>' +
          '<div style="display:flex;gap:8px;justify-content:center;">' +
            '<button class="btn btn-success btn-sm" data-act="blk-next" ' + (st.blockStep >= 2 ? 'disabled' : '') + '>' +
              (st.blockStep === 0 ? '1단계: 일 모형 합치기' : '2단계: 십 모형 → 백 모형 합체!') +
            '</button>' +
            '<button class="btn btn-soft btn-sm" data-act="blk-reset">다시 하기</button>' +
          '</div>';
      }

      container.innerHTML =
        '<div class="lab-board">' +
          '<div class="strategy-tabs" style="justify-content:center;">' +
            '<button class="strategy-tab ' + (st.tab === 'chart' ? 'active' : '') + '" data-tab="chart">① 수 배열표 점프</button>' +
            '<button class="strategy-tab ' + (st.tab === 'rekenrek' ? 'active' : '') + '" data-tab="rekenrek">② 구슬 수판 보수</button>' +
            '<button class="strategy-tab ' + (st.tab === 'blocks' ? 'active' : '') + '" data-tab="blocks">③ 백 모형 합체</button>' +
          '</div>' +
          body +
        '</div>';

      container.querySelectorAll('[data-tab]').forEach(function (b) {
        b.addEventListener('click', function () {
          SemApp.sound.playTap();
          st.tab = b.getAttribute('data-tab');
          draw();
        });
      });
      container.querySelectorAll('[data-act]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          const act = btn.getAttribute('data-act');
          if (act === 'chart-next') { st.chartStep++; if (st.chartStep === 2) SemApp.sound.playCorrect(); else SemApp.sound.playTap(); }
          else if (act === 'chart-reset') { st.chartStep = 0; SemApp.sound.playTap(); }
          else if (act === 'bead-toggle') { st.beadMoved = !st.beadMoved; SemApp.sound.playCorrect(); }
          else if (act === 'blk-next') { st.blockStep++; if (st.blockStep === 2) SemApp.sound.playCorrect(); else SemApp.sound.playTap(); }
          else if (act === 'blk-reset') { st.blockStep = 0; SemApp.sound.playTap(); }
          draw();
        });
      });
    }
    draw();
  }

  /* ---------------------------------------------------------
     5. 펭귄 막대 밀기(눈금 수직선 SVG 완벽 고증) & 십 모형 분해 뺄셈 (u3-3, u3-4 · p.75~79)
     --------------------------------------------------------- */
  function buildPenguinNumberLineSVG(a, b, k, targetShift) {
    const W = 520;
    const H = 205;
    const padL = 36;
    const padR = 24;
    const plotW = W - padL - padR;

    const minTick = Math.max(0, Math.floor((b - 4) / 5) * 5);
    const maxTick = Math.ceil((a + targetShift + 4) / 5) * 5;
    const span = Math.max(10, maxTick - minTick);
    function xOf(val) {
      return padL + ((val - minTick) / span) * plotW;
    }

    const axisY = 104;
    const curB = b + k;
    const curA = a + k;
    const targetTen = b + targetShift;
    const diff = a - b;
    const isTidy = k === targetShift;

    // 1. 눈금 및 5단위 숫자 라벨
    let ticksSvg = '';
    for (let n = minTick; n <= maxTick; n++) {
      const x = xOf(n);
      const isTen = n % 10 === 0;
      const isFive = n % 5 === 0;
      const th = isTen ? 14 : (isFive ? 10 : 5);
      const stroke = n === targetTen ? '#F59E0B' : (isFive ? '#334155' : '#94A3B8');
      const sw = n === targetTen ? 3 : (isFive ? 2 : 1.2);
      ticksSvg += '<line x1="' + x.toFixed(1) + '" y1="' + (axisY - th / 2) + '" x2="' + x.toFixed(1) + '" y2="' + (axisY + th / 2) + '" stroke="' + stroke + '" stroke-width="' + sw + '"/>';
      if (isFive) {
        const lblColor = n === targetTen ? '#D97706' : '#334155';
        const fw = isTen ? '900' : '700';
        const fs = n === targetTen ? '14' : '12';
        ticksSvg += '<text x="' + x.toFixed(1) + '" y="' + (axisY + 23) + '" text-anchor="middle" font-size="' + fs + '" font-weight="' + fw + '" fill="' + lblColor + '">' + n + '</text>';
      }
    }

    // 2. 목표 몇십(예: 20) 황금 점선 세로 가이드
    const xTarget = xOf(targetTen);
    const targetGuide =
      '<line x1="' + xTarget.toFixed(1) + '" y1="22" x2="' + xTarget.toFixed(1) + '" y2="188" stroke="#F59E0B" stroke-width="2" stroke-dasharray="5 4" opacity="0.75"/>' +
      '<rect x="' + (xTarget - 26).toFixed(1) + '" y="4" width="52" height="18" rx="9" fill="#FEF3C7" stroke="#F59E0B" stroke-width="1.5"/>' +
      '<text x="' + xTarget.toFixed(1) + '" y="16" text-anchor="middle" font-size="10" font-weight="900" fill="#B45309">목표 ' + targetTen + '</text>';

    // 3. 위쪽 고정 기준 막대 (원래 식: a - b)
    const xB0 = xOf(b), xA0 = xOf(a);
    const topBarW = Math.max(24, xA0 - xB0);
    const topBar =
      '<line x1="' + xB0.toFixed(1) + '" y1="68" x2="' + xB0.toFixed(1) + '" y2="' + axisY + '" stroke="#EC4899" stroke-width="1.6" stroke-dasharray="3 3"/>' +
      '<line x1="' + xA0.toFixed(1) + '" y1="68" x2="' + xA0.toFixed(1) + '" y2="' + axisY + '" stroke="#3B82F6" stroke-width="1.6" stroke-dasharray="3 3"/>' +
      '<rect x="' + xB0.toFixed(1) + '" y="36" width="' + topBarW.toFixed(1) + '" height="32" rx="10" fill="#DCFCE7" stroke="#22C55E" stroke-width="2.2" opacity="0.88"/>' +
      '<circle cx="' + xB0.toFixed(1) + '" cy="52" r="13" fill="#F97316"/>' +
      '<text x="' + xB0.toFixed(1) + '" y="56" text-anchor="middle" font-size="11" font-weight="900" fill="#FFFFFF">' + b + '</text>' +
      '<circle cx="' + xA0.toFixed(1) + '" cy="52" r="13" fill="#2563EB"/>' +
      '<text x="' + xA0.toFixed(1) + '" y="56" text-anchor="middle" font-size="11" font-weight="900" fill="#FFFFFF">' + a + '</text>' +
      '<text x="' + ((xB0 + xA0) / 2).toFixed(1) + '" y="56" text-anchor="middle" font-size="12" font-weight="900" fill="#166534">원래 ' + a + ' - ' + b + '</text>';

    // 4. 양쪽 끝 분홍 점프 아치 (+1씩 k번)
    let arcsSvg = '';
    for (let i = 0; i < k; i++) {
      const lx1 = xOf(b + i), lx2 = xOf(b + i + 1);
      const lmx = (lx1 + lx2) / 2;
      arcsSvg += '<path d="M ' + lx1.toFixed(1) + ' ' + (axisY - 2) + ' Q ' + lmx.toFixed(1) + ' ' + (axisY - 19) + ' ' + lx2.toFixed(1) + ' ' + (axisY - 2) + '" fill="none" stroke="#EC4899" stroke-width="2.4" stroke-linecap="round"/>';
      const rx1 = xOf(a + i), rx2 = xOf(a + i + 1);
      const rmx = (rx1 + rx2) / 2;
      arcsSvg += '<path d="M ' + rx1.toFixed(1) + ' ' + (axisY - 2) + ' Q ' + rmx.toFixed(1) + ' ' + (axisY - 19) + ' ' + rx2.toFixed(1) + ' ' + (axisY - 2) + '" fill="none" stroke="#EC4899" stroke-width="2.4" stroke-linecap="round"/>';
    }
    if (k > 0) {
      arcsSvg += '<text x="' + ((xB0 + xOf(curB)) / 2).toFixed(1) + '" y="' + (axisY - 20) + '" text-anchor="middle" font-size="11" font-weight="900" fill="#DB2777">+' + k + '</text>';
      arcsSvg += '<text x="' + ((xA0 + xOf(curA)) / 2).toFixed(1) + '" y="' + (axisY - 20) + '" text-anchor="middle" font-size="11" font-weight="900" fill="#DB2777">+' + k + '</text>';
    }

    // 5. 아래쪽 펭귄이 미는 막대 (길이는 위쪽 막대와 100% 동일!)
    const xBk = xOf(curB), xAk = xOf(curA);
    const botFill = isTidy ? '#FEF08A' : '#BAE6FD';
    const botStroke = isTidy ? '#EAB308' : '#0284C7';
    const botText = isTidy ? '#854D0E' : '#0369A1';
    const pengX = Math.max(2, xBk - 44);
    const botBar =
      '<line x1="' + xBk.toFixed(1) + '" y1="' + axisY + '" x2="' + xBk.toFixed(1) + '" y2="146" stroke="#EC4899" stroke-width="2" stroke-dasharray="3 3"/>' +
      '<line x1="' + xAk.toFixed(1) + '" y1="' + axisY + '" x2="' + xAk.toFixed(1) + '" y2="146" stroke="#2563EB" stroke-width="2" stroke-dasharray="3 3"/>' +
      '<image href="assets/img/penguin-3d.jpg" x="' + pengX.toFixed(1) + '" y="136" width="42" height="42" style="mix-blend-mode:multiply;"/>' +
      '<rect x="' + xBk.toFixed(1) + '" y="142" width="' + topBarW.toFixed(1) + '" height="34" rx="10" fill="' + botFill + '" stroke="' + botStroke + '" stroke-width="2.6"/>' +
      '<circle cx="' + xBk.toFixed(1) + '" cy="159" r="14" fill="#EA580C"/>' +
      '<text x="' + xBk.toFixed(1) + '" y="163" text-anchor="middle" font-size="11" font-weight="900" fill="#FFFFFF">' + curB + '</text>' +
      '<circle cx="' + xAk.toFixed(1) + '" cy="159" r="14" fill="#1D4ED8"/>' +
      '<text x="' + xAk.toFixed(1) + '" y="163" text-anchor="middle" font-size="11" font-weight="900" fill="#FFFFFF">' + curA + '</text>' +
      '<text x="' + ((xBk + xAk) / 2).toFixed(1) + '" y="163" text-anchor="middle" font-size="12" font-weight="900" fill="' + botText + '">' + (isTidy ? '쉬운 ' + curA + ' - ' + curB + ' = ' + diff + '!' : '길이 똑같음 (' + curA + ' - ' + curB + ')') + '</text>';

    return (
      '<svg class="penguin-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="펭귄 막대 밀기 눈금 수직선">' +
        targetGuide +
        '<line x1="' + (padL - 10) + '" y1="' + axisY + '" x2="' + (W - padR + 10) + '" y2="' + axisY + '" stroke="#334155" stroke-width="3" stroke-linecap="round"/>' +
        ticksSvg +
        topBar +
        arcsSvg +
        botBar +
      '</svg>'
    );
  }

  function mountSubLab(container, initial, defaultTab) {
    const a = (initial && initial.a) || 40;
    const b = (initial && initial.b) || 18;
    const targetShift = (10 - (b % 10)) % 10 || 2;
    const st = {
      tab: defaultTab || 'penguin',
      shift: 0, // 0 .. targetShift (1칸씩 밀기!)
      step: 0   // 0: 초기, 1: 십 모형 1개→일 모형 10개 분해, 2: 일 모형 덜어내기, 3: 십 모형 덜어내기
    };

    function draw() {
      let body = '';
      if (st.tab === 'penguin') {
        const curA = a + st.shift;
        const curB = b + st.shift;
        const diff = a - b;
        const isDone = st.shift === targetShift;
        const remain = targetShift - st.shift;

        const ko = SemApp.ko;
        const guideText = isDone
          ? '🎉 짠! ' + ko.w(b, '이/가') + ' 딱 ' + ko.w(curB, '이/가') + ' 되었어! 위·아래 막대 길이는 똑같으니 ' + curA + ' - ' + curB + ' = ' + diff + '!'
          : (st.shift === 0
            ? '🐧 펭귄을 눌러 막대를 오른쪽으로 1칸씩 밀어 ' + ko.w(b, '을/를') + ' 깔끔한 ' + ko.w(b + targetShift, '으로/로') + ' 만들어 보자!'
            : '👍 ' + st.shift + '칸 밀어서 ' + curA + ' - ' + ko.w(curB, '이/가') + ' 됐어! ' + remain + '칸만 더 밀면 딱 ' + ko.w(b + targetShift, '이야/야') + '!');

        body =
          '<div class="lab-guide" style="display:flex;align-items:center;justify-content:space-between;gap:8px;">' +
            '<span>' + guideText + '</span>' +
            '<button class="tts-btn" data-act="speak-penguin" style="flex-shrink:0;">🔊 듣기</button>' +
          '</div>' +
          '<div class="penguin-nl-box">' +
            buildPenguinNumberLineSVG(a, b, st.shift, targetShift) +
            '<div class="penguin-controls">' +
              '<div class="penguin-slider-wrap">' +
                '<span style="font-size:12px;font-weight:900;color:#0369A1;">밀기 0</span>' +
                '<input type="range" class="penguin-slider" min="0" max="' + targetShift + '" value="' + st.shift + '" data-act="penguin-slide" aria-label="펭귄 막대 밀기 칸 수"/>' +
                '<span style="font-size:12px;font-weight:900;color:#DB2777;">+' + targetShift + '칸</span>' +
              '</div>' +
              '<div class="penguin-eq-compare">' +
                '<span>' + a + ' - ' + b + '</span>' +
                '<span style="color:#EC4899;">=</span>' +
                '<span style="color:#2563EB;">' + curA + ' - ' + curB + '</span>' +
                (isDone ? '<span style="color:#16A34A;font-size:21px;">= ' + diff + ' ✨</span>' : '') +
              '</div>' +
              '<div style="display:flex;gap:8px;justify-content:center;flex-wrap:wrap;">' +
                '<button class="btn btn-pink btn-sm" data-act="penguin-push" ' + (isDone ? 'disabled' : '') + '>🐧 +1칸 밀기! (' + st.shift + '/' + targetShift + ')</button>' +
                '<button class="btn btn-soft btn-sm" data-act="penguin-reset">↩️ 처음으로</button>' +
              '</div>' +
            '</div>' +
          '</div>';
      } else {
        const aT = Math.floor(a / 10), aO = a % 10;
        const bT = Math.floor(b / 10), bO = b % 10;
        const needsBorrow = aO < bO;
        const showT = (needsBorrow && st.step >= 1) ? aT - 1 : aT;
        const showBorrowedO = (needsBorrow && st.step >= 1) ? 10 : 0;
        const crossedO = st.step >= 2 ? bO : 0;
        const crossedT = st.step >= 3 ? bT : 0;

        body =
          '<div class="lab-guide">✂️ <b>교과서 77·79쪽 받아내림 3D 수 모형</b>: <b>' + a + ' - ' + b + '</b>에서 일 모형이 부족하면 십 모형 1개를 핑크 일 모형 10개로 풀어요!</div>' +
          renderBlocksHTML(0, showT, aO, { borrowedOnes: showBorrowedO, crossedO: crossedO, crossedT: crossedT }) +
          '<div style="text-align:center;background:#fff;padding:10px;border-radius:12px;border:1.5px solid #E2E8F0;font-weight:900;font-size:14px;">' +
            (st.step === 0 ? '일 모형 ' + aO + '개에서 ' + bO + '개를 뺄 수 없어요! 십 모형 1개를 풀어 볼까요?' :
             st.step === 1 ? '십 모형 1개 → 핑크 일 모형 10개! 이제 일 모형이 ' + (aO + 10) + '개가 되었어요.' :
             st.step === 2 ? '일 모형에서 ' + bO + '개를 빼면 ' + (aO + 10 - bO) + '개 남아요! 이제 십 모형을 빼요.' :
             '완성! ' + a + ' - ' + b + ' = <span style="color:#16A34A;font-size:20px;">' + (a - b) + '</span>') +
          '</div>' +
          '<div style="display:flex;gap:8px;justify-content:center;">' +
            '<button class="btn btn-pink btn-sm" data-act="sub-next" ' + (st.step >= 3 ? 'disabled' : '') + '>' +
              (st.step === 0 ? '1단계: ✂️ 십 모형 1개 풀기' : st.step === 1 ? '2단계: 일 모형 ' + bO + '개 빼기' : '3단계: 십 모형 ' + bT + '개 빼기') +
            '</button>' +
            '<button class="btn btn-soft btn-sm" data-act="sub-reset">다시 하기</button>' +
          '</div>';
      }

      container.innerHTML =
        '<div class="lab-board">' +
          '<div class="strategy-tabs" style="justify-content:center;">' +
            '<button class="strategy-tab ' + (st.tab === 'penguin' ? 'active' : '') + '" data-tab="penguin">🐧 눈금 수직선 펭귄 밀기</button>' +
            '<button class="strategy-tab ' + (st.tab === 'blocks' ? 'active' : '') + '" data-tab="blocks">✂️ 십 모형 분해</button>' +
          '</div>' +
          body +
        '</div>';

      container.querySelectorAll('[data-tab]').forEach(function (bBtn) {
        bBtn.addEventListener('click', function () { SemApp.sound.playTap(); st.tab = bBtn.getAttribute('data-tab'); draw(); });
      });
      const slider = container.querySelector('[data-act="penguin-slide"]');
      if (slider) {
        slider.addEventListener('input', function () {
          st.shift = Number(slider.value);
          if (st.shift === targetShift) {
            SemApp.sound.playCorrect();
            SemApp.sound.burstConfetti(18);
          } else {
            SemApp.sound.playTap();
          }
          draw();
        });
      }
      container.querySelectorAll('[data-act]').forEach(function (btn) {
        if (btn.tagName === 'INPUT') return;
        btn.addEventListener('click', function () {
          const act = btn.getAttribute('data-act');
          if (act === 'penguin-push' && st.shift < targetShift) {
            st.shift++;
            if (st.shift === targetShift) {
              SemApp.sound.playCorrect();
              SemApp.sound.burstConfetti(22);
              if (SemApp.speech) SemApp.speech.speak('우와! ' + (a + st.shift) + ' 빼기 ' + SemApp.ko.w(b + st.shift, '으로/로') + ' 변신! 답은 ' + SemApp.ko.w(a - b, '이야/야') + '!');
            } else {
              SemApp.sound.playTap();
              if (SemApp.speech) SemApp.speech.speak('한 칸 밀었어! ' + (targetShift - st.shift) + '칸만 더 밀어보자!');
            }
          } else if (act === 'penguin-reset') {
            st.shift = 0; SemApp.sound.playTap();
          } else if (act === 'speak-penguin') {
            if (SemApp.speech) SemApp.speech.speak(a + ' 빼기 ' + SemApp.ko.w(b, '을/를') + ' 쉽게 풀려면 펭귄으로 막대를 ' + targetShift + '칸 밀어서 ' + (a + targetShift) + ' 빼기 ' + SemApp.ko.w(b + targetShift, '으로/로') + ' 바꿔요!', true);
          } else if (act === 'sub-next') {
            st.step++;
            if (st.step === 3) { SemApp.sound.playCorrect(); SemApp.sound.burstConfetti(18); }
            else SemApp.sound.playTap();
          } else if (act === 'sub-reset') {
            st.step = 0; SemApp.sound.playTap();
          }
          draw();
        });
      });
    }
    draw();
  }

  /* ---------------------------------------------------------
     6. 띠 그림(테이프 모델) & 세 수 2단계 흐름도 (u3-5, u3-6)
     --------------------------------------------------------- */
  function mountTapeRelation(container, initial) {
    const total = (initial && initial.total) || 24;
    const partA = (initial && initial.partA) || 16;
    const partB = total - partA;
    const st = { focus: 'all' };

    function draw() {
      const pctA = Math.round((partA / total) * 100);
      container.innerHTML =
        '<div class="lab-board">' +
          '<div class="lab-guide">🎀 <b>교과서 85쪽 띠 그림</b>: 전체 띠와 두 부분 띠를 눌러 덧셈식과 뺄셈식이 어떻게 연결되는지 확인해요!</div>' +
          '<div class="tape-diagram">' +
            '<button class="tape-bar tape-total" data-f="total">전체 ' + total + '</button>' +
            '<div class="tape-parts">' +
              '<button class="tape-bar tape-part-a" style="width:' + pctA + '%" data-f="a">부분 ' + partA + '</button>' +
              '<button class="tape-bar tape-part-b" style="flex:1" data-f="b">부분 ' + (st.focus === 'b' ? '□ = ' + partB : partB) + '</button>' +
            '</div>' +
          '</div>' +
          '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;text-align:center;font-weight:900;font-size:14px;">' +
            '<div style="background:#EFF6FF;padding:10px;border-radius:12px;border:1.5px solid #93C5FD;">➕ 덧셈식<br>' + partA + ' + ' + partB + ' = ' + total + '<br>' + partB + ' + ' + partA + ' = ' + total + '</div>' +
            '<div style="background:#FDF2F8;padding:10px;border-radius:12px;border:1.5px solid #F9A8D4;">➖ 뺄셈식<br>' + total + ' - ' + partA + ' = ' + partB + '<br>' + total + ' - ' + partB + ' = ' + partA + '</div>' +
          '</div>' +
        '</div>';

      container.querySelectorAll('[data-f]').forEach(function (b) {
        b.addEventListener('click', function () {
          SemApp.sound.playTap();
          st.focus = b.getAttribute('data-f');
          draw();
        });
      });
    }
    draw();
  }

  function mountThreeStep(container, initial) {
    const a = (initial && initial.a) || 27;
    const b = (initial && initial.b) || 19;
    const c = (initial && initial.c) || 16;
    const op1 = (initial && initial.op1) || '+';
    const op2 = (initial && initial.op2) || '-';
    const mid = op1 === '+' ? a + b : a - b;
    const ans = op2 === '+' ? mid + c : mid - c;
    const st = { step: 0 };

    function draw() {
      container.innerHTML =
        '<div class="lab-board">' +
          '<div class="lab-guide">🔢 <b>교과서 86쪽 세 수의 계산</b>: 앞에서부터 차례대로 2단계로 계산해요!</div>' +
          '<div class="expression-big">' + a + ' ' + op1 + ' ' + b + ' ' + op2 + ' ' + c + '</div>' +
          '<div style="display:grid;gap:8px;">' +
            '<div style="background:' + (st.step >= 1 ? '#DCFCE7' : '#fff') + ';padding:11px;border-radius:14px;border:2px solid ' + (st.step >= 1 ? '#22C55E' : '#CBD5E1') + ';font-weight:900;text-align:center;">' +
              '1단계: ' + a + ' ' + op1 + ' ' + b + ' = <span style="color:#2563EB;font-size:20px;">' + (st.step >= 1 ? mid : '?') + '</span>' +
            '</div>' +
            '<div style="background:' + (st.step >= 2 ? '#FEF3C7' : '#fff') + ';padding:11px;border-radius:14px;border:2px solid ' + (st.step >= 2 ? '#F59E0B' : '#CBD5E1') + ';font-weight:900;text-align:center;">' +
              '2단계: ' + (st.step >= 1 ? mid : '①') + ' ' + op2 + ' ' + c + ' = <span style="color:#16A34A;font-size:20px;">' + (st.step >= 2 ? ans : '?') + '</span>' +
            '</div>' +
          '</div>' +
          '<div style="display:flex;gap:8px;justify-content:center;">' +
            '<button class="btn btn-primary btn-sm" data-act="next" ' + (st.step >= 2 ? 'disabled' : '') + '>' + (st.step === 0 ? '1단계 계산하기' : '2단계 계산하기') + '</button>' +
            '<button class="btn btn-soft btn-sm" data-act="reset">처음으로</button>' +
          '</div>' +
        '</div>';

      const nb = container.querySelector('[data-act="next"]');
      if (nb) nb.addEventListener('click', function () {
        st.step++;
        if (st.step === 2) SemApp.sound.playCorrect(); else SemApp.sound.playTap();
        draw();
      });
      container.querySelector('[data-act="reset"]').addEventListener('click', function () {
        SemApp.sound.playTap(); st.step = 0; draw();
      });
    }
    draw();
  }

  /* ---------------------------------------------------------
     7. 묶어 세기 & 곱셈식 3단 변환기 (6단원 u6-1, u6-2 · p.140~155)
     --------------------------------------------------------- */
  function mountGroupMultiply(container, initial) {
    const total = (initial && initial.total) || ((initial && initial.perGroup && initial.groups) ? initial.perGroup * initial.groups : 12);
    const divisors = [];
    for (let d = 2; d <= 6; d++) {
      if (total % d === 0 && total / d >= 2) divisors.push(d);
    }
    const st = {
      per: (initial && initial.perGroup) || divisors[0] || 3,
      emoji: '🧁'
    };

    function draw() {
      const grp = Math.floor(total / st.per);
      let clusters = '';
      for (let g = 0; g < grp; g++) {
        let items = '';
        for (let k = 0; k < st.per; k++) items += '<span>' + st.emoji + '</span>';
        clusters += '<div class="cluster-box">' + items + '</div>';
      }
      const addStr = Array(grp).fill(st.per).join(' + ');

      container.innerHTML =
        '<div class="lab-board">' +
          '<div class="lab-guide">✖️ <b>교과서 144·148쪽 곱셈의 원리</b>: 똑같은 ' + total + '개도 여러 방법으로 묶어 보며 곱셈식으로 바꿔 보세요!</div>' +
          '<div class="strategy-tabs" style="justify-content:center;">' +
            divisors.map(function (d) {
              return '<button class="strategy-tab ' + (st.per === d ? 'active' : '') + '" data-per="' + d + '">' + d + '개씩 묶기</button>';
            }).join('') +
          '</div>' +
          '<div class="group-clusters">' + clusters + '</div>' +
          '<div style="background:#fff;border-radius:14px;padding:12px;border:1.5px solid #DDD6FE;display:grid;gap:6px;text-align:center;font-weight:900;">' +
            '<div style="font-size:14px;color:#475569;">① 묶어 세기: <b>' + st.per + '씩 ' + grp + '묶음</b>  =  <b>' + st.per + '의 ' + grp + '배</b></div>' +
            '<div style="font-size:14px;color:#2563EB;">② 덧셈식: ' + addStr + ' = ' + total + '</div>' +
            '<div style="font-size:22px;color:#7C3AED;">③ 곱셈식: ' + st.per + ' × ' + grp + ' = ' + total + ' <span style="font-size:13px;color:#64748B;">(' + st.per + ' 곱하기 ' + grp + ')</span></div>' +
          '</div>' +
        '</div>';

      container.querySelectorAll('[data-per]').forEach(function (b) {
        b.addEventListener('click', function () {
          SemApp.sound.playCorrect();
          st.per = Number(b.getAttribute('data-per'));
          draw();
        });
      });
    }
    draw();
  }

  /* ---------- 통합 마운트 진입점 ---------- */
  function mountLab(container, labType, initial) {
    switch (labType) {
      case 'baseten-place': return mountBaseTenPlace(container, initial);
      case 'skip-count': return mountSkipCount(container, initial);
      case 'tenframe-add': return mountTenFrameAdd(container, initial);
      case 'add-multi': return mountAddMulti(container, initial);
      case 'sub-penguin': return mountSubLab(container, initial, 'penguin');
      case 'baseten-sub': return mountSubLab(container, initial, 'blocks');
      case 'tape-relation': return mountTapeRelation(container, initial);
      case 'three-step': return mountThreeStep(container, initial);
      case 'group-count':
      case 'multiply-bridge':
      default:
        return mountGroupMultiply(container, initial);
    }
  }

  SemApp.labs = {
    mountLab: mountLab,
    renderBlocksHTML: renderBlocksHTML,
    buildPenguinNumberLineSVG: buildPenguinNumberLineSVG
  };
})(window);
