// FINAL100 QA helpers injected into the page: play a stage through the runtime's own controls (keys on the boat for
// the reef, taps on cells for the route, taps on gate groups + launch for coral). __f100wrong makes one move the
// engine must refuse or that fails the stage, then resets the stage.
(()=>{
const R=()=>document.querySelector('.puzzle-runtime')?.shadowRoot;
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const KEYS=['ArrowUp','ArrowRight','ArrowDown','ArrowLeft'];
const key=(el,k)=>el.dispatchEvent(new KeyboardEvent('keydown',{key:k,bubbles:true,cancelable:true}));
const status=()=>R().querySelector('[role=status]')?.textContent||'';
window.__f100play=async s=>{
 if(s.kind==='reef'){for(const d of s.moves){key(R().querySelector('#boat'),KEYS[d]);await wait(240)}}
 else if(s.kind==='route'){for(const m of s.clicks){R().querySelector(`[data-cell="${m}"]`).click();await wait(240)}}
 else if(s.kind==='coral'){for(const [g,n] of s.clicks){for(let i=0;i<n;i++){R().querySelector(`.gate[data-group="${g}"]`).click();await wait(150)}}R().querySelector('#launch').click()}
};
window.__f100first=async s=>{const r=R();
 if(s.kind==='reef')key(r.querySelector('#boat'),KEYS[s.moves[0]]);
 else if(s.kind==='route')r.querySelector(`[data-cell="${s.clicks[0]}"]`).click();
 else if(s.kind==='coral')r.querySelector(`.gate[data-group="${s.clicks[0][0]}"]`).click();
 await wait(400)};
window.__f100reset=async s=>{R().querySelector('#reset').click();await wait(300)};
window.__f100wrong=async s=>{
 if(s.kind==='reef'&&s.wrong!=null){key(R().querySelector('#boat'),KEYS[s.wrong]);await wait(400);const m=status();R().querySelector('#reset').click();await wait(300);return m||'(refused, no message)'}
 if(s.kind==='route'&&s.wrong!=null){R().querySelector(`[data-cell="${s.wrong}"]`)?.click();await wait(400);const m=status();R().querySelector('#reset').click();await wait(300);return m||'(refused, no message)'}
 if(s.kind==='coral'){R().querySelector('#launch').click();await wait(2600);const m=status();R().querySelector('#reset').click();await wait(400);return m}
 return null};
})();
