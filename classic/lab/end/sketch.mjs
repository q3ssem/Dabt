// رسم مؤقت بالكود لما ليس في الرسم المعتمد بعد. كل شيء في مربع ±14 حول الصفر
import { thing as base, NEW as OLD } from '../before/sketch.mjs'; import { piece } from './art.mjs';
const p = (g, d, f, s, w = 1.6) => { const q = new Path2D(d); if (f) { g.fillStyle = f; g.fill(q); } if (s) { g.strokeStyle = s; g.lineWidth = w; g.stroke(q); } }, K = '#3a2210', disc = (g, x, y, z, f, s = K, w = 1.5) => { g.fillStyle = f; g.strokeStyle = s; g.lineWidth = w; g.beginPath(); g.arc(x, y, z, 0, 7); g.fill(); g.stroke(); };
const MINE = {
  apron: g => { p(g, 'M-6-11Q-9-4-12-2L-10 12Q0 15 10 12L12-2Q9-4 6-11Z', '#f3e3c2', K); p(g, 'M-6-11Q0-16 6-11M-12-2Q-16 0-15 5M12-2Q16 0 15 5', null, K, 1.8); p(g, 'M-6 2L6 2L5 9L-5 9Z', '#e2c896', K, 1.2); p(g, 'M-4-6Q0-3 4-6', null, '#c2382e', 1.6); },
  wall_clock: g => { disc(g, 0, 0, 13, '#9a5f34', K, 1.8); disc(g, 0, 0, 10, '#fbf2dc', K, 1.2); for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; g.fillStyle = K; g.beginPath(); g.arc(Math.sin(a) * 8, -Math.cos(a) * 8, i % 3 ? .5 : 1, 0, 7); g.fill(); } p(g, 'M0 0L4.500-.800M0 0L6.600 3.800', null, K, 1.8); },
  piece: g => { p(g, 'M-9-8L9-8L9 9L-9 9Z', '#d9a441', K, 1.8); p(g, 'M-9-8L-6-11L12-11L9-8M9 9L12 6L12-11', '#b98230', K, 1.3); disc(g, 0, .5, 5, '#fff3c4', K, 1.4); disc(g, 0, .5, 2, '#ffc44d', '#a97824', 1); },
  lid: g => { p(g, 'M-13 4Q-13-8 0-8Q13-8 13 4Z', '#c08a3a', K, 1.8); p(g, 'M-14 4L14 4L14 8L-14 8Z', '#e0b95a', K, 1.4); disc(g, 0, -10, 2.6, '#e0b95a'); },
  tape_end: g => { disc(g, -4, 1, 9, '#cfd6da', K, 1.6); disc(g, -4, 1, 5.500, '#5a3a28', K, 1.1); disc(g, -4, 1, 2, '#f3e6c8', K, 1); p(g, 'M-4-8Q8-10 9-1Q9 5 14 6', null, K, 4); p(g, 'M-4-8Q8-10 9-1Q9 5 14 6', null, '#8a5636', 2.2); }
};
const SAME = { nail: 'screw', broken: 'cup', driver: 'tools' };
export const NEW = { ...OLD, ...MINE, driver: OLD.tools };
/** المرسوم أولًا، والرسم بالكود احتياط */
export const thing = (g, n, x, y, z = 1) => { if (piece(g, n, x, y, 31 * z)) return; if (!MINE[n]) return base(g, SAME[n] || n, x, y, z); g.save(); g.translate(x, y); g.scale(z, z); g.lineCap = g.lineJoin = 'round'; g.shadowColor = 'rgba(0,0,0,.35)'; g.shadowBlur = 3; g.shadowOffsetY = 1.5; MINE[n](g); g.restore(); };
