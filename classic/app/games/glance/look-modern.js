// A glance: keep your eyes in the middle; shapes flash around the ring; two of them were the same.
// The painted look. It reads the rules and changes nothing in them.
import { TAU } from '../../engines/math/1.js';
import { shape, PAINTS, put, pic, place, BRASS } from '../../engines/paint/1/play.js';
import { disc, line, glow, shade, wood } from '../../engines/paint/1/kit.js';
import { sky, hills, sea, palm, bush } from '../../engines/paint/1/scene.js';
import { C, R, W8 } from './rules.js';
export default (api, W) => {
  const { bits } = api;
  const P = place((g, X) => { sky(g, X, 760, { sun: [60, 186, 22], top: X.n ? undefined : '#86a9c4', low: '#f2c79a' }); hills(g, X, 770, 60, '#b08c6a', 8); sea(g, X, 766, X.B + 10, '#358c98'); shade(g, 215, 790, 170, 18, .4); for (const s of [-1, 1]) { g.beginPath(); g.moveTo(215 + s * 26, 470); g.lineTo(215 + s * 120, 800); line(g, 20); line(g, 14, '#8a5432'); } wood(g, 60, 784, 310, 22, '#6d4429', { r: 6, up: false }); g.beginPath(); g.arc(...C, R + 14, 0, 7); line(g, 24); line(g, 17, '#c8703c'); g.beginPath(); g.arc(...C, R - 38, 0, 7); line(g, 12); line(g, 7, '#d9a441'); for (let i = 0; i < 8; i++) { const a = i * TAU / 8 - Math.PI / 2 + TAU / 16; g.beginPath(); g.moveTo(...C); g.lineTo(C[0] + Math.cos(a) * (R + 14), C[1] + Math.sin(a) * (R + 14)); line(g, 11); line(g, 6, '#b57a45'); } for (const [x, y] of W8) { shade(g, x + 3, y + 8, 50, 50, .4); disc(g, x, y, 47, 47, BRASS, 3); disc(g, x, y, 37, 37, '#23363e', 2.4); } }, { lamps: () => [[215, 456, 240, .85], [215, 190, 200, .5]],
    dress(g, X) { palm(g, 24, 804, 120, 1); palm(g, 408, 804, 96, .86); for (const [x, y, s, c, d] of [[52, 802, .5, '#d8447f', 2], [384, 800, .5, '', 6]]) bush(g, x, y, s, c, d); g.beginPath(); g.ellipse(215, 812, 260, 9, 0, .1, 3); line(g, 3, 'rgba(240,255,250,.7)'); }
  });
  return {
    on: {
      spark({ p }) { bits.add(...W8[p], 10, { v: 100, r: 3, star: 1, life: .8, col: ['#ffe28a', '#fff'] }); }
    },
    back: g => P.back(g),
    draw(g, _, now, dt) { W8.forEach(([x, y], p) => { const f = W.cur >= 0 && W.fl[W.cur].p === p ? W.fl[W.cur] : W.phase === 'end' ? W.fl.find(f => f.p === p) : null; if (f) { disc(g, x, y, 37, 37, '#fbf2dc', 2.4); shape(g, f.k, x, y, 20, PAINTS[f.c], 2.4); } else if (W.mask >= 0 && W.fl[W.mask].p === p) put(g, pic('gm', 76, 76, g => { g.beginPath(); g.arc(0, 0, 36, 0, 7); g.save(); g.clip(); for (let j = 0; j < 60; j++) { g.fillStyle = PAINTS[j * 7 % 6]; g.fillRect(-38 + (j * 37 % 76), -38 + (j * 53 % 76), 12, 9); } g.restore(); g.beginPath(); g.arc(0, 0, 37, 0, 7); line(g, 2.4); }), x, y); const on = W.pick.includes(p), end = W.phase === 'end' && W.pair.includes(p); if (on || end) { g.beginPath(); g.arc(x, y, 50, 0, 7); line(g, 6, W.phase === 'end' ? end ? '#7fd08a' : '#e2583c' : '#ffe28a'); } }); const s = 1 + (W.phase === 'fix' ? Math.sin(W.t * 8) * .12 : 0); disc(g, ...C, 38, 38, '#2f5f6a', 3); shape(g, 'star', C[0], C[1], 19 * s, '#f0b23a', 2.4); P.light(g, now); if (W.phase === 'flash' || W.phase === 'fix') { g.globalCompositeOperation = 'lighter'; glow(g, ...C, 60, '#ffd98a', .35); g.globalCompositeOperation = 'source-over'; } bits.draw(g, dt); }
  };
};
