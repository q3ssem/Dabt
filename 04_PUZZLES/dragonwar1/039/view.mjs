import level from './definition.mjs';

// Approved W02 P36 geometry. All channels are image segments, not lines.
const nodes={"F": [42.3, 228.3], "A": [138.7, 241.4], "B": [90.0, 342.8], "C": [116.2, 51.6], "D": [270.6, 288.9], "v0": [204.9, 264.8], "v1": [97.4, 184.9], "pink": [126.1, 120.8], "v2": [181.5, 186.0], "red": [235.8, 141.7], "v3": [151.7, 309.9], "v4": [146.7, 449.9], "purple": [211.8, 417.5], "v5": [149.4, 380.1], "white": [211.4, 347.6], "v6": [249.8, 54.6], "gold": [302.4, 119.8], "v7": [188.0, 88.2], "v8": [318.7, 197.7], "v9": [279.2, 364.2], "v10": [249.9, 210.9]};
const edges=[["A", "D"], ["A", "pink"], ["A", "red"], ["B", "D"], ["B", "purple"], ["B", "white"], ["C", "gold"], ["C", "red"], ["D", "gold"], ["D", "purple"], ["D", "red"]];
const labels=['أ','ب','ج','د'];
const flowers=['gold','pink','purple','red','white'];
const petals=['L02_golden','L02_pink','L02_violet','L02_red','L02_white'];
const ar=v=>String(Number.isInteger(v)?v:Number(v.toFixed(2))).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d]);
const positions=Object.fromEntries(Object.entries(nodes).map(([k,[x,y]])=>[k,[(x-42.3)*1.18+35,y*1.18+5]]));

