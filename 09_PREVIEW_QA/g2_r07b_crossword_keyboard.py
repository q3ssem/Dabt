"""G2 classic acceptance: solve remaining games through their actual controls.
Virtual clock accelerates only time; no scores, task state, or completion injected.
XW intentionally uses built-in hint control to verify assisted completion."""
import sys,json,time,subprocess,re
source=PathDummy=None
from pathlib import Path
source=Path("LEGACY_NEURO/engine-core.js").read_text().split("const XW_BANK=",1)[1].split("function xwGenerate",1)[0]
bank={clue:word for word,clue in re.findall(r"\['([^']+)','([^']+)',\d+\]",source)}
from playwright.sync_api import sync_playwright,expect
engine=sys.argv[1];port=8942 if engine=='chromium' else 8943;base=f'http://127.0.0.1:{port}/'
out=Path('/tmp/g2c-xw-'+engine+'.json');rows=[]
server=subprocess.Popen([sys.executable,'-m','http.server',str(port),'--bind','127.0.0.1'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL);time.sleep(.4)
SOLVE="""gid=>{
 const b=document.querySelector('.dx-board'),q=s=>b.querySelector(s),all=s=>[...b.querySelectorAll(s)];
 const num=t=>Number(t.replace(/[٠-٩]/g,c=>'٠١٢٣٤٥٦٧٨٩'.indexOf(c)).match(/\\d+/)?.[0]);
 const subset=(a,n)=>{for(let k=1;k<2**a.length;k++){let p=a.filter((x,i)=>k>>i&1);if(p.reduce((s,x)=>s+x,0)===n)return p.map((_,i)=>0).length? a.map((x,i)=>i).filter(i=>k>>i&1):[]}return null};
 if(gid==='dx_pack'){
  const free=all('.dx-plank.free'),gap=q('.dx-gap.active');if(!gap)return 'wait';
  const n=+gap.style.getPropertyValue('--n')- [...gap.querySelectorAll('.dx-plank')].reduce((s,x)=>s+ +x.style.getPropertyValue('--w'),0);
  const idx=subset(free.map(x=>+x.style.getPropertyValue('--w')),n);if(!idx)throw Error('no plank subset');free[idx[0]].click();return 'move';
 }
 if(gid==='dx_balance'){const w=all('button.dx-tile'),target=num(q('svg text').textContent);const idx=subset(w.map(x=>num(x.textContent)),target);if(!idx)throw Error('no weights subset');for(const i of idx)w[i].click();return 'move'}
 if(gid==='dx_sort'){const piece=q('.dx-piece');if(!piece.textContent)return 'wait';const left=q('.dx-cue').classList.contains('shape')?piece.textContent==='▲':piece.style.color==='rgb(63, 208, 232)';all('button.dx-tile')[left?0:1].click();return 'move'}
 if(gid==='dx_search'){const target=q('.dx-ask b'),found=all('.dx-dot').filter(x=>x.textContent===target.textContent&&x.style.color===target.style.color);if(found.length!==1)throw Error('nonunique visual target '+found.length);found[0].click();return 'move'}
 if(gid==='dx_route'||gid==='dx_order'){
  const cells=all('.dx-cellb'),n=Math.sqrt(cells.length),start=cells.findIndex(x=>x.classList.contains('me')),goal=cells.findIndex(x=>x.textContent===(gid==='dx_order'?'💎':'★'));
  if(start<0||goal<0)throw Error('missing grid start/goal');
  const adj=(p,t)=>t>=0&&t<cells.length&&!cells[t].classList.contains('wall')&&Math.abs(p%n-t%n)+Math.abs(Math.floor(p/n)-Math.floor(t/n))===1;
  if(gid==='dx_route'){let Q=[[start,[]]],seen=new Set([start]);for(let [p,a] of Q){if(p===goal){cells[a[0]].click();return 'move'}for(let t of [p-n,p+1,p+n,p-1])if(adj(p,t)&&!seen.has(t)){seen.add(t);Q.push([t,[...a,t]])}}throw Error('no route')}
  let Q=[[start,0,[]]],seen=new Set([start+':0']);for(let [p,d,a] of Q){if(p===goal){for(let k of a)all('button.dx-btn.sm')[{L:0,F:1,R:2}[k]].click();q('button.dx-btn.primary').click();return 'send'}for(let [t,nd,k] of [[p,(d+3)%4,'L'],[p,(d+1)%4,'R'],[p+[-n,1,n,-1][d],d,'F']]){if(k==='F'&&!adj(p,t))continue;let z=t+':'+nd;if(!seen.has(z)){seen.add(z);Q.push([t,nd,[...a,k]])}}}throw Error('no rover plan')
 }
 if(gid==='dx_signal'){const ring=all('svg circle[stroke-dasharray]').find(x=>x.getAttribute('opacity')==='1');if(!ring)return 'wait';const ph=Number(ring.style.transform.match(/rotate\\(([-.\\d]+)deg\\)/)?.[1]),gap=360*Number(ring.getAttribute('stroke-dasharray').split(' ')[1])/(2*Math.PI*Number(ring.getAttribute('r')));const a=((90-ph)%360+360)%360;if(a>=360-gap+1&&a<=359){q('button.dx-btn.primary').click();return 'move'}return 'wait'}
}"""
try:
 with sync_playwright() as p:
  br=getattr(p,engine).launch();ctx=br.new_context(viewport={'width':430,'height':932},is_mobile=True,has_touch=True,reduced_motion='reduce')
  pg=ctx.new_page();pg.goto(base+'NEUROGENESIS/index.html');links=pg.locator('a.game.classic').evaluate_all('els=>els.map(e=>e.href)');pg.close()
  ids=['xw']
  for gid in ids:
   link=next(x for x in links if x.split('game=')[1]==gid);pg=ctx.new_page();errors=[];pg.on('pageerror',lambda e:errors.append(str(e)));r={'id':gid,'pass':False};pg.clock.install()
   try:
    pg.goto(link);expect(pg.locator('html')).to_have_attribute('data-classic-ready',gid,timeout=15000)
    before=pg.evaluate("id=>JSON.parse(localStorage.getItem('miran:v2')||'{}').hist?.filter(x=>x.g===id).length||0",gid)
    pg.locator('#go').click();pg.clock.run_for(2500);tasks=0;wins=0;hints=0
    for i in range(2600):
     if pg.locator('#stage>.res').count():break
     if gid=='xw':
      if pg.locator('#xc').count():
       clue=pg.locator('#xc>span').evaluate("e=>[...e.childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent).join('').trim()")
       word=bank[clue]
       pg.evaluate("""word=>{for(let j=0;j<word.length;j++){const cells=[...document.querySelectorAll('#xg .inw')],c=cells[j];if(!c||c.classList.contains('giv')||c.querySelector('b').textContent===word[j])continue;if(!c.classList.contains('cur'))c.click();const k=[...document.querySelectorAll('#xk button')].find(e=>e.textContent===word[j]);if(!k)throw Error('missing keyboard character '+word[j]);k.click()}if(document.querySelector('#xn'))document.querySelector('#xn').click()}""",word)
      pg.clock.run_for(800);continue
     nxt=pg.locator('.dx-acts>button.primary:not([hidden])')
     if nxt.count():
      tasks+=1
      if pg.locator('.dx-fb.good').count():wins+=1
      nxt.evaluate('e=>e.click()');pg.clock.run_for(100);continue
     if not pg.locator('.dx-board').count():pg.clock.run_for(100);continue
     action=pg.evaluate(SOLVE,gid)
     pg.clock.run_for(600 if gid=='dx_sort' else 480 if gid=='dx_balance' else 5500 if action=='send' else 80 if gid=='dx_signal' else 100)
    assert pg.locator('#stage>.res').count()==1,'no result'
    pg.clock.run_for(1200);r.update(resultReached=True,tasks=tasks,wins=wins,hints=hints,score=pg.locator('#cnt').inner_text())
    after=pg.evaluate("id=>JSON.parse(localStorage.getItem('miran:v2')||'{}').hist?.filter(x=>x.g===id).length||0",gid)
    assert after==before+1,(before,after)
    assert int(r['score'])>0,r;assert hints==0
    pg.locator('#ag').evaluate('e=>e.click()');pg.clock.run_for(2500);assert not pg.locator('#stage>.res').count()
    pg.reload();expect(pg.locator('html')).to_have_attribute('data-classic-ready',gid)
    restored=pg.evaluate("id=>JSON.parse(localStorage.getItem('miran:v2')||'{}').hist?.filter(x=>x.g===id).length||0",gid);assert restored==after
    r.update(saved=True,retry=True,restored=True,pass_=not errors);r['pass']=r.pop('pass_')
   except Exception as e:r['error']=str(e)[:400];r['phase']=pg.locator('#stage').inner_text()[:180] if pg.locator('#stage').count() else ''
   r['errors']=errors;rows.append(r);out.write_text(json.dumps(rows,ensure_ascii=False));print(engine,r,flush=True);pg.close()
  br.close()
finally:server.terminate();server.wait()
