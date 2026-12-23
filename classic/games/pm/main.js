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

// ../../../tmp/mind-release/games/pm/rules.js
import { spring, trail, shuffle, inBox } from "../../engines/math/1.js";
import { HOUSE } from "../../engines/house/1/spots.js";
import { COLOURED, hues } from "../../engines/things/1.js";
var SPOTS, spot, KET, CLK, BK, SEAT, rules_default;
var init_rules = __esm({
  "../../../tmp/mind-release/games/pm/rules.js"() {
    SPOTS = HOUSE[2].spots;
    spot = (id) => SPOTS.find((s) => s.id === id);
    KET = [94, 402];
    CLK = [352, 188];
    BK = [[366, 784], [64, 784]];
    SEAT = [215, 792];
    rules_default = {
      id: "pm",
      mode: "run",
      max: 20,
      run: { secs: 90, first: 2, ups: 2 },
      sayY: 70,
      create(_, api) {
        const { run, rnd, emit } = api;
        const SEND = { fish: ["fridge", api.word("fish"), api.word("inFridge")], cup: ["cupboard", api.word("cup"), api.word("inCupboard")], apple: ["bread", api.word("apple"), api.word("inBread")] };
        const pair = shuffle([["red", "blue"], ["green", "gold"], ["plum", "teal"], ["red", "green"]], rnd)[0], both = COLOURED.filter((k) => !SEND[k]), life = () => Math.max(2.6, 5 - run.lv * 0.14);
        let tasks, phase = "read", t = 0, cur = null, hand = null, over = null, enter = 0, slips = 0, n = 0, boil = 0, bird = 0, peek = 0, ovenAt = 0, ovenOpen = { v: 0 }, plan = [], lift = {}, okT = 0, steam = 0;
        {
          const L = run.lv, all = ["fish", "kettle", "oven", "bird", "cup", "apple"], base = L < 2 ? ["fish", "kettle", "bird"] : L < 4 ? ["fish", "kettle", "oven"] : L < 8 ? ["fish", "bird", "oven", "cup"] : all.slice(0, 5);
          tasks = L > 10 ? all : base;
          let T = 7;
          const ev = tasks.filter((k) => k !== "oven");
          while (T < 84) {
            let k = shuffle(ev, rnd)[0];
            if (plan.length && plan.at(-1).k === k && ev.length > 1) k = shuffle(ev.filter((q) => q !== k), rnd)[0];
            plan.push({ T, k });
            T += Math.max(3.4, 8 - L * 0.3) + rnd() * 3;
          }
        }
        const deal = () => {
          let k, c;
          const due = plan.find((p) => SEND[p.k] && !p.used && p.T <= t);
          if (due) {
            due.used = 1;
            k = due.k;
            c = hues(k).includes(pair[0]) ? pair[0] : hues(k)[0];
            cur = { k, c, send: SEND[k][0] };
          } else {
            do {
              k = both[rnd() * both.length | 0];
              c = pair[rnd() * 2 | 0];
            } while (!hues(k).includes(c));
            cur = { k, c, side: pair.indexOf(c) };
          }
          enter = 0;
          n++;
        };
        const act = (ok, m) => {
          if (m) api.say(m, 1500);
          run.mark(ok);
        }, btn = { x: 215, y: 640, w: 190, h: 58, t: api.word("start") };
        const hitRoom = (x, y) => Math.hypot(x - KET[0], y - KET[1]) < 44 ? "kettle" : Math.abs(x - 94) < 60 && Math.abs(y - 530) < 56 ? "oven" : bird > 0 && Math.hypot(x - 240, y - 226) < 50 ? "bird" : Math.hypot(x - CLK[0], y - CLK[1]) < 48 ? "clock" : null;
        return {
          /* what the look may see */
          ovenOpen,
          lift,
          get steam() {
            return steam;
          },
          get bird() {
            return bird;
          },
          life,
          get peek() {
            return peek;
          },
          get t() {
            return t;
          },
          pair,
          get over() {
            return over;
          },
          get cur() {
            return cur;
          },
          get enter() {
            return enter;
          },
          get hand() {
            return hand;
          },
          get phase() {
            return phase;
          },
          get tasks() {
            return tasks;
          },
          SEND,
          btn,
          idle: true,
          down(x, y) {
            if (phase === "read") {
              if (inBox(x, y, btn, 12)) btn.down = 1;
              return;
            }
            if (run.over) return;
            if (cur && Math.hypot(x - SEAT[0], y - SEAT[1]) < 64) {
              hand = { ...cur, x: SEAT[0], y: SEAT[1], tx: x, ty: y - 30, r: 0 };
              cur = null;
              emit("take");
              return;
            }
            const h = hitRoom(x, y);
            if (!h) return;
            if (h === "clock") {
              peek = 1.6;
              emit("cover");
              return;
            }
            if (h === "kettle") {
              if (boil > 0) {
                boil = 0;
                emit("kettleOff");
                act(true);
              } else {
                emit("empty");
                if (tasks.includes("kettle")) api.say(api.word("notYet"), 900);
              }
            } else if (h === "bird") {
              bird = 0;
              emit("birdOff");
              act(true);
            } else if (h === "oven") {
              ovenOpen.to = 1;
              okT = 1;
              emit("oven");
              if (tasks.includes("oven")) {
                const d = t - ovenAt;
                if (d > 15) {
                  act(d < 25, d < 25 ? "" : api.word("ovenLate"));
                  ovenAt = Math.round(t / 20) * 20;
                  if (ovenAt < t - 6) ovenAt = t;
                } else api.say(api.word("tooEarly"), 900);
              }
            }
          },
          move(x, y) {
            if (hand) {
              hand.tx = x;
              hand.ty = y - 30;
              over = null;
              for (const i of [0, 1]) if (Math.hypot(x - BK[i][0], y - 30 - BK[i][1] + 20) < 84) over = i;
              for (const id of ["fridge", "cupboard", "bread"]) {
                const s = spot(id);
                if (Math.abs(x - s.x) < s.w / 2 + 6 && Math.abs(y - 30 - s.y) < s.h / 2 + 6) over = id;
              }
            }
          },
          up(x, y) {
            if (btn.down) {
              btn.down = 0;
              if (inBox(x, y, btn, 16)) {
                phase = "go";
                t = 0;
                ovenAt = 0;
                deal();
                emit("start");
              }
              return;
            }
            if (!hand) return;
            const h = hand;
            hand = null;
            if (over === null) {
              cur = h;
              enter = 1;
              return;
            }
            if (h.send) {
              const ok = over === h.send;
              if (!ok) api.say(api.word("forgot"), 1400);
              else {
                const s = spot(over);
                emit("spark", { s });
                lift[over] = 1.2;
              }
              emit("put");
              run.mark(ok);
            } else if (over === h.side) {
              emit("basket");
              lift["b" + over] = 1;
            } else {
              emit("no");
              if (++slips % 3 === 0) act(false, api.word("mindBaskets"));
              else api.say(typeof over === "string" ? api.word("notBasket") : api.word("otherBasket"), 1e3);
            }
            over = null;
            deal();
          },
          probe() {
            if (phase === "read") return { tap: [btn.x, btn.y] };
            if (run.over || hand) return null;
            if (boil > 0) return { tap: KET };
            if (bird > 0) return { tap: [240, 226] };
            if (tasks.includes("oven") && t - ovenAt > 19) return { tap: [94, 530] };
            if (!cur || enter < 1) return null;
            const to = cur.send ? [spot(cur.send).x, spot(cur.send).y + 30] : [BK[cur.side][0], BK[cur.side][1] + 10];
            return { drag: [SEAT, to], n: 5, hold: 60 };
          },
          step(dt) {
            const stop = api.paused;
            if (phase === "go" && !stop && !run.over) {
              t += dt;
              run.tick(dt);
              for (const p of plan) if (!p.used && p.T <= t && !SEND[p.k]) {
                p.used = 1;
                if (p.k === "kettle") {
                  boil = life();
                } else {
                  bird = life();
                  emit("birdLands");
                }
              }
              if (boil > 0 && (boil -= dt) <= 0) act(false, api.word("kettleLate"));
              if (bird > 0 && (bird -= dt) <= 0) act(false, api.word("birdGone"));
              if (tasks.includes("oven") && t - ovenAt > 26) {
                ovenAt = t - 6;
                act(false, api.word("ovenForgot"));
              }
            }
            steam += ((boil > 0 ? 1 : 0.12) - steam) * Math.min(1, dt * 2);
            if (boil > 0 && rnd() < dt * 3) emit("simmer");
            peek = Math.max(0, peek - dt);
            okT = Math.max(0, okT - dt);
            if (okT <= 0) ovenOpen.to = 0;
            spring(ovenOpen, ovenOpen.to || 0, dt, 150, 18, api.calm);
            for (const s of SPOTS) {
              const id = s.id;
              const on = over === id && hand ? 1 : 0;
              lift[id] = Math.max(0, (lift[id] || 0) - dt);
              spring(lift["o" + id] ||= { v: 0 }, id === "oven" ? 0 : on || lift[id] > 0.3 ? 1 : 0, dt, 150, 18, api.calm);
            }
            for (const i of [0, 1]) {
              lift["b" + i] = Math.max(0, (lift["b" + i] || 0) - dt * 3);
            }
            enter = Math.min(1, enter + dt * 4.5);
            if (hand) {
              trail(hand, dt, 17, api.calm);
            }
          }
        };
      }
    };
  }
});

