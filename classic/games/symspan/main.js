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

// ../../../tmp/mind-release/games/symspan/rules.js
import { shuffle, inBox } from "../../engines/math/1.js";
var C, S, rules_default;
var init_rules = __esm({
  "../../../tmp/mind-release/games/symspan/rules.js"() {
    C = [215, 380];
    S = 300;
    rules_default = {
      id: "symspan",
      mode: "run",
      max: 16,
      run: { rounds: 6 },
      sayY: 560,
      create(_, api) {
        const { run, rnd, emit } = api;
        let seq, i, phase, t, mos, sym, wrongs, got, turn = { v: 0 }, limit, B = [{ x: 322, y: 762, w: 186, h: 70, t: api.word("mirror"), c: "#3f8a55", s: 23 }, { x: 108, y: 762, w: 186, h: 70, t: api.word("differs"), c: "#a8553a", s: 23 }], flash = 0, ans = 0;
        const cell = (k) => [C[0] - S / 2 + (k % 4 + 0.5) * S / 4, C[1] - S / 2 + ((k / 4 | 0) + 0.5) * S / 4];
        function mosaic() {
          const h = Array.from({ length: 18 }, () => [rnd() * 4 | 0, rnd() * 3 | 0]);
          sym = rnd() < 0.5;
          mos = [];
          for (let y = 0; y < 6; y++) for (let x = 0; x < 6; x++) {
            const m = x < 3 ? x : 5 - x;
            mos.push([...h[y * 3 + m]]);
          }
          if (!sym) {
            const n = run.lv > 4 ? 1 : 2;
            for (const k of shuffle([...Array(18).keys()], rnd).slice(0, n)) {
              const x = 3 + k % 3, y = k / 3 | 0, c = mos[y * 6 + x];
              c[0] = (c[0] + 1 + (rnd() * 3 | 0)) % 4;
            }
          }
          mos.id = rnd();
          phase = "judge";
          t = 0;
          limit = Math.max(1.7, 4.4 - run.lv * 0.2);
        }
        function next() {
          const n = Math.min(9, 2 + Math.ceil(run.lv * 0.6));
          seq = [];
          while (seq.length < n) {
            const k = rnd() * 16 | 0;
            if (seq.at(-1) !== k && !seq.includes(k)) seq.push(k);
          }
          i = 0;
          wrongs = 0;
          got = [];
          api.hud(api.word("stones", n));
          mosaic();
          emit("lay");
          api.wake();
        }
        next();
        function judge(a) {
          if (phase !== "judge") return;
          const ok = a === sym && a !== null;
          ans = ok ? 1 : -1;
          flash = 1;
          if (ok) emit("judged");
          else {
            emit("no");
            wrongs++;
          }
          phase = "gap";
          if (wrongs > 1) {
            phase = "end";
            api.say(api.word("twoWrong"));
            if (!run.mark(false, 1)) api.later(2200, next);
            return;
          }
          api.later(480, () => {
            phase = "stone";
            t = 0;
            const k = seq[i];
            emit("stone", { i });
            api.later(1050, () => {
              i++;
              if (i < seq.length) mosaic();
              else {
                phase = "recall";
                t = 0;
                api.say(api.word("tapInOrder"), 1500);
              }
            });
          });
        }
        return {
          /* what the look may see */
          get phase() {
            return phase;
          },
          get t() {
            return t;
          },
          get flash() {
            return flash;
          },
          get mos() {
            return mos;
          },
          get ans() {
            return ans;
          },
          cell,
          get seq() {
            return seq;
          },
          get i() {
            return i;
          },
          get got() {
            return got;
          },
          get limit() {
            return limit;
          },
          B,
          idle: true,
          multi: false,
          down(x, y) {
            if (phase === "judge") {
              B.forEach((b2, k2) => {
                if (inBox(x, y, b2, 8)) {
                  b2.down = 1;
                  judge(k2 === 0);
                }
              });
              return;
            }
            if (phase !== "recall") return;
            const a = Math.floor((x - C[0] + S / 2) / (S / 4)), b = Math.floor((y - C[1] + S / 2) / (S / 4));
            if (a < 0 || b < 0 || a > 3 || b > 3) return;
            const k = b * 4 + a;
            if (got.includes(k)) return;
            got.push(k);
            const ok = seq[got.length - 1] === k;
            emit("touch", { got });
            api.buzz(6);
            if (!ok) {
              phase = "end";
              if (!run.mark(false)) api.later(2800, next);
            } else if (got.length === seq.length) {
              phase = "end";
              got.forEach((k2) => emit("spark", { cell, k: k2 }));
              if (!run.mark(true)) api.later(1400, next);
            }
          },
          up() {
            B.forEach((b) => {
              b.down = 0;
            });
          },
          probe() {
            if (phase === "judge" && t > 0.3) return { tap: [B[sym ? 0 : 1].x, B[sym ? 0 : 1].y] };
            if (phase === "recall") return { tap: cell(seq[got.length]), rest: 60 };
            return null;
          },
          step(dt) {
            if (!api.paused) t += dt;
            flash = Math.max(0, flash - dt * 1.7);
            if (phase === "judge" && t > limit) judge(null);
          }
        };
      }
    };
  }
});

