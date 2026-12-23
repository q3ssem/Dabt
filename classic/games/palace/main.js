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

// ../../../tmp/mind-release/games/palace/stages.js
import { COLOURED, PLAIN, hues } from "../../engines/things/1.js";
import { shuffle } from "../../engines/math/1.js";
function deal(st, extra = 8, R) {
  const C = shuffle(COLOURED, R), out2 = [];
  for (const k of C.slice(0, st.pair)) for (const c of shuffle(hues(k), R).slice(0, 2)) out2.push({ k, c });
  const rest = shuffle([...PLAIN, ...C.slice(st.pair)], R).map((k) => hues(k) ? { k, c: shuffle(hues(k), R)[0] } : { k });
  while (out2.length > st.n) out2.pop();
  while (out2.length < st.n) out2.push(rest.pop());
  return { items: shuffle(out2, R), others: rest.slice(0, extra) };
}
var S, stages;
var init_stages = __esm({
  "../../../tmp/mind-release/games/palace/stages.js"() {
    S = (name, n, rooms2, by, ask, o = {}) => ({ name, n, rooms: rooms2, by, ask, fly: 0, pair: 0, swap: 1, ...o });
    stages = [
      S("أول ليلة", 6, 2, "you", "fetch"),
      S("عودة الأغراض", 6, 2, "you", "refill", { fly: 5 }),
      S("ضوء اليراعات", 7, 2, "you", "fetch", { fly: 6 }),
      S("ضيف في البيت", 6, 2, "house", "fetch", { fly: 4 }),
      S("زائر الليل", 8, 2, "you", "thief", { fly: 6 }),
      S("باب المطبخ", 9, 3, "you", "fetch", { fly: 6, pair: 1 }),
      S("كل شيء مكانه", 9, 3, "you", "refill", { fly: 6, pair: 1, jump: 1 }),
      S("يد خفية", 8, 3, "house", "refill", { fly: 5 }),
      S("توأمان", 10, 3, "you", "fetch", { fly: 7, pair: 3 }),
      S("أثر اللص", 10, 3, "you", "thief", { fly: 7, pair: 2, swap: 2 }),
      S("رائحة الورق", 11, 4, "you", "fetch", { fly: 7, pair: 2 }),
      S("همس المكتبة", 9, 4, "house", "fetch", { fly: 6, pair: 1 }),
      S("المكان الصحيح", 11, 4, "you", "refill", { fly: 8, pair: 3, jump: 1 }),
      S("من بدّل هذا؟", 12, 4, "you", "thief", { fly: 8, pair: 3, swap: 2 }),
      S("أربعة أبواب", 12, 4, "you", "fetch", { fly: 8, pair: 4 }),
      S("قبل النوم", 12, 5, "you", "fetch", { fly: 9, pair: 3 }),
      S("الضيف المستعجل", 10, 5, "house", "refill", { fly: 7, pair: 2, quick: 1 }),
      S("ألوان متشابهة", 13, 5, "you", "refill", { fly: 9, pair: 5, jump: 1 }),
      S("بلا ترتيب", 11, 5, "house", "fetch", { fly: 7, pair: 2, jump: 1 }),
      S("ثلاث سرقات", 14, 5, "you", "thief", { fly: 9, pair: 4, swap: 3 }),
      S("بيت ممتلئ", 15, 5, "you", "fetch", { fly: 10, pair: 4 }),
      S("عين الضيف", 12, 5, "house", "thief", { fly: 8, pair: 3, swap: 2, jump: 1 }),
      S("الخزائن كلها", 15, 5, "you", "refill", { fly: 10, pair: 5, jump: 1 }),
      S("خطوات سريعة", 13, 5, "house", "fetch", { fly: 9, pair: 3, jump: 1, quick: 1 }),
      S("ليلة طويلة", 16, 5, "you", "fetch", { fly: 14, pair: 5 }),
      S("مرآة الألوان", 16, 5, "you", "refill", { fly: 11, pair: 7, jump: 1 }),
      S("لص محترف", 16, 5, "you", "thief", { fly: 11, pair: 7, swap: 4 }),
      S("الضيف الغامض", 14, 5, "house", "refill", { fly: 10, pair: 5, jump: 1, quick: 1 }),
      S("عشرون بابًا", 18, 5, "you", "fetch", { fly: 12, pair: 7 }),
      S("سيد القصر", 20, 5, "you", "refill", { fly: 14, pair: 8, jump: 1 })
    ];
  }
});

