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

// games/juggle/look-modern.js
var look_modern_exports = {};
__export(look_modern_exports, {
  default: () => look_modern_default
});
import { put, text, place, pic, PAINTS } from "../../engines/paint/1/play.js";
import { sky } from "../../engines/paint/1/scene.js";
import { art, ground, tint, board } from "../../engines/hand/1.js";
var A2, look_modern_default;
var init_look_modern = __esm({
  async "games/juggle/look-modern.js"() {
    A2 = await art("bg", "balloon", "label", "cloud_1", "cloud_2");
    look_modern_default = (api, W) => {
      const { bits } = api;
      const P = place((g, X) => {
        sky(g, X, 720, { sun: [350, 176, 28], clouds: 0 });
        g.save();
        g.globalAlpha = X.n ? 0.28 : 0.95;
        for (const [n, x, y, w] of [[1, 86, 250, 150], [2, 338, 356, 170], [1, 330, 610, 130], [2, 70, 520, 150], [2, -150, 330, 170], [1, 590, 300, 170]]) g.drawImage(A2["cloud_" + n], x - w / 2, y, w, w * 0.577);
        g.restore();
        ground(g, A2.bg, X);
      }, { lamps: () => [[90, 800, 120, 0.7], [215, 790, 120, 0.7], [340, 800, 120, 0.7], [215, 420, 330, 0.45, "#a9c6ff"]] });
      const img = (c) => pic("hand bal" + c, 106, 148, (g) => {
        const i = A2.balloon, w = i.width, h = i.height;
        g.drawImage(tint(i, PAINTS[c]), 0, 0, w, h * 0.78, -53, -73.7, 106, 115);
        g.drawImage(i, 0, h * 0.78, w, h * 0.22, -53, 41.3, 106, 32.4);
      }, 1);
      const label2 = (c) => pic("hand lab" + c, 58, 58, (g) => {
        g.drawImage(A2.label, -28, -28, 56, 56);
        if (c) {
          g.fillStyle = c;
          g.beginPath();
          g.arc(0, 0, 22.5, 0, 7);
          g.globalAlpha = 0.9;
          g.fill();
        }
      }, 1);
      return {
        on: {
          spark({ b }) {
            bits.add(b.x, b.y - 20, 7, { v: 90, r: 2.6, star: 1, life: 0.7, col: ["#ffe28a", "#fff"] });
          }
        },
        back: (g) => P.back(g),
        draw(g, _, now, dt) {
          W.B.forEach((b, i) => {
            const y = b.y + (api.calm ? 0 : Math.sin(now / 700 + b.ph) * 3);
            put(g, img(b.c), b.x, y, 1 + b.pop * 0.1, api.calm ? 0 : Math.sin(now / 900 + b.ph) * 0.03);
          });
          P.light(g, now);
          for (const b of W.B) if (b.on > 0) {
            const c = b.done < 0 ? "#d24a30" : b.done ? "#3f8a4c" : "";
            g.globalAlpha = b.on;
            put(g, label2(c), b.x, b.Y - 25, 1, 0, b.on);
            text(g, String(b.v), b.x, b.Y - 25, 29, b.done ? "#fff8e4" : "#3a281e");
            g.globalAlpha = 1;
          }
          if (W.phase === "tap") {
            board(g, 215, 700, 230, 58, W.down ? "#8a3d6a" : "#2f6f7a");
            text(g, W.down ? api.word("bigToSmall") : api.word("smallToBig"), 215, 700, 19);
          }
          bits.draw(g, dt);
        }
      };
    };
  }
});

