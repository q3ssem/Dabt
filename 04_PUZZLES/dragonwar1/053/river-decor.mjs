// R03.7: verified original River Forge art pack installed.
export const RIVER_DECOR_AVAILABLE=true;
export const DECOR_CSS=`.river-decor{position:absolute;pointer-events:none;user-select:none;object-fit:contain;z-index:1}.river-cottage{top:0.5%;right:2%;width:25%;height:14%;object-position:right bottom}.river-clouds{top:0;left:21%;width:39%;height:13%;opacity:.72;animation:river-cloud-drift 30s ease-in-out infinite alternate}.river-birds{top:7%;left:36%;width:22%;height:8%;opacity:.86;animation:river-birds-drift 22s linear infinite alternate}@keyframes river-cloud-drift{from{transform:translateX(-9%)}to{transform:translateX(18%)}}@keyframes river-birds-drift{0%{transform:translate(-20%,2%) rotate(-1deg)}28%{transform:translate(-4%,-5%) rotate(0deg)}58%{transform:translate(17%,-12%) rotate(1deg)}82%{transform:translate(29%,-4%) rotate(0deg)}100%{transform:translate(38%,4%) rotate(-1deg)}}@media(prefers-reduced-motion:reduce){.river-decor{animation:none!important}}:host-context(html[data-motion=reduce]) .river-decor{animation:none!important}`;
export function mountRiverDecor(board,img){if(!RIVER_DECOR_AVAILABLE)return;for(const [name,cls] of [['river_cottage','river-cottage'],['river_clouds','river-clouds'],['river_birds','river-birds']]){const node=img('env/'+name,'river-decor '+cls,'');node.setAttribute('aria-hidden','true');node.addEventListener('error',()=>{node.hidden=true},{once:true});board.append(node);}}

// W01 P08 R11 (owner-approved motion art, standalone R11 derivatives): ornamental river environment —
// drifting current, swaying willows, 4-frame birds and butterflies.
// Decoration only: no pointer events, no state, no rules, no save. River board art stays the host river_world_main: R11 river_wide needs the R11 bank geometry (touch layout), not ported.
// Stops when the board leaves the DOM,
// while the page is hidden, and under reduced motion (frozen, flyers hidden).
export const R11_CSS=`.r11-env{position:absolute;inset:0;pointer-events:none;z-index:1;overflow:hidden}.r11-env img{position:absolute;object-fit:contain;pointer-events:none;user-select:none}.r11-env .current-water{width:28%;height:85%;left:50%;top:8%;opacity:.28;object-fit:fill;transform:translateX(-50%)}.r11-env .willow-left,.r11-env .willow-right{width:16%;height:26%;top:-10%;transform-origin:top center;opacity:.76}.r11-env .willow-left{left:3%}.r11-env .willow-right{right:3%;transform:scaleX(-1)}.r11-env .bird{width:13%;height:12%;left:110%;top:13%;filter:drop-shadow(0 2px 1px #294d4d30)}.r11-env .butterfly{width:8%;height:8%;left:17%;top:35%;opacity:.92}.r11-env[data-frozen=true] .bird,.r11-env[data-frozen=true] .butterfly{visibility:hidden}.board[data-r11] .river-birds{display:none}`;
export function mountR11Environment(board,img){
 const w=board.ownerDocument.defaultView,env=board.ownerDocument.createElement('div');env.className='r11-env';env.setAttribute('aria-hidden','true');
 const part=(name,cls)=>{const n=img('w01-r11/motion/'+name,cls,'');n.addEventListener('error',()=>{n.hidden=true},{once:true});env.append(n);return n};
 const current=part('current','current-water'),wl=part('willow','willow-left'),wr=part('willow','willow-right');
 const birds=[part('bird_0','bird'),part('bird_0','bird')],flies=[part('butterfly_0','butterfly'),part('butterfly_0','butterfly')];
 const src=n=>img('w01-r11/motion/'+n,'','').src;const bird=[0,1,2,3].map(i=>src('bird_'+i)),fly=[0,1,2,3].map(i=>src('butterfly_'+i));
 board.dataset.r11='true';board.prepend(env);
 const reduced=()=>w.matchMedia('(prefers-reduced-motion: reduce)').matches||board.ownerDocument.documentElement.dataset.motion==='reduce';
 let start=null,raf=0,last=-1;
 const tick=now=>{raf=0;if(!env.isConnected)return;if(!board.ownerDocument.hidden){
  if(reduced()){env.dataset.frozen='true';}else{env.dataset.frozen='false';if(start===null)start=now;const t=(now-start)/1000,frame=Math.floor(t*30);
   if(frame!==last){last=frame;const f=Math.floor(t*6)%4,bf=Math.floor(t*11)%4;
    birds.forEach((im,i)=>{const p=((t/(11+i*3)+i*.37)%1+1)%1;im.style.left=(107-p*120)+'%';im.style.top=(10+i*6+Math.sin(p*Math.PI*2+i)*3)+'%';im.style.transform=`translate(-50%,-50%) rotate(${(Math.sin(t*1.1+i)*5).toFixed(2)}deg)`;if(im.dataset.frame!==String(f)){im.src=bird[f];im.dataset.frame=f}});
    flies.forEach((im,i)=>{const o=i?83:17,x=o+Math.sin(t*.72+i*1.7)*8+Math.sin(t*1.4)*2,y=27+i*44+Math.sin(t*1.2+i)*8;im.style.left=x+'%';im.style.top=y+'%';im.style.transform=`translate(-50%,-50%) rotate(${(Math.cos(t*.72+i)*16).toFixed(2)}deg) scaleX(${Math.cos(t*.72+i)>=0?1:-1})`;if(im.dataset.frame!==String(bf)){im.src=fly[bf];im.dataset.frame=bf}});
    wl.style.transform=`rotate(${(Math.sin(t*.85)*3.8).toFixed(2)}deg) translateX(${(Math.sin(t*.41)*2).toFixed(2)}px)`;
    wr.style.transform=`scaleX(-1) rotate(${(Math.sin(t*.9+.4)*4.4).toFixed(2)}deg)`;
    current.style.transform=`translate(-50%,${(Math.sin(t*.85)*4).toFixed(2)}px)`;current.style.opacity=(.22+.09*Math.sin(t*.6)).toFixed(3);}}}
  raf=w.requestAnimationFrame(tick)};
 raf=w.requestAnimationFrame(tick);
 return ()=>{if(raf)w.cancelAnimationFrame(raf);raf=0;env.remove()};
}
