/* =========================================================
 * js/world-cloud-sync.js · 수학월드 프로필 수동 클라우드 동기화 (Firestore)
 * - 자동 업로드/다운로드 없음 (부모 설정 메뉴에서 명시적 버튼 클릭 시에만 실행)
 * - 저장 경로: families/{familyId}/worldSaves/{profileId}
 *   직전 백업: families/{familyId}/worldSaves/{profileId}_prev
 *   (기존 math-bank/firestore.rules의 families/{familyId}/{subcollection}/{docId} 규칙 활용)
 * - 안전장치:
 *   1) 올리기 직전 클라우드 최신본 실시간 재조회 (inspectUploadRisk)
 *   2) 클라우드가 더 최신이거나 진행도(풀이/캐쉬/영웅/장비/포켓몬/머지)가 높으면 위험 사유 반환
 *   3) 덮어쓰기 직전 기존 클라우드 데이터를 _prev 문서에 1세대 자동 백업 + 직전 백업 복구 지원
 *   4) 클라우드에서 가져오기 직전 현재 기기 로컬 백업(saveSnapshot) 자동 저장
 * ========================================================= */
(function (global) {
  'use strict';
  const WorldApp = (global.WorldApp = global.WorldApp || {});

  const SCHEMA_VERSION = 1;
  const SUBCOLLECTION = 'worldSaves';
  const LOCAL_MTIME_PREFIX = 'mathworld_v2_local_mtime_p_';

  function getProfileKeys(pid) {
    const id = String(pid || 'p1');
    return {
      mainProfile: 'mathworld_v2_profile_p_' + id,
      myhome: 'math_world_myhome_v2_' + id,
      playground: 'math_world_playground_v1_' + id,
      town: 'math_world_town_v1_' + id,
      mergeRpg: 'math_world_merge_v1_' + id,
      playTimeUsed: 'mathworld_v2_play_used_p_' + id,
      arcadeFallback: 'mw2_arcade_store_p_' + id,
      desertDaily: 'mw_desert_daily_words_v1_' + id
    };
  }

  function getLocalMtime(pid) {
    try {
      const raw = global.localStorage.getItem(LOCAL_MTIME_PREFIX + String(pid || 'p1'));
      const n = Number(raw);
      return Number.isFinite(n) && n > 0 ? Math.floor(n) : 0;
    } catch (_) {
      return 0;
    }
  }

  function setLocalMtime(pid, ms) {
    try {
      const n = Math.floor(Number(ms) || Date.now());
      if (n > 0) global.localStorage.setItem(LOCAL_MTIME_PREFIX + String(pid || 'p1'), String(n));
    } catch (_) {}
  }

  function readJsonKey(key) {
    try {
      const raw = global.localStorage.getItem(key);
      if (!raw) return null;
      return JSON.parse(raw);
    } catch (_) {
      return null;
    }
  }

  function writeOrRemoveJsonKey(key, value) {
    try {
      if (value == null) {
        global.localStorage.removeItem(key);
      } else {
        global.localStorage.setItem(key, JSON.stringify(value));
      }
    } catch (_) {}
  }

  function encodeForFirestore(val) {
    const mbCloud = global.MathBank && global.MathBank.cloud;
    if (mbCloud && typeof mbCloud.encodeForFirestore === 'function') {
      return mbCloud.encodeForFirestore(val);
    }
    if (val === undefined) return null;
    if (val === null || typeof val !== 'object') return val;
    if (Array.isArray(val)) {
      return val.map(function (item) {
        if (Array.isArray(item)) return { __mbNestedArr: encodeForFirestore(item) };
        return encodeForFirestore(item);
      });
    }
    const out = {};
    Object.keys(val).forEach(function (k) {
      const v = val[k];
      if (v !== undefined) out[k] = encodeForFirestore(v);
    });
    return out;
  }

  function decodeFromFirestore(val) {
    const mbCloud = global.MathBank && global.MathBank.cloud;
    if (mbCloud && typeof mbCloud.decodeFromFirestore === 'function') {
      return mbCloud.decodeFromFirestore(val);
    }
    if (val === null || typeof val !== 'object') return val;
    if (Array.isArray(val)) return val.map(decodeFromFirestore);
    const keys = Object.keys(val);
    if (keys.length === 1 && keys[0] === '__mbNestedArr' && Array.isArray(val.__mbNestedArr)) {
      return val.__mbNestedArr.map(decodeFromFirestore);
    }
    const out = {};
    keys.forEach(function (k) { out[k] = decodeFromFirestore(val[k]); });
    return out;
  }

  function detectDeviceHint() {
    try {
      const ua = String(navigator.userAgent || '');
      if (/iPad/i.test(ua)) return 'iPad';
      if (/iPhone/i.test(ua)) return 'iPhone';
      if (/Android/i.test(ua)) return /Mobile/i.test(ua) ? 'Android 폰' : 'Android 태블릿';
      if (/Macintosh/i.test(ua)) return 'Mac';
      if (/Windows/i.test(ua)) return 'Windows PC';
    } catch (_) {}
    return '기기';
  }

  function formatShortTime(isoOrMs) {
    if (!isoOrMs) return '';
    try {
      const d = new Date(isoOrMs);
      if (isNaN(d.getTime())) return '';
      return d.toLocaleString('ko-KR', { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' });
    } catch (_) {
      return '';
    }
  }

  function computeSummary(bundle) {
    const main = (bundle && bundle.mainProfile) || {};
    const myhome = (bundle && bundle.myhome) || null;
    const playground = (bundle && bundle.playground) || null;
    const town = (bundle && bundle.town) || null;
    const mergeRpg = (bundle && bundle.mergeRpg) || null;
    const cards = (main.pokemon && main.pokemon.cards && typeof main.pokemon.cards === 'object')
      ? Object.keys(main.pokemon.cards).length
      : 0;
    return {
      cash: Math.max(0, Math.floor(Number(main.cash) || 0)),
      totalSolved: Math.max(0, Math.floor(Number(main.totalSolved) || 0)),
      dungeonClears: Math.max(0, Math.floor(Number(main.dungeonClears) || 0)),
      heroCount: Array.isArray(main.unlockedHeroes) ? main.unlockedHeroes.length : 1,
      itemCount: Array.isArray(main.unlockedItems) ? main.unlockedItems.length : 1,
      pokemonCount: cards,
      myhomePlaced: myhome && Array.isArray(myhome.placed) ? myhome.placed.length : 0,
      playgroundPlaced: playground && Array.isArray(playground.placed) ? playground.placed.length : 0,
      townPlaced: town && Array.isArray(town.placed) ? town.placed.length : 0,
      mergeStage: mergeRpg && mergeRpg.stage ? Math.max(0, Math.floor(Number(mergeRpg.stage.highestCleared) || 0)) : 0
    };
  }

  function collectLocalBundle(profileId) {
    const pid = String(profileId || (WorldApp.state && WorldApp.state.getActiveProfileId ? WorldApp.state.getActiveProfileId() : 'p1'));
    if (WorldApp.state && typeof WorldApp.state.save === 'function' && WorldApp.state.getActiveProfileId && WorldApp.state.getActiveProfileId() === pid) {
      WorldApp.state.save();
    }
    const keys = getProfileKeys(pid);
    const bundle = {
      mainProfile: readJsonKey(keys.mainProfile),
      myhome: readJsonKey(keys.myhome),
      playground: readJsonKey(keys.playground),
      town: readJsonKey(keys.town),
      mergeRpg: readJsonKey(keys.mergeRpg),
      playTimeUsed: readJsonKey(keys.playTimeUsed),
      arcadeFallback: readJsonKey(keys.arcadeFallback),
      desertDaily: readJsonKey(keys.desertDaily)
    };
    if (!bundle.mainProfile && WorldApp.state && WorldApp.state.getActiveProfileId && WorldApp.state.getActiveProfileId() === pid && typeof WorldApp.state.get === 'function') {
      bundle.mainProfile = JSON.parse(JSON.stringify(WorldApp.state.get()));
    }
    return bundle;
  }

  function getLocalSummary(profileId) {
    const pid = String(profileId || (WorldApp.state && WorldApp.state.getActiveProfileId ? WorldApp.state.getActiveProfileId() : 'p1'));
    const bundle = collectLocalBundle(pid);
    const summary = computeSummary(bundle);
    const hasData = Boolean(bundle.mainProfile);
    return Object.assign({ hasData: hasData, localUpdatedAtMs: getLocalMtime(pid) }, summary);
  }

  function getAuthStatus() {
    const cloud = global.MathBank && global.MathBank.cloud;
    if (!cloud || typeof cloud.getFamilyContext !== 'function') {
      return {
        available: false,
        configured: false,
        signedIn: false,
        uid: null,
        email: '',
        displayName: '',
        familyId: null,
        familyName: '',
        role: 'guest',
        needsOnboarding: false,
        ready: false
      };
    }
    const ctx = cloud.getFamilyContext() || {};
    const ready = Boolean(ctx.signedIn && ctx.familyId && ctx.familyId !== 'local_guest');
    return {
      available: true,
      configured: Boolean(ctx.configured),
      signedIn: Boolean(ctx.signedIn),
      uid: ctx.uid || null,
      email: ctx.email || '',
      displayName: ctx.displayName || '',
      familyId: ctx.familyId || null,
      familyName: ctx.familyName || '',
      role: ctx.role || 'guest',
      needsOnboarding: Boolean(ctx.needsOnboarding),
      ready: ready
    };
  }

  async function requireFirestoreContext() {
    const cloud = global.MathBank && global.MathBank.cloud;
    if (!cloud || typeof cloud.init !== 'function') {
      throw new Error('Firebase 동기화 모듈이 로드되지 않았습니다.');
    }
    const handles = await cloud.init();
    if (!handles || !handles.db || !handles.fsMod) {
      throw new Error('Firebase 설정이 되어 있지 않습니다.');
    }
    const status = getAuthStatus();
    if (!status.signedIn) {
      throw new Error('먼저 구글 로그인을 해 주세요.');
    }
    if (!status.ready) {
      throw new Error('가족 공간에 아직 연결되지 않았습니다. 문제은행(math-bank)에서 가족 생성 또는 합류 코드를 입력해 주세요.');
    }
    return {
      db: handles.db,
      fsMod: handles.fsMod,
      status: status
    };
  }

  function saveDocRef(ctx, profileId) {
    return ctx.fsMod.doc(ctx.db, 'families', ctx.status.familyId, SUBCOLLECTION, String(profileId));
  }

  function prevDocRef(ctx, profileId) {
    return ctx.fsMod.doc(ctx.db, 'families', ctx.status.familyId, SUBCOLLECTION, String(profileId) + '_prev');
  }

  function extractDocMeta(raw, pid) {
    if (!raw || typeof raw !== 'object' || !raw.data || !raw.data.mainProfile) {
      return { exists: false, profileId: pid };
    }
    const summary = raw.summary || computeSummary(raw.data || {});
    return {
      exists: true,
      profileId: pid,
      profileName: raw.profileName || '',
      updatedAt: raw.updatedAt || '',
      updatedAtMs: Number(raw.updatedAtMs) || 0,
      backedUpAt: raw.backedUpAt || '',
      backedUpAtMs: Number(raw.backedUpAtMs) || 0,
      deviceHint: raw.deviceHint || '',
      uploadedByEmail: raw.uploadedByEmail || '',
      summary: summary
    };
  }

  async function signInGoogle() {
    const cloud = global.MathBank && global.MathBank.cloud;
    if (!cloud || typeof cloud.signInGoogle !== 'function') {
      throw new Error('구글 로그인 모듈을 찾을 수 없습니다.');
    }
    await cloud.signInGoogle();
    return getAuthStatus();
  }

  function onAuthChange(cb) {
    if (typeof cb !== 'function') return;
    const cloud = global.MathBank && global.MathBank.cloud;
    if (cloud && typeof cloud.onAuthChange === 'function') {
      cloud.onAuthChange(function () {
        try { cb(getAuthStatus()); } catch (_) {}
      });
    }
  }

  async function fetchCloudMeta(profileId) {
    const pid = String(profileId || (WorldApp.state && WorldApp.state.getActiveProfileId ? WorldApp.state.getActiveProfileId() : 'p1'));
    const ctx = await requireFirestoreContext();
    const [mainSnap, prevSnap] = await Promise.all([
      ctx.fsMod.getDoc(saveDocRef(ctx, pid)),
      ctx.fsMod.getDoc(prevDocRef(ctx, pid)).catch(function () { return null; })
    ]);
    const mainRaw = mainSnap && mainSnap.exists() ? decodeFromFirestore(mainSnap.data()) : null;
    const prevRaw = prevSnap && prevSnap.exists() ? decodeFromFirestore(prevSnap.data()) : null;
    const meta = extractDocMeta(mainRaw, pid);
    meta.prevBackup = extractDocMeta(prevRaw, pid);
    return meta;
  }

  async function inspectUploadRisk(profileId) {
    const pid = String(profileId || (WorldApp.state && WorldApp.state.getActiveProfileId ? WorldApp.state.getActiveProfileId() : 'p1'));
    const localSummary = getLocalSummary(pid);
    const localMtimeMs = getLocalMtime(pid);
    const liveCloudMeta = await fetchCloudMeta(pid);
    const reasons = [];

    if (liveCloudMeta && liveCloudMeta.exists) {
      const cMs = Number(liveCloudMeta.updatedAtMs) || 0;
      if (cMs > 0 && localMtimeMs > 0 && cMs > localMtimeMs + 3000) {
        const tStr = formatShortTime(cMs);
        const dev = liveCloudMeta.deviceHint ? (' · ' + liveCloudMeta.deviceHint) : '';
        reasons.push('클라우드 저장본이 현재 기기보다 더 최신입니다 (' + tStr + dev + ')');
      }
      const cs = liveCloudMeta.summary || {};
      const checks = [
        { key: 'totalSolved', label: '누적 풀이 수' },
        { key: 'dungeonClears', label: '던전 클리어' },
        { key: 'cash', label: '보유 캐쉬' },
        { key: 'heroCount', label: '보유 영웅' },
        { key: 'itemCount', label: '보유 장비' },
        { key: 'pokemonCount', label: '포켓몬 카드' },
        { key: 'mergeStage', label: '머지 최고 스테이지' }
      ];
      checks.forEach(function (c) {
        const cloudVal = Number(cs[c.key] || 0);
        const localVal = Number(localSummary[c.key] || 0);
        if (cloudVal > localVal) {
          reasons.push(c.label + ': 클라우드 ' + cloudVal.toLocaleString('ko-KR') + ' → 현재 기기 ' + localVal.toLocaleString('ko-KR'));
        }
      });
    }

    return {
      hasRisk: reasons.length > 0,
      reasons: reasons,
      liveCloudMeta: liveCloudMeta,
      localSummary: localSummary,
      localUpdatedAtMs: localMtimeMs
    };
  }

  async function uploadProfile(profileId) {
    const pid = String(profileId || (WorldApp.state && WorldApp.state.getActiveProfileId ? WorldApp.state.getActiveProfileId() : 'p1'));
    const ctx = await requireFirestoreContext();
    const bundle = collectLocalBundle(pid);
    if (!bundle.mainProfile) {
      throw new Error('업로드할 로컬 프로필 데이터가 없습니다.');
    }

    const nowMs = Date.now();
    const nowIso = new Date(nowMs).toISOString();

    // 덮어쓰기 직전 기존 클라우드 데이터가 있으면 1세대 백업(_prev)으로 자동 보관
    let prevBackupMeta = { exists: false, profileId: pid };
    try {
      const existingSnap = await ctx.fsMod.getDoc(saveDocRef(ctx, pid));
      if (existingSnap && existingSnap.exists()) {
        const existingRaw = decodeFromFirestore(existingSnap.data());
        if (existingRaw && existingRaw.data && existingRaw.data.mainProfile) {
          const backupDoc = Object.assign({}, existingRaw, {
            backedUpAt: nowIso,
            backedUpAtMs: nowMs
          });
          await ctx.fsMod.setDoc(prevDocRef(ctx, pid), encodeForFirestore(backupDoc));
          prevBackupMeta = extractDocMeta(backupDoc, pid);
        }
      }
    } catch (_) {}

    const summary = computeSummary(bundle);
    const payload = {
      schemaVersion: SCHEMA_VERSION,
      profileId: pid,
      profileName: String(bundle.mainProfile.name || pid),
      updatedAt: nowIso,
      updatedAtMs: nowMs,
      uploadedByUid: ctx.status.uid || '',
      uploadedByEmail: ctx.status.email || '',
      deviceHint: detectDeviceHint(),
      summary: summary,
      data: bundle
    };
    await ctx.fsMod.setDoc(saveDocRef(ctx, pid), encodeForFirestore(payload));
    setLocalMtime(pid, nowMs);

    return {
      ok: true,
      profileId: pid,
      updatedAt: nowIso,
      updatedAtMs: nowMs,
      deviceHint: payload.deviceHint,
      summary: summary,
      prevBackup: prevBackupMeta
    };
  }

  async function restorePrevBackup(profileId) {
    const pid = String(profileId || (WorldApp.state && WorldApp.state.getActiveProfileId ? WorldApp.state.getActiveProfileId() : 'p1'));
    const ctx = await requireFirestoreContext();
    const [mainSnap, prevSnap] = await Promise.all([
      ctx.fsMod.getDoc(saveDocRef(ctx, pid)),
      ctx.fsMod.getDoc(prevDocRef(ctx, pid))
    ]);
    if (!prevSnap || !prevSnap.exists()) {
      throw new Error('복구할 직전 클라우드 백업이 없습니다.');
    }
    const prevRaw = decodeFromFirestore(prevSnap.data());
    if (!prevRaw || !prevRaw.data || !prevRaw.data.mainProfile) {
      throw new Error('직전 백업 데이터 형식이 올바르지 않습니다.');
    }
    const mainRaw = mainSnap && mainSnap.exists() ? decodeFromFirestore(mainSnap.data()) : null;

    const nowMs = Date.now();
    const nowIso = new Date(nowMs).toISOString();
    const restoredDoc = Object.assign({}, prevRaw);
    delete restoredDoc.backedUpAt;
    delete restoredDoc.backedUpAtMs;

    await ctx.fsMod.setDoc(saveDocRef(ctx, pid), encodeForFirestore(restoredDoc));

    let nextPrevMeta = { exists: false, profileId: pid };
    if (mainRaw && mainRaw.data && mainRaw.data.mainProfile) {
      const swappedPrev = Object.assign({}, mainRaw, {
        backedUpAt: nowIso,
        backedUpAtMs: nowMs
      });
      await ctx.fsMod.setDoc(prevDocRef(ctx, pid), encodeForFirestore(swappedPrev));
      nextPrevMeta = extractDocMeta(swappedPrev, pid);
    }

    const restoredMeta = extractDocMeta(restoredDoc, pid);
    restoredMeta.prevBackup = nextPrevMeta;
    return Object.assign({ ok: true }, restoredMeta);
  }

  async function downloadProfile(profileId) {
    const pid = String(profileId || (WorldApp.state && WorldApp.state.getActiveProfileId ? WorldApp.state.getActiveProfileId() : 'p1'));
    const ctx = await requireFirestoreContext();
    const snap = await ctx.fsMod.getDoc(saveDocRef(ctx, pid));
    if (!snap.exists()) {
      throw new Error('클라우드에 저장된 이 프로필 데이터가 없습니다.');
    }
    const raw = decodeFromFirestore(snap.data()) || {};
    const bundle = raw.data;
    if (!bundle || typeof bundle !== 'object' || !bundle.mainProfile) {
      throw new Error('클라우드 저장 데이터 형식이 올바르지 않습니다.');
    }

    // 덮어쓰기 전 현재 기기 로컬 백업 자동 저장
    if (WorldApp.state && typeof WorldApp.state.saveSnapshot === 'function') {
      try { WorldApp.state.saveSnapshot(); } catch (_) {}
    }

    const keys = getProfileKeys(pid);
    writeOrRemoveJsonKey(keys.mainProfile, bundle.mainProfile);
    writeOrRemoveJsonKey(keys.myhome, bundle.myhome);
    writeOrRemoveJsonKey(keys.playground, bundle.playground);
    writeOrRemoveJsonKey(keys.town, bundle.town);
    writeOrRemoveJsonKey(keys.mergeRpg, bundle.mergeRpg);
    writeOrRemoveJsonKey(keys.playTimeUsed, bundle.playTimeUsed);
    writeOrRemoveJsonKey(keys.arcadeFallback, bundle.arcadeFallback);
    writeOrRemoveJsonKey(keys.desertDaily, bundle.desertDaily);

    if (WorldApp.townStore && typeof WorldApp.townStore.clearCache === 'function') {
      try { WorldApp.townStore.clearCache(pid); } catch (_) {}
    }

    if (WorldApp.state) {
      if (WorldApp.state.getActiveProfileId && WorldApp.state.getActiveProfileId() === pid) {
        if (typeof WorldApp.state.reloadActiveProfile === 'function') {
          WorldApp.state.reloadActiveProfile();
        }
      }
    }
    if (WorldApp.mergeRpg && typeof WorldApp.mergeRpg.reloadProfile === 'function') {
      try { WorldApp.mergeRpg.reloadProfile(pid); } catch (_) {}
    }

    setLocalMtime(pid, Number(raw.updatedAtMs) || Date.now());

    const summary = raw.summary || computeSummary(bundle);
    return {
      ok: true,
      profileId: pid,
      updatedAt: raw.updatedAt || '',
      updatedAtMs: Number(raw.updatedAtMs) || 0,
      deviceHint: raw.deviceHint || '',
      summary: summary
    };
  }

  WorldApp.cloudSync = {
    getAuthStatus: getAuthStatus,
    signInGoogle: signInGoogle,
    onAuthChange: onAuthChange,
    getLocalSummary: getLocalSummary,
    fetchCloudMeta: fetchCloudMeta,
    inspectUploadRisk: inspectUploadRisk,
    uploadProfile: uploadProfile,
    restorePrevBackup: restorePrevBackup,
    downloadProfile: downloadProfile
  };
})(window);
