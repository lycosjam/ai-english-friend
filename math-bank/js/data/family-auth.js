/* =========================================================
   js/data/family-auth.js · 멀티 가족 Google Auth · 6자리 배우자 합류 코드 · 게스트 병합
   - Firebase Modular SDK (CDN, Zero-install GitHub Pages 호환)
   - firebase-config.js 미설정 시 오류 없이 게스트 모드 유지
   ========================================================= */
const MathBank = (window.MathBank = window.MathBank || {});
const cfgRoot = MathBank.firebaseConfig || {};
const fbCfg = cfgRoot.firebase || {};
const SDK_VER = cfgRoot.sdkVersion || '11.0.2';

let app = null;
let auth = null;
let db = null;
let sdkMods = null;

let currentUser = null;
let currentFamily = {
  familyId: MathBank.state ? MathBank.state.getFamilyId() : 'local_guest',
  familyName: MathBank.state ? MathBank.state.getFamilyName() : '우리 가족',
  role: 'guest',
  joinCode: '',
  joinCodeExpiresAt: null
};

const authListeners = [];

function emitAuth() {
  const ctx = getFamilyContext();
  authListeners.forEach((cb) => {
    try { cb(ctx); } catch (_) {}
  });
}

function isConfigured() {
  return Boolean(fbCfg && fbCfg.apiKey && fbCfg.projectId && fbCfg.authDomain);
}

async function initFirebase() {
  if (!isConfigured()) return null;
  if (app && auth && db && sdkMods) return { app, auth, db, ...sdkMods };

  const base = `https://www.gstatic.com/firebasejs/${SDK_VER}`;
  const [appMod, authMod, fsMod] = await Promise.all([
    import(`${base}/firebase-app.js`),
    import(`${base}/firebase-auth.js`),
    import(`${base}/firebase-firestore.js`)
  ]);

  app = appMod.getApps().length ? appMod.getApps()[0] : appMod.initializeApp(fbCfg);
  auth = authMod.getAuth(app);
  db = fsMod.getFirestore(app);
  sdkMods = { appMod, authMod, fsMod };

  authMod.onAuthStateChanged(auth, async (user) => {
    currentUser = user || null;
    if (!user) {
      currentFamily = {
        familyId: 'local_guest',
        familyName: '로컬 체험 모드',
        role: 'guest',
        joinCode: '',
        joinCodeExpiresAt: null
      };
      if (MathBank.state && (!MathBank.state.getFamilyId || MathBank.state.getFamilyId() !== 'local_guest')) {
        MathBank.state.switchFamily('local_guest');
      }
      emitAuth();
      return;
    }
    try {
      await resolveUserFamily(user);
    } catch (err) {
      console.warn('가족 동기화 초기화 오류 (로컬 캐시 유지):', err);
    }
    emitAuth();
  });

  return { app, auth, db, ...sdkMods };
}

async function resolveUserFamily(user) {
  const handles = await initFirebase();
  if (!handles || !user) return null;
  const { fsMod } = handles;
  const userRef = fsMod.doc(db, 'users', user.uid);
  const uSnap = await fsMod.getDoc(userRef);

  if (!uSnap.exists() || !uSnap.data().familyId) {
    currentFamily = {
      familyId: null,
      familyName: '',
      role: 'unassigned',
      joinCode: '',
      joinCodeExpiresAt: null
    };
    return currentFamily;
  }

  const uData = uSnap.data();
  const famRef = fsMod.doc(db, 'families', uData.familyId);
  const fSnap = await fsMod.getDoc(famRef);
  const fData = fSnap.exists() ? fSnap.data() : {};

  currentFamily = {
    familyId: uData.familyId,
    familyName: fData.name || '우리 가족',
    role: uData.role || 'parent',
    joinCode: fData.joinCode || '',
    joinCodeExpiresAt: fData.joinCodeExpiresAt && fData.joinCodeExpiresAt.toDate
      ? fData.joinCodeExpiresAt.toDate().toISOString()
      : null
  };

  if (MathBank.state) {
    MathBank.state.switchFamily(currentFamily.familyId);
    MathBank.state.setFamilyName(currentFamily.familyName);
  }
  if (!window.__MATH_WORLD_LIGHT_SYNC__ && MathBank.cloud && typeof MathBank.cloud.syncAll === 'function') {
    MathBank.cloud.syncAll().catch(() => {});
  }
  return currentFamily;
}

