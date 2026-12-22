"""2.9.0: الترقّب قبل الكشف، بطاقات الرهان، إخفاء المتصدرين، والتتويج المتدرج — تلفزيون وثلاثة جوالات."""
import json,os,subprocess
from pathlib import Path
from playwright.sync_api import sync_playwright
from qa_mqtt_brokers import LocalBrokers,BROKERS,setup_native_context
root=Path(__file__).resolve().parents[1]
seed=json.loads(subprocess.check_output(['node','-e',"""const D=require('./shared/core.js');const d=D.initial();d.room='123456';d.config=D.config({sound:false,music:'off',shuffle:false,motion:'full'});d.bank.questions=[1,2,3].map(i=>D.question({id:'q'+i,t:'سؤال '+i,o:['أ','ب','ج','د'],a:0,s:30}));console.log(JSON.stringify(d))"""],cwd=root))
seed['config']['brokers']=BROKERS;broker=LocalBrokers();errors=[];S='DabtTV.snapshot().session'
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=os.environ.get('DABT_CHROMIUM_PATH') or None)
    def page(sd,**k):
        c=b.new_context(bypass_csp=True,**k);setup_native_context(c,root,sd,broker);g=c.new_page();g.on('pageerror',lambda e:errors.append(str(e)));return g
    tv=page({'dabt:v2':seed},viewport={'width':1280,'height':720});tv.goto('http://127.0.0.1:8765/?tv=1');tv.locator('#kahoot').click();phones=[]
    for i,n in enumerate(['أحمد','نورة','بدر','سارة']):
        g=page({'dabt:remote:v2':{'id':f'mom{i}','code':'123456','av':i,'name':n,'brokers':BROKERS}},viewport={'width':390,'height':844},is_mobile=True,has_touch=True)
        g.goto('http://127.0.0.1:8765/?remote=1');g.wait_for_function("DabtRemote.pairingStatus()==='approved'");g.locator('#nav [data-tab=quiz]').click();g.locator('#join').click();g.locator('#player-ready').wait_for();phones.append(g)
    for g in phones:g.locator('#player-ready').click()
    tv.wait_for_function("!document.querySelector('#start').disabled");tv.locator('#start').click();tv.locator('#confirm-yes').click()
    def phase(name,q):tv.wait_for_function(f"{S}.phase==='{name}'&&{S}.qIndex==={q}",timeout=40000,polling=50)
    # كل قياس من لقطة واحدة داخل الصفحة، حتى لا يتغير الوقت بين القراءة والتحقق
    PH="""()=>{const v=document.querySelector('.verdict');return v?{t:v.innerText,right:document.querySelectorAll('.answer.right').length,score:document.querySelector('.stat-grid b').innerText}:null}"""
    for q in range(3):
        if q==2:
            phase('wager',2);assert tv.locator('.wager-card').count()==4
            phones[0].locator('[data-bet="300"],[data-bet]').last.click()
            tv.wait_for_function("document.querySelector('[data-bettor=mom0]').classList.contains('in')")
            assert tv.locator('.wager-card.in').count()==1
            card=tv.locator('[data-bettor=mom0]').inner_text();amount=str(tv.evaluate(S+'.bets.mom0'));score=str(tv.evaluate(S+".players.find(p=>p.id==='mom0').score"))
            assert card.split()==['أحمد',score,'✓','راهن'],(card,amount)
            assert 'bets' not in json.dumps(phones[1].evaluate('DabtRemote.snapshot()')),'bet amounts leaked before reveal'
            for g in phones[1:]:g.locator('[data-bet="0"]').click()
        phase('question',q);before=phones[0].locator('.stat-grid b').first.inner_text()
        for i,g in enumerate(phones):g.locator(f'[data-answer="{0 if i<2 else i}"]').click()
        phones[0].wait_for_function("()=>!!document.querySelector('.verdict.wait')",timeout=5000,polling=30)
        veil=phones[0].evaluate(PH);assert veil['right']==0 and veil['score']==before,veil
        assert tv.evaluate("document.querySelector('#main').classList.contains('veiled')&&getComputedStyle(document.querySelector('.after-veil')).visibility==='hidden'")
        phones[0].wait_for_function("()=>!!document.querySelector('.verdict.good')",timeout=6000,polling=30)
        done=phones[0].evaluate(PH);assert done['right']==1 and int(done['score'])>int(before),done
        tv.wait_for_function("!document.querySelector('#main').classList.contains('veiled')",timeout=3000)
        assert tv.locator('.hits').is_visible() and (tv.locator('.bet-result.won').count()==1 if q==2 else 'الأسرع' in tv.locator('.hits').inner_text())
        if q==2:assert phones[0].locator('.stat-grid b').nth(1).inner_text()=='؟'
        phase('board',q);assert tv.locator('.rank-row.secret').count()==(3 if q==2 else 0)
    top=tv.evaluate("DabtCore.ranking(DabtTV.snapshot().session.players)[0].name" if tv.evaluate("typeof DabtCore!=='undefined'") else S+".players.slice().sort((a,b)=>b.score-a.score)[0].name")
    assert top not in tv.locator('#board').inner_text()
    phase('final',2);tv.wait_for_timeout(300)
    assert tv.evaluate("document.querySelector('#main').classList.contains('ceremony')&&getComputedStyle(document.querySelector('.p1')).opacity==='0'"),'winner shown immediately'
    phones[0].wait_for_function("document.querySelector('#content').innerText.includes('التتويج الآن')",timeout=4000);assert phones[0].locator('.rank-list').count()==0
    tv.wait_for_function("getComputedStyle(document.querySelector('.p1')).opacity==='1'",timeout=8000);assert top in tv.locator('.p1').inner_text()
    phones[0].locator('.rank-list').wait_for(timeout=9000);tv.wait_for_function("!document.querySelector('.confetti')",timeout=12000)
    # الرجوع للشاشة لاحقًا لا يعيد التتويج
    tv.locator('#review-final').click();tv.keyboard.press('Escape');tv.wait_for_timeout(300);assert not tv.evaluate("document.querySelector('#main').classList.contains('ceremony')")
    assert tv.evaluate("(()=>{const m=document.querySelector('#main');return m.scrollHeight-m.clientHeight})()")<=2
    broker.assert_clean();assert not errors,errors
    print(json.dumps({'passed':True,'veil':True,'phoneNeverAhead':True,'betAmountsSecret':True,'topThreeHidden':True,'ceremonyOnce':True}));b.close()
