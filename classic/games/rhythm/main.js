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

// ../../../tmp/mind-release/games/rhythm/rules.js
var PAD, rules_default;
var init_rules = __esm({
  "../../../tmp/mind-release/games/rhythm/rules.js"() {
    PAD = [[215, 700], [350, 690], [80, 690]];
    rules_default = {
      id: "rhythm",
      mode: "run",
      max: 22,
      run: { rounds: 8 },
      sayY: 330,
      create(_, api) {
        const { run, rnd, emit } = api;
        const HIT = [() => {
          emit("drum");
        }, () => {
          emit("bell");
        }, () => {
          emit("clap");
        }];
        let seq, len, beat, phase, taps, T0, gen = 0, kick = [{ v: 0 }, { v: 0 }, { v: 0 }], now0 = 0, playAt = 0, shown = 0;
        const nI = () => run.lv < 3 ? 1 : run.lv < 7 ? 2 : 3, tol = () => Math.max(0.07, 0.165 - run.lv * 6e-3), strike = (k) => {
          HIT[k]();
          kick[k].v = 1;
          kick[k].s = 0;
        };
        async function next() {
          const id = ++gen, L = run.lv;
          len = L < 4 ? 8 : L < 10 ? 12 : 16;
          beat = Math.max(0.165, 0.27 - L * 5e-3);
          const n = Math.min(12, 3 + Math.round(L * 0.45));
          let s;
          do {
            s = [0];
            while (s.length < n) {
              const k = 1 + (rnd() * (len - 1) | 0);
              if (!s.includes(k) && (L > 7 || k % 2 === 0 || rnd() < 0.3)) s.push(k);
            }
            s.sort((a, b) => a - b);
          } while (s.every((v, i) => !i || v - s[i - 1] === s[1] - s[0]) && n > 2);
          seq = s.map((k) => ({ t: k * beat, k: rnd() * nI() | 0 }));
          taps = [];
          phase = "hear";
          shown = 0;
          api.say(api.word("listen"), 900);
          await api.wait(1100);
          for (let rep = 0; rep < (L < 2 ? 2 : 1); rep++) {
            playAt = performance.now();
            for (let i = 0; i < seq.length; i++) {
              while (performance.now() - playAt < seq[i].t * 1e3) {
                await api.wait(4);
                if (id !== gen) return;
              }
              while (api.paused) {
                await api.wait(60);
                playAt += 60;
              }
              strike(seq[i].k);
              shown = i + 1;
            }
            await api.wait(900);
            if (id !== gen) return;
          }
          phase = "play";
          T0 = 0;
          api.say(api.word("yourTurn"), 1e3);
          api.wake();
        }
        next();
        function judge() {
          if (phase !== "play") return;
          phase = "end";
          const e = tol();
          taps.forEach((q, i) => {
            const s = seq[i];
            q.ok = s && s.k === q.k && Math.abs(q.t - s.t) < e;
          });
          const ok = taps.length === seq.length && taps.every((q) => q.ok);
          if (ok) emit("spark");
          if (!run.mark(ok)) api.later(ok ? 1700 : 2800, next);
        }
        return {
          /* what the look may see */
          nI,
          kick,
          get len() {
            return len;
          },
          get beat() {
            return beat;
          },
          get phase() {
            return phase;
          },
          get seq() {
            return seq;
          },
          get shown() {
            return shown;
          },
          get taps() {
            return taps;
          },
          idle: true,
          close() {
            gen++;
          },
          down(x, y) {
            let c = -1, m = 78;
            for (let k = 0; k < nI(); k++) {
              const d = Math.hypot(x - PAD[k][0], y - PAD[k][1]);
              if (d < m) {
                m = d;
                c = k;
              }
            }
            if (c < 0 || phase !== "play") {
              if (c >= 0) strike(c);
              return;
            }
            strike(c);
            api.buzz(8);
            const n = performance.now();
            if (!taps.length) T0 = n;
            taps.push({ k: c, t: (n - T0) / 1e3 });
            if (taps.length >= seq.length) {
              const id = gen;
              setTimeout(() => id === gen && judge(), 380);
            }
          },
          probe() {
            if (phase !== "play" || taps.length >= seq.length) return null;
            const s = seq[taps.length];
            return !taps.length || performance.now() - T0 > s.t * 1e3 - 18 ? { tap: PAD[s.k], hold: 5, rest: 1 } : null;
          },
          step(dt, paused, now) {
            if (phase === "play" && taps.length && performance.now() - T0 > (seq.at(-1).t + 1.4) * 1e3) judge();
            for (const k of kick) {
              k.v = Math.max(0, k.v - dt * 5);
            }
          }
        };
      }
    };
  }
});

