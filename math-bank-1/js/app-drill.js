/* js/app-drill.js · 순수 연산 드릴 탭 */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  const A = MathBank._app;
  const S = A.state;

  function renderDrill() {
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
              '<h1>⚡ 순수 연산 드릴</h1>' +
              '<p>원하는 연산을 1개만 집중하거나, 여러 개 골라 섞어 출제해요.</p>' +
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


  A.renderDrill = renderDrill;
})(window);
