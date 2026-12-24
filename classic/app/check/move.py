# Progress travels from one phone to another: it adds up, nothing gets smaller, and a wrong text changes nothing.
import json,os,sys;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from serve import serve;from playwright.sync_api import sync_playwright
srv=serve();bad=[]
def ok(n,v,x=''):print('نجح' if v else 'فشل',n,'' if v else x);v or bad.append(n)
D=lambda v,d:{'v':v,'data':d,'label':'','at':1}
with sync_playwright() as p:
    b=p.chromium.launch()
    def phone(saves,fav):
        c=b.new_context(viewport={'width':430,'height':932},has_touch=True,is_mobile=True,permissions=['clipboard-read','clipboard-write']);g=c.new_page();g.on('pageerror',lambda e:bad.append(str(e)[:200]) or print('ERR',e));g.goto(srv.url);g.wait_for_function('self.__app')
        g.evaluate("([s,f])=>{for(const k in s)localStorage.setItem('app:v1:save:'+k,JSON.stringify(s[k]));localStorage.setItem('app:v1:fav',JSON.stringify(f))}",[saves,fav]);g.reload();g.wait_for_function('self.__app');return g
    def opened(g):g.tap('#bar [data-p=prefs]');g.wait_for_selector('#copy');g.tap('#copy');g.wait_for_selector('#ex')
    S=lambda g,k:g.evaluate("k=>JSON.parse(localStorage.getItem('app:v1:save:'+k))",k)
    A=phone({'boats':D(1,{'done':{'0':20,'1':9,'4':31}}),'heart':D(1,{'done':{'0':5}}),'mot':D(1,{'lv':6,'top':7}),'radar':D(1,{'lv':2,'top':2})},['boats','mot'])
    opened(A);A.tap('#ex');A.wait_for_selector('#out');T=A.input_value('#out');A.tap('#cp');A.wait_for_timeout(200);ok('يُنسخ النص',A.inner_text('#cp')=='نُسخ' and A.evaluate('navigator.clipboard.readText()')==T)
    B=phone({'boats':D(1,{'done':{'0':17,'2':12},'half':{'3':[1]}}),'radar':D(1,{'lv':5,'top':5})},['radar'])
    opened(B);B.tap('#im');B.wait_for_selector('#in');ok('لا إضافة قبل اللصق',B.is_disabled('[data-a="0"]'))
    for t in ('كلام','{"kind":"x"}','{"kind":"mind-games-progress","games":[]}',T[:-9]):B.fill('#in',t);ok('نص خاطئ لا يُقبل',B.is_disabled('[data-a="0"]') and 'ليس نص تقدم' in B.inner_text('#er'))
    B.fill('#in',T);ok('يقرأ النص','4 ألعاب' in B.inner_text('#er'),B.inner_text('#er'));B.screenshot(path='/tmp/mv1.png');B.tap('[data-a="0"]');B.wait_for_timeout(300);B.screenshot(path='/tmp/mv2.png')
    ok('المراحل تُجمع والأفضل هنا يبقى',S(B,'boats')['data']['done']=={'0':17,'1':9,'2':12,'4':31} and S(B,'boats')['data']['half']=={'3':[1]},S(B,'boats'));ok('المستوى الأعلى يبقى',S(B,'radar')['data']['top']==5 and S(B,'mot')['data']['top']==7);ok('لعبة لم تكن هنا تصل',S(B,'heart')['data']['done']=={'0':5})
    ok('المفضلة تُجمع',sorted(B.evaluate("JSON.parse(localStorage['app:v1:fav'])"))==['boats','mot','radar']);B.tap('[data-a="0"]');B.wait_for_timeout(500);B.wait_for_function('self.__app');ok('يظهر في القوائم',B.evaluate("__app.vault.get(__app.games.find(g=>g.id==='boats')).label")=='4 من 12')
    for i in ('boats','heart','mot'):B.evaluate('i=>__app.go(i)',i);B.wait_for_selector('#room iframe.on');B.wait_for_timeout(500);ok('تفتح بعد النقل '+i,B.evaluate('!!__app.inside()'));B.evaluate('__app.leave()');B.wait_for_timeout(500)
    n=B.evaluate("JSON.stringify(localStorage['app:v1:save:boats'])");opened(B);B.tap('#im');B.fill('#in',T);B.tap('[data-a="0"]');B.wait_for_timeout(200);ok('مرة ثانية لا تغيّر شيئًا','كامل' in B.inner_text('#card') and B.evaluate("JSON.stringify(localStorage['app:v1:save:boats'])")==n)
    C=phone({'boats':D(1,{'done':{'0':17}})},[]);opened(C);C.tap('#im');C.fill('#in',T);C.tap('[data-a="0"]');C.wait_for_timeout(200);C.tap('[data-a="1"]');C.wait_for_timeout(500);C.wait_for_function('self.__app');ok('التراجع يعيد كل شيء',S(C,'boats')['data']=={'done':{'0':17}} and S(C,'heart') is None)
    X=json.dumps({'kind':'mind-games-progress','games':{'mot':D(1,{'top':'<img src=x onerror=alert(1)>','lv':3}),'../x':D(1,{'a':1}),'__proto__':D(1,{'a':1}),'boats':{'v':1,'data':[1]},'nogame':D(1,{'done':{}})},'fav':['<b>','nogame']})
    opened(C);C.tap('#im');C.fill('#in',X);C.tap('[data-a="0"]');C.wait_for_timeout(200);ok('نص مدسوس لا يدخل',S(C,'mot') is None and C.evaluate("localStorage['app:v1:fav']")=='[]' and S(C,'boats')['data']=={'done':{'0':17}},C.inner_text('#card'))
    C.tap('[data-a="0"]');C.wait_for_timeout(500);C.wait_for_function('self.__app');open('/tmp/p.txt','w').write(T);opened(C);C.tap('#im');C.set_input_files('#ff','/tmp/p.txt');C.wait_for_timeout(300);ok('يقرأ الملف',not C.is_disabled('[data-a="0"]'))
    A.tap('[data-a="0"]');A.tap('#copy');A.wait_for_timeout(300);A.screenshot(path='/tmp/mv0.png')
print('مرفوض' if bad else 'نجح النقل',bad or '');sys.exit(1 if bad else 0)
