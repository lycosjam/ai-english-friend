/* =========================================================
 * math-world/eng-challenge/js/eng-view-roadmap.js
 * 탭1 레벨업 · 테마별 PACK 6노드 세로 로드맵 · 보상상자 2종 · 목차 모달
 * ========================================================= */
(function (global) {
  'use strict';
  const EngApp = (global.EngApp = global.EngApp || {});

  const ICONS = {
    pen:   '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>',
    link:  '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/></svg>',
    check: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>',
    grid:  '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/></svg>',
    book:  '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>',
    play:  '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polygon points="6 4 20 12 6 20 6 4"/></svg>',
    chest: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="8" width="18" height="12" rx="2"/><path d="M3 12h18"/><path d="M12 8v12"/><path d="M7 8a2.5 2.5 0 0 1 5 0 2.5 2.5 0 0 1 5 0"/></svg>',
    lock:  '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>'
  };

  function buildChestRowHtml(packNo, chestDef, prog, unlocked) {
    const reqCnt = chestDef.key === 'mid' ? 3 : 4;
    const claimed = chestDef.key === 'mid' ? !!prog.midClaimed : !!prog.finalClaimed;
    const ready = unlocked && !claimed && prog.doneStages.length >= reqCnt;
    const cls = claimed ? 'is-claimed' : (ready ? 'is-ready' : 'is-locked');
    const subText = claimed
      ? '보상 수령 완료 (+' + chestDef.reward + 'C)'
      : (ready ? '눌러서 보상 상자 열기!' : chestDef.sub);

    return (
      '<div class="rm-chest-row">' +
        '<button type="button" class="rm-chest-btn ' + cls + '" data-rm-chest="' + chestDef.key + '" data-pack="' + packNo + '">' +
          '<span class="rm-chest-ico">' + (claimed ? ICONS.check : ICONS.chest) + '</span>' +
          '<span class="rm-chest-copy">' +
            '<span class="rm-chest-title" style="display:block;">' + EngApp.state.esc(chestDef.title) + '</span>' +
            '<span class="rm-chest-sub" style="display:block;">' + EngApp.state.esc(subText) + '</span>' +
          '</span>' +
        '</button>' +
      '</div>'
    );
  }

  function buildNodeRowHtml(pack, stageDef, prog, unlocked, nextIdx) {
    const isDone = prog.doneStages.indexOf(stageDef.idx) >= 0;
    const isCurrent = unlocked && !isDone && stageDef.idx === nextIdx;
    const isLocked = !unlocked || (!isDone && stageDef.idx > nextIdx);
    const stateCls = isDone ? 'is-done' : (isCurrent ? 'is-current' : 'is-locked');
    const shiftCls = stageDef.idx % 2 === 0 ? 'shift-left' : 'shift-right';

    const wObj = stageDef.wordIdx >= 0 ? pack.words[stageDef.wordIdx] : null;
    const labelText = wObj
      ? stageDef.num + ' ' + wObj.word
      : stageDef.num + ' ' + stageDef.short;

    // 각 단어 노드 옆에 해당 단어 뜻·발음 카드, 종합 테스트 노드 옆에 4종 테스트 요약 배치
    let sideCard = '';
    if (wObj) {
      sideCard = (
        '<button type="button" class="rm-side-preview" data-rm-speak="' + EngApp.state.esc(wObj.word) + '">' +
          '<div class="rm-side-word">' + EngApp.state.esc(wObj.word) + '</div>' +
          '<div class="rm-side-ko">' + EngApp.state.esc(wObj.meaning) + '</div>' +
          '<span class="rm-side-tag">발음 듣기</span>' +
        '</button>'
      );
    } else {
      sideCard = (
        '<div class="rm-side-preview">' +
          '<div class="rm-side-word" style="font-size:13px;">4단계 마무리</div>' +
          '<div class="rm-side-ko">선잇기·철자·뜻·문장</div>' +
          '<span class="rm-side-tag">3단어 종합</span>' +
        '</div>'
      );
    }

    const iconSvg = isDone ? ICONS.check : (isLocked ? ICONS.lock : (ICONS[stageDef.icon] || ICONS.play));

    return (
      '<div class="rm-row ' + shiftCls + '"' + (isCurrent ? ' data-rm-current-node="1"' : '') + '>' +
        '<div class="rm-node-wrap ' + stateCls + '">' +
          '<button type="button" class="rm-node-btn ' + stateCls + '" data-rm-pack="' + pack.packNo + '" data-rm-stage="' + stageDef.idx + '" aria-label="' + EngApp.state.esc(stageDef.title) + '">' +
            iconSvg +
            '<span class="rm-node-num">' + stageDef.num + '</span>' +
          '</button>' +
          '<span class="rm-node-label">' + EngApp.state.esc(labelText) + '</span>' +
        '</div>' +
        sideCard +
      '</div>'
    );
  }

  function render(container) {
    if (!container) return;
    const packs = EngApp.data.PACKS;
    const stages = EngApp.data.STAGE_DEFS;
    const chests = EngApp.data.CHEST_DEFS;
    const esc = EngApp.state.esc;

    const html = packs.map(function (pack) {
      const prog = EngApp.state.getPackProg(pack.packNo);
      const unlocked = EngApp.state.isPackUnlocked(pack.packNo);
      const nextIdx = EngApp.state.getNextStageIdx(pack.packNo);

      const rows = [];
      stages.forEach(function (st) {
        rows.push(buildNodeRowHtml(pack, st, prog, unlocked, nextIdx));
        const chest = chests.find(function (c) { return c.afterIdx === st.idx; });
        if (chest) rows.push(buildChestRowHtml(pack.packNo, chest, prog, unlocked));
      });

      return (
        '<div class="rm-pack-section" id="rm-pack-' + pack.packNo + '">' +
          '<div class="rm-divider">' +
            '<span class="rm-divider-label">PACK ' + pack.packNo + '. <strong>' + esc(pack.theme) + '</strong> ' + esc(pack.subTitle) + '</span>' +
          '</div>' +
          '<div class="rm-track">' + rows.join('') + '</div>' +
        '</div>'
      );
    }).join('');

    container.innerHTML = html;

    container.querySelectorAll('[data-rm-pack]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const packNo = Number(btn.getAttribute('data-rm-pack'));
        const stageIdx = Number(btn.getAttribute('data-rm-stage'));
        if (btn.classList.contains('is-locked')) {
          EngApp.state.showToast('앞 단계를 먼저 완료하면 열려요!', 'err');
          return;
        }
        if (EngApp.preview && EngApp.preview.openStageModal) {
          EngApp.preview.openStageModal(packNo, stageIdx);
        }
      });
    });

    container.querySelectorAll('[data-rm-chest]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const packNo = Number(btn.getAttribute('data-pack'));
        const chestKey = btn.getAttribute('data-rm-chest');
        if (btn.classList.contains('is-claimed')) {
          EngApp.state.showToast('이미 열어본 보상상자예요!');
          return;
        }
        if (!btn.classList.contains('is-ready')) {
          EngApp.state.showToast(chestKey === 'mid' ? '①~③ 3단어 집중 학습을 완료하면 열 수 있어요!' : '④ 3단어 종합 테스트를 완료하면 열 수 있어요!', 'err');
          return;
        }
        if (EngApp.preview && EngApp.preview.openChestModal) {
          EngApp.preview.openChestModal(packNo, chestKey);
        }
      });
    });

    container.querySelectorAll('[data-rm-speak]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        EngApp.state.speakEn(btn.getAttribute('data-rm-speak'));
      });
    });
  }

  function scrollToPack(packNo) {
    const el = document.getElementById('rm-pack-' + packNo);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function scrollToCurrent() {
    const curNode = document.querySelector('[data-rm-current-node="1"]');
    if (curNode) {
      curNode.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    const p = EngApp.state.getProfile();
    scrollToPack(p.currentPack || 1);
  }

  function openTocModal(onSelectPack) {
    const root = document.getElementById('eng-modal-root');
    if (!root) return;
    const packs = EngApp.data.PACKS;
    const curPack = EngApp.state.getProfile().currentPack || 1;
    const esc = EngApp.state.esc;

    const listHtml = packs.map(function (pack) {
      const prog = EngApp.state.getPackProg(pack.packNo);
      const doneCnt = prog.doneStages.length;
      const isActive = pack.packNo === curPack;
      const isDone = doneCnt >= 4;
      return (
        '<button type="button" class="toc-item' + (isActive ? ' is-active' : '') + '" data-toc-pack="' + pack.packNo + '">' +
          '<span><span class="toc-pack-num">PACK ' + pack.packNo + '.</span><span class="toc-theme">' + esc(pack.theme) + '</span> ' + esc(pack.subTitle) + '</span>' +
          '<span class="toc-status' + (isDone ? ' is-done' : '') + '">' + (isDone ? '완료' : doneCnt + '/4') + '</span>' +
        '</button>'
      );
    }).join('');

    root.innerHTML =
      '<div class="eng-backdrop" id="toc-backdrop">' +
        '<div class="eng-modal" role="dialog" aria-modal="true" aria-label="전체 목차">' +
          '<div class="eng-modal-head">' +
            '<h2 class="eng-modal-title">목차</h2>' +
            '<button type="button" class="eng-modal-close" id="toc-close-top" aria-label="닫기">✕</button>' +
          '</div>' +
          '<div class="eng-modal-body"><div class="toc-list">' + listHtml + '</div></div>' +
          '<div class="eng-modal-foot">' +
            '<button type="button" class="eng-btn eng-btn-cream" id="toc-close-btn" style="width:100%;">닫기</button>' +
          '</div>' +
        '</div>' +
      '</div>';

    const close = function () { root.innerHTML = ''; };
    document.getElementById('toc-close-top').addEventListener('click', close);
    document.getElementById('toc-close-btn').addEventListener('click', close);
    document.getElementById('toc-backdrop').addEventListener('click', function (e) {
      if (e.target === e.currentTarget) close();
    });

    root.querySelectorAll('[data-toc-pack]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const pNo = Number(btn.getAttribute('data-toc-pack'));
        close();
        if (typeof onSelectPack === 'function') onSelectPack(pNo);
      });
    });
  }

  EngApp.roadmap = {
    render: render,
    scrollToPack: scrollToPack,
    scrollToCurrent: scrollToCurrent,
    openTocModal: openTocModal
  };
})(window);
