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

// ../../../tmp/mind-release/games/mosaic/rules.js
function clues(st) {
  const a = [...st.art].map((c) => c !== ".");
  return { rows: Array.from({ length: H }, (_, y) => st.hr.includes(y) ? null : runs(a.slice(y * W, y * W + W))), cols: Array.from({ length: W }, (_, x) => st.hc.includes(x) ? null : runs(Array.from({ length: H }, (_2, y) => a[y * W + x]))) };
}
function think(st, m) {
  const { rows, cols } = clues(st), L = [...rows, ...cols].map((c, i) => c && ways(c, i < H ? W : H)), on = new Uint16Array(LINES), of = new Uint16Array(LINES);
  const put = (a, b, i, j, v) => {
    const x = v ? a : b, o = i < H ? H + j : j, k = i < H ? i : i - H;
    x[i] |= 1 << j;
    x[o] |= 1 << k;
  };
  m.forEach((v, p) => {
    if (v !== null) put(on, of, p / W | 0, p % W, v);
  });
  const look = (a, b, i) => {
    let x = -1, z = -1;
    for (const w of L[i]) if ((w & a[i]) === a[i] && !(w & b[i])) {
      x &= w;
      z &= ~w;
    }
    if (x === -1) return null;
    const full = (1 << (i < H ? W : H)) - 1;
    return [x & full & ~a[i], z & full & ~b[i]];
  };
  for (let i = 0; i < LINES; i++) if (L[i]) {
    const r = look(on, of, i);
    if (r && r[0] | r[1]) return { line: i };
  }
  for (let p = 0; p < W * H; p++) if (m[p] === null) for (const v of [0, 1]) {
    const a = on.slice(), b = of.slice();
    put(a, b, p / W | 0, p % W, v);
    for (let go = true; go; ) {
      go = false;
      for (let i = 0; i < LINES; i++) if (L[i]) {
        const r = look(a, b, i);
        if (!r) return { cell: p };
        if (r[0] | r[1]) {
          go = true;
          for (let j = 0; j < (i < H ? W : H); j++) if (r[0] >> j & 1) put(a, b, i, j, 1);
          else if (r[1] >> j & 1) put(a, b, i, j, 0);
        }
      }
    }
  }
  return null;
}
var W, H, runs, LINES, cells, book, ways;
var init_rules = __esm({
  "../../../tmp/mind-release/games/mosaic/rules.js"() {
    W = 10;
    H = 14;
    runs = (v) => {
      const o = [];
      let n = 0;
      for (const x of v) if (x) n++;
      else if (n) {
        o.push(n);
        n = 0;
      }
      if (n) o.push(n);
      return o;
    };
    LINES = W + H;
    cells = (i) => i < H ? Array.from({ length: W }, (_, x) => i * W + x) : Array.from({ length: H }, (_, y) => y * W + i - H);
    book = /* @__PURE__ */ new Map();
    ways = (c, n) => {
      const k = n + ":" + c;
      let o = book.get(k);
      if (!o) {
        o = [];
        const go = (i, at, v) => {
          if (i === c.length) {
            o.push(v);
            return;
          }
          for (let s = at; s + c[i] <= n; s++) go(i + 1, s + c[i] + 1, v | (1 << c[i]) - 1 << s);
        };
        go(0, 0, 0);
        book.set(k, o);
      }
      return o;
    };
  }
});

// ../../../tmp/mind-release/games/mosaic/parts.js
var PARTS;
var init_parts = __esm({
  "../../../tmp/mind-release/games/mosaic/parts.js"() {
    PARTS = { t0: [0, 0, 99, 99], t1: [103, 0, 99, 99], t2: [206, 0, 99, 99], t3: [309, 0, 99, 99], x: [412, 0, 99, 99] };
  }
});

