// Small, non-solution portraits from the *initial* stage data. These belong to
// the picker only; no extra image request or paint layer on a gameplay board.
const ns='http://www.w3.org/2000/svg';
const round=n=>Math.round(n*100)/100;
const rgba=(fill='currentColor',opacity=1)=>({fill,'fill-opacity':opacity});
const box=(x,y,width,height,attrs={})=>['rect',{x:round(x),y:round(y),width:round(width),height:round(height),...attrs}];
const dot=(cx,cy,r,attrs={})=>['circle',{cx:round(cx),cy:round(cy),r,...attrs}];
const path=(d,attrs={})=>['path',{d,...attrs}];
const line=(x1,y1,x2,y2,attrs={})=>['line',{x1:round(x1),y1:round(y1),x2:round(x2),y2:round(y2),...attrs}];
const stroke=(opacity=1,width=1)=>({fill:'none',stroke:'currentColor','stroke-opacity':opacity,'stroke-width':width});
const dir={N:[0,-1],E:[1,0],S:[0,1],W:[-1,0]};

function parking(s){
 const unit=29/s.boardSize, left=5.5, top=2.5, landmark=s.cars[0], row=top+unit*(landmark[0]+.5);
 const colors={red:'#db6754',gold:'#d4a451',teal:'#5bac9a',purple:'#a181a9'};
 const shapes=[path('M34.5 '+round(row-1.8)+'V2.5H5.5V31.5H34.5V'+round(row+1.8),stroke(.4,.9)),path('m36.6 '+round(row-1.6)+' 2.3 1.6-2.3 1.6',stroke(.84,1.2))];
 for(const [r,c,len,v,paint] of s.cars){
  const x=left+c*unit+.32,y=top+r*unit+.32,w=unit*(v?1:len)-.64,h=unit*(v?len:1)-.64;
  shapes.push(box(x,y,w,h,{rx:1.18,...rgba(colors[paint]??'currentColor',.92)}));
  if(v)shapes.push(line(x+1,y+h*.29,x+w-1,y+h*.29,stroke(.66,.58)));
  else shapes.push(line(x+w*.71,y+1,x+w*.71,y+h-1,stroke(.66,.58)));
 }
 return shapes;
}
const passengers={
 wolf:['#888fa3','M-3 2.3-2.7-1.2-1.7-3l1.7 1 1.7-1L3 .9 1.2 2.3z'],
 sheep:['#cfcab4','M-3 0q0-2 2-2l1-1 1.1 1Q3-2 3 0v2h-6z'],
 grass:['#76ad74','M-1.7 2-3-1-1.6 0l.4-3 1.3 3 2.1-2L1 2z'],
 mouse:['#c49c8c','M-3 .5q0-2 1.6-1.3-1-2.4.6-2.1L0-1q3 0 3 3h-6z'],
 fox:['#db8750','M-3-2.6-1.5-1.4 1.5-1.4 3-2.6l-.9 3L0 2.3-2.1.4z'],
 hen:['#cea59a','M-3 1.8V-.2l2.4-.3.2-2.2h2l.3 1.4 1.1.6-1.4.6L1.3 2z'],
 dog:['#b99478','M-3-.7-1.7-2.1h3.4L3-.7l-.5 2.5-1.7-.7L0 2.3-.8 1.1l-1.7.7z'],
 cat:['#a592b6','M-3 1.8-2.7-2.7-.8-1.3H.8l1.9-1.4.3 4.5z'],
 cheese:['#dab65b','M-3 1.8-2.8-.4 1.2-2.5 3 .1 3 1.8z'],
 corn:['#e2b84f','M-1.8 2.6q-2.5-4 1.8-5.5Q3-2 2 1L1 2.6z']
};
function river(s){
 const wet='#72b7ad',seats=s.capacity,p=(k)=>[5.5+31*(k+1)/(s.items.length+1),10.4+(k%2?3.1:-2.1)];
 const layers=[
  path('M3.5 20q6-3 12-1.5m12 0q5-1.5 11 1.5M4 27q7-3 15-1m6 0q7-2 13 1',stroke(.55,.82)),
  path('M10 19.5q5.8 1.25 11 1.25t11-1.25l-3.5 5.5H13.5z',rgba(wet,.88)),
  path('m17 26 7-4m-1 5 3-1.4',stroke(.75,.95))
 ];
 for(const [a,b] of s.conflicts){
  const [sx,sy]=p(a),[ex,ey]=p(b);
  layers.push(line(sx,sy,ex,ey,{...stroke(.32,.68),'stroke-dasharray':'1.15 1.1'}));
 }
 s.items.forEach((name,k)=>{
  const [x,y]=p(k),[fill,d]=passengers[name]??['currentColor','M-2-2h4v4h-4z'];
  layers.push(path(d,{transform:'translate('+round(x)+' '+round(y)+')',...rgba(fill,.98)}));
 });
 for(let k=0;k<seats;k++)layers.push(dot(21+(k-(seats-1)/2)*3.4,22.45,.77,rgba('#fbefda',.94)));
 return layers;
}
function pipe(s){
 const tile=Math.min(29/s.w,29/s.h),insetX=(42-s.w*tile)/2,insetY=(34-s.h*tile)/2;
 const layers=[],cx=i=>insetX+(i%s.w+.5)*tile,cy=i=>insetY+(Math.floor(i/s.w)+.5)*tile;
 for(const [pos,mask] of s.initial.entries()){
  const x=cx(pos),y=cy(pos),r=(tile/2-.38),d=[];
  if(mask&1)d.push('M'+round(x)+' '+round(y)+'v-'+round(r));
  if(mask&2)d.push('M'+round(x)+' '+round(y)+'h'+round(r));
  if(mask&4)d.push('M'+round(x)+' '+round(y)+'v'+round(r));
  if(mask&8)d.push('M'+round(x)+' '+round(y)+'h-'+round(r));
  layers.push(path(d.join(''),stroke(pos===s.src?1:.69,pos===s.src?1.15:.82)));
 }
 layers.push(dot(cx(s.src),cy(s.src),1.25,rgba('#71bab2',.98)));
 return layers;
}
function wind(s){
 const tile=Math.min(31/s.cols,28/s.rows),x0=(42-s.cols*tile)/2,y0=(34-s.rows*tile)/2;
 const xy=([r,c])=>[x0+(c+.5)*tile,y0+(r+.5)*tile], layers=[];
 const p=(d,cell,size,attrs={},rotate='')=>path(d,{...attrs,transform:'translate('+xy(cell).map(round).join(' ')+')'+(rotate?' '+rotate:'')+' scale('+round(size)+')'});
 const size=tile/4;
 for(const x of s.obstacles){
  layers.push(p('M-1.45 1.45v-2.6h-.32v-.5h3.55v.5h-.37v2.6z',x.cell,size,rgba(x.art==='obstacle_b'?'#609f9c':'#ba8260',.86)));
 }
 for(const x of s.windVanes){
  const [dx,dy]=dir[x.initialHeading], [x1,y1]=xy(x.cell);
  layers.push(dot(x1,y1,size*.5,rgba('currentColor',.85)));
  layers.push(line(x1,y1,x1+dx*size*1.6,y1+dy*size*1.6,stroke(.7,.72)));
 }
 for(const st of s.stamps){
  if(st.id==='sun')layers.push(dot(...xy(st.cell),size*1.24,rgba('#dcb454',.96)));
  else layers.push(p('M.9-1.65a1.69 1.69 0 1 0 .52 2.9q-1.5.09-1.68-1.16-.08-1.04 1.16-1.74z',st.cell,size,rgba('#a1b6d2',.98)));
 }
 const spin={N:-90,E:0,S:90,W:180}[s.start.heading];
 layers.push(p('M-1.85-1.35 2 0l-3.85 1.35.78-1.35z',s.start.cell,size,rgba('currentColor',1),'rotate('+spin+')'));
 layers.push(p('M-1.4 1.5v-1.8a1.4 1.4 0 0 1 2.8 0v1.8zM0-.95v2.4',s.goal.cell,size,stroke(.94,1)));
 return layers;
}

export function stageMarkSpec(game,s){
 switch(game){case 'parking':return parking(s);case 'river':return river(s);case 'pipes':return pipe(s);case 'wind':return wind(s);default:return [];}
}
export function createStageMark(doc,game,s){
 const svg=doc.createElementNS(ns,'svg');svg.setAttribute('viewBox','0 0 42 34');svg.setAttribute('aria-hidden','true');svg.setAttribute('focusable','false');svg.setAttribute('class','mini-stage-mark');svg.setAttribute('data-stage-mark',s.id);svg.setAttribute('stroke-linecap','round');svg.setAttribute('stroke-linejoin','round');
 for(const [tag,attrs] of stageMarkSpec(game,s)){
  const node=doc.createElementNS(ns,tag);
  for(const [key,val] of Object.entries(attrs))node.setAttribute(key,String(val));
  svg.append(node);
 }
 return svg;
}
