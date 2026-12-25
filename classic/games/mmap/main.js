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

// games/mmap/rules.js
import { spring, trail, shuffle, near } from "../../engines/math/1.js";
var N, S, OX, OY, rules_default;
var init_rules = __esm({
  "games/mmap/rules.js"() {
    N = 6;
    S = 58;
    OX = 215 - N * S / 2;
    OY = 442;
    rules_default = {
      id: "mmap",
      mode: "run",
      max: 24,
      run: { rounds: 10 },
      sayY: 330,
      create(_, api) {
        const { run, rnd, emit } = api;
        let H, X0, rot, phase, pin, drag = 0, hit = null, fold = { v: 0 }, t = 0, seed = 1, ok = 0, look, drop = { v: 0 }, hover = null, back = 0;
        function next() {
          const L = run.lv, n = Math.min(15, 8 + (L >> 1));
          seed = rnd() * 1e6 | 0;
          const c = shuffle([...Array(N * N).keys()], rnd).slice(0, n + 3);
          H = c.slice(0, n).map((k) => ({ i: k % N, j: k / N | 0, c: L < 3 ? rnd() * 4 | 0 : L < 6 ? rnd() * 2 | 0 : 0, k: 0 }));
          H.trees = L < 6 ? c.slice(n).map((k) => ({ i: k % N, j: k / N | 0 })) : [];
          X0 = H[rnd() * n | 0];
          const q = [90, 180, 270], a = L < 3 ? q[rnd() * 3 | 0] : L < 6 ? [135, 180, 225, 90, 270][rnd() * 5 | 0] : 60 + rnd() * 240;
          rot = a * Math.PI / 180;
          phase = "ask";
          pin = { x: 372, y: 372, tx: 372, ty: 372, r: 0, on: 0 };
          hit = hover = null;
          t = 0;
          look = L < 4 ? 0 : Math.max(1.8, 5.6 - (L - 4) * 0.24);
          fold.v = 0;
          api.wake();
        }
        next();
        const at = (o) => [OX + (o.i + 0.5) * S, OY + (o.j + 0.5) * S];
        return {
          /* what the look may see */
          get hover() {
            return hover;
          },
          at,
          get drag() {
            return drag;
          },
          get phase() {
            return phase;
          },
          get X0() {
            return X0;
          },
          get ok() {
            return ok;
          },
          get hit() {
            return hit;
          },
          fold,
          get rot() {
            return rot;
          },
          get back() {
            return back;
          },
          get pin() {
            return pin;
          },
          get seed() {
            return seed;
          },
          get H() {
            return H;
          },
          idle: true,
          down(x, y) {
            if (phase !== "ask") return;
            if (Math.hypot(x - pin.x, y - pin.y + 20) < 60) {
              drag = 1;
              pin.on = 1;
              pin.tx = x;
              pin.ty = y - 26;
              emit("take");
            }
          },
          move(x, y) {
            if (!drag) return;
            pin.tx = x;
            pin.ty = y - 26;
            hover = near(H, x, y - 26, 34, at);
          },
          up() {
            if (!drag) return;
            drag = 0;
            if (!hover) {
              pin.tx = 372;
              pin.ty = 372;
              pin.on = 0;
              return;
            }
            hit = hover;
            [pin.tx, pin.ty] = at(hit);
            phase = "show";
            ok = hit === X0;
            emit("set");
            api.later(260, () => {
              if (ok) {
                const [x, y] = at(hit);
                emit("spark", { x, y });
              }
              if (!run.mark(ok)) api.later(ok ? 1200 : 2400, next);
            });
          },
          probe() {
            if (phase !== "ask") return null;
            const [x, y] = at(X0);
            return { drag: [[pin.x, pin.y - 10], [x, y + 26]] };
          },
          step(dt) {
            if (!api.paused) t += dt;
            const hide = phase === "ask" && look && t > look;
            if (hide && !fold.k) {
              fold.k = 1;
              emit("fold");
            }
            if (!hide) fold.k = 0;
            spring(fold, hide ? 1 : 0, dt, 90, 15, api.calm);
            back = phase === "show" && !ok ? back + dt * 1.1 : 0;
            trail(pin, dt, 17, api.calm);
          }
        };
      }
    };
  }
});