async function signInGoogle() {
  const handles = await initFirebase();
  if (!handles) throw new Error('Firebase 설정(firebase-config.js)이 아직 입력되지 않았습니다.');
  const provider = new handles.authMod.GoogleAuthProvider();
  const cred = await handles.authMod.signInWithPopup(auth, provider);
  currentUser = cred.user;
  await resolveUserFamily(currentUser);
  emitAuth();
  return getFamilyContext();
}

async function signOut() {
  const handles = await initFirebase();
  if (handles && auth) {
    await handles.authMod.signOut(auth);
  }
  currentUser = null;
  currentFamily = { familyId: 'local_guest', familyName: '로컬 체험 모드', role: 'guest', joinCode: '', joinCodeExpiresAt: null };
  if (MathBank.state) MathBank.state.switchFamily('local_guest');
  emitAuth();
}

function make6DigitCode() {
  const arr = new Uint32Array(1);
  if (window.crypto && window.crypto.getRandomValues) {
    window.crypto.getRandomValues(arr);
    return String(100000 + (arr[0] % 900000));
  }
  return String(Math.floor(100000 + Math.random() * 900000));
}

async function createFamily(opts = {}) {
  const handles = await initFirebase();
  if (!handles || !currentUser) throw new Error('먼저 구글 로그인을 해 주세요.');
  const { fsMod } = handles;
  const inviteCode = String(opts.inviteCode || '').trim().toUpperCase();
  if (cfgRoot.inviteRequired && !inviteCode) {
    throw new Error('초대 코드를 입력해 주세요.');
  }

  const familyId = 'fam_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 7);
  const familyName = String(opts.familyName || '우리 가족').trim();
  const nowTs = fsMod.serverTimestamp();

  await fsMod.setDoc(fsMod.doc(db, 'families', familyId), {
    name: familyName,
    ownerUid: currentUser.uid,
    memberUids: [currentUser.uid],
    inviteCode: inviteCode,
    joinCode: null,
    joinCodeExpiresAt: null,
    createdAt: nowTs,
    updatedAt: nowTs
  });

  await fsMod.setDoc(fsMod.doc(db, 'users', currentUser.uid), {
    email: currentUser.email || '',
    displayName: currentUser.displayName || '',
    familyId: familyId,
    role: 'owner',
    joinedAt: nowTs
  }, { merge: true });

  currentFamily = {
    familyId,
    familyName,
    role: 'owner',
    joinCode: '',
    joinCodeExpiresAt: null
  };

  if (MathBank.state) {
    MathBank.state.switchFamily(familyId);
    MathBank.state.setFamilyName(familyName);
  }
  if (opts.mergeGuest !== false) {
    await mergeGuestToCloud();
  }
  emitAuth();
  return getFamilyContext();
}

async function issueJoinCode() {
  const handles = await initFirebase();
  if (!handles || !currentUser || !currentFamily.familyId) {
    throw new Error('가족 공간에 로그인한 상태에서만 합류 코드를 발급할 수 있습니다.');
  }
  const { fsMod } = handles;
  const code = make6DigitCode();
  const expiresDate = new Date(Date.now() + 24 * 60 * 60 * 1000);
  const expiresTs = fsMod.Timestamp.fromDate(expiresDate);

  await fsMod.setDoc(fsMod.doc(db, 'joinCodes', code), {
    familyId: currentFamily.familyId,
    familyName: currentFamily.familyName,
    expiresAt: expiresTs,
    createdBy: currentUser.uid
  });

  await fsMod.updateDoc(fsMod.doc(db, 'families', currentFamily.familyId), {
    joinCode: code,
    joinCodeExpiresAt: expiresTs,
    updatedAt: fsMod.serverTimestamp()
  });

  currentFamily.joinCode = code;
  currentFamily.joinCodeExpiresAt = expiresDate.toISOString();
  emitAuth();
  return { code, expiresAt: currentFamily.joinCodeExpiresAt };
}

