import definition,{levels,choices as challengeChoices} from './definition.mjs';

export function createView({window, document, scope, send, assetBase, assetURL=p=>assetBase+p}) {
function authoredView(l,dispatch){const play=document.querySelector('#play');const img=(src,alt='')=>{const im=document.createElement('img');im.src=assetURL('assets/'+src);im.alt=alt;im.draggable=false;return im};const el=(tag,cls,txt)=>{let e=document.createElement(tag);if(cls)e.className=cls;if(txt)e.textContent=txt;return e};let nodes=[],piece,board,origin=null;const abort=new AbortController();const listen=(e,n,f)=>e.addEventListener(n,f,{signal:abort.signal});function button(cls,label,fn){let b=el('button',cls);b.setAttribute('aria-label',label);listen(b,'click',fn);return b;}
 if(l.kind==='grid'){document.querySelector('#instruction').textContent='وزّع المشروب والحيوان واللون. لكل رحّالة قيمة مختلفة في كل عمود.';let clues=el('div','clues');clues.append(el('h2','','قرائن اليوميات'));let list=el('ol');l.clueText.forEach(t=>list.append(el('li','',t)));clues.append(list);play.append(clues);board=el('div','logic');board.append(el('div','','الرحّالة'));['المشروب','الحيوان','اللون'].forEach(t=>board.append(el('div','colhead',t)));l.people.forEach((p,r)=>{board.append(el('strong','person',p));for(let c=0;c<3;c++){let i=r*3+c,b=button('cell','خانة '+p+' '+c,()=>dispatch({type:'cycle',i}));b.dataset.i=i;nodes.push(b);board.append(b);}});play.append(board);play.append(el('p','note','المس الخانة لتبديل قيمتها. مرّر القرائن لقراءة الباقي.'));}
 else if(l.kind==='ice'){document.querySelector('#instruction').textContent='اسحب البطريق في أي اتجاه. ينزلق حتى الصخر أو الحافة؛ توقف داخل البيت.';board=el('div','ice board');board.style.setProperty('--n',l.n);for(let i=0;i<l.n*l.n;i++){let b=el('div','tile');if(l.rocks.includes(i))b.append(img('ice_rock_'+(i%3+1)+'.png','صخر'));if(i===l.goal)b.append(img('igloo_glow.png','البيت'));board.append(b);}piece=img('penguin_idle.png','البطريق');piece.className='piece';board.append(piece);play.append(board);listen(board,'pointerdown',e=>{origin=[e.clientX,e.clientY];board.setPointerCapture(e.pointerId)});listen(board,'pointercancel',()=>origin=null);listen(board,'pointerup',e=>{if(!origin)return;let dx=e.clientX-origin[0],dy=e.clientY-origin[1];origin=null;if(Math.max(Math.abs(dx),Math.abs(dy))<18)return;dispatch({type:'slide',i:Math.abs(dx)>Math.abs(dy)?dx>0?1:3:dy>0?2:0});});board.tabIndex=0;listen(board,'keydown',e=>{let d=['ArrowUp','ArrowRight','ArrowDown','ArrowLeft'].indexOf(e.key);if(d>=0){e.preventDefault();dispatch({type:'slide',i:d})}});play.append(el('p','note','السحب في ساحة الجليد هو وسيلة الحركة.'));}
 else{document.querySelector('#instruction').textContent=l.blocks.length?'أطفئ جميع المصابيح. كل لمسة تعكس المصباح وجيرانه الأربعة؛ الحجر يفصل الاتصال.':'أطفئ جميع المصابيح. كل لمسة تعكس المصباح وجيرانه الأربعة.';board=el('div','lights board');board.style.setProperty('--n',l.n);for(let i=0;i<l.n*l.n;i++){let b=button('lamp','مصباح '+(i+1),()=>dispatch({type:'toggle',i}));b.dataset.i=i;for(const name of ['L03_lit.webp','L04_dark.webp','L02_stone.webp'])b.append(img('w02-r03/'+name));b.append(el('span','lamp-state',''));nodes.push(b);board.append(b);}play.append(el('p','light-count',''));play.append(board);play.append(el('p','note',l.blocks.length?'لا يؤثر المصباح في القطر، ولا يمكن تشغيل الحجر.':'لا تؤثر اللمسة في المصابيح القطرية.'));}
 function render(s,won){if(l.kind==='grid'){nodes.forEach((b,i)=>{let v=s.cells[i],c=i%3;b.replaceChildren();if(v<0)b.append(el('span','','—'));else {b.append(img('sprite-'+c+'-'+v+'.png',l.labels[c][v]),el('span','',l.labels[c][v]));}b.setAttribute('aria-label',l.people[Math.floor(i/3)]+' '+['المشروب','الحيوان','اللون'][c]+': '+(v<0?'فارغ':l.labels[c][v]));});}else if(l.kind==='ice'){piece.style.left=(s.pos%l.n)*100/l.n+'%';piece.style.top=Math.floor(s.pos/l.n)*100/l.n+'%';piece.src=assetBase+'assets/'+(won?'penguin_win.png':'penguin_idle.png');}else{nodes.forEach((b,i)=>{let blocked=l.blocks.includes(i),on=s.on.includes(i);b.querySelectorAll('img').forEach((im,j)=>im.style.display=j===(blocked?2:on?0:1)?'':'none');b.setAttribute('aria-label',blocked?'حجر '+(i+1):'مصباح '+(i+1)+(on?' مضاء':' مطفأ'));b.setAttribute('aria-pressed',String(on));b.classList.toggle('stone',blocked);b.disabled=won;b.setAttribute('aria-disabled',String(blocked||won));b.querySelector('.lamp-state').textContent=blocked?'حجر':on?'مضاء':'مطفأ';});}if(l.kind==='lights')play.querySelector('.light-count').textContent='مصابيح مضاءة: '+s.on.length+' من '+(l.n*l.n-l.blocks.length);play.classList.toggle('won',won);}
 return {render,destroy:()=>{abort.abort();origin=null;play.replaceChildren();}};}

  const model=window.Engine;
  const feedback=document.getElementById('feedback');
  const play=document.getElementById('play');
  let view,mode,choices;
  scope.listen(play,'click',e=>{const b=e.target.closest?.('button[data-challenge]');if(b&&!b.disabled)send({type:'challenge',mode:b.dataset.challenge});});
  for(const type of ['hint','reset'])scope.listen(document.getElementById(type),'click',()=>send({type}));
  return {
   setState(raw,action,error){
    const state=model.snapshot(raw);
    if(!view||mode!==state.mode){
     view?.destroy();mode=state.mode;
     view=authoredView(levels[mode]??definition,send);
     choices=document.createElement('div');choices.className='expert-choices';choices.setAttribute('role','group');choices.setAttribute('aria-label','اختر التحدي قبل اللعب');
     for(const [id,label] of challengeChoices){const b=document.createElement('button');b.type='button';b.dataset.challenge=id;b.textContent=label;b.setAttribute('aria-pressed',String(mode===id));choices.append(b);}
     play.prepend(choices);
    }
    choices.hidden=state.started||state.won;
    choices.querySelectorAll('[data-challenge]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.challenge===state.mode)));
    view.render(state,state.won);
    feedback.textContent=error||(action.type==='hint'?model.hint(raw):state.message)||' ';
    feedback.dataset.phase=error?'error':action.type==='hint'?'hint':state.won?'success':'interact';
   },
   dispose(){view?.destroy();view=undefined;}
  };
}
