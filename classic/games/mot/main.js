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

// ../../../tmp/mind-release/games/mot/look-modern.js
var look_modern_exports = {};
__export(look_modern_exports, {
  default: () => look_modern_default
});
import { place, pic, put, button, line, glow } from "../../engines/paint/1/play.js";
import { rng } from "../../engines/paint/1/kit.js";
import { sky, sea, quay, lighthouse, hills, row, boat, palm, bush } from "../../engines/paint/1/scene.js";
import { ground, rock, coil, barrel } from "../../engines/paint/1/clutter.js";
var HULL, look_modern_default;
var init_look_modern = __esm({
  "../../../tmp/mind-release/games/mot/look-modern.js"() {
    HULL = "#a4472f";
    look_modern_default = (api, W) => {
      const { bits } = api, P = place((g, X) => {
        sky(g, X, 184, { sun: [120, 150, 20] });
        hills(g, X, 186, 34, "#a98a6a", 6);
        row(g, { ...X, L: 250 }, 186, 38, { seed: 5, k: 0.5 });
        sea(g, X, 184, 790, "#358c98");
        lighthouse(g, 56, 214, 118, X.n);
        g.beginPath();
        g.ellipse(56, 216, 70, 14, 0, 0, 7);
        g.fillStyle = "#c9a676";
        g.globalCompositeOperation = "destination-over";
        g.fill();
        g.globalCompositeOperation = "source-over";
        quay(g, X, 776);
      }, {
        lamps: () => [[56, 108, 130, 1], [26, 760, 130, 0.7], [404, 760, 130, 0.7], [215, 470, 330, 0.6, "#a9c6ff"]],
        dress(g, X) {
          g.save();
          g.beginPath();
          g.ellipse(56, 216, 70, 14, 0, 0, 7);
          g.clip();
          ground(g, X, 196, 234, "sand", 1);
          g.restore();
          g.beginPath();
          g.ellipse(56, 218, 76, 17, 0, -0.2, 3.3);
          line(g, 3, "rgba(240,255,250,.7)");
          for (const [x, y, r, s] of [[8, 224, 9, 3], [100, 222, 8, 5], [116, 226, 5, 6]]) rock(g, x, y, r, s);
          palm(g, 92, 216, 40, 0.42);
          bush(g, 28, 210, 0.3, "", 3);
          coil(g, 372, 850, 0.8);
          barrel(g, 34, 868, 0.82);
        }
      });
      const spr = (lit) => pic("mb" + lit, 100, 116, (g) => {
        g.translate(0, 12);
        boat(g, 1.02, { hull: HULL, lamp: lit });
      });
      const mist = () => pic("mist", 230, 620, (g) => {
        const R = rng(8);
        for (let i = 0; i < 46; i++) {
          const a = -115 + 40 + R() * 150, b = -270 + R() * 540, r = 34 + R() * 34, q = g.createRadialGradient(a, b, 0, a, b, r);
          q.addColorStop(0, "rgba(236,243,240,.62)");
          q.addColorStop(1, "rgba(236,243,240,0)");
          g.fillStyle = q;
          g.beginPath();
          g.arc(a, b, r, 0, 7);
          g.fill();
        }
      }, 1);
      function wake(g, b, sc) {
        const w = b.wk, n = w.length;
        if (n < 3) return;
        const v = Math.min(1, w[n - 1][2] / 130), side = (k) => w.map(([x, y], i) => {
          const [p, q] = w[Math.max(0, i - 1)], [u, z] = w[Math.min(n - 1, i + 1)], d = Math.atan2(z - q, u - p) + k * 1.571, r = ((1 - i / n) * 19 + 6) * sc;
          return [x + Math.cos(d) * r, y + Math.sin(d) * r * 0.55];
        }), A2 = side(1), B2 = side(-1);
        g.lineCap = g.lineJoin = "round";
        for (let i = 1; i < n; i++) {
          const a = (i / n) ** 1.5 * v;
          g.beginPath();
          g.moveTo(...A2[i - 1]);
          g.lineTo(...A2[i]);
          g.lineTo(...B2[i]);
          g.lineTo(...B2[i - 1]);
          g.closePath();
          g.fillStyle = `rgba(214,250,242,${a * 0.2})`;
          g.fill();
          g.strokeStyle = `rgba(244,255,252,${a * 0.78})`;
          g.lineWidth = 1 + a * 1.8;
          g.beginPath();
          g.moveTo(...A2[i - 1]);
          g.lineTo(...A2[i]);
          g.moveTo(...B2[i - 1]);
          g.lineTo(...B2[i]);
          g.stroke();
        }
      }
      return {
        body: { r: 66, tall: 1.25 },
        on: {
          knock({ x, y }) {
            bits.add(x, y + 26 * W.small, 5, { v: 70, r: 2.2, g: 160, life: 0.45, col: ["#f2fffb", "#bfeee6"] });
          },
          right(l) {
            for (const b of l) bits.add(b.x, b.y - 10, 9, { v: 90, r: 2.8, star: 1, life: 0.8, col: ["#ffe28a", "#fff"] });
          }
        },
        back: (g) => P.back(g),
        draw(g, W2, now, dt) {
          const { boats: B, phase, small: sc } = W2;
          for (const b of B) wake(g, b, sc);
          for (const b of B.slice().sort((a, b2) => a.y - b2.y)) {
            const lit = (phase === "show" || phase === "end") && b.hot, y = b.y + (api.calm ? 0 : Math.sin(now / 420 + b.ph) * 2.4), z = sc;
            g.beginPath();
            g.ellipse(b.x + 7 * z, y + 38 * z, 42 * z, 9 * z, 0, 0, 7);
            g.fillStyle = "rgba(8,44,58,.42)";
            g.fill();
            g.save();
            g.translate(b.x + 3 * z, y + 40 * z);
            g.scale(1, -0.42);
            g.globalAlpha = 0.2;
            put(g, spr(0), 0, 0, z, 0);
            g.restore();
            const ring = (f, c) => {
              g.beginPath();
              g.ellipse(b.x, y + 2, 47 * z, 50 * z, 0, 0, 7);
              g.fillStyle = f;
              g.fill();
              line(g, 3, c);
            };
            if (b.pick || lit) {
              const bad = phase === "end" && b.pick && !b.hot;
              ring(phase === "end" ? bad ? "rgba(226,88,60,.42)" : "rgba(110,200,120,.4)" : "rgba(255,226,130,.34)", phase === "end" ? bad ? "#e2583c" : "#7fd08a" : "#ffe28a");
            }
            g.save();
            g.translate(b.x, y - 2);
            g.rotate(api.calm ? 0 : b.h + Math.sin(now / 600 + b.ph) * 0.035 + Math.sin(now / 45) * 0.07 * (b.k || 0));
            g.scale(Math.abs(b.f) < 0.18 ? 0.18 * b.fd : b.f, 1);
            put(g, spr(lit ? 1 : 0), 0, 0, (1 + b.pop * 0.1) * z, 0);
            g.restore();
            g.beginPath();
            g.ellipse(b.x, y + 34 * z, 40 * z, 6 * z, 0, 0.25, 2.9);
            g.strokeStyle = "rgba(244,255,252,.75)";
            g.lineWidth = 2.2;
            g.stroke();
          }
          if (W2.fog && phase === "go") {
            g.save();
            g.beginPath();
            g.rect(-60, 196, 560, 576);
            g.clip();
            put(g, mist(), W2.fog.x, 484, 1, 0);
            g.restore();
          }
          P.light(g, now);
          if (phase === "show") {
            g.globalCompositeOperation = "lighter";
            for (const b of B) if (b.hot) glow(g, b.x - 30 * sc * b.f, b.y - 8 * sc, 40 + Math.sin(now / 120) * 3, "#ffcf5e", 0.7);
            g.globalCompositeOperation = "source-over";
          }
          if (phase === "pick") button(g, { ...W2.done, t: W2.picked < W2.k ? api.word("left", W2.picked, W2.k) : api.word("done") });
          bits.draw(g, dt);
        }
      };
    };
  }
});

