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

// ../../../tmp/mind-release/games/zellige/rules.js
function shift(m, col, i, k) {
  const o = m.slice();
  if (col) for (let y = 0; y < H; y++) o[(y + k + H) % H * W + i] = m[y * W + i];
  else for (let x = 0; x < W; x++) o[i * W + (x + k + W) % W] = m[i * W + x];
  return o;
}
var W, H;
var init_rules = __esm({
  "../../../tmp/mind-release/games/zellige/rules.js"() {
    W = 5;
    H = 6;
  }
});

// ../../../tmp/mind-release/games/zellige/parts.js
var PARTS;
var init_parts = __esm({
  "../../../tmp/mind-release/games/zellige/parts.js"() {
    PARTS = { z0: [0, 0, 216, 216], z1: [220, 0, 216, 216], z2: [440, 0, 216, 216], z3: [660, 0, 216, 216], z4: [880, 0, 216, 216] };
  }
});

// ../../../tmp/mind-release/games/zellige/look-modern.js
var look_modern_exports = {};
__export(look_modern_exports, {
  default: () => look_modern_default
});
import { ease, settle } from "../../engines/coast/1/motion.js";
import { scenery } from "../../engines/coast/1/scenery.js";
import { fit } from "../../engines/coast/1/mini.js";
import { slab } from "../../engines/coast/1/slab.js";
function mini(g, S, n) {
  fit(g, 5, 6);
  [...S.goal].forEach((v, p) => {
    g.fillStyle = ["#2560a8", "#c9522f", "#1f7f74", "#e8a82f", "#70308c"][v];
    g.fillRect(p % 5 + 0.04, (p / 5 | 0) + 0.04, 0.92, 0.92);
    g.fillStyle = "#fbf0d6";
    g.beginPath();
    const x = p % 5 + 0.5, y = (p / 5 | 0) + 0.5, r = [0.3, 0.22, 0.26, 0.2, 0.24][v];
    g.moveTo(x, y - r);
    g.lineTo(x + r, y);
    g.lineTo(x, y + r);
    g.lineTo(x - r, y);
    g.fill();
  });
}
var C, X, Y, look_modern_default;
var init_look_modern = __esm({
  "../../../tmp/mind-release/games/zellige/look-modern.js"() {
    init_rules();
    init_parts();
    C = 72;
    X = 35;
    Y = 238;
    look_modern_default = {
      low: "dark",
      packKey: (S, n) => n ? "n" : "d",
      ...scenery({ parts: PARTS, board: (g, n) => slab(g, +n, X, Y, C, W, H) }),
      mini,
      create(b, st, api) {
        let big = false, bigAt = 0, m, log, drag, snap, glow, last, shine = 0, sand = null, fits = null;
        const goal = [...st.goal].map(Number), start2 = () => {
          m = [...st.start].map(Number);
          log = [];
          drag = snap = glow = null;
          shine = 0;
          fits = m.map((v, i) => v === goal[i]);
        };
        start2();
        const sol = st.sol.map(([c, i, k]) => [c, i, k > (c ? H : W) / 2 ? k - (c ? H : W) : k]);
        const won = () => m.every((v, i) => v === goal[i]);
        function go(col, i, k, from) {
          const n = col ? H : W;
          k = (k % n + n) % n;
          if (k > n / 2) k -= n;
          if (k) {
            m = shift(m, col, i, k);
            log.push([col ? 1 : 0, i, k]);
            api.snd.slab();
            api.buzz(8);
          }
          const now = performance.now();
          snap = { col, i, off: from - k * C, t: now };
          const was = fits;
          fits = m.map((v, i2) => v === goal[i2]);
          if (k) for (let j = 0; j < n; j++) {
            const p = col ? j * W + i : i * W + j;
            if (fits[p] && !was[p]) snap.lit = (snap.lit || []).concat(p);
          }
          api.moves(log.length);
          if (won()) {
            shine = now + 420;
            api.win(1300);
            if (!api.calm) [0, 2, 4, 5].forEach((v, j) => setTimeout(() => shine && api.snd.chime(v, 0.7), 430 + j * 110));
          }
          b.wake();
        }
        const notch = (v) => {
          const n = Math.round(v / C), f = v / C - n;
          return (n + Math.sign(f) * 0.5 * (2 * Math.abs(f)) ** 1.45) * C;
        };
        return {
          par: st.par,
          moves: () => log.length,
          reset: start2,
          state: () => ({ m, log }),
          load(s) {
            m = s.m;
            log = s.log;
          },
          down(x, y) {
            if (big) {
              big = false;
              bigAt = performance.now();
              api.snd.air(900, 500, 0.12, 0, 0.12);
              return;
            }
            if (x > 158 && x < 272 && y > 104 && y < 236) {
              big = true;
              bigAt = performance.now();
              api.snd.air(500, 1e3, 0.14, 0, 0.14);
              return;
            }
            if (api.busy() || won()) return;
            const c = Math.floor((x - X) / C), r = Math.floor((y - Y) / C);
            if (c < 0 || r < 0 || c >= W || r >= H) return;
            drag = { x, y, c, r, off: 0, v: 0, t: performance.now() };
            snap = glow = null;
            last = 0;
          },
          move(x, y) {
            if (!drag) return;
            const u = x - drag.x, v = y - drag.y;
            if (drag.col === void 0) {
              if (Math.max(Math.abs(u), Math.abs(v)) < 9) return;
              drag.col = Math.abs(v) > Math.abs(u);
              sand = api.snd.hum(360, 0.8);
            }
            const now = performance.now(), off = drag.col ? v : u, dt = Math.max(4, now - drag.t);
            drag.v += ((off - drag.off) / dt - drag.v) * 0.4;
            drag.t = now;
            drag.off = off;
            sand?.set(Math.min(0.34, Math.abs(drag.v) * 0.32), 300 + Math.min(500, Math.abs(drag.v) * 260));
            const s = Math.round(drag.off / C);
            if (s !== last) {
              last = s;
              api.snd.tap(Math.abs(s) + 1, 0.8);
              api.buzz(4);
            }
          },
          up() {
            sand?.stop();
            sand = null;
            if (drag && drag.col !== void 0) {
              const still = performance.now() - drag.t > 70, s = Math.round(drag.off / C), push = still ? 0 : drag.v * 85, k = Math.max(s - 1, Math.min(s + 1, Math.round((drag.off + push) / C)));
              go(drag.col, drag.col ? drag.c : drag.r, k, notch(drag.off));
            }
            drag = null;
          },
          undo() {
            if (log.length) {
              const [c, i, k] = log.pop();
              m = shift(m, c, i, -k);
              snap = { col: c, i, off: k * C, t: performance.now() };
              fits = m.map((v, i2) => v === goal[i2]);
              api.snd.slab();
              api.moves(log.length);
            }
          },
          hint() {
            const on = log.length < sol.length && log.every((v, i) => v.every((q, j) => q === sol[i][j]));
            if (!on) {
              api.say(api.word("lost"));
              api.flash("undo");
              return;
            }
            glow = { s: sol[log.length], t: performance.now() };
            api.say(api.word("pull", glow.s[0], Math.abs(glow.s[2])));
            b.wake();
          },
          solution: () => sol.map(([c, i, k]) => () => go(!!c, i, k, 0)),
          pace: 760,
          teach() {
            const [c, i, k] = sol[0], x = c ? X + (i + 0.5) * C : 215 - k * C / 2, y = c ? Y + H * C / 2 - k * C / 2 : Y + (i + 0.5) * C;
            return [[x, y], [c ? x : x + k * C, c ? y + k * C : y]];
          },
          draw(g, now) {
            let live = false, mv = drag?.col !== void 0 ? { col: drag.col, i: drag.col ? drag.c : drag.r, off: notch(drag.off), up: 1 } : null, e = snap ? (now - snap.t) / 1e3 : 0;
            if (!mv && snap) {
              if (!api.calm && e < 0.75) {
                live = true;
                const far = Math.abs(snap.off) / C;
                mv = { col: snap.col, i: snap.i, off: snap.off * (1 - settle(e, 3.1 - Math.min(1.3, far * 0.4), 0.58)), up: Math.max(0, 1 - e * 5) };
                if (e < 0.02) mv.up = 1;
              } else snap = null;
            }
            g.save();
            g.beginPath();
            g.rect(X, Y, W * C, H * C);
            g.clip();
            for (let p = 0; p < W * H; p++) {
              const c = p % W, r = p / W | 0;
              if (mv && (mv.col ? c : r) === mv.i) continue;
              b.put("z" + m[p], X + (c + 0.5) * C, Y + (r + 0.5) * C);
            }
            if (mv) {
              const n = mv.col ? H : W;
              if (mv.col) {
                g.fillStyle = `rgba(20,14,10,${0.5 * mv.up})`;
                g.fillRect(X + mv.i * C - 5, Y, C + 10, H * C);
              } else {
                g.fillStyle = `rgba(20,14,10,${0.5 * mv.up})`;
                g.fillRect(X, Y + mv.i * C - 3, W * C, C + 11);
              }
              for (let j = 0; j < n; j++) for (const w of [-n, 0, n]) {
                const q = (j + 0.5) * C + (mv.off % (n * C) + n * C) % (n * C) + w * C;
                if (q < -C || q > (n + 1) * C) continue;
                mv.col ? b.put("z" + m[j * W + mv.i], X + (mv.i + 0.5) * C, Y + q) : b.put("z" + m[mv.i * W + j], X + q, Y + (mv.i + 0.5) * C);
              }
            }
            if (snap?.lit && e < 0.6) {
              g.globalCompositeOperation = "lighter";
              for (const p of snap.lit) {
                const a = Math.sin(Math.min(1, e / 0.6) * Math.PI) * 0.22;
                g.fillStyle = `rgba(255,226,150,${a})`;
                g.fillRect(X + p % W * C + 2, Y + (p / W | 0) * C + 2, C - 4, C - 4);
              }
              g.globalCompositeOperation = "source-over";
            }
            if (shine && !api.calm) {
              const k = (now - shine) / 800;
              if (k < 1) live = true;
              if (k > 0 && k < 1) {
                g.globalCompositeOperation = "lighter";
                const u = X - 220 + k * (W * C + 560), r = g.createLinearGradient(u - 80, Y, u + 80, Y + 90);
                r.addColorStop(0, "rgba(255,240,200,0)");
                r.addColorStop(0.5, "rgba(255,240,200,.55)");
                r.addColorStop(1, "rgba(255,240,200,0)");
                g.fillStyle = r;
                g.fillRect(X, Y, W * C, H * C);
                g.globalCompositeOperation = "source-over";
              }
            }
            g.restore();
            const s = 19.5, gx = 215 - W * s / 2, gy = 112;
            g.fillStyle = "rgba(12,34,42,.5)";
            g.fillRect(gx - 4, gy - 1, W * s + 11, H * s + 9);
            g.fillStyle = api.night ? "#a58c5c" : "#ecd29a";
            g.fillRect(gx - 5, gy - 5, W * s + 10, H * s + 10);
            goal.forEach((v, p) => b.put("z" + v, gx + (p % W + 0.5) * s, gy + ((p / W | 0) + 0.5) * s, { s: s / 71.5, lit: 1 }));
            if (glow) {
              const [c, i, k] = glow.s, e2 = now - glow.t;
              if (e2 > 2800) glow = null;
              else {
                live = true;
                const f = Math.sin(e2 / 150) * 0.25 + 0.55;
                g.strokeStyle = `rgba(255,214,90,${f + 0.2})`;
                g.lineWidth = 5;
                c ? g.strokeRect(X + i * C, Y, C, H * C) : g.strokeRect(X, Y + i * C, W * C, C);
                const t = e2 % 900 / 900, d = Math.sign(k), x = c ? X + (i + 0.5) * C : 215 + d * (t - 0.5) * 150, y = c ? Y + H * C / 2 + d * (t - 0.5) * 150 : Y + (i + 0.5) * C;
                api.arrow(g, x, y, c ? d > 0 ? Math.PI : 0 : d * Math.PI / 2, 1 - Math.abs(t - 0.5), 1.7);
              }
            }
            const zk = api.calm ? 1 : Math.min(1, (now - bigAt) / 200), zo = big ? ease(zk) : 1 - ease(zk);
            if (bigAt && zk < 1) live = true;
            if (bigAt && zo > 0) {
              g.save();
              g.globalAlpha = 1;
              const x0 = 215, y0 = 112 + H * 9.75, x1 = 215, y1 = Y + H * C / 2, q = 0.348 + 0.652 * zo;
              g.fillStyle = `rgba(12,24,30,${0.62 * zo})`;
              g.fillRect(X, Y, W * C, H * C);
              g.translate(x0 + (x1 - x0) * zo, y0 + (y1 - y0) * zo);
              g.scale(q, q);
              g.translate(-x1, -y1);
              const z = 56, u = 215 - W * z / 2, v = Y + H * C / 2 - H * z / 2;
              g.fillStyle = "#ecd29a";
              g.fillRect(u - 9, v - 9, W * z + 18, H * z + 18);
              goal.forEach((q2, p) => b.put("z" + q2, u + (p % W + 0.5) * z, v + ((p / W | 0) + 0.5) * z, { s: z / 71.5, lit: 1 }));
              g.restore();
            }
            return live;
          }
        };
      }
    };
  }
});

