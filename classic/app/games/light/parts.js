// The pieces of this puzzle, drawn by code once into one sheet. Clear on a pale board by day and on a dark one by night.
export const HUE = [{ 1: '#e5382c', 2: '#f4ad00', 4: '#1c72e8', 3: '#f36c10', 5: '#9a3dd8', 6: '#1ba24c', 7: '#ffffff' }, { 1: '#ff5444', 2: '#ffc63a', 4: '#3f93ff', 3: '#ff9238', 5: '#c97bfa', 6: '#55d873', 7: '#fff8e2' }];
/** the edge that keeps a beam readable on the pale board */
export const DEEP = { 1: '#9c1a14', 2: '#a96900', 4: '#0c469c', 3: '#a63d00', 5: '#5f1f93', 6: '#0a662c', 7: '#5a6873' };
const INK = ['#4b3324', '#06121c'], S = 58, COLS = 8, NAMES = ['s1', 's2', 's4', 'seat', 'half', 'mir', 'cut', 'w', ...[1, 2, 4, 3, 5, 6, 7].flatMap(c => [`l${c}0`, `l${c}1`])];
export const MAP = Object.fromEntries(NAMES.map((n, i) => [n, [i % COLS * S * 3, (i / COLS | 0) * S * 3, S * 3, S * 3]]));
const box = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); }, disc = (g, r, x = 0, y = 0) => { g.beginPath(); g.arc(x, y, r, 0, 7); }, hex = (g, r) => { g.beginPath(); for (let i = 0; i < 6; i++) g.lineTo(Math.sin(i * Math.PI / 3) * r, -Math.cos(i * Math.PI / 3) * r); g.closePath(); };
const shade = (g, on) => { g.shadowColor = on ? 'rgba(40,22,8,.34)' : 'transparent'; g.shadowBlur = on ? 9 : 0; g.shadowOffsetY = on ? 6 : 0; };
const down = (g, a, b, h) => { const v = g.createLinearGradient(0, -h, 0, h); v.addColorStop(0, a); v.addColorStop(1, b); return v; };
/** a lamp: its own colour, and a mouth that points the way the light leaves */
function lamp(g, c, n) {
  shade(g, 1); g.fillStyle = INK[n]; g.beginPath(); g.moveTo(-11, -17); g.lineTo(0, -28); g.lineTo(11, -17); g.closePath(); g.fill(); box(g, -20, -19, 40, 40, 12); g.fill(); shade(g, 0);
  g.fillStyle = down(g, '#f3cf86', '#b27a34', 20); box(g, -17.5, -16.5, 35, 35, 10); g.fill(); g.fillStyle = INK[n]; disc(g, 13.6, 0, 1); g.fill(); g.fillStyle = HUE[n][c]; disc(g, 11.6, 0, 1); g.fill(); g.fillStyle = 'rgba(255,255,255,.75)'; g.beginPath(); g.ellipse(-3.6, -3.4, 4.6, 3, -.6, 0, 7); g.fill();
}
/** where a mirror turns: a plain round seat; a broken rim for the mirror that lets half the light through */
function seat(g, n, half) { shade(g, 1); g.fillStyle = n ? '#294a61' : '#ffffff'; disc(g, 21.5); g.fill(); shade(g, 0); g.lineWidth = 2.2; g.strokeStyle = n ? '#55819b' : half ? '#7d93a1' : '#c9ad7a'; if (half) g.setLineDash([6.4, 4.86]); disc(g, 20.4); g.stroke(); g.setLineDash([]); }
function mirror(g, n, half) {
  g.save(); g.rotate(-Math.PI / 4); shade(g, 1); g.fillStyle = INK[n];
  if (!half) { box(g, -27, -5.6, 54, 11.2, 5.6); g.fill(); shade(g, 0); g.fillStyle = down(g, '#ffffff', n ? '#8fb9d2' : '#7fa9c2', 4); box(g, -24.6, -3.2, 49.2, 6.4, 3.2); g.fill(); }
  else { for (const x of [-27, -8, 11]) { box(g, x, -5.6, 16, 11.2, 4); g.fill(); } shade(g, 0); g.fillStyle = down(g, '#ffffff', n ? '#8fb9d2' : '#7fa9c2', 4); for (const x of [-24.6, -5.6, 13.4]) { box(g, x, -3.2, 11.2, 6.4, 2.2); g.fill(); } } g.restore();
}
/** a crystal says its colour before it is lit: an empty outline, then a full stone */
function crystal(g, c, on, n) {
  const col = HUE[n][c], edge = n ? col : c === 7 ? DEEP[7] : col; shade(g, 1); g.fillStyle = n ? '#1b3548' : '#fffdf7'; disc(g, 21.5); g.fill(); shade(g, 0); g.lineWidth = on ? 3.4 : 2; g.strokeStyle = on ? edge : n ? '#48708a' : '#c9ad7a'; disc(g, 20); g.stroke();
  hex(g, on ? 15.5 : 13); if (!on) { g.globalAlpha = c === 7 ? 1 : n ? .2 : .16; g.fillStyle = col; g.fill(); g.globalAlpha = 1; g.lineWidth = 4; g.lineJoin = 'round'; g.strokeStyle = c === 7 && !n ? DEEP[7] : col; g.stroke(); return; }
  g.fillStyle = col; g.fill(); g.save(); g.clip(); for (let i = 0; i < 6; i++) { g.fillStyle = i < 1 || i > 4 ? 'rgba(255,255,255,.38)' : i === 2 || i === 3 ? 'rgba(30,10,30,.2)' : 'rgba(255,255,255,.1)'; g.beginPath(); g.moveTo(0, 0); for (const k of [i, i + 1]) g.lineTo(Math.sin(k * Math.PI / 3) * 17, -Math.cos(k * Math.PI / 3) * 17); g.fill(); } g.restore(); g.fillStyle = 'rgba(255,255,255,.88)'; hex(g, 6.4); g.fill(); g.lineWidth = 2; g.lineJoin = 'round'; g.strokeStyle = n ? INK[1] : DEEP[c]; hex(g, 15.5); g.stroke();
}
function block(g, n) { shade(g, 1); g.fillStyle = n ? '#0d2231' : '#8d7752'; box(g, -20, -19, 40, 40, 9); g.fill(); shade(g, 0); g.fillStyle = n ? '#35536a' : '#c5ae82'; box(g, -20, -20, 40, 36, 9); g.fill(); g.fillStyle = n ? '#446680' : '#dcc99f'; box(g, -16, -16.5, 32, 28, 6); g.fill(); }
/** one drawn piece round the point 0, 0 */
export function piece(g, k, n) { const c = +k[1]; if (k === 'seat' || k === 'half') seat(g, n, k === 'half'); else if (k === 'mir' || k === 'cut') mirror(g, n, k === 'cut'); else if (k === 'w') block(g, n); else if (k[0] === 's') lamp(g, c, n); else crystal(g, c, k[2] === '1', n); }
/** all of them on one sheet, drawn at three times their size. stones: the painted lamps and lit crystals, laid over the drawn ones */
const PAINTED = ['s1', 's2', 's4', 'l11', 'l21', 'l41', 'l31', 'l51', 'l61', 'l71'];
export function sheet(c, n, stones) { c.width = COLS * S * 3; c.height = Math.ceil(NAMES.length / COLS) * S * 3; const g = c.getContext('2d'); for (const k of NAMES) { const m = MAP[k]; g.save(); g.translate(m[0] + S * 1.5, m[1] + S * 1.5); g.scale(3, 3); const at = PAINTED.indexOf(k); if (!stones || at < 3) piece(g, k, n); else shade(g, 1); if (stones && at >= 0) g.drawImage(stones, at * 174, 0, 174, 174, -29, -29, 58, 58); g.restore(); } return c; }
