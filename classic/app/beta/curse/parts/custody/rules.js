// The patch of custody. Rules alone. Two mates in one yard, one cell at a time, and a few patches of leave, each of them in one hand or in one tool.
// The board: W, H and walls: cells where nobody walks; at, home: where the two stand at first and at last; has: for each patch who holds it at first and has to hold it at last; tools: [cell, patch, gate, work]: the tool that stands at a cell takes its own patch; while the patch is in it the gate, a cell, is open; gate -1: no gate; work 1: it has to be run once.
// give: [cell, cell] the points where a patch goes from hand to hand: the one stands at the first, the other at the second. A hand holds one patch. A patch is drawn out of a tool by whoever stands there with an empty hand, unless someone is in the gate.
// Second showing, grip: [tool, cell]: this tool keeps the one who put the patch in, who neither walks nor draws it out, until the other steps on the cell of the clasp; the clasp opens when the patch is drawn out. Third, guard: [tool, tool] two tools give their patch back only while the mate who guards stands by them.
// s = [cell, cell, where each patch is (0, 1 a hand; 2 + tool)…, works done as bits, clasp, guard]. m = [who, cell], ['use', who] in or out, ['give', patch] or ['by', which]. Won when the works are done, the patches are back in their hands and both are home.
const T = st => st.has.length;
export const fresh = st => [...st.at, ...st.has, 0, 0, 0];
export const inHand = (st, s, i) => { for (let k = 0; k < T(st); k++) if (s[2 + k] === i) return k; return -1; };
export const inTool = (st, s, t) => { for (let k = 0; k < T(st); k++) if (s[2 + k] === 2 + t) return k; return -1; };
const far = (st, a, b) => Math.abs(a % st.W - b % st.W) + Math.abs((a / st.W | 0) - (b / st.W | 0));
/** the gate that is shut on a cell, or -1 */
export const shut = (st, s, c) => st.tools.findIndex((t, i) => t[2] === c && inTool(st, s, i) < 0);
/** is this one kept by the tool he stands at */
export const kept = (st, s, i) => !!st.grip && s[i] === st.tools[st.grip[0]][0] && inTool(st, s, st.grip[0]) >= 0 && !s[3 + T(st)];
export const tool = (st, s, i) => st.tools.findIndex(t => t[0] === s[i]);
export const why = (st, s, [a, b]) => {
  const g = s[4 + T(st)]; if (a === 'by') return !st.guard || b === g ? 'same' : null; if (a === 'give') { const i = s[2 + b]; return i > 1 ? 'away' : !st.give.some(([x, y]) => s[0] === x && s[1] === y || s[0] === y && s[1] === x) ? 'point' : inHand(st, s, 1 - i) >= 0 ? 'hands' : null; }
  if (a === 'use') { const t = tool(st, s, b), k = inHand(st, s, b); if (t < 0) return 'notool'; if (inTool(st, s, t) >= 0) return k >= 0 ? 'hands' : kept(st, s, b) ? 'kept' : st.guard && st.guard.includes(t) && st.guard[g] !== t ? 'guard' : s[0] === st.tools[t][2] || s[1] === st.tools[t][2] ? 'inside' : null; return k < 0 ? 'nopatch' : k !== st.tools[t][1] ? 'other' : null; }
  const d = far(st, s[a], b); return !d ? 'same' : d > 1 ? 'far' : st.walls.includes(b) ? 'wall' : s[1 - a] === b ? 'busy' : kept(st, s, a) ? 'kept' : shut(st, s, b) >= 0 ? 'gate' : null;
};
export const apply = (st, s, [a, b]) => {
  const n = s.slice(), e = 2 + T(st); if (a === 'by') n[e + 2] = b; else if (a === 'give') n[2 + b] = 1 - s[2 + b]; else if (a === 'use') { const t = tool(st, s, b), k = inTool(st, s, t); if (k >= 0) { n[2 + k] = b; if (st.grip?.[0] === t) n[e + 1] = 0; } else { n[2 + inHand(st, s, b)] = 2 + t; if (st.tools[t][3]) n[e] |= 1 << t; } } else n[a] = b;
  if (st.grip && !n[e + 1] && inTool(st, n, st.grip[0]) >= 0 && (n[0] === st.grip[1] || n[1] === st.grip[1])) n[e + 1] = 1; return n;
};
export const moves = (st, s) => { const o = [['use', 0], ['use', 1], ...st.has.map((_, k) => ['give', k]), ...(st.guard ? [['by', 0], ['by', 1]] : [])]; for (const i of [0, 1]) { const x = s[i] % st.W, y = s[i] / st.W | 0; if (x) o.push([i, s[i] - 1]); if (x < st.W - 1) o.push([i, s[i] + 1]); if (y) o.push([i, s[i] - st.W]); if (y < st.H - 1) o.push([i, s[i] + st.W]); } return o.filter(m => !why(st, s, m)).map(m => ({ m, s: apply(st, s, m) })); };
/** the works still to be done and how near their patches are to them; then the patches that are not back, and the way home */
export const near = (st, s) => { const e = 2 + T(st), L = st.tools.map((t, i) => i).filter(i => st.tools[i][3] && !(s[e] >> i & 1)), cell = k => s[2 + k] < 2 ? s[s[2 + k]] : st.tools[s[2 + k] - 2][0], home = far(st, s[0], st.home[0]) + far(st, s[1], st.home[1]) + 2 * st.has.filter((h, k) => s[2 + k] !== h).length; return L.length ? 30 * L.length + Math.min(...L.map(i => far(st, cell(st.tools[i][1]), st.tools[i][0]))) : home; };
export const won = (st, s) => near(st, s) === 0;
export const key = s => s.join();
export const plain = st => { const { guard, ...o } = st; if (st.show > 2) return o; const { grip, ...q } = o; return q; };
