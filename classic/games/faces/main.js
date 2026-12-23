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

// ../../../tmp/mind-release/games/faces/look-modern.js
var look_modern_exports = {};
__export(look_modern_exports, {
  default: () => look_modern_default
});
import { ease } from "../../engines/math/1.js";
import { put, pic, card, text, button, lifted, place } from "../../engines/paint/1/play.js";
import { rr, wood, wash, line } from "../../engines/paint/1/kit.js";
import { wall, SADU, desk } from "../../engines/paint/1/scene.js";
import { lantern, pot } from "../../engines/paint/1/clutter.js";
import { thing } from "../../engines/paint/1/things.js";
import { face } from "../../engines/paint/1/faces.js";
var look_modern_default;
var init_look_modern = __esm({
  "../../../tmp/mind-release/games/faces/look-modern.js"() {
    look_modern_default = (api, W) => {
      const { bits } = api;
      const P = place((g, X) => {
        wall(g, X, 640, "#a65a45", { pat: 1 });
        SADU(g, X.L, 118, X.R - X.L, 24);
        desk(g, X, 624, "#7d4c2e");
      }, {
        lamps: () => [[215, 330, 300, 0.9], [70, 740, 170, 0.7], [360, 740, 170, 0.7]],
        dress(g, X) {
          for (const x of [36, 394]) lantern(g, x, 142, 60, 1, X.n);
          pot(g, 30, 640, 1, "#d8447f", 4);
          pot(g, 400, 640, 1, "#f0a030", 7, "#2f7f80");
        }
      });
      const pf = (f, k) => pic("fc" + k + JSON.stringify(f), 136, 180, (g) => {
        g.translate(0, -8);
        face(g, f);
      });
      return {
        on: {
          e5({ X, Y }) {
            bits.add(X, Y, 10, { v: 90, r: 2.6, star: 1, life: 0.7, col: ["#ffe28a", "#fff"] });
          }
        },
        back: (g) => P.back(g),
        draw(g, _, now, dt) {
          const frame = (x, y, w, h) => put(g, pic(`ff${w | 0},${h | 0}`, w + 26, h + 26, (g2) => {
            rr(g2, -w / 2 - 5, -h / 2 - 1, w + 14, h + 14, 5);
            g2.fillStyle = "rgba(28,14,10,.4)";
            g2.fill();
            wood(g2, -w / 2 - 9, -h / 2 - 9, w + 18, h + 18, "#b57a45", { r: 5 });
            rr(g2, -w / 2, -h / 2, w, h, 3);
            g2.fillStyle = wash(g2, "#d8c49a", -w / 2, -h / 2, w, h, 0.6);
            g2.fill();
            line(g2, 2);
          }), x, y);
          if (W.phase === "meet") {
            const e = api.calm ? 1 : ease(W.slide);
            const q = W.G[W.i];
            const x = 215 + (1 - e) * 330;
            frame(215, 356, 230, 280);
            g.save();
            g.beginPath();
            g.rect(102, 218, 226, 276);
            g.clip();
            put(g, pf(q.f, 0), x, 372, 1.62);
            g.restore();
            card(g, 215, 560, 236, 78);
            if (W.slide > 0.5) {
              g.globalAlpha = ease(W.slide * 2 - 1);
              text(g, q.n, 215, 560, 40, "#3a281e");
              g.globalAlpha = 1;
            }
          } else {
            if (W.phase === "coffee") {
              for (const c of W.cups) {
                thing(g, { k: "cup", c: "red" }, c.x, c.y, 84 + Math.sin(c.v * Math.PI) * 10, 0, 1 - c.v * 0.25);
                if (c.v > 0.1) for (let k = 0; k < 3; k++) {
                  const q = (now / 1300 + k / 3 + c.x) % 1;
                  g.fillStyle = `rgba(255,255,255,${0.4 * Math.sin(q * Math.PI) * c.v})`;
                  g.beginPath();
                  g.arc(c.x - 6 + Math.sin(q * 6 + k) * 6, c.y - 34 - q * 44, 5 + q * 7, 0, 7);
                  g.fill();
                }
              }
            } else {
              W.G.forEach((q, k) => {
                const [x, y, h] = W.seat(k);
                const s = Math.min(0.86, (h - 24) / 176);
                const w = 124 * s + 8;
                const H = h - 22;
                frame(x, y, w, H);
                g.save();
                g.beginPath();
                g.rect(x - w / 2 + 1, y - H / 2 + 1, w - 2, H - 2);
                g.clip();
                put(g, pf(q.g, 1), x, y + 4, s);
                g.restore();
                if (W.over === q || q.bad) {
                  rr(g, x - w / 2 - 9, y - H / 2 - 9, w + 18, H + 18, 5);
                  line(g, 5, q.bad ? "#e2583c" : "#ffe28a");
                }
                if (q.ok || W.phase === "end") {
                  rr(g, x - w / 2 + 2, y + H / 2 - 32, w - 4, 30, 4);
                  g.fillStyle = q.ok ? "rgba(38,98,60,.92)" : "rgba(140,52,36,.92)";
                  g.fill();
                  text(g, q.n, x, y + H / 2 - 17, 19);
                }
              });
            }
          }
          P.light(g, now);
          if (W.phase === "meet") button(g, W.btn);
          if (W.phase === "ask") {
            for (const c of W.cards.filter((c2) => !c2.done).sort((a, b) => (a === W.hand) - (b === W.hand))) {
              const cd = () => card(g, c.x, c.y, W.G.length <= 4 ? 150 : 122, 48, c.r * 0.4);
              c === W.hand ? lifted(g, c, cd) : cd();
              text(g, c.q.n, c.x, c.y, 24, "#3a281e");
            }
          }
          bits.draw(g, dt);
        }
      };
    };
  }
});

