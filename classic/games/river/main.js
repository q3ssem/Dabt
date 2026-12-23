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

// ../../../tmp/mind-release/games/river/rules.js
function seats(it, lim) {
  const n = it.length, w = it.map((k) => WT[k]), I = [-1, ...it.keys()], bad = (a, b) => a >= 0 && b >= 0 && foe(it[a], it[b]), v = (x) => x < 0 ? 0 : w[x], ok = /* @__PURE__ */ new Map([[0, [-1, -1, -1, -1]]]);
  for (const a of I) for (const b of I) for (const c of I) for (const d of I) {
    const s = [a, b, c, d].filter((x) => x >= 0);
    if (!s.length || new Set(s).size !== s.length || bad(a, b) || bad(c, d) || bad(a, c) || bad(b, d) || Math.abs(v(a) + v(c) - v(b) - v(d)) > 1 || s.reduce((t, x) => t + w[x], 0) > lim) continue;
    const m = s.reduce((m2, x) => m2 | 1 << x, 0);
    if (!ok.has(m)) ok.set(m, [a, b, c, d]);
  }
  return ok;
}
function route(st, on, at) {
  const { it, N, lim } = st, n = it.length, ok = seats(it, lim), P = [];
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) if (foe(it[i], it[j])) P.push(1 << i | 1 << j);
  const safe = (m) => P.every((p) => (m & p) !== p), full = (1 << n) - 1, p0 = Array(N).fill(0);
  on.forEach((r, i) => {
    p0[r] |= 1 << i;
  });
  const key = (p, r) => p.join() + "/" + r, seen = /* @__PURE__ */ new Set([key(p0, at)]);
  let q = [{ p: p0, r: at }];
  while (q.length) {
    const z = [];
    for (const s of q) for (const t of [s.r - 1, s.r + 1]) {
      if (t < 0 || t >= N) continue;
      for (const [m, c] of ok) {
        if (m & ~s.p[s.r] || !safe(s.p[s.r] & ~m)) continue;
        const p = s.p.slice();
        p[s.r] &= ~m;
        p[t] |= m;
        const k = key(p, t);
        if (seen.has(k)) continue;
        seen.add(k);
        const x = { p, r: t, c, m, from: s };
        if (p[N - 1] === full) {
          const o = [];
          for (let y = x; y.from; y = y.from) o.unshift({ c: y.c, m: y.m, t: y.r });
          return o;
        }
        z.push(x);
      }
    }
    q = z;
  }
  return null;
}
var WT, FOES, THING, NEXT, foe;
var init_rules = __esm({
  "../../../tmp/mind-release/games/river/rules.js"() {
    WT = { wolf: 3, sheep: 3, dog: 3, fox: 2, cat: 2, hen: 1, mouse: 1, grass: 1, corn: 1, cheese: 1 };
    FOES = [["wolf", "sheep"], ["wolf", "hen"], ["fox", "hen"], ["dog", "cat"], ["dog", "fox"], ["cat", "mouse"], ["sheep", "grass"], ["hen", "corn"], ["mouse", "cheese"]];
    THING = { grass: 1, corn: 1, cheese: 1 };
    NEXT = [[0, 1], [2, 3], [0, 2], [1, 3]];
    foe = (a, b) => FOES.find((f) => f[0] === a && f[1] === b || f[0] === b && f[1] === a) || null;
  }
});

