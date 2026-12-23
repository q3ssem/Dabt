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
var __export = (target, all2) => {
  for (var name in all2)
    __defProp(target, name, { get: all2[name], enumerable: true });
};

// ../../../tmp/mind-release/games/gears/rules.js
var rules_exports = {};
__export(rules_exports, {
  BH: () => BH,
  BW: () => BW,
  R: () => R,
  RF: () => RF,
  T: () => T,
  TF: () => TF,
  TOL: () => TOL,
  all: () => all,
  apply: () => apply,
  fits: () => fits,
  fresh: () => fresh,
  hint: () => hint,
  left: () => left,
  mesh: () => mesh,
  run: () => run,
  won: () => won
});
function run(st, s) {
  const g = all(st, s);
  let jam = false, clash = null;
  for (const a of g) {
    a.dir = 0;
    a.from = null;
  }
  g[0].dir = 1;
  const q = [g[0]];
  for (const a of q) for (const b of g) if (b !== a && mesh(a, b)) {
    if (!b.dir) {
      b.dir = -a.dir;
      b.from = a;
      q.push(b);
    } else if (b.dir === a.dir) {
      jam = true;
      clash ||= [a, b];
    }
  }
  return { g, jam, clash, driven: q };
}
function hint(st, s) {
  const want = fresh(st);
  for (const [i, k] of st.sol) want[i] = k;
  const w = s.findIndex((k, i) => k >= 0 && k !== want[i]);
  return w >= 0 ? [w, s[w], true] : st.sol.find(([i]) => s[i] < 0);
}
var R, T, RF, TF, TOL, BW, BH, fresh, all, mesh, fits, won, left, apply;
var init_rules = __esm({
  "../../../tmp/mind-release/games/gears/rules.js"() {
    R = [26, 38, 50];
    T = [13, 19, 25];
    RF = 32;
    TF = 16;
    TOL = 0.8;
    BW = 390;
    BH = 510;
    fresh = (st) => st.pegs.map(() => -1);
    all = (st, s) => [...st.fixed.map(([x, y], i) => ({ x, y, r: RF, t: TF, fix: i })), ...st.bolt.map(([x, y, k]) => ({ x, y, r: R[k], t: T[k], k, bolt: true })), ...st.pegs.flatMap(([x, y], i) => s[i] < 0 ? [] : [{ x, y, r: R[s[i]], t: T[s[i]], k: s[i], peg: i }])];
    mesh = (a, b) => Math.abs(Math.hypot(a.x - b.x, a.y - b.y) - a.r - b.r) < TOL;
    fits = (st, s, i, k) => {
      const [x, y] = st.pegs[i];
      return s[i] < 0 && !all(st, s).some((g) => Math.hypot(g.x - x, g.y - y) < g.r + R[k] - TOL);
    };
    won = (st, s) => {
      const { g, jam } = run(st, s);
      return !jam && st.want.every((d, i) => g[i + 1].dir === d);
    };
    left = (st, s) => st.stock.map((n, k) => n - s.filter((v) => v === k).length);
    apply = (st, s, [i, k]) => {
      const z = s.slice();
      if (k >= 0 && (!fits(st, s, i, k) || left(st, s)[k] < 1)) return null;
      z[i] = k;
      return z;
    };
  }
});

