#!/usr/bin/env python3
import argparse, asyncio, csv, json, re, subprocess, threading
from collections import Counter
from functools import partial
from html.parser import HTMLParser
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urljoin
from playwright.async_api import async_playwright
OUT=Path(__file__).parent
BASE='82e28dbd805b702e33f9c51de3be9a5ac612cd2e'
HELD={'P05','P06','P57','P73','P75','P76','P77','NG21','NG23'}
FAMILIES={
 'slide':('P02 P09 P24 P26 P39 P43 P44 P47','check axis/obstacles/end cell, no invalid commit, tap vs drag, canceled input, no overlap, undo/reopen'),
 'carry':('P08 P70','check cargo/shore/boat continuity on rapid touch, no duplicate records on animation replay, reduced motion'),
 'route':('P03 P16 P21 P22 P27 P30 P32 P35 P37 P38 P41 P59 P63 P69 P71','check polyline/cell geometry, interpolation, invalid/repeated input, cancel cleanup, no phantom commit; static routes should not acquire new physics'),
 'manipulate':('P04 P11 P13 P14 P17 P25 P29 P36 P42 P49 P51 P54 P55 P56 P58 P64 P65 P67 P68 P72','check target hit area, incremental rotation/press/drag as existing, invalid and undo outcomes unchanged, cancel and reduced motion'),
 'audio':('P40 P46 P53 P60 P61 P74','verify activation/stop/state/reset without changing sound, cue meaning or synchronized timing'),
}
def family(k):
 if not k.startswith('P'):
  return 'brain_preserve_timing','check setup/finish feedback only; timed stimulus, RNG and scoring unchanged; touch entry not round completion'
 for f,(ids,test) in FAMILIES.items():
  if k in ids.split():return f,test
 return 'discrete_logic','check one activation per gesture, focus/touch feedback and stable labels, no artificial momentum or change to discrete outcomes'
class Catalog(HTMLParser):
 def __init__(self):super().__init__();self.routes={}
 def handle_starttag(self,t,p):
  d=dict(p); k=d.get('data-game') or d.get('data-classic')
  if t=='a' and k and d.get('href'):
   self.routes[k]=urljoin('/NEUROGENESIS/index.html',d['href'])
class QuietServer(ThreadingHTTPServer):
 def handle_error(self,*args):
  if not isinstance(__import__('sys').exc_info()[1], (BrokenPipeError,ConnectionResetError)):
   super().handle_error(*args)
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*_):pass
def data():
 rows=list(csv.DictReader((OUT/'register.csv').open(encoding='utf-8-sig')))
 assert len(rows)==133 and len({row['id'] for row in rows})==133
 return rows
