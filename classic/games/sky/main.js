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

// ../../../tmp/mind-release/games/sky/rules.js
function clash(st, m) {
  const bad = /* @__PURE__ */ new Set();
  for (const l of LINES) {
    for (let i = 0; i < l.length - 2; i++) {
      const a = m[l[i]];
      if (a !== null && a === m[l[i + 1]] && a === m[l[i + 2]]) [0, 1, 2].forEach((k) => bad.add(l[i + k]));
    }
    for (const v of [0, 1]) {
      const c = l.filter((p) => m[p] === v);
      if (c.length > l.length / 2) c.forEach((p) => bad.add(p));
    }
  }
  for (const [a, b, k] of st.lk) if (m[a] !== null && m[b] !== null && m[a] === m[b] !== !!k) {
    bad.add(a);
    bad.add(b);
  }
  return bad;
}
function spread(st, m) {
  for (let go = true; go; ) {
    go = false;
    const put = (p, v) => {
      if (m[p] === null) {
        m[p] = v;
        go = true;
      }
    };
    for (const l of LINES) {
      for (let i = 0; i < l.length - 2; i++) {
        const t = [l[i], l[i + 1], l[i + 2]], e = t.filter((p) => m[p] === null), f = t.filter((p) => m[p] !== null);
        if (e.length === 1 && m[f[0]] === m[f[1]]) put(e[0], 1 - m[f[0]]);
      }
      for (const v of [0, 1]) if (l.filter((p) => m[p] === v).length === l.length / 2) l.forEach((p) => put(p, 1 - v));
    }
    for (const [a, b, k] of st.lk) {
      if (m[a] !== null) put(b, k ? m[a] : 1 - m[a]);
      if (m[b] !== null) put(a, k ? m[b] : 1 - m[b]);
    }
    if (clash(st, m).size) return false;
  }
  return true;
}
var W, H, N, LINES;
var init_rules = __esm({
  "../../../tmp/mind-release/games/sky/rules.js"() {
    W = 6;
    H = 10;
    N = 60;
    LINES = [...Array.from({ length: H }, (_, y) => Array.from({ length: W }, (_2, x) => y * W + x)), ...Array.from({ length: W }, (_, x) => Array.from({ length: H }, (_2, y) => y * W + x))];
  }
});

// ../../../tmp/mind-release/games/sky/parts.js
var PARTS;
var init_parts = __esm({
  "../../../tmp/mind-release/games/sky/parts.js"() {
    PARTS = { shut: [0, 0, 174, 174], sun: [178, 0, 174, 174], moon: [356, 0, 174, 174], lock: [534, 0, 174, 174], eq: [712, 0, 84, 84], no: [800, 0, 84, 84] };
  }
});

