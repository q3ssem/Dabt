import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {Host} from './fixture-core/host.js';
import {Registry} from './fixture-core/registry.js';
import {SaveStore} from './fixture-core/save.js';
import {Progress} from './fixture-core/progress.js';
import {createSession} from '../src/logic/rules.mjs';
import {createDriver} from '../src/logic/host-adapter.mjs';

const research = JSON.parse(readFileSync(new URL('./internal/research_results.json', import.meta.url)));
const actions = {
  23: research.network.witness.flatMap((pair, tower) =>
    pair.map((fragment, slot) => ({type:'place', tower, slot, fragment}))),
  24: research.mechanical.witness.map(({action:[type,index,value]}) =>
    type === 'brace' ? {type, index, position:value} : {type, index, on:value}),
};

for (const n of [23,24,25]) {
  test(`ml10_${n} refuses sparse save data without changing state`, () => {
    const s = createSession(`ml10_${n}`);
    const saved = s.serialize();
    const bad = Array(saved.state.length);
    assert.equal(s.validateState({...saved, state:bad}), false);
    assert.equal(s.restore({...saved, state:bad}), false);
    assert.deepEqual(s.serialize(), saved);
    if (n === 23) {
      const sparseRow = [Array(2), ...saved.state.slice(1)];
      assert.equal(s.validateState({...saved, state:sparseRow}), false);
    }
  });
}

for (const n of [23,24]) {
  test(`ml10_${n} isolated Host round-trip, lifecycle and single reward`, async () => {
    const data = new Map();
    const storage = {getItem:k=>data.get(k) ?? null, setItem:(k,v)=>data.set(k,v)};
    const registry = new Registry();
    const progress = new Progress(storage);
    const host = new Host(registry, {save:new SaveStore(storage), progress});
    const id = `pz_qa_b08_${n}`;
    registry.register({id, version:'engine-lock-r01'}, async () => ({createDriver}));
    let roots = 0;
    const target = {ownerDocument:{createElement:()=>({remove(){roots--;}})},appendChild(){roots++;}};
    await host.open(id,target);
    host.dispatch(actions[n][0]);
    const partial = host.snapshot().state;
    host.close();
    assert.equal(roots,0);
    await host.open(id,target);
    assert.deepEqual(host.snapshot().state,partial);
    assert.equal(host.status().restore,'ok');
    for (const action of actions[n].slice(1)) host.dispatch(action);
    assert.equal(host.snapshot().solved,true);
    assert.equal(host.status().reward,true);
    host.close();
    await host.open(id,target);
    host.dispatch({type:'reset'});
    for (const action of actions[n]) host.dispatch(action);
    assert.equal(host.status().reward,false);
    assert.deepEqual(progress.list(),[id]);
    host.close();
    assert.equal(roots,0);
  });
}

test('the oath research model has no eligible Host adapter', () => {
  for (const id of ['pz_qa_b08_25','pz_ml10_25','pz_ml10_23']) {
    assert.throws(() => createDriver({manifest:{id}}), /fixture ID/);
  }
});
