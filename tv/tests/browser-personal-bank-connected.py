"""Chromium acceptance; local HTTP resources and simulated MQTT only."""
import json, os, subprocess, mimetypes, traceback
from pathlib import Path
from urllib.parse import urlparse, unquote
from playwright.sync_api import sync_playwright
from qa_mqtt_brokers import LocalBrokers, BROKERS
root=Path(__file__).resolve().parent.parent
out=root/'tests/results/2.4.6-family'; out.mkdir(parents=True,exist_ok=True)
peers=[]; errors=[]; layouts=[]; stage='startup'
def encode(topic,raw):
    t=topic.encode(); body=len(t).to_bytes(2,'big')+t+raw; n=len(body); buf=[]
    while True:
        d=n%128; n//=128; buf.append(d|(128 if n else 0))
        if not n: break
    return bytes([0x30,*buf])+body
def route_ws(ws):
    peer={'ws':ws,'subs':set(),'open':True,'broker':ws.url}; peers.append(peer)
    ws.on_close(lambda *_:peer.update(open=False))
    def msg(a):
        if not isinstance(a,bytes): return
        i=1; n=0; mul=1
        while True:
            b=a[i]; i+=1; n+=(b&127)*mul; mul*=128
            if not b&128:break
        body=a[i:i+n]; typ=a[0]>>4
        if typ==1:ws.send(bytes([0x20,2,0,0]))
        elif typ==8:
            l=int.from_bytes(body[2:4],'big'); peer['subs'].add(body[4:4+l].decode()); ws.send(bytes([0x90,3,body[0],body[1],0]))
        elif typ==12:ws.send(bytes([0xd0,0]))
        elif typ==3:
            l=int.from_bytes(body[:2],'big'); t=body[2:2+l].decode(); raw=body[2+l:]
            for p in peers:
                if p['open'] and p['broker']==peer['broker'] and t in p['subs']:p['ws'].send(encode(t,raw))
    ws.on_message(msg)
def setup(ctx,seed):
    def route(r):
        u=urlparse(r.request.url)
        if u.scheme in ('blob','data'):return r.continue_()
        if u.netloc!='127.0.0.1:8765':return r.abort()
        f=(root/unquote(u.path).lstrip('/')).resolve()
        if f.is_dir():f=f/'index.html'
        if not f.is_file() or not f.is_relative_to(root):return r.fulfill(status=404,body='missing')
        r.fulfill(path=f,content_type=mimetypes.guess_type(f)[0] or 'application/octet-stream')
    ctx.route('**/*',route); broker.install(ctx)
    ctx.add_init_script('if(!sessionStorage.seeded){for(const [k,v] of Object.entries('+json.dumps(seed,ensure_ascii=True)+'))localStorage.setItem(k,JSON.stringify(v));sessionStorage.seeded=1;}')
def monitor(pg):pg.on('pageerror',lambda e:errors.append(str(e)))
def layout(pg,w,h,name):
    pg.set_viewport_size({'width':w,'height':h});pg.wait_for_timeout(250)
    dims=pg.evaluate("""()=>({pageOverflow:document.documentElement.scrollWidth>innerWidth, mainOverflow:!!document.querySelector('main')&&document.querySelector('main').scrollWidth>document.querySelector('main').clientWidth+2})""")
    layouts.append({'screen':name,'width':w,'height':h,**dims});pg.screenshot(path=out/f'{name}-{w}.png')
    assert not dims['pageOverflow'] and not dims['mainOverflow'],(name,dims)



