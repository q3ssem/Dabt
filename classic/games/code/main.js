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

// games/code/look-modern.js
var look_modern_exports = {};
__export(look_modern_exports, {
  default: () => look_modern_default
});
import { text, arrow, place, put, pic } from "../../engines/paint/1/play.js";
import { shade, line, tone, fade, glow, rr, disc } from "../../engines/paint/1/kit.js";
import { sky } from "../../engines/paint/1/scene.js";
import { art, ground, tint, board } from "../../engines/hand/1.js";
var A, COL, TOP, look_modern_default;
var init_look_modern = __esm({
  async "games/code/look-modern.js"() {
    A = await art("bg", "ring", "glass");
    COL = ["#ffd045", "#f2543f", "#3fb56a", "#3f8fe0"];
    TOP = [215, 215];
    look_modern_default = (api, W) => {
      const { bits } = api;
      const P = place((g, X) => {
        sky(g, X, 452, { sun: [80, 176, 26] });
        ground(g, A.bg, X);
      }, { lamps: () => [[215, 800, 260, 0.8], [215, 230, 150, 0.7]] });
      const lamp = (k) => pic("hand sl" + k, 100, 114, (g) => {
        g.translate(0, -9);
        g.drawImage(tint(A.glass, COL[k]), -32, -32, 64, 64);
        g.drawImage(A.ring, -48, -48, 96, 110.4);
      }, 1);
      return {
        on: {
          spark() {
            bits.add(TOP[0], TOP[1], 18, { v: 140, r: 3, star: 1, life: 1, col: ["#ffe28a", "#fff"] });
          }
        },
        back: (g) => P.back(g),
        draw(g, _, now, dt) {
          for (let k = 0; k < 4; k++) {
            const [x, y] = W.pos[k];
            const on = W.press?.c === k;
            shade(g, x, y + 56, 44, 9, 0.5);
            put(g, lamp(k), x, y + 9 + (on ? 2 : 0));
            g.beginPath();
            g.arc(x, y + (on ? 2 : 0), 28, 0, 7);
            g.fillStyle = W.lit[k] > 0.02 ? fade("#fffbe0", 0.6 * W.lit[k]) : "rgba(30,14,20,.16)";
            g.fill();
          }
          P.light(g, now);
          if (W.shine === 1) {
            const c = COL[W.col];
            for (const s of [-1, 1]) {
              const l = g.createLinearGradient(TOP[0], 0, TOP[0] + s * 330, 0);
              l.addColorStop(0, fade(c, 0.9));
              l.addColorStop(1, fade(c, 0));
              g.fillStyle = l;
              g.beginPath();
              g.moveTo(TOP[0], TOP[1] - 10);
              g.lineTo(TOP[0] + s * 340, TOP[1] - 74);
              g.lineTo(TOP[0] + s * 340, TOP[1] + 62);
              g.lineTo(TOP[0], TOP[1] + 10);
              g.fill();
            }
            glow(g, ...TOP, 150, c, 0.95);
            glow(g, ...TOP, 34, c, 1);
            glow(g, ...TOP, 26, tone(c, 0.6), 1);
            glow(g, 215, 580, 170, c, 0.3);
          }
          g.globalCompositeOperation = "lighter";
          for (let k = 0; k < 4; k++) if (W.lit[k] > 0.02) glow(g, ...W.pos[k], 105, COL[k], 0.75 * W.lit[k]);
          g.globalCompositeOperation = "source-over";
          if (W.back && W.phase === "say") {
            board(g, 215, 612, 190, 56, "#8a3d6a");
            text(g, api.word("reverse"), 232, 612, 22);
            arrow(g, 156, 612, Math.PI, 13);
          }
          const N = W.phase === "say" || W.phase === "end" ? W.seq.length : 0;
          const w = N * 24;
          if (N) {
            rr(g, 215 - w / 2 - 14, 652, w + 28, 32, 16);
            g.fillStyle = "rgba(18,38,48,.78)";
            g.fill();
            for (let j = 0; j < N; j++) {
              const x = 215 + ((N - 1) / 2 - j) * 24, d = W.dots[j];
              if (!d) {
                disc(g, x, 668, 3.5, 3.5, "#ffffff", 0);
                continue;
              }
              g.globalAlpha = d.ghost ? 0.6 : 1;
              disc(g, x, 668, 7.5, 7.5, COL[d.want], 1.6);
              if (!d.ok) {
                g.beginPath();
                g.arc(x, 668, 11, 0, 7);
                line(g, 2.6, "#ff6a4a");
              }
              g.globalAlpha = 1;
            }
          }
          bits.draw(g, dt);
        }
      };
    };
  }
});

// games/code/main.js
import { start } from "../../engines/round/1/round.js";

