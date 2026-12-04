
import level from './definition.mjs';

export function createView({window,document,scope,send,assetBase}) {
function render(l,s,host,act,button){let board=document.createElement('section');board.className='journal';for(const line of l.lines){let row=document.createElement('div');row.className='cipherrow'+(line.includes(s.selected)?' active':'');for(const id of line){let fixed=Object.hasOwn(l.givens,id);let b=button(`${l.glyphs[id]} ${s.mapping[id]||'؟'}`,()=>act({type:'select',id}),`sym-${id}`);b.className='cipher '+(s.selected===id?'selected ':'')+(fixed?'fixed':'');b.innerHTML=`<span>${l.glyphs[id]}</span><strong>${s.mapping[id]||'؟'}</strong>`;b.disabled=fixed;row.append(b)}board.append(row)}host.append(board);let bank=document.createElement('div');bank.className='bank';bank.textContent=l.options.map(g=>g.join(' / ')).join('  •  ');host.append(bank);let keyboard=document.createElement('div');keyboard.className='keyboard';for(const letter of l.alphabet){let b=button(letter,()=>act({type:'letter',letter}),`letter-${letter}`);keyboard.append(b)}keyboard.append(button('مسح',()=>act({type:'clear'}),'clear'));host.append(keyboard)}
  const model=window.Engine;
  const root=document.getElementById('app');
  function button(text,handler,id){
    const element=document.createElement('button');
    element.type='button';
    element.textContent=text;
    if(id)element.id=id;
    element.addEventListener('click',handler);
    return element;
  }
  return {
    setState(raw,action,error){
      for(const animation of root.getAnimations({subtree:true}))animation.cancel();
      const state=model.snapshot(raw);
      const won=model.won(raw);
      const hint=action.type==='hint';
      const note=error||(hint?model.hint(raw):'');
      const header=document.createElement('header');
      const portrait=document.createElement('img');
      const pose=won?'success':hint?'thinking':state.kind==='error'?'concerned':'welcome';
      portrait.src=assetBase+'assets/'+level.character+'_'+pose+'.png';
      portrait.alt='';
      const text=document.createElement('div');
      const title=document.createElement('h1');
      const instruction=document.createElement('p');
      title.textContent=level.title;
      instruction.textContent=level.instruction;
      text.append(title,instruction);
      header.append(text,portrait);
      const board=document.createElement('article');
      board.className='play';
      render(level,state,board,send,button);
      if(won)for(const element of board.querySelectorAll('button'))element.disabled=true;
      const status=document.createElement('div');
      status.className='message';
      status.setAttribute('role','status');
      status.textContent=won?'أحسنت!':note||state.feedback||'تأمل القرائن قبل الاختيار.';
      const tools=document.createElement('div');
      tools.className='tools';
      for(const [type,label] of [['hint','تلميح'],['reset','إعادة']]){
        tools.append(button(label,()=>send({type}),type));
      }
      const footer=document.createElement('footer');
      footer.append(status,tools);
      root.dataset.state=won?'success':state.kind;
      status.dataset.phase=won?'success':hint?'hint':error||state.kind==='error'?'error':'interact';
      root.replaceChildren(header,board,footer);
    },
    dispose(){for(const animation of root.getAnimations({subtree:true}))animation.cancel();root.replaceChildren();}
  };
}
