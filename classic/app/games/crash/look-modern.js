// The intruder: the stall is covered for a moment, and one thing more is standing on it.
// The hand-painted look (R23). It reads the rules and changes nothing in them.
import { clamp } from '../../engines/math/1.js';
import { pic, put, place } from '../../engines/paint/1/play.js';
import { shade, rr, line } from '../../engines/paint/1/kit.js';
import { sky } from '../../engines/paint/1/scene.js';
import { art, ground } from '../../engines/hand/1.js';
import { props, thing, piece } from '../../engines/props/1.js';
import { Y0, Y1 } from './rules.js';
const A = await art('bg', 'curtain'); await props('things', 'shelf');
export default (api, W) => {
  const { bits } = api;
  const P = place((g, X) => { sky(g, X, 480, { sun: [330, 170, 26] }); ground(g, A.bg, X); }, { lamps: () => [[70, 330, 160, .8], [360, 330, 160, .8], [215, 560, 280, .85]] });
  const curtain = () => pic('curtain', 390, 524, g => { g.imageSmoothingQuality = 'high'; g.drawImage(A.curtain, 4, 12, 947, 1239, -195, -262, 390, 524); }, 1);
  return {
    on: {
      e3({ X, Y, size }) { bits.add(X, Y - size() / 2, 14, { v: 110, r: 3, star: 1, life: .8, col: ['#ffe28a', '#fff'] }); }
    },
    back: g => P.back(g),
    draw(g, _, now, dt) { const z = W.size(); for (let j = 0; j < W.rows; j++) { const y = Y0 + (j + 1) * (Y1 - Y0) / W.rows - 12; g.fillStyle = 'rgba(20,10,6,.3)'; g.fillRect(28, y + 11, 374, 7); piece(g, 'shelf', 215, y + 6, 376, 15); } for (const s of W.S) { const [x, y] = W.at(s); shade(g, x, y, z * .4, 6, .5); thing(g, s.v, x, y - z / 2 + 3 - Math.sin(s.pop * Math.PI) * 14, z); if (W.phase === 'end' && (s === W.extra || s === W.fail)) { rr(g, x - z / 2 - 3, y - z - 3, z + 6, z + 8, 10); line(g, 5, s === W.fail ? '#e2583c' : '#7fd08a'); } } if (W.cov.v > .004) { const h = 520 * clamp(W.cov.v, 0, 1.02); g.save(); g.beginPath(); g.rect(20, 232, 390, h); g.clip(); put(g, curtain(), 215, 232 + h - 262); g.restore(); } P.light(g, now); bits.draw(g, dt); }
  };
};