// ../../../tmp/mind-release/games/mosaic/look-modern.js
var look_modern_exports = {};
__export(look_modern_exports, {
  default: () => look_modern_default
});
import { ease, settle } from "../../engines/coast/1/motion.js";
import { scenery } from "../../engines/coast/1/scenery.js";
import { fit, soft } from "../../engines/coast/1/mini.js";
import { slab } from "../../engines/coast/1/slab.js";
function mini(g, S, n, done) {
  fit(g, 10, 14);
  const K = { r: "#c4502f", b: "#2a5fa3", t: "#2a9097", y: "#e6ad35", w: "#f6eeda", g: "#5a9340", o: "#e07f33", k: "#4b3a33", p: "#e27a9b", s: "#d8b276", l: "#8cc7d6" };
  if (done) [...S.art].forEach((v, p) => {
    g.fillStyle = K[v] || (n ? "#28434f" : "#dfe3d0");
    g.fillRect(p % 10 + 0.04, (p / 10 | 0) + 0.04, 0.92, 0.92);
  });
  else {
    const { rows } = clues(S);
    g.lineCap = "round";
    g.lineWidth = 0.56;
    rows.forEach((c, y) => {
      if (!c) {
        g.fillStyle = soft(n);
        for (const x2 of [4, 5, 6]) {
          g.beginPath();
          g.arc(x2, y + 0.5, 0.17, 0, 7);
          g.fill();
        }
        return;
      }
      let x = (10 - c.reduce((a, v) => a + v, c.length - 1)) / 2;
      for (const v of c) {
        g.strokeStyle = n ? "#4fb0b4" : "#1f7a84";
        g.beginPath();
        g.moveTo(x + 0.3, y + 0.5);
        g.lineTo(x + n - 0.3, y + 0.5);
        g.stroke();
        x += n + 1;
      }
    });
  }
}
var C, X, Y, INK, tints, look_modern_default;
var init_look_modern = __esm({
  "../../../tmp/mind-release/games/mosaic/look-modern.js"() {
    init_rules();
    init_parts();
    C = 33;
    X = 84;
    Y = 232;
    INK = { r: "#c4502f", b: "#2a5fa3", t: "#2a9097", y: "#e6ad35", w: "#f6eeda", g: "#5a9340", o: "#e07f33", k: "#4b3a33", p: "#e27a9b", s: "#d8b276", l: "#8cc7d6" };
    tints = /* @__PURE__ */ new Map();
    look_modern_default = {
      low: "dark",
      scored: false,
      packKey: (S, n) => n ? "n" : "d",
      ...scenery({ parts: PARTS, board: (g, n) => slab(g, +n, X, Y, C, W, H, 5) }),
      mini,
      create(b, st, api) {
        const art = [...st.art], want = art.map((c) => c === "." ? 0 : 1), { rows, cols } = clues(st), all = want.reduce((a, v) => a + v);
        let m, log, mark = false, paint, show, look, bad, born, gone, shine, told;
        const cx = (p) => X + (p % W + 0.5) * C, cy = (p) => Y + ((p / W | 0) + 0.5) * C, start2 = () => {
          m = Array(W * H).fill(null);
          log = [];
          paint = show = look = bad = null;
          born = /* @__PURE__ */ new Map();
          gone = [];
          shine = [];
          told = null;
        };
        start2();
        const clueOf = (i) => i < H ? rows[i] : cols[i - H], good = (i) => {
          const c = clueOf(i);
          return c && JSON.stringify(runs(cells(i).map((p) => m[p] === 1))) === JSON.stringify(c);
        }, solved = () => {
          for (let i = 0; i < LINES; i++) if (clueOf(i) && !good(i)) return false;
          return m.every((v, p) => (v === 1 ? 1 : 0) === want[p]);
        };
        const at = (x, y) => {
          const c = Math.floor((x - X) / C), r = Math.floor((y - Y) / C);
          return c < 0 || r < 0 || c >= W || r >= H ? -1 : r * W + c;
        }, tool = { icon: "stone", label: api.word("stone"), run: () => {
          mark = !mark;
          tool.icon = mark ? "mark" : "stone";
          tool.label = mark ? api.word("mark") : api.word("stone");
          api.retool();
          api.snd.shutter();
        } };
        const voice = () => paint.v === 1 ? api.snd.tap(paint.n++) : paint.v === 0 ? api.snd.tap(paint.n++, 0.45) : api.snd.air(1500, 600, 0.1, 0, 0.16);
        const set = (p, v, at2 = 0) => {
          if (m[p] === v) return;
          const now = performance.now();
          if (m[p] === 1 && !api.calm) gone.push({ p, t: now });
          m[p] = v;
          born.set(p, now + at2);
          if (v === 1) setTimeout(() => m[p] === 1 && b.burst(cx(p), cy(p) + 9, 3, { dir: 1.57, arc: 2.6, v: 46, r: 1.9, life: 0.4, o: 0.7, col: ["#e9d9b4", "#cdb68a"] }), 90 + at2);
        };
        const lines = (quiet) => {
          const ok = Array.from({ length: LINES }, (_, i) => !!clueOf(i)?.length && good(i));
          if (told && !quiet) {
            let k = 0;
            ok.forEach((v, i) => {
              if (v && !told[i]) {
                shine.push({ i, t: performance.now() + k * 90 });
                api.snd.chime(k + 2, 0.6);
                k++;
              }
            });
            if (k) api.buzz(8);
          }
          told = ok;
        };
        const finish = () => {
          api.moves(m.filter((v) => v === 1).length);
          if (!show && solved()) {
            show = performance.now();
            shine = [];
            if (!api.calm) for (let i = 0; i < 7; i++) setTimeout(() => show && api.snd.chime(i, 0.7), 180 + i * 150);
            api.win(1900);
          } else if (!show) lines();
        };
        lines(1);
        return {
          par: all,
          count: () => m.filter((v) => v === 1).length,
          scored: false,
          moves: () => log.length,
          reset: start2,
          state: () => ({ m, log }),
          load(s) {
            m = s.m;
            log = s.log;
            lines(1);
          },
          tool,
          teach() {
            let y = 0, n = 0;
            rows.forEach((c, i) => {
              if (c && c.length === 1 && c[0] > n) {
                n = c[0];
                y = i;
              }
            });
            const l = cells(y).filter((p) => want[p]);
            return l.length > 1 ? l.map((p) => [cx(p), cy(p)]) : null;
          },
          down(x, y) {
            if (api.busy() || show) return;
            const p = at(x, y);
            if (p < 0) return;
            const v = mark ? 0 : 1;
            paint = { v: m[p] === v ? null : v, was: m[p], old: m.slice(), p0: p, axis: 0 };
            look = bad = null;
            set(p, paint.v);
            paint.n = 0;
            voice();
            api.buzz(4);
          },
          move(x, y) {
            if (!paint) return;
            let p = at(x, y);
            if (p < 0) return;
            const o = paint.p0;
            if (!paint.axis && p !== o) paint.axis = Math.abs(p % W - o % W) >= Math.abs((p / W | 0) - (o / W | 0)) ? 1 : 2;
            if (paint.axis === 1) p = (o / W | 0) * W + p % W;
            if (paint.axis === 2) p = (p / W | 0) * W + o % W;
            const d = paint.axis === 2 ? W : 1;
            for (let q = paint.at ?? o; ; q += Math.sign(p - q) * d) {
              if (m[q] !== paint.v && m[q] === paint.was) {
                set(q, paint.v);
                voice();
              }
              if (q === p) break;
            }
            paint.at = p;
          },
          up() {
            if (!paint) return;
            log.push(paint.old);
            paint = null;
            finish();
          },
          undo() {
            if (log.length && !show) {
              const o = log.pop();
              o.forEach((v, p) => set(p, v));
              m = o;
              api.snd.air(1500, 600, 0.1, 0, 0.16);
              finish();
            }
          },
          hint() {
            const e = m.findIndex((v, p) => v !== null && v !== want[p]);
            if (e >= 0) {
              bad = { p: e, t: performance.now() };
              api.say(api.word("wrong"));
              b.wake();
              return;
            }
            const r = think(st, m);
            if (r?.line !== void 0) {
              look = { i: r.line, t: performance.now() };
              api.say(api.word("settled"));
            } else if (r) {
              bad = { p: r.cell, t: performance.now(), c: "#ffd84f" };
              api.say(api.word("suppose"));
            }
            b.wake();
          },
          solution: () => Array.from({ length: H }, (_, y) => () => {
            log.push(m.slice());
            cells(y).forEach((p, i) => set(p, want[p] || null, i * 14));
            api.snd.tap(y);
            finish();
            b.wake();
          }),
          pace: 170,
          draw(g, now) {
            let live = false;
            const ink = api.night ? "#f5e8cb" : "#3a2618", faint = api.night ? "#8d93a8" : "#a8927a";
            g.textAlign = "center";
            g.textBaseline = "middle";
            const hot = paint ? paint.at ?? paint.p0 : -1;
            if (hot >= 0) {
              g.fillStyle = "rgba(214,150,40,.26)";
              g.fillRect(4, Y + (hot / W | 0) * C, 80, C);
              g.fillRect(X + hot % W * C, 138, C, Y - 138);
              g.fillStyle = "rgba(214,150,40,.16)";
              g.fillRect(X, Y + (hot / W | 0) * C, W * C, C);
              g.fillRect(X + hot % W * C, Y, C, H * C);
            }
            if (look) {
              const k = (now - look.t) / 3e3;
              if (k > 1) look = null;
              else {
                live = true;
                g.fillStyle = `rgba(230,160,30,${(0.22 + 0.2 * Math.sin(now / 130)) * (1 - k * k)})`;
                look.i < H ? g.fillRect(4, Y + look.i * C, 80 + W * C, C) : g.fillRect(X + (look.i - H) * C, 138, C, Y - 138 + H * C);
              }
            }
            for (let i = shine.length; i--; ) {
              const o = shine[i], k = (now - o.t) / 520;
              live = true;
              if (k > 1) {
                shine.splice(i, 1);
                continue;
              }
              if (k < 0) continue;
            }
            if (!show || now - show < 700) {
              const a = show ? 1 - (now - show) / 700 : 1;
              g.globalAlpha = a;
              g.font = `700 ${18 * Math.min(1.14, Math.max(1, door.settings.size || 1))}px T,sans-serif`;
              g.lineJoin = "round";
              g.lineWidth = 3.5;
              g.strokeStyle = api.night ? "rgba(20,24,46,.75)" : "rgba(255,246,224,.7)";
              const word = (t, u, v) => {
                g.strokeText(t, u, v);
                g.fillText(t, u, v);
              };
              rows.forEach((c, y) => {
                const v = Y + (y + 0.5) * C + 1;
                g.fillStyle = c && good(y) ? faint : ink;
                if (!c) word("؟", 60, v);
                else [...c].reverse().forEach((n, i) => word(n, 61 - i * 18.5, v));
              });
              cols.forEach((c, x) => {
                const u = X + (x + 0.5) * C;
                g.fillStyle = c && good(H + x) ? faint : ink;
                if (!c) word("؟", u, 211);
                else [...c].reverse().forEach((n, i) => word(n, u, 212 - i * 18.5));
              });
              g.globalAlpha = 1;
            }
            for (let p = 0; p < W * H; p++) {
              const x = cx(p), y = cy(p), t = show ? (now - show - (p % W + (p / W | 0)) * 45) / 340 : -1, k = Math.max(0, Math.min(1, t));
              if (show && k < 1) live = true;
              const v = "t" + (p * 5 + (p / W | 0) * 3) % 4;
              if (m[p] === 1 || k > 0.5) {
                let s = 1;
                const bt = born.get(p);
                if (bt && !api.calm) {
                  const q = (now - bt) / 1e3;
                  if (q < 0) {
                    live = true;
                    continue;
                  }
                  if (q < 0.5) {
                    live = true;
                    s = 1.5 - 0.5 * Math.min(1.12, settle(q, 4.2, 0.5));
                  } else born.delete(p);
                }
                const flip = k > 0 && k < 1 ? Math.abs(Math.cos(k * Math.PI)) : 1;
                tile(g, v, x, y, k > 0.5 ? INK[art[p]] || (api.night ? "#41566b" : "#dfe9dd") : (api.night ? ["#48b3b8", "#3fa5ac", "#52bcbe", "#43abb1"] : ["#1f6f78", "#1b636d", "#257a80", "#1d6a75"])[+v[1]], s, flip, k > 0.5);
              } else if (m[p] === 0 && !show) b.put("x", x, y, { lit: api.night ? 1 : 0 });
            }
            gone = gone.filter((o) => now - o.t < 220);
            for (const o of gone) {
              live = true;
              const k = (now - o.t) / 220;
              g.globalAlpha = 1 - k;
              tile(g, "t" + (o.p * 5 + (o.p / W | 0) * 3) % 4, cx(o.p) + k * 5, cy(o.p) + k * k * 22, "#1f6f78", 1 - k * 0.3, 1);
              g.globalAlpha = 1;
            }
            const gleam = (x, y, w, h, u, v, a) => {
              g.save();
              g.beginPath();
              g.rect(x, y, w, h);
              g.clip();
              g.globalCompositeOperation = "lighter";
              const r = g.createRadialGradient(u, v, 0, u, v, 58);
              r.addColorStop(0, `rgba(255,236,170,${a})`);
              r.addColorStop(1, "rgba(255,220,130,0)");
              g.fillStyle = r;
              g.fillRect(x, y, w, h);
              g.restore();
            };
            for (const o of shine) {
              const k = (now - o.t) / 520;
              if (k < 0 || k > 1) continue;
              const e = ease(k), a = Math.sin(k * Math.PI) * 0.75;
              o.i < H ? gleam(X, Y + o.i * C, W * C, C, X + e * W * C, Y + (o.i + 0.5) * C, a) : gleam(X + (o.i - H) * C, Y, C, H * C, X + (o.i - H + 0.5) * C, Y + e * H * C, a);
            }
            if (show && !api.calm) {
              const k = (now - show - 1150) / 620;
              if (k < 1) live = true;
              if (k > 0 && k < 1) {
                g.save();
                g.beginPath();
                g.rect(X, Y, W * C, H * C);
                g.clip();
                g.globalCompositeOperation = "lighter";
                const u = X - 160 + k * (W * C + 480), r = g.createLinearGradient(u - 70, 0, u + 70, 60);
                r.addColorStop(0, "rgba(255,240,190,0)");
                r.addColorStop(0.5, "rgba(255,240,190,.5)");
                r.addColorStop(1, "rgba(255,240,190,0)");
                g.fillStyle = r;
                g.fillRect(X, Y, W * C, H * C);
                g.restore();
              }
            }
            if (paint?.at !== void 0 && paint.at !== paint.p0) {
              const n = Math.abs(paint.at - paint.p0) / (paint.axis === 2 ? W : 1) + 1, u = Math.max(24, Math.min(406, cx(paint.at))), v = Math.max(150, cy(paint.at) - 52);
              g.fillStyle = "#2b1b10";
              g.beginPath();
              g.arc(u, v, 19, 0, 7);
              g.fill();
              g.fillStyle = "#ffe3a0";
              g.font = "700 20px T,sans-serif";
              g.fillText(n, u, v + 1.5);
            }
            if (bad) {
              if (!api.pulse(g, cx(bad.p), cy(bad.p), 15, now - bad.t, bad.c || "#e0341f")) bad = null;
              else live = true;
            }
            return live;
          }
        };
        function tile(g, v, x, y, col, s, fx, lit) {
          const from = lit ? b.pack.sheet : b.pack.dim, key = v + col + (lit ? "l" : "") + (api.night ? "n" : "");
          let c = tints.get(key);
          if (!c || c.src !== from) {
            const q = b.pack.map[v];
            c = document.createElement("canvas");
            c.width = q[2];
            c.height = q[3];
            c.src = from;
            const u = c.getContext("2d");
            u.drawImage(from, q[0], q[1], q[2], q[3], 0, 0, q[2], q[3]);
            u.globalCompositeOperation = "multiply";
            u.fillStyle = col;
            u.fillRect(0, 0, q[2], q[3]);
            u.globalCompositeOperation = "destination-in";
            u.drawImage(from, q[0], q[1], q[2], q[3], 0, 0, q[2], q[3]);
            tints.set(key, c);
          }
          const w = C * s * 1.03;
          g.fillStyle = "rgba(40,24,14,.28)";
          g.fillRect(x - w * fx / 2 + 3.5, y - w / 2 + 4.5, (w - 4) * fx, w - 4);
          g.drawImage(c, x - w * fx / 2, y - w / 2, w * fx, w);
        }
      }
    };
  }
});

