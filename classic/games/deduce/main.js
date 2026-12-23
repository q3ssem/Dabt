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

// ../../../tmp/mind-release/games/deduce/rules.js
import { spring, trail, shuffle, inBox, near } from "../../engines/math/1.js";
var CO, BOX, ALLT, rules_default;
var init_rules = __esm({
  "../../../tmp/mind-release/games/deduce/rules.js"() {
    CO = [0, 1, 2, 3];
    BOX = [215, 262];
    ALLT = [];
    for (const s of [0, 1, 2, 3]) for (const c of CO) for (const n of [1, 2, 3]) for (const o of [0, 1]) ALLT.push({ s, c, n, o });
    rules_default = {
      id: "deduce",
      mode: "run",
      max: 18,
      run: { rounds: 5 },
      sayY: 338,
      create(_, api) {
        const { run, rnd, emit } = api;
        const CN = [api.word("red"), api.word("blue"), api.word("yellow"), api.word("green")], SN = [api.word("circle"), api.word("square"), api.word("triangle"), api.word("star")];
        const RULES = (L) => {
          const r = [];
          if (L < 5) {
            for (const c of CO) r.push([api.word("allColour", CN[c]), (t) => t.c === c]);
            for (const s of [0, 1, 2, 3]) r.push([api.word("allShape", SN[s]), (t) => t.s === s]);
          }
          if (L > 1 && L < 8) {
            for (const n of [1, 2, 3]) r.push([[api.word("one"), api.word("two"), api.word("three")][n - 1], (t) => t.n === n]);
            r.push([api.word("hollow"), (t) => t.o === 1], [api.word("full"), (t) => !t.o]);
            for (const c of CO) r.push([api.word("except", CN[c]), (t) => t.c !== c]);
            for (const s of [0, 1, 2, 3]) r.push([api.word("except", SN[s]), (t) => t.s !== s]);
          }
          if (L > 4) for (const c of CO) for (const s of [0, 1, 2, 3]) {
            r.push([api.word("or", CN[c], SN[s]), (t) => t.c === c || t.s === s]);
            if (L > 6) r.push([api.word("orFull", CN[c]), (t) => t.c === c || !t.o], [api.word("orMany", SN[s]), (t) => t.s === s || t.n > 1]);
          }
          if (L > 5) {
            for (const a of CO) for (const b of CO) if (a < b) r.push([api.word("or", CN[a], CN[b]), (t) => t.c === a || t.c === b]);
          }
          if (L > 9) {
            for (const c of CO) for (const s of [0, 1, 2, 3]) r.push([api.word("xor", CN[c], SN[s]), (t) => t.c === c !== (t.s === s)]);
            for (const c of CO) r.push([api.word("iff", CN[c]), (t) => t.c === c === (t.o === 1)]);
          }
          return r;
        };
        let rule, pool, test, tried, phase, hand = null, over = 0, lampOn = 0, lampC = 0, shake = 0, btn = { x: 215, y: 826, w: 230, h: 50, t: api.word("know") }, ans = "", eat = null, slot = { v: 0 };
        const key = (t) => `${t.s}${t.c}${t.n}${t.o}`;
        function next() {
          const L = run.lv + 1, R = RULES(L);
          for (let g = 0; g < 500; g++) {
            const r = R[rnd() * R.length | 0], yes = shuffle(ALLT.filter(r[1]), rnd), no = shuffle(ALLT.filter((t) => !r[1](t)), rnd), k = Math.min(5, yes.length >> 1);
            if (yes.length < 6 || no.length < 6) continue;
            const p = shuffle([...yes.slice(0, k), ...no.slice(0, 10 - k)], rnd), a = 2 + (rnd() * 3 | 0), T = shuffle([...yes.slice(k, k + a), ...no.slice(10 - k, 16 - k - a)], rnd);
            if (T.length < 6 || !T.some(r[1]) || T.every(r[1])) continue;
            const alike = R.filter((q) => q !== r && p.every((t) => q[1](t) === r[1](t)));
            if (alike.some((q) => T.some((t) => q[1](t) !== r[1](t))) && g < 400) continue;
            rule = r;
            pool = p;
            test = T.map((t) => ({ ...t, a: null, f: 0 }));
            break;
          }
          pool = pool.map((t, i) => {
            const x = 215 + (2 - i % 5) * 80, y = 624 + (i / 5 | 0) * 98;
            return { ...t, x, y, tx: x, ty: y, hx: x, hy: y, r: 0 };
          });
          tried = [];
          phase = "try";
          ans = "";
          lampOn = 0;
          hand = eat = null;
          api.hud("");
          api.wake();
        }
        next();
        const rack = (ok, k) => {
          const L = tried.filter((q) => q.ok === ok), i = L.indexOf(k);
          return [ok ? 392 - i * 37 : 38 + i * 37, 474, L.length];
        };
        function feed(p) {
          p.used = 1;
          p.ok = rule[1](p);
          eat = { p, t: 0 };
        }
        const at = (i) => [215 + (1 - i % 3) * 116, 628 + (i / 3 | 0) * 104];
        function check() {
          phase = "end";
          let ok = true;
          test.forEach((t) => {
            t.good = t.a === rule[1](t);
            ok &&= t.good;
          });
          ans = rule[0];
          if (ok) test.forEach((_2, i) => emit("spark", { at, i }));
          if (!run.mark(ok)) api.later(3600, next);
        }
        return {
          /* what the look may see */
          get shake() {
            return shake;
          },
          get eat() {
            return eat;
          },
          slot,
          get lampC() {
            return lampC;
          },
          get lampOn() {
            return lampOn;
          },
          get tried() {
            return tried;
          },
          get hand() {
            return hand;
          },
          get pool() {
            return pool;
          },
          get phase() {
            return phase;
          },
          at,
          get test() {
            return test;
          },
          btn,
          get ans() {
            return ans;
          },
          key,
          idle: true,
          down(x, y) {
            if (inBox(x, y, btn)) {
              btn.down = 1;
              return;
            }
            if (phase === "try" && !eat) {
              const p = near(pool.filter((p2) => !p2.used), x, y, 46);
              if (p) {
                hand = p;
                p.tx = x;
                p.ty = y - 30;
                emit("take");
              }
            } else if (phase === "test") {
              const i = test.findIndex((_2, i2) => {
                const [X, Y] = at(i2);
                return Math.abs(x - X) < 56 && Math.abs(y - Y) < 50;
              });
              if (i >= 0) {
                const t = test[i];
                t.a = t.a === null ? true : !t.a;
                t.f = 1;
                emit("mark", { t });
              }
            }
          },
          move(x, y) {
            if (hand) {
              hand.tx = x;
              hand.ty = y - 30;
              over = Math.abs(x - BOX[0]) < 130 && y - 30 < 400;
            }
          },
          up(x, y) {
            if (btn.down) {
              btn.down = 0;
              if (inBox(x, y, btn, 14) && btn.on !== false) {
                if (phase === "try") {
                  phase = "test";
                  emit("press");
                  api.say(api.word("markEach"), 2e3);
                } else if (phase === "test") check();
              }
              return;
            }
            if (hand) {
              const p = hand;
              hand = null;
              if (over) feed(p);
              else {
                p.tx = p.hx;
                p.ty = p.hy;
              }
              over = 0;
            }
          },
          probe() {
            if (phase === "try") {
              if (eat) return null;
              const p = pool.find((p2) => !p2.used);
              return p && tried.length < 5 ? { drag: [[p.x, p.y], [BOX[0], BOX[1] + 60]], n: 5, hold: 60 } : { tap: [btn.x, btn.y] };
            }
            if (phase !== "test") return null;
            const i = test.findIndex((t) => t.a !== rule[1](t));
            return i >= 0 ? { tap: at(i), rest: 40 } : { tap: [btn.x, btn.y] };
          },
          step(dt) {
            spring(slot, over || eat ? 1 : 0, dt, 160, 18, api.calm);
            lampOn = Math.max(0, lampOn - dt * 0.45);
            shake = Math.max(0, shake - dt * 2.4);
            if (eat) {
              eat.t += dt * 2.2;
              if (eat.t >= 1) {
                const p = eat.p;
                eat = null;
                tried.push(p);
                lampC = p.ok ? 1 : -1;
                lampOn = 1.2;
                shake = p.ok ? 0 : 0.8;
                if (p.ok) emit("accept");
                else {
                  emit("reject");
                }
                const [x, y] = rack(p.ok, p);
                p.x = BOX[0];
                p.y = BOX[1] + 40;
              }
            }
            for (const p of tried) {
              const [x, y, n] = rack(p.ok, p);
              const s = p.ok ? 1 : -1;
              const i = tried.filter((q) => q.ok === p.ok).indexOf(p);
              const w = Math.min(37, 150 / Math.max(1, n - 1));
              const X = s > 0 ? 386 - i * w : 44 + i * w;
              p.x += (X - p.x) * Math.min(1, dt * 9);
              p.y += (y - p.y) * Math.min(1, dt * 9);
            }
            if (phase === "try") {
              for (const p of pool) {
                if (!p.used && p !== hand) {
                  trail(p, dt, 12, api.calm);
                }
              }
            }
            if (phase !== "try") {
              test.forEach((t, i) => {
                t.f = Math.max(0, t.f - dt * 4);
              });
            }
            btn.t = phase === "try" ? api.word("know") : api.word("verify");
            btn.on = phase === "try" ? tried.length > 1 : phase === "test" && test.every((t) => t.a !== null);
            if (hand) {
              trail(hand, dt, 17, api.calm);
            }
          }
        };
      }
    };
  }
});

