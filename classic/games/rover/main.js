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

// games/rover/stages.js
var stages_default;
var init_stages = __esm({
  "games/rover/stages.js"() {
    stages_default = [{ "w": 4, "h": 4, "s": [1, 0, 0], "e": [0, 1], "b": [], "r": [[3, 2], [1, 3], [2, 2]], "m": 4, "p": 0, "sol": ["LFLF", ""] }, { "w": 4, "h": 4, "s": [3, 1, 2], "e": [1, 0], "b": [], "r": [[0, 2], [3, 2], [0, 3]], "m": 5, "p": 0, "sol": ["RFFRF", ""] }, { "w": 4, "h": 4, "s": [1, 3, 2], "e": [0, 0], "b": [], "r": [[3, 0], [3, 1], [3, 2], [1, 1]], "m": 6, "p": 0, "sol": ["RFRFFF", ""] }, { "w": 4, "h": 4, "s": [2, 1, 0], "e": [2, 3], "b": [[3, 1]], "r": [[0, 2], [1, 2], [1, 3], [0, 1]], "m": 7, "p": 0, "sol": ["RFRFFRF", ""] }, { "w": 4, "h": 4, "s": [1, 3, 1], "e": [0, 3], "b": [[2, 2]], "r": [[2, 1], [3, 0], [2, 0], [3, 1], [1, 1]], "m": 8, "p": 0, "sol": ["FLFLFFLF", ""] }, { "w": 5, "h": 5, "s": [0, 3, 1], "e": [4, 0], "b": [[2, 3]], "r": [[1, 2], [1, 4], [4, 1], [0, 2], [2, 1]], "m": 9, "p": 0, "sol": ["FFFLFFFRF", ""] }, { "w": 5, "h": 5, "s": [1, 3, 1], "e": [0, 0], "b": [[1, 0], [2, 3]], "r": [[4, 4], [1, 4], [3, 1], [2, 0], [4, 1], [4, 0]], "m": 10, "p": 0, "sol": ["FLFFLFRFLF", ""] }, { "w": 5, "h": 5, "s": [1, 0, 3], "e": [0, 2], "b": [[1, 2], [3, 1]], "r": [[4, 4], [0, 3], [2, 3], [2, 1], [4, 1], [3, 3]], "m": 11, "p": 0, "sol": ["LLFFRFFRFFF", ""] }, { "w": 5, "h": 5, "s": [4, 4, 3], "e": [0, 0], "b": [[3, 2], [2, 1]], "r": [[3, 0], [3, 1], [0, 2], [4, 0], [2, 3], [1, 2], [0, 3]], "m": 12, "p": 0, "sol": ["FRFFLFRFFLFF", ""] }, { "w": 5, "h": 5, "s": [1, 1, 2], "e": [4, 4], "b": [[1, 4], [3, 4]], "r": [[4, 3], [0, 3], [2, 0], [2, 2], [3, 0]], "m": 3, "p": 3, "sol": ["PLP", "FFF"] }, { "w": 5, "h": 5, "s": [1, 4, 1], "e": [1, 1], "b": [[2, 3], [2, 4]], "r": [[3, 3], [3, 0], [3, 1], [0, 0], [4, 4], [4, 1]], "m": 3, "p": 3, "sol": ["PFP", "FLF"] }, { "w": 5, "h": 5, "s": [3, 2, 1], "e": [2, 3], "b": [[3, 4], [4, 2]], "r": [[4, 0], [2, 0], [1, 2], [1, 1], [0, 0], [3, 0]], "m": 3, "p": 3, "sol": ["PPP", "FRF"] }, { "w": 5, "h": 6, "s": [1, 4, 2], "e": [1, 2], "b": [[3, 4], [2, 4]], "r": [[1, 5], [1, 0], [2, 1], [0, 5], [1, 1], [1, 3]], "m": 3, "p": 3, "sol": ["PPP", "LFF"] }, { "w": 5, "h": 6, "s": [4, 3, 3], "e": [2, 3], "b": [[4, 2], [3, 2]], "r": [[1, 1], [3, 3], [0, 5], [3, 0], [2, 1], [3, 1]], "m": 3, "p": 3, "sol": ["RPP", "FLF"] }, { "w": 5, "h": 6, "s": [3, 4, 0], "e": [0, 0], "b": [[3, 2], [1, 0]], "r": [[0, 2], [1, 1], [0, 5], [2, 2], [2, 3], [1, 2]], "m": 4, "p": 3, "sol": ["FPLP", "FFF"] }, { "w": 5, "h": 6, "s": [0, 0, 1], "e": [3, 3], "b": [[2, 3], [0, 2]], "r": [[1, 0], [3, 0], [4, 5], [4, 3], [3, 5], [4, 1], [1, 1]], "m": 4, "p": 3, "sol": ["RPLP", "FFF"] }, { "w": 6, "h": 6, "s": [0, 4, 2], "e": [1, 2], "b": [[2, 4], [2, 3]], "r": [[4, 0], [1, 1], [3, 0], [1, 4], [0, 0], [1, 3], [3, 1]], "m": 4, "p": 3, "sol": ["PPFP", "FLF"] }, { "w": 6, "h": 6, "s": [5, 2, 0], "e": [1, 2], "b": [[5, 1], [4, 1]], "r": [[4, 2], [1, 4], [5, 3], [1, 3], [4, 4], [1, 0], [0, 4]], "m": 4, "p": 3, "sol": ["PFFP", "FLF"] }, { "w": 6, "h": 6, "s": [0, 3, 0], "e": [3, 4], "b": [[4, 2], [3, 1]], "r": [[1, 4], [5, 4], [4, 5], [5, 1], [5, 5], [3, 3], [2, 4]], "m": 4, "p": 4, "sol": ["PFPP", "FFRF"] }, { "w": 6, "h": 6, "s": [1, 3, 0], "e": [2, 0], "b": [[3, 0], [0, 3]], "r": [[2, 5], [5, 0], [1, 4], [2, 1], [4, 2], [5, 5], [4, 4]], "m": 5, "p": 4, "sol": ["PLPPP", "FFLF"] }, { "w": 6, "h": 6, "s": [0, 3, 2], "e": [1, 3], "b": [[2, 2], [3, 5]], "r": [[3, 1], [3, 0], [2, 0], [5, 0], [0, 1], [5, 5], [4, 0], [0, 2]], "m": 5, "p": 4, "sol": ["PFPPP", "FFLF"] }, { "w": 6, "h": 6, "s": [2, 0, 0], "e": [1, 0], "b": [[5, 1], [4, 0], [3, 0]], "r": [[2, 4], [3, 2], [1, 4], [4, 5], [5, 4], [0, 3], [4, 2], [3, 5]], "m": 5, "p": 4, "sol": ["PPPFP", "RFFF"] }, { "w": 6, "h": 6, "s": [0, 0, 3], "e": [3, 2], "b": [[0, 1], [0, 2], [2, 5]], "r": [[3, 0], [1, 2], [4, 3], [4, 4], [5, 0], [4, 5], [2, 2], [2, 4]], "m": 5, "p": 4, "sol": ["PFFPP", "LFFF"] }, { "w": 6, "h": 6, "s": [2, 4, 2], "e": [3, 0], "b": [[2, 5], [5, 0], [4, 5]], "r": [[2, 0], [1, 0], [4, 1], [0, 0], [4, 4], [2, 2], [3, 4], [3, 2]], "m": 5, "p": 4, "sol": ["PPFFP", "FLFF"] }, { "w": 6, "h": 6, "s": [5, 4, 2], "e": [5, 1], "b": [[3, 2], [3, 5], [1, 4]], "r": [[3, 0], [5, 3], [1, 1], [2, 1], [0, 0], [3, 3], [1, 0], [3, 4]], "m": 6, "p": 4, "sol": ["PFPPLP", "FRFF"] }, { "w": 6, "h": 6, "s": [4, 0, 1], "e": [4, 2], "b": [[4, 5], [2, 4], [5, 4]], "r": [[2, 1], [3, 1], [1, 2], [0, 4], [1, 3], [1, 4], [0, 2], [2, 0], [0, 1]], "m": 6, "p": 4, "sol": ["PFFPPP", "FRFF"] }, { "w": 6, "h": 6, "s": [2, 4, 0], "e": [3, 5], "b": [[2, 2], [1, 4], [1, 5]], "r": [[4, 0], [2, 3], [5, 5], [4, 5], [5, 3], [5, 2], [2, 1], [0, 1], [0, 5]], "m": 6, "p": 4, "sol": ["RPLFPP", "FLFF"] }, { "w": 6, "h": 6, "s": [2, 4, 2], "e": [3, 4], "b": [[5, 0], [5, 3], [0, 2]], "r": [[2, 1], [4, 1], [2, 3], [1, 2], [4, 2], [3, 5], [2, 5], [4, 3], [1, 1]], "m": 6, "p": 5, "sol": ["RPPFPP", "FFRFF"] }, { "w": 6, "h": 6, "s": [4, 3, 0], "e": [5, 4], "b": [[3, 0], [4, 5], [0, 0]], "r": [[2, 1], [4, 4], [3, 2], [2, 4], [1, 4], [2, 2], [5, 2], [1, 1], [1, 3]], "m": 6, "p": 5, "sol": ["PPFPFP", "FFFLF"] }, { "w": 6, "h": 6, "s": [5, 4, 2], "e": [0, 4], "b": [[3, 0], [2, 4], [3, 4]], "r": [[0, 0], [1, 5], [4, 5], [4, 1], [4, 2], [0, 1], [0, 5], [2, 2], [0, 2]], "m": 6, "p": 5, "sol": ["PPPPPF", "RFFFF"] }];
  }
});

