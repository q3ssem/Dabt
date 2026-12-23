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

// ../../../tmp/mind-release/games/juggle/look-modern.js
var look_modern_exports = {};
__export(look_modern_exports, {
  default: () => look_modern_default
});
import { put, text, sign, place, pic, PAINTS } from "../../engines/paint/1/play.js";
import { disc, wash, line, box, fade, INK } from "../../engines/paint/1/kit.js";
import { sky, cloud, hills, row, palm, bush } from "../../engines/paint/1/scene.js";
import { ground } from "../../engines/paint/1/clutter.js";
var look_modern_default;
var init_look_modern = __esm({
  "../../../tmp/mind-release/games/juggle/look-modern.js"() {
    look_modern_default = (api, W) => {
      const { bits } = api;
      const P = place((g, X) => {
        sky(g, X, 760, { sun: [350, 176, 28], clouds: 1 });
        cloud(g, 80, 420, 1.1, X.n ? "#a9b4d8" : "#fff8e8", 0.7);
        cloud(g, 340, 560, 0.9, X.n ? "#a9b4d8" : "#fff8e8", 0.7);
        hills(g, X, 770, 90, "#c99f72", 4);
        row(g, X, 830, 110, { seed: 21, k: 0.9 });
        g.fillStyle = wash(g, "#c2a27c", X.L, 828, X.R - X.L, X.B - 828);
        g.fillRect(X.L, 828, X.R - X.L, X.B - 828);
        g.beginPath();
        g.moveTo(X.L, 829);
        g.lineTo(X.R, 829);
        line(g, 2.4);
        palm(g, 40, 836, 90, 1);
        palm(g, 398, 836, 78, 0.9);
      }, {
        lamps: () => [[90, 800, 120, 0.7], [215, 790, 120, 0.7], [340, 800, 120, 0.7], [215, 420, 330, 0.45, "#a9c6ff"]],
        dress(g, X) {
          g.save();
          g.beginPath();
          g.rect(X.L, 828, X.R - X.L, X.B);
          g.clip();
          ground(g, X, 828, X.B, "sand", 1);
          g.restore();
          for (const [x, y, s, c, d] of [[20, 836, 0.8, "#d8447f", 2], [76, 838, 0.44, "", 4], [406, 838, 0.8, "#f0a030", 6], [352, 838, 0.5, "#d8447f", 8], [214, 840, 0.36, "", 9]]) bush(g, x, y, s, c, d);
        }
      });
      const img = (c) => pic("bal" + c, 104, 148, (g) => {
        g.translate(0, -8);
        const col = PAINTS[c];
        g.beginPath();
        g.moveTo(-11, 38);
        g.bezierCurveTo(-24, 28, -44, 10, -44, -18);
        g.bezierCurveTo(-44, -72, 44, -72, 44, -18);
        g.bezierCurveTo(44, 10, 24, 28, 11, 38);
        g.closePath();
        g.fillStyle = wash(g, col, -44, -62, 88, 100);
        g.fill();
        g.save();
        g.clip();
        for (const x of [-1, 1]) {
          g.beginPath();
          g.moveTo(0, -62);
          g.bezierCurveTo(x * 30, -40, x * 30, 10, x * 7, 40);
          g.lineTo(x * 2, 40);
          g.bezierCurveTo(x * 14, 6, x * 14, -40, 0, -62);
          g.fillStyle = "rgba(255,246,220,.75)";
          g.fill();
        }
        g.restore();
        g.beginPath();
        g.moveTo(-11, 38);
        g.bezierCurveTo(-24, 28, -44, 10, -44, -18);
        g.bezierCurveTo(-44, -72, 44, -72, 44, -18);
        g.bezierCurveTo(44, 10, 24, 28, 11, 38);
        g.closePath();
        line(g, 2.6);
        g.beginPath();
        g.moveTo(-10, 38);
        g.lineTo(-8, 56);
        g.moveTo(10, 38);
        g.lineTo(8, 56);
        line(g, 1.6);
        box(g, -12, 55, 24, 19, 4, "#a8693c", 2.2);
        g.beginPath();
        g.moveTo(-11, 62);
        g.lineTo(11, 62);
        line(g, 1.3, fade(INK, 0.6));
        g.beginPath();
        g.ellipse(-22, -34, 6, 13, 0.5, 0, 7);
        g.fillStyle = "rgba(255,255,250,.5)";
        g.fill();
      });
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
            const c = b.done < 0 ? "#e2583c" : b.done ? "#4f9a5a" : "#fbf2dc";
            g.globalAlpha = b.on;
            disc(g, b.x, b.Y - 28, 25, 25, c, 2.6);
            text(g, String(b.v), b.x, b.Y - 28, 29, b.done ? "#fff8e4" : "#3a281e");
            g.globalAlpha = 1;
          }
          if (W.phase === "tap") {
            sign(g, 215, 700, 214, 54, W.down ? "#8a3d6a" : "#2f6f7a");
            text(g, W.down ? api.word("bigToSmall") : api.word("smallToBig"), 215, 700, 19);
          }
          bits.draw(g, dt);
        }
      };
    };
  }
});

// ../../../tmp/mind-release/games/juggle/look-classic.js
var look_classic_exports = {};
__export(look_classic_exports, {
  default: () => look_classic_default
});
import { pal, tint, lines, pane, marble, board, keep, plate, label } from "../../engines/calm/1/calm.js";
import { put as put2, text as text2, PAINTS as PAINTS2 } from "../../engines/paint/1/play.js";
var look_classic_default;
var init_look_classic = __esm({
  "../../../tmp/mind-release/games/juggle/look-classic.js"() {
    look_classic_default = (api, W) => {
      const { bits } = api, back = board((g, X, P) => {
        pane(g, 14, 176, 402, 656, 24, tint("#6c9bd0", 0.13));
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

// ../../../tmp/mind-release/games/juggle/main.js
import { start } from "../../engines/round/1/round.js";

// ../../../tmp/mind-release/games/juggle/rules.js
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

// ../../../tmp/mind-release/games/juggle/text.js
var text_default = {
  help: ["يظهر على كل منطاد رقم مرة واحدة ثم يختفي، والمناطيد تتحرك.", "تابع المناطيد واحفظ أرقامها.", "حين تتوقف، المسها من الأصغر إلى الأكبر.", "إذا ظهرت لوحة «من الأكبر» فاعكس الترتيب."],
  fromBig: "من الأكبر",
  fromSmall: "من الأصغر",
  bigToSmall: "من الأكبر إلى الأصغر",
  smallToBig: "من الأصغر إلى الأكبر",
  looks: { classic: { brief: "احفظ رقم كل كرة وهي تتحرك", help: ["على كل كرة رقم، يظهر لحظة ثم يختفي.", "تابع الكرات وهي تتحرك، واحفظ رقم كل واحدة.", "حين تتوقف، المسها من الأصغر إلى الأكبر.", "وقد يُطلب منك العكس: من الأكبر إلى الأصغر."] } }
};

// ../../../tmp/mind-release/games/juggle/sound.js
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

// ../../../tmp/mind-release/games/juggle/main.js
start({ rules: rules_default, text: text_default, sound: sound_default, looks: { modern: () => Promise.resolve().then(() => (init_look_modern(), look_modern_exports)), classic: () => Promise.resolve().then(() => (init_look_classic(), look_classic_exports)) } });
