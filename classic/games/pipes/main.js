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

// games/pipes/rules.js
function flow(s, m) {
  const wet = /* @__PURE__ */ new Map(), leaks = [], a0 = well(s);
  if (m[a0] & 4) {
    wet.set(a0, [0, 2]);
    const q = [a0];
    while (q.length) {
      const i = q.shift(), r = i / 6 | 0, c = i % 6;
      for (let d = 0; d < 4; d++) if (m[i] >> d & 1) {
        if (i === a0 && d === 2 || i === HOME && !d) continue;
        const a = r + D[d][0], b = c + D[d][1], n = a * 6 + b;
        if (a < 0 || b < 0 || a > 7 || b > 5 || !(m[n] >> (d ^ 2) & 1)) leaks.push([i, d]);
        else if (!wet.has(n)) {
          wet.set(n, [wet.get(i)[0] + 1, d ^ 2]);
          q.push(n);
        }
      }
    }
  }
  return { wet, leaks, home: wet.has(HOME) && !!(m[HOME] & 1) };
}
var D, SH, HOME, rot, turns, well, solved;
var init_rules = __esm({
  "games/pipes/rules.js"() {
    D = [[-1, 0], [0, 1], [1, 0], [0, -1]];
    SH = [["straight", 10], ["elbow", 3], ["tee", 11], ["cross", 15]];
    HOME = 2;
    rot = (m) => m << 1 & 15 | m >> 3;
    turns = (b, x) => {
      let k = 0;
      while (b !== x && k < 4) {
        b = rot(b);
        k++;
      }
      return k;
    };
    well = (s) => 42 + s.well;
    solved = (s, m) => {
      const f = flow(s, m);
      return f.home && !f.leaks.length;
    };
  }
});

// games/pipes/world.js
var AT;
var init_world = __esm({
  "games/pipes/world.js"() {
    AT = {
      straight_dry: [512, 4, 204, 204],
      straight_wet: [720, 4, 204, 204],
      elbow_dry: [4, 227, 204, 204],
      elbow_wet: [212, 227, 204, 204],
      tee_dry: [420, 227, 204, 204],
      tee_wet: [628, 227, 204, 204],
      cross_dry: [4, 435, 204, 204],
      cross_wet: [212, 435, 204, 204],
      straight_m: [420, 435, 204, 204],
      elbow_m: [628, 435, 204, 204],
      tee_m: [4, 643, 204, 204],
      cross_m: [212, 643, 204, 204],
      bracket: [420, 643, 204, 204],
      home_tank_dry: [4, 4, 250, 219],
      home_tank_wet: [258, 4, 250, 219],
      home_base: [416, 851, 120, 160],
      leak: [754, 851, 96, 96],
      neck: [540, 851, 92, 131],
      gauge: [636, 851, 114, 118],
      valve: [854, 851, 90, 95],
      tex: [4, 851, 408, 204]
    };
  }
});

