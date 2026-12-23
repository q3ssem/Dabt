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

// ../../../tmp/mind-release/games/balance/stages.js
var stages_default;
var init_stages = __esm({
  "../../../tmp/mind-release/games/balance/stages.js"() {
    stages_default = [{ "arm": 3, "fix": [[2, 2]], "box": [1, 2], "q": -1, "sol": [[0, -2], [0, -1]] }, { "arm": 3, "fix": [[3, 2]], "box": [1, 3], "q": -1, "sol": [[0, -3], [0, -1]] }, { "arm": 3, "fix": [[3, 3]], "box": [3, 4], "q": -1, "sol": [[0, 1], [0, -3]] }, { "arm": 4, "fix": [[4, 5], [2, 2]], "box": [1, 3, 5], "q": -1, "sol": [[0, 3], [0, -4], [0, -3]] }, { "arm": 4, "fix": [[1, 5], [3, 1]], "box": [1, 3, 5], "q": -1, "sol": [[0, -4], [0, 2], [0, -2]] }, { "arm": 4, "fix": [[-4, 4], [-1, 2]], "box": [1, 2, 3], "q": -1, "sol": [[0, 1], [0, 4], [0, 3]] }, { "arm": 4, "fix": [[-3, 3], [3, 6]], "box": [1, 5, 6], "q": -1, "sol": [[0, -1], [0, -4], [0, 2]] }, { "arm": 4, "fix": [[4, 6], [-1, 1]], "box": [1, 4, 5], "q": 1, "sol": [[0, 3], [0, -4], [0, -2]] }, { "arm": 4, "fix": [[2, 1], [4, 6]], "box": [1, 2, 6], "q": -1, "sol": [[0, -4], [0, -2], [0, -3]] }, { "arm": 4, "fix": [[-1, 2], [-2, 1]], "box": [1, 2, 3, 7], "q": -1, "sol": [[0, 1], [0, -3], [0, -4], [0, 3]] }, { "arm": 4, "fix": [[3, 6], [4, 5]], "box": [1, 2, 3, 6], "q": -1, "sol": [[0, -1], [0, -2], [0, -3], [0, -4]] }, { "arm": 4, "fix": [[2, 7], [-2, 5]], "box": [2, 4, 6, 7], "q": 2, "sol": [[0, 1], [0, -4], [0, -3], [0, 4]] }, { "arm": 5, "fix": [[4, 2]], "box": [3, 4, 5, 7], "q": -1, "sub": { "d": 2, "arm": 2, "fix": [[1, 2]] }, "sol": [[1, 2], [1, -2], [0, -1], [0, -3]] }, { "arm": 5, "fix": [[1, 3]], "box": [1, 4, 5, 7], "q": -1, "sub": { "d": -3, "arm": 2, "fix": [[1, 3]] }, "sol": [[1, 2], [0, -1], [1, -1], [0, 4]] }, { "arm": 5, "fix": [[-2, 5], [2, 1]], "box": [4, 5, 6, 8], "q": -1, "sol": [[0, -5], [0, -4], [0, 4], [0, 3]] }, { "arm": 5, "fix": [[-4, 6]], "box": [1, 3, 6, 7], "q": 2, "sub": { "d": -3, "arm": 2, "fix": [[1, 2]] }, "sol": [[1, -2], [0, 2], [0, 1], [0, 3]] }, { "arm": 5, "fix": [[-2, 8]], "box": [1, 2, 4, 7], "q": -1, "sub": { "d": 3, "arm": 2, "fix": [[-2, 3]] }, "sol": [[0, -4], [1, -1], [1, 2], [0, -1]] }, { "arm": 5, "fix": [[4, 8], [5, 9]], "box": [3, 5, 7, 8], "q": -1, "sol": [[0, -5], [0, -2], [0, -4], [0, -3]] }, { "arm": 5, "fix": [[-5, 2]], "box": [1, 2, 8, 9, 9], "q": -1, "sub": { "d": -3, "arm": 2, "fix": [[-2, 3]] }, "sol": [[0, 4], [1, -1], [1, 1], [0, 2], [0, 3]] }, { "arm": 5, "fix": [[2, 3]], "box": [1, 3, 4, 4, 8], "q": 3, "sub": { "d": -2, "arm": 2, "fix": [[-2, 3]] }, "sol": [[1, 1], [1, -1], [0, -4], [1, 2], [0, 4]] }, { "arm": 5, "fix": [[-4, 1], [5, 9]], "box": [1, 2, 6, 7, 7], "q": -1, "sol": [[0, -5], [0, 2], [0, -2], [0, -3], [0, -1]] }, { "arm": 5, "fix": [[-4, 3]], "box": [5, 5, 6, 7, 9], "q": -1, "sub": { "d": -3, "arm": 2, "fix": [[2, 1]] }, "sol": [[0, 4], [0, 5], [0, 3], [1, 1], [1, -1]] }, { "arm": 5, "fix": [[-5, 9], [2, 2]], "box": [3, 4, 5, 5, 8], "q": -1, "sub": { "d": -3, "arm": 2, "fix": [[-2, 5]] }, "sol": [[0, 4], [0, 1], [0, 3], [1, 2], [0, 5]] }, { "arm": 5, "fix": [[-4, 9], [-3, 8], [4, 1]], "box": [2, 3, 5, 5, 6], "q": 3, "sol": [[0, -1], [0, 1], [0, 2], [0, 3], [0, 5]] }, { "arm": 5, "fix": [[2, 1], [3, 3]], "box": [1, 4, 4, 7, 9], "q": -1, "sub": { "d": -2, "arm": 2, "fix": [[1, 5]] }, "sol": [[1, 2], [0, 1], [0, 5], [1, -1], [0, -1]] }, { "arm": 5, "fix": [[-5, 11], [1, 2]], "box": [2, 2, 9, 10, 11], "q": -1, "sub": { "d": -2, "arm": 2, "fix": [[2, 4]] }, "sol": [[0, -3], [1, 1], [0, 4], [1, -1], [0, 5]] }, { "arm": 5, "fix": [[-3, 11], [1, 11], [-5, 9]], "box": [1, 3, 4, 5, 5, 6], "q": -1, "sol": [[0, -2], [0, -1], [0, 2], [0, 3], [0, 5], [0, 4]] }, { "arm": 5, "fix": [[2, 11], [1, 8]], "box": [4, 5, 7, 10, 10, 11], "q": 4, "sub": { "d": 3, "arm": 2, "fix": [[-1, 3]] }, "sol": [[1, -2], [0, 4], [0, -2], [0, -5], [0, -4], [1, 1]] }, { "arm": 5, "fix": [[-4, 12], [2, 8]], "box": [2, 3, 6, 8, 12, 12], "q": -1, "sub": { "d": -2, "arm": 2, "fix": [[-1, 4]] }, "sol": [[1, 2], [0, 4], [1, -2], [0, 1], [0, 5], [1, 1]] }, { "arm": 5, "fix": [[5, 12], [-5, 3], [2, 10]], "box": [3, 4, 6, 7, 8, 9], "q": -1, "sol": [[0, 1], [0, 3], [0, -1], [0, -2], [0, -3], [0, -4]] }];
  }
});

