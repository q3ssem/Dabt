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

// ../../../tmp/mind-release/games/conf/rules.js
import { spring, mix, clamp, inBox } from "../../engines/math/1.js";
var J, BAR, rules_default;
var init_rules = __esm({
  "../../../tmp/mind-release/games/conf/rules.js"() {
    J = [[318, 356], [112, 356]];
    BAR = [215, 668, 330];
    rules_default = {
      id: "conf",
      mode: "run",
      max: 28,
      run: { rounds: 14 },
      sayY: 440,
      create(_, api) {
        const { run, rnd, emit } = api;
        let n, dots, phase, t, v = 0, drag = 0, lid = { v: 1 }, coins = 0, show = 0, last = 0, hist = [], big, T, btn = { x: 215, y: 802, w: 200, h: 58, t: api.word("myCall"), s: 21 }, vis = { v: 0 };
        function next() {
          const L = run.lv, base = 14 + Math.min(26, L) + rnd() * 8 | 0, r = 1 + Math.max(0.05, 0.42 * 0.89 ** L);
          big = rnd() * 2 | 0;
          const hi = Math.max(base + 1, Math.round(base * r));
          n = big ? [base, hi] : [hi, base];
          T = Math.max(0.25, 0.85 - L * 0.032);
          dots = n.map((k, j) => {
            const small = j === big && rnd() < 0.5, s = (small ? 5.4 : 6.6) * Math.min(1, 28 / Math.max(k, 18) + 0.32), D = [];
            for (let i = 0; i < k; i++) {
              let q, c = 0;
              do {
                q = [(rnd() - 0.5) * 112, -rnd() * 132 + 54];
              } while ((Math.abs(q[0]) > 52 - Math.max(0, -q[1] - 58) * 0.8 || D.some((d) => Math.hypot(d[0] - q[0], d[1] - q[1]) < s * 1.9)) && c++ < 220);
              D.push([...q, s * (0.86 + rnd() * 0.28), rnd() * 6 | 0]);
            }
            return D;
          });
          dots.id = rnd();
          phase = "wait";
          t = 0;
          v = 0;
          vis.v = 0;
          show = 0;
          api.wake();
        }
        next();
        function bet() {
          if (phase !== "ask" || Math.abs(v) < 0.04) return;
          const ch = v > 0 ? 0 : 1, c = Math.abs(v), ok = ch === big;
          phase = "end";
          hist.push([0.5 + c / 2, ok]);
          last = Math.round(ok ? 10 * c * (2 - c) : -10 * c * (1 + c));
          coins += last;
          show = 1;
          api.hud(api.word("points", coins));
          emit("next");
          if (ok) {
            for (let i = 0; i < Math.max(1, last); i++) emit("coin");
          }
          const over = run.mark(ok);
          if (over) return;
          api.later(1500, next);
        }
        const fin = run.finish;
        run.finish = () => {
          const a = hist.reduce((s, h) => s + h[0], 0) / hist.length, b = hist.filter((h) => h[1]).length / hist.length, d = Math.round((a - b) * 100);
          fin({ title: Math.abs(d) <= 7 ? api.word("calibrated") : d > 0 ? api.word("over") : api.word("under"), text: api.word("summary", hist.filter((h) => h[1]).length, hist.length, Math.round(b * 100), Math.round(a * 100), coins) });
        };
        const setV = (x) => {
          const q = clamp((x - BAR[0]) / (BAR[2] / 2), -1, 1), s = Math.round(q * 10);
          if (Math.round(v * 10) !== s) emit("slide", { s });
          v = q;
        };
        return {
          /* what the look may see */
          lid,
          get dots() {
            return dots;
          },
          get phase() {
            return phase;
          },
          get big() {
            return big;
          },
          get n() {
            return n;
          },
          vis,
          get v() {
            return v;
          },
          get show() {
            return show;
          },
          get last() {
            return last;
          },
          btn,
          idle: true,
          down(x, y) {
            if (inBox(x, y, btn)) {
              btn.down = 1;
              return;
            }
            if (phase === "ask" && y > 600 && y < 760) {
              drag = 1;
              setV(x);
            } else if (phase === "ask") J.forEach(([X, Y], j) => {
              if (Math.abs(x - X) < 90 && Math.abs(y - Y) < 130) setV(BAR[0] + (j ? -1 : 1) * 40);
            });
          },
          move(x) {
            if (drag) setV(x);
          },
          up(x, y) {
            drag = 0;
            if (btn.down) {
              btn.down = 0;
              if (inBox(x, y, btn, 14)) bet();
            }
          },
          probe() {
            if (phase !== "ask") return null;
            const s = big ? -1 : 1;
            return v * s < 0.5 ? { drag: [[BAR[0] + v * BAR[2] / 2, BAR[1]], [BAR[0] + s * BAR[2] * 0.4, BAR[1]]], n: 4, hold: 30 } : { tap: [btn.x, btn.y] };
          },
          step(dt) {
            if (!api.paused) t += dt;
            if (phase === "wait" && t > 0.55) {
              phase = "look";
              t = 0;
              emit("show");
            }
            if (phase === "look" && t > T) {
              phase = "ask";
              t = 0;
              emit("decide");
            }
            const open = phase === "look" || phase === "end";
            spring(lid, open ? 0 : 1, dt, 260, 24, api.calm);
            vis.v = mix(vis.v, v, Math.min(1, dt * 16));
            const m = Math.abs(v);
            if (show > 0) {
              show = Math.max(0, show - dt * 0.7);
            }
            btn.on = phase === "ask" && m > 0.04;
          }
        };
      }
    };
  }
});

