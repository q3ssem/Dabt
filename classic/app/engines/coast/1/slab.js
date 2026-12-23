// Boards drawn by code on a painted shore. g is in board units.
const box = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
const shade = (g, on) => { g.shadowColor = on ? 'rgba(40,22,8,.34)' : 'transparent'; g.shadowBlur = on ? 9 : 0; g.shadowOffsetY = on ? 6 : 0; };
/** the board: one quiet slab with hair lines, laid on the painted shore. g is in board units */
export function slab(g, n, X, Y, C, W, H, major = 0) {
  const w = W * C, h = H * C, x = X - 7, y = Y - 8, e = 1.5; let s = 11; const dice = () => (s = s * 16807 % 2147483647) / 2147483647;
  g.save(); shade(g, 1); g.shadowBlur = 22; g.shadowOffsetY = 10; g.fillStyle = n ? '#0a1a26' : '#8a6238'; box(g, x - 4, y - 4, w + 22, h + 24, 20); g.fill(); shade(g, 0); g.fillStyle = n ? '#5b7f95' : '#e8c78d'; box(g, x - 2.6, y - 2.6, w + 19.2, h + 21.2, 18.6); g.fill(); g.fillStyle = n ? '#0a1a26' : '#a87b48'; box(g, x, y, w + 14, h + 16, 16); g.fill();
  box(g, x + e, y + e, w + 14 - 2 * e, h + 16 - 2 * e, 14.5); g.clip(); g.fillStyle = n ? '#14293a' : '#fbf4e4'; g.fillRect(x, y, w + 14, h + 16);
  for (let i = 0; i < 26; i++) { const a = x + dice() * w, b = y + dice() * h, r = 50 + dice() * 90, v = g.createRadialGradient(a, b, 0, a, b, r), q = i & 1; v.addColorStop(0, n ? q ? 'rgba(40,80,106,.22)' : 'rgba(6,16,26,.2)' : q ? 'rgba(255,255,255,.55)' : 'rgba(222,196,146,.2)'); v.addColorStop(1, n ? q ? 'rgba(40,80,106,0)' : 'rgba(6,16,26,0)' : q ? 'rgba(255,255,255,0)' : 'rgba(222,196,146,0)'); g.fillStyle = v; g.fillRect(a - r, b - r, r * 2, r * 2); }
  g.strokeStyle = n ? 'rgba(120,170,196,.17)' : 'rgba(150,112,56,.2)'; g.lineWidth = 1; g.beginPath(); for (let i = 1; i < W; i++) { g.moveTo(X + i * C, y); g.lineTo(X + i * C, y + h + 16); } for (let i = 1; i < H; i++) { g.moveTo(x, Y + i * C); g.lineTo(x + w + 14, Y + i * C); } g.stroke();
  if (major) { g.lineWidth = 2; g.strokeStyle = n ? 'rgba(170,205,222,.5)' : 'rgba(126,84,34,.55)'; g.beginPath(); for (let i = major; i < W; i += major) { g.moveTo(X + i * C, y); g.lineTo(X + i * C, y + h + 16); } for (let i = major; i < H; i += major) { g.moveTo(x, Y + i * C); g.lineTo(x + w + 14, Y + i * C); } g.stroke(); } g.restore();
}
/** a pool roped off from the shore: the painting's own open water, inside a line of floats that the boats cannot pass */
export function pool(g, n, X, Y, C, W, H, bg, unit) {
  const x = X - 6, y = Y - 8, w = W * C + 12, h = H * C + 16, half = h / 2, sy = 400; g.save(); box(g, x, y, w, h, 30); g.clip();
  const part = (v, flip) => { g.save(); g.translate(0, flip ? v + half : v); g.scale(1, flip ? -1 : 1); g.drawImage(bg, (x + 95) * unit, sy * unit, w * unit, half * unit, x, 0, w, half + .6); g.restore(); }; part(y, false); part(y + half, true); g.restore();
  g.save(); g.lineCap = 'round'; box(g, x, y, w, h, 30); g.strokeStyle = n ? 'rgba(2,20,28,.5)' : 'rgba(6,80,92,.3)'; g.lineWidth = 9; g.stroke(); g.strokeStyle = n ? '#8b7a5d' : '#c49a5c'; g.lineWidth = 3.4; g.stroke();
  for (const [col, off] of [[n ? '#a8492f' : '#e0512f', 0], [n ? '#a9b0ad' : '#fff8ea', 17]]) { g.setLineDash([.1, 33.9]); g.lineDashOffset = -off; g.lineWidth = 9.5; g.strokeStyle = n ? '#0a2028' : '#5b3a22'; g.stroke(); g.lineWidth = 7; g.strokeStyle = col; g.stroke(); } g.restore();
}
