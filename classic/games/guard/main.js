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

// ../../../tmp/mind-release/games/guard/look-modern.js
var look_modern_exports = {};
__export(look_modern_exports, {
  default: () => look_modern_default
});
import { ease } from "../../engines/math/1.js";
import { put, sign, text, button, place, pic, PAINTS } from "../../engines/paint/1/play.js";
import { shade, disc, glow, rr, line, wood, knob, wash, tone } from "../../engines/paint/1/kit.js";
import { sky, row, cobbles, house, palm, motor, awning, bush, vine } from "../../engines/paint/1/scene.js";
import { ground, worn, flags } from "../../engines/paint/1/clutter.js";
var COL, H, at, booth, look_modern_default;
var init_look_modern = __esm({
  "../../../tmp/mind-release/games/guard/look-modern.js"() {
    COL = [PAINTS[0], PAINTS[1], PAINTS[2], PAINTS[3]];
    H = 356;
    at = (p) => {
      const s = 0.13 + 0.87 * p ** 1.9;
      return [215, H + (646 - H) * ((s - 0.13) / 0.87), s];
    };
    booth = () => pic("booth", 120, 214, (g) => {
      g.translate(0, 107);
      wood(g, -36, -150, 72, 146, "#3f7f86", { r: 4 });
      rr(g, -24, -128, 48, 52, 5);
      g.fillStyle = "#ffdf9a";
      g.fill();
      line(g, 2.2);
      g.beginPath();
      g.moveTo(0, -128);
      g.lineTo(0, -76);
      line(g, 2);
      rr(g, -18, -102, 36, 26, 4);
      g.fillStyle = tone("#3f7f86", -0.2);
      g.fill();
      awning(g, -46, -166, 92, 20, "#c8452e", 7);
    });
    look_modern_default = (api, W) => {
      const { bits } = api;
      const P = place((g, X) => {
        sky(g, X, H, { sun: [96, 196, 26] });
        row(g, { ...X }, H, 118, { seed: 3 });
        cobbles(g, X, H - 2, X.B, "#c2a27c", 30);
        g.beginPath();
        g.moveTo(190, H);
        g.lineTo(240, H);
        g.lineTo(450, 740);
        g.lineTo(640, X.B);
        g.lineTo(-210, X.B);
        g.lineTo(-20, 740);
        g.closePath();
        g.fillStyle = wash(g, "#8b7a70", 0, H, 430, 500, 0.5);
        g.fill();
        line(g, 3);
        for (const p of [0.12, 0.3, 0.47, 0.8, 0.92]) {
          const [, y2, s2] = at(p);
          g.beginPath();
          g.moveTo(215, y2);
          g.lineTo(215, y2 + 26 * s2);
          line(g, 7 * s2, "rgba(255,244,214,.6)");
        }
        const [, y, s] = at(0.6);
        g.beginPath();
        g.moveTo(215 - 196 * s * 0.98, y);
        g.lineTo(215 + 196 * s * 0.98, y);
        line(g, 9 * s, "#fff6dc");
        house(g, X.L - 60, 560, 118 - X.L, 330, "#dfb184", { n: X.n, win: 2, floors: 3, awn: 1, door: 2, seed: 4 });
        house(g, 372, 540, 150, 290, "#cda37a", { n: X.n, win: 2, floors: 3, awn: 3, door: 1, seed: 8, doorC: "#8a4a2c" });
        palm(g, 92, 520, 150, 1.25);
        palm(g, 342, 486, 110, 1);
      }, {
        lamps: () => [[52, 610, 120, 0.9], [330, 470, 90, 0.5], [215, 420, 120, 0.4]],
        dress(g, X) {
          g.save();
          g.beginPath();
          g.moveTo(190, 356);
          g.lineTo(240, 356);
          g.lineTo(450, 740);
          g.lineTo(640, X.B);
          g.lineTo(-210, X.B);
          g.lineTo(-20, 740);
          g.closePath();
          g.clip();
          ground(g, X, 356, X.B, "sand", 0.8, 1);
          ground(g, X, 356, X.B, "stone", 0.3, 1.2);
          for (const s of [-1, 1]) {
            g.beginPath();
            g.moveTo(215 + s * 9, 356);
            g.lineTo(215 + s * 150, X.B);
            g.lineTo(215 + s * 240, X.B);
            g.lineTo(215 + s * 14, 356);
            g.closePath();
            g.fillStyle = "rgba(36,24,20,.16)";
            g.fill();
          }
          worn(g, 60, 520, 330, 380, 14);
          g.beginPath();
          g.ellipse(330, 846, 30, 13, 0, 0, 7);
          g.fillStyle = "#5b5552";
          g.fill();
          line(g, 2);
          g.beginPath();
          g.ellipse(330, 846, 22, 9, 0, 0, 7);
          line(g, 1.4, "rgba(20,14,12,.6)");
          g.restore();
          for (const [x, y, s, c, d] of [[70, 534, 0.8, "#d8447f", 3], [118, 512, 0.5, "", 5], [356, 498, 0.62, "#f0a030", 7], [326, 482, 0.42, "", 9], [400, 524, 0.74, "#d8447f", 11]]) bush(g, x, y, s, c, d);
          vine(g, 10, 246, 130, "#d8447f", 6);
          vine(g, 424, 262, 120, "#e07a3c", 9);
          flags(g, 118, 300, 372, 296, 22, 11);
        }
      });
      const face = (d) => d.k ? pic(`gf${d.k}${d.c ?? "-"}`, 130, 140, (g) => {
        g.translate(0, 58);
        motor(g, d.k, d.c === void 0 ? "#cbbfa8" : COL[d.c]);
      }) : pic(`gc${d.c}`, 70, 60, (g) => {
        g.beginPath();
        g.moveTo(-26, 4);
        g.bezierCurveTo(-30, -22, 0, -28, 12, -18);
        g.bezierCurveTo(32, -20, 34, 8, 18, 16);
        g.bezierCurveTo(4, 28, -24, 22, -26, 4);
        g.fillStyle = wash(g, COL[d.c], -28, -26, 60, 50);
        g.fill();
        line(g, 2.4);
      });
      return {
        on: {
          spark() {
            bits.add(215, 610, 10, { v: 90, r: 2.6, star: 1, life: 0.7, col: ["#ffe28a", "#fff"] });
          }
        },
        back: (g) => P.back(g),
        draw(g, _, now, dt) {
          const paint = (c) => {
            let [x, y, s] = at(Math.min(c.p, 1));
            if (c.p > 1) {
              const q = c.p - 1;
              y += q * 330;
              s += q * 0.7;
              x -= q * q * 640;
            }
            if (c.off) {
              x += ease(c.off) * 330;
            }
            g.save();
            g.translate(x, y + (c.p < 1 && !api.calm ? Math.sin(now / 45) * s * 0.8 : 0));
            if (c.off) g.globalAlpha = 1 - c.off * 0.7;
            put(g, face(c), 0, -58 * s * 1.24, s * 1.24);
            g.restore();
          };
          for (const c of W.cars) if (c.p <= 1.04) paint(c);
          g.save();
          g.translate(52, 0);
          shade(g, 0, 676, 62, 13, 0.5);
          g.drawImage(booth(), -60, 470, 120, 214);
          g.globalAlpha = 1;
          disc(g, 0, 545, 13, 13, W.red ? "#ff5a3c" : "#6b3a30", 2.4);
          if (W.red) {
            g.globalCompositeOperation = "lighter";
            glow(g, 0, 545, 90, "#ff5a30", 0.9);
            g.globalCompositeOperation = "source-over";
          }
          g.restore();
          g.save();
          g.translate(92, 640);
          g.rotate(-W.open.v * 1.15);
          rr(g, -6, -9, 318, 18, 7);
          g.fillStyle = "#fbf0d6";
          g.fill();
          g.save();
          g.clip();
          g.fillStyle = "#c8452e";
          for (let i = 0; i < 6; i++) {
            g.beginPath();
            g.moveTo(8 + i * 54, 12);
            g.lineTo(20 + i * 54, -12);
            g.lineTo(46 + i * 54, -12);
            g.lineTo(34 + i * 54, 12);
            g.fill();
          }
          g.restore();
          rr(g, -6, -9, 318, 18, 7);
          line(g, 2.6);
          g.restore();
          wood(g, 80, 626, 26, 58, "#6d4429", { r: 4 });
          knob(g, 93, 640, 6);
          wood(g, 392, 632, 18, 52, "#6d4429", { r: 4 });
          for (const c of W.cars) if (c.p > 1.04) paint(c);
          P.light(g, now);
          if (W.red) {
            g.globalCompositeOperation = "lighter";
            glow(g, 52, 545, 60, "#ff5a30", 0.8);
            g.globalCompositeOperation = "source-over";
          }
          g.save();
          g.translate(215, 182);
          g.scale(1, Math.abs(Math.cos((1 - ease(W.flip)) * Math.PI / 2)) || 0.02);
          const w = W.rule.same ? 300 : 210 + W.rule.d.length * 62;
          sign(g, 0, 0, w, 74, W.rule.ok ? "#2f7a4c" : "#a13a2c");
          if (W.rule.same) text(g, W.rule.t, 0, 0, 23);
          else {
            text(g, W.rule.t, w / 2 - 22, 0, 22, "#fff6dc", { al: "right", hold: 1 });
            W.rule.d.forEach((d, i) => {
              const x = -w / 2 + 42 + (W.rule.d.length - 1 - i) * 74;
              put(g, face(d), x, d.k ? 4 : 0, d.k ? 0.5 : 0.82);
              if (i) text(g, api.word("or"), x + 38, 0, 16, "#fff6dc", { hold: 1 });
            });
          }
          g.restore();
          button(g, W.btn);
          bits.draw(g, dt);
        }
      };
    };
  }
});

