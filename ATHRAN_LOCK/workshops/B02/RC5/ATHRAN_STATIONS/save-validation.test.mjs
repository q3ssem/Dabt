import {test} from 'node:test';
import assert from 'node:assert/strict';

for (const id of ['04','05','06']) {
  test(`ml10_${id} rejects sparse and unknown-version saves atomically`, async () => {
    const {createEngine} = await import(`./ml10_${id}/engine.mjs`);
    const engine = createEngine();
    const before = engine.serialize();
    for (const save of [
      {...before, positions: Array(6)},
      {...before, version: 'future'},
    ]) {
      assert.equal(engine.validateState(save), false);
      assert.throws(() => engine.restore(save), /invalid save/);
      assert.deepEqual(engine.serialize(), before);
    }
    const {version, ...legacy} = before;
    assert.equal(engine.validateState(legacy), true);
    engine.restore(legacy);
    assert.deepEqual(engine.serialize(), before);
  });
}