// games/pipes/look-modern.js
var look_modern_exports = {};
__export(look_modern_exports, {
  default: () => look_modern_default
});
import { $, clamp, wait, snd, buzz, still, night, sc, el, im, pic, say, tool, muteTool, fx, scale } from "../../engines/city/1/base.js";
function stones() {
  const c = el("canvas", "stones"), g = c.getContext("2d");
  c.width = 1290;
  c.height = 210;
  c.style.cssText = HU + "left:0;top:808px;width:430px;height:70px;z-index:2";
  g.scale(3, 3);
  g.lineWidth = 0.9;
  g.strokeStyle = "#5b4231";
  for (const [x, y, r] of STONES) {
    const q = g.createRadialGradient(x - r * 0.3, y - 800 - r * 0.4, r * 0.1, x, y - 800, r * 1.2);
    q.addColorStop(0, "#d9c9b3");
    q.addColorStop(1, "#8d7763");
    g.fillStyle = q;
    g.beginPath();
    g.ellipse(x, y - 800, r, r * 0.74, r % 1 - 0.3, 0, 6.283);
    g.fill();
    g.stroke();
  }
}
var X, Y, C, PIPE, HX, HY, place, land, LAMPS, STEAM, HU, S, px, py, STONES, look_modern_default;
var init_look_modern = __esm({
  "games/pipes/look-modern.js"() {
    init_rules();
    init_world();
    X = 58.5;
    Y = 308;
    C = 53;
    PIPE = 204;
    HX = 191;
    HY = 304;
    place = (i) => String(1 + (i / 3 | 0) % 10).padStart(2, "0");
    land = place;
    LAMPS = { "01": [[347, 190], [319, 775], [1106, 800]], "02": [[341, 184], [584, 432], [1123, 784]], "03": [[413, 184], [1192, 184], [320, 771], [1075, 771]], "04": [[360, 250], [1165, 290], [1272, 326], [1120, 802]], "05": [[445, 186], [1187, 186], [1147, 829]], "06": [[434, 190], [1189, 190], [1138, 795]], "07": [[368, 208], [1149, 189], [669, 272], [1152, 755], [979, 904]], "08": [[413, 189], [1208, 189], [379, 768], [1184, 768]], "09": [[349, 186], [966, 322], [1171, 810]], "10": [[464, 189], [1187, 186], [939, 354], [1309, 344], [371, 762], [1187, 774]] };
    STEAM = { "01": [[430, 895], [356, 940]], "02": [[194, 868]], "06": [[194, 875], [319, 875], [433, 875]] };
    HU = "position:absolute;pointer-events:none;";
    S = 0.26875;
    px = (x) => HX + (x - 710) * S;
    py = (y) => HY - (1130 - y) * S;
    STONES = [[22, 811.1, 7], [33, 816.7, 4], [96, 836, 4], [108, 838.3, 6], [172, 842.1, 3.5], [262, 843.9, 5], [273, 840.7, 3.4], [352, 836.1, 4], [391, 819.8, 6], [403, 815.6, 4], [416, 808.3, 7.5]];
    look_modern_default = {
      /** one stage on the stage. ui: words, the kept half-played state, the counter, the win */
      create(st, idx, ui) {
        const src = well(st), t = night() ? "night" : "day", mid = ui.mid, STEP = 95, dark = false;
        sc.textContent = "";
        el("div").id = "say";
        fx.mount();
        $("back").style.backgroundImage = t === "day" ? "linear-gradient(#8a5226 25%,#8d5330 40%)" : "linear-gradient(#5d3719 25%,#573320 40%)";
        im("env_l" + land(idx), -51.67, 241.24, 533.33, 756.57).className = "land";
        const K = Math.min(3, Math.max(2, (devicePixelRatio || 1) * scale)), cv = el("canvas", "pipes");
        cv.width = 6 * C * K;
        cv.height = (8 * C + 60) * K;
        const g = cv.getContext("2d");
        const n = place(idx), hall = im("env_p" + n, px(-190), HY - 1130 * S, 1980 * S, 1130 * S), glow = el("div", "glow");
        hall.className = "hall";
        glow.style.cssText = `left:0;top:0;width:430px;height:${HY}px;background-image:${(LAMPS[n] || []).map(([x, y]) => `radial-gradient(circle at ${px(x)}px ${py(y) + 6}px,#ffd98a99,#ffc45e33 31px,#ffc45e00 74px)`).join() || "none"}`;
        const lights = [hall, glow, ...(!still() && STEAM[n] || []).map(([x, y], j) => {
          const e = el("div", "steam");
          e.style.cssText = `left:${px(x)}px;top:${py(y)}px;--w:${-j * 0.9}s`;
          e.innerHTML = "<i></i><i></i><i></i>";
          return e;
        })];
        const piece = (w2, h, css) => {
          const c = el("canvas", "home");
          c.width = w2;
          c.height = h;
          c.style.cssText = HU + `width:${w2 * S}px;height:${h * S}px;` + css;
          return c;
        }, foot = piece(120, 160, `left:${HX - 60 * S}px;top:${HY - 152 * S}px`), [dry, full] = [0, 1].map(() => piece(250, 219, `left:${HX - 125 * S}px;top:${HY - 238 * S}px`));
        full.classList.add("full");
        lights.push(full);
        const shine = (on) => lights.forEach((e) => e.classList.toggle("on", on));
        const wc = document.createElement("canvas");
        wc.width = cv.width;
        wc.height = cv.height;
        const w = wc.getContext("2d"), I = {};
        const part = (q, w2, h, l, top, z) => {
          const c = el("canvas", "part");
          c.width = w2;
          c.height = h;
          c.style.cssText = HU + `left:${l}px;top:${top}px;width:${w2 / q}px;height:${h / q}px;z-index:${z}`;
          return c;
        }, wx = X + (st.well + 0.5) * C, far = st.well < 3 ? [318, 366] : [34, 82];
        im("env_tank", 3, 765, 424, 108).className = "great";
        const neck = part(3, 92, 131, wx - 15.33, 729, 2), gauge = part(3, 114, 118, far[0], 732, 2), valve = part(3, 90, 95, far[1], 739, 2);
        const earth = el("div", "earth");
        im("env_l" + land(idx), -51.67, 183.24, 533.33, 756.57, earth).className = "land";
        stones();
        let m = (mid ? mid.m : st.init).slice(), log = mid?.log?.slice() || [], dead = false, done = false, auto = false, wet = /* @__PURE__ */ new Map(), leaks = [], at = new Array(48).fill(0), spin = new Array(48).fill(0), sv = new Array(48).fill(0), hot = -1, hotT = 0, tex = null, last = 0, hush = 0, homeAt = 0;
        const water = snd.hum("water"), kind = (i) => st.fixed.includes(i) ? ["straight", 10] : SH.find(([, b]) => {
          let x = b;
          for (let k = 0; k < 4; k++, x = rot(x)) if (x === m[i]) return 1;
        });
        function update(first) {
          const old = wet, f = flow(st, m), was = homeAt;
          if (!f.home) {
            homeAt = 0;
            shine(false);
          }
          wet = f.wet;
          leaks = f.leaks;
          let base = 1e9, fresh = 0;
          for (const [i, [d]] of wet) if (!old.has(i)) base = Math.min(base, d);
          const now = performance.now();
          for (const [i, [d]] of wet) if (!old.has(i)) {
            at[i] = now + (first ? 300 : 120) + (d - base) * STEP;
            fresh++;
          }
          if (f.home && !was) {
            const run = homeAt = Math.max(now, at[HOME]) + STEP;
            setTimeout(() => {
              if (dead || homeAt !== run) return;
              shine(true);
              if (first) return;
              snd.tone(880, 1175, 0.16, 0, "sine", 0.2);
              buzz(8);
              fx.burst(HX, HY - 40, 18, { v: 70, r: 3, life: 0.7, col: ["#ffe28a", "#fff"] });
              if (!done && !auto && leaks.length) say(ui.word("almost"), 2600);
            }, run - now);
          }
          if (fresh) {
            hush = now + 400 + fresh * STEP * 0.6;
            if (!ui.flag("dry")) snd.air(500, 1300, 0.4, 0.1, 0.05);
          }
          if (!done && solved(st, m)) {
            done = true;
            $("say").style.opacity = 0;
            const e = Math.max(...[...wet.keys()].map((i) => at[i])) - now + 650;
            setTimeout(() => {
              if (!dead) {
                fx.party(215, 380);
                ui.win(log.length, st.par, auto);
              }
            }, Math.max(500, e));
          }
        }
        function tap(i, n2 = 1, quiet) {
          if (st.fixed.includes(i)) {
            snd.tone(200, 150, 0.08, 0, "triangle", 0.3);
            sv[i] = 220;
            return quiet || say(ui.word("stuck"), 1500);
          }
          for (let k = 0; k < n2; k++) m[i] = rot(m[i]);
          spin[i] -= 90 * (n2 === 3 ? -1 : n2);
          if (!quiet || auto) {
            snd.tone(210, 160, 0.06, 0, "triangle", 0.3);
            snd.tone(1500, 1250, 0.05, 0.03, "sine", 0.1);
            snd.air(2200, 1200, 0.07, 0, 0.1);
            buzz(6);
          }
          const was = wet.has(i);
          update();
          if (was && leaks.length) {
            const [q, d] = leaks[0];
            fx.burst(X + (q % 6 + 0.5 + D[d][1] * 0.5) * C, Y + ((q / 6 | 0) + 0.5 + D[d][0] * 0.5) * C, 10, { v: 70, g: 260, r: 2.6, life: 0.6, col: ["#7fdcd8", "#d8fffb"], dx: D[d][1] * 60, dy: D[d][0] * 60 });
          }
        }
        const keep = () => {
          ui.moves(log.length);
          ui.keep({ m, log: log.slice(-200) });
        };
        function draw(now) {
          const k = K * C / PIPE, h = PIPE / 2, oy = 10;
          g.setTransform(1, 0, 0, 1, 0, 0);
          g.clearRect(0, 0, cv.width, cv.height);
          w.setTransform(1, 0, 0, 1, 0, 0);
          w.globalCompositeOperation = "source-over";
          w.clearRect(0, 0, wc.width, wc.height);
          for (let i = 0; i < 48; i++) {
            const [n2, b] = kind(i), a = (turns(b, m[i]) * 90 + spin[i]) * Math.PI / 180, x = (i % 6 + 0.5) * C * K, y = (((i / 6 | 0) + 0.5) * C + oy) * K, W = wet.get(i), pr = W ? clamp((now - at[i]) / (STEP * 1.35), 0, 1) : 0, kk = k * (1 + Math.min(1, Math.abs(spin[i]) / 45) * 0.05);
            const put = (q) => {
              q.setTransform(kk, 0, 0, kk, x, y);
              q.rotate(a);
            };
            put(g);
            if (st.fixed.includes(i)) g.drawImage(I.bracket, -h, -h);
            if (pr < 1) g.drawImage(I[n2 + "_dry"], -h, -h);
            if (pr > 0) for (const [q, p] of [[g, "_wet"], [w, "_m"]]) {
              q.save();
              if (pr < 1) {
                const e = D[W[1]];
                q.setTransform(1, 0, 0, 1, 0, 0);
                q.beginPath();
                q.arc(x + e[1] * C * K / 2, y + e[0] * C * K / 2, pr * C * K * 1.12, 0, 6.283);
                q.clip();
              }
              put(q);
              q.drawImage(I[n2 + p], -h, -h);
              q.restore();
            }
            if (i === hot && now < hotT) {
              g.setTransform(1, 0, 0, 1, 0, 0);
              g.strokeStyle = "#ffd35c";
              g.lineWidth = 4 * K;
              g.globalAlpha = 0.55 + 0.45 * Math.sin(now / 110);
              g.beginPath();
              g.arc(x, y, 28 * K, 0, 6.283);
              g.stroke();
              g.globalAlpha = 1;
            }
          }
          if (!still() && wet.size) {
            w.setTransform(1, 0, 0, 1, 0, 0);
            w.globalCompositeOperation = "source-in";
            const s = K / 3.4, o = now / 26 % 204;
            tex ||= w.createPattern(I.tex, "repeat");
            tex.setTransform(new DOMMatrix([s, 0, 0, s, 0, o * s]));
            w.fillStyle = tex;
            w.fillRect(0, 0, wc.width, wc.height);
            g.setTransform(1, 0, 0, 1, 0, 0);
            g.globalAlpha = 0.5;
            g.drawImage(wc, 0, 0);
            g.globalAlpha = 1;
          }
          for (const [i, d] of leaks) if (now > at[i] + STEP) {
            const x = (i % 6 + 0.5 + D[d][1] * 0.5) * C * K, y = (((i / 6 | 0) + 0.5 + D[d][0] * 0.5) * C + oy) * K, z = 26 * K, b = still() ? 0 : Math.abs(Math.sin(now / 170 + i)) * 4 * K;
            g.setTransform(1, 0, 0, 1, 0, 0);
            g.drawImage(I.leak, x - z / 2, y - z / 2 + b, z, z);
            if (Math.random() < 0.04) fx.add({ x: X + x / K, y: Y - oy + y / K, vx: D[d][1] * 30, vy: D[d][0] * 30, g: 200, r: 2.2, life: 0.5, col: "#a9f0ec" });
          }
        }
        let lf = 0;
        function loop(now) {
          if (dead) return;
          const dt = Math.min(0.03, (now - last) / 1e3);
          last = now;
          let busy = false;
          for (let i = 0; i < 48; i++) if (spin[i] || sv[i]) {
            for (let k = 0; k < 3; k++) {
              sv[i] += (-spin[i] * 620 - sv[i] * 30) * dt / 3;
              spin[i] += sv[i] * dt / 3;
            }
            if (Math.abs(spin[i]) + Math.abs(sv[i]) < 0.4) spin[i] = sv[i] = 0;
            busy = true;
          }
          water.set(ui.flag("dry") ? 0 : now < hush ? 0.045 : leaks.length ? 8e-3 : 0, now < hush ? 900 : 1300);
          if (busy || now - lf > 30) {
            lf = now;
            draw(now);
          }
          requestAnimationFrame(loop);
        }
        const ready = self.door.after(new Promise((r) => {
          const i = new Image();
          i.onload = i.onerror = () => r(i);
          i.src = pic("pieces");
        })).then((all) => {
          if (dead) return;
          for (const n2 in AT) {
            const [x, y, w2, h] = AT[n2], c = I[n2] = document.createElement("canvas");
            c.width = w2;
            c.height = h;
            c.getContext("2d").drawImage(all, x, y, w2, h, 0, 0, w2, h);
          }
          for (const [c, k] of [[neck, "neck"], [gauge, "gauge"], [valve, "valve"]]) c.getContext("2d").drawImage(I[k], 0, 0);
          foot.getContext("2d").drawImage(I.home_base, 0, 0);
          dry.getContext("2d").drawImage(I.home_tank_dry, 0, 0);
          full.getContext("2d").drawImage(I.home_tank_wet, 0, 0);
          update(true);
          last = performance.now();
          requestAnimationFrame(loop);
        });
        cv.onpointerdown = (q) => {
          if (done || auto) return;
          snd.wake();
          const b = cv.getBoundingClientRect(), x = Math.floor((q.clientX - b.left) / scale / C), y = Math.floor(((q.clientY - b.top) / scale - 10) / C);
          if (y < 0 || y > 7 || x < 0 || x > 5) return;
          const i = y * 6 + x;
          if (!st.fixed.includes(i)) log.push(i);
          tap(i);
          if (!done) keep();
        };
        ui.moves(log.length);
        tool("undo", 75, ui.word("undo"), () => {
          if (!done && log.length) {
            tap(log.pop(), 3, true);
            snd.tap();
            keep();
          }
        }, dark);
        tool("reset", 145, ui.word("reset"), () => {
          if (done) return;
          log = [];
          m = st.init.slice();
          snd.tap();
          update();
          keep();
        }, dark);
        tool("hint", 215, ui.word("hint"), () => {
          if (done) return;
          const bad = st.need.filter((i) => m[i] !== st.sol[i]);
          if (!bad.length) return;
          bad.sort((a, b) => wet.has(b) - wet.has(a));
          hot = bad[0];
          hotT = performance.now() + 2600;
          say(ui.word("thisOne"));
        }, dark);
        const wb = tool("water", 285, ui.word("dryName"), () => {
          ui.flag("dry", !ui.flag("dry"));
          snd.tap();
          mark();
          say(ui.flag("dry") ? ui.word("dryOff") : ui.word("dryOn"), 1500);
        }, dark), mark = () => {
          wb.classList.toggle("off", ui.flag("dry"));
          wb.ariaPressed = !ui.flag("dry");
        };
        mark();
        muteTool(355, dark);
        return {
          ready,
          stop() {
            dead = true;
            water.stop();
          },
          get s() {
            return { m, done };
          },
          async solve() {
            if (done || auto) return;
            auto = true;
            const q = [src], seen = new Set(q);
            while (q.length) {
              const i = q.shift();
              if (dead) return;
              const n2 = turns(m[i], st.sol[i]);
              if (n2) {
                tap(i, n2, true);
                await wait(still() ? 40 : 110);
              }
              for (let d = 0; d < 4; d++) if (st.sol[i] >> d & 1 && !(i === HOME && !d) && !(i === src && d === 2)) {
                const z = ((i / 6 | 0) + D[d][0]) * 6 + i % 6 + D[d][1];
                if (!seen.has(z)) {
                  seen.add(z);
                  q.push(z);
                }
              }
            }
          }
        };
      },
      /** the place and the land of the next stage come while this one is played */
      ahead: (_, idx) => ["env_l" + land(idx), "env_p" + place(idx)]
    };
  }
});

// games/pipes/main.js
import { start } from "../../engines/city/1/shell.js";

// games/pipes/stages.js
var stages_default = [
  { "mark": "drop tree", "well": 0, "sol": [6, 12, 3, 10, 12, 13, 5, 3, 10, 12, 5, 6, 5, 11, 14, 3, 9, 6, 5, 3, 14, 3, 11, 13, 7, 10, 12, 5, 9, 3, 7, 12, 5, 14, 7, 12, 5, 3, 9, 9, 10, 9, 5, 9, 14, 5, 5, 13], "need": [0, 1, 2, 3, 4, 6, 7, 8, 9, 10, 12, 15, 16, 18, 24, 25, 26, 30, 31, 32, 36, 37, 38, 42], "fixed": [12, 18, 36], "init": [6, 3, 3, 10, 3, 11, 10, 9, 10, 6, 10, 12, 5, 13, 14, 9, 6, 9, 5, 3, 14, 6, 11, 13, 13, 5, 6, 10, 12, 12, 13, 6, 5, 13, 14, 6, 5, 6, 3, 9, 5, 6, 10, 12, 14, 10, 5, 7], "par": 25 },
  { "mark": "waves house", "well": 0, "sol": [6, 10, 9, 10, 13, 3, 3, 12, 3, 5, 5, 5, 6, 9, 7, 10, 5, 7, 3, 10, 12, 14, 14, 6, 6, 10, 9, 6, 5, 5, 5, 10, 6, 14, 7, 13, 7, 12, 10, 13, 13, 10, 7, 9, 3, 12, 11, 12], "need": [0, 1, 2, 6, 7, 12, 13, 18, 19, 20, 24, 25, 26, 30, 36, 37, 42, 43], "fixed": [1, 19, 30], "init": [9, 10, 3, 5, 7, 12, 12, 12, 3, 10, 10, 5, 9, 12, 11, 5, 10, 13, 12, 10, 6, 7, 13, 3, 3, 10, 6, 9, 10, 10, 5, 10, 3, 13, 14, 13, 11, 12, 5, 11, 11, 5, 11, 3, 6, 9, 11, 12], "par": 21 },
  { "mark": "tank pipe", "well": 4, "sol": [14, 6, 13, 13, 9, 13, 6, 13, 5, 6, 12, 5, 5, 3, 9, 9, 9, 13, 5, 12, 10, 10, 13, 14, 5, 6, 10, 12, 14, 11, 3, 9, 14, 3, 12, 12, 11, 12, 3, 9, 3, 12, 7, 10, 6, 7, 6, 9], "need": [1, 2, 6, 7, 8, 12, 13, 14, 18, 24, 25, 26, 27, 30, 31, 33, 34, 40, 41, 46, 47], "fixed": [8, 12, 18], "init": [14, 12, 13, 11, 12, 13, 12, 11, 5, 3, 9, 5, 5, 9, 6, 12, 12, 14, 5, 6, 5, 10, 13, 13, 5, 9, 5, 12, 11, 14, 9, 3, 11, 6, 3, 3, 13, 12, 9, 9, 6, 3, 14, 5, 3, 11, 3, 9], "par": 30 },
  { "mark": "drop house", "well": 0, "sol": [5, 5, 3, 14, 10, 12, 14, 14, 6, 9, 12, 5, 6, 9, 3, 14, 10, 9, 9, 12, 13, 3, 10, 12, 3, 5, 13, 3, 6, 5, 14, 12, 5, 10, 6, 13, 10, 6, 14, 10, 13, 5, 6, 11, 9, 6, 3, 9], "need": [2, 3, 4, 5, 8, 9, 11, 14, 15, 16, 17, 21, 22, 23, 29, 34, 35, 37, 38, 39, 40, 41, 42, 43, 44, 46, 47], "fixed": [4, 16, 22], "init": [5, 5, 12, 11, 10, 9, 7, 13, 3, 3, 6, 10, 3, 9, 12, 13, 10, 12, 6, 12, 11, 3, 10, 3, 6, 5, 7, 12, 9, 10, 13, 12, 10, 10, 12, 13, 10, 6, 13, 5, 7, 10, 9, 7, 3, 12, 12, 3], "par": 44 },
  { "mark": "branch leaf", "well": 3, "sol": [6, 10, 11, 12, 6, 3, 3, 10, 10, 13, 11, 9, 11, 7, 6, 9, 6, 14, 14, 13, 7, 12, 3, 13, 6, 10, 5, 5, 13, 10, 6, 10, 9, 5, 7, 3, 5, 6, 14, 13, 7, 12, 3, 9, 3, 13, 5, 14], "need": [0, 1, 2, 3, 6, 7, 8, 9, 14, 15, 20, 21, 26, 27, 30, 31, 32, 33, 36, 37, 38, 39, 42, 43, 44, 45], "fixed": [26, 36], "init": [3, 5, 13, 9, 3, 3, 6, 5, 5, 11, 14, 6, 7, 13, 12, 6, 12, 7, 14, 7, 13, 3, 9, 7, 12, 10, 5, 10, 13, 10, 9, 5, 6, 10, 14, 3, 5, 12, 11, 7, 13, 3, 3, 3, 6, 7, 5, 13], "par": 45 },
  { "mark": "basin leaf", "well": 4, "sol": [12, 6, 11, 10, 12, 3, 12, 3, 12, 6, 9, 3, 6, 10, 3, 13, 6, 12, 5, 6, 7, 3, 9, 5, 13, 7, 10, 5, 6, 9, 5, 7, 13, 11, 7, 12, 12, 11, 9, 6, 13, 5, 9, 10, 12, 3, 15, 9], "need": [1, 2, 3, 4, 7, 8, 9, 10, 14, 15, 16, 17, 21, 22, 23, 28, 29, 34, 35, 39, 40, 41, 45, 46, 47], "fixed": [3, 23], "init": [9, 3, 14, 10, 9, 6, 12, 3, 6, 3, 3, 12, 6, 5, 6, 14, 6, 9, 10, 6, 13, 9, 3, 5, 11, 11, 5, 5, 9, 3, 10, 7, 11, 13, 14, 9, 12, 11, 6, 9, 11, 5, 6, 5, 9, 12, 15, 9], "par": 40 },
  { "mark": "gate pipe", "well": 3, "sol": [6, 10, 9, 3, 10, 5, 5, 6, 14, 9, 3, 9, 5, 5, 6, 6, 12, 9, 3, 14, 14, 9, 3, 12, 6, 11, 9, 5, 10, 5, 5, 7, 6, 7, 6, 9, 7, 12, 10, 5, 3, 12, 3, 11, 10, 14, 10, 9], "need": [0, 1, 2, 6, 12, 15, 16, 18, 19, 20, 21, 22, 23, 24, 25, 26, 29, 30, 34, 35, 36, 37, 40, 41, 42, 43, 44, 45, 46, 47], "fixed": [30, 44], "init": [3, 5, 12, 6, 10, 5, 5, 12, 14, 6, 6, 12, 10, 5, 3, 12, 6, 3, 3, 11, 13, 6, 12, 3, 6, 13, 3, 5, 10, 5, 5, 14, 12, 7, 12, 6, 7, 3, 5, 5, 6, 9, 12, 14, 10, 14, 5, 6], "par": 43 },
  { "mark": "branch house", "well": 0, "sol": [6, 14, 9, 6, 12, 5, 3, 13, 6, 9, 5, 9, 7, 3, 13, 13, 5, 9, 9, 6, 11, 12, 3, 12, 12, 5, 14, 3, 10, 9, 3, 5, 12, 7, 7, 5, 6, 13, 14, 14, 14, 10, 7, 9, 11, 11, 3, 13], "need": [0, 1, 2, 3, 4, 6, 7, 8, 9, 10, 13, 14, 16, 19, 20, 21, 22, 23, 25, 27, 28, 29, 31, 36, 37, 42, 43], "fixed": [10, 31], "init": [12, 14, 3, 12, 12, 10, 12, 11, 3, 6, 5, 3, 11, 6, 13, 11, 10, 6, 12, 9, 7, 6, 6, 9, 9, 10, 11, 6, 5, 3, 12, 5, 6, 14, 13, 10, 3, 7, 14, 11, 11, 5, 14, 3, 13, 11, 3, 14], "par": 50 },
  { "mark": "gate waves", "well": 1, "sol": [6, 3, 3, 12, 7, 9, 12, 6, 14, 9, 13, 12, 6, 9, 5, 5, 14, 7, 3, 14, 11, 10, 12, 12, 14, 7, 12, 10, 5, 12, 5, 5, 3, 10, 11, 12, 5, 3, 12, 6, 14, 13, 3, 6, 11, 11, 11, 9], "need": [2, 3, 7, 8, 9, 12, 13, 14, 18, 19, 20, 21, 22, 25, 26, 28, 31, 32, 33, 34, 35, 37, 38, 39, 40, 41, 43, 44, 45, 46, 47], "fixed": [21], "init": [6, 12, 9, 9, 7, 12, 9, 12, 11, 6, 7, 6, 3, 3, 10, 10, 11, 13, 9, 13, 14, 10, 3, 9, 11, 11, 3, 5, 10, 6, 5, 10, 12, 10, 13, 12, 10, 6, 6, 9, 11, 7, 12, 12, 13, 13, 13, 3], "par": 51 },
  { "mark": "basin drop", "well": 1, "sol": [14, 6, 3, 14, 10, 12, 14, 6, 14, 9, 6, 9, 11, 7, 9, 6, 3, 12, 5, 7, 12, 6, 14, 9, 13, 3, 11, 9, 7, 12, 10, 14, 11, 14, 7, 13, 12, 6, 11, 6, 13, 5, 12, 6, 10, 9, 3, 9], "need": [2, 3, 4, 5, 7, 8, 9, 10, 11, 13, 14, 16, 17, 19, 20, 21, 22, 23, 25, 26, 27, 28, 29, 34, 35, 39, 40, 41, 43, 44, 45, 46, 47], "fixed": [4], "init": [11, 12, 12, 11, 10, 12, 14, 9, 11, 3, 9, 3, 13, 11, 9, 9, 3, 3, 5, 13, 6, 3, 11, 9, 7, 3, 13, 12, 13, 9, 10, 7, 13, 14, 11, 7, 6, 3, 11, 12, 13, 10, 12, 3, 5, 9, 12, 9], "par": 43 },
  { "mark": "pipe gear", "well": 3, "sol": [12, 6, 15, 10, 10, 12, 6, 11, 13, 6, 6, 9, 3, 10, 13, 6, 11, 12, 10, 3, 3, 9, 6, 9, 7, 11, 13, 6, 5, 10, 6, 13, 6, 12, 5, 13, 10, 11, 7, 11, 11, 12, 10, 9, 3, 14, 10, 9], "need": [1, 2, 3, 4, 5, 6, 7, 8, 10, 11, 12, 13, 14, 15, 16, 17, 20, 21, 22, 23, 28, 32, 33, 34, 38, 39, 40, 41, 44, 45, 46, 47], "fixed": [4], "init": [6, 3, 15, 5, 10, 3, 12, 13, 11, 12, 12, 6, 12, 10, 7, 3, 14, 9, 5, 6, 3, 12, 3, 6, 14, 7, 11, 6, 10, 10, 6, 13, 12, 9, 10, 13, 10, 13, 14, 7, 7, 6, 10, 12, 6, 7, 5, 6], "par": 55 },
  { "mark": "leaf pipe", "well": 4, "sol": [6, 10, 13, 6, 12, 6, 7, 12, 3, 11, 13, 5, 3, 13, 6, 10, 9, 5, 11, 5, 7, 10, 12, 9, 12, 5, 7, 12, 5, 11, 7, 3, 11, 9, 5, 3, 6, 10, 6, 13, 7, 12, 13, 3, 6, 12, 7, 9], "need": [0, 1, 2, 3, 4, 6, 7, 8, 9, 10, 12, 13, 14, 15, 16, 19, 20, 21, 22, 25, 26, 27, 28, 31, 32, 33, 34, 40, 41, 46, 47], "fixed": [34], "init": [3, 5, 14, 6, 6, 9, 14, 6, 9, 13, 11, 5, 9, 11, 9, 10, 6, 5, 13, 10, 7, 5, 9, 12, 12, 10, 14, 6, 5, 11, 13, 9, 7, 12, 5, 12, 9, 5, 6, 11, 11, 9, 13, 3, 6, 6, 11, 12], "par": 42 },
  { "mark": "basin waves", "well": 2, "sol": [9, 7, 3, 10, 10, 12, 10, 13, 6, 10, 10, 13, 5, 7, 3, 12, 6, 13, 12, 12, 10, 3, 9, 5, 14, 6, 11, 14, 6, 5, 6, 14, 14, 14, 12, 5, 3, 15, 11, 13, 5, 5, 3, 3, 14, 9, 3, 9], "need": [2, 3, 4, 5, 8, 9, 10, 11, 14, 15, 16, 17, 21, 22, 23, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 43, 44, 45, 46, 47], "fixed": [], "init": [6, 11, 6, 5, 5, 3, 10, 7, 9, 5, 5, 11, 10, 13, 9, 3, 3, 14, 3, 12, 10, 12, 12, 10, 14, 3, 11, 7, 3, 10, 3, 11, 13, 14, 3, 10, 9, 15, 7, 11, 10, 10, 12, 9, 13, 9, 12, 12], "par": 49 },
  { "mark": "house leaf", "well": 3, "sol": [6, 12, 7, 14, 10, 12, 5, 3, 15, 11, 12, 5, 5, 7, 3, 10, 13, 5, 3, 10, 12, 11, 7, 9, 9, 14, 3, 14, 9, 5, 11, 12, 6, 9, 11, 3, 3, 5, 7, 12, 11, 12, 11, 13, 3, 13, 12, 7], "need": [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 14, 15, 16, 17, 18, 19, 20, 22, 23, 26, 27, 28, 32, 33, 38, 39, 44, 45], "fixed": [], "init": [9, 6, 13, 11, 5, 6, 10, 6, 15, 7, 3, 5, 10, 11, 6, 10, 14, 10, 9, 5, 9, 11, 13, 6, 9, 13, 6, 7, 3, 5, 11, 9, 9, 12, 14, 9, 12, 5, 11, 6, 11, 12, 11, 13, 9, 7, 9, 13], "par": 48 },
  { "mark": "gauge pipe", "well": 3, "sol": [6, 12, 3, 10, 14, 12, 5, 3, 14, 14, 13, 5, 3, 10, 13, 3, 11, 9, 7, 11, 3, 14, 12, 10, 12, 11, 14, 7, 9, 12, 10, 9, 9, 3, 12, 9, 3, 14, 10, 6, 7, 12, 11, 9, 13, 6, 11, 9], "need": [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 20, 21, 22, 27, 28, 33, 34, 40, 41, 45, 46, 47], "fixed": [], "init": [3, 12, 12, 5, 14, 3, 10, 6, 7, 11, 7, 10, 9, 10, 7, 12, 13, 6, 13, 11, 9, 11, 6, 10, 9, 13, 13, 14, 3, 6, 10, 6, 3, 3, 6, 12, 12, 14, 10, 3, 11, 6, 14, 3, 7, 12, 7, 6], "par": 45 },
  { "mark": "maze drop", "well": 2, "sol": [6, 3, 5, 6, 7, 3, 6, 12, 5, 10, 5, 6, 7, 11, 13, 5, 11, 6, 5, 6, 13, 13, 9, 7, 3, 11, 11, 12, 6, 12, 6, 5, 13, 3, 9, 5, 6, 10, 14, 12, 6, 13, 3, 10, 13, 3, 11, 9], "need": [2, 6, 7, 8, 12, 13, 14, 18, 19, 20, 24, 25, 26, 27, 28, 29, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46, 47], "fixed": [], "init": [3, 9, 10, 9, 14, 9, 6, 6, 5, 10, 10, 12, 11, 7, 14, 5, 13, 12, 5, 3, 13, 14, 9, 13, 6, 13, 13, 9, 6, 9, 3, 5, 11, 6, 6, 5, 6, 5, 11, 12, 9, 11, 9, 5, 11, 3, 14, 3], "par": 42 },
  { "mark": "mirror waves", "well": 2, "sol": [6, 10, 15, 10, 14, 12, 7, 12, 5, 6, 9, 5, 3, 13, 7, 9, 6, 9, 10, 3, 13, 13, 3, 12, 3, 6, 7, 12, 6, 13, 6, 14, 3, 11, 11, 13, 7, 14, 6, 14, 10, 9, 3, 5, 7, 9, 9, 5], "need": [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 19, 20, 22, 23, 26, 27, 28, 29, 32, 33, 34, 35, 38, 39, 40, 41, 44, 45], "fixed": [], "init": [6, 5, 15, 5, 7, 3, 11, 9, 5, 12, 9, 10, 6, 14, 13, 3, 3, 6, 10, 12, 7, 11, 9, 3, 9, 9, 14, 9, 9, 14, 12, 14, 9, 13, 13, 7, 14, 7, 6, 11, 5, 12, 3, 10, 14, 6, 12, 10], "par": 55 },
  { "mark": "clock drop", "well": 0, "sol": [6, 10, 9, 9, 6, 9, 3, 12, 7, 11, 6, 12, 6, 5, 14, 6, 9, 5, 6, 13, 10, 3, 12, 5, 3, 11, 12, 5, 7, 13, 6, 7, 3, 12, 7, 13, 6, 14, 12, 7, 15, 13, 7, 9, 3, 11, 11, 9], "need": [0, 1, 2, 6, 7, 10, 11, 13, 15, 16, 17, 18, 19, 21, 22, 23, 24, 25, 26, 28, 29, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46, 47], "fixed": [], "init": [12, 10, 12, 12, 3, 3, 9, 9, 11, 11, 12, 9, 12, 10, 13, 3, 12, 10, 3, 11, 10, 9, 6, 5, 6, 13, 3, 10, 14, 11, 12, 7, 3, 3, 13, 7, 3, 11, 6, 14, 15, 7, 13, 6, 3, 11, 14, 12], "par": 58 },
  { "mark": "gear drop", "well": 3, "sol": [6, 12, 3, 10, 12, 7, 5, 7, 14, 12, 7, 12, 5, 3, 13, 3, 11, 13, 5, 6, 11, 10, 10, 13, 3, 13, 6, 14, 12, 5, 3, 3, 11, 13, 3, 13, 6, 13, 6, 3, 14, 9, 12, 12, 5, 6, 9, 3], "need": [0, 1, 2, 3, 4, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 31, 32, 33, 34, 35, 39, 40, 41, 45, 46], "fixed": [], "init": [9, 9, 6, 5, 6, 14, 5, 14, 13, 3, 13, 3, 10, 9, 7, 12, 7, 11, 10, 6, 14, 10, 5, 11, 6, 11, 12, 13, 3, 10, 12, 12, 11, 11, 6, 11, 9, 11, 9, 9, 7, 3, 9, 3, 10, 3, 3, 9], "par": 76 },
  { "mark": "gear waves", "well": 4, "sol": [9, 5, 3, 10, 14, 12, 6, 6, 12, 11, 7, 13, 6, 9, 5, 9, 3, 13, 5, 6, 11, 14, 14, 9, 5, 5, 9, 3, 11, 12, 3, 11, 14, 14, 12, 5, 6, 14, 9, 5, 3, 13, 3, 11, 10, 9, 6, 9], "need": [2, 3, 4, 5, 7, 8, 10, 11, 12, 13, 14, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46, 47], "fixed": [], "init": [9, 5, 3, 5, 11, 6, 6, 9, 3, 11, 13, 7, 9, 3, 10, 9, 9, 7, 10, 3, 7, 7, 13, 12, 5, 5, 12, 3, 14, 6, 12, 14, 7, 13, 6, 10, 3, 13, 6, 10, 12, 11, 9, 13, 10, 3, 12, 3], "par": 67 },
  { "mark": "split branch", "well": 5, "sol": [6, 6, 9, 7, 6, 12, 11, 3, 14, 10, 13, 5, 6, 10, 9, 6, 15, 13, 3, 14, 14, 11, 11, 9, 3, 7, 9, 3, 14, 6, 6, 13, 11, 9, 13, 3, 3, 15, 14, 12, 6, 10, 12, 3, 9, 3, 10, 12], "need": [1, 2, 4, 5, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 25, 26, 30, 31, 36, 37, 38, 39, 43, 44, 45, 46, 47], "fixed": [], "init": [12, 12, 6, 7, 9, 3, 13, 12, 7, 5, 13, 10, 9, 5, 12, 6, 15, 13, 12, 13, 11, 11, 13, 3, 3, 11, 9, 6, 14, 3, 9, 11, 13, 12, 7, 9, 6, 15, 7, 6, 3, 10, 6, 9, 3, 6, 10, 9], "par": 50 },
  { "mark": "drop maze", "well": 1, "sol": [5, 6, 15, 12, 6, 12, 5, 7, 11, 11, 9, 5, 6, 11, 12, 14, 6, 13, 7, 10, 11, 12, 7, 9, 5, 5, 3, 3, 11, 12, 3, 10, 10, 14, 12, 5, 12, 6, 12, 7, 11, 9, 5, 5, 3, 9, 3, 10], "need": [1, 2, 3, 4, 5, 7, 8, 9, 10, 11, 12, 13, 14, 16, 17, 18, 19, 20, 21, 22, 23, 24, 27, 28, 29, 30, 31, 32, 33, 34, 35, 37, 38, 39, 40, 41, 43, 44, 45], "fixed": [], "init": [10, 12, 15, 9, 9, 12, 10, 11, 7, 14, 6, 10, 9, 7, 6, 13, 3, 7, 14, 10, 7, 6, 14, 6, 10, 10, 9, 12, 7, 12, 3, 5, 5, 13, 3, 5, 9, 3, 9, 11, 7, 6, 5, 5, 9, 3, 12, 5], "par": 65 },
  { "mark": "rings pipe", "well": 3, "sol": [9, 11, 5, 12, 9, 10, 9, 13, 3, 10, 10, 12, 6, 14, 10, 12, 6, 13, 7, 11, 14, 11, 13, 5, 3, 12, 7, 12, 3, 9, 6, 13, 5, 7, 12, 10, 5, 7, 13, 7, 9, 9, 3, 9, 3, 13, 12, 9], "need": [2, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 36, 37, 38, 39, 40, 42, 43, 44, 45], "fixed": [], "init": [12, 7, 10, 3, 6, 5, 6, 7, 12, 5, 5, 9, 9, 7, 10, 9, 6, 7, 11, 13, 11, 7, 7, 10, 9, 9, 14, 6, 9, 3, 3, 11, 10, 11, 12, 10, 10, 13, 7, 13, 12, 3, 12, 6, 9, 14, 12, 6], "par": 58 },
  { "mark": "maze pipe", "well": 4, "sol": [10, 6, 13, 7, 12, 13, 6, 11, 9, 5, 14, 14, 7, 12, 6, 14, 14, 12, 5, 3, 13, 7, 11, 13, 3, 14, 9, 5, 6, 9, 6, 13, 6, 9, 7, 12, 3, 13, 5, 11, 7, 9, 14, 3, 9, 10, 5, 5], "need": [1, 2, 6, 7, 8, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 40, 41, 43, 44, 46], "fixed": [], "init": [10, 3, 7, 14, 3, 11, 12, 13, 3, 5, 7, 7, 14, 12, 6, 11, 7, 3, 10, 9, 14, 11, 13, 14, 6, 11, 6, 10, 12, 6, 3, 7, 6, 12, 14, 6, 6, 11, 10, 14, 14, 12, 14, 12, 12, 5, 10, 5], "par": 60 },
  { "mark": "tank rings", "well": 0, "sol": [6, 14, 9, 10, 5, 5, 5, 5, 11, 6, 14, 12, 5, 7, 12, 5, 5, 5, 3, 9, 3, 13, 7, 13, 3, 7, 13, 7, 15, 9, 3, 3, 14, 7, 11, 12, 6, 10, 12, 3, 14, 13, 5, 9, 3, 10, 11, 9], "need": [0, 1, 2, 6, 7, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 27, 28, 29, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 44, 45, 46, 47], "fixed": [], "init": [6, 13, 3, 10, 5, 10, 5, 10, 14, 3, 7, 12, 10, 11, 3, 5, 5, 10, 6, 12, 9, 13, 7, 11, 6, 7, 7, 11, 15, 3, 12, 12, 14, 11, 13, 9, 3, 5, 9, 9, 11, 7, 10, 3, 6, 5, 11, 9], "par": 46 },
  { "mark": "cross waves", "well": 4, "sol": [6, 10, 11, 14, 10, 12, 3, 14, 10, 13, 11, 5, 5, 7, 14, 9, 6, 9, 6, 11, 13, 9, 3, 12, 3, 10, 13, 6, 14, 9, 6, 10, 13, 3, 11, 12, 5, 6, 13, 7, 12, 5, 3, 9, 3, 10, 14, 9], "need": [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 13, 14, 15, 16, 17, 18, 19, 20, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 41, 42, 43, 44, 45, 46, 47], "fixed": [], "init": [3, 5, 14, 13, 5, 9, 12, 11, 5, 7, 13, 5, 10, 13, 14, 3, 6, 12, 3, 13, 13, 9, 3, 3, 9, 5, 13, 9, 11, 9, 9, 5, 11, 6, 14, 9, 10, 6, 11, 14, 3, 10, 3, 6, 6, 5, 7, 6], "par": 62 },
  { "mark": "moon drop", "well": 4, "sol": [6, 14, 13, 6, 12, 13, 7, 13, 7, 9, 3, 12, 7, 11, 13, 5, 10, 5, 3, 12, 7, 14, 12, 5, 13, 5, 7, 11, 11, 9, 9, 3, 11, 12, 6, 13, 5, 6, 13, 3, 10, 12, 7, 3, 6, 10, 6, 9], "need": [0, 1, 2, 3, 4, 6, 7, 8, 9, 10, 11, 12, 13, 14, 17, 18, 19, 20, 21, 22, 23, 25, 26, 27, 28, 29, 31, 32, 33, 39, 40, 41, 46, 47], "fixed": [], "init": [6, 7, 11, 9, 3, 14, 11, 13, 13, 6, 6, 3, 13, 7, 7, 10, 10, 5, 12, 3, 11, 11, 3, 5, 7, 10, 7, 7, 14, 6, 12, 9, 7, 9, 6, 14, 5, 12, 13, 6, 10, 3, 7, 6, 9, 5, 9, 3], "par": 59 },
  { "mark": "key drop", "well": 1, "sol": [6, 10, 13, 7, 9, 5, 5, 10, 3, 12, 3, 12, 3, 12, 14, 7, 12, 12, 6, 13, 11, 7, 11, 12, 3, 13, 6, 13, 10, 5, 6, 11, 9, 3, 14, 13, 3, 10, 14, 12, 7, 13, 6, 6, 11, 9, 3, 9], "need": [0, 1, 2, 6, 8, 9, 12, 13, 15, 16, 18, 19, 21, 22, 23, 24, 25, 26, 27, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 43, 44, 45, 46, 47], "fixed": [], "init": [3, 5, 14, 11, 6, 5, 5, 10, 12, 12, 9, 6, 6, 6, 14, 13, 6, 9, 3, 11, 14, 7, 7, 3, 12, 7, 6, 14, 10, 5, 3, 14, 6, 6, 13, 7, 9, 5, 7, 9, 11, 14, 6, 3, 7, 12, 9, 12], "par": 54 },
  { "mark": "house crown", "well": 4, "sol": [6, 10, 9, 6, 14, 12, 5, 3, 14, 5, 3, 13, 7, 10, 10, 11, 14, 13, 7, 14, 14, 14, 9, 5, 3, 9, 3, 13, 6, 9, 6, 13, 13, 7, 11, 12, 3, 7, 13, 3, 12, 5, 6, 6, 14, 5, 7, 9], "need": [0, 1, 2, 3, 4, 5, 6, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 33, 34, 35, 39, 40, 41, 46, 47], "fixed": [], "init": [6, 5, 12, 9, 7, 12, 10, 3, 11, 5, 6, 7, 13, 5, 10, 13, 7, 14, 14, 13, 7, 11, 6, 5, 12, 9, 12, 11, 9, 3, 9, 13, 7, 11, 13, 12, 3, 13, 13, 6, 9, 10, 12, 6, 7, 10, 14, 6], "par": 54 },
  { "mark": "crown pipe", "well": 4, "sol": [6, 10, 13, 6, 14, 12, 3, 12, 3, 15, 11, 13, 5, 5, 6, 9, 14, 5, 6, 9, 7, 12, 7, 5, 5, 6, 11, 13, 6, 9, 3, 9, 6, 11, 11, 12, 10, 11, 7, 14, 12, 5, 3, 11, 3, 9, 7, 9], "need": [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 14, 15, 17, 18, 19, 20, 21, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 38, 39, 40, 41, 44, 45, 46, 47], "fixed": [], "init": [3, 5, 7, 9, 11, 3, 9, 9, 12, 15, 13, 13, 5, 10, 12, 12, 7, 10, 12, 6, 13, 9, 13, 10, 10, 3, 13, 11, 9, 3, 6, 9, 3, 14, 7, 6, 10, 7, 13, 14, 9, 10, 9, 13, 6, 12, 11, 6], "par": 68 }
];

// games/pipes/text.js
var text_default = {
  goal: "أوصل الماء إلى البيت بلا تسرّب",
  won: "وصل الماء إلى البيت",
  set: 2,
  unit: "تدويرة",
  names: ["بيت العائلة", "عشاء العائلة", "كرسي الجدة", "بيت الجد", "مدفأة الجد", "حكاية المساء", "المخبز", "فرن الصباح", "كعك المخبز", "السوق الشعبي", "ركن التمر", "فوانيس السوق", "ورشة المخترع", "ركن التروس", "المضخة القديمة", "مغسلة الملابس", "حبل الغسيل", "مناشف دافئة", "المزرعة", "حظيرة العجل", "بيض الصباح", "المشتل الزجاجي", "ركن الورد", "بيت الفراشات", "العمارة", "شقة العازف", "عيد ميلاد", "الفندق", "بهو الفندق", "ليلة الاحتفال"],
  help: "المس القطع لتدور حتى يصعد الماء من الخزان إلى البيت بلا تسرّب. كل قطعة يصلها الماء يجب أن تتصل من كل أطرافها. وبعض القطع خادعة.",
  almost: "وصل الماء إلى البيت، بقي أن توقف التسرّب",
  stuck: "هذه القطعة مثبتة لا تدور",
  undo: "تراجع",
  reset: "إعادة",
  hint: "تلميح",
  thisOne: "هذه من طريق الماء، وليست في وضعها الصحيح",
  dryName: "صوت جريان الماء",
  dryOff: "أُطفئ صوت جريان الماء",
  dryOn: "صوت جريان الماء يعمل"
};

// games/pipes/main.js
start({ stages: stages_default, text: text_default, look: () => Promise.resolve().then(() => (init_look_modern(), look_modern_exports)) });