// ../../../tmp/mind-release/games/guard/main.js
import { start } from "../../engines/round/1/round.js";

// ../../../tmp/mind-release/games/guard/rules.js
import { spring } from "../../engines/math/1.js";
var KIND = ["car", "van", "bus", "cart"];
var rules_default = {
  id: "guard",
  mode: "run",
  sayY: 190,
  max: 30,
  run: { secs: 70, first: 2, ups: 3 },
  create(_, api) {
    const { run, rnd, emit } = api;
    let rule, prev = null, cars = [], open = { v: 0 }, up = 0, left = 0, flip = 1, wait = 1.1, red = 0, btn = { x: 215, y: 792, w: 250, h: 64, t: api.word("raise"), s: 22 }, told = 0, n = 0;
    const rand = (a) => a[rnd() * a.length | 0], lv = () => run.lv;
    const D = {
      kind: () => {
        const k = rand(KIND);
        return { t: api.word("barred"), bad: (c) => c.k === k, d: [{ k }] };
      },
      col: () => {
        const c = rand([0, 1, 2, 3]);
        return { t: api.word("barred"), bad: (q) => q.c === c, d: [{ c }] };
      },
      both: () => {
        const k = rand(KIND), c = rand([0, 1, 2, 3]);
        return { t: api.word("barred"), bad: (q) => q.c === c && q.k === k, d: [{ k, c }], near: { k, c } };
      },
      two: () => {
        const k = rand(KIND), c = rand([0, 1, 2, 3]);
        return { t: api.word("barred"), bad: (q) => q.c === c || q.k === k, d: [{ c }, { k }] };
      },
      only: () => {
        const k = rand(KIND), c = rand([0, 1, 2, 3]);
        return { t: api.word("onlyThese"), ok: 1, bad: (q) => q.c !== c && q.k !== k, d: [{ c }, { k }] };
      },
      same: () => ({ t: api.word("sameAsLast"), bad: (q) => prev && q.c === prev.c, d: [], same: 1 })
    };
    function newRule() {
      const L = lv(), pool = L < 2 ? ["kind", "col"] : L < 4 ? ["col", "two"] : L < 7 ? ["both", "two", "only"] : L < 11 ? ["two", "only", "both"] : ["two", "only", "same", "both"];
      let r;
      do
        r = D[rand(pool)]();
      while (rule && JSON.stringify(r.d) === JSON.stringify(rule.d));
      if (rule) {
        emit("bell");
        api.say(api.word("newRule"));
      }
      rule = r;
      flip = 0;
      left = (L < 8 ? 5 : 3) + (rnd() * 3 | 0);
      prev = null;
    }
    function spawn() {
      if (left-- <= 0) {
        newRule();
        wait = 1;
        return;
      }
      let c, want = rnd() < 0.42;
      for (let i = 0; i < 40; i++) {
        c = { k: rand(KIND), c: rand([0, 1, 2, 3]) };
        if (!!rule.bad(c) === want) break;
      }
      c.bad = !!rule.bad(c);
      c.p = 0;
      c.T = Math.max(0.82, 2.25 - lv() * 0.085);
      c.stop = !c.bad && lv() > 1 && rnd() < 0.22 ? 0.46 + Math.min(0.22, lv() * 0.015) + rnd() * 0.06 : 0;
      prev = c;
      cars.push(c);
      n++;
    }
    const lead = () => cars.find((c) => !c.done), tell = (c, ok, t) => {
      c.done = 1;
      if (ok && c.go) run.rt((c.p - 0.6) * c.T);
      c.ok = ok;
      if (t) api.say(t, 1300);
      run.mark(ok);
      red = 0;
    };
    function lift() {
      const c = lead();
      if (run.over || api.paused) return;
      btn.down = 1;
      setTimeout(() => {
        btn.down = 0;
        api.wake();
      }, 130);
      if (!c || c.p < 0.6) {
        if (c && !told) {
          told = 1;
          api.say(api.word("wait"), 1600);
        }
        return emit("tap");
      }
      up = 0.75;
      emit("lift");
      c.go = 1;
      tell(c, !c.bad && !red, c.bad ? api.word("notAllowed") : red ? api.word("redLamp") : "");
      if (c.ok) {
        emit("spark");
      }
    }
    newRule();
    return {
      /* what the look may see */
      get cars() {
        return cars;
      },
      get red() {
        return red;
      },
      open,
      get flip() {
        return flip;
      },
      get rule() {
        return rule;
      },
      btn,
      idle: true,
      down(x, y) {
        if (y > 300) lift();
      },
      probe() {
        const c = lead();
        return c && !c.bad && !red && c.p > 0.7 && !(c.stop && c.p < c.stop + 0.02) ? { tap: [215, 792] } : null;
      },
      step(dt) {
        const stop = api.paused;
        if (!stop && !run.over) {
          run.tick(dt);
          wait -= dt;
          if (wait <= 0 && !cars.some((c) => !c.done || c.p < 1)) {
            spawn();
            wait = Math.max(0.08, 0.28 - lv() * 0.01);
          }
        }
        flip = Math.min(1, flip + dt * 3);
        up = Math.max(0, up - dt);
        spring(open, up > 0 ? 1 : 0, dt, 90, 11, api.calm);
        for (const c of cars) {
          if (stop) continue;
          if (!c.done) {
            c.p += dt / c.T;
            if (c.stop && c.p > c.stop && !red) {
              red = 1;
              emit("redOn");
            }
            if (c.p >= 1) {
              c.p = 1;
              if (c.bad || red) tell(c, true);
              else {
                emit("honk");
                tell(c, false, api.word("missed"));
              }
              c.back = 1;
            }
          } else if (c.go) c.p += dt * 1.15;
          else {
            c.wait = (c.wait || 0) + dt;
            if (c.wait > 0.25) c.off = (c.off || 0) + dt * 2.1;
          }
        }
        cars = cars.filter((c) => c.p < 1.7 && (c.off || 0) < 1);
        btn.c = red ? "#8f3a2c" : "#1f7f7c";
      }
    };
  }
};

