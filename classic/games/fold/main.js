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

// ../../../tmp/mind-release/games/fold/rules.js
import { shuffle, inBox } from "../../engines/math/1.js";
var B, EPS, area, inside, cut, mir, Q, rules_default;
var init_rules = __esm({
  "../../../tmp/mind-release/games/fold/rules.js"() {
    B = [215, 600, 56];
    EPS = 1e-6;
    area = (p) => Math.abs(p.reduce((a, [x, y], i) => {
      const [u, v] = p[(i + 1) % p.length];
      return a + x * v - u * y;
    }, 0)) / 2;
    inside = (p, x, y, m) => {
      let s = 0;
      for (let i = 0; i < p.length; i++) {
        const [a, b] = p[i], [c, d] = p[(i + 1) % p.length], l = Math.hypot(c - a, d - b) || 1, k = ((c - a) * (y - b) - (d - b) * (x - a)) / l;
        if (Math.abs(k) < m) return false;
        if (!s) s = Math.sign(k);
        else if (Math.sign(k) !== s) return false;
      }
      return true;
    };
    cut = (p, n, c, side) => {
      const o = [], f = ([x, y]) => (x * n[0] + y * n[1] - c) * side;
      for (let i = 0; i < p.length; i++) {
        const a = p[i], b = p[(i + 1) % p.length], fa = f(a), fb = f(b);
        if (fa >= -EPS) o.push(a);
        if (fa > EPS && fb < -EPS || fa < -EPS && fb > EPS) {
          const t = fa / (fa - fb);
          o.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
        }
      }
      return o;
    };
    mir = ([x, y], n, c, k = 2) => {
      const d = x * n[0] + y * n[1] - c;
      return [x - k * d * n[0], y - k * d * n[1]];
    };
    Q = Math.SQRT1_2;
    rules_default = {
      id: "fold",
      mode: "run",
      max: 22,
      run: { rounds: 8 },
      sayY: 372,
      create(_, api) {
        const { run, rnd, emit } = api;
        let F, layersAt, holes, want, pk, phase, t, i, btn = { x: 215, y: 790, w: 180, h: 54, t: api.word("open") }, good, play = 0;
        const base = () => [{ p: [[-2, -2], [2, -2], [2, 2], [-2, 2]], inv: [], up: 1 }];
        const fold = (L, f) => {
          const stay = [], mv = [];
          for (const l of L) {
            const a = cut(l.p, f.n, f.c, -1), b = cut(l.p, f.n, f.c, 1);
            if (a.length > 2 && area(a) > 0.01) stay.push({ ...l, p: a });
            if (b.length > 2 && area(b) > 0.01) mv.push({ ...l, p: b, mv: 1 });
          }
          return { stay, mv, done: [...stay, ...mv.slice().reverse().map((l) => ({ p: l.p.map((q) => mir(q, f.n, f.c)), inv: [f, ...l.inv], up: 1 - l.up }))] };
        };
        const back = (l, q) => l.inv.reduce((p, f) => mir(p, f.n, f.c), q);
        function next() {
          const L = run.lv, nf = Math.min(4, 1 + (L > 1) + (L > 5) + (L > 11)), nh = Math.min(3, 1 + (L > 3) + (L > 8)), diag = L > 2;
          for (let g = 0; g < 900; g++) {
            F = [];
            let S = base();
            layersAt = [S];
            for (let k = 0; k < nf; k++) {
              const T = S.reduce((a, l) => a + area(l.p), 0), opts = [];
              for (const [n, cs] of [[[1, 0], [-1, 0, 1]], [[-1, 0], [-1, 0, 1]], [[0, 1], [-1, 0, 1]], [[0, -1], [-1, 0, 1]], ...diag ? [[[Q, Q], [0, -1, 1, 2, -2]], [[-Q, Q], [0, -1, 1, 2, -2]], [[Q, -Q], [0, -1, 1, 2, -2]], [[-Q, -Q], [0, 1, -1, 2, -2]]] : []]) for (const c of cs) {
                const f2 = { n, c: n[0] && n[1] ? c * Q : c }, r = fold(S, f2), m = r.mv.reduce((a, l) => a + area(l.p), 0);
                if (m > T * 0.2 && m < T * 0.56) opts.push(f2);
              }
              if (!opts.length) break;
              const d = opts.filter((f2) => f2.n[0] && f2.n[1]), f = d.length && rnd() < 0.5 ? shuffle(d, rnd)[0] : shuffle(opts, rnd)[0];
              F.push(f);
              S = fold(S, f).done;
              layersAt.push(S);
            }
            if (F.length < nf) continue;
            const pts = [];
            for (const x of [-1.5, -0.5, 0.5, 1.5]) for (const y of [-1.5, -0.5, 0.5, 1.5]) {
              const H = S.filter((l) => inside(l.p, x, y, 0.3));
              if (H.length && S.every((l) => !area(l.p) || inside(l.p, x, y, 0.3) || !inside(l.p, x, y, 0))) pts.push([x, y, H.length]);
            }
            const good2 = pts.filter((p) => p[2] > 1);
            if (good2.length < nh) continue;
            holes = shuffle(good2, rnd).slice(0, nh);
            want = new Set(holes.flatMap(([x, y]) => S.filter((l) => inside(l.p, x, y, 0.3)).map((l) => back(l, [x, y]).map((v) => Math.round(v * 2) / 2).join())));
            if (want.size < 2 || want.size > 12 || [...want].some((k) => k.split(",").some((v) => Math.abs(v) !== 0.5 && Math.abs(v) !== 1.5))) continue;
            break;
          }
          pk = /* @__PURE__ */ new Set();
          phase = "show";
          t = -0.5;
          i = 0;
          play = 0;
          api.wake();
        }
        next();
        const total = () => F.length * 1.05 + 0.5 + holes.length * 0.3, at2 = (k) => {
          const [x, y] = k.split(",").map(Number);
          return [B[0] + x * B[2], B[1] + y * B[2]];
        };
        function open() {
          phase = "open";
          t = 0;
          good = pk.size === want.size && [...pk].every((k) => want.has(k));
          emit("unfold");
          api.later(F.length * 420 + 300, () => {
            phase = "end";
            if (good) for (const k of want) emit("spark", { at: at2, k });
            if (!run.mark(good)) api.later(good ? 1300 : 3e3, next);
          });
        }
        let lastK = -1, lastH = 0;
        return {
          /* what the look may see */
          get phase() {
            return phase;
          },
          get play() {
            return play;
          },
          get t() {
            return t;
          },
          get F() {
            return F;
          },
          fold,
          get layersAt() {
            return layersAt;
          },
          get pk() {
            return pk;
          },
          get want() {
            return want;
          },
          at: at2,
          btn,
          get holes() {
            return holes;
          },
          idle: true,
          down(x, y) {
            if (inBox(x, y, btn)) {
              btn.down = 1;
              return;
            }
            if (phase === "ask") {
              const a = Math.floor((x - B[0]) / B[2] + 2) - 1.5, b = Math.floor((y - B[1]) / B[2] + 2) - 1.5;
              if (Math.abs(a) < 2 && Math.abs(b) < 2) {
                const k = a + "," + b;
                pk.has(k) ? pk.delete(k) : pk.add(k);
                emit("tap");
                api.buzz(5);
                return;
              }
            }
            if (y < 440 && y > 126 && phase === "ask") {
              play = 1;
              t = -0.2;
              lastK = -1;
              lastH = 0;
            }
          },
          up(x, y) {
            if (btn.down) {
              btn.down = 0;
              if (inBox(x, y, btn, 14) && phase === "ask" && pk.size) open();
            }
          },
          probe() {
            if (phase !== "ask") return null;
            const k = [...want].find((k2) => !pk.has(k2));
            return k ? { tap: at2(k), rest: 30 } : { tap: [btn.x, btn.y] };
          },
          step(dt) {
            if (!api.paused) t += dt;
            const T = phase === "show" || play ? t : phase === "open" || phase === "end" ? 99 : 99;
            if (phase === "show" || play) {
              const k = Math.floor(T / 1.05);
              if (T > 0 && k !== lastK && k < F.length) {
                lastK = k;
                emit("crease");
              }
              const h = holes.filter((_2, j) => T - F.length * 1.05 - 0.35 - j * 0.3 > 0.2).length;
              if (h > lastH) {
                lastH = h;
                emit("punch");
              }
              if (T > total() + 0.4) {
                if (phase === "show") {
                  phase = "ask";
                  api.hud("");
                }
                play = 0;
                lastK = -1;
                lastH = 0;
              }
            }
            btn.on = phase === "ask" && pk.size > 0;
          }
        };
      }
    };
  }
});

