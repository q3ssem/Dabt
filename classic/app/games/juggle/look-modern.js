// Flying numbers: balloons drift, each shows its number once; when they stop, touch them in order.
// The hand-painted look (R20). It reads the rules and changes nothing in them.
import { put, text, place, pic, PAINTS } from '../../engines/paint/1/play.js';
import { sky } from '../../engines/paint/1/scene.js';
import { art, ground, tint, board, sprite } from '../../engines/hand/1.js';
const A = await art('bg', 'balloon', 'label', 'cloud_1', 'cloud_2');
export default (api, W) => {
  const { bits } = api;
  const P = place((g, X) => { sky(g, X, 720, { sun: [350, 176, 28], clouds: 0 }); g.save(); g.globalAlpha = X.n ? .28 : .95; for (const [n, x, y, w] of [[1, 86, 250, 150], [2, 338, 356, 170], [1, 330, 610, 130], [2, 70, 520, 150], [2, -150, 330, 170], [1, 590, 300, 170]]) g.drawImage(A['cloud_' + n], x - w / 2, y, w, w * .577); g.restore(); ground(g, A.bg, X); }, { lamps: () => [[90, 800, 120, .7], [215, 790, 120, .7], [340, 800, 120, .7], [215, 420, 330, .45, '#a9c6ff']] });
  const img = c => pic('hand bal' + c, 106, 148, g => { const i = A.balloon, w = i.width, h = i.height; g.drawImage(tint(i, PAINTS[c]), 0, 0, w, h * .78, -53, -73.7, 106, 115); g.drawImage(i, 0, h * .78, w, h * .22, -53, 41.3, 106, 32.4); }, 1); // the basket keeps its own brown
  const label = c => pic('hand lab' + c, 58, 58, g => { g.drawImage(A.label, -28, -28, 56, 56); if (c) { g.fillStyle = c; g.beginPath(); g.arc(0, 0, 22.5, 0, 7); g.globalAlpha = .9; g.fill(); } }, 1);
  return {
    on: {
      spark({ b }) { bits.add(b.x, b.y - 20, 7, { v: 90, r: 2.6, star: 1, life: .7, col: ['#ffe28a', '#fff'] }); }
    },
    back: g => P.back(g),
    draw(g, _, now, dt) { W.B.forEach((b, i) => { const y = b.y + (api.calm ? 0 : Math.sin(now / 700 + b.ph) * 3); put(g, img(b.c), b.x, y, 1 + b.pop * .1, api.calm ? 0 : Math.sin(now / 900 + b.ph) * .03); }); P.light(g, now); for (const b of W.B) if (b.on > 0) { const c = b.done < 0 ? '#d24a30' : b.done ? '#3f8a4c' : ''; g.globalAlpha = b.on; put(g, label(c), b.x, b.Y - 25, 1, 0, b.on); text(g, String(b.v), b.x, b.Y - 25, 29, b.done ? '#fff8e4' : '#3a281e'); g.globalAlpha = 1; } if (W.phase === 'tap') { board(g, 215, 700, 230, 58, W.down ? '#8a3d6a' : '#2f6f7a'); text(g, W.down ? api.word('bigToSmall') : api.word('smallToBig'), 215, 700, 19); } bits.draw(g, dt); }
  };
};
