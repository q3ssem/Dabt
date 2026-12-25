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

// games/twins/rules.js
var rules_exports = {};
__export(rules_exports, {
  A: () => A,
  DX: () => DX,
  DY: () => DY,
  H: () => H,
  W: () => W,
  apply: () => apply,
  face: () => face,
  fresh: () => fresh,
  key: () => key,
  moves: () => moves,
  open: () => open,
  same: () => same,
  step: () => step,
  won: () => won
});
function step(st, s, d) {
  const ok = open(st, s), t = s.map((p) => next(st, p, d, ok));
  for (let k = 0; k < 2; k++) for (const i of [0, 1]) if (t[i] === t[1 - i] || t[i] === s[1 - i] && t[1 - i] === s[1 - i]) t[i] = s[i];
  const o = t.slice();
  if (st.rift !== void 0) {
    const go = [0, 1].map((i) => t[i] !== s[i] && t[i] % A === st.rift);
    for (const i of [0, 1]) if (go[i] && (go[1 - i] || t[1 - i] !== (t[i] + A) % (2 * A))) o[i] = (t[i] + A) % (2 * A);
  }
  return o;
}
var W, H, A, DX, DY, face, open, next, fresh, same, apply, moves, won, key;
var init_rules = __esm({
  "games/twins/rules.js"() {
    W = 7;
    H = 5;
    A = W * H;
    DX = [0, 1, 0, -1];
    DY = [-1, 0, 1, 0];
    face = (st, p, d) => p < A ? d : d % 2 ? st.mirror & 1 ? 4 - d : d : st.mirror & 2 ? 2 - d : d;
    open = (st, s) => st.door === void 0 || s.includes(st.plate);
    next = (st, p, d, ok) => {
      const r = p / A | 0, c = p % A, k = face(st, p, d), x = c % W + DX[k], y = (c / W | 0) + DY[k], q = y * W + x;
      return x < 0 || y < 0 || x >= W || y >= H || st.walls[r].includes(q) || !ok && r * A + q === st.door ? p : r * A + q;
    };
    fresh = (st) => st.at.slice();
    same = (a, b) => a[0] === b[0] && a[1] === b[1];
    apply = (st, s, [d, n]) => {
      for (; n--; ) s = step(st, s, d);
      return s;
    };
    moves = (st, s) => [0, 1, 2, 3].flatMap((d) => {
      const o = [];
      let a = s;
      for (let n = 1; n < 8; n++) {
        const b = step(st, a, d);
        if (same(a, b)) break;
        o.push({ m: [d, n], s: b });
        a = b;
      }
      return o;
    });
    won = (st, s) => same(s, st.goal);
    key = (s) => s.join();
  }
});

// games/twins/pieces.js
var pieces_default;
var init_pieces = __esm({
  "games/twins/pieces.js"() {
    pieces_default = { "piece_moon": [0, 0, 174, 186], "piece_sun": [178, 0, 174, 186], "rift_a": [356, 0, 186, 186], "rift_b": [546, 0, 186, 186], "wall_a1": [736, 0, 150, 174], "wall_a2": [890, 0, 150, 174], "wall_a3": [1044, 0, 150, 174], "wall_a4": [1198, 0, 150, 174], "wall_b1": [1352, 0, 150, 174], "wall_b2": [1506, 0, 150, 174], "wall_b3": [1660, 0, 150, 174], "wall_b4": [1814, 0, 150, 174], "button_off": [0, 190, 150, 150], "button_on": [154, 190, 150, 150], "gate_frame": [308, 190, 150, 150], "gate_left": [462, 190, 75, 150], "gate_right": [541, 190, 75, 150], "goal_moon": [620, 190, 150, 150], "goal_moon_lit": [774, 190, 150, 150], "goal_sun": [928, 190, 150, 150], "goal_sun_lit": [1082, 190, 150, 150], "mirror_h": [1236, 190, 102, 102], "mirror_v": [1342, 190, 102, 102] };
  }
});

