/* =========================================================
 * math-world/eng-challenge/js/eng-phonics-engine.js
 * 영단어_파닉스_빈칸마스터 정밀 파서 · 음가 매핑 · 유사 음가 4지선다 생성기
 * - 44개 실제 IPA 음가(.mp3) 메타데이터 & 유사 음가 오답군
 * - 파닉스_분절 + 빈칸_대상_음가 + 음가_음성파일 DP 정렬(복합음가/묵음/매직e 100% 대응)
 * - 초급(규칙 음가) / 심화(·예외 포함) 분기 & 핵심 음가 1~2개 집중 출제
 * ========================================================= */
(function (global) {
  'use strict';

  const PHONEME_CATALOG = [
    // 단모음 · 슈와 (6)
    { id: 'short_a', file: 'short_a.mp3', group: 'short_vowel', groupLabel: '단모음', ipa: '/æ/', pattern: 'a', examples: 'cat, man, hand' },
    { id: 'short_e', file: 'short_e.mp3', group: 'short_vowel', groupLabel: '단모음', ipa: '/e/', pattern: 'e', examples: 'bed, pen, red' },
    { id: 'short_i', file: 'short_i.mp3', group: 'short_vowel', groupLabel: '단모음', ipa: '/ɪ/', pattern: 'i', examples: 'pig, fish, kid' },
    { id: 'short_o', file: 'short_o.mp3', group: 'short_vowel', groupLabel: '단모음', ipa: '/ɑː/', pattern: 'o', examples: 'dog, hot, box' },
    { id: 'short_u', file: 'short_u.mp3', group: 'short_vowel', groupLabel: '단모음', ipa: '/ʌ/', pattern: 'u', examples: 'bus, duck, sun' },
    { id: 'schwa', file: 'schwa.mp3', group: 'vowel_team', groupLabel: '약음(슈와)', ipa: '/ə/', pattern: 'a/e/o/u', examples: 'about, banana' },
    // 장모음 · 이중모음 (9)
    { id: 'long_a', file: 'long_a.mp3', group: 'vowel_team', groupLabel: '장모음·이중모음', ipa: '/eɪ/', pattern: 'a_e, ai, ay', examples: 'cake, train, day' },
    { id: 'long_e', file: 'long_e.mp3', group: 'vowel_team', groupLabel: '장모음·이중모음', ipa: '/iː/', pattern: 'ee, ea', examples: 'bee, green, beach' },
    { id: 'long_i', file: 'long_i.mp3', group: 'vowel_team', groupLabel: '장모음·이중모음', ipa: '/aɪ/', pattern: 'i_e, igh, y', examples: 'bike, night, fly' },
    { id: 'long_o', file: 'long_o.mp3', group: 'vowel_team', groupLabel: '장모음·이중모음', ipa: '/oʊ/', pattern: 'o_e, oa, ow', examples: 'home, boat, snow' },
    { id: 'oo_long', file: 'oo_long.mp3', group: 'vowel_team', groupLabel: '장모음·이중모음', ipa: '/uː/', pattern: 'oo, ue, ew', examples: 'school, moon, blue' },
    { id: 'oo_short', file: 'oo_short.mp3', group: 'vowel_team', groupLabel: '장모음·이중모음', ipa: '/ʊ/', pattern: 'oo', examples: 'book, foot, cook' },
    { id: 'oi', file: 'oi.mp3', group: 'vowel_team', groupLabel: '장모음·이중모음', ipa: '/ɔɪ/', pattern: 'oi, oy', examples: 'coin, boy, toy' },
    { id: 'ou', file: 'ou.mp3', group: 'vowel_team', groupLabel: '장모음·이중모음', ipa: '/aʊ/', pattern: 'ou, ow', examples: 'cloud, house, cow' },
    { id: 'aw', file: 'aw.mp3', group: 'vowel_team', groupLabel: '장모음·이중모음', ipa: '/ɔː/', pattern: 'aw, au, all', examples: 'draw, walk, ball' },
    // R통제 모음 (5)
    { id: 'ar', file: 'ar.mp3', group: 'r_controlled', groupLabel: 'R통제 모음', ipa: '/ɑːr/', pattern: 'ar', examples: 'car, arm, star' },
    { id: 'er', file: 'er.mp3', group: 'r_controlled', groupLabel: 'R통제 모음', ipa: '/ɜːr/', pattern: 'er, ir, ur', examples: 'bird, girl, flower' },
    { id: 'air', file: 'air.mp3', group: 'r_controlled', groupLabel: 'R통제 모음', ipa: '/eər/', pattern: 'air, are', examples: 'chair, hair, bear' },
    { id: 'ear', file: 'ear.mp3', group: 'r_controlled', groupLabel: 'R통제 모음', ipa: '/ɪər/', pattern: 'ear, ere', examples: 'ear, near, here' },
    { id: 'ure', file: 'ure.mp3', group: 'r_controlled', groupLabel: 'R통제 모음', ipa: '/ʊr/', pattern: 'ure, oor', examples: 'sure, pure, poor' },
    // 이중자음 (6)
    { id: 'ch', file: 'ch.mp3', group: 'consonant_digraph', groupLabel: '이중자음', ipa: '/tʃ/', pattern: 'ch, tch', examples: 'chicken, chair' },
    { id: 'sh', file: 'sh.mp3', group: 'consonant_digraph', groupLabel: '이중자음', ipa: '/ʃ/', pattern: 'sh', examples: 'ship, fish, shirt' },
    { id: 'th_s', file: 'th_s.mp3', group: 'consonant_digraph', groupLabel: '이중자음', ipa: '/θ/', pattern: 'th (무성)', examples: 'tooth, three, think' },
    { id: 'th_d', file: 'th_d.mp3', group: 'consonant_digraph', groupLabel: '이중자음', ipa: '/ð/', pattern: 'th (유성)', examples: 'this, that, mother' },
    { id: 'ng', file: 'ng.mp3', group: 'consonant_digraph', groupLabel: '이중자음', ipa: '/ŋ/', pattern: 'ng, nk', examples: 'king, sing, bank' },
    { id: 'zh', file: 'zh.mp3', group: 'consonant_digraph', groupLabel: '이중자음', ipa: '/ʒ/', pattern: 'si, s', examples: 'television' },
    // 단일 자음 (18)
    { id: 'b', file: 'b.mp3', group: 'single_consonant', groupLabel: '단일 자음', ipa: '/b/', pattern: 'b, bb', examples: 'bed, bag, baby' },
    { id: 'd', file: 'd.mp3', group: 'single_consonant', groupLabel: '단일 자음', ipa: '/d/', pattern: 'd, dd', examples: 'dog, duck, dad' },
    { id: 'f', file: 'f.mp3', group: 'single_consonant', groupLabel: '단일 자음', ipa: '/f/', pattern: 'f, ff, ph', examples: 'fish, fan, phone' },
    { id: 'g', file: 'g.mp3', group: 'single_consonant', groupLabel: '단일 자음', ipa: '/g/', pattern: 'g, gg', examples: 'go, pig, dog' },
    { id: 'h', file: 'h.mp3', group: 'single_consonant', groupLabel: '단일 자음', ipa: '/h/', pattern: 'h', examples: 'hat, home, hand' },
    { id: 'j', file: 'j.mp3', group: 'single_consonant', groupLabel: '단일 자음', ipa: '/dʒ/', pattern: 'j, dge', examples: 'jam, jump, magic' },
    { id: 'k', file: 'k.mp3', group: 'single_consonant', groupLabel: '단일 자음', ipa: '/k/', pattern: 'k, c, ck', examples: 'cat, duck, king' },
    { id: 'l', file: 'l.mp3', group: 'single_consonant', groupLabel: '단일 자음', ipa: '/l/', pattern: 'l, ll', examples: 'leg, lamp, bell' },
    { id: 'm', file: 'm.mp3', group: 'single_consonant', groupLabel: '단일 자음', ipa: '/m/', pattern: 'm, mm', examples: 'man, moon, mom' },
    { id: 'n', file: 'n.mp3', group: 'single_consonant', groupLabel: '단일 자음', ipa: '/n/', pattern: 'n, nn', examples: 'nose, sun, net' },
    { id: 'p', file: 'p.mp3', group: 'single_consonant', groupLabel: '단일 자음', ipa: '/p/', pattern: 'p, pp', examples: 'pig, pen, park' },
    { id: 'r', file: 'r.mp3', group: 'single_consonant', groupLabel: '단일 자음', ipa: '/r/', pattern: 'r, rr', examples: 'red, rain, robot' },
    { id: 's', file: 's.mp3', group: 'single_consonant', groupLabel: '단일 자음', ipa: '/s/', pattern: 's, ss, c', examples: 'sun, school, face' },
    { id: 't', file: 't.mp3', group: 'single_consonant', groupLabel: '단일 자음', ipa: '/t/', pattern: 't, tt', examples: 'top, cat, tooth' },
    { id: 'v', file: 'v.mp3', group: 'single_consonant', groupLabel: '단일 자음', ipa: '/v/', pattern: 'v', examples: 'van, five, love' },
    { id: 'w', file: 'w.mp3', group: 'single_consonant', groupLabel: '단일 자음', ipa: '/w/', pattern: 'w, wh', examples: 'water, win, when' },
    { id: 'y', file: 'y.mp3', group: 'single_consonant', groupLabel: '단일 자음', ipa: '/j/', pattern: 'y', examples: 'yes, yellow, year' },
    { id: 'z', file: 'z.mp3', group: 'single_consonant', groupLabel: '단일 자음', ipa: '/z/', pattern: 'z, s', examples: 'zoo, rose, cheese' }
  ];

  const PHONEME_BY_FILE = {};
  PHONEME_CATALOG.forEach(function (p) { PHONEME_BY_FILE[p.file] = p; });

  const CURRICULUM_GROUPS = [
    { key: 'short_vowel',       title: '1단계 · 단모음',           subTitle: 'a · e · i · o · u' },
    { key: 'magic_e',           title: '2단계 · 매직 e 장모음',     subTitle: 'a_e · i_e · o_e · u_e' },
    { key: 'vowel_team',        title: '3단계 · 장모음·이중모음',   subTitle: 'ee · ea · ai · oa · oo · oi · ou · aw' },
    { key: 'r_controlled',      title: '4단계 · R통제 모음',        subTitle: 'ar · er · ir · ur · air · ear' },
    { key: 'consonant_digraph', title: '5단계 · 이중자음·자음',     subTitle: 'ch · sh · th · ng · 기본 자음' },
    { key: 'sight',             title: '6단계 · 완전 통암기',       subTitle: '사이트워드 전체 빈칸' }
  ];

  const MP3_IPA = {
    'short_a.mp3': ['æ'], 'short_e.mp3': ['e', 'ɛ'], 'short_i.mp3': ['ɪ', 'i'],
    'short_o.mp3': ['ɑː', 'ɒ', 'ɑ', 'ɔː', 'ɔ'], 'short_u.mp3': ['ʌ'], 'schwa.mp3': ['ə'],
    'long_a.mp3': ['eɪ'], 'long_e.mp3': ['iː', 'i'], 'long_i.mp3': ['aɪ'], 'long_o.mp3': ['oʊ'],
    'oo_long.mp3': ['uː', 'u'], 'oo_short.mp3': ['ʊ'], 'aw.mp3': ['ɔː', 'ɔ'],
    'oi.mp3': ['ɔɪ'], 'ou.mp3': ['aʊ'],
    'ar.mp3': ['ɑːr', 'ɑr'], 'er.mp3': ['ɜːr', 'ər', 'ɚ', 'ɜr'],
    'air.mp3': ['eər', 'er', 'ɛr', 'ɛər'], 'ear.mp3': ['ɪər', 'ɪr'], 'ure.mp3': ['ʊər', 'ʊr'],
    'b.mp3': ['b'], 'd.mp3': ['d'], 'f.mp3': ['f'], 'g.mp3': ['g', 'ɡ'], 'h.mp3': ['h'],
    'j.mp3': ['dʒ'], 'k.mp3': ['k'], 'l.mp3': ['l'], 'm.mp3': ['m'], 'n.mp3': ['n'],
    'p.mp3': ['p'], 'r.mp3': ['r'], 's.mp3': ['s'], 't.mp3': ['t'], 'v.mp3': ['v'],
    'w.mp3': ['w'], 'y.mp3': ['j'], 'z.mp3': ['z'],
    'ch.mp3': ['tʃ'], 'sh.mp3': ['ʃ'], 'th_s.mp3': ['θ'], 'th_d.mp3': ['ð'],
    'ng.mp3': ['ŋ'], 'zh.mp3': ['ʒ']
  };

  /* ---------- 유사 음가 오답 풀 (모든 보기는 실제 mp3 시퀀스 보유) ---------- */
  const SHORT_VOWEL_POOL = [
    { label: 'a', mp3s: ['short_a.mp3'] },
    { label: 'e', mp3s: ['short_e.mp3'] },
    { label: 'i', mp3s: ['short_i.mp3'] },
    { label: 'o', mp3s: ['short_o.mp3'] },
    { label: 'u', mp3s: ['short_u.mp3'] }
  ];

  const MAGIC_E_POOL = [
    { label: 'a_e', mp3s: ['long_a.mp3'] },
    { label: 'i_e', mp3s: ['long_i.mp3'] },
    { label: 'o_e', mp3s: ['long_o.mp3'] },
    { label: 'u_e', mp3s: ['oo_long.mp3'] },
    { label: 'e_e', mp3s: ['long_e.mp3'] }
  ];

  const VOWEL_TEAM_POOL = [
    { label: 'ai', mp3s: ['long_a.mp3'] },
    { label: 'ee', mp3s: ['long_e.mp3'] },
    { label: 'oa', mp3s: ['long_o.mp3'] },
    { label: 'oo', mp3s: ['oo_long.mp3'] },
    { label: 'ou', mp3s: ['ou.mp3'] },
    { label: 'oi', mp3s: ['oi.mp3'] },
    { label: 'aw', mp3s: ['aw.mp3'] },
    { label: 'ay', mp3s: ['long_a.mp3'] },
    { label: 'ea', mp3s: ['long_e.mp3'] },
    { label: 'ow', mp3s: ['long_o.mp3'] },
    { label: 'oy', mp3s: ['oi.mp3'] },
    { label: 'au', mp3s: ['aw.mp3'] },
    { label: 'igh', mp3s: ['long_i.mp3'] },
    { label: 'ue', mp3s: ['oo_long.mp3'] },
    { label: 'ew', mp3s: ['oo_long.mp3'] }
  ];

  const R_CONTROLLED_POOL = [
    { label: 'ar', mp3s: ['ar.mp3'] },
    { label: 'er', mp3s: ['er.mp3'] },
    { label: 'or', mp3s: ['aw.mp3', 'r.mp3'] },
    { label: 'air', mp3s: ['air.mp3'] },
    { label: 'ear', mp3s: ['ear.mp3'] },
    { label: 'ure', mp3s: ['ure.mp3'] },
    { label: 'ir', mp3s: ['er.mp3'] },
    { label: 'ur', mp3s: ['er.mp3'] }
  ];

  const CONSONANT_DIGRAPH_POOL = [
    { label: 'ch', mp3s: ['ch.mp3'] },
    { label: 'sh', mp3s: ['sh.mp3'] },
    { label: 'th', mp3s: ['th_s.mp3'] },
    { label: 'wh', mp3s: ['w.mp3'] },
    { label: 'ph', mp3s: ['f.mp3'] },
    { label: 'ck', mp3s: ['k.mp3'] },
    { label: 'ng', mp3s: ['ng.mp3'] },
    { label: 'nk', mp3s: ['ng.mp3', 'k.mp3'] }
  ];

  // 단일 자음별 조음 위치·시각적 유사 자음군 (우선순위 순)
  const SIMILAR_CONSONANTS = {
    b: [['d','d.mp3'],['p','p.mp3'],['v','v.mp3'],['t','t.mp3'],['g','g.mp3']],
    d: [['b','b.mp3'],['t','t.mp3'],['p','p.mp3'],['g','g.mp3'],['n','n.mp3']],
    p: [['b','b.mp3'],['t','t.mp3'],['d','d.mp3'],['f','f.mp3'],['k','k.mp3']],
    t: [['d','d.mp3'],['p','p.mp3'],['k','k.mp3'],['s','s.mp3'],['n','n.mp3']],
    k: [['g','g.mp3'],['t','t.mp3'],['p','p.mp3'],['s','s.mp3'],['h','h.mp3']],
    c: [['g','g.mp3'],['s','s.mp3'],['t','t.mp3'],['p','p.mp3'],['d','d.mp3']],
    g: [['k','k.mp3'],['d','d.mp3'],['j','j.mp3'],['b','b.mp3'],['v','v.mp3']],
    f: [['v','v.mp3'],['s','s.mp3'],['p','p.mp3'],['h','h.mp3'],['t','t.mp3']],
    v: [['f','f.mp3'],['b','b.mp3'],['w','w.mp3'],['z','z.mp3'],['d','d.mp3']],
    s: [['z','z.mp3'],['f','f.mp3'],['t','t.mp3'],['h','h.mp3'],['k','k.mp3']],
    z: [['s','s.mp3'],['v','v.mp3'],['j','j.mp3'],['d','d.mp3'],['r','r.mp3']],
    m: [['n','n.mp3'],['l','l.mp3'],['r','r.mp3'],['w','w.mp3'],['b','b.mp3']],
    n: [['m','m.mp3'],['l','l.mp3'],['r','r.mp3'],['d','d.mp3'],['t','t.mp3']],
    l: [['r','r.mp3'],['n','n.mp3'],['m','m.mp3'],['w','w.mp3'],['y','y.mp3']],
    r: [['l','l.mp3'],['w','w.mp3'],['n','n.mp3'],['y','y.mp3'],['d','d.mp3']],
    w: [['v','v.mp3'],['r','r.mp3'],['y','y.mp3'],['m','m.mp3'],['h','h.mp3']],
    h: [['f','f.mp3'],['w','w.mp3'],['k','k.mp3'],['s','s.mp3'],['t','t.mp3']],
    j: [['g','g.mp3'],['z','z.mp3'],['y','y.mp3'],['d','d.mp3'],['ch','ch.mp3']],
    y: [['w','w.mp3'],['j','j.mp3'],['r','r.mp3'],['l','l.mp3'],['h','h.mp3']]
  };

  const DOUBLE_CONSONANT_POOL = [
    { label: 'll', mp3s: ['l.mp3'] },
    { label: 'ss', mp3s: ['s.mp3'] },
    { label: 'tt', mp3s: ['t.mp3'] },
    { label: 'pp', mp3s: ['p.mp3'] },
    { label: 'dd', mp3s: ['d.mp3'] },
    { label: 'bb', mp3s: ['b.mp3'] },
    { label: 'ff', mp3s: ['f.mp3'] },
    { label: 'gg', mp3s: ['g.mp3'] },
    { label: 'nn', mp3s: ['n.mp3'] },
    { label: 'rr', mp3s: ['r.mp3'] },
    { label: 'mm', mp3s: ['m.mp3'] }
  ];

  const COMPOUND_SIMILAR_MAP = {
    all:  [{ label: 'ell', mp3s: ['short_e.mp3','l.mp3'] }, { label: 'ill', mp3s: ['short_i.mp3','l.mp3'] }, { label: 'ull', mp3s: ['short_u.mp3','l.mp3'] }, { label: 'old', mp3s: ['long_o.mp3','l.mp3','d.mp3'] }],
    al:   [{ label: 'el', mp3s: ['short_e.mp3','l.mp3'] }, { label: 'il', mp3s: ['short_i.mp3','l.mp3'] }, { label: 'ar', mp3s: ['ar.mp3'] }, { label: 'or', mp3s: ['aw.mp3','r.mp3'] }],
    le:   [{ label: 'er', mp3s: ['er.mp3'] }, { label: 'ar', mp3s: ['ar.mp3'] }, { label: 'en', mp3s: ['short_e.mp3','n.mp3'] }, { label: 'et', mp3s: ['short_e.mp3','t.mp3'] }],
    nk:   [{ label: 'ng', mp3s: ['ng.mp3'] }, { label: 'nt', mp3s: ['n.mp3','t.mp3'] }, { label: 'nd', mp3s: ['n.mp3','d.mp3'] }, { label: 'mp', mp3s: ['m.mp3','p.mp3'] }],
    x:    [{ label: 's', mp3s: ['s.mp3'] }, { label: 'z', mp3s: ['z.mp3'] }, { label: 'k', mp3s: ['k.mp3'] }, { label: 't', mp3s: ['t.mp3'] }],
    qu:   [{ label: 'w', mp3s: ['w.mp3'] }, { label: 'k', mp3s: ['k.mp3'] }, { label: 'sw', mp3s: ['s.mp3','w.mp3'] }, { label: 'tw', mp3s: ['t.mp3','w.mp3'] }],
    tion: [{ label: 'ture', mp3s: ['ch.mp3','er.mp3'] }, { label: 'ment', mp3s: ['m.mp3','short_e.mp3','n.mp3','t.mp3'] }, { label: 'ness', mp3s: ['n.mp3','short_e.mp3','s.mp3'] }, { label: 'less', mp3s: ['l.mp3','short_e.mp3','s.mp3'] }],
    sion: [{ label: 'ture', mp3s: ['ch.mp3','er.mp3'] }, { label: 'ment', mp3s: ['m.mp3','short_e.mp3','n.mp3','t.mp3'] }, { label: 'ness', mp3s: ['n.mp3','short_e.mp3','s.mp3'] }, { label: 'less', mp3s: ['l.mp3','short_e.mp3','s.mp3'] }],
    ture: [{ label: 'tion', mp3s: ['sh.mp3','n.mp3'] }, { label: 'sure', mp3s: ['sh.mp3','ure.mp3'] }, { label: 'ter', mp3s: ['t.mp3','er.mp3'] }, { label: 'per', mp3s: ['p.mp3','er.mp3'] }]
  };

  function cleanWord(raw) {
    let s = String(raw || '').replace(/\([^)]*\)/g, '').trim();
    if (s === 'TRUE') s = 'true';
    return s;
  }

  function shuffle(arr) {
    const out = arr.slice();
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const t = out[i]; out[i] = out[j]; out[j] = t;
    }
    return out;
  }

  function splitTargets(str) {
    const res = [];
    let buf = '';
    let depth = 0;
    const s = String(str || '');
    for (let i = 0; i < s.length; i++) {
      const ch = s[i];
      if (ch === '(') depth++;
      else if (ch === ')') depth = Math.max(0, depth - 1);
      if (ch === ',' && depth === 0) {
        if (buf.trim()) res.push(buf.trim());
        buf = '';
      } else {
        buf += ch;
      }
    }
    if (buf.trim()) res.push(buf.trim());
    return res;
  }

  function parseTargetItem(raw) {
    const s = String(raw || '').trim();
    const m = s.match(/^([a-zA-Z_]+)\s*\(([^)]*)\)/);
    if (!m) {
      return { token: s.toLowerCase(), ipa: '', isException: /예외|soft/.test(s), raw: s };
    }
    const inner = m[2];
    const ipaM = inner.match(/\/([^/]+)\//);
    return {
      token: m[1].toLowerCase(),
      ipa: ipaM ? ('/' + ipaM[1] + '/') : '',
      isException: /예외|soft/.test(inner),
      raw: s
    };
  }

  function scoreIpaSlice(ipa, mp3Slice) {
    const clean = String(ipa || '').replace(/^\/|\/$/g, '').replace(/[ˈˌ]/g, '');
    if (mp3Slice.length === 1) {
      const opts = MP3_IPA[mp3Slice[0]] || [];
      if (opts.indexOf(clean) >= 0) return 100;
      for (let i = 0; i < opts.length; i++) {
        if (clean.indexOf(opts[i]) >= 0) return 40;
      }
      return -10;
    }
    if (mp3Slice.length === 2) {
      const o1 = MP3_IPA[mp3Slice[0]] || [];
      const o2 = MP3_IPA[mp3Slice[1]] || [];
      for (let a = 0; a < o1.length; a++) {
        for (let b = 0; b < o2.length; b++) {
          if (o1[a] + o2[b] === clean) return 110;
          if (o1[a] + 'ə' + o2[b] === clean) return 95;
        }
      }
      return -20;
    }
    if (mp3Slice.length === 3) {
      const o1 = MP3_IPA[mp3Slice[0]] || [];
      const o2 = MP3_IPA[mp3Slice[1]] || [];
      const o3 = MP3_IPA[mp3Slice[2]] || [];
      for (let a = 0; a < o1.length; a++) {
        for (let b = 0; b < o2.length; b++) {
          for (let c = 0; c < o3.length; c++) {
            if (o1[a] + o2[b] + o3[c] === clean) return 120;
          }
        }
      }
      return -30;
    }
    return -100;
  }

  function alignTargetsToMp3s(parsedTargets, mp3s) {
    const M = parsedTargets.length;
    const N = mp3s.length;
    if (M === 0) return [];
    if (M === N) return mp3s.map(function (m) { return [m]; });
    if (N < M) {
      return parsedTargets.map(function (_, i) { return mp3s[i] ? [mp3s[i]] : []; });
    }
    const NEG_INF = -1e9;
    const dp = [];
    const back = [];
    for (let i = 0; i <= M; i++) {
      dp.push(new Array(N + 1).fill(NEG_INF));
      back.push(new Array(N + 1).fill(1));
    }
    dp[0][0] = 0;
    for (let i = 1; i <= M; i++) {
      for (let j = 1; j <= N; j++) {
        for (let k = 1; k <= 3; k++) {
          if (j - k >= i - 1 && dp[i - 1][j - k] > NEG_INF / 2) {
            const sc = dp[i - 1][j - k] + scoreIpaSlice(parsedTargets[i - 1].ipa, mp3s.slice(j - k, j));
            if (sc > dp[i][j]) {
              dp[i][j] = sc;
              back[i][j] = k;
            }
          }
        }
      }
    }
    const res = [];
    let i = M, j = N;
    while (i > 0) {
      const k = back[i][j] || 1;
      res.push(mp3s.slice(Math.max(0, j - k), j));
      j -= k;
      i -= 1;
    }
    res.reverse();
    return res;
  }

  function mapSegmentsToWord(word, segs) {
    const wlow = String(word || '').toLowerCase();
    let pos = 0;
    const spans = [];
    const used = {};

    for (let i = 0; i < segs.length; i++) {
      const seg = segs[i].toLowerCase();
      while (pos < wlow.length && (used[pos] || !/[a-z]/.test(wlow[pos]))) pos++;

      if (seg.indexOf('_') >= 0) {
        const v = seg.split('_')[0];
        if (wlow.slice(pos, pos + v.length) === v) {
          const vIdxs = [];
          for (let x = pos; x < pos + v.length; x++) { used[x] = true; vIdxs.push(x); }
          pos += v.length;
          let eIdx = -1;
          if (i + 1 < segs.length) {
            const nxt = segs[i + 1].toLowerCase();
            if (wlow.slice(pos, pos + nxt.length) === nxt && pos + nxt.length < wlow.length && wlow[pos + nxt.length] === 'e') {
              eIdx = pos + nxt.length;
            }
          }
          if (eIdx < 0) {
            for (let k = pos + 1; k < Math.min(wlow.length, pos + 5); k++) {
              if (wlow[k] === 'e' && !used[k]) { eIdx = k; break; }
            }
          }
          if (eIdx >= 0) {
            used[eIdx] = true;
            spans.push(vIdxs.concat([eIdx]));
          } else {
            spans.push(vIdxs);
          }
        } else {
          return null;
        }
      } else if (wlow.slice(pos, pos + seg.length) === seg) {
        const idxs = [];
        for (let x = pos; x < pos + seg.length; x++) { used[x] = true; idxs.push(x); }
        pos += seg.length;
        spans.push(idxs);
      } else if (pos > 0 && seg.length === 1 && wlow[pos - 1] === seg) {
        // Shared consonant overlap (e.g., finger: f+i+ng+g+er)
        spans.push([pos - 1]);
      } else {
        const found = wlow.indexOf(seg, pos);
        if (found >= 0 && found - pos <= 2) {
          const idxs = [];
          for (let x = found; x < found + seg.length; x++) { used[x] = true; idxs.push(x); }
          pos = found + seg.length;
          spans.push(idxs);
        } else {
          return null;
        }
      }
    }
    return spans;
  }

  // Align segs (may include silent letters) with parsedTargets (sounding items only)
  function alignSegsToTargets(segs, parsedTargets) {
    const S = segs.length;
    const T = parsedTargets.length;
    const out = new Array(S).fill(null);
    if (S === T) {
      for (let i = 0; i < S; i++) out[i] = parsedTargets[i];
      return out;
    }
    // Greedy subsequence matching with lookahead
    let ti = 0;
    for (let si = 0; si < S && ti < T; si++) {
      const sl = segs[si].toLowerCase();
      const tl = parsedTargets[ti].token;
      if (sl === tl) {
        // Check if a duplicate later seg matches better (e.g. vegetable: v+e+g+e+t... first e sounds, second e silent; chocolate: ch+o+c+o+l... first o sounds, second o silent)
        out[si] = parsedTargets[ti];
        ti++;
      }
    }
    if (ti === T) return out;
    // Fallback DP LCS alignment
    const dp = Array.from({ length: S + 1 }, function () { return new Array(T + 1).fill(0); });
    for (let i = S - 1; i >= 0; i--) {
      for (let j = T - 1; j >= 0; j--) {
        if (segs[i].toLowerCase() === parsedTargets[j].token) dp[i][j] = 1 + dp[i + 1][j + 1];
        else dp[i][j] = Math.max(dp[i + 1][j], dp[i][j + 1]);
      }
    }
    const res = new Array(S).fill(null);
    let i = 0, j = 0;
    while (i < S && j < T) {
      if (segs[i].toLowerCase() === parsedTargets[j].token && dp[i][j] === 1 + dp[i + 1][j + 1]) {
        res[i] = parsedTargets[j];
        i++; j++;
      } else if (dp[i + 1][j] >= dp[i][j + 1]) {
        i++;
      } else {
        j++;
      }
    }
    return res;
  }

  function classifyTokenPriority(tok) {
    if (tok.isSilent || !tok.mp3s || !tok.mp3s.length) return 0;
    const t = tok.text;
    const primary = tok.mp3s[0];
    const meta = PHONEME_BY_FILE[primary];
    if (tok.isMagicE) return 55;
    if (meta && meta.group === 'r_controlled') return 54;
    if (t.length >= 2 && meta && (meta.group === 'vowel_team' || meta.group === 'consonant_digraph')) return 52;
    if (tok.mp3s.length >= 2) return 50; // compound chunk like all, nk, le, tion
    if (meta && meta.group === 'short_vowel') return 44;
    if (meta && meta.group === 'vowel_team' && primary !== 'schwa.mp3') return 42;
    if (t.length >= 2 && t[0] === t[1]) return 32; // double consonant
    if (t.length >= 2) return 36; // kn, wr, ck, ph, wh, etc.
    if (primary === 'schwa.mp3') return 14;
    return 24; // single consonant
  }

  function detectMacroGroup(parsed) {
    if (parsed.isSight) return 'sight';
    const toks = parsed.tokens.filter(function (t) { return !t.isSilent && t.mp3s.length > 0; });
    if (toks.some(function (t) { return t.isMagicE; })) return 'magic_e';
    if (toks.some(function (t) { return PHONEME_BY_FILE[t.mp3s[0]] && PHONEME_BY_FILE[t.mp3s[0]].group === 'r_controlled'; })) return 'r_controlled';
    if (toks.some(function (t) {
      const m = PHONEME_BY_FILE[t.mp3s[0]];
      return m && m.group === 'vowel_team' && t.mp3s[0] !== 'schwa.mp3';
    })) return 'vowel_team';
    if (toks.some(function (t) { return PHONEME_BY_FILE[t.mp3s[0]] && PHONEME_BY_FILE[t.mp3s[0]].group === 'consonant_digraph'; })) return 'consonant_digraph';
    if (toks.some(function (t) { return PHONEME_BY_FILE[t.mp3s[0]] && PHONEME_BY_FILE[t.mp3s[0]].group === 'short_vowel'; })) return 'short_vowel';
    return 'consonant_digraph';
  }

  const parseCache = new WeakMap();

  function parseWord(wordObj) {
    if (!wordObj) return null;
    if (parseCache.has(wordObj)) return parseCache.get(wordObj);

    const clean = cleanWord(wordObj.word);
    const isSight = !!wordObj.isSight || String(wordObj.seg || '').trim() === '통암기';
    if (isSight) {
      const out = {
        clean: clean,
        isSight: true,
        tokens: [],
        macroGroup: 'sight',
        allMp3s: []
      };
      parseCache.set(wordObj, out);
      return out;
    }

    const segs = String(wordObj.seg || '').split('+').map(function (s) { return s.trim(); }).filter(Boolean);
    const rawTargets = splitTargets(wordObj.targets || '');
    const parsedTargets = rawTargets.map(parseTargetItem);
    const rawMp3s = String(wordObj.mp3s || '').split(',').map(function (s) { return s.trim(); }).filter(function (s) { return /\.mp3$/i.test(s); });

    const alignedMp3s = alignTargetsToMp3s(parsedTargets, rawMp3s);
    const targetWithMp3 = parsedTargets.map(function (t, i) {
      return Object.assign({}, t, { mp3s: alignedMp3s[i] || [] });
    });

    const segMatches = alignSegsToTargets(segs, targetWithMp3);
    const spans = mapSegmentsToWord(clean, segs) || [];

    const tokens = segs.map(function (seg, idx) {
      const matched = segMatches[idx];
      const text = seg.toLowerCase();
      const isMagicE = text.indexOf('_') >= 0;
      const isSilent = !matched || !matched.mp3s || matched.mp3s.length === 0;
      const tok = {
        idx: idx,
        text: text,
        display: text,
        indices: spans[idx] || [],
        isMagicE: isMagicE,
        isSilent: isSilent,
        isException: matched ? !!matched.isException : false,
        ipa: matched ? matched.ipa : '',
        mp3s: matched ? matched.mp3s.slice() : []
      };
      tok.priority = classifyTokenPriority(tok);
      return tok;
    });

    const allMp3Set = {};
    tokens.forEach(function (t) {
      t.mp3s.forEach(function (m) { allMp3Set[m] = true; });
    });

    const result = {
      clean: clean,
      isSight: false,
      tokens: tokens,
      macroGroup: '',
      allMp3s: Object.keys(allMp3Set)
    };
    result.macroGroup = detectMacroGroup(result);
    parseCache.set(wordObj, result);
    return result;
  }

  function mp3Sig(mp3s) {
    return (mp3s || []).join('+');
  }

  function buildSimilarChoices(token) {
    const correctLabel = token.text;
    const correctMp3s = token.mp3s.slice();
    const correctSig = mp3Sig(correctMp3s);
    const primary = correctMp3s[0] || '';
    const meta = PHONEME_BY_FILE[primary];

    let candidates = [];

    if (token.isMagicE) {
      candidates = MAGIC_E_POOL.slice();
    } else if (COMPOUND_SIMILAR_MAP[correctLabel]) {
      candidates = COMPOUND_SIMILAR_MAP[correctLabel].slice();
    } else if (meta && meta.group === 'r_controlled') {
      candidates = R_CONTROLLED_POOL.slice();
    } else if (correctLabel.length === 2 && correctLabel[0] === correctLabel[1] && !/[aeiou]/.test(correctLabel[0])) {
      candidates = DOUBLE_CONSONANT_POOL.slice();
    } else if (correctLabel.length >= 2 && meta && (meta.group === 'consonant_digraph' || meta.group === 'single_consonant')) {
      candidates = CONSONANT_DIGRAPH_POOL.slice();
    } else if (correctLabel.length >= 2 && meta && (meta.group === 'vowel_team' || meta.group === 'short_vowel')) {
      candidates = VOWEL_TEAM_POOL.slice();
    } else if (correctLabel.length === 1 && meta && (meta.group === 'short_vowel' || meta.group === 'vowel_team')) {
      candidates = SHORT_VOWEL_POOL.slice();
    } else if (SIMILAR_CONSONANTS[correctLabel]) {
      candidates = SIMILAR_CONSONANTS[correctLabel].map(function (pair) {
        return { label: pair[0], mp3s: [pair[1]] };
      });
    } else if (meta && meta.group === 'consonant_digraph') {
      candidates = CONSONANT_DIGRAPH_POOL.slice();
    } else if (meta && meta.group === 'single_consonant') {
      const base = SIMILAR_CONSONANTS[meta.id] || SIMILAR_CONSONANTS.b;
      candidates = base.map(function (pair) {
        return { label: pair[0], mp3s: [pair[1]] };
      });
    } else {
      candidates = VOWEL_TEAM_POOL.concat(CONSONANT_DIGRAPH_POOL);
    }

    // Fallback pool to guarantee 3 distinct distractors with distinct sounds
    const fallbackPool = token.isMagicE
      ? MAGIC_E_POOL
      : (correctLabel.length >= 2
          ? VOWEL_TEAM_POOL.concat(R_CONTROLLED_POOL, CONSONANT_DIGRAPH_POOL)
          : SHORT_VOWEL_POOL.concat([
              { label: 'b', mp3s: ['b.mp3'] }, { label: 'd', mp3s: ['d.mp3'] },
              { label: 'm', mp3s: ['m.mp3'] }, { label: 's', mp3s: ['s.mp3'] },
              { label: 't', mp3s: ['t.mp3'] }, { label: 'k', mp3s: ['k.mp3'] }
            ]));

    const picked = [];
    const usedLabels = {};
    const usedSigs = {};
    usedLabels[correctLabel] = true;
    usedSigs[correctSig] = true;

    function tryPick(list) {
      const shuffled = shuffle(list);
      for (let i = 0; i < shuffled.length && picked.length < 3; i++) {
        const c = shuffled[i];
        const sig = mp3Sig(c.mp3s);
        if (!c.label || usedLabels[c.label] || usedSigs[sig]) continue;
        usedLabels[c.label] = true;
        usedSigs[sig] = true;
        picked.push({
          label: c.label,
          mp3s: c.mp3s.slice(),
          isCorrect: false
        });
      }
    }

    tryPick(candidates);
    if (picked.length < 3) tryPick(fallbackPool);

    return shuffle([
      { label: correctLabel, mp3s: correctMp3s, isCorrect: true }
    ].concat(picked.slice(0, 3)));
  }

  function buildWordSlotsForToken(clean, token) {
    const blankSet = {};
    (token.indices || []).forEach(function (idx) { blankSet[idx] = true; });
    return clean.split('').map(function (ch, idx) {
      const isAlpha = /[a-zA-Z]/.test(ch);
      const isBlank = isAlpha && !!blankSet[idx];
      return {
        ch: ch,
        low: ch.toLowerCase(),
        isAlpha: isAlpha,
        isBlank: isBlank,
        filled: !isBlank
      };
    });
  }

  function selectBlankQuestions(wordObj, opts) {
    const o = opts || {};
    const difficulty = o.difficulty === 'advanced' ? 'advanced' : 'basic';
    const maxBlanks = Number(o.maxBlanks) === 1 ? 1 : 2;
    const parsed = parseWord(wordObj);
    if (!parsed) return [];

    if (parsed.isSight) {
      const slots = parsed.clean.split('').map(function (ch) {
        const isAlpha = /[a-zA-Z]/.test(ch);
        return { ch: ch, low: ch.toLowerCase(), isAlpha: isAlpha, isBlank: isAlpha, filled: !isAlpha };
      });
      return [{
        type: 'sight_full',
        clean: parsed.clean,
        token: null,
        slots: slots,
        mp3s: [],
        isException: false,
        isMagicE: false,
        choices: []
      }];
    }

    const sounding = parsed.tokens.filter(function (t) {
      return !t.isSilent && t.mp3s.length > 0 && t.indices.length > 0;
    });

    let eligible = difficulty === 'advanced'
      ? sounding
      : sounding.filter(function (t) { return !t.isException; });

    // Safety net: if all sounding tokens in a word are exceptions, allow them so the word still has a question
    if (!eligible.length) eligible = sounding;

    const ranked = eligible.slice().sort(function (a, b) {
      if (b.priority !== a.priority) return b.priority - a.priority;
      // In advanced mode, gently boost exception tokens so learners actually practice them
      if (difficulty === 'advanced' && a.isException !== b.isException) {
        return a.isException ? -1 : 1;
      }
      return a.idx - b.idx;
    });

    const chosen = [];
    const usedChar = {};
    for (let i = 0; i < ranked.length && chosen.length < maxBlanks; i++) {
      const tok = ranked[i];
      const overlaps = tok.indices.some(function (idx) { return usedChar[idx]; });
      if (overlaps) continue;
      tok.indices.forEach(function (idx) { usedChar[idx] = true; });
      chosen.push(tok);
    }

    // Present blanks in natural left-to-right reading order
    chosen.sort(function (a, b) { return a.idx - b.idx; });

    return chosen.map(function (tok) {
      return {
        type: 'phonics_blank',
        clean: parsed.clean,
        token: tok,
        slots: buildWordSlotsForToken(parsed.clean, tok),
        mp3s: tok.mp3s.slice(),
        isException: tok.isException,
        isMagicE: tok.isMagicE,
        choices: buildSimilarChoices(tok)
      };
    });
  }

  const DISPLAY_KIND_MAP = {
    '통암기': { kindKey: 'sight',    kindLabel: '통암기' },
    '복합어': { kindKey: 'compound', kindLabel: '복합어' },
    '음절':   { kindKey: 'syllable', kindLabel: '음절' },
    '매직e':  { kindKey: 'magic',    kindLabel: '매직e' },
    '파닉스': { kindKey: 'phonics',  kindLabel: '파닉스' }
  };

  function getDisplayMeta(wordObj) {
    if (!wordObj) return { kindKey: 'phonics', kindLabel: '파닉스', badgeText: '' };
    const rawKind = String(wordObj.displayKind || '').trim();
    const mapped = DISPLAY_KIND_MAP[rawKind]
      || (wordObj.isSight ? DISPLAY_KIND_MAP['통암기'] : DISPLAY_KIND_MAP['파닉스']);
    const rawSeg = String(wordObj.displaySeg || '').trim();
    const badgeText = rawSeg || (wordObj.isSight ? '통암기' : String(wordObj.seg || '').trim());
    return {
      kindKey: mapped.kindKey,
      kindLabel: mapped.kindLabel,
      badgeText: badgeText
    };
  }

  const CHUNK_CONFUSERS = {
    father: ['mother', 'fother', 'rather'],
    mother: ['father', 'brother', 'mether'],
    brother: ['mother', 'father', 'brether'],
    grand: ['grnad', 'grend', 'glan'],
    gentle: ['gantle', 'jentle', 'gintle'],
    man: ['men', 'min', 'mon'],
    work: ['walk', 'wrok', 'word'],
    book: ['look', 'cook', 'back'],
    ball: ['bell', 'bill', 'call'],
    room: ['roof', 'road', 'roam'],
    day: ['bay', 'dey', 'way'],
    night: ['light', 'right', 'sight'],
    side: ['site', 'send', 'tide'],
    paper: ['piper', 'peper', 'poper'],
    water: ['weter', 'waiter', 'later'],
    noon: ['moon', 'soon', 'neon'],
    after: ['efter', 'alter', 'offer'],
    air: ['ear', 'are', 'eir'],
    plane: ['plan', 'plene', 'plate'],
    base: ['bese', 'case', 'bace'],
    basket: ['besket', 'busket', 'backet'],
    break: ['breek', 'brick', 'bread'],
    fast: ['fest', 'fist', 'last'],
    dough: ['tough', 'daugh', 'cough'],
    nut: ['net', 'not', 'but'],
    foot: ['food', 'fote', 'boot'],
    first: ['ferst', 'firt', 'fast'],
    second: ['secand', 'secend', 'socond'],
    third: ['thrid', 'therd', 'bird'],
    twenty: ['twanty', 'twenti', 'twelve'],
    news: ['newt', 'naws', 'next'],
    note: ['not', 'nute', 'vote'],
    home: ['hume', 'hope', 'hone'],
    class: ['cless', 'glass', 'closs'],
    week: ['weak', 'weck', 'peek'],
    end: ['and', 'ind', 'ond'],
    ground: ['gronud', 'groud', 'round'],
    play: ['pley', 'pray', 'plan'],
    birth: ['berth', 'burth', 'earth'],
    rest: ['rast', 'rist', 'best'],
    sub: ['seb', 'sab', 'sun'],
    way: ['wey', 'wuy', 'may'],
    with: ['weth', 'wish', 'thin'],
    out: ['oat', 'oot', 'our'],
    in: ['en', 'un', 'on'],
    to: ['do', 'so', 'go'],
    down: ['dawn', 'done', 'town'],
    every: ['evary', 'evry', 'ever'],
    one: ['own', 'ons', 'won'],
    some: ['same', 'sum', 'sone'],
    time: ['tame', 'tine', 'lime'],
    bed: ['bad', 'bid', 'bet'],
    bath: ['beth', 'path', 'both']
  };

  function mutateChunkOnce(chunk, variantIdx) {
    const low = String(chunk || '').toLowerCase();
    if (!low) return '';
    // Pattern swaps first (multi-letter phonics pairs)
    const pairSwaps = [
      ['tion', 'sion'], ['sion', 'tion'], ['ment', 'mant'],
      ['ea', 'ee'], ['ee', 'ea'], ['er', 'or'], ['or', 'er'],
      ['ar', 'er'], ['ir', 'er'], ['ur', 'er'], ['le', 'el'],
      ['el', 'le'], ['ph', 'f'], ['ai', 'ay'], ['ay', 'ai'],
      ['oo', 'ou'], ['ou', 'ow'], ['ow', 'ou'], ['ie', 'ei'],
      ['ch', 'sh'], ['sh', 'ch'], ['ck', 'ke'], ['gh', 'ph']
    ];
    const out = [];
    for (let i = 0; i < pairSwaps.length; i++) {
      const src = pairSwaps[i][0], dst = pairSwaps[i][1];
      if (low.indexOf(src) >= 0) {
        const rep = low.replace(src, dst);
        if (rep !== low && out.indexOf(rep) < 0) out.push(rep);
      }
    }
    // Single-vowel swap
    const vCycle = { a: ['e','o','i'], e: ['a','i','u'], i: ['e','a','o'], o: ['u','a','e'], u: ['o','a','e'] };
    for (let i = 0; i < low.length; i++) {
      const ch = low[i];
      if (vCycle[ch]) {
        const alts = vCycle[ch];
        for (let a = 0; a < alts.length; a++) {
          const rep = low.slice(0, i) + alts[a] + low.slice(i + 1);
          if (rep !== low && out.indexOf(rep) < 0) out.push(rep);
        }
      }
    }
    // Single-letter consonant swap for short vowel-less or single-letter chunks (e.g. 'u')
    if (low.length === 1) {
      const singlePool = ['a','e','i','o','u','n','r','s','t'];
      for (let i = 0; i < singlePool.length; i++) {
        if (singlePool[i] !== low && out.indexOf(singlePool[i]) < 0) out.push(singlePool[i]);
      }
    } else if (!out.length) {
      const cMap = { b: 'd', d: 'b', p: 'q', m: 'n', n: 'm', l: 'r', r: 'l', t: 'd', c: 'k', k: 'c', s: 'z' };
      for (let i = 0; i < low.length; i++) {
        if (cMap[low[i]]) {
          const rep = low.slice(0, i) + cMap[low[i]] + low.slice(i + 1);
          if (rep !== low && out.indexOf(rep) < 0) out.push(rep);
        }
      }
    }
    return out[variantIdx % Math.max(1, out.length)] || '';
  }

  function buildWordBuildSpec(wordObj, opts) {
    const o = opts || {};
    const clean = cleanWord(wordObj && wordObj.word);
    const useChunks = o.useChunks !== false;
    const rawChunks = wordObj && Array.isArray(wordObj.buildChunks)
      ? wordObj.buildChunks.map(function (c) { return String(c || '').trim(); }).filter(Boolean)
      : [];

    if (!useChunks || rawChunks.length < 2) {
      return { mode: 'letters', clean: clean, kindKey: getDisplayMeta(wordObj).kindKey, chunks: [], tray: [] };
    }

    const meta = getDisplayMeta(wordObj);
    const isCompound = meta.kindKey === 'compound';
    // Check if the original word contains a hyphen between consecutive chunks
    const sepAfter = [];
    let scanPos = 0;
    const wLow = clean.toLowerCase();
    for (let i = 0; i < rawChunks.length - 1; i++) {
      const chLow = rawChunks[i].toLowerCase();
      const idx = wLow.indexOf(chLow, scanPos);
      if (idx >= 0) {
        scanPos = idx + chLow.length;
        const nextChar = wLow[scanPos];
        if (nextChar === '-') {
          sepAfter.push('-');
          scanPos += 1;
        } else {
          sepAfter.push(isCompound ? '+' : '·');
        }
      } else {
        sepAfter.push(isCompound ? '+' : '·');
      }
    }

    const chunks = rawChunks.map(function (ch, idx) {
      return {
        idx: idx,
        text: ch,
        low: ch.toLowerCase(),
        filled: false,
        sepAfter: idx < sepAfter.length ? sepAfter[idx] : ''
      };
    });

    // Total tray cap: 6 max (4-chunk words get 2 distractors, 2~3-chunk words get 2~3 distractors)
    const maxTotal = 6;
    const desiredDistractors = rawChunks.length >= 4
      ? 2
      : (rawChunks.length === 3 ? 3 : 3);
    const needDistractors = Math.min(desiredDistractors, Math.max(2, maxTotal - rawChunks.length));

    const used = {};
    rawChunks.forEach(function (c) { used[c.toLowerCase()] = true; });

    const distractors = [];
    const shuffledSrc = shuffle(rawChunks);

    function tryAddDistractor(cand) {
      const c = String(cand || '').trim();
      const cl = c.toLowerCase();
      if (!cl || used[cl] || distractors.length >= needDistractors) return false;
      used[cl] = true;
      distractors.push(c);
      return true;
    }

    // 1) Compound/known confuser dictionary first
    for (let i = 0; i < shuffledSrc.length && distractors.length < needDistractors; i++) {
      const list = CHUNK_CONFUSERS[shuffledSrc[i].toLowerCase()];
      if (list) {
        const sl = shuffle(list);
        for (let k = 0; k < sl.length && distractors.length < needDistractors; k++) {
          if (tryAddDistractor(sl[k])) break;
        }
      }
    }

    // 2) Mutate syllable chunks (vowel/digraph/pair swap)
    for (let pass = 0; pass < 3 && distractors.length < needDistractors; pass++) {
      for (let i = 0; i < shuffledSrc.length && distractors.length < needDistractors; i++) {
        const cand = mutateChunkOnce(shuffledSrc[i], pass);
        if (cand) tryAddDistractor(cand);
      }
    }

    // 3) Safety fallback if still short
    const genericPool = ['er', 'or', 'en', 'an', 'in', 'on', 'le', 'el', 'ty', 'ly', 're', 'de'];
    for (let i = 0; i < genericPool.length && distractors.length < needDistractors; i++) {
      tryAddDistractor(genericPool[i]);
    }

    const tray = shuffle(
      rawChunks.map(function (ch) { return { ch: ch, low: ch.toLowerCase(), isDistractor: false }; })
        .concat(distractors.map(function (ch) { return { ch: ch, low: ch.toLowerCase(), isDistractor: true }; }))
    ).map(function (item, id) {
      return { id: id, ch: item.ch, low: item.low, isDistractor: item.isDistractor, used: false };
    });

    return {
      mode: 'chunks',
      clean: clean,
      kindKey: meta.kindKey,
      separator: isCompound ? '+' : '·',
      hasHyphen: sepAfter.indexOf('-') >= 0,
      chunks: chunks,
      tray: tray
    };
  }

  const api = {
    PHONEME_CATALOG: PHONEME_CATALOG,
    PHONEME_BY_FILE: PHONEME_BY_FILE,
    CURRICULUM_GROUPS: CURRICULUM_GROUPS,
    cleanWord: cleanWord,
    parseWord: parseWord,
    selectBlankQuestions: selectBlankQuestions,
    buildSimilarChoices: buildSimilarChoices,
    getDisplayMeta: getDisplayMeta,
    buildWordBuildSpec: buildWordBuildSpec
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  } else {
    const EngApp = (global.EngApp = global.EngApp || {});
    EngApp.phonics = api;
  }
})(typeof window !== 'undefined' ? window : globalThis);
