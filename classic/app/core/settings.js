// The player's choices, one for the whole app. Games are told, they do not ask.
import { store } from './store.js'; import { sun } from './sun.js';
const old = store.old('classic-brain:v1:library') || {}, kept = store.read('set', {}), calls = [], dark = matchMedia('(prefers-color-scheme:dark)'), slow = matchMedia('(prefers-reduced-motion:reduce)'), root = document.documentElement;
/** the choices the app is born with. theme: auto, light, dark, sun · size 1 is the usual · sharp: save, mid, full · fx and music go from 0 to 1 · tune: when music plays, '' never, 'menu' outside the games, 'all' · rest in minutes, 0 is none · dim: the night is '' warm blue or 'black' · tone: the colour of buttons and marks, '' sea, 'copper', 'olive' · tiles: '' large pictures, 'small' more of them */
export const FIRST = { theme: 'auto', font: '', size: 1, heavy: false, clear: false, sharp: 'full', muted: false, fx: .5, tune: '', music: .4, big: false, left: false, rest: 0, dim: '', tone: '', tiles: '' };
const D = { ...FIRST, ...Object.fromEntries(Object.keys(FIRST).filter(k => (kept[k] ?? old[k]) !== undefined && (kept[k] ?? old[k]) !== null).map(k => [k, kept[k] ?? old[k]])) };
// the owner's wish (23 December 2026): sound is on for everybody, in the middle. Said once; whoever changes it after that keeps the change
if (store.read('sound', 0) < 1) { D.muted = FIRST.muted; D.fx = FIRST.fx; store.write('sound', 1); store.write('set', D); }
// music plays only for whoever asks for it by a button (23 December 2026): a bar that slid up by itself is brought back to the start
if (store.read('tune', 0) < 1) { D.tune = ''; D.music = FIRST.music; store.write('tune', 1); store.write('set', D); }
const theme = () => D.theme === 'light' || D.theme === 'dark' ? D.theme : D.theme === 'sun' ? (sun().night ? 'dark' : 'light') : root.dataset.theme || (dark.matches ? 'dark' : 'light');
export const settings = {
  get: k => D[k], night: () => theme() === 'dark',
  /** as a game sees them: already decided */
  seen: () => { const p = getComputedStyle(document.getElementById('edge')), { theme: _, music, tune, rest, tiles, ...v } = D; return { ...v, theme: theme(), calm: slow.matches, haptics: true, safe: [parseFloat(p.paddingTop) || 0, parseFloat(p.paddingBottom) || 0] }; },
  set(k, v) { D[k] = v; store.write('set', D); changed(); }, on(f) { calls.push(f); },
  /** back to how the app was born; gives back what was there, so that it can be undone */
  reset() { const a = { ...D }; this.fill(FIRST); return a; }, fill(v) { Object.assign(D, v); store.write('set', D); changed(); }
};
let shown = ''; const paint = () => { shown = theme(); root.dataset.t = shown === 'dark' ? 'night' : 'day'; root.dataset.tone = D.tone; root.dataset.dim = D.dim; root.dataset.tiles = D.tiles; root.toggleAttribute('data-clear', !!D.clear); document.querySelector('meta[name=theme-color]').content = shown === 'dark' ? (D.dim === 'black' ? '#000000' : D.clear ? '#071319' : '#10222c') : D.clear ? '#fffcf4' : '#f8f1e2'; import('../engines/type/1/wear.js').then(m => m.wear(D)); };
const changed = () => { paint(); calls.forEach(f => f()); }; dark.addEventListener('change', changed); slow.addEventListener('change', changed); new MutationObserver(l => { if (l.some(m => m.attributeName === 'data-theme')) changed(); }).observe(root, { attributes: true, attributeFilter: ['data-theme'] }); paint();
setInterval(() => { if (D.theme === 'sun' && theme() !== shown) changed(); }, 30000);
