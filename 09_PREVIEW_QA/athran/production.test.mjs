// QA only (never shipped): gated stations 13/14/16/23/24 through the official Grand Final Host,
// using the binding layer's id mapping and the locked drivers, with a stub view and minimal DOM.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Host} from '../../02_CORE/host.js';
import {Registry} from '../../02_CORE/registry.js';
import {SaveStore} from '../../02_CORE/save.js';
import {Progress} from '../../02_CORE/progress.js';
import {wrap, PRODUCTION_IDS, LOCKED_IDS} from '../../ATHRAN/regenesis/production/binding.mjs';
import * as b05 from '../../ATHRAN_LOCK/workshops/B05/integration/driver.mjs';
import * as b08 from '../../ATHRAN_LOCK/workshops/B08/src/logic/host-adapter.mjs';

const W = new URL('../../ATHRAN_LOCK/workshops/', import.meta.url);
const J = p => JSON.parse(readFileSync(new URL(p, W)));
const proof = J('B05/tests/logic_proof_internal.json'), research = J('B08/tests/internal/research_results.json');
const WIN = {
  ml10_13: proof.ml10_13.trace.filter(t => t.turn === 'player').map(t => ({type: 'take', i: t.move[0], n: t.move[1]})),
  ml10_14: proof.ml10_14.solution.map(([x, y, z]) => ({type: 'toggle', x, y, z})),
  ml10_16: (() => { const [t, w, [doc]] = proof.ml10_16.solutions[0];
    return [...Array.from({length: 6}, (_, c) => [{type: 'slot', cargo: c, value: t[c]}, {type: 'warehouse', cargo: c, value: w[c]}]).flat(), {type: 'document', value: doc}]; })(),
  ml10_23: research.network.witness.flatMap((pair, tower) => pair.map((fragment, slot) => ({type: 'place', tower, slot, fragment}))),
  ml10_24: research.mechanical.witness.map(({action: [type, index, value]}) => type === 'brace' ? {type, index, position: value} : {type, index, on: value}),
};

// minimal DOM: enough for the locked B05 character guide and the B08 adapter's events
class El extends EventTarget {
  constructor(doc) { super(); this.ownerDocument = doc; this.children = []; this.dataset = {}; this.style = {}; }
  append(...k) { for (const c of k) if (typeof c === 'object') { c.parent = this; this.children.push(c); } }
  appendChild(c) { this.append(c); return c; }
  setAttribute(k, v) { this[k] = v; } removeAttribute(k) { delete this[k]; }
  remove() { if (this.parent) this.parent.children = this.parent.children.filter(x => x !== this); this.parent = null; }
}
class Doc { constructor() { this.defaultView = {CustomEvent}; } createElement() { return new El(this); } }
const memory = () => { const m = new Map(); return {getItem: k => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: k => m.delete(k)}; };

function setup(storage) {
  const views = [];
  const stubView = (target, sid) => { const v = {sid, updates: 0, disposed: false, update() { this.updates++; }, dispose() { this.disposed = true; }}; views.push(v); return v; };
  const registry = new Registry();
  for (const sid of Object.keys(PRODUCTION_IDS))
    registry.register({id: PRODUCTION_IDS[sid], version: 'athran-production-1'}, async () => wrap(sid, sid.startsWith('ml10_2') ? b08 : b05, stubView));
  const progress = new Progress(storage);
  return {host: new Host(registry, {save: new SaveStore(storage), progress}), progress, views};
}

test('production ids map to the locked ids; station 25 has no production id', () => {
  assert.deepEqual(Object.keys(PRODUCTION_IDS).sort(), ['ml10_13', 'ml10_14', 'ml10_16', 'ml10_23', 'ml10_24']);
  for (const [sid, id] of Object.entries(PRODUCTION_IDS)) { assert.equal(id, 'pz_' + sid); assert.ok(LOCKED_IDS[sid]); }
  assert.equal(PRODUCTION_IDS.ml10_25, undefined);
  assert.equal(b05.labId('ml10_13'), LOCKED_IDS.ml10_13);
});

for (const sid of Object.keys(PRODUCTION_IDS)) {
  test(`${sid}: Host save/restore, full solve, progress and reward exactly once`, async () => {
    const storage = memory(), doc = new Doc();
    let {host, progress, views} = setup(storage);
    const id = PRODUCTION_IDS[sid], moves = WIN[sid];
    await host.open(id, doc.createElement('main'));
    host.dispatch(moves[0]);
    assert.equal(host.status().save, 'ok');
    const partial = JSON.stringify(host.snapshot().state);
    host.close();
    assert.equal(views[0].disposed, true, 'view disposed with the session');
    ({host, progress, views} = setup(storage));
    await host.open(id, doc.createElement('main'));
    assert.equal(host.status().restore, 'ok');
    assert.equal(JSON.stringify(host.snapshot().state), partial);
    for (const a of moves.slice(1)) host.dispatch(a);
    assert.equal(host.snapshot().solved, true);
    assert.equal(host.status().reward, true);
    assert.deepEqual(progress.list(), [id]);
    assert.ok(views[0].updates >= moves.length, 'view refreshed after each Host dispatch');
    host.close();
    ({host, progress} = setup(storage));
    await host.open(id, doc.createElement('main'));
    host.dispatch({type: 'hint'});
    assert.equal(host.status().reward, false, 'no second reward');
    assert.deepEqual(progress.list(), [id]);
    host.close();
  });
}

test('preview app never registers station 25 and refuses to record it', () => {
  const app = readFileSync(new URL('../../ATHRAN/regenesis/app.mjs', import.meta.url), 'utf8');
  assert.match(app, /BLOCKED=new Set\(\['pz_ml10_25'\]\)/);
  assert.doesNotMatch(app, /ENTRY\['ml10_25'\]|'25'\]\)ENTRY/);
  for (const m of app.matchAll(/for\(const n of \[([^\]]*)\]\)ENTRY/g)) assert.doesNotMatch(m[1], /'25'/);
});

test('deploy folder does not import witness or proof data', () => {
  for (const f of ['production/binding.mjs', 'production/view-b05.mjs', 'production/view-b08.mjs', 'production/ui.mjs', 'app.mjs']) {
    const s = readFileSync(new URL('../../ATHRAN/regenesis/' + f, import.meta.url), 'utf8');
    const specs = [...s.matchAll(/(?:from\s*|import\(\s*|fetch\(\s*new URL\(\s*|new URL\(\s*)['"`]([^'"`]+)['"`]/g)].map(m => m[1]);
    for (const spec of specs) assert.doesNotMatch(spec, /witness|logic_proof|research_results|INTERNAL_|LEVEL_PROOF|design-enumeration|\/tests?\/|\/proof\//i, f + ' -> ' + spec);
  }
});
