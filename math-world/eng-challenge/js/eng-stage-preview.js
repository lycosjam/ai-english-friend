/* =========================================================
 * math-world/eng-challenge/js/eng-stage-preview.js
 * 4노드 학습 라우터 (1단어 집중 ×N → 3단어 종합 4단계 테스트)
 * + 보상상자 2종 · Study Complete 결과창 · 자율학습/보너스 놀이
 * ========================================================= */
(function (global) {
  'use strict';
  const EngApp = (global.EngApp = global.EngApp || {});

  function closeModal() {
    if (EngApp.audioSeq) EngApp.audioSeq.cancel();
    const root = document.getElementById('eng-modal-root');
    if (root) root.innerHTML = '';
  }

  function refreshAll() {
    if (EngApp.main && EngApp.main.refreshViews) EngApp.main.refreshViews();
  }

  function resolvePack(packIdOrNo) {
    if (typeof packIdOrNo === 'string' && packIdOrNo.indexOf('::') >= 0 && EngApp.data.getPackById) {
      return EngApp.data.getPackById(packIdOrNo);
    }
    return EngApp.data.getPackByNo(packIdOrNo);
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
        '<span style="margin-left:8px;font-size:13px;font-weight:700;color:#4E5968;">' + esc(r.meaning) + '</span>' +
        '</div>' +
        '<button type="button" class="bk-icon-btn' + (fav ? ' is-fav' : '') + '" data-res-fav="' + esc(r.word) + '" aria-label="즐겨찾기">★</button>' +
        '</div>'
      );
    }).join('');

    root.innerHTML =
      '<div class="eng-backdrop">' +
      '<div class="eng-modal is-toss-study" role="dialog" aria-modal="true" aria-label="학습 완료">' +
      '<div class="eng-modal-head"><h2 class="eng-modal-title">' + esc(title) + '</h2></div>' +
      '<div class="eng-modal-body">' +
      '<div style="text-align:center;margin:6px 0 12px;">' +
      '<div style="font-size:22px;font-weight:900;color:#3182F6;">학습 완료</div>' +
      '<div style="font-size:13.5px;font-weight:700;color:#4E5968;margin-top:4px;">' + esc(sub) + '</div>' +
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

  /* ---------- 보상 상자 모달 ---------- */
  function openChestModal(packIdOrNo, chestKey) {
    const root = document.getElementById('eng-modal-root');
    const pack = resolvePack(packIdOrNo);
    const chestDef = EngApp.data.CHEST_DEFS.find(function (c) { return c.key === chestKey; });
    if (!root || !pack || !chestDef) return;
    const esc = EngApp.state.esc;

    root.innerHTML =
      '<div class="eng-backdrop">' +
      '<div class="eng-modal is-toss-study" role="dialog" aria-modal="true" aria-label="보상 상자">' +
      '<div class="eng-modal-head">' +
      '<h2 class="eng-modal-title">PACK ' + pack.localNo + ' · 보상 상자</h2>' +
      '<button type="button" class="eng-modal-close" id="ch-close" aria-label="닫기">✕</button>' +
      '</div>' +
      '<div class="eng-modal-body" style="text-align:center;padding:24px 16px;">' +
      '<div style="width:76px;height:76px;margin:0 auto 14px;border-radius:22px;background:#E8F3FF;border:2px solid #3182F6;display:flex;align-items:center;justify-content:center;font-size:28px;font-weight:900;color:#3182F6;">+' + chestDef.reward + 'C</div>' +
      '<div style="font-size:19px;font-weight:900;color:#191F28;">' + esc(chestDef.title) + '</div>' +
      '<div style="font-size:14px;font-weight:800;color:#3182F6;margin-top:6px;">코인 +' + chestDef.reward + 'C 획득</div>' +
      '<div style="font-size:13px;font-weight:700;color:#4E5968;margin-top:6px;">' +
      (chestKey === 'mid' ? '이제 종합 테스트로 마무리해 볼까요?' : '다음 PACK이 열렸어요!') +
      '</div>' +
      '</div>' +
      '<div class="eng-modal-foot">' +
      '<button type="button" class="eng-btn eng-btn-blue" id="ch-claim-btn" style="width:100%;">보상 받기 (+' + chestDef.reward + 'C)</button>' +
      '</div>' +
      '</div>' +
      '</div>';

    document.getElementById('ch-close').addEventListener('click', closeModal);
    document.getElementById('ch-claim-btn').addEventListener('click', function () {
      const ok = EngApp.state.claimChest(pack, chestKey, chestDef.reward);
      if (ok && EngApp.gen) EngApp.gen.playSfx('win');
      closeModal();
      refreshAll();
      if (ok) EngApp.state.showToast('보상 코인 +' + chestDef.reward + 'C 를 받았어요', 'ok');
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
        '<div class="eng-modal is-toss-study" role="dialog" aria-modal="true" aria-label="' + esc(title) + '">' +
        '<div class="eng-modal-head">' +
        '<h2 class="eng-modal-title">' + esc(title) + ' (' + (idx + 1) + '/' + words.length + ')</h2>' +
        '<button type="button" class="eng-modal-close" id="st-close">✕</button>' +
        '</div>' +
        '<div class="eng-modal-body" style="text-align:center;">' +
        '<div style="background:#FFFFFF;border:1.5px solid #E5E8EB;border-radius:20px;padding:24px 16px;">' +
        '<div style="font-family:Fredoka,sans-serif;font-size:38px;font-weight:700;color:#191F28;">' + esc(w.word) + '</div>' +
        '<div style="font-size:19px;font-weight:900;color:#3182F6;margin-top:8px;min-height:28px;">' + (showMean ? esc(w.meaning) : '•••') + '</div>' +
        '<div style="font-size:13px;font-weight:700;color:#4E5968;margin-top:12px;">' + esc(w.sentKo) + '</div>' +
        '</div>' +
        '<div style="margin-top:12px;display:flex;justify-content:center;gap:8px;">' +
        '<button type="button" class="eng-btn eng-btn-soft" id="fl-toggle-btn">' + (showMean ? '뜻 가리기' : '뜻 보기') + '</button>' +
        '<button type="button" class="eng-btn eng-btn-blue" id="fl-spk-btn">발음 듣기</button>' +
        '</div>' +
        '</div>' +
        '<div class="eng-modal-foot">' +
        '<button type="button" class="eng-btn eng-btn-soft" id="fl-prev" style="flex:1;"' + (idx === 0 ? ' disabled' : '') + '>이전</button>' +
        '<button type="button" class="eng-btn eng-btn-blue" id="fl-next" style="flex:1;">' + (idx + 1 < words.length ? '다음' : '완료') + '</button>' +
        '</div>' +
        '</div>' +
        '</div>';

      document.getElementById('st-close').addEventListener('click', closeModal);
      document.getElementById('fl-toggle-btn').addEventListener('click', function () { showMean = !showMean; paint(); });
      document.getElementById('fl-spk-btn').addEventListener('click', function () { EngApp.state.speakEn(w.word); });
      document.getElementById('fl-prev').addEventListener('click', function () { if (idx > 0) { idx--; paint(); } });
      document.getElementById('fl-next').addEventListener('click', function () {
        if (idx + 1 < words.length) { idx++; paint(); }
        else { closeModal(); EngApp.state.showToast('플래시 학습을 마쳤어요', 'ok'); }
      });
      EngApp.state.speakEn(w.word);
    }
    paint();
  }

  /* ---------- 로드맵 4노드 라우팅 (단어1·2·3 집중 → 종합 테스트) ---------- */
  function openStageModal(packIdOrNo, stageIdx) {
    const pack = resolvePack(packIdOrNo);
    const stDef = EngApp.data.STAGE_DEFS[stageIdx];
    if (!pack || !stDef) return;

    const doneCb = function (results) {
      EngApp.state.markStageDone(pack, stageIdx);
      const lastWordIdx = pack.words.length - 1;
      const sub = stageIdx === lastWordIdx
        ? '단어 집중 완료! 로드맵에서 중간 보상상자를 열어 보세요'
        : (stageIdx === 3 ? '종합 테스트 완료! 최종 보상상자를 열어 보세요' : '다음 단어 집중 학습이 열렸어요');
      const doneTitle = stDef.key === 'word_focus' && pack.words[stDef.wordIdx]
        ? 'PACK ' + pack.localNo + ' · ' + pack.words[stDef.wordIdx].word + ' 완료'
        : 'PACK ' + pack.localNo + ' 종합 테스트 완료';
      openCompleteModal(doneTitle, sub, results);
    };

    if (stDef.key === 'word_focus' && EngApp.stageWordFocus) {
      const targetWord = pack.words[stDef.wordIdx] || pack.words[0];
      const title = 'PACK ' + pack.localNo;
      EngApp.stageWordFocus.runWordFocusSession(title, targetWord, doneCb);
    } else if (stDef.key === 'pack_test' && EngApp.stagePackTest) {
      EngApp.stagePackTest.runPackTestSession(pack.localNo, pack.words, doneCb);
    }
  }

  /* ---------- 자율학습 & 보너스 놀이 라우팅 ---------- */
  function openSelfStudyModal(mode, lo, hi, words) {
    const title = '자율학습 (' + lo + ' ~ ' + hi + ')';
    const doneCb = function (msg) {
      return function (res) { openCompleteModal(title, msg, res); };
    };
    if (mode === 'flash') {
      runFlashSession(title, words);
    } else if (mode === 'write' && EngApp.stageWrite) {
      EngApp.stageWrite.runWriteSession(title, words, doneCb('따라쓰기 연습을 마쳤어요'));
    } else if (mode === 'meaning' && EngApp.stagePackTest) {
      EngApp.stagePackTest.runMeaningQuizSession(title + ' · 뜻 4지선다', words, doneCb('비슷한 뜻 4지선다 시험을 마쳤어요'));
    } else if (mode === 'maze' && EngApp.stagePlay) {
      EngApp.stagePlay.runMaze(title + ' · 단어 미로', words.slice(0, 3), doneCb('단어 길찾기 미로를 탈출했어요'));
    } else if (mode === 'wordsearch' && EngApp.stagePlay) {
      EngApp.stagePlay.runWordSearch(title + ' · 워드서치', words.slice(0, 3), doneCb('숨은 단어를 모두 찾았어요'));
    } else if (mode === 'anagram' && EngApp.stagePlay) {
      EngApp.stagePlay.runAnagram(title + ' · 글자 조각', words.slice(0, 6), doneCb('글자 조각 퍼즐을 완성했어요'));
    } else if (EngApp.stageMatchPick) {
      EngApp.stageMatchPick.runPickSession(title + ' · 철자 고르기', words, doneCb('혼동 철자 시험을 완료했어요'));
    }
  }

  EngApp.preview = {
    openStageModal: openStageModal,
    openChestModal: openChestModal,
    openSelfStudyModal: openSelfStudyModal
  };
})(window);
