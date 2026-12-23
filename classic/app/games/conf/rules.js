// Are you sure? Two jars open for a moment; say which holds more, and say how far you trust yourself.
// The rules alone: no drawing, no sound, no words.
import { spring, mix, clamp, inBox } from '../../engines/math/1.js';
const J = [[318, 356], [112, 356]], BAR = [215, 668, 330];
export { J, BAR };
export default {
  id: 'conf', mode: 'run', max: 28, run: { rounds: 14 }, sayY: 440,
  create(_, api) {
    const { run, rnd, emit } = api;
    let n, dots, phase, t, v = 0, drag = 0, lid = { v: 1 }, coins = 0, show = 0, last = 0, hist = [], big, T, btn = { x: 215, y: 802, w: 200, h: 58, t: api.word('myCall'), s: 21 }, vis = { v: 0 };
    function next() { const L = run.lv, base = 14 + Math.min(26, L) + rnd() * 8 | 0, r = 1 + Math.max(.05, .42 * .89 ** L); big = rnd() * 2 | 0; const hi = Math.max(base + 1, Math.round(base * r)); n = big ? [base, hi] : [hi, base]; T = Math.max(.25, .85 - L * .032); dots = n.map((k, j) => { const small = j === big && rnd() < .5, s = (small ? 5.4 : 6.6) * Math.min(1, 28 / Math.max(k, 18) + .32), D = []; for (let i = 0; i < k; i++) { let q, c = 0; do { q = [(rnd() - .5) * 112, -rnd() * 132 + 54]; } while ((Math.abs(q[0]) > 52 - Math.max(0, -q[1] - 58) * .8 || D.some(d => Math.hypot(d[0] - q[0], d[1] - q[1]) < s * 1.9)) && c++ < 220); D.push([...q, s * (.86 + rnd() * .28), rnd() * 6 | 0]); } return D; }); dots.id = rnd(); phase = 'wait'; t = 0; v = 0; vis.v = 0; show = 0; api.wake(); }
    next();
    function bet() { if (phase !== 'ask' || Math.abs(v) < .04) return; const ch = v > 0 ? 0 : 1, c = Math.abs(v), ok = ch === big; phase = 'end'; hist.push([.5 + c / 2, ok]); last = Math.round(ok ? 10 * c * (2 - c) : -10 * c * (1 + c)); coins += last; show = 1; api.hud(api.word('points', coins)); emit('next'); if (ok) { for (let i = 0; i < Math.max(1, last); i++) emit('coin'); } const over = run.mark(ok); if (over) return; api.later(1500, next); }
    const fin = run.finish;
    run.finish = () => { const a = hist.reduce((s, h) => s + h[0], 0) / hist.length, b = hist.filter(h => h[1]).length / hist.length, d = Math.round((a - b) * 100); fin({ title: Math.abs(d) <= 7 ? api.word('calibrated') : d > 0 ? api.word('over') : api.word('under'), text: api.word('summary', hist.filter(h => h[1]).length, hist.length, Math.round(b * 100), Math.round(a * 100), coins) }); };
    const setV = x => { const q = clamp((x - BAR[0]) / (BAR[2] / 2), -1, 1), s = Math.round(q * 10); if (Math.round(v * 10) !== s) emit('slide', { s }); v = q; };
    return {
      /* what the look may see */
      lid, get dots() { return dots; }, get phase() { return phase; }, get big() { return big; }, get n() { return n; }, vis, get v() { return v; }, get show() { return show; }, get last() { return last; }, btn,
      idle: true,
      down(x, y) { if (inBox(x, y, btn)) { btn.down = 1; return; } if (phase === 'ask' && y > 600 && y < 760) { drag = 1; setV(x); } else if (phase === 'ask') J.forEach(([X, Y], j) => { if (Math.abs(x - X) < 90 && Math.abs(y - Y) < 130) setV(BAR[0] + (j ? -1 : 1) * 40); }); },
      move(x) { if (drag) setV(x); },
      up(x, y) { drag = 0; if (btn.down) { btn.down = 0; if (inBox(x, y, btn, 14)) bet(); } },
      probe() { if (phase !== 'ask') return null; const s = big ? -1 : 1; return v * s < .5 ? { drag: [[BAR[0] + v * BAR[2] / 2, BAR[1]], [BAR[0] + s * BAR[2] * .4, BAR[1]]], n: 4, hold: 30 } : { tap: [btn.x, btn.y] }; },
      step(dt) { if (!api.paused) t += dt; if (phase === 'wait' && t > .55) { phase = 'look'; t = 0; emit('show'); } if (phase === 'look' && t > T) { phase = 'ask'; t = 0; emit('decide'); } const open = phase === 'look' || phase === 'end'; spring(lid, open ? 0 : 1, dt, 260, 24, api.calm); vis.v = mix(vis.v, v, Math.min(1, dt * 16)); const m = Math.abs(v); if (show > 0) { show = Math.max(0, show - dt * .7); } btn.on = phase === 'ask' && m > .04; }
    };
  }
};
