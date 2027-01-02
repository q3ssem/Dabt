// The face of the blotter: the plates above, the three stamps and the stand that dries below. A stamp is dragged to a plate, and to the stand.
// Where things stand, so that they can be moved to the place later:
const PX = i => i < 4 ? 60 + i * 103.4 : 111.7 + (i - 4) * 103.4, PY = i => i < 4 ? 88 : 236, FX = i => 62 + i * 92, FY = 398, DRY = [366, 398], STAND = [[140, 552], [290, 552]], H = 566;
import * as R from './rules.js'; import SAY from './text.js'; import { frame } from './hand.js'; import * as A from './pieces.js';
const P = st => st.plates.length, bits = (b, n) => [...Array(n).keys()].filter(i => b >> i & 1);
const pose = (st, s) => ({ ...Object.fromEntries(st.faces.flatMap((_, i) => [[i + '.x', FX(i)], [i + '.y', FY]])), ...(st.slim ? { m: STAND[s.at(-1)][0] } : {}) });
const handles = (st, s) => [...st.faces.map((_, i) => ({ id: String(i), x: FX(i), y: FY, w: 84, h: 96, free: true, r: -Math.PI / 2, d: 46, say: ['dryface', 'full', 'full', 'dampface', 'dampface'][s[P(st) + i]], to: [...st.plates.map((_, p) => ({ m: [i, p], x: PX(p), y: PY(p), w: 92, h: 100, r: 58 })), { m: [i, 'dry'], x: DRY[0], y: DRY[1], w: 96, h: 110, r: 58 }] })),
  ...(st.mid === undefined ? [] : [{ id: 'mid', x: PX(st.mid), y: PY(st.mid), w: 60, h: 60, tap: ['dry'], under: .2, mark: false }]), ...(st.slim ? [{ id: 'm', x: STAND[s.at(-1)][0], y: STAND[0][1] - 24, w: 44, h: 56, d: 20, say: 'mate', to: [0, 1].filter(k => k !== s.at(-1)).map(k => ({ m: ['by', k], x: STAND[k][0], y: STAND[k][1] - 24 })) }] : [])];
const tells = (st, s) => [...st.plates.flatMap((_, p) => [[PX(p), PY(p) + 44, 90, 24, 'fits'], [PX(p), PY(p) + 70, 90, 24, 'takes'], [PX(p), PY(p), 90, 60, p === st.mid ? 'middle' : st.slim?.includes(p) ? 'glassed' : st.want[p] ? 'wanted' : 'bare']]), [...DRY, 96, 110, 'stand']];
function draw(g, { st, s, p, c, hold, grab }) {
  const n = P(st), f = grab !== null && +grab >= 0 ? +grab : -1, full = f < 0 ? 0 : s[n + f] < 3 ? s[n + f] : 0;
  /** what the stamp in the hand meets on a plate: its own sign, and the stuff that would come or go */
  const lit = i => { if (f < 0) return null; const t = full || (s[i] && st.faces[f][0] >> s[i] - 1 & 1 && (s[n + f] < 3 || s[n + f] - 2 === s[i]) ? s[i] : 0); return [st.faces[f][1] >> i & 1 ? f + 1 : 0, t && (i === st.mid || st.takes[i] >> t - 1 & 1) && !(full && s[i]) ? t : 0, !R.why(st, s, [f, i])]; };
  st.plates.forEach((_, i) => { A.plate(g, PX(i), PY(i), c, { mid: i === st.mid, want: st.want[i], right: st.want[i] === s[i], fits: st.faces.map((_, f) => f).filter(f => st.faces[f][1] >> i & 1), takes: i === st.mid ? [0, 1] : bits(st.takes[i], 2), lit: lit(i) }); if (i === st.mid && s[s.length - 2] && !s[i]) A.damp(g, PX(i), PY(i), s[s.length - 2], c); if (s[i]) A.drop(g, PX(i), PY(i), s[i], 19, c); const k = st.slim ? st.slim.indexOf(i) : -1; if (k >= 0) A.glass(g, PX(i), PY(i), k, k === s.at(-1), c); });
  A.stand(g, ...DRY, c); st.faces.forEach((_, i) => A.place(g, FX(i), FY, c)); if (st.slim) { [0, 1].forEach(k => A.tag(g, STAND[k][0] + 32, STAND[k][1] - 22, k, k === s.at(-1), c)); A.friend(g, p.m, STAND[0][1], c); }
  const L = st.faces.map((_, i) => i).sort((a, b) => (String(a) === hold) - (String(b) === hold)); for (const i of L) A.stamp(g, p[i + '.x'], p[i + '.y'], i, bits(st.faces[i][0], 2), s[n + i], c);
}
export default frame({ R, SAY, H, pose, handles, tells, draw, hear: ([a, b]) => b === 'dry' || a === 'dry' ? 'creak' : 'hit' });
