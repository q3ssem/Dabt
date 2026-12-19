import sys,json,threading,functools,http.server
from playwright.sync_api import sync_playwright
ROOT,OUT,B,W,H=sys.argv[1],sys.argv[2],sys.argv[3],int(sys.argv[4]),int(sys.argv[5])
class Hd(http.server.SimpleHTTPRequestHandler):
  def log_message(self,*a):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Hd,directory=ROOT));threading.Thread(target=srv.serve_forever,daemon=True).start()
base=f'http://127.0.0.1:{srv.server_port}'
JS="""async([which,W])=>{
 const {STAGES}=await import('/04_PUZZLES/dragonwar1/004/stages.mjs');const {MASTER_STAGES}=await import('/04_PUZZLES/dragonwar1/004/master-stages.mjs');
 const {createRushEngine}=await import('/04_PUZZLES/dragonwar1/004/engine.module.mjs');const {createView}=await import('/04_PUZZLES/dragonwar1/004/view.mjs');
 const out=[];
 for(const [bank,list] of [['classic',STAGES],['master',MASTER_STAGES]])for(const st of list){
  const host=document.createElement('div');host.style.width=W+'px';document.body.replaceChildren(host);
  const engine=createRushEngine(st);const state={engine,unlocked:()=>true,isComplete:()=>false,completed:0,hints:0};
  const v=createView(host,null,state,()=>{},new AbortController().signal);
  await new Promise(r=>setTimeout(r,250));
  const imgs=[...host.shadowRoot.querySelectorAll('.car img')];await Promise.all(imgs.map(i=>i.decode?.().catch(()=>{})));
  const cars=imgs.map((i,k)=>{const c=st.cars[k],r=i.getBoundingClientRect();return {k,color:c[4],len:c[2],vertical:!!c[3],asset:i.parentElement.dataset.asset,loaded:i.complete&&i.naturalWidth>0,nw:i.naturalWidth,angle:getComputedStyle(i.parentElement).getPropertyValue('--angle').trim(),box:[Math.round(r.width),Math.round(r.height)]}});
  out.push({bank,id:st.id,n:st.cars.length,cars});v.dispose?.();
 }
 return out}"""
with sync_playwright() as p:
  br=getattr(p,B).launch(**({'args':['--no-sandbox']} if B=='chromium' else {}));pg=br.new_page(viewport={'width':W,'height':H})
  pg.goto(base+'/03_APPLICATION/index.html#home');pg.wait_for_timeout(1000)
  res=pg.evaluate(JS,['all',W]);br.close()
bad=[];gl=0
for s in res:
  for c in s['cars']:
    want=c['color']+'_'+('long' if c['len']==3 else 'short')
    if c['asset']!=want or not c['loaded'] or c['angle']!=('90deg' if c['vertical'] else '0deg'):bad.append((s['bank'],s['id'],c))
    if want=='gold_long':gl+=1
print(json.dumps({'browser':B,'w':W,'stages':len(res),'cars':sum(s['n'] for s in res),'gold_long_cars':gl,'gold_long_vertical':sum(1 for s in res for c in s['cars'] if c['asset']=='gold_long' and c['vertical']),'bad':bad[:5]},ensure_ascii=False))
json.dump(res,open(f'{OUT}/P09_COVERAGE_{B}_{W}.json','w'),ensure_ascii=False)
