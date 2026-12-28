import re,sys
SRC='/home/claude/seven_code_art/beta/%s/main.js';OUT='/home/claude/seven/beta/%s/main.js'
class F:
    def __init__(s,g):s.g=g;s.t=open(SRC%g).read()
    def r(s,a,b,n=1):
        c=s.t.count(a);assert c==n or n==0 and c,(s.g,c,a[:90]);s.t=s.t.replace(a,b)
    def cut(s,a,b,new,tail=False):
        assert s.t.count(a)==1,(s.g,s.t.count(a),a[:90]);i=s.t.index(a);j=s.t.index(b,i+len(a)) + (len(b) if tail else 0);s.t=s.t[:i]+new+s.t[j:]
    def save(s):open(OUT%s.g,'w').write(s.t)
IMP='import*as Z from"../../engines/lab/2/paint.js";import MAP from"./pieces.js";'
def gates():
    f=F('gates')
    f.r('import{loader}from"../../engines/ink/2.js";',IMP);f.r('import{art,at as img,cast,backdrop}from"../../engines/lab/2/art.js";','const art=Z.art;')
    f.cut('function terrace(','function dim(','''function wet(g,c,nt){const n=c<.02?"water_a":c>.98?"water_b":Math.abs(c-.5)<.02?"mud":0;n?Z.weave(g,n,74,nt?.22:0):g.fillStyle=tone(c,nt)}
function scene(g,b,api){const st=api.st,L=lay(st),nt=api.night,N=nt?.42:0,special=p=>st.a.includes(p)||st.b.includes(p),used=[...new Set(st.ways.flat())];Z.ground(g,b,nt);
const z=Math.min(L.ux,L.uy)-39;for(let y=0;y<st.h-1;y++)for(let x=0;x<st.w-1;x++){const[X,Y]=L.xy(y*st.w+x);Z.pic(g,"yard"+(x*2+y*3+api.idx)%6,X+L.ux/2,Y+L.uy/2,z,z,{night:N,lift:3})}
const run=i=>{const[A,B]=st.ways[i].map(L.xy);return[(A[0]+B[0])/2,(A[1]+B[1])/2,Math.hypot(B[0]-A[0],B[1]-A[1]),Math.atan2(B[1]-A[1],B[0]-A[0])]};
st.ways.forEach((_,i)=>{const[x,y,l,r]=run(i);Z.pic(g,"channel",x,y,l,43,{r,night:N,lift:3})});
for(const p of used){const[x,y]=L.xy(p);special(p)||Z.pic(g,"node",x,y,55,58,{night:N,lift:3})}
st.ways.forEach((_,i)=>{if(!free(st,i))return;const[x,y]=spot(st,L,i),h=flat(st,i);for(const s of[-1,1])Z.pic(g,"catch",h?x:x+s*23,h?y+s*23:y,17,null,{r:h?(s<0?Math.PI:0):(s<0?Math.PI/2:-Math.PI/2),night:N})});
Z.pic(g,"tray",RACK.x,RACK.y,RACK.w,RACK.h,{night:nt?.25:0,lift:5});
if(nt)for(const p of[...st.a,...st.b]){const[x,y]=L.xy(p),q=g.createRadialGradient(x,y,6,x,y,66);q.addColorStop(0,"rgba(255,196,104,.42)"),q.addColorStop(1,"rgba(255,196,104,0)"),g.fillStyle=q,g.fillRect(x-66,y-66,132,132)}}
''')
    f.r('g.fillStyle=tone(w.c,nt),strip(g,P,Q,side,i)','wet(g,w.c,nt),strip(g,P,Q,side,i)')
    f.r('g.fillStyle=tone(wa.c,nt),strip(g,A,B,side,i)','wet(g,wa.c,nt),strip(g,A,B,side,i)')
    f.r('g.fillStyle=tone(w.c,nt),home(p)?box(g,x,y,56,56,13):disc(g,x,y,16.2)','wet(g,w.c,nt),home(p)?box(g,x,y,44,44,13):disc(g,x,y,17.4)')
    f.cut('g.rotate(now/620),g.lineCap="round",g.lineWidth=2.3;','g.restore()},top=','g.rotate(now/620),Z.pic(g,"swirl",0,0,34,null,{a:k}),')
    f.cut('g.fillStyle="rgba(20,10,4,.4)",g.fillRect(x-l/2,y-15,l,38)','pour(o[1])','g.fillStyle="rgba(20,10,4,.42)",g.fillRect(x-l/2,y-18,l,44),Z.pic(g,"channel",x,y,l,43,{night:nt?.42:0}),')
    f.cut('for(const j of[-1,0,1]){const X=h?x+j*12:x','g.stroke()}}','Z.pic(g,"cap",x,y,40,null,{night:nt?.42:0,lift:3}),k&&(g.strokeStyle=`rgba(255,200,70,${k})`,g.lineWidth=5,box(g,x,y,42,42,6),g.stroke())}',True)
    f.cut('g.fillStyle="rgba(20,10,4,.35)",disc(g,x+2,y+4,30)','g.strokeStyle="rgba(255,255,255,.75)"','Z.pic(g,k?"spring_b":"spring_a",x,y,68,null,{night:nt?.2:0,lift:4}),')
    f.r('z=k?41:45','z=56');f.r('nt?.66:.5,nt?"16,20,48":"58,50,46"','nt?.62:.42,nt?"16,20,48":"58,50,46"')
    f.r('disc(g,x,y,33+beat*2.5)','disc(g,x,y,37+beat*2.5)');f.r('g.fillStyle=nt?"#f2e7cf":"#fff8e6",disc(g,0,0,13)','g.scale(1.15,1.15),g.fillStyle=nt?"#f2e7cf":"#fff8e6",disc(g,0,0,13)')
    f.r('47*k,16*k','54*k,22.4*k',3);f.r('const wood=nt?dim("plank",.3)','const wood=nt?dim("plank",.24)')
    f.r('Math.min(38,(RACK.w-70)/n)','Math.min(46,(RACK.w-74)/n)')
    f.r('board(...S[i],Math.PI/2,1.08)','board(...S[i],Math.PI/2,.98)')
    f.r('MID=[215,326],RACK={x:215,y:622,w:372,h:80}','MID=[215,405],RACK={x:215,y:702,w:408,h:66}')
    f.cut('load=loader(art,','xy:p=>','load=Z.load(MAP),lay=st=>{const ux=st.w>4?90:108,uy=Math.min(400/(st.h-1),ux*1.1),u=Math.min(ux,uy),x0=MID[0]-(st.w-1)*ux/2,y0=MID[1]-(st.h-1)*uy/2;return{u,ux,uy,')
    f.r('[x0+p%st.w*u,y0+(p/st.w|0)*u]','[x0+p%st.w*ux,y0+(p/st.w|0)*uy]')
    f.cut('yard=(g,x,y,w,h,n)=>{','kept=new Map','yard=0,')
    f.r('top:104,bottom:668','top:164,bottom:740');f.r('rev:1,sounds','rev:1,sounds')
    f.save()
