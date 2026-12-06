"""QA only — decoded image cost vs on-screen size per screen (390x844 CSS px, DPR 3 = iPhone 16 Plus class).
For every <img> in the document and in shadow roots (and CSS background-image on elements), records natural
pixels, rendered CSS box, oversize factor (natural width / (rendered width x 3)) and decoded RGBA bytes
(w x h x 4). Usage: image_fit.py <base> <out.json> ids..."""
import json,sys,time
from playwright.sync_api import sync_playwright
BASE,OUT=sys.argv[1].rstrip('/'),sys.argv[2];IDS=sys.argv[3:]
JS="""async () => { const roots=[];const walk=r=>{roots.push(r);r.querySelectorAll('*').forEach(e=>{if(e.shadowRoot)walk(e.shadowRoot)})};walk(document);
 const out=[];const seen=new Map();
 for(const r of roots){for(const i of r.querySelectorAll('img')){const b=i.getBoundingClientRect();if(!i.currentSrc&&!i.src)continue;
   await i.decode?.().catch(()=>{});out.push({src:(i.currentSrc||i.src).split('/').slice(-3).join('/'),nw:i.naturalWidth,nh:i.naturalHeight,cw:Math.round(b.width),ch:Math.round(b.height),kind:'img'})}
  for(const e of r.querySelectorAll('*')){const bg=getComputedStyle(e).backgroundImage;const m=bg&&bg.match(/url\\("?([^")]+)"?\\)/);if(!m)continue;const b=e.getBoundingClientRect();
   let d=seen.get(m[1]);if(!d){const im=new Image();im.src=m[1];await im.decode().catch(()=>{});d={nw:im.naturalWidth,nh:im.naturalHeight};seen.set(m[1],d)}
   out.push({src:m[1].split('/').slice(-3).join('/'),nw:d.nw,nh:d.nh,cw:Math.round(b.width),ch:Math.round(b.height),kind:'background'})}}
 return out }"""
res=[]
with sync_playwright() as p:
  br=p.chromium.launch();ctx=br.new_context(viewport={'width':390,'height':844},device_scale_factor=3);pg=ctx.new_page()
  for sid in IDS:
    u=f'{BASE}/ATHRAN/regenesis/index.html#station/{sid}' if sid.startswith('ml10_') else (f'{BASE}{sid}' if sid.startswith('/') else f'{BASE}/03_APPLICATION/index.html#puzzle/{sid}')
    pg.goto(u);pg.wait_for_timeout(2200)
    imgs=pg.evaluate(JS);uniq={}
    for i in imgs:
      k=i['src'];u2=uniq.setdefault(k,{**i,'count':0});u2['count']+=1;u2['cw']=max(u2['cw'],i['cw']);u2['ch']=max(u2['ch'],i['ch'])
    rows=[]
    for k,i in uniq.items():
      dec=i['nw']*i['nh']*4;need=max(1,i['cw']*3)
      rows.append({**i,'decoded_bytes':dec,'oversize_x':round(i['nw']/need,2) if i['cw'] else None})
    tot=sum(r['decoded_bytes'] for r in rows)
    res.append({'id':sid,'unique_images':len(rows),'decoded_MB':round(tot/1048576,1),'over_2x':sum(1 for r in rows if (r['oversize_x'] or 0)>2),'images':sorted(rows,key=lambda r:-r['decoded_bytes'])[:12]})
    print(sid,len(rows),round(tot/1048576,1),'MB decoded',res[-1]['over_2x'],'over 2x',flush=True)
  br.close()
json.dump(res,open(OUT,'w'),ensure_ascii=False,indent=1)
