// MINDLAB VI — G5 · W10 confirmation / warning dialog (Concept C, The Harmony Core).
// Replaces the browser's confirm() where the app asks before acting. Contract:
//  • native <dialog> + showModal(): focus is contained, the page behind is inert, Escape = cancel;
//  • title via aria-labelledby, consequence text via aria-describedby; live Arabic text, art is decorative;
//  • destructive tone (W10 warning badge): focus starts on «إلغاء», so Enter never destroys by accident; the
//    action itself stays a second, explicit press (the button that opened the dialog was the first);
//  • focus returns to the control that opened it; resolves false on any dismissal;
//  • no <dialog> support → falls back to the browser's confirm() with the same text.
const ART=name=>new URL('./art/g5/'+name+'.webp',import.meta.url).href;
let seq=0;
const CSS=`.g5-confirm{max-inline-size:min(92vw,420px);border:1px solid #C59B38;border-radius:20px;padding:20px 18px 16px;background:#FAF7F0 url(%s) center/cover;color:#261E16;box-shadow:0 18px 48px rgba(38,30,22,.28);text-align:center}
.g5-confirm::backdrop{background:rgba(38,30,22,.42)}
.g5-confirm h2{margin:6px 0 4px;font-size:1.15rem;color:#261E16}
.g5-confirm p{margin:0 0 14px;color:#3F3021;line-height:1.6}
.g5-confirm-badge{display:block;margin-inline:auto}
.g5-confirm-actions{display:flex;flex-wrap:wrap;gap:10px;justify-content:center}
.g5-confirm-actions button{display:inline-flex;align-items:center;gap:8px;min-block-size:48px;min-inline-size:120px;padding:6px 16px;border-radius:14px;font:inherit;font-weight:700;cursor:pointer;border:1px solid #C59B38}
.g5-confirm-primary{background:#1F6E6E;color:#FAF7F0;border-color:#1F6E6E}
.g5-confirm-danger{background:#8A2E1F;color:#FAF7F0;border-color:#8A2E1F}
.g5-confirm-secondary{background:#F3EDE0;color:#261E16}
.g5-confirm-actions button:focus-visible{outline:3px solid #C59B38;outline-offset:2px}
.g5-confirm[open]{animation:g5-dlg 200ms cubic-bezier(.22,1,.36,1) both}
@keyframes g5-dlg{from{opacity:0;transform:scale(.97)}to{opacity:1;transform:none}}
@media (prefers-reduced-motion:reduce){.g5-confirm[open]{animation:g5-dlg-fade 150ms linear both}}
html[data-motion=reduce] .g5-confirm[open]{animation:g5-dlg-fade 150ms linear both}
@keyframes g5-dlg-fade{from{opacity:0}to{opacity:1}}
html[data-contrast=high] .g5-confirm{background:#FAF7F0;border:2px solid #261E16}`;
function style(doc){if(doc.getElementById('g5-confirm-css'))return;const st=doc.createElement('style');st.id='g5-confirm-css';st.textContent=CSS.replace('%s',ART('W10_UI_SECTION_DIVIDER')).replace(/background:#FAF7F0 url\([^)]*\) center\/cover/,'background:#FAF7F0');doc.head.append(st)}
export function confirmAction({doc=document,win=window,title,body,confirmLabel='تأكيد',cancelLabel='إلغاء',tone='confirm'}={}){
 const opener=doc.activeElement;style(doc);
 const d=doc.createElement('dialog');
 if(typeof d.showModal!=='function')return Promise.resolve(!!win.confirm(title+'\n'+(body??'')));
 const id='g5-dlg-'+(++seq);d.className='g5-confirm';d.dataset.tone=tone;d.setAttribute('aria-labelledby',id+'-t');d.setAttribute('aria-describedby',id+'-b');
 if(tone==='warning')d.setAttribute('role','alertdialog');
 const badge=doc.createElement('img');badge.className='g5-confirm-badge';badge.alt='';badge.width=56;badge.height=56;badge.src=ART(tone==='warning'?'W10_UI_WARNING_BADGE':'W10_UI_CONFIRM_SEAL');
 const h=doc.createElement('h2');h.id=id+'-t';h.textContent=title;
 const p=doc.createElement('p');p.id=id+'-b';p.textContent=body??'';
 const row=doc.createElement('div');row.className='g5-confirm-actions';
 const mk=(label,answer,art,cls)=>{const b=doc.createElement('button');b.type='button';b.className=cls;b.dataset.answer=answer;const i=doc.createElement('img');i.alt='';i.width=26;i.height=26;i.src=ART(art);b.append(i,doc.createTextNode(label));return b};
 const yes=mk(confirmLabel,'yes','W10_UI_CONFIRM_SEAL',tone==='warning'?'g5-confirm-danger':'g5-confirm-primary');
 const no=mk(cancelLabel,'no','W10_UI_CANCEL_EMBLEM','g5-confirm-secondary');
 row.append(yes,no);d.append(badge,h,p,row);doc.body.append(d);
 return new Promise(resolve=>{
  let done=false;const finish=v=>{if(done)return;done=true;win.removeEventListener?.('hashchange',leave);win.removeEventListener?.('pagehide',leave);try{d.close()}catch{}d.remove();try{opener?.focus?.({preventScroll:true})}catch{}resolve(v)};
  // Leaving the page (back gesture, hash route) answers «no»: a question never outlives its screen.
  const leave=()=>finish(false);win.addEventListener('hashchange',leave,{once:true});win.addEventListener('pagehide',leave,{once:true});
  yes.addEventListener('click',()=>finish(true));no.addEventListener('click',()=>finish(false));
  d.addEventListener('cancel',e=>{e.preventDefault();finish(false)});
  d.addEventListener('close',()=>finish(false));
  try{d.showModal()}catch{d.remove();resolve(!!win.confirm(title+'\n'+(body??'')));return}
  (tone==='warning'?no:yes).focus({preventScroll:true});
 });
}
