// W01 P08 R11 (owner-approved motion art, standalone R11 derivatives): ornamental river environment —
// drifting current, swaying willows, 4-frame birds and butterflies.
// Decoration only: no pointer events, no state, no rules, no save. Stops when the board leaves the DOM,
// while the page is hidden, and under reduced motion (frozen, flyers hidden).
export const R11_CSS=`.r11-env{position:absolute;inset:0;pointer-events:none;z-index:1;overflow:hidden}.r11-env img{position:absolute;object-fit:contain;pointer-events:none;user-select:none}.r11-env .current-water{width:28%;height:85%;left:50%;top:8%;opacity:.28;object-fit:fill;transform:translateX(-50%)}.r11-env .willow-left,.r11-env .willow-right{width:16%;height:26%;top:-10%;transform-origin:top center;opacity:.76}.r11-env .willow-left{left:3%}.r11-env .willow-right{right:3%;transform:scaleX(-1)}.r11-env .bird{width:13%;height:12%;left:0;top:0;filter:drop-shadow(0 2px 1px #294d4d30)}.r11-env .butterfly{width:8%;height:8%;left:0;top:0;opacity:.92}.r11-env[data-frozen=true] .bird,.r11-env[data-frozen=true] .butterfly{visibility:hidden}`;
export function mountR11Environment(board,img){
 const w=board.ownerDocument.defaultView,env=board.ownerDocument.createElement('div');env.className='r11-env';env.setAttribute('aria-hidden','true');
 const part=(name,cls)=>{const n=img('w01-r11/motion/'+name,cls,'');n.addEventListener('error',()=>{n.hidden=true},{once:true});env.append(n);return n};
 const current=part('current','current-water'),wl=part('willow','willow-left'),wr=part('willow','willow-right');
 const birds=[part('bird_0','bird'),part('bird_0','bird')],flies=[part('butterfly_0','butterfly'),part('butterfly_0','butterfly')];
 const src=n=>img('w01-r11/motion/'+n,'','').src;const bird=[0,1,2,3].map(i=>src('bird_'+i)),fly=[0,1,2,3].map(i=>src('butterfly_'+i));
 board.dataset.r11='true';board.prepend(env);
 const reduced=()=>w.matchMedia('(prefers-reduced-motion: reduce)').matches||board.ownerDocument.documentElement.dataset.motion==='reduce';
 // Use authored local CSS pixels. CSS zoom scales the whole board, so a screen-space
 // DOMRect must not be used as a CSS transform distance. Keep size outside the hot loop.
 let boxW=0,boxH=0;
 const ro=new w.ResizeObserver(entries=>{const r=entries[0]?.contentRect;if(r){boxW=r.width;boxH=r.height}});ro.observe(env);
 let start=null,raf=0,last=-1;
 const tick=now=>{raf=0;if(!env.isConnected){ro.disconnect();return;}if(!board.ownerDocument.hidden){
  if(reduced()){env.dataset.frozen='true';}else{env.dataset.frozen='false';if(start===null)start=now;const t=(now-start)/1000,frame=Math.floor(t*30);
   if(frame!==last){last=frame;if(!boxW||!boxH){boxW=env.clientWidth;boxH=env.clientHeight;}const f=Math.floor(t*6)%4,bf=Math.floor(t*11)%4;
    birds.forEach((im,i)=>{const p=((t/(11+i*3)+i*.37)%1+1)%1;im.style.transform=`translate(calc(${((107-p*120)*boxW/100).toFixed(3)}px - 50%),calc(${((10+i*6+Math.sin(p*Math.PI*2+i)*3)*boxH/100).toFixed(3)}px - 50%)) rotate(${(Math.sin(t*1.1+i)*5).toFixed(2)}deg)`;if(im.dataset.frame!==String(f)){im.src=bird[f];im.dataset.frame=f}});
    flies.forEach((im,i)=>{const o=i?83:17,x=o+Math.sin(t*.72+i*1.7)*8+Math.sin(t*1.4)*2,y=27+i*44+Math.sin(t*1.2+i)*8;im.style.transform=`translate(calc(${(x*boxW/100).toFixed(3)}px - 50%),calc(${(y*boxH/100).toFixed(3)}px - 50%)) rotate(${(Math.cos(t*.72+i)*16).toFixed(2)}deg) scaleX(${Math.cos(t*.72+i)>=0?1:-1})`;if(im.dataset.frame!==String(bf)){im.src=fly[bf];im.dataset.frame=bf}});
    wl.style.transform=`rotate(${(Math.sin(t*.85)*3.8).toFixed(2)}deg) translateX(${(Math.sin(t*.41)*2).toFixed(2)}px)`;
    wr.style.transform=`scaleX(-1) rotate(${(Math.sin(t*.9+.4)*4.4).toFixed(2)}deg)`;
    current.style.transform=`translate(-50%,${(Math.sin(t*.85)*4).toFixed(2)}px)`;current.style.opacity=(.22+.09*Math.sin(t*.6)).toFixed(3);}}}
  raf=w.requestAnimationFrame(tick)};
 raf=w.requestAnimationFrame(tick);
 return ()=>{ro.disconnect();if(raf)w.cancelAnimationFrame(raf);raf=0;env.remove()};
}

// W01 P08 R11 board geometry (owner-approved R11): river_wide board stretched to the board, banks 24% wide from 7%,
// boat 32%×26% docked at 23.5% / 76.5%, y 51.5%. Touch targets stay the animal buttons (≥44px) and the hull band.
export const R11_GEOMETRY_CSS=`.board{background-size:100% 100%!important;background-position:center!important}
.bank{top:7%!important;bottom:3%!important;width:24%!important;grid-template-rows:1fr 1fr 1.9fr 1fr 1fr!important;gap:2px!important}
.bank.left{left:.5%!important}.bank.right{right:.5%!important}
.raft{width:32%!important;height:26%!important;top:51.5%!important;left:23.5%!important}
.raft[data-side='1']{left:76.5%!important}
.cargo{width:31%!important;top:56%!important}
@media(max-width:390px){.bank{width:25%!important}}`;