// games/twins/look-modern.js
var look_modern_exports = {};
__export(look_modern_exports, {
  default: () => look_modern_default
});
import { clamp } from "../../engines/lab/2/kit.js";
import { art, loader, at as img, cast, backdrop } from "../../engines/lab/2/art.js";
function scene(g, b, api) {
  const nt = api.night, st = api.st, d = nt ? "_night" : "_day";
  backdrop(g, "bg" + d, b);
  for (const r of [0, 1]) {
    const y0 = TOP[r], n = `room_${"ab"[r]}${d}`;
    cast(g, n, X0, y0 + 7, { ax: 12, ay: 12, a: 0.5 });
    img(g, n, X0, y0, { ax: 12, ay: 12 });
    if (nt) {
      g.save();
      g.beginPath();
      g.rect(X0, y0, 350, 250);
      g.clip();
      g.globalCompositeOperation = "soft-light";
      const q = g.createRadialGradient(X0 + (r ? 290 : 80), y0 + 40, 10, X0 + (r ? 250 : 110), y0 + 90, 330);
      q.addColorStop(0, r ? "rgba(205,235,255,1)" : "rgba(255,205,110,1)");
      q.addColorStop(0.55, r ? "rgba(150,200,255,.55)" : "rgba(255,150,50,.6)");
      q.addColorStop(1, "rgba(10,10,30,.25)");
      g.fillStyle = q;
      g.fillRect(X0, y0, 350, 250);
      g.restore();
    }
    g.strokeStyle = nt ? "rgba(255,255,255,.10)" : "rgba(60,35,10,.16)";
    g.lineWidth = 1;
    g.beginPath();
    for (let i = 1; i < W; i++) {
      g.moveTo(X0 + i * C, y0);
      g.lineTo(X0 + i * C, y0 + 250);
    }
    for (let i = 1; i < 5; i++) {
      g.moveTo(X0, y0 + i * C);
      g.lineTo(X0 + 350, y0 + i * C);
    }
    g.stroke();
    if (st.rift !== void 0) img(g, r ? "rift_b" : "rift_a", ...xy(r * A + st.rift), { s: 0.94 });
    st.goal.forEach((p, i) => {
      if ((p / A | 0) === r) img(g, "goal_" + WHO[i], ...xy(p));
    });
    for (const p of [...st.walls[r]].sort((p2, q) => p2 - q)) {
      const [x, y] = xy(r * A + p), w = `wall_${"ab"[r]}${1 + (p * 5 + (p / W | 0) * 2 + api.idx) % 4}`;
      cast(g, w, x + 3, y + 5, { ax: 25, ay: 33, a: 0.5 });
      img(g, w, x, y, { ax: 25, ay: 33 });
    }
  }
  if (st.mirror) {
    const n = [1, 2].filter((k) => st.mirror & k);
    n.forEach((k, i) => {
      const x = 215 + (i - (n.length - 1) / 2) * 62, m = k === 2 ? "mirror_v" : "mirror_h";
      cast(g, m, x, 400, { a: 0.5 });
      img(g, m, x, 397);
    });
  }
}
function gate(g, st, k, on) {
  if (st.door === void 0) return;
  const [px, py] = xy(st.plate), [x, y] = xy(st.door);
  cast(g, "button_off", px, py + 3);
  img(g, on ? "button_on" : "button_off", px, py + (on ? 1.5 : 0), { s: on ? 0.95 : 1 });
  img(g, "gate_frame", x, y);
  g.save();
  g.beginPath();
  g.rect(x - 17.5, y - 17.5, 35, 35);
  g.clip();
  for (const s of [-1, 1]) g.drawImage(art[s < 0 ? "gate_left" : "gate_right"], x + (s < 0 ? -18 : 0) + s * k * 14.5, y - 18, 18, 36);
  g.restore();
}
function make(api) {
  const { snd } = api;
  let mv = null, v = 0, hold = null, q0 = [], glow = null, lastD = -1, lean = 0, leanD = 0, told = -1, dr = 0;
  const ajar = () => api.st.door !== void 0 && (open(api.st, api.s) || api.s.includes(api.st.door)) ? 1 : 0;
  const plan = (d) => {
    const a = api.s, b = step(api.st, a, d);
    if (same(a, b)) return null;
    const mid = a.map((p, i) => (p / A | 0) !== (b[i] / A | 0) ? (b[i] + A) % (2 * A) : b[i]);
    return { a, b, mid, d, x: 0, w: 0, tp: mid.some((p, i) => p !== b[i]) };
  };
  const flip = (d) => hold?.r ? face(api.st, A, d) : d, along = (d) => {
    const k = flip(d);
    return hold.ax * DX[k] + hold.ay * DY[k];
  }, spend = (d, n) => {
    const k = flip(d);
    if (DX[k]) {
      hold.ax -= DX[k] * n;
      hold.ay *= 0.55;
    } else {
      hold.ay -= DY[k] * n;
      hold.ax *= 0.55;
    }
  };
  const thud = (d) => {
    if (told === d) return;
    told = d;
    snd.cut("dull", { len: 0.2, vol: 0.5, rate: 0.6 });
    api.bump(0.12);
  };
  const land = () => {
    const m = mv;
    mv = null;
    api.commit(m.b, m.d);
    m.a.forEach((p, i) => {
      if (p === m.b[i]) return;
      if (m.b[i] === api.st.goal[i]) snd.seal();
      if (step(api.st, m.b, m.d)[i] === m.b[i]) {
        const [x, y] = xy(m.b[i]);
        snd.cut("hit", { len: 0.22, vol: 0.12 + Math.min(0.5, v * 0.09), rate: 0.9 });
        if (v > 2.5) api.puff(x, y + 14, 3);
      }
    });
  };
  const pick = () => {
    const X = Math.abs(hold.ax), Y = Math.abs(hold.ay), dx = hold.ax > 0 ? 1 : 3, dy = hold.ay > 0 ? 2 : 0, was = lastD < 0 ? -1 : flip(lastD) % 2, h = was === 1 ? X + C * 0.22 > Y : was === 0 ? X > Y + C * 0.22 : X > Y, o = h ? [[X, dx], [Y, dy]] : [[Y, dy], [X, dx]];
    o.forEach((q) => {
      q[1] = flip(q[1]);
    });
    return o;
  };
  return {
    get idle() {
      return !mv && !hold && !q0.length;
    },
    sync() {
      mv = hold = glow = null;
      q0 = [];
      v = lean = 0;
      lastD = told = -1;
      dr = ajar();
    },
    rush() {
      if (mv) {
        if (mv.x > 0.5 || mv.w) land();
        else mv = null;
      }
      hold = null;
      q0 = [];
      v = 0;
      snd.stop();
    },
    down(x, y) {
      glow = null;
      if (api.over) return;
      hold = { r: y > 397 ? 1 : 0, x, y, ax: 0, ay: 0 };
      lastD = told = -1;
    },
    move(x, y) {
      if (!hold) return;
      const L = 8 * C;
      hold.ax = clamp(hold.ax + x - hold.x, -L, L);
      hold.ay = clamp(hold.ay + y - hold.y, -L, L);
      hold.x = x;
      hold.y = y;
    },
    up() {
      if (!hold) return;
      let n = 0, d = lastD;
      const own = mv && mv.go === void 0;
      if (own) {
        const c = along(mv.d) / C;
        d = mv.d;
        n = Math.max(mv.x > 0.42 || v > 1.4 && mv.x > 0.14 ? 1 : 0, Math.round(c));
      } else {
        const [q] = pick();
        d = q[1];
        n = Math.round(q[0] / C);
      }
      hold = null;
      if (own) {
        mv.go = n > 0;
        n--;
      }
      if (n > 0 && q0.length < 3) q0.push({ d, n });
    },
    // a pull made while they move waits for its turn
    tick(dt) {
      let live = !!(q0.length || glow || api.st.rift !== void 0 && !api.calm.matches);
      if (glow && performance.now() - glow.t > 3200) glow = null;
      let press = 0;
      {
        const w = mv ? Math.max(ajar(), mv.a.some((p, i) => mv.b[i] === api.st.door && p !== mv.b[i]) ? 1 : 0) : ajar();
        if (w !== dr) {
          if (dr === 0 || dr === 1) {
            snd.cut("rocks", { len: 0.35, vol: 0.5, rate: 1.4 });
            snd.cut("hit", { at: 0.16, len: 0.25, vol: 0.35, rate: 1.1 });
          }
          dr = clamp(dr + Math.sign(w - dr) * dt * 4.5, 0, 1);
          live = true;
        }
      }
      if (!mv) {
        if (q0.length) {
          const e = q0[0];
          mv = e.n > 0 ? plan(e.d) : null;
          if (mv) {
            e.n--;
            mv.go = true;
            if (mv.d !== lastD) v = Math.min(v, 0.8);
            lastD = mv.d;
          } else {
            if (e.n > 0) {
              told = -1;
              thud(e.d);
            }
            q0.shift();
          }
        } else if (hold && !api.over) {
          const o = pick();
          for (const [k, [q, d]] of o.entries()) {
            if (q < (k ? C * 0.42 : d === lastD ? 2 : lastD < 0 ? 5 : C * 0.16)) continue;
            const m = plan(d);
            if (m) {
              mv = m;
              if (d !== lastD) v = Math.min(v, 0.8);
              lastD = d;
              told = -1;
              break;
            }
            if (!k) {
              press = Math.min(1, q / (C * 0.6));
              leanD = d;
              if (q > C * 0.5) thud(d);
              if (q > C * 0.9) spend(d, q - C * 0.9);
            }
          }
        }
      }
      if (mv) {
        live = true;
        if (mv.x < 1) {
          const want = mv.go !== void 0 ? mv.go ? 1.35 : -0.25 : clamp(along(mv.d) / C, -0.2, 1.6);
          let f = 78 * (want - mv.x) - 12.5 * v;
          if (Math.abs(v) < 0.05 && Math.abs(want - mv.x) < 0.05) f = v = 0;
          v = clamp(v + f * dt, -5, 5.6);
          mv.x += v * dt;
          snd.loop("scrape", Math.min(1, Math.abs(v) / 5), { vol: 0.5, rate: 0.82, low: 7500 });
          if (mv.x <= 0 && want <= 0.02) {
            mv = null;
            v = 0;
          } else mv.x = Math.max(0, mv.x);
        }
        if (mv && mv.x >= 1) {
          if (mv.tp && mv.w < 1) {
            if (!mv.w) {
              snd.stop();
              snd.tone(180, 0.7, 0.16);
              snd.tone(271, 0.8, 0.12, 0.06);
              snd.tone(406, 0.8, 0.08, 0.14);
              v = 0;
            }
            mv.x = 1;
            mv.w = Math.min(1, mv.w + dt * 2.1);
          }
          if (!mv.tp || mv.w >= 1) {
            const over = mv.x - 1, d = mv.d, own = mv.go === void 0, e = q0[0];
            if (own && hold) spend(d, C);
            land();
            const more = e && e.d === d && e.n > 0;
            if (!api.over && (more || own && hold && along(d) > 2)) {
              const m = plan(d);
              if (m) {
                mv = m;
                mv.x = Math.min(0.4, over);
                if (more) {
                  e.n--;
                  mv.go = true;
                }
              }
            }
          }
        }
        if (mv && mv.a.some((p, i) => p === mv.b[i])) {
          press = Math.min(1, mv.x * 3);
          leanD = mv.d;
        }
      } else {
        v *= Math.max(0, 1 - dt * 14);
        snd.stop("scrape");
      }
      if (Math.abs(press - lean) > 0.01) {
        lean += (press - lean) * Math.min(1, dt * 16);
        live = true;
      } else lean = press;
      return live;
    },
    async play([d, n]) {
      hold = null;
      lastD = -1;
      q0 = [{ d, n }];
      api.wake();
      while (q0.length || mv) await new Promise((q) => setTimeout(q, 16));
    },
    glow(m) {
      glow = { m, t: performance.now() };
    },
    draw(g, now) {
      const st = api.st, pos = api.s.map((p, i) => {
        const push = (q2) => {
          const k = face(st, p, leanD), z = lean * 4;
          return [q2[0] + DX[k] * z, q2[1] + DY[k] * z, 1];
        };
        if (!mv) return lean > 0.01 ? push(xy(p)) : [...xy(p), 1];
        if (mv.a[i] === mv.b[i]) return push(xy(p));
        if (mv.x < 1) {
          const A2 = xy(mv.a[i]), B = xy(mv.mid[i]);
          return [A2[0] + (B[0] - A2[0]) * mv.x, A2[1] + (B[1] - A2[1]) * mv.x, 1];
        }
        if (mv.mid[i] === mv.b[i]) return [...xy(mv.b[i]), 1];
        const h = mv.w < 0.5;
        return [...xy(h ? mv.mid[i] : mv.b[i]), Math.abs(1 - 2 * mv.w)];
      });
      g.save();
      g.globalAlpha = 0.55;
      const q = g.createLinearGradient(pos[0][0], pos[0][1], pos[1][0], pos[1][1]);
      q.addColorStop(0, TONE[0][0]);
      q.addColorStop(1, "#8ff3ff");
      g.strokeStyle = q;
      g.lineWidth = 2;
      g.setLineDash([3, 8]);
      g.lineDashOffset = -now / 60;
      g.beginPath();
      g.moveTo(pos[0][0], pos[0][1]);
      g.lineTo(pos[1][0], pos[1][1]);
      g.stroke();
      g.restore();
      gate(g, st, dr, open(st, api.s));
      if (st.rift !== void 0) for (const r of [0, 1]) {
        const [x, y] = xy(r * A + st.rift);
        const e = now / 1700 % 1;
        g.strokeStyle = `rgba(${r ? "255,176,80" : "60,225,210"},${0.75 * (1 - e)})`;
        g.lineWidth = 2.5;
        g.beginPath();
        g.arc(x, y, 21 + e * 11, 0, 7);
        g.stroke();
      }
      pos.forEach(([x, y, z], i) => {
        const ok = api.s[i] === st.goal[i] && !mv;
        g.save();
        g.translate(x, y);
        g.scale(z, z);
        if (ok) {
          img(g, `goal_${WHO[i]}_lit`, 0, 0, { s: 1.12 });
          const f = g.createRadialGradient(0, 0, 8, 0, 0, 40);
          f.addColorStop(0, i ? "rgba(200,235,255,.75)" : "rgba(255,214,90,.8)");
          f.addColorStop(1, "rgba(255,214,90,0)");
          g.fillStyle = f;
          g.fillRect(-40, -40, 80, 80);
        }
        const n = "piece_" + WHO[i];
        cast(g, n, 3, 6, { ax: 29, ay: 33, a: 0.55 });
        img(g, n, 0, 0, { ax: 29, ay: 33, s: 1.12 });
        g.restore();
      });
      if (glow) {
        const e = Math.sin(now / 160) * 4;
        api.s.forEach((p, i) => {
          const k = face(st, p, glow.m[0]), [x, y] = pos[i], a = [-Math.PI / 2, 0, Math.PI / 2, Math.PI][k];
          g.save();
          g.translate(x, y);
          g.rotate(a);
          g.translate(36 + e, 0);
          g.fillStyle = "#ffd84d";
          g.strokeStyle = "#3d1d08";
          g.lineWidth = 3;
          g.beginPath();
          g.moveTo(15, 0);
          g.lineTo(-5, -13);
          g.lineTo(-5, 13);
          g.closePath();
          g.stroke();
          g.fill();
          g.restore();
        });
      }
    }
  };
}
var C, X0, TOP, xy, TONE, load, WHO, look_modern_default;
var init_look_modern = __esm({
  "games/twins/look-modern.js"() {
    init_rules();
    init_pieces();
    C = 50;
    X0 = 40;
    TOP = [130, 412];
    xy = (p) => [X0 + (p % A % W + 0.5) * C, TOP[p / A | 0] + ((p % A / W | 0) + 0.5) * C];
    TONE = [["#ffe9ae", "#e0a52e", "#6d4607"], ["#f3fbff", "#8fb4c9", "#28465a"]];
    load = loader(pieces_default, [], ["bg", "room_a", "room_b"]);
    WHO = ["sun", "moon"];
    look_modern_default = { rev: 2, sounds: ["scrape", "rocks", "hit", "dull"], color: { day: "#f3dfc2", night: "#4a4148" }, top: 116, bottom: 678, load, scene, make };
  }
});

