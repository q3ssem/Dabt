// REBIRTH R13.1 / 036 — mount once; mutate only changed cell properties.
const mounted = new WeakMap();
const art = name => new URL('./assets/w03-p57/' + ({stone_raw:'sand',stone_engraved:'inlay',stone_empty:'cross',chisel:'chisel'}[name]) + '.webp', import.meta.url).href;
const tile = v => v === -1 ? 'raw' : v === 1 ? 'engraved' : 'empty';
const next = v => v === -1 ? 1 : v === 1 ? 0 : -1;
const label = (r,c,v) => `صف ${r+1} عمود ${c+1}: ${v===-1?'غير محدد':v===1?'نقش':'فراغ'}`;
function mount(root,l,s) {
  const ar=n=>n.toLocaleString('ar-SA');
  root.innerHTML=`<div class="crypt" dir="ltr"><div></div>${l.cols.map(c=>`<div class="colclue">${c.map(n=>`<span>${ar(n)}</span>`).join('')}</div>`).join('')}${l.rows.map((r,i)=>`<div class="rowclue">${r.map(ar).join(' ')}</div>${s.board[i].map((v,j)=>`<button class="cell" data-action="cell" data-r="${i}" data-c="${j}" data-value="${next(v)}" aria-label="${label(i,j,v)}" ${s.won?'disabled':''}><img src="${art('stone_'+tile(v))}" alt=""></button>`).join('')}`).join('')}</div><div class="legend"><span><img src="${art('stone_engraved')}">نقش</span><span><img src="${art('stone_empty')}">فراغ</span><span><img src="${art('stone_raw')}">غير محدد</span></div><p class="small">اضغط الخلية لتبديل نقش ← فراغ ← غير محدد.</p><button class="check" data-action="check" ${s.won?'disabled':''}><img src="${art('chisel')}" alt="">اكشف النقش</button>`;
  const cells=Array.from(root.querySelectorAll('.cell'),button=>({button,img:button.firstElementChild,r:+button.dataset.r,c:+button.dataset.c,value:s.board[+button.dataset.r][+button.dataset.c]}));
  const state={level:l,cells,check:root.querySelector('.check'),won:!!s.won};
  mounted.set(root,state);
  return state;
}
export function render(root,l,s,ui) {
  let state=mounted.get(root);
  if(!state || state.level!==l || !root.contains(state.check)) {mount(root,l,s);return;}
  for(const cell of state.cells) {
    const value=s.board[cell.r][cell.c];
    if(cell.value!==value) {
      cell.img.src=art('stone_'+tile(value));
      cell.button.dataset.value=String(next(value));
      cell.button.setAttribute('aria-label',label(cell.r,cell.c,value));
      cell.value=value;
    }
    if(state.won!==!!s.won)cell.button.disabled=!!s.won;
  }
  if(state.won!==!!s.won){state.check.disabled=!!s.won;state.won=!!s.won;}
}
export function disposeRender(root){mounted.delete(root);}
export function action(el){return el.dataset.action==='check'?{type:'check'}:{type:'cell',r:+el.dataset.r,c:+el.dataset.c,value:+el.dataset.value}}
export function message(l,s){if(s.won)return 'ظهر النقش المخفي!';if(s.submitted)return 'هناك صف أو عمود لا يوافق القرائن.';return 'حدد جميع الخلايا قبل كشف النقش.'}
