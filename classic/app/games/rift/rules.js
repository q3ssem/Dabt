// The story as the app sees it: how many scenes each part has, and how its four saves become one. The puzzles' own rules are in parts/*/rules.mjs.
// set and redo are written by the parts themselves; they must stay as they are there, or a part begins anew.
export const PARTS = { meet: { n: 12, set: 1205, redo: 8 }, before: { n: 18, set: 1801, redo: 3 }, end: { n: 6, set: 601, redo: 1 } }, ALL = 36;
/** منتصف فصل من البيت (parts/home) */
const HOUSE = 'lab-story-house:v1';
const partOf = k => k.match(/^lab-story-(\w+):v1$/)?.[1];
/** what a part asks for under its own name. The finished scenes of all parts lie in one list, so that progress from another phone can join it */
export const give = (d, k) => { if (k === HOUSE) return d.house; const p = partOf(k); if (!p) return d.story; const done = Object.fromEntries(Object.entries(d.done || {}).filter(([i]) => i.startsWith(p + '.')).map(([i, v]) => [i.slice(p.length + 1), v])); return d[p] || Object.keys(done).length ? { set: PARTS[p].set, redo: PARTS[p].redo, ...d[p], done } : undefined; };
/** what a part keeps. Gives the scenes finished just now */
export const put = (d, k, v) => { if (k === HOUSE) { if (v.half) d.house = v; else delete d.house; return []; } const p = partOf(k); if (!p) { d.story = v; return []; } const { done = {}, ...rest } = v, was = d.done || {}, now = Object.fromEntries(Object.entries(was).filter(([i]) => !i.startsWith(p + '.'))); for (const [i, n] of Object.entries(done)) now[`${p}.${i}`] = n; d[p] = rest; d.done = now; return Object.keys(now).filter(i => !(i in was)); };
