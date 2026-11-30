/* =========================================================
   js/exam.js · 초등 2-1 단원평가 (교과서 유형별 실전 평가 & 성적표)
   ========================================================= */
(function (global) {
  'use strict';
  const SemApp = (global.SemApp = global.SemApp || {});

  const EXAMS = [
    {
      id: 'exam-ch1',
      chapterTag: '1단원 평가',
      title: '1. 세 자리 수 단원평가',
      subtitle: '자릿값 · 수 쓰기 · ○× 개념 · 뛰어 세기 · 크기 비교 · 수 카드 · 문장제',
      color: 'green',
      emoji: '🧱',
      blueprint: [
        { unitId: 'u1-1', type: 'place-value' },
        { unitId: 'u1-1', type: 'read-write' },
        { unitId: 'u1-1', type: 'ox-concept' },
        { unitId: 'u1-1', type: 'word-problem' },
        { unitId: 'u1-2', type: 'skip-train' },
        { unitId: 'u1-2', type: 'compare' },
        { unitId: 'u1-2', type: 'card-maxmin' },
        { unitId: 'u1-2', type: 'word-problem' }
      ]
    },
    {
      id: 'exam-ch3',
      chapterTag: '3단원 평가',
      title: '3. 덧셈과 뺄셈 단원평가',
      subtitle: '여러 방법 덧셈 · 올림·내림 세로셈 · 과녁 · 틀린 곳 고치기 · 피라미드 · 띠 그림 □ · 세 수 계산',
      color: 'pink',
      emoji: '➕',
      blueprint: [
        { unitId: 'u3-1', type: 'horizontal-strategy' },
        { unitId: 'u3-2', type: 'vertical-calc' },
        { unitId: 'u3-1', type: 'dart-sum' },
        { unitId: 'u3-3', type: 'find-error' },
        { unitId: 'u3-4', type: 'vertical-calc' },
        { unitId: 'u3-4', type: 'pyramid' },
        { unitId: 'u3-5', type: 'tape-blank' },
        { unitId: 'u3-6', type: 'three-calc' }
      ]
    },
    {
      id: 'exam-ch6',
      chapterTag: '6단원 평가',
      title: '6. 곱셈 단원평가',
      subtitle: '묶어 세기 · 몇 배 알기 · 같은 수 더하기 · 곱셈식 구하기 · 덧셈→곱셈식 · 크기 비교 · 문장제',
      color: 'purple',
      emoji: '✖️',
      blueprint: [
        { unitId: 'u6-1', type: 'group-bundle' },
        { unitId: 'u6-1', type: 'times-compare' },
        { unitId: 'u6-1', type: 'repeated-add' },
        { unitId: 'u6-1', type: 'word-problem' },
        { unitId: 'u6-2', type: 'multiply-expr' },
        { unitId: 'u6-2', type: 'repeated-to-mul' },
        { unitId: 'u6-2', type: 'compare' },
        { unitId: 'u6-2', type: 'word-problem' }
      ]
    },
    {
      id: 'exam-all',
      chapterTag: '2-1 전체 종합',
      title: '2학년 1학기 종합 단원평가',
      subtitle: '1단원(3문항) + 3단원(4문항) + 6단원(3문항) 교과서 핵심 유형 총정리',
      color: 'blue',
      emoji: '🏅',
      blueprint: [
        { unitId: 'u1-1', type: 'place-value' },
        { unitId: 'u1-2', type: 'skip-train' },
        { unitId: 'u1-2', type: 'compare' },
        { unitId: 'u3-2', type: 'vertical-calc' },
        { unitId: 'u3-4', type: 'vertical-calc' },
        { unitId: 'u3-5', type: 'tape-blank' },
        { unitId: 'u3-6', type: 'three-calc' },
        { unitId: 'u6-1', type: 'group-bundle' },
        { unitId: 'u6-2', type: 'repeated-to-mul' },
        { unitId: 'u6-2', type: 'word-problem' }
      ]
    }
  ];

  function getExam(examId) {
    return EXAMS.find(function (e) { return e.id === examId; }) || EXAMS[0];
  }

  function buildExamProblems(examId) {
    const def = getExam(examId);
    const seen = {};
    return def.blueprint.map(function (slot, idx) {
      let prob = SemApp.generator.generateProblem(slot.unitId, slot.type);
      let guard = 0;
      while (seen[prob.signature] && guard < 12) {
        prob = SemApp.generator.generateProblem(slot.unitId, slot.type);
        guard++;
      }
      seen[prob.signature] = true;
      return Object.assign({}, prob, { examIndex: idx + 1 });
    });
  }

  function getBestScore(examId, history) {
    let best = null;
    (history || []).forEach(function (h) {
      if (h.examId === examId && (best === null || h.score > best)) best = h.score;
    });
    return best;
  }

  function renderExamHub(container, onStartExam) {
    const history = SemApp.state.getExamHistory();

    const cardsHTML = EXAMS.map(function (ex) {
      const best = getBestScore(ex.id, history);
      return (
        '<div class="tm-exam-card ' + ex.color + '">' +
          '<div class="tm-exam-card-top">' +
            '<span class="pill pill-' + ex.color + '">' + ex.chapterTag + ' · ' + ex.blueprint.length + '문항</span>' +
            (best !== null
              ? '<span class="tm-exam-best">최고 ' + best + '점</span>'
              : '<span class="tm-exam-best none">도전 전</span>') +
          '</div>' +
          '<div class="tm-exam-title-row">' +
            '<span class="tm-exam-emoji">' + ex.emoji + '</span>' +
            '<div>' +
              '<div class="tm-exam-title">' + ex.title + '</div>' +
              '<div class="tm-exam-sub">' + ex.subtitle + '</div>' +
            '</div>' +
          '</div>' +
          '<button class="btn btn-primary btn-block tm-exam-go" data-start-exam="' + ex.id + '">📝 단원평가 시작하기 ▶</button>' +
        '</div>'
      );
    }).join('');

    const recentHTML = history.length
      ? '<div class="card" style="padding:14px;">' +
          '<div style="font-size:15px;font-weight:900;margin-bottom:10px;color:#1E293B;">📋 최근 단원평가 기록</div>' +
          '<div style="display:grid;gap:7px;">' +
            history.slice(0, 6).map(function (h) {
              const badgeCls = h.score >= 80 ? 'pill-green' : (h.score >= 60 ? 'pill-gold' : 'pill-pink');
              return (
                '<div style="display:flex;align-items:center;justify-content:space-between;padding:8px 12px;border-radius:12px;background:#F8FAFC;border:1.5px solid #E2E8F0;gap:8px;">' +
                  '<div>' +
                    '<div style="font-size:13px;font-weight:900;color:#1E293B;">' + h.title + '</div>' +
                    '<div style="font-size:11px;font-weight:700;color:#64748B;">' + h.date + ' · ' + h.total + '문항 중 ' + h.correct + '문항 정답</div>' +
                  '</div>' +
                  '<span class="pill ' + badgeCls + '" style="font-size:14px;">' + h.score + '점</span>' +
                '</div>'
              );
            }).join('') +
          '</div>' +
        '</div>'
      : '';

    container.innerHTML =
      '<div class="tm-exam-hub">' +
        '<div class="tm-exam-wrap">' +
          '<div class="tm-exam-banner">' +
            '<div style="font-size:28px;">📝</div>' +
            '<div>' +
              '<div style="font-size:16px;font-weight:900;color:#1E293B;">교과서·수학익힘책 유형별 실전 단원평가</div>' +
              '<div style="font-size:13px;font-weight:700;color:#475569;">힌트 없이 스스로 풀고, 끝나면 유형별 성적표와 틀린 문제 다시 풀기를 바로 해 볼 수 있어요.</div>' +
            '</div>' +
          '</div>' +
          '<div class="tm-exam-grid">' + cardsHTML + '</div>' +
          recentHTML +
        '</div>' +
      '</div>';

    container.querySelectorAll('[data-start-exam]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        SemApp.sound.playCombo();
        onStartExam(btn.getAttribute('data-start-exam'));
      });
    });
  }

  SemApp.exam = {
    EXAMS: EXAMS,
    getExam: getExam,
    buildExamProblems: buildExamProblems,
    renderExamHub: renderExamHub
  };
})(window);
