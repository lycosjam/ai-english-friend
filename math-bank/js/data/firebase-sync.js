/* =========================================================
   js/data/firebase-sync.js · families/{familyId} Firestore 실시간 동기화 & 오프라인 큐
   - 모든 가족 문서를 /families/{familyId}/{subcollection} 하위에 격리 저장
   - 월별 통계 롤업(statsRollup/{childId}_{YYYYMM}) 자동 업데이트
   ========================================================= */
import { getFirebaseHandles } from './family-auth.js';

const MathBank = (window.MathBank = window.MathBank || {});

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
  await ctx.fsMod.setDoc(famDoc(ctx, 'children', child.id), child, { merge: true });
  return true;
}

async function pushDevice(device) {
  const ctx = await requireContext();
  if (!ctx || !device || !device.id) return false;
  await ctx.fsMod.setDoc(famDoc(ctx, 'devices', device.id), device, { merge: true });
  return true;
}

async function pushSheet(sheet) {
  const ctx = await requireContext();
  if (!ctx || !sheet || !sheet.id) return false;
  // Firestore 문서 크기 한도(1MB) 보호를 위해 문항 내 불필요한 대형 캐시 제외
  const payload = JSON.parse(JSON.stringify(sheet));
  await ctx.fsMod.setDoc(famDoc(ctx, 'sheets', sheet.id), payload, { merge: true });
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
    list: recipes,
    updatedAt: new Date().toISOString()
  }, { merge: true });
  return true;
}

async function pushWrongNote(note) {
  const ctx = await requireContext();
  if (!ctx || !note || !note.id) return false;
  await ctx.fsMod.setDoc(famDoc(ctx, 'wrongNotes', note.id), note, { merge: true });
  return true;
}

async function deleteWrongNote(noteId) {
  const ctx = await requireContext();
  if (!ctx || !noteId) return false;
  await ctx.fsMod.deleteDoc(famDoc(ctx, 'wrongNotes', noteId));
  return true;
}

async function updateMonthlyRollup(ctx, ev) {
  if (!ev || !ev.childId || !Array.isArray(ev.items)) return;
  const d = new Date(ev.playedAt || Date.now());
  const ym = isNaN(d.getTime())
    ? '000000'
    : (String(d.getFullYear()) + String(d.getMonth() + 1).padStart(2, '0'));
  const docId = `${ev.childId}_${ym}`;
  const ref = famDoc(ctx, 'statsRollup', docId);

  let calcTotal = 0, calcCorrect = 0, unitTotal = 0, unitCorrect = 0;
  ev.items.forEach((it) => {
    const isCalc = it.kind === 'calc' || it.kind === 'principle';
    if (isCalc) {
      calcTotal++;
      if (it.result === 'correct') calcCorrect++;
    } else {
      unitTotal++;
      if (it.result === 'correct') unitCorrect++;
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
    const id = ev.id || ('ev_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 6));
    const docData = Object.assign({ id }, ev, { familyId: ctx.familyId });
    await ctx.fsMod.setDoc(famDoc(ctx, 'solveEvents', id), docData, { merge: true });
    await updateMonthlyRollup(ctx, docData);
  }
  return true;
}

async function loadInteropOverrides() {
  const ctx = await requireContext();
  if (!ctx) {
    return MathBank.state ? MathBank.state.getInteropConfig() : { units: {}, templates: {} };
  }
  const snap = await ctx.fsMod.getDoc(famDoc(ctx, 'interopConfig', 'default'));
  return snap.exists() ? snap.data() : { units: {}, templates: {} };
}

async function saveInteropOverride({ scope, key, patch }) {
  const ctx = await requireContext();
  if (!ctx || !scope || !key) return false;
  const fieldPath = scope === 'units' ? { units: { [key]: patch } } : { templates: { [key]: patch } };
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
      else if (op.type === 'interop_override') await saveInteropOverride(op.payload);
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
    await ctx.fsMod.setDoc(famDoc(ctx, 'interopConfig', 'default'), snap.interopConfig, { merge: true });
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
    children: childSnap.docs.map((d) => d.data()),
    sheets: sheetSnap.docs.map((d) => d.data()),
    wrongNotes: noteSnap.docs.map((d) => d.data()),
    solveEvents: evSnap.docs.map((d) => d.data()),
    interopConfig: interopSnap.exists() ? interopSnap.data() : { units: {}, templates: {} },
    recipes: (recipesSnap.exists() && Array.isArray(recipesSnap.data().list)) ? recipesSnap.data().list : null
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
  pushChild,
  pushDevice,
  pushSheet,
  deleteSheet,
  pushRecipes,
  pushWrongNote,
  deleteWrongNote,
  pushSolveEvents,
  loadInteropOverrides,
  saveInteropOverride,
  flushPendingQueue,
  pushFullLocalCache,
  syncAll
});
