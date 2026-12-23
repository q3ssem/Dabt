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

// ../../../tmp/mind-release/games/ropes/rules.js
var complete;
var init_rules = __esm({
  "../../../tmp/mind-release/games/ropes/rules.js"() {
    complete = (st, path) => {
      const n = path.reduce((a, p) => a + (p?.length || 0), 0);
      return n === st.w * st.h && st.ends.every(([a, z], i) => {
        const p = path[i];
        return p.length > 1 && (p[0] === a && p.at(-1) === z || p[0] === z && p.at(-1) === a);
      });
    };
  }
});

// ../../../tmp/mind-release/games/ropes/parts.js
var PARTS;
var init_parts = __esm({
  "../../../tmp/mind-release/games/ropes/parts.js"() {
    PARTS = { b0: [0, 0, 168, 168], b1: [168, 0, 168, 168], b2: [336, 0, 168, 168], b3: [504, 0, 168, 168], b4: [672, 0, 168, 168], b5: [840, 0, 168, 168], b6: [1008, 0, 168, 168], b7: [1176, 0, 168, 168], b8: [1344, 0, 168, 168] };
  }
});

// ../../../tmp/mind-release/games/ropes/look-modern.js
var look_modern_exports = {};
__export(look_modern_exports, {
  default: () => look_modern_default
});
import { ring } from "../../engines/coast/1/motion.js";
import { scenery } from "../../engines/coast/1/scenery.js";
import { fit, dot, soft } from "../../engines/coast/1/mini.js";
function mini(g, S, n) {
  fit(g, S.w, S.h);
  for (let p = 0; p < S.w * S.h; p++) dot(g, p, S.w, 0.09, soft(n));
  S.ends.forEach((e, i) => e.forEach((p) => dot(g, p, S.w, 0.42, ROPE[i])));
}
var HUE, ROPE, look_modern_default;
var init_look_modern = __esm({
  "../../../tmp/mind-release/games/ropes/look-modern.js"() {
    init_rules();
    init_parts();
    HUE = [["#d8432f", "#8a2015", "#ff9a83"], ["#2f6fc4", "#173c74", "#8fc0ff"], ["#f0b429", "#94650a", "#ffe79a"], ["#2f9b62", "#145233", "#93e0b0"], ["#8b4fc0", "#4b2470", "#d2a6f5"], ["#f07f2c", "#8f420c", "#ffc596"], ["#6cc3e8", "#22617f", "#d3f1ff"], ["#27b0b8", "#0d5b61", "#a5f0ee"], ["#f4ecd8", "#8a7a5c", "#ffffff"]];
    ROPE = ["#d8432f", "#2f6fc4", "#e0a520", "#2f9b62", "#8b4fc0", "#f07f2c", "#6cc3e8", "#27b0b8", "#a8977a"];
    look_modern_default = {
      low: "dark",
      scored: false,
      packKey: (S, n) => n ? "n" : "d",
      ...scenery({ parts: PARTS, sea: true }),
      mini,
      create(b, st, api) {
        const W = st.w, H = st.h, C = W > 7 ? 51 : 57, X = (430 - W * C) / 2, Y = 118 + (588 - H * C) / 2, N = W * H, K = st.ends.length;
        let path, log, hold, finger, ghost, laid, tip, pluck, scraps, last = 0;
        const cx = (p) => X + (p % W + 0.5) * C, cy = (p) => Y + ((p / W | 0) + 0.5) * C, endOf = (p) => st.ends.findIndex((e) => e.includes(p)), at = (x, y) => {
          const c = Math.floor((x - X) / C), r = Math.floor((y - Y) / C);
          return c < 0 || r < 0 || c >= W || r >= H ? -1 : r * W + c;
        };
        const settleAll = () => {
          laid = path.map((q) => Math.max(0, q.length - 1));
          pluck = Array(K).fill(0);
          scraps = [];
          tip = [0, 0];
        };
        const start2 = () => {
          path = Array.from({ length: K }, () => []);
          log = [];
          hold = finger = ghost = null;
          settleAll();
        };
        start2();
        const tied = (i) => path[i].length > 1 && st.ends[i].includes(path[i][0]) && st.ends[i].includes(path[i].at(-1)), owner = (p) => path.findIndex((q) => q.includes(p)), copy = () => path.map((q) => q.slice());
        const drop = (i, cells) => {
          if (cells.length > 1 && !api.calm) scraps.push({ i, pts: cells.map((p) => [cx(p), cy(p)]), t: performance.now() });
        };
        const moor = (i) => {
          pluck[i] = performance.now();
          api.snd.knot();
          api.buzz(10);
          for (const p of st.ends[i]) b.burst(cx(p), cy(p), 7, { v: 70, r: 2.2, life: 0.5, col: [HUE[i][2], "#fff3d0"] });
        };
        function weave() {
          const over = new Set(path[hold.i]);
          hold.old.forEach((full, o) => {
            if (o === hold.i) return;
            const k = full.findIndex((c) => over.has(c)), z = k < 0 ? full.slice() : k < 2 ? [] : full.slice(0, k), r = path[o];
            if (z.length === r.length) return;
            if (z.length < r.length) {
              drop(o, r.slice(Math.max(0, z.length - 1)));
              api.snd.strain();
            }
            path[o] = z;
          });
        }
        function add(p) {
          const q = path[hold.i], l = q.at(-1);
          if (p === l) return true;
          if (Math.abs(p % W - l % W) + Math.abs((p / W | 0) - (l / W | 0)) !== 1) return false;
          const back = q.indexOf(p);
          if (back >= 0) {
            q.length = back + 1;
            api.snd.rope(back);
            weave();
            return true;
          }
          if (tied(hold.i)) return false;
          const e = endOf(p);
          if (e >= 0 && e !== hold.i) return false;
          q.push(p);
          api.snd.rope(q.length);
          weave();
          if (tied(hold.i)) moor(hold.i);
          return true;
        }
        function done() {
          const free = N - path.reduce((a, q) => a + q.length, 0);
          api.moves(log.length);
          if (complete(st, path)) {
            path.forEach((_, i) => pluck[i] = performance.now() + 60 * i);
            api.win(700);
          } else if (path.every((_, i) => tied(i)) && free) api.say(api.word("bare", free));
        }
        return {
          idle: true,
          par: N,
          count: () => path.reduce((a, q) => a + q.length, 0),
          scored: false,
          moves: () => log.length,
          reset: start2,
          state: () => ({ path, log }),
          load(s) {
            path = s.path;
            log = s.log;
            settleAll();
          },
          teach: () => {
            let i = 0;
            st.sol.forEach((s, j) => {
              if (s.length < st.sol[i].length) i = j;
            });
            return st.sol[i].map((p) => [cx(p), cy(p)]);
          },
          down(x, y) {
            if (api.busy()) return;
            const p = at(x, y);
            if (p < 0) return;
            const e = endOf(p), o = owner(p);
            if (e < 0 && o < 0) return;
            const old = copy(), i = e >= 0 ? e : o;
            if (e >= 0) {
              drop(i, path[i]);
              path[i] = [p];
            } else {
              drop(i, path[i].slice(path[i].indexOf(p)));
              path[i].length = path[i].indexOf(p) + 1;
            }
            laid[i] = path[i].length - 1;
            hold = { i, old };
            finger = [x, y];
            tip = [0, 0];
            ghost = null;
            api.snd.rope(0);
            api.buzz(5);
          },
          move(x, y) {
            if (!hold) return;
            finger = [x, y];
            const p = at(x, y);
            if (p < 0) return;
            for (let n = 0; n < 12; n++) {
              const l = path[hold.i].at(-1);
              if (l === p) break;
              const u = p % W - l % W, v = (p / W | 0) - (l / W | 0), a = l + Math.sign(u), c = l + Math.sign(v) * W;
              if (!(Math.abs(u) >= Math.abs(v) ? u && add(a) || v && add(c) : v && add(c) || u && add(a))) break;
            }
          },
          up() {
            if (!hold) return;
            const { i, old } = hold;
            if (path[i].length < 2) path[i] = [];
            hold = finger = null;
            if (JSON.stringify(old) !== JSON.stringify(path)) log.push(old);
            done();
          },
          undo() {
            if (log.length) {
              path = log.pop();
              laid = path.map((q, i) => Math.min(laid[i], Math.max(0, q.length - 1)));
              api.snd.strain();
              api.moves(log.length);
            }
          },
          hint() {
            const same = (a, c) => a.length === c.length && (a.every((v, i2) => v === c[i2]) || a.every((v, i2) => v === c[c.length - 1 - i2]));
            let i = st.sol.findIndex((s, i2) => path[i2].length && !same(path[i2], s));
            if (i < 0) i = st.sol.findIndex((s, i2) => !same(path[i2], s));
            ghost = { i, t: performance.now() };
            api.say(api.word("path"));
            b.wake();
          },
          solution: () => st.sol.map((s, i) => () => {
            log.push(copy());
            path[i] = s.slice();
            laid[i] = 0;
            moor(i);
            done();
            b.wake();
          }),
          pace: 420,
          draw(g, now) {
            const dt = Math.min(0.05, (now - last) / 1e3);
            last = now;
            let live = false;
            g.lineCap = g.lineJoin = "round";
            for (let r = 0; r <= H; r++) for (let c = 0; c <= W; c++) {
              const x = X + c * C, y = Y + r * C;
              g.fillStyle = "rgba(50,26,12,.55)";
              g.beginPath();
              g.arc(x + 0.8, y + 1.2, 3.1, 0, 7);
              g.fill();
              g.fillStyle = api.night ? "#b8965c" : "#e7c37c";
              g.beginPath();
              g.arc(x, y, 2.6, 0, 7);
              g.fill();
            }
            const w = C * 0.3, line = (pts, dx = 0, dy = 0) => {
              g.beginPath();
              g.moveTo(pts[0][0] + dx, pts[0][1] + dy);
              for (let i = 1; i < pts.length - 1; i++) g.arcTo(pts[i][0] + dx, pts[i][1] + dy, pts[i + 1][0] + dx, pts[i + 1][1] + dy, C * 0.42);
              const z = pts.at(-1);
              g.lineTo(z[0] + dx, z[1] + dy);
              g.stroke();
            };
            const rope = (i, pts, a0 = 1, lift = 0) => {
              const [a, d, h] = HUE[i];
              g.globalAlpha = a0;
              g.strokeStyle = `rgba(40,18,8,${0.42 - lift * 0.02})`;
              g.lineWidth = w + 3;
              line(pts, 3 + lift, 4.5 + lift);
              g.strokeStyle = d;
              g.lineWidth = w + 2.4;
              line(pts);
              g.strokeStyle = a;
              g.lineWidth = w - 1;
              line(pts);
              g.lineCap = "butt";
              g.setLineDash([2.6, 6.4]);
              g.strokeStyle = d;
              g.globalAlpha = 0.62 * a0;
              g.lineWidth = w - 1;
              line(pts, 0.6, 0.6);
              g.setLineDash([4, 5]);
              g.lineDashOffset = 3;
              g.strokeStyle = h;
              g.globalAlpha = 0.75 * a0;
              g.lineWidth = w * 0.26;
              line(pts, -w * 0.16, -w * 0.18);
              g.setLineDash([]);
              g.lineDashOffset = 0;
              g.globalAlpha = 1;
              g.lineCap = "round";
            };
            scraps = scraps.filter((o) => now - o.t < 300);
            for (const o of scraps) {
              live = true;
              const k = (now - o.t) / 300;
              rope(o.i, o.pts.map(([x, y]) => [x, y + k * k * 9]), 1 - k);
            }
            path.forEach((q, i) => {
              if (!q.length) {
                laid[i] = 0;
                return;
              }
              const full = q.length - 1, held = hold?.i === i;
              if (api.calm || laid[i] > full) laid[i] = full;
              else if (laid[i] < full) {
                laid[i] = Math.min(full, laid[i] + dt * (16 + (full - laid[i]) * 14));
                live = true;
              }
              const n = Math.floor(laid[i]), f = laid[i] - n;
              let pts = q.slice(0, n + 1).map((p) => [cx(p), cy(p)]);
              if (f > 0.01) {
                const [x, y] = pts[n];
                pts.push([x + (cx(q[n + 1]) - x) * f, y + (cy(q[n + 1]) - y) * f]);
              } else if (held && !tied(i)) {
                const [x, y] = pts.at(-1), u = finger[0] - x, v = finger[1] - y, m = Math.hypot(u, v) || 1, l = Math.min(C * 0.46, m) / m, e2 = api.calm ? 1 : 1 - Math.exp(-dt * 26);
                tip[0] += (u * l - tip[0]) * e2;
                tip[1] += (v * l - tip[1]) * e2;
                if (Math.hypot(u * l - tip[0], v * l - tip[1]) > 0.3) live = true;
                pts.push([x + tip[0], y + tip[1]]);
              }
              if (held && f > 0.01) tip = [0, 0];
              if (pts.length < 2) return;
              const e = (now - pluck[i]) / 1e3, a = pluck[i] && !api.calm ? ring(e, 7, 0.075) * 4.2 : 0;
              if (pluck[i] && e < 0) live = true;
              if (a || pluck[i] && e >= 0 && e < 0.1) {
                live = true;
                const m = pts.length - 1;
                pts = pts.map(([x, y], j) => {
                  if (!j || j === m) return [x, y];
                  const u = pts[j + 1][0] - pts[j - 1][0], v = pts[j + 1][1] - pts[j - 1][1], l = Math.hypot(u, v) || 1, s = Math.sin(j / m * Math.PI) * a;
                  return [x - v / l * s, y + u / l * s];
                });
                if (m === 1) {
                  const [p0, p1] = pts, u = p1[0] - p0[0], v = p1[1] - p0[1], l = Math.hypot(u, v) || 1;
                  pts = [p0, [(p0[0] + p1[0]) / 2 - v / l * a * 0.5, (p0[1] + p1[1]) / 2 + u / l * a * 0.5], p1];
                }
              }
              rope(i, pts, 1, held ? 2.5 : 0);
            });
            st.ends.forEach((e, i) => {
              const on = tied(i) && laid[i] >= path[i].length - 1, t = (now - pluck[i]) / 1e3, k = on && pluck[i] && !api.calm ? 1 + ring(t, 3.4, 0.22) * 0.13 : 1;
              e.forEach((p) => {
                const x = cx(p), y = cy(p), s = C / 56 * k * (hold?.i === i && path[i][0] === p ? 1.07 : 1);
                if (on) {
                  const r = g.createRadialGradient(x, y, C * 0.28, x, y, C * 0.56);
                  r.addColorStop(0, HUE[i][2] + (api.night ? "aa" : "88"));
                  r.addColorStop(1, HUE[i][2] + "00");
                  g.fillStyle = r;
                  g.beginPath();
                  g.arc(x, y, C * 0.56, 0, 7);
                  g.fill();
                }
                b.put("b" + i, x, y, { s, lit: 1 });
                if (on) {
                  g.strokeStyle = HUE[i][2];
                  g.lineWidth = 2.6;
                  g.beginPath();
                  g.arc(x, y, C * 0.35 * k, 0, 7);
                  g.stroke();
                }
              });
            });
            if (ghost) {
              const k = now - ghost.t;
              if (k > 3200) ghost = null;
              else {
                live = true;
                g.globalAlpha = Math.min(1, (3200 - k) / 500);
                g.setLineDash([9, 9]);
                g.lineDashOffset = -k / 22;
                for (const [s, l] of [["rgba(30,14,6,.7)", 8], [HUE[ghost.i][2], 5]]) {
                  g.strokeStyle = s;
                  g.lineWidth = l;
                  line(st.sol[ghost.i].map((p) => [cx(p), cy(p)]));
                }
                g.setLineDash([]);
                g.lineDashOffset = 0;
                g.globalAlpha = 1;
              }
            }
            return live;
          }
        };
      }
    };
  }
});

