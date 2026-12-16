import definition from './definition.mjs';

export function createView({window, document, scope, send, assetURL}) {
// W01 R08 presentation adapted to the protected host; no standalone engine or storage.
function authoredView(l,dispatch){
 const play=document.querySelector('#play'),abort=new AbortController(),signal=abort.signal;
 const el=(tag,cls='',txt='')=>{let e=document.createElement(tag);e.className=cls;e.textContent=txt;return e};
 const img=(name,alt='')=>{let e=el('img');e.src=assetURL('assets/'+name);e.alt=alt;e.draggable=false;return e};
 const button=(cls,label,fn)=>{let b=el('button',cls,label);b.type='button';b.addEventListener('click',fn,{signal});return b};
 const cats=['المشروب','الحيوان','اللون'];let nodes=[],prev=[],page=0,wasWon=false;
 document.querySelector('#instruction').textContent='وزّع المشروب والحيوان واللون. لكل رحّالة قيمة مختلفة في كل عمود.';
 const clues=el('section','clues'),heading=el('h2','','قرائن اليوميات'),list=el('ol'),nav=el('div','clue-nav'),count=el('span','page-count');
 const back=button('','السابق',()=>{if(page>0){page--;showClues()}}),next=button('','التالي',()=>{if(page<Math.ceil(l.clueText.length/3)-1){page++;showClues()}});
 back.id='prev-clue';next.id='next-clue';count.setAttribute('aria-live','polite');nav.append(back,count,next);clues.append(heading,list,nav);play.append(clues);
 function showClues(){list.start=page*3+1;list.replaceChildren(...l.clueText.slice(page*3,page*3+3).map(t=>el('li','',t)));count.textContent=`${page+1} / ${Math.ceil(l.clueText.length/3)}`;back.disabled=page===0;next.disabled=page===Math.ceil(l.clueText.length/3)-1}showClues();
 const board=el('div','logic');board.append(el('div','person','الرحّالة'));cats.forEach((t,c)=>{let head=el('div','colhead');head.append(img(`runtime-sprite-${c}-0.webp`),el('span','',t));board.append(head)});
 l.people.forEach((p,r)=>{board.append(el('strong','person',p));for(let c=0;c<3;c++){let i=r*3+c,b=button('cell','',()=>{for(const a of play.querySelectorAll('.cell[data-active]'))delete a.dataset.active;b.dataset.active='true';dispatch({type:'cycle',i})});b.dataset.i=i;let icon=el('img'),label=el('span','','—');icon.alt='';icon.draggable=false;icon.hidden=true;b.append(icon,label);nodes.push({b,icon,label});board.append(b)}});play.append(board);play.append(el('p','note','المس الخانة لتبديل قيمتها.'));
 function motion(e,frames,duration){if(document.hidden||play.ownerDocument.documentElement.dataset.motion==='reduce'||matchMedia('(prefers-reduced-motion: reduce)').matches)return;e.getAnimations().forEach(a=>a.cancel());e.animate(frames,{duration,easing:'cubic-bezier(.2,.8,.25,1)'})}
 function render(s,won,action=''){if(action==='reset'){for(const a of play.querySelectorAll('.cell[data-active]'))delete a.dataset.active;play.getAnimations({subtree:true}).forEach(a=>a.cancel());page=0;showClues()}
 nodes.forEach(({b,icon,label},i)=>{const v=s.cells[i],c=i%3;if(prev[i]!==v){if(v<0){icon.hidden=true;icon.removeAttribute('src');label.textContent='—'}else{icon.src=assetURL(`assets/runtime-sprite-${c}-${v}.webp`);icon.hidden=false;label.textContent=l.labels[c][v]}b.setAttribute('aria-label',l.people[Math.floor(i/3)]+' '+cats[c]+': '+(v<0?'فارغ':l.labels[c][v]));if(action==='cycle')motion(icon,[{transform:'translateY(-8px) scale(.88)',opacity:.25},{transform:'translateY(1px) scale(1.05)',opacity:1},{transform:'translateY(0) scale(1)',opacity:1}],180)}b.disabled=won;b.dataset.duplicate=String(v>=0&&[0,1,2,3].filter(r=>s.cells[r*3+c]===v).length>1)});if(won&&!wasWon&&action==='cycle')motion(board,[{opacity:.82},{opacity:1}],300);prev=[...s.cells];wasWon=won;play.classList.toggle('won',won)}
 return {render,destroy(){abort.abort();play.getAnimations({subtree:true}).forEach(a=>a.cancel());play.replaceChildren()}}}
  const model = window.Engine;
  const feedback = document.getElementById('feedback');
  const view = authoredView(definition, send);
  for (const type of ['hint', 'reset']) {
    scope.listen(document.getElementById(type), 'click', () => send({type}));
  }
  return {
    setState(raw, action, error) {
      const state = model.snapshot(raw);
      view.render(state, state.won, action.type);
      feedback.textContent = error || (action.type === 'hint' ? model.hint(raw) : state.message) || ' ';
      feedback.dataset.phase = error || (!state.won && state.message && action.type !== 'restore' && action.type !== 'hint')
        ? 'error' : action.type === 'hint' ? 'hint' : state.won ? 'success' : 'interact';
    },
    dispose: () => view.destroy()
  };
}