async function joinFamilyByCode(rawCode, opts = {}) {
  const handles = await initFirebase();
  if (!handles || !currentUser) throw new Error('먼저 구글 로그인을 해 주세요.');
  const { fsMod } = handles;
  const code = String(rawCode || '').replace(/\D/g, '').trim();
  if (code.length !== 6) throw new Error('6자리 숫자 합류 코드를 입력해 주세요.');

  const codeSnap = await fsMod.getDoc(fsMod.doc(db, 'joinCodes', code));
  if (!codeSnap.exists()) throw new Error('존재하지 않거나 만료된 합류 코드입니다.');
  const info = codeSnap.data();
  if (info.expiresAt && info.expiresAt.toDate && info.expiresAt.toDate().getTime() < Date.now()) {
    throw new Error('유효 기간(24시간)이 지난 합류 코드입니다. 새 코드를 발급받아 주세요.');
  }

  const targetFamilyId = info.familyId;
  await fsMod.updateDoc(fsMod.doc(db, 'families', targetFamilyId), {
    memberUids: fsMod.arrayUnion(currentUser.uid),
    lastJoinedProof: `${currentUser.uid}:${code}`,
    updatedAt: fsMod.serverTimestamp()
  });

  await fsMod.setDoc(fsMod.doc(db, 'users', currentUser.uid), {
    email: currentUser.email || '',
    displayName: currentUser.displayName || '',
    familyId: targetFamilyId,
    role: 'parent',
    joinedAt: fsMod.serverTimestamp()
  }, { merge: true });

  await resolveUserFamily(currentUser);
  if (opts.mergeGuest) {
    await mergeGuestToCloud();
  }
  emitAuth();
  return getFamilyContext();
}

async function mergeGuestToCloud() {
  if (!MathBank.state || !currentUser || !currentFamily.familyId) return { merged: false };
  const guest = MathBank.state.readGuestDataForMerge();
  if (!guest) return { merged: false };

  MathBank.state.applyRemoteSnapshot(guest);
  if (MathBank.cloud && typeof MathBank.cloud.pushFullLocalCache === 'function') {
    await MathBank.cloud.pushFullLocalCache();
  }
  MathBank.state.clearGuestCacheAfterMerge();
  return {
    merged: true,
    sheets: (guest.sheets || []).length,
    wrongNotes: (guest.wrongNotes || []).length,
    events: (guest.solveEvents || []).length
  };
}

function getFamilyContext() {
  return {
    configured: isConfigured(),
    signedIn: Boolean(currentUser),
    uid: currentUser ? currentUser.uid : null,
    email: currentUser ? (currentUser.email || '') : '',
    displayName: currentUser ? (currentUser.displayName || '') : '',
    familyId: currentFamily.familyId,
    familyName: currentFamily.familyName,
    role: currentFamily.role,
    joinCode: currentFamily.joinCode,
    joinCodeExpiresAt: currentFamily.joinCodeExpiresAt,
    needsOnboarding: Boolean(currentUser && !currentFamily.familyId)
  };
}

export async function getFirebaseHandles() {
  const handles = await initFirebase();
  return handles ? { ...handles, currentUser, currentFamily } : null;
}

MathBank.cloud = Object.assign(MathBank.cloud || {}, {
  isConfigured,
  init: initFirebase,
  signInGoogle,
  signOut,
  createFamily,
  issueJoinCode,
  joinFamilyByCode,
  mergeGuestToCloud,
  getFamilyContext,
  getUid: () => (currentUser ? currentUser.uid : null),
  onAuthChange: (cb) => { if (typeof cb === 'function') authListeners.push(cb); }
});

// 설정이 입력된 경우 백그라운드 자동 초기화
if (isConfigured()) {
  initFirebase().catch(() => {});
}