def taxi():
    f=F('taxi')
    f.r('import{loader}from"../../engines/ink/2.js";',IMP);f.cut('import{art,at as img,cast,backdrop}from','function scene(','')
    f.cut('function scene(','function make(','''function scene(g,b,api){const st=api.st,nt=api.night,{c,cy,x0,y0,xy}=place(st),W=st.n*c,H=st.m*cy,free=[...Array(st.n*st.m).keys()].filter(p=>!st.w.includes(p)),N=nt?.42:0;Z.ground(g,b,nt);
const lay=(e,r)=>{const h=c/2+e,v=cy/2+e;g.beginPath();for(const p of free){const[x,y]=xy(p),E=side(st,p,1),S=side(st,p,2);g.roundRect(x-h,y-v,2*h,2*v,r),E>=0&&g.rect(x,y-v,c,2*v),S>=0&&g.rect(x-h,y,2*h,cy),E>=0&&S>=0&&!st.w.includes(p+st.n+1)&&g.rect(x,y,c,cy)}};
g.save(),g.shadowColor="rgba(40,20,8,.5)",g.shadowBlur=9*g.getTransform().a,g.shadowOffsetY=5,rr(g,x0-1,y0-4,W+2,H+8,13),g.fillStyle=INK,g.fill(),g.restore();
rr(g,x0+.8,y0-2.2,W-1.6,H+4.4,11.5),Z.weave(g,"stone",150,N),g.fill();
g.save(),rr(g,x0+.8,y0-2.2,W-1.6,H+4.4,11.5),g.clip(),lay(.4,12),g.fillStyle=INK,g.fill(),lay(-1.2,11),g.fillStyle=nt?"#857a86":"#f0dcb2",g.fill(),lay(-4.2,9),g.fillStyle=INK,g.fill(),lay(-5.2,8.5),Z.weave(g,"road",150,nt?.46:0),g.fill(),g.restore();
for(const p of st.w){const[x,y]=xy(p);Z.pic(g,"b"+(p*5+(p/st.n|0)*3+api.idx)%8,x,y,c-5,cy-4,{night:N,lift:3})}
st.home&&Z.pic(g,"stop",...xy(st.s),c-9,cy-9,{night:N})}''')
    f.r('n<6;\n','n<6;\n',0) if 0 else None
    f.r('{c,xy}=place(st),[px,py]=xy(p),dx=(x-px)/c,dy=(y-py)/c','{c,cy,xy}=place(st),[px,py]=xy(p),dx=(x-px)/c,dy=(y-py)/cy')
    f.r('{c,xy}=place(st),s=c/67,i=','{c,cy,xy}=place(st),s=Math.min(c,cy)/67,i=')
    f.r('const l=g.createLinearGradient(0,-26*s,0,-92*s);','const l=g.createLinearGradient(0,-30*s,0,-96*s);')
    f.cut('cast(g,"taxi",','{r:a,s:sq*1.22,sy:sq});','Z.pic(g,"taxi",x+px,y+py,null,64*s,{r:a,night:nt?.12:0,lift:4});',True)
    f.cut('function dash(','var load,INK','''function dash(g,st,left,aboard,now){const nt=api.night,F=.17854,X=12,three=st.cap>2,on=low&&!api.over,k=on?blink>0?.5+.5*Math.cos(now/90):1:0;
g.save(),Z.pic(g,"dash",215,DASH+35.5,406,70.9,{night:nt?.22:0,lift:4});
if(three){const i=nt?Z.tint("dash",.22,"16,20,66"):Z.art.dash,q=i.width/2278;g.drawImage(i,1500*q,0,473*q,i.height,X+1234*F,DASH,473*F,70.9)}
const sx=X+52,sw=(three?200:247),y=DASH+18,H=36;
k&&K.glow(g,X+28.5,DASH+35.5,34,.85*k,"#ff7a3a"),Z.pic(g,on?"lampon":"lamp",X+28.5,DASH+35.5,null,29);
g.save(),rr(g,sx,y,sw,H,17),g.clip();const w=Math.max(0,sw*level),G=g.createLinearGradient(0,y,0,y+H);
G.addColorStop(0,on?"#ef7a4c":"#ffd467"),G.addColorStop(1,on?"#a92a18":"#d9820f"),g.fillStyle=G,g.fillRect(sx,y,w,H),g.fillStyle="rgba(255,255,255,.35)",g.fillRect(sx,y+5,w,4),g.strokeStyle="rgba(30,14,6,.55)",g.lineWidth=1.2,g.beginPath();
for(let i=1;i<st.par;i++){const q=sx+sw*i/st.par;g.moveTo(q,y+H),g.lineTo(q,y+H-(i%5?7:13))}g.stroke(),g.restore();
g.font="700 23px T, Tahoma, sans-serif",g.textAlign="center",g.textBaseline="middle",g.lineWidth=5,g.lineJoin="round",g.strokeStyle="#fff6df",g.strokeText(left,sx+sw/2,y+16),g.fillStyle=INK,g.fillText(left,sx+sw/2,y+16);
const at=three?[278.6,326,373.6]:[326,373.6];for(let i=0;i<st.cap;i++){const q=X+at[i],who=aboard[st.cap-1-i];Z.pic(g,"seat",q,DASH+37,32,43),who!==void 0&&Z.pic(g,"s"+who,q,DASH+36,null,47)}g.restore()}}''')
    f.cut('load=loader(art,','SHAPE=[','load=Z.load(MAP),INK="#3a281e",TONE=["#c23b2a","#2467a6","#2f8443","#7a479c","#d07a12"],DASH=670,place=st=>{const c=Math.min(426/st.n,84),cy=Math.min(464/st.m,c*1.1),x0=215-st.n*c/2,y0=420-st.m*cy/2;return{c,cy,x0,y0,xy:p=>[x0+(p%st.n+.5)*c,y0+((p/st.n|0)+.5)*cy]}},')
    f.cut('guest=i=>K.keep(','person=','guest=i=>K.keep("guest"+i,60,76,g=>{g.fillStyle="rgba(20,10,5,.38)",g.beginPath(),g.ellipse(3,29,17,5,0,0,7),g.fill(),Z.pic(g,"p"+i,0,-2,null,66)}),')
    f.cut('hut=(i,done,nt)=>','house=','hut=(i,done,nt)=>K.keep(["hut",i,done,nt].join(),74,74,g=>{g.fillStyle="rgba(20,10,5,.35)",g.beginPath(),g.ellipse(3,27,28,5,0,0,7),g.fill(),done?Z.pic(g,"o"+i,0,-1,null,64):Z.pic(g,"h"+i,0,-1,null,62,{night:nt?.1:0})}),')
    f.r('top:122,bottom:702','top:180,bottom:744')
    f.save()
