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

// ../../../tmp/mind-release/games/driver/rules.js
import { mix, clamp, near } from "../../engines/math/1.js";
var SHAPES, H, NEAR, CAR, t2y, y2t, rules_default;
var init_rules = __esm({
  "../../../tmp/mind-release/games/driver/rules.js"() {
    SHAPES = ["circle", "square", "tri", "star", "moon", "drop", "cross", "hex"];
    H = 336;
    NEAR = 800;
    CAR = 742;
    t2y = (t) => H + (NEAR - H) * t ** 1.75;
    y2t = (y) => ((y - H) / (NEAR - H)) ** (1 / 1.75);
    rules_default = {
      id: "driver",
      mode: "run",
      max: 30,
      sayY: 190,
      run: { secs: 75, first: 2, ups: 3 },
      create(_, api) {
        const { run, rnd, emit } = api;
        let s = 0, car = 215, want = 215, lean = 0, v = 1, signs = [], nextS = 1.4, side = 1, off = 0, warn = 0, steer = null, goal, since = 0, trees = [], nextT = 0, shake = 0, target = 0;
        const F = (u) => Math.sin(u * 0.9) * 0.55 + Math.sin(u * 0.43 + 1.3) * 0.75 + Math.sin(u * 1.7 + 0.6) * 0.22, amp = () => 68 + Math.min(72, run.lv * 5);
        const road = (t) => {
          const k = t ** 1.75;
          return [215 + amp() * F(s + (1 - t) * 3.4) * (0.12 + 0.88 * k) * 0.95, 15 + 158 * k];
        }, tc = y2t(CAR);
        const pick = () => ({ k: SHAPES[rnd() * Math.min(8, 4 + (run.lv >> 1)) | 0], c: rnd() * Math.min(6, 3 + (run.lv >> 2)) | 0 }), eq = (a, b) => a.k === b.k && a.c === b.c;
        const newGoal = () => {
          const o = goal;
          do
            goal = pick();
          while (o && eq(o, goal));
          since = 0;
          target = 1;
        };
        newGoal();
        function spawn() {
          let q;
          if (rnd() < 0.46) q = { ...goal };
          else do {
            q = pick();
            if (rnd() < 0.55) rnd() < 0.5 ? q.k = goal.k : q.c = goal.c;
          } while (eq(q, goal));
          side = rnd() < 0.5 ? -1 : 1;
          signs.push({ ...q, side, at: performance.now(), t: 0.12, T: Math.max(0.95, 2.55 - run.lv * 0.085), good: eq(q, goal), far: 34 + rnd() * 40 });
          nextS = Math.max(0.5, 1.45 - run.lv * 0.05) * (0.7 + rnd() * 0.6);
        }
        const where = (q) => {
          const [x, w] = road(q.t), k = q.t ** 1.75;
          return [x + q.side * (w + q.far * (0.16 + k)), t2y(q.t), 0.22 + k * 0.95];
        };
        return {
          /* what the look may see */
          road,
          get s() {
            return s;
          },
          get trees() {
            return trees;
          },
          get signs() {
            return signs;
          },
          where,
          tc,
          get car() {
            return car;
          },
          get lean() {
            return lean;
          },
          get goal() {
            return goal;
          },
          get target() {
            return target;
          },
          idle: true,
          multi: true,
          down(x, y, id) {
            if (run.over) return;
            const q = near(signs.filter((q2) => !q2.hit), x, y, 52, (q2) => {
              const [X, Y, k] = where(q2);
              return [X, Y - 82 * k];
            });
            if (q) {
              q.hit = 1;
              if (q.good) {
                run.rt((performance.now() - q.at) / 1e3);
                const [X, Y, k] = where(q);
                emit("spark", { X, Y, k });
              } else api.say(api.word("wrong"), 1200);
              run.mark(q.good);
              return;
            }
            if (steer === null) {
              steer = id;
              steer = { id, x, c: want };
            }
          },
          move(x, y, id) {
            if (steer?.id === id) want = clamp(steer.c + (x - steer.x) * 1.25, 20, 410);
          },
          up(x, y, id) {
            if (steer?.id === id) steer = null;
          },
          probe() {
            const q = signs.find((q2) => q2.good && !q2.hit && q2.t > 0.4 && q2.t < 0.9);
            if (q) {
              const [X, Y, k] = where(q);
              return { tap: [X, Y - 82 * k], rest: 10 };
            }
            const x = road(tc - 0.02)[0];
            return Math.abs(x - want) > 18 ? { drag: [[215, 780], [215 + (x - want) / 1.25, 780]], n: 3, hold: 0, rest: 10 } : null;
          },
          step(dt) {
            const stop = api.paused;
            if (!stop) {
              if (!run.over) run.tick(dt);
              s += dt * (0.46 + Math.min(0.52, run.lv * 0.026)) * (run.over ? 0.5 : 1);
              since += dt;
              if (since > Math.max(8, 15 - run.lv * 0.4) && run.lv > 1 && !run.over) {
                newGoal();
                signs.forEach((q) => {
                  q.good = false;
                });
                api.say(api.word("newSign"), 1300);
                emit("bell");
              }
              nextS -= dt;
              if (nextS <= 0 && !run.over) spawn();
              nextT -= dt;
              if (nextT <= 0) {
                trees.push({ t: 0.05, side: rnd() < 0.5 ? -1 : 1, far: 120 + rnd() * 120 });
                nextT = 0.55 + rnd() * 0.6;
              }
            }
            for (const q of trees) if (!stop) q.t += dt * (0.12 + q.t * 0.5) * (0.9 + run.lv * 0.03);
            for (const q of signs) if (!stop) q.t += dt / q.T * (0.35 + q.t * 1.1);
            trees = trees.filter((q) => q.t < 1.12);
            for (const q of signs) if (q.t > 0.97 && !q.hit) {
              q.hit = 1;
              if (q.good && !run.over) {
                api.say(api.word("missed"), 1200);
                run.mark(false);
              }
            }
            signs = signs.filter((q) => q.t < 1.1);
            const [cx, w] = road(tc);
            const o = car;
            car += (want - car) * Math.min(1, dt * 9);
            lean = mix(lean, clamp((car - o) * 0.012, -0.08, 0.08), 0.2);
            const out = Math.abs(car - cx) > w - 26 && !run.over && !stop;
            if (out) {
              off += dt;
              shake = 1;
              if (rnd() < 0.5) emit("dust", { car });
              if (off > 0.75) {
                off = -0.9;
                api.say(api.word("backToRoad"), 1200);
                run.mark(false);
              }
            } else {
              off = Math.max(0, off - dt);
              shake *= 0.9;
            }
            target = Math.max(0, target - dt * 2);
          }
        };
      }
    };
  }
});