// ../../../tmp/mind-release/games/ropes/main.js
import { start } from "../../engines/coast/1/shell.js";

// ../../../tmp/mind-release/games/ropes/stages.js
var stages_default = [
  { "w": 8, "h": 10, "k": 7, "turns": 41, "rate": 108.5, "left": 78, "ends": [[13, 30], [50, 15], [9, 65], [60, 63], [27, 67], [10, 19], [52, 78]], "sol": [[13, 14, 22, 23, 31, 30], [50, 42, 34, 35, 36, 28, 29, 21, 20, 12, 4, 5, 6, 7, 15], [9, 1, 0, 8, 16, 24, 32, 40, 48, 56, 64, 72, 73, 65], [60, 59, 51, 43, 44, 45, 37, 38, 39, 47, 46, 54, 55, 63], [27, 26, 18, 17, 25, 33, 41, 49, 57, 58, 66, 74, 75, 76, 77, 69, 68, 67], [10, 2, 3, 11, 19], [52, 53, 61, 62, 70, 71, 79, 78]] },
  { "w": 8, "h": 11, "k": 6, "turns": 53, "rate": 106.6, "left": 101, "ends": [[74, 85], [27, 32], [16, 4], [33, 52], [83, 18], [55, 10]], "sol": [[74, 75, 76, 84, 85], [27, 26, 25, 24, 32], [16, 17, 9, 8, 0, 1, 2, 3, 4], [33, 34, 35, 43, 44, 52], [83, 82, 81, 80, 72, 73, 65, 64, 56, 57, 49, 48, 40, 41, 42, 50, 51, 59, 58, 66, 67, 68, 60, 61, 53, 45, 37, 36, 28, 29, 21, 20, 19, 18], [55, 63, 71, 79, 87, 86, 78, 77, 69, 70, 62, 54, 46, 47, 39, 38, 30, 31, 23, 22, 14, 15, 7, 6, 5, 13, 12, 11, 10]] },
  { "w": 8, "h": 10, "k": 7, "turns": 44, "rate": 110.2, "left": 63, "ends": [[61, 38], [32, 72], [19, 22], [1, 7], [54, 42], [34, 17], [65, 29]], "sol": [[61, 53, 52, 44, 43, 35, 36, 37, 45, 46, 38], [32, 40, 48, 56, 64, 72], [19, 18, 26, 27, 28, 20, 21, 13, 14, 15, 23, 22], [1, 0, 8, 9, 10, 2, 3, 11, 12, 4, 5, 6, 7], [54, 62, 70, 69, 68, 60, 59, 51, 50, 58, 57, 49, 41, 42], [34, 33, 25, 24, 16, 17], [65, 73, 74, 66, 67, 75, 76, 77, 78, 79, 71, 63, 55, 47, 39, 31, 30, 29]] },
  { "w": 8, "h": 10, "k": 6, "turns": 46, "rate": 120.1, "left": 57, "ends": [[65, 50], [21, 26], [20, 1], [44, 12], [61, 18], [63, 22]], "sol": [[65, 57, 58, 50], [21, 29, 28, 27, 26], [20, 19, 11, 3, 2, 10, 9, 8, 0, 1], [44, 45, 46, 47, 39, 31, 23, 15, 7, 6, 14, 13, 5, 4, 12], [61, 62, 70, 71, 79, 78, 77, 69, 68, 76, 75, 67, 66, 74, 73, 72, 64, 56, 48, 49, 41, 40, 32, 33, 25, 24, 16, 17, 18], [63, 55, 54, 53, 52, 60, 59, 51, 43, 42, 34, 35, 36, 37, 38, 30, 22]] },
  { "w": 8, "h": 10, "k": 7, "turns": 47, "rate": 122.1, "left": 45, "ends": [[4, 7], [17, 65], [40, 68], [24, 3], [79, 22], [43, 23], [54, 70]], "sol": [[4, 5, 6, 7], [17, 25, 26, 18, 19, 11, 12, 20, 28, 27, 35, 34, 42, 50, 58, 57, 65], [40, 32, 33, 41, 49, 48, 56, 64, 72, 73, 74, 66, 67, 75, 76, 68], [24, 16, 8, 0, 1, 9, 10, 2, 3], [79, 71, 63, 55, 47, 46, 38, 39, 31, 30, 22], [43, 51, 59, 60, 52, 53, 45, 44, 36, 37, 29, 21, 13, 14, 15, 23], [54, 62, 61, 69, 77, 78, 70]] },
  { "w": 8, "h": 11, "k": 7, "turns": 48, "rate": 124.5, "left": 74, "ends": [[70, 74], [19, 9], [17, 3], [56, 0], [35, 36], [54, 33], [38, 13]], "sol": [[70, 71, 79, 87, 86, 78, 77, 85, 84, 76, 75, 83, 82, 81, 80, 72, 64, 65, 73, 74], [19, 18, 10, 2, 1, 9], [17, 25, 26, 34, 42, 50, 51, 43, 44, 52, 53, 45, 46, 47, 39, 31, 23, 15, 7, 6, 5, 4, 12, 11, 3], [56, 48, 40, 32, 24, 16, 8, 0], [35, 27, 28, 20, 21, 29, 37, 36], [54, 55, 63, 62, 61, 69, 68, 60, 59, 67, 66, 58, 57, 49, 41, 33], [38, 30, 22, 14, 13]] },
  { "w": 8, "h": 10, "k": 8, "turns": 36, "rate": 129.2, "left": 48, "ends": [[67, 50], [14, 36], [77, 72], [55, 43], [62, 47], [58, 1], [20, 33], [6, 61]], "sol": [[67, 59, 51, 50], [14, 22, 30, 29, 28, 36], [77, 76, 75, 74, 73, 72], [55, 63, 71, 79, 78, 70, 69, 68, 60, 52, 44, 43], [62, 54, 46, 47], [58, 66, 65, 64, 56, 57, 49, 48, 40, 32, 24, 16, 8, 0, 1], [20, 21, 13, 5, 4, 12, 11, 3, 2, 10, 9, 17, 25, 26, 18, 19, 27, 35, 34, 42, 41, 33], [6, 7, 15, 23, 31, 39, 38, 37, 45, 53, 61]] },
  { "w": 8, "h": 11, "k": 7, "turns": 26, "rate": 130.3, "left": 79, "ends": [[7, 45], [33, 68], [55, 14], [13, 25], [29, 69], [74, 28], [36, 22]], "sol": [[7, 15, 23, 31, 39, 47, 46, 45], [33, 41, 49, 57, 58, 66, 67, 68], [55, 63, 71, 79, 87, 86, 85, 84, 83, 82, 81, 80, 72, 73, 65, 64, 56, 48, 40, 32, 24, 16, 8, 0, 1, 2, 3, 4, 5, 6, 14], [13, 12, 11, 10, 9, 17, 25], [29, 21, 20, 19, 18, 26, 34, 42, 50, 51, 59, 60, 61, 69], [74, 75, 76, 77, 78, 70, 62, 54, 53, 52, 44, 43, 35, 27, 28], [36, 37, 38, 30, 22]] },
  { "w": 8, "h": 11, "k": 7, "turns": 36, "rate": 131.5, "left": 37, "ends": [[21, 70], [54, 9], [81, 17], [69, 75], [11, 53], [59, 42], [86, 26]], "sol": [[21, 29, 37, 36, 44, 52, 60, 61, 62, 63, 71, 70], [54, 55, 47, 39, 31, 23, 15, 7, 6, 5, 4, 3, 2, 1, 0, 8, 9], [81, 80, 72, 64, 56, 48, 40, 32, 24, 16, 17], [69, 68, 76, 75], [11, 10, 18, 19, 27, 28, 20, 12, 13, 14, 22, 30, 38, 46, 45, 53], [59, 67, 66, 58, 50, 51, 43, 35, 34, 42], [86, 87, 79, 78, 77, 85, 84, 83, 82, 74, 73, 65, 57, 49, 41, 33, 25, 26]] },
  { "w": 8, "h": 10, "k": 8, "turns": 43, "rate": 136.1, "left": 56, "ends": [[78, 23], [57, 52], [43, 73], [3, 30], [74, 46], [60, 25], [41, 49], [9, 20]], "sol": [[78, 79, 71, 63, 55, 47, 39, 31, 23], [57, 65, 66, 58, 59, 51, 52], [43, 35, 34, 33, 32, 40, 48, 56, 64, 72, 73], [3, 4, 12, 13, 5, 6, 7, 15, 14, 22, 21, 29, 37, 38, 30], [74, 75, 67, 68, 76, 77, 69, 70, 62, 54, 46], [60, 61, 53, 45, 44, 36, 28, 27, 26, 18, 17, 16, 24, 25], [41, 42, 50, 49], [9, 8, 0, 1, 2, 10, 11, 19, 20]] },
  { "w": 8, "h": 11, "k": 8, "turns": 57, "rate": 144.3, "left": 42, "ends": [[21, 63], [20, 46], [33, 81], [70, 68], [32, 64], [7, 19], [52, 85], [54, 8]], "sol": [[21, 13, 14, 15, 23, 22, 30, 31, 39, 47, 55, 63], [20, 28, 29, 37, 38, 46], [33, 34, 42, 43, 51, 50, 58, 57, 65, 73, 72, 80, 81], [70, 71, 79, 87, 86, 78, 77, 69, 68], [32, 40, 41, 49, 48, 56, 64], [7, 6, 5, 4, 12, 11, 3, 2, 10, 18, 19], [52, 60, 59, 67, 66, 74, 82, 83, 75, 76, 84, 85], [54, 62, 61, 53, 45, 44, 36, 35, 27, 26, 25, 24, 16, 17, 9, 1, 0, 8]] },
  { "w": 8, "h": 11, "k": 6, "turns": 42, "rate": 147.2, "left": 70, "ends": [[76, 86], [67, 12], [13, 50], [35, 75], [45, 10], [8, 73]], "sol": [[76, 84, 85, 77, 78, 79, 87, 86], [67, 68, 69, 70, 71, 63, 55, 47, 39, 31, 23, 15, 7, 6, 5, 4, 12], [13, 14, 22, 30, 38, 46, 54, 62, 61, 60, 59, 58, 50], [35, 34, 42, 41, 49, 57, 65, 66, 74, 82, 83, 75], [45, 53, 52, 51, 43, 44, 36, 37, 29, 21, 20, 28, 27, 26, 18, 19, 11, 3, 2, 10], [8, 0, 1, 9, 17, 16, 24, 25, 33, 32, 40, 48, 56, 64, 72, 80, 81, 73]] }
];