// ../../../tmp/mind-release/games/faces/main.js
import { start } from "../../engines/round/1/round.js";

// ../../../tmp/mind-release/games/faces/rules.js
import { trail, shuffle, inBox, near } from "../../engines/math/1.js";
import { PEOPLE } from "../../engines/things/1.js";
var rules_default = {
  id: "faces",
  mode: "run",
  max: 20,
  run: { rounds: 6 },
  sayY: 60,
  create(_, api) {
    const { run, rnd, emit } = api;
    let G, phase, i, t, cards, hand = null, over = null, errs, cups, look, slide = 0, btn = { x: 215, y: 744, w: 190, h: 58, t: api.word("next") };
    function next() {
      const L = run.lv, n = Math.min(9, 3 + Math.ceil(L * 0.6)), near2 = L > 4, F = shuffle(PEOPLE, rnd).slice(0, n), pm = shuffle(api.word("men"), rnd), pw = shuffle(api.word("women"), rnd), nm = near2 ? pm.sort((a, b) => b.length - a.length).flat() : pm.map((a) => shuffle(a, rnd)[0]), nw = near2 ? pw.sort((a, b) => b.length - a.length).flat() : pw.map((a) => shuffle(a, rnd)[0]);
      G = F.map((f) => ({ f, n: (f.s === "m" ? nm : nw).shift(), g: f }));
      const change = L < 3 ? 0 : Math.min(n - 1, 1 + (L >> 2));
      for (const q of shuffle(G, rnd).slice(0, change)) {
        const f = { ...q.f };
        if (f.s === "w") f.hc = shuffle(["#3f8f8a", "#8a4f86", "#c4705a", "#4f7f4a", "#d9a441"].filter((c) => c !== f.hc), rnd)[0];
        else if (f.head === "shemagh") f.head = "ghutra";
        else if (f.head === "ghutra") f.head = "shemagh";
        else if (f.head === "kufi") {
          f.head = "ghutra";
          f.hc = "#f7f1e2";
        } else f.body = shuffle(["#3a73ad", "#4c8f5a", "#c8452e", "#e0a63c"].filter((c) => c !== f.body), rnd)[0];
        if (f.s === "m" && rnd() < 0.4 && !f.glasses) f.glasses = 1;
        q.g = f;
      }
      phase = "meet";
      i = 0;
      t = 0;
      slide = 0;
      look = Math.max(1.3, 3 - L * 0.1);
      errs = 0;
      hand = null;
      api.hud(api.word("coffee", n));
      emit("turn");
      api.wake();
    }
    next();
    const cols = () => G.length <= 4 ? 2 : 3;
    const seat = (k) => {
      const c = cols(), r = Math.ceil(G.length / c), row = k / c | 0, m = row === r - 1 ? G.length - row * c : c, h = Math.min(170, 470 / r);
      return [215 + ((m - 1) / 2 - k % c) * (c === 2 ? 178 : 134), 158 + h * (row + 0.5) + (470 - h * r) / 2, h];
    };
    function step() {
      emit("tap");
      if (++i < G.length) {
        t = 0;
        slide = 0;
        emit("pour");
      } else {
        phase = "coffee";
        t = 0;
        cups = Array.from({ length: 5 }, (_2, k) => ({ x: 60 + k * 78 + (rnd() - 0.5) * 26, y: 230 + rnd() * 270, v: 0, k: 0 }));
        api.say(api.word("left"));
      }
    }
    function ask() {
      phase = "ask";
      G = shuffle(G, rnd);
      const c = shuffle(G, rnd);
      const n = c.length, per = n <= 4 ? 2 : 3;
      cards = c.map((q, k) => {
        const row = k / per | 0, m = Math.min(per, n - row * per), R = Math.ceil(n / per);
        const tx = 215 + ((m - 1) / 2 - k % per) * (per === 2 ? 170 : 132), ty = 676 + row * 58 + (3 - R) * 26;
        return { q, x: tx, y: 980, tx, ty, hx: tx, hy: ty, r: 0 };
      });
      api.hud(api.word("guests", n));
      api.wake();
    }
    return {
      /* what the look may see */
      get slide() {
        return slide;
      },
      get G() {
        return G;
      },
      get i() {
        return i;
      },
      get cups() {
        return cups;
      },
      seat,
      get over() {
        return over;
      },
      get phase() {
        return phase;
      },
      btn,
      get hand() {
        return hand;
      },
      get cards() {
        return cards;
      },
      idle: true,
      down(x, y) {
        if (phase === "meet") {
          if (inBox(x, y, btn, 12) && t > 0.4) btn.down = 1;
        } else if (phase === "coffee") {
          const c = near(cups.filter((c2) => !c2.k), x, y, 48);
          if (c) {
            c.k = 1;
            emit("take");
            if (cups.every((c2) => c2.k)) api.later(900, ask);
          }
        } else if (phase === "ask") {
          const c = near(cards.filter((c2) => !c2.done), x, y, 62);
          if (c) {
            hand = c;
            c.tx = x;
            c.ty = y - 26;
            emit("settle");
          }
        }
      },
      move(x, y) {
        if (!hand) return;
        hand.tx = x;
        hand.ty = y - 26;
        over = near(G.filter((q) => !q.ok), x, y - 26, 80, (q) => {
          const [X, Y] = seat(G.indexOf(q));
          return [X, Y + 18];
        });
      },
      up(x, y) {
        if (btn.down) {
          btn.down = 0;
          if (inBox(x, y, btn, 16)) step();
          return;
        }
        if (!hand) return;
        const c = hand;
        hand = null;
        if (over) {
          if (over === c.q) {
            c.done = 1;
            over.ok = 1;
            const [X, Y] = seat(G.indexOf(over));
            emit("e5", { G, X, Y });
            const left = G.filter((q) => !q.ok).length;
            api.hud(left ? api.word("guests", left) : "");
            if (!left) {
              phase = "end";
              if (!run.mark(true, 1)) api.later(1500, next);
            }
          } else {
            errs++;
            over.bad = 1;
            emit("no");
            if (errs > 1) {
              phase = "end";
              if (!run.mark(false, 1)) api.later(3200, next);
            } else api.say(api.word("notHis"), 1600);
            c.tx = c.hx;
            c.ty = c.hy;
          }
        } else {
          c.tx = c.hx;
          c.ty = c.hy;
        }
        over = null;
      },
      probe() {
        if (phase === "meet") return t > 0.6 ? { tap: [btn.x, btn.y] } : null;
        if (phase === "coffee") {
          const c2 = cups.find((c3) => !c3.k);
          return c2 ? { tap: [c2.x, c2.y] } : null;
        }
        if (phase !== "ask") return null;
        const c = cards.find((c2) => !c2.done);
        if (!c || Math.abs(c.y - c.ty) > 3) return null;
        const [X, Y] = seat(G.indexOf(c.q));
        return { drag: [[c.x, c.y], [X, Y + 44]] };
      },
      step(dt) {
        if (!api.paused) t += dt;
        if (phase === "meet") {
          slide = Math.min(1, slide + dt * 2.6);
          btn.t = i < G.length - 1 ? api.word("next") : api.word("done");
          if (t > look * 3.4) step();
        } else {
          if (phase === "coffee") {
            for (const c of cups) {
              c.v += (c.k - c.v) * Math.min(1, dt * 6);
            }
          } else {
            G.forEach((q, k) => {
              q.bad = Math.max(0, (q.bad || 0) - dt);
            });
          }
        }
        if (phase === "ask") {
          for (const c of cards.filter((c2) => !c2.done).sort((a, b) => (a === hand) - (b === hand))) {
            trail(c, dt, c === hand ? 18 : 10, api.calm);
          }
        }
      }
    };
  }
};

