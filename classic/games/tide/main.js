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

// ../../../tmp/mind-release/games/tide/rules.js
function next(st, s, z) {
  const { p, t, got } = s, n = t + 1, all = (1 << st.pearls.length) - 1;
  if (z === TOP) {
    if (p >= W || got !== all) return null;
  } else if (z === LOW) {
    if (p !== LOW && (p < N - W || p >= N)) return null;
  } else {
    if (p === LOW ? z < N - W : p >= N || p !== z && Math.abs(p % W - z % W) + Math.abs((p / W | 0) - (z / W | 0)) !== 1) return null;
    if (!up(st, z, n)) return null;
  }
  const i = st.pearls.indexOf(z);
  return { p: z, t: n, got: i >= 0 ? got | 1 << i : got };
}
function route(st, s0) {
  const key = (s) => (s.p * 6 + s.t % 6) * 8 + s.got, from = /* @__PURE__ */ new Map([[key(s0), null]]), q = [s0];
  for (const s of q) {
    if (s.p === TOP) {
      const o = [];
      let k = s;
      while (k !== s0) {
        o.unshift(k.p);
        k = from.get(key(k));
      }
      return o;
    }
    for (const z of steps(s.p)) {
      const n = next(st, s, z);
      if (n && !from.has(key(n))) {
        from.set(key(n), s);
        q.push(n);
      }
    }
  }
  return null;
}
var W, H, N, LOW, TOP, up, steps;
var init_rules = __esm({
  "../../../tmp/mind-release/games/tide/rules.js"() {
    W = 5;
    H = 8;
    N = 40;
    LOW = 40;
    TOP = 41;
    up = (st, p, t) => p >= N || (st.tide[p] >> t % 6 & 1) === 1;
    steps = (p) => p === LOW ? [LOW, 35, 36, 37, 38, 39] : [p, ...p % W ? [p - 1] : [], ...p % W < W - 1 ? [p + 1] : [], p < W ? TOP : p - W, p >= N - W ? LOW : p + W];
  }
});

// ../../../tmp/mind-release/games/tide/parts.js
var PARTS;
var init_parts = __esm({
  "../../../tmp/mind-release/games/tide/parts.js"() {
    PARTS = { up0: [0, 0, 246, 234], low0: [250, 0, 246, 234], up1: [500, 0, 246, 234], low1: [750, 0, 246, 234], up2: [1e3, 0, 246, 234], low2: [0, 238, 246, 234], fix: [250, 238, 246, 234], crab: [500, 238, 192, 192], pearl: [696, 238, 120, 120] };
  }
});