// ../../../tmp/mind-release/games/symspan/look-modern.js
var look_modern_exports = {};
__export(look_modern_exports, {
  default: () => look_modern_default
});
import { ease, TAU, clamp } from "../../engines/math/1.js";
import { pic, put, text, button, place } from "../../engines/paint/1/play.js";
import { line, rr, wash, glow, shade, wood, knob, tone } from "../../engines/paint/1/kit.js";
import { wall, desk, vine } from "../../engines/paint/1/scene.js";
import { pot } from "../../engines/paint/1/clutter.js";
var TI, mosaicOf, look_modern_default;
var init_look_modern = __esm({
  "../../../tmp/mind-release/games/symspan/look-modern.js"() {
    init_rules();
    TI = ["#c4472f", "#2f8f88", "#e0a63c", "#3f6f9a"];
    mosaicOf = (g, m) => {
      const s = S / 6;
      g.fillStyle = "#f3e6c6";
      g.fillRect(-S / 2, -S / 2, S, S);
      m.forEach(([c, k], i) => {
        const x = -S / 2 + (i % 6 + 0.5) * s, y = -S / 2 + ((i / 6 | 0) + 0.5) * s, h = s / 2 - 1.5;
        g.save();
        g.translate(x, y);
        g.beginPath();
        g.rect(-h, -h, h * 2, h * 2);
        g.fillStyle = wash(g, tone(TI[c], 0.55), -h, -h, h * 2, h * 2, 0.4);
        g.fill();
        line(g, 1.6);
        g.beginPath();
        if (k === 0) {
          g.moveTo(0, -h + 3);
          g.lineTo(h - 3, 0);
          g.lineTo(0, h - 3);
          g.lineTo(-h + 3, 0);
        } else if (k === 1) g.arc(0, 0, h * 0.72, 0, 7);
        else for (let j = 0; j < 8; j++) {
          const q = j % 2 ? h * 0.42 : h * 0.92, a = j * TAU / 8;
          g.lineTo(Math.cos(a) * q, Math.sin(a) * q);
        }
        g.closePath();
        g.fillStyle = wash(g, TI[c], -h, -h, h * 2, h * 2, 0.7);
        g.fill();
        line(g, 1.8);
        g.restore();
      });
    };
    look_modern_default = (api, W) => {
      const { bits } = api;
      const P = place((g, X) => {
        wall(g, X, 660, "#a58e6e", { pat: 3 });
        desk(g, X, 640, "#7d4c2e");
        shade(g, 215, 556, 180, 18, 0.4);
        wood(g, C[0] - S / 2 - 22, C[1] - S / 2 - 22, S + 44, S + 44, "#7a4a2e", { r: 8, n: 140 });
        for (const a of [-1, 1]) for (const b of [-1, 1]) knob(g, C[0] + a * (S / 2 + 11), C[1] + b * (S / 2 + 11), 5);
        rr(g, C[0] - S / 2, C[1] - S / 2, S, S, 3);
        g.fillStyle = wash(g, "#4a3428", 65, 230, S, S);
        g.fill();
        line(g, 2.4);
      }, {
        lamps: () => [[215, 380, 270, 0.95], [215, 780, 240, 0.6]],
        dress(g, X) {
          pot(g, 30, 662, 0.9, "#d8447f", 4);
          pot(g, 402, 662, 0.9, "", 9, "#2f7f80");
          vine(g, 20, 102, 130, "", 5);
          vine(g, 414, 102, 100, "#d8447f", 8);
        }
      });
      return {
        on: {
          spark({ cell, k }) {
            bits.add(...cell(k), 6, { v: 100, r: 2.8, star: 1, life: 0.9, col: ["#ffe28a", "#fff"] });
          }
        },
        back: (g) => P.back(g),
        draw(g, _, now, dt) {
          const m = W.phase === "judge" || W.phase === "gap";
          if (m) {
            const e = api.calm ? 1 : ease(W.t * 4), out = W.phase === "gap" ? 1 - ease((1 - W.flash) * 1.6) : 1;
            g.save();
            g.translate(...C);
            g.scale(e, 1);
            g.globalAlpha = out;
            g.drawImage(pic("mos" + W.mos.id, S, S, (g2) => mosaicOf(g2, W.mos)), -S / 2, -S / 2, S, S);
            g.restore();
            g.beginPath();
            g.moveTo(C[0], C[1] - S / 2);
            g.lineTo(C[0], C[1] + S / 2);
            g.setLineDash([8, 7]);
            line(g, 3, "rgba(255,246,220,.85)");
            g.setLineDash([]);
            if (W.flash > 0 && W.phase === "gap") {
              rr(g, C[0] - S / 2, C[1] - S / 2, S, S, 3);
              line(g, 8 * W.flash, W.ans > 0 ? "#7fd08a" : "#e2583c");
            }
          } else for (let k = 0; k < 16; k++) {
            const [x, y] = W.cell(k), on = W.phase === "stone" && k === W.seq[W.i] && W.t > 0.06, n = W.got.indexOf(k), w = S / 4 - 8, end = W.phase === "end" && W.seq.includes(k);
            put(g, pic(`st${k % 3}`, w + 8, w + 10, (g2) => {
              rr(g2, -w / 2 + 1, -w / 2 + 4, w, w, 12);
              g2.fillStyle = "rgba(20,10,8,.5)";
              g2.fill();
              rr(g2, -w / 2, -w / 2, w, w, 12);
              g2.fillStyle = wash(g2, ["#b9a88c", "#a8987f", "#c4b498"][k % 3], -w / 2, -w / 2, w, w, 0.8);
              g2.fill();
              line(g2, 2.4);
              g2.beginPath();
              for (let i = 0; i < 8; i++) {
                const q = i % 2 ? w * 0.15 : w * 0.3, a = i * TAU / 8;
                g2.lineTo(Math.cos(a) * q, Math.sin(a) * q);
              }
              g2.closePath();
              g2.fillStyle = "rgba(70,50,36,.22)";
              g2.fill();
            }), x, y);
            if (on) {
              rr(g, x - w / 2, y - w / 2, w, w, 12);
              g.fillStyle = "#ffd25e";
              g.fill();
              line(g, 3);
              g.globalCompositeOperation = "lighter";
              glow(g, x, y, 86, "#ffcf5e", 0.8);
              g.globalCompositeOperation = "source-over";
            }
            if (n >= 0 || end) {
              const s = W.seq.indexOf(k), bad = n >= 0 && s !== n;
              rr(g, x - w / 2, y - w / 2, w, w, 12);
              g.fillStyle = bad ? "#d8583c" : n >= 0 ? "#5fae6a" : "#d9a441";
              g.fill();
              line(g, 3);
              text(g, String((bad || n < 0 ? s : n) + 1 || "×"), x, y, 30, "#fff8e4", { edge: 5 });
            }
          }
          P.light(g, now);
          if (W.phase === "stone" && W.t > 0.06 && api.night) {
            const [x, y] = W.cell(W.seq[W.i]), w = S / 4 - 8;
            rr(g, x - w / 2, y - w / 2, w, w, 12);
            g.fillStyle = "#ffd25e";
            g.fill();
            line(g, 3);
          }
          if (m && W.phase === "judge") {
            const q = clamp(1 - W.t / W.limit, 0, 1);
            rr(g, 65, 566, 300, 12, 6);
            g.fillStyle = "rgba(30,18,12,.65)";
            g.fill();
            rr(g, 67 + 296 * (1 - q), 568, 296 * q, 8, 4);
            g.fillStyle = q < 0.3 ? "#ff7a4a" : "#ffcf5c";
            g.fill();
          }
          if (W.phase === "judge" || W.phase === "gap" || W.phase === "stone") W.B.forEach((b) => button(g, { ...b, on: W.phase === "judge" }));
          bits.draw(g, dt);
        }
      };
    };
  }
});