// ../../../tmp/mind-release/games/palace/rules.js
import { clamp, mix, shuffle as shuffle2 } from "../../engines/math/1.js";
import { HOUSE, W as Wd, EDGE } from "../../engines/house/1/spots.js";
import { same } from "../../engines/things/1.js";
var SEAT, OPT, rules_default;
var init_rules = __esm({
  "../../../tmp/mind-release/games/palace/rules.js"() {
    init_stages();
    SEAT = [215, 794];
    OPT = [47, 131, 215, 299, 383];
    rules_default = {
      id: "palace",
      mode: "stages",
      stages,
      create(st, api) {
        const { rnd, emit } = api;
        const spots = HOUSE.slice(0, st.rooms).flatMap((R, r) => R.spots.map((d, k) => ({ r, k, d, v: null, o: 0, q: 0, want: 0, until: 0, pop: 0, done: 0 })));
        let items, others, seat, phase, at, log, cur, order, opts, goal, found, candles, hinted, act = 0, lock = 0, cam = 0, vc = 0, to = 0, pan = null, hand = null, fly = null, dark = 0, night = 0, flies = [], steps = 0, edge = 0, enter = 0, glowS = null, ring = 0, puff = [0, 0, 0], teach = null;
        let over = 0, T = 0, dim = [];
        const roomX = (i) => (cam - i) * Wd, here = (s) => [roomX(s.r) + s.d.x, s.d.y], live = (id) => id === act;
        const HUD = { hide: () => api.word("hideN", at + 1, st.n), auto: () => api.word("watchN", at + 1, st.n), night: () => api.word("night"), ask: () => ({ fetch: api.word("bringN", at + 1, st.n), refill: api.word("backN", at + 1, st.n), thief: api.word("foundN", found, goal) })[st.ask], end: () => api.word("over") };
        const hud = () => api.hud(HUD[phase]()), open = (s, v, ms) => {
          v = v ? 1 : 0;
          if (s.want !== v) {
            s.want = v;
            emit("place", { s, v });
            api.wake();
          }
          s.until = ms ? T + ms : 0;
        }, show = (v) => {
          cur = v;
          enter = 0;
        };
        async function walk(r, id) {
          to = clamp(r, 0, st.rooms - 1);
          const t = performance.now();
          while (live(id) && (Math.abs(cam - to) > 0.02 || Math.abs(vc) > 0.1) && performance.now() - t < 4e3) {
            api.wake();
            await api.wait(30);
          }
          return live(id);
        }
        function start2() {
          const id = ++act, d = deal(st, 8, rnd);
          items = d.items;
          others = d.others;
          for (const s of spots) Object.assign(s, { v: null, o: 0, q: 0, want: 0, until: 0, pop: 0, done: 0, was: null });
          at = 0;
          log = [];
          candles = 3;
          hinted = 0;
          hand = fly = pan = glowS = null;
          opts = [];
          flies = [];
          dark = night = 0;
          lock = 0;
          over = 0;
          found = 0;
          dim = [];
          phase = st.by === "you" ? "hide" : "auto";
          to = 0;
          if (cam > st.rooms - 1) cam = st.rooms - 1;
          show(items[0]);
          hud();
          if (phase === "auto") watch(id);
          else {
            api.say(api.word("hideAll"));
            teach = api.first ? { t: 0 } : null;
          }
        }
        async function watch(id) {
          lock = 1;
          api.say(api.word("watchGuest"));
          let P = shuffle2(spots, rnd).slice(0, st.n);
          if (!st.jump) P.sort((a, b) => a.r - b.r);
          await api.wait(1100);
          const beat = st.quick ? 0.68 : 1;
          for (const s of P) {
            if (!live(id)) return;
            show(items[at]);
            hud();
            if (!await walk(s.r, id)) return;
            await api.wait(420 * beat);
            if (!live(id)) return;
            open(s, 1);
            await api.wait(230 * beat);
            if (!live(id)) return;
            const [x, y] = here(s);
            fly = { v: cur, a: SEAT, b: [x, y], t: 0, d: 0.62 * beat, s0: 84, s1: s.d.s };
            cur = null;
            while (live(id) && fly) await api.wait(30);
            if (!live(id)) return;
            s.v = s.was = items[at];
            s.pop = 1;
            emit("put");
            await api.wait(560 * beat);
            if (!live(id)) return;
            open(s, 0);
            log.push(s);
            at++;
            await api.wait(240 * beat);
          }
          if (live(id)) dusk(id);
        }
        async function dusk(id) {
          lock = 1;
          show(null);
          await api.wait(700);
          if (!live(id)) return;
          for (const s of spots) if (s.want) open(s, 0);
          if (st.fly) {
            phase = "night";
            hud();
            night = 1;
            emit("nightfall");
            await api.wait(900);
            if (!live(id)) return;
            api.say(api.word("touchFlies"));
            flies = Array.from({ length: st.fly }, (_, i) => ({ a: rnd() * 6, b: rnd() * 6, u: 0.5 + rnd() * 0.5, w: 0.45 + rnd() * 0.5, x: 60 + rnd() * 310, y: 200 + rnd() * 380, k: 0 }));
            lock = 0;
            while (live(id) && flies.some((f) => !f.k)) await api.wait(80);
            if (!live(id)) return;
            lock = 1;
            await api.wait(500);
            night = 0;
            flies = [];
            emit("dawn");
            await api.wait(900);
          } else await api.wait(300);
          if (live(id)) asking(id);
        }
        function asking(id) {
          phase = "ask";
          at = 0;
          const full = spots.filter((s) => s.v);
          order = shuffle2(full, rnd);
          if (st.ask !== "fetch" && !st.jump) order.sort((a, b) => a.r - b.r);
          if (st.jump) {
            for (let i = 1; i < order.length; i++) if (order[i].r === order[i - 1].r) {
              const j = order.findIndex((s, k) => k > i && s.r !== order[i - 1].r);
              if (j > 0) [order[i], order[j]] = [order[j], order[i]];
            }
          }
          if (st.ask === "refill") {
            for (const s of full) {
              s.was = s.v;
              s.v = null;
            }
            api.say(api.word("emptied"));
            next(id);
          } else if (st.ask === "thief") {
            const P = shuffle2(full, rnd);
            goal = st.swap * 2;
            for (let i = 0; i < goal; i += 2) {
              const [a, b] = [P[i], P[i + 1]];
              [a.v, b.v] = [b.v, a.v];
            }
            for (const s of full) s.bad = !same(s.v, s.was);
            lock = 0;
            hud();
            api.say(api.word("robbed", goal === 2 ? api.word("two") : goal + api.word("things")), 5200);
          } else {
            api.say(api.word("whereIs"));
            next(id);
          }
        }
        async function next(id) {
          if (at >= st.n) return finish(id);
          const s = order[at];
          if (st.ask === "fetch") {
            show(s.v);
            lock = 0;
            hud();
            return;
          }
          lock = 1;
          hud();
          glowS = null;
          opts = [];
          if (!await walk(s.r, id)) return;
          const twin = items.find((v) => v.k === s.was.k && !same(v, s.was)), left = shuffle2(items.filter((v) => !same(v, s.was) && v !== twin), rnd), W2 = [...twin ? [twin] : [], ...left.slice(0, 3), ...others];
          opts = shuffle2([s.was, ...W2.slice(0, 4)], rnd).map((v, i) => ({ v, i, t: -i * 0.06 }));
          glowS = s;
          ring = 0;
          open(s, 1);
          lock = 0;
        }
        function miss(s) {
          candles--;
          puff[candles] = 1;
          dim[candles] = 1;
          emit("snuff", { candles });
          api.buzz([20, 40, 20]);
          if (candles <= 0) {
            lock = 1;
            const id = act;
            phase = "end";
            setTimeout(() => {
              if (!live(id)) return;
              for (const q of spots) if (q.was) {
                q.v = q.was;
                open(q, 1);
              }
              api.lose(api.word("outTitle"), api.word("outText"));
            }, 900);
          }
        }
        async function finish(id) {
          phase = "end";
          lock = 1;
          show(null);
          opts = [];
          glowS = null;
          over = T;
          hud();
          for (const s of spots) if (s.was) {
            s.v = s.was;
            s.pop = 1;
          }
          for (const s of spots.filter((s2) => s2.r === Math.round(cam))) {
            if (!live(id)) return;
            open(s, 1);
            const [x, y] = here(s);
            emit("shine", { x, y });
            await api.wait(150);
          }
          if (live(id)) api.win(hinted ? Math.min(2, candles) : candles);
        }
        const find = (x, y) => {
          let b = null, m = 1e9;
          for (const s of spots) {
            const X = roomX(s.r) + s.d.x, dx = Math.abs(x - X), dy = Math.abs(y - s.d.y);
            if (dx > s.d.w / 2 + 8 || dy > s.d.h / 2 + 8) continue;
            const q = dx / s.d.w + dy / s.d.h;
            if (q < m) {
              m = q;
              b = s;
            }
          }
          return b;
        };
        function put(s) {
          if (s.v) {
            emit("no");
            api.say(api.word("taken"));
            back();
            return;
          }
          s.v = s.was = hand.v;
          s.pop = 1;
          hand = null;
          emit("putTap");
          api.buzz(8);
          log.push(s);
          at++;
          const id = act;
          setTimeout(() => live(id) && open(s, 0), 420);
          if (at < st.n) {
            show(items[at]);
            hud();
          } else dusk(id);
        }
        function back() {
          const h = hand;
          hand = null;
          if (!h) return;
          fly = { v: h.v, a: [h.x, h.y], b: h.home, t: 0, d: 0.3, s0: 84, s1: h.hs, end: h.end };
        }
        function judge(s) {
          if (same(hand.v, s.was)) {
            s.v = hand.v;
            s.pop = 1;
            hand = null;
            const [x, y] = here(s), id = act;
            emit("right", { at });
            api.buzz(10);
            emit("back", { x, y });
            glowS = null;
            opts = [];
            lock = 1;
            at++;
            setTimeout(async () => {
              if (!live(id)) return;
              open(s, 0);
              await api.wait(260);
              if (live(id)) next(id);
            }, 620);
          } else {
            const i = opts.findIndex((o) => o.v === hand.v);
            back();
            if (i >= 0) opts[i].bad = 1;
            miss(s);
          }
        }
        async function reach(s) {
          const id = act;
          if (s.done) {
            open(s, 1, 700);
            api.say(api.word("gone"));
            return;
          }
          lock = 1;
          open(s, 1);
          await api.wait(430);
          if (!live(id)) return;
          const [x, y] = here(s);
          if (s.v && same(s.v, cur)) {
            emit("right", { at });
            api.buzz(10);
            emit("found", { x, y });
            fly = { v: s.v, a: [x, y], b: SEAT, t: -0.25, d: 0.55, s0: s.d.s, s1: 84, end: () => {
              const id2 = act;
              at++;
              s.done = 1;
              setTimeout(() => {
                if (live(id2)) {
                  open(s, 0);
                  next(id2);
                }
              }, 260);
            } };
            s.v = null;
          } else {
            miss(s);
            if (!s.v) api.say(api.word("empty"));
            if (phase === "end") return;
            await api.wait(950);
            if (!live(id)) return;
            open(s, 0);
            lock = 0;
          }
        }
        function accuse() {
          const s = hand.spot;
          if (s.bad) {
            s.bad = 0;
            s.done = 1;
            s.v = null;
            found++;
            emit("chime", { found });
            api.buzz(10);
            emit("caught", { hand });
            hand = null;
            open(s, 0);
            hud();
            if (found >= goal) {
              const id = act;
              lock = 1;
              setTimeout(() => live(id) && finish(id), 700);
            }
          } else {
            back();
            miss(s);
            open(s, 1, 900);
          }
        }
        start2();
        let busy;
        return {
          /* what the look may see */
          get cam() {
            return cam;
          },
          get vc() {
            return vc;
          },
          roomX,
          st,
          spots,
          get lock() {
            return lock;
          },
          get dark() {
            return dark;
          },
          get phase() {
            return phase;
          },
          here,
          get glowS() {
            return glowS;
          },
          get ring() {
            return ring;
          },
          get flies() {
            return flies;
          },
          get opts() {
            return opts;
          },
          get cur() {
            return cur;
          },
          get hand() {
            return hand;
          },
          get enter() {
            return enter;
          },
          get candles() {
            return candles;
          },
          get fly() {
            return fly;
          },
          get teach() {
            return teach;
          },
          get busy() {
            return busy;
          },
          idle: true,
          close() {
            act++;
          },
          start: start2,
          probe() {
            return { phase, at, lock, cam, to, candles, found, goal, flies: flies.filter((f) => !f.k).map((f) => [f.X, f.Y]), cur, target: st.ask === "fetch" && phase === "ask" && !lock ? (([x, y]) => ({ r: order[at].r, x: order[at].d.x, y: order[at].d.y }))([0, 0]) : null, want: glowS && { r: glowS.r, x: glowS.d.x, y: glowS.d.y, i: opts.findIndex((o) => same(o.v, glowS.was)) }, bad: spots.filter((s) => s.bad).map((s) => ({ r: s.r, x: s.d.x, y: s.d.y })), free: spots.filter((s) => !s.v).map((s) => ({ r: s.r, x: s.d.x, y: s.d.y })), SEAT, OPT };
          },
          undo() {
            if (phase !== "hide" || lock || !log.length || hand) return emit("no");
            const s = log.pop();
            at--;
            open(s, 1, 500);
            s.v = s.was = null;
            show(items[at]);
            hud();
          },
          async hint() {
            if (lock || phase !== "ask") return api.say(phase === "hide" ? api.word("hintLater") : api.word("waitDawn"));
            hinted = 1;
            const id = act;
            if (st.ask === "refill") {
              const bad = opts.filter((o) => !same(o.v, glowS.was) && !o.out);
              for (const o of bad.slice(0, 2)) o.out = 1;
              api.say(api.word("cutTwo"));
              return;
            }
            const s = st.ask === "fetch" ? order[at] : spots.find((q) => q.bad);
            api.say(api.word("lookIn", HOUSE[s.r].n));
            lock = 1;
            if (await walk(s.r, id)) lock = 0;
          },
          down(x, y) {
            teach = null;
            api.first = 0;
            if (phase === "night") {
              let b = null, m = 46;
              for (const f of flies) if (!f.k) {
                const d = Math.hypot(f.X - x, f.Y - y);
                if (d < m) {
                  m = d;
                  b = f;
                }
              }
              if (b) {
                b.k = 1;
                const n = flies.filter((f) => f.k).length;
                emit("fly", { n, b });
              }
              return;
            }
            if (lock || phase === "end") return;
            const take = (v, X, Y, o) => {
              hand = { v, x: X, y: Y, tx: x, ty: y - 30, vx: 0, vy: 0, r: 0, home: [X, Y], hs: 84, drag: 1, ...o };
              emit("take");
              api.buzz(5);
            };
            if (phase === "hide" && cur && Math.hypot(x - SEAT[0], y - SEAT[1]) < 66 && !fly) {
              const v = cur;
              cur = null;
              take(v, ...SEAT, { end: () => {
                cur = v;
                enter = 1;
              } });
              return;
            }
            if (st.ask === "refill" && phase === "ask" && y > EDGE) {
              const o = opts.find((o2) => !o2.out && Math.abs(x - OPT[o2.i]) < 41 && Math.abs(y - SEAT[1]) < 52);
              if (o) {
                o.held = 1;
                take(o.v, OPT[o.i], SEAT[1], { hs: 68, end: () => {
                  o.held = 0;
                } });
                return;
              }
            }
            if (st.ask === "thief" && phase === "ask") {
              for (const s of spots) if (s.v && s.o > 0.5) {
                const [X, Y] = here(s);
                if (Math.hypot(x - X, y - Y) < 46) {
                  const v = s.v;
                  s.v = null;
                  s.until = 0;
                  take(v, X, Y, { spot: s, hs: s.d.s, end: () => {
                    s.v = v;
                  } });
                  return;
                }
              }
            }
            if (y < EDGE) pan = { x, y, c: cam, t: T, m: 0, lx: x, v: 0 };
          },
          move(x, y) {
            if (hand) {
              hand.tx = x;
              hand.ty = y - 30;
            } else if (pan) {
              const d = x - pan.x;
              pan.m = Math.max(pan.m, Math.abs(d), Math.abs(y - pan.y));
              if (pan.m > 9) {
                let c = pan.c + d / Wd;
                const hi = st.rooms - 1;
                if (c < 0) c *= 0.3;
                if (c > hi) c = hi + (c - hi) * 0.3;
                pan.v = mix(pan.v, (c - cam) / 0.016, 0.4);
                cam = c;
              }
            }
          },
          up(x, y, cancel) {
            if (hand) {
              const h = hand;
              h.drag = 0;
              if (phase === "hide") {
                const s2 = h.over;
                s2 && !cancel ? put(s2) : back();
              } else if (st.ask === "refill") {
                h.over === glowS && glowS && !cancel ? judge(glowS) : back();
              } else if (st.ask === "thief") {
                h.y > EDGE - 40 && !cancel ? accuse() : (back(), open(h.spot, 1, 1600));
              }
              return;
            }
            if (!pan) return;
            const p = pan;
            pan = null;
            if (p.m > 9) {
              const v = clamp(p.v, -4, 4), base = Math.round(p.c);
              to = clamp(Math.abs(v) > 0.7 ? base + Math.sign(v) : Math.round(cam), 0, st.rooms - 1);
              vc = v;
              return;
            }
            if (cancel || lock) return;
            if (Math.abs(y - 662) < 40 && (x < 58 || x > Wd - 58)) {
              const n = Math.round(cam) + (x < 58 ? 1 : -1);
              if (n >= 0 && n < st.rooms) {
                to = n;
                emit("tap");
                return;
              }
            }
            const s = find(x, y);
            if (!s) return;
            if (phase === "hide") {
              open(s, 1, 1100);
              return;
            }
            if (st.ask === "fetch") reach(s);
            else if (st.ask === "thief") {
              if (s.done) {
                open(s, 1, 700);
                return;
              }
              for (const q of spots) if (q !== s && q.want) open(q, 0);
              open(s, 1, 3200);
            }
          },
          step(dt, paused, now) {
            T = now;
            busy = !!(hand || fly || pan);
            const calm = api.calm;
            const t = now / 1e3;
            if (!pan) {
              const d = to - cam;
              if (calm) {
                cam = to;
                vc = 0;
              } else if (Math.abs(d) > 8e-4 || Math.abs(vc) > 4e-3) {
                vc += (d * 30 - vc * 9.4) * dt;
                vc = clamp(vc, -2.6, 2.6);
                cam += vc * dt;
                busy = true;
              } else {
                cam = to;
                vc = 0;
              }
            }
            steps += Math.abs(pan ? pan.v * 0.016 : vc * dt);
            if (steps > 0.3) {
              steps = 0;
              emit("step");
            }
            if (hand?.drag) {
              const L = hand.tx < 40, Rr = hand.tx > Wd - 40;
              if (L || Rr) {
                edge += dt;
                busy = true;
                if (edge > 0.34) {
                  edge = -0.55;
                  const k = clamp(Math.round(to) + (L ? 1 : -1), 0, st.rooms - 1);
                  if (k !== to) to = k;
                }
              } else edge = 0;
            }
            if (hand) {
              const h = hand, k = calm ? 1 : Math.min(1, dt * 17), ox = h.x;
              h.x += (h.tx - h.x) * k;
              h.y += (h.ty - h.y) * k;
              const vx = (h.x - ox) / (dt || 0.016);
              h.r += (clamp(-vx * 11e-4, -0.5, 0.5) - h.r) * Math.min(1, dt * 9);
              let o = null, m = 74;
              if (h.drag && (phase === "hide" || st.ask === "refill")) for (const s of phase === "hide" ? spots : glowS ? [glowS] : []) {
                const [X, Y] = here(s), d = Math.hypot((h.x - X) * 0.9, (h.y - Y) * 0.8);
                if (d < m) {
                  m = d;
                  o = s;
                }
              }
              if (o !== h.over) {
                if (h.over && h.over !== glowS) open(h.over, 0);
                h.over = o;
                if (o) open(o, 1);
              }
            }
            if (fly) {
              fly.t += dt / fly.d;
              if (fly.t >= 1) {
                const f = fly;
                fly = null;
                f.end?.();
              }
            }
            enter = Math.min(1, enter + dt * 3.2);
            if (enter < 1) busy = true;
            dark += ((night ? 1 : 0) - dark) * Math.min(1, dt * 2.6);
            if (Math.abs(dark - night) > 0.01) busy = true;
            for (const s of spots) {
              if (s.until && now > s.until) open(s, 0);
              if (calm) s.o = s.want;
              else if (Math.abs(s.want - s.o) > 2e-3 || Math.abs(s.q) > 0.01) {
                s.q += ((s.want - s.o) * 170 - s.q * (s.want ? 17 : 24)) * dt;
                s.o = Math.max(0, s.o + s.q * dt);
                if (s.o === 0) s.q = 0;
                busy = true;
              }
              if (s.pop > 0) {
                s.pop = Math.max(0, s.pop - dt * 2.4);
                busy = true;
              }
            }
            if (glowS) {
              ring += dt;
              busy = true;
            }
            if (dark > 0.01) {
              for (const f of flies) {
                if (f.k) continue;
                f.X = clamp(f.x + Math.sin(t * f.u * 1.5 + f.a) * 92 + Math.sin(t * f.w * 2.7 + f.b) * 34, 26, 404);
                f.Y = clamp(f.y + Math.cos(t * f.w * 1.7 + f.b) * 74 + Math.sin(t * f.u * 3.1) * 22, 150, 690);
              }
              if (flies.length) busy = true;
            }
            if (st.ask === "refill" && phase === "ask") {
              for (const o of opts) {
                o.t = Math.min(1, o.t + dt * 3.4);
                if (o.t < 1) busy = true;
                if (o.bad) {
                  o.bad = Math.max(0, o.bad - dt * 2.4);
                  if (o.bad) busy = true;
                }
                if (o.held || o.out || o.t < 0) continue;
              }
            }
            if (hand) {
              const o = hand.over ? 0.86 : 1;
              hand.z = mix(hand.z ?? 0.9, o, Math.min(1, dt * 12));
            }
            if (teach && phase === "hide") {
              teach.t += dt;
              busy = true;
            }
          }
        };
      }
    };
  }
});