// ../../../tmp/mind-release/games/pm/look-modern.js
var look_modern_exports = {};
__export(look_modern_exports, {
  default: () => look_modern_default
});
import { clamp, ease, TAU } from "../../engines/math/1.js";
import { ROOMS } from "../../engines/house/1/rooms.js";
import { HOUSE as HOUSE2 } from "../../engines/house/1/spots.js";
import { hues as hues2 } from "../../engines/things/1.js";
import { BRASS, put, pic, lifted, card, text, button, place } from "../../engines/paint/1/play.js";
import { disc, line, INK, wash, fade, shade, rr, knob, wood } from "../../engines/paint/1/kit.js";
import { thing, HUES } from "../../engines/paint/1/things.js";
var ROOM, basket, look_modern_default;
var init_look_modern = __esm({
  "../../../tmp/mind-release/games/pm/look-modern.js"() {
    init_rules();
    ROOM = ROOMS[2];
    basket = (g, c) => {
      g.beginPath();
      g.ellipse(0, -16, 54, 17, 0, 0, 7);
      g.fillStyle = "#5a3520";
      g.fill();
      line(g, 2.4);
      g.beginPath();
      g.moveTo(-54, -16);
      g.bezierCurveTo(-52, 18, -44, 42, -36, 46);
      g.quadraticCurveTo(0, 54, 36, 46);
      g.bezierCurveTo(44, 42, 52, 18, 54, -16);
      g.quadraticCurveTo(0, 14, -54, -16);
      g.fillStyle = wash(g, "#c08a4e", -54, -16, 108, 66);
      g.fill();
      line(g, 2.6);
      g.save();
      g.clip();
      g.beginPath();
      for (let i = 0; i < 5; i++) {
        g.moveTo(-56, 2 + i * 11);
        g.quadraticCurveTo(0, 22 + i * 11, 56, 2 + i * 11);
      }
      for (let i = -5; i < 6; i++) {
        g.moveTo(i * 11, -10);
        g.lineTo(i * 9, 54);
      }
      line(g, 1.5, "rgba(70,40,22,.5)");
      g.restore();
      g.beginPath();
      g.moveTo(-56, -18);
      g.quadraticCurveTo(0, 12, 56, -18);
      g.lineTo(50, 2);
      g.quadraticCurveTo(42, 12, 34, 8);
      g.quadraticCurveTo(26, 24, 14, 14);
      g.quadraticCurveTo(0, 28, -14, 14);
      g.quadraticCurveTo(-26, 24, -34, 8);
      g.quadraticCurveTo(-42, 12, -50, 2);
      g.closePath();
      g.fillStyle = wash(g, c, -56, -18, 112, 40);
      g.fill();
      line(g, 2.2);
    };
    look_modern_default = (api, W) => {
      const { bits } = api;
      const P = place((g, X) => {
        g.fillStyle = "#2a1a13";
        g.fillRect(X.L, X.T, X.R - X.L, X.B - X.T);
        g.fillStyle = "rgba(120,76,48,.35)";
        for (let x = Math.floor(X.L / 43) * 43; x < X.R; x += 43) g.fillRect(x, X.T, 2, X.B - X.T);
        g.save();
        g.beginPath();
        g.rect(0, X.T, 430, X.B - X.T);
        g.clip();
        ROOM.paint(g);
        g.restore();
        if (X.L < -4) for (const x of [-9, 421]) wood(g, x, 100, 18, 630, "#6d4026", { up: true, r: 0 });
        wood(g, X.L - 6, 716, X.R - X.L + 12, X.B - 700, "#7d4c2e", { r: 0, up: false, n: 300 });
        wood(g, X.L - 6, 712, X.R - X.L + 12, 13, "#a8693c", { r: 0, up: false });
      }, { lamps: () => [[242, 150, 260, 0.8], [94, 420, 190, 0.7], [215, 790, 260, 0.8]] });
      return {
        on: {
          kettleOff() {
            bits.add(...KET, 12, { v: 100, r: 3, star: 1, life: 0.8, col: ["#ffe28a", "#fff"] });
          },
          birdOff() {
            bits.add(240, 220, 12, { v: 100, r: 3, star: 1, life: 0.8, col: ["#ffe28a", "#fff"] });
          },
          spark({ s }) {
            bits.add(s.x, s.y, 12, { v: 100, r: 3, star: 1, life: 0.8, col: ["#ffe28a", "#fff"] });
          }
        },
        back: (g) => P.back(g),
        draw(g, _, now, dt) {
          for (const s of SPOTS) {
            const id = s.id;
            ROOM.spots.find((d) => d.id === s.id).draw(g, clamp(id === "oven" ? W.ovenOpen.v : W.lift["o" + id].v, 0, 1.1), null, now / 1e3);
          }
          for (let k = 0; k < 9; k++) {
            const q = (now / 1e3 * (0.3 + W.steam * 0.5) + k / 9) % 1;
            g.fillStyle = `rgba(255,255,255,${(0.1 + W.steam * 0.55) * Math.sin(q * Math.PI)})`;
            g.beginPath();
            g.arc(136 + Math.sin(q * 5 + k) * 9 + q * 14, 388 - q * (50 + W.steam * 70), 3 + q * (6 + W.steam * 15), 0, 7);
            g.fill();
          }
          if (W.bird > 0) {
            const q = clamp((W.life() - W.bird) * 3.4, 0, 1), e = ease(q);
            thing(g, { k: "bird", c: "blue" }, 460 - 220 * e, 120 + 106 * e + (api.calm ? 0 : Math.sin(now / 130) * 2), 58, 0);
          }
          disc(g, ...CLK, 33, 33, BRASS, 2.6);
          if (W.peek > 0) {
            disc(g, ...CLK, 26, 26, "#fbf0d6", 1.8);
            const a = W.t / 60 * TAU;
            for (let k = 0; k < 12; k++) {
              const b = k * TAU / 12;
              g.beginPath();
              g.moveTo(CLK[0] + Math.sin(b) * 21, CLK[1] - Math.cos(b) * 21);
              g.lineTo(CLK[0] + Math.sin(b) * 25, CLK[1] - Math.cos(b) * 25);
              line(g, k % 4 ? 1.4 : 3, k % 4 ? INK : "#c4472f");
            }
            g.beginPath();
            g.moveTo(...CLK);
            g.lineTo(CLK[0] + Math.sin(a) * 19, CLK[1] - Math.cos(a) * 19);
            line(g, 3, "#c4472f");
          } else put(g, pic("cover", 80, 80, (g2) => {
            g2.beginPath();
            g2.moveTo(-30, -20);
            g2.bezierCurveTo(-14, -34, 14, -34, 30, -20);
            g2.bezierCurveTo(36, 6, 34, 20, 30, 33);
            g2.quadraticCurveTo(20, 26, 12, 34);
            g2.quadraticCurveTo(0, 26, -10, 34);
            g2.quadraticCurveTo(-20, 26, -30, 33);
            g2.bezierCurveTo(-34, 20, -36, 6, -30, -20);
            g2.fillStyle = wash(g2, "#8a4f86", -32, -32, 64, 66);
            g2.fill();
            line(g2, 2.4);
            g2.beginPath();
            for (const x of [-15, 1, 16]) {
              g2.moveTo(x, -22);
              g2.quadraticCurveTo(x + 3, 4, x - 2, 26);
            }
            line(g2, 1.4, fade(INK, 0.45));
          }), ...CLK);
          for (const i of [0, 1]) {
            const [x, y] = BK[i];
            const p = W.lift["b" + i];
            shade(g, x, y + 44, 58, 11, 0.55);
            put(g, pic("bk" + W.pair[i], 130, 116, (g2) => basket(g2, HUES[W.pair[i]])), x, y, 1 + Math.sin(p * Math.PI) * 0.08 + (W.over === i ? 0.07 : 0));
          }
          shade(g, SEAT[0], SEAT[1] + 44, 74, 12, 0.5);
          put(g, pic("pmc", 170, 90, (g2) => {
            rr(g2, -72, -28, 144, 58, 24);
            g2.fillStyle = wash(g2, "#2f6f78", -72, -28, 144, 58);
            g2.fill();
            line(g2, 2.5);
            rr(g2, -62, -19, 124, 40, 17);
            g2.setLineDash([5, 4]);
            line(g2, 2, "#ecc572");
          }), SEAT[0], SEAT[1] + 14);
          if (W.cur) thing(g, W.cur, SEAT[0], SEAT[1] - 4 - (1 - ease(W.enter)) * 50, 86, 0, W.enter);
          P.light(g, now);
          if (W.hand) {
            lifted(g, W.hand, () => thing(g, W.hand, W.hand.x, W.hand.y, 92, W.hand.r));
          }
          if (W.phase === "read") {
            g.fillStyle = "rgba(20,12,10,.62)";
            g.fillRect(-400, -200, 1300, 1400);
            const N = W.tasks.length, row = N > 5 ? 67 : 78, H = N * row + 96;
            card(g, 215, 612 - H / 2, 370, H);
            const y0 = 612 - H;
            text(g, api.word("tasks"), 215, y0 + 40, 23, "#3a281e");
            W.tasks.forEach((k, i) => {
              const y = y0 + 100 + i * row;
              const m = { kettle: [api.word("ifKettle"), api.word("touchIt")], bird: [api.word("ifBird"), api.word("touchIt")], oven: [api.word("every20"), api.word("touchOven")] }[k] || [api.word("ifComes") + W.SEND[k][1], api.word("putIt") + W.SEND[k][2]];
              if (k === "cup") {
                m[0] = api.word("ifCup");
                m[1] = api.word("putCup");
              }
              if (k === "kettle") {
                g.save();
                g.translate(344 - 94, y - 404);
                g.beginPath();
                g.moveTo(74, 424);
                g.bezierCurveTo(60, 398, 74, 384, 94, 384);
                g.bezierCurveTo(114, 384, 128, 398, 114, 424);
                g.closePath();
                g.fillStyle = "#c4523a";
                g.fill();
                line(g, 2.3);
                g.beginPath();
                g.moveTo(116, 404);
                g.lineTo(134, 390);
                line(g, 6);
                knob(g, 94, 382, 4);
                g.restore();
              } else if (k === "oven") {
                disc(g, 344, y, 25, 25, BRASS, 2.2);
                disc(g, 344, y, 19, 19, "#fbf0d6", 1.6);
                g.beginPath();
                g.moveTo(344, y - 13);
                g.lineTo(344, y);
                g.lineTo(353, y + 7);
                line(g, 2.6);
              } else thing(g, { k, c: k === "bird" ? "blue" : hues2(k).includes(W.pair[0]) ? W.pair[0] : hues2(k)[0] }, 344, y, 58);
              text(g, m[0], 304, y - 13, 19, "#3a281e", { al: "right" });
              text(g, m[1], 304, y + 15, 19, "#a5402c", { al: "right" });
            });
            button(g, W.btn);
          }
          bits.draw(g, dt);
        }
      };
    };
  }
});

