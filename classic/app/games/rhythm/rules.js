// The harbour's rhythm: listen to the drum, the bell and the hammer, then play it back in time.
// The rules alone: no drawing, no sound, no words.
const PAD = [[215, 700], [350, 690], [80, 690]];
export { PAD };
export default {
  id: 'rhythm', mode: 'run', max: 22, run: { rounds: 8 }, sayY: 330,
  create(_, api) {
    const { run, rnd, emit } = api;
    const HIT = [() => { emit('drum'); }, () => { emit('bell'); }, () => { emit('clap'); }];
    let seq, len, beat, phase, taps, T0, gen = 0, kick = [{ v: 0 }, { v: 0 }, { v: 0 }], now0 = 0, playAt = 0, shown = 0;
    const nI = () => run.lv < 3 ? 1 : run.lv < 7 ? 2 : 3, tol = () => Math.max(.07, .165 - run.lv * .006), strike = k => { HIT[k](); kick[k].v = 1; kick[k].s = 0; };
    async function next() { const id = ++gen, L = run.lv; len = L < 4 ? 8 : L < 10 ? 12 : 16; beat = Math.max(.165, .27 - L * .005); const n = Math.min(12, 3 + Math.round(L * .45)); let s; do { s = [0]; while (s.length < n) { const k = 1 + (rnd() * (len - 1) | 0); if (!s.includes(k) && (L > 7 || k % 2 === 0 || rnd() < .3)) s.push(k); } s.sort((a, b) => a - b); } while (s.every((v, i) => !i || v - s[i - 1] === s[1] - s[0]) && n > 2); seq = s.map(k => ({ t: k * beat, k: rnd() * nI() | 0 })); taps = []; phase = 'hear'; shown = 0; api.say(api.word('listen'), 900); await api.wait(1100); for (let rep = 0; rep < (L < 2 ? 2 : 1); rep++) { playAt = performance.now(); for (let i = 0; i < seq.length; i++) { while (performance.now() - playAt < seq[i].t * 1000) { await api.wait(4); if (id !== gen) return; } while (api.paused) { await api.wait(60); playAt += 60; } strike(seq[i].k); shown = i + 1; } await api.wait(900); if (id !== gen) return; } phase = 'play'; T0 = 0; api.say(api.word('yourTurn'), 1000); api.wake(); }
    next();
    function judge() { if (phase !== 'play') return; phase = 'end'; const e = tol(); taps.forEach((q, i) => { const s = seq[i]; q.ok = s && s.k === q.k && Math.abs(q.t - s.t) < e; }); const ok = taps.length === seq.length && taps.every(q => q.ok); if (ok) emit('spark'); if (!run.mark(ok)) api.later(ok ? 1700 : 2800, next); }
    return {
      /* what the look may see */
      nI, kick, get len() { return len; }, get beat() { return beat; }, get phase() { return phase; }, get seq() { return seq; }, get shown() { return shown; }, get taps() { return taps; },
      idle: true,
      close() { gen++; },
      down(x, y) { let c = -1, m = 78; for (let k = 0; k < nI(); k++) { const d = Math.hypot(x - PAD[k][0], y - PAD[k][1]); if (d < m) { m = d; c = k; } } if (c < 0 || phase !== 'play') { if (c >= 0) strike(c); return; } strike(c); api.buzz(8); const n = performance.now(); if (!taps.length) T0 = n; taps.push({ k: c, t: (n - T0) / 1000 }); if (taps.length >= seq.length) { const id = gen; setTimeout(() => id === gen && judge(), 380); } },
      probe() { if (phase !== 'play' || taps.length >= seq.length) return null; const s = seq[taps.length]; return !taps.length || performance.now() - T0 > s.t * 1000 - 18 ? { tap: PAD[s.k], hold: 5, rest: 1 } : null; },
      step(dt, paused, now) { if (phase === 'play' && taps.length && performance.now() - T0 > (seq.at(-1).t + 1.4) * 1000) judge(); for (const k of kick) { k.v = Math.max(0, k.v - dt * 5); } }
    };
  }
};
