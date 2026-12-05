export function drawShadows(board, definition, clue) {
  if (!clue) return;
  const grid = board.querySelector('.grid');
  const canvas = document.createElement('canvas');
  canvas.className = 'shadow-overlay';
  canvas.setAttribute('aria-hidden', 'true');
  board.append(canvas);
  const width = grid.offsetWidth;
  const height = grid.offsetHeight;
  const ratio = Math.max(3,window.devicePixelRatio || 1);
  canvas.width = Math.round(width * ratio);
  canvas.height = Math.round(height * ratio);
  canvas.style.width = 'calc(100% - 20px)';
  canvas.style.height = 'calc(100% - 20px)';
  canvas.style.left = '10px';
  canvas.style.top = '10px';
  const context = canvas.getContext('2d');
  context.scale(ratio, ratio);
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
