// The screen of the talk: a painted place, the two faces, and one line at a time.
import SAY from './text.js'; import { CHAPTERS } from './story.js';
const CSS = `
.tale{position:absolute;inset:0;z-index:8;background:#140e0b;color:#fff4dc;overflow:hidden;touch-action:manipulation;outline:0}
.tale .sc{position:absolute;inset:0 0 34%;overflow:hidden}.tale .sc i{position:absolute;inset:0;background-size:cover;background-position:50% 0;opacity:0;transition:opacity .7s}
.tale .sc i.on{opacity:1}.tale .sc::after{content:"";position:absolute;inset:0;background:linear-gradient(#140e0b99,transparent 24%,transparent 55%,#140e0b 99%)}
.tale img.p{position:absolute;bottom:0;height:min(78%,560px);opacity:0;transition:opacity .5s,translate .6s;translate:0 14px;filter:drop-shadow(0 4px 14px #0008)}.tale img.p.on{opacity:1;translate:0}.tale img.L{left:max(0px,50% - 270px)}.tale img.F{right:max(0px,50% - 270px);transform:scaleX(-1)}
.tale h2{position:absolute;z-index:1;top:max(var(--sat,0px),14px);inset-inline:0;margin:0;text-align:center;font-size:24px;line-height:1.3;text-shadow:0 1px 10px #000}
.tale .tx{zoom:var(--fs2,1);position:absolute;inset:auto 22px max(var(--sab,0px),18px);min-height:31%;max-width:560px;margin:auto;display:flex;flex-direction:column}
.tale .tx b{font-size:18px;min-height:27px}.tale .tx b.L{color:#ffc873}.tale .tx b.F{color:#8fd6ee}.tale .tx b.T{color:#d9c9ad}
.tale .tx p{flex:1;margin:4px 0 14px;font-size:22px;line-height:1.65;font-weight:700}.tale .tx p.T{color:#e8dcc4}
.tale .tx div{display:flex;gap:10px;align-items:center;justify-content:space-between}.tale .tx button{min-height:48px;padding:0 22px;border-radius:14px;font-size:17px}.tale .go{background:#ffd98c;color:#2b1a0c!important}.tale .sk{color:#d9c9ad!important;padding:0 6px!important}
@media (prefers-reduced-motion:reduce){.tale *{transition:none!important}}`;
const pic = n => `art/${n}.webp`;
/** shows the talk of a chapter: part 0 before the puzzle and 1 after it. The promise ends when the talk is over or passed over */
export function tell(host, i, part) {
  const ch = CHAPTERS[i], lines = part ? ch.after : ch.before, el = document.createElement('div'), both = part && i === CHAPTERS.length - 1, back = { N: ch.scene[part], L: 'scene_warm', F: 'scene_cold', ...(both && { E: 'scene_end' }) }; host.querySelector('.tale')?.remove(); if (!document.getElementById('tale-css')) { const s = document.createElement('style'); s.id = 'tale-css'; s.textContent = CSS; document.head.append(s); }
  el.className = 'tale'; el.tabIndex = -1; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', ch.name); el.innerHTML = `<div class="sc">${Object.entries(back).map(([k, n]) => `<i data-k="${k}" style="background-image:url('${self.door.url(pic(n))}')"></i>`).join('')}<span class="who"></span></div><h2></h2><div class="tx"><b></b><p aria-live="polite"></p><div><button class="sk">${SAY.pass}</button><button class="go">${SAY.next}</button></div></div>`; host.append(el);
  const $ = q => el.querySelector(q); $('h2').textContent = ch.name; let n = 0;
  return new Promise(done => {
    const face = (who, mood) => { const o = $('.who'); if (who === 'N') return o.firstChild?.classList.remove('on'); const old = o.firstChild?.classList.contains(who); const src = pic(`${who === 'L' ? 'layan' : 'fadi'}_${mood || 'calm'}`); if (old) o.firstChild.src = src; else o.innerHTML = `<img class="p ${who}" src="${src}" alt="">`; if (old) o.firstChild.classList.add('on'); else requestAnimationFrame(() => requestAnimationFrame(() => o.firstChild?.classList.add('on'))); };
    const show = () => { const [who, t, mood] = lines[n], wide = !n, end = both && n; el.querySelectorAll('.sc i').forEach(x => x.classList.toggle('on', x.dataset.k === (end ? 'E' : wide || who === 'T' ? 'N' : who))); face(wide || end || who === 'T' ? 'N' : who, mood); $('b').textContent = { L: SAY.names[0], F: SAY.names[1], T: SAY.tape, N: '' }[who]; $('b').className = who; $('p').textContent = t; $('p').className = who; $('.go').textContent = n < lines.length - 1 ? SAY.next : part ? (both ? SAY.theEnd : SAY.goOn) : SAY.begin; };
    const end = () => { el.remove(); done(); }, next = () => ++n < lines.length ? show() : end(); el.onclick = e => { e.target.closest('.sk') ? end() : next(); }; el.onkeydown = e => { if (e.key === 'Escape') end(); else if (e.key === 'ArrowLeft') next(); }; show(); el.focus({ preventScroll: true });
  });
}
