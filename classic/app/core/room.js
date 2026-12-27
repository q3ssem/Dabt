// The sign turns until every file of the game is here, not for a set time.
// The room a game is played in: a closed frame. If what is inside breaks, the room is cleared and the house still stands.
import { vault } from './vault.js'; import { settings } from './settings.js'; import { measure, faults } from './records.js'; import { icon } from './ui.js';
/** a puzzle's own sign: a still half and a moving half on one picture. logo in the card: [how it moves, the point it moves round, in hundredths] */
const logo = (c, dir) => { const [how, x, y] = c.logo, u = `background-image:url(${dir}/${c.id}/logo.webp)`; return `<div class="sign"><i style="${u}"></i><i class="mv ${how}" style="${u};transform-origin:${x}% ${y}%"></i></div>`; }, SIGHT = 420;
/** the sign, the name, a bar that fills with the files that came, and after a while a way back */
const face = (card, dir, own) => `<div class="hold${own ? ' own' : ''}">${own ? `<div class="till">${icon(card, settings.night(), 140)}${logo(card, dir)}</div>` : icon(card, settings.night(), 140)}<b>${card.name}</b><em class="load" role="progressbar" aria-label="تحميل"><i></i></em><button class="quit">رجوع</button></div>`;
const box = document.getElementById('room'), WAIT = 15000; let now = null;
const post = (type, body = {}) => { try { now?.frame.contentWindow?.postMessage({ core: 1, type, ...body }, '*'); } catch {} };
export const inside = () => now?.card.id || null;
/** open a game. o: { replay, fault, speed, done(result) } · away({ fault }) runs when the player is back */
export function enter(card, away, o = {}) {
  if (now) return; const r = o.replay, f = document.createElement('iframe'), t0 = performance.now(), save = r ? { data: r.save } : vault.open(card), dir = card.beta ? 'beta' : 'games';
  vault.opened(card); now = { card, frame: f, away, replay: r, ready: false, fault: !!o.fault, done: o.done }; const me = now;
  const sign = () => { box.insertAdjacentHTML('beforeend', face(card, dir, card.logo && !r)); box.querySelector('.hold:last-child .quit').onclick = () => leave(); const t = box.querySelector('.hold:last-child .till'); if (t) { /* the icon is here already; the sign takes its place when it has come */ const i = new Image(); i.onload = () => t.classList.add('come'); i.src = `${dir}/${card.id}/logo.webp`; if (i.complete && i.naturalWidth) i.onload(); } }; box.innerHTML = ''; sign(); box.hidden = false; document.body.classList.add('in');
  f.title = card.name; f.allow = 'autoplay'; f.src = `${dir}/${card.id}/index.html${r ? '?hand' : ''}`; if (r) { const [w, h] = r.view, s = Math.min(1, innerWidth / w, (innerHeight - 76) / h); f.className = 'again'; f.style.cssText = `width:${w}px;height:${h}px;transform:translate(-50%,0) scale(${s})`; box.insertAdjacentHTML('beforeend', `<div class="bar"><button id="stop">أغلق</button><b>إعادة العطل</b></div>`); box.querySelector('#stop').onclick = () => leave(); }
  /* the door opens when two things are true: the game says it is ready, and every file it needs has come */
  let here = !!r || !o.need, shown = false, coming = null; const names = l => { l = [...l]; return l.slice(0, 3).join('، ') + (l.length > 3 ? ` و${l.length - 3} غيرها` : ''); }; const late = () => { clearTimeout(me.late); me.late = setTimeout(() => !shown && now === me && broke({ kind: 'late', text: 'لم تكتمل ملفات اللعبة: مرت 15 ثانية بلا أي ملف جديد' + (coming?.size ? `. لم يصل: ${names(coming)}` : ''), stack: '', sec: 0 }), WAIT); };
  const away2 = () => { const h = box.querySelector('.hold'); if (!h) return; h.classList.add('gone'); setTimeout(() => h.remove(), 200); };
  const show = () => { if (shown || !here || !me.ready || now !== me) return; shown = true; clearTimeout(me.late); setTimeout(() => { if (now !== me) return; away2(); f.classList.add('on'); f.contentWindow.focus(); }, card.logo && !r ? Math.max(0, SIGHT - (performance.now() - t0)) : 0); if (!r) measure.open(card.id, Math.round(performance.now() - t0), o.near); };
  if (!here) o.need((v, l) => { if (now !== me || shown) return; coming = l; late(); const i = box.querySelector('.load i'); if (i) i.style.width = v * 100 + '%'; }).then(bad => { if (now !== me) return; if (bad.length) return broke({ kind: 'late', text: `لم تصل ${bad.length} من ملفات اللعبة: ${names(bad)}`, stack: '', sec: 0 }); here = true; show(); }, () => { here = true; show(); });
  me.hear = e => {
    const m = e.data; if (e.source !== f.contentWindow || m?.door !== 1 || now !== me) return;
    if (m.type === 'hello') post('init', { save: save?.data ?? null, saveVer: save?.v ?? card.save, settings: r ? { ...settings.seen(), ...r.settings } : settings.seen(), card, look: r?.look || undefined, open: r?.open, ...r ? { replay: { seed: r.seed, t0: r.t0, log: r.log, speed: o.speed ?? 1 } } : {}, ...o.fault || r?.fault ? { fault: 1 } : {} });
    else if (m.type === 'ready') { me.ready = true; show(); }
    else if (m.type === 'busy') { if (!shown || r) return; if (m.v) { if (!box.querySelector('.hold')) { sign(); box.querySelector('.hold').classList.add('wait'); } } else away2(); }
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
  addEventListener('message', me.hear); late(); box.append(f);
}
/** let the game put its things away, then clear the room */
export function leave() { const me = now; if (!me) return; post('close'); setTimeout(() => now === me && clear(), 250); }
function clear(v = {}) { const me = now; if (!me) return; now = null; clearTimeout(me.late); removeEventListener('message', me.hear); me.frame.remove(); box.innerHTML = ''; box.hidden = true; document.body.classList.remove('in'); me.away?.(v); }
settings.on(() => post('settings', { v: settings.seen() }));
