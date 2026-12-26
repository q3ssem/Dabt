// The story itself: the place, the words said in it, the bag, and the board that opens when the hero has found what is wrong. The frame of the boards is lab/3.
import { play, book, sound } from '../../engines/lab/3/kit.js'; import { key, turn } from '../../engines/keys/1.js'; import { KINDS, DOORS, STAGES } from './rules.js'; import { place } from './place.js'; import T from './text.js';
const door = self.door, WAIT = ms => new Promise(r => setTimeout(r, ms)), isNight = () => door.settings.theme === 'dark'; let B, P, D, W, now = null, held = null, snd, el, talk = null;
const $ = q => el.querySelector(q), S = () => (B.story.p01 ||= { bag: [], seen: {} });
const CSS = `.isle .bag{position:absolute;inset:auto 0 max(var(--sab,0px),12px);display:flex;justify-content:center;gap:10px;z-index:2;pointer-events:none}.isle .bag button{pointer-events:auto;width:74px;height:74px;border-radius:20px;background:#fff6e2f2;box-shadow:0 3px 12px #0005,inset 0 0 0 2px #a9793f88;display:grid;place-items:center;transition:transform .2s}.isle.night .bag button{background:#26313af2}.isle .bag button[aria-pressed=true]{box-shadow:0 3px 14px #0006,inset 0 0 0 4px #e2a63a;transform:translateY(-6px)}.isle .bag canvas{position:static;width:58px;height:58px}
.isle .talk{position:absolute;width:max-content;max-width:min(280px,72vw);background:#fffaf0;color:#2a2119;border-radius:20px;padding:10px 17px 11px;font-size:17px;line-height:1.5;z-index:3;transform:translate(-50%,-100%);box-shadow:0 5px 18px #0005;pointer-events:none;text-align:center}.isle.night .talk{background:#2b3640;color:#f4ead6}.isle .talk::after{content:"";position:absolute;bottom:-8px;left:calc(50% + var(--tail,0px));width:18px;height:18px;margin-left:-9px;background:inherit;transform:rotate(45deg);border-radius:4px}
.isle .veil{position:absolute;inset:0;background:#07161c;opacity:0;transition:opacity .35s;pointer-events:none;z-index:5}.isle .veil.on{opacity:1}.isle .fin{position:absolute;inset:0;display:grid;place-content:center;justify-items:center;gap:12px;text-align:center;padding:30px;background:#07161ce0;color:#fff1d2;z-index:6}.isle .fin h2{margin:0;font-size:32px}.isle .fin p{margin:0 0 10px;font-size:18px;font-weight:400;max-width:290px}.isle .fin button{min-width:220px;min-height:52px;border-radius:16px;background:#e2a63a;color:#2a1a06}.isle .fin button+button{background:none;color:inherit;box-shadow:inset 0 0 0 2px #fff6}`;
/** words over a head, one line at a time; a touch brings the next */
async function say(lines) {
  P.hold(true); for (const [who, t] of lines) { const b = document.createElement('div'); b.className = 'talk'; b.textContent = t; el.append(b); const put = () => { const o = who ? P.B : P.A, [x, y] = P.glass(o.x, o.y - (who ? 126 : 168) * P.size(o.y)), w = b.offsetWidth / 2 + 10, cx = Math.max(w, Math.min(innerWidth - w, x)); b.style.left = cx + 'px'; b.style.top = Math.max(b.offsetHeight + 74, y) + 'px'; b.style.setProperty('--tail', Math.max(-w + 34, Math.min(w - 34, x - cx)) + 'px'); };
    let run = true; const loop = () => { if (!run) return; put(); requestAnimationFrame(loop); }; loop(); await new Promise(r => { talk = r; setTimeout(r, 1500 + t.length * 75); const t0 = performance.now(); talk = () => { if (performance.now() - t0 > 250) r(); }; }); talk = null; run = false; b.remove(); }
  P.hold(false);
}
function bag() { const s = S(); $('.bag').innerHTML = ''; for (const n of s.bag) { const b = document.createElement('button'), c = document.createElement('canvas'); c.width = c.height = 174; const g = c.getContext('2d'); g.scale(3, 3); D.items[n].draw(g, isNight()); b.append(c); b.setAttribute('aria-label', D.items[n].name); b.setAttribute('aria-pressed', held === n); b.onclick = () => { snd.wake(); held = held === n ? null : n; snd.cut('hit', { len: .1, vol: .2, rate: 1.6 }); bag(); }; $('.bag').append(b); } }
/** the hero has come to a thing: the place's own words say what happens */
async function spot(s) {
  const st = S(), tell = l => say(l), keep = () => { B.put(); bag(); };
  if (s.take && !st.seen['got-' + s.take]) { if (s.cover && !st.seen[s.cover]) { st.seen[s.cover] = 1; snd.cut('creak', { len: .4, vol: .25, rate: 1.3 }); keep(); return tell(s.found); } st.seen['got-' + s.take] = 1; st.bag.push(s.take); snd.seal(); keep(); return tell(s.taken); }
  if (s.play) {
    if (st.done) return tell(s.after); if (s.needs && !st.seen['put-' + s.needs]) { if (held !== s.needs) return tell(st.bag.includes(s.needs) ? s.have : s.lack); st.seen['put-' + s.needs] = 1; st.bag = st.bag.filter(n => n !== s.needs); held = null; P.hold(true); snd.cut('creak', { len: .7, vol: .4 }); snd.cut('hit', { at: .35, vol: .4 }); keep(); await WAIT(500); await tell(s.fits); }
    P.hold(true); P.near(s.box[0] + s.box[2] / 2, s.box[1] + s.box[3] * .35); await WAIT(520); $('.veil').classList.add('on'); await WAIT(330); return enter(s.play);
  }
  if (s.exit) { if (!st.done) return tell(s.shut); P.hold(true); P.walk(s.exit[0], s.exit[1], () => { fin(); }); return; }
  st.seen[s.id] = (st.seen[s.id] || 0) + 1; B.put(); const L = s.lines; return tell(L[Math.min(st.seen[s.id], L.length) - 1]);
}
function fin() { const f = document.createElement('div'); f.className = 'fin'; f.innerHTML = `<h2>${T.end}</h2><p>${T.endLine}</p><button>${T.again}</button><button>${T.out}</button>`; const [a, b] = f.querySelectorAll('button'); a.onclick = () => { delete B.story.p01; B.keep('p01.0', null); location.reload(); }; b.onclick = () => door.exit(); if (door.top) b.hidden = true; el.append(f); }
async function enter(at, from) {
  const [d, n] = at.split('.'), kind = STAGES[at], all = door.after(Promise.all([import(`./parts/${kind}/rules.js`), import(`./parts/${kind}/look-modern.js`), import(`./parts/${d}/stages.js`)])); door.busy();
  const [rules, look, stages] = await all; P.stop(); let fresh = false; snd.stop();
  now = await play({ rules, look: look.default, stage: stages.default[n], at, name: T.stage, text: { ...T.kinds[kind], next: T.next }, half: from || B.half(at), onHalf: h => B.keep(at, h), onWin: v => { fresh = true; B.win(at, v.moves); }, onLeave: () => { now = null; back(fresh); } });
}
async function back(won) {
  P.start(); $('.veil').classList.remove('on'); hud(); await WAIT(250); P.far(); await WAIT(450);
  if (won) { const st = S(); P.gaze(D.gaze); await WAIT(500); st.done = 1; B.put(); snd.cut('creak', { len: 1.6, vol: .45, rate: .7 }); for (let i = 0; i < 24; i++) snd.loop('wave', Math.sin(i / 23 * Math.PI), { vol: .7 }), await WAIT(90); snd.stop('wave'); await WAIT(500); P.gaze(null); await WAIT(900); await say(D.changed); } P.hold(false);
}
const hud = () => { el.classList.toggle('night', isNight()); $('.hd span').textContent = D.name; turn($('.mu'), door.settings.muted ? 'mute' : 'sound'); turn($('.th'), isNight() ? 'sun' : 'moon'); bag(); };
export default async function open() {
  const init = await door.init, safe = door.settings.safe || [0, 0]; for (const [k, i, p] of [['--sat', 0, 'top'], ['--sab', 1, 'bottom']]) document.documentElement.style.setProperty(k, `max(env(safe-area-inset-${p}),${safe[i]}px)`);
  B = book(init.save, KINDS, STAGES); D = (await door.after(import('./parts/p01/place.js'))).default; await door.after(D.load()); snd = sound(['dull', 'hit', 'creak', 'wave']); const css = document.createElement('style'); css.textContent = CSS; document.head.append(css);
  el = document.createElement('div'); el.className = 'lab isle'; el.innerHTML = `<canvas></canvas><div class="hd"><div class="plate"><span></span></div><button class="hm" aria-label="رجوع إلى الألعاب">${key('home', '')}</button><button class="th" aria-label="فاتح أو داكن">${key('moon', '')}</button><button class="mu" aria-label="الصوت">${key('sound', '')}</button></div><div class="bag"></div><div class="veil"></div>`; document.body.append(el);
  P = place({ cv: $('canvas'), data: D, state: { get s() { return S(); } }, isNight, snd, onSpot: spot, calm: () => door.settings.calm === true });
  el.addEventListener('pointerup', () => talk?.()); $('.hm').onclick = () => door.exit(); $('.th').onclick = () => door.set('theme', isNight() ? 'light' : 'dark'); $('.mu').onclick = () => { door.set('muted', !door.settings.muted); if (!door.settings.muted) snd.wake(true); };
  door.on('settings', () => { if (door.settings.muted) snd.stop(); if (!now) hud(); }); for (const t of ['touchend', 'click']) addEventListener(t, () => snd.wake(), { capture: true, passive: true }); snd.join(); document.addEventListener('visibilitychange', () => { if (document.hidden) { snd.close(); P.stop(); } else if (!now) P.start(); });
  await document.fonts?.load('700 16px T', 'ا').catch(() => {}); hud(); P.start(); if (init.open?.stage) await enter(init.open.stage, init.open.from); else { door.take({}, 'modern'); if (!S().seen.hello) { S().seen.hello = 1; say(D.hello); } } door.ready(); self.__game = { enter, P, get book() { return B; }, get stage() { return now; }, spot: id => spot(D.spots.find(s => s.id === id)) };
}
