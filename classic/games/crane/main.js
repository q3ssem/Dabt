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

// games/crane/stages.js
var stages_default;
var init_stages = __esm({
  "games/crane/stages.js"() {
    stages_default = [{ "cap": 4, "a": [[0], [2], [3, 1]], "b": [[0, 1, 2, 3], [], []], "min": 3, "sol": [[2, 0], [1, 0], [2, 0]] }, { "cap": 4, "a": [[], [1, 0], [2, 3]], "b": [[], [1, 0, 2, 3], []], "min": 3, "sol": [[2, 0], [2, 1], [0, 1]] }, { "cap": 4, "a": [[1], [2, 0], [3]], "b": [[], [2, 3, 0, 1], []], "min": 4, "sol": [[1, 0], [2, 1], [0, 1], [0, 1]] }, { "cap": 4, "a": [[1, 2], [3], [0]], "b": [[], [3, 0, 1, 2], []], "min": 4, "sol": [[2, 1], [0, 2], [0, 1], [2, 1]] }, { "cap": 4, "a": [[0, 1, 0], [2], []], "b": [[], [], [0, 0, 1, 2]], "min": 5, "sol": [[0, 2], [0, 1], [0, 2], [1, 2], [1, 2]] }, { "cap": 4, "a": [[0, 0], [], [2, 1]], "b": [[], [2, 1, 0, 0], []], "min": 5, "sol": [[2, 0], [2, 1], [0, 1], [0, 1], [0, 1]] }, { "cap": 4, "a": [[1, 1, 2], [], [0, 0]], "b": [[1, 2, 0, 0], [1], []], "min": 5, "sol": [[0, 2], [0, 1], [2, 0], [2, 0], [2, 0]] }, { "cap": 4, "a": [[1], [0], [1, 0, 2]], "b": [[], [1, 2, 0, 0], [1]], "min": 6, "sol": [[0, 2], [1, 0], [2, 1], [2, 1], [0, 1], [2, 1]] }, { "cap": 3, "a": [[0], [1], [0, 2], [1]], "b": [[], [], [1, 0], [2, 1, 0]], "min": 6, "sol": [[3, 0], [2, 3], [0, 3], [2, 3], [1, 2], [0, 2]] }, { "cap": 3, "a": [[0, 1], [], [], [3, 0, 2]], "b": [[], [], [0, 1], [2, 3, 0]], "min": 7, "sol": [[3, 0], [3, 2], [3, 1], [0, 3], [0, 2], [1, 3], [0, 3]] }, { "cap": 3, "a": [[2, 0], [1], [3, 0], []], "b": [[], [3, 0], [0, 1, 2], []], "min": 7, "sol": [[1, 0], [2, 3], [2, 1], [3, 2], [0, 2], [0, 1], [0, 2]] }, { "cap": 3, "a": [[0, 2], [3], [1], [0]], "b": [[3, 0], [], [], [2, 1, 0]], "min": 7, "sol": [[2, 1], [3, 2], [0, 3], [1, 3], [0, 3], [1, 0], [2, 0]] }, { "cap": 3, "a": [[2, 1, 0], [0, 3], [1], []], "b": [[], [2, 1, 1], [0, 3, 0], []], "min": 8, "sol": [[2, 3], [0, 2], [0, 3], [1, 2], [1, 2], [0, 1], [3, 1], [3, 1]] }, { "cap": 3, "a": [[1, 3], [], [2], [0, 1, 0]], "b": [[1, 2, 1], [], [], [3, 0, 0]], "min": 8, "sol": [[0, 1], [2, 0], [3, 2], [3, 0], [3, 2], [1, 3], [2, 3], [2, 3]] }, { "cap": 3, "a": [[0], [0, 1], [2, 3, 1], []], "b": [[], [], [3, 1, 2], [0, 0, 1]], "min": 9, "sol": [[0, 3], [1, 0], [1, 3], [2, 3], [2, 0], [2, 1], [0, 2], [0, 2], [1, 2]] }, { "cap": 3, "a": [[3], [], [1, 2], [1, 0, 0]], "b": [[1, 2, 3], [], [0, 1, 0], []], "min": 9, "sol": [[0, 1], [2, 1], [2, 0], [1, 0], [1, 0], [3, 1], [3, 2], [3, 2], [1, 2]] }, { "cap": 3, "a": [[1], [], [0, 0, 3], [1, 2]], "b": [[0, 1, 0], [], [3, 1, 2], []], "min": 9, "sol": [[0, 1], [2, 3], [2, 0], [1, 0], [2, 0], [3, 2], [3, 1], [3, 2], [1, 2]] }, { "cap": 3, "a": [[], [2, 0, 0], [1], [1, 3]], "b": [[], [0, 1, 2], [], [0, 1, 3]], "min": 10, "sol": [[1, 0], [1, 2], [1, 2], [0, 1], [3, 0], [3, 1], [2, 1], [2, 3], [2, 3], [0, 3]] }, { "cap": 3, "a": [[4], [3, 0, 0], [1], [1, 2]], "b": [[0], [2, 3, 0], [], [1, 1, 4]], "min": 10, "sol": [[0, 2], [1, 0], [1, 0], [1, 0], [3, 1], [0, 1], [0, 1], [2, 0], [2, 3], [0, 3]] }, { "cap": 3, "a": [[2], [], [0, 1, 0], [4, 1, 3]], "b": [[0, 4, 1], [], [3, 0], [2, 1]], "min": 11, "sol": [[0, 1], [2, 0], [2, 1], [2, 0], [3, 2], [0, 2], [3, 2], [3, 0], [1, 0], [1, 3], [2, 3]] }, { "cap": 3, "a": [[0, 2], [0], [3, 1], [1, 4]], "b": [[1], [3, 4, 0], [], [0, 2, 1]], "min": 11, "sol": [[0, 2], [3, 0], [3, 0], [1, 3], [2, 3], [2, 3], [2, 1], [0, 2], [0, 1], [0, 1], [2, 0]] }, { "cap": 3, "a": [[1, 0], [], [4, 3], [1, 0, 2]], "b": [[4, 0], [1, 1], [], [0, 2, 3]], "min": 11, "sol": [[0, 2], [0, 1], [3, 0], [3, 0], [3, 1], [0, 1], [2, 3], [0, 3], [2, 3], [2, 0], [1, 0]] }, { "cap": 3, "a": [[4], [0, 3], [1], [2, 0, 1]], "b": [[], [4, 3], [0, 1], [0, 1, 2]], "min": 12, "sol": [[1, 0], [2, 0], [1, 2], [3, 2], [3, 1], [3, 2], [1, 3], [0, 3], [0, 3], [0, 1], [3, 1], [2, 3]] }, { "cap": 3, "a": [[3, 0], [1, 0], [1, 4], [2]], "b": [[2, 0, 3], [0, 1], [4, 1], []], "min": 12, "sol": [[0, 1], [0, 2], [3, 0], [1, 0], [1, 0], [1, 3], [0, 1], [2, 0], [2, 3], [2, 1], [3, 2], [3, 2]] }, { "cap": 3, "a": [[3], [4, 0, 1], [2], [0, 1]], "b": [[0, 2, 3], [], [0], [4, 1, 1]], "min": 13, "sol": [[0, 2], [1, 2], [1, 0], [1, 0], [3, 1], [3, 1], [0, 3], [2, 3], [2, 1], [2, 0], [1, 0], [1, 2], [1, 3]] }, { "cap": 3, "a": [[1, 1], [2], [0, 3], [2, 4, 0]], "b": [[0, 1, 2], [], [2, 0], [1, 3, 4]], "min": 13, "sol": [[0, 1], [0, 1], [3, 0], [3, 0], [3, 0], [1, 3], [2, 3], [2, 1], [0, 2], [0, 3], [1, 2], [1, 0], [1, 0]] }, { "cap": 3, "a": [[2], [1, 2, 4], [1, 0], [3, 0]], "b": [[1, 3, 1], [2, 0, 4], [], [2, 0]], "min": 13, "sol": [[0, 2], [1, 0], [1, 3], [1, 0], [3, 1], [3, 1], [0, 3], [0, 1], [3, 0], [3, 0], [2, 3], [2, 3], [2, 0]] }, { "cap": 3, "a": [[2], [4, 0], [1, 1, 0], [2, 3]], "b": [[], [2, 0], [0, 3, 1], [2, 4, 1]], "min": 13, "sol": [[0, 1], [2, 0], [1, 0], [1, 3], [2, 0], [2, 1], [3, 2], [3, 2], [1, 2], [1, 3], [0, 3], [0, 1], [0, 1]] }, { "cap": 3, "a": [[0], [4, 1, 1], [3, 2, 0], [2]], "b": [[], [0, 2, 3], [2, 1], [0, 4, 1]], "min": 13, "sol": [[0, 3], [1, 0], [1, 0], [1, 0], [3, 1], [3, 1], [2, 3], [0, 3], [0, 3], [2, 0], [2, 1], [0, 2], [0, 2]] }, { "cap": 3, "a": [[4, 2], [0, 1, 2], [0, 1, 3], []], "b": [[2, 2], [3, 0, 1], [4, 1, 0], []], "min": 13, "sol": [[0, 3], [0, 3], [1, 0], [1, 3], [1, 0], [2, 1], [2, 0], [2, 1], [3, 1], [3, 2], [0, 2], [0, 2], [3, 0]] }];
  }
});

