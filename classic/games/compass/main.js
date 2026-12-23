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

// ../../../tmp/mind-release/games/compass/rules.js
import { spring, shuffle, inBox, TAU } from "../../engines/math/1.js";
var LANDS, C, M, near, rules_default;
var init_rules = __esm({
  "../../../tmp/mind-release/games/compass/rules.js"() {
    LANDS = ["tower", "palm", "dome", "tent", "well", "boat", "mill", "home"];
    C = [215, 672, 104];
    M = [215, 296, 356, 306];
    near = (a, b) => {
      let d = (a - b) % TAU;
      if (d > Math.PI) d -= TAU;
      if (d < -Math.PI) d += TAU;
      return d;
    };
    rules_default = {
      id: "compass",
      mode: "run",
      max: 25,
      run: { rounds: 10 },
      sayY: 64,
      create(_, api) {
        const { run, rnd, emit } = api;
        let L, A, B, D, want, ang = -Math.PI / 2, nd = { v: -Math.PI / 2 }, phase, t0, look, drag = 0, shut = { v: 0 }, showT = 0, ok = 0, btn = { x: 215, y: 826, w: 170, h: 52, t: api.word("fix") }, ground, bad = 0;
        const tol = () => Math.max(10, 32 - run.lv * 1.4) * Math.PI / 180, dir = (a, b) => Math.atan2(b.y - a.y, b.x - a.x);
        function next(from) {
          const n = Math.min(8, 5 + (run.lv >> 1));
          for (let tries = 0; ; tries++) {
            L = [];
            for (const k of shuffle(LANDS, rnd).slice(0, n)) {
              let q, c = 0;
              do
                q = { k, x: M[0] - 138 + rnd() * 276, y: M[1] - 108 + rnd() * 212 };
              while (L.some((o) => Math.hypot(o.x - q.x, o.y - q.y) < 78 - n * 1.6) && c++ < 200);
              L.push(q);
            }
            [A, B, D] = shuffle(L, rnd);
            want = near(dir(A, D) - dir(A, B), 0);
            const front = Math.abs(dir(A, B) + Math.PI / 2);
            if ((run.lv < 2 || front > 0.9) && Math.hypot(A.x - D.x, A.y - D.y) > 75 && Math.abs(want) > 0.3 || tries > 60) break;
          }
          look = run.lv < 3 ? 0 : Math.max(1.9, 6 - run.lv * 0.22);
          phase = "ask";
          t0 = 0;
          showT = 0;
          ang = -Math.PI / 2;
          api.wake();
        }
        next();
        function fix() {
          if (phase !== "ask") return;
          phase = "show";
          ok = Math.abs(near(ang + Math.PI / 2, want)) < tol();
          emit("fix");
          if (ok) emit("spark", { want });
          const over = run.mark(ok);
          if (!over) api.later(ok ? 1500 : 2600, next);
        }
        const set = (x, y) => {
          ang = Math.atan2(y - C[1], x - C[0]);
          const s = Math.round(ang / (Math.PI / 18));
          if (s !== set.s) {
            set.s = s;
            emit("turn");
          }
        };
        return {
          /* what the look may see */
          get phase() {
            return phase;
          },
          get A() {
            return A;
          },
          get B() {
            return B;
          },
          get showT() {
            return showT;
          },
          get D() {
            return D;
          },
          get ok() {
            return ok;
          },
          get L() {
            return L;
          },
          shut,
          get want() {
            return want;
          },
          tol,
          nd,
          btn,
          get drag() {
            return drag;
          },
          idle: true,
          down(x, y) {
            if (inBox(x, y, btn)) {
              btn.down = 1;
              return;
            }
            if (phase === "ask" && Math.hypot(x - C[0], y - C[1]) < 140) {
              drag = 1;
              set(x, y);
            }
          },
          move(x, y) {
            if (drag) set(x, y);
          },
          up(x, y) {
            drag = 0;
            if (btn.down) {
              btn.down = 0;
              if (inBox(x, y, btn, 16)) fix();
            }
          },
          probe() {
            if (phase !== "ask") return null;
            const a = want - Math.PI / 2;
            if (Math.abs(near(ang, a)) > 0.05) return { drag: [[C[0] + Math.cos(ang) * 80, C[1] + Math.sin(ang) * 80], [C[0] + Math.cos(a) * 80, C[1] + Math.sin(a) * 80]], n: 5 };
            return { tap: [btn.x, btn.y] };
          },
          step(dt) {
            if (!api.paused) t0 += dt;
            const hide = phase === "ask" && look && t0 > look;
            if (hide && shut.v < 0.02 && !shut.on) {
              shut.on = 1;
              emit("cloth");
            }
            if (!hide) shut.on = 0;
            spring(shut, hide ? 1 : 0, dt, 70, 14, api.calm);
            if (phase === "show") showT = Math.min(1, showT + dt * 1.6);
            const d = near(ang, nd.v);
            nd.s = (nd.s || 0) + (d * 150 - (nd.s || 0) * 13) * dt;
            if (api.calm) nd.v = ang;
            else nd.v += nd.s * dt;
            btn.on = phase === "ask";
          }
        };
      }
    };
  }
});