G_PZ="""id=>{const r=document.querySelector('.puzzle-runtime'),s=r?.shadowRoot, g=document.querySelector('.cr-stage-gate');return location.hash.includes(id) && ((r?.getClientRects().length&&r?.dataset.uxe===id&&(s?.children.length>1||r.children.length>0))||Boolean(g?.getClientRects().length&&g.querySelector('button')))}"""
async def main(args):
 rows=data()
 if args.matrix_only:
  matrix(rows, {})
  return
 root=Path(args.repo).resolve()
 sha=subprocess.check_output(['git','-C',str(root),'rev-parse','HEAD'],text=True).strip()
 if not args.candidate and sha!=BASE:raise ValueError(f'not exact baseline: {sha}')
 cat=Catalog();cat.feed((root/'NEUROGENESIS/index.html').read_text())
 s=QuietServer(('127.0.0.1',0),partial(Quiet,directory=str(root)))
 threading.Thread(target=s.serve_forever,daemon=True).start()
 base=f'http://127.0.0.1:{s.server_port}'
 async with async_playwright() as p:
  b=await p.chromium.launch(executable_path=args.chromium,args=['--no-sandbox'])
  sem=asyncio.Semaphore(args.jobs)
  async def one(item,width,height):
   k=item['id'];g=item['runtime'] if k.startswith('P') else k
   if k in HELD:return {'id':k,'viewport':[width,height],'entry':'NOT_OPENED_SCOPE'}
   async with sem:
    row={'id':k,'runtime':g,'viewport':[width,height],'entry':'NOT_PROVEN'}
    c=await b.new_context(viewport={'width':width,'height':height},device_scale_factor=2,is_mobile=True,has_touch=True,service_workers='block')
    page=await c.new_page();js=[];failed=[]
    page.on('pageerror',lambda e:js.append(str(e)[:180]))
    page.on('response',lambda r:failed.append([r.status,r.url[len(base):]]) if r.status>=400 and r.url.startswith(base) and not '/favicon.ico' in r.url else None)
    try:
     if k.startswith('P'):
      url=f'/03_APPLICATION/index.html#puzzle/{g}';gate=G_PZ
     else:
      url=cat.routes[k]
      gate="id=>{const r=document.querySelector('#round');return r?.dataset.game===id && !!r.querySelector('button') && !!r.getClientRects().length}" if k.startswith('NG') else "id=>document.documentElement.dataset.classicReady===id&&!!document.querySelector('#capsule:not([hidden])')"
     row['route']=url
     resp=await page.goto(base+url,wait_until='domcontentloaded',timeout=18000);row['http']=resp.status if resp else None
     await page.wait_for_function(gate,arg=g,timeout=10000)
     if k.startswith('P'):
      gate=page.locator('.cr-stage-gate button:not([disabled])')
      if await gate.count() and await gate.first.is_visible():
       await gate.first.tap(timeout=4500)
       await page.wait_for_function("id=>{const r=document.querySelector('.puzzle-runtime');return r?.getClientRects().length&&r?.dataset.uxe===id&&(r.shadowRoot?.children.length>1||r.children.length>0)}",arg=g,timeout=9000)
       row['stage_entered_via_touch']=True
     row['layout']=await page.evaluate('()=>({viewport:innerWidth,scroll:document.documentElement.scrollWidth})')
     row['entry']='ENTRY_WITH_ERROR' if js or failed or not row.get('http',0)<400 else 'ENTRY_ONLY'
    except Exception as e:row['reason']=str(e).splitlines()[0][:200]
    row.update(js=js,failed=failed)
    await c.close();return row
  tasks=[one(x,w,h) for x in rows if not args.ids or x['id'] in args.ids for w,h in [(430,932),(375,667)][:args.sizes]]
  evidence=await asyncio.gather(*tasks);await b.close()
 label=args.label or ('candidate' if args.candidate else 'baseline')
 (OUT/(label+'-entry.json')).write_text(json.dumps({'commit':sha,'scope':'Chromium emulation; entry only, no complete rounds/gameplay/offline/production proof','results':evidence},ensure_ascii=False,indent=2))
 print(Counter(x['entry'] for x in evidence),flush=True)
 if not args.label:matrix(rows,{(x['id'],x['viewport'][0]):x for x in evidence})
def matrix(rows, observed):
 path=OUT/'MOTION_ACCEPTANCE_133.csv'
 with path.open('w',encoding='utf-8-sig',newline='') as f:
  wr=csv.writer(f);wr.writerow(['id','runtime_id','title','motion_family','required_acceptance','baseline_or_candidate_entry_430','baseline_or_candidate_entry_375','required_motion_disposition'])
  for r in rows:
   k=r['id'];f,checks=family(k)
   wr.writerow([k,k if not k.startswith('P') else r['runtime'],r['title'],f,checks,*[observed.get((k,w),{}).get('entry','NOT_OPENED_SCOPE' if k in HELD else 'NOT_RUN') for w in (430,375)],'PROTECTED_OR_REVIEW_HOLD' if k in HELD else 'TIMING_PRESERVED_BY_SCOPE; GAMEPLAY_DIFF_UNVERIFIED' if not k.startswith('P') else 'GAMEPLAY_MOTION_NOT_TESTED_BY_ENTRY'])
if __name__=='__main__':
 p=argparse.ArgumentParser();p.add_argument('repo',nargs='?');p.add_argument('--chromium');p.add_argument('--jobs',type=int,default=5);p.add_argument('--sizes',type=int,choices=[1,2],default=2);p.add_argument('--candidate',action='store_true');p.add_argument('--matrix-only',action='store_true');p.add_argument('--label');p.add_argument('--ids',nargs='*');asyncio.run(main(p.parse_args()))