def thread():
    f=F('thread')
    f.r('import*as K from"../../engines/ink/1.js";',IMP+'import*as K from"../../engines/ink/1.js";')
    f.cut('function scene(','function make(','''function scene(g,b,api){const st=api.st,nt=api.night,T=top(st);Z.ground(g,b,nt);
for(let i=0;i<most(st);i++){const[x,y]=at(i);Z.pic(g,i>=st.target?"over":"slot",x,y+T,C-2,C-2,{a:i>=st.target?.62:.9})}const n=most(st),u=368/n;
for(let i=0;i<=n;i++){const x=399-i*u,l=i%5?8:14;pen(g,[[x,429],[x,429+l]],{w:i%5?1.3:2,shut:!1,by:.1}),i%5===0&&i&&Math.abs(i-st.target)>2.4&&K.text(g,i,x,455,17)}{const x=399-st.target*u;Z.pic(g,"limit",x,449,34,50),K.text(g,st.target,x,450,17,"#fff6df")}
st.strips.forEach((q,i)=>{const[x,y]=HOME(i);K.trace(g,box(x-q.length*C/2-4,y-C/2-2,q.length*C+8,C+4,6)),g.fillStyle="rgba(30,12,4,.3)",g.fill()})}''')
    f.r('wash(g,[[x-9,392],[x+9,392],[x+9,402],[x,412],[x-9,402]],"#d9a441",{ink:1.6,n:0,by:0,tooth:0})','Z.pic(g,"mark",x,417,21,null,{lift:2})')
    f.r('h.y<474','h.y<492');f.r('top=st=>292-','top=st=>302-');f.r('518+(i/2|0)*65','528+(i/2|0)*61')
    f.cut('cell=c=>keep(','at=i=>','cell=c=>keep("cell"+c,C+2,C+2,g=>{Z.pic(g,"cell"+c,0,0,C,C),g.strokeStyle="rgba(50,22,8,.8)",g.lineWidth=1.4,g.strokeRect(-C/2+.7,-C/2+.7,C-1.4,C-1.4)}),')
    f.cut('for(const d of[-1,1])for(let i=0;i<9;i++)pen(','[...b]','Z.pic(g,"endl",-w/2-2.5,0,25,C-3),Z.pic(g,"endr",w/2+2.5,0,25,C-3);')
    f.r('look_modern_default={rev:1,','look_modern_default={load:Z.load(MAP),rev:1,');f.r('top:112,bottom:752','top:150,bottom:742')
    f.save()
