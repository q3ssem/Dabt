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

// games/statues/rules.js
function shadow(st2, at2, i, lamp2) {
  const c = [];
  let p = at2[i];
  for (let k2 = 0; k2 < LONG[i]; k2++) {
    p = step(p, (lamp2 + 2) % 4);
    if (p < 0 || solid(st2, p) || at2.includes(p)) return { cells: c, tip: -1 };
    c.push(p);
  }
  return { cells: c, tip: p };
}
function reach(st2, at2, lamp2, i, d) {
  if (!free(st2, at2, lamp2, step(at2[i], (d + 2) % 4))) return { n: 0, why: "behind" };
  const z = at2.slice();
  let n = 0;
  for (; ; ) {
    const e = step(z[i], d);
    if (!free(st2, z, lamp2, e)) return { n, why: "ahead" };
    z[i] = e;
    n++;
  }
}
function moves(st2, at2, lamp2) {
  const o = [];
  for (let g2 = 0; g2 < 4; g2++) if (g2 !== lamp2) o.push({ at: at2, lamp: g2, m: LAMP + g2 });
  for (let i = 0; i < at2.length; i++) for (let d = 0; d < 4; d++) {
    const r = reach(st2, at2, lamp2, i, d);
    let p = at2[i];
    for (let n = 1; n <= r.n; n++) {
      p = step(p, d);
      const z = at2.slice();
      z[i] = p;
      o.push({ at: z, lamp: lamp2, m: PUSH(i, d, n) });
    }
  }
  return o;
}
function backs(st2, at2, lamp2) {
  const o = [];
  for (let g2 = 0; g2 < 4; g2++) if (g2 !== lamp2) o.push({ at: at2, lamp: g2, m: LAMP + lamp2 });
  for (let i = 0; i < at2.length; i++) for (let d = 0; d < 4; d++) {
    let p = at2[i];
    for (let n = 1; ; n++) {
      p = step(p, (d + 2) % 4);
      if (p < 0 || solid(st2, p) || at2.includes(p)) break;
      const z = at2.slice();
      z[i] = p;
      if (reach(st2, z, lamp2, i, d).n >= n) o.push({ at: z, lamp: lamp2, m: PUSH(i, d, n) });
    }
  }
  return o;
}
function* search(st2, at2, lamp2) {
  if (won(st2, at2, lamp2)) return [];
  const key = (s) => s.at.reduce((a, p) => a * N + p, 0) * 4 + s.lamp, s0 = { at: at2, lamp: lamp2 }, A = /* @__PURE__ */ new Map([[key(s0), null]]), B = /* @__PURE__ */ new Map();
  let fa = [s0], fb = [], work = 0;
  for (let l = 0; l < 4; l++) {
    const z = st2.goal.map((g2, i) => {
      let p = g2;
      for (let k2 = 0; k2 < LONG[i] && p >= 0; k2++) p = step(p, l);
      return p;
    });
    if (z.every((p, i) => p >= 0 && !solid(st2, p) && z.indexOf(p) === i) && won(st2, z, l)) {
      const s = { at: z, lamp: l };
      B.set(key(s), null);
      fb.push(s);
    }
  }
  const path = (k2) => {
    const o = [];
    for (let x = k2, e; e = A.get(x); x = e.k) o.unshift(e.m);
    for (let x = k2, e; e = B.get(x); x = e.k) o.push(e.m);
    return o;
  };
  while (fa.length && fb.length) {
    const fwd = fa.length <= fb.length, F = fwd ? fa : fb, mine = fwd ? A : B, other = fwd ? B : A, next = [];
    let met = null;
    for (const s of F) {
      const k2 = key(s);
      for (const n of (fwd ? moves : backs)(st2, s.at, s.lamp)) {
        const q = key(n);
        if (mine.has(q)) continue;
        mine.set(q, { k: k2, m: n.m });
        if (met === null && other.has(q)) met = q;
        next.push({ at: n.at, lamp: n.lamp });
      }
      if (!(++work % 60)) yield work;
    }
    if (met !== null) return path(met);
    if (fwd) fa = next;
    else fb = next;
  }
  return null;
}
var W, H, N, LONG, DX, DY, LAMP, PUSH, read, step, masks, solid, gateOpen, free, hits, won;
var init_rules = __esm({
  "games/statues/rules.js"() {
    W = 6;
    H = 10;
    N = W * H;
    LONG = [1, 2, 1, 1];
    DX = [0, 1, 0, -1];
    DY = [-1, 0, 1, 0];
    LAMP = 1e3;
    PUSH = (i, d, n) => i * 64 + d * 16 + n;
    read = (m) => m >= LAMP ? { lamp: m - LAMP } : { i: m >> 6, d: m >> 4 & 3, n: m & 15 };
    step = (p, d) => {
      const x = p % W + DX[d], y = (p / W | 0) + DY[d];
      return x < 0 || y < 0 || x >= W || y >= H ? -1 : y * W + x;
    };
    masks = /* @__PURE__ */ new WeakMap();
    solid = (st2, p) => {
      let m = masks.get(st2.walls);
      if (!m) {
        m = new Uint8Array(N);
        for (const w of st2.walls) m[w] = 1;
        masks.set(st2.walls, m);
      }
      return m[p] === 1;
    };
    gateOpen = (st2, at2, lamp2) => st2.gate < 0 || at2.includes(st2.gate) || at2.includes(st2.eye) || at2.some((_, i) => shadow(st2, at2, i, lamp2).cells.includes(st2.eye));
    free = (st2, at2, lamp2, p) => p >= 0 && !solid(st2, p) && !at2.includes(p) && (p !== st2.gate || gateOpen(st2, at2, lamp2));
    hits = (st2, at2, lamp2) => st2.goal.map((g2, i) => shadow(st2, at2, i, lamp2).tip === g2);
    won = (st2, at2, lamp2) => hits(st2, at2, lamp2).every(Boolean);
  }
});