// ../../../tmp/mind-release/games/river/look-modern.js
var look_modern_exports = {};
__export(look_modern_exports, {
  default: () => look_modern_default
});
import { $, clamp, wait, snd, buzz, still, night, el, im, pic, say, tool, muteTool, fx, scale } from "../../engines/city/1/base.js";
var SEAT, HS, SLIM, look_modern_default;
var init_look_modern = __esm({
  "../../../tmp/mind-release/games/river/look-modern.js"() {
    init_rules();
    SEAT = [[-36, -36], [36, -36], [-36, 36], [36, 36]];
    HS = 77;
    SLIM = /* @__PURE__ */ new Set(["wolf", "fox", "cat", "dog", "sheep", "hen", "mouse"]);
    look_modern_default = {
      /** one stage on the stage. ui: words, the kept half-played state, the counter, the win */
      create(st, idx, ui) {
        const t = night() ? "night" : "day", sc = $("sc");
        sc.textContent = "";
        $("back").style.backgroundImage = `url(${door.url(pic("r_water_" + t))})`;
        const flip = st.N === 3 && st.side, RX = st.N === 3 ? flip ? 173 : 257 : 215, IX = flip ? 326 : 104, Y0 = 656, Y2 = 312, MID = 484, stops = st.N === 3 ? [Y0, MID, Y2] : [Y0, Y2], cur = st.cur * (st.N === 3 ? (flip ? -1 : 1) * Math.sign(st.cur) : 1);
        const w1 = el("div", "wat"), w2 = el("div", "wat two");
        for (const w of [w1, w2]) w.style.backgroundImage = `url(${door.url(pic("r_water_" + t))})`;
        if (!still()) {
          w1.animate([{ transform: "translateX(0)" }, { transform: `translateX(${Math.sign(cur) * 256}px)` }], { duration: 26e3 / Math.abs(cur), iterations: Infinity });
          w2.animate([{ transform: "translate(0,0)" }, { transform: `translate(${Math.sign(cur) * 340}px,40px)` }], { duration: 17e3 / Math.abs(cur), iterations: Infinity });
        }
        im("r_far_" + t, -51.67, 0, 533.33, 230);
        im("r_near_" + t, -51.67, 733.33, 533.33, 198.67);
        if (st.N === 3) im("r_island_" + t, IX - 79, MID - 108, 158, 216).className = "isl";
        for (const y of [207, 728]) im("r_dock", RX - 44, y, 88, 30).className = "dk";
        if (t === "night") {
          const s = flip ? -1 : 1;
          im("r_reflection_far_night", RX + s * 34 - 20, 226, 40.7, 51);
          im("r_reflection_near_night", RX - s * 98 - 20, 692, 40.7, 51);
          im("r_dock_lantern_night", RX + s * 34 - 11, 183, 23, 48).style.zIndex = 4;
          im("r_dock_lantern_night", RX - s * 98 - 11, 706, 23, 48).style.zIndex = 4;
          el("i", "lamp").style.cssText = `left:${RX + s * 34 - 60}px;top:140px`;
          el("i", "lamp").style.cssText = `left:${RX - s * 98 - 60}px;top:662px`;
        }
        const cv = el("canvas", "raft"), K = Math.min(2.5, Math.max(1.5, (devicePixelRatio || 1) * scale));
        cv.width = 430 * K;
        cv.height = 932 * K;
        const g = cv.getContext("2d");
        g.imageSmoothingQuality = "high";
        const rules = el("div", "rules");
        for (const f of FOES) if (st.it.includes(f[0]) && st.it.includes(f[1])) {
          const s = el("span", "", rules);
          s.role = "img";
          s.ariaLabel = ui.word("why")[f.join("-")];
          for (const k of f.slice(0, 2)) {
            const i = el("img", "", s);
            i.src = pic(THING[k] ? `r_${k}_calm` : `r_face_${k}`);
            i.alt = "";
          }
        }
        const s0 = el("div");
        s0.id = "say";
        fx.mount();
        const mid = ui.mid, n = st.it.length, gap = n > 5 ? 68 : 74, slot = (r, i) => st.N === 3 && r === 1 ? [IX + (i % 2 ? 33 : -33), MID - 66 + (i >> 1) * 66] : [215 + (i - (n - 1) / 2) * gap, r ? 178 : 792];
        const T = st.it.map((k, i) => ({ k, n: i, w: WT[k], reg: st.on[i], cell: -1, h: 1, sx: 0, sy: 0, sq: 0, sv: 0, ox: 0, oy: 0, up: 0, u0: 0, vx: 0, vy: 0, look: "calm", bl: Math.random() * 6 }));
        let at = st.at, from = st.at, hist = [], trips = 0, grab = null, drag = null, ev = null, hint = null, won = false, dead = false, shown = false, auto = null, time = 0, last = 0, acc = 0, ready = false;
        const R = { y: stops[at], v: 0, x: 0, vx: 0, roll: 0, rv: 0, sink: 0, sv: 0, yaw: 0 }, hum = snd.hum("water");
        if (mid) {
          mid.p.forEach((q, i) => {
            [T[i].reg, T[i].cell] = q;
          });
          at = from = mid.at;
          trips = mid.trips;
          hist = mid.hist;
          R.y = stops[at];
        }
        const home = (q) => {
          if (q.cell >= 0) {
            const [a, b] = SEAT[q.cell], c = Math.cos(R.yaw), s = Math.sin(R.yaw);
            return [RX + R.x + a * c - b * s, R.y + b * c + a * s + a * R.roll * 0.75 + R.sink * 4 - 3];
          }
          return slot(q.reg, q.n);
        };
        for (const q of T) [q.x, q.y] = home(q);
        const hop = (q) => {
          q.sx = q.x;
          q.sy = q.y;
          q.h = 0;
        };
        const deck = () => {
          const d = [null, null, null, null];
          for (const q of T) if (q.cell >= 0 && q !== drag?.t) d[q.cell] = q;
          return d;
        }, L = (d) => (d[0]?.w || 0) + (d[2]?.w || 0), Rt = (d) => (d[1]?.w || 0) + (d[3]?.w || 0);
        const pair = (a, b, t2) => {
          const f = foe(a.k, b.k);
          return f && { t: t2, p: a.k === f[0] ? a : b, q: a.k === f[0] ? b : a, m: ui.word("why")[f.join("-")] };
        };
        function trouble() {
          const d = deck(), l = L(d), r = Rt(d);
          if (l + r > st.lim) return { t: "heavy" };
          if (Math.abs(l - r) > 1) return { t: "tilt", s: Math.sign(r - l) };
          for (const [a, b2] of NEXT) if (d[a] && d[b2]) {
            const f = pair(d[a], d[b2], "raft");
            if (f) return f;
          }
          const b = T.filter((q) => q.cell < 0 && q.reg === at);
          for (let i = 0; i < b.length; i++) for (let j = i + 1; j < b.length; j++) {
            const f = pair(b[i], b[j], "bank");
            if (f) return f;
          }
          return null;
        }
        const snap = () => ({ p: T.map((q) => [q.reg, q.cell]), at }), keep = () => {
          ui.moves(trips);
          if (at != null && !won && !shown) ui.keep({ ...snap(), trips, hist });
        };
        function restore(s) {
          T.forEach((q, i) => {
            [q.reg, q.cell] = s.p[i];
            hop(q);
          });
          at = from = s.at;
          R.y = stops[at];
          R.v = 0;
          grab = drag = ev = hint = auto = null;
          keep();
        }
        function place(q, c) {
          const d = deck(), old = q.cell, o = d[c];
          if (o && o !== q) {
            o.cell = old;
            o.reg = at;
            hop(o);
          }
          q.cell = c;
          q.reg = at;
          hop(q);
        }
        const voice = (q) => {
          const f = { wolf: [170, 120], sheep: [420, 340], dog: [260, 190], fox: [520, 700], cat: [620, 480], hen: [760, 900], mouse: [1500, 1900] }[q.k];
          if (f) {
            snd.tone(f[0], f[1], 0.11, 0, q.k === "sheep" ? "sawtooth" : "triangle", 0.09);
            if (q.k === "hen") snd.tone(f[1], f[0], 0.07, 0.1, "triangle", 0.08);
          } else snd.air(1800, 900, 0.08, 0, 0.14);
        };
        function landed(q) {
          q.sv = -5 - q.w;
          if (q.cell >= 0) {
            R.sv += 0.8 * q.w;
            R.rv += (q.cell % 2 ? 1 : -1) * q.w * 0.35;
            snd.tone(190, 85, 0.13, 0, "triangle", 0.16 + q.w * 0.06);
            snd.air(900, 400, 0.08, 0, 0.12);
            fx.burst(RX + R.x + (q.cell % 2 ? 1 : -1) * HS, R.y, 3 + q.w * 2, { v: 40, r: 3, life: 0.6, a: 0.6, col: "#eafffa" });
          } else snd.air(500, 260, 0.07, 0, 0.16);
        }
        function depart() {
          hist.push(snap());
          if (hist.length > 60) hist.shift();
          from = at;
          at = null;
          hint = null;
        }
        function arrive(r) {
          at = r;
          for (const q of T) if (q.cell >= 0) q.reg = r;
          if (r === from) hist.pop();
          else trips += Math.abs(r - from);
          from = r;
          if (r === st.N - 1 && T.every((q) => q.reg === st.N - 1)) {
            won = true;
            grab = null;
            ui.moves(trips);
            T.filter((q) => q.cell >= 0).forEach((q, i) => setTimeout(() => {
              q.cell = -1;
              hop(q);
              voice(q);
            }, 160 + i * 150));
            setTimeout(() => {
              if (!dead) {
                fx.party(215, 240);
                ui.win(trips, st.par, shown);
              }
            }, 1250);
          }
          keep();
        }
        function fail(p) {
          ev = { ...p, time: 0 };
          grab = null;
          buzz(15);
          if (p.t === "tilt") {
            R.rv += p.s * 4;
            R.v *= -0.2;
            snd.air(1900, 500, 0.4, 0, 0.34);
            for (let i = -2; i < 3; i++) fx.burst(RX + R.x + p.s * HS, R.y + i * 28, 5, { v: 110, g: 200, r: 4, life: 0.6, a: 0.8, col: "#eafffa" });
            say(ui.word("tilt"));
          } else if (p.t === "heavy") {
            R.sv += 6;
            snd.air(900, 250, 0.5, 0, 0.34);
            for (let i = 0; i < 8; i++) fx.burst(RX + Math.cos(i * 0.785) * HS, R.y + Math.sin(i * 0.785) * HS, 4, { v: 80, r: 4, life: 0.6, a: 0.8, col: "#eafffa" });
            say(ui.word("heavy", st.lim));
          } else {
            say(p.m);
            voice(p.p);
          }
        }
        const prof = (y) => {
          for (let i = 0; i < stops.length - 1; i++) if (y <= stops[i] && y >= stops[i + 1]) return Math.sin(Math.PI * (stops[i] - y) / (stops[i] - stops[i + 1]));
          return 0;
        };
        function step(dt) {
          time += dt;
          const d = deck(), l = L(d), r = Rt(d), load = l + r, mass = 1 + load * 0.17, df = r - l, dk2 = 1 + load * 0.1;
          const rt = Math.abs(df) < 2 ? df * 0.05 : Math.sign(df) * Math.min(0.12 + 0.045 * Math.abs(df), 0.27);
          R.rv += ((rt - R.roll) * 95 - R.rv * 6) * dt;
          R.roll += R.rv * dt;
          const sk = load / 5 * (load > st.lim ? 1.5 : 1) * 0.9 + Math.sin(time * 1.7) * 0.05;
          R.sv += ((sk - R.sink) * 70 - R.sv * 6) * dt;
          R.sink += R.sv * dt;
          let F = 0;
          if (grab) F += clamp((grab.y - grab.o - R.y) * 62, -6800, 6800);
          else if (auto != null) F += clamp((auto - R.y) * 40, -3600, 3600);
          F -= (7 * R.v + 38e-4 * R.v * Math.abs(R.v)) * dk2;
          if (!grab && auto == null) {
            let b = 0, bd = 1e9;
            stops.forEach((q, i) => {
              const e = Math.abs(q - R.y);
              if (e < bd) {
                bd = e;
                b = i;
              }
            });
            if (at != null) F += (stops[at] - R.y) * 120 - R.v * 10;
            else if (bd < 54) F += (stops[b] - R.y) * 85 - R.v * 7;
          }
          R.v += F / mass * dt;
          R.y += R.v * dt;
          const lo = stops[stops.length - 1], hi = stops[0];
          if (R.y > hi || R.y < lo) {
            const v = Math.abs(R.v), near = R.y > hi;
            R.y = clamp(R.y, lo, hi);
            if (v > 70) {
              const p = clamp(v / 420, 0.25, 1);
              snd.tone(190, 80, 0.15, 0, "triangle", 0.36 * p);
              snd.air(900, 300, 0.1, 0, 0.2 * p);
              R.sv += v * 4e-3;
              R.rv += (Math.random() - 0.5) * v * 4e-3;
              for (const q of T) if (q.cell >= 0) q.sv -= v * 0.012;
              fx.burst(RX, R.y + (near ? HS : -HS), 9, { v: 80, r: 3.5, life: 0.6, a: 0.7, col: "#eafffa" });
              buzz(10);
            }
            R.v *= -0.22;
            if (at == null) {
              auto = null;
              arrive(near ? 0 : stops.length - 1);
            }
          }
          if (at == null && !grab) stops.forEach((q, i) => {
            if (at == null && Math.abs(q - R.y) < 5 && Math.abs(R.v) < 60 && (auto == null || auto === q)) {
              snd.tone(190, 100, 0.1, 0, "triangle", 0.16);
              auto = null;
              arrive(i);
            }
          });
          if (at != null && !won) {
            const e = R.y - stops[at];
            if (Math.abs(e) > 14) {
              const p = ev || trouble(), z = p ? p.t === "bank" ? 58 : 24 : 48;
              if (Math.abs(e) > z) {
                if (p) {
                  R.y = stops[at] + Math.sign(e) * z;
                  R.v *= -0.15;
                  if (!ev) fail(p);
                } else depart();
              }
            }
          }
          const pr = prof(R.y), xt = cur * 22 * pr * (1 + 0.18 * Math.sin(time * 2.3));
          R.vx += ((xt - R.x) * 34 - R.vx * 5) / mass * dt;
          R.x += R.vx * dt;
          R.yaw += (clamp(cur * pr * 0.05 - R.vx * 12e-4 * Math.sign(R.v || 1), -0.12, 0.12) - R.yaw) * 6 * dt;
          if (Math.abs(R.v) > 70 && Math.random() < Math.abs(R.v) * dt * 0.1) fx.add({ x: RX + R.x + (Math.random() - 0.5) * 140, y: R.y - Math.sign(R.v) * (HS + 4), vx: cur * 16, r: 3.4, grow: 1.4, life: 0.8, a: 0.55, col: "#eafffa" });
          for (const q of T) {
            q.sv += (-q.sq * 260 - q.sv * 15) * dt;
            q.sq = clamp(q.sq + q.sv * dt, -0.35, 0.3);
            if (drag?.t === q) {
              q.vx += ((drag.x - q.x) * 420 - q.vx * 32) * dt;
              q.vy += ((drag.y - 22 - q.y) * 420 - q.vy * 32) * dt;
              q.x += q.vx * dt;
              q.y += q.vy * dt;
              q.up += (1 - q.up) * dt * 16;
            } else {
              const h = home(q);
              if (q.h < 1) {
                q.h = Math.min(1, q.h + dt / 0.26);
                const e = q.h * q.h * (3 - 2 * q.h);
                q.x = q.sx + (h[0] - q.sx) * e;
                q.y = q.sy + (h[1] - q.sy) * e;
                q.up = Math.sin(Math.PI * q.h) * 1.1 + (1 - q.h) * q.u0;
                if (q.h === 1) {
                  q.up = q.u0 = 0;
                  landed(q);
                }
              } else {
                [q.x, q.y] = h;
                q.up = 0;
              }
              q.vx = q.vy = 0;
            }
          }
          if (ev) {
            ev.time += dt;
            const e = ev.time;
            if (ev.p) {
              const k = e < 0.28 ? (e / 0.28) ** 2 : e < 0.62 ? 1 : Math.max(0, 1 - (e - 0.62) / 0.35), a = ev.p, b = ev.q, A = home(a), B = home(b);
              a.ox = (B[0] - A[0]) * 0.6 * k;
              a.oy = (B[1] - A[1]) * 0.6 * k - Math.sin(Math.min(1, e / 0.28) * Math.PI) * 24;
              b.ox = k ? Math.sin(e * 70) * 3 : 0;
              if (!ev.f && e > 0.26) {
                ev.f = 1;
                fx.burst(b.x, b.y, 16, { v: 80, r: 8, grow: 0.5, life: 0.5, a: 0.85, col: ["#fff6e0", "#efe0c0"] });
                snd.air(1100, 400, 0.2, 0, 0.26);
                if (!THING[b.k]) voice(b);
              }
            }
            if (e > 1.1) {
              for (const q of T) q.ox = q.oy = 0;
              ev = null;
            }
          }
        }
        function faces() {
          for (const q of T) q.look = "calm";
          const p = ev || (at != null && !won ? trouble() : null);
          if (p?.p && (p.t === "raft" || ev || grab && Math.abs(R.y - stops[at]) > 5)) {
            p.p.look = "stalking";
            if (!THING[p.q.k]) p.q.look = "afraid";
            p.q.shake = 1;
            p.p.to = p.q;
          }
          if (ev && !ev.p) {
            for (const q of T) if (q.cell >= 0 && !THING[q.k] && I[`r_${q.k}_afraid`]) q.look = "afraid";
          }
        }
        const I = {}, need = ["r_raft", "r_rope", "r_rope_stake", "r_handle_normal", "r_handle_pulled"].concat(st.it.flatMap((k) => THING[k] ? [`r_${k}_calm`] : [`r_${k}_calm`, `r_${k}_stalking`, ...k === "wolf" || k === "dog" ? [] : [`r_${k}_afraid`]]));
        function rope(x0, y0, x1, y1, sag) {
          const len = Math.hypot(x1 - x0, y1 - y0), n2 = Math.max(2, Math.ceil(len / 7)), im2 = I.r_rope, mx = (x0 + x1) / 2 + sag * 2, my = (y0 + y1) / 2, P = (u) => {
            const w = 1 - u;
            return [w * w * x0 + 2 * w * u * mx + u * u * x1, w * w * y0 + 2 * w * u * my + u * u * y1];
          };
          let a = P(0);
          g.save();
          g.globalAlpha = 0.22;
          g.strokeStyle = "#0a3038";
          g.lineWidth = 7;
          g.beginPath();
          g.moveTo(x0 + 5, y0 + 6);
          g.quadraticCurveTo(mx + 5, my + 6, x1 + 5, y1 + 6);
          g.stroke();
          g.restore();
          let run = 0;
          for (let i = 1; i <= n2; i++) {
            const b = P(i / n2), dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy), s = d * 3;
            g.save();
            g.translate(a[0], a[1]);
            g.rotate(Math.atan2(dy, dx) - Math.PI / 2);
            g.drawImage(im2, 0, run % (256 - s - 4), 24, s + 3, -4, 0, 8, d + 1);
            g.restore();
            run += s;
            a = b;
          }
        }
        function dots(x, y, n2, on = n2, bad) {
          const w = n2 * 7.5 + 6;
          g.fillStyle = "#1d2f36dd";
          g.beginPath();
          g.roundRect(x - w / 2, y - 5, w, 10, 5);
          g.fill();
          for (let i = 0; i < n2; i++) {
            g.fillStyle = i < on ? bad ? "#ff7a62" : "#ffd766" : "#ffffff45";
            g.beginPath();
            g.arc(x - w / 2 + 6.7 + i * 7.5, y, 2.6, 0, 6.283);
            g.fill();
          }
        }
        function pass(q) {
          const on = q.cell >= 0 && q.h >= 1 && drag?.t !== q, hi = hint && hint.m >> q.n & 1, out = hint && !hi && q.cell >= 0, x = q.x + q.ox, y = q.y + q.oy, r = q.w === 3 ? 33 : q.w === 2 ? 29 : 25;
          let lx = 0, ly = 0;
          if (q.to && q.look === "stalking" && !ev) {
            const d = Math.hypot(q.to.x - q.x, q.to.y - q.y) || 1;
            lx = (q.to.x - q.x) / d * 5;
            ly = (q.to.y - q.y) / d * 5;
          }
          g.save();
          g.globalAlpha = 0.28 - q.up * 0.1;
          g.fillStyle = "#1d1a10";
          g.beginPath();
          g.ellipse(x + 2 + q.up * 7, y + (SLIM.has(q.k) ? 25 : r * 0.72) + q.up * 14, r * ((SLIM.has(q.k) ? 0.72 : 0.95) + q.up * 0.1), r * (SLIM.has(q.k) ? 0.22 : 0.34), 0, 0, 6.283);
          g.fill();
          g.restore();
          if (hi || out) {
            g.strokeStyle = hi ? "#ffd23c" : "#fff";
            g.lineWidth = 3.5;
            if (out) g.setLineDash([7, 6]);
            g.beginPath();
            g.arc(x, y, r + 5 + Math.sin(time * 5) * 1.5, 0, 6.283);
            g.stroke();
            g.setLineDash([]);
          }
          const sh = q.look === "afraid" || q.shake && ev ? Math.sin(time * 62) * 1.2 : 0, k = 1 + q.up * 0.14, br = Math.sin(time * 1.9 + q.bl) * 0.012;
          g.save();
          g.translate(x + sh + lx + (on ? R.roll * 24 : 0), y + ly - q.up * 20 + 26);
          g.rotate(on ? R.roll * 0.5 + R.yaw : clamp(q.vx * 7e-4, -0.3, 0.3));
          g.scale(k * (1 - q.sq * 0.6 - br), k * (1 + q.sq + br));
          const z = SLIM.has(q.k) ? 82 : 72;
          g.drawImage(I[`r_${q.k}_${q.look}`] || I[`r_${q.k}_calm`], -z / 2, z === 82 ? -70 : -62, z, z);
          g.restore();
          dots(x + sh, y + r * 0.98 - q.up * 20 + 1, q.w);
        }
        function draw() {
          g.setTransform(K, 0, 0, K, 0, 0);
          g.clearRect(0, 0, 430, 932);
          const x = RX + R.x, y = R.y, sg = (k) => k * cur * 0.075 * (grab ? 0.45 : 1) * (1 + 0.25 * Math.sin(time * 2.6)) * 0.5, d = deck(), load = L(d) + Rt(d), u = y - HS + 2, b = y + HS - 2;
          rope(RX, 214, x, u, sg(Math.max(0, u - 214)));
          rope(x, b, RX, 752, sg(Math.max(0, 752 - b)));
          g.drawImage(I.r_rope_stake, RX - 15, 196, 30, 30);
          g.drawImage(I.r_rope_stake, RX - 15, 736, 30, 30);
          g.save();
          g.translate(x + 5, y + 13 - R.sink * 5);
          g.rotate(R.yaw);
          g.globalAlpha = 0.36 - R.sink * 0.07;
          g.fillStyle = "#06303a";
          g.beginPath();
          g.roundRect(-HS, -HS, HS * 2, HS * 2, 12);
          g.fill();
          g.restore();
          g.save();
          g.translate(x, y + R.sink * 4);
          g.rotate(R.yaw);
          g.transform(1, R.roll * 0.75, 0, 1, 0, 0);
          g.drawImage(I.r_raft, -HS, -HS, HS * 2, HS * 2);
          for (let i = 0; i < 4; i++) {
            const [a2, c] = SEAT[i];
            if (drag && drag.c === i) {
              g.fillStyle = "#ffe9a888";
              g.beginPath();
              g.arc(a2, c, 30, 0, 6.283);
              g.fill();
            }
            if (hint && hint.c[i] >= 0 && d[i]?.n !== hint.c[i]) {
              g.globalAlpha = 0.5;
              g.drawImage(I[`r_${T[hint.c[i]].k}_calm`], a2 - 30, c - 30, 60, 60);
              g.globalAlpha = 1;
              g.strokeStyle = "#ffd23c";
              g.lineWidth = 2.5;
              g.setLineDash([5, 5]);
              g.beginPath();
              g.arc(a2, c, 31, 0, 6.283);
              g.stroke();
              g.setLineDash([]);
            }
          }
          const a = Math.abs(R.roll), sd = Math.sign(R.roll), wash = t === "night" ? "#17505fcc" : "#57b0adcc";
          if (a > 0.085) {
            const wv = clamp((a - 0.085) * 260, 0, 38);
            g.fillStyle = wash;
            g.beginPath();
            g.moveTo(sd * HS, -HS);
            for (let i = 0; i <= 8; i++) g.lineTo(sd * (HS - wv + Math.sin(time * 5 + i) * 3), -HS + i * HS / 4);
            g.lineTo(sd * HS, HS);
            g.closePath();
            g.fill();
            g.strokeStyle = "#e8fbf6cc";
            g.lineWidth = 2.2;
            g.beginPath();
            for (let i = 0; i <= 8; i++) g.lineTo(sd * (HS - wv + Math.sin(time * 5 + i) * 3), -HS + i * HS / 4);
            g.stroke();
          }
          if (R.sink > 1.1) {
            g.strokeStyle = wash;
            g.lineWidth = clamp((R.sink - 1) * 26, 0, 22);
            g.beginPath();
            g.roundRect(-HS + 2, -HS + 2, HS * 2 - 4, HS * 2 - 4, 10);
            g.stroke();
          }
          g.restore();
          rope(x, u + 2, x, b - 2, 0);
          const z = T.filter((q) => q !== drag?.t).sort((a2, b2) => a2.y - b2.y);
          for (const q of z) pass(q);
          g.drawImage(I[grab ? "r_handle_pulled" : "r_handle_normal"], x - 17, y + R.sink * 4 - 18, 34, 34);
          dots(x + 46, y + (y > 480 ? -HS - 9 : HS + 11) + R.sink * 4, st.lim, load, load > st.lim);
          if (hint && at != null) {
            const s = hint.t > at ? -1 : 1, q = y + s * (HS + 30 + Math.sin(time * 5) * 5);
            g.strokeStyle = "#ffd23c";
            g.lineWidth = 7;
            g.lineCap = g.lineJoin = "round";
            g.beginPath();
            g.moveTo(x - 15, q - s * 13);
            g.lineTo(x, q);
            g.lineTo(x + 15, q - s * 13);
            g.stroke();
          }
          if (drag) pass(drag.t);
        }
        function loop(now) {
          if (dead) return;
          acc += Math.min(0.05, (now - last) / 1e3 || 0);
          last = now;
          while (acc >= 1 / 120) {
            step(1 / 120);
            acc -= 1 / 120;
          }
          hum.set(Math.min(0.055, 3e-3 + Math.abs(R.v) * 9e-5), 700 + Math.abs(R.v));
          faces();
          draw();
          requestAnimationFrame(loop);
        }
        self.door.after(Promise.all(need.map((n2) => new Promise((r) => {
          const i = new Image();
          i.onload = i.onerror = () => {
            I[n2] = i;
            r();
          };
          i.src = pic(n2);
        })))).then(() => {
          if (dead) return;
          ready = true;
          last = performance.now();
          requestAnimationFrame(loop);
        });
        let pid = null, sx, sy, mv;
        const pt = (e) => {
          const r = cv.getBoundingClientRect();
          return [(e.clientX - r.left) / scale, (e.clientY - r.top) / scale];
        }, nearSeat = (x, y) => {
          let c = -1, m = 50;
          SEAT.forEach(([a, b], i) => {
            const e = Math.hypot(x - RX - R.x - a, y - R.y - b);
            if (e < m) {
              m = e;
              c = i;
            }
          });
          return c;
        };
        cv.onpointerdown = (e) => {
          snd.wake();
          if (!ready || pid != null || ev || won || auto != null || shown) return;
          const [x, y] = pt(e);
          pid = e.pointerId;
          cv.setPointerCapture(pid);
          sx = x;
          sy = y;
          mv = 0;
          if (at != null && Math.abs(R.y - stops[at]) < 8 && Math.hypot(x - RX - R.x, y - R.y) > 18) {
            let b = null, m = 1e9;
            for (const q of T) {
              if (q.reg !== at) continue;
              const d = Math.hypot(x - q.x, y - q.y);
              if (d < 36 && d < m) {
                m = d;
                b = q;
              }
            }
            if (b) {
              drag = { t: b, x, y: y + 22, c: -1 };
              voice(b);
              return;
            }
          }
          grab = { y, o: y - R.y };
        };
        cv.onpointermove = (e) => {
          if (e.pointerId !== pid) return;
          const [x, y] = pt(e);
          mv = Math.max(mv, Math.hypot(x - sx, y - sy));
          if (drag) {
            drag.x = x;
            drag.y = y;
            drag.c = mv > 8 ? nearSeat(x, y - 22) : -1;
          } else if (grab) grab.y = y;
        };
        cv.onpointerup = cv.onpointercancel = (e) => {
          if (e.pointerId !== pid) return;
          pid = null;
          if (drag) {
            const q = drag.t, c = drag.c;
            drag = null;
            q.u0 = mv > 8 ? q.up : 0;
            if (at == null) return hop(q);
            if (mv <= 8) {
              if (q.cell >= 0) {
                q.cell = -1;
                q.reg = at;
                hop(q);
              } else {
                const d = deck(), f = [0, 1, 2, 3].filter((i) => !d[i]);
                if (!f.length) return hop(q);
                const l = L(d), r = Rt(d), bad = (i) => NEXT.some((p) => p.includes(i) && d[p[0] === i ? p[1] : p[0]] && foe(d[p[0] === i ? p[1] : p[0]].k, q.k)) ? 10 : 0;
                f.sort((a, b) => (a % 2 ? r : l) + bad(a) - (b % 2 ? r : l) - bad(b));
                place(q, f[0]);
              }
            } else if (c >= 0) place(q, c);
            else {
              q.cell = -1;
              q.reg = at;
              hop(q);
            }
            keep();
            return;
          }
          if (grab) {
            if (mv < 6 && at != null && Math.hypot(sx - RX - R.x, sy - R.y) < 24) {
              T.filter((q) => q.cell >= 0).forEach((q) => {
                q.cell = -1;
                hop(q);
              });
              keep();
            }
            grab = null;
          }
        };
        const dk = t === "day";
        tool("undo", 75, ui.word("undo"), () => {
          if (won || shown || !hist.length) return;
          const s = hist.pop();
          if (at != null) trips = Math.max(0, trips - Math.abs(at - s.at));
          snd.tap();
          restore(s);
        }, dk);
        tool("reset", 129, ui.word("reset"), () => {
          if (won || shown) return;
          hist = [];
          trips = 0;
          snd.tap();
          restore({ p: st.on.map((r) => [r, -1]), at: st.at });
        }, dk);
        tool("hint", 302, ui.word("hint"), () => {
          if (won || shown) return;
          if (at == null) return say(ui.word("dockFirst"));
          const h = route(st, T.map((q) => q.reg), at);
          if (!h) return;
          hint = h[0];
          say((hint.m ? ui.word("seat") : ui.word("pull")) + (hint.t > at ? ui.word("up") : ui.word("down")), 3200);
        }, dk);
        muteTool(355, dk);
        keep();
        return {
          stop() {
            dead = true;
            hum.stop();
          },
          get s() {
            return { at, trips, won, y: R.y, stops, RX, x: R.x, ev: !!ev, look: T.map((q) => q.look), T: T.map((q) => ({ k: q.k, x: q.x, y: q.y, reg: q.reg, cell: q.cell, h: q.h })) };
          },
          plan: () => route(st, T.map((q) => q.reg), at),
          async solve() {
            if (won || shown || at == null) return;
            shown = true;
            const p = route(st, T.map((q) => q.reg), at);
            for (const s of p) {
              for (const q of T) if (q.cell >= 0 && !(s.m >> q.n & 1)) {
                q.cell = -1;
                hop(q);
              }
              s.c.forEach((i, c) => {
                if (i >= 0 && T[i].cell !== c) {
                  T[i].cell = c;
                  T[i].reg = at;
                  hop(T[i]);
                }
              });
              await wait(520);
              if (dead) return;
              auto = stops[s.t];
              while (at !== s.t) {
                await wait(40);
                if (dead) return;
              }
              await wait(160);
            }
          }
        };
      }
    };
  }
});

