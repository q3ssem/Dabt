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

// ../../../tmp/mind-release/games/hood/rules.js
import { ease, clamp, mix, trail, shuffle, near } from "../../engines/math/1.js";
var FOOT, HOT, WALL, SPOT, rules_default;
var init_rules = __esm({
  "../../../tmp/mind-release/games/hood/rules.js"() {
    FOOT = 604;
    HOT = ["#c8452e", "#3a73ad", "#e0a63c", "#4c8f5a", "#8a4f92", "#2f9a94"];
    WALL = ["#e6c69a", "#dba987", "#ead9b4", "#cfb58c", "#e0b694"];
    SPOT = { roof: [0, -1], win: [0, 62], awn: [0, 112], door: [0, 163], pot: [0.37, 176] };
    rules_default = {
      id: "hood",
      mode: "run",
      max: 22,
      run: { rounds: 6 },
      sayY: 190,
      create(_, api) {
        const { run, rnd, emit } = api;
        let homes, slots, tray, phase, t, look, hand = null, over = null, errs, wind = 0, ghosts = [];
        const at = (s) => [s.h.x + SPOT[s.k][0] * s.h.w, s.h.top + SPOT[s.k][1]];
        function next() {
          const L = run.lv, H = Math.min(5, 3 + (L >> 2)), Wd = 400 / H;
          homes = Array.from({ length: H }, (_2, i) => ({ x: 15 + Wd * (i + 0.5), w: Wd - 7, top: FOOT - 196, c: WALL[(i * 2 + (rnd() * 2 | 0)) % 5] }));
          const n = Math.min(10, 3 + Math.ceil(L * 0.55)), kinds = ["roof", "win", "awn", "door", "pot"], few = Math.min(6, 6);
          slots = [];
          for (const k of kinds) {
            const cols = shuffle(HOT, rnd).slice(0, Math.min(few, H)), same = L > 4 && rnd() < 0.5;
            homes.forEach((h, i) => slots.push({ k, h, v: rnd() * 3 | 0, c: same ? cols[i % 2] : cols[i], full: true }));
            for (let i = 0; i < H; i++) for (let j = 0; j < i; j++) {
              const a = slots.at(-1 - i), b = slots.at(-1 - j);
              if (a.v === b.v && a.c === b.c) a.v = (a.v + 1) % 3;
            }
          }
          let use = L < 2 ? shuffle(kinds, rnd).slice(0, 2) : L < 4 ? shuffle(kinds, rnd).slice(0, 3) : kinds;
          for (; ; ) {
            tray = shuffle(slots.filter((s) => use.includes(s.k)), rnd).slice(0, n);
            if (tray.some((s) => tray.some((o) => o !== s && o.k === s.k))) break;
          }
          tray = shuffle(tray, rnd).map((s, i, a) => {
            const r = a.length > 5 ? Math.ceil(a.length / 2) : a.length, row2 = i < r ? 0 : 1, m = row2 ? a.length - r : r;
            return { k: s.k, v: s.v, c: s.c, s, x: 0, y: 0, tx: 215 + ((m - 1) / 2 - (row2 ? i - r : i)) * 78, ty: a.length > 5 ? 746 + row2 * 72 : 780, r: 0, w: 0, fly: 0 };
          });
          errs = 0;
          phase = "look";
          t = 0;
          look = Math.max(3, 4.4 + tray.length * 0.42 - L * 0.15);
          api.say(api.word("learn"), 2200);
          api.wake();
        }
        next();
        function blow() {
          phase = "wind";
          wind = 1;
          emit("wind");
          tray.forEach((p, i) => {
            p.s.full = false;
            [p.x, p.y] = at(p.s);
            p.fly = -i * 0.07;
            p.x0 = p.x;
            p.y0 = p.y;
          });
          api.later(1500, () => {
            phase = "put";
            api.hud(api.word("left", tray.length));
          });
        }
        const free = (p) => slots.filter((s) => !s.full && s.k === p.k);
        return {
          /* what the look may see */
          get homes() {
            return homes;
          },
          at,
          get wind() {
            return wind;
          },
          get phase() {
            return phase;
          },
          get over() {
            return over;
          },
          get hand() {
            return hand;
          },
          get slots() {
            return slots;
          },
          get t() {
            return t;
          },
          get look() {
            return look;
          },
          get tray() {
            return tray;
          },
          idle: true,
          down(x, y) {
            if (phase === "look" && y > 700 && t > 1) return blow();
            if (phase !== "put") return;
            const p = near(tray.filter((p2) => !p2.done), x, y, 46);
            if (p) {
              hand = p;
              p.tx0 = p.tx;
              p.ty0 = p.ty;
              p.tx = x;
              p.ty = y - 34;
              emit("take");
              api.buzz(5);
            }
          },
          move(x, y) {
            if (hand) {
              hand.tx = x;
              hand.ty = y - 34;
              over = near(free(hand), x, y - 34, 74, at);
            }
          },
          up() {
            if (!hand) return;
            const p = hand;
            hand = null;
            if (over && over.c === p.c && over.v === p.v) {
              over.full = true;
              p.done = 1;
              over.pop = 1;
              const [x, y] = at(over);
              emit("settle", { tray, x, y });
              const left = tray.filter((q) => !q.done).length;
              api.hud(left ? api.word("left", left) : "");
              if (!left) {
                phase = "end";
                api.later(250, () => {
                  if (!run.mark(true)) api.later(1300, next);
                });
              }
            } else {
              if (over) {
                errs++;
                if (errs > 1) {
                  phase = "end";
                  emit("no");
                  tray.forEach((q) => {
                    if (!q.done) {
                      q.home = 1;
                      [q.tx, q.ty] = at(q.s);
                    }
                  });
                  if (!run.mark(false, 1)) api.later(2400, next);
                  over = null;
                  return;
                }
                emit("no");
                api.say(api.word("notThere"), 1700);
              }
              p.tx = p.tx0;
              p.ty = p.ty0;
            }
            over = null;
          },
          probe() {
            if (phase === "look") return t > 1.2 ? { tap: [215, 800] } : null;
            const p = phase === "put" && tray.find((p2) => !p2.done);
            if (!p || Math.hypot(p.x - p.tx, p.y - p.ty) > 4) return null;
            const [x, y] = at(p.s);
            return { drag: [[p.x, p.y], [x, y + 34]] };
          },
          step(dt) {
            if (!api.paused) t += dt;
            if (phase === "look" && t > look) blow();
            wind = Math.max(0, wind - dt * 0.55);
            for (const s of slots) {
              s.pop = Math.max(0, (s.pop || 0) - dt * 3);
            }
            if (phase !== "look") {
              for (const p of tray) {
                if (p.done) continue;
                if (phase === "wind") {
                  p.fly = Math.min(1, p.fly + dt / 1.05);
                  const q = ease(clamp(p.fly, 0, 1));
                  p.x = mix(p.x0, p.tx, q) + Math.sin(q * Math.PI) * 60 * Math.sin(p.x0);
                  p.y = mix(p.y0, p.ty, q) - Math.sin(q * Math.PI) * 120;
                  p.r = Math.sin(q * Math.PI) * 5;
                } else if (p !== hand) trail(p, dt, 12, api.calm);
                if (p === hand) continue;
              }
            }
            if (hand) {
              trail(hand, dt, 17, api.calm);
            }
          }
        };
      }
    };
  }
});