// ../../../tmp/mind-release/games/sky/look-modern.js
var look_modern_exports = {};
__export(look_modern_exports, {
  default: () => look_modern_default
});
import { ease, settle, ring } from "../../engines/coast/1/motion.js";
import { scenery } from "../../engines/coast/1/scenery.js";
import { fit, dot, soft } from "../../engines/coast/1/mini.js";
import { slab } from "../../engines/coast/1/slab.js";
function mini(g, S, n) {
  fit(g, 6, 10);
  for (let p = 0; p < 60; p++) if (S.giv.includes(p)) {
    dot(g, p, 6, 0.43, S.sol[p] ? "#f0a52c" : "#3a64a0");
  } else dot(g, p, 6, 0.13, soft(n));
  S.lk.forEach(([a, z, k]) => {
    g.fillStyle = k ? "#b98a2c" : "#c8492f";
    g.beginPath();
    g.arc((a % 6 + z % 6) / 2 + 0.5, ((a / 6 | 0) + (z / 6 | 0)) / 2 + 0.5, 0.17, 0, 7);
    g.fill();
  });
}
var C, X, Y, look_modern_default;
var init_look_modern = __esm({
  "../../../tmp/mind-release/games/sky/look-modern.js"() {
    init_rules();
    init_parts();
    C = 58;
    X = 41;
    Y = 124;
    look_modern_default = {
      low: "dark",
      scored: false,
      packKey: (S, n) => n ? "n" : "d",
      ...scenery({ parts: PARTS, board: (g, n) => slab(g, +n, X, Y, C, W, H) }),
      mini,
      create(b, st, api) {
        let m, log, turn, glow, bad, buzzAt = 0;
        const cx = (p) => X + (p % W + 0.5) * C, cy = (p) => Y + ((p / W | 0) + 0.5) * C, start2 = () => {
          m = Array(N).fill(null);
          st.giv.forEach((p) => m[p] = st.sol[p]);
          log = [];
          turn = /* @__PURE__ */ new Map();
          glow = null;
          bad = /* @__PURE__ */ new Set();
        };
        start2();
        function set(p, v, quiet) {
          const now = performance.now(), was = bad.size, a = m[p];
          turn.set(p, { a, t: now });
          m[p] = v;
          bad = clash(st, m);
          a === null ? api.snd.hinge(true) : v === null ? api.snd.hinge(false) : api.snd.air(700, 1700, 0.22, 0, 0.1, 1.4);
          if (v !== null) api.snd.chime(v ? 4 : 1, quiet ? 0.3 : 0.55);
          if (bad.size > was) {
            buzzAt = now;
            setTimeout(() => bad.size && api.snd.no(), 190);
          }
          api.buzz(6);
          api.moves(m.filter((v2) => v2 !== null).length);
          b.wake();
          if (!m.includes(null)) {
            if (!bad.size) api.win(700);
            else api.say(api.word("clashLeft"));
          }
        }
        const spill = (g, x, y, v, a) => {
          if (a <= 0) return;
          const r = g.createRadialGradient(x, y, 16, x, y, 47), c = v ? "255,186,82" : "132,176,255";
          r.addColorStop(0, `rgba(${c},${a})`);
          r.addColorStop(1, `rgba(${c},0)`);
          g.fillStyle = r;
          g.fillRect(x - 47, y - 47, 94, 94);
        };
        return {
          par: N,
          count: () => m.filter((v) => v !== null).length,
          scored: false,
          moves: () => log.length,
          reset: start2,
          state: () => ({ m, log }),
          load(s) {
            m = s.m;
            log = s.log;
            bad = clash(st, m);
          },
          teach: () => {
            let p = m.indexOf(null);
            for (let q = 0; q < N; q++) if (m[q] === null) {
              const t = m.slice();
              t[q] = 1 - st.sol[q];
              if (clash(st, t).size) {
                p = q;
                break;
              }
            }
            return [[cx(p), cy(p)]];
          },
          down(x, y) {
            if (api.busy()) return;
            const c = Math.floor((x - X) / C), r = Math.floor((y - Y) / C);
            if (c < 0 || r < 0 || c >= W || r >= H) return;
            const p = r * W + c;
            glow = null;
            if (st.giv.includes(p)) {
              api.snd.wood(0.6);
              api.say(api.word("fixed"));
              turn.set(p, { a: m[p], t: performance.now(), knock: 1 });
              b.wake();
              return;
            }
            log.push([p, m[p]]);
            set(p, m[p] === null ? 1 : m[p] === 1 ? 0 : null);
          },
          undo() {
            if (log.length) {
              const [p, v] = log.pop();
              set(p, v);
            }
          },
          hint() {
            const e = m.findIndex((v, p2) => v !== null && v !== st.sol[p2]);
            if (e >= 0) {
              glow = { p: e, t: performance.now(), c: "#e0341f" };
              api.say(api.word("wrong"));
              b.wake();
              return;
            }
            const easy = m.slice();
            let p = -1;
            for (let q = 0; q < N && p < 0; q++) if (m[q] === null) {
              const t = m.slice();
              t[q] = 1 - st.sol[q];
              if (clash(st, t).size) p = q;
            }
            if (p < 0) {
              for (let q = 0; q < N && p < 0; q++) if (easy[q] === null) {
                const t = m.slice();
                t[q] = 1 - st.sol[q];
                if (!spread(st, t)) p = q;
              }
            }
            if (p < 0) p = m.indexOf(null);
            if (p >= 0) {
              glow = { p, t: performance.now() };
              api.say(api.word("settled"));
              b.wake();
            }
          },
          solution: () => st.sol.flatMap((v, p) => st.giv.includes(p) ? [] : [() => {
            log.push([p, m[p]]);
            set(p, v, 1);
          }]),
          pace: 110,
          draw(g, now) {
            let live = false;
            const card = (v) => v ? "sun" : "moon", dark = api.night;
            g.globalCompositeOperation = dark ? "lighter" : "source-over";
            for (let p = 0; p < N; p++) if (m[p] !== null) {
              const t = turn.get(p), k = t && !api.calm ? Math.min(1, (now - t.t) / 420) : 1;
              spill(g, cx(p), cy(p), m[p], k * (dark ? m[p] ? 0.5 : 0.24 : m[p] ? 0.42 : 0.2));
            }
            g.globalCompositeOperation = "source-over";
            const q0 = (now - buzzAt) / 1e3, shiver = buzzAt && !api.calm && q0 < 0.6 ? ring(q0, 9, 0.12) * 2.6 : 0;
            if (buzzAt && q0 < 0.6) live = true;
            for (let p = 0; p < N; p++) {
              const x = cx(p) + (bad.has(p) ? shiver : 0), y = cy(p), t = turn.get(p), e = t ? (now - t.t) / 1e3 : 9;
              let v = m[p];
              if (t && (api.calm || e > 0.75)) turn.delete(p);
              else if (t) live = true;
              if (!t || api.calm || t.knock) {
                const n = t?.knock ? ring(e, 6, 0.2) * 0.05 : 0;
                if (n) {
                  g.save();
                  g.translate(x, y);
                  g.rotate(n);
                  b.put(v === null ? "shut" : card(v), 0, 0, { lit: v !== null });
                  g.restore();
                } else b.put(v === null ? "shut" : card(v), x, y, { lit: v !== null });
              } else if (t.a === null || v === null) {
                const open = t.a === null, f = Math.min(1.08, open ? settle(e, 1.9, 0.5) : 1 - ease(e / 0.24)), w = open ? 1 - f : 1 - f, c = Math.cos(Math.max(0, Math.min(1.12, f)) * Math.PI / 2), n = v ?? t.a;
                if (open || e < 0.24) b.put(card(n), x, y, { lit: 1 });
                const slam = open ? 0 : e > 0.24 ? ring(e - 0.24, 5, 0.2) * 0.06 : 0, h = 58 * (1 + (1 - Math.abs(c)) * 0.07), half = 29 * (open || e < 0.24 ? Math.abs(c) : 1 - Math.abs(slam));
                if (half > 0.6 && !(open && e > 0.5)) {
                  g.fillStyle = "rgba(30,16,8,.3)";
                  g.fillRect(x - 27 + half, y - 26, 5 * (1 - Math.abs(c)) + 1, 52);
                  b.part("shut", 0, 0.5, x - 29, y - h / 2, half, h);
                  b.part("shut", 0.5, 1, x + 29 - half, y - h / 2, half, h);
                }
              } else {
                const f = ease(e / 0.34);
                b.put(card(v), x, y, { lit: 1 });
                if (f < 1) {
                  g.save();
                  g.beginPath();
                  g.rect(x - 26, y - 26, 52, 52);
                  g.clip();
                  b.put(card(t.a), x, y + f * 56, { lit: 1 });
                  g.restore();
                }
              }
              if (st.giv.includes(p)) b.put("lock", x, y, { lit: 1 });
              if (bad.has(p)) {
                g.strokeStyle = "rgba(255,240,214,.9)";
                g.lineWidth = 5.5;
                g.strokeRect(x - 25, y - 25, 50, 50);
                g.strokeStyle = "#e0341f";
                g.lineWidth = 3;
                g.strokeRect(x - 25, y - 25, 50, 50);
              }
            }
            for (const [a, c, k] of st.lk) {
              const s = bad.has(a) && bad.has(c) && shiver ? 1.08 + Math.abs(shiver) * 0.06 : 1.08;
              b.put(k ? "eq" : "no", (cx(a) + cx(c)) / 2, (cy(a) + cy(c)) / 2, { lit: 1, s });
            }
            if (glow) live = api.pulse(g, cx(glow.p), cy(glow.p), 27, now - glow.t, glow.c) || live;
            return live;
          }
        };
      }
    };
  }
});

