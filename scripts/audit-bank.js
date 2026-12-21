#!/usr/bin/env node
/* =========================================================
   scripts/audit-bank.js · 초등 수학 문제은행 범용 전수 감사 CLI
   Usage:
     node scripts/audit-bank.js --unit 2-1-u1 --trials 30
     node scripts/audit-bank.js --grade 2 --trials 20
     node scripts/audit-bank.js --all --trials 10
   Exit code: 0 (0 FAIL) / 1 (1+ FAIL)
   ========================================================= */
'use strict';

const fs = require('fs');
const path = require('path');
const vm = require('vm');

const REPO_ROOT = path.resolve(__dirname, '..');
const BANK_ROOT = path.join(REPO_ROOT, 'math-bank');
const STICKERS_ROOT = path.join(REPO_ROOT, 'stickers');

function parseArgs(argv) {
  const opts = { unit: null, grade: null, all: false, trials: 30 };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--unit' && argv[i + 1]) opts.unit = argv[++i];
    else if (a === '--grade' && argv[i + 1]) opts.grade = Number(argv[++i]);
    else if (a === '--all') opts.all = true;
    else if (a === '--trials' && argv[i + 1]) opts.trials = Math.max(1, Number(argv[++i]) || 30);
  }
  if (!opts.unit && !opts.grade && !opts.all) {
    opts.unit = '2-1-u1';
  }
  return opts;
}

function createSandbox() {
  const noop = function () {};
  const lsMap = {};
  const mockLocalStorage = {
    getItem: function (k) { return Object.prototype.hasOwnProperty.call(lsMap, k) ? lsMap[k] : null; },
    setItem: function (k, v) { lsMap[k] = String(v); },
    removeItem: function (k) { delete lsMap[k]; }
  };
  const mockEl = {
    style: {},
    innerHTML: '',
    textContent: '',
    appendChild: noop,
    removeChild: noop,
    setAttribute: noop,
    getAttribute: function () { return ''; },
    addEventListener: noop,
    removeEventListener: noop,
    querySelector: function () { return null; },
    querySelectorAll: function () { return []; }
  };
  const sandbox = {
    console: console,
    Math: Math,
    Date: Date,
    RegExp: RegExp,
    JSON: JSON,
    Number: Number,
    String: String,
    Boolean: Boolean,
    Array: Array,
    Object: Object,
    Error: Error,
    Promise: Promise,
    URL: URL,
    setTimeout: setTimeout,
    clearTimeout: clearTimeout,
    addEventListener: noop,
    removeEventListener: noop,
    localStorage: mockLocalStorage,
    navigator: { userAgent: 'node-audit' },
    location: { href: 'http://localhost/math-bank/index.html', origin: 'http://localhost', pathname: '/math-bank/index.html' },
    document: {
      currentScript: null,
      head: mockEl,
      body: mockEl,
      createElement: function () { return Object.assign({}, mockEl); },
      getElementById: function () { return null; },
      getElementsByTagName: function () { return []; },
      querySelector: function () { return null; },
      querySelectorAll: function () { return []; },
      addEventListener: noop
    },
    speechSynthesis: {
      speaking: false,
      pending: false,
      getVoices: function () { return []; },
      speak: noop,
      cancel: noop,
      addEventListener: noop
    },
    window: null
  };
  sandbox.window = sandbox;
  sandbox.globalThis = sandbox;
  sandbox.self = sandbox;
  return vm.createContext(sandbox);
}

function loadScript(ctx, absPath) {
  const code = fs.readFileSync(absPath, 'utf8');
  vm.runInContext(code, ctx, { filename: absPath });
}

function stripHtmlAndDecode(str) {
  return String(str == null ? '' : str)
    .replace(/<[^>]+>/g, ' ')
    .replace(/&gt;/g, '>')
    .replace(/&lt;/g, '<')
    .replace(/&amp;/g, '&')
    .replace(/&nbsp;/g, ' ')
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, ' ')
    .trim();
}

