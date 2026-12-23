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

// ../../../tmp/mind-release/games/sculpt/rules.js
import { rng } from "../../engines/math/1.js";
function solve(n, F, S, K) {
  const h = Array.from({ length: n * n }, (_, k) => Math.min(F[k % n], S[k / n | 0])), keep = /* @__PURE__ */ new Set(), X = new Set(F.keys()), Y = new Set(S.keys());
  for (const x of [...X]) for (const y of Y) if (F[x] === S[y]) {
    keep.add(y * n + x);
    X.delete(x);
    Y.delete(y);
    break;
  }
  for (const x of X) {
    const y = S.findIndex((v) => v >= F[x]);
    keep.add(y * n + x);
  }
  for (const y of Y) {
    const x = F.findIndex((v) => v >= S[y]);
    keep.add(y * n + x);
  }
  let c = h.reduce((a, b) => a + b, 0);
  for (let k = 0; k < n * n && c > K; k++) if (!keep.has(k)) {
    const d = Math.min(h[k], c - K);
    h[k] -= d;
    c -= d;
  }
  return c === K && front(h, n).join() === F.join() && side(h, n).join() === S.join() ? h : null;
}
var rot, front, side, over, seen, FROM, stages, rules_default;
var init_rules = __esm({
  "../../../tmp/mind-release/games/sculpt/rules.js"() {
    rot = (h, n, r) => {
      let a = h;
      for (let k = 0; k < r; k++) {
        const b = Array(n * n);
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) b[x * n + (n - 1 - y)] = a[y * n + x];
        a = b;
      }
      return a;
    };
    front = (h, n) => Array.from({ length: n }, (_, x) => Math.max(...Array.from({ length: n }, (_2, y) => h[y * n + x])));
    side = (h, n) => Array.from({ length: n }, (_, y) => Math.max(...h.slice(y * n, y * n + n)));
    over = (h, n, X, Y) => {
      for (let d = 2 * n - 2; d >= 0; d--) for (let x = Math.min(n - 1, d); x >= 0 && d - x < n; x--) {
        const y = d - x, k = y * n + x, a = Math.abs(X - (x - y) * 0.866) / 0.866;
        if (a > 1) continue;
        const t = (x + y) * 0.5 - h[k] * 0.92;
        if (Y >= t - 0.5 * (1 - a) && Y <= t + 0.5 * (1 - a) + h[k] * 0.92) return k;
      }
      return -1;
    };
    seen = (h, n) => h.every((v, k) => [v, v + 1].every((z, i) => {
      const H = h.slice();
      H[k] = z;
      const x = k % n, y = k / n | 0;
      let c = 0;
      for (let a = -0.8; a < 0.9; a += 0.2) for (let b = -0.8; b < 0.9; b += 0.2) if (Math.abs(a) + Math.abs(b) < 0.95 && over(H, n, (x - y) * 0.866 + a * 0.866, (x + y) * 0.5 - z * 0.92 + b * 0.5) === k) c++;
      return c >= (i ? 8 : 6);
    }));
    FROM = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 160, 18, 48, 1075, 8, 60, 369885, 121419, 120586, 375409, 0, 17961, 0, 222258, 0, 2018938, 0, 43374, 0, 35137];
    stages = Array.from({ length: 30 }, (_, i) => {
      const model = i >= 10 && i < 20 || i >= 20 && i % 2 === 1, n = i < 10 ? 3 : i < 16 ? 3 : 4, H = i < 4 ? 3 : i < 10 ? 4 : n === 3 ? 3 : 4;
      for (let q = FROM[i] || 0; ; q++) {
        const R = rng(i * 911 + q * 17 + 5), h = Array.from({ length: n * n }, () => model ? [1, 1, 2, 2, 2, 3, 3, H, 0, H][R() * 10 | 0] : R() * (H + 1) | 0);
        if (front(h, n).some((v) => !v) || side(h, n).some((v) => !v)) continue;
        const K = h.reduce((a, b) => a + b, 0);
        if (model) {
          const r = i < 13 ? 1 : i < 17 ? 2 : 1 + i % 3, t = rot(h, n, r);
          if (!seen(t, n) || !seen(h, n) || new Set(h).size < 3 || t.join() === h.join() || K < n * n * 0.8) continue;
          return { n, H, m: 1, h, r, K, q };
        }
        const F = front(h, n), S = side(h, n), lo = Array.from({ length: H }, (_2, v) => (v + 1) * Math.max(F.filter((a) => a === v + 1).length, S.filter((a) => a === v + 1).length)).reduce((a, b) => a + b, 0);
        if (Math.max(...F) !== Math.max(...S) || new Set(F).size + new Set(S).size < 4) continue;
        const hi = F.reduce((a, f) => a + S.reduce((b, s) => b + Math.min(f, s), 0), 0);
        if (hi - lo < 4) continue;
        const k = i < 4 ? hi - i % 3 : i < 7 ? Math.round((lo + hi) / 2) : lo + i % 2;
        return { n, H, F, S, K: k, sol: solve(n, F, S, k) };
      }
    });
    rules_default = {
      id: "sculpt",
      mode: "stages",
      stages,
      sayY: 246,
      create(st, api) {
        const { emit } = api;
        const n = st.n, Z = n === 3 ? 54 : 42, O = [215, st.m ? 600 : 566];
        let h, log, hints, won = 0, bump = -1, bt = 0, trn = 0, th = 0, drag = null;
        const M = n - 1, OY = O[1] + (n === 3 ? 70 : 72), view = (k) => {
          let x = k % n, y = k / n | 0;
          for (let i = 0; i < (trn % 4 + 4) % 4; i++) [x, y] = [M - y, x];
          return [x, y];
        };
        const pos = (x, y, z) => [O[0] + (x - y) * Z * 0.866, OY + (x + y - M) * Z * 0.5 - z * Z * 0.92];
        function start2() {
          h = Array(n * n).fill(st.H);
          log = [];
          hints = 0;
          won = 0;
          trn = 0;
          th = 0;
          hud();
          api.wake();
        }
        const total = () => h.reduce((a, b) => a + b, 0), hud = () => api.hud(api.word("tally", total(), st.K));
        start2();
        const good = () => total() === st.K && (st.m ? h.join() === st.h.join() : front(h, n).join() === st.F.join() && side(h, n).join() === st.S.join());
        const hit = (x, y) => {
          const L = h.map((_, k) => [k, ...view(k)]).sort((a, b) => b[1] + b[2] - a[1] - a[2]);
          for (const [k, i, j] of L) {
            const [X, Y] = pos(i, j, h[k]), dx = Math.abs(x - X) / (Z * 0.866);
            if (dx > 1) continue;
            if (y >= Y - Z * 0.5 * (1 - dx) && y <= Y + Z * 0.5 * (1 - dx) + h[k] * Z * 0.92 + 4) return k;
          }
          return -1;
        };
        const turnBy = (d) => {
          if (st.m || won) return;
          trn += d;
          emit("turn");
          api.wake();
        };
        function cut(k) {
          if (won || k < 0) return;
          if (!h[k]) return emit("no");
          log.push(k);
          const [X, Y] = pos(...view(k), h[k]);
          h[k]--;
          bump = k;
          bt = 1;
          emit("chip");
          api.buzz(8);
          emit("dust", { X, Y });
          hud();
          if (good()) {
            won = 1;
            for (let i = 0; i < 4; i++) emit("spark", { i });
            api.win(Math.max(1, 3 - hints));
          } else if (total() < st.K) api.say(api.word("tooMuch"), 1600);
          api.wake();
        }
        const want = () => {
          const t = st.m ? st.h : st.sol;
          return h.findIndex((v, k) => v > t[k]);
        };
        return {
          /* what the look may see */
          st,
          n,
          get h() {
            return h;
          },
          get trn() {
            return trn;
          },
          O,
          OY,
          Z,
          get th() {
            return th;
          },
          get bump() {
            return bump;
          },
          get bt() {
            return bt;
          },
          idle: false,
          start: start2,
          get probe() {
            return () => {
              if (won) return null;
              const k = want();
              if (k < 0) return null;
              const [x, y] = pos(...view(k), h[k]);
              for (const [a, b] of [[0, 0], [0, -0.3], [-0.5, 0], [0.5, 0], [-0.7, 0.6], [0.7, 0.6], [0, 0.4], [-0.4, -0.15], [0.4, -0.15]]) if ([[0, 0], [3, 0], [-3, 0], [0, 3], [0, -3]].every(([i, j]) => hit(x + a * Z * 0.866 + i, y + b * Z * 0.5 + j) === k)) return { tap: [x + a * Z * 0.866, y + b * Z * 0.5], rest: 60 };
              const o = h.findIndex((v, q) => v > (st.m ? st.h : st.sol)[q] && q !== k && [[0, 0], [3, 0], [-3, 0], [0, 3], [0, -3]].every(([i, j]) => {
                const [X, Y] = pos(...view(q), v);
                return hit(X + i, Y + j) === q;
              }));
              if (o >= 0) return { tap: pos(...view(o), h[o]), rest: 60 };
              return { tap: [392, 760], rest: 700 };
            };
          },
          undo() {
            if (won || !log.length) return emit("no");
            h[log.pop()]++;
            emit("undo");
            hud();
            api.wake();
          },
          hint() {
            if (won) return;
            const t = st.m ? st.h : st.sol;
            const over2 = h.findIndex((v, k2) => v < t[k2]);
            if (over2 >= 0) {
              api.say(api.word("undoFirst"));
              return;
            }
            const k = want();
            if (k < 0) return;
            hints++;
            while (h[k] > t[k]) {
              log.push(k);
              h[k]--;
            }
            emit("hinted");
            bump = k;
            bt = 1;
            const [x, y] = pos(...view(k), h[k]);
            emit("burst", { x, y });
            hud();
            api.say(hints > 1 ? api.word("oneStar") : api.word("hinted"));
            if (good()) {
              won = 1;
              api.win(Math.max(1, 3 - hints));
            }
            api.wake();
          },
          down(x, y) {
            drag = { x, y, m: 0 };
          },
          move(x, y) {
            if (!drag || st.m) return;
            const d = x - drag.x;
            if (Math.abs(d) > 46) {
              turnBy(d > 0 ? -1 : 1);
              drag.x = x;
              drag.m = 1;
            }
          },
          up(x, y) {
            const d = drag;
            drag = null;
            if (!d || d.m) return;
            if (!st.m && y > 716 && (x < 78 || x > 352)) return turnBy(x < 78 ? -1 : 1);
            if (Math.hypot(x - d.x, y - d.y) < 26) cut(hit(d.x, d.y));
          },
          step(dt) {
            bt = Math.max(0, bt - dt * 4);
            const tt = trn * Math.PI / 2;
            if (Math.abs(tt - th) > 4e-3) th = api.calm ? tt : th + (tt - th) * Math.min(1, dt * 8);
            else th = tt;
          }
        };
      }
    };
  }
});

