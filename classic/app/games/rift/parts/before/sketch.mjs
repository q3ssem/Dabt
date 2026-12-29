// رسم مؤقت بالكود للأشياء التي ليست في رسم «موعد» بعد. كل شيء في مربع ±14 حول الصفر.
import { at as img } from '../meet/art.mjs'; import { put } from './art.mjs';
const p = (g, d, f, s, w = 1.6) => { const q = new Path2D(d); if (f) { g.fillStyle = f; g.fill(q); } if (s) { g.strokeStyle = s; g.lineWidth = w; g.stroke(q); } }, K = '#3a2210', disc = (g, x, y, z, f, s = K, w = 1.5) => { g.fillStyle = f; g.strokeStyle = s; g.lineWidth = w; g.beginPath(); g.arc(x, y, z, 0, 7); g.fill(); g.stroke(); };
export const NEW = {
  cloth: g => { p(g, 'M-12-10L11-12L12 10Q4 13-1 10Q-7 8-11 12Z', '#fbf1dc', K); p(g, 'M-7 5Q0-9 7 4M-4 0Q-8-3-6-6M4-1Q8-4 6-7', null, '#c2382e', 2); disc(g, 0, -4, 2.4, '#c2382e', '#7d1f18', 1); },
  rib: g => { p(g, 'M-12 9Q-4-12 13-10', null, K, 5); p(g, 'M-12 9Q-4-12 13-10', null, '#cfd6da', 2.6); disc(g, -12, 9, 2.6, '#e0b95a'); disc(g, 13, -10, 2.2, '#e0b95a'); },
  coin: g => { disc(g, 0, 0, 10.5, '#e6b94c'); disc(g, 0, 0, 7.4, '#f4d47c', '#a97824', 1.3); p(g, 'M0-4L1.4-1.2L4.4-1L2 1L3 4L0 2.2L-3 4L-2 1L-4.4-1L-1.4-1.2Z', '#a97824'); },
  screw: g => { g.rotate(.5); p(g, 'M-7-11L7-11L5-6L-5-6Z', '#cfd6da', K); p(g, 'M-2.6-6L2.6-6L1.6 9L0 13L-1.6 9Z', '#a9b3b9', K); p(g, 'M-3-2L3-3.4M-3 2L3 .6M-2.4 6L2.4 4.6M-4-8.6L4-8.6', null, K, 1.3); },
  cup2: g => { p(g, 'M-9-9L7-9L5.5 10Q-1 12.5-7.5 10Z', '#e9dcc0', K); p(g, 'M7-5Q15-5 12 1Q10.500 5 6 4.500', null, K, 2.6); p(g, 'M-8-3Q-1 0 6.500-3', null, '#b98a4c', 2.2); },
  cup: g => { p(g, 'M-9-9L7-9L5.500 10Q-1 12.500-7.500 10Z', '#4d86b8', K); p(g, 'M7-5Q15-5 12 1Q10.500 5 6 4.500', null, K, 2.6); p(g, 'M-8-3Q-1 0 6.500-3', null, '#dcebf7', 2.2); },
  match: g => { g.rotate(.7); p(g, 'M-1.500-6L1.500-6L1.500 13L-1.500 13Z', '#e9c98e', K, 1.2); g.fillStyle = '#c2382e'; g.strokeStyle = K; g.beginPath(); g.ellipse(0, -8.500, 3.400, 4.600, 0, 0, 7); g.fill(); g.stroke(); },
  pot: g => { p(g, 'M-11-5L11-5L9.500 9Q0 13-9.500 9Z', '#6d7f8c', K); p(g, 'M-14-3L-11-3M11-3L14-3', null, K, 3.4); p(g, 'M-12-5Q0-10 12-5Z', '#8fa2ae', K); disc(g, 0, -9, 2, '#c8953c'); },
  frame: g => { p(g, 'M-10-12L10-12L10 12L-10 12Z', '#b98a4c', K); p(g, 'M-7-9L7-9L7 9L-7 9Z', '#f3e6c8', K, 1.1); disc(g, 0, -2.500, 3.200, '#c98d6a'); p(g, 'M-5.500 9Q-5 2.500 0 2.500Q5 2.500 5.500 9Z', '#7a5a86', K, 1.1); },
  tools: g => { for (const s of [-1, 1]) { g.save(); g.rotate(s * .5); p(g, 'M-1.200-12L1.200-12L1.200 0L-1.200 0Z', '#cfd6da', K, 1.1); p(g, 'M-2.800 0L2.800 0L2.200 11Q0 13-2.200 11Z', s < 0 ? '#c2382e' : '#2f6f9c', K, 1.3); g.restore(); } },
  tape: g => { p(g, 'M-13-8L13-8L13 9L-13 9Z', '#4a4550', K); p(g, 'M-10-5.500L10-5.500L10 2.500L-10 2.500Z', '#f3e6c8', K, 1); disc(g, -4.500, -1.500, 2.600, '#4a4550', K, 1); disc(g, 4.500, -1.500, 2.600, '#4a4550', K, 1); p(g, 'M-6 9L-4.500 5L4.500 5L6 9Z', '#8c8592', K, 1); },
  bag: g => { p(g, 'M-5-6Q-5-13 0-13Q5-13 5-6', null, K, 2.4); p(g, 'M-12-6L12-6L13 10Q0 13-13 10Z', '#a5623a', K); p(g, 'M-12-6L12-6L9 2Q0 5-9 2Z', '#c07a4a', K, 1.2); disc(g, 0, 3.500, 1.900, '#e6b94c', K, 1); },
  camera: g => { p(g, 'M-13-6L-7-6L-5-10L5-10L7-6L13-6L13 10L-13 10Z', '#3d434a', K); p(g, 'M-13-2L13-2L13 5L-13 5Z', '#8a6a4a', K, 1); disc(g, 0, 2, 6.600, '#cfd6da'); disc(g, 0, 2, 4, '#2b3f58', K, 1); disc(g, -1.300, .7, 1.100, '#fff', '#fff', .4); },
  chest: g => { p(g, 'M-13-2Q-13-11 0-11Q13-11 13-2Z', '#9a5a30', K); p(g, 'M-13-2L13-2L13 11L-13 11Z', '#7d4522', K); p(g, 'M-6-9Q0-4 6-9', null, '#f2cf95', 1.8); disc(g, 0, 0, 2.200, '#e6b94c', K, 1); }
};
/** ذكرى من الرسم المعتمد. z مقاسها القديم في مربع 24 */
const PIC = { photoL: 'photo_left', photoR: 'photo_right' };
const memory = (g, n, x, y, z = 1) => img(g, 'mem_' + (PIC[n] || n), x, y, { s: z * .64 });
const MEM = { cup: 'cup_blue', cup2: 'cup_plain' };
/** الرسم المعتمد أولًا، والرسم بالكود أعلاه احتياط حتى يُحمّل */
export const thing = (g, n, x, y, z = 1) => { if (put(g, 'mem_' + (MEM[n] || n), x, y, { s: z * .7 })) return; if (!NEW[n]) return memory(g, n, x, y, z); g.save(); g.translate(x, y); g.scale(z, z); g.lineCap = g.lineJoin = 'round'; g.shadowColor = 'rgba(0,0,0,.35)'; g.shadowBlur = 3; g.shadowOffsetY = 1.5; NEW[n](g); g.restore(); };
