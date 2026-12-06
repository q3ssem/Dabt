import {createSession} from './rules.mjs';

const fixtureIds = Object.freeze({
  pz_qa_b08_23: 'ml10_23',
  pz_qa_b08_24: 'ml10_24',
});

export function createDriver({target, scope, signal, manifest}) {
  const stationId = Object.hasOwn(fixtureIds, manifest.id) && fixtureIds[manifest.id];
  if (!stationId) throw new Error('B08 adapter requires the registered workshop fixture ID');
  const session = createSession(stationId);
  let mounted = false;
  let disposed = false;

  function active() {
    if (disposed || signal?.aborted) throw new Error('B08 driver disposed');
  }

  function emit(snapshot) {
    const Event = target.ownerDocument?.defaultView?.CustomEvent;
    if (mounted && Event) {
      target.dispatchEvent(new Event('b08:state', {bubbles:true, detail:snapshot}));
    }
    return snapshot;
  }

  return Object.freeze({
    mount() {
      active();
      if (mounted) return;
      mounted = true;
      scope.add(() => { mounted = false; });
      emit(session.snapshot());
    },
    dispose() { disposed = true; mounted = false; },
    snapshot: session.snapshot,
    isSolved: session.isSolved,
    serialize: session.serialize,
    validateState: session.validateState,
    restore(payload) {
      active();
      if (!session.restore(payload)) throw new Error('Invalid B08 save');
      emit(session.snapshot());
    },
    dispatch(action) {
      active();
      if (!mounted) throw new Error('B08 driver has no mount');
      return emit(session.dispatch(action));
    },
  });
}
