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

// ../../../tmp/mind-release/games/sorter/rules.js
var BIN, rules_default;
var init_rules = __esm({
  "../../../tmp/mind-release/games/sorter/rules.js"() {
    BIN = [[356, 666], [74, 666]];
    rules_default = {
      id: "sorter",
      mode: "run",
      max: 30,
      sayY: 262,
      run: { secs: 70, first: 3, ups: 4 },
      create(_, api) {
        const { run, rnd, emit } = api;
        const CUE = { color: api.word("colour"), shape: api.word("shape"), count: api.word("count"), fill: api.word("fill") }, L0 = run.lv, cs = [0, 1, 2, 3].sort(() => rnd() - 0.5).slice(0, 2);
        const sh = ["circle", "star", "square", "tri"].sort(() => rnd() - 0.5).slice(0, 2), F = { color: cs, shape: sh, count: [1, 2], fill: [0, 1] };
        let rules, rule = "color", q = null, t = 0, flyers = [], sw = 1, left = 0, belt = 0, drag = null, wait = 0.8, pop = [0, 0], nudge = 0;
        const set = () => run.lv < 4 ? ["color", "shape"] : run.lv < 10 ? ["color", "shape", "count"] : ["color", "shape", "count", "fill"];
        const change = (f) => {
          const o = set().filter((r) => r !== rule);
          rule = o[rnd() * o.length | 0];
          sw = 0;
          left = run.lv < 3 ? 4 + (rnd() * 2 | 0) : run.lv < 9 ? 2 + (rnd() * 3 | 0) : 1 + (rnd() * 2 | 0);
          if (!f) {
            emit("flip");
          }
        };
        change(1);
        const spawn = () => {
          if (left-- <= 0) change();
          const b = () => rnd() * 2 | 0;
          q = { color: b(), shape: b(), count: b(), fill: run.lv >= 10 ? b() : 0, x: 215, y: 236, vx: 0, T: Math.max(0.62, 1.95 - run.lv * 0.062), t: 0 };
          if (rnd() < 0.6) q[set().find((r) => r !== rule)] = 1 - q[rule];
        };
        function send(s) {
          if (!q || run.over) return;
          const ok = q[rule] === s;
          if (ok) run.rt(q.t * q.T);
          flyers.push({ v: q, s, x: q.x, y: q.y, t: 0, ok });
          q = null;
          emit("swipe");
          if (!ok) api.say(api.word("rule") + CUE[rule], 900);
          run.mark(ok, 1);
          if (ok) emit("take");
          else emit("no");
          wait = Math.max(0.07, 0.3 - run.lv * 0.014) + (ok ? 0 : 0.4);
        }
        return {
          /* what the look may see */
          get belt() {
            return belt;
          },
          pop,
          set,
          get rule() {
            return rule;
          },
          cs,
          sh,
          get q() {
            return q;
          },
          get nudge() {
            return nudge;
          },
          get flyers() {
            return flyers;
          },
          get sw() {
            return sw;
          },
          CUE,
          idle: true,
          down(x, y) {
            if (q && y > 300) drag = { x, y, v: performance.now() };
          },
          move(x, y) {
            if (!drag || !q) return;
            nudge = x - drag.x;
            if (Math.abs(nudge) > 54) {
              send(nudge > 0 ? 0 : 1);
              drag = null;
              nudge = 0;
            }
          },
          up(x, y) {
            if (drag && q && Math.abs(x - drag.x) < 14) {
              if (y > 560 && x > 270) send(0);
              else if (y > 560 && x < 160) send(1);
            }
            drag = null;
            nudge = 0;
          },
          probe() {
            if (!q || q.t < 0.25) return null;
            const s = q[rule];
            return { drag: [[215, 480], [215 + (s ? -90 : 90), 480]], n: 3, hold: 0, rest: 20 };
          },
          step(dt) {
            const stop = api.paused;
            if (!stop && !run.over) {
              run.tick(dt);
              belt += dt * (110 + run.lv * 9);
              if (!q && (wait -= dt) <= 0) spawn();
              if (q) {
                q.t += dt / q.T;
                if (q.t >= 1) {
                  flyers.push({ v: q, s: 2, x: q.x, y: 660, t: 0 });
                  q = null;
                  wait = 0.5;
                  api.say(api.word("fell"), 900);
                  run.mark(false);
                }
              }
            }
            sw = Math.min(1, sw + dt * 5);
            BIN.forEach(([x, y], s) => {
              pop[s] = Math.max(0, pop[s] - dt * 3.4);
            });
            if (q) {
              const e = q.t;
              const y = 262 + e * 398;
              q.y = y;
              q.x = 215 + nudge * 0.5;
            }
            for (const f of flyers) {
              f.t += dt * 2.6;
              if (f.t >= 1 && !f.d) {
                f.d = 1;
                pop[f.s] = 1;
                emit("fell");
                if (f.ok) emit("spark", { f });
              }
            }
            flyers = flyers.filter((f) => f.t < 1.05);
          }
        };
      }
    };
  }
});

