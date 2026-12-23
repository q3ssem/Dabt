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

// ../../../tmp/mind-release/games/curator/look-modern.js
var look_modern_exports = {};
__export(look_modern_exports, {
  default: () => look_modern_default,
  mini: () => mini
});
import { BRASS, put, pic, tick, lifted, place, card, arrow } from "../../engines/paint/1/play.js";
import { rr, line, shade, disc, wood, hollow, INK } from "../../engines/paint/1/kit.js";
import { wall, columns, desk } from "../../engines/paint/1/scene.js";
import { at } from "../../engines/paint/1/clutter.js";
import { thing } from "../../engines/paint/1/things.js";
function clue(g, c, st, w, h) {
  const [t, a, b] = c, T = (k) => st.it[k];
  card(g, 0, 0, w, h);
  const s = Math.min((w - 14) / 2, h - 16, 48), cel = (x, y, k, q = s) => {
    rr(g, x - q / 2, y - q / 2, q, q, 3);
    g.fillStyle = "#e6cf9f";
    g.fill();
    line(g, 2);
    thing(g, T(k), x, y, q - 7);
  };
  if (t === "left") {
    cel(-s / 2, 0, a);
    cel(s / 2, 0, b);
  } else if (t === "up") {
    const q = Math.min(s, (h - 14) / 2);
    cel(0, -q / 2, a, q);
    cel(0, q / 2, b, q);
  } else if (t === "same") {
    const q = Math.min(s - 6, 40);
    rr(g, -w / 2 + 6, -q / 2 - 4, w - 12, q + 8, 4);
    g.fillStyle = "#e6cf9f";
    g.fill();
    line(g, 1.8);
    thing(g, T(a), w / 2 - q / 2 - 8, 0, q - 2);
    thing(g, T(b), -w / 2 + q / 2 + 8, 0, q - 2);
    g.setLineDash([3, 5]);
    g.beginPath();
    g.moveTo(-w / 2 + q + 10, 0);
    g.lineTo(w / 2 - q - 10, 0);
    line(g, 3, "#8a5a30");
    g.setLineDash([]);
  } else if (t === "line") {
    const q = Math.min(38, (h - 26) / 2);
    rr(g, -q / 2 - 5, -h / 2 + 6, q + 10, h - 12, 4);
    g.fillStyle = "#e6cf9f";
    g.fill();
    line(g, 1.8);
    thing(g, T(a), 0, -h / 2 + q / 2 + 8, q);
    thing(g, T(b), 0, h / 2 - q / 2 - 8, q);
    g.setLineDash([2, 4]);
    g.beginPath();
    g.moveTo(0, -h / 2 + q + 8);
    g.lineTo(0, h / 2 - q - 8);
    line(g, 3, "#8a5a30");
    g.setLineDash([]);
  } else if (t === "beside" || t === "apart") {
    const q = s - 2;
    thing(g, T(a), q * 0.52, 0, q);
    thing(g, T(b), -q * 0.52, 0, q);
    if (t === "beside") {
      disc(g, 0, h / 2 - 15, 9, 9, "#4c8f5a", 1.8);
      g.beginPath();
      g.moveTo(-4, h / 2 - 15);
      g.lineTo(4, h / 2 - 15);
      g.moveTo(0, h / 2 - 19);
      g.lineTo(0, h / 2 - 11);
      line(g, 2.6, "#fff");
    } else {
      g.beginPath();
      g.moveTo(-10, h / 2 - 14);
      g.lineTo(10, -h / 2 + 14);
      line(g, 8, "#fbf2dc");
      line(g, 4.5, "#c4472f");
    }
  } else if (t === "over") {
    const q = Math.min(40, (h - 22) / 2);
    g.beginPath();
    g.moveTo(-w / 2 + 8, 0);
    g.lineTo(w / 2 - 8, 0);
    g.setLineDash([5, 4]);
    line(g, 2, "#8a5a30");
    g.setLineDash([]);
    thing(g, T(a), 12, -q / 2 - 3, q);
    thing(g, T(b), 12, q / 2 + 3, q);
    arrow(g, -w / 2 + 19, 0, -Math.PI / 2, 12, "#e0a63c", 4);
  } else {
    const q = Math.min(s, 44), k = Math.min(19, (w - q - 18) / st.w, (h - 16) / st.h), ox = -w / 2 + 8, oy = -k * st.h / 2;
    thing(g, T(a), w / 2 - q / 2 - 5, 0, q);
    for (let j = 0; j < st.h; j++) for (let i = 0; i < st.w; i++) {
      const on = t === "row" ? j === b : t === "col" ? i === b : (i === 0 || i === st.w - 1) && (j === 0 || j === st.h - 1);
      g.beginPath();
      g.rect(ox + i * k, oy + j * k, k, k);
      g.fillStyle = on ? "#e0803c" : "#f3e6c6";
      g.fill();
      line(g, 1.5);
    }
  }
}
function mini(g, s, i, n) {
  const c = Math.min(30, 84 / s.h), x = 70 - s.w * c / 2, y = 52 - s.h * c / 2;
  g.lineWidth = 2;
  g.strokeStyle = n ? "#d8c193" : INK;
  g.fillStyle = n ? "#6d4a35" : "#b98a5a";
  g.beginPath();
  g.roundRect(x - 5, y - 5, s.w * c + 10, s.h * c + 10, 4);
  g.fill();
  g.stroke();
  s.at.forEach((p, k) => {
    const X = x + p % s.w * c, Y = y + (p / s.w | 0) * c;
    g.fillStyle = n ? "#2c1d17" : "#5a3a28";
    g.fillRect(X + 1.5, Y + 1.5, c - 3, c - 3);
    if ((k * 7 + i) % 3) thing(g, s.it[k], X + c / 2, Y + c / 2, c - 5);
  });
}
var look_modern_default;
var init_look_modern = __esm({
  "../../../tmp/mind-release/games/curator/look-modern.js"() {
    look_modern_default = (api, W) => {
      const { bits } = api;
      const P = place((g, X) => {
        wall(g, X, 600, "#b9a27c", { pat: 3 });
        columns(g, X, 104, W.OY + W.H + 24);
        wood(g, W.OX - 18, W.OY - 16, W.st.w * W.C + 36, W.H + 32, "#8a5432", { r: 6, n: 160 });
        wood(g, W.OX - 26, W.OY - 24, W.st.w * W.C + 52, 14, "#9a6238", { r: 4, up: false });
        for (let k = 0; k < W.n; k++) {
          const x = W.OX + k % W.st.w * W.C, y = W.OY + (k / W.st.w | 0) * W.C;
          hollow(g, x + 4, y + 4, W.C - 8, W.C - 8, 5, "#4a2c20");
          wood(g, x + 5, y + W.C - 13, W.C - 10, 8, "#a8693c", { r: 1, up: false });
        }
        desk(g, X, W.OY + W.H + 20, "#7d4c2e");
      }, {
        lamps: () => [[215, W.OY + W.H / 2, 240, 0.95], [110, 660, 220, 0.7], [330, 700, 220, 0.7]],
        dress(g, X) {
          at(g, 40, 806, 0.9, (g2) => {
            shade(g2, 6, 8, 34, 14, 0.45);
            wood(g2, 14, -5, 50, 10, "#7a3f28", { r: 5, up: false });
            disc(g2, 0, 0, 23, 23, BRASS, 2.4);
            g2.beginPath();
            g2.arc(0, 0, 17, 0, 7);
            g2.fillStyle = "rgba(206,232,228,.8)";
            g2.fill();
            line(g2, 1.8);
            g2.beginPath();
            g2.arc(-3, -3, 11, 3.4, 4.8);
            line(g2, 3, "rgba(255,255,255,.8)");
          }, 0.5);
          thing(g, { k: "feather" }, 396, 812, 58, 0.2);
        }
      });
      return {
        on: {
          spark({ cell, k }) {
            bits.add(...cell(k), 8, { v: 110, r: 3, star: 1, life: 1, col: ["#ffe28a", "#fff"] });
          }
        },
        back: (g) => P.back(g),
        draw(g, _, now, dt) {
          if (W.over >= 0 && W.hand) {
            const [x, y] = W.cell(W.over);
            rr(g, x - W.C / 2 + 5, y - W.C / 2 + 6, W.C - 10, W.C - 10, 6);
            g.fillStyle = "rgba(255,226,130,.35)";
            g.fill();
            line(g, 3, "#ffe28a");
          }
          for (const q of W.Q) {
            if (q === W.hand) continue;
            shade(g, q.x, q.y + q.s * 0.46, q.s * 0.4, 5, 0.5);
            thing(g, q.v, q.x, q.y, q.s, q.r);
            if (q.lock) disc(g, q.x + q.s * 0.4, q.y - q.s * 0.4, 6, 6, BRASS, 1.6);
          }
          W.st.c.forEach((c, i) => {
            const [x, y] = W.cpos(i);
            put(g, pic(`cl${i}`, W.CW, W.CH, (g2) => clue(g2, c, W.st, W.CW - 8, W.CH - 8)), x, y);
            if (W.bad) {
              const b = W.bad[i];
              if (b) {
                rr(g, x - W.CW / 2 + 4, y - W.CH / 2 + 4, W.CW - 8, W.CH - 8, 7);
                line(g, 4, "#e2583c");
              }
              tick(g, x + W.CW / 2 - 16, y - W.CH / 2 + 15, 7, !b);
            }
          });
          P.light(g, now);
          if (W.hand) {
            lifted(g, W.hand, () => thing(g, W.hand.v, W.hand.x, W.hand.y, Math.max(64, W.C - 20), W.hand.r));
          }
          const more = bits.draw(g, dt);
          return more || W.busy || api.night && !api.calm;
        }
      };
    };
  }
});

