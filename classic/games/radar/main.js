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

// ../../../tmp/mind-release/games/radar/rules.js
import { TAU, near } from "../../engines/math/1.js";
var C, RR, SH, rules_default;
var init_rules = __esm({
  "../../../tmp/mind-release/games/radar/rules.js"() {
    C = [215, 452];
    RR = 186;
    SH = ["tri", "square", "circle", "cross"];
    rules_default = {
      id: "radar",
      mode: "run",
      max: 30,
      sayY: 196,
      run: { secs: 75, first: 2, ups: 3 },
      create(_, api) {
        const { run, rnd, emit } = api;
        let a = 0, S = [], goal, nextS = 0.5, inner = 0, mode = 9, sw = 0, wedge = [];
        const pick = () => ({ k: SH[rnd() * Math.min(4, 3 + (run.lv / 4 | 0)) | 0], c: rnd() * Math.min(3, 2 + (run.lv / 5 | 0)) | 0 }), eq = (a2, b) => a2.k === b.k && a2.c === b.c;
        goal = pick();
        const pos = (s) => [C[0] + Math.cos(s.a) * s.r, C[1] + Math.sin(s.a) * s.r];
        function spawn() {
          let q;
          if (rnd() < 0.5) q = { ...goal };
          else do {
            q = pick();
            if (rnd() < 0.5) rnd() < 0.5 ? q.k = goal.k : q.c = goal.c;
          } while (eq(q, goal));
          q.a = rnd() * TAU;
          if (S.some((o) => Math.abs(Math.atan2(Math.sin(o.a - q.a), Math.cos(o.a - q.a))) < 0.34 && o.r > 110)) return;
          q.r = RR - 14;
          q.v = (RR - 20) / Math.max(3.8, 9.8 - run.lv * 0.28);
          q.w = (rnd() - 0.5) * 0.07;
          q.good = eq(q, goal);
          q.seen = 0;
          S.push(q);
        }
        const ripe = (s) => !inner || s.r < RR * 0.56;
        return {
          /* what the look may see */
          get inner() {
            return inner;
          },
          get a() {
            return a;
          },
          S,
          pos,
          get goal() {
            return goal;
          },
          idle: true,
          down(x, y) {
            if (run.over) return;
            const s = near(S.filter((s2) => s2.seen > 0.05), x, y, 40, pos);
            if (!s) {
              emit("tap");
              return;
            }
            if (s.good && !ripe(s)) {
              api.say(api.word("waitRing"), 1200);
              return;
            }
            S.splice(S.indexOf(s), 1);
            const [X, Y] = pos(s);
            if (s.good) {
              if (!inner) run.rt((performance.now() - s.at) / 1e3);
              emit("hit", { X, Y });
            } else api.say(api.word("notTarget"), 1e3);
            run.mark(s.good);
          },
          probe() {
            const s = S.find((s2) => s2.good && ripe(s2) && s2.seen > 0.25 && s2.r < RR * 0.9);
            return s ? { tap: pos(s), rest: 20 } : null;
          },
          step(dt, paused, now) {
            const stop = api.paused;
            if (!stop) {
              if (!run.over) run.tick(dt);
              const w = 2.7 + Math.min(2, run.lv * 0.075), a0 = a;
              a = (a + w * dt) % TAU;
              for (const s of S) {
                s.r -= s.v * dt;
                s.a += s.w * dt;
                s.seen = Math.max(0, s.seen - dt * (0.6 + run.lv * 0.02));
                let d = (s.a - a0) % TAU;
                if (d < 0) d += TAU;
                if (d < w * dt) {
                  s.seen = 1;
                  s.at ??= now;
                  if (s.good) emit("blip");
                  else emit("tick");
                }
              }
              for (const s of S.slice()) if (s.r < 17) {
                S.splice(S.indexOf(s), 1);
                if (s.good && !run.over) {
                  api.say(api.word("reached"), 1300);
                  run.mark(false);
                }
              }
              nextS -= dt;
              if (nextS <= 0 && !run.over && S.length < 5 + run.lv * 0.4) {
                spawn();
                nextS = Math.max(0.28, 0.95 - run.lv * 0.035);
              }
              mode -= dt;
              if (mode <= 0 && run.lv > 2) {
                inner = !inner;
                mode = inner ? 7 : 8;
                api.say(inner ? api.word("insideRing") : api.word("whole"), 1500);
                emit("bell");
              }
            }
          }
        };
      }
    };
  }
});