// ../../../tmp/mind-release/games/fold/look-modern.js
var look_modern_exports = {};
__export(look_modern_exports, {
  default: () => look_modern_default
});
import { ease, clamp } from "../../engines/math/1.js";
import { put, pic, tick, button, place } from "../../engines/paint/1/play.js";
import { shade, rr, wash, paper, line, disc, wood, box, poly, knob } from "../../engines/paint/1/kit.js";
import { top as table } from "../../engines/paint/1/scene.js";
import { pencil, at } from "../../engines/paint/1/clutter.js";
var A, look_modern_default;
var init_look_modern = __esm({
  "../../../tmp/mind-release/games/fold/look-modern.js"() {
    init_rules();
    A = [215, 282, 54];
    look_modern_default = (api, W) => {
      const { bits } = api;
      const P = place((g, X) => {
        table(g, X, "#7e4b30");
        rr(g, 22, 126, 386, 316, 10);
        g.fillStyle = wash(g, "#2f6a66", 22, 126, 386, 316, 0.6);
        g.fill();
        line(g, 2.6);
        g.strokeStyle = "rgba(235,250,235,.22)";
        g.lineWidth = 1.2;
        g.beginPath();
        for (let x = 44; x < 400; x += 22) {
          g.moveTo(x, 136);
          g.lineTo(x, 432);
        }
        for (let y = 148; y < 432; y += 22) {
          g.moveTo(32, y);
          g.lineTo(398, y);
        }
        g.stroke();
      }, {
        lamps: () => [[215, 282, 250, 0.85], [215, 600, 270, 0.8]],
        dress(g, X) {
          for (const [x, y, a, c] of [[70, 842, 0.12, "#c8452e"], [92, 862, -0.06, "#2f7f80"]]) pencil(g, x, y, 92, a, c);
          at(g, 372, 846, 1, (g2) => {
            shade(g2, 4, 8, 30, 16, 0.4);
            for (const s of [-1, 1]) {
              g2.beginPath();
              g2.ellipse(18, s * 11, 11, 8, s * 0.5, 0, 7);
              line(g2, 7);
              line(g2, 4.4, "#c8452e");
              poly(g2, [[8, s * 5], [-36, -s * 9], [-34, -s * 5], [4, s * 9]], "#b8c2c4", 1.6);
            }
            knob(g2, 0, 0, 3);
          }, -0.3);
        }
      });
      const sheetP = (g, L, U, X, Y, o = {}) => {
        for (const l of L) {
          g.beginPath();
          l.p.forEach(([x, y], k) => k ? g.lineTo(X + x * U, Y + y * U) : g.moveTo(X + x * U, Y + y * U));
          g.closePath();
          g.save();
          g.shadowColor = "rgba(20,12,8,.35)";
          g.shadowBlur = 6;
          g.shadowOffsetY = 3;
          g.fillStyle = l.up ? "#f7ecd2" : "#d98a5a";
          g.fill();
          g.restore();
          line(g, 2.2);
        }
      };
      const hole = (g, x, y, r = 10) => {
        disc(g, x, y, r, r, "#1f4a48", 2.2);
        g.beginPath();
        g.arc(x, y, r - 2, Math.PI * 1.1, Math.PI * 1.9);
        line(g, 2, "rgba(0,0,0,.5)");
      };
      function draw1(g, T) {
        const k = Math.floor(T / 1.05), u = clamp((T - k * 1.05) / 0.75, 0, 1);
        if (T < 0) return sheetP(g, W.layersAt[0], A[2], A[0], A[1]);
        if (k < W.F.length) {
          const f = W.F[k], r = W.fold(W.layersAt[k], f), e = ease(u);
          sheetP(g, r.stay, A[2], A[0], A[1]);
          const L = (e < 0.5 ? r.mv : r.mv.slice().reverse()).map((l) => ({ p: l.p.map((q) => {
            const m = mir(q, f.n, f.c, 2 * e), h = Math.sin(e * Math.PI) * 0.34;
            return [m[0], m[1] - h * Math.min(1, Math.abs(q[0] * f.n[0] + q[1] * f.n[1] - f.c) / 2)];
          }), up: e < 0.5 ? l.up : 1 - l.up }));
          sheetP(g, L, A[2], A[0], A[1]);
          return;
        }
        sheetP(g, W.layersAt[W.F.length], A[2], A[0], A[1]);
        W.holes.forEach(([x, y], j) => {
          const q = (T - W.F.length * 1.05 - 0.35 - j * 0.3) / 0.22, X = A[0] + x * A[2], Y = A[1] + y * A[2];
          if (q >= 1) hole(g, X, Y);
          if (q > -1 && q < 2.4) {
            const d = q < 1 ? (1 - q) * 46 : (q - 1) * 60;
            g.globalAlpha = clamp(q < 1 ? q + 1 : 2.4 - q, 0, 1);
            wood(g, X - 5, Y - 64 - d, 10, 44, "#a87443", { r: 4 });
            box(g, X - 4, Y - 24 - d, 8, 24, 1, "#c9d2d4", 1.8);
            g.globalAlpha = 1;
          }
        });
      }
      return {
        on: {
          spark({ at: at2, k }) {
            bits.add(...at2(k), 5, { v: 90, r: 2.6, star: 1, life: 0.8, col: ["#ffe28a", "#fff"] });
          }
        },
        back: (g) => P.back(g),
        draw(g, _, now, dt) {
          shade(g, A[0], A[1] + 96, 130, 20, 0.2);
          const T = W.phase === "show" || W.play ? W.t : W.phase === "open" || W.phase === "end" ? 99 : 99;
          draw1(g, T);
          const U = B[2];
          put(g, pic("fa", U * 4 + 20, U * 4 + 22, (g2) => {
            rr(g2, -U * 2 + 3, -U * 2 + 6, U * 4, U * 4, 3);
            g2.fillStyle = "rgba(20,12,8,.4)";
            g2.fill();
            g2.beginPath();
            g2.rect(-U * 2, -U * 2, U * 4, U * 4);
            g2.fillStyle = wash(g2, "#f7ecd2", -U * 2, -U * 2, U * 4, U * 4, 0.4);
            g2.fill();
            paper(g2, -U * 2, -U * 2, U * 4, U * 4, 0.5);
            line(g2, 2.4);
            g2.setLineDash([4, 6]);
            g2.beginPath();
            for (let k = -1; k < 2; k++) {
              g2.moveTo(k * U, -U * 2);
              g2.lineTo(k * U, U * 2);
              g2.moveTo(-U * 2, k * U);
              g2.lineTo(U * 2, k * U);
            }
            line(g2, 1.2, "rgba(120,90,60,.4)");
            g2.setLineDash([]);
          }), B[0], B[1], 1, 0, W.phase === "show" ? 0.55 : 1);
          if (W.phase === "open") {
            const T2 = W.t / 0.42, k = W.F.length - 1 - Math.floor(T2);
            g.save();
            if (k >= 0) {
              const f = W.F[k], r = W.fold(W.layersAt[k], f), e = 1 - ease(T2 % 1);
              const M = r.mv.map((l) => ({ p: l.p.map((q) => mir(q, f.n, f.c, 2 * e)), up: e < 0.5 ? l.up : 1 - l.up }));
              sheetP(g, r.stay, U, B[0], B[1]);
              sheetP(g, M, U, B[0], B[1]);
            }
            g.restore();
          }
          if (W.phase === "ask" || W.phase === "end") for (const k of /* @__PURE__ */ new Set([...W.pk, ...W.phase === "end" ? W.want : []])) {
            const [x, y] = W.at(k), w = W.want.has(k), p = W.pk.has(k);
            if (W.phase === "end") {
              if (w) hole(g, x, y, 13);
              if (p !== w) {
                g.beginPath();
                g.arc(x, y, 21, 0, 7);
                line(g, 4, w ? "#ffb02e" : "#e2583c");
                if (!w) tick(g, x, y, 9, false);
              } else {
                g.beginPath();
                g.arc(x, y, 21, 0, 7);
                line(g, 4, "#5fb86a");
              }
            } else hole(g, x, y, 13);
          }
          P.light(g, now);
          if (W.phase !== "show") button(g, W.btn);
          bits.draw(g, dt);
        }
      };
    };
  }
});

