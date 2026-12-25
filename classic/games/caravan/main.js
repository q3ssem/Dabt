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
  for (var name2 in all)
    __defProp(target, name2, { get: all[name2], enumerable: true });
};

// games/caravan/pieces.js
var SIZE, AT;
var init_pieces = __esm({
  "games/caravan/pieces.js"() {
    SIZE = [2043, 2485];
    AT = {
      "jar_1": [916, 4, 432, 756],
      "jar_2": [1352, 4, 432, 756],
      "jar_3": [4, 839, 432, 756],
      "stone_1": [1302, 2391, 180, 72],
      "stone_2": [1096, 2171, 180, 144],
      "stone_3": [4, 2171, 180, 216],
      "stone_4": [672, 1599, 180, 288],
      "ground": [1328, 839, 180, 360],
      "arch": [580, 839, 180, 576],
      "lintel": [4, 2391, 1200, 90],
      "clay": [144, 4, 768, 768],
      "palm": [904, 839, 420, 489],
      "handle": [924, 2171, 168, 172],
      "qirba": [1280, 2171, 108, 122],
      "star_dim": [1208, 2391, 90, 86],
      "star_lit": [1522, 2171, 126, 119],
      "star_end": [1392, 2171, 126, 120],
      "m4x4_l": [764, 839, 66, 558],
      "m4x4_r": [834, 839, 66, 558],
      "m4x4_b": [856, 1599, 816, 234],
      "m5x5_l": [440, 839, 66, 732],
      "m5x5_r": [510, 839, 66, 732],
      "m5x5_b": [4, 1933, 990, 234],
      "m5x6_l": [4, 4, 66, 831],
      "m5x6_r": [74, 4, 66, 831],
      "m5x6_b": [998, 1933, 915, 219],
      "hero_idle": [1512, 839, 330, 330],
      "hero_move": [4, 1599, 330, 330],
      "hero_happy": [338, 1599, 330, 330],
      "stop_done": [188, 2171, 180, 180],
      "stop_goal": [372, 2171, 180, 180],
      "stop_locked": [556, 2171, 180, 180],
      "stop_open": [740, 2171, 180, 180]
    };
  }
});

// games/caravan/rules.js
function pour(s, a, [k, i, j]) {
  const b = a.slice();
  if (k === "f") b[i] = s.jars[i];
  else if (k === "e") b[i] = 0;
  else {
    const n = Math.min(b[i], s.jars[j] - b[j]);
    b[i] -= n;
    b[j] += n;
  }
  return b;
}
function way(s, a) {
  const seen = /* @__PURE__ */ new Map([[a.join(), null]]), q = [a];
  for (let h = 0; h < q.length; h++) {
    const x = q[h];
    if (watered(s, x)) {
      const r = [];
      let k = x.join();
      while (seen.get(k)) {
        const [p, m] = seen.get(k);
        r.unshift(m);
        k = p;
      }
      return r;
    }
    for (const m of every(s)) if (can(s, x, m)) {
      const y = pour(s, x, m);
      if (!seen.has(y.join())) {
        seen.set(y.join(), [x.join(), m]);
        q.push(y);
      }
    }
  }
  return null;
}
function nexts(s, road) {
  const at = road[road.length - 1], lit = new Set(road), out = [];
  let back = -1;
  if (road.length > 1) {
    const p = road[road.length - 2], dx = Math.sign(p % COLS - at % COLS), dy = Math.sign((p / COLS | 0) - (at / COLS | 0));
    back = DIR.findIndex(([a, b]) => a === dx && b === dy);
  }
  DIR.forEach(([a, b], d) => {
    if (d === back) return;
    let x = at % COLS + a, y = (at / COLS | 0) + b;
    for (; x >= 0 && y >= 0 && x < COLS && y < ROWS; x += a, y += b) {
      const c = y * COLS + x;
      if (s.stars.includes(c) && !lit.has(c)) {
        if (c !== s.end || road.length === s.stars.length - 1) out.push(c);
        return;
      }
    }
  });
  return out;
}
function roads(s, road = [s.start], max = 2) {
  let n = 0, first = null, steps = 0;
  const r = road.slice(), go = () => {
    steps++;
    if (r.length === s.stars.length) {
      n++;
      first ||= r.slice();
      return;
    }
    for (const c of nexts(s, r)) {
      r.push(c);
      go();
      r.pop();
      if (n >= max) return;
    }
  };
  go();
  return { n, first, steps };
}
function faults(s, put) {
  const h = tops(s, put), over = [], step = [];
  h.forEach((v, i) => {
    if (v > s.cap[i]) over.push(i);
    const p = i ? h[i - 1] : s.entry;
    if (v && p && Math.abs(v - p) > 1) step.push(i);
  });
  const z = h[h.length - 1];
  if (z && Math.abs(z - s.to) > 1) step.push(h.length);
  return { over, step };
}
function laid(s, max = 2) {
  const n = s.base.length, put = new Array(n).fill(0), used = s.stones.map(() => false), seen = /* @__PURE__ */ new Set(), out = [], lay = [];
  let steps = 0;
  const go = (i) => {
    if (out.length >= max) return;
    steps++;
    if (i === n) {
      if (crossed(s, put)) {
        const k = put.join();
        if (!seen.has(k)) {
          seen.add(k);
          out.push(lay.map((q) => q.slice()));
        }
      }
      return;
    }
    const tried = /* @__PURE__ */ new Set();
    s.stones.forEach((t, j) => {
      if (used[j] || tried.has(String(t))) return;
      tried.add(String(t));
      for (const turn of Array.isArray(t) ? [0, 1] : [0]) {
        const v = Array.isArray(t) ? turn ? [t[1], t[0]] : t : [t];
        if (i + v.length > n) continue;
        v.forEach((x, k) => put[i + k] = x);
        const f = faults(s, put);
        if (!f.over.length && !f.step.some((x) => x < n || i + v.length === n)) {
          used[j] = true;
          lay.push([j, i, turn]);
          go(i + v.length);
          lay.pop();
          used[j] = false;
        }
        v.forEach((x, k) => put[i + k] = 0);
      }
    });
  };
  go(0);
  return { out, steps };
}
function slide(s, full, cells) {
  const k = ([r, c]) => r * s.W + c;
  if (cells.some(([r, c]) => r < 0 || c < 0 || r >= s.H || c >= s.W)) return "out";
  if (cells.some((x) => s.off.includes(k(x)))) return "hole";
  if (cells.some((x) => full.has(k(x)))) return "on";
  return cells.some(([r, c]) => {
    for (let a = 0; a < r; a++) if (full.has(a * s.W + c)) return true;
    return false;
  }) ? "way" : "";
}
function mended(s, max = 2) {
  const N = s.W * s.H, full = new Set(s.off), used = s.pieces.map(() => false), forms = s.pieces.map((p) => {
    const o = [];
    let q = placeAt(p, 0, 0);
    for (let i = 0; i < 4; i++) {
      q = turnPiece(q);
      if (!o.some((x) => String(x) === String(q))) o.push(q);
    }
    return o;
  }), name2 = forms.map((f) => f.map(String).sort()[0]), out = [], lay = [];
  let steps = 0;
  const go = () => {
    if (out.length >= max) return;
    steps++;
    let e = 0;
    while (e < N && full.has(e)) e++;
    if (e === N) {
      out.push(lay.map((x) => x));
      return;
    }
    const r = e / s.W | 0, c = e % s.W, tried = /* @__PURE__ */ new Set();
    forms.forEach((f, j) => {
      if (used[j] || tried.has(name2[j])) return;
      tried.add(name2[j]);
      for (const q of f) {
        const cells = placeAt(q, r, c - q[0][1]);
        if (cells.some(([a, b]) => b < 0 || b >= s.W || a >= s.H || full.has(a * s.W + b))) continue;
        cells.forEach(([a, b]) => full.add(a * s.W + b));
        used[j] = true;
        lay.push([j, cells]);
        go();
        lay.pop();
        used[j] = false;
        cells.forEach(([a, b]) => full.delete(a * s.W + b));
      }
    });
  };
  go();
  return { out, steps };
}
function order(s, lay) {
  const left = lay.slice(), full = /* @__PURE__ */ new Set(), out = [];
  while (left.length) {
    const i = left.findIndex(([, c], k) => !slide(s, full, c) && left.every(([, d], q) => q === k || !d.some(([r, b]) => c.some(([a, e]) => e === b && a < r))));
    if (i < 0) return null;
    const x = left.splice(i, 1)[0];
    x[1].forEach(([r, c]) => full.add(r * s.W + c));
    out.push(x);
  }
  return out;
}
var can, watered, every, DIR, COLS, ROWS, tops, crossed, turnPiece, placeAt;
var init_rules = __esm({
  "games/caravan/rules.js"() {
    can = (s, a, [k, i, j]) => k === "f" ? !s.dry && a[i] < s.jars[i] : k === "e" ? !s.dry && a[i] > 0 : i !== j && a[i] > 0 && a[j] < s.jars[j];
    watered = (s, a) => s.dry ? a.filter((v) => v === s.want).length >= (s.twice ? 2 : 1) : a.includes(s.want);
    every = (s) => {
      const l = [];
      s.jars.forEach((_, i) => {
        l.push(["f", i], ["e", i]);
        s.jars.forEach((_2, j) => i !== j && l.push(["p", i, j]));
      });
      return l;
    };
    DIR = [[0, -1], [1, 0], [0, 1], [-1, 0]];
    COLS = 6;
    ROWS = 8;
    tops = (s, put) => put.map((t, i) => t ? s.base[i] + t : 0);
    crossed = (s, put) => put.every(Boolean) && ((f) => !f.over.length && !f.step.length)(faults(s, put));
    turnPiece = (p) => {
      const q = p.map(([r, c]) => [c, -r]), a = Math.min(...q.map((x) => x[0])), b = Math.min(...q.map((x) => x[1]));
      return q.map(([r, c]) => [r - a, c - b]).sort((x, y) => x[0] - y[0] || x[1] - y[1]);
    };
    placeAt = (p, r, c) => p.map(([a, b]) => [a + r, b + c]);
  }
});

// games/caravan/road.js
var AT2;
var init_road = __esm({
  "games/caravan/road.js"() {
    AT2 = {
      "channel_panel": [856, 4, 600, 600],
      "drain": [1734, 2028, 165, 165],
      "exit_gate": [278, 2028, 204, 198],
      "frond_1": [4, 4, 138, 660],
      "frond_2": [146, 4, 138, 660],
      "frond_3": [288, 4, 138, 660],
      "frond_4": [430, 4, 138, 660],
      "frond_5": [572, 4, 138, 660],
      "frond_6": [714, 4, 138, 660],
      "grain": [830, 2242, 60, 60],
      "heap_1": [1076, 1808, 270, 210],
      "heap_2": [1350, 1808, 270, 210],
      "heap_3": [1624, 1808, 270, 210],
      "heap_4": [4, 2028, 270, 210],
      "hole": [1178, 1272, 252, 252],
      "hole_wide": [1434, 1272, 504, 252],
      "knock_off": [276, 2242, 108, 108],
      "knock_on": [388, 2242, 108, 108],
      "layer_sand": [894, 2242, 162, 34],
      "layer_stone_1": [1060, 2242, 174, 34],
      "layer_stone_2": [1238, 2242, 174, 34],
      "mark_hollow": [500, 2242, 120, 102],
      "mark_solid": [624, 2242, 84, 84],
      "mat_panel": [1460, 4, 600, 600],
      "pit": [4, 1808, 1068, 216],
      "plank_left": [486, 2028, 204, 174],
      "plank_mid": [694, 2028, 204, 174],
      "plank_right": [902, 2028, 204, 174],
      "plug_1": [4, 1552, 252, 252],
      "plug_2": [260, 1552, 252, 252],
      "plug_3": [516, 1552, 252, 252],
      "plug_wide": [772, 1552, 504, 252],
      "rail": [4, 2372, 1080, 33],
      "sand_panel": [4, 668, 600, 600],
      "sand_tray": [4, 1272, 1170, 276],
      "sill": [712, 2242, 114, 69],
      "silt_1": [1903, 2028, 132, 126],
      "silt_2": [4, 2242, 132, 126],
      "silt_3": [140, 2242, 132, 126],
      "tower_foot": [1088, 2372, 204, 26],
      "wall_panel": [608, 668, 600, 600],
      "window_left": [1110, 2028, 204, 174],
      "window_mid": [1318, 2028, 204, 174],
      "window_right": [1526, 2028, 204, 174]
    };
  }
});

// games/caravan/rules-road.js
function weave(s, moves) {
  let p = Array.from({ length: s.n }, (_, i) => [i, 0]);
  const rows = [p];
  for (const [side, c] of moves) {
    p = p.slice();
    const [x, t] = side ? p.pop() : p.shift();
    p.splice(c, 0, [x, x === s.fold ? t ^ 1 : t]);
    rows.push(p);
  }
  return rows;
}
function plait(s, moves = [], max = 2) {
  const out = [], go = (m) => {
    if (out.length >= max || torn(s, m).length) return;
    if (m.length === s.rows) return void out.push(m);
    for (const q of plaits(s)) go([...m, q]);
  };
  go(moves.slice());
  return out;
}
function units(s) {
  const u = [];
  for (let i = 0; i < s.H * s.W; i++) {
    const q = s.two.find((p) => p[1] === i);
    u.push(q ? q[0] : i);
  }
  return u;
}
function hollows(s, max = 2) {
  const u = [...new Set(units(s))], R = s.knocks.map((k) => [round(s, k), k[2]]), a = {}, out = [];
  const go = (i) => {
    if (out.length >= max) return;
    if (i === u.length) return void out.push(u.filter((x) => a[x]));
    for (const v of [0, 1]) {
      a[u[i]] = v;
      if (R.every(([q, n]) => {
        if (!q.includes(u[i])) return true;
        let lo = 0, hi = 0;
        for (const x of q) {
          if (a[x] === void 0) hi++;
          else {
            lo += a[x];
            hi += a[x];
          }
        }
        return lo <= n && n <= hi;
      })) go(i + 1);
      a[u[i]] = void 0;
    }
  };
  go(0);
  return out;
}
function run(s, h, x) {
  const road = [x];
  for (; ; ) {
    let b = -1;
    for (const y of s.out[x]) if (h[x] - h[y] >= (s.bar?.[0] === x && s.bar[1] === y ? 2 : 1) && (b < 0 || h[y] < h[b])) b = y;
    if (b < 0) return road;
    road.push(x = b);
  }
}
function poured(s, acts) {
  const h = s.base.slice();
  for (const [j, x] of acts) for (let k = s.heaps[j]; k; k--) h[run(s, h, x).at(-1)]++;
  return h;
}
function pours(s, from = [], max = 99) {
  const out = [], go = (p) => {
    if (out.length >= max) return;
    const h = poured(s, p);
    if (h.some((v, i) => v - s.base[i] > s.want[i])) return;
    if (p.length === s.heaps.length) return void out.push(p);
    const seen = /* @__PURE__ */ new Set();
    s.heaps.forEach((n, j) => {
      if (seen.has(n) || p.some((q) => q[0] === j)) return;
      seen.add(n);
      for (const x of s.rows[0]) go([...p, [j, x]]);
    });
  };
  go(from.slice());
  return out;
}
function slides(s, a, b, to) {
  if (to < 0 || to > 2 || to === a.p[b]) return false;
  const d = Math.sign(to - a.p[b]);
  for (let v = a.p[b] + d; ; v += d) {
    if (shut(s, b, v)) return false;
    if (v === to) return true;
  }
}
function push(s, a, b, to) {
  const d = to - a.p[b];
  return { p: a.p.map((v, i) => i === b ? to : v), q: a.q.map((x) => x && x[0] === b + 1 ? [x[0], x[1] + d] : x) };
}
function climbs(s, a, i, d) {
  const x = a.q[i];
  if (!x) return false;
  const [l, c] = x, n = s.boards.length;
  if (d < 0) return l > 1 && s.boards[l - 2].includes(c - a.p[l - 2]) && !taken(a, l - 1, c);
  return l === n ? c === s.exit : s.boards[l].includes(c - a.p[l]) && !taken(a, l + 1, c);
}
function service(s, a = begin(s)) {
  const seen = /* @__PURE__ */ new Map([[name(a), null]]), q = [a];
  for (let h = 0; h < q.length; h++) {
    const x = q[h];
    if (clean(s, x)) {
      const r = [];
      let k = name(x);
      while (seen.get(k)) {
        const [p, m] = seen.get(k);
        r.unshift(m);
        k = p;
      }
      r.size = seen.size;
      return r;
    }
    const put = (y, m) => {
      const k = name(y);
      if (!seen.has(k)) {
        seen.set(k, [name(x), m]);
        q.push(y);
      }
    };
    s.boards.forEach((_, b) => {
      for (let v = 0; v < 3; v++) if (slides(s, x, b, v)) put(push(s, x, b, v), ["b", b, v]);
    });
    x.q.forEach((_, i) => {
      for (const d of [1, -1]) if (climbs(s, x, i, d)) put(climb(s, x, i, d), ["s", i, d]);
    });
  }
  return null;
}
var plaits, face, torn, woven, round, agrees, rests, begin, shut, taken, climb, clean, name;
var init_rules_road = __esm({
  "games/caravan/rules-road.js"() {
    plaits = (s) => {
      const o = [];
      for (let c = 1; c < s.n - 1; c++) o.push([0, c], [1, c]);
      return o;
    };
    face = (s, [x, t]) => x === s.fold && t ? s.n : x;
    torn = (s, moves) => {
      const w = weave(s, moves);
      return s.marks.map((m, i) => [m, i]).filter(([[r, c, f]]) => r < moves.length && face(s, w[r + 1][c]) !== f).map((q) => q[1]);
    };
    woven = (s, moves) => moves.length === s.rows && !torn(s, moves).length;
    round = (s, [r, c]) => {
      const u = units(s), a = r * s.W + c;
      return [...new Set([a, a + 1, a + s.W, a + s.W + 1].map((i) => u[i]))];
    };
    agrees = (s, on) => s.knocks.every((k) => round(s, k).filter((u) => on.has(u)).length === k[2]);
    rests = (s, h) => h.every((v, i) => v - s.base[i] === s.want[i]);
    begin = (s) => ({ p: s.home.slice(), q: s.silt.map((c) => [0, c]) });
    shut = (s, b, v) => s.drain?.[0] === b && s.drain[1] === v;
    taken = (a, l, c) => a.q.some((x) => x && x[0] === l && x[1] === c);
    climb = (s, a, i, d) => ({ p: a.p, q: a.q.map((x, k) => k !== i ? x : d > 0 && x[0] === s.boards.length ? null : [x[0] + d, x[1]]) });
    clean = (s, a) => a.q.every((x) => !x) && a.p.every((v, i) => v === s.home[i]);
    name = (a) => a.p.join("") + "|" + a.q.map((x) => x ? x.join("") : "x").sort().join();
  }
});

