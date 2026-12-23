// The player's choices, one for the whole app. Games are told, they do not ask.
import { store } from './store.js';
const old = store.old('classic-brain:v1:library') || {}, calls = [], dark = matchMedia('(prefers-color-scheme:dark)'), slow = matchMedia('(prefers-reduced-motion:reduce)'), root = document.documentElement;
const D = { theme: 'auto', muted: false, volume: 'full', motion: 'auto', haptics: true, ...Object.fromEntries(['theme', 'muted', 'volume', 'motion', 'haptics'].filter(k => old[k] !== undefined && old[k] !== null).map(k => [k, old[k]])), ...store.read('set', {}) };
const theme = () => D.theme === 'light' || D.theme === 'dark' ? D.theme : root.dataset.theme || (dark.matches ? 'dark' : 'light');
export const settings = {
  get: k => D[k], night: () => theme() === 'dark',
  /** as a game sees them: already decided */
  seen: () => { const p = getComputedStyle(document.getElementById('edge')); return { theme: theme(), muted: D.muted === true, volume: D.volume, calm: D.motion === 'reduce' || D.motion !== 'full' && slow.matches, haptics: D.haptics !== false, safe: [parseFloat(p.paddingTop) || 0, parseFloat(p.paddingBottom) || 0] }; },
  set(k, v) { D[k] = v; store.write('set', D); paint(); calls.forEach(f => f()); }, on(f) { calls.push(f); }
};
const paint = () => { root.dataset.t = theme() === 'dark' ? 'night' : 'day'; document.querySelector('meta[name=theme-color]').content = theme() === 'dark' ? '#10222c' : '#f8f1e2'; };
const changed = () => { paint(); calls.forEach(f => f()); }; dark.addEventListener('change', changed); slow.addEventListener('change', changed); new MutationObserver(changed).observe(root, { attributes: true, attributeFilter: ['data-theme'] }); paint();