// games/statues/sound.js
function createSound() {
  let ctx, out, loop = null, spin = null;
  const buf = {};
  async function setup() {
    const c = ctx.createDynamicsCompressor();
    c.threshold.value = -10;
    c.ratio.value = 5;
    c.attack.value = 4e-3;
    out = ctx.createGain();
    out.gain.value = 0.6 * (door.settings.fx ?? 0.5) ** 1.6;
    out.connect(c);
    c.connect(ctx.destination);
    await Promise.all(NAMES.map(async (n) => {
      const b = await raw[n];
      if (b) try {
        buf[n] = await ctx.decodeAudioData(b.slice(0));
      } catch {
      }
    }));
  }
  const on = () => ctx && !door.settings.muted;
  door.on("settings", () => {
    if (out) out.gain.setTargetAtTime(0.6 * (door.settings.fx ?? 0.5) ** 1.6, ctx.currentTime, 0.05);
  });
  const drop = () => {
    const c = ctx;
    ctx = null;
    out = null;
    loop = spin = null;
    try {
      c?.close();
    } catch {
    }
  };
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) drop();
  });
  door.on("close", drop);
  const cut = (n, { at: at2 = 0, from = 0, len = 0.3, vol = 0.5, rate = 1, low = 14e3, high = 60 } = {}) => {
    if (!buf[n]) return;
    const t = ctx.currentTime + at2, s = ctx.createBufferSource(), l = ctx.createBiquadFilter(), h = ctx.createBiquadFilter(), g2 = ctx.createGain();
    s.buffer = buf[n];
    s.playbackRate.value = rate;
    l.type = "lowpass";
    l.frequency.value = low;
    h.type = "highpass";
    h.frequency.value = high;
    g2.gain.setValueAtTime(1e-4, t);
    g2.gain.linearRampToValueAtTime(vol, t + 6e-3);
    g2.gain.setValueAtTime(vol, t + len * 0.45);
    g2.gain.linearRampToValueAtTime(1e-4, t + len);
    s.connect(l).connect(h).connect(g2).connect(out);
    s.start(t, from, len * rate + 0.05);
  };
  const tone = (f, to, len, vol, at2 = 0, type = "sine") => {
    const t = ctx.currentTime + at2, o = ctx.createOscillator(), g2 = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f, t);
    o.frequency.exponentialRampToValueAtTime(to, t + len);
    g2.gain.setValueAtTime(1e-4, t);
    g2.gain.linearRampToValueAtTime(vol, t + 5e-3);
    g2.gain.exponentialRampToValueAtTime(1e-4, t + len);
    o.connect(g2).connect(out);
    o.start(t);
    o.stop(t + len + 0.02);
  };
  const any = () => 0.2 + Math.random() * 4;
  return {
    wake() {
      if (door.hand) return;
      try {
        if (!ctx) {
          ctx = new (window.AudioContext || window.webkitAudioContext)();
          setup();
        }
        if (ctx.state !== "running") ctx.resume();
      } catch {
      }
    },
    /** v: speed from 0 to 1, w: the statue's weight */
    scrape(v, w) {
      if (!on()) return this.stop();
      const t = ctx.currentTime;
      if (!loop) {
        if (!buf.scrape) return;
        const mk = (n) => {
          const s = ctx.createBufferSource(), l = ctx.createBiquadFilter(), g2 = ctx.createGain();
          s.buffer = buf[n];
          s.loop = true;
          s.loopStart = PAD;
          s.loopEnd = PAD + LEN[n];
          l.type = "lowpass";
          l.frequency.value = 900;
          g2.gain.value = 0;
          s.connect(l).connect(g2).connect(out);
          s.start(t, PAD + Math.random() * (LEN[n] - 0.2));
          return { s, l, g: g2 };
        };
        loop = [mk("scrape")];
        cut("hit", { from: 0.01, len: 0.11, vol: 0.3, rate: 0.8 / w ** 0.3, low: 2600 });
      }
      for (const x of loop) {
        x.g.gain.setTargetAtTime(v < 0.02 ? 0 : (0.2 + 0.62 * v) * Math.min(1, v * 7) * w ** 0.4, t, 0.028);
        x.s.playbackRate.setTargetAtTime((0.74 + 0.34 * v) / w ** 0.55, t, 0.06);
        x.l.frequency.setTargetAtTime(1300 + 8200 * v, t, 0.05);
      }
    },
    /** the lamp turning: stone grinding slowly, its voice from its speed */
    turn(v) {
      if (!on() || !buf.grind) return;
      const t = ctx.currentTime;
      if (!spin) {
        if (v < 0.02) return;
        const s = ctx.createBufferSource(), l = ctx.createBiquadFilter(), g2 = ctx.createGain();
        s.buffer = buf.grind;
        s.loop = true;
        s.loopStart = PAD;
        s.loopEnd = PAD + LEN.grind;
        l.type = "lowpass";
        l.frequency.value = 700;
        g2.gain.value = 0;
        s.connect(l).connect(g2).connect(out);
        s.start(t, PAD + Math.random() * (LEN.grind - 0.2));
        spin = { s, l, g: g2 };
        cut("hit", { from: 0.01, len: 0.16, vol: 0.4, rate: 0.62, low: 1900 });
      }
      spin.g.gain.setTargetAtTime(v < 0.02 ? 0 : (0.25 + 0.6 * v) * Math.min(1, v * 6), t, 0.04);
      spin.s.playbackRate.setTargetAtTime(0.56 + 0.26 * v, t, 0.09);
      spin.l.frequency.setTargetAtTime(700 + 2600 * v, t, 0.07);
    },
    stop() {
      if (!ctx) return;
      if (spin) {
        const t2 = ctx.currentTime;
        spin.g.gain.cancelScheduledValues(t2);
        spin.g.gain.setTargetAtTime(0, t2, 0.04);
        spin.s.stop(t2 + 0.3);
        spin = null;
      }
      if (!loop) return;
      const t = ctx.currentTime;
      for (const x of loop) {
        x.g.gain.cancelScheduledValues(t);
        x.g.gain.setTargetAtTime(0, t, 0.035);
        x.s.stop(t + 0.28);
      }
      loop = null;
    },
    settle(w) {
      if (on()) {
        cut("hit", { from: 0.02, len: 0.26, vol: 0.5, rate: 1.05 / w ** 0.5, low: 3600 });
        cut("scrape", { from: any(), len: 0.09, vol: 0.28, rate: 0.7, low: 3e3 });
      }
    },
    wall(w, p = 1) {
      if (on()) {
        cut("hit", { len: 0.85, vol: 0.45 + 0.7 * p, rate: 1 / w ** 0.5 });
        cut("rocks", { at: 0.1, len: 0.7, vol: 0.55 * p, rate: 0.95 + Math.random() * 0.2, high: 200 });
      }
    },
    stuck(w) {
      if (on()) {
        cut("grind", { from: any(), len: 0.14, vol: 0.75, rate: 0.72 / w ** 0.4, low: 2400 });
        cut("hit", { from: 0.02, len: 0.16, vol: 0.35, rate: 0.85 / w ** 0.4, low: 1800 });
      }
    },
    ratchet() {
      if (on()) cut("hit", { from: 0.02, len: 0.08, vol: 0.2, rate: 0.8, low: 1700 });
    },
    lamp() {
      if (on()) {
        cut("hit", { len: 0.6, vol: 0.8, rate: 0.72, low: 4200 });
        cut("rocks", { at: 0.07, len: 0.35, vol: 0.25, rate: 0.9, high: 200 });
        tone(150, 92, 0.3, 0.3, 0, "triangle");
      }
    },
    gate(open2) {
      if (on()) {
        cut("grind", { from: any(), len: 0.42, vol: 0.95, rate: open2 ? 0.92 : 0.8, low: 2800 });
        cut("hit", { at: 0.34, len: 0.6, vol: open2 ? 0.5 : 0.95, rate: open2 ? 1.1 : 0.85 });
      }
    },
    seal() {
      if (on()) {
        tone(196, 196, 0.5, 0.2, 0, "triangle");
        tone(294, 293, 0.6, 0.13, 0.03);
        cut("hit", { from: 0.02, len: 0.2, vol: 0.3, rate: 1.3 });
      }
    },
    win() {
      if (on()) {
        [147, 196, 247, 294, 392].forEach((f, i) => {
          tone(f, f, 0.9, 0.18, i * 0.13, "triangle");
          tone(f * 2, f * 2, 0.6, 0.05, i * 0.13);
        });
        cut("grind", { from: any(), len: 1, vol: 0.5, rate: 0.7, low: 2500 });
        cut("hit", { at: 0.85, len: 0.85, vol: 0.7, rate: 0.8 });
      }
    }
  };
}
var door, PAD, LEN, NAMES, raw;
var init_sound = __esm({
  "games/statues/sound.js"() {
    door = self.door;
    PAD = 0.15;
    LEN = { scrape: 5.9236, grind: 4.5749 };
    NAMES = ["scrape", "grind", "hit", "rocks"];
    raw = Object.fromEntries(NAMES.map((n) => [n, fetch(`sfx/${n}.mp3`).then((r) => r.ok ? r.arrayBuffer() : Promise.reject(Error(n))).catch(() => null)]));
  }
});