// ../../../tmp/mind-release/games/mosaic/main.js
import { start } from "../../engines/coast/1/shell.js";

// ../../../tmp/mind-release/games/mosaic/stages.js
var stages_default = [
  { "art": ".l..yy.y..y..rrrr..yyy.kyyk.yy...kyyk.....rrrrrr.ll..wwww.l.l..rrrr.l..l.wwww...l.rrrrrr..l.wwwkww....wwwkww...rrrrkrrr.ggssssssggtttltttltt", "passes": 22, "suppose": 1, "hr": [], "hc": [3, 4, 6] },
  { "art": ".o...l.o...oo...oo...ooooooo...okooook...ooopooo....oowwoo..l..oooo..ol.oooooo.o.oowwwooo..oowwwooo..oowwwooo..oowwwoo...ooooooo..oo.oo.ooo.", "passes": 26, "suppose": 5, "hr": [0, 1, 2, 3, 4, 7, 12], "hc": [] },
  { "art": "....k...ll..l.krr....l.wk..l....wwkww..l..wwkwww...wwwkwww...wwwkwwww.wwwwkwwww.....k.....rrrrrrrrrr.rrrrrrrr...rrrrrr..tltttlttlt..tt..tt..", "passes": 24, "suppose": 2, "hr": [4, 5, 6, 8, 10, 11, 13], "hc": [] },
  { "art": "l....y....l...yyy..l.l...y.ll..l..yyy...y..yyyyy..yy.yy.yyoo.yyyy.yy.o..yyoyyy.ol..yoyyy.ol..yoyyyool.yyoyy.y.l.yyoyy.y...yyyyyyy....kkkkk.l", "passes": 35, "suppose": 1, "hr": [], "hc": [4, 6, 8] },
  { "art": "l.gg...gg..gggg.gggggg..ggg..gg.gggggg...ggg.kggg..gg.okk.gg.g..okko.gl.l.kko...l...kk..l..l.kk.l......kk...ll...kk......sskkkss..ssssssssss", "passes": 38, "suppose": 4, "hr": [1, 7, 12], "hc": [] },
  { "art": ".l.kkk......kwwkk.l..yykwkkk...y.wwkkk.l...w.wkkk...wwwwkkk...wwwwkkkk..wwwkkk.kl..wwwkk.k.l..wwkkkkl...yy.kkk...yyy..kk.kkkkkkkkkl......kk.", "passes": 39, "suppose": 4, "hr": [], "hc": [7] },
  { "art": ".....kk...l...k..k.......kk.l.ll.rrrr.....rrrrrr.l.kkkkkkkk...kyyyyk....kyooyk...kkyooykk.l.kyyyyk....kkkkkk..l..rrrr..l.rrrrrrrr...kk..k...", "passes": 39, "suppose": 3, "hr": [6, 7, 13], "hc": [] },
  { "art": "l...kk.l.....k..k.l.....kk.....kkkkkkkk.l...kk...l....kk........kk....k...kk...kkk..kk..kkkkk.kk.kkk.kk.kk.kk..kkkkkkkk...kkkkkk...l..kk..l.", "passes": 40, "suppose": 2, "hr": [2, 10], "hc": [] },
  { "art": ".l.gg.......gkkg......gggg....g..gg..gg.ggttttggg..gtkttkt....tkkttt...ttttkkt...tkttktt.l.ttkttt.g..gtttt.ggggg.tt...ggg...g.........gg....", "passes": 44, "suppose": 7, "hr": [], "hc": [3, 6, 7] },
  { "art": "...l..oo.......ooo...l.yyyyy....yyyyyyyy.yyooyyooyywkyoyyo.yyyyyoyyo..oyyyoyyo.y.yyooyyooy..yyyyyyyy.l.yyyyy..l...oo.....l...o..l.l.l....l.l", "passes": 43, "suppose": 6, "hr": [1, 4, 5, 6], "hc": [] },
  { "art": "..yyyyyy...yyy..yyy..yy....yy..yy.rr.yy..yyy..yyy.l.yyyyyy...l..yy...l...yyyy.ll....yy..l.....yy...l..l.yyyyy...l.yy.yy...l.yyyy......yyyyyy", "passes": 48, "suppose": 7, "hr": [], "hc": [4, 5] },
  { "art": "ll.yyy..ll..yyyyy..l.yykyyyy..yyyyyyyy..y...yyyyy.....yyyyyo...yyyyyoo...yy.yyo....yy..y...l..yy.y.....l.yyy...yy...yy...y.yyyyy....yyyyy...", "passes": 59, "suppose": 8, "hr": [], "hc": [4, 5] }
];