// ../../../tmp/mind-release/games/balance/rules.js
import { clamp, near, trail, spring } from "../../engines/math/1.js";
var PIVOT, SMALL, rules_default;
var init_rules = __esm({
  "../../../tmp/mind-release/games/balance/rules.js"() {
    init_stages();
    PIVOT = [215, 278];
    SMALL = 34;
    rules_default = {
      id: "balance",
      mode: "stages",
      stages: stages_default,
      sayY: 80,
      create(st, api) {
        const { emit, rnd } = api, hooks = [];
        for (let d = -st.arm; d <= st.arm; d++) if (d) hooks.push({ m: 0, d, fix: st.fix.find((f) => f[0] === d)?.[1], sub: st.sub?.d === d });
        if (st.sub) {
          for (let d = -st.sub.arm; d <= st.sub.arm; d++) if (d) hooks.push({ m: 1, d, fix: st.sub.fix.find((f) => f[0] === d)?.[1] });
        }
        const a = { v: 0 }, b = { v: 0 }, S = Math.min(54, 180 / st.arm), size = (w) => (st.arm > 4 ? 32 : 38) + Math.min(14, w * 1.3), W = { st, hooks, a, b, S, size, box: [], hand: null, over: null, won: 0, moves: 0, off: 0, offSmall: 0 };
        let log, hints, still = 0, groan = 0;
        const rack = () => {
          const B = W.box, f = B.length, w = Math.min(74, 392 / f);
          B.forEach((q, i) => {
            if (!q.h) {
              q.tx = 215 + ((f - 1) / 2 - i) * w;
              q.ty = 790 - size(q.w) / 2 + 14;
            }
          });
        };
        function start2() {
          W.box = st.box.map((w, i) => ({ w, i, h: null, x: 0, y: 0, tx: 0, ty: 0, r: 0, lock: 0 }));
          rack();
          W.box.forEach((q) => {
            q.x = q.tx;
            q.y = q.ty;
          });
          log = [];
          hints = 0;
          still = 0;
          W.won = 0;
          W.hand = null;
          W.moves = 0;
          api.wake();
        }
        const on = (h) => W.box.find((q) => q.h === h), wt = (h) => h.fix ?? on(h)?.w ?? 0, low = hooks.filter((h) => h.m), high = hooks.filter((h) => !h.m), sum1 = () => low.reduce((s, h) => s + wt(h), 0), t1 = () => low.reduce((s, h) => s + wt(h) * h.d, 0), t0 = () => high.reduce((s, h) => s + (h.sub ? sum1() : wt(h)) * h.d, 0);
        const pos = W.pos = (h) => {
          if (!h.m) return [PIVOT[0] + Math.cos(a.v) * h.d * S, PIVOT[1] + 15 * Math.cos(a.v) + Math.sin(a.v) * h.d * S];
          const [X, Y] = pos(hooks.find((q) => q.sub));
          return [X + Math.cos(b.v) * h.d * SMALL, Y + 104 + Math.sin(b.v) * h.d * SMALL];
        }, rope = W.rope = (h) => h.m ? 24 + (h.d & 1) * 40 : h.sub ? 98 : 30 + Math.abs(h.d) % 2 * 46;
        const free = (h) => h.fix === void 0 && !h.sub && (!on(h) || on(h) === W.hand);
        start2();
        return Object.assign(W, {
          start: start2,
          probe() {
            if (W.won || W.hand) return null;
            for (let i = 0; i < W.box.length; i++) {
              const [m, d] = st.sol[i], h = hooks.find((h2) => h2.m === m && h2.d === d);
              if (W.box[i].h !== h) {
                const [x, y] = pos(h);
                return { drag: [[W.box[i].x, W.box[i].y], [x, y + rope(h) + 44]], rest: 350 };
              }
            }
            return null;
          },
          undo() {
            if (W.won || !log.length) return emit("no");
            const [q, h] = log.pop();
            q.h = h;
            rack();
            emit("back");
            still = 0;
          },
          hint() {
            if (W.won) return;
            const B = W.box, q = B.find((q2, i) => !q2.lock && !(q2.h && q2.h.m === st.sol[i][0] && q2.h.d === st.sol[i][1])) || B.find((q2) => !q2.lock);
            if (!q) return;
            hints++;
            const [m, d] = st.sol[q.i], h = hooks.find((h2) => h2.m === m && h2.d === d), o = on(h);
            if (o && o !== q) o.h = null;
            q.h = h;
            q.lock = 1;
            log = [];
            rack();
            emit("placed");
            api.say("hint", void 0, hints);
          },
          down(x, y) {
            if (W.won) return;
            const q = near(W.box, x, y, 44);
            if (!q || q.lock) return q?.lock && emit("no");
            W.hand = q;
            q.from = q.h;
            q.h = null;
            q.tx = x;
            q.ty = y - 26;
            emit("lift");
            api.buzz(5);
          },
          move(x, y) {
            const q = W.hand;
            if (!q) return;
            q.tx = x;
            q.ty = y - 26;
            W.over = near(hooks.filter(free), q.tx, q.ty, 62, (h) => {
              const [X, Y] = pos(h);
              return [X, Y + rope(h) + 16];
            });
          },
          up() {
            const q = W.hand, o = W.over;
            if (!q) return;
            W.hand = null;
            if (o) {
              q.h = o;
              if (o !== q.from) {
                log.push([q, q.from]);
                W.moves++;
              }
              a.s = (a.s || 0) + Math.sign(o.d) * (o.m ? 0 : 0.05 + q.w * 0.012);
              emit("hang");
              api.buzz(8);
            } else {
              if (q.from) {
                log.push([q, q.from]);
                W.moves++;
              }
              emit("drop");
            }
            W.over = null;
            still = 0;
            rack();
          },
          step(dt) {
            const T0 = W.off = t0(), T1 = W.offSmall = st.sub ? t1() : 0, calm = api.calm;
            spring(a, clamp(T0 * 0.021, -0.3, 0.3), dt, 9.5, 2.9, calm);
            if (st.sub) spring(b, clamp(T1 * 0.035, -0.32, 0.32), dt, 17, 3.6, calm);
            groan -= dt;
            if (groan < 0 && Math.abs(a.s || 0) > 0.07 && !calm) {
              groan = 0.34 + rnd() * 0.3;
              emit("groan", { force: Math.min(1, Math.abs(a.s) * 3), pitch: rnd() });
            }
            if (W.box.every((q) => q.h) && !W.hand && !T0 && !T1 && !W.won && Math.abs(a.v) < 0.03) {
              still += dt;
              if (still > 0.7) {
                W.won = 1;
                emit("level");
                api.win(Math.max(1, 3 - hints));
              }
            } else still = 0;
            for (const q of W.box) {
              if (q === W.hand) continue;
              if (q.h) {
                const [X, Y] = pos(q.h);
                q.tx = X;
                q.ty = Y + rope(q.h) + size(q.w) / 2 + 3;
              }
              trail(q, dt, q.h ? 22 : 12, calm);
            }
            if (W.hand) trail(W.hand, dt, 17, calm);
          }
        });
      }
    };
  }
});