export function createView({window,document,scope,send,assetURL}){
  const model=window.Engine;
  const board=document.getElementById('board');
  const doc=board.ownerDocument,win=doc.defaultView;
  const held=document.getElementById('held'),note=document.getElementById('feedback');
  const check=document.getElementById('check'),hint=document.getElementById('hint');
  const make=(tag,cls,node)=>{
    const item=doc.createElement(tag);item.className=cls;
    if(node){const [x,y]=positions[node];item.style.left=x+'px';item.style.top=y+'px'}
    return item;
  };
  const bind=(img,key)=>{
    if(img.dataset.artRole===key)return;
    img.dataset.artRole=key;
    img.src=assetURL('assets/w02-r18c/'+key+'.webp');
  };
  const art=(key,cls)=>{
    const img=make('img',cls);img.draggable=false;img.alt='';
    bind(img,key);return img;
  };
  const segment=(from,to,alwaysWet)=>{
    const [x,y]=positions[from],[u,v]=positions[to];
    // W02's preview removes only transparent margins. Keep original file bytes.
    const dry=make('span','segment'),wet=make('span','segment wet');
    dry.append(art('L02_channel','channel'));
    wet.append(art('L06_wet','surface'));
    for(const img of [dry,wet]){
      img.style.left=x+'px';img.style.top=y+'px';
      img.style.width=Math.hypot(u-x,v-y)+'px';
      img.style.transform='translateY(-50%) rotate('+Math.atan2(v-y,u-x)+'rad)';
      board.append(img);
    }
    wet.hidden=!alwaysWet;
    return wet;
  };
  for(const basin of ['A','B','C'])segment('F',basin,true);
  const waterways=edges.map(([from,to],i)=>[
    segment(from,'v'+i,false),segment('v'+i,to,false)
  ]);
  const node=(name,cls,key)=>{
    const e=make('div','node '+cls,name),caption=make('b','');
    e.append(art(key,''),caption);board.append(e);
    return caption;
  };
  node('F','fountain','L02_fountain').textContent=ar(level.source);
  const basins=['A','B','C','D'].map(n=>node(n,'basin','L02_basin'));
  const pots=flowers.map((n,i)=>node(n,'flower',petals[i]));
  const gates=edges.map(([from,to],i)=>{
    const b=make('button','gate','v'+i);
    b.type='button';b.dataset.gate=i;
    const target=to==='D'?labels[3]:level.flowers[flowers.indexOf(to)];
    b.setAttribute('aria-label','بوابة '+ar(i+1)+' من '+labels['ABCD'.indexOf(from)]+' إلى '+target);
    const base=art('L03_closed','base'),counter=make('span','flow');counter.dataset.flow='';
    b.append(base,counter);board.append(b);
    scope.listen(b,'click',()=>send({type:'toggle',index:i}));
    return {b,base,counter};
  });
  for(const type of ['check','reset','hint'])scope.listen(document.getElementById(type),'click',()=>send({type}));
  let latest=null,active=null;
  const paintState=s=>{
    const f=s.facts;
    gates.forEach(({b,base,counter},i)=>{
      b.disabled=s.solved;b.dataset.open=String(s.value[i]);b.setAttribute('aria-pressed',String(s.value[i]));
      bind(base,s.value[i]?'L04_open':'L03_closed');
      counter.textContent=ar(f.flows[i]);
      for(const wet of waterways[i])wet.hidden=f.flows[i]<=0;
    });
    basins.forEach((el,i)=>el.textContent=labels[i]+' · '+ar(f.amounts[i]));
    pots.forEach((el,i)=>{
      el.parentNode.dataset.flower=i;
      el.parentNode.dataset.match=String(f.values[i]===level.targets[i]);
      el.textContent=ar(f.values[i])+' / '+ar(level.targets[i]);
    });
    held.textContent='الماء المحتجز: '+ar(f.held)+' وحدة';
    check.disabled=s.solved||s.checked;hint.disabled=s.solved;
    const prior=document.querySelector('.reward');
    if(!s.solved)prior?.remove();
    else if(!prior){
      const reward=art('L07_butterfly','reward');reward.alt='مكافأة النجاح';
      document.getElementById('app').append(reward);
    }
  };
  // The model commits synchronously. Only the flow labels and wet textures
  // wait for the 185 ms contact. Never let a stale tween change a new state.
  const stop=()=>{
    if(!active)return;
    const old=active;active=null;
    old.start?.();old.finish?.();old.animation?.cancel();old.mask.remove();
    paintState(latest);
  };
  const reduced=()=>doc.hidden||doc.documentElement.dataset.motion==='reduce'||win.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const move=(i,opening)=>{
    const g=gates[i];g.b.setAttribute('aria-pressed',String(opening));
    bind(g.base,opening?'L04_open':'L03_closed');
    const mask=art('L03_closed','moving');
    mask.style.opacity=opening?'1':'0';g.b.append(mask);
    const txn=active={mask};
    const frames=[{transform:'translateY(0)',opacity:1},{transform:'translateY(-7px)',opacity:0}];
    txn.start=scope.timeout(()=>{
      if(active!==txn)return;
      if(reduced()){stop();return}
      txn.animation=mask.animate(opening?frames:frames.reverse(),{duration:185,easing:'ease-out'});
      txn.finish=scope.timeout(()=>{if(active===txn)stop()},185);
    },0);
  };
  scope.listen(doc,'visibilitychange',()=>{if(doc.hidden)stop()});
  for(const type of ['pagehide','blur'])scope.listen(win,type,stop);
  return {
    setState(raw,a,error){
      stop();
      const before=latest;latest=model.snapshot(raw);
      const s=latest;
      note.textContent=error||(a.type==='hint'?model.hint(raw):
        s.solved?'نجحت! فُتح الطريق.':s.checked?'لم تتوافق الشروط جميعها؛ راجع اللوحة.':
        s.value.some(Boolean)?'توزيع الماء وفق المخارج المفتوحة.':'النافورة تقسم الماء بالتساوي على أ، ب، ج.');
      note.dataset.phase=error?'error':a.type==='hint'?'hint':s.solved?'success':s.checked?'error':'interact';
      note.dataset.kind=note.dataset.phase;
      if(before&&!error&&a.type==='toggle'&&before.value[a.index]!==s.value[a.index]&&!reduced()){
        check.disabled=false;move(a.index,s.value[a.index]);
      }else paintState(s);
    },
    dispose(){stop();board.replaceChildren()}
  };
}
