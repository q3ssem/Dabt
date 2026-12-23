// The player's choices, one for the whole app. Games are told, they do not ask.
import { store } from './store.js'; import { sun } from './sun.js';
const old = store.old('classic-brain:v1:library') || {}, kept = store.read('set', {}), calls = [], dark = matchMedia('(prefers-color-scheme:dark)'), slow = matchMedia('(prefers-reduced-motion:reduce)'), root = document.documentElement;
/** the choices the app is born with. theme: auto, light, dark, sun · size 1 is the usual · sharp: save, mid, full · fx and music go from 0 to 1 · rest in minutes, 0 is none */
export const FIRST = { theme: 'auto', font: '', size: 1, heavy: false, clear: false, sharp: 'full', muted: false, fx: 1, music: 0, big: false, left: false, rest: 0 };
const was = { theme: old.theme, muted: old.muted, volume: old.volume, ...kept }, D = { ...FIRST, ...Object.fromEntries(Object.keys(FIRST).filter(k => (kept[k] ?? old[k]) !== undefined && (kept[k] ?? old[k]) !== null).map(k => [k, kept[k] ?? old[k]])) }; if (kept.fx === undefined && was.volume) D.fx = { low: .5, mid: .75 }[was.volume] || 1;
const theme = () => D.theme === 'light' || D.theme === 'dark' ? D.theme : D.theme === 'sun' ? (sun().night ? 'dark' : 'light') : root.dataset.theme || (dark.matches ? 'dark' : 'light');
export const settings = {
  get: k => D[k], night: () => theme() === 'dark',
  /** as a game sees them: already decided */
  seen: () => { const p = getComputedStyle(document.getElementById('edge')), { theme: _, music, rest, ...v } = D; return { ...v, theme: theme(), calm: slow.matches, haptics: true, safe: [parseFloat(p.paddingTop) || 0, parseFloat(p.paddingBottom) || 0] }; },
  set(k, v) { D[k] = v; store.write('set', D); changed(); }, on(f) { calls.push(f); },
  /** back to how the app was born; gives back what was there, so that it can be undone */
  reset() { const a = { ...D }; this.fill(FIRST); return a; }, fill(v) { Object.assign(D, v); store.write('set', D); changed(); }
};
let shown = ''; const paint = () => { shown = theme(); root.dataset.t = shown === 'dark' ? 'night' : 'day'; document.querySelector('meta[name=theme-color]').content = shown === 'dark' ? '#10222c' : '#f8f1e2'; import('../engines/type/1/wear.js').then(m => m.wear(D)); };
const changed = () => { paint(); calls.forEach(f => f()); }; dark.addEventListener('change', changed); slow.addEventListener('change', changed); new MutationObserver(l => { if (l.some(m => m.attributeName === 'data-theme')) changed(); }).observe(root, { attributes: true, attributeFilter: ['data-theme'] }); paint();
setInterval(() => { if (D.theme === 'sun' && theme() !== shown) changed(); }, 30000);