// ../../../tmp/mind-release/games/zellige/main.js
import { start } from "../../engines/coast/1/shell.js";

// ../../../tmp/mind-release/games/zellige/stages.js
var stages_default = [
  { "goal": "001220012211311113112210022100", "start": "111011102122322122300011000112", "par": 6, "wrong": 23, "sol": [[1, 4, 1], [0, 1, 1], [0, 3, 4], [1, 0, 2], [1, 1, 2], [1, 3, 4]] },
  { "goal": "010101232323010101232323010101", "start": "012113113002302102213302310100", "par": 6, "wrong": 19, "sol": [[0, 4, 4], [1, 4, 5], [0, 2, 4], [0, 4, 3], [1, 2, 4], [0, 1, 4]] },
  { "goal": "012101232123432234321232101210", "start": "121000221233232322312143211410", "par": 6, "wrong": 21, "sol": [[0, 0, 1], [0, 3, 3], [1, 0, 5], [1, 2, 4], [0, 1, 2], [0, 4, 4]] },
  { "goal": "300030111001210012100111030003", "start": "330100000101001211000121033011", "par": 7, "wrong": 17, "sol": [[0, 1, 2], [1, 4, 1], [0, 0, 4], [1, 2, 4], [0, 3, 2], [1, 3, 4], [0, 5, 4]] },
  { "goal": "211121000310201102013000121112", "start": "110010113200102320120121121001", "par": 7, "wrong": 24, "sol": [[1, 4, 3], [0, 1, 1], [1, 3, 2], [0, 4, 3], [1, 0, 1], [1, 2, 4], [0, 3, 1]] },
  { "goal": "012101232123432123431232101210", "start": "022311344131223111233211002220", "par": 7, "wrong": 20, "sol": [[0, 1, 1], [1, 1, 3], [0, 3, 3], [1, 4, 1], [0, 4, 2], [1, 3, 2], [0, 2, 3]] },
  { "goal": "432343121020202020203121243234", "start": "023243032442120030241321021232", "par": 7, "wrong": 21, "sol": [[1, 0, 3], [0, 2, 4], [1, 4, 3], [0, 0, 1], [1, 4, 2], [0, 1, 3], [1, 1, 2]] },
  { "goal": "010203040120103301020421030201", "start": "301010002013040241013010230220", "par": 8, "wrong": 24, "sol": [[0, 2, 4], [1, 2, 5], [1, 4, 2], [0, 5, 4], [1, 0, 5], [1, 1, 1], [1, 3, 5], [1, 4, 3]] },
  { "goal": "402041131012321123211311040204", "start": "114401232423120103100101141223", "par": 8, "wrong": 22, "sol": [[0, 4, 1], [1, 1, 2], [0, 0, 3], [1, 3, 1], [1, 4, 3], [0, 2, 3], [1, 4, 1], [0, 0, 4]] },
  { "goal": "123211404120303303024041112321", "start": "231001130412030024213114214323", "par": 8, "wrong": 26, "sol": [[0, 0, 3], [0, 1, 4], [0, 4, 2], [1, 2, 1], [0, 2, 4], [1, 1, 2], [1, 4, 3], [0, 3, 1]] },
  { "goal": "014101232123414143214123214101", "start": "123141332101414121432402410121", "par": 8, "wrong": 18, "sol": [[1, 1, 1], [0, 0, 3], [1, 0, 5], [0, 4, 3], [1, 0, 5], [0, 3, 3], [1, 3, 2], [0, 4, 3]] },
  { "goal": "421240303012421124210303042124", "start": "224112303304244142241030001212", "par": 8, "wrong": 23, "sol": [[1, 0, 2], [0, 2, 1], [0, 3, 1], [0, 5, 4], [1, 4, 3], [0, 0, 2], [0, 4, 4], [1, 0, 3]] }
];

