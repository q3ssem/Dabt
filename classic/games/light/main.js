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

// ../../../tmp/mind-release/games/light/rules.js
function trace(st, on) {
  const kind = /* @__PURE__ */ new Map();
  st.walls.forEach((p) => kind.set(p, "x"));
  st.src.forEach((s) => kind.set(s[0], "x"));
  st.mir.forEach((m, i) => kind.set(m[0], i));
  const hit = new Uint8Array(W * H), seg = new Uint8Array(W * H * 4);
  for (const [c, d0, col] of st.src) {
    const todo = [[c, d0]];
    while (todo.length) {
      let [p, d] = todo.pop();
      for (; ; ) {
        if (seg[p * 4 + d] & col) break;
        seg[p * 4 + d] |= col;
        const x = p % W + DX[d], y = (p / W | 0) + DY[d];
        if (x < 0 || y < 0 || x >= W || y >= H) break;
        p = y * W + x;
        hit[p] |= col;
        const k = kind.get(p);
        if (k === "x") break;
        if (k !== void 0) {
          const r = (on[k] ? BACK : SLASH)[d];
          if (st.mir[k][1]) todo.push([p, d]);
          d = r;
        }
      }
    }
  }
  return { hit, seg, won: st.lamps.every(([p, c]) => hit[p] === c) };
}
function reach(st, on) {
  const kind = /* @__PURE__ */ new Map();
  st.walls.forEach((p) => kind.set(p, "x"));
  st.src.forEach((s) => kind.set(s[0], "x"));
  st.mir.forEach((m, i) => kind.set(m[0], i));
  const far = new Uint16Array(W * H * 4).fill(999);
  for (const [c, d0] of st.src) {
    const todo = [[c, d0, 0]];
    while (todo.length) {
      let [p, d, n] = todo.shift();
      for (; ; ) {
        const e = p * 4 + d;
        if (far[e] <= n) break;
        far[e] = n++;
        const x = p % W + DX[d], y = (p / W | 0) + DY[d];
        if (x < 0 || y < 0 || x >= W || y >= H) break;
        p = y * W + x;
        const k = kind.get(p);
        if (k === "x") break;
        if (k !== void 0) {
          const r = (on[k] ? BACK : SLASH)[d];
          if (st.mir[k][1]) todo.push([p, d, n]);
          d = r;
        }
      }
    }
  }
  return far;
}
var W, H, DX, DY, SLASH, BACK;
var init_rules = __esm({
  "../../../tmp/mind-release/games/light/rules.js"() {
    W = 7;
    H = 9;
    DX = [0, 1, 0, -1];
    DY = [-1, 0, 1, 0];
    SLASH = [1, 0, 3, 2];
    BACK = [3, 2, 1, 0];
  }
});

