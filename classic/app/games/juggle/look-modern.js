// Flying numbers: balloons drift, each shows its number once; when they stop, touch them in order.
// The painted look. It reads the rules and changes nothing in them.
import { put, text, sign, place, pic, PAINTS } from '../../engines/paint/1/play.js';
import { disc, wash, line, box, fade, INK } from '../../engines/paint/1/kit.js';
import { sky, cloud, hills, row, palm, bush } from '../../engines/paint/1/scene.js';
import { ground } from '../../engines/paint/1/clutter.js';
export default (api, W) => {
  const { bits } = api;
  const P = place((g, X) => { sky(g, X, 760, { sun: [350, 176, 28], clouds: 1 }); cloud(g, 80, 420, 1.1, X.n ? '#a9b4d8' : '#fff8e8', .7); cloud(g, 340, 560, .9, X.n ? '#a9b4d8' : '#fff8e8', .7); hills(g, X, 770, 90, '#c99f72', 4); row(g, X, 830, 110, { seed: 21, k: .9 }); g.fillStyle = wash(g, '#c2a27c', X.L, 828, X.R - X.L, X.B - 828); g.fillRect(X.L, 828, X.R - X.L, X.B - 828); g.beginPath(); g.moveTo(X.L, 829); g.lineTo(X.R, 829); line(g, 2.4); palm(g, 40, 836, 90, 1); palm(g, 398, 836, 78, .9); }, { lamps: () => [[90, 800, 120, .7], [215, 790, 120, .7], [340, 800, 120, .7], [215, 420, 330, .45, '#a9c6ff']],
    dress(g, X) { g.save(); g.beginPath(); g.rect(X.L, 828, X.R - X.L, X.B); g.clip(); ground(g, X, 828, X.B, 'sand', 1); g.restore(); for (const [x, y, s, c, d] of [[20, 836, .8, '#d8447f', 2], [76, 838, .44, '', 4], [406, 838, .8, '#f0a030', 6], [352, 838, .5, '#d8447f', 8], [214, 840, .36, '', 9]]) bush(g, x, y, s, c, d); }
  });
  const img = c => pic('bal' + c, 104, 148, g => { g.translate(0, -8); const col = PAINTS[c]; g.beginPath(); g.moveTo(-11, 38); g.bezierCurveTo(-24, 28, -44, 10, -44, -18); g.bezierCurveTo(-44, -72, 44, -72, 44, -18); g.bezierCurveTo(44, 10, 24, 28, 11, 38); g.closePath(); g.fillStyle = wash(g, col, -44, -62, 88, 100); g.fill(); g.save(); g.clip(); for (const x of [-1, 1]) { g.beginPath(); g.moveTo(0, -62); g.bezierCurveTo(x * 30, -40, x * 30, 10, x * 7, 40); g.lineTo(x * 2, 40); g.bezierCurveTo(x * 14, 6, x * 14, -40, 0, -62); g.fillStyle = 'rgba(255,246,220,.75)'; g.fill(); } g.restore(); g.beginPath(); g.moveTo(-11, 38); g.bezierCurveTo(-24, 28, -44, 10, -44, -18); g.bezierCurveTo(-44, -72, 44, -72, 44, -18); g.bezierCurveTo(44, 10, 24, 28, 11, 38); g.closePath(); line(g, 2.6); g.beginPath(); g.moveTo(-10, 38); g.lineTo(-8, 56); g.moveTo(10, 38); g.lineTo(8, 56); line(g, 1.6); box(g, -12, 55, 24, 19, 4, '#a8693c', 2.2); g.beginPath(); g.moveTo(-11, 62); g.lineTo(11, 62); line(g, 1.3, fade(INK, .6)); g.beginPath(); g.ellipse(-22, -34, 6, 13, .5, 0, 7); g.fillStyle = 'rgba(255,255,250,.5)'; g.fill(); });
  return {
    on: {
      spark({ b }) { bits.add(b.x, b.y - 20, 7, { v: 90, r: 2.6, star: 1, life: .7, col: ['#ffe28a', '#fff'] }); }
    },
    back: g => P.back(g),
    draw(g, _, now, dt) { W.B.forEach((b, i) => { const y = b.y + (api.calm ? 0 : Math.sin(now / 700 + b.ph) * 3); put(g, img(b.c), b.x, y, 1 + b.pop * .1, api.calm ? 0 : Math.sin(now / 900 + b.ph) * .03); }); P.light(g, now); for (const b of W.B) if (b.on > 0) { const c = b.done < 0 ? '#e2583c' : b.done ? '#4f9a5a' : '#fbf2dc'; g.globalAlpha = b.on; disc(g, b.x, b.Y - 28, 25, 25, c, 2.6); text(g, String(b.v), b.x, b.Y - 28, 29, b.done ? '#fff8e4' : '#3a281e'); g.globalAlpha = 1; } if (W.phase === 'tap') { sign(g, 215, 700, 214, 54, W.down ? '#8a3d6a' : '#2f6f7a'); text(g, W.down ? api.word('bigToSmall') : api.word('smallToBig'), 215, 700, 19); } bits.draw(g, dt); }
  };
};