// ../../../tmp/mind-release/games/zellige/text.js
var text_default = {
  goal: "حرّك الصفوف حتى يطابق النقش",
  unit: "نقلة",
  brief: "اسحب الصفوف والأعمدة حتى يطابق الجدار النقش الصغير",
  first: "اسحب الصفوف والأعمدة حتى تطابق النقش الصغير",
  names: ["زليج الباب", "خطوط السوق", "الموجة", "عين الماء", "السجادة", "بلاط الرياض", "الدرج", "قوس القصر", "النافورة", "نجمة الدار", "الحديقة", "يد الصانع"],
  help: ["اسحب أي صف يمينًا أو يسارًا، وأي عمود أعلى أو أسفل. ما يخرج من طرف يعود من الطرف الآخر.", "المطلوب هو النقش الصغير في أعلى القوس. المسه ليكبر.", "السحبة الواحدة مهما طالت تُحسب نقلة واحدة."],
  tips: [["big", () => true, "المس النقش الصغير ليكبر"]],
  lost: "خرجت عن أقصر طريق. تراجع خطوة ثم اطلب تلميحًا",
  pull: (col, n) => `اسحب هذا ${col ? "العمود" : "الصف"} ${["", "خانة واحدة", "خانتين", "3 خانات"][n]}`
};

// ../../../tmp/mind-release/games/zellige/main.js
start({ stages: stages_default, text: text_default, look: () => Promise.resolve().then(() => (init_look_modern(), look_modern_exports)) });