// ../../../tmp/mind-release/games/gears/look-modern.js
var look_modern_exports = {};
__export(look_modern_exports, {
  default: () => look_modern_default
});
import { rr, clamp, wrap } from "../../engines/lab/1/kit.js";
function door(g, st, nt) {
  put(g, nt ? "door_night" : "door_day", BW2, BH2, 0, 0);
  for (const [x, y] of [...st.pegs, ...st.fixed, ...st.bolt]) {
    g.fillStyle = "rgba(0,0,0,.42)";
    g.beginPath();
    g.arc(x + 1, y + 4, 15.5, 0, 7);
    g.fill();
    const q = g.createLinearGradient(x - 11, y - 13, x + 11, y + 13);
    for (const [o, c] of nt ? [[0, "#dfe9f6"], [0.45, "#8597ad"], [0.6, "#b4c3d6"], [1, "#43536a"]] : [[0, "#fff6e2"], [0.45, "#b5a68d"], [0.6, "#e0d2b8"], [1, "#6a5c47"]]) q.addColorStop(o, c);
    g.fillStyle = q;
    g.beginPath();
    g.arc(x, y, 14.5, 0, 7);
    g.fill();
    g.strokeStyle = "rgba(10,12,16,.75)";
    g.lineWidth = 1.1;
    g.stroke();
    put(g, "peg", 24, 24, x - 12, y - 12);
  }
}
function scene(g, b, api) {
  const im = art[api.night ? "safe_night" : "safe_day"], m = im.width / 620, n = im.height / 932, X0 = -95, S = 90, L = b.x - 4, Rr = b.x + b.w + 4, T2 = b.y - 4, B = b.y + b.h + 4;
  const col = (sx, w, x, flip) => {
    const row = (sy, h, y, f) => {
      g.save();
      g.translate(flip ? x + w : x, f ? y + h : y);
      g.scale(flip ? -1 : 1, f ? -1 : 1);
      g.drawImage(im, sx * m, sy * n, w * m, h * n, 0, 0, w + 0.6, h + 0.6);
      g.restore();
    };
    for (let y = 932, f = 1; y < B; y += 110, f ^= 1) row(822, 110, y, f);
    for (let y = -60, f = 1; y + 60 > T2; y -= 60, f ^= 1) row(0, 60, y, f);
    row(0, 932, 0, 0);
  };
  for (let x = X0 - S, f = 1; x + S > L; x -= S, f ^= 1) col(0, S, x, f);
  for (let x = X0 + 620, f = 1; x < Rr; x += S, f ^= 1) col(620 - S, S, x, f);
  col(0, 620, X0, 0);
  g.save();
  g.translate(OX, OY);
  door(g, api.st, api.night);
  g.restore();
}
function inside(g, idx, e) {
  g.save();
  g.translate(OX, OY);
  rr(g, 0, 0, BW2, BH2, 15);
  g.clip();
  put(g, "inside", BW2, BH2, 0, 0);
  const q = g.createRadialGradient(270, 128, 10, 270, 128, 105);
  q.addColorStop(0, `rgba(255,214,120,${0.42 + 0.08 * Math.sin(e * 3)})`);
  q.addColorStop(1, "rgba(255,214,120,0)");
  g.fillStyle = q;
  g.fillRect(150, 10, 240, 230);
  g.fillStyle = "rgba(0,0,0,.45)";
  g.beginPath();
  g.ellipse(270, 184, 40, 5, 0, 0, 7);
  g.fill();
  put(g, "treasure_" + (idx % 5 + 1), 110, 110, 215, 185 - FEET[idx % 5] / 3);
  g.restore();
}
function make(api) {
  const { snd } = api;
  let held = null, crank = null, A = 0, goal = 0, w = 0, tk = 0, glow = null, no = 0, noAt = null, pop = {}, fly = null, okN = 0, bad = 0, back = 0, prog = 0, open = 0, snap = null, auto = false, ready = false, told = false;
  const net = (s) => {
    const n = run(api.st, s), ang = (a) => a.ang ?? (a.ang = a.from ? ((f) => -(ang(a.from) - f) * a.from.t / a.t + f + Math.PI + Math.PI / a.t)(Math.atan2(a.y - a.from.y, a.x - a.from.x)) : a.bolt ? 0.3 : 0);
    n.g[0].ang = A;
    for (const a of n.g) if (!a.dir && !a.seen) {
      a.seen = 1;
      const q = [a];
      for (const b of q) for (const c of n.g) if (!c.dir && !c.seen && mesh(b, c)) {
        c.seen = 1;
        c.from = b;
        q.push(c);
      }
    }
    n.g.forEach(ang);
    return n;
  };
  const near = (x, y) => {
    let b = -1, m = 34;
    api.st.pegs.forEach(([u, v], i) => {
      const d = Math.hypot(u + OX - x, v + OY - y);
      if (d < m) {
        m = d;
        b = i;
      }
    });
    return b;
  };
  const check = () => {
    ready = won(api.st, api.s);
    if (!ready) told = false;
  };
  const placed = (n, i) => {
    pop[i] = 1;
    snd.cut("dull", { len: 0.22, vol: 0.9, rate: 0.62 });
    snd.cut("clang", { len: 0.24, vol: 0.5, rate: 0.7 });
    api.bump(0.2);
    api.commit(n);
    check();
    const q = run(api.st, n);
    if (q.jam) {
      bad = 1;
      api.say(api.word("jam"));
      snd.cut("clack", { len: 0.35, vol: 0.7, rate: 0.5 });
    } else if (q.g.find((a) => a.peg === i)?.dir) {
      goal = Math.max(goal, A) + 0.45;
      const k = api.st.want.filter((d, j) => q.g[j + 1].dir === d).length;
      if (k > okN) snd.seal();
      okN = k;
    }
    if (ready && !told && !api.busy) {
      told = true;
      api.say(api.word("turn"), 4200);
    }
  };
  const pickUp = () => {
    const n = run(api.st, api.s);
    okN = api.st.want.filter((d, j) => n.g[j + 1].dir === d).length;
  };
  function faces(g, s, now, live) {
    const st = api.st, n = net(s), J = bad ? Math.sin(now / 18) * bad * 0.05 : 0;
    const name = (a) => a.bolt ? "bolted_" + SIZES[a.k] : a.peg !== void 0 ? "gear_" + SIZES[a.k] : a.fix ? "lock_off" : "gear_crank";
    for (const a of n.g) {
      cast(g, name(a), a.x + 3, a.y + 7, a.ang);
      if (a.fix > 0) {
        g.fillStyle = "rgba(0,0,0,.5)";
        g.beginPath();
        g.arc(a.x + 2, a.y + 5, 26, 0, 7);
        g.fill();
      }
    }
    for (const a of n.g) {
      const lock = a.fix > 0, good = lock && !n.jam && a.dir === st.want[a.fix - 1], wrong = lock && a.dir && !good;
      g.save();
      g.translate(a.x, a.y);
      if (good) {
        const q = g.createRadialGradient(0, 0, 30, 0, 0, 60);
        q.addColorStop(0, "rgba(255,200,70,.72)");
        q.addColorStop(1, "rgba(255,208,80,0)");
        g.fillStyle = q;
        g.fillRect(-62, -62, 124, 124);
      }
      g.save();
      g.rotate(a.ang + (a.dir ? J : 0) + (a.bolt && noAt === a.x ? Math.sin(now / 16) * no * 0.04 : 0));
      const z = a.peg !== void 0 && pop[a.peg] ? 1 + pop[a.peg] * 0.13 : 1;
      g.scale(z, z);
      if (lock) {
        const q = g.createRadialGradient(0, 0, 4, 0, 0, 23);
        q.addColorStop(0, good ? "#6b4310" : "#25323c");
        q.addColorStop(0.75, good ? "#3a2205" : "#111920");
        q.addColorStop(1, "#040608");
        g.fillStyle = q;
        g.beginPath();
        g.arc(0, 0, 23, 0, 7);
        g.fill();
      }
      put(g, a.bolt ? "bolted_" + SIZES[a.k] : a.peg !== void 0 ? "gear_" + SIZES[a.k] : lock ? good ? "lock_on" : "lock_off" : "gear_crank", (a.r + 7) * 2);
      g.restore();
      if (!lock) shine(g, a.r - 5, a.bolt || a.fix === 0 ? 0.5 : 0.85);
      if (a.bolt) {
        g.save();
        g.rotate(-0.5);
        g.fillStyle = "rgba(0,0,0,.4)";
        const w2 = [48, 70, 92][a.k];
        rr(g, -w2 / 2 + 1, -5, w2, 16, 3);
        g.fill();
        put(g, "plate_" + SIZES[a.k], w2, 16);
        g.restore();
      }
      if (a.fix === 0) {
        g.save();
        g.rotate(a.ang + (back > 0 ? -Math.sin(back * 9) * 0.05 : 0));
        g.save();
        g.translate(2, 5);
        g.globalAlpha = 0.35;
        g.fillStyle = "#000";
        rr(g, -8, -7, 54, 14, 7);
        g.fill();
        g.beginPath();
        g.arc(HAND, 0, 12, 0, 7);
        g.fill();
        g.restore();
        put(g, "handle", 80, 30, -15, -15);
        g.restore();
      }
      if (lock) {
        const c = good ? "#ffd75e" : wrong ? "#ff7f6b" : "#ffe9b8";
        arrow(g, 17, st.want[a.fix - 1], c, 5);
        g.fillStyle = c;
        g.beginPath();
        g.arc(0, -2, 4, 0, 7);
        g.fill();
        g.fillRect(-2, -1, 4, 8);
        if (wrong) {
          g.strokeStyle = "#ff5b45";
          g.lineWidth = 3;
          g.beginPath();
          g.arc(0, 0, a.r + 8, 0, 7);
          g.stroke();
        }
      }
      g.restore();
    }
    if (n.clash) {
      const [a, b] = n.clash, f = Math.atan2(b.y - a.y, b.x - a.x);
      g.save();
      g.translate(a.x + Math.cos(f) * a.r, a.y + Math.sin(f) * a.r);
      g.fillStyle = "#e8321c";
      g.strokeStyle = "#fff3e4";
      g.lineWidth = 2.5;
      g.beginPath();
      g.arc(0, 0, 13, 0, 7);
      g.fill();
      g.stroke();
      g.lineWidth = 4;
      g.lineCap = "round";
      g.beginPath();
      g.moveTo(-5, -5);
      g.lineTo(5, 5);
      g.moveTo(5, -5);
      g.lineTo(-5, 5);
      g.stroke();
      g.restore();
    }
    if (live && ready && !api.over) {
      const c = n.g[0], e = now / 700 % 1;
      g.save();
      g.translate(c.x, c.y);
      if (!crank) {
        g.strokeStyle = `rgba(255,216,77,${1 - e})`;
        g.lineWidth = 5;
        g.beginPath();
        g.arc(0, 0, 34 + e * 34, 0, 7);
        g.stroke();
      }
      arrow(g, 64, 1, "#ffd84d", 6);
      g.restore();
    }
  }
  return {
    sync(full) {
      held = crank = glow = fly = snap = null;
      w = bad = back = prog = open = 0;
      pop = {};
      if (full) {
        const c = api.st.fixed[0];
        let m = -1;
        for (let q = 0; q < 24; q++) {
          const a = q / 24 * 6.2832, x = c[0] + Math.cos(a) * HAND, y = c[1] + Math.sin(a) * HAND;
          if (y > BH2 - 16 || x < 18 || x > BW2 - 18) continue;
          const d = Math.min(...api.st.pegs.map((p) => Math.hypot(p[0] - x, p[1] - y)), ...api.st.bolt.map((p) => Math.hypot(p[0] - x, p[1] - y) - R[p[2]]));
          if (d > m) {
            m = d;
            A = a;
          }
        }
      }
      goal = tk = A;
      auto = false;
      told = !full;
      check();
      pickUp();
      if (ready && full) {
        told = true;
        setTimeout(() => ready && api.say(api.word("turn"), 4200), 60);
      }
    },
    rush() {
      held = fly = null;
      crank = null;
      goal = A;
    },
    down(x, y) {
      glow = null;
      const u = x - OX, v = y - OY, c = api.st.fixed[0], h = [c[0] + Math.cos(A) * HAND, c[1] + Math.sin(A) * HAND], P = api.st.pegs, S = api.s;
      const dh = Math.hypot(u - h[0], v - h[1]), hand = dh < 27 && (ready || !S.some((k2, j) => k2 >= 0 && Math.hypot(P[j][0] - u, P[j][1] - v) < dh)), body = Math.hypot(u - c[0], v - c[1]) < 34;
      if (hand || body) {
        crank = { a: Math.atan2(v - c[1], u - c[0]), n: 0 };
        return;
      }
      const i = S.findIndex((k2, j) => k2 >= 0 && Math.hypot(P[j][0] - u, P[j][1] - v) < R[k2] + 2);
      if (i >= 0) {
        held = { k: S[i], from: i, x, y, px: P[i][0] + OX, py: P[i][1] + OY };
        snd.cut("clang", { len: 0.16, vol: 0.4, rate: 0.9 });
        return;
      }
      const b = api.st.bolt.find(([a, e, k2]) => Math.hypot(a - u, e - v) < R[k2]);
      if (b) {
        no = 1;
        noAt = b[0];
        snd.cut("dull", { len: 0.2, vol: 0.6, rate: 0.55 });
        return api.say(api.word("nailed"));
      }
      const n = left(api.st, S), k = TX.findIndex((q, j) => Math.hypot(q - x, TY - y) < R[j] + 14);
      if (k >= 0) {
        if (n[k] > 0) {
          held = { k, from: -1, x, y, px: TX[k], py: TY };
          snd.cut("clang", { len: 0.16, vol: 0.4, rate: 0.9 });
        } else {
          no = 1;
          noAt = "k" + k;
          snd.cut("dull", { len: 0.12, vol: 0.4, rate: 0.8 });
        }
      }
    },
    move(x, y) {
      if (held) {
        held.x = x;
        held.y = y;
      }
      if (crank) {
        const c = api.st.fixed[0], a = Math.atan2(y - OY - c[1], x - OX - c[0]), d = wrap(a - crank.a);
        crank.a = a;
        if (d > 0) {
          goal = Math.min(Math.max(goal, A) + d, A + 1.5);
          crank.n = 0;
        } else {
          crank.n -= d;
          if (crank.n > 0.4) {
            crank.n = 0;
            back = 1;
            snd.cut("clack", { len: 0.2, vol: 0.6, rate: 0.75 });
          }
        }
      }
    },
    // a ratchet: it turns only the way of its arrow
    up() {
      crank = null;
      if (!held) return;
      const h = held;
      held = null;
      const i = near(h.x, h.y - LIFT), s0 = h.from >= 0 ? apply(api.st, api.s, [h.from, -1]) : api.s;
      if (i >= 0 && i === h.from) {
        pop[i] = 1;
        snd.cut("dull", { len: 0.15, vol: 0.5, rate: 0.7 });
        return;
      }
      if (i >= 0 && fits(api.st, s0, i, h.k)) return placed(apply(api.st, s0, [i, h.k]), i);
      if (i >= 0) {
        snd.cut("dull", { len: 0.18, vol: 0.6, rate: 0.9 });
        snd.cut("clack", { len: 0.2, vol: 0.4, rate: 0.8 });
        if (h.from >= 0) {
          pop[h.from] = 1;
          return;
        }
        api.say(api.word("tight"));
      }
      fly = { k: h.k, x: h.px, y: h.py, t: 0 };
      if (h.from >= 0) {
        snd.cut("clack", { len: 0.2, vol: 0.4, rate: 0.9 });
        api.commit(s0);
        check();
        pickUp();
      }
    },
    tick(dt) {
      let live = false;
      if (held) {
        live = true;
        const q = Math.min(1, dt * (held.k === 2 ? 9 : held.k ? 12 : 16));
        held.px += (held.x - held.px) * q;
        held.py += (held.y - LIFT - held.py) * q;
      }
      if (fly) {
        live = true;
        fly.t += dt * 3.4;
        if (fly.t >= 1) {
          fly = null;
          snd.cut("dull", { len: 0.12, vol: 0.4, rate: 0.8 });
        }
      }
      const n = run(api.st, api.s), load2 = 1 + n.driven.length * 0.07;
      if (auto && !api.over) goal = A + 1.3;
      if (n.jam) {
        if (goal - A > 0.12) {
          bad = Math.max(bad, 0.8);
          if (crank) snd.cut("dull", { len: 0.1, vol: 0.4, rate: 0.6 });
        }
        goal = A;
        w = 0;
      }
      const gap = goal - A, want = clamp(gap * 7, 0, 5);
      w += (want - w) * Math.min(1, dt * (want > w ? 5 : 8) / load2);
      if (gap < 4e-3 && w < 0.05) w = 0;
      if (w > 0.02) {
        live = true;
        const d = Math.min(w * dt, gap);
        A += d;
        snd.loop("grind", Math.min(1, w / 5), { vol: 0.3 + Math.min(0.45, n.driven.length * 0.035), rate: 1.2, low: 8e3 });
        if (A - tk > 0.36) {
          tk = A;
          snd.cut("click", { len: 0.07, vol: 0.4, rate: 0.8 });
        }
        if (ready && !open) {
          const p = prog;
          prog = Math.min(1, prog + d / 7.2);
          for (const [i, t] of [0.3, 0.62, 0.94].entries()) if (p < t && prog >= t) {
            snd.cut("dull", { len: 0.22, vol: 1, rate: 0.5 });
            snd.cut("clack", { len: 0.35, vol: 0.8, rate: 0.55 });
            api.bump(0.35 + i * 0.1);
          }
          if (prog >= 1) {
            open = 1e-3;
            crank = null;
            auto = false;
            goal = A;
            w = 0;
            snd.stop();
            snd.cut("clang", { len: 0.24, vol: 0.9, rate: 0.5 });
            snd.cut("clack", { at: 0.1, len: 0.38, vol: 0.9, rate: 0.42 });
            api.bump(0.9);
            api.finish();
          }
        }
      } else {
        snd.stop("grind");
      }
      if (!ready && prog > 0) {
        prog = Math.max(0, prog - dt * 2.2);
        live = true;
      }
      if (open && open < 1) {
        const o = open;
        open = Math.min(1, open + dt / 1.7);
        live = true;
        if (o < 0.12 && open >= 0.12) snd.cut("grind", { from: 1, len: 1.1, vol: 0.8, rate: 0.6, low: 3e3 });
      }
      for (const i in pop) {
        pop[i] -= dt * 4;
        live = true;
        if (pop[i] <= 0) delete pop[i];
      }
      if (no) {
        no = Math.max(0, no - dt * 3);
        live = true;
      }
      if (back) {
        back = Math.max(0, back - dt * 3.4);
        live = true;
      }
      if (bad) {
        bad = Math.max(0, bad - dt * 1.3);
        live = true;
      }
      if (glow) {
        live = true;
        if (performance.now() - glow.t > 3200) glow = null;
      }
      return live || ready && !api.over;
    },
    async play([i, k]) {
      held = { k, from: -1, x: TX[k], y: TY, px: TX[k], py: TY - 20 };
      const [u, v] = api.st.pegs[i];
      held.x = u + OX;
      held.y = v + OY + LIFT;
      api.wake();
      const t = performance.now();
      while (held && Math.hypot(held.px - u - OX, held.py - v - OY) > 2 && performance.now() - t < 2500) await new Promise((q) => setTimeout(q, 16));
      if (!held) return;
      held = null;
      placed(apply(api.st, api.s, [i, k]), i);
      await new Promise((q) => setTimeout(q, 360));
    },
    async finale() {
      if (!ready) return;
      auto = true;
      api.wake();
      while (auto && ready) await new Promise((q) => setTimeout(q, 30));
    },
    glow(m) {
      glow = { m, t: performance.now() };
    },
    get state() {
      return { A, prog, open, ready, jam: run(api.st, api.s).jam };
    },
    draw(g, now) {
      const st = api.st, s = held && held.from >= 0 ? apply(st, api.s, [held.from, -1]) : api.s, left2 = left(st, s);
      if (open) {
        const z = 2.4, e = open < 1 ? 1 - (1 - open) ** 2.4 : 1, th = e * 1.24, co = Math.cos(th), si = Math.sin(th);
        if (!snap) {
          snap = document.createElement("canvas");
          snap.width = BW2 * z;
          snap.height = BH2 * z;
          const c = snap.getContext("2d");
          c.scale(z, z);
          door(c, st, api.night);
          faces(c, s, now, false);
        }
        inside(g, api.idx, now / 1e3);
        g.save();
        const sh = g.createLinearGradient(OX, 0, OX + BW2 * co + 90, 0);
        sh.addColorStop(0, `rgba(0,0,0,${0.65 * co + 0.2})`);
        sh.addColorStop(1, "rgba(0,0,0,0)");
        g.fillStyle = sh;
        rr(g, OX, OY, BW2, BH2, 13);
        g.fill();
        const N = 60, dx = BW2 / N;
        for (let i = 0; i < N; i++) {
          const x = i * dx, k2 = 1 + si * 0.11 * (x + dx) / BW2, h = BH2 * k2;
          g.drawImage(snap, x * z, 0, dx * z, BH2 * z, OX + x * co * (1 + si * 0.1), OY - (h - BH2) / 2, dx * co * (1 + si * 0.1) + 0.8, h);
        }
        const X = OX + BW2 * co * (1 + si * 0.1), k = 1 + si * 0.11, H = BH2 * k;
        g.fillStyle = `rgba(0,0,0,${0.38 * si})`;
        g.beginPath();
        g.moveTo(OX, OY);
        g.lineTo(X, OY - (H - BH2) / 2);
        g.lineTo(X, OY + (H + BH2) / 2);
        g.lineTo(OX, OY + BH2);
        g.fill();
        const im = art[api.night ? "door_night" : "door_day"], ew = 17 * si, ey = OY - (H - BH2) / 2;
        g.drawImage(im, 60, 80, 90, im.height - 160, X, ey, ew, H);
        const ed = g.createLinearGradient(X, 0, X + ew, 0);
        ed.addColorStop(0, "rgba(255,240,215,.45)");
        ed.addColorStop(0.25, "rgba(255,240,215,.10)");
        ed.addColorStop(1, "rgba(0,0,0,.62)");
        g.fillStyle = ed;
        g.fillRect(X, ey, ew, H);
        g.restore();
      } else {
        g.save();
        g.translate(OX, OY);
        if (held) {
          const i = near(held.x, held.y - LIFT);
          if (i >= 0) {
            const ok = fits(st, s, i, held.k), [u, v] = st.pegs[i], me = { x: u, y: v, r: R[held.k] };
            held.touch = ok ? run(st, s).g.filter((a) => mesh(a, me)).map((a) => {
              const f = Math.atan2(a.y - v, a.x - u);
              return [u + Math.cos(f) * me.r, v + Math.sin(f) * me.r, a.dir];
            }) : [];
            g.fillStyle = ok ? "rgba(130,240,170,.22)" : "rgba(255,90,70,.28)";
            g.strokeStyle = ok ? "#8dfab6" : "#ff7a66";
            g.lineWidth = 2.5;
            g.beginPath();
            g.arc(u, v, me.r + 3, 0, 7);
            g.fill();
            g.stroke();
          } else held.touch = [];
        }
        faces(g, s, now, true);
        g.restore();
      }
      for (const [j, y] of BOLTS.entries()) for (const e of [0, 1]) {
        const q = open ? 1 : clamp((prog - [0, 0.32, 0.64][j]) / 0.3, 0, 1), d = q * 23;
        if (open > 0.03) continue;
        const x = e ? OX + BW2 - 18 + 0 : OX - 10;
        const m = e ? -d : d;
        g.save();
        g.fillStyle = "rgba(0,0,0,.42)";
        rr(g, x + m, OY + y - 6, 28, 19, 4);
        g.fill();
        if (e) {
          g.translate(x + m + 28, OY + y - 9);
          g.scale(-1, 1);
          put(g, "bolt", 28, 18, 0, 0);
        } else put(g, "bolt", 28, 18, x + m, OY + y - 9);
        g.restore();
      }
      TX.forEach((x, k) => {
        const c = left2[k], q = noAt === "k" + k ? Math.sin(now / 16) * no * 4 : 0;
        g.save();
        g.translate(x + q, TY);
        if (c > 0) {
          for (let i = Math.min(c, 3) - 1; i >= 0; i--) {
            g.save();
            g.translate(i * 3, -i * 3 + 1);
            gear(g, k);
            g.restore();
          }
        }
        g.fillStyle = c ? "#fff3d8" : "#a28a72";
        g.strokeStyle = "#2b1507";
        g.lineWidth = 2;
        const bx = R[k] * 0.72 + 6, by = R[k] * 0.55 + 8;
        g.beginPath();
        g.arc(bx, by, 14, 0, 7);
        g.fill();
        g.stroke();
        g.fillStyle = "#2b1507";
        g.font = '700 17px T,"Geeza Pro",Tahoma,sans-serif';
        g.textAlign = "center";
        g.textBaseline = "middle";
        g.fillText(String(c), bx, by + 1);
        g.restore();
      });
      if (fly) {
        const e = 1 - (1 - fly.t) ** 3;
        g.save();
        g.translate(fly.x + (TX[fly.k] - fly.x) * e, fly.y + (TY - fly.y) * e);
        gear(g, fly.k);
        g.restore();
      }
      if (held) {
        g.save();
        cast(g, "gear_" + SIZES[held.k], held.px + 9, held.py + 19, (held.px + held.py) * 6e-3);
        g.translate(held.px, held.py);
        g.rotate((held.px + held.py) * 6e-3);
        g.scale(1.06, 1.06);
        g.globalAlpha = held.touch?.length ? 0.82 : 1;
        gear(g, held.k);
        g.restore();
        for (const [x, y, d] of held.touch || []) {
          g.fillStyle = d ? "#ffd84d" : "#ffffff";
          g.strokeStyle = "#1b2a33";
          g.lineWidth = 2;
          g.beginPath();
          g.arc(OX + x, OY + y, 7, 0, 7);
          g.fill();
          g.stroke();
        }
      }
      if (glow) {
        const [i, k, off] = glow.m, e = (now - glow.t) / 900 % 1, [u, v] = st.pegs[i];
        g.strokeStyle = off ? "#ff7a66" : "#ffd84d";
        g.lineWidth = 4;
        g.setLineDash([9, 7]);
        g.beginPath();
        g.arc(u + OX, v + OY, R[k] + 2 + Math.sin(e * 6.283) * 2, 0, 7);
        g.stroke();
        if (!off) {
          g.beginPath();
          g.arc(TX[k], TY, R[k] + 9, 0, 7);
          g.stroke();
        }
        g.setLineDash([]);
      }
    }
  };
}
var BW2, BH2, OX, OY, TY, TX, LIFT, BOLTS, HAND, SIZES, NAMES, art, wait, get, load, put, memo, sheet, shade, cast, shine, gear, arrow, FEET, look_modern_default;
var init_look_modern = __esm({
  "../../../tmp/mind-release/games/gears/look-modern.js"() {
    init_rules();
    ({ BW: BW2, BH: BH2 } = rules_exports);
    OX = 20;
    OY = 128;
    TY = OY + BH2 + 76;
    TX = [76, 193, 328];
    LIFT = 34;
    BOLTS = [92, 255, 418];
    HAND = 46;
    SIZES = ["small", "medium", "large"];
    NAMES = [...SIZES.flatMap((s) => ["gear_" + s, "bolted_" + s, "plate_" + s]), "gear_crank", "lock_off", "lock_on", "handle", "peg", "bolt", "inside", "treasure_1", "treasure_2", "treasure_3", "treasure_4", "treasure_5"];
    art = {};
    wait = {};
    get = (n) => wait[n] ||= new Promise((ok, no) => {
      const i = new Image();
      i.onload = () => {
        art[n] = i;
        ok();
      };
      i.onerror = () => {
        delete wait[n];
        no(Error(n));
      };
      i.src = `art/${n}.webp`;
    });
    load = (night) => Promise.all([...NAMES, ...night ? ["safe_night", "door_night"] : ["safe_day", "door_day"]].map(get));
    put = (g, n, w, h = w, x = -w / 2, y = -h / 2) => g.drawImage(art[n], x, y, w, h);
    memo = {};
    sheet = (k, w, h, f) => memo[k] ||= (() => {
      const c = document.createElement("canvas"), z = 1.5;
      c.width = Math.ceil(w * z);
      c.height = Math.ceil(h * z);
      c.w = w;
      c.h = h;
      const g = c.getContext("2d");
      g.scale(z, z);
      g.translate(w / 2, h / 2);
      f(g);
      return c;
    })();
    shade = (n) => {
      const w = art[n].width / 3 + 16, h = art[n].height / 3 + 16;
      return sheet("s" + n, w, h, (g) => {
        const m = document.createElement("canvas");
        m.width = art[n].width;
        m.height = art[n].height;
        const q = m.getContext("2d");
        q.drawImage(art[n], 0, 0);
        q.globalCompositeOperation = "source-in";
        q.fillStyle = "#05070a";
        q.fillRect(0, 0, m.width, m.height);
        g.globalAlpha = 0.085;
        for (let i = 0; i < 18; i++) {
          const a = i / 18 * 6.283, r = i % 3 * 1.5;
          g.drawImage(m, -w / 2 + 8 + Math.cos(a) * r, -h / 2 + 8 + Math.sin(a) * r, w - 16, h - 16);
        }
      });
    };
    cast = (g, n, x, y, a) => {
      const { w, h } = shade(n), c = shade(n);
      g.save();
      g.translate(x, y);
      g.rotate(a);
      g.drawImage(c, -w / 2, -h / 2, w, h);
      g.restore();
    };
    shine = (g, r, k = 1) => {
      const c = sheet("g" + r, r * 2 + 4, r * 2 + 4, (q) => {
        q.beginPath();
        q.arc(0, 0, r, 0, 7);
        q.clip();
        if (q.createConicGradient) {
          const z = q.createConicGradient(-0.9, 0, 0);
          for (const [t, v] of [[0, 0.34], [0.1, 0.05], [0.25, -0.16], [0.4, 0.03], [0.5, 0.24], [0.6, 0.02], [0.75, -0.2], [0.9, 0.04], [1, 0.34]]) z.addColorStop(t, v > 0 ? `rgba(255,250,235,${v})` : `rgba(8,10,16,${-v})`);
          q.fillStyle = z;
          q.fillRect(-r, -r, r * 2, r * 2);
        }
        const l = q.createLinearGradient(0, -r, 0, r);
        l.addColorStop(0, "rgba(255,252,240,.20)");
        l.addColorStop(0.5, "rgba(255,255,255,0)");
        l.addColorStop(1, "rgba(0,0,0,.26)");
        q.fillStyle = l;
        q.fillRect(-r, -r, r * 2, r * 2);
      }), w = c.w;
      g.save();
      g.globalAlpha *= k;
      g.drawImage(c, -w / 2, -w / 2, w, w);
      g.restore();
    };
    gear = (g, k) => {
      cast(g, "gear_" + SIZES[k], 2, 5, 0);
      put(g, "gear_" + SIZES[k], (R[k] + 7) * 2);
      shine(g, R[k] - 5);
    };
    arrow = (g, r, dir, c, w = 5) => {
      g.strokeStyle = g.fillStyle = c;
      g.lineWidth = w;
      g.lineCap = "butt";
      const a = dir > 0 ? -2.5 : -0.64, b = dir > 0 ? -0.64 : -2.5;
      g.beginPath();
      g.arc(0, 0, r, a, b, dir < 0);
      g.stroke();
      const x = Math.cos(b) * r, y = Math.sin(b) * r, t = b + dir * Math.PI / 2 + dir * 0.18, n = w * 1.9;
      g.beginPath();
      g.moveTo(x + Math.cos(t) * n * 1.25, y + Math.sin(t) * n * 1.25);
      g.lineTo(x + Math.cos(t + 1.9) * n, y + Math.sin(t + 1.9) * n);
      g.lineTo(x + Math.cos(t - 1.9) * n, y + Math.sin(t - 1.9) * n);
      g.fill();
    };
    FEET = [320, 320, 320, 310, 320];
    look_modern_default = { rev: 2, sounds: ["grind", "click", "clack", "clang", "dull"], load, color: { day: "#cbbd9c", night: "#202a3c" }, top: 112, bottom: TY + 62, wait: 2100, manual: true, scene, make };
  }
});