// ../../../tmp/mind-release/games/ropes/text.js
var text_default = {
  goal: "اربط كل لونين وغطِّ الألواح",
  unit: "خانة",
  brief: "اربط كل لونين بحبل، وغطِّ كل الألواح بلا تقاطع",
  first: "اسحب من المربط إلى شبيهه، وغطِّ كل الألواح",
  names: ["الرصيف الخشبي", "عقدة البحّار", "شباك الصباح", "حبل القبطان", "مربط السفن", "ضفيرة", "سفينة الشحن", "خيوط متشابكة", "يوم الإبحار", "حبال الأسطول", "المتاهة", "العقدة الكبرى"],
  help: ["اسحب من أي مربط إلى المربط الذي يشبهه.", "الحبال لا تتقاطع. إذا مررت فوق حبل انقطع من ذلك الموضع.", "تكتمل المرحلة حين يمر حبل فوق كل خانة. لكل مرحلة حل واحد."],
  bare: (n) => `كل المرابط موصولة، وبقيت ${n} خانات بلا حبل`,
  path: "هذا مسار الحبل المضيء"
};

// ../../../tmp/mind-release/games/ropes/main.js
start({ stages: stages_default, text: text_default, look: () => Promise.resolve().then(() => (init_look_modern(), look_modern_exports)) });
