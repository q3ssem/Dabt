# The player's choices and the files fetched ahead: letters, size, clearness, sound, hand, rest, sunset, and everything kept for the days without a network.
#   python3 check/choices.py
import os,sys,json,urllib.parse
from playwright.sync_api import sync_playwright
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from serve import serve, pick
srv=serve();U=srv.url;R=[]
def ok(n,v,x=''):R.append(bool(v));print('نجح' if v else 'فشل',n,x)
with sync_playwright() as p:
    b=p.chromium.launch(args=['--autoplay-policy=no-user-gesture-required']);errs=[]
    def page(sw='block',**k):
        c=b.new_context(viewport={'width':430,'height':932},has_touch=True,service_workers=sw,timezone_id='Asia/Riyadh',**k);g=c.new_page();g.on('pageerror',lambda e:errs.append(str(e)));return c,g
    c,g=page();g.goto(U);g.wait_for_function('self.__app');g.tap('#bar [data-p=prefs]');g.wait_for_selector('#prefs h1')
    S=lambda k:g.evaluate(f"__app.settings.get('{k}')")
    g.tap('[data-v=\'"readex"\']');g.wait_for_timeout(400);ok('الخط يتغير',S('font')=='readex' and g.evaluate("[...document.fonts].filter(f=>f.family=='T'&&f.status=='loaded'&&f.sizeAdjust=='96%').length")==4)
    ok('الموسيقى مطفأة من أول مرة',S('tune')=='' and not g.query_selector('[data-s=music]'));g.tap('[data-k=tune][data-v=\'"all"\']');g.wait_for_timeout(200)
    for k,v in (('size','3'),('fx','40'),('music','60')):g.evaluate("([k,v])=>{const e=document.querySelector(`[data-s=${k}]`);e.value=v;e.dispatchEvent(new Event('input'));e.dispatchEvent(new Event('change'))}",[k,v]);g.wait_for_timeout(150)
    ok('الحجم والمؤثرات والموسيقى',S('size')==1.25 and S('fx')==.4 and S('music')==.6);ok('الصفحة لا تخرج عن عرض الجوال',g.evaluate('document.documentElement.scrollWidth<=innerWidth'))
    g.wait_for_timeout(900);ok('الموسيقى تعزف',g.evaluate('__app.music.on'));g.tap('[data-k=muted][data-v=true]');g.wait_for_timeout(900);ok('الكتم يوقفها',not g.evaluate('__app.music.on'));g.tap('[data-k=muted][data-v=false]');g.wait_for_timeout(900)
    g.tap('[data-k=tune][data-v=\'"menu"\']');g.wait_for_timeout(900);m1=g.evaluate('__app.music.on');g.evaluate("__app.go('boats')");g.wait_for_selector('#room iframe.on');g.wait_for_timeout(1200);m2=g.evaluate('__app.music.on');g.evaluate('__app.leave()');g.wait_for_timeout(1500);ok('خارج الألعاب: تعزف في القوائم وتسكت داخل اللعبة',m1 and not m2 and g.evaluate('__app.music.on'));g.tap('[data-k=tune][data-v=\'""\']') if g.query_selector('[data-k=tune]') else (g.tap('#bar [data-p=prefs]'),g.wait_for_selector('[data-k=tune]'),g.tap('[data-k=tune][data-v=\'""\']'));g.wait_for_timeout(900);ok('الإطفاء يوقفها',not g.evaluate('__app.music.on'));g.tap('[data-k=tune][data-v=\'"all"\']')
    for k,v in (('clear','true'),('big','true'),('left','true'),('sharp','"mid"'),('rest','20'),('theme','"dark"'),('dim','"black"'),('tone','"copper"'),('tiles','"small"')):g.tap(f"[data-k={k}][data-v='{v}']");g.wait_for_timeout(120)
    g.tap('#bar [data-p=home]');pick(g, 'parking');g.wait_for_selector('#room iframe.on');f=g.frames[-1]
    ok('اللعبة تلبس الإعدادات',f.evaluate("(r=>r.hasAttribute('data-clear')&&r.hasAttribute('data-big')&&r.hasAttribute('data-left')&&getComputedStyle(r).getPropertyValue('--fs').trim())(document.documentElement)")=='1.25' and f.evaluate("door.settings.fx")==.4)
    V="(k=>getComputedStyle(document.documentElement).getPropertyValue(k).trim())";ok('الليل الأسود واللون يصلان إلى اللعبة',f.evaluate(V+"('--bg')") in ('#000','#000000') and f.evaluate(V+"('--sea')")=='#eaa371');ok('الأيقونات الصغيرة محفوظة',g.evaluate('document.documentElement.dataset.tiles')=='small')
    f.evaluate("__game.play(0)");f.wait_for_selector('.tb');ok('اليد اليسرى تقلب الأدوات',f.evaluate("parseFloat(document.querySelector('.tb').style.left)")==355)
    g.evaluate("__app.calm.played=21*60e3;0");f.evaluate("door.result({stage:0,moves:3,secs:9})");g.wait_for_timeout(300);ok('تذكير الراحة بعد نهاية الجولة',g.query_selector('.kind') is not None,g.inner_text('.kind p') if g.query_selector('.kind') else '');g.evaluate('__app.leave()');g.wait_for_timeout(500)
    g.reload();g.wait_for_function('self.__app');ok('الإعدادات تبقى بعد إعادة الفتح',S('left') is True and S('size')==1.25);g.tap('#bar [data-p=prefs]');g.wait_for_selector('#first');g.tap('#first');g.wait_for_timeout(200);a=(S('size'),S('font'),S('left'));g.tap('#card [data-a="1"]');g.wait_for_timeout(200);ok('الإعدادات الأصلية، والتراجع عنها',a==(1,'',False) and S('left') is True and S('size')==1.25);c.close()
    # sunset: Riyadh, 23 December 2026: 5:11 in the evening, 6:33 in the morning, give or take a few minutes
    c,g=page();g.goto(U);v=g.evaluate("async()=>{const {sun}=await import(new URL('core/sun.js',location.href));return [sun(new Date(2026,11,23,16,30)),sun(new Date(2026,11,23,18,0)),sun(new Date(2026,5,21,12,0))]}");ok('الغروب في الرياض',abs(v[0]['set']-(17*60+11))<=4 and abs(v[0]['rise']-(6*60+33))<=4 and not v[0]['night'] and v[1]['night'] and abs(v[2]['set']-(18*60+44))<=4,str(v[0]))
    # the tune: every world is heard, nothing is cut, nothing is louder than it should be
    m=g.evaluate("""async()=>{const {player}=await import(new URL('core/music.js',location.href)),o={};for(const w of ['home','street','port','coast','city','house','shop','light']){let s=7;const dice=()=>(s=s*16807%2147483647)/2147483647,c=new OfflineAudioContext(2,44100*24,44100),p=player(c,c.destination,dice);p.world(w);p.from(0);p.fill(23);const a=(await c.startRendering()).getChannelData(0);let top=0,q=0,n=0;const sec=[];for(let i=0;i<a.length;i++){top=Math.max(top,Math.abs(a[i]));q+=a[i]*a[i];if(++n===44100){sec.push(Math.sqrt(q/n));q=n=0}}o[w]=[+top.toFixed(2),+Math.max(...sec).toFixed(3),+Math.min(...sec.slice(2,22)).toFixed(4)]}return o}""")
    ok('الموسيقى: لا قص ولا صمت طويل',all(.1<t<1.2 and q>.0008 for t,l,q in m.values()),json.dumps(m));c.close()
    # files fetched ahead, then everything, then no network
    c,g=page('allow');g.goto(U);g.evaluate("localStorage.setItem('app:v1:fav','[\"tide\"]')");g.reload();g.wait_for_function('self.__app');g.wait_for_timeout(9000);srv.seen.clear();pick(g, 'tide');g.wait_for_selector('#room iframe.on');ok('المفضلة تفتح بلا أي طلب من الشبكة',not [x for x in srv.seen if '/games/tide' in x],str(srv.seen[:3]))
    g.evaluate('__app.leave()');g.wait_for_timeout(500);g.tap('#bar [data-p=prefs]');g.wait_for_selector('#go');t=g.inner_text('#go');g.tap('#go');g.wait_for_function("document.querySelector('#all')&&!document.querySelector('#go')",timeout=120000);ok('نزّل كل الألعاب',"كل الألعاب محفوظة" in g.inner_text('#all'),t)
    c.set_offline(True);srv.shutdown();g.reload();g.wait_for_function('self.__app');bad=[]
    for i in ('gears','wind','xword','ropes'):
        pick(g, i)
        try:g.wait_for_selector('#room iframe.on',timeout=6000)
        except Exception:bad.append(i)
        g.evaluate('__app.leave()');g.wait_for_timeout(500)
    ok('ألعاب لم تُفتح قط تعمل بلا إنترنت',not bad,str(bad));c.close();b.close()
errs=[e for e in errs if 'decoding' not in e];print(f'{sum(R)} من {len(R)}',errs or '');sys.exit(0 if all(R) and not errs else 1)
