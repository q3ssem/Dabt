"""Real browser library pagination, capacity display, import scope and selection."""
import json,os,subprocess
from pathlib import Path
from playwright.sync_api import sync_playwright
from qa_mqtt_brokers import LocalBrokers,setup_native_context,wait_js
root=Path(__file__).resolve().parents[1]
seed=json.loads(subprocess.check_output(['node','-e',"const D=require('./shared/core.js'),B=require('./shared/personal-bank.js');const a=Array.from({length:1000},(_,i)=>({id:B.uid(),k:'mc',tf:true,t:'سؤال '+String(i).padStart(4,'0'),a:0,s:20,studio:{folder:i<500?'أ':'ب'}}));const s=B.secureSnapshot({name:'QA',questions:a,folders:[],drafts:[]},D);console.log(JSON.stringify({...s,owner:null,revision:0,base:[],secureRevision:0,secureDigest:''}))"],cwd=root))
engine=os.environ.get('QA_ENGINE','chromium')
broker=LocalBrokers()
with sync_playwright() as p:
    b=getattr(p,engine).launch()
    ctx=b.new_context(viewport={'width':390,'height':844},has_touch=True)
    setup_native_context(ctx,root,{'majlis:personal-bank:v1':seed},broker)
    pg=ctx.new_page();errors=[];pg.on('pageerror',lambda e:errors.append(str(e)))
    pg.goto('http://127.0.0.1:8765/remote/remote.html');pg.locator('#offline-personal-bank').click()
    assert pg.locator('[data-pb-id]').count()==30
    assert '1000 / 1000' in pg.locator('#pb-capacity').inner_text()
    assert pg.locator('#pb-capacity progress').get_attribute('value')=='100'
    pg.locator('#pb-select-mode').click();first=pg.locator('[data-pb-id]').first;first.check();first_id=first.get_attribute('data-pb-id')
    pg.locator('#pb-page-next').click();assert pg.locator('[data-pb-id]').count()==30
    assert pg.locator('[data-pb-id]').first.get_attribute('data-pb-id')!=first_id
    pg.locator('[data-pb-id]').first.check();assert '2' in pg.locator('#pb-select-mode').inner_text()
    pg.locator('#pb-page-prev').click();assert pg.locator('[data-pb-id]').first.is_checked()
    pg.locator('#pb-search').fill('0999');pg.locator('#pb-search').dispatch_event('change')
    assert pg.locator('[data-pb-id]').count()==1 and pg.locator('#pb-page-next').count()==0
    assert pg.evaluate("JSON.parse(localStorage.getItem('majlis:personal-bank:v1')).questions.length")==1000
    assert pg.evaluate("""()=>{const raw={questions:Array.from({length:121},(_,i)=>({id:'q'+i,k:'mc',tf:true,t:'سؤال '+i,a:0,s:20}))};let failed=false;try{UI.importQuestions(raw)}catch(e){failed=true}return failed&&UI.importQuestions(raw,MajlisPersonalBank.maxQuestions).questions.length===121}""")
    assert not errors,errors
    print(json.dumps({'passed':True,'engine':engine,'questions':1000,'pageSize':30,'crossPageSelection':True,'searchResetsPage':True,'gameImportLimitPreserved':True,'libraryImportExtended':True,'pageErrors':errors}))
    b.close()