function extractVisualText(vis) {
  if (!vis || typeof vis !== 'object') return '';
  const parts = [];
  (function walk(x) {
    if (x == null) return;
    if (typeof x === 'string' || typeof x === 'number') {
      parts.push(String(x));
    } else if (Array.isArray(x)) {
      x.forEach(walk);
    } else if (typeof x === 'object') {
      Object.keys(x).forEach(function (k) {
        if (['type', 'color', 'bg', 'bd', 'tx', 'stroke', 'fill', 'layout', 'connector', 'className', 'kind', 'shape'].indexOf(k) !== -1) return;
        walk(x[k]);
      });
    }
  })(vis);
  return stripHtmlAndDecode(parts.join(' '));
}

function estimateJumpTextWidth(label) {
  const s = String(label == null ? '' : label);
  let w = 0;
  for (let i = 0; i < s.length; i++) {
    const ch = s.charCodeAt(i);
    if (ch >= 0xAC00 && ch <= 0xD7A3) w += 10.5;
    else if (s[i] === ' ') w += 3.5;
    else w += 6.8;
  }
  return w;
}

function hasForbiddenTerm(text, term) {
  if (!term) return false;
  if (term === '원') {
    return /(?:^|[^가-힣])원(?=$|[^가-힣]|[은는이가을를과의로도만])/.test(text);
  }
  return text.indexOf(term) !== -1;
}

const UNIT_RULES = {
  '2-1-u1': {
    forbiddenSymbols: ['×', '÷'],
    maxNumber: 1000,
    lessonRules: {
      '2-1-u1-l1': { maxNumber: 100 },
      '2-1-u1-l2': { maxNumber: 999 }
    }
  },
  '2-1-u2': {
    forbiddenSymbols: ['×', '÷'],
    forbiddenTerms: ['직각', '정사각형', '직사각형', '평행사변형', '사다리꼴', '마름모', '오각형', '육각형'],
    lessonRules: {
      '2-1-u2-l1': { forbiddenTerms: ['사각형', '원', '칠교', '쌓기나무'] },
      '2-1-u2-l2': { forbiddenTerms: ['칠교', '쌓기나무'] },
      '2-1-u2-l3': { forbiddenTerms: ['칠교', '쌓기나무'] },
      '2-1-u2-l4': { forbiddenTerms: ['쌓기나무'] }
    }
  }
};

const EMOJI_RE = /[\u{1F300}-\u{1FAFF}]/gu;
const JOSA_RE = /(?:을\/를|은\/는|이\/가|과\/와)/;

