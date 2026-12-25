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

// games/parking/rules.js
function range(cars, p, i) {
  const o = new Int8Array(60).fill(-1);
  cars.forEach((c2, j) => {
    for (let k = 0; k < c2[2]; k++) o[c2[3] ? (p[j] + k) * 6 + c2[1] : c2[0] * 6 + p[j] + k] = j;
  });
  const c = cars[i], n = c[3] ? 10 : 6, at = (k) => c[3] ? o[k * 6 + c[1]] : o[c[0] * 6 + k];
  let a = 0, b = 0;
  while (p[i] + a > 0 && at(p[i] + a - 1) < 0) a--;
  while (p[i] + c[2] + b < n && at(p[i] + c[2] + b) < 0) b++;
  return [a, b, !i && p[i] + c[2] + b === n];
}
function route(cars, p0) {
  const n = cars.length, mul = [];
  let m = 1;
  for (const c of cars) {
    mul.push(m);
    m *= (c[3] ? 10 : 6) - c[2] + 1;
  }
  const stp = cars.map((c) => c[3] ? 6 : 1), base = cars.map((c) => c[3] ? c[1] : c[0] * 6), len = cars.map((c) => c[2]), max = cars.map((c) => (c[3] ? 10 : 6) - c[2]);
  const key = (p) => {
    let k = 0;
    for (let i = 0; i < n; i++) k += p[i] * mul[i];
    return k;
  };
  const P = [Uint8Array.from(p0)], par = [-1], mv = [0], seen = /* @__PURE__ */ new Set([key(p0)]), o = new Uint8Array(60);
  for (let h = 0; h < P.length; h++) {
    const p = P[h], K = key(p);
    o.fill(0);
    for (let i = 0; i < n; i++) for (let k = 0, q = base[i] + p[i] * stp[i]; k < len[i]; k++, q += stp[i]) o[q] = 1;
    for (let i = 0; i < n; i++) for (const s of [1, -1]) for (let d = 1; ; d++) {
      const np = p[i] + d * s;
      if (np > max[i]) {
        if (!i && s > 0) {
          const r = [[0, d + 1]];
          for (let x = h; par[x] >= 0; x = par[x]) r.unshift([mv[x] >> 5, (mv[x] & 31) - 12]);
          return r;
        }
        break;
      }
      if (np < 0) break;
      if (o[base[i] + (s > 0 ? np + len[i] - 1 : np) * stp[i]]) break;
      const k = K + d * s * mul[i];
      if (seen.has(k)) continue;
      seen.add(k);
      const q = p.slice();
      q[i] = np;
      P.push(q);
      par.push(h);
      mv.push(i << 5 | d * s + 12);
    }
  }
  return null;
}
var startOf;
var init_rules = __esm({
  "games/parking/rules.js"() {
    startOf = (cars) => cars.map((c) => c[3] ? c[0] : c[1]);
  }
});