// games/statues/look-modern.js
var look_modern_exports = {};
__export(look_modern_exports, {
  default: () => enter
});
function say(t, ms = 2400) {
  $("say").innerHTML = "<span></span>";
  $("say").firstChild.textContent = t;
  $("say").style.opacity = 1;
  clearTimeout(sayT);
  stays = !ms;
  if (ms) sayT = setTimeout(() => $("say").style.opacity = 0, ms);
}
function fit() {
  k = Math.min(3, devicePixelRatio || 1);
  cv.width = innerWidth * k;
  cv.height = innerHeight * k;
  const a = document.querySelector("header").getBoundingClientRect().bottom, b = $("f").getBoundingClientRect().top;
  sc = Math.min(innerWidth / VW, Math.max(200, b - a) / (VB - VT));
  ox = (innerWidth - VW * sc) / 2;
  oy = a + (b - a - (VB - VT) * sc) / 2 - VT * sc;
  wake();
}
function hud() {
  $("n").textContent = word("moves", log.length, st.par);
  $("t").textContent = `${T.name} ${idx + 1}`;
  $("mu").innerHTML = SVG(door2.settings.muted ? I.off : I.on);
  $("th").innerHTML = SVG(night() ? I.sun : I.moon);
}
function sync() {
  pos = at.map((p) => [cx(p), cy(p)]);
  ang = SIDE(lamp);
  doorWas = gateOpen(st, at, lamp);
  doorK = doorWas ? 1 : 0;
}
function open(i, from) {
  quit();
  run++;
  idx = i;
  door2.take({ stage: i, from: from || null }, "modern");
  t0 = performance.now();
  st = STAGES[i];
  at = st.at.slice();
  lamp = st.lamp;
  log = [];
  if (from) {
    at = from.at;
    lamp = from.lamp;
    log = from.log;
  }
  busy = over = false;
  drag = lampHold = glow = deny = null;
  haste = false;
  $("win").hidden = true;
  snd.stop();
  turn = null;
  av = 0;
  sync();
  sv.last = i;
  put();
  hud();
  wake();
}
function commit(oldAt, oldLamp) {
  const before = hits(st, oldAt, oldLamp), now = hits(st, at, lamp);
  log.push([oldAt, oldLamp]);
  hud();
  if (!busy) keep();
  if (now.some((v, i) => v && !before[i])) snd.seal();
  swing();
  if (won(st, at, lamp)) {
    over = true;
    const id = run, shown = busy;
    setTimeout(() => {
      if (id !== run) return;
      snd.win();
      quake = 1;
      wake();
      if (!shown) {
        sv.done[idx] = Math.min(sv.done[idx] ?? 99, log.length);
        delete sv.half;
        put();
        door2.result({ stage: idx, moves: log.length, par: st.par, secs: spent() });
        hud();
      }
      $("wp").textContent = shown ? word("shown") : log.length <= st.par ? word("best", log.length) : word("more", log.length, st.par);
      $("nx").hidden = idx >= STAGES.length - 1;
      $("win").hidden = false;
    }, 650);
  }
}
function swing(a = at, l = lamp) {
  const o = gateOpen(st, a, l);
  if (o !== doorWas) {
    doorWas = o;
    if (st.gate >= 0) snd.gate(o);
  }
}
function begin(i, d) {
  const r = reach(st, at, lamp, i, d);
  if (!r.n) {
    shakes[i] = 1;
    deny = { p: r.why === "behind" ? step(at[i], (d + 2) % 4) : step(at[i], d), t: performance.now(), i, d, why: r.why };
    snd.stuck(HEAVY[i]);
    if (r.why === "behind") say(word("behind", blocker(step(at[i], (d + 2) % 4))));
    return null;
  }
  return { i, d, n: r.n, lim: r.n * C, s: 0, v: 0, want: 0, from: at.slice(), cell: 0, off: [pos[i][0] - cx(at[i]), pos[i][1] - cy(at[i])] };
}
function pushStep(m, dt) {
  const w = HEAVY[m.i], max = m.lim, slam = !m.free && m.want > max + 14, target = Math.max(0, Math.min(max, m.want)), f = (m.free ? 11 : 14) / Math.sqrt(w), top = 340 / w, grip = 1500 / w, old = m.v, was = m.s;
  for (let q = 0; q < 3; q++) {
    const h = dt / 3;
    let a = f * f * (target - m.s) - 2 * f * m.v;
    if (a * m.v >= 0) a = Math.max(-grip, Math.min(grip, a));
    m.v += a * h;
    m.v = Math.max(-top, Math.min(top, m.v));
    m.s += m.v * h;
    if (m.s < 0) {
      m.s = 0;
      m.v = 0;
    }
    if (m.s > max) {
      m.s = max;
      if (m.v > 0) m.v = 0;
    }
  }
  lean += (Math.max(-1, Math.min(1, (m.v - old) / dt / 1300)) - lean) * Math.min(1, dt * 12);
  leanI = m.i;
  leanD = m.d;
  const u = DX[m.d], v = DY[m.d], sp = Math.abs(m.s - was) / dt;
  const slip = Math.exp(-dt * 19);
  m.off[0] *= slip;
  m.off[1] *= slip;
  pos[m.i] = [cx(m.from[m.i]) + u * m.s + m.off[0], cy(m.from[m.i]) + v * m.s + m.off[1]];
  const c = Math.round(m.s / C);
  if (c !== m.cell) {
    m.cell = c;
    const z = m.from.slice();
    for (let q = 0; q < c; q++) z[m.i] = step(z[m.i], m.d);
    swing(z);
  }
  snd.scrape(Math.min(1, sp / 240), w);
  if (sp > 45 && Math.random() < 0.4 && !calm.matches) dust.push({ x: pos[m.i][0] - u * 21 + (Math.random() - 0.5) * 34 * Math.abs(v), y: pos[m.i][1] - v * 21 + 8 + (Math.random() - 0.5) * 26 * Math.abs(u), u: -u * 18 + (Math.random() - 0.5) * 26, v: -v * 18 - 8, t: 0, r: 2 + Math.random() * 4 });
  if (slam && m.s >= max - 1.5) {
    if (!m.hit) {
      m.hit = true;
      snd.wall(w, Math.min(1, 0.45 + Math.abs(old) / 360));
      quake = Math.max(quake, Math.min(0.5, Math.abs(old) / 480));
    }
  } else if (m.s < max - 10) m.hit = false;
  if (m.free && Math.abs(target - m.s) < 0.8 && Math.abs(m.v) < 26) land(m);
}
function release(m) {
  m.c = Math.max(0, Math.min(m.n, Math.floor(m.want / C + 0.66)));
  m.free = true;
  m.lim = m.n * C;
  m.want = m.c * C;
}
function land(m) {
  if (drag !== m) return;
  drag = null;
  snd.stop();
  if (!m.c) {
    swing();
    return;
  }
  const old = at, z = at.slice();
  for (let q = 0; q < m.c; q++) z[m.i] = step(z[m.i], m.d);
  at = z;
  if (!m.hit) {
    snd.settle(HEAVY[m.i]);
    quake = Math.max(quake, 0.12 * HEAVY[m.i]);
  }
  commit(old, lamp);
}
function setLamp(l) {
  const o = lamp;
  lamp = l;
  commit(at, o);
}
function lampStep(dt, now) {
  const to = lampHold ? lampHold.a : ang + wrap(SIDE(turn ?? lamp) - ang), gap = to - ang, max = calm.matches || haste ? 11 : 4.2;
  if (lampHold ? Math.abs(gap) < 0.03 && Math.abs(av) < 0.08 : Math.abs(gap) < 0.014 && Math.abs(av) < 0.3) {
    av = 0;
    if (lampHold) return snd.turn(0), false;
    const moved = turn !== null || Math.abs(gap) > 1e-6;
    ang = SIDE(turn ?? lamp);
    haste = false;
    snd.stop();
    if (turn !== null) {
      const l = turn;
      turn = null;
      snd.lamp();
      quake = Math.max(quake, 0.22);
      setLamp(l);
    }
    return moved;
  }
  const want = Math.max(-max, Math.min(max, gap * 9));
  av += (want - av) * Math.min(1, dt * (haste ? 30 : Math.abs(want) > Math.abs(av) ? 8 : 14));
  ang += av * dt;
  snd.turn(Math.min(1, Math.abs(av) / 4.2));
  if (Math.abs(ang - tickA) > 0.3) {
    tickA = ang;
    snd.ratchet();
  }
  return true;
}
function under(x, y) {
  const l = lampXY(ang), far = Math.hypot(x - l[0], y - l[1]), order = pos.map((_, i2) => i2).sort((a, b) => pos[b][1] - pos[a][1]);
  let i = order.find((j) => Math.max(Math.abs(pos[j][0] - x), Math.abs(pos[j][1] - y)) < 30) ?? order.find((j) => Math.abs(pos[j][0] - x) < 28 && y < pos[j][1] + 30 && y > pos[j][1] + FOOT - TALL[j] - 4);
  if (far < 44 && (i === void 0 || Math.hypot(x - pos[i][0], y - pos[i][1]) > far)) return "lamp";
  return i ?? order.find((j) => Math.max(Math.abs(pos[j][0] - x), Math.abs(pos[j][1] - y)) < 42);
}
function tick(now) {
  raf = 0;
  if (!st) return;
  const dt = Math.max(4e-3, Math.min(0.034, (now - last) / 1e3));
  last = now;
  let live = false;
  if (drag) {
    pushStep(drag, dt);
    live = true;
  }
  pos.forEach((q, i) => {
    if (drag?.i === i) return;
    const u = cx(at[i]) - q[0], v = cy(at[i]) - q[1];
    if (!u && !v) return;
    const f = Math.hypot(u, v) < 0.6 || calm.matches ? 1 : 1 - Math.exp(-dt * 19);
    q[0] += u * f;
    q[1] += v * f;
    live = true;
  });
  if (!drag && (lampHold || turn !== null || ang !== SIDE(lamp)) && lampStep(dt, now)) live = true;
  if (lampHold) live = true;
  if (!drag && lean) {
    lean *= Math.max(0, 1 - dt * 8);
    if (Math.abs(lean) < 0.01) lean = 0;
    live = true;
  }
  const dk = (doorWas ? 1 : 0) - doorK;
  if (Math.abs(dk) > 0.01) {
    doorK += Math.sign(dk) * Math.min(Math.abs(dk), dt * 3.2);
    live = true;
  }
  for (const p of dust) {
    p.t += dt * 1.7;
    p.x += p.u * dt;
    p.y += p.v * dt;
  }
  dust = dust.filter((p) => p.t < 1);
  shakes = shakes.map((v) => Math.max(0, v - dt * 3.4));
  quake = Math.max(0, quake - dt * 3.2);
  if (dust.length || quake || shakes.some(Boolean)) live = true;
  if (glow) {
    if (now - glow.t > 3e3) glow = null;
    live = true;
  }
  if (deny) {
    if (now - deny.t > 1400) deny = null;
    live = true;
  }
  draw(now);
  if (live) wake();
}
async function hall(n) {
  if (!halls[n]) {
    try {
      halls[n] = await load("hall_" + n);
    } catch {
      return $("ld").textContent = word("noArt");
    }
  }
  wake();
}
async function loadArt() {
  try {
    await Promise.all(NAMES2.map(async (n) => {
      art[n] = await load(n);
    }));
  } catch {
    $("ld").textContent = word("noArt");
    return;
  }
  CAST.forEach((n, i) => {
    const w = 180, h = 317, im = art[n] = sheet(w, h, (c) => c.drawImage(art.cast, i % 6 * 184 + 2, (i / 6 | 0) * 321 + 2, w, h, 0, 0, w, h));
    dark[i] = sheet(w, h, (c) => {
      c.drawImage(im, 0, 0);
      c.globalCompositeOperation = "source-in";
      c.fillStyle = "#1b1420";
      c.fillRect(0, 0, w, h);
    });
    ghost[i] = sheet(w, h, (c) => {
      c.drawImage(im, 0, 0);
      c.globalCompositeOperation = "destination-in";
      const y = h * 0.62, q = c.createLinearGradient(0, y - 24, 0, y + 36);
      q.addColorStop(0, "rgba(0,0,0,.36)");
      q.addColorStop(1, "#000");
      c.fillStyle = q;
      c.fillRect(0, 0, w, h);
    });
  });
  for (let i = 1; i < 5; i++) {
    const w = art["wall_0" + i], tint = (c) => sheet(w.width, w.height, (q) => {
      q.drawImage(w, 0, 0);
      q.globalCompositeOperation = "multiply";
      q.fillStyle = c;
      q.fillRect(0, 0, w.width, w.height);
      q.globalCompositeOperation = "destination-in";
      q.drawImage(w, 0, 0);
    });
    walls.push([tint("#c4aa84"), tint("#9c9390")]);
  }
  ready = true;
  await hall(night() ? "night" : "day");
  $("ld").hidden = true;
  wake();
}
function hides(i, cur, ok, dx, dy) {
  const [x, y] = pos[i], over2 = (u, v) => Math.abs(u - x) < 40 && v < y - 20 && v > y + FOOT - TALL[i] - 6;
  if (st.goal.some((p, j) => !ok[j] && over2(cx(p), cy(p))) || st.gate >= 0 && over2(cx(st.eye), cy(st.eye))) return true;
  return pos.some(([a, b], j) => j !== i && !ok[j] && over2(a + dx * LONG[j] * C, b + dy * LONG[j] * C) && (!still() || shadow(st, cur, j, lamp).tip >= 0));
}
function feet(x, y, d, c, n) {
  g.save();
  g.translate(x, y);
  g.rotate(d * Math.PI / 2);
  g.fillStyle = c;
  for (const k2 of [-1, 1]) {
    const v = (n + (k2 > 0 ? 1 : 0)) % 2 ? -4 : 3;
    g.beginPath();
    g.ellipse(k2 * 7, v - 3, 4.4, 6.4, k2 * 0.12, 0, 7);
    g.ellipse(k2 * 6.4, v + 7, 3.2, 3.6, 0, 0, 7);
    g.fill();
  }
  g.restore();
}
function draw(now) {
  const nt = night(), H0 = halls[nt ? "night" : "day"], jx = calm.matches ? 0 : Math.sin(now / 17) * quake * 4, jy = calm.matches ? 0 : Math.cos(now / 13) * quake * 4;
  g.setTransform(k, 0, 0, k, 0, 0);
  g.fillStyle = nt ? "#26282c" : "#d5c39c";
  g.fillRect(0, 0, innerWidth, innerHeight);
  if (!ready || !H0) return;
  g.imageSmoothingQuality = "high";
  const base = () => g.setTransform(k * sc, 0, 0, k * sc, k * (ox + jx), k * (oy + jy));
  base();
  const m = H0.width / 620, n = H0.height / VH, L0 = -ox / sc - 6, R0 = (innerWidth - ox) / sc + 6, T0 = -oy / sc - 6, B0 = (innerHeight - oy) / sc + 6, S = 100;
  const col = (sx, w, x, flip) => {
    const row = (sy, h, y, f) => {
      g.save();
      g.translate(flip ? x + w : x, f ? y + h : y);
      g.scale(flip ? -1 : 1, f ? -1 : 1);
      g.drawImage(H0, sx * m, sy * n, w * m, h * n, 0, 0, w + 0.6, h + 0.6);
      g.restore();
    };
    for (let y = VH, f = 1; y < B0; y += 130, f ^= 1) row(VH - 130, 130, y, f);
    for (let y = -130, f = 1; y + 130 > T0; y -= 130, f ^= 1) row(0, 130, y, f);
    row(0, VH, 0, 0);
  };
  for (let x = -95 - S, f = 1; x + S > L0; x -= S, f ^= 1) col(0, S, x, f);
  for (let x = 525, f = 1; x < R0; x += S, f ^= 1) col(620 - S, S, x, f);
  col(0, 620, -95, 0);
  const [lx, ly] = lampXY(ang), lg = g.createRadialGradient(lx, ly, 8, lx, ly, 560);
  lg.addColorStop(0, nt ? "rgba(255,190,88,.62)" : "rgba(255,214,120,.50)");
  lg.addColorStop(0.45, nt ? "rgba(255,170,70,.20)" : "rgba(255,214,130,.14)");
  lg.addColorStop(1, "rgba(255,190,90,0)");
  g.fillStyle = lg;
  const e0 = X - 17, f0 = Y - 17, e1 = e0 + W * C + 34, f1 = f0 + H * C + 34;
  g.beginPath();
  g.moveTo(e0 + 14, f0);
  g.arcTo(e1, f0, e1, f1, 14);
  g.arcTo(e1, f1, e0, f1, 14);
  g.arcTo(e0, f1, e0, f0, 14);
  g.arcTo(e0, f0, e1, f0, 14);
  g.closePath();
  g.fill();
  const calmLamp = still(), cur = at.slice();
  if (drag) for (let q = 0; q < drag.cell; q++) cur[drag.i] = step(cur[drag.i], drag.d);
  const ok = st.goal.map((v, i) => calmLamp && shadow(st, cur, i, lamp).tip === v && !(drag && drag.i === i && Math.abs(drag.s - drag.cell * C) > 12));
  st.goal.forEach((p, i) => {
    litK[i] += ((ok[i] ? 1 : 0) - litK[i]) * 0.2;
    if (Math.abs(litK[i] - (ok[i] ? 1 : 0)) < 0.02) litK[i] = ok[i] ? 1 : 0;
    else wake();
    if (litK[i]) {
      const x = cx(p), y = cy(p), r = g.createRadialGradient(x, y, 10, x, y, 46);
      r.addColorStop(0, `rgba(255,205,80,${0.8 * litK[i]})`);
      r.addColorStop(1, "rgba(255,205,80,0)");
      g.fillStyle = r;
      g.fillRect(x - 46, y - 46, 92, 92);
    }
    cell("engraving_" + KIND[i], p, 1);
  });
  if (st.gate >= 0) {
    cell("eye_open", st.eye);
    cell("eye_shut", st.eye, doorK);
  }
  const dx = -Math.cos(ang), dy = -Math.sin(ang);
  g.save();
  g.beginPath();
  g.rect(X, Y, W * C, H * C);
  g.clip();
  pos.forEach(([x, y], i) => {
    let L = LONG[i] * C, cut = false;
    if (calmLamp) {
      const s = shadow(st, cur, i, lamp);
      if (s.tip < 0) {
        cut = true;
        L = s.cells.length * C + 28;
      }
    }
    const foot = 14 * Math.abs(dy), full = LONG[i] * C + 20 - foot * dy - (LONG[i] === 1 ? 18 * Math.max(0, -dy) : 0), h = TALL[i], w = WIDE * (1 - 0.3 * Math.max(0, -dy)), sh = nt ? 0.66 : 0.5;
    g.save();
    if (cut) {
      g.beginPath();
      const a = 34;
      g.moveTo(x - dy * a, y + dx * a);
      g.lineTo(x - dy * a + dx * L, y + dx * a + dy * L);
      g.lineTo(x + dy * a + dx * L, y - dx * a + dy * L);
      g.lineTo(x + dy * a, y - dx * a);
      g.closePath();
      g.clip();
    }
    g.globalAlpha = sh;
    g.transform(-dy, dx, dx * full / (h - 8), dy * full / (h - 8), x, y + foot);
    g.scale(1, -1);
    g.drawImage(dark[who(i)], -w / 2, -(h - 8), w, h);
    g.restore();
    if (!cut && !ok[i]) {
      const lift = LONG[i] === 1 ? Math.max(0, -dy) : 0, u = x + dx * L, v = y + dy * L - 13 * lift;
      const under2 = calmLamp ? st.goal.findIndex((p, j) => j !== i && Math.hypot(cx(p) - x - dx * L, cy(p) - y - dy * L) < 20) : -1;
      if (under2 >= 0) cell("engraving_" + KIND[under2], st.goal[under2], 0.6);
      else if (calmLamp && st.gate >= 0 && Math.hypot(cx(st.eye) - x - dx * L, cy(st.eye) - y - dy * L) < 20) cell("eye_shut", st.eye, 0.6 * doorK);
      sym(i, u, v, 17 - 3 * lift);
      if (under2 < 0) {
        g.fillStyle = `rgba(27,20,32,${sh})`;
        g.fill();
      }
      g.lineJoin = "round";
      g.strokeStyle = nt ? "rgba(10,8,14,.9)" : "rgba(255,248,226,.9)";
      g.lineWidth = 5;
      g.stroke();
      g.strokeStyle = ok[i] ? "#ffdb62" : HUE[i];
      g.lineWidth = 2.8;
      g.stroke();
    }
  });
  g.restore();
  st.goal.forEach((p, i) => cell("engraving_lit_" + KIND[i], p, litK[i]));
  for (const p of dust) {
    g.fillStyle = `rgba(${nt ? "190,180,160" : "160,136,98"},${0.55 * (1 - p.t)})`;
    g.beginPath();
    g.arc(p.x, p.y, p.r * (1 + p.t * 2), 0, 7);
    g.fill();
  }
  const things = st.walls.map((p) => [cy(p) + 1, () => {
    g.fillStyle = nt ? "rgba(6,6,10,.42)" : "rgba(74,48,22,.34)";
    g.fillRect(cx(p) - 31, cy(p) - 26, 65, 61);
    g.drawImage(walls[(p * 7 + (p / W | 0) * 3) % 4][nt ? 1 : 0], cx(p) - 30, cy(p) - 44, 60, 74);
  }]);
  if (st.gate >= 0) things.push([cy(st.gate) - 1, () => {
    const x = cx(st.gate), y = cy(st.gate);
    if (doorK < 1) {
      g.save();
      g.beginPath();
      g.rect(x - 30, y - 25, 60, 55);
      g.clip();
      g.drawImage(art.gate_bars, x - 30, y - 30 - doorK * 52, 60, 60);
      g.restore();
    }
    cell("gate_frame", st.gate);
  }]);
  pos.forEach(([x0, y], i) => things.push([y, () => {
    const x = x0 + Math.sin(now / 15) * shakes[i] * 4, h = TALL[i], want = hides(i, cur, ok, dx, dy) ? 1 : 0;
    fade[i] += (want - fade[i]) * 0.22;
    if (Math.abs(want - fade[i]) < 0.02) fade[i] = want;
    else wake();
    g.fillStyle = "rgba(20,14,16,.30)";
    g.beginPath();
    g.ellipse(x, y + 27, 28, 5, 0, 0, 7);
    g.fill();
    const tilt = calm.matches || i !== leanI ? 0 : -lean * DX[leanD] * 0.06;
    if (tilt) {
      g.save();
      g.translate(x, y + 25);
      g.rotate(tilt);
      g.translate(-x, -y - 25);
    }
    if (fade[i] > 0) {
      g.drawImage(ghost[who(i)], x - WIDE / 2, y + FOOT - h, WIDE, h);
      g.globalAlpha = 1 - fade[i];
    }
    if (fade[i] < 1) g.drawImage(art[CAST[who(i)]], x - WIDE / 2, y + FOOT - h, WIDE, h);
    g.globalAlpha = 1;
    sym(i, x, y + FOOT - h * 0.147, 8.4);
    g.fillStyle = HUE[i];
    g.fill();
    g.strokeStyle = "#4a2a10";
    g.lineWidth = 1.4;
    g.lineJoin = "round";
    g.stroke();
    if (tilt) g.restore();
  }]));
  things.sort((a, b) => a[0] - b[0]).forEach((q) => q[1]());
  if (drag && drag.s > 6 && !busy) feet(pos[drag.i][0] - DX[drag.d] * 47, pos[drag.i][1] - DY[drag.d] * 47, drag.d, nt ? "rgba(255,232,180,.75)" : "rgba(70,42,18,.62)", Math.floor(drag.s / 15));
  if (press && !drag && press.i !== void 0 && !over) for (let d = 0; d < 4; d++) {
    if (!reach(st, at, lamp, press.i, d).n) continue;
    const [u, v] = pos[press.i];
    g.save();
    g.translate(u + DX[d] * 41, v + DY[d] * 41);
    g.rotate(d * Math.PI / 2);
    g.beginPath();
    g.moveTo(-9, 5);
    g.lineTo(0, -6);
    g.lineTo(9, 5);
    g.lineCap = g.lineJoin = "round";
    g.strokeStyle = "#4a2f10";
    g.lineWidth = 8;
    g.stroke();
    g.strokeStyle = "#ffdc5c";
    g.lineWidth = 4.5;
    g.stroke();
    g.restore();
  }
  if (deny) {
    const e = Math.max(0, (now - deny.t - 700) / 700), far = deny.why === "behind", s = far ? 1 : -1, r = far && deny.p < 0 ? 40 : far ? C : 42, x = cx(at[deny.i]) - DX[deny.d] * r * s, y = cy(at[deny.i]) - DY[deny.d] * r * s;
    if (far) {
      g.globalAlpha = Math.max(0, 1 - e);
      if (deny.p >= 0) {
        g.fillStyle = "rgba(206,40,22,.26)";
        g.fillRect(x - 29, y - 29, 58, 58);
        g.strokeStyle = "#fff6e2";
        g.lineWidth = 4.5;
        g.strokeRect(x - 27, y - 27, 54, 54);
        g.strokeStyle = "#ce2816";
        g.lineWidth = 2.5;
        g.strokeRect(x - 27, y - 27, 54, 54);
      }
      g.globalAlpha = 1;
    }
    g.lineCap = "round";
    for (const [c, w] of [[`rgba(255,246,226,${Math.max(0, 1 - e)})`, 9], [`rgba(206,40,22,${Math.max(0, 1 - e)})`, 5.5]]) {
      g.strokeStyle = c;
      g.lineWidth = w;
      g.beginPath();
      g.moveTo(x - 9, y - 9);
      g.lineTo(x + 9, y + 9);
      g.moveTo(x + 9, y - 9);
      g.lineTo(x - 9, y + 9);
      g.stroke();
    }
  }
  const lr = g.createRadialGradient(lx, ly, 2, lx, ly, 46);
  lr.addColorStop(0, "rgba(255,214,110,.85)");
  lr.addColorStop(1, "rgba(255,190,80,0)");
  g.fillStyle = lr;
  g.fillRect(lx - 46, ly - 46, 92, 92);
  g.drawImage(art.lamp, lx - 24, ly - 24, 48, 48);
  if (!log.length && calmLamp) {
    g.strokeStyle = nt ? "rgba(255,226,150,.9)" : "rgba(120,72,14,.85)";
    g.lineWidth = 2.5;
    g.setLineDash([5, 6]);
    g.beginPath();
    g.arc(lx, ly, 27, 0, 7);
    g.stroke();
    g.setLineDash([]);
  }
  if (glow) {
    const e = (now - glow.t) / 800 % 1;
    g.fillStyle = "#ffdc5c";
    g.strokeStyle = "#4a2f10";
    g.lineWidth = 2;
    const G = read(glow.m);
    if (G.lamp !== void 0) {
      const [u, v] = lampXY(SIDE(G.lamp));
      g.globalAlpha = 1 - e * 0.6;
      g.beginPath();
      g.arc(u, v, 14 + e * 14, 0, 7);
      g.lineWidth = 9;
      g.stroke();
      g.lineWidth = 5;
      g.strokeStyle = "#ffdc5c";
      g.stroke();
      g.globalAlpha = 1;
    } else {
      const { i, d, n: n2 } = G, [u, v] = pos[i];
      g.save();
      g.translate(u + DX[d] * (34 + e * (n2 * C - 20)), v + DY[d] * (34 + e * (n2 * C - 20)));
      g.rotate(d * Math.PI / 2);
      g.beginPath();
      g.moveTo(0, -13);
      g.lineTo(12, 3);
      g.lineTo(5, 3);
      g.lineTo(5, 13);
      g.lineTo(-5, 13);
      g.lineTo(-5, 3);
      g.lineTo(-12, 3);
      g.closePath();
      g.fill();
      g.stroke();
      g.restore();
    }
  }
}
async function solve() {
  if (busy) return;
  open(idx);
  snd.wake();
  busy = true;
  const id = run, w = (ms) => new Promise((r) => setTimeout(r, ms));
  await w(400);
  for (const m of st.sol) {
    if (id !== run) return;
    const { lamp: l, i, d, n } = read(m);
    if (l !== void 0) {
      turn = l;
      wake();
      while (id === run && turn !== null) await w(16);
      if (id !== run) return;
      await w(260);
    } else {
      drag = begin(i, d);
      const q = drag;
      q.want = n * C;
      release(q);
      wake();
      while (id === run && drag === q) await w(16);
      if (id !== run) return;
      await w(260);
    }
  }
  busy = false;
}
async function hint() {
  if (busy || thinking) return;
  rush();
  if (over || !still()) return;
  let a = st.at, l = st.lamp, r = null;
  const same = () => l === lamp && a.every((p, i) => p === at[i]);
  for (const m of st.sol) {
    if (same()) {
      r = [m];
      break;
    }
    const n = moves(st, a, l).find((x) => x.m === m);
    a = n.at;
    l = n.lamp;
  }
  if (!r) {
    thinking = true;
    const id = run, z = at, y = lamp, t02 = performance.now(), it = search(st, at, lamp);
    let told = false;
    for (; ; ) {
      const e = performance.now() + 9;
      let q;
      do
        q = it.next();
      while (!q.done && performance.now() < e);
      if (id !== run || z !== at || y !== lamp || over) {
        thinking = false;
        return;
      }
      if (q.done) {
        r = q.value;
        break;
      }
      if (!told && performance.now() - t02 > 350) {
        told = true;
        say(word("looking"), 9e3);
      }
      await new Promise((s) => setTimeout(s));
    }
    thinking = false;
    if (told) $("say").style.opacity = 0;
    if (!r) return say(word("noWay"));
  }
  glow = { m: r[0], t: performance.now() };
  if (r[0] >= LAMP) say(word("lampHere"));
  wake();
}
async function enter(stages, text, { save, open: want, card }) {
  STAGES = stages;
  T = { name: card?.name, ...text };
  sv = save || {};
  if (sv.set !== 16) {
    delete sv.half;
    delete sv.stone;
    sv.done = {};
    sv.last = 0;
    sv.set = 16;
  }
  sv.done ||= {};
  $("f").innerHTML = TOOLS.map(([i, l]) => `<button data-k="${i}">${SVG(I[i])}<span>${word(l)}</span></button>`).join("");
  [...$("f").children].forEach((b, i) => b.onclick = TOOLS[i][2]);
  $("hm").innerHTML = SVG("M4 11l8-7 8 7v9h-5v-6H9v6H4z");
  $("hm").onclick = () => {
    snd.stop();
    door2.exit();
  };
  $("ls").onclick = () => pick($("pk").hidden);
  $("cl").onclick = () => pick(false);
  $("nx").onclick = () => open(idx + 1);
  $("ag").onclick = () => open(idx);
  $("mu").onclick = () => {
    door2.set("muted", !door2.settings.muted);
    if (!door2.settings.muted) {
      snd.wake();
      snd.settle(1);
    }
  };
  $("th").onclick = () => door2.set("theme", night() ? "light" : "dark");
  door2.on("settings", () => {
    const n = night();
    if (door2.settings.muted) snd.stop();
    theme();
    hud();
    if (n !== night() && ready) {
      door2.after(hall(night() ? "night" : "day"));
      door2.busy();
    }
    wake();
  });
  door2.on("close", () => {
    quit();
    snd.stop();
  });
  for (const e of ["pointerup", "touchend", "click"]) addEventListener(e, () => snd.wake(), { capture: true, passive: true });
  addEventListener("resize", fit);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) snd.stop();
  });
  theme();
  const come = door2.after(loadArt());
  await document.fonts?.load("700 16px T", word("help")).catch(() => {
  });
  const h = want ? null : sv.half?.i === sv.last ? sv.half : null;
  if (want) open(want.stage, want.from ? structuredClone(want.from) : void 0);
  else if (h && STAGES[h.i]) open(h.i, structuredClone(h));
  else open(Math.min(STAGES.length - 1, sv.last || 0));
  fit();
  if (!h) say(word("help"), 0);
  await come;
  door2.ready();
  self.__game = { get ready() {
    return ready && !!halls[night() ? "night" : "day"];
  }, get s() {
    return { at, lamp, busy, over, n: log.length, drag: !!drag, still: still(), ang, glow: glow?.m, thinking, pos, turn, v: drag?.v, s: drag?.s };
  }, get view() {
    return { sc, ox, oy };
  }, open, STAGES };
}
var door2, $, root, C, X, Y, VW, VH, VT, VB, CXR, CYR, HEAVY, sv, STAGES, T, t0, word, count, put, spent, snd, calm, cv, g, SVG, I, HUE, st, idx, at, lamp, log, busy, over, run, sc, ox, oy, k, raf, last, pos, drag, ang, dust, shakes, quake, doorK, doorWas, glow, deny, sayT, lampHold, turn, lean, leanI, leanD, av, tickA, haste, wrap, still, night, cx, cy, SIDE, stays, wake, lampXY, quit, keep, blocker, rush, P, pid, press, KIND, NAMES2, CAST, TALL, WIDE, FOOT, who, art, halls, walls, dark, ghost, ready, fade, litK, load, sheet, sym, cell, thinking, TOOLS, pick, theme;
var init_look_modern = __esm({
  "games/statues/look-modern.js"() {
    init_rules();
    init_sound();
    door2 = self.door;
    $ = (i) => document.getElementById(i);
    root = document.documentElement;
    C = 60;
    X = 35;
    Y = 166;
    VW = 430;
    VH = 932;
    VT = 108;
    VB = 812;
    CXR = X + W * C / 2;
    CYR = Y + H * C / 2;
    HEAVY = [1, 1.35, 1, 1.1];
    t0 = 0;
    word = (k2, ...a) => typeof T[k2] === "function" ? T[k2](...a) : T[k2];
    count = () => Object.keys(sv.done).length;
    put = () => door2.save(sv, word("label", count(), STAGES.length));
    spent = () => Math.round((performance.now() - t0) / 100) / 10;
    snd = createSound();
    calm = { get matches() {
      return door2.settings.calm === true;
    } };
    cv = $("c");
    g = cv.getContext("2d");
    SVG = (d) => `<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`;
    I = { undo: "M9 7L4 12l5 5M4 12h10a5 5 0 0 1 0 10h-2", reset: "M20 12a8 8 0 1 1-2.6-5.9M20 3v5h-5", hint: "M9 18h6M10 21h4M12 3a6 6 0 0 0-3.6 10.8c.7.6 1.1 1.3 1.1 2.2h5c0-.9.4-1.6 1.1-2.2A6 6 0 0 0 12 3z", solve: "M7 4.5v15l12-7.5z", on: "M4 9.5h4L13 5v14l-5-4.5H4zM16.5 9a4 4 0 0 1 0 6", off: "M4 9.5h4L13 5v14l-5-4.5H4zM17 9.5l4.5 5M21.5 9.5l-4.5 5", sun: "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2", moon: "M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5z" };
    HUE = ["#c4552f", "#2a7f8a", "#8a5bb0", "#4f7d35"];
    idx = 0;
    busy = false;
    over = false;
    run = 0;
    sc = 1;
    ox = 0;
    oy = 0;
    k = 1;
    raf = 0;
    last = 0;
    drag = null;
    ang = 0;
    dust = [];
    shakes = [0, 0, 0, 0];
    quake = 0;
    doorK = 1;
    doorWas = true;
    glow = null;
    deny = null;
    sayT = 0;
    lampHold = null;
    turn = null;
    lean = 0;
    leanI = 0;
    leanD = 0;
    av = 0;
    tickA = 0;
    haste = false;
    wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
    still = () => !lampHold && turn === null && Math.abs(wrap(SIDE(lamp) - ang)) < 0.02;
    night = () => root.dataset.t === "night";
    cx = (p) => X + (p % W + 0.5) * C;
    cy = (p) => Y + ((p / W | 0) + 0.5) * C;
    SIDE = (a) => a * Math.PI / 2 - Math.PI / 2;
    stays = false;
    addEventListener("pointerdown", () => {
      if (stays) {
        stays = false;
        $("say").style.opacity = 0;
      }
    }, true);
    wake = () => {
      if (!raf) {
        last = performance.now();
        raf = requestAnimationFrame(tick);
      }
    };
    lampXY = (a) => {
      const c = Math.cos(a), s = Math.sin(a), hw = W * C / 2 + 17, hh = H * C / 2 + 17, m = Math.min(hw / (Math.abs(c) || 1e-6), hh / (Math.abs(s) || 1e-6));
      return [CXR + c * m, CYR + s * m];
    };
    quit = () => {
      if (log?.length && !over && !busy) door2.measure("quit", { at: idx, moves: log.length, secs: spent() });
    };
    keep = () => {
      sv.half = { i: idx, at, lamp, log };
      put();
    };
    blocker = (p) => p < 0 ? "edge" : at.includes(p) ? "statue" : p === st.gate ? "gate" : "wall";
    rush = () => {
      if (drag && !drag.free) release(drag);
      if (drag) land(drag);
      if (turn !== null) {
        const l = turn;
        turn = null;
        haste = true;
        snd.stop();
        snd.lamp();
        setLamp(l);
      }
    };
    P = (e) => [(e.clientX - ox) / sc, (e.clientY - oy) / sc];
    pid = null;
    press = null;
    cv.onpointerdown = (e) => {
      snd.wake();
      if (pid !== null && e.isPrimary) {
        pid = null;
        press = null;
        lampHold = null;
        rush();
      }
      if (pid !== null || busy || over) return;
      pid = e.pointerId;
      try {
        cv.setPointerCapture(pid);
      } catch {
      }
      const [x, y] = P(e), i = under(x, y);
      glow = deny = null;
      if (i === "lamp") {
        rush();
        if (!over) {
          lampHold = { a: ang };
          turn = null;
        }
      } else if (i !== void 0) press = { i, x, y };
      wake();
    };
    cv.onpointermove = (e) => {
      if (e.pointerId !== pid) return;
      const [x, y] = P(e);
      if (lampHold) lampHold.a += wrap(Math.atan2(y - CYR, x - CXR) - lampHold.a);
      if (press && drag && !drag.free && drag.s < 5) {
        const u = x - press.x, v = y - press.y, d = Math.abs(u) > Math.abs(v) ? u > 0 ? 1 : 3 : v > 0 ? 2 : 0;
        if (d !== drag.d && Math.max(Math.abs(u), Math.abs(v)) > 13) {
          pos[drag.i] = [cx(at[drag.i]), cy(at[drag.i])];
          drag = null;
          snd.stop();
        }
      }
      if (press && (!drag || drag.free)) {
        const u = x - press.x, v = y - press.y, a = Math.max(Math.abs(u), Math.abs(v));
        if (a > 8) {
          rush();
          if (over) press = null;
          else {
            const d = Math.abs(u) > Math.abs(v) ? u > 0 ? 1 : 3 : v > 0 ? 2 : 0;
            if (press.no !== d) {
              drag = begin(press.i, d);
              if (!drag) {
                press.no = d;
              } else press.no = void 0;
            }
          }
        }
      }
      if (press && drag && !drag.free) drag.want = (x - press.x) * DX[drag.d] + (y - press.y) * DY[drag.d];
      wake();
    };
    cv.onpointerup = cv.onpointercancel = (e) => {
      if (e.pointerId !== pid) return;
      pid = null;
      press = null;
      if (lampHold) {
        const [u, v] = lampXY(lampHold.a), p = (u - CXR) / (W * C / 2 + 17), q = (v - CYR) / (H * C / 2 + 17), l = Math.abs(p) > Math.abs(q) ? p > 0 ? 1 : 3 : q > 0 ? 2 : 0;
        lampHold = null;
        turn = l === lamp ? null : l;
      }
      if (drag && !drag.free) release(drag);
      wake();
    };
    KIND = ["circle", "diamond", "triangle", "square"];
    NAMES2 = [...KIND.flatMap((n) => ["engraving_" + n, "engraving_lit_" + n]), "wall_01", "wall_02", "wall_03", "wall_04", "gate_frame", "gate_bars", "eye_open", "eye_shut", "lamp", "cast"];
    CAST = Array.from({ length: 12 }, (_, i) => "statue_" + i);
    TALL = [86, 86, 86, 86];
    WIDE = 48.8;
    FOOT = 29;
    who = (i) => (i + idx * 3 + (idx >> 2)) % CAST.length;
    art = {};
    halls = {};
    walls = [];
    dark = [];
    ghost = [];
    ready = false;
    fade = [0, 0, 0, 0];
    litK = [0, 0, 0, 0];
    load = (n) => new Promise((ok, no) => {
      const i = new Image();
      i.onload = () => ok(i);
      i.onerror = () => no(Error(n));
      i.src = `art/${n}.webp`;
    });
    sheet = (w, h, f) => {
      const c = document.createElement("canvas");
      c.width = w;
      c.height = h;
      f(c.getContext("2d"));
      return c;
    };
    sym = (i, x, y, r) => {
      g.beginPath();
      if (i === 0) g.arc(x, y, r, 0, 7);
      else if (i === 1) {
        for (let q = 0; q < 4; q++) g.lineTo(x + Math.cos(q * Math.PI / 2) * r * 1.15, y + Math.sin(q * Math.PI / 2) * r * 1.15);
        g.closePath();
      } else if (i === 3) g.rect(x - r * 0.92, y - r * 0.92, r * 1.84, r * 1.84);
      else {
        for (let q = 0; q < 3; q++) g.lineTo(x + Math.cos(q * 2.094 - 1.571) * r * 1.2, y + Math.sin(q * 2.094 - 1.571) * r * 1.2 + r * 0.15);
        g.closePath();
      }
    };
    cell = (n, p, a = 1) => {
      if (a <= 0) return;
      g.globalAlpha = a;
      g.drawImage(art[n], cx(p) - 30, cy(p) - 30, 60, 60);
      g.globalAlpha = 1;
    };
    thinking = false;
    TOOLS = [["undo", "undo", () => {
      if (busy || over) return;
      rush();
      if (over) return;
      if (!log.length) return;
      [at, lamp] = log.pop();
      haste = true;
      swing();
      keep();
      hud();
      snd.settle(1);
      wake();
    }], ["reset", "reset", () => {
      open(idx);
      delete sv.half;
      put();
      snd.settle(1.2);
    }], ["hint", "hint", hint], ["solve", "solve", solve]];
    pick = (on) => {
      if (on) {
        $("pt").textContent = T.name;
        $("pn").textContent = T.done(Object.keys(sv.done).length, STAGES.length);
      }
      if (on) $("gr").innerHTML = STAGES.map((s, i) => `<button data-s="${i}" aria-pressed="${i === idx}">${i + 1}<small>${sv.done[i] === void 0 ? "" : sv.done[i] <= s.par ? "★ " + sv.done[i] : "✓ " + sv.done[i]}</small></button>`).join("");
      $("pk").hidden = !on;
      document.querySelectorAll("[data-s]").forEach((b) => b.onclick = () => {
        pick(false);
        const i = +b.dataset.s;
        if (i !== idx || over) open(i, sv.half?.i === i ? structuredClone(sv.half) : void 0);
      });
    };
    theme = () => {
      root.dataset.t = door2.settings.theme === "dark" ? "night" : "day";
    };
  }
});

