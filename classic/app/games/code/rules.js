// The lighthouse code: four lamps light one after the other, each in its own place; touch the same lamps in the same order.
// The rules alone: no drawing, no sound, no words.
const AT = [[365, 778], [265, 778], [165, 778], [65, 778]], GAP = 250;
/** a level: every third one adds a lamp to the row, and the two between only light it a little shorter. Never longer nor quicker than the same number was before 3.0.0 */
export const ladder = lv => ({ n: 3 + Math.floor((lv - 1) / 3), unit: .62 - .06 * ((lv - 1) % 3) });
export default {
  id: 'code', mode: 'run', max: 24, run: { rounds: 10 }, sayY: 300,
  create(_, api) {
    const { run, rnd, emit } = api;
    let seq = [], phase, i, on = -1, press = null, miss = null, lit = [0, 0, 0, 0], gen = 0;
    /** one lamp shines for ms, with its own note */
    async function shine(c, ms, id) { on = c; emit('flash', { c, T: ms }); await api.wait(ms); if (id === gen) on = -1; }
    async function next() {
      const id = ++gen, { n, unit } = ladder(run.lv), kinds = n > 3 ? 3 : 2;
      do seq = Array.from({ length: n }, () => rnd() * 4 | 0); while (new Set(seq).size < kinds || seq.some((c, k) => k > 1 && c === seq[k - 1] && c === seq[k - 2]));
      phase = 'show'; miss = null; on = -1; i = 0; api.hud(''); if (!run.i) api.say(api.word('watch'), 1500); await api.wait(run.i ? 800 : 1300);
      for (const c of seq) { while (api.paused && id === gen) await api.wait(100); if (id !== gen) return; await shine(c, unit * 1000, id); if (id !== gen) return; await api.wait(GAP); }
      if (id !== gen) return; phase = 'say'; api.say(api.word('yourTurn'), 1200); api.wake();
    }
    /** after a wrong touch the right lamp shines, so the eye learns where it was */
    async function show(c) { const id = gen; await api.wait(600); if (id !== gen) return; miss = { ...miss, shown: true }; await shine(c, 900, id); }
    function give(c) { if (phase !== 'say') return; const want = seq[i]; i++; if (c !== want) { phase = 'end'; miss = { c, want, shown: false }; show(want); if (!run.mark(false)) api.later(2100, next); } else if (i === seq.length) { phase = 'end'; emit('spark'); if (!run.mark(true)) api.later(1100, next); } }
    next();
    return {
      /* what the look may see */
      pos: AT, get press() { return press; }, lit, get on() { return on; }, get miss() { return miss; }, get phase() { return phase; }, get seq() { return seq; },
      idle: true,
      close() { gen++; },
      down(x, y) { if (phase !== 'say') return; let c = -1, m = 62; AT.forEach(([a, b], k) => { const d = Math.hypot(x - a, y - b); if (d < m) { m = d; c = k; } }); if (c < 0) return; press = { c }; emit('press', { c }); api.buzz(6); give(c); },
      up() { press = null; },
      probe() { return phase === 'say' ? { tap: AT[seq[i]], hold: 40, rest: 60 } : null; },
      step(dt) { for (let k = 0; k < 4; k++) lit[k] = on === k || press?.c === k ? 1 : Math.max(0, lit[k] - dt * 6); }
    };
  }
};