// ../../../tmp/mind-release/games/palace/look-modern.js
var look_modern_exports = {};
__export(look_modern_exports, {
  cover: () => cover,
  default: () => look_modern_default,
  mini: () => mini
});
import { out, clamp as clamp2, ease, mix as mix2 } from "../../engines/math/1.js";
import { W as Wd2, EDGE as EDGE2 } from "../../engines/house/1/spots.js";
import { ROOMS, bake, light } from "../../engines/house/1/rooms.js";
import { view, star } from "../../engines/paint/1/core.js";
import { lifted } from "../../engines/paint/1/play.js";
import { glow, sheet, wood, paper, shade, disc, wash, INK, rr, line, knob } from "../../engines/paint/1/kit.js";
import { thing } from "../../engines/paint/1/things.js";
import { VW } from "../../engines/paint/1/core.js";
function mini(g, st, at, night) {
  const ink = night ? "#d8c193" : "#6b4a30", on = night ? "#f0bf60" : "#e2a53a", off = night ? "#27414e" : "#dccaa2";
  g.lineJoin = g.lineCap = "round";
  g.strokeStyle = ink;
  g.lineWidth = 3;
  g.beginPath();
  g.moveTo(8, 46);
  g.lineTo(70, 10);
  g.lineTo(132, 46);
  g.closePath();
  g.fillStyle = night ? "#a5563c" : "#c4604a";
  g.fill();
  g.stroke();
  g.fillStyle = night ? "#1c3542" : "#f3e5c4";
  g.fillRect(16, 46, 108, 50);
  g.strokeRect(16, 46, 108, 50);
  for (let i = 0; i < 5; i++) {
    const x = 100 - i * 20.5;
    g.fillStyle = i < st.rooms ? on : off;
    g.beginPath();
    g.roundRect(x, 60, 16, 24, 3);
    g.fill();
    g.lineWidth = 2;
    g.stroke();
  }
}
function cover(c, n) {
  const g = c.getContext("2d"), k = c.width / Wd2;
  g.scale(k, k);
  g.translate(0, -196);
  const i = 1;
  g.drawImage(pic(i), 0, -300, Wd2, EDGE2 + 300);
  for (const s of ROOMS[i].spots) s.draw(g, s.id === "curtain" ? 1 : 0, null, 1);
  g.globalCompositeOperation = "multiply";
  g.drawImage(lamp(i, n), 0, -300, Wd2, EDGE2 + 300);
  g.globalCompositeOperation = "source-over";
}
var rooms, lights, pic, lamp, ledge, ledgeW, look_modern_default;
var init_look_modern = __esm({
  "../../../tmp/mind-release/games/palace/look-modern.js"() {
    init_rules();
    rooms = /* @__PURE__ */ new Map();
    lights = /* @__PURE__ */ new Map();
    pic = (i) => {
      let c = rooms.get(i);
      if (!c) rooms.set(i, c = bake(i, Math.min(2.6, Math.max(1.6, view.k * view.s))));
      return c;
    };
    lamp = (i, n) => {
      const k = i + (n ? "n" : "d");
      let c = lights.get(k);
      if (!c) lights.set(k, c = light(i, n));
      return c;
    };
    ledge = null;
    ledgeW = 0;
    look_modern_default = (api, W) => {
      const { bits } = api;
      const head = () => [(Math.max(10, (innerWidth - 430) / 2 + 14) + 50 - view.x) / view.s, 52 + 22 / view.s];
      return {
        on: {
          snuff({ candles }) {
            bits.add(head()[0] + 18 + candles * 21, head()[1] - 14, 9, { dir: -1.57, arc: 0.7, v: 46, r: 3.4, grow: 1.8, life: 1.2, o: 0.4, col: ["#e8e2d6", "#c9c2b6"] });
          },
          shine({ x, y }) {
            bits.add(x, y, 14, { v: 110, r: 3, star: 1, life: 1, col: ["#ffe28a", "#fff", "#f0b23a"] });
          },
          back({ x, y }) {
            bits.add(x, y, 12, { v: 90, r: 2.6, star: 1, life: 0.8, col: ["#ffe28a", "#fff"] });
          },
          found({ x, y }) {
            bits.add(x, y, 14, { v: 100, r: 2.8, star: 1, life: 0.8, col: ["#ffe28a", "#fff"] });
          },
          caught({ hand }) {
            bits.add(hand.x, hand.y, 14, { v: 100, r: 2.8, star: 1, life: 0.8, col: ["#ffe28a", "#fff"] });
          },
          fly({ b }) {
            bits.add(b.X, b.Y, 12, { v: 80, r: 2.4, star: 1, life: 0.8, col: ["#fff6b0", "#d8ff9a"] });
          }
        },
        draw(g, _, now, dt) {
          const calm = api.calm;
          const n = api.night;
          const t = now / 1e3;
          const bob = calm ? 0 : Math.sin(W.cam * 21) * Math.min(3, Math.abs(W.vc) * 1.7);
          g.save();
          g.translate(0, bob);
          const A = Math.floor(W.cam - view.R / Wd2);
          const Z = Math.ceil(W.cam - view.L / Wd2);
          for (let i = A - 1; i <= Z + 1; i++) {
            const x = W.roomX(i);
            if (x > view.R + 2 || x + Wd2 < view.L - 2) continue;
            if (i < 0 || i >= W.st.rooms) {
              g.fillStyle = "#2a1a13";
              g.fillRect(x - 1, view.T - 10, Wd2 + 2, EDGE2 - view.T + 20);
              g.fillStyle = "rgba(120,76,48,.35)";
              for (let k = 0; k < 10; k++) g.fillRect(x + k * 43, view.T - 10, 2, EDGE2 - view.T + 20);
              continue;
            }
            g.save();
            g.beginPath();
            g.rect(x, view.T - 20, Wd2, EDGE2 - view.T + 40);
            g.clip();
            g.drawImage(pic(i), x, -300, Wd2 + 0.6, EDGE2 + 300);
            g.translate(x, 0);
            for (const s of W.spots) if (s.r === i) {
              const at = ROOMS[i].spots[s.k];
              at.idle?.(g, calm ? 1 : t);
              const p = 1 + Math.sin(s.pop * Math.PI) * 0.22;
              at.draw(g, Math.min(1.12, s.o), s.v ? (a, b, z, r = 0) => thing(g, s.v, a, b, z * p, r) : null, calm ? 1 : t);
            }
            if (i === 2 && !calm) for (let k = 0; k < 4; k++) {
              const q = (t * 0.32 + k / 4) % 1;
              g.fillStyle = `rgba(255,255,255,${0.3 * Math.sin(q * Math.PI)})`;
              g.beginPath();
              g.arc(138 + Math.sin(q * 5 + k) * 6 + q * 8, 386 - q * 62, 4 + q * 9, 0, 7);
              g.fill();
            }
            g.globalCompositeOperation = "multiply";
            g.drawImage(lamp(i, n), 0, -300, Wd2 + 0.6, EDGE2 + 300);
            g.globalCompositeOperation = "lighter";
            if (n) for (const [a, b] of ROOMS[i].lamps) glow(g, a, b, 64 + (calm ? 0 : Math.sin(t * 6 + a) * 2), "#ffb562", 0.34);
            else {
              const [a, b] = ROOMS[i].sun;
              const q = g.createLinearGradient(0, b - 60, 0, 726);
              q.addColorStop(0, "rgba(255,240,196,0)");
              q.addColorStop(0.3, "rgba(255,240,196,.1)");
              q.addColorStop(1, "rgba(255,240,196,.02)");
              g.fillStyle = q;
              for (const k of [-34, 26]) {
                g.beginPath();
                g.moveTo(a + k, b - 60);
                g.lineTo(a + k + 44, b - 60);
                g.lineTo(a + k + 190, 726);
                g.lineTo(a + k + 70, 726);
                g.closePath();
                g.fill();
              }
            }
            g.globalCompositeOperation = "source-over";
            g.restore();
          }
          if (!W.lock && !W.dark && W.phase !== "end") for (const s of W.spots) {
            const [X, Y] = W.here(s);
            if (X < -20 || X > VW + 20 || s.o > 0.1) continue;
            if (W.phase === "hide" ? s.v : W.st.ask === "refill" || s.done) continue;
            const p = calm ? 0.8 : 0.55 + Math.sin(t * 2.4 + s.d.x) * 0.3;
            g.save();
            g.translate(X + s.d.w * 0.5 - 10, Y - s.d.h * 0.5 + 10);
            g.globalAlpha = p;
            g.fillStyle = "#3a281e";
            star(g, 9.5);
            g.fill();
            g.fillStyle = "#ffe9a8";
            star(g, 7.2);
            g.fill();
            g.restore();
          }
          if (W.glowS) {
            const [X, Y] = W.here(W.glowS);
            const q = W.ring % 1.4 / 1.4;
            g.strokeStyle = `rgba(255,226,130,${1 - q})`;
            g.lineWidth = 5;
            g.beginPath();
            g.ellipse(X, Y, W.glowS.d.w * (0.42 + q * 0.22), W.glowS.d.h * (0.42 + q * 0.22), 0, 0, 7);
            g.stroke();
          }
          g.restore();
          if (W.dark > 0.01) {
            g.fillStyle = `rgba(8,12,34,${0.82 * W.dark})`;
            g.fillRect(view.L, view.T, view.R - view.L, view.B - view.T);
            g.globalCompositeOperation = "lighter";
            for (const f of W.flies) {
              if (f.k) continue;
              const b = calm ? 1 : 0.55 + 0.45 * Math.sin(t * 5 + f.a * 9);
              glow(g, f.X, f.Y, 34, "#e6ff8a", 0.5 * b * W.dark);
              glow(g, f.X, f.Y, 9, "#fffbd0", W.dark);
            }
            g.globalCompositeOperation = "source-over";
          }
          const w2 = Math.ceil(view.R - view.L) + 8;
          if (!ledge || ledgeW !== w2) {
            ledgeW = w2;
            ledge = sheet(w2, 330, Math.min(2.4, view.k * view.s), (g2) => {
              g2.translate(-view.L + 4, 0);
              wood(g2, view.L - 6, 8, w2 + 4, 330, "#7d4c2e", { up: false, r: 0, n: 260 });
              const l = g2.createLinearGradient(0, 8, 0, 150);
              l.addColorStop(0, "rgba(255,226,170,.22)");
              l.addColorStop(1, "rgba(20,8,4,.42)");
              g2.fillStyle = l;
              g2.fillRect(view.L - 6, 8, w2 + 4, 330);
              wood(g2, view.L - 6, 0, w2 + 4, 13, "#a8693c", { up: false, r: 0 });
              paper(g2, view.L - 6, 0, w2 + 4, 330, 0.5);
            });
          }
          g.drawImage(ledge, view.L - 4, EDGE2 - 2, w2, 330);
          g.fillStyle = "rgba(20,8,4,.35)";
          g.fillRect(view.L, EDGE2 - 8, view.R - view.L, 6);
          if (n || W.dark > 0.01) {
            g.fillStyle = `rgba(12,14,38,${(n ? 0.34 : 0) + 0.4 * W.dark * (n ? 0.5 : 1)})`;
            g.fillRect(view.L, EDGE2 - 2, view.R - view.L, view.B - EDGE2 + 4);
          }
          if (W.st.ask === "refill" && W.phase === "ask") {
            for (const o of W.opts) {
              const x = OPT[o.i];
              const y = SEAT[1];
              shade(g, x, y + 32, 36, 9, 0.55);
              disc(g, x, y + 29, 37, 12, "#d9a441", 2.2);
              disc(g, x, y + 27, 31, 8.5, "#f0cd7e", 1.2);
              if (o.held || o.out || o.t < 0) continue;
              const e = calm ? 1 : out(o.t);
              const sh = o.bad ? Math.sin(now / 24) * 4 * o.bad : 0;
              thing(g, o.v, x + sh, y - 6 - (1 - e) * 46, 66, 0, clamp2(o.t * 2, 0, 1));
            }
          } else {
            if (W.phase !== "night" && W.phase !== "end" || W.cur) {
              const [x, y] = SEAT, th = W.st.ask === "thief" && W.phase === "ask";
              if (!th) {
                shade(g, x, y + 44, 78, 12, 0.55);
                const P = new Path2D("M-66-20C-30-34 30-34 66-20 76 0 74 20 66 34 30 46-30 46-66 34-74 20-76 0-66-20Z");
                g.save();
                g.translate(x, y + 14);
                g.fillStyle = wash(g, "#a8362f", -66, -30, 132, 70);
                g.fill(P);
                g.strokeStyle = INK;
                g.lineWidth = 2.5;
                g.stroke(P);
                g.scale(0.84, 0.78);
                g.strokeStyle = "#ecc572";
                g.lineWidth = 2;
                g.setLineDash([5, 4]);
                g.stroke(P);
                g.setLineDash([]);
                g.restore();
                for (const a of [-68, 68]) {
                  disc(g, x + a, y + 48, 6, 6, "#e2b45a", 1.6);
                }
              }
              if (th) {
                const o = W.hand?.spot ? 1 : 0.55;
                rr(g, 105, y - 40, 220, 78, 14);
                g.fillStyle = `rgba(30,14,8,${0.35 + o * 0.2})`;
                g.fill();
                g.setLineDash([9, 7]);
                line(g, 2.4, `rgba(240,205,126,${o})`);
                g.setLineDash([]);
                g.font = "700 16px T,sans-serif";
                g.textAlign = "center";
                g.textBaseline = "middle";
                g.fillStyle = "#f7e6c0";
                g.fillText(api.word("dropHere"), x, y);
              }
              if (W.cur) {
                const e = calm ? 1 : out(W.enter), b = W.st.ask === "fetch" && W.phase === "ask" ? 0 : calm ? 0 : Math.sin(t * 2) * 1.6;
                if (W.st.ask === "fetch" && W.phase === "ask") {
                  g.save();
                  g.translate(x, y - 6 + (1 - e) * 40);
                  g.rotate(-0.03);
                  rr(g, -50, -52, 100, 102, 5);
                  g.fillStyle = "#fbf2dc";
                  g.fill();
                  line(g, 2.2);
                  knob(g, 0, -48, 5, "#c4472f");
                  g.restore();
                }
                thing(g, W.cur, x, y - 4 + b - (W.st.ask === "fetch" && W.phase === "ask" ? -(1 - e) * 40 : (1 - e) * 60), W.st.ask === "fetch" && W.phase === "ask" ? 80 : 88, 0, e);
              }
            }
          }
          if (!W.dark && W.phase !== "end" && W.st.rooms > 1) for (const [x, d] of [[27, 1], [VW - 27, -1]]) {
            const k = Math.round(W.cam) + d;
            if (k < 0 || k >= W.st.rooms) continue;
            g.globalAlpha = 0.82;
            g.beginPath();
            g.arc(x, 662, 19, 0, 7);
            g.fillStyle = "rgba(22,48,58,.8)";
            g.fill();
            g.beginPath();
            g.moveTo(x + d * 4, 654);
            g.lineTo(x - d * 5, 662);
            g.lineTo(x + d * 4, 670);
            line(g, 4, "#ffffff");
            g.globalAlpha = 1;
          }
          {
            const [hx, hy] = head();
            g.save();
            g.translate(hx - 78, hy - 74);
            rr(g, 78, 52, 78, 44, 22);
            g.fillStyle = "rgba(18,48,56,.72)";
            g.fill();
            for (let i = 0; i < 3; i++) {
              const x = 96 + i * 21, lit = i < W.candles;
              g.fillStyle = lit ? "#fbf0d2" : "#8f8878";
              rr(g, x - 4, 72, 8, 17, 2);
              g.fill();
              g.strokeStyle = "rgba(30,16,10,.8)";
              g.lineWidth = 1.4;
              g.stroke();
              g.beginPath();
              g.moveTo(x, 72);
              g.lineTo(x, 68);
              g.stroke();
              if (lit) {
                const f = calm ? 0 : Math.sin(t * 9 + i * 2) * 0.9;
                g.globalCompositeOperation = "lighter";
                glow(g, x, 64, 15, "#ffb648", 0.6);
                g.globalCompositeOperation = "source-over";
                g.beginPath();
                g.moveTo(x + f * 0.6, 56 - f);
                g.quadraticCurveTo(x + 5, 64, x, 69);
                g.quadraticCurveTo(x - 5, 64, x + f * 0.6, 56 - f);
                g.fillStyle = "#ffcf5c";
                g.fill();
              }
            }
            g.restore();
          }
          if (W.st.rooms > 1 && W.dark < 0.5) {
            const w = W.st.rooms * 24 + 12, x0 = 215 - w / 2;
            g.save();
            g.translate(0, 44 / view.s - 44);
            rr(g, x0, 104, w, 22, 11);
            g.fillStyle = "rgba(18,48,56,.66)";
            g.fill();
            for (let i = 0; i < W.st.rooms; i++) {
              const x = 215 + ((W.st.rooms - 1) / 2 - i) * 24, on = Math.max(0, 1 - Math.abs(W.cam - i));
              rr(g, x - 8, 109, 16, 12, 3);
              g.fillStyle = `rgba(255,${206 + 20 * on | 0},120,${0.24 + 0.76 * on})`;
              g.fill();
              const k = W.phase === "hide" ? W.spots.filter((s) => s.r === i && s.v).length : 0;
              for (let j = 0; j < k; j++) {
                g.fillStyle = "#7a2a1c";
                g.beginPath();
                g.arc(x - 4.5 + j % 2 * 9, 112.5 + (j >> 1) * 5, 1.5, 0, 7);
                g.fill();
              }
            }
            g.restore();
          }
          if (W.fly) {
            const q = clamp2(W.fly.t, 0, 1), e = ease(q), x = mix2(W.fly.a[0], W.fly.b[0], e), y = mix2(W.fly.a[1], W.fly.b[1], e) - Math.sin(q * Math.PI) * 54;
            thing(g, W.fly.v, x, y, mix2(W.fly.s0, W.fly.s1, e), Math.sin(q * Math.PI) * 0.3);
          }
          if (W.hand) {
            lifted(g, W.hand, () => thing(g, W.hand.v, W.hand.x, W.hand.y, 92 * W.hand.z, W.hand.r));
          }
          const more = bits.draw(g, dt);
          if (W.teach && W.phase === "hide") {
            const s = W.spots[2];
            const q = W.teach.t % 2.6 / 2.6;
            const e = ease((q - 0.2) / 0.5);
            const x = mix2(SEAT[0], W.roomX(0) + s.d.x, e);
            const y = mix2(SEAT[1], s.d.y, e);
            const a = Math.min(1, q * 6, (1 - q) * 6);
            g.globalAlpha = a * 0.9;
            g.beginPath();
            g.arc(x, y, q > 0.15 && q < 0.8 ? 15 : 19, 0, 7);
            g.fillStyle = "#fff8e6";
            g.fill();
            line(g, 3.6, "#e39a1f");
            g.globalAlpha = 1;
          }
          return W.busy || more;
        }
      };
    };
  }
});