// ../../../tmp/mind-release/games/mot/look-classic.js
var look_classic_exports = {};
__export(look_classic_exports, {
  default: () => look_classic_default
});
import { pal, tint, lines, pane, marble, board, keep, press, fade, rr, line as line2 } from "../../engines/calm/1/calm.js";
import { put as put2 } from "../../engines/paint/1/play.js";
var HOT, PLAIN, look_classic_default;
var init_look_classic = __esm({
  "../../../tmp/mind-release/games/mot/look-classic.js"() {
    HOT = "#e0a020";
    PLAIN = "#5560a8";
    look_classic_default = (api, W) => {
      const { bits } = api, back = board((g, X, P) => {
        pane(g, 14, 196, 402, 580, 24, tint("#6c9bd0", 0.13));
        lines(g, 14, 196, 416, 776, 50);
      }), ball = (lit) => keep("ball" + lit, 100, 116, (g) => marble(g, 0, -2, 29, lit ? HOT : PLAIN));
      return {
        body: { r: 58, tall: 1 },
        back,
        on: { knock({ x, y }) {
          bits.add(x, y + 26 * W.small, 5, { v: 70, r: 2.2, g: 160, life: 0.45, col: ["#f2fffb", "#bfeee6"] });
        }, right(l) {
          for (const b of l) bits.add(b.x, b.y - 10, 9, { v: 90, r: 2.8, star: 1, life: 0.8, col: ["#ffe28a", "#fff"] });
        } },
        draw(g, W2, now, dt) {
          const { boats: B, phase, small: z } = W2;
          for (const b of B.slice().sort((a, b2) => a.y - b2.y)) {
            const lit = (phase === "show" || phase === "end") && b.hot;
            if (b.pick || lit) {
              const bad = phase === "end" && b.pick && !b.hot, c = phase === "end" ? bad ? "#e2583c" : "#4caf6a" : HOT;
              g.beginPath();
              g.arc(b.x, b.y, 38 * z, 0, 7);
              g.fillStyle = fade(c, 0.22);
              g.fill();
              line2(g, 3.4, c);
            }
            put2(g, ball(lit ? 1 : 0), b.x, b.y, (1 + b.pop * 0.1) * z, 0);
          }
          if (W2.fog && phase === "go") {
            g.save();
            g.beginPath();
            g.rect(-60, 196, 560, 576);
            g.clip();
            rr(g, W2.fog.x - 62, 190, 124, 590, 0);
            g.fillStyle = fade(pal().surf, 0.96);
            g.fill();
            line2(g, 2, pal().edge);
            g.restore();
          }
          if (phase === "pick") press(g, { ...W2.done, t: W2.picked < W2.k ? api.word("left", W2.picked, W2.k) : api.word("done") });
          bits.draw(g, dt);
        }
      };
    };
  }
});

