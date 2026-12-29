// ink/1: watercolour and ink, made by code alone. Every shape is a list of points; a brush fills it, a pen goes round it. The same seed gives the same line.
export const INK = '#3a281e',
  TAU = Math.PI * 2;
export const rng = s => {
  s = (s * 2654435761) >>> 0 || 7;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let v = Math.imul(s ^ (s >>> 15), 1 | s);
    v = (v + Math.imul(v ^ (v >>> 7), 61 | v)) ^ v;
    return ((v ^ (v >>> 14)) >>> 0) / 4294967296;
  };
};
const hex = c =>
  c[0] !== '#'
    ? c
        .match(/[\d.]+/g)
        .slice(0, 3)
        .map(Number)
    : c.length < 6
      ? [...c.slice(1, 4)].map(x => parseInt(x + x, 16))
      : [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
export const mix = (a, b, k) => {
  const A = hex(a),
    B = hex(b);
  return (
    '#' +
    A.map((v, i) =>
      Math.round(v + (B[i] - v) * k)
        .toString(16)
        .padStart(2, '0')
    ).join('')
  );
};
export const fade = (c, a) => `rgba(${hex(c)},${a})`;
/* ---------- shapes as points ---------- */
export const box = (x, y, w, h, r = 4) => {
  r = Math.min(r, w / 2, h / 2);
  const o = [],
    c = (X, Y, a) => {
      for (let i = 0; i <= 4; i++) o.push([X + Math.cos(a + (i * Math.PI) / 8) * r, Y + Math.sin(a + (i * Math.PI) / 8) * r]);
    };
  c(x + w - r, y + r, -Math.PI / 2);
  c(x + w - r, y + h - r, 0);
  c(x + r, y + h - r, Math.PI / 2);
  c(x + r, y + r, Math.PI);
  return o;
};
export const oval = (x, y, a, b = a, n = 28) =>
  Array.from({ length: n }, (_, i) => [x + Math.cos((i / n) * TAU) * a, y + Math.sin((i / n) * TAU) * b]);
export const arch = (x, y, w, h) => {
  const r = w / 2,
    o = [[x, y + h]];
  for (let i = 0; i <= 12; i++) {
    const t = Math.PI + (i * Math.PI) / 12;
    o.push([x + r + Math.cos(t) * r, y + r * 1.15 + Math.sin(t) * r * 1.15]);
  }
  o.push([x + w, y + h]);
  return o;
};
export const star = (x, y, r, n = 8, k = 0.5, t = -Math.PI / 2) =>
  Array.from({ length: n * 2 }, (_, i) => {
    const q = i % 2 ? r * k : r,
      a = t + (i * Math.PI) / n;
    return [x + Math.cos(a) * q, y + Math.sin(a) * q];
  });
export const trace = (g, P, shut = true) => {
  g.beginPath();
  P.forEach((p, i) => (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])));
  if (shut) g.closePath();
};
/** the same line as a hand would draw it: a little off, and never by more than `by` */
export function hand(P, by = 0.9, seed = 1, shut = true) {
  const r = rng(seed * 31 + P.length),
    o = [],
    n = P.length,
    a = r() * 9,
    b = r() * 9,
    c = r() * 9;
  let L = 0;
  for (let i = 0; i < (shut ? n : n - 1); i++) {
    const p = P[i],
      q = P[(i + 1) % n],
      l = Math.hypot(q[0] - p[0], q[1] - p[1]),
      m = Math.max(1, Math.round(l / 9));
    for (let k = 0; k < m; k++) {
      const t = L + (l * k) / m;
      o.push([
        p[0] + ((q[0] - p[0]) * k) / m + (Math.sin(t / 17 + a) * 0.6 + Math.sin(t / 7.3 + b) * 0.4) * by,
        p[1] + ((q[1] - p[1]) * k) / m + (Math.sin(t / 15 + c) * 0.6 + Math.sin(t / 6.1 + a) * 0.4) * by
      ]);
    }
    L += l;
  }
  if (!shut) o.push(P[n - 1]);
  return o;
}
/** the pen: thick and thin by turns */
export function pen(g, P, { w = 1.8, c = INK, by = 0.7, seed = 1, shut = true, a = 1 } = {}) {
  const H = by ? hand(P, by, seed, shut) : P,
    n = H.length;
  g.save();
  g.globalAlpha *= a;
  g.strokeStyle = c;
  g.lineCap = g.lineJoin = 'round';
  const end = shut ? n : n - 1,
    S = 4;
  for (let i = 0; i < end; i += S) {
    g.lineWidth = w * (0.78 + 0.42 * Math.abs(Math.sin(i * 0.37 + seed)));
    g.beginPath();
    g.moveTo(H[i][0], H[i][1]);
    for (let k = 1; k <= S && i + k <= end; k++) {
      const q = H[(i + k) % n];
      g.lineTo(q[0], q[1]);
    }
    g.stroke();
  }
  g.restore();
}
/* ---------- paper ---------- */
let tile;
const make = (w, h) => {
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.ceil(w));
  c.height = Math.max(1, Math.ceil(h));
  return c;
};
function paper() {
  if (tile) return tile;
  const n = 192,
    c = make(n, n),
    g = c.getContext('2d'),
    d = g.createImageData(n, n),
    r = rng(5),
    v = new Float32Array(n * n).map(() => r());
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      const at = (a, b) => v[((y + b + n) % n) * n + ((x + a + n) % n)],
        q = (at(0, 0) * 2 + at(1, 0) + at(0, 1) + at(-1, 0) + at(0, -1) + at(2, 1)) / 7 - 0.5,
        i = (y * n + x) * 4,
        k = q > 0 ? 255 : 30;
      d.data[i] = k;
      d.data[i + 1] = q > 0 ? 246 : 18;
      d.data[i + 2] = q > 0 ? 225 : 8;
      d.data[i + 3] = Math.min(255, Math.abs(q) * 420);
    }
  g.putImageData(d, 0, 0);
  return (tile = c);
}
export function grain(g, x, y, w, h, a = 0.16) {
  g.save();
  g.globalAlpha *= a;
  g.fillStyle = g.createPattern(paper(), 'repeat');
  g.translate(x, y);
  g.scale(0.5, 0.5);
  g.fillRect(0, 0, w * 2, h * 2);
  g.restore();
}
/** blots of water: some spots deeper, some paler. Runs inside whatever is clipped */
export function blots(g, x, y, w, h, c, { n = 9, a = 0.16, seed = 1, size = 0.5 } = {}) {
  const r = rng(seed + 77),
    dk = mix(c, '#3a1a08', 0.55),
    lt = mix(c, '#fff8e4', 0.7);
  for (let i = 0; i < n; i++) {
    const q = Math.max(w, h) * size * (0.35 + r() * 0.65),
      X = x + r() * w,
      Y = y + r() * h,
      k = r() < 0.5 ? dk : lt,
      G = g.createRadialGradient(X, Y, 0, X, Y, q);
    G.addColorStop(0, fade(k, a * (0.5 + r() * 0.5)));
    G.addColorStop(0.72, fade(k, a * 0.5));
    G.addColorStop(1, fade(k, 0));
    g.fillStyle = G;
    g.fillRect(X - q, Y - q, q * 2, q * 2);
  }
}
/** a filled shape: colour, blots, light from the upper left, colour gathered at the edge, paper, and the pen */
export function wash(
  g,
  P,
  c,
  { ink = 1.8, seed = 1, by = 0.7, a = 0.16, n = 7, lit = 0.2, edge = 0.22, tooth = 0.16, inside, pc = INK } = {}
) {
  const H = by ? hand(P, by, seed) : P,
    xs = H.map(p => p[0]),
    ys = H.map(p => p[1]),
    x = Math.min(...xs),
    y = Math.min(...ys),
    w = Math.max(...xs) - x,
    h = Math.max(...ys) - y;
  g.save();
  trace(g, H);
  g.clip();
  g.fillStyle = c;
  g.fillRect(x - 1, y - 1, w + 2, h + 2);
  if (n) blots(g, x, y, w, h, c, { n, a, seed });
  if (lit) {
    const G = g.createLinearGradient(x, y, x + w * 0.6, y + h);
    G.addColorStop(0, `rgba(255,250,228,${lit})`);
    G.addColorStop(0.5, 'rgba(255,250,228,0)');
    G.addColorStop(1, `rgba(50,20,10,${lit * 0.95})`);
    g.fillStyle = G;
    g.fillRect(x, y, w, h);
  }
  inside?.(g, x, y, w, h);
  if (edge) {
    trace(g, H);
    g.strokeStyle = mix(c, '#2a1006', 0.6);
    g.globalAlpha *= edge;
    g.lineWidth = Math.min(7, w * 0.16);
    g.stroke();
    g.globalAlpha /= edge;
  }
  if (tooth) grain(g, x, y, w, h, tooth);
  g.restore();
  if (ink) pen(g, H, { w: ink, by: 0, seed, c: pc });
}
export const soft = (g, P, { x = 3, y = 5, blur = 7, a = 0.4, c = '#1c0c04' } = {}) => {
  const k = g.getTransform().a;
  g.save();
  g.shadowColor = fade(c, a);
  g.shadowBlur = blur * k;
  g.shadowOffsetX = x * k + 6000;
  g.shadowOffsetY = y * k;
  g.translate(-6000 / k, 0);
  trace(g, P);
  g.fillStyle = '#000';
  g.fill();
  g.restore();
};
/** a picture made once and kept, three dots to a point; (0,0) is its middle */
const kept = new Map();
export function keep(k, w, h, draw) {
  let c = kept.get(k);
  if (!c) {
    if (kept.size > 260) kept.clear();
    c = make(w * 3, h * 3);
    const g = c.getContext('2d');
    g.scale(3, 3);
    g.translate(w / 2, h / 2);
    draw(g);
    c.W = w;
    c.H = h;
    kept.set(k, c);
  }
  return c;
}
export const set = (g, c, x, y, { r = 0, s = 1, sy = s, a = 1 } = {}) => {
  g.save();
  if (a !== 1) g.globalAlpha *= a;
  g.translate(x, y);
  if (r) g.rotate(r);
  if (s !== 1 || sy !== 1) g.scale(s, sy);
  g.drawImage(c, -c.W / 2, -c.H / 2, c.W, c.H);
  g.restore();
};
/* ---------- stuffs ---------- */
export const WOOD = '#a86c3a';
/** boards of wood; dir 'h' or 'v', size: one board */
export function wood(g, P, { c = WOOD, dir = 'h', size = 34, seed = 1, ink = 2.2, lines = 1 } = {}) {
  wash(g, P, c, {
    ink,
    seed,
    a: 0.2,
    inside: (g, x, y, w, h) => {
      const r = rng(seed + 3),
        V = dir === 'v',
        L = V ? h : w,
        B = V ? w : h,
        n = Math.max(1, Math.round(B / size)),
        s = B / n,
        dk = mix(c, '#2a1006', 0.62);
      const ln = (p, a, lw, al, amp, ph) => {
        g.beginPath();
        for (let t = 0; t <= L; t += 12) {
          const o = p + Math.sin(t / 38 + ph) * amp + Math.sin(t / 15 + ph * 2) * amp * 0.3;
          V ? g.lineTo(x + o, y + t) : g.lineTo(x + t, y + o);
        }
        g.strokeStyle = fade(a, al);
        g.lineWidth = lw;
        g.stroke();
      };
      for (let i = 0; i < n; i++) {
        const t = r();
        g.fillStyle = fade(t < 0.5 ? '#3a1806' : '#ffe2ac', 0.05 + r() * 0.12);
        V ? g.fillRect(x + i * s, y, s, h) : g.fillRect(x, y + i * s, w, s);
        if (lines)
          for (let q = 3; q < s - 1; q += 2.6 + r() * 3.4)
            ln(i * s + q, r() < 0.72 ? dk : '#ffe6b8', 0.5 + r() * 0.8, 0.12 + r() * 0.24, 0.8 + r() * 1.4, r() * 9);
        if (L > 90 && r() < 0.6) {
          const u = r() * L,
            m = i * s + s * (0.3 + r() * 0.4),
            X = V ? x + m : x + u,
            Y = V ? y + u : y + m;
          for (const k of [5, 3.2, 1.4]) {
            g.beginPath();
            g.ellipse(X, Y, V ? k * 0.7 : k * 1.5, V ? k * 1.5 : k * 0.7, 0, 0, TAU);
            g.strokeStyle = fade(dk, 0.5);
            g.lineWidth = 0.9;
            g.stroke();
          }
        }
        if (i) {
          ln(i * s, '#241006', 1.9, 0.75, 0.5, i);
          ln(i * s + 1.7, '#ffe2ac', 0.8, 0.3, 0.5, i);
        }
      }
    }
  });
}
export const nail = (g, x, y, r = 3.6, c = '#d9a441') => {
  g.save();
  g.fillStyle = 'rgba(20,8,2,.45)';
  g.beginPath();
  g.arc(x + 1, y + 1.6, r + 0.6, 0, TAU);
  g.fill();
  const G = g.createRadialGradient(x - r * 0.4, y - r * 0.4, 0.3, x, y, r * 1.1);
  G.addColorStop(0, mix(c, '#fff6d8', 0.75));
  G.addColorStop(0.5, c);
  G.addColorStop(1, mix(c, '#3a1806', 0.55));
  g.fillStyle = G;
  g.beginPath();
  g.arc(x, y, r, 0, TAU);
  g.fill();
  g.strokeStyle = INK;
  g.lineWidth = 1;
  g.stroke();
  g.restore();
};
/** ground or wall over all that is seen */
export function ground(g, b, c, { seed = 1, n = 26, a = 0.2, tooth = 0.22, size = 0.42 } = {}) {
  g.fillStyle = c;
  g.fillRect(b.x - 2, b.y - 2, b.w + 4, b.h + 4);
  blots(g, b.x, b.y, b.w, b.h, c, { n, a, seed, size });
  grain(g, b.x, b.y, b.w, b.h, tooth);
}
/** short pen strokes of grass, straw or sand */
export function tufts(g, x, y, w, h, n, { c = '#7a5a30', seed = 1, l = 6, a = 0.5 } = {}) {
  const r = rng(seed + 11);
  g.save();
  g.strokeStyle = fade(c, a);
  g.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const X = x + r() * w,
      Y = y + r() * h,
      q = l * (0.5 + r() * 0.7);
    g.lineWidth = 0.8 + r() * 0.7;
    for (const d of [-0.45, 0, 0.4]) {
      g.beginPath();
      g.moveTo(X, Y);
      g.quadraticCurveTo(X + d * q * 0.4, Y - q * 0.6, X + d * q, Y - q);
      g.stroke();
    }
  }
  g.restore();
}
/* ---------- things of the town ---------- */
/** a palm from the side; its foot on (x, y) */
export function palm(g, x, y, h, seed = 1) {
  const r = rng(seed),
    lean = (r() - 0.5) * h * 0.2,
    T = [x + lean, y - h];
  const tr = [];
  for (let i = 0; i <= 8; i++) {
    const t = i / 8;
    tr.push([x + lean * t * t - h * (0.045 - 0.012 * t), y - h * t]);
  }
  for (let i = 8; i >= 0; i--) {
    const t = i / 8;
    tr.push([x + lean * t * t + h * (0.045 - 0.012 * t), y - h * t]);
  }
  wash(g, tr, '#a9794a', {
    ink: 1.4,
    seed,
    n: 3,
    inside: () => {
      g.strokeStyle = 'rgba(58,30,14,.55)';
      g.lineWidth = 1;
      for (let i = 1; i < 12; i++) {
        const t = i / 12,
          X = x + lean * t * t,
          Y = y - h * t;
        g.beginPath();
        g.moveTo(X - h * 0.06, Y - 2);
        g.quadraticCurveTo(X, Y + 3, X + h * 0.06, Y - 2);
        g.stroke();
      }
    }
  });
  for (const [a, l] of [
    [-2.9, 0.5],
    [-0.25, 0.5],
    [-2.45, 0.54],
    [-0.7, 0.54],
    [2.85, 0.42],
    [0.3, 0.42],
    [-1.95, 0.5],
    [-1.2, 0.5]
  ]) {
    const L = h * l,
      ex = T[0] + Math.cos(a) * L,
      ey = T[1] + Math.sin(a) * L * 0.75 + L * 0.28,
      mx = T[0] + Math.cos(a) * L * 0.55,
      my = T[1] + Math.sin(a) * L * 0.75 - L * 0.12,
      up = [],
      dn = [];
    for (let i = 0; i <= 8; i++) {
      const t = i / 8,
        X = (1 - t) ** 2 * T[0] + 2 * t * (1 - t) * mx + t * t * ex,
        Y = (1 - t) ** 2 * T[1] + 2 * t * (1 - t) * my + t * t * ey,
        q = Math.sin(t * Math.PI * 0.92 + 0.1) * h * 0.062;
      up.push([X, Y - q * 0.5]);
      dn.unshift([X + (i % 2 ? 1.5 : -1), Y + q * (i % 2 ? 1.5 : 0.8)]);
    }
    wash(g, [...up, ...dn], ['#6f8f3c', '#5c8040', '#83a046'][Math.floor(r() * 3)], { ink: 1.1, seed: seed + l * 9, n: 2, by: 0.4 });
  }
  for (const d of [-1, 0, 1]) {
    g.beginPath();
    g.arc(T[0] + d * h * 0.035, T[1] + h * 0.05, h * 0.028, 0, TAU);
    g.fillStyle = '#c47a2a';
    g.fill();
    g.strokeStyle = INK;
    g.lineWidth = 0.9;
    g.stroke();
  }
}
/** a house of the town from the front, foot on y; kind 0 flat with battlements, 1 dome, 2 tower with a wind catcher */
export function home(g, x, y, w, h, { kind = 0, c = '#ecd2a0', seed = 1, lamp = false, door = '#2f7a78', roof = '#3b8f92' } = {}) {
  const r = rng(seed);
  if (kind === 1) {
    const d = [];
    for (let i = 0; i <= 16; i++) {
      const t = Math.PI + (i * Math.PI) / 16;
      d.push([x + w / 2 + Math.cos(t) * w * 0.36, y - h + Math.sin(t) * w * 0.4 * (1 + 0.1 * (1 - Math.abs(Math.cos(t))))]);
    }
    wash(g, d, roof, { ink: 1.5, seed });
    pen(
      g,
      [
        [x + w / 2, y - h - w * 0.43],
        [x + w / 2, y - h - w * 0.56]
      ],
      { w: 1.6, shut: false }
    );
    nail(g, x + w / 2, y - h - w * 0.58, 2.4);
  }
  const top = y - h,
    P =
      kind === 0
        ? [
            [x, y],
            [x, top - 5],
            [x + w * 0.1, top - 5],
            ...Array.from({ length: 5 }, (_, i) => {
              const q = x + w * (0.1 + i * 0.16);
              return [
                [q, top],
                [q + w * 0.06, top],
                [q + w * 0.06, top - 5],
                [q + w * 0.16, top - 5]
              ];
            }).flat(),
            [x + w, top - 5],
            [x + w, y]
          ]
        : [
            [x, y],
            [x, top],
            [x + w, top],
            [x + w, y]
          ];
  wash(g, P, c, {
    ink: 1.6,
    seed,
    inside: g => {
      g.strokeStyle = 'rgba(120,76,36,.35)';
      g.lineWidth = 0.9;
      for (let i = 0; i < (w * h) / 420; i++) {
        const X = x + r() * w,
          Y = top + r() * h;
        g.beginPath();
        g.moveTo(X, Y);
        g.lineTo(X + 5 + r() * 5, Y + r());
        g.stroke();
      }
    }
  });
  const glass = lamp ? '#ffc65a' : '#3f7f8a',
    q = Math.min(w * 0.19, 11),
    cols = w > 46 ? 2 : 1;
  for (let i = 0; i < cols; i++) {
    const X = x + w * (cols === 2 ? 0.2 + i * 0.42 : 0.4),
      Y = top + Math.min(12, h * 0.16);
    wash(g, arch(X, Y, q, q * 1.5), glass, { ink: 1.3, seed: seed + i, n: 2, tooth: 0 });
    if (lamp) glow(g, X + q / 2, Y + q * 0.8, q * 2.6, 0.4);
    g.strokeStyle = fade(INK, 0.7);
    g.lineWidth = 0.8;
    g.beginPath();
    g.moveTo(X + q / 2, Y);
    g.lineTo(X + q / 2, Y + q * 1.5);
    g.stroke();
  }
  if (h > 40) {
    const q = Math.min(w * 0.3, 18),
      X = x + w * 0.36,
      H = Math.min(q * 1.7, h * 0.45);
    wash(g, arch(X, y - H, q, H), door, { ink: 1.4, seed: seed + 5, n: 3 });
  }
  if (kind === 2) {
    wash(g, box(x + w * 0.18, top - h * 0.3, w * 0.64, h * 0.3, 1), mix(c, '#c08a4a', 0.25), { ink: 1.5, seed: seed + 8 });
    for (let i = 0; i < 3; i++)
      pen(
        g,
        [
          [x + w * (0.3 + i * 0.2), top - h * 0.24],
          [x + w * (0.3 + i * 0.2), top - h * 0.06]
        ],
        { w: 2.2, shut: false, by: 0.2 }
      );
  }
}
/** a row of houses and palms along y, over the width seen */
export function town(g, b, y, { seed = 1, s = 1, lamp = false, far = false } = {}) {
  const r = rng(seed),
    C = far ? ['#e2c596', '#d9b989', '#e6cda4'] : ['#efd6a6', '#e6c08c', '#f3e0b8', '#dfb27e'];
  let x = b.x - 12,
    i = 0;
  while (x < b.x + b.w + 10) {
    const w = (34 + r() * 34) * s,
      h = (30 + r() * 46) * s,
      k = [0, 1, 0, 2, 0][Math.floor(r() * 5)];
    if (r() < 0.3) palm(g, x + 4, y, (56 + r() * 26) * s, seed + i * 7 + 2);
    home(g, x, y, w, h, {
      kind: k,
      c: C[Math.floor(r() * C.length)],
      seed: seed * 9 + i,
      lamp: lamp && r() < 0.75,
      door: ['#2f7a78', '#a5442f', '#7a5a2a'][Math.floor(r() * 3)],
      roof: ['#3b8f92', '#c2613c'][Math.floor(r() * 2)]
    });
    x += w - 2 + (r() < 0.25 ? 12 * s : 0);
    i++;
  }
}
export function lantern(g, x, y, s = 1, lit = true, cord = 26) {
  g.save();
  g.translate(x, y);
  g.scale(s, s);
  pen(
    g,
    [
      [0, -cord],
      [0, 0]
    ],
    { w: 1.3, shut: false }
  );
  if (lit) glow(g, 0, 17, 54, 0.5);
  wash(
    g,
    [
      [-7, 6],
      [0, -2],
      [7, 6]
    ],
    '#c9912f',
    { ink: 1.4, n: 2 }
  );
  wash(
    g,
    [
      [-8, 7],
      [8, 7],
      [6.4, 27],
      [-6.4, 27]
    ],
    lit ? '#ffd272' : '#8fb8b0',
    { ink: 1.4, n: 2, tooth: 0 }
  );
  pen(
    g,
    [
      [-2.6, 8],
      [-2.2, 26]
    ],
    { w: 1, shut: false }
  );
  pen(
    g,
    [
      [2.6, 8],
      [2.2, 26]
    ],
    { w: 1, shut: false }
  );
  wash(g, box(-8.4, 26, 16.8, 5, 1.5), '#c9912f', { ink: 1.4, n: 2 });
  if (lit) {
    g.fillStyle = '#fff4cc';
    g.beginPath();
    g.ellipse(0, 18, 2.3, 4.6, 0, 0, TAU);
    g.fill();
  }
  g.restore();
}
export function glow(g, x, y, r, a = 0.4, c = '#ffc46a') {
  const G = g.createRadialGradient(x, y, 0, x, y, r);
  G.addColorStop(0, fade(c, a));
  G.addColorStop(0.45, fade(c, a * 0.4));
  G.addColorStop(1, fade(c, 0));
  g.fillStyle = G;
  g.fillRect(x - r, y - r, r * 2, r * 2);
}
/** night falls on what is painted so far; lamps are set after it */
export const dusk = (g, b, a = 0.6, c = '#343c84') => {
  g.save();
  g.globalCompositeOperation = 'multiply';
  g.fillStyle = mix('#ffffff', c, a);
  g.fillRect(b.x - 2, b.y - 2, b.w + 4, b.h + 4);
  g.restore();
};
export const sky = (g, b, y, nt, seed = 3) => {
  const G = g.createLinearGradient(0, b.y, 0, y);
  (nt ? ['#1c2a52', '#41477a', '#8a6580'] : ['#9cc9c6', '#d5dfc0', '#f8dfa9']).forEach((c, i) => G.addColorStop(i / 2, c));
  g.save();
  g.beginPath();
  g.rect(b.x, b.y, b.w, y - b.y);
  g.clip();
  g.fillStyle = G;
  g.fillRect(b.x, b.y, b.w, y - b.y);
  blots(g, b.x, b.y, b.w, y - b.y, nt ? '#4a5088' : '#e6e2c0', { n: 12, a: 0.22, seed, size: 0.3 });
  if (nt) {
    const r = rng(seed);
    for (let i = 0; i < 46; i++) {
      g.fillStyle = `rgba(255,244,210,${0.35 + r() * 0.6})`;
      g.beginPath();
      g.arc(b.x + r() * b.w, b.y + r() * (y - b.y) * 0.8, 0.6 + r() * 1.1, 0, TAU);
      g.fill();
    }
  }
  grain(g, b.x, b.y, b.w, y - b.y, 0.2);
  g.restore();
};
/** sadu: a woven band of diamonds and teeth */
export function sadu(g, x, y, w, h, { c = ['#a8322a', '#f3dfb4', '#e0a035', '#2b1d16'], seed = 1 } = {}) {
  wash(g, box(x, y, w, h, 1), c[0], {
    ink: 1.6,
    seed,
    inside: g => {
      const s = h * 0.9,
        n = Math.round(w / s),
        q = w / n;
      for (let i = 0; i < n; i++) {
        const X = x + (i + 0.5) * q,
          Y = y + h / 2;
        trace(g, [
          [X - q * 0.42, Y],
          [X, Y - h * 0.36],
          [X + q * 0.42, Y],
          [X, Y + h * 0.36]
        ]);
        g.fillStyle = i % 2 ? c[1] : c[2];
        g.fill();
        trace(g, [
          [X - q * 0.2, Y],
          [X, Y - h * 0.17],
          [X + q * 0.2, Y],
          [X, Y + h * 0.17]
        ]);
        g.fillStyle = c[3];
        g.fill();
      }
      g.fillStyle = c[1];
      for (const Y of [y + 1.6, y + h - 3]) for (let i = 0; i < w / 6; i++) g.fillRect(x + i * 6 + 1, Y, 3, 1.4);
    }
  });
}
export const text = (g, t, x, y, s = 18, c = INK, halo) => {
  g.save();
  g.font = `700 ${s}px T, Tahoma, sans-serif`;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.lineJoin = 'round';
  if (halo) {
    g.strokeStyle = halo;
    g.lineWidth = s * 0.28;
    g.strokeText(t, x, y + s * 0.06);
  }
  g.fillStyle = c;
  g.fillText(t, x, y + s * 0.06);
  g.restore();
};
export const ease = p => (p < 0.5 ? 2 * p * p : 1 - (2 - 2 * p) ** 2 / 2);