// ../../../tmp/mind-release/games/gears/main.js
init_rules();
import { start } from "../../engines/lab/1/kit.js";

// ../../../tmp/mind-release/games/gears/stages.js
var stages_default = [
  { "par": 8, "fixed": [[101, 458], [315.06, 239.23], [97.29, 54.79]], "bolt": [], "pegs": [[303.07, 360.24], [235.19, 443.27], [49.29, 105.75], [90.01, 344.76], [131.8, 296.29], [125.8, 261.03], [281.87, 314.21], [227.39, 367.21], [44.87, 443.39], [78.15, 281.87], [71.68, 165.7], [48.28, 225.27], [233.1, 241.78], [158.71, 399.75]], "stock": [3, 3, 2], "want": [1, -1], "sol": [[13, 2], [3, 1], [7, 0], [9, 0], [6, 2], [11, 1], [10, 0], [2, 1]] },
  { "par": 9, "fixed": [[199, 458], [243.05, 45.43], [298.4, 290.36]], "bolt": [], "pegs": [[136.09, 472.24], [57.51, 277.02], [244.86, 221.55], [195.87, 294.65], [133.95, 232.13], [282.16, 88.26], [255.06, 146.24], [119.9, 339.07], [250.23, 364.42], [341.41, 329.28], [329.28, 392.12], [148.56, 409.46], [183.56, 345.64], [261.93, 427.34], [339.16, 59.15]], "stock": [2, 6, 1], "want": [-1, 1], "sol": [[11, 1], [13, 1], [7, 1], [10, 1], [3, 2], [9, 0], [2, 1], [6, 1], [5, 0]] },
  { "par": 9, "fixed": [[182, 458], [223.86, 83.74], [302.73, 259.35]], "bolt": [[311.71, 395.7, 1]], "pegs": [[269.66, 130.08], [238.77, 417.05], [302.85, 61.71], [217.3, 356.76], [281.39, 326.02], [209.99, 273.59], [245.04, 253.41], [159.13, 330.07], [126.24, 145.8], [294.36, 457.31], [93.04, 367.59], [344.73, 141.92], [124.21, 453.02], [204.65, 185.76], [280.49, 180.94], [122.06, 216.14]], "stock": [3, 4, 2], "want": [-1, 1], "sol": [[1, 1], [3, 0], [4, 1], [7, 1], [5, 1], [13, 2], [14, 0], [0, 0], [2, 2]] },
  { "par": 9, "fixed": [[139, 458], [296.78, 86.54], [210.63, 469.01]], "bolt": [[93.1, 114.56, 2]], "pegs": [[317.27, 396.94], [227.25, 314.23], [168.52, 123.93], [228.3, 101.07], [300.59, 156.44], [108.88, 306.11], [247.03, 367.91], [58.59, 363.1], [172.58, 383.19], [266.52, 453.51], [187.75, 196.93], [119.76, 230.89], [87.22, 190.33], [81.48, 465.48], [38.47, 61.72], [241.13, 416.02]], "stock": [5, 1, 3], "want": [1, -1], "sol": [[8, 2], [5, 2], [6, 0], [11, 0], [0, 2], [12, 0], [9, 0], [2, 0], [3, 1]] },
  { "par": 10, "fixed": [[136, 458], [340.22, 398.85], [275.41, 52.81]], "bolt": [[115.2, 320.79, 0], [82.92, 216.47, 2]], "pegs": [[117.36, 403.08], [285.05, 286.21], [68.2, 465.11], [222.64, 300.4], [43.48, 295.65], [160.67, 370.14], [149.3, 84.6], [205.42, 53.83], [157.99, 148], [332.38, 329.29], [153.27, 269.34], [134.17, 34.85], [91.7, 64.86], [259.06, 241.17], [332.69, 43.7], [87.78, 391.67], [84.82, 128.49], [97.18, 101.24]], "stock": [5, 5, 1], "want": [-1, 1], "sol": [[15, 2], [10, 1], [3, 1], [16, 1], [1, 0], [12, 0], [9, 1], [11, 0], [6, 0], [7, 1]] },
  { "par": 10, "fixed": [[327, 458], [276.63, 54], [346.88, 264.86]], "bolt": [[176.63, 248.72, 2], [113.74, 420.92, 1]], "pegs": [[232.93, 404.44], [181.74, 454.87], [245.06, 321.96], [95.08, 182.98], [242, 173.05], [99.34, 95.08], [123.55, 333.47], [257.23, 463.65], [277.88, 390.51], [287.31, 315.1], [37.76, 422.56], [350.85, 322.73], [196.57, 71.7], [72.53, 469.89], [158.57, 174.9], [251.45, 235.38], [54.78, 170.96]], "stock": [2, 5, 4], "want": [1, -1], "sol": [[7, 1], [1, 1], [8, 1], [9, 1], [6, 2], [11, 0], [14, 0], [3, 1], [5, 2], [12, 2]] },
  { "par": 10, "fixed": [[108, 458], [75.86, 39.56], [193.99, 192.86], [259.46, 453.42]], "bolt": [], "pegs": [[273.75, 173.84], [203.15, 439.5], [163.87, 473.57], [130.06, 391.57], [48.25, 197.04], [147.26, 415.31], [208.28, 261.39], [311.21, 427.22], [52.45, 474.69], [33.34, 259.28], [201.06, 364.44], [75.6, 322.44], [140.18, 282.38], [44.98, 405.54], [242.36, 315.55], [91.05, 120.15], [119.95, 171.85]], "stock": [4, 4, 2], "want": [1, -1, -1], "sol": [[2, 0], [3, 1], [1, 0], [10, 1], [11, 2], [14, 0], [9, 0], [6, 1], [4, 1], [15, 2]] },
  { "par": 11, "fixed": [[316, 458], [328.31, 344.91], [144.03, 97.84], [100.4, 227.35]], "bolt": [], "pegs": [[142.2, 170.69], [181.04, 157.26], [249.09, 240.79], [338.1, 404.37], [53.06, 278.91], [172.94, 378.12], [258.23, 399.81], [298.34, 281.65], [58.41, 171.34], [106.99, 343.02], [198.18, 353.22], [176, 431.15], [157.54, 303.78], [214.01, 96.45], [94.69, 397.49], [185.55, 233.12], [42.69, 342.07], [220.65, 293.09]], "stock": [3, 6, 2], "want": [-1, 1, 1], "sol": [[6, 2], [10, 0], [11, 1], [12, 1], [14, 2], [15, 1], [16, 0], [1, 1], [2, 0], [4, 1], [7, 1]] },
  { "par": 11, "fixed": [[262, 458], [108.74, 45.42], [57.38, 439.33], [84.19, 310.5]], "bolt": [[224.89, 151.43, 2]], "pegs": [[84.05, 165.19], [129.88, 401.01], [265.43, 388.08], [68.94, 103], [185.56, 243.5], [306.23, 323.97], [327.56, 238.59], [192.19, 463.15], [210.75, 354.82], [135.38, 283.23], [158.59, 355.6], [324.06, 138.65], [174.18, 317.86], [123.21, 203.82], [247.45, 338.03], [143.41, 118.17], [246.03, 302.24], [316.77, 50.95]], "stock": [3, 5, 4], "want": [1, -1, -1], "sol": [[2, 1], [7, 1], [5, 1], [8, 0], [1, 2], [6, 2], [12, 0], [11, 2], [9, 0], [15, 1], [3, 1]] },
  { "par": 11, "fixed": [[291, 458], [134.33, 437.74], [53.66, 466.48], [107.13, 51.98]], "bolt": [[314.02, 256.85, 1]], "pegs": [[345.02, 437.78], [112.55, 287.95], [319.06, 332.69], [277.28, 327.81], [233.32, 451.88], [62.14, 344.83], [162.19, 70.22], [188.55, 243.59], [81.81, 104.16], [183.86, 467.92], [115.19, 199.99], [254.73, 280.95], [54.38, 261.25], [191.53, 397.39], [59.55, 408.78], [270.43, 391.09], [139.55, 358.99], [180.9, 143.88], [254.43, 209.68]], "stock": [5, 5, 2], "want": [-1, -1, 1], "sol": [[4, 0], [15, 1], [9, 0], [2, 1], [11, 0], [7, 2], [1, 1], [17, 2], [5, 1], [6, 0], [14, 0]] },
  { "par": 12, "fixed": [[171, 458], [132.87, 67.11], [297.88, 198.91], [293.32, 330.66]], "bolt": [[146.54, 281.07, 0], [136.74, 170.7, 0]], "pegs": [[258.49, 85.25], [36.31, 39.18], [212.66, 174.13], [309.05, 141.99], [75.04, 62.67], [110.78, 318.82], [333.09, 245], [123.46, 369.25], [274.39, 275.84], [110.86, 125.59], [210.54, 280.22], [106.44, 430.94], [58.35, 111.92], [48.42, 247.08], [182.42, 401.13], [43.6, 473.69], [109.73, 228.72], [55.15, 175.84], [69.97, 378.35]], "stock": [7, 4, 2], "want": [-1, 1, -1], "sol": [[11, 1], [7, 0], [5, 0], [10, 1], [16, 1], [8, 0], [17, 1], [2, 2], [12, 0], [0, 2], [4, 0], [3, 0]] },
  { "par": 12, "fixed": [[213, 458], [175.42, 43.83], [326.8, 150], [342.68, 307.88]], "bolt": [[295.61, 74.17, 2], [221.71, 91.93, 0]], "pegs": [[182.92, 126.56], [236.48, 311.18], [59.22, 280.85], [185.27, 407.59], [259.1, 389.59], [321.31, 374.54], [282.44, 449.18], [137.5, 426], [253.52, 237.11], [49.27, 473.06], [190.69, 355.89], [115.88, 152.03], [128.33, 312.46], [89.89, 366.76], [219.64, 155.9], [69.49, 103.33], [191.03, 226.31], [127.81, 76.97], [106.84, 239.56]], "stock": [3, 6, 4], "want": [-1, 1, 1], "sol": [[6, 1], [7, 2], [4, 0], [10, 1], [5, 1], [1, 0], [12, 1], [8, 2], [18, 1], [14, 1], [11, 2], [17, 0]] },
  { "par": 12, "fixed": [[81, 458], [278.61, 159.6], [350.07, 227.01], [247.01, 64.38]], "bolt": [[75.9, 109.54, 1], [250.97, 266.89, 1], [107.05, 294.92, 2]], "pegs": [[191.11, 48.93], [219.75, 211.02], [203.19, 408.71], [166.66, 342.07], [315.89, 355.56], [323.44, 34.67], [89.06, 196.55], [42.8, 218.29], [195.49, 298.8], [220.61, 159.03], [264.56, 363.89], [129.08, 425.56], [175.93, 250.62], [165.56, 394.06], [340.03, 296.29], [38.8, 328.35], [127.27, 53.53], [137.55, 92.34], [99.77, 168.92], [161.4, 472.2]], "stock": [9, 2, 3], "want": [1, 1, -1], "sol": [[11, 0], [2, 2], [3, 0], [10, 0], [8, 0], [4, 0], [6, 2], [14, 1], [1, 0], [16, 1], [9, 0], [0, 0]] },
  { "par": 13, "fixed": [[154, 458], [53.15, 97.64], [169.28, 44.61], [216.74, 310.91]], "bolt": [[227.69, 389.53, 1], [283.83, 159.98, 2], [278.47, 428.48, 0]], "pegs": [[198.18, 94.89], [239.12, 49.36], [94.67, 420.86], [164.72, 401], [298.94, 258.83], [148.15, 254.06], [67.89, 217.97], [129.52, 127.48], [46.98, 378.17], [107.6, 358.18], [264.58, 233.5], [43, 326.33], [295.71, 288.81], [88.5, 301.15], [321.61, 67.39], [225.05, 111.8], [198.62, 181.97], [343.1, 348.23], [340.36, 412.17]], "stock": [7, 4, 4], "want": [1, 1, -1], "sol": [[2, 1], [3, 0], [8, 0], [11, 0], [13, 0], [18, 1], [5, 2], [17, 0], [16, 1], [12, 2], [7, 2], [15, 0], [1, 1]] },
  { "par": 13, "fixed": [[229, 458], [217.71, 80.67], [53.51, 56.98], [328.53, 300.88]], "bolt": [[94.79, 184.8, 0], [162.1, 338.26, 2], [191.39, 255.28, 1]], "pegs": [[114.78, 111.47], [166.67, 426.14], [285.32, 151.06], [275.64, 77.83], [87.79, 236.33], [337.55, 90.64], [46.63, 407.28], [305.3, 399.39], [216.63, 183.6], [220.27, 391.17], [314.96, 43.8], [66.4, 309.25], [346.5, 217.43], [295.23, 348.37], [187.29, 134.23], [348.59, 141.45], [126.02, 262.12], [286.08, 447.7]], "stock": [9, 3, 3], "want": [1, -1, 1], "sol": [[1, 1], [17, 0], [7, 0], [11, 2], [13, 0], [8, 1], [4, 0], [2, 1], [15, 0], [0, 2], [5, 0], [10, 0], [3, 0]] }
];

// ../../../tmp/mind-release/games/gears/text.js
var text_default = {
  won: "انفتحت الخزنة",
  help: "صل التروس حتى يدور كل قفل باتجاه سهمه",
  unit: "النقلات",
  jam: "تعارض: ترس يُدفع في اتجاهين",
  turn: "أدر المقبض لتفتح الخزنة",
  nailed: "هذا الترس مثبّت بالمسامير",
  tight: "لا يتسع هذا المحور لهذا الحجم"
};

// ../../../tmp/mind-release/games/gears/main.js
start({ rules: rules_exports, stages: stages_default, text: text_default, look: () => Promise.resolve().then(() => (init_look_modern(), look_modern_exports)) });