// games/parking/look-modern.js
var look_modern_exports = {};
__export(look_modern_exports, {
  default: () => look_modern_default
});
import { pic, $, clamp, wait, snd, buzz, still, night, scene, el, im, say, tool, muteTool, fx, glow, scale } from "../../engines/city/1/base.js";
function dress(cars, i) {
  let a = i * 5, b = i * 3;
  return cars.map((c, k) => !k ? "car_red" : c[2] === 3 ? THREE[b++ % THREE.length] : TWO[a++ % TWO.length]);
}
var X, Y, C, COL, TWO, THREE, EDGE_AT, EDGE, look_modern_default;
var init_look_modern = __esm({
  "games/parking/look-modern.js"() {
    init_rules();
    X = 35;
    Y = 122;
    C = 60;
    COL = 2;
    TWO = "classic_blue_split_window_2u classic_gold_finned_2u utility_blue_pickup_2u classic_ivory_taxi_2u modern_teal_hatch_2u modern_charcoal_sedan_2u utility_olive_camper_2u utility_gold_flower_pickup_2u modern_violet_crossover_2u classic_sand_cabriolet_2u classic_turquoise_rounded_2u modern_blue_fastback_2u classic_lavender_square_2u utility_teal_panel_2u modern_cream_suv_2u classic_olive_wagon_2u modern_gold_coupe_2u classic_slate_sports_2u utility_lavender_minibus_2u modern_sage_sports_2u classic_ochre_wood_wagon_2u utility_tan_canopy_2u classic_teal_open_roadster_2u utility_purple_retro_van_2u".split(" ");
    THREE = "long_trucks_cream_box_3u long_trucks_violet_tanker_3u long_trucks_teal_fish_3u long_trucks_gold_long_van_3u long_trucks_blue_coach_3u long_trucks_ochre_covered_3u long_trucks_olive_produce_3u long_trucks_teal_flatbed_3u long_trucks_blue_transporter_3u long_trucks_cream_long_van_3u".split(" ");
    EDGE_AT = { top: [0, 0], left: [0, 191], right: [216, 191] };
    EDGE = ["s01", "market", "s03", "s04", "s05", "flowers", "rush", "s08", "s09", "s10", "s11", "s12", "s13", "s14", "s15", "s16", "s17", "s18", "s19", "s20", "s21", "s22", "s23", "s24", "s25", "s26", "s27", "s28", "s29", "s30"];
    look_modern_default = {
      /** the pictures a stage will ask for */
      ahead: (st, i) => [...dress(st.cars, i).map((n) => "car_" + n), "pe_" + EDGE[i]],
      /** one stage on the stage. ui: words, the kept half-played state, the counter, the win */
      create(st, idx, ui) {
        const t = scene("parking"), cars = st.cars, skin = dress(cars, idx), dark = t === "night";
        const ed = EDGE[idx];
        for (const [k, x, y, w, h] of [["top", 55, 50, 180, 61.67], ["left", 1.67, 738.33, 70, 75], ["right", 295, 738.33, 131.67, 75]]) {
          const n = k === "top" && (ed === "s04" || ed === "s10") ? 0.9 : 1, [u, v] = EDGE_AT[k], z = n / 3;
          el("i", "ed").style.cssText = `left:${x}px;top:${y + h * (1 - n)}px;width:${w * n}px;height:${h * n}px;background:url(${door.url(pic("pe_" + ed))}) ${-u * z}px ${-v * z}px/${611 * z}px ${416 * z}px no-repeat`;
        }
        const mid = ui.mid;
        let p = mid ? mid.p.slice() : startOf(cars), log = mid ? mid.log.slice() : [], busy = false, dead = false, shown = false, raf = 0, last = 0, car = null;
        const part = ([a, b], k, x, y, w, h) => {
          const e = el("i", "");
          e.style.cssText = `position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${h}px;background:url(${door.url(pic("gate"))}) ${-a * k}px ${-b * k}px / ${632 * k}px ${530 * k}px no-repeat`;
          return e;
        }, dusk = t === "night" ? 236 : 0;
        const leaf = { l: part([2, 2], 1 / 6, 151, 744, 34, 8.67), r: part([210, 2], 1 / 6, 185, 744, 34, 8.67), lo: part([522, 2], 1 / 6, 133, 744, 18, 38.67), ro: part([522, 240], 1 / 6, 219, 744, 18, 38.67) };
        for (const k in leaf) leaf[k].className = "leaf " + k;
        part([2, 58 + dusk], 1 / 6, 108.33, 722, 42.67, 38.67).style.zIndex = 5;
        part([262, 58 + dusk], 1 / 6, 219, 722, 42.67, 38.67).style.zIndex = 5;
        let isOpen = null;
        function gate() {
          const o = range(cars, p, 0)[2];
          if (o === isOpen) return;
          if (isOpen !== null) {
            snd.tone(o ? 180 : 240, o ? 260 : 150, 0.3, 0, "triangle", 0.14);
            snd.air(500, 300, 0.25, 0, 0.16);
            if (o) snd.tone(784, 988, 0.18, 0.12, "sine", 0.14);
          }
          isOpen = o;
          $("sc").classList.toggle("open", o);
        }
        const roll = snd.hum("tyre");
        const V = cars.map((c, i) => {
          const e = el("div", "car" + (i ? "" : " red"));
          e.style.cssText = `width:${(c[3] ? 1 : c[2]) * C}px;height:${(c[3] ? c[2] : 1) * C}px`;
          const b = el("div", "body", e), m = im("car_" + skin[i], 0, 0, C, c[2] * C, b), face = i && i % 2 ? 0 : 180;
          m.style.cssText = `width:${C}px;height:${c[2] * C}px;left:50%;top:50%;transform:translate(-50%,-50%) rotate(${c[3] ? i ? face : 180 : face ? 90 : -90}deg)`;
          if (!i) el("i", "beam", e);
          const v = { e, b, x: p[i], v: 0, n: 0, nv: 0, a: 0, held: null };
          let d = null;
          e.onpointerdown = (q) => {
            if (busy || d) return;
            snd.wake();
            snd.clip("s_car.mp3");
            e.setPointerCapture(q.pointerId);
            const [a, z, x] = range(cars, p, i);
            d = { o: (c[3] ? q.clientY : q.clientX) - (v.x - p[i]) * scale * C, a, z: x ? z + 2.4 : z, x, hit: 0 };
            v.lim = [p[i] + a, p[i] + d.z];
            v.held = v.x;
            e.style.zIndex = 4;
            run();
          };
          e.onpointermove = (q) => {
            if (d) v.held = p[i] + clamp(((c[3] ? q.clientY : q.clientX) - d.o) / scale / C, d.a - 0.08, d.z + 0.08);
          };
          const end = () => {
            if (!d) return;
            const q = d;
            d = null;
            v.held = null;
            const off = v.x - p[i] + v.v * 0.05;
            if (q.x && off > q.z - 2.4 + 0.4) {
              v.lim = null;
              return leave();
            }
            const n = clamp(Math.round(off), q.a, q.x ? q.z - 2.4 : q.z);
            v.lim = [p[i] + q.a, p[i] + (q.x ? q.z - 2.4 : q.z)];
            if (n) {
              log.push([i, n]);
              p[i] += n;
              note();
            }
            run();
          };
          e.onpointerup = e.onpointercancel = end;
          return v;
        });
        function draw(i) {
          const c = cars[i], v = V[i], q = v.x * C, s = 1 + clamp(Math.abs(v.v) * 22e-4, 0, 0.03), n = v.n;
          v.e.style.transform = c[3] ? `translate(${X + c[1] * C}px,${Y + q}px)` : `translate(${X + q}px,${Y + c[0] * C}px)`;
          v.b.style.transform = `translate(${v.nx ? n : 0}px,${v.nx ? 0 : n}px) ` + (c[3] ? `scale(1,${s})` : `scale(${s},1)`);
        }
        function bump(i, dir, pow) {
          const c = cars[i], lead = dir > 0 ? Math.round(V[i].x) + c[2] : Math.round(V[i].x) - 1;
          snd.tone(300, 180, 0.09, 0, "triangle", clamp(pow * 0.05, 0.08, 0.4));
          snd.air(1400, 500, 0.06, 0, clamp(pow * 0.04, 0.06, 0.3));
          buzz(8);
          cars.forEach((o, j) => {
            if (j === i) return;
            for (let k = 0; k < o[2]; k++) {
              const r = o[3] ? p[j] + k : o[0], q = o[3] ? o[1] : p[j] + k;
              if (c[3] ? q === c[1] && r === lead : r === c[0] && q === lead) {
                V[j].nx = !c[3];
                V[j].nv += dir * clamp(pow * 9, 10, 70);
                return;
              }
            }
          });
        }
        function run() {
          if (!raf && !dead) {
            last = performance.now();
            raf = requestAnimationFrame(step);
          }
        }
        function step(now) {
          raf = 0;
          if (dead) return;
          let dt = Math.min(0.032, (now - last) / 1e3), live = false, sp = 0;
          last = now;
          for (let h = 0; h < 4; h++) V.forEach((v, i) => {
            const s = dt / 4, T = v.held ?? p[i], k = v.held != null ? 1500 : 330, z = v.held != null ? 70 : 28;
            if (v.gone) return;
            v.v += ((T - v.x) * k - v.v * z) * s;
            v.x += v.v * s;
            if (v.lim) {
              for (const [e, dir] of [[v.lim[0], -1], [v.lim[1], 1]]) if ((v.x - e) * dir > 0) {
                const pw = Math.abs(v.v);
                v.x = e;
                if (pw > 1.6) bump(i, dir, pw);
                v.v *= -0.22;
              }
            }
            if (v.n || v.nv) {
              v.nv += (-v.n * 420 - v.nv * 15) * s;
              v.n += v.nv * s;
              if (Math.abs(v.n) + Math.abs(v.nv) < 0.05) v.n = v.nv = 0;
            }
          });
          V.forEach((v, i) => {
            if (v.gone) return;
            const mov = v.held != null || Math.abs(v.v) > 0.02 || Math.abs(p[i] - v.x) > 2e-3 || v.n || v.nv;
            if (mov) {
              live = true;
              sp = Math.max(sp, Math.abs(v.v));
              draw(i);
              v.was = 1;
              if (Math.abs(v.v) > 9 && Math.random() < 0.3) {
                const c = cars[i], back = v.v > 0 ? 0 : c[2] * C;
                fx.add({ x: X + (c[3] ? c[1] * C + 15 + Math.random() * 30 : v.x * C + back), y: Y + (c[3] ? v.x * C + back : c[0] * C + 15 + Math.random() * 30), r: 3, grow: 2.5, life: 0.55, a: 0.32, col: dark ? "#93a0b4" : "#efe6d2" });
              }
            } else if (v.was) {
              v.x = p[i];
              v.v = 0;
              draw(i);
              v.was = 0;
              v.e.style.zIndex = "";
            }
          });
          roll.set(clamp(sp * 0.012, 0, 0.22), 320 + sp * 14);
          if (live) raf = requestAnimationFrame(step);
          else roll.set(0);
        }
        function note() {
          gate();
          ui.moves(log.length);
          ui.keep({ p, log });
          run();
        }
        async function leave() {
          if (busy) return;
          busy = true;
          $("sc").classList.add("open", "going");
          roll.set(0);
          car = snd.play("s_car.mp3", 0.6);
          setTimeout(() => car.then((c) => c?.stop(0.14)), 1250);
          const v = V[0];
          v.gone = true;
          v.e.style.zIndex = 4;
          const x = X + COL * C, y = Y + v.x * C, k = (a, b, r) => ({ transform: `translate(${a}px,${b}px) rotate(${r}deg)` });
          const an = v.e.animate([{ ...k(x, y, 0), easing: "ease-in" }, { ...k(x, 640, 0), offset: 0.42 }, { ...k(x, 752, 0), offset: 0.62 }, { ...k(x - 14, 780, 34), offset: 0.72 }, { ...k(x - 58, 794, 84), offset: 0.81 }, { ...k(x - 90, 795, 90), offset: 0.85, easing: "ease-in" }, k(-330, 795, 90)], { duration: still() ? 700 : 2700, fill: "forwards" });
          const puff = setInterval(() => {
            if (dead) return clearInterval(puff);
            const m = new DOMMatrix(getComputedStyle(v.e).transform);
            fx.add({ x: m.e + 30, y: m.f + 30, r: 5, grow: 2.5, life: 0.7, a: 0.3, col: "#d8d2c6" });
          }, 60);
          await an.finished.catch(() => {
          });
          clearInterval(puff);
          if (dead) return;
          fx.party(185, 640);
          ui.win(log.length + 1, st.par, shown);
        }
        V.forEach((_, i) => draw(i));
        gate();
        ui.moves(log.length);
        tool("undo", 75, ui.word("undo"), () => {
          if (busy || !log.length) return;
          const [i, n] = log.pop();
          p[i] -= n;
          V[i].lim = null;
          snd.tap();
          note();
        });
        tool("reset", 129, ui.word("reset"), () => {
          if (busy) return;
          log = [];
          p = startOf(cars);
          V.forEach((v) => {
            v.lim = null;
          });
          snd.tap();
          note();
        });
        tool("hint", 302, ui.word("hint"), async () => {
          if (busy) return;
          say(ui.word("moment"), 900);
          await wait(40);
          const r = route(cars, p);
          if (!r || dead) return;
          const [i, d] = r[0];
          glow(V[i].e);
          const v = cars[i][3];
          say(!i ? ui.word("open") : ui.word("push", v ? d > 0 ? ui.word("down") : ui.word("up") : d > 0 ? ui.word("right") : ui.word("left"), r.length));
        });
        muteTool(355);
        return {
          stop() {
            dead = true;
            cancelAnimationFrame(raf);
            roll.stop();
            car?.then((c) => c?.stop());
          },
          get s() {
            return { p, busy };
          },
          V,
          async solve() {
            if (busy) return;
            busy = shown = true;
            await wait(60);
            const r = route(cars, p);
            for (const [i, n] of r.slice(0, -1)) {
              if (dead) return;
              V[i].lim = null;
              log.push([i, n]);
              p[i] += n;
              gate();
              ui.moves(log.length);
              run();
              await wait(still() ? 160 : 360);
            }
            if (dead) return;
            busy = false;
            leave();
          }
        };
      }
    };
  }
});

