// The turned map: a small chart lies at an angle; the same quarter lies before you. Put the pin on the marked house.
// The rules alone: no drawing, no sound, no words.
import { spring, trail, shuffle, near } from '../../engines/math/1.js';
const N = 6, S = 58, OX = 215 - N * S / 2, OY = 442;
export { N, S, OY };
export default {
  id: 'mmap', mode: 'run', max: 24, run: { rounds: 10 }, sayY: 330,
  create(_, api) {
    const { run, rnd, emit } = api;
    let H, X0, rot, phase, pin, drag = 0, hit = null, fold = { v: 0 }, t = 0, seed = 1, ok = 0, look, drop = { v: 0 }, hover = null, back = 0;
    function next() { const L = run.lv, n = Math.min(15, 8 + (L >> 1)); seed = rnd() * 1e6 | 0; const c = shuffle([...Array(N * N).keys()], rnd).slice(0, n + 3); H = c.slice(0, n).map(k => ({ i: k % N, j: k / N | 0, c: L < 3 ? rnd() * 4 | 0 : L < 6 ? rnd() * 2 | 0 : 0, k: 0 })); H.trees = L < 6 ? c.slice(n).map(k => ({ i: k % N, j: k / N | 0 })) : []; X0 = H[rnd() * n | 0]; const q = [90, 180, 270], a = L < 3 ? q[rnd() * 3 | 0] : L < 6 ? [135, 180, 225, 90, 270][rnd() * 5 | 0] : 60 + rnd() * 240; rot = a * Math.PI / 180; phase = 'ask'; pin = { x: 372, y: 372, tx: 372, ty: 372, r: 0, on: 0 }; hit = hover = null; t = 0; look = L < 4 ? 0 : Math.max(1.8, 5.6 - (L - 4) * .24); fold.v = 0; api.wake(); }
    next();
    const at = o => [OX + (o.i + .5) * S, OY + (o.j + .5) * S];
    return {
      /* what the look may see */
      get hover() { return hover; }, at, get drag() { return drag; }, get phase() { return phase; }, get X0() { return X0; }, get ok() { return ok; }, get hit() { return hit; }, fold, get rot() { return rot; }, get back() { return back; }, get pin() { return pin; }, get seed() { return seed; }, get H() { return H; },
      idle: true,
      down(x, y) { if (phase !== 'ask') return; if (Math.hypot(x - pin.x, y - pin.y + 20) < 60) { drag = 1; pin.on = 1; pin.tx = x; pin.ty = y - 26; emit('take'); } },
      move(x, y) { if (!drag) return; pin.tx = x; pin.ty = y - 26; hover = near(H, x, y - 26, 34, at); },
      up() { if (!drag) return; drag = 0; if (!hover) { pin.tx = 372; pin.ty = 372; pin.on = 0; return; } hit = hover; [pin.tx, pin.ty] = at(hit); phase = 'show'; ok = hit === X0; emit('set'); api.later(260, () => { if (ok) { const [x, y] = at(hit); emit('spark', { x, y }); } if (!run.mark(ok)) api.later(ok ? 1200 : 2400, next); }); },
      probe() { if (phase !== 'ask') return null; const [x, y] = at(X0); return { drag: [[pin.x, pin.y - 10], [x, y + 26]] }; },
      step(dt) { if (!api.paused) t += dt; const hide = phase === 'ask' && look && t > look; if (hide && !fold.k) { fold.k = 1; emit('fold'); } if (!hide) fold.k = 0; spring(fold, hide ? 1 : 0, dt, 90, 15, api.calm); back = phase === 'show' && !ok ? back + dt * 1.1 : 0; trail(pin, dt, 17, api.calm); }
    };
  }
};
