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

// games/box/rules.js
var rules_exports = {};
__export(rules_exports, {
  G: () => G,
  N: () => N,
  SAFE: () => SAFE,
  apply: () => apply,
  cells: () => cells,
  fall: () => fall,
  fresh: () => fresh,
  iron: () => iron,
  key: () => key,
  moves: () => moves,
  onMag: () => onMag,
  opened: () => opened,
  turn: () => turn,
  won: () => won
});
function fall(st, at, r, open = true, free = onMag(st, at), held = /* @__PURE__ */ new Set()) {
  const [dx, dy] = G[r], n = at.length, pos = at.slice(), dist = at.map(() => 0);
  for (; ; ) {
    const own = /* @__PURE__ */ new Map();
    pos.forEach((p, i) => cells(st, i, p).forEach((c) => own.set(c, i)));
    const stuck = new Set(onMag(st, pos).filter((i) => !free.includes(i)));
    stuck.forEach((i) => held.add(i));
    const hold = pos.map((p, i) => cells(st, i, p).map((c) => {
      const x = c % N + dx, y = (c / N | 0) + dy, q = y * N + x;
      if (x < 0 || y < 0 || x >= N || y >= N || st.walls.includes(q) || !open && q === st.gate) return -1;
      const o = own.get(q);
      return o === void 0 || o === i ? -2 : o;
    }).filter((o) => o !== -2));
    for (let ch = true; ch; ) {
      ch = false;
      for (let i = 0; i < n; i++) if (!stuck.has(i) && hold[i].some((o) => o === -1 || stuck.has(o))) {
        stuck.add(i);
        ch = true;
      }
    }
    if (stuck.size === n) return { at: pos, dist, held: [...held] };
    for (let i = 0; i < n; i++) if (!stuck.has(i)) {
      pos[i] += dy * N + dx;
      dist[i]++;
    }
  }
}
function turn(st, s, m) {
  const r = (s.r + m) % 4, steps = [];
  const free = onMag(st, s.at), held = /* @__PURE__ */ new Set();
  let at = s.at, open = opened(st, at), broke = false;
  for (; ; ) {
    const f = fall(st, at, r, open, free, held);
    steps.push({ from: at, ...f, open });
    if (st.glass !== void 0 && f.dist[st.glass] > SAFE) {
      broke = true;
      break;
    }
    at = f.at;
    const o = opened(st, at), was = open;
    open = o;
    if (!o || was) break;
  }
  return { r, at, steps, broke, held: [...held] };
}
var N, SAFE, G, cells, fresh, opened, iron, onMag, apply, moves, won, key;
var init_rules = __esm({
  "games/box/rules.js"() {
    N = 7;
    SAFE = 3;
    G = [[0, 1], [1, 0], [0, -1], [-1, 0]];
    cells = (st, i, p) => {
      const [w, h] = st.pieces[i], o = [];
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) o.push(p + y * N + x);
      return o;
    };
    fresh = (st) => ({ r: 0, at: st.at.slice() });
    opened = (st, at) => st.gate === void 0 || at.some((p, i) => cells(st, i, p).some((c) => c === st.plate || c === st.gate));
    iron = (st, i) => i > 0 && i !== st.glass;
    onMag = (st, at) => st.mag === void 0 ? [] : at.map((p, i) => i).filter((i) => iron(st, i) && cells(st, i, at[i]).includes(st.mag));
    apply = (st, s, m) => {
      const t = turn(st, s, m);
      return t.broke ? null : { r: t.r, at: t.at };
    };
    moves = (st, s) => [1, 3].map((m) => ({ m, s: apply(st, s, m) })).filter((x) => x.s);
    won = (st, s) => s.at[0] === st.lock;
    key = (s) => s.at.reduce((a, p) => a * 49 + p, s.r);
  }
});

