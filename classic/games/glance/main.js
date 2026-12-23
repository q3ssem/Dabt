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

// ../../../tmp/mind-release/games/glance/rules.js
import { shuffle, TAU } from "../../engines/math/1.js";
var SHAPES, C, R, W8, rules_default;
var init_rules = __esm({
  "../../../tmp/mind-release/games/glance/rules.js"() {
    SHAPES = ["circle", "square", "tri", "star", "moon", "drop", "cross", "hex"];
    C = [215, 456];
    R = 152;
    W8 = Array.from({ length: 8 }, (_, i) => [C[0] + Math.cos(i * TAU / 8 - Math.PI / 2) * R, C[1] + Math.sin(i * TAU / 8 - Math.PI / 2) * R]);
    rules_default = {
      id: "glance",
      mode: "run",
      max: 28,
      run: { rounds: 14, ups: 2 },
      sayY: 640,
      create(_, api) {
        const { run, rnd, emit } = api;
        let fl, phase, t, ms, pick, pair, i;
        function next() {
          const L = run.lv, n = Math.min(8, 5 + (L >> 2));
          ms = Math.max(34, 400 * 0.88 ** L);
          const pos = shuffle([...Array(8).keys()], rnd).slice(0, n), one = rnd() * 6 | 0, mono = L > 4, pool = shuffle(SHAPES, rnd).slice(0, n - 1);
          const S = pool.map((k, j) => ({ k, c: mono ? one : (one + j) % 6 }));
          fl = [S[0], ...S];
          pair = [pos[0], pos[1]];
          fl = shuffle(fl.map((s, j) => ({ ...s, p: pos[j] })), rnd);
          if (fl.findIndex((f) => f.p === pair[0]) + 1 === fl.findIndex((f) => f.p === pair[1]) && n > 4) fl = shuffle(fl, rnd);
          phase = "fix";
          t = 0;
          i = -1;
          pick = [];
          api.wake();
        }
        next();
        const gap = () => Math.max(0.07, 0.2 - run.lv * 6e-3);
        let cur, mask;
        return {
          /* what the look may see */
          get cur() {
            return cur;
          },
          get fl() {
            return fl;
          },
          get phase() {
            return phase;
          },
          get mask() {
            return mask;
          },
          get pick() {
            return pick;
          },
          get pair() {
            return pair;
          },
          get t() {
            return t;
          },
          idle: true,
          down(x, y) {
            if (phase !== "tap") return;
            const k = W8.findIndex(([a, b]) => Math.hypot(x - a, y - b) < 54);
            if (k < 0) return;
            if (pick.includes(k)) {
              pick = [];
              return emit("tap");
            }
            pick.push(k);
            emit("tap");
            api.buzz(5);
            if (pick.length === 2) {
              phase = "end";
              const ok = pick.every((p) => pair.includes(p));
              if (ok) run.rt(t);
              if (ok) for (const p of pair) emit("spark", { p });
              if (!run.mark(ok)) api.later(ok ? 900 : 2200, next);
            }
          },
          probe() {
            if (phase !== "tap") return null;
            const p = pair.find((p2) => !pick.includes(p2));
            return p === void 0 ? null : { tap: W8[p], rest: 40 };
          },
          step(dt) {
            if (!api.paused) t += dt;
            if (phase === "fix" && t > 0.8) {
              phase = "flash";
              t = 0;
            }
            cur = -1;
            mask = -1;
            if (phase === "flash") {
              const T = ms / 1e3 + gap(), k = Math.floor(t / T), u = t - k * T;
              if (k >= fl.length) {
                phase = "tap";
                t = 0;
              } else {
                if (k !== i) {
                  i = k;
                  emit("blink");
                }
                if (u < ms / 1e3) cur = k;
                else if (u < ms / 1e3 + 0.1) mask = k;
              }
            }
          }
        };
      }
    };
  }
});

