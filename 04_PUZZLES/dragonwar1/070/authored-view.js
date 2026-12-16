import level from './definition.mjs';

// W02: use the same symbol index in each record, button and socket.
// The production engine alone scores repeats and controls victory.
export function createView({window,document,scope,send,assetURL}){
 const $=id=>document.getElementById(id),root=$('app'),doc=root.ownerDocument;
 const win=doc.defaultView,model=window.Engine,chest=$('chestimg'),latch=$('latch'),flash=$('flash');
 const rtlNumber=n=>String(n).replace(/\d/g,x=>'٠١٢٣٤٥٦٧٨٩'[x]);
 const role=v=>'L03_'+(level.symbols[v]==='moon'?'crescent':level.symbols[v]);
 const el=(tag,cls='',text='')=>{
   const e=doc.createElement(tag);e.className=cls;e.textContent=text;return e;
 };
 function bind(img,key){
   if(img.dataset.artRole===key)return;
   img.dataset.artRole=key;img.src=assetURL('assets/w02-r18c/'+key+'.webp');
 }
 function image(key,alt=''){
   const i=el('img');i.alt=alt;i.draggable=false;if(key)bind(i,key);return i;
 }
 $('title').textContent=level.title;$('intro').textContent=level.intro;
 bind(latch,'L05_latch');bind(flash,'L06_flash');
 const slots=Array.from({length:3},(_,i)=>{
   const b=el('button','slot'),number=el('span','',rtlNumber(i+1)),icon=image();
   b.dataset.action='undo:'+i;b.dataset.i=i;
   b.append(number,icon);$('slots').append(b);
   scope.listen(b,'click',()=>send({type:'undo',i}));
   return {b,number,icon};
 });
 for(const [pattern,gold,silver] of level.clues){
   const clue=el('div','clue'),icons=el('div','pattern');
   for(const v of pattern)icons.append(image(role(v),level.names[v]));
   clue.append(icons);
   for(const [key,value,label] of [['gold',gold,'ذهبي'],['silver',silver,'فضي']]){
     const count=el('div','count '+key);count.setAttribute('aria-label',rtlNumber(value)+' '+label);
     count.append(image('L04_'+key,label),el('b','',rtlNumber(value)));
     clue.append(count);
   }
   $('clues').append(clue);
 }
 const buttons=level.names.map((label,v)=>{
   const b=el('button','pick');b.dataset.action='pick:'+v;b.dataset.v=v;b.setAttribute('aria-label',label);
   b.append(image(role(v)),el('small','',label));$('pickers').append(b);
   scope.listen(b,'click',()=>send({type:'pick',v}));return b;
 });
 for(const type of ['hint','reset'])scope.listen($(type),'click',()=>send({type}));
 const reduced=()=>doc.hidden||doc.documentElement.dataset.motion==='reduce'||win.matchMedia('(prefers-reduced-motion: reduce)').matches;
 let prior=null,active=null;
 function clear(){
   if(active){
     active.begin?.();active.open?.();
     for(const a of active.animations)a.cancel();
     active=null;
   }
   flash.hidden=latch.hidden=true;
 }
 function settle(){
   clear();
   if(prior?.won)bind(chest,'L07_opened');
 }
 scope.listen(doc,'visibilitychange',()=>{if(doc.hidden)settle()});
 scope.listen(win,'pagehide',settle);
 function afterEffect(icon,won){
   const job=active={animations:[]};
   // The socket updates within the accepted action. Its short seating
   // effect must not trigger a second generic sound at the end of travel.
   job.begin=scope.timeout(()=>{
     if(job!==active)return;
     if(reduced()){settle();return}
     job.animations.push(icon.animate([{transform:'translateY(-12px)',opacity:.45},{transform:'translateY(0)',opacity:1}],{duration:165,easing:'cubic-bezier(.2,.65,.35,1)'}));
     if(!won)return;
     latch.hidden=false;
     job.animations.push(latch.animate([{transform:'translateX(0)'},{transform:'translateX(12px)'}],{duration:165,easing:'ease-out'}));
     job.open=scope.timeout(()=>{
       if(job!==active||!prior?.won)return;
       latch.hidden=true;bind(chest,'L07_opened');
       if(reduced())return;
       flash.hidden=false;
       const f=flash.animate([{opacity:.65},{opacity:0}],{duration:300,fill:'forwards'});
       job.animations.push(f);
       f.onfinish=()=>{if(job===active)clear()};
     },165);
   },0);
 }
 return {
   setState(raw,action,error){
     const s=model.snapshot(raw);
     const picked=action.type==='pick'&&!error&&prior&&!prior.won&&s.values.length===prior.values.length+1;
     const motion=picked&&!reduced();
     clear();
     slots.forEach(({b,icon,number},i)=>{
       const v=s.values[i],filled=v!==undefined;
       icon.hidden=!filled;number.hidden=filled;
       if(filled)bind(icon,role(v));
       else {icon.removeAttribute('src');delete icon.dataset.artRole}
       b.disabled=s.won||!filled;
       b.setAttribute('aria-label','موضع '+rtlNumber(i+1)+(filled?'، '+level.names[v]+(s.won?'':'، تراجع من هنا'):''));
     });
     for(const b of buttons)b.disabled=s.won||s.values.length===3;
     bind(chest,s.won&&!motion?'L07_opened':'L02_chest');
     root.dataset.phase=s.won?'success':error||s.error?'error':action.type==='hint'?'hint':'interact';
     $('notice').textContent=s.won?'أحسنت! اكتمل التحدي.':error||(action.type==='hint'?model.hint(raw):s.error?'الترتيب لا يطابق جميع الشروط. راجع اختيارك.':'');
     prior=s;
     if(motion)afterEffect(slots[s.values.length-1].icon,s.won);
   },
   dispose(){clear();prior=null;}
 };
}
