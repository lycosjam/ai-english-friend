/* =========================================================
 * math-world/eng-challenge/js/eng-generators.js
 * worksheet.html PDF 로직 1:1 이식 생성기
 * - 사이트워드 판별 · 파닉스 음가 청크 빈칸 · 정밀 혼동 철자
 * - 미로(4x6) · 미니 워드서치 · 애너그램 생성기 & 효과음
 * ========================================================= */
(function (global) {
  'use strict';
  const EngApp = (global.EngApp = global.EngApp || {});

  const DIGRAPHS = [
    'tion','sion','igh','air','ear','our','tch','dge',
    'sh','ch','th','wh','ph','ck','ng','nk','qu',
    'ee','ea','oo','oa','ai','ay','ow','ou','oi','oy',
    'aw','au','ew','ue','ar','er','ir','or','ur'
  ];

  const CORE_SIGHT_WORDS = new Set([
    'i','a','an','the','it','this','that','these','those','we','he','she','you','they',
    'me','my','your','his','her','our','their','its','us','them',
    'am','is','are','was','were','be','been','do','does','did','have','has','had',
    'can','could','will','would','shall','should','must','may','might',
    'to','in','on','at','of','for','with','from','by','as','up','down','out','off',
    'into','onto','about','around','after','before','under','over','above','below',
    'between','behind','beside','through','during','without','against','across','along',
    'again','always','often','never','already','almost','also','too','only','just','very',
    'here','there','where','when','what','who','whose','why','how','which',
    'all','both','some','any','many','much','more','most','every','each','other','another',
    'nothing','enough','together','however','because','and','but','or','so','if','than',
    'not','no','yes','once','one','two','four','eight','said','says','come','done','goes',
    'know','people','friend','now','then','away','ago'
  ]);

  const MAZE_PATHS = [
    [[0,0],[0,1],[1,1],[1,2],[0,2],[0,3],[1,3],[2,3],[2,4],[3,4],[3,5]],
    [[0,0],[1,0],[1,1],[2,1],[2,2],[1,2],[1,3],[1,4],[2,4],[2,5],[3,5]],
    [[0,0],[0,1],[0,2],[1,2],[2,2],[2,3],[1,3],[1,4],[2,4],[3,4],[3,5]]
  ];

  const MAZE_DISTRACTORS = [
    'sun','cup','hat','box','pen','bus','map','bed','red','fox',
    'pig','egg','car','dog','cat','fan','top','run','sit','hop'
  ];

  function shuffle(arr) {
    const out = arr.slice();
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const t = out[i]; out[i] = out[j]; out[j] = t;
    }
    return out;
  }

  function cleanWord(raw) {
    return String(raw || '').replace(/\([^)]*\)/g, '').trim();
  }

  function isSightWord(wordObj) {
    if (!wordObj) return false;
    if (wordObj.isSight) return true;
    const topic = String(wordObj.topic || wordObj.theme || '');
    const phonics = String(wordObj.phonics || '');
    if (/사이트워드|sight\s*word/i.test(topic)) return true;
    if (/통암기|관사/.test(phonics)) return true;
    return CORE_SIGHT_WORDS.has(cleanWord(wordObj.word).toLowerCase());
  }

  function splitPhonicsChunks(word) {
    const w = cleanWord(word).toLowerCase().replace(/[^a-z]/g, '');
    const chunks = [];
    let i = 0;
    while (i < w.length) {
      let matched = null;
      for (let d = 0; d < DIGRAPHS.length; d++) {
        if (w.startsWith(DIGRAPHS[d], i)) { matched = DIGRAPHS[d]; break; }
      }
      if (matched) { chunks.push(matched); i += matched.length; }
      else { chunks.push(w[i]); i += 1; }
    }
    return chunks.length ? chunks : [w || 'a'];
  }

  function makeSpellingConfuser(word) {
    const w = cleanWord(word);
    if (w.length <= 1) return w.toLowerCase() !== 'o' ? 'o' : 'e';
    const wl = w.toLowerCase();
    const swaps = [
      ['ea','ee'],['ee','ea'],['ai','ay'],['ay','ai'],['oo','ou'],['ou','ow'],
      ['sh','ch'],['ch','sh'],['th','ph'],['ck','ke'],['b','d'],['d','b'],
      ['p','q'],['a','e'],['e','i'],['i','e'],['o','u'],['u','o'],['c','k']
    ];
    const cands = [];
    for (let i = 0; i < swaps.length; i++) {
      const src = swaps[i][0], dst = swaps[i][1];
      if (wl.indexOf(src) >= 0) {
        const rep = wl.replace(src, dst);
        if (rep !== wl) cands.push(rep);
      }
    }
    if (cands.length) {
      const picked = cands[Math.floor(Math.random() * cands.length)];
      return /^[A-Z]/.test(w) ? (picked[0].toUpperCase() + picked.slice(1)) : picked;
    }
    const arr = wl.split('');
    if (arr.length >= 2 && arr[0] !== arr[1]) {
      const t = arr[0]; arr[0] = arr[1]; arr[1] = t;
      return arr.join('');
    }
    return wl + 'e';
  }

  function buildSpellSpec(wordObj) {
    const clean = cleanWord(wordObj.word);
    const low = clean.toLowerCase();
    const alphaChars = clean.split('').filter(function (c) { return /[a-zA-Z]/.test(c); });
    const alphaLen = alphaChars.length;
    const sight = isSightWord(wordObj);
    const blankSet = new Set();

    const explicitCore = wordObj && wordObj.corePhoneme
      ? String(wordObj.corePhoneme).toLowerCase().replace(/[^a-z]/g, '')
      : '';
    const alphaWord = alphaChars.join('').toLowerCase();

    if (explicitCore && alphaWord.indexOf(explicitCore) >= 0) {
      const pos = alphaWord.indexOf(explicitCore);
      for (let k = pos; k < pos + explicitCore.length; k++) blankSet.add(k);
    } else if (sight) {
      if (alphaLen <= 3) {
        for (let k = 0; k < alphaLen; k++) blankSet.add(k);
      } else if (alphaLen <= 5) {
        for (let k = 1; k < alphaLen; k++) blankSet.add(k);
      } else {
        for (let k = 1; k < alphaLen - 1; k++) blankSet.add(k);
      }
    } else {
      const chunks = splitPhonicsChunks(low);
      let targetIdx = chunks.findIndex(function (c) { return c.length > 1; });
      if (targetIdx < 0) {
        targetIdx = chunks.findIndex(function (c) { return /[aeiou]/.test(c); });
        if (targetIdx < 0) targetIdx = 0;
      }
      let cur = 0;
      chunks.forEach(function (ch, ci) {
        if (ci === targetIdx) {
          for (let k = cur; k < cur + ch.length; k++) blankSet.add(k);
        }
        cur += ch.length;
      });
      if (alphaLen >= 2 && blankSet.size >= alphaLen) blankSet.delete(0);
    }

    let alphaI = 0;
    const blankLetters = [];
    const slots = clean.split('').map(function (ch) {
      const isAlpha = /[a-zA-Z]/.test(ch);
      const isBlank = isAlpha && blankSet.has(alphaI++);
      if (isBlank) blankLetters.push(ch.toLowerCase());
      return { ch: ch, low: ch.toLowerCase(), isAlpha: isAlpha, isBlank: isBlank, filled: !isBlank };
    });

    const alphaPool = 'abcdefghijklmnopqrstuvwxyz';
    const extras = [];
    const needExtra = blankLetters.length <= 2 ? 3 : 2;
    let guard = 0;
    while (extras.length < needExtra && guard < 60) {
      guard++;
      const ch = alphaPool[Math.floor(Math.random() * alphaPool.length)];
      if (blankLetters.indexOf(ch) < 0 && extras.indexOf(ch) < 0) extras.push(ch);
    }
    const tray = shuffle(blankLetters.concat(extras)).map(function (ch, idx) {
      return { id: idx, ch: ch, used: false };
    });

    return { clean: clean, isSight: sight, slots: slots, tray: tray };
  }

  function formatSentenceHtml(sentEn, swStr, filledWord) {
    const esc = EngApp.state.esc;
    const swSet = new Set(
      String(swStr || '').split(',').map(function (s) { return s.trim().toLowerCase(); }).filter(Boolean)
    );
    return String(sentEn || '').split(/(\{\{.*?\}\})/g).map(function (part) {
      if (part.startsWith('{{') && part.endsWith('}}')) {
        return '<span class="sn-blank">' + (filledWord ? esc(filledWord) : '&nbsp;') + '</span>';
      }
      return part.split(/([A-Za-z']+)/g).map(function (tok) {
        if (tok && swSet.has(tok.toLowerCase())) {
          return '<span class="sn-sw">' + esc(tok) + '</span>';
        }
        return esc(tok);
      }).join('');
    }).join('');
  }

  function buildMazePuzzle(words) {
    const rows = 4, cols = 6;
    const path = MAZE_PATHS[Math.floor(Math.random() * MAZE_PATHS.length)];
    const targets = words.map(function (w) { return cleanWord(w.word); });
    const tSet = new Set(targets.map(function (t) { return t.toLowerCase(); }));
    const dists = MAZE_DISTRACTORS.filter(function (d) { return !tSet.has(d); });

    const grid = Array.from({ length: rows }, function () { return new Array(cols).fill(''); });
    const pathMap = new Map();
    path.forEach(function (rc, idx) {
      grid[rc[0]][rc[1]] = targets[idx % targets.length];
      pathMap.set(rc[0] + ',' + rc[1], idx);
    });
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (!pathMap.has(r + ',' + c)) {
          grid[r][c] = dists[Math.floor(Math.random() * dists.length)] || 'sun';
        }
      }
    }
    return { rows: rows, cols: cols, path: path, targets: targets, grid: grid };
  }

  function buildWordSearchPuzzle(words) {
    const items = words.map(function (w) {
      return {
        raw: w.word,
        meaning: w.meaning,
        cw: cleanWord(w.word).toLowerCase().replace(/[^a-z]/g, '')
      };
    }).filter(function (x) { return x.cw.length > 0; });

    const maxLen = Math.max(4, Math.max.apply(null, items.map(function (x) { return x.cw.length; })));
    const size = Math.max(5, Math.min(8, maxLen + 1));
    const grid = Array.from({ length: size }, function () { return new Array(size).fill(''); });
    const placements = [];

    items.slice().sort(function (a, b) { return b.cw.length - a.cw.length; }).forEach(function (it, idx) {
      let placed = false;
      for (let t = 0; t < 80; t++) {
        const horiz = Math.random() < 0.5;
        const dr = horiz ? 0 : 1, dc = horiz ? 1 : 0;
        const maxR = size - (dr ? it.cw.length : 1);
        const maxC = size - (dc ? it.cw.length : 1);
        if (maxR < 0 || maxC < 0) continue;
        const r0 = Math.floor(Math.random() * (maxR + 1));
        const c0 = Math.floor(Math.random() * (maxC + 1));
        let ok = true;
        for (let k = 0; k < it.cw.length; k++) {
          const cur = grid[r0 + dr * k][c0 + dc * k];
          if (cur !== '' && cur !== it.cw[k]) { ok = false; break; }
        }
        if (ok) {
          const cells = [];
          for (let k = 0; k < it.cw.length; k++) {
            grid[r0 + dr * k][c0 + dc * k] = it.cw[k];
            cells.push((r0 + dr * k) + ',' + (c0 + dc * k));
          }
          placements.push({ word: it.raw, meaning: it.meaning, cw: it.cw, cells: cells, found: false });
          placed = true;
          break;
        }
      }
      if (!placed) {
        const r0 = idx % size;
        const cells = [];
        for (let k = 0; k < Math.min(it.cw.length, size); k++) {
          grid[r0][k] = it.cw[k];
          cells.push(r0 + ',' + k);
        }
        placements.push({ word: it.raw, meaning: it.meaning, cw: it.cw, cells: cells, found: false });
      }
    });

    const letters = 'abcdefghijklmnopqrstuvwxyz';
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        if (!grid[r][c]) grid[r][c] = letters[Math.floor(Math.random() * letters.length)];
      }
    }
    return { size: size, grid: grid, placements: placements };
  }

  function buildAnagramPuzzle(wordObj) {
    const clean = cleanWord(wordObj.word).toLowerCase().replace(/[^a-z]/g, '') || 'a';
    let arr = clean.split('');
    if (arr.length > 1) {
      for (let t = 0; t < 10; t++) {
        arr = shuffle(arr);
        if (arr.join('') !== clean) break;
      }
    }
    return {
      clean: clean,
      slots: clean.split('').map(function (ch) { return { ch: ch, filled: false }; }),
      tiles: arr.map(function (ch, idx) { return { id: idx, ch: ch, used: false }; })
    };
  }

  let sfxCtx = null;
  function playSfx(kind) {
    try {
      if (!sfxCtx) sfxCtx = new (global.AudioContext || global.webkitAudioContext)();
      if (sfxCtx.state === 'suspended') sfxCtx.resume();
      const now = sfxCtx.currentTime;
      const seq = kind === 'ok' ? [523.25, 659.25, 783.99]
        : (kind === 'bad' ? [260, 190] : (kind === 'win' ? [523.25, 659.25, 783.99, 1046.5] : [600]));
      seq.forEach(function (f, i) {
        const o = sfxCtx.createOscillator(), g = sfxCtx.createGain();
        o.type = kind === 'bad' ? 'sine' : 'triangle';
        o.frequency.setValueAtTime(f, now + i * 0.065);
        g.gain.setValueAtTime(0.001, now + i * 0.065);
        g.gain.linearRampToValueAtTime(0.13, now + i * 0.065 + 0.015);
        g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.065 + 0.24);
        o.connect(g); g.connect(sfxCtx.destination);
        o.start(now + i * 0.065); o.stop(now + i * 0.065 + 0.26);
      });
    } catch (_) {}
  }

  const PHONICS_SAY_MAP = {
    sh: 'shhh', ch: 'chuh', th: 'thhh', wh: 'wuh', ph: 'fff', ck: 'kuh',
    ng: 'nggg', nk: 'nk', qu: 'kwuh', ee: 'eee', ea: 'eee', oo: 'ooo',
    oa: 'oh', ai: 'ay', ay: 'ay', ow: 'ow', ou: 'ow', oi: 'oy', oy: 'oy',
    aw: 'aw', au: 'aw', ew: 'oo', ue: 'oo', ar: 'arrr', er: 'errr',
    ir: 'errr', or: 'orrr', ur: 'errr', ear: 'ear', air: 'air', igh: 'eye',
    tion: 'shun', sion: 'zhun', tch: 'chuh', dge: 'juh',
    a: 'ah', e: 'eh', i: 'ih', o: 'aw', u: 'uh',
    b: 'buh', c: 'kuh', d: 'duh', f: 'fff', g: 'guh', h: 'huh', j: 'juh',
    k: 'kuh', l: 'lll', m: 'mmm', n: 'nnn', p: 'puh', q: 'kwuh', r: 'rrr',
    s: 'sss', t: 'tuh', v: 'vvv', w: 'wuh', x: 'ks', y: 'yuh', z: 'zzz'
  };

  const IPA_SAY_RULES = [
    [/eɪ/, 'ay'], [/iː/, 'eee'], [/aɪ/, 'eye'], [/oʊ/, 'oh'],
    [/juː/, 'you'], [/uː/, 'ooo'], [/ʊ/, 'oo'], [/ɔɪ/, 'oy'],
    [/aʊ/, 'ow'], [/ɔː/, 'aw'], [/ɑːr/, 'arrr'], [/ɜːr|ər/, 'errr'],
    [/ɪər/, 'ear'], [/eər/, 'air'], [/æ/, 'ah'], [/ʌ/, 'uh'],
    [/ʃ/, 'shhh'], [/tʃ/, 'chuh'], [/θ|ð/, 'thhh'], [/ŋ/, 'nggg']
  ];

  function getPhonicsSpokenText(chunk, wordObj) {
    const low = String(chunk || '').toLowerCase().replace(/[^a-z]/g, '');
    if (!low) return cleanWord(wordObj && wordObj.word);
    if (isSightWord(wordObj)) return cleanWord(wordObj.word);
    const phMeta = String((wordObj && wordObj.phonics) || '');
    const ipaMatch = phMeta.match(/\/([^/]+)\//);
    if (ipaMatch && ipaMatch[1]) {
      const ipa = ipaMatch[1];
      for (let i = 0; i < IPA_SAY_RULES.length; i++) {
        if (IPA_SAY_RULES[i][0].test(ipa)) return IPA_SAY_RULES[i][1];
      }
    }
    if (PHONICS_SAY_MAP[low]) return PHONICS_SAY_MAP[low];
    return low;
  }

  function speakPhonicsAndWord(chunk, wordObj, opts) {
    if (EngApp.audioSeq && EngApp.audioSeq.playPhonicsTwiceAndWord) {
      return EngApp.audioSeq.playPhonicsTwiceAndWord(chunk, wordObj, opts);
    }
    if (!('speechSynthesis' in global) || !wordObj) return;
    EngApp.state.speakEn(cleanWord(wordObj.word));
  }

  function extractCorePhonicsTarget(wordObj) {
    const spec = buildSpellSpec(wordObj);
    const coreChars = spec.slots.filter(function (s) { return s.isBlank; }).map(function (s) { return s.ch; });
    const coreText = coreChars.length ? coreChars.join('') : spec.clean;
    return {
      clean: spec.clean,
      isSight: spec.isSight,
      coreText: coreText,
      slots: spec.slots,
      phonicsLabel: String((wordObj && wordObj.phonics) || (spec.isSight ? '사이트워드 (통째로 외우기)' : '핵심 음가'))
    };
  }

  EngApp.gen = {
    shuffle: shuffle,
    cleanWord: cleanWord,
    isSightWord: isSightWord,
    splitPhonicsChunks: splitPhonicsChunks,
    makeSpellingConfuser: makeSpellingConfuser,
    buildSpellSpec: buildSpellSpec,
    extractCorePhonicsTarget: extractCorePhonicsTarget,
    getPhonicsSpokenText: getPhonicsSpokenText,
    speakPhonicsAndWord: speakPhonicsAndWord,
    formatSentenceHtml: formatSentenceHtml,
    buildMazePuzzle: buildMazePuzzle,
    buildWordSearchPuzzle: buildWordSearchPuzzle,
    buildAnagramPuzzle: buildAnagramPuzzle,
    playSfx: playSfx
  };
})(window);
