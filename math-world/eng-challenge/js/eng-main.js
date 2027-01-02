/* =========================================================
 * math-world/eng-challenge/js/eng-main.js
 * 앱 부팅(850단어 JSON + CSV 동기화) · 4탭 전환 · 상단 헤더
 * + 확장 부모 설정 모달 (학습 스텝 체크박스 · 파닉스 난이도/빈칸수 · 음성 DB 복구)
 * ========================================================= */
(function (global) {
  'use strict';
  const EngApp = (global.EngApp = global.EngApp || {});

  let activeTab = 'levelup';

  const HERO_META = {
    self: {
      title: '자율학습',
      sub: '원하는 PACK 범위를 골라 플래시·시험·따라쓰기를 자유롭게 연습해요',
      svg: '<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 9h8M8 13h5M14 16l2 2 3-3"/></svg>'
    },
    review: {
      title: '복습 기록',
      sub: '학습 시 오답노트와 즐겨찾기한 단어들을 확인할 수 있습니다',
      svg: '<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 10v6M2 10l10-5 10 5-10 5z"/><path d="M6 12v5c0 1.7 2.7 3 6 3s6-1.3 6-3v-5"/></svg>'
    }
  };

  function getActiveTopPack() {
    const prof = EngApp.state.getProfile();
    const visible = EngApp.data.PACKS || [];
    if (prof.currentPackId) {
      const hit = visible.find(function (p) { return p.packId === prof.currentPackId; });
      if (hit) return hit;
    }
    // 현재 그룹에서 아직 완료하지 않은 첫 번째 PACK
    for (let i = 0; i < visible.length; i++) {
      const prog = EngApp.state.getPackProg(visible[i]);
      if (prog.doneStages.length < 4) return visible[i];
    }
    return visible[0] || null;
  }

  function renderTopbar() {
    const st = EngApp.state.getState();
    const prof = EngApp.state.getProfile();
    const pack = getActiveTopPack();

    document.getElementById('top-profile-name').textContent = prof.name || '아이 1';
    document.getElementById('top-coin-val').textContent = String(prof.coins || 0);
    document.getElementById('top-heart-val').textContent = String(prof.hearts || 5);

    const syncDot = document.getElementById('top-sync-dot');
    const meta = EngApp.data.getDataMeta ? EngApp.data.getDataMeta() : { count: 0, source: 'json' };
    const hasSheet = !!(st.sheetConfig && st.sheetConfig.csvUrl);
    syncDot.classList.toggle('is-sheet', hasSheet);
    syncDot.title = hasSheet
      ? ('구글 시트 연동됨 (' + meta.count + '단어)')
      : ('내장 마스터 ' + meta.count + '단어 · 로컬 저장');

    const isC2 = EngApp.child2 && EngApp.child2.isChild2Active && EngApp.child2.isChild2Active();
    const packCard = document.getElementById('top-pack-card');
    const hero = document.getElementById('top-hero-banner');
    const showPackCard = !isC2 && (activeTab === 'levelup' || activeTab === 'book');

    packCard.classList.toggle('is-hidden', !showPackCard);
    hero.classList.toggle('is-hidden', showPackCard);

    if (isC2 && (activeTab === 'levelup' || activeTab === 'book')) {
      document.getElementById('top-hero-title').textContent = '음가 하나씩 배우기';
      document.getElementById('top-hero-sub').textContent = '단모음 · 단일 자음 · 이중자음과 장모음을 소리대로 익혀요';
      document.getElementById('top-hero-badge').innerHTML = HERO_META.self.svg;
    } else if (showPackCard && pack) {
      document.getElementById('top-pack-lv').textContent = 'PACK ' + pack.localNo;
      document.getElementById('top-pack-title').textContent = pack.theme;
      document.getElementById('top-pack-words').textContent = pack.words.map(function (w) { return w.word; }).join(' · ');
    } else if (HERO_META[activeTab]) {
      document.getElementById('top-hero-title').textContent = HERO_META[activeTab].title;
      document.getElementById('top-hero-sub').textContent = HERO_META[activeTab].sub;
      document.getElementById('top-hero-badge').innerHTML = HERO_META[activeTab].svg;
    }
  }

  function refreshViews() {
    renderTopbar();
    const isC2 = EngApp.child2 && EngApp.child2.isChild2Active && EngApp.child2.isChild2Active();
    if (isC2) {
      EngApp.child2.renderMap(document.getElementById('view-levelup'));
    } else {
      EngApp.roadmap.render(document.getElementById('view-levelup'));
    }
    EngApp.tabs.renderBook(document.getElementById('view-book'));
    EngApp.tabs.renderSelf(document.getElementById('view-self'));
    EngApp.tabs.renderReview(document.getElementById('view-review'));
  }

  function switchTab(tabName) {
    activeTab = tabName;
    document.querySelectorAll('.eng-nav-btn').forEach(function (btn) {
      const on = btn.getAttribute('data-tab') === tabName;
      btn.classList.toggle('active', on);
      btn.setAttribute('aria-selected', on ? 'true' : 'false');
    });
    document.querySelectorAll('.eng-tab-view').forEach(function (sec) {
      sec.classList.toggle('active', sec.id === 'view-' + tabName);
    });
    renderTopbar();
    const sheet = document.getElementById('eng-main-sheet');
    if (sheet) sheet.scrollTop = 0;
  }

  function openSettingsModal() {
    const root = document.getElementById('eng-modal-root');
    if (!root) return;
    const st = EngApp.state.getState();
    const sc = st.sheetConfig || {};
    const steps = EngApp.state.getStudySteps();
    const phOpts = EngApp.state.getPhonicsOptions();
    const ttsSt = EngApp.audioSeq && EngApp.audioSeq.getTtsStatus ? EngApp.audioSeq.getTtsStatus() : {};
    const dataMeta = EngApp.data.getDataMeta ? EngApp.data.getDataMeta() : { count: 0 };
    const esc = EngApp.state.esc;

    const ttsBadge = ttsSt.mode === 'live'
      ? (ttsSt.connected ? 'Google Live 연결됨' : 'Google Live 대기 (공유 키)')
      : '기기 기본 음성 (math-world 설정 공유)';

    root.innerHTML =
      '<div class="eng-backdrop" id="cfg-backdrop">' +
        '<div class="eng-modal is-toss-study" role="dialog" aria-modal="true" aria-label="부모 설정">' +
          '<div class="eng-modal-head">' +
            '<h2 class="eng-modal-title">부모 설정 · 학습 옵션</h2>' +
            '<button type="button" class="eng-modal-close" id="cfg-close" aria-label="닫기">✕</button>' +
          '</div>' +
          '<div class="eng-modal-body">' +
            '<div class="cfg-grp">' +
              '<label class="cfg-lbl">1. 학습 아이 선택</label>' +
              '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">' +
                '<button type="button" class="eng-btn ' + (st.activeProfile === 'p1' ? 'eng-btn-blue' : 'eng-btn-soft') + '" data-pick-prof="p1">' + esc(st.profiles.p1.name) + ' (첫째)</button>' +
                '<button type="button" class="eng-btn ' + (st.activeProfile === 'p2' ? 'eng-btn-blue' : 'eng-btn-soft') + '" data-pick-prof="p2">' + esc(st.profiles.p2.name) + ' (둘째)</button>' +
              '</div>' +
            '</div>' +

            '<div class="cfg-grp" style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">' +
              '<div><label class="cfg-lbl" for="cfg-p1">아이 1 이름</label><input id="cfg-p1" class="cfg-inp" value="' + esc(st.profiles.p1.name) + '" maxlength="12" /></div>' +
              '<div><label class="cfg-lbl" for="cfg-p2">아이 2 이름</label><input id="cfg-p2" class="cfg-inp" value="' + esc(st.profiles.p2.name) + '" maxlength="12" /></div>' +
            '</div>' +

            '<label class="cfg-check-row" style="margin-bottom:10px;">' +
              '<input type="checkbox" id="cfg-c2-all"' + (sc.child2AllowAllModes ? ' checked' : '') + ' />' +
              '<span><strong>아이 2 전체 모드 허용</strong> <small>끄면 음가 하나씩 전용 화면으로 고정</small></span>' +
            '</label>' +

            '<div class="cfg-grp cfg-card" id="cfg-cur-card">' +
              '<div class="cfg-lbl">2. 아이 1 커리큘럼 · 학습 단계 · 검수</div>' +
              '<div class="rm-mode-seg" id="cfg-cur-mode-seg" style="margin-bottom:8px;">' +
                '<button type="button" class="rm-mode-btn" data-cfg-mode="topic">주제별 (' + ((EngApp.data.getAllTopicGroups ? EngApp.data.getAllTopicGroups().length : 0) || 60) + ')</button>' +
                '<button type="button" class="rm-mode-btn" data-cfg-mode="phonics">파닉스 단계</button>' +
                '<button type="button" class="rm-mode-btn" data-cfg-mode="phoneme44">44개 음가</button>' +
              '</div>' +
              '<div id="cfg-stage-wrap" style="margin-bottom:8px;">' +
                '<label class="cfg-sub-lbl" for="cfg-topic-stage">학습 단계 선택 (주제별)</label>' +
                '<select id="cfg-topic-stage" class="self-select">' +
                  '<option value="">전체 단계 (명사 → 동사 → 기능어)</option>' +
                  '<option value="1단계">1단계 · 명사 · 색깔 · 숫자 · 인사</option>' +
                  '<option value="2단계">2단계 · 행동 동사 · 형용사</option>' +
                  '<option value="3단계">3단계 · 기능어 · 세트 시리즈</option>' +
                '</select>' +
              '</div>' +
              '<div style="margin-bottom:10px;">' +
                '<label class="cfg-sub-lbl" for="cfg-group-sel">세부 주제 / 그룹 선택</label>' +
                '<select id="cfg-group-sel" class="self-select"></select>' +
              '</div>' +
              '<div class="rm-qa-bar">' +
                '<button type="button" class="rm-qa-toggle' + (EngApp.state.isQuickReviewMode() ? ' is-on' : '') + '" id="cfg-toggle-quick">' +
                  (EngApp.state.isQuickReviewMode() ? '부모 테스트 ON (전체 열림)' : '부모 테스트 OFF') +
                '</button>' +
                '<button type="button" class="rm-qa-open-btn" id="cfg-open-qa">850 검수</button>' +
              '</div>' +
            '</div>' +

            '<div class="cfg-grp cfg-card">' +
              '<div class="cfg-lbl">3. 1단어 학습 단계 선택 (체크한 순서대로 진행)</div>' +
              '<label class="cfg-check-row"><input type="checkbox" id="cfg-st-listen"' + (steps.listen ? ' checked' : '') + ' /><span><strong>소리·그림·뜻 인지</strong> <small>파동 + 단어 2회</small></span></label>' +
              '<label class="cfg-check-row"><input type="checkbox" id="cfg-st-match"' + (steps.phonicsMatch ? ' checked' : '') + ' /><span><strong>핵심 음가 빈칸 터치 맞추기</strong> <small>기본 · 실제 IPA 음가 4지선다</small></span></label>' +
              '<label class="cfg-check-row"><input type="checkbox" id="cfg-st-trace"' + (steps.trace ? ' checked' : '') + ' /><span><strong>핵심 음가 따라쓰기</strong> <small>터치·펜 필기 연습 추가</small></span></label>' +
              '<label class="cfg-check-row"><input type="checkbox" id="cfg-st-block"' + (steps.blockBuild ? ' checked' : '') + ' /><span><strong>전체 단어 글자 블록 완성</strong> <small>기본 · 알파벳 순서 터치</small></span></label>' +
              '<label class="cfg-check-row"><input type="checkbox" id="cfg-st-qwerty"' + (steps.qwertyBuild ? ' checked' : '') + ' /><span><strong>전체 단어 쿼티 키보드 완성</strong> <small>키보드 입력 단계 추가</small></span></label>' +
            '</div>' +

            '<div class="cfg-grp cfg-card">' +
              '<div class="cfg-lbl">3. 파닉스 빈칸 출제 옵션</div>' +
              '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">' +
                '<div>' +
                  '<label class="cfg-sub-lbl" for="cfg-diff">예외 음가 난이도</label>' +
                  '<select id="cfg-diff" class="self-select">' +
                    '<option value="basic"' + (phOpts.difficulty === 'basic' ? ' selected' : '') + '>초급 (규칙만)</option>' +
                    '<option value="advanced"' + (phOpts.difficulty === 'advanced' ? ' selected' : '') + '>심화 (예외 포함)</option>' +
                  '</select>' +
                '</div>' +
                '<div>' +
                  '<label class="cfg-sub-lbl" for="cfg-blanks">단어당 빈칸 수</label>' +
                  '<select id="cfg-blanks" class="self-select">' +
                    '<option value="2"' + (phOpts.maxBlanks === 2 ? ' selected' : '') + '>1~2개 (기본)</option>' +
                    '<option value="1"' + (phOpts.maxBlanks === 1 ? ' selected' : '') + '>1개만 노출</option>' +
                  '</select>' +
                '</div>' +
              '</div>' +
              '<label class="cfg-check-row" style="margin-top:8px;border-top:1px solid #F2F4F6;border-bottom:none;padding-top:9px;">' +
                '<input type="checkbox" id="cfg-chunk-build"' + (sc.longWordChunkBuild !== false ? ' checked' : '') + ' />' +
                '<span><strong>긴 단어·복합어 덩어리 블록 조립</strong> <small>끄면 모든 단어가 알파벳 낱글자 조립</small></span>' +
              '</label>' +
            '</div>' +

            '<div class="cfg-grp cfg-card">' +
              '<div class="cfg-lbl">4. 음성 엔진 · 속도 (' + esc(ttsBadge) + ')</div>' +
              '<div style="margin-bottom:8px;">' +
                '<label class="cfg-sub-lbl" for="cfg-tts-engine">TTS 엔진</label>' +
                '<select id="cfg-tts-engine" class="self-select">' +
                  '<option value="device"' + ((EngApp.state.getTtsEngine && EngApp.state.getTtsEngine() === 'device') ? ' selected' : '') + '>기기 Google TTS (기본 · 빠른 반응)</option>' +
                  '<option value="live"' + ((EngApp.state.getTtsEngine && EngApp.state.getTtsEngine() === 'live') ? ' selected' : '') + '>Google Live TTS (WebSocket)</option>' +
                '</select>' +
              '</div>' +
              '<div style="margin-bottom:10px;">' +
                '<div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:4px;">' +
                  '<label class="cfg-sub-lbl" for="cfg-rate" style="margin:0;">TTS 발음 속도 (0.5x ~ 1.0x)</label>' +
                  '<strong id="cfg-rate-val" style="font-size:13px;color:#3182F6;">' + (Math.max(0.5, Math.min(1.0, Number(sc.ttsRate) || 0.85))).toFixed(2) + 'x</strong>' +
                '</div>' +
                '<div style="display:flex;align-items:center;gap:8px;">' +
                  '<input id="cfg-rate" type="range" min="0.5" max="1.0" step="0.05" value="' + (Math.max(0.5, Math.min(1.0, Number(sc.ttsRate) || 0.85))).toFixed(2) + '" style="flex:1;accent-color:#3182F6;" />' +
                  '<button type="button" class="eng-btn eng-btn-soft" id="cfg-rate-test" style="flex-shrink:0;padding:6px 10px;font-size:12px;">속도 듣기</button>' +
                '</div>' +
              '</div>' +
              '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">' +
                '<button type="button" class="eng-btn eng-btn-soft" id="cfg-repair-db" style="font-size:12.5px;padding:9px 8px;">오염 음성 점검·정리</button>' +
                '<button type="button" class="eng-btn eng-btn-soft" id="cfg-reset-db" style="font-size:12.5px;padding:9px 8px;color:#E11D48;">음성 DB 완전 재생성</button>' +
              '</div>' +
              '<div class="cfg-help">기본값은 기기 내장 Google TTS(즉시 재생·오프라인 지원)입니다.</div>' +
            '</div>' +

            '<div class="cfg-grp">' +
              '<label class="cfg-lbl" for="cfg-csv">5. 구글 시트 웹 게시 CSV URL (현재 ' + dataMeta.count + '단어)</label>' +
              '<div style="display:flex;gap:6px;">' +
                '<input id="cfg-csv" type="url" class="cfg-inp" placeholder="비워두면 내장 850단어 마스터 사용" value="' + esc(sc.csvUrl || '') + '" />' +
                '<button type="button" class="eng-btn eng-btn-soft" id="cfg-sync-csv" style="flex-shrink:0;padding:8px 12px;font-size:12.5px;">동기화</button>' +
              '</div>' +
              '<div class="cfg-help">시트를 수정한 뒤 웹에 게시(CSV) URL을 넣으면 최신 단어로 자동 갱신됩니다.</div>' +
            '</div>' +

            '<div class="cfg-grp" style="margin-bottom:0;">' +
              '<button type="button" class="eng-btn eng-btn-soft" id="cfg-reset-btn" style="width:100%;color:#E11D48;">현재 아이 테스트 진도 초기화</button>' +
            '</div>' +
          '</div>' +
          '<div class="eng-modal-foot">' +
            '<button type="button" class="eng-btn eng-btn-blue" id="cfg-save-btn" style="width:100%;">설정 저장</button>' +
          '</div>' +
        '</div>' +
      '</div>';

    let pickedProf = st.activeProfile;
    const initCur = EngApp.data.getCurriculum ? EngApp.data.getCurriculum() : { mode: 'topic', groupId: '', topicStage: '' };
    let pickedMode = initCur.mode || 'topic';
    let pickedStage = initCur.topicStage || '';
    let pickedGroupId = initCur.groupId || '';
    const close = function () { root.innerHTML = ''; };

    function syncCfgCurriculumUi() {
      root.querySelectorAll('[data-cfg-mode]').forEach(function (b) {
        b.classList.toggle('is-on', b.getAttribute('data-cfg-mode') === pickedMode);
      });
      const stageWrap = document.getElementById('cfg-stage-wrap');
      const stageSel = document.getElementById('cfg-topic-stage');
      if (stageWrap) stageWrap.style.display = pickedMode === 'topic' ? '' : 'none';
      if (stageSel) stageSel.value = pickedStage;

      const allGrps = pickedMode === 'topic' && EngApp.data.getAllTopicGroups
        ? EngApp.data.getAllTopicGroups()
        : (EngApp.data.getGroups ? EngApp.data.getGroups(pickedMode) : []);
      const filteredGrps = (pickedMode === 'topic' && pickedStage)
        ? allGrps.filter(function (g) { return g.stage === pickedStage; })
        : allGrps;
      const list = filteredGrps.length ? filteredGrps : allGrps;
      if (!list.some(function (g) { return g.id === pickedGroupId; })) {
        pickedGroupId = list[0] ? list[0].id : '';
      }
      const grpSel = document.getElementById('cfg-group-sel');
      if (grpSel) {
        grpSel.innerHTML = list.map(function (g) {
          const sel = g.id === pickedGroupId ? ' selected' : '';
          const tagSuffix = (pickedMode === 'topic' && g.topicTag && g.topicTag !== g.displayTitle)
            ? ' [' + g.topicTag + ']'
            : '';
          return '<option value="' + esc(g.id) + '"' + sel + '>' + esc(g.title) + esc(tagSuffix) + ' (' + g.wordCount + '단어)</option>';
        }).join('');
      }
    }

    syncCfgCurriculumUi();

    root.querySelectorAll('[data-cfg-mode]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        pickedMode = btn.getAttribute('data-cfg-mode');
        pickedGroupId = '';
        syncCfgCurriculumUi();
      });
    });

    const cfgStageSel = document.getElementById('cfg-topic-stage');
    if (cfgStageSel) {
      cfgStageSel.addEventListener('change', function () {
        pickedStage = cfgStageSel.value || '';
        pickedGroupId = '';
        syncCfgCurriculumUi();
      });
    }

    const cfgGrpSel = document.getElementById('cfg-group-sel');
    if (cfgGrpSel) {
      cfgGrpSel.addEventListener('change', function () {
        pickedGroupId = cfgGrpSel.value || '';
      });
    }

    const cfgQuickBtn = document.getElementById('cfg-toggle-quick');
    if (cfgQuickBtn) {
      cfgQuickBtn.addEventListener('click', function () {
        const next = !(EngApp.state.isQuickReviewMode && EngApp.state.isQuickReviewMode());
        EngApp.state.setQuickReviewMode(next);
        cfgQuickBtn.classList.toggle('is-on', next);
        cfgQuickBtn.textContent = next ? '부모 테스트 ON (전체 열림)' : '부모 테스트 OFF';
        EngApp.state.showToast(next ? '부모 테스트 ON: 음가 맞추기만 · 모든 단어 열림' : '부모 테스트 OFF: 정상 학습 모드', next ? 'ok' : '');
        refreshViews();
      });
    }

    const cfgQaBtn = document.getElementById('cfg-open-qa');
    if (cfgQaBtn) {
      cfgQaBtn.addEventListener('click', function () {
        if (EngApp.qa && EngApp.qa.openQaModal) EngApp.qa.openQaModal();
      });
    }

    document.getElementById('cfg-close').addEventListener('click', close);
    document.getElementById('cfg-backdrop').addEventListener('click', function (e) {
      if (e.target === e.currentTarget) close();
    });

    root.querySelectorAll('[data-pick-prof]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        pickedProf = btn.getAttribute('data-pick-prof');
        root.querySelectorAll('[data-pick-prof]').forEach(function (b) {
          const on = b.getAttribute('data-pick-prof') === pickedProf;
          b.className = 'eng-btn ' + (on ? 'eng-btn-blue' : 'eng-btn-soft');
        });
      });
    });

    document.getElementById('cfg-repair-db').addEventListener('click', function () {
      if (!EngApp.audioSeq || !EngApp.audioSeq.inspectAndRepairTtsDb) return;
      EngApp.audioSeq.inspectAndRepairTtsDb().then(function (res) {
        if (res.recreated) EngApp.state.showToast('손상된 음성 DB를 새로 생성했어요', 'ok');
        else if (res.removed > 0) EngApp.state.showToast('오염된 음성 ' + res.removed + '건을 정리했어요', 'ok');
        else EngApp.state.showToast('음성 캐시 정상 (' + res.total + '건 보관 중)', 'ok');
      });
    });

    document.getElementById('cfg-reset-db').addEventListener('click', function () {
      if (!global.confirm('저장된 Live TTS 음성 캐시 DB를 삭제하고 새로 생성할까요?')) return;
      if (!EngApp.audioSeq || !EngApp.audioSeq.recreateTtsDb) return;
      EngApp.audioSeq.recreateTtsDb().then(function (res) {
        EngApp.state.showToast(res.ok ? '음성 캐시 DB를 깨끗하게 재생성했어요' : 'DB 재생성에 실패했어요', res.ok ? 'ok' : 'err');
      });
    });

    document.getElementById('cfg-sync-csv').addEventListener('click', function () {
      const url = (document.getElementById('cfg-csv').value || '').trim();
      if (!url) {
        EngApp.state.showToast('먼저 구글 시트 CSV URL을 입력해 주세요', 'err');
        return;
      }
      EngApp.state.showToast('시트 데이터를 불러오는 중...');
      EngApp.data.syncCsvUrl(url).then(function (res) {
        if (res.ok) {
          EngApp.state.updateSettings({ sheetConfig: { csvUrl: url } });
          refreshViews();
          EngApp.state.showToast('최신 시트 ' + res.count + '단어를 반영했어요', 'ok');
        } else {
          EngApp.state.showToast('시트 동기화 실패: URL과 웹 게시 상태를 확인하세요', 'err');
        }
      });
    });

    document.getElementById('cfg-reset-btn').addEventListener('click', function () {
      if (!global.confirm('현재 아이의 테스트 진행 기록을 초기화할까요?')) return;
      EngApp.state.resetCurrentProgress();
      close();
      refreshViews();
      EngApp.state.showToast('진행 기록을 초기화했어요');
    });

    const rateInp = document.getElementById('cfg-rate');
    const rateVal = document.getElementById('cfg-rate-val');
    if (rateInp && rateVal) {
      rateInp.addEventListener('input', function () {
        const v = Math.max(0.5, Math.min(1.0, Number(rateInp.value) || 0.85));
        rateVal.textContent = v.toFixed(2) + 'x';
      });
    }
    const rateTestBtn = document.getElementById('cfg-rate-test');
    if (rateTestBtn && rateInp) {
      rateTestBtn.addEventListener('click', function () {
        const v = Math.max(0.5, Math.min(1.0, Number(rateInp.value) || 0.85));
        const eng = document.getElementById('cfg-tts-engine').value === 'live' ? 'live' : 'device';
        EngApp.state.updateSettings({ sheetConfig: { ttsRate: v, ttsEngine: eng } });
        if (EngApp.audioSeq && EngApp.audioSeq.playWordOnce) {
          EngApp.audioSeq.playWordOnce('school');
        }
      });
    }

    document.getElementById('cfg-save-btn').addEventListener('click', function () {
      const prevProf = st.activeProfile;
      const csvUrl = (document.getElementById('cfg-csv').value || '').trim();
      const clampedRate = Math.max(0.5, Math.min(1.0, Number(document.getElementById('cfg-rate').value) || 0.85));
      EngApp.state.updateSettings({
        activeProfile: pickedProf,
        p1Name: (document.getElementById('cfg-p1').value || '').trim() || '아이 1',
        p2Name: (document.getElementById('cfg-p2').value || '').trim() || '아이 2',
        sheetConfig: {
          csvUrl: csvUrl,
          ttsEngine: document.getElementById('cfg-tts-engine').value === 'live' ? 'live' : 'device',
          ttsRate: clampedRate,
          phonicsDifficulty: document.getElementById('cfg-diff').value === 'advanced' ? 'advanced' : 'basic',
          phonicsMaxBlanks: Number(document.getElementById('cfg-blanks').value) === 1 ? 1 : 2,
          longWordChunkBuild: !!document.getElementById('cfg-chunk-build').checked,
          child2AllowAllModes: !!document.getElementById('cfg-c2-all').checked,
          studySteps: {
            listen: !!document.getElementById('cfg-st-listen').checked,
            phonicsMatch: !!document.getElementById('cfg-st-match').checked,
            trace: !!document.getElementById('cfg-st-trace').checked,
            blockBuild: !!document.getElementById('cfg-st-block').checked,
            qwertyBuild: !!document.getElementById('cfg-st-qwerty').checked
          }
        }
      });
      if (pickedProf === prevProf) {
        EngApp.data.setCurriculum(pickedMode, pickedGroupId, pickedStage);
        const cur = EngApp.data.getCurriculum();
        EngApp.state.setCurriculumSelection(cur.mode, cur.groupId, cur.topicStage);
      } else {
        const prof = EngApp.state.getProfile();
        EngApp.data.setCurriculum(prof.curriculumMode || 'topic', prof.curriculumGroupId || '', prof.curriculumTopicStage || '');
      }
      close();
      refreshViews();
      EngApp.state.showToast('설정을 저장했어요', 'ok');
    });
  }

  function bindGlobalEvents() {
    document.querySelectorAll('.eng-nav-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        switchTab(btn.getAttribute('data-tab'));
      });
    });

    document.getElementById('btn-open-settings').addEventListener('click', openSettingsModal);

    document.getElementById('btn-scroll-current').addEventListener('click', function () {
      const topPack = getActiveTopPack();
      if (activeTab === 'book') {
        EngApp.tabs.scrollBookToPack(topPack ? topPack.packNo : 1);
      } else {
        EngApp.roadmap.scrollToCurrent();
      }
    });

    document.getElementById('btn-open-toc').addEventListener('click', function () {
      EngApp.roadmap.openTocModal(function (packNo) {
        if (activeTab === 'book') EngApp.tabs.scrollBookToPack(packNo);
        else EngApp.roadmap.scrollToPack(packNo);
      });
    });
  }

  function boot() {
    bindGlobalEvents();
    const st = EngApp.state.getState();
    const prof = EngApp.state.getProfile();
    const csvUrl = st.sheetConfig && st.sheetConfig.csvUrl ? st.sheetConfig.csvUrl : '';
    EngApp.data.loadMasterData(csvUrl).then(function () {
      EngApp.data.setCurriculum(prof.curriculumMode || 'topic', prof.curriculumGroupId || '', prof.curriculumTopicStage || '');
      refreshViews();
      switchTab('levelup');
    });
  }

  EngApp.main = {
    boot: boot,
    refreshViews: refreshViews,
    switchTab: switchTab
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})(window);
