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

// ../../../tmp/mind-release/games/piano/rules.js
import { clamp } from "../../engines/math/1.js";
var F, KW, K0, KY, KH, rules_default;
var init_rules = __esm({
  "../../../tmp/mind-release/games/piano/rules.js"() {
    F = [262, 294, 330, 349, 392, 440, 494, 523];
    KW = 48;
    K0 = 215 - 4 * KW;
    KY = 560;
    KH = 236;
    rules_default = {
      id: "piano",
      mode: "run",
      max: 22,
      run: { rounds: 8 },
      sayY: 316,
      create(_, api) {
        const { run, rnd, emit } = api;
        let seq, i, phase, dn = Array(8).fill(0), gen = 0, wrong = -1, held = /* @__PURE__ */ new Map();
        const note = (k, v = 1) => {
          const f = F[k];
          emit("note", { f, v });
          dn[k] = 1;
        };
        async function next() {
          const id = ++gen, L = run.lv, n = Math.min(14, 3 + Math.ceil(L * 0.6));
          let k = 2 + (rnd() * 4 | 0);
          seq = [k];
          while (seq.length < n) {
            const r = rnd(), s = r < 0.55 ? 1 : r < 0.8 ? 2 : r < 0.9 ? 3 : 0;
            k += (rnd() < 0.5 ? -1 : 1) * s;
            if (k < 0) k = 1 + (rnd() * 2 | 0);
            if (k > 7) k = 6 - (rnd() * 2 | 0);
            seq.push(k);
          }
          i = 0;
          wrong = -1;
          phase = "hear";
          api.hud(api.word("notes", n));
          await api.wait(900);
          const beat = Math.max(190, 440 - L * 13);
          for (let j = 0; j < n; j++) {
            while (api.paused) await api.wait(80);
            if (id !== gen) return;
            note(seq[j]);
            if (L >= 6 && j) dn[seq[j]] = 0;
            i = j + 1;
            await api.wait(beat);
          }
          await api.wait(250);
          if (id !== gen) return;
          i = 0;
          phase = "play";
          api.say(api.word("yourTurn"), 900);
          api.wake();
        }
        next();
        const key = (x, y) => y > KY - 10 && y < KY + KH + 26 ? clamp(Math.floor((x - K0) / KW), 0, 7) : -1;
        return {
          /* what the look may see */
          dn,
          get phase() {
            return phase;
          },
          get wrong() {
            return wrong;
          },
          get seq() {
            return seq;
          },
          get i() {
            return i;
          },
          idle: true,
          multi: true,
          close() {
            gen++;
          },
          down(x, y, id) {
            const k = key(x, y);
            if (k < 0) return;
            note(k);
            held.set(id, k);
            if (phase !== "play") return;
            if (seq[i] === k) {
              i++;
              api.buzz(6);
              if (i === seq.length) {
                phase = "end";
                emit("spark");
                api.later(420, () => {
                  if (!run.mark(true)) api.later(1100, next);
                });
              }
            } else {
              phase = "end";
              wrong = k;
              const id2 = gen;
              api.later(300, () => {
                if (!run.mark(false)) api.later(2300, next);
              });
            }
          },
          up(x, y, id) {
            held.delete(id);
          },
          probe() {
            return phase === "play" ? { tap: [K0 + (seq[i] + 0.5) * KW, KY + 180], rest: 100 } : null;
          },
          step(dt) {
            for (let k = 0; k < 8; k++) {
              const on = [...held.values()].includes(k);
              dn[k] = on ? 1 : Math.max(0, dn[k] - dt * 3.4);
            }
          }
        };
      }
    };
  }
});

