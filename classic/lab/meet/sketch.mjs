// رسم مؤقت بالكود لأشياء الاكتشافات، حتى يصل الرسم النهائي. كل شيء في مربع ±14 حول الصفر.
const p = (g, d, f, s, w = 1.6) => { const q = new Path2D(d); if (f) { g.fillStyle = f; g.fill(q); } if (s) { g.strokeStyle = s; g.lineWidth = w; g.stroke(q); } }, K = '#3a2210';
export const SKETCH = {
  scratch: g => { for (const [d, w] of [['M-13 7Q-3-12 13-7', 3.4], ['M-11 11Q-1-6 13-2', 2.4], ['M-6 12Q2 0 11 3', 1.8]]) { p(g, d, null, '#2b1408', w + 1.6); p(g, d, null, '#f2cf95', w * .45); } },
  flower: g => { p(g, 'M1 13Q-3 4 0-3', null, '#6f6a34', 2.4); p(g, 'M-1 7Q-9 7-9 1Q-2 1-1 7Z', '#8d8745', K, 1.2); for (let i = 0; i < 6; i++) { g.save(); g.translate(0, -5); g.rotate(i * Math.PI / 3); p(g, 'M0 0Q-5-5 0-9.5Q5-5 0 0Z', '#c98d86', '#6d332c', 1.3); g.restore(); } g.fillStyle = '#e2b95a'; g.beginPath(); g.arc(0, -5, 3, 0, 7); g.fill(); },
  bread: g => { p(g, 'M-6-6Q-9-15 0-14Q9-15 6-6Z', '#d9954a', K); p(g, 'M-4-11L-1-8M1-12L4-9', null, '#8a5522', 1.4); p(g, 'M-10-6L10-6L8 13L-8 13Z', '#e7d2a4', K); p(g, 'M-10-6L-6-2L-2-6L2-2L6-6L10-3', null, '#a98b57', 1.3); },
  note: g => { g.rotate(-.1); p(g, 'M-10-12L6-12L10-8L10 12L-10 12Z', '#fff3d2', K); p(g, 'M6-12L6-8L10-8Z', '#d9c494', K, 1.2); p(g, 'M-6-5L6-5M-6 0L6 0M-1 5L6 5', null, '#3d5b86', 1.8); },
  spoons: g => { for (const s of [-1, 1]) { g.save(); g.rotate(s * .38); p(g, 'M-1.3-2L1.3-2L1.8 13L-1.8 13Z', '#cfd6da', K, 1.2); g.fillStyle = '#eef2f4'; g.strokeStyle = K; g.beginPath(); g.ellipse(0, -7, 4.4, 6.4, 0, 0, 7); g.fill(); g.stroke(); g.restore(); } },
  candle: g => { p(g, 'M-10 9L10 9L7 13L-7 13Z', '#c8953c', K); p(g, 'M-4 9L-4-2Q-3-4 0-2Q3-1 4-3L4 9Z', '#fff4dc', K); p(g, 'M0-2L0-5', null, K, 1.6); p(g, 'M0-14Q5-8 0-4Q-5-8 0-14Z', '#ffb43c', '#b8551a', 1.2); },
  plate: g => { for (const [z, f] of [[13, '#f7f3e8'], [8.4, '#e6ddc8']]) { g.fillStyle = f; g.strokeStyle = z > 9 ? K : '#5b87a8'; g.lineWidth = 1.6; g.beginPath(); g.arc(0, 0, z, 0, 7); g.fill(); g.stroke(); } g.setLineDash([2, 3]); g.strokeStyle = '#5b87a8'; g.beginPath(); g.arc(0, 0, 10.7, 0, 7); g.stroke(); g.setLineDash([]); },
  battery: g => { g.rotate(.5); p(g, 'M-3-13L3-13L3-9L-3-9Z', '#cfd6da', K); p(g, 'M-6-9L6-9L6 13L-6 13Z', '#2f3a44', K); p(g, 'M-6-9L6-9L6-2L-6-2Z', '#d9862e', K, 1.2); p(g, 'M-3 5L3 5M0 2L0 8', null, '#fff4dc', 2); }
};
export const sketch = (g, n, x, y, z) => { g.save(); g.translate(x, y); g.scale(z, z); g.lineCap = g.lineJoin = 'round'; g.shadowColor = 'rgba(0,0,0,.35)'; g.shadowBlur = 3; g.shadowOffsetY = 1.5; SKETCH[n](g); g.restore(); };