// ../../../tmp/mind-release/games/radar/look-modern.js
var look_modern_exports = {};
__export(look_modern_exports, {
  default: () => look_modern_default
});
import { TAU as TAU2 } from "../../engines/math/1.js";
import { shape, sign, text, place, BRASS } from "../../engines/paint/1/play.js";
import { line, glow, disc, rr, wood, shade, wash, mat, knob } from "../../engines/paint/1/kit.js";
import { wall, desk } from "../../engines/paint/1/scene.js";
import { sheets, pencil } from "../../engines/paint/1/clutter.js";
import { thing } from "../../engines/paint/1/things.js";
var CO, look_modern_default;
var init_look_modern = __esm({
  "../../../tmp/mind-release/games/radar/look-modern.js"() {
    init_rules();
    CO = ["#ff6b4a", "#ffd257", "#7ff0b0"];
    look_modern_default = (api, W) => {
      const { bits } = api;
      const P = place((g, X) => {
        wall(g, X, 700, "#4d6e70", { pat: 3, beam: null });
        wood(g, X.L - 5, 128, X.R - X.L + 10, 14, "#7d4e2d", { r: 0, up: false });
        desk(g, X, 690, "#7a4a2e");
        shade(g, 215, 690, 220, 30, 0.6);
        g.beginPath();
        g.moveTo(8, 690);
        g.lineTo(26, 262);
        g.quadraticCurveTo(30, 236, 56, 236);
        g.lineTo(374, 236);
        g.quadraticCurveTo(400, 236, 404, 262);
        g.lineTo(422, 690);
        g.closePath();
        g.fillStyle = wash(g, "#8d5a35", 8, 236, 414, 454);
        g.fill();
        mat(g, "wood", 1, 0.7);
        line(g, 3);
        for (const [x, y] of [[44, 256], [386, 256], [30, 668], [400, 668]]) knob(g, x, y, 5);
        g.beginPath();
        g.arc(...C, RR + 16, 0, 7);
        g.fillStyle = wash(g, BRASS, C[0] - 200, C[1] - 200, 400, 400);
        g.fill();
        mat(g, "metal", 0.9);
        line(g, 3);
        for (let i = 0; i < 24; i++) {
          const a = i * TAU2 / 24;
          g.beginPath();
          g.moveTo(C[0] + Math.cos(a) * (RR + 4), C[1] + Math.sin(a) * (RR + 4));
          g.lineTo(C[0] + Math.cos(a) * (RR + (i % 6 ? 10 : 14)), C[1] + Math.sin(a) * (RR + (i % 6 ? 10 : 14)));
          line(g, i % 6 ? 1.6 : 3);
        }
        for (const [x, a] of [[70, -0.9], [150, 0.4], [280, 1.1], [360, -0.2]]) {
          disc(g, x, 762, 27, 27, BRASS, 2.4);
          disc(g, x, 762, 20, 20, "#fbf0d6", 1.8);
          g.beginPath();
          g.moveTo(x, 762);
          g.lineTo(x + Math.sin(a) * 15, 762 - Math.cos(a) * 15);
          line(g, 2.8, "#c4472f");
          knob(g, x, 762, 3.4);
        }
      }, {
        lamps: () => [[215, 452, 260, 0.5, "#8effc4"], [70, 210, 120, 0.7], [360, 210, 120, 0.7], [215, 770, 190, 0.6]],
        dress(g, X) {
          sheets(g, 48, 862, -0.16, (g2) => {
            g2.beginPath();
            g2.arc(-4, 2, 18, 0, 7);
            g2.moveTo(-34, 2);
            g2.lineTo(30, 2);
            g2.moveTo(-4, -24);
            g2.lineTo(-4, 26);
            line(g2, 1.2, "rgba(60,90,110,.7)");
          });
          pencil(g, 384, 846, 74, -0.5, "#d99a2c");
          thing(g, { k: "cup", c: "blue" }, 400, 874, 0.01);
        }
      });
      return {
        on: {
          hit({ X, Y }) {
            bits.add(X, Y, 14, { v: 120, r: 3, star: 1, life: 0.7, col: ["#c8ffd8", "#fff", "#7ff0b0"] });
          }
        },
        back: (g) => P.back(g),
        draw(g, _, now, dt) {
          g.save();
          g.beginPath();
          g.arc(...C, RR, 0, 7);
          g.clip();
          const q = g.createRadialGradient(...C, 10, ...C, RR);
          q.addColorStop(0, "#1f6a52");
          q.addColorStop(1, "#0c2f2b");
          g.fillStyle = q;
          g.fillRect(0, 240, 430, 430);
          if (W.inner) {
            g.beginPath();
            g.arc(...C, RR * 0.56, 0, 7);
            g.fillStyle = `rgba(150,255,190,${0.13 + Math.sin(now / 200) * 0.04})`;
            g.fill();
          }
          g.strokeStyle = "rgba(150,255,200,.3)";
          g.lineWidth = 1.6;
          for (const r of [0.28, 0.56, 0.84]) {
            g.beginPath();
            g.arc(...C, RR * r, 0, 7);
            g.stroke();
          }
          if (W.inner) {
            g.beginPath();
            g.arc(...C, RR * 0.56, 0, 7);
            line(g, 3.4, "#c8ffd8");
          }
          g.beginPath();
          g.moveTo(C[0] - RR, C[1]);
          g.lineTo(C[0] + RR, C[1]);
          g.moveTo(C[0], C[1] - RR);
          g.lineTo(C[0], C[1] + RR);
          g.strokeStyle = "rgba(150,255,200,.22)";
          g.lineWidth = 1.4;
          g.stroke();
          const cg = g.createConicGradient ? g.createConicGradient(W.a, ...C) : null;
          if (cg) {
            cg.addColorStop(0, "rgba(130,255,180,0)");
            cg.addColorStop(0.78, "rgba(130,255,180,0)");
            cg.addColorStop(1, "rgba(130,255,180,.5)");
            g.fillStyle = cg;
            g.fillRect(0, 240, 430, 430);
          }
          g.beginPath();
          g.moveTo(...C);
          g.lineTo(C[0] + Math.cos(W.a) * RR, C[1] + Math.sin(W.a) * RR);
          line(g, 3, "rgba(220,255,230,.9)");
          for (const s of W.S) if (s.seen > 0.02) {
            const [x, y] = W.pos(s);
            g.save();
            g.globalAlpha = Math.min(1, s.seen * 1.3);
            g.globalCompositeOperation = "lighter";
            glow(g, x, y, 26, CO[s.c], 0.45);
            g.globalCompositeOperation = "source-over";
            shape(g, s.k, x, y, 12.5, CO[s.c], 2, 0);
            g.restore();
          }
          disc(g, ...C, 9, 9, "#c8ffd8", 2);
          g.beginPath();
          g.ellipse(150, 350, 78, 34, -0.7, 0, 7);
          g.fillStyle = "rgba(255,255,255,.05)";
          g.fill();
          g.restore();
          g.beginPath();
          g.arc(...C, RR, 0, 7);
          line(g, 3.4);
          P.light(g, now);
          sign(g, 215, 182, 236, 68, "#2f6f7a");
          text(g, api.word("target"), 312, 182, 22, "#fff6dc", { al: "right" });
          rr(g, 116, 156, 76, 52, 10);
          g.fillStyle = "#123a33";
          g.fill();
          line(g, 2.2);
          shape(g, W.goal.k, 154, 182, 17, CO[W.goal.c], 2.2);
          bits.draw(g, dt);
        }
      };
    };
  }
});

