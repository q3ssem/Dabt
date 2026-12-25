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

// games/manor/rules.js
var rules_exports = {};
__export(rules_exports, {
  DX: () => DX,
  DY: () => DY,
  apply: () => apply,
  fresh: () => fresh,
  key: () => key,
  moves: () => moves,
  path: () => path,
  reach: () => reach,
  side: () => side,
  slot: () => slot,
  won: () => won
});
function reach(st, s, from = s.d) {
  const o = /* @__PURE__ */ new Map([[from, null]]);
  for (const a of o.keys()) {
    const p = slot(s, a);
    for (let d = 0; d < 4; d++) {
      const q = side(st, p, d), b = q < 0 ? -1 : s.r[q];
      if (b >= 0 && !o.has(b) && st.doors[a] >> d & 1 && st.doors[b] >> (d + 2) % 4 & 1) o.set(b, a);
    }
  }
  return o;
}
function apply(st, s, [kind, a, d]) {
  if (kind) {
    const o = reach(st, s);
    return o.has(a) && (a !== s.d || !s.k && o.has(st.key)) ? { r: s.r, d: a, k: s.k || o.has(st.key) } : null;
  }
  const p = slot(s, a), q = side(st, p, d);
  if (q < 0 || s.r[q] !== -1 || st.bolt?.includes(a)) return null;
  const r = s.r.slice();
  r[q] = a;
  r[p] = -1;
  return { r, d: s.d, k: s.k };
}
var DX, DY, side, fresh, slot, path, moves, won, key;
var init_rules = __esm({
  "games/manor/rules.js"() {
    DX = [0, 1, 0, -1];
    DY = [-1, 0, 1, 0];
    side = (st, p, d) => {
      const x = p % st.w + DX[d], y = (p / st.w | 0) + DY[d];
      return x < 0 || y < 0 || x >= st.w || y >= st.h ? -1 : y * st.w + x;
    };
    fresh = (st) => ({ r: st.at.slice(), d: st.who, k: st.key === void 0 || st.key === st.who });
    slot = (s, room) => s.r.indexOf(room);
    path = (st, s, a, b) => {
      const o = reach(st, s, a), p = [b];
      while (o.get(p[0]) !== null) p.unshift(o.get(p[0]));
      return p;
    };
    moves = (st, s) => {
      const o = [];
      s.r.forEach((a, p) => {
        if (a !== -1) return;
        for (let d = 0; d < 4; d++) {
          const q = side(st, p, d);
          if (q < 0 || s.r[q] < 0) continue;
          const m = [0, s.r[q], (d + 2) % 4], n = apply(st, s, m);
          if (n) o.push({ m, s: n });
        }
      });
      const near = reach(st, s);
      for (const b of near.keys()) if (b !== s.d || !s.k && near.has(st.key)) {
        const m = [1, b];
        o.push({ m, s: apply(st, s, m) });
      }
      return o;
    };
    won = (st, s) => s.k && s.r[st.exit] === s.d && !!(st.doors[s.d] & 4);
    key = (s) => s.r.join() + "|" + s.d + (s.k ? "k" : "");
  }
});

// games/manor/pieces.js
var pieces_default;
var init_pieces = __esm({
  "games/manor/pieces.js"() {
    pieces_default = { "room_01": [0, 0, 378, 399], "room_02": [382, 0, 378, 399], "room_03": [764, 0, 378, 399], "room_04": [1146, 0, 378, 399], "room_05": [1528, 0, 378, 399], "room_06": [0, 403, 378, 399], "room_07": [382, 403, 378, 399], "room_08": [764, 403, 378, 399], "room_09": [1146, 403, 378, 399], "room_10": [1528, 403, 378, 399], "room_11": [0, 806, 378, 399], "frame_bolt": [382, 806, 354, 318], "frame_wood": [740, 806, 354, 318], "hatch_up": [1098, 806, 120, 294], "cellar": [1222, 806, 228, 228], "man_climb1": [1454, 806, 156, 204], "man_climb2": [1614, 806, 156, 204], "man_climb3": [1774, 806, 156, 204], "man_climb4": [0, 1209, 156, 204], "man_stand": [160, 1209, 156, 204], "man_walk1": [320, 1209, 156, 204], "man_walk2": [480, 1209, 156, 204], "man_walk3": [640, 1209, 156, 204], "man_walk4": [800, 1209, 156, 204], "man_walk5": [960, 1209, 156, 204], "man_walk6": [1120, 1209, 156, 204], "door_left": [1280, 1209, 48, 180], "key": [1332, 1209, 132, 78], "hatch_down": [1468, 1209, 120, 60] };
  }
});

