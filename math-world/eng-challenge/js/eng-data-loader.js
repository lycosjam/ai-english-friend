/* =========================================================
 * math-world/eng-challenge/js/eng-data-loader.js
 * 850단어 마스터 JSON 즉시 로드 + 구글 시트 CSV 백그라운드 동기화
 * + 3모드 커리큘럼 빌더 (주제별 20개 / 파닉스 대분류 / 44개 개별 음가)
 * ========================================================= */
(function (global) {
  'use strict';
  const EngApp = (global.EngApp = global.EngApp || {});

  const CSV_CACHE_KEY = 'mw_eng_csv_master_cache_v2';
  const MASTER_JSON_URL = './data/phonics-master.json?v=20270102h';

  const STAGE_DEFS = [
    { idx: 0, key: 'word_focus', wordIdx: 0, num: '1', short: '단어 1 집중',   title: '단어 1 집중 학습', desc: '소리 → 음가 빈칸 → 단어 완성', icon: 'pen' },
    { idx: 1, key: 'word_focus', wordIdx: 1, num: '2', short: '단어 2 집중',   title: '단어 2 집중 학습', desc: '소리 → 음가 빈칸 → 단어 완성', icon: 'pen' },
    { idx: 2, key: 'word_focus', wordIdx: 2, num: '3', short: '단어 3 집중',   title: '단어 3 집중 학습', desc: '소리 → 음가 빈칸 → 단어 완성', icon: 'pen' },
    { idx: 3, key: 'pack_test',  wordIdx: -1, num: '4', short: '3단어 종합 테스트', title: '3단어 종합 테스트', desc: '선잇기 · 철자 · 뜻 · 문장 완성', icon: 'check' }
  ];

  const CHEST_DEFS = [
    { key: 'mid',   afterIdx: 2, title: '중간 보상상자 (3단어 집중 완료)', sub: '1~3 단어 집중 완료 시 코인 +10C', reward: 10 },
    { key: 'final', afterIdx: 3, title: '최종 보상상자 (PACK 클리어)',   sub: '종합 테스트 완료 시 코인 +20C', reward: 20 }
  ];

  const PLAY_ROTATION = ['단어 길찾기 미로', '미니 워드서치', '글자 조각 퍼즐'];

  // 주제 태그 정렬 순서 (기초 사이트워드 → 01~18 주제 순)
  const TOPIC_ORDER = [
    '사이트워드 ① · 완전 통암기',
    '사이트워드 ② · 필수 기능어·위치',
    '01 · 가족과 사람',
    '02 · 우리 몸과 건강',
    '03 · 동물 친구들',
    '04 · 음식과 과일',
    '05 · 색깔과 숫자',
    '06 · 옷과 생활 물건',
    '07 · 우리 집과 가구',
    '08 · 학교와 공부',
    '09 · 우리 동네와 장소',
    '10 · 탈것과 여행',
    '11 · 자연과 날씨',
    '12 · 시간과 하루',
    '13 · 운동과 취미·놀이',
    '14 · 직업과 사회·미디어',
    '15 · 일상 동작 ① (움직임)',
    '16 · 일상 동작 ② (생각과 말)',
    '17 · 크기·상태 표현',
    '18 · 감정과 성격 표현'
  ];

  let masterWords = [];
  let dataSource = 'embedded'; // 'json' | 'csv-cache' | 'csv-live' | 'embedded'
  let activeMode = 'topic';    // 'topic' | 'phonics' | 'phoneme44'
  let activeGroupId = '';      // '' = all groups or selected group filter

  let groupsByMode = { topic: [], phonics: [], phoneme44: [] };
  let packsByMode = { topic: [], phonics: [], phoneme44: [] };
  let packMapById = new Map();

  function cleanWord(raw) {
    let s = String(raw || '').replace(/\([^)]*\)/g, '').trim();
    if (s === 'TRUE') s = 'true';
    return s;
  }

  function stripEmoji(str) {
    return String(str || '').replace(/[\u2600-\u27BF\u{1F300}-\u{1FAFF}\uFE0F⭐]+/gu, '').trim();
  }

  function wordSortScore(w) {
    const c = cleanWord(w.word);
    // 짧은 단어 우선, 같으면 빈칸 수 적은 순, 같으면 번호 순
    return c.length * 10000 + (Number(w.blankCount) || 1) * 1000 + (Number(w.no) || 0);
  }

  function chunkIntoPacks(mode, groupId, groupTitle, groupSubTitle, words, startPackNo) {
    const sorted = words.slice().sort(function (a, b) {
      return wordSortScore(a) - wordSortScore(b);
    });
    const out = [];
    let localIdx = 0;
    for (let i = 0; i < sorted.length; i += 3) {
      localIdx++;
      const slice = sorted.slice(i, i + 3);
      const packId = mode + '::' + groupId + '::' + localIdx;
      const packNo = startPackNo + out.length;
      const pack = {
        packId: packId,
        packNo: packNo,
        localNo: localIdx,
        mode: mode,
        groupId: groupId,
        theme: groupTitle,
        subTitle: groupSubTitle + ' · ' + localIdx + '/' + Math.ceil(sorted.length / 3),
        words: slice.map(function (w) {
          return Object.assign({}, w, { packNo: packNo, packId: packId, theme: groupTitle });
        })
      };
      out.push(pack);
    }
    return out;
  }

  function rebuildCurricula() {
    const ph = EngApp.phonics;
    packMapById = new Map();

    // 1) Topic Mode (20 주제 자유 진입, 각 주제 내 짧은 단어 순 3단어 PACK)
    const topicBuckets = new Map();
    masterWords.forEach(function (w) {
      const t = stripEmoji(w.topic || '기타');
      if (!topicBuckets.has(t)) topicBuckets.set(t, []);
      topicBuckets.get(t).push(w);
    });
    const topicNames = Array.from(topicBuckets.keys()).sort(function (a, b) {
      const ia = TOPIC_ORDER.indexOf(a);
      const ib = TOPIC_ORDER.indexOf(b);
      if (ia >= 0 && ib >= 0) return ia - ib;
      if (ia >= 0) return -1;
      if (ib >= 0) return 1;
      return a.localeCompare(b, 'ko');
    });

    const topicGroups = [];
    const topicPacks = [];
    topicNames.forEach(function (tName, gi) {
      const list = topicBuckets.get(tName) || [];
      const gid = 't' + (gi + 1);
      const sub = tName.indexOf('사이트워드') >= 0 ? '기초 사이트워드' : '주제별 단어';
      const pks = chunkIntoPacks('topic', gid, tName, sub, list, topicPacks.length + 1);
      pks.forEach(function (p) { topicPacks.push(p); packMapById.set(p.packId, p); });
      topicGroups.push({
        id: gid,
        title: tName,
        subTitle: list.length + '단어 · ' + pks.length + ' PACK',
        wordCount: list.length,
        packCount: pks.length,
        firstPackNo: pks[0] ? pks[0].packNo : 1
      });
    });

    // 2) Phonics Macro-Curriculum Mode (단모음 → 매직e → 이중모음 → R통제 → 이중자음/자음 → 통암기)
    const macroBuckets = new Map();
    const macroDefs = (ph && ph.CURRICULUM_GROUPS) ? ph.CURRICULUM_GROUPS : [];
    macroDefs.forEach(function (g) { macroBuckets.set(g.key, []); });
    masterWords.forEach(function (w) {
      const parsed = ph ? ph.parseWord(w) : null;
      const gk = parsed ? parsed.macroGroup : (w.isSight ? 'sight' : 'short_vowel');
      if (!macroBuckets.has(gk)) macroBuckets.set(gk, []);
      macroBuckets.get(gk).push(w);
    });

    const phonicsGroups = [];
    const phonicsPacks = [];
    macroDefs.forEach(function (gDef) {
      const list = macroBuckets.get(gDef.key) || [];
      if (!list.length) return;
      const pks = chunkIntoPacks('phonics', gDef.key, gDef.title, gDef.subTitle, list, phonicsPacks.length + 1);
      pks.forEach(function (p) { phonicsPacks.push(p); packMapById.set(p.packId, p); });
      phonicsGroups.push({
        id: gDef.key,
        title: gDef.title,
        subTitle: gDef.subTitle + ' (' + list.length + '단어)',
        wordCount: list.length,
        packCount: pks.length,
        firstPackNo: pks[0] ? pks[0].packNo : 1
      });
    });

    // 3) 44 Individual Phoneme Mode (44개 실제 IPA mp3 음가별)
    const catalog = (ph && ph.PHONEME_CATALOG) ? ph.PHONEME_CATALOG : [];
    const p44Buckets = new Map();
    catalog.forEach(function (c) { p44Buckets.set(c.file, []); });
    masterWords.forEach(function (w) {
      if (w.isSight) return;
      const parsed = ph ? ph.parseWord(w) : null;
      if (!parsed || !parsed.allMp3s) return;
      parsed.allMp3s.forEach(function (mp3) {
        if (p44Buckets.has(mp3)) p44Buckets.get(mp3).push(w);
      });
    });

    const p44Groups = [];
    const p44Packs = [];
    catalog.forEach(function (c) {
      const list = p44Buckets.get(c.file) || [];
      if (!list.length) return;
      const title = c.pattern + '  ' + c.ipa;
      const pks = chunkIntoPacks('phoneme44', c.id, title, c.groupLabel, list, p44Packs.length + 1);
      pks.forEach(function (p) {
        p.phonemeFile = c.file;
        p44Packs.push(p);
        packMapById.set(p.packId, p);
      });
      p44Groups.push({
        id: c.id,
        file: c.file,
        ipa: c.ipa,
        groupLabel: c.groupLabel,
        title: title,
        subTitle: c.groupLabel + ' · ' + list.length + '단어',
        wordCount: list.length,
        packCount: pks.length,
        firstPackNo: pks[0] ? pks[0].packNo : 1
      });
    });

    groupsByMode = { topic: topicGroups, phonics: phonicsGroups, phoneme44: p44Groups };
    packsByMode = { topic: topicPacks, phonics: phonicsPacks, phoneme44: p44Packs };

    // Ensure activeGroupId stays valid
    const curGroups = groupsByMode[activeMode] || [];
    if (activeGroupId && !curGroups.some(function (g) { return g.id === activeGroupId; })) {
      activeGroupId = curGroups[0] ? curGroups[0].id : '';
    }
    if (!activeGroupId && curGroups[0]) {
      activeGroupId = curGroups[0].id;
    }

    syncExportedPacks();
  }

  function syncExportedPacks() {
    EngApp.data.PACKS = getVisiblePacks();
  }

  function getAllModePacks(mode) {
    return packsByMode[mode || activeMode] || [];
  }

  function getGroups(mode) {
    return groupsByMode[mode || activeMode] || [];
  }

  function getVisiblePacks() {
    const list = packsByMode[activeMode] || [];
    if (!activeGroupId) return list;
    const filtered = list.filter(function (p) { return p.groupId === activeGroupId; });
    return filtered.length ? filtered : list;
  }

  function setCurriculum(mode, groupId) {
    if (mode === 'topic' || mode === 'phonics' || mode === 'phoneme44') {
      activeMode = mode;
    }
    const grps = groupsByMode[activeMode] || [];
    if (typeof groupId === 'string' && grps.some(function (g) { return g.id === groupId; })) {
      activeGroupId = groupId;
    } else if (!grps.some(function (g) { return g.id === activeGroupId; })) {
      activeGroupId = grps[0] ? grps[0].id : '';
    }
    syncExportedPacks();
  }

  function getCurriculum() {
    return { mode: activeMode, groupId: activeGroupId };
  }

  /* ---------- RFC4180 CSV 파서 (구글 시트 '영단어_파닉스_빈칸마스터' 실시간 반영) ---------- */
  function parseCsvRows(csvText) {
    const rows = [];
    let row = [];
    let cell = '';
    let inQuotes = false;
    const text = String(csvText || '').replace(/^\uFEFF/, '');
    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      if (inQuotes) {
        if (ch === '"' && text[i + 1] === '"') { cell += '"'; i++; }
        else if (ch === '"') inQuotes = false;
        else cell += ch;
      } else {
        if (ch === '"') inQuotes = true;
        else if (ch === ',') { row.push(cell); cell = ''; }
        else if (ch === '\r') continue;
        else if (ch === '\n') { row.push(cell); rows.push(row); row = []; cell = ''; }
        else cell += ch;
      }
    }
    if (cell.length || row.length) { row.push(cell); rows.push(row); }
    return rows;
  }

  function parseMasterCsv(csvText) {
    const grid = parseCsvRows(csvText);
    if (grid.length < 2) return [];
    const header = grid[0].map(function (h) { return String(h || '').trim(); });
    const col = function (name, fallbackIdx) {
      const idx = header.indexOf(name);
      return idx >= 0 ? idx : fallbackIdx;
    };
    const idxNo = col('번호', 0);
    const idxWord = col('단어', 1);
    const idxMean = col('한글뜻', 2);
    const idxIpa = col('발음기호', 3);
    const idxKind = col('사이트워드_분류', 4);
    const idxSeg = col('파닉스_분절', 5);
    const idxTarg = col('빈칸_대상_음가', 6);
    const idxCnt = col('빈칸_문제수', 7);
    const idxEx = col('빈칸_출제_예시', 8);
    const idxNote = col('예외_및_암기포인트', 9);
    const idxMp3 = col('음가_음성파일', 11);
    const idxTopic = col('주제_태그', 12);
    const idxPos = col('품사_태그', 13);
    const idxSentEn = col('학습지_문장_영어', 14);
    const idxSentKo = col('학습지_문장_뜻', 15);
    const idxSentSw = col('문장_사이트워드', 16);
    const idxDispKind = col('표시_유형', 17);
    const idxDispSeg = col('표시_분절', 18);
    const idxBuildChunks = col('블록_조립단위', 19);

    const out = [];
    for (let r = 1; r < grid.length; r++) {
      const line = grid[r];
      let rawWord = String(line[idxWord] || '').trim();
      if (!rawWord) continue;
      if (rawWord === 'TRUE') rawWord = 'true';
      const kindVal = String(line[idxKind] || '').trim();
      const isSight = /통암기/.test(kindVal);
      const rawChunks = String(line[idxBuildChunks] || '').trim();
      const buildChunks = rawChunks
        ? rawChunks.split('/').map(function (c) { return c.trim(); }).filter(Boolean)
        : [];
      out.push({
        no: Number(line[idxNo]) || r,
        word: rawWord,
        meaning: String(line[idxMean] || '').trim(),
        ipa: String(line[idxIpa] || '').trim(),
        isSight: isSight,
        seg: String(line[idxSeg] || '').trim(),
        targets: String(line[idxTarg] || '').trim(),
        blankCount: Number(line[idxCnt]) || 1,
        example: String(line[idxEx] || '').trim(),
        note: String(line[idxNote] || '').trim(),
        mp3s: String(line[idxMp3] || '').trim(),
        topic: stripEmoji(line[idxTopic] || '기타'),
        pos: String(line[idxPos] || '').trim(),
        sentEn: String(line[idxSentEn] || '').trim(),
        sentKo: String(line[idxSentKo] || '').trim(),
        sentSw: String(line[idxSentSw] || '').trim(),
        img: rawWord.toLowerCase(),
        displayKind: String(line[idxDispKind] || '').trim(),
        displaySeg: String(line[idxDispSeg] || '').trim(),
        buildChunks: buildChunks
      });
    }
    return out;
  }

  function applyWords(list, sourceTag) {
    if (!Array.isArray(list) || !list.length) return false;
    masterWords = list;
    dataSource = sourceTag || 'json';
    rebuildCurricula();
    return true;
  }

  function syncCsvUrl(csvUrl) {
    const url = String(csvUrl || '').trim();
    if (!url) return Promise.resolve({ ok: false, reason: 'empty' });
    return fetch(url, { cache: 'no-store' })
      .then(function (res) {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.text();
      })
      .then(function (txt) {
        const parsed = parseMasterCsv(txt);
        if (parsed.length < 10) throw new Error('invalid csv');
        try {
          global.localStorage.setItem(CSV_CACHE_KEY, JSON.stringify({
            url: url,
            ts: Date.now(),
            words: parsed
          }));
        } catch (_) {}
        applyWords(parsed, 'csv-live');
        return { ok: true, count: parsed.length };
      })
      .catch(function (err) {
        return { ok: false, reason: String(err && err.message || err) };
      });
  }

  function loadMasterData(csvUrl) {
    // 1) If CSV URL is configured and cached, apply cached immediately while syncing fresh in background
    const trimmedUrl = String(csvUrl || '').trim();
    if (trimmedUrl) {
      try {
        const cached = JSON.parse(global.localStorage.getItem(CSV_CACHE_KEY) || 'null');
        if (cached && cached.url === trimmedUrl && Array.isArray(cached.words) && cached.words.length >= 10) {
          applyWords(cached.words, 'csv-cache');
        }
      } catch (_) {}
    }

    // 2) Always load bundled 850-word phonics-master.json as instant baseline if not already loaded
    const basePromise = masterWords.length >= 100
      ? Promise.resolve(true)
      : fetch(MASTER_JSON_URL, { cache: 'default' })
          .then(function (res) {
            if (!res.ok) throw new Error('HTTP ' + res.status);
            return res.json();
          })
          .then(function (arr) {
            return applyWords(arr, 'json');
          })
          .catch(function () {
            return false;
          });

    return basePromise.then(function (loaded) {
      if (trimmedUrl) {
        // Background refresh from published Google Sheet CSV
        syncCsvUrl(trimmedUrl).then(function (res) {
          if (res.ok && EngApp.main && EngApp.main.refreshViews) {
            EngApp.main.refreshViews();
          }
        });
      }
      return { ok: loaded || masterWords.length > 0, count: masterWords.length, source: dataSource };
    });
  }

  function getAllWords() {
    return masterWords.slice();
  }

  function getPackByNo(packNo) {
    const list = packsByMode[activeMode] || [];
    const hit = list.find(function (p) { return p.packNo === Number(packNo); });
    if (hit) return hit;
    return getVisiblePacks()[0] || list[0] || null;
  }

  function getPackById(packId) {
    return packMapById.get(packId) || null;
  }

  function findWordObj(wordKey) {
    const low = String(wordKey || '').trim().toLowerCase();
    const hit = masterWords.find(function (w) {
      return w.word.toLowerCase() === low || cleanWord(w.word).toLowerCase() === low;
    });
    if (!hit) return null;
    const vis = packsByMode[activeMode] || [];
    let packNo = 1;
    for (let i = 0; i < vis.length; i++) {
      if (vis[i].words.some(function (w) { return w.word === hit.word; })) {
        packNo = vis[i].packNo;
        break;
      }
    }
    return Object.assign({}, hit, { packNo: packNo, theme: hit.topic });
  }

  function getStickerUrl(wordObj) {
    if (!wordObj) return '';
    const stem = String(wordObj.img || wordObj.word || '').trim().replace(/\.(webp|png)$/i, '').toLowerCase();
    if (!stem) return '';
    return '../../stickers/' + encodeURIComponent(stem) + '.webp';
  }

  function getPlayNameForPack(packNo) {
    return PLAY_ROTATION[(Math.max(1, Number(packNo) || 1) - 1) % PLAY_ROTATION.length];
  }

  function getDataMeta() {
    return { count: masterWords.length, source: dataSource };
  }

  EngApp.data = {
    STAGE_DEFS: STAGE_DEFS,
    CHEST_DEFS: CHEST_DEFS,
    PACKS: [],
    cleanWord: cleanWord,
    loadMasterData: loadMasterData,
    syncCsvUrl: syncCsvUrl,
    parseMasterCsv: parseMasterCsv,
    getDataMeta: getDataMeta,
    getCurriculum: getCurriculum,
    setCurriculum: setCurriculum,
    getGroups: getGroups,
    getVisiblePacks: getVisiblePacks,
    getAllModePacks: getAllModePacks,
    getAllWords: getAllWords,
    getPackByNo: getPackByNo,
    getPackById: getPackById,
    findWordObj: findWordObj,
    getStickerUrl: getStickerUrl,
    getPlayNameForPack: getPlayNameForPack
  };
})(window);