// ../../../tmp/mind-release/games/mot/main.js
import { start } from "../../engines/round/1/round.js";

// ../../../tmp/mind-release/games/mot/rules.js
import { clamp, inBox, near } from "../../engines/math/1.js";
var A = [44, 236, 386, 716];
var rules_default = {
  id: "mot",
  mode: "run",
  max: 26,
  run: { rounds: 10 },
  sayY: 70,
  create(_, api) {
    const { run, rnd, emit } = api, W = { boats: [], phase: "", t: 0, n: 0, k: 0, small: 1, fog: null, body: { r: 66, tall: 1.25 }, done: { x: 215, y: 822, w: 170, h: 52, on: false, down: 0 } };
    let spd, dur, show, gust, blown;
    function next() {
      const L = run.lv;
      W.k = Math.min(6, 2 + ((L + 1) / 4 | 0));
      W.n = Math.min(13, W.k * 2 + 1 + (L / 6 | 0));
      W.small = W.n > 11 ? 0.74 : W.n > 8 ? 0.84 : 1;
      spd = Math.min(285, 104 + L * 8);
      dur = Math.min(9, 5 + L * 0.16);
      show = Math.max(1.4, 2.3 - L * 0.045);
      gust = L >= 7 ? 1.4 + rnd() * 1.5 : 1e9;
      blown = 0;
      W.fog = L >= 11 ? { x: -150, v: 860 / dur } : null;
      const B = W.boats = [];
      for (let i = 0; i < W.n; i++) {
        let q, c = 0;
        do
          q = { x: A[0] + rnd() * (A[2] - A[0]), y: A[1] + rnd() * (A[3] - A[1]) };
        while (B.some((b) => Math.hypot(b.x - q.x, (b.y - q.y) * 1.05) < 88 * W.small) && c++ < 500);
        q.a = rnd() * 7;
        q.w = 0;
        q.vx = q.vy = 0;
        q.f = q.fd = rnd() < 0.5 ? 1 : -1;
        q.h = 0;
        q.ph = rnd() * 7;
        q.s = 0.84 + rnd() * 0.32;
        q.hot = i < W.k;
        q.wk = [];
        B.push(q);
      }
      W.phase = "show";
      W.t = 0;
      api.hud(api.word("count", W.k, W.n));
      api.wake();
    }
    function sail(dt) {
      const B = W.boats, sc = W.small, wind = W.t > gust && W.t < gust + 1.3 ? 1.55 : 1, on = W.phase === "go" ? 1 : 0, D = 74 * sc;
      if (on && W.t > gust && !blown) {
        blown = 1;
        emit("gust");
      }
      for (const b of B) {
        b.w += ((rnd() - 0.5) * 26 - b.w * 2.2) * dt;
        b.a += b.w * dt;
        let ax = 0, ay = 0;
        const m = 46;
        if (b.x < A[0] + m) ax += (A[0] + m - b.x) / m;
        if (b.x > A[2] - m) ax -= (b.x - A[2] + m) / m;
        if (b.y < A[1] + m) ay += (A[1] + m - b.y) / m;
        if (b.y > A[3] - m) ay -= (b.y - A[3] + m) / m;
        for (const o of B) if (o !== b) {
          const dx = b.x - o.x, dy = b.y - o.y, d = Math.hypot(dx, dy) || 1;
          if (d < D * 1.25) {
            const z = (D * 1.25 - d) / D;
            ax += dx / d * z;
            ay += dy / d * z;
          }
        }
        if (ax || ay) {
          const c = Math.cos(b.a) + ax * dt * 9, s = Math.sin(b.a) + ay * dt * 9;
          b.a = Math.atan2(s, c);
        }
        const V = spd * b.s * wind * on, e = 1 - Math.exp(-dt * (on ? 3.6 : 5));
        b.vx += (Math.cos(b.a) * V - b.vx) * e;
        b.vy += (Math.sin(b.a) * V - b.vy) * e;
      }
      for (let i = 0; i < B.length; i++) for (let j = i + 1; j < B.length; j++) {
        const p = B[i], q = B[j], dx = q.x - p.x, dy = q.y - p.y, d = Math.hypot(dx, dy * W.body.tall) || 1, r = W.body.r * sc;
        if (d >= r) continue;
        const nx = dx / d, ny = dy / d, u = (p.vx - q.vx) * nx + (p.vy - q.vy) * ny, o = (r - d) / 2;
        p.x -= nx * o;
        p.y -= ny * o;
        q.x += nx * o;
        q.y += ny * o;
        if (u > 0) {
          p.vx -= u * nx;
          p.vy -= u * ny;
          q.vx += u * nx;
          q.vy += u * ny;
          p.a = Math.atan2(p.vy, p.vx);
          q.a = Math.atan2(q.vy, q.vx);
          p.k = q.k = Math.min(1, u / 160);
          if (u > 40) emit("knock", { x: (p.x + q.x) / 2, y: (p.y + q.y) / 2, hard: u });
        }
      }
      for (const b of B) {
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        if (b.x < A[0] - 6 || b.x > A[2] + 6) {
          b.x = clamp(b.x, A[0] - 6, A[2] + 6);
          b.vx *= -0.7;
          b.a = Math.atan2(b.vy, b.vx);
        }
        if (b.y < A[1] - 6 || b.y > A[3] + 6) {
          b.y = clamp(b.y, A[1] - 6, A[3] + 6);
          b.vy *= -0.7;
          b.a = Math.atan2(b.vy, b.vx);
        }
        const v = Math.hypot(b.vx, b.vy);
        if (Math.abs(b.vx) > 34 && Math.sign(b.vx) !== b.fd) b.fd = Math.sign(b.vx);
        b.f += (b.fd - b.f) * (1 - Math.exp(-dt * 13));
        b.h += (clamp(b.vx * 75e-5 + b.w * 0.05, -0.2, 0.2) - b.h) * (1 - Math.exp(-dt * 6));
        b.k = Math.max(0, (b.k || 0) - dt * 3);
        b.wt = (b.wt || 0) + dt;
        if (b.wt > 0.045) {
          b.wt = 0;
          if (v > 24) b.wk.push([b.x - b.vx * 0.05, b.y + 31 * sc, v]);
          else b.wk.shift();
          if (b.wk.length > 13) b.wk.shift();
        }
      }
    }
    const chosen = () => W.boats.filter((b) => b.pick);
    function judge() {
      const pk = chosen();
      if (!pk.length) return;
      const ok = pk.length === W.k && pk.every((b) => b.hot);
      W.phase = "end";
      if (ok) emit("right", pk);
      if (!run.mark(ok)) api.later(ok ? 1300 : 2400, next);
    }
    return Object.assign(W, {
      begin: next,
      down(x, y) {
        if (inBox(x, y, W.done)) {
          W.done.down = 1;
          return;
        }
        if (W.phase !== "pick") return;
        const b = near(W.boats, x, y, 52 * W.small + 6);
        if (!b) return;
        if (!b.pick && chosen().length >= W.k) return api.say("only", 1100, W.k);
        b.pick = !b.pick;
        b.pop = 1;
        emit("touch");
        api.buzz(6);
      },
      up(x, y) {
        if (W.done.down) {
          W.done.down = 0;
          if (inBox(x, y, W.done, 16) && W.phase === "pick") judge();
        }
      },
      step(dt, paused) {
        if (!paused) W.t += dt;
        if (W.phase === "show" && W.t > show) {
          W.phase = "go";
          W.t = 0;
          emit("sail");
        }
        if (W.phase === "go" && W.t > dur) {
          W.phase = "pick";
          api.say("pick", 1500);
          emit("halt");
        }
        if (!paused) {
          sail(dt);
          if (W.fog && W.phase === "go") W.fog.x += W.fog.v * dt;
        }
        W.picked = chosen().length;
        W.done.on = W.phase === "pick" && W.picked > 0;
        for (const b of W.boats) b.pop = Math.max(0, (b.pop || 0) - dt * 4);
      },
      probe() {
        if (W.phase !== "pick") return null;
        const b = W.boats.find((b2) => b2.hot && !b2.pick);
        return b ? { tap: [b.x, b.y] } : { tap: [W.done.x, W.done.y] };
      }
    });
  }
};

