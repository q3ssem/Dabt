// The classic look: for each game a calm page with the cards it needs, and the pieces known from the old set: marbles, tiles, dots.
import { INK, fade, blend, rr, line, disc, shade, pal, pane, wash, rng } from './kit.js';
import { BOARD, lighthouse } from './scene.js';
const TAU = Math.PI * 2;
const tint = (c, a) => blend(pal().surf, c, a);
const lines = (g, x0, y0, x1, y1, s, c = fade(pal().mute, .22)) => { g.beginPath(); for (let x = x0 + s; x < x1 - 1; x += s) { g.moveTo(x, y0); g.lineTo(x, y1); } for (let y = y0 + s; y < y1 - 1; y += s) { g.moveTo(x0, y); g.lineTo(x1, y); } g.strokeStyle = c; g.lineWidth = 1.2; g.stroke(); };
Object.assign(BOARD, {
  guard(g, X, P) { pane(g, 14, 238, 402, 502, 24); g.save(); rr(g, 14, 238, 402, 502, 24); g.clip(); g.beginPath(); g.moveTo(176, 330); g.lineTo(254, 330); g.lineTo(424, 760); g.lineTo(6, 760); g.closePath(); g.fillStyle = P.soft; g.fill(); line(g, 2, P.edge); g.setLineDash([14, 16]); g.beginPath(); g.moveTo(215, 340); g.lineTo(215, 740); line(g, 3, P.edge); g.setLineDash([]); g.beginPath(); g.moveTo(118, 466); g.lineTo(312, 466); line(g, 5, P.accent); g.restore(); },
  driver(g, X, P) { const y = 236; pane(g, X.L - 4, y, X.R - X.L + 8, X.B - y + 30, 26, tint('#79a35a', .34)); g.save(); rr(g, X.L - 4, y, X.R - X.L + 8, X.B - y + 30, 26); g.clip(); for (let i = 0; i < 9; i++) { const a = 336 + (i / 9) ** 1.6 * 620, b = 336 + ((i + .5) / 9) ** 1.6 * 620; g.fillStyle = fade('#5f8a44', .13); g.fillRect(X.L, a, X.R - X.L, b - a); } g.fillStyle = tint('#6aa6c4', .3); g.fillRect(X.L, y, X.R - X.L, 100); g.restore(); g.beginPath(); g.moveTo(X.L, 336); g.lineTo(X.R, 336); line(g, 2, fade('#4f7a3c', .5)); },
  compass(g, X, P) { pane(g, 14, 546, 402, 316, 24); },
  nav(g, X, P) { pane(g, -20, 262, 470, 440, 0, P.surf); },
  mmap(g, X, P) { pane(g, 14, 118, 402, 290, 24); },
  mot(g, X, P) { pane(g, 14, 196, 402, 580, 24, tint('#6c9bd0', .13)); lines(g, 14, 196, 416, 776, 50); },
  radar(g, X, P) { pane(g, 10, 246, 410, 412, 28); g.beginPath(); g.arc(215, 452, 194, 0, 7); g.fillStyle = P.edge; g.fill(); },
  code(g, X, P) { pane(g, 14, 128, 402, 500, 24, tint('#5b9fc0', .2)); g.save(); rr(g, 14, 128, 402, 500, 24); g.clip(); g.fillStyle = tint('#3f8a96', .42); g.fillRect(14, 512, 402, 120); g.beginPath(); g.ellipse(215, 524, 128, 30, 0, 0, 7); g.fillStyle = tint('#a08258', .6); g.fill(); line(g, 2, fade(INK, .4)); lighthouse(g, 215, 520, 330, X.n, '#c8452e'); g.restore(); },
  rings(g, X, P) { pane(g, 14, 128, 402, 616, 24); },
  rhythm(g, X, P) { pane(g, 14, 590, 402, 220, 24); },
  scene(g, X, P) { pane(g, 8, 126, 414, 606, 24); },
  crash(g, X, P) { pane(g, 8, 178, 414, 620, 24); },
  nback(g, X, P) { pane(g, 26, 208, 378, 380, 24); for (let i = 0; i < 9; i++) { rr(g, 103 + (i % 3) * 112 - 50, 286 + (i / 3 | 0) * 112 - 50, 100, 100, 14); g.fillStyle = P.well; g.fill(); line(g, 1.6, P.edge); } },
  deduce(g, X, P) { pane(g, 60, 136, 310, 284, 24); },
  fold(g, X, P) { pane(g, 22, 126, 386, 316, 24, tint('#3f8a96', .16)); lines(g, 22, 126, 408, 442, 22); pane(g, 82, 468, 266, 264, 20); },
  symspan(g, X, P) { pane(g, 48, 213, 334, 334, 22); },
  matrix(g, X, P) { pane(g, 42, 133, 346, 346, 22); },
  series(g, X, P) { pane(g, 10, 140, 410, 322, 24); },
  conf(g, X, P) { pane(g, 14, 214, 196, 284, 24); pane(g, 220, 214, 196, 284, 24); pane(g, 14, 574, 402, 150, 24); },
  sorter(g, X, P) { },
  juggle(g, X, P) { pane(g, 14, 176, 402, 656, 24, tint('#6c9bd0', .13)); lines(g, 14, 176, 416, 832, 50); },
  glance(g, X, P) { pane(g, 14, 254, 402, 404, 28); for (let i = 0; i < 8; i++) { const a = i * TAU / 8 - Math.PI / 2, x = 215 + Math.cos(a) * 152, y = 456 + Math.sin(a) * 152; rr(g, x - 42, y - 42, 84, 84, 16); g.fillStyle = P.well; g.fill(); g.setLineDash([6, 6]); line(g, 1.8, P.edge); g.setLineDash([]); } },
  piano(g, X, P) { pane(g, 14, 168, 402, 330, 24); g.beginPath(); for (let i = 0; i < 5; i++) { g.moveTo(40, 270 + i * 22); g.lineTo(390, 270 + i * 22); } line(g, 1.8, P.edge); for (const [x, y] of [[80, 347], [140, 325], [200, 303], [262, 314], [330, 281]]) { g.save(); g.translate(x, y); g.rotate(-.35); g.beginPath(); g.ellipse(0, 0, 11, 8, 0, 0, 7); g.fillStyle = P.mute; g.fill(); g.restore(); g.beginPath(); g.moveTo(x + 10, y); g.lineTo(x + 10, y - 52); line(g, 2.4, P.mute); } },
  xword(g, X, P) { pane(g, 8, 118, 414, 392, 22); },
  faces() { }, hood(g, X, P) { pane(g, 6, 372, 418, 268, 24); }
});