// ../../../tmp/mind-release/games/curator/main.js
import { start } from "../../engines/round/1/round.js";

// ../../../tmp/mind-release/games/curator/rules.js
import { trail, near } from "../../engines/math/1.js";

// ../../../tmp/mind-release/games/curator/holds.js
var holds = (c, at2, w, h) => {
  const [t, a, b] = c, A = at2[a], ax = A % w, ay = A / w | 0;
  if (t === "row") return ay === b;
  if (t === "col") return ax === b;
  if (t === "corner") return (ax === 0 || ax === w - 1) && (ay === 0 || ay === h - 1);
  const B = at2[b], bx = B % w, by = B / w | 0;
  if (t === "left") return ay === by && ax === bx - 1;
  if (t === "up") return ax === bx && ay === by - 1;
  if (t === "same") return ay === by;
  if (t === "line") return ax === bx;
  if (t === "beside") return Math.abs(ax - bx) + Math.abs(ay - by) === 1;
  if (t === "apart") return Math.abs(ax - bx) + Math.abs(ay - by) !== 1;
  if (t === "over") return ay < by;
};

// ../../../tmp/mind-release/games/curator/rules.js
import { called } from "../../engines/things/1.js";

// ../../../tmp/mind-release/games/curator/stages.js
var stages_default = [{ "w": 2, "h": 2, "it": [{ "k": "bird", "c": "red" }, { "k": "hourglass" }, { "k": "pomegranate" }, { "k": "bell" }], "c": [["row", 1, 1], ["left", 3, 1], ["line", 0, 1]], "at": [1, 3, 0, 2] }, { "w": 2, "h": 2, "it": [{ "k": "key", "c": "red" }, { "k": "dallah" }, { "k": "umbrella", "c": "plum" }, { "k": "drum" }], "c": [["line", 2, 3], ["left", 0, 3], ["row", 3, 1]], "at": [2, 0, 1, 3] }, { "w": 2, "h": 2, "it": [{ "k": "letter" }, { "k": "bell" }, { "k": "glasses" }, { "k": "sandal" }], "c": [["left", 1, 2], ["line", 2, 3], ["row", 2, 0]], "at": [2, 0, 1, 3] }, { "w": 3, "h": 2, "it": [{ "k": "candle" }, { "k": "apple", "c": "green" }, { "k": "book", "c": "green" }, { "k": "bird", "c": "red" }, { "k": "bell" }, { "k": "boat" }], "c": [["up", 4, 3], ["corner", 4, 0], ["same", 1, 4], ["line", 0, 1], ["left", 4, 5]], "at": [5, 2, 4, 3, 0, 1] }, { "w": 3, "h": 2, "it": [{ "k": "candle" }, { "k": "bird", "c": "red" }, { "k": "drum" }, { "k": "compass" }, { "k": "feather" }, { "k": "dallah" }], "c": [["left", 0, 1], ["beside", 1, 2], ["corner", 1, 0], ["same", 0, 5], ["up", 0, 3]], "at": [1, 2, 5, 4, 3, 0] }, { "w": 3, "h": 2, "it": [{ "k": "ball", "c": "gold" }, { "k": "candle" }, { "k": "key", "c": "red" }, { "k": "letter" }, { "k": "oud" }, { "k": "glasses" }], "c": [["left", 2, 5], ["corner", 2, 0], ["beside", 1, 4], ["same", 2, 3], ["up", 4, 2]], "at": [2, 1, 3, 5, 0, 4] }, { "w": 3, "h": 2, "it": [{ "k": "feather" }, { "k": "compass" }, { "k": "dallah" }, { "k": "watch" }, { "k": "oud" }, { "k": "cup", "c": "red" }], "c": [["up", 1, 3], ["corner", 1, 0], ["beside", 0, 3], ["same", 1, 5], ["left", 1, 4]], "at": [4, 0, 5, 3, 1, 2] }, { "w": 3, "h": 2, "it": [{ "k": "umbrella", "c": "plum" }, { "k": "sock", "c": "green" }, { "k": "oud" }, { "k": "kite", "c": "red" }, { "k": "candle" }, { "k": "pomegranate" }], "c": [["up", 2, 0], ["left", 2, 5], ["beside", 1, 5], ["same", 2, 4], ["corner", 1, 0]], "at": [4, 5, 1, 3, 0, 2] }, { "w": 3, "h": 2, "it": [{ "k": "compass" }, { "k": "candle" }, { "k": "bird", "c": "blue" }, { "k": "letter" }, { "k": "hourglass" }, { "k": "ring", "c": "blue" }], "c": [["same", 0, 2], ["up", 5, 4], ["beside", 1, 2], ["apart", 1, 4], ["left", 3, 4]], "at": [1, 3, 0, 4, 5, 2] }, { "w": 3, "h": 2, "it": [{ "k": "bell" }, { "k": "pomegranate" }, { "k": "drum" }, { "k": "sandal" }, { "k": "hat", "c": "red" }, { "k": "lantern" }], "c": [["beside", 0, 5], ["same", 1, 3], ["apart", 1, 3], ["row", 3, 1], ["left", 2, 5], ["line", 3, 4]], "at": [4, 3, 0, 5, 2, 1] }, { "w": 3, "h": 3, "it": [{ "k": "oud" }, { "k": "fish", "c": "gold" }, { "k": "shell" }, { "k": "boat" }, { "k": "pomegranate" }, { "k": "key", "c": "red" }, { "k": "letter" }, { "k": "drum" }, { "k": "hat", "c": "blue" }], "c": [["up", 8, 3], ["line", 1, 7], ["beside", 0, 4], ["beside", 3, 4], ["same", 0, 6], ["over", 1, 6], ["over", 8, 1], ["apart", 2, 8], ["left", 2, 7]], "at": [7, 4, 0, 5, 8, 3, 6, 1, 2] }, { "w": 3, "h": 3, "it": [{ "k": "hat", "c": "gold" }, { "k": "crown" }, { "k": "pomegranate" }, { "k": "shell" }, { "k": "sock", "c": "plum" }, { "k": "oud" }, { "k": "boat" }, { "k": "drum" }, { "k": "compass" }], "c": [["beside", 3, 7], ["line", 5, 8], ["beside", 6, 7], ["up", 6, 8], ["over", 2, 3], ["apart", 4, 7], ["same", 2, 4], ["same", 3, 7], ["left", 0, 8]], "at": [7, 6, 1, 3, 0, 2, 5, 4, 8] }, { "w": 3, "h": 3, "it": [{ "k": "lantern" }, { "k": "hat", "c": "green" }, { "k": "candle" }, { "k": "drum" }, { "k": "kite", "c": "gold" }, { "k": "hourglass" }, { "k": "sock", "c": "green" }, { "k": "ball", "c": "gold" }, { "k": "dallah" }], "c": [["line", 5, 6], ["up", 0, 5], ["over", 0, 8], ["left", 8, 6], ["apart", 3, 4], ["same", 4, 6], ["up", 7, 3], ["beside", 1, 3]], "at": [2, 3, 0, 4, 6, 5, 8, 1, 7] }, { "w": 3, "h": 3, "it": [{ "k": "bell" }, { "k": "umbrella", "c": "plum" }, { "k": "sock", "c": "green" }, { "k": "ball", "c": "teal" }, { "k": "cup", "c": "red" }, { "k": "hourglass" }, { "k": "letter" }, { "k": "fish", "c": "gold" }, { "k": "drum" }], "c": [["line", 1, 5], ["up", 2, 7], ["up", 7, 8], ["beside", 2, 5], ["same", 3, 6], ["over", 2, 4], ["apart", 0, 2], ["left", 6, 8]], "at": [0, 4, 2, 6, 3, 1, 7, 5, 8] }, { "w": 3, "h": 3, "it": [{ "k": "pomegranate" }, { "k": "drum" }, { "k": "bell" }, { "k": "umbrella", "c": "red" }, { "k": "ball", "c": "red" }, { "k": "watch" }, { "k": "apple", "c": "green" }, { "k": "glasses" }, { "k": "fish", "c": "red" }], "c": [["apart", 4, 8], ["beside", 2, 6], ["over", 7, 3], ["same", 4, 8], ["apart", 1, 7], ["up", 8, 2], ["apart", 1, 5], ["left", 8, 0]], "at": [1, 6, 3, 7, 2, 8, 4, 5, 0] }, { "w": 3, "h": 3, "it": [{ "k": "sandal" }, { "k": "oud" }, { "k": "kite", "c": "red" }, { "k": "book", "c": "blue" }, { "k": "fish", "c": "teal" }, { "k": "ball", "c": "red" }, { "k": "ring", "c": "plum" }, { "k": "drum" }, { "k": "dallah" }], "c": [["up", 1, 0], ["over", 5, 1], ["line", 3, 4], ["left", 5, 4], ["same", 3, 7], ["same", 5, 8], ["beside", 2, 7], ["beside", 1, 2], ["apart", 2, 8]], "at": [6, 3, 4, 8, 2, 1, 5, 7, 0] }, { "w": 3, "h": 3, "it": [{ "k": "pot", "c": "green" }, { "k": "compass" }, { "k": "apple", "c": "green" }, { "k": "kite", "c": "blue" }, { "k": "cup", "c": "green" }, { "k": "hourglass" }, { "k": "dallah" }, { "k": "drum" }, { "k": "umbrella", "c": "red" }], "c": [["same", 1, 5], ["beside", 4, 5], ["beside", 2, 7], ["over", 4, 3], ["apart", 1, 6], ["beside", 5, 8], ["line", 4, 7], ["up", 1, 2], ["left", 0, 4]], "at": [0, 3, 6, 8, 1, 4, 2, 7, 5] }, { "w": 3, "h": 3, "it": [{ "k": "sandal" }, { "k": "kite", "c": "green" }, { "k": "dallah" }, { "k": "pomegranate" }, { "k": "feather" }, { "k": "drum" }, { "k": "lantern" }, { "k": "ring", "c": "plum" }, { "k": "letter" }], "c": [["line", 4, 6], ["left", 0, 6], ["over", 3, 0], ["up", 2, 0], ["apart", 1, 8], ["line", 2, 8], ["same", 2, 4], ["beside", 0, 5], ["apart", 3, 4]], "at": [7, 3, 4, 0, 5, 6, 8, 2, 1] }, { "w": 3, "h": 3, "it": [{ "k": "lantern" }, { "k": "pot", "c": "red" }, { "k": "dallah" }, { "k": "umbrella", "c": "gold" }, { "k": "cup", "c": "red" }, { "k": "fish", "c": "red" }, { "k": "watch" }, { "k": "hat", "c": "blue" }, { "k": "shell" }], "c": [["beside", 1, 7], ["left", 6, 7], ["over", 6, 0], ["apart", 0, 1], ["line", 2, 5], ["same", 2, 8], ["up", 4, 7], ["line", 3, 4]], "at": [6, 5, 2, 7, 1, 8, 3, 4, 0] }, { "w": 3, "h": 3, "it": [{ "k": "hourglass" }, { "k": "key", "c": "blue" }, { "k": "cup", "c": "gold" }, { "k": "ring", "c": "blue" }, { "k": "hat", "c": "gold" }, { "k": "pomegranate" }, { "k": "ball", "c": "gold" }, { "k": "kite", "c": "red" }, { "k": "pot", "c": "plum" }], "c": [["up", 1, 7], ["apart", 6, 8], ["line", 2, 6], ["beside", 5, 8], ["same", 5, 6], ["beside", 0, 4], ["over", 3, 5], ["over", 0, 4], ["left", 1, 3]], "at": [0, 1, 5, 2, 3, 7, 8, 4, 6] }, { "w": 3, "h": 3, "it": [{ "k": "ball", "c": "red" }, { "k": "boat" }, { "k": "letter" }, { "k": "book", "c": "blue" }, { "k": "feather" }, { "k": "ring", "c": "plum" }, { "k": "sock", "c": "red" }, { "k": "pot", "c": "teal" }, { "k": "fish", "c": "red" }], "c": [["beside", 3, 6], ["left", 5, 1], ["apart", 2, 7], ["apart", 2, 4], ["up", 6, 7], ["over", 1, 8], ["line", 0, 8], ["same", 2, 8], ["beside", 1, 2]], "at": [1, 5, 8, 0, 2, 4, 3, 6, 7] }, { "w": 3, "h": 3, "it": [{ "k": "ball", "c": "teal" }, { "k": "hourglass" }, { "k": "sandal" }, { "k": "boat" }, { "k": "crown" }, { "k": "apple", "c": "green" }, { "k": "umbrella", "c": "teal" }, { "k": "candle" }, { "k": "drum" }], "c": [["apart", 0, 6], ["line", 2, 6], ["same", 0, 1], ["up", 7, 5], ["over", 1, 4], ["over", 8, 5], ["left", 6, 8], ["beside", 2, 3], ["apart", 0, 3]], "at": [5, 4, 7, 6, 8, 3, 1, 0, 2] }, { "w": 4, "h": 3, "it": [{ "k": "pot", "c": "red" }, { "k": "compass" }, { "k": "ring", "c": "blue" }, { "k": "hourglass" }, { "k": "glasses" }, { "k": "letter" }, { "k": "oud" }, { "k": "scissors" }, { "k": "shell" }, { "k": "sock", "c": "red" }, { "k": "sandal" }, { "k": "pomegranate" }], "c": [["left", 6, 5], ["up", 8, 2], ["line", 5, 9], ["left", 9, 10], ["same", 1, 6], ["same", 0, 4], ["beside", 3, 4], ["apart", 8, 10], ["same", 8, 11], ["over", 3, 1], ["beside", 0, 8], ["beside", 1, 6]], "at": [2, 8, 5, 4, 0, 10, 9, 11, 1, 6, 7, 3] }, { "w": 4, "h": 3, "it": [{ "k": "sock", "c": "red" }, { "k": "shell" }, { "k": "pot", "c": "plum" }, { "k": "sandal" }, { "k": "bell" }, { "k": "compass" }, { "k": "scissors" }, { "k": "oud" }, { "k": "book", "c": "green" }, { "k": "drum" }, { "k": "glasses" }, { "k": "bird", "c": "blue" }], "c": [["apart", 6, 7], ["up", 5, 9], ["apart", 0, 5], ["over", 5, 1], ["left", 2, 10], ["line", 2, 4], ["beside", 6, 10], ["same", 0, 6], ["beside", 8, 9], ["same", 7, 8], ["up", 3, 0], ["up", 4, 8]], "at": [7, 10, 1, 3, 5, 4, 6, 11, 9, 8, 2, 0] }, { "w": 4, "h": 3, "it": [{ "k": "glasses" }, { "k": "shell" }, { "k": "scissors" }, { "k": "umbrella", "c": "plum" }, { "k": "bell" }, { "k": "feather" }, { "k": "camera" }, { "k": "apple", "c": "green" }, { "k": "compass" }, { "k": "lantern" }, { "k": "sock", "c": "plum" }, { "k": "cup", "c": "red" }], "c": [["up", 11, 5], ["line", 8, 9], ["over", 8, 9], ["left", 3, 6], ["left", 0, 4], ["same", 2, 7], ["apart", 2, 4], ["beside", 1, 2], ["beside", 6, 8], ["same", 1, 8], ["left", 5, 10]], "at": [8, 0, 4, 1, 9, 10, 2, 5, 3, 7, 11, 6] }, { "w": 4, "h": 3, "it": [{ "k": "crown" }, { "k": "key", "c": "red" }, { "k": "fish", "c": "red" }, { "k": "kite", "c": "blue" }, { "k": "sandal" }, { "k": "boat" }, { "k": "bell" }, { "k": "ball", "c": "gold" }, { "k": "pot", "c": "green" }, { "k": "hat", "c": "blue" }, { "k": "cup", "c": "blue" }, { "k": "shell" }], "c": [["same", 1, 4], ["left", 3, 1], ["apart", 5, 8], ["beside", 8, 10], ["over", 8, 9], ["line", 0, 6], ["beside", 1, 2], ["over", 0, 11], ["up", 2, 11], ["beside", 4, 5], ["left", 7, 5]], "at": [2, 1, 5, 0, 3, 7, 10, 6, 4, 11, 8, 9] }, { "w": 4, "h": 3, "it": [{ "k": "lantern" }, { "k": "letter" }, { "k": "fish", "c": "gold" }, { "k": "bird", "c": "red" }, { "k": "feather" }, { "k": "watch" }, { "k": "candle" }, { "k": "drum" }, { "k": "shell" }, { "k": "scissors" }, { "k": "dallah" }, { "k": "pot", "c": "red" }], "c": [["up", 3, 6], ["beside", 3, 10], ["beside", 2, 10], ["beside", 7, 9], ["same", 1, 4], ["beside", 9, 10], ["beside", 2, 11], ["over", 0, 3], ["apart", 1, 10], ["line", 0, 11], ["left", 3, 5]], "at": [0, 11, 4, 6, 9, 7, 10, 2, 3, 1, 5, 8] }, { "w": 4, "h": 3, "it": [{ "k": "apple", "c": "gold" }, { "k": "boat" }, { "k": "umbrella", "c": "red" }, { "k": "fish", "c": "red" }, { "k": "pot", "c": "red" }, { "k": "glasses" }, { "k": "candle" }, { "k": "oud" }, { "k": "hourglass" }, { "k": "watch" }, { "k": "key", "c": "gold" }, { "k": "bird", "c": "gold" }], "c": [["beside", 5, 11], ["line", 6, 9], ["apart", 8, 10], ["beside", 2, 3], ["left", 6, 1], ["apart", 0, 1], ["beside", 1, 5], ["over", 0, 10], ["same", 2, 8], ["same", 1, 8], ["beside", 5, 10], ["left", 7, 11]], "at": [0, 6, 7, 3, 2, 10, 5, 8, 4, 1, 11, 9] }, { "w": 4, "h": 3, "it": [{ "k": "pomegranate" }, { "k": "ball", "c": "plum" }, { "k": "camera" }, { "k": "umbrella", "c": "gold" }, { "k": "fish", "c": "plum" }, { "k": "book", "c": "red" }, { "k": "pot", "c": "green" }, { "k": "crown" }, { "k": "apple", "c": "gold" }, { "k": "key", "c": "gold" }, { "k": "scissors" }, { "k": "ring", "c": "green" }], "c": [["beside", 4, 8], ["apart", 0, 1], ["over", 4, 8], ["left", 7, 10], ["beside", 2, 8], ["over", 2, 11], ["left", 3, 0], ["beside", 6, 7], ["same", 5, 7], ["up", 8, 3], ["line", 2, 9]], "at": [10, 7, 4, 9, 1, 0, 6, 2, 5, 8, 3, 11] }, { "w": 4, "h": 3, "it": [{ "k": "ring", "c": "blue" }, { "k": "glasses" }, { "k": "letter" }, { "k": "shell" }, { "k": "hat", "c": "blue" }, { "k": "sock", "c": "red" }, { "k": "cup", "c": "blue" }, { "k": "pomegranate" }, { "k": "apple", "c": "gold" }, { "k": "drum" }, { "k": "bell" }, { "k": "book", "c": "plum" }], "c": [["apart", 0, 4], ["beside", 9, 11], ["left", 2, 0], ["line", 3, 11], ["up", 1, 6], ["over", 9, 5], ["line", 8, 9], ["over", 3, 2], ["same", 9, 10], ["same", 3, 5], ["beside", 2, 8], ["up", 7, 4]], "at": [11, 3, 10, 6, 8, 5, 7, 4, 9, 1, 0, 2] }];

