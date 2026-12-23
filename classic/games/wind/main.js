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

// ../../../tmp/mind-release/games/wind/rules.js
function fly(s, h) {
  h = h.slice();
  let q = s.start, d = 0, m = 0;
  const seen = /* @__PURE__ */ new Set(), path = [{ q, d, m }];
  for (; ; ) {
    const v = s.vanes.indexOf(q);
    if (v >= 0) d = h[v];
    path[path.length - 1].out = d;
    const k = q * 4 + d + ":" + m + ":" + h.slice(0, s.spin).join("");
    if (v >= 0 && v < s.spin) h[v] = (h[v] + 1) % 4;
    if (seen.has(k)) return { path, end: "loop" };
    seen.add(k);
    const r = (q / 6 | 0) + D[d][0], c = q % 6 + D[d][1], n = r * 6 + c;
    if (r < 0 || c < 0 || r > 9 || c > 5) return { path, end: "edge" };
    if (s.walls.includes(n)) return { path, end: "wall" };
    if (n === s.goal) {
      if (d) return { path, end: "side" };
      if (m !== 3) return { path, end: "miss" };
      path.push({ q: n, d, m });
      return { path, end: "win" };
    }
    const w = s.stamps.indexOf(n);
    if (w >= 0) m |= 1 << w;
    path.push({ q: n, d, m });
    q = n;
  }
}
var D;
var init_rules = __esm({
  "../../../tmp/mind-release/games/wind/rules.js"() {
    D = [[-1, 0], [0, 1], [1, 0], [0, -1]];
  }
});