// ../../../tmp/mind-release/games/conf/look-modern.js
var look_modern_exports = {};
__export(look_modern_exports, {
  default: () => look_modern_default
});
import { clamp as clamp2 } from "../../engines/math/1.js";
import { put, pic, PAINTS, sign, text, BRASS, arrow, button, place } from "../../engines/paint/1/play.js";
import { shade, disc, wood, rr, line, wash, fade, INK } from "../../engines/paint/1/kit.js";
import { wall, columns, shelf, desk } from "../../engines/paint/1/scene.js";
import { lantern, stack } from "../../engines/paint/1/clutter.js";
var jp, jarBack, jarFront, cloth, look_modern_default;
var init_look_modern = __esm({
  "../../../tmp/mind-release/games/conf/look-modern.js"() {
    init_rules();
    jp = (g) => {
      g.beginPath();
      g.moveTo(-40, -92);
      g.lineTo(-40, -76);
      g.bezierCurveTo(-70, -62, -74, -40, -74, 0);
      g.bezierCurveTo(-74, 70, -66, 104, -44, 108);
      g.lineTo(44, 108);
      g.bezierCurveTo(66, 104, 74, 70, 74, 0);
      g.bezierCurveTo(74, -40, 70, -62, 40, -76);
      g.lineTo(40, -92);
      g.closePath();
    };
    jarBack = (g) => {
      jp(g);
      g.fillStyle = "rgba(38,58,66,.62)";
      g.fill();
      line(g, 2.8);
    };
    jarFront = (g) => {
      jp(g);
      g.fillStyle = "rgba(200,235,235,.12)";
      g.fill();
      g.beginPath();
      g.moveTo(-60, -34);
      g.bezierCurveTo(-66, 0, -64, 50, -56, 82);
      line(g, 7, "rgba(255,255,255,.4)");
      g.beginPath();
      g.moveTo(56, -40);
      g.quadraticCurveTo(63, -10, 60, 24);
      line(g, 4, "rgba(255,255,255,.25)");
      wood(g, -48, -112, 96, 22, "#a87443", { r: 6, up: false });
    };
    cloth = (g, c) => {
      g.beginPath();
      g.moveTo(-50, -100);
      g.lineTo(50, -100);
      g.bezierCurveTo(84, -60, 86, 20, 80, 92);
      g.quadraticCurveTo(62, 78, 46, 94);
      g.quadraticCurveTo(24, 80, 0, 96);
      g.quadraticCurveTo(-24, 80, -46, 94);
      g.quadraticCurveTo(-62, 78, -80, 92);
      g.bezierCurveTo(-86, 20, -84, -60, -50, -100);
      g.fillStyle = wash(g, c, -80, -100, 160, 196);
      g.fill();
      line(g, 2.6);
      g.beginPath();
      for (const x of [-46, -16, 18, 48]) {
        g.moveTo(x * 0.6, -96);
        g.quadraticCurveTo(x * 1.2, -10, x * 1.25, 80);
      }
      line(g, 1.7, fade(INK, 0.4));
    };
    look_modern_default = (api, W) => {
      const { bits } = api;
      const P = place((g, X) => {
        wall(g, X, 560, "#8a7a94", { pat: 1 });
        columns(g, X, 108, 520);
        shelf(g, X.L - 10, 470, X.R - X.L + 20, 18);
        desk(g, X, 546, "#7d4c2e");
      }, {
        lamps: () => [[112, 300, 200, 0.9], [318, 300, 200, 0.9], [215, 700, 270, 0.8]],
        dress(g, X) {
          lantern(g, 215, 108, 34, 0.9, X.n);
          stack(g, 38, 872, 0.7);
        }
      });
      return {
        on: {
          coin() {
            bits.add(215, 600, 1, { v: 160, r: 4, g: 260, life: 1.1, col: "#f0b23a" });
          }
        },
        back: (g) => P.back(g),
        draw(g, _, now, dt) {
          J.forEach(([x, y], j) => {
            shade(g, x, 470, 82, 12, 0.5);
            put(g, pic("jb", 170, 240, jarBack), x, y);
            if (W.lid.v < 0.97) {
              g.save();
              g.globalAlpha = clamp2(1.1 - W.lid.v, 0, 1);
              put(g, pic(`jd${j}${W.dots.id}`, 170, 240, (g2) => {
                for (const [a, b, s, c2] of W.dots[j]) {
                  disc(g2, a, b + 22, s, s, PAINTS[c2], 1.3);
                  g2.beginPath();
                  g2.arc(a - s * 0.3, b + 22 - s * 0.35, s * 0.24, 0, 7);
                  g2.fillStyle = "rgba(255,255,245,.8)";
                  g2.fill();
                }
              }), x, y);
              g.restore();
            }
            put(g, pic("jf", 170, 240, jarFront), x, y);
            const c = clamp2(W.lid.v, 0, 1.05);
            if (c > 0.02) {
              g.save();
              g.beginPath();
              g.rect(x - 90, y - 130, 180, 40 + 200 * c);
              g.clip();
              put(g, pic("jc" + j, 180, 220, (g2) => cloth(g2, j ? "#3f78a8" : "#b5493a")), x, y + 2);
              g.restore();
            }
            if (W.phase === "end") {
              sign(g, x, y - 138, 96, 42, j === W.big ? "#2f7a4c" : "#6d4429");
              text(g, String(W.n[j]), x, y - 138, 25);
            }
          });
          wood(g, BAR[0] - BAR[2] / 2 - 22, BAR[1] - 24, BAR[2] + 44, 48, "#9a6238", { r: 24, up: false });
          rr(g, BAR[0] - BAR[2] / 2 - 4, BAR[1] - 8, BAR[2] + 8, 16, 8);
          g.fillStyle = "#3a241a";
          g.fill();
          line(g, 2);
          if (Math.abs(W.vis.v) > 0.01) {
            const a = Math.min(BAR[0], BAR[0] + W.vis.v * BAR[2] / 2), w = Math.abs(W.vis.v) * BAR[2] / 2;
            rr(g, a, BAR[1] - 6, w, 12, 5);
            g.fillStyle = "#f0b23a";
            g.fill();
          }
          for (let i = -5; i <= 5; i++) {
            g.beginPath();
            g.moveTo(BAR[0] + i * BAR[2] / 10, BAR[1] + 12);
            g.lineTo(BAR[0] + i * BAR[2] / 10, BAR[1] + (i % 5 ? 17 : 21));
            line(g, 2, "#f3e2bd");
          }
          const X = BAR[0] + W.vis.v * BAR[2] / 2;
          shade(g, X + 2, BAR[1] + 12, 26, 10, 0.5);
          disc(g, X, BAR[1], 24, 24, BRASS, 2.8);
          disc(g, X, BAR[1], 16, 16, "#f0cd7e", 1.8);
          const m = Math.abs(W.v);
          if (m > 0.04) arrow(g, X, BAR[1], W.v > 0 ? 0 : Math.PI, 9, "#7a4a1e", 3.6);
          text(g, m < 0.04 ? api.word("drag") : api.word("sure", Math.round(50 + m * 50)), 215, 606, 21, "#fff2d0", { edge: 5 });
          P.light(g, now);
          if (W.show > 0) {
            g.globalAlpha = Math.min(1, W.show * 2);
            text(g, (W.last > 0 ? "+" : "") + W.last, 215, 560 - (1 - W.show) * 60, 44, W.last > 0 ? "#ffd257" : "#ff8a6a", { edge: 8 });
            g.globalAlpha = 1;
          }
          button(g, W.btn);
          bits.draw(g, dt);
        }
      };
    };
  }
});