def curtains():
    f=F('curtains')
    f.r('import*as K from"../../engines/ink/1.js";',IMP+'import*as K from"../../engines/ink/1.js";')
    f.cut('function scene(','function make(','function scene(g,b,api){Z.ground(g,b,api.night)}')
    f.r(',151,',',162,',0);f.r('g.moveTo(x+w/2,184)','g.moveTo(x+w/2,206)')
    f.r('Y0=218,RAIL=198','Y0=224,RAIL=208')
    f.cut('ring=(g,x,y,cu,r=12,a=1)=>{','cloth=','ring=(g,x,y,cu,r=12,a=1)=>{g.save(),g.globalAlpha*=a,g.fillStyle="rgba(30,12,6,.82)",g.beginPath(),g.arc(x,y,r*1.02,0,7),g.fill(),g.restore(),Z.pic(g,cu?"copper":"wood",x,y,r*2.15,null,{a,lift:a<1?0:2}),cu||(g.save(),g.globalAlpha*=.5*a,g.drawImage(Z.tint("wood",1,"250,226,180"),x-r*1.075,y-r*1.075,r*2.15,r*2.15),g.restore())},')
    f.r('ring(g,x,162,k%2===0,r,k<d||k===d?1:.5)','Z.pic(g,"hole",x,162,r*2.1),ring(g,x,162,k%2===0,r,k<d||k===d?1:.55)')
    f.r('ring(g,x+w/2+dx+sway,y+16+dy,copper(st,i))','ring(g,x+w/2+dx+sway,y+19+dy,copper(st,i),15)')
    f.cut('g.beginPath(),g.arc(x,162,13,0,7),g.fillStyle=i<api.s.length','g.stroke()}','Z.pic(g,"hole",x,162,30),i<api.s.length&&Z.pic(g,"done",x,162,24)}',True)
    f.cut('cloth=(st,i)=>{','look_modern_default=','''cloth=(st,i)=>{const[,,w,h]=at(st,i),k=hue(st)[i],q=w/h,n=(q<.66?"l":q<1.28?"s":"w")+k;return keep(["cl",w|0,h|0,k].join(),w+44,h+44,g=>{const P=box(-w/2+1,-h/2+1,w-2,h-6,2);K.soft(g,P,{x:6,y:9,blur:11,a:.75,c:"#120604"}),K.soft(g,P,{x:0,y:1,blur:4,a:.7,c:"#120604"}),Z.pic(g,n,0,0,w,h),g.strokeStyle="rgba(28,12,6,.85)",g.lineWidth=2,g.beginPath(),g.moveTo(-w/2+1,h/2-7),g.lineTo(-w/2+1,-h/2+1),g.lineTo(w/2-1,-h/2+1),g.lineTo(w/2-1,h/2-7),g.stroke()})},''')
    f.r('look_modern_default={rev:1,','look_modern_default={load:Z.load(MAP),rev:1,');f.r('top:112,bottom:752','top:134,bottom:690')
    f.save()