// ../../../tmp/mind-release/games/glance/look-modern.js
var look_modern_exports = {};
__export(look_modern_exports, {
  default: () => look_modern_default
});
import { TAU as TAU2 } from "../../engines/math/1.js";
import { shape, PAINTS, put, pic, place, BRASS } from "../../engines/paint/1/play.js";
import { disc, line, glow, shade, wood } from "../../engines/paint/1/kit.js";
import { sky, hills, sea, palm, bush } from "../../engines/paint/1/scene.js";
var look_modern_default;
var init_look_modern = __esm({
  "../../../tmp/mind-release/games/glance/look-modern.js"() {
    init_rules();
    look_modern_default = (api, W) => {
      const { bits } = api;
      const P = place((g, X) => {
        sky(g, X, 760, { sun: [60, 186, 22], top: X.n ? void 0 : "#86a9c4", low: "#f2c79a" });
        hills(g, X, 770, 60, "#b08c6a", 8);
        sea(g, X, 766, X.B + 10, "#358c98");
        shade(g, 215, 790, 170, 18, 0.4);
        for (const s of [-1, 1]) {
          g.beginPath();
          g.moveTo(215 + s * 26, 470);
          g.lineTo(215 + s * 120, 800);
          line(g, 20);
          line(g, 14, "#8a5432");
        }
        wood(g, 60, 784, 310, 22, "#6d4429", { r: 6, up: false });
        g.beginPath();
        g.arc(...C, R + 14, 0, 7);
        line(g, 24);
        line(g, 17, "#c8703c");
        g.beginPath();
        g.arc(...C, R - 38, 0, 7);
        line(g, 12);
        line(g, 7, "#d9a441");
        for (let i = 0; i < 8; i++) {
          const a = i * TAU2 / 8 - Math.PI / 2 + TAU2 / 16;
          g.beginPath();
          g.moveTo(...C);
          g.lineTo(C[0] + Math.cos(a) * (R + 14), C[1] + Math.sin(a) * (R + 14));
          line(g, 11);
          line(g, 6, "#b57a45");
        }
        for (const [x, y] of W8) {
          shade(g, x + 3, y + 8, 50, 50, 0.4);
          disc(g, x, y, 47, 47, BRASS, 3);
          disc(g, x, y, 37, 37, "#23363e", 2.4);
        }
      }, {
        lamps: () => [[215, 456, 240, 0.85], [215, 190, 200, 0.5]],
        dress(g, X) {
          palm(g, 24, 804, 120, 1);
          palm(g, 408, 804, 96, 0.86);
          for (const [x, y, s, c, d] of [[52, 802, 0.5, "#d8447f", 2], [384, 800, 0.5, "", 6]]) bush(g, x, y, s, c, d);
          g.beginPath();
          g.ellipse(215, 812, 260, 9, 0, 0.1, 3);
          line(g, 3, "rgba(240,255,250,.7)");
        }
      });
      return {
        on: {
          spark({ p }) {
            bits.add(...W8[p], 10, { v: 100, r: 3, star: 1, life: 0.8, col: ["#ffe28a", "#fff"] });
          }
        },
        back: (g) => P.back(g),
        draw(g, _, now, dt) {
          W8.forEach(([x, y], p) => {
            const f = W.cur >= 0 && W.fl[W.cur].p === p ? W.fl[W.cur] : W.phase === "end" ? W.fl.find((f2) => f2.p === p) : null;
            if (f) {
              disc(g, x, y, 37, 37, "#fbf2dc", 2.4);
              shape(g, f.k, x, y, 20, PAINTS[f.c], 2.4);
            } else if (W.mask >= 0 && W.fl[W.mask].p === p) put(g, pic("gm", 76, 76, (g2) => {
              g2.beginPath();
              g2.arc(0, 0, 36, 0, 7);
              g2.save();
              g2.clip();
              for (let j = 0; j < 60; j++) {
                g2.fillStyle = PAINTS[j * 7 % 6];
                g2.fillRect(-38 + j * 37 % 76, -38 + j * 53 % 76, 12, 9);
              }
              g2.restore();
              g2.beginPath();
              g2.arc(0, 0, 37, 0, 7);
              line(g2, 2.4);
            }), x, y);
            const on = W.pick.includes(p), end = W.phase === "end" && W.pair.includes(p);
            if (on || end) {
              g.beginPath();
              g.arc(x, y, 50, 0, 7);
              line(g, 6, W.phase === "end" ? end ? "#7fd08a" : "#e2583c" : "#ffe28a");
            }
          });
          const s = 1 + (W.phase === "fix" ? Math.sin(W.t * 8) * 0.12 : 0);
          disc(g, ...C, 38, 38, "#2f5f6a", 3);
          shape(g, "star", C[0], C[1], 19 * s, "#f0b23a", 2.4);
          P.light(g, now);
          if (W.phase === "flash" || W.phase === "fix") {
            g.globalCompositeOperation = "lighter";
            glow(g, ...C, 60, "#ffd98a", 0.35);
            g.globalCompositeOperation = "source-over";
          }
          bits.draw(g, dt);
        }
      };
    };
  }
});

// ../../../tmp/mind-release/games/glance/main.js
init_rules();
import { start } from "../../engines/round/1/round.js";

// ../../../tmp/mind-release/games/glance/text.js
var text_default = {
  help: ["ثبّت نظرك على النجمة في الوسط.", "تومض أشكال في النوافذ واحدًا بعد الآخر، بسرعة.", "المس النافذتين اللتين ظهر فيهما الشكل نفسه.", "كلما أصبت قصرت الومضة وكثرت الأشكال."]
};

// ../../../tmp/mind-release/games/glance/sound.js
var sound_default = {
  blink(snd) {
    snd.tone(900, 890, 0.04, 0, "sine", 0.07);
  },
  tap(snd) {
    snd.tap();
  }
};

// ../../../tmp/mind-release/games/glance/main.js
start({ rules: rules_default, text: text_default, sound: sound_default, looks: { modern: () => Promise.resolve().then(() => (init_look_modern(), look_modern_exports)) } });
