/* =========================================================
   js/core/speech.js · 통합 TTS 총괄 엔진 (인앱풀기 · 산/사막/포켓몬 던전 공용)
   1순위: Google Gemini Live TTS (단일 WebSocket · temperature: 0 · IndexedDB 영구 캐시)
   2순위: 기기 기본 Web Speech API (오프라인/키 없음/오류 시 한·영 자동 분할 폴백 · 16초 타임아웃)
   * 단일 텍스트 정규화 파이프라인: 도형/비교기호/빈칸/단위/시각/범위/중복 괄호/N·S극
   * 영어 문장 빈칸(_____/...) 무발화 앞·뒤 분할 + 550ms 무음 휴지
   * 영어 배속(음정 유지 WAV playbackRate) 및 실시간 오디오-시각 큐 싱크(speakSynced) 지원
   ========================================================= */
(function (global) {
  'use strict';
  const MathBank = (global.MathBank = global.MathBank || {});

  const LIVE_MODELS = ['gemini-3.8-live', 'gemini-2.5-flash-native-audio-preview-12-2025'];
  let liveModelIdx = 0;
  const LIVE_STORE_KEY = 'mathbank_live_tts_v1';
  const LEGACY_STORE_KEYS = ['mathbank2_live_tts_v1', 'mathbank1_live_tts_v1'];
  const SHARED_CONCEPT_STORE_KEY = 'gaenyeom_live_tts_v1';
  const SHARED_WORD_STORE_KEY = 'tent_reader_live_v3';
  const IDB_NAME = 'word_live_tts_cache_v1';
  const IDB_STORE = 'audio';
  const CACHE_KEY_PREFIX = 'v3|';
  const MAX_TURNS_BEFORE_REFRESH = 14;
  const MAX_MEM_CACHE_ITEMS = 160;
  const MAX_IDB_CACHE_ITEMS = 400;
  const IDB_PRUNE_EVERY_WRITES = 10;
  const IDB_TOUCH_INTERVAL_MS = 86400000;
  const BLANK_PAUSE_MS = 550;
  const LEADING_BLANK_PAUSE_MS = 300;
  const DEVICE_TIMEOUT_MAX_MS = 16000;
  const EARLY_CUTOFF_RETRY_SEC = 1.0;
  let idbCleanupScheduled = false;
  let idbWritesSincePrune = 0;

  const VOICES = {
    Aoede: { id: 'Aoede', label: '👩 여자 선생님 (Aoede)' },
    Puck: { id: 'Puck', label: '👨 남자 선생님 (Puck)' }
  };

  let enabled = true;
  let lastText = '';
  let englishRateProvider = null;

  let liveCfg = { apiKey: '', voice: 'Aoede', engine: 'auto', deviceVoice: '' };
  const statusListeners = [];
  const speakingListeners = new Set();
  let _speaking = false;

  let ws = null;
  let wsConnected = false;
  let wsSetupDone = false;
  let wsReadyQueue = [];
  let wsLastKey = '';
  let wsLastVoice = '';
  let outCtx = null;
  let outCtxWarmupBound = false;
  let playAt = 0;
  let activeSources = [];
  let activeHtmlAudio = null;
  let activeAudioUrl = '';
  let turnCount = 0;

  let speakToken = 0;
  let activeTurnToken = 0;
  let activeTurnKind = 'ko';
  let activeTurnSpoken = '';
  let activeTurnReq = null;
  let pendingTurns = 0;
  let discarding = false;
  let receivedAudio = false;
  let activeCacheKey = '';
  let currentTurnU8Chunks = [];
  let currentTurnTranscript = '';
  let currentTurnAudioSec = 0;
  let turnCompleteReceived = false;
  let pendingOnEnd = null;
  let pendingOnEndCalled = false;
  let connectWatchdog = null;
  let fallbackTimer = null;
  let deviceStartTimer = null;
  let seqPauseTimer = null;
  let seqToken = 0;

  let syncState = null;
  let syncInterval = null;

  const memCache = new Map();
  let idbPromise = null;

  /* ===================== 설정 · 상태 · 말하기 상태 ===================== */

  function loadLiveConfig() {
    try {
      const raw = global.localStorage && global.localStorage.getItem(LIVE_STORE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === 'object') {
          liveCfg.apiKey = String(parsed.apiKey || '').trim();
          liveCfg.voice = VOICES[parsed.voice] ? parsed.voice : 'Aoede';
          liveCfg.engine = parsed.engine === 'device' ? 'device' : 'auto';
          liveCfg.deviceVoice = typeof parsed.deviceVoice === 'string' ? parsed.deviceVoice.trim() : '';
        }
      }
    } catch (_) {}
  }

  function saveLiveConfig() {
    try {
      if (global.localStorage) {
        global.localStorage.setItem(LIVE_STORE_KEY, JSON.stringify(liveCfg));
      }
    } catch (_) {}
  }

  function readSharedWordApiKey() {
    const keys = LEGACY_STORE_KEYS.concat([SHARED_CONCEPT_STORE_KEY, SHARED_WORD_STORE_KEY]);
    for (let i = 0; i < keys.length; i++) {
      try {
        const raw = global.localStorage && global.localStorage.getItem(keys[i]);
        if (!raw) continue;
        const parsed = JSON.parse(raw);
        if (parsed && parsed.apiKey && String(parsed.apiKey).trim()) {
          return String(parsed.apiKey).trim();
        }
      } catch (_) {}
    }
    return '';
  }

  function getEffectiveApiKey() {
    if (liveCfg.apiKey && liveCfg.apiKey.trim()) return liveCfg.apiKey.trim();
    return readSharedWordApiKey();
  }

  function isUsingSharedKey() {
    return !(liveCfg.apiKey && liveCfg.apiKey.trim()) && !!readSharedWordApiKey();
  }

  function isOnline() {
    return typeof navigator === 'undefined' || navigator.onLine !== false;
  }

  function shouldUseLive() {
    return liveCfg.engine !== 'device' && !!getEffectiveApiKey() && typeof global.WebSocket === 'function' && isOnline();
  }

  function canUseLive() {
    return shouldUseLive();
  }

  function emitStatus() {
    const st = getStatus();
    statusListeners.forEach(function (cb) {
      try { cb(st); } catch (_) {}
    });
  }

  function getStatus() {
    const hasKey = !!getEffectiveApiKey();
    return {
      mode: shouldUseLive() ? 'live' : 'device',
      hasKey: hasKey,
      sharedKey: isUsingSharedKey(),
      connected: wsConnected && wsSetupDone,
      voice: liveCfg.voice,
      engine: liveCfg.engine,
      deviceVoice: liveCfg.deviceVoice
    };
  }

  function setSpeaking(flag) {
    const next = !!flag;
    if (_speaking === next) return;
    _speaking = next;
    speakingListeners.forEach(function (cb) {
      try { cb(next); } catch (_) {}
    });
  }

  function isSpeaking() {
    return _speaking;
  }

  function onSpeakingChange(cb) {
    if (typeof cb !== 'function') return function () {};
    speakingListeners.add(cb);
    return function () { speakingListeners.delete(cb); };
  }

  function setEnglishRateProvider(fn) {
    englishRateProvider = typeof fn === 'function' ? fn : null;
  }

  function getEnglishRate() {
    try {
      if (englishRateProvider) {
        const r = Number(englishRateProvider());
        if (Number.isFinite(r) && r >= 0.5 && r <= 1.0) return r;
      }
      const fn = global.WorldApp && global.WorldApp.state && global.WorldApp.state.getEnglishTtsRate;
      if (typeof fn === 'function') {
        const r2 = Number(fn());
        if (Number.isFinite(r2) && r2 >= 0.5 && r2 <= 1.0) return r2;
      }
    } catch (_) {}
    return 1.0;
  }

  /* ===================== 단일 텍스트 정규화 파이프라인 ===================== */

  const CIRCLED_NUM_MAP = {
    '①': '1번', '②': '2번', '③': '3번', '④': '4번', '⑤': '5번',
    '⑥': '6번', '⑦': '7번', '⑧': '8번', '⑨': '9번', '⑩': '10번'
  };

  function decodeAndStripHtml(text) {
    return String(text == null ? '' : text)
      .replace(/<br\s*\/?>/gi, ' ')
      .replace(/<\/?(?:b|strong|em|i|u|span|small|mark|sub|sup)\b[^>]*>/gi, '')
      .replace(/<\/?[a-zA-Z][^>]*>/g, ' ')
      .replace(/&nbsp;/gi, ' ')
      .replace(/&lt;/gi, '<')
      .replace(/&gt;/gi, '>')
      .replace(/&amp;/gi, '&')
      .replace(/&quot;/gi, '"')
      .replace(/&#39;|&apos;/gi, "'")
      .replace(/&times;/gi, '×')
      .replace(/&divide;/gi, '÷')
      .replace(/&minus;/gi, '−')
      .replace(/\{\{|\}\}/g, '')
      .replace(/《([^》]+)》/g, ' $1 ')
      .replace(/「([^」]+)」/g, ' $1 ')
      .replace(/『([^』]+)』/g, ' $1 ')
      .replace(/\[([^\]]+)\]/g, ' $1 ');
  }

  function stripHtml(html) {
    return decodeAndStripHtml(html).replace(/\s+/g, ' ').trim();
  }

  function cleanWordText(text) {
    return String(text == null ? '' : text)
      .replace(/\{\{|\}\}/g, '')
      .replace(/\([^)]*\)/g, '')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function replaceShapeWithSpacing(str, pattern, word) {
    return str.replace(pattern, function (match, offset, full) {
      const prev = offset > 0 ? full.charAt(offset - 1) : '';
      const next = offset + match.length < full.length ? full.charAt(offset + match.length) : '';
      const needLead = prev && /[0-9A-Za-z가-힣]/.test(prev);
      const needTrail = next && /[0-9A-Za-z+−×÷=<>≤≥≠]/.test(next);
      return (needLead ? ' ' : '') + word + (needTrail ? ' ' : '');
    });
  }

  function cleanForSpeech(text) {
    if (text == null || text === '') return '';
    let s = decodeAndStripHtml(text);

    // 1) 단독 비교 기호 빠른 처리 (예: 보기 '>', '=', '<')
    const rawTrim = s.trim();
    if (rawTrim === '>') return '크다';
    if (rawTrim === '=') return '같다';
    if (rawTrim === '<') return '작다';

    const hasHangul = /[가-힣]/.test(s);

    // 2) 빈칸 처리 (문장 속 괄호 빈칸 / 한글 문장 내 밑줄 빈칸)
    s = s
      .replace(/[(\（]\s*(?:_+|□+)\s*[)\）]/g, ' 빈칸 ')
      .replace(/[(\（]\s+[)\）]/g, ' 빈칸 ');
    if (hasHangul) {
      s = s.replace(/_{2,}/g, ' 빈칸 ');
      s = s.replace(/(^|\s)_+(?=\s|$|[.,!?])/g, '$1 빈칸 ');
    }

    // 3) 중복 병기 괄호 정리 (단위·O/X·한글 수읽기·자석 극)
    s = s
      .replace(/(킬로미터|밀리미터|센티미터|미터|킬로그램|밀리그램|그램|밀리리터|데시리터|리터|도)\s*[(\（]\s*\d*(?:\.\d+)?\s*(?:km|mm|cm|m|kg|mg|g|mL|ml|dL|dl|L|℃|°)\s*[)\）]/gi, '$1')
      .replace(/(맞다|틀리다|옳다|아니다|참|거짓|예|아니오)\s*[(\（]\s*[OXox○×]\s*[)\）]/g, '$1')
      .replace(/(\d[\d,]*)\s*[(\（]\s*[일이삼사오육칠팔구십백천만억조영공\s]+\s*[)\）]/g, '$1')
      .replace(/(?<![A-Za-z])N극/g, '엔극')
      .replace(/(?<![A-Za-z])S극/g, '에스극')
      .replace(/(?<![A-Za-z])O\s*[/,]\s*X(?![A-Za-z])/g, '오, 엑스')
      .replace(/[()（）]/g, ' ');

    // 4) 원문자 자모 · 단독 자모 · 원문자 숫자
    s = s
      .replace(/㉠/g, '기역')
      .replace(/㉡/g, '니은')
      .replace(/㉢/g, '디귿')
      .replace(/㉣/g, '리을')
      .replace(/㉤/g, '미음')
      .replace(/㉥/g, '비읍')
      .replace(/㉦/g, '시옷')
      .replace(/㉧/g, '이응')
      .replace(/(^|[\s(,:·])ㄱ(?=$|[\s),.:·?!가-힣])/g, '$1기역')
      .replace(/(^|[\s(,:·])ㄴ(?=$|[\s),.:·?!가-힣])/g, '$1니은')
      .replace(/(^|[\s(,:·])ㄷ(?=$|[\s),.:·?!가-힣])/g, '$1디귿')
      .replace(/(^|[\s(,:·])ㄹ(?=$|[\s),.:·?!가-힣])/g, '$1리을')
      .replace(/(^|[\s(,:·])ㅁ(?=$|[\s),.:·?!가-힣])/g, '$1미음')
      .replace(/(^|[\s(,:·])ㅂ(?=$|[\s),.:·?!가-힣])/g, '$1비읍')
      .replace(/(^|[\s(,:·])ㅅ(?=$|[\s),.:·?!가-힣])/g, '$1시옷')
      .replace(/(^|[\s(,:·])ㅇ(?=$|[\s),.:·?!가-힣])/g, '$1이응')
      .replace(/[①②③④⑤⑥⑦⑧⑨⑩]/g, function (ch, offset, full) {
        const next = offset + 1 < full.length ? full.charAt(offset + 1) : '';
        const word = CIRCLED_NUM_MAP[ch] || ch;
        return word + (next && /[0-9A-Za-z가-힣]/.test(next) ? ' ' : '');
      });

    // 5) 도형 기호 (★/☆가 이모지 제거 정규식에 지워지지 않도록 먼저 변환!)
    s = replaceShapeWithSpacing(s, /[□■]+/g, '네모');
    s = replaceShapeWithSpacing(s, /[△▲▽▼]+/g, '세모');
    s = replaceShapeWithSpacing(s, /[○●◎]+/g, '동그라미');
    s = replaceShapeWithSpacing(s, /[★☆]+/g, '별');
    s = replaceShapeWithSpacing(s, /[◇◆]+/g, '마름모');

    // 6) 이모지 제거 (도형 변환 이후 실행)
    s = s.replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\uFE0F]/gu, '');

    // 7) 시각 (예: 3:30 → 3시 30분, 9:00 → 9시)
    s = s.replace(/(\d{1,2})\s*:\s*(\d{2})(?!\d)/g, function (_, h, m) {
      const min = parseInt(m, 10);
      if (min === 0) return h + '시';
      return h + '시 ' + min + '분';
    });

    // 8) 단위 (숫자 뒤 단위 + 한글 문장 내 독립 단위 — 일반 영어 단어와 충돌 방지)
    s = s
      .replace(/(\d)\s*km(?![A-Za-z])/gi, '$1킬로미터')
      .replace(/(\d)\s*mm(?![A-Za-z])/gi, '$1밀리미터')
      .replace(/(\d)\s*cm(?![A-Za-z])/gi, '$1센티미터')
      .replace(/(\d)\s*mL(?![A-Za-z])/gi, '$1밀리리터')
      .replace(/(\d)\s*dL(?![A-Za-z])/gi, '$1데시리터')
      .replace(/(\d)\s*kg(?![A-Za-z])/gi, '$1킬로그램')
      .replace(/(\d)\s*mg(?![A-Za-z])/gi, '$1밀리그램')
      .replace(/(\d)\s*m(?![A-Za-z])/gi, '$1미터')
      .replace(/(\d)\s*g(?![A-Za-z])/gi, '$1그램')
      .replace(/(\d)\s*L(?![A-Za-z])/g, '$1리터')
      .replace(/(\d)\s*℃/g, '$1도')
      .replace(/(\d)\s*°/g, '$1도')
      .replace(/(\d)\s*%/g, '$1퍼센트');

    if (hasHangul) {
      s = s
        .replace(/(^|[\s,·])km(?=$|[\s.,!?가-힣])/gi, '$1킬로미터')
        .replace(/(^|[\s,·])mm(?=$|[\s.,!?가-힣])/gi, '$1밀리미터')
        .replace(/(^|[\s,·])cm(?=$|[\s.,!?가-힣])/gi, '$1센티미터')
        .replace(/(^|[\s,·])mL(?=$|[\s.,!?가-힣])/gi, '$1밀리리터')
        .replace(/(^|[\s,·])dL(?=$|[\s.,!?가-힣])/gi, '$1데시리터')
        .replace(/(^|[\s,·])kg(?=$|[\s.,!?가-힣])/gi, '$1킬로그램')
        .replace(/(^|[\s,·])mg(?=$|[\s.,!?가-힣])/gi, '$1밀리그램')
        .replace(/(^|[\s,·])m(?=[와과으은는이가을를도로])/g, '$1미터')
        .replace(/(^|[\s,·])g(?=[와과으은는이가을를도로])/g, '$1그램')
        .replace(/(^|[\s,·])L(?=[와과으은는이가을를도로])/g, '$1리터');
    }

    // 9) 비교 기호 나열 (단일 기호 치환보다 먼저!)
    s = s
      .replace(/>\s*,\s*=\s*,\s*</g, ' 크다, 같다, 작다 ')
      .replace(/<\s*,\s*=\s*,\s*>/g, ' 작다, 같다, 크다 ')
      .replace(/>\s*,\s*</g, ' 크다, 작다 ')
      .replace(/<\s*,\s*>/g, ' 작다, 크다 ');

    // 9.5) 분수 (대분수 → 가분수/진분수) 및 나눗셈 나머지 기호(…)
    s = s
      .replace(/(\d+)\s*([과와])\s*(\d+)\s*\/\s*(\d+)(?!\s*\/)/g, '$1$2 $4분의 $3')
      .replace(/(?<![\d.\/])(\d+)\s*\/\s*(\d+)(?![\d.\/])/g, '$2분의 $1')
      .replace(/(\d+)\s*…\s*(\d+)/g, '$1, 나머지 $2');

    // 10) 범위 · 사칙연산 · 부등호 · 화살표
    s = s
      .replace(/(\d+)\s*~\s*(\d+)/g, '$1에서 $2')
      .replace(/÷/g, ' 나누기 ')
      .replace(/×/g, ' 곱하기 ')
      .replace(/\+/g, ' 더하기 ')
      .replace(/−/g, ' 빼기 ')
      .replace(/(\d|네모|세모|동그라미|별|마름모)\s*-\s*(\d|네모|세모|동그라미|별|마름모)/g, '$1 빼기 $2')
      .replace(/≤/g, ' 이하 ')
      .replace(/≥/g, ' 이상 ')
      .replace(/≠/g, ' 같지 않다 ')
      .replace(/➜|→|⇒/g, ', ')
      .replace(/[↘↗↙↖]/g, ' ')
      .replace(/=/g, ' 는 ')
      .replace(/</g, ' 보다 작아요, ')
      .replace(/>/g, ' 보다 커요, ');

    return s
      .replace(/\s+,/g, ',')
      .replace(/,\s*,+/g, ',')
      .replace(/\s+\./g, '.')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function splitEnglishBlankParts(rawText) {
    const s = decodeAndStripHtml(rawText).replace(/\s+/g, ' ').trim();
    if (!s || /[가-힣]/.test(s) || !/[A-Za-z]/.test(s)) {
      return { hasBlank: false, leadingBlank: false, parts: [] };
    }
    const blankRe = /_{2,}|\.{3,}|…/g;
    if (!blankRe.test(s)) {
      return { hasBlank: false, leadingBlank: false, parts: [] };
    }
    const leadingBlank = /^\s*(?:_{2,}|\.{3,}|…)/.test(s);
    const parts = s
      .split(/_{2,}|\.{3,}|…/g)
      .map(function (p) { return p.replace(/\s+/g, ' ').trim(); })
      .filter(function (p) { return p && /[A-Za-z0-9]/.test(p); });
    return {
      hasBlank: parts.length > 0,
      leadingBlank: leadingBlank,
      parts: parts
    };
  }

  function splitMixedSegments(rawText) {
    const s = cleanForSpeech(rawText);
    if (!s) return [];
    const enWordRe = /[A-Za-z]+(?:['’\-][A-Za-z]+)*/g;
    const rawParts = [];
    let lastIdx = 0;
    let m;
    while ((m = enWordRe.exec(s)) !== null) {
      if (m.index > lastIdx) rawParts.push({ text: s.slice(lastIdx, m.index), isEnMatch: false });
      rawParts.push({ text: m[0], isEnMatch: true });
      lastIdx = m.index + m[0].length;
    }
    if (lastIdx < s.length) rawParts.push({ text: s.slice(lastIdx), isEnMatch: false });

    const segments = [];
    let pendingEn = '';
    let pendingPunct = '';

    const flushEn = function () {
      const t = (pendingEn + pendingPunct).replace(/\s+/g, ' ').trim();
      if (t) segments.push({ text: t, lang: 'en' });
      pendingEn = '';
      pendingPunct = '';
    };

    for (let i = 0; i < rawParts.length; i++) {
      const part = rawParts[i];
      if (part.isEnMatch) {
        if (pendingEn) {
          const sep = pendingPunct.replace(/['"”’]/g, ' ');
          pendingEn = pendingEn + (sep || ' ') + part.text;
          pendingPunct = '';
        } else {
          pendingEn = part.text;
          pendingPunct = '';
        }
        continue;
      }

      const gap = part.text;
      const hasHangulOrMath = /[가-힣ㄱ-ㅎㅏ-ㅣ+×÷=<>%‰°]/.test(gap);
      const hasAnyContent = /[가-힣ㄱ-ㅎㅏ-ㅣ0-9+×÷=<>%‰°]/.test(gap);

      if (!hasAnyContent) {
        if (pendingEn) pendingPunct += gap;
        continue;
      }
      if (pendingEn && !hasHangulOrMath) {
        pendingPunct += gap;
        continue;
      }
      if (pendingEn) {
        const leadPunct = gap.match(/^(['"”’.,!?]+)\s*/);
        if (leadPunct) {
          pendingPunct += leadPunct[1].replace(/['"”’]/g, '');
          flushEn();
          const rest = gap.slice(leadPunct[0].length).trim();
          if (rest) segments.push({ text: rest, lang: 'ko' });
        } else {
          flushEn();
          const cleanedGap = gap.trim();
          if (cleanedGap) segments.push({ text: cleanedGap, lang: 'ko' });
        }
      } else {
        const cleanedGap = gap.trim();
        if (cleanedGap) segments.push({ text: cleanedGap, lang: 'ko' });
      }
    }
    if (pendingEn) flushEn();
    return segments;
  }

  function detectKind(text, hintKind) {
    if (hintKind === 'ko' || hintKind === 'en' || hintKind === 'mixed') return hintKind;
    const hasKo = /[가-힣ㄱ-ㅎㅏ-ㅣ]/.test(text);
    const hasEn = /[A-Za-z]/.test(text);
    if (hasKo && hasEn) return 'mixed';
    if (!hasKo && hasEn) return 'en';
    return 'ko';
  }

  function stripChoiceText(choiceText) {
    if (choiceText == null) return '';
    return decodeAndStripHtml(choiceText)
      .replace(/^\s*[①②③④⑤⑥⑦⑧⑨⑩]\s*/, '')
      .replace(/^\s*\(\d+\)\s*/, '')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function shouldSpeakChoice(choiceText) {
    const raw = stripChoiceText(choiceText);
    if (!raw) return false;
    if (/^[0-9\s.,+\-−×÷=<>≤≥()\[\]]+$/.test(raw)) return false;
    return /[가-힣ㄱ-ㅎㅏ-ㅣ㉠-㉭A-Za-z]/.test(raw);
  }

  function prepareChoiceForSpeech(choiceText) {
    if (!shouldSpeakChoice(choiceText)) return '';
    return cleanForSpeech(stripChoiceText(choiceText));
  }

  function getPromptSpeechText(q) {
    if (!q || typeof q !== 'object') return '';
    const promptTxt = stripHtml(q.prompt);
    const speechTxt = q.speechText ? stripHtml(q.speechText) : '';
    return speechTxt || promptTxt;
  }

  /* ===================== IndexedDB · 메모리 영구 오디오 캐시 ===================== */

  function pruneIdbCache(db, removeLegacyV1) {
    if (!db) return;
    try {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      const store = tx.objectStore(IDB_STORE);

      const pruneExcess = function () {
        const countReq = store.count();
        countReq.onsuccess = function () {
          const total = Number(countReq.result) || 0;
          const toDelete = total - MAX_IDB_CACHE_ITEMS;
          if (toDelete <= 0) return;
          let deleted = 0;
          let idx;
          try { idx = store.index('ts'); } catch (_) { idx = null; }
          const cursorReq = idx ? idx.openCursor() : store.openCursor();
          cursorReq.onsuccess = function () {
            const cursor = cursorReq.result;
            if (!cursor || deleted >= toDelete) return;
            try { cursor.delete(); } catch (_) {}
            deleted++;
            if (deleted < toDelete) cursor.continue();
          };
        };
      };

      if (removeLegacyV1 && typeof store.getAllKeys === 'function') {
        const keysReq = store.getAllKeys();
        keysReq.onsuccess = function () {
          const keys = keysReq.result || [];
          for (let i = 0; i < keys.length; i++) {
            if (typeof keys[i] === 'string' && (keys[i].indexOf('v1|') === 0 || keys[i].indexOf('v2|') === 0)) {
              try { store.delete(keys[i]); } catch (_) {}
            }
          }
          pruneExcess();
        };
        keysReq.onerror = pruneExcess;
      } else {
        pruneExcess();
      }
    } catch (_) {}
  }

  function openIdb() {
    if (idbPromise) return idbPromise;
    idbPromise = new Promise(function (resolve, reject) {
      if (typeof indexedDB === 'undefined' || !indexedDB) {
        reject(new Error('no-idb'));
        return;
      }
      const req = indexedDB.open(IDB_NAME, 1);
      req.onupgradeneeded = function () {
        if (!req.result.objectStoreNames.contains(IDB_STORE)) {
          const st = req.result.createObjectStore(IDB_STORE, { keyPath: 'key' });
          st.createIndex('ts', 'ts', { unique: false });
        }
      };
      req.onsuccess = function () {
        const db = req.result;
        if (!idbCleanupScheduled) {
          idbCleanupScheduled = true;
          setTimeout(function () { pruneIdbCache(db, true); }, 1500);
        }
        resolve(db);
      };
      req.onerror = function () { reject(req.error); };
    }).catch(function () { return null; });
    return idbPromise;
  }

  function setMemCache(key, entry) {
    if (memCache.has(key)) memCache.delete(key);
    else if (memCache.size >= MAX_MEM_CACHE_ITEMS) {
      const firstKey = memCache.keys().next().value;
      memCache.delete(firstKey);
    }
    memCache.set(key, entry);
  }

  function deleteIdbCached(key) {
    if (!key) return;
    memCache.delete(key);
    openIdb().then(function (db) {
      if (!db) return;
      try {
        db.transaction(IDB_STORE, 'readwrite').objectStore(IDB_STORE).delete(key);
      } catch (_) {}
    });
  }

  /* ===================== 오디오 완결성 3중 검증 게이트 ===================== */

  const DIGIT_KO_ENDINGS = {
    '0': /(?:0|영|공|십|백|천|만)$/,
    '1': /(?:1|일|하나|한)$/,
    '2': /(?:2|이|둘|두)$/,
    '3': /(?:3|삼|셋|세)$/,
    '4': /(?:4|사|넷|네)$/,
    '5': /(?:5|오|다섯)$/,
    '6': /(?:6|육|여섯)$/,
    '7': /(?:7|칠|일곱)$/,
    '8': /(?:8|팔|여덟)$/,
    '9': /(?:9|구|아홉)$/
  };

  function normalizeForCompleteness(str) {
    return String(str == null ? '' : str)
      .toLowerCase()
      .replace(/[^0-9a-z가-힣]/g, '');
  }

  function validateAudioDuration(spoken, totalSec, kind) {
    if (!totalSec || !Number.isFinite(totalSec) || totalSec <= 0) return false;
    const norm = normalizeForCompleteness(spoken);
    if (!norm) return totalSec >= 0.15;
    if (norm.length <= 2) return totalSec >= 0.18;
    if (kind === 'en') {
      if (norm.length >= 6) return totalSec >= Math.max(0.30, norm.length * 0.032);
      return totalSec >= 0.22;
    }
    if (norm.length >= 4) return totalSec >= Math.max(0.35, norm.length * 0.055);
    return totalSec >= 0.24;
  }

  function validateAudioCompleteness(spoken, totalSec, transcript, kind) {
    // 1) 최소 재생시간 검증
    if (!validateAudioDuration(spoken, totalSec, kind)) return false;

    const normSpoken = normalizeForCompleteness(spoken);
    const normTrans = normalizeForCompleteness(transcript);
    if (!normSpoken || !normTrans) return true;

    // 2) 전사 커버리지 검증 (10자 이상 60% 미만, 4자 이상 45% 미만 차단)
    if (normSpoken.length >= 10 && normTrans.length < normSpoken.length * 0.60) {
      return false;
    }
    if (normSpoken.length >= 4 && normTrans.length < normSpoken.length * 0.45) {
      return false;
    }

    // 3) 엄격 끝맺음 일치 검증 (3자 이상)
    if (normSpoken.length >= 3) {
      const lastChar = normSpoken.charAt(normSpoken.length - 1);
      const transTail4 = normTrans.slice(-4);
      const transTail5 = normTrans.slice(-5);

      if (/[가-힣]/.test(lastChar)) {
        const spTail2 = normSpoken.slice(-2);
        const normSpTail = spTail2.replace(/예요$/, '에요');
        const normTrTail = transTail4.replace(/예요/g, '에요');
        if (normTrTail.indexOf(normSpTail) === -1) {
          // '이에요'/'예요' 등 어미 축약 변형 허용, 그 외 끝 음절 누락 차단
          const altMatch = /이에요$/.test(normSpoken) && /예요$/.test(normTrans);
          if (!altMatch) return false;
        }
      } else if (/\d/.test(lastChar)) {
        const re = DIGIT_KO_ENDINGS[lastChar];
        if (re && !re.test(transTail4)) return false;
      } else if (/[a-z]/.test(lastChar)) {
        const enTail = normSpoken.slice(-2);
        if (transTail5.indexOf(enTail) === -1) return false;
      }
    }

    return true;
  }

  function getIdbCached(key) {
    return openIdb().then(function (db) {
      if (!db) return null;
      return new Promise(function (resolve) {
        try {
          const req = db.transaction(IDB_STORE, 'readonly').objectStore(IDB_STORE).get(key);
          req.onsuccess = function () {
            const rec = req.result;
            if (rec && rec.pcm) {
              const b = rec.pcm instanceof Uint8Array ? rec.pcm : new Uint8Array(rec.pcm);
              if (b.byteLength > 0) {
                const now = Date.now();
                if (typeof rec.ts !== 'number' || (now - rec.ts) > IDB_TOUCH_INTERVAL_MS) {
                  try {
                    db.transaction(IDB_STORE, 'readwrite').objectStore(IDB_STORE).put({ key: key, pcm: rec.pcm, ts: now });
                  } catch (_) {}
                }
                resolve({ pcm: b, totalSec: (b.byteLength >> 1) / 24000, cueOffsets: null });
                return;
              }
            }
            resolve(null);
          };
          req.onerror = function () { resolve(null); };
        } catch (_) {
          resolve(null);
        }
      });
    });
  }

  function saveIdbCached(key, pcmBytes) {
    if (!pcmBytes || pcmBytes.byteLength < 160) return;
    openIdb().then(function (db) {
      if (!db) return;
      try {
        const tx = db.transaction(IDB_STORE, 'readwrite');
        tx.objectStore(IDB_STORE).put({ key: key, pcm: pcmBytes.buffer.slice(pcmBytes.byteOffset, pcmBytes.byteOffset + pcmBytes.byteLength), ts: Date.now() });
        idbWritesSincePrune++;
        if (idbWritesSincePrune >= IDB_PRUNE_EVERY_WRITES) {
          idbWritesSincePrune = 0;
          pruneIdbCache(db, false);
        }
      } catch (_) {}
    });
  }

  function concatU8(chunks) {
    let total = 0;
    for (let i = 0; i < chunks.length; i++) total += chunks[i].byteLength;
    const out = new Uint8Array(total);
    let off = 0;
    for (let i = 0; i < chunks.length; i++) {
      out.set(chunks[i], off);
      off += chunks[i].byteLength;
    }
    return out;
  }

  function b64ToU8(b64) {
    const bin = atob(b64);
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }

  function pcmToF32(bytes) {
    const len = bytes.byteLength >> 1;
    const f32 = new Float32Array(len);
    const dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    for (let i = 0; i < len; i++) f32[i] = dv.getInt16(i * 2, true) / 32768;
    return f32;
  }

  function pcmToWavBlob(pcmBytes, sampleRate) {
    const sr = sampleRate || 24000;
    const dataLen = pcmBytes.byteLength;
    const buf = new ArrayBuffer(44 + dataLen);
    const dv = new DataView(buf);
    const writeStr = function (off, str) {
      for (let i = 0; i < str.length; i++) dv.setUint8(off + i, str.charCodeAt(i));
    };
    writeStr(0, 'RIFF');
    dv.setUint32(4, 36 + dataLen, true);
    writeStr(8, 'WAVE');
    writeStr(12, 'fmt ');
    dv.setUint32(16, 16, true);
    dv.setUint16(20, 1, true);
    dv.setUint16(22, 1, true);
    dv.setUint32(24, sr, true);
    dv.setUint32(28, sr * 2, true);
    dv.setUint16(32, 2, true);
    dv.setUint16(34, 16, true);
    writeStr(36, 'data');
    dv.setUint32(40, dataLen, true);
    new Uint8Array(buf, 44).set(pcmBytes);
    return new Blob([buf], { type: 'audio/wav' });
  }

  /* ===================== 오디오 재생 · 정지 · 싱크 ===================== */

  let outCtxResumePromise = null;
  let pendingScheduleCount = 0;

  function ensureOutCtx() {
    if (!outCtx) {
      const Ctx = global.AudioContext || global.webkitAudioContext;
      if (Ctx) outCtx = new Ctx();
    }
    if (outCtx && (outCtx.state === 'suspended' || outCtx.state === 'interrupted')) {
      try { outCtx.resume(); } catch (_) {}
    }
    return outCtx;
  }

  function ensureOutCtxRunning(ctx) {
    if (!ctx || ctx.state === 'running') return null;
    if (ctx.state === 'suspended' || ctx.state === 'interrupted') {
      if (!outCtxResumePromise) {
        outCtxResumePromise = Promise.race([
          Promise.resolve().then(function () { return ctx.resume(); }).catch(function () {}),
          new Promise(function (resolve) { setTimeout(resolve, 180); })
        ]).then(function () {
          outCtxResumePromise = null;
        });
      }
      return outCtxResumePromise;
    }
    return null;
  }

  function bindAudioWarmup() {
    if (outCtxWarmupBound || typeof global.addEventListener !== 'function') return;
    outCtxWarmupBound = true;
    const unlock = function () {
      try {
        const ctx = ensureOutCtx();
        if (ctx && ctx.state === 'running') {
          global.removeEventListener('pointerdown', unlock, true);
          global.removeEventListener('touchstart', unlock, true);
          global.removeEventListener('keydown', unlock, true);
        }
      } catch (_) {}
    };
    try {
      global.addEventListener('pointerdown', unlock, { capture: true, passive: true });
      global.addEventListener('touchstart', unlock, { capture: true, passive: true });
      global.addEventListener('keydown', unlock, { capture: true, passive: true });
    } catch (_) {
      try {
        global.addEventListener('pointerdown', unlock, true);
        global.addEventListener('touchstart', unlock, true);
      } catch (__) {}
    }
  }

  function clearSyncLoop() {
    if (syncInterval) {
      clearInterval(syncInterval);
      syncInterval = null;
    }
    syncState = null;
  }

  function clearFallbackTimer() {
    if (fallbackTimer) {
      clearTimeout(fallbackTimer);
      fallbackTimer = null;
    }
  }

  function clearDeviceStartTimer() {
    if (deviceStartTimer) {
      clearTimeout(deviceStartTimer);
      deviceStartTimer = null;
    }
  }

  function clearSeqPauseTimer() {
    if (seqPauseTimer) {
      clearTimeout(seqPauseTimer);
      seqPauseTimer = null;
    }
  }

  function firePendingOnEnd(token, keepSpeakingFlag) {
    if (token !== speakToken || pendingOnEndCalled) return;
    pendingOnEndCalled = true;
    clearSyncLoop();
    if (!keepSpeakingFlag) setSpeaking(false);
    if (pendingOnEnd) {
      const cb = pendingOnEnd;
      pendingOnEnd = null;
      try { cb(); } catch (_) {}
    }
  }

  function stopAudioOnly() {
    clearFallbackTimer();
    clearDeviceStartTimer();
    clearSyncLoop();
    pendingScheduleCount = 0;
    activeSources.forEach(function (s) {
      try { s.onended = null; s.stop(); } catch (_) {}
    });
    activeSources = [];
    if (activeHtmlAudio) {
      try {
        activeHtmlAudio.onended = null;
        activeHtmlAudio.onerror = null;
        activeHtmlAudio.pause();
        activeHtmlAudio.src = '';
      } catch (_) {}
      activeHtmlAudio = null;
    }
    if (activeAudioUrl) {
      try { URL.revokeObjectURL(activeAudioUrl); } catch (_) {}
      activeAudioUrl = '';
    }
    if (outCtx) playAt = outCtx.currentTime;
    try {
      const synth = global.speechSynthesis;
      if (synth && (synth.speaking || synth.pending)) {
        synth.cancel();
      }
    } catch (_) {}
  }

  function closeLiveSocket() {
    clearTimeout(connectWatchdog);
    connectWatchdog = null;
    const s = ws;
    ws = null;
    wsConnected = false;
    wsSetupDone = false;
    wsReadyQueue = [];
    pendingTurns = 0;
    discarding = false;
    activeTurnReq = null;
    activeTurnSpoken = '';
    currentTurnTranscript = '';
    currentTurnAudioSec = 0;
    turnCount = 0;
    if (s) {
      try { s.onopen = s.onmessage = s.onerror = s.onclose = null; s.close(1000); } catch (_) {}
    }
    emitStatus();
  }

  function buildCuePlan(cues, opts) {
    const cleanedParts = cues.map(function (c) { return cleanForSpeech(c.text || ''); });
    const fullSpoken = cleanedParts.join(' ');
    const lengths = cleanedParts.map(function (s) { return Math.max(1, s.replace(/\s+/g, '').length); });
    const totalLen = lengths.reduce(function (a, b) { return a + b; }, 0) || 1;
    const ratios = [];
    const charStarts = [];
    let accLen = 0;
    let accChars = 0;
    for (let i = 0; i < cues.length; i++) {
      ratios.push(accLen / totalLen);
      charStarts.push(accChars);
      accLen += lengths[i];
      accChars += cleanedParts[i].length + 1;
    }
    return {
      cues: cues,
      fullSpoken: fullSpoken,
      totalLen: totalLen,
      ratios: ratios,
      charStarts: charStarts,
      onStart: opts && opts.onStart,
      onCue: opts && opts.onCue
    };
  }

  function startLiveSyncLoop(token, plan, cachedOffsets, cachedTotalSec) {
    clearSyncLoop();
    if (!plan || !plan.cues.length) return;
    syncState = {
      token: token,
      plan: plan,
      started: false,
      audioStartTime: -1,
      lastChunkStartAt: -1,
      totalBufferedSec: cachedTotalSec || 0,
      firedIdx: -1,
      lastFiredAt: -1,
      transcript: '',
      lastMatchPos: 0,
      matchCharPos: plan.cues.map(function (_, i) { return i === 0 ? 0 : -1; }),
      matchedOffsets: cachedOffsets ? cachedOffsets.slice() : plan.cues.map(function (_, i) { return i === 0 ? 0 : -1; }),
      recordedOffsets: plan.cues.map(function (_, i) { return i === 0 ? 0 : -1; }),
      isCached: !!cachedOffsets
    };

    syncInterval = setInterval(function () {
      const st = syncState;
      if (!st || st.token !== speakToken) {
        clearSyncLoop();
        return;
      }
      if (st.audioStartTime < 0 || !outCtx) return;
      const elapsed = outCtx.currentTime - st.audioStartTime;
      if (elapsed < -0.02) return;

      if (!st.started) {
        st.started = true;
        if (st.plan.onStart) {
          try { st.plan.onStart(); } catch (_) {}
        }
      }

      const n = st.plan.cues.length;
      if (st.firedIdx + 1 >= n) return;

      const MIN_DWELL_SEC = 0.52;
      if (st.firedIdx >= 0 && (elapsed - st.lastFiredAt) < MIN_DWELL_SEC) return;

      const nextIdx = st.firedIdx + 1;
      const estTotal = turnCompleteReceived && st.totalBufferedSec > 0
        ? st.totalBufferedSec
        : Math.max(st.totalBufferedSec, st.plan.totalLen * 0.145 + 0.35);

      const exactAt = st.matchedOffsets[nextIdx];
      let shouldFire = false;
      if (nextIdx === 0) {
        shouldFire = true;
      } else if (exactAt >= 0) {
        shouldFire = elapsed >= exactAt;
      } else {
        const ratioAt = st.plan.ratios[nextIdx] * estTotal + (st.isCached ? 0 : 0.12);
        shouldFire = elapsed >= ratioAt;
      }

      if (shouldFire) {
        st.firedIdx = nextIdx;
        st.lastFiredAt = elapsed;
        if (st.recordedOffsets[nextIdx] < 0) {
          st.recordedOffsets[nextIdx] = Math.max(0, elapsed);
        }
        if (st.plan.onCue) {
          try { st.plan.onCue(nextIdx); } catch (_) {}
        }
      }
    }, 45);
  }

  function recalcMatchedOffsets(st, totalSec) {
    if (!st || !totalSec || totalSec <= 0) return;
    const normLen = Math.max(1, st.transcript.replace(/\s+/g, '').length);
    const cues = st.plan.cues;
    let prevTime = 0;
    for (let i = 1; i < cues.length; i++) {
      let t = -1;
      if (st.matchCharPos[i] > 0) {
        t = (st.matchCharPos[i] / normLen) * totalSec;
      } else if (turnCompleteReceived) {
        t = st.plan.ratios[i] * totalSec;
      }
      if (t >= 0) {
        const minNext = prevTime + 0.55;
        const maxAllowed = Math.max(minNext, totalSec - (cues.length - i) * 0.45);
        t = Math.min(maxAllowed, Math.max(minNext, t));
        st.matchedOffsets[i] = t;
        prevTime = t;
      } else {
        prevTime = Math.max(prevTime + 0.55, st.plan.ratios[i] * totalSec);
      }
    }
  }

  function processTranscriptionForCues(deltaText) {
    const st = syncState;
    if (!st || st.token !== speakToken || !deltaText) return;
    st.transcript += deltaText;
    const norm = st.transcript.replace(/\s+/g, '');
    const cues = st.plan.cues;

    for (let i = 1; i < cues.length; i++) {
      if (st.matchCharPos[i] >= 0) continue;
      const rawMatch = cues[i].match;
      const keys = Array.isArray(rawMatch) ? rawMatch : (rawMatch ? [rawMatch] : []);
      for (let k = 0; k < keys.length; k++) {
        const kw = String(keys[k]).replace(/\s+/g, '');
        if (!kw) continue;
        const pos = norm.indexOf(kw, st.lastMatchPos);
        if (pos !== -1) {
          st.matchCharPos[i] = pos;
          st.lastMatchPos = pos + kw.length;
          break;
        }
      }
    }

    const estTotal = Math.max(st.totalBufferedSec, st.plan.totalLen * 0.145 + 0.35);
    recalcMatchedOffsets(st, estTotal);
  }

  function scheduleFloat32Chunk(f32, token, isCached, keepSpeakingFlag) {
    const ctx = ensureOutCtx();
    if (!ctx || !f32 || !f32.length) return;

    const doSchedule = function () {
      if (token !== speakToken) return;
      const buf = ctx.createBuffer(1, f32.length, 24000);
      buf.getChannelData(0).set(f32);
      const src = ctx.createBufferSource();
      src.buffer = buf;
      src.connect(ctx.destination);
      const now = ctx.currentTime;
      if (playAt < now + 0.008) playAt = now + (isCached ? 0.015 : 0.035);
      const startAt = playAt;
      src.start(startAt);
      playAt += buf.duration;

      if (syncState && syncState.token === token) {
        if (syncState.audioStartTime < 0) syncState.audioStartTime = startAt;
        syncState.lastChunkStartAt = startAt;
        syncState.totalBufferedSec = Math.max(syncState.totalBufferedSec, playAt - syncState.audioStartTime);
      }

      activeSources.push(src);
      src.onended = function () {
        activeSources = activeSources.filter(function (x) { return x !== src; });
        if (!activeSources.length && !pendingScheduleCount && turnCompleteReceived && token === speakToken) {
          firePendingOnEnd(token, keepSpeakingFlag);
          if (turnCount >= MAX_TURNS_BEFORE_REFRESH && wsConnected) {
            closeLiveSocket();
          }
        }
      };
    };

    const rp = ensureOutCtxRunning(ctx);
    if (rp) {
      pendingScheduleCount++;
      rp.then(function () {
        pendingScheduleCount = Math.max(0, pendingScheduleCount - 1);
        doSchedule();
      });
    } else {
      doSchedule();
    }
  }

  function playPcmPitchPreserved(pcmBytes, token, rate, keepSpeakingFlag) {
    if (token !== speakToken || !pcmBytes || !pcmBytes.byteLength) {
      firePendingOnEnd(token, keepSpeakingFlag);
      return;
    }
    const r = Math.max(0.5, Math.min(1.0, Number(rate) || 1.0));
    try {
      const blob = pcmToWavBlob(pcmBytes, 24000);
      const url = URL.createObjectURL(blob);
      const audio = new Audio(url);
      audio.preservesPitch = true;
      audio.mozPreservesPitch = true;
      audio.webkitPreservesPitch = true;
      audio.playbackRate = r;
      activeHtmlAudio = audio;
      activeAudioUrl = url;
      const done = function () {
        if (activeHtmlAudio === audio) activeHtmlAudio = null;
        if (activeAudioUrl === url) {
          try { URL.revokeObjectURL(url); } catch (_) {}
          activeAudioUrl = '';
        }
        if (token === speakToken) firePendingOnEnd(token, keepSpeakingFlag);
      };
      audio.onended = done;
      audio.onerror = done;
      audio.play().catch(done);
    } catch (_) {
      firePendingOnEnd(token, keepSpeakingFlag);
    }
  }

  function playCachedEntry(entry, token, kind, plan, onEnd, keepSpeakingFlag) {
    stopAudioOnly();
    pendingOnEnd = onEnd || null;
    pendingOnEndCalled = false;
    turnCompleteReceived = true;
    if (!entry || !entry.pcm || !entry.pcm.byteLength) {
      firePendingOnEnd(token, keepSpeakingFlag);
      return;
    }
    const rate = kind === 'en' ? getEnglishRate() : 1.0;
    if (kind === 'en' && rate < 0.99 && !plan) {
      playPcmPitchPreserved(entry.pcm, token, rate, keepSpeakingFlag);
      return;
    }
    const ctx = ensureOutCtx();
    if (!ctx) {
      firePendingOnEnd(token, keepSpeakingFlag);
      return;
    }
    if (plan) {
      startLiveSyncLoop(token, plan, entry.cueOffsets, entry.totalSec);
    }
    playAt = ctx.currentTime;
    scheduleFloat32Chunk(pcmToF32(entry.pcm), token, true, keepSpeakingFlag);
  }

  /* ===================== Gemini Live WebSocket (단일 연결) ===================== */

  function buildSystemInstruction() {
    return (
      '너는 입력된 텍스트를 소리 내어 읽는 순수 TTS 낭독기다. ' +
      '절대 대화하거나, 인사하거나, 질문에 대답하거나, 수학 문제를 풀거나, 힌트·해설을 덧붙이지 마라. ' +
      '오직 <read>와 </read> 태그 안에 적힌 문장만 토씨 하나 바꾸거나 빼거나 덧붙이지 말고 글자 그대로 또렷하게 읽고 즉시 멈춰라. ' +
      'MODE:ko 일 때는 따뜻하고 또렷한 한국어 초등 선생님 목소리로 자연스럽게 읽어라. ' +
      'MODE:en 일 때는 초등학생이 듣기 좋은 속도와 정확한 미국 원어민 영어 발음으로 자연스럽게 읽어라. ' +
      'MODE:mixed 일 때는 한국어 부분은 자연스러운 한국어로, 영어 단어·문장은 정확한 미국 원어민 영어 발음으로 한 호흡에 매끄럽게 이어 읽어라.'
    );
  }

  function wsUrl(key) {
    return 'wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContent?key=' + encodeURIComponent(key);
  }

  function failLiveQueue(queuedList) {
    const list = Array.isArray(queuedList) ? queuedList : [];
    for (let i = 0; i < list.length; i++) {
      const item = list[i];
      if (item && item.token === speakToken && typeof item.onFail === 'function') {
        item.onFail();
        return;
      }
    }
  }

  function handleMidStreamDisconnect(req, playedSec, wasComplete) {
    if (!req || req.token !== speakToken || wasComplete) return;
    clearFallbackTimer();
    // 극초반(1초 미만) 끊김만 1회 재시도/기기 폴백, 이미 상당 부분 들렸다면 어색한 재시작 없이 종료(캐시 미저장)
    if (!receivedAudio || playedSec < EARLY_CUTOFF_RETRY_SEC) {
      req.onFail();
      return;
    }
    turnCompleteReceived = true;
    if (!activeSources.length && !pendingScheduleCount) {
      firePendingOnEnd(req.token, req.keepSpeaking);
    }
  }

  function handleLiveMessage(msg) {
    if (msg.error) {
      const req = activeTurnReq;
      const playedSec = currentTurnAudioSec;
      const wasComplete = turnCompleteReceived;
      closeLiveSocket();
      handleMidStreamDisconnect(req, playedSec, wasComplete);
      return;
    }

    if (msg.setupComplete) {
      clearTimeout(connectWatchdog);
      connectWatchdog = null;
      wsSetupDone = true;
      emitStatus();
      const q = wsReadyQueue.slice();
      wsReadyQueue = [];
      q.forEach(function (item) {
        if (item && item.token === speakToken && typeof item.onReady === 'function') {
          item.onReady();
        }
      });
      return;
    }

    const sc = msg.serverContent;
    if (!sc) return;

    if (sc.interrupted) {
      if (pendingTurns > 0) pendingTurns--;
      return;
    }

    if (discarding || pendingTurns > 1) {
      if (sc.turnComplete) {
        pendingTurns = Math.max(0, pendingTurns - 1);
        if (pendingTurns === 0) discarding = false;
      }
      return;
    }

    const isCurrent = activeTurnToken === speakToken;

    if (isCurrent && sc.outputTranscription && sc.outputTranscription.text) {
      currentTurnTranscript += sc.outputTranscription.text;
      processTranscriptionForCues(sc.outputTranscription.text);
    }

    const parts = (sc.modelTurn && sc.modelTurn.parts) || [];
    const playRate = (activeTurnKind === 'en') ? getEnglishRate() : 1.0;
    const deferForPitch = activeTurnKind === 'en' && playRate < 0.99 && !(syncState && syncState.token === activeTurnToken);

    for (let i = 0; i < parts.length; i++) {
      const part = parts[i];
      if (part.inlineData && String(part.inlineData.mimeType || '').indexOf('audio/pcm') === 0 && part.inlineData.data) {
        receivedAudio = true;
        clearFallbackTimer();
        if (isCurrent) {
          const bytes = b64ToU8(part.inlineData.data);
          currentTurnAudioSec += (bytes.byteLength >> 1) / 24000;
          if (activeCacheKey || deferForPitch) currentTurnU8Chunks.push(bytes);
          if (!deferForPitch) {
            scheduleFloat32Chunk(pcmToF32(bytes), activeTurnToken, false, activeTurnReq && activeTurnReq.keepSpeaking);
          }
        }
      }
    }

    if (sc.turnComplete) {
      pendingTurns = Math.max(0, pendingTurns - 1);
      turnCount++;
      const fReq = activeTurnReq;
      const had = receivedAudio;
      const fToken = activeTurnToken;
      const fKind = activeTurnKind;
      const fSpoken = activeTurnSpoken;
      const fCacheKey = activeCacheKey;
      const fTranscript = currentTurnTranscript;
      const fChunks = currentTurnU8Chunks.slice();
      activeTurnReq = null;
      activeTurnSpoken = '';
      activeCacheKey = '';
      currentTurnU8Chunks = [];
      currentTurnTranscript = '';
      currentTurnAudioSec = 0;

      if (isCurrent) {
        turnCompleteReceived = true;
        const merged = fChunks.length ? concatU8(fChunks) : null;
        if (fCacheKey && merged && merged.byteLength > 0) {
          const totalSec = (merged.byteLength >> 1) / 24000;
          if (validateAudioCompleteness(fSpoken, totalSec, fTranscript, fKind)) {
            let savedOffsets = null;
            if (syncState && syncState.token === fToken) {
              syncState.totalBufferedSec = totalSec;
              recalcMatchedOffsets(syncState, totalSec);
              savedOffsets = syncState.matchedOffsets.map(function (v, idx) {
                if (idx === 0) return 0;
                if (v >= 0) return v;
                return syncState.plan.ratios[idx] * totalSec;
              });
            }
            setMemCache(fCacheKey, { pcm: merged, totalSec: totalSec, cueOffsets: savedOffsets });
            saveIdbCached(fCacheKey, merged);
          }
        }
        clearFallbackTimer();
        if (!had && fReq) {
          fReq.onFail();
        } else if (deferForPitch && merged && merged.byteLength > 0) {
          playPcmPitchPreserved(merged, fToken, playRate, fReq && fReq.keepSpeaking);
        } else if (!activeSources.length && !pendingScheduleCount) {
          firePendingOnEnd(fToken, fReq && fReq.keepSpeaking);
          if (turnCount >= MAX_TURNS_BEFORE_REFRESH && wsConnected) {
            closeLiveSocket();
          }
        }
      }
    }
  }

  function ensureLiveSocket(token, onReady, onFail) {
    const key = getEffectiveApiKey();
    if (!key) {
      if (onFail) onFail();
      return;
    }
    if (ws && (wsLastKey !== key || wsLastVoice !== liveCfg.voice)) {
      closeLiveSocket();
      if (wsLastKey !== key) liveModelIdx = 0;
    }
    if (ws && wsConnected && wsSetupDone && ws.readyState === WebSocket.OPEN) {
      onReady();
      return;
    }
    // 이전 토큰의 만료된 대기 항목 정리 후 현재 토큰 등록
    wsReadyQueue = wsReadyQueue.filter(function (it) { return it && it.token === speakToken; });
    wsReadyQueue.push({ token: token, onReady: onReady, onFail: onFail });
    if (ws && (ws.readyState === WebSocket.CONNECTING || ws.readyState === WebSocket.OPEN)) {
      return;
    }

    wsLastKey = key;
    wsLastVoice = liveCfg.voice;
    const activeModel = LIVE_MODELS[liveModelIdx] || LIVE_MODELS[0];
    let sock;
    try {
      sock = new WebSocket(wsUrl(key));
    } catch (_) {
      const failed = wsReadyQueue.slice();
      wsReadyQueue = [];
      failLiveQueue(failed);
      return;
    }
    ws = sock;
    wsConnected = false;
    wsSetupDone = false;

    clearTimeout(connectWatchdog);
    connectWatchdog = setTimeout(function () {
      if (ws === sock && !wsSetupDone) {
        const failed = wsReadyQueue.slice();
        closeLiveSocket();
        failLiveQueue(failed);
      }
    }, 5500);

    sock.onopen = function () {
      if (ws !== sock) return;
      wsConnected = true;
      turnCount = 0;
      const setupMsg = {
        setup: {
          model: 'models/' + activeModel,
          generationConfig: {
            temperature: 0,
            responseModalities: ['AUDIO'],
            speechConfig: {
              voiceConfig: {
                prebuiltVoiceConfig: { voiceName: liveCfg.voice || 'Aoede' }
              }
            }
          },
          systemInstruction: {
            parts: [{ text: buildSystemInstruction() }]
          },
          outputAudioTranscription: {}
        }
      };
      try {
        sock.send(JSON.stringify(setupMsg));
      } catch (_) {
        const failed = wsReadyQueue.slice();
        closeLiveSocket();
        failLiveQueue(failed);
      }
    };

    sock.onmessage = function (ev) {
      if (ws !== sock) return;
      const processRaw = function (raw) {
        try {
          handleLiveMessage(JSON.parse(raw));
        } catch (_) {}
      };
      if (ev.data instanceof Blob) {
        ev.data.text().then(processRaw).catch(function () {});
      } else {
        processRaw(ev.data);
      }
    };

    sock.onerror = function () {
      if (ws !== sock) return;
      if (!wsSetupDone && liveModelIdx + 1 < LIVE_MODELS.length) return;
      const wasSetupDone = wsSetupDone;
      const req = activeTurnReq;
      const playedSec = currentTurnAudioSec;
      const wasComplete = turnCompleteReceived;
      const failed = wsReadyQueue.slice();
      closeLiveSocket();
      if (!wasSetupDone) {
        failLiveQueue(failed);
      } else {
        handleMidStreamDisconnect(req, playedSec, wasComplete);
      }
    };

    sock.onclose = function (ev) {
      if (ws !== sock) return;
      const wasSetupDone = wsSetupDone;
      const req = activeTurnReq;
      const playedSec = currentTurnAudioSec;
      const wasComplete = turnCompleteReceived;
      const queued = wsReadyQueue.slice();
      closeLiveSocket();
      if (!wasSetupDone && ev && ev.code !== 1000 && liveModelIdx + 1 < LIVE_MODELS.length) {
        liveModelIdx += 1;
        const activeQueued = queued.filter(function (it) { return it && it.token === speakToken; });
        if (activeQueued.length) {
          const head = activeQueued[0];
          for (let i = 1; i < activeQueued.length; i++) wsReadyQueue.push(activeQueued[i]);
          ensureLiveSocket(head.token, head.onReady, head.onFail);
        }
        return;
      }
      if (!wasSetupDone) {
        failLiveQueue(queued);
      } else {
        handleMidStreamDisconnect(req, playedSec, wasComplete);
      }
    };
  }

  /* ===================== 기기 기본 Web Speech API 폴백 (실시간 조회 · 한·영 분할 · 16초) ===================== */

  function isKoreanLang(lang) {
    return /^ko($|[-_])/i.test(String(lang || ''));
  }

  function getDeviceVoices() {
    try {
      const synth = global.speechSynthesis;
      if (!synth || typeof synth.getVoices !== 'function') return [];
      const voices = synth.getVoices() || [];
      const koVoices = voices.filter(function (v) { return v && isKoreanLang(v.lang); });
      const list = koVoices.length ? koVoices : voices;
      return list.map(function (v) {
        return {
          uri: String(v.voiceURI || v.name || ''),
          name: String(v.name || v.voiceURI || ''),
          lang: String(v.lang || ''),
          localService: !!v.localService
        };
      });
    } catch (_) {
      return [];
    }
  }

  function pickKoreanVoice() {
    try {
      const synth = global.speechSynthesis;
      if (!synth) return null;
      const voices = synth.getVoices() || [];
      if (liveCfg.deviceVoice) {
        const picked = voices.find(function (v) {
          return v && (v.voiceURI === liveCfg.deviceVoice || v.name === liveCfg.deviceVoice);
        });
        if (picked) return picked;
      }
      return voices.find(function (v) { return v && isKoreanLang(v.lang) && /Google|Yuna|Sora|Natural/i.test(v.name || ''); }) ||
        voices.find(function (v) { return v && isKoreanLang(v.lang); }) ||
        null;
    } catch (_) {
      return null;
    }
  }

  function pickEnglishVoice() {
    try {
      const synth = global.speechSynthesis;
      if (!synth) return null;
      const voices = synth.getVoices() || [];
      return voices.find(function (v) { return v && /en-US/i.test(v.lang) && /Google|Natural|Samantha|Aria/i.test(v.name || ''); }) ||
        voices.find(function (v) { return v && /^en-US/i.test(v.lang); }) ||
        voices.find(function (v) { return v && /^en/i.test(v.lang); }) ||
        null;
    } catch (_) {
      return null;
    }
  }

  function splitLongDeviceText(text, maxLen) {
    const s = String(text || '').trim();
    const limit = maxLen || 60;
    if (!s || s.length <= limit) return s ? [s] : [];
    const sentences = s.split(/(?<=[.?!])\s+/).filter(Boolean);
    const out = [];
    for (let i = 0; i < sentences.length; i++) {
      let cur = sentences[i].trim();
      if (!cur) continue;
      if (cur.length <= limit) {
        out.push(cur);
        continue;
      }
      const clauses = cur.split(/(?<=,)\s+/).filter(Boolean);
      let buf = '';
      for (let j = 0; j < clauses.length; j++) {
        const part = clauses[j].trim();
        if (!part) continue;
        if (!buf) {
          buf = part;
        } else if (buf.length + 1 + part.length <= limit) {
          buf += ' ' + part;
        } else {
          out.push(buf);
          buf = part;
        }
        while (buf.length > limit + 15) {
          let cut = buf.lastIndexOf(' ', limit);
          if (cut < Math.floor(limit * 0.45)) cut = limit;
          out.push(buf.slice(0, cut).trim());
          buf = buf.slice(cut).trim();
        }
      }
      if (buf) out.push(buf);
    }
    return out.length ? out : [s];
  }

  function speakDevice(spoken, token, kind, plan, onEnd, keepSpeakingFlag) {
    if (token !== speakToken) return;
    stopAudioOnly();
    pendingOnEnd = onEnd || null;
    pendingOnEndCalled = false;
    try {
      const synth = global.speechSynthesis;
      if (!synth || !spoken) {
        if (plan && plan.onStart) plan.onStart();
        if (plan && plan.onCue) plan.onCue(0);
        firePendingOnEnd(token, keepSpeakingFlag);
        return;
      }

      const baseSegs = (kind === 'mixed' && !plan)
        ? splitMixedSegments(spoken)
        : [{ text: spoken, lang: kind === 'en' ? 'en' : 'ko' }];

      const segs = [];
      for (let i = 0; i < baseSegs.length; i++) {
        const b = baseSegs[i];
        if (!b || !b.text) continue;
        if (plan) {
          segs.push(b);
        } else {
          const parts = splitLongDeviceText(b.text, b.lang === 'en' ? 85 : 60);
          for (let p = 0; p < parts.length; p++) {
            segs.push({ text: parts[p], lang: b.lang });
          }
        }
      }

      if (!segs.length) {
        firePendingOnEnd(token, keepSpeakingFlag);
        return;
      }

      const runUtter = function (segIdx) {
        deviceStartTimer = null;
        if (token !== speakToken) return;
        if (segIdx >= segs.length) {
          firePendingOnEnd(token, keepSpeakingFlag);
          return;
        }
        const seg = segs[segIdx];
        const isEn = seg.lang === 'en';
        try {
          const utter = new SpeechSynthesisUtterance(seg.text);
          utter.lang = isEn ? 'en-US' : 'ko-KR';
          utter.rate = isEn ? getEnglishRate() : 0.94;
          utter.pitch = isEn ? 1.02 : 1.04;
          const v = isEn ? pickEnglishVoice() : pickKoreanVoice();
          if (v) utter.voice = v;

          let finished = false;
          let firedIdx = -1;
          let startedAt = 0;
          const estMs = Math.round(Math.max(1800, seg.text.replace(/\s+/g, '').length * 165 + 500) / Math.max(0.5, utter.rate));

          function triggerCue(idx) {
            if (token !== speakToken || !plan || idx <= firedIdx || idx >= plan.cues.length) return;
            firedIdx = idx;
            if (plan.onCue) {
              try { plan.onCue(idx); } catch (_) {}
            }
          }

          const startCueClock = function () {
            if (startedAt || token !== speakToken) return;
            startedAt = Date.now();
            if (plan && plan.onStart) {
              try { plan.onStart(); } catch (_) {}
            }
            triggerCue(0);
            if (plan && plan.cues.length > 1) {
              syncInterval = setInterval(function () {
                if (token !== speakToken || finished) {
                  clearSyncLoop();
                  return;
                }
                const elapsed = Date.now() - startedAt;
                for (let i = firedIdx + 1; i < plan.cues.length; i++) {
                  if (elapsed >= plan.ratios[i] * estMs) {
                    triggerCue(i);
                  }
                }
              }, 50);
            }
          };

          utter.onstart = startCueClock;
          utter.onboundary = function (ev) {
            if (!plan || token !== speakToken || typeof ev.charIndex !== 'number') return;
            if (!startedAt) startCueClock();
            for (let i = firedIdx + 1; i < plan.cues.length; i++) {
              if (ev.charIndex >= plan.charStarts[i]) {
                triggerCue(i);
              }
            }
          };

          const done = function () {
            if (finished) return;
            finished = true;
            clearFallbackTimer();
            if (token !== speakToken) return;
            if (segIdx + 1 < segs.length) {
              deviceStartTimer = setTimeout(function () { runUtter(segIdx + 1); }, 80);
            } else {
              firePendingOnEnd(token, keepSpeakingFlag);
            }
          };
          utter.onend = done;
          utter.onerror = done;
          synth.speak(utter);
          setTimeout(function () {
            if (!startedAt && !finished && token === speakToken) {
              try { if (synth.paused) synth.resume(); } catch (_) {}
              startCueClock();
            }
          }, 280);
          fallbackTimer = setTimeout(done, Math.min(DEVICE_TIMEOUT_MAX_MS, estMs + 3500));
        } catch (_) {
          if (segIdx + 1 < segs.length) runUtter(segIdx + 1);
          else firePendingOnEnd(token, keepSpeakingFlag);
        }
      };

      deviceStartTimer = setTimeout(function () { runUtter(0); }, 60);
    } catch (_) {
      firePendingOnEnd(token, keepSpeakingFlag);
    }
  }

  /* ===================== Live 재생 (캐시 우선 + 재시도 + 자동 폴백) ===================== */

  function speakLive(spoken, token, kind, plan, onEnd, isRetry, keepSpeakingFlag) {
    const activeModel = LIVE_MODELS[liveModelIdx] || LIVE_MODELS[0];
    const normKeyText = kind === 'en' && spoken.indexOf(' ') === -1 ? spoken.toLowerCase() : spoken;
    const cacheKey = CACHE_KEY_PREFIX + activeModel + '|' + (liveCfg.voice || 'Aoede') + '|' + kind + '|' + normKeyText;

    if (!isRetry && memCache.has(cacheKey)) {
      const memHit = memCache.get(cacheKey);
      if (memHit && validateAudioDuration(spoken, memHit.totalSec, kind)) {
        playCachedEntry(memHit, token, kind, plan, onEnd, keepSpeakingFlag);
        return;
      }
      deleteIdbCached(cacheKey);
    }

    const startNetwork = function () {
      if (token !== speakToken) return;
      stopAudioOnly();
      ensureOutCtx();
      // 이전 턴 응답이 진행 중이면 소켓을 닫고 새 연결로 깨끗하게 요청 (턴 경계 꼬임 원천 차단)
      if (pendingTurns > 0) {
        closeLiveSocket();
      }
      pendingOnEnd = onEnd || null;
      pendingOnEndCalled = false;
      activeTurnToken = token;
      activeTurnKind = kind;
      activeTurnSpoken = spoken;
      activeCacheKey = cacheKey;
      currentTurnU8Chunks = [];
      currentTurnTranscript = '';
      currentTurnAudioSec = 0;
      turnCompleteReceived = false;
      receivedAudio = false;

      if (plan) {
        startLiveSyncLoop(token, plan, null, 0);
      }

      const triggerFallback = function () {
        if (token !== speakToken) return;
        if (!isRetry && shouldUseLive()) {
          closeLiveSocket();
          speakLive(spoken, token, kind, plan, onEnd, true, keepSpeakingFlag);
          return;
        }
        activeCacheKey = '';
        activeTurnSpoken = '';
        currentTurnU8Chunks = [];
        currentTurnTranscript = '';
        currentTurnAudioSec = 0;
        activeTurnReq = null;
        speakDevice(spoken, token, kind, plan, onEnd, keepSpeakingFlag);
      };

      activeTurnReq = { token: token, keepSpeaking: keepSpeakingFlag, onFail: triggerFallback };
      fallbackTimer = setTimeout(triggerFallback, isRetry ? 4400 : 5200);

      ensureLiveSocket(token, function () {
        if (token !== speakToken || !ws || ws.readyState !== WebSocket.OPEN) return;
        pendingTurns++;
        discarding = false;
        try {
          ws.send(JSON.stringify({
            clientContent: {
              turns: [{
                role: 'user',
                parts: [{
                  text: 'MODE:' + kind + '\n대답하거나 문제를 풀지 말고 아래 <read> 태그 안의 문장만 글자 그대로 읽어라.\n<read>' + spoken + '</read>'
                }]
              }],
              turnComplete: true
            }
          }));
        } catch (_) {
          triggerFallback();
        }
      }, triggerFallback);
    };

    if (!isRetry) {
      getIdbCached(cacheKey).then(function (hit) {
        if (token !== speakToken) return;
        if (hit && hit.pcm && hit.pcm.byteLength > 0) {
          if (validateAudioDuration(spoken, hit.totalSec, kind)) {
            setMemCache(cacheKey, hit);
            playCachedEntry(hit, token, kind, plan, onEnd, keepSpeakingFlag);
            return;
          }
          deleteIdbCached(cacheKey);
        }
        startNetwork();
      });
      return;
    }

    startNetwork();
  }

  /* ===================== 공개 API (단일·혼합·시퀀스·빈칸 휴지·동기화) ===================== */

  function parseOpts(arg2, arg3) {
    let force = true;
    let onEnd = null;
    let kind = '';
    if (typeof arg2 === 'function') {
      onEnd = arg2;
    } else if (typeof arg2 === 'boolean') {
      force = arg2;
      if (typeof arg3 === 'function') onEnd = arg3;
    } else if (arg2 && typeof arg2 === 'object') {
      if (typeof arg2.onEnd === 'function') onEnd = arg2.onEnd;
      if (arg2.force === false) force = false;
      if (arg2.kind) kind = arg2.kind;
    }
    return { force: force, onEnd: onEnd, kind: kind };
  }

  function isBlockedByMute(force) {
    if (force) return false;
    if (!enabled) return true;
    if (MathBank.sound && typeof MathBank.sound.isMuted === 'function' && MathBank.sound.isMuted()) return true;
    return false;
  }

  function speakSingleInternal(spoken, kind, onEnd, keepSpeakingFlag) {
    speakToken++;
    const token = speakToken;
    setSpeaking(true);
    if (shouldUseLive()) {
      speakLive(spoken, token, kind, null, onEnd, false, keepSpeakingFlag);
    } else {
      speakDevice(spoken, token, kind, null, onEnd, keepSpeakingFlag);
    }
  }

  function speakSequence(items, arg2) {
    const opts = parseOpts(arg2);
    const list = Array.isArray(items)
      ? items.filter(function (it) { return it && String(it.text || '').trim(); })
      : [];
    const finishAll = function () {
      if (opts.onEnd) {
        try { opts.onEnd(); } catch (_) {}
      }
    };
    stop();
    if (!list.length || isBlockedByMute(opts.force)) {
      if (opts.onEnd) setTimeout(finishAll, 140);
      return;
    }
    const mySeq = ++seqToken;
    setSpeaking(true);

    const runIdx = function (idx) {
      if (mySeq !== seqToken) return;
      if (idx >= list.length) {
        setSpeaking(false);
        finishAll();
        return;
      }
      const cur = list[idx];
      if (typeof cur.onStart === 'function') {
        try { cur.onStart(idx); } catch (_) {}
      }
      const k = cur.lang === 'ko' || cur.lang === 'en' || cur.lang === 'mixed'
        ? cur.lang
        : detectKind(cur.text);
      const cleaned = k === 'en'
        ? (cur.preserveParens ? decodeAndStripHtml(cur.text).replace(/\s+/g, ' ').trim() : cleanWordText(cur.text))
        : cleanForSpeech(cur.text);
      const pauseMs = typeof cur.pauseMs === 'number' ? Math.max(0, cur.pauseMs) : 280;
      const isLast = idx + 1 >= list.length;

      if (!cleaned) {
        if (isLast) {
          setSpeaking(false);
          finishAll();
        } else if (pauseMs > 0) {
          seqPauseTimer = setTimeout(function () { seqPauseTimer = null; runIdx(idx + 1); }, pauseMs);
        } else {
          runIdx(idx + 1);
        }
        return;
      }

      speakSingleInternal(cleaned, k, function () {
        if (mySeq !== seqToken) return;
        if (isLast) {
          setSpeaking(false);
          finishAll();
        } else if (pauseMs > 0) {
          seqPauseTimer = setTimeout(function () { seqPauseTimer = null; runIdx(idx + 1); }, pauseMs);
        } else {
          runIdx(idx + 1);
        }
      }, !isLast);
    };

    runIdx(0);
  }

  function speakBlankEnglish(blankInfo, onEnd, force) {
    const items = [];
    if (blankInfo.leadingBlank) {
      items.push({ text: '', lang: 'en', pauseMs: LEADING_BLANK_PAUSE_MS });
    }
    for (let i = 0; i < blankInfo.parts.length; i++) {
      items.push({
        text: blankInfo.parts[i],
        lang: 'en',
        preserveParens: true,
        pauseMs: i + 1 < blankInfo.parts.length ? BLANK_PAUSE_MS : 0
      });
    }
    speakSequence(items, { force: force, onEnd: onEnd });
  }

  function speak(text, force, onEnd) {
    if (typeof force === 'function') {
      onEnd = force;
      force = false;
    }
    if (text) lastText = text;
    if (isBlockedByMute(!!force)) {
      if (onEnd) setTimeout(onEnd, 200);
      return;
    }

    const raw = text || lastText;
    const blankInfo = splitEnglishBlankParts(raw);
    if (blankInfo.hasBlank) {
      speakBlankEnglish(blankInfo, onEnd, !!force);
      return;
    }

    const spoken = cleanForSpeech(raw);
    if (!spoken) {
      if (onEnd) setTimeout(onEnd, 160);
      return;
    }

    seqToken++;
    clearSeqPauseTimer();
    const kind = detectKind(spoken);
    speakSingleInternal(spoken, kind, onEnd, false);
  }

  function speakEnglish(text, arg2) {
    const opts = parseOpts(arg2);
    if (text) lastText = text;
    if (isBlockedByMute(opts.force)) {
      if (opts.onEnd) setTimeout(opts.onEnd, 160);
      return;
    }
    const blankInfo = splitEnglishBlankParts(text);
    if (blankInfo.hasBlank) {
      speakBlankEnglish(blankInfo, opts.onEnd, opts.force);
      return;
    }
    const clean = cleanWordText(text);
    if (!clean) {
      if (opts.onEnd) setTimeout(opts.onEnd, 140);
      return;
    }
    seqToken++;
    clearSeqPauseTimer();
    speakSingleInternal(clean, 'en', opts.onEnd, false);
  }

  function speakKorean(text, arg2) {
    const opts = parseOpts(arg2);
    if (text) lastText = text;
    if (isBlockedByMute(opts.force)) {
      if (opts.onEnd) setTimeout(opts.onEnd, 140);
      return;
    }
    const clean = cleanForSpeech(text);
    if (!clean) {
      if (opts.onEnd) setTimeout(opts.onEnd, 140);
      return;
    }
    seqToken++;
    clearSeqPauseTimer();
    speakSingleInternal(clean, 'ko', opts.onEnd, false);
  }

  function speakMixed(text, arg2) {
    const opts = parseOpts(arg2);
    if (text) lastText = text;
    if (isBlockedByMute(opts.force)) {
      if (opts.onEnd) setTimeout(opts.onEnd, 140);
      return;
    }
    const blankInfo = splitEnglishBlankParts(text);
    if (blankInfo.hasBlank) {
      speakBlankEnglish(blankInfo, opts.onEnd, opts.force);
      return;
    }
    const clean = cleanForSpeech(text);
    if (!clean) {
      if (opts.onEnd) setTimeout(opts.onEnd, 140);
      return;
    }
    seqToken++;
    clearSeqPauseTimer();
    const kind = detectKind(clean);
    speakSingleInternal(clean, kind, opts.onEnd, false);
  }

  function speakSynced(cues, opts) {
    opts = opts || {};
    const force = opts.force !== false;
    const onEnd = opts.onEnd || null;
    if (!Array.isArray(cues) || !cues.length) {
      if (onEnd) setTimeout(onEnd, 200);
      return;
    }

    const plan = buildCuePlan(cues, opts);
    lastText = plan.fullSpoken;

    if (isBlockedByMute(force)) {
      if (plan.onStart) plan.onStart();
      if (plan.onCue) plan.onCue(0);
      if (onEnd) setTimeout(onEnd, 900);
      return;
    }

    seqToken++;
    clearSeqPauseTimer();
    speakToken++;
    const token = speakToken;
    setSpeaking(true);
    const kind = detectKind(plan.fullSpoken);

    if (shouldUseLive()) {
      speakLive(plan.fullSpoken, token, kind, plan, onEnd, false, false);
    } else {
      speakDevice(plan.fullSpoken, token, kind, plan, onEnd, false);
    }
  }

  function stop() {
    seqToken++;
    clearSeqPauseTimer();
    speakToken++;
    pendingOnEnd = null;
    pendingOnEndCalled = true;
    activeCacheKey = '';
    activeTurnReq = null;
    activeTurnSpoken = '';
    currentTurnU8Chunks = [];
    currentTurnTranscript = '';
    currentTurnAudioSec = 0;
    wsReadyQueue = [];
    if (pendingTurns > 0) discarding = true;
    stopAudioOnly();
    setSpeaking(false);
  }

  function setLiveConfig(patch) {
    if (!patch) return;
    const prevKey = getEffectiveApiKey();
    const prevVoice = liveCfg.voice;
    if (typeof patch.apiKey === 'string') liveCfg.apiKey = patch.apiKey.trim();
    if (patch.voice && VOICES[patch.voice]) liveCfg.voice = patch.voice;
    if (patch.engine === 'auto' || patch.engine === 'device') liveCfg.engine = patch.engine;
    if (typeof patch.deviceVoice === 'string') liveCfg.deviceVoice = patch.deviceVoice.trim();
    saveLiveConfig();
    if (prevKey !== getEffectiveApiKey() || prevVoice !== liveCfg.voice || liveCfg.engine === 'device') {
      if (prevKey !== getEffectiveApiKey()) liveModelIdx = 0;
      closeLiveSocket();
    }
    emitStatus();
  }

  function speakChoice(choiceText, opts) {
    opts = opts || {};
    if (opts.muted) return false;
    if (opts.respectSoundMute && MathBank.sound && typeof MathBank.sound.isMuted === 'function' && MathBank.sound.isMuted()) {
      return false;
    }
    const spoken = prepareChoiceForSpeech(choiceText);
    if (!spoken) return false;

    stop();
    const savedLast = lastText;
    speak(spoken, true);
    lastText = savedLast;
    return true;
  }

  loadLiveConfig();
  bindAudioWarmup();

  MathBank.speech = {
    VOICES: VOICES,
    speak: speak,
    speakEnglish: speakEnglish,
    speakKorean: speakKorean,
    speakMixed: speakMixed,
    speakSequence: speakSequence,
    speakChoice: speakChoice,
    speakSynced: speakSynced,
    getPromptSpeechText: getPromptSpeechText,
    cleanForSpeech: cleanForSpeech,
    cleanWordText: cleanWordText,
    splitMixedSegments: splitMixedSegments,
    splitEnglishBlankParts: splitEnglishBlankParts,
    prepareChoiceForSpeech: prepareChoiceForSpeech,
    shouldSpeakChoice: shouldSpeakChoice,
    replay: function () { if (lastText) speak(lastText, true); },
    stop: stop,
    isEnabled: function () { return enabled; },
    setEnabled: function (v) { enabled = !!v; if (!enabled) stop(); },
    toggle: function () { enabled = !enabled; if (!enabled) stop(); return enabled; },
    isSpeaking: isSpeaking,
    onSpeakingChange: onSpeakingChange,
    canUseLive: canUseLive,
    getDeviceVoices: getDeviceVoices,
    pickKoreanVoice: pickKoreanVoice,
    pickEnglishVoice: pickEnglishVoice,
    setEnglishRateProvider: setEnglishRateProvider,
    getLiveConfig: function () {
      return {
        apiKey: liveCfg.apiKey,
        effectiveApiKey: getEffectiveApiKey(),
        sharedKey: isUsingSharedKey(),
        voice: liveCfg.voice,
        engine: liveCfg.engine,
        deviceVoice: liveCfg.deviceVoice
      };
    },
    setLiveConfig: setLiveConfig,
    getStatus: getStatus,
    onStatusChange: function (cb) {
      if (typeof cb === 'function') statusListeners.push(cb);
    }
  };
})(window);
