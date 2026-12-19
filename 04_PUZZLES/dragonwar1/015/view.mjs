import definition from './definition.mjs';

// W02 P39. Chart coordinates and layer roles are taken from the approved
// scene. Only the live engine supplies assignments, routes and landings.
export function createView({window,document,scope,send,assetURL}){
  const model=window.Engine,d=definition;
  const chart=document.querySelector('.chart');
  const bank=document.querySelector('.inventory');
  const feedback=document.getElementById('feedback');
  const label=document.querySelector('.inventory-label');
  const doc=chart.ownerDocument, browser=doc.defaultView;
  const objects=['L03_jar','L03_trunk','L03_anchor','L03_bell','L03_whirlpool'];
  const traces=['L02_jar_trace','L02_trunk_trace','L02_anchor_trace','L02_bell_trace'];
  const x=col=>84+col*37;
  const y=row=>28+row*59;
  const dockX=390;
  const position=(node,px,py)=>{
    node.style.left=px+'px';
    node.style.top=py+'px';
    return node;
  };
  const art=(role,cls,px,py)=>{
    const img=doc.createElement('img');
    img.dataset.artRole=role;
    img.className=cls;
    img.draggable=false;img.alt='';
    img.src=assetURL('assets/w02-r18c/'+role+'.webp');
    return px==null?img:position(img,px,py);
  };
  const action=(kind,index,cls)=>{
    const b=doc.createElement('button');
    b.type='button';b.className=cls;
    b.dataset.action=kind+':'+index;
    b.dataset[kind]=index;
    scope.listen(b,'click',()=>send({kind,index}));
    return b;
  };
  d.field.forEach((dir,k)=>{
    const arrow=art('L02_current','arrow',x(k%d.width),y(Math.floor(k/d.width)));
    arrow.dataset.cell=k;arrow.dataset.dir=dir;
    arrow.style.transform='translate(-50%,-50%) rotate('+(dir==='U'?90:dir==='D'?-90:0)+'deg)';
    arrow.alt={L:'يسار',U:'أعلى',D:'أسفل'}[dir];
    chart.append(arrow);
  });
  d.finds.forEach(f=>{
    const trace=art(traces[f.object],'trace',24,y(f.row));
    trace.dataset.find=f.object;
    trace.alt='أثر '+d.objects[f.object].name+' على الشاطئ';
    chart.append(trace);
  });
  const whirl=art('L03_whirlpool','whirl',x(d.sink%d.width),y(Math.floor(d.sink/d.width)));
  whirl.alt='دوامة تبتلع الحمولة';
  chart.append(whirl);
  const docks=d.starts.map((row,i)=>{
    const b=position(action('ship',i,'dock'),dockX,y(row));
    const n=doc.createElement('b');n.textContent='١٢٣٤٥'[i];
    b.append(art('L02_mooring','post'),art('L04_selection','ring'),n);
    chart.append(b);
    return {b,n};
  });
  const items=d.objects.map((o,i)=>{
    const b=action('object',i,'item');
    const caption=doc.createElement('span');caption.textContent=o.name;
    b.append(art('L04_selection','ring'),art(objects[i],'obj'),caption);
    bank.append(b);
    return b;
  });
  const controls=['check','hint','reset'].map(type=>{
    const b=document.getElementById(type);
    scope.listen(b,'click',()=>send({type}));
    return b;
  });
  let priorSerial=null;
  let animations=new Set();
  const reduce=()=>doc.hidden||doc.documentElement.dataset.motion==='reduce'||browser.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const stop=()=>{
    for(const cancel of [...animations])cancel();
    for(const fx of chart.querySelectorAll('.splash,.bubbles'))fx.remove();
  };
  // Leave the committed endpoint visible even if a modal or background
  // tab delays the compositor. Each transient has a session-owned guard.
  const run=(node,frames,duration,done)=>{
    const motion=node.animate(frames,{duration,easing:'linear'});
    const guard=scope.timeout(finish,duration+150);
    function cancel(){
      if(!animations.delete(cancel))return;
      guard();motion.onfinish=null;motion.cancel();
    }
    function finish(){
      if(!animations.has(cancel))return;
      cancel();done?.();
    }
    animations.add(cancel);motion.onfinish=finish;
  };
  const sail=(state,moving)=>{
    for(const layer of chart.querySelectorAll('.cargo,.reward'))layer.remove();
    let longest=0;
    for(const [i,v] of (state.voyages||[]).entries()){
      const last=v.path.at(-1);
      const endX=v.sunk?x(last%d.width):58;
      const endY=y(v.sunk?Math.floor(last/d.width):v.landing);
      const cargo=art(objects[v.object],'cargo',endX,endY);
      cargo.dataset.cargo=v.object;
      if(v.sunk)cargo.style.opacity='.35';
      chart.append(cargo);
      if(!moving)continue;
      // Anchor the cargo at its committed berth. Interpolate displacement, not
      // left/top: the board need not lay out five cargo nodes at every frame.
      // The authored 180 ms per segment, turn locations and sink fade stay intact.
      const keyframe=(px,py,opacity)=>({translate:(px-endX)+'px '+(py-endY)+'px',opacity});
      const frames=[
        keyframe(dockX,y(d.starts[i]),1),
        ...v.path.map(k=>keyframe(x(k%d.width),y(Math.floor(k/d.width)),1)),
        keyframe(endX,endY,v.sunk?.35:1)
      ];
      const duration=(frames.length-1)*180;
      longest=Math.max(longest,duration);
      run(cargo,frames,duration,()=>{
        if(reduce())return;
        const fx=art(v.sunk?'L06_bubbles':'L05_splash',v.sunk?'bubbles':'splash',endX,endY);
        chart.append(fx);
        run(fx,[{opacity:0},{opacity:1},{opacity:0}],380,()=>fx.remove());
      });
    }
    if(state.won){
      const reward=art('L07_reward','reward');chart.append(reward);
      if(longest)run(reward,[{opacity:0},{opacity:0,offset:.98},{opacity:1}],longest+260);
    }
  };
  const draw=(s,a)=>{
    stop();
    const moving=a?.type==='check'&&priorSerial!==null&&s.serial!==priorSerial&&!reduce();
    priorSerial=s.serial;
    for(const [i,{b,n}] of docks.entries()){
      const v=s.assignments[i];
      b.disabled=s.won;b.setAttribute('aria-pressed',String(s.selected===i));
      b.setAttribute('aria-label','مرسى '+d.shipNames[i]+(v===null?'':'، '+d.objects[v].name));
      n.hidden=v!==null;
      const old=b.querySelector('.load');
      if(old&&old.dataset.artRole!==objects[v])old.remove();
      if(v!==null&&!b.querySelector('.load'))b.append(art(objects[v],'load'));
    }
    items.forEach((b,i)=>{
      b.dataset.assigned=String(s.assignments.includes(i));
      b.disabled=s.won;b.setAttribute('aria-pressed',String(s.selected!==null&&s.assignments[s.selected]===i));
    });
    label.textContent=s.selected===null?'اختر مرسى ثم حمّل الغرض':'حمولة '+d.shipNames[s.selected];
    feedback.textContent=s.notice;feedback.dataset.phase=s.phase;
    controls[0].disabled=controls[1].disabled=s.won;
    sail(s,moving);
  };
  scope.listen(doc,'visibilitychange',()=>{if(doc.hidden)stop()});
  for(const type of ['pagehide','blur'])scope.listen(browser,type,stop);
  return {
    setState(raw,a){draw(model.snapshot(raw),a)},
    dispose(){stop();chart.replaceChildren();bank.replaceChildren()}
  };
}