// games/box/pieces.js
var pieces_default;
var init_pieces = __esm({
  "games/box/pieces.js"() {
    pieces_default = { "weight_big": [0, 0, 300, 300], "weight_v": [304, 0, 150, 300], "bottle": [458, 0, 150, 168], "ball": [612, 0, 150, 150], "block_1": [766, 0, 150, 150], "block_2": [920, 0, 150, 150], "block_3": [1074, 0, 150, 150], "block_4": [1228, 0, 150, 150], "gate_frame": [1382, 0, 150, 150], "gate_left": [1536, 0, 75, 150], "gate_right": [1615, 0, 75, 150], "key": [1694, 0, 150, 150], "lock": [1848, 0, 150, 150], "lock_open": [0, 304, 150, 150], "weight_h": [154, 304, 300, 150], "button_off": [458, 304, 138, 138], "button_on": [600, 304, 138, 138], "spill": [742, 304, 180, 120], "pointer": [926, 304, 90, 90], "shard_1": [1020, 304, 54, 54], "shard_2": [1078, 304, 54, 54], "shard_3": [1136, 304, 54, 54], "shard_4": [1194, 304, 54, 54], "shard_5": [1252, 304, 54, 54], "shard_6": [1310, 304, 54, 54] };
  }
});

// games/box/look-modern.js
var look_modern_exports = {};
__export(look_modern_exports, {
  default: () => look_modern_default
});
import { rr, clamp, wrap } from "../../engines/lab/2/kit.js";
import { art, loader, at as img, cast, backdrop } from "../../engines/lab/2/art.js";
function scene(g, b, api) {
  const d = api.night ? "_night" : "_day";
  backdrop(g, "bg" + d, b);
  cast(g, "dial" + d, MX + 6, MY + 14, { a: 0.5 });
  img(g, "dial" + d, MX, MY);
  g.strokeStyle = "#4a2f12";
  g.lineWidth = 2;
  g.beginPath();
  g.arc(MX, MY, 250.6, 0, 7);
  g.stroke();
}
function box(st, id) {
  if (wood[id]) return wood[id];
  wood = {};
  const k = 3, z = S + 2 * F, c = document.createElement("canvas");
  c.width = c.height = (z + 4) * k;
  const g = c.getContext("2d");
  g.scale(k, k);
  g.translate(2, 2);
  const X = (p) => F + p % N * C, Y = (p) => F + (p / N | 0) * C;
  g.drawImage(art.box_shell, 0, 0, z, z);
  img(g, "lock", X(st.lock) + C / 2, Y(st.lock) + C / 2);
  g.save();
  g.shadowColor = "rgba(0,0,0,.75)";
  g.shadowBlur = 7 * k;
  for (const p of st.walls) {
    g.fillStyle = "#2a1408";
    g.fillRect(X(p) + 1, Y(p) + 1, C - 2, C - 2);
  }
  g.restore();
  for (const p of st.walls) g.drawImage(art["block_" + (1 + (p * 5 + (p / N | 0)) % 4)], X(p), Y(p), C, C);
  return wood[id] = c;
}
function gate(g, x, y, k) {
  img(g, "gate_frame", x, y);
  g.save();
  g.beginPath();
  g.rect(x - 19, y - 19, 38, 38);
  g.clip();
  for (const s of [-1, 1]) g.drawImage(art[s < 0 ? "gate_left" : "gate_right"], x + (s < 0 ? -20 : 0) + s * k * 15, y - 20, 20, 40);
  g.restore();
  if (k > 0.5) {
    g.strokeStyle = "rgba(123,240,222,.9)";
    g.lineWidth = 2;
    rr(g, x - 23, y - 23, 46, 46, 5);
    g.stroke();
  }
}
function magnet(g, x, y, k) {
  img(g, "magnet_off", x, y, { s: 1.12 });
  if (k > 0.01) {
    g.save();
    g.globalAlpha = k;
    img(g, "magnet_on", x, y, { s: 1.12 });
    g.restore();
  }
}
function make(api) {
  const { snd } = api;
  let ang = 0, av = 0, held = null, way = 0, drop = null, glow = null, tick = 0, door = 1, shards = [], back = null, hand = null, auto = 0, pull = 0;
  const mass = (i) => {
    const [w, h] = api.st.pieces[i];
    return w * h;
  }, spot = (i, p) => {
    const [w, h] = api.st.pieces[i];
    return [(p % N + w / 2) * C - S / 2, ((p / N | 0) + h / 2) * C - S / 2];
  };
  const tipOver = (m) => {
    way = m;
    const t = turn(api.st, api.s, m);
    drop = { ...t, n: 0, y: 0, v: 0, hit: t.steps[0].dist.map((d) => !d), quiet: 0 };
  };
  const land = () => {
    const d = drop, m = way;
    drop = null;
    way = 0;
    ang = av = 0;
    if (d.broke) {
      back = { t: 0, m, fell: d.steps[d.n].at };
      return;
    }
    const n = { r: d.r, at: d.at };
    api.commit(n, null);
    if (won(api.st, n)) {
      snd.cut("clang", { len: 0.24, vol: 0.8, rate: 0.8 });
      snd.cut("clack", { at: 0.16, len: 0.38, vol: 0.8, rate: 0.8 });
    }
    if (hand !== null) held = { a: hand, raw: 0, t: 0 };
  };
  const smash = () => {
    snd.cut("clang", { len: 0.2, vol: 0.9, rate: 2.1, high: 900 });
    snd.cut("clang", { at: 0.05, len: 0.22, vol: 0.6, rate: 2.8, high: 1200 });
    snd.cut("clack", { len: 0.2, vol: 0.8, rate: 1.6, high: 500 });
    const p = drop.steps[drop.n].at[api.st.glass], [x, y] = spot(api.st.glass, p);
    shards = Array.from({ length: 16 }, (_, i) => ({ x, y, u: Math.cos(i * 2.4) * (50 + i * 9), v: Math.sin(i * 2.4) * (50 + i * 9), a: i, s: 3 + i % 4 * 2 }));
    shards.ox = x;
    shards.oy = y;
    api.say(api.word("broke"), 3200);
  };
  const A = (x, y) => Math.atan2(y - MY, x - MX);
  return {
    get idle() {
      return !drop && !auto && !back && !held;
    },
    sync() {
      ang = av = way = auto = 0;
      held = drop = glow = back = hand = null;
      shards = [];
      door = opened(api.st, api.s.at) ? 1 : 0;
    },
    rush() {
      hand = null;
      if (auto) {
        tipOver(auto);
        auto = 0;
      }
      if (drop) land();
      back = null;
      shards = [];
      held = null;
      ang = av = 0;
    },
    down(x, y) {
      glow = null;
      hand = A(x, y);
      if (drop || back) return;
      held = { a: hand, raw: ang, t: ang };
    },
    move(x, y) {
      if (hand !== null) hand = A(x, y);
      if (held) {
        held.raw += wrap(hand - held.a);
        held.a = hand;
        held.t = clamp(held.raw, -Q, Q);
      }
    },
    up() {
      hand = null;
      if (!held) return;
      const t = held.t;
      held = null;
      if (Math.abs(t) > 0.42 && !drop) auto = t > 0 ? 1 : 3;
    },
    tick(dt) {
      let live = false;
      if (back) {
        back.t += dt;
        for (const q of shards) {
          q.x += q.u * dt;
          q.y += q.v * dt;
          q.u *= 1 - dt * 3;
          q.v *= 1 - dt * 3;
        }
        if (back.t > 1.5) {
          back = null;
          shards = [];
          if (hand !== null) held = { a: hand, raw: 0, t: 0 };
        }
        return true;
      }
      const m = way || auto, to = m === 1 ? Q : m === 3 ? -Q : held ? held.t : 0, gap = to - ang;
      if (Math.abs(gap) > 8e-3 || Math.abs(av) > 0.05) {
        live = true;
        const max = api.calm.matches ? 8 : 2.35, w = clamp(gap * 7, -max, max);
        av += (w - av) * Math.min(1, dt * (Math.abs(w) > Math.abs(av) ? 2.8 : 9));
        ang += av * dt;
        snd.loop("creak", Math.min(1, Math.abs(av) / 2.1), { vol: 1, rate: 0.74, low: 6500 });
        if (Math.abs(ang - tick) > 0.262) {
          tick = ang;
          snd.cut("click", { len: 0.08, vol: 0.35, rate: 0.65 });
        }
      } else {
        snd.stop("creak");
        ang = to;
        av = 0;
      }
      if (!drop && Math.abs(ang) > TIP) {
        const w = ang > 0 ? 1 : 3;
        held = null;
        auto = 0;
        tipOver(w);
      }
      if (drop) {
        live = true;
        const s = drop.steps[drop.n], full = Math.max(...s.dist) * C, slope = Math.sin(Math.min(Q, Math.abs(ang)));
        if (drop.quiet > 0) drop.quiet -= dt;
        else if (drop.y < full) {
          drop.v += PULL * slope * dt;
          drop.y += drop.v * dt;
          s.dist.forEach((d, i) => {
            if (drop.hit[i] || drop.y < d * C) return;
            drop.hit[i] = true;
            const v = Math.min(1, 0.35 + d * 0.13), k = mass(i);
            if (s.held.includes(i) && !(drop.n && drop.steps[drop.n - 1].held.includes(i))) {
              snd.cut("clang", { len: 0.3, vol: 0.75, rate: 0.95 });
              snd.tone(196, 0.5, 0.05);
              pull = 1;
              api.bump(0.35);
              return;
            }
            if (i === api.st.glass) {
              if (d > SAFE) smash();
              else snd.cut("clang", { len: 0.16, vol: 0.3 + v * 0.25, rate: 1.9, high: 700 });
            } else if (i) {
              snd.cut("dull", { len: 0.22, vol: 0.55 + v * 0.4, rate: 0.55 / k ** 0.25 });
              snd.cut("hit", { len: 0.45, vol: v * 0.8, rate: 0.75 / k ** 0.2 });
              api.bump(v * 0.5 * Math.sqrt(k));
            } else snd.cut("clang", { len: 0.24, vol: 0.5 * v + 0.2, rate: 1.1 });
          });
        } else if (drop.n < drop.steps.length - 1) {
          drop.n++;
          drop.y = drop.v = 0;
          drop.quiet = 0.28;
          drop.hit = drop.steps[drop.n].dist.map((d) => !d);
          snd.cut("clack", { len: 0.4, vol: 0.8, rate: 0.55 });
          snd.cut("clang", { len: 0.24, vol: 0.35, rate: 0.6 });
        } else if (Math.abs(to - ang) < 0.02) {
          snd.stop();
          snd.cut("clack", { len: 0.3, vol: 0.6, rate: 0.6 });
          snd.cut("hit", { len: 0.4, vol: 0.6, rate: 0.65 });
          api.bump(0.3);
          land();
        }
      }
      {
        const want = drop ? drop.steps[drop.n].open : opened(api.st, api.s.at), w = want ? 1 : 0;
        if (Math.abs(w - door) > 0.01) {
          if (api.st.gate !== void 0 && !drop && Math.abs(w - door) > 0.97) {
            snd.cut("clack", { len: 0.4, vol: 0.8, rate: 0.55 });
            snd.cut("clang", { len: 0.24, vol: 0.35, rate: 0.6 });
          }
          door += clamp(w - door, -dt * 4.2, dt * 4.2);
          live = true;
        } else door = w;
      }
      if (api.st.mag !== void 0) {
        const on = drop ? drop.steps[drop.n].held.some((i) => drop.hit[i]) : onMag(api.st, api.s.at).length > 0 && !way;
        const w = on ? 1 : 0;
        if (Math.abs(w - pull) > 0.01) {
          pull += clamp(w - pull, -dt * 3, dt * 5);
          live = true;
        } else pull = w;
        if (pull > 0.01 && !api.calm.matches) live = true;
      }
      if (glow) {
        live = true;
        if (performance.now() - glow.t > 3200) glow = null;
      }
      return live;
    },
    async play(m) {
      auto = m;
      api.wake();
      while (auto || drop) await new Promise((q) => setTimeout(q, 16));
    },
    glow(m) {
      glow = { m, t: performance.now() };
    },
    draw(g, now) {
      const st = api.st, z = S + 2 * F, home = back ? ease(clamp((back.t - 0.55) / 0.9, 0, 1)) : 1, sw = back ? Q * (back.m === 1 ? 1 : -1) * (1 - home) : ang, a = api.s.r * Q + sw, k = 1 - 0.1 * Math.sin(2 * sw) ** 2, sg = drop ? drop.steps[drop.n] : null, at = sg ? sg.from : api.s.at, dir = G[drop ? drop.r : 0];
      g.save();
      g.translate(MX, MY);
      g.scale(k, k);
      cast(g, "box_shell", 4, 13, { r: a, a: 0.6 });
      g.rotate(a);
      g.drawImage(box(st, api.idx), -z / 2 - 2, -z / 2 - 2, z + 4, z + 4);
      if (st.gate !== void 0) {
        const px = (p) => (p % N + 0.5) * C - S / 2, py = (p) => ((p / N | 0) + 0.5) * C - S / 2;
        plate(g, px(st.plate), py(st.plate), door);
        gate(g, px(st.gate), py(st.gate), door);
      }
      if (st.mag !== void 0) magnet(g, (st.mag % N + 0.5) * C - S / 2, ((st.mag / N | 0) + 0.5) * C - S / 2, pull);
      const c = Math.cos(-a), s = Math.sin(-a), list = at.map((p, i) => {
        const [w, h] = st.pieces[i];
        let [x, v] = spot(i, p);
        if (sg) {
          const o = Math.min(drop.y, sg.dist[i] * C);
          x += dir[0] * o;
          v += dir[1] * o;
        } else if (back && i !== st.glass) {
          const [u, q] = spot(i, back.fell[i]);
          x = u + (x - u) * home;
          v = q + (v - q) * home;
        }
        return { i, w, h, x, v };
      }).filter((q) => !(q.i === st.glass && (back && back.t < 0.55 || drop && drop.broke && drop.n === drop.steps.length - 1 && drop.hit[q.i])));
      const won2 = !drop && won(st, api.s);
      if (won2) {
        const x = (st.lock % N + 0.5) * C - S / 2, y = ((st.lock / N | 0) + 0.5) * C - S / 2, q = g.createRadialGradient(x, y, 12, x, y, 62);
        q.addColorStop(0, "rgba(255,224,120,.95)");
        q.addColorStop(1, "rgba(255,200,80,0)");
        g.fillStyle = q;
        g.fillRect(x - 62, y - 62, 124, 124);
        img(g, "lock_open", x, y, { s: 1.12 });
      }
      if (shards.length) {
        g.save();
        g.globalAlpha = back ? clamp(1 - back.t / 1.2, 0, 1) : 1;
        img(g, "spill", shards.ox, shards.oy, { r: -a, s: 0.8 });
        g.restore();
      }
      for (const { i, w, h, x, v } of list) {
        const glass = i === st.glass, n = name(i, w, h, glass), o = glass ? { r: -a, ax: 25, ay: 31 } : i ? {} : { s: 1.12 };
        cast(g, n, x + 2 * c - 5 * s, v + 2 * s + 5 * c, { ...o, a: 0.55 });
        img(g, n, x, v, o);
      }
      if (st.mag !== void 0 && pull > 0.01) {
        const x = (st.mag % N + 0.5) * C - S / 2, y = ((st.mag / N | 0) + 0.5) * C - S / 2;
        g.save();
        g.strokeStyle = "#96e1ff";
        g.lineWidth = 2.5;
        for (let i = 0; i < 2; i++) {
          const e = api.calm.matches ? 0.3 : (now / 1100 + i / 2) % 1;
          g.globalAlpha = (1 - e) * pull * 0.9;
          g.beginPath();
          g.arc(x, y, 16 + e * 22, 0, 7);
          g.stroke();
        }
        g.restore();
      }
      for (const q of shards) {
        g.save();
        g.globalAlpha = back ? clamp(1 - back.t / 1.1, 0, 1) : 1;
        img(g, "shard_" + (1 + q.a % 6), q.x, q.y, { r: q.a, s: 0.4 + q.s * 0.07 });
        g.restore();
      }
      g.restore();
      cast(g, "pointer", MX + 1, MY - 249, { ax: 15, ay: 26 });
      img(g, "pointer", MX, MY - 252, { ax: 15, ay: 26 });
      if (glow) {
        const e = (now - glow.t) / 900 % 1, sd = glow.m === 1 ? 1 : -1, r0 = 222, a0 = -Q - sd * 0.55 + sd * e * 0.5;
        for (const [q, w] of [["#3d1d08", 13], ["#ffd84d", 8]]) {
          g.strokeStyle = g.fillStyle = q;
          g.lineWidth = w;
          g.lineCap = "round";
          g.beginPath();
          g.arc(MX, MY, r0, a0, a0 + sd * 0.8, sd < 0);
          g.stroke();
          const b = a0 + sd * 0.86, x = MX + Math.cos(b) * r0, y1 = MY + Math.sin(b) * r0, t = b + sd * Q;
          g.beginPath();
          const n = w + 9;
          g.moveTo(x + Math.cos(t) * n, y1 + Math.sin(t) * n);
          g.lineTo(x + Math.cos(t + 2.3) * n, y1 + Math.sin(t + 2.3) * n);
          g.lineTo(x + Math.cos(t - 2.3) * n, y1 + Math.sin(t - 2.3) * n);
          g.fill();
        }
      }
    }
  };
}
var C, S, F, MX, MY, Q, TIP, PULL, load, wood, plate, name, ease, look_modern_default;
var init_look_modern = __esm({
  "games/box/look-modern.js"() {
    init_rules();
    init_pieces();
    C = 50;
    S = C * N;
    F = 17;
    MX = 215;
    MY = 400;
    Q = Math.PI / 2;
    TIP = 0.82;
    PULL = 1500;
    load = loader(pieces_default, ["box_shell", "magnet_off", "magnet_on"], ["bg", "dial"]);
    wood = {};
    plate = (g, x, y, on) => {
      img(g, "button_off", x, y);
      if (on > 0.01) {
        g.save();
        g.globalAlpha = on;
        img(g, "button_on", x, y);
        g.strokeStyle = "rgba(120,255,232,.8)";
        g.lineWidth = 2.5;
        g.beginPath();
        g.arc(x, y, 20.5, 0, 7);
        g.stroke();
        g.restore();
      }
    };
    name = (i, w, h, glass) => i === 0 ? "key" : glass ? "bottle" : w * h === 1 ? "ball" : w === h ? "weight_big" : w > h ? "weight_h" : "weight_v";
    ease = (t) => t * t * (3 - 2 * t);
    look_modern_default = { rev: 3, sounds: ["creak", "click", "clack", "clang", "dull", "hit"], color: { day: "#f0d9b0", night: "#5b371d" }, top: 122, bottom: 678, load, scene, make };
  }
});

