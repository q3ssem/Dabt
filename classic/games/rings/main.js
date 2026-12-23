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

// ../../../tmp/mind-release/games/rings/rules.js
import { inBox } from "../../engines/math/1.js";
var UP, wrap, rules_default;
var init_rules = __esm({
  "../../../tmp/mind-release/games/rings/rules.js"() {
    UP = -Math.PI / 2;
    wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
    rules_default = {
      id: "rings",
      mode: "run",
      max: 26,
      run: { rounds: 12 },
      sayY: 196,
      create(_, api) {
        const { run, rnd, emit } = api;
        let Q, phase, t, beam = 0, ok = 0, btn = { x: 215, y: 794, w: 200, h: 60, t: api.word("launch"), s: 23, c: "#b5493a" }, ship = 0, limit;
        const gap = (r, T) => wrap(r.a + r.w * T - UP), open = (T) => Q.every((r) => Math.abs(gap(r, T)) < r.h);
        function next() {
          const L = run.lv, n = Math.min(4, 2 + (L > 3) + (L > 10)), h = Math.max(0.15, 0.43 - L * 0.013);
          limit = 12;
          for (let k = 0; k < 900; k++) {
            const T1 = 2.2 + rnd() * 5.5;
            Q = Array.from({ length: n }, (_2, i) => ({ a: 0, w: (0.85 + rnd() * 1 + L * 0.05) * (rnd() < 0.5 ? -1 : 1), h: h + 0.02 * (n - 1 - i), fake: L > 4 && rnd() < 0.5 ? 1.7 + rnd() * 2.4 : 0 }));
            for (const r of Q) r.a = UP - r.w * T1 + (rnd() - 0.5) * r.h * 0.7;
            let w = 0, c = 0, best = 0;
            for (let T = 1.4; T < limit - 0.6; T += 0.02) if (open(T)) c += 0.02;
            else {
              if (c > Math.max(0.13, 0.27 - L * 8e-3)) w++;
              best = Math.max(best, c);
              c = 0;
            }
            if (w >= (k < 500 ? 2 : 1) && w < 6 && best < 0.6 && !open(0)) break;
          }
          t = 0;
          phase = "aim";
          beam = 0;
          ship = 0;
          api.wake();
        }
        next();
        function fire(late) {
          if (phase !== "aim") return;
          phase = "end";
          ok = !late && open(t);
          beam = 1;
          emit("fire", { late, ok });
          if (late) api.say(api.word("timeUp"), 1200);
          if (ok) {
            ship = 1;
            emit("spark");
          }
          if (!run.mark(ok)) api.later(ok ? 1200 : 1900, next);
        }
        return {
          /* what the look may see */
          get t() {
            return t;
          },
          get ship() {
            return ship;
          },
          get Q() {
            return Q;
          },
          get beam() {
            return beam;
          },
          get ok() {
            return ok;
          },
          get phase() {
            return phase;
          },
          gap,
          get limit() {
            return limit;
          },
          btn,
          idle: true,
          down(x, y) {
            if (y > 300) {
              btn.down = inBox(x, y, btn);
              fire();
            }
          },
          up() {
            btn.down = 0;
          },
          probe() {
            return phase === "aim" && open(t) && open(t + 0.045) && open(t + 0.08) ? { tap: [btn.x, btn.y], rest: 10 } : null;
          },
          step(dt) {
            if (phase === "aim" && !api.paused) {
              t += dt;
              if (t > limit) fire(1);
            }
            beam = Math.max(0, beam - dt * 0.9);
          }
        };
      }
    };
  }
});

