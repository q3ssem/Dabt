export function drawShadows(board, definition, clue) {
  const grid=board.querySelector('.grid');
  const canvas=board.querySelector('.shadow-overlay');
  const width=grid.offsetWidth,height=grid.offsetHeight;
  const ratio=Math.min(3,Math.max(1,window.devicePixelRatio||1));
  const w=Math.round(width*ratio),h=Math.round(height*ratio);
  if(canvas.width!==w)canvas.width=w;
  if(canvas.height!==h)canvas.height=h;
  canvas.style.width='calc(100% - 20px)';canvas.style.height='calc(100% - 20px)';
  canvas.style.left='10px';canvas.style.top='10px';
  const context=canvas.getContext('2d');
  context.setTransform(ratio,0,0,ratio,0,0);
  context.clearRect(0,0,width,height);
  if(!clue)return;
  const cells = [...grid.children];
  for (const [x, y, pillarHeight] of definition.pillars) {
    const origin = cells[y * definition.size + x];
    const startX = origin.offsetLeft + origin.offsetWidth / 2;
    const startY = origin.offsetTop + origin.offsetHeight / 2 + 6;
    const length = Math.max(1, Math.round(pillarHeight * clue.scale));
    const stepX = cells[1].offsetLeft - cells[0].offsetLeft;
    const stepY = cells[definition.size].offsetTop - cells[0].offsetTop;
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