// games/caravan/look-road.js
import { $, sc, pic, clamp, wait, snd, buzz, still, night, scene, el, say, tool, muteTool, fx, scale, glow } from "../../engines/city/1/base.js";
function nine(g, P, n, x, y, w, h, c, k) {
  const [a, b, W, H] = AT2[n], q = c * k, X = [[a, c, x, q], [a + c, W - 2 * c, x + q - 0.3, w - 2 * q + 0.6], [a + W - c, c, x + w - q, q]], Y = [[b, c, y, q], [b + c, H - 2 * c, y + q - 0.3, h - 2 * q + 0.6], [b + H - c, c, y + h - q, q]];
  for (const [sy, sh, dy, dh] of Y) for (const [sx, sw, dx, dw] of X) g.drawImage(P, sx, sy, sw, sh, dx, dy, dw, dh);
}
function table(bg, o, ui) {
  const t = scene(bg), dark = t === "day", K = Math.min(3, (devicePixelRatio || 1) * scale), cv = el("canvas", "jars");
  cv.width = 430 * K;
  cv.height = 932 * K;
  const g = cv.getContext("2d"), w = el("div", "want");
  w.style.top = "108px";
  const line = el("span", "", w);
  let raf = 0, dead = false, pid = null, P = null;
  paints((i) => {
    P = i;
  });
  const at = (e) => {
    const r = cv.getBoundingClientRect();
    return [(e.clientX - r.left) / scale, (e.clientY - r.top) / scale];
  }, loop = (now) => {
    if (dead) return;
    g.setTransform(K, 0, 0, K, 0, 0);
    g.clearRect(0, 0, 430, 932);
    g.lineJoin = g.lineCap = "round";
    if (P) o.paint(g, now, P);
    raf = requestAnimationFrame(loop);
  };
  cv.onpointerdown = (e) => {
    if (pid !== null) return;
    snd.wake();
    if (o.down(...at(e))) {
      pid = e.pointerId;
      try {
        cv.setPointerCapture(pid);
      } catch {
      }
    }
  };
  cv.onpointermove = (e) => {
    if (e.pointerId === pid) o.move?.(...at(e));
  };
  cv.onpointerup = cv.onpointercancel = (e) => {
    if (e.pointerId !== pid) return;
    pid = null;
    o.up?.(...at(e), e.type === "pointercancel");
  };
  tool("undo", 75, ui.word("undo"), o.undo, dark);
  tool("reset", 168, ui.word("reset"), o.reset, dark);
  tool("hint", 262, ui.word("hint"), o.hint, dark);
  muteTool(355, dark);
  raf = requestAnimationFrame(loop);
  return { tell: (x) => {
    line.textContent = x;
  }, stop() {
    dead = true;
    cancelAnimationFrame(raf);
  }, get dead() {
    return dead;
  } };
}
function sign(g, k, x, y, r, col) {
  g.beginPath();
  if (k === 0) g.arc(x, y, r * 0.8, 0, 7);
  else if (k === 1) for (let i = 0; i < 4; i++) g.lineTo(x + Math.cos(i * 1.5708) * r, y + Math.sin(i * 1.5708) * r);
  else if (k === 2) for (let i = 0; i < 3; i++) g.lineTo(x + Math.cos(i * 2.0944 - 1.5708) * r, y + Math.sin(i * 2.0944 - 1.5708) * r + r * 0.15);
  else if (k === 3) g.rect(x - r * 0.72, y - r * 0.72, r * 1.44, r * 1.44);
  else if (k === 4) {
    g.rect(x - r, y - r * 0.3, r * 2, r * 0.6);
    g.rect(x - r * 0.3, y - r, r * 0.6, r * 2);
  } else for (let i = 0; i < 10; i++) {
    const q = i % 2 ? r * 0.45 : r * 1.05;
    g.lineTo(x + Math.cos(i * 0.6283 - 1.5708) * q, y + Math.sin(i * 0.6283 - 1.5708) * q);
  }
  g.closePath();
  g.fillStyle = col;
  g.fill();
}
function mat(st, idx, ui) {
  const W = Math.min(74, 350 / st.n), H = Math.min(56, 440 / st.rows), X = 215 - st.n * W / 2, Y = 214, cx = (c) => X + (c + 0.5) * W, ry = (r) => Y + r * H;
  let did = (ui.mid?.did || []).slice(), n = ui.mid?.n || 0, hold = null, grow = 1, done = false, auto = false, flash = null;
  const keep = () => {
    ui.moves(n);
    T.tell(ui.word("rowsLeft", st.rows - did.length));
    ui.keep({ did, n });
  };
  function strand(g, P, q, x0, y0, x1, y1, w) {
    const [a, b, W2, H2] = AT2["frond_" + (face(st, q) + 1)], m = (y0 + y1) / 2, N = Math.max(1, Math.ceil((Math.abs(x1 - x0) * 1.3 + Math.abs(y1 - y0)) / 7)), p = (t) => {
      const u = 1 - t;
      return [u * u * u * x0 + 3 * u * u * t * x0 + 3 * u * t * t * x1 + t * t * t * x1, u * u * u * y0 + 3 * u * u * t * m + 3 * u * t * t * m + t * t * t * y1];
    }, z = W2 / w;
    g.lineCap = "butt";
    g.strokeStyle = "#2f190b";
    g.lineWidth = w + 3.4;
    g.beginPath();
    g.moveTo(x0, y0);
    g.bezierCurveTo(x0, m, x1, m, x1, y1);
    g.stroke();
    g.lineCap = "round";
    let v = (y0 - Y + 90) * z, o = p(0);
    for (let i = 1; i <= N; i++) {
      const e = p(i / N), dx = e[0] - o[0], dy = e[1] - o[1], len = Math.hypot(dx, dy), more = N > 1 && x0 !== x1 ? 4 : 0.4, sh = Math.min(58, (len + more * 2) * z);
      g.save();
      g.translate(o[0], o[1]);
      g.rotate(Math.atan2(dy, dx) - Math.PI / 2);
      g.drawImage(P, a, b + (v + 600 - more * z) % (H2 - 60), W2, sh, -w / 2, -more, w, sh / z);
      g.restore();
      v += len * z;
      o = e;
    }
  }
  const mark = (g, k, x, y, r) => {
    sign(g, k, x, y, r + 2.4, FACE[k][1] === "#5b3508" || FACE[k][1] === "#8a4a1c" ? "#fff3d6" : "#2f190b");
    sign(g, k, x, y, r, FACE[k][1]);
  };
  const kept2 = document.createElement("canvas"), kg = kept2.getContext("2d");
  let keptAs = "";
  function row(g, P, R, r, k, w, L) {
    if (!r) {
      R[0].forEach((q, c) => strand(g, P, q, cx(c), ry(0) - 50, cx(c), ry(0), w));
      if (!L) R[0].forEach((q, c) => strand(g, P, q, cx(c), ry(0) - 0.5, cx(c), ry(0) + 13, w));
      return;
    }
    const [side, to] = did[r - 1], from = side ? st.n - 1 : 0, prev = R[r - 1].map((q) => q[0]), y0 = ry(r - 1), y1 = ry(r), over = [], under = [];
    R[r].forEach((q, c) => {
      const p = prev.indexOf(q[0]);
      if (c === to) return;
      ((side ? from - p : p - from) % 2 ? under : over).push([q, p, c]);
    });
    const go = ([q, p, c]) => strand(g, P, q, cx(p), y0, mix(cx(p), cx(c), k), mix(y0, y1, k), w);
    under.forEach(go);
    go([R[r][to], from, to]);
    over.forEach(go);
    if (r === L && k >= 1) R[r].forEach((q, c) => strand(g, P, q, cx(c), y1 - 0.5, cx(c), y1 + 13, w));
  }
  function paint(g, now, P) {
    const R = weave(st, did), bad = torn(st, did), w = W * 0.64, L = did.length, last = grow < 1 ? L - 1 : L, key = last + ":" + did.slice(0, last).join();
    nine(g, P, "mat_panel", X - 24, Y - 76, st.n * W + 48, H * st.rows + 124, 62, 0.4);
    st.marks.forEach(([r, c, f]) => {
      if (r < L) return;
      const x = cx(c), y = ry(r + 1), h = H * 0.82, [a, b, W0] = AT2["frond_" + (f + 1)];
      g.save();
      g.beginPath();
      g.roundRect(x - w / 2, y - h / 2, w, h, 7);
      g.clip();
      g.fillStyle = "#fff";
      g.fillRect(x - w, y - h, w * 2, h * 2);
      g.globalAlpha = 0.62;
      g.drawImage(P, a, b + 40, W0, h * W0 / w, x - w / 2, y - h / 2, w, h);
      g.restore();
      g.setLineDash([5, 4]);
      g.strokeStyle = "#5b3719";
      g.lineWidth = 2.4;
      g.beginPath();
      g.roundRect(x - w / 2, y - h / 2, w, h, 7);
      g.stroke();
      g.setLineDash([]);
      mark(g, f, x, y, 9);
    });
    for (let r = 1; r <= st.rows; r++) for (let c = 0; c < st.n; c++) if (r > L && !st.marks.some((m) => m[0] === r - 1 && m[1] === c)) {
      g.fillStyle = "#7a4a2048";
      g.beginPath();
      g.arc(cx(c), ry(r), 3.2, 0, 7);
      g.fill();
    }
    if (key !== keptAs || kept2.width !== g.canvas.width) {
      keptAs = key;
      kept2.width = g.canvas.width;
      kept2.height = g.canvas.height;
      const K = kept2.width / 430;
      kg.setTransform(K, 0, 0, K, 0, 0);
      for (let r = 0; r <= last; r++) row(kg, P, R, r, 1, w, last);
    }
    g.drawImage(kept2, 0, 0, 430, 932);
    if (last < L) row(g, P, R, L, ease(grow), w, L);
    R.forEach((q, r) => q.forEach((q2, c) => {
      if (r < L || grow >= 1) mark(g, face(st, q2), cx(c), ry(r) - (r ? 0 : 26), 8.5);
    }));
    for (const i of bad) {
      const [r, c, f] = st.marks[i], x = cx(c), y = ry(r + 1);
      g.strokeStyle = "#fff4dc";
      g.lineWidth = 8;
      g.beginPath();
      g.arc(x, y, 19, 0, 7);
      g.stroke();
      g.strokeStyle = "#d8321a";
      g.lineWidth = 4.5;
      g.stroke();
      g.beginPath();
      g.arc(x + 17, y - 15, 11, 0, 7);
      g.fillStyle = FACE[f][0];
      g.fill();
      g.strokeStyle = "#fff4dc";
      g.lineWidth = 2;
      g.stroke();
      sign(g, f, x + 17, y - 15, 6, FACE[f][1]);
    }
    if (!done && L < st.rows && grow >= 1) {
      const y = ry(L), f = flash && now < flash.t ? flash.m : null;
      for (const s of [0, 1]) {
        const x = cx(s ? st.n - 1 : 0) + (s ? 1 : -1) * (W * 0.62), a = still() ? 0 : Math.sin(now / 260) * 3, d = s ? -1 : 1;
        if (hold && hold.s !== s) continue;
        g.fillStyle = f?.[0] === s ? "#e8542c" : "#8a3c14";
        g.beginPath();
        g.moveTo(x + d * (a + 6), y + 14);
        g.lineTo(x + d * (a - 6), y + 5);
        g.lineTo(x + d * (a - 6), y + 23);
        g.closePath();
        g.fill();
      }
      const c = hold ? spot() : f ? f[1] : -1;
      if (hold || f) for (let q = 1; q < st.n - 1; q++) box(g, cx(q) - w / 2 - 4, y + H * 0.5, w + 8, H * 0.62, 8, q === c ? "#ffd84fcc" : "#ffd84f33", q === c ? "#8a5526" : "#8a552677", 2);
      if (hold) {
        const q = R[L][hold.s ? st.n - 1 : 0], q2 = q[0] === st.fold ? [q[0], q[1] ^ 1] : q;
        strand(g, P, q2, cx(hold.s ? st.n - 1 : 0), y, hold.x, Math.max(y + 16, hold.y), w);
        mark(g, face(st, q2), hold.x, Math.max(y + 16, hold.y) - 8, 10);
      }
    }
  }
  const spot = () => {
    const c = Math.round((hold.x - X) / W - 0.5);
    return hold.far && hold.y > ry(did.length) - 30 && c >= 1 && c < st.n - 1 ? c : -1;
  };
  async function lay(m, quiet) {
    did.push(m);
    if (!quiet) n++;
    grow = 0;
    snd.air(1500, 700, 0.12, 0, 0.16);
    snd.tone(260 + did.length * 24, 300 + did.length * 24, 0.09, 0.05, "triangle", 0.2);
    buzz(6);
    const t0 = performance.now(), D = still() ? 1 : 300;
    if (!quiet) keep();
    else T.tell(ui.word("rowsLeft", st.rows - did.length));
    if (woven(st, did)) done = true;
    await new Promise((ok) => {
      const go = (now) => {
        grow = clamp((now - t0) / D, 0, 1);
        grow < 1 && !T.dead ? requestAnimationFrame(go) : ok();
      };
      requestAnimationFrame(go);
    });
    if (T.dead) return;
    const bad = torn(st, did);
    if (bad.some((i) => st.marks[i][0] === did.length - 1)) {
      no();
      say(ui.word("tornMat"));
    } else if (did.length === st.rows && !done) say(ui.word("tornMat"));
    if (done) end(T, ui, n, st, quiet);
  }
  const free = () => !done && !auto && grow >= 1;
  const T = table("r_palm", {
    paint,
    down(x, y) {
      if (!free() || did.length >= st.rows) return;
      flash = null;
      const fy = ry(did.length);
      if (y < fy - 70 || y > fy + 66) return;
      const s = Math.abs(x - cx(0)) < W * 0.75 ? 0 : Math.abs(x - cx(st.n - 1)) < W * 0.75 ? 1 : -1;
      if (s < 0) return say(ui.word("ends"));
      hold = { s, x, y, x0: x, far: false };
      snd.tap();
      return true;
    },
    move(x, y) {
      if (!hold) return;
      hold.x = x;
      hold.y = y;
      if (Math.abs(x - hold.x0) > 10) hold.far = true;
    },
    up(x, y, off) {
      if (!hold) return;
      const c = off ? -1 : spot(), s = hold.s;
      hold = null;
      if (c > 0) lay([s, c]);
    },
    undo() {
      if (!free() || !did.length) return;
      did.pop();
      snd.tap();
      keep();
    },
    reset() {
      if (!free()) return;
      did = [];
      n = 0;
      snd.tap();
      keep();
    },
    hint() {
      if (!free()) return;
      const w = plait(st, did, 1)[0];
      if (!w) {
        say(ui.word("wrong"));
        return glow(sc.querySelector(".tb"));
      }
      if (w[did.length]) flash = { m: w[did.length], t: performance.now() + 2800 };
    }
  }, ui);
  ui.moves(n);
  T.tell(ui.word("rowsLeft", st.rows - did.length));
  return { stop: T.stop, get s() {
    return { did, done };
  }, answer: () => plait(st, [], 1)[0], from: (s) => [cx(s ? st.n - 1 : 0), ry(did.length) + 6], to: (c) => [cx(c), ry(did.length) + H], async solve() {
    if (!free()) return;
    auto = true;
    did = [];
    for (const m of plait(st, [], 1)[0]) {
      if (T.dead) return;
      await wait(still() ? 20 : 260);
      await lay(m, true);
    }
  } };
}
function echo(st, idx, ui) {
  const C = Math.min(84, 392 / st.W, 470 / st.H), X = 215 - st.W * C / 2, Y = 196 + (470 - st.H * C) / 2, U = units(st), sx = (i) => X + i % st.W * C, sy = (i) => Y + (i / st.W | 0) * C, kx = (k) => X + (k[1] + 1) * C, ky = (k) => Y + (k[0] + 1) * C, need = hollows(st, 1)[0];
  let mark = { ...ui.mid?.mark || {} }, heard = new Set(ui.mid?.heard || []), log = [], n = ui.mid?.n || 0, done = false, auto = false, wave = null, out = 0, flash = null;
  const on = () => new Set(Object.keys(mark).filter((u) => mark[u] === 1).map(Number)), keep = () => {
    ui.moves(n);
    tell();
    ui.keep({ mark, heard: [...heard], n });
  }, tell = () => T.tell(heard.size < st.knocks.length ? ui.word("knocksLeft", st.knocks.length - heard.size) : ui.word("markThem"));
  function paint(g, now, P) {
    const H = on(), pull = out ? clamp((now - out) / 700, 0, 1) : 0;
    nine(g, P, "wall_panel", X - 16, Y - 16, st.W * C + 32, st.H * C + 32, 82, 0.3);
    for (let i = 0; i < st.H * st.W; i++) {
      const u = U[i], m = mark[u], p = st.two.find((q) => q[0] === i), x = sx(i), y = sy(i);
      if (st.two.some((q) => q[1] === i)) continue;
      const w = p ? C * 2 : C, hit = wave && now - wave.t < 420 && round(st, st.knocks[wave.k]).includes(u), sh = hit && !still() ? Math.sin(now / 22) * 1.6 : 0, gone = done && need.includes(u);
      if (gone) {
        stamp(g, P, p ? "hole_wide" : "hole", x + 1, y + 1, w - 2, C - 2);
        g.globalAlpha = 1 - pull;
      }
      stamp(g, P, p ? "plug_wide" : "plug_" + (i * 7 % 3 + 1), x + 1 + sh, y + 1 - (gone ? pull * 18 : 0), w - 2, C - 2);
      const mx = x + w / 2, my = y + C / 2 + (p ? 9 : 0);
      if (m === 1) stamp(g, P, "mark_hollow", mx - 20, my - 17, 40, 34);
      else if (m === 2) stamp(g, P, "mark_solid", mx - 14, my - 14, 28, 28);
      g.globalAlpha = 1;
      if (flash?.u === u && now < flash.t && Math.sin(now / 100) > 0) box(g, x + 3, y + 3, w - 6, C - 6, 12, null, "#ffe14f", 6);
    }
    st.knocks.forEach((k, i) => {
      const x = kx(k), y = ky(k), h = heard.has(i), q = round(st, k), a = q.filter((u) => H.has(u)).length, full = h && a === k[2] && q.every((u) => mark[u]), bad = h && (a > k[2] || a + q.filter((u) => !mark[u]).length < k[2]);
      if (wave?.k === i && now - wave.t < 700 && !still()) {
        g.strokeStyle = "#fff4c8";
        g.globalAlpha = 1 - (now - wave.t) / 700;
        g.lineWidth = 3;
        for (let z = 0; z < Math.max(1, k[2]); z++) {
          const r = 20 + (now - wave.t) / 12 - z * 9;
          if (r > 20) {
            g.beginPath();
            g.arc(x, y, r, 0, 7);
            g.stroke();
          }
        }
        g.globalAlpha = 1;
      }
      if (!h) {
        const z = 18 + (still() ? 0 : Math.sin(now / 300 + i) * 1.2);
        g.fillStyle = "#4a2410";
        g.beginPath();
        g.arc(x, y, z * 0.92, 0, 7);
        g.fill();
        return stamp(g, P, "knock_off", x - z, y - z, z * 2, z * 2);
      }
      stamp(g, P, "knock_on", x - 18, y - 18, 36, 36);
      if (bad || full) {
        g.strokeStyle = bad ? "#d8321a" : "#2e7d4f";
        g.lineWidth = 4.5;
        g.beginPath();
        g.arc(x, y, 17, 0, 7);
        g.stroke();
      }
      g.fillStyle = "#3d1f0c";
      if (!k[2]) {
        g.strokeStyle = "#3d1f0c";
        g.lineWidth = 2.5;
        g.beginPath();
        g.arc(x, y, 5, 0, 7);
        g.stroke();
      }
      const D = [[], [[0, 0]], [[-5, 0], [5, 0]], [[-5.5, 4], [5.5, 4], [0, -6]], [[-5, -5], [5, -5], [-5, 5], [5, 5]]][k[2]];
      for (const [a2, b] of D) {
        g.beginPath();
        g.arc(x + a2, y + b, 3.6, 0, 7);
        g.fill();
      }
    });
  }
  function knock(i, quiet) {
    const k = st.knocks[i];
    wave = { k: i, t: performance.now() };
    snd.tone(150, 110, 0.07, 0, "triangle", 0.5);
    for (let z = 0; z < k[2]; z++) snd.tone(520, 380, 0.22, 0.12 + z * 0.16, "sine", 0.28);
    if (!k[2]) snd.tone(110, 80, 0.1, 0.1, "triangle", 0.3);
    buzz(10);
    if (!heard.has(i)) {
      heard.add(i);
      if (!quiet) n++;
    }
    quiet ? tell() : keep();
    check(quiet);
  }
  function check(quiet) {
    if (done || heard.size < st.knocks.length || !agrees(st, on())) return;
    done = true;
    out = performance.now() + 350;
    thud();
    end(T, ui, n, st, quiet, 1500);
  }
  const T = table("r_arches", {
    paint,
    down(x, y) {
      if (done || auto) return;
      flash = null;
      const i = st.knocks.findIndex((k) => Math.hypot(kx(k) - x, ky(k) - y) < 21);
      if (i >= 0) return void knock(i);
      const c = Math.floor((x - X) / C), r = Math.floor((y - Y) / C);
      if (c < 0 || r < 0 || c >= st.W || r >= st.H) return;
      const u = U[r * st.W + c];
      log.push({ ...mark });
      const m = mark[u] || 0;
      if (m === 2) delete mark[u];
      else mark[u] = m + 1;
      if (mark[u] === 1) n++;
      snd.tone(m ? 240 : 330, m ? 200 : 260, 0.07, 0, "triangle", 0.3);
      keep();
      check();
    },
    undo() {
      if (done || auto || !log.length) return;
      mark = log.pop();
      snd.tap();
      keep();
      check();
    },
    reset() {
      if (done || auto) return;
      mark = {};
      heard = /* @__PURE__ */ new Set();
      log = [];
      n = 0;
      snd.tap();
      keep();
    },
    hint() {
      if (done || auto) return;
      const i = st.knocks.findIndex((_, i2) => !heard.has(i2));
      if (i >= 0) return knock(i);
      const H = on(), wrong = [...H].find((u2) => !need.includes(u2)) ?? Object.keys(mark).map(Number).find((u2) => mark[u2] === 2 && need.includes(u2));
      if (wrong !== void 0) {
        log.push({ ...mark });
        delete mark[wrong];
        flash = { u: wrong, t: performance.now() + 2200 };
        say(ui.word("notSo"));
        return keep();
      }
      const u = need.find((u2) => !H.has(u2));
      if (u === void 0) return;
      flash = { u, t: performance.now() + 2600 };
    }
  }, ui);
  ui.moves(n);
  tell();
  return { stop: T.stop, get s() {
    return { mark, heard: [...heard], done };
  }, need, stone: (u) => [sx(u) + C * 0.28, sy(u) + C * 0.5], place: (i) => [kx(st.knocks[i]), ky(st.knocks[i])], async solve() {
    if (done || auto) return;
    auto = true;
    mark = {};
    heard = /* @__PURE__ */ new Set();
    for (let i = 0; i < st.knocks.length; i++) {
      if (T.dead) return;
      knock(i, true);
      await wait(still() ? 20 : 420);
    }
    for (const u of need) {
      if (T.dead) return;
      mark[u] = 1;
      thud();
      check(true);
      await wait(still() ? 20 : 320);
    }
  } };
}
function sand(st, idx, ui) {
  const FY = [318, 512, 716], U = 11.5, top = st.rows.length, px = {}, py = {};
  st.rows.forEach((q, r) => q.forEach((x, i) => {
    px[x] = 215 + (i - (q.length - 1) / 2) * (396 / q.length);
    py[x] = FY[r];
  }));
  const w = 58, HY = 790, hx = (j) => 215 + (j - (st.heaps.length - 1) / 2) * 92;
  let acts = (ui.mid?.acts || []).map((q) => q.slice()), n = ui.mid?.n || 0, h = poured(st, acts), hold = null, grain = null, busy = false, done = false, auto = false, flash = null;
  const keep = () => {
    ui.moves(n);
    tell();
    ui.keep({ acts, n });
  }, tell = () => T.tell(ui.word("heapsLeft", st.heaps.length - acts.length)), left = (j) => !acts.some((a) => a[0] === j) && hold?.j !== j && grain?.j !== j, ty = (x) => py[x] - h[x] * U;
  function pile(g, P, x, y, k, on) {
    stamp(g, P, "heap_" + k, x - 45, y - 66, 90, 70);
    if (on) {
      g.strokeStyle = "#e8542c";
      g.lineWidth = 4;
      g.beginPath();
      g.ellipse(x, y + 5, 40, 7, 0, 0, 7);
      g.stroke();
    }
    for (let i = 0; i < k; i++) {
      const a = x + (i - (k - 1) / 2) * 12, b = y + 15;
      g.beginPath();
      g.arc(a, b, 4.6, 0, 7);
      g.fillStyle = "#fff3d6";
      g.fill();
      g.strokeStyle = "#4a2410";
      g.lineWidth = 2;
      g.stroke();
    }
  }
  function paint(g, now, P) {
    nine(g, P, "sand_panel", 6, 148, 418, 594, 84, 0.3);
    st.out.forEach((o, x) => o.forEach((y, i) => {
      const x0 = px[x] + (px[y] - px[x]) * 0.12, y0 = py[x] + 8, x1 = px[y], y1 = py[y] - (st.base[y] + st.want[y] + 1) * U - 12, bar = st.bar?.[0] === x && st.bar[1] === y;
      for (const [lw, c] of [[i ? 5.5 : 12, "#6a3c16"], [i ? 2.2 : 7, "#e0ac62"]]) {
        g.strokeStyle = c;
        g.lineWidth = lw;
        g.beginPath();
        g.moveTo(x0, y0);
        g.bezierCurveTo(x0, y0 + 30, x1, y1 - 34, x1, y1);
        g.stroke();
      }
      g.fillStyle = "#6a3c16";
      g.beginPath();
      g.moveTo(x1 - 7, y1 - 4);
      g.lineTo(x1 + 7, y1 - 4);
      g.lineTo(x1, y1 + 6);
      g.fill();
      if (bar) stamp(g, P, "sill", (x0 + x1) / 2 - 21, (y0 + y1) / 2 - 13, 42, 25.4);
    }));
    for (const q of st.rows) for (const x of q) {
      const b = st.base[x], c = h[x] - b, X0 = px[x] - w / 2, Y0 = py[x], pour3 = q === st.rows[0], T2 = (b + st.want[x]) * U;
      stamp(g, P, "tower_foot", px[x] - 34, Y0 - 1, 68, 8.5);
      for (let i = 0; i < b; i++) stamp(g, P, "layer_stone_" + (i % 2 + 1), X0, Y0 - (i + 1) * U, w, U);
      for (let i = 0; i < c; i++) {
        stamp(g, P, "layer_sand", X0 + 2, Y0 - (b + i + 1) * U, w - 4, U);
        if (i >= st.want[x]) box(g, X0 + 2, Y0 - (b + i + 1) * U, w - 4, U, 3, "#e8432a66", "#a3210d", 2);
      }
      if (st.want[x]) {
        for (const [col, lw] of [["#fff6df", 5.5], ["#0b6f70", 3]]) {
          g.setLineDash(c === st.want[x] ? [] : [5, 4]);
          g.strokeStyle = col;
          g.lineWidth = lw;
          g.strokeRect(X0 - 3, Y0 - T2 - 2, w + 6, st.want[x] * U + 2);
        }
        g.setLineDash([]);
      }
      if (pour3 && !done) {
        const f = flash && now < flash.t && flash.x === x, a = still() ? 0 : Math.sin(now / 280) * 3, y = Y0 - b * U - 16 + a;
        g.fillStyle = f || hold && spot() === x ? "#e8542c" : "#8a3c14";
        g.beginPath();
        g.moveTo(px[x] - 10, y - 8);
        g.lineTo(px[x] + 10, y - 8);
        g.lineTo(px[x], y + 6);
        g.fill();
      }
    }
    if (grain) stamp(g, P, "grain", grain.x - 11, grain.y - 12, 22, 22);
    stamp(g, P, "sand_tray", 20, HY - 62, 390, 92);
    st.heaps.forEach((k, j) => {
      if (left(j)) pile(g, P, hx(j), HY - 4, k, flash?.j === j && now < flash.t && Math.sin(now / 100) > 0);
    });
    if (hold) pile(g, P, hold.x, hold.y, st.heaps[hold.j], true);
  }
  const spot = () => {
    if (hold.y > HY - 90) return -1;
    let b = -1, m = 64;
    for (const x of st.rows[0]) {
      const d = Math.abs(px[x] - hold.x);
      if (d < m) {
        m = d;
        b = x;
      }
    }
    return hold.y < FY[0] + 90 ? b : -1;
  };
  const go = (a, b, D, arc = 0) => new Promise((ok) => {
    const t0 = performance.now(), f = (now) => {
      const k = clamp((now - t0) / D, 0, 1);
      grain.x = mix(a[0], b[0], k);
      grain.y = mix(a[1], b[1], k * k) - Math.sin(k * Math.PI) * arc;
      k < 1 && !T.dead ? requestAnimationFrame(f) : ok();
    };
    requestAnimationFrame(f);
  });
  async function pour2(j, x, quiet) {
    busy = true;
    const before = h.slice();
    if (!quiet) n++;
    for (let k = 0; k < st.heaps[j]; k++) {
      const road = run(st, h, x);
      grain = { j, x: px[x], y: ty(x) - 44 };
      await go([px[x], ty(x) - 44], [px[x], ty(x) - 8], still() ? 1 : 150);
      for (let i = 1; i < road.length && !T.dead; i++) {
        const a = road[i - 1], b = road[i], gap = [px[a] + (px[b] - px[a]) * 0.12, py[a] + 12];
        snd.air(1100, 500, 0.08, 0, 0.08);
        await go([px[a], ty(a) - 8], gap, still() ? 1 : 150);
        await go(gap, [px[b], ty(b) - 8], still() ? 1 : 210);
      }
      if (T.dead) return;
      h = h.slice();
      h[road.at(-1)]++;
      snd.tone(190 - k * 8, 110, 0.07, 0, "triangle", 0.35);
      buzz(5);
      fx.burst(px[road.at(-1)], ty(road.at(-1)), 5, { v: 34, g: 160, r: 2, col: ["#ffd257", "#e2b65e"] });
    }
    acts.push([j, x]);
    grain = null;
    busy = false;
    if (rests(st, h)) done = true;
    quiet ? tell() : keep();
    if (done) return end(T, ui, n, st, quiet);
    if (!quiet && acts.length === st.heaps.length) say(ui.word("notShape"));
    else if (!quiet && h.some((v, i) => v > before[i] && v - st.base[i] > st.want[i])) say(ui.word("tooMuch"));
  }
  const free = () => !busy && !done && !auto;
  const T = table("r_valley", {
    paint,
    down(x, y) {
      if (!free()) return;
      flash = null;
      const j = st.heaps.findIndex((_, j2) => left(j2) && Math.abs(hx(j2) - x) < 44 && y > HY - 66 && y < HY + 34);
      if (j < 0) return;
      hold = { j, x, y: y - 6 };
      snd.tap();
      return true;
    },
    move(x, y) {
      if (hold) {
        hold.x = x;
        hold.y = y - 26;
      }
    },
    up(x, y, off) {
      if (!hold) return;
      const j = hold.j, c = off ? -1 : spot();
      hold = null;
      if (c >= 0) pour2(j, c);
    },
    undo() {
      if (!free() || !acts.length) return;
      acts.pop();
      h = poured(st, acts);
      snd.tap();
      keep();
    },
    reset() {
      if (!free()) return;
      acts = [];
      h = st.base.slice();
      n = 0;
      snd.tap();
      keep();
    },
    hint() {
      if (!free()) return;
      const w2 = pours(st, acts, 1)[0];
      if (!w2) {
        say(ui.word("wrong"));
        return glow(sc.querySelector(".tb"));
      }
      const m = w2[acts.length];
      if (m) flash = { j: m[0], x: m[1], t: performance.now() + 2800 };
    }
  }, ui);
  ui.moves(n);
  tell();
  return { stop: T.stop, get s() {
    return { acts, h, done, busy };
  }, answer: () => pours(st, [], 1)[0], heap: (j) => [hx(j), HY - 14], place: (x) => [px[x], FY[0] - 70], async solve() {
    if (!free()) return;
    auto = true;
    acts = [];
    h = st.base.slice();
    for (const [j, x] of pours(st, [], 1)[0]) {
      if (T.dead) return;
      await wait(still() ? 20 : 240);
      await pour2(j, x, true);
    }
  } };
}
function sluice(st, idx, ui) {
  const C = 68, X = 45, nb = st.boards.length, gap = nb === 2 ? 128 : 112, PY = 676, cx = (c) => X + (c + 0.5) * C, by = (l) => PY - l * gap, EY = by(nb + 1) + 14;
  let a = ui.mid?.a || begin(st), log = ui.mid?.log || [], n = ui.mid?.n || 0, hold = null, fly = null, busy = false, done = false, auto = false, flash = null, slip = null;
  const keep = () => {
    ui.moves(n);
    tell();
    ui.keep({ a, log: log.slice(-60), n });
  }, tell = () => {
    const k = a.q.filter(Boolean).length;
    T.tell(k ? ui.word("siltLeft", k) : ui.word("boardsHome"));
  }, off = (b) => hold?.b === b ? hold.dx : slip?.b === b ? slip.dx : 0;
  function lump(g, P, x, y, i, on) {
    if (on) {
      g.strokeStyle = "#ffd84f";
      g.lineWidth = 5;
      g.beginPath();
      g.arc(x, y, 22, 0, 7);
      g.stroke();
    }
    stamp(g, P, "silt_" + (i % 3 + 1), x - 22, y - 21, 44, 42);
  }
  function paint(g, now, P) {
    const f = flash && now < flash.t ? flash.m : null, blink = Math.sin(now / 100) > 0;
    nine(g, P, "channel_panel", 10, EY - 48, 410, PY - EY + 98, 138, 0.26);
    stamp(g, P, "exit_gate", cx(st.exit) - 34, EY - 34, 68, 66);
    g.fillStyle = "#fffbe8";
    g.strokeStyle = "#0a4344";
    g.lineWidth = 2.5;
    {
      const u = still() ? 0 : Math.sin(now / 280) * 2, x = cx(st.exit);
      g.beginPath();
      g.moveTo(x, EY - 15 + u);
      g.lineTo(x - 14, EY + 4 + u);
      g.lineTo(x - 5, EY + 4 + u);
      g.lineTo(x - 5, EY + 19 + u);
      g.lineTo(x + 5, EY + 19 + u);
      g.lineTo(x + 5, EY + 4 + u);
      g.lineTo(x + 14, EY + 4 + u);
      g.closePath();
      g.stroke();
      g.fill();
    }
    stamp(g, P, "pit", X - 8, PY - 34, 356, 72);
    g.setLineDash([3, 9]);
    g.strokeStyle = "#7a4a2066";
    g.lineWidth = 2;
    for (let c = 0; c < 5; c++) {
      g.beginPath();
      g.moveTo(cx(c), by(nb) - 40);
      g.lineTo(cx(c), PY - 36);
      g.stroke();
    }
    g.setLineDash([]);
    st.boards.forEach((w, b) => {
      const y = by(b + 1), x = X + a.p[b] * C + off(b), hx = X + st.home[b] * C, at = a.p[b] === st.home[b] && !off(b), on = f?.[0] === "b" && f[1] === b;
      stamp(g, P, "rail", X - 10, y + 28, 360, 11);
      if (st.drain?.[0] === b) stamp(g, P, "drain", cx(st.drain[1] ? 4 : 0) - 27, y - 28, 54, 54);
      g.fillStyle = "#5b371944";
      for (const k of w) g.fillRect(x + k * C + 7, y - 25, C - 14, 50);
      for (let k = 0; k < 3; k++) stamp(g, P, (w.includes(k) ? "window_" : "plank_") + ["left", "mid", "right"][k], x + k * C - 0.3, y - 29, C + 0.6, 58);
      for (const [col, lw] of [["#fff6df", 5.5], [at ? "#0b6f70" : "#c8321a", 3]]) {
        g.setLineDash(at ? [] : [7, 5]);
        box(g, hx - 3, y - 33, C * 3 + 6, 65, 10, null, col, lw);
      }
      g.setLineDash([]);
      if (on && blink) box(g, x + 1, y - 28, C * 3 - 2, 56, 9, null, "#ffe14f", 6);
      if (on) {
        const tx = X + (f[2] + 1.5) * C, d = Math.sign(f[2] - a.p[b]);
        g.fillStyle = "#e8542c";
        g.strokeStyle = "#fff6df";
        g.lineWidth = 3;
        g.beginPath();
        g.moveTo(tx + d * 16, y);
        g.lineTo(tx - d * 6, y - 13);
        g.lineTo(tx - d * 6, y + 13);
        g.closePath();
        g.stroke();
        g.fill();
      }
    });
    a.q.forEach((q, i) => {
      if (fly?.i === i) return lump(g, P, fly.x, fly.y, i);
      if (!q) return;
      const m = hold?.i === i, y = by(q[0]) + (m ? hold.dy : 0), up = !busy && !done && climbs(st, a, i, 1);
      lump(g, P, cx(q[1]) + (q[0] ? off(q[0] - 1) : 0), y, i, m || f?.[0] === "s" && f[1] === i && blink);
      if (up && !m && !hold) {
        g.fillStyle = "#0b8a80";
        g.strokeStyle = "#fff6df";
        g.lineWidth = 3;
        const z = y - 33 + (still() ? 0 : Math.sin(now / 240) * 2);
        g.beginPath();
        g.moveTo(cx(q[1]), z - 7);
        g.lineTo(cx(q[1]) - 9, z + 5);
        g.lineTo(cx(q[1]) + 9, z + 5);
        g.closePath();
        g.stroke();
        g.fill();
      }
    });
  }
  const glide = (D, f) => new Promise((ok) => {
    const t0 = performance.now(), go = (now) => {
      const k = clamp((now - t0) / (still() ? 1 : D), 0, 1);
      f(ease(k));
      k < 1 && !T.dead ? requestAnimationFrame(go) : ok();
    };
    requestAnimationFrame(go);
  });
  async function act(m, quiet, dx0 = 0) {
    busy = true;
    flash = null;
    if (!quiet) {
      log.push(a);
      n++;
    }
    const [k, i, v] = m;
    if (k === "b") {
      const d = (v - a.p[i]) * C;
      snd.air(600, 300, 0.16, 0, 0.14);
      slip = { b: i, dx: dx0 };
      await glide(90 + Math.abs(d - dx0) * 1.1, (e) => {
        slip.dx = mix(dx0, d, e);
      });
      a = push(st, a, i, v);
      slip = null;
      thud();
    } else {
      const [l, c] = a.q[i], out = v > 0 && l === nb, y0 = by(l), y1 = out ? EY : by(l + v);
      snd.tone(v > 0 ? 260 : 330, v > 0 ? 380 : 220, 0.12, 0, "triangle", 0.3);
      fly = { i, x: cx(c), y: y0 + dx0 };
      await glide(240, (e) => {
        fly.y = mix(y0 + dx0, y1, e);
      });
      a = climb(st, a, i, v);
      fly = null;
      if (out) {
        snd.tone(520, 780, 0.18, 0, "sine", 0.25);
        fx.burst(cx(c), EY, 12, { v: 70, g: 160, r: 3, col: ["#8f9a7c", "#7fdcd8", "#caa06a"] });
      }
      buzz(7);
    }
    busy = false;
    if (T.dead) return;
    if (clean(st, a)) done = true;
    quiet ? tell() : keep();
    if (done) end(T, ui, n, st, quiet, 1100);
  }
  const free = () => !busy && !done && !auto, reach = (b) => {
    let lo = a.p[b], hi = lo;
    while (slides(st, a, b, lo - 1)) lo--;
    while (slides(st, a, b, hi + 1)) hi++;
    return [(lo - a.p[b]) * C, (hi - a.p[b]) * C];
  };
  const T = table("r_oasis", {
    paint,
    down(x, y) {
      if (!free()) return;
      flash = null;
      const i = a.q.findIndex((q) => q && Math.hypot(cx(q[1]) - x, by(q[0]) - y) < 31);
      if (i >= 0) {
        hold = { i, x0: x, y0: y, dy: 0, dx: 0, b: -1 };
        snd.tap();
        return true;
      }
      const b = st.boards.findIndex((_, b2) => Math.abs(by(b2 + 1) - y) < 40 && x > X + a.p[b2] * C - 6 && x < X + (a.p[b2] + 3) * C + 6);
      if (b < 0) return;
      hold = { b, i: -1, x0: x, dx: 0, r: reach(b) };
      snd.tap();
      return true;
    },
    move(x, y) {
      if (!hold) return;
      if (hold.i >= 0) {
        const q = a.q[hold.i], dx = x - hold.x0, dy = y - hold.y0;
        if (q[0] && Math.abs(dx) > 14 && Math.abs(dx) > Math.abs(dy) * 1.3) {
          hold = { b: q[0] - 1, i: -1, x0: hold.x0, dx, r: reach(q[0] - 1) };
        } else hold.dy = clamp(dy, climbs(st, a, hold.i, 1) ? -gap : -6, climbs(st, a, hold.i, -1) ? gap : 6);
      }
      if (hold.i < 0) {
        const d = x - hold.x0, [lo, hi] = hold.r;
        hold.dx = d < lo ? lo - Math.min(5, (lo - d) * 0.1) : d > hi ? hi + Math.min(5, (d - hi) * 0.1) : d;
        hold.want = d;
      }
    },
    up(x, y, off2) {
      const q = hold;
      hold = null;
      if (!q || off2) return;
      if (q.i >= 0) {
        const tap = Math.hypot(x - q.x0, y - q.y0) < 8, d = tap ? climbs(st, a, q.i, 1) ? 1 : climbs(st, a, q.i, -1) ? -1 : 0 : q.dy < -gap * 0.3 ? 1 : q.dy > gap * 0.3 ? -1 : 0;
        if (d) return void act(["s", q.i, d], false, tap ? 0 : q.dy);
        if (tap || Math.abs(y - q.y0) > 30) {
          no();
          say(ui.word("noWindow"));
        }
        return;
      }
      const v = clamp(a.p[q.b] + Math.round(q.dx / C), 0, 2);
      if (v !== a.p[q.b] && slides(st, a, q.b, v)) return void act(["b", q.b, v], false, q.dx);
      if (st.drain?.[0] === q.b && Math.abs(q.want || 0) > C * 0.5) {
        no();
        say(ui.word("keepOpen"));
      }
    },
    undo() {
      if (!free() || !log.length) return;
      a = log.pop();
      snd.tap();
      keep();
    },
    reset() {
      if (!free()) return;
      a = begin(st);
      log = [];
      n = 0;
      snd.tap();
      keep();
    },
    hint() {
      if (!free()) return;
      const m = service(st, a)?.[0];
      if (m) flash = { m, t: performance.now() + 2800 };
      else {
        say(ui.word("wrong"));
        glow(sc.querySelector(".tb"));
      }
    }
  }, ui);
  ui.moves(n);
  tell();
  return { stop: T.stop, get s() {
    return { a, done, busy };
  }, answer: () => service(st, a), lump: (i) => [cx(a.q[i][1]), by(a.q[i][0])], board: (b) => {
    const w = [0, 1, 2].find((k) => !st.boards[b].includes(k)) ?? 0;
    return [X + (a.p[b] + w + 0.5) * C, by(b + 1)];
  }, C, async solve() {
    if (!free()) return;
    auto = true;
    a = begin(st);
    for (const m of service(st, a)) {
      if (T.dead) return;
      await wait(still() ? 10 : 90);
      await act(m, true);
    }
  } };
}
var door, ease, mix, stamp, paints, box, thud, no, end, FACE;
var init_look_road = __esm({
  "games/caravan/look-road.js"() {
    init_road();
    init_rules_road();
    door = self.door;
    ease = (t) => t < 0.5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2;
    mix = (a, b, k) => a + (b - a) * k;
    stamp = (g, P, n, x, y, w, h) => g.drawImage(P, ...AT2[n], x, y, w, h);
    paints = (then) => door.after(new Promise((r) => {
      const i = new Image();
      i.onload = i.onerror = () => r(i);
      i.src = pic("r_road");
    }).then((i) => {
      if (!night()) return then(i);
      const c = document.createElement("canvas");
      c.width = i.width;
      c.height = i.height;
      const g = c.getContext("2d");
      g.drawImage(i, 0, 0);
      g.globalCompositeOperation = "multiply";
      g.fillStyle = "#b3a4c4";
      g.fillRect(0, 0, c.width, c.height);
      g.globalCompositeOperation = "destination-in";
      g.drawImage(i, 0, 0);
      then(c);
    }));
    box = (g, x, y, w, h, r, fill, line, lw = 2) => {
      g.beginPath();
      g.roundRect(x, y, w, h, r);
      if (fill) {
        g.fillStyle = fill;
        g.fill();
      }
      if (line) {
        g.strokeStyle = line;
        g.lineWidth = lw;
        g.stroke();
      }
    };
    thud = () => {
      snd.tone(170, 90, 0.12, 0, "triangle", 0.5);
      snd.air(700, 300, 0.08, 0, 0.1);
      buzz(8);
    };
    no = () => snd.tone(200, 150, 0.08, 0, "triangle", 0.3);
    end = (T, ui, n, st, shown, ms = 900) => {
      fx.party(215, 380);
      setTimeout(() => {
        if (!T.dead) ui.win(shown ? st.par : n, st.par, shown);
      }, ms);
    };
    FACE = [["#c8553a", "#ffe3c4"], ["#1f7f86", "#d5fbf4"], ["#e0a52c", "#5b3508"], ["#6d5196", "#f0e2ff"], ["#5f8a3a", "#f2ffd6"], ["#f4e6c8", "#8a4a1c"]];
  }
});