// ../../../tmp/mind-release/games/river/main.js
import { start } from "../../engines/city/1/shell.js";

// ../../../tmp/mind-release/games/river/stages.js
var stages_default = [
  { "mark": "waves arrow", "it": ["sheep", "dog", "fox", "cat", "hen"], "lim": 5, "N": 2, "par": 9, "at": 0, "on": [0, 0, 0, 0, 0], "cur": 0.55, "side": 0 },
  { "mark": "leaf waves", "it": ["wolf", "dog", "fox", "cat", "grass"], "lim": 5, "N": 2, "par": 9, "at": 0, "on": [0, 0, 0, 0, 0], "cur": -0.72, "side": 0 },
  { "mark": "rings leaf", "it": ["wolf", "sheep", "dog", "mouse", "grass", "corn"], "lim": 5, "N": 3, "par": 10, "at": 0, "on": [0, 0, 0, 0, 0, 0], "cur": 0.89, "side": 1 },
  { "mark": "house waves", "it": ["sheep", "dog", "cat", "hen", "mouse", "corn"], "lim": 5, "N": 3, "par": 10, "at": 0, "on": [0, 0, 0, 0, 0, 0], "cur": -1.06, "side": 1 },
  { "mark": "crate waves", "it": ["sheep", "dog", "cat", "hen", "corn", "cheese"], "lim": 5, "N": 3, "par": 10, "at": 0, "on": [0, 0, 0, 0, 0, 0], "cur": 1.23, "side": 0 },
  { "mark": "crate rings", "it": ["wolf", "dog", "fox", "cat", "mouse", "cheese"], "lim": 5, "N": 2, "par": 11, "at": 0, "on": [0, 0, 0, 0, 0, 0], "cur": -0.55, "side": 0 },
  { "mark": "moon leaf", "it": ["wolf", "dog", "fox", "cat", "grass"], "lim": 5, "N": 3, "par": 12, "at": 0, "on": [0, 0, 0, 0, 0], "cur": 0.72, "side": 1 },
  { "mark": "arrow crate", "it": ["wolf", "sheep", "dog", "hen", "grass", "cheese"], "lim": 6, "N": 3, "par": 12, "at": 2, "on": [2, 2, 0, 0, 0, 0], "cur": -0.89, "side": 1 },
  { "mark": "split waves", "it": ["wolf", "dog", "cat", "mouse", "grass", "corn"], "lim": 5, "N": 3, "par": 12, "at": 2, "on": [0, 2, 2, 0, 0, 0], "cur": 1.06, "side": 0 },
  { "mark": "split arrow", "it": ["wolf", "sheep", "dog", "grass", "corn", "cheese"], "lim": 5, "N": 3, "par": 12, "at": 0, "on": [1, 0, 0, 2, 2, 0], "cur": -1.23, "side": 0 },
  { "mark": "wind waves", "it": ["wolf", "sheep", "dog", "hen", "mouse", "grass"], "lim": 5, "N": 3, "par": 12, "at": 0, "on": [1, 0, 0, 2, 0, 2], "cur": 0.55, "side": 1 },
  { "mark": "split gauge", "it": ["wolf", "sheep", "dog", "mouse", "grass", "corn"], "lim": 6, "N": 3, "par": 12, "at": 2, "on": [2, 2, 0, 0, 0, 0], "cur": -0.72, "side": 1 },
  { "mark": "tree waves", "it": ["wolf", "sheep", "dog", "mouse", "grass", "cheese"], "lim": 5, "N": 3, "par": 12, "at": 0, "on": [1, 0, 0, 1, 2, 0], "cur": 0.89, "side": 0 },
  { "mark": "crate leaf", "it": ["wolf", "sheep", "dog", "hen", "corn", "cheese"], "lim": 5, "N": 3, "par": 12, "at": 0, "on": [1, 0, 0, 2, 0, 2], "cur": -1.06, "side": 0 },
  { "mark": "leaf moon", "it": ["wolf", "dog", "fox", "cat", "grass", "corn"], "lim": 5, "N": 3, "par": 12, "at": 2, "on": [0, 2, 2, 0, 0, 0], "cur": 1.23, "side": 1 },
  { "mark": "rings drop", "it": ["wolf", "sheep", "dog", "mouse", "corn", "cheese"], "lim": 5, "N": 3, "par": 12, "at": 0, "on": [1, 0, 0, 1, 2, 0], "cur": -0.55, "side": 1 },
  { "mark": "sun waves", "it": ["wolf", "dog", "fox", "mouse", "cheese"], "lim": 5, "N": 2, "par": 13, "at": 0, "on": [0, 0, 0, 0, 0], "cur": 0.72, "side": 0 },
  { "mark": "cross waves", "it": ["wolf", "sheep", "cat", "mouse"], "lim": 5, "N": 3, "par": 14, "at": 0, "on": [0, 0, 0, 0], "cur": -0.89, "side": 0 },
  { "mark": "tank waves", "it": ["wolf", "sheep", "cat", "mouse"], "lim": 6, "N": 3, "par": 14, "at": 0, "on": [0, 0, 0, 0], "cur": 1.06, "side": 1 },
  { "mark": "arrow waves", "it": ["wolf", "dog", "fox", "cat", "hen"], "lim": 5, "N": 3, "par": 14, "at": 0, "on": [0, 0, 2, 2, 1], "cur": -1.23, "side": 1 },
  { "mark": "waves wind", "it": ["sheep", "dog", "fox", "cat", "grass"], "lim": 5, "N": 3, "par": 14, "at": 0, "on": [0, 0, 2, 2, 1], "cur": 0.55, "side": 0 },
  { "mark": "moon waves", "it": ["wolf", "dog", "fox", "cat", "mouse"], "lim": 5, "N": 3, "par": 16, "at": 2, "on": [0, 0, 2, 1, 0], "cur": -0.72, "side": 0 },
  { "mark": "mirror arrow", "it": ["sheep", "dog", "fox", "cat", "cheese"], "lim": 5, "N": 3, "par": 16, "at": 2, "on": [0, 0, 2, 1, 0], "cur": 0.89, "side": 1 },
  { "mark": "ship crate", "it": ["wolf", "dog", "fox", "cat", "hen", "corn"], "lim": 5, "N": 3, "par": 16, "at": 0, "on": [0, 0, 0, 0, 0, 0], "cur": -1.06, "side": 1 },
  { "mark": "compass waves", "it": ["sheep", "dog", "fox", "cat", "hen", "corn"], "lim": 5, "N": 3, "par": 16, "at": 2, "on": [0, 0, 2, 2, 0, 1], "cur": 1.23, "side": 0 },
  { "mark": "gear waves", "it": ["wolf", "dog", "fox", "cat", "hen", "corn"], "lim": 5, "N": 3, "par": 16, "at": 2, "on": [0, 0, 1, 1, 2, 0], "cur": -0.55, "side": 0 },
  { "mark": "house leaf", "it": ["sheep", "dog", "fox", "cat", "hen", "corn"], "lim": 5, "N": 3, "par": 16, "at": 0, "on": [0, 0, 0, 0, 0, 0], "cur": 0.72, "side": 1 },
  { "mark": "sail waves", "it": ["wolf", "dog", "fox", "hen", "corn"], "lim": 5, "N": 3, "par": 20, "at": 0, "on": [0, 0, 0, 0, 0], "cur": -0.89, "side": 1 },
  { "mark": "moon ship", "it": ["sheep", "dog", "fox", "hen", "corn"], "lim": 5, "N": 3, "par": 20, "at": 0, "on": [0, 0, 0, 0, 0], "cur": 1.06, "side": 0 },
  { "mark": "crown waves", "it": ["sheep", "dog", "fox", "mouse", "cheese"], "lim": 5, "N": 3, "par": 20, "at": 0, "on": [0, 0, 0, 0, 0], "cur": -1.23, "side": 0 }
];

