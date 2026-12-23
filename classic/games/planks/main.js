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

// ../../../tmp/mind-release/games/planks/look-modern.js
var look_modern_exports = {};
__export(look_modern_exports, {
  default: () => look_modern_default,
  mini: () => mini
});
import { rng as rng2 } from "../../engines/math/1.js";
import { put, lifted, place, pic } from "../../engines/paint/1/play.js";
import { wood, tone, knob, shade, box, disc, line, INK, rr } from "../../engines/paint/1/kit.js";
import { sea, desk } from "../../engines/paint/1/scene.js";
function sea2(g, x, y, w, h) {
  rr(g, x, y, w, h, 4);
  const l = g.createLinearGradient(x, y, x, y + h);
  l.addColorStop(0, "#17505c");
  l.addColorStop(0.2, "#2c7c88");
  l.addColorStop(1, "#3d98a2");
  g.fillStyle = l;
  g.fill();
  g.save();
  g.clip();
  const R = rng2(9);
  for (let i = 0; i < 46; i++) {
    const a = x + R() * w, b = y + R() * h, s = 12 + R() * 22;
    g.beginPath();
    g.moveTo(a, b);
    g.quadraticCurveTo(a + s / 4, b - 4, a + s / 2, b);
    g.quadraticCurveTo(a + s * 0.75, b + 4, a + s, b);
    g.strokeStyle = "rgba(235,255,250,.3)";
    g.lineWidth = 1.8;
    g.stroke();
  }
  g.fillStyle = "rgba(10,20,26,.35)";
  g.fillRect(x, y, w, 12);
  g.restore();
  rr(g, x, y, w, h, 4);
  line(g, 3.4);
}
function mini(g, s, i, n) {
  const c = Math.min(100 / s.w, 74 / s.h), x = 70 - s.w * c / 2, y = 52 - s.h * c / 2;
  [...s.g].forEach((v, k) => {
    g.fillStyle = v === "." ? n ? "#5c6a70" : "#a39c8c" : TINT[(v.charCodeAt(0) - 65) % 12];
    g.fillRect(x + k % s.w * c, y + (k / s.w | 0) * c, c, c);
  });
  g.strokeStyle = n ? "#d8c193" : INK;
  g.lineWidth = 2;
  g.lineJoin = "round";
  g.beginPath();
  for (let k = 0; k < s.g.length; k++) {
    const a = k % s.w, b = k / s.w | 0;
    if (a && s.g[k - 1] !== s.g[k]) {
      g.moveTo(x + a * c, y + b * c);
      g.lineTo(x + a * c, y + b * c + c);
    }
    if (b && s.g[k - s.w] !== s.g[k]) {
      g.moveTo(x + a * c, y + b * c);
      g.lineTo(x + a * c + c, y + b * c);
    }
  }
  g.rect(x, y, s.w * c, s.h * c);
  g.stroke();
}
var TINT, look_modern_default;
var init_look_modern = __esm({
  "../../../tmp/mind-release/games/planks/look-modern.js"() {
    TINT = ["#c98f52", "#b3693a", "#d9ab66", "#9c5a34", "#c27a45", "#e0b678", "#a8733f", "#cf8f5e", "#8d5a38", "#d39a50", "#b88552", "#c86f42"];
    look_modern_default = (api, W) => {
      const { bits } = api;
      const P = place((g, X) => {
        sea(g, X, X.T - 40, 540, "#358c98");
        const w = 44;
        for (const [a, b] of [[X.L - 6, W.OX - 7], [W.OX + W.st.w * W.C + 7, X.R + 6]]) for (let y = 128; y < 520; y += 28) wood(g, a, y, b - a, 28, tone("#8d5a35", ((y / 28 | 0) % 3 - 1) * 0.07), { r: 1, up: false });
        for (let y = 128; y < W.OY - 10; y += 28) wood(g, W.OX - 7, y, W.st.w * W.C + 14, Math.min(28, W.OY - 7 - y), "#8d5a35", { r: 1, up: false });
        for (let y = W.OY + W.st.h * W.C + 7; y < 519; y += 28) wood(g, W.OX - 7, y, W.st.w * W.C + 14, Math.min(28, 520 - y), "#8d5a35", { r: 1, up: false });
        for (const y of [118, 512]) {
          wood(g, X.L - 6, y, X.R - X.L + 12, 18, "#6d4429", { r: 0, up: false });
          for (let x = Math.floor(X.L / 86) * 86 + 43; x < X.R; x += 86) knob(g, x, y + 9, 5);
        }
        sea2(g, W.OX - 7, W.OY - 7, W.st.w * W.C + 14, W.st.h * W.C + 14);
        [...W.st.g].forEach((v, k) => {
          const x = W.OX + k % W.st.w * W.C, y = W.OY + (k / W.st.w | 0) * W.C;
          if (v === ".") {
            shade(g, x + W.C / 2 + 3, y + W.C / 2 + 6, W.C * 0.62, W.C * 0.6, 0.5);
            box(g, x + 2, y + 2, W.C - 4, W.C - 4, 7, "#a59c8a", 2.4);
            disc(g, x + W.C / 2, y + W.C / 2, W.C * 0.24, W.C * 0.24, "#8b8272", 1.8);
          } else {
            g.beginPath();
            g.rect(x, y, W.C, W.C);
            line(g, 1.2, "rgba(255,255,240,.28)");
          }
        });
        desk(g, X, 538, "#7d4c2e");
      }, { lamps: () => [[215, 318, 300, 0.8], [60, 660, 180, 0.7], [370, 660, 180, 0.7]] });
      const img = (q) => pic(`pk${q.i}${JSON.stringify(q.c)}`, W.dim(q)[0] * W.C + 14, W.dim(q)[1] * W.C + 16, (g) => {
        const [w, h] = W.dim(q), has = (x, y) => q.c.some((a) => a[0] === x && a[1] === y);
        g.translate(-w * W.C / 2, -h * W.C / 2);
        const body = () => {
          g.beginPath();
          for (const [x, y] of q.c) g.rect(x * W.C, y * W.C, W.C, W.C);
        };
        g.save();
        g.translate(2, 6);
        body();
        g.fillStyle = "rgba(24,12,8,.42)";
        g.fill();
        g.restore();
        const up = h >= w;
        g.save();
        body();
        g.clip();
        wood(g, 0, 0, w * W.C, h * W.C, TINT[q.i % 12], { r: 0, up, n: w * h * 9, seed: q.i * 77 + 5, lw: 0 });
        for (const [x, y] of q.c) {
          g.strokeStyle = "rgba(58,40,30,.22)";
          g.lineWidth = 1.2;
          g.strokeRect(x * W.C, y * W.C, W.C, W.C);
        }
        g.restore();
        g.beginPath();
        for (const [x, y] of q.c) {
          if (!has(x, y - 1)) {
            g.moveTo(x * W.C, y * W.C);
            g.lineTo(x * W.C + W.C, y * W.C);
          }
          if (!has(x, y + 1)) {
            g.moveTo(x * W.C, y * W.C + W.C);
            g.lineTo(x * W.C + W.C, y * W.C + W.C);
          }
          if (!has(x - 1, y)) {
            g.moveTo(x * W.C, y * W.C);
            g.lineTo(x * W.C, y * W.C + W.C);
          }
          if (!has(x + 1, y)) {
            g.moveTo(x * W.C + W.C, y * W.C);
            g.lineTo(x * W.C + W.C, y * W.C + W.C);
          }
        }
        line(g, 3);
        for (const [x, y] of [q.c[0], q.c.at(-1)]) knob(g, x * W.C + W.C / 2, y * W.C + W.C / 2, 3.4);
      });
      return {
        on: {
          done({ OX, st, C, OY }) {
            bits.add(OX + Math.random() * st.w * C, OY + Math.random() * st.h * C, 9, { v: 120, r: 3, star: 1, life: 1, col: ["#ffe28a", "#fff"] });
          },
          dust({ q }) {
            bits.add(q.tx, q.ty, 6, { v: 60, r: 3, grow: 1.4, life: 0.5, o: 0.4, col: "#e8cfa0" });
          }
        },
        back: (g) => P.back(g),
        draw(g, _, now, dt) {
          if (W.spot && W.hand) {
            g.fillStyle = "rgba(255,232,150,.55)";
            for (const [a, b] of W.hand.c) g.fillRect(W.OX + (W.spot[0] + a) * W.C + 2, W.OY + (W.spot[1] + b) * W.C + 2, W.C - 4, W.C - 4);
          }
          for (const q of W.Q.filter((q2) => q2.at && q2 !== W.hand).concat(W.Q.filter((q2) => !q2.at && q2 !== W.hand), W.hand ? [W.hand] : [])) {
            const pt = () => put(g, img(q), q.x, q.y, q.s, q.spin + (q === W.hand ? q.r * 0.3 : 0));
            q === W.hand ? lifted(g, q, pt, 1.3) : pt();
          }
          P.light(g, now);
          const more = bits.draw(g, dt);
          return more || W.busy;
        }
      };
    };
  }
});

