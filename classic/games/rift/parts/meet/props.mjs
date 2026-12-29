// المصباح الذي يبحث به اللاعب في العتمة. بقية أدوات الحوار مرسومة داخل اللوحات نفسها. المربع ±50 حول الصفر.
const K = '#2e1a0d', P = (g, d, f, s = K, w = 2.4) => { const q = new Path2D(d); if (f) { g.fillStyle = f; g.fill(q); } if (s) { g.strokeStyle = s; g.lineWidth = w; g.stroke(q); } }, O = (g, x, y, r, f, s = K, w = 2.4, ry = r) => { g.beginPath(); g.ellipse(x, y, r, ry, 0, 0, 7); if (f) { g.fillStyle = f; g.fill(); } if (s) { g.strokeStyle = s; g.lineWidth = w; g.stroke(); } };
const T = { lamp: g => { P(g, 'M-14-24Q0-44 14-24', null, K, 4); P(g, 'M-20-22L20-22L16-14L-16-14Z', '#8a5a20'); P(g, 'M-16-14L16-14L20 26L-20 26Z', '#ffe9a8'); P(g, 'M0-6Q12 8 0 20Q-12 8 0-6Z', '#ff9d2e', '#b8551a', 1.800); P(g, 'M-24 26L24 26L20 36L-20 36Z', '#8a5a20'); } };
let lamp = null;
/** يرسم الأداة بنصف قطر z نقطة. ما لا رسم له لا يُرسم */
export function prop(g, n, x, y, z, v = 0) {
  if (!T[n]) return; lamp ||= Object.assign(new Image(), { src: new URL('art/prop_lamp.webp', import.meta.url).href });
  g.save(); g.translate(x, y); g.lineCap = g.lineJoin = 'round'; g.shadowColor = 'rgba(0,0,0,.5)'; g.shadowBlur = 10; g.shadowOffsetY = 4; g.scale(z / 50, z / 50); lamp.complete && lamp.naturalWidth ? g.drawImage(lamp, -60, -60, 120, 120) : T[n](g, v); g.restore();
}