// games/statues/stages.js
var stages_default = [
  { "par": 9, "lamps": 1, "walls": [4, 5, 15, 16, 18, 33, 34, 37, 41, 46, 49, 50, 56], "gate": -1, "eye": -1, "at": [44, 39, 27], "lamp": 0, "goal": [32, 13, 29], "sol": [1002, 17, 113, 1, 146, 66, 49, 113, 161] },
  { "par": 11, "lamps": 1, "walls": [9, 12, 19, 24, 26, 29, 34, 38, 43, 46, 50, 53], "gate": -1, "eye": -1, "at": [10, 14, 21], "lamp": 1, "goal": [14, 23, 3], "sol": [1003, 34, 82, 129, 49, 97, 177, 1, 113, 130, 50] },
  { "par": 12, "lamps": 1, "walls": [7, 8, 16, 18, 26, 35, 39, 40, 44, 50], "gate": -1, "eye": -1, "at": [13, 33, 22, 43], "lamp": 3, "goal": [42, 13, 36, 56], "sol": [1001, 18, 114, 35, 67, 50, 82, 179, 226, 34, 163, 210] },
  { "par": 13, "lamps": 3, "walls": [0, 1, 12, 18, 20, 21, 22, 23, 36, 42, 51, 57], "gate": 19, "eye": 30, "at": [13, 9, 37, 45], "lamp": 3, "goal": [25, 45, 49, 35], "sol": [1001, 97, 129, 34, 1e3, 49, 114, 163, 101, 1003, 177, 209, 194] },
  { "par": 14, "lamps": 3, "walls": [3, 15, 17, 18, 21, 27, 33, 39, 40, 45, 47, 50, 51, 55, 57], "gate": 9, "eye": 25, "at": [22, 43, 14, 32], "lamp": 3, "goal": [20, 0, 31, 5], "sol": [1e3, 2, 69, 51, 1001, 129, 113, 35, 177, 196, 17, 165, 211, 1002] },
  { "par": 15, "lamps": 1, "walls": [1, 8, 9, 11, 15, 20, 27, 28, 29, 36, 49, 50], "gate": -1, "eye": -1, "at": [51, 13, 46, 45], "lamp": 2, "goal": [13, 52, 12, 38], "sol": [1e3, 101, 129, 179, 209, 2, 194, 83, 130, 50, 65, 177, 5, 131, 242] },
  { "par": 15, "lamps": 3, "walls": [0, 1, 4, 5, 24, 25, 27, 28, 29, 31, 40, 52], "gate": 26, "eye": 6, "at": [46, 49, 16, 9], "lamp": 2, "goal": [59, 20, 43, 39], "sol": [1001, 49, 34, 17, 81, 178, 242, 69, 1002, 114, 165, 178, 209, 229, 1003] },
  { "par": 16, "lamps": 3, "walls": [2, 4, 8, 9, 11, 14, 20, 26, 27, 37, 38, 44, 50, 56], "gate": 32, "eye": 47, "at": [30, 13, 16, 39], "lamp": 1, "goal": [18, 0, 48, 35], "sol": [1003, 2, 165, 193, 210, 1e3, 130, 225, 180, 99, 164, 36, 113, 1002, 67, 3] },
  { "par": 17, "lamps": 3, "walls": [4, 5, 12, 17, 18, 19, 20, 21, 23, 26, 43, 45], "gate": 22, "eye": 34, "at": [7, 38, 14, 46], "lamp": 1, "goal": [33, 7, 40, 0], "sol": [1e3, 17, 198, 1002, 82, 146, 33, 243, 163, 1001, 145, 69, 18, 113, 35, 161, 193] },
  { "par": 18, "lamps": 1, "walls": [1, 7, 14, 19, 23, 24, 28, 32, 43, 49, 51, 58], "gate": -1, "eye": -1, "at": [37, 50, 16, 45], "lamp": 1, "goal": [2, 5, 46, 15], "sol": [1002, 19, 66, 81, 209, 69, 49, 82, 5, 49, 177, 97, 164, 194, 145, 241, 162, 194] },
  { "par": 18, "lamps": 3, "walls": [1, 3, 9, 15, 24, 26, 27, 32, 33, 39, 41, 42, 45, 51, 57, 59], "gate": 21, "eye": 18, "at": [31, 20, 14, 34], "lamp": 3, "goal": [13, 0, 43, 44], "sol": [1001, 4, 113, 1e3, 65, 129, 113, 194, 243, 162, 17, 229, 177, 34, 209, 165, 49, 1002] },
  { "par": 19, "lamps": 3, "walls": [0, 2, 13, 24, 25, 27, 28, 29, 30, 52, 54], "gate": 26, "eye": 38, "at": [32, 33, 46, 8], "lamp": 2, "goal": [8, 3, 11, 44], "sol": [178, 33, 1001, 17, 113, 209, 68, 225, 81, 134, 241, 97, 147, 161, 230, 1e3, 49, 4, 1002] },
  { "par": 20, "lamps": 3, "walls": [3, 4, 9, 15, 26, 27, 33, 39, 45, 46, 49, 51, 57], "gate": 21, "eye": 31, "at": [7, 37, 20, 34], "lamp": 3, "goal": [53, 40, 22, 38], "sol": [1002, 17, 177, 34, 130, 19, 36, 194, 243, 1001, 226, 209, 67, 83, 98, 162, 147, 1e3, 129, 65] },
  { "par": 21, "lamps": 3, "walls": [17, 24, 32, 36, 37, 38, 40, 41, 54, 57], "gate": 39, "eye": 13, "at": [16, 28, 51, 14], "lamp": 3, "goal": [59, 52, 23, 56], "sol": [1001, 1, 49, 145, 39, 129, 17, 177, 33, 132, 1002, 178, 209, 230, 113, 242, 100, 1003, 113, 147, 225] },
  { "par": 23, "lamps": 3, "walls": [0, 3, 7, 9, 15, 21, 23, 24, 27, 29, 33, 43, 44, 45, 51, 54, 57], "gate": 39, "eye": 34, "at": [37, 40, 8, 22], "lamp": 3, "goal": [31, 38, 40, 49], "sol": [1e3, 225, 113, 228, 81, 67, 19, 1, 194, 244, 33, 226, 52, 1, 165, 146, 1002, 161, 99, 116, 129, 177, 1003] }
];