// games/rover/rules.js
import { TAU, trail, inBox } from "../../engines/math/1.js";
var D, rules_default;
var init_rules = __esm({
  "games/rover/rules.js"() {
    init_stages();
    D = [[0, -1], [1, 0], [0, 1], [-1, 0]];
    rules_default = {
      id: "rover",
      mode: "stages",
      stages: stages_default,
      create(st, api) {
        const { run, emit } = api;
        const C = Math.min(346 / st.w, 340 / st.h, 74), OX = 215 - st.w * C / 2, OY = 312 - st.h * C / 2, X = (i) => OX + (i + 0.5) * C, Y = (j) => OY + (j + 0.5) * C;
        let main, proc, ship, got, phase, gen = 0, hand = null, log, hints, press = null, cur = -1, curP = -1, tries, focus = 0;
        const btn = { x: 78, y: 806, w: 120, h: 56, t: api.word("sail"), c: "#1f7f7c" }, PAL = st.p ? ["F", "R", "L", "P"] : ["F", "R", "L"], palX = (i) => 382 - i * 68, rows = st.m > 7 ? 2 : 1, per = Math.ceil(st.m / rows);
        const SW = Math.min(st.p ? 50 : 56, 392 / Math.max(per, st.p + 1)), mY = st.p ? 592 : rows === 1 ? 640 : 604;
        const slot = (k, i) => k ? [215 + ((st.p - 1) / 2 - i) * SW - 26, 706] : [215 + ((Math.min(per, rows === 1 ? st.m : per) - 1) / 2 - i % per) * SW, mY + (i / per | 0) * (SW + 10)], arr = (k) => k ? proc : main, len = (k) => k ? st.p : st.m;
        const dock = () => {
          ship = { i: st.s[0], j: st.s[1], d: st.s[2], x: X(st.s[0]), y: Y(st.s[1]), a: st.s[2] * Math.PI / 2 };
          got = /* @__PURE__ */ new Set();
          cur = curP = -1;
        };
        function start2() {
          gen++;
          main = Array(st.m).fill(null);
          proc = Array(st.p).fill(null);
          log = [];
          hints = 0;
          tries = 0;
          phase = "plan";
          hand = null;
          dock();
          api.wake();
        }
        start2();
        const push = () => {
          log.push([main.slice(), proc.slice()]);
          if (log.length > 60) log.shift();
        };
        function add(c, k = -1, i = -1) {
          if (k < 0) {
            const o = st.p && focus && c !== "P" ? [1, 0] : [0, 1];
            for (const q of o) {
              if (q && (c === "P" || !st.p)) continue;
              const j = arr(q).indexOf(null);
              if (j >= 0) {
                k = q;
                i = j;
                break;
              }
            }
          }
          if (k < 0) return emit("no");
          if (k && c === "P") {
            api.say(api.word("noSelf"));
            return emit("no");
          }
          push();
          arr(k)[i] = c;
          emit("go");
        }
        async function sail() {
          const id = ++gen;
          if (main.every((c) => !c)) return api.say(api.word("orderFirst"));
          phase = "run";
          tries++;
          dock();
          emit("horn");
          await api.wait(500);
          const all = () => got.size === st.b.length;
          let end = "", n = 0;
          const T = api.calm ? 160 : 400;
          const act = async (c) => {
            if (c === "L" || c === "R") {
              ship.d = (ship.d + (c === "R" ? 1 : 3)) % 4;
              emit("turn");
            } else {
              const i = ship.i + D[ship.d][0], j = ship.j + D[ship.d][1];
              if (i < 0 || j < 0 || i >= st.w || j >= st.h || st.r.some((r) => r[0] === i && r[1] === j)) {
                ship.bump = 1;
                emit("crash", { X, ship, C, Y });
                end = "x";
                return;
              }
              ship.i = i;
              ship.j = j;
              emit("sail");
              const b = st.b.findIndex((b2) => b2[0] === i && b2[1] === j);
              if (b >= 0 && !got.has(b)) setTimeout(() => {
                if (id !== gen) return;
                got.add(b);
                emit("buoy", { got, X, i, Y, j });
              }, T * 0.6);
              if (b >= 0) got.has(b) || (act.p = 1);
            }
            await api.wait(T);
            if (id !== gen) return;
            if (ship.i === st.e[0] && ship.j === st.e[1] && all()) end = "w";
          };
          for (cur = 0; cur < st.m && !end && id === gen; cur++) {
            const c = main[cur];
            if (!c) continue;
            if (c === "P") {
              for (curP = 0; curP < st.p && !end && id === gen; curP++) if (proc[curP] && ++n < 80) await act(proc[curP]);
              curP = -1;
            } else if (++n < 80) await act(c);
            if (end) break;
          }
          if (id !== gen) return;
          if (end === "w") {
            phase = "won";
            for (let k = 0; k < 3; k++) emit("arrive", { X, st, Y });
            api.win(Math.max(1, 3 - hints));
            return;
          }
          emit("no");
          await api.wait(800);
          if (id !== gen) return;
          api.say(end === "x" ? api.word("crashed") : !all() ? api.word("buoysLeft") : api.word("short"));
          phase = "plan";
          dock();
        }
        const find = (x, y) => {
          for (const k of st.p ? [0, 1] : [0]) for (let i = 0; i < len(k); i++) {
            const [a, b] = slot(k, i);
            if (Math.abs(x - a) < SW / 2 && Math.abs(y - b) < SW / 2 + 5) return [k, i];
          }
          return null;
        };
        return {
          /* what the look may see */
          X,
          st,
          Y,
          C,
          get got() {
            return got;
          },
          get ship() {
            return ship;
          },
          mY,
          rows,
          SW,
          per,
          get focus() {
            return focus;
          },
          len,
          slot,
          arr,
          get phase() {
            return phase;
          },
          get curP() {
            return curP;
          },
          get cur() {
            return cur;
          },
          PAL,
          palX,
          btn,
          get hand() {
            return hand;
          },
          OX,
          OY,
          idle: true,
          start: start2,
          close() {
            gen++;
          },
          get probe() {
            return () => {
              if (phase !== "plan" || hand) return null;
              for (const k of [0, 1]) for (let i = 0; i < len(k); i++) {
                const c = st.sol[k][i] || null;
                if (arr(k)[i] !== c && c) {
                  const [x, y] = slot(k, i);
                  return { drag: [[palX(PAL.indexOf(c)), 800], [x, y + 30]], n: 5, hold: 60, rest: 40 };
                }
              }
              return { tap: [btn.x, btn.y], rest: 300 };
            };
          },
          undo() {
            if (phase !== "plan" || !log.length) return emit("no");
            [main, proc] = log.pop();
            emit("undo");
          },
          hint() {
            if (phase !== "plan") return;
            for (const k of [0, 1]) for (let i = 0; i < len(k); i++) if (st.sol[k][i] && arr(k)[i] !== st.sol[k][i]) {
              push();
              arr(k)[i] = st.sol[k][i];
              hints++;
              emit("placed");
              api.say(hints > 1 ? api.word("oneStar") : api.word("placed"));
              return;
            }
            api.say(api.word("planRight"));
          },
          down(x, y) {
            if (inBox(x, y, btn)) {
              btn.down = 1;
              return;
            }
            if (phase === "run") {
              gen++;
              phase = "plan";
              dock();
              return;
            }
            if (phase !== "plan") return;
            const i = PAL.findIndex((_, i2) => Math.hypot(x - palX(i2), y - 800) < 34);
            if (i >= 0) {
              press = { c: PAL[i], x, y };
              return;
            }
            const s = find(x, y);
            if (s) {
              focus = s[0];
              const c = arr(s[0])[s[1]];
              if (c) press = { c, x, y, s };
            } else if (st.p && Math.abs(y - 706) < 40) focus = 1;
            else if (Math.abs(y - mY) < 50) focus = 0;
          },
          move(x, y) {
            if (press && !hand && Math.hypot(x - press.x, y - press.y) > 9) {
              hand = { c: press.c, x: press.x, y: press.y, tx: x, ty: y - 30 };
              if (press.s) {
                push();
                arr(press.s[0])[press.s[1]] = null;
              }
              emit("take");
            }
            if (hand) {
              hand.tx = x;
              hand.ty = y - 30;
            }
          },
          up(x, y) {
            if (btn.down) {
              btn.down = 0;
              if (inBox(x, y, btn, 16) && phase === "plan") sail();
              return;
            }
            if (hand) {
              const h = hand;
              hand = null;
              press = null;
              const s = find(h.tx, h.ty);
              if (s) {
                focus = s[0];
                add(h.c, ...s);
              } else emit("drop");
              return;
            }
            if (press) {
              const p = press;
              press = null;
              if (p.s) {
                push();
                arr(p.s[0])[p.s[1]] = null;
                emit("undo");
              } else add(p.c);
            }
          },
          step(dt) {
            const q = api.calm ? 1 : Math.min(1, dt * 9);
            ship.x += (X(ship.i) - ship.x) * q;
            ship.y += (Y(ship.j) - ship.y) * q;
            let da = (ship.d * Math.PI / 2 - ship.a) % TAU;
            if (da > Math.PI) da -= TAU;
            if (da < -Math.PI) da += TAU;
            ship.a += da * q;
            ship.bump = Math.max(0, (ship.bump || 0) - dt * 2);
            btn.t = phase === "run" ? api.word("stop") : api.word("sail");
            btn.c = phase === "run" ? "#8f3a2c" : "#1f7f7c";
            if (hand) {
              trail(hand, dt, 17, api.calm);
            }
          }
        };
      }
    };
  }
});

