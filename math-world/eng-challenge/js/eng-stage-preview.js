/* =========================================================
 * math-world/eng-challenge/js/eng-stage-preview.js
 * 6단계 학습 모달 라우터 · 보상상자 · Study Complete 결과창 · 플래시 카드
 * ========================================================= */
(function (global) {
  'use strict';
  const EngApp = (global.EngApp = global.EngApp || {});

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
          '<div class="eng-modal-head"><h2 class="eng-modal-title">' + esc(title) + '</h2></div>' +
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
      if (ok && EngApp.gen) EngApp.gen.playSfx('win');
      closeModal();
      refreshAll();
      if (ok) EngApp.state.showToast('보상 코인 +' + chestDef.reward + 'C 를 받았어요!', 'ok');
    });
  }

  /* ---------- 플래시 카드 러너 (자율학습용) ---------- */
  function runFlashSession(title, words) {
    const root = document.getElementById('eng-modal-root');
    if (!root || !words.length) return;
    const esc = EngApp.state.esc;
    let idx = 0, showMean = true;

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

  /* ---------- ①~⑥ PDF 단계 라우팅 ---------- */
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

    if (stDef.key === 'write' && EngApp.stageWrite) {
      EngApp.stageWrite.runWriteSession(title, pack.words, doneCb);
    } else if (stDef.key === 'match' && EngApp.stageMatchPick) {
      EngApp.stageMatchPick.runMatchSession(title, pack.words, doneCb);
    } else if (stDef.key === 'pick' && EngApp.stageMatchPick) {
      EngApp.stageMatchPick.runPickSession(title, pack.words, doneCb);
    } else if (stDef.key === 'spell' && EngApp.stageSpellSent) {
      EngApp.stageSpellSent.runSpellSession(title, pack.words, doneCb);
    } else if (stDef.key === 'sentence' && EngApp.stageSpellSent) {
      EngApp.stageSpellSent.runSentenceSession(title, pack.words, doneCb);
    } else if (stDef.key === 'play' && EngApp.stagePlay) {
      EngApp.stagePlay.runPlaySession(pack.packNo, pack.words, doneCb);
    }
  }

  function openSelfStudyModal(mode, lo, hi, words) {
    const title = '자율학습 (' + lo + ' ~ ' + hi + ')';
    if (mode === 'flash') {
      runFlashSession(title, words);
    } else if (mode === 'write' && EngApp.stageWrite) {
      EngApp.stageWrite.runWriteSession(title, words, function (res) {
        openCompleteModal(title, '4선지 따라쓰기 연습을 마쳤어요!', res);
      });
    } else if (EngApp.stageMatchPick) {
      EngApp.stageMatchPick.runPickSession(title, words, function (res) {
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
