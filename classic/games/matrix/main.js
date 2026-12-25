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

// games/matrix/rules.js
import { shuffle, inBox } from "../../engines/math/1.js";
var T, C, twoWays, rules_default;
var init_rules = __esm({
  "games/matrix/rules.js"() {
    T = 104;
    C = [215, 306];
    twoWays = (v) => {
      const a = new Set(v.slice(0, 3));
      return a.size === 3 && v.slice(3, 6).every((q) => a.has(q)) && new Set(v.slice(3, 6)).size === 3 && a.has(v[6]) && a.has(v[7]) && v[6] !== v[7] && (!a.has(v[8]) || v[8] === v[6] || v[8] === v[7]);
    };
    rules_default = {
      id: "matrix",
      mode: "run",
      max: 24,
      run: { rounds: 8 },
      sayY: 420,
      create(_, api) {
        const { run, rnd, emit } = api;
        const ATT = { shape: [api.word("shape"), 4], color: [api.word("colour"), 4], count: [api.word("count"), 4], turn: [api.word("turn"), 4], bg: [api.word("ground"), 4], ring: [api.word("frame"), 3] };
        let G, use, mine, phase, pop = {}, btn = { x: 215, y: 806, w: 190, h: 56, t: api.word("fix") }, ok = 0, why = "", dials;
        function next() {
          const L = run.lv + 1, n = Math.min(5, 2 + (L > 3) + (L > 7) + (L > 13)), pool = L < 3 ? ["shape", "color", "count"] : L < 7 ? ["shape", "color", "count", "turn"] : ["shape", "color", "count", "turn", "bg", "ring"];
          use = shuffle(pool, rnd).slice(0, n);
          if (use.includes("turn") && use.includes("shape") && 0) use = use;
          do {
            const base = { shape: rnd() * 3 | 0, color: rnd() * 4 | 0, count: 0, turn: 0, bg: 0, ring: 0 };
            const R = {};
            for (const a of use) {
              const m = ATT[a][1], kinds = L < 2 ? ["step", "row"] : L < 6 ? ["step", "latin", "row"] : ["step", "latin", "latin", "back", "sum"];
              let k = shuffle(kinds, rnd)[0];
              if (k === "sum" && a !== "count") k = "latin";
              if (a === use[0] && k === "row") k = "latin";
              const s = rnd() * m | 0, p = shuffle([...Array(m).keys()], rnd).slice(0, 3), d = rnd() < 0.5 ? 1 : 2, A = [[1, 1], [2, 1], [1, 2], [1, 3], [2, 2], [3, 1]], q = shuffle(A, rnd).slice(0, 3);
              R[a] = { k, f: (r, c) => k === "row" ? p[r] : k === "step" ? a === "count" ? Math.min(3, [0, 0, 1][r] === 0 ? c + (r === 1 ? 1 : 0) : c) : (s + c + r * d) % m : k === "back" ? (s + 2 * m - c + r) % m : k === "sum" ? c < 2 ? q[r][c] - 1 : q[r][0] + q[r][1] - 1 : p[(c + r * d) % 3] };
            }
            G = Array.from({ length: 9 }, (_2, i) => {
              const v = { ...base };
              for (const a of use) v[a] = R[a].f(i / 3 | 0, i % 3);
              return v;
            });
          } while (use.some((a) => twoWays(G.map((v) => v[a]))));
          dials = ["shape", "color", "count", "turn", "bg", "ring"].filter((a) => use.includes(a));
          mine = { ...G[8] };
          for (const a of dials) {
            const m = ATT[a][1];
            mine[a] = (G[8][a] + 1 + (rnd() * (m - 1) | 0)) % m;
          }
          phase = "ask";
          pop = {};
          api.wake();
        }
        next();
        const dp = (i) => {
          const n = dials.length, w = Math.min(96, 400 / n);
          return { x: 215 + ((n - 1) / 2 - i) * w, y: 648, w: w - 10, h: 168 };
        }, at = (i) => [C[0] + (1 - i % 3) * T, C[1] + ((i / 3 | 0) - 1) * T];
        const flip = (a) => {
          const m = ATT[a][1];
          mine[a] = (mine[a] + 1) % m;
          pop[a] = 1;
          emit("change", { mine, a });
          api.buzz(5);
        };
        function fix() {
          ok = dials.every((a) => mine[a] === G[8][a]);
          phase = "end";
          emit("fix");
          if (ok) emit("spark", { at });
          if (!run.mark(ok)) api.later(ok ? 1300 : 3400, next);
        }
        return {
          /* what the look may see */
          get G() {
            return G;
          },
          at,
          get phase() {
            return phase;
          },
          get ok() {
            return ok;
          },
          get mine() {
            return mine;
          },
          get dials() {
            return dials;
          },
          dp,
          get pop() {
            return pop;
          },
          ATT,
          btn,
          idle: true,
          down(x, y) {
            if (inBox(x, y, btn)) {
              btn.down = 1;
              return;
            }
            if (phase !== "ask") return;
            const i = dials.findIndex((_2, i2) => inBox(x, y, dp(i2), 4));
            if (i >= 0) flip(dials[i]);
          },
          up(x, y) {
            if (btn.down) {
              btn.down = 0;
              if (inBox(x, y, btn, 14) && phase === "ask") fix();
            }
          },
          probe() {
            if (phase !== "ask") return null;
            const i = dials.findIndex((a) => mine[a] !== G[8][a]);
            return i >= 0 ? { tap: [dp(i).x, dp(i).y], rest: 30 } : { tap: [btn.x, btn.y] };
          },
          step(dt) {
            for (const a in pop) pop[a] = Math.max(0, pop[a] - dt * 5);
            btn.on = phase === "ask";
          }
        };
      }
    };
  }
});