// games/crane/rules.js
import { clamp } from "../../engines/math/1.js";
var RAIL, FLOOR, BH, rules_default;
var init_rules = __esm({
  "games/crane/rules.js"() {
    init_stages();
    RAIL = 312;
    FLOOR = 742;
    BH = 46;
    rules_default = {
      id: "crane",
      mode: "stages",
      stages: stages_default,
      sayY: 180,
      create(st, api) {
        const { emit } = api;
        const N = st.a.length, GAP = N === 3 ? 122 : 100, X = (i) => 215 + (i - (N - 1) / 2) * GAP, BW = GAP - 14;
        let S, held, tr, rope, log, moves, hints, won, busy, plan;
        function start2() {
          S = st.a.map((t) => t.slice());
          held = null;
          tr = { x: X(0), tx: X(0), sw: 0, sv: 0 };
          rope = { v: 40, to: 40 };
          log = [];
          moves = 0;
          hints = 0;
          won = 0;
          busy = null;
          hud();
          api.wake();
        }
        const hud = () => api.hud(api.word("tally", moves, st.min)), topY = (i) => FLOOR - S[i].length * BH - BH / 2 - 4, eq = () => S.every((t, i) => t.join() === st.b[i].join());
        start2();
        const act = (i, f) => {
          busy = { i, f, ph: "go" };
          tr.tx = X(i);
        };
        function tap(i) {
          if (won || busy) return;
          if (held === null) {
            if (!S[i].length) return emit("no");
            act(i, "up");
          } else {
            if (S[i].length >= st.cap) {
              api.say(api.word("full", st.cap), 1500);
              return emit("no");
            }
            act(i, "down");
          }
          emit("hoist");
        }
        const drop = (i) => {
          const c = held.c;
          S[i].push(c);
          if (held.from !== i) {
            moves++;
            log.push([held.from, i]);
          }
          held = null;
          emit("land");
          api.buzz(12);
          emit("dust", { X, i, S });
          hud();
          if (eq()) {
            won = 1;
            for (let k = 0; k < N; k++) emit("spark", { X, k });
            const x = moves - st.min;
            api.win(hints ? Math.max(1, 2 - (hints > 1)) : x <= 0 ? 3 : x <= 2 ? 2 : 1, x <= 0 && !hints ? api.word("least") : api.word("tallyEnd", moves, st.min));
          }
        };
        const solve = () => {
          const key = (s) => s.map((t) => t.join("")).join("|"), A = /* @__PURE__ */ new Map([[key(S), null]]), B = /* @__PURE__ */ new Map([[key(st.b), null]]);
          let fa = [S], fb = [st.b.map((t) => t.slice())];
          while (fa.length && fb.length) {
            const fwd = fa.length <= fb.length, mine = fwd ? A : B, other = fwd ? B : A, z = [];
            for (const t of fwd ? fa : fb) {
              const f = mine.get(key(t));
              for (let a = 0; a < N; a++) if (t[a].length) {
                for (let b = 0; b < N; b++) if (a !== b && t[b].length < st.cap) {
                  const u = t.slice();
                  u[a] = t[a].slice(0, -1);
                  u[b] = [...t[b], t[a].at(-1)];
                  const k = key(u);
                  if (mine.has(k)) continue;
                  const m = fwd ? f || [a, b] : null;
                  mine.set(k, m);
                  if (other.has(k)) return fwd ? m : A.get(k) || [b, a];
                  z.push(u);
                }
              }
            }
            if (fwd) fa = z;
            else fb = z;
          }
          return null;
        };
        return {
          /* what the look may see */
          N,
          get S() {
            return S;
          },
          st,
          X,
          get held() {
            return held;
          },
          get busy() {
            return busy;
          },
          topY,
          BW,
          get plan() {
            return plan;
          },
          get tr() {
            return tr;
          },
          get rope() {
            return rope;
          },
          idle: true,
          start: start2,
          get probe() {
            return () => {
              if (won || busy) return null;
              const k = held ? st.sol[log.length][1] : st.sol[log.length][0];
              return { tap: [X(k), 620], rest: 60 };
            };
          },
          undo() {
            if (won || busy) return emit("no");
            if (held) {
              act(held.from, "down");
              return;
            }
            if (!log.length) return emit("no");
            const [a, b] = log.pop();
            S[a].push(S[b].pop());
            moves--;
            hud();
            emit("undo");
          },
          hint() {
            if (won || busy || held) return;
            const m = solve();
            if (!m) return;
            hints++;
            plan = { m, t: 4 };
            api.say(hints > 1 ? api.word("oneStar") : api.word("hinted"));
          },
          down(x, y) {
            if (y < 270 || y > 850) return;
            let b = 0;
            for (let i = 0; i < N; i++) if (Math.abs(x - X(i)) < Math.abs(x - X(b))) b = i;
            tap(b);
          },
          step(dt) {
            const o = tr.x;
            const sp = api.calm ? 9 : 7;
            tr.x += clamp((tr.tx - tr.x) * Math.min(1, dt * sp), -1250 * dt, 1250 * dt);
            if (Math.abs(tr.tx - tr.x) < 0.4) tr.x = tr.tx;
            const vx = (tr.x - o) / (dt || 0.016);
            tr.sv += (-tr.sw * 34 - tr.sv * 3.4 - (vx - (tr.pv || 0)) * 0.11) * dt;
            tr.pv = vx;
            tr.sw = api.calm ? 0 : clamp(tr.sw + tr.sv * dt, -0.4, 0.4);
            if (busy) {
              const b = busy;
              if (b.ph === "go" && Math.abs(tr.x - tr.tx) < 5) {
                b.ph = "dn";
                rope.to = topY(b.i) + (b.f === "up" ? BH : 0) - RAIL - BH / 2 - 8;
                emit("swing");
              } else if (b.ph === "dn" && Math.abs(rope.v - rope.to) < 2) {
                if (b.f === "up") {
                  held = { c: S[b.i].pop(), from: b.i };
                  emit("clank");
                } else drop(b.i);
                b.ph = "up";
                rope.to = 40;
              } else if (b.ph === "up" && rope.v < (b.f === "up" ? 110 : 160)) busy = null;
            }
            rope.v += clamp((rope.to - rope.v) * Math.min(1, dt * 9), -1150 * dt, 1150 * dt);
            if (plan) plan.t -= dt;
            if (!(plan && plan.t > 0 && !busy)) {
              if (plan?.t <= 0) plan = null;
            }
          }
        };
      }
    };
  }
});

