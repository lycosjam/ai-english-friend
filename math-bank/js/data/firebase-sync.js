/* =========================================================
   js/data/firebase-sync.js · families/{familyId} Firestore 실시간 동기화 & 오프라인 큐
   - Firestore 중첩 배열(2D 배열 도판) 및 undefined 안전 인코딩/디코딩
   - units / lessons / templates / gameByGrade / byChild(아이별 단원·연산 설정) / recipes 전체 동기화
   - solveEvents 결정론적 ID 보존 + deleteSolveEvent 클라우드 삭제 지원
   ========================================================= */
import { getFirebaseHandles } from './family-auth.js?v=20261219a';

const MathBank = (window.MathBank = window.MathBank || {});

function encodeForFirestore(val) {
  if (val === undefined) return null;
  if (val === null || typeof val !== 'object') return val;
  if (Array.isArray(val)) {
    return val.map((item) => {
      if (Array.isArray(item)) return { __mbNestedArr: encodeForFirestore(item) };
      return encodeForFirestore(item);
    });
  }
  const out = {};
  Object.keys(val).forEach((k) => {
    const v = val[k];
    if (v !== undefined) out[k] = encodeForFirestore(v);
  });
  return out;
}

function decodeFromFirestore(val) {
  if (val === null || typeof val !== 'object') return val;
  if (Array.isArray(val)) return val.map(decodeFromFirestore);
  const keys = Object.keys(val);
  if (keys.length === 1 && keys[0] === '__mbNestedArr' && Array.isArray(val.__mbNestedArr)) {
    return val.__mbNestedArr.map(decodeFromFirestore);
  }
  const out = {};
  keys.forEach((k) => { out[k] = decodeFromFirestore(val[k]); });
  return out;
}

async function requireContext() {
  const h = await getFirebaseHandles();
  if (!h || !h.currentUser || !h.currentFamily || !h.currentFamily.familyId) return null;
  if (h.currentFamily.familyId === 'local_guest') return null;
  return {
    db: h.db,
    fsMod: h.fsMod,
    uid: h.currentUser.uid,
    familyId: h.currentFamily.familyId
  };
}

function famCol(ctx, sub) {
  return ctx.fsMod.collection(ctx.db, 'families', ctx.familyId, sub);
}

function famDoc(ctx, sub, id) {
  return ctx.fsMod.doc(ctx.db, 'families', ctx.familyId, sub, String(id));
}

async function pushChild(child) {
  const ctx = await requireContext();
  if (!ctx || !child || !child.id) return false;
  await ctx.fsMod.setDoc(famDoc(ctx, 'children', child.id), encodeForFirestore(child), { merge: true });
  return true;
}

async function pushDevice(device) {
  const ctx = await requireContext();
  if (!ctx || !device || !device.id) return false;
  await ctx.fsMod.setDoc(famDoc(ctx, 'devices', device.id), encodeForFirestore(device), { merge: true });
  return true;
}

async function pushSheet(sheet) {
  const ctx = await requireContext();
  if (!ctx || !sheet || !sheet.id) return false;
  await ctx.fsMod.setDoc(famDoc(ctx, 'sheets', sheet.id), encodeForFirestore(sheet), { merge: true });
  return true;
}

async function deleteSheet(sheetIdOrObj) {
  const ctx = await requireContext();
  const sheetId = typeof sheetIdOrObj === 'object' && sheetIdOrObj ? sheetIdOrObj.id : sheetIdOrObj;
  if (!ctx || !sheetId) return false;
  await ctx.fsMod.deleteDoc(famDoc(ctx, 'sheets', sheetId));
  try {
    await ctx.fsMod.deleteDoc(famDoc(ctx, 'solveEvents', 'ev_sheet_' + sheetId));
  } catch (_) {}
  return true;
}

async function pushRecipes(recipes) {
  const ctx = await requireContext();
  if (!ctx || !Array.isArray(recipes)) return false;
  await ctx.fsMod.setDoc(famDoc(ctx, 'interopConfig', 'recipes'), {
    list: encodeForFirestore(recipes),
    updatedAt: new Date().toISOString()
  }, { merge: true });
  return true;
}

async function pushWrongNote(note) {
  const ctx = await requireContext();
  if (!ctx || !note || !note.id) return false;
  await ctx.fsMod.setDoc(famDoc(ctx, 'wrongNotes', note.id), encodeForFirestore(note), { merge: true });
  return true;
}

async function deleteWrongNote(noteIdOrObj) {
  const ctx = await requireContext();
  const noteId = typeof noteIdOrObj === 'object' && noteIdOrObj ? noteIdOrObj.id : noteIdOrObj;
  if (!ctx || !noteId) return false;
  await ctx.fsMod.deleteDoc(famDoc(ctx, 'wrongNotes', noteId));
  return true;
}

