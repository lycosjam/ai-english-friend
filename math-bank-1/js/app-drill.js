/* js/app-drill.js · 순수 연산 드릴 탭 */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  const A = MathBank._app;
  const S = A.state;

  function bindDrillModeSwitch() {
    A.appRoot.querySelectorAll('[data-dr-mode]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const next = btn.getAttribute('data-dr-mode');
        if (!next || next === S.drillState.drillMode) return;
        MathBank.sound.playTap();
        S.drillState.drillMode = next;
        renderDrill();
      });
    });
  }

  function renderDrill() {
    if (S.drillState.drillMode === 'principle' && MathBank.principleDrill) {
      renderPrincipleDrill();
      return;
    }
    const st = MathBank.state.get();
    if (!S.drillState.topicIds.length) S.drillState.topicIds = ['g2-mul-2'];

    const rounds = MathBank.drillBank.buildBatch({
      topicIds: S.drillState.topicIds,
      styleMode: S.drillState.styleMode,
      count: S.drillState.count,
      roundsCount: S.drillState.roundsCount,
      seed: S.drillState.seed
    });

    const activeTopics = MathBank.drillBank.getTopicsByGrade(S.drillState.activeGrade);
    // 카테고리별 그룹핑
    const categories = [];
    const catMap = {};
    activeTopics.forEach(function (t) {
      if (!catMap[t.category]) {
        catMap[t.category] = [];
        categories.push(t.category);
      }
      catMap[t.category].push(t);
    });

    const selectedObjs = S.drillState.topicIds.map(MathBank.drillBank.getTopic);
    const selectedStripHTML =
      '<div class="dr-selected-box">' +
        '<div class="dr-sel-head">' +
          '<span>선택됨 <b>' + selectedObjs.length + '개</b>' + (selectedObjs.length > 1 ? ' · 혼합 출제' : ' · 집중 출제') + '</span>' +
          (selectedObjs.length > 1 ? '<button class="dr-clear-btn" id="dr-keep-first">1개만 남기기</button>' : '') +
        '</div>' +
        '<div class="dr-sel-pills">' +
          selectedObjs.map(function (t) {
            return '<button class="dr-sel-pill" data-remove-topic="' + t.id + '" title="클릭하여 제거">' +
              '<span class="dr-g-dot g' + t.grade + '">' + t.grade + '</span>' + A.esc(t.shortLabel) +
              (selectedObjs.length > 1 ? ' <span class="dr-x">✕</span>' : '') +
            '</button>';
          }).join('') +
        '</div>' +
      '</div>';

    const categoriesHTML = categories.map(function (cat) {
      const items = catMap[cat];
      const isDanGrid = S.drillState.activeGrade === 2 && cat === '곱셈구구';
      const quickHelpers = isDanGrid
        ? '<div class="dr-quick-row">' +
            '<button class="dr-q-btn" data-dan-pack="2345">2~5단</button>' +
            '<button class="dr-q-btn" data-dan-pack="6789">6~9단</button>' +
            '<button class="dr-q-btn" data-dan-pack="all">2~9단 전체</button>' +
          '</div>'
        : '';

      return (
        '<div class="dr-cat-block">' +
          '<div class="dr-cat-head">' +
            '<span class="cs-label">' + A.esc(cat) + '</span>' +
            quickHelpers +
          '</div>' +
          '<div class="' + (isDanGrid ? 'dr-dan-grid' : 'simple-chip-wrap') + '">' +
            items.map(function (t) {
              const on = S.drillState.topicIds.indexOf(t.id) !== -1;
              return '<button class="simple-chip' + (isDanGrid ? ' dan' : ' sm') + (on ? ' active' : '') + '" data-drill-topic="' + t.id + '">' + A.esc(t.label) + '</button>';
            }).join('') +
          '</div>' +
        '</div>'
      );
    }).join('');

    const anyVertSupported = S.drillState.topicIds.some(function (id) {
      return MathBank.drillBank.getTopic(id).supportsVert;
    });

    const previewHTML = MathBank.pdfSheet.renderBatchHTML(rounds, st.profile, {
      includeConcept: false,
      includeAnswers: S.drillState.includeAnswers,
      explainMode: 'hard',
      showLevelBadge: false
    });
    const totalSheets = (previewHTML.match(/class="a4-sheet /g) || []).length;

    A.appRoot.innerHTML =
      '<div class="page-shell">' +
        A.renderTopNav() +
        '<div class="clean-studio-grid">' +
          '<aside class="clean-sidebar">' +
            '<div class="cs-head">' +
              '<h1>⚡ 연산 드릴</h1>' +
              '<p>순수 연산 집중과 원리·전략 연산을 자유롭게 전환해 출제해요.</p>' +
            '</div>' +
            '<div class="seg2 dr-mode-switch">' +
              '<button class="seg-btn active" data-dr-mode="pure">⚡ 순수 연산</button>' +
              '<button class="seg-btn" data-dr-mode="principle">🧠 원리·전략 연산</button>' +
            '</div>' +

            '<div class="seg3 dr-grade-tabs">' +
              [1, 2, 3].map(function (g) {
                const cntInG = selectedObjs.filter(function (t) { return t.grade === g; }).length;
                return '<button class="seg-btn' + (S.drillState.activeGrade === g ? ' active' : '') + '" data-dr-grade="' + g + '">' +
                  g + '학년' + (cntInG > 0 ? ' (' + cntInG + ')' : '') +
                '</button>';
              }).join('') +
            '</div>' +

            selectedStripHTML +

            '<div class="dr-topics-scroll">' + categoriesHTML + '</div>' +

            '<div class="cs-block">' +
              '<div class="cs-label">문항 수 (1쪽 기준)</div>' +
              '<div class="seg5">' +
                [8, 10, 12, 16, 20].map(function (n) {
                  return '<button class="seg-btn' + (S.drillState.count === n ? ' active' : '') + '" data-dr-cnt="' + n + '">' + n + '</button>';
                }).join('') +
              '</div>' +
            '</div>' +

            (anyVertSupported
              ? '<div class="cs-block">' +
                  '<div class="cs-label">문제 모양</div>' +
                  '<div class="seg3">' +
                    '<button class="seg-btn' + (S.drillState.styleMode === 'mix' ? ' active' : '') + '" data-dstyle="mix">가로+세로</button>' +
                    '<button class="seg-btn' + (S.drillState.styleMode === 'horiz' ? ' active' : '') + '" data-dstyle="horiz">가로셈만</button>' +
                    '<button class="seg-btn' + (S.drillState.styleMode === 'vert' ? ' active' : '') + '" data-dstyle="vert">세로셈만</button>' +
                  '</div>' +
                '</div>'
              : '') +

            '<div class="cs-block cs-inline-opts">' +
              '<label class="inline-sel"><span>회차</span>' +
                '<select id="dr-rounds">' +
                  [1, 2, 3, 4, 5, 6, 7].map(function (n) {
                    return '<option value="' + n + '"' + (S.drillState.roundsCount === n ? ' selected' : '') + '>' + n + '회 (' + n + '쪽)</option>';
                  }).join('') +
                '</select>' +
              '</label>' +
              '<label class="chk-inline"><input type="checkbox" id="dr-ans"' + (S.drillState.includeAnswers ? ' checked' : '') + '/> 정답지</label>' +
              '<button class="btn btn-soft btn-sm" id="dr-reroll">🎲 새 숫자</button>' +
            '</div>' +

            '<div class="cs-cta">' +
              '<button class="btn btn-primary btn-lg btn-block" id="dr-print">🖨️ A4 PDF 인쇄 (' + totalSheets + '쪽)</button>' +
              (MathBank.state.getSession('standalone:drill')
                ? '<button class="btn btn-gold btn-lg btn-block" id="dr-resume">▶ 풀던 연산 이어 풀기 (' + MathBank.state.getSession('standalone:drill').idx + '/' + MathBank.state.getSession('standalone:drill').total + ')</button>'
                : '') +
              '<button class="btn btn-success btn-lg btn-block" id="dr-play">📱 인앱에서 바로 풀기</button>' +
            '</div>' +
          '</aside>' +

          '<section class="studio-preview-pane">' +
            '<div class="preview-toolbar">' +
              '<span><b>📄 1쪽 ' + S.drillState.count + '문항 연산 드릴 미리보기</b> · 총 ' + totalSheets + '쪽</span>' +
              '<div class="ptb-right">' +
                A.renderPreviewZoomToggle() +
                '<button class="btn btn-gold btn-sm" id="dr-parent-ans">👩‍👧 부모 확인용 정답표</button>' +
                '<span class="ptb-tip">인쇄 시 [PDF로 저장] · [배경 그래픽 켜기]</span>' +
              '</div>' +
            '</div>' +
            '<div class="preview-paper-stream" id="preview-stream">' + previewHTML + '</div>' +
          '</section>' +
        '</div>' +
      '</div>';

    A.bindTopNav();
    bindDrillModeSwitch();
    A.bindPreviewZoom();

    A.appRoot.querySelectorAll('[data-dr-grade]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        MathBank.sound.playTap();
        S.drillState.activeGrade = Number(btn.getAttribute('data-dr-grade')) || 1;
        renderDrill();
      });
    });

    A.appRoot.querySelectorAll('[data-drill-topic]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        MathBank.sound.playTap();
        const tid = btn.getAttribute('data-drill-topic');
        const idx = S.drillState.topicIds.indexOf(tid);
        if (idx >= 0) {
          if (S.drillState.topicIds.length > 1) S.drillState.topicIds.splice(idx, 1);
        } else {
          S.drillState.topicIds.push(tid);
        }
        renderDrill();
      });
    });

    A.appRoot.querySelectorAll('[data-remove-topic]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (S.drillState.topicIds.length <= 1) return;
        MathBank.sound.playTap();
        const tid = btn.getAttribute('data-remove-topic');
        S.drillState.topicIds = S.drillState.topicIds.filter(function (x) { return x !== tid; });
        renderDrill();
      });
    });

    const keepBtn = document.getElementById('dr-keep-first');
    if (keepBtn) {
      keepBtn.addEventListener('click', function () {
        MathBank.sound.playTap();
        S.drillState.topicIds = [S.drillState.topicIds[0]];
        renderDrill();
      });
    }

    A.appRoot.querySelectorAll('[data-dan-pack]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        MathBank.sound.playTap();
        const pack = btn.getAttribute('data-dan-pack');
        const list = pack === '2345'
          ? ['g2-mul-2', 'g2-mul-3', 'g2-mul-4', 'g2-mul-5']
          : pack === '6789'
            ? ['g2-mul-6', 'g2-mul-7', 'g2-mul-8', 'g2-mul-9']
            : ['g2-mul-2', 'g2-mul-3', 'g2-mul-4', 'g2-mul-5', 'g2-mul-6', 'g2-mul-7', 'g2-mul-8', 'g2-mul-9'];
        S.drillState.topicIds = list.slice();
        renderDrill();
      });
    });

    A.appRoot.querySelectorAll('[data-dr-cnt]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        MathBank.sound.playTap();
        S.drillState.count = Number(btn.getAttribute('data-dr-cnt')) || 10;
        renderDrill();
      });
    });

    A.appRoot.querySelectorAll('[data-dstyle]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        MathBank.sound.playTap();
        S.drillState.styleMode = btn.getAttribute('data-dstyle');
        renderDrill();
      });
    });

    document.getElementById('dr-rounds').addEventListener('change', function (e) {
      S.drillState.roundsCount = Number(e.target.value) || 1;
      renderDrill();
    });

    document.getElementById('dr-ans').addEventListener('change', function (e) {
      S.drillState.includeAnswers = e.target.checked;
      renderDrill();
    });

    document.getElementById('dr-reroll').addEventListener('click', function () {
      MathBank.sound.playPop();
      S.drillState.seed = MathBank.prng.makeCode('DR');
      renderDrill();
    });

    document.getElementById('dr-print').addEventListener('click', function () {
      MathBank.sound.playTap();
      A.openParentGate({
        title: '부모님 확인 · 연산 드릴 PDF',
        desc: 'A4 PDF 인쇄(정답지 포함)는 부모님 전용 기능이에요.<br/><b>아래 계산의 정답 버튼</b>을 누르면 인쇄 화면이 열려요.',
        onConfirm: function () {
          MathBank.pdfSheet.triggerPrint(rounds, st.profile, {
            includeConcept: false,
            includeAnswers: S.drillState.includeAnswers,
            explainMode: 'hard',
            showLevelBadge: false
          });
        }
      });
    });

    document.getElementById('dr-parent-ans').addEventListener('click', function () {
      MathBank.sound.playTap();
      A.openParentGate({
        title: '부모님 확인 · 정답표 보기',
        desc: '정답표는 부모님 확인 후 열 수 있어요.<br/><b>아래 계산의 정답 버튼</b>을 눌러 주세요.',
        onConfirm: function () {
          A.openParentAnswerModal(rounds, { includeAnswers: true, explainMode: 'hard' });
        }
      });
    });

    function launchDrillQuiz() {
      MathBank.state.clearSession('standalone:drill');
      const fresh = MathBank.drillBank.buildRound({
        topicIds: S.drillState.topicIds,
        styleMode: S.drillState.styleMode,
        count: S.drillState.count,
        seed: MathBank.prng.makeCode('DR')
      });
      A.launchTrackedStandaloneQuiz({
        sessionKey: 'standalone:drill',
        roundSet: fresh,
        mode: 'bank',
        returnView: 'drill',
        doneLabel: '연산 드릴로 돌아가기 ➜',
        onFreshStart: function () { launchDrillQuiz(); }
      });
    }

    const drResumeBtn = document.getElementById('dr-resume');
    if (drResumeBtn) {
      drResumeBtn.addEventListener('click', function () {
        MathBank.sound.playTap();
        const savedDr = MathBank.state.getSession('standalone:drill');
        if (savedDr) A.resumeSavedSession(savedDr);
      });
    }

    document.getElementById('dr-play').addEventListener('click', function () {
      MathBank.sound.playTap();
      launchDrillQuiz();
    });
  }



  function renderPrincipleDrill() {
    const st = MathBank.state.get();
    const pd = S.drillState.principle || (S.drillState.principle = {
      grade: S.drillState.activeGrade || 1,
      topicId: (S.drillState.activeGrade === 2) ? 'p2-add-2d' : 'p1-add-carry',
      strategyIds: (S.drillState.activeGrade === 2) ? ['place-split', 'round-adjust'] : ['double-ten', 'front-ten'],
      compareMode: false,
      showExample: true,
      count: 6
    });

    const topicsInGrade = MathBank.principleDrill.getTopicsByGrade(pd.grade);
    let activeTopic = topicsInGrade.find(function (t) { return t.id === pd.topicId; });
    if (!activeTopic) {
      activeTopic = topicsInGrade[0] || MathBank.principleDrill.TOPICS[0];
      pd.topicId = activeTopic.id;
      pd.strategyIds = [activeTopic.strategies[0].id];
    }
    const validStratIds = activeTopic.strategies.map(function (s) { return s.id; });
    pd.strategyIds = (pd.strategyIds || []).filter(function (id) { return validStratIds.indexOf(id) !== -1; });
    if (!pd.strategyIds.length) pd.strategyIds = [validStratIds[0]];

    const canCompare = activeTopic.strategies.length >= 2;
    if (!canCompare) pd.compareMode = false;
    if (pd.compareMode && pd.strategyIds.length < 2) {
      pd.strategyIds = validStratIds.slice(0, 2);
    }

    const rounds = MathBank.principleDrill.buildBatch({
      topicId: pd.topicId,
      strategyIds: pd.strategyIds,
      compareMode: pd.compareMode,
      showExample: pd.showExample,
      count: pd.count,
      roundsCount: S.drillState.roundsCount,
      seed: S.drillState.seed
    });

    const previewHTML = MathBank.pdfSheet.renderBatchHTML(rounds, st.profile, {
      includeConcept: false,
      includeAnswers: S.drillState.includeAnswers,
      explainMode: 'all',
      showLevelBadge: false
    });
    const totalSheets = (previewHTML.match(/class="a4-sheet /g) || []).length;
    const countOpts = pd.compareMode ? [2, 3, 4, 6] : [4, 6, 8, 12];

    A.appRoot.innerHTML =
      '<div class="page-shell">' +
        A.renderTopNav() +
        '<div class="clean-studio-grid">' +
          '<aside class="clean-sidebar">' +
            '<div class="cs-head">' +
              '<h1>🧠 원리·전략 연산 드릴</h1>' +
              '<p>같은 식도 다양한 풀이 전략과 도판으로 원리를 체득해요.</p>' +
            '</div>' +

            '<div class="seg2 dr-mode-switch">' +
              '<button class="seg-btn" data-dr-mode="pure">⚡ 순수 연산</button>' +
              '<button class="seg-btn active is-principle" data-dr-mode="principle">🧠 원리·전략 연산</button>' +
            '</div>' +

            '<div class="seg3">' +
              [1, 2, 3].map(function (g) {
                return '<button class="seg-btn' + (pd.grade === g ? ' active' : '') + '" data-pd-grade="' + g + '">' + g + '학년 원리</button>';
              }).join('') +
            '</div>' +

            '<div class="cs-block">' +
              '<div class="cs-label">1. 계산 주제 고르기</div>' +
              '<div class="simple-chip-wrap">' +
                topicsInGrade.map(function (t) {
                  return '<button class="simple-chip sm' + (t.id === pd.topicId ? ' active' : '') + '" data-pd-topic="' + t.id + '">' + A.esc(t.label) + '</button>';
                }).join('') +
              '</div>' +
            '</div>' +

            '<div class="cs-block">' +
              '<div class="cs-label">2. 풀이 전략 선택 (복수 선택 가능)</div>' +
              '<div class="simple-chip-wrap">' +
                activeTopic.strategies.map(function (s) {
                  const on = pd.strategyIds.indexOf(s.id) !== -1;
                  return '<button class="pd-strat-chip' + (on ? ' active' : '') + '" data-pd-strat="' + s.id + '">' + A.esc(s.label) + '</button>';
                }).join('') +
              '</div>' +
            '</div>' +

            (canCompare
              ? '<div class="pd-compare-card">' +
                  '<label class="pd-compare-toggle"><input type="checkbox" id="pd-compare"' + (pd.compareMode ? ' checked' : '') + '/> 🔀 같은 식, 두 가지 방법으로 풀기</label>' +
                  '<div class="pd-compare-hint">선택한 전략 2개를 좌우로 나란히 배치해 풀이 원리를 비교해요.</div>' +
                '</div>'
              : '') +

            '<div class="cs-block">' +
              '<div class="cs-label">문항 수 (1회 기준)</div>' +
              '<div class="seg2" style="grid-template-columns:repeat(4,1fr);">' +
                countOpts.map(function (n) {
                  return '<button class="seg-btn' + (pd.count === n ? ' active' : '') + '" data-pd-cnt="' + n + '">' + n + '문항</button>';
                }).join('') +
              '</div>' +
            '</div>' +

            '<div class="cs-block cs-inline-opts">' +
              '<label class="inline-sel"><span>회차</span>' +
                '<select id="dr-rounds">' +
                  [1, 2, 3, 4, 5, 6, 7].map(function (n) {
                    return '<option value="' + n + '"' + (S.drillState.roundsCount === n ? ' selected' : '') + '>' + n + '회</option>';
                  }).join('') +
                '</select>' +
              '</label>' +
              '<label class="chk-inline"><input type="checkbox" id="pd-ex"' + (pd.showExample ? ' checked' : '') + '/> 상단 예시</label>' +
              '<label class="chk-inline"><input type="checkbox" id="dr-ans"' + (S.drillState.includeAnswers ? ' checked' : '') + '/> 정답·해설</label>' +
              '<button class="btn btn-soft btn-sm" id="dr-reroll">🎲 새 숫자</button>' +
            '</div>' +

            '<div class="cs-cta">' +
              '<button class="btn btn-primary btn-lg btn-block" id="dr-print">🖨️ A4 PDF 인쇄 (' + totalSheets + '쪽)</button>' +
              '<button class="btn btn-success btn-lg btn-block" id="dr-play">📱 인앱에서 바로 풀기</button>' +
            '</div>' +
          '</aside>' +

          '<section class="studio-preview-pane">' +
            '<div class="preview-toolbar">' +
              '<span><b>🧠 원리·전략 연산 드릴 미리보기</b> · 총 ' + totalSheets + '쪽</span>' +
              '<div class="ptb-right">' +
                (A.renderPreviewZoomToggle ? A.renderPreviewZoomToggle() : '') +
                '<button class="btn btn-gold btn-sm" id="dr-parent-ans">👩‍👧 부모 확인용 정답표</button>' +
                '<span class="ptb-tip">인쇄 시 [PDF로 저장] · [배경 그래픽 켜기]</span>' +
              '</div>' +
            '</div>' +
            '<div class="preview-paper-stream" id="preview-stream">' + previewHTML + '</div>' +
          '</section>' +
        '</div>' +
      '</div>';

    A.bindTopNav();
    if (A.bindPreviewZoom) A.bindPreviewZoom();
    bindDrillModeSwitch();

    A.appRoot.querySelectorAll('[data-pd-grade]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        MathBank.sound.playTap();
        pd.grade = Number(btn.getAttribute('data-pd-grade')) || 1;
        const firstT = MathBank.principleDrill.getTopicsByGrade(pd.grade)[0];
        if (firstT) {
          pd.topicId = firstT.id;
          pd.strategyIds = firstT.strategies.slice(0, pd.compareMode ? 2 : 1).map(function (s) { return s.id; });
        }
        renderDrill();
      });
    });

    A.appRoot.querySelectorAll('[data-pd-topic]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        MathBank.sound.playTap();
        pd.topicId = btn.getAttribute('data-pd-topic');
        const t = MathBank.principleDrill.getTopic(pd.topicId);
        pd.strategyIds = t.strategies.slice(0, pd.compareMode ? 2 : 1).map(function (s) { return s.id; });
        renderDrill();
      });
    });

    A.appRoot.querySelectorAll('[data-pd-strat]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        MathBank.sound.playTap();
        const sid = btn.getAttribute('data-pd-strat');
        const idx = pd.strategyIds.indexOf(sid);
        if (idx >= 0) {
          if (pd.strategyIds.length > (pd.compareMode ? 2 : 1)) pd.strategyIds.splice(idx, 1);
        } else {
          pd.strategyIds.push(sid);
          if (pd.compareMode && pd.strategyIds.length > 2) pd.strategyIds.shift();
        }
        renderDrill();
      });
    });

    const cmpChk = document.getElementById('pd-compare');
    if (cmpChk) {
      cmpChk.addEventListener('change', function (e) {
        pd.compareMode = e.target.checked;
        if (pd.compareMode) {
          if (pd.strategyIds.length < 2) pd.strategyIds = validStratIds.slice(0, 2);
          if (pd.count > 4) pd.count = 3;
        } else if (pd.count < 4) {
          pd.count = 6;
        }
        renderDrill();
      });
    }

    A.appRoot.querySelectorAll('[data-pd-cnt]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        MathBank.sound.playTap();
        pd.count = Number(btn.getAttribute('data-pd-cnt')) || 6;
        renderDrill();
      });
    });

    const exChk = document.getElementById('pd-ex');
    if (exChk) {
      exChk.addEventListener('change', function (e) {
        pd.showExample = e.target.checked;
        renderDrill();
      });
    }

    document.getElementById('dr-rounds').addEventListener('change', function (e) {
      S.drillState.roundsCount = Number(e.target.value) || 1;
      renderDrill();
    });
    document.getElementById('dr-ans').addEventListener('change', function (e) {
      S.drillState.includeAnswers = e.target.checked;
      renderDrill();
    });
    document.getElementById('dr-reroll').addEventListener('click', function () {
      MathBank.sound.playPop();
      S.drillState.seed = MathBank.prng.makeCode('PR');
      renderDrill();
    });

    document.getElementById('dr-print').addEventListener('click', function () {
      MathBank.sound.playTap();
      A.openParentGate({
        title: '부모님 확인 · 원리 연산 드릴 PDF',
        desc: 'A4 PDF 인쇄(정답·해설지 포함)는 부모님 전용 기능이에요.<br/><b>아래 계산의 정답 버튼</b>을 누르면 인쇄 화면이 열려요.',
        onConfirm: function () {
          MathBank.pdfSheet.triggerPrint(rounds, st.profile, {
            includeConcept: false,
            includeAnswers: S.drillState.includeAnswers,
            explainMode: 'all',
            showLevelBadge: false
          });
        }
      });
    });

    document.getElementById('dr-parent-ans').addEventListener('click', function () {
      MathBank.sound.playTap();
      A.openParentGate({
        title: '부모님 확인 · 정답표 보기',
        desc: '정답표는 부모님 확인 후 열 수 있어요.<br/><b>아래 계산의 정답 버튼</b>을 눌러 주세요.',
        onConfirm: function () {
          A.openParentAnswerModal(rounds, { includeAnswers: true, explainMode: 'all' });
        }
      });
    });

    document.getElementById('dr-play').addEventListener('click', function () {
      MathBank.sound.playTap();
      MathBank.state.clearSession('standalone:pdrill');
      A.launchTrackedStandaloneQuiz({
        sessionKey: 'standalone:pdrill',
        roundSet: rounds[0],
        mode: 'bank',
        returnView: 'drill',
        doneLabel: '원리 연산 드릴로 돌아가기 ➜'
      });
    });
  }

  A.renderDrill = renderDrill;
})(window);
