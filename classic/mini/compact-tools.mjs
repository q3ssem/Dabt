import {roundButton} from './r07-round.mjs';

// Move the live controls, preserving event listeners, disabled state and tool labels.
export function compactTools({tool,board,back,mute,reset,undo,hint,water,signal,parking=false}){
 const doc=tool.ownerDocument;
 tool.classList.add('mini-compact-tools');
 const more=doc.createElement('button');
 more.type='button';
 more.dataset.miniAction='more';
 roundButton(more,'more','المزيد');

 const panel=doc.createElement('div');
 panel.id='mini-extra-tools';
 panel.className='mini-extra-tools';
 panel.setAttribute('role','group');
 panel.setAttribute('aria-label','أدوات إضافية');
 more.setAttribute('aria-controls',panel.id);

 function expand(open){
   panel.hidden=!open;
   more.setAttribute('aria-expanded',String(open));
 }
 expand(false);
 more.addEventListener('click',()=>expand(panel.hidden),{signal});
 tool.addEventListener('keydown',event=>{
   if(event.key!=='Escape'||panel.hidden)return;
   event.stopPropagation();
   expand(false);
   more.focus();
 },{signal});
 board.addEventListener('pointerdown',()=>expand(false),{signal});

 const riverActions=board.querySelector('.r07-actions');
 const primary=water||riverActions?.querySelector('[data-proto-action="sail"]')||board.querySelector('.wd-launch');
 const controls=(parking?[back,undo,hint,more]:[primary,hint,undo,reset,more]).filter(Boolean);
 tool.style.setProperty('--mini-tool-count',String(controls.length));
 tool.replaceChildren(...controls,panel);
 panel.append(parking?reset:back,mute);
 for(const extra of board.querySelectorAll('.pk-stepbar,.r07-tools'))panel.append(extra);
 // The shell already calls the same undo and reset operations.
 if(riverActions)riverActions.hidden=true;
 return more;
}
