// Adapt a source factory with a boolean dispatch and a read-only snapshot.
export function actionLogModel(factory) {
  const initial = () => ({ schema: 1, actions: [] });
  function load(raw) {
    if (raw?.schema !== 1 || !Array.isArray(raw.actions) || raw.actions.length > 10000) return null;
    const engine = factory();
    for (const action of raw.actions) {
      if (!engine.dispatch(action)) return null;
    }
    return engine;
  }
  return {
    initial,
    restore: raw => load(raw) ? { schema: 1, actions: structuredClone(raw.actions) } : initial(),
    snapshot: raw => load(raw)?.snapshot(),
    won: raw => load(raw)?.snapshot().solved === true,
    hint: raw => load(raw)?.hint(),
    transition(raw, action) {
      const engine = load(raw);
      if (action.type === 'hint' || action.type === 'check') return { state: raw };
      if (!engine || raw.actions.length >= 10000 || !engine.dispatch(action)) {
        return { state: raw, error: 'هذا الاختيار لا يغيّر الحالة.' };
      }
      return { state: { ...raw, actions: [...raw.actions, action] } };
    }
  };
}