function main() {
  const opts = parseArgs(process.argv.slice(2));
  const ctx = createSandbox();

  const coreScripts = [
    'js/core/prng.js',
    'js/core/korean.js',
    'js/core/curriculum.js',
    'js/core/bank-helpers.js',
    'js/core/visual-objects.js',
    'js/core/visuals.js',
    'js/core/visuals-var.js',
    'js/core/engine.js',
    'js/core/problem-card.js',
    'js/core/speech.js',
    'js/core/pdf-sheet.js'
  ];
  coreScripts.forEach(function (rel) {
    loadScript(ctx, path.join(BANK_ROOT, rel));
  });

  const manifest = JSON.parse(fs.readFileSync(path.join(BANK_ROOT, 'grades/manifest.json'), 'utf8'));
  const gradesToLoad = [];
  if (opts.all) {
    Object.keys(manifest.grades).forEach(function (g) {
      if (manifest.grades[g].ready) gradesToLoad.push(g);
    });
  } else if (opts.grade) {
    gradesToLoad.push(String(opts.grade));
  } else if (opts.unit) {
    const m = /^(\d+)-/.exec(opts.unit);
    gradesToLoad.push(m ? m[1] : '2');
  }

  gradesToLoad.forEach(function (gKey) {
    const entry = manifest.grades[gKey];
    if (!entry || !entry.ready) return;
    entry.scripts.forEach(function (rel) {
      loadScript(ctx, path.join(BANK_ROOT, rel));
    });
  });

  const MB = ctx.MathBank;
  const failures = [];
  const warnings = [];
  function fail(check, msg) {
    failures.push({ check: check, msg: msg });
  }
  function warn(check, msg) {
    warnings.push({ check: check, msg: msg });
  }

  // Check 5 (part): visualObjects CATALOG files exist on disk
  let voCount = 0;
  if (MB.visualObjects && MB.visualObjects.CATALOG) {
    const keys = Object.keys(MB.visualObjects.CATALOG);
    voCount = keys.length;
    keys.forEach(function (k) {
      const entry = MB.visualObjects.CATALOG[k];
      const filePath = path.join(STICKERS_ROOT, entry.file || (k + '.webp'));
      if (!fs.existsSync(filePath)) {
        fail('visual-objects', 'Missing sticker file for key "' + k + '": ' + filePath);
      }
      if (entry.allowRuler === true) {
        fail('visual-objects', 'Key "' + k + '" must not have allowRuler: true');
      }
    });
  } else {
    fail('visual-objects', 'MathBank.visualObjects.CATALOG not loaded');
  }

  // Determine target units
  let targetUnitIds = [];
  if (opts.unit) {
    targetUnitIds = [opts.unit];
  } else {
    gradesToLoad.forEach(function (gKey) {
      const units = MB.curriculum.getUnitsByGrade(Number(gKey)) || [];
      units.forEach(function (u) { targetUnitIds.push(u.id); });
    });
  }

  let totalTemplates = 0;
  let totalGenerated = 0;

  targetUnitIds.forEach(function (unitId) {
    const unit = MB.curriculum.getUnit(unitId);
    if (!unit) {
      fail('curriculum', 'Unit not found in curriculum: ' + unitId);
      return;
    }
    const validLessonIds = {};
    (unit.lessons || []).forEach(function (l) { validLessonIds[l.id] = true; });
    const lessonFpMap = {};
    const lessonTplCount = {};
    (unit.lessons || []).forEach(function (l) {
      lessonFpMap[l.id] = new Set();
      lessonTplCount[l.id] = 0;
    });

    const tpls = MB.engine.getTemplates({ unitIds: [unitId] });
    totalTemplates += tpls.length;
    const rule = UNIT_RULES[unitId] || null;

    tpls.forEach(function (tpl) {
      const declaredLessons = [];
      if (tpl.lessonId) declaredLessons.push(tpl.lessonId);
      if (Array.isArray(tpl.lessonIds)) {
        tpl.lessonIds.forEach(function (lid) {
          if (declaredLessons.indexOf(lid) === -1) declaredLessons.push(lid);
        });
      }
      if (!declaredLessons.length) {
        fail('lesson-id', unitId + '/' + tpl.id + ': no lessonId/lessonIds declared');
      }
      declaredLessons.forEach(function (lid) {
        if (!validLessonIds[lid]) {
          fail('lesson-id', unitId + '/' + tpl.id + ': ghost lessonId "' + lid + '"');
        } else {
          lessonTplCount[lid]++;
        }
      });

      const lessonIter = declaredLessons.length ? declaredLessons : [''];
      lessonIter.forEach(function (activeLesson) {
        for (let t = 0; t < opts.trials; t++) {
          const seed = 'audit_' + unitId + '_' + tpl.id + '_' + activeLesson + '_' + t;
          const rng = MB.prng.create(seed);
          let q = null;
          for (let attempt = 0; attempt < 10; attempt++) {
            try {
              const cand = tpl.generate(rng, { lessonId: activeLesson, unitId: unitId });
              if (cand) { q = cand; break; }
            } catch (err) {
              fail('generate-err', unitId + '/' + tpl.id + ': threw ' + err.message);
              break;
            }
          }
          if (!q) continue;
          totalGenerated++;

          // Normalize level for problemCard / pdf checks
          if (q.level == null) q.level = tpl.level;
          const qLesson = q.lessonId || activeLesson;
          if (!validLessonIds[qLesson]) {
            fail('lesson-id', unitId + '/' + tpl.id + ': generated invalid lessonId "' + qLesson + '"');
          } else {
            lessonFpMap[qLesson].add(q.fp || (tpl.id + '_' + t));
          }

          const plainPrompt = stripHtmlAndDecode(q.prompt);
          const plainChoices = Array.isArray(q.choices) ? q.choices.map(stripHtmlAndDecode) : [];
          const plainHints = Array.isArray(q.hints) ? q.hints.map(stripHtmlAndDecode) : [];
          const plainExpl = stripHtmlAndDecode(q.explanation);
          const plainVis = extractVisualText(q.visual);
          const allText = [plainPrompt, plainChoices.join(' '), plainHints.join(' '), plainExpl, plainVis].join(' ');

          // Check 3: forbidden symbols / terms / max number
          if (rule) {
            (rule.forbiddenSymbols || []).forEach(function (sym) {
              if (allText.indexOf(sym) !== -1) {
                fail('forbidden-sym', unitId + '/' + tpl.id + ': contains forbidden symbol "' + sym + '"');
              }
            });
            (rule.forbiddenTerms || []).forEach(function (term) {
              if (hasForbiddenTerm(allText, term)) {
                fail('forbidden-term', unitId + '/' + tpl.id + ' (' + qLesson + '): contains forbidden term "' + term + '"');
              }
            });
            const lRuleTerms = rule.lessonRules && rule.lessonRules[qLesson] && rule.lessonRules[qLesson].forbiddenTerms;
            if (Array.isArray(lRuleTerms)) {
              lRuleTerms.forEach(function (term) {
                if (hasForbiddenTerm(allText, term)) {
                  fail('lesson-leak-term', unitId + '/' + tpl.id + ' (' + qLesson + '): contains ahead term "' + term + '"');
                }
              });
            }
            const nums = allText.match(/\d+/g) || [];
            nums.forEach(function (ns) {
              const val = Number(ns);
              if (rule.maxNumber != null && val > rule.maxNumber) {
                fail('forbidden-range', unitId + '/' + tpl.id + ' (' + qLesson + '): number ' + val + ' > ' + rule.maxNumber + ' in "' + ns + '"');
              }
              const lRule = rule.lessonRules && rule.lessonRules[qLesson];
              if (lRule && lRule.maxNumber != null && val > lRule.maxNumber) {
                fail('lesson-leak', unitId + '/' + tpl.id + ' (' + qLesson + '): number ' + val + ' > lesson max ' + lRule.maxNumber);
              }
            });
          }

          // Check 4: choices & self-grading
          if (q.inputType === 'choice') {
            if (!Array.isArray(q.choices) || q.choices.length < 2 || q.choices.length > 4) {
              fail('choices', unitId + '/' + tpl.id + ': invalid choice count ' + (q.choices ? q.choices.length : 0));
            } else {
              const seen = new Set();
              let dup = false;
              q.choices.forEach(function (c) {
                const key = String(c).trim();
                if (seen.has(key)) dup = true;
                seen.add(key);
              });
              if (dup) fail('choices', unitId + '/' + tpl.id + ': duplicate choices ' + JSON.stringify(q.choices));
              if (!seen.has(String(q.answer).trim())) {
                fail('choices', unitId + '/' + tpl.id + ': answer "' + q.answer + '" not in choices ' + JSON.stringify(q.choices));
              }
            }
          }
          if (!MB.problemCard.isCorrectAnswer(q.answer, q)) {
            fail('self-grade', unitId + '/' + tpl.id + ': isCorrectAnswer failed for answer "' + q.answer + '"');
          }

          // Check 5 & 6: visual rendering integrity + emoji ban
          let renderedVis = '';
          if (q.visual) {
            try {
              renderedVis = MB.visuals.render(q.visual) || '';
            } catch (err) {
              fail('visual-render', unitId + '/' + tpl.id + ': render threw ' + err.message);
            }
            if (!renderedVis.trim()) {
              fail('visual-render', unitId + '/' + tpl.id + ': empty visual HTML for type "' + q.visual.type + '"');
            }
            if (/\bNaN\b/.test(renderedVis) || /\bundefined\b/.test(renderedVis)) {
              fail('visual-nan', unitId + '/' + tpl.id + ': rendered visual contains NaN/undefined');
            }
            if (q.visual.type === 'ruler-measure' && renderedVis.indexOf('vo-img') !== -1) {
              fail('visual-ruler', unitId + '/' + tpl.id + ': ruler-measure must not contain vo-img');
            }
            if (q.visual.type === 'number-line') {
              const re = /<rect[^>]*width="([\d.]+)"[^>]*height="18"[^>]*\/><text[^>]*>([^<]+)<\/text>/g;
              let m;
              while ((m = re.exec(renderedVis)) !== null) {
                const rw = Number(m[1]);
                const lbl = m[2];
                const est = estimateJumpTextWidth(lbl);
                if (rw <= est) {
                  fail('visual-nl-rect', unitId + '/' + tpl.id + ': number-line jump rect width ' + rw + ' <= est ' + est.toFixed(1) + ' for "' + lbl + '"');
                }
              }
            }
            const emojis = renderedVis.match(EMOJI_RE);
            if (emojis && emojis.length) {
              fail('emoji-ban', unitId + '/' + tpl.id + ': visual contains emoji ' + emojis.join(''));
            }
          }

          // Check 7: reading-number questions must not leak answer digits in speechText
          if (tpl.id.indexOf('read_write') !== -1 || q.noDigitSpeech) {
            const spoken = MB.speech.getPromptSpeechText(q);
            const digitsInVisual = (plainVis.match(/\d{2,}/g) || []);
            digitsInVisual.forEach(function (dg) {
              if (spoken.indexOf(dg) !== -1) {
                fail('speech-leak', unitId + '/' + tpl.id + ': speech text leaks digits "' + dg + '" -> "' + spoken + '"');
              }
            });
          }

          // Check 8: unreplaced josa
          const checkJosaText = allText + ' ' + stripHtmlAndDecode(renderedVis);
          if (JOSA_RE.test(checkJosaText)) {
            const hit = checkJosaText.match(JOSA_RE);
            fail('josa', unitId + '/' + tpl.id + ': unreplaced josa "' + (hit && hit[0]) + '"');
          }
        }
      });
    });

    // Per-lesson diversity & coverage summary
    console.log('\n[Unit ' + unitId + '] ' + unit.title + ' — ' + tpls.length + ' templates, ' + (unit.lessons || []).length + ' lessons');
    (unit.lessons || []).forEach(function (l) {
      const cnt = lessonTplCount[l.id] || 0;
      const fps = lessonFpMap[l.id] ? lessonFpMap[l.id].size : 0;
      console.log('  ' + l.id + ' (' + l.title + '): templates=' + cnt + ', uniqueFp=' + fps);
      if (cnt === 0) {
        fail('lesson-empty', unitId + '/' + l.id + ': no templates assigned');
      } else if (fps < 2) {
        warn('fp-diversity', unitId + '/' + l.id + ': low fp diversity (' + fps + ')');
      }
    });
  });

  function runInputTypeTests(MB, failFn) {
    let passed = 0;
    function assertEq(name, actual, expected) {
      if (actual !== expected) {
        failFn('input-type-test', name + ': expected ' + expected + ' got ' + actual);
      } else {
        passed++;
      }
    }

    // 1. decimal
    const qDec = { inputType: 'decimal', answer: '0.5', answerUnit: 'cm', level: 1, num: 1, prompt: '소수 테스트' };
    assertEq('decimal exact', MB.problemCard.isCorrectAnswer('0.5', qDec), true);
    assertEq('decimal leading dot', MB.problemCard.isCorrectAnswer('.5', qDec), true);
    assertEq('decimal trailing zero', MB.problemCard.isCorrectAnswer('0.50', qDec), true);
    assertEq('decimal with unit', MB.problemCard.isCorrectAnswer('0.5 cm', qDec), true);
    assertEq('decimal empty', MB.problemCard.isCorrectAnswer('', qDec), false);
    assertEq('decimal dot only', MB.problemCard.isCorrectAnswer('.', qDec), false);
    assertEq('decimal wrong', MB.problemCard.isCorrectAnswer('0.6', qDec), false);
    assertEq('decimal NaN text', MB.problemCard.isCorrectAnswer('abc', qDec), false);

    // 2. multi-slot
    const qMs = {
      inputType: 'multi-slot',
      slots: [{ id: 'cm', label: 'cm', maxLen: 3 }, { id: 'mm', label: 'mm', maxLen: 2 }],
      answer: ['3', '5'],
      answerDisplay: '3 cm 5 mm',
      level: 1, num: 2, prompt: '복합 단위 테스트'
    };
    assertEq('multi-slot array exact', MB.problemCard.isCorrectAnswer(['3', '5'], qMs), true);
    assertEq('multi-slot comma str', MB.problemCard.isCorrectAnswer('3,5', qMs), true);
    assertEq('multi-slot leading zero', MB.problemCard.isCorrectAnswer(['03', '5'], qMs), true);
    assertEq('multi-slot short array', MB.problemCard.isCorrectAnswer(['3'], qMs), false);
    assertEq('multi-slot blank slot', MB.problemCard.isCorrectAnswer(['3', ''], qMs), false);
    assertEq('multi-slot swapped', MB.problemCard.isCorrectAnswer(['5', '3'], qMs), false);
    assertEq('multi-slot empty', MB.problemCard.isCorrectAnswer('', qMs), false);

    // 3. fraction
    const qFrac = { inputType: 'fraction', answer: '3/4', fractionFocus: 'den', level: 1, num: 3, prompt: '분수 테스트' };
    assertEq('fraction exact', MB.problemCard.isCorrectAnswer('3/4', qFrac), true);
    assertEq('fraction equiv rejected by default', MB.problemCard.isCorrectAnswer('6/8', qFrac), false);
    assertEq('fraction zero den rejected', MB.problemCard.isCorrectAnswer('3/0', qFrac), false);
    assertEq('fraction swapped rejected', MB.problemCard.isCorrectAnswer('4/3', qFrac), false);
    const qFracEq = { inputType: 'fraction', answer: '3/4', allowEquivalent: true };
    assertEq('fraction equiv allowed', MB.problemCard.isCorrectAnswer('6/8', qFracEq), true);
    const qFracMix = { inputType: 'fraction', answer: '1 3/4' };
    assertEq('fraction mixed exact', MB.problemCard.isCorrectAnswer('1 3/4', qFracMix), true);
    assertEq('fraction mixed equiv rejected', MB.problemCard.isCorrectAnswer('1 6/8', qFracMix), false);
    const qFracMixEq = { inputType: 'fraction', answer: '1 3/4', allowEquivalent: true };
    assertEq('fraction mixed equiv allowed', MB.problemCard.isCorrectAnswer('1 6/8', qFracMixEq), true);

    // 4. chip-pad
    const qChip = {
      inputType: 'chip-pad',
      chips: ['선분', '반직선', '직선', 'ㄱ', 'ㄴ'],
      answer: '반직선 ㄱㄴ',
      acceptAnswers: ['선분 ㄱㄴ', '선분 ㄴㄱ'],
      level: 1, num: 4, prompt: '칩 패드 테스트'
    };
    assertEq('chip-pad exact', MB.problemCard.isCorrectAnswer('반직선 ㄱㄴ', qChip), true);
    assertEq('chip-pad no space', MB.problemCard.isCorrectAnswer('반직선ㄱㄴ', qChip), true);
    assertEq('chip-pad acceptAnswers', MB.problemCard.isCorrectAnswer('선분 ㄴㄱ', qChip), true);
    assertEq('chip-pad wrong order', MB.problemCard.isCorrectAnswer('반직선 ㄴㄱ', qChip), false);

    // 5. equation
    const qEq = {
      inputType: 'equation',
      ops: ['+', '−', '=', '□'],
      answer: '23−8=15',
      acceptAnswers: ['23−15=8'],
      level: 2, num: 5, prompt: '수식 테스트'
    };
    assertEq('eq hyphen norm', MB.problemCard.isCorrectAnswer('23-8=15', qEq), true);
    assertEq('eq spaces norm', MB.problemCard.isCorrectAnswer('23 − 8 = 15', qEq), true);
    assertEq('eq acceptAnswers', MB.problemCard.isCorrectAnswer('23−15=8', qEq), true);
    assertEq('eq wrong', MB.problemCard.isCorrectAnswer('23−7=15', qEq), false);
    assertEq('eq empty', MB.problemCard.isCorrectAnswer('', qEq), false);
    const qMulEq = { inputType: 'equation', ops: ['×', '='], answer: '3×4=12' };
    assertEq('eq star to mul', MB.problemCard.isCorrectAnswer('3*4=12', qMulEq), true);
    assertEq('eq x to mul', MB.problemCard.isCorrectAnswer('3x4=12', qMulEq), true);
    const qDivEq = { inputType: 'equation', ops: ['÷', '='], answer: '12÷3=4' };
    assertEq('eq slash to div', MB.problemCard.isCorrectAnswer('12/3=4', qDivEq), true);

    // Render checks (pdfSheet.renderQuestionCard & problemCard.renderVisualHTML)
    const pdfChecks = [
      { q: qDec, hook: 'p-ans-box' },
      { q: qMs, hook: 'p-ans-box sm' },
      { q: qFrac, hook: 'p-frac-blank' },
      { q: qChip, hook: 'p-underline-blank' },
      { q: qEq, hook: 'p-eq-only-blank' }
    ];
    pdfChecks.forEach(function (item) {
      try {
        const cardHtml = MB.pdfSheet.renderQuestionCard(item.q, { showLevelBadge: true });
        const visHtml = MB.problemCard.renderVisualHTML(item.q);
        assertEq('pdf render ' + item.q.inputType, typeof cardHtml === 'string' && cardHtml.indexOf(item.hook) !== -1, true);
        assertEq('visual render ' + item.q.inputType, typeof visHtml === 'string', true);
      } catch (err) {
        failFn('input-type-render', item.q.inputType + ' threw: ' + (err && err.message));
      }
    });

    return passed;
  }

  const inputTypeAssertions = runInputTypeTests(MB, fail);

  // Deduplicate identical failures for readable summary
  const uniqMap = {};
  failures.forEach(function (f) {
    const k = f.check + '|' + f.msg;
    uniqMap[k] = (uniqMap[k] || 0) + 1;
  });
  const uniqFailKeys = Object.keys(uniqMap);

  console.log('\n=== AUDIT SUMMARY ===');
  console.log('Units: ' + targetUnitIds.join(', '));
  console.log('Templates: ' + totalTemplates + ' | Generated samples: ' + totalGenerated + ' | Trials/tpl: ' + opts.trials);
  console.log('VisualObjects stickers verified: ' + voCount);
  console.log('InputTypes self-test (5 new types): ' + (inputTypeAssertions > 0 && !failures.some(function (f) { return f.check.indexOf('input-type') === 0; }) ? 'PASS' : 'FAIL') + ' (' + inputTypeAssertions + ' assertions)');
  console.log('Warnings: ' + warnings.length + ' | Failures: ' + failures.length + ' (unique: ' + uniqFailKeys.length + ')');

  if (warnings.length) {
    warnings.slice(0, 20).forEach(function (w) { console.log('  [WARN][' + w.check + '] ' + w.msg); });
  }
  if (uniqFailKeys.length) {
    console.log('\n--- FAIL DETAILS ---');
    uniqFailKeys.slice(0, 50).forEach(function (k) {
      const idx = k.indexOf('|');
      console.log('  [FAIL][' + k.slice(0, idx) + '] ' + k.slice(idx + 1) + ' (x' + uniqMap[k] + ')');
    });
    process.exit(1);
  }
  console.log('RESULT: 0 FAIL — PASS');
}

main();
