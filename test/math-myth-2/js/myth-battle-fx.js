/* =========================================================
   js/myth-battle-fx.js · 상용급 배틀 연출 컨트롤러 (2단계 통합 3D 아레나 연동)
   - 콤보 · 3칸 필살기(ULT) · 잔상 지연 HP바 · 크리티컬 게이지 · 판정 도장
   - MythRPG.battle3d(통합 3D 아레나) 활성 시 3D 투사체·카메라 줌/쉐이크·3D 방패 가드 연동
   ========================================================= */
(function (global) {
  'use strict';
  const MythRPG = (global.MythRPG = global.MythRPG || {});

  const CRIT_DURATION_MS = 12000;
  let rootEl = null;
  let combo = 0;
  let ultCharge = 0; // 0..3
  let critStartTs = 0;
  let critRaf = null;
  let fxTimer = null;

  function getArena3D() {
    return (MythRPG.battle3d && typeof MythRPG.battle3d.getActive === 'function')
      ? MythRPG.battle3d.getActive()
      : null;
  }

  function stopCritTimer() {
    if (critRaf) {
      global.cancelAnimationFrame(critRaf);
      critRaf = null;
    }
  }

  function startCritTimer() {
    stopCritTimer();
    critStartTs = global.performance ? global.performance.now() : Date.now();
    const bar = rootEl && rootEl.querySelector('#bfx-crit-fill');
    if (!bar) return;

    function tick(now) {
      const elapsed = (now || Date.now()) - critStartTs;
      const remain = Math.max(0, 1 - elapsed / CRIT_DURATION_MS);
      bar.style.transform = 'scaleX(' + remain.toFixed(4) + ')';
      if (remain > 0 && rootEl && document.body.contains(rootEl)) {
        critRaf = global.requestAnimationFrame(tick);
      } else {
        critRaf = null;
      }
    }
    critRaf = global.requestAnimationFrame(tick);
  }

  function isCritWindowActive() {
    const now = global.performance ? global.performance.now() : Date.now();
    return (now - critStartTs) <= CRIT_DURATION_MS;
  }

  function renderHeroHudHTML() {
    const isFull = ultCharge >= 3;
    let cells = '';
    for (let i = 0; i < 3; i++) {
      const cls = isFull ? 'is-full' : (i < ultCharge ? 'is-on' : '');
      cells += '<span class="bfx-ult-cell ' + cls + '"></span>';
    }
    return (
      '<div class="bfx-hud-top">' +
        '<span class="bfx-combo-lbl' + (combo >= 2 ? ' is-hot' : '') + '">' +
          (combo > 0 ? combo + ' COMBO' : 'READY') +
        '</span>' +
        '<span class="bfx-ult-tag' + (isFull ? ' is-ready' : '') + '">' +
          (isFull ? 'MAX' : 'ULT') +
        '</span>' +
      '</div>' +
      '<div class="bfx-ult-cells" aria-label="필살기 게이지">' + cells + '</div>'
    );
  }

  function updateHeroHud() {
    if (!rootEl) return;
    const hud = rootEl.querySelector('#bfx-hero-hud');
    if (hud) hud.innerHTML = renderHeroHudHTML();
  }

  function upgradeHpBar(monsterHp, total) {
    if (!rootEl) return;
    const hpBar = rootEl.querySelector('#bs-hp-bar');
    if (!hpBar) return;
    const pct = total > 0 ? Math.max(0, Math.min(100, (monsterHp / total) * 100)) : 0;
    const tier = pct > 55 ? '' : pct > 28 ? 'is-mid' : 'is-low';

    let track = hpBar.querySelector('.bfx-hp-track');
    if (!track) {
      let ticks = '';
      for (let i = 0; i < total; i++) ticks += '<span class="bfx-hp-tick"></span>';
      hpBar.style.padding = '0';
      hpBar.style.background = 'transparent';
      hpBar.style.border = 'none';
      hpBar.innerHTML =
        '<div class="bfx-hp-track">' +
          '<div class="bfx-hp-ghost" style="width:' + pct + '%;"></div>' +
          '<div class="bfx-hp-fill ' + tier + '" style="width:' + pct + '%;"></div>' +
          '<div class="bfx-hp-ticks">' + ticks + '</div>' +
        '</div>';
    } else {
      const fill = track.querySelector('.bfx-hp-fill');
      const ghost = track.querySelector('.bfx-hp-ghost');
      if (fill) {
        fill.className = 'bfx-hp-fill ' + tier;
        fill.style.width = pct + '%';
      }
      if (ghost) {
        ghost.style.width = pct + '%';
      }
    }
  }

  function initStage(container, opts) {
    detach();
    rootEl = container;
    combo = 0;
    ultCharge = 0;
    opts = opts || {};

    const stage = rootEl.querySelector('.battle-stage');
    const midBar = rootEl.querySelector('.bs-mid-bar');
    const progPill = rootEl.querySelector('.bs-progress-pill');

    if (midBar && !rootEl.querySelector('#bfx-hero-hud')) {
      const hud = document.createElement('div');
      hud.id = 'bfx-hero-hud';
      hud.className = 'bfx-hero-hud';
      hud.innerHTML = renderHeroHudHTML();
      midBar.insertBefore(hud, midBar.firstChild);
    }

    if (progPill && !progPill.querySelector('.bfx-rage-badge')) {
      const rb = document.createElement('span');
      rb.className = 'bfx-rage-badge';
      rb.textContent = 'BOSS RAGE';
      progPill.appendChild(rb);
    }

    if (stage && !stage.querySelector('.bfx-crit-bar-wrap')) {
      const wrap = document.createElement('div');
      wrap.className = 'bfx-crit-bar-wrap';
      wrap.innerHTML = '<div class="bfx-crit-bar-fill" id="bfx-crit-fill"></div>';
      stage.appendChild(wrap);
    }

    upgradeHpBar(opts.monsterHp, opts.total);
    if (opts.isBoss && opts.total > 0 && (opts.monsterHp / opts.total) <= 0.5 && opts.monsterHp > 0) {
      if (stage) stage.classList.add('bfx-boss-rage');
      const a3d = getArena3D();
      if (a3d) a3d.setBossRage(true);
    }
    startCritTimer();
  }

  function spawnOverlay(html, durationMs) {
    if (!rootEl) return;
    const fxHost = rootEl.querySelector('#bs-fx-host');
    if (!fxHost) return;
    const node = document.createElement('div');
    node.innerHTML = html;
    while (node.firstChild) {
      fxHost.appendChild(node.firstChild);
    }
    if (fxTimer) global.clearTimeout(fxTimer);
    fxTimer = global.setTimeout(function () {
      fxTimer = null;
    }, durationMs || 850);
  }

  function onHit(opts) {
    if (!rootEl) return;
    opts = opts || {};
    stopCritTimer();

    const stage = rootEl.querySelector('.battle-stage');
    const monsterEl = rootEl.querySelector('.bs-monster-wrap');
    const arena3d = getArena3D();
    const isWisdom = !!opts.isWisdomHit;
    const isCrit = !isWisdom && isCritWindowActive();

    if (isWisdom) {
      combo = 0;
    } else {
      combo += 1;
      ultCharge = Math.min(3, ultCharge + 1);
    }

    const isUltimate = !isWisdom && ultCharge >= 3 && combo >= 3;
    updateHeroHud();

    // 1. 잔상 지연 HP바 업데이트
    upgradeHpBar(opts.monsterHp, opts.total);

    // 2. 보스전 50% 이하 분노 페이즈 전환
    if (opts.isBoss && opts.total > 0 && (opts.monsterHp / opts.total) <= 0.5 && opts.monsterHp > 0) {
      if (stage) stage.classList.add('bfx-boss-rage');
      if (arena3d) arena3d.setBossRage(true);
    }

    // 3. 통합 3D 아레나 즉시 공격 발사 (3D 투사체 + 카메라 줌/쉐이크 + 셰이더 히트스톱/소멸)
    if (arena3d) {
      arena3d.playAttack({
        effect: opts.attackEffect || 'slash',
        isUltimate: isUltimate,
        isCrit: isCrit,
        isWisdom: isWisdom,
        monsterHp: opts.monsterHp,
        total: opts.total,
        isBoss: !!opts.isBoss
      });
    }

    // 4. 명중 타이밍 맞춰 화이트 플래시 · 필살기 컷인 · 판정 도장 표시
    const impactDelay = arena3d ? 200 : 150;
    global.setTimeout(function () {
      if (!rootEl || !document.body.contains(rootEl)) return;

      if (!arena3d) {
        if (monsterEl) {
          monsterEl.classList.remove('bfx-hitstop', 'is-hit');
          void monsterEl.offsetWidth;
          monsterEl.classList.add('bfx-hitstop');
        }
        if (stage) {
          stage.classList.remove('bfx-shake-sm', 'bfx-shake-lg');
          void stage.offsetWidth;
          stage.classList.add(isUltimate ? 'bfx-shake-lg' : 'bfx-shake-sm');
        }
      }

      let judgeCls = 'is-hit';
      let judgeTxt = isWisdom ? '지혜의 빛!' : (isCrit ? 'CRITICAL HIT!' : 'GOOD HIT!');
      if (isUltimate) {
        judgeCls = 'is-excellent';
        judgeTxt = 'EXCELLENT! 필살기!';
        if (MythRPG.audio && MythRPG.audio.playAttack) {
          MythRPG.audio.playAttack('sky_thunder');
        }
        ultCharge = 0;
        global.setTimeout(updateHeroHud, 500);
      } else if (!isWisdom && combo >= 2) {
        judgeCls = 'is-great';
        judgeTxt = (isCrit ? 'CRITICAL ' : '') + combo + ' COMBO!';
      }

      const overlayHTML =
        '<div class="bfx-flash"></div>' +
        (isUltimate ? '<div class="bfx-ult-cutin"></div>' : '') +
        '<div class="bfx-judge-pop ' + judgeCls + '">' + judgeTxt + '</div>';

      spawnOverlay(overlayHTML, 900);
    }, impactDelay);
  }

  function onGuard() {
    if (!rootEl) return;
    combo = 0;
    updateHeroHud();

    const arena3d = getArena3D();
    if (arena3d) {
      arena3d.playGuard();
      global.setTimeout(function () {
        if (!rootEl || !document.body.contains(rootEl)) return;
        spawnOverlay('<div class="bfx-judge-pop is-guard">GUARD! 방패로 막았다!</div>', 750);
      }, 170);
      return;
    }

    const monsterEl = rootEl.querySelector('.bs-monster-wrap');
    if (monsterEl) {
      monsterEl.classList.remove('bfx-mon-counter');
      void monsterEl.offsetWidth;
      monsterEl.classList.add('bfx-mon-counter');
    }

    const shieldSVG =
      '<svg class="bfx-guard-shield" viewBox="0 0 64 72" aria-hidden="true">' +
        '<path d="M32 4 L58 14 V34 C58 50 46 62 32 68 C18 62 6 50 6 34 V14 Z" ' +
              'fill="rgba(250,204,21,0.38)" stroke="#FEF08A" stroke-width="4" stroke-linejoin="round"/>' +
        '<path d="M32 14 L48 20 V34 C48 44 40 52 32 57 C24 52 16 44 16 34 V20 Z" ' +
              'fill="rgba(56,189,248,0.45)" stroke="#FFFFFF" stroke-width="2.5"/>' +
      '</svg>' +
      '<div class="bfx-judge-pop is-guard">GUARD! 방패로 막았다!</div>';

    spawnOverlay(shieldSVG, 750);
  }

  function onNextQuestion() {
    if (!rootEl) return;
    startCritTimer();
  }

  function detach() {
    stopCritTimer();
    if (fxTimer) {
      global.clearTimeout(fxTimer);
      fxTimer = null;
    }
    rootEl = null;
  }

  MythRPG.battleFx = {
    initStage: initStage,
    onHit: onHit,
    onGuard: onGuard,
    onNextQuestion: onNextQuestion,
    detach: detach
  };
})(window);