INKI='import*as K from"../../engines/ink/1.js";'
def farms():
    f=F('farms');f.r(INKI,IMP+INKI)
    f.cut('function scene(','function make(','''function scene(g,b,api){const st=api.st,nt=api.night,{cx,cy,x0,y0,xy}=lay(st),W=st.n*cx,H=st.n*cy,N=nt?.42:0;Z.ground(g,b,nt);
K.soft(g,box(x0-8,y0-8,W+16,H+16,8),{x:2,y:7,blur:11,a:.5});
for(let p=0;p<st.n*st.n;p++){const x=x0+p%st.n*cx,y=y0+(p/st.n|0)*cy;g.beginPath(),g.rect(x-.3,y-.3,cx+.6,cy+.6),Z.weave(g,"soil"+(p%st.n+(p/st.n|0))%2,116,N),g.fill()}
for(let i=0;i<=st.n;i++)pen(g,[[x0+i*cx,y0],[x0+i*cx,y0+H]],{w:1.8,c:"#5a2f14",a:.8,shut:!1,by:.6,seed:i}),pen(g,[[x0,y0+i*cy],[x0+W,y0+i*cy]],{w:1.8,c:"#5a2f14",a:.8,shut:!1,by:.6,seed:i+9});
st.ponds.forEach(p=>Z.pic(g,"pond",...xy(p),cx*.94,cy*.9,{night:nt?.3:0,lift:2}));Z.pic(g,"frame",215,460,428,480,{night:N})}
function plot(g,w,h,c,r,k,nt){const N=nt?.4:0,cw=w/c,rh=h/r;rr2(g,-w/2+1,-h/2+1,w-2,h-2),Z.weave(g,k%2?"bloom":"grass",124,N),g.fill();
for(let i=0;i<c;i++)for(const s of[-1,1])Z.pic(g,"fh",-w/2+(i+.5)*cw,s*(h/2-5),cw+3,14,{night:N,lift:2});for(let i=0;i<r;i++)for(const s of[-1,1])Z.pic(g,"fv",s*(w/2-5),-h/2+(i+.5)*rh,9.5,rh+3,{night:N,lift:2})}
const rr2=(g,x,y,w,h)=>{g.beginPath(),g.roundRect(x,y,w,h,6)};''')
    f.r('Math.max(L.x0+1,Math.min(L.x0+api.st.n*L.c-1,x)),Math.max(L.y0+1,Math.min(L.y0+api.st.n*L.c-1,y))','Math.max(L.x0+1,Math.min(L.x0+api.st.n*L.cx-1,x)),Math.max(L.y0+1,Math.min(L.y0+api.st.n*L.cy-1,y))')
    f.r('{c,x0,y0,xy}=lay(st),beat','{c,cx,cy,x0,y0,xy}=lay(st),beat')
    f.r('return[a[0]-c/2,a[1]-c/2,z[0]-a[0]+c,z[1]-a[1]+c]','return[a[0]-cx/2,a[1]-cy/2,z[0]-a[0]+cx,z[1]-a[1]+cy]')
    f.cut('set(g,keep(["orch",','g.restore(),C.forEach','set(g,keep(["orch",w|0,h|0,k%2,nt,st.n].join(),w+10,h+10,g2=>plot(g2,w,h,Math.round(w/cx),Math.round(h/cy),k,nt)),x+w/2,y+h/2),')
    f.r('X,Y,{s:s*Math.min(1.25,c/63),r:(p*7%9-4)*.1}','X,Y+1,{s:s*Math.min(1.75,c/60)}')
    f.r('nt&&(g.fillStyle="rgba(26,28,84,.24)",g.fillRect(x+2,y+2,w-4,h-4))','0')
    f.r('{s:Math.min(1.3,c/58)}','{s:Math.min(1.5,c/60)}')
    f.r('MID=436,lay=st=>{const c=Math.min(396/st.n,104),x0=215-st.n*c/2,y0=MID-st.n*c/2;return{c,x0,y0,xy:p=>[x0+(p%st.n+.5)*c,y0+((p/st.n|0)+.5)*c]','MID=460,lay=st=>{const cx=410/st.n,cy=461/st.n,c=cx,x0=215-st.n*cx/2,y0=MID-st.n*cy/2;return{c,cx,cy,x0,y0,xy:p=>[x0+(p%st.n+.5)*cx,y0+((p/st.n|0)+.5)*cy]')
    f.r('const X=Math.floor((x-x0)/c),Y=Math.floor((y-y0)/c);','const X=Math.floor((x-x0)/cx),Y=Math.floor((y-y0)/cy);')
    f.cut('tree=(k,v)=>keep(','stone=','tree=(k,v)=>keep("tree"+k,64,64,g=>{g.fillStyle="rgba(24,30,8,.32)",g.beginPath(),g.ellipse(2,26,17,4.5,0,0,7),g.fill(),Z.pic(g,"t"+k,0,0,null,58)}),')
    f.cut('stone=n=>keep(','pond=','stone=n=>keep("well"+n,64,64,g=>{Z.pic(g,"well",0,0,54,null,{lift:3}),K.text(g,n,0,1,n>9?23:26)}),')
    f.r('look_modern_default={rev:1,','look_modern_default={load:Z.load(MAP),rev:1,');f.cut('top:112,bottom:7',',scene','top:212,bottom:708') ;f.save()