// games/manor/look-modern.js
var look_modern_exports = {};
__export(look_modern_exports, {
  default: () => look_modern_default
});
import { rr, clamp } from "../../engines/lab/2/kit.js";
import { art, loader, put, at as img, cast, backdrop } from "../../engines/lab/2/art.js";
function scene(g, B, api) {
  const nt = api.night, st = api.st, b = { x: inX(B.x), y: inY(B.y), w: B.w / Z, h: B.h / Z };
  const HB = 660;
  Y0 = HB - st.h * RH;
  backdrop(g, "bg" + DN(nt), B);
  g.save();
  zoom(g);
  g.fillStyle = "rgba(20,14,8,.30)";
  g.beginPath();
  g.ellipse(215, HB + 34, 190, 7, 0, 0, 7);
  g.fill();
  g.drawImage(art[`house${st.h}` + DN(nt)], 215 - 215 / Z, HB - 642 / Z, 430 / Z, 682 / Z);
  const [ex] = at(st, st.exit), x = ex + LAD;
  const G = g.createRadialGradient(x, HB + 34, 2, x, HB + 34, 62);
  G.addColorStop(0, "rgba(255,190,80,.6)");
  G.addColorStop(1, "rgba(255,170,60,0)");
  g.fillStyle = G;
  g.fillRect(x - 62, HB - 1, 124, 96);
  img(g, "cellar", x, HB + 5, { ax: 38, ay: 0 });
  g.restore();
}
function pic(st, i, nt, id) {
  const key2 = [id, i, nt].join();
  if (pics[key2]) return pics[key2];
  if (Object.keys(pics).length > 40) pics = {};
  const c = document.createElement("canvas"), k = 3.5;
  c.width = RW * k;
  c.height = RH * k;
  const g = c.getContext("2d");
  g.scale(k, k);
  const d = st.doors[i];
  g.drawImage(art[`room_${String(1 + (i + id * 3) % 11).padStart(2, "0")}`], 5, 5, RW - 10, RH - 10);
  if (nt) {
    g.fillStyle = "rgba(24,18,58,.16)";
    g.fillRect(5, 5, RW - 10, RH - 10);
  }
  if (st.bolt?.includes(i)) for (const [a, h, y, v] of [[0, 90, 0, 30], [90, 138, 30, RH - 60], [228, 90, RH - 30, 30]]) g.drawImage(art.frame_bolt, 0, a, 354, h, 0, y, RW, v);
  else {
    const f = art.frame_wood, e = 24, t = 5.4;
    for (const [a, b, w, h, x, y, u, v] of [[0, 0, 354, e, 0, 0, RW, t], [0, 318 - e, 354, e, 0, RH - t, RW, t], [0, e, e, 318 - 2 * e, 0, t, t, RH - 2 * t], [354 - e, e, e, 318 - 2 * e, RW - t, t, t, RH - 2 * t]]) g.drawImage(f, a, b, w, h, x, y, u, v);
  }
  if (d & 8) img(g, "door_left", 0, FLOOR, { s: 1.15, ax: 0, ay: 54 });
  if (d & 2) img(g, "door_left", RW, FLOOR, { s: -1.15, sy: 1.15, ax: 0, ay: 54 });
  if (d & 4) img(g, "hatch_down", LAD, FLOOR, { s: 1, sy: 0.86, ax: 20, ay: 2 });
  if (d & 1) {
    cast(g, "hatch_up", LAD + 2, FLOOR + 2, { ax: 20, ay: 90, a: 0.45 });
    img(g, "hatch_up", LAD, FLOOR, { s: 1, sy: 1.2, ax: 20, ay: 90 });
  }
  return pics[key2] = c;
}
function man(g, x, y, sw, dir, climb, tilt = 0) {
  const n = climb ? "man_climb" + (1 + Math.floor(sw * 0.9) % 4) : sw ? "man_walk" + (1 + Math.floor(sw * 1.35) % 6) : "man_stand";
  g.save();
  g.translate(x, y);
  g.rotate(tilt);
  g.scale(dir * 1.24, 1.24);
  cast(g, n, 2, 1, { ax: 26, ay: 64, a: 0.4 });
  g.shadowColor = "rgba(255,238,184,1)";
  g.shadowBlur = 9;
  put(g, n, 26, 64);
  put(g, n, 26, 64);
  g.shadowBlur = 0;
  put(g, n, 26, 64);
  g.restore();
}
function make(api) {
  const { snd } = api;
  let hold = null, sl = null, walk = null, glow = null, foot = 0, dir = 1, out = 0, no = 0, sway = 0, sw = 0, push = null;
  const gaps = (room) => {
    const p = slot(api.s, room);
    return api.st.bolt?.includes(room) ? [] : [0, 1, 2, 3].filter((d) => {
      const q = side(api.st, p, d);
      return q >= 0 && api.s.r[q] === -1;
    });
  }, stand = (room) => {
    const [x, y] = at(api.st, slot(api.s, room));
    return [x + STAND, y + FLOOR];
  };
  const route = (b) => {
    const st = api.st, s = api.s, o = reach(st, s);
    if (!o.has(b)) return null;
    let p;
    if (!s.k && st.key !== void 0 && o.has(st.key)) p = [...path(st, s, s.d, st.key), ...path(st, s, st.key, b).slice(1)];
    else p = path(st, s, s.d, b);
    const w = [stand(p[0])];
    for (let i = 1; i < p.length; i++) {
      const A = stand(p[i - 1]), B = stand(p[i]);
      if (Math.abs(A[1] - B[1]) > 5) w.push([A[0] - STAND + LAD, A[1]], [B[0] - STAND + LAD, B[1]]);
      w.push(B);
    }
    return w;
  };
  const slideEnd = () => {
    const m = sl, hit = clamp(Math.abs(m.v) / 1.9, 0.25, 1);
    sl = null;
    snd.stop();
    if (m.f > 0.5) {
      api.commit(apply(api.st, api.s, [0, m.room, m.d]), null);
      snd.cut("hit", { len: 0.45, vol: 0.35 + 0.5 * hit, rate: 0.7 });
      snd.cut("clack", { len: 0.3, vol: 0.5, rate: 0.55 });
      api.bump(0.2 + 0.28 * hit);
      if (m.room === api.s.d) sw += (m.d % 2 ? -DX[m.d] : 0.4) * 5 * hit;
      if (hold && hold.room === m.room) {
        hold.sx += DX[m.d] * RW;
        hold.sy += DY[m.d] * RH;
        hold.g = gaps(m.room);
        hold.told = false;
      }
      const [x, y] = at(api.st, slot(api.s, m.room));
      api.puff(outX(x + 20), outY(y + RH - 6), 4);
      api.puff(outX(x + RW - 20), outY(y + RH - 6), 4);
    }
  };
  const walkEnd = () => {
    const w = walk;
    walk = null;
    const had = api.s.k;
    api.commit(apply(api.st, api.s, [1, w.b]), "w");
    if (!had && api.s.k) {
      snd.cut("clack", { len: 0.3, vol: 0.6, rate: 1.4 });
      snd.seal();
      api.say(api.word("gotKey"));
    }
  };
  const goWalk = (b) => {
    const w = route(b);
    if (!w) {
      no = 0.4;
      snd.cut("dull", { len: 0.2, vol: 0.45, rate: 0.7 });
      api.say(api.word("noDoor"));
      return false;
    }
    walk = { w, i: 0, x: w[0][0], y: w[0][1], b, sw: 0 };
    return true;
  };
  const roomAt = (x, y) => {
    const st = api.st, c = Math.floor((x - X0) / RW), r = Math.floor((y - Y0) / RH);
    return c < 0 || r < 0 || c >= st.w || r >= st.h ? -1 : api.s.r[r * st.w + c];
  };
  return {
    get idle() {
      return !hold && !sl && !walk;
    },
    sync() {
      hold = sl = walk = glow = push = null;
      out = sway = sw = 0;
    },
    rush() {
      hold = null;
      if (sl) {
        sl.f = sl.to = sl.auto || sl.f > 0.5 ? 1 : 0;
        slideEnd();
      }
      if (walk) walkEnd();
      snd.stop();
    },
    down(x, y) {
      x = inX(x);
      y = inY(y);
      glow = null;
      this.rush();
      if (api.over) return;
      const b = roomAt(x, y), [mx, my] = stand(api.s.d);
      if (Math.abs(x - mx) < 24 && y > my - 60 && y < my + 10) hold = { man: true, x, y };
      else if (b >= 0) hold = { room: b, x, y, sx: x, sy: y, g: gaps(b) };
    },
    move(x, y) {
      x = inX(x);
      y = inY(y);
      if (!hold) return;
      hold.x = x;
      hold.y = y;
      if (hold.man) return;
      const X = x - hold.sx, Y = y - hold.sy;
      if (Math.hypot(X, Y) < 7 && !sl) return;
      hold.moved = true;
      if (!sl) {
        const d = Math.abs(X) > Math.abs(Y) ? X > 0 ? 1 : 3 : Y > 0 ? 2 : 0;
        const e = Math.abs(X) > Math.abs(Y) ? Y > 0 ? 2 : 0 : X > 0 ? 1 : 3;
        if (hold.g.includes(d)) sl = { room: hold.room, d, f: 0, v: 0, to: 0 };
        else if (hold.g.includes(e) && Math.min(Math.abs(X), Math.abs(Y)) > 26) sl = { room: hold.room, d: e, f: 0, v: 0, to: 0 };
        else {
          push = { room: hold.room, d, f: clamp(Math.hypot(X, Y) / 40, 0, 1) };
          if (!hold.told && Math.hypot(X, Y) > 20) {
            hold.told = true;
            snd.cut("dull", { len: 0.2, vol: 0.5, rate: 0.6 });
            if (api.st.bolt?.includes(hold.room)) api.say(api.word("bolted"));
          }
          return;
        }
      }
      sl.to = clamp(sl.d % 2 ? X * DX[sl.d] / RW : Y * DY[sl.d] / RH, 0, 1);
    },
    up(x, y) {
      const h = hold;
      hold = push = null;
      if (!h) return;
      if (sl) {
        sl.to = sl.f > 0.5 || sl.to > 0.4 || sl.v > 0.9 ? 1 : 0;
        sl.free = true;
      } else if (h.man || !h.moved) {
        const b = roomAt(h.x, h.y);
        if (b >= 0 && (b !== api.s.d || !api.s.k && reach(api.st, api.s).has(api.st.key))) goWalk(b);
      }
    },
    tick(dt) {
      no = Math.max(0, no - dt);
      let live = no > 0 || !!glow;
      if (glow && performance.now() - glow.t > 3200) glow = null;
      if (sl) {
        live = true;
        const want = sl.free || sl.auto ? sl.to ? 1.22 : -0.22 : sl.to > 0.985 ? 1.12 : sl.to, was = sl.v;
        let F = 32 * (want - sl.f) - 9 * sl.v;
        if (Math.abs(sl.v) < 0.04 && Math.abs(want - sl.f) < 0.03) F = sl.v = 0;
        sl.v = clamp(sl.v + F * dt, -2, 2);
        sl.f = clamp(sl.f + sl.v * dt, 0, 1);
        if (sl.room === api.s.d && sl.d % 2) sw -= DX[sl.d] * (sl.v - was) * 1.5;
        const s = Math.min(1, Math.abs(sl.v) / 1.8);
        snd.loop("scrape", s, { vol: 0.55, rate: 0.62, low: 5200 });
        snd.loop("creak", s * 0.7, { vol: 0.45, rate: 0.7, low: 5e3 });
        if (sl.f >= 0.999 && want > 1) {
          sl.f = 1;
          slideEnd();
        } else if (sl.f <= 1e-3 && want <= 0) {
          sl.f = 0;
          if (sl.free) slideEnd();
          else {
            sl = null;
            snd.stop();
          }
        }
      }
      if (sway || Math.abs(sw) > 0.01) {
        sw += (-sway * 60 - sw * 5) * dt;
        sway = clamp(sway + sw * dt, -0.32, 0.32);
        if (Math.abs(sway) < 2e-3 && Math.abs(sw) < 0.02) sway = sw = 0;
        live = true;
      }
      if (walk) {
        live = true;
        const q = walk.w[walk.i + 1];
        if (!q) walkEnd();
        else {
          const X = q[0] - walk.x, Y = q[1] - walk.y, L = Math.hypot(X, Y), s = (Math.abs(Y) > 1 ? 105 : 128) * dt;
          walk.sw += dt * 11;
          walk.climb = Math.abs(Y) > 1;
          if (Math.abs(X) > 1) dir = Math.sign(X);
          foot -= dt;
          if (foot < 0) {
            foot = 0.29;
            snd.cut("dull", { len: 0.09, vol: 0.28, rate: walk.climb ? 1.5 : 1.05 });
          }
          if (!walk.climb) sw *= 1 - dt * 4;
          if (L <= s) {
            walk.x = q[0];
            walk.y = q[1];
            walk.i++;
          } else {
            walk.x += X / L * s;
            walk.y += Y / L * s;
          }
        }
      }
      if (api.over && out < 1.6) {
        live = true;
        out += dt * 1.5;
      }
      return live;
    },
    async play([k, a, d]) {
      if (k) goWalk(a);
      else {
        hold = null;
        sl = { room: a, d, f: 0, v: 0, to: 1, auto: true };
      }
      api.wake();
      while (sl || walk) await new Promise((q) => setTimeout(q, 16));
    },
    glow(m) {
      glow = { m, t: performance.now() };
    },
    draw(g, now) {
      const st = api.st, s = api.s, nt = api.night;
      g.save();
      zoom(g);
      let me = stand(s.d), off = [0, 0], keyAt = null;
      s.r.forEach((room, p) => {
        if (room < 0) return;
        let [x2, y2] = at(st, p);
        if (sl?.room === room) {
          const o = [DX[sl.d] * RW * sl.f, DY[sl.d] * RH * sl.f];
          x2 += o[0];
          y2 += o[1];
          if (room === s.d) off = o;
        }
        if (push?.room === room && !sl) {
          x2 += DX[push.d] * push.f * 2.5;
          y2 += DY[push.d] * push.f * 2.5;
        }
        g.drawImage(pic(st, room, nt, api.idx), x2, y2, RW, RH);
        if (room === st.key && !s.k) keyAt = [x2, y2];
      });
      {
        const near = reach(st, s);
        s.r.forEach((a, p) => {
          if (a < 0 || sl?.room === a) return;
          const [x2, y2] = at(st, p);
          for (const d of [1, 2]) {
            const q = side(st, p, d), b = q < 0 ? -1 : s.r[q];
            if (b < 0 || sl?.room === b || !(st.doors[a] >> d & 1 && st.doors[b] >> (d + 2) % 4 & 1)) continue;
            const on = near.has(a), u = d === 1 ? x2 + RW : x2 + LAD, v = d === 1 ? y2 + FLOOR - 24 : y2 + RH, z = g.createRadialGradient(u, v, 1, u, v, d === 1 ? 30 : 24);
            z.addColorStop(0, on ? "rgba(255,226,120,.95)" : "rgba(255,240,205,.34)");
            z.addColorStop(0.45, on ? "rgba(255,200,70,.5)" : "rgba(255,240,205,.14)");
            z.addColorStop(1, "rgba(255,200,70,0)");
            g.fillStyle = z;
            g.fillRect(u - 30, v - 30, 60, 60);
          }
        });
      }
      if (keyAt) {
        const [x2, y2] = keyAt;
        const e = Math.sin(now / 300) * 2, u = x2 + 48, v = y2 + 74 + e, q = g.createRadialGradient(u, v, 3, u, v, 34);
        q.addColorStop(0, "rgba(255,244,190,.95)");
        q.addColorStop(0.5, "rgba(255,220,110,.6)");
        q.addColorStop(1, "rgba(255,214,90,0)");
        g.fillStyle = q;
        g.fillRect(u - 34, v - 34, 68, 68);
        g.save();
        g.shadowColor = "#3a1c04";
        g.shadowBlur = 7;
        img(g, "key", u, v, { s: 1.08 });
        img(g, "key", u, v, { s: 1.08 });
        g.restore();
      }
      let x = walk ? walk.x : me[0] + off[0], y = walk ? walk.y : me[1] + off[1], c = walk?.climb;
      if (api.over && !walk) {
        x = me[0] + (LAD - STAND) * Math.min(1, out * 1.6);
        y = me[1] + Math.max(0, out - 0.62) * 62;
        c = out > 0.62;
      }
      const L = g.createRadialGradient(x + 14 * dir, y - 28, 4, x + 14 * dir, y - 28, 74);
      L.addColorStop(0, nt ? "rgba(255,206,110,.46)" : "rgba(255,226,140,.26)");
      L.addColorStop(1, "rgba(255,200,90,0)");
      g.fillStyle = L;
      g.beginPath();
      g.arc(x + 14 * dir, y - 28, 74, 0, 7);
      g.fill();
      man(g, x + (no ? Math.sin(now / 20) * 3 : 0), y, walk || api.over && out < 1.5 ? walk?.sw ?? out * 14 : 0, dir, c, sway);
      if (s.k && st.key !== void 0) keyPic(g, x + 1, y - 78, 0.95);
      if (hold?.man && Math.hypot(hold.x - me[0], hold.y - me[1] + 20) > 30) {
        const b = roomAt(hold.x, hold.y), ok = b >= 0 && reach(st, s).has(b);
        g.strokeStyle = ok ? "#ffd84d" : "#d2573f";
        g.lineWidth = 4;
        g.setLineDash([2, 10]);
        g.lineCap = "round";
        g.beginPath();
        g.moveTo(me[0], me[1] - 20);
        g.lineTo(hold.x, hold.y);
        g.stroke();
        g.setLineDash([]);
        if (b >= 0) {
          const [rx, ry] = at(st, slot(s, b));
          g.lineWidth = 3;
          rr(g, rx + 3, ry + 3, RW - 6, RH - 6, 5);
          g.stroke();
        }
      }
      if (glow) {
        const [k, a, d] = glow.m, [rx, ry] = at(st, slot(s, a));
        g.strokeStyle = "#ffd84d";
        g.lineWidth = 5;
        rr(g, rx + 3, ry + 3, RW - 6, RH - 6, 6);
        g.stroke();
        g.save();
        if (k) {
          g.lineWidth = 4;
          g.setLineDash([2, 10]);
          g.lineCap = "round";
          g.beginPath();
          (route(a) || []).forEach((q) => g.lineTo(q[0], q[1] - 20));
          g.stroke();
        } else {
          g.translate(rx + RW / 2, ry + RH / 2);
          g.rotate([-Math.PI / 2, 0, Math.PI / 2, Math.PI][d]);
          g.translate(Math.sin(now / 150) * 6 + 8, 0);
          g.fillStyle = "#ffd84d";
          g.strokeStyle = "#3d1d08";
          g.lineWidth = 4;
          g.beginPath();
          g.moveTo(24, 0);
          g.lineTo(-10, -20);
          g.lineTo(-10, 20);
          g.closePath();
          g.stroke();
          g.fill();
        }
        g.restore();
      }
      g.restore();
    }
  };
}
var RW, RH, X0, Y0, at, LAD, STAND, FLOOR, Z, MX, MY, zoom, inX, inY, outX, outY, DN, load, pics, keyPic, look_modern_default;
var init_look_modern = __esm({
  "games/manor/look-modern.js"() {
    init_rules();
    init_pieces();
    RW = 118;
    RH = 124;
    X0 = 215 - 1.5 * RW;
    Y0 = 200;
    at = (st, p) => [X0 + p % st.w * RW, Y0 + (p / st.w | 0) * RH];
    LAD = 88;
    STAND = 40;
    FLOOR = 108;
    Z = 1.17;
    MX = 215;
    MY = 412;
    zoom = (g) => {
      g.translate(MX, MY);
      g.scale(Z, Z);
      g.translate(-MX, -MY);
    };
    inX = (x) => MX + (x - MX) / Z;
    inY = (y) => MY + (y - MY) / Z;
    outX = (x) => MX + (x - MX) * Z;
    outY = (y) => MY + (y - MY) * Z;
    DN = (nt) => nt ? "_night" : "_day";
    load = loader(pieces_default, [], ["bg", "house3", "house4"]);
    pics = {};
    keyPic = (g, x, y, k = 1) => {
      cast(g, "key", x + 1, y + 3, { s: k * 0.72 });
      img(g, "key", x, y, { s: k * 0.72 });
    };
    look_modern_default = { rev: 2, wait: 1500, load, sounds: ["scrape", "creak", "clack", "dull", "hit"], color: { day: "#ccd6f3", night: "#5a5f94" }, top: 60, bottom: 744, scene, make };
  }
});

