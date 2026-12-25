// The door of the story: its saves, its hour, its silence and its sound engine are the app's. The story itself is in parts/, as the second workshop made it.
import { ALL, give, put } from './rules.js';
const door = self.door, root = document.documentElement;
export default async function open() {
  const { save } = await door.init, D = save || {}, safe = door.settings.safe || [0, 0], hour = () => { root.dataset.theme = door.settings.theme === 'dark' ? 'dark' : 'light'; }; hour();
  for (const [i, p] of ['top', 'bottom'].entries()) root.style.setProperty(`--s${p}`, `max(env(safe-area-inset-${p}),${safe[i]}px)`);
  const [{ run }, { box }] = await door.after(Promise.all([import('./parts/story/app.mjs'), import('./parts/meet/box.mjs')])); await document.fonts?.load('700 17px T', 'ا').catch(() => {});
  box.use(k => give(D, k), (k, v) => { const l = put(D, k, v), n = Object.keys(D.done || {}).length; door.save(D, n ? `${n} من ${ALL}` : ''); for (const i of l) door.result({ stage: i, moves: D.done[i] }); });
  const ears = new Set(), pref = {
    get theme() { return door.settings.theme === 'dark' ? 'night' : 'day'; }, set theme(v) { door.set('theme', v === 'night' ? 'dark' : 'light'); },
    get mute() { return door.settings.muted === true; }, set mute(v) { door.set('muted', v); }, get loud() { return Math.min(2.4, ((door.settings.fx ?? .5) / .5) ** 1.6); }, watch(f) { ears.add(f); return () => ears.delete(f); }
  };
  door.on('settings', () => { hour(); for (const f of ears) f(); });
  const stop = run({ ear: door.hand ? { ctx: null, wake: () => null } : door.ear, pref, home: () => door.exit() }); door.on('close', stop); door.ready();
  self.__game = { play(k) { const s = self.__story; s.sv.all = 1; s.enter(k); }, get story() { return self.__story; }, D };
}