async function deleteWrongNotesBatch(noteIds) {
  const ctx = await requireContext();
  if (!ctx || !Array.isArray(noteIds) || !noteIds.length) return 0;
  const ids = [];
  const seen = new Set();
  for (const item of noteIds) {
    const id = typeof item === 'object' && item ? item.id : item;
    if (id && !seen.has(String(id))) {
      seen.add(String(id));
      ids.push(String(id));
    }
  }
  if (!ids.length) return 0;

  let deleted = 0;
  if (typeof ctx.fsMod.writeBatch === 'function') {
    const CHUNK = 400;
    for (let i = 0; i < ids.length; i += CHUNK) {
      const slice = ids.slice(i, i + CHUNK);
      const batch = ctx.fsMod.writeBatch(ctx.db);
      for (const id of slice) {
        batch.delete(famDoc(ctx, 'wrongNotes', id));
      }
      await batch.commit();
      deleted += slice.length;
    }
  } else {
    const CHUNK = 20;
    for (let i = 0; i < ids.length; i += CHUNK) {
      const slice = ids.slice(i, i + CHUNK);
      await Promise.all(slice.map((id) => ctx.fsMod.deleteDoc(famDoc(ctx, 'wrongNotes', id))));
      deleted += slice.length;
    }
  }
  return deleted;
}

async function deleteSolveEvent(eventIdOrObj) {
  const ctx = await requireContext();
  const evId = typeof eventIdOrObj === 'object' && eventIdOrObj ? eventIdOrObj.id : eventIdOrObj;
  if (!ctx || !evId) return false;
  await ctx.fsMod.deleteDoc(famDoc(ctx, 'solveEvents', evId));
  return true;
}

async function updateMonthlyRollup(ctx, ev) {
  if (!ev || !ev.childId || !Array.isArray(ev.items)) return;
  const d = new Date(ev.playedAt || Date.now());
  const ym = isNaN(d.getTime())
    ? '000000'
    : (String(d.getFullYear()) + String(d.getMonth() + 1).padStart(2, '0'));
  const docId = ev.childId + '_' + ym;
  const ref = famDoc(ctx, 'statsRollup', docId);

  let calcTotal = 0, calcCorrect = 0, unitTotal = 0, unitCorrect = 0;
  ev.items.forEach((it) => {
    const isCalc = it.kind === 'calc' || it.kind === 'principle';
    const isPass = it.result === 'correct' || it.result === 'unsure';
    if (isCalc) {
      calcTotal++;
      if (isPass) calcCorrect++;
    } else {
      unitTotal++;
      if (isPass) unitCorrect++;
    }
  });

  await ctx.fsMod.setDoc(ref, {
    childId: ev.childId,
    yyyymm: ym,
    calcTotal: ctx.fsMod.increment(calcTotal),
    calcCorrect: ctx.fsMod.increment(calcCorrect),
    unitTotal: ctx.fsMod.increment(unitTotal),
    unitCorrect: ctx.fsMod.increment(unitCorrect),
    updatedAt: new Date().toISOString()
  }, { merge: true });
}