// ../../../tmp/mind-release/games/sculpt/look-modern.js
var look_modern_exports = {};
__export(look_modern_exports, {
  default: () => look_modern_default,
  mini: () => mini
});
import { rng as rng2 } from "../../engines/math/1.js";
import { card, text, place } from "../../engines/paint/1/play.js";
import { tone, line, shade, wash, mat, INK, poly } from "../../engines/paint/1/kit.js";
import { wall, desk } from "../../engines/paint/1/scene.js";
import { mallet, chisel } from "../../engines/paint/1/clutter.js";
function iso(g, h, n, z, { ink = INK, big = 0, sides = 0, flag = null, bump = -1, bt = 0, th = 0 } = {}) {
  const a = z * 0.866, b = z * 0.5, q = z * 0.92, m = (n - 1) / 2, C = Math.cos(th), S = Math.sin(th), lw = big ? 2.2 : 1.6, R = (x, y) => [C * x - S * y, S * x + C * y], at = (x, y, k) => {
    const [u, v] = R(x - m, y - m);
    return [(u - v) * a, (u + v) * b - k * q];
  }, face = (p, c, w) => {
    g.beginPath();
    p.forEach((v, i) => i ? g.lineTo(...v) : g.moveTo(...v));
    g.closePath();
    g.fillStyle = c;
    g.fill();
    if (big) {
      mat(g, "stone", 0.75, 0.5, p[0][0], p[0][1]);
      const y0 = Math.min(...p.map((q2) => q2[1])), y1 = Math.max(...p.map((q2) => q2[1])), l = g.createLinearGradient(p[0][0], y0, p[2][0], y1);
      l.addColorStop(0, "rgba(255,246,218,.3)");
      l.addColorStop(0.5, "rgba(255,246,218,0)");
      l.addColorStop(1, "rgba(46,18,8,.26)");
      g.fillStyle = l;
      g.fill();
    }
    if (w) {
      g.strokeStyle = ink;
      g.lineWidth = w;
      g.lineJoin = "round";
      g.stroke();
    }
  }, K = [[-0.5, -0.5], [0.5, -0.5], [0.5, 0.5], [-0.5, 0.5]], top = (x, y, k) => K.map(([i, j]) => at(x + i, y + j, k));
  const L = h.map((v, k) => {
    const x = k % n, y = k / n | 0, [u, w] = R(x - m, y - m);
    return { v, k, x, y, d: u + w };
  }).sort((p, r) => p.d - r.d);
  for (const { x, y } of L) face(top(x, y, 0), x + y & 1 ? "#a8764a" : "#96653c", lw * 0.7);
  const F = [[[1, 2], 1, 0], [[2, 3], 0, 1], [[3, 0], -1, 0], [[0, 1], 0, -1]].map(([e, x, y]) => {
    const [u, v] = R(x, y);
    return { e, x, y, on: u + v > 0.02, l: u - v };
  });
  for (const { v, k, x, y } of L) {
    for (let j = 1; j <= v; j++) for (const f of F) {
      if (!f.on) continue;
      const [p, r] = f.e.map((i) => at(x + K[i][0], y + K[i][1], j));
      const c = sides && f.y > 0 && y === n - 1 ? "#e0803c" : sides && f.x > 0 && x === n - 1 ? "#4f8fb0" : tone("#bd975c", -f.l * 0.1);
      face([p, r, [r[0], r[1] + q], [p[0], p[1] + q]], c, lw);
    }
    if (v) {
      face(top(x, y, v), bump === k && bt > 0 ? "#fff6dc" : "#f0dcb0", lw);
      if (big) {
        const [X, Y] = at(x, y, v);
        g.fillStyle = "rgba(150,110,60,.35)";
        for (const [u, w] of [[-0.3, 0], [0.25, -0.12], [0.05, 0.28]]) {
          g.beginPath();
          g.ellipse(X + u * a, Y + w * b, 3, 1.6, 0, 0, 7);
          g.fill();
        }
      }
    }
  }
  if (flag) {
    const [x, y] = flag, v = h[y * n + x], [X, Y] = at(x, y, v), s = big ? 1 : 0.62;
    g.beginPath();
    g.moveTo(X, Y);
    g.lineTo(X, Y - 36 * s);
    g.lineWidth = 4.4 * s;
    g.strokeStyle = INK;
    g.stroke();
    g.lineWidth = 2 * s;
    g.strokeStyle = "#e4cf9c";
    g.stroke();
    g.beginPath();
    g.moveTo(X, Y - 37 * s);
    g.lineTo(X + 24 * s, Y - 28 * s);
    g.lineTo(X, Y - 19 * s);
    g.closePath();
    g.fillStyle = "#d8402c";
    g.fill();
    g.strokeStyle = INK;
    g.lineWidth = 2 * s;
    g.stroke();
  }
}
function mini(g, s, i, n) {
  const h = s.h || s.sol, z = s.n === 3 ? 15 : 12;
  g.save();
  g.translate(70, 50 - s.n * z * 0.1);
  g.lineWidth = 1.4;
  iso(g, h, s.n, z, { ink: n ? "#e8d8b0" : INK });
  g.restore();
}
var flagAt, look_modern_default;
var init_look_modern = __esm({
  "../../../tmp/mind-release/games/sculpt/look-modern.js"() {
    init_rules();
    flagAt = (n, r) => {
      let x = 0, y = n - 1;
      for (let k = 0; k < r; k++) [x, y] = [n - 1 - y, x];
      return [x, y];
    };
    look_modern_default = (api, W) => {
      const { bits } = api;
      const P = place((g, X) => {
        wall(g, X, 700, "#7f8f86", { pat: 3 });
        desk(g, X, 668, "#8a5836");
        shade(g, 215, 742, 200, 40, 0.5);
        for (let k = 0; k < 2; k++) {
          g.beginPath();
          g.ellipse(215, 742 - k * 13, 190 - k * 4, 74 - k * 2, 0, 0, 7);
          g.fillStyle = wash(g, k ? "#b57a45" : "#7a4a2e", 25, 660, 380, 150);
          g.fill();
          mat(g, "wood", 0.9, 0.8);
          if (k) {
            for (const r of [0.9, 0.62, 0.34]) {
              g.beginPath();
              g.ellipse(215, 729, 186 * r, 72 * r, 0, 0, 7);
              line(g, 1.4, "rgba(60,30,14,.4)");
            }
            g.beginPath();
            g.ellipse(215, 729, 186, 72, 0, 0, 7);
          }
          line(g, 2.6);
        }
      }, {
        lamps: () => [[215, 560, 300, 0.9], [215, 200, 260, 0.8]],
        dress(g, X) {
          mallet(g, 66, 850, -0.24);
          chisel(g, 372, 852, -2.8);
          const R = rng2(8);
          for (let i = 0; i < 26; i++) {
            const x = 30 + R() * 370, y = 800 + R() * 36, r = 1.5 + R() * 4;
            shade(g, x + 1, y + 2, r * 1.2, r * 0.6, 0.4);
            poly(g, [[x - r, y], [x - r * 0.2, y - r], [x + r, y - r * 0.2], [x + r * 0.4, y + r * 0.7]], "#e2cfa6", 1);
          }
        }
      });
      return {
        on: {
          dust({ X, Y }) {
            bits.add(X, Y, 12, { v: 130, r: 4, g: 420, life: 0.8, col: ["#e6cfa0", "#c9a870", "#f3e2bd"] });
          },
          spark({ i }) {
            bits.add(80 + i * 90, 480, 9, { v: 140, r: 3, star: 1, life: 1, col: ["#ffe28a", "#fff"] });
          },
          burst({ x, y }) {
            bits.add(x, y, 14, { v: 130, r: 4, g: 420, life: 0.8, col: ["#e6cfa0", "#c9a870"] });
          }
        },
        back: (g) => P.back(g),
        draw(g, _, now, dt) {
          if (W.st.m) {
            card(g, 215, 214, 300, 196);
            g.save();
            g.translate(215, 214 + (W.n === 3 ? 32 : 34));
            iso(g, rot(W.st.h, W.n, W.st.r), W.n, W.n === 3 ? 31 : 24, { flag: flagAt(W.n, W.st.r) });
            g.restore();
            text(g, api.word("model"), 350, 136, 15, "#7a5a3a", { al: "right" });
          } else for (const [x, F, cur, c, t, flip] of [[322, W.st.F, front(W.h, W.n), "#e0803c", api.word("orangeShadow"), 0], [108, W.st.S, side(W.h, W.n), "#4f8fb0", api.word("blueShadow"), 1]]) {
            card(g, x, 208, 190, 176);
            const s = Math.min(150 / W.n, 120 / W.st.H), x0 = x - W.n * s / 2, y0 = 278;
            text(g, t, x, 136, 16, "#5a4030");
            for (let i = 0; i < W.n; i++) {
              const k = flip ? W.n - 1 - i : i;
              for (let j = 0; j < W.st.H; j++) {
                g.beginPath();
                g.rect(x0 + i * s, y0 - (j + 1) * s, s, s);
                if (j < F[k]) {
                  g.fillStyle = tone(c, -0.1);
                  g.fill();
                  line(g, 1.8);
                } else line(g, 1, "rgba(120,90,60,.28)");
                if (j < cur[k] && j >= F[k]) {
                  g.fillStyle = "rgba(90,60,40,.2)";
                  g.fill();
                }
              }
              if (cur[k] !== F[k] && cur[k] > 0) {
                g.beginPath();
                g.moveTo(x0 + i * s + 3, y0 - cur[k] * s);
                g.lineTo(x0 + (i + 1) * s - 3, y0 - cur[k] * s);
                line(g, 4, cur[k] < F[k] ? "#c4472f" : "#7a5a3a");
              }
            }
            g.beginPath();
            g.moveTo(x0 - 6, y0);
            g.lineTo(x0 + W.n * s + 6, y0);
            line(g, 2.6);
          }
          const tt = W.trn * Math.PI / 2;
          if (!W.st.m) for (const d of [-1, 1]) {
            const x = 215 + d * 172;
            g.beginPath();
            g.arc(x, 760, 20, 0, 7);
            g.fillStyle = "rgba(22,48,58,.82)";
            g.fill();
            g.beginPath();
            g.moveTo(x - d * 5, 751);
            g.lineTo(x + d * 5, 760);
            g.lineTo(x - d * 5, 769);
            line(g, 4, "#ffffff");
          }
          g.save();
          g.translate(W.O[0], W.OY);
          iso(g, W.h, W.n, W.Z, { th: W.th, big: 1, sides: !W.st.m, flag: W.st.m ? [0, W.n - 1] : null, bump: W.bump, bt: W.bt });
          g.restore();
          P.light(g, now);
          return bits.draw(g, dt) || W.bt > 0 || W.th !== tt;
        }
      };
    };
  }
});