// ../../../tmp/mind-release/games/radar/main.js
init_rules();
import { start } from "../../engines/round/1/round.js";

// ../../../tmp/mind-release/games/radar/text.js
var text_default = {
  help: ["الشعاع يدور، والسفن تظهر لحظة مروره فقط ثم تخفت.", "المس الهدف المرسوم فوق قبل أن يصل إلى المركز.", "السفن الأخرى تشبهه في الشكل أو اللون. اتركها.", "إذا أضاءت الحلقة الداخلية، فالمطلوب داخلها فقط حتى تنطفئ."],
  reached: "وصل الهدف إلى المركز",
  insideRing: "داخل الحلقة فقط",
  whole: "الشاشة كلها",
  target: "الهدف",
  waitRing: "انتظر حتى تدخل الحلقة",
  notTarget: "ليست الهدف"
};

// ../../../tmp/mind-release/games/radar/sound.js
var sound_default = {
  blip(snd) {
    snd.tone(1180, 1160, 0.07, 0, "sine", 0.05);
  },
  tick(snd) {
    snd.tone(760, 750, 0.05, 0, "sine", 0.035);
  },
  bell(snd) {
    snd.tone(660, 640, 0.3, 0, "sine", 0.14);
  },
  tap(snd) {
    snd.tap();
  },
  hit(snd) {
    snd.tone(1300, 620, 0.16, 0, "square", 0.04);
  }
};

// ../../../tmp/mind-release/games/radar/main.js
start({ rules: rules_default, text: text_default, sound: sound_default, looks: { modern: () => Promise.resolve().then(() => (init_look_modern(), look_modern_exports)) } });
