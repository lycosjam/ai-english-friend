/* =========================================================
   js/ui/tab-bank-admin.js · 4탭: 수학월드 연동 5단계 프리셋 · 단원/차시 다중 선택 · 문항 검수
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});
  const UI = (MathBank.ui = MathBank.ui || {});

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  const GAME_STAGES = [
    { id: 'concept', label: '🌱 1. 차시 개념' },
    { id: 'review', label: '✏️ 2. 차시 유형' },
    { id: 'apply', label: '🔥 3. 차시 응용' },
    { id: 'unitTest', label: '🏆 4. 단원평가' },
    { id: 'miscTrap', label: '💎 5. 심화·클리닉' }
  ];

  const ad = {
    grade: null,
    semester: 'all',
    openUnitId: '',
    showQaForUnit: ''
  };
  let adminHydrated = false;
  let renderSeq = 0;

  function hydrateAdminState() {
    if (adminHydrated) return;
    adminHydrated = true;
    if (MathBank.state && MathBank.state.loadUIState) {
      const saved = MathBank.state.loadUIState('adminState', null);
      if (saved && typeof saved === 'object') Object.assign(ad, saved);
    }
  }

  function persistAdminState() {
    if (MathBank.state && MathBank.state.saveUIState) {
      MathBank.state.saveUIState('adminState', ad);
    }
  }

  function validateTemplateSample(tplId) {
    const tpl = MathBank.engine && MathBank.engine.getTemplateById ? MathBank.engine.getTemplateById(tplId) : null;
    if (!tpl) return { ok: false, issues: ['템플릿을 찾을 수 없음'], sample: null };
    try {
      const rng = MathBank.prng.create('QA-' + tplId + '-' + Math.floor(Math.random() * 99999));
      const q = MathBank.engine.instantiateTemplate(tpl, rng, {}, 8, {});
      if (!q) return { ok: false, issues: ['문항 생성 결과 없음'], sample: null };
      const issues = [];
      if (!q.prompt || !String(q.prompt).trim()) issues.push('문제 지문 누락');
      if (q.answer == null || String(q.answer).trim() === '') issues.push('정답 누락');
      if (q.inputType === 'choice') {
        if (!Array.isArray(q.choices) || q.choices.length < 2) issues.push('보기 부족');
      }
      return { ok: issues.length === 0, issues: issues, sample: q };
    } catch (e) {
      return { ok: false, issues: ['생성 오류: ' + (e && e.message ? e.message : 'unknown')], sample: null };
    }
  }

  function openTemplatePreviewModal(tplMeta) {
    const root = document.getElementById('modal-root');
    if (!root) return;

    let closed = false;
    function close(fromPopState) {
      if (closed) return;
      closed = true;
      root.innerHTML = '';
      if (UI.history && UI.history.unregisterModal) UI.history.unregisterModal('admin_preview', !!fromPopState);
    }
    if (UI.history && UI.history.registerModal) UI.history.registerModal('admin_preview', close);

    function draw() {
      const check = validateTemplateSample(tplMeta.id);
      const q = check.sample;
      const visualHTML = (q && q.visual && MathBank.visuals && MathBank.visuals.render)
        ? MathBank.visuals.render(q.visual)
        : '';

      const choicesHTML = (q && q.inputType === 'choice' && Array.isArray(q.choices))
        ? '<div class="ad-choice-grid">' +
            q.choices.map(function (c) {
              const isAns = String(c) === String(q.answer) || String(c) === String(q.answerDisplay || '');
              return '<div class="ad-choice-pill' + (isAns ? ' is-answer' : '') + '">' + esc(c) + (isAns ? ' ✓' : '') + '</div>';
            }).join('') +
          '</div>'
        : '';

      root.innerHTML =
        '<div class="mb-modal-backdrop" id="ad-pv-backdrop">' +
          '<div class="mb-modal-sheet" role="dialog" aria-modal="true" aria-label="문항 검수 미리보기">' +
            '<div class="mb-modal-head">' +
              '<h2>🔍 문항 검수 미리보기</h2>' +
              '<button type="button" class="mb-icon-btn" id="ad-pv-close" aria-label="닫기">✕</button>' +
            '</div>' +
            '<div class="mb-modal-body">' +
              '<div class="ad-tpl-tags">' +
                '<span class="ad-tag">Lv.' + tplMeta.baseLevel + '</span>' +
                (tplMeta.variant ? '<span class="ad-tag is-var">변형</span>' : '') +
                (tplMeta.misconception ? '<span class="ad-tag is-misc">오개념</span>' : '') +
                (check.ok ? '<span class="ad-tag" style="background:var(--ok-bg);color:var(--ok-ink);">✓ 정상</span>' : ('<span class="ad-tag is-warn">⚠ ' + esc(check.issues.join(', ')) + '</span>')) +
              '</div>' +
              (q
                ? '<div class="ad-preview-card">' +
                    '<div class="ad-preview-prompt">' + q.prompt + '</div>' +
                    (visualHTML ? '<div class="ad-preview-visual">' + visualHTML + '</div>' : '') +
                    choicesHTML +
                    '<div style="font-size:13px;color:var(--ink-700);padding-top:6px;border-top:1px solid var(--border-subtle);">' +
                      '<div><b>정답:</b> ' + esc(q.answerDisplay || q.answer) + '</div>' +
                      (q.explanation ? '<div style="margin-top:4px;color:var(--ink-500);"><b>해설:</b> ' + q.explanation + '</div>' : '') +
                    '</div>' +
                  '</div>'
                : '<div class="mb-empty-box">문항 미리보기를 생성하지 못했습니다.</div>') +
              '<div class="set-btn-row">' +
                '<button type="button" class="mb-btn-soft" id="ad-pv-reroll">🎲 새 숫자로 검수</button>' +
                '<button type="button" class="mb-btn-primary" id="ad-pv-ok">확인</button>' +
              '</div>' +
            '</div>' +
          '</div>' +
        '</div>';

      document.getElementById('ad-pv-close').addEventListener('click', function () { close(false); });
      document.getElementById('ad-pv-ok').addEventListener('click', function () { close(false); });
      document.getElementById('ad-pv-backdrop').addEventListener('click', function (e) {
        if (e.target.id === 'ad-pv-backdrop') close(false);
      });
      document.getElementById('ad-pv-reroll').addEventListener('click', draw);
    }

    draw();
  }

  function renderAdminTab(container, ctx) {
    hydrateAdminState();
    if (ad.grade == null) ad.grade = Number(ctx.child.grade || 1);
    const grade = ad.grade;
    const mySeq = ++renderSeq;
    const prevScrollY = global.scrollY || 0;

    if (!MathBank.gradeLoader || !MathBank.gradeLoader.isLoaded(grade)) {
      container.innerHTML =
        '<div class="mb-card mb-empty-box"><div class="eb-ico">🗂️</div>초등 ' + grade + '학년 단원 문제은행을 불러오는 중입니다...</div>';
    }

    MathBank.interop.getInteropCatalog(grade).then(function (catalog) {
      if (mySeq !== renderSeq) return;
      const units = (catalog && catalog.units) || [];
      const gameCfg = (catalog && catalog.gameConfig) || { stageMode: 'review', prioritizeWrong: true };
      const sem1 = grade + '-1';
      const sem2 = grade + '-2';

      const filteredUnits = units.filter(function (u) {
        if (ad.semester !== 'all' && u.semester !== ad.semester) return false;
        return true;
      });

      const totalLessons = filteredUnits.reduce(function (s, u) { return s + (u.lessonCount || 0); }, 0);
      const enabledLessons = filteredUnits.reduce(function (s, u) { return s + (u.enabledLessonCount || 0); }, 0);

      const headerHTML =
        '<div class="mb-card">' +
          '<div class="mb-card-head">' +
            '<h2 class="mb-card-title">🎮 수학월드 단원 연동</h2>' +
            '<span class="mb-card-sub tnum">활성 ' + enabledLessons + ' / ' + totalLessons + '차시</span>' +
          '</div>' +
          '<div style="font-size:12.5px;color:var(--ink-500);line-height:1.45;margin-bottom:10px;">' +
            '수학월드 단원 퀴즈에 나갈 <b>학습 단계</b>와 아이가 배운 <b>단원·차시 범위(다중 선택)</b>를 켜고 끕니다.' +
          '</div>' +
          '<div class="mb-seg" style="margin-bottom:8px;">' +
            [1, 2, 3].map(function (g) {
              return '<button type="button" class="mb-seg-btn' + (grade === g ? ' is-active' : '') + '" data-ad-grade="' + g + '">' + g + '학년</button>';
            }).join('') +
          '</div>' +
          '<div class="sb-step-box" style="margin-bottom:10px;">' +
            '<div class="sb-step-cap"><span>1. 게임 출제 단계 (5단계 프리셋)</span></div>' +
            '<div class="sb-chip-wrap">' +
              GAME_STAGES.map(function (stObj) {
                return '<button type="button" class="mb-chip' + (gameCfg.stageMode === stObj.id ? ' is-selected' : '') + '" data-game-stage="' + stObj.id + '">' + stObj.label + '</button>';
              }).join('') +
            '</div>' +
            '<div class="sb-chip-wrap" style="margin-top:2px;">' +
              '<button type="button" class="mb-chip' + (gameCfg.prioritizeWrong ? ' is-selected' : '') + '" id="ad-toggle-wrong-prio">' +
                (gameCfg.prioritizeWrong ? '✓ ' : '') + '🔁 오답노트 우선 출제 (30%)' +
              '</button>' +
            '</div>' +
          '</div>' +
          '<div class="st-filter-row">' +
            '<div class="st-chip-scroll">' +
              [['all', '전체 학기'], [sem1, '1학기'], [sem2, '2학기']].map(function (p) {
                return '<button type="button" class="mb-chip' + (ad.semester === p[0] ? ' is-selected' : '') + '" data-ad-sem="' + p[0] + '">' + p[1] + '</button>';
              }).join('') +
            '</div>' +
            (filteredUnits.length
              ? '<div style="display:flex;gap:5px;">' +
                  '<button type="button" class="mb-btn-soft mb-btn-sm" id="ad-bulk-on">전체 ON</button>' +
                  '<button type="button" class="mb-btn-surface mb-btn-sm" id="ad-bulk-off">전체 OFF</button>' +
                '</div>'
              : '') +
          '</div>' +
        '</div>';

      let listHTML = '';
      if (!filteredUnits.length) {
        listHTML =
          '<div class="mb-card mb-empty-box"><div class="eb-ico">🚧</div>초등 ' + grade + '학년 단원 데이터는 확장 슬롯(grades/g3)에 추가될 예정입니다.</div>';
      } else {
        listHTML = filteredUnits.map(function (u) {
          const isOpen = ad.openUnitId === u.id;
          const showQa = ad.showQaForUnit === u.id;
          const lessons = u.lessons || [];

          const bodyHTML = !isOpen ? '' : (
            '<div class="ad-tpl-list">' +
              '<div class="sb-lesson-hd">' +
                '<span>2. 차시 다중 선택 (' + u.enabledLessonCount + '/' + u.lessonCount + ' ON)</span>' +
                '<div style="display:flex;gap:4px;">' +
                  '<button type="button" class="mb-btn-soft mb-btn-sm" data-unit-lessons-all="' + esc(u.id) + '" data-val="1" style="min-height:28px;padding:0 8px;font-size:11.5px;">모두 켜기</button>' +
                  '<button type="button" class="mb-btn-surface mb-btn-sm" data-unit-lessons-all="' + esc(u.id) + '" data-val="0" style="min-height:28px;padding:0 8px;font-size:11.5px;">모두 끄기</button>' +
                '</div>' +
              '</div>' +
              '<div class="ad-lesson-grid">' +
                lessons.map(function (l) {
                  return (
                    '<button type="button" class="ad-lesson-chip' + (l.enabled ? ' is-selected' : '') + '" data-lesson-toggle="' + esc(l.id) + '" data-lesson-uid="' + esc(u.id) + '" data-lesson-cur="' + (l.enabled ? '1' : '0') + '">' +
                      '<span>' + (l.enabled ? '✓ ' : '') + l.order + '차시 · ' + esc(l.title) + '</span>' +
                    '</button>'
                  );
                }).join('') +
              '</div>' +
              '<button type="button" class="mb-btn-surface mb-btn-sm mb-btn-block" data-toggle-qa="' + esc(u.id) + '" style="margin-top:4px;">' +
                (showQa ? '▲ 문항 검수 목록 접기' : ('🔍 문항 검수 · 개별 숨김 (' + u.enabledTemplateCount + '/' + u.templateCount + '유형)')) +
              '</button>' +
              (showQa
                ? u.templates.map(function (t) {
                    return (
                      '<div class="ad-tpl-row' + (!t.enabled ? ' is-disabled' : '') + '">' +
                        '<div class="ad-tpl-top">' +
                          '<div class="ad-tpl-tags">' +
                            '<span class="ad-tag">Lv.' + t.baseLevel + '</span>' +
                            (t.variant ? '<span class="ad-tag is-var">변형</span>' : '<span class="ad-tag">기본</span>') +
                            (t.misconception ? '<span class="ad-tag is-misc">오개념</span>' : '') +
                            '<span class="ad-tpl-id" style="font-size:11.5px;color:var(--ink-500);">' + esc(t.id) + '</span>' +
                          '</div>' +
                          '<div style="display:flex;gap:5px;flex-shrink:0;">' +
                            '<button type="button" class="mb-btn-soft mb-btn-sm" data-tpl-preview="' + esc(t.id) + '" data-tpl-unit="' + esc(u.id) + '">👁️ 검수</button>' +
                            '<button type="button" class="ad-toggle' + (t.templateExplicitEnabled ? ' is-on' : '') + '" data-tpl-toggle="' + esc(t.id) + '" data-tpl-cur="' + (t.templateExplicitEnabled ? '1' : '0') + '" style="min-width:50px;">' + (t.templateExplicitEnabled ? '노출' : '숨김') + '</button>' +
                          '</div>' +
                        '</div>' +
                      '</div>'
                    );
                  }).join('')
                : '') +
            '</div>'
          );

          return (
            '<section class="ad-unit-card">' +
              '<div class="ad-unit-head">' +
                '<button type="button" class="ad-unit-open-btn" data-ad-open-unit="' + esc(u.id) + '">' +
                  '<div class="ad-unit-title">' + (isOpen ? '▾ ' : '▸ ') + esc(u.semester + ' · ' + u.shortTitle) + '</div>' +
                  '<div class="ad-unit-sub tnum">차시 ' + u.enabledLessonCount + ' / ' + u.lessonCount + ' ON · 문항 ' + u.enabledTemplateCount + '유형</div>' +
                '</button>' +
                '<button type="button" class="ad-toggle' + (u.enabled ? ' is-on' : '') + '" data-unit-toggle="' + esc(u.id) + '" data-unit-cur="' + (u.enabled ? '1' : '0') + '">' + (u.enabled ? 'ON' : 'OFF') + '</button>' +
              '</div>' +
              bodyHTML +
            '</section>'
          );
        }).join('');
      }

      container.innerHTML = headerHTML + listHTML;
      if (prevScrollY > 0 && global.scrollTo) {
        setTimeout(function () { global.scrollTo(0, prevScrollY); }, 0);
      }

      container.querySelectorAll('[data-ad-grade]').forEach(function (b) {
        b.addEventListener('click', function () {
          ad.grade = Number(b.getAttribute('data-ad-grade'));
          ad.semester = 'all';
          ad.openUnitId = '';
          ad.showQaForUnit = '';
          persistAdminState();
          renderAdminTab(container, ctx);
        });
      });

      container.querySelectorAll('[data-game-stage]').forEach(function (b) {
        b.addEventListener('click', function () {
          const stId = b.getAttribute('data-game-stage');
          MathBank.state.setInteropGameConfig(grade, { stageMode: stId });
        });
      });

      const wrongPrioBtn = document.getElementById('ad-toggle-wrong-prio');
      if (wrongPrioBtn) {
        wrongPrioBtn.addEventListener('click', function () {
          MathBank.state.setInteropGameConfig(grade, { prioritizeWrong: !gameCfg.prioritizeWrong });
        });
      }

      container.querySelectorAll('[data-ad-sem]').forEach(function (b) {
        b.addEventListener('click', function () {
          ad.semester = b.getAttribute('data-ad-sem');
          persistAdminState();
          renderAdminTab(container, ctx);
        });
      });

      const bulkOn = document.getElementById('ad-bulk-on');
      if (bulkOn) {
        bulkOn.addEventListener('click', function () {
          filteredUnits.forEach(function (u) {
            MathBank.state.setInteropOverride('units', u.id, { enabled: true });
            (u.lessons || []).forEach(function (l) {
              MathBank.state.setInteropOverride('lessons', l.id, { enabled: true });
            });
          });
          if (UI.showToast) UI.showToast('표시된 모든 단원·차시를 켰습니다.');
        });
      }

      const bulkOff = document.getElementById('ad-bulk-off');
      if (bulkOff) {
        bulkOff.addEventListener('click', function () {
          filteredUnits.forEach(function (u) {
            MathBank.state.setInteropOverride('units', u.id, { enabled: false });
          });
          if (UI.showToast) UI.showToast('표시된 모든 단원을 껐습니다.');
        });
      }

      container.querySelectorAll('[data-ad-open-unit]').forEach(function (b) {
        b.addEventListener('click', function () {
          const uid = b.getAttribute('data-ad-open-unit');
          ad.openUnitId = ad.openUnitId === uid ? '' : uid;
          if (ad.openUnitId !== ad.showQaForUnit) ad.showQaForUnit = '';
          persistAdminState();
          renderAdminTab(container, ctx);
        });
      });

      container.querySelectorAll('[data-unit-toggle]').forEach(function (b) {
        b.addEventListener('click', function () {
          const uid = b.getAttribute('data-unit-toggle');
          const nextOn = b.getAttribute('data-unit-cur') !== '1';
          MathBank.state.setInteropOverride('units', uid, { enabled: nextOn });
          if (nextOn) {
            const uObj = units.find(function (x) { return x.id === uid; });
            if (uObj && uObj.enabledLessonCount === 0) {
              (uObj.lessons || []).forEach(function (l) {
                MathBank.state.setInteropOverride('lessons', l.id, { enabled: true });
              });
            }
          }
        });
      });

      container.querySelectorAll('[data-lesson-toggle]').forEach(function (b) {
        b.addEventListener('click', function () {
          const lid = b.getAttribute('data-lesson-toggle');
          const uid = b.getAttribute('data-lesson-uid');
          const nextOn = b.getAttribute('data-lesson-cur') !== '1';
          if (nextOn) {
            MathBank.state.setInteropOverride('units', uid, { enabled: true });
          }
          MathBank.state.setInteropOverride('lessons', lid, { enabled: nextOn });
        });
      });

      container.querySelectorAll('[data-unit-lessons-all]').forEach(function (b) {
        b.addEventListener('click', function () {
          const uid = b.getAttribute('data-unit-lessons-all');
          const on = b.getAttribute('data-val') === '1';
          const uObj = units.find(function (x) { return x.id === uid; });
          if (!uObj) return;
          MathBank.state.setInteropOverride('units', uid, { enabled: on });
          (uObj.lessons || []).forEach(function (l) {
            MathBank.state.setInteropOverride('lessons', l.id, { enabled: on });
          });
        });
      });

      container.querySelectorAll('[data-toggle-qa]').forEach(function (b) {
        b.addEventListener('click', function () {
          const uid = b.getAttribute('data-toggle-qa');
          ad.showQaForUnit = ad.showQaForUnit === uid ? '' : uid;
          persistAdminState();
          renderAdminTab(container, ctx);
        });
      });

      container.querySelectorAll('[data-tpl-toggle]').forEach(function (b) {
        b.addEventListener('click', function () {
          const tid = b.getAttribute('data-tpl-toggle');
          const nextOn = b.getAttribute('data-tpl-cur') !== '1';
          MathBank.state.setInteropOverride('templates', tid, { enabled: nextOn });
        });
      });

      container.querySelectorAll('[data-tpl-preview]').forEach(function (b) {
        b.addEventListener('click', function () {
          const tid = b.getAttribute('data-tpl-preview');
          const uid = b.getAttribute('data-tpl-unit');
          const unitObj = units.find(function (u) { return u.id === uid; });
          const tplMeta = unitObj && unitObj.templates.find(function (t) { return t.id === tid; });
          if (tplMeta) openTemplatePreviewModal(tplMeta);
        });
      });
    }).catch(function (err) {
      if (mySeq !== renderSeq) return;
      container.innerHTML = '<div class="mb-card mb-empty-box">단원 목록을 불러오지 못했습니다: ' + esc((err && err.message) || '') + '</div>';
    });
  }

  UI.tabBankAdmin = { render: renderAdminTab };
})(window);