// ../../../tmp/mind-release/games/tide/look-modern.js
var look_modern_exports = {};
__export(look_modern_exports, {
  default: () => look_modern_default
});
import { ease, settle, ring } from "../../engines/coast/1/motion.js";
import { scenery } from "../../engines/coast/1/scenery.js";
import { fit, dot, pool } from "../../engines/coast/1/mini.js";
function mini(g, S, n) {
  fit(g, 6, 9);
  g.translate(0.5, 0.5);
  pool(g, 5, 8, n);
  S.tide.forEach((m, p) => m && dot(g, p, 5, m & 1 ? 0.4 : 0.2, m === 63 ? "#b3704c" : n ? "#93a3a5" : "#a08a6c"));
  S.pearls.forEach((p) => {
    dot(g, p, 5, 0.3, "#c9857f");
    dot(g, p, 5, 0.17, "#fffaf0");
  });
}
var CX, CY, X, Y, look_modern_default;
var init_look_modern = __esm({
  "../../../tmp/mind-release/games/tide/look-modern.js"() {
    init_rules();
    init_parts();
    CX = 78;
    CY = 72;
    X = 20;
    Y = 132;
    look_modern_default = {
      low: "dark",
      packKey: (S, n) => n ? "n" : "d",
      ...scenery({ parts: PARTS, sea: true }),
      mini,
      create(b, st, api) {
        let s, log, hop, shake, glow, tick, fly, here = null;
        const cx = (p) => p === LOW ? s0x : p === TOP ? topx : X + (p % W + 0.5) * CX, cy = (p) => p === LOW ? 752 : p === TOP ? 92 : Y + ((p / W | 0) + 0.5) * CY;
        let s0x = 215, topx = 215;
        const start2 = () => {
          s = { p: LOW, t: 0, got: 0 };
          log = [];
          hop = shake = glow = tick = null;
          fly = [];
          s0x = topx = 215;
        };
        start2();
        const tray = (i) => [84 + i * 39, 82];
        const lag = (p) => api.calm ? 0 : (H - 1 - (p / W | 0)) * 34 + p % W * 9;
        function go(z) {
          const n = next(st, s, z), now = performance.now();
          glow = null;
          if (!n) {
            if (z !== s.p) {
              shake = { t: now, z };
              api.snd.splash();
              if (z === TOP) api.say(api.word("pearlsLeft"));
            } else {
              shake = { t: now, z };
              api.snd.no();
              api.say(api.word("sinking"));
            }
            b.wake();
            return;
          }
          const a = hop && here && now - hop.t < 290 && !api.calm ? here.slice() : [cx(s.p), cy(s.p)];
          if (z === LOW && s.p !== LOW) s0x = cx(s.p);
          if (z === TOP) topx = cx(s.p);
          const wait = z === s.p;
          log.push(s);
          hop = { a, t: now, wait, d: Math.sign(cx(z) - a[0]) };
          tick = { from: s.t, t: now };
          if (n.got !== s.got) {
            const i = Math.log2(n.got ^ s.got) | 0;
            fly.push({ i, x: cx(z), y: cy(z) - 3, t: now + (api.calm ? 0 : 250) });
            setTimeout(() => {
              if (s.got >> i & 1) {
                api.snd.pearl();
                b.burst(...tray(i), 10, { v: 80, r: 2.6, star: 1, life: 0.7, col: ["#fff", "#ffd9e4"] });
              }
            }, api.calm ? 0 : 760);
          }
          for (let p = 0; p < N; p++) {
            const m = st.tide[p];
            if (!m || m === 63) continue;
            const was = up(st, p, s.t), is = up(st, p, n.t);
            if (was !== is) b.wave(cx(p), cy(p), is ? 20 : 30, is ? 43 : 12, { flat: 0.84, wait: lag(p) / 1e3 + (is ? 0.05 : 0.12), life: 0.6, o: 0.7 });
          }
          s = n;
          api.snd.swell();
          if (!wait) {
            api.snd.hop();
            if (!api.calm) setTimeout(() => {
              if (s === n && z < N) b.wave(cx(z), cy(z) + 6, 24, 38, { flat: 0.8, life: 0.5 });
            }, 280);
          }
          api.buzz(5);
          api.moves(log.length);
          if (z === TOP) api.win(760);
          b.wake();
        }
        return {
          idle: true,
          par: st.par,
          moves: () => log.length,
          reset: start2,
          state: () => ({ s, log }),
          load(v) {
            s = v.s;
            log = v.log;
          },
          tool: { icon: "wait", label: api.word("wait"), run: () => {
            if (!api.busy()) go(s.p);
          } },
          teach() {
            const z = st.sol[0];
            return [[cx(z === LOW ? st.sol.find((q) => q !== LOW) : z), cy(z === LOW ? st.sol.find((q) => q !== LOW) : z)]];
          },
          down(x, y) {
            if (api.busy() || s.p === TOP) return;
            let z;
            if (y > Y + H * CY + 4) z = LOW;
            else if (y < Y - 4) z = TOP;
            else {
              const c = Math.floor((x - X) / CX), r = Math.floor((y - Y) / CY);
              if (c < 0 || c >= W || r < 0 || r >= H) return;
              z = r * W + c;
            }
            if (!steps(s.p).includes(z)) return;
            if (z < N && !st.tide[z]) {
              shake = { t: performance.now(), z };
              api.snd.splash();
              b.burst(cx(z), cy(z), 10, { dir: -1.57, arc: 1.6, v: 120, g: 260, r: 2.6, col: ["#fff", "#d8fbf4"] });
              return;
            }
            go(z);
          },
          undo() {
            if (log.length) {
              const was = s.t;
              s = log.pop();
              hop = null;
              fly = [];
              tick = { from: was, t: performance.now() };
              api.snd.swell();
              api.moves(log.length);
            }
          },
          hint() {
            const r = route(st, s);
            if (!r) {
              api.say(api.word("noWay"));
              api.flash("undo");
              return;
            }
            glow = { z: r[0], t: performance.now() };
            api.say(r[0] === s.p ? api.word("waitHere") : api.word("nextHere"));
            b.wake();
          },
          solution: () => st.sol.map((z) => () => go(z)),
          pace: 620,
          draw(g, now) {
            let live = false;
            const e0 = tick ? now - tick.t : 1e6;
            if (e0 < 1100) live = true;
            const sec = now / 1e3, can = api.busy() ? [] : steps(s.p).filter((z2) => z2 !== s.p && next(st, s, z2));
            if (e0 < 620 && !api.calm) {
              const k = e0 / 620, y2 = Y + H * CY + 10 - k * (H * CY + 30), a = Math.sin(k * Math.PI) * 0.5;
              g.lineCap = "round";
              for (const [d, w, o] of [[0, 7, 0.55], [13, 3, 0.4], [25, 2, 0.25]]) {
                g.strokeStyle = `rgba(238,255,250,${a * o})`;
                g.lineWidth = w;
                g.beginPath();
                for (let x2 = -10; x2 <= 440; x2 += 18) {
                  const v = y2 + d + Math.sin(x2 / 47 + d + k * 4) * 5 + Math.sin(x2 / 110) * 6;
                  x2 < 0 ? g.moveTo(x2, v) : g.lineTo(x2, v);
                }
                g.stroke();
              }
            }
            for (let p = 0; p < N; p++) {
              const m = st.tide[p];
              if (!m) continue;
              const x2 = cx(p), y2 = cy(p), lap = api.calm ? 0 : Math.sin(sec * 1.5 + p * 1.7);
              if (m === 63) b.put("fix", x2, y2);
              else {
                const is = up(st, p, s.t) ? 1 : 0, was = tick ? up(st, p, tick.from) ? 1 : 0 : is, q = Math.max(0, (e0 - lag(p)) / 1e3), f = api.calm ? 1 : is === was ? Math.min(1, q / 0.3) : is ? settle(q - 0.04, 1.9, 0.46) : ease((q - 0.06) / 0.34), k = was + (is - was) * f, a = Math.max(0, Math.min(1, k * 1.5)), v = (p * 7 + (p / W | 0)) % 3, soon = up(st, p, s.t + 1);
                if (k < 1) b.put("low" + v, x2, y2, { a: 0.58 * (1 - Math.min(1, k) * 0.7), s: 0.92 + lap * 0.012 });
                if (!is && soon) b.put("up" + v, x2, y2 + 5, { a: 0.3 * Math.min(1, f), s: 0.84 });
                if (a > 0) {
                  if (k > 0.9) {
                    g.strokeStyle = `rgba(240,255,250,${0.3 + lap * 0.14})`;
                    g.lineWidth = 2;
                    g.beginPath();
                    g.ellipse(x2, y2 + 3, 36.5 + lap * 1.6, 32 + lap * 1.4, 0, 0, 7);
                    g.stroke();
                  }
                  b.put("up" + v, x2, y2 + (1 - k) * 9, { a, s: 0.82 + 0.18 * k });
                }
                if (is && !soon) {
                  const t = Math.min(1, f);
                  g.globalAlpha = t;
                  g.fillStyle = "rgba(38,140,152,.42)";
                  g.beginPath();
                  g.ellipse(x2, y2 + 1 + lap * 1.5, 27 + lap, 23 + lap, 0, 0, 7);
                  g.fill();
                  g.globalAlpha = 1;
                }
                g.lineCap = "butt";
                for (let i2 = 0; i2 < 6; i2++) {
                  const u2 = i2 / 6 * Math.PI * 2 - Math.PI / 2, on2 = m >> i2 & 1;
                  g.strokeStyle = on2 ? "rgba(10,58,70,.7)" : "rgba(10,58,70,.3)";
                  g.lineWidth = on2 ? 6 : 3;
                  g.beginPath();
                  g.ellipse(x2, y2, 33.5, 31, 0, u2 - 0.4, u2 + 0.4);
                  g.stroke();
                  if (on2) {
                    g.strokeStyle = "#fff6da";
                    g.lineWidth = 3.4;
                    g.beginPath();
                    g.ellipse(x2, y2, 33.5, 31, 0, u2 - 0.365, u2 + 0.365);
                    g.stroke();
                  }
                }
                const step = tick && !api.calm ? tick.from + (s.t - tick.from) * Math.min(1, settle(e0 / 1e3, 2.6, 0.6)) : s.t, u = step / 6 * Math.PI * 2 - Math.PI / 2, on = m >> s.t % 6 & 1;
                g.fillStyle = "#0a3a46";
                g.beginPath();
                g.arc(x2 + Math.cos(u) * 33.5, y2 + Math.sin(u) * 31, 7, 0, 7);
                g.fill();
                g.fillStyle = on ? "#ffb52e" : "#7fd0d6";
                g.beginPath();
                g.arc(x2 + Math.cos(u) * 33.5, y2 + Math.sin(u) * 31, 4.8, 0, 7);
                g.fill();
              }
              const i = st.pearls.indexOf(p);
              if (i >= 0 && !(s.got >> i & 1)) {
                const a = up(st, p, s.t) ? 1 : 0.5;
                b.put("pearl", x2, y2 - 3, { lit: 1, s: 1.02, a });
                const t = (sec * 0.55 + i * 0.33) % 1;
                if (!api.calm && a === 1 && t < 0.3) {
                  const o = Math.sin(t / 0.3 * Math.PI), r = 6 * o;
                  g.fillStyle = `rgba(255,255,255,${o})`;
                  g.beginPath();
                  for (let j = 0; j < 8; j++) {
                    const q = j % 2 ? r * 0.28 : r, h = j * Math.PI / 4;
                    g.lineTo(x2 + 5 + Math.cos(h) * q, y2 - 9 + Math.sin(h) * q);
                  }
                  g.fill();
                }
              }
            }
            const puls = api.calm ? 0 : Math.sin(sec * 3.4);
            for (const z2 of can) {
              g.strokeStyle = "rgba(255,255,255,.95)";
              g.lineWidth = 2.6;
              g.beginPath();
              if (z2 < N) g.ellipse(cx(z2), cy(z2), 25 + puls, 22 + puls, 0, 0, 7);
              else g.ellipse(cx(s.p), cy(z2), 20 + puls, 12 + puls * 0.6, 0, 0, 7);
              g.stroke();
            }
            for (let i = 0; i < 3; i++) b.put("pearl", ...tray(i), { lit: 1, s: 0.86, a: s.got >> i & 1 && !fly.some((o) => o.i === i) ? 1 : 0.26 });
            let x = cx(s.p), y = cy(s.p) - 4, z = 0, sx = 1, sy = 1;
            if (hop) {
              const D = api.calm ? 1 : 290, e = now - hop.t, k = Math.min(1, e / D);
              live = true;
              if (k < 1) {
                const f = ease(k);
                x = hop.a[0] + (x - hop.a[0]) * f;
                y = hop.a[1] - 4 + (y + 4 - hop.a[1]) * f;
                z = Math.sin(k * Math.PI) * (hop.wait ? 8 : 27);
                const v = Math.cos(k * Math.PI);
                sy = 1 + 0.16 * Math.abs(v) * (k < 0.85 ? 1 : 0);
                sx = 2 - sy;
              } else {
                const q = ring((e - D) / 1e3, 3.6, 0.24) * 0.24;
                sy = 1 - q;
                sx = 1 + q * 0.8;
                if (e - D > 700 || api.calm) hop = null;
              }
            } else if (!api.calm) {
              const q = Math.sin(sec * 2.2) * 0.018;
              sy = 1 + q;
              sx = 1 - q;
            }
            if (shake) {
              const k = (now - shake.t) / 380;
              if (k < 1) {
                live = true;
                x += Math.sin(k * 25) * 5 * (1 - k);
                if (shake.z < N && shake.z !== s.p) {
                  const u = cx(shake.z), v = cy(shake.z);
                  g.strokeStyle = `rgba(255,255,255,${1 - k})`;
                  g.lineWidth = 3;
                  for (const q of [12, 24]) {
                    g.beginPath();
                    g.ellipse(u, v, q + k * 16, (q + k * 16) * 0.8, 0, 0, 7);
                    g.stroke();
                  }
                }
              } else shake = null;
            }
            here = [x, y + 4];
            g.fillStyle = `rgba(14,40,44,${0.3 - z * 6e-3})`;
            g.beginPath();
            g.ellipse(x, y + 17, 19 - z * 0.25, 7 - z * 0.1, 0, 0, 7);
            g.fill();
            g.save();
            g.translate(x, y + 16 - z);
            g.rotate(hop && z ? hop.d * 0.12 * Math.cos((now - hop.t) / 290 * Math.PI) : 0);
            g.scale(sx, sy);
            b.put("crab", 0, -16, { lit: 1, s: 0.92 });
            g.restore();
            fly = fly.filter((o) => now - o.t < 510);
            for (const o of fly) {
              live = true;
              const k = ease((now - o.t) / 510), [u, v] = tray(o.i);
              b.put("pearl", o.x + (u - o.x) * k, o.y + (v - o.y) * k - Math.sin(k * Math.PI) * 34, { lit: 1, s: 1.02 + Math.sin(k * Math.PI) * 0.45 });
            }
            if (glow) {
              live = api.pulse(g, glow.z >= N ? cx(s.p) : cx(glow.z), cy(glow.z), 30, now - glow.t) || live;
            }
            return live;
          }
        };
      }
    };
  }
});