// ../../../tmp/mind-release/games/deduce/look-modern.js
var look_modern_exports = {};
__export(look_modern_exports, {
  default: () => look_modern_default
});
import { TAU } from "../../engines/math/1.js";
import { pic, put, tick, button, sign, text, lifted, BRASS, place, shape, PAINTS } from "../../engines/paint/1/play.js";
import { hollow, rr, wood, line, disc, tone, glow, fade, wash, box, knob, shade } from "../../engines/paint/1/kit.js";
import { wall, desk } from "../../engines/paint/1/scene.js";
import { gear } from "../../engines/paint/1/clutter.js";
function shapeRing(g, k, x, y, s, c) {
  shape(g, k, x, y, s, "#fdf6e4", 0);
  shape(g, k, x, y, s, null, 7);
  g.save();
  shape(g, k, x, y, s, null, 0);
  g.restore();
  ring2(g, k, x, y, s, c);
}
function ring2(g, k, x, y, s, c) {
  g.save();
  const f = g.stroke.bind(g);
  shape(g, k, x, y, s, "rgba(0,0,0,0)", 0);
  g.restore();
  g.save();
  g.translate(x, y);
  g.beginPath();
  if (k === "circle") g.arc(0, 0, s, 0, 7);
  else if (k === "square") g.roundRect(-s * 0.86, -s * 0.86, s * 1.72, s * 1.72, s * 0.16);
  else if (k === "tri") {
    g.moveTo(0, -s * 1.08);
    g.lineTo(s * 1.02, s * 0.74);
    g.lineTo(-s * 1.02, s * 0.74);
    g.closePath();
  } else {
    for (let i = 0; i < 10; i++) {
      const q = i % 2 ? s * 0.5 : s * 1.12, u = i * Math.PI / 5 - Math.PI / 2;
      g.lineTo(Math.cos(u) * q, Math.sin(u) * q);
    }
    g.closePath();
  }
  line(g, 4, c);
  g.restore();
}
var SH, look_modern_default;
var init_look_modern = __esm({
  "../../../tmp/mind-release/games/deduce/look-modern.js"() {
    init_rules();
    SH = ["circle", "square", "tri", "star"];
    look_modern_default = (api, W) => {
      const { bits } = api;
      const vault = (g) => {
        g.save();
        g.translate(5, 9);
        rr(g, -132, -112, 264, 214, 20);
        g.fillStyle = "rgba(20,10,8,.45)";
        g.fill();
        g.restore();
        for (const x of [-96, 96]) box(g, x - 16, 96, 32, 20, 4, "#4a3a34", 2.4);
        rr(g, -132, -112, 264, 214, 20);
        g.fillStyle = wash(g, "#3f6f78", -132, -112, 264, 214);
        g.fill();
        line(g, 3);
        rr(g, -118, -98, 236, 186, 13);
        g.fillStyle = wash(g, "#4f8790", -118, -98, 236, 186, 0.7);
        g.fill();
        line(g, 2.2);
        for (const [x, y] of [[-124, -104], [124, -104], [-124, 94], [124, 94]]) knob(g, x, y, 4.5);
        disc(g, 0, -66, 22, 22, BRASS, 2.6);
        disc(g, 0, -66, 15, 15, "#fbf0d6", 1.8);
        text(g, api.word("ask"), 0, -67, 22, "#3a281e");
        for (const s of [-1, 1]) {
          disc(g, s * 88, 22, 21, 21, BRASS, 2.4);
          for (let i = 0; i < 3; i++) {
            const a = i * TAU / 3 + s * 0.4;
            g.beginPath();
            g.moveTo(s * 88, 22);
            g.lineTo(s * 88 + Math.cos(a) * 20, 22 + Math.sin(a) * 20);
            line(g, 6);
            line(g, 3, "#f0cd7e");
          }
          knob(g, s * 88, 22, 6);
        }
      };
      const P = place((g, X) => {
        wall(g, X, 560, "#7a5a4a", { pat: 2 });
        desk(g, X, 540, "#7d4c2e");
        shade(g, 215, 372, 130, 18, 0.5);
      }, {
        lamps: () => [[215, 250, 260, 0.9], [215, 700, 300, 0.8]],
        dress(g, X) {
          gear(g, 34, 250, 30, "#b98a4a");
          gear(g, 74, 296, 20, "#8a979c", 0.4);
          gear(g, 398, 300, 32, "#a9744a");
          gear(g, 372, 246, 18, "#8a979c", 0.2);
        }
      });
      const tile = (t) => pic("dt" + W.key(t), 74, 80, (g) => {
        rr(g, -31, -28, 62, 64, 8);
        g.fillStyle = "rgba(28,14,10,.4)";
        g.fill();
        rr(g, -32, -32, 64, 64, 8);
        g.fillStyle = wash(g, "#f7ecd2", -32, -32, 64, 64, 0.5);
        g.fill();
        line(g, 2.4);
        const P2 = t.n === 1 ? [[0, 0, 17]] : t.n === 2 ? [[-13, 0, 11.5], [13, 0, 11.5]] : [[0, -11, 10], [-13, 11, 10], [13, 11, 10]];
        for (const [x, y, s] of P2) if (t.o) {
          shape(g, SH[t.s], x, y, s - 1, null, 0);
          g.save();
          g.translate(x, y);
          g.restore();
          shapeRing(g, SH[t.s], x, y, s - 1, PAINTS[t.c]);
        } else shape(g, SH[t.s], x, y, s, PAINTS[t.c], 1.8);
      });
      return {
        on: {
          spark({ at, i }) {
            bits.add(...at(i), 7, { v: 100, r: 2.8, star: 1, life: 0.9, col: ["#ffe28a", "#fff"] });
          }
        },
        back: (g) => P.back(g),
        draw(g, _, now, dt) {
          const sx = api.calm ? 0 : Math.sin(now / 24) * 4 * W.shake;
          g.save();
          g.translate(BOX[0] + sx, BOX[1]);
          g.drawImage(pic("vault", 290, 270, vault), -145, -135, 290, 270);
          hollow(g, -54, -20, 108, 78, 8, "#1f1613");
          g.save();
          rr(g, -54, -20, 108, 78, 8);
          g.clip();
          if (W.eat) {
            const q = W.eat.t;
            put(g, tile(W.eat.p), 0, 20 + q * 24, 0.95 - q * 0.35, 0, 1 - q);
          }
          wood(g, -56, -98 - W.slot.v * 0 + (-20 + 98) - W.slot.v * 80, 112, 80, "#b08a4e", { r: 4, up: false, n: 30 });
          g.restore();
          rr(g, -54, -20, 108, 78, 8);
          line(g, 3);
          for (const [x, c, on] of [[52, "#58d07a", W.lampC > 0], [-52, "#ff5a3c", W.lampC < 0]]) {
            const v = on ? W.lampOn : 0;
            disc(g, x, -66, 17, 17, v > 0.05 ? c : tone(c, -0.55), 2.8);
            if (v > 0.05) {
              g.globalCompositeOperation = "lighter";
              glow(g, x, -66, 80, c, Math.min(1, v * 1.4));
              g.globalCompositeOperation = "source-over";
            }
            g.beginPath();
            g.ellipse(x - 5, -72, 5, 3, -0.6, 0, 7);
            g.fillStyle = "rgba(255,255,255,.6)";
            g.fill();
          }
          g.restore();
          for (const [ok, x, c] of [[true, 312, "#3f9a55"], [false, 118, "#c4472f"]]) {
            rr(g, x - 96, 436, 192, 74, 10);
            g.fillStyle = fade(c, 0.3);
            g.fill();
            line(g, 2.4, c);
          }
          for (const p of W.tried) {
            put(g, tile(p), p.x, p.y, 0.62);
          }
          if (W.phase === "try") {
            for (const p of W.pool) {
              if (!p.used && p !== W.hand) {
                put(g, tile(p), p.x, p.y, 1, p.r);
              }
            }
          }
          if (W.phase !== "try") {
            W.test.forEach((t, i) => {
              const [x, y] = W.at(i);
              const c = t.a === null ? "#5a4030" : t.a ? "#3f9a55" : "#c4472f";
              rr(g, x - 46, y - 45, 92, 90, 13);
              g.fillStyle = wash(g, c, x - 46, y - 45, 92, 90, 0.7);
              g.fill();
              line(g, 2.6);
              put(g, tile(t), x, y + 1, 1 + Math.sin(t.f * Math.PI) * 0.07);
              if (W.phase === "end") tick(g, x + 34, y - 34, 12, t.good);
            });
          }
          P.light(g, now);
          if (W.phase !== "end") button(g, W.btn);
          else {
            sign(g, 215, 826, 380, 48, "#2f6f7a");
            text(g, W.ans, 215, 826, 20);
          }
          if (W.hand) {
            lifted(g, W.hand, () => put(g, tile(W.hand), W.hand.x, W.hand.y, 1.12, W.hand.r));
          }
          bits.draw(g, dt);
        }
      };
    };
  }
});