// ../../../tmp/mind-release/games/light/parts.js
function lamp(g, c, n) {
  shade(g, 1);
  g.fillStyle = INK[n];
  g.beginPath();
  g.moveTo(-11, -17);
  g.lineTo(0, -28);
  g.lineTo(11, -17);
  g.closePath();
  g.fill();
  box(g, -20, -19, 40, 40, 12);
  g.fill();
  shade(g, 0);
  g.fillStyle = down(g, "#f3cf86", "#b27a34", 20);
  box(g, -17.5, -16.5, 35, 35, 10);
  g.fill();
  g.fillStyle = INK[n];
  disc(g, 13.6, 0, 1);
  g.fill();
  g.fillStyle = HUE[n][c];
  disc(g, 11.6, 0, 1);
  g.fill();
  g.fillStyle = "rgba(255,255,255,.75)";
  g.beginPath();
  g.ellipse(-3.6, -3.4, 4.6, 3, -0.6, 0, 7);
  g.fill();
}
function seat(g, n, half) {
  shade(g, 1);
  g.fillStyle = n ? "#294a61" : "#ffffff";
  disc(g, 21.5);
  g.fill();
  shade(g, 0);
  g.lineWidth = 2.2;
  g.strokeStyle = n ? "#55819b" : half ? "#7d93a1" : "#c9ad7a";
  if (half) g.setLineDash([6.4, 4.86]);
  disc(g, 20.4);
  g.stroke();
  g.setLineDash([]);
}
function mirror(g, n, half) {
  g.save();
  g.rotate(-Math.PI / 4);
  shade(g, 1);
  g.fillStyle = INK[n];
  if (!half) {
    box(g, -27, -5.6, 54, 11.2, 5.6);
    g.fill();
    shade(g, 0);
    g.fillStyle = down(g, "#ffffff", n ? "#8fb9d2" : "#7fa9c2", 4);
    box(g, -24.6, -3.2, 49.2, 6.4, 3.2);
    g.fill();
  } else {
    for (const x of [-27, -8, 11]) {
      box(g, x, -5.6, 16, 11.2, 4);
      g.fill();
    }
    shade(g, 0);
    g.fillStyle = down(g, "#ffffff", n ? "#8fb9d2" : "#7fa9c2", 4);
    for (const x of [-24.6, -5.6, 13.4]) {
      box(g, x, -3.2, 11.2, 6.4, 2.2);
      g.fill();
    }
  }
  g.restore();
}
function crystal(g, c, on, n) {
  const col = HUE[n][c], edge = n ? col : c === 7 ? DEEP[7] : col;
  shade(g, 1);
  g.fillStyle = n ? "#1b3548" : "#fffdf7";
  disc(g, 21.5);
  g.fill();
  shade(g, 0);
  g.lineWidth = on ? 3.4 : 2;
  g.strokeStyle = on ? edge : n ? "#48708a" : "#c9ad7a";
  disc(g, 20);
  g.stroke();
  hex(g, on ? 15.5 : 13);
  if (!on) {
    g.globalAlpha = c === 7 ? 1 : n ? 0.2 : 0.16;
    g.fillStyle = col;
    g.fill();
    g.globalAlpha = 1;
    g.lineWidth = 4;
    g.lineJoin = "round";
    g.strokeStyle = c === 7 && !n ? DEEP[7] : col;
    g.stroke();
    return;
  }
  g.fillStyle = col;
  g.fill();
  g.save();
  g.clip();
  for (let i = 0; i < 6; i++) {
    g.fillStyle = i < 1 || i > 4 ? "rgba(255,255,255,.38)" : i === 2 || i === 3 ? "rgba(30,10,30,.2)" : "rgba(255,255,255,.1)";
    g.beginPath();
    g.moveTo(0, 0);
    for (const k of [i, i + 1]) g.lineTo(Math.sin(k * Math.PI / 3) * 17, -Math.cos(k * Math.PI / 3) * 17);
    g.fill();
  }
  g.restore();
  g.fillStyle = "rgba(255,255,255,.88)";
  hex(g, 6.4);
  g.fill();
  g.lineWidth = 2;
  g.lineJoin = "round";
  g.strokeStyle = n ? INK[1] : DEEP[c];
  hex(g, 15.5);
  g.stroke();
}
function block(g, n) {
  shade(g, 1);
  g.fillStyle = n ? "#0d2231" : "#8d7752";
  box(g, -20, -19, 40, 40, 9);
  g.fill();
  shade(g, 0);
  g.fillStyle = n ? "#35536a" : "#c5ae82";
  box(g, -20, -20, 40, 36, 9);
  g.fill();
  g.fillStyle = n ? "#446680" : "#dcc99f";
  box(g, -16, -16.5, 32, 28, 6);
  g.fill();
}
function piece(g, k, n) {
  const c = +k[1];
  if (k === "seat" || k === "half") seat(g, n, k === "half");
  else if (k === "mir" || k === "cut") mirror(g, n, k === "cut");
  else if (k === "w") block(g, n);
  else if (k[0] === "s") lamp(g, c, n);
  else crystal(g, c, k[2] === "1", n);
}
function sheet(c, n, stones) {
  c.width = COLS * S * 3;
  c.height = Math.ceil(NAMES.length / COLS) * S * 3;
  const g = c.getContext("2d");
  for (const k of NAMES) {
    const m = MAP[k];
    g.save();
    g.translate(m[0] + S * 1.5, m[1] + S * 1.5);
    g.scale(3, 3);
    const at = PAINTED.indexOf(k);
    if (!stones || at < 3) piece(g, k, n);
    else shade(g, 1);
    if (stones && at >= 0) g.drawImage(stones, at * 174, 0, 174, 174, -29, -29, 58, 58);
    g.restore();
  }
  return c;
}
var HUE, DEEP, INK, S, COLS, NAMES, MAP, box, disc, hex, shade, down, PAINTED;
var init_parts = __esm({
  "../../../tmp/mind-release/games/light/parts.js"() {
    HUE = [{ 1: "#e5382c", 2: "#f4ad00", 4: "#1c72e8", 3: "#f36c10", 5: "#9a3dd8", 6: "#1ba24c", 7: "#ffffff" }, { 1: "#ff5444", 2: "#ffc63a", 4: "#3f93ff", 3: "#ff9238", 5: "#c97bfa", 6: "#55d873", 7: "#fff8e2" }];
    DEEP = { 1: "#9c1a14", 2: "#a96900", 4: "#0c469c", 3: "#a63d00", 5: "#5f1f93", 6: "#0a662c", 7: "#5a6873" };
    INK = ["#4b3324", "#06121c"];
    S = 58;
    COLS = 8;
    NAMES = ["s1", "s2", "s4", "seat", "half", "mir", "cut", "w", ...[1, 2, 4, 3, 5, 6, 7].flatMap((c) => [`l${c}0`, `l${c}1`])];
    MAP = Object.fromEntries(NAMES.map((n, i) => [n, [i % COLS * S * 3, (i / COLS | 0) * S * 3, S * 3, S * 3]]));
    box = (g, x, y, w, h, r) => {
      g.beginPath();
      g.roundRect(x, y, w, h, r);
    };
    disc = (g, r, x = 0, y = 0) => {
      g.beginPath();
      g.arc(x, y, r, 0, 7);
    };
    hex = (g, r) => {
      g.beginPath();
      for (let i = 0; i < 6; i++) g.lineTo(Math.sin(i * Math.PI / 3) * r, -Math.cos(i * Math.PI / 3) * r);
      g.closePath();
    };
    shade = (g, on) => {
      g.shadowColor = on ? "rgba(40,22,8,.34)" : "transparent";
      g.shadowBlur = on ? 9 : 0;
      g.shadowOffsetY = on ? 6 : 0;
    };
    down = (g, a, b, h) => {
      const v = g.createLinearGradient(0, -h, 0, h);
      v.addColorStop(0, a);
      v.addColorStop(1, b);
      return v;
    };
    PAINTED = ["s1", "s2", "s4", "l11", "l21", "l41", "l31", "l51", "l61", "l71"];
  }
});