// ../../../tmp/mind-release/games/planks/main.js
import { start } from "../../engines/round/1/round.js";

// ../../../tmp/mind-release/games/planks/rules.js
import { trail, rng } from "../../engines/math/1.js";

// ../../../tmp/mind-release/games/planks/stages.js
var stages_default = [{ "w": 4, "h": 4, "g": "ABBBAABCADCCDDDC", "n": 4, "turn": 0 }, { "w": 4, "h": 4, "g": "AABBACCBDCCEDDEE", "n": 5, "turn": 0 }, { "w": 4, "h": 4, "g": "AAABDDABDCBBDCCC", "n": 4, "turn": 0 }, { "w": 4, "h": 5, "g": "AABBACCBCCDEFDDEFFEE", "n": 6, "turn": 0 }, { "w": 4, "h": 5, "g": "ABBBAABCDDCCDEFFEEEF", "n": 6, "turn": 0 }, { "w": 5, "h": 4, "g": "ABBCCAABBCDDEEFDEEFF", "n": 6, "turn": 0 }, { "w": 5, "h": 4, "g": "AABBBA.CCBADCEE.DDDE", "n": 5, "turn": 1 }, { "w": 5, "h": 4, "g": "AA.BBA.DDBEECDBEECCC", "n": 5, "turn": 1 }, { "w": 5, "h": 5, "g": ".AADDBAADDBBBD.C.EEFCCEFF", "n": 6, "turn": 1 }, { "w": 5, "h": 5, "g": "FF.AAFEE.ABBEEEBCCCDB.CDD", "n": 6, "turn": 1 }, { "w": 5, "h": 5, "g": "DDE.ADEEAADE.BBFFCB.FFCCC", "n": 6, "turn": 1 }, { "w": 5, "h": 5, "g": "DEE.ADDEAAFFEBBFFCB.CCCC.", "n": 6, "turn": 1 }, { "w": 6, "h": 5, "g": "DDEAAADEECA.FFGCC.FFGCBBFGG..B", "n": 7, "turn": 1 }, { "w": 6, "h": 5, "g": "AA.DD.BACCDDBBC.GGEB.FFGEEFFFG", "n": 7, "turn": 1 }, { "w": 6, "h": 5, "g": "AAAABBA.DDDB.EDCCCEEFFC.EEFFC.", "n": 6, "turn": 1 }, { "w": 6, "h": 6, "g": "DEEGGGDE.FGGDDFFHHDCC.HH.ACBB.AAABBB", "n": 8, "turn": 1 }, { "w": 6, "h": 6, "g": ".ABBBCAAB.CCDDDDCEFD..EEFFGGHEFF.GHH", "n": 8, "turn": 1 }, { "w": 6, "h": 6, "g": "AAA.DD..AEDE.FFEEEGFFCCCGGHBC.HHHBBB", "n": 8, "turn": 1 }, { "w": 6, "h": 6, "g": "..BBCCAABBBC.AADDCEEEDHHFE..GHFFFGGG", "n": 8, "turn": 1 }, { "w": 6, "h": 6, "g": "DDBBAADDBAA...CCCCEEEFC.G.EFFHGGGFHH", "n": 8, "turn": 1 }, { "w": 6, "h": 6, "g": "AAA.FGBA.FFGBBBFGGC.EHHHC.EED.CC.EDD", "n": 8, "turn": 1 }, { "w": 6, "h": 6, "g": ".DDEEFGDH.EFGDHFFFGDHH.C.ABBCCAAB.C.", "n": 8, "turn": 1 }, { "w": 7, "h": 6, "g": "BBC..DDBBCCCCDBEEA.DDEE.AGGGFEAAGGHFF.A.HH", "n": 8, "turn": 1 }, { "w": 7, "h": 6, "g": "EE.BBAAEEFBAA..FF.GHHCFFGGGHCCCDI.HC.DDIIH", "n": 9, "turn": 1 }, { "w": 7, "h": 6, "g": "BBC.DD.B.CCCDEBGG.FFE.GGFFEEA.HHHIIAA.HIII", "n": 9, "turn": 1 }, { "w": 7, "h": 6, "g": "CCDDDE.C..FDEEBBFFHHE.B.FHHI.AAFGIIAA.GGGG", "n": 9, "turn": 1 }, { "w": 8, "h": 6, "g": "HHHHI.FFJJJHI.EFB.JIIDEEB.GDDDECBAGG.DCCBAAAA..C", "n": 10, "turn": 1 }, { "w": 8, "h": 6, "g": "FGG.A.BBFFGAAAABFHG..C.DHHH.CCDDIHEECCJJIIEEE.JJ", "n": 10, "turn": 1 }, { "w": 8, "h": 7, "g": ".AAA..B.CAA.HIBBCCGHHIBDCCGGGIBD.EGFIIDDEEEFJJKDE.FFFJKK", "n": 11, "turn": 1 }, { "w": 8, "h": 7, "g": ".BBDEEEF.BDDDEEFCBD.LLFFCCC.LL.GH.JJKKGGHHIJKKA.HIIIIKAA", "n": 12, "turn": 1 }];

