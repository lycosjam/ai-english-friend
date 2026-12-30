/* =========================================================
   math-world/js/quiz/unified-inputs-bind.js · 확장 5종 + 과정 빈칸(calc-steps) + 몫/나머지(div-rem) 입력 바인더
   - WorldApp._quizUnified.inputsBind 등록 (unified-inputs-html.js 직후 로드)
   ========================================================= */
(function (global) {
  'use strict';
  const WorldApp = (global.WorldApp = global.WorldApp || {});
  const ns = (WorldApp._quizUnified = WorldApp._quizUnified || {});
  const core = ns.core || {};
  const escHtml = core.escHtml;
  const normalizeAns = core.normalizeAns;
  const checkAnswer = core.checkAnswer;
  const renderUnifiedVisual = core.renderUnifiedVisual;
  const fitModalVisuals = core.fitModalVisuals;
  const stopAllTts = core.stopAllTts;

  function bindExtendedInputMode(mode, q, hooks) {
    const isLocked = hooks.isLocked || function () { return false; };
    const onSubmit = hooks.onSubmit || function () {};
    const onTap = hooks.onTap || function () {
      if (global.MathBank && global.MathBank.sound && global.MathBank.sound.playTap) {
        global.MathBank.sound.playTap();
      }
    };

    if (mode === 'decimal') {
      const disp = document.getElementById('mwq-num-disp');
      const valEl = document.getElementById('mwq-num-val');
      const kp = document.getElementById('mwq-keypad');
      const sb = document.getElementById('mwq-submit');
      let typed = '';
      function refresh() {
        if (disp && valEl) {
          disp.classList.toggle('is-empty', !typed);
          valEl.textContent = typed || '소수 입력';
        }
        if (sb) sb.disabled = (!typed || typed === '.');
      }
      function handleKey(k) {
        if (isLocked()) return;
        if (k === 'del') {
          typed = typed.slice(0, -1);
          refresh();
          onTap();
        } else if (k === 'ok') {
          if (typed && typed !== '.') onSubmit(typed);
        } else if (k === '.') {
          if (typed.indexOf('.') === -1 && typed.length < 7) {
            typed = typed ? (typed + '.') : '0.';
            refresh();
            onTap();
          }
        } else if (/^\d$/.test(k) && typed.length < 8) {
          typed += k;
          refresh();
          onTap();
        }
      }
      if (kp) {
        kp.addEventListener('click', function (e) {
          const btn = e.target.closest('[data-key]');
          if (!btn || isLocked()) return;
          handleKey(btn.getAttribute('data-key'));
        });
      }
      if (sb) {
        sb.addEventListener('click', function () {
          if (!isLocked() && typed && typed !== '.') onSubmit(typed);
        });
      }
      return {
        reset: function () { typed = ''; refresh(); },
        onKeyDown: function (e) {
          if (e.key >= '0' && e.key <= '9') { e.preventDefault(); handleKey(e.key); }
          else if (e.key === '.') { e.preventDefault(); handleKey('.'); }
          else if (e.key === 'Backspace') { e.preventDefault(); handleKey('del'); }
          else if (e.key === 'Enter') { e.preventDefault(); handleKey('ok'); }
        }
      };
    }

    if (mode === 'multi-slot') {
      const bar = document.getElementById('mwq-mslot-bar');
      const okBtn = document.getElementById('mwq-kp-ok');
      const kp = document.getElementById('mwq-keypad');
      const slots = q.slots;
      const vals = slots.map(function () { return ''; });
      let activeIdx = 0;
      function refresh() {
        slots.forEach(function (s, idx) {
          const el = document.getElementById('mwq-mslot-val-' + idx);
          if (el) el.textContent = vals[idx] || '?';
        });
        if (bar) {
          bar.querySelectorAll('[data-mslot-idx]').forEach(function (b) {
            const i = Number(b.getAttribute('data-mslot-idx'));
            b.classList.toggle('is-active', i === activeIdx);
            b.classList.toggle('is-filled', !!vals[i]);
          });
        }
        if (okBtn) okBtn.textContent = vals.every(Boolean) ? '정답 확인' : '다음 칸 ↵';
      }
      if (bar) {
        bar.addEventListener('click', function (e) {
          if (isLocked()) return;
          const b = e.target.closest('[data-mslot-idx]');
          if (!b) return;
          activeIdx = Math.max(0, Math.min(slots.length - 1, Number(b.getAttribute('data-mslot-idx'))));
          refresh();
          onTap();
        });
      }
      function handleKey(k) {
        if (isLocked()) return;
        if (k === 'del') {
          if (vals[activeIdx]) vals[activeIdx] = vals[activeIdx].slice(0, -1);
          else if (activeIdx > 0) activeIdx--;
          refresh();
          onTap();
        } else if (k === 'ok') {
          const emptyIdx = vals.findIndex(function (v) { return !v; });
          if (emptyIdx !== -1) {
            activeIdx = emptyIdx;
            refresh();
            onTap();
          } else {
            onSubmit(vals.slice());
          }
        } else if (/^\d$/.test(k)) {
          const maxLen = Math.max(1, Number(slots[activeIdx].maxLen) || 3);
          if (vals[activeIdx].length < maxLen) {
            vals[activeIdx] += k;
            refresh();
            onTap();
          }
        }
      }
      if (kp) {
        kp.addEventListener('click', function (e) {
          const btn = e.target.closest('[data-key]');
          if (!btn || isLocked()) return;
          handleKey(btn.getAttribute('data-key'));
        });
      }
      return {
        reset: function () {
          for (let i = 0; i < vals.length; i++) vals[i] = '';
          activeIdx = 0;
          refresh();
        },
        onKeyDown: function (e) {
          if (e.key >= '0' && e.key <= '9') { e.preventDefault(); handleKey(e.key); }
          else if (e.key === 'Backspace') { e.preventDefault(); handleKey('del'); }
          else if (e.key === 'Enter') { e.preventDefault(); handleKey('ok'); }
          else if (e.key === 'Tab' || e.key === 'ArrowRight') {
            e.preventDefault(); activeIdx = (activeIdx + 1) % slots.length; refresh();
          } else if (e.key === 'ArrowLeft') {
            e.preventDefault(); activeIdx = (activeIdx - 1 + slots.length) % slots.length; refresh();
          }
        }
      };
    }

    if (mode === 'fraction') {
      const bar = document.getElementById('mwq-frac-bar');
      const toggleBtn = document.getElementById('mwq-frac-toggle');
      const okBtn = document.getElementById('mwq-kp-ok');
      const kp = document.getElementById('mwq-keypad');
      const hasWhole = String(q.answer || '').trim().indexOf(' ') !== -1;
      const slotOrder = hasWhole ? ['whole', 'den', 'num'] : ['den', 'num'];
      const initFocus = (q.fractionFocus === 'num' || (hasWhole && q.fractionFocus === 'whole')) ? q.fractionFocus : 'den';
      let active = initFocus;
      const vals = { whole: '', num: '', den: '' };
      function refresh() {
        ['whole', 'num', 'den'].forEach(function (k) {
          const el = document.getElementById('mwq-frac-' + k);
          if (el) el.textContent = vals[k] || '?';
        });
        if (bar) {
          bar.querySelectorAll('[data-frac-slot]').forEach(function (b) {
            const s = b.getAttribute('data-frac-slot');
            b.classList.toggle('is-active', s === active);
            b.classList.toggle('is-filled', !!vals[s]);
          });
        }
        const ready = vals.num && vals.den && (!hasWhole || vals.whole);
        if (okBtn) okBtn.textContent = ready ? '정답 확인' : '다음 칸 ↵';
      }
      if (bar) {
        bar.addEventListener('click', function (e) {
          if (isLocked()) return;
          const b = e.target.closest('[data-frac-slot]');
          if (!b) return;
          active = b.getAttribute('data-frac-slot');
          refresh();
          onTap();
        });
      }
      if (toggleBtn) {
        toggleBtn.addEventListener('click', function () {
          if (isLocked()) return;
          active = active === 'den' ? 'num' : 'den';
          refresh();
          onTap();
        });
      }
      function handleKey(k) {
        if (isLocked()) return;
        if (k === 'del') {
          if (vals[active]) vals[active] = vals[active].slice(0, -1);
          else active = active === 'num' ? 'den' : (hasWhole && active === 'den' ? 'whole' : active);
          refresh();
          onTap();
        } else if (k === 'ok') {
          if (!vals.den) { active = 'den'; refresh(); }
          else if (!vals.num) { active = 'num'; refresh(); }
          else if (hasWhole && !vals.whole) { active = 'whole'; refresh(); }
          else {
            onSubmit(hasWhole ? (vals.whole + ' ' + vals.num + '/' + vals.den) : (vals.num + '/' + vals.den));
          }
        } else if (/^\d$/.test(k) && vals[active].length < 3) {
          vals[active] += k;
          refresh();
          onTap();
        }
      }
      if (kp) {
        kp.addEventListener('click', function (e) {
          const btn = e.target.closest('[data-key]');
          if (!btn || isLocked()) return;
          handleKey(btn.getAttribute('data-key'));
        });
      }
      return {
        reset: function () { vals.whole = ''; vals.num = ''; vals.den = ''; active = initFocus; refresh(); },
        onKeyDown: function (e) {
          if (e.key >= '0' && e.key <= '9') { e.preventDefault(); handleKey(e.key); }
          else if (e.key === 'Backspace') { e.preventDefault(); handleKey('del'); }
          else if (e.key === 'Enter') { e.preventDefault(); handleKey('ok'); }
          else if (e.key === 'Tab' || e.key === 'ArrowUp' || e.key === 'ArrowDown') {
            e.preventDefault();
            active = slotOrder[(slotOrder.indexOf(active) + 1) % slotOrder.length];
            refresh();
          }
        }
      };
    }

    if (mode === 'chip-pad') {
      const pickedEl = document.getElementById('mwq-chip-picked');
      const gridEl = document.getElementById('mwq-chip-grid');
      const backBtn = document.getElementById('mwq-chip-back');
      const clearBtn = document.getElementById('mwq-chip-clear');
      const sb = document.getElementById('mwq-submit');
      const sep = q.chipSeparator != null ? q.chipSeparator : ' ';
      let picked = [];
      function refresh() {
        if (pickedEl) {
          if (!picked.length) {
            pickedEl.classList.add('is-empty');
            pickedEl.textContent = '아래 칩을 눌러 답을 완성하세요';
          } else {
            pickedEl.classList.remove('is-empty');
            pickedEl.innerHTML = picked.map(function (c) {
              return '<span class="mwq-chip-pill">' + escHtml(c) + '</span>';
            }).join('');
          }
        }
        if (sb) sb.disabled = picked.length === 0;
      }
      if (gridEl) {
        gridEl.addEventListener('click', function (e) {
          if (isLocked()) return;
          const b = e.target.closest('[data-mwq-chip]');
          if (!b) return;
          picked.push(b.getAttribute('data-mwq-chip'));
          refresh();
          onTap();
        });
      }
      if (backBtn) backBtn.addEventListener('click', function () {
        if (isLocked() || !picked.length) return;
        picked.pop(); refresh(); onTap();
      });
      if (clearBtn) clearBtn.addEventListener('click', function () {
        if (isLocked()) return;
        picked = []; refresh(); onTap();
      });
      if (sb) sb.addEventListener('click', function () {
        if (!isLocked() && picked.length) onSubmit(picked.join(sep));
      });
      return {
        reset: function () { picked = []; refresh(); },
        onKeyDown: function (e) {
          if (e.key === 'Backspace' && picked.length) { e.preventDefault(); picked.pop(); refresh(); }
          else if (e.key === 'Enter' && picked.length) { e.preventDefault(); onSubmit(picked.join(sep)); }
        }
      };
    }

    if (mode === 'equation') {
      const textEl = document.getElementById('mwq-eq-text');
      const opsEl = document.getElementById('mwq-eq-ops');
      const kp = document.getElementById('mwq-keypad');
      const backBtn = document.getElementById('mwq-eq-back');
      const clearBtn = document.getElementById('mwq-eq-clear');
      const ops = (Array.isArray(q.ops) && q.ops.length) ? q.ops : ['+', '−', '='];
      const maxLen = Math.max(4, Number(q.maxLen) || 20);
      const keyMap = { '+': '+', '-': '−', '−': '−', '*': '×', 'x': '×', 'X': '×', '×': '×', '/': '÷', '÷': '÷', '=': '=', '?': '□' };
      let typed = '';
      function refresh() {
        if (textEl) {
          if (!typed) {
            textEl.classList.add('is-empty');
            textEl.innerHTML = '식 입력<span class="mwq-eq-cursor"></span>';
          } else {
            textEl.classList.remove('is-empty');
            textEl.innerHTML = escHtml(typed) + '<span class="mwq-eq-cursor"></span>';
          }
        }
      }
      function appendEq(ch) {
        if (isLocked() || typed.length >= maxLen) return;
        typed += ch; refresh(); onTap();
      }
      function handleKey(k) {
        if (isLocked()) return;
        if (k === 'del') { typed = typed.slice(0, -1); refresh(); onTap(); }
        else if (k === 'ok') { if (typed) onSubmit(typed); }
        else if (/^\d$/.test(k)) appendEq(k);
      }
      if (opsEl) opsEl.addEventListener('click', function (e) {
        const b = e.target.closest('[data-mwq-op]');
        if (!b || isLocked()) return;
        appendEq(b.getAttribute('data-mwq-op'));
      });
      if (backBtn) backBtn.addEventListener('click', function () { handleKey('del'); });
      if (clearBtn) clearBtn.addEventListener('click', function () {
        if (isLocked()) return; typed = ''; refresh(); onTap();
      });
      if (kp) kp.addEventListener('click', function (e) {
        const b = e.target.closest('[data-key]');
        if (!b || isLocked()) return;
        handleKey(b.getAttribute('data-key'));
      });
      return {
        reset: function () { typed = ''; refresh(); },
        onKeyDown: function (e) {
          if (e.key >= '0' && e.key <= '9') { e.preventDefault(); handleKey(e.key); }
          else if (e.key === 'Backspace') { e.preventDefault(); handleKey('del'); }
          else if (e.key === 'Enter') { e.preventDefault(); handleKey('ok'); }
          else if (keyMap[e.key] && ops.indexOf(keyMap[e.key]) !== -1) {
            e.preventDefault(); appendEq(keyMap[e.key]);
          }
        }
      };
    }

    return null;
  }

  function bindCalcStepsInput(q, ctx) {
    const steps = q.calcSteps;
    const root = ctx.root;
    const visWrap = ctx.visWrap;
    const fbEl = ctx.fbEl;
    const cardEl = ctx.cardEl;
    const isLocked = ctx.isLocked;
    const onStepWrong = ctx.onStepWrong;
    const onSolvedAll = ctx.onSolvedAll;
    const stepFilled = ctx.stepFilled || {};

    const statusEl = document.getElementById('mwq-step-status');
    const disp = document.getElementById('mwq-num-disp');
    const valEl = document.getElementById('mwq-num-val');
    const okBtn = document.getElementById('mwq-kp-ok');
    const kpEl = document.getElementById('mwq-keypad');

    let typed = '';
    let stepIdx = 0;
    let stepWrongIdx = -1;
    let stepBusy = false;
    let stepAdvanceTimer = null;

    function refreshStepUI(doFit, forceSolved) {
      const cur = steps[Math.min(stepIdx, steps.length - 1)];
      if (statusEl && cur) {
        statusEl.textContent = '과정 ' + (Math.min(stepIdx, steps.length - 1) + 1) + ' / ' + steps.length + ' · ' + (cur.label || '빈칸 입력');
      }
      if (okBtn) {
        okBtn.textContent = stepIdx < steps.length - 1 ? '다음 칸 ↵' : '정답!';
      }
      if (disp && valEl) {
        disp.classList.toggle('is-empty', !typed);
        valEl.textContent = typed || '빈칸 입력';
      }
      if (visWrap) {
        const target = visWrap.querySelector('.pc-fit-inner') || visWrap;
        target.innerHTML = renderUnifiedVisual(q, '', false, {
          activeStep: stepIdx,
          filled: stepFilled,
          typed: typed,
          wrongStep: stepWrongIdx,
          solved: !!(forceSolved || isLocked())
        });
        if (doFit) fitModalVisuals(root);
      }
    }

    function isStepCorrectNow(val, cur) {
      const pc = global.MathBank && global.MathBank.problemCard;
      return pc && pc.isStepAnswerCorrect
        ? pc.isStepAnswerCorrect(val, cur)
        : (normalizeAns(val) === normalizeAns(cur.expected));
    }

    function confirmCurrentStep(cur) {
      if (stepBusy || isLocked() || !cur) return;
      if (isStepCorrectNow(typed, cur)) {
        stepBusy = true;
        stepFilled[stepIdx] = cur.display != null ? String(cur.display) : String(cur.expected);
        stepWrongIdx = -1;
        if (fbEl) { fbEl.className = 'quiz-feedback'; fbEl.textContent = ''; }
        if (global.MathBank && global.MathBank.sound) global.MathBank.sound.playTap();
        refreshStepUI(false, false);
        if (stepAdvanceTimer) clearTimeout(stepAdvanceTimer);
        stepAdvanceTimer = setTimeout(function () {
          stepAdvanceTimer = null;
          stepBusy = false;
          typed = '';
          stepIdx++;
          if (isLocked()) return;
          if (stepIdx >= steps.length) {
            stopAllTts();
            refreshStepUI(false, true);
            onSolvedAll();
          } else {
            refreshStepUI(true, false);
          }
        }, 180);
      } else {
        stepBusy = true;
        stepWrongIdx = stepIdx;
        onStepWrong();
        if (global.MythRPG && global.MythRPG.audio) global.MythRPG.audio.playGentleWrong();
        else if (global.MathBank && global.MathBank.sound) global.MathBank.sound.playWrong();
        if (fbEl) {
          fbEl.className = 'quiz-feedback is-bad';
          fbEl.textContent = cur.hint || '앗, 이 빈칸을 다시 계산해 보자!';
        }
        if (cardEl) {
          cardEl.classList.remove('shake');
          void cardEl.offsetWidth;
          cardEl.classList.add('shake');
        }
        refreshStepUI(false, false);
        if (stepAdvanceTimer) clearTimeout(stepAdvanceTimer);
        stepAdvanceTimer = setTimeout(function () {
          stepAdvanceTimer = null;
          stepBusy = false;
          typed = '';
          if (isLocked()) return;
          refreshStepUI(false, false);
        }, 300);
      }
    }

    function handleStepKey(k) {
      if (isLocked() || stepBusy) return;
      const cur = steps[stepIdx];
      if (!cur) return;
      const expLen = Math.max(1, Number(cur.len) || String(cur.expected || '').length);
      const maxLen = Math.max(1, Math.min(6, expLen + 1));
      if (k === 'del') {
        if (global.MathBank && global.MathBank.sound) global.MathBank.sound.playTap();
        typed = typed.slice(0, -1);
        stepWrongIdx = -1;
        refreshStepUI(false, false);
      } else if (k === 'ok') {
        if (!typed) return;
        confirmCurrentStep(cur);
      } else if (/^\d$/.test(k) && typed.length < maxLen) {
        typed += k;
        stepWrongIdx = -1;
        refreshStepUI(false, false);
        if (isStepCorrectNow(typed, cur) || typed.length >= expLen) {
          confirmCurrentStep(cur);
        } else if (global.MathBank && global.MathBank.sound) {
          global.MathBank.sound.playTap();
        }
      }
    }

    if (kpEl) {
      kpEl.addEventListener('click', function (e) {
        const btn = e.target.closest('[data-key]');
        if (!btn || isLocked()) return;
        handleStepKey(btn.getAttribute('data-key'));
      });
    }

    return {
      handleKey: handleStepKey,
      cleanup: function () {
        if (stepAdvanceTimer) {
          clearTimeout(stepAdvanceTimer);
          stepAdvanceTimer = null;
        }
      }
    };
  }

  function bindDivRemInput(q, ctx) {
    const isLocked = ctx.isLocked;
    const onSolved = ctx.onSolved;
    const onWrong = ctx.onWrong;

    const qrBar = document.getElementById('mwq-qr-bar');
    const qValEl = document.getElementById('mwq-qr-q');
    const rValEl = document.getElementById('mwq-qr-r');
    const okBtn = document.getElementById('mwq-kp-ok');
    const kpEl = document.getElementById('mwq-keypad');

    let qrActive = 'q';
    let qTyped = '';
    let rTyped = '';

    function refreshQR() {
      if (qValEl) qValEl.textContent = qTyped || '?';
      if (rValEl) rValEl.textContent = rTyped || '?';
      if (qrBar) {
        qrBar.querySelectorAll('[data-qr-slot]').forEach(function (b) {
          const s = b.getAttribute('data-qr-slot');
          b.classList.toggle('is-active', s === qrActive);
          b.classList.toggle('is-filled', s === 'q' ? !!qTyped : !!rTyped);
        });
      }
      if (okBtn) {
        okBtn.textContent = (qTyped && rTyped) ? '정답!' : (qrActive === 'q' ? '다음 칸 ↵' : '정답!');
      }
    }

    if (qrBar) {
      qrBar.addEventListener('click', function (e) {
        if (isLocked()) return;
        const slotBtn = e.target.closest('[data-qr-slot]');
        if (!slotBtn) return;
        qrActive = slotBtn.getAttribute('data-qr-slot') === 'r' ? 'r' : 'q';
        refreshQR();
        if (global.MathBank && global.MathBank.sound) global.MathBank.sound.playTap();
      });
    }

    function handleQRKey(k) {
      if (isLocked()) return;
      if (k === 'del') {
        if (global.MathBank && global.MathBank.sound) global.MathBank.sound.playTap();
        if (qrActive === 'r') {
          if (rTyped) rTyped = rTyped.slice(0, -1);
          else qrActive = 'q';
        } else {
          qTyped = qTyped.slice(0, -1);
        }
        refreshQR();
      } else if (k === 'ok') {
        if (qTyped && !rTyped) {
          qrActive = 'r';
          refreshQR();
          if (global.MathBank && global.MathBank.sound) global.MathBank.sound.playTap();
        } else if (!qTyped && rTyped) {
          qrActive = 'q';
          refreshQR();
        } else if (qTyped && rTyped) {
          stopAllTts();
          if (checkAnswer(qTyped + '…' + rTyped, q)) {
            onSolved();
          } else {
            qTyped = '';
            rTyped = '';
            qrActive = 'q';
            refreshQR();
            onWrong();
          }
        }
      } else if (/^\d$/.test(k)) {
        if (qrActive === 'q' && qTyped.length < 4) {
          if (global.MathBank && global.MathBank.sound) global.MathBank.sound.playTap();
          qTyped += k;
          refreshQR();
        } else if (qrActive === 'r' && rTyped.length < 2) {
          if (global.MathBank && global.MathBank.sound) global.MathBank.sound.playTap();
          rTyped += k;
          refreshQR();
        }
      }
    }

    if (kpEl) {
      kpEl.addEventListener('click', function (e) {
        const btn = e.target.closest('[data-key]');
        if (!btn || isLocked()) return;
        handleQRKey(btn.getAttribute('data-key'));
      });
    }

    return {
      handleKey: handleQRKey,
      switchSlot: function () {
        qrActive = qrActive === 'q' ? 'r' : 'q';
        refreshQR();
      }
    };
  }

  ns.inputsBind = {
    bindExtendedInputMode: bindExtendedInputMode,
    bindCalcStepsInput: bindCalcStepsInput,
    bindDivRemInput: bindDivRemInput
  };
})(window);