// ../../../tmp/mind-release/games/light/look-modern.js
var look_modern_exports = {};
__export(look_modern_exports, {
  default: () => look_modern_default
});
import { settle } from "../../engines/coast/1/motion.js";
import { scenery } from "../../engines/coast/1/scenery.js";
import { load, sheetOf, ART_X, ART_W } from "../../engines/coast/1/base.js";
import { fit, dot, soft } from "../../engines/coast/1/mini.js";
import { slab } from "../../engines/coast/1/slab.js";
function mini(g, S2, n) {
  fit(g, 7, 9);
  g.lineWidth = 0.17;
  g.lineCap = "round";
  S2.mir.forEach(([p], i) => {
    const x = p % 7 + 0.5, y = (p / 7 | 0) + 0.5, s = S2.init[i] ? 1 : -1;
    g.strokeStyle = n ? "#9fc4c9" : "#7a6240";
    g.beginPath();
    g.moveTo(x - 0.32, y - 0.32 * s);
    g.lineTo(x + 0.32, y + 0.32 * s);
    g.stroke();
  });
  S2.walls.forEach((p) => dot(g, p, 7, 0.3, soft(n)));
  S2.lamps.forEach(([p, k]) => dot(g, p, 7, 0.43, BEAM[k]));
  S2.src.forEach(([p, , k]) => {
    g.fillStyle = BEAM[k];
    g.fillRect(p % 7 + 0.1, (p / 7 | 0) + 0.1, 0.8, 0.8);
  });
}
var C, X, Y, NOTE, MS, BEAM, shore, look_modern_default;
var init_look_modern = __esm({
  "../../../tmp/mind-release/games/light/look-modern.js"() {
    init_rules();
    init_parts();
    C = 58;
    X = 12;
    Y = 148;
    NOTE = { 1: 0, 2: 2, 4: 4, 3: 1, 5: 3, 6: 5, 7: 6 };
    MS = 17;
    BEAM = { ...HUE[0], 7: "#8d9aa3" };
    shore = scenery({ sea: true });
    look_modern_default = {
      low: "dark",
      packKey: (S2, n) => n ? "n" : "d",
      warm: shore.warm,
      async pack(S2, n) {
        const [p, stones] = await Promise.all([shore.pack(S2, n), load("art/stones.webp")]), c = sheetOf(p.bg.width, p.bg.height), g = c.getContext("2d"), q = p.bg.width / ART_W, set = sheet(sheetOf(1, 1), +n, stones);
        g.drawImage(p.bg, 0, 0);
        g.setTransform(q, 0, 0, q, -ART_X * q, 0);
        slab(g, +n, X, Y, C, W, H);
        return { ...p, bg: c, sheet: set, dim: set, map: MAP };
      },
      mini,
      create(b, st, api) {
        const N = api.night, HUE2 = HUE[+N];
        let on, log, t, glow = null, old, was = [], far, near, at = 0, turn = {}, lit = /* @__PURE__ */ new Map();
        const cx = (p) => X + (p % W + 0.5) * C, cy = (p) => Y + ((p / W | 0) + 0.5) * C, ang = st.mir.map(() => 0);
        const calc = () => {
          t = trace(st, on);
          far = reach(st, on);
          near = 999;
          for (let e = 0; e < far.length; e++) if (t.seg[e] && (!old || !old[e]) && far[e] < near) near = far[e];
        };
        const start2 = () => {
          on = st.init.slice();
          log = [];
          old = null;
          was = [];
          turn = {};
          glow = null;
          at = performance.now();
          on.forEach((v, i) => ang[i] = v);
          calc();
          lit = new Map(st.lamps.filter(([p, c]) => t.hit[p] === c).map(([p]) => [p, 0]));
        };
        start2();
        const face = (i, now) => {
          const m = turn[i];
          return m ? m.from + (ang[i] - m.from) * settle((now - m.t) / 1e3, 2.9, 0.36) : ang[i];
        };
        const when = (p) => {
          let n = 999;
          for (let d = 0; d < 4; d++) {
            const u = p % W - DX[d], v = (p / W | 0) - DY[d];
            if (u < 0 || v < 0 || u >= W || v >= H) continue;
            const e = (v * W + u) * 4 + d;
            if (t.seg[e] && far[e] < n) n = far[e];
          }
          return n > 900 ? 0 : 70 + Math.max(0, n + 1 - near) * MS;
        };
        function flip(i, quiet, back) {
          const now = performance.now();
          turn[i] = { from: face(i, now), t: now };
          ang[i] += back ? -1 : 1;
          on[i] ^= 1;
          old = t.seg;
          was = t.hit;
          at = now;
          calc();
          b.wake();
          const kept = lit;
          lit = /* @__PURE__ */ new Map();
          for (const [p, c] of st.lamps) if (t.hit[p] === c) {
            const w = kept.has(p) ? 0 : when(p);
            lit.set(p, kept.has(p) ? kept.get(p) : now + w);
            if (!kept.has(p)) setTimeout(() => {
              if (lit.has(p)) {
                api.snd.chime(NOTE[c]);
                b.burst(cx(p), cy(p), 12, { v: 95, r: 3, life: 0.7, star: 1, col: [HUE2[c], "#fff"] });
                b.wave(cx(p), cy(p), 16, 44, { col: HUE2[c] });
              }
            }, api.calm ? 0 : w);
          }
          if (!quiet) {
            api.snd.glass();
            api.snd.air(900, 1500, 0.1, 0, 0.08, 3);
            api.buzz(6);
            api.moves(log.length);
          }
          if (t.won) api.win(api.calm ? 420 : Math.max(620, ...st.lamps.map(([p]) => when(p) + 420)));
        }
        return {
          idle: true,
          par: st.sol.filter((v, i) => v !== st.init[i]).length,
          moves: () => log.length,
          reset: start2,
          state: () => ({ on, log }),
          load(s) {
            on = s.on;
            log = s.log;
            on.forEach((v, i) => ang[i] = v);
            old = null;
            calc();
            lit = new Map(st.lamps.filter(([p, c]) => t.hit[p] === c).map(([p]) => [p, 0]));
          },
          teach: () => {
            const i = on.findIndex((v, i2) => v !== st.sol[i2]);
            return [[cx(st.mir[i][0]), cy(st.mir[i][0])]];
          },
          down(x, y) {
            const c = Math.floor((x - X) / C), r = Math.floor((y - Y) / C);
            if (c < 0 || r < 0 || c >= W || r >= H) return;
            const i = st.mir.findIndex((m) => m[0] === r * W + c);
            if (i < 0 || api.busy()) return;
            log.push(i);
            glow = null;
            flip(i);
          },
          undo() {
            if (log.length) flip(log.pop(), false, true);
          },
          hint() {
            const i = on.findIndex((v, i2) => v !== st.sol[i2]);
            if (i < 0) return;
            glow = { p: st.mir[i][0], t: performance.now() };
            api.say(api.word("turnThis"));
            b.wake();
          },
          solution: () => st.sol.flatMap((v, i) => v !== st.init[i] ? [() => {
            log.push(i);
            flip(i);
          }] : []),
          pace: 420,
          draw(g, now) {
            const e = api.calm ? 1e6 : now - at;
            let live = e < 1400;
            st.mir.forEach(([p, half]) => b.put(half ? "half" : "seat", cx(p), cy(p)));
            const rays = [], laid = /* @__PURE__ */ new Set(), ray = (p, d, c0, part, a) => {
              const x = p % W + DX[d], y = (p / W | 0) + DY[d], out = x < 0 || y < 0 || x >= W || y >= H, q = y * W + x, stop = !out && (st.walls.includes(q) || st.src.some((s) => s[0] === q)), l = (out ? 0.5 : stop ? 0.66 : 1) * part * C, c = c0 | (out ? 0 : t.seg[q * 4 + (d ^ 2)]), one = Math.min(p, q) * 4 + (d & 1);
              if (!out && part === 1 && a === 1) {
                if (laid.has(one)) return;
                laid.add(one);
              }
              rays.push([cx(p), cy(p), cx(p) + DX[d] * l, cy(p) + DY[d] * l, c, a, far[p * 4 + d]]);
            };
            for (let s = 0; s < W * H * 4; s++) {
              const c = t.seg[s], o = old?.[s] || 0;
              if (c && c === o) ray(s >> 2, s & 3, c, 1, 1);
              else {
                if (o && e < 170) ray(s >> 2, s & 3, o, 1, 1 - e / 170);
                if (c) {
                  const k = old ? (e - 70 - (far[s] - near) * MS) / MS : 1;
                  if (k > 0) ray(s >> 2, s & 3, c, Math.min(1, k), 1);
                }
              }
            }
            const lay = (w, a, col) => {
              g.lineWidth = w;
              for (const r of rays) {
                g.globalAlpha = a * r[5];
                g.strokeStyle = typeof col === "string" ? col : col[r[4]];
                g.beginPath();
                g.moveTo(r[0], r[1]);
                g.lineTo(r[2], r[3]);
                g.stroke();
              }
            };
            g.lineCap = "butt";
            if (N) {
              g.globalCompositeOperation = "lighter";
              lay(17, 0.13, HUE2);
              lay(8.5, 0.42, HUE2);
              lay(4.4, 0.95, HUE2);
              g.globalCompositeOperation = "source-over";
              lay(1.5, 0.85, "#fff");
            } else {
              lay(17, 0.14, BEAM);
              lay(8.4, 1, DEEP);
              lay(5.8, 1, HUE2);
              lay(1.8, 0.62, "#fff");
            }
            if (!api.calm) {
              g.lineWidth = 3;
              g.strokeStyle = "#fff";
              g.setLineDash([10, 106]);
              for (const r of rays) {
                g.globalAlpha = 0.85 * r[5];
                g.lineDashOffset = r[6] * C - now * 0.075;
                g.beginPath();
                g.moveTo(r[0], r[1]);
                g.lineTo(r[2], r[3]);
                g.stroke();
              }
              g.setLineDash([]);
              g.lineDashOffset = 0;
            }
            g.globalAlpha = 1;
            st.walls.forEach((p) => b.put("w", cx(p), cy(p)));
            st.src.forEach(([p, d, c]) => b.put("s" + c, cx(p), cy(p), { r: d * Math.PI / 2 }));
            st.lamps.forEach(([p, c]) => {
              const ok = lit.has(p) && now >= lit.get(p), q = ok ? (now - lit.get(p)) / 1e3 : 0, pop = ok && lit.get(p) ? 1 + 0.2 * Math.max(0, 1 - q * 2.4) * Math.cos(q * 15) : 1, x = cx(p), y = cy(p);
              if (ok) {
                const z = 34 * pop + Math.sin(now / 520 + p) * 1.6, r = g.createRadialGradient(x, y, 14, x, y, z);
                r.addColorStop(0, BEAM[c] + (N ? "b0" : "80"));
                r.addColorStop(1, BEAM[c] + "00");
                g.fillStyle = r;
                g.beginPath();
                g.arc(x, y, z, 0, 7);
                g.fill();
              }
              b.put(`l${c}${ok ? 1 : 0}`, x, y, { s: pop });
              if (ok) return;
              const got = e > when(p) ? t.hit[p] : was[p] || 0, extra = got & ~c, need = [1, 2, 4].filter((k) => c & k), L = need.length > 1 || extra ? [...need, ...[1, 2, 4].filter((k) => extra & k)] : [];
              L.forEach((k, i) => {
                const u = x + (i - (L.length - 1) / 2) * 13, v = y + 20.5, bad = extra & k;
                g.fillStyle = N ? "#0b1b27" : "#fffdf7";
                g.beginPath();
                g.arc(u, v, 6.6, 0, 7);
                g.fill();
                g.fillStyle = g.strokeStyle = HUE2[k];
                g.beginPath();
                g.arc(u, v, got & k ? 5 : 4, 0, 7);
                g.lineWidth = 2.2;
                got & k ? g.fill() : g.stroke();
                if (bad) {
                  g.strokeStyle = N ? "#0b1b27" : "#3a1c10";
                  g.lineWidth = 2.6;
                  g.lineCap = "round";
                  g.beginPath();
                  g.moveTo(u - 5, v + 5);
                  g.lineTo(u + 5, v - 5);
                  g.stroke();
                }
              });
            });
            st.mir.forEach(([p, half], i) => {
              const q = turn[i] ? (now - turn[i].t) / 1e3 : 9;
              b.put(half ? "cut" : "mir", cx(p), cy(p), { r: (api.calm ? ang[i] : face(i, now)) * Math.PI / 2, s: q < 0.3 && !api.calm ? 1 + 0.1 * Math.sin(q / 0.3 * Math.PI) : 1 });
            });
            if (glow) {
              if (api.pulse(g, cx(glow.p), cy(glow.p), 27, now - glow.t)) live = true;
              else glow = null;
            }
            return live;
          }
        };
      }
    };
  }
});

