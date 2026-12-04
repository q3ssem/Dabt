
import level from './definition.mjs';

export function createView({window,document,scope,send,assetBase}) {
const directionIcon=d=>`<svg class="direction-icon" viewBox="0 0 40 40" aria-hidden="true"><g transform="rotate(${d*45} 20 20)"><path d="M20 31V9M12 17L20 9L28 17" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></g></svg>`;
const arrows=['↑','↗','→','↘','↓','↙','←','↖'];const colors=['#8b4628','#245f7e','#557c45'];function render(l,s,host,act,button){let clues=document.createElement('div');clues.className='clues';clues.textContent=l.clues.join('  •  ');host.append(clues);let grid=document.createElement('div');grid.className='mapgrid';grid.dir='ltr';for(let r=0;r<7;r++)for(let c=0;c<4;c++){let i=l.landmarks.findIndex(a=>a.r===r&&a.c===c),key=`${r},${c}`,b;if(i>=0){b=button(l.landmarks[i].name+' '+(arrows[s.bearings[i]]||'؟'),()=>act({type:'select',i}),`lm-${i}`);b.className='landmark '+(s.active===i?'selected':'');b.innerHTML=l.landmarks[i].name+(s.bearings[i]===null?'؟':directionIcon(s.bearings[i]));b.style.color=colors[i]}else if(l.mask[r][c]===1){b=button(s.dug.includes(key)?'×':'·',()=>act({type:'dig',r,c}),`tile-${r}-${c}`);b.className='land';if(s.hit===key)b.textContent='✓';b.setAttribute('aria-label',`حفر الصف ${r+1} العمود ${c+1}`);for(let j=0;j<3;j++){if(s.bearings[j]===null)continue;let a=l.landmarks[j],dr=[-1,-1,0,1,1,1,0,-1][s.bearings[j]],dc=[0,1,1,1,0,-1,-1,-1][s.bearings[j]],y=a.r+dr,x=a.c+dc;while(l.mask[y]?.[x]){if(y===r&&x===c){let dot=document.createElement('span');dot.className='raydot';dot.style.background=colors[j];b.append(dot);break}y+=dr;x+=dc}}}else{b=document.createElement('div');b.className='water'}grid.append(b)}host.append(grid);let comp=document.createElement('div');comp.className='compass';comp.dir='ltr';let img=document.createElement('img');img.src=assetBase+'assets/star_compass.png';img.alt='';img.style.transform=`rotate(${(s.bearings[s.active]||0)*45}deg)`;comp.append(img);for(let d=0;d<8;d++){let b=button(arrows[d],()=>act({type:'bearing',d}),`bearing-${d}`);b.innerHTML=directionIcon(d);b.setAttribute('aria-label',['شمال','شمال شرقي','شرق','جنوب شرقي','جنوب','جنوب غربي','غرب','شمال غربي'][d]);b.className='bearing '+(s.bearings[s.active]===d?'selected':'');let a=d*Math.PI/4;b.style.left=`calc(50% + ${Math.sin(a)*75}px - 24px)`;b.style.top=`calc(50% - ${Math.cos(a)*75}px - 24px)`;comp.append(b)}let scene=document.createElement('div');scene.className='navigation-scene';scene.append(grid,comp);host.append(scene);let p=document.createElement('div');p.className='small';p.textContent=`المعلم: ${l.landmarks[s.active].name} • الحفر المتبقي: ${2-s.dug.length}`;host.append(p)}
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
