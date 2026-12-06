"""QA only — MINDLAB VI PURIFICATION performance/rendering probe (same scenarios before and after).
Usage: perf_probe.py <base_url> <out.json> <engine> [ids...]
For each puzzle (library #puzzle/<id>) and Athran station: load time to first interactive button, then
12 in-page clicks on interactive buttons (fixed order), per click: <img> nodes removed/added (identity churn),
DOM nodes removed/added, layout-shift (Chromium), long tasks, click->2rAF latency. Chromium also records
CDP metrics (heap, DOM nodes, JS listeners, layout/style counts) and 8 open/close cycles after GC.
Names only what was measured; anything else is left out of the output (reported NOT_MEASURED upstream)."""
import json,sys,time,statistics
from playwright.sync_api import sync_playwright
BASE,OUT,ENG=sys.argv[1].rstrip('/'),sys.argv[2],sys.argv[3]
IDS=sys.argv[4:]
INSTR="""() => { window.__probe={img_rm:0,img_add:0,n_rm:0,n_add:0,shift:0,long:0};
  const roots=[];const walk=r=>{roots.push(r);r.querySelectorAll('*').forEach(e=>{if(e.shadowRoot)walk(e.shadowRoot)})};walk(document);
  const count=(list,k)=>{for(const n of list){if(n.nodeType!==1)continue;window.__probe['n_'+k]+=1+n.getElementsByTagName('*').length;
     window.__probe['img_'+k]+=(n.tagName==='IMG'?1:0)+n.getElementsByTagName('img').length;}};
  window.__mo?.forEach(m=>m.disconnect());window.__mo=roots.map(r=>{const m=new MutationObserver(ms=>{for(const x of ms){count(x.removedNodes,'rm');count(x.addedNodes,'add')}});m.observe(r,{childList:true,subtree:true});return m});
  try{new PerformanceObserver(l=>{for(const e of l.getEntries())if(!e.hadRecentInput||true)window.__probe.shift+=e.value}).observe({type:'layout-shift',buffered:false})}catch{}
  try{new PerformanceObserver(l=>{window.__probe.long+=l.getEntries().length}).observe({type:'longtask',buffered:false})}catch{}
  return roots.length }"""
CLICK="""async (i) => { const roots=[];const walk=r=>{roots.push(r);r.querySelectorAll('*').forEach(e=>{if(e.shadowRoot)walk(e.shadowRoot)})};walk(document);
  const skip=/(hint|reset|close|back|cover|sound|sfx|تلميح|إعادة|رجوع|خروج)/i;
  const scope=location.pathname.includes('regenesis')?[document.querySelector('#runtime')].filter(Boolean):roots.slice(1);
  const bs=scope.flatMap(r=>[...r.querySelectorAll('button:not([disabled]),[role=button]')]).filter(b=>{const r=b.getBoundingClientRect();return r.width>0&&r.height>0&&!skip.test((b.dataset.testid||'')+(b.id||'')+(b.getAttribute('aria-label')||'')+b.textContent.slice(0,20))&&!b.closest('nav,header,.topbar,.tabbar')});
  if(!bs.length)return null; const b=bs[(i*7)%bs.length]; const p=window.__probe; const s={...p};
  const t0=performance.now(); b.click(); await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
  const dt=performance.now()-t0; const q=window.__probe;
  return {ms:dt,img_rm:q.img_rm-s.img_rm,img_add:q.img_add-s.img_add,n_rm:q.n_rm-s.n_rm,n_add:q.n_add-s.n_add,shift:q.shift-s.shift,long:q.long-s.long,buttons:bs.length} }"""
READY="""() => { const roots=[];const walk=r=>{roots.push(r);r.querySelectorAll('*').forEach(e=>{if(e.shadowRoot)walk(e.shadowRoot)})};walk(document);
  const inner=roots.slice(1).flatMap(r=>[...r.querySelectorAll('button:not([disabled])')]).length;
  const rt=document.querySelector('#runtime');return location.pathname.includes('regenesis')?(rt?rt.querySelectorAll('button:not([disabled])').length:0):inner }"""