// ../../../tmp/mind-release/games/piano/look-modern.js
var look_modern_exports = {};
__export(look_modern_exports, {
  default: () => look_modern_default
});
import { clamp as clamp2, TAU } from "../../engines/math/1.js";
import { place, BRASS } from "../../engines/paint/1/play.js";
import { rr, tone, line, disc, glow, wash, wood, shade, fade, INK, box } from "../../engines/paint/1/kit.js";
import { wall, desk } from "../../engines/paint/1/scene.js";
import { stack, sheets } from "../../engines/paint/1/clutter.js";
var C8, look_modern_default;
var init_look_modern = __esm({
  "../../../tmp/mind-release/games/piano/look-modern.js"() {
    init_rules();
    C8 = ["#c8452e", "#e0803c", "#e0a63c", "#4c8f5a", "#2f9a94", "#3a73ad", "#6a5a9a", "#a84f7a"];
    look_modern_default = (api, W) => {
      const { bits, run } = api;
      const P = place((g, X) => {
        wall(g, X, 780, "#6f8f8a", { pat: 1 });
        desk(g, X, 812, "#6d4429");
        shade(g, 215, 836, 260, 24, 0.5);
        wood(g, 2, 170, 426, 20, "#9a5a38", { r: 5, up: false });
        wood(g, 10, 188, 410, 330, "#7a3f28", { r: 4, up: true, n: 200 });
        for (const x of [30, 230]) {
          rr(g, x, 210, 170, 200, 8);
          g.fillStyle = wash(g, "#8a4a30", x, 210, 170, 200);
          g.fill();
          line(g, 2.2, fade(INK, 0.7));
          g.save();
          g.translate(x + 85, 310);
          for (let i = 0; i < 8; i++) {
            g.rotate(TAU / 8);
            g.beginPath();
            g.moveTo(0, 0);
            g.quadraticCurveTo(16, -30, 0, -56);
            g.quadraticCurveTo(-16, -30, 0, 0);
            g.fillStyle = i % 2 ? "#d9a441" : "#c8703c";
            g.fill();
            line(g, 1.6);
          }
          disc(g, 0, 0, 10, 10, "#f3e2bd", 1.8);
          g.restore();
        }
        wood(g, 0, 500, 430, 34, "#8a4a30", { r: 4, up: false });
        wood(g, 0, 530, 20, 290, "#7a3f28", { r: 3 });
        wood(g, 410, 530, 20, 290, "#7a3f28", { r: 3 });
        wood(g, 4, KY + KH, 422, 24, "#8a4a30", { r: 4, up: false });
        for (const x of [52, 378]) {
          box(g, x - 4, 440, 8, 56, 2, BRASS, 1.8);
          wood(g, x - 7, 396, 14, 46, "#f3e6c6", { r: 3, n: 3 });
          g.beginPath();
          g.moveTo(x, 376);
          g.quadraticCurveTo(x + 8, 390, x, 397);
          g.quadraticCurveTo(x - 8, 390, x, 376);
          g.fillStyle = "#ffb63a";
          g.fill();
          line(g, 1.6);
        }
      }, {
        lamps: () => [[52, 384, 190, 1], [378, 384, 190, 1], [215, 680, 260, 0.75]],
        dress(g, X) {
          stack(g, 386, 862, 0.84);
          sheets(g, 50, 862, 0.12, (g2) => {
            for (let i = 0; i < 5; i++) {
              g2.beginPath();
              g2.moveTo(-32, -14 + i * 7);
              g2.lineTo(32, -14 + i * 7);
              line(g2, 0.9, "rgba(60,40,30,.6)");
            }
            for (const [x, y] of [[-20, 4], [-6, -3], [8, 8], [22, -6]]) {
              g2.beginPath();
              g2.ellipse(x, y, 4, 3, -0.4, 0, 7);
              g2.fillStyle = INK;
              g2.fill();
              g2.beginPath();
              g2.moveTo(x + 4, y);
              g2.lineTo(x + 4, y - 14);
              line(g2, 1.3);
            }
          });
        }
      });
      return {
        on: {
          spark() {
            bits.add(215, 470, 20, { v: 160, r: 3, star: 1, life: 1, col: ["#ffe28a", "#fff"] });
          }
        },
        back: (g) => P.back(g),
        draw(g, _, now, dt) {
          g.fillStyle = "#1d1412";
          g.fillRect(20, KY - 14, 390, KH + 14);
          for (let k = 0; k < 8; k++) {
            const p = clamp2(W.dn[k] * 1.6, 0, 1);
            const x = K0 + k * KW;
            const y = KY + p * 7;
            const bad = W.phase === "end" && k === W.wrong;
            const good = W.phase === "end" && W.wrong >= 0 && k === W.seq[W.i];
            g.save();
            rr(g, x + 1, y - 10, KW - 2, KH, 6);
            const c = bad ? "#f0a48c" : good ? "#a9dba0" : p > 0.1 ? tone(C8[k], 0.62) : "#fbf4e2";
            const l = g.createLinearGradient(0, y, 0, y + KH);
            l.addColorStop(0, tone(c, -0.2));
            l.addColorStop(0.2, c);
            l.addColorStop(1, tone(c, 0.2));
            g.fillStyle = l;
            g.fill();
            line(g, 2.4);
            g.fillStyle = "rgba(60,40,30,.18)";
            g.fillRect(x + 3, y + KH - 20, KW - 6, 7);
            disc(g, x + KW / 2, y + KH - 44, 11, 11, C8[k], 2);
            if (p > 0.1 && !bad) {
              g.globalCompositeOperation = "lighter";
              glow(g, x + KW / 2, y + 120, 60, C8[k], 0.5 * p);
              g.globalCompositeOperation = "source-over";
            }
            g.restore();
          }
          for (const k of [0, 1, 3, 4, 5]) {
            const x = K0 + (k + 1) * KW;
            rr(g, x - 13, KY - 12, 26, 124, 4);
            g.fillStyle = wash(g, "#3a2c28", x - 13, KY, 26, 124);
            g.fill();
            line(g, 2.4);
            rr(g, x - 8, KY - 8, 16, 104, 3);
            g.fillStyle = "rgba(255,255,255,.12)";
            g.fill();
          }
          wood(g, 14, KY - 28, 402, 18, "#a8362f", { r: 3, up: false, n: 20 });
          const n = W.seq.length;
          const w = Math.min(26, 330 / n);
          rr(g, 215 - n * w / 2 - 12, 452, n * w + 24, 34, 17);
          g.fillStyle = "rgba(18,30,36,.72)";
          g.fill();
          for (let j = 0; j < n; j++) {
            const x = 215 + ((n - 1) / 2 - j) * w, y = 469, h = W.phase === "hear" ? j < W.i : W.phase === "play" ? j < W.i : 1;
            if (h) disc(g, x, y, w * 0.34, w * 0.34, W.phase === "hear" && run.lv >= 6 && j ? "#d8c9a4" : C8[W.seq[j]], 1.8);
            else disc(g, x, y, 3.4, 3.4, "#ffffff", 0);
          }
          P.light(g, now);
          bits.draw(g, dt);
        }
      };
    };
  }
});