// games/box/main.js
init_rules();
import { start } from "../../engines/lab/2/kit.js";

// games/box/stages.js
var stages_default = [
  { "par": 10, "walls": [2, 8, 9, 14, 17, 21, 34, 42, 44], "pieces": [[1, 1], [2, 1], [2, 1], [1, 1], [1, 2]], "at": [28, 36, 32, 35, 39], "lock": 4, "sol": [1, 3, 3, 3, 1, 3, 1, 1, 1, 1] },
  { "par": 12, "walls": [6, 7, 14, 17, 20, 31, 34, 36], "pieces": [[1, 1], [1, 1], [1, 2], [1, 1], [2, 2]], "at": [27, 46, 22, 43, 3], "lock": 25, "sol": [1, 1, 3, 3, 3, 1, 1, 3, 1, 1, 3, 1] },
  { "par": 13, "walls": [9, 10, 16, 17, 23, 44, 47, 48], "pieces": [[1, 1], [1, 1], [2, 2], [1, 2], [1, 1]], "at": [25, 46, 31, 35, 3], "lock": 15, "sol": [1, 1, 3, 3, 3, 3, 1, 3, 1, 1, 3, 1, 1] },
  { "par": 14, "walls": [2, 7, 11, 19, 25, 27, 48], "pieces": [[1, 1], [1, 1], [1, 1], [2, 2], [1, 1]], "at": [40, 42, 47, 36, 0], "lock": 16, "glass": 4, "sol": [1, 1, 3, 1, 1, 3, 3, 1, 1, 1, 3, 1, 3, 3], "tip": "القارورة تنكسر إن سقطت أكثر من ثلاث خانات" },
  { "par": 16, "walls": [6, 14, 18, 20, 30, 32, 43, 46], "pieces": [[1, 1], [1, 1], [1, 1], [2, 1], [1, 1]], "at": [25, 23, 36, 10, 29], "lock": 12, "glass": 4, "sol": [1, 3, 3, 1, 3, 3, 1, 3, 3, 3, 3, 1, 1, 1, 1, 3] },
  { "par": 18, "walls": [1, 6, 11, 15, 16, 19, 34, 37, 39, 42], "pieces": [[1, 1], [2, 2], [1, 1], [2, 2], [1, 1]], "at": [9, 24, 47, 28, 43], "lock": 20, "glass": 4, "sol": [3, 3, 3, 1, 1, 3, 1, 1, 1, 3, 1, 1, 1, 3, 3, 3, 1, 3] },
  { "par": 16, "walls": [4, 11, 12, 15, 20, 28, 35, 42, 43], "pieces": [[1, 1], [2, 1], [2, 1], [2, 1]], "at": [30, 7, 45, 37], "lock": 40, "mag": 24, "sol": [1, 1, 1, 3, 1, 1, 1, 3, 1, 1, 3, 1, 1, 3, 3, 3], "tip": "المغناطيس يمسك الحديد حتى الدورة التالية" },
  { "par": 18, "walls": [7, 9, 16, 24, 29, 30, 35, 36], "pieces": [[1, 1], [1, 1], [1, 2], [2, 1], [1, 2]], "at": [44, 0, 38, 47, 39], "lock": 8, "mag": 12, "sol": [3, 3, 3, 1, 1, 3, 1, 3, 3, 3, 1, 1, 1, 3, 1, 3, 3, 1], "tip": "المفتاح ذهب: لا يلتقطه المغناطيس" },
  { "par": 21, "walls": [0, 1, 16, 21, 25, 26, 27, 37, 41], "pieces": [[1, 1], [2, 2], [2, 1], [1, 2], [1, 2]], "at": [9, 12, 31, 38, 35], "lock": 5, "mag": 29, "sol": [1, 3, 3, 1, 1, 1, 1, 3, 3, 1, 3, 1, 3, 3, 3, 1, 3, 3, 3, 1, 1] },
  { "par": 18, "walls": [6, 9, 17, 19, 21, 22, 35, 44], "pieces": [[1, 1], [2, 1], [1, 1], [2, 2], [1, 1]], "at": [10, 1, 28, 40, 45], "lock": 33, "gate": 29, "plate": 27, "sol": [1, 3, 3, 1, 3, 1, 3, 3, 3, 1, 3, 1, 1, 1, 1, 3, 3, 3], "tip": "البوابة تنفتح حين يستقر ثقل على زرها" },
  { "par": 20, "walls": [3, 7, 8, 9, 11, 19, 23, 31, 34, 38, 44], "pieces": [[1, 1], [1, 1], [2, 1], [2, 1], [2, 2]], "at": [12, 24, 42, 17, 39], "lock": 40, "gate": 46, "plate": 17, "sol": [1, 3, 1, 3, 3, 1, 3, 3, 3, 3, 1, 3, 3, 3, 3, 1, 1, 1, 3, 3] },
  { "par": 22, "walls": [4, 10, 13, 19, 26, 30, 33, 40, 44], "pieces": [[1, 1], [1, 2], [1, 1], [2, 2], [1, 2]], "at": [37, 5, 48, 21, 35], "lock": 8, "gate": 14, "plate": 47, "sol": [1, 3, 1, 1, 1, 3, 3, 1, 1, 1, 1, 3, 1, 1, 1, 3, 1, 3, 3, 1, 1, 1] },
  { "par": 22, "walls": [9, 10, 13, 18, 20, 27, 29, 32, 34, 38, 40, 45, 47, 48], "pieces": [[1, 1], [1, 2], [1, 1], [1, 1], [1, 1]], "at": [43, 35, 33, 37, 44], "lock": 24, "glass": 4, "gate": 2, "plate": 43, "sol": [1, 1, 3, 1, 1, 1, 3, 3, 3, 3, 1, 3, 3, 1, 3, 3, 1, 3, 3, 3, 1, 3], "tip": "قارورة وبوابة معًا: رتّب الأثقال أولًا" },
  { "par": 25, "walls": [2, 4, 5, 6, 22, 26, 40, 43, 45], "pieces": [[1, 1], [1, 2], [2, 2], [2, 1], [1, 1]], "at": [42, 39, 12, 37, 44], "lock": 33, "glass": 4, "mag": 18, "sol": [3, 1, 3, 1, 1, 3, 3, 3, 3, 1, 1, 3, 3, 1, 3, 3, 3, 1, 1, 1, 3, 3, 1, 3, 1], "tip": "المغناطيس والقارورة: الثقل المعلّق وسادة" },
  { "par": 29, "walls": [1, 11, 12, 17, 19, 21, 40], "pieces": [[1, 1], [2, 2], [1, 2], [2, 2], [2, 1]], "at": [48, 37, 7, 35, 4], "lock": 26, "gate": 33, "plate": 20, "mag": 23, "sol": [3, 1, 3, 1, 1, 1, 3, 1, 1, 1, 3, 1, 3, 3, 3, 3, 1, 3, 1, 1, 1, 3, 3, 1, 3, 1, 3, 3, 3], "tip": "المغناطيس والبوابة: أمسك الثقل حتى تحتاجه" }
];

// games/box/text.js
var text_default = {
  won: "دخل المفتاح في القفل",
  help: "أدر الصندوق حتى يستقر المفتاح على القفل",
  unit: "الدورات",
  broke: "انكسرت القارورة: لا تتحمل أكثر من ثلاث خانات"
};

// games/box/main.js
start({ rules: rules_exports, stages: stages_default, text: text_default, look: () => Promise.resolve().then(() => (init_look_modern(), look_modern_exports)) });