// ../../../tmp/mind-release/games/palace/main.js
init_rules();
import { start } from "../../engines/round/1/round.js";

// ../../../tmp/mind-release/games/palace/text.js
var text_default = {
  help: ["اسحب الغرض من الوسادة إلى أي مخبأ في البيت. المخبأ ينفتح حين تقترب منه.", "اسحب الشاشة يمينًا ويسارًا لتمشي بين الغرف.", "في الليل المس اليراعات كلها حتى يطلع الصبح.", "ثم استرجع الأغراض: هات المطلوب، أو أعد كل غرض إلى مكانه، أو أخرج ما بدّله اللص.", "كل خطأ يطفئ شمعة، ومعك ثلاث.", "سر اللعبة: اربط الغرض بمكانه بصورة غريبة. سمكة تسبح في الثلاجة تبقى في رأسك أكثر من سمكة في الثلاجة."],
  chapters: ["المفاتيح الأولى", "البيت يكبر", "سادة الذاكرة"],
  about: (st) => `${st.n} غرضًا · ${{ fetch: "هات", refill: "أعد", thief: "اللص" }[st.ask]}`.replace(/^(\d) غرضًا/, "$1 أغراض").replace(/^10 غرضًا/, "10 أغراض"),
  gold: "ذاكرة من ذهب",
  dropHere: "اسحب المسروق إلى هنا",
  hideN: (n, n2) => `خبّئ ${n} من ${n2}`,
  watchN: (n, n2) => `راقب ${n} من ${n2}`,
  night: "الليل",
  bringN: (n, n2) => `هات ${n} من ${n2}`,
  backN: (n, n2) => `أعد ${n} من ${n2}`,
  foundN: (found, goal) => `وجدت ${found} من ${goal}`,
  over: "انتهت",
  hideAll: "خبّئ كل غرض في مكان تتذكره",
  watchGuest: "راقب أين تُخبّأ الأغراض",
  touchFlies: "المس اليراعات كلها",
  emptied: "أفرغ أحدهم البيت، أعد كل غرض إلى مكانه",
  robbed: (n) => `مرّ لص وبدّل ${n}. افتح المخابئ وأخرج ما ليس في مكانه`,
  two: "غرضين",
  things: " أغراض",
  whereIs: "المس المكان الذي فيه هذا الغرض",
  outTitle: "انطفأت الشموع",
  outText: "المخابئ مفتوحة الآن لترى أين كانت. في المحاولة القادمة تتغير الأغراض.",
  taken: "هذا المكان مشغول",
  gone: "أخذت ما كان هنا",
  empty: "هذا المكان فارغ",
  hintLater: "التلميح يعمل وقت الاسترجاع",
  waitDawn: "انتظر الصباح",
  cutTwo: "أزلت خيارين. أعلى نتيجة الآن نجمتان",
  lookIn: (n) => `ابحث في ${n}. أعلى نتيجة الآن نجمتان`
};

