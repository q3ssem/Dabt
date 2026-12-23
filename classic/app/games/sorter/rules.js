// The rule factory: pieces ride the belt; throw each to the right bin, but the rule at the gate keeps changing.
// The rules alone: no drawing, no sound, no words.
const BIN = [[356, 666], [74, 666]];
export { BIN };
export default {
  id: 'sorter', mode: 'run', max: 30, sayY: 262, run: { secs: 70, first: 3, ups: 4 },
  create(_, api) {
    const { run, rnd, emit } = api;
    const CUE = { color: api.word('colour'), shape: api.word('shape'), count: api.word('count'), fill: api.word('fill') }, L0 = run.lv, cs = [0, 1, 2, 3].sort(() => rnd() - .5).slice(0, 2);
    const sh = ['circle', 'star', 'square', 'tri'].sort(() => rnd() - .5).slice(0, 2), F = { color: cs, shape: sh, count: [1, 2], fill: [0, 1] };
    let rules, rule = 'color', q = null, t = 0, flyers = [], sw = 1, left = 0, belt = 0, drag = null, wait = .8, pop = [0, 0], nudge = 0;
    const set = () => run.lv < 4 ? ['color', 'shape'] : run.lv < 10 ? ['color', 'shape', 'count'] : ['color', 'shape', 'count', 'fill'];
    const change = f => { const o = set().filter(r => r !== rule); rule = o[rnd() * o.length | 0]; sw = 0; left = run.lv < 3 ? 4 + (rnd() * 2 | 0) : run.lv < 9 ? 2 + (rnd() * 3 | 0) : 1 + (rnd() * 2 | 0); if (!f) { emit('flip'); } };
    change(1);
    const spawn = () => { if (left-- <= 0) change(); const b = () => rnd() * 2 | 0; q = { color: b(), shape: b(), count: b(), fill: run.lv >= 10 ? b() : 0, x: 215, y: 236, vx: 0, T: Math.max(.62, 1.95 - run.lv * .062), t: 0 }; if (rnd() < .6) q[set().find(r => r !== rule)] = 1 - q[rule]; };
    function send(s) { if (!q || run.over) return; const ok = q[rule] === s; if (ok) run.rt(q.t * q.T); flyers.push({ v: q, s, x: q.x, y: q.y, t: 0, ok }); q = null; emit('swipe'); if (!ok) api.say(api.word('rule') + CUE[rule], 900); run.mark(ok, 1); if (ok) emit('take'); else emit('no'); wait = Math.max(.07, .3 - run.lv * .014) + (ok ? 0 : .4); }
    return {
      /* what the look may see */
      get belt() { return belt; }, pop, set, get rule() { return rule; }, cs, sh, get q() { return q; }, get nudge() { return nudge; }, get flyers() { return flyers; }, get sw() { return sw; }, CUE,
      idle: true,
      down(x, y) { if (q && y > 300) drag = { x, y, v: performance.now() }; },
      move(x, y) { if (!drag || !q) return; nudge = x - drag.x; if (Math.abs(nudge) > 54) { send(nudge > 0 ? 0 : 1); drag = null; nudge = 0; } },
      up(x, y) { if (drag && q && Math.abs(x - drag.x) < 14) { if (y > 560 && x > 270) send(0); else if (y > 560 && x < 160) send(1); } drag = null; nudge = 0; },
      probe() { if (!q || q.t < .25) return null; const s = q[rule]; return { drag: [[215, 480], [215 + (s ? -90 : 90), 480]], n: 3, hold: 0, rest: 20 }; },
      step(dt) { const stop = api.paused; if (!stop && !run.over) { run.tick(dt); belt += dt * (110 + run.lv * 9); if (!q && (wait -= dt) <= 0) spawn(); if (q) { q.t += dt / q.T; if (q.t >= 1) { flyers.push({ v: q, s: 2, x: q.x, y: 660, t: 0 }); q = null; wait = .5; api.say(api.word('fell'), 900); run.mark(false); } } } sw = Math.min(1, sw + dt * 5); BIN.forEach(([x, y], s) => { pop[s] = Math.max(0, pop[s] - dt * 3.4); }); if (q) { const e = q.t; const y = 262 + e * 398; q.y = y; q.x = 215 + nudge * .5; } for (const f of flyers) { f.t += dt * 2.6; if (f.t >= 1 && !f.d) { f.d = 1; pop[f.s] = 1; emit('fell'); if (f.ok) emit('spark', { f }); } } flyers = flyers.filter(f => f.t < 1.05); }
    };
  }
};