// ../../../tmp/mind-release/games/planks/rules.js
var turn = (c) => {
  const r = c.map(([x, y]) => [-y, x]), mx = Math.min(...r.map((a) => a[0])), my = Math.min(...r.map((a) => a[1]));
  return r.map(([x, y]) => [x - mx, y - my]).sort((a, b) => a[1] - b[1] || a[0] - b[0]);
};
var rules_default = {
  id: "planks",
  mode: "stages",
  stages: stages_default,
  create(st, api) {
    const { emit } = api;
    const C = Math.min(344 / st.w, 330 / st.h, 62), OX = 215 - st.w * C / 2, OY = 318 - st.h * C / 2, R0 = rng(st.n * 31 + st.w), TR = st.n > 8 ? 4 : 3, rows = Math.ceil(st.n / TR), CW = 400 / TR, CH = Math.min(118, 316 / rows);
    const base = [...Array(st.n).keys()].map((i) => {
      const L = String.fromCharCode(65 + i), c = [...st.g].map((v, k) => v === L ? [k % st.w, k / st.w | 0] : 0).filter(Boolean), x = Math.min(...c.map((a) => a[0])), y = Math.min(...c.map((a) => a[1]));
      return { c: c.map((a) => [a[0] - x, a[1] - y]), sol: [x, y] };
    });
    let Q, hand = null, log, hints, won = 0, press = null, spot = null, moves = 0;
    const orderI = base.map((_, i) => i).sort((a, b) => R0() - 0.5);
    const tray = (q) => {
      const k = orderI.indexOf(q.i), r = k / TR | 0, m = r === rows - 1 ? st.n - r * TR : TR;
      return [215 + ((m - 1) / 2 - k % TR) * CW, 552 + CH * (r + 0.5) + (316 - rows * CH) / 2];
    };
    const dim = (q) => [Math.max(...q.c.map((a) => a[0])) + 1, Math.max(...q.c.map((a) => a[1])) + 1], small = (q) => {
      const [w, h] = dim(q);
      return Math.min(0.72, (CW - 16) / (w * C), (CH - 12) / (h * C));
    };
    function start2() {
      Q = base.map((b, i) => {
        let c = b.c.slice().sort((a, b2) => a[1] - b2[1] || a[0] - b2[0]), r = st.turn ? R0() * 4 | 0 : 0;
        for (let k = 0; k < r; k++) c = turn(c);
        const q = { i, c, at: null, r: 0, k: 1, spin: 0 };
        [q.x, q.y] = tray(q);
        q.tx = q.x;
        q.ty = q.y;
        q.s = small(q);
        return q;
      });
      log = [];
      hints = 0;
      won = 0;
      hand = null;
      api.wake();
    }
    start2();
    const snap = () => Q.map((q) => ({ c: q.c, at: q.at, lock: q.lock })), rest = (q) => {
      if (q.at) {
        const [w, h] = dim(q);
        q.tx = OX + (q.at[0] + w / 2) * C;
        q.ty = OY + (q.at[1] + h / 2) * C;
      } else [q.tx, q.ty] = tray(q);
    };
    const fits = (q, x, y) => q.c.every(([a, b]) => {
      const X = x + a, Y = y + b;
      return X >= 0 && Y >= 0 && X < st.w && Y < st.h && st.g[Y * st.w + X] !== "." && !Q.some((o) => o !== q && o.at && o.c.some(([c, d]) => o.at[0] + c === X && o.at[1] + d === Y));
    });
    const hitQ = (x, y) => {
      for (const q of Q.slice().reverse()) {
        const [w, h] = dim(q), s = q.at ? 1 : q.s, a = (x - q.x) / (C * s) + w / 2, b = (y - q.y) / (C * s) + h / 2;
        if (q.at ? q.c.some((c) => a >= c[0] && a < c[0] + 1 && b >= c[1] && b < c[1] + 1) : Math.abs(x - q.x) < CW / 2 && Math.abs(y - q.y) < CH / 2) return q;
      }
      return null;
    };
    const done = () => {
      if (Q.every((q) => q.at)) {
        won = 1;
        api.hud(api.word("complete"));
        for (let i = 0; i < 4; i++) emit("done", { OX, st, C, OY });
        api.win(Math.max(1, 3 - hints));
      } else api.hud(api.word("left", Q.filter((q) => !q.at).length));
    };
    const lay = (q, at) => {
      q.at = at;
      rest(q);
      Q.splice(Q.indexOf(q), 1);
      Q.unshift(q);
    };
    let busy;
    return {
      /* what the look may see */
      get spot() {
        return spot;
      },
      get hand() {
        return hand;
      },
      OX,
      C,
      OY,
      get Q() {
        return Q;
      },
      get busy() {
        return busy;
      },
      st,
      dim,
      idle: true,
      start: start2,
      get probe() {
        return () => {
          if (won || hand) return null;
          const q = Q.find((q2) => {
            const b2 = base[q2.i];
            return !(q2.at && q2.at[0] === b2.sol[0] && q2.at[1] === b2.sol[1] && q2.c.map(String).sort().join() === b2.c.map(String).sort().join());
          });
          if (!q || Math.hypot(q.x - q.tx, q.y - q.ty) > 3) return null;
          const b = base[q.i];
          if (q.c.map(String).sort().join() !== b.c.map(String).sort().join()) return { tap: [q.x, q.y], rest: 200 };
          const [w, h] = dim(q);
          return { drag: [[q.x, q.y], [OX + (b.sol[0] + w / 2) * C, OY + (b.sol[1] + h / 2) * C + 44]], rest: 200 };
        };
      },
      undo() {
        if (won || !log.length) return emit("no");
        const s = log.pop(), by = new Map(s.map((v, i) => [v.i, v]));
        for (const q of Q) {
          const v = by.get(q.i);
          q.c = v.c;
          q.at = v.at;
          rest(q);
        }
        emit("undo");
        done();
        api.wake();
      },
      hint() {
        if (won) return;
        const q = Q.filter((q2) => !q2.lock)[0];
        if (!q) return;
        hints++;
        const b = base[q.i], want = new Set(b.c.map(([x, y]) => x + b.sol[0] + "," + (y + b.sol[1])));
        for (const o of Q) if (o !== q && o.at && o.c.some(([x, y]) => want.has(x + o.at[0] + "," + (y + o.at[1])))) {
          o.at = null;
          rest(o);
        }
        q.c = b.c.slice();
        q.lock = 1;
        lay(q, b.sol.slice());
        log = [];
        emit("placed");
        api.say(hints > 1 ? api.word("oneStar") : api.word("placed"));
        done();
        api.wake();
      },
      down(x, y) {
        if (won) return;
        const q = hitQ(x, y);
        if (!q) return;
        if (q.lock) return emit("no");
        press = { x, y, q, t: performance.now(), s: snap().map((v, i) => ({ ...v, i: Q[i].i })) };
      },
      move(x, y) {
        if (press && !hand && Math.hypot(x - press.x, y - press.y) > 8) {
          hand = press.q;
          hand.from = hand.at;
          hand.at = null;
          emit("take");
          api.buzz(5);
          Q.splice(Q.indexOf(hand), 1);
          Q.push(hand);
        }
        if (hand) {
          hand.tx = x;
          hand.ty = y - 44;
          const [w, h] = dim(hand), a = Math.round((hand.tx - OX) / C - w / 2), b = Math.round((hand.ty - OY) / C - h / 2);
          spot = null;
          let m = 9;
          for (const [i, j] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) if (fits(hand, a + i, b + j)) {
            const d = Math.hypot(hand.tx - OX - (a + i + w / 2) * C, hand.ty - OY - (b + j + h / 2) * C) / C;
            if (d < m && d < 0.95) {
              m = d;
              spot = [a + i, b + j];
            }
          }
        }
      },
      up() {
        const p = press;
        press = null;
        if (hand) {
          const q = hand;
          hand = null;
          if (spot) {
            lay(q, spot);
            emit("fit");
            api.buzz(9);
            emit("dust", { q });
          } else {
            rest(q);
            emit("drop");
          }
          if (String(q.at) !== String(q.from)) log.push(p.s);
          spot = null;
          done();
          return;
        }
        if (p && !p.q.at) {
          if (!st.turn) return emit("tap");
          const q = p.q;
          log.push(p.s);
          q.c = turn(q.c);
          q.spin = -Math.PI / 2;
          emit("turn");
        }
      },
      step(dt) {
        busy = !!hand;
        for (const q of Q.filter((q2) => q2.at && q2 !== hand).concat(Q.filter((q2) => !q2.at && q2 !== hand), hand ? [hand] : [])) {
          if (trail(q, dt, q === hand ? 20 : 14, api.calm)) busy = true;
          const want = q === hand ? 1.04 : q.at ? 1 : small(q);
          if (Math.abs(q.s - want) > 3e-3) {
            q.s += (want - q.s) * Math.min(1, dt * 13);
            busy = true;
          }
          if (Math.abs(q.spin) > 0.01) {
            q.spin *= Math.max(0, 1 - dt * 14);
            busy = true;
          } else q.spin = 0;
        }
      }
    };
  }
};