// ../../../tmp/mind-release/games/fold/main.js
init_rules();
import { start } from "../../engines/round/1/round.js";

// ../../../tmp/mind-release/games/fold/text.js
var text_default = {
  help: ["شاهد الورقة وهي تُطوى ثم تُثقب.", "المس في الورقة السفلى كل موضع تتوقع فيه ثقبًا بعد الفتح، ثم اضغط «افتح».", "كل طبقة يمر منها المثقاب تترك ثقبًا، والثقب ينعكس حول خط الطي.", "المس الورقة العليا لتعيد مشاهدة الطي."],
  open: "افتح"
};

// ../../../tmp/mind-release/games/fold/sound.js
var sound_default = {
  crease(snd) {
    snd.air(1500, 700, 0.4, 0.1, 0.16);
  },
  punch(snd) {
    snd.wood(0.9);
    snd.tone(900, 500, 0.05, 0, "square", 0.05);
  },
  unfold(snd) {
    snd.air(600, 1600, 0.5, 0, 0.2);
  },
  tap(snd) {
    snd.tap();
  }
};

// ../../../tmp/mind-release/games/fold/main.js
start({ rules: rules_default, text: text_default, sound: sound_default, looks: { modern: () => Promise.resolve().then(() => (init_look_modern(), look_modern_exports)) } });
