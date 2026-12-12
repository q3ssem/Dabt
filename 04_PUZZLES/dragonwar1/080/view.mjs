
import level from './definition.mjs';

// Visual trajectory is derived only from the already committed engine trace.
// Positions are measured in cell-width/height units, no extra moves or solver hints.
export function coralTravel(path,cols,rows){
 const n=Math.max(0,path.length-1);
 const duration=Math.max(460,Math.min(2800,n*145));
 const frames=path.map(([r,c],i)=>({offset:n?i/n:0,left:((c+.5)/cols*100)+'%',top:((r+.5)/rows*100)+'%',transform:`translate(-50%,-50%) scale(${i===0?.86:i===n?.92:1})`}));
 return {duration,frames};
}

export function createView({window,document,scope,send,assetBase}) {
const arrows=['↑','→','↓','←'];const ar=['١','٢','٣','٤','٥'];function mount(l,s,host,act,button){let grid=document.createElement('div');grid.className='oceangrid';grid.dir='ltr';let last=s.last?.path||[];for(let r=0;r<l.rows;r++)for(let c=0;c<l.cols;c++){let key=`${r},${c}`,g=l.gates[key],haz=l.hazards[key],goal=key===l.goal.join(','),start=key===l.start.join(','),b;if(g){b=button('',()=>act({type:'rotate',g:g[0]}),`gate-${g[0]}-${r}-${c}`);b.className='gate';let img=document.createElement('img');img.src=assetBase+'assets/g5/coral_gate_closed.webp';img.alt='';b.append(img);let label=document.createElement('span');label.textContent=`${ar[g[0]]} ${arrows[(s.groups[g[0]]+g[1])%4]}`;b.append(label);b.setAttribute('aria-label',`بوابة ${ar[g[0]]} ${arrows[(s.groups[g[0]]+g[1])%4]}`)}else{b=document.createElement('div');b.className='current';if(haz||goal){let img=document.createElement('img');img.src=assetBase+'assets/'+(haz||'g5/pearl_shell_goal.webp');img.alt=haz?'عائق':'الصدفة';b.append(img)}else b.textContent=arrows[l.fixed[key]]||''}if(last.some(p=>p.join(',')===key))b.classList.add('visited');let ck=l.checkpoints.findIndex(p=>p.join(',')===key);if(ck>=0){let mark=document.createElement('small');mark.className='checkpoint';mark.textContent=ar[ck];mark.setAttribute('aria-label','محطة '+ar[ck]);b.append(mark)}b.dataset.cell=key;grid.append(b)}if(last.length>1){let svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox','0 0 50 60');svg.setAttribute('class','flow-trace');let line=document.createElementNS(svg.namespaceURI,'polyline');line.setAttribute('points',last.map(([r,c])=>[(c+.5)*10,(r+.5)*10].join(',')).join(' '));svg.append(line);grid.append(svg)}host.append(grid);let launch=button('',()=>act({type:'launch'}),'launch');launch.className='launch';launch.innerHTML=`<img src="${assetBase}assets/g5/jellyfish_launcher.webp" alt=""> <span>أطلق القنديل</span>`;host.append(launch);let p=document.createElement('div');p.className='small';p.textContent=`المحاولات المتبقية: ${(l.maxAttempts??3)-s.attempts} • المحطات: ١ ← ٢ ← ٣`;host.append(p)}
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
  const prop=(e,k,v)=>{if(e[k]!==v)e[k]=v};const attr=(e,k,v)=>{if(e.getAttribute(k)!==v)e.setAttribute(k,v)};
  let refs,travelEffect=null,priorAttempts=0;
  const doc=root.ownerDocument,win=doc.defaultView;
  const arrivals=[];
  const stopTravel=()=>{for(const a of arrivals.splice(0))a.cancel();travelEffect?.cancel();travelEffect=null;if(refs)refs.traveller.hidden=true};
  const allowMotion=()=>!doc.hidden&&!win.matchMedia('(prefers-reduced-motion: reduce)').matches&&doc.documentElement.dataset.motion!=='reduce';
  scope.listen(doc,'visibilitychange',()=>{if(doc.hidden)stopTravel()});
  return {
    setState(raw,action,error){
      stopTravel();
      const state=model.snapshot(raw);
      const won=model.won(raw),active=state.mode==='expert'?{...level,...level.expert}:level;
      const hint=action.type==='hint';
      const note=error||(hint?model.hint(raw):'');
      const pose=won?'success':hint?'thinking':state.kind==='error'?'concerned':'welcome';
      if(!refs){const header=document.createElement('header'),portrait=document.createElement('img'),text=document.createElement('div'),title=document.createElement('h1'),instruction=document.createElement('p');portrait.alt='';title.textContent=level.title;instruction.textContent=level.instruction;text.append(title,instruction);header.append(text,portrait);
      const board=document.createElement('article');board.className='play';mount(active,{...state,last:null},board,send,button);
      const status=document.createElement('div');status.className='message';status.setAttribute('role','status');const tools=document.createElement('div');tools.className='tools';for(const [type,label] of [['hint','تلميح'],['reset','إعادة']])tools.append(button(label,()=>send({type}),type));const footer=document.createElement('footer');footer.append(status,tools);const choices=document.createElement('div');choices.className='expert-choices';choices.setAttribute('role','group');choices.setAttribute('aria-label','اختر التحدي قبل اللعب');for(const [id,label] of [['classic','التحدي الأصلي'],['expert','المحترفون']]){const b=button(label,()=>send({type:'challenge',mode:id}));b.dataset.challenge=id;choices.append(b)}root.replaceChildren(header,choices,board,footer);
      const grid=board.querySelector('.oceangrid'),ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg'),line=document.createElementNS(ns,'polyline');svg.setAttribute('viewBox','0 0 50 60');svg.setAttribute('class','flow-trace');svg.append(line);grid.append(svg);const traveller=document.createElement('img');traveller.className='coral-traveller';traveller.src=assetBase+'assets/g5/jellyfish_launcher.webp';traveller.alt='';traveller.draggable=false;traveller.hidden=true;traveller.setAttribute('aria-hidden','true');grid.append(traveller);
 refs={portrait,board,status,choices,traveller,cells:[...grid.querySelectorAll('[data-cell]')],svg,line,small:board.querySelector('.small'),launch:board.querySelector('#launch')};}
      refs.choices.hidden=state.started||won;for(const b of refs.choices.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.challenge===state.mode));
      const last=state.last?.path||[],visited=new Set(last.map(p=>p.join(',')));refs.cells.forEach(b=>{const key=b.dataset.cell,g=level.gates[key];b.classList.toggle('visited',visited.has(key));if(g){
 const wheel=b.querySelector('img');
 b.style.setProperty('--team',['#336253','#923b29','#633f82','#965813','#174e79'][g[0]]);
 if(action.type==='rotate'&&action.g===g[0]&&allowMotion()){
  for(const fx of wheel.getAnimations())fx.cancel();
  wheel.animate([{rotate:'-90deg',scale:.84},{rotate:'0deg',scale:1}],{duration:260,easing:'ease-out'});
 }
 const text=ar[g[0]]+' '+arrows[(state.groups[g[0]]+g[1])%4];prop(b.querySelector('span'),'textContent',text);attr(b,'aria-label','بوابة '+text+(b.querySelector('.checkpoint')?'، محطة '+b.querySelector('.checkpoint').textContent:''));attr(b.querySelector('img'),'src',assetBase+'assets/g5/'+(visited.has(key)?'coral_gate_open':'coral_gate_closed')+'.webp')}});attr(refs.line,'points',last.map(([r,c])=>[(c+.5)*10,(r+.5)*10].join(',')).join(' '));prop(refs.svg.style,'display',last.length>1?'':'none');
      if(action.type==='launch'&&state.attempts>priorAttempts&&last.length>1&&allowMotion()&&typeof refs.traveller.animate==='function'){const motion=coralTravel(last,active.cols,active.rows);refs.traveller.hidden=false;
        for(const cell of refs.cells){
          const badge=cell.querySelector('.checkpoint');
          if(!badge)continue;
          const step=last.findIndex(pos=>pos.join(',')===cell.dataset.cell);
          if(step>=0)arrivals.push(badge.animate([{scale:1},{scale:1.35,filter:'brightness(1.45)'},{scale:1}],{delay:Math.max(0,motion.duration*step/(last.length-1)-110),duration:220}));
        }
        const effect=refs.traveller.animate(motion.frames,{duration:motion.duration,easing:'linear'});travelEffect=effect;effect.finished.then(()=>{if(travelEffect===effect)stopTravel()}).catch(()=>{});}priorAttempts=state.attempts;prop(refs.small,'textContent',`المحاولات المتبقية: ${(active.maxAttempts??3)-state.attempts} • المحطات: ١ ← ٢ ← ٣`);
      attr(refs.portrait,'src',assetBase+'assets/'+level.character+'_'+pose+'.png');refs.board.querySelectorAll('button').forEach(b=>prop(b,'disabled',won||state.attempts>=(active.maxAttempts??3)));prop(refs.status,'textContent',won?'أحسنت!':note||state.feedback||'تأمل القرائن قبل الاختيار.');root.dataset.state=won?'success':state.kind;refs.status.dataset.phase=won?'success':hint?'hint':error||state.kind==='error'?'error':'interact';
    },
    dispose(){stopTravel();for(const animation of root.getAnimations({subtree:true}))animation.cancel();root.replaceChildren();}
  };
}