// ../../../tmp/mind-release/games/symspan/main.js
init_rules();
import { start } from "../../engines/round/1/round.js";

// ../../../tmp/mind-release/games/symspan/text.js
var text_default = {
  help: ["تظهر فسيفساء: هل نصفها الأيمن مرآة للأيسر؟ اضغط «متناظر» أو «مختلف».", "بعدها يضيء حجر واحد. احفظ مكانه وترتيبه.", "يتكرر ذلك مرات، ثم المس الأحجار بالترتيب نفسه.", "خطأ واحد في الفسيفساء مسموح."],
  mirror: "متناظر",
  differs: "مختلف",
  stones: (n) => `${n} أحجار`,
  twoWrong: "أخطأت في التناظر مرتين",
  tapInOrder: "المس الأحجار بالترتيب"
};

// ../../../tmp/mind-release/games/symspan/sound.js
var sound_default = {
  lay(snd) {
    snd.wood(0.5);
  },
  judged(snd) {
    snd.tone(660, 650, 0.16, 0, "sine", 0.14);
  },
  no(snd) {
    snd.no();
  },
  stone(snd, { i }) {
    snd.tone(392 + i * 44, 390 + i * 44, 0.5, 0, "sine", 0.15);
  },
  touch(snd, { got }) {
    snd.tone(392 + got.length * 44, 390 + got.length * 44, 0.3, 0, "sine", 0.15);
  }
};

// ../../../tmp/mind-release/games/symspan/main.js
start({ rules: rules_default, text: text_default, sound: sound_default, looks: { modern: () => Promise.resolve().then(() => (init_look_modern(), look_modern_exports)) } });