// games/juggle/look-classic.js
var look_classic_exports = {};
__export(look_classic_exports, {
  default: () => look_classic_default
});
import { pal, tint as tint2, lines, pane, marble, board as board2, keep, plate, label } from "../../engines/calm/1/calm.js";
import { put as put2, text as text2, PAINTS as PAINTS2 } from "../../engines/paint/1/play.js";
var look_classic_default;
var init_look_classic = __esm({
  "games/juggle/look-classic.js"() {
    look_classic_default = (api, W) => {
      const { bits } = api, back = board2((g, X, P) => {
        pane(g, 14, 176, 402, 656, 24, tint2("#6c9bd0", 0.13));
        lines(g, 14, 176, 416, 832, 50);
      }), ball = (c) => keep("ball" + c, 104, 148, (g) => marble(g, 0, -18, 41, PAINTS2[c]));
      return {
        back,
        on: { spark({ b }) {
          bits.add(b.x, b.y - 20, 7, { v: 90, r: 2.6, star: 1, life: 0.7, col: ["#ffe28a", "#fff"] });
        } },
        draw(g, _, now, dt) {
          for (const b of W.B) put2(g, ball(b.c), b.x, b.y + (api.calm ? 0 : Math.sin(now / 700 + b.ph) * 3), 1 + b.pop * 0.1, api.calm ? 0 : Math.sin(now / 900 + b.ph) * 0.03);
          for (const b of W.B) if (b.on > 0) {
            g.globalAlpha = b.on;
            plate(g, b.x, b.Y - 28, 25, b.done < 0 ? "#e2583c" : b.done ? "#4f9a5a" : pal().surf);
            text2(g, String(b.v), b.x, b.Y - 28, 29, pal().ink);
            g.globalAlpha = 1;
          }
          if (W.phase === "tap") label(g, 215, 700, 214, 54, W.down ? "#8a3d6a" : "#2f6f7a", W.down ? api.word("bigToSmall") : api.word("smallToBig"));
          bits.draw(g, dt);
        }
      };
    };
  }
});

// games/juggle/main.js
import { start } from "../../engines/round/1/round.js";

// games/juggle/rules.js
import { clamp, near } from "../../engines/math/1.js";
var A = [54, 196, 376, 640];
var rules_default = {
  id: "juggle",
  mode: "run",
  max: 24,
  run: { rounds: 10 },
  sayY: 80,
  create(_, api) {
    const { run, rnd, emit } = api;
    let B, phase, t, order, k, down = 0, gap;
    function next() {
      const L = run.lv, n = Math.min(9, 3 + Math.ceil(L * 0.5)), c0 = rnd() * 6 | 0;
      const S = /* @__PURE__ */ new Set();
      while (S.size < n) S.add(L < 3 ? 1 + (rnd() * 9 | 0) : 1 + (rnd() * (L < 8 ? 40 : 99) | 0));
      const V = [...S];
      B = [];
      for (let i = 0; i < n; i++) {
        let q, c = 0;
        do
          q = { x: A[0] + rnd() * (A[2] - A[0]), y: A[1] + 60 + rnd() * (A[3] - A[1] - 60) };
        while (B.some((b) => Math.hypot(b.x - q.x, (b.y - q.y) * 0.8) < 104 - n * 2.4) && c++ < 500);
        B.push({ ...q, v: V[i], a: rnd() * 7, w: 0, ph: rnd() * 7, c: L < 2 ? (c0 + i) % 6 : L < 6 ? (c0 + i % 2) % 6 : c0, done: 0 });
      }
      down = L > 3 && rnd() < 0.4;
      order = B.slice().sort((a, b) => down ? b.v - a.v : a.v - b.v);
      gap = Math.max(0.48, 1.02 - L * 0.03);
      phase = "fly";
      t = -0.9;
      k = 0;
      api.hud("");
      api.wake();
    }
    next();
    const T = () => B.length * gap + 1.4 + Math.min(3, run.lv * 0.15);
    return {
      /* what the look may see */
      get B() {
        return B;
      },
      get phase() {
        return phase;
      },
      get down() {
        return down;
      },
      idle: true,
      down(x, y) {
        if (phase !== "tap") return;
        const b = near(B.filter((b2) => !b2.done), x, y + 6, 58);
        if (!b) return;
        const ok = order[k] === b;
        b.done = ok ? 1 : -1;
        b.pop = 1;
        k++;
        if (!ok) {
          phase = "end";
          if (!run.mark(false)) api.later(2800, next);
          return;
        }
        emit("hit", { k });
        api.buzz(6);
        emit("spark", { b });
        if (k === B.length) {
          phase = "end";
          if (!run.mark(true)) api.later(1300, next);
        }
      },
      probe() {
        if (phase !== "tap") return null;
        const b = order[k];
        return { tap: [b.x, b.y - 14], rest: 60 };
      },
      step(dt, paused, now) {
        if (!api.paused) t += dt;
        if (phase === "fly" && t > T()) {
          phase = "tap";
          api.hud(down ? api.word("fromBig") : api.word("fromSmall"));
          emit("begin");
        }
        const v = phase === "fly" ? clamp(Math.min(1, (T() - t) * 1.4), 0, 1) : 0;
        const sp = 56 + Math.min(130, run.lv * 7);
        if (v > 0 && !api.paused) for (const b of B) {
          b.w += ((rnd() - 0.5) * 6 - b.w * 1.2) * dt;
          b.a += b.w * dt;
          let fx = 0, fy = 0;
          for (const o of B) if (o !== b) {
            const dx = b.x - o.x, dy = (b.y - o.y) * 0.8, d = Math.hypot(dx, dy) || 1;
            if (d < 100) {
              fx += dx / d * (100 - d) * 0.06;
              fy += dy / d * (100 - d) * 0.06;
            }
          }
          if (b.x < A[0] + 20) fx++;
          if (b.x > A[2] - 20) fx--;
          if (b.y < A[1] + 50) fy++;
          if (b.y > A[3] - 20) fy--;
          if (fx || fy) b.a = Math.atan2(Math.sin(b.a) + fy * dt * 5, Math.cos(b.a) + fx * dt * 5);
          b.x = clamp(b.x + Math.cos(b.a) * sp * v * dt, A[0] - 6, A[2] + 6);
          b.y = clamp(b.y + Math.sin(b.a) * sp * v * dt, A[1] + 30, A[3]);
        }
        B.forEach((b, i) => {
          b.pop = Math.max(0, (b.pop || 0) - dt * 4);
          const y = b.y + (api.calm ? 0 : Math.sin(now / 700 + b.ph) * 3);
          const q = (t - i * gap) / gap;
          const on = phase === "fly" && q > 0 && q < 0.86;
          if (on && !b.s) {
            b.s = 1;
            emit("show", { i });
          }
          b.Y = y;
          b.on = on ? Math.min(1, q * 8, (0.86 - q) * 8) : phase === "end" || b.done ? 1 : 0;
        });
      }
    };
  }
};