// ../../../tmp/mind-release/games/pm/main.js
init_rules();
import { start } from "../../engines/round/1/round.js";

// ../../../tmp/mind-release/games/pm/text.js
var text_default = {
  help: ["اقرأ الوصايا في البداية جيدًا، فلن تظهر بعدها.", "اسحب كل غرض إلى السلة التي لونها مثل لونه، وواصل بلا توقف.", "حين يأتي وقت الوصية نفّذها: المس الإبريق إذا غلى، أو ضع السمكة في الثلاجة، وهكذا.", "وصية الفرن بالوقت: المسه كل 20 ثانية. الساعة مغطاة، والمسها لترى الوقت لحظة."],
  kettleLate: "فات وقت الإبريق",
  birdGone: "طار العصفور",
  ovenForgot: "نسيت الفرن",
  tasks: "وصاياك في هذه الجولة",
  ifKettle: "إذا غلى الإبريق",
  touchIt: "المسه",
  ifBird: "إذا حط العصفور",
  every20: "كل 20 ثانية",
  touchOven: "المس الفرن",
  ifComes: "إذا جاءت ",
  putIt: "ضعها ",
  ifCup: "إذا جاء الفنجان",
  putCup: "ضعه في الخزانة",
  fish: "السمكة",
  inFridge: "في الثلاجة",
  cup: "الفنجان",
  inCupboard: "في الخزانة",
  apple: "التفاحة",
  inBread: "في صندوق الخبز",
  start: "فهمت، ابدأ",
  notYet: "لم يغلِ بعد",
  ovenLate: "تأخرت على الفرن",
  tooEarly: "ما زال مبكرًا",
  forgot: "نسيت وصية",
  mindBaskets: "انتبه للسلال",
  notBasket: "هذا للسلال",
  otherBasket: "السلة الأخرى"
};

