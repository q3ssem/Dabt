import {stages} from '../../stages.mjs';
const lab=document.getElementById('river-lab'),host=document.querySelector('.lab-host');
const status=lab.querySelector('[data-lab-status]'),play=lab.querySelector('[data-lab-play]');
const motion=lab.querySelector('[data-lab-motion]'),tone=lab.querySelector('[data-lab-theme]');
const bench=lab.querySelector('.bench'),buttons=[...lab.querySelectorAll('[data-lab-mode]')];
const $=(selector)=>lab.querySelector(selector);
const stage=stages.find(s=>s.id==='RIVER-C07');
const root=document.documentElement, fmt=new Intl.NumberFormat('ar-SA',{maximumFractionDigits:1});
const preferences=matchMedia('(prefers-reduced-motion: reduce)');
let theme='light',reduced=preferences.matches,act,which='pixi',mountId=0,raf=0,paused=false,ready=false,interrupted=false;
let result=null, loadMs=0, loading=false,ctxAbort,reqStart=0;
const scope=()=>host.querySelector('[data-river-proto]');
const setStatus=(state,text)=>{lab.dataset.status=state;status.textContent=text;};
const waitFrame=()=>new Promise(resolve=>requestAnimationFrame(resolve));
const pct=(s,p)=>s[Math.max(0,Math.ceil(s.length*p)-1)]??0;
const formatMode=()=>which==='pixi'?'PixiJS WebGL':'R08 Canvas 2D';
const asset=key=>new URL('../../../assets/'+key,import.meta.url).href;
function setURL(mode) {
  const u=new URL(location.href);
  u.searchParams.set('renderer',mode);
  // This is the exact R08 opt-in guard, not a new way into Classic.
  u.searchParams.set('riverPrototype','1');
  history.replaceState(null,'',u);
}
function resetMetrics(){
  if(raf)cancelAnimationFrame(raf);raf=0;paused=false;interrupted=false;result=null;bench.hidden=true;
  play.textContent='شغّل المقطع';
}
function prefs(){return {theme,motion:reduced?'reduce':'full',reducedMotion:reduced,muted:true};}
function enablePrefs(v){motion.disabled=tone.disabled=!v;}
function error(error){
  ready=false; loading=false;resetMetrics();play.disabled=true;enablePrefs(true);
  for(const b of buttons)b.disabled=false;
  const bad=String(error?.message||error||'');
  setStatus('error',bad.includes('context-lost')?'فقد المتصفح اتصال WebGL. بدّل إلى R08 أو أعد فتح المعاينة.':'تعذّر تشغيل '+formatMode()+'. جرّب العارض الآخر أو أعد تحميل الصفحة.');
  lab.dataset.error=bad;
}
function syncMotion(next){
  reduced=next;motion.setAttribute('aria-pressed',String(reduced));act?.setSettings(prefs());
}
async function mount(mode) {
  if(loading||lab.dataset.status==='running'||lab.dataset.status==='paused')return;
  mountId++;const id=mountId;which=mode;lab.dataset.renderer=mode;delete lab.dataset.error;setURL(mode);
  ready=false;loading=true;resetMetrics();play.disabled=true;enablePrefs(false);
  for(const b of buttons){b.disabled=true;b.setAttribute('aria-pressed',String(b.dataset.labMode===which));}
  setStatus('loading','جارٍ تجهيز '+formatMode()+'…');
  ctxAbort?.abort();act?.destroy();act=undefined;host.replaceChildren();
  ctxAbort=new AbortController();
  const lose=()=>{if(id===mountId){act?.reset();error('context-lost');}};
  host.addEventListener('river-lab-context-lost',lose,{signal:ctxAbort.signal});
  reqStart=performance.now();
  try{
    const api=mode==='pixi'?(await import('./pixi-entry.bundle.mjs')).mountPixiExperiment:
      (await import('../entry.mjs')).mountRiverPrototype;
    act=await api(host,{stage,asset,settings:prefs(),signal:ctxAbort.signal});
    while(id===mountId&&loading&&performance.now()-reqStart<20000){
      await waitFrame();
      const rendered=window.__riverR07?.getSnapshot().renderer;
      if(scope()?.dataset.protoState==='unsupported'||rendered?.artStatus==='error')throw Error('scene unavailable');
      if(rendered?.artStatus==='ready'&&host.querySelector('.r07-background')?.naturalWidth>0){
        if(mode==='pixi'&&(rendered?.mode!=='pixi-webgl'||rendered?.gpu?.lost||!rendered?.gpu?.drawn))throw Error('not drawing with WebGL');
        loadMs=performance.now()-reqStart;ready=true;loading=false;
        for(const b of buttons)b.disabled=false;
        play.disabled=false;enablePrefs(true);
        setStatus('ready',formatMode()+' جاهز.');return;
      }
    }
    if(loading)throw Error('scene timeout');
  }catch(e){if(id===mountId)error(e);}
}
function disableDuringRun(on){for(const b of buttons)b.disabled=on;enablePrefs(!on);}
function leavePaused(){
  if(lab.dataset.status!=='running'||!ready||!scope()?.matches('[data-proto-running="1"]'))return;
  interrupted=true;pause(true);
}
function pause(value) {
  if(value===paused)return;
  $('[data-proto-action="pause"]')?.click();
  paused=value;
  play.textContent=paused?'تابع المقطع':'شغّل المقطع';
  setStatus(paused?'paused':'running',paused?'المقطع متوقف. اضغط «تابع المقطع».':'يجري عرض المشي والقفزة…');
}
function start(){
  if(!ready)return;
  if(paused){pause(false);return;}
  if(lab.dataset.status==='running')return;
  resetMetrics();act.reset();
  const label=which, id=mountId, endedInReduced=reduced;
  const target=$('[data-proto-rider="wolf"]');
  if(!target||target.disabled){error('wolf disabled');return;}
  const first=performance.now();
  performance.mark('river-lab:start');
  setStatus('running',reduced?'يجري تثبيت النتيجة دون حركة ممتدة…':'يجري عرض المشي والقفزة…');
  disableDuringRun(true);
  play.disabled=true;
  let last=null,frames=[],started=false;
  function tick(now){
    if(id!==mountId||!ready)return;
    const el=scope();
    if(!el)return;
    if(paused){last=null;raf=requestAnimationFrame(tick);return;}
    if(el.dataset.protoRunning==='1')started=true;
    if(last!==null&&now>last)frames.push(now-last);
    last=now;
    if(el.dataset.protoRunning==='1'||(!started&&!endedInReduced&&now-first<260)){raf=requestAnimationFrame(tick);return;}
    const final=window.__riverR07.getSnapshot(), trace=window.__riverR07.frames();
    const moving=trace.filter(x=>x.phase.startsWith('board:'));
    if(!final.onboard.includes('wolf')||!moving.length){error('boarding did not complete');return;}
    performance.mark('river-lab:end');
    result={renderer:label,backend:formatMode(),loadMs,first,
      wallMs:now-first,animationMs:moving.at(-1).now-moving[0].now,
      samples:frames.length,gaps:!interrupted&&!endedInReduced?frames:[],
      p50:pct([...frames].sort((a,b)=>a-b),.5),p95:pct([...frames].sort((a,b)=>a-b),.95),
      slowFrames:frames.filter(x=>x>33.34).length,
      reduced:endedInReduced,interrupted,snapshot:final,phases:[...new Set(moving.map(x=>x.phase))]};
    play.disabled=false;play.textContent='أعد تشغيل المقطع';disableDuringRun(false);
    if(!endedInReduced&&!interrupted&&frames.length>0) {
      bench.hidden=false;
      $('[data-lab-duration]').textContent=fmt.format(result.wallMs/1000)+' ث';
      $('[data-lab-p95]').textContent=fmt.format(result.p95)+' ملّي ثانية';
      $('[data-lab-slow]').textContent=fmt.format(result.slowFrames)+' / '+fmt.format(frames.length);
    }
    setStatus('complete',endedInReduced?'الذئب في مقعده، دون حركة ممتدة.':interrupted?'اكتمل المقطع بعد توقف. أعده لقياس متصل.':'اكتمل المقطع: الذئب استقرّ في مقعده.');
  }
  target.click();
  raf=requestAnimationFrame(tick);
}
for(const button of buttons)button.addEventListener('click',()=>{
  if(button.dataset.labMode!==which||!ready)void mount(button.dataset.labMode);
});
play.addEventListener('click',start);
tone.addEventListener('click',()=>{
  theme=theme==='dark'?'light':'dark';root.dataset.theme=theme;tone.setAttribute('aria-pressed',String(theme==='dark'));tone.textContent=theme==='dark'?'فاتح':'داكن';act?.setSettings(prefs());
});
motion.addEventListener('click',()=>syncMotion(!reduced));
syncMotion(reduced);
preferences.addEventListener('change',e=>{if(!motion.disabled)syncMotion(e.matches);});
document.addEventListener('visibilitychange',()=>{
  if(document.hidden){leavePaused();if(paused)play.disabled=false;}
});
window.addEventListener('pagehide',()=>{if(raf)cancelAnimationFrame(raf);ctxAbort?.abort();act?.destroy();},{once:true});
window.__riverPixiLab={
  result:()=>result?structuredClone(result):null,
  status:()=>({renderer:which,state:lab.dataset.status,error:lab.dataset.error??null,loadMs})
};
void mount(new URLSearchParams(location.search).get('renderer')==='r08'?'r08':'pixi');
