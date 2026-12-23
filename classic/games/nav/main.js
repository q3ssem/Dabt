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

// ../../../tmp/mind-release/games/nav/rules.js
import { TAU, clamp } from "../../engines/math/1.js";
var N, G0, GS, Y0, X, Y, D, TURN, rules_default;
var init_rules = __esm({
  "../../../tmp/mind-release/games/nav/rules.js"() {
    N = 5;
    G0 = 55;
    GS = 80;
    Y0 = 306;
    X = (i) => G0 + i * GS;
    Y = (j) => Y0 + j * GS;
    D = [[0, -1], [1, 0], [0, 1], [-1, 0]];
    TURN = { u: 0, r: 1, l: 3 };
    rules_default = {
      id: "nav",
      mode: "run",
      max: 24,
      run: { rounds: 8 },
      sayY: 170,
      create(_, api) {
        const { run, rnd, emit } = api;
        let path, moves, leg, car, phase, open = 1, drag = null, t = 0, trailP = [], shake = 0;
        function next() {
          const n = Math.min(10, 3 + Math.ceil(run.lv * 0.6));
          for (let k = 0; k < 900; k++) {
            let i = rnd() * N | 0, j = rnd() * N | 0, d = rnd() * 4 | 0;
            if (run.lv < 3) d = 0;
            else if (run.lv > 3 && rnd() < 0.5) d = 2;
            const p = [[i, j]], m = [], d0 = d;
            const used = /* @__PURE__ */ new Set([i + "," + j]);
            while (m.length < n) {
              const o = ["u", "l", "r"].filter((c2) => {
                const e = (d + TURN[c2]) % 4, a = i + D[e][0], b = j + D[e][1];
                return a >= 0 && b >= 0 && a < N && b < N && !used.has(a + "," + b);
              });
              if (!o.length) break;
              let c = o[rnd() * o.length | 0];
              if (c === "u" && o.length > 1 && rnd() < 0.55) c = o[1 + (rnd() * (o.length - 1) | 0)];
              d = (d + TURN[c]) % 4;
              i += D[d][0];
              j += D[d][1];
              used.add(i + "," + j);
              p.push([i, j]);
              m.push(c);
            }
            if (m.length < n || m.every((c) => c === "u")) continue;
            path = p;
            moves = m;
            car = { i: p[0][0], j: p[0][1], d: d0, x: X(p[0][0]), y: Y(p[0][1]), a: d0 * Math.PI / 2, tx: X(p[0][0]), ty: Y(p[0][1]) };
            break;
          }
          leg = 0;
          phase = "go";
          open = 1;
          trailP = [[car.x, car.y]];
          t = 0;
          api.wake();
        }
        next();
        function go(e) {
          const a = car.i + D[e][0], b = car.j + D[e][1];
          if (a < 0 || b < 0 || a >= N || b >= N) return false;
          car.i = a;
          car.j = b;
          car.d = e;
          car.tx = X(a);
          car.ty = Y(b);
          trailP.push([car.tx, car.ty]);
          emit("drive");
          const ok = path[leg + 1][0] === a && path[leg + 1][1] === b;
          leg++;
          if (!ok) {
            phase = "show";
            shake = 1;
            if (!run.mark(false)) api.later(2600, next);
          } else if (leg === moves.length) {
            phase = "win";
            api.later(320, () => {
              emit("arrive", { car });
              if (!run.mark(true)) api.later(1300, next);
            });
          }
          return true;
        }
        const toward = (x, y) => {
          const dx = x - car.tx, dy = y - car.ty;
          if (Math.max(Math.abs(dx), Math.abs(dy)) < GS * 0.52) return -1;
          return Math.abs(dx) > Math.abs(dy) ? dx > 0 ? 1 : 3 : dy > 0 ? 2 : 0;
        };
        const tryGo = (x, y) => {
          const e = toward(x, y);
          if (e < 0 || phase !== "go") return;
          if (e === (car.d + 2) % 4 && leg === 0) {
            shake = 0.6;
            api.say(api.word("noBack"), 1100);
            drag = null;
            return;
          }
          go(e);
        };
        return {
          /* what the look may see */
          get trailP() {
            return trailP;
          },
          get phase() {
            return phase;
          },
          get path() {
            return path;
          },
          get car() {
            return car;
          },
          get shake() {
            return shake;
          },
          get leg() {
            return leg;
          },
          get t() {
            return t;
          },
          get moves() {
            return moves;
          },
          get open() {
            return open;
          },
          idle: true,
          down(x, y) {
            if (phase !== "go") return;
            drag = { x, y, on: Math.hypot(x - car.tx, y - car.ty) < 46 };
            if (!drag.on && y > 262) {
              const e = toward(x, y);
              if (e >= 0 && Math.hypot(x - car.tx - D[e][0] * GS, y - car.ty - D[e][1] * GS) < 40) tryGo(x, y);
              drag = null;
            }
          },
          move(x, y) {
            if (drag?.on) tryGo(x, y);
          },
          up() {
            drag = null;
          },
          probe() {
            if (phase !== "go" || Math.hypot(car.x - car.tx, car.y - car.ty) > 3) return null;
            const [a, b] = path[leg + 1];
            return { drag: [[car.tx, car.ty], [X(a), Y(b)]], hold: 20, n: 6, rest: 200 };
          },
          step(dt) {
            t += dt;
            const q = api.calm ? 1 : Math.min(1, dt * 11);
            car.x += (car.tx - car.x) * q;
            car.y += (car.ty - car.y) * q;
            let da = (car.d * Math.PI / 2 - car.a) % TAU;
            if (da > Math.PI) da -= TAU;
            if (da < -Math.PI) da += TAU;
            car.a += da * q;
            shake = Math.max(0, shake - dt * 2);
            const hide = run.lv >= 3 && leg > 0 && phase === "go";
            open = clamp(open + dt * (hide ? -5 : 5), 0, 1);
          }
        };
      }
    };
  }
});