// ../../../tmp/mind-release/games/pm/sound.js
var sound_default = {
  birdLands(snd) {
    snd.tone(2400, 1900, 0.1, 0, "sine", 0.06);
    snd.tone(2600, 2100, 0.1, 0.14, "sine", 0.05);
  },
  simmer(snd) {
    snd.tone(1500, 1540, 0.2, 0, "sine", 0.018);
  },
  take(snd) {
    snd.tone(420, 560, 0.06, 0, "triangle", 0.14);
  },
  cover(snd) {
    snd.air(900, 1500, 0.12, 0, 0.1);
  },
  kettleOff(snd) {
    snd.air(1800, 300, 0.4, 0, 0.2);
  },
  empty(snd) {
    snd.tone(700, 660, 0.1, 0, "sine", 0.1);
  },
  birdOff(snd) {
    snd.tone(1800, 2600, 0.12, 0, "sine", 0.1);
    snd.tone(2200, 3e3, 0.12, 0.1, "sine", 0.08);
  },
  oven(snd) {
    snd.tone(980, 960, 0.4, 0, "sine", 0.07);
  },
  start(snd) {
    snd.wood(0.8);
  },
  put(snd) {
    snd.wood(0.7);
  },
  basket(snd) {
    snd.wood(0.6);
    snd.air(500, 260, 0.08, 0, 0.14);
  },
  no(snd) {
    snd.no();
  }
};

// ../../../tmp/mind-release/games/pm/main.js
start({ rules: rules_default, text: text_default, sound: sound_default, looks: { modern: () => Promise.resolve().then(() => (init_look_modern(), look_modern_exports)) } });
