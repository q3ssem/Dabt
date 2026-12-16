
import level from './definition.mjs';

function makeChoices(doc,send,listen){const group=doc.createElement('div');group.className='expert-choices';group.setAttribute('role','group');group.setAttribute('aria-label','اختر التحدي قبل اللعب');for(const [id,label] of [['classic','التحدي الأصلي'],['expert','المحترفون']]){const b=doc.createElement('button');b.type='button';b.dataset.challenge=id;b.textContent=label;listen(b,'click',()=>send({type:'challenge',mode:id}));group.append(b)}return group}
function paintChoices(group,state){group.hidden=!!state.started||!!state.won;for(const b of group.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.challenge===(state.mode??'classic')))}

export function createView({window,document,scope,send,assetURL}) {
function render(l,s,host,act,button){let board=document.createElement('section');board.className='journal';for(const line of l.lines){let row=document.createElement('div');row.className='cipherrow'+(line.includes(s.selected)?' active':'');for(const [j,id] of line.entries()){let fixed=Object.hasOwn(l.givens,id);let b=button(`${l.glyphs[id]} ${s.mapping[id]||'؟'}`,()=>act({type:'select',id}),`sym-${id}-${board.children.length}-${j}`);b.className='cipher '+(s.selected===id?'selected ':'')+(fixed?'fixed':'');b.innerHTML=`<span>${l.glyphs[id]}</span><strong>${s.mapping[id]||'؟'}</strong>`;b.disabled=fixed;if(j===0||j===Math.ceil(line.length/2)){const half=document.createElement('div');half.className='half';row.append(half)}row.lastElementChild.append(b)}if(row.children.length<2){const half=document.createElement('div');half.className='half';row.append(half)}board.append(row)}host.append(board);let bank=document.createElement('div');bank.className='bank';const page=document.createElement('span');page.className='lex-page';page.setAttribute('aria-live','polite');let lex=0;const show=()=>{page.textContent='المعجم '+(lex+1)+' / '+l.options.length+': '+l.options[lex].join(' · ')};const turn=(n)=>{lex=(lex+n+l.options.length)%l.options.length;show()};const prev=button('‹',()=>turn(-1),'lex-prev'),next=button('›',()=>turn(1),'lex-next');prev.setAttribute('aria-label','الصفحة السابقة من المعجم');next.setAttribute('aria-label','الصفحة التالية من المعجم');bank.append(prev,page,next);show();host.append(bank);let keyboard=document.createElement('div');keyboard.className='keyboard';for(const [letterIndex,letter] of l.alphabet.entries()){if([0,7,15,23].includes(letterIndex)){const row=document.createElement("div");row.className="keyrow";keyboard.append(row)}let b=button(letter,()=>act({type:'letter',letter}),`letter-${letter}`);keyboard.lastElementChild.append(b)}keyboard.lastElementChild.append(button('مسح',()=>act({type:'clear'}),'clear'));host.append(keyboard)}
  const model=window.Engine;
  const root=document.getElementById('app');
  function button(text,handler,id){
    const element=document.createElement('button');
    element.type='button';
    element.textContent=text;
    if(id)element.id=id;
    scope.listen(element,'click',handler);
    return element;
  }
  let refs;
  return {
    setState(raw,action,error){
      for(const animation of root.getAnimations({subtree:true}))animation.cancel();
      const state=model.snapshot(raw);
      const won=model.won(raw),active=state.mode==='expert'?{...level,...level.expert}:level;
      const hint=action.type==='hint';
      const note=error||(hint?model.hint(raw):'');
      const pose=won?'success':hint?'thinking':state.kind==='error'?'concerned':'welcome';
      if(!refs){
        const header=document.createElement('header'),portrait=document.createElement('img'),text=document.createElement('div'),title=document.createElement('h1'),instruction=document.createElement('p');
        portrait.alt='';title.textContent=level.title;instruction.textContent=level.instruction;text.append(title,instruction);header.append(text,portrait);const crest=document.createElement('span');crest.className='crest';crest.setAttribute('aria-hidden','true');header.prepend(crest);
        const board=document.createElement('article');board.className='play';render(active,state,board,send,button);
        const status=document.createElement('div');status.className='message';status.setAttribute('role','status');
        const tools=document.createElement('div');tools.className='tools';for(const [type,label] of [['hint','تلميح'],['reset','إعادة']])tools.append(button(label,()=>send({type}),type));const footer=document.createElement('footer');board.insertBefore(status,board.querySelector('.keyboard'));footer.append(tools);const choices=makeChoices(document,send,(...a)=>scope.listen(...a));root.replaceChildren(header,choices,board,footer);
        refs={portrait,board,status,choices,rows:[...board.querySelectorAll('.cipherrow')],cells:[...board.querySelectorAll('.cipher')].map(el=>({el,id:Number(el.id.split('-')[1])}))};
      }
      paintChoices(refs.choices,{...state,won});
      const src=assetURL('assets/'+level.character+'_'+pose+'.png');if(refs.portrait.getAttribute('src')!==src)refs.portrait.src=src;
      refs.rows.forEach((row,i)=>row.classList.toggle('active',level.lines[i].includes(state.selected)));
      refs.cells.forEach(({el,id})=>{el.classList.toggle('selected',state.selected===id);el.classList.toggle('fixed',Object.hasOwn(active.givens,id));el.disabled=won||Object.hasOwn(active.givens,id);const t=state.mapping[id]||'؟';if(el.querySelector('strong').textContent!==t)el.querySelector('strong').textContent=t});
      refs.board.querySelectorAll('.keyboard button').forEach(el=>el.disabled=won);
      refs.status.textContent=won?'أحسنت!':note||state.feedback||'تأمل القرائن قبل الاختيار.';root.dataset.state=won?'success':state.kind;refs.status.dataset.phase=won?'success':hint?'hint':error||state.kind==='error'?'error':'interact';
    },
    dispose(){for(const animation of root.getAnimations({subtree:true}))animation.cancel();root.replaceChildren();}
  };
}