// games/parking/main.js
import { start } from "../../engines/city/1/shell.js";

// games/parking/stages.js
var stages_default = [
  { "mark": "sun ship", "par": 14, "cars": [[0, 2, 2, 1], [4, 5, 3, 1], [7, 1, 3, 0], [2, 1, 2, 0], [8, 1, 2, 1], [4, 2, 2, 0], [2, 4, 2, 0], [3, 1, 2, 0], [3, 4, 2, 0], [8, 5, 2, 1], [7, 4, 3, 1], [2, 3, 2, 1], [4, 1, 2, 1], [0, 1, 2, 1], [4, 4, 3, 1], [6, 1, 2, 0]] },
  { "mark": "fish crate", "par": 15, "cars": [[0, 2, 2, 1], [7, 0, 3, 1], [4, 3, 2, 0], [3, 5, 3, 1], [4, 1, 2, 0], [5, 3, 3, 1], [8, 3, 2, 1], [9, 1, 2, 0], [6, 1, 2, 0], [0, 0, 2, 0], [1, 4, 3, 1], [1, 3, 2, 1], [1, 0, 2, 0], [4, 0, 3, 1], [3, 0, 3, 0], [0, 3, 2, 0]] },
  { "mark": "crate gate", "par": 16, "cars": [[0, 2, 2, 1], [7, 3, 2, 0], [8, 1, 3, 0], [5, 2, 3, 0], [5, 0, 2, 0], [1, 1, 3, 1], [8, 4, 2, 1], [6, 1, 2, 1], [6, 2, 2, 0], [4, 5, 2, 1], [2, 3, 3, 0], [4, 1, 3, 0], [3, 3, 3, 0], [8, 5, 2, 1], [0, 5, 2, 1], [0, 4, 2, 1]] },
  { "mark": "fish arrow", "par": 16, "cars": [[0, 2, 2, 1], [7, 5, 3, 1], [4, 0, 2, 1], [7, 2, 3, 0], [0, 0, 2, 1], [4, 5, 2, 1], [7, 0, 2, 0], [2, 5, 2, 1], [8, 1, 2, 1], [0, 4, 2, 0], [6, 4, 2, 0], [5, 3, 2, 1], [0, 1, 3, 1], [2, 0, 2, 1], [6, 0, 2, 0], [4, 1, 3, 0]] },
  { "mark": "tower lamp", "par": 17, "cars": [[2, 2, 2, 1], [6, 0, 3, 1], [9, 3, 3, 0], [5, 0, 2, 0], [4, 4, 2, 1], [2, 4, 2, 1], [9, 0, 2, 0], [3, 0, 2, 1], [6, 1, 2, 0], [5, 2, 2, 0], [1, 2, 3, 0], [7, 2, 3, 0], [6, 3, 3, 0], [7, 5, 2, 1], [0, 1, 3, 1], [4, 1, 2, 0]] },
  { "mark": "leaf car", "par": 17, "cars": [[2, 2, 2, 1], [8, 0, 2, 1], [1, 0, 3, 0], [1, 3, 2, 0], [5, 0, 3, 1], [3, 1, 2, 1], [4, 2, 2, 0], [3, 0, 2, 1], [9, 4, 2, 0], [4, 4, 3, 1], [3, 4, 2, 0], [6, 1, 3, 0], [2, 3, 2, 1], [7, 3, 2, 0], [7, 1, 2, 0], [9, 1, 2, 0]] },
  { "mark": "clock car", "par": 18, "cars": [[0, 2, 2, 1], [3, 1, 2, 1], [2, 4, 2, 0], [7, 2, 3, 0], [0, 1, 2, 1], [5, 1, 2, 0], [0, 3, 3, 1], [2, 1, 2, 0], [9, 0, 2, 0], [8, 5, 2, 1], [6, 5, 2, 1], [6, 0, 3, 0], [7, 1, 2, 1], [3, 5, 2, 1], [5, 4, 2, 0], [3, 3, 2, 0]] },
  { "mark": "gate waves", "par": 19, "cars": [[2, 2, 2, 1], [6, 0, 3, 0], [9, 1, 3, 0], [3, 0, 3, 1], [5, 2, 2, 0], [2, 0, 2, 0], [7, 4, 2, 0], [1, 0, 2, 0], [0, 0, 2, 0], [1, 3, 3, 0], [4, 2, 3, 0], [6, 3, 3, 1], [2, 4, 2, 0], [2, 3, 2, 1], [4, 5, 2, 1], [8, 0, 2, 0]] },
  { "mark": "crate crate", "par": 20, "cars": [[2, 2, 2, 1], [2, 5, 3, 1], [5, 5, 3, 1], [8, 3, 2, 1], [1, 4, 2, 0], [4, 1, 2, 0], [3, 3, 2, 1], [1, 0, 2, 1], [5, 2, 2, 0], [7, 1, 2, 0], [1, 3, 2, 1], [8, 5, 2, 1], [9, 0, 3, 0], [8, 0, 3, 0], [6, 3, 2, 1], [4, 0, 3, 1]] },
  { "mark": "key car", "par": 21, "cars": [[0, 2, 2, 1], [7, 4, 2, 0], [4, 1, 2, 0], [5, 3, 3, 1], [2, 2, 3, 0], [5, 0, 2, 1], [3, 3, 2, 1], [9, 4, 2, 0], [4, 4, 2, 0], [2, 0, 3, 1], [5, 1, 2, 0], [7, 0, 3, 1], [0, 3, 3, 0], [1, 5, 3, 1], [9, 2, 2, 0], [8, 2, 2, 0]] },
  { "mark": "car letter", "par": 21, "cars": [[0, 2, 2, 1], [7, 0, 2, 0], [3, 3, 2, 1], [8, 0, 2, 1], [5, 3, 3, 0], [6, 5, 3, 1], [2, 5, 3, 1], [1, 0, 2, 1], [4, 1, 2, 0], [8, 1, 2, 0], [0, 3, 2, 0], [7, 3, 3, 1], [4, 0, 3, 1], [6, 2, 3, 0], [2, 1, 3, 0], [0, 0, 2, 0]] },
  { "mark": "sun car", "par": 22, "cars": [[0, 2, 2, 1], [1, 4, 3, 1], [6, 2, 3, 0], [7, 5, 3, 1], [7, 1, 3, 1], [6, 0, 2, 0], [4, 5, 3, 1], [4, 4, 2, 1], [0, 4, 2, 0], [8, 2, 3, 0], [3, 1, 3, 0], [4, 1, 2, 1], [2, 2, 2, 0], [4, 0, 2, 1], [1, 0, 3, 1], [8, 0, 2, 1]] },
  { "mark": "ship arrow", "par": 22, "cars": [[1, 2, 2, 1], [4, 3, 3, 0], [0, 2, 3, 0], [1, 0, 3, 1], [4, 0, 3, 1], [0, 0, 2, 0], [7, 0, 2, 0], [6, 1, 2, 0], [3, 1, 2, 0], [5, 1, 2, 0], [6, 4, 3, 1], [5, 3, 3, 1], [9, 3, 3, 0], [4, 1, 2, 0], [3, 3, 2, 0], [1, 3, 2, 0]] },
  { "mark": "tank car", "par": 23, "cars": [[0, 2, 2, 1], [2, 0, 3, 1], [1, 3, 2, 1], [0, 3, 3, 0], [2, 1, 2, 0], [8, 1, 3, 0], [3, 3, 2, 1], [6, 1, 2, 0], [9, 0, 3, 0], [5, 3, 2, 1], [6, 0, 3, 1], [5, 0, 2, 0], [7, 4, 3, 1], [6, 4, 2, 0], [2, 4, 2, 0], [4, 4, 2, 0]] },
  { "mark": "compass arrow", "par": 24, "cars": [[1, 2, 2, 1], [9, 3, 3, 0], [4, 0, 3, 0], [0, 0, 3, 0], [0, 3, 3, 0], [3, 2, 3, 0], [3, 0, 2, 0], [7, 0, 3, 1], [4, 4, 3, 1], [7, 3, 2, 0], [6, 2, 2, 0], [6, 1, 2, 1], [9, 1, 2, 0], [2, 5, 3, 1], [4, 3, 2, 1], [6, 5, 2, 1]] },
  { "mark": "tree car", "par": 24, "cars": [[1, 2, 2, 1], [2, 3, 3, 0], [4, 2, 3, 0], [7, 5, 2, 1], [0, 4, 2, 1], [6, 0, 3, 1], [4, 0, 2, 0], [5, 5, 2, 1], [5, 0, 3, 0], [9, 1, 3, 0], [2, 0, 2, 0], [0, 1, 3, 0], [6, 1, 2, 0], [8, 1, 3, 0], [7, 2, 2, 0], [5, 3, 2, 1]] },
  { "mark": "clock ship", "par": 25, "cars": [[0, 2, 2, 1], [1, 5, 2, 1], [5, 5, 3, 1], [3, 5, 2, 1], [4, 0, 3, 0], [2, 1, 2, 0], [2, 3, 3, 1], [9, 2, 2, 0], [1, 3, 2, 0], [3, 4, 3, 1], [6, 4, 3, 1], [5, 3, 2, 1], [0, 0, 3, 1], [7, 1, 3, 0], [5, 0, 2, 1], [8, 5, 2, 1]] },
  { "mark": "maze car", "par": 26, "cars": [[1, 2, 2, 1], [0, 2, 2, 0], [8, 3, 3, 0], [3, 0, 3, 0], [8, 1, 2, 0], [1, 3, 3, 0], [2, 4, 2, 1], [6, 4, 2, 0], [4, 4, 2, 1], [0, 4, 2, 0], [6, 2, 2, 0], [7, 0, 3, 1], [4, 0, 2, 0], [5, 2, 2, 0], [0, 0, 2, 1], [2, 3, 2, 1]] },
  { "mark": "flag ship", "par": 26, "cars": [[1, 2, 2, 1], [8, 3, 2, 1], [7, 1, 2, 0], [7, 0, 3, 1], [5, 0, 2, 0], [2, 0, 2, 0], [9, 1, 2, 0], [5, 2, 2, 0], [3, 2, 3, 0], [6, 0, 3, 0], [3, 0, 2, 0], [6, 3, 2, 1], [9, 4, 2, 0], [5, 4, 3, 1], [0, 2, 3, 0], [1, 4, 2, 1]] },
  { "mark": "wind car", "par": 27, "cars": [[0, 2, 2, 1], [4, 2, 2, 0], [2, 3, 3, 0], [3, 1, 3, 1], [2, 1, 2, 0], [3, 4, 3, 1], [6, 4, 3, 1], [8, 0, 2, 0], [0, 3, 2, 1], [9, 0, 3, 0], [4, 0, 2, 1], [7, 1, 2, 0], [0, 0, 3, 1], [4, 5, 3, 1], [6, 3, 2, 1], [6, 0, 2, 0]] },
  { "mark": "car crate", "par": 28, "cars": [[0, 2, 2, 1], [8, 3, 2, 1], [7, 0, 2, 0], [6, 1, 3, 0], [2, 0, 2, 0], [8, 4, 2, 0], [1, 3, 3, 0], [5, 0, 2, 1], [2, 2, 2, 0], [8, 0, 2, 1], [4, 0, 2, 0], [7, 2, 2, 0], [0, 0, 2, 1], [6, 4, 2, 1], [5, 5, 3, 1], [4, 3, 3, 0]] },
  { "mark": "maze gate", "par": 28, "cars": [[0, 2, 2, 1], [2, 4, 2, 0], [2, 1, 2, 0], [0, 3, 3, 1], [3, 4, 2, 1], [6, 4, 2, 0], [6, 2, 2, 0], [3, 3, 2, 1], [5, 3, 2, 0], [6, 1, 2, 1], [8, 1, 2, 0], [7, 0, 3, 1], [8, 3, 2, 0], [3, 1, 2, 0], [7, 3, 3, 0], [5, 0, 2, 0]] },
  { "mark": "moon car", "par": 29, "cars": [[0, 2, 2, 1], [7, 3, 3, 0], [3, 4, 2, 0], [7, 0, 3, 1], [1, 0, 2, 0], [3, 1, 2, 0], [5, 5, 2, 1], [8, 5, 2, 1], [7, 1, 2, 0], [5, 4, 2, 1], [4, 4, 2, 0], [2, 3, 3, 1], [6, 0, 3, 0], [2, 0, 3, 1], [0, 4, 3, 1], [8, 2, 3, 0]] },
  { "mark": "crown car", "par": 30, "cars": [[2, 2, 2, 1], [5, 0, 2, 0], [2, 0, 2, 0], [2, 3, 2, 1], [9, 1, 2, 0], [7, 0, 3, 1], [6, 2, 2, 0], [5, 4, 2, 1], [9, 4, 2, 0], [1, 2, 3, 0], [3, 0, 2, 0], [5, 2, 2, 0], [1, 5, 3, 1], [7, 4, 2, 1], [4, 3, 3, 0], [4, 1, 2, 0]] },
  { "mark": "lamp arrow", "par": 31, "cars": [[0, 2, 2, 1], [2, 5, 2, 1], [3, 0, 3, 0], [0, 0, 2, 0], [9, 3, 3, 0], [3, 3, 2, 1], [5, 3, 2, 1], [5, 4, 2, 0], [0, 3, 3, 0], [8, 3, 2, 0], [9, 1, 2, 0], [2, 2, 3, 0], [4, 1, 3, 1], [4, 4, 2, 0], [7, 2, 2, 0], [7, 4, 2, 0]] },
  { "mark": "rings crate", "par": 31, "cars": [[2, 2, 2, 1], [3, 0, 2, 0], [9, 0, 3, 0], [5, 3, 2, 1], [4, 3, 3, 0], [4, 1, 2, 0], [5, 1, 2, 0], [4, 0, 2, 1], [8, 3, 2, 1], [7, 2, 2, 0], [0, 4, 3, 1], [5, 5, 3, 1], [0, 0, 3, 0], [6, 0, 3, 1], [1, 1, 3, 0], [6, 1, 2, 0]] },
  { "mark": "gate key", "par": 32, "cars": [[2, 2, 2, 1], [4, 5, 3, 1], [0, 5, 3, 1], [8, 0, 2, 0], [8, 2, 2, 0], [5, 1, 3, 1], [3, 3, 3, 0], [3, 1, 2, 1], [0, 4, 2, 1], [6, 3, 2, 0], [0, 1, 3, 1], [5, 2, 2, 0], [4, 2, 2, 0], [8, 4, 2, 1], [2, 3, 2, 0], [7, 5, 2, 1]] },
  { "mark": "trophy car", "par": 32, "cars": [[2, 2, 2, 1], [7, 5, 3, 1], [4, 5, 3, 1], [7, 2, 3, 0], [5, 0, 2, 1], [3, 4, 2, 0], [8, 3, 2, 1], [0, 0, 2, 1], [1, 4, 2, 0], [7, 1, 2, 1], [6, 3, 2, 0], [2, 3, 3, 1], [5, 1, 2, 1], [1, 1, 3, 0], [3, 0, 2, 0], [9, 0, 3, 0]] },
  { "mark": "waves car", "par": 33, "cars": [[2, 2, 2, 1], [9, 2, 2, 0], [2, 3, 3, 0], [1, 0, 3, 1], [7, 0, 2, 1], [4, 1, 2, 0], [4, 5, 3, 1], [3, 3, 2, 1], [6, 1, 2, 0], [8, 1, 3, 0], [3, 4, 3, 1], [4, 0, 3, 1], [9, 0, 2, 0], [7, 5, 3, 1], [5, 1, 3, 0], [6, 3, 2, 1]] },
  { "mark": "crown ship", "par": 33, "cars": [[2, 2, 2, 1], [6, 1, 2, 0], [9, 0, 2, 0], [9, 2, 3, 0], [6, 3, 2, 1], [4, 3, 2, 1], [4, 0, 3, 0], [3, 3, 3, 0], [1, 0, 3, 0], [5, 0, 3, 1], [1, 3, 3, 0], [5, 5, 3, 1], [8, 3, 3, 0], [5, 4, 2, 1], [2, 3, 3, 0], [5, 1, 2, 0]] }
];