// ../../../tmp/mind-release/games/river/text.js
var text_default = {
  goal: "اعبر بالجميع إلى الضفة البعيدة",
  won: "وصل الجميع بسلام",
  unit: "رحلة",
  names: ["العبور الأول", "حزمة العشب", "محطة الجزيرة", "مزرعة الضفة", "سوق القرية", "ستة على الطوف", "ذئب هادئ", "العودة بالحمولة", "ضفتان وجزيرة", "نصف الطريق", "ريح جانبية", "ميزان الطوف", "جار الجزيرة", "سلة الذرة", "العشب والذئب", "قرص الجبن", "عبور الفجر", "الثنائي العنيد", "حمولة ثقيلة", "مطاردة النهر", "التيار المعاكس", "ليلة على الجزيرة", "تبادل المواقع", "قافلة النهر", "متفرقون", "رتّب الجميع", "المزرعة كاملة", "الحبل الطويل", "عبور القمر", "ربّان النهر"],
  help: "أركب الركاب بالسحب أو اللمس، ثم اسحب الطوف على الحبل. النقاط هي الوزن: لا تتجاوز حد الطوف، ووازن بين يمينه ويساره. الأعداء في الأعلى لا يتجاورون على الطوف، ولا يبقون معًا بدونك. لمس المقبض يُنزل الجميع.",
  tilt: "الطوف يميل. وازن بين الجهتين",
  heavy: (n) => `الحمولة ثقيلة. أقصى وزن ${n} نقاط`,
  undo: "تراجع",
  reset: "إعادة",
  hint: "تلميح",
  dockFirst: "أوصل الطوف إلى الرصيف أولًا",
  seat: "أركب أصحاب الحلقة الصفراء، ثم اسحب ",
  pull: "اسحب الطوف فارغًا ",
  up: "للأعلى",
  down: "للأسفل",
  why: { "wolf-sheep": "الذئب يتربص بالخروف", "wolf-hen": "الذئب يتربص بالدجاجة", "fox-hen": "الثعلب يتربص بالدجاجة", "dog-cat": "الكلب سيطارد القطة", "dog-fox": "الكلب سيطارد الثعلب", "cat-mouse": "القطة تتربص بالفأر", "sheep-grass": "الخروف سيأكل العشب", "hen-corn": "الدجاجة ستأكل الذرة", "mouse-cheese": "الفأر سيأكل الجبن" }
};

// ../../../tmp/mind-release/games/river/main.js
start({ stages: stages_default, text: text_default, look: () => Promise.resolve().then(() => (init_look_modern(), look_modern_exports)) });