// ../../../tmp/mind-release/games/sorter/look-modern.js
var look_modern_exports = {};
__export(look_modern_exports, {
  default: () => look_modern_default
});
import { clamp, mix, ease } from "../../engines/math/1.js";
import { put, pic, PAINTS, shape, text, sign, place } from "../../engines/paint/1/play.js";
import { wash, line, rr, shade, fade, INK, disc, poly } from "../../engines/paint/1/kit.js";
import { wall, lamp, desk } from "../../engines/paint/1/scene.js";
import { gear } from "../../engines/paint/1/clutter.js";
var look_modern_default;
var init_look_modern = __esm({
  "../../../tmp/mind-release/games/sorter/look-modern.js"() {
    init_rules();
    look_modern_default = (api, W) => {
      const { bits } = api;
      const P = place((g, X) => {
        wall(g, X, 700, "#6f7f74", { pat: 3 });
        for (const x of [-60, 60, 370, 490]) lamp(g, x, 196, 0.8, "#c8452e");
        desk(g, X, 716, "#6d4429");
        for (const s of [-1, 1]) {
          poly(g, [[215 + s * 62, 300], [215 + s * 80, 300], [215 + s * 96, 720], [215 + s * 74, 720]], "#5f6d75", 2.4);
        }
      }, {
        lamps: () => [[60, 190, 170, 0.9], [370, 190, 170, 0.9], [215, 470, 220, 0.8], [215, 740, 240, 0.6]],
        dress(g, X) {
          gear(g, 40, 392, 44, "#b98a4a");
          gear(g, 98, 456, 24, "#8a979c", 0.3);
          gear(g, 392, 400, 40, "#a9744a", 0.5);
          gear(g, 340, 452, 22, "#8a979c");
          gear(g, 26, 508, 22, "#a9744a", 0.8);
          gear(g, 410, 500, 26, "#b98a4a", 0.1);
          g.beginPath();
          g.moveTo(X.L, 292);
          g.lineTo(96, 292);
          g.moveTo(334, 292);
          g.lineTo(X.R, 292);
          line(g, 15);
          line(g, 11, "#8a6a4a");
          line(g, 3, "rgba(255,240,206,.35)");
        }
      });
      const img = (v) => pic(`so${W.cs}${W.sh}${v.color}${v.shape}${v.count}${v.fill}${W.set().includes("count")}`, 92, 98, (g) => {
        rr(g, -39, -35, 78, 80, 13);
        g.fillStyle = "rgba(20,12,8,.42)";
        g.fill();
        rr(g, -40, -40, 80, 80, 13);
        g.fillStyle = wash(g, "#f7ecd2", -40, -40, 80, 80, 0.6);
        g.fill();
        line(g, 2.6);
        const c = PAINTS[W.cs[v.color]], k = W.sh[v.shape], n = W.set().includes("count") ? v.count + 1 : 1;
        for (const [x, s] of n === 1 ? [[0, 23]] : [[-17, 15], [17, 15]]) {
          shape(g, k, x, 0, s, c, 2.4);
          if (v.fill) shape(g, k, x, k === "tri" ? s * 0.16 : 0, s * 0.46, "#fbf2dc", 1.6);
        }
      });
      return {
        on: {
          spark({ f }) {
            bits.add(...[BIN[f.s][0], BIN[f.s][1] - 46], 7, { v: 90, r: 2.6, star: 1, life: 0.6, col: ["#ffe28a", "#fff"] });
          }
        },
        back: (g) => P.back(g),
        draw(g, _, now, dt) {
          g.save();
          g.beginPath();
          g.moveTo(215 - 62, 250);
          g.lineTo(215 + 62, 250);
          g.lineTo(215 + 82, 690);
          g.lineTo(215 - 82, 690);
          g.closePath();
          g.fillStyle = wash(g, "#4a4440", 130, 250, 170, 440, 0.7);
          g.fill();
          g.save();
          g.clip();
          for (let i = -1; i < 13; i++) {
            const y = 250 + ((i * 38 + W.belt) % 456 + 456) % 456, k = (y - 250) / 440;
            g.beginPath();
            g.moveTo(215 - 62 - k * 20, y);
            g.lineTo(215 + 62 + k * 20, y);
            line(g, 3, "rgba(255,240,210,.14)");
          }
          g.restore();
          line(g, 3);
          g.restore();
          for (const y of [250, 690]) {
            const w = y < 300 ? 72 : 92;
            rr(g, 215 - w, y - 12, w * 2, 24, 12);
            g.fillStyle = wash(g, "#8a979c", 215 - w, y - 12, w * 2, 24);
            g.fill();
            line(g, 2.6);
          }
          BIN.forEach(([x, y], s) => {
            const k = 1 + Math.sin(W.pop[s] * Math.PI) * 0.07;
            put(g, pic("bin" + s, 140, 150, (g2) => {
              shade(g2, 0, 62, 66, 12, 0.55);
              g2.beginPath();
              g2.moveTo(-62, -48);
              g2.lineTo(-50, 58);
              g2.lineTo(50, 58);
              g2.lineTo(62, -48);
              g2.closePath();
              g2.fillStyle = wash(g2, "#a8693c", -62, -48, 124, 106);
              g2.fill();
              line(g2, 3);
              for (const y2 of [-14, 26]) {
                g2.beginPath();
                g2.moveTo(-57, y2);
                g2.lineTo(57, y2);
                line(g2, 2, fade(INK, 0.5));
              }
              g2.beginPath();
              g2.ellipse(0, -48, 62, 15, 0, 0, 7);
              g2.fillStyle = "#3a241a";
              g2.fill();
              line(g2, 3);
            }), x, y, k);
            const m = W.set();
            const n = m.length;
            const Wd = 28;
            rr(g, x - n * Wd / 2 - 5, y - 17, n * Wd + 10, 38, 8);
            g.fillStyle = "#fbf2dc";
            g.fill();
            line(g, 2.2);
            m.forEach((r, i) => {
              const X2 = x + ((n - 1) / 2 - i) * Wd, Y = y + 2;
              if (r === W.rule) {
                rr(g, X2 - 14, Y - 16, 28, 32, 6);
                g.fillStyle = "rgba(240,178,58,.5)";
                g.fill();
              }
              if (r === "color") {
                g.beginPath();
                g.ellipse(X2, Y, 10.5, 9, 0.4, 0, 7);
                g.fillStyle = PAINTS[W.cs[s]];
                g.fill();
                line(g, 1.8);
              } else if (r === "shape") shape(g, W.sh[s], X2, Y, 10, "#8a7a68", 1.8);
              else if (r === "count") text(g, String(s + 1), X2, Y, 21, "#3a281e");
              else {
                disc(g, X2, Y, 10, 10, "#8a7a68", 1.8);
                if (s) disc(g, X2, Y, 4.5, 4.5, "#fbf2dc", 1.4);
              }
            });
          });
          if (W.q) {
            const e = W.q.t;
            const y = 262 + e * 398;
            const k = 0.74 + e * 0.4;
            put(g, img(W.q), W.q.x, y, k, W.nudge * 2e-3);
          }
          for (const f of W.flyers) {
            if (f.s === 2) {
              put(g, img(f.v), f.x, 660 + f.t * f.t * 200, 1.1, f.t, 1 - f.t);
              continue;
            }
            const e = clamp(f.t, 0, 1);
            const X2 = mix(f.x, BIN[f.s][0], ease(e));
            const Y = mix(f.y, BIN[f.s][1] - 52, e) - Math.sin(e * Math.PI) * 90;
            put(g, img(f.v), X2, Y, 1.05 - e * 0.4, (f.s ? -1 : 1) * e * 2, e > 0.85 ? (1 - e) * 6 : 1);
          }
          P.light(g, now);
          g.save();
          g.translate(215, 182);
          g.scale(1, Math.max(0.03, Math.abs(Math.cos((1 - ease(W.sw)) * Math.PI))));
          sign(g, 0, 0, 236, 78, { color: "#a8452e", shape: "#2f6f7a", count: "#7a5a2a", fill: "#6a3f78" }[W.rule]);
          text(g, W.CUE[W.rule], -18, 0, 28);
          const X = 82;
          if (W.rule === "color") PAINTS.slice(0, 4).forEach((c, i) => {
            g.beginPath();
            g.arc(X + (i % 2 ? 9 : -9), i > 1 ? 9 : -9, 8, 0, 7);
            g.fillStyle = c;
            g.fill();
            line(g, 1.8);
          });
          else if (W.rule === "shape") {
            shape(g, "square", X - 9, 4, 11, "#d8c49a", 2);
            shape(g, "circle", X + 8, -4, 11, "#f0dcb0", 2);
          } else if (W.rule === "count") text(g, "1 2", X, 0, 25, "#ffd98a");
          else {
            disc(g, X, 0, 16, 16, "#d8c49a", 2.2);
            disc(g, X, 0, 7, 7, "#6a3f78", 2);
          }
          g.restore();
          bits.draw(g, dt);
        }
      };
    };
  }
});

