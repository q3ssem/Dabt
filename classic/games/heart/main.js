var __defProp = Object.defineProperty;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __esm = (fn, res, err) => function __init() {
  if (err) throw err[0];
  try {
    return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
  } catch (e) {
    throw err = [e], e;
  }
};
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};

// ../../../tmp/mind-release/games/heart/rules.js
function flow(st, L, w, e) {
  const T = torque(st, L, w), [p, q, way] = st.pipes[e];
  if (!T) return { n: 0, why: "level" };
  const a = T > 0 ? p : q, b = T > 0 ? q : p;
  if (way && way !== Math.sign(T)) return { a, b, n: 0, why: "way" };
  if (!L[a]) return { a, b, n: 0, why: "empty" };
  if (L[b] === st.cap[b]) return { a, b, n: 0, why: "full" };
  const room = Math.floor((st.lim - Math.abs(T)) / Math.abs(ARM[b] - ARM[a])), most = Math.min(L[a], st.cap[b] - L[b]);
  return room < 1 ? { a, b, n: 0, why: "red" } : { a, b, n: Math.min(room, most), why: room < most ? "red" : L[a] <= st.cap[b] - L[b] ? "empty" : "full" };
}
function route(st, L0, w0) {
  if (lit(st, L0, w0)) return [];
  const key = (L, w) => (((L[0] * 11 + L[1]) * 11 + L[2]) * 11 + L[3]) * 7 + w + 3, seen = /* @__PURE__ */ new Set([key(L0, w0)]), q = [[L0, w0, null, ""]];
  const add = (L, w, n, m) => {
    const k = key(L, w);
    if (seen.has(k)) return null;
    seen.add(k);
    const v = [L, w, n, m];
    q.push(v);
    return lit(st, L, w) ? v : null;
  };
  for (const n of q) {
    const [L, w] = n;
    let end = null;
    for (let k = -REACH; k <= REACH && !end; k++) if (k !== w && Math.abs(torque(st, L, k)) <= st.lim) end = add(L, k, n, "w" + k);
    for (let e = 0; e < st.pipes.length && !end; e++) {
      const f = flow(st, L, w, e);
      if (f.n) {
        const M = L.slice();
        M[f.a] -= f.n;
        M[f.b] += f.n;
        end = add(M, w, n, "v" + e);
      }
    }
    if (end) {
      const o = [];
      for (let v = end; v[2]; v = v[2]) o.unshift(v[3]);
      return o;
    }
  }
  return null;
}
var ARM, REACH, torque, lit;
var init_rules = __esm({
  "../../../tmp/mind-release/games/heart/rules.js"() {
    ARM = [-2, -1, 1, 2];
    REACH = 3;
    torque = (st, L, w) => L[0] * -2 - L[1] + L[2] + L[3] * 2 + st.m * w;
    lit = (st, L, w) => st.goal.every((g, i) => g === null || g === L[i]) && (!st.level || torque(st, L, w) === 0);
  }
});

