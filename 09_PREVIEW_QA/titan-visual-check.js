// R04.15 geometry signals for one rendered screen (light DOM + open shadow roots).
// Signals are review evidence, not visual approval. Returned as plain JSON.
(() => {
 const roots=[document];for(let i=0;i<roots.length;i++)for(const e of roots[i].querySelectorAll('*'))if(e.shadowRoot)roots.push(e.shadowRoot);
 const vw=innerWidth,vh=innerHeight,rect=e=>e.getBoundingClientRect();
 const visible=e=>{const c=getComputedStyle(e),r=rect(e);return c.display!=='none'&&c.visibility!=='hidden'&&+c.opacity!==0&&r.width>0&&r.height>0};
 const parent=e=>e.parentElement||e.getRootNode()?.host||null;
 const name=e=>e.tagName.toLowerCase()+(e.id?'#'+e.id:'')+(typeof e.className==='string'&&e.className.trim()?'.'+e.className.trim().split(/\s+/).slice(0,2).join('.'):'');
 const all=roots.flatMap(r=>[...r.querySelectorAll('*')]).filter(visible);
 const controls=all.filter(e=>e.matches('button,a[href],input:not([type=hidden]),select,textarea,[role=button]')&&!e.disabled&&!e.closest('[aria-hidden=true]'));
 const out={viewport:{w:vw,h:vh},dir:document.documentElement.dir,controls:controls.length,small:[],clipped:[],outside:[],textOverflow:[],overlap:[],badImages:[],unlabeled:[],horizontalScroll:document.documentElement.scrollWidth>vw+1};
 for(const e of controls){
  const lab=e.labels?.[0]&&e.labels[0].contains(e)?e.labels[0]:null;// wrapping label = touch target and name
  const r=rect(lab??e),n=name(e);
  if(r.width<43.5||r.height<43.5)out.small.push({element:n,w:Math.round(r.width),h:Math.round(r.height)});
  if(!(e.getAttribute('aria-label')||lab?.textContent.trim()||e.textContent.trim()||e.getAttribute('title')||e.querySelector('img[alt]:not([alt=""])')))out.unlabeled.push(n);
  let sx=false,sy=false;
  for(let p=parent(e);p;p=parent(p)){const c=getComputedStyle(p),a=rect(p);
   if(/auto|scroll/.test(c.overflowX))sx=true;if(/auto|scroll/.test(c.overflowY))sy=true;
   if(!sx&&/hidden|clip/.test(c.overflowX)&&(r.left<a.left-2||r.right>a.right+2)){out.clipped.push({element:n,ancestor:name(p),axis:'x'});break}
   if(!sy&&/hidden|clip/.test(c.overflowY)&&(r.top<a.top-2||r.bottom>a.bottom+2)){out.clipped.push({element:n,ancestor:name(p),axis:'y'});break}}
  if(!sx&&(r.left<-2||r.right>vw+2))out.outside.push({element:n,axis:'x'});
 }
 for(const img of all.filter(e=>e.matches('img')))if(img.complete&&img.naturalWidth===0)out.badImages.push(img.getAttribute('src')||name(img));
 const texts=all.filter(e=>e.matches('h1,h2,h3,p,label,button,[role=status],.instruction,.rules,.lead')&&e.textContent.trim());
 for(const e of texts){if(e.scrollWidth>e.clientWidth+3&&e.clientWidth>0&&getComputedStyle(e).overflowX!=='auto')out.textOverflow.push(name(e));}
 const imgs=all.filter(e=>e.matches('img')&&rect(e).width>24);
 for(const e of texts.filter(t=>t.matches('h1,h2,p,[role=status],.instruction,.rules,.lead')))for(const img of imgs){
  if(img.getRootNode()!==e.getRootNode()||e.contains(img)||img.contains(e))continue;
  const a=rect(e),b=rect(img),w=Math.min(a.right,b.right)-Math.max(a.left,b.left),h=Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top);
  if(w>8&&h>8)out.overlap.push({text:name(e),image:img.getAttribute('src')?.split('/').pop()||name(img)});
 }
 for(const k of ['small','clipped','outside','textOverflow','overlap','badImages','unlabeled'])out[k]=out[k].slice(0,25);
 out.blocking=out.clipped.length+out.outside.length+out.badImages.length+out.textOverflow.length+(out.horizontalScroll?1:0);
 out.review=out.small.length+out.overlap.length+out.unlabeled.length;
 return out;
})()
