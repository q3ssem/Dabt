import {helpers} from './helpers.mjs';
export function mountView(c){const {root,d}=c,{el,img,button,feedback}=helpers(c);const main=root.querySelector('main');const head=el('section','head'),intro=el('div','intro');intro.append(el('div','eyebrow','مختبر العقل · المستوى العميق'),el('h1','',d.title),el('p','rule','استنتج أربعة أرقام مختلفة. اجمع العددين في كل نقش لمعرفة عدد أرقامه الموجودة في الرمز، ثم حدّد مواضعها.'));head.append(intro,img(d.leader+'_full.png','hero','الشخصية القائدة'));intro.querySelector('.eyebrow').textContent='';const tools=el('section','tools');tools.append(button('تلميح',{type:'hint'}),button('إعادة',{type:'reset'}));const content=el('div','lock-content');content.tabIndex=0;const lock=el('section','lock');const b=button('',{type:'check'},'lockbutton');b.dataset.test='check';b.setAttribute('aria-label','فتح القفل');const art=img('lock_4_closed.png','lockart'),code=el('div','code');code.dir='ltr';const digits=Array.from({length:d.digits},()=>el('span','digit','–'));code.append(...digits);b.append(art,code);lock.append(b);const clues=el('section','clues');const labels=el('div','cluerow labels');['النقش','صحيح الموضع','خطأ الموضع'].forEach(t=>labels.append(el('span','',t)));clues.append(labels);for(const x of d.clues){let row=el('div','cluerow'),num=el('span','cluenum',x.g.join(' '));num.dir='ltr';row.append(num,el('span','',String(x.fb[0])),el('span','',String(x.fb[1])));clues.append(row)}content.append(lock,clues);const pad=el('section','pad');pad.dir='ltr';const keys=[];for(let i=1;i<=9;i++){keys[i]=button(String(i),{type:'digit',value:i});keys[i].dataset.test='digit'+i;pad.append(keys[i])}const erase=button('⌫',{type:'erase'});erase.dataset.test='erase';erase.setAttribute('aria-label','مسح الرقم الأخير');keys[0]=button('0',{type:'digit',value:0});keys[0].dataset.test='digit0';pad.append(erase,keys[0],el('span','lock-invite','المس القفل لفتحه'));const msg=el('section','feedback');msg.setAttribute('role','status');main.append(head,tools,content,pad,msg);
 // A lock tumbler seats only after a new valid digit, never on a restored game,
 // rejected key or undo. Logic, input and the accessible value update immediately.
 const motionQuery=c.doc.defaultView.matchMedia('(prefers-reduced-motion: reduce)');
 let tumbler=null;
 const stopTumbler=()=>{tumbler?.cancel();tumbler=null};
 c.signal.addEventListener('abort',stopTumbler,{once:true});
 c.doc.addEventListener('visibilitychange',()=>{if(c.doc.hidden)stopTumbler()},{signal:c.signal});
 motionQuery.addEventListener('change',()=>{if(motionQuery.matches)stopTumbler()},{signal:c.signal});
 let prev=false;return {head:intro.querySelector('.eyebrow'),tools,update(s,a,out,won){
 stopTumbler();if(prev!==won){art.src=c.asset(won?'lock_4_open.png':'lock_4_closed.png');prev=won}digits.forEach((e,i)=>{const value=String(s.state.code[i]??'–');if(e.textContent!==value){
 e.textContent=value;
 if(a?.type==='digit' && out?.ok && !won && i===s.state.code.length-1 && value!=='–' && !motionQuery.matches && !c.doc.hidden && c.doc.documentElement.dataset.motion!=='reduce'){
  // Paint only a 3px mechanical seat; keep the original 4-digit touch box fixed.
  tumbler=e.animate([{transform:'translateY(-3px)',opacity:.7},{transform:'translateY(1px)',opacity:1,offset:.72},{transform:'translateY(0)',opacity:1}],{duration:145,easing:'ease-out'});
 }
 }e.classList.toggle('current',i===s.state.code.length&&!won)});const focused=main.getRootNode().activeElement;
const keyboard=focused && pad.contains(focused) && focused.matches(':focus-visible');
keys.forEach((k,i)=>{const disabled=won||s.state.code.includes(i)||s.state.code.length>=d.digits;if(k.disabled!==disabled)k.disabled=disabled});const canErase=won||!s.state.code.length,canCheck=won||s.state.code.length!==d.digits;if(erase.disabled!==canErase)erase.disabled=canErase;if(b.disabled!==canCheck)b.disabled=canCheck;
// Enter/Space disables the selected digit. Keep keyboard navigation inside
// the keypad, or go to the now enabled lock after the fourth digit.
if(keyboard && focused.disabled && !won){
 const buttons=[...pad.querySelectorAll('button')];
 const after=buttons.indexOf(focused)+1;
 const next=buttons.slice(after).concat(buttons.slice(0,after)).find(k=>!k.disabled && k!==erase);
 (canCheck?next:b)?.focus();
}
feedback(msg,won,a,s.error?{...out,ok:false,message:s.error}:out)}}}
