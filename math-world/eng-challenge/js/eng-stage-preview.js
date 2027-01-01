/* =========================================================
 * math-world/eng-challenge/js/eng-stage-preview.js
 * 6단계 학습 모달(방식1 가로 4선지 따라쓰기 포함) · 보상상자 · 결과창 · 자율학습
 * ========================================================= */
(function (global) {
  'use strict';
  const EngApp = (global.EngApp = global.EngApp || {});

  function shuffle(arr) {
    const out = arr.slice();
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = out[i]; out[i] = out[j]; out[j] = tmp;
    }
    return out;
  }

  function makeConfuser(word) {
    const clean = EngApp.data.cleanWord(word);
    if (clean.length <= 1) return clean.toLowerCase() === 'i' ? 'e' : 'o';
    const low = clean.toLowerCase();
    const swaps = [['ea','ee'],['ee','ea'],['sh','ch'],['ch','sh'],['th','ph'],['ck','ke'],['b','d'],['a','e'],['i','e'],['o','u']];
    for (let i = 0; i < swaps.length; i++) {
      if (low.indexOf(swaps[i][0]) >= 0) return low.replace(swaps[i][0], swaps[i][1]);
    }
    return low.length >= 2 ? low[1] + low[0] + low.slice(2) : low + 'e';
  }

  function closeModal() {
    const root = document.getElementById('eng-modal-root');
    if (root) root.innerHTML = '';
  }

  function refreshAll() {
    if (EngApp.main && EngApp.main.refreshViews) EngApp.main.refreshViews();
  }

  /* ---------- Study Complete 결과창 ---------- */
  function openCompleteModal(title, sub, wordResults, onClose) {
    const root = document.getElementById('eng-modal-root');
    if (!root) return;
    const esc = EngApp.state.esc;
    const rows = (wordResults || []).map(function (r) {
      const fav = EngApp.state.isFav(r.word);
      return (
        '<div class="res-word-item ' + (r.ok ? 'is-ok' : 'is-bad') + '">' +
          '<div>' +
            '<strong style="font-family:Fredoka,sans-serif;font-size:18px;">' + esc(r.word) + '</strong>' +
            '<span style="margin-left:8px;font-size:13px;font-weight:700;color:#645B50;">' + esc(r.meaning) + '</span>' +
          '</div>' +
          '<button type="button" class="bk-icon-btn' + (fav ? ' is-fav' : '') + '" data-res-fav="' + esc(r.word) + '" aria-label="즐겨찾기">★</button>' +
        '</div>'
      );
    }).join('');

    root.innerHTML =
      '<div class="eng-backdrop">' +
        '<div class="eng-modal" role="dialog" aria-modal="true" aria-label="학습 완료">' +
          '<div class="eng-modal-head">' +
            '<h2 class="eng-modal-title">' + esc(title) + '</h2>' +
          '</div>' +
          '<div class="eng-modal-body">' +
            '<div style="text-align:center;margin-bottom:10px;">' +
              '<div style="font-size:22px;font-weight:900;color:#1F8730;">Study Complete!</div>' +
              '<div style="font-size:13px;font-weight:700;color:#645B50;margin-top:4px;">' + esc(sub) + '</div>' +
            '</div>' +
            '<div class="res-word-list">' + rows + '</div>' +
          '</div>' +
          '<div class="eng-modal-foot">' +
            '<button type="button" class="eng-btn eng-btn-blue" id="res-done-btn" style="width:100%;">확인</button>' +
          '</div>' +
        '</div>' +
      '</div>';

    root.querySelectorAll('[data-res-fav]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const added = EngApp.state.toggleFav(btn.getAttribute('data-res-fav'));
        btn.classList.toggle('is-fav', added);
      });
    });
    document.getElementById('res-done-btn').addEventListener('click', function () {
      closeModal();
      refreshAll();
      if (typeof onClose === 'function') onClose();
    });
  }

  /* ---------- 보상 상자 모달 (3단계 후 / 6단계 후) ---------- */
  function openChestModal(packNo, chestKey) {
    const root = document.getElementById('eng-modal-root');
    const chestDef = EngApp.data.CHEST_DEFS.find(function (c) { return c.key === chestKey; });
    if (!root || !chestDef) return;
    const esc = EngApp.state.esc;

    root.innerHTML =
      '<div class="eng-backdrop">' +
        '<div class="eng-modal" role="dialog" aria-modal="true" aria-label="보상 상자">' +
          '<div class="eng-modal-head">' +
            '<h2 class="eng-modal-title">PACK ' + packNo + ' · 보상 상자</h2>' +
            '<button type="button" class="eng-modal-close" id="ch-close" aria-label="닫기">✕</button>' +
          '</div>' +
          '<div class="eng-modal-body" style="text-align:center;padding:24px 16px;">' +
            '<div style="width:76px;height:76px;margin:0 auto 12px;border-radius:22px;background:linear-gradient(180deg,#FDE047,#F59E0B);border:3px solid #B45309;display:flex;align-items:center;justify-content:center;font-size:32px;font-weight:900;color:#78350F;">+C</div>' +
            '<div style="font-size:20px;font-weight:900;color:#2B2620;">' + esc(chestDef.title) + '</div>' +
            '<div style="font-size:14px;font-weight:800;color:#C27803;margin-top:6px;">코인 +' + chestDef.reward + 'C 획득!</div>' +
            '<div style="font-size:12.5px;font-weight:700;color:#645B50;margin-top:6px;">' +
              (chestKey === 'mid' ? '이제 PDF 2쪽(④~⑥) 도전을 이어가 볼까요?' : '축하해요! 다음 테마 PACK이 열렸어요!') +
            '</div>' +
          '</div>' +
          '<div class="eng-modal-foot">' +
            '<button type="button" class="eng-btn eng-btn-amber" id="ch-claim-btn" style="width:100%;">보상 받기 (+' + chestDef.reward + 'C)</button>' +
          '</div>' +
        '</div>' +
      '</div>';

    document.getElementById('ch-close').addEventListener('click', closeModal);
    document.getElementById('ch-claim-btn').addEventListener('click', function () {
      const ok = EngApp.state.claimChest(packNo, chestKey, chestDef.reward);
      closeModal();
      refreshAll();
      if (ok) EngApp.state.showToast('보상 코인 +' + chestDef.reward + 'C 를 받았어요!', 'ok');
    });
  }

  /* ---------- ① 방식1 가로 4선지 따라쓰기 러너 ---------- */
  function runWriteSession(title, words, onFinish) {
    const root = document.getElementById('eng-modal-root');
    if (!root || !words.length) return;
    const esc = EngApp.state.esc;
    let wIdx = 0;
    let round = 1; // 1: 따라쓰기, 2: 연하게/혼자쓰기
    let padCtrl = null;
    const results = words.map(function (w) { return { word: w.word, meaning: w.meaning, ok: true }; });

    function paint() {
      if (padCtrl) { padCtrl.destroy(); padCtrl = null; }
      const w = words[wIdx];
      const clean = EngApp.data.cleanWord(w.word);
      const totalSteps = words.length * 2;
      const curStep = wIdx * 2 + round;
      const pct = Math.round((curStep / totalSteps) * 100);

      root.innerHTML =
        '<div class="eng-backdrop">' +
          '<div class="eng-modal" role="dialog" aria-modal="true" aria-label="' + esc(title) + '">' +
            '<div class="eng-modal-head">' +
              '<h2 class="eng-modal-title">' + esc(title) + ' (' + (wIdx + 1) + '/' + words.length + ')</h2>' +
              '<button type="button" class="eng-modal-close" id="st-close">✕</button>' +
            '</div>' +
            '<div class="eng-modal-body">' +
              '<div class="st-prog-track"><div class="st-prog-fill" style="width:' + pct + '%"></div></div>' +
              '<div class="trace-word-head">' +
                '<div>' +
                  '<div class="trace-word-en">' + esc(w.word) + '</div>' +
                  (w.syllables ? '<div class="trace-word-syl">' + esc(w.syllables) + '</div>' : '') +
                  '<div class="trace-word-ko">' + esc(w.meaning) + '</div>' +
                '</div>' +
                '<button type="button" class="eng-btn eng-btn-blue" id="tr-speak-btn" style="padding:8px 12px;font-size:13px;">발음 듣기</button>' +
              '</div>' +
              '<div class="trace-bar">' +
                '<span>' + (round === 1 ? '1회차 · 4선지 위를 따라 써 보세요' : '2회차 · 연한 선을 보고 써 보세요') + '</span>' +
                '<span id="tr-ink-pct">0%</span>' +
              '</div>' +
              '<div class="trace-pad-box"><canvas id="tr-canvas" class="trace-canvas"></canvas></div>' +
              '<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">' +
                '<button type="button" class="eng-btn eng-btn-soft" id="tr-clear-btn" style="padding:8px 14px;font-size:13px;">지우기</button>' +
                '<span style="font-size:11.5px;font-weight:700;color:#8C8275;">손을 떼도 지워지지 않아요</span>' +
              '</div>' +
            '</div>' +
            '<div class="eng-modal-foot">' +
              '<button type="button" class="eng-btn eng-btn-green" id="tr-next-btn" style="width:100%;" disabled>' +
                (round === 1 ? '1회차 완료 · 2회차 쓰기 ▶' : (wIdx + 1 < words.length ? '다음 단어 쓰기 ▶' : '따라쓰기 완료!')) +
              '</button>' +
            '</div>' +
          '</div>' +
        '</div>';

      document.getElementById('st-close').addEventListener('click', function () {
        if (padCtrl) padCtrl.destroy();
        closeModal();
      });
      document.getElementById('tr-speak-btn').addEventListener('click', function () {
        EngApp.state.speakEn(w.word);
      });

      const nextBtn = document.getElementById('tr-next-btn');
      const pctEl = document.getElementById('tr-ink-pct');
      padCtrl = EngApp.tracePad.mount(document.getElementById('tr-canvas'), {
        word: clean,
        round: round,
        blankGuide: false,
        onInkChange: function (info) {
          pctEl.textContent = Math.round(info.ratio * 100) + '%';
          nextBtn.disabled = !info.ready;
        }
      });

      document.getElementById('tr-clear-btn').addEventListener('click', function () {
        if (padCtrl) padCtrl.clear();
      });
      nextBtn.addEventListener('click', function () {
        if (round === 1) {
          round = 2;
          paint();
        } else if (wIdx + 1 < words.length) {
          wIdx += 1;
          round = 1;
          paint();
        } else {
          if (padCtrl) padCtrl.destroy();
          onFinish(results);
        }
      });
      EngApp.state.speakEn(w.word);
    }

    paint();
  }

  /* ---------- ②~⑥ 단계 인터랙티브 프리뷰 러너 ---------- */
  function runQuizPreview(title, stageKey, words, onFinish) {
    const root = document.getElementById('eng-modal-root');
    if (!root || !words.length) return;
    const esc = EngApp.state.esc;
    let idx = 0;
    const results = [];

    function paintQuestion() {
      const w = words[idx];
      const clean = EngApp.data.cleanWord(w.word);
      const pct = Math.round(((idx + 1) / words.length) * 100);
      let promptHtml = '';
      let options = [];

      if (stageKey === 'pick') {
        const wrong = makeConfuser(w.word);
        promptHtml = '<div style="font-size:13px;font-weight:800;color:#645B50;">알맞은 철자를 고르세요</div>' +
          '<div style="font-size:26px;font-weight:900;color:#0F62C6;margin-top:6px;">' + esc(w.meaning) + '</div>';
        options = shuffle([{ label: clean, ok: true }, { label: wrong, ok: false }]);
      } else if (stageKey === 'sentence') {
        const blankSent = esc(w.sentEn).replace(/\{\{.*?\}\}/g, '<span style="display:inline-block;min-width:64px;border-bottom:3px solid #1D8CF8;margin:0 4px;">&nbsp;</span>');
        promptHtml = '<div style="font-family:Fredoka,Quicksand,sans-serif;font-size:21px;font-weight:700;color:#2B2620;line-height:1.4;">' + blankSent + '</div>' +
          '<div style="font-size:13px;font-weight:700;color:#645B50;margin-top:6px;">' + esc(w.sentKo) + '</div>';
        options = shuffle(words.map(function (it) {
          return { label: EngApp.data.cleanWord(it.word), ok: it.word === w.word };
        }));
      } else {
        // match / spell / play / self-quiz 공용 빠른 확인
        const allPool = EngApp.data.getAllWords().filter(function (x) { return x.word !== w.word; });
        const dists = shuffle(allPool).slice(0, 3).map(function (x) { return { label: x.meaning, ok: false }; });
        const guideTag = stageKey === 'spell' ? '빈칸 철자·뜻 확인' : (stageKey === 'play' ? '놀이 챌린지 확인' : '뜻 연결 확인');
        promptHtml = '<div style="font-size:12.5px;font-weight:800;color:#645B50;">' + guideTag + '</div>' +
          '<div style="font-family:Fredoka,sans-serif;font-size:32px;font-weight:700;color:#2B2620;margin-top:4px;">' + esc(w.word) + '</div>';
        options = shuffle([{ label: w.meaning, ok: true }].concat(dists));
      }

      const optHtml = options.map(function (o, oi) {
        return '<button type="button" class="quiz-opt-btn" data-qopt="' + oi + '">' + esc(o.label) + '</button>';
      }).join('');

      root.innerHTML =
        '<div class="eng-backdrop">' +
          '<div class="eng-modal" role="dialog" aria-modal="true" aria-label="' + esc(title) + '">' +
            '<div class="eng-modal-head">' +
              '<h2 class="eng-modal-title">' + esc(title) + ' (' + (idx + 1) + '/' + words.length + ')</h2>' +
              '<button type="button" class="eng-modal-close" id="st-close">✕</button>' +
            '</div>' +
            '<div class="eng-modal-body" style="text-align:center;">' +
              '<div class="st-prog-track"><div class="st-prog-fill" style="width:' + pct + '%"></div></div>' +
              '<div style="background:#FFFFFF;border:2px solid #E8DFC8;border-radius:18px;padding:18px 14px;">' + promptHtml + '</div>' +
              '<div class="quiz-opt-grid">' + optHtml + '</div>' +
              '<div id="q-fb" style="min-height:22px;margin-top:12px;font-size:14px;font-weight:900;"></div>' +
            '</div>' +
            '<div class="eng-modal-foot">' +
              '<button type="button" class="eng-btn eng-btn-soft" id="q-spk-btn">발음 듣기</button>' +
              '<button type="button" class="eng-btn eng-btn-blue" id="q-next-btn" style="flex:1;" disabled>다음 ▶</button>' +
            '</div>' +
          '</div>' +
        '</div>';

      let answered = false;
      let firstWrong = false;
      const nextBtn = document.getElementById('q-next-btn');
      const fbEl = document.getElementById('q-fb');

      document.getElementById('st-close').addEventListener('click', closeModal);
      document.getElementById('q-spk-btn').addEventListener('click', function () {
        EngApp.state.speakEn(stageKey === 'sentence' ? w.sentEn : w.word);
      });

      root.querySelectorAll('[data-qopt]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          if (answered) return;
          const opt = options[Number(btn.getAttribute('data-qopt'))];
          if (opt.ok) {
            answered = true;
            btn.classList.add('is-ok');
            fbEl.style.color = '#258F37';
            fbEl.textContent = '정답입니다! 잘했어요!';
            results.push({ word: w.word, meaning: w.meaning, ok: !firstWrong });
            if (firstWrong) EngApp.state.addWrongWord(w.word);
            else EngApp.state.removeWrongWord(w.word);
            nextBtn.disabled = false;
          } else {
            firstWrong = true;
            btn.classList.add('is-bad');
            btn.disabled = true;
            fbEl.style.color = '#E11D48';
            fbEl.textContent = '다시 한 번 골라 볼까요?';
          }
        });
      });

      nextBtn.addEventListener('click', function () {
        if (idx + 1 < words.length) {
          idx += 1;
          paintQuestion();
        } else {
          onFinish(results);
        }
      });

      EngApp.state.speakEn(stageKey === 'sentence' ? w.sentEn : w.word);
    }

    paintQuestion();
  }

  /* ---------- 플래시 카드 러너 (자율학습용) ---------- */
  function runFlashSession(title, words) {
    const root = document.getElementById('eng-modal-root');
    if (!root || !words.length) return;
    const esc = EngApp.state.esc;
    let idx = 0;
    let showMean = true;

    function paint() {
      const w = words[idx];
      root.innerHTML =
        '<div class="eng-backdrop">' +
          '<div class="eng-modal" role="dialog" aria-modal="true" aria-label="' + esc(title) + '">' +
            '<div class="eng-modal-head">' +
              '<h2 class="eng-modal-title">' + esc(title) + ' (' + (idx + 1) + '/' + words.length + ')</h2>' +
              '<button type="button" class="eng-modal-close" id="st-close">✕</button>' +
            '</div>' +
            '<div class="eng-modal-body" style="text-align:center;">' +
              '<div style="background:#FFFFFF;border:2px solid #E8DFC8;border-radius:20px;padding:24px 16px;">' +
                '<div style="font-family:Fredoka,sans-serif;font-size:38px;font-weight:700;color:#2B2620;">' + esc(w.word) + '</div>' +
                '<div style="font-size:19px;font-weight:900;color:#0F62C6;margin-top:8px;min-height:28px;">' + (showMean ? esc(w.meaning) : '•••') + '</div>' +
                '<div style="font-size:13px;font-weight:700;color:#645B50;margin-top:12px;">' + esc(w.sentKo) + '</div>' +
              '</div>' +
              '<div style="margin-top:12px;display:flex;justify-content:center;gap:8px;">' +
                '<button type="button" class="eng-btn eng-btn-soft" id="fl-toggle-btn">' + (showMean ? '뜻 가리기' : '뜻 보기') + '</button>' +
                '<button type="button" class="eng-btn eng-btn-blue" id="fl-spk-btn">발음 듣기</button>' +
              '</div>' +
            '</div>' +
            '<div class="eng-modal-foot">' +
              '<button type="button" class="eng-btn eng-btn-cream" id="fl-prev" style="flex:1;"' + (idx === 0 ? ' disabled' : '') + '>◀ 이전</button>' +
              '<button type="button" class="eng-btn eng-btn-green" id="fl-next" style="flex:1;">' + (idx + 1 < words.length ? '다음 ▶' : '완료') + '</button>' +
            '</div>' +
          '</div>' +
        '</div>';

      document.getElementById('st-close').addEventListener('click', closeModal);
      document.getElementById('fl-toggle-btn').addEventListener('click', function () { showMean = !showMean; paint(); });
      document.getElementById('fl-spk-btn').addEventListener('click', function () { EngApp.state.speakEn(w.word); });
      document.getElementById('fl-prev').addEventListener('click', function () { if (idx > 0) { idx--; paint(); } });
      document.getElementById('fl-next').addEventListener('click', function () {
        if (idx + 1 < words.length) { idx++; paint(); }
        else { closeModal(); EngApp.state.showToast('플래시 학습을 마쳤어요!', 'ok'); }
      });
      EngApp.state.speakEn(w.word);
    }

    paint();
  }

  function openStageModal(packNo, stageIdx) {
    const pack = EngApp.data.getPackByNo(packNo);
    const stDef = EngApp.data.STAGE_DEFS[stageIdx];
    if (!pack || !stDef) return;
    const title = 'PACK ' + pack.packNo + ' · ' + stDef.short;

    const doneCb = function (results) {
      EngApp.state.markStageDone(pack.packNo, stageIdx);
      const sub = stageIdx === 2
        ? '①~③ 완료! 로드맵에서 중간 보상상자를 열어 보세요!'
        : (stageIdx === 5 ? '④~⑥ 완료! 최종 보상상자를 열어 보세요!' : '다음 단계가 열렸어요!');
      openCompleteModal(title + ' 완료', sub, results);
    };

    if (stDef.key === 'write') {
      runWriteSession(title, pack.words, doneCb);
    } else {
      runQuizPreview(title, stDef.key, pack.words, doneCb);
    }
  }

  function openSelfStudyModal(mode, lo, hi, words) {
    const title = '자율학습 (' + lo + ' ~ ' + hi + ')';
    if (mode === 'flash') {
      runFlashSession(title, words);
    } else if (mode === 'write') {
      runWriteSession(title, words, function (res) {
        openCompleteModal(title, '가로 4선지 따라쓰기 연습을 마쳤어요!', res);
      });
    } else {
      runQuizPreview(title, 'pick', words, function (res) {
        openCompleteModal(title, '자율학습 시험을 완료했어요!', res);
      });
    }
  }

  EngApp.preview = {
    openStageModal: openStageModal,
    openChestModal: openChestModal,
    openSelfStudyModal: openSelfStudyModal
  };
})(window);
