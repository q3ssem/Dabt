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

// ../../../tmp/mind-release/games/nback/rules.js
import { clamp, shuffle, inBox } from "../../engines/math/1.js";
var SET, rules_default;
var init_rules = __esm({
  "../../../tmp/mind-release/games/nback/rules.js"() {
    SET = [{ k: "bird", c: "blue" }, { k: "key", c: "gold" }, { k: "apple", c: "red" }, { k: "umbrella", c: "plum" }, { k: "pot", c: "green" }, { k: "bell" }, { k: "fish", c: "teal" }, { k: "lantern" }];
    rules_default = {
      id: "nback",
      mode: "run",
      max: 9,
      run: {},
      sayY: 560,
      create(_, api) {
        const { run, rnd, emit } = api;
        const N = run.lv, total = 20 + N, hits = 5 + (N > 2 ? 0 : 1), B = [{ x: 322, y: 764, w: 186, h: 76, t: api.word("place"), c: "#2f6f9a", s: 24 }, { x: 108, y: 764, w: 186, h: 76, t: api.word("thing"), c: "#a8553a", s: 24 }];
        let seq = [], i = -1, t = -1.6, got = [0, 0], score = { hit: 0, fa: 0, want: 0 }, fl = [0, 0], beat = Math.max(1.75, 2.4 - N * 0.08), ended = 0;
        {
          const sp = new Set(shuffle([...Array(total - N).keys()], rnd).slice(0, hits).map((k) => k + N)), st = new Set(shuffle([...Array(total - N).keys()], rnd).slice(0, hits).map((k) => k + N));
          for (let k = 0; k < total; k++) {
            const o = seq[k - N], R = (n, a) => {
              let v;
              do
                v = rnd() * n | 0;
              while (o && v === a);
              return v;
            };
            seq.push({ p: o && sp.has(k) ? o.p : R(9, o?.p), v: o && st.has(k) ? o.v : R(SET.length, o?.v) });
          }
        }
        const is = (k, q) => k >= N && (q ? seq[k].v === seq[k - N].v : seq[k].p === seq[k - N].p);
        api.hud(api.word("before", N === 1 ? api.word("step1") : N === 2 ? api.word("step2") : N + (N < 11 ? api.word("steps") : api.word("step"))));
        function press(q) {
          if (i < 0 || i >= total || got[q]) return;
          got[q] = 1;
          const ok = is(i, q);
          fl[q] = ok ? 1 : -1;
          if (ok) {
            score.hit++;
            emit("hit", { q });
            api.buzz(8);
          } else {
            score.fa++;
            emit("no");
          }
        }
        function close() {
          for (const q of [0, 1]) if (is(i, q)) {
            score.want++;
            if (!got[q]) fl[q] = -0.6;
          }
        }
        return {
          /* what the look may see */
          get i() {
            return i;
          },
          total,
          seq,
          get t() {
            return t;
          },
          beat,
          fl,
          B,
          idle: true,
          multi: true,
          down(x, y) {
            B.forEach((b, q) => {
              if (inBox(x, y, b, 8)) {
                b.down = 1;
                press(q);
              }
            });
          },
          up() {
            B.forEach((b) => {
              b.down = 0;
            });
          },
          probe() {
            if (i < 0 || ended || t < 0.3) return null;
            const q = [0, 1].find((q2) => is(i, q2) && !got[q2]);
            return q === void 0 ? null : { tap: [B[q].x, B[q].y], rest: 20 };
          },
          step(dt) {
            if (!api.paused && !ended) {
              t += dt;
              if (t >= beat || i < 0 && t >= 0) {
                if (i >= 0) close();
                i++;
                t = 0;
                got = [0, 0];
                if (i >= total) {
                  ended = 1;
                  const q = clamp((score.hit - score.fa * 0.5) / Math.max(1, score.want), 0, 1), lv = q >= 0.8 ? Math.min(9, N + 1) : q < 0.5 ? Math.max(1, N - 1) : N;
                  run.good = score.hit;
                  run.bad = score.want - score.hit;
                  run.finish({ lv, wait: 700, title: lv > N ? api.word("levelUp") : lv < N ? api.word("levelDown") : api.word("levelSame"), text: api.word("tally", score.hit, score.want, !score.fa ? api.word("noFalse") : score.fa === 1 ? api.word("oneFalse") : score.fa === 2 ? api.word("twoFalse") : api.word("falseN", score.fa)) });
                } else {
                  const s = seq[i];
                  emit("show", { s });
                }
              }
            }
            B.forEach((b, k) => {
              const f = fl[k];
              fl[k] = f > 0 ? Math.max(0, f - dt * 1.6) : Math.min(0, f + dt * 1.6);
            });
          }
        };
      }
    };
  }
});