// ../../../tmp/mind-release/games/conf/main.js
init_rules();
import { start } from "../../engines/round/1/round.js";

// ../../../tmp/mind-release/games/conf/text.js
var text_default = {
  help: ["تنكشف الجرتان لحظة. أيهما فيها خرز أكثر؟", "اسحب المؤشر نحو الجرة التي تختارها. كلما ابتعد عن الوسط كانت ثقتك أكبر.", "الثقة العالية تكسب نقاطًا أكثر إن أصبت، وتخسر أكثر إن أخطأت. فلا تبالغ وأنت تخمّن.", "في النهاية تعرف: هل ثقتك في مكانها؟"],
  drag: "اسحب نحو الجرة الأكثر",
  sure: (n) => `ثقتك ${n}%`,
  myCall: "هذا حكمي",
  points: (n) => `النقاط ${n}`,
  calibrated: "ثقتك في مكانها",
  over: "تثق أكثر من اللازم",
  under: "أنت أدق مما تظن",
  summary: (length, length2, n, n2, coins) => `أصبت ${length} من ${length2}، أي ${n}%، وكانت ثقتك ${n2}%. نقاطك ${coins}.`
};

// ../../../tmp/mind-release/games/conf/sound.js
var sound_default = {
  show(snd) {
    snd.air(500, 1300, 0.2, 0, 0.16);
  },
  decide(snd) {
    snd.wood(0.8);
  },
  next(snd) {
    snd.air(900, 1500, 0.3, 0, 0.16);
  },
  slide(snd, { s }) {
    snd.tone(300 + Math.abs(s) * 40, 300 + Math.abs(s) * 40, 0.03, 0, "triangle", 0.1);
  }
};

// ../../../tmp/mind-release/games/conf/main.js
start({ rules: rules_default, text: text_default, sound: sound_default, looks: { modern: () => Promise.resolve().then(() => (init_look_modern(), look_modern_exports)) } });