// games/statues/text.js
var text_default = {
  help: "ادفع التماثيل وانقل المصباح حتى يقع كل ظل على نقشه. الدفع يحتاج خانة فارغة خلف التمثال. ظل المعيّن خانتان، والبقية خانة. وفي بعض المراحل بوابة لا يمر منها تمثال حتى يغطي العينَ ظلٌّ أو تمثال",
  won: "وقعت الظلال في أماكنها",
  wait: "جارٍ إضاءة القاعة…",
  noArt: "تعذّر تحميل الرسم. تحقق من الاتصال ثم أعد فتح الصفحة.",
  home: "رجوع إلى الألعاب",
  stages: "المراحل",
  done: (n, of) => `المراحل. أنجزت ${n} من ${of}`,
  theme: "فاتح أو داكن",
  sound: "الصوت",
  close: "إغلاق",
  next: "التالية",
  again: "أعدها",
  undo: "تراجع",
  reset: "إعادة",
  hint: "تلميح",
  solve: "الحل",
  label: (n, of) => n ? `${n} من ${of}` : `${of} مرحلة`,
  moves: (n, par) => `النقلات ${n}، والأقل ${par}`,
  shown: "هذا هو الحل. جرّبها بنفسك.",
  best: (n) => `${n} نقلة، وهو أقل عدد ممكن.`,
  more: (n, par) => `${n} نقلة، وأقل عدد ممكن ${par}.`,
  behind: (what) => `تدفعه وأنت واقف خلفه، و${{ wall: "الجدار يسد مكانك", statue: "تمثال آخر يسد مكانك", gate: "البوابة مغلقة خلفه", edge: "هو ملاصق لحافة القاعة" }[what]}`,
  looking: "أبحث عن أقصر طريق…",
  noWay: "لا حل من هنا، تراجع خطوة أو أكثر",
  lampHere: "انقل المصباح إلى هنا"
};

