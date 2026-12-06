// Binding layer for the gated Atheran stations 13, 14, 16 (B05) and 23, 24 (B08).
// The locked drivers and rules are imported unchanged. This layer only:
//  1. maps the production runtime id pz_ml10_NN to the id the locked driver accepts,
//  2. mounts the production view next to the locked driver's own output,
//  3. re-renders the view after every Host-driven dispatch/restore.
// It never mutates game state, never validates a solution and never awards; the Host does that.
const W = new URL('../../../ATHRAN_LOCK/workshops/', import.meta.url);

export const PRODUCTION_IDS = Object.freeze({
  ml10_13: 'pz_ml10_13', ml10_14: 'pz_ml10_14', ml10_16: 'pz_ml10_16',
  ml10_23: 'pz_ml10_23', ml10_24: 'pz_ml10_24',
});
// ids the locked drivers accept (B05 driver.mjs labId(); B08 host-adapter fixtureIds)
export const LOCKED_IDS = Object.freeze({
  ml10_13: 'pz_b05_lab_ml10_13', ml10_14: 'pz_b05_lab_ml10_14', ml10_16: 'pz_b05_lab_ml10_16',
  ml10_23: 'pz_qa_b08_23', ml10_24: 'pz_qa_b08_24',
});

export function wrap(stationId, locked, mountView) {
  return {
    createDriver(opts) {
      const inner = locked.createDriver({...opts, manifest: {...opts.manifest, id: LOCKED_IDS[stationId]}});
      let view = null, last = null;
      const refresh = (action, outcome) => { if (view) view.update(inner.snapshot(), {action, outcome: outcome ?? last}); };
      return Object.freeze({
        mount() {
          const r = inner.mount();
          view = mountView(opts.target, stationId, {signal: opts.signal});
          refresh(null, null);
          return r;
        },
        dispose() { view?.dispose(); view = null; inner.dispose(); },
        snapshot: () => inner.snapshot(),
        isSolved: () => inner.isSolved(),
        serialize: () => inner.serialize(),
        validateState: d => inner.validateState(d),
        restore(d) { last = inner.restore(d); refresh(null, last); return last; },
        dispatch(action) { last = inner.dispatch(action); refresh(action, last); return last; },
      });
    },
  };
}

export async function b05Module(stationId) {
  const [locked, view] = await Promise.all([import(new URL('B05/integration/driver.mjs', W)), import('./view-b05.mjs')]);
  return wrap(stationId, locked, view.mountB05View);
}
export async function b08Module(stationId) {
  const [locked, view] = await Promise.all([import(new URL('B08/src/logic/host-adapter.mjs', W)), import('./view-b08.mjs')]);
  await view.loadB08Characters();
  return wrap(stationId, locked, view.mountB08View);
}
