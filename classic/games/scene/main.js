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

// ../../../tmp/mind-release/games/scene/rules.js
import { spring, shuffle, inBox } from "../../engines/math/1.js";
import { KINDS, hues } from "../../engines/things/1.js";
var X0, X1, Y0, Y1, rules_default;
var init_rules = __esm({
  "../../../tmp/mind-release/games/scene/rules.js"() {
    X0 = 26;
    X1 = 404;
    Y0 = 150;
    Y1 = 690;
    rules_default = {
      id: "scene",
      mode: "run",
      max: 26,
      run: { rounds: 8 },
      sayY: 610,
      create(_, api) {
        const { run, rnd, emit } = api;
        let S, cols, rows, phase, t, cur = { v: 0 }, need, look, stop = null, btn = { x: 215, y: 790, w: 210, h: 56, t: api.word("learnt") };
        const at = (s) => [X0 + (s.i + 0.5) * (X1 - X0) / cols, Y0 + (s.j + 1) * (Y1 - Y0) / rows - 14], size = () => Math.min(92, (X1 - X0) / cols - 6, (Y1 - Y0) / rows - 26);
        const fresh = (av = []) => {
          for (; ; ) {
            const k = KINDS[rnd() * KINDS.length | 0], h = hues(k), v = { k, c: h ? h[rnd() * h.length | 0] : void 0 };
            if (!av.some((a) => a && a.k === k)) return v;
          }
        };
        function next() {
          const L = run.lv, n = Math.min(20, 6 + L);
          [cols, rows] = n <= 6 ? [3, 2] : n <= 9 ? [3, 3] : n <= 12 ? [4, 3] : n <= 16 ? [4, 4] : [4, 5];
          const all = shuffle([...Array(cols * rows).keys()], rnd).slice(0, Math.min(n, cols * rows));
          const A = [];
          S = Array.from({ length: cols * rows }, (_2, k) => {
            const s = { i: k % cols, j: k / cols | 0, a: null, b: null, f: 0 };
            if (all.includes(k)) {
              s.a = fresh(A);
              A.push(s.a);
              s.f = rnd() < 0.5 ? 1 : -1;
            }
            return s;
          });
          phase = "look";
          t = 0;
          look = Math.max(2.4, 2.4 + n * 0.36 - L * 0.2);
          need = Math.min(3, 1 + (L > 4) + (L > 11));
          api.hud(need > 1 ? api.word("changes", need === 2 ? api.word("two") : api.word("three")) : api.word("changesOne"));
          api.wake();
        }
        next();
        const FLIP = new Set(["key", "fish", "umbrella", "bird", "cup", "sock", "shell", "dallah", "feather", "oud", "scissors", "pomegranate", "watch", "boat", "book", "sandal"].filter((k) => !["umbrella", "shell", "scissors", "boat"].includes(k)));
        function change() {
          for (const s of S) {
            s.b = s.a;
            s.g = s.f;
            s.ch = 0;
          }
          const L = run.lv, full = () => shuffle(S.filter((s) => s.b && !s.ch), rnd), empty = () => shuffle(S.filter((s) => !s.b && !s.ch), rnd);
          let left = need, guard = 0;
          while (left > 0 && guard++ < 99) {
            const K = shuffle(L < 3 ? ["kind", "gone", "hue"] : L < 6 ? ["kind", "hue", "gone", "new", "swap"] : ["hue", "flip", "swap", "hue", "new", "flip"], rnd)[0];
            if (K === "swap") {
              if (left < 2) continue;
              const [a, b] = full();
              if (!b) continue;
              [a.b, b.b] = [b.b, a.b];
              a.ch = b.ch = 1;
              left -= 2;
              continue;
            }
            if (K === "new") {
              const s2 = empty()[0];
              if (!s2) continue;
              s2.b = fresh(S.map((q) => q.b));
              s2.g = 1;
              s2.ch = 1;
              left--;
              continue;
            }
            const s = K === "hue" ? full().find((s2) => hues(s2.b.k)) : K === "flip" ? full().find((s2) => FLIP.has(s2.b.k)) : full()[0];
            if (!s) continue;
            if (K === "hue") s.b = { k: s.b.k, c: shuffle(hues(s.b.k).filter((c) => c !== s.b.c), rnd)[0] };
            else if (K === "flip") s.g = -s.f;
            else if (K === "gone") s.b = null;
            else s.b = fresh(S.map((q) => q.b));
            s.ch = 1;
            left--;
          }
        }
        function hide() {
          if (phase !== "look") return;
          phase = "hid";
          emit("spark");
          api.later(1500, () => {
            change();
            emit("found");
            phase = "find";
            t = 0;
            api.hud(api.word("left", need));
          });
        }
        return {
          /* what the look may see */
          size,
          get phase() {
            return phase;
          },
          get rows() {
            return rows;
          },
          get S() {
            return S;
          },
          at,
          cur,
          btn,
          idle: true,
          down(x, y) {
            if (phase === "look") {
              if (inBox(x, y, btn, 10) && t > 0.6) btn.down = 1;
              return;
            }
            if (phase !== "find" || t < 0.5) return;
            const s = S.find((s2) => {
              const [X, Y] = at(s2), h = (Y1 - Y0) / rows;
              return Math.abs(x - X) < (X1 - X0) / cols / 2 && y < Y + 14 && y > Y + 14 - h;
            });
            if (!s || s.ok) return;
            if (s.ch) {
              s.ok = 1;
              const [X, Y] = at(s);
              emit("e3", { X, Y, size });
              const left = S.filter((s2) => s2.ch && !s2.ok).length;
              api.hud(left ? api.word("left", left) : "");
              emit("e4", { need, left });
              if (!left) {
                phase = "end";
                if (!run.mark(true, 1)) api.later(1300, next);
              }
            } else {
              s.bad = 1;
              phase = "end";
              if (!run.mark(false)) api.later(2800, next);
            }
          },
          up(x, y) {
            if (btn.down) {
              btn.down = 0;
              if (inBox(x, y, btn, 16)) hide();
            }
          },
          probe() {
            if (phase === "look") return t > 0.9 ? { tap: [btn.x, btn.y] } : null;
            if (phase !== "find" || t < 0.7) return null;
            const s = S.find((s2) => s2.ch && !s2.ok);
            if (!s) return null;
            const [x, y] = at(s);
            return { tap: [x, y - size() / 2] };
          },
          step(dt) {
            if (!api.paused) t += dt;
            if (phase === "look" && t > look) hide();
            spring(cur, phase === "hid" ? 1 : 0, dt, 60, 13, api.calm);
            if (phase === "look") {
              btn.t = api.word("learntT", Math.max(0, Math.ceil(look - t)));
            }
          }
        };
      }
    };
  }
});

