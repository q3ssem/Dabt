// The lighthouse code: it flashes in four colours; give the same colours back, forward or backward.
// The rules alone: no drawing, no sound, no words.
import { shuffle } from '../../engines/math/1.js';
const AT = [[365, 778], [265, 778], [165, 778], [65, 778]];
export default {
  id: 'code', mode: 'run', max: 24, run: { rounds: 10 }, sayY: 300,
  create(_, api) {
    const { run, rnd, emit } = api;
    let seq, back, phase, i, shine = 0, col = 0, press = null, lit = [0, 0, 0, 0], dots = [], gen = 0, unit, LAMP = AT.slice(), pos = AT.map(a => [...a]);
    async function next() { const id = ++gen, L = run.lv, n = Math.min(14, 4 + Math.floor(L * .5)); do seq = Array.from({ length: n }, () => rnd() * 4 | 0); while (new Set(seq).size < 3 || seq.some((c, k) => k > 1 && c === seq[k - 1] && c === seq[k - 2])); back = L > 3 && rnd() < .5; unit = Math.max(.13, .4 - L * .017); LAMP = L > 8 ? shuffle(AT, rnd) : AT.slice(); phase = 'show'; dots = []; i = 0; api.hud(''); await api.wait(800); for (const c of seq) { while (api.paused && id === gen) await api.wait(100); if (id !== gen || phase !== 'show') return; col = c; shine = 1; const T = unit * 1000; emit('flash', { c, T }); await api.wait(T); if (id !== gen) return; shine = .001; await api.wait(unit * 420 + 50); } if (id !== gen) return; phase = 'say'; seq = back ? seq.slice().reverse() : seq; api.say(back ? api.word('nowReverse') : api.word('yourTurn'), 1200); api.wake(); }
    next();
    function give(c) { if (phase !== 'say') return; const w = seq[i], ok = w === c; dots.push({ c, ok, want: w }); i++; if (!ok) { phase = 'end'; dots = [...dots, ...seq.slice(i).map(w => ({ want: w, c: w, ok: 1, ghost: 1 }))]; if (!run.mark(false)) api.later(2300, next); } else if (i === seq.length) { phase = 'end'; emit('spark'); if (!run.mark(true)) api.later(1100, next); } }
    return {
      /* what the look may see */
      pos, get press() { return press; }, lit, get shine() { return shine; }, get col() { return col; }, get back() { return back; }, get phase() { return phase; }, get seq() { return seq; }, get dots() { return dots; },
      idle: true,
      close() { gen++; },
      down(x, y) { if (phase !== 'say') return; let c = -1, m = 62; LAMP.forEach(([a, b], k) => { const d = Math.hypot(x - a, y - b); if (d < m) { m = d; c = k; } }); if (c < 0) return; press = { c }; lit[c] = 1; emit('press', { c }); api.buzz(6); give(c); },
      up() { press = null; },
      probe() { return phase === 'say' ? { tap: LAMP[seq[i]], hold: 40, rest: 60 } : null; },
      step(dt) { if (shine > 0 && shine < 1) shine = 0; for (let k = 0; k < 4; k++) { const e = api.calm ? 1 : Math.min(1, dt * 9); pos[k][0] += (LAMP[k][0] - pos[k][0]) * e; pos[k][1] += (LAMP[k][1] - pos[k][1]) * e; const on = press?.c === k; lit[k] = on ? 1 : Math.max(0, lit[k] - dt * 3.6); } }
    };
  }
};
