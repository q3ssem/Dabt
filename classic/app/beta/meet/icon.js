// The small picture on the front page: the two faces, painted to its edges.
const p = new Image(); p.src = new URL('./badge.webp', import.meta.url).href; await p.decode();
export default ['house', g => { g.imageSmoothingQuality = 'high'; g.drawImage(p, -70, -70, 140, 140); }];