// ../../../tmp/mind-release/games/mot/text.js
var text_default = {
  help: ["بعض القوارب تضيء فوانيسها في البداية. احفظها.", "تنطفئ الفوانيس وتتحرك القوارب كلها. تابع قواربك بعينك.", "حين تقف القوارب، المس قواربك ثم اضغط «تم».", "القوارب سريعة، وقد تأتي هبّة ريح أو ضباب. ثبّت نظرك بينها بدل أن تلاحق واحدًا فقط."],
  count: (k, n) => `${k} من ${n}`,
  only: (k) => `اختر ${k} فقط`,
  pick: "المس قواربك",
  left: (c, k) => `${c} من ${k}`,
  done: "تم",
  looks: { classic: { name: "تتبع الكرات", brief: "لا تضيّع الكرات الملوّنة بين البقية", help: ["بعض الكرات تتلوّن في البداية. احفظها.", "ترجع كلها بلون واحد وتتحرك بسرعة. تابع كراتك بعينك.", "حين تقف الكرات، المس كراتك ثم اضغط «تم».", "ثبّت نظرك في الوسط بينها، فقد تمر خلف لوح يخفيها لحظة."], pick: "المس كراتك" } }
};

// ../../../tmp/mind-release/games/mot/sound.js
var sound_default = {
  sail(s) {
    s.tone(330, 300, 0.5, 0, "sine", 0.12);
    s.air(300, 700, 0.8, 0, 0.16);
  },
  gust(s) {
    s.air(260, 900, 1.2, 0, 0.2);
  },
  knock(s, { hard }) {
    s.wood(Math.min(0.5, hard / 420));
  },
  halt(s) {
    s.tone(520, 500, 0.3, 0, "sine", 0.14);
  },
  touch(s) {
    s.tap();
  }
};

// ../../../tmp/mind-release/games/mot/main.js
start({ rules: rules_default, text: text_default, sound: sound_default, looks: { modern: () => Promise.resolve().then(() => (init_look_modern(), look_modern_exports)), classic: () => Promise.resolve().then(() => (init_look_classic(), look_classic_exports)) } });