// ../../../tmp/mind-release/games/balance/look-modern.js
var look_modern_exports = {};
__export(look_modern_exports, {
  default: () => look_modern_default,
  mini: () => mini
});
import { place, pic, put, text, sign, INK, line, shade, disc, knob, BRASS, arrow, TAU, lifted, mat } from "../../engines/paint/1/play.js";
import { wood, box, poly } from "../../engines/paint/1/kit.js";
import { sky, sea, quay, hills, row, crate, lighthouse, palm } from "../../engines/paint/1/scene.js";
import { barrel, coil, rock } from "../../engines/paint/1/clutter.js";
function mini(g, s, i, n) {
  const c = n ? "#d8c193" : "#6b4a30";
  g.lineWidth = 4;
  g.lineCap = "round";
  g.strokeStyle = c;
  g.beginPath();
  g.moveTo(70, 26);
  g.lineTo(70, 88);
  g.moveTo(50, 90);
  g.lineTo(90, 90);
  const q = (i % 3 - 1) * 5;
  g.moveTo(14, 30 - q);
  g.lineTo(126, 30 + q);
  g.stroke();
  s.box.forEach((w, k) => {
    const x = 20 + k * 100 / Math.max(1, s.box.length - 1);
    g.fillStyle = WOODS[k % 6];
    g.beginPath();
    g.roundRect(x - 8, 48 + k % 2 * 8, 16, 16, 2);
    g.fill();
    g.lineWidth = 2;
    g.stroke();
    g.beginPath();
    g.moveTo(x, 30);
    g.lineTo(x, 48 + k % 2 * 8);
    g.stroke();
  });
}
var FLOOR, WOODS, look_modern_default;
var init_look_modern = __esm({
  "../../../tmp/mind-release/games/balance/look-modern.js"() {
    init_rules();
    FLOOR = 716;
    WOODS = ["#c08a4e", "#b5703e", "#cf9d58", "#a9683a", "#c47f45", "#b98a56"];
    look_modern_default = (api, W) => {
      const { bits } = api, { st, hooks, a, b, S, size, pos, rope } = W, P = place((g, X) => {
        sky(g, X, 560, { sun: [350, 176, 28] });
        hills(g, X, 566, 60, "#b08c6a", 8);
        row(g, { ...X, R: 200 }, 566, 60, { seed: 15, k: 0.55 });
        sea(g, X, 562, 700, "#358c98");
        lighthouse(g, 392, 584, 120, X.n);
        quay(g, X, FLOOR - 20);
      }, {
        lamps: () => [[392, 480, 110, 1], [215, 300, 260, 0.7], [215, 790, 260, 0.8]],
        dress(g, X) {
          barrel(g, 40, 838, 0.86);
          coil(g, 386, 846, 0.78);
          for (const [x, y, r, s] of [[352, 584, 9, 3], [424, 586, 11, 4]]) rock(g, x, y, r, s);
          palm(g, 366, 580, 46, 0.46);
        }
      });
      return {
        on: { level() {
          for (const x of [80, 215, 350]) bits.add(x, 250, 12, { v: 140, r: 3, star: 1, life: 1, col: ["#ffe28a", "#fff"] });
        } },
        back: (g) => P.back(g),
        draw(g, W2, now, dt) {
          const { box: B, hand, over, won, off: T0, offSmall: T1 } = W2;
          shade(g, 215, FLOOR + 4, 80, 13, 0.55);
          put(g, pic("bpost", 190, FLOOR - PIVOT[1] + 60, (g2) => {
            g2.translate(-215, -(PIVOT[1] + FLOOR) / 2);
            for (const s of [-1, 1]) poly(g2, [[215 + s * 20, FLOOR - 96], [215 + s * 34, FLOOR - 96], [215 + s * 80, FLOOR - 16], [215 + s * 56, FLOOR - 16]], "#6d4429", 2.6);
            wood(g2, 189, PIVOT[1] + 6, 52, FLOOR - PIVOT[1] - 14, "#6d4429", { r: 5, n: 90 });
            for (const y of [PIVOT[1] + 46, PIVOT[1] + 214, FLOOR - 110]) {
              box(g2, 184, y, 62, 17, 3, "#5f6d75", 2.4);
              for (const x of [193, 215, 237]) knob(g2, x, y + 8.5, 3, "#aab4b8");
            }
            box(g2, 128, FLOOR - 20, 174, 28, 6, "#8d8374", 2.8);
            mat(g2, "stone", 1);
            box(g2, 148, FLOOR - 30, 134, 14, 4, "#a59a88", 2.4);
            mat(g2, "stone", 1);
          }), 215, (PIVOT[1] + FLOOR) / 2);
          g.beginPath();
          g.arc(...PIVOT, 58, Math.PI + 0.5, TAU - 0.5);
          line(g, 11);
          line(g, 7, BRASS);
          for (let i = -5; i <= 5; i++) {
            const q = -Math.PI / 2 + i * 0.2;
            g.beginPath();
            g.moveTo(PIVOT[0] + Math.cos(q) * 55, PIVOT[1] + Math.sin(q) * 55);
            g.lineTo(PIVOT[0] + Math.cos(q) * 61, PIVOT[1] + Math.sin(q) * 61);
            line(g, 2);
          }
          const beam = (x, y, r, w, h, c) => {
            g.save();
            g.translate(x, y);
            g.rotate(r);
            g.drawImage(pic(`bm${w}`, w * 2 + 30, h + 14, (g2) => {
              wood(g2, -w - 10, -h / 2, w * 2 + 20, h, c, { r: 7, up: false, n: 60 });
              for (const s of [-1, 1]) {
                box(g2, s * w - 10 + s * 4, -h / 2 - 2.5, 20, h + 5, 4, BRASS, 2.2);
                if (h > 26) {
                  box(g2, s * w * 0.5 - 6, -h / 2 - 2, 12, h + 4, 2, "#5f6d75", 2);
                  for (const y2 of [-h * 0.3, h * 0.3]) knob(g2, s * w * 0.5, y2, 2.2, "#aab4b8");
                }
              }
            }), -w - 15, -h / 2 - 7, w * 2 + 30, h + 14);
            g.restore();
          };
          const hang = (h, w, c, o = {}) => {
            const [x, y] = pos(h), l = rope(h), sw = api.calm ? 0 : Math.sin(now / 520 + h.d) * 0.012 - (h.m ? b.s || 0 : a.s || 0) * 0.05, X = x + Math.sin(sw) * l, Y = y + Math.cos(sw) * l;
            g.beginPath();
            g.moveTo(x, y);
            g.lineTo(X, Y);
            line(g, 4);
            line(g, 2, "#e4cf9c");
            return [X, Y];
          }, draw = (x, y, w, c, r = 0, o = {}) => {
            const s = size(w);
            put(g, pic(`bx${w}${c}${o.q || ""}${o.lock || ""}`, 76, 76, (g2) => {
              crate(g2, -s / 2, -s / 2, s, s, c);
              if (o.lock) {
                g2.fillStyle = "rgba(40,46,52,.85)";
                g2.fillRect(-s / 2, -4, s, 9);
                g2.beginPath();
                g2.rect(-s / 2, -4, s, 9);
                line(g2, 1.4);
              }
              disc(g2, 0, 0, Math.max(10.5, s * 0.31), Math.max(10.5, s * 0.31), o.lock ? "#d8dcd8" : "#fbf0d6", 1.8);
              text(g2, o.q ? api.word("unknown") : String(w), 0, 0, 18, "#3a281e");
            }), x, y, 1, r);
          };
          for (const h of hooks.filter((h2) => !h2.m)) {
            const [x, y] = pos(h);
            if (h.sub) {
              const Y = y + 98;
              g.beginPath();
              g.moveTo(x, y);
              g.lineTo(x, Y);
              line(g, 5);
              line(g, 2.6, "#e4cf9c");
            } else if (h.fix !== void 0) {
              const [X, Y] = hang(h, h.fix);
              draw(X, Y + size(h.fix) / 2, h.fix, "#7f8a90", 0, { lock: 1 });
            } else {
              const [X, Y] = hang(h, 0);
              g.beginPath();
              g.arc(X, Y + 5, 5.5, -1.2, 3.4);
              line(g, 5);
              line(g, 2.4, over === h ? "#ffe28a" : "#d8d2c2");
              if (over === h) {
                g.beginPath();
                g.arc(X, Y + 18, 25, 0, 7);
                g.fillStyle = "rgba(255,226,130,.35)";
                g.fill();
                line(g, 2.4, "#ffe28a");
              }
            }
          }
          g.save();
          g.translate(6, 12);
          g.globalAlpha = 0.28;
          g.beginPath();
          g.translate(...PIVOT);
          g.rotate(a.v);
          g.roundRect(-st.arm * S - 10, -17, st.arm * S * 2 + 20, 34, 7);
          g.fillStyle = "#1c0e0a";
          g.fill();
          g.restore();
          beam(PIVOT[0], PIVOT[1], a.v, st.arm * S, 34, "#9a6238");
          for (const h of hooks.filter((h2) => !h2.m)) {
            const [x, y] = pos(h);
            const X = PIVOT[0] + Math.cos(a.v) * h.d * S, Y = PIVOT[1] + Math.sin(a.v) * h.d * S;
            disc(g, X, Y, 11, 11, BRASS, 1.8);
            text(g, String(Math.abs(h.d)), X, Y, 15, "#3a281e");
          }
          disc(g, ...PIVOT, 19, 19, "#5f6d75", 2.6);
          knob(g, ...PIVOT, 11);
          g.save();
          g.translate(...PIVOT);
          g.rotate(a.v);
          g.beginPath();
          g.moveTo(-6, -17);
          g.lineTo(0, -54);
          g.lineTo(6, -17);
          g.closePath();
          g.fillStyle = "#c4472f";
          g.fill();
          line(g, 2);
          g.restore();
          if (st.sub) {
            const [x, y0] = pos(hooks.find((q) => q.sub)), y = y0 + 104;
            for (const h of hooks.filter((h2) => h2.m)) {
              if (h.fix !== void 0) {
                const [X, Y] = hang(h, h.fix);
                draw(X, Y + size(h.fix) / 2, h.fix, "#7f8a90", 0, { lock: 1 });
              } else {
                const [X, Y] = hang(h, 0);
                g.beginPath();
                g.arc(X, Y + 5, 5, -1.2, 3.4);
                line(g, 4.6);
                line(g, 2.2, over === h ? "#ffe28a" : "#d8d2c2");
                if (over === h) {
                  g.beginPath();
                  g.arc(X, Y + 18, 23, 0, 7);
                  g.fillStyle = "rgba(255,226,130,.35)";
                  g.fill();
                  line(g, 2.4, "#ffe28a");
                }
              }
            }
            beam(x, y - 9, b.v, st.sub.arm * SMALL, 22, "#8a5432");
            for (const h of hooks.filter((h2) => h2.m)) {
              const [X, Y] = pos(h);
              knob(g, X, Y - 9, 3.6);
            }
            knob(g, x, y - 9, 8.5);
          }
          for (const q of B) {
            if (q === hand) continue;
            if (!q.h) shade(g, q.tx, 806, size(q.w) * 0.7, 6, 0.5);
            draw(q.x, q.y, q.w, WOODS[q.i % 6], q.r, { q: q.i === st.q && !won ? 1 : 0, lock: q.lock });
          }
          P.light(g, now);
          const d = T0 || T1;
          sign(g, 215, 160, 262, 46, d ? "#6d4429" : "#2f7a4c");
          if (!d) text(g, api.word("level", B.some((q) => !q.h)), 215, 160, 19);
          else {
            text(g, api.word("off", !T0, Math.abs(d)), 232, 160, 20);
            arrow(g, d > 0 ? 324 : 106, 160, d > 0 ? 0 : Math.PI, 13, "#ffd98a");
          }
          if (hand) lifted(g, hand, () => draw(hand.x, hand.y, hand.w, WOODS[hand.i % 6], hand.r, { q: hand.i === st.q ? 1 : 0 }), 1.1);
          bits.draw(g, dt);
        }
      };
    };
  }
});

