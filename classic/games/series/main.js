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

// ../../../tmp/mind-release/games/series/look-modern.js
var look_modern_exports = {};
__export(look_modern_exports, {
  default: () => look_modern_default
});
import { ease, clamp, TAU } from "../../engines/math/1.js";
import { put, pic, lifted, place, PAINTS } from "../../engines/paint/1/play.js";
import { line, disc, rr, wash, shade, wood } from "../../engines/paint/1/kit.js";
import { top as table } from "../../engines/paint/1/scene.js";
import { at } from "../../engines/paint/1/clutter.js";
import { thing } from "../../engines/paint/1/things.js";
var bead, bowlPic, look_modern_default;
var init_look_modern = __esm({
  "../../../tmp/mind-release/games/series/look-modern.js"() {
    bead = (g, b, s = 1) => {
      const c = PAINTS[b.c];
      g.save();
      g.scale(s, s);
      g.beginPath();
      if (b.f === 0) g.arc(0, 0, 17, 0, 7);
      else if (b.f === 1) g.roundRect(-15, -15, 30, 30, 5);
      else if (b.f === 2) {
        g.moveTo(-19, 0);
        g.quadraticCurveTo(0, -21, 19, 0);
        g.quadraticCurveTo(0, 21, -19, 0);
      } else for (let i = 0; i < 16; i++) {
        const q = i % 2 ? 14 : 19, a = i * TAU / 16;
        g.lineTo(Math.cos(a) * q, Math.sin(a) * q);
      }
      g.closePath();
      g.fillStyle = wash(g, c, -18, -18, 36, 36, 1.1);
      g.fill();
      line(g, 2.3);
      g.beginPath();
      g.ellipse(-6, -7, 5, 3, -0.6, 0, 7);
      g.fillStyle = "rgba(255,255,245,.75)";
      g.fill();
      if (b.b) {
        g.save();
        g.beginPath();
        g.arc(0, 0, 13, 0, 7);
        g.clip();
        g.fillStyle = "#fbf0d6";
        g.fillRect(-20, -4, 40, 8);
        g.restore();
      }
      g.beginPath();
      g.ellipse(-16, 0, 2.4, 4, 0, 0, 7);
      g.ellipse(16, 0, 2.4, 4, 0, 0, 7);
      g.fillStyle = "#3a281e";
      g.fill();
      g.restore();
    };
    bowlPic = (g) => {
      shade(g, 2, 38, 54, 11, 0.55);
      g.beginPath();
      g.ellipse(0, -8, 50, 26, 0, 0, 7);
      g.fillStyle = wash(g, "#d8b98a", -50, -34, 100, 52);
      g.fill();
      line(g, 2.6);
      g.beginPath();
      g.moveTo(-50, -6);
      g.bezierCurveTo(-46, 30, -24, 42, 0, 42);
      g.bezierCurveTo(24, 42, 46, 30, 50, -6);
      g.bezierCurveTo(40, 24, -40, 24, -50, -6);
      g.fillStyle = wash(g, "#3f78a8", -50, -8, 100, 50);
      g.fill();
      line(g, 2.6);
      g.beginPath();
      for (let i = -3; i < 4; i++) {
        g.moveTo(i * 12 - 5, 27 - i * i * 1.2);
        g.lineTo(i * 12, 20 - i * i * 1.3);
        g.lineTo(i * 12 + 5, 27 - i * i * 1.2);
      }
      line(g, 1.8, "#f3e2bd");
      g.beginPath();
      g.ellipse(0, -8, 42, 21, 0, 0, 7);
      g.fillStyle = "#4a2f22";
      g.fill();
      line(g, 1.8);
    };
    look_modern_default = (api, W) => {
      const { bits } = api;
      const P = place((g, X) => {
        table(g, X, "#7e4b30");
        rr(g, 12, 146, 406, 322, 16);
        g.fillStyle = "rgba(20,10,8,.35)";
        g.fill();
        rr(g, 10, 140, 410, 322, 16);
        g.fillStyle = wash(g, "#2f5f6a", 10, 140, 410, 322, 0.7);
        g.fill();
        line(g, 2.8);
        rr(g, 19, 149, 392, 304, 11);
        g.setLineDash([7, 6]);
        line(g, 2.2, "rgba(236,197,114,.8)");
        g.setLineDash([]);
      }, {
        lamps: () => [[215, 300, 290, 0.95], [215, 700, 270, 0.8]],
        dress(g, X) {
          thing(g, { k: "ring", c: "blue" }, 34, 874, 44, -0.3);
          at(g, 392, 866, 0.8, (g2) => {
            shade(g2, 4, 10, 26, 12, 0.5);
            wood(g2, -20, -26, 40, 9, "#b5703c", { r: 3, up: false });
            rr(g2, -14, -18, 28, 26, 3);
            g2.fillStyle = wash(g2, "#c8452e", -14, -18, 28, 26);
            g2.fill();
            line(g2, 2);
            for (let i = 0; i < 6; i++) {
              g2.beginPath();
              g2.moveTo(-14, -14 + i * 4);
              g2.lineTo(14, -16 + i * 4);
              line(g2, 1, "rgba(40,10,6,.5)");
            }
            wood(g2, -20, 7, 40, 9, "#b5703c", { r: 3, up: false });
          });
        }
      });
      const bpic = (b) => pic(`be${b.c}${b.f}${b.b || 0}`, 44, 44, (g) => bead(g, b));
      return {
        on: {
          spark({ at: at2, n, miss, i }) {
            bits.add(...at2(n - miss + i), 7, { v: 100, r: 2.8, star: 1, life: 0.9, col: ["#ffe28a", "#fff"] });
          }
        },
        back: (g) => P.back(g),
        draw(g, _, now, dt) {
          g.beginPath();
          for (let i = 0; i < W.n; i++) {
            const [x, y] = W.at(i);
            if (!i) g.moveTo(x + 40, y - 6);
            const [px, py] = i ? W.at(i - 1) : [x + 40, y];
            if (i % 8 === 0 && i) {
              const s = i / 8 % 2 ? -1 : 1;
              g.bezierCurveTo(px + s * 34, py + 16, x + s * 34, y - 16, x, y);
            } else g.quadraticCurveTo((x + px) / 2, (y + py) / 2 + 4, x, y);
          }
          line(g, 5);
          line(g, 2.6, "#e4cf9c");
          {
            const [x, y] = W.at(0);
            disc(g, x + 36, y - 5, 5, 5, "#d9a441", 1.8);
          }
          for (let i = 0; i < W.n; i++) {
            const [x, y] = W.at(i), k = i - (W.n - W.miss), e = api.calm ? 1 : ease(clamp(W.t * 9 - i * 0.3, 0, 1));
            if (k < 0) {
              put(g, bpic(W.S[i]), x, y, e, (1 - e) * 2);
              continue;
            }
            const b = W.put2[k], bad = W.phase === "end" && !W.eq(b, W.S[i]);
            if (b) {
              const q = bad && (now / 800 | 0) % 2 ? W.S[i] : b;
              put(g, bpic(q), x, y, 1.04);
              if (W.phase === "end") {
                g.beginPath();
                g.arc(x, y, 24, 0, 7);
                line(g, 4, bad ? q === b ? "#e2583c" : "#7fd08a" : "#7fd08a");
              }
            } else {
              g.beginPath();
              g.arc(x, y, 19, 0, 7);
              g.fillStyle = W.over === k ? "rgba(255,226,130,.6)" : "rgba(16,34,42,.65)";
              g.fill();
              g.setLineDash([5, 5]);
              line(g, 2.4, "#ffe28a");
              g.setLineDash([]);
            }
          }
          W.bowls.forEach((b, i) => {
            const [x, y] = W.bp(i);
            put(g, pic("bowl", 116, 104, bowlPic), x, y);
            g.save();
            g.beginPath();
            g.ellipse(x, y - 8, 41, 20, 0, 0, 7);
            g.clip();
            for (const [a, c, r] of [[-20, 2, 0.4], [20, 3, -0.3], [0, 7, 0], [-9, -10, 0.2], [12, -9, -0.5]]) put(g, bpic(b), x + a, y - 8 + c, 0.92, r);
            g.restore();
            put(g, bpic(b), x, y - 12, 1.05);
          });
          P.light(g, now);
          if (W.hand) {
            lifted(g, W.hand, () => put(g, bpic(W.hand.b), W.hand.x, W.hand.y, 1.4, W.hand.r), 0.8);
          }
          bits.draw(g, dt);
        }
      };
    };
  }
});