// ../../../tmp/mind-release/games/rings/look-modern.js
var look_modern_exports = {};
__export(look_modern_exports, {
  default: () => look_modern_default
});
import { TAU, clamp } from "../../engines/math/1.js";
import { put, pic, button, place } from "../../engines/paint/1/play.js";
import { glow, shade, wash, line, knob, INK, tone, disc, rr, wood, texture } from "../../engines/paint/1/kit.js";
import { boat, wall, sky, hills, sea, desk, vine } from "../../engines/paint/1/scene.js";
import { worn, stack, lantern } from "../../engines/paint/1/clutter.js";
function poly3(g, r) {
  g.beginPath();
  g.moveTo(-15, -r - 20);
  g.lineTo(15, -r - 20);
  g.lineTo(0, -r - 2);
  g.closePath();
  g.fillStyle = "#c4472f";
  g.fill();
  line(g, 2.4);
}
var C, R0, Wd, mp, metal, look_modern_default;
var init_look_modern = __esm({
  "../../../tmp/mind-release/games/rings/look-modern.js"() {
    init_rules();
    C = [215, 520];
    R0 = 62;
    Wd = 27;
    metal = (g, a) => {
      mp ||= g.createPattern(texture("metal"), "repeat");
      mp.setTransform?.(new DOMMatrix().translateSelf(...C).rotateSelf(a * 57.296).scaleSelf(0.5, 0.5));
      return mp;
    };
    look_modern_default = (api, W) => {
      const { bits } = api;
      const P = place((g, X) => {
        wall(g, X, 732, "#7f6a58", { pat: 3, beam: null });
        g.save();
        g.beginPath();
        g.roundRect(44, 134, 342, 150, 10);
        g.clip();
        sky(g, { ...X, T: 90 }, 226, { sun: [330, 176, 18], clouds: 0 });
        hills(g, X, 228, 18, "#a98a6a", 6);
        sea(g, X, 226, 300, "#358c98");
        g.restore();
        rr(g, 44, 134, 342, 150, 10);
        line(g, 15, "#6d4429");
        line(g, 11, "#9a6238");
        rr(g, 37, 127, 356, 164, 14);
        line(g, 2.4);
        rr(g, 51, 141, 328, 136, 6);
        line(g, 2.2);
        desk(g, X, 722, "#7a4a2e");
        shade(g, 215, 724, 190, 30, 0.6);
        wood(g, 120, 690, 190, 40, "#6d4429", { r: 6 });
      }, {
        lamps: () => [[215, 520, 230, 0.9], [215, 210, 190, 0.5, "#a9c6ff"], [215, 800, 160, 0.6]],
        dress(g, X) {
          vine(g, 12, 294, 170, "", 4, 1.1);
          vine(g, 420, 294, 140, "#d8447f", 6, 1.1);
          worn(g, 0, 300, 430, 390, 7, "rgba(24,14,10,.45)");
          stack(g, 52, 852, 0.8);
          lantern(g, 392, 760, 0, 0.01, 0);
        }
      });
      return {
        on: {
          spark() {
            bits.add(215, 220, 16, { v: 120, r: 3, star: 1, life: 0.9, col: ["#ffe28a", "#fff"] });
          }
        },
        back: (g) => P.back(g),
        draw(g, _, now, dt) {
          const T = W.t;
          put(g, pic("rb", 110, 120, (g2) => {
            g2.translate(0, 10);
            boat(g2, 0.95, { hull: "#3f6f9a" });
          }), 215, 212 + (api.calm ? 0 : Math.sin(now / 500) * 2), 1, api.calm ? 0 : Math.sin(now / 700) * 0.04);
          if (W.ship) {
            g.globalCompositeOperation = "lighter";
            glow(g, 215, 190, 70, "#ffe28a", 0.5 + Math.sin(now / 90) * 0.3);
            g.globalCompositeOperation = "source-over";
          }
          const n = W.Q.length;
          const rOut = R0 + n * (Wd + 5) + 6;
          put(g, pic("rp" + n, rOut * 2 + 30, rOut * 2 + 30, (g2) => {
            shade(g2, 4, 10, rOut + 14, rOut + 14, 0.5);
            g2.beginPath();
            g2.arc(0, 0, rOut + 7, 0, 7);
            g2.fillStyle = wash(g2, "#5b4636", -rOut, -rOut, rOut * 2, rOut * 2);
            g2.fill();
            line(g2, 3);
            g2.beginPath();
            g2.arc(0, 0, rOut - 3, 0, 7);
            g2.fillStyle = "#2b1d18";
            g2.fill();
            line(g2, 2);
            for (let i = 0; i < 12; i++) {
              const a = i * TAU / 12 + 0.26;
              knob(g2, Math.cos(a) * (rOut + 2), Math.sin(a) * (rOut + 2), 3);
            }
            poly3(g2, rOut);
          }), ...C);
          if (W.beam > 0 && (W.ok || W.beam > 0.55)) {
            g.globalCompositeOperation = "lighter";
            const len = W.ok ? 330 : R0 + Wd * 0.4, a = W.ok ? Math.min(1, W.beam * 1.6) : W.beam;
            const l = g.createLinearGradient(0, C[1], 0, C[1] - len);
            l.addColorStop(0, `rgba(255,236,170,${a})`);
            l.addColorStop(1, `rgba(255,226,140,${a * 0.35})`);
            g.fillStyle = l;
            g.beginPath();
            g.moveTo(C[0] - 12, C[1]);
            g.lineTo(C[0] - (W.ok ? 34 : 14), C[1] - len);
            g.lineTo(C[0] + (W.ok ? 34 : 14), C[1] - len);
            g.lineTo(C[0] + 12, C[1]);
            g.fill();
            g.globalCompositeOperation = "source-over";
          }
          W.Q.forEach((r, i) => {
            const rad = R0 + i * (Wd + 5) + Wd / 2, a = r.a + r.w * T, good = W.phase === "end" && Math.abs(W.gap(r, T)) < r.h;
            g.beginPath();
            g.arc(...C, rad, a + r.h, a - r.h + TAU);
            g.lineCap = "butt";
            g.lineWidth = Wd + 4;
            g.strokeStyle = INK;
            g.stroke();
            g.lineWidth = Wd;
            const w = g.createLinearGradient(C[0] - rad, C[1] - rad, C[0] + rad, C[1] + rad), c = W.phase === "end" ? good ? "#8fc07a" : "#c8664a" : ["#d9a441", "#c08a4a", "#cfae74", "#b9793c"][i];
            w.addColorStop(0, tone(c, 0.4));
            w.addColorStop(0.5, c);
            w.addColorStop(1, tone(c, -0.35));
            g.strokeStyle = w;
            g.stroke();
            g.save();
            g.globalCompositeOperation = "overlay";
            g.globalAlpha = 0.55;
            g.strokeStyle = metal(g, a);
            g.stroke();
            g.restore();
            g.lineWidth = 1.3;
            g.strokeStyle = "rgba(255,248,220,.45)";
            g.beginPath();
            g.arc(...C, rad + Wd / 2 - 4, a + r.h + 0.03, a - r.h - 0.03 + TAU);
            g.stroke();
            for (const s of [-1, 1]) {
              const e = a + s * r.h;
              g.beginPath();
              g.moveTo(C[0] + Math.cos(e) * (rad - Wd / 2 - 1), C[1] + Math.sin(e) * (rad - Wd / 2 - 1));
              g.lineTo(C[0] + Math.cos(e) * (rad + Wd / 2 + 1), C[1] + Math.sin(e) * (rad + Wd / 2 + 1));
              g.lineWidth = 3;
              g.strokeStyle = INK;
              g.stroke();
            }
            for (let k = 0; k < 6; k++) {
              const e = a + Math.PI + (k - 2.5) * 0.7;
              if (Math.abs(wrap(e - a)) > r.h + 0.2) knob(g, C[0] + Math.cos(e) * rad, C[1] + Math.sin(e) * rad, 2.6);
            }
            if (r.fake) {
              const f = a + r.fake;
              g.beginPath();
              g.arc(...C, rad, f - r.h, f + r.h);
              g.lineWidth = Wd - 5;
              g.strokeStyle = "#5a3a6a";
              g.stroke();
              g.lineWidth = Wd - 11;
              g.strokeStyle = "#9a6ab0";
              g.stroke();
            }
          });
          g.lineCap = "round";
          disc(g, ...C, R0 - 10, R0 - 10, "#3a2a22", 2.6);
          disc(g, ...C, R0 - 20, R0 - 20, "#ffd97a", 2.4);
          P.light(g, now);
          g.globalCompositeOperation = "lighter";
          glow(g, ...C, 78 + (api.calm ? 0 : Math.sin(now / 130) * 3), "#ffcf5e", 0.75);
          g.globalCompositeOperation = "source-over";
          {
            const q = clamp(1 - W.t / W.limit, 0, 1);
            g.beginPath();
            g.arc(...C, R0 - 8, UP, UP + TAU * q);
            line(g, 5, q < 0.25 ? "#ff7a4a" : "#fff0c0");
          }
          button(g, W.btn);
          bits.draw(g, dt);
        }
      };
    };
  }
});

// ../../../tmp/mind-release/games/rings/main.js
init_rules();
import { start } from "../../engines/round/1/round.js";

// ../../../tmp/mind-release/games/rings/text.js
var text_default = {
  help: ["في كل حلقة فتحة واحدة، والحلقات تدور بسرعات مختلفة.", "حين تجتمع الفتحات كلها في الأعلى، اضغط «أطلق» ليخرج الضوء إلى السفينة.", "لك طلقة واحدة لكل إشارة، فلا تستعجل.", "الفتحة الزجاجية الملونة خدعة، لا يمر منها الضوء."],
  launch: "أطلق",
  timeUp: "انتهى الوقت"
};

// ../../../tmp/mind-release/games/rings/sound.js
var sound_default = {
  fire(snd, { late, ok }) {
    snd.tone(late ? 200 : 700, ok ? 1300 : 220, 0.3, 0, "sawtooth", 0.05);
    snd.air(900, ok ? 3e3 : 400, 0.3, 0, 0.2);
  }
};

// ../../../tmp/mind-release/games/rings/main.js
start({ rules: rules_default, text: text_default, sound: sound_default, looks: { modern: () => Promise.resolve().then(() => (init_look_modern(), look_modern_exports)) } });
