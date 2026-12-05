// Replay accepted source actions through the authored engine to validate a save.
export function replayModel({ create, act, hint }, definition) {
  const initial = () => ({ schema: 1, actions: [] });

  function load(raw) {
    if (raw?.schema !== 1 || !Array.isArray(raw.actions) || raw.actions.length > 10000) return null;
    let state = create(definition);
    for (const action of raw.actions) {
      const result = act(state, action);
      if (!result.accepted) return null;
      state = result.state;
    }
    return state;
  }

  return {
    initial,
    restore: raw => load(raw) ? { schema: 1, actions: structuredClone(raw.actions) } : initial(),
    snapshot: load,
    won: raw => load(raw)?.won === true,
    hint: raw => hint(load(raw)),
    transition(raw, action) {
      if (action.type === 'hint') return { state: raw };
      if (action.type === 'undo') {
        return { state: { ...raw, actions: raw.actions.slice(0, -1) } };
      }
      if (raw.actions.length >= 10000) return { state: raw, error: 'بلغت المحاولة أقصى عدد من الحركات.' };
      const result = act(load(raw), action);
      if (!result.accepted) return { state: raw, error: result.message || 'هذه الحركة غير متاحة.' };
      return { state: { ...raw, actions: [...raw.actions, action] }, error: result.error, message: result.message };
    }
  };
}