// games/caravan/look-modern.js
var look_modern_exports = {};
__export(look_modern_exports, {
  default: () => look_modern_default
});
import { $ as $2, sc as sc2, clamp as clamp2, wait as wait2, snd as snd2, buzz as buzz2, still as still2, night as night2, scene as scene2, el as el2, im, pic as pic2, say as say2, tool as tool2, muteTool as muteTool2, fx as fx2, scale as scale2, glow as glow2 } from "../../engines/city/1/base.js";
function page(n, lines, label, then) {
  const p = el2("div", "page"), i = im(n, 0, 0, 360, 360, p);
  i.style.cssText = "";
  for (const l of lines) el2("p", "", p).textContent = l;
  const b = el2("button", "btn", p);
  b.textContent = label;
  b.onclick = () => {
    snd2.wake();
    snd2.tap();
    p.remove();
    then();
  };
}
function home(ui) {
  const { D, stages, word } = ui, t = scene2("map"), dark = t === "day", first = (s) => stages.findIndex((q, i) => q.stop === s && D.done[i] === void 0), done = (s) => s < READY && first(s) < 0;
  kept = D;
  let cur = 0, dead = false;
  while (cur < READY && done(cur)) cur++;
  const goal = Math.min(cur, PX.length - 1);
  PX.forEach(([x, y], s) => {
    const b = el2("button", "stop");
    b.style.left = x + "px";
    b.style.top = y + "px";
    b.ariaLabel = word("stops")[s];
    if (s === cur && s < READY) el2("i", "", b);
    piece("stop_" + (done(s) ? "done" : s === cur && s < READY ? "open" : s === 7 ? "goal" : "locked"), 60, b);
    b.onclick = () => {
      snd2.wake();
      if (s > cur) {
        snd2.tone(200, 150, 0.08, 0, "triangle", 0.3);
        return say2(word("far"));
      }
      if (s >= READY) return say2(word("soon"));
      if (busy) return;
      snd2.tap();
      ui.play(done(s) ? stages.findIndex((q) => q.stop === s) : first(s));
    };
  });
  const h = el2("div", "hero"), pics = Object.fromEntries(["idle", "move", "happy"].map((n) => [n, piece("hero_" + n, 104, h)])), pose = (n) => {
    for (const k in pics) pics[k].className = k === n ? "cut on" : "cut";
  }, stand = ([x, y], up = 0) => {
    h.style.left = x + "px";
    h.style.top = y - 26 - up + "px";
  };
  const tale = el2("div", "tale");
  tale.textContent = word("lines")[cur];
  if (goal === 7) tale.style.top = "796px";
  let busy = false, at = Math.min(D.at ?? 0, goal);
  pose(cur >= READY ? "happy" : "idle");
  stand(PX[at]);
  async function walk() {
    busy = true;
    pose("happy");
    tale.textContent = word("leaving")[at];
    await wait2(still2() ? 0 : 500);
    while (at < goal && !dead) {
      const a = PX[at], b = PX[at + 1], len = Math.hypot(b[0] - a[0], b[1] - a[1]), T = still2() ? 1 : len * 9, t0 = performance.now();
      h.classList.toggle("left", b[0] < a[0]);
      pose("move");
      let step = 0;
      await new Promise((ok) => {
        const go = (now) => {
          if (dead) return ok();
          const k = clamp2((now - t0) / T, 0, 1), e = ease2(k), s = Math.sin(k * Math.PI) * 14;
          stand([a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e + s * 0.3], Math.abs(Math.sin(now / 105)) * 4);
          if (now - step > 210) {
            step = now;
            snd2.air(900, 500, 0.05, 0, 0.07);
            fx2.add({ x: +h.style.left.slice(0, -2), y: +h.style.top.slice(0, -2) + 6, vx: 0, vy: -8, r: 3.5, grow: 1.4, life: 0.5, a: 0.5, col: night2() ? "#8f8aa0" : "#fff0c8" });
          }
          k < 1 ? requestAnimationFrame(go) : ok();
        };
        requestAnimationFrame(go);
      });
      at++;
      D.at = at;
    }
    if (dead) return;
    h.classList.remove("left");
    stand(PX[at]);
    pose(cur >= READY ? "happy" : "idle");
    snd2.tone(660, 880, 0.14, 0, "sine", 0.2);
    ui.put();
    busy = false;
    await wait2(still2() ? 0 : 1100);
    if (!dead) tale.textContent = word("lines")[cur];
  }
  muteTool2(215, dark);
  if (!D.told) page("story_1", word("tale"), word("begin"), () => {
    D.told = 1;
    ui.put();
  });
  if (at < goal) walk();
  return { stop() {
    dead = true;
  }, get s() {
    return { cur, at, busy };
  } };
}
function well(st, idx, ui) {
  const t = scene2("well"), dark = t === "day", n = st.jars.length, K = Math.min(3, (devicePixelRatio || 1) * scale2), cv = el2("canvas", "jars");
  cv.width = 430 * K;
  cv.height = 932 * K;
  const g = cv.getContext("2d"), wt = el2("div", "want");
  wt.style.top = "392px";
  el2("span", "", wt).textContent = ui.word(st.twice ? "wantTwo" : "want", st.want);
  const W = st.jars.map((c) => 84 + c * 4), H = st.jars.map((c) => 132 + c * 10), gap = (430 - W.reduce((a2, b) => a2 + b)) / (n + 1), CX = W.map((w, i) => gap * (i + 1) + W.slice(0, i).reduce((a2, b) => a2 + b, 0) + w / 2), Y = 736;
  let a = (ui.mid?.a || st.full).slice(), log = ui.mid?.log || [], sel = -1, busy = false, done = false, dead = false, lift = st.jars.map(() => 0), lv = a.slice(), flow = null, flash = null, raf = 0;
  const pane = (i, y) => [CX[i] - W[i] / 4, y - H[i] * 590 / 840, W[i] / 2, H[i] * 510 / 840], line = (i, y, v) => {
    const [, p, , h] = pane(i, y);
    return p + h - h * v / st.jars[i];
  };
  let Q = null, gold = null;
  sheet(true, (i) => {
    Q = i;
    gold = document.createElement("canvas");
    gold.width = AT.jar_1[2];
    gold.height = AT.jar_1[3];
    const q = gold.getContext("2d");
    stamp2(q, i, "jar_1", 0, 0, gold.width, gold.height);
    q.globalCompositeOperation = "source-in";
    q.fillStyle = "#ffd84f";
    q.fillRect(0, 0, gold.width, gold.height);
  });
  function draw(now) {
    if (!Q) return;
    const nt = night2();
    g.setTransform(K, 0, 0, K, 0, 0);
    g.clearRect(0, 0, 430, 932);
    g.lineJoin = g.lineCap = "round";
    for (let i = 0; i < n; i++) {
      const y = Y - lift[i], x = CX[i], w = W[i];
      g.fillStyle = "rgba(70,38,14,.28)";
      g.beginPath();
      g.ellipse(x, Y + 3, w * 0.46 - lift[i] * 0.5, 7, 0, 0, 7);
      g.fill();
      if (i === sel || flash?.includes(i) && Math.sin(now / 110) > 0) for (let q = 0; q < 12; q++) g.drawImage(gold, x - w / 2 + Math.cos(q * Math.PI / 6) * 4, y - H[i] + Math.sin(q * Math.PI / 6) * 4, w, H[i]);
      const [px, py, pw, ph] = pane(i, y), r = new Path2D();
      r.rect(px, py, pw, ph);
      g.fillStyle = nt ? "#2a1a18" : "#5b321d";
      g.fill(r);
      g.save();
      g.clip(r);
      const s = line(i, y, lv[i]), wave = (q) => still2() ? 0 : Math.sin(now / 260 + q * 0.16) * 1.6 * (flow ? 2 : 1);
      if (lv[i] > 0.02) {
        g.beginPath();
        g.moveTo(px, y);
        for (let q = 0; q <= pw; q += 6) g.lineTo(px + q, s + wave(q));
        g.lineTo(px + pw, s + wave(pw));
        g.lineTo(px + pw, y);
        g.closePath();
        const u = g.createLinearGradient(0, s, 0, y);
        u.addColorStop(0, "#6fd6d2");
        u.addColorStop(1, "#1f7f92");
        g.fillStyle = u;
        g.fill();
        g.strokeStyle = "#d9fffb";
        g.lineWidth = 2;
        g.beginPath();
        for (let q = 0; q <= pw; q += 6) g.lineTo(px + q, s + wave(q));
        g.stroke();
      }
      g.strokeStyle = "rgba(255,240,210,.55)";
      g.lineWidth = 1.5;
      for (let v = 1; v < st.jars[i]; v++) {
        const q = line(i, y, v);
        g.beginPath();
        g.moveTo(px + pw - (v % 5 ? 8 : 14), q);
        g.lineTo(px + pw, q);
        g.stroke();
      }
      g.restore();
      stamp2(g, Q, "jar_" + (i % 3 + 1), x - w / 2, y - H[i], w, H[i]);
      const lab = `${a[i]} / ${st.jars[i]}`;
      g.font = "700 20px T,Tahoma,sans-serif";
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.lineWidth = 5;
      g.strokeStyle = nt ? "#101a2c" : "#fff6e0";
      g.strokeText(lab, x, y - H[i] - 22);
      g.fillStyle = a[i] === st.want ? nt ? "#7ee0d2" : "#0b6f70" : nt ? "#f8ecd4" : "#3a2412";
      g.fillText(lab, x, y - H[i] - 22);
    }
    if (flow) {
      const { x0, y0, x1, y1 } = flow;
      g.strokeStyle = "#6fd6d2";
      g.lineWidth = 7;
      g.beginPath();
      g.moveTo(x0, y0);
      g.quadraticCurveTo((x0 + x1) / 2, Math.min(y0, y1) - 46, x1, y1);
      g.stroke();
      g.strokeStyle = "#e4fffc";
      g.lineWidth = 2.4;
      g.setLineDash([9, 13]);
      g.lineDashOffset = -now / 9;
      g.stroke();
      g.setLineDash([]);
    }
  }
  const loop = (now) => {
    if (dead) return;
    let go = !still2();
    for (let i = 0; i < n; i++) {
      const w = i === sel ? 16 : 0;
      lift[i] += (w - lift[i]) * 0.28;
      if (Math.abs(w - lift[i]) < 0.3) lift[i] = w;
    }
    draw(now);
    raf = requestAnimationFrame(loop);
  };
  const keep = () => {
    ui.moves(log.length);
    ui.keep({ a, log: log.slice(-60) });
  };
  async function run2(m, quiet) {
    if (busy || done || !can(st, a, m)) return false;
    busy = true;
    flash = null;
    const [k, i, j] = m, b = pour(st, a, m), from = lv.slice(), v = Math.max(...b.map((x, q) => Math.abs(x - a[q]))), T = still2() ? 1 : 260 + v * 90;
    if (!quiet) log.push(a.slice());
    flow = k === "f" ? { x0: 215, y0: 330, x1: CX[i], y1: Y - H[i] - 14 } : k === "e" ? { x0: CX[i] + W[i] * 0.3, y0: Y - H[i] - 14, x1: clamp2(CX[i] + W[i] * 0.8, 20, 410), y1: Y + 8 } : { x0: CX[i], y0: Y - H[i] - 16, x1: CX[j], y1: Y - H[j] };
    const hum = snd2.hum("water");
    hum.set(0.05, 900);
    a = b;
    const t0 = performance.now();
    sel = k === "p" ? -1 : i;
    await new Promise((ok) => {
      const go = (now) => {
        const e = clamp2((now - t0) / T, 0, 1);
        lv = b.map((x, q) => from[q] + (x - from[q]) * e);
        hum.set(0.05, 800 + 700 * e);
        e < 1 && !dead ? requestAnimationFrame(go) : ok();
      };
      requestAnimationFrame(go);
    });
    hum.stop();
    flow = null;
    lv = b.slice();
    if (dead) return true;
    if (k === "e") fx2.burst(clamp2(CX[i] + W[i] * 0.8, 20, 410), Y + 6, 10, { v: 50, g: 200, r: 2.6, col: ["#7fdcd8", "#d8fffb"] });
    buzz2(8);
    busy = false;
    if (!quiet) keep();
    if (watered(st, a)) {
      done = true;
      sel = -1;
      fx2.party(215, 520);
      setTimeout(() => {
        if (!dead) ui.win(quiet ? st.par : log.length, st.par, quiet);
      }, 700);
    }
    return true;
  }
  cv.onpointerdown = (e) => {
    if (busy || done) return;
    snd2.wake();
    const r = cv.getBoundingClientRect(), x = (e.clientX - r.left) / scale2, y = (e.clientY - r.top) / scale2, i = CX.findIndex((c, q) => Math.abs(c - x) < W[q] / 2 + 6 && y > Y - H[q] - 40 && y < Y + 14);
    flash = null;
    if (i < 0) {
      sel = -1;
      return;
    }
    if (sel < 0 || sel === i) {
      sel = sel === i ? -1 : i;
      snd2.tap();
      return;
    }
    if (can(st, a, ["p", sel, i])) return run2(["p", sel, i]);
    if (a[sel]) {
      say2(ui.word("full"));
      snd2.tone(200, 150, 0.08, 0, "triangle", 0.3);
    }
    sel = i;
  };
  const act = (c, x, w, k) => {
    const b = el2("button", "act " + c);
    b.style.left = x + "px";
    b.textContent = ui.word(w);
    if (k === "f") {
      const q = piece("qirba", 30, b);
      q.style.left = "136px";
      q.style.top = "8px";
    }
    b.onclick = () => {
      snd2.wake();
      if (busy || done) return;
      if (sel < 0) return say2(ui.word("first"));
      if (can(st, a, [k, sel])) run2([k, sel]);
      else say2(ui.word(k === "f" ? "full" : "none"));
    };
    return b;
  };
  if (!st.dry) {
    act("", 224, "fill", "f");
    act("b", 34, "empty", "e");
  }
  ui.moves(log.length);
  tool2("undo", 75, ui.word("undo"), () => {
    if (busy || done || !log.length) return;
    a = log.pop();
    lv = a.slice();
    snd2.tap();
    keep();
  }, dark);
  tool2("reset", 168, ui.word("reset"), () => {
    if (busy || done) return;
    a = st.full.slice();
    lv = a.slice();
    log = [];
    sel = -1;
    snd2.tap();
    keep();
  }, dark);
  tool2("hint", 262, ui.word("hint"), () => {
    if (busy || done) return;
    const m = way(st, a)?.[0];
    if (!m) return;
    const [k, i, j] = m;
    sel = -1;
    flash = k === "p" ? [i, j] : [i];
    setTimeout(() => {
      if (!busy) {
        sel = i;
        flash = k === "p" ? [j] : null;
      }
    }, 900);
    if (k !== "p") glow2([...sc2.querySelectorAll(".act")][k === "f" ? 0 : 1]);
  }, dark);
  muteTool2(355, dark);
  raf = requestAnimationFrame(loop);
  return { stop() {
    dead = true;
    cancelAnimationFrame(raf);
  }, get s() {
    return { a, done, busy };
  }, tap: (i) => cv.onpointerdown({ clientX: cv.getBoundingClientRect().left + CX[i] * scale2, clientY: cv.getBoundingClientRect().top + (Y - 40) * scale2 }), async solve() {
    if (busy || done) return;
    a = st.full.slice();
    lv = a.slice();
    log = [];
    for (const m of way(st, a)) {
      if (dead) return;
      sel = m[1];
      await wait2(still2() ? 20 : 260);
      await run2(m, true);
    }
  } };
}
function sky(st, idx, ui) {
  scene2("sky", "night");
  const K = Math.min(3, (devicePixelRatio || 1) * scale2), cv = el2("canvas", "sky");
  cv.width = 430 * K;
  cv.height = 932 * K;
  const g = cv.getContext("2d"), C = 60, X = 35, Y = 138, H = 57, cx = (c) => X + (c % COLS + 0.5) * C, cy = (c) => Y + ((c / COLS | 0) + 0.5) * H, wt = el2("div", "want");
  wt.style.top = "112px";
  const cnt = el2("span", "", wt);
  let road = (ui.mid?.road || [st.start]).slice(), taps = ui.mid?.taps || 0, done = false, dead = false, grow = 1, flash = null, auto = false, raf = 0;
  let Q = null;
  sheet(false, (i) => {
    Q = i;
  });
  const star = (n, x, y, r) => {
    const [, , a, b] = AT[n], w = r * 2.1;
    stamp2(g, Q, n, x - w / 2, y - r * 1.1, w, w * b / a);
  };
  function draw(now) {
    if (!Q) return;
    g.setTransform(K, 0, 0, K, 0, 0);
    g.clearRect(0, 0, 430, 932);
    g.lineCap = g.lineJoin = "round";
    const nx = done ? [] : nexts(st, road), at = road[road.length - 1], T = still2() ? 0 : now;
    g.beginPath();
    road.forEach((c, i) => {
      let x = cx(c), y = cy(c);
      if (i && i === road.length - 1 && grow < 1) {
        const p = road[i - 1];
        x = cx(p) + (x - cx(p)) * grow;
        y = cy(p) + (y - cy(p)) * grow;
      }
      g.lineTo(x, y);
    });
    for (const [w, c] of [[13, "rgba(255,214,110,.18)"], [6, "rgba(255,205,96,.65)"], [2.4, "#fff3c8"]]) {
      g.lineWidth = w;
      g.strokeStyle = c;
      g.stroke();
    }
    for (const c of st.stars) {
      const x = cx(c), y = cy(c), on = road.includes(c), end2 = c === st.end, r = (end2 ? 17 : 11.5) + (on || still2() ? 0 : Math.sin(T / 420 + c) * 0.9);
      if (nx.includes(c)) {
        g.strokeStyle = "rgba(160,230,255,.85)";
        g.lineWidth = 2;
        g.beginPath();
        g.arc(x, y, r + 8 + (still2() ? 0 : Math.sin(T / 240) * 2), 0, 7);
        g.stroke();
      }
      if (on || end2) {
        const q = g.createRadialGradient(x, y, 2, x, y, r * 2.3);
        q.addColorStop(0, on ? "rgba(255,214,110,.75)" : "rgba(255,170,110,.5)");
        q.addColorStop(1, "rgba(255,200,90,0)");
        g.fillStyle = q;
        g.fillRect(x - r * 2.3, y - r * 2.3, r * 4.6, r * 4.6);
      }
      star(on ? "star_lit" : end2 ? "star_end" : "star_dim", x, y, r);
      if (c === at && !done) {
        g.strokeStyle = "#fff";
        g.lineWidth = 2.5;
        g.beginPath();
        g.arc(x, y, r + 6, 0, 7);
        g.stroke();
      }
      if (c === flash?.c && now < flash.t && Math.sin(now / 90) > -0.2) {
        g.strokeStyle = "#ffe14f";
        g.lineWidth = 5;
        g.beginPath();
        g.arc(x, y, r + 11, 0, 7);
        g.stroke();
      }
    }
  }
  const loop = (now) => {
    if (dead) return;
    if (grow < 1) grow = Math.min(1, grow + (still2() ? 1 : 0.11));
    draw(now);
    raf = requestAnimationFrame(loop);
  }, tell = () => {
    cnt.textContent = ui.word("left", st.stars.length - road.length);
    ui.moves(taps);
  }, keep = () => {
    tell();
    ui.keep({ road, taps });
  };
  function go(c, quiet) {
    if (done || !nexts(st, road).includes(c)) return false;
    road.push(c);
    taps++;
    grow = 0;
    const i = road.length;
    const fq = 440 * 2 ** ([0, 2, 4, 7, 9][i % 5] / 12 + (i / 5 | 0) * 0.5);
    snd2.tone(fq, fq, 0.22, 0, "sine", 0.2);
    buzz2(6);
    fx2.burst(cx(c), cy(c), 7, { v: 45, r: 2.2, life: 0.6, col: ["#ffe28a", "#fff"] });
    quiet ? tell() : keep();
    if (road.length === st.stars.length) {
      done = true;
      fx2.party(215, 330);
      setTimeout(() => {
        if (!dead) ui.win(quiet ? st.par : taps, st.par, quiet);
      }, 900);
    } else if (!nexts(st, road).length && !quiet) say2(ui.word("stuck"), 2600);
    return true;
  }
  const back = () => {
    if (done || auto || road.length < 2) return;
    road.pop();
    grow = 1;
    snd2.tap();
    keep();
  };
  cv.onpointerdown = (e) => {
    if (done || auto) return;
    snd2.wake();
    flash = null;
    const r = cv.getBoundingClientRect(), x = (e.clientX - r.left) / scale2, y = (e.clientY - r.top) / scale2;
    let b = -1, m = 30;
    for (const c of st.stars) {
      const d = Math.hypot(cx(c) - x, cy(c) - y);
      if (d < m) {
        m = d;
        b = c;
      }
    }
    if (b < 0) return;
    if (b === road[road.length - 2] || b === road[road.length - 1] && road.length > 1) return back();
    if (!go(b) && !road.includes(b)) snd2.tone(200, 150, 0.08, 0, "triangle", 0.3);
  };
  tell();
  tool2("undo", 75, ui.word("undo"), back, false);
  tool2("reset", 168, ui.word("reset"), () => {
    if (done || auto) return;
    road = [st.start];
    taps = 0;
    snd2.tap();
    keep();
  }, false);
  tool2("hint", 262, ui.word("hint"), () => {
    if (done || auto) return;
    const f = roads(st).first;
    if (road.every((c, i) => f[i] === c)) flash = { c: f[road.length], t: performance.now() + 2600 };
    else {
      say2(ui.word("wrong"), 2600);
      glow2(sc2.querySelector(".tb"));
    }
  }, false);
  muteTool2(355, false);
  raf = requestAnimationFrame(loop);
  return { stop() {
    dead = true;
    cancelAnimationFrame(raf);
  }, get s() {
    return { road, done };
  }, at: (c) => [cx(c), cy(c)], async solve() {
    if (done || auto) return;
    auto = true;
    road = [st.start];
    taps = 0;
    for (const c of roads(st).first.slice(1)) {
      if (dead) return;
      await wait2(still2() ? 20 : 240);
      go(c, true);
    }
  } };
}
function gate(st, idx, ui) {
  const t = scene2("gate"), dark = t === "day", n = st.base.length, K = Math.min(3, (devicePixelRatio || 1) * scale2), cv = el2("canvas", "jars");
  cv.width = 430 * K;
  cv.height = 932 * K;
  const g = cv.getContext("2d"), U = 24, Y = 610, W = Math.min(60, 318 / n), X1 = 215 + W * n / 2, sx = (i) => X1 - (i + 1) * W, lv = (h2) => Y - h2 * U, two = Array.isArray, len = (q) => two(q) ? 2 : 1;
  const size = st.stones.reduce((a, q) => a + len(q), 0), TW = Math.min(W, (398 - 8 * (st.stones.length - 1)) / size), TY = 806;
  let tx = 215 + (TW * size + 8 * (st.stones.length - 1)) / 2;
  const home2 = st.stones.map((q) => {
    tx -= TW * len(q);
    const x = tx;
    tx -= 8;
    return x;
  });
  let at = (ui.mid?.at || st.stones.map(() => -1)).slice(), turned = (ui.mid?.turned || st.stones.map(() => 0)).slice(), moves = ui.mid?.moves || 0, log = [], hold = null, done = false, dead = false, walk = null, flash = null, raf = 0, pid = null;
  const val = (j) => {
    const q = st.stones[j];
    return two(q) ? turned[j] ? [q[1], q[0]] : q : [q];
  };
  const put = () => {
    const p = new Array(n).fill(0);
    at.forEach((a, j) => {
      if (a >= 0 && hold?.j !== j) val(j).forEach((v, k) => p[a + k] = v);
    });
    return p;
  };
  const h = el2("div", "hero left"), hi = piece("hero_move", 104, h);
  hi.className = "cut on";
  h.style.transform = "scale(-.62,.62)";
  h.style.transformOrigin = "50% 90%";
  const stand = (x, y) => {
    h.style.left = x + "px";
    h.style.top = y + 1 + "px";
  };
  stand(404, lv(st.entry));
  let Q = null;
  sheet(true, (i) => {
    Q = i;
  });
  const block = (n2, x, y, w, h2, sy, sh) => {
    const a = AT[n2][2], e = 8;
    stamp2(g, Q, n2, x, y, e / 3, h2, [0, sy, e, sh]);
    stamp2(g, Q, n2, x + e / 3 - 0.3, y, w - e / 1.5 + 0.6, h2, [e, sy, a - 2 * e, sh]);
    stamp2(g, Q, n2, x + w - e / 3, y, e / 3, h2, [a - e, sy, e, sh]);
  };
  const ground = (x, y, w, low) => {
    for (let o = 0; o < low - y; o += 4 * U) {
      const h2 = Math.min(4 * U + 0.4, low - y - o);
      block("ground", x, y + o, w, h2, o ? 72 : 0, h2 * 3);
    }
    block("ground", x, low - 2.4, w, 2.4, AT.ground[3] - 7, 7);
  };
  function stone(j, x, y, w, on) {
    const v = val(j);
    v.forEach((q, k) => {
      const a = x + (v.length - 1 - k) * w, top = y(k) - q * U;
      if (on) {
        g.fillStyle = "#ffd84f";
        g.beginPath();
        g.roundRect(a - 2, top - 3.5, w + 4, q * U + 7, 6);
        g.fill();
      }
      stamp2(g, Q, "stone_" + q, a + 0.5, top, w - 1, q * U);
    });
    if (v.length > 1) {
      const top = Math.max(y(0) - v[0] * U, y(1) - v[1] * U);
      g.fillStyle = night2() ? "#3a2f4c" : "#8a5526";
      g.beginPath();
      g.arc(x + w, top + 12, 4.5, 0, 7);
      g.fill();
      g.strokeStyle = "#ffe9c0";
      g.lineWidth = 1.2;
      g.stroke();
    }
  }
  function draw(now) {
    if (!Q) return;
    const nt = night2(), p = put(), top = tops(st, p), f = faults(st, p), low = Y + 46;
    g.setTransform(K, 0, 0, K, 0, 0);
    g.clearRect(0, 0, 430, 932);
    g.lineJoin = "round";
    ground(X1, lv(st.entry), 446 - X1, low);
    ground(-16, lv(st.to), sx(n - 1) + 16, low);
    for (let i = 0; i < n; i++) {
      const x = sx(i), h2 = lv(st.cap[i]) - 336;
      ground(x, lv(st.base[i]), W, low);
      block("arch", x, 262, W, h2, AT.arch[3] - h2 * 3, h2 * 3);
    }
    {
      const w = (W * n + 16) / 2, a = Math.min(w * 3.75, AT.lintel[2] / 2);
      stamp2(g, Q, "lintel", 215 - w, 246, w + 0.4, 24, [0, 0, a, 90]);
      stamp2(g, Q, "lintel", 215, 246, w, 24, [AT.lintel[2] - a, 0, a, 90]);
    }
    at.forEach((a, j) => {
      if (a >= 0 && hold?.j !== j) stone(j, sx(a + len(st.stones[j]) - 1), (k) => lv(st.base[a + k]), W);
    });
    for (let i = 0; i < n; i++) {
      const x = sx(i);
      const bad = f.over.includes(i);
      g.lineCap = "round";
      g.strokeStyle = nt ? "#1c1420" : "#3d1f0c";
      g.lineWidth = 13;
      g.beginPath();
      g.moveTo(x + 9, lv(st.cap[i]));
      g.lineTo(x + W - 9, lv(st.cap[i]));
      g.stroke();
      g.strokeStyle = bad ? "#ff4a2a" : "#ffd012";
      g.lineWidth = 7.5;
      g.stroke();
      g.lineCap = "butt";
    }
    for (const i of f.step) {
      const x = i < n ? sx(i) + W : sx(n - 1), a = i ? top[i - 1] : st.entry, b = i < n ? top[i] : st.to, y = (lv(a) + lv(b)) / 2;
      g.strokeStyle = "#fff4dc";
      g.lineWidth = 8;
      g.beginPath();
      g.moveTo(x, lv(a));
      g.lineTo(x, lv(b));
      g.stroke();
      g.strokeStyle = "#d8321a";
      g.lineWidth = 4.6;
      g.stroke();
    }
    st.stones.forEach((q, j) => {
      const x = home2[j];
      g.fillStyle = nt ? "rgba(16,10,24,.35)" : "rgba(100,60,20,.22)";
      g.beginPath();
      g.ellipse(x + TW * len(q) / 2, TY + 2, TW * len(q) / 2, 5, 0, 0, 7);
      g.fill();
      if (at[j] < 0 && hold?.j !== j) {
        stone(j, x, () => TY, TW, flash?.j === j && Math.sin(now / 100) > 0);
      }
    });
    if (flash && now < flash.t) {
      g.strokeStyle = "#ffe14f";
      g.lineWidth = 5;
      const w = W * len(st.stones[flash.j]);
      g.globalAlpha = 0.55 + 0.45 * Math.sin(now / 110);
      g.strokeRect(sx(flash.i + len(st.stones[flash.j]) - 1) + 3, lv(st.base[flash.i]) - 60, w - 6, 60);
      g.globalAlpha = 1;
    } else flash = null;
    if (hold) {
      const w = W * len(st.stones[hold.j]), i = spot();
      if (i >= 0) {
        g.fillStyle = "rgba(255,214,90,.35)";
        for (let k = 0; k < len(st.stones[hold.j]); k++) g.fillRect(sx(i + k) + 2, lv(st.base[i + k]) - val(hold.j)[k] * U, W - 4, val(hold.j)[k] * U);
      }
      g.globalAlpha = 0.96;
      stone(hold.j, hold.x - w / 2, () => hold.y, W, true);
      g.globalAlpha = 1;
    }
  }
  const spot = () => {
    const l = len(st.stones[hold.j]), i = Math.round((X1 - hold.x) / W - l / 2);
    return hold.y > 280 && hold.y < Y + 90 && i >= 0 && i + l <= n ? i : -1;
  };
  const loop = (now) => {
    if (dead) return;
    if (walk) {
      const e = clamp2((now - walk.t) / (still2() ? 1 : 300), 0, walk.pts.length - 1.001), i = Math.floor(e), a = walk.pts[i], b = walk.pts[i + 1], k = e - i;
      stand(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * Math.min(1, k * 1.6) - Math.sin(k * Math.PI) * 7);
      if (i !== walk.i) {
        walk.i = i;
        snd2.tone(150, 110, 0.09, 0, "triangle", 0.3);
      }
      if (e >= walk.pts.length - 1.01) {
        walk.end?.();
        walk = null;
      }
    }
    draw(now);
    raf = requestAnimationFrame(loop);
  };
  const snap = () => ({ at: at.slice(), turned: turned.slice() }), keep = () => {
    ui.moves(moves);
    ui.keep({ at, turned, moves });
  };
  function lay(j, i, quiet) {
    const l = len(st.stones[j]);
    at.forEach((a, k) => {
      if (k !== j && a >= 0 && a < i + l && i < a + len(st.stones[k])) at[k] = -1;
    });
    at[j] = i;
    if (!quiet) moves++;
    snd2.tone(170, 90, 0.12, 0, "triangle", 0.5);
    snd2.air(700, 300, 0.08, 0, 0.1);
    buzz2(8);
    const p = put(), f = faults(st, p);
    if (crossed(st, p)) {
      done = true;
      hold = null;
      const T = tops(st, p);
      walk = { t: performance.now() + 300, i: -1, pts: [[404, lv(st.entry)], ...T.map((v, q) => [sx(q) + W / 2, lv(v)]), [Math.max(26, sx(n - 1) - 34), lv(st.to)]], end: () => {
        fx2.party(215, 430);
        setTimeout(() => {
          if (!dead) ui.win(quiet ? st.par : moves, st.par, quiet);
        }, 700);
      } };
      if (!quiet) keep();
      return;
    }
    if (!quiet) {
      keep();
      if (f.over.some((q) => q >= i && q < i + l)) say2(ui.word("high"));
      else if (f.step.some((q) => q >= i && q <= i + l)) say2(ui.word("steep"));
    }
  }
  const P = (e) => {
    const r = cv.getBoundingClientRect();
    return [(e.clientX - r.left) / scale2, (e.clientY - r.top) / scale2];
  };
  cv.onpointerdown = (e) => {
    if (done || pid !== null) return;
    snd2.wake();
    flash = null;
    const [x, y] = P(e);
    let j = st.stones.findIndex((q, k) => at[k] < 0 && x > home2[k] - 5 && x < home2[k] + TW * len(q) + 5 && y > TY - 118 && y < TY + 20);
    if (j < 0) j = st.stones.findIndex((q, k) => at[k] >= 0 && x > sx(at[k] + len(q) - 1) && x < sx(at[k]) + W && y > lv(st.base[at[k]]) - val(k)[0] * U - 26 && y < lv(0) + 30);
    if (j < 0) return;
    pid = e.pointerId;
    try {
      cv.setPointerCapture(pid);
    } catch {
    }
    hold = { j, x, y, x0: x, y0: y, from: at[j], was: snap(), far: false };
    snd2.tap();
  };
  cv.onpointermove = (e) => {
    if (e.pointerId !== pid || !hold) return;
    const [x, y] = P(e);
    if (Math.hypot(x - hold.x0, y - hold.y0) > 7) hold.far = true;
    hold.x = x;
    hold.y = y - (hold.far ? 34 : 0);
  };
  cv.onpointerup = cv.onpointercancel = (e) => {
    if (e.pointerId !== pid) return;
    pid = null;
    const q = hold;
    if (!q) return;
    if (!q.far) {
      hold = null;
      if (q.from >= 0) {
        log.push(q.was);
        at[q.j] = -1;
        keep();
      } else if (two(st.stones[q.j])) {
        log.push(q.was);
        turned[q.j] ^= 1;
        snd2.tone(300, 420, 0.08, 0, "triangle", 0.25);
        keep();
      }
      return;
    }
    const i = spot();
    hold = null;
    if (i === q.from) return;
    log.push(q.was);
    if (i < 0) {
      at[q.j] = -1;
      keep();
    } else lay(q.j, i);
  };
  const answer = () => laid(st).out[0];
  ui.moves(moves);
  tool2("undo", 75, ui.word("undo"), () => {
    if (done || !log.length) return;
    ({ at, turned } = log.pop());
    snd2.tap();
    keep();
  }, dark);
  tool2("reset", 168, ui.word("reset"), () => {
    if (done) return;
    at = at.map(() => -1);
    moves = 0;
    log = [];
    snd2.tap();
    keep();
  }, dark);
  tool2("hint", 262, ui.word("hint"), () => {
    if (done) return;
    const p = put(), same = (j, i, r) => val(j).every((v, k) => p[i + k] === v) && true;
    for (const [j, i, r] of answer()) {
      const v = two(st.stones[j]) ? r ? [st.stones[j][1], st.stones[j][0]] : st.stones[j] : [st.stones[j]];
      if (v.every((x, k2) => p[i + k2] === x)) continue;
      let k = st.stones.findIndex((q, z) => at[z] < 0 && String(q) === String(st.stones[j]));
      if (k < 0) k = j;
      if (at[k] >= 0) {
        log.push(snap());
        at[k] = -1;
      }
      turned[k] = r;
      keep();
      flash = { j: k, i, t: performance.now() + 2800 };
      return;
    }
  }, dark);
  muteTool2(355, dark);
  raf = requestAnimationFrame(loop);
  return { stop() {
    dead = true;
    cancelAnimationFrame(raf);
  }, get s() {
    return { at, done };
  }, home: (j) => [home2[j] + TW * len(st.stones[j]) / 2, TY - 12], place: (j, i) => [X1 - (i + len(st.stones[j]) / 2) * W, lv(st.base[i]) + 24], answer, async solve() {
    if (done) return;
    at = at.map(() => -1);
    for (const [j, i, r] of answer()) {
      if (dead) return;
      turned[j] = r;
      await wait2(still2() ? 20 : 420);
      lay(j, i, true);
    }
  } };
}
function shards(st, idx, ui) {
  const t = scene2("mat"), dark = t === "day", K = Math.min(3, (devicePixelRatio || 1) * scale2), cv = el2("canvas", "jars");
  cv.width = 430 * K;
  cv.height = 932 * K;
  const g = cv.getContext("2d"), S = Math.min(58, 300 / st.W, 318 / st.H), X = 215 - st.W * S / 2, Y = 168, n = st.pieces.length, per = n > 4 ? 4 : n, Z = n > 4 ? 25 : 32, rows = Math.ceil(n / per), slot = (j) => {
    const r = j / per | 0, c = r === rows - 1 && n % per ? n % per : per;
    return [215 + (j % per - (c - 1) / 2) * (396 / per), 552 + r * 124 + (rows === 1 ? 70 : 28)];
  };
  let form = ui.mid?.form || st.pieces.map((p) => placeAt(p, 0, 0)), at = ui.mid?.at || st.pieces.map(() => null), moves = ui.mid?.moves || 0, log = [], hold = null, done = false, dead = false, flash = null, glowT = 0, raf = 0, pid = null;
  const span = (p) => [Math.max(...p.map((q) => q[0])) + 1, Math.max(...p.map((q) => q[1])) + 1], full = (no2) => {
    const f = /* @__PURE__ */ new Set();
    at.forEach((a, j) => {
      if (a && j !== no2) placeAt(form[j], ...a).forEach(([r, c]) => f.add(r * st.W + c));
    });
    return f;
  };
  const rnd = (a, b) => {
    const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5;
    return v - Math.floor(v) - 0.5;
  };
  function clay(j, x, y, s, on) {
    const p = form[j], has = (r, c) => p.some((q) => q[0] === r && q[1] === c), nt = night2(), o = j * 23 % 70, shade = ["rgba(255,236,200,.05)", "rgba(255,236,200,.17)", "rgba(90,24,0,.13)", "rgba(255,214,150,.11)"][j % 4];
    for (const [r, c] of p) {
      stamp2(g, Q, "clay", x + c * s - 0.4, y + r * s - 0.4, s + 0.8, s + 0.8, [o + c * 174, o + r * 174, 174, 174]);
      g.fillStyle = shade;
      g.fillRect(x + c * s, y + r * s, s, s);
    }
    g.fillStyle = nt ? "rgba(255,220,180,.10)" : "rgba(255,240,210,.22)";
    for (const [r, c] of p) if (!has(r - 1, c)) g.fillRect(x + c * s + 2, y + r * s + 3, s - 4, s * 0.1);
    g.strokeStyle = on ? "#ffd84f" : nt ? "#21121a" : "#4a2410";
    g.lineWidth = on ? 4 : Math.max(2, s * 0.055);
    g.beginPath();
    for (const [r, c] of p) for (const [a, b, u, v, m, o2] of [[-1, 0, 0, 0, 1, 0], [1, 0, 0, 1, 1, 1], [0, -1, 0, 0, 0, 1], [0, 1, 1, 0, 1, 1]]) if (!has(r + a, c + b)) {
      const x0 = x + (c + u) * s, y0 = y + (r + v) * s, x1 = x + (c + m) * s, y1 = y + (r + o2) * s;
      g.moveTo(x0, y0);
      for (const k of [0.33, 0.66]) {
        const w = rnd(r * 7 + c * 3 + a * 2 + k * 9 + j, b * 5 + c + k) * s * 0.05;
        g.lineTo(x0 + (x1 - x0) * k + (a ? 0 : w), y0 + (y1 - y0) * k + (a ? w : 0));
      }
      g.lineTo(x1, y1);
    }
    g.stroke();
  }
  function palm(k) {
    if (k <= 0) return;
    const q = S * 2.6, w = q * AT.palm[2] / AT.palm[3];
    g.globalAlpha = Math.min(1, k);
    stamp2(g, Q, "palm", X + st.W * S / 2 - w / 2, Y + st.H * S * 0.56 - q / 2, w, q);
    g.globalAlpha = 1;
  }
  let Q = null, mould = null;
  sheet(true, (i) => {
    Q = i;
    const n2 = `m${st.W}x${st.H}`, l = AT[n2 + "_l"], b = AT[n2 + "_b"], c = document.createElement("canvas");
    c.width = b[2];
    c.height = l[3] + b[3];
    const q = c.getContext("2d");
    stamp2(q, i, n2 + "_l", 0, 0, l[2], l[3]);
    stamp2(q, i, n2 + "_r", b[2] - l[2], 0, l[2], l[3]);
    stamp2(q, i, n2 + "_b", 0, l[3], b[2], b[3]);
    mould = c;
  });
  function draw(now) {
    if (!Q) return;
    const nt = night2(), f = full(hold?.j);
    g.setTransform(K, 0, 0, K, 0, 0);
    g.clearRect(0, 0, 430, 932);
    g.lineJoin = g.lineCap = "round";
    const w = st.W * S, h = st.H * S;
    g.fillStyle = nt ? "rgba(30,22,40,.72)" : "rgba(255,246,226,.92)";
    g.fillRect(X - 2, Y - 12, w + 4, h + 16);
    g.drawImage(mould, X - 20, Y - 12, w + 40, h + 32);
    for (let i = 0; i < st.W * st.H; i++) {
      const x = X + i % st.W * S, y = Y + (i / st.W | 0) * S;
      if (!st.off.includes(i)) {
        g.fillStyle = nt ? "rgba(255,230,190,.07)" : "rgba(150,95,45,.10)";
        g.beginPath();
        g.roundRect(x + 3, y + 3, S - 6, S - 6, 7);
        g.fill();
      } else if (i === st.eye) stamp2(g, Q, "handle", x + S * 0.03, y + S * 0.02, S * 0.94, S * 0.96);
    }
    g.fillStyle = nt ? "#ffd98a" : "#8a5526";
    if (!done) for (let c = 0; c < st.W; c++) {
      const x = X + (c + 0.5) * S, y = Y - 24 + (still2() ? 0 : Math.sin(now / 300) * 2.5);
      g.beginPath();
      g.moveTo(x - 7, y - 5);
      g.lineTo(x + 7, y - 5);
      g.lineTo(x, y + 5);
      g.closePath();
      g.fill();
    }
    at.forEach((a, j) => {
      if (a && hold?.j !== j) clay(j, X + a[1] * S, Y + a[0] * S, S);
    });
    st.pieces.forEach((_, j) => {
      const [x, y] = slot(j);
      if (!at[j] && hold?.j !== j) {
        const [r, c] = span(form[j]), z = Math.min(Z, 108 / r, 92 / c);
        clay(j, x - c * z / 2, y - r * z / 2, z, flash?.j === j && Math.sin(now / 100) > 0);
      }
    });
    if (flash && now < flash.t) {
      g.fillStyle = `rgba(255,214,70,${0.35 + 0.25 * Math.sin(now / 110)})`;
      for (const [r, c] of flash.cells) g.fillRect(X + c * S + 3, Y + r * S + 3, S - 6, S - 6);
    } else flash = null;
    if (hold?.far) {
      const q = aim(), why = q && slide(st, f, q);
      if (q && why !== "out") {
        const good = !why;
        if (why === "way" || good) for (const c of new Set(q.map((x) => x[1]))) {
          const bot = Math.max(...q.filter((x) => x[1] === c).map((x) => x[0]));
          g.fillStyle = good ? "rgba(70,170,140,.16)" : "rgba(216,50,26,.20)";
          g.fillRect(X + c * S + 2, Y - 14, S - 4, (bot + 1) * S + 14);
        }
        g.fillStyle = good ? "rgba(70,180,150,.45)" : "rgba(216,50,26,.42)";
        for (const [r, c] of q) g.fillRect(X + c * S + 3, Y + r * S + 3, S - 6, S - 6);
      }
    }
    if (hold) {
      const [r, c] = span(form[hold.j]);
      g.globalAlpha = 0.93;
      clay(hold.j, hold.x - c * S / 2, hold.y - r * S / 2, S, true);
      g.globalAlpha = 1;
    }
    if (done && idx % 3) palm((now - glowT) / 700);
  }
  const aim = () => {
    const [r, c] = span(form[hold.j]), a = Math.round((hold.y - Y) / S - r / 2), b = Math.round((hold.x - X) / S - c / 2);
    return a < -1 || a > st.H || b < -1 || b > st.W ? null : placeAt(form[hold.j], Math.max(0, a), b);
  };
  const loop = (now) => {
    if (dead) return;
    draw(now);
    raf = requestAnimationFrame(loop);
  }, snap = () => ({ at: at.slice(), form: form.slice() }), keep = () => {
    ui.moves(moves);
    ui.keep({ at, form, moves });
  };
  function lay(j, a, quiet) {
    at[j] = a;
    if (!quiet) moves++;
    snd2.tone(260, 150, 0.1, 0, "triangle", 0.45);
    snd2.tone(1700, 1300, 0.04, 0.02, "sine", 0.08);
    buzz2(8);
    if (at.every(Boolean)) {
      done = true;
      glowT = performance.now() + 250;
      fx2.party(215, 330);
      setTimeout(() => {
        if (!dead) ui.win(quiet ? st.par : moves, st.par, quiet);
      }, idx % 3 ? 1900 : 900);
    }
    if (!quiet) keep();
  }
  const free = (j) => {
    const f = full(j);
    return !placeAt(form[j], ...at[j]).some(([r, c]) => {
      for (let a = 0; a < r; a++) if (f.has(a * st.W + c)) return true;
      return false;
    });
  }, P = (e) => {
    const r = cv.getBoundingClientRect();
    return [(e.clientX - r.left) / scale2, (e.clientY - r.top) / scale2];
  };
  cv.onpointerdown = (e) => {
    if (done || pid !== null) return;
    snd2.wake();
    flash = null;
    const [x, y] = P(e);
    let j = st.pieces.findIndex((_, k) => at[k] && placeAt(form[k], ...at[k]).some(([r, c]) => x >= X + c * S && x < X + (c + 1) * S && y >= Y + r * S && y < Y + (r + 1) * S));
    if (j >= 0 && !free(j)) {
      snd2.tone(200, 150, 0.08, 0, "triangle", 0.3);
      return say2(ui.word("under"));
    }
    if (j < 0) j = st.pieces.findIndex((_, k) => {
      const [a, b] = slot(k);
      return !at[k] && Math.abs(x - a) < 198 / per && Math.abs(y - b) < 58;
    });
    if (j < 0) return;
    pid = e.pointerId;
    try {
      cv.setPointerCapture(pid);
    } catch {
    }
    hold = { j, x, y, x0: x, y0: y, was: snap(), far: false };
    if (!at[j]) {
      const s = slot(j);
      hold.x = s[0];
      hold.y = s[1];
    }
    snd2.tap();
  };
  cv.onpointermove = (e) => {
    if (e.pointerId !== pid || !hold) return;
    const [x, y] = P(e);
    if (Math.hypot(x - hold.x0, y - hold.y0) > 7) hold.far = true;
    if (hold.far) {
      hold.x = x;
      hold.y = y - 46 - span(form[hold.j])[0] * S * 0.3;
    }
  };
  cv.onpointerup = cv.onpointercancel = (e) => {
    if (e.pointerId !== pid) return;
    pid = null;
    const q = hold;
    if (!q) return;
    if (!q.far) {
      hold = null;
      log.push(q.was);
      if (at[q.j]) at[q.j] = null;
      else {
        form[q.j] = turnPiece(form[q.j]);
        snd2.tone(300, 420, 0.08, 0, "triangle", 0.25);
      }
      return keep();
    }
    const cells = aim(), why = cells ? slide(st, full(q.j), cells) : "away";
    hold = null;
    log.push(q.was);
    if (why) {
      at[q.j] = null;
      keep();
      if (why !== "away" && why !== "out") {
        say2(ui.word(why === "way" ? "shut" : why === "hole" ? "eye" : "noRoom"));
        snd2.tone(200, 150, 0.08, 0, "triangle", 0.3);
      }
      return;
    }
    lay(q.j, [Math.min(...cells.map((x) => x[0])), Math.min(...cells.map((x) => x[1]))]);
  };
  const answer = () => order(st, mended(st).out[0]), fit = (j, cells) => {
    const a = Math.min(...cells.map((x) => x[0])), b = Math.min(...cells.map((x) => x[1])), k = String(placeAt(cells, -a, -b).sort((x, y) => x[0] - y[0] || x[1] - y[1]));
    let p = form[j];
    for (let i = 0; i < 4 && String(p.slice().sort((x, y) => x[0] - y[0] || x[1] - y[1])) !== k; i++) p = turnPiece(p);
    return [p, [a, b]];
  };
  ui.moves(moves);
  tool2("undo", 75, ui.word("undo"), () => {
    if (done || !log.length) return;
    ({ at, form } = log.pop());
    snd2.tap();
    keep();
  }, dark);
  tool2("reset", 168, ui.word("reset"), () => {
    if (done) return;
    at = at.map(() => null);
    moves = 0;
    log = [];
    snd2.tap();
    keep();
  }, dark);
  tool2("hint", 262, ui.word("hint"), () => {
    if (done) return;
    const A = answer();
    const right = (j, c) => at[j] && String(placeAt(form[j], ...at[j]).map((x2) => x2.join(".")).sort()) === String(c.map((x2) => x2.join(".")).sort()), bad = at.findIndex((a, j) => a && !right(j, A.find((x2) => x2[0] === j)[1]) && free(j));
    if (bad >= 0) {
      log.push(snap());
      at[bad] = null;
      keep();
      return;
    }
    const x = A.find(([j, c]) => !at[j] && !slide(st, full(), c));
    if (!x) return;
    const [p] = fit(...x);
    log.push(snap());
    form[x[0]] = p;
    keep();
    flash = { j: x[0], cells: x[1], t: performance.now() + 3e3 };
  }, dark);
  muteTool2(355, dark);
  raf = requestAnimationFrame(loop);
  return { stop() {
    dead = true;
    cancelAnimationFrame(raf);
  }, get s() {
    return { at, done, form };
  }, answer, slot, spanOf: (j) => span(form[j]), X, Y, S, turnsTo: (j, c) => {
    let k = 0, p = form[j];
    const w = String(fit(j, c)[0]);
    while (String(p) !== w && k < 4) {
      p = turnPiece(p);
      k++;
    }
    return k;
  }, async solve() {
    if (done) return;
    at = at.map(() => null);
    for (const [j, c] of answer()) {
      if (dead) return;
      const [p, a] = fit(j, c);
      form[j] = p;
      await wait2(still2() ? 20 : 480);
      lay(j, a, true);
    }
  } };
}
var door2, READY, PX, ease2, tint, sheet, stamp2, piece, kept, TALES, told, KINDS, look_modern_default;
var init_look_modern = __esm({
  "games/caravan/look-modern.js"() {
    init_pieces();
    init_rules();
    init_look_road();
    door2 = self.door;
    READY = 8;
    PX = [[420, 1990], [930, 1850], [1010, 1600], [560, 1470], [390, 1210], [860, 1070], [970, 810], [620, 560]].map(([x, y]) => [x / 2.625 - 51.67, y / 2.625]);
    ease2 = (t) => t < 0.5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2;
    tint = (i, col) => {
      const c = document.createElement("canvas");
      c.width = i.width;
      c.height = i.height;
      const g = c.getContext("2d");
      g.drawImage(i, 0, 0);
      g.globalCompositeOperation = "multiply";
      g.fillStyle = col;
      g.fillRect(0, 0, c.width, c.height);
      g.globalCompositeOperation = "destination-in";
      g.drawImage(i, 0, 0);
      return c;
    };
    sheet = (dusk, then) => door2.after(new Promise((r) => {
      const i = new Image();
      i.onload = i.onerror = () => r(i);
      i.src = pic2("pieces");
    }).then((i) => then(dusk && night2() ? tint(i, "#c2b2cc") : i)));
    stamp2 = (g, P, n, x, y, w, h, [sx, sy, sw, sh] = [0, 0, AT[n][2], AT[n][3]]) => g.drawImage(P, AT[n][0] + sx, AT[n][1] + sy, sw, sh, x, y, w, h);
    piece = (n, w, p) => {
      const [x, y, a, b] = AT[n], k = w / a, e = el2("span", "cut", p);
      e.style.cssText = `position:absolute;left:0;top:0;overflow:hidden;pointer-events:none;width:${w}px;height:${b * k}px`;
      im("pieces", -x * k, -y * k, SIZE[0] * k, SIZE[1] * k, e);
      return e;
    };
    kept = null;
    TALES = { 4: (ui) => ["story_2", [ui.word("after")[4]], ui.word("nextOne")], 23: (ui) => ["story_3", ui.word("ending"), ui.word("theEnd")] };
    told = (ui, i) => {
      const first = !!kept && kept.done[i] === void 0;
      return { ...ui, win(n, par, shown) {
        ui.win(n, par, shown);
        if (!first || shown) return;
        const w = $2("win");
        w.hidden = true;
        page(...TALES[i](ui), () => {
          w.hidden = false;
        });
      } };
    };
    KINDS = { well, stars: sky, gate, jar: shards, mat, echo, sand, sluice };
    look_modern_default = { home, helps: (st) => ({ stars: "helpStars", well: st.dry ? "helpDry" : "helpWell", gate: st.stones?.some(Array.isArray) ? "helpWide" : "helpGate", jar: st.eye !== void 0 ? "helpEye" : "helpJar", mat: st.fold === void 0 ? "helpMat" : "helpFold", echo: st.two?.length ? "helpTwo" : "helpEcho", sand: st.bar ? "helpBar" : "helpSand", sluice: st.drain ? "helpDrain" : "helpSluice" })[st.kind], create: (st, idx, ui) => KINDS[st.kind](st, idx, TALES[idx] ? told(ui, idx) : ui), ahead: (st) => {
      const t = night2() ? "night" : "day", road = { mat: "palm", echo: "arches", sand: "valley", sluice: "oasis" }[st.kind];
      return road ? [`r_${road}_${t}`, "r_road"] : [{ well: "well_" + t, stars: "sky_night", gate: "gate_" + t, jar: "mat_" + t }[st.kind]];
    } };
  }
});