// ../../../tmp/mind-release/games/wind/look-modern.js
var look_modern_exports = {};
__export(look_modern_exports, {
  default: () => look_modern_default
});
import { $, clamp, wait, snd, buzz, still, scene, el, im, pic, say, tool, muteTool, fx, glow, scale } from "../../engines/city/1/base.js";
var X, Y, C, cx, cy, look_modern_default;
var init_look_modern = __esm({
  "../../../tmp/mind-release/games/wind/look-modern.js"() {
    init_rules();
    X = 35;
    Y = 122;
    C = 60;
    cx = (q) => X + (q % 6 + 0.5) * C;
    cy = (q) => Y + ((q / 6 | 0) + 0.5) * C;
    look_modern_default = {
      /** one stage on the stage. ui: words, the kept half-played state, the counter, the win */
      create(st, idx, ui) {
        const t = scene("wind"), mid = ui.mid, NS = "http://www.w3.org/2000/svg";
        let h = (mid ? mid.h : st.init).slice(), ang = h.map((x) => x * 90), av = h.map(() => 0), aa = ang.slice(), ex = h.map(() => 0), log = [], tries = mid?.tries || 0, busy = false, dead = false, shown = false, boost = 1, raf = 0, last = 0;
        const svg = document.createElementNS(NS, "svg");
        svg.setAttribute("viewBox", "0 0 430 932");
        svg.setAttribute("class", "trail");
        svg.innerHTML = '<path id="t1"/><path id="t2"/>';
        $("sc").append(svg);
        const z = (e, v) => (e.style.zIndex = v, e);
        z(im("w_launch", cx(st.start) - 31, cy(st.start) - 31, 62, 62), 2).className = "nt";
        st.walls.forEach((q, i) => z(im(i % 2 ? "w_chimney_round" : "w_chimney_square", cx(q) - 28, cy(q) - 31, 56, 56), 3).className = "nt");
        const stamps = st.stamps.map((q, i) => z(im(`w_stamp_${i ? "moon" : "sun"}_active`, cx(q) - 25, cy(q) - 25, 50, 50), 2));
        const hx = X + st.goal % 6 * C, hy = Y + C - 93.33;
        z(im("w_mail_interior_" + t, hx, hy, 60, 93.33), 4);
        const door = z(im("w_mail_doors_closed_" + t, hx, hy, 60, 93.33), 6);
        door.className = "door";
        z(im("w_mail_front_" + t, hx, hy, 60, 93.33), 7);
        const shade = z(im("w_plane", 0, 0, 44, 54), 5);
        shade.className = "shade";
        const plane = z(im("w_plane", 0, 0, 44, 54), 8);
        const vs = st.vanes.map((q, i) => {
          const b = el("button", "vane");
          b.style.cssText = `left:${cx(q) - 30}px;top:${cy(q) - 30}px`;
          b.ariaLabel = ui.word("vane");
          im("w_vane_base", 0, 0, 60, 60, b);
          if (i < st.spin) {
            b.classList.add("spin");
            b.insertAdjacentHTML("beforeend", '<svg viewBox="0 0 60 60"><path d="M30 3.500A26.500 26.500 0 0 1 56.500 30M30 56.500A26.500 26.500 0 0 1 3.500 30"/><path class="h" d="M51 27h11l-5.500 8zM-2 33h11l-5.500-8z"/></svg>');
          }
          im("w_vane_arrow_north", 0, 0, 60, 60, b);
          b.onpointerdown = () => {
            if (busy) {
              boost = 2.4;
              return;
            }
            snd.wake();
            log.push(i);
            turn(i, 1);
            snd.tone(560, 500, 0.05, 0, "triangle", 0.22);
            snd.tone(1250, 1050, 0.04, 0.035, "sine", 0.1);
            snd.air(900, 1500, 0.12, 0.01, 0.08);
            buzz(6);
            reset();
            keep();
          };
          return b;
        });
        const keep = () => shown || ui.keep({ h, tries });
        function turn(i, n) {
          h[i] = (h[i] + n + 4) % 4;
          ang[i] += n * 90;
          run();
        }
        function run() {
          if (!raf && !dead) {
            last = performance.now();
            raf = requestAnimationFrame(spin);
          }
        }
        function spin(now) {
          raf = 0;
          if (dead) return;
          const dt = Math.min(0.03, (now - last) / 1e3);
          last = now;
          let live = false;
          for (let i = 0; i < h.length; i++) {
            const e = ang[i] + ex[i] * 90 - aa[i];
            if (Math.abs(e) + Math.abs(av[i]) > 0.3) {
              for (let k = 0; k < 3; k++) {
                av[i] += ((ang[i] + ex[i] * 90 - aa[i]) * 520 - av[i] * 24) * dt / 3;
                aa[i] += av[i] * dt / 3;
              }
              live = true;
            } else {
              aa[i] = ang[i] + ex[i] * 90;
              av[i] = 0;
            }
            vs[i].lastChild.style.transform = `rotate(${aa[i]}deg)`;
          }
          if (live) raf = requestAnimationFrame(spin);
        }
        vs.forEach((b, i) => {
          b.lastChild.style.transform = `rotate(${aa[i]}deg)`;
        });
        function pose(x, y, a, s = 1, alt = 1, bank = 0, o = 1) {
          plane.style.transform = `translate(${x - 22}px,${y - 27 - alt * 7}px) rotate(${a}deg) scale(${s * (1 - Math.abs(bank) * 0.28)},${s}) skewY(${bank * 9}deg)`;
          plane.style.opacity = o;
          shade.style.transform = `translate(${x - 22 + alt * 6}px,${y - 27 + alt * 9}px) rotate(${a}deg) scale(${s * 0.92 * (1 - Math.abs(bank) * 0.28)},${s * 0.92})`;
          shade.style.opacity = o * 0.3;
        }
        const trail = (d) => {
          $("t1").setAttribute("d", d);
          $("t2").setAttribute("d", d);
        };
        function reset() {
          pose(cx(st.start), cy(st.start), 0, 1, 0.15);
          trail("");
          ex.fill(0);
          run();
          door.classList.remove("up");
          stamps.forEach((s, i) => {
            s.src = pic(`w_stamp_${i ? "moon" : "sun"}_active`);
            s.style.transform = "";
          });
        }
        reset();
        ui.moves(tries);
        if (st.spin && !ui.flag("spin")) {
          ui.flag("spin", 1);
          setTimeout(() => {
            if (!dead) say(ui.word("gold"), 5200);
          }, 500);
        }
        function track(P, end) {
          const pts = [];
          let a0 = 0;
          const add = (x, y, a, i) => pts.push([x, y, a, i]);
          const e = P[P.length - 1];
          for (let i = 0; i < P.length; i++) {
            const { q, out } = P[i], x = cx(q), y = cy(q), inn = i ? P[i].d : 0, o = out ?? inn, di = D[inn], dq = D[o], R = 23;
            if (i) for (let k = R + 14; k >= R; k -= 2) add(x - di[1] * k, y - di[0] * k, inn, i);
            if (i === P.length - 1 && end === "win") {
              for (let k = R; k > -2; k -= 2) add(x - di[1] * k, y - di[0] * k, inn, i);
              break;
            }
            if (!i) {
              add(x, y, 0, 0);
              if (o !== 0) add(x, y, o, 0);
              for (let k = 0; k < R; k += 2) add(x + dq[1] * k, y + dq[0] * k, o, 0);
              continue;
            }
            const ax = x - di[1] * R, ay = y - di[0] * R, bx = x + dq[1] * R, by = y + dq[0] * R;
            for (let k = 0; k <= 22; k++) {
              const u = k / 22, w = 1 - u;
              add(w * w * ax + 2 * w * u * x + u * u * bx, w * w * ay + 2 * w * u * y + u * u * by, null, i);
            }
          }
          if (end !== "win" && end !== "loop") {
            const d = D[e.out], n = end === "edge" ? 26 : 12, x = cx(e.q) + d[1] * 23, y = cy(e.q) + d[0] * 23;
            for (let k = 2; k <= n; k += 2) add(x + d[1] * k, y + d[0] * k, e.out, P.length - 1);
          }
          return pts;
        }
        async function launch() {
          if (busy) return;
          reset();
          busy = true;
          boost = 1;
          tries++;
          ui.moves(tries);
          keep();
          $("sc").classList.add("fly");
          const hum = snd.hum("wind");
          snd.air(500, 2600, 0.5, 0, 0.42);
          snd.tone(300, 520, 0.2, 0, "triangle", 0.14);
          fx.burst(cx(st.start), cy(st.start) + 14, 12, { v: 50, r: 4, grow: 2, life: 0.6, a: 0.45, col: "#fff1dd" });
          const f = fly(st, h), P = f.path, T = track(P, f.end);
          let s = 0, ha = 0, hv = 0, got = 0, cell = 0, dstr = `M${T[0][0]} ${T[0][1]}`, lp = 0, alt = 0.15, prev = performance.now(), bank = 0;
          await new Promise((done) => {
            const go = (now) => {
              if (dead) return done();
              const dt = Math.min(0.04, (now - prev) / 1e3);
              prev = now;
              alt = Math.min(1, alt + dt * 2.2);
              const v = 72 * boost * (still() ? 1.8 : 1) * (0.55 + alt * 0.45) * (1 - Math.min(0.28, Math.abs(bank) * 0.3));
              s = Math.min(T.length - 1, s + v * dt);
              const i = s | 0, u = s - i, A = T[i], B = T[Math.min(T.length - 1, i + 1)], x = A[0] + (B[0] - A[0]) * u, y = A[1] + (B[1] - A[1]) * u;
              let want = Math.hypot(B[0] - A[0], B[1] - A[1]) > 0.01 ? Math.atan2(B[0] - A[0], A[1] - B[1]) * 57.296 : ha;
              want = ha + ((want - ha + 540) % 360 + 360) % 360 - 180;
              hv += ((want - ha) * 420 - hv * 36) * dt;
              ha += hv * dt;
              bank += (clamp(hv / 420, -1, 1) - bank) * Math.min(1, dt * 12);
              const goalLeg = f.end === "win" && A[3] === P.length - 1, near = goalLeg ? clamp(1 - Math.hypot(cx(st.goal) - x, cy(st.goal) - y) / 34, 0, 1) : 0;
              pose(x, y + near * 10, ha, 1 - near * 0.45, alt * (1 - near * 0.8) + Math.sin(now / 160) * 0.12, bank);
              hum.set(0.12 + Math.abs(bank) * 0.3, 620 + boost * 160 + Math.abs(bank) * 500);
              if (i - lp > 2) {
                for (let k = lp + 1; k <= i; k++) dstr += `L${T[k][0].toFixed(1)} ${T[k][1].toFixed(1)}`;
                lp = i;
                trail(dstr);
                if (Math.random() < 0.3) fx.add({ x, y: y - 4, r: 2, grow: 2, life: 0.7, a: 0.4, col: "#fff7e4" });
              }
              if (A[3] !== cell) cell = A[3];
              const c = P[cell];
              if (Math.hypot(x - cx(c.q), y - cy(c.q)) < 14) {
                if (c.m !== got && c.m) {
                  const w = (c.m ^ got) === 1 ? 0 : 1;
                  got = c.m;
                  stamps[w].src = pic(`w_stamp_${w ? "moon" : "sun"}_collected`);
                  stamps[w].animate?.([{ transform: "scale(1)" }, { transform: "scale(1.35)" }, { transform: "scale(1)" }], 360);
                  fx.burst(cx(c.q), cy(c.q), 16, { v: 90, r: 3, life: 0.7, col: w ? ["#cfc4ff", "#fff"] : ["#ffd367", "#fff3c4"] });
                  snd.tone(w ? 990 : 784, w ? 1320 : 1047, 0.18, 0, "sine", 0.26);
                  snd.tone(300, 210, 0.07, 0, "triangle", 0.3);
                  buzz(10);
                  if (got === 3) {
                    door.classList.add("up");
                    snd.tone(240, 330, 0.3, 0.15, "triangle", 0.16);
                    snd.air(600, 350, 0.3, 0.15, 0.14);
                  }
                }
                const v2 = st.vanes.indexOf(c.q);
                if (v2 >= 0 && c.k !== 1) {
                  c.k = 1;
                  if (v2 < st.spin) {
                    ex[v2]++;
                    snd.tone(480, 620, 0.09, 0, "triangle", 0.2);
                  } else av[v2] += 260;
                  run();
                  snd.tone(700, 640, 0.05, 0, "triangle", 0.1);
                }
              }
              s < T.length - 1 ? requestAnimationFrame(go) : done();
            };
            requestAnimationFrame(go);
          });
          hum.set(0);
          hum.stop();
          if (dead) return;
          if (f.end === "win") {
            pose(cx(st.goal), cy(st.goal) - 4, 0, 0.4, 0, 0, 0);
            snd.tone(420, 300, 0.1, 0, "triangle", 0.3);
            fx.party(cx(st.goal), cy(st.goal) + 10);
            await wait(500);
            if (!dead) ui.win(tries, 1, shown);
            return;
          }
          const E = T[T.length - 1];
          say({ edge: ui.word("edge"), wall: ui.word("wall"), loop: ui.word("loop"), miss: ui.word("miss"), side: ui.word("side") }[f.end]);
          snd.tone(420, 190, 0.35, 0, "triangle", 0.28);
          buzz(20);
          fx.burst(E[0], E[1], 14, { v: 80, r: 3, grow: 1, life: 0.6, a: 0.6, col: f.end === "wall" ? "#6b6660" : "#fff1dd" });
          const t0 = performance.now();
          await new Promise((r) => {
            const g = (n) => {
              if (dead) return r();
              const k = Math.min(1, (n - t0) / 750);
              pose(E[0] + Math.sin(k * 9) * 7 * (1 - k), E[1] + k * 16, ha + Math.sin(k * 11) * 26 * (1 - k * 0.4), 1 - k * 0.15, 1 - k, Math.sin(k * 9) * 0.5, 1 - Math.max(0, k - 0.75) * 3);
              k < 1 ? requestAnimationFrame(g) : r();
            };
            requestAnimationFrame(g);
          });
          if (dead) return;
          const keepLine = dstr;
          await wait(350);
          if (dead) return;
          reset();
          trail(keepLine);
          busy = false;
          $("sc").classList.remove("fly");
        }
        $("sc").onpointerdown = () => {
          if (busy) boost = 2.4;
        };
        tool("undo", 75, ui.word("undo"), () => {
          if (busy || !log.length) return;
          turn(log.pop(), -1);
          snd.tap();
          reset();
          keep();
        });
        tool("reset", 129, ui.word("reset"), () => {
          if (busy) return;
          log = [];
          h.forEach((v, i) => turn(i, (st.init[i] - v + 5) % 4 - 1));
          snd.tap();
          reset();
          keep();
        });
        tool("launch", 215, ui.word("launch"), launch, false, 1);
        tool("hint", 302, ui.word("hint"), () => {
          if (busy) return;
          const f = fly(st, h).path, bad = (i2) => st.sol[i2] >= 0 && h[i2] !== st.sol[i2], i = f.map((o) => st.vanes.indexOf(o.q)).find((i2) => i2 >= 0 && bad(i2)) ?? h.findIndex((_, j) => bad(j));
          if (i < 0) return say(ui.word("ready"));
          glow(vs[i]);
          say(ui.word("check"));
        });
        muteTool(355);
        return {
          stop() {
            dead = true;
            cancelAnimationFrame(raf);
            $("sc").onpointerdown = null;
            $("sc").classList.remove("fly");
          },
          get s() {
            return { h, busy };
          },
          async solve() {
            if (busy) return;
            shown = true;
            reset();
            for (let i = 0; i < h.length; i++) if (st.sol[i] >= 0 && h[i] !== st.sol[i]) {
              turn(i, (st.sol[i] - h[i] + 5) % 4 - 1);
              snd.tap();
              await wait(130);
              if (dead) return;
            }
            await wait(300);
            if (!dead) launch();
          }
        };
      }
    };
  }
});