// ../../../tmp/mind-release/games/scene/look-modern.js
var look_modern_exports = {};
__export(look_modern_exports, {
  default: () => look_modern_default
});
import { clamp } from "../../engines/math/1.js";
import { same } from "../../engines/things/1.js";
import { pic, put, button, place } from "../../engines/paint/1/play.js";
import { wood, shade, rr, line, disc, hollow, knob } from "../../engines/paint/1/kit.js";
import { wall, desk } from "../../engines/paint/1/scene.js";
import { thing } from "../../engines/paint/1/things.js";
var curtain, look_modern_default;
var init_look_modern = __esm({
  "../../../tmp/mind-release/games/scene/look-modern.js"() {
    init_rules();
    curtain = (g) => {
      const w = X1 - X0 + 6, h = Y1 - Y0 + 8;
      for (let i = 0; i < 14; i++) {
        const x = -w / 2 + i * w / 14, l = g.createLinearGradient(x, 0, x + w / 14, 0);
        l.addColorStop(0, "#7e2a28");
        l.addColorStop(0.45, "#c04a3c");
        l.addColorStop(1, "#74231f");
        g.fillStyle = l;
        g.fillRect(x, -h / 2, w / 14 + 1, h);
      }
      g.fillStyle = "#e0a63c";
      g.fillRect(-w / 2, h / 2 - 26, w, 10);
      g.beginPath();
      g.rect(-w / 2, h / 2 - 26, w, 10);
      line(g, 1.8);
      g.strokeStyle = "#e0a63c";
      g.lineWidth = 2;
      g.beginPath();
      for (let x = -w / 2; x < w / 2; x += 6) {
        g.moveTo(x, h / 2 - 16);
        g.lineTo(x, h / 2 - 2);
      }
      g.stroke();
      g.beginPath();
      g.rect(-w / 2, -h / 2, w, h);
      line(g, 2.4);
    };
    look_modern_default = (api, W) => {
      const { bits } = api;
      const P = place((g, X) => {
        wall(g, X, 740, "#5f7f6a", { pat: 1 });
        desk(g, X, 728, "#7d4c2e");
        shade(g, 215, 724, 230, 24, 0.6);
        wood(g, 8, 132, 414, 596, "#8a5432", { r: 6, up: true, n: 200 });
        wood(g, 0, 122, 430, 18, "#9a6238", { r: 5, up: false });
        hollow(g, X0 - 4, Y0 - 4, X1 - X0 + 8, Y1 - Y0 + 8, 4, "#5a3826");
        for (const x of [14, 416]) for (const y of [160, 420, 690]) knob(g, x, y, 4);
      }, { lamps: () => [[215, 250, 250, 0.85], [215, 560, 260, 0.7]] });
      return {
        on: {
          e3({ X, Y, size }) {
            bits.add(X, Y - size() / 2, 12, { v: 100, r: 2.8, star: 1, life: 0.8, col: ["#ffe28a", "#fff"] });
          }
        },
        back: (g) => P.back(g),
        draw(g, _, now, dt) {
          const z = W.size();
          const after = W.phase === "find" || W.phase === "end";
          for (let j = 0; j < W.rows; j++) {
            const y = Y0 + (j + 1) * (Y1 - Y0) / W.rows - 14;
            g.fillStyle = "rgba(20,10,6,.35)";
            g.fillRect(X0, y + 12, X1 - X0, 8);
            if (j < W.rows - 1 || 1) g.drawImage(pic("shl", X1 - X0, 16, (g2) => wood(g2, -(X1 - X0) / 2, -7, X1 - X0, 13, "#a8693c", { r: 1, up: false })), X0, y - 1, X1 - X0, 16);
          }
          for (const s of W.S) {
            const v = after ? s.b : s.a, f = after ? s.g : s.f, [x, y] = W.at(s);
            if (v) {
              shade(g, x, y, z * 0.4, 6, 0.5);
              g.save();
              g.translate(x, y - z / 2 + 3);
              g.scale(f || 1, 1);
              thing(g, v, 0, 0, z);
              g.restore();
            }
            if (after && (s.ok || W.phase === "end" && s.ch || s.bad)) {
              rr(g, x - z / 2 - 3, y - z - 3, z + 6, z + 8, 10);
              line(g, 5, s.bad ? "#e2583c" : s.ok ? "#7fd08a" : "#ffcf5c");
              if (W.phase === "end" && s.ch && !s.ok && s.a && (!v || !same(v, s.a))) {
                g.globalAlpha = 0.9;
                disc(g, x + z * 0.34, y - z * 0.86, z * 0.27, z * 0.27, "#fbf0d6", 2);
                thing(g, s.a, x + z * 0.34, y - z * 0.86, z * 0.4);
                g.globalAlpha = 1;
              }
            }
          }
          if (W.cur.v > 4e-3) {
            const h = (Y1 - Y0 + 6) * clamp(W.cur.v, 0, 1.02);
            g.save();
            g.beginPath();
            g.rect(X0 - 3, Y0 - 3, X1 - X0 + 6, h);
            g.clip();
            put(g, pic("crt", X1 - X0 + 6, Y1 - Y0 + 8, curtain), 215, Y0 - 3 + h - (Y1 - Y0 + 8) / 2);
            g.restore();
          }
          P.light(g, now);
          if (W.phase === "look") {
            button(g, W.btn);
          }
          bits.draw(g, dt);
        }
      };
    };
  }
});