// games/parking/text.js
var text_default = {
  goal: "أخرج الحمراء إلى الشارع",
  won: "خرجت الحمراء إلى الشارع",
  unit: "حركة",
  names: ["صباح الميناء", "سوق السمك", "شاحنة الطحين", "ممر الصيادين", "زقاق المنارة", "عربة الزهور", "ساعة الذروة", "باب البحر", "صندوقان", "المفتاح الضائع", "حافلة المدرسة", "ظهيرة حارة", "رصيف العبّارة", "الصهريج", "منعطف البوصلة", "ظل الزيتونة", "موعد المرسى", "الشارع الضيق", "راية الميناء", "عاصفة قصيرة", "قافلة الجنوب", "متاهة الأرصفة", "ليلة القمر", "تاج الموقف", "الإشارة الأخيرة", "دوّامة الشاحنات", "حارس البوابة", "كأس المحترفين", "مدّ وجزر", "سيد الميناء"],
  help: "اسحب المركبات للأمام والخلف حتى يُفتح طريق السيارة الحمراء، ثم اسحبها من البوابة.",
  undo: "تراجع",
  reset: "إعادة",
  hint: "تلميح",
  moment: "لحظة…",
  open: "الطريق مفتوح، أخرج الحمراء",
  down: "للأسفل",
  up: "للأعلى",
  right: "لليمين",
  left: "لليسار",
  push: (way, n) => `حرّك المضيئة ${way}، ويبقى ${n}`
};

// games/parking/main.js
start({ stages: stages_default, text: text_default, look: () => Promise.resolve().then(() => (init_look_modern(), look_modern_exports)) });
