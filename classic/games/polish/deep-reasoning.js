/* Draw only the stated premise relationship. Original premises and all four
   conclusions remain visible; no answer index enters this presentation layer. */
(() => {
 if(new URLSearchParams(location.search).get('game')!=='deduce')return;
 const stage=document.getElementById('stage');
 const icons={
  bird:'<path d="M8 26q10-17 22-5 12-12 22 5-13-5-22 9-9-14-22-9Z"/><path d="m32 22 5-7 5 8M21 35l-4 7m10-4-1 5"/>',
  wing:'<path d="M8 35C12 14 32 7 53 12L40 24l6 2-14 9 4 3-20 7Z"/><path d="m17 36 28-19"/>',
  lamp:'<path d="M22 34c-15-13-5-29 9-29s24 16 9 29l-3 8H25ZM25 47h12m-10 5h8M31 2V0M10 8 7 5m45 3 3-3M6 22H2m54 0h4"/>',
  plug:'<rect x="12" y="18" width="36" height="27" rx="5"/><path d="M23 18V9m14 9V9M20 32h7m9-4v8M29 45v9"/>',
  square:'<rect x="12" y="10" width="36" height="36" rx="2"/>',
  quad:'<path d="m12 15 31-6 9 34-42 4Z"/>',
  stamp:'<path d="M11 24h40v24H11ZM11 24l20 15 20-15M22 17h18M27 5h8v8h-8Z"/>',
  lock:'<rect x="15" y="24" width="32" height="27" rx="4"/><path d="M22 24V15a9 9 0 0 1 18 0v9M31 35v7"/>',
  rain:'<path d="M15 30C0 28 9 8 23 16c3-17 27-13 27 1 14 2 10 16-1 16H15ZM19 39l-3 7m16-7-3 7m16-7-3 7"/>',
  road:'<path d="m19 5-8 48M43 5l8 48M31 9v8m0 8v8m0 8v8M5 35q7-4 14 0m23 4q7-4 14 0"/>',
  book:'<path d="M8 12q12-6 23 0 12-6 23 0v36q-12-6-23 0-11-6-23 0ZM31 12v36M13 29l6-7 7 7m10 6h12m-12 6h12"/>',
  child:'<circle cx="31" cy="14" r="8"/><path d="M20 46V33a11 11 0 0 1 22 0v13M20 34l-9 8m31-8 9 8M26 46v8m10-8v8"/>'
 };
 const configurations=[
  ['النوارس',[['bird','نوارس'],['bird','طيور'],['wing','أجنحة']],'كل'],
  ['المصباح',[['lamp','المصباح مضاء'],['plug','البطارية موصولة']],'إذا'],
  ['مربع',[['square','مربع'],['quad','رباعي الأضلاع']],'إذا'],
  ['الرسائل',[['stamp','رسالة مختومة'],['lock','رسالة سرية']],'كل'],
  ['المطر',[['rain','هطول المطر'],['road','طريق مبتل']],'إذا'],
  ['الكتب',[['book','كتاب مصور'],['child','مناسب للأطفال']],'كل مصور']
 ];
 function decorate(){
  const facts=stage.querySelector('.deduction-facts');if(!facts||facts.parentElement.querySelector('.deduction-model'))return;
  const config=configurations.find(([key])=>facts.textContent.includes(key));if(!config)return;
  const model=document.createElement('div');model.className='deduction-model';model.setAttribute('aria-hidden','true');
  config[1].forEach(([icon,label],i)=>{
   if(i){const link=document.createElement('span');link.className='deduction-link';link.innerHTML='<small>'+config[2]+'</small><svg viewBox="0 0 44 24"><path d="M40 12H4m9-8L4 12l9 8"/></svg>';model.append(link);}
   const node=document.createElement('div');node.className='deduction-node';node.innerHTML='<svg viewBox="0 0 62 58">'+icons[icon]+'</svg><span>'+label+'</span>';model.append(node);
  });facts.before(model);
 }
 const observer=new MutationObserver(decorate);observer.observe(stage,{childList:true,subtree:true});addEventListener('pagehide',()=>observer.disconnect(),{once:true});decorate();
})();