// ../../../tmp/mind-release/games/curator/rules.js
var rules_default = {
  id: "curator",
  mode: "stages",
  stages: stages_default,
  sayY: 330,
  create(st, api) {
    const { emit } = api;
    const n = st.it.length, C = st.w === 2 ? 122 : st.w === 3 ? st.h === 2 ? 116 : 94 : 88, OX = 215 - st.w * C / 2, OY = 128, H = st.h * C, TY = OY + H + 46, rowsT = n > 9 ? 2 : 1, per = Math.ceil(n / rowsT), TS = Math.min(58, 404 / per);
    const CY = TY + rowsT * 50 - 4, nc = st.c.length, colsC = nc > 6 || CY > 540 ? 4 : 3, rowsC = Math.ceil(nc / colsC), CW = 408 / colsC, CH = Math.min(112, (856 - CY) / rowsC);
    let Q, hand = null, over = -1, log, hints, won = 0, bad = null, press = null;
    const cell = (p) => [OX + (p % st.w + 0.5) * C, OY + ((p / st.w | 0) + 0.5) * C - 1], home = (q) => {
      const r = q.i / per | 0, m = r === rowsT - 1 ? n - r * per : per;
      return [215 + ((m - 1) / 2 - q.i % per) * TS, TY + r * 50];
    };
    function start2() {
      Q = st.it.map((v, i) => {
        const q = { v, i, p: -1, r: 0 };
        [q.x, q.y] = home(q);
        return q;
      });
      log = [];
      hints = 0;
      won = 0;
      bad = null;
      hand = null;
      api.wake();
    }
    start2();
    const at2 = (p) => Q.find((q) => q.p === p), push = () => log.push(Q.map((q) => q.p)), N = (k) => called(st.it[k].k), ORD = [api.word("first"), api.word("second"), api.word("third"), api.word("fourth")];
    const say = (c) => ({ left: () => api.word("left", N(c[1]), N(c[2])), up: () => api.word("above", N(c[1]), N(c[2])), same: () => api.word("sameRow", N(c[1]), N(c[2])), line: () => api.word("sameCol", N(c[1]), N(c[2])), beside: () => api.word("beside", N(c[1]), N(c[2])), apart: () => api.word("apart", N(c[1]), N(c[2])), over: () => api.word("higher", N(c[1]), N(c[2])), row: () => api.word("inRow", N(c[1]), ORD[c[2]]), col: () => api.word("inCol", N(c[1]), ORD[c[2]]), corner: () => api.word("corner", N(c[1])) })[c[0]]();
    function judge() {
      bad = null;
      if (Q.some((q) => q.p < 0)) return;
      const A = Q.map((q) => q.p);
      bad = st.c.map((c) => !holds(c, A, st.w, st.h));
      if (!bad.some(Boolean)) {
        won = 1;
        for (let k = 0; k < n; k += 2) emit("spark", { cell, k });
        api.win(Math.max(1, 3 - hints));
      } else {
        emit("no");
        api.say(api.word("notYet"), 1800);
      }
    }
    const cpos = (i) => {
      const r = i / colsC | 0, m = r === rowsC - 1 ? nc - r * colsC : colsC;
      return [215 + ((m - 1) / 2 - i % colsC) * CW, CY + CH * (r + 0.5)];
    };
    let busy;
    return {
      /* what the look may see */
      get over() {
        return over;
      },
      get hand() {
        return hand;
      },
      cell,
      C,
      get Q() {
        return Q;
      },
      st,
      cpos,
      CW,
      CH,
      get bad() {
        return bad;
      },
      get busy() {
        return busy;
      },
      OY,
      H,
      OX,
      n,
      idle: false,
      start: start2,
      get probe() {
        return () => {
          if (won || hand) return null;
          const q = Q.find((q2) => q2.p !== st.at[q2.i]);
          return q ? { drag: [[q.x, q.y], [cell(st.at[q.i])[0], cell(st.at[q.i])[1] + 34]], n: 6, hold: 60 } : null;
        };
      },
      undo() {
        if (won || !log.length) return emit("no");
        const s = log.pop();
        Q.forEach((q, i) => {
          q.p = s[i];
        });
        bad = null;
        emit("undo");
        api.wake();
      },
      hint() {
        if (won) return;
        const q = Q.find((q2) => q2.p !== st.at[q2.i]);
        if (!q) return;
        push();
        const o = at2(st.at[q.i]);
        if (o) o.p = -1;
        q.p = st.at[q.i];
        q.lock = 1;
        hints++;
        emit("placed");
        api.say(hints > 1 ? api.word("oneStar") : api.word("placed"));
        judge();
        api.wake();
      },
      down(x, y) {
        if (won) return;
        const q = near(Q, x, y, Math.max(30, C * 0.5), (q2) => [q2.x, q2.y]);
        if (q && !q.lock && y < CY - 4) {
          hand = q;
          q.from = q.p;
          q.tx = x;
          q.ty = y - 34;
          emit("take");
          api.buzz(5);
          return;
        }
        const i = st.c.findIndex((_, i2) => {
          const [X, Y] = cpos(i2);
          return Math.abs(x - X) < CW / 2 && Math.abs(y - Y) < CH / 2;
        });
        if (i >= 0) {
          api.say(say(st.c[i]), 2600);
          emit("tap");
        }
      },
      move(x, y) {
        if (!hand) return;
        hand.tx = x;
        hand.ty = y - 34;
        const a = Math.floor((hand.tx - OX) / C), b = Math.floor((hand.ty - OY) / C);
        over = a >= 0 && b >= 0 && a < st.w && b < st.h ? b * st.w + a : -1;
        if (over >= 0 && at2(over)?.lock) over = -1;
      },
      up() {
        if (!hand) return;
        const q = hand;
        hand = null;
        if (over !== q.from) {
          push();
          const o = over >= 0 ? at2(over) : null;
          if (o && o !== q) o.p = q.from;
          q.p = over;
          emit("put", { over });
          judge();
        }
        over = -1;
      },
      step(dt) {
        busy = !!hand;
        for (const q of Q) {
          if (q === hand) continue;
          [q.tx, q.ty] = q.p >= 0 ? cell(q.p) : home(q);
          if (trail(q, dt, 13, api.calm)) busy = true;
          const s = q.p >= 0 ? C - 24 : Math.min(48, TS - 1);
          q.s = q.s ? q.s + (s - q.s) * Math.min(1, dt * 13) : s;
          if (Math.abs(q.s - s) > 0.4) busy = true;
        }
        if (hand) {
          trail(hand, dt, 19, api.calm);
        }
      }
    };
  }
};