// ../../../tmp/mind-release/games/compass/look-modern.js
var look_modern_exports = {};
__export(look_modern_exports, {
  default: () => look_modern_default
});
import { rng, ease, clamp, TAU as TAU2 } from "../../engines/math/1.js";
import { put, pic, sign, text, BRASS, button, place } from "../../engines/paint/1/play.js";
import { rr, wash, fade, paper, line, shade, INK, knob } from "../../engines/paint/1/kit.js";
import { top, rug, land } from "../../engines/paint/1/scene.js";
import { coil } from "../../engines/paint/1/clutter.js";
import { thing } from "../../engines/paint/1/things.js";
var look_modern_default;
var init_look_modern = __esm({
  "../../../tmp/mind-release/games/compass/look-modern.js"() {
    init_rules();
    look_modern_default = (api, W) => {
      const { bits } = api;
      const P = place((g, X) => {
        top(g, X, "#7e4b30");
        rug(g, 14, 458, 402, 392, "#8f3030", "#2c5f66");
      }, {
        lamps: () => [[60, 480, 150, 0.8], [215, 300, 260, 0.75], [330, 640, 170, 0.6]],
        dress(g, X) {
          coil(g, 34, 868, 0.78);
          thing(g, { k: "shell" }, 398, 866, 46, 0.3);
        }
      }), lp = (k) => pic("land" + k, 84, 84, (g) => land(g, k));
      return {
        on: {
          spark({ want }) {
            bits.add(C[0] + Math.cos(want - Math.PI / 2) * 96, C[1] + Math.sin(want - Math.PI / 2) * 96, 16, { v: 110, r: 3, star: 1, life: 0.9, col: ["#ffe28a", "#fff"] });
          }
        },
        back: (g) => P.back(g),
        draw(g, _, now, dt) {
          put(g, pic("cmap", M[2] + 20, M[3] + 20, (g2) => {
            const w = M[2], h = M[3];
            rr(g2, -w / 2 + 3, -h / 2 + 7, w, h, 5);
            g2.fillStyle = "rgba(28,14,10,.4)";
            g2.fill();
            g2.beginPath();
            const R = rng(3), P2 = [];
            for (let i = 0; i <= 20; i++) P2.push([-w / 2 + w * i / 20, -h / 2 + R() * 4]);
            for (let i = 0; i <= 16; i++) P2.push([w / 2 - R() * 4, -h / 2 + h * i / 16]);
            for (let i = 20; i >= 0; i--) P2.push([-w / 2 + w * i / 20, h / 2 - R() * 4]);
            for (let i = 16; i >= 0; i--) P2.push([-w / 2 + R() * 4, -h / 2 + h * i / 16]);
            P2.forEach((p) => g2.lineTo(...p));
            g2.closePath();
            g2.fillStyle = wash(g2, "#ecd7a6", -w / 2, -h / 2, w, h, 0.5);
            g2.fill();
            g2.save();
            g2.clip();
            g2.strokeStyle = fade("#a8743c", 0.22);
            g2.lineWidth = 7;
            for (const [a, b, c, d] of [[-200, -40, 200, 60], [-60, -170, 40, 170], [-190, 110, 190, -90]]) {
              g2.beginPath();
              g2.moveTo(a, b);
              g2.quadraticCurveTo((a + c) / 2 + 30, (b + d) / 2 - 40, c, d);
              g2.stroke();
            }
            g2.fillStyle = fade("#4f9ba3", 0.5);
            g2.beginPath();
            g2.moveTo(-w / 2, h / 2);
            g2.bezierCurveTo(-60, h / 2 - 50, 60, h / 2 - 8, w / 2, h / 2 - 36);
            g2.lineTo(w / 2, h / 2 + 5);
            g2.lineTo(-w / 2, h / 2 + 5);
            g2.fill();
            paper(g2, -w / 2, -h / 2, w, h, 0.9);
            g2.restore();
            line(g2, 2.4);
          }), M[0], M[1]);
          if (W.phase === "show") {
            g.save();
            g.setLineDash([9, 7]);
            g.beginPath();
            g.moveTo(W.A.x, W.A.y);
            g.lineTo(W.A.x + (W.B.x - W.A.x) * ease(W.showT), W.A.y + (W.B.y - W.A.y) * ease(W.showT));
            line(g, 4, "#7a5a34");
            g.setLineDash([]);
            g.beginPath();
            g.moveTo(W.A.x, W.A.y);
            g.lineTo(W.A.x + (W.D.x - W.A.x) * ease(W.showT), W.A.y + (W.D.y - W.A.y) * ease(W.showT));
            line(g, 5, W.ok ? "#3f8f4d" : "#c4472f");
            g.restore();
          }
          for (const q of W.L) put(g, lp(q.k), q.x, q.y, 0.92);
          if (W.shut.v > 0.01) {
            const h = (M[3] + 8) * clamp(W.shut.v, 0, 1), y = M[1] - M[3] / 2 - 4;
            g.save();
            g.beginPath();
            g.rect(M[0] - M[2] / 2 - 6, y, M[2] + 12, h);
            g.clip();
            put(g, pic("cloth", M[2] + 12, M[3] + 8, (g2) => {
              const w = M[2] + 12, h2 = M[3] + 8;
              g2.fillStyle = wash(g2, "#2f6f78", -w / 2, -h2 / 2, w, h2);
              g2.fillRect(-w / 2, -h2 / 2, w, h2);
              for (let i = 0; i < 9; i++) {
                g2.fillStyle = i & 1 ? "rgba(255,240,200,.07)" : "rgba(10,20,30,.14)";
                g2.fillRect(-w / 2 + i * w / 9, -h2 / 2, w / 9, h2);
              }
              g2.fillStyle = "#e0a63c";
              g2.fillRect(-w / 2, h2 / 2 - 16, w, 8);
              g2.beginPath();
              g2.rect(-w / 2, -h2 / 2, w, h2);
              line(g2, 3);
            }), M[0], y + h - (M[3] + 8) / 2);
            g.restore();
          }
          sign(g, 215, 498, 396, 74, "#6d4429");
          [[W.A, api.word("youAre"), 342], [W.B, api.word("facing"), 210], [W.D, api.word("pointTo"), 78]].forEach(([q, t, x], i) => {
            text(g, t, x + 28, 498, 16.5, i === 2 ? "#ffd98a" : "#fff6dc", { al: "center", hold: 1 });
            put(g, lp(q.k), x - 38, 496, 0.72);
          });
          put(g, pic("comp", 250, 250, (g2) => {
            shade(g2, 0, 14, 124, 118, 0.55);
            g2.beginPath();
            g2.arc(0, 0, 118, 0, 7);
            g2.fillStyle = wash(g2, BRASS, -118, -118, 236, 236);
            g2.fill();
            line(g2, 3);
            g2.beginPath();
            g2.arc(0, 0, 101, 0, 7);
            g2.fillStyle = wash(g2, "#fbf0d6", -101, -101, 202, 202, 0.5);
            g2.fill();
            line(g2, 2.4);
            for (let i = 0; i < 36; i++) {
              g2.save();
              g2.rotate(i * TAU2 / 36);
              g2.beginPath();
              g2.moveTo(0, -98);
              g2.lineTo(0, i % 9 ? -90 : -80);
              line(g2, i % 9 ? 1.6 : 3.4, i ? INK : "#c4472f");
              g2.restore();
            }
            for (let i = 0; i < 8; i++) {
              g2.save();
              g2.rotate(i * TAU2 / 8);
              g2.beginPath();
              g2.moveTo(0, i & 1 ? -40 : -66);
              g2.lineTo(7, -10);
              g2.lineTo(0, 0);
              g2.closePath();
              g2.fillStyle = i & 1 ? "#d8b98a" : "#c79a5c";
              g2.fill();
              g2.beginPath();
              g2.moveTo(0, i & 1 ? -40 : -66);
              g2.lineTo(-7, -10);
              g2.lineTo(0, 0);
              g2.closePath();
              g2.fillStyle = "#f0dcb0";
              g2.fill();
              g2.restore();
            }
            g2.beginPath();
            g2.moveTo(0, -128);
            g2.lineTo(-11, -110);
            g2.lineTo(11, -110);
            g2.closePath();
            g2.fillStyle = "#c4472f";
            g2.fill();
            line(g2, 2.2);
          }), C[0], C[1]);
          if (W.phase === "show") {
            const a = W.want - Math.PI / 2;
            g.beginPath();
            g.moveTo(...C);
            g.arc(C[0], C[1], 100, a - W.tol(), a + W.tol());
            g.closePath();
            g.fillStyle = W.ok ? "rgba(80,170,90,.4)" : "rgba(80,170,90,.55)";
            g.fill();
          }
          g.save();
          g.translate(...C);
          g.rotate(W.nd.v + Math.PI / 2);
          g.beginPath();
          g.moveTo(3, -86);
          g.lineTo(15, 6);
          g.lineTo(3, 46);
          g.lineTo(-9, 6);
          g.closePath();
          g.fillStyle = "rgba(28,14,10,.3)";
          g.fill();
          g.beginPath();
          g.moveTo(0, -92);
          g.lineTo(12, 0);
          g.lineTo(-12, 0);
          g.closePath();
          g.fillStyle = wash(g, "#c4472f", -12, -92, 24, 92);
          g.fill();
          line(g, 2.4);
          g.beginPath();
          g.moveTo(0, 46);
          g.lineTo(12, 0);
          g.lineTo(-12, 0);
          g.closePath();
          g.fillStyle = wash(g, "#3d4d5c", -12, 0, 24, 46);
          g.fill();
          line(g, 2.4);
          g.restore();
          knob(g, C[0], C[1], 10);
          put(g, lp(W.B.k), 215, C[1] - 122, 0.62);
          P.light(g, now);
          button(g, W.btn);
          bits.draw(g, dt);
          return W.drag || W.showT < 1;
        }
      };
    };
  }
});