// ../../../tmp/mind-release/games/sculpt/main.js
init_rules();
import { start } from "../../engines/round/1/round.js";

// ../../../tmp/mind-release/games/sculpt/text.js
var text_default = {
  help: ["المس عمودًا لتنحت مكعبه العلوي. زر التراجع يعيد المكعب.", "اسحب يمينًا أو يسارًا لتدير الكتلة في مراحل الظلال.", "في مراحل الظلال: يجب أن يطابق ظل الجهة البرتقالية وظل الجهة الزرقاء الرسمين، وأن يبقى العدد المطلوب من المكعبات.", "في مراحل المجسم: انحت مثل النموذج فوق، لكنه مدار. العلم الأحمر يدلك على الركن نفسه.", "ابدأ بالأعمدة التي يجب أن تكون قصيرة، فهي التي لا خيار فيها."],
  chapters: ["نحت الظلال", "المجسم المدار", "كبار النحّاتين"],
  about: (s) => s.m ? "مجسم مدار" : `ظلان · ${s.K} مكعبًا`.replace(/ (\d) مكعبًا/, " $1 مكعبات").replace(" 10 مكعبًا", " 10 مكعبات"),
  gold: "يد نحّات",
  model: "النموذج",
  orangeShadow: "ظل البرتقالي",
  blueShadow: "ظل الأزرق",
  tally: (n, K) => `المكعبات ${n} · المطلوب ${K}`,
  tooMuch: "نحتّ أكثر من اللازم، تراجع",
  undoFirst: "تراجع خطوة ثم اطلب التلميح",
  oneStar: "أعلى نتيجة الآن نجمة",
  hinted: "ضبطت لك عمودًا. أعلى نتيجة الآن نجمتان"
};

// ../../../tmp/mind-release/games/sculpt/sound.js
var sound_default = {
  turn(snd) {
    snd.air(300, 500, 0.3, 0, 0.16);
    snd.tone(110, 90, 0.2, 0, "triangle", 0.12);
  },
  no(snd) {
    snd.no();
  },
  chip(snd) {
    snd.tone(1900, 1400, 0.04, 0, "square", 0.04);
    snd.air(2600, 900, 0.12, 0, 0.3);
    snd.wood(0.6);
  },
  undo(snd) {
    snd.wood(0.6);
  },
  hinted(snd) {
    snd.wood(1);
  }
};

// ../../../tmp/mind-release/games/sculpt/main.js
start({ rules: rules_default, text: text_default, sound: sound_default, looks: { modern: () => Promise.resolve().then(() => (init_look_modern(), look_modern_exports)) } });
