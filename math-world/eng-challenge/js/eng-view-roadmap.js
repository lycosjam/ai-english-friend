/* =========================================================
 * math-world/eng-challenge/js/eng-view-roadmap.js
 * 탭1 레벨업 · 3모드 커리큘럼 전환(주제별 20 / 파닉스 6 / 44개 개별 음가)
 * + PACK 세로 로드맵 · 보상상자 2종 · 목차 모달
 * ========================================================= */
(function (global) {
  'use strict';
  const EngApp = (global.EngApp = global.EngApp || {});

  const ICONS = {
    pen:   '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/></svg>',
    check: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>',
    play:  '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polygon points="6 4 20 12 6 20 6 4"/></svg>',
    chest: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="8" width="18" height="12" rx="2"/><path d="M3 12h18"/><path d="M12 8v12"/><path d="M7 8a2.5 2.5 0 0 1 5 0 2.5 2.5 0 0 1 5 0"/></svg>',
    lock:  '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>',
    spk:   '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/></svg>'
  };

  function getPackStages(pack) {
    const all = EngApp.data.STAGE_DEFS;
    const wLen = (pack && pack.words) ? pack.words.length : 0;
    return all.filter(function (st) {
      return st.wordIdx < 0 || st.wordIdx < wLen;
    });
  }

  function getNextStageIdxForPack(pack, prog) {
    const stages = getPackStages(pack);
    for (let i = 0; i < stages.length; i++) {
      if (prog.doneStages.indexOf(stages[i].idx) < 0) return stages[i].idx;
    }
    return 4;
  }

  function isWordStagesDone(pack, prog) {
    const wLen = (pack && pack.words) ? pack.words.length : 0;
    for (let i = 0; i < wLen; i++) {
      if (prog.doneStages.indexOf(i) < 0) return false;
    }
    return wLen > 0;
  }

  function isAllStagesDone(pack, prog) {
    return isWordStagesDone(pack, prog) && prog.doneStages.indexOf(3) >= 0;
  }

  function buildCurriculumBarHtml() {
    const cur = EngApp.data.getCurriculum ? EngApp.data.getCurriculum() : { mode: 'topic', groupId: '' };
    const groups = EngApp.data.getGroups ? EngApp.data.getGroups(cur.mode) : [];
    const esc = EngApp.state.esc;
    const selectedGrp = groups.find(function (g) { return g.id === cur.groupId; }) || groups[0] || null;

    const modeBtns = [
      { id: 'topic', label: '주제별 (20)' },
      { id: 'phonics', label: '파닉스 단계' },
      { id: 'phoneme44', label: '44개 음가' }
    ].map(function (m) {
      return '<button type="button" class="rm-mode-btn' + (cur.mode === m.id ? ' is-on' : '') + '" data-cur-mode="' + m.id + '">' + m.label + '</button>';
    }).join('');

    const optsHtml = groups.map(function (g) {
      const sel = selectedGrp && g.id === selectedGrp.id ? ' selected' : '';
      return '<option value="' + esc(g.id) + '"' + sel + '>' + esc(g.title) + ' (' + g.wordCount + '단어)</option>';
    }).join('');

    const phonemeBtnHtml = cur.mode === 'phoneme44' && selectedGrp && selectedGrp.file
      ? '<button type="button" class="rm-phoneme-play-btn" id="rm-play-cur-phoneme" data-phoneme-file="' + esc(selectedGrp.file) + '" aria-label="음가 소리 듣기">' + ICONS.spk + ' 음가 듣기</button>'
      : '';

    const isQuick = EngApp.state.isQuickReviewMode && EngApp.state.isQuickReviewMode();

    return (
      '<div class="rm-cur-panel">' +
        '<div class="rm-mode-seg" role="tablist" aria-label="커리큘럼 모드">' + modeBtns + '</div>' +
        '<div class="rm-group-row">' +
          '<select id="rm-group-select" class="rm-group-select" aria-label="학습 그룹 선택">' + optsHtml + '</select>' +
          phonemeBtnHtml +
        '</div>' +
        '<div class="rm-qa-bar">' +
          '<button type="button" class="rm-qa-toggle' + (isQuick ? ' is-on' : '') + '" id="rm-toggle-quick">' +
            (isQuick ? '빠른 검수 ON (무음)' : '빠른 검수 OFF') +
          '</button>' +
          '<button type="button" class="rm-qa-ph-btn" id="rm-open-ph-test">음가 테스트</button>' +
          '<button type="button" class="rm-qa-open-btn" id="rm-open-qa">850 검수</button>' +
        '</div>' +
      '</div>'
    );
  }

  function buildChestRowHtml(pack, chestDef, prog, unlocked) {
    const claimed = chestDef.key === 'mid' ? !!prog.midClaimed : !!prog.finalClaimed;
    const reqMet = chestDef.key === 'mid' ? isWordStagesDone(pack, prog) : isAllStagesDone(pack, prog);
    const ready = unlocked && !claimed && reqMet;
    const cls = claimed ? 'is-claimed' : (ready ? 'is-ready' : 'is-locked');
    const subText = claimed
      ? '보상 수령 완료 (+' + chestDef.reward + 'C)'
      : (ready ? '터치해서 보상 상자 열기' : chestDef.sub);

    return (
      '<div class="rm-chest-row">' +
        '<button type="button" class="rm-chest-btn ' + cls + '" data-rm-chest="' + chestDef.key + '" data-packid="' + EngApp.state.esc(pack.packId) + '">' +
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
    const isQuick = EngApp.state.isQuickReviewMode && EngApp.state.isQuickReviewMode();
    const isDone = prog.doneStages.indexOf(stageDef.idx) >= 0;
    const isCurrent = unlocked && !isDone && stageDef.idx === nextIdx;
    const isLocked = isQuick ? false : (!unlocked || (!isDone && stageDef.idx > nextIdx));
    const stateCls = isDone ? 'is-done' : (isCurrent ? 'is-current' : (isLocked ? 'is-locked' : 'is-open'));
    const shiftCls = stageDef.idx % 2 === 0 ? 'shift-left' : 'shift-right';
    const esc = EngApp.state.esc;

    const wObj = stageDef.wordIdx >= 0 ? pack.words[stageDef.wordIdx] : null;
    const labelText = wObj
      ? stageDef.num + '. ' + wObj.word
      : stageDef.num + '. ' + stageDef.short;

    let sideCard = '';
    if (wObj) {
      const disp = EngApp.phonics && EngApp.phonics.getDisplayMeta
        ? EngApp.phonics.getDisplayMeta(wObj)
        : { kindKey: wObj.isSight ? 'sight' : 'phonics', badgeText: wObj.isSight ? '통암기' : (wObj.seg || '파닉스') };
      sideCard = (
        '<button type="button" class="rm-side-preview" data-rm-speak="' + esc(wObj.word) + '">' +
          '<div class="rm-side-word">' + esc(wObj.word) + '</div>' +
          '<div class="rm-side-ko">' + esc(wObj.meaning) + '</div>' +
          '<span class="rm-side-tag is-' + esc(disp.kindKey) + '">' + esc(disp.badgeText) + '</span>' +
        '</button>'
      );
    } else {
      sideCard = (
        '<div class="rm-side-preview">' +
          '<div class="rm-side-word" style="font-size:13px;">4종 마무리</div>' +
          '<div class="rm-side-ko">선잇기·철자·뜻·문장</div>' +
          '<span class="rm-side-tag">종합 테스트</span>' +
        '</div>'
      );
    }

    const iconSvg = isDone ? ICONS.check : (isLocked ? ICONS.lock : (ICONS[stageDef.icon] || ICONS.play));

    return (
      '<div class="rm-row ' + shiftCls + '"' + (isCurrent ? ' data-rm-current-node="1"' : '') + '>' +
        '<div class="rm-node-wrap ' + stateCls + '">' +
          '<button type="button" class="rm-node-btn ' + stateCls + '" data-rm-packid="' + esc(pack.packId) + '" data-rm-stage="' + stageDef.idx + '" aria-label="' + esc(stageDef.title) + '">' +
            iconSvg +
            '<span class="rm-node-num">' + stageDef.num + '</span>' +
          '</button>' +
          '<span class="rm-node-label">' + esc(labelText) + '</span>' +
        '</div>' +
        sideCard +
      '</div>'
    );
  }

  function render(container) {
    if (!container) return;
    const packs = EngApp.data.PACKS || [];
    const chests = EngApp.data.CHEST_DEFS || [];
    const esc = EngApp.state.esc;

    const packsHtml = packs.map(function (pack) {
      const prog = EngApp.state.getPackProg(pack);
      const unlocked = EngApp.state.isPackUnlocked(pack);
      const stages = getPackStages(pack);
      const nextIdx = getNextStageIdxForPack(pack, prog);
      const lastWordIdx = pack.words.length - 1;

      const rows = [];
      stages.forEach(function (st) {
        rows.push(buildNodeRowHtml(pack, st, prog, unlocked, nextIdx));
        if (st.idx === lastWordIdx) {
          const midChest = chests.find(function (c) { return c.key === 'mid'; });
          if (midChest) rows.push(buildChestRowHtml(pack, midChest, prog, unlocked));
        }
        if (st.idx === 3) {
          const finChest = chests.find(function (c) { return c.key === 'final'; });
          if (finChest) rows.push(buildChestRowHtml(pack, finChest, prog, unlocked));
        }
      });

      return (
        '<div class="rm-pack-section" id="rm-pack-' + pack.packNo + '">' +
          '<div class="rm-divider">' +
            '<span class="rm-divider-label">PACK ' + pack.localNo + ' · <strong>' + esc(pack.theme) + '</strong></span>' +
          '</div>' +
          '<div class="rm-track">' + rows.join('') + '</div>' +
        '</div>'
      );
    }).join('');

    container.innerHTML = buildCurriculumBarHtml() + packsHtml;

    // 커리큘럼 모드 전환
    container.querySelectorAll('[data-cur-mode]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const nextMode = btn.getAttribute('data-cur-mode');
        EngApp.data.setCurriculum(nextMode, '');
        const cur = EngApp.data.getCurriculum();
        EngApp.state.setCurriculumSelection(cur.mode, cur.groupId);
        if (EngApp.main && EngApp.main.refreshViews) EngApp.main.refreshViews();
      });
    });

    // 그룹 선택 드롭다운
    const grpSel = container.querySelector('#rm-group-select');
    if (grpSel) {
      grpSel.addEventListener('change', function () {
        const cur = EngApp.data.getCurriculum();
        EngApp.data.setCurriculum(cur.mode, grpSel.value);
        EngApp.state.setCurriculumSelection(cur.mode, grpSel.value);
        if (EngApp.main && EngApp.main.refreshViews) EngApp.main.refreshViews();
      });
    }

    // 44개 개별 음가 미리듣기
    const phBtn = container.querySelector('#rm-play-cur-phoneme');
    if (phBtn) {
      phBtn.addEventListener('click', function () {
        const f = phBtn.getAttribute('data-phoneme-file');
        if (f && EngApp.audioSeq) EngApp.audioSeq.playPhonemeTwice([f]);
      });
    }

    // 부모 빠른 검수 모드 토글 & 850단어 검수 모달
    const quickBtn = container.querySelector('#rm-toggle-quick');
    if (quickBtn) {
      quickBtn.addEventListener('click', function () {
        const next = !(EngApp.state.isQuickReviewMode && EngApp.state.isQuickReviewMode());
        EngApp.state.setQuickReviewMode(next);
        EngApp.state.showToast(next ? '빠른 검수 ON: 무음 · 모든 문제 열림' : '빠른 검수 OFF: 정상 학습 모드', next ? 'ok' : '');
        if (EngApp.main && EngApp.main.refreshViews) EngApp.main.refreshViews();
      });
    }
    const qaBtn = container.querySelector('#rm-open-qa');
    if (qaBtn) {
      qaBtn.addEventListener('click', function () {
        if (EngApp.qa && EngApp.qa.openQaModal) EngApp.qa.openQaModal();
      });
    }
    const phTestBtn = container.querySelector('#rm-open-ph-test');
    if (phTestBtn) {
      phTestBtn.addEventListener('click', function () {
        if (EngApp.qa && EngApp.qa.openPhonemeTestModal) EngApp.qa.openPhonemeTestModal();
      });
    }

    // 노드 클릭
    container.querySelectorAll('[data-rm-packid]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const packId = btn.getAttribute('data-rm-packid');
        const stageIdx = Number(btn.getAttribute('data-rm-stage'));
        if (btn.classList.contains('is-locked')) {
          EngApp.state.showToast('앞 단계를 먼저 완료하면 열려요', 'err');
          return;
        }
        if (EngApp.preview && EngApp.preview.openStageModal) {
          EngApp.preview.openStageModal(packId, stageIdx);
        }
      });
    });

    // 보상 상자 클릭
    container.querySelectorAll('[data-rm-chest]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const packId = btn.getAttribute('data-packid');
        const chestKey = btn.getAttribute('data-rm-chest');
        if (btn.classList.contains('is-claimed')) {
          EngApp.state.showToast('이미 열어본 보상상자예요');
          return;
        }
        if (!btn.classList.contains('is-ready')) {
          EngApp.state.showToast(chestKey === 'mid' ? '단어 집중 학습을 먼저 완료해 주세요' : '종합 테스트를 완료하면 열 수 있어요', 'err');
          return;
        }
        if (EngApp.preview && EngApp.preview.openChestModal) {
          EngApp.preview.openChestModal(packId, chestKey);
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
    const packs = EngApp.data.PACKS || [];
    if (packs[0]) scrollToPack(packs[0].packNo);
  }

  function openTocModal(onSelectPack) {
    const root = document.getElementById('eng-modal-root');
    if (!root) return;
    const cur = EngApp.data.getCurriculum();
    const groups = EngApp.data.getGroups(cur.mode);
    const esc = EngApp.state.esc;

    const listHtml = groups.map(function (g) {
      const isActive = g.id === cur.groupId;
      return (
        '<button type="button" class="toc-item' + (isActive ? ' is-active' : '') + '" data-toc-gid="' + esc(g.id) + '">' +
          '<span><span class="toc-theme">' + esc(g.title) + '</span> <small style="color:#6B7684;">' + esc(g.subTitle) + '</small></span>' +
          '<span class="toc-status">' + g.packCount + ' PACK</span>' +
        '</button>'
      );
    }).join('');

    root.innerHTML =
      '<div class="eng-backdrop" id="toc-backdrop">' +
        '<div class="eng-modal" role="dialog" aria-modal="true" aria-label="전체 목차">' +
          '<div class="eng-modal-head">' +
            '<h2 class="eng-modal-title">전체 목차 (' + groups.length + '개 그룹)</h2>' +
            '<button type="button" class="eng-modal-close" id="toc-close-top" aria-label="닫기">✕</button>' +
          '</div>' +
          '<div class="eng-modal-body"><div class="toc-list">' + listHtml + '</div></div>' +
          '<div class="eng-modal-foot">' +
            '<button type="button" class="eng-btn eng-btn-soft" id="toc-close-btn" style="width:100%;">닫기</button>' +
          '</div>' +
        '</div>' +
      '</div>';

    const close = function () { root.innerHTML = ''; };
    document.getElementById('toc-close-top').addEventListener('click', close);
    document.getElementById('toc-close-btn').addEventListener('click', close);
    document.getElementById('toc-backdrop').addEventListener('click', function (e) {
      if (e.target === e.currentTarget) close();
    });

    root.querySelectorAll('[data-toc-gid]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const gid = btn.getAttribute('data-toc-gid');
        EngApp.data.setCurriculum(cur.mode, gid);
        EngApp.state.setCurriculumSelection(cur.mode, gid);
        close();
        if (EngApp.main && EngApp.main.refreshViews) EngApp.main.refreshViews();
        const firstPack = EngApp.data.PACKS[0];
        if (firstPack && typeof onSelectPack === 'function') onSelectPack(firstPack.packNo);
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