// games/caravan/main.js
import { start } from "../../engines/city/1/shell.js";

// games/caravan/stages.js
var stages_default = [
  { "stop": 0, "kind": "well", "jars": [3, 5], "full": [0, 0], "want": 4, "par": 6 },
  { "stop": 0, "kind": "well", "jars": [4, 9], "full": [0, 0], "want": 6, "par": 8 },
  { "stop": 0, "kind": "well", "jars": [12, 7, 5], "full": [12, 0, 0], "want": 6, "dry": 1, "twice": 1, "par": 11 },
  { "stop": 1, "kind": "stars", "stars": [2, 5, 8, 11, 14, 17, 24, 26, 29], "start": 17, "end": 24, "par": 8 },
  { "stop": 1, "kind": "stars", "stars": [0, 1, 18, 19, 20, 25, 26, 29, 31, 32, 36, 37, 42, 44], "start": 25, "end": 29, "par": 13 },
  { "stop": 1, "kind": "stars", "stars": [7, 8, 9, 12, 18, 20, 21, 22, 27, 29, 30, 31, 33, 34, 35, 36, 39, 41, 44, 46], "start": 18, "end": 12, "par": 19 },
  { "stop": 2, "kind": "gate", "base": [0, 2, 0, 4], "cap": [5, 5, 5, 6], "entry": 3, "to": 5, "stones": [1, 2, 3, 4], "par": 4 },
  { "stop": 2, "kind": "gate", "base": [1, 1, 1, 2, 0, 0], "cap": [5, 5, 6, 5, 4, 4], "entry": 3, "to": 1, "stones": [1, 2, 2, 3, 3, 4], "par": 6 },
  { "stop": 2, "kind": "gate", "base": [1, 1, 0, 0, 0, 1, 4], "cap": [5, 5, 4, 4, 5, 5, 5], "entry": 3, "to": 4, "stones": [1, 2, 2, 3, 4, [2, 3]], "par": 6 },
  { "stop": 3, "kind": "jar", "W": 4, "H": 4, "off": [12, 15], "pieces": [[[0, 0], [1, 0], [1, 1]], [[0, 0], [1, 0], [2, 0], [3, 0]], [[0, 0], [0, 1], [1, 1]], [[0, 0], [1, 0], [1, 1], [1, 2]]], "par": 4 },
  { "stop": 3, "kind": "jar", "W": 5, "H": 5, "off": [20, 24], "pieces": [[[0, 0], [0, 1], [0, 2]], [[0, 0], [0, 1], [0, 2], [0, 3], [1, 0]], [[0, 0], [1, 0], [1, 1], [2, 0]], [[0, 1], [1, 0], [1, 1]], [[0, 2], [1, 0], [1, 1], [1, 2], [2, 0]], [[0, 0], [1, 0], [2, 0]]], "par": 6 },
  { "stop": 3, "kind": "jar", "W": 5, "H": 6, "off": [8, 25, 29], "eye": 8, "pieces": [[[0, 1], [1, 0], [1, 1], [1, 2], [2, 1]], [[0, 2], [1, 0], [1, 1], [1, 2]], [[0, 0], [0, 1], [0, 2]], [[0, 1], [1, 1], [2, 0], [2, 1]], [[0, 0], [0, 1], [1, 1]], [[0, 0], [0, 1], [1, 0], [1, 1]], [[0, 0], [0, 1], [1, 1], [2, 1]]], "par": 7 },
  { "stop": 4, "kind": "mat", "n": 4, "rows": 6, "marks": [[1, 1, 0], [3, 3, 2], [4, 1, 1], [4, 2, 2], [4, 3, 3], [5, 1, 0], [5, 2, 2], [5, 3, 3]], "par": 6 },
  { "stop": 4, "kind": "mat", "n": 5, "rows": 7, "marks": [[2, 1, 0], [3, 3, 4], [3, 4, 3], [4, 0, 2], [4, 3, 3], [4, 4, 4], [5, 2, 2], [5, 3, 3], [5, 4, 4], [6, 0, 0], [6, 3, 1]], "par": 7 },
  { "stop": 4, "kind": "mat", "n": 5, "rows": 8, "fold": 2, "marks": [[1, 1, 1], [2, 4, 3], [4, 3, 4], [4, 4, 0], [5, 1, 0], [5, 3, 1], [5, 4, 4], [6, 1, 0], [6, 3, 2], [7, 0, 3], [7, 1, 0], [7, 2, 1], [7, 3, 4]], "par": 8 },
  { "stop": 5, "kind": "echo", "H": 4, "W": 3, "two": [], "knocks": [[0, 0, 1], [0, 1, 2], [1, 1, 3], [2, 0, 3], [2, 1, 1]], "par": 10 },
  { "stop": 5, "kind": "echo", "H": 5, "W": 4, "two": [], "knocks": [[0, 0, 2], [0, 1, 3], [0, 2, 2], [1, 0, 1], [2, 1, 3], [2, 2, 3], [3, 0, 3], [3, 1, 1], [3, 2, 1]], "par": 20 },
  { "stop": 5, "kind": "echo", "H": 5, "W": 5, "two": [[22, 23], [6, 7]], "knocks": [[0, 0, 1], [0, 2, 2], [0, 3, 3], [1, 2, 3], [2, 0, 1], [2, 1, 2], [2, 3, 1], [3, 0, 1], [3, 1, 3], [3, 2, 2], [3, 3, 3]], "par": 22 },
  { "stop": 6, "kind": "sand", "rows": [[0, 1, 2], [3, 4, 5], [6, 7, 8]], "base": [6, 6, 6, 2, 2, 2, 0, 2, 1], "out": [[3, 4], [4], [4, 5], [7, 6], [6, 7], [8, 7], [], [], []], "heaps": [1, 2, 3], "want": [0, 0, 0, 1, 1, 0, 3, 0, 1], "par": 3 },
  { "stop": 6, "kind": "sand", "rows": [[0, 1, 2], [3, 4, 5], [6, 7, 8, 9]], "base": [7, 7, 7, 2, 2, 3, 0, 1, 1, 0], "out": [[3, 4], [4, 3], [5, 4], [6, 7], [8, 7], [8, 9], [], [], [], []], "heaps": [1, 2, 3, 3], "want": [0, 0, 0, 1, 1, 0, 3, 1, 2, 1], "par": 4 },
  { "stop": 6, "kind": "sand", "rows": [[0, 1, 2], [3, 4, 5, 6], [7, 8, 9, 10]], "base": [8, 8, 8, 3, 3, 4, 2, 2, 1, 2, 0], "out": [[3, 4], [5, 4], [5, 6], [7, 8], [7, 8], [8, 9], [10, 9], [], [], [], []], "bar": [5, 8], "heaps": [1, 2, 3, 4], "want": [0, 0, 0, 1, 1, 0, 0, 2, 2, 2, 2], "par": 4 },
  { "stop": 7, "kind": "sluice", "boards": [[0, 2], [2]], "home": [0, 1], "silt": [0, 1], "exit": 4, "par": 15 },
  { "stop": 7, "kind": "sluice", "boards": [[0], [2], [1, 2]], "home": [2, 2, 2], "silt": [0, 1], "exit": 1, "par": 19 },
  { "stop": 7, "kind": "sluice", "boards": [[0, 1], [1], [0, 2]], "home": [1, 1, 2], "silt": [0, 1, 2], "exit": 4, "drain": [2, 0], "par": 25 }
];

