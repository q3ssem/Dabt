/* Touch gestures delegate to the original reveal/grade buttons. */
(() => {
 if(new URLSearchParams(location.search).get('game')!=='cards')return;
 const stage=document.getElementById('stage');
 function enhance(){
  const card=stage.querySelector('.qp.flip');if(!card||card.dataset.enhanced)return;
  card.dataset.enhanced='true';card.tabIndex=0;card.setAttribute('role','button');card.setAttribute('aria-label','اكشف جواب البطاقة');
  const help=document.createElement('p');help.className='card-gesture-help';help.textContent='المس البطاقة لكشف الجواب';card.after(help);
  let down=null;
  const revealed=()=>{const answer=stage.querySelector('#cans');return answer&&!answer.hidden;};
  const reveal=()=>{if(!card.isConnected||revealed())return;stage.querySelector('#crv')?.click();};
  card.onkeydown=e=>{if((e.key==='Enter'||e.key===' ')&&!e.repeat){e.preventDefault();reveal();}};
  card.onpointerdown=e=>{if(e.isPrimary&&e.button===0)down={x:e.clientX,y:e.clientY};};
  card.onpointercancel=()=>down=null;
  card.onpointerup=e=>{
   if(!down||!card.isConnected)return;const dx=e.clientX-down.x,dy=e.clientY-down.y;down=null;
   if(revealed()&&Math.abs(dx)>70&&Math.abs(dx)>Math.abs(dy)*1.5){stage.querySelector(dx>0?'#cyes':'#cno')?.click();return;}
   if(Math.abs(dx)<12&&Math.abs(dy)<12)reveal();
  };
  const update=()=>{if(!revealed())return;card.classList.add('revealed');card.setAttribute('aria-label','الجواب ظاهر؛ اسحب يمينًا إذا تذكرت، أو يسارًا إذا لم تتذكر');help.textContent='اسحب يمينًا: تذكرتها · يسارًا: ما تذكرتها، أو استخدم الأزرار';};
  const observer=new MutationObserver(update);observer.observe(card,{subtree:true,attributes:true,attributeFilter:['hidden']});
  cleanup.push(()=>observer.disconnect());update();
 }
 const observer=new MutationObserver(enhance);observer.observe(stage,{childList:true,subtree:true});
 addEventListener('pagehide',()=>observer.disconnect(),{once:true});enhance();
})();
