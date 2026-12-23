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

// ../../../tmp/mind-release/games/crash/rules.js
import { spring, shuffle } from "../../engines/math/1.js";
import { hues, KINDS, same } from "../../engines/things/1.js";
var X0, X1, Y0, Y1, rules_default;
var init_rules = __esm({
  "../../../tmp/mind-release/games/crash/rules.js"() {
    X0 = 34;
    X1 = 396;
    Y0 = 250;
    Y1 = 742;
    rules_default = {
      id: "crash",
      mode: "run",
      max: 22,
      run: { rounds: 12 },
      sayY: 700,
      create(_, api) {
        const { run, rnd, emit } = api;
        let S, cols, rows, phase = "look", t = 0, cov = { v: 0 }, extra, fail = null;
        const size = () => Math.min(88, (X1 - X0) / cols - 4, (Y1 - Y0) / rows - 20), at = (s) => [X0 + (s.p % cols + 0.5) * (X1 - X0) / cols, Y0 + ((s.p / cols | 0) + 1) * (Y1 - Y0) / rows - 12];
        const fresh = (av, twin) => {
          if (twin) for (const a of shuffle(av, rnd)) {
            const h = hues(a.k), c = h && shuffle(h, rnd).find((c2) => !av.some((b) => b.k === a.k && b.c === c2));
            if (c) return { k: a.k, c };
          }
          for (; ; ) {
            const k = KINDS[rnd() * KINDS.length | 0], h = hues(k), v = { k, c: h ? h[rnd() * h.length | 0] : void 0 };
            if (!av.some((a) => same(a, v)) && (run.lv > 4 || !av.some((a) => a.k === k))) return v;
          }
        };
        function next(keep) {
          const L = run.lv, n = Math.min(24, 4 + L);
          [cols, rows] = n < 6 ? [3, 2] : n < 9 ? [3, 3] : n < 12 ? [4, 3] : n < 16 ? [4, 4] : n < 20 ? [4, 5] : [5, 5];
          const free = shuffle([...Array(cols * rows).keys()], rnd), had = keep ? S.map((s) => s.v) : [];
          S = [];
          const base = shuffle(had, rnd).slice(0, n);
          while (base.length < n) base.push(fresh(base));
          S = base.map((v) => ({ v, p: free.pop() }));
          extra = null;
          fail = null;
          phase = "look";
          t = 0;
          api.hud(api.word("things", n));
          api.wake();
        }
        next();
        const look = () => Math.max(1.1, 0.9 + S.length * 0.24 - run.lv * 0.07);
        function cover() {
          phase = "hid";
          t = 0;
          emit("spark");
          api.later(run.lv > 9 ? 1500 : 1e3, () => {
            const v = S.map((s) => s.v);
            extra = { v: fresh(v, run.lv > 2 && rnd() < 0.4 + run.lv * 0.02), new: 1 };
            const all = [...S, extra];
            if (run.lv > 3) {
              const f = shuffle([...Array(cols * rows).keys()], rnd);
              all.forEach((s) => {
                s.p = f.pop();
              });
            } else extra.p = shuffle([...Array(cols * rows).keys()].filter((p) => !S.some((s) => s.p === p)), rnd)[0];
            S = all;
            phase = "find";
            t = 0;
            emit("e2");
          });
        }
        return {
          /* what the look may see */
          size,
          get rows() {
            return rows;
          },
          at,
          get phase() {
            return phase;
          },
          get extra() {
            return extra;
          },
          get fail() {
            return fail;
          },
          get S() {
            return S;
          },
          cov,
          idle: true,
          down(x, y) {
            if (phase === "look" && t > 0.8 && y > 250 && y < 800) return cover();
            if (phase !== "find" || t < 0.3) return;
            const s = S.find((s2) => {
              const [X, Y] = at(s2), h = (Y1 - Y0) / rows;
              return Math.abs(x - X) < (X1 - X0) / cols / 2 && y > Y - h + 12 && y < Y + 12;
            });
            if (!s) return;
            phase = "end";
            const ok = s === extra;
            if (ok) {
              run.rt(t);
              const [X, Y] = at(s);
              s.pop = 1;
              emit("e3", { X, Y, size });
            } else fail = s;
            if (!run.mark(ok)) api.later(ok ? 850 : 2300, () => next(true));
          },
          probe() {
            if (phase === "look") return t > 1 ? { tap: [215, 500] } : null;
            if (phase !== "find" || t < 0.4) return null;
            const [x, y] = at(extra);
            return { tap: [x, y - size() / 2] };
          },
          step(dt) {
            if (!api.paused) t += dt;
            if (phase === "look" && t > look()) cover();
            spring(cov, phase === "hid" ? 1 : 0, dt, 90, 16, api.calm);
            for (const s of S) {
              s.pop = Math.max(0, (s.pop || 0) - dt * 2);
            }
          }
        };
      }
    };
  }
});

