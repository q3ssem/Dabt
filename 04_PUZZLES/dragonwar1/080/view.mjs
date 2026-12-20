
import {ORDER,stageOf,RECT} from './stages.mjs';

// Visual trajectory is derived only from the already committed engine trace.
// Positions are measured in cell-width/height units, no extra moves or solver hints.
export function coralTravel(path,cols,rows){
 const n=Math.max(0,path.length-1);
 const duration=Math.max(460,Math.min(2800,n*145));
 const frames=path.map(([r,c],i)=>{
   const prev=path[Math.max(0,i-1)],next=path[Math.min(n,i+1)];
   const lean=Math.max(-9,Math.min(9,(next[1]-prev[1])*5));
   return {offset:n?i/n:0,left:((c+.5)/cols*100)+'%',top:((r+.5)/rows*100)+'%',
     transform:`translate(-50%,-50%) rotate(${lean}deg) scale(${i===0?.86:i===n?.92:1})`,
     easing:i===0?'cubic-bezier(.25,.1,.68,1)':i===n-1?'cubic-bezier(.2,.55,.55,1)':'linear'};
 });
 return {duration,frames};
}

export function createView({window,document,scope,send,assetBase,assetURL,loadAsset}) {
// FINAL100: new stages draw their own scene (R06 background, R05/R04 surface and gate frame, R07 hazards, the stage goal +
// R08 goal badge), requested only for the stage on screen. Group numbers, colours, live arrows and station numbers stay the
// board's own live indicators (R08 asks not to show a second set). The protected original level keeps its art.
const load=p=>loadAsset?loadAsset(p):Promise.resolve(assetURL?assetURL(p):assetBase+p);
let ART=null,MINE=null;const late=(p,apply)=>{const m=MINE;load(p).then(u=>{if(m===MINE)apply(u)},()=>{})};
// W02 P44 R06, coral-07: this is the existing board in both modes.
// Preserve direct gate taps and the separate production gate states.
const directions=['أعلى','يمين','أسفل','يسار'];
const ar=['١','٢','٣','٤','٥'];
function arrow(turn) {
 const icon=document.createElement('i');
 icon.className='coral-arrow';
 icon.setAttribute('aria-hidden','true');
 icon.style.transform='rotate('+(turn*90)+'deg)';
 return icon;
}
function mount(l,host,act,button) {
 const grid=document.createElement('div');
 grid.className='oceangrid';grid.dir='ltr';
 let scene=null;if(ART){scene=document.createElement('div');scene.className='coral-scene';late(ART.dir+'background.webp',u=>{scene.style.backgroundImage=`url("${u}")`});
  const surface=document.createElement('img');surface.className='coral-surface';surface.alt='';surface.draggable=false;late(ART.dir+'surface.webp',u=>{surface.src=u});
  for(const e of [surface,grid]){e.style.left=RECT[0]*100+'%';e.style.top=RECT[1]*100+'%';e.style.width=RECT[2]*100+'%';e.style.height=RECT[3]*100+'%'}
  grid.classList.add('f100');grid.style.setProperty('--fit',Math.round(ART.fit*100)+'%');scene.append(surface,grid)}
 const terrain=['arch','pearl','plate']; // Stage 7, world 2
 for(let r=0;r<l.rows;r++)for(let c=0;c<l.cols;c++){
  const key=r+','+c,g=l.gates[key],haz=l.hazards[key],goal=key===l.goal.join(',');
  const b=g?button('',()=>act({type:'rotate',g:g[0]}),'gate-'+g[0]+'-'+r+'-'+c):document.createElement('div');
  b.className=g?'gate':'current';
  if(g){
   const img=document.createElement('img');
   img.className='coral-gate';img.alt='';img.draggable=false;b.dataset.group=String(g[0]);if(ART)late(ART.dir+'gate_frame.webp',u=>{img.src=u});
   const label=document.createElement('span');
   label.textContent=ar[g[0]];
   b.style.setProperty('--team',['#336253','#923b29','#633f82','#965813','#174e79'][g[0]]);
   b.append(img,arrow((l.initial[g[0]]+g[1])%4),label);
  }else if(haz){
   if(ART){b.classList.add(haz==='whirlpool.png'?'whirlpool':'rock');const h=document.createElement('img');h.className='hazard-art';h.alt='';h.draggable=false;late(haz==='whirlpool.png'?'assets/f100/shared/whirl.webp':(ART.props?ART.props[key]:ART.dir+'obstacle_a.webp'),u=>{h.src=u});b.append(h)}
   else b.classList.add('reef-'+terrain[(r+c)%terrain.length],haz==='whirlpool.png'?'whirlpool':'rock');
   b.setAttribute('role','img');
   b.setAttribute('aria-label',haz==='whirlpool.png'?'دوّامة':'صخرة');
  }else if(goal){
   const img=document.createElement('img');
   if(ART){late(ART.dir+'goal.webp',u=>{img.src=u});const badge=document.createElement('img');badge.className='goalmark';badge.alt='';late('assets/f100/markers/goal_target.webp',u=>{badge.src=u});b.append(img,badge)}else{img.src=assetBase+'assets/g5/pearl_shell_goal.webp';b.append(img)}img.alt='الصدفة';
  }else if(Number.isInteger(l.fixed[key])){
   b.setAttribute('role','img');b.setAttribute('aria-label','تيار إلى '+directions[l.fixed[key]]);
   b.append(arrow(l.fixed[key]));
  }
  const ck=l.checkpoints.findIndex(p=>p.join(',')===key);
  if(ck>=0){
   const mark=document.createElement('small');
   mark.className='checkpoint';mark.textContent=ar[ck];mark.setAttribute('aria-label','محطة '+ar[ck]);
   if(!g)b.setAttribute('aria-label',b.getAttribute('aria-label')+'، محطة '+ar[ck]);
   b.append(mark);
  }
  if(key===l.start.join(',')){
   const start=document.createElement('small');
   start.className='coral-start';start.textContent='بدء';b.append(start);
  }
  b.dataset.cell=key;grid.append(b);
 }
 host.append(scene||grid);
 const launch=button('',()=>act({type:'launch'}),'launch');
 launch.className='launch';
 launch.innerHTML='<img src="'+assetBase+'assets/g5/jellyfish_launcher.webp" alt=""> <span>أطلق القنديل</span>';
 host.append(launch);
 const p=document.createElement('div');p.className='small';host.append(p);
}
// The image segments connect only the cell centers in the committed engine trace.
// Original grid pitch in the workshop is 72 by 66. Both axes scale together.
function drawCurrent(trail,path,l){
 const parts=document.createDocumentFragment();
 for(let i=1;i<path.length;i++){
  const [r,c]=path[i-1],[r1,c1]=path[i];
  const dx=(c1-c)*72,dy=(r1-r)*66;
  const part=document.createElement('i');
  part.style.left=((c+.5)*100/l.cols)+'%';
  part.style.top=((r+.5)*100/l.rows)+'%';
  part.style.width=(Math.hypot(dx,dy)*100/(l.cols*72))+'%';
  part.style.transform='rotate('+Math.atan2(dy,dx)+'rad)';
  parts.append(part);
 }
 trail.replaceChildren(parts);
}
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
  const preference=win.matchMedia('(prefers-reduced-motion: reduce)');
  const arrivals=[];
  const turnEffects=[];
  const stopTravel=()=>{for(const a of turnEffects.splice(0))a.cancel();for(const a of arrivals.splice(0))a.cancel();travelEffect?.cancel();travelEffect=null;if(refs)refs.traveller.hidden=refs.bubbles.hidden=true};
  const allowMotion=()=>!doc.hidden&&!preference.matches&&doc.documentElement.dataset.motion!=='reduce';
  scope.listen(doc,'visibilitychange',()=>{if(doc.hidden)stopTravel()});
  scope.listen(win,'resize',stopTravel);
  scope.listen(preference,'change',stopTravel);
  // Transform-only playback from actual laid-out cell centers. Physical path
  // and completion remain the engine trace; resize cancels stale geometry.
  function laidOutFrames(path,motion){
    return path.map(([r,c],i)=>{
      const cell=refs.byCell.get(r+','+c);
      const f=motion.frames[i];
      const x=cell.offsetLeft+cell.offsetWidth/2,y=cell.offsetTop+cell.offsetHeight/2;
      return {offset:f.offset,easing:f.easing,transform:`translate(${x}px,${y}px) ${f.transform}`};
    });
  }
  return {
    setState(raw,action,error){
      stopTravel();
      const id=model.active(raw),stage=stageOf(id),level=stage.level;if(id!==MINE){MINE=id;ART=stage.art;refs=null;root.replaceChildren();root.classList.toggle('f100',!!ART)}
      const state=model.snapshot(raw);
      const won=model.won(raw),active=state.mode==='expert'&&level.expert?{...level,...level.expert}:level;
      const hint=action.type==='hint';
      const note=error||(hint?model.hint(raw):'');
      const pose=won?'success':hint?'thinking':state.kind==='error'?'concerned':'welcome';
      if(!refs){const header=document.createElement('header'),portrait=document.createElement('img'),text=document.createElement('div'),title=document.createElement('h1'),instruction=document.createElement('p');portrait.alt='';title.textContent=level.title;instruction.textContent=(ART?'المرحلة '+['٠','١','٢','٣','٤','٥','٦','٧','٨','٩'].reduce((s,d,i)=>s.replaceAll(String(i),d),String(ORDER.indexOf(id)+1))+(stage.titleAr?' · '+stage.titleAr:'')+' — ':'')+level.instruction;text.append(title,instruction);header.append(text,portrait);
      const board=document.createElement('article');board.className='play';mount(active,board,send,button);
      const status=document.createElement('div');status.className='message';status.setAttribute('role','status');const tools=document.createElement('div');tools.className='tools';for(const [type,label,action] of [['hint','تلميح','hint'],['reset','إعادة','resetStage']])tools.append(button(label,()=>send({type:action}),type));const footer=document.createElement('footer');footer.append(status,tools);const choices=document.createElement('div');choices.className='expert-choices';choices.setAttribute('role','group');choices.setAttribute('aria-label','اختر التحدي قبل اللعب');for(const [id,label] of [['classic','التحدي الأصلي'],['expert','المحترفون']]){const b=button(label,()=>send({type:'challenge',mode:id}));b.dataset.challenge=id;choices.append(b)}if(!level.expert)choices.hidden=true;root.replaceChildren(header,choices,board,footer);
      const grid=board.querySelector('.oceangrid');
      const trail=document.createElement('div');
      trail.className='flow-trace';
      trail.setAttribute('aria-hidden','true');
      const traveller=document.createElement('img');
      traveller.className='coral-traveller';
      traveller.src=assetBase+'assets/g5/jellyfish_launcher.webp';
      traveller.alt='';traveller.draggable=false;traveller.hidden=true;
      const bubbles=document.createElement('div');
      bubbles.className='coral-bubbles'; bubbles.hidden=true;
      bubbles.setAttribute('aria-hidden','true');
      for(const sprite of [bubbles,traveller]){sprite.style.left='0';sprite.style.top='0'}
      grid.append(trail,bubbles,traveller);
      refs={portrait,board,status,choices,traveller,bubbles,cells:[...grid.querySelectorAll('[data-cell]')],trail,byCell:new Map([...grid.querySelectorAll('[data-cell]')].map(el=>[el.dataset.cell,el])),small:board.querySelector('.small'),launch:board.querySelector('#launch')};}
      for(const b of refs.choices.querySelectorAll('button')){
        prop(b,'disabled',state.started||won);
        attr(b,'aria-pressed',String(b.dataset.challenge===state.mode));
      }
      const last=state.last?.path||[],visited=new Set(last.map(p=>p.join(',')));
      refs.cells.forEach(b=>{
        const key=b.dataset.cell,g=level.gates[key];
        b.classList.toggle('visited',visited.has(key));
        if(!g)return;
        const angle=(state.groups[g[0]]+g[1])%4,icon=b.querySelector('.coral-arrow');
        const target='rotate('+angle*90+'deg)';
        const moved=icon.style.transform!==target;
        prop(icon.style,'transform',target);
        if(moved&&action.type==='rotate'&&action.g===g[0]&&allowMotion()&&typeof icon.animate==='function'){
          turnEffects.push(icon.animate([{transform:'rotate('+(angle*90-90)+'deg)'},{transform:target}],{duration:125,easing:'ease-out'}));
        }
        const checkpoint=b.querySelector('.checkpoint');
        attr(b,'aria-label','بوابة '+ar[g[0]]+'، اتجاه '+directions[angle]+(checkpoint?'، محطة '+checkpoint.textContent:'')+(key===level.start.join(',')?'، بدء':''));
        if(!ART)attr(b.querySelector('.coral-gate'),'src',assetBase+'assets/g5/'+(visited.has(key)?'coral_gate_open':'coral_gate_closed')+'.webp');
      });
      drawCurrent(refs.trail,last,active);
      if(action.type==='launch'&&state.attempts>priorAttempts&&last.length>1&&allowMotion()&&typeof refs.traveller.animate==='function'){const motion=coralTravel(last,active.cols,active.rows),frames=laidOutFrames(last,motion);refs.traveller.hidden=refs.bubbles.hidden=false;
        arrivals.push(refs.bubbles.animate(frames.map(({transform,offset,easing},i)=>({transform,offset,easing,opacity:i===0?.25:i===frames.length-1?0:.7})),{duration:motion.duration,easing:'linear'}));
        for(const cell of refs.cells){
          const badge=cell.querySelector('.checkpoint');
          if(!badge)continue;
          const step=last.findIndex(pos=>pos.join(',')===cell.dataset.cell);
          if(step>=0)arrivals.push(badge.animate([{scale:1},{scale:1.35,filter:'brightness(1.45)'},{scale:1}],{delay:Math.max(0,motion.duration*step/(last.length-1)-110),duration:220}));
        }
        const effect=refs.traveller.animate(frames,{duration:motion.duration,easing:'linear'});travelEffect=effect;effect.finished.then(()=>{if(travelEffect===effect)stopTravel()}).catch(()=>{});}priorAttempts=state.attempts;prop(refs.small,'textContent',`المحاولات المتبقية: ${(active.maxAttempts??3)-state.attempts} • المحطات: ١ ← ٢ ← ٣`);
      attr(refs.portrait,'src',assetBase+'assets/'+(level.character||'ward')+'_'+pose+'.png');refs.board.querySelectorAll('button').forEach(b=>prop(b,'disabled',won||state.attempts>=(active.maxAttempts??3)));prop(refs.status,'textContent',won?'أحسنت!':note||state.feedback||'تأمل القرائن قبل الاختيار.');root.dataset.state=won?'success':state.kind;refs.status.dataset.phase=won?'success':hint?'hint':error||state.kind==='error'?'error':'interact';
    },
    dispose(){stopTravel();for(const animation of root.getAnimations({subtree:true}))animation.cancel();root.replaceChildren();}
  };
}