// ../../../tmp/mind-release/games/piano/main.js
init_rules();
import { start } from "../../engines/round/1/round.js";

// ../../../tmp/mind-release/games/piano/text.js
var text_default = {
  help: ["اسمع اللحن وراقب المفاتيح.", "اعزفه بالترتيب نفسه.", "كل مفتاح عليه لون، فاحفظ اللحن سمعًا ولونًا معًا.", "من المستوى 9 لا يضيء إلا المفتاح الأول، والباقي بالسمع."],
  notes: (n) => n > 10 ? `${n} نغمة` : `${n} نغمات`,
  yourTurn: "دورك"
};

// ../../../tmp/mind-release/games/piano/sound.js
var sound_default = {
  note(snd, { f, v }) {
    snd.tone(f, f * 0.999, 0.9, 0, "triangle", 0.26 * v);
    snd.tone(f * 2, f * 2, 0.5, 0, "sine", 0.09 * v);
    snd.tone(f * 3.01, f * 3, 0.22, 0, "sine", 0.04 * v);
    snd.air(1800, 900, 0.02, 0, 0.08 * v);
  }
};

// ../../../tmp/mind-release/games/piano/main.js
start({ rules: rules_default, text: text_default, sound: sound_default, looks: { modern: () => Promise.resolve().then(() => (init_look_modern(), look_modern_exports)) } });