// ../../../tmp/mind-release/games/curator/text.js
var text_default = {
  help: ["ضع كل تحفة في خانتها حتى تصدق البطاقات كلها.", "كل بطاقة رسم: خانتان متلاصقتان تعني أنهما جنبًا إلى جنب بهذا الترتيب، والخزانة الصغيرة تبيّن الصف أو العمود أو الأركان.", "الخط الأحمر المائل يعني: ليستا متجاورتين.", "المس أي بطاقة لتقرأ معناها. ويُفحص الترتيب حين تمتلئ الخزانة."],
  chapters: ["خزانة صغيرة", "خزانة التسع", "القاعة الكبرى"],
  about: (s) => `${s.it.length} تحف · ${s.c.length} بطاقات`.replace(/1([12]) (تحف|بطاقات)/g, (m, d, w) => `1${d} ${w === "تحف" ? "تحفة" : "بطاقة"}`),
  gold: "أمين دقيق",
  first: "الأول",
  second: "الثاني",
  third: "الثالث",
  fourth: "الرابع",
  left: (n, n2) => `${n} على يسار ${n2} مباشرة`,
  above: (n, n2) => `${n} فوق ${n2} مباشرة`,
  sameRow: (n, n2) => `${n} و${n2} في صف واحد`,
  sameCol: (n, n2) => `${n} و${n2} في عمود واحد`,
  beside: (n, n2) => `${n} و${n2} متلاصقان`,
  apart: (n, n2) => `${n} و${n2} غير متلاصقين`,
  higher: (n, n2) => `${n} في صف أعلى من ${n2}`,
  inRow: (n, n2) => `${n} في الصف ${n2} من الأعلى`,
  inCol: (n, n2) => `${n} في العمود ${n2} من اليسار`,
  corner: (n) => `${n} في أحد الأركان`,
  notYet: "بعض البطاقات لا تصدق بعد",
  oneStar: "أعلى نتيجة الآن نجمة",
  placed: "وضعت لك تحفة. أعلى نتيجة الآن نجمتان"
};

// ../../../tmp/mind-release/games/curator/sound.js
var sound_default = {
  no(snd) {
    snd.no();
  },
  undo(snd) {
    snd.wood(0.5);
  },
  placed(snd) {
    snd.wood(0.8);
  },
  take(snd) {
    snd.tone(420, 560, 0.06, 0, "triangle", 0.14);
  },
  tap(snd) {
    snd.tap();
  },
  put(snd, { over }) {
    snd.wood(over >= 0 ? 0.8 : 0.4);
  }
};

// ../../../tmp/mind-release/games/curator/main.js
start({ rules: rules_default, text: text_default, sound: sound_default, looks: { modern: () => Promise.resolve().then(() => (init_look_modern(), look_modern_exports)) } });