// games/rover/look-modern.js
var look_modern_exports = {};
__export(look_modern_exports, {
  default: () => look_modern_default,
  mini: () => mini
});
import { put, pic, lifted, place } from "../../engines/paint/1/play.js";
import { shade, line, rr, fade, INK } from "../../engines/paint/1/kit.js";
import { art, ground, sprite, tint, button } from "../../engines/hand/1.js";
function mini(g, s, i, n) {
  const c = Math.min(100 / s.w, 78 / s.h), x = 70 - s.w * c / 2, y = 52 - s.h * c / 2;
  g.fillStyle = n ? "#255866" : "#5fb0b4";
  g.beginPath();
  g.roundRect(x - 3, y - 3, s.w * c + 6, s.h * c + 6, 5);
  g.fill();
  g.lineWidth = 2;
  g.strokeStyle = n ? "#d8c193" : INK;
  g.stroke();
  const dot = (p, q, r) => {
    g.fillStyle = q;
    g.beginPath();
    g.arc(x + (p[0] + 0.5) * c, y + (p[1] + 0.5) * c, c * r, 0, 7);
    g.fill();
  };
  s.r.forEach((p) => dot(p, n ? "#8a7a62" : "#8a7058", 0.4));
  s.b.forEach((p) => dot(p, "#f0b23a", 0.28));
  dot(s.e, "#c4472f", 0.36);
  dot(s.s, "#fff6dc", 0.34);
}
var A, COL, SIGN, look_modern_default;
var init_look_modern = __esm({
  async "games/rover/look-modern.js"() {
    init_rules();
    A = await art("bg", "ship", "rock", "isle", "dock", "buoy", "card", "sign_forward", "sign_right", "sign_repeat");
    COL = { F: "#3f78a8", L: "#c98a34", R: "#4c8f5a", P: "#8a4f86" };
    SIGN = { F: "sign_forward", L: "sign_right", R: "sign_right", P: "sign_repeat" };
    look_modern_default = (api, W) => {
      const { bits } = api;
      const P = place((g, E) => {
        ground(g, A.bg, E);
        rr(g, W.OX - 9, W.OY - 9, W.st.w * W.C + 18, W.st.h * W.C + 18, 10);
        g.fillStyle = "rgba(190,240,230,.3)";
        g.fill();
        line(g, 2.6, "rgba(250,246,220,.75)");
        g.setLineDash([5, 7]);
        g.beginPath();
        for (let i = 1; i < W.st.w; i++) {
          g.moveTo(W.OX + i * W.C, W.OY);
          g.lineTo(W.OX + i * W.C, W.OY + W.st.h * W.C);
        }
        for (let i = 1; i < W.st.h; i++) {
          g.moveTo(W.OX, W.OY + i * W.C);
          g.lineTo(W.OX + W.st.w * W.C, W.OY + i * W.C);
        }
        line(g, 1.6, "rgba(250,246,220,.5)");
        g.setLineDash([]);
        W.st.r.forEach(([i, j], k) => {
          const q = W.C * 1.02;
          g.drawImage(k % 3 ? A.rock : A.isle, W.X(i) - q / 2, W.Y(j) - q / 2, q, q);
        });
      }, { lamps: () => [[215, 312, 290, 0.75], [90, 640, 170, 0.7], [340, 640, 170, 0.7], [215, 780, 200, 0.5]] });
      const cardPic = (c, s) => pic(`hand rc${c}${s | 0}`, s + 6, s + 12, (g) => {
        const q = s * 0.62;
        g.fillStyle = "rgba(28,14,10,.35)";
        g.beginPath();
        g.roundRect(-s / 2 + 1, -s / 2 + 4, s - 2, s - 1, 9);
        g.fill();
        g.drawImage(tint(A.card, COL[c]), -s * 0.515, -s * 0.552, s * 1.03, s * 1.104);
        if (c === "L") g.scale(-1, 1);
        g.drawImage(A[SIGN[c]], -q / 2, -q / 2, q, q);
      }, 1);
      return {
        on: {
          crash({ X, ship, C, Y }) {
            bits.add(X(ship.i) + D[ship.d][0] * C * 0.4, Y(ship.j) + D[ship.d][1] * C * 0.4, 12, { v: 110, r: 4, g: 160, life: 0.6, col: ["#eafcff", "#bfe8ea"] });
          },
          buoy({ X, i, Y, j }) {
            bits.add(X(i), Y(j), 10, { v: 90, r: 2.6, star: 1, life: 0.7, col: ["#ffe28a", "#fff"] });
          },
          arrive({ X, st, Y }) {
            bits.add(X(st.e[0]), Y(st.e[1]), 10, { v: 150, r: 3, star: 1, life: 1, col: ["#ffe28a", "#fff"] });
          }
        },
        back: (g) => P.back(g),
        draw(g, _, now, dt) {
          const [ex, ey] = [W.X(W.st.e[0]), W.Y(W.st.e[1])];
          put(g, sprite("rk" + (W.C | 0), A.dock, W.C * 0.98, W.C * 1.21), ex, ey - W.C * 0.03);
          W.st.b.forEach((b, k) => {
            if (W.got.has(k)) return;
            const y = W.Y(b[1]) + (api.calm ? 0 : Math.sin(now / 380 + k) * 2);
            put(g, sprite("rbu", A.buoy, 46, 54), W.X(b[0]), y, W.C / 74);
          });
          put(g, sprite("rsh", A.ship, 68, 84), W.ship.x + D[W.ship.d][0] * Math.sin((W.ship.bump || 0) * 9) * 7, W.ship.y + D[W.ship.d][1] * Math.sin((W.ship.bump || 0) * 9) * 7 + (api.calm ? 0 : Math.sin(now / 460) * 1.4), W.C / 78, W.ship.a);
          const board = (x, y, w, h, on) => {
            rr(g, x - w / 2, y - h / 2, w, h, 12);
            g.fillStyle = on ? "rgba(255,232,170,.26)" : "rgba(30,14,8,.3)";
            g.fill();
            line(g, 2, on ? "#e0a63c" : fade(INK, 0.6));
          };
          board(215, W.mY + (W.rows - 1) * (W.SW + 10) / 2, Math.min(W.per, W.st.m) * W.SW + 22, W.rows * W.SW + (W.rows - 1) * 10 + 20, W.st.p && !W.focus);
          if (W.st.p) {
            board(215, 706, W.st.p * W.SW + 78, W.SW + 20, W.focus);
            put(g, cardPic("P", 38), 215 + W.st.p * W.SW / 2 + 8, 706);
          }
          for (const k of W.st.p ? [0, 1] : [0]) for (let i = 0; i < W.len(k); i++) {
            const [x, y] = W.slot(k, i), c = W.arr(k)[i], on = W.phase !== "plan" && (k ? W.curP : W.cur) === i, s = W.SW - 7;
            if (!c) {
              rr(g, x - s / 2, y - s / 2, s, s, 8);
              g.fillStyle = "rgba(28,14,10,.35)";
              g.fill();
              g.setLineDash([5, 5]);
              line(g, 1.8, "rgba(250,236,200,.45)");
              g.setLineDash([]);
            } else put(g, cardPic(c, s), x, y + (on ? -5 : 0), on ? 1.1 : 1);
            if (on) {
              rr(g, x - s / 2 - 3, y - s / 2 - 8, s + 6, s + 6, 10);
              line(g, 3, "#ffe28a");
            }
          }
          W.PAL.forEach((c, i) => {
            shade(g, W.palX(i), 828, 26, 6, 0.5);
            put(g, cardPic(c, 56), W.palX(i), 800);
          });
          P.light(g, now);
          button(g, W.btn);
          if (W.hand) {
            lifted(g, W.hand, () => put(g, cardPic(W.hand.c, 56), W.hand.x, W.hand.y, 1.05, W.hand.r));
          }
          bits.draw(g, dt);
        }
      };
    };
  }
});