// ../../../tmp/mind-release/games/sorter/main.js
init_rules();
import { start } from "../../engines/round/1/round.js";

// ../../../tmp/mind-release/games/sorter/text.js
var text_default = {
  help: ["ادفع القطعة يمينًا أو يسارًا إلى السلة الصحيحة.", "اللوحة فوق البوابة تقول بأي صفة تفرز الآن: اللون أو الشكل أو العدد.", "على كل سلة علامتها في كل صفة. انتبه: القطعة قد توافق سلة في اللون والأخرى في الشكل.", "اسحب بسرعة قبل أن تسقط القطعة من الحزام."],
  fell: "سقطت القطعة",
  colour: "اللون",
  shape: "الشكل",
  count: "العدد",
  fill: "الحشوة",
  rule: "القاعدة: "
};

// ../../../tmp/mind-release/games/sorter/sound.js
var sound_default = {
  fell(snd) {
    snd.wood(0.4);
  },
  flip(snd) {
    snd.wood(0.7);
    snd.tone(880, 860, 0.2, 0, "sine", 0.1);
  },
  swipe(snd) {
    snd.air(500, 1300, 0.14, 0, 0.2);
  },
  take(snd) {
    snd.tone(660, 700, 0.08, 0, "triangle", 0.16);
  },
  no(snd) {
    snd.no();
  }
};

// ../../../tmp/mind-release/games/sorter/main.js
start({ rules: rules_default, text: text_default, sound: sound_default, looks: { modern: () => Promise.resolve().then(() => (init_look_modern(), look_modern_exports)) } });