// games/caravan/text.js
var litres = (n) => n === 1 ? "لتر واحد" : n === 2 ? "لتران" : n <= 10 ? `${n} لترات` : `${n} لترًا`;
var text_default = {
  goal: "أعد الماء إلى الواحة",
  won: "أحسنت",
  unit: "نقلة",
  names: ["نصيب لوز", "نصيب الطريق", "آخر جرة", "أول الدرب", "مفترق النجوم", "سماء القافلة", "أول خفّ", "السرج تحت القوس", "الحجر ذو الظهرين", "قاعدة لا تتدحرج", "نخلة على البطن", "ما لا يُرمَّم", "طرف الحصير", "نسج متين", "السعفة المطويّة", "رجع الطرق", "حجارة تتجاوب", "رجع واحد لحجرين", "حفنة في المنخفض", "بين الكثبان", "وراء المصطبة", "مقبض الساقية", "الطمي بين الألواح", "ما يبقى مفتوحًا"],
  help: "رافق نائلًا ولوزًا إلى العين. المس المحطة المفتوحة على الخريطة، وحل ألغازها لتكمل الطريق.",
  helpWell: "المس جرة لتختارها، ثم املأها من القِربة أو أعدها إليها، أو المس جرة ثانية لتصب فيها. الصب يتوقف حين تمتلئ الثانية أو تفرغ الأولى.",
  helpDry: "فرغت القِربة. المس جرة ثم جرة ثانية لتصب فيها. الصب يتوقف حين تمتلئ الثانية أو تفرغ الأولى.",
  helpStars: "المس النجمة التالية في الصف نفسه أو العمود نفسه. مر بكل النجوم مرة واحدة، وانتهِ عند النجمة الكبيرة. ولا ترجع في الاتجاه الذي جئت منه.",
  helpGate: "اسحب حجرًا إلى كل حفرة. لا يعلُ حجر على الخط الذهبي، ولا يزد الفرق بين خطوتين متجاورتين على شقّ واحد.",
  helpWide: "هذا الحجر العريض يملأ حفرتين. المسه في الأسفل ليقلب طرفيه. والقاعدة كما هي: لا تتجاوز الخط الذهبي، ولا فرق أكثر من شقّ واحد.",
  helpJar: "اسحب كل كسرة إلى القالب من أعلاه، تنزل بخط مستقيم ولا تعبر فوق فخار ثابت. المس الكسرة في الأسفل لتديرها.",
  helpEye: "للجرة عروة صنعها الفخّار، حافتها ملساء. اتركها مفتوحة، واملأ الباقي بالقاعدة نفسها.",
  helpMat: "اسحب السعفة من أحد الطرفين إلى موضع في الداخل، فينزل صف جديد من الحصير. ويجب أن يطابق النسج كل علامة باقية من الحصير القديم.",
  helpFold: "إحدى السعفات مطويّة ولها وجهان: كلما سحبتها انقلبت وظهر وجهها الآخر. والباقي بالقاعدة نفسها.",
  helpEcho: "اطرق الدوائر بين الحجارة: كل نبضة تجويف واحد خلف الحجارة الأربعة حولها. ثم المس الحجر لتعلّمه أجوف، والمسه ثانية لتعلّمه مصمتًا.",
  helpTwo: "حجران تمسكهما عارضة واحدة يغطيان تجويفًا واحدًا: لهما حال واحدة، ونبضتهما تُحسب مرة. والباقي بالقاعدة نفسها.",
  helpSand: "اسحب كل كومة إلى موضع صب في الأعلى. تنزل حفناتها واحدة واحدة إلى أقصر برج يصله الأخدود، وإن تساوى برجان فإلى الأخدود الأعرض. املأ الأطر المرسومة كلها.",
  helpBar: "على أحد الأخاديد عتبة من درجتين: لا تعبرها الحفنة إلا إذا كان البرج بعدها أخفض بدرجتين. والباقي بالقاعدة نفسها.",
  helpSluice: "المس كتلة الطمي لتصعد إلى النافذة التي فوقها، واسحب الألواح يمينًا ويسارًا فتحمل ما في نوافذها. أخرج الطمي كله من الفتحة العليا، ثم أعد كل لوح إلى إطاره.",
  helpDrain: "للساقية فتحة تصريف صنعها أهلها، فلا يغطّها لوح. والباقي بالقاعدة نفسها.",
  tale: ["جفّت بئر الواحة، وتقاسم أهلها ما بقي في القِرَب.", "في آخر درب النجوم عين لا تجف. دلّت الجدّة نائلًا على أول الدرب، وأرسلت معه لوزًا."],
  begin: "ابدأ الرحلة",
  stops: ["البئر القديمة", "درب النجوم", "بوابة الحجر", "الجرة المكسورة", "النخلة الوحيدة", "الأقواس", "الوادي", "الواحة"],
  lines: ["أنزل نائل الدلو. عاد وفيه خنفساء، ولا قطرة.", "بدت نجوم الدرب قريبة، تكاد تقع تحت خفّ لوز.", "رفع لوز خفّه فوق أول عتبة، ثم أعاده بحذر.", "خلف البوابة، دحرج لوز بشفته كسرة فخار نحو نائل.", "عند النخلة الوحيدة، حرّك لوز حصيرًا بأطراف شفته.", "تحت الأقواس، خطا لوز فوق حجر، فأجابه رنين خافت.", "انخفض الطريق، وبقي الطمي ملتصقًا بجانب الوادي.", "جرت العين صافية، وفاض الماء بعيدًا عن الساقية القديمة.", "عاد الماء إلى البئر، وعاد نائل ولوز إلى البيت."],
  after: ["عدّ نائل نصيب الرحلة على أصابعه.", "لامست شفة لوز الجرّة. قال نائل: حسبتُ نصيبك، اطمئن.", "غطّت جدّته آخر جرّة بخرقتها القديمة.", "تبع لوز أصابع نائل، من نجمة إلى نجمة.", "على حجر منخفض، وجد نائل نخلة تنقصها سعفة.", "مسح الحجر بكمّه. لم تكن السعفة مدفونة تحت الرمل.", "عبر العتبة الأولى، ولم تقفز الجرار على ظهره.", "تقدّم لوز قبل أن يدعوه نائل.", "مشى لوز تحت القوس كأنه صاحب البوابة.", "ثبتت قاعدة الجرّة، ولم تتدحرج.", "التأم بطن الجرّة. وهذه النخلة أيضًا تنقصها سعفة!", "مرّر نائل إصبعه في العروة، فبقيت مفتوحة.", "جمع نائل أول سعفتين، فسكنت حافة الحصير.", "شدّ نائل الحصير برفق. هذه المرة لم ينفرط.", "تحت الحصير ظهر أثر طمي يمتد نحو الأقواس.", "عاد الطرق بنبضة واضحة، فقرّب لوز أذنه من الحجر.", "أشار نائل إلى الحجارة المجوّفة، فمدّ لوز عنقه نحوها.", "انزاحت السدادات، وظهر طرف مجرى حجري قديم.", "نامت حفنة الرمل حيث انتهى أثر المنحدر.", "رأى نائل كيف يبدّل الرمل طريق الحفنة التالية.", "وراء المصطبة قاد أثر الطمي إلى ساقية تحت الربوة.", "أبعد نائل اللوح، فبان الطمي على المصفاة.", "على المقبض نخلة ناقصة. قال نائل: هذا ختم جدّتي!", "ترك فتحة التصريف مفتوحة، فجرى الماء في المجرى القديم."],
  ending: ["سبقهما الماء إلى البئر، وكانت الجدّة تنتظر عند حافتها.", "أراها نائل طبعة النخلة. قالت: أصلحتُ الساقية قبلك بسنين.", "ابتسمت، فناول نائل لوزًا الدلو قبل أن يشرب."],
  theEnd: "تمّت الرحلة",
  leaving: ["مع أول نجمة، خرج الاثنان يطلبان العين التي لا تجف.", "وراء آخر نجمة، بان رأس بوابة فوق الرمل.", "تركا خلفهما درجًا سهلًا لمن يمرّ بعدهما.", "نسخ النخلة بفحمة على الخرقة، وترك الجرّة تجفّ.", "طوى نائل الحصير عند الجذع، وتبع لوز أثر الطمي.", "مال المجرى نحو الوادي، فمضى الاثنان بمحاذاته.", "صعدا الربوة. أشار نائل إلى نخيل واحتهم البعيد."],
  title: (a, n) => `${a} · ${n} من 3`,
  stage: (n, of) => `المحطة ${n} من ${of}`,
  far: "أكمل المحطة التي قبلها أولًا",
  soon: "هذه المحطة لم تجهز بعد",
  want: (n) => `المطلوب: ${litres(n)} في جرة`,
  wantTwo: (n) => `المطلوب: ${litres(n)} في كل جرة من جرتين`,
  fill: "املأها من القِربة",
  empty: "أعدها إلى القِربة",
  first: "المس جرة أولًا",
  full: "الجرة ممتلئة",
  none: "الجرة فارغة",
  left: (n) => n === 0 ? "وصلت" : n === 1 ? "بقيت نجمة" : n === 2 ? "بقيت نجمتان" : n <= 10 ? `بقيت ${n} نجوم` : `بقيت ${n} نجمة`,
  stuck: "لا نجمة تصل إليها من هنا، تراجع",
  wrong: "الطريق من هنا لا يكتمل، تراجع",
  onward: "أكمل الرحلة",
  nextOne: "التالي",
  high: "السرج يمسّ القوس هنا",
  steep: "الدرجة عالية على لوز",
  shut: "كسرة ثابتة تسد الطريق من أعلى",
  noRoom: "لا مكان لها هنا",
  eye: "هذه العروة تبقى مفتوحة",
  under: "فوقها كسرة، أخرج العليا أولًا",
  laid: (n, of) => `${n} من ${of}`,
  rowsLeft: (n) => n === 0 ? "اكتمل الحصير" : n === 1 ? "بقي صف واحد" : n === 2 ? "بقي صفّان" : `بقيت ${n} صفوف`,
  ends: "اسحب سعفة من أحد الطرفين",
  tornMat: "لا يطابق الحصير القديم هنا",
  knocksLeft: (n) => n === 1 ? "بقيت طرقة واحدة" : n === 2 ? "بقيت طرقتان" : `بقيت ${n} طرقات`,
  markThem: "علّم الحجارة المجوّفة",
  notSo: "هذه العلامة لا توافق الطرقات",
  heapsLeft: (n) => n === 0 ? "انتهت الأكوام" : n === 1 ? "بقيت كومة واحدة" : n === 2 ? "بقيت كومتان" : `بقيت ${n} أكوام`,
  notShape: "الشكل لا يطابق الأطر، تراجع",
  tooMuch: "زاد الرمل على الإطار هنا، تراجع",
  siltLeft: (n) => n === 1 ? "بقيت كتلة طمي" : n === 2 ? "بقيت كتلتا طمي" : `بقيت ${n} كتل طمي`,
  boardsHome: "أعد الألواح إلى إطاراتها",
  noWindow: "لا نافذة فارغة فوقها",
  keepOpen: "هذه الفتحة تبقى مفتوحة",
  undo: "تراجع",
  reset: "إعادة",
  hint: "تلميح"
};

// games/caravan/main.js
start({ stages: stages_default, text: text_default, look: () => Promise.resolve().then(() => (init_look_modern(), look_modern_exports)) });
