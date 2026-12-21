import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { access } from 'node:fs/promises';
import test from 'node:test';

const counts = { parking: 40, pipes: 20, wind: 20, river: 7 };
const mini = new URL('../mini/', import.meta.url);
const engineeringModule = new URL('engineering-stages.mjs', mini);
const hasEngineering = existsSync(engineeringModule);

for (const [game, count] of Object.entries(counts)) {
  test(`${game} retains its regular stage bank`, async () => {
    const { stages, mount } = await import(new URL(`${game}/game.mjs`, mini));
    assert.equal(typeof mount, 'function');
    assert.equal(stages.length, count);
    assert.equal(new Set(stages.map(stage => stage.id)).size, count);
  });
}

test('the standalone entry points are present', async () => {
  for (const entry of ['index.html', 'games/player.html', 'OPEN_REVIEW.html',
    'mini/river/proto/pixi-lab/gait.html']) {
    await access(new URL(`../${entry}`, import.meta.url));
  }
});

test('the optional engineering bank is separate and has art for every stage', {
  skip: !hasEngineering,
}, async () => {
  const { engineeringStages } = await import(engineeringModule);
  for (const game of Object.keys(counts)) {
    const extra = engineeringStages(game);
    assert.equal(extra.length, game === 'river' ? 0 : 4);
    for (const stage of extra) {
      await access(new URL(`assets/stage-engineering/${stage.id.toLowerCase()}.webp`, mini));
    }
  }
});