// games/rover/main.js
init_rules();
import { start } from "../../engines/round/1/round.js";

// games/rover/text.js
var text_default = {
  help: ["ضع الأوامر في الخانات من اليمين إلى اليسار، ثم اضغط «أبحر».", "السهم الأزرق: تقدّم خانة. البرتقالي والأخضر: لف يسارًا أو يمينًا في مكانك، من جهة السفينة.", "اجمع العوامات كلها ثم صل إلى الرصيف ذي العلم.", "الورقة البنفسجية تنفّذ «الخطة الصغيرة» كاملة، فضع فيها الحركة التي تتكرر.", "المس الأمر الذي وضعته لتزيله."],
  chapters: ["من ميناء إلى ميناء", "نداء الخطة الصغيرة", "ربّان الجزر"],
  about: (s) => s.p ? `${s.m} أوامر + خطة ${s.p}` : `${s.m} ${s.m > 10 ? "أمرًا" : "أوامر"}`,
  gold: "خطة محكمة",
  stop: "توقف",
  sail: "أبحر",
  noSelf: "الخطة لا تنادي نفسها",
  orderFirst: "ضع الأوامر أولًا",
  crashed: "اصطدمت السفينة، عدّل الخطة",
  buoysLeft: "بقيت عوامات لم تُجمع",
  short: "لم تصل السفينة إلى الرصيف",
  oneStar: "أعلى نتيجة الآن نجمة",
  placed: "وضعت لك أمرًا. أعلى نتيجة الآن نجمتان",
  planRight: "الخطة صحيحة، أبحر"
};