// ../../../tmp/mind-release/games/light/main.js
import { start } from "../../engines/coast/1/shell.js";

// ../../../tmp/mind-release/games/light/stages.js
var stages_default = [
  { "w": 7, "h": 9, "n": 17, "paths": 18645, "near": 1333, "src": [[18, 0, 1], [58, 0, 2], [2, 2, 4]], "walls": [43, 60, 1], "mir": [[21, 0], [38, 1], [23, 0], [46, 0], [48, 0], [26, 0], [4, 0], [49, 0], [45, 0], [9, 1], [54, 0], [3, 0], [24, 1], [36, 0], [39, 0], [10, 1], [13, 0]], "lamps": [[30, 6], [44, 6], [34, 4], [47, 6], [8, 7], [11, 5]], "sol": [0, 0, 1, 1, 0, 1, 1, 1, 1, 1, 0, 0, 0, 1, 1, 0, 1], "init": [1, 1, 1, 0, 1, 1, 1, 0, 0, 1, 1, 1, 0, 0, 1, 1, 1] },
  { "w": 7, "h": 9, "n": 18, "paths": 18564, "near": 1782, "src": [[21, 0, 1], [62, 3, 2], [10, 1, 4]], "walls": [9, 6, 58], "mir": [[24, 0], [13, 0], [16, 0], [48, 0], [14, 1], [50, 0], [30, 1], [45, 1], [37, 0], [19, 0], [43, 0], [49, 0], [59, 0], [61, 1], [38, 0], [28, 0], [22, 0], [41, 1]], "lamps": [[8, 5], [47, 6], [18, 2], [20, 6], [0, 1], [12, 6]], "sol": [1, 1, 1, 0, 0, 0, 1, 0, 1, 1, 0, 1, 1, 1, 0, 0, 1, 0], "init": [0, 0, 0, 1, 0, 0, 0, 1, 1, 0, 0, 0, 1, 1, 1, 1, 1, 0] },
  { "w": 7, "h": 9, "n": 19, "paths": 22156, "near": 2046, "src": [[34, 3, 1], [7, 1, 2], [27, 3, 4]], "walls": [16, 59, 0], "mir": [[18, 0], [54, 0], [49, 1], [20, 0], [28, 1], [10, 1], [40, 0], [12, 0], [21, 0], [36, 0], [56, 0], [45, 0], [33, 1], [44, 0], [6, 0], [37, 0], [11, 1], [30, 0], [57, 0]], "lamps": [[19, 3], [29, 4], [3, 2], [35, 6], [23, 5], [32, 1]], "sol": [1, 0, 0, 0, 1, 1, 1, 0, 0, 1, 1, 0, 1, 1, 1, 0, 1, 1, 0], "init": [0, 1, 1, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 1, 0, 0, 1, 0, 1] },
  { "w": 7, "h": 9, "n": 18, "paths": 40236, "near": 1516, "src": [[28, 1, 1], [0, 1, 2], [6, 2, 4]], "walls": [61, 9, 62], "mir": [[23, 0], [11, 1], [25, 0], [52, 0], [40, 0], [53, 1], [10, 0], [59, 0], [58, 0], [33, 0], [19, 0], [16, 0], [5, 0], [30, 1], [38, 0], [55, 0], [26, 0], [13, 1]], "lamps": [[2, 2], [49, 1], [29, 5], [41, 5], [27, 5], [47, 6]], "sol": [1, 1, 0, 1, 1, 1, 0, 0, 1, 0, 0, 0, 1, 1, 1, 0, 1, 0], "init": [1, 0, 1, 1, 1, 1, 1, 0, 1, 1, 1, 1, 0, 1, 0, 0, 1, 1] },
  { "w": 7, "h": 9, "n": 19, "paths": 89569, "near": 272, "src": [[16, 2, 1], [36, 2, 2], [32, 3, 4]], "walls": [10, 62], "mir": [[31, 0], [28, 0], [47, 0], [23, 1], [52, 0], [26, 0], [42, 0], [17, 0], [25, 1], [49, 1], [24, 1], [18, 0], [51, 0], [56, 0], [50, 0], [21, 0], [44, 1], [59, 0], [55, 0]], "lamps": [[41, 5], [12, 6], [0, 5], [14, 5], [6, 5], [27, 5], [58, 7]], "sol": [1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 1, 1, 1, 0, 1, 0, 0, 0], "init": [1, 0, 0, 0, 1, 1, 1, 1, 0, 1, 0, 0, 1, 0, 1, 1, 0, 1, 0] },
  { "w": 7, "h": 9, "n": 21, "paths": 100777, "near": 3363, "src": [[34, 2, 1], [5, 2, 2], [1, 1, 4]], "walls": [20, 7], "mir": [[47, 0], [3, 0], [43, 1], [52, 0], [10, 0], [12, 1], [2, 1], [15, 1], [14, 0], [21, 0], [31, 0], [37, 0], [42, 0], [18, 0], [32, 1], [35, 0], [8, 0], [48, 1], [61, 0], [55, 0], [53, 0]], "lamps": [[11, 6], [36, 6], [23, 6], [40, 6], [17, 6], [60, 3], [44, 6]], "sol": [0, 1, 1, 1, 0, 1, 0, 0, 0, 1, 0, 0, 1, 1, 0, 0, 0, 0, 0, 1, 1], "init": [0, 1, 0, 0, 1, 1, 1, 0, 1, 0, 0, 0, 1, 1, 1, 0, 1, 1, 0, 0, 0] },
  { "w": 7, "h": 9, "n": 21, "paths": 129883, "near": 2188, "src": [[49, 0, 1], [38, 0, 2], [41, 3, 4]], "walls": [54, 12], "mir": [[15, 1], [23, 0], [6, 0], [60, 0], [17, 1], [57, 0], [46, 0], [33, 0], [19, 0], [22, 1], [58, 1], [1, 0], [47, 0], [40, 0], [34, 0], [9, 0], [39, 0], [29, 1], [11, 0], [21, 0], [3, 1]], "lamps": [[62, 2], [36, 6], [50, 6], [27, 6], [13, 6], [44, 6], [28, 7]], "sol": [0, 0, 1, 1, 1, 1, 0, 0, 1, 1, 0, 1, 0, 1, 0, 0, 1, 0, 1, 1, 0], "init": [1, 1, 0, 0, 0, 1, 1, 1, 1, 0, 1, 0, 0, 1, 0, 0, 0, 0, 1, 1, 1] },
  { "w": 7, "h": 9, "n": 20, "paths": 81445, "near": 6120, "src": [[6, 3, 1], [61, 0, 2], [42, 1, 4]], "walls": [29, 34], "mir": [[35, 0], [5, 0], [51, 0], [9, 0], [40, 0], [21, 1], [4, 0], [10, 1], [22, 1], [31, 1], [53, 0], [16, 0], [15, 0], [30, 0], [3, 0], [19, 0], [45, 0], [24, 1], [2, 0], [7, 0]], "lamps": [[44, 6], [28, 6], [36, 6], [14, 6], [47, 6], [38, 6], [0, 7]], "sol": [1, 0, 1, 1, 1, 0, 1, 1, 1, 1, 0, 1, 1, 0, 0, 0, 0, 0, 1, 1], "init": [1, 0, 0, 0, 1, 0, 0, 0, 1, 1, 1, 0, 1, 1, 1, 0, 0, 1, 1, 0] },
  { "w": 7, "h": 9, "n": 20, "paths": 156066, "near": 2841, "src": [[17, 2, 1], [9, 2, 2], [1, 1, 4]], "walls": [15, 20], "mir": [[45, 0], [12, 0], [23, 1], [43, 0], [24, 0], [59, 0], [35, 0], [55, 0], [54, 1], [25, 0], [48, 1], [50, 1], [44, 0], [11, 0], [36, 1], [22, 0], [41, 0], [58, 0], [51, 1], [49, 0]], "lamps": [[2, 4], [38, 3], [5, 7], [34, 2], [18, 3], [47, 3], [61, 3]], "sol": [1, 0, 1, 0, 0, 0, 0, 0, 1, 0, 1, 1, 1, 0, 0, 0, 0, 1, 1, 1], "init": [0, 1, 1, 1, 1, 0, 1, 1, 0, 0, 0, 1, 0, 0, 1, 0, 0, 1, 1, 0] },
  { "w": 7, "h": 9, "n": 22, "paths": 330273, "near": 555, "src": [[20, 3, 1], [33, 2, 2], [6, 3, 4]], "walls": [41, 49], "mir": [[36, 0], [16, 1], [37, 0], [31, 1], [22, 0], [23, 0], [30, 0], [28, 0], [48, 0], [40, 1], [50, 0], [0, 0], [55, 0], [18, 1], [45, 1], [3, 1], [25, 0], [52, 0], [27, 0], [21, 1], [61, 0], [15, 0]], "lamps": [[17, 5], [2, 5], [34, 1], [58, 6], [14, 4], [54, 6], [46, 7], [56, 2]], "sol": [0, 1, 1, 1, 0, 0, 0, 1, 1, 0, 1, 0, 0, 0, 1, 0, 1, 0, 1, 0, 0, 0], "init": [1, 0, 0, 1, 1, 1, 1, 1, 1, 1, 0, 1, 0, 0, 1, 0, 1, 1, 1, 1, 0, 1] },
  { "w": 7, "h": 9, "n": 23, "paths": 345048, "near": 3001, "src": [[7, 1, 1], [41, 0, 2], [55, 3, 4]], "walls": [35], "mir": [[42, 0], [19, 1], [36, 0], [5, 0], [49, 0], [30, 1], [15, 0], [4, 0], [24, 0], [27, 0], [20, 0], [40, 0], [25, 0], [60, 0], [12, 0], [18, 1], [39, 0], [10, 1], [50, 1], [23, 0], [29, 1], [58, 1], [38, 0]], "lamps": [[59, 3], [48, 6], [13, 1], [53, 5], [11, 3], [26, 3], [9, 3], [34, 3]], "sol": [0, 1, 0, 1, 1, 0, 0, 0, 1, 1, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0], "init": [1, 0, 1, 1, 0, 1, 1, 0, 0, 1, 0, 0, 0, 0, 1, 0, 1, 0, 1, 1, 1, 0, 1] },
  { "w": 7, "h": 9, "n": 22, "paths": 235419, "near": 7334, "src": [[0, 1, 1], [33, 2, 2], [49, 1, 4]], "walls": [56, 59], "mir": [[35, 0], [29, 1], [41, 1], [13, 0], [43, 0], [62, 0], [46, 0], [10, 0], [1, 1], [22, 0], [19, 0], [11, 0], [47, 1], [61, 0], [48, 1], [28, 0], [31, 0], [24, 0], [4, 0], [27, 1], [26, 0], [52, 0]], "lamps": [[45, 6], [30, 6], [51, 6], [36, 6], [42, 2], [16, 3], [39, 6]], "sol": [1, 1, 1, 1, 0, 0, 1, 0, 0, 1, 1, 1, 0, 1, 1, 0, 1, 0, 1, 0, 1, 0], "init": [0, 0, 1, 1, 1, 0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 1, 0, 0] }
];