// ../../../tmp/mind-release/games/guard/text.js
var text_default = {
  help: ["اللوحة فوق تقول لك ما الممنوع. قد تتغير في أي وقت، فراقبها.", "حين تصل المركبة إلى الخط الأبيض، ارفع الحاجز إن كانت مسموحة.", "الممنوع لا تفعل له شيئًا، وسيرجع وحده.", "إذا اشتعل المصباح الأحمر فلا ترفع الحاجز لأحد."],
  missed: "كانت مسموحة",
  or: "أو",
  raise: "ارفع الحاجز",
  barred: "ممنوع",
  onlyThese: "المسموح فقط",
  sameAsLast: "ممنوع لون التي قبلها",
  newRule: "تغيّرت القاعدة",
  wait: "انتظر حتى تصل إلى الخط الأبيض",
  notAllowed: "هذه ممنوعة",
  redLamp: "المصباح أحمر"
};

// ../../../tmp/mind-release/games/guard/sound.js
var sound_default = {
  redOn(snd) {
    snd.tone(330, 320, 0.3, 0, "square", 0.05);
  },
  honk(snd) {
    snd.tone(392, 380, 0.25, 0, "sawtooth", 0.06);
    snd.tone(494, 480, 0.25, 0, "sawtooth", 0.05);
  },
  bell(snd) {
    snd.tone(880, 860, 0.4, 0, "sine", 0.15);
    snd.tone(1318, 1300, 0.4, 0.12, "sine", 0.1);
  },
  tap(snd) {
    snd.tap();
  },
  lift(snd) {
    snd.wood(0.8);
    snd.tone(210, 420, 0.2, 0, "sawtooth", 0.03);
  }
};

// ../../../tmp/mind-release/games/guard/main.js
start({ rules: rules_default, text: text_default, sound: sound_default, looks: { modern: () => Promise.resolve().then(() => (init_look_modern(), look_modern_exports)) } });