// ../../../tmp/mind-release/games/wind/main.js
import { start } from "../../engines/city/1/shell.js";

// ../../../tmp/mind-release/games/wind/stages.js
var stages_default = [
  { "mark": "letter wind", "start": 49, "goal": 3, "spin": 0, "vanes": [21, 12, 35, 30, 7, 36, 54, 27, 39, 33, 42, 55, 56, 58], "walls": [44, 29, 16, 24], "stamps": [32, 48], "sol": [0, -1, -1, 1, 2, 0, 0, 0, -1, 0, 0, 3, -1, -1], "init": [3, 0, 0, 3, 1, 3, 1, 2, 3, 2, 1, 0, 1, 3] },
  { "mark": "house chimney", "start": 51, "goal": 4, "spin": 0, "vanes": [16, 50, 3, 23, 7, 56, 26, 38, 44, 25, 57, 0, 54, 14], "walls": [37, 48, 59, 11], "stamps": [39, 9], "sol": [0, 0, 2, -1, -1, 0, 0, 0, 0, -1, 3, -1, -1, 1], "init": [3, 3, 3, 1, 1, 2, 3, 2, 3, 0, 0, 0, 0, 3] },
  { "mark": "sun letter", "start": 51, "goal": 1, "spin": 0, "vanes": [20, 16, 34, 50, 54, 27, 46, 57, 22, 40, 58, 38, 11, 31], "walls": [24, 55, 15, 14, 10, 29, 4], "stamps": [21, 28], "sol": [1, -1, 3, -1, -1, 2, 0, 1, 2, 3, 0, 0, -1, 0], "init": [3, 2, 0, 2, 1, 0, 1, 0, 1, 2, 3, 1, 0, 1] },
  { "mark": "chimney chimney", "start": 53, "goal": 4, "spin": 0, "vanes": [42, 45, 59, 18, 58, 36, 1, 44, 57, 17, 40, 43], "walls": [26, 6, 11, 8], "stamps": [41, 38], "sol": [0, 3, 3, -1, 3, 1, -1, 3, 0, 2, 0, 3], "init": [3, 2, 2, 0, 1, 3, 3, 0, 2, 0, 2, 0] },
  { "mark": "tower wind", "start": 51, "goal": 2, "spin": 0, "vanes": [47, 59, 46, 38, 14, 30, 23, 20, 36, 57, 21, 34], "walls": [28, 5, 3, 16, 43, 6, 24, 1, 7], "stamps": [53, 37], "sol": [3, 0, 0, 0, 0, 2, -1, 0, 1, 1, 2, 3], "init": [0, 1, 2, 1, 2, 0, 2, 1, 2, 2, 1, 0] },
  { "mark": "sun stamp", "start": 55, "goal": 2, "spin": 1, "vanes": [15, 43, 40, 46, 9, 11, 35, 25, 37, 47, 14, 45], "walls": [7, 22, 51, 3, 48, 18, 38], "stamps": [27, 17], "sol": [2, 1, -1, 1, 2, 3, 0, -1, -1, 0, 0, 1], "init": [1, 3, 2, 3, 3, 1, 3, 2, 2, 1, 3, 3] },
  { "mark": "moon stamp", "start": 56, "goal": 1, "spin": 1, "vanes": [13, 39, 51, 47, 17, 24, 0, 42, 32, 57, 12, 30, 43, 44], "walls": [33, 54, 9, 53, 48, 37, 34, 11, 58], "stamps": [36, 23], "sol": [3, -1, -1, 0, 3, 2, -1, 1, -1, -1, 2, 2, 1, 1], "init": [0, 1, 1, 2, 0, 1, 1, 3, 0, 0, 0, 0, 0, 0] },
  { "mark": "balcony leaf", "start": 55, "goal": 4, "spin": 1, "vanes": [19, 0, 24, 36, 1, 46, 59, 47, 20, 23, 45, 40, 11, 9], "walls": [32, 50, 52, 58], "stamps": [27, 13], "sol": [0, -1, -1, -1, 2, 0, -1, -1, 1, 0, 1, 0, 3, 2], "init": [2, 2, 2, 2, 3, 1, 1, 1, 3, 1, 2, 3, 0, 1] },
  { "mark": "compass wind", "start": 49, "goal": 4, "spin": 1, "vanes": [16, 27, 14, 13, 25, 46, 12, 57, 55, 8, 38, 32, 36], "walls": [3, 45, 17, 11, 54], "stamps": [30, 34], "sol": [2, -1, 1, 3, 0, 0, 2, -1, -1, -1, 0, 0, 1], "init": [1, 1, 0, 0, 1, 2, 3, 1, 1, 0, 3, 3, 0] },
  { "mark": "flag wind", "start": 48, "goal": 3, "spin": 1, "vanes": [23, 13, 47, 32, 19, 53, 7, 17, 54, 15, 6, 59, 58, 24], "walls": [51, 49, 34, 8, 57], "stamps": [16, 41], "sol": [2, 2, 0, -1, 1, -1, 2, 3, -1, 0, 1, -1, -1, 0], "init": [1, 0, 3, 0, 3, 0, 1, 0, 0, 3, 2, 3, 3, 2] },
  { "mark": "split arrow", "start": 59, "goal": 1, "spin": 1, "vanes": [44, 2, 19, 18, 31, 43, 39, 30, 56, 12, 47, 50, 23, 9], "walls": [15, 0, 40, 11, 17], "stamps": [24, 26], "sol": [0, 2, 0, 1, 3, 0, -1, 0, -1, -1, 3, 0, -1, -1], "init": [3, 1, 1, 0, 1, 1, 2, 2, 1, 1, 0, 3, 0, 3] },
  { "mark": "letter ship", "start": 59, "goal": 3, "spin": 1, "vanes": [31, 10, 45, 16, 11, 50, 39, 1, 41, 35, 43, 44, 27], "walls": [12, 20, 0, 22, 36, 17], "stamps": [7, 33], "sol": [0, -1, 0, -1, -1, -1, 0, 2, 0, 3, 1, 1, 0], "init": [1, 2, 3, 2, 2, 2, 3, 3, 1, 2, 3, 2, 3] },
  { "mark": "moon wind", "start": 57, "goal": 2, "spin": 1, "vanes": [43, 0, 55, 40, 58, 38, 53, 59, 35, 44, 33, 28, 1], "walls": [5, 27, 9, 36], "stamps": [47, 7], "sol": [0, -1, 0, -1, 3, 0, 2, 3, 2, 0, 1, -1, 2], "init": [2, 0, 2, 0, 0, 3, 3, 1, 0, 2, 3, 3, 1] },
  { "mark": "pen letter", "start": 56, "goal": 1, "spin": 2, "vanes": [40, 28, 17, 24, 22, 32, 58, 37, 16, 38, 25, 11, 3, 35], "walls": [51, 21, 45, 54], "stamps": [23, 52], "sol": [2, 2, 3, -1, 2, 1, 0, -1, 2, 0, 0, -1, -1, 0], "init": [0, 1, 0, 1, 0, 0, 3, 0, 0, 2, 1, 0, 3, 1] },
  { "mark": "clock tower", "start": 57, "goal": 1, "spin": 2, "vanes": [26, 30, 58, 45, 8, 25, 16, 32, 9, 21, 42, 17, 0], "walls": [55, 11, 10, 56], "stamps": [15, 18], "sol": [2, 0, -1, 0, 2, 0, -1, 3, 3, 0, 1, -1, 2], "init": [0, 2, 3, 3, 1, 2, 3, 0, 0, 1, 0, 0, 1] },
  { "mark": "house arrow", "start": 58, "goal": 1, "spin": 2, "vanes": [17, 5, 4, 36, 15, 19, 26, 43, 37, 12, 55, 11, 53, 50], "walls": [20, 32, 56, 49], "stamps": [23, 40], "sol": [2, 2, 1, 1, 3, 0, -1, -1, 0, 2, -1, 2, 0, -1], "init": [3, 1, 0, 2, 1, 1, 0, 0, 2, 0, 0, 3, 3, 0] },
  { "mark": "sail wind", "start": 50, "goal": 3, "spin": 2, "vanes": [22, 18, 12, 36, 7, 4, 33, 45, 16, 14, 48, 51, 58, 0], "walls": [13, 55, 1, 8, 5, 53], "stamps": [40, 20], "sol": [2, 2, -1, 2, -1, -1, 0, 0, 2, 1, 1, 0, 0, -1], "init": [3, 3, 3, 1, 3, 3, 2, 3, 1, 2, 2, 1, 1, 3] },
  { "mark": "key stamp", "start": 48, "goal": 2, "spin": 2, "vanes": [43, 36, 40, 3, 46, 39, 56, 50, 55, 14, 1, 12, 57], "walls": [0, 30, 51, 18, 52, 17, 47], "stamps": [19, 37], "sol": [0, 1, 2, -1, 3, 1, 0, 0, 1, 0, 2, -1, -1], "init": [3, 2, 1, 0, 2, 0, 1, 3, 2, 3, 1, 3, 2] },
  { "mark": "letter clock", "start": 48, "goal": 4, "spin": 2, "vanes": [23, 22, 11, 16, 9, 40, 46, 1, 18, 58, 59, 57, 20], "walls": [31, 56, 44, 2, 38, 5, 52], "stamps": [17, 47], "sol": [2, 1, 2, 0, 1, 0, -1, -1, 1, 3, 3, 0, 1], "init": [3, 0, 3, 1, 3, 3, 1, 1, 2, 0, 0, 3, 0] },
  { "mark": "rings wind", "start": 50, "goal": 1, "spin": 2, "vanes": [18, 19, 38, 32, 57, 25, 23, 52, 49, 30, 39, 55], "walls": [16, 9, 10, 35], "stamps": [24, 20], "sol": [2, 1, 1, 2, 3, 0, 3, -1, 0, 1, 2, 0], "init": [3, 3, 0, 3, 1, 2, 0, 1, 1, 2, 3, 1] },
  { "mark": "moon lamp", "start": 55, "goal": 3, "spin": 2, "vanes": [53, 23, 33, 37, 8, 17, 42, 46, 21, 13, 51, 40, 48], "walls": [54, 28, 6, 12, 7, 27, 2], "stamps": [45, 25], "sol": [3, 2, -1, 0, -1, 2, 1, 0, 0, 1, 3, 3, 0], "init": [1, 0, 0, 2, 3, 0, 2, 3, 3, 2, 0, 2, 2] },
  { "mark": "arrow chimney", "start": 58, "goal": 2, "spin": 3, "vanes": [42, 44, 22, 45, 27, 0, 10, 55, 35, 16, 11, 29, 26], "walls": [59, 21, 25, 49, 9, 53, 57, 54], "stamps": [6, 43], "sol": [0, 3, 0, 3, 2, 2, 1, -1, -1, 0, 2, 3, 0], "init": [2, 0, 1, 0, 3, 1, 2, 2, 2, 2, 0, 0, 2] },
  { "mark": "crown letter", "start": 52, "goal": 3, "spin": 3, "vanes": [44, 10, 39, 24, 8, 16, 47, 20, 33, 38, 40, 49, 11], "walls": [54, 13, 48, 0, 55], "stamps": [23, 32], "sol": [0, 1, 3, -1, 1, 2, 3, 0, 0, 0, 3, -1, 2], "init": [3, 3, 1, 2, 0, 0, 0, 1, 1, 2, 0, 1, 0] },
  { "mark": "flag tower", "start": 50, "goal": 2, "spin": 3, "vanes": [35, 36, 58, 42, 46, 21, 32, 16, 41, 59, 28, 12, 57, 20], "walls": [25, 29, 22, 47, 6, 9], "stamps": [37, 18], "sol": [2, 0, 3, 1, 2, 3, 1, -1, 3, -1, -1, 2, 0, 0], "init": [0, 2, 2, 3, 0, 2, 0, 2, 1, 2, 2, 3, 1, 1] },
  { "mark": "compass cross", "start": 56, "goal": 2, "spin": 3, "vanes": [30, 36, 14, 46, 44, 15, 9, 4, 6, 28, 29, 48, 51, 35], "walls": [7, 0, 37, 25, 19], "stamps": [49, 24], "sol": [0, 2, 0, 0, 1, 3, -1, -1, 2, 1, 2, 1, 0, 3], "init": [1, 0, 1, 1, 0, 0, 1, 1, 1, 0, 3, 2, 2, 0] },
  { "mark": "rings arrow", "start": 48, "goal": 4, "spin": 3, "vanes": [1, 46, 21, 58, 3, 0, 22, 5, 6, 40, 36, 57, 19], "walls": [25, 23, 44, 47], "stamps": [38, 18], "sol": [1, 0, 2, 0, 2, 1, 0, -1, 0, 3, 0, 1, 1], "init": [0, 2, 0, 3, 1, 0, 3, 0, 3, 2, 2, 3, 0] },
  { "mark": "stamp stamp", "start": 49, "goal": 3, "spin": 3, "vanes": [17, 15, 16, 11, 55, 8, 37, 13, 44, 58, 5, 40, 56, 7], "walls": [59, 36, 38, 41], "stamps": [46, 31], "sol": [0, 0, 1, 3, 1, 3, 2, 2, -1, 0, -1, 0, 1, 2], "init": [1, 1, 0, 0, 2, 1, 0, 1, 3, 1, 2, 2, 2, 1] },
  { "mark": "letter gate", "start": 54, "goal": 2, "spin": 3, "vanes": [16, 36, 42, 6, 9, 53, 13, 29, 45, 26, 17, 40, 12], "walls": [30, 24, 31, 22], "stamps": [37, 7], "sol": [1, 1, 0, 2, 3, -1, 1, 3, 0, 0, 2, 3, 1], "init": [3, 2, 1, 3, 2, 0, 2, 0, 1, 3, 0, 1, 0] },
  { "mark": "wind compass", "start": 52, "goal": 3, "spin": 3, "vanes": [10, 34, 58, 56, 6, 53, 54, 51, 17, 21, 14, 48, 33], "walls": [25, 2, 1, 19, 43, 45], "stamps": [8, 23], "sol": [2, 2, 3, 0, 1, 3, -1, 3, 2, 0, 1, 0, 0], "init": [1, 3, 0, 3, 3, 0, 0, 1, 0, 2, 0, 1, 3] },
  { "mark": "crown wind", "start": 51, "goal": 2, "spin": 3, "vanes": [14, 12, 18, 53, 41, 36, 39, 42, 17, 48, 47, 3, 35], "walls": [57, 40, 34, 0], "stamps": [30, 49], "sol": [3, 2, 2, 0, 0, 2, 3, 2, 3, 1, 0, -1, 0], "init": [0, 0, 0, 2, 2, 3, 2, 0, 2, 2, 1, 1, 3] }
];

