// Review artwork only. Paint a single static, non-interactive plate from the SAME
// harbor painting, not from a second backdrop. All geometry is in authored paper
// units (430×645); the native six-by-six hit grid stays square and untouched.
export function paintQuay(canvas,ground,exitRow=2) {
  const W=430,H=645,g=canvas.getContext('2d'); if (!g) return false;
  canvas.width=860; canvas.height=1290; g.setTransform(2,0,0,2,0,0);
  const l=W*.05,t=H*.23,s=W*.88,cell=s/6,r=l+s,b=t+s,mid=t+(exitRow+.5)*cell;
  const sx=ground.naturalWidth/W, sy=ground.naturalHeight/H;
  let seed=107;
  function rnd(){seed=(1664525*seed+1013904223)>>>0;return seed/4294967296;}
  const path=(ps)=>{g.beginPath();ps.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();};
  function stroke(ps,paint,w=1) {g.strokeStyle=paint;g.lineWidth=w;g.lineJoin='round';g.lineCap='round';g.beginPath();ps.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke();}
  function poly(ps,col) {path(ps);g.fillStyle=col;g.fill();}
  function wash(x,y,rx,ry,col) {g.save();g.translate(x,y);g.scale(rx,ry);const q=g.createRadialGradient(0,0,0,0,0,1);q.addColorStop(0,col);q.addColorStop(1,'#493e2a00');g.fillStyle=q;g.fillRect(-1,-1,2,2);g.restore();}
  // These swatches are color/brush from the existing hand-painted limestone,
  // wood, and waterfront. The background image itself is never rewritten.
  function swatch(ps,src,box,tone) {
    g.save();path(ps);g.clip();g.drawImage(ground,src[0]*sx,src[1]*sy,src[2]*sx,src[3]*sy,...box);
    if(tone){g.fillStyle=tone;g.fillRect(...box);}g.restore();
  }
  function slab(x,y,width,height,deep=2) {
    const k=.45,j=()=>rnd()*1.3;
    const top=[[x+k+j(),y+1],[x+width*.28,y+j()],[x+width*.8,y+k+j()],[x+width-1,y+j()],[x+width,y+height-1],[x+width*.65,y+height+j()],[x+2,y+height-.1],[x,y+height-1.5]];
    const face=[top[7],top[6],top[5],top[4],[top[4][0]-.6,top[4][1]+deep],[top[5][0],top[5][1]+deep+.3],[x+2,y+height+deep-.1]];
    poly(face,'#806744');swatch(top,[34+rnd()*50,169+rnd()*115,18+rnd()*23,10+rnd()*16],[x,y,width+1,height+1.5],rnd()>.6?'#81805d35':'#605f4124');
    stroke(top.slice(0,4),'#ffdfa790',.9);
    stroke(top.slice(4,7),'#8c6b4aab',.65);stroke([top[7],top[0]],'#f6d29b9c',.6);
    if(width>12&&rnd()>.30){const xx=x+width*(.17+rnd()*.55);stroke([[xx,y+.9],[xx+1.6,y+height*.42],[xx-.3,y+height*.62]],'#7154336b',.55);}
  }
  function hrun(xa,xb,y,h,step) {for(let x=xa;x<xb-2;){const w=Math.min(xb-x,step*(.7+.52*rnd()));slab(x,y+rnd()*.85,w-.5,h,2);x+=w;}}
  function vrun(x,ya,yb,w,step){for(let y=ya;y<yb-2;){const h=Math.min(yb-y,step*(.70+.48*rnd()));slab(x+rnd()*.65,y,w-.3,h-1.1,1.3);y+=h;}}
  // The eastern cut is a clear, one-lane slipway; it follows the engine row.
  wash(r+8,mid-cell*.58,10,5,'#60462932');wash(r+8,mid+cell*.59,10,5,'#60462932');
  hrun(l-3,r+5,t-8,6.2,28);hrun(l-2,r+7,b+2,6,34);
  vrun(l-7,t-1,b+7,5.6,20);vrun(r+1,t-5,mid-cell*.53,5.8,19);vrun(r+1,mid+cell*.54,b+6,5.8,21);
  hrun(r+6,430,mid-cell*.53-4,4.1,13);hrun(r+6,430,mid+cell*.54+.5,4.5,16);
  // Only two broken paving joints continue east; no stripe across the exit.
  for(const side of [-1,1])stroke([[r-.5,mid+side*cell*.49],[r+10,mid+side*cell*.485],[W,mid+side*cell*.475]],'#ae87585e',.75);
  // Survey joints are painted into cobbles in short runs, not a glass overlay.
  for(let i=1;i<6;i++)for(const vertical of [true,false]){
    let at=0;while(at<s-.3){const end=Math.min(s,at+7+rnd()*12),cr=rnd()*.75-.375;
      const pos=vertical?l+i*cell:t+i*cell;
      const points=vertical?[[pos,t+at],[pos+cr,t+(at+end)/2],[pos,t+end]]:[[l+at,pos],[l+(at+end)/2,pos+cr],[l+end,pos]];
      stroke(points,'rgba(105,77,51,'+(.25+rnd()*.17)+')',.81);
      stroke(points.map(([x,y])=>[x+(vertical?.77:0),y+(vertical?0:.77)]),'#ffe5b787',.65);
      at=end+rnd()*1.3;
    }
  }
  // Working harbor corners: different lengths, battered chamfers, square
  // bronze-topped mooring posts and short ropes kept *outside* the hit grid.
  function post(x,y,k=1){
    g.save();g.translate(x,y);g.scale(k,k);
    wash(2,2,6.3,2.2,'#433b2e76');slab(-5.8,-1.7,11.4,3.2,1.5);
    const f=[[-3.9,-11],[-1.9,-12],[3.2,-11.5],[3.9,-1],[2.6,.3],[-3,0]];
    swatch(f,[200,526,8,21],[-4,-12,8,13],'#855d3323');
    stroke([[-3.5,-10.7],[-3.0,-1.8]],'#edca8c',.7);stroke([[2,-10.5],[2.7,-1]],'#614c35',.9);
    poly([[-4,-11.5],[-1.6,-13.3],[3.5,-12.9],[4.4,-11.5],[2.5,-10.3],[-2.6,-10.3]],'#b49362');
    stroke([[-3.4,-11.8],[-1.6,-12.8],[2.3,-12.6]],'#f7db9f',.65);stroke([[-3.4,-4],[.8,-3.4],[3.4,-4]],'#46594d',1.2);
    g.restore();
  }
  function rope(ax,ay,bx,by,d){
    const line=(dy,color,w)=>{g.strokeStyle=color;g.lineWidth=w;g.beginPath();g.moveTo(ax,ay+dy);g.quadraticCurveTo((ax+bx)/2,(ay+by)/2+d+dy,bx,by+dy);g.stroke();};
    line(.9,'#5b513d9b',1.6);line(0,'#ba9967',1.7);line(-.3,'#ead2a0db',.7);
  }
  rope(l-8,t-6,l+21,t-11,5);post(l-8,t+1,.82);post(l+21,t-5,.79);
  post(r+6,t+3,.85);post(r+6,mid-cell*.53-1,.85);
  post(r+6,mid+cell*.54+12,.92);post(r+5,b+10,.94);
  rope(l-6,b+7,l+28,b+11,4);post(l-6,b+12,1.03);post(l+28,b+16,.98);
  // Inset iron drain inset into the bottom coping. Physical negative space is
  // retained around the existing foreground bollards and the central passage.
  for(let i=0;i<4;i++){const x=l+s*.69+i*3;stroke([[x,b+5],[x+1.7,b+7.3]],'#665a44a0',1);}
  return true;
}