// ../../../tmp/mind-release/games/hood/look-modern.js
var look_modern_exports = {};
__export(look_modern_exports, {
  default: () => look_modern_default
});
import { rng, clamp as clamp2 } from "../../engines/math/1.js";
import { put, pic, text, lifted, place } from "../../engines/paint/1/play.js";
import { shade, box, fade, tone, line, rr, INK, poly, wash, knob, disc } from "../../engines/paint/1/kit.js";
import { sky, hills, row, cobbles, desk, awning, bush } from "../../engines/paint/1/scene.js";
import { flags } from "../../engines/paint/1/clutter.js";
var PART, look_modern_default;
var init_look_modern = __esm({
  "../../../tmp/mind-release/games/hood/look-modern.js"() {
    init_rules();
    PART = {
      roof: { w: 1.14, h: 52, draw(g, w, v, c) {
        const h = w / 2;
        if (v === 0) poly(g, [[-h, 24], [0, -24], [h, 24]], c, 2.4);
        else if (v === 1) {
          g.beginPath();
          g.ellipse(0, 24, h * 0.7, 44, 0, Math.PI, 0);
          g.closePath();
          g.fillStyle = wash(g, c, -h, -20, w, 44);
          g.fill();
          line(g, 2.4);
          knob(g, 0, -22, 4);
        } else {
          g.beginPath();
          g.moveTo(-h * 0.94, 24);
          g.lineTo(-h * 0.94, -6);
          for (let i = 0; i < 4; i++) {
            const s = h * 1.88 / 4, x = -h * 0.94 + i * s;
            g.lineTo(x, -14);
            g.lineTo(x + s * 0.55, -14);
            g.lineTo(x + s * 0.55, 0);
            g.lineTo(x + s, 0);
          }
          g.lineTo(h * 0.94, 24);
          g.closePath();
          g.fillStyle = wash(g, c, -h, -14, w, 38);
          g.fill();
          line(g, 2.4);
        }
      } },
      win: { w: 0.5, h: 50, draw(g, w, v, c) {
        const s = Math.min(34, w * 0.86);
        rr(g, -s / 2, -22, s, 44, v === 1 ? 2 : s / 2);
        g.fillStyle = "#f7e9c8";
        g.fill();
        line(g, 2.2);
        rr(g, -s / 2 + 4, -18, s - 8, 36, v === 1 ? 1 : s / 2 - 4);
        g.fillStyle = "#5a8f98";
        g.fill();
        line(g, 1.6);
        for (const i of [-1, 1]) {
          rr(g, i < 0 ? -s / 2 - 5 : s / 2 - 5, -17, 10, 36, 2);
          g.fillStyle = wash(g, c, -s / 2, -18, s, 36);
          g.fill();
          line(g, 1.8);
        }
        if (v === 2) {
          rr(g, -s / 2 - 4, 16, s + 8, 8, 2);
          g.fillStyle = "#8a5432";
          g.fill();
          line(g, 1.8);
          for (const x of [-9, 0, 9]) disc(g, x, 13, 5, 5, ["#e58aa6", "#f0b23a", "#c8452e"][(x + 9) / 9], 1.2);
        }
      } },
      awn: { w: 0.86, h: 34, draw(g, w, v, c) {
        awning(g, -w / 2, -14, w, 20, c, v === 0 ? 7 : v === 1 ? 5 : 9);
      } },
      door: { w: 0.5, h: 66, draw(g, w, v, c) {
        const s = Math.min(40, w * 0.92), y = 33;
        g.beginPath();
        if (v === 1) g.rect(-s / 2, y - 60, s, 60);
        else {
          g.moveTo(-s / 2, y);
          g.lineTo(-s / 2, y - 60 + s / 2);
          g.arc(0, y - 60 + s / 2, s / 2, Math.PI, 0);
          g.lineTo(s / 2, y);
          g.closePath();
        }
        g.fillStyle = wash(g, c, -s / 2, y - 60, s, 60);
        g.fill();
        line(g, 2.4);
        g.beginPath();
        g.moveTo(0, y);
        g.lineTo(0, y - 60);
        line(g, 1.5);
        if (v === 2) {
          for (const a of [-1, 1]) for (const b of [14, 28, 42]) knob(g, a * s * 0.25, y - b, 2.2);
        } else for (const a of [-1, 1]) {
          rr(g, a * s * 0.26 - s * 0.15, y - 36, s * 0.3, 28, 2);
          line(g, 1.4, fade(INK, 0.6));
        }
        knob(g, 4, y - 26, 2.6);
      } },
      pot: { w: 0.36, h: 48, draw(g, w, v, c) {
        poly(g, [[-11, 2], [11, 2], [8, 22], [-8, 22]], c, 2.2);
        g.beginPath();
        if (v === 0) {
          g.arc(0, -9, 12, 0, 7);
        } else if (v === 1) {
          g.moveTo(-9, 2);
          g.quadraticCurveTo(-4, -34, 0, -24);
          g.quadraticCurveTo(5, -34, 9, 2);
        } else {
          for (const a of [-2.4, -1.57, -0.74]) {
            g.moveTo(0, 2);
            g.quadraticCurveTo(Math.cos(a) * 9 - 5, Math.sin(a) * 16, Math.cos(a) * 17, Math.sin(a) * 25);
            g.quadraticCurveTo(Math.cos(a) * 9 + 5, Math.sin(a) * 14, 3, 2);
          }
        }
        g.closePath();
        g.fillStyle = wash(g, "#5f9150", -14, -28, 28, 30);
        g.fill();
        line(g, 2);
      } }
    };
    look_modern_default = (api, W) => {
      const { bits } = api;
      const P = place((g, X) => {
        sky(g, X, 470, { sun: [352, 196, 26] });
        hills(g, X, 480, 90, "#c99f72", 4);
        row(g, X, 500, 96, { seed: 12, k: 0.8, cols: ["#d6b48c", "#cda888", "#d8c4a0"] });
        {
          const l = g.createLinearGradient(0, 330, 0, 505), c = X.n ? "90,110,160" : "255,240,210";
          l.addColorStop(0, `rgba(${c},0)`);
          l.addColorStop(0.6, `rgba(${c},.45)`);
          l.addColorStop(1, `rgba(${c},.45)`);
          g.fillStyle = l;
          g.fillRect(X.L, 330, X.R - X.L, 175);
        }
        cobbles(g, X, 498, 720, "#c9a981", 28);
        desk(g, X, 690, "#7d4c2e");
      }, {
        windows: false,
        lamps: () => [[60, 480, 130, 0.75], [215, 470, 150, 0.8], [372, 480, 130, 0.75], [215, 780, 260, 0.7]],
        dress(g, X) {
          flags(g, X.L - 4, 330, 215, 300, 34, 9);
          flags(g, 215, 300, X.R + 4, 336, 34, 9);
          for (const [x, y, s, c, d] of [[14, 600, 0.5, "#d8447f", 2], [416, 602, 0.5, "#f0a030", 5]]) bush(g, x, y, s, c, d);
        }
      });
      const sp = (k, w, v, c) => pic(`h${k}${w | 0}${v}${c}`, w * PART[k].w + 16, PART[k].h + 22, (g) => PART[k].draw(g, w * PART[k].w, v, c));
      return {
        on: {
          settle({ x, y }) {
            bits.add(x, y, 10, { v: 90, r: 2.6, star: 1, life: 0.7, col: ["#ffe28a", "#fff"] });
          }
        },
        back: (g) => P.back(g),
        draw(g, _, now, dt) {
          for (const h of W.homes) {
            shade(g, h.x, FOOT + 2, h.w * 0.56, 9, 0.5);
            put(g, pic(`hw${h.w | 0}${h.c}`, h.w + 10, 190, (g2) => {
              const w = h.w;
              box(g2, -w / 2, -86, w, 176, 2, h.c, 2.4);
              const R = rng(h.w * 7 | 0);
              g2.strokeStyle = fade(tone(h.c, -0.6), 0.25);
              g2.lineWidth = 1.3;
              for (let i = 0; i < 12; i++) {
                const a = -w / 2 + 5 + R() * (w - 20), b = -78 + R() * 156;
                g2.beginPath();
                g2.moveTo(a, b);
                g2.lineTo(a + 6 + R() * 9, b);
                g2.stroke();
              }
              g2.fillStyle = tone(h.c, 0.3);
              g2.fillRect(-w / 2 - 2, -90, w + 4, 8);
              g2.beginPath();
              g2.rect(-w / 2 - 2, -90, w + 4, 8);
              line(g2, 1.8);
              g2.fillStyle = "rgba(70,40,24,.2)";
              g2.fillRect(-w / 2 + 1, 74, w - 2, 15);
            }), h.x, FOOT - 86);
          }
          for (const s of W.slots) {
            const [x, y] = W.at(s);
            if (s.full) put(g, sp(s.k, s.h.w, s.v, s.c), x, y, 1 + Math.sin(s.pop * Math.PI) * 0.16, W.wind && !api.calm ? Math.sin(now / 60 + x) * 0.05 * W.wind : 0);
            else if (W.phase !== "wind") {
              const on = W.over === s, w = s.h.w * PART[s.k].w - 4, h = PART[s.k].h - 8;
              rr(g, x - w / 2, y - h / 2, w, h, 7);
              g.fillStyle = on ? "rgba(255,232,150,.6)" : W.hand && W.hand.k === s.k ? "rgba(255,240,200,.4)" : "rgba(60,34,20,.2)";
              g.fill();
              g.setLineDash([6, 5]);
              line(g, on ? 3 : 2, on ? "#c98a1c" : fade(INK, 0.55));
              g.setLineDash([]);
            }
          }
          if (W.wind && !api.calm) {
            g.strokeStyle = `rgba(255,250,232,${0.55 * W.wind})`;
            g.lineWidth = 3;
            g.lineCap = "round";
            for (let i = 0; i < 7; i++) {
              const x = (now * (0.5 + i * 0.07) + i * 170) % 640 - 110, y = 300 + i * 48;
              g.beginPath();
              g.moveTo(x, y);
              g.bezierCurveTo(x + 40, y - 16, x + 70, y + 14, x + 110, y - 4);
              g.stroke();
            }
          }
          P.light(g, now);
          if (W.phase === "look") {
            const q = clamp2(1 - W.t / W.look, 0, 1);
            rr(g, 95, 770, 240, 46, 23);
            g.fillStyle = "rgba(28,14,10,.45)";
            g.fill();
            g.save();
            g.clip();
            g.fillStyle = "#e0a63c";
            g.fillRect(335 - 240 * q, 770, 240, 46);
            g.restore();
            rr(g, 95, 770, 240, 46, 23);
            line(g, 2.4);
            text(g, api.word("learnt"), 215, 793, 20, "#fff6dc", { edge: 4 });
          }
          if (W.phase !== "look") {
            for (const p of W.tray) {
              if (p.done) continue;
              if (p === W.hand) continue;
              const s = p.home ? 1 : Math.min(1, 64 / (p.s.h.w * PART[p.k].w));
              shade(g, p.x, p.y + 28, 28, 6, 0.4);
              put(g, sp(p.k, p.s.h.w, p.v, p.c), p.x, p.y, s, p.r);
            }
          }
          if (W.hand) {
            lifted(g, W.hand, () => put(g, sp(W.hand.k, W.hand.s.h.w, W.hand.v, W.hand.c), W.hand.x, W.hand.y, 1.08, W.hand.r));
          }
          bits.draw(g, dt);
        }
      };
    };
  }
});

