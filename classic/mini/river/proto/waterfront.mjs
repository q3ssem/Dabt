// Painted stage dressing; in a separate low-frequency pass so moving a reed never
// invalidates the passenger, waterline, contacts or native board hit geometry.
const TAU=Math.PI*2,PI=Math.PI;
export function pierUV(side,seat=0){
  return {u:side?.751+seat*.006:.249-seat*.006,v:.678+seat*.006};
}
export function waterfront(host){
 const cv=document.createElement('canvas'),m=document.createElement('canvas'),
       cx=cv.getContext('2d'),g=m.getContext('2d');
 cv.className='river-shore-paint';m.className='river-riparian-life';host.prepend(cv,m);
 for(const n of [cv,m]){n.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none';n.setAttribute('aria-hidden','true');}
 let w=1,h=1,scale=1,hidden=false,gone=false,reduce=false,quiet=false,inspected=false,paused=false,clock=0,prev=0,timeout=0,anim=0,frames=0;
 let inView=true;
 const calc=()=>{const r=host.getBoundingClientRect();w=r.width||1;h=r.height||1;scale=Math.min(1.5,devicePixelRatio||1);cv.width=Math.round(w*scale);cv.height=Math.round(h*scale);m.width=Math.round(w);m.height=Math.round(h);paint();move();};
 const fill=(c,p,col)=>{c.fillStyle=col;c.beginPath();p.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.closePath();c.fill();};
 const line=(c,x1,y1,x2,y2,col,width=1)=>{c.strokeStyle=col;c.lineWidth=width;c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke();};
 const stroke=(c,pts,col,width)=>{c.strokeStyle=col;c.lineWidth=width;c.beginPath();c.moveTo(pts[0],pts[1]);c.quadraticCurveTo(...pts.slice(2));c.stroke();};
 function timber(c,side){
  const at=pierUV(side);c.save();c.translate(at.u*w,at.v*h);const a=w/416;c.scale((side?-1:1)*a,a);
  // Plan is square; oblique view foreshortens its depth to a shallow rhombus.
  const X=34,Y=20,skew=4,pt=(x,y)=>[(x-.5)*X+(y-.5)*skew,(y-.5)*Y];
  c.save();c.globalAlpha=.16;fill(c,[[-16,8],[23,8],[26,15],[21,18],[-15,14]],'#123e34');c.restore();
  for(const [x,y] of [[-.01,.9],[.91,.95],[.94,.04]]){
   const [xx,yy]=pt(x,y);fill(c,[[xx-1.8,yy],[xx+1.8,yy-.2],[xx+1.1,yy+11],[xx-.9,yy+13]],'#584834');
   line(c,xx-.7,yy+1,xx-.5,yy+10,'#977b4d',.9);line(c,xx-3.1,yy+13.4,xx+3.0,yy+13.8,'#41716a',1);
   line(c,xx-1.7,yy+16,xx+3.8,yy+16.3,'#71968a',.7);
  }
  fill(c,[pt(0,1),pt(1,1),pt(1,1.16),pt(0,1.16)],'#705539');
  fill(c,[pt(1,0),pt(1,1),pt(1,1.15),pt(1.035,.15)],'#685033');
  const wood=['#b89358','#c3a36e','#a78655','#c3a576','#b79866','#cbb086'];
  for(let k=0;k<6;k++){const t=k/6,u=(k+1)/6-.012;fill(c,[pt(0,t),pt(1,t),pt(1,u),pt(0,u)],wood[k]);
   const [x,y]=pt(.02,t+.03),[x2,y2]=pt(.96,t+.03);line(c,x,y,x2,y2,'#d9bb84',.65);
   const [a,b]=pt(.15+(k%3)*.1,t+.077);stroke(c,[a,b,a+4.2,b-.75,a+8.7,b-.4],'#8e6f46',.56);
  }
  for(const [x,y] of [pt(.06,.12),pt(.91,.12),pt(.07,.88),pt(.92,.88)]){c.fillStyle='#72634b';c.beginPath();c.arc(x,y,.65,0,TAU);c.fill();}
  c.restore();
 }
 function reeds(c,x,y,f,lean,k=0){c.save();c.translate(x,y);c.scale(f,f);c.lineCap='round';
  for(let n=0;n<6;n++){const v=n-2.5,hh=10+((n*11+k*7)%16),tx=v*2.3+lean;stroke(c,[v*.5,1,v*.9+lean*.4,-hh*.48,tx,-hh],['#58633d','#71804b','#536640'][n%3],n%2?.95:1.32);if(n%3===1){line(c,tx-.1,-hh,tx-.6,-hh-3.5,'#9a793f',1.8);}}
  c.restore();
 }
 function rock(c,x,y,s,col){c.save();c.translate(x,y);c.scale(s,s);fill(c,[[-7,1],[-5,-2],[-2,-5],[3,-4],[6,-1],[8,1],[4,3],[-4,2]],col);fill(c,[[-6,0],[-2,-4],[3,-3],[5,-1],[-1,-.5]],'#c2b18b');c.restore();}
 function paint(){if(!cx)return;cx.setTransform(scale,0,0,scale,0,0);cx.clearRect(0,0,w,h);timber(cx,0);timber(cx,1);
 const s=w/416;for(const a of [[.005,.766,.9,-4,1],[.973,.988,1.35,4,2],[.996,.978,1.2,-3,3],[.043,.993,.74,-4,4],[.965,.358,.62,1,3]])reeds(cx,a[0]*w,a[1]*h,a[2]*s,a[3],a[4]);
 for(const a of [[.009,.983,1.22],[.032,.985,.6],[.995,.57,.86],[.987,.575,.43],[.963,.993,.59]])rock(cx,w*a[0],h*a[1],s*a[2],'#8b856e');
 }
 function move(){if(!g)return;g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,w,h);if(reduce||inspected)return;
   const gain=quiet?.26:1,t=clock,s=w/416;
   g.save();g.globalAlpha=.47*gain;g.lineCap='round';
   // Tiny far-bank swallows cross only briefly; groups do not repeat in unison.
   for(let i=0;i<3;i++){const p=((t+i*.5+2)%19)/7;if(p>1)continue;const x=w*(.30+.43*p+i*.012),y=h*(.12+.035*Math.sin(p*PI*1.5)+.01*i),flap=(1.2+1.2*Math.sin(t*5.5+i))*s;
    stroke(g,[x-2.8*s,y-flap,x-1*s,y-.4*s,x,y],'#304c42',.8*s);stroke(g,[x,y,x+1.2*s,y-.8*s,x+2.8*s,y-(flap*.85)],'#304c42',.8*s);}
   g.globalAlpha=.7*gain;
   for(let i=0;i<2;i++){const a=t*.68+i*1.8;const x=w*(i?.927:.092)+Math.sin(a)*5*s,y=h*(i?.36:.255)+Math.sin(a*1.3)*3*s;
    g.fillStyle=i?'#c18a45':'#d8bc76';const q=(.65+Math.abs(Math.sin(t*6+i))*1.2)*s;
    g.beginPath();g.ellipse(x-q*.6,y-.6*s,q,1.25*s,-.45,0,TAU);g.ellipse(x+q*.6,y+.1*s,q*.74,1.1*s,.52,0,TAU);g.fill();}
   g.globalAlpha=.7;reeds(g,.992*w,.79*h,.69*s,3+Math.sin(t*.85)*gain*1.6,6);
   for(const side of [0,1]){const p=pierUV(side),n=(t*.31+side*.48)%1;g.globalAlpha=.18*Math.sin(n*PI)*gain;g.strokeStyle='#d3e9c9';g.lineWidth=.9*s;g.beginPath();g.ellipse(p.u*w+(side?-11:12)*s,p.v*h+16*s,(5+n*10)*s,(1+n*2.2)*s,0,.18,2.75);g.stroke();}
   g.restore();frames++;
 }
 function stop(){clearTimeout(timeout);if(anim)cancelAnimationFrame(anim);timeout=0;anim=0;prev=0;}
 function loop(now){anim=0;if(gone||reduce||!inView||hidden||inspected||paused)return;
   if(prev)clock+=Math.min(.25,(now-prev)/1000);prev=now;move();
   timeout=setTimeout(()=>{timeout=0;anim=requestAnimationFrame(loop);},quiet?150:95);}
 function wake(){stop();if(!gone&&!reduce&&inView&&!hidden&&!inspected&&!paused)anim=requestAnimationFrame(loop);else move();}
 const io=new IntersectionObserver(r=>{inView=r[0].isIntersecting;wake();},{rootMargin:'15px'});io.observe(host);
 const vis=()=>{hidden=document.hidden;wake();};document.addEventListener('visibilitychange',vis);
 const ro=new ResizeObserver(calc);ro.observe(host);calc();wake();
 return {set({reduced,inspection=false,busy='',paused:p=false}){const old=reduce+':'+inspected+':'+paused;
   reduce=!!reduced;inspected=inspection;paused=p;quiet=/board|unload|land|dock/.test(busy);cv.style.visibility=inspection?'hidden':'';
   if(old!==reduce+':'+inspected+':'+paused)wake();},destroy(){gone=true;stop();ro.disconnect();io.disconnect();document.removeEventListener('visibilitychange',vis);cv.remove();m.remove();},stats(){return {frames,reduced:reduce,quiet,paused,visible:inView};}};
}
