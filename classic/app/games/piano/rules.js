// The player: hear a melody, then play it from memory on an old upright piano.
// The rules alone: no drawing, no sound, no words.
import { clamp } from '../../engines/math/1.js';
const F = [262, 294, 330, 349, 392, 440, 494, 523], KW = 48, K0 = 215 - 4 * KW, KY = 560, KH = 236;
export { KW, K0, KY, KH };
export default {
  id: 'piano', mode: 'run', max: 22, run: { rounds: 8 }, sayY: 316,
  create(_, api) {
    const { run, rnd, emit } = api;
    let seq, i, phase, dn = Array(8).fill(0), gen = 0, wrong = -1, held = new Map();
    const note = (k, v = 1) => { const f = F[k]; emit('note', { f, v }); dn[k] = 1; };
    async function next() { const id = ++gen, L = run.lv, n = Math.min(14, 3 + Math.ceil(L * .6)); let k = 2 + (rnd() * 4 | 0); seq = [k]; while (seq.length < n) { const r = rnd(), s = r < .55 ? 1 : r < .8 ? 2 : r < .9 ? 3 : 0; k += (rnd() < .5 ? -1 : 1) * s; if (k < 0) k = 1 + (rnd() * 2 | 0); if (k > 7) k = 6 - (rnd() * 2 | 0); seq.push(k); } i = 0; wrong = -1; phase = 'hear'; api.hud(api.word('notes', n)); await api.wait(900); const beat = Math.max(190, 440 - L * 13); for (let j = 0; j < n; j++) { while (api.paused) await api.wait(80); if (id !== gen) return; note(seq[j]); if (L >= 6 && j) dn[seq[j]] = 0; i = j + 1; await api.wait(beat); } await api.wait(250); if (id !== gen) return; i = 0; phase = 'play'; api.say(api.word('yourTurn'), 900); api.wake(); }
    next();
    const key = (x, y) => y > KY - 10 && y < KY + KH + 26 ? clamp(Math.floor((x - K0) / KW), 0, 7) : -1;
    return {
      /* what the look may see */
      dn, get phase() { return phase; }, get wrong() { return wrong; }, get seq() { return seq; }, get i() { return i; },
      idle: true,
      multi: true,
      close() { gen++; },
      down(x, y, id) { const k = key(x, y); if (k < 0) return; note(k); held.set(id, k); if (phase !== 'play') return; if (seq[i] === k) { i++; api.buzz(6); if (i === seq.length) { phase = 'end'; emit('spark'); api.later(420, () => { if (!run.mark(true)) api.later(1100, next); }); } } else { phase = 'end'; wrong = k; const id2 = gen; api.later(300, () => { if (!run.mark(false)) api.later(2300, next); }); } },
      up(x, y, id) { held.delete(id); },
      probe() { return phase === 'play' ? { tap: [K0 + (seq[i] + .5) * KW, KY + 180], rest: 100 } : null; },
      step(dt) { for (let k = 0; k < 8; k++) { const on = [...held.values()].includes(k); dn[k] = on ? 1 : Math.max(0, dn[k] - dt * 3.4); } }
    };
  }
};