// ../../../tmp/mind-release/games/heart/room.js
function archPath(g, o = 0) {
  const a = ARCH, r = a.w + o;
  g.beginPath();
  g.moveTo(a.x - r, a.sill + o * 0.4);
  g.lineTo(a.x - r, a.spring);
  g.bezierCurveTo(a.x - r, a.spring - 62 - o * 0.4, a.x - r * 0.56, a.top - o, a.x, a.top - o);
  g.bezierCurveTo(a.x + r * 0.56, a.top - o, a.x + r, a.spring - 62 - o * 0.4, a.x + r, a.spring);
  g.lineTo(a.x + r, a.sill + o * 0.4);
  g.closePath();
}
function brass(g, x0, y0, x1, y1, cold) {
  const l = g.createLinearGradient(x0, y0, x1, y1), c = cold ? ["#3b2a1a", "#8f6c35", "#dcc27e", "#7c5a2a", "#33210f"] : ["#5b3710", "#c58a30", "#ffe6a0", "#b27423", "#4a2b0e"];
  [0, 0.24, 0.42, 0.72, 1].forEach((p, i) => l.addColorStop(p, c[i]));
  return l;
}
function grain() {
  if (grainOf) return grainOf;
  const n = 256, c = document.createElement("canvas");
  c.width = c.height = n;
  const g = c.getContext("2d"), d = g.createImageData(n, n), R = rng(5), lat = (k) => {
    const q = Array.from({ length: k * k }, R);
    return (x, y) => {
      const u = x / n * k, v = y / n * k, i = u | 0, j = v | 0, f = u - i, h = v - j, s = (t) => t * t * (3 - 2 * t), p = (a2, b2) => q[b2 % k * k + a2 % k];
      return (p(i, j) * (1 - s(f)) + p(i + 1, j) * s(f)) * (1 - s(h)) + (p(i, j + 1) * (1 - s(f)) + p(i + 1, j + 1) * s(f)) * s(h);
    };
  }, a = lat(5), b = lat(17), e = lat(64);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const v = (a(x, y) * 0.5 + b(x, y) * 0.3 + e(x, y) * 0.2 + (R() - 0.5) * 0.16) * 255, o = (y * n + x) * 4;
    d.data[o] = d.data[o + 1] = d.data[o + 2] = v;
    d.data[o + 3] = 255;
  }
  g.putImageData(d, 0, 0);
  return grainOf = c;
}
function field(seed, parts) {
  const n = 256, R = rng(seed), v = new Float32Array(n * n);
  for (const [k, w] of parts) {
    const q = Array.from({ length: k * k }, R), s = (t) => t * t * (3 - 2 * t);
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const u = x / n * k, t = y / n * k, i = u | 0, j = t | 0, f = s(u - i), h = s(t - j), p = (a, b) => q[b % k * k + a % k];
      v[y * n + x] += w * ((p(i, j) * (1 - f) + p(i + 1, j) * f) * (1 - h) + (p(i, j + 1) * (1 - f) + p(i + 1, j + 1) * f) * h);
    }
  }
  const o = Float32Array.from(v).sort(), B = 512, lo = o[0], hi = o[o.length - 1], rank = new Float32Array(B + 1);
  let c = 0;
  for (let b = 0; b <= B; b++) {
    const t = lo + (hi - lo) * b / B;
    while (c < o.length && o[c] <= t) c++;
    rank[b] = c / o.length;
  }
  return v.map((x) => rank[Math.round((x - lo) / (hi - lo) * B)]);
}
function years(kind) {
  if (tiles[kind]) return tiles[kind];
  const n = 256, c = document.createElement("canvas");
  c.width = c.height = n;
  const g = c.getContext("2d"), d = g.createImageData(n, n), A = field(kind === "brass" ? 11 : 23, [[4, 1], [11, 0.7], [34, 0.4], [90, 0.2]]), B2 = field(kind === "brass" ? 47 : 61, [[7, 1], [19, 0.6], [60, 0.45], [120, 0.2]]), st = (a, b, x) => {
    x = Math.max(0, Math.min(1, (x - a) / (b - a)));
    return x * x * (3 - 2 * x);
  }, R = rng(9);
  for (let i = 0; i < n * n; i++) {
    let p = [0, 0, 0], a = 0;
    const over = (q, k) => {
      const o = k + a * (1 - k);
      if (o > 0) p = p.map((v, j) => (q[j] * k + v * a * (1 - k)) / o);
      a = o;
    };
    if (kind === "brass") {
      over([44, 28, 16], 0.56 * (1 - st(0.05, 1, A[i])));
      over([58, 34, 16], 0.26 * st(0.55, 0.95, B2[i]));
      over([84, 134, 112], 0.5 * st(0.86, 1, B2[i]) * st(0.3, 0.8, A[i]));
      over([40, 66, 54], 0.3 * st(0.965, 1, B2[i]));
      if (R() < 0.012) over([24, 14, 8], 0.55);
    } else {
      over([228, 206, 176], 0.16 * (1 - st(0.2, 0.5, B2[i])));
      over([30, 14, 10], 0.2 * st(0.45, 0.8, B2[i]));
      over([176, 84, 34], 0.8 * st(0.8, 0.845, A[i]));
      over([58, 40, 33], 0.95 * st(0.85, 0.865, A[i]));
      over([112, 62, 36], 0.6 * st(0.93, 0.97, A[i]));
      if (R() < 8e-3) over([30, 14, 8], 0.5);
    }
    d.data.set([p[0], p[1], p[2], a * 255], i * 4);
  }
  g.putImageData(d, 0, 0);
  g.lineCap = "round";
  for (let i = 0; i < 90; i++) {
    const x = R() * n, y = R() * n, t = R() * TAU, l = 6 + R() * 34;
    g.lineWidth = 0.7 + R() * 0.8;
    for (const [q, col] of [[0, kind === "brass" ? "rgba(255,240,196,.34)" : "rgba(255,226,200,.3)"], [1.1, "rgba(30,16,8,.34)"]]) {
      g.strokeStyle = col;
      g.beginPath();
      g.moveTo(x + q, y + q);
      g.lineTo(x + q + Math.cos(t) * l, y + q + Math.sin(t) * l);
      g.stroke();
    }
  }
  return tiles[kind] = c;
}
function wear(g, kind = "brass", a = 1, stroke) {
  let m = pats.get(g);
  if (!m) pats.set(g, m = {});
  let p = m[kind];
  if (!p) {
    p = m[kind] = g.createPattern(years(kind), "repeat");
    p.setTransform(new DOMMatrix([0.5, 0, 0, 0.5, 0, 0]));
  }
  const o = g.globalAlpha;
  g.globalAlpha = o * a;
  if (stroke) {
    g.strokeStyle = p;
    g.stroke();
  } else {
    g.fillStyle = p;
    g.fill();
  }
  g.globalAlpha = o;
}
function wheel(r, n, dark, arms = 5) {
  const K = 2.5, S2 = Math.ceil(r + 4), c = document.createElement("canvas");
  c.width = c.height = S2 * 2 * K;
  const g = c.getContext("2d");
  g.scale(K, K);
  g.translate(S2, S2);
  g.lineJoin = "round";
  const teeth = () => {
    g.beginPath();
    for (let i = 0; i < n; i++) {
      const a = i / n * TAU, s = TAU / n;
      for (const [q, k] of [[-0.3, 0.87], [-0.17, 1], [0.17, 1], [0.3, 0.87]]) g.lineTo(Math.cos(a + s * q) * r * k, Math.sin(a + s * q) * r * k);
    }
    g.closePath();
  };
  teeth();
  g.moveTo(r * 0.68, 0);
  g.arc(0, 0, r * 0.68, 0, TAU, true);
  g.fillStyle = brass(g, -r, -r, r, r, dark);
  g.fill("evenodd");
  g.save();
  g.clip("evenodd");
  g.beginPath();
  g.rect(-r, -r, r * 2, r * 2);
  wear(g, "brass", 1);
  g.restore();
  g.strokeStyle = "#1e120a";
  g.lineWidth = 1.7;
  g.stroke();
  g.beginPath();
  g.arc(0, 0, r * 0.68, 0, TAU);
  g.stroke();
  g.beginPath();
  g.arc(0, 0, r * 0.77, 0, TAU);
  g.strokeStyle = "rgba(30,16,8,.45)";
  g.lineWidth = 1;
  g.stroke();
  for (let i = 0; i < arms; i++) {
    const a = i / arms * TAU;
    g.beginPath();
    g.moveTo(0, 0);
    g.quadraticCurveTo(Math.cos(a + 0.35) * r * 0.4, Math.sin(a + 0.35) * r * 0.4, Math.cos(a) * r * 0.7, Math.sin(a) * r * 0.7);
    g.strokeStyle = "#1e120a";
    g.lineWidth = r * 0.12 + 3;
    g.stroke();
    g.strokeStyle = dark ? "#8c6b38" : "#b98a42";
    g.lineWidth = r * 0.12;
    g.stroke();
    wear(g, "brass", 0.8, 1);
  }
  g.beginPath();
  g.arc(0, 0, r * 0.22, 0, TAU);
  g.fillStyle = brass(g, -r * 0.2, -r * 0.2, r * 0.2, r * 0.2, dark);
  g.fill();
  g.strokeStyle = "#1e120a";
  g.lineWidth = 1.5;
  g.stroke();
  g.globalCompositeOperation = "source-atop";
  g.fillStyle = dark ? "rgba(12,12,22,.5)" : "rgba(26,18,14,.42)";
  g.fillRect(-S2, -S2, S2 * 2, S2 * 2);
  return { c, S: S2 };
}
function paintedRoom(art) {
  const c = document.createElement("canvas"), K = 3;
  c.width = 620 * K;
  c.height = 932 * K;
  const g = c.getContext("2d"), w = art.width / 3, x0 = 95 - (w - 430) / 2;
  g.scale(K, K);
  g.imageSmoothingQuality = "high";
  for (const s of [-1, 1]) {
    g.save();
    g.translate(s < 0 ? x0 + 0.4 : x0 + w - 0.4, 0);
    g.scale(-1, 1);
    g.drawImage(art, s < 0 ? 0 : -w, 0, w, 932);
    g.restore();
  }
  g.clearRect(x0, 0, w, 932);
  g.drawImage(art, x0, 0, w, 932);
  g.translate(95, 0);
  g.beginPath();
  g.roundRect(385.5, 400, 7, 76, 3.5);
  g.fillStyle = "rgba(12,8,8,.85)";
  g.fill();
  g.strokeStyle = "rgba(214,176,104,.55)";
  g.lineWidth = 1.1;
  g.stroke();
  return c;
}
function paintRoom(night, room, lamp, art) {
  if (art) return paintedRoom(art);
  const c = document.createElement("canvas"), K = 2;
  c.width = 620 * K;
  c.height = 932 * K;
  const g = c.getContext("2d"), R = rng(31 + room * 7);
  g.scale(K, K);
  g.translate(95, 0);
  g.lineJoin = g.lineCap = "round";
  const tone = [[[176, 158, 130], [138, 124, 108]], [[162, 152, 134], [120, 116, 110]], [[150, 158, 156], [112, 122, 128]]][room], ink = [58, 42, 34];
  const bend = (x, y) => y + (x - 215) ** 2 * (y - 400) * 95e-8, at = (u) => 215 + 352 * Math.sin(u);
  g.fillStyle = rgb(mix(tone[0], ink, 0.55));
  g.fillRect(-95, 0, 620, 932);
  for (let r = 0, y = -20; y < 700; r++) {
    const h = 40 + R() * 12;
    for (let u = -1.25 - r % 2 * 0.09 - R() * 0.05; u < 1.25; ) {
      const w = 0.15 + R() * 0.13, x0 = at(Math.max(-1.45, u)) + 1.2, x1 = at(Math.min(1.45, u + w)) - 1.2, j = () => (R() - 0.5) * 3.4, side = Math.min(1, Math.abs(u + w / 2) / 1.15), base = mix(mix(tone[0], tone[1], R() * 0.8), ink, side * side * 0.5 + R() * 0.07), P = [[x0 + j(), bend(x0, y) + 1.4 + j()], [x1 + j(), bend(x1, y) + 1.4 + j()], [x1 + j(), bend(x1, y + h) - 1.4 + j()], [x0 + j(), bend(x0, y + h) - 1.4 + j()]];
      const path = () => {
        g.beginPath();
        const q = 5;
        P.forEach((p2, i) => {
          const n = P[(i + 1) % 4], b = P[(i + 3) % 4], d1 = Math.hypot(b[0] - p2[0], b[1] - p2[1]) || 1, d2 = Math.hypot(n[0] - p2[0], n[1] - p2[1]) || 1, a = [p2[0] + (b[0] - p2[0]) / d1 * q, p2[1] + (b[1] - p2[1]) / d1 * q], e = [p2[0] + (n[0] - p2[0]) / d2 * q, p2[1] + (n[1] - p2[1]) / d2 * q];
          i ? g.lineTo(...a) : g.moveTo(...a);
          g.quadraticCurveTo(...p2, ...e);
        });
        g.closePath();
      };
      path();
      const l = g.createLinearGradient(x0, y, x0 + (x1 - x0) * 0.35, y + h);
      l.addColorStop(0, rgb(mix(base, [255, 244, 214], 0.2)));
      l.addColorStop(0.55, rgb(base));
      l.addColorStop(1, rgb(mix(base, ink, 0.28)));
      g.fillStyle = l;
      g.fill();
      g.strokeStyle = rgb(ink, 0.62);
      g.lineWidth = 1.5;
      g.stroke();
      if (R() < 0.3) {
        g.strokeStyle = rgb(ink, 0.3);
        g.lineWidth = 1;
        g.beginPath();
        let cx = x0 + (x1 - x0) * R(), cy = bend(x0, y) + 4;
        g.moveTo(cx, cy);
        for (let i = 0; i < 4; i++) g.lineTo(cx += (R() - 0.5) * 9, cy += h * 0.2);
        g.stroke();
      }
      u += w;
    }
    y += h;
  }
  const line = (w, a = 0.8) => {
    g.strokeStyle = rgb(ink, a);
    g.lineWidth = w;
    g.stroke();
  };
  const cog = (x, y, r, n, a0 = 0) => {
    g.save();
    g.translate(x, y);
    g.rotate(a0);
    g.beginPath();
    for (let i = 0; i < n; i++) {
      const a = i / n * TAU, s = TAU / n;
      g.lineTo(Math.cos(a) * r * 0.86, Math.sin(a) * r * 0.86);
      g.lineTo(Math.cos(a + s * 0.16) * r, Math.sin(a + s * 0.16) * r);
      g.lineTo(Math.cos(a + s * 0.42) * r, Math.sin(a + s * 0.42) * r);
      g.lineTo(Math.cos(a + s * 0.58) * r * 0.86, Math.sin(a + s * 0.58) * r * 0.86);
    }
    g.closePath();
    g.moveTo(r * 0.56, 0);
    g.arc(0, 0, r * 0.56, 0, TAU, true);
    g.fillStyle = brass(g, -r, -r, r, r, 1);
    g.fill("evenodd");
    line(1.8);
    for (let i = 0; i < 5; i++) {
      const a = i / 5 * TAU;
      g.beginPath();
      g.moveTo(Math.cos(a) * r * 0.14, Math.sin(a) * r * 0.14);
      g.lineTo(Math.cos(a) * r * 0.6, Math.sin(a) * r * 0.6);
      g.strokeStyle = "#3a2712";
      g.lineWidth = r * 0.13 + 2.6;
      g.stroke();
      g.strokeStyle = "#a57c3d";
      g.lineWidth = r * 0.13;
      g.stroke();
    }
    g.beginPath();
    g.arc(0, 0, r * 0.2, 0, TAU);
    g.fillStyle = brass(g, -r * 0.2, -r * 0.2, r * 0.2, r * 0.2);
    g.fill();
    line(1.6);
    g.restore();
  };
  const shade = (x, y, rx, ry, a) => {
    const q = g.createRadialGradient(0, 0, 0, 0, 0, 1);
    q.addColorStop(0, `rgba(30,20,16,${a})`);
    q.addColorStop(1, "rgba(30,20,16,0)");
    g.save();
    g.translate(x, y);
    g.scale(rx, ry);
    g.fillStyle = q;
    g.fillRect(-1, -1, 2, 2);
    g.restore();
  };
  if (room === 1) {
    shade(36, 300, 92, 130, 0.5);
    shade(404, 280, 92, 140, 0.5);
    cog(16, 250, 62, 18, 0.1);
    cog(70, 330, 34, 11, 0.3);
    cog(-24, 360, 46, 14, 0.2);
    cog(420, 232, 56, 17, 0.4);
    cog(372, 316, 32, 11, 0.1);
    cog(448, 338, 50, 15);
    cog(30, 470, 40, 13, 0.5);
    cog(404, 476, 44, 14, 0.2);
  }
  if (room === 0) for (const [x, y, w] of [[-30, 250, 104], [354, 262, 110]]) {
    shade(x + w / 2, y + 12, w * 0.7, 26, 0.5);
    g.beginPath();
    g.rect(x, y, w, 9);
    g.fillStyle = "#7a4f2c";
    g.fill();
    line(1.6);
    for (let i = 0, u = x + 8; u < x + w - 14; i++) {
      const bw = 13 + R() * 9, bh = 22 + R() * 24, col = [[196, 142, 62], [92, 128, 120], [150, 84, 58], [214, 190, 140]][R() * 4 | 0];
      g.beginPath();
      g.moveTo(u, y);
      g.lineTo(u, y - bh * 0.66);
      g.quadraticCurveTo(u, y - bh * 0.8, u + bw * 0.32, y - bh * 0.86);
      g.lineTo(u + bw * 0.32, y - bh);
      g.lineTo(u + bw * 0.68, y - bh);
      g.lineTo(u + bw * 0.68, y - bh * 0.86);
      g.quadraticCurveTo(u + bw, y - bh * 0.8, u + bw, y - bh * 0.66);
      g.lineTo(u + bw, y);
      g.closePath();
      const l = g.createLinearGradient(u, 0, u + bw, 0);
      l.addColorStop(0, rgb(mix(col, [255, 250, 220], 0.35), 0.95));
      l.addColorStop(1, rgb(mix(col, ink, 0.4), 0.95));
      g.fillStyle = l;
      g.fill();
      line(1.5);
      u += bw + 3 + R() * 6;
    }
  }
  if (room === 2) {
    for (const s of [-1, 1]) {
      const x = 215 + s * 186;
      shade(x, 300, 60, 170, 0.45);
      g.beginPath();
      g.ellipse(x, 214, 40, 56, 0, 0, TAU);
      g.fillStyle = brass(g, x - 40, 160, x + 40, 270);
      g.fill();
      line(2);
      const l = g.createLinearGradient(x - 30, 170, x + 30, 260);
      l.addColorStop(0, "#dfeeea");
      l.addColorStop(0.5, "#7fa6a8");
      l.addColorStop(1, "#3f6670");
      g.beginPath();
      g.ellipse(x, 214, 32, 48, 0, 0, TAU);
      g.fillStyle = l;
      g.fill();
      line(1.5);
      g.strokeStyle = "rgba(255,255,255,.55)";
      g.lineWidth = 3;
      g.beginPath();
      g.ellipse(x - 5, 208, 19, 32, 0, 3.5, 4.6);
      g.stroke();
    }
    for (let i = 0; i < 26; i++) {
      const a = R() * TAU, r = 150 + R() * 150, x = 215 + Math.cos(a) * r, y = 420 + Math.sin(a) * r * 0.8;
      g.fillStyle = "rgba(255,240,200,.42)";
      g.beginPath();
      for (let k = 0; k < 8; k++) {
        const q = k % 2 ? 1.1 : 3.4;
        g.lineTo(x + Math.cos(k * TAU / 8) * q, y + Math.sin(k * TAU / 8) * q);
      }
      g.fill();
    }
  }
  archPath(g, 27);
  g.fillStyle = rgb(mix(tone[1], ink, 0.5));
  g.fill();
  shade(215, 250, 190, 160, 0.28);
  const N = 21, rim = [];
  for (let i = 0; i <= N; i++) {
    const t = i / N, a = Math.PI * (1 - t), ex = Math.cos(a), ey = Math.sin(a);
    rim.push([ex, ey]);
  }
  for (let i = 0; i < N; i++) {
    const [a, b] = [rim[i], rim[i + 1]], f = (p2, o) => [215 + p2[0] * (ARCH.w + o) * (1 - 0.05 * p2[1]), ARCH.spring - p2[1] * (ARCH.spring - ARCH.top + o)], col = mix(mix(tone[0], [240, 226, 194], 0.35 + R() * 0.16), ink, R() * 0.12), P = [f(a, 1), f(b, 1), f(b, 25), f(a, 25)];
    g.beginPath();
    P.forEach((p2, k) => k ? g.lineTo(...p2) : g.moveTo(...p2));
    g.closePath();
    const l = g.createLinearGradient(...P[3], ...P[1]);
    l.addColorStop(0, rgb(mix(col, [255, 248, 224], 0.25)));
    l.addColorStop(1, rgb(mix(col, ink, 0.22)));
    g.fillStyle = l;
    g.fill();
    line(1.7, 0.72);
  }
  for (const s of [-1, 1]) for (let y = ARCH.spring; y < ARCH.sill - 2; y += 29) {
    const x = 215 + s * (ARCH.w + 13), h = Math.min(29, ARCH.sill - y), col = mix(mix(tone[0], [240, 226, 194], 0.35 + R() * 0.16), ink, R() * 0.12);
    g.beginPath();
    g.rect(x - 12.5, y, 25, h);
    const l = g.createLinearGradient(x - 12, y, x + 12, y + h);
    l.addColorStop(0, rgb(mix(col, [255, 248, 224], 0.25)));
    l.addColorStop(1, rgb(mix(col, ink, 0.24)));
    g.fillStyle = l;
    g.fill();
    line(1.7, 0.72);
  }
  const sl = g.createLinearGradient(0, 296, 0, 322);
  sl.addColorStop(0, rgb(mix(tone[0], [255, 246, 220], 0.5)));
  sl.addColorStop(0.4, rgb(mix(tone[0], [240, 226, 194], 0.2)));
  sl.addColorStop(1, rgb(mix(tone[1], ink, 0.4)));
  shade(215, 334, 190, 30, 0.5);
  g.beginPath();
  g.roundRect(63, 297, 304, 21, 4);
  g.fillStyle = sl;
  g.fill();
  line(1.9);
  const wood = [[122, 74, 42], [104, 70, 46], [96, 66, 52]][room], skin = [[70, 44, 30], [44, 78, 66], [36, 58, 84]][room], pale = [255, 236, 196];
  const plank = (x, y, w, h, c2, n) => {
    const l = g.createLinearGradient(0, y, 0, y + h);
    l.addColorStop(0, rgb(mix(c2, pale, 0.2)));
    l.addColorStop(0.3, rgb(c2));
    l.addColorStop(1, rgb(mix(c2, ink, 0.4)));
    g.fillStyle = l;
    g.fillRect(x, y, w, h);
    g.save();
    g.beginPath();
    g.rect(x, y, w, h);
    g.clip();
    for (let k = 0; k < n; k++) {
      const v2 = y + R() * h, u = x + R() * w, q = 40 + R() * 130;
      g.strokeStyle = R() < 0.5 ? rgb(mix(c2, ink, 0.6), 0.34) : rgb(mix(c2, pale, 0.4), 0.22);
      g.lineWidth = 0.7 + R();
      g.beginPath();
      g.moveTo(u, v2);
      g.bezierCurveTo(u + q * 0.3, v2 + (R() - 0.5) * 5, u + q * 0.7, v2 + (R() - 0.5) * 5, u + q, v2 + (R() - 0.5) * 3);
      g.stroke();
    }
    g.restore();
  };
  shade(215, 800, 360, 90, 0.7);
  plank(-95, 826, 620, 110, mix(wood, ink, 0.16), 90);
  for (const x of [-60, 78, 215, 352, 490]) {
    g.beginPath();
    g.moveTo(x, 838);
    g.lineTo(x, 932);
    line(1.6, 0.5);
  }
  g.beginPath();
  g.moveTo(-95, 784);
  g.lineTo(525, 784);
  g.lineTo(525, 822);
  g.lineTo(-95, 822);
  g.closePath();
  g.save();
  g.clip();
  plank(-95, 784, 620, 38, mix(wood, pale, 0.4), 80);
  g.restore();
  const tp = g.createLinearGradient(0, 784, 0, 822);
  tp.addColorStop(0, "rgba(20,10,6,.6)");
  tp.addColorStop(0.55, "rgba(20,10,6,.12)");
  tp.addColorStop(1, "rgba(255,232,180,.28)");
  g.fillStyle = tp;
  g.fillRect(-95, 784, 620, 38);
  plank(-95, 821, 620, 15, mix(wood, pale, 0.3), 24);
  g.fillStyle = "rgba(255,240,200,.5)";
  g.fillRect(-95, 821, 620, 1.8);
  const ud = g.createLinearGradient(0, 836, 0, 862);
  ud.addColorStop(0, "rgba(14,8,6,.75)");
  ud.addColorStop(1, "rgba(14,8,6,0)");
  g.fillStyle = ud;
  g.fillRect(-95, 836, 620, 26);
  g.beginPath();
  g.moveTo(-95, 820);
  g.lineTo(525, 820);
  g.moveTo(-95, 836);
  g.lineTo(525, 836);
  line(2.2);
  const CX = 9, CW = 412, CT = 322, CB = 818, box = (o, rad) => {
    g.beginPath();
    g.moveTo(CX + o, CB - o);
    g.lineTo(CX + o, CT + o + rad);
    g.quadraticCurveTo(CX + o, CT + o, CX + o + rad, CT + o);
    g.lineTo(215 - 92 + o * 0.3, CT + o);
    g.bezierCurveTo(215 - 78 + o, CT - 22 + o, 215 - 56 + o * 0.4, 272 + o, 215, 272 + o);
    g.bezierCurveTo(215 + 56 - o * 0.4, 272 + o, 215 + 78 - o, CT - 22 + o, 215 + 92 - o * 0.3, CT + o);
    g.lineTo(CX + CW - o - rad, CT + o);
    g.quadraticCurveTo(CX + CW - o, CT + o, CX + CW - o, CT + o + rad);
    g.lineTo(CX + CW - o, CB - o);
    g.closePath();
  };
  shade(215, 820, 262, 11, 0.95);
  shade(215, 560, 262, 290, 0.5);
  box(0, 20);
  g.save();
  g.clip();
  plank(CX, 268, CW, CB - 268, wood, 190);
  g.restore();
  box(0, 20);
  line(2.6, 0.95);
  box(5, 16);
  g.strokeStyle = rgb(mix(wood, pale, 0.45), 0.6);
  g.lineWidth = 1.4;
  g.stroke();
  box(9, 14);
  g.strokeStyle = brass(g, 0, CT, CW, CB);
  g.lineWidth = 5;
  g.stroke();
  box(6.4, 15);
  line(1.4, 0.9);
  box(11.8, 13);
  line(1.4, 0.9);
  box(13, 12);
  g.save();
  g.clip();
  const dp = g.createRadialGradient(215, 500, 40, 215, 520, 330);
  dp.addColorStop(0, rgb(mix(skin, pale, 0.3)));
  dp.addColorStop(0.6, rgb(mix(skin, pale, 0.08)));
  dp.addColorStop(1, rgb(mix(skin, ink, 0.5)));
  g.fillStyle = dp;
  g.fillRect(0, 260, 430, 560);
  g.strokeStyle = rgb(mix(skin, pale, 0.55), 0.3);
  g.lineWidth = 1.1;
  {
    const hole = (o) => {
      g.beginPath();
      g.moveTo(84 + o, 582 - o);
      g.lineTo(84 + o, 420);
      g.bezierCurveTo(84 + o, 374 + o, 130, 356 + o, 215, 356 + o);
      g.bezierCurveTo(300, 356 + o, 346 - o, 374 + o, 346 - o, 420);
      g.lineTo(346 - o, 582 - o);
      g.closePath();
    };
    hole(-7);
    g.fillStyle = rgb(mix(skin, [150, 140, 120], 0.34));
    g.fill();
    wear(g, "paint", 0.9);
    g.strokeStyle = rgb(ink, 0.9);
    g.lineWidth = 1.8;
    g.stroke();
    hole(0);
    g.save();
    g.clip();
    const q = g.createRadialGradient(215, 450, 20, 215, 470, 170);
    q.addColorStop(0, rgb(mix(skin, ink, 0.5)));
    q.addColorStop(1, rgb(mix(skin, [10, 6, 8], 0.82)));
    g.fillStyle = q;
    g.fillRect(70, 340, 290, 250);
    g.strokeStyle = "rgba(8,5,6,.55)";
    g.lineWidth = 16;
    hole(-2);
    g.stroke();
    g.lineWidth = 8;
    g.stroke();
    for (const [x0, y0, x1, y1] of [[84, 410, 346, 540], [346, 410, 84, 540]]) {
      g.beginPath();
      g.moveTo(x0, y0);
      g.lineTo(x1, y1);
      g.strokeStyle = rgb(ink, 0.9);
      g.lineWidth = 10;
      g.stroke();
      g.strokeStyle = rgb(mix(skin, [120, 108, 92], 0.3));
      g.lineWidth = 7;
      g.stroke();
    }
    g.restore();
    hole(0);
    g.strokeStyle = rgb(ink, 0.95);
    g.lineWidth = 2;
    g.stroke();
    for (const [x, y] of [[80.5, 440], [80.5, 500], [80.5, 560], [349.5, 440], [349.5, 500], [349.5, 560], [150, 359], [280, 359], [106, 380], [324, 380]]) {
      g.beginPath();
      g.arc(x, y, 1.9, 0, TAU);
      g.fillStyle = "#9b7a45";
      g.fill();
      g.strokeStyle = rgb(ink, 0.9);
      g.lineWidth = 1;
      g.stroke();
    }
  }
  const sh = g.createLinearGradient(0, CT, 0, CT + 70);
  sh.addColorStop(0, "rgba(12,8,8,.55)");
  sh.addColorStop(1, "rgba(12,8,8,0)");
  g.fillStyle = sh;
  g.fillRect(0, CT, 430, 70);
  for (const [a, b] of [[22, 52], [408, 378]]) {
    const q = g.createLinearGradient(a, 0, b, 0);
    q.addColorStop(0, "rgba(12,8,8,.5)");
    q.addColorStop(1, "rgba(12,8,8,0)");
    g.fillStyle = q;
    g.fillRect(Math.min(a, b), 260, 30, 440);
  }
  g.restore();
  const tube = (pts, c2, w) => {
    for (const [col, lw, dx] of [["rgba(10,6,6,.4)", w + 2, 2.5], [rgb(ink), w + 2.4, 0], [rgb(c2), w, 0], [rgb(mix(c2, pale, 0.6), 0.8), w * 0.28, -w * 0.2]]) {
      g.strokeStyle = col;
      g.lineWidth = lw;
      g.beginPath();
      pts.forEach((p2, k) => k ? g.arcTo(pts[k][0] + dx, pts[k][1] + dx, (pts[k + 1] || pts[k])[0] + dx, (pts[k + 1] || pts[k])[1] + dx, 9) : g.moveTo(p2[0] + dx, p2[1] + dx));
      const z = pts.at(-1);
      g.lineTo(z[0] + dx, z[1] + dx);
      g.stroke();
    }
  };
  const cu = [168, 98, 56];
  tube([[60, 356], [71, 356], [71, 600]], cu, 5.4);
  tube([[370, 356], [359, 356], [359, 600]], cu, 5.4);
  tube([[60, 344], [215, 344], [370, 344]], [120, 112, 98], 4.4);
  for (const x of [100, 160, 215, 270, 330]) {
    g.beginPath();
    g.roundRect(x - 4, 339, 8, 10, 2);
    g.fillStyle = brass(g, x - 4, 339, x + 4, 349);
    g.fill();
    line(1.2, 0.9);
  }
  for (const x of [71, 359]) for (const y of [410, 480, 548]) {
    g.beginPath();
    g.roundRect(x - 5.5, y, 11, 7, 2);
    g.fillStyle = brass(g, x - 5, y, x + 5, y + 7);
    g.fill();
    line(1.2, 0.9);
  }
  for (const x of [131, 299]) {
    g.beginPath();
    g.moveTo(x - 13, 351);
    g.quadraticCurveTo(x, 338, x + 13, 351);
    g.closePath();
    g.fillStyle = brass(g, x - 13, 340, x + 13, 352);
    g.fill();
    line(1.5, 0.9);
    g.beginPath();
    g.arc(x, 352, 5, 0, Math.PI);
    g.fillStyle = "#f6e6b4";
    g.fill();
    line(1.2, 0.8);
  }
  const metal = mix(skin, [150, 140, 120], 0.42), bolt = (x, y, r = 3) => {
    g.beginPath();
    g.arc(x, y, r, 0, TAU);
    g.fillStyle = brass(g, x - r, y - r, x + r, y + r);
    g.fill();
    line(1.3, 0.9);
    g.beginPath();
    g.moveTo(x - r * 0.5, y - r * 0.4);
    g.lineTo(x + r * 0.5, y + r * 0.4);
    line(1, 0.8);
  };
  const slab = (x, y, w, h, c2, r = 7) => {
    g.beginPath();
    g.roundRect(x + 2, y + 3, w, h, r);
    g.fillStyle = "rgba(10,6,6,.45)";
    g.fill();
    const l = g.createLinearGradient(x, y, x + w, y + h);
    l.addColorStop(0, rgb(mix(c2, pale, 0.34)));
    l.addColorStop(0.35, rgb(c2));
    l.addColorStop(1, rgb(mix(c2, ink, 0.45)));
    g.beginPath();
    g.roundRect(x, y, w, h, r);
    g.fillStyle = l;
    g.fill();
    line(2, 0.95);
    g.beginPath();
    g.roundRect(x + 3.5, y + 3.5, w - 7, h - 7, r - 2);
    g.strokeStyle = rgb(mix(c2, pale, 0.6), 0.5);
    g.lineWidth = 1;
    g.stroke();
  };
  for (const x of [22, 370]) {
    slab(x, 340, 38, 356, metal);
    for (const y of [348, 688]) for (const u of [7, 31]) bolt(x + u, y, 2.3);
  }
  {
  }
  for (let a = 0; a < 5; a++) for (let b2 = 0; b2 < 5; b2++) if (Math.hypot(a - 2, b2 - 2) < 2.6) {
    g.beginPath();
    g.arc(379 + a * 5, 652 + b2 * 6, 1.6, 0, TAU);
    g.fillStyle = "rgba(14,8,8,.9)";
    g.fill();
  }
  g.beginPath();
  g.roundRect(386, 401, 6, 74, 3);
  g.fillStyle = "rgba(12,8,8,.85)";
  g.fill();
  line(1.2, 0.9);
  for (let k = 0; k < 7; k++) {
    g.beginPath();
    g.moveTo(377, 406 + k * 10.7);
    g.lineTo(k === 3 ? 384 : 382, 406 + k * 10.7);
    g.strokeStyle = rgb(mix(metal, pale, 0.75), 0.85);
    g.lineWidth = 1.4;
    g.stroke();
  }
  const pl = g.createLinearGradient(20, 702, 410, 812);
  pl.addColorStop(0, "#e2bd74");
  pl.addColorStop(0.3, "#b08040");
  pl.addColorStop(0.55, "#d2a45a");
  pl.addColorStop(1, "#79521f");
  g.beginPath();
  g.roundRect(21, 698, 388, 114, 9);
  g.fillStyle = "rgba(12,8,6,.5)";
  g.fill();
  g.beginPath();
  g.roundRect(21, 702, 388, 110, 9);
  g.fillStyle = pl;
  g.fill();
  line(2.4, 0.95);
  g.save();
  g.beginPath();
  g.roundRect(23, 704, 384, 106, 7);
  g.clip();
  for (let k = 0; k < 190; k++) {
    const y = 704 + R() * 108, x = 14 + R() * 390;
    g.strokeStyle = R() < 0.5 ? "rgba(255,240,200,.14)" : "rgba(50,28,10,.14)";
    g.lineWidth = 0.8;
    g.beginPath();
    g.moveTo(x, y);
    g.lineTo(x + 20 + R() * 70, y + (R() - 0.5));
    g.stroke();
  }
  g.restore();
  slab(66, 594, 298, 105, mix(skin, ink, 0.12), 12);
  for (const [x, y] of [[76, 603], [354, 603], [76, 690], [354, 690]]) bolt(x, y, 2.8);
  for (const [x, y] of [[29, 710], [401, 710], [29, 804], [401, 804]]) bolt(x, y, 3);
  for (const s of [-1, 1]) for (let k = 0; k < 5; k++) {
    const x = 215 + s * (112 + k * 0), y = 712 + k * 9;
    g.beginPath();
    g.moveTo(x - 5, y + 5);
    g.lineTo(x - 5, y);
    g.lineTo(x + 5, y - 5 + 1);
    g.lineTo(x + 5, y + 1);
    g.closePath();
    g.fillStyle = k % 2 ? "rgba(40,24,14,.85)" : "rgba(206,64,36,.85)";
    g.fill();
  }
  for (const s of [-1, 1]) {
    const x = 215 + s * 196;
    g.beginPath();
    g.roundRect(x - 14, 814, 28, 8, 3);
    g.fillStyle = brass(g, x - 14, 814, x + 14, 822);
    g.fill();
    line(1.7, 0.9);
  }
  const over = (x, y, w, h, rad, kind, a) => {
    g.beginPath();
    g.roundRect(x, y, w, h, rad);
    wear(g, kind, a);
  };
  const run = (x, y, l, w, c2 = [142, 66, 26], a = 0.6) => {
    const q = g.createLinearGradient(0, y, 0, y + l);
    q.addColorStop(0, rgb(c2, a));
    q.addColorStop(0.35, rgb(c2, a * 0.55));
    q.addColorStop(1, rgb(c2, 0));
    g.fillStyle = q;
    g.beginPath();
    g.moveTo(x - w, y);
    g.quadraticCurveTo(x - w * 0.9, y + l * 0.6, x - w * 0.2 + (R() - 0.5) * 2, y + l);
    g.quadraticCurveTo(x + w * 0.8, y + l * 0.5, x + w, y);
    g.fill();
  };
  for (const x of [22, 370]) over(x + 1, 341, 36, 354, 6, "paint", 1);
  over(67, 595, 296, 103, 11, "paint", 1);
  over(22, 703, 386, 108, 8, "brass", 1);
  g.save();
  box(11, 13);
  g.lineWidth = 7;
  wear(g, "brass", 1, 1);
  g.restore();
  g.lineWidth = 5.4;
  for (const x of [71, 359]) {
    g.beginPath();
    g.moveTo(x, 366);
    g.lineTo(x, 594);
    wear(g, "brass", 1, 1);
  }
  for (const [x, y] of [[29, 350], [53, 350], [377, 350], [401, 350], [76, 605], [354, 605], [29, 712], [401, 712]]) run(x, y + 1, 26 + R() * 44, 2.2 + R() * 1.4);
  for (const y of [410, 480, 548]) for (const x of [71, 359]) run(x + (R() - 0.5) * 4, y + 6, 16 + R() * 26, 1.8, [70, 130, 108], 0.6);
  for (const [x, l] of [[131, 40], [299, 52], [186, 30], [252, 26]]) run(x, 700, l * 0.5, 3, [30, 16, 8], 0.5);
  for (const [x, y, w, h] of [[22, 340, 38, 356], [370, 340, 38, 356], [66, 594, 298, 105], [21, 702, 388, 110]]) {
    g.save();
    g.beginPath();
    g.roundRect(x, y, w, h, 8);
    g.clip();
    for (const [lw, a] of [[22, 0.1], [13, 0.13], [6, 0.2]]) {
      g.beginPath();
      g.roundRect(x, y, w, h, 8);
      g.strokeStyle = `rgba(26,14,8,${a})`;
      g.lineWidth = lw;
      g.stroke();
    }
    g.restore();
  }
  g.save();
  g.globalCompositeOperation = "lighter";
  for (const [x, y, rx, ry, a] of [[124, 744, 20, 34, 0.3], [306, 744, 20, 34, 0.3], [367, 782, 38, 22, 0.22], [63, 790, 34, 15, 0.2]]) {
    const q = g.createRadialGradient(0, 0, 0, 0, 0, 1);
    q.addColorStop(0, `rgba(255,222,150,${a})`);
    q.addColorStop(1, "rgba(255,214,140,0)");
    g.save();
    g.translate(x, y);
    g.scale(rx, ry);
    g.fillStyle = q;
    g.fillRect(-1, -1, 2, 2);
    g.restore();
  }
  g.restore();
  for (let k = 0; k < 26; k++) {
    const s = R() < 0.5 ? 13 + R() * 5 : 412 + R() * 5, y = 350 + R() * 450, l = 5 + R() * 22;
    g.strokeStyle = rgb(ink, 0.55);
    g.lineWidth = 0.8 + R();
    g.beginPath();
    g.moveTo(s, y);
    g.lineTo(s + (R() - 0.5) * 3, y + l);
    g.stroke();
    g.strokeStyle = rgb(pale, 0.3);
    g.lineWidth = 0.8;
    g.beginPath();
    g.moveTo(s + 1.3, y);
    g.lineTo(s + 1.3, y + l);
    g.stroke();
  }
  for (const [rr, a, w] of [[17, 0.42, 2.4], [15.4, 0.2, 1.2]]) {
    g.beginPath();
    g.ellipse(326, 874, rr * 1.5, rr * 0.62, 0, 0.5, 6.1);
    g.strokeStyle = `rgba(52,24,10,${a})`;
    g.lineWidth = w;
    g.stroke();
  }
  shade(98, 880, 40, 11, 0.5);
  shade(120, 886, 16, 6, 0.45);
  g.save();
  g.globalCompositeOperation = "soft-light";
  g.globalAlpha = 0.85;
  const p = g.createPattern(grain(), "repeat");
  g.fillStyle = p;
  g.fillRect(-95, 0, 620, 932);
  g.globalAlpha = 0.5;
  g.scale(2.6, 2.6);
  g.fillRect(-40, 0, 260, 380);
  g.restore();
  g.globalCompositeOperation = "multiply";
  const v = g.createRadialGradient(215, 380, 150, 215, 420, 620);
  v.addColorStop(0, "#ffffff");
  v.addColorStop(0.6, "#ded6c8");
  v.addColorStop(1, "#8d8072");
  g.fillStyle = v;
  g.fillRect(-95, 0, 620, 932);
  if (night) {
    const m = document.createElement("canvas");
    m.width = 310;
    m.height = 466;
    const l = m.getContext("2d"), a = l.createLinearGradient(0, 0, 0, 466);
    a.addColorStop(0, "#3c4d7e");
    a.addColorStop(0.5, "#39466f");
    a.addColorStop(1, "#2f3757");
    l.fillStyle = a;
    l.fillRect(0, 0, 310, 466);
    l.globalCompositeOperation = "lighter";
    for (const [x, y, r, q] of [[38, 286, 330, 0.95], [392, 286, 330, 0.95], [215, 560, 420, 0.62], [215, 806, 520, 0.62]]) {
      const u = (x + 95) / 2, w = (y - 34) / 2, e = l.createRadialGradient(u, w, 0, u, w, r / 2);
      e.addColorStop(0, `rgba(255,186,98,${0.95 * q})`);
      e.addColorStop(0.25, `rgba(250,164,84,${0.5 * q})`);
      e.addColorStop(0.6, `rgba(220,126,70,${0.16 * q})`);
      e.addColorStop(1, "rgba(200,110,60,0)");
      l.fillStyle = e;
      l.fillRect(0, 0, 310, 466);
    }
    g.imageSmoothingQuality = "high";
    g.drawImage(m, -95, 0, 620, 932);
  } else {
    const l = g.createLinearGradient(215, 200, 215, 800);
    l.addColorStop(0, "#fffaf0");
    l.addColorStop(0.6, "#f6ecda");
    l.addColorStop(1, "#d6c7b4");
    g.fillStyle = l;
    g.fillRect(-95, 0, 620, 932);
  }
  g.globalCompositeOperation = "source-over";
  if (lamp) for (const x of [38, 392]) {
    const w = 31, h = w * lamp.height / lamp.width;
    shade(x, 324, 24, 6, 0.6);
    if (!night) {
      g.save();
      g.filter = "brightness(.86) saturate(.7)";
    }
    g.drawImage(lamp, x - w / 2, 326 - h, w, h);
    if (!night) g.restore();
    else {
      const y = 326 - h * 0.72, e = g.createRadialGradient(x, y, 0, x, y, 58);
      e.addColorStop(0, "rgba(255,214,130,.6)");
      e.addColorStop(0.35, "rgba(255,186,96,.2)");
      e.addColorStop(1, "rgba(255,170,80,0)");
      g.globalCompositeOperation = "lighter";
      g.fillStyle = e;
      g.fillRect(x - 60, y - 60, 120, 120);
      g.globalCompositeOperation = "source-over";
    }
  }
  return c;
}
var TAU, ARCH, rng, mix, rgb, grainOf, tiles, pats;
var init_room = __esm({
  "../../../tmp/mind-release/games/heart/room.js"() {
    TAU = Math.PI * 2;
    ARCH = { x: 215, top: 116, spring: 214, w: 118, sill: 300 };
    rng = (s) => () => {
      s = s + 1831565813 | 0;
      let t = Math.imul(s ^ s >>> 15, 1 | s);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
    mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
    rgb = (c, a = 1) => `rgba(${c.map((v) => Math.max(0, Math.min(255, v | 0))).join()},${a})`;
    grainOf = null;
    tiles = {};
    pats = /* @__PURE__ */ new WeakMap();
  }
});

// ../../../tmp/mind-release/games/heart/parts.js
var PARTS;
var init_parts = __esm({
  "../../../tmp/mind-release/games/heart/parts.js"() {
    PARTS = {
      column_glass: [0, 0, 162, 558, 81, 279],
      lens_off: [164, 0, 396, 396, 198, 198],
      lens_on: [562, 0, 396, 396, 198, 198],
      tele_handle: [960, 0, 150, 354, 75, 342],
      tele_plate: [0, 560, 624, 354, 312, 318],
      gov_rod: [626, 560, 36, 348, 18, 174],
      gear_a: [664, 560, 300, 300, 150, 150],
      gear_b: [966, 560, 246, 246, 123, 123],
      gear_c: [1214, 560, 204, 204, 102, 102],
      recorder: [0, 916, 678, 171, 339, 85.5],
      gauge_large: [680, 916, 168, 168, 84, 84],
      valve_blue: [850, 916, 156, 156, 78, 78],
      valve_red: [1008, 916, 156, 156, 78, 78],
      tele_needle: [1166, 916, 48, 150, 24, 138],
      tele_guard: [0, 1089, 624, 117, 312, 81],
      cradle_stand: [626, 1089, 168, 114, 84, 57],
      gauge_small: [796, 1089, 114, 114, 57, 57],
      btn_red_off: [912, 1089, 102, 102, 51, 51],
      btn_red_on: [1016, 1089, 102, 102, 51, 51],
      knob: [1120, 1089, 102, 102, 51, 51],
      switch_down: [1224, 1089, 75, 102, 37.5, 51],
      switch_up: [1301, 1089, 75, 102, 37.5, 51],
      counter: [1378, 1089, 120, 93, 60, 46.5],
      btn_amber_off: [0, 1208, 84, 84, 42, 42],
      btn_amber_on: [86, 1208, 84, 84, 42, 42],
      btn_green_off: [172, 1208, 84, 84, 42, 42],
      btn_green_on: [258, 1208, 84, 84, 42, 42],
      btn_ivory_off: [344, 1208, 84, 84, 42, 42],
      btn_ivory_on: [430, 1208, 84, 84, 42, 42],
      column_foot: [516, 1208, 192, 81, 96, 40.5],
      column_cap: [710, 1208, 192, 78, 96, 39],
      gauge_needle: [904, 1208, 36, 78, 18, 66],
      tele_hub: [942, 1208, 78, 78, 39, 39],
      cradle: [0, 1294, 912, 75, 456, 37.5],
      cradle_pin: [914, 1294, 72, 72, 36, 36],
      valve_body: [988, 1294, 168, 72, 84, 36],
      valve_way: [1158, 1294, 105, 72, 52.5, 36],
      crown_off: [1265, 1294, 69, 69, 34.5, 34.5],
      crown_on: [1336, 1294, 69, 69, 34.5, 34.5],
      ring_gold: [0, 1371, 225, 66, 112.5, 33],
      ring_lit: [227, 1371, 225, 66, 112.5, 33],
      slider: [454, 1371, 96, 66, 48, 33],
      gov_ball: [552, 1371, 63, 63, 31.5, 31.5],
      tele_detent_on: [617, 1371, 60, 60, 30, 30],
      tele_detent_off: [679, 1371, 60, 60, 30, 30],
      level: [741, 1371, 138, 57, 69, 28.5],
      bulb_amber: [881, 1371, 54, 54, 27, 27],
      bulb_green: [937, 1371, 54, 54, 27, 27],
      bulb_off: [993, 1371, 54, 54, 27, 27],
      gov_collar: [1049, 1371, 72, 51, 36, 25.5],
      tele_tick_major: [1123, 1371, 30, 46, 15, 23],
      tele_lamp_on: [1155, 1371, 42, 42, 21, 21],
      tele_lamp_off: [1199, 1371, 42, 42, 21, 21],
      tele_warning: [1243, 1371, 51, 40, 25.5, 20],
      tele_tick_minor: [1296, 1371, 29, 38, 14.5, 19]
    };
  }
});

// ../../../tmp/mind-release/games/heart/look-modern.js
var look_modern_exports = {};
__export(look_modern_exports, {
  default: () => look_modern_default
});
import { ease, ring } from "../../engines/coast/1/motion.js";
import { load } from "../../engines/coast/1/base.js";
function mini(g, S2, n) {
  {
    const k = Math.min(156 / 9.4, 196 / 11.2);
    g.translate((168 - 9.4 * k) / 2, (208 - 11.2 * k) / 2);
    g.scale(k, k);
  }
  const ink = n ? "#c9a45a" : "#8a5a1e", tilt = Math.max(-1, Math.min(1, (S2.init[2] + S2.init[3] * 2 - S2.init[1] - S2.init[0] * 2) / S2.lim)) * 0.09;
  g.lineCap = "round";
  g.strokeStyle = ink;
  g.lineWidth = 0.3;
  g.beginPath();
  g.moveTo(0.3, 10.7 - tilt * 4.4);
  g.lineTo(9.1, 10.7 + tilt * 4.4);
  g.stroke();
  g.fillStyle = n ? "#f0bf60" : "#b8791a";
  g.beginPath();
  g.arc(4.7, 10.75, 0.34 + S2.m * 0.1, 0, 7);
  g.fill();
  [1.1, 3.1, 6.3, 8.3].forEach((x, i) => {
    const h = S2.cap[i] * 0.92, B = 10.4 + (x - 4.7) * tilt;
    g.strokeStyle = ink;
    g.lineWidth = 0.12;
    g.fillStyle = n ? "#27465a" : "#dfe9dc";
    g.fillRect(x - 0.66, B - h, 1.32, h);
    g.fillStyle = n ? "#b0602f" : "#8a4420";
    g.fillRect(x - 0.66, B - S2.init[i] * 0.92, 1.32, S2.init[i] * 0.92);
    g.strokeRect(x - 0.66, B - h, 1.32, h);
    if (S2.goal[i] !== null) {
      g.strokeStyle = n ? "#fff0b8" : "#7a2412";
      g.lineWidth = 0.24;
      g.beginPath();
      g.moveTo(x - 0.85, B - S2.goal[i] * 0.92);
      g.lineTo(x + 0.85, B - S2.goal[i] * 0.92);
      g.stroke();
    }
  });
}
var PX, PY, HX, BOT, FOOT, U, GW, TILT, ROW, HUB, ARC, GRIP, INK, SL, desk, MORSE, PTS, DRAWN, FOG, GX, GY, GW2, GH, AR, dimmed, BTN, sheetFor, S, look_modern_default;
var init_look_modern = __esm({
  "../../../tmp/mind-release/games/heart/look-modern.js"() {
    init_rules();
    init_room();
    init_parts();
    PX = 215;
    PY = 560;
    HX = [-118, -50, 50, 118];
    BOT = 292;
    FOOT = 311;
    U = 17.8;
    GW = 23;
    TILT = 0.178;
    ROW = [624, 667];
    HUB = [215, 803];
    ARC = 0.35;
    GRIP = 87;
    INK = "#3a220e";
    SL = 7;
    desk = { lamp: 0, peek: 0 };
    MORSE = { I: "..", A: ".-", M: "--", O: "---", N: "-.", T: "-", H: "....", E: ".", B: "-...", W: ".--" };
    PTS = 9;
    DRAWN = ["M38 88 44 34H56L62 88ZM42 34V24H58V34M40 24 50 14 60 24M34 26 14 18M34 32 14 38M66 26 86 18M66 32 86 38", "M50 14C34 40 28 52 28 64a22 22 0 0 0 44 0C72 52 66 40 50 14M38 66a12 12 0 0 0 10 12", "M24 44H68C68 70 62 80 46 80S24 70 24 44M68 50c14-2 14 18-2 18M34 36c-6-8 6-10 0-20M48 36c-6-8 6-10 0-20M18 86H76", "M36 60c-10 0-10-26 0-26s10 26 0 26M36 66c-7 0-7 12 0 12s7-12 0-12M64 40c-10 0-10-26 0-26s10 26 0 26M64 46c-7 0-7 12 0 12s7-12 0-12", "M50 14a36 36 0 1 0 .1 0M50 50V26M50 50 66 60", "M34 30a16 16 0 1 0 .1 0M50 46H88V60M74 46V56", "M60 14a36 36 0 1 0 22 52A32 32 0 1 1 60 14M22 92q8-8 16 0t16 0 16 0 16 0", "M26 40H74M36 40V20H64V40M38 40c0 30 24 30 24 0M20 88c4-26 56-26 60 0", "M42 14H58V30C70 36 70 44 70 52V84H30V52C30 44 30 36 42 30ZM40 56H60V74H40Z", "M20 42H36L62 22V78L36 58H20ZM70 38q8 12 0 24M80 30q14 20 0 40", "M34 30a20 20 0 1 0 .1 0M66 30a20 20 0 1 0 .1 0", "M20 38V62M9 50H31M52 32V68M36 50H68M84 38V62M73 50H95", "M26 14H62L76 28V86H26ZM36 40H64M36 52H64M36 64H52", "M34 34H66V76H34ZM38 34 44 22H56L62 34M44 22c0-12 12-12 12 0M30 82H70M50 66c-8-6-2-14 0-20 2 6 8 14 0 20", "M12 62H88L76 82H24ZM50 62V16L76 52H50M34 62V48M34 44a5 5 0 1 0-.1 0"];
    FOG = 9e3;
    GX = 62;
    GY = 338;
    GW2 = 306;
    GH = 252;
    AR = null;
    dimmed = /* @__PURE__ */ new WeakMap();
    BTN = { "#d2402a": "red", "#2f9c93": "green", "#e8a62e": "amber", "#f1e4c2": "ivory" };
    sheetFor = (img, dark) => {
      if (!img || !dark) return img || null;
      let c = dimmed.get(img);
      if (!c) {
        c = document.createElement("canvas");
        c.width = img.width;
        c.height = img.height;
        const g = c.getContext("2d");
        g.drawImage(img, 0, 0);
        g.globalCompositeOperation = "source-atop";
        g.fillStyle = "rgba(16,16,40,.3)";
        g.fillRect(0, 0, c.width, c.height);
        dimmed.set(img, c);
      }
      return c;
    };
    S = (g, n, x = 0, y = 0, turn = 0, k = 1, a = 1) => {
      const [u, v, w, h, p, q] = PARTS[n];
      g.save();
      g.translate(x, y);
      if (turn) g.rotate(turn);
      g.globalAlpha *= a;
      g.drawImage(AR, u, v, w, h, -p / 3 * k, -q / 3 * k, w / 3 * k, h / 3 * k);
      g.restore();
    };
    look_modern_default = {
      high: true,
      low: "light",
      sparks: ["#ffe28a", "#ffd257", "#fff3c9", "#e8a53a"],
      packKey: (S2, n) => S2.room + (n ? "n" : "d"),
      /** the painted room and the sheet of brass parts */
      async pack(S2, n) {
        const [room, parts] = await Promise.all([load(`art/room-${S2.room + 1}${n ? "-n" : ""}.webp`), load("art/parts.webp")]);
        return { bg: paintRoom(n, S2.room, null, room), parts };
      },
      /** bring a room before it is asked for */
      warm(n, S2) {
        for (const f of [`art/room-${S2.room + 1}${n ? "-n" : ""}.webp`, "art/parts.webp"]) load(f).catch(() => {
        });
      },
      /** the desk keeps its switches from one stage to the next */
      carry(v) {
        if (v) Object.assign(desk, v);
        return { ...desk };
      },
      mini,
      create(b, st, api) {
        let L, w, log, vis, wf, th, vth, nd, vnd, sway, slosh, run, grab, glow, red, won, last = 0, creak = 0, vw = 0, hum = null, marks, flash = 0, bolt = 0, nextBolt = 4e3, spin = st.pipes.map(() => ({ a: 0, z: 0 })), ember = 0, thump = 0;
        const kit = [["gauge", 41, 370, 15, "flow"], ["sw", 41, 410], ["sw", 41, 446], ["bulb", 33, 473, 0], ["bulb", 49, 473, 1], ["knob", 41, 510], ["btn", 41, 562, 13, "#d2402a", "horn"], ["btn", 41, 606, 9.5, "#2f9c93", "steam"], ["gauge", 389, 370, 15, "tilt"], ["lever", 389, 438], ["btn", 389, 504, 9.5, "#e8a62e"], ["btn", 389, 533, 9.5, "#2f9c93"], ["btn", 389, 562, 9.5, "#f1e4c2"], ["knob", 389, 606, 0, "", "radio"], ["bulb", 389, 632, "radio"], ["roll", 41, 660], ["gauge", 63, 738, 24, "flow"], ["btn", 47, 787, 10, "#2f9c93"], ["btn", 79, 787, 10, "#e8a62e"], ["gauge", 367, 735, 24, "tank"], ["sw", 351, 778, 0, "", "lamp"], ["sw", 383, 778, 0, "", "peek"]].map(([k, x, y, a, c, f]) => ({ k, x, y, a, c, f, on: desk[f] || 0, t: -9e3, v: 0 })), roll = [0, 0, 0], trace = [];
        let press = 0, train = 0, gov = 0, govA = 0, fog = null, wiping = null, gears = null, gearsDark, dusty = 0, radio = null, look = null, jolt = 0, vj = 0, tick = 0;
        const poke = (x, y) => {
          let q = null, m = 17;
          for (const o of kit) {
            if (["gauge", "bulb", "lever", "roll"].includes(o.k)) continue;
            const d = Math.hypot(o.x - x, o.y - y);
            if (d < m) {
              m = d;
              q = o;
            }
          }
          if (!q) return false;
          q.on ^= 1;
          q.t = performance.now();
          if (q.f === "lamp") {
            desk.lamp = q.on;
          }
          if (q.f === "peek") {
            desk.peek = q.on;
            look = null;
            api.say(api.word("peek", q.on), 3600);
          }
          if (q.f === "steam") {
            api.snd.steam();
            breathe();
            for (const [x2, y2, d] of [[62, 600, 0], [368, 600, 3.14]]) b.burst(x2, y2, 18, { dir: d - 0.5 * Math.cos(d), arc: 0.8, v: 190, r: 4, grow: 3, life: 1.1, o: 0.17, col: ["#fff", "#e8efe9"] });
          }
          if (q.f === "radio") {
            let t = 0.35;
            const m2 = [];
            for (const c of MORSE[st.code]) {
              const l = c === "." ? 0.13 : 0.39;
              m2.push([t, t + l]);
              t += l + 0.15;
            }
            radio = { t: performance.now(), m: m2, end: t + 0.4 };
            api.snd.radio(m2, t + 0.4);
          }
          q.f === "horn" ? api.snd.horn() : q.k === "sw" ? api.snd.tone(q.on ? 900 : 640, q.on ? 760 : 520, 0.04, 0, "triangle", 0.16) : api.snd.tick();
          if (q.k !== "knob" && q.f !== "horn" && q.f !== "steam") api.snd.air(2600, 1500, 0.03, 0, 0.14);
          api.buzz(5);
          b.wake();
          return true;
        };
        const breathe = () => {
          const K = 1.5, c = fog?.c || document.createElement("canvas");
          c.width = GW2 * K;
          c.height = GH * K;
          const f = c.getContext("2d");
          f.scale(K, K);
          const l = f.createRadialGradient(153, 150, 20, 153, 140, 210);
          l.addColorStop(0, "rgba(236,244,242,.8)");
          l.addColorStop(1, "rgba(214,228,228,.62)");
          f.fillStyle = l;
          f.fillRect(0, 0, GW2, GH);
          for (let i = 0; i < 420; i++) {
            f.fillStyle = i % 3 ? "rgba(255,255,255,.3)" : "rgba(120,140,144,.22)";
            f.beginPath();
            f.arc(Math.random() * GW2, Math.random() * GH, 0.5 + Math.random() * 1.5, 0, 7);
            f.fill();
          }
          f.globalCompositeOperation = "destination-out";
          f.lineCap = f.lineJoin = "round";
          f.save();
          f.translate(153 - 104, 22);
          f.scale(2.08, 2.08);
          f.rotate(-0.03);
          const p = new Path2D(DRAWN[(st.n || 0) % DRAWN.length]);
          for (const [w2, a] of [[5.4, 0.35], [4, 0.6], [2.7, 0.8]]) {
            f.lineWidth = w2;
            f.strokeStyle = `rgba(0,0,0,${a})`;
            f.stroke(p);
          }
          f.restore();
          for (let i = 0; i < 7; i++) {
            const x = 60 + Math.random() * 190, y = 120 + Math.random() * 70, h = 20 + Math.random() * 60;
            f.strokeStyle = "rgba(0,0,0,.5)";
            f.lineWidth = 1.6;
            f.beginPath();
            f.moveTo(x, y);
            f.lineTo(x + (Math.random() - 0.5) * 3, y + h);
            f.stroke();
            f.beginPath();
            f.arc(x, y + h, 2, 0, 7);
            f.fillStyle = "rgba(0,0,0,.6)";
            f.fill();
          }
          for (const [w2, o] of [[44, 0.12], [30, 0.16], [18, 0.25], [9, 0.6]]) {
            f.lineWidth = w2;
            f.strokeStyle = `rgba(0,0,0,${o})`;
            f.beginPath();
            f.roundRect(0, 0, GW2, GH, 8);
            f.stroke();
          }
          fog = { c, f, t: performance.now() };
        };
        const wipe = (x, y) => {
          if (!fog) return;
          const f = fog.f, [a, q] = wiping || [x, y];
          f.globalCompositeOperation = "destination-out";
          f.lineCap = "round";
          for (const [w2, o] of [[34, 0.4], [24, 1]]) {
            f.lineWidth = w2;
            f.strokeStyle = `rgba(0,0,0,${o})`;
            f.beginPath();
            f.moveTo(a - GX, q - GY);
            f.lineTo(x - GX + 0.01, y - GY);
            f.stroke();
          }
          if (Math.hypot(x - a, y - q) > 3 && Math.random() < 0.14) api.snd.squeak();
          wiping = [x, y];
          b.wake();
        };
        const T = () => torque(st, vis, wf), bx = (x) => PX + x * Math.cos(th) - 0, by = (x) => PY + x * Math.sin(th), grip = (k, r = GRIP) => [HUB[0] + Math.sin(k * ARC) * r, HUB[1] - Math.cos(k * ARC) * r];
        const at = st.pipes.map(([p, q], i) => {
          const wide = Math.abs(p - q) > 1;
          return { x: PX + (HX[p] + HX[q]) / 2, y: ROW[wide ? 1 : 0], wide };
        });
        const spare = !at.some((v) => v.wide);
        const ok = (i) => st.goal[i] !== null && L[i] === st.goal[i], rest = () => {
          vis = L.slice();
          wf = w;
        };
        const start2 = () => {
          L = st.init.slice();
          w = 0;
          log = [];
          rest();
          th ??= 0;
          vth ??= 0;
          nd ??= 0;
          vnd ??= 0;
          sway = [0, 0, 0, 0].map(() => ({ a: 0, v: 0 }));
          slosh = [0, 0, 0, 0].map(() => ({ h: Array(PTS).fill(0), v: Array(PTS).fill(0) }));
          look = null;
          fog = wiping = null;
          run = grab = glow = null;
          red = 0;
          won = 0;
          marks = L.map((_, i) => ok(i));
        };
        start2();
        th = 0;
        const span = () => {
          let lo = w, hi = w;
          while (lo > -REACH && Math.abs(torque(st, L, lo - 1)) <= st.lim) lo--;
          while (hi < REACH && Math.abs(torque(st, L, hi + 1)) <= st.lim) hi++;
          return [lo, hi];
        };
        function check(quiet) {
          const now = performance.now();
          let k = 0;
          L.forEach((_, i) => {
            const o = ok(i);
            if (o && !marks[i]) {
              const n = marks.filter(Boolean).length + k++;
              if (!quiet) {
                api.snd.chime(n + 1);
                b.burst(bx(HX[i]), by(HX[i]) - 19 - st.goal[i] * U, 14, { v: 90, r: 2.6, star: 1, life: 0.8, col: ["#ffe28a", "#fff"] });
              }
            }
            marks[i] = o;
          });
          api.moves(log.length);
          if (lit(st, L, w) && !won) {
            won = now + 520;
            api.win(api.calm ? 900 : 3300);
            if (!api.calm) {
              setTimeout(() => won && (api.snd.bell(), api.snd.gears()), 200);
              setTimeout(() => won && api.snd.horn(), 1500);
            }
          }
        }
        const pull = (e, quick) => {
          const f = flow(st, L, w, e), now = performance.now();
          glow = null;
          spin[e] = { a: now, z: f.n ? 1 : 0 };
          if (!f.n) {
            api.snd.no();
            api.say(api.word("why")[f.why]);
            if (f.why === "red") red = now;
            b.wake();
            return;
          }
          log.push([L.slice(), w]);
          run = { ...f, e, done: 0, quick, wait: api.calm ? 0 : quick ? 0.16 : 0.72 };
          api.snd.valve();
          api.snd.rust();
          api.buzz([6, 40, 8]);
          hum = api.snd.hum(520, 1.2);
          b.wake();
        };
        const rock = (p) => {
          for (const o of slosh) for (let k = 0; k < PTS; k++) o.v[k] += p * (k - 4) / 4 * 3.2;
        };
        const slide = (k) => {
          look = null;
          if (k === w) return;
          log.push([L.slice(), w]);
          w = k;
          api.snd.latch();
          api.buzz(12);
          rock(9);
          check();
        };
        const splash = (i, p) => {
          const v = slosh[i].v;
          for (let k = 0; k < PTS; k++) v[k] += p * Math.exp(-((k - 4) ** 2) / 3) - p * 0.35;
        };
        function stopFlow() {
          const f = run;
          run = null;
          hum?.stop();
          hum = null;
          L[f.a] -= f.n;
          L[f.b] += f.n;
          vis = L.slice();
          splash(f.b, 46);
          splash(f.a, -30);
          {
            const v = at[f.e];
            b.burst(v.x, v.y - 8, 7, { dir: -1.57, arc: 1.6, v: 60, r: 4.5, grow: 2.2, life: 0.7, o: 0.42, col: ["#fff", "#efe7d6"] });
          }
          if (f.why === "red") {
            red = performance.now();
            vj += 46;
            api.snd.clack();
            api.buzz([10, 30, 14]);
          } else f.why === "full" ? api.snd.glass() : api.snd.suck();
          check();
        }
        return {
          idle: true,
          get par() {
            return st.par;
          },
          moves: () => log.length,
          reset() {
            hum?.stop();
            hum = null;
            start2();
          },
          close() {
            hum?.stop();
            hum = null;
          },
          state: () => ({ L, w, log }),
          load(s) {
            L = s.L;
            w = s.w;
            log = s.log;
            rest();
            marks = L.map((_, i) => ok(i));
          },
          teach() {
            const m = st.sol[0];
            if (m[0] === "v") {
              const v = at[+m[1]];
              return [[v.x, v.y]];
            }
            const k = +m.slice(1), n = Math.sign(k);
            return Array.from({ length: Math.abs(k) * 2 + 1 }, (_, i) => grip(n * i / 2));
          },
          down(x, y) {
            if (run) {
              run.quick = 1;
              return;
            }
            if (api.busy() || won) return;
            let e = -1, m = 33;
            at.forEach((v2, i) => {
              const d = Math.hypot(v2.x - x, v2.y - y);
              if (d < m) {
                m = d;
                e = i;
              }
            });
            if (e >= 0) {
              const f = flow(st, L, w, e);
              if (desk.peek && f.n && look?.e !== e) {
                look = { e, ...f };
                glow = null;
                api.snd.tick();
                b.wake();
                return;
              }
              look = null;
              pull(e);
              return;
            }
            if (poke(x, y)) return;
            if (fog && x > GX && x < GX + GW2 && y > GY && y < GY + GH) {
              wiping = [x, y];
              wipe(x, y);
              return;
            }
            const u = x - HUB[0], v = HUB[1] - y, r = Math.hypot(u, v);
            if (r > 46 && r < 122 && v > -14) {
              const a = Math.atan2(u, v) / ARC, on = Math.abs(a - w) < 0.75;
              grab = { da: on ? a - w : 0, span: span(), k: w, to: w, a };
              hum = api.snd.hum(240, 1.1);
              if (!on) this.move(x, y);
              glow = null;
            }
          },
          move(x, y) {
            if (wiping) {
              wipe(x, y);
              return;
            }
            if (!grab) return;
            const [lo, hi] = grab.span, want = Math.atan2(x - HUB[0], Math.max(4, HUB[1] - y)) / ARC - grab.da, v = Math.max(lo - 0.16, Math.min(hi + 0.16, want));
            if (want > hi + 0.35 && hi < REACH || want < lo - 0.35 && lo > -REACH) {
              if (performance.now() - red > 600) {
                red = performance.now();
                vj += 30;
                api.snd.clack();
                api.buzz(14);
              }
            }
            grab.to = v;
            grab.k = Math.round(Math.max(lo, Math.min(hi, v)));
          },
          up() {
            wiping = null;
            if (!grab) return;
            const k = grab.k;
            grab = null;
            hum?.stop();
            hum = null;
            slide(k);
          },
          undo() {
            look = null;
            if (run || !log.length || won) return;
            [L, w] = log.pop();
            api.snd.suck();
            marks = L.map((_, i) => ok(i));
            api.moves(log.length);
          },
          hint() {
            if (run) return;
            const r = route(st, L, w);
            if (!r?.length) return;
            glow = { m: r[0], t: performance.now() };
            api.say(api.word("hint", r[0][0] === "w", r.length));
            b.wake();
          },
          solution: () => st.sol.map((m) => () => m[0] === "w" ? slide(+m.slice(1)) : pull(+m[1], 1)),
          get pace() {
            return run ? 700 + run.n * 130 + Math.abs(wf - w) * 420 : 620 + Math.abs(wf - w) * 440;
          },
          draw(g, now) {
            const dt = Math.min(0.04, (now - last) / 1e3) || 0;
            last = now;
            const calm = api.calm, dark = api.night, sec = now / 1e3;
            let live = false;
            AR = sheetFor(b.pack?.parts, dark);
            if (run && run.wait > 0) {
              if (calm || Math.abs(wf - w) < 0.3 && th * T() > 0) run.wait -= dt * (run.quick ? 2 : 1);
              live = true;
            } else if (run) {
              live = true;
              const v = dt * (calm ? 60 : run.quick ? 8 : 2.5), d = Math.min(run.n - run.done, v), was = Math.floor(run.done);
              run.done += d;
              vis[run.a] -= d;
              vis[run.b] += d;
              {
                const q = slosh[run.b].v, u = slosh[run.a].v;
                for (let k = 3; k < 6; k++) {
                  q[k] += (620 + Math.random() * 900) * dt;
                  u[k] -= 420 * dt;
                }
              }
              const f = vis[run.b] / st.cap[run.b];
              hum?.set(0.05, 380 + f * 620);
              if (Math.floor(run.done) > was || was === 0 && run.done === d) api.snd.glug(f);
              if (run.done >= run.n - 1e-6) stopFlow();
            } else {
              const k = calm ? 1 : 1 - Math.exp(-dt * 13);
              for (let i = 0; i < 4; i++) {
                const d = L[i] - vis[i];
                if (Math.abs(d) > 4e-3) {
                  vis[i] += d * k;
                  live = true;
                } else vis[i] = L[i];
              }
            }
            {
              const to = grab?.to ?? w, d = to - wf, was = Math.round(wf);
              if (Math.abs(d) > 2e-3 || Math.abs(vw) > 0.01) {
                if (calm) {
                  wf = to;
                  vw = 0;
                } else {
                  const dir2 = Math.sign(d), load2 = 1 + Math.max(0, -dir2 * nd) * 0.55 + vis.reduce((a, v) => a + v, 0) * 0.012, pull2 = Math.max(-15, Math.min(15, d * 44)) / load2, notch = Math.sin((wf - Math.round(wf)) * 6.2832) * (grab ? 6.2 : 2.4);
                  vw += (pull2 - notch - vw * 5.6) * dt;
                  vw = Math.max(-2.5 / load2, Math.min(2.5 / load2, vw));
                  wf += vw * dt;
                }
                live = true;
              } else {
                wf = to;
                vw = 0;
              }
              if (Math.round(wf) !== was) {
                api.snd.cog();
                api.buzz(11);
                rock(Math.sign(vw) * 13);
                vj += 7;
              }
              if (grab) hum?.set(Math.min(0.11, Math.abs(vw) * 0.055), 120 + Math.abs(vw) * 46);
            }
            const aim = Math.max(-1.03, Math.min(1.03, T() / st.lim)), old = vth;
            if (calm) {
              th = aim * TILT;
              nd = aim;
              vth = vnd = 0;
            } else {
              const mass = 0.62 + vis.reduce((a, v, i) => a + v * ARM[i] ** 2, 0) / 27;
              vth += ((aim * TILT - th) * 8.2 / mass - vth * 2.7 / Math.sqrt(mass)) * dt;
              th += vth * dt;
              vnd += ((th / TILT - nd) * 90 - vnd * 15) * dt;
              nd += vnd * dt;
            }
            if (Math.abs(vth) > 6e-4 || Math.abs(aim * TILT - th) > 6e-4 || Math.abs(vnd) > 4e-3) live = true;
            const acc = (vth - old) / (dt || 1);
            if (Math.abs(vth) > 0.05 && now - creak > 1500) {
              creak = now;
              api.snd.creak(Math.min(1.6, Math.abs(vth) * 10));
              if (!calm) for (const x of [131, 215, 299]) b.burst(x + (Math.random() - 0.5) * 40, 352, 5, { dir: 1.57, arc: 0.5, v: 22, g: 46, r: 1.3, life: 1.8, o: 0.5, col: ["#d9c9a4", "#a8967a"] });
            }
            for (let i = 0; i < 4; i++) {
              const s = sway[i], o = slosh[i];
              s.v += (acc * 0.26 - s.a * (46 + i * 4) - s.v * 4.2) * dt;
              s.a = Math.max(-0.03, Math.min(0.03, s.a + s.v * dt));
              if (!calm) for (let q = 0; q < 2; q++) {
                const { h, v } = o, d = dt / 2, sl = (acc * ARM[i] * 0.9 + s.v * 34 + acc * 60) * SL;
                let mean = 0;
                for (let k = 0; k < PTS; k++) {
                  const l = h[Math.max(0, k - 1)], r = h[Math.min(PTS - 1, k + 1)];
                  v[k] += ((l + r - 2 * h[k]) * 1150 - h[k] * 46 - v[k] * 2.6 + sl * (k - 4) * 1.5) * d;
                }
                for (let k = 0; k < PTS; k++) {
                  h[k] = Math.max(-7, Math.min(7, h[k] + v[k] * d));
                  mean += h[k];
                }
                mean /= PTS;
                for (let k = 0; k < PTS; k++) h[k] -= mean;
              }
              if (calm) s.a = 0;
            }
            vj += (-jolt * 520 - vj * 15) * dt;
            jolt = calm ? 0 : jolt + vj * dt;
            if (Math.abs(jolt) + Math.abs(vj) > 0.05) live = true;
            if (now - tick > 90) {
              tick = now;
              trace.push(nd);
              if (trace.length > 92) trace.shift();
            }
            g.save();
            g.translate(0, jolt);
            const good = st.goal.reduce((n, _, i) => n + (ok(i) ? 1 : 0), 0) / st.goal.filter((v) => v !== null).length, W = won ? Math.max(0, (now - won) / 1e3) : 0, fire = won ? Math.min(1, W / 0.9) : 0;
            ember += ((won ? 1 : good * 0.55) - ember) * Math.min(1, dt * 3);
            if (dark && !calm && now > nextBolt) {
              if (nextBolt > 4e3 || bolt) {
                flash = now;
                api.snd.thunder();
              }
              nextBolt = now + 9e3 + Math.random() * 13e3;
              bolt = 1;
            }
            const fl = dark && flash ? Math.max(0, 1 - (now - flash) / 420) * (Math.sin((now - flash) / 24) > -0.3 ? 1 : 0.35) : 0;
            g.save();
            archPath(g);
            g.clip();
            outside(g, sec, dark, fl, W, calm);
            g.restore();
            g.strokeStyle = dark ? "#20242f" : "#4a3a2e";
            g.lineWidth = 5;
            g.beginPath();
            for (const x of [-62, 62]) {
              g.moveTo(PX + x, 132);
              g.lineTo(PX + x, ARCH.sill - 2);
            }
            g.moveTo(PX - ARCH.w, 222);
            g.lineTo(PX + ARCH.w, 222);
            g.stroke();
            archPath(g);
            g.lineWidth = 5;
            g.stroke();
            if (AR) {
              const B = b.pack.bg, k = B.height / 932;
              g.drawImage(B, (85 + 95) * k, 104 * k, 260 * k, 212 * k, 85, 104, 260, 212);
            }
            if (AR && dark) {
              g.globalCompositeOperation = "lighter";
              for (const x of [37, 393]) {
                const f = calm ? 1 : 1 + Math.sin(sec * 7 + x) * 0.05 + Math.sin(sec * 17 + x) * 0.03;
                for (const [r, a] of [[92 * f, 0.3], [24, 0.75]]) {
                  const h = g.createRadialGradient(x, 292, 0, x, 292, r);
                  h.addColorStop(0, `rgba(255,190,96,${a})`);
                  h.addColorStop(1, "rgba(255,150,60,0)");
                  g.fillStyle = h;
                  g.fillRect(x - r, 292 - r, r * 2, r * 2);
                }
              }
              g.globalCompositeOperation = "source-over";
            }
            omen(g, sec, now, dark, W, calm);
            lens(g, sec, now, dark, W, fire);
            works(g, sec, dt, dark, calm);
            const foot = (i) => [bx(HX[i]), by(HX[i]) + 8], dir = Math.sign(T());
            const hose = (e, from, i) => {
              const v = at[e], [x0, y0] = from, s = Math.sign(x0 - v.x) || 1, x1 = v.x + s * 17, y1 = v.y, sag = v.wide ? 16 : 7, P = [x0, y0, x0 + (v.wide ? s * -4 : 0), y0 + (v.wide ? 34 : 18) + sag, x1 + s * (v.wide ? 30 : 16), y1 + sag * 0.5, x1, y1];
              const path = () => {
                g.beginPath();
                g.moveTo(P[0], P[1]);
                g.bezierCurveTo(P[2], P[3], P[4], P[5], P[6], P[7]);
              };
              g.lineCap = "round";
              g.save();
              g.translate(3, 5);
              path();
              g.strokeStyle = "rgba(16,10,8,.34)";
              g.lineWidth = 11;
              g.stroke();
              g.restore();
              path();
              g.strokeStyle = v.wide ? "#3f2413" : "#2b1a12";
              g.lineWidth = 11.5;
              g.stroke();
              g.strokeStyle = v.wide ? "#a8663a" : "#6d4a35";
              g.lineWidth = 8;
              g.stroke();
              g.setLineDash([2, 5]);
              g.strokeStyle = "rgba(30,16,8,.5)";
              g.lineWidth = 8;
              g.stroke();
              g.setLineDash([]);
              g.strokeStyle = "rgba(255,226,180,.3)";
              g.lineWidth = 2;
              g.save();
              g.translate(-1.6, -1.8);
              path();
              g.stroke();
              g.restore();
              if (run?.e === e) {
                const out = i === run.a;
                g.globalCompositeOperation = "lighter";
                path();
                g.strokeStyle = "rgba(214,78,32,.6)";
                g.lineWidth = 6;
                g.stroke();
                g.setLineDash([7, 12]);
                g.lineDashOffset = (out ? -1 : 1) * now * 0.09;
                g.strokeStyle = "#f08a54";
                g.lineWidth = 3.6;
                g.stroke();
                g.setLineDash([]);
                g.lineDashOffset = 0;
                g.globalCompositeOperation = "source-over";
                if (!calm && run.wait <= 0) for (let k = 0; k < 2; k++) {
                  let t = (now * 11e-4 + k * 0.5) % 1;
                  if (!out) t = 1 - t;
                  const u = 1 - t, X = u ** 3 * P[0] + 3 * u * u * t * P[2] + 3 * u * t * t * P[4] + t ** 3 * P[6], Y = u ** 3 * P[1] + 3 * u * u * t * P[3] + 3 * u * t * t * P[5] + t ** 3 * P[7];
                  g.beginPath();
                  g.arc(X, Y, 7.6, 0, 7);
                  g.fillStyle = v.wide ? "#b9743f" : "#85603f";
                  g.fill();
                  g.strokeStyle = "#2b1a12";
                  g.lineWidth = 1.4;
                  g.stroke();
                  g.fillStyle = "rgba(226,104,58,.8)";
                  g.beginPath();
                  g.arc(X - 1.6, Y - 1.8, 3, 0, 7);
                  g.fill();
                }
              }
            };
            const order = st.pipes.map((_, e) => e).sort((p, q) => at[q].wide - at[p].wide);
            for (const e of order) {
              const [p, q] = st.pipes[e];
              hose(e, foot(p), p);
              hose(e, foot(q), q);
            }
            if (desk.lamp) {
              const e = now - kit.find((o) => o.f === "lamp").t, fk = calm ? 1 : e < 900 ? Math.sin(e * 0.05) + Math.sin(e * 0.021) > 0.2 ? 1 : 0.15 : 1 - Math.max(0, Math.sin(sec * 1.3) * Math.sin(sec * 37) - 0.72) * 2;
              g.globalAlpha = Math.max(0.1, fk);
              g.globalCompositeOperation = "lighter";
              for (const x of AR ? [134.8, 292.8] : [131, 299]) {
                for (const [t, w2, o] of [[5, 34, 0.2], [8, 50, 0.15], [11, 64, 0.11]]) {
                  const h = g.createLinearGradient(0, 352, 0, 585);
                  h.addColorStop(0, `rgba(255,232,170,${o * (dark ? 1.5 : 1.1)})`);
                  h.addColorStop(0.5, `rgba(255,212,130,${o * (dark ? 0.75 : 0.5)})`);
                  h.addColorStop(1, "rgba(255,196,96,0)");
                  g.fillStyle = h;
                  g.beginPath();
                  g.moveTo(x - t, 353);
                  g.lineTo(x + t, 353);
                  g.lineTo(x + w2, 585);
                  g.lineTo(x - w2, 585);
                  g.closePath();
                  g.fill();
                }
                const r = g.createRadialGradient(x, 354, 1, x, 354, 26);
                r.addColorStop(0, "rgba(255,246,205,.95)");
                r.addColorStop(0.3, "rgba(255,220,140,.45)");
                r.addColorStop(1, "rgba(255,200,100,0)");
                g.fillStyle = r;
                g.fillRect(x - 26, 328, 52, 52);
              }
              g.globalCompositeOperation = "source-over";
              g.globalAlpha = 1;
            }
            recorder(g, dark);
            cradle(g, dark);
            for (let i = 0; i < 4; i++) column(g, i, now, sec, dark);
            instruments(g, now, sec, dt, dark, calm);
            g.save();
            g.beginPath();
            AR ? g.roundRect(69, 336, 292, 252, 8) : g.rect(62, 338, 306, 252);
            g.clip();
            g.fillStyle = AR ? "rgba(255,250,235,.045)" : dark ? "rgba(170,200,255,.05)" : "rgba(255,255,255,.085)";
            for (const [x, k] of [[60, 74], [152, 20], [300, 46]]) {
              g.beginPath();
              g.moveTo(x, 338);
              g.lineTo(x + k, 338);
              g.lineTo(x + k - 100, 590);
              g.lineTo(x - 100, 590);
              g.fill();
            }
            for (const [x, y] of [[62, 338], [368, 338], [62, 590], [368, 590]]) {
              const q = g.createRadialGradient(x, y, 4, x, y, 88);
              q.addColorStop(0, AR ? "rgba(150,132,104,.16)" : dark ? "rgba(120,112,100,.34)" : "rgba(196,176,138,.42)");
              q.addColorStop(0.6, AR ? "rgba(150,132,104,.05)" : dark ? "rgba(120,112,100,.1)" : "rgba(196,176,138,.12)");
              q.addColorStop(1, "rgba(190,170,130,0)");
              g.fillStyle = q;
              g.fillRect(x - 90, y - 90, 180, 180);
            }
            g.strokeStyle = "rgba(255,255,255,.4)";
            g.lineWidth = 1;
            g.beginPath();
            g.moveTo(368, 372);
            g.lineTo(351, 380);
            g.lineTo(340, 376);
            g.lineTo(327, 388);
            g.moveTo(351, 380);
            g.lineTo(347, 396);
            g.lineTo(338, 404);
            g.stroke();
            if (!AR) {
              g.strokeStyle = "rgba(16,10,8,.7)";
              g.lineWidth = 5;
              g.beginPath();
              g.roundRect(63, 339, 304, 250, 5);
              g.stroke();
              g.strokeStyle = dark ? "#7c6236" : "#b18a47";
              g.lineWidth = 2.6;
              g.stroke();
              wear(g, "brass", 1, 1);
            }
            if (fog) {
              const e = now - fog.t, a = Math.min(1, e / 700) * Math.min(1, Math.max(0, (FOG - e) / 2600));
              if (e > FOG) fog = null;
              else {
                live = true;
                g.globalAlpha = a * (dark ? 0.8 : 0.95);
                g.drawImage(fog.c, GX, GY, GW2, GH);
                g.globalAlpha = 1;
              }
            }
            g.restore();
            telegraph(g, now, sec, dark);
            if (glow?.m[0] === "w") {
              const [x, y] = grip(+glow.m.slice(1));
              if (!api.pulse(g, x, y, 19, now - glow.t)) glow = null;
              else live = true;
            }
            for (let e = 0; e < at.length; e++) valve(g, e, now, dark, dir);
            if (look) {
              const v = at[look.e];
              g.strokeStyle = "#9ff0ff";
              g.lineWidth = 3;
              g.beginPath();
              g.arc(v.x, v.y, 23.5, 0, 7);
              g.stroke();
            }
            if (glow?.m[0] === "v") {
              const v = at[+glow.m[1]];
              if (!api.pulse(g, v.x, v.y, 25, now - glow.t)) glow = null;
              else live = true;
            }
            if (fl > 0) {
              g.globalCompositeOperation = "lighter";
              g.fillStyle = `rgba(150,180,255,${fl * 0.16})`;
              g.fillRect(-120, 0, 680, 932);
              g.globalCompositeOperation = "source-over";
              live = true;
            }
            if (W > 0) {
              live = true;
              beams(g, W, sec, dark);
            }
            if (red && now - red < 700) live = true;
            g.restore();
            return live;
          }
        };
        function works(g, sec, dt, dark, calm) {
          if (!gears || gearsDark !== dark) {
            gearsDark = dark;
            gears = [[215, 506, 46, 22, 5], [146, 455, 37, 18, 5], [284, 455, 37, 18, 5], [111, 393, 30, 14, 4], [319, 393, 30, 14, 4]].map(([x, y, r, n, a]) => ({ x, y, n, ...wheel(r, n, dark, a) }));
          }
          train = wf * 0.62 + th * 2.2;
          g.save();
          g.beginPath();
          g.moveTo(84, 582);
          g.lineTo(84, 420);
          g.bezierCurveTo(84, 374, 130, 356, 215, 356);
          g.bezierCurveTo(300, 356, 346, 374, 346, 420);
          g.lineTo(346, 582);
          g.closePath();
          g.clip();
          const put = (o, a) => {
            if (AR) {
              g.save();
              g.globalAlpha = 0.3;
              g.beginPath();
              g.arc(o.x + 3, o.y + 5, o.S - 7, 0, 7);
              g.strokeStyle = "#050304";
              g.lineWidth = 7;
              g.stroke();
              g.restore();
              S(g, "gear_" + (o.n === 22 ? "a" : o.n === 18 ? "b" : "c"), o.x, o.y, a + Math.PI / 2);
              return;
            }
            g.save();
            g.translate(o.x + 3, o.y + 5);
            g.beginPath();
            g.arc(0, 0, o.S - 7, 0, 7);
            g.strokeStyle = "rgba(4,3,5,.3)";
            g.lineWidth = 8;
            g.stroke();
            g.restore();
            g.save();
            g.translate(o.x, o.y);
            g.rotate(a);
            g.drawImage(o.c, -o.S, -o.S, o.S * 2, o.S * 2);
            g.restore();
          }, k1 = 22 / 18, k2 = 22 / 14;
          put(gears[3], train * k2 + 0.2);
          put(gears[4], train * k2 + 0.2);
          put(gears[1], -train * k1 + 0.1);
          put(gears[2], -train * k1 + 0.1);
          put(gears[0], train);
          if (AR) {
            g.fillStyle = dark ? "rgba(8,7,16,.44)" : "rgba(18,10,8,.4)";
            g.fillRect(80, 350, 270, 236);
          }
          const want = run && run.wait <= 0 ? 1 : Math.min(0.55, Math.abs(vw) * 0.22);
          gov += (want - gov) * Math.min(1, dt * (want > gov ? 2.2 : 0.8));
          govA += dt * (gov * 13 + 0.25) * (calm ? 0 : 1);
          const op = 0.32 + gov * 0.72, lx = Math.sin(op) * 27, ly = Math.cos(op) * 27, sl = 382 + ly * 1.35;
          g.lineCap = "round";
          const rod = (a, c, d2, e, w2, col) => {
            g.beginPath();
            g.moveTo(a, c);
            g.lineTo(d2, e);
            g.strokeStyle = "#160d08";
            g.lineWidth = w2 + 2.4;
            g.stroke();
            g.strokeStyle = col;
            g.lineWidth = w2;
            g.stroke();
          }, met = dark ? "#8f7544" : "#c39a52";
          AR ? S(g, "gov_rod", 215, 416) : rod(215, 362, 215, 470, 4, dark ? "#6d6a68" : "#a39c8e");
          const arm = (s, front) => {
            const c = Math.cos(govA) * s;
            if (Math.sin(govA) * s > 0 !== front) return;
            const x = 215 + c * lx, y = 380 + ly;
            rod(215, 380, x, y, 2.6, met);
            rod(215, sl, x, y, 2, met);
            if (AR) {
              S(g, "gov_ball", x, y);
            } else {
              g.beginPath();
              g.arc(x, y, 6.4, 0, 7);
              g.fillStyle = brass(g, x - 6, y - 6, x + 6, y + 6, dark);
              g.fill();
              wear(g);
              g.strokeStyle = "#160d08";
              g.lineWidth = 1.6;
              g.stroke();
            }
          };
          arm(1, false);
          arm(-1, false);
          for (const [y, h] of [[375, 9], [sl - 4, 9], [462, 11]]) {
            if (AR) {
              S(g, "gov_collar", 215, y + h / 2);
            } else {
              g.beginPath();
              g.roundRect(207, y, 16, h, 3);
              g.fillStyle = brass(g, 207, 0, 223, 0, dark);
              g.fill();
              wear(g);
              g.strokeStyle = "#160d08";
              g.lineWidth = 1.6;
              g.stroke();
            }
          }
          arm(1, true);
          arm(-1, true);
          g.restore();
        }
        function instruments(g, now, sec, dt, dark, calm) {
          press += ((run ? 0.72 + Math.sin(sec * 9) * 0.05 : 0.06) - press) * Math.min(1, dt * 5);
          const read = { flow: press + (calm ? 0 : Math.sin(sec * 1.7) * 0.012), tilt: Math.min(1, Math.abs(nd)), tank: vis.reduce((a, v, i) => a + (ok(i) ? 1 : 0), 0) / 4 * 0.9 + 0.05 };
          if (radio && now - radio.t > radio.end * 1e3) {
            radio = null;
            const k = kit.find((o) => o.f === "radio");
            k.on = 0;
          }
          const Wn = won ? (now - won) / 1e3 : 0, wave = (o) => Wn > 0.15 && Math.sin(Wn * 7 - o.y * 0.02) > 0.1;
          for (const o of kit) {
            const { x, y } = o, e = (now - o.t) / 1e3;
            g.save();
            g.translate(x, y);
            g.lineCap = "round";
            if (AR && o.k !== "roll") {
              const r0 = o.k === "gauge" ? o.a + 5 : o.k === "bulb" ? 10 : o.k === "btn" ? o.a + 7 : 19, q0 = g.createRadialGradient(1, 2, r0 * 0.45, 1, 2, r0);
              q0.addColorStop(0, "rgba(14,8,6,.85)");
              q0.addColorStop(0.6, "rgba(14,8,6,.5)");
              q0.addColorStop(1, "rgba(14,8,6,0)");
              g.fillStyle = q0;
              g.save();
              if (o.k === "lever") g.translate(0, -wf / REACH * 32);
              g.fillRect(-r0, -r0, r0 * 2 + 2, r0 * 2 + 4);
              g.restore();
              const press2 = !calm && e < 0.16 ? 0.95 : 1;
              if (o.k === "gauge") {
                o.v += (read[o.c] - o.v) * Math.min(1, dt * 7);
                S(g, o.a > 20 ? "gauge_large" : "gauge_small");
                S(g, "gauge_needle", 0, 0, 2.35 + Math.max(0, Math.min(1, o.v)) * 4.71 + Math.PI / 2, o.a > 20 ? 1 : 0.6);
                g.beginPath();
                g.arc(0, 0, o.a * 0.11 + 0.6, 0, 7);
                g.fillStyle = "#5b3a18";
                g.fill();
              }
              if (o.k === "btn") {
                const on = (o.f === "horn" ? e < 1.6 : o.f === "steam" ? e < 0.8 : o.on) || wave(o);
                S(g, `btn_${BTN[o.c]}_${on ? "on" : "off"}`, 0, 0, 0, press2);
                if (on) {
                  g.globalCompositeOperation = "lighter";
                  const h = g.createRadialGradient(0, 0, 1, 0, 0, o.a * 2.3);
                  h.addColorStop(0, o.c + "88");
                  h.addColorStop(1, o.c + "00");
                  g.fillStyle = h;
                  g.beginPath();
                  g.arc(0, 0, o.a * 2.3, 0, 7);
                  g.fill();
                  g.globalCompositeOperation = "source-over";
                }
              }
              if (o.k === "sw") S(g, o.on ? "switch_up" : "switch_down");
              if (o.k === "knob") {
                o.v += ((o.on ? 1.9 : -0.8) - o.v) * (calm ? 1 : Math.min(1, dt * 12));
                S(g, "knob", 0, 0, o.v);
              }
              if (o.k === "lever") S(g, "slider", 0, -wf / REACH * 32);
              if (o.k === "bulb") {
                const on = o.a === "radio" ? !!radio && radio.m.some(([p, q]) => (now - radio.t) / 1e3 >= p && (now - radio.t) / 1e3 <= q) : kit[1 + o.a].on || wave(o);
                S(g, on ? o.a ? "bulb_green" : "bulb_amber" : "bulb_off");
                if (on) {
                  g.globalCompositeOperation = "lighter";
                  const h = g.createRadialGradient(0, -1, 0, 0, -1, 15);
                  h.addColorStop(0, o.a ? "rgba(120,255,190,.8)" : "rgba(255,214,100,.85)");
                  h.addColorStop(1, "rgba(255,190,80,0)");
                  g.fillStyle = h;
                  g.fillRect(-16, -16, 32, 32);
                  g.globalCompositeOperation = "source-over";
                }
              }
            } else if (o.k === "gauge") {
              const r = o.a;
              o.v += (read[o.c] - o.v) * Math.min(1, dt * 7);
              g.fillStyle = "rgba(10,6,6,.4)";
              g.beginPath();
              g.arc(1.5, 3, r + 1, 0, 7);
              g.fill();
              g.beginPath();
              g.arc(0, 0, r, 0, 7);
              g.fillStyle = brass(g, -r, -r, r, r, dark);
              g.fill();
              wear(g);
              g.strokeStyle = INK;
              g.lineWidth = 1.8;
              g.stroke();
              const f = g.createRadialGradient(-r * 0.3, -r * 0.4, 1, 0, 0, r);
              f.addColorStop(0, dark ? "#efe0b6" : "#fffaea");
              f.addColorStop(1, dark ? "#b79f70" : "#e2cda0");
              g.beginPath();
              g.arc(0, 0, r * 0.8, 0, 7);
              g.fillStyle = f;
              g.fill();
              g.lineWidth = 1.1;
              g.stroke();
              const an = (v) => 2.35 + v * 4.71;
              g.beginPath();
              g.arc(0, 0, r * 0.62, an(0.8), an(1));
              g.strokeStyle = "#c23a22";
              g.lineWidth = r * 0.16;
              g.lineCap = "butt";
              g.stroke();
              g.strokeStyle = "#3a2413";
              g.lineWidth = 1;
              g.beginPath();
              for (let k = 0; k <= 8; k++) {
                const a2 = an(k / 8), q = k % 4 ? 0.62 : 0.52;
                g.moveTo(Math.cos(a2) * r * 0.74, Math.sin(a2) * r * 0.74);
                g.lineTo(Math.cos(a2) * r * q, Math.sin(a2) * r * q);
              }
              g.stroke();
              const a = an(Math.max(0, Math.min(1, o.v)));
              g.strokeStyle = "#26160d";
              g.lineWidth = r * 0.1 + 0.5;
              g.lineCap = "round";
              g.beginPath();
              g.moveTo(-Math.cos(a) * r * 0.18, -Math.sin(a) * r * 0.18);
              g.lineTo(Math.cos(a) * r * 0.6, Math.sin(a) * r * 0.6);
              g.stroke();
              g.beginPath();
              g.arc(0, 0, r * 0.13, 0, 7);
              g.fillStyle = "#7a4a16";
              g.fill();
              g.strokeStyle = "rgba(255,255,255,.6)";
              g.lineWidth = 1.5;
              g.beginPath();
              g.arc(0, 0, r * 0.66, 3.6, 4.5);
              g.stroke();
            }
            if (!AR && o.k === "btn") {
              const r = o.a, d = calm ? 0 : e < 0.16 ? 1 : 0, lit2 = (o.f === "horn" ? e < 1.6 : o.f === "steam" ? e < 0.8 : o.on) || wave(o);
              g.beginPath();
              g.arc(0, 0, r, 0, 7);
              g.fillStyle = brass(g, -r, -r, r, r, dark);
              g.fill();
              wear(g);
              g.strokeStyle = INK;
              g.lineWidth = 1.7;
              g.stroke();
              g.fillStyle = "rgba(16,8,6,.55)";
              g.beginPath();
              g.arc(0, 1, r * 0.76, 0, 7);
              g.fill();
              const u = -1.6 + d * 2.2;
              if (lit2) {
                g.globalCompositeOperation = "lighter";
                const h = g.createRadialGradient(0, 0, 1, 0, 0, r * 2.3);
                h.addColorStop(0, o.c + "cc");
                h.addColorStop(1, o.c + "00");
                g.fillStyle = h;
                g.beginPath();
                g.arc(0, 0, r * 2.3, 0, 7);
                g.fill();
                g.globalCompositeOperation = "source-over";
              }
              g.beginPath();
              g.arc(0, u, r * 0.7, 0, 7);
              g.fillStyle = o.c;
              g.fill();
              const s = g.createRadialGradient(-r * 0.25, u - r * 0.3, 0, 0, u, r * 0.75);
              s.addColorStop(0, lit2 ? "rgba(255,255,255,.9)" : "rgba(255,255,255,.55)");
              s.addColorStop(0.5, "rgba(255,255,255,0)");
              s.addColorStop(1, "rgba(30,10,6,.45)");
              g.fillStyle = s;
              g.fill();
              g.strokeStyle = "rgba(40,18,10,.9)";
              g.lineWidth = 1.3;
              g.stroke();
            }
            if (!AR && o.k === "sw") {
              g.beginPath();
              g.roundRect(-8.5, -13, 17, 26, 4);
              g.fillStyle = brass(g, -8, -13, 8, 13, dark);
              g.fill();
              wear(g);
              g.strokeStyle = INK;
              g.lineWidth = 1.7;
              g.stroke();
              g.beginPath();
              g.arc(0, 0, 5, 0, 7);
              g.fillStyle = "#1b100b";
              g.fill();
              o.v += ((o.on ? -1 : 1) - o.v) * (calm ? 1 : Math.min(1, dt * 26));
              const q = o.v * 9;
              g.strokeStyle = INK;
              g.lineWidth = 6.4;
              g.beginPath();
              g.moveTo(0, 0);
              g.lineTo(0, q);
              g.stroke();
              g.strokeStyle = "#d9d3c4";
              g.lineWidth = 3.8;
              g.stroke();
              g.beginPath();
              g.arc(0, q, 4.3, 0, 7);
              g.fillStyle = "#f2ecdc";
              g.fill();
              g.strokeStyle = INK;
              g.lineWidth = 1.4;
              g.stroke();
            }
            if (!AR && o.k === "bulb") {
              const on = o.a === "radio" ? !!radio && radio.m.some(([p, q]) => (now - radio.t) / 1e3 >= p && (now - radio.t) / 1e3 <= q) : kit[1 + o.a].on || wave(o);
              g.beginPath();
              g.arc(0, 0, 4.6, 0, 7);
              g.fillStyle = on ? o.a ? "#7ff0c0" : "#ffd45e" : "#4a2c1c";
              g.fill();
              g.strokeStyle = INK;
              g.lineWidth = 1.5;
              g.stroke();
              if (on) {
                g.globalCompositeOperation = "lighter";
                const h = g.createRadialGradient(0, 0, 0, 0, 0, 14);
                h.addColorStop(0, o.a ? "rgba(120,255,190,.8)" : "rgba(255,214,100,.85)");
                h.addColorStop(1, "rgba(255,190,80,0)");
                g.fillStyle = h;
                g.fillRect(-14, -14, 28, 28);
                g.globalCompositeOperation = "source-over";
              }
            }
            if (o.k === "roll") {
              g.beginPath();
              g.roundRect(-16, -11.5, 32, 23, 4);
              g.fillStyle = brass(g, -16, -11, 16, 11, dark);
              g.fill();
              wear(g);
              g.strokeStyle = INK;
              g.lineWidth = 1.8;
              g.stroke();
              const n = log.length, D = [Math.floor(n / 100) % 10, Math.floor(n / 10) % 10, n % 10];
              g.font = "700 12.5px T,sans-serif";
              g.textAlign = "center";
              g.textBaseline = "middle";
              for (let k = 0; k < 3; k++) {
                let d = D[k] - roll[k];
                if (d > 5) d -= 10;
                if (d < -5) d += 10;
                roll[k] = calm ? D[k] : (roll[k] + d * Math.min(1, dt * 9) + 10) % 10;
                const x0 = -13.5 + k * 9.2;
                g.save();
                g.beginPath();
                g.rect(x0, -8.5, 8.6, 17);
                g.clip();
                g.fillStyle = "#f4ead0";
                g.fillRect(x0, -9, 9, 18);
                g.fillStyle = "#2a1a10";
                const b0 = Math.floor(roll[k]), fr = roll[k] - b0;
                for (let q = -1; q < 2; q++) g.fillText((b0 + q + 10) % 10, x0 + 4.4, 1 + (q - fr) * 15);
                const sh = g.createLinearGradient(0, -9, 0, 9);
                sh.addColorStop(0, "rgba(30,16,8,.6)");
                sh.addColorStop(0.35, "rgba(30,16,8,0)");
                sh.addColorStop(0.65, "rgba(30,16,8,0)");
                sh.addColorStop(1, "rgba(30,16,8,.6)");
                g.fillStyle = sh;
                g.fillRect(x0, -9, 9, 18);
                g.restore();
              }
              if (AR) S(g, "counter", 0.1, 0);
            }
            if (o.f === "lamp" || o.f === "peek") {
              g.fillStyle = "rgba(30,17,9,.78)";
              g.beginPath();
              g.roundRect(-12, 13.5, 24, 17.5, 5);
              g.fill();
              g.strokeStyle = o.on ? "#ffe28a" : "#d9c39a";
              g.lineWidth = 1.7;
              g.beginPath();
              if (o.f === "lamp") {
                g.arc(0, 21, 4, 2.5, 0.64);
                g.lineTo(2.2, 27.5);
                g.lineTo(-2.2, 27.5);
                g.closePath();
              } else {
                g.moveTo(-7.5, 23);
                g.quadraticCurveTo(0, 16, 7.5, 23);
                g.quadraticCurveTo(0, 30, -7.5, 23);
                g.moveTo(2.2, 23);
                g.arc(0, 23, 2.2, 0, 7);
              }
              g.stroke();
            }
            if (!AR && o.k === "knob") {
              o.v += ((o.on ? 1.9 : -0.8) - o.v) * (calm ? 1 : Math.min(1, dt * 12));
              for (let k = 0; k < 7; k++) {
                const a = -2.6 + k * 0.87 - 1.57 + 0;
                g.beginPath();
                g.arc(Math.cos(a) * 16, Math.sin(a) * 16, 1.2, 0, 7);
                g.fillStyle = "rgba(255,236,190,.8)";
                g.fill();
              }
              g.beginPath();
              g.arc(1, 2, 12.5, 0, 7);
              g.fillStyle = "rgba(10,6,6,.4)";
              g.fill();
              g.beginPath();
              for (let k = 0; k < 24; k++) {
                const a = k / 24 * 6.2832 + o.v, r = k % 2 ? 11 : 12.6;
                g.lineTo(Math.cos(a) * r, Math.sin(a) * r);
              }
              g.closePath();
              g.fillStyle = "#2a1c16";
              g.fill();
              g.strokeStyle = INK;
              g.lineWidth = 1.5;
              g.stroke();
              g.beginPath();
              g.arc(0, 0, 7.4, 0, 7);
              g.fillStyle = brass(g, -7, -7, 7, 7, dark);
              g.fill();
              wear(g);
              g.stroke();
              g.strokeStyle = "#fff3cf";
              g.lineWidth = 2.2;
              g.beginPath();
              g.moveTo(Math.sin(o.v) * 3, -Math.cos(o.v) * 3);
              g.lineTo(Math.sin(o.v) * 10, -Math.cos(o.v) * 10);
              g.stroke();
            }
            if (!AR && o.k === "lever") {
              const q = -wf / REACH * 32;
              g.fillStyle = "rgba(10,6,6,.4)";
              g.beginPath();
              g.roundRect(-10, q - 5, 24, 14, 5);
              g.fill();
              g.beginPath();
              g.roundRect(-12, q - 7, 24, 14, 5);
              const l = g.createLinearGradient(0, q - 7, 0, q + 7);
              l.addColorStop(0, "#ff8a62");
              l.addColorStop(0.5, "#c33c22");
              l.addColorStop(1, "#6f190c");
              g.fillStyle = l;
              g.fill();
              wear(g, "paint", 0.9);
              g.strokeStyle = INK;
              g.lineWidth = 1.8;
              g.stroke();
              g.strokeStyle = "rgba(255,230,210,.7)";
              g.lineWidth = 1.2;
              g.beginPath();
              g.moveTo(-7, q - 2.5);
              g.lineTo(7, q - 2.5);
              g.moveTo(-7, q + 1.5);
              g.lineTo(7, q + 1.5);
              g.stroke();
            }
            g.restore();
          }
        }
        function column(g, i, now, sec, dark) {
          const cap = st.cap[i], H = cap * U, v = vis[i], x = bx(HX[i]), y = by(HX[i]), on = ok(i);
          g.save();
          g.translate(x, y - 7);
          g.rotate(sway[i].a);
          g.translate(0, -FOOT);
          const top = BOT - H, w2 = GW;
          g.fillStyle = "rgba(14,10,10,.26)";
          g.beginPath();
          g.roundRect(-w2 + 6, top + 4, w2 * 2 + 2, H + 14, 8);
          g.fill();
          const gl = g.createLinearGradient(-w2, 0, w2, 0);
          gl.addColorStop(0, dark ? "rgba(120,160,190,.42)" : "rgba(226,244,240,.62)");
          gl.addColorStop(0.3, dark ? "rgba(80,116,150,.2)" : "rgba(214,236,232,.3)");
          gl.addColorStop(0.75, dark ? "rgba(60,92,126,.24)" : "rgba(180,212,210,.34)");
          gl.addColorStop(1, dark ? "rgba(150,186,212,.36)" : "rgba(240,252,248,.55)");
          g.fillStyle = gl;
          g.fillRect(-w2, top - 3, w2 * 2, H + 5);
          if (v > 0.01) {
            const s = BOT - v * U, amp = Math.min(1, v * 0.8), W0 = w2 - 1.5, px = (k) => -W0 + k * W0 / 4, hy = (k, o) => s - slosh[i].h[k] * amp + o * Math.sqrt(Math.max(0, 1 - (px(k) / W0) ** 2)), rim = (o, back) => {
              for (let q = 0; q < PTS; q++) {
                const k = back ? PTS - 1 - q : q;
                if (!q) {
                  g.lineTo(px(k), hy(k, o));
                  continue;
                }
                const p = back ? k + 1 : k - 1;
                g.quadraticCurveTo(px(p), hy(p, o), (px(p) + px(k)) / 2, (hy(p, o) + hy(k, o)) / 2);
                if (q === PTS - 1) g.lineTo(px(k), hy(k, o));
              }
            }, og = g.createLinearGradient(-w2, 0, w2, 0);
            og.addColorStop(0, "#32140a");
            og.addColorStop(0.28, "#a8542a");
            og.addColorStop(0.5, "#7c3516");
            og.addColorStop(1, "#270d06");
            g.fillStyle = og;
            g.beginPath();
            g.moveTo(-w2 + 1.5, BOT + 1);
            rim(3.4);
            g.lineTo(w2 - 1.5, BOT + 1);
            g.closePath();
            g.fill();
            g.save();
            g.clip();
            const dp = g.createLinearGradient(0, s, 0, BOT);
            dp.addColorStop(0, "rgba(236,150,84,.3)");
            dp.addColorStop(0.3, "rgba(170,84,40,0)");
            dp.addColorStop(1, "rgba(24,6,4,.72)");
            g.fillStyle = dp;
            g.fillRect(-w2, s - 8, w2 * 2, BOT - s + 10);
            for (let k = 0; k < 14; k++) {
              const a = k * 2.399 + i, q = Math.sin(sec * 0.23 + k * 1.7) * 0.5 + 0.5, yy = BOT - 2 - (k * 0.618 % 1) ** 2 * v * U * 0.8 - q * 5;
              g.fillStyle = `rgba(26,8,4,${0.5 - k % 4 * 0.08})`;
              g.beginPath();
              g.ellipse(Math.sin(a) * w2 * 0.75 + Math.sin(sec * 0.4 + k) * 1.5, yy, 1.5 + k % 3 * 0.8, 0.9 + k % 2 * 0.6, a, 0, 7);
              g.fill();
            }
            g.fillStyle = "rgba(22,7,4,.62)";
            g.beginPath();
            g.moveTo(-w2, BOT + 2);
            for (let k = 0; k <= 8; k++) g.lineTo(-w2 + k * w2 / 4, BOT - Math.min(v * U * 0.4, 4.5 + Math.sin(k * 1.9 + i) * 1.8));
            g.lineTo(w2, BOT + 2);
            g.fill();
            const bub = run?.b === i ? 12 : 3;
            for (let k = 0; k < bub; k++) {
              const q = (sec * (run?.b === i ? 1.5 : 0.16) + k * 0.37) % 1, by2 = BOT - q * v * U;
              g.fillStyle = `rgba(244,168,120,${0.5 * (1 - q * 0.4)})`;
              g.beginPath();
              g.arc(Math.sin(k * 5.3 + sec * 2) * w2 * 0.62, by2, 1.2 + k % 3 * 0.7, 0, 7);
              g.fill();
            }
            g.restore();
            g.fillStyle = "#b0683a";
            g.beginPath();
            g.moveTo(-W0, hy(0, 0));
            rim(-3.6);
            rim(3.8, 1);
            g.closePath();
            g.fill();
            g.strokeStyle = "rgba(255,206,170,.8)";
            g.lineWidth = 1.1;
            g.beginPath();
            g.moveTo(-W0, hy(0, 0));
            rim(3.6);
            g.stroke();
            if (run && run.wait <= 0 && run.b === i) {
              g.globalCompositeOperation = "lighter";
              const q = g.createLinearGradient(0, BOT, 0, s);
              q.addColorStop(0, "rgba(236,120,64,.7)");
              q.addColorStop(1, "rgba(220,96,48,0)");
              g.fillStyle = q;
              g.beginPath();
              g.moveTo(-3.5, BOT);
              g.quadraticCurveTo(Math.sin(sec * 13) * 3, (BOT + s) / 2, -8, s);
              g.lineTo(8, s);
              g.quadraticCurveTo(Math.sin(sec * 11) * 3, (BOT + s) / 2, 3.5, BOT);
              g.fill();
              g.globalCompositeOperation = "source-over";
            }
            if (run && run.wait <= 0 && run.a === i) {
              g.fillStyle = "rgba(28,8,4,.6)";
              g.beginPath();
              g.moveTo(-6, s + 1);
              g.quadraticCurveTo(0, s + 5 + Math.min(16, v * 6), 6, s + 1);
              g.fill();
            }
            g.globalCompositeOperation = "lighter";
            const h = g.createRadialGradient(0, (s + BOT) / 2, 6, 0, (s + BOT) / 2, 40 + v * U * 0.5);
            h.addColorStop(0, `rgba(196,96,40,${dark ? 0.12 : 0.05})`);
            h.addColorStop(1, "rgba(200,70,30,0)");
            g.fillStyle = h;
            g.fillRect(-70, s - 60, 140, BOT - s + 120);
            g.globalCompositeOperation = "source-over";
          }
          {
            const s0 = BOT - v * U, top2 = Math.max(top + 2, s0 - 34), q = g.createLinearGradient(0, top2, 0, s0);
            q.addColorStop(0, "rgba(110,40,18,0)");
            q.addColorStop(1, "rgba(110,40,18,.3)");
            g.fillStyle = q;
            g.beginPath();
            g.moveTo(-w2 + 1, s0);
            for (let k = 0; k <= 12; k++) g.lineTo(-w2 + 1 + k * (w2 * 2 - 2) / 12, Math.max(top2, s0 - 14 - (Math.sin(k * 2.7 + i * 4) + 1) * 9));
            g.lineTo(w2 - 1, s0);
            g.fill();
          }
          for (let k = 1; k < cap; k++) {
            const q = BOT - k * U;
            g.strokeStyle = "rgba(40,24,12,.62)";
            g.lineWidth = 1.6;
            g.beginPath();
            g.moveTo(-w2, q);
            g.lineTo(-w2 + (k % 5 ? 8 : 15), q);
            g.stroke();
            g.strokeStyle = "rgba(255,250,230,.5)";
            g.lineWidth = 0.8;
            g.beginPath();
            g.moveTo(-w2, q + 1.3);
            g.lineTo(-w2 + (k % 5 ? 8 : 15), q + 1.3);
            g.stroke();
          }
          g.strokeStyle = dark ? "rgba(20,24,34,.95)" : "rgba(52,40,30,.9)";
          g.lineWidth = 2.2;
          g.beginPath();
          g.moveTo(-w2, top - 3);
          g.lineTo(-w2, BOT);
          g.moveTo(w2, top - 3);
          g.lineTo(w2, BOT);
          g.stroke();
          g.fillStyle = "rgba(255,255,255,.55)";
          g.beginPath();
          g.roundRect(w2 - 9, top + 6, 3.6, H - 16, 2);
          g.fill();
          g.fillStyle = "rgba(255,255,255,.28)";
          g.beginPath();
          g.roundRect(w2 - 14, top + 10, 1.8, H * 0.5, 1);
          g.fill();
          if (look && (look.a === i || look.b === i)) {
            const q = BOT - (L[i] + (look.b === i ? look.n : -look.n)) * U;
            g.strokeStyle = "#1c120c";
            g.lineWidth = 4.4;
            g.setLineDash([5, 4]);
            g.beginPath();
            g.moveTo(-w2, q);
            g.lineTo(w2, q);
            g.stroke();
            g.strokeStyle = "#9ff0ff";
            g.lineWidth = 2.4;
            g.stroke();
            g.setLineDash([]);
            g.fillStyle = "#9ff0ff";
            g.strokeStyle = "#1c120c";
            g.lineWidth = 1.6;
            const u = look.b === i ? -1 : 1, z = q + u * 11;
            g.beginPath();
            g.moveTo(0, z + u * 6);
            g.lineTo(-6, z - u * 3);
            g.lineTo(6, z - u * 3);
            g.closePath();
            g.stroke();
            g.fill();
          }
          if (AR) {
            const [u, v2, w3, h3] = PARTS.column_glass, hh = Math.min(h3 - 24, H * 3);
            g.drawImage(AR, u, v2 + 12, w3, hh, -w3 / 6, top, w3 / 3, H);
          }
          if (st.goal[i] !== null) {
            const q = BOT - st.goal[i] * U;
            if (on) {
              g.globalCompositeOperation = "lighter";
              const h = g.createRadialGradient(0, q, 8, 0, q, 46);
              h.addColorStop(0, `rgba(255,220,110,${0.62 + Math.sin(sec * 3 + i) * 0.1})`);
              h.addColorStop(1, "rgba(255,190,70,0)");
              g.fillStyle = h;
              g.fillRect(-48, q - 46, 96, 92);
              g.globalCompositeOperation = "source-over";
            }
            if (AR) {
              g.beginPath();
              g.ellipse(0, q, w2 + 5, 7, 0, 0, Math.PI);
              g.strokeStyle = "rgba(28,14,6,.85)";
              g.lineWidth = 7.4;
              g.stroke();
              S(g, on ? "ring_lit" : "ring_gold", 0, q + 4.4, 0, 1.06);
              if (on) {
                g.globalCompositeOperation = "lighter";
                S(g, "ring_lit", 0, q + 4.4, 0, 1.06, 0.7);
                g.globalCompositeOperation = "source-over";
              }
            } else {
              g.beginPath();
              g.ellipse(0, q, w2 + 4.5, 6.4, 0, 0, Math.PI);
              g.strokeStyle = INK;
              g.lineWidth = 6.6;
              g.stroke();
              g.strokeStyle = on ? "#fff0b0" : dark ? "#d6a548" : "#e6ae3e";
              g.lineWidth = 3.8;
              g.stroke();
              for (const s of [-1, 1]) {
                g.beginPath();
                g.moveTo(s * (w2 + 3), q);
                g.lineTo(s * (w2 + 10.5), q - 5.5);
                g.lineTo(s * (w2 + 10.5), q + 5.5);
                g.closePath();
                g.fillStyle = on ? "#fff0b0" : "#e6ae3e";
                g.fill();
                g.strokeStyle = INK;
                g.lineWidth = 1.7;
                g.stroke();
              }
            }
          } else {
            g.strokeStyle = "rgba(40,24,16,.5)";
            g.lineWidth = 1.3;
            g.beginPath();
            for (let k = 0; k < 9; k++) {
              const q = BOT - H * 0.3 - k * H * 0.05;
              g.moveTo(w2 - 17 + k % 3 * 2, q);
              g.lineTo(w2 - 4, q - 8 + k % 2 * 5);
            }
            g.stroke();
          }
          if (AR) {
            S(g, "column_cap", 0, top - 9);
            S(g, "column_foot", 0, BOT + 9.5);
          } else {
            const hat = (y0, h, r) => {
              g.beginPath();
              g.roundRect(-w2 - 5, y0, w2 * 2 + 10, h, r);
              g.fillStyle = brass(g, -w2 - 5, 0, w2 + 5, 0, dark);
              g.fill();
              wear(g);
              g.strokeStyle = INK;
              g.lineWidth = 2;
              g.stroke();
            };
            hat(top - 14, 12, 5);
            hat(BOT, 19, 6);
            g.beginPath();
            g.ellipse(0, top - 15, 11, 5, 0, Math.PI, 0);
            g.fillStyle = brass(g, -11, 0, 11, 0, dark);
            g.fill();
            wear(g);
            g.stroke();
          }
          g.font = "700 15.5px T,sans-serif";
          g.textAlign = "center";
          g.textBaseline = "middle";
          g.lineWidth = 3.4;
          g.strokeStyle = "rgba(255,238,184,.85)";
          g.lineJoin = "round";
          const n = Math.round(v);
          if (!AR) g.strokeText(n, 0, BOT + 10.6);
          g.fillStyle = "#3a1f08";
          g.fillText(n, 0, BOT + 10.6);
          g.restore();
        }
        function recorder(g, dark) {
          if (!spare) return;
          const x = 112, y = 652, W1 = 206, H1 = 39;
          g.beginPath();
          g.roundRect(x - 6, y - 5, W1 + 12, H1 + 10, 6);
          g.fillStyle = brass(g, x, y, x + W1, y + H1, dark);
          g.fill();
          wear(g);
          g.strokeStyle = INK;
          g.lineWidth = 2;
          g.stroke();
          g.save();
          g.beginPath();
          g.rect(x, y, W1, H1);
          g.clip();
          g.fillStyle = dark ? "#d6c79c" : "#f6ecd0";
          g.fillRect(x, y, W1, H1);
          g.strokeStyle = "rgba(150,96,50,.28)";
          g.lineWidth = 0.8;
          g.beginPath();
          const sh = api.calm ? 0 : tick * 0.011 % 14;
          for (let k = 0; k < 17; k++) {
            g.moveTo(x + k * 14 - sh, y);
            g.lineTo(x + k * 14 - sh, y + H1);
          }
          for (let k = 1; k < 4; k++) {
            g.moveTo(x, y + k * H1 / 4);
            g.lineTo(x + W1, y + k * H1 / 4);
          }
          g.stroke();
          g.strokeStyle = "rgba(194,58,34,.6)";
          g.lineWidth = 1.2;
          g.beginPath();
          for (const q of [3.5, H1 - 3.5]) {
            g.moveTo(x, y + q);
            g.lineTo(x + W1, y + q);
          }
          g.stroke();
          const X = (k) => x + W1 - 16 - (trace.length - 1 - k) * 2.1, Y = (v) => y + H1 / 2 + Math.max(-1.05, Math.min(1.05, v)) * (H1 / 2 - 3.5);
          g.strokeStyle = "#223a6a";
          g.lineWidth = 1.7;
          g.lineJoin = "round";
          g.beginPath();
          trace.forEach((v, k) => k ? g.lineTo(X(k), Y(v)) : g.moveTo(X(k), Y(v)));
          g.stroke();
          const py = Y(nd);
          g.strokeStyle = "#26160d";
          g.lineWidth = 2.4;
          g.beginPath();
          g.moveTo(x + W1 + 2, y + H1 / 2);
          g.lineTo(x + W1 - 15, py);
          g.stroke();
          g.beginPath();
          g.arc(x + W1 - 16, py, 2.6, 0, 7);
          g.fillStyle = "#c23a22";
          g.fill();
          const e = g.createLinearGradient(x, 0, x + W1, 0);
          e.addColorStop(0, "rgba(40,20,8,.55)");
          e.addColorStop(0.12, "rgba(40,20,8,0)");
          e.addColorStop(0.9, "rgba(40,20,8,0)");
          e.addColorStop(1, "rgba(40,20,8,.45)");
          g.fillStyle = e;
          g.fillRect(x, y, W1, H1);
          g.restore();
          if (AR) {
            S(g, "recorder", x + W1 / 2, y + H1 / 2);
            return;
          }
          g.strokeStyle = INK;
          g.lineWidth = 1.4;
          g.strokeRect(x, y, W1, H1);
        }
        function cradle(g, dark) {
          if (AR) {
            g.fillStyle = "rgba(12,8,8,.4)";
            g.beginPath();
            g.ellipse(PX + 3, PY + 29, 32, 6, 0, 0, 7);
            g.fill();
            S(g, "cradle_stand", PX, PY + 14);
            g.save();
            g.translate(PX, PY);
            g.rotate(th);
            g.fillStyle = "rgba(12,8,8,.38)";
            g.beginPath();
            g.roundRect(-142, -1, 290, 17, 8);
            g.fill();
            S(g, "cradle", 0, 0.5);
            S(g, "cradle_pin", 0, 0.5);
            g.restore();
            return;
          }
          g.fillStyle = "rgba(12,8,8,.4)";
          g.beginPath();
          g.ellipse(PX + 3, PY + 26, 34, 8, 0, 0, 7);
          g.fill();
          g.beginPath();
          g.moveTo(PX - 24, PY + 30);
          g.lineTo(PX - 8, PY + 2);
          g.lineTo(PX + 8, PY + 2);
          g.lineTo(PX + 24, PY + 30);
          g.closePath();
          g.fillStyle = brass(g, PX - 24, PY, PX + 24, PY + 30, dark);
          g.fill();
          wear(g);
          g.strokeStyle = INK;
          g.lineWidth = 2;
          g.stroke();
          g.save();
          g.translate(PX, PY);
          g.rotate(th);
          g.fillStyle = "rgba(12,8,8,.38)";
          g.beginPath();
          g.roundRect(-144, -2, 294, 18, 8);
          g.fill();
          g.beginPath();
          g.roundRect(-148, -8, 296, 17, 7);
          g.fillStyle = brass(g, 0, -8, 0, 9, dark);
          g.fill();
          wear(g);
          g.strokeStyle = INK;
          g.lineWidth = 2.2;
          g.stroke();
          g.strokeStyle = "rgba(255,246,206,.55)";
          g.lineWidth = 1.3;
          g.beginPath();
          g.moveTo(-141, -4.6);
          g.lineTo(141, -4.6);
          g.stroke();
          HX.forEach((x, i) => {
            const n = Math.abs(ARM[i]);
            for (let k = 0; k < n; k++) {
              g.beginPath();
              g.arc(x + (k - (n - 1) / 2) * 11, 2, 3, 0, 7);
              g.fillStyle = "#7a1d10";
              g.fill();
              g.strokeStyle = "#3a0d06";
              g.lineWidth = 1.1;
              g.stroke();
            }
          });
          g.beginPath();
          g.arc(0, 1, 8, 0, 7);
          g.fillStyle = brass(g, -8, -7, 8, 9, dark);
          g.fill();
          wear(g);
          g.strokeStyle = INK;
          g.lineWidth = 1.8;
          g.stroke();
          g.restore();
        }
        function telegraph(g, now, sec, dark) {
          const [hx, hy] = HUB, hot = red ? Math.max(0, 1 - (now - red) / 700) : 0, up = -Math.PI / 2, A0 = up - 1.36, A1 = up + 1.36, R0 = 47, SP = 1.12, an = (k) => up + k / st.lim * SP;
          g.save();
          g.translate(hx, hy);
          g.lineCap = "butt";
          if (AR) {
            S(g, "tele_plate");
          } else {
            const fan = (r) => {
              g.beginPath();
              g.arc(0, 0, r, A0, A1);
              g.lineTo(20, 8);
              g.lineTo(-20, 8);
              g.closePath();
            };
            g.save();
            g.translate(3, 4);
            fan(104);
            g.fillStyle = "rgba(10,6,6,.45)";
            g.fill();
            g.restore();
            fan(102);
            g.fillStyle = brass(g, -100, -100, 100, 0, dark);
            g.fill();
            wear(g);
            g.strokeStyle = INK;
            g.lineWidth = 2.6;
            g.stroke();
            g.beginPath();
            g.arc(0, 0, 97, A0 + 0.03, A1 - 0.03);
            g.strokeStyle = "rgba(255,244,204,.55)";
            g.lineWidth = 1.4;
            g.stroke();
          }
          if (!AR) {
            g.beginPath();
            g.arc(0, 0, 76, A0 + 0.1, A1 - 0.1);
            g.strokeStyle = dark ? "#1c1512" : "#2c1e17";
            g.lineWidth = 34;
            g.stroke();
            g.beginPath();
            g.arc(0, 0, 60, A0 + 0.1, A1 - 0.1);
            g.strokeStyle = "rgba(255,232,180,.4)";
            g.lineWidth = 1.2;
            g.stroke();
          }
          const [lo, hi] = grab?.span || span();
          for (let k = -REACH; k <= REACH; k++) {
            const a2 = up + k * ARC, x = Math.cos(a2) * 76, y = Math.sin(a2) * 76, okk = k >= lo && k <= hi;
            g.strokeStyle = "rgba(255,226,160,.35)";
            g.lineWidth = 1.4;
            g.beginPath();
            g.moveTo(Math.cos(a2) * 62, Math.sin(a2) * 62);
            g.lineTo(Math.cos(a2) * 91, Math.sin(a2) * 91);
            g.stroke();
            if (AR) S(g, okk ? "tele_detent_on" : "tele_detent_off", x, y, 0, 1.06);
            else {
              g.beginPath();
              g.arc(x, y, 6.2, 0, 7);
              g.fillStyle = okk ? "#d9a648" : "#5a2419";
              g.fill();
              g.strokeStyle = "#120b08";
              g.lineWidth = 1.5;
              g.stroke();
            }
            if (!k) {
              g.fillStyle = "#fff3cf";
              g.beginPath();
              g.arc(x, y, 2.6, 0, 7);
              g.fill();
            }
          }
          if (AR) {
          } else {
            const f = g.createRadialGradient(-8, -30, 3, 0, 0, R0);
            f.addColorStop(0, dark ? "#efe0b6" : "#fffaea");
            f.addColorStop(1, dark ? "#b79f70" : "#e4cf9f");
            g.beginPath();
            g.arc(0, 0, R0, A0, A1);
            g.lineTo(17, 5);
            g.lineTo(-17, 5);
            g.closePath();
            g.fillStyle = f;
            g.fill();
            g.strokeStyle = INK;
            g.lineWidth = 1.8;
            g.stroke();
          }
          for (const s of [-1, 1]) {
            g.beginPath();
            g.arc(0, 0, R0 - 6, an(s * st.lim) + s * 0.03, up + s * 1.34, s < 0);
            g.strokeStyle = hot ? `rgb(255,${60 + 90 * hot | 0},${40 + 60 * hot | 0})` : "#c23a22";
            g.lineWidth = 9;
            if (AR && !hot) {
              const m = (an(s * st.lim) + s * 0.03 + up + s * 1.34) / 2;
              S(g, "tele_warning", Math.cos(m) * (R0 - 6.5), Math.sin(m) * (R0 - 6.5), m + Math.PI / 2 * s + (s < 0 ? Math.PI : 0) + Math.PI / 2, 1.05);
            } else g.stroke();
          }
          if (hot) {
            g.globalCompositeOperation = "lighter";
            const q = an((Math.sign(nd) || 1) * st.lim), x = Math.cos(q) * R0, y = Math.sin(q) * R0, h = g.createRadialGradient(x, y, 2, x, y, 40);
            h.addColorStop(0, `rgba(255,70,40,${hot * 0.85})`);
            h.addColorStop(1, "rgba(255,60,30,0)");
            g.fillStyle = h;
            g.fillRect(x - 42, y - 42, 84, 84);
            g.globalCompositeOperation = "source-over";
          }
          for (let k = -st.lim; k <= st.lim; k++) {
            const a2 = an(k), l = k ? Math.abs(k) === st.lim ? 12 : 6.5 : 11;
            if (AR) {
              const big = !k || Math.abs(k) === st.lim, r = R0 - 2.5 - (big ? 3.7 : 2.4);
              S(g, big ? "tele_tick_major" : "tele_tick_minor", Math.cos(a2) * r, Math.sin(a2) * r, a2 + Math.PI / 2, k ? 1.05 : 1.35);
              continue;
            }
            g.strokeStyle = "#3a2413";
            g.lineWidth = k ? 1.3 : 2.4;
            g.beginPath();
            g.moveTo(Math.cos(a2) * (R0 - 2.5), Math.sin(a2) * (R0 - 2.5));
            g.lineTo(Math.cos(a2) * (R0 - 2.5 - l), Math.sin(a2) * (R0 - 2.5 - l));
            g.stroke();
          }
          const a = up + Math.max(-1.09, Math.min(1.09, nd)) * SP;
          if (AR) {
            S(g, "tele_needle", 0, 0, a + Math.PI / 2);
            g.beginPath();
            g.moveTo(-13.6, 8.6);
            g.arc(0, 0, 14.4, 2.75, 0.39);
            g.lineTo(13.6, 8.6);
            g.closePath();
            g.fillStyle = dark ? "#1a110c" : "#2a1b10";
            g.fill();
            S(g, "tele_guard");
          }
          g.save();
          if (AR) g.scale(0, 0);
          g.rotate(a);
          g.beginPath();
          g.moveTo(0, -3.4);
          g.lineTo(R0 - 7, 0);
          g.lineTo(0, 3.4);
          g.closePath();
          g.fillStyle = "#26160d";
          g.fill();
          g.fillStyle = "#c23a22";
          g.beginPath();
          g.moveTo(R0 - 19, -1.5);
          g.lineTo(R0 - 7, 0);
          g.lineTo(R0 - 19, 1.5);
          g.fill();
          g.restore();
          const cheer = won ? Math.max(0, (now - won) / 1e3) : 0;
          g.save();
          g.rotate((wf + (cheer && cheer < 2.4 && !api.calm ? Math.sin(cheer * 7.5) * 1.5 * Math.exp(-cheer * 1.3) : 0)) * ARC);
          g.fillStyle = "rgba(8,4,4,.4)";
          g.beginPath();
          g.ellipse(4, -GRIP + 7, 21, 17, 0, 0, 7);
          g.fill();
          if (AR) {
            S(g, "tele_handle");
            if (grab) {
              g.globalCompositeOperation = "lighter";
              S(g, "tele_handle", 0, 0, 0, 1, 0.22);
              g.globalCompositeOperation = "source-over";
            }
          } else {
            g.beginPath();
            g.moveTo(-5.5, -52);
            g.lineTo(-7.5, -GRIP + 8);
            g.lineTo(7.5, -GRIP + 8);
            g.lineTo(5.5, -52);
            g.closePath();
            g.fillStyle = brass(g, -8, 0, 8, 0, dark);
            g.fill();
            wear(g);
            g.strokeStyle = INK;
            g.lineWidth = 2;
            g.stroke();
            const gw = 21, gh = 15, held = grab ? 1 : 0;
            g.beginPath();
            g.roundRect(-gw, -GRIP - gh, gw * 2, gh * 2, 12);
            const q = g.createLinearGradient(0, -GRIP - gh, 0, -GRIP + gh);
            q.addColorStop(0, held ? "#ffa07c" : "#ee6e4c");
            q.addColorStop(0.35, "#c23c24");
            q.addColorStop(1, "#5f140a");
            g.fillStyle = q;
            g.fill();
            wear(g, "paint", 0.95);
            g.strokeStyle = INK;
            g.lineWidth = 2.6;
            g.stroke();
            g.strokeStyle = "rgba(255,220,200,.65)";
            g.lineWidth = 2;
            g.lineCap = "round";
            g.beginPath();
            g.moveTo(-12, -GRIP - gh + 5.5);
            g.lineTo(12, -GRIP - gh + 5.5);
            g.stroke();
          }
          for (let k = 0; k < st.m; k++) {
            const x = (k - (st.m - 1) / 2) * 11;
            if (AR) {
              S(g, "tele_lamp_on", x, -GRIP + 1, 0, 1.25);
              continue;
            }
            g.beginPath();
            g.arc(x, -GRIP + 2.5, 3.7, 0, 7);
            g.fillStyle = "#ffdf8a";
            g.fill();
            g.strokeStyle = "#3a0d06";
            g.lineWidth = 1.3;
            g.stroke();
          }
          g.restore();
          if (AR) {
            S(g, "tele_hub");
          } else {
            g.beginPath();
            g.arc(0, 0, 9, 0, 7);
            g.fillStyle = brass(g, -9, -9, 9, 9, dark);
            g.fill();
            wear(g);
            g.strokeStyle = INK;
            g.lineWidth = 1.9;
            g.stroke();
          }
          g.restore();
        }
        function valve(g, e, now, dark, dir) {
          const v = at[e], [p, q, way] = st.pipes[e], s = spin[e], t = (now - s.a) / 1e3, open = run?.e === e, turn = s.a ? s.z ? open ? ease(Math.min(1, t / 0.8)) * 3.9 : 3.9 * Math.max(0, 1 - 0) : ring(t, 6, 0.2) * 0.22 : 0;
          if (!open && s.z) {
            s.z = 0;
            s.a = 0;
          }
          const f = run ? null : flow(st, L, w, e), can = f?.n > 0, R = 18;
          g.save();
          g.translate(v.x, v.y);
          g.fillStyle = "rgba(14,8,6,.34)";
          g.beginPath();
          g.ellipse(4, 7, 25, 20, 0, 0, 7);
          g.fill();
          if (AR) {
            S(g, "valve_body");
          } else {
            g.beginPath();
            g.roundRect(-24, -8, 48, 16, 5);
            g.fillStyle = brass(g, 0, -8, 0, 8, dark);
            g.fill();
            wear(g);
            g.strokeStyle = INK;
            g.lineWidth = 2;
            g.stroke();
          }
          if (way && !AR) {
            const a = way;
            g.save();
            g.translate(0, 25.5);
            g.scale(a, 0.85);
            g.beginPath();
            g.moveTo(-13, -3);
            g.lineTo(3, -3);
            g.lineTo(3, -8);
            g.lineTo(14, 0);
            g.lineTo(3, 8);
            g.lineTo(3, 3);
            g.lineTo(-13, 3);
            g.closePath();
            g.fillStyle = "#23222a";
            g.fill();
            g.strokeStyle = "#d7b36a";
            g.lineWidth = 1.5;
            g.stroke();
            g.restore();
          }
          for (const [x, l] of [[-19, 20], [17, 27]]) {
            const q2 = g.createLinearGradient(0, 6, 0, 8 + l);
            q2.addColorStop(0, "rgba(120,54,20,.6)");
            q2.addColorStop(1, "rgba(110,50,20,0)");
            g.fillStyle = q2;
            g.fillRect(x - 1.7, 7, 3.4, l);
          }
          if (AR) {
            S(g, way ? "valve_blue" : "valve_red", 0, 0, turn);
            if (way) {
              g.save();
              g.translate(0, v.wide ? 23 : -22);
              g.scale(way * 1.12, 1.12);
              g.fillStyle = "rgba(14,8,6,.6)";
              g.beginPath();
              g.ellipse(0, 2, 15, 7, 0, 0, 7);
              g.fill();
              S(g, "valve_way");
              g.globalCompositeOperation = "lighter";
              S(g, "valve_way", 0, 0, 0, 1, 0.35);
              g.restore();
            }
          } else {
            g.rotate(turn);
            g.lineWidth = 7.5;
            g.strokeStyle = INK;
            g.beginPath();
            g.arc(0, 0, R, 0, 7);
            g.stroke();
            for (let k = 0; k < 4; k++) {
              const a = k * Math.PI / 2 + 0.785;
              g.beginPath();
              g.moveTo(0, 0);
              g.lineTo(Math.cos(a) * R, Math.sin(a) * R);
              g.lineWidth = 6.4;
              g.strokeStyle = INK;
              g.stroke();
              g.lineWidth = 3.4;
              g.strokeStyle = way ? "#5f7f8f" : "#b23a22";
              g.stroke();
            }
            const rg = g.createLinearGradient(-R, -R, R, R);
            if (way) {
              rg.addColorStop(0, "#a9c6d2");
              rg.addColorStop(0.5, "#4f7284");
              rg.addColorStop(1, "#25414e");
            } else {
              rg.addColorStop(0, "#ff8a62");
              rg.addColorStop(0.5, "#c33c22");
              rg.addColorStop(1, "#6f190c");
            }
            g.strokeStyle = rg;
            g.lineWidth = 4.4;
            g.beginPath();
            g.arc(0, 0, R, 0, 7);
            g.stroke();
            wear(g, "paint", 1, 1);
            g.beginPath();
            g.arc(0, 0, 6.4, 0, 7);
            g.fillStyle = brass(g, -6, -6, 6, 6, dark);
            g.fill();
            wear(g);
            g.strokeStyle = INK;
            g.lineWidth = 1.8;
            g.stroke();
            g.rotate(-turn);
          }
          if (can && !won) {
            const k = api.calm ? 0.5 : now % 1300 / 1300;
            for (let j = 0; j < 2; j++) {
              const u = (k + j * 0.5) % 1;
              g.globalAlpha = Math.sin(u * Math.PI) * 0.95;
              const x = dir * (27 + u * 13);
              g.beginPath();
              g.moveTo(x, -6.5);
              g.lineTo(x + dir * 7, 0);
              g.lineTo(x, 6.5);
              g.strokeStyle = "#2a1408";
              g.lineWidth = 5.4;
              g.lineCap = g.lineJoin = "round";
              g.stroke();
              g.strokeStyle = "#ffd766";
              g.lineWidth = 2.8;
              g.stroke();
            }
            g.globalAlpha = 1;
          }
          g.restore();
        }
        function outside(g, sec, dark, fl, W, calm) {
          const A = ARCH, x0 = A.x - A.w, s = g.createLinearGradient(0, A.top, 0, 246), hz = 246;
          if (dark) {
            s.addColorStop(0, "#0d1430");
            s.addColorStop(0.6, "#22305c");
            s.addColorStop(1, "#4a5a86");
          } else {
            s.addColorStop(0, "#8fb7bd");
            s.addColorStop(0.6, "#cfdcc9");
            s.addColorStop(1, "#f6e3b4");
          }
          g.fillStyle = s;
          g.fillRect(x0, A.top - 4, A.w * 2, 190);
          if (fl) {
            g.fillStyle = `rgba(214,226,255,${fl * 0.7})`;
            g.fillRect(x0, A.top - 4, A.w * 2, 190);
          }
          const t = calm ? 3 : sec;
          if (dark) {
            g.fillStyle = "#e9edf5";
            g.beginPath();
            g.arc(150, 158, 11, 0, 7);
            g.fill();
            g.fillStyle = "#1b2648";
            g.beginPath();
            g.arc(155, 155, 10, 0, 7);
            g.fill();
          } else {
            const h = g.createRadialGradient(276, 214, 4, 276, 214, 70);
            h.addColorStop(0, "rgba(255,248,214,.95)");
            h.addColorStop(0.18, "rgba(255,238,180,.6)");
            h.addColorStop(1, "rgba(255,230,160,0)");
            g.fillStyle = h;
            g.fillRect(x0, 130, A.w * 2, 130);
          }
          for (let i = 0; i < 5; i++) {
            const x = (i * 73 + t * (3 + i * 1.3)) % 330 - 50 + x0, y = 146 + i * 19;
            g.fillStyle = dark ? `rgba(38,48,84,${0.72 - i * 0.07})` : `rgba(255,250,236,${0.55 - i * 0.06})`;
            g.beginPath();
            for (let k = 0; k < 4; k++) g.ellipse(x + k * 19, y + Math.sin(k * 2.1 + i) * 4, 19 - k % 2 * 4, 9 + k % 2 * 3, 0, 0, 7);
            g.fill();
          }
          const sea = g.createLinearGradient(0, hz, 0, A.sill);
          if (dark) {
            sea.addColorStop(0, "#22406a");
            sea.addColorStop(1, "#0c1c38");
          } else {
            sea.addColorStop(0, "#7fb3b0");
            sea.addColorStop(1, "#2f7580");
          }
          g.fillStyle = sea;
          g.fillRect(x0, hz, A.w * 2, 60);
          if (W > 0) {
            g.globalCompositeOperation = "lighter";
            const p = Math.sin(W * 1.15) * 100, h = g.createRadialGradient(A.x + p, hz + 18, 4, A.x + p, hz + 18, 86);
            h.addColorStop(0, `rgba(255,236,170,${Math.min(0.9, W)})`);
            h.addColorStop(1, "rgba(255,220,140,0)");
            g.fillStyle = h;
            g.fillRect(x0, hz - 90, A.w * 2, 180);
            g.globalCompositeOperation = "source-over";
          }
          for (let r = 0; r < 6; r++) {
            const y = hz + 5 + r * r * 1.5 + r * 2;
            g.strokeStyle = dark ? `rgba(150,184,226,${0.16 + r * 0.05})` : `rgba(240,255,250,${0.3 + r * 0.07})`;
            g.lineWidth = 1 + r * 0.35;
            g.beginPath();
            for (let x = x0; x < x0 + A.w * 2 + 10; x += 8) {
              const u = Math.sin(x * 0.09 / (1 + r * 0.24) + t * (1.4 - r * 0.12) + r * 2) * (1 + r * 0.55);
              x === x0 ? g.moveTo(x, y + u) : g.lineTo(x, y + u);
            }
            g.stroke();
          }
          const boat = st.boat;
          if (boat) {
            const k = 1 + (boat - 1) * 0.7, x = boat === 3 ? 126 : 302, y = hz + 4 + boat * 7 + (calm ? 0 : Math.sin(sec * 1.3) * 1.6), on = boat === 1 ? sec % 5 < 1.8 && sec % 0.6 < 0.3 : 1;
            g.save();
            g.translate(x, y);
            g.scale(k, k);
            g.rotate(calm ? 0 : Math.sin(sec * 1.1) * 0.06);
            g.fillStyle = dark ? "#0a0f1e" : "#3c3a3a";
            g.beginPath();
            g.moveTo(-11, -2);
            g.lineTo(11, -2);
            g.lineTo(7, 4);
            g.lineTo(-7, 4);
            g.closePath();
            g.fill();
            g.fillRect(-0.7, -15, 1.4, 14);
            if (boat > 1) {
              g.beginPath();
              g.arc(-4, -8, 2, 0, 7);
              g.fill();
              g.fillRect(-6, -6.5, 4, 5);
            }
            if (boat === 3) {
              g.fillStyle = dark ? "#10131c" : "#4b4640";
            }
            g.restore();
            if (on) {
              const lx = x + (boat > 1 ? 2 : 0) * k, ly = y - (boat > 1 ? 8 : 14) * k, h = g.createRadialGradient(lx, ly, 0, lx, ly, 13 * k);
              h.addColorStop(0, "rgba(255,240,180,1)");
              h.addColorStop(0.3, "rgba(255,206,110,.6)");
              h.addColorStop(1, "rgba(255,190,90,0)");
              g.globalCompositeOperation = "lighter";
              g.fillStyle = h;
              g.fillRect(lx - 40, ly - 40, 80, 80);
              g.globalCompositeOperation = "source-over";
            }
            if (boat === 3) {
              g.fillStyle = dark ? "#0b1122" : "#4d463e";
              for (const [u, v2, r] of [[104, 292, 13], [150, 294, 10], [162, 297, 8]]) {
                g.beginPath();
                g.moveTo(u - r, v2 + 8);
                g.lineTo(u - r * 0.3, v2 - r);
                g.lineTo(u + r * 0.5, v2 - r * 0.5);
                g.lineTo(u + r, v2 + 8);
                g.fill();
              }
            }
          }
          if (dark && !calm) {
            g.strokeStyle = "rgba(190,212,250,.34)";
            g.lineWidth = 1.1;
            g.beginPath();
            for (let i = 0; i < 46; i++) {
              const x = x0 + (i * 53.7 + sec * -60) % 250 + (i % 2 ? 0 : 250) % 250, y = 110 + (i * 37.3 + sec * 520) % 200, u = x0 + ((i * 53.7 - sec * 60) % 250 + 250) % 250;
              g.moveTo(u, y);
              g.lineTo(u - 3.4, y + 14);
            }
            g.stroke();
          }
        }
        function omen(g, sec, now, dark, W, calm) {
          const k = st.omen;
          if (!k) return;
          const ink = dark ? "rgba(200,214,240,.75)" : "rgba(255,250,236,.8)";
          if (k === "tea") {
            g.save();
            g.translate(330, 296);
            g.fillStyle = dark ? "#93a0ba" : "#f3ead6";
            g.strokeStyle = INK;
            g.lineWidth = 1.7;
            g.beginPath();
            g.moveTo(-10, -14);
            g.lineTo(10, -14);
            g.quadraticCurveTo(9, 0, 0, 1);
            g.quadraticCurveTo(-9, 0, -10, -14);
            g.fill();
            g.stroke();
            g.beginPath();
            g.arc(12, -9, 4, -1.4, 1.6);
            g.stroke();
            g.lineCap = "round";
            for (let j = 0; j < 3; j++) {
              g.strokeStyle = `rgba(255,255,255,${dark ? 0.3 : 0.5})`;
              g.lineWidth = 2;
              g.beginPath();
              for (let i = 0; i < 9; i++) {
                const y = -18 - i * 3.6, x = (j - 1) * 5 + Math.sin(i * 0.8 + sec * 2 + j) * (1 + i * 0.35);
                i ? g.lineTo(x, y) : g.moveTo(x, y);
              }
              g.stroke();
            }
            g.restore();
          }
          if (k === "steps" && !calm) {
            const t = sec % 7;
            if (t < 2.6) {
              const n = Math.floor(t / 0.65), f = t % 0.65;
              if (n !== thump) {
                thump = n;
                b.burst(60 + n * 80, 6, 8, { dir: 1.57, arc: 0.7, v: 90, g: 130, r: 2, life: 1.3, o: 0.6, col: ["#d9c9a4", "#a8967a"] });
                api.snd.step();
              }
              if (f < 0.12) {
                g.fillStyle = "rgba(20,14,10,.12)";
                g.fillRect(-95, 0, 620, 60);
              }
            } else thump = -1;
          }
          if (k === "tally") {
            g.strokeStyle = ink;
            g.lineWidth = 2;
            g.lineCap = "round";
            for (let i = 0; i < 40; i++) {
              const c = Math.floor(i / 5), x = 368 + c % 2 * 34 + i % 5 * 5.4, y = 122 + Math.floor(c / 2) * 25;
              g.beginPath();
              if (i % 5 === 4) {
                g.moveTo(x - 24, y + 14);
                g.lineTo(x - 1, y + 2);
              } else {
                g.moveTo(x, y + Math.sin(i * 3) * 1.4);
                g.lineTo(x + Math.sin(i) * 1.4, y + 16);
              }
              g.stroke();
            }
          }
          if (k === "portrait") {
            g.save();
            g.translate(33, 176);
            g.rotate(-0.05);
            g.fillStyle = "rgba(16,10,8,.35)";
            g.fillRect(-24, -31, 54, 70);
            g.fillStyle = brass(g, -27, -34, 27, 34, dark);
            g.fillRect(-27, -34, 54, 68);
            g.strokeStyle = INK;
            g.lineWidth = 2;
            g.strokeRect(-27, -34, 54, 68);
            g.fillStyle = dark ? "#2c3a4e" : "#6f8a86";
            g.fillRect(-20, -27, 40, 54);
            g.beginPath();
            g.rect(-20, -27, 40, 54);
            g.save();
            g.clip();
            g.fillStyle = dark ? "#141a26" : "#2f2a28";
            g.beginPath();
            g.arc(0, -4, 11, 0, 7);
            g.fill();
            g.beginPath();
            g.ellipse(0, 28, 20, 20, 0, 0, 7);
            g.fill();
            g.fillRect(-14, -13, 28, 5);
            g.fillRect(-9, -21, 18, 9);
            const e = Math.max(-1.6, Math.min(1.6, wf * 0.6));
            g.fillStyle = "#ffe9b0";
            for (const s of [-4, 4]) {
              g.beginPath();
              g.arc(s + e, -4, 1.4, 0, 7);
              g.fill();
            }
            g.restore();
            g.restore();
          }
          if (k === "tube") {
            g.save();
            g.translate(398, 196);
            g.strokeStyle = INK;
            g.lineWidth = 15;
            g.beginPath();
            g.moveTo(40, -90);
            g.lineTo(40, -20);
            g.quadraticCurveTo(38, 0, 14, 0);
            g.stroke();
            g.strokeStyle = dark ? "#8c6b3a" : "#c99a4c";
            g.lineWidth = 11;
            g.stroke();
            g.beginPath();
            g.moveTo(16, -7);
            g.lineTo(-10, -19);
            g.lineTo(-10, 19);
            g.lineTo(16, 7);
            g.closePath();
            g.fillStyle = brass(g, 0, -19, 0, 19, dark);
            g.fill();
            wear(g);
            g.strokeStyle = INK;
            g.lineWidth = 2;
            g.stroke();
            g.beginPath();
            g.ellipse(-10, 0, 6, 19, 0, 0, 7);
            g.fillStyle = "#160d08";
            g.fill();
            g.stroke();
            if (!calm) for (let j = 0; j < 3; j++) {
              const q = (sec * 0.5 + j / 3) % 1;
              g.strokeStyle = `rgba(255,244,214,${(1 - q) * 0.5})`;
              g.lineWidth = 2;
              g.beginPath();
              g.arc(-10, 0, 12 + q * 34, 2.6, 3.7);
              g.stroke();
            }
            g.restore();
          }
        }
        function lens(g, sec, now, dark, W, fire) {
          const X = PX, Y = 208, R = 53, e = Math.max(0, ember), pulse = 1 + Math.sin(sec * 2.3) * 0.04 * e;
          g.save();
          g.translate(X, Y);
          if (e > 0.02) {
            g.globalCompositeOperation = "lighter";
            const h = g.createRadialGradient(0, 0, 4, 0, 0, (70 + 120 * fire) * pulse);
            h.addColorStop(0, `rgba(255,222,130,${0.75 * e})`);
            h.addColorStop(0.4, `rgba(255,178,74,${0.3 * e})`);
            h.addColorStop(1, "rgba(255,150,50,0)");
            g.fillStyle = h;
            g.fillRect(-200, -200, 400, 400);
            g.globalCompositeOperation = "source-over";
          }
          if (AR) {
            S(g, "lens_off");
            if (e > 0.02) {
              S(g, "lens_on", 0, 0, 0, 1, Math.min(1, e * 1.3));
              g.globalCompositeOperation = "lighter";
              const h = g.createRadialGradient(0, 0, 2, 0, 0, R);
              h.addColorStop(0, `rgba(255,240,180,${Math.min(1, e * 1.3)})`);
              h.addColorStop(0.4, `rgba(255,196,90,${e * 0.6})`);
              h.addColorStop(1, `rgba(255,160,50,${e * 0.22})`);
              g.fillStyle = h;
              g.beginPath();
              g.arc(0, 0, R, 0, 7);
              g.fill();
              g.globalCompositeOperation = "source-over";
            }
          } else {
            g.beginPath();
            g.ellipse(0, 0, R + 9, R + 9, 0, 0, 7);
            g.fillStyle = brass(g, -R, -R, R, R, dark);
            g.fill();
            wear(g);
            g.strokeStyle = INK;
            g.lineWidth = 2.4;
            g.stroke();
            const cold = dark ? ["#6f8fb0", "#34506e", "#1d3048"] : ["#e8f6f0", "#93bdb8", "#4c7c80"], hot = ["#fff6cc", "#ffcf66", "#e38a24"], mixc = (a, c, t) => {
              t = t < 0.7 ? 0 : (t - 0.7) / 0.3;
              const p = (q) => [1, 3, 5].map((i) => parseInt(q.slice(i, i + 2), 16)), [x, y] = [p(a), p(c)];
              return `rgb(${x.map((v, i) => v + (y[i] - v) * t | 0).join()})`;
            };
            for (let i = 0; i < 6; i++) {
              const r = R - i * 8.4, a = sec * (0.1 + fire * 1.6) * (i % 2 ? -1 : 1) * (e > 0.05 ? 1 : 0.25);
              g.save();
              g.rotate(a);
              const l = g.createLinearGradient(-r, -r, r, r);
              l.addColorStop(0, mixc(cold[0], hot[0], e));
              l.addColorStop(0.5, mixc(cold[1], hot[1], e));
              l.addColorStop(1, mixc(cold[2], hot[2], e));
              g.beginPath();
              g.arc(0, 0, r, 0, 7);
              g.fillStyle = l;
              g.fill();
              g.strokeStyle = `rgba(20,24,30,${0.55 - 0.25 * e})`;
              g.lineWidth = 1.5;
              g.stroke();
              g.restore();
            }
            if (e > 0.02) {
              const h = g.createRadialGradient(0, 0, 2, 0, 0, R);
              h.addColorStop(0, `rgba(255,236,160,${Math.min(1, e * 1.5)})`);
              h.addColorStop(0.45, `rgba(255,184,70,${Math.min(0.9, e * 1.1)})`);
              h.addColorStop(1, `rgba(255,150,40,${e * 0.5})`);
              g.beginPath();
              g.arc(0, 0, R, 0, 7);
              g.fillStyle = h;
              g.fill();
            }
            g.beginPath();
            g.arc(0, 0, 7.5, 0, 7);
            g.fillStyle = e > 0.1 ? "#fffbe6" : "#26313c";
            g.fill();
            g.stroke();
            g.strokeStyle = "rgba(255,255,255,.6)";
            g.lineWidth = 3.4;
            g.lineCap = "round";
            g.beginPath();
            g.arc(-3, -3, R - 13, 3.5, 4.5);
            g.stroke();
            for (let i = 0; i < 8; i++) {
              const a = i / 8 * 6.2832 + 0.39;
              g.beginPath();
              g.arc(Math.cos(a) * (R + 4.5), Math.sin(a) * (R + 4.5), 1.7, 0, 7);
              g.fillStyle = "#5a3510";
              g.fill();
            }
          }
          const on = st.goal.map((v, i) => v === null ? null : ok(i));
          on.forEach((v, i) => {
            const x = [-39, -13, 13, 39][i], y = 100;
            if (AR) S(g, v ? "crown_on" : "crown_off", x, y, 0, 1, v === null ? 0.4 : 1);
            else {
              g.beginPath();
              g.arc(x, y, 6.4, 0, 7);
              g.fillStyle = v === null ? "#2c2826" : v ? "#ffe07a" : "#5b3a1c";
              g.fill();
              g.strokeStyle = INK;
              g.lineWidth = 2;
              g.stroke();
            }
            if (v) {
              g.globalCompositeOperation = "lighter";
              const h = g.createRadialGradient(x, y, 1, x, y, 20);
              h.addColorStop(0, "rgba(255,220,120,.85)");
              h.addColorStop(1, "rgba(255,190,70,0)");
              g.fillStyle = h;
              g.fillRect(x - 22, y - 22, 44, 44);
              g.globalCompositeOperation = "source-over";
            }
            ;
          });
          if (st.level) {
            const z = !torque(st, L, w) && Math.abs(nd) < 0.06;
            if (AR) S(g, "level", 0, 118.5);
            else {
              g.beginPath();
              g.roundRect(-19, 113, 38, 11, 5.5);
              g.fillStyle = z ? "#ffe486" : "#4a3420";
              g.fill();
              g.strokeStyle = INK;
              g.lineWidth = 1.9;
              g.stroke();
            }
            g.beginPath();
            g.arc(Math.max(-12, Math.min(12, -nd * 26)), 118.5, 3.6, 0, 7);
            g.fillStyle = z ? "#fffdf0" : "#d9b36a";
            g.fill();
            if (z) {
              g.globalCompositeOperation = "lighter";
              const h = g.createRadialGradient(0, 118, 2, 0, 118, 34);
              h.addColorStop(0, "rgba(255,224,120,.75)");
              h.addColorStop(1, "rgba(255,200,80,0)");
              g.fillStyle = h;
              g.fillRect(-36, 82, 72, 72);
              g.globalCompositeOperation = "source-over";
            }
          }
          g.restore();
        }
        function beams(g, W, sec, dark) {
          const k = Math.min(1, W / 0.8), a = W * 1.15;
          g.save();
          g.globalCompositeOperation = "lighter";
          g.translate(PX, 208);
          for (let i = 0; i < 2; i++) for (const q of [2.1, 1.45, 1]) {
            g.save();
            g.rotate(a + i * Math.PI);
            g.scale(1, q);
            g.globalAlpha = q === 1 ? 0.62 : 0.3;
            const l = g.createLinearGradient(0, 0, 620, 0);
            l.addColorStop(0, `rgba(255,232,160,${(dark ? 0.62 : 0.5) * k})`);
            l.addColorStop(0.5, `rgba(255,214,120,${(dark ? 0.22 : 0.16) * k})`);
            l.addColorStop(1, "rgba(255,200,100,0)");
            g.fillStyle = l;
            g.beginPath();
            g.moveTo(0, -12);
            g.lineTo(640, -120);
            g.lineTo(640, 120);
            g.lineTo(0, 12);
            g.closePath();
            g.fill();
            g.restore();
          }
          const f = Math.max(0, 1 - Math.abs(W - 0.3) / 0.5);
          g.fillStyle = `rgba(255,236,180,${f * 0.5})`;
          g.fillRect(-400, -240, 900, 1e3);
          g.restore();
        }
      }
    };
  }
});

// ../../../tmp/mind-release/games/heart/main.js
import { start } from "../../engines/coast/1/shell.js";

// ../../../tmp/mind-release/games/heart/stages.js
var stages_default = [
  { "room": 0, "cap": [4, 4, 5, 7], "m": 2, "lim": 7, "pipes": [[0, 1, 0], [1, 2, 0], [2, 3, 0]], "init": [2, 2, 5, 2], "goal": [4, 0, 4, 3], "par": 9, "sol": ["w-3", "v0", "v1", "w1", "v0", "v1", "v2", "w-3", "v0"], "code": "I", "n": 0 },
  { "room": 0, "cap": [9, 4, 7, 5], "m": 2, "lim": 5, "pipes": [[0, 1, 0], [1, 2, 0], [2, 3, 0]], "init": [2, 2, 5, 3], "goal": [0, 3, 7, 2], "par": 10, "sol": ["w-3", "v2", "v1", "w0", "v0", "v1", "v2", "w-2", "v0", "v1"], "code": "A", "n": 1 },
  { "room": 0, "cap": [7, 8, 3, 5], "m": 3, "lim": 6, "pipes": [[0, 1, 0], [1, 2, 0], [2, 3, 0]], "init": [4, 3, 0, 3], "goal": [2, 1, 2, 5], "par": 11, "sol": ["w2", "v1", "v0", "w1", "v1", "v2", "w0", "v1", "v0", "w-1", "v2"], "omen": "tea", "code": "M", "n": 2 },
  { "room": 0, "cap": [5, 4, 8, 9], "m": 1, "lim": 5, "pipes": [[0, 1, 0], [1, 2, 0], [2, 3, 0]], "init": [2, 2, 2, 3], "goal": [1, 3, 5, 0], "par": 12, "sol": ["w-3", "v2", "w3", "v1", "v2", "w-3", "v1", "w3", "v0", "v1", "w-3", "v2"], "omen": "steps", "code": "O", "n": 3 },
  { "room": 0, "cap": [5, 4, 4, 3], "m": 1, "lim": 5, "pipes": [[0, 1, 0], [1, 2, 0], [2, 3, 0]], "init": [3, 2, 0, 3], "goal": [1, 4, 1, 2], "par": 13, "sol": ["w3", "v0", "v1", "w-3", "v2", "v0", "w3", "v2", "w-3", "v1", "v2", "w3", "v0"], "code": "N", "n": 4 },
  { "room": 1, "cap": [7, 3, 6, 3], "m": 1, "lim": 5, "pipes": [[0, 1, 0], [1, 2, 0], [2, 3, 0], [0, 3, -1]], "init": [4, 0, 6, 0], "goal": [2, 2, 5, 1], "par": 13, "sol": ["w3", "v0", "v2", "w-3", "v3", "w3", "v1", "v2", "w-3", "v3", "w3", "v0", "v1"], "code": "T", "n": 5 },
  { "room": 1, "cap": [3, 9, 4, 5], "m": 2, "lim": 5, "pipes": [[0, 1, 0], [1, 2, 1], [2, 3, 0], [0, 3, 0]], "init": [3, 1, 2, 4], "goal": [1, 5, 1, 3], "par": 13, "sol": ["v0", "w-3", "v3", "w-1", "v3", "w2", "v0", "v2", "w-1", "v3", "w2", "v2", "v1"], "omen": "tally", "code": "H", "n": 6 },
  { "room": 1, "cap": [4, 8, 3, 4], "m": 2, "lim": 8, "pipes": [[0, 1, 0], [1, 2, 0], [2, 3, -1], [1, 3, 1]], "init": [4, 3, 1, 4], "goal": [1, 6, 2, 3], "par": 14, "sol": ["w2", "v0", "v1", "w-3", "v2", "v1", "v0", "w2", "v3", "w-2", "v2", "v1", "w3", "v3"], "omen": "portrait", "code": "E", "n": 7 },
  { "room": 1, "cap": [8, 4, 9, 7], "m": 1, "lim": 6, "pipes": [[0, 1, 0], [1, 2, 0], [2, 3, 0], [1, 3, 1]], "init": [5, 0, 8, 2], "goal": [8, 1, 1, 5], "par": 16, "sol": ["w-3", "v1", "w3", "v3", "w-3", "v0", "v1", "w3", "v2", "w-3", "v0", "v1", "v2", "w0", "v0", "v1"], "code": "B", "n": 8 },
  { "room": 1, "cap": [7, 4, 9, 7], "m": 1, "lim": 6, "pipes": [[0, 1, 0], [1, 2, 0], [2, 3, 0], [0, 3, 1]], "init": [0, 4, 1, 2], "goal": [3, 1, 0, 3], "par": 17, "sol": ["v2", "w-3", "v0", "w3", "v3", "w-3", "v2", "w3", "v3", "w-3", "v1", "w3", "v2", "v1", "w-3", "v0", "v1"], "omen": "tube", "code": "O", "n": 9 },
  { "room": 2, "cap": [9, 5, 4, 5], "m": 1, "lim": 7, "pipes": [[0, 1, 0], [1, 2, 0], [2, 3, 0], [0, 3, -1]], "init": [5, 1, 3, 5], "goal": [3, null, 4, 4], "par": 15, "sol": ["w-3", "v3", "w3", "v0", "w-3", "v3", "w3", "v1", "v2", "w-3", "v3", "w3", "v0", "v1", "w-3"], "level": 1, "code": "A", "n": 10 },
  { "room": 2, "cap": [5, 3, 5, 4], "m": 1, "lim": 6, "pipes": [[0, 1, 0], [1, 2, 0], [2, 3, 0], [0, 3, 0]], "init": [1, 1, 5, 0], "goal": [3, 0, null, 2], "par": 16, "sol": ["w-3", "v1", "w3", "v3", "w-3", "v0", "v2", "w3", "v3", "w-3", "v1", "w3", "v3", "w-3", "v0", "w0"], "level": 1, "boat": 1, "code": "T", "n": 11 },
  { "room": 2, "cap": [3, 7, 6, 6], "m": 1, "lim": 6, "pipes": [[0, 1, 0], [1, 2, -1], [2, 3, 0], [0, 3, 0]], "init": [1, 4, 2, 1], "goal": [3, 0, 3, null], "par": 18, "sol": ["w3", "v2", "w-3", "v0", "w3", "v3", "w-3", "v2", "w3", "v3", "w-3", "v0", "v1", "w3", "v3", "w-3", "v0", "w-1"], "level": 1, "code": "N", "n": 12 },
  { "room": 2, "cap": [5, 4, 3, 6], "m": 1, "lim": 5, "pipes": [[0, 1, 1], [1, 2, 0], [2, 3, 0], [0, 2, 0]], "init": [4, 1, 0, 5], "goal": [5, null, 2, 3], "par": 20, "sol": ["w-3", "v2", "w3", "v0", "v2", "w-3", "v3", "w3", "v1", "w-3", "v3", "w3", "v1", "w-3", "v3", "w2", "v1", "w-3", "v3", "w2"], "level": 1, "boat": 2, "code": "O", "n": 13 },
  { "room": 2, "cap": [3, 3, 8, 6], "m": 1, "lim": 6, "pipes": [[0, 1, 0], [1, 2, 0], [1, 3, 0]], "init": [2, 1, 7, 0], "goal": [null, 2, 0, 5], "par": 22, "sol": ["w-3", "v1", "w3", "v2", "w-3", "v1", "w2", "v2", "w-3", "v1", "v0", "w2", "v2", "w-3", "v1", "w3", "v2", "w-3", "v1", "w2", "v2", "w-2"], "level": 1, "boat": 3, "code": "W", "n": 14 }
];

// ../../../tmp/mind-release/games/heart/text.js
var text_default = {
  goal: "وازن الأعمدة حتى يعود النور",
  won: "عاد النور",
  unit: "نقلة",
  brief: "أمِل المنصة بالمقبض، وأجرِ الزيت حتى يبلغ كل عمود علامته",
  first: "ادفع المقبض لتميل الأعمدة، ثم افتح صمامًا",
  rooms: ["غرفة الزيت", "غرفة التروس", "غرفة النور"],
  names: ["ورقة على الباب", "الزيت لا يكذب", "شاي دافئ", "خطوات في الأعلى", "الساعة الخفية", "خلف الخزانة", "أربعون ليلة", "صورة الحارس", "رسالة البحر", "صوت في الأنبوب", "حلقات ممسوحة", "ثلاث ومضات", "الصفحة الأخيرة", "رجل بفانوس", "دورك الآن"],
  notes: ["على الباب ورقة بخط الحارس: «ابدأ من المقبض».", "كتب في دفتره: «الزيت لا يكذب، يذهب دائمًا إلى الأسفل».", "كوب الشاي ما زال دافئًا، ولا أحد هنا.", "خطوات فوقي. لا توجد غرفة فوقي في الخريطة.", "كلما استوت المنصة، دقّت ساعة لا أراها.", "انفتح باب خلف الخزانة. التروس تدور كأنها كانت تنتظر.", "على الجدار أربعون خطًا بالطباشير. أربعون ليلة بلا نور.", "وجدت صورته. عيناه تتبعان المقبض حين أدفعه.", "في الدفتر: «من يشعل القلب يراه البحر كله».", "ردّ عليّ أحد من الأنبوب، وناداني باسمي.", "الحلقات هنا ممسوحة. مسحها بيده.", "مركب بعيد يومض ثلاث مرات، ثم يسكت.", "آخر صفحة: «لا تبحث عني في المنارة، ابحث عني في البحر».", "المركب يقترب، وفيه رجل يحمل فانوسًا.", "وصل المركب بسلام. ناولني الحارس دفتره وقال: دورك الآن."],
  help: ["ادفع المقبض الكبير يمينًا أو يسارًا فتميل منصة الأعمدة.", "المس صمامًا فيجري الزيت إلى الجهة المنخفضة، ويقف حين يفرغ العمود، أو يمتلئ الآخر، أو يبلغ المؤشر الخط الأحمر.", "أوصل الزيت في كل عمود إلى حلقته الذهبية. العمودان البعيدان يميلان المنصة ضعف القريبين.", "في غرفة النور بعض الحلقات ممسوحة، ولا يشتعل المصباح إلا والمنصة مستوية.", "المفتاح ذو العين يشغّل المعاينة: خط منقّط يبيّن أين يقف الزيت قبل أن تفتح. والمفتاح ذو المصباح ينير اللوحة. بقية الأزرار لا تغيّر الحل.", "جرّب زر البخار، ثم انظر إلى الزجاج قبل أن يصفو. ويمكنك مسحه بإصبعك."],
  tips: [["far", () => true, "العمود البعيد يميل المنصة ضعف القريب"], ["way", (st) => st.pipes.some((p) => p[2]), "الصمام ذو السهم يمرّر الزيت في اتجاه واحد"], ["level", (st) => st.level, "حلقات ممسوحة، والمصباح لا يشتعل إلا والمنصة مستوية"]],
  why: { level: "المنصة مستوية، فلا يجري الزيت", way: "هذا الصمام يمرّر في اتجاه سهمه فقط", empty: "العمود المرتفع فارغ", full: "العمود المنخفض ممتلئ", red: "المؤشر على الخط الأحمر" },
  peek: (on) => on ? "المعاينة تعمل: المس الصمام لترى أين يقف الزيت، ثم المسه ليفتح" : "أُطفئت المعاينة",
  hint: (weight, n) => weight ? `ادفع المقبض إلى المكان المضيء، ويبقى ${n}` : `افتح الصمام المضيء، ويبقى ${n}`
};

// ../../../tmp/mind-release/games/heart/sound.js
var sound_default = {
  valve() {
    this.air(1500, 2600, 0.16, 0, 0.09, 7);
    this.tone(310, 430, 0.13, 0, "triangle", 0.07);
    this.tone(150, 110, 0.08, 0.1, "triangle", 0.22);
  },
  glug(f = 0) {
    const v = 190 + f * 330;
    this.tone(v, v * 1.5, 0.085, 0, "sine", 0.2);
    this.tone(v * 0.62, v * 0.9, 0.11, 0.02, "sine", 0.12);
    this.air(500 + f * 500, 900 + f * 700, 0.06, 0.01, 0.05, 3);
  },
  suck() {
    this.air(700, 260, 0.22, 0, 0.16, 2);
    this.tone(240, 120, 0.14, 0.02, "sine", 0.12);
  },
  clack() {
    this.tone(118, 74, 0.16, 0, "triangle", 0.4);
    this.air(2400, 900, 0.05, 0, 0.3);
    this.tone(1480, 1400, 0.3, 0.01, "sine", 0.045);
    this.tone(2210, 2130, 0.22, 0.01, "sine", 0.03);
  },
  bell() {
    for (const t of [0, 0.26, 0.7, 0.96]) {
      this.tone(1318, 1310, 0.7, t, "sine", 0.11);
      this.tone(2640, 2620, 0.4, t, "sine", 0.05);
      this.tone(3950, 3900, 0.16, t, "sine", 0.025);
      this.air(4200, 3e3, 0.02, t, 0.1);
    }
  },
  steam() {
    this.air(5200, 2400, 0.7, 0, 0.2, 0.7);
    this.air(1500, 700, 0.5, 0.02, 0.08, 0.6);
  },
  radio(m, end) {
    this.air(2300, 1500, end, 0, 0.045, 0.4);
    this.air(900, 1300, end * 0.8, 0.1, 0.03, 2);
    for (const [p, q] of m) {
      this.tone(690, 690, q - p, p, "sine", 0.13);
      this.tone(1380, 1378, q - p, p, "sine", 0.02);
    }
  },
  rust() {
    this.tone(540, 760, 0.34, 0.02, "sawtooth", 0.022);
    this.tone(548, 742, 0.34, 0.02, "sine", 0.05);
    this.air(1900, 2700, 0.36, 0, 0.08, 5);
    this.tone(90, 70, 0.2, 0.3, "triangle", 0.3);
  },
  squeak() {
    this.tone(980 + self.door.rnd() * 260, 1300, 0.07, 0, "sine", 0.035);
    this.air(3200, 2400, 0.06, 0, 0.05, 3);
  },
  cog() {
    this.tone(150, 74, 0.13, 0, "triangle", 0.46);
    this.air(1100, 380, 0.07, 0, 0.26);
    this.tone(860, 820, 0.12, 8e-3, "sine", 0.035);
  },
  latch() {
    this.tone(96, 58, 0.22, 0.02, "triangle", 0.42);
    this.air(700, 220, 0.14, 0.02, 0.26);
    this.tone(860, 830, 0.22, 0.03, "sine", 0.035);
  },
  tick() {
    this.tone(1850, 1500, 0.03, 0, "triangle", 0.1);
    this.air(4200, 2600, 0.025, 0, 0.14);
  },
  creak(v = 1) {
    this.tone(92, 121, 0.34, 0, "sawtooth", 0.02 * v + 8e-3);
    this.air(420, 760, 0.32, 0, 0.05 * v, 6);
  },
  step() {
    this.tone(74, 46, 0.16, 0, "sine", 0.3);
    this.air(260, 120, 0.1, 0, 0.1);
  },
  thunder() {
    this.air(120, 52, 1.9, 0.25, 0.2, 0.5);
    this.air(300, 80, 0.8, 0.2, 0.06, 0.5);
  },
  gears() {
    for (let i = 0; i < 9; i++) {
      this.air(1300 - i * 40, 600, 0.05, i * 0.13, 0.12);
      this.tone(150 + i * 9, 110 + i * 7, 0.06, i * 0.13, "triangle", 0.13);
    }
    [262, 330, 392, 523].forEach((f, i) => this.tone(f, f, 1.5, 0.5 + i * 0.16, "sine", 0.1));
  },
  horn() {
    for (const [f, v] of [[98, 0.2], [147, 0.12], [196, 0.06]]) {
      this.tone(f, f * 0.985, 1.5, 0, "triangle", v);
      this.tone(f * 0.985, f * 0.93, 0.5, 1.42, "triangle", v * 0.7);
    }
  }
};

// ../../../tmp/mind-release/games/heart/main.js
start({ stages: stages_default, text: text_default, sound: sound_default, look: () => Promise.resolve().then(() => (init_look_modern(), look_modern_exports)) });