// games/crane/look-modern.js
var look_modern_exports = {};
__export(look_modern_exports, {
  default: () => look_modern_default,
  mini: () => mini
});
import { card, put, place, pic } from "../../engines/paint/1/play.js";
import { line, box, rr, disc, wood, fade, INK, knob, wash, tone } from "../../engines/paint/1/kit.js";
import { sky, hills, sea, lighthouse, quay, crate } from "../../engines/paint/1/scene.js";
import { rock, barrel, coil } from "../../engines/paint/1/clutter.js";
function mini(g, s, i, n) {
  const S = s.b.length, w = Math.min(30, 116 / S);
  g.strokeStyle = n ? "#d8c193" : INK;
  g.lineWidth = 1.8;
  s.b.forEach((t, k) => {
    const x = 70 + (k - (S - 1) / 2) * (w + 3);
    t.forEach((c, j) => {
      g.fillStyle = COL[c];
      g.beginPath();
      g.roundRect(x - w / 2, 80 - (j + 1) * 15, w, 14, 2);
      g.fill();
      g.stroke();
    });
    g.beginPath();
    g.moveTo(x - w / 2, 82);
    g.lineTo(x + w / 2, 82);
    g.stroke();
  });
}
var COL, look_modern_default;
var init_look_modern = __esm({
  "games/crane/look-modern.js"() {
    init_rules();
    COL = ["#c8452e", "#3a73ad", "#e0a63c", "#4c8f5a", "#8a4f92", "#2f9a94"];
    look_modern_default = (api, W) => {
      const { bits } = api;
      const P = place((g, E) => {
        sky(g, E, 560, { sun: [60, 210, 24] });
        hills(g, E, 566, 60, "#b08c6a", 8);
        sea(g, E, 562, 720, "#358c98");
        lighthouse(g, 396, 586, 100, E.n);
        quay(g, E, FLOOR - 16, { posts: 0 });
        for (const x of [14, 416]) {
          wood(g, x - 11, RAIL - 10, 22, FLOOR - RAIL + 14, "#6f7f88", { r: 2 });
          for (let y = RAIL + 20; y < FLOOR - 40; y += 56) {
            g.beginPath();
            g.moveTo(x - 8, y);
            g.lineTo(x + 8, y + 40);
            g.moveTo(x + 8, y);
            g.lineTo(x - 8, y + 40);
            line(g, 2.4, fade(INK, 0.5));
          }
        }
        wood(g, E.L - 6, RAIL - 16, E.R - E.L + 12, 20, "#7f929b", { r: 2, up: false });
        for (let x = Math.floor(E.L / 40) * 40; x < E.R; x += 40) knob(g, x, RAIL - 6, 2.8);
        for (let i = 0; i < W.N; i++) {
          rr(g, W.X(i) - W.BW / 2 - 4, FLOOR - 3, W.BW + 8, 13, 3);
          g.fillStyle = wash(g, "#c9b48e", W.X(i) - 50, FLOOR, 100, 13);
          g.fill();
          line(g, 2.2);
        }
      }, {
        lamps: () => [[396, 500, 100, 1], [14, 300, 120, 0.8], [416, 300, 120, 0.8], [215, 640, 300, 0.8], [215, 200, 230, 0.4]],
        dress(g, X) {
          for (const [x, y, r, s] of [[372, 588, 9, 3], [424, 590, 10, 4]]) rock(g, x, y, r, s);
          barrel(g, 40, 866, 0.84);
          coil(g, 388, 862, 0.78);
        }
      });
      const cont = (c) => pic(`ct${c}${W.N}`, W.BW + 10, BH + 10, (g) => {
        crate(g, -W.BW / 2, -BH / 2, W.BW, BH, COL[c], 1);
        for (const a of [-1, 1]) for (const b of [-1, 1]) box(g, a * (W.BW / 2 - 5) - 4, b * (BH / 2 - 5) - 4, 8, 8, 1, tone(COL[c], -0.3), 1.4);
      });
      return {
        on: {
          dust({ X, i, S }) {
            bits.add(X(i), FLOOR - (S[i].length - 1) * BH, 7, { v: 60, r: 4, grow: 1.4, life: 0.5, o: 0.4, col: "#e8dcc0" });
          },
          spark({ X, k }) {
            bits.add(X(k), 560, 9, { v: 140, r: 3, star: 1, life: 1, col: ["#ffe28a", "#fff"] });
          }
        },
        back: (g) => P.back(g),
        draw(g, _, now, dt) {
          card(g, 215, 206, W.N * 74 + 40, 132);
          W.S.forEach((_2, i) => {
            const x = 215 + (i - (W.N - 1) / 2) * 74;
            g.beginPath();
            g.moveTo(x - 32, 258);
            g.lineTo(x + 32, 258);
            line(g, 3);
            W.st.b[i].forEach((c, j) => box(g, x - 30, 256 - (j + 1) * 24, 60, 23, 3, COL[c], 2));
          });
          W.S.forEach((t, i) => t.forEach((c, j) => put(g, cont(c), W.X(i), FLOOR - j * BH - BH / 2 - 4)));
          if (W.held && !W.busy) {
            for (let i = 0; i < W.N; i++) if (W.S[i].length < W.st.cap) {
              const y = W.topY(i);
              rr(g, W.X(i) - W.BW / 2, y - BH / 2, W.BW, BH, 4);
              g.setLineDash([8, 7]);
              line(g, 2.4, "rgba(255,244,205,.8)");
              g.setLineDash([]);
            }
          }
          if (W.plan && W.plan.t > 0 && !W.busy) {
            const [a, b] = W.plan.m;
            const y = Math.min(W.topY(a), W.topY(b)) - 30;
            g.beginPath();
            g.moveTo(W.X(a), W.topY(a) + 16);
            g.quadraticCurveTo((W.X(a) + W.X(b)) / 2, y - 60, W.X(b), W.topY(b));
            line(g, 9);
            line(g, 5, "#ffd257");
            disc(g, W.X(b), W.topY(b), 9, 9, "#ffd257", 2.4);
          }
          const hx = W.tr.x + Math.sin(W.tr.sw) * W.rope.v;
          const hy = RAIL + Math.cos(W.tr.sw) * W.rope.v;
          for (const s of [-9, 9]) {
            g.beginPath();
            g.moveTo(W.tr.x + s, RAIL);
            g.lineTo(hx + s * 0.8, hy);
            line(g, 3.6);
            line(g, 1.6, "#d8d2c2");
          }
          wood(g, W.tr.x - 34, RAIL - 24, 68, 28, "#e0a63c", { r: 6, up: false });
          for (const s of [-20, 20]) disc(g, W.tr.x + s, RAIL - 6, 8, 8, "#4a4a4a", 2.2);
          g.save();
          g.translate(hx, hy);
          g.rotate(-W.tr.sw * 0.8);
          box(g, -W.BW * 0.4, -2, W.BW * 0.8, 11, 3, "#5f6d75", 2.2);
          for (const s of [-1, 1]) box(g, s * W.BW * 0.38 - 4, 5, 8, 11, 2, "#5f6d75", 1.8);
          if (W.held) put(g, cont(W.held.c), 0, BH / 2 + 8);
          g.restore();
          P.light(g, now);
          bits.draw(g, dt);
        }
      };
    };
  }
});