def press():
    f=F('press');f.r(INKI,IMP+INKI)
    f.cut('function scene(','function make(','''function scene(g,b,api){const st=api.st,nt=api.night,u=PAPER/st.n;Z.ground(g,b,nt);
[33.4,105,178.2,250.4,324,396.4].forEach((x,i)=>Z.pic(g,"i"+i,x,151.5+(i==0||i==5?-2:0),21,null,{night:nt?.12:0}));
SHEET.forEach(([x,y],k)=>{K.soft(g,box(x-46,412,92,25,6),{blur:4}),wash(g,box(x-46,412,92,25,6),k?"#17605e":"#e2c48e",{ink:1.7,n:3,seed:k}),K.text(g,k?"النموذج":"ورقتك",x,425,16,k?"#fff6e3":INK)});
g.strokeStyle="rgba(110,74,40,.36)",g.lineWidth=1.1;for(const[x,y]of SHEET)for(let i=0;i<=st.n;i++)g.beginPath(),g.moveTo(x-PAPER/2+i*u,y-PAPER/2),g.lineTo(x-PAPER/2+i*u,y+PAPER/2),g.moveTo(x-PAPER/2,y-PAPER/2+i*u),g.lineTo(x+PAPER/2,y-PAPER/2+i*u),g.stroke();
const B=bench(st);st.m.forEach((_,i)=>{const[x,y]=B.at(i);K.trace(g,box(x-B.size/2-2,y-B.size/2-2,B.size+4,B.size+4,12)),g.fillStyle="rgba(40,16,4,.32)",g.fill()})}''')
    f.r('h.y<440','h.y<462');f.r('hold.y<440','hold.y<462');f.r('PAPER/(B.size-20)','PAPER/(B.size*IN)')
    f.r('SHEET=[[112,278],[318,278]]','SHEET=[[113.4,303.5],[317.8,303.5]],IN=.82')
    f.r('w=414/col,h=Math.min(286/row,130)','w=414/col,h=Math.min(312/row,138)');f.r('size:Math.min(w-16,h-12,118)','size:Math.min(w-8,h-4,132)');f.r(',608+(r-(row-1)/2)*h',',642+(r-(row-1)/2)*h')
    f.cut('inked=(i,u,v)=>keep(','stain=','inked=(i,u,v)=>keep(["ink",i,u|0].join(),u+2,u+2,g=>Z.pic(g,"i"+i,0,0,u,u)),')
    f.cut('stain=(u,v)=>keep(','sheet=','stain=(u,v)=>keep(["stain",u|0].join(),u+8,u+8,g=>{Z.pic(g,"lid",0,0,u,null,{lift:1}),K.text(g,"؟",0,0,u*.62,"#5a3216")}),')
    f.cut('block=(st,i,z)=>keep(','look_modern_default=','''block=(st,i,z)=>keep(["bl",st.n,st.m[i].join("."),i,z|0].join(),z+26,z+26,g=>{Z.pic(g,"tray",0,0,z,z,{lift:5});const u=z*IN/st.n,o=-z*IN/2;for(let p=0;p<st.n*st.n;p++){const x=o+(p%st.n+.5)*u,y=o+((p/st.n|0)+.5)*u;st.m[i].includes(p)?Z.pic(g,"s"+i,x,y,u*.98,u*.98,{lift:1.5}):(g.fillStyle="rgba(255,226,176,.28)",g.beginPath(),g.arc(x,y,1.5,0,7),g.fill())}}),''')
    f.r('PAPER,SHEET,','PAPER,SHEET,IN,')
    f.r('look_modern_default={rev:1,','look_modern_default={load:Z.load(MAP),rev:1,');f.r('top:112,bottom:752','top:140,bottom:800');f.save()