def cdp_metrics(cdp):
    cdp.send('HeapProfiler.collectGarbage');m={x['name']:x['value'] for x in cdp.send('Performance.getMetrics')['metrics']}
    return {k:m.get(k) for k in ['JSHeapUsedSize','Nodes','JSEventListeners','LayoutCount','RecalcStyleCount','LayoutDuration','RecalcStyleDuration','ScriptDuration','TaskDuration','Documents','Frames']}
def url(sid):
    return f'{BASE}/ATHRAN/regenesis/index.html#station/{sid}' if sid.startswith('ml10_') else f'{BASE}/03_APPLICATION/index.html#puzzle/{sid}'
def home(sid):
    return f'{BASE}/ATHRAN/regenesis/index.html' if sid.startswith('ml10_') else f'{BASE}/03_APPLICATION/index.html#library'
res={'base':BASE,'engine':ENG,'when':time.strftime('%Y-%m-%dT%H:%M:%SZ',time.gmtime()),'rows':[]}
with sync_playwright() as p:
    br=getattr(p,ENG).launch()
    for sid in IDS:
        ctx=br.new_context(viewport={'width':390,'height':844},device_scale_factor=3 if ENG=='webkit' else 2)
        pg=ctx.new_page();errs=[];fails=[]
        pg.on('pageerror',lambda e:errs.append(str(e)[:120]));pg.on('response',lambda r:fails.append(r.url) if r.status>=400 else None)
        cdp=ctx.new_cdp_session(pg) if ENG=='chromium' else None
        if cdp:cdp.send('Performance.enable')
        pg.goto(home(sid));pg.wait_for_timeout(700)
        t0=time.time();pg.goto(url(sid))
        while pg.evaluate(READY)==0 and time.time()-t0<12:pg.wait_for_timeout(50)
        load=round((time.time()-t0)*1000);pg.wait_for_timeout(600)
        row={'id':sid,'load_ms_to_interactive':load}
        if cdp:row['cdp_after_load']=cdp_metrics(cdp)
        pg.evaluate(INSTR);clicks=[]
        for i in range(12):
            try:r=pg.evaluate(CLICK,i)
            except Exception as e:r={'error':str(e)[:80]}
            if r is None:break
            clicks.append(r);pg.wait_for_timeout(60)
        ok=[c for c in clicks if 'ms' in c]
        if ok:
            row['clicks']=len(ok);row['img_recreated_per_click']=round(statistics.mean(c['img_add'] for c in ok),2)
            row['img_removed_per_click']=round(statistics.mean(c['img_rm'] for c in ok),2)
            row['nodes_churn_per_click']=round(statistics.mean(c['n_add']+c['n_rm'] for c in ok),1)
            row['click_to_2raf_ms_median']=round(statistics.median(c['ms'] for c in ok),1);row['click_to_2raf_ms_max']=round(max(c['ms'] for c in ok),1)
            row['layout_shift_sum']=round(sum(c['shift'] for c in ok),4);row['long_tasks']=sum(c['long'] for c in ok)
        if cdp:
            row['cdp_after_clicks']=cdp_metrics(cdp)
            cyc=[]
            for k in range(8):
                pg.goto(home(sid));pg.wait_for_timeout(250);pg.goto(url(sid));t1=time.time()
                while pg.evaluate(READY)==0 and time.time()-t1<8:pg.wait_for_timeout(50)
                pg.wait_for_timeout(250)
                if k in(0,7):pg.goto(home(sid));pg.wait_for_timeout(400);cyc.append(cdp_metrics(cdp))
            row['open_close_cycle1_vs_8']={'heap_delta_bytes':cyc[1]['JSHeapUsedSize']-cyc[0]['JSHeapUsedSize'],'nodes_delta':cyc[1]['Nodes']-cyc[0]['Nodes'],'listeners_delta':cyc[1]['JSEventListeners']-cyc[0]['JSEventListeners'],'cycle1':cyc[0],'cycle8':cyc[1]}
        row['page_errors']=errs[:3];row['failed_requests']=fails[:3]
        res['rows'].append(row);print(json.dumps({k:row.get(k) for k in ['id','load_ms_to_interactive','img_recreated_per_click','nodes_churn_per_click','click_to_2raf_ms_median','layout_shift_sum']},ensure_ascii=False),flush=True)
        ctx.close()
    br.close()
json.dump(res,open(OUT,'w'),ensure_ascii=False,indent=1)
