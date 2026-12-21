// Pure deterministic paper-plane routing; never reads the DOM, audio or storage.
export const directions = Object.freeze(['N','E','S','W']);
const delta = [[-1,0],[0,1],[1,0],[0,-1]];
const key = c => c[0]+','+c[1];
export function initial(stage) { return stage.windVanes.map(v=>directions.indexOf(v.initialHeading)); }
export function aligned(stage, headings) {
  return Array.isArray(headings) && headings.length === stage.windVanes.length && headings.every(n=>Number.isInteger(n)&&n>=0&&n<4);
}
export function rotate(stage, headings, idx, amount = 1) {
  if (!aligned(stage,headings)||!Number.isInteger(idx)||!stage.windVanes[idx]||!Number.isInteger(amount)) return null;
  const next=headings.slice(); next[idx]=((next[idx]+amount)%4+4)%4;return next;
}
export function fly(stage, headings) {
  if (!aligned(stage,headings)) throw new TypeError('Invalid vane settings');
  const turns=new Map(stage.windVanes.map((v,i)=>[key(v.cell),headings[i]]));
  const walls=new Set(stage.obstacles.map(v=>key(v.cell)));
  const seals=new Map(stage.stamps.map(v=>[key(v.cell),v.id]));
  const goal=key(stage.goal.cell), seen=new Set(), stamps=new Set();
  let [r,c]=stage.start.cell, h=directions.indexOf(stage.start.heading);
  const path=[{r,c,h,stamps:[]}];
  const done=outcome=>({outcome,won:outcome==='win',path,collected:[...stamps]});
  while(true) {
    const pos=r+','+c;
    if(turns.has(pos))h=turns.get(pos);
    const sig=pos+':'+h+':'+[...stamps].sort().join(',');
    if(seen.has(sig))return done('loop');
    seen.add(sig);
    const [dr,dc]=delta[h],nr=r+dr,nc=c+dc;
    if(nr<0||nc<0||nr>=stage.rows||nc>=stage.cols)return done('edge');
    const k=nr+','+nc;
    if(walls.has(k))return done('chimney');
    r=nr;c=nc;
    const stamp=seals.get(k);if(stamp)stamps.add(stamp);
    path.push({r,c,h,stamps:[...stamps]});
    if(k===goal)return done(stage.goal.requiredStamps.every(s=>stamps.has(s))?'win':'missing');
  }
}