async function pushSolveEvents(events) {
  const ctx = await requireContext();
  if (!ctx || !Array.isArray(events) || !events.length) return false;
  for (const ev of events) {
    const id = ev.id || (ev.source && ev.sessionId
      ? ('ev_' + ev.source + '_' + ev.sessionId)
      : ('ev_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 6)));
    const docData = Object.assign({ id }, ev, { id, familyId: ctx.familyId });
    await ctx.fsMod.setDoc(famDoc(ctx, 'solveEvents', id), encodeForFirestore(docData), { merge: true });
    await updateMonthlyRollup(ctx, docData);
  }
  return true;
}

async function loadInteropOverrides() {
  const ctx = await requireContext();
  if (!ctx) {
    return MathBank.state
      ? MathBank.state.getInteropConfig()
      : { units: {}, lessons: {}, templates: {}, gameByGrade: {}, byChild: {} };
  }
  const snap = await ctx.fsMod.getDoc(famDoc(ctx, 'interopConfig', 'default'));
  return snap.exists()
    ? decodeFromFirestore(snap.data())
    : { units: {}, lessons: {}, templates: {}, gameByGrade: {}, byChild: {} };
}

async function saveInteropOverride({ childId, scope, key, patch }) {
  const ctx = await requireContext();
  if (!ctx || !scope || !key) return false;
  const valid = ['units', 'lessons', 'templates', 'gameByGrade'];
  const bucket = valid.indexOf(scope) !== -1 ? scope : 'templates';
  const fieldPath = childId
    ? { byChild: { [String(childId)]: { [bucket]: { [key]: encodeForFirestore(patch) } } } }
    : { [bucket]: { [key]: encodeForFirestore(patch) } };
  await ctx.fsMod.setDoc(famDoc(ctx, 'interopConfig', 'default'), fieldPath, { merge: true });
  return true;
}

async function saveInteropChildPatch({ childId, patch }) {
  const ctx = await requireContext();
  if (!ctx || !childId || !patch || typeof patch !== 'object') return false;
  const fieldPath = { byChild: { [String(childId)]: encodeForFirestore(patch) } };
  await ctx.fsMod.setDoc(famDoc(ctx, 'interopConfig', 'default'), fieldPath, { merge: true });
  return true;
}

async function flushPendingQueue() {
  const ctx = await requireContext();
  if (!ctx || !MathBank.state) return { flushed: 0 };
  const queue = MathBank.state.readPendingQueue(ctx.familyId);
  if (!queue.length) return { flushed: 0 };

  const remaining = [];
  let flushed = 0;
  for (const op of queue) {
    try {
      if (op.type === 'child') await pushChild(op.payload);
      else if (op.type === 'device') await pushDevice(op.payload);
      else if (op.type === 'sheet') await pushSheet(op.payload);
      else if (op.type === 'sheet_delete') await deleteSheet(op.payload);
      else if (op.type === 'recipes') await pushRecipes(op.payload);
      else if (op.type === 'wrong_note') await pushWrongNote(op.payload);
      else if (op.type === 'wrong_note_delete') await deleteWrongNote(op.payload);
      else if (op.type === 'solve_event') await pushSolveEvents([op.payload]);
      else if (op.type === 'solve_event_delete') await deleteSolveEvent(op.payload);
      else if (op.type === 'interop_override') await saveInteropOverride(op.payload);
      else if (op.type === 'interop_child_patch') await saveInteropChildPatch(op.payload);
      flushed++;
    } catch (_) {
      remaining.push(op);
    }
  }
  MathBank.state.writePendingQueue(remaining, ctx.familyId);
  return { flushed, remaining: remaining.length };
}

async function pushFullLocalCache() {
  const ctx = await requireContext();
  if (!ctx || !MathBank.state) return false;
  const snap = MathBank.state.exportRawSnapshot();

  for (const c of (snap.children || [])) await pushChild(c);
  if (snap.device) await pushDevice(snap.device);
  if (Array.isArray(snap.recipes) && snap.recipes.length) await pushRecipes(snap.recipes);
  for (const s of (snap.sheets || []).slice(0, 60)) await pushSheet(s);
  for (const w of (snap.wrongNotes || [])) await pushWrongNote(w);
  if ((snap.solveEvents || []).length) await pushSolveEvents(snap.solveEvents.slice(0, 100));
  if (snap.interopConfig) {
    await ctx.fsMod.setDoc(famDoc(ctx, 'interopConfig', 'default'), encodeForFirestore(snap.interopConfig), { merge: true });
  }
  return true;
}

async function syncAll() {
  const ctx = await requireContext();
  if (!ctx || !MathBank.state) return { synced: false };

  await flushPendingQueue();

  const [childSnap, sheetSnap, noteSnap, evSnap, interopSnap, recipesSnap] = await Promise.all([
    ctx.fsMod.getDocs(famCol(ctx, 'children')),
    ctx.fsMod.getDocs(ctx.fsMod.query(famCol(ctx, 'sheets'), ctx.fsMod.orderBy('createdAt', 'desc'), ctx.fsMod.limit(100))),
    ctx.fsMod.getDocs(famCol(ctx, 'wrongNotes')),
    ctx.fsMod.getDocs(ctx.fsMod.query(famCol(ctx, 'solveEvents'), ctx.fsMod.orderBy('playedAt', 'desc'), ctx.fsMod.limit(200))),
    ctx.fsMod.getDoc(famDoc(ctx, 'interopConfig', 'default')),
    ctx.fsMod.getDoc(famDoc(ctx, 'interopConfig', 'recipes'))
  ]);

  const remote = {
    children: childSnap.docs.map((d) => decodeFromFirestore(d.data())),
    sheets: sheetSnap.docs.map((d) => decodeFromFirestore(d.data())),
    wrongNotes: noteSnap.docs.map((d) => decodeFromFirestore(d.data())),
    solveEvents: evSnap.docs.map((d) => decodeFromFirestore(d.data())),
    interopConfig: interopSnap.exists()
      ? decodeFromFirestore(interopSnap.data())
      : { units: {}, lessons: {}, templates: {}, gameByGrade: {}, byChild: {} },
    recipes: (recipesSnap.exists() && Array.isArray(recipesSnap.data().list)) ? decodeFromFirestore(recipesSnap.data().list) : null
  };

  MathBank.state.applyRemoteSnapshot(remote);
  return {
    synced: true,
    counts: {
      children: remote.children.length,
      sheets: remote.sheets.length,
      wrongNotes: remote.wrongNotes.length,
      solveEvents: remote.solveEvents.length
    }
  };
}

MathBank.cloud = Object.assign(MathBank.cloud || {}, {
  encodeForFirestore,
  decodeFromFirestore,
  pushChild,
  pushDevice,
  pushSheet,
  deleteSheet,
  pushRecipes,
  pushWrongNote,
  deleteWrongNote,
  deleteWrongNotesBatch,
  deleteSolveEvent,
  pushSolveEvents,
  loadInteropOverrides,
  saveInteropOverride,
  saveInteropChildPatch,
  flushPendingQueue,
  pushFullLocalCache,
  syncAll
});