// games/twins/main.js
init_rules();
import { start } from "../../engines/lab/2/kit.js";

// games/twins/stages.js
var stages_default = [
  { "par": 13, "walls": [[6, 9, 12, 13, 15, 21, 33], [7, 10, 11, 18, 20, 27]], "at": [8, 59], "goal": [11, 63], "sol": [[0, 1], [1, 2], [2, 2], [1, 3], [2, 2], [3, 4], [0, 1], [3, 2], [0, 3], [1, 1], [2, 1], [3, 1], [2, 1]], "tip": "القطعتان تتحركان معًا، ومن يصده جدار يبقى مكانه" },
  { "par": 15, "mirror": 1, "walls": [[3, 10, 11, 19, 21, 25, 30, 34], [5, 26, 30, 31, 32, 34]], "at": [5, 38], "goal": [2, 54], "sol": [[1, 1], [2, 3], [3, 1], [2, 1], [3, 2], [0, 2], [1, 3], [2, 3], [3, 2], [0, 2], [3, 5], [2, 1], [1, 1], [0, 1], [1, 1]], "tip": "الغرفة السفلى معكوسة: يمينها يسار" },
  { "par": 15, "walls": [[5, 9, 18, 22, 24, 25, 30], [1, 9, 13, 16, 22, 24, 27]], "door": 42, "plate": 6, "at": [23, 35], "goal": [16, 41], "sol": [[0, 1], [1, 1], [0, 1], [1, 3], [0, 1], [2, 1], [3, 3], [2, 1], [3, 3], [2, 2], [1, 5], [0, 2], [3, 1], [0, 2], [1, 2]], "tip": "الباب يفتح ما دامت توأم واقفة على الزر" },
  { "par": 16, "mirror": 1, "walls": [[0, 6, 9, 15, 17, 18, 22, 24, 27, 28], [5, 6, 7, 11, 16, 22, 23, 30, 33]], "door": 33, "plate": 61, "at": [23, 56], "goal": [34, 64], "sol": [[0, 1], [3, 1], [0, 1], [3, 2], [2, 1], [3, 3], [2, 2], [1, 1], [0, 1], [1, 3], [0, 2], [1, 2], [2, 1], [1, 1], [2, 2], [3, 1]] },
  { "par": 16, "mirror": 2, "walls": [[2, 4, 7, 11, 14, 18, 19, 22], [0, 3, 9, 15, 27, 30, 31, 33]], "at": [13, 42], "goal": [9, 39], "sol": [[0, 2], [1, 4], [2, 3], [3, 4], [0, 4], [3, 1], [0, 1], [3, 1], [2, 3], [1, 1], [2, 1], [1, 2], [0, 1], [3, 1], [2, 1], [3, 1]], "tip": "الآن الانعكاس بين فوق وتحت" },
  { "par": 17, "mirror": 2, "walls": [[8, 9, 13, 21, 24, 25, 28, 33], [0, 2, 3, 5, 6, 10, 11, 16, 17, 25, 27, 30]], "door": 30, "plate": 64, "at": [31, 55], "goal": [27, 47], "sol": [[3, 1], [0, 2], [3, 2], [2, 1], [3, 2], [0, 1], [3, 1], [2, 3], [0, 2], [1, 3], [0, 1], [1, 2], [2, 2], [3, 1], [0, 1], [1, 1], [2, 1]] },
  { "par": 17, "walls": [[5, 8, 15, 22, 23, 27, 30], [2, 4, 8, 14, 29, 33, 34]], "rift": 28, "at": [20, 57], "goal": [55, 31], "sol": [[0, 1], [3, 2], [0, 1], [3, 4], [2, 3], [3, 1], [2, 1], [0, 4], [1, 5], [2, 4], [1, 2], [0, 1], [3, 1], [0, 2], [3, 3], [1, 1], [2, 2]], "tip": "الشق ينقل القطعة إلى العالم الآخر" },
  { "par": 18, "mirror": 1, "walls": [[2, 6, 8, 13, 17, 20, 33], [6, 12, 17, 19, 20, 25, 28]], "rift": 34, "at": [3, 35], "goal": [50, 28], "sol": [[1, 1], [2, 3], [1, 2], [2, 1], [1, 4], [0, 3], [3, 1], [2, 4], [3, 5], [0, 1], [3, 6], [0, 2], [1, 4], [2, 1], [1, 1], [0, 1], [2, 2], [3, 1]] },
  { "par": 19, "mirror": 3, "walls": [[1, 3, 8, 10, 12, 17, 19, 21, 22, 25, 29, 30], [0, 4, 13, 17, 21, 27, 30, 32, 34]], "door": 57, "plate": 23, "at": [18, 59], "goal": [4, 63], "sol": [[0, 2], [1, 2], [2, 4], [3, 3], [2, 3], [0, 1], [1, 5], [0, 1], [3, 1], [0, 2], [2, 2], [1, 1], [2, 1], [1, 3], [0, 4], [3, 2], [2, 1], [1, 1], [0, 1]], "tip": "انعكاس كامل في الاتجاهين" },
  { "par": 20, "mirror": 1, "walls": [[1, 4, 10, 11, 13, 14, 15, 16, 20], [3, 10, 11, 13, 14, 18, 21, 22, 31, 33]], "rift": 28, "door": 59, "plate": 32, "at": [6, 69], "goal": [40, 34], "sol": [[3, 1], [2, 4], [3, 6], [0, 1], [1, 7], [2, 1], [1, 5], [0, 2], [3, 4], [2, 2], [3, 4], [0, 1], [1, 5], [3, 3], [0, 1], [1, 4], [0, 2], [3, 1], [2, 3], [1, 1]] },
  { "par": 20, "mirror": 2, "walls": [[1, 2, 4, 6, 11, 12, 16, 17, 19, 25, 27, 29], [8, 9, 10, 12, 16, 18, 23, 25, 30, 32, 33]], "rift": 26, "at": [3, 46], "goal": [36, 9], "sol": [[2, 1], [3, 2], [2, 2], [1, 1], [2, 1], [1, 3], [0, 1], [1, 1], [0, 2], [3, 1], [2, 4], [3, 3], [0, 1], [3, 1], [0, 2], [1, 3], [0, 1], [3, 3], [2, 1], [3, 1]] },
  { "par": 22, "mirror": 2, "walls": [[1, 3, 4, 10, 13, 14, 15, 19, 21, 22, 23, 24], [0, 10, 12, 20, 24, 32, 33]], "rift": 16, "door": 53, "plate": 11, "at": [0, 62], "goal": [40, 28], "sol": [[2, 1], [1, 2], [2, 1], [3, 1], [1, 3], [2, 1], [3, 2], [0, 2], [2, 1], [3, 2], [2, 2], [1, 3], [2, 2], [3, 1], [0, 1], [3, 2], [2, 1], [1, 2], [0, 1], [3, 2], [2, 1], [3, 1]] },
  { "par": 24, "walls": [[3, 4, 7, 8, 10, 19, 25, 26, 32, 33], [0, 1, 3, 5, 7, 8, 12, 13, 15, 24, 26, 31]], "rift": 30, "door": 53, "plate": 23, "at": [5, 69], "goal": [62, 34], "sol": [[0, 2], [3, 1], [2, 1], [3, 1], [2, 1], [3, 1], [2, 1], [3, 4], [2, 2], [1, 2], [0, 3], [2, 1], [3, 2], [1, 3], [0, 1], [1, 1], [0, 1], [1, 2], [2, 3], [0, 2], [3, 1], [2, 1], [1, 1], [2, 1]] },
  { "par": 27, "mirror": 3, "walls": [[3, 5, 11, 12, 13, 17, 20, 22, 29, 32], [1, 2, 6, 8, 9, 10, 13, 16, 20, 22, 33, 34]], "rift": 7, "door": 63, "plate": 23, "at": [19, 53], "goal": [47, 27], "sol": [[0, 2], [1, 3], [2, 1], [3, 3], [0, 1], [1, 3], [2, 1], [1, 1], [2, 3], [3, 1], [0, 3], [1, 2], [2, 3], [1, 4], [3, 3], [0, 2], [3, 1], [0, 1], [3, 4], [1, 2], [2, 1], [1, 3], [2, 1], [3, 4], [1, 1], [2, 3], [0, 1]] },
  { "par": 29, "mirror": 1, "walls": [[2, 6, 11, 13, 14, 16, 21, 24, 29, 31, 32], [2, 5, 7, 17, 20, 23, 26, 30]], "rift": 25, "door": 22, "plate": 59, "at": [23, 51], "goal": [36, 30], "sol": [[0, 1], [3, 2], [2, 2], [0, 1], [2, 1], [1, 1], [0, 1], [3, 1], [0, 1], [3, 1], [0, 1], [3, 2], [2, 1], [1, 3], [2, 1], [1, 1], [2, 1], [1, 1], [2, 1], [1, 1], [3, 1], [0, 2], [2, 1], [0, 2], [1, 3], [0, 1], [1, 1], [2, 1], [3, 1]] }
];

// games/twins/text.js
var text_default = {
  won: "اجتمع العالمان",
  help: "اسحب القطعة فتتحرك توأمها في العالم الآخر",
  unit: "السحبات"
};

// games/twins/main.js
start({ rules: rules_exports, stages: stages_default, text: text_default, look: () => Promise.resolve().then(() => (init_look_modern(), look_modern_exports)) });