// games/manor/main.js
init_rules();
import { start } from "../../engines/lab/2/kit.js";

// games/manor/stages.js
var stages_default = [
  { "par": 15, "w": 3, "h": 3, "doors": [3, 9, 10, 7, 9, 6, 10, 3], "exit": 8, "at": [6, 0, 1, 5, 2, 7, -1, 3, 4], "who": 6, "key": 0, "sol": [[0, 5, 2], [0, 6, 2], [0, 0, 3], [0, 2, 0], [0, 6, 1], [0, 0, 2], [0, 2, 3], [0, 1, 3], [0, 7, 0], [0, 4, 0], [1, 4], [0, 4, 2], [1, 3], [0, 4, 0], [0, 3, 1]], "tip": "خذ المفتاح أولًا، ثم انزل إلى القبو" },
  { "par": 16, "w": 3, "h": 3, "doors": [10, 12, 9, 12, 9, 6, 12, 9], "exit": 8, "at": [2, 6, 7, -1, 0, 1, 5, 3, 4], "who": 7, "key": 2, "sol": [[0, 2, 2], [0, 6, 3], [0, 0, 0], [1, 0], [0, 0, 2], [0, 7, 3], [0, 1, 0], [0, 4, 0], [0, 3, 1], [0, 0, 2], [0, 2, 1], [1, 5], [0, 5, 0], [1, 5], [0, 5, 2], [1, 3]] },
  { "par": 17, "w": 3, "h": 4, "doors": [9, 11, 10, 6, 9, 6, 3, 10, 5, 3], "bolt": [6, 7, 9], "exit": 10, "at": [9, 5, 0, 8, -1, 6, -1, 1, 4, 7, 2, 3], "who": 9, "key": 7, "sol": [[0, 5, 2], [0, 0, 3], [0, 1, 3], [0, 4, 3], [0, 3, 0], [0, 2, 1], [1, 0], [0, 0, 1], [0, 5, 0], [0, 8, 1], [1, 4], [0, 4, 2], [0, 3, 3], [0, 2, 0], [1, 3], [0, 4, 1], [0, 3, 2]] },
  { "par": 18, "w": 3, "h": 4, "doors": [3, 5, 11, 3, 11, 3, 5, 9, 10, 10, 3], "bolt": [0, 3, 10], "exit": 11, "at": [3, 8, 0, 1, -1, 9, 4, 6, 2, 10, 5, 7], "who": 3, "key": 7, "sol": [[1, 8], [0, 8, 2], [1, 9], [0, 8, 0], [0, 9, 3], [0, 2, 0], [0, 6, 1], [0, 9, 2], [1, 1], [0, 1, 1], [0, 4, 0], [0, 9, 3], [0, 1, 2], [1, 6], [0, 1, 0], [0, 5, 0], [0, 7, 3], [0, 6, 2]] },
  { "par": 19, "w": 3, "h": 4, "doors": [7, 10, 9, 11, 6, 5, 10, 3, 6, 5], "bolt": [3, 5, 9], "exit": 9, "at": [6, -1, 3, 5, 8, -1, 7, 4, 9, 1, 2, 0], "who": 6, "key": 5, "sol": [[0, 6, 1], [0, 8, 1], [0, 4, 0], [0, 2, 0], [0, 0, 3], [1, 3], [0, 6, 3], [0, 4, 0], [0, 2, 0], [0, 0, 0], [0, 1, 1], [0, 7, 2], [0, 0, 3], [0, 1, 1], [0, 7, 1], [1, 2], [0, 2, 2], [1, 0], [0, 0, 2]] },
  { "par": 20, "w": 3, "h": 4, "doors": [12, 12, 11, 10, 6, 12, 9, 14, 3, 6, 10], "bolt": [4, 5, 8], "exit": 9, "at": [8, 7, -1, 10, 3, 4, 1, 6, 9, 0, 2, 5], "who": 7, "key": 9, "sol": [[0, 7, 1], [0, 3, 0], [1, 3], [0, 3, 2], [1, 10], [0, 3, 0], [0, 6, 0], [1, 6], [0, 6, 2], [0, 10, 1], [0, 1, 0], [0, 0, 0], [0, 2, 3], [0, 6, 2], [0, 9, 3], [1, 0], [0, 9, 1], [0, 6, 0], [0, 2, 1], [0, 0, 2]] },
  { "par": 21, "w": 3, "h": 3, "doors": [5, 10, 10, 9, 14, 3, 5, 3], "bolt": [6], "exit": 7, "at": [0, 7, 5, 6, 1, -1, 4, 2, 3], "who": 5, "key": 6, "sol": [[0, 1, 1], [0, 7, 2], [0, 5, 3], [0, 1, 0], [1, 1], [0, 1, 2], [0, 5, 1], [0, 0, 1], [1, 0], [0, 0, 3], [1, 0], [0, 0, 1], [1, 1], [0, 0, 3], [0, 7, 0], [0, 2, 0], [1, 2], [0, 2, 2], [1, 4], [0, 2, 0], [0, 4, 1]] },
  { "par": 22, "w": 3, "h": 4, "doors": [9, 13, 10, 10, 9, 10, 5, 13, 12, 5, 6], "bolt": [4, 6, 9], "exit": 11, "at": [9, 10, 0, 6, 2, 4, 3, 5, -1, 8, 7, 1], "who": 10, "key": 6, "sol": [[0, 5, 1], [0, 2, 2], [0, 10, 2], [1, 4], [0, 10, 0], [0, 2, 0], [1, 2], [0, 2, 2], [1, 3], [0, 2, 0], [0, 7, 0], [0, 8, 1], [1, 7], [0, 3, 2], [0, 7, 3], [1, 7], [0, 7, 1], [0, 3, 0], [0, 8, 3], [0, 1, 3], [1, 1], [0, 1, 1]] },
  { "par": 23, "w": 3, "h": 4, "doors": [12, 5, 9, 12, 9, 7, 5, 5, 12, 7, 5], "bolt": [0, 9, 10], "exit": 9, "at": [7, 0, 3, 6, 1, 2, 4, 8, 9, 5, -1, 10], "who": 7, "key": 10, "sol": [[0, 8, 2], [1, 4], [0, 4, 1], [0, 6, 2], [1, 0], [0, 1, 3], [0, 2, 3], [1, 2], [0, 2, 1], [1, 3], [0, 2, 3], [0, 3, 2], [1, 3], [0, 3, 0], [0, 2, 1], [1, 2], [0, 2, 3], [1, 0], [0, 2, 1], [0, 1, 1], [1, 1], [0, 1, 3], [1, 5]] },
  { "par": 24, "w": 3, "h": 4, "doors": [6, 5, 13, 10, 13, 13, 10, 12, 10, 3, 14], "bolt": [3, 6, 8], "exit": 11, "at": [9, 8, 3, 1, 6, 4, 10, 0, 7, -1, 2, 5], "who": 8, "key": 1, "sol": [[0, 10, 2], [0, 1, 2], [1, 9], [0, 9, 2], [1, 4], [0, 9, 0], [0, 1, 0], [0, 10, 0], [0, 2, 3], [0, 5, 3], [0, 7, 2], [0, 4, 2], [1, 5], [0, 4, 0], [0, 0, 1], [0, 10, 1], [0, 2, 0], [0, 5, 3], [1, 5], [0, 5, 1], [1, 10], [0, 5, 3], [0, 10, 2], [1, 7]] },
  { "par": 25, "w": 3, "h": 4, "doors": [12, 5, 9, 12, 13, 5, 6, 6, 12, 11, 12], "bolt": [0, 5, 10], "exit": 11, "at": [2, 8, 1, -1, 3, 5, 9, 7, 10, 4, 6, 0], "who": 8, "key": 5, "sol": [[0, 9, 0], [0, 7, 3], [0, 3, 2], [0, 9, 1], [0, 2, 2], [1, 9], [0, 8, 3], [0, 1, 3], [1, 1], [0, 1, 1], [1, 1], [0, 1, 3], [1, 9], [0, 1, 1], [0, 8, 1], [0, 2, 0], [0, 7, 0], [0, 3, 3], [0, 9, 2], [0, 7, 1], [0, 3, 0], [0, 4, 0], [0, 6, 3], [0, 9, 2], [1, 0]] },
  { "par": 26, "w": 3, "h": 3, "doors": [5, 10, 10, 7, 7, 6, 6, 14], "bolt": [3], "exit": 8, "at": [1, 0, 4, 6, -1, 3, 2, 5, 7], "who": 1, "key": 3, "sol": [[0, 0, 2], [0, 1, 1], [0, 6, 0], [0, 0, 3], [1, 0], [0, 0, 1], [0, 6, 2], [0, 1, 3], [0, 4, 3], [1, 4], [0, 4, 1], [1, 4], [0, 4, 3], [1, 0], [0, 4, 1], [0, 1, 1], [0, 6, 0], [0, 0, 3], [0, 5, 0], [0, 2, 1], [0, 0, 2], [0, 5, 3], [0, 2, 0], [1, 2], [0, 2, 2], [1, 7]] },
  { "par": 28, "w": 3, "h": 4, "doors": [12, 10, 6, 10, 6, 3, 7, 3, 10, 3], "bolt": [3, 6, 9], "exit": 11, "at": [-1, 5, 6, 3, 2, 1, 4, 8, -1, 0, 9, 7], "who": 5, "key": 0, "sol": [[0, 5, 3], [0, 1, 2], [0, 2, 1], [0, 8, 0], [0, 8, 0], [1, 8], [0, 8, 2], [0, 8, 2], [1, 1], [0, 8, 0], [0, 8, 0], [0, 4, 1], [0, 0, 0], [1, 9], [0, 4, 0], [0, 0, 1], [1, 9], [0, 0, 3], [0, 1, 3], [0, 2, 2], [0, 0, 2], [0, 1, 3], [0, 2, 3], [0, 7, 0], [0, 7, 0], [1, 2], [0, 2, 1], [0, 2, 2]] },
  { "par": 31, "w": 3, "h": 4, "doors": [6, 10, 5, 13, 10, 9, 5, 11, 6, 7], "bolt": [4, 5, 9], "exit": 9, "at": [2, 5, 1, 0, 7, 8, 3, 9, 6, -1, 4, -1], "who": 2, "key": 6, "sol": [[0, 3, 2], [0, 0, 2], [0, 2, 2], [0, 6, 2], [0, 8, 2], [0, 7, 1], [0, 2, 1], [0, 0, 0], [0, 0, 0], [1, 9], [0, 2, 3], [0, 7, 3], [0, 8, 0], [0, 2, 2], [0, 7, 3], [0, 8, 3], [0, 6, 0], [1, 8], [0, 8, 1], [1, 8], [0, 8, 3], [0, 1, 2], [0, 6, 2], [0, 1, 2], [1, 1], [0, 8, 1], [0, 8, 0], [0, 7, 1], [0, 0, 2], [0, 1, 0], [1, 3]] },
  { "par": 34, "w": 3, "h": 4, "doors": [5, 9, 3, 3, 11, 3, 6, 7, 6, 3], "bolt": [1, 6, 7], "exit": 9, "at": [9, 3, 6, -1, 1, 5, 0, -1, 2, 4, 7, 8], "who": 6, "key": 1, "sol": [[0, 0, 0], [0, 2, 3], [0, 2, 3], [0, 8, 0], [0, 8, 3], [1, 5], [0, 5, 2], [0, 5, 2], [0, 8, 1], [0, 2, 1], [1, 8], [0, 8, 0], [0, 2, 1], [1, 2], [0, 2, 3], [0, 2, 3], [1, 0], [0, 2, 1], [0, 0, 2], [0, 2, 1], [1, 4], [0, 0, 1], [0, 4, 0], [0, 4, 0], [1, 4], [0, 4, 2], [0, 4, 2], [0, 0, 3], [0, 0, 0], [0, 4, 0], [1, 0], [0, 4, 1], [0, 0, 2], [0, 0, 2]] }
];

// games/manor/text.js
var text_default = {
  won: "وصل المحقق إلى القبو",
  help: "اسحب الغرف، والمس غرفة ليمشي المحقق",
  unit: "النقلات",
  gotKey: "معه المفتاح، والقبو تحت",
  noDoor: "لا باب مفتوح إلى هذه الغرفة",
  bolted: "هذه الغرفة مثبتة بالبراغي"
};

// games/manor/main.js
start({ rules: rules_exports, stages: stages_default, text: text_default, look: () => Promise.resolve().then(() => (init_look_modern(), look_modern_exports)) });
