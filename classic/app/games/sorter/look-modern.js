// The rule factory: pieces ride the belt; throw each to the right bin, but the rule at the gate keeps changing.
// The hand-painted look (R23). It reads the rules and changes nothing in them.
import { clamp, mix, ease } from '../../engines/math/1.js';
import { put, pic, PAINTS, shape as flat, text, place, line, shade, disc } from '../../engines/paint/1/play.js';
import { art, ground, board } from '../../engines/hand/1.js';
import { props, piece, shape } from '../../engines/props/1.js';
import { BIN } from './rules.js';
const A = await art('bg', 'belt', 'bin', 'roller', 'side'); await props('tile', 'shapes');
/* a painted shape has only a thin line of its own colour: a dark edge goes under it, so that every colour stands clear of every ground */
const edged = (g, k, x, y, s, c, r = 0, w = 1.8) => { for (let i = 0; i < 8; i++) shape(g, k, x + Math.cos(i * Math.PI / 4) * w, y + Math.sin(i * Math.PI / 4) * w, s, '#24140c', 0, r); shape(g, k, x, y, s, c, 0, r); };
export default (api, W) => {
  const { bits } = api, fine = g => { g.imageSmoothingQuality = 'high'; return g; };
  /* the floor of the picture begins at 757: it is drawn 41 points higher, under the foot of the belt and the barrels */
  const P = place((g, X) => { fine(g); ground(g, A.bg, X); g.save(); g.beginPath(); g.rect(X.L, 716, X.R - X.L, X.B - 716); g.clip(); g.translate(0, -41); ground(g, A.bg, { ...X, T: 0, B: X.B + 41 }); g.restore(); shade(g, 215, 722, 116, 14, .6); for (const [x] of BIN) shade(g, x, 731, 62, 11, .6); }, { lamps: () => [[0, 190, 190, .95], [430, 190, 190, .95], [215, 470, 230, .85], [215, 740, 250, .7]] });
  /* a rail of the belt, and a roller at each end */
  const rail = () => pic('rail', 30, 476, g => fine(g).drawImage(A.side, 0, 0, 72, 960, -13, -236, 26, 472), 1), roll = w => pic('roll' + w, w * 2 + 4, 40, g => fine(g).drawImage(A.roller, -w, -w * .16, w * 2, w * .32), 1);
  const img = v => pic(`so${W.cs}${W.sh}${v.color}${v.shape}${v.count}${v.fill}${W.set().includes('count')}`, 96, 102, g => { g.fillStyle = 'rgba(16,8,6,.45)'; g.beginPath(); g.roundRect(-40, -35, 82, 80, 13); g.fill(); piece(g, 'tile', 0, 0, 84, 84); g.beginPath(); g.roundRect(-41.4, -41.4, 82.8, 82.8, 13); line(g, 2.2); const c = PAINTS[W.cs[v.color]], k = W.sh[v.shape], n = W.set().includes('count') ? v.count + 1 : 1; for (const [x, s] of n === 1 ? [[0, 25]] : [[-17.5, 16], [17.5, 16]]) { edged(g, k, x, 0, s, c); if (v.fill) flat(g, k, x, k === 'tri' ? s * .1 : 0, s * .48, '#fbecca', 1.6); } }, 1);
  return {
    on: {
      spark({ f }) { bits.add(...[BIN[f.s][0], BIN[f.s][1] - 46], 7, { v: 90, r: 2.6, star: 1, life: .6, col: ['#ffe28a', '#fff'] }); }
    },
    back: g => P.back(g),
    draw(g, _, now, dt) {
      /* the belt runs under the pieces: the painted ribs go by in a strip that widens towards the player */
      g.save(); g.beginPath(); g.moveTo(153, 250); g.lineTo(277, 250); g.lineTo(297, 690); g.lineTo(133, 690); g.closePath(); g.save(); g.clip(); for (let y = 250 + (W.belt % 164) - 164; y < 690; y += 164) g.drawImage(A.belt, 0, 0, 410, 410, 133, y, 164, 164.4); const l = g.createLinearGradient(0, 250, 0, 690); l.addColorStop(0, 'rgba(10,6,4,.6)'); l.addColorStop(.25, 'rgba(10,6,4,.15)'); l.addColorStop(1, 'rgba(10,6,4,.35)'); g.fillStyle = l; g.fillRect(130, 250, 170, 440); g.restore(); line(g, 3); g.restore();
      for (const s of [-1, 1]) put(g, rail(), 215 + s * 81, 476, 1, -s * .0454); put(g, roll(82), 215, 250); put(g, roll(104), 215, 692);
      BIN.forEach(([x, y], s) => {
        const k = 1 + Math.sin(W.pop[s] * Math.PI) * .07, m = W.set(), n = m.length, Wd = 28; put(g, pic('bin' + s, 150, 156, g => fine(g).drawImage(A.bin, -184 * .39, -76, 368 * .39, 384 * .39), 1), x, y, k);
        piece(g, 'tile', x, y + 3, n * Wd + 14, 42); g.beginPath(); g.roundRect(x - n * Wd / 2 - 6, y - 17, n * Wd + 12, 40, 7); line(g, 2);
        m.forEach((r, i) => { const X = x + ((n - 1) / 2 - i) * Wd, Y = y + 3; if (r === W.rule) { g.beginPath(); g.roundRect(X - 14, Y - 16, 28, 32, 6); g.fillStyle = 'rgba(240,164,40,.62)'; g.fill(); line(g, 1.6, 'rgba(120,60,10,.7)'); } if (r === 'color') { g.beginPath(); g.ellipse(X, Y, 10.5, 9.5, .4, 0, 7); g.fillStyle = PAINTS[W.cs[s]]; g.fill(); line(g, 1.8); } else if (r === 'shape') put(g, pic('sb' + W.sh[s], 32, 32, g => edged(g, W.sh[s], 0, 0, 10.5, '#8d7863', 0, 1.4), 1), X, Y); else if (r === 'count') text(g, String(s + 1), X, Y, 22, '#3a281e'); else { disc(g, X, Y, 10, 10, '#7d6a58', 1.8); if (s) disc(g, X, Y, 4.5, 4.5, '#fbf2dc', 1.4); } });
      });
      if (W.q) { const e = W.q.t; const y = 262 + e * 398; const k = .74 + e * .4; put(g, img(W.q), W.q.x, y, k, W.nudge * .002); } for (const f of W.flyers) { if (f.s === 2) { put(g, img(f.v), f.x, 660 + f.t * f.t * 200, 1.1, f.t, 1 - f.t); continue; } const e = clamp(f.t, 0, 1); const X = mix(f.x, BIN[f.s][0], ease(e)); const Y = mix(f.y, BIN[f.s][1] - 52, e) - Math.sin(e * Math.PI) * 90; put(g, img(f.v), X, Y, 1.05 - e * .4, (f.s ? -1 : 1) * e * 2, e > .85 ? (1 - e) * 6 : 1); } 
      P.light(g, now); g.save(); g.translate(215, 182); g.scale(1, Math.max(.03, Math.abs(Math.cos((1 - ease(W.sw)) * Math.PI)))); board(g, 0, 0, 240, 82, { color: '#a8452e', shape: '#2f6f7a', count: '#7a5a2a', fill: '#6a3f78' }[W.rule]); text(g, W.CUE[W.rule], -18, 0, 28, '#fff8e4', { edge: 4 }); const X = 82; if (W.rule === 'color') PAINTS.slice(0, 4).forEach((c, i) => { g.beginPath(); g.arc(X + (i % 2 ? 9 : -9), (i > 1 ? 9 : -9), 8, 0, 7); g.fillStyle = c; g.fill(); line(g, 1.8); }); else if (W.rule === 'shape') { shape(g, 'square', X - 9, 5, 12, '#d9b878'); shape(g, 'circle', X + 8, -5, 12, '#f3dcae'); } else if (W.rule === 'count') text(g, '1 2', X, 0, 25, '#ffd98a'); else { disc(g, X, 0, 16, 16, '#d8c49a', 2.2); disc(g, X, 0, 7, 7, '#6a3f78', 2); } g.restore(); bits.draw(g, dt); }
  };
};