// ../../../tmp/mind-release/games/balance/main.js
init_rules();
import { start } from "../../engines/round/1/round.js";

// ../../../tmp/mind-release/games/balance/text.js
var text_default = {
  help: ["علّق كل الصناديق على الخطاطيف حتى تستوي العارضة.", "أثر الصندوق = وزنه × بُعد الخطاف عن الوسط. صندوق 2 على البعد 3 يساوي صندوق 6 على البعد 1.", "اللوحة فوق تقول كم الفرق وإلى أي جهة تميل.", "العارضة الصغيرة يجب أن تستوي وحدها أيضًا، وثقلها كله على خطافها.", "الصندوق «؟» وزنه مجهول. علّقه واقرأ الفرق لتعرفه."],
  chapters: ["أول الأوزان", "عارضة تحت عارضة", "كبار الوزّانين"],
  gold: "ميزان دقيق",
  about: (s) => `${s.box.length === 2 ? "صندوقان" : s.box.length + " صناديق"}${s.sub ? " · عارضتان" : ""}${s.q >= 0 ? " · مجهول" : ""}`,
  hint: (n) => n > 1 ? "أعلى نتيجة الآن نجمة" : "علّقت لك صندوقًا. أعلى نتيجة الآن نجمتان",
  level: (rest) => rest ? "متزن، وبقيت صناديق" : "متزن",
  off: (small, n) => `${small ? "الصغيرة" : "الفرق"} ${n}`,
  unknown: "؟"
};

// ../../../tmp/mind-release/games/balance/sound.js
var sound_default = {
  lift(s) {
    s.tone(300, 420, 0.07, 0, "triangle", 0.14);
  },
  hang(s) {
    s.wood(0.9);
    s.tone(82, 44, 0.34, 0.02, "sine", 0.42);
    s.tone(2300, 1500, 0.07, 0.03, "triangle", 0.03);
    s.tone(520, 380, 0.09, 0, "triangle", 0.14);
  },
  drop(s) {
    s.wood(0.5);
  },
  placed(s) {
    s.wood(0.8);
  },
  back(s) {
    s.wood(0.5);
  },
  no(s) {
    s.no();
  },
  groan(s, { force, pitch }) {
    s.tone(74 + pitch * 26, 58, 0.3, 0, "sawtooth", 0.035 * force);
    s.air(260, 170, 0.26, 0, 0.07 * force);
  }
};

// ../../../tmp/mind-release/games/balance/main.js
start({ rules: rules_default, text: text_default, sound: sound_default, looks: { modern: () => Promise.resolve().then(() => (init_look_modern(), look_modern_exports)) } });