// ../../../tmp/mind-release/games/deduce/main.js
init_rules();
import { start } from "../../engines/round/1/round.js";

// ../../../tmp/mind-release/games/deduce/text.js
var text_default = {
  help: ["للصندوق قاعدة سرية. اسحب إليه البلاطات واحدة بعد أخرى.", "الضوء الأخضر: البلاطة توافق القاعدة. الأحمر: لا توافقها.", "لا تجرّب ما تتوقع نجاحه فقط، جرّب ما قد يكسر ظنك.", "حين تعرف القاعدة اضغط «عرفت القاعدة»، ثم حدد لون كل بلاطة جديدة بلمسها."],
  know: "عرفت القاعدة",
  verify: "تحقق",
  red: "أحمر",
  blue: "أزرق",
  yellow: "أصفر",
  green: "أخضر",
  circle: "دائرة",
  square: "مربع",
  triangle: "مثلث",
  star: "نجمة",
  allColour: (n) => `كل ما لونه ${n}`,
  allShape: (n) => `كل ما فيه ${n}`,
  one: "شكل واحد فقط",
  two: "شكلان فقط",
  three: "ثلاثة أشكال",
  hollow: "المفرّغ فقط",
  full: "الممتلئ فقط",
  except: (n) => `كل شيء إلا ${n}`,
  or: (n, n2) => `${n} أو ${n2}`,
  orFull: (n) => `${n} أو ممتلئ`,
  orMany: (n) => `${n} أو أكثر من شكل`,
  xor: (n, n2) => `${n} أو ${n2}، لا الاثنان معًا`,
  iff: (n) => `${n} ومفرّغ، أو غيره وممتلئ`,
  ask: "؟",
  markEach: "المس كل بلاطة لتحدد لونها"
};

// ../../../tmp/mind-release/games/deduce/sound.js
var sound_default = {
  accept(snd) {
    snd.chime(4);
  },
  reject(snd) {
    snd.tone(180, 150, 0.22, 0, "square", 0.06);
  },
  take(snd) {
    snd.tone(420, 560, 0.06, 0, "triangle", 0.14);
  },
  mark(snd, { t }) {
    snd.tap();
    snd.tone(t.a ? 660 : 330, t.a ? 650 : 320, 0.14, 0, "sine", 0.12);
  },
  press(snd) {
    snd.wood(0.8);
  }
};

// ../../../tmp/mind-release/games/deduce/main.js
start({ rules: rules_default, text: text_default, sound: sound_default, looks: { modern: () => Promise.resolve().then(() => (init_look_modern(), look_modern_exports)) } });