// games/rover/sound.js
var sound_default = {
  no(snd) {
    snd.no();
  },
  go(snd) {
    snd.wood(0.6);
    snd.tap();
  },
  horn(snd) {
    snd.tone(196, 190, 0.7, 0, "sawtooth", 0.06);
    snd.tone(147, 143, 0.7, 0, "sawtooth", 0.05);
  },
  turn(snd) {
    snd.air(400, 700, 0.2, 0, 0.14);
  },
  crash(snd) {
    snd.tone(120, 60, 0.25, 0, "triangle", 0.4);
    snd.air(700, 200, 0.3, 0, 0.35);
  },
  sail(snd) {
    snd.air(300, 620, 0.3, 0, 0.18);
  },
  buoy(snd, { got }) {
    snd.chime(got.size + 1);
  },
  undo(snd) {
    snd.wood(0.4);
  },
  placed(snd) {
    snd.wood(0.8);
  },
  take(snd) {
    snd.tone(300, 420, 0.06, 0, "triangle", 0.14);
  },
  drop(snd) {
    snd.air(700, 400, 0.08, 0, 0.1);
  }
};

// games/rover/main.js
start({ rules: rules_default, text: text_default, sound: sound_default, looks: { modern: () => init_look_modern().then(() => look_modern_exports) } });
