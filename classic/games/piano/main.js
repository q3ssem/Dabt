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

// games/piano/rules.js
import { clamp } from "../../engines/math/1.js";
var F, KW, K0, KY, KH, rules_default;
var init_rules = __esm({
  "games/piano/rules.js"() {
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

// games/piano/look-modern.js
var look_modern_exports = {};
__export(look_modern_exports, {
  default: () => look_modern_default
});
import { clamp as clamp2 } from "../../engines/math/1.js";
import { place, pic, put } from "../../engines/paint/1/play.js";
import { rr, tone, disc, glow } from "../../engines/paint/1/kit.js";
import { art, ground, sprite } from "../../engines/hand/1.js";
var A, C8, look_modern_default;
var init_look_modern = __esm({
  async "games/piano/look-modern.js"() {
    init_rules();
    A = await art("bg", "key", "key_black", "felt");
    C8 = ["#c8452e", "#e0803c", "#e0a63c", "#4c8f5a", "#2f9a94", "#3a73ad", "#6a5a9a", "#a84f7a"];
    look_modern_default = (api, W) => {
      const { bits, run } = api;
      const P = place((g, X) => ground(g, A.bg, X), { lamps: () => [[52, 398, 190, 1], [378, 398, 190, 1], [215, 680, 260, 0.75]] });
      const key = (c) => pic("hand key" + c, KW, KH + 2, (g) => {
        g.drawImage(A.key, -KW / 2 + 0.5, -KH / 2, KW - 1, KH);
        if (c) {
          g.globalCompositeOperation = "source-atop";
          g.globalAlpha = 0.72;
          g.fillStyle = c;
          g.fillRect(-KW / 2, -KH / 2, KW, KH);
        }
      }, 1);
      return {
        on: {
          spark() {
            bits.add(215, 470, 20, { v: 160, r: 3, star: 1, life: 1, col: ["#ffe28a", "#fff"] });
          }
        },
        back: (g) => P.back(g),
        draw(g, _, now, dt) {
          g.fillStyle = "#1d1412";
          g.fillRect(21, KY - 14, 388, KH + 14);
          for (let k = 0; k < 8; k++) {
            const p = clamp2(W.dn[k] * 1.6, 0, 1);
            const x = K0 + k * KW;
            const y = KY + p * 7;
            const bad = W.phase === "end" && k === W.wrong;
            const good = W.phase === "end" && W.wrong >= 0 && k === W.seq[W.i];
            g.save();
            put(g, key(bad ? "#f0a48c" : good ? "#a9dba0" : p > 0.1 ? tone(C8[k], 0.5) : ""), x + KW / 2, y - 10 + KH / 2);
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
            put(g, sprite("bkey", A.key_black, 28, 127), x, KY - 14 + 63.5);
          }
          g.drawImage(A.felt, 20, KY - 26, 390, 22);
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

// games/piano/main.js
init_rules();
import { start } from "../../engines/round/1/round.js";

// games/piano/text.js
var text_default = {
  help: ["اسمع اللحن وراقب المفاتيح.", "اعزفه بالترتيب نفسه.", "كل مفتاح عليه لون، فاحفظ اللحن سمعًا ولونًا معًا.", "من المستوى 6 لا يضيء إلا المفتاح الأول، والباقي بالسمع."],
  notes: (n) => n > 10 ? `${n} نغمة` : `${n} نغمات`,
  yourTurn: "دورك"
};

// games/piano/sound.js
var sound_default = {
  note(snd, { f, v }) {
    snd.tone(f, f * 0.999, 0.9, 0, "triangle", 0.26 * v);
    snd.tone(f * 2, f * 2, 0.5, 0, "sine", 0.09 * v);
    snd.tone(f * 3.01, f * 3, 0.22, 0, "sine", 0.04 * v);
    snd.air(1800, 900, 0.02, 0, 0.08 * v);
  }
};

// games/piano/main.js
start({ rules: rules_default, text: text_default, sound: sound_default, looks: { modern: () => init_look_modern().then(() => look_modern_exports) } });
