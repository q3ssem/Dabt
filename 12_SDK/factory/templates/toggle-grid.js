// Engine template: toggle grid (press a cell to flip it and its orthogonal neighbours).
// Used by the ENGINE & LEVEL FACTORY (R04.38). Placeholder visuals only: CSS shapes, no art.
import {grid,toggle} from '../mechanics/index.js';
export const mechanics=['grid','toggle'];
export const rules={
 initial:level=>({board:level.board.slice(),moves:0}),
 apply(state,action,level){
  if(action.type!=='press'||!Number.isInteger(action.i)||action.i<0||action.i>=level.n*level.n)return {state,error:'اختر خانة من اللوحة.'};
  return {state:{board:toggle(state.board,[action.i,...grid.neighbors(action.i,level.n,level.n)]),moves:state.moves+1}};
 },
 solved:state=>state.board.every(x=>x===0),
 validate:(s,level)=>!!s&&Array.isArray(s.board)&&s.board.length===level.n*level.n&&s.board.every(x=>x===0||x===1)&&Number.isInteger(s.moves)&&s.moves>=0,
 hintFor:(s,tier,level)=>tier==='general'?{text:'كل ضغطة تغيّر الخانة وجاراتها المتصلة بها.'}:{text:'ابدأ بالصف العلوي ثم انزل صفًا بعد صف.',focus:s.board.findIndex(x=>x===1)}
};
export const view={
 css:`:host{display:block}.wrap{display:grid;gap:10px;justify-items:center;font-family:system-ui,sans-serif;color:#292621}
 .board{display:grid;gap:6px}.cell{inline-size:52px;block-size:52px;border-radius:14px;border:2px solid #cfc0a7;background:#fffcf5}
 .cell[aria-pressed=true]{background:#e7b65a;border-color:#84552e;box-shadow:0 0 12px rgba(231,182,90,.7)}
 .status{min-block-size:1.4em;margin:0}.done{color:#2f6b4f;font-weight:700}`,
 render({root,state,level,send,status,doc}){
  root.querySelector('.wrap')?.remove();
  const wrap=doc.createElement('div');wrap.className='wrap';
  const b=doc.createElement('div');b.className='board';b.setAttribute('role','grid');b.setAttribute('aria-label','لوحة الفوانيس');b.style.gridTemplateColumns=`repeat(${level.n},52px)`;
  state.board.forEach((on,i)=>{const c=doc.createElement('button');c.type='button';c.className='cell';c.setAttribute('role','gridcell');c.setAttribute('aria-pressed',String(!!on));c.setAttribute('aria-label','فانوس '+(i+1)+(on?' مضاء':' مطفأ'));c.dataset.i=i;c.addEventListener('click',()=>send({type:'press',i}));b.append(c)});
  const p=doc.createElement('p');p.className='status';p.setAttribute('role','status');
  const solved=state.board.every(x=>x===0);p.textContent=solved?'أُطفئت الفوانيس كلها.':status||('الحركات: '+state.moves);if(solved)p.classList.add('done');
  wrap.append(b,p);root.append(wrap);
 }
};