// ../../../tmp/mind-release/games/series/main.js
import { start } from "../../engines/round/1/round.js";

// ../../../tmp/mind-release/games/series/rules.js
import { trail, shuffle } from "../../engines/math/1.js";
var PATH = Array.from({ length: 3 }, (_, r) => r).flatMap((r) => Array.from({ length: 8 }, (_, k) => {
  const q = r % 2 ? 7 - k : k;
  return [385 - q * 48.5, 204 + r * 92 + Math.sin(q * 0.9 + r) * 9];
}));
var rules_default = {
  id: "series",
  mode: "run",
  max: 24,
  run: { rounds: 9 },
  sayY: 380,
  create(_, api) {
    const { run, rnd, emit } = api;
    let S, n, miss, put2, bowls, hand = null, over = -1, phase, t = 0, wrong = -1;
    const eq = (a, b) => a.c === b.c && a.f === b.f && !!a.b === !!b.b;
    function next() {
      const L = run.lv + 2;
      let f;
      const cols = shuffle([0, 1, 2, 3, 4, 5], rnd), fs = shuffle([0, 1, 2, 3], rnd), cyc = (a, k) => (i) => a[i % k];
      const kinds = L < 3 ? ["ab", "abc"] : L < 6 ? ["aab", "two", "abc"] : L < 10 ? ["two", "grow", "mirror", "aabb"] : L < 15 ? ["two2", "grow", "mirror", "skip"] : ["three", "grow2", "skip", "two2"];
      const K = shuffle(kinds, rnd)[0];
      if (K === "ab") {
        const p = shuffle([[0, 1], [0, 1, 1]], rnd)[0];
        f = (i) => ({ c: cols[p[i % p.length]], f: fs[0] });
      } else if (K === "abc") f = (i) => ({ c: cols[i % 3], f: fs[L > 2 ? i % 3 : 0] });
      else if (K === "aab") {
        const p = shuffle([[0, 0, 1], [0, 1, 1, 2], [0, 0, 1, 2]], rnd)[0];
        f = (i) => ({ c: cols[p[i % p.length]], f: fs[0] });
      } else if (K === "aabb") {
        const p = shuffle([[0, 0, 1, 1, 2], [0, 1, 0, 2], [0, 1, 1, 2, 2]], rnd)[0], q = [0, 0, 1];
        f = (i) => ({ c: cols[p[i % p.length]], f: fs[q[i % 3]] });
      } else if (K === "two") f = (i) => ({ c: cols[i % 3], f: fs[i % 2] });
      else if (K === "two2") {
        const a = shuffle([[0, 0, 1], [0, 1, 2], [0, 1, 1]], rnd)[0], b = [0, 1, 1, 2];
        f = (i) => ({ c: cols[b[i % 4]], f: fs[a[i % 3]] });
      } else if (K === "three") {
        const a = shuffle([[0, 1, 2], [0, 0, 1]], rnd)[0];
        f = (i) => ({ c: cols[[0, 1, 1, 2][i % 4]], f: fs[a[i % 3]], b: i % 5 === 4 || i % 5 === 1 ? 1 : 0 });
      } else if (K === "grow" || K === "grow2") {
        const seq = [];
        for (let k = 1; seq.length < 30; k++) {
          for (let j = 0; j < k; j++) seq.push({ c: cols[0], f: K === "grow2" ? fs[k % 2] : fs[0] });
          seq.push({ c: cols[1], f: fs[1] });
        }
        f = (i) => seq[i];
      } else if (K === "mirror") {
        const p = [0, 1, 2, 3, 2, 1];
        f = (i) => ({ c: cols[p[i % 6]], f: fs[L > 7 ? i % 2 : 0] });
      } else {
        f = (i) => i % 2 ? { c: cols[(i >> 1) % 3], f: fs[0] } : { c: cols[3 + (i >> 1) % 2], f: fs[1] };
      }
      n = L < 3 ? 12 : L < 6 ? 16 : L < 10 ? 20 : 24;
      miss = Math.min(4, 2 + (L > 5) + (L > 13));
      S = Array.from({ length: n }, (_2, i) => f(i));
      put2 = Array(miss).fill(null);
      const uniq = [];
      for (const b of S.slice(-miss)) if (!uniq.some((u) => eq(u, b))) uniq.push(b);
      const pool = [];
      for (const b of S) if (![...uniq, ...pool].some((u) => eq(u, b))) pool.push(b);
      const all = [...uniq, ...shuffle(pool, rnd)];
      for (let k = 0; all.length < 6 && k < 80; k++) {
        const a = S[rnd() * n | 0], c = S[rnd() * n | 0], b = { c: a.c, f: k > 40 ? rnd() * 4 | 0 : c.f, b: a.b };
        if (!all.some((u) => eq(u, b))) all.push(b);
      }
      bowls = shuffle(all.slice(0, Math.min(8, Math.max(6, uniq.length))), rnd);
      phase = "ask";
      t = 0;
      wrong = -1;
      api.wake();
    }
    next();
    const off = () => 24 - n, at2 = (i) => PATH[i], bp = (i) => {
      const m = bowls.length, per = Math.ceil(m / 2), r = i / per | 0, c = r ? m - per : per;
      return [215 + ((c - 1) / 2 - (r ? i - per : i)) * (400 / per), 570 + r * 134];
    };
    function drop(k, b) {
      put2[k] = b;
      emit("thread");
      api.buzz(6);
      if (put2.every(Boolean)) {
        const ok = put2.every((b2, i) => eq(b2, S[n - miss + i]));
        phase = "end";
        wrong = ok ? -1 : put2.findIndex((b2, i) => !eq(b2, S[n - miss + i]));
        if (ok) for (let i = 0; i < miss; i++) emit("spark", { at: at2, n, miss, i });
        api.later(260, () => {
          if (!run.mark(ok)) api.later(ok ? 1200 : 3e3, next);
        });
      }
    }
    return {
      /* what the look may see */
      get n() {
        return n;
      },
      at: at2,
      get miss() {
        return miss;
      },
      get t() {
        return t;
      },
      get S() {
        return S;
      },
      get put2() {
        return put2;
      },
      get phase() {
        return phase;
      },
      eq,
      get over() {
        return over;
      },
      get bowls() {
        return bowls;
      },
      bp,
      get hand() {
        return hand;
      },
      idle: true,
      down(x, y) {
        if (phase !== "ask") return;
        const k = put2.findIndex((b, i2) => {
          const p = at2(n - miss + i2);
          return b && Math.hypot(x - p[0], y - p[1]) < 26;
        });
        if (k >= 0) {
          hand = { b: put2[k], x, y, tx: x, ty: y - 30 };
          put2[k] = null;
          return;
        }
        const i = bowls.findIndex((_2, i2) => {
          const [X, Y] = bp(i2);
          return Math.hypot(x - X, y - Y) < 58;
        });
        if (i >= 0) {
          hand = { b: bowls[i], x: bp(i)[0], y: bp(i)[1] - 8, tx: x, ty: y - 30, sx: x, sy: y };
          emit("take");
        }
      },
      move(x, y) {
        if (!hand) return;
        hand.tx = x;
        hand.ty = y - 30;
        over = -1;
        let m = 52;
        put2.forEach((b, i) => {
          if (b) return;
          const [X, Y] = at2(n - miss + i), d = Math.hypot(hand.tx - X, hand.ty - Y);
          if (d < m) {
            m = d;
            over = i;
          }
        });
      },
      up(x, y) {
        if (!hand) return;
        const h = hand;
        hand = null;
        if (over >= 0) drop(over, h.b);
        else if (h.sx !== void 0 && Math.hypot(x - h.sx, y - h.sy) < 12) {
          const k = put2.indexOf(null);
          if (k >= 0) drop(k, h.b);
        }
        over = -1;
      },
      probe() {
        if (phase !== "ask" || hand) return null;
        const k = put2.indexOf(null), i = bowls.findIndex((b) => eq(b, S[n - miss + k])), [X, Y] = at2(n - miss + k);
        return { drag: [bp(i), [X, Y + 30]], n: 7, hold: 60, rest: 60 };
      },
      step(dt) {
        t += dt;
        if (hand) {
          trail(hand, dt, 20, api.calm);
        }
      }
    };
  }
};

// ../../../tmp/mind-release/games/series/text.js
var text_default = {
  help: ["العقد يبدأ من أعلى اليمين ويلتف سطرًا بعد سطر.", "اكتشف القاعدة: قد يكون للون نمط، وللشكل نمط آخر بطول مختلف.", "اسحب الخرزات من الأوعية إلى الأماكن الفارغة بالترتيب.", "مع التقدم تكبر المجموعات وتتداخل الأنماط."]
};

// ../../../tmp/mind-release/games/series/sound.js
var sound_default = {
  thread(snd) {
    snd.wood(0.6);
    snd.tone(900, 700, 0.06, 0, "triangle", 0.14);
  },
  take(snd) {
    snd.tone(500, 640, 0.05, 0, "triangle", 0.12);
  }
};

// ../../../tmp/mind-release/games/series/main.js
start({ rules: rules_default, text: text_default, sound: sound_default, looks: { modern: () => Promise.resolve().then(() => (init_look_modern(), look_modern_exports)) } });