// games/mmap/look-modern.js
var look_modern_exports = {};
__export(look_modern_exports, {
  default: () => look_modern_default
});
import { clamp, ease } from "../../engines/math/1.js";
import { put, pic, place } from "../../engines/paint/1/play.js";
import { rr, line, shade } from "../../engines/paint/1/kit.js";
import { art, ground, sprite, tint } from "../../engines/hand/1.js";
var A, MS, PW, ROOF, T, roof, look_modern_default;
var init_look_modern = __esm({
  async "games/mmap/look-modern.js"() {
    init_rules();
    A = await art("bg", "ground", "roof", "palm", "paper", "pin", "north");
    MS = 31;
    PW = 900 * MS / 144;
    ROOF = ["#c0593c", "#3f8f8a", "#d3a04e", "#8a5a9a"];
    T = {};
    roof = (c) => T[c] ||= tint(A.roof, ROOF[c]);
    look_modern_default = (api, W) => {
      const { bits } = api;
      const P = place((g, E) => ground(g, A.bg, E), { lamps: () => [[215, 260, 240, 0.85], [70, 520, 120, 0.6], [360, 700, 130, 0.6]] });
      const at = (g, i, o, s, z) => g.drawImage(i, (o.i + 0.5) * s - N * s / 2 - z / 2, (o.j + 0.5) * s - N * s / 2 - z / 2, z, z);
      const ground0 = () => pic("hand gr" + W.seed, 372, 372, (g) => {
        g.drawImage(A.ground, -184, -184, 368, 368);
        for (const o of W.H.trees) at(g, A.palm, o, S, 46);
        for (const o of W.H) at(g, roof(o.c), o, S, 54);
      }, 1);
      const chart = () => pic("hand mp" + W.seed, PW + 14, PW + 16, (g) => {
        g.fillStyle = "rgba(28,14,10,.35)";
        g.beginPath();
        g.roundRect(-PW / 2 + 4, -PW / 2 + 6, PW - 4, PW - 4, 5);
        g.fill();
        g.drawImage(A.paper, -PW / 2, -PW / 2, PW, PW);
        for (const o of W.H.trees) at(g, A.palm, o, MS, 23);
        for (const o of W.H) at(g, roof(o.c), o, MS, 28);
        const x = (W.X0.i + 0.5) * MS - N * MS / 2, y = (W.X0.j + 0.5) * MS - N * MS / 2;
        for (const [c, k] of [["#fffaf0", 8.4], ["#a5201a", 4.6]]) {
          g.beginPath();
          g.moveTo(x - 10, y - 10);
          g.lineTo(x + 10, y + 10);
          g.moveTo(x + 10, y - 10);
          g.lineTo(x - 10, y + 10);
          line(g, k, c);
        }
      }, 1);
      const north = (g, x, y, r) => put(g, sprite("north", A.north, 27, 38.6), x, y, 1, r);
      return {
        on: {
          spark({ x, y }) {
            bits.add(x, y, 16, { v: 110, r: 3, star: 1, life: 0.9, col: ["#ffe28a", "#fff"] });
          }
        },
        back: (g) => P.back(g),
        draw(g, _, now, dt) {
          put(g, ground0(), 215, OY + N * S / 2);
          north(g, 395, 455, 0);
          const [hx, hy] = W.hover ? W.at(W.hover) : [0, 0];
          if (W.hover && W.drag) {
            rr(g, hx - 28, hy - 28, 56, 56, 7);
            line(g, 4, "#ffe28a");
          }
          if (W.phase === "show") {
            const [x, y] = W.at(W.X0);
            rr(g, x - 28, y - 28, 56, 56, 7);
            line(g, 5, W.ok ? "#7fd08a" : "#58b86a");
            if (!W.ok && W.hit) {
              const [a, b] = W.at(W.hit);
              rr(g, a - 28, b - 28, 56, 56, 7);
              line(g, 5, "#e2583c");
            }
          }
          const k = 1 - clamp(W.fold.v, 0, 1) * 0.86;
          const nr = W.rot * (1 - ease(Math.min(1, W.back)));
          g.save();
          g.translate(205, 262);
          g.scale(1, k);
          put(g, chart(), 0, 0, 1, nr);
          g.restore();
          if (k > 0.5) north(g, 368, 210, nr);
          const py = W.pin.y;
          shade(g, W.pin.x + 5, py + 6, 14, 6, 0.4);
          put(g, sprite("pin", A.pin, 40, 64), W.pin.x, py - 28, W.pin.on ? 1.12 : 1 + Math.sin(now / 260) * 0.04, W.pin.r);
          P.light(g, now);
          bits.draw(g, dt);
        }
      };
    };
  }
});

// games/mmap/main.js
init_rules();
import { start } from "../../engines/round/1/round.js";

// games/mmap/text.js
var text_default = {
  help: ["الخريطة الصغيرة فوق ترسم الحي نفسه، لكنها مدارة.", "السهم الأحمر يدلك على الشمال في الخريطة وفي الحي.", "اسحب الدبوس إلى البيت الذي عليه علامة × في الخريطة.", "مع التقدم تتشابه البيوت، وتصبح الزوايا أصعب، ثم تُطوى الخريطة."]
};

// games/mmap/sound.js
var sound_default = {
  fold(snd) {
    snd.air(1400, 500, 0.22, 0, 0.2);
  },
  take(snd) {
    snd.tone(420, 560, 0.06, 0, "triangle", 0.14);
  },
  set(snd) {
    snd.wood(0.8);
  }
};

// games/mmap/main.js
start({ rules: rules_default, text: text_default, sound: sound_default, looks: { modern: () => init_look_modern().then(() => look_modern_exports) } });