// ../../../tmp/mind-release/games/wind/text.js
var text_default = {
  goal: "وصّل الرسالة إلى بيت البريد",
  won: "وصل البريد",
  unit: "محاولة",
  names: ["رسالة أولى", "سطح الخبّاز", "بريد الصباح", "مدخنتان", "نحو المنارة", "ختم الشمس", "ختم القمر", "شرفة الياسمين", "ريح الشمال", "غسيل الظهيرة", "زقاق الأسطح", "رسالة البحّار", "نسمة المساء", "جار الخطّاط", "برج الساعة", "عبور السطحين", "شراع بعيد", "المفتاح المختوم", "بريد مستعجل", "دوّامة الريح", "ليلة صافية", "منعطف القرميد", "رسالة الملك", "بين الراية والبرج", "البوصلة العنيدة", "سبع لفّات", "ختمان وطريق", "آخر رسالة", "عين العاصفة", "ساعي المدينة"],
  help: "المس الدوّارات لتوجيه الطائرة. مُرّ على ختم الشمس وختم القمر، ثم ادخل بيت البريد من الأسفل. الدوّارة ذات الحلقة الذهبية تلف ربع دورة بعد كل مرور. اضغط أثناء الطيران لتسريعه.",
  vane: "دوّارة",
  gold: "الدوّارة ذات الحلقة الذهبية تلف ربع دورة بعد كل مرور",
  edge: "خرجت الطائرة عن السطح",
  wall: "اصطدمت بمدخنة",
  loop: "دخلت في دائرة لا تنتهي",
  miss: "الباب مغلق: ينقصك ختم",
  side: "ادخل البيت من الأسفل",
  undo: "تراجع",
  reset: "إعادة",
  launch: "أطلق الطائرة",
  hint: "تلميح",
  ready: "الطريق جاهز، أطلق الطائرة",
  check: "راجع اتجاه الدوّارة المضيئة",
  count: (n) => n ? `محاولة ${n}` : "جاهزة للإطلاق",
  score: (n) => n === 1 ? "من أول محاولة!" : `من المحاولة ${n}.`
};

// ../../../tmp/mind-release/games/wind/main.js
start({ stages: stages_default, text: text_default, look: () => Promise.resolve().then(() => (init_look_modern(), look_modern_exports)) });
