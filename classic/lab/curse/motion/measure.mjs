// The same measuring as measure.py where there is no browser: node measure.mjs [word of a name …]  (every walk is walked in its order, as there; only those asked for are shown)
// Nothing is written twice: the clock, the probe, the walks and every limit are read out of measure.py. Only the glass is missing: a canvas that draws nothing, unless CANVAS names a module that draws (@napi-rs/canvas), as film.mjs does
import { readFileSync } from 'node:fs'; import { createRequire } from 'node:module'; import { fileURLToPath } from 'node:url';
const PY = readFileSync(new URL('./measure.py', import.meta.url), 'utf8'), real = globalThis.setTimeout, C = process.env.CANVAS && createRequire(import.meta.url)(process.env.CANVAS);
const none = new Proxy(function () {}, { get: (t, k) => k === Symbol.toPrimitive ? () => 0 : none, apply: () => none, set: () => true });
globalThis.window = globalThis.self = globalThis; globalThis.addEventListener ||= () => {}; Object.assign(globalThis, { innerWidth: 390, innerHeight: 760, devicePixelRatio: 1 });
globalThis.document = none; globalThis.door = { settings: { theme: 'light', calm: false }, on() {}, init: {}, url: u => u };
globalThis.Path2D = C ? C.Path2D : class { };
globalThis.Image = C ? class extends C.Image { set src(u) { this.file = String(u); super.src = readFileSync(fileURLToPath(u)); } get src() { return super.src; } } : class { height = 100; width = 50; set src(u) { queueMicrotask(() => this.onload?.()); } };
Object.defineProperty(globalThis, 'performance', { value: { now: () => 0 }, writable: true, configurable: true });
(0, eval)(PY.match(/^CLOCK = "(.*)"$/m)[1]); (0, eval)('(' + PY.match(/^PROBE = """([\s\S]*?)"""$/m)[1] + ')')();
const APP = new URL('../../../app/beta/curse/', import.meta.url), { place } = await import(new URL('place.js', APP));
export const yard = new URL('../gym/place.js', import.meta.url).href, quay = new URL('parts/p01/place.js', APP).href;
/** a place with its two bodies, on a glass w by h */
export async function open(file, w = 390, h = 760) {
  const D = (await import(file)).default; await D.load(); Object.assign(globalThis, { innerWidth: w, innerHeight: h });
  const cv = C ? C.createCanvas(w, h) : { width: 0, height: 0, getContext: () => none }; cv.addEventListener ||= () => {}; const P = place({ cv, data: D, state: { s: { bag: [], seen: {} } }, isNight: () => false, snd: { cut() {}, loop() {}, stop() {} }, onSpot() {}, calm: () => false }); P.start(); P.hold(false); return { P, D, cv };
}
const arg = s => Object.fromEntries([...s.matchAll(/(\w+)=([\d.]+)/g)].map(m => [m[1], +m[2]])), LIMIT = arg(PY.match(/def show\((.*?)\):/)[1]), MORE = arg(PY.match(/C = dict\((.*?)\)/)[1]), num = s => s.match(/-?[\d.]+/g).map(Number);
/** the walks of measure.py: [name, from, to, limits]; on the quay also where the friend stands */
export const walks = kind => [...PY.matchAll(new RegExp(`(?:^|; *| +)${kind}\\('([^']+)', (.*?)\\)(?=;|$)`, 'gm'))].map(m => ({ name: m[1], n: num(m[2].replace('**C', '')), limit: { ...LIMIT, ...m[2].includes('**C') ? MORE : {} } }));
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const want = process.argv.slice(2), U = +PY.match(/U = ([\d.]+)/)[1], ok = n => !want.length || want.some(w => n.includes(w)); let bad = 0, seen = 0;
  const show = (name, r, L) => { if (!ok(name)) return; const k = r.done && 'AB'.split('').every(b => ['stretch', 'slip', 'snap', 'strain'].every(m => r[b][m] <= L[m])); seen++; bad += !k; console.log(k ? '✓' : '✗', name, JSON.stringify(r)); };
  { const { P, D } = await open(quay); for (const { name, n, limit } of walks('quay')) { const [a, b, c, d, e, f] = n.map(v => v * U); PUT(P, [a, b], [c, d]); show(name, RUN(P, g => P.walk(e, f, g, true), 1500, D), limit); } P.stop(); }
  { const { P, D } = await open(yard); for (const { name, n, limit } of walks('yard')) { const [x, y, u, v] = n; PUT(P, [x, y], [x - 60, y + (y > 600 ? 10 : 2)]); show(name, RUN(P, g => P.walk(u, v, g), 1500, D), limit); } P.stop(); }
  console.log(!seen ? 'لا اسم كهذا' : bad ? `لم ينجح: ${bad}` : 'نجح'); real(() => process.exit(bad ? 1 : 0), 0);
}