// ../../../tmp/mind-release/games/palace/sound.js
var NOISE = {
  door: (s, o) => {
    s.air(o ? 700 : 1200, o ? 1500 : 600, 0.16, 0, 0.1, 5);
    s.tone(o ? 190 : 240, o ? 262 : 170, 0.15, 0, "sawtooth", 0.018);
    if (!o) s.wood(0.8);
    else s.tone(520, 380, 0.04, 0, "triangle", 0.12);
  },
  cloth: (s, o) => {
    s.air(o ? 900 : 1500, o ? 2100 : 700, 0.26, 0, 0.2, 0.6);
  },
  soft: (s, o) => {
    s.air(420, 200, 0.16, 0, 0.26, 0.6);
    if (!o) s.tone(110, 70, 0.12, 0, "sine", 0.22);
  },
  metal: (s, o) => {
    s.tone(o ? 1240 : 980, o ? 1220 : 960, 0.5, 0, "sine", 0.07);
    s.tone(o ? 2310 : 1880, 1860, 0.3, 0, "sine", 0.03);
    if (!o) {
      s.tone(150, 92, 0.1, 0, "triangle", 0.3);
      s.air(2400, 1200, 0.05, 0, 0.16);
    }
  },
  slide: (s, o) => {
    s.air(o ? 500 : 900, o ? 1e3 : 420, 0.2, 0, 0.22, 0.9);
    s.wood(o ? 0.4 : 0.9);
  },
  clay: (s, o) => {
    s.tone(o ? 640 : 520, o ? 600 : 430, 0.16, 0, "triangle", 0.14);
    s.air(2200, 1200, 0.06, 0, 0.16);
  },
  lid: (s, o) => {
    s.air(800, 1300, 0.12, 0, 0.12, 3);
    s.wood(o ? 0.5 : 1);
  },
  book: (s) => {
    s.wood(0.6);
    s.air(1800, 900, 0.12, 0.03, 0.14);
  },
  fridge: (s, o) => {
    s.air(o ? 300 : 700, o ? 900 : 240, 0.18, 0, 0.26, 0.7);
    s.tone(o ? 130 : 150, 84, 0.12, 0, "triangle", 0.3);
  }
};
var sound_default = {
  step(snd) {
    snd.tone(92, 58, 0.1, 0, "sine", 0.2);
    snd.air(420, 180, 0.06, 0, 0.1);
  },
  place(snd, { s, v }) {
    NOISE[s.d.snd](snd, v);
  },
  put(snd) {
    snd.tone(700, 520, 0.08, 0, "triangle", 0.14);
  },
  nightfall(snd) {
    snd.tone(196, 174, 0.5, 0, "sine", 0.13);
    snd.tone(196, 165, 0.7, 0.62, "sine", 0.13);
  },
  dawn(snd) {
    snd.tone(392, 392, 0.5, 0.1, "sine", 0.1);
    snd.tone(523, 523, 0.7, 0.35, "sine", 0.1);
  },
  snuff(snd) {
    snd.no();
    snd.air(900, 240, 0.3, 0.1, 0.16);
  },
  no(snd) {
    snd.no();
  },
  putTap(snd) {
    snd.tone(700, 520, 0.08, 0, "triangle", 0.16);
    snd.tap();
  },
  right(snd, { at }) {
    snd.chime(at);
  },
  chime(snd, { found }) {
    snd.chime(found);
  },
  fly(snd, { n }) {
    snd.tone(880 + n * 60, 1320 + n * 60, 0.16, 0, "sine", 0.13);
  },
  take(snd) {
    snd.tone(420, 560, 0.06, 0, "triangle", 0.14);
  },
  tap(snd) {
    snd.tap();
  }
};

// ../../../tmp/mind-release/games/palace/main.js
start({ rules: rules_default, text: text_default, sound: sound_default, looks: { modern: () => Promise.resolve().then(() => (init_look_modern(), look_modern_exports)) } });