// ../../../tmp/mind-release/games/mosaic/text.js
var text_default = {
  goal: "اكشف الصورة المخفية بالأرقام",
  unit: "حجرًا",
  brief: "الأرقام تخبرك كم حجرًا متجاورًا في كل سطر. أكمل الصورة المخفية",
  first: "الرقم يعني عدد الأحجار المتلاصقة في السطر",
  names: ["المنارة", "القط", "المركب", "الدلّة", "النخلة", "الصقر", "الفانوس", "المرساة", "السلحفاة", "السمكة", "المفتاح", "فرس البحر"],
  hidden: (i) => `صورة ${i + 1}`,
  secret: "مخفية",
  help: ["الرقم يعني عدد الأحجار المتلاصقة في السطر، وبين كل مجموعة وأخرى فراغ واحد على الأقل. تُقرأ أرقام الصفوف من اليسار إلى اليمين.", "علامة الاستفهام سطر ضاعت أرقامه، فاستنتجه من السطور التي تقطعه.", "اسحب إصبعك لوضع عدة أحجار. بدّل إلى «علامة» لتحديد الخانات الفارغة."],
  tips: [["runs", () => true, "رقمان في السطر يعنيان مجموعتين بينهما فراغ"], ["lost", (st) => st.hr.length + st.hc.length > 0, "علامة الاستفهام سطر ضاعت أرقامه، استنتجه من البقية"]],
  stone: "حجر",
  mark: "علامة",
  wrong: "هذه الخانة ليست صحيحة",
  settled: "في هذا السطر خانة محسومة",
  suppose: "افترض هذه الخانة، فأحد الفرضين يتناقض"
};

// ../../../tmp/mind-release/games/mosaic/main.js
start({ stages: stages_default, text: text_default, look: () => Promise.resolve().then(() => (init_look_modern(), look_modern_exports)) });