// ../../../tmp/mind-release/games/tide/main.js
import { start } from "../../engines/coast/1/shell.js";

// ../../../tmp/mind-release/games/tide/stages.js
var stages_default = [
  { "par": 38, "tide": [24, 39, 14, 0, 0, 51, 12, 35, 28, 57, 60, 60, 12, 57, 51, 60, 30, 30, 56, 63, 28, 3, 15, 15, 63, 57, 48, 39, 39, 57, 57, 51, 51, 51, 15, 12, 0, 24, 0, 0], "pearls": [16, 9, 32], "sol": [40, 40, 37, 32, 27, 22, 21, 20, 20, 25, 26, 21, 16, 15, 20, 25, 26, 21, 21, 20, 25, 26, 27, 22, 17, 12, 13, 8, 7, 7, 7, 8, 9, 8, 7, 7, 2, 41], "lost": 0.92 },
  { "par": 40, "tide": [6, 14, 6, 28, 48, 24, 35, 15, 6, 24, 6, 12, 30, 14, 35, 30, 60, 63, 14, 35, 15, 7, 15, 49, 28, 39, 48, 51, 39, 49, 33, 14, 56, 63, 60, 0, 3, 0, 0, 0], "pearls": [30, 0, 19], "sol": [36, 31, 31, 26, 25, 30, 31, 31, 31, 26, 25, 20, 15, 10, 5, 5, 6, 6, 1, 0, 5, 5, 6, 6, 7, 8, 9, 9, 14, 14, 19, 24, 24, 24, 19, 14, 13, 8, 3, 41], "lost": 0.92 },
  { "par": 42, "tide": [56, 56, 6, 49, 12, 57, 51, 48, 7, 28, 60, 0, 7, 30, 57, 14, 14, 39, 14, 60, 33, 0, 24, 48, 63, 39, 35, 51, 63, 51, 51, 57, 57, 30, 39, 24, 12, 0, 0, 0], "pearls": [31, 18, 4], "sol": [40, 36, 31, 30, 25, 20, 15, 10, 5, 6, 7, 8, 8, 9, 4, 3, 3, 3, 2, 2, 1, 6, 7, 12, 12, 17, 22, 22, 17, 17, 18, 17, 22, 22, 17, 17, 16, 15, 10, 5, 0, 41], "lost": 0.92 },
  { "par": 44, "tide": [7, 3, 30, 51, 7, 48, 6, 28, 15, 24, 51, 56, 33, 60, 15, 57, 57, 15, 33, 30, 60, 28, 39, 39, 48, 30, 15, 15, 15, 39, 14, 39, 14, 63, 63, 0, 48, 3, 0, 0], "pearls": [37, 24, 11], "sol": [37, 40, 40, 36, 31, 26, 25, 20, 15, 10, 5, 0, 1, 6, 11, 10, 5, 0, 1, 2, 2, 2, 3, 3, 3, 8, 8, 13, 13, 14, 14, 14, 19, 24, 23, 18, 19, 19, 14, 13, 13, 8, 3, 41], "lost": 0.88 },
  { "par": 46, "tide": [28, 15, 56, 35, 0, 57, 0, 39, 12, 51, 51, 39, 33, 33, 51, 39, 15, 15, 12, 57, 39, 15, 15, 28, 51, 51, 15, 33, 15, 15, 51, 49, 28, 3, 30, 56, 0, 3, 0, 0], "pearls": [16, 28, 30], "sol": [40, 40, 35, 30, 35, 40, 37, 32, 32, 32, 27, 28, 33, 32, 32, 32, 27, 22, 17, 18, 19, 14, 13, 12, 7, 7, 2, 2, 2, 1, 1, 0, 5, 10, 11, 16, 17, 18, 19, 14, 13, 12, 7, 7, 2, 41], "lost": 0.89 },
  { "par": 48, "tide": [35, 0, 60, 39, 60, 28, 57, 6, 60, 39, 49, 49, 48, 39, 15, 49, 12, 3, 14, 30, 39, 49, 39, 15, 15, 49, 51, 7, 30, 63, 60, 57, 57, 63, 57, 6, 0, 12, 0, 0], "pearls": [23, 10, 37], "sol": [40, 40, 37, 40, 40, 40, 35, 30, 31, 26, 21, 22, 17, 16, 16, 11, 11, 6, 7, 7, 6, 5, 0, 0, 0, 5, 5, 10, 11, 6, 7, 7, 6, 11, 12, 17, 17, 16, 16, 21, 22, 23, 18, 13, 8, 8, 3, 41], "lost": 0.87 },
  { "par": 50, "tide": [0, 51, 24, 39, 14, 39, 6, 35, 12, 57, 48, 39, 15, 33, 51, 30, 33, 15, 15, 39, 57, 15, 30, 30, 14, 35, 33, 15, 14, 63, 14, 39, 14, 39, 39, 3, 48, 0, 49, 0], "pearls": [19, 33, 35], "sol": [35, 40, 40, 38, 33, 38, 40, 40, 40, 36, 31, 26, 27, 22, 21, 20, 20, 20, 15, 15, 15, 10, 11, 12, 7, 8, 9, 14, 19, 18, 17, 22, 21, 20, 20, 20, 15, 15, 15, 10, 11, 12, 7, 8, 8, 9, 9, 9, 4, 41], "lost": 0.83 },
  { "par": 52, "tide": [33, 39, 57, 51, 57, 15, 33, 51, 33, 39, 7, 12, 33, 15, 15, 49, 12, 49, 0, 30, 28, 33, 39, 30, 63, 3, 15, 15, 51, 63, 14, 39, 39, 51, 39, 0, 48, 33, 24, 0], "pearls": [5, 21, 33], "sol": [40, 40, 38, 33, 32, 37, 40, 40, 40, 36, 31, 26, 25, 20, 20, 20, 21, 26, 25, 20, 20, 20, 15, 15, 10, 11, 16, 17, 12, 13, 14, 9, 4, 4, 3, 2, 1, 1, 2, 7, 6, 5, 10, 11, 16, 17, 12, 13, 14, 9, 4, 41], "lost": 0.86 },
  { "par": 54, "tide": [56, 6, 49, 35, 14, 51, 24, 0, 60, 33, 7, 35, 6, 49, 7, 30, 15, 6, 24, 51, 60, 30, 60, 57, 51, 39, 30, 60, 28, 57, 63, 63, 30, 7, 14, 0, 0, 3, 48, 0], "pearls": [5, 21, 37], "sol": [37, 40, 40, 40, 38, 33, 33, 28, 23, 18, 13, 13, 12, 17, 18, 13, 8, 3, 3, 8, 8, 8, 3, 2, 1, 1, 6, 6, 11, 16, 21, 22, 23, 18, 13, 13, 12, 17, 18, 13, 8, 3, 3, 8, 8, 8, 3, 2, 1, 1, 0, 5, 0, 41], "lost": 0.9 },
  { "par": 56, "tide": [60, 30, 60, 24, 51, 57, 49, 24, 51, 6, 51, 39, 49, 28, 49, 39, 15, 51, 57, 51, 39, 3, 57, 60, 60, 51, 57, 12, 30, 30, 60, 63, 39, 15, 15, 6, 0, 0, 0, 33], "pearls": [29, 35, 15], "sol": [40, 35, 40, 40, 39, 34, 29, 28, 27, 26, 26, 26, 25, 30, 30, 31, 32, 33, 28, 23, 18, 13, 8, 8, 8, 13, 13, 12, 11, 6, 1, 0, 5, 10, 15, 20, 25, 30, 30, 31, 32, 33, 28, 23, 18, 13, 8, 8, 8, 13, 13, 12, 11, 6, 1, 41], "lost": 0.85 },
  { "par": 60, "tide": [51, 28, 57, 0, 0, 39, 49, 51, 57, 60, 15, 39, 39, 0, 15, 30, 15, 30, 30, 30, 14, 33, 15, 15, 28, 60, 30, 0, 39, 35, 60, 60, 30, 48, 57, 6, 0, 3, 0, 12], "pearls": [30, 39, 10], "sol": [40, 40, 39, 40, 40, 40, 35, 30, 31, 26, 21, 21, 26, 31, 32, 33, 28, 23, 18, 19, 14, 9, 9, 14, 14, 9, 8, 7, 6, 5, 0, 1, 1, 0, 5, 10, 15, 20, 25, 26, 21, 21, 26, 31, 32, 33, 28, 23, 18, 19, 14, 9, 9, 14, 14, 9, 8, 7, 2, 41], "lost": 0.86 },
  { "par": 64, "tide": [63, 57, 3, 7, 7, 28, 3, 15, 30, 28, 7, 56, 35, 0, 57, 24, 51, 56, 35, 28, 35, 57, 35, 0, 57, 49, 12, 56, 7, 51, 33, 14, 30, 7, 51, 48, 0, 0, 0, 24], "pearls": [9, 17, 39], "sol": [40, 40, 39, 40, 35, 30, 31, 26, 21, 16, 17, 18, 18, 19, 24, 29, 34, 33, 32, 31, 26, 25, 25, 30, 31, 26, 21, 16, 11, 10, 10, 10, 11, 11, 12, 7, 8, 9, 14, 19, 18, 18, 18, 19, 24, 29, 34, 33, 32, 31, 26, 25, 25, 30, 31, 26, 21, 16, 11, 10, 10, 5, 0, 41], "lost": 0.78 }
];

