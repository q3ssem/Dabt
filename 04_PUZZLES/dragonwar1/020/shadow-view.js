export function drawShadows(board, definition, clue) {
  const grid=board.querySelector('.grid');
  const canvas=board.querySelector('.shadow-overlay');
  const width=grid.offsetWidth,height=grid.offsetHeight;
  const ratio=Math.min(3,Math.max(1,window.devicePixelRatio||1));
  const w=Math.round(width*ratio),h=Math.round(height*ratio);
  // Read once per draw before touching canvas layout. Preserve the engine coordinates verbatim.
  const cells=grid.children;
  const stepX=clue?cells[1].offsetLeft-cells[0].offsetLeft:0;
  const stepY=clue?cells[definition.size].offsetTop-cells[0].offsetTop:0;
  const origins=clue?definition.pillars.map(([x,y,pillarHeight])=>{
    const cell=cells[y*definition.size+x];
    return [cell.offsetLeft+cell.offsetWidth/2,cell.offsetTop+cell.offsetHeight/2+6,pillarHeight];
  }):[];
  if(canvas.width!==w)canvas.width=w;
  if(canvas.height!==h)canvas.height=h;
  for(const [k,v] of Object.entries({width:'calc(100% - 20px)',height:'calc(100% - 20px)',left:'10px',top:'10px'})){
    if(canvas.style[k]!==v)canvas.style[k]=v;
  }
  const context=canvas.getContext('2d');
  context.setTransform(ratio,0,0,ratio,0,0);
  context.clearRect(0,0,width,height);
  if(!clue)return;
  for (const [startX,startY,pillarHeight] of origins) {
    const length = Math.max(1, Math.round(pillarHeight * clue.scale));
    const endX = startX + clue.dx * length * stepX;
    const endY = startY + clue.dy * length * stepY;
    const halfWidth = Math.min(stepX, stepY) * 0.31;
    const sideX = clue.dy * halfWidth;
    const sideY = -clue.dx * halfWidth;
    context.fillStyle = '#263b466b';
    context.beginPath();
    context.moveTo(startX + sideX, startY + sideY);
    context.lineTo(endX + sideX * 0.65, endY + sideY * 0.65);
    context.lineTo(endX - sideX * 0.65, endY - sideY * 0.65);
    context.lineTo(startX - sideX, startY - sideY);
    context.closePath();
    context.fill();
  }
}