// ../../../tmp/mind-release/games/hood/main.js
init_rules();
import { start } from "../../engines/round/1/round.js";

// ../../../tmp/mind-release/games/hood/text.js
var text_default = {
  help: ["تأمل الحي: السقف والشباك والمظلة والباب والزرع عند كل بيت.", "تهب الريح فتطير بعض الأجزاء إلى الأسفل.", "اسحب كل قطعة إلى البيت الذي كانت عليه.", "الخطأ مسموح مرة واحدة في كل جولة."],
  learnt: "حفظته",
  learn: "احفظ شكل الحي",
  left: (n) => `بقي ${n}`,
  notThere: "ليس مكانها، بقيت لك محاولة"
};

// ../../../tmp/mind-release/games/hood/sound.js
var sound_default = {
  wind(snd) {
    snd.air(240, 900, 1.3, 0, 0.42, 0.7);
    snd.air(500, 1500, 0.9, 0.25, 0.2, 0.8);
  },
  take(snd) {
    snd.tone(420, 560, 0.06, 0, "triangle", 0.14);
  },
  settle(snd, { tray }) {
    snd.wood(0.8);
    snd.chime(tray.filter((q) => q.done).length);
  },
  no(snd) {
    snd.no();
  }
};

// ../../../tmp/mind-release/games/hood/main.js
start({ rules: rules_default, text: text_default, sound: sound_default, looks: { modern: () => Promise.resolve().then(() => (init_look_modern(), look_modern_exports)) } });
