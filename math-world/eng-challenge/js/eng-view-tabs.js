/* =========================================================
 * math-world/eng-challenge/js/eng-view-tabs.js
 * 탭2 교재 단어장 · 탭3 자율학습 · 탭4 복습 기록 · 단어 상세 팝업
 * ========================================================= */
(function (global) {
  'use strict';
  const EngApp = (global.EngApp = global.EngApp || {});

  const SVG_STAR = '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><polygon points="12 2 15.1 8.3 22 9.3 17 14.1 18.2 21 12 17.7 5.8 21 7 14.1 2 9.3 8.9 8.3 12 2"/></svg>';
  const SVG_SEARCH = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>';
  const SVG_SPK = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/></svg>';

  function formatHighlightSent(sentEn) {
    const safe = EngApp.state.esc(sentEn || '');
    return safe.replace(/\{\{(.*?)\}\}/g, '<strong style="color:#0F62C6;background:#E8F4FF;padding:0 5px;border-radius:6px;">$1</strong>');
  }

  /* ---------- 단어 상세 돋보기 팝업 (음가별 실제 IPA mp3 터치 재생 지원) ---------- */
  function openWordDetailModal(wordKey) {
    const wObj = EngApp.data.findWordObj(wordKey);
    const root = document.getElementById('eng-modal-root');
    if (!wObj || !root) return;
    const esc = EngApp.state.esc;
    const fav = EngApp.state.isFav(wObj.word);
    const imgUrl = EngApp.data.getStickerUrl(wObj);
    const clean = EngApp.data.cleanWord(wObj.word);
    const parsed = EngApp.phonics ? EngApp.phonics.parseWord(wObj) : null;

    let phonemeChipsHtml = '';
    if (parsed && !parsed.isSight && parsed.tokens.length) {
      phonemeChipsHtml =
        '<div class="wd-phoneme-row">' +
        parsed.tokens.map(function (t, ti) {
          if (t.isSilent || !t.mp3s.length) {
            return '<span class="wd-ph-chip is-silent">' + esc(t.text) + ' <small>묵음</small></span>';
          }
          return (
            '<button type="button" class="wd-ph-chip' + (t.isException ? ' is-exc' : '') + '" data-wd-ph="' + ti + '">' +
            '<strong>' + esc(t.text) + '</strong>' +
            (t.ipa ? ' <small>' + esc(t.ipa) + '</small>' : '') +
            '</button>'
          );
        }).join('') +
        '</div>';
    } else if (wObj.isSight) {
      phonemeChipsHtml = '<div class="wd-phoneme-row"><span class="wf-tag-pill is-amber">통암기 단어</span></div>';
    }

    const disp = EngApp.phonics && EngApp.phonics.getDisplayMeta
      ? EngApp.phonics.getDisplayMeta(wObj)
      : { kindKey: wObj.isSight ? 'sight' : 'phonics', kindLabel: wObj.isSight ? '통암기' : '파닉스', badgeText: '' };
    const showStructBadge = (disp.kindKey === 'compound' || disp.kindKey === 'syllable' || disp.kindKey === 'magic') && disp.badgeText;
    const structText = disp.kindKey === 'magic' && disp.badgeText.indexOf('매직e') === 0
      ? disp.badgeText
      : (disp.kindLabel + ' · ' + disp.badgeText);
    const structBadgeHtml = showStructBadge
      ? '<div class="wd-struct-row"><span class="wd-struct-badge is-' + esc(disp.kindKey) + '">' + esc(structText) + '</span></div>'
      : '';

    root.innerHTML =
      '<div class="eng-backdrop" id="wd-backdrop">' +
        '<div class="eng-modal is-toss-study" role="dialog" aria-modal="true" aria-label="단어 상세">' +
          '<div class="eng-modal-head">' +
            '<h2 class="eng-modal-title">' + esc(wObj.topic || wObj.theme || '단어 카드') + '</h2>' +
            '<button type="button" class="eng-modal-close" id="wd-close" aria-label="닫기">✕</button>' +
          '</div>' +
          '<div class="eng-modal-body" style="text-align:center;">' +
            (imgUrl ? '<div style="margin-bottom:8px;"><img src="' + esc(imgUrl) + '" alt="' + esc(clean) + '" style="width:88px;height:88px;object-fit:contain;" onerror="this.style.display=\'none\'" /></div>' : '') +
            '<div style="font-family:Fredoka,sans-serif;font-size:34px;font-weight:700;color:#191F28;">' + esc(wObj.word) + '</div>' +
            (wObj.ipa ? '<div style="font-size:13px;font-weight:700;color:#6B7684;margin-top:2px;">' + esc(wObj.ipa) + '</div>' : '') +
            '<div style="font-size:18px;font-weight:900;color:#3182F6;margin-top:6px;">' + esc(wObj.meaning) + '</div>' +
            structBadgeHtml +
            phonemeChipsHtml +
            (wObj.note ? '<div style="font-size:12px;font-weight:700;color:#4E5968;margin-top:6px;">' + esc(wObj.note) + '</div>' : '') +
            '<div style="margin-top:12px;padding:12px;border-radius:16px;background:#FFFFFF;border:1.5px solid #E5E8EB;text-align:left;">' +
              '<div style="font-family:Fredoka,Quicksand,sans-serif;font-size:16px;font-weight:600;color:#191F28;line-height:1.4;">' + formatHighlightSent(wObj.sentEn) + '</div>' +
              '<div style="font-size:12.5px;font-weight:700;color:#4E5968;margin-top:4px;">' + esc(wObj.sentKo) + '</div>' +
            '</div>' +
          '</div>' +
          '<div class="eng-modal-foot">' +
            '<button type="button" class="eng-btn eng-btn-blue" id="wd-speak-word" style="flex:1;">' + SVG_SPK + ' 단어 듣기</button>' +
            '<button type="button" class="eng-btn eng-btn-green" id="wd-speak-sent" style="flex:1;">' + SVG_SPK + ' 문장 듣기</button>' +
            '<button type="button" class="bk-icon-btn' + (fav ? ' is-fav' : '') + '" id="wd-fav-btn" aria-label="즐겨찾기">' + SVG_STAR + '</button>' +
          '</div>' +
        '</div>' +
      '</div>';

    const close = function () {
      if (EngApp.audioSeq) EngApp.audioSeq.cancel();
      root.innerHTML = '';
    };
    document.getElementById('wd-close').addEventListener('click', close);
    document.getElementById('wd-backdrop').addEventListener('click', function (e) {
      if (e.target === e.currentTarget) close();
    });
    document.getElementById('wd-speak-word').addEventListener('click', function () {
      EngApp.state.speakEn(wObj.word);
    });
    document.getElementById('wd-speak-sent').addEventListener('click', function () {
      if (EngApp.audioSeq && EngApp.audioSeq.playSentence) EngApp.audioSeq.playSentence(wObj.sentEn);
      else EngApp.state.speakEn(wObj.sentEn);
    });
    root.querySelectorAll('[data-wd-ph]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const ti = Number(btn.getAttribute('data-wd-ph'));
        const tok = parsed && parsed.tokens[ti];
        if (tok && tok.mp3s && tok.mp3s.length && EngApp.audioSeq) {
          EngApp.audioSeq.playPhonemeOnce(tok.mp3s);
        }
      });
    });
    document.getElementById('wd-fav-btn').addEventListener('click', function (e) {
      const added = EngApp.state.toggleFav(wObj.word);
      e.currentTarget.classList.toggle('is-fav', added);
      EngApp.state.showToast(added ? '즐겨찾기에 추가했어요' : '즐겨찾기에서 뺐어요', added ? 'ok' : '');
      if (EngApp.main && EngApp.main.refreshViews) EngApp.main.refreshViews();
    });
    EngApp.state.speakEn(wObj.word);
  }

  /* ---------- 탭 2: 교재 단어장 ---------- */
  function renderBook(container) {
    if (!container) return;
    const packs = EngApp.data.PACKS;
    const curPack = EngApp.state.getProfile().currentPack || 1;
    const esc = EngApp.state.esc;

    container.innerHTML = packs.map(function (pack) {
      const rows = pack.words.map(function (w, idx) {
        const fav = EngApp.state.isFav(w.word);
        const imgUrl = EngApp.data.getStickerUrl(w);
        const isHighlight = pack.packNo === curPack && idx === 0;
        const initTxt = esc(EngApp.data.cleanWord(w.word).slice(0, 2).toUpperCase());
        const thumbHtml = imgUrl
          ? '<img src="' + esc(imgUrl) + '" alt="' + esc(w.word) + '" onerror="this.remove();" />'
          : initTxt;
        return (
          '<div class="bk-word-row' + (isHighlight ? ' is-active' : '') + '">' +
            '<div class="bk-thumb" data-bk-speak="' + esc(w.word) + '">' + thumbHtml + '</div>' +
            '<div class="bk-word-main" data-bk-speak="' + esc(w.word) + '">' +
              '<div class="bk-word-en">' + esc(w.word) + '</div>' +
              '<div class="bk-word-ko">' + esc(w.meaning) + '</div>' +
            '</div>' +
            '<button type="button" class="bk-icon-btn' + (fav ? ' is-fav' : '') + '" data-bk-fav="' + esc(w.word) + '" aria-label="즐겨찾기">' + SVG_STAR + '</button>' +
            '<button type="button" class="bk-icon-btn" data-bk-detail="' + esc(w.word) + '" aria-label="상세 보기">' + SVG_SEARCH + '</button>' +
          '</div>'
        );
      }).join('');

      return (
        '<div class="bk-group" id="bk-pack-' + pack.packNo + '">' +
          '<div class="bk-group-title">PACK ' + pack.packNo + '. <strong>' + esc(pack.theme) + '</strong> ' + esc(pack.subTitle) + '</div>' +
          rows +
        '</div>'
      );
    }).join('');

    container.querySelectorAll('[data-bk-speak]').forEach(function (el) {
      el.addEventListener('click', function () {
        EngApp.state.speakEn(el.getAttribute('data-bk-speak'));
      });
    });
    container.querySelectorAll('[data-bk-fav]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const w = btn.getAttribute('data-bk-fav');
        const added = EngApp.state.toggleFav(w);
        btn.classList.toggle('is-fav', added);
        EngApp.state.showToast(added ? '즐겨찾기에 추가했어요!' : '즐겨찾기에서 뺐어요', added ? 'ok' : '');
      });
    });
    container.querySelectorAll('[data-bk-detail]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        openWordDetailModal(btn.getAttribute('data-bk-detail'));
      });
    });
  }

  /* ---------- 탭 3: 자율학습 ---------- */
  function renderSelf(container) {
    if (!container) return;
    const packs = EngApp.data.PACKS;
    const esc = EngApp.state.esc;
    const optsHtml = packs.map(function (p) {
      return '<option value="' + p.packNo + '">PACK ' + p.packNo + ' · ' + esc(p.theme) + '</option>';
    }).join('');

    container.innerHTML =
      '<div class="self-card">' +
        '<div class="self-card-title">1. 자율학습 범위 선택</div>' +
        '<div class="self-range-grid">' +
          '<select id="self-start-pack" class="self-select" aria-label="시작 PACK">' + optsHtml + '</select>' +
          '<span style="font-weight:900;color:#8C8275;">~</span>' +
          '<select id="self-end-pack" class="self-select" aria-label="종료 PACK">' + optsHtml + '</select>' +
        '</div>' +
      '</div>' +
      '<div class="self-card">' +
        '<div class="self-card-title">2. 집중 연습 선택</div>' +
        '<div class="self-mode-stack">' +
          '<button type="button" class="self-mode-btn eng-btn-blue" data-self-mode="flash">' +
            '<span><strong>플래시 카드</strong><span>단어·뜻·예문 소리 들으며 빠르게 훑기</span></span>' +
            '<span>▶</span>' +
          '</button>' +
          '<button type="button" class="self-mode-btn eng-btn-green" data-self-mode="meaning">' +
            '<span><strong>비슷한 뜻 4지선다</strong><span>유사 의미군 오답 속에서 정확한 뜻 찾기</span></span>' +
            '<span>▶</span>' +
          '</button>' +
          '<button type="button" class="self-mode-btn eng-btn-green" data-self-mode="pick">' +
            '<span><strong>혼동 철자 고르기</strong><span>헷갈리는 철자 2개 중 정답 판별</span></span>' +
            '<span>▶</span>' +
          '</button>' +
          '<button type="button" class="self-mode-btn eng-btn-amber" data-self-mode="write">' +
            '<span><strong>4선지 따라쓰기</strong><span>한 글자씩 · 전체 단어 획순 연습</span></span>' +
            '<span>▶</span>' +
          '</button>' +
        '</div>' +
      '</div>' +
      '<div class="self-card">' +
        '<div class="self-card-title">3. 보너스 단어 놀이 (PDF ⑥)</div>' +
        '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;">' +
          '<button type="button" class="eng-btn eng-btn-cream" data-self-mode="maze" style="padding:11px 6px;font-size:13px;">단어 미로</button>' +
          '<button type="button" class="eng-btn eng-btn-cream" data-self-mode="wordsearch" style="padding:11px 6px;font-size:13px;">워드서치</button>' +
          '<button type="button" class="eng-btn eng-btn-cream" data-self-mode="anagram" style="padding:11px 6px;font-size:13px;">글자 조각</button>' +
        '</div>' +
      '</div>';

    const endSel = document.getElementById('self-end-pack');
    if (endSel && packs.length >= 3) endSel.value = '3';

    container.querySelectorAll('[data-self-mode]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const sNo = Number(document.getElementById('self-start-pack').value) || 1;
        const eNo = Number(document.getElementById('self-end-pack').value) || sNo;
        const lo = Math.min(sNo, eNo);
        const hi = Math.max(sNo, eNo);
        const mode = btn.getAttribute('data-self-mode');
        const words = [];
        packs.forEach(function (p) {
          if (p.packNo >= lo && p.packNo <= hi) {
            p.words.forEach(function (w) { words.push(w); });
          }
        });
        if (!words.length) return;
        if (EngApp.preview && EngApp.preview.openSelfStudyModal) {
          EngApp.preview.openSelfStudyModal(mode, lo, hi, words);
        }
      });
    });
  }

  /* ---------- 탭 4: 복습 기록 ---------- */
  function renderReview(container) {
    if (!container) return;
    const prof = EngApp.state.getProfile();
    const esc = EngApp.state.esc;
    const wrongs = prof.wrongWords || [];
    const favs = prof.favWords || [];

    const wrongChips = wrongs.length
      ? wrongs.map(function (w) { return '<button type="button" class="rev-chip" data-rev-word="' + esc(w) + '">' + esc(w) + '</button>'; }).join('')
      : '<div class="rev-empty">오답노트에 쌓인 단어가 없어요!</div>';

    const favChips = favs.length
      ? favs.map(function (w) { return '<button type="button" class="rev-chip fav-chip" data-rev-word="' + esc(w) + '">' + esc(w) + '</button>'; }).join('')
      : '<div class="rev-empty">교재나 결과창에서 별(★)을 눌러 즐겨찾기해 보세요.</div>';

    container.innerHTML =
      '<div class="rev-section">' +
        '<div class="rev-head">' +
          '<div class="rev-title"><span class="rev-dot wrong"></span>오답노트 총 ' + wrongs.length + '단어</div>' +
          '<button type="button" class="bk-icon-btn" id="btn-review-wrong" aria-label="오답 복습 시작">' + SVG_SEARCH + '</button>' +
        '</div>' +
        '<div class="rev-box">' + wrongChips + '</div>' +
      '</div>' +
      '<div class="rev-section">' +
        '<div class="rev-head">' +
          '<div class="rev-title"><span class="rev-dot fav"></span>즐겨찾기 총 ' + favs.length + '단어</div>' +
          '<button type="button" class="bk-icon-btn" id="btn-review-fav" aria-label="즐겨찾기 복습 시작">' + SVG_SEARCH + '</button>' +
        '</div>' +
        '<div class="rev-box">' + favChips + '</div>' +
      '</div>';

    container.querySelectorAll('[data-rev-word]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        openWordDetailModal(btn.getAttribute('data-rev-word'));
      });
    });

    document.getElementById('btn-review-wrong').addEventListener('click', function () {
      if (!wrongs.length) {
        EngApp.state.showToast('복습할 오답 단어가 없어요!');
        return;
      }
      const list = wrongs.map(EngApp.data.findWordObj).filter(Boolean);
      if (EngApp.preview && EngApp.preview.openSelfStudyModal) {
        EngApp.preview.openSelfStudyModal('meaning', '오답', '복습', list);
      }
    });

    document.getElementById('btn-review-fav').addEventListener('click', function () {
      if (!favs.length) {
        EngApp.state.showToast('즐겨찾기한 단어가 없어요!');
        return;
      }
      const list = favs.map(EngApp.data.findWordObj).filter(Boolean);
      if (EngApp.preview && EngApp.preview.openSelfStudyModal) {
        EngApp.preview.openSelfStudyModal('flash', '즐겨찾기', '복습', list);
      }
    });
  }

  function scrollBookToPack(packNo) {
    const el = document.getElementById('bk-pack-' + packNo);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  EngApp.tabs = {
    openWordDetailModal: openWordDetailModal,
    renderBook: renderBook,
    renderSelf: renderSelf,
    renderReview: renderReview,
    scrollBookToPack: scrollBookToPack
  };
})(window);
