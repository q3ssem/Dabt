import level from './definition.mjs';

// Map the W02 scene to the production discrete tide. The view does not
// predict safe routes or advance the clock. Only the engine can do that.
export function createView({document,window,scope,send,assetURL}){
  const model=window.Engine,E=model.rules;
  const board=document.getElementById('board'),status=document.getElementById('status');
  const feedback=document.getElementById('feedback'),hint=document.getElementById('hint');
  const doc=board.ownerDocument,win=doc.defaultView;
  const role={shore:'L02_shore',fixed:'L04_fixed',dry:'L03_dry',flooded:'L04_flooded'};
  const bind=(img,key)=>{
    if(img.dataset.artRole!==key){
      img.dataset.artRole=key;img.src=assetURL('assets/w02-r18c/'+key+'.webp');
    }
  };
  const art=(key,cls)=>{
    const img=doc.createElement('img');img.alt='';img.draggable=false;
    img.className=cls;bind(img,key);return img;
  };
  document.getElementById('rules').textContent=level.rules;
  document.getElementById('legend').textContent=level.legend;
  document.getElementById('title').textContent=level.name;
  const cells=Array.from({length:level.width*level.height},(_,index)=>{
    const b=doc.createElement('button');
    b.className='cell';b.dataset.cell=index;b.type='button';
    const rock=art('L03_dry','art'),ripple=art('L05_ripple','ripple');
    ripple.hidden=true;
    const label=doc.createElement('span');label.className='marker';
    b.append(rock,ripple,label);
    if(index===2)b.append(art('L02_flag','flag'));
    scope.listen(b,'click',()=>send({type:'source',index}));
    board.append(b);
    return {b,rock,ripple,label};
  });
  const player=art('explorer_top','player');
  board.append(player);
  for(const type of ['reset','hint'])scope.listen(document.getElementById(type),'click',()=>send({type}));
  let prior=null,fx=null;
  const cancel=()=>{
    if(!fx)return;
    const active=fx;fx=null;active.begin?.();active.end?.();
    for(const a of active.tweens)a.cancel();
    for(const c of active.turning)c.ripple.hidden=true;
    player.style.transform='';
  };
  const reduced=()=>doc.hidden||doc.documentElement.dataset.motion==='reduce'||win.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const step=(from,to,turning)=>{
    if(reduced())return;
    const shift=from!==to;
    const x=100*(from%level.width-to%level.width)/(level.width*.14);
    const y=100*(Math.floor(from/level.width)-Math.floor(to/level.width))/(level.height*.1);
    const start='translate('+x+'%,'+y+'%)';
    if(shift)player.style.transform=start;
    const tx=fx={turning,tweens:[]};
    tx.begin=scope.timeout(()=>{
      if(tx!==fx)return;
      if(reduced()){cancel();return}
      const animate=(node,points,easing='ease-out')=>tx.tweens.push(node.animate(points,{duration:210,easing}));
      if(shift){
        player.style.transform='';
        animate(player,[{transform:start},{transform:'translate(0,0)'}],'cubic-bezier(.22,.7,.27,1)');
      }
      for(const {rock,ripple} of turning){
        ripple.hidden=false;
        animate(ripple,[{opacity:0,transform:'scale(.82)'},{opacity:.82,offset:.3},{opacity:0,transform:'scale(1.09)'}]);
        animate(rock,[{opacity:.72},{opacity:1}]);
      }
      tx.end=scope.timeout(()=>{if(fx===tx)cancel()},210);
    },0);
  };
  const render=(s,previous)=>{
    const turning=[],won=E.won(s);
    status.textContent='الدقة '+s.t+' · الأرقام حتى انقلاب الصخرة';
    status.dataset.tick=s.t;hint.disabled=won;
    cells.forEach((cell,index)=>{
      const {b,rock,label}=cell,q=E.rock(index,s.t);
      const kind=q.shore?'shore':q.empty?'empty':q.remaining===null?'fixed':q.safe?'dry':'flooded';
      b.dataset.kind=kind;b.disabled=won;
      b.classList.toggle('current',index===s.p);
      b.setAttribute('aria-label','صف '+(Math.floor(index/level.width)+1)+' عمود '+(index%level.width+1)+' '+
        (q.shore?'شاطئ':q.empty?'ماء':q.safe?'مكشوفة':'مغمورة')+' '+(q.remaining??''));
      rock.hidden=!!q.empty;
      if(!q.empty)bind(rock,role[kind]);
      label.hidden=!!(q.empty||q.shore);
      label.textContent=q.remaining===null?'ثابت':(q.remaining??'');
      if(previous&&!q.empty&&!q.shore&&E.rock(index,previous.t).safe!==q.safe)turning.push(cell);
    });
    player.style.left=(s.p%level.width*100/level.width+3)+'%';
    player.style.top=(Math.floor(s.p/level.width)*100/level.height+1.5)+'%';
    if(previous)step(previous.p,s.p,turning);
  };
  scope.listen(doc,'visibilitychange',()=>{if(doc.hidden)cancel()});
  for(const type of ['blur','pagehide'])scope.listen(win,type,cancel);
  return {
    setState(raw,a,error){
      const s=model.snapshot(raw),advance=a.type==='source'&&prior&&s.t===prior.t+1;
      if(advance||a.type==='reset'||a.type==='restore'||!prior){cancel();render(s,advance?prior:null)}
      prior=s;
      const won=E.won(s);
      feedback.textContent=won?'أحسنت! وصلت إلى الشاطئ.':error||(a.type==='hint'?model.hint(raw):'اختر وجهة مجاورة أو انتظر على موقعك.');
      board.dataset.phase=feedback.dataset.kind=status.dataset.phase=feedback.dataset.phase=won?'success':error?'error':a.type==='hint'?'hint':'interact';
    },
    dispose(){cancel();board.replaceChildren()}
  };
}
