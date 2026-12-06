// IDENTITY LOCK — stations 17, 18, 19 (B06) run under the production ids pz_ml10_NN.
// The locked B06 driver derives its station from the workshop id (pz_qa_b06_NN), so this adapter
// passes that id to the driver while the Host, SaveStore and Progress only ever see pz_ml10_NN.
// The engine is imported unchanged.
export const B06_LEGACY = Object.freeze({ml10_17: 'pz_qa_b06_17', ml10_18: 'pz_qa_b06_18', ml10_19: 'pz_qa_b06_19'});

export function lockedIdAdapter(locked, lockedId) {
  return {createDriver: opts => locked.createDriver({...opts, manifest: {...opts.manifest, id: lockedId}})};
}

// One-way, idempotent migration of preview data written under the old ids.
// storage: the preview's namespaced storage wrapper. Never touches any other key.
// - save 'mindlab6:<old>' -> 'mindlab6:<new>' (envelope id rewritten, everything else kept) only when
//   the new key is empty; the old key is then removed. If both exist the new one wins and the old
//   one is left untouched and reported as a conflict (no data is destroyed).
// - progress: the old id is replaced by the new id once; never duplicated.
export function migrateLegacyIds(storage, map = B06_LEGACY, progressKey = 'mindlab6:progress:v1') {
  const report = {saves: [], progress: [], conflicts: [], errors: []};
  for (const [sid, oldId] of Object.entries(map)) {
    const newId = 'pz_' + sid;
    try {
      const oldRaw = storage.getItem('mindlab6:' + oldId);
      if (oldRaw === null) continue;
      if (storage.getItem('mindlab6:' + newId) !== null) { report.conflicts.push({sid, kept: newId, left: oldId}); continue; }
      const env = JSON.parse(oldRaw);
      if (!env || env.id !== oldId || !Object.hasOwn(env, 'state')) { report.errors.push({sid, reason: 'unexpected envelope'}); continue; }
      storage.setItem('mindlab6:' + newId, JSON.stringify({...env, id: newId}));
      if (storage.getItem('mindlab6:' + newId) === null) { report.errors.push({sid, reason: 'write failed'}); continue; }
      storage.removeItem('mindlab6:' + oldId);
      report.saves.push({sid, from: oldId, to: newId});
    } catch (e) { report.errors.push({sid, reason: String(e?.message || e)}); }
  }
  try {
    const raw = storage.getItem(progressKey);
    if (raw !== null) {
      const list = JSON.parse(raw);
      if (Array.isArray(list)) {
        const out = []; let changed = false;
        for (const id of list) {
          const sid = Object.keys(map).find(k => map[k] === id);
          const v = sid ? 'pz_' + sid : id;
          if (v !== id) { changed = true; report.progress.push({from: id, to: v}); }
          if (!out.includes(v)) out.push(v); else changed = true;
        }
        if (changed) storage.setItem(progressKey, JSON.stringify(out));
      }
    }
  } catch (e) { report.errors.push({progress: String(e?.message || e)}); }
  return report;
}
