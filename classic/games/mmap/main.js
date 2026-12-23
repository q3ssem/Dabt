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

// ../../../tmp/mind-release/games/mmap/rules.js
import { spring, trail, shuffle, near } from "../../engines/math/1.js";
var N, S, OX, OY, rules_default;
var init_rules = __esm({
  "../../../tmp/mind-release/games/mmap/rules.js"() {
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

// ../../../tmp/mind-release/games/mmap/look-modern.js
var look_modern_exports = {};
__export(look_modern_exports, {
  default: () => look_modern_default
});
import { clamp, ease, rng } from "../../engines/math/1.js";
import { put, pic, place } from "../../engines/paint/1/play.js";
import { rr, line, disc, shade, wood, wash, paper, fade, tone } from "../../engines/paint/1/kit.js";
import { palmTop, roofTop, bush } from "../../engines/paint/1/scene.js";
import { ground, grass, stack } from "../../engines/paint/1/clutter.js";
var MS, ROOF, look_modern_default;
var init_look_modern = __esm({
  "../../../tmp/mind-release/games/mmap/look-modern.js"() {
    init_rules();
    MS = 31;
    ROOF = ["#c0593c", "#4f8a86", "#d3a04e", "#8a5a7a"];
    look_modern_default = (api, W) => {
      const { bits } = api;
      const P = place((g, E) => {
        wood(g, E.L - 6, E.T - 6, E.R - E.L + 12, 430 - E.T + 6, "#8a5535", { r: 0, up: false, n: 200 });
        g.fillStyle = wash(g, "#8fa468", E.L, 420, E.R - E.L, E.B - 420, 0.6);
        g.fillRect(E.L, 420, E.R - E.L, E.B - 420);
        wood(g, E.L - 6, 414, E.R - E.L + 12, 13, "#a8693c", { r: 0, up: false });
      }, {
        lamps: () => [[215, 260, 240, 0.85], [70, 520, 120, 0.6], [360, 700, 130, 0.6]],
        dress(g, X) {
          g.save();
          g.beginPath();
          g.rect(X.L, 428, X.R - X.L, X.B);
          g.clip();
          ground(g, X, 428, X.B, "stone", 0.8, 0.5);
          const R = rng(4);
          for (let i = 0; i < 90; i++) {
            const x = X.L + R() * (X.R - X.L), y = 436 + R() * (X.B - 440);
            if (x > 30 && x < 400 && y < 806) continue;
            grass(g, x, y, 0.5 + R() * 0.4, "#6f8f3c", i + 2);
          }
          g.restore();
          for (const [x, y, s, c, d] of [[14, 470, 0.7, "#d8447f", 2], [418, 640, 0.8, "#f0a030", 3], [12, 690, 0.8, "", 4], [416, 800, 0.9, "#d8447f", 5], [26, 836, 1.1, "#f0c040", 6], [390, 866, 0.9, "", 7]]) bush(g, x, y, s, c, d);
          stack(g, 54, 410, 0.6);
        }
      });
      const ground0 = () => pic("gr" + W.seed, N * S + 20, N * S + 20, (g) => {
        g.translate(-(N * S) / 2, -(N * S) / 2);
        rr(g, -6, -6, N * S + 12, N * S + 12, 8);
        g.fillStyle = wash(g, "#d6b98c", 0, 0, N * S, N * S, 0.7);
        g.fill();
        line(g, 2.4);
        g.strokeStyle = "rgba(255,244,214,.38)";
        g.lineWidth = 2;
        g.setLineDash([7, 8]);
        for (let i = 1; i < N; i++) {
          g.beginPath();
          g.moveTo(i * S, 0);
          g.lineTo(i * S, N * S);
          g.moveTo(0, i * S);
          g.lineTo(N * S, i * S);
          g.stroke();
        }
        g.setLineDash([]);
        for (const o of W.H.trees) palmTop(g, (o.i + 0.5) * S, (o.j + 0.5) * S, 20);
        for (const o of W.H) {
          const x = (o.i + 0.5) * S, y = (o.j + 0.5) * S;
          rr(g, x - 25, y - 25, 50, 50, 5);
          g.fillStyle = "#dcc096";
          g.fill();
          line(g, 1.4);
          roofTop(g, x, y, 38, ROOF[o.c], 0);
        }
        paper(g, -6, -6, N * S + 12, N * S + 12, 0.5);
      });
      const chart = () => pic("mp" + W.seed, N * MS + 40, N * MS + 40, (g) => {
        const w = N * MS;
        rr(g, -w / 2 - 12 + 3, -w / 2 - 12 + 6, w + 24, w + 24, 4);
        g.fillStyle = "rgba(28,14,10,.4)";
        g.fill();
        rr(g, -w / 2 - 12, -w / 2 - 12, w + 24, w + 24, 4);
        g.fillStyle = wash(g, "#ecd7a6", -w / 2, -w / 2, w, w, 0.5);
        g.fill();
        line(g, 2.2);
        g.save();
        g.clip();
        paper(g, -w / 2 - 12, -w / 2 - 12, w + 24, w + 24, 0.8);
        g.restore();
        g.strokeStyle = fade("#8a5a30", 0.28);
        g.lineWidth = 1.4;
        for (let i = 0; i <= N; i++) {
          g.beginPath();
          g.moveTo(i * MS - w / 2, -w / 2);
          g.lineTo(i * MS - w / 2, w / 2);
          g.moveTo(-w / 2, i * MS - w / 2);
          g.lineTo(w / 2, i * MS - w / 2);
          g.stroke();
        }
        for (const o of W.H.trees) {
          g.beginPath();
          g.arc((o.i + 0.5) * MS - w / 2, (o.j + 0.5) * MS - w / 2, 8, 0, 7);
          g.fillStyle = "#7a9a5a";
          g.fill();
          line(g, 1.4);
        }
        for (const o of W.H) {
          const x2 = (o.i + 0.5) * MS - w / 2, y2 = (o.j + 0.5) * MS - w / 2;
          rr(g, x2 - 11, y2 - 11, 22, 22, 2);
          g.fillStyle = tone(ROOF[o.c], 0.12);
          g.fill();
          line(g, 1.8);
        }
        const x = (W.X0.i + 0.5) * MS - w / 2, y = (W.X0.j + 0.5) * MS - w / 2;
        for (const [c, k] of [["#fbf2dc", 8], ["#a5201a", 4.4]]) {
          g.beginPath();
          g.moveTo(x - 10, y - 10);
          g.lineTo(x + 10, y + 10);
          g.moveTo(x + 10, y - 10);
          g.lineTo(x - 10, y + 10);
          line(g, k, c);
        }
      });
      const north = (g, x, y, r) => {
        g.save();
        g.translate(x, y);
        g.rotate(r);
        g.beginPath();
        g.moveTo(0, -20);
        g.lineTo(9, 10);
        g.lineTo(0, 4);
        g.lineTo(-9, 10);
        g.closePath();
        g.fillStyle = wash(g, "#c4472f", -9, -20, 18, 30);
        g.fill();
        line(g, 2.2);
        g.restore();
      };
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
          else {
            disc(g, 205, 262, 0, 0, "#000000", 0);
          }
          const py = W.pin.y;
          shade(g, W.pin.x + 5, py + 6, 14, 6, 0.4);
          put(g, pic("pin", 40, 62, (g2) => {
            g2.beginPath();
            g2.moveTo(0, 28);
            g2.lineTo(0, -8);
            line(g2, 5.4);
            line(g2, 2.6, "#d8d2c2");
            disc(g2, 0, -14, 13, 13, "#c4472f", 2.4);
            g2.beginPath();
            g2.arc(-4, -18, 4, 0, 7);
            g2.fillStyle = "rgba(255,255,240,.7)";
            g2.fill();
          }), W.pin.x, py - 26, W.pin.on ? 1.12 : 1 + Math.sin(now / 260) * 0.04, W.pin.r);
          P.light(g, now);
          bits.draw(g, dt);
        }
      };
    };
  }
});

// ../../../tmp/mind-release/games/mmap/main.js
init_rules();
import { start } from "../../engines/round/1/round.js";

// ../../../tmp/mind-release/games/mmap/text.js
var text_default = {
  help: ["الخريطة الصغيرة فوق ترسم الحي نفسه، لكنها مدارة.", "السهم الأحمر يدلك على الشمال في الخريطة وفي الحي.", "اسحب الدبوس إلى البيت الذي عليه علامة × في الخريطة.", "مع التقدم تتشابه البيوت، وتصبح الزوايا أصعب، ثم تُطوى الخريطة."]
};

// ../../../tmp/mind-release/games/mmap/sound.js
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

// ../../../tmp/mind-release/games/mmap/main.js
start({ rules: rules_default, text: text_default, sound: sound_default, looks: { modern: () => Promise.resolve().then(() => (init_look_modern(), look_modern_exports)) } });
