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

// ../../../tmp/mind-release/games/boats/rules.js
function slide(rock, p, d, a, b) {
  let x = p % W, y = p / W | 0;
  for (; ; ) {
    const u = x + DX[d], v = y + DY[d], q = v * W + u;
    if (u < 0 || v < 0 || u >= W || v >= H || rock[q] || q === a || q === b) return y * W + x;
    x = u;
    y = v;
  }
}
function route(st, from) {
  const rock = new Uint8Array(N);
  st.rocks.forEach((p) => rock[p] = 1);
  const seen = new Int32Array(N * N * N).fill(-1), q = [from[0] * N * N + from[1] * N + from[2]];
  seen[q[0]] = -2;
  for (let i = 0; i < q.length; i++) {
    const s = q[i], p = [s / N / N | 0, (s / N | 0) % N, s % N];
    if (p[0] === st.goal[0] && (st.goal.length < 2 || p[1] === st.goal[1])) {
      const o = [];
      let k = s;
      while (seen[k] !== -2) {
        const v = seen[k];
        o.unshift(v % 12);
        k = v / 12 | 0;
      }
      return o;
    }
    for (let j = 0; j < 3; j++) for (let d = 0; d < 4; d++) {
      const n = slide(rock, p[j], d, p[(j + 1) % 3], p[(j + 2) % 3]);
      if (n === p[j]) continue;
      const z = p.slice();
      z[j] = n;
      const u = z[0] * N * N + z[1] * N + z[2];
      if (seen[u] === -1) {
        seen[u] = s * 12 + j * 4 + d;
        q.push(u);
      }
    }
  }
  return null;
}
var W, H, N, DX, DY;
var init_rules = __esm({
  "../../../tmp/mind-release/games/boats/rules.js"() {
    W = 7;
    H = 10;
    N = W * H;
    DX = [0, 1, 0, -1];
    DY = [-1, 0, 1, 0];
  }
});

// ../../../tmp/mind-release/games/boats/parts.js
var PARTS;
var init_parts = __esm({
  "../../../tmp/mind-release/games/boats/parts.js"() {
    PARTS = { hero: [0, 0, 174, 174], b1: [178, 0, 174, 174], b2: [356, 0, 174, 174], g0: [534, 0, 174, 174], g1: [712, 0, 174, 174], r0: [890, 0, 192, 192], r1: [1086, 0, 192, 192], r2: [0, 196, 192, 192], r3: [196, 196, 192, 192] };
  }
});