// ../../../tmp/mind-release/games/tide/text.js
var text_default = {
  goal: "اجمع اللآلئ واعبر إلى الشاطئ",
  unit: "نبضة",
  brief: "اجمع اللآلئ الثلاث واعبر إلى الشاطئ الأعلى قبل أن تغمرك الصخور",
  first: "المس صخرة مجاورة لتقفز، واجمع اللآلئ الثلاث",
  names: ["أول المدّ", "خطوة السلطعون", "بركة اللؤلؤ", "الجزر", "النبضة السادسة", "صخور متحركة", "انتظر اللحظة", "لؤلؤة بعيدة", "ماء عالٍ", "رقصة المدّ", "ليلة البدر", "الشاطئ الأعلى"],
  help: ["كل خطوة أو انتظار يحرّك المدّ نبضة، فتغرق صخور وتظهر أخرى.", "حول كل صخرة ستة أقواس هي نبضات المدّ مع اتجاه الساعة. الفاتحة ظاهرة والداكنة غارقة، والنقطة المتحركة هي الآن. الصخرة التي يغطيها الماء ستغرق في النبضة القادمة.", "المس صخرة مجاورة لتقفز، أو المس السلطعون لينتظر في مكانه."],
  tips: [["dots", () => true, "الأقواس حول الصخرة: الفاتحة ظاهرة، والداكنة غارقة"], ["wait", () => true, "المس السلطعون لينتظر نبضة في مكانه"]],
  pearlsLeft: "ما زالت هناك لآلئ على الصخور",
  sinking: "هذه الصخرة تغرق الآن، تحرّك",
  wait: "انتظر",
  noWay: "لا طريق من هنا، تراجع خطوة أو أكثر",
  waitHere: "انتظر نبضة هنا",
  nextHere: "الخطوة التالية هنا"
};

// ../../../tmp/mind-release/games/tide/main.js
start({ stages: stages_default, text: text_default, look: () => Promise.resolve().then(() => (init_look_modern(), look_modern_exports)) });