// ../../../tmp/mind-release/games/compass/main.js
init_rules();
import { start } from "../../engines/round/1/round.js";

// ../../../tmp/mind-release/games/compass/text.js
var text_default = {
  help: ["تخيّل أنك واقف في المكان الأول على الخريطة، ووجهك إلى المكان الثاني.", "في أي اتجاه يكون المكان الثالث منك؟ أدر عقرب البوصلة إليه ثم اضغط «ثبّت».", "أعلى البوصلة هو الأمام دائمًا، حتى لو كنت على الخريطة متجهًا إلى الأسفل.", "مع التقدم تختفي الخريطة ويضيق الخطأ المسموح."],
  youAre: "أنت عند",
  facing: "ووجهك إلى",
  pointTo: "أشر إلى",
  fix: "ثبّت"
};

// ../../../tmp/mind-release/games/compass/sound.js
var sound_default = {
  cloth(snd) {
    snd.air(1200, 500, 0.3, 0, 0.2);
  },
  fix(snd) {
    snd.wood(0.7);
  },
  turn(snd) {
    snd.tone(1500, 1200, 0.02, 0, "triangle", 0.07);
  }
};

// ../../../tmp/mind-release/games/compass/main.js
start({ rules: rules_default, text: text_default, sound: sound_default, looks: { modern: () => Promise.resolve().then(() => (init_look_modern(), look_modern_exports)) } });