// games/statues/main.js
var T2 = text_default;
var door3 = self.door;
var init = await door3.init;
var safe = door3.settings.safe || [0, 0];
document.documentElement.style.setProperty("--sat", `max(env(safe-area-inset-top),${safe[0]}px)`);
document.documentElement.style.setProperty("--sab", `max(env(safe-area-inset-bottom),${safe[1]}px)`);
document.body.insertAdjacentHTML("afterbegin", `<canvas id="c"></canvas><div id="ld">${T2.wait}</div>
<header><div><span id="t"></span><small id="n"></small></div><button id="hm" aria-label="${T2.home}"></button><button id="ls">${T2.stages}</button><button id="th" aria-label="${T2.theme}"></button><button id="mu" aria-label="${T2.sound}"></button></header>
<div id="say" role="status"></div><footer id="f"></footer>
<div id="pk" hidden><header><button id="cl">${T2.close}</button><h2 id="pt"></h2><p id="pn"></p></header><div id="gr"></div></div>
<div id="win" hidden><b>${T2.won}</b><p id="wp"></p><div><button id="nx">${T2.next}</button><button id="ag">${T2.again}</button></div></div>`);
(await Promise.resolve().then(() => (init_look_modern(), look_modern_exports))).default(stages_default, text_default, init);