// ../../../tmp/mind-release/games/planks/text.js
var text_default = {
  help: ["اسحب الألواح إلى الفتحة حتى تُسد كلها بلا فراغ.", "المس اللوح ليدور ربع دورة، من المرحلة 7 فما بعد.", "الأعمدة الحجرية ثابتة، واللوح لا يمر فوقها.", "تقدر تلتقط لوحًا وضعته وتنقله."],
  chapters: ["فتحات صغيرة", "ألواح تدور", "الجسر الكبير"],
  about: (s) => `${s.n} ألواح${s.turn ? " · تدوير" : ""}`.replace(/1([12]) ألواح/, "1$1 لوحًا"),
  gold: "جسر متين",
  complete: "مكتمل",
  left: (n) => `بقي ${n}`,
  oneStar: "أعلى نتيجة الآن نجمة",
  placed: "وضعت لك لوحًا. أعلى نتيجة الآن نجمتان"
};

// ../../../tmp/mind-release/games/planks/sound.js
var sound_default = {
  no(snd) {
    snd.no();
  },
  undo(snd) {
    snd.wood(0.5);
  },
  placed(snd) {
    snd.wood(0.9);
  },
  take(snd) {
    snd.tone(300, 420, 0.06, 0, "triangle", 0.14);
  },
  fit(snd) {
    snd.wood(1);
    snd.air(700, 300, 0.06, 0, 0.2);
  },
  drop(snd) {
    snd.wood(0.4);
  },
  tap(snd) {
    snd.tap();
  },
  turn(snd) {
    snd.tap();
    snd.air(900, 1500, 0.08, 0, 0.1);
  }
};

// ../../../tmp/mind-release/games/planks/main.js
start({ rules: rules_default, text: text_default, sound: sound_default, looks: { modern: () => Promise.resolve().then(() => (init_look_modern(), look_modern_exports)) } });