// ../../../tmp/mind-release/games/faces/text.js
var text_default = {
  help: ["يدخل الضيوف واحدًا بعد الآخر، ولكل ضيف اسم.", "اربط الاسم بشيء بارز في وجهه، فهذا أسهل من الحفظ المجرد.", "بعد القهوة، اسحب كل بطاقة اسم إلى صاحبها.", "مع التقدم يكثر الضيوف وتتشابه الأسماء، وبعضهم يغيّر لباسه."],
  men: [["سعد", "سعيد", "سعود"], ["سالم", "سلمان", "سليمان"], ["عمر", "عامر", "عمّار"], ["ماجد", "ماهر"], ["بدر", "بندر"], ["راشد", "رشيد"], ["زياد", "يزيد"], ["ناصر", "نصّار"], ["خالد", "خلف"], ["فهد", "فيصل", "فارس"], ["طارق"], ["يوسف"]],
  women: [["سارة", "سمر", "سميرة"], ["منى", "منيرة"], ["هند", "هدى"], ["ليلى", "لمى", "لمياء"], ["ريم", "مريم"], ["رنا", "رنيم"], ["دانة", "دلال"], ["نورة", "نوف"], ["أمل", "آمال"], ["شهد", "شذى"]],
  next: "التالي",
  done: "انتهينا",
  coffee: (n) => `${n} ضيوف`,
  left: "صُبّ القهوة: المس الفناجين",
  guests: (n) => `بقي ${n}`,
  notHis: "ليس اسمه، بقيت لك محاولة"
};

// ../../../tmp/mind-release/games/faces/sound.js
var sound_default = {
  turn(snd) {
    snd.tone(660, 650, 0.5, 0, "sine", 0.14);
    snd.tone(523, 515, 0.6, 0.18, "sine", 0.12);
  },
  tap(snd) {
    snd.tap();
  },
  pour(snd) {
    snd.wood(0.5);
  },
  take(snd) {
    snd.air(700, 1500, 0.3, 0, 0.16);
    snd.tone(420, 760, 0.25, 0, "sine", 0.08);
  },
  settle(snd) {
    snd.tone(420, 560, 0.06, 0, "triangle", 0.14);
  },
  e5(snd, { G }) {
    snd.chime(G.filter((q) => q.ok).length);
  },
  no(snd) {
    snd.no();
  }
};

// ../../../tmp/mind-release/games/faces/main.js
start({ rules: rules_default, text: text_default, sound: sound_default, looks: { modern: () => Promise.resolve().then(() => (init_look_modern(), look_modern_exports)) } });