// games/juggle/text.js
var text_default = {
  help: ["يظهر على كل منطاد رقم مرة واحدة ثم يختفي، والمناطيد تتحرك.", "تابع المناطيد واحفظ أرقامها.", "حين تتوقف، المسها من الأصغر إلى الأكبر.", "إذا ظهرت لوحة «من الأكبر» فاعكس الترتيب."],
  fromBig: "من الأكبر",
  fromSmall: "من الأصغر",
  bigToSmall: "من الأكبر إلى الأصغر",
  smallToBig: "من الأصغر إلى الأكبر",
  looks: { classic: { brief: "احفظ رقم كل كرة وهي تتحرك", help: ["على كل كرة رقم، يظهر لحظة ثم يختفي.", "تابع الكرات وهي تتحرك، واحفظ رقم كل واحدة.", "حين تتوقف، المسها من الأصغر إلى الأكبر.", "وقد يُطلب منك العكس: من الأكبر إلى الأصغر."] } }
};

// games/juggle/sound.js
var sound_default = {
  begin(snd) {
    snd.tone(520, 500, 0.3, 0, "sine", 0.14);
  },
  show(snd, { i }) {
    snd.tone(700 + i * 40, 690 + i * 40, 0.1, 0, "triangle", 0.1);
  },
  hit(snd, { k }) {
    snd.tone(523 * 1.122 ** k, 520 * 1.122 ** k, 0.3, 0, "sine", 0.16);
  }
};

// games/juggle/main.js
start({ rules: rules_default, text: text_default, sound: sound_default, looks: { modern: () => init_look_modern().then(() => look_modern_exports), classic: () => Promise.resolve().then(() => (init_look_classic(), look_classic_exports)) } });