// ../../../tmp/mind-release/games/boats/look-modern.js
var look_modern_exports = {};
__export(look_modern_exports, {
  default: () => look_modern_default
});
import { settle, ring } from "../../engines/coast/1/motion.js";
import { scenery } from "../../engines/coast/1/scenery.js";
import { fit, dot, pool } from "../../engines/coast/1/mini.js";
import { pool as roped } from "../../engines/coast/1/slab.js";
function mini(g, S, n) {
  fit(g, 8, 11);
  g.translate(0.5, 0.5);
  pool(g, 7, 10, n);
  S.rocks.forEach((p) => dot(g, p, 7, 0.4, n ? "#93a3a5" : "#8c7a66"));
  S.goal.forEach((p, i) => {
    g.strokeStyle = i ? DOT.b1 : DOT.hero;
    g.lineWidth = 0.17;
    g.beginPath();
    g.arc(p % 7 + 0.5, (p / 7 | 0) + 0.5, 0.38, 0, 7);
    g.stroke();
  });
  S.boats.forEach((p, i) => {
    g.fillStyle = [DOT.hero, DOT.b1, DOT.b2][i];
    g.beginPath();
    g.ellipse(p % 7 + 0.5, (p / 7 | 0) + 0.5, 0.33, 0.56, 0, 0, 7);
    g.fill();
  });
}
var C, X, Y, DOT, look_modern_default;
var init_look_modern = __esm({
  "../../../tmp/mind-release/games/boats/look-modern.js"() {
    init_rules();
    init_parts();
    C = 58;
    X = 12;
    Y = 126;
    DOT = { hero: "#d4482f", b1: "#2d5fa6", b2: "#e6a62c" };
    look_modern_default = {
      low: "dark",
      packKey: (S, n) => n ? "n" : "d",
      ...scenery({ parts: PARTS, sea: true, board: (g, n, bg, u) => roped(g, +n, X, Y, C, W, H, bg, u) }),
      mini,
      create(b, st, api) {
        const rock = new Uint8Array(N);
        st.rocks.forEach((p2) => rock[p2] = 1);
        let p, log, dir, sel, run, press, next = null, glow, knock, turn;
        const cx = (q) => X + (q % W + 0.5) * C, cy = (q) => Y + ((q / W | 0) + 0.5) * C, start2 = () => {
          p = st.boats.slice();
          log = [];
          dir = [0, 0, 0];
          sel = 0;
          run = press = next = glow = null;
          knock = [null, null, null];
          turn = dir.map(() => ({ a: 0, z: 0, t: 0 }));
        };
        start2();
        const won = () => p[0] === st.goal[0] && (st.goal.length < 2 || p[1] === st.goal[1]);
        const heel = (j, now) => {
          const o = turn[j];
          return o.a + (o.z - o.a) * (api.calm ? 1 : settle((now - o.t) / 1e3, 1.7, 0.42));
        }, head = (j, d) => {
          const now = performance.now(), a = heel(j, now), z = d * Math.PI / 2;
          turn[j] = { a, z: a + Math.atan2(Math.sin(z - a), Math.cos(z - a)), t: now };
        };
        function hit(j, at, d, pow) {
          const u = at % W + DX[d], v = (at / W | 0) + DY[d], q = v * W + u, x = cx(at) + DX[d] * 27, y = cy(at) + DY[d] * 27, now = performance.now();
          knock[j] = { d, t: now, a: -4 - pow };
          api.buzz(8);
          if (u < 0 || v < 0 || u >= W || v >= H) {
            api.snd.sand(0.5 + pow * 0.08);
            b.wave(x, y, 6, 30, { flat: d % 2 ? 1 : 0.6 });
            b.burst(x, y, 9, { dir: Math.atan2(-DY[d], -DX[d]), arc: 2.4, v: 60, r: 3, o: 0.7, col: ["#f4e2b4", "#fff"] });
            return;
          }
          const o = p.findIndex((z, i) => i !== j && z === q);
          if (o >= 0) {
            api.snd.wood(0.6 + pow * 0.08);
            knock[o] = { d, t: now, a: 5 + pow };
            b.wave(cx(q), cy(q), 18, 44);
            b.wave(cx(at), cy(at), 18, 40, { wait: 0.08 });
          } else {
            api.snd.rock(0.5 + pow * 0.08);
            b.burst(x, y, 14, { dir: Math.atan2(-DY[d], -DX[d]), arc: 2.8, v: 120, g: 190, r: 3, col: ["#fff", "#d8fbf4"] });
            b.wave(cx(q), cy(q), 22, 42);
          }
        }
        function go(j, d, fast) {
          const n = slide(rock, p[j], d, p[(j + 1) % 3], p[(j + 2) % 3]);
          sel = j;
          glow = null;
          if (n === p[j]) {
            dir[j] = d;
            head(j, d);
            hit(j, p[j], d, 0);
            b.wake();
            return;
          }
          const cells = Math.abs(n % W - p[j] % W) + Math.abs((n / W | 0) - (p[j] / W | 0));
          log.push([j, p[j], dir[j]]);
          dir[j] = d;
          head(j, d);
          const ms = api.calm ? 60 : (170 + cells * 60) * (fast ? 0.8 : 1), me = run = { j, a: p[j], d, t: performance.now(), ms, cells, drop: 0 };
          p[j] = n;
          api.snd.glide(ms / 1e3);
          setTimeout(() => {
            if (run !== me && !me.end) return;
            hit(j, n, d, Math.min(5, cells));
            st.goal.forEach((q, i) => {
              if (p[i] === q && i === j) {
                api.snd.chime(i ? 2 : 4);
                b.burst(cx(q), cy(q), 16, { v: 100, r: 3, star: 1, life: 0.8, col: ["#ffe28a", "#fff"] });
                b.wave(cx(q), cy(q), 20, 52, { col: "#ffe28a", wait: 0.06 });
              }
            });
          }, ms);
          api.moves(log.length);
          if (won()) api.win(ms + 620);
          b.wake();
        }
        const near = (x, y) => {
          let k = -1, m = 40;
          p.forEach((q, j) => {
            const d = Math.hypot(cx(q) - x, cy(q) - y);
            if (d < m) {
              m = d;
              k = j;
            }
          });
          return k;
        };
        return {
          idle: true,
          par: st.par,
          moves: () => log.length,
          reset: start2,
          state: () => ({ p, log, dir }),
          load(s) {
            p = s.p;
            log = s.log;
            dir = s.dir;
            turn = dir.map((d) => ({ a: d * Math.PI / 2, z: d * Math.PI / 2, t: 0 }));
          },
          teach() {
            const m = st.sol[0], j = m >> 2, d = m & 3, x = cx(p[j]), y = cy(p[j]);
            sel = j;
            return [[x, y], [x + DX[d] * 62, y + DY[d] * 62]];
          },
          down(x, y) {
            if (api.busy()) return;
            const j = near(x, y);
            if (j >= 0) sel = j;
            press = { x, y, u: 0, v: 0 };
          },
          move(x, y) {
            if (!press || api.busy()) return;
            const u = x - press.x, v = y - press.y;
            press.u = u;
            press.v = v;
            if (Math.max(Math.abs(u), Math.abs(v)) < 15) return;
            press = null;
            const d = Math.abs(u) > Math.abs(v) ? u > 0 ? 1 : 3 : v > 0 ? 2 : 0;
            if (run) next = [sel, d];
            else go(sel, d);
          },
          // a pull made while a boat still sails waits for it
          up() {
            press = null;
          },
          undo() {
            if (!log.length) return;
            run = next = null;
            const [j, q, d] = log.pop();
            p[j] = q;
            dir[j] = d;
            head(j, d);
            sel = j;
            api.snd.glide(0.16);
            api.moves(log.length);
          },
          hint() {
            const r = route(st, p);
            if (!r?.length) return;
            sel = r[0] >> 2;
            glow = { j: sel, d: r[0] & 3, t: performance.now() };
            api.say(r.length === 1 ? api.word("lastPull") : api.word("tryThis"));
            b.wake();
          },
          solution: () => st.sol.map((m) => () => go(m >> 2, m & 3, 1)),
          pace: 820,
          draw(g, now) {
            const sway = (k, a) => api.calm ? 0 : Math.sin(now / 1e3 * 1.25 + k * 2.1) * a;
            st.goal.forEach((q, i) => b.put("g" + i, cx(q) + sway(i, 0.8), cy(q) + sway(i + 4, 1), { r: sway(i + 2, 0.07), lit: 1 }));
            st.goal.forEach((q, i) => {
              if (!run && p[i] === q) {
                const z = 42 + sway(i, 2), r = g.createRadialGradient(cx(q), cy(q), 14, cx(q), cy(q), z);
                r.addColorStop(0, "rgba(255,226,120,.85)");
                r.addColorStop(1, "rgba(255,226,120,0)");
                g.fillStyle = r;
                g.beginPath();
                g.arc(cx(q), cy(q), z, 0, 7);
                g.fill();
              }
            });
            let live = false;
            const pos = p.map((q, j) => [cx(q) + sway(j, 0.9), cy(q) + sway(j + 3, 1.1)]), tilt = p.map((_, j) => heel(j, now) + sway(j + 5, 0.035));
            knock.forEach((o, j) => {
              if (!o || api.calm) return;
              const e = (now - o.t) / 1e3, a = ring(e, 2.6, 0.24) * o.a;
              if (!a && e > 0.1) {
                knock[j] = null;
                return;
              }
              live = true;
              pos[j][0] += DX[o.d] * a;
              pos[j][1] += DY[o.d] * a;
              tilt[j] += ring(e, 2.1, 0.2) * 0.02 * o.a;
            });
            if (press && !run && Math.hypot(press.u, press.v) > 2) {
              const l = Math.hypot(press.u, press.v), m = Math.min(7, l * 0.5) / l;
              pos[sel][0] += press.u * m;
              pos[sel][1] += press.v * m;
              live = true;
            }
            if (run) {
              const o = run, k = Math.min(1, (now - o.t) / o.ms), e = k < 0.24 ? k * k / 0.4224 : (k - 0.12) / 0.88, x = cx(o.a), y = cy(o.a), u = cx(p[o.j]), v = cy(p[o.j]);
              live = true;
              if (k < 1) {
                pos[o.j] = [x + (u - x) * e, y + (v - y) * e];
                const L = Math.hypot(pos[o.j][0] - x, pos[o.j][1] - y), dx = DX[o.d], dy = DY[o.d];
                g.lineCap = "round";
                for (const s of [-1, 1]) for (let i = 0; i < 11; i++) {
                  const a = 16 + i * 9;
                  if (a > L) break;
                  const w = 5 + i * 2.1, f = 1 - i / 11;
                  g.strokeStyle = `rgba(240,255,250,${0.72 * f})`;
                  g.lineWidth = 3 - i * 0.2;
                  g.beginPath();
                  g.moveTo(pos[o.j][0] - dx * a - dy * w * s, pos[o.j][1] - dy * a + dx * w * s);
                  g.lineTo(pos[o.j][0] - dx * (a + 9) - dy * (w + 2.4) * s, pos[o.j][1] - dy * (a + 9) + dx * (w + 2.4) * s);
                  g.stroke();
                }
                if (L - o.drop > 11) {
                  o.drop = L;
                  for (const s of [-1, 1]) b.burst(pos[o.j][0] - dx * 20 + dy * 11 * s, pos[o.j][1] - dy * 20 + dx * 11 * s, 1, { dir: Math.atan2(dx * s - dy * 0.6, dy * s - dx * 0.6), arc: 1, v: 34, r: 3, grow: 1.2, life: 0.75, o: 0.75, col: "#f2fffb" });
                }
              } else {
                o.end = 1;
                run = null;
                if (next) {
                  const [j, d] = next;
                  next = null;
                  if (!api.busy()) setTimeout(() => run || api.busy() || go(j, d), 0);
                }
              }
            }
            st.rocks.forEach((q, i) => b.put("r" + (q * 7 + i) % 4, cx(q), cy(q), { s: 0.98 }));
            if (!run && !api.busy()) {
              g.strokeStyle = "rgba(255,255,255,.85)";
              g.lineWidth = 2;
              g.setLineDash([7, 7]);
              g.lineDashOffset = api.calm ? 0 : now / 90;
              g.beginPath();
              g.arc(...pos[sel], 28, 0, 7);
              g.stroke();
              g.setLineDash([]);
              g.lineDashOffset = 0;
            }
            for (const j of [2, 1, 0]) {
              const [x, y] = pos[j], a = tilt[j];
              g.fillStyle = "rgba(6,52,62,.26)";
              g.beginPath();
              g.ellipse(x + 4, y + 6, 13, 24, a, 0, 7);
              g.fill();
              b.put(j ? "b" + j : "hero", x, y, { r: a, s: 1.04, lit: 1 });
            }
            if (glow) {
              const [x, y] = pos[glow.j], k = (now - glow.t) % 700 / 700;
              if (api.pulse(g, x, y, 29, now - glow.t)) {
                live = true;
                api.arrow(g, x + DX[glow.d] * (34 + k * 20), y + DY[glow.d] * (34 + k * 20), glow.d * Math.PI / 2, 1 - k * 0.5);
              } else glow = null;
            }
            return live;
          }
        };
      }
    };
  }
});