// ../../../tmp/mind-release/games/crash/look-modern.js
var look_modern_exports = {};
__export(look_modern_exports, {
  default: () => look_modern_default
});
import { clamp } from "../../engines/math/1.js";
import { pic, put, place } from "../../engines/paint/1/play.js";
import { wood, shade, rr, line, tone } from "../../engines/paint/1/kit.js";
import { sky, row, cobbles, awning, bush } from "../../engines/paint/1/scene.js";
import { coil, barrel } from "../../engines/paint/1/clutter.js";
import { thing } from "../../engines/paint/1/things.js";
var look_modern_default;
var init_look_modern = __esm({
  "../../../tmp/mind-release/games/crash/look-modern.js"() {
    init_rules();
    look_modern_default = (api, W) => {
      const { bits } = api;
      const P = place((g, X) => {
        sky(g, X, 330, { sun: [330, 170, 26] });
        row(g, X, 400, 170, { seed: 9 });
        cobbles(g, X, 398, X.B, "#c2a27c", 30);
        shade(g, 215, 806, 240, 24, 0.5);
        wood(g, 10, 236, 18, 570, "#7a4a2e", { r: 3 });
        wood(g, 402, 236, 18, 570, "#7a4a2e", { r: 3 });
        wood(g, 24, 240, 382, 512, "#8f5c38", { r: 3, up: true, n: 160 });
        wood(g, 14, 748, 402, 46, "#a8693c", { r: 5, up: false });
        awning(g, 0, 176, 430, 58, "#c8452e", 10);
      }, {
        lamps: () => [[70, 330, 160, 0.8], [360, 330, 160, 0.8], [215, 560, 280, 0.85]],
        dress(g, X) {
          for (const [x, y, s, c, d] of [[6, 828, 0.8, "#d8447f", 2], [424, 828, 0.8, "#f0a030", 6]]) bush(g, x, y, s, c, d);
          coil(g, 392, 872, 1e-4);
          barrel(g, 36, 884, 0.7);
        }
      });
      return {
        on: {
          e3({ X, Y, size }) {
            bits.add(X, Y - size() / 2, 14, { v: 110, r: 3, star: 1, life: 0.8, col: ["#ffe28a", "#fff"] });
          }
        },
        back: (g) => P.back(g),
        draw(g, _, now, dt) {
          const z = W.size();
          for (let j = 0; j < W.rows; j++) {
            const y = Y0 + (j + 1) * (Y1 - Y0) / W.rows - 12;
            g.fillStyle = "rgba(20,10,6,.3)";
            g.fillRect(28, y + 11, 374, 7);
            g.drawImage(pic("csh", 374, 16, (g2) => wood(g2, -187, -7, 374, 13, "#b57a45", { r: 1, up: false })), 28, y - 1, 374, 16);
          }
          for (const s of W.S) {
            const [x, y] = W.at(s);
            shade(g, x, y, z * 0.4, 6, 0.5);
            thing(g, s.v, x, y - z / 2 + 3 - Math.sin(s.pop * Math.PI) * 14, z);
            if (W.phase === "end" && (s === W.extra || s === W.fail)) {
              rr(g, x - z / 2 - 3, y - z - 3, z + 6, z + 8, 10);
              line(g, 5, s === W.fail ? "#e2583c" : "#7fd08a");
            }
          }
          if (W.cov.v > 4e-3) {
            const h = 520 * clamp(W.cov.v, 0, 1.02);
            g.save();
            g.beginPath();
            g.rect(20, 232, 390, h);
            g.clip();
            put(g, pic("ccl", 390, 524, (g2) => {
              const w = 390, H = 524;
              for (let i = 0; i < 10; i++) {
                const x = -w / 2 + i * w / 10, l = g2.createLinearGradient(x, 0, x + w / 10, 0), c = i % 2 ? "#f1dfb8" : "#2f7f80";
                l.addColorStop(0, tone(c, -0.3));
                l.addColorStop(0.5, tone(c, 0.1));
                l.addColorStop(1, tone(c, -0.28));
                g2.fillStyle = l;
                g2.fillRect(x, -H / 2, w / 10 + 1, H);
              }
              g2.beginPath();
              g2.rect(-w / 2, -H / 2, w, H);
              line(g2, 3);
              wood(g2, -w / 2, H / 2 - 14, w, 13, "#8a5432", { r: 2, up: false });
            }), 215, 232 + h - 262);
            g.restore();
          }
          P.light(g, now);
          bits.draw(g, dt);
        }
      };
    };
  }
});

// ../../../tmp/mind-release/games/crash/main.js
init_rules();
import { start } from "../../engines/round/1/round.js";

// ../../../tmp/mind-release/games/crash/text.js
var text_default = {
  help: ["انظر إلى البضاعة على الرفوف.", "ينزل الغطاء لحظة، ثم يرتفع وقد زاد غرض واحد.", "المس الغرض الجديد. ومع كل نجاح تزيد الأغراض.", "مع التقدم تتبدل الأماكن، ويشبه الدخيل غرضًا موجودًا بلون آخر."],
  things: (n) => n > 10 ? `${n} غرضًا` : `${n} أغراض`
};

// ../../../tmp/mind-release/games/crash/sound.js
var sound_default = {
  spark(snd) {
    snd.air(1500, 500, 0.35, 0, 0.22);
  },
  e2(snd) {
    snd.air(500, 1500, 0.35, 0, 0.2);
  }
};

// ../../../tmp/mind-release/games/crash/main.js
start({ rules: rules_default, text: text_default, sound: sound_default, looks: { modern: () => Promise.resolve().then(() => (init_look_modern(), look_modern_exports)) } });
