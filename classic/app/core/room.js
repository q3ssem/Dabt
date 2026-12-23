// The room a game is played in: a closed frame. If what is inside breaks, the room is cleared and the house still stands.
import { vault } from './vault.js'; import { settings } from './settings.js'; import { measure, faults } from './records.js'; import { icon } from './ui.js';
/** a puzzle's own sign: a still half and a moving half on one picture. logo in the card: [how it moves, the point it moves round, in hundredths] */
const logo = (c, dir) => { const [how, x, y] = c.logo, u = `background-image:url(${dir}/${c.id}/logo.webp)`; return `<div class="sign"><i style="${u}"></i><i class="mv ${how}" style="${u};transform-origin:${x}% ${y}%"></i></div>`; }, SIGHT = 420;
const box = document.getElementById('room'), WAIT = 15000; let now = null;
const post = (type, body = {}) => { try { now?.frame.contentWindow?.postMessage({ core: 1, type, ...body }, '*'); } catch {} };
export const inside = () => now?.card.id || null;
/** open a game. o: { replay, fault, speed, done(result) } · away({ fault }) runs when the player is back */
export function enter(card, away, o = {}) {
  if (now) return; const r = o.replay, f = document.createElement('iframe'), t0 = performance.now(), save = r ? { data: r.save } : vault.open(card), dir = card.beta ? 'beta' : 'games';
  vault.opened(card); now = { card, frame: f, away, replay: r, ready: false, fault: !!o.fault, done: o.done }; const me = now;
  box.innerHTML = card.logo && !r ? `<div class="hold own">${logo(card, dir)}<b>${card.name}</b></div>` : `<div class="hold">${icon(card, settings.night(), 140)}<b>${card.name}</b></div>`; box.hidden = false; document.body.classList.add('in');
  f.title = card.name; f.allow = 'autoplay'; f.src = `${dir}/${card.id}/index.html${r ? '?hand' : ''}`; if (r) { const [w, h] = r.view, s = Math.min(1, innerWidth / w, (innerHeight - 76) / h); f.className = 'again'; f.style.cssText = `width:${w}px;height:${h}px;transform:translate(-50%,0) scale(${s})`; box.insertAdjacentHTML('beforeend', `<div class="bar"><button id="stop">أغلق</button><b>إعادة العطل</b></div>`); box.querySelector('#stop').onclick = () => leave(); }
  me.hear = e => {
    const m = e.data; if (e.source !== f.contentWindow || m?.door !== 1 || now !== me) return;
    if (m.type === 'hello') post('init', { save: save?.data ?? null, saveVer: save?.v ?? card.save, settings: r ? { ...settings.seen(), ...r.settings } : settings.seen(), card, look: r?.look || undefined, open: r?.open, ...r ? { replay: { seed: r.seed, t0: r.t0, log: r.log, speed: o.speed ?? 1 } } : {}, ...o.fault || r?.fault ? { fault: 1 } : {} });
    else if (m.type === 'ready') { me.ready = true; clearTimeout(me.late); const show = () => { if (now !== me) return; box.querySelector('.hold')?.remove(); f.classList.add('on'); f.contentWindow.focus(); }; card.logo && !r ? setTimeout(show, Math.max(0, SIGHT - (performance.now() - t0))) : show(); if (!r) measure.open(card.id, Math.round(performance.now() - t0), o.near); }
    else if (m.type === 'error') broke(m);
    else if (m.type === 'replayed') me.done?.(m.fault);
    else if (r) return;
    else if (m.type === 'save') vault.put(card, m.data, m.label);
    else if (m.type === 'set') { if (['theme', 'muted'].includes(m.k)) settings.set(m.k, m.v); }
    else if (m.type === 'result') { measure.result(card.id, m.v || {}); o.ended?.(); }
    else if (m.type === 'measure') measure.note(card.id, m.name, m.v || {});
    else if (m.type === 'exit') leave();
    else if (m.type === 'bye') { measure.pace(card.id, m.pace); clear(); }
  };
  const broke = e => { const w = r ? null : faults.add(card, e, document.documentElement.dataset.build, me.fault); if (r) me.done?.({ text: e.text }); clear({ fault: w || e }); };
  addEventListener('message', me.hear); me.late = setTimeout(() => !me.ready && now === me && broke({ kind: 'late', text: 'لم تفتح اللعبة خلال 15 ثانية', stack: '', sec: 0 }), WAIT); box.append(f);
}
/** let the game put its things away, then clear the room */
export function leave() { const me = now; if (!me) return; post('close'); setTimeout(() => now === me && clear(), 250); }
function clear(v = {}) { const me = now; if (!me) return; now = null; clearTimeout(me.late); removeEventListener('message', me.hear); me.frame.remove(); box.innerHTML = ''; box.hidden = true; document.body.classList.remove('in'); me.away?.(v); }
settings.on(() => post('settings', { v: settings.seen() }));