// ../../../tmp/mind-release/games/boats/main.js
import { start } from "../../engines/coast/1/shell.js";

// ../../../tmp/mind-release/games/boats/stages.js
var stages_default = [
  { "w": 7, "h": 10, "par": 18, "rocks": [4, 5, 6, 10, 19, 27, 34, 38, 42, 44, 54, 61], "boats": [58, 20, 68], "goal": [23], "sol": [1, 0, 4, 9, 8, 11, 2, 7, 6, 1, 2, 8, 7, 9, 8, 11, 0, 3] },
  { "w": 7, "h": 10, "par": 20, "rocks": [8, 12, 13, 16, 18, 31, 32, 42, 46, 57, 59, 60, 67], "boats": [55, 65, 5], "goal": [17], "sol": [4, 7, 11, 10, 5, 9, 10, 3, 0, 3, 7, 8, 5, 1, 9, 8, 3, 0, 7, 2] },
  { "w": 7, "h": 10, "par": 22, "rocks": [2, 15, 27, 28, 29, 32, 33, 41, 56, 65], "boats": [69, 52, 40], "goal": [30, 11], "sol": [0, 3, 2, 1, 2, 11, 10, 9, 4, 5, 6, 7, 8, 0, 4, 5, 8, 9, 6, 7, 4, 5] },
  { "w": 7, "h": 10, "par": 23, "rocks": [1, 11, 13, 18, 25, 27, 43, 48, 49, 54, 66, 68, 69], "boats": [36, 55, 4], "goal": [20], "sol": [0, 1, 0, 6, 7, 6, 5, 9, 1, 2, 3, 4, 1, 11, 0, 10, 9, 8, 3, 2, 1, 0, 1] },
  { "w": 7, "h": 10, "par": 24, "rocks": [2, 3, 21, 23, 29, 34, 55, 56, 61, 65, 66], "boats": [13, 28, 5], "goal": [68, 44], "sol": [0, 6, 10, 3, 2, 1, 11, 10, 5, 4, 7, 6, 3, 4, 5, 6, 7, 6, 7, 4, 8, 5, 6, 7] },
  { "w": 7, "h": 10, "par": 26, "rocks": [5, 11, 21, 35, 39, 42, 47, 50, 52, 53, 62, 66], "boats": [38, 69, 55], "goal": [25], "sol": [0, 3, 2, 1, 7, 4, 5, 4, 8, 5, 4, 11, 2, 3, 8, 11, 10, 9, 10, 11, 0, 3, 2, 1, 2, 3] },
  { "w": 7, "h": 10, "par": 27, "rocks": [27, 41, 42, 45, 56, 58, 62, 67], "boats": [9, 4, 26], "goal": [24, 32], "sol": [0, 5, 1, 6, 7, 2, 5, 10, 2, 3, 8, 1, 10, 3, 0, 1, 0, 3, 9, 8, 11, 8, 1, 9, 6, 11, 4] },
  { "w": 7, "h": 10, "par": 28, "rocks": [25, 36, 46, 49, 56, 59, 62, 64], "boats": [23, 58, 51], "goal": [60, 23], "sol": [0, 1, 2, 6, 9, 10, 5, 4, 3, 2, 11, 6, 3, 8, 7, 4, 9, 10, 11, 10, 9, 8, 5, 6, 7, 6, 5, 4] },
  { "w": 7, "h": 10, "par": 30, "rocks": [23, 24, 27, 29, 31, 39, 41, 42, 43, 58, 63, 68], "boats": [64, 62, 45], "goal": [11], "sol": [1, 0, 4, 1, 0, 1, 2, 3, 9, 8, 9, 10, 1, 8, 11, 10, 9, 10, 9, 8, 7, 4, 7, 2, 5, 0, 3, 7, 4, 0] },
  { "w": 7, "h": 10, "par": 31, "rocks": [0, 4, 6, 24, 28, 36, 42, 48, 49, 63], "boats": [8, 55, 15], "goal": [59, 26], "sol": [6, 9, 2, 10, 11, 10, 7, 4, 1, 2, 1, 5, 6, 7, 6, 3, 4, 5, 6, 5, 8, 9, 10, 9, 6, 7, 6, 7, 4, 5, 4] },
  { "w": 7, "h": 10, "par": 33, "rocks": [3, 4, 13, 18, 26, 39, 40, 44, 46, 60, 63], "boats": [12, 20, 5], "goal": [53, 22], "sol": [2, 6, 1, 7, 2, 3, 10, 9, 10, 11, 0, 5, 4, 1, 8, 5, 10, 3, 8, 11, 4, 7, 10, 9, 10, 11, 8, 5, 6, 5, 6, 7, 4] },
  { "w": 7, "h": 10, "par": 36, "rocks": [7, 10, 26, 28, 34, 36, 38, 40, 44, 65, 66], "boats": [45, 24, 5], "goal": [46, 2], "sol": [4, 10, 11, 7, 6, 10, 5, 9, 6, 11, 4, 5, 8, 1, 10, 11, 8, 0, 7, 6, 7, 6, 5, 2, 3, 2, 1, 0, 7, 4, 5, 4, 3, 2, 1, 2] }
];