// ../../../tmp/mind-release/games/sky/main.js
import { start } from "../../engines/coast/1/shell.js";

// ../../../tmp/mind-release/games/sky/stages.js
var stages_default = [
  { "giv": [8, 7, 5, 29, 39, 20], "lk": [[15, 16, 0], [34, 40, 0], [48, 49, 1], [33, 34, 1], [2, 8, 1], [24, 30, 0], [38, 44, 0], [31, 37, 1]], "sol": [1, 0, 0, 1, 0, 1, 1, 0, 0, 1, 0, 1, 0, 1, 1, 0, 1, 0, 1, 1, 0, 0, 1, 0, 1, 0, 0, 1, 0, 1, 0, 1, 1, 0, 0, 1, 0, 1, 1, 0, 1, 0, 1, 0, 0, 1, 1, 0, 0, 0, 1, 1, 0, 1, 0, 1, 1, 0, 1, 0], "deep": 19 },
  { "giv": [32, 17, 22, 55, 54], "lk": [[48, 49, 0], [18, 24, 1], [16, 17, 1], [56, 57, 0], [1, 7, 1], [38, 39, 0], [23, 29, 0], [40, 46, 1]], "sol": [1, 1, 0, 1, 0, 0, 1, 1, 0, 1, 0, 0, 0, 0, 1, 0, 1, 1, 1, 1, 0, 0, 1, 0, 1, 0, 0, 1, 0, 1, 0, 0, 1, 1, 0, 1, 0, 1, 1, 0, 1, 0, 1, 0, 0, 1, 1, 0, 0, 1, 1, 0, 0, 1, 0, 0, 1, 0, 1, 1], "deep": 18 },
  { "giv": [28, 47, 57, 27], "lk": [[15, 21, 0], [58, 59, 1], [0, 1, 1], [19, 25, 0], [38, 44, 1], [14, 20, 1], [9, 10, 1], [4, 10, 0], [48, 49, 1]], "sol": [1, 1, 0, 1, 0, 0, 0, 1, 0, 1, 1, 0, 1, 0, 1, 0, 0, 1, 0, 0, 1, 1, 0, 1, 0, 1, 0, 1, 1, 0, 1, 1, 0, 0, 1, 0, 1, 0, 1, 0, 0, 1, 0, 0, 1, 1, 0, 1, 1, 1, 0, 0, 1, 0, 0, 0, 1, 0, 1, 1], "deep": 16 },
  { "giv": [41, 4, 34], "lk": [[18, 24, 1], [56, 57, 1], [40, 46, 1], [21, 27, 0], [45, 51, 1], [14, 15, 0], [0, 6, 1], [54, 55, 0], [9, 15, 1]], "sol": [1, 0, 1, 0, 1, 0, 1, 0, 1, 1, 0, 0, 0, 1, 0, 1, 0, 1, 1, 1, 0, 0, 1, 0, 1, 0, 1, 1, 0, 0, 0, 1, 1, 0, 0, 1, 0, 1, 0, 0, 1, 1, 1, 0, 0, 1, 1, 0, 0, 0, 1, 1, 0, 1, 0, 1, 0, 0, 1, 1], "deep": 17 },
  { "giv": [29, 47, 22, 20, 59, 55], "lk": [[31, 37, 1], [6, 7, 0], [14, 20, 0], [12, 18, 0], [26, 32, 1], [57, 58, 1], [4, 5, 1], [45, 51, 0], [30, 36, 0]], "sol": [0, 0, 1, 0, 1, 1, 0, 1, 0, 1, 1, 0, 1, 1, 0, 1, 0, 0, 0, 0, 1, 0, 1, 1, 1, 0, 0, 1, 1, 0, 1, 1, 0, 1, 0, 0, 0, 1, 1, 0, 0, 1, 0, 0, 1, 0, 1, 1, 1, 1, 0, 1, 0, 0, 1, 0, 1, 0, 0, 1], "deep": 20 },
  { "giv": [8, 52, 40, 20], "lk": [[2, 3, 1], [38, 44, 1], [52, 58, 1], [55, 56, 0], [9, 10, 0], [13, 19, 1], [18, 24, 1], [11, 17, 1]], "sol": [1, 1, 0, 0, 1, 0, 1, 0, 0, 1, 0, 1, 0, 1, 1, 0, 0, 1, 1, 1, 0, 0, 1, 0, 1, 0, 1, 1, 0, 0, 0, 1, 0, 1, 0, 1, 0, 0, 1, 0, 1, 1, 1, 0, 1, 1, 0, 0, 0, 1, 0, 1, 1, 0, 0, 0, 1, 0, 1, 1], "deep": 18 },
  { "giv": [48, 7, 5, 58], "lk": [[20, 26, 0], [36, 42, 1], [18, 24, 0], [19, 25, 1], [40, 41, 0], [30, 36, 0], [34, 35, 1], [6, 7, 1], [46, 47, 0]], "sol": [0, 1, 1, 0, 0, 1, 0, 0, 1, 1, 0, 1, 1, 0, 0, 1, 1, 0, 0, 1, 1, 0, 0, 1, 1, 1, 0, 1, 0, 0, 0, 0, 1, 0, 1, 1, 1, 1, 0, 0, 1, 0, 1, 0, 0, 1, 0, 1, 0, 1, 1, 0, 1, 0, 1, 0, 0, 1, 1, 0], "deep": 17 },
  { "giv": [17, 53, 56], "lk": [[38, 44, 0], [18, 24, 1], [0, 1, 0], [54, 55, 1], [40, 41, 1], [48, 49, 1], [37, 43, 0], [10, 11, 1], [15, 21, 1]], "sol": [1, 0, 0, 1, 0, 1, 1, 1, 0, 1, 0, 0, 0, 1, 1, 0, 1, 0, 1, 0, 1, 0, 0, 1, 1, 1, 0, 1, 0, 0, 0, 1, 0, 1, 1, 0, 0, 0, 1, 0, 1, 1, 1, 1, 0, 1, 0, 0, 0, 0, 1, 0, 1, 1, 0, 0, 1, 0, 1, 1], "deep": 22 },
  { "giv": [34, 21, 53, 2, 49], "lk": [[14, 20, 1], [54, 55, 1], [47, 53, 0], [9, 15, 1], [6, 12, 1], [31, 32, 0], [46, 52, 1], [19, 20, 1]], "sol": [0, 1, 0, 0, 1, 1, 1, 0, 0, 1, 0, 1, 1, 0, 1, 1, 0, 0, 0, 1, 1, 0, 1, 0, 1, 0, 0, 1, 0, 1, 0, 0, 1, 0, 1, 1, 0, 1, 0, 1, 1, 0, 1, 0, 1, 1, 0, 0, 0, 1, 1, 0, 0, 1, 1, 1, 0, 0, 1, 0], "deep": 16 },
  { "giv": [34, 46, 24, 56, 55], "lk": [[37, 43, 0], [30, 31, 1], [10, 16, 1], [28, 29, 0], [4, 5, 1], [58, 59, 0], [24, 25, 1], [54, 55, 0], [48, 49, 1]], "sol": [0, 0, 1, 0, 1, 1, 1, 0, 1, 0, 0, 1, 1, 1, 0, 1, 0, 0, 0, 0, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1, 1, 1, 0, 1, 0, 0, 1, 1, 0, 0, 1, 0, 0, 0, 1, 0, 1, 1, 1, 1, 0, 1, 0, 0, 0, 1, 0, 1, 1, 0], "deep": 18 },
  { "giv": [12, 49, 5, 41], "lk": [[17, 23, 1], [1, 7, 0], [34, 35, 1], [52, 58, 1], [14, 20, 0], [28, 29, 1], [39, 40, 1], [54, 55, 0]], "sol": [0, 0, 1, 0, 1, 1, 0, 1, 0, 0, 1, 1, 1, 0, 1, 1, 0, 0, 1, 0, 0, 1, 1, 0, 0, 1, 0, 0, 1, 1, 1, 0, 1, 1, 0, 0, 0, 1, 1, 0, 0, 1, 1, 1, 0, 0, 1, 0, 1, 0, 1, 1, 0, 0, 0, 1, 0, 1, 0, 1], "deep": 22 },
  { "giv": [5, 44, 40, 53, 26], "lk": [[49, 55, 1], [36, 37, 0], [15, 16, 1], [30, 36, 1], [50, 56, 1], [2, 8, 0], [32, 33, 1], [18, 24, 0], [4, 10, 0]], "sol": [1, 0, 1, 1, 0, 0, 1, 0, 0, 1, 1, 0, 0, 1, 1, 0, 0, 1, 0, 0, 1, 1, 0, 1, 1, 0, 0, 1, 1, 0, 0, 1, 0, 0, 1, 1, 0, 1, 1, 0, 0, 1, 1, 0, 1, 1, 0, 0, 1, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 1], "deep": 24 }
];