// ../../../tmp/mind-release/games/nav/look-modern.js
var look_modern_exports = {};
__export(look_modern_exports, {
  default: () => look_modern_default
});
import { rng } from "../../engines/math/1.js";
import { put, pic, place } from "../../engines/paint/1/play.js";
import { line, shade, rr, wash, wood } from "../../engines/paint/1/kit.js";
import { carTop, palmTop, roofTop, bush } from "../../engines/paint/1/scene.js";
var flag, look_modern_default;
var init_look_modern = __esm({
  "../../../tmp/mind-release/games/nav/look-modern.js"() {
    init_rules();
    flag = () => pic("nflag", 50, 60, (g) => {
      shade(g, -8, 26, 14, 5, 0.5);
      rr(g, -11, -26, 5, 52, 2);
      g.fillStyle = "#8a5432";
      g.fill();
      line(g, 1.8);
      g.beginPath();
      g.moveTo(-6, -25);
      g.quadraticCurveTo(8, -32, 22, -22);
      g.lineTo(22, -2);
      g.quadraticCurveTo(8, -10, -6, -3);
      g.closePath();
      g.fillStyle = wash(g, "#3f9a55", -6, -30, 28, 28);
      g.fill();
      line(g, 2.2);
    });
    look_modern_default = (api, W) => {
      const { bits } = api;
      const P = place((g, E) => {
        g.fillStyle = wash(g, "#a5917c", E.L, E.T, E.R - E.L, E.B - E.T, 0.5);
        g.fillRect(E.L, E.T, E.R - E.L, E.B - E.T);
        const R = rng(21);
        for (let j = -5; j <= 9; j++) for (let i = -5; i <= 10; i++) {
          const x = X(i) + GS / 2, y = Y(j) + GS / 2;
          if (x < E.L - 60 || x > E.R + 60 || y < E.T - 60 || y > E.B + 60) continue;
          const s = GS - 24;
          rr(g, x - s / 2 - 3, y - s / 2 - 3, s + 6, s + 6, 7);
          g.fillStyle = wash(g, "#dcc096", x - s / 2, y - s / 2, s, s);
          g.fill();
          line(g, 2);
          const q = R();
          if (q < 0.14) {
            rr(g, x - s / 2 + 3, y - s / 2 + 3, s - 6, s - 6, 5);
            g.fillStyle = wash(g, "#8dae66", x - s / 2, y - s / 2, s, s);
            g.fill();
            line(g, 1.6);
            palmTop(g, x - 10, y - 8, 15);
            palmTop(g, x + 12, y + 11, 13);
          } else if (q < 0.5) roofTop(g, x, y, s - 8, ["#c0593c", "#b98a4e", "#a8674a"][R() * 3 | 0], R() * 3 | 0);
          else {
            const a = s / 2 - 5;
            for (const [u, v] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) R() < 0.86 ? roofTop(g, x + u * (a / 2 + 1), y + v * (a / 2 + 1), a - 1, ["#c0593c", "#c98f52", "#a8674a", "#d3a566"][R() * 4 | 0], R() * 2 | 0) : palmTop(g, x + u * (a / 2 + 1), y + v * (a / 2 + 1), a * 0.5);
          }
        }
        g.strokeStyle = "rgba(255,244,214,.45)";
        g.lineWidth = 2;
        g.setLineDash([9, 10]);
        for (let i = -5; i <= 10; i++) {
          g.beginPath();
          g.moveTo(X(i), E.T);
          g.lineTo(X(i), E.B);
          g.moveTo(E.L, Y(i - 1));
          g.lineTo(E.R, Y(i - 1));
          g.stroke();
        }
        g.setLineDash([]);
        wood(g, E.L - 6, E.T - 6, E.R - E.L + 12, 262 - E.T, "#7e4b30", { r: 0, up: false, n: 160 });
        wood(g, E.L - 6, 250, E.R - E.L + 12, 12, "#a8693c", { r: 0, up: false });
        wood(g, E.L - 6, 700, E.R - E.L + 12, E.B - 690, "#7e4b30", { r: 0, up: false, n: 160 });
        wood(g, E.L - 6, 698, E.R - E.L + 12, 12, "#a8693c", { r: 0, up: false });
      }, {
        lamps: () => [[95, 346, 110, 0.7], [335, 420, 120, 0.7], [175, 586, 120, 0.7], [335, 660, 100, 0.6], [215, 180, 200, 0.5]],
        dress(g, X2) {
          for (const [x, y, s] of [[14, 250, 0.5], [416, 252, 0.5]]) bush(g, x, y, s * 0.8, "#d8447f", 3 + x);
        }
      });
      return {
        on: {
          arrive({ car }) {
            bits.add(car.tx, car.ty, 18, { v: 120, r: 3, star: 1, life: 0.9, col: ["#ffe28a", "#fff"] });
          }
        },
        back: (g) => P.back(g),
        draw(g, _, now, dt) {
          const road = (p, c, w2) => {
            g.beginPath();
            p.forEach((o, i) => i ? g.lineTo(...o) : g.moveTo(...o));
            line(g, w2, c);
          };
          if (W.trailP.length > 1) road(W.trailP, "rgba(70,44,30,.4)", 7);
          if (W.phase === "show") {
            g.setLineDash([2, 12]);
            road(W.path.map(([a2, b2]) => [X(a2), Y(b2)]), "#3f9a55", 8);
            g.setLineDash([]);
            const [a, b] = W.path.at(-1);
            put(g, flag(), X(a), Y(b) - 22);
          }
          if (W.phase === "win") put(g, flag(), W.car.tx + 26, W.car.ty - 24);
          g.save();
          g.translate(W.car.x + (W.shake && !api.calm ? Math.sin(now / 22) * 4 * W.shake : 0), W.car.y);
          g.rotate(W.car.a);
          shade(g, 3, 5, 26, 38, 0.45);
          g.drawImage(pic("nc", 60, 80, (g2) => carTop(g2, "#c8452e", 1)), -30, -40, 60, 80);
          g.restore();
          if (W.phase === "go" && W.leg === 0 && W.t < 4) {
            const k = 1 + Math.sin(now / 180) * 0.1;
            g.beginPath();
            g.arc(W.car.x, W.car.y, 40 * k, 0, 7);
            line(g, 3, "rgba(255,240,190,.75)");
          }
          P.light(g, now);
          const n = W.moves.length;
          const w = Math.min(56, 398 / n);
          const h = Math.min(74, w * 1.36);
          for (let i = 0; i < n; i++) {
            const x = 215 + ((n - 1) / 2 - i) * w, sx = Math.max(0.03, Math.abs(Math.cos((1 - W.open) * Math.PI))), back = W.open < 0.5, done = i < W.leg && W.phase !== "show", bad = W.phase === "show" && i === W.leg - 1;
            g.save();
            g.translate(x, 194);
            g.scale(sx, 1);
            g.drawImage(pic(`nk${w | 0}${back}${bad}`, w, h + 8, (g2) => {
              rr(g2, -w / 2 + 3, -h / 2 + 4, w - 6, h, 6);
              g2.fillStyle = "rgba(28,14,10,.4)";
              g2.fill();
              rr(g2, -w / 2 + 3, -h / 2, w - 6, h, 6);
              g2.fillStyle = wash(g2, back ? "#2f6f78" : bad ? "#f0b9a4" : "#fbf2dc", -w / 2, -h / 2, w, h, 0.5);
              g2.fill();
              line(g2, 2.2);
              if (back) {
                rr(g2, -w / 2 + 8, -h / 2 + 5, w - 16, h - 10, 4);
                line(g2, 1.5, "#e0a63c");
              }
            }), -w / 2, -h / 2 - 4, w, h + 8);
            if (!back) {
              g.globalAlpha = done ? 0.35 : 1;
              const s = w * 0.24, c = W.moves[i];
              g.beginPath();
              if (c === "u") {
                g.moveTo(0, s * 1.3);
                g.lineTo(0, -s * 1.1);
                g.moveTo(-s * 0.7, -s * 0.4);
                g.lineTo(0, -s * 1.2);
                g.lineTo(s * 0.7, -s * 0.4);
              } else {
                const k = c === "r" ? 1 : -1;
                g.moveTo(-k * s * 0.7, s * 1.3);
                g.lineTo(-k * s * 0.7, -s * 0.2);
                g.quadraticCurveTo(-k * s * 0.7, -s * 0.8, 0, -s * 0.8);
                g.lineTo(k * s * 0.9, -s * 0.8);
                g.moveTo(k * s * 0.3, -s * 1.5);
                g.lineTo(k * s, -s * 0.8);
                g.lineTo(k * s * 0.3, -s * 0.1);
              }
              line(g, w * 0.12, bad ? "#a5301f" : "#2f5f86");
            }
            g.restore();
          }
          bits.draw(g, dt);
        }
      };
    };
  }
});

// ../../../tmp/mind-release/games/nav/main.js
init_rules();
import { start } from "../../engines/round/1/round.js";

// ../../../tmp/mind-release/games/nav/text.js
var text_default = {
  help: ["البطاقات فوق تُقرأ من اليمين: إلى الأمام، أو يمين السائق، أو يساره.", "اسحب السيارة من تقاطع إلى تقاطع كما تقول البطاقات.", "انتبه: يمين السائق غير يمينك إذا كانت السيارة متجهة نحوك.", "من المستوى 4 تختفي البطاقات عند أول حركة، فاحفظها قبل أن تنطلق."],
  noBack: "لا ترجع إلى الخلف"
};

// ../../../tmp/mind-release/games/nav/sound.js
var sound_default = {
  drive(snd) {
    snd.air(260, 420, 0.26, 0, 0.2, 1.2);
    snd.tone(74, 96, 0.26, 0, "sawtooth", 0.05);
  }
};

// ../../../tmp/mind-release/games/nav/main.js
start({ rules: rules_default, text: text_default, sound: sound_default, looks: { modern: () => Promise.resolve().then(() => (init_look_modern(), look_modern_exports)) } });