// ../../../tmp/mind-release/games/rhythm/look-modern.js
var look_modern_exports = {};
__export(look_modern_exports, {
  default: () => look_modern_default
});
import { clamp } from "../../engines/math/1.js";
import { pic, card, text, tick, place, BRASS } from "../../engines/paint/1/play.js";
import { shade, line, fade, disc, wash, poly, wood, box } from "../../engines/paint/1/kit.js";
import { sky, hills, sea, lighthouse, boat, quay } from "../../engines/paint/1/scene.js";
import { flags, barrel, coil } from "../../engines/paint/1/clutter.js";
var COL, drum, post, bell, anvil, hammer, look_modern_default;
var init_look_modern = __esm({
  "../../../tmp/mind-release/games/rhythm/look-modern.js"() {
    init_rules();
    COL = ["#c8553a", "#e0a63c", "#4f8fa0"];
    drum = (g) => {
      g.beginPath();
      g.moveTo(-58, -18);
      g.lineTo(-44, 48);
      g.quadraticCurveTo(0, 66, 44, 48);
      g.lineTo(58, -18);
      g.closePath();
      g.fillStyle = wash(g, "#b5493a", -58, -18, 116, 80);
      g.fill();
      line(g, 2.8);
      g.beginPath();
      for (let i = -4; i < 4; i++) {
        g.moveTo(i * 14.5, -8 + Math.abs(i) * -1);
        g.lineTo(i * 11 + 5, 52 - Math.abs(i));
        g.lineTo(i * 14.5 + 14.5, -8);
      }
      line(g, 2.2, "#f1dfb4");
      g.beginPath();
      g.ellipse(0, -20, 60, 27, 0, 0, 7);
      g.fillStyle = wash(g, "#8a5432", -60, -47, 120, 54);
      g.fill();
      line(g, 2.8);
      g.beginPath();
      g.ellipse(0, -23, 51, 21, 0, 0, 7);
      g.fillStyle = wash(g, "#f3e2bd", -51, -44, 102, 42, 0.5);
      g.fill();
      line(g, 2.2);
      poly(g, [[0, -34], [16, -23], [0, -12], [-16, -23]], "#c4472f", 1.6);
    };
    post = (g) => {
      wood(g, -44, 52, 88, 14, "#6d4429", { r: 3 });
      wood(g, -42, -52, 10, 108, "#8a5432", { r: 2 });
      wood(g, 32, -52, 10, 108, "#8a5432", { r: 2 });
      wood(g, -50, -62, 100, 14, "#9a6238", { r: 4 });
    };
    bell = (g) => {
      disc(g, 0, 28, 8, 9, "#4a3a34", 2);
      g.beginPath();
      g.moveTo(-6, -38);
      g.quadraticCurveTo(0, -46, 6, -38);
      g.lineTo(6, -30);
      g.bezierCurveTo(26, -26, 22, 4, 34, 18);
      g.lineTo(34, 26);
      g.lineTo(-34, 26);
      g.lineTo(-34, 18);
      g.bezierCurveTo(-22, 4, -26, -26, -6, -30);
      g.closePath();
      g.fillStyle = wash(g, BRASS, -34, -40, 68, 66);
      g.fill();
      line(g, 2.6);
      g.beginPath();
      g.moveTo(-31, 16);
      g.lineTo(31, 16);
      line(g, 1.8);
      g.beginPath();
      g.moveTo(-14, 6);
      g.quadraticCurveTo(-12, -14, -6, -20);
      line(g, 4, "rgba(255,255,240,.7)");
    };
    anvil = (g) => {
      wood(g, -30, 20, 60, 36, "#8a5432", { r: 4 });
      poly(g, [[-22, 22], [-12, 4], [-14, -6], [14, -6], [12, 4], [22, 22]], "#6f7f88", 2.6);
      g.beginPath();
      g.moveTo(-34, -26);
      g.lineTo(34, -26);
      g.quadraticCurveTo(52, -24, 58, -20);
      g.quadraticCurveTo(40, -8, 26, -6);
      g.lineTo(-34, -6);
      g.closePath();
      g.fillStyle = wash(g, "#8fa2ab", -34, -26, 92, 20);
      g.fill();
      line(g, 2.6);
    };
    hammer = (g) => {
      wood(g, -30, -4, 66, 8, "#a87443", { r: 3, up: false });
      box(g, -42, -15, 20, 30, 3, "#5f6d75", 2.4);
    };
    look_modern_default = (api, W) => {
      const { bits, run } = api;
      const P = place((g, X) => {
        sky(g, X, 420, { sun: [96, 190, 28] });
        hills(g, X, 424, 60, "#b08c6a", 8);
        sea(g, X, 420, 640, "#358c98");
        lighthouse(g, 384, 440, 92, X.n);
        for (const [x, y, s, h] of [[70, 470, 0.8, "#3f6f9a"], [190, 500, 1, "#a4472f"]]) {
          g.save();
          g.translate(x, y);
          boat(g, s, { hull: h });
          g.restore();
        }
        quay(g, X, 598);
      }, {
        lamps: () => [[384, 358, 90, 1], [215, 700, 230, 0.85], [215, 300, 240, 0.7]],
        dress(g, X) {
          flags(g, X.L, 356, 215, 352, 30, 10);
          flags(g, 215, 352, X.R, 356, 30, 10);
          barrel(g, 34, 858, 0.9);
          coil(g, 396, 854, 0.74);
        }
      });
      return {
        on: {
          spark() {
            bits.add(215, 250, 20, { v: 150, r: 3, star: 1, life: 1, col: ["#ffe28a", "#fff"] });
          }
        },
        back: (g) => P.back(g),
        draw(g, _, now, dt) {
          const n = W.nI();
          for (let k = 0; k < n; k++) {
            const [x, y] = PAD[k], q = api.calm ? 0 : W.kick[k].v;
            g.save();
            g.translate(x, y);
            shade(g, 0, 52, 62, 13, 0.55);
            if (k === 0) {
              g.scale(1 + q * 0.05, 1 - q * 0.05);
              g.drawImage(pic("rd", 150, 150, drum), -75, -75, 150, 150);
            } else if (k === 1) {
              g.drawImage(pic("rs", 130, 150, post), -65, -75, 130, 150);
              g.translate(0, -40);
              g.rotate(Math.sin(now / 45) * q * 0.22);
              g.drawImage(pic("rbell", 90, 90, bell), -45, -6, 90, 90);
            } else {
              g.drawImage(pic("ra", 130, 130, anvil), -65, -65, 130, 130);
              g.translate(38, -34);
              g.rotate(-0.5 - (1 - q) * 0.5);
              g.drawImage(pic("rh", 90, 60, hammer), -66, -30, 90, 60);
            }
            g.restore();
            if (q > 0.02) {
              g.beginPath();
              g.arc(x, y, 60 + (1 - q) * 26, 0, 7);
              line(g, 4 * q, fade(COL[k], q));
            }
          }
          card(g, 215, 246, 372, 172);
          const X = (t) => 382 - t / ((W.len - 1) * W.beat) * 322;
          g.strokeStyle = fade("#8a5a30", 0.45);
          g.lineWidth = 1.6;
          for (const y of [212, 280]) {
            g.beginPath();
            g.moveTo(46, y);
            g.lineTo(390, y);
            g.stroke();
          }
          for (let i = 0; i < W.len; i++) {
            g.beginPath();
            const h = i % 4 ? 4 : 9;
            for (const y of [212, 280]) {
              g.moveTo(X(i * W.beat), y - h);
              g.lineTo(X(i * W.beat), y + h);
            }
            g.stroke();
          }
          text(g, api.word("rhythm"), 390, 182, 15, "#7a5a3a", { al: "right" });
          text(g, api.word("you"), 390, 312, 15, "#7a5a3a", { al: "right" });
          const show = W.phase === "end" || W.phase === "hear" && run.lv < 3;
          if (show) W.seq.forEach((s, i) => {
            if (W.phase === "hear" && i >= W.shown) return;
            disc(g, X(s.t), 212, 9.5, 9.5, COL[s.k], 2);
          });
          else if (W.phase === "hear") text(g, api.word("listenWell"), 215, 228, 19, "#5a4030");
          W.taps.forEach((q) => {
            const x = clamp(X(q.t), 40, 392);
            disc(g, x, 280, 9.5, 9.5, COL[q.k], 2);
            if (W.phase === "end" && !q.ok) tick(g, x, 300, 7, false);
          });
          P.light(g, now);
          bits.draw(g, dt);
        }
      };
    };
  }
});