engine=os.environ.get('QA_ENGINE','chromium')
seed=json.loads(subprocess.check_output(['node','-e',"const D=require('./shared/core.js');const d=D.initial();d.room='123456';d.config=D.config({sound:false,music:'off',shuffle:false,wager:false});d.bank.questions=[D.question({id:'familyq',t:'Best picture question',o:['A','B','C','D'],a:0,s:60,img:'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aB9kAAAAASUVORK5CYII='})];console.log(JSON.stringify(d))"],cwd=root))
seed['config']['brokers']=BROKERS
broker=LocalBrokers()
with sync_playwright() as p:
    b=getattr(p,engine).launch()
    tc=b.new_context(bypass_csp=True,viewport={'width':1280,'height':720});setup(tc,{'dabt:v2':seed});tv=tc.new_page();monitor(tv);tv.goto('http://127.0.0.1:8765/?tv=1');tv.locator('#kahoot').click()
    def phone(pid,pin='',known=True,history=False):
        pc=b.new_context(bypass_csp=True,viewport={'width':390,'height':844},has_touch=True)
        saved={'id':pid,'code':'123456' if known else '','name':pid,'av':1,'brokers':BROKERS}
        if history:saved['mine']=[{'room':'123456','bankId':'pastbank','q':{'id':'pastq','t':'Old authored question','k':'mc','o':['a','b','c','d'],'a':1,'s':20,'authorId':pid,'author':pid},'status':'ok','bankName':'Past competition'}]
        setup(pc,{'dabt:remote:v2':saved});ph=pc.new_page();monitor(ph);ph.goto('http://127.0.0.1:8765/?remote=1')
        if not known:
            ph.locator('#code').fill('123456');ph.locator('#entry-pin').fill(pin);ph.locator('#pair-form button[type=submit]').click()
        return pc,ph
    def online(ph):ph.wait_for_function("window.DabtRemote && DabtRemote.pairingStatus()==='approved' && document.querySelector('#status').dataset.connection==='online'")
    c1,host=phone('family1',history=True);online(host)
    # Actual TV + phone protocol over local MQTT brokers (not a mocked send function).
    host.locator('#nav button[data-tab=questions]').click()
    host.locator('#personal-bank').click()
    for title in ['سؤال خاص أول','سؤال خاص ثان']:
        host.locator('#pb-new').click()
        host.locator('#pb-text').fill(title)
        if title=='سؤال خاص أول':
            for i in range(4):
                host.locator('#pb-o'+str(i)).fill('إجابة '+str(i+1))
            import base64
            raw=base64.b64decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aB9kAAAAASUVORK5CYII=')
            host.locator('#pb-option-image-0').set_input_files({'name':'option.png','mimeType':'image/png','buffer':raw})
            host.wait_for_function("!document.querySelector('#pb-save').disabled")
            assert host.locator('#pb-option-preview-0 img').count()==1,(host.locator('#pb-status').inner_text(),errors)
            host.wait_for_function("document.querySelector('#pb-option-preview-0 img').naturalWidth>0")
        else:
            host.locator('#pb-type').select_option('tf')
        host.locator('#pb-save').click()
    assert host.locator('[data-pb-id]').count()==2
    host.locator('#pb-select-mode').click()
    host.locator('[data-pb-id]').first.check()
    host.on('dialog',lambda d:d.accept())
    host.locator('#pb-send').click()
    tv.wait_for_function("DabtTV.snapshot().bank.questions.length===2")
    host.wait_for_function("document.querySelector('#pb-status')?.textContent.includes('وصل 1 من 1')")
    qs=tv.evaluate('DabtTV.snapshot().bank.questions')
    assert sum(q['t']=='سؤال خاص أول' for q in qs)==1,qs
    assert all(q['t']!='سؤال خاص ثان' for q in qs)
    assert all('studio' not in q for q in qs)
    assert next(q for q in qs if q['t']=='سؤال خاص أول')['oi'][0].startswith('data:image/jpeg;base64,')
    assert next(q for q in qs if q['t']=='سؤال خاص أول')['oi'][0]==host.evaluate("JSON.parse(localStorage.getItem('majlis:personal-bank:v1')).questions.find(q=>q.t==='سؤال خاص أول').oi[0]")
    assert host.locator('[data-pb-id]').count()==2
    host.locator('#pb-send-all').click()
    host.wait_for_function("document.querySelector('#pb-status')?.textContent.includes('وصل 2 من 2')")
    tv.wait_for_function("DabtTV.snapshot().bank.questions.length===3")
    qs=tv.evaluate('DabtTV.snapshot().bank.questions')
    assert sum(q['t']=='سؤال خاص أول' for q in qs)==1
    assert sum(q['t']=='سؤال خاص ثان' for q in qs)==1
    # Send a single named folder, never the entire personal library.
    host.locator('#pb-folder-new').click()
    host.locator('#pb-folder-name').fill('مسابقة العلوم')
    host.locator('#pb-folder-confirm').click()
    host.locator('#pb-new').click()
    host.locator('#pb-type').select_option('tf')
    host.locator('#pb-text').fill('هل الشمس نجم؟')
    host.locator('#pb-save').click()
    assert host.locator('[data-pb-id]').count()==1
    assert host.locator('#pb-send-all').inner_text()=='إرسال المجلد'
    host.locator('#pb-send-all').click()
    host.wait_for_function("document.querySelector('#pb-status')?.textContent.includes('وصل 1 من 1')")
    tv.wait_for_function("DabtTV.snapshot().bank.questions.length===4")
    assert all('studio' not in q for q in tv.evaluate('DabtTV.snapshot().bank.questions'))
    assert host.evaluate("JSON.parse(localStorage.getItem('majlis:personal-bank:v1')).questions.length")==3
    broker.assert_clean();assert not errors,errors
    print(json.dumps({'selectedDelivered':1,'allDelivered':2,'duplicatePrevented':True,'privateMetadataExcluded':True,'localBankPreserved':True,'engine':engine}));b.close()
