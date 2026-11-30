/* =========================================================
   js/battle.js · 3D 보스 드래곤 몬스터 연산 배틀 (v2 · 유아 친화 시간 넉넉 기본)
   ========================================================= */
(function (global) {
  'use strict';
  const SemApp = (global.SemApp = global.SemApp || {});

  const MONSTERS = [
    { id: 'm1', name: '초록 슬라임', emoji: '🟢', hp: 1, boss: false },
    { id: 'm2', name: '장난꾸러기 유령', emoji: '👻', hp: 1, boss: false },
    { id: 'm3', name: '숫자 박쥐', emoji: '🦇', hp: 1, boss: false },
    { id: 'm4', name: '호박 도깨비', emoji: '🎃', hp: 1, boss: false },
    { id: 'm5', name: '3D 불꽃 보스 드래곤', emoji: '🐉', img: 'assets/img/boss-dragon-3d.jpg', hp: 3, boss: true }
  ];

  const SCOPES = [
    { id: 'all', name: '2-1 전체 종합', emoji: '🌟' },
    { id: 'ch3-add', name: '3단원 받아올림 덧셈', emoji: '➕' },
    { id: 'ch3-sub', name: '3단원 받아내림 뺄셈', emoji: '➖' },
    { id: 'ch6', name: '6단원 곱셈', emoji: '✖️' },
    { id: 'ch1', name: '1단원 세 자리 수', emoji: '🧱' }
  ];

  function renderBattlePage(container, onNavigate, opts) {
    opts = opts || {};
    let timerHandle = null;
    const st = {
      phase: opts.autoStart ? 'playing' : 'lobby',
      scope: opts.scope || 'all',
      stageUnitId: opts.stageUnitId || null,
      relaxed: true, // 미취학 배려: 기본 시간 넉넉 모드 ON!
      wave: 0,
      monsterHp: 1,
      monsterMaxHp: 1,
      heroHp: 3,
      combo: 0,
      maxCombo: 0,
      score: 0,
      defeated: [],
      question: null,
      input: '',
      timeLeft: 100,
      flashMsg: '',
      hitAnim: false
    };

    function clearTimer() {
      if (timerHandle) { clearInterval(timerHandle); timerHandle = null; }
    }

    function startWave() {
      const m = MONSTERS[st.wave];
      st.monsterHp = m.hp;
      st.monsterMaxHp = m.hp;
      nextQuestion();
    }

    function nextQuestion() {
      st.question = SemApp.generator.generateBattleQuestion(st.scope);
      st.input = '';
      st.timeLeft = 100;
      clearTimer();
      if (!st.relaxed) {
        timerHandle = setInterval(function () {
          if (!document.body.contains(container) || st.phase !== 'playing') {
            clearTimer();
            return;
          }
          st.timeLeft -= 0.7;
          const bar = container.querySelector('#battle-timer-fill');
          if (bar) bar.style.width = Math.max(0, st.timeLeft) + '%';
          if (st.timeLeft <= 0) {
            const ansTxt = SemApp.ko ? SemApp.ko.w(st.question.answer, '이에요/예요') : (st.question.answer + '이에요');
            onWrong('⏰ 시간 초과! 정답은 ' + ansTxt + '!');
          }
        }, 100);
      }
      draw();
    }

    function onCorrect() {
      st.combo++;
      if (st.combo > st.maxCombo) st.maxCombo = st.combo;
      const isCrit = st.combo >= 3;
      const dmg = isCrit ? 2 : 1;
      st.monsterHp = Math.max(0, st.monsterHp - dmg);
      st.score += (isCrit ? 150 : 100) + st.combo * 15;
      st.hitAnim = true;
      st.flashMsg = isCrit ? '🔥 ' + st.combo + '콤보 필살기! 크리티컬 공격!' : '⚔️ 명중! 몬스터에게 타격!';
      if (isCrit) { SemApp.sound.playCombo(); SemApp.sound.burstConfetti(16); }
      else SemApp.sound.playAttack();

      SemApp.state.recordAnswer(st.question.unitId, true, null);

      if (st.monsterHp <= 0) {
        const m = MONSTERS[st.wave];
        st.defeated.push(m.id);
        if (st.wave + 1 >= MONSTERS.length) {
          finishBattle(true);
          return;
        }
        st.wave++;
        draw();
        setTimeout(function () {
          st.hitAnim = false;
          startWave();
        }, 520);
      } else {
        draw();
        setTimeout(function () {
          st.hitAnim = false;
          nextQuestion();
        }, 420);
      }
    }

    function onWrong(msg) {
      clearTimer();
      st.combo = 0;
      st.heroHp = Math.max(0, st.heroHp - 1);
      const ansTxt = SemApp.ko ? SemApp.ko.w(st.question.answer, '이에요/예요') : (st.question.answer + '이에요');
      st.flashMsg = msg || ('💥 아쉬워요! 정답은 ' + ansTxt + '!');
      SemApp.sound.playWrong();
      SemApp.state.recordAnswer(st.question.unitId, false, {
        id: 'wn_b_' + Date.now(),
        unitId: st.question.unitId,
        type: 'simple-input',
        prompt: st.question.prompt,
        expr: st.question.expr,
        answer: st.question.answer,
        hint: '배틀에서 틀린 연산이에요! 천천히 다시 풀어 보세요.',
        signature: 'b_' + st.question.expr,
        simpleReplay: true
      });

      if (st.heroHp <= 0) {
        finishBattle(false);
        return;
      }
      draw();
      setTimeout(function () {
        if (st.phase === 'playing') nextQuestion();
      }, 950);
    }

    function finishBattle(won) {
      clearTimer();
      st.phase = 'result';
      st.won = won;
      const baseStars = won ? 25 : Math.max(5, st.defeated.length * 3);
      SemApp.state.recordBattleWin(st.score, st.defeated);
      const res = (won && st.stageUnitId)
        ? SemApp.state.completeStage(st.stageUnitId, 4, baseStars)
        : SemApp.state.completeDailyStep('battle', st.stageUnitId, baseStars);
      st.earnedStars = res.starsEarned;
      st.newlyStamped = res.newlyStamped;
      if (won) {
        SemApp.sound.playVictory();
        SemApp.sound.burstConfetti(36);
        if (SemApp.speech) SemApp.speech.speak('우와! 보스 드래곤을 물리쳤어! 정말 최고야!');
      }
      draw();
    }

    function handleKey(key) {
      if (st.phase !== 'playing') return;
      if (key === 'submit') {
        if (st.input === '') return;
        if (Number(st.input) === st.question.answer) onCorrect();
        else onWrong();
      } else if (key === 'del') {
        if (SemApp.sound.playSoftWoodPop) SemApp.sound.playSoftWoodPop();
        st.input = st.input.slice(0, -1);
        drawInputOnly();
      } else if (/^[0-9]$/.test(key) && st.input.length < 4) {
        if (SemApp.sound.playDigitPop) SemApp.sound.playDigitPop(key);
        st.input += key;
        drawInputOnly();
      }
    }

    function drawInputOnly() {
      const el = container.querySelector('#battle-input-slot');
      if (el) el.textContent = st.input || '?';
    }

    function onKeyDown(e) {
      if (!document.body.contains(container)) {
        clearTimer();
        global.removeEventListener('keydown', onKeyDown);
        return;
      }
      if (st.phase !== 'playing') return;
      if (e.key >= '0' && e.key <= '9') { e.preventDefault(); handleKey(e.key); }
      else if (e.key === 'Backspace') { e.preventDefault(); handleKey('del'); }
      else if (e.key === 'Enter') { e.preventDefault(); handleKey('submit'); }
    }
    global.addEventListener('keydown', onKeyDown);

    function draw() {
      if (st.phase === 'lobby') {
        const p = SemApp.state.getActiveProfile();
        const dex = MONSTERS.map(function (m) {
          const got = p && p.monstersDefeated.indexOf(m.id) !== -1;
          const visual = m.img
            ? '<img src="' + m.img + '" alt="' + m.name + '" class="clay-img" style="width:42px;height:42px;margin:0 auto;' + (got ? '' : 'filter:grayscale(1) opacity(0.3);') + '"/>'
            : '<div style="font-size:28px;' + (got ? '' : 'filter:grayscale(1) opacity(0.35);') + '">' + m.emoji + '</div>';
          return '<div style="text-align:center;padding:8px 4px;border-radius:14px;background:' + (got ? '#EFF6FF' : '#F8FAFC') + ';border:1.5px solid ' + (got ? '#93C5FD' : '#E2E8F0') + ';">' +
            visual +
            '<div style="font-size:10px;font-weight:800;color:#475569;margin-top:3px;">' + (got ? m.name : '???') + '</div>' +
          '</div>';
        }).join('');

        container.innerHTML =
          '<div class="card" style="margin-bottom:14px;">' +
            '<div style="display:flex;align-items:center;gap:14px;margin-bottom:12px;">' +
              '<div class="clay-badge-circle" style="width:80px;height:80px;flex-shrink:0;"><img src="assets/img/boss-dragon-3d.jpg" alt="3D 보스 드래곤" class="clay-img" style="width:72px;height:72px;"/></div>' +
              '<div>' +
                '<h2 class="section-title" style="margin:0 0 4px;">⚔️ 3D 몬스터 연산 배틀</h2>' +
                '<p style="margin:0;font-size:13px;color:#64748B;font-weight:700;">귀여운 몬스터들과 3D 보스 드래곤을 연산 실력으로 물리쳐요!</p>' +
              '</div>' +
            '</div>' +
            '<div class="strategy-tabs" style="margin-bottom:12px;">' +
              SCOPES.map(function (sc) {
                return '<button class="strategy-tab ' + (st.scope === sc.id ? 'active' : '') + '" data-scope="' + sc.id + '">' + sc.emoji + ' ' + sc.name + '</button>';
              }).join('') +
            '</div>' +
            '<div style="display:flex;align-items:center;justify-content:space-between;background:#F0FDF4;padding:10px 14px;border-radius:16px;border:1.5px solid #86EFAC;margin-bottom:14px;">' +
              '<div><div style="font-weight:900;font-size:14px;">🐢 시간 넉넉 모드 (유아 추천)</div><div style="font-size:12px;color:#166534;">시간제한 없이 천천히 생각하며 배틀해요</div></div>' +
              '<button class="btn btn-sm ' + (st.relaxed ? 'btn-success' : 'btn-soft') + '" id="toggle-relax">' + (st.relaxed ? 'ON' : 'OFF') + '</button>' +
            '</div>' +
            '<button class="btn btn-pink btn-block" style="min-height:54px;font-size:18px;" id="start-battle-btn">🚀 배틀 출격!</button>' +
          '</div>' +
          '<div class="card">' +
            '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">' +
              '<h3 class="section-title" style="margin:0;">📖 몬스터 도감</h3>' +
              '<span class="pill pill-gold">최고 점수: ' + (p ? p.battleBestScore : 0) + '</span>' +
            '</div>' +
            '<div style="display:grid;grid-template-columns:repeat(5,1fr);gap:6px;">' + dex + '</div>' +
          '</div>';

        container.querySelectorAll('[data-scope]').forEach(function (b) {
          b.addEventListener('click', function () { SemApp.sound.playTap(); st.scope = b.getAttribute('data-scope'); draw(); });
        });
        container.querySelector('#toggle-relax').addEventListener('click', function () {
          SemApp.sound.playTap(); st.relaxed = !st.relaxed; draw();
        });
        container.querySelector('#start-battle-btn').addEventListener('click', function () {
          SemApp.sound.playCombo();
          st.phase = 'playing';
          st.wave = 0; st.heroHp = 3; st.combo = 0; st.maxCombo = 0; st.score = 0; st.defeated = []; st.flashMsg = '';
          startWave();
        });
        return;
      }

      if (st.phase === 'result') {
        container.innerHTML =
          '<div class="card" style="text-align:center;padding:28px 18px;max-width:460px;margin:18px auto;">' +
            '<div style="font-size:64px;margin-bottom:8px;">' + (st.won ? '🏆' : '💪') + '</div>' +
            '<h2 style="margin:0 0 6px;font-size:22px;font-weight:900;">' + (st.won ? '3D 보스 처치 대성공!' : '멋진 도전이었어요!') + '</h2>' +
            '<p style="color:#64748B;font-weight:700;margin:0 0 18px;">점수 <b>' + st.score + '점</b> · 최대 <b>' + st.maxCombo + '콤보</b> · 몬스터 ' + st.defeated.length + '마리 처치</p>' +
            '<div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;max-width:340px;margin:0 auto;">' +
              '<button class="btn btn-soft" id="res-home">🗺️ 홈으로</button>' +
              '<button class="btn btn-primary" id="res-exam">📝 단원평가</button>' +
            '</div>' +
          '</div>';
        container.querySelector('#res-home').addEventListener('click', function () { onNavigate('home'); });
        container.querySelector('#res-exam').addEventListener('click', function () { onNavigate('exam'); });
        return;
      }

      const m = MONSTERS[st.wave];
      const mHpPct = Math.round((st.monsterHp / st.monsterMaxHp) * 100);
      const hearts = '❤️'.repeat(st.heroHp) + '🖤'.repeat(3 - st.heroHp);
      const monsterVisual = m.img
        ? '<div class="clay-badge-circle' + (st.hitAnim ? ' hit' : '') + '" style="width:116px;height:116px;"><img src="' + m.img + '" alt="' + m.name + '" class="clay-img" style="width:104px;height:104px;"/></div>'
        : '<div class="monster-avatar' + (st.hitAnim ? ' hit' : '') + '">' + m.emoji + '</div>';

      container.innerHTML =
        '<div class="tm-quiz-stage">' +
          '<div class="tm-quiz-split">' +
            '<div class="battle-arena" style="border:3px solid #475569;">' +
              '<div class="battle-hud">' +
                '<span>STAGE ' + (st.wave + 1) + '/5 ' + (m.boss ? '👑 BOSS' : '') + '</span>' +
                '<span>' + hearts + '</span>' +
                '<button class="tm-back-circle" style="width:32px;height:32px;font-size:16px;" id="battle-quit">‹</button>' +
              '</div>' +
              (!st.relaxed ? '<div class="hp-bar" style="height:8px;"><div id="battle-timer-fill" class="timer-fill" style="width:' + st.timeLeft + '%"></div></div>' : '') +
              '<div class="monster-stage">' +
                (st.combo >= 2 ? '<div class="combo-banner">🔥 ' + st.combo + ' COMBO!</div>' : '') +
                monsterVisual +
                '<div style="font-weight:900;font-size:16px;">' + m.name + ' (HP ' + st.monsterHp + '/' + st.monsterMaxHp + ')</div>' +
                '<div class="hp-bar" style="max-width:220px;"><div class="hp-fill" style="width:' + mHpPct + '%"></div></div>' +
                (st.flashMsg ? '<div style="font-size:13px;font-weight:800;color:#FDE047;">' + st.flashMsg + '</div>' : '') +
              '</div>' +
              '<div class="battle-q-card">' +
                '<div style="font-size:13px;font-weight:800;color:#64748B;">' + st.question.prompt + '</div>' +
                '<div style="font-size:32px;font-weight:900;margin:6px 0;">' + st.question.expr + ' = <span id="battle-input-slot" class="slot-box active">' + (st.input || '?') + '</span></div>' +
              '</div>' +
            '</div>' +
            SemApp.practice.renderKeypadHTML('number') +
          '</div>' +
        '</div>';

      container.querySelector('#battle-quit').addEventListener('click', function () {
        clearTimer();
        if (st.stageUnitId) onNavigate('home');
        else { st.phase = 'lobby'; draw(); }
      });
      container.querySelectorAll('[data-key]').forEach(function (btn) {
        btn.addEventListener('click', function () { handleKey(btn.getAttribute('data-key')); });
      });
    }

    if (opts.autoStart) startWave();
    else draw();
  }

  SemApp.battle = {
    MONSTERS: MONSTERS,
    renderBattlePage: renderBattlePage
  };
})(window);