// ../../../tmp/mind-release/games/rhythm/main.js
init_rules();
import { start } from "../../engines/round/1/round.js";

// ../../../tmp/mind-release/games/rhythm/text.js
var text_default = {
  help: ["اسمع الإيقاع وراقب الآلات: الدف ثم الجرس ثم المطرقة.", "أعده بالضربات نفسها وفي الوقت نفسه. الضربة الأولى تبدأ العد.", "بعد كل محاولة ترى إيقاعك تحت الإيقاع الأصلي.", "المقبول من الفرق يضيق كلما ارتفع المستوى."],
  rhythm: "الإيقاع",
  you: "أنت",
  listenWell: "اسمع جيدًا",
  listen: "اسمع",
  yourTurn: "دورك"
};

// ../../../tmp/mind-release/games/rhythm/sound.js
var sound_default = {
  drum(snd) {
    snd.tone(170, 62, 0.26, 0, "sine", 0.5);
    snd.air(700, 260, 0.06, 0, 0.3);
  },
  bell(snd) {
    snd.tone(1175, 1168, 0.7, 0, "sine", 0.2);
    snd.tone(2790, 2770, 0.4, 0, "sine", 0.06);
  },
  clap(snd) {
    snd.tone(760, 700, 0.12, 0, "triangle", 0.22);
    snd.tone(1890, 1850, 0.16, 0, "square", 0.03);
    snd.air(3600, 2400, 0.04, 0, 0.25);
  }
};

// ../../../tmp/mind-release/games/rhythm/main.js
start({ rules: rules_default, text: text_default, sound: sound_default, looks: { modern: () => Promise.resolve().then(() => (init_look_modern(), look_modern_exports)) } });
