// Native buttons stay in place so existing callbacks, focus and disabled state survive.
const paths={
 more:'<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>',
 reset:'<path d="M4 11a8 8 0 1 1 1.7 6.1M4 5v6h6"/>',
 undo:'<path d="M9 5l-5 5 5 5M4 10h10a5 5 0 0 1 0 10h-2"/>',
 hint:'<path d="M9 18h6m-5 3h4m-5-6c0-2-3-2.8-3-6a6 6 0 0 1 12 0c0 3.2-3 4-3 6z"/>',
 stages:'<circle cx="7" cy="7" r="2"/><circle cx="17" cy="7" r="2"/><circle cx="7" cy="17" r="2"/><circle cx="17" cy="17" r="2"/>',
 cross:'<path d="M3 14h18l-3 4H6zm5-3 8-8m-9 9-3 3m-1 6c1.5 0 2.5-.7 3-1.4.5.7 1.5 1.4 3 1.4s2.5-.7 3-1.4c.5.7 1.5 1.4 3 1.4s2.5-.7 3-1.4"/>',
 launch:'<path d="M22 3 2.5 10.5l7 3L13 21 22 3zm-12.5 10.5L22 3"/>',
 water:'<path d="M12 3c-3 4.7-6 7.1-6 11a6 6 0 0 0 12 0c0-3.9-3-6.3-6-11zm-3 11a3 3 0 0 0 2 2.9"/>',
 sound:'<path d="M3 9h4l5-4v14l-5-4H3zm13-.4a5 5 0 0 1 0 6.8m2-9a8 8 0 0 1 0 11.2"/>',
 muted:'<path d="M3 9h4l5-4v14l-5-4H3zm13 1 5 5m0-5-5 5"/>',
 play:'<path d="m8 5 11 7-11 7z"/>',
 pause:'<path d="M9 5v14m6-14v14"/>',
 step:'<path d="m6 6 9 6-9 6zm12 0v12"/>',
 inspect:'<path d="M20 11a8 8 0 1 0-2 6m2-12v6h-6m-2-.5v4"/>',
 left:'<path d="m14 6-6 6 6 6"/>',right:'<path d="m10 6 6 6-6 6"/>',
 up:'<path d="m6 14 6-6 6 6"/>',down:'<path d="m6 10 6 6 6-6"/>',
};
export function roundButton(button,id,label,{primary=false}={}){
 if(!button||!label||!paths[id])return button;
 let symbol=button.querySelector(':scope>.round-symbol'),text=button.querySelector(':scope>.round-label');
 if(!symbol||!text){
   symbol=document.createElement('span');symbol.className='round-symbol';symbol.setAttribute('aria-hidden','true');
   text=document.createElement('span');text.className='round-label';button.replaceChildren(symbol,text);
 }
 button.classList.add('round-control');
 button.classList.toggle('round-control-primary',primary);
 if(button.dataset.roundControl!==id||!symbol.firstChild){
   symbol.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" focusable="false">'+paths[id]+'</svg>';
   button.dataset.roundControl=id;
 }
 if(text.textContent!==label)text.textContent=label;
 if(button.getAttribute('aria-label')!==label)button.setAttribute('aria-label',label);
 return button;
}
export function roundNative(board,signal){
 const decorate=()=>{
   for(const button of board.querySelectorAll('.wd-launch,.r07-actions button,.r07-tools button,.pk-stepbar button,.rv2-controls button')){
     const current=button.textContent.trim(),existing=button.querySelector(':scope>.round-label'),a=button.dataset.protoAction;
     let id,primary=false,label=existing?.textContent||current;
     if(button.matches('.wd-launch')){id='launch';primary=true;}
     else if(button.closest('.pk-stepbar')){
       id=({'←':'left','→':'right','↑':'up','↓':'down'})[current]||button.dataset.roundControl;
       label=button.getAttribute('aria-label')||({'left':'يسار','right':'يمين','up':'أعلى','down':'أسفل'})[id];
     }else if(a){id=a==='sail'?'cross':a;primary=a==='sail';if(a==='pause'&&current.includes('تابع'))id='play';}
     else if(/اعبر|عبور/u.test(current)){id='cross';primary=true;}
     roundButton(button,id,label,{primary});
   }
 };
 decorate();
 const observer=new MutationObserver(decorate);
 observer.observe(board,{childList:true,subtree:true,characterData:true});
 signal.addEventListener('abort',()=>observer.disconnect(),{once:true});
}