// ../../../tmp/mind-release/games/scene/main.js
init_rules();
import { start } from "../../engines/round/1/round.js";

// ../../../tmp/mind-release/games/scene/text.js
var text_default = {
  help: ["تأمل الخزانة: الأغراض وألوانها واتجاهها وأماكنها.", "تنزل الستارة لحظة ثم ترتفع وقد تغيّر شيء.", "المس كل ما تغيّر: لون، أو غرض آخر، أو اتجاه، أو مكان فرغ أو امتلأ.", "لمسة خاطئة واحدة تنهي المحاولة، فتأكد أولًا."],
  learntT: (n) => `حفظتها · ${n}`,
  learnt: "حفظتها",
  changes: (n) => `يتغيّر ${n}`,
  two: "شيئان",
  three: "3 أشياء",
  changesOne: "يتغيّر شيء",
  left: (n) => `بقي ${n}`
};

// ../../../tmp/mind-release/games/scene/sound.js
var sound_default = {
  spark(snd) {
    snd.air(1600, 400, 0.5, 0, 0.25);
  },
  found(snd) {
    snd.air(500, 1700, 0.5, 0, 0.22);
  },
  e4(snd, { need, left }) {
    snd.chime(need - left);
  }
};

// ../../../tmp/mind-release/games/scene/main.js
start({ rules: rules_default, text: text_default, sound: sound_default, looks: { modern: () => Promise.resolve().then(() => (init_look_modern(), look_modern_exports)) } });
