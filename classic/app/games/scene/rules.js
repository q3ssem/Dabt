// Fine details: a cabinet of things, a curtain, and something is no longer as it was.
// The rules alone: no drawing, no sound, no words.
import { spring, shuffle, inBox } from '../../engines/math/1.js';
import { KINDS, hues } from '../../engines/things/1.js';
const X0 = 26, X1 = 404, Y0 = 150, Y1 = 690;
export { X0, X1, Y0, Y1 };
export default {
  id: 'scene', mode: 'run', max: 26, run: { rounds: 8 }, sayY: 610,
  create(_, api) {
    const { run, rnd, emit } = api;
    let S, cols, rows, phase, t, cur = { v: 0 }, need, look, stop = null, btn = { x: 215, y: 790, w: 210, h: 56, t: api.word('learnt') };
    const at = s => [X0 + (s.i + .5) * (X1 - X0) / cols, Y0 + (s.j + 1) * (Y1 - Y0) / rows - 14], size = () => Math.min(92, (X1 - X0) / cols - 6, (Y1 - Y0) / rows - 26);
    const fresh = (av = []) => { for (;;) { const k = KINDS[rnd() * KINDS.length | 0], h = hues(k), v = { k, c: h ? h[rnd() * h.length | 0] : undefined }; if (!av.some(a => a && a.k === k)) return v; } };
    function next() { const L = run.lv, n = Math.min(20, 6 + L); [cols, rows] = n <= 6 ? [3, 2] : n <= 9 ? [3, 3] : n <= 12 ? [4, 3] : n <= 16 ? [4, 4] : [4, 5]; const all = shuffle([...Array(cols * rows).keys()], rnd).slice(0, Math.min(n, cols * rows)); const A = []; S = Array.from({ length: cols * rows }, (_, k) => { const s = { i: k % cols, j: k / cols | 0, a: null, b: null, f: 0 }; if (all.includes(k)) { s.a = fresh(A); A.push(s.a); s.f = rnd() < .5 ? 1 : -1; } return s; }); phase = 'look'; t = 0; look = Math.max(2.4, 2.4 + n * .36 - L * .2); need = Math.min(3, 1 + (L > 4) + (L > 11)); api.hud(need > 1 ? api.word('changes', need === 2 ? api.word('two') : api.word('three')) : api.word('changesOne')); api.wake(); }
    next();
    const FLIP = new Set(['key', 'fish', 'umbrella', 'bird', 'cup', 'sock', 'shell', 'dallah', 'feather', 'oud', 'scissors', 'pomegranate', 'watch', 'boat', 'book', 'sandal'].filter(k => !['umbrella', 'shell', 'scissors', 'boat'].includes(k)));
    function change() { for (const s of S) { s.b = s.a; s.g = s.f; s.ch = 0; } const L = run.lv, full = () => shuffle(S.filter(s => s.b && !s.ch), rnd), empty = () => shuffle(S.filter(s => !s.b && !s.ch), rnd); let left = need, guard = 0; while (left > 0 && guard++ < 99) { const K = shuffle(L < 3 ? ['kind', 'gone', 'hue'] : L < 6 ? ['kind', 'hue', 'gone', 'new', 'swap'] : ['hue', 'flip', 'swap', 'hue', 'new', 'flip'], rnd)[0]; if (K === 'swap') { if (left < 2) continue; const [a, b] = full(); if (!b) continue; [a.b, b.b] = [b.b, a.b]; a.ch = b.ch = 1; left -= 2; continue; } if (K === 'new') { const s = empty()[0]; if (!s) continue; s.b = fresh(S.map(q => q.b)); s.g = 1; s.ch = 1; left--; continue; } const s = K === 'hue' ? full().find(s => hues(s.b.k)) : K === 'flip' ? full().find(s => FLIP.has(s.b.k)) : full()[0]; if (!s) continue; if (K === 'hue') s.b = { k: s.b.k, c: shuffle(hues(s.b.k).filter(c => c !== s.b.c), rnd)[0] }; else if (K === 'flip') s.g = -s.f; else if (K === 'gone') s.b = null; else s.b = fresh(S.map(q => q.b)); s.ch = 1; left--; } }
    function hide() { if (phase !== 'look') return; phase = 'hid'; emit('spark'); api.later(1500, () => { change(); emit('found'); phase = 'find'; t = 0; api.hud(api.word('left', need)); }); }
    return {
      /* what the look may see */
      size, get phase() { return phase; }, get rows() { return rows; }, get S() { return S; }, at, cur, btn,
      idle: true,
      down(x, y) { if (phase === 'look') { if (inBox(x, y, btn, 10) && t > .6) btn.down = 1; return; } if (phase !== 'find' || t < .5) return; const s = S.find(s => { const [X, Y] = at(s), h = (Y1 - Y0) / rows; return Math.abs(x - X) < (X1 - X0) / cols / 2 && y < Y + 14 && y > Y + 14 - h; }); if (!s || s.ok) return; if (s.ch) { s.ok = 1; const [X, Y] = at(s); emit('e3', { X, Y, size }); const left = S.filter(s => s.ch && !s.ok).length; api.hud(left ? api.word('left', left) : ''); emit('e4', { need, left }); if (!left) { phase = 'end'; if (!run.mark(true, 1)) api.later(1300, next); } } else { s.bad = 1; phase = 'end'; if (!run.mark(false)) api.later(2800, next); } },
      up(x, y) { if (btn.down) { btn.down = 0; if (inBox(x, y, btn, 16)) hide(); } },
      probe() { if (phase === 'look') return t > .9 ? { tap: [btn.x, btn.y] } : null; if (phase !== 'find' || t < .7) return null; const s = S.find(s => s.ch && !s.ok); if (!s) return null; const [x, y] = at(s); return { tap: [x, y - size() / 2] }; },
      step(dt) { if (!api.paused) t += dt; if (phase === 'look' && t > look) hide(); spring(cur, phase === 'hid' ? 1 : 0, dt, 60, 13, api.calm); if (phase === 'look') { btn.t = api.word('learntT', Math.max(0, Math.ceil(look - t))); } }
    };
  }
};