// ../../../tmp/mind-release/games/nback/look-modern.js
var look_modern_exports = {};
__export(look_modern_exports, {
  default: () => look_modern_default
});
import { ease, clamp as clamp2 } from "../../engines/math/1.js";
import { button, place } from "../../engines/paint/1/play.js";
import { glow, rr, line, shade, wood, hollow } from "../../engines/paint/1/kit.js";
import { wall, SADU, desk } from "../../engines/paint/1/scene.js";
import { pot } from "../../engines/paint/1/clutter.js";
import { thing } from "../../engines/paint/1/things.js";
var C, OX, OY, look_modern_default;
var init_look_modern = __esm({
  "../../../tmp/mind-release/games/nback/look-modern.js"() {
    init_rules();
    C = 112;
    OX = 215 - C;
    OY = 398 - C;
    look_modern_default = (api, W) => {
      const { bits } = api;
      const P = place((g, X) => {
        wall(g, X, 690, "#4f7f8a", { pat: 1 });
        SADU(g, X.L, 124, X.R - X.L, 22, "#7e3a5a");
        desk(g, X, 672, "#7d4c2e");
        shade(g, 215, 596, 200, 20, 0.4);
        wood(g, 36, 218, 358, 360, "#8a5432", { r: 8, n: 160 });
        wood(g, 26, 208, 378, 16, "#9a6238", { r: 4, up: false });
        for (let i = 0; i < 9; i++) {
          const x = OX + i % 3 * C, y = OY + (i / 3 | 0) * C;
          rr(g, x - 49, y - 49, 98, 98, 8);
          g.fillStyle = "#c98f52";
          g.fill();
          line(g, 2);
          hollow(g, x - 43, y - 43, 86, 86, 6, "#4a2c20");
        }
      }, {
        lamps: () => [[215, 398, 280, 0.9], [215, 780, 250, 0.6]],
        dress(g, X) {
          pot(g, 28, 692, 0.9, "#f0a030", 5);
          pot(g, 404, 692, 0.9, "#d8447f", 8, "#2f7f80");
        }
      });
      return {
        back: (g) => P.back(g),
        draw(g, _, now, dt) {
          if (W.i >= 0 && W.i < W.total) {
            const s = W.seq[W.i], x = OX + s.p % 3 * C, y = OY + (s.p / 3 | 0) * C, on = W.t < W.beat * 0.56 ? 1 : Math.max(0, 1 - (W.t - W.beat * 0.56) * 5), e = api.calm ? 1 : ease(W.t * 6);
            if (on > 0) {
              g.globalCompositeOperation = "lighter";
              glow(g, x, y, 74, "#ffcf7a", 0.5 * on);
              g.globalCompositeOperation = "source-over";
              thing(g, SET[s.v], x, y + (1 - e) * 22, 76 * (0.7 + 0.3 * e), 0, on * e);
            }
          }
          P.light(g, now);
          const q = (Math.max(0, W.i) + clamp2(W.t / W.beat, 0, 1)) / W.total;
          rr(g, 40, 620, 350, 14, 7);
          g.fillStyle = "rgba(18,38,48,.7)";
          g.fill();
          if (q > 0) {
            rr(g, 43 + 344 * (1 - Math.min(1, q)), 623, 344 * Math.min(1, q), 8, 4);
            g.fillStyle = "#ffcf5c";
            g.fill();
          }
          W.B.forEach((b, k) => {
            const f = W.fl[k];
            const c0 = k ? "#a8553a" : "#2f6f9a";
            button(g, { ...b, c: f > 0.05 ? "#3f9a55" : f < -0.65 ? "#c4402c" : c0 });
            if (f < 0 && f > -0.65) {
              rr(g, b.x - b.w / 2 - 5, b.y - b.h / 2 - 5, b.w + 10, b.h + 14, 36);
              line(g, 5, `rgba(255,207,92,${Math.min(1, -f * 2.4)})`);
            }
          });
          bits.draw(g, dt);
        }
      };
    };
  }
});

// ../../../tmp/mind-release/games/nback/main.js
init_rules();
import { start } from "../../engines/round/1/round.js";

// ../../../tmp/mind-release/games/nback/text.js
var text_default = {
  help: ["يظهر غرض في شباك، ثم يختفي ويظهر آخر.", "اضغط «المكان» إذا كان الشباك هو نفسه قبل عدد من الخطوات، و«الغرض» إذا كان الغرض هو نفسه.", "العدد هو مستواك: في المستوى 2 قارن بما ظهر قبل خطوتين.", "قد يتكرر الاثنان معًا، فاضغط الزرين. وإن لم يتكرر شيء فلا تضغط."],
  levelUp: "ارتفع مستواك",
  levelDown: "خفّفنا المستوى قليلًا",
  levelSame: "ثبتّ على مستواك",
  tally: (hit, want, n) => `لقطت ${hit} من ${want} تكرارًا، ${n}.`,
  noFalse: "بلا ضغطة خاطئة",
  oneFalse: "مع ضغطة خاطئة واحدة",
  twoFalse: "مع ضغطتين خاطئتين",
  falseN: (n) => `والضغطات الخاطئة ${n}`,
  place: "المكان",
  thing: "الغرض",
  before: (n) => `قبل ${n}`,
  step1: "خطوة",
  step2: "خطوتين",
  steps: " خطوات",
  step: " خطوة"
};

// ../../../tmp/mind-release/games/nback/sound.js
var TONE = [1319, 880, 440, 330, 262, 1047, 587, 698];
var sound_default = {
  show(snd, { s }) {
    snd.tone(TONE[s.v], TONE[s.v] * 0.995, 0.4, 0, "sine", 0.15);
    snd.tone(TONE[s.v] * 2, TONE[s.v] * 2, 0.2, 0, "sine", 0.04);
    snd.wood(0.3);
  },
  hit(snd, { q }) {
    snd.chime(3 + q);
  },
  no(snd) {
    snd.no();
  }
};

// ../../../tmp/mind-release/games/nback/main.js
start({ rules: rules_default, text: text_default, sound: sound_default, looks: { modern: () => Promise.resolve().then(() => (init_look_modern(), look_modern_exports)) } });