def cross():
    f=F('cross');f.r(INKI,IMP+INKI)
    f.cut('function scene(','function make(','''const PT=new WeakMap,pts=st=>{let a=PT.get(st);a||PT.set(st,a=st.at.map(([x,y])=>[215+(x-216)*1.07,345+(y-348)*1.17]));return a};
function scene(g,b,api){const st=api.st,nt=api.night,A=pts(st),E=roads(st),N=nt?.4:0;Z.ground(g,b,nt);
E.sort((p,q)=>p[0]*3+p[1]-(q[0]*3+q[1])).forEach(([a,z])=>{const p=A[a],q=A[z],L=Math.hypot(q[0]-p[0],q[1]-p[1]),h=34,w=h*2560/380,i=nt?Z.tint("road",N,"16,20,66"):Z.art.road,s=Math.abs(q[0]-p[0])<1?q[1]>p[1]?1:-1:q[0]>p[0]?1:-1;
g.save(),g.translate(...(s>0?p:q)),g.rotate(Math.atan2((q[1]-p[1])*s,(q[0]-p[0])*s));g.fillStyle="rgba(50,24,8,.30)",g.fillRect(0,-h/2+5,L,h);g.beginPath(),g.rect(0,-h/2,L,h),g.clip();for(let x=0;x<L;x+=w-.3)g.drawImage(i,x,-h/2,w,h);g.restore()});
for(const i of live(st))Z.pic(g,"n"+i,...A[i],84,null,{night:nt?.3:0,lift:4});
if(nt)for(const i of live(st))K.glow(g,A[i][0],A[i][1],60,.14)}''')
    f.r('A=st.at,edge','A=pts(st),edge');f.r('A=st.at,beat','A=pts(st),beat')
    f.r('live(api.st).find(i=>Math.hypot(api.st.at[i][0]-x,api.st.at[i][1]-y)<40)','live(api.st).find(i=>Math.hypot(pts(api.st)[i][0]-x,pts(api.st)[i][1]-y)<44)')
    f.r('edge(r[0],r[1],46)','edge(r[0],r[1],58)');f.r('edge(r[L],r[L-1],52)','edge(r[L],r[L-1],62)')
    # a car keeps to its side of the road and goes round the middle of a square
    f.r('const l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,side=8*Math.min(1,Math.sin(p*Math.PI)*2.2);return{x:a[0]+(b[0]-a[0])*p-(b[1]-a[1])/l*side,y:a[1]+(b[1]-a[1])*p+(b[0]-a[0])/l*side,a:was+d*turn,o:1}','const A2=was+d*turn,x2=a[0]+(b[0]-a[0])*p+Math.cos(A2)*7,y2=a[1]+(b[1]-a[1])*p+Math.sin(A2)*7,c2=p<.5?a:b,D=Math.hypot(x2-c2[0],y2-c2[1])||1,m2=Math.max(1,29/D);return{x:c2[0]+(x2-c2[0])*m2,y:c2[1]+(y2-c2[1])*m2,a:A2,o:1}')
    f.r('y>620','y>640');f.r('y>548','y>588')
    f.r('live(st).sort((a,b)=>A[a][1]-A[b][1]).forEach(i=>{const[x,y]=A[i];set(g,mark(i),x,y-40)});','')
    f.cut('wash(g,box(-27,-5,54,10,2),"#f7ecd2"','g.restore());','Z.pic(g,"bar",0,4,50),')
    f.r('wash(g,K.oval(X,Y,12),"#d2452c",{ink:2,n:0})','Z.pic(g,"closed",X,Y,28,null,{lift:2})');f.r('X=x+30,Y=y-22+k*24','X=x+(x>380?-34:34),Y=y-26+k*28')
    f.r('g.arc(x,y,30,0,7),g.fill()','g.arc(x,y,41,0,7),g.fill()');f.r('g.arc(x,y,38+3*beat,0,7)','g.arc(x,y,44+3*beat,0,7)');f.r('g.arc(x,y,29,0,7),g.stroke()','g.arc(x,y,43,0,7),g.stroke()')
    f.r('z[0]+nx-u2*28','z[0]+nx-u2*46');f.r('z[1]+ny-w*28','z[1]+ny-w*46');f.r('a[0]+nx+u2*24','a[0]+nx+u2*42');f.r('a[1]+ny+w*24','a[1]+ny+w*42')
    f.r('g.translate(x,y-31),g.scale(s,s),wash(g,K.star(0,0,21,9,.55),"#ffd34d",{ink:2.2,n:0,by:.3})','g.translate(x,y),g.scale(s,s),Z.pic(g,"star",0,0,46,null,{lift:3})')
    f.cut('wash(g,box(RIB.x-RIB.w-4,RIB.y-10,RIB.w+14,44,10)','for(let t=0;t<B;t++)','Z.pic(g,"strip",RIB.x-RIB.w/2+3,RIB.y+12,RIB.w+26,50,{night:nt?.15:0,lift:3});')
    f.r('c?"#fff6e3":INK','"#fff3d8"',2)
    f.cut('g.strokeStyle=INK,g.lineWidth=7,K.trace(g,box(x-u/2-1,RIB.y-13,u+2,50,8))','}const W=colW(st)','Z.pic(g,"frame",x,RIB.y+12,u+9,48)')
    f.r('Z=616;','ZY=642;');
    f.r('K.glow(g,x,Z+68,84','K.glow(g,x,ZY+68,84')
    f.cut('set(g,keep(["pl",','set(g,car(i),x,Z+37','Z.pic(g,sel===i?"cardon":"card",x,ZY+67,Math.min(W-4,100),138,{night:nt?.2:0,lift:3}),')
    f.r('x,Z+37-','x,ZY+38-');f.r('{s:1.32}','{s:1.2}');f.r('x,Z+85,27','x,ZY+86,27');f.r('nail(g,x+W/2-13,Z+14','nail(g,x+Math.min(W,104)/2-13,ZY+14',0) if 'nail(g,x+W/2-13,Z+14' in f.t else f.r('x+W/2-13,Z+14','x+Math.min(W,104)/2-13,ZY+14')
    f.r('(W-18)/L','(Math.min(W,104)-26)/L');f.r('g.arc(X,Z+113','g.arc(X,ZY+113')
    f.r('RIB={x:392,y:566,w:354}','RIB={x:392,y:598,w:354}')
    f.cut('car=i=>keep(','roads=','car=i=>keep("car"+i,40,56,g=>Z.pic(g,"c"+i,0,0,null,46,{lift:3})),')
    f.r('look_modern_default={rev:1,','look_modern_default={load:Z.load(MAP),rev:1,');f.r('top:112,bottom:756','top:104,bottom:784');f.save()
for g in sys.argv[1:]:globals()[g]()