// ../../../tmp/mind-release/games/light/text.js
var text_default = {
  goal: "أوصل لكل بلورة لونها",
  unit: "نقلة",
  brief: "المس المرايا لتدور، وأوصل لكل بلورة لونها",
  first: "المس المرآة لتدور، ووجّه الضوء إلى البلورات",
  names: ["الفنار القديم", "باب الضوء", "ليلة الصيادين", "مرآة القبطان", "الزجاج الأزرق", "شعاع تائه", "ثلاثة ألوان", "عاصفة ضوء", "ليل المرسى", "متاهة المرايا", "بيت الكريستال", "آخر فنار"],
  help: ["المس أي مرآة فتدور. كل مرآة تعكس من وجهيها، فقد تخدم شعاعين معًا.", "المرآة المقطّعة تعكس نصف الضوء وتمرر نصفه.", "البلورة تحتاج لونها بالضبط. البرتقالي أحمر مع أصفر، والأخضر أصفر مع أزرق، والبنفسجي أحمر مع أزرق، والأبيض الألوان الثلاثة."],
  tips: [["half", (st) => st.mir.some((m) => m[1]), "المرآة المقطّعة تعكس نصف الضوء وتمرر نصفه"], ["mix", (st) => st.lamps.some(([, c]) => ![1, 2, 4].includes(c)), "بعض البلورات تحتاج لونين معًا: أصفر مع أزرق يعطي أخضر"]],
  turnThis: "هذه المرآة تحتاج دورة"
};

// ../../../tmp/mind-release/games/light/main.js
start({ stages: stages_default, text: text_default, look: () => Promise.resolve().then(() => (init_look_modern(), look_modern_exports)) });