// ../../../tmp/mind-release/games/sky/text.js
var text_default = {
  goal: "وزّع الشموس والأقمار بالتساوي",
  unit: "نافذة",
  brief: "افتح كل نافذة على شمس أو قمر، بالتساوي ومن دون ثلاثة متشابهة متجاورة",
  first: "المس النافذة: مرة للشمس، ومرتين للقمر",
  names: ["نافذة الجدة", "شروق", "أول الهلال", "بيت الحارة", "نصف الشهر", "شمس الظهيرة", "سماء متقلبة", "ليلة النصف", "كسوف", "دوران الفلك", "خسوف", "آخر الشهر"],
  help: ["المس النافذة لتفتح على شمس، ثم قمر، ثم تُغلق.", "في كل صف 3 شموس و3 أقمار، وفي كل عمود 5 و5. ولا تتجاور ثلاث نوافذ متشابهة.", "علامة = بين نافذتين تعني أنهما متشابهتان، وعلامة × تعني أنهما مختلفتان. النوافذ ذات الزوايا النحاسية ثابتة."],
  tips: [["rows", () => true, "في كل صف 3 شموس و3 أقمار، وفي كل عمود 5 و5"], ["link", (st) => st.lk.length > 0, "علامة = تعني متشابهتين، وعلامة × تعني مختلفتين"]],
  clashLeft: "بقي تعارض في النوافذ المعلّمة",
  fixed: "هذه النافذة ثابتة",
  wrong: "هذه النافذة ليست في مكانها",
  settled: "هذه النافذة محسومة الآن"
};

// ../../../tmp/mind-release/games/sky/main.js
start({ stages: stages_default, text: text_default, look: () => Promise.resolve().then(() => (init_look_modern(), look_modern_exports)) });