// games/crane/main.js
init_rules();
import { start } from "../../engines/round/1/round.js";

// games/crane/text.js
var text_default = {
  help: ["اللوحة فوق هي الشكل المطلوب.", "المس كومة لترفع حاويتها العليا، ثم المس الكومة التي تنزلها فيها.", "لا ترفع إلا حاوية واحدة، ولكل كومة ارتفاع أقصى.", "ثلاث نجوم إذا وصلت بأقل عدد من النقلات."],
  chapters: ["أول الرفعات", "رصيف أوسع", "سادة الرافعة"],
  about: (s) => `${s.a.flat().length} حاويات · أقلها ${s.min}`,
  gold: "أقل عدد ممكن",
  tally: (moves, min) => `النقلات ${moves} · الأقل ${min}`,
  full: (n) => `الكومة ممتلئة، أقصاها ${n}`,
  least: "أقل عدد ممكن من النقلات.",
  tallyEnd: (moves, min) => `نقلاتك ${moves}، والأقل ${min}.`,
  oneStar: "أعلى نتيجة الآن نجمة",
  hinted: "انقل كما يشير السهم. أعلى نتيجة الآن نجمتان"
};

// games/crane/sound.js
var sound_default = {
  swing(snd) {
    snd.air(300, 200, 0.3, 0, 0.12);
  },
  clank(snd) {
    snd.tone(300, 220, 0.1, 0, "triangle", 0.25);
    snd.wood(0.5);
  },
  no(snd) {
    snd.no();
  },
  hoist(snd) {
    snd.tone(120, 150, 0.3, 0, "sawtooth", 0.04);
  },
  land(snd) {
    snd.wood(1);
    snd.tone(88, 50, 0.2, 0, "sine", 0.4);
  },
  undo(snd) {
    snd.wood(0.5);
  }
};

// games/crane/main.js
start({ rules: rules_default, text: text_default, sound: sound_default, looks: { modern: () => Promise.resolve().then(() => (init_look_modern(), look_modern_exports)) } });
