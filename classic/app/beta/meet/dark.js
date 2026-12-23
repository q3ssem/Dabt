// The dark chapter: neither sees their own floor; its map is drawn in the other's room. One walks until a wall is touched.
import SAY from './text.js'; import * as R from './rules.js'; import { feel } from './rules-new.js'; import { at as img } from '../../engines/lab/2/art.js'; import { CHAPTERS } from './story.js'; import { rooms, C, X0, TOP, xy, wallName, block, person, memory, arrow, halo, text } from './parts.js';
const INKS = ['255,206,120', '140,220,255'];
export const scene = (g, b, api) => rooms(g, b, api);
export default function make(api) {
  const { snd } = api; let mv = null, hold = null, glow = null, joy = 0, seen = [new Set(), new Set()], dirs = [1, -1], gait = 0, lay = null, got = [];
  const go = (r, d) => { const f = feel(api.st, api.s, r, d); if (f.way.length < 2) { bump(r, f); return false; } mv = { r, d, f, x: 0, n: f.way.length - 1 }; if (R.DX[d]) dirs[r] = R.DX[d]; api.wake(); return true; };
  const bump = (r, f) => { if (f.bump >= 0) seen[r].add(f.bump); snd.cut('dull', { len: .18, vol: .5, rate: .75 }); api.bump(.12); };
  const land = () => { const { r, d, f } = mv; mv = null; if (f.glass !== undefined) { snd.cut('rocks', { from: .1, len: .3, vol: .5, rate: 1.9, high: 900 }); snd.tone(1800, .2, .05); api.bump(.35); seen[r].add('g' + f.glass); api.puff(...xy(r, f.glass), 7, '200,235,245'); api.say((r ? SAY.glassF : SAY.glassL) + SAY.back, 2200); return; } const was = api.s.k, s = R.apply(api.st, api.s, [r, d]); api.commit(s); bump(r, f); if (s.k !== was) { const n = CHAPTERS[api.idx].mem[r]; got.push({ r, n, t: 0 }); snd.seal(); api.say((r ? SAY.foundF : SAY.foundL) + SAY.memory[n]); } };
  const where = r => { if (mv?.r !== r) return xy(r, api.s.w[r]); const q = Math.min(mv.n - .0001, mv.x), i = Math.floor(q), a = xy(r, mv.f.way[i]), b = xy(r, mv.f.way[i + 1]); return [a[0] + (b[0] - a[0]) * (q - i), a[1] + (b[1] - a[1]) * (q - i)]; };
  return {
    get idle() { return !mv; }, sync(full) { mv = hold = glow = null; got = []; if (full) { joy = 0; seen = [new Set(), new Set()]; } }, rush() { if (mv && mv.f.glass === undefined) land(); mv = hold = null; snd.stop(); },
    down(x, y) { if (api.over || mv) return; glow = null; const [a, b] = [0, 1].map(r => { const [u, w] = xy(r, api.s.w[r]); return Math.hypot(u - x, w - y); }); hold = { r: Math.min(a, b) < 46 ? +(b < a) : y > 392 ? 1 : 0, x, y }; }, move(x, y) { if (!hold) return; const u = x - hold.x, w = y - hold.y; if (Math.max(Math.abs(u), Math.abs(w)) < 22) return; const r = hold.r; hold = null; go(r, Math.abs(u) > Math.abs(w) ? (u > 0 ? 1 : 3) : w > 0 ? 2 : 0); }, up() { hold = null; },
    tick(dt) { let on = !!glow || !api.calm.matches; if (glow && performance.now() - glow.t > 3400) glow = null; got = got.filter(q => (q.t += dt) < 1.2); if (mv) { on = true; mv.x += dt * 6.4; gait += dt * 26; const k = Math.floor(mv.x); if (k !== mv.k && k < mv.n) { mv.k = k; mv.r ? snd.cut('hit', { len: .05, vol: .1, rate: 2.3, high: 700 }) : snd.cut('dull', { len: .07, vol: .22, rate: 1.35 }); } if (mv.x >= mv.n) land(); } if (api.over && joy < 1) { joy = Math.min(1, joy + dt * .7); on = true; } return on; },
    async play([r, d]) { go(r, d); while (mv) await new Promise(q => setTimeout(q, 16)); await new Promise(q => setTimeout(q, 90)); }, glow(m) { glow = { m, t: performance.now() }; },
    draw(g, now, line) { line();
      const st = api.st, s = api.s; lay ||= document.createElement('canvas');
      for (const r of [0, 1]) { const y0 = TOP[r], o = 1 - r, me = where(r), c = INKS[o]; for (const b of st.walls[r]) if (joy || seen[r].has(b)) { g.save(); g.globalAlpha = joy || .95; block(g, wallName(r, b, api.idx), ...xy(r, b)); g.restore(); }
        // the dark of the room, with a small light round its owner
        lay.width = 700; lay.height = 500; const q = lay.getContext('2d'); q.scale(2, 2); q.fillStyle = `rgba(9,10,24,${.8 * (1 - joy)})`; q.fillRect(0, 0, 350, 250); q.globalCompositeOperation = 'destination-out'; const z = q.createRadialGradient(me[0] - X0, me[1] - y0, 6, me[0] - X0, me[1] - y0, 46); z.addColorStop(0, 'rgba(0,0,0,.85)'); z.addColorStop(1, 'rgba(0,0,0,0)'); q.fillStyle = z; q.fillRect(0, 0, 350, 250); g.drawImage(lay, X0, y0, 350, 250);
        img(g, r ? 'rift_b' : 'rift_a', ...xy(r, st.rift), { s: .8 });
        g.fillStyle = 'rgba(18,10,5,.86)'; g.strokeStyle = `rgba(${c},.9)`; g.lineWidth = 1.6; g.beginPath(); g.roundRect(X0 + 105, r ? y0 + 247 : y0 - 20, 140, 25, 11); g.fill(); g.stroke(); text(g, r ? SAY.mapL : SAY.mapF, 215, r ? y0 + 260 : y0 - 7, 15, `rgb(${c})`);
        // the map of the other's floor, in chalk
        g.save(); g.globalAlpha = 1 - joy; for (const b of st.walls[o]) img(g, o ? 'map_wall_b' : 'map_wall_a', ...xy(r, b)); for (const b of st.glass[o]) img(g, o ? 'map_glass_b' : 'map_glass_a', ...xy(r, b)); if (!(s.k >> o & 1)) { const [x, y] = xy(r, st.mem[o]); g.strokeStyle = `rgba(${c},.95)`; g.lineWidth = 2.4; g.setLineDash([5, 6]); g.beginPath(); g.arc(x, y, 19, 0, 7); g.stroke(); g.setLineDash([]); memory(g, CHAPTERS[api.idx].mem[o], x, y, .95); } const [gx, gy] = where(o); g.translate(gx, gy + y0 - TOP[o] + 4); person(g, o, dirs[o], 0, .55); g.restore();
        for (const b of st.glass[r]) if (seen[r].has('g' + b) && !joy) { const [x, y] = xy(r, b); g.strokeStyle = '#ff8a6a'; g.lineWidth = 3; g.beginPath(); g.moveTo(x - 8, y - 8); g.lineTo(x + 8, y + 8); g.moveTo(x + 8, y - 8); g.lineTo(x - 8, y + 8); g.stroke(); }
        g.save(); g.translate(me[0], me[1] + 4); person(g, r, dirs[r], mv?.r === r ? gait : 0); g.restore(); if (glow?.m[0] === r) arrow(g, me[0], me[1], glow.m[1], now); if (joy) halo(g, ...me, 60, '255,235,170', .6 * joy); }
      for (const q of got) { const [x, y] = xy(q.r, st.mem[q.r]); g.save(); g.globalAlpha = Math.max(0, 1 - q.t / 1.2); memory(g, q.n, x, y - 30 - q.t * 26, 1.5); g.restore(); }
    }
  };
}