// ../../../tmp/mind-release/games/driver/look-modern.js
var look_modern_exports = {};
__export(look_modern_exports, {
  default: () => look_modern_default
});
import { rng } from "../../engines/math/1.js";
import { put, sign, text, place, pic, shape, PAINTS } from "../../engines/paint/1/play.js";
import { line, fade, INK, mat, wash, shade, rr } from "../../engines/paint/1/kit.js";
import { carBack, sky, hills, row, palm } from "../../engines/paint/1/scene.js";
import { ground, rock, grass } from "../../engines/paint/1/clutter.js";
var look_modern_default;
var init_look_modern = __esm({
  "../../../tmp/mind-release/games/driver/look-modern.js"() {
    init_rules();
    look_modern_default = (api, W) => {
      const { bits, run } = api;
      const P = place((g, X) => {
        sky(g, X, H + 4, { sun: [330, 215, 28] });
        hills(g, X, H + 2, 70, "#c79a6a", 5);
        hills(g, X, H + 3, 34, "#b98352", 9);
        row(g, X, H + 4, 52, { seed: 6, k: 0.62 });
        const l = g.createLinearGradient(0, H, 0, X.B);
        l.addColorStop(0, "#dcb582");
        l.addColorStop(1, "#c08d58");
        g.fillStyle = l;
        g.fillRect(X.L, H + 2, X.R - X.L, X.B - H);
        g.beginPath();
        g.moveTo(X.L, H + 3);
        g.lineTo(X.R, H + 3);
        line(g, 1.6, fade(INK, 0.5));
        let s = 5;
        for (let i = 0; i < 90; i++) {
          s = s * 16807 % 2147483647;
          const q = s / 2147483647, x = X.L + (X.R - X.L) * q, y = H + 14 + s % 997 / 997 * (X.B - H);
          g.strokeStyle = "rgba(110,66,34,.3)";
          g.lineWidth = 1.4;
          g.beginPath();
          g.moveTo(x, y);
          g.quadraticCurveTo(x + 10, y - 4, x + 22, y);
          g.stroke();
        }
      }, {
        lamps: () => [[215, 640, 200, 0.7], [215, 520, 90, 0.5]],
        dress(g, X) {
          g.save();
          g.beginPath();
          g.rect(X.L, 338, X.R - X.L, X.B - 338);
          g.clip();
          ground(g, X, 338, X.B, "sand", 1, 0.9);
          const R = rng(9);
          for (let i = 0; i < 16; i++) {
            const q = R(), y = 352 + q * q * 540, k = (y - 330) / 560, x = X.L + R() * (X.R - X.L), w = 60 + 260 * k, h = 8 + 34 * k, l = g.createLinearGradient(0, y - h, 0, y + h);
            l.addColorStop(0, "rgba(255,238,196,.5)");
            l.addColorStop(0.5, "rgba(255,238,196,.05)");
            l.addColorStop(1, "rgba(120,66,30,.3)");
            g.beginPath();
            g.moveTo(x - w, y + h * 0.4);
            g.bezierCurveTo(x - w * 0.4, y - h * 1.2, x + w * 0.2, y - h, x + w, y + h * 0.4);
            g.quadraticCurveTo(x, y + h * 0.9, x - w, y + h * 0.4);
            g.fillStyle = l;
            g.fill();
          }
          g.restore();
          for (const [x, y, r, s] of [[24, 470, 9, 1], [398, 452, 8, 2], [30, 700, 20, 3], [404, 640, 16, 4], [10, 860, 26, 5]]) rock(g, x, y, r, s);
          for (const [x, y, s, d] of [[60, 462, 0.6, 1], [372, 500, 0.7, 2], [16, 610, 1, 3], [416, 720, 1.2, 4], [48, 800, 1.5, 5]]) grass(g, x, y, s, "#8f8a3c", d);
        }
      });
      const plate = (q) => pic(`dp${q.k}${q.c}`, 74, 74, (g) => {
        g.beginPath();
        g.arc(0, 2, 32, 0, 7);
        g.fillStyle = "rgba(28,14,10,.35)";
        g.fill();
        g.beginPath();
        g.arc(0, 0, 32, 0, 7);
        g.fillStyle = wash(g, "#fbf2dc", -32, -32, 64, 64, 0.4);
        g.fill();
        line(g, 3);
        shape(g, q.k, 0, 0, 17, PAINTS[q.c], 2.4);
      });
      const tree = pic("palmy", 110, 170, (g) => {
        g.translate(0, 78);
        shade(g, 0, 0, 30, 7, 0.4);
        palm(g, 0, 0, 112, 1.05);
      });
      const post = pic("post", 14, 92, (g) => {
        rr(g, -4, -44, 8, 88, 2);
        g.fillStyle = wash(g, "#c9c2b4", -4, -44, 8, 88);
        g.fill();
        line(g, 2);
      });
      return {
        on: {
          dust({ car }) {
            bits.add(car + (Math.random() - 0.5) * 70, CAR + 4, 1, { dir: -1.57, arc: 1.4, v: 70, r: 6, grow: 1.6, life: 0.5, o: 0.45, col: "#e8cfa0" });
          },
          spark({ X, Y, k }) {
            bits.add(X, Y - 82 * k, 14, { v: 110, r: 3, star: 1, life: 0.8, col: ["#ffe28a", "#fff"] });
          }
        },
        back: (g) => P.back(g),
        draw(g, _, now, dt) {
          const stop = api.paused;
          const N = 44;
          const L = [];
          const Rr = [];
          for (let i = 0; i <= N; i++) {
            const t = i / N * 1.19, [x, w2] = W.road(t), y = t2y(t);
            L.push([x - w2, y]);
            Rr.push([x + w2, y]);
          }
          const path = (e = 0) => {
            g.beginPath();
            L.forEach((p, i) => g.lineTo(p[0] - e * (i / N) ** 1.75, p[1]));
            for (let i = N; i >= 0; i--) g.lineTo(Rr[i][0] + e * (i / N) ** 1.75, Rr[i][1]);
            g.closePath();
          };
          path(16);
          g.fillStyle = "#e8d0a0";
          g.fill();
          line(g, 1.6, fade(INK, 0.45));
          path();
          const l = g.createLinearGradient(0, H, 0, 940);
          l.addColorStop(0, "#9d8d80");
          l.addColorStop(0.6, "#83746a");
          l.addColorStop(1, "#6b5d55");
          g.fillStyle = l;
          g.fill();
          mat(g, "sand", 0.75, 1.1, 0, W.s * 190);
          g.save();
          g.clip();
          for (const k of [-0.52, 0.5]) {
            g.beginPath();
            for (let i = 0; i <= N; i += 2) {
              const [x, w2] = W.road(i / N * 1.19), y = t2y(i / N * 1.19);
              g.lineTo(x + w2 * (k - 0.1), y);
            }
            for (let i = N; i >= 0; i -= 2) {
              const [x, w2] = W.road(i / N * 1.19), y = t2y(i / N * 1.19);
              g.lineTo(x + w2 * (k + 0.1), y);
            }
            g.closePath();
            g.fillStyle = "rgba(28,18,16,.2)";
            g.fill();
          }
          g.restore();
          path();
          line(g, 2.6);
          for (let i = 0; i < 13; i++) {
            const u = (i / 13 + W.s * 0.62) % 1 * 1.16, a = u ** 1.15, b = a + 0.035 + a * 0.035, [x1, w1] = W.road(a), [x2, w2] = W.road(b);
            g.beginPath();
            g.moveTo(x1 - w1 * 0.028, t2y(a));
            g.lineTo(x1 + w1 * 0.028, t2y(a));
            g.lineTo(x2 + w2 * 0.028, t2y(b));
            g.lineTo(x2 - w2 * 0.028, t2y(b));
            g.fillStyle = "rgba(255,244,214,.75)";
            g.fill();
          }
          const all = [...W.trees.map((q) => ({ ...q, tree: 1, o: q })), ...W.signs];
          all.sort((a, b) => a.t - b.t);
          for (const q of all) {
            if (q.t > 1.12) continue;
            const [x, y, k] = W.where(q);
            if (q.tree) {
              put(g, tree, x, y - 78 * k, k);
              continue;
            }
            const a = Math.min(1, (q.t - 0.1) * 9);
            put(g, post, x, y - 40 * k, k, 0, a);
            if (!q.hit) put(g, plate(q), x, y - 82 * k, k, 0, a);
          }
          const [cx, w] = W.road(W.tc);
          const out = Math.abs(W.car - cx) > w - 26 && !run.over && !stop;
          g.save();
          g.translate(W.car, CAR + (api.calm ? 0 : Math.sin(now / 60) * 0.7));
          carBack(g, "#c8452e", 1.12, W.lean + (out && !api.calm ? Math.sin(now / 28) * 0.02 : 0));
          g.restore();
          P.light(g, now);
          if (api.night) {
            for (const q of W.signs) if (!q.hit && q.t < 1.1) {
              const [x, y, k] = W.where(q);
              put(g, plate(q), x, y - 82 * k, k, 0, Math.min(1, (q.t - 0.1) * 9));
            }
          }
          bits.draw(g, dt);
          sign(g, 215, 172, 250, 72, "#2f6f7a");
          text(g, api.word("find"), 322, 172, 21, "#fff6dc", { al: "right" });
          put(g, plate(W.goal), 135, 172, 0.92 + W.target * 0.25);
        }
      };
    };
  }
});

// ../../../tmp/mind-release/games/driver/main.js
init_rules();
import { start } from "../../engines/round/1/round.js";

// ../../../tmp/mind-release/games/driver/text.js
var text_default = {
  help: ["حرّك إصبعك يمينًا ويسارًا لتبقى السيارة على الطريق.", "فوق لوحة فيها العلامة المطلوبة. المسها كلما ظهرت على جانب الطريق.", "العلامات الأخرى اتركها تمر.", "الأسهل أن تقود بإبهام وتلمس العلامات بالآخر."],
  newSign: "علامة جديدة",
  missed: "فاتتك العلامة",
  backToRoad: "عد إلى الطريق",
  find: "ابحث عن",
  wrong: "ليست العلامة المطلوبة"
};

// ../../../tmp/mind-release/games/driver/sound.js
var sound_default = {
  bell(snd) {
    snd.tone(880, 860, 0.4, 0, "sine", 0.15);
  }
};

// ../../../tmp/mind-release/games/driver/main.js
start({ rules: rules_default, text: text_default, sound: sound_default, looks: { modern: () => Promise.resolve().then(() => (init_look_modern(), look_modern_exports)) } });
