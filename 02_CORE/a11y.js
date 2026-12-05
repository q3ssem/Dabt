// R04.21 — accessibility helpers (TITAN).
// - auditAccessibility(root): labels, names, touch size, colour-only state, focusability.
// - safeLabel(): accessible names must never reveal a hidden solution.
// - rovingFocus(): arrow-key navigation for grids where keyboard play makes sense.
const norm=s=>String(s??'').normalize('NFKC').replace(/[ً-ْـ]/g,'').toLowerCase().trim();
export function safeLabel(label,secrets=[]){
 const n=norm(label);
 for(const s of secrets){const x=norm(s);if(x.length>=2&&n.includes(x))return {ok:false,reason:'label reveals protected value'};}
 return {ok:true,label:String(label)};
}
export function auditAccessibility(root,{secrets=[],minTarget=44}={}){
 const doc=root.ownerDocument??root,win=doc.defaultView,findings=[];
 const items=[...root.querySelectorAll('button,a[href],input:not([type=hidden]),select,textarea,[role=button],[role=gridcell],[tabindex]')];
 for(const e of items){
  const name=(e.getAttribute('aria-label')||(e.tagName==='IMG'?e.getAttribute('alt'):'')||e.labels?.[0]?.textContent||e.getAttribute('aria-labelledby')&&doc.getElementById(e.getAttribute('aria-labelledby'))?.textContent||e.textContent||e.getAttribute('title')||e.querySelector?.('img[alt]')?.alt||'').trim();
  const id=e.id?'#'+e.id:e.tagName.toLowerCase()+(e.className&&typeof e.className==='string'?'.'+e.className.split(/\s+/)[0]:'');
  if(!name)findings.push({rule:'no-accessible-name',element:id});
  else if(!safeLabel(name,secrets).ok)findings.push({rule:'label-reveals-solution',element:id});
  const r=(e.labels?.[0]&&e.labels[0].contains(e)?e.labels[0]:e).getBoundingClientRect();// a wrapping label is the touch targetif(r.width&&(r.width<minTarget-0.5||r.height<minTarget-0.5))findings.push({rule:'small-target',element:id,w:Math.round(r.width),h:Math.round(r.height)});
  const st=e.getAttribute('aria-pressed')??e.getAttribute('aria-checked')??e.getAttribute('aria-selected');
  if(e.dataset?.state!==undefined&&st===null&&!/\S/.test(e.getAttribute('aria-label')??''))findings.push({rule:'state-by-colour-only',element:id});
  if(e.tabIndex<0&&!e.disabled&&!e.closest('[role=grid],[role=toolbar],[role=listbox],[role=radiogroup],[role=tablist]')&&e.getAttribute('aria-hidden')!=='true'&&e.matches('button,a[href],input,select,textarea'))findings.push({rule:'not-focusable',element:id});
 }
 if(win&&!doc.documentElement.lang)findings.push({rule:'missing-lang'});
 return {pass:findings.length===0,checked:items.length,findings};
}
export function rovingFocus(container,{selector='[role=gridcell],button',columns,signal}){
 const cells=()=>[...container.querySelectorAll(selector)].filter(e=>!e.disabled);
 const set=i=>{const c=cells();c.forEach((e,j)=>e.tabIndex=j===i?0:-1);c[i]?.focus();};
 const start=cells();start.forEach((e,j)=>e.tabIndex=j===0?0:-1);
 container.addEventListener('keydown',e=>{
  const c=cells(),i=c.indexOf(e.target);if(i<0)return;
  const rtl=getComputedStyle(container).direction==='rtl';
  const step={ArrowRight:rtl?-1:1,ArrowLeft:rtl?1:-1,ArrowDown:columns,ArrowUp:-columns,Home:-i,End:c.length-1-i}[e.key];
  if(step===undefined)return;e.preventDefault();set(Math.min(c.length-1,Math.max(0,i+step)));
 },{signal});
}
