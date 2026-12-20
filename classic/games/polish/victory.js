/* Advancement uses the existing next/replay action; never writes scores/levels. */
(() => {
 const mark='<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="27"/><path d="m18 32 10 10 19-21"/></svg>';
 function flash(host){
  if(!host?.isConnected)return;
  const badge=document.createElement('div');badge.className='classic-victory';badge.innerHTML=mark;
  badge.setAttribute('aria-hidden','true');host.append(badge);
  const timer=setTimeout(()=>badge.remove(),1500);
  cleanup.push(()=>{clearTimeout(timer);badge.remove();});
 }
 function queue(host,advance){
  host.querySelector('.classic-advance')?.remove();
  const line=document.createElement('div');line.className='classic-advance';
  const text=document.createElement('span');text.setAttribute('role','status');
  const stay=document.createElement('button');stay.type='button';stay.textContent='ابقَ هنا';
  line.append(text,stay);host.append(line);let left=4,active=true;
  const show=()=>{text.textContent='التحدي التالي خلال '+left+' ثوانٍ';};show();
  const cancel=()=>{active=false;clearInterval(timer);line.remove();};
  const timer=setInterval(()=>{
   if(!active||!host.isConnected){cancel();return;}
   if(document.hidden||DX.clock.paused()||document.querySelector('dialog[open]')||document.documentElement?.dataset?.shellDialog)return;
   if(--left===0){cancel();advance();return;}show();
  },1000);
  stay.onclick=cancel;cleanup.push(cancel);
  return cancel;
 }
 window.ClassicVictory={flash,queue,result(host,won,id){
  if(!won)return;
  const result=host.querySelector('.res');if(!result)return;flash(result);
  // Personal decks/lists end at their result; no automatic empty review loop.
  if(['cards','mylist'].includes(id))return;
  queue(result,()=>{if(result.isConnected)host.querySelector('#ag')?.click();});
 }};
})();
