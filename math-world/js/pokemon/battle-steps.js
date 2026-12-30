/* =========================================================
   js/pokemon/battle-steps.js · 배틀 1·2단계(4·6스텝), 회심의 일격(마이크), 3D 포획 & 홀로그램 보상 UI
   ========================================================= */
import { playSound, bindTouchSpeak } from './key-steps.js?v=20261207f';
import { playBallSfx } from './battle-sfx.js?v=20261230a';

const WorldApp = (window.WorldApp = window.WorldApp || {});

export function createBattleSteps(ctx) {
  const {
    dex,
    engine,
    root,
    partner,
    enemy,
    enemyId,
    wordObj,
    cleanEn,
    prog,
    onProgressSaved,
    onBattleCleared,
    onPartnerChanged,
    onExitMidway,
    onNextCycle,
    isClosed,
    isCapturing,
    setCapturing,
    setPhase,
    updateStageSteps,
    updateHpBar,
    spawnFloatingDamage,
    setCaptureBanner,
    closeAndDispose
  } = ctx;

  let _activeMicCleanup = null;

  function cleanupActiveMic() {
    if (typeof _activeMicCleanup === 'function') {
      const fn = _activeMicCleanup;
      _activeMicCleanup = null;
      try { fn(); } catch (_) {}
    }
  }

  /* ----- 배틀 1단계: 4스텝 (영단어 빈칸 + 바로 아래 한글 뜻) ----- */
  function renderStep4() {
    const panel = document.getElementById('pk-battle-panel');
    if (!panel || isClosed()) return;
    updateStageSteps('step4');
    const mask = dex.buildExMaskData(wordObj);
    const slots = mask.slots;
    const blocks = mask.blocks;
    let attackLocked = false;

    function draw() {
      const slotHtml = slots.map((s, idx) => {
        if (s.fixed) return '<span class="pk-s4-slot is-fixed">' + s.ch + '</span>';
        return '<button type="button" class="pk-s4-slot is-blank' + (s.filled ? ' is-filled' : '') + '" data-sidx="' + idx + '">' + (s.filled ? s.userCh : '') + '</button>';
      }).join('');

      const blkHtml = blocks.map((b) => (
        '<button type="button" class="pk-s4-blk' + (b.used ? ' is-used' : '') + '" data-bid="' + b.id + '"' + (b.used ? ' disabled' : '') + '>' + b.ch + '</button>'
      )).join('');

      panel.innerHTML =
        '<div class="pk-s4-slots">' + slotHtml + '</div>' +
        '<div class="pk-s4-mean-row">' +
          '<button type="button" class="pk-mean-pill" data-speak-ko="' + wordObj.meaning + '">' + wordObj.meaning + '</button>' +
        '</div>' +
        '<div class="pk-feedback is-glass" id="pk-s4-fb">빈칸에 알맞은 알파벳을 눌러 공격하자!</div>' +
        '<div class="pk-s4-blocks">' + blkHtml + '</div>';

      bindTouchSpeak(panel);

      panel.querySelectorAll('[data-sidx]').forEach((el) => {
        el.addEventListener('click', () => {
          if (attackLocked || (dex.isSpeaking && dex.isSpeaking())) return;
          const si = Number(el.getAttribute('data-sidx'));
          const sl = slots[si];
          if (!sl || sl.fixed || !sl.filled) return;
          const blk = blocks.find((b) => b.id === sl.blockId);
          if (blk) blk.used = false;
          sl.filled = false;
          sl.userCh = '';
          sl.blockId = null;
          draw();
        });
      });

      panel.querySelectorAll('[data-bid]').forEach((el) => {
        el.addEventListener('click', () => {
          if (attackLocked || (dex.isSpeaking && dex.isSpeaking())) return;
          const bid = Number(el.getAttribute('data-bid'));
          const blk = blocks.find((b) => b.id === bid);
          if (!blk || blk.used) return;
          const empty = slots.find((s) => !s.fixed && !s.filled);
          if (!empty) return;
          empty.filled = true;
          empty.userCh = blk.ch;
          empty.blockId = blk.id;
          blk.used = true;
          playSound('pop');

          const allFilled = slots.every((s) => s.fixed || s.filled);
          draw();

          if (allFilled) {
            const ok = slots.every((s) => s.fixed || s.userCh.toLowerCase() === s.ch.toLowerCase());
            const fb = document.getElementById('pk-s4-fb');
            if (ok) {
              attackLocked = true;
              if (fb) { fb.className = 'pk-feedback is-glass is-ok'; fb.textContent = '⚡ 명중! ' + partner.ko + '의 에너지탄 발사!'; }
              playSound('hit');
              prog.step4Done = true;
              onProgressSaved(prog);

              const goNext = () => {
                if (isClosed()) return;
                setPhase('step6');
                renderStep6();
              };
              if (engine && engine.playPokemonBattleAttack) {
                engine.playPokemonBattleAttack({
                  isCritical: false,
                  onImpact: (pos) => {
                    spawnFloatingDamage(pos, '-55 HP!', false);
                    updateHpBar(45);
                  },
                  onComplete: () => setTimeout(goNext, 260)
                });
              } else {
                updateHpBar(45);
                setTimeout(goNext, 800);
              }
            } else {
              if (fb) { fb.className = 'pk-feedback is-glass is-bad'; fb.textContent = '앗, 글자가 조금 달라! 뜻을 눌러 듣고 다시 넣어 보자!'; }
              playSound('bad');
              setTimeout(() => {
                if (isClosed()) return;
                slots.forEach((s) => { if (!s.fixed) { s.filled = false; s.userCh = ''; s.blockId = null; } });
                blocks.forEach((b) => { b.used = false; });
                draw();
              }, 640);
            }
          }
        });
      });
    }

    draw();
  }

  /* ----- 배틀 2단계: 6스텝 (영어 문장 2회 자동 재생 · 보기 선택 후 확인 버튼 제출) ----- */
  function renderStep6() {
    const panel = document.getElementById('pk-battle-panel');
    if (!panel || isClosed()) return;
    updateStageSteps('step6');
    const choices = dex.buildStep6Choices(wordObj);
    const maskedFinal = String(wordObj.sentEn || ('I see {{' + cleanEn + '}}.')).replace(/\{\{.*?\}\}/g, ' [ ___ ] ');
    const fullEn = dex.cleanWordText(wordObj.sentEn || cleanEn);
    let locked = false;
    let selectedIdx = null;

    panel.innerHTML =
      '<div class="pk-s6-sent-box is-glass">' +
        '<button type="button" class="pk-s6-en" data-speak-en="' + fullEn + '">' + maskedFinal + '</button>' +
        '<button type="button" class="pk-s6-ko" data-speak-ko="' + wordObj.sentKo + '">' + wordObj.sentKo + '</button>' +
      '</div>' +
      '<div class="pk-feedback is-glass is-empty" id="pk-s6-fb"></div>' +
      '<div class="pk-choice-grid pk-choice-grid-3d">' +
        choices.map((c, idx) => (
          '<button type="button" class="pk-choice-btn pk-choice-3d is-en" data-s6idx="' + idx + '">' + c.word + '</button>'
        )).join('') +
      '</div>' +
      '<button type="button" class="w-primary-btn is-green pk-confirm-btn pk-s6-confirm" id="pk-s6-submit" disabled>확인</button>';

    bindTouchSpeak(panel);

    dex.speakSequence([
      { text: '문장에 알맞은 영단어를 골라 공격하자', lang: 'ko', pauseMs: 360 },
      { text: fullEn, lang: 'en', pauseMs: 440 },
      { text: fullEn, lang: 'en', pauseMs: 0 }
    ]);

    const submitBtn = document.getElementById('pk-s6-submit');
    const choiceBtns = Array.from(panel.querySelectorAll('[data-s6idx]'));

    choiceBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        if (locked || btn.disabled || (dex.isSpeaking && dex.isSpeaking())) return;
        const idx = Number(btn.getAttribute('data-s6idx'));
        selectedIdx = idx;
        choiceBtns.forEach((b) => b.classList.toggle('is-selected', b === btn));
        if (submitBtn) submitBtn.disabled = false;
        playSound('pop');
        dex.speakEnglish(choices[idx].word);
      });
    });

    if (submitBtn) {
      submitBtn.addEventListener('click', () => {
        if (locked || selectedIdx === null || (dex.isSpeaking && dex.isSpeaking())) return;
        const pick = choices[selectedIdx];
        const btn = choiceBtns[selectedIdx];
        const fb = document.getElementById('pk-s6-fb');
        if (pick.isCorrect) {
          locked = true;
          if (btn) {
            btn.classList.remove('is-selected');
            btn.classList.add('is-correct');
          }
          submitBtn.disabled = true;
          if (fb) {
            fb.className = 'pk-feedback is-glass is-ok';
            fb.textContent = '💥 대성공! ' + enemy.ko + '의 체력이 간당간당해!';
          }
          playSound('hit');
          prog.step6Done = true;
          onProgressSaved(prog);

          const goNext = () => {
            if (isClosed()) return;
            setPhase('crit_choice');
            renderCritChoice();
          };
          if (engine && engine.playPokemonBattleAttack) {
            engine.playPokemonBattleAttack({
              isCritical: false,
              onImpact: (pos) => {
                spawnFloatingDamage(pos, '-35 HP!', false);
                updateHpBar(10);
              },
              onComplete: () => setTimeout(goNext, 260)
            });
          } else {
            updateHpBar(10);
            setTimeout(goNext, 800);
          }
        } else {
          if (btn) {
            btn.classList.remove('is-selected');
            btn.classList.add('is-wrong');
            btn.disabled = true;
          }
          selectedIdx = null;
          submitBtn.disabled = true;
          if (fb) {
            fb.className = 'pk-feedback is-glass is-bad';
            fb.textContent = '아쉬워! 문장을 눌러 듣고 다른 단어를 골라 확인을 눌러 봐!';
          }
          playSound('bad');
        }
      });
    }
  }

  /* ----- 보너스 선택: 회심의 일격 or 바로 몬스터볼 포획 ----- */
  function renderCritChoice() {
    const panel = document.getElementById('pk-battle-panel');
    if (!panel || isClosed()) return;
    updateStageSteps('crit');
    panel.innerHTML =
      '<div class="pk-crit-desc is-glass">' +
        '<b>' + enemy.ko + '</b> 체력이 거의 다 떨어졌어!<br/>원어민 발음을 따라 외쳐 <b>⚡ 회심의 일격(+15캐쉬)</b>으로 마무리할까?' +
      '</div>' +
      '<div class="pk-crit-btns">' +
        '<button type="button" class="pk-glass-cta is-gold" id="pk-try-crit">🎤 회심의 일격 도전! (+15캐쉬)</button>' +
        '<button type="button" class="pk-glass-cta is-catch" id="pk-skip-crit">🔴 바로 몬스터볼 던지기!</button>' +
      '</div>';

    document.getElementById('pk-try-crit').addEventListener('click', () => {
      if (dex.isSpeaking && dex.isSpeaking()) return;
      renderCritMicStep();
    });
    document.getElementById('pk-skip-crit').addEventListener('click', () => {
      if (dex.isSpeaking && dex.isSpeaking()) return;
      startCaptureSequence(0);
    });
  }

  function renderCritMicStep() {
    const panel = document.getElementById('pk-battle-panel');
    if (!panel || isClosed()) return;
    updateStageSteps('crit');
    let listening = false;

    panel.innerHTML =
      '<div class="pk-feedback is-glass" id="pk-crit-fb">🎧 원어민 발음을 잘 들어 보자!</div>' +
      '<div class="pk-crit-replay-row">' +
        '<button type="button" class="pk-mini-glass-btn pk-crit-replay-btn" id="pk-crit-hear">다시 듣기</button>' +
      '</div>' +
      '<div class="pk-mic-zone">' +
        '<button type="button" class="pk-mic-wave-btn" id="pk-crit-mic">' +
          '<span class="pk-mic-ring r1"></span>' +
          '<span class="pk-mic-ring r2"></span>' +
          '<span class="pk-mic-core">🎤</span>' +
          '<span class="pk-mic-lbl" id="pk-mic-lbl">눌러서 공격 외치기!</span>' +
        '</button>' +
        '<button type="button" class="pk-mini-glass-btn is-pass" id="pk-crit-pass">🔴 바로 포획</button>' +
      '</div>';

    const fb = document.getElementById('pk-crit-fb');
    const micBtn = document.getElementById('pk-crit-mic');
    const micLbl = document.getElementById('pk-mic-lbl');

    const hearWord = () => {
      if (dex.isSpeaking && dex.isSpeaking()) return;
      if (fb) { fb.className = 'pk-feedback is-glass'; fb.textContent = '🎧 원어민 발음을 잘 들어 보자!'; }
      dex.speakEnglish(cleanEn, () => {
        if (!isClosed() && fb && !listening) fb.textContent = '🎤 마이크 버튼을 누르고 영단어를 힘차게 외쳐 봐!';
      });
    };
    hearWord();

    document.getElementById('pk-crit-hear').addEventListener('click', hearWord);
    document.getElementById('pk-crit-pass').addEventListener('click', () => {
      if (dex.isSpeaking && dex.isSpeaking()) return;
      cleanupActiveMic();
      startCaptureSequence(0);
    });

    micBtn.addEventListener('click', () => {
      if (listening || isCapturing() || (dex.isSpeaking && dex.isSpeaking())) return;
      listening = true;
      micBtn.classList.add('is-listening');
      if (micLbl) micLbl.textContent = '듣는 중... 크게 외쳐!';
      if (fb) { fb.className = 'pk-feedback is-glass'; fb.textContent = '🎤 지금 영단어를 따라 말해 봐!'; }

      let resolved = false;
      let stream = null;
      let recog = null;
      let aCtx = null;
      let timeoutId = null;

      const stopResources = () => {
        resolved = true;
        listening = false;
        if (timeoutId) { clearTimeout(timeoutId); timeoutId = null; }
        micBtn.classList.remove('is-listening');
        try { if (recog) recog.stop(); } catch (_) {}
        try { if (stream) stream.getTracks().forEach((t) => t.stop()); } catch (_) {}
        try { if (aCtx) aCtx.close(); } catch (_) {}
        recog = null;
        stream = null;
        aCtx = null;
      };

      _activeMicCleanup = stopResources;

      const finishAttempt = (success, heardTxt) => {
        if (resolved) return;
        stopResources();
        if (_activeMicCleanup === stopResources) _activeMicCleanup = null;
        if (isClosed()) return;

        if (success) {
          if (fb) {
            fb.className = 'pk-feedback is-glass is-ok';
            fb.textContent = '⚡ 회심의 일격 발동!' + (heardTxt ? (' ("' + heardTxt + '")') : '') + ' (+15캐쉬!)';
          }
          if (micLbl) micLbl.textContent = '⚡ 크리티컬!';
          playSound('hit');
          if (engine && engine.playPokemonBattleAttack) {
            engine.playPokemonBattleAttack({
              isCritical: true,
              onImpact: (pos) => {
                spawnFloatingDamage(pos, '⚡ 회심의 일격! -100 HP!', true);
                updateHpBar(0);
              },
              onComplete: () => setTimeout(() => startCaptureSequence(15), 320)
            });
          } else {
            updateHpBar(0);
            setTimeout(() => startCaptureSequence(15), 600);
          }
        } else {
          if (micLbl) micLbl.textContent = '🎤 다시 공격 외치기!';
          if (fb) {
            fb.className = 'pk-feedback is-glass is-bad';
            fb.textContent = '조금 더 크게 외쳐 볼까? 발음 흉내만 내도 크리티컬!';
          }
          playSound('bad');
        }
      };

      const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
      if (SR) {
        try {
          recog = new SR();
          recog.lang = 'en-US';
          recog.interimResults = true;
          recog.maxAlternatives = 3;
          recog.onresult = (ev) => {
            let txt = '';
            for (let i = 0; i < ev.results.length; i++) {
              txt += ev.results[i][0].transcript + ' ';
            }
            if (txt.trim().length > 0) finishAttempt(true, txt.trim());
          };
          recog.start();
        } catch (_) {}
      }

      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        navigator.mediaDevices.getUserMedia({ audio: true })
          .then((s) => {
            if (resolved) { s.getTracks().forEach((t) => t.stop()); return; }
            stream = s;
            const AC = window.AudioContext || window.webkitAudioContext;
            if (!AC) return;
            aCtx = new AC();
            const src = aCtx.createMediaStreamSource(s);
            const an = aCtx.createAnalyser();
            an.fftSize = 256;
            src.connect(an);
            const data = new Uint8Array(an.frequencyBinCount);
            let loudFrames = 0;
            const checkVol = () => {
              if (resolved) return;
              an.getByteTimeDomainData(data);
              let sum = 0;
              for (let i = 0; i < data.length; i++) {
                const v = (data[i] - 128) / 128;
                sum += v * v;
              }
              const rms = Math.sqrt(sum / data.length);
              if (rms > 0.042) loudFrames += 1;
              if (loudFrames >= 3) {
                finishAttempt(true, '');
                return;
              }
              requestAnimationFrame(checkVol);
            };
            requestAnimationFrame(checkVol);
          })
          .catch(() => {});
      }

      timeoutId = setTimeout(() => {
        if (!resolved) finishAttempt(false, '');
      }, 2800);
    });
  }

  /* ----- 최종 클리어: 3D 몬스터볼 포획 연출 → 실물 홀로그램 카드 획득 모달 ----- */
  function startCaptureSequence(critBonus) {
    if (isCapturing() || isClosed()) return;
    cleanupActiveMic();
    setCapturing(true);
    updateHpBar(0);

    const panel = document.getElementById('pk-battle-panel');
    if (panel) {
      panel.innerHTML =
        '<div class="pk-capture-dock-msg">' +
          '<div class="pk-capture-ball-ico">🔴</div>' +
          '<div class="pk-capture-dock-txt" id="pk-cap-dock-txt">몬스터볼을 던졌어! ' + enemy.ko + '을(를) 잡는 중...</div>' +
        '</div>';
    }

    const updateDockTxt = (txt) => {
      const el = document.getElementById('pk-cap-dock-txt');
      if (el) el.textContent = txt;
    };

    if (engine && engine.playPokemonBattleCapture) {
      engine.playPokemonBattleCapture({
        onThrow: () => {
          playBallSfx('throw');
          setCaptureBanner('🔴 가라! 몬스터볼!');
        },
        onAbsorb: () => {
          playBallSfx('absorb');
          setCaptureBanner('✨ 붉은 빛으로 ' + enemy.ko + ' 흡수!');
          updateDockTxt(enemy.ko + '이(가) 몬스터볼 안으로 들어갔어!');
        },
        onShake: (num) => {
          playBallSfx('shake');
          const dots = '.'.repeat(num);
          setCaptureBanner('두근두근' + dots + ' (' + num + '/3)');
          updateDockTxt('흔들흔들' + dots + ' 제발 잡혀라! (' + num + '/3)');
        },
        onCaught: (pos) => {
          playBallSfx('click');
          playSound('win');
          dex.playPokeCrySafe(enemyId);
          spawnFloatingDamage(pos, '⭐ 찰칵! 포획 성공!', true);
          setCaptureBanner('🎉 찰칵! 야생 ' + enemy.ko + ' 포획 성공!');
          updateDockTxt('🎉 신난다! ' + enemy.ko + ' 실물 홀로그램 카드를 획득했어!');
          setTimeout(() => showHoloRewardModal(critBonus), 1050);
        }
      });
    } else {
      playBallSfx('click');
      playSound('win');
      dex.playPokeCrySafe(enemyId);
      setTimeout(() => showHoloRewardModal(critBonus), 450);
    }
  }

  function showHoloRewardModal(critBonus) {
    if (isClosed()) return;
    prog.cleared = true;

    const rewardInfo = onBattleCleared({
      enemyId,
      wildId: enemyId,
      wordText: cleanEn,
      critBonus: critBonus || 0,
      critical: (critBonus || 0) > 0
    }) || {};

    const curPk = WorldApp.state.getPokemonState();
    let isNowPartner = (curPk.partnerId || 25) === enemyId;

    const renderReward = () => {
      root.innerHTML =
        '<div class="w-backdrop pk-reward-backdrop">' +
          '<div class="w-modal pk-reward-modal" role="dialog" aria-modal="true" aria-label="포켓몬 홀로그램 카드 획득">' +
            '<div class="w-modal-head pk-modal-head pk-reward-head">' +
              '<h2 class="w-modal-title">🎉 ' + enemy.ko + ' 포획 완료!</h2>' +
              '<button type="button" class="w-close-btn" id="pk-win-close">✕</button>' +
            '</div>' +
            '<div class="w-modal-body pk-reward-body">' +
              '<div class="pk-tilt-hint">👆 카드를 손가락으로 기울여 홀로그램 광택을 감상해 보세요!</div>' +
              dex.renderHoloCardHtml(enemyId, rewardInfo.card || { words: [cleanEn] }, {
                stampWord: cleanEn,
                stampMeaning: wordObj && wordObj.meaning ? wordObj.meaning : ''
              }) +
              '<div class="pk-reward-summary">' +
                '<b>' + enemy.ko + '</b> 실물 홀로그램 카드 획득! ' +
                '<span class="pk-reward-cash">+' + (rewardInfo.bonusCash || (critBonus > 0 ? 20 : 15)) + '캐쉬</span>' +
                (critBonus > 0 ? ' <span class="pk-reward-crit-tag">⚡ 회심의 일격!</span>' : '') +
              '</div>' +
              '<div class="pk-reward-actions">' +
                '<button type="button" class="w-primary-btn ' + (isNowPartner ? 'is-slate' : 'is-gold') + '" id="pk-win-partner"' + (isNowPartner ? ' disabled' : '') + '>' +
                  (isNowPartner ? '⭐ 현재 파트너' : '⭐ 파트너로 지정하기') +
                '</button>' +
                '<div class="pk-reward-row">' +
                  '<button type="button" class="w-primary-btn is-blue" id="pk-win-stay">⚽ 구장 복습</button>' +
                  '<button type="button" class="w-primary-btn is-green" id="pk-win-next">✨ 다음 새 단어!</button>' +
                '</div>' +
              '</div>' +
            '</div>' +
          '</div>' +
        '</div>';

      dex.bindHoloCardTilt(root);
      if (window.gsap) {
        const cardEl = root.querySelector('.pk-holo-card');
        if (cardEl) {
          window.gsap.fromTo(
            cardEl,
            { scale: 0.55, rotateY: -36, opacity: 0 },
            { scale: 1, rotateY: 0, opacity: 1, duration: 0.65, ease: 'back.out(1.45)' }
          );
        }
      }

      const partnerBtn = document.getElementById('pk-win-partner');
      if (partnerBtn && !isNowPartner) {
        partnerBtn.addEventListener('click', () => {
          WorldApp.state.setPokemonPartner(enemyId);
          dex.playPokeCrySafe(enemyId);
          isNowPartner = true;
          onPartnerChanged({ id: enemyId, name: enemy.ko, ko: enemy.ko });
          renderReward();
        });
      }
      document.getElementById('pk-win-close').addEventListener('click', () => {
        closeAndDispose(() => onExitMidway(prog));
      });
      document.getElementById('pk-win-stay').addEventListener('click', () => {
        closeAndDispose(() => onExitMidway(prog));
      });
      document.getElementById('pk-win-next').addEventListener('click', () => {
        closeAndDispose(() => onNextCycle());
      });
    };

    renderReward();
  }

  return {
    renderStep4,
    renderStep6,
    renderCritChoice,
    cleanupActiveMic
  };
}
