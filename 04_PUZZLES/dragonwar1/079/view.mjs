
import level from './definition.mjs';

export function createView({window,document,scope,send,assetBase}) {
const art=k=>assetBase+'assets/w02-royal/'+k+'.webp';
const directionIcon=d=>`<img src="${art('arrow')}" class="direction-icon" aria-hidden="true" alt="" style="transform:rotate(${d*45}deg)">`;
const sprite=(key,cls)=>{const im=document.createElement('img');im.src=art(key);im.alt='';im.className=cls;return im};
const arrows=['↑','↗','→','↘','↓','↙','←','↖'];const colors=['#8b4628','#245f7e','#557c45'];function mount(l,s,host,act,button){let clues=document.createElement('div');clues.className='clues';clues.textContent=l.clues.join('  •  ');host.append(clues);let grid=document.createElement('div');grid.className='mapgrid';grid.dir='ltr';for(let r=0;r<7;r++)for(let c=0;c<4;c++){let i=l.landmarks.findIndex(a=>a.r===r&&a.c===c),key=`${r},${c}`,b;if(i>=0){b=button(l.landmarks[i].name+' '+(arrows[s.bearings[i]]||'؟'),()=>act({type:'select',i}),`lm-${i}`);b.className='landmark '+(s.active===i?'selected':'');b.innerHTML=l.landmarks[i].name+(s.bearings[i]===null?'؟':directionIcon(s.bearings[i]));b.style.color=colors[i]}else if(l.mask[r][c]===1){b=button(s.dug.includes(key)?'×':'·',()=>act({type:'dig',r,c}),`tile-${r}-${c}`);b.className='land';if(s.hit===key)b.textContent='✓';b.setAttribute('aria-label',`حفر الصف ${r+1} العمود ${c+1}`);for(let j=0;j<3;j++){if(s.bearings[j]===null)continue;let a=l.landmarks[j],dr=[-1,-1,0,1,1,1,0,-1][s.bearings[j]],dc=[0,1,1,1,0,-1,-1,-1][s.bearings[j]],y=a.r+dr,x=a.c+dc;while(l.mask[y]?.[x]){if(y===r&&x===c){let dot=document.createElement('span');dot.className='raydot';dot.style.background=colors[j];b.append(dot);break}y+=dr;x+=dc}}}else{b=document.createElement('div');b.className='water'}grid.append(b)}host.append(grid);let comp=document.createElement('div');comp.className='compass';comp.dir='ltr';let img=document.createElement('img');img.src=art('needle');img.alt='';img.style.transform=`rotate(${(s.bearings[s.active]||0)*45}deg)`;img.className='royal-needle';comp.append(img,sprite('ring','royal-ring'),(im=>{im.src=im.src.replace(/dig\.webp$/,'dig_r03.png');return im})(sprite('dig','royal-spade')));for(let d=0;d<8;d++){let b=button(arrows[d],()=>act({type:'bearing',d}),`bearing-${d}`);b.innerHTML=directionIcon(d);b.setAttribute('aria-label',['شمال','شمال شرقي','شرق','جنوب شرقي','جنوب','جنوب غربي','غرب','شمال غربي'][d]);b.className='bearing '+(s.bearings[s.active]===d?'selected':'');let a=d*Math.PI/4;b.style.left=`calc(50% + ${Math.sin(a)*76}px)`;b.style.top=`calc(50% - ${Math.cos(a)*76}px)`;comp.append(b)}let scene=document.createElement('div');scene.className='navigation-scene';scene.append(grid,comp);host.append(scene);const plaques=document.createElement('div');plaques.className='royal-readouts';l.landmarks.forEach((lm,i)=>{const pb=button(lm.name,()=>act({type:'select',i}));pb.dataset.plaque=i;plaques.append(pb)});host.append(plaques);let p=document.createElement('div');p.className='small';p.textContent=`المعلم: ${l.landmarks[s.active].name} • الحفر المتبقي: ${2-s.dug.length}`;host.append(p)}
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
  let refs,cancelAim=()=>{},releasedHeading=null;
  return {
    setState(raw,action,error){
      for(const animation of root.getAnimations({subtree:true}))animation.cancel();
      cancelAim();
      const state=model.snapshot(raw);
      const won=model.won(raw);
      const hint=action.type==='hint';
      const note=error||(hint?model.hint(raw):'');
      const pose=won?'success':hint?'thinking':state.kind==='error'?'concerned':'welcome';
      if(!refs){const header=document.createElement('header'),portrait=document.createElement('img'),text=document.createElement('div'),title=document.createElement('h1'),instruction=document.createElement('p');portrait.alt='';title.textContent=level.title;instruction.textContent=level.instruction;text.append(title,instruction);header.append(sprite('icon','royal-icon'),text,portrait);
      const board=document.createElement('article');board.className='play';mount(level,{...state,bearings:[null,null,null],dug:[],hit:null},board,send,button);
      const status=document.createElement('div');status.className='message';status.setAttribute('role','status');const tools=document.createElement('div');tools.className='tools';for(const [type,label] of [['hint','تلميح'],['reset','إعادة']])tools.append(button(label,()=>send({type}),type));const footer=document.createElement('footer');footer.append(status,tools);root.replaceChildren(header,board,footer);
      const map=board.querySelector('.mapgrid'),comp=board.querySelector('.compass');
 map.style.position='relative';
 const ns='http://www.w3.org/2000/svg';
 const plot=map.ownerDocument.createElementNS(ns,'svg');
 plot.setAttribute('viewBox','0 0 176 308');plot.setAttribute('preserveAspectRatio','none');plot.setAttribute('aria-hidden','true');plot.setAttribute('class','bearing-plot');map.append(plot);
 const lines=colors.map((color,i)=>{
  const line=map.ownerDocument.createElementNS(ns,'image');line.setAttribute('href',art(['solid','dash','dot'][i]));line.setAttribute('preserveAspectRatio','none');
  line.setAttribute('stroke',color);line.setAttribute('stroke-width',2.7);line.setAttribute('stroke-dasharray',['none','6 3','2 3'][i]);plot.append(line);return line;
 });
 let pointer=null,aimHeading=null;
 const needle=comp.querySelector('img'),doc=comp.ownerDocument,win=doc.defaultView;
 const preference=win.matchMedia('(prefers-reduced-motion: reduce)');
 const headingAt=e=>{
   const rect=comp.getBoundingClientRect(),dx=e.clientX-rect.left-rect.width/2,dy=e.clientY-rect.top-rect.height/2;
   return {degrees:Math.atan2(dx,-dy)*180/Math.PI,radius:Math.hypot(dx,dy)};
 };
 const mayFollow=()=>!doc.hidden&&!preference.matches&&doc.documentElement.dataset.motion!=='reduce';
 function endAim(restore=true){
   const id=pointer;
   pointer=null;aimHeading=null;
   if(restore){
     needle.style.transition=mayFollow()?'transform 120ms ease-out':'none';
     needle.style.transform=`rotate(${Number(needle.dataset.degrees||0)}deg)`;
     needle.style.opacity=needle.dataset.unset==='1'?'.35':'1';
   }
   if(id!==null){try{if(comp.hasPointerCapture(id))comp.releasePointerCapture(id)}catch{}}
 }
 cancelAim=()=>{if(pointer!==null)endAim()};
 scope.listen(comp,'pointerdown',e=>{
  if(pointer!==null||e.target.closest('button')||!e.isPrimary||(e.pointerType==='mouse'&&e.button!==0)||comp.querySelector('button:disabled'))return;
  pointer=e.pointerId;
  try{comp.setPointerCapture(pointer)}catch{}
 });
 scope.listen(comp,'pointermove',e=>{
  if(pointer!==e.pointerId||!mayFollow())return;
  const {degrees,radius}=headingAt(e);
  if(radius<12)return;
  const from=aimHeading??Number(needle.dataset.degrees||0);
  aimHeading=from+((degrees-from+540)%360+360)%360-180;
  needle.style.transition='none';
  needle.style.opacity='1';
  needle.style.transform=`rotate(${aimHeading}deg)`;
 });
 for(const name of ['pointercancel','lostpointercapture'])scope.listen(comp,name,e=>{if(pointer===e.pointerId)endAim()});
 scope.listen(doc,'visibilitychange',()=>{if(doc.hidden)cancelAim()});
 for(const name of ['blur','resize'])scope.listen(win,name,cancelAim);
 scope.listen(preference,'change',cancelAim);
 scope.listen(comp,'pointerup',e=>{
  if(pointer!==e.pointerId)return;
  const {degrees,radius}=headingAt(e);
  if(radius<=30){endAim();return}
  releasedHeading=aimHeading;
  endAim(false);
  send({type:'bearing',d:(Math.round(degrees/45)+8)%8});
 });
 const readout=document.createElement('output');readout.className='bearing-readout';comp.append(readout);
 const landmarks=[...map.querySelectorAll('.landmark')].map(b=>{const id=Number(b.id.slice(3)),name=b.textContent.slice(0,-1);b.innerHTML='';const text=document.createTextNode(level.landmarks[id].name+'؟');const label=document.createElement('span');label.append(text);b.append(sprite(['moon','sun','star'][id],'royal-symbol'),label);const temp=document.createElement('span');temp.innerHTML=directionIcon(0);const svg=temp.firstElementChild;svg.style.display='none';b.append(svg);return {b,id,text,svg}});
 const lands=[...map.querySelectorAll('.land')].map(b=>{const [,r,c]=b.id.split('-').map(Number),text=b.firstChild;const dots=colors.map(color=>{const x=document.createElement('span');x.className='raydot';x.style.background=color;x.style.display='none';b.append(x);return x});return {b,r,c,text,dots}});
 refs={lines,readout,portrait,board,status,landmarks,lands,compass:comp.querySelector('img'),bearings:[...comp.querySelectorAll('.bearing')],small:board.querySelector('.small')};}
      const rays=state.bearings.map((d,j)=>{const hit=new Set();if(d===null)return hit;const a=level.landmarks[j],dr=[-1,-1,0,1,1,1,0,-1][d],dc=[0,1,1,1,0,-1,-1,-1][d];let y=a.r+dr,x=a.c+dc;while(level.mask[y]?.[x]){hit.add(y+','+x);y+=dr;x+=dc}return hit});
 refs.lines.forEach((line,j)=>{
  const a=level.landmarks[j],last=[...rays[j]].at(-1);
  line.style.display=last?'':'none';if(!last)return;
  const [r,c]=last.split(',').map(Number);
  const pitch=44;
  const x=pitch*(a.c+.5),y=pitch*(a.r+.5),dx=pitch*(c-a.c),dy=pitch*(r-a.r);line.setAttribute('width',Math.hypot(dx,dy));line.setAttribute('height',5);line.setAttribute('transform',`translate(${x} ${y}) rotate(${Math.atan2(dy,dx)*180/Math.PI}) translate(0 -2.5)`);
 });
 const angle=state.bearings[state.active];
 refs.board.querySelectorAll('[data-plaque]').forEach(pb=>{const i=Number(pb.dataset.plaque),d=state.bearings[i];pb.textContent=level.landmarks[i].name+(d==null?' · —':' · '+d*45+'°');pb.setAttribute('aria-pressed',String(i===state.active))});
 refs.readout.textContent=level.landmarks[state.active].name+' · '+(angle==null?'حدّد الاتجاه':(angle*45)+'°');
 refs.landmarks.forEach(({b,id,text,svg})=>{const d=state.bearings[id];b.classList.toggle('selected',state.active===id);prop(text,'nodeValue',level.landmarks[id].name+(d===null?'؟':''));prop(svg.style,'display',d===null?'none':'');if(d!==null)prop(svg.style,'transform',`rotate(${d*45}deg)`)});
 refs.lands.forEach(({b,r,c,text,dots})=>{const k=r+','+c;b.classList.toggle('crossing',rays.every(ray=>ray.has(k)));prop(text,'nodeValue',state.hit===k?'✓':state.dug.includes(k)?'×':'·');dots.forEach((dot,j)=>prop(dot.style,'display',rays[j].has(k)?'':'none'))});
 const doc=refs.compass.ownerDocument,css=refs.compass.style;
 const start=releasedHeading??Number(refs.compass.dataset.degrees||0);
 releasedHeading=null;
 const target=(angle??0)*45;
 const spin=angle!=null&&refs.compass.dataset.landmark===String(state.active)&&action.type==='bearing'&&!error&&!doc.hidden&&doc.documentElement.dataset.motion!=='reduce'&&!doc.defaultView.matchMedia('(prefers-reduced-motion:reduce)').matches;
 const heading=spin?start+((target-start+540)%360+360)%360-180:target;
 refs.compass.dataset.degrees=String(heading);
 refs.compass.dataset.landmark=String(state.active);
 refs.compass.dataset.unset=angle==null?'1':'0';
 css.transition=spin?'transform 80ms ease-out':'none';
 css.opacity=angle==null?'.35':'1';
 prop(css,'transform',`rotate(${heading}deg)`);refs.bearings.forEach((b,d)=>{const selected=state.bearings[state.active]===d;b.classList.toggle('selected',selected);attr(b,'aria-pressed',String(selected))});prop(refs.small,'textContent',`المعلم: ${level.landmarks[state.active].name} • الحفر المتبقي: ${2-state.dug.length}`);
      attr(refs.portrait,'src',assetBase+'assets/'+level.character+'_'+pose+'.png');refs.board.querySelectorAll('button').forEach(b=>prop(b,'disabled',won));prop(refs.status,'textContent',won?'أحسنت!':note||state.feedback||'تأمل القرائن قبل الاختيار.');root.dataset.state=won?'success':state.kind;refs.status.dataset.phase=won?'success':hint?'hint':error||state.kind==='error'?'error':'interact';
    },
    dispose(){cancelAim();for(const animation of root.getAnimations({subtree:true}))animation.cancel();root.replaceChildren();}
  };
}
