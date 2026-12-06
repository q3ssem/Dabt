import definition from './definition.mjs';

export function createView({window, document, scope, send, assetBase}) {
function authoredView(l,dispatch){const play=document.querySelector('#play');const img=(src,alt='')=>{const im=document.createElement('img');im.src=assetBase+'assets/'+src;im.alt=alt;im.draggable=false;return im};const el=(tag,cls,txt)=>{let e=document.createElement(tag);if(cls)e.className=cls;if(txt)e.textContent=txt;return e};let nodes=[],piece,board,origin=null;const abort=new AbortController();const listen=(e,n,f)=>e.addEventListener(n,f,{signal:abort.signal});function button(cls,label,fn){let b=el('button',cls);b.setAttribute('aria-label',label);listen(b,'click',fn);return b;}
 if(l.kind==='grid'){document.querySelector('#instruction').textContent='وزّع المشروب والحيوان واللون. لكل رحّالة قيمة مختلفة في كل عمود.';let clues=el('div','clues');clues.append(el('h2','','قرائن اليوميات'));let list=el('ol');l.clueText.forEach(t=>list.append(el('li','',t)));clues.append(list);play.append(clues);board=el('div','logic');board.append(el('div','','الرحّالة'));['المشروب','الحيوان','اللون'].forEach(t=>board.append(el('div','colhead',t)));l.people.forEach((p,r)=>{board.append(el('strong','person',p));for(let c=0;c<3;c++){let i=r*3+c,b=button('cell','خانة '+p+' '+c,()=>dispatch({type:'cycle',i}));b.dataset.i=i;nodes.push(b);board.append(b);}});play.append(board);play.append(el('p','note','المس الخانة لتبديل قيمتها. مرّر القرائن لقراءة الباقي.'));}
 else if(l.kind==='ice'){document.querySelector('#instruction').textContent='اسحب البطريق في أي اتجاه. ينزلق حتى الصخر أو الحافة؛ توقف داخل البيت.';board=el('div','ice board');board.style.setProperty('--n',l.n);for(let i=0;i<l.n*l.n;i++){let b=el('div','tile');if(l.rocks.includes(i))b.append(img('ice_rock_'+(i%3+1)+'.png','صخر'));if(i===l.goal){b.classList.add('goal');b.append(img('igloo_glow.png','البيت'));b.setAttribute('aria-label','موضع الوصول إلى البيت');}board.append(b);}piece=img('penguin_idle.png','البطريق');piece.className='piece';board.append(piece);play.append(board);listen(board,'pointerdown',e=>{origin=[e.clientX,e.clientY];board.setPointerCapture(e.pointerId)});listen(board,'pointercancel',()=>origin=null);listen(board,'pointerup',e=>{if(!origin)return;let dx=e.clientX-origin[0],dy=e.clientY-origin[1];origin=null;if(Math.max(Math.abs(dx),Math.abs(dy))<18)return;dispatch({type:'slide',i:Math.abs(dx)>Math.abs(dy)?dx>0?1:3:dy>0?2:0});});board.tabIndex=0;listen(board,'keydown',e=>{let d=['ArrowUp','ArrowRight','ArrowDown','ArrowLeft'].indexOf(e.key);if(d>=0){e.preventDefault();dispatch({type:'slide',i:d})}});play.append(el('p','note','اسحب في الساحة، أو استخدم اتجاهات الحركة.'));let pad=el('div','ice-controls');['أعلى','يمين','أسفل','يسار'].forEach((label,i)=>{let b=button('direction',label,()=>dispatch({type:'slide',i}));b.dataset.direction=i;b.textContent=label;pad.append(b)});play.append(pad);}
 else{document.querySelector('#instruction').textContent='أطفئ جميع المصابيح. كل لمسة تعكس المصباح وجيرانه الأربعة؛ الحجر يفصل الاتصال.';board=el('div','lights board');board.style.setProperty('--n',l.n);for(let i=0;i<l.n*l.n;i++){let b=button('lamp','مصباح '+(i+1),()=>dispatch({type:'toggle',i}));b.dataset.i=i;b.append(img('sprite-0-'+(l.blocks.includes(i)?2:1)+'.png'));nodes.push(b);board.append(b);}play.append(board);play.append(el('p','note','لا يؤثر المصباح في القطر، ولا يمكن تشغيل الحجر.'));}
 function render(s,won){if(l.kind==='grid'){nodes.forEach((b,i)=>{let v=s.cells[i],c=i%3;b.replaceChildren();if(v<0)b.append(el('span','','—'));else {b.append(img('sprite-'+c+'-'+v+'.png',l.labels[c][v]),el('span','',l.labels[c][v]));}b.setAttribute('aria-label',l.people[Math.floor(i/3)]+' '+['المشروب','الحيوان','اللون'][c]+': '+(v<0?'فارغ':l.labels[c][v]));});}else if(l.kind==='ice'){piece.style.left=(s.pos%l.n)*100/l.n+'%';piece.style.top=Math.floor(s.pos/l.n)*100/l.n+'%';const src=assetBase+'assets/'+(won?'penguin_win.png':'penguin_idle.png');if(piece.getAttribute('src')!==src)piece.src=src;}else{nodes.forEach((b,i)=>{let blocked=l.blocks.includes(i),on=s.on.includes(i);b.firstChild.src=assetBase+'assets/sprite-0-'+(blocked?2:on?0:1)+'.png';b.setAttribute('aria-label',blocked?'حجر '+(i+1):'مصباح '+(i+1)+(on?' مضاء':' مطفأ'));b.setAttribute('aria-pressed',String(on));});}play.classList.toggle('won',won);}
 return {render,destroy:()=>{abort.abort();origin=null;play.replaceChildren();}};}

  const model = window.Engine;
  const feedback = document.getElementById('feedback');
  const view = authoredView(definition, send);
  for (const type of ['hint', 'reset']) {
    scope.listen(document.getElementById(type), 'click', () => send({type}));
  }
  return {
    setState(raw, action, error) {
      const state = model.snapshot(raw);
      view.render(state, state.won);
      feedback.textContent = error || (action.type === 'hint' ? model.hint(raw) : state.message) || ' ';
      feedback.dataset.phase = error || (!state.won && state.message && action.type !== 'restore' && action.type !== 'hint')
        ? 'error' : action.type === 'hint' ? 'hint' : state.won ? 'success' : 'interact';
    },
    dispose: () => view.destroy()
  };
}
