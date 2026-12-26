// خزانة المخطوطات: سبع مخطوطات، كل واحدة ثلاث قطع ممزقة. القطعة لمن حلّ التشابتر بنفسه، وإذا اكتملت الثلاث التحمت بخيط ذهبي
import { OLD } from './old/text.mjs'; export { OLD };
export const file = (p, small) => new URL(`old/${small ? 'th' : 'old'}_${p + 1}.webp`, import.meta.url).href;
/** المخطوطة والقطعة من رقم التشابتر */
export const place = n => [(n - 1) / 3 | 0, (n - 1) % 3];
const seeded = s => () => (s = Math.imul(s ^ s >>> 15, 2246822507) + 0x6D2B79F5 | 0, ((s ^ s >>> 13) >>> 0) / 4294967296);
/** خطوط التمزق وأشكال القطع بالمئة. الشكل يتناوب: قطعتا عرض، أو قطعة فوق واثنتان تحت */
const CUT = OLD.map((_, p) => {
  const r = seeded(p * 7919 + 31), line = (a, b, wob) => { const o = []; let w = 0; for (let i = 0; i <= 26; i++) { const t = i / 26, e = Math.sin(t * Math.PI); w = w * .72 + (r() - .5) * wob; const n = (w + (r() - .5) * 1.1) * (e * .7 + .3), dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy); o.push([a[0] + dx * t - dy / L * n, a[1] + dy * t + dx / L * n]); } return o; }, off = (l, x, y) => l.map(q => [q[0] + x * (.45 + r() * .9), q[1] + y * (.45 + r() * .9)]), rev = l => [...l].reverse();
  if (p % 2) { const a = line([0, 38 + r() * 8], [100, 36 + r() * 10], 3.4), m = 13, v = line(a[m], [44 + r() * 14, 100], 3); v[0] = a[m]; const L = a.slice(0, m + 1), R = a.slice(m); const make = (d) => { const s = d ? off : l => l; return [[[0, 0], [100, 0], ...rev(s(a, 0, .8))], [...s(L, 0, -.8), ...s(v, 1.1, 0), [0, 100]], [...s(R, 0, -.8), [100, 100], ...rev(s(v, -1.1, 0))]]; }; return { seams: [a, v], img: make(0), rim: make(1), out: [[0, -1.4, -.8], [-2, .8, -1.2], [2, 1, 1.3]] }; }
  const a = line([0, 26 + r() * 10], [100, 30 + r() * 10], 3.4), b = line([0, 60 + r() * 8], [100, 56 + r() * 10], 3.4), make = d => { const s = d ? off : l => l; return [[[0, 0], [100, 0], ...rev(s(a, 0, .8))], [...s(a, 0, -.8), ...rev(s(b, 0, .8))], [...s(b, 0, -.8), [100, 100], [0, 100]]]; };
  return { seams: [a, b], img: make(0), rim: make(1), out: [[.6, -1.6, 1], [-1.2, 0, -1.1], [.4, 1.6, .8]] };
});
const poly = l => `polygon(${l.map(q => `${q[0].toFixed(2)}% ${q[1].toFixed(2)}%`).join(',')})`;
const CSS = `
.lf{position:relative;aspect-ratio:2/3;display:block}.lf .gh{position:absolute;inset:0;border-radius:3px;background:#0004;box-shadow:inset 0 0 0 1.5px #d7a24a55}
.lf .pc{position:absolute;inset:0;transition:transform .7s cubic-bezier(.3,1.3,.5,1);filter:drop-shadow(0 2px 3px #0009)}.lf .pc i{position:absolute;inset:0}.lf .rm{background:#fff3d6;transition:opacity .6s}.lf .im{background-size:100% 100%}
.lf svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none}.lf.one .pc{transform:none!important}.lf.one .rm{opacity:0}.lf path{fill:none;stroke-linecap:round;stroke-linejoin:round;vector-effect:non-scaling-stroke}.lf:not(.one) path{opacity:0}
.st.ol{background:radial-gradient(circle at 50% 38%,#6b3f22,#2b160b 78%);color:#fff0cf}.st.ol.night{background:radial-gradient(circle at 50% 38%,#4a3044,#150d1a 78%)}
.ol .gr{position:absolute;inset:calc(max(var(--stop,env(safe-area-inset-top)),0px) + var(--hw)*.307 + 6px) 8px calc(max(var(--sbottom,env(safe-area-inset-bottom)),12px) + 4px);display:flex;flex-wrap:wrap;justify-content:center;align-content:space-evenly;gap:0 min(4vw,26px)}.ol .gr button{--h:min(40vw,(100dvh - 250px)/3,270px);width:calc(var(--h)*2/3 + 8px);display:grid;justify-items:center;gap:3px}.ol .gr .lf{height:var(--h)}.ol .gr small{font-size:14px;line-height:20px;white-space:nowrap}.ol .gr .no .gh::after{content:"؟";position:absolute;inset:0;display:grid;place-items:center;font-size:34px;color:#e9c88a66}
/* */.ol .nv button{min-height:48px;padding:0 20px}.ol .nv{position:absolute;z-index:3;inset:auto 0 max(var(--sbottom,env(safe-area-inset-bottom)),10px);display:flex;justify-content:center;gap:10px}
.fd h2{position:absolute;inset:max(var(--stop,env(safe-area-inset-top)),14px) 12px auto;margin:0;text-align:center;font-size:24px;line-height:1.3;transition:opacity .5s}.fd h2 small{display:block;font-size:16px;font-weight:400;opacity:.9}
.fd .bd{position:absolute;inset:calc(max(var(--stop,env(safe-area-inset-top)),14px) + 66px) 0 calc(max(var(--sbottom,env(safe-area-inset-bottom)),10px) + 186px);display:grid;place-items:center;touch-action:none}.fd .bd .lf{height:100%;max-width:92vw;cursor:zoom-in;transition:transform .35s}.fd .bd .lf.zm{cursor:grab;z-index:5}
.fd .tl{position:absolute;inset:77% 10% 8%;display:grid;place-items:center;font-size:clamp(17px,2.8vh,26px);color:#5a2c10;opacity:0;transition:opacity .9s;pointer-events:none}
.st.fd .tx{position:absolute;inset:auto 22px calc(max(var(--sbottom,env(safe-area-inset-bottom)),10px) + 72px);height:104px;display:grid;place-items:center;max-width:560px;margin:auto;text-align:center;font-size:19px;line-height:1.65;opacity:0;transition:opacity .9s}@media (max-height:700px){.st.fd .tx{font-size:17px;line-height:1.5;height:84px}.fd .bd{bottom:calc(max(var(--sbottom,env(safe-area-inset-bottom)),10px) + 160px)}}
.st.fd .tl.on,.st.fd .tx.on{opacity:1}
.st.fd .big{position:absolute;inset:auto 0 max(var(--sbottom,env(safe-area-inset-bottom)),10px);margin:auto;width:min(230px,70vw);min-height:56px;opacity:0;pointer-events:none;transition:opacity .5s}.st.fd .big.on{opacity:1;pointer-events:auto}
.ol .sh{position:absolute;inset:-12%;border-radius:50%;background:radial-gradient(#ffe9a0dd,#ffc84a55 40%,transparent 68%);opacity:0;pointer-events:none}`;
export function css() { if (document.getElementById('old-css')) return; const s = document.createElement('style'); s.id = 'old-css'; s.textContent = CSS; document.head.append(s); }
/** ورقة المخطوطة p وفيها القطع have (ثلاثة أعلام). one: ملتحمة */
export function leaf(p, have, { small, one = have.every(Boolean) } = {}) {
  const c = CUT[p], d = l => 'M' + l.map(q => q.map(v => v.toFixed(2)).join(' ')).join('L'), w = small ? [3, 1.4] : [7, 2.6];
  return `<div class="lf${one ? ' one' : ''}"><div class="gh"></div>${have.map((h, i) => { const [x, y, r] = c.out[i]; return h ? `<div class="pc" data-i="${i}" style="transform:translate(${x}%,${y}%) rotate(${r}deg)"><i class="rm" style="clip-path:${poly(c.rim[i])}"></i><i class="im" style="clip-path:${poly(c.img[i])};background-image:url('${file(p, small)}')"></i></div>` : ''; }).join('')}<svg viewBox="0 0 100 100" preserveAspectRatio="none">${c.seams.map(l => `<path d="${d(l)}" stroke="#7a4a10" stroke-width="${w[0]}" stroke-opacity=".55"/><path d="${d(l)}" stroke="#ffd45e" stroke-width="${w[1]}"/>`).join('')}</svg></div>`;
}
/** يكبّر الورقة بلمسة، ويحرّكها السحب */
function zoom(lf) {
  let z = 1, x = 0, y = 0, q = null, moved = 0; const set = () => { lf.classList.toggle('zm', z > 1); lf.style.transform = z > 1 ? `translate(${x}px,${y}px) scale(${z})` : ''; }, box = lf.parentElement;
  box.onpointerdown = e => { q = [e.clientX, e.clientY]; moved = 0; box.setPointerCapture?.(e.pointerId); }; box.onpointermove = e => { if (!q) return; const dx = e.clientX - q[0], dy = e.clientY - q[1]; moved += Math.hypot(dx, dy); if (z > 1) { const mx = lf.offsetWidth * .62, my = lf.offsetHeight * .62; x = Math.max(-mx, Math.min(mx, x + dx)); y = Math.max(-my, Math.min(my, y + dy)); lf.style.transition = 'none'; set(); } q = [e.clientX, e.clientY]; };
  box.onpointerup = e => { q = null; lf.style.transition = ''; if (moved > 9) return; if (z > 1) { z = 1; x = y = 0; } else { const b = lf.getBoundingClientRect(); z = 2.2; x = (b.left + b.width / 2 - e.clientX) * 1.2; y = (b.top + b.height / 2 - e.clientY) * 1.2; } set(); };
}
/** شاشة المخطوطة. fly رقم القطعة التي وُجدت الآن. تنتهي بالزر */
export function show($, p, have, { fly = -1, snd, go = 'رجوع' } = {}) {
  return new Promise(done => {
    const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, all = have.every(Boolean), new1 = fly >= 0, lf = $('.lf'), btn = $('.big'), T = [], at = (ms, f) => T.push(setTimeout(f, calm ? 0 : ms)), read = () => { if (all) { $('.tl').classList.add('on'); $('.tx').classList.add('on'); } btn.classList.add('on'); }; btn.textContent = go; btn.onclick = () => { T.forEach(clearTimeout); done(); }; zoom(lf);
    if (!new1) return read(); const pc = lf.querySelector(`.pc[data-i="${fly}"]`), to = pc.style.transform;
    if (!calm) pc.animate([{ transform: 'translate(0,70%) rotate(24deg) scale(.3)', opacity: 0 }, { transform: 'translate(0,12%) rotate(-9deg) scale(1.22)', opacity: 1, offset: .38 }, { transform: 'translate(0,9%) rotate(-5deg) scale(1.2)', offset: .62 }, { transform: to, opacity: 1 }], { duration: 2100, delay: 450, fill: 'backwards', easing: 'cubic-bezier(.4,0,.3,1)' });
    at(900, () => { snd?.tone(659, .8, .08); snd?.tone(988, 1, .05, .12); }); at(2500, () => { snd?.cut('hit', { len: .12, vol: .3, rate: 1.7 }); navigator.vibrate?.(12); });
    if (!all) return at(2700, () => { $('.tx').classList.add('on'); btn.classList.add('on'); });
    const ps = [...lf.querySelectorAll('path')], sh = $('.sh'); at(3000, () => { lf.classList.add('one'); snd?.cut('hit', { len: .2, vol: .35, rate: .9 }); ps.forEach((e, i) => { const L = 400; if (!calm) e.animate([{ strokeDasharray: `0 ${L}` }, { strokeDasharray: `${L} ${L}` }], { duration: 1900, delay: 350 + (i >> 1) * 550, fill: 'backwards', easing: 'ease-in-out' }); }); [392, 494, 587, 784, 988].forEach((f, i) => snd?.tone(f, 1.3, .1, .4 + i * .3)); });
    at(5400, () => { if (!calm) sh.animate([{ opacity: 0 }, { opacity: 1, offset: .3 }, { opacity: 0 }], { duration: 1500 }); $('h2').firstChild.textContent = 'اكتملت المخطوطة'; read(); });
  });
}