// games/matrix/look-modern.js
var look_modern_exports = {};
__export(look_modern_exports, {
  default: () => look_modern_default
});
import { put, text, arrow, button, place, pic, shape, PAINTS } from "../../engines/paint/1/play.js";
import { rr, line, shade, wood, disc, knob, wash, tone } from "../../engines/paint/1/kit.js";
import { wall, desk } from "../../engines/paint/1/scene.js";
import { pot, mallet, chisel } from "../../engines/paint/1/clutter.js";
function paintTile(g, v) {
  const h = T / 2 - 4;
  rr(g, -h, -h, h * 2, h * 2, 5);
  g.fillStyle = wash(g, BG[v.bg], -h, -h, h * 2, h * 2, 0.45);
  g.fill();
  line(g, 2.4);
  if (v.ring) {
    rr(g, -h + 7, -h + 7, h * 2 - 14, h * 2 - 14, v.ring === 1 ? 4 : h);
    line(g, 4.4, tone("#8a5432", -0.1));
  }
  const n = v.count + 1, L = n === 1 ? [[0, 0, 24]] : n === 2 ? [[-18, 0, 16], [18, 0, 16]] : n === 3 ? [[0, -16, 14], [-18, 15, 14], [18, 15, 14]] : [[-17, -17, 13], [17, -17, 13], [-17, 17, 13], [17, 17, 13]];
  for (const [x, y, s] of L) one(g, v, x, y, s);
}
function sample(g, a, v, x, y, k) {
  if (a === "shape") shape(g, SHP[v.shape], x, y, 19 * k, "#8a6a4a", 2.2);
  else if (a === "color") disc(g, x, y, 21 * k, 21 * k, PAINTS[v.color], 2.4);
  else if (a === "count") text(g, String(v.count + 1), x, y, 36, "#3a281e");
  else if (a === "turn") arrow(g, x, y, v.turn * Math.PI / 2 - Math.PI / 2, 18 * k, "#e0a63c", 6);
  else if (a === "bg") {
    rr(g, x - 21, y - 21, 42, 42, 5);
    g.fillStyle = BG[v.bg];
    g.fill();
    line(g, 2.4);
  } else {
    rr(g, x - 20, y - 20, 40, 40, v.ring === 1 ? 4 : 20);
    if (v.ring) line(g, 5, "#8a5432");
    else {
      g.setLineDash([4, 5]);
      line(g, 2, "rgba(90,60,40,.5)");
      g.setLineDash([]);
    }
  }
}
var SHP, BG, one, look_modern_default;
var init_look_modern = __esm({
  "games/matrix/look-modern.js"() {
    init_rules();
    SHP = ["drop", "moon", "tri", "star", "square", "circle"];
    BG = ["#f7ecd2", "#cfe0d2", "#e9cdb0", "#c8d6e2"];
    one = (g, v, x, y, s) => shape(g, SHP[v.shape], x, y, s, PAINTS[v.color], 2.2, v.turn * Math.PI / 2);
    look_modern_default = (api, W) => {
      const { bits } = api;
      const P = place((g, X) => {
        wall(g, X, 540, "#c2a87e", { pat: 3 });
        desk(g, X, 506, "#7d4c2e");
        shade(g, 215, 488, 190, 18, 0.4);
        wood(g, C[0] - T * 1.5 - 24, C[1] - T * 1.5 - 24, T * 3 + 48, T * 3 + 48, "#7a4a2e", { r: 8, n: 150 });
        rr(g, C[0] - T * 1.5 - 4, C[1] - T * 1.5 - 4, T * 3 + 8, T * 3 + 8, 4);
        g.fillStyle = "#3f2a20";
        g.fill();
        line(g, 2.4);
        for (const a of [-1, 1]) for (const b of [-1, 1]) knob(g, C[0] + a * (T * 1.5 + 14), C[1] + b * (T * 1.5 + 14), 4.6);
      }, {
        lamps: () => [[215, 306, 280, 0.95], [215, 690, 260, 0.8]],
        dress(g, X) {
          pot(g, 26, 520, 0.72, "", 4, "#2f7f80");
          pot(g, 406, 520, 0.72, "#d8447f", 7);
          mallet(g, 58, 846, -0.2);
          chisel(g, 376, 850, 0.3);
        }
      });
      const tile = (v, gh) => pic(`mx${Object.values(v)}`, T, T, (g) => paintTile(g, v));
      return {
        on: {
          spark({ at }) {
            bits.add(...at(8), 18, { v: 120, r: 3, star: 1, life: 0.9, col: ["#ffe28a", "#fff"] });
          }
        },
        back: (g) => P.back(g),
        draw(g, _, now, dt) {
          W.G.forEach((v, i) => {
            const [x, y] = W.at(i);
            if (i < 8) put(g, tile(v), x, y);
            else {
              const show = W.phase === "end" && !W.ok && (now / 900 | 0) % 2 ? v : W.mine;
              put(g, tile(show), x, y, W.phase === "ask" ? 0.94 + Math.sin(now / 260) * 0.012 : 1);
              rr(g, x - T / 2 + 2, y - T / 2 + 2, T - 4, T - 4, 6);
              line(g, 5, W.phase === "end" ? W.ok ? "#7fd08a" : show === v ? "#7fd08a" : "#e2583c" : "#ffcf5c");
            }
          });
          W.dials.forEach((a, i) => {
            const d = W.dp(i), q = W.pop[a] || 0;
            shade(g, d.x, d.y + d.h / 2 + 4, d.w * 0.56, 9, 0.5);
            wood(g, d.x - d.w / 2, d.y - d.h / 2 + q * 3, d.w, d.h, "#9a6238", { r: 12, up: true, n: 30, seed: i * 31 });
            text(g, W.ATT[a][0], d.x, d.y - 62 + q * 3, Math.min(18, d.w * 0.24), "#fff2d0", { hold: 1 });
            rr(g, d.x - 31, d.y - 42 + q * 3, 62, 62, 8);
            g.fillStyle = "#fbf2dc";
            g.fill();
            line(g, 2.2);
            sample(g, a, W.mine, d.x, d.y - 11 + q * 3, 1 + q * 0.1);
            const m = W.ATT[a][1];
            for (let k = 0; k < m; k++) disc(g, d.x + ((m - 1) / 2 - k) * 12, d.y + 36 + q * 3, 3.6, 3.6, k === W.mine[a] ? "#ffcf5c" : "#5a3826", 1.2);
            arrow(g, d.x, d.y + 62 + q * 3, Math.PI, 9, "#fbeecb", 3.4);
          });
          P.light(g, now);
          button(g, W.btn);
          bits.draw(g, dt);
        }
      };
    };
  }
});

// games/matrix/main.js
init_rules();
import { start } from "../../engines/round/1/round.js";

// games/matrix/text.js
var text_default = {
  help: ["كل صف، من اليمين إلى اليسار، يتبع القواعد نفسها في الشكل واللون والعدد والدوران.", "اكتشف القواعد من الصفين الأول والثاني، ثم طبّقها على الثالث.", "ركّب البلاطة الناقصة: كل زر يبدّل صفة واحدة فيها.", "حين تطابق ما تتوقعه اضغط «ثبّت»."],
  shape: "الشكل",
  colour: "اللون",
  count: "العدد",
  turn: "الدوران",
  ground: "الأرضية",
  frame: "الإطار",
  fix: "ثبّت"
};

// games/matrix/sound.js
var sound_default = {
  change(snd, { mine, a }) {
    snd.tap();
    snd.tone(420 + mine[a] * 90, 400 + mine[a] * 90, 0.08, 0, "triangle", 0.1);
  },
  fix(snd) {
    snd.wood(1);
  }
};

// games/matrix/main.js
start({ rules: rules_default, text: text_default, sound: sound_default, looks: { modern: () => Promise.resolve().then(() => (init_look_modern(), look_modern_exports)) } });
