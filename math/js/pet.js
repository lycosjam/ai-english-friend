/* =========================================================
   js/pet.js · Stitch 시안 ③ 용용이 5종 SVG 옷장 · 말랑 애니메이션 · 별도장 출석부
   ========================================================= */
(function (global) {
  'use strict';
  const SemApp = (global.SemApp = global.SemApp || {});

  const PET_IMAGES = {
    dragon: 'assets/img/pet-dragon-3d.jpg',
    bunny: 'assets/img/pet-bunny-3d.jpg',
    robocat: 'assets/img/pet-robocat-3d.jpg'
  };

  let lastAnim = ''; // 'munch' | 'jump' | 'wiggle'
  let lastFx = '';   // 'apple' | 'ball' | 'heart'
  let lastSpeech = '안녕! 오늘도 같이 수학 모험할까?';

  function renderPetSVG(pet, sizePx) {
    const species = SemApp.state.PET_SPECIES[pet.species] || SemApp.state.PET_SPECIES.dragon;
    const stage = SemApp.state.getPetStage(pet.xp || 0);
    const imgSrc = PET_IMAGES[pet.species] || PET_IMAGES.dragon;
    const sz = sizePx || 148;
    const accSvg = (pet.equippedItem && SemApp.mascots)
      ? SemApp.mascots.petAccessorySVG(pet.equippedItem)
      : '';
    const glow = stage >= 2 ? 'box-shadow:0 0 0 6px rgba(250,204,21,0.35), 0 12px 24px rgba(30,41,59,0.16);' : '';

    return (
      '<div class="pet-avatar-stage" style="width:' + sz + 'px;height:' + sz + 'px;">' +
        '<div class="clay-badge-circle" style="width:' + sz + 'px;height:' + sz + 'px;' + glow + '">' +
          '<img src="' + imgSrc + '" alt="' + species.name + '" class="clay-img" style="width:' + Math.round(sz * 0.88) + 'px;height:' + Math.round(sz * 0.88) + 'px;" />' +
        '</div>' +
        accSvg +
      '</div>'
    );
  }

  function renderPetAndAttendancePage(container) {
    const profile = SemApp.state.getActiveProfile();
    if (!profile) return;

    const pet = profile.pet;
    const species = SemApp.state.PET_SPECIES[pet.species] || SemApp.state.PET_SPECIES.dragon;
    const stage = SemApp.state.getPetStage(pet.xp || 0);
    const nextXp = SemApp.state.STAGE_XP[stage + 1];
    const prevXp = SemApp.state.STAGE_XP[stage];
    const xpPct = nextXp ? Math.min(100, Math.round(((pet.xp - prevXp) / (nextXp - prevXp)) * 100)) : 100;

    const now = new Date();
    const y = now.getFullYear();
    const m = now.getMonth();
    const firstDow = new Date(y, m, 1).getDay();
    const daysInMonth = new Date(y, m + 1, 0).getDate();
    const todayKey = SemApp.state.getTodayKey();

    let calCells = ['일', '월', '화', '수', '목', '금', '토'].map(function (d) {
      return '<div class="cal-head">' + d + '</div>';
    }).join('');
    for (let i = 0; i < firstDow; i++) calCells += '<div></div>';
    for (let d = 1; d <= daysInMonth; d++) {
      const k = y + '-' + String(m + 1).padStart(2, '0') + '-' + String(d).padStart(2, '0');
      const rec = profile.daily[k];
      const stamped = rec && rec.stamped;
      const isToday = k === todayKey;
      calCells +=
        '<div class="cal-day' + (stamped ? ' stamped' : '') + (isToday ? ' today' : '') + '">' +
          '<span>' + d + '</span>' +
          (stamped ? '<span class="cal-stamp">⭐</span>' : '') +
        '</div>';
    }

    const milestones = [
      { days: 3, reward: 20, label: '3일 달성' },
      { days: 7, reward: 45, label: '7일 달성' },
      { days: 14, reward: 80, label: '14일 완주' }
    ].map(function (ms) {
      const claimed = profile.claimedMilestones.indexOf(ms.days) !== -1;
      const ready = !claimed && (profile.bestStreak || 0) >= ms.days;
      return (
        '<button class="btn btn-sm ' + (ready ? 'btn-gold' : 'btn-soft') + '" data-milestone="' + ms.days + '" ' + (ready ? '' : 'disabled') + '>' +
          (claimed ? '✅ ' + ms.label : (ready ? '🎁 ' + ms.label + ' (+' + ms.reward + '★)' : '🔒 ' + ms.label)) +
        '</button>'
      );
    }).join('');

    const wardrobeHtml = SemApp.state.PET_ACCESSORIES.map(function (it) {
      const owned = pet.ownedItems.indexOf(it.id) !== -1;
      const equipped = pet.equippedItem === it.id;
      return (
        '<button class="btn btn-sm ' + (equipped ? 'btn-success' : owned ? 'btn-outline' : 'btn-soft') + '" style="flex-direction:column;gap:2px;padding:7px 6px;height:auto;" data-item="' + it.id + '">' +
          '<span style="font-size:20px;">' + it.emoji + '</span>' +
          '<span style="font-size:11px;">' + it.name + '</span>' +
          '<span style="font-size:10px;opacity:0.85;">' + (equipped ? '착용중 ✓' : owned ? '입히기' : it.cost + '★') + '</span>' +
        '</button>'
      );
    }).join('');

    const fxEmoji = lastFx === 'apple' ? '🍎' : (lastFx === 'ball' ? '⚽' : (lastFx === 'heart' ? '💕' : ''));
    const animClass = lastAnim ? ('anim-' + lastAnim) : '';

    container.innerHTML =
      '<div style="max-width:980px;margin:0 auto;padding:12px 14px 24px;">' +
        '<div class="home-grid">' +
          '<div class="card" style="padding:14px;">' +
            '<div class="pet-stage-garden">' +
              '<div style="display:flex;justify-content:space-between;align-items:center;width:100%;">' +
                '<span class="pill pill-purple">👑 Lv.' + (stage + 1) + ' ' + species.stages[stage] + '</span>' +
                '<span class="pill pill-gold">⭐ ' + profile.stars + '</span>' +
              '</div>' +
              '<div style="background:#FFFFFF;padding:5px 12px;border-radius:999px;font-size:12px;font-weight:900;color:#1E293B;box-shadow:0 3px 8px rgba(0,0,0,0.08);margin-top:6px;">' + lastSpeech + '</div>' +
              '<div style="position:relative;" class="' + animClass + '">' +
                renderPetSVG(pet, 146) +
                (fxEmoji ? '<span class="pet-fx-fly ' + lastFx + '">' + fxEmoji + '</span>' : '') +
              '</div>' +
              '<div style="font-size:13px;font-weight:900;color:#14532D;margin-top:4px;">🌱 🌼 🦋 🌷 🌱</div>' +
            '</div>' +

            '<div style="margin-top:10px;">' +
              '<div style="display:flex;justify-content:space-between;font-size:12px;font-weight:900;color:#475569;margin-bottom:4px;">' +
                '<span>⭐ 성장 경험치 (EXP)</span>' +
                '<span style="color:#2563EB;">' + (nextXp ? pet.xp + ' / ' + nextXp + ' EXP' : 'MAX 전설!') + '</span>' +
              '</div>' +
              '<div class="progress-track"><div class="progress-fill" style="width:' + xpPct + '%;background:linear-gradient(90deg,#4ADE80,#38BDF8,#F59E0B);"></div></div>' +
            '</div>' +

            '<div class="pet-actions-row">' +
              '<button class="btn btn-pink btn-sm" id="pet-feed">🍎 사과 주기<br><small>8★ (+18XP)</small></button>' +
              '<button class="btn btn-primary btn-sm" id="pet-play">⚽ 공놀이<br><small>5★ (+12XP)</small></button>' +
              '<button class="btn btn-gold btn-sm" id="pet-cheer">💕 쓰다듬기<br><small>무료</small></button>' +
            '</div>' +

            '<div style="margin-top:12px;">' +
              '<div style="font-size:13px;font-weight:900;margin-bottom:6px;">🧸 ' + pet.nickname + '의 보물 옷장 (5종 SVG 아이템)</div>' +
              '<div style="display:grid;grid-template-columns:repeat(5,1fr);gap:6px;">' + wardrobeHtml + '</div>' +
            '</div>' +
          '</div>' +

          '<div class="card">' +
            '<div style="display:flex;justify-content:space-between;align-items:center;">' +
              '<h2 class="section-title" style="margin:0;">📅 ' + y + '년 ' + (m + 1) + '월 별도장 출석부</h2>' +
              '<span class="pill pill-pink">🔥 ' + (profile.streak || 0) + '일 연속</span>' +
            '</div>' +
            '<p style="margin:6px 0 8px;font-size:12px;color:#64748B;font-weight:700;">매일 연산 모험을 마치면 황금 별도장이 쾅 찍히고 +15★를 받아요!</p>' +
            '<div class="calendar-grid">' + calCells + '</div>' +
            '<div style="margin-top:14px;">' +
              '<div style="font-size:13px;font-weight:900;margin-bottom:6px;">🎁 출석 스트릭 보물상자 (최고 ' + (profile.bestStreak || 0) + '일)</div>' +
              '<div style="display:flex;flex-wrap:wrap;gap:6px;">' + milestones + '</div>' +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>';

    // Reset one-shot animations after render
    lastAnim = '';
    lastFx = '';

    container.querySelector('#pet-feed').addEventListener('click', function () {
      const res = SemApp.state.interactPet('feed');
      if (!res.ok) { SemApp.sound.playWrong(); SemApp.app.showToast('별이 부족해요! (8★ 필요)'); return; }
      lastAnim = 'munch'; lastFx = 'apple';
      lastSpeech = res.evolved ? '우와아! 사과 먹고 더 멋지게 진화했어! 🎉' : '아삭아삭! 사과가 정말 맛있어! 🍎';
      if (res.evolved) { SemApp.sound.playEvolve(); SemApp.sound.burstConfetti(30); }
      else SemApp.sound.playCorrect();
      if (SemApp.speech) SemApp.speech.speak(lastSpeech);
      SemApp.app.render();
    });

    container.querySelector('#pet-play').addEventListener('click', function () {
      const res = SemApp.state.interactPet('play');
      if (!res.ok) { SemApp.sound.playWrong(); SemApp.app.showToast('별이 부족해요! (5★ 필요)'); return; }
      lastAnim = 'jump'; lastFx = 'ball';
      lastSpeech = res.evolved ? '공놀이하다가 레벨 업! 신난다! 🚀' : '폴짝폴짝! 공놀이 너무 재밌어! ⚽';
      if (res.evolved) { SemApp.sound.playEvolve(); SemApp.sound.burstConfetti(30); }
      else SemApp.sound.playCorrect();
      if (SemApp.speech) SemApp.speech.speak(lastSpeech);
      SemApp.app.render();
    });

    container.querySelector('#pet-cheer').addEventListener('click', function () {
      lastAnim = 'wiggle'; lastFx = 'heart';
      lastSpeech = profile.name + ' 손길이 제일 따뜻해~ 💕';
      SemApp.sound.playTap();
      if (SemApp.speech) SemApp.speech.speak(lastSpeech);
      SemApp.app.render();
    });

    container.querySelectorAll('[data-item]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const res = SemApp.state.buyOrEquipItem(btn.getAttribute('data-item'));
        if (!res.ok) { SemApp.sound.playWrong(); SemApp.app.showToast('별이 부족해요! 문제를 더 풀어 별을 모아보세요.'); return; }
        lastAnim = 'wiggle'; lastFx = 'heart';
        lastSpeech = res.bought ? '새 아이템 정말 멋지다! 고마워! ✨' : (res.equipped ? '짜잔! 나 잘 어울리지?' : '잠깐 벗어 둘게!');
        SemApp.sound.playCorrect();
        SemApp.sound.burstConfetti(16);
        SemApp.app.render();
      });
    });

    container.querySelectorAll('[data-milestone]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const res = SemApp.state.claimMilestone(Number(btn.getAttribute('data-milestone')));
        if (res.ok) {
          SemApp.sound.playVictory();
          SemApp.sound.burstConfetti(30);
          SemApp.app.showToast('🎁 보물상자 개봉! +' + res.reward + '★ 획득!');
          SemApp.app.render();
        }
      });
    });
  }

  SemApp.pet = {
    PET_IMAGES: PET_IMAGES,
    renderPetSVG: renderPetSVG,
    renderPetAndAttendancePage: renderPetAndAttendancePage
  };
})(window);