// ../../../tmp/mind-release/games/boats/text.js
var text_default = {
  goal: "أوقف القارب الأحمر على طوقه",
  unit: "نقلة",
  brief: "اسحب القارب فينزلق حتى يوقفه شيء. أوقف الأحمر على طوقه",
  first: "اسحب القارب، ولا يقف إلا إذا صدم شيئًا",
  names: ["مدخل الشعاب", "الصخرة السوداء", "طوقان", "الخليج الضيق", "توأم البحر", "ريح الشمال", "ثلاثة بحّارة", "ممر الدلافين", "شعاب المرجان", "الموج العالي", "رأس العاصفة", "العودة إلى المرسى"],
  help: ["اسحب أي قارب في اتجاه، فينزلق ولا يقف إلا عند صخرة أو قارب أو الشاطئ.", "أوقف القارب الأحمر على الطوق الأحمر. المرور فوقه لا يكفي.", "في المراحل الأخيرة للقارب الأزرق طوق أيضًا، ويجب أن يقف الاثنان معًا."],
  tips: [["two", (st) => st.goal.length > 1, "للقارب الأزرق طوق أيضًا، ويجب أن يقف الاثنان معًا"]],
  lastPull: "سحبة واحدة وتنتهي",
  tryThis: "جرّب هذا الاتجاه"
};

// ../../../tmp/mind-release/games/boats/main.js
start({ stages: stages_default, text: text_default, look: () => Promise.resolve().then(() => (init_look_modern(), look_modern_exports)) });