// games/code/rules.js
import { shuffle } from "../../engines/math/1.js";
var AT = [[365, 778], [265, 778], [165, 778], [65, 778]];
var rules_default = {
  id: "code",
  mode: "run",
  max: 24,
  run: { rounds: 10 },
  sayY: 300,
  create(_, api) {
    const { run, rnd, emit } = api;
    let seq, back, phase, i, shine = 0, col = 0, press = null, lit = [0, 0, 0, 0], dots = [], gen = 0, unit, LAMP = AT.slice(), pos = AT.map((a) => [...a]);
    async function next() {
      const id = ++gen, L = run.lv, n = Math.min(14, 4 + Math.floor(L * 0.5));
      do
        seq = Array.from({ length: n }, () => rnd() * 4 | 0);
      while (new Set(seq).size < 3 || seq.some((c, k) => k > 1 && c === seq[k - 1] && c === seq[k - 2]));
      back = L > 3 && rnd() < 0.5;
      unit = Math.max(0.13, 0.4 - L * 0.017);
      LAMP = L > 8 ? shuffle(AT, rnd) : AT.slice();
      phase = "show";
      dots = [];
      i = 0;
      api.hud("");
      await api.wait(800);
      for (const c of seq) {
        while (api.paused && id === gen) await api.wait(100);
        if (id !== gen || phase !== "show") return;
        col = c;
        shine = 1;
        const T = unit * 1e3;
        emit("flash", { c, T });
        await api.wait(T);
        if (id !== gen) return;
        shine = 1e-3;
        await api.wait(unit * 420 + 50);
      }
      if (id !== gen) return;
      phase = "say";
      seq = back ? seq.slice().reverse() : seq;
      api.say(back ? api.word("nowReverse") : api.word("yourTurn"), 1200);
      api.wake();
    }
    next();
    function give(c) {
      if (phase !== "say") return;
      const w = seq[i], ok = w === c;
      dots.push({ c, ok, want: w });
      i++;
      if (!ok) {
        phase = "end";
        dots = [...dots, ...seq.slice(i).map((w2) => ({ want: w2, c: w2, ok: 1, ghost: 1 }))];
        if (!run.mark(false)) api.later(2300, next);
      } else if (i === seq.length) {
        phase = "end";
        emit("spark");
        if (!run.mark(true)) api.later(1100, next);
      }
    }
    return {
      /* what the look may see */
      pos,
      get press() {
        return press;
      },
      lit,
      get shine() {
        return shine;
      },
      get col() {
        return col;
      },
      get back() {
        return back;
      },
      get phase() {
        return phase;
      },
      get seq() {
        return seq;
      },
      get dots() {
        return dots;
      },
      idle: true,
      close() {
        gen++;
      },
      down(x, y) {
        if (phase !== "say") return;
        let c = -1, m = 62;
        LAMP.forEach(([a, b], k) => {
          const d = Math.hypot(x - a, y - b);
          if (d < m) {
            m = d;
            c = k;
          }
        });
        if (c < 0) return;
        press = { c };
        lit[c] = 1;
        emit("press", { c });
        api.buzz(6);
        give(c);
      },
      up() {
        press = null;
      },
      probe() {
        return phase === "say" ? { tap: LAMP[seq[i]], hold: 40, rest: 60 } : null;
      },
      step(dt) {
        if (shine > 0 && shine < 1) shine = 0;
        for (let k = 0; k < 4; k++) {
          const e = api.calm ? 1 : Math.min(1, dt * 9);
          pos[k][0] += (LAMP[k][0] - pos[k][0]) * e;
          pos[k][1] += (LAMP[k][1] - pos[k][1]) * e;
          const on = press?.c === k;
          lit[k] = on ? 1 : Math.max(0, lit[k] - dt * 3.6);
        }
      }
    };
  }
};

// games/code/text.js
var text_default = {
  help: ["راقب ألوان المنارة واحدًا بعد الآخر.", "المس المصابيح الملونة بالترتيب نفسه.", "إذا ظهرت لوحة «بالعكس» فابدأ من آخر لون.", "مع التقدم يطول الترتيب وتسرع الومضات، ثم تتبدل أماكن المصابيح."],
  reverse: "بالعكس",
  nowReverse: "الآن بالعكس",
  yourTurn: "دورك"
};

// games/code/sound.js
var F = [523, 392, 659, 294];
var sound_default = {
  flash(snd, { c, T }) {
    snd.tone(F[c], F[c] * 0.99, T / 1e3 + 0.1, 0, "sine", 0.16);
    snd.tone(F[c] * 2, F[c] * 2, T / 1e3, 0, "sine", 0.04);
  },
  press(snd, { c }) {
    snd.tone(F[c], F[c] * 0.99, 0.2, 0, "sine", 0.17);
    snd.tone(F[c] * 2, F[c] * 2, 0.12, 0, "sine", 0.04);
  }
};

// games/code/main.js
start({ rules: rules_default, text: text_default, sound: sound_default, looks: { modern: () => init_look_modern().then(() => look_modern_exports) } });
