# The core's promises, tried on a copy of the folder: old progress taken over, a look or a game deleted and brought back,
# a game broken in different ways, updates, working without the internet.   python3 check/app.py
import json,os,shutil,subprocess,sys
from playwright.sync_api import sync_playwright
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from serve import serve,pick,whole,ROOT as SRC
W='/tmp/mind-check/site';T='/tmp/mind-check';os.makedirs(T,exist_ok=True)
shutil.rmtree(W,ignore_errors=True);shutil.copytree(SRC,W,ignore=shutil.ignore_patterns('pictures'));json.dump({},open(W+'/check/locks.json','w'))
srv=serve(W);U=srv.url+'index.html'
def build(ok=True):
    r=subprocess.run(['node',W+'/check/build.mjs'],capture_output=True,text=True)
    if (r.returncode==0)!=ok:print('BUILD?',r.stdout)
    return r.stdout
def edit(f,a,b):
    s=open(W+'/'+f).read();assert a in s,(f,a);open(W+'/'+f,'w').write(s.replace(a,b,1))
R=[]
def ok(n,v,x=''):R.append(v);print('نجح' if v else 'فشل',n,x)
with sync_playwright() as p:
    b=p.chromium.launch()
    def ctx(sw='block',**k):return b.new_context(viewport={'width':430,'height':932},device_scale_factor=1,has_touch=True,service_workers=sw,**k)
    c=ctx();pg=c.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    fr=lambda:next((f for f in pg.frames if '/games/' in f.url),None)
    def enter(i):
        pick(pg, i)
        for _ in range(80):
            pg.wait_for_timeout(100)
            if pg.query_selector('#room iframe.on'):return fr()
        raise Exception('not ready '+i)
    def out():pg.evaluate('__app.leave()');pg.wait_for_timeout(450)
    # 1. progress of the older app is taken over
    pg.goto(U);pg.evaluate("""()=>{localStorage.clear();localStorage.setItem('mind-games:v1',JSON.stringify({lv:{mot:9},top:{mot:11},times:{mot:4},pace:{},seen:{mot:1,crane:1},done:{crane:{0:3,1:2,5:3}}}));localStorage.setItem('coast-puzzles:v1',JSON.stringify({set:2,done:{heart:{0:9,1:12}},half:{heart:{s:2,r:{L:[1,2,3,4],w:0,log:[]}}},tips:{heart:['far']},seen:{heart:1}}));localStorage.setItem('classic-brain:v1:library',JSON.stringify({muted:true,theme:'dark'}))}""");before=pg.evaluate("localStorage.getItem('mind-games:v1')");pg.reload();pg.wait_for_timeout(700)
    t=whole(pg);ok('التقدم القديم انتقل',all(x in t for x in('المستوى 11','3 من 30','2 من 15')));ok('المفتاح القديم لم يُمس',before==pg.evaluate("localStorage.getItem('mind-games:v1')"));ok('الثيم القديم انتقل',pg.evaluate("document.documentElement.dataset.t")=='night');ok('الصوت يعمل من أول مرة وعلى الوسط',pg.evaluate("[__app.settings.get('muted'),__app.settings.get('fx')].join()")=='false,0.5')
    f=enter('mot');ok('اللعبة تبدأ من مستواه',f.inner_text('.lv b')=='8',f.inner_text('.lv b'));out()
    f=enter('crane');ok('نجومه في المراحل',f.eval_on_selector_all('em',"e=>e.map(x=>x.textContent).join('|')").startswith('★★★|★★||||★★★'));out()
    f=enter('heart');ok('مرحلته الناقصة',f.eval_on_selector('.cur','e=>e.textContent').endswith('أكمل اللعب'));out()
    # two parts: each game in one of them, each with its own favourites, search that reaches both, and the last one opens again
    ok('اللعبة تملأ الشاشة',(lambda f:(out(),f)[1])(enter('mot').evaluate('[innerWidth,innerHeight].join()'))==f"{pg.evaluate('innerWidth')},{pg.evaluate('innerHeight')}");ids="[...document.querySelectorAll('#list [data-g]')].map(e=>e.dataset.g)";pg.evaluate("localStorage.setItem('app:v1:fav','[\"mot\",\"tide\"]');localStorage.setItem('app:v1:last','[]')");pg.reload();pg.wait_for_function('self.__app');pg.tap('#bar [data-p=mind]');a=pg.evaluate(ids);pg.tap('#bar [data-p=puzzles]');b2=pg.evaluate(ids)
    ok('القسمان: 30 لعبة و20 لغزًا بلا تداخل',len(set(a))==30 and len(set(b2))==20 and not set(a)&set(b2));ok('لكل قسم مفضلته',a.count('mot')==2 and b2.count('tide')==2);ok('العنوان والعدد',pg.inner_text('.top h1')=='الألغاز' and pg.inner_text('.top p')=='20 لغزًا',pg.inner_text('.top p'))
    ok('الشريط: الرئيسية ثم ألعاب العقل ثم الألغاز ثم الإعدادات',pg.evaluate("[...document.querySelectorAll('#bar b')].map(e=>e.textContent).join()")=='الرئيسية,ألعاب العقل,الألغاز,الإعدادات')
    pg.fill('#q','حارس');s=pg.inner_text('#list');ok('البحث يصل للقسم الآخر','في ألعاب العقل' in s and 'حارس الشارع' in s,s.split('\n')[0])
    f=enter('mot');out();pg.reload();pg.wait_for_function('self.__app');ok('الرئيسية تفتح أولًا وفيها أكمل اللعب',pg.inner_text('.next b')=='تتبع القوارب',pg.inner_text('.next b'));pg.evaluate("localStorage.removeItem('app:v1:fav')")
    # 2. a look is deleted
    os.rename(W+'/games/mot/look-classic.js',T+'/keep.js');os.rename(W+'/games/juggle/look-classic.js',T+'/keep2.js');o=build();ok('كاشف البقايا يذكر المحرك المتروك','engines/calm/1' in o);pg.reload();pg.wait_for_timeout(500);f=enter('mot');ok('حذف الكلاسيكي: اختفى زر الاختيار واللعبة تعمل',f.query_selector('.look') is None);f.tap('#go');pg.wait_for_timeout(500);ok('  وفي اللعب بلا زر الرسم',f.query_selector('[data-k=look]') is None and f.evaluate("__game.look")=='modern');out();os.rename(T+'/keep2.js',W+'/games/juggle/look-classic.js')
    os.rename(T+'/keep.js',W+'/games/mot/look-classic.js');build()
    os.rename(W+'/games/mot/look-modern.js',T+'/keep.js');build();pg.reload();pg.wait_for_timeout(500);f=enter('mot');ok('حذف الحديث: تعمل بالكلاسيكي وحده',f.query_selector('.look') is None and f.inner_text('h1')=='تتبع الكرات');out();os.rename(T+'/keep.js',W+'/games/mot/look-modern.js');build()
    pg.reload();pg.wait_for_timeout(500);f=enter('mot');ok('إرجاع الرسم: عاد الاختيار',len(f.query_selector_all('.look button'))==2);out()
    # 3. a game is deleted and comes back with its progress
    shutil.move(W+'/games/crane',T+'/crane');build();pg.reload();pg.wait_for_timeout(500);pg.evaluate("__app.at('mot')");t=pg.inner_text('#home');pg.fill('#q','رافعة');s=pg.inner_text('#list');ok('حذف لعبة: اختفت من الصفحة والبحث','رافعة' not in t and 'لا يوجد' in s);n=pg.evaluate("Object.keys(__app.app.files).filter(f=>f.includes('games/crane/')).length");ok('  ومن قائمة الملفات',n==0)
    shutil.move(T+'/crane',W+'/games/crane');build();pg.reload();pg.wait_for_timeout(500);ok('إرجاع اللعبة: عاد تقدمها','3 من 30' in whole(pg))
    # a game that has left the app for good: what the phone keeps of it harms nothing and is not touched
    old=json.dumps({'v':1,'data':{'lv':9,'top':12,'seen':1},'label':'المستوى 12','at':1});n0=len(errs);pg.evaluate("s=>{localStorage.setItem('app:v1:save:rhythm',s);localStorage.setItem('app:v1:fav','[\"rhythm\",\"mot\"]');localStorage.setItem('app:v1:last','[\"rhythm\",\"mot\"]')}",old);pg.reload();pg.wait_for_function('self.__app')
    ok('تقدم لعبة خرجت من التطبيق: يفتح بلا عطل، ولا تظهر، ولا يُمس تقدمها',len(errs)==n0 and 'إيقاع' not in whole(pg) and pg.evaluate("localStorage.getItem('app:v1:save:rhythm')")==old);pg.evaluate("['fav','last','save:rhythm'].forEach(k=>localStorage.removeItem('app:v1:'+k))")
    # 4. closed room
    edit('games/mot/rules.js','export default {',"const z = () => localStorage.getItem('x');\nexport default {");ok('لعبة تلمس مخزن الجهاز: مرفوضة','يلمس مخزن الجهاز' in build(False));edit('games/mot/rules.js',"const z = () => localStorage.getItem('x');\n",'')
    edit('games/mot/main.js',"import text",  "import other from '../crane/text.js'; import text");ok('لعبة تمد يدها إلى لعبة أخرى: مرفوضة','يخرج من مجلده' in build(False));edit('games/mot/main.js',"import other from '../crane/text.js'; ",'')
    subprocess.run(['node',W+'/check/build.mjs','--lock','games/heart'],capture_output=True);edit('games/heart/text.js','عاد النور','عاد الضوء');ok('تعديل لعبة مقفلة: مرفوض','معتمد ومقفل' in build(False));edit('games/heart/text.js','عاد الضوء','عاد النور');build()
    # 5. broken on purpose, in different ways
    def broken(n,f,a,z,i,play=None):
        edit(f,a,z);build();pg.reload();pg.wait_for_timeout(500);pick(pg, i);pg.wait_for_timeout(1300)
        if play and fr():
            try:play(fr())
            except Exception:pass
        pg.wait_for_timeout(1200);t=pg.inner_text('#card') if pg.is_visible('#veil') else '';home=pg.is_visible('#home') and not pg.is_visible('#room');v=pg.evaluate("__app.faults.all()[0]")or{};ok(n,home and 'توقفت' in t and v.get('id')==i,v.get('text','')[:70])
        if pg.is_visible('#veil'):pg.click('#card [data-a="1"]')
        g=enter('heart');ok('  وبقية الألعاب تعمل',g.query_selector('.list') is not None);out();edit(f,z,a);build()
    broken('خطأ كتابة في ملف','games/crane/rules.js','export default {','export default {{','crane')
    broken('خطأ أثناء الرسم','games/mot/look-modern.js','const { boats: B, phase, small: sc } = W;','const { boats: B, phase, small: sc } = W; if (W.t > .4) W.none.x.y;','mot',lambda f:f.tap('#go'))
    os.rename(W+'/games/crane/sound.js',T+'/keep.js');pg.reload();pg.wait_for_timeout(400);pick(pg, 'crane');pg.wait_for_timeout(1500);ok('ملف لم يصل',pg.is_visible('#veil') and pg.evaluate("__app.faults.all()[0].kind")=='missing',pg.evaluate("__app.faults.all()[0].text"));os.rename(T+'/keep.js',W+'/games/crane/sound.js');pg.click('#card [data-a="1"]')
    t=whole(pg);ok('التقدم سليم بعد الأعطال',all(x in t for x in('المستوى 11','3 من 30','2 من 15')))
    # 6. off switch
    json.dump({'off':{'mot':'نصلح فيها شيئًا.','heart/none':1}},open(W+'/switch.json','w'));pg.reload();pg.wait_for_timeout(500);pick(pg, 'mot');pg.wait_for_timeout(300);ok('زر الإيقاف من بعيد','نصلح' in pg.inner_text('#card') and not pg.is_visible('#room'));json.dump({'off':{}},open(W+'/switch.json','w'));c.close()
    # 7. updates and working without the internet
    c=ctx('allow');pg=c.new_page();pg.goto(U);pg.wait_for_timeout(2500);pg.reload();pg.wait_for_timeout(1200);f=enter('mot');pg.wait_for_timeout(1500);out()
    v0=pg.evaluate("__app.app.build");edit('games/mot/text.js',"brief: 'لا تضيّع الكرات","brief: 'تابع الكرات");edit('games/mot/card.json','"ver": "2.0.0"','"ver": "2.0.1"');build();srv.seen.clear();f=enter('mot');pg.wait_for_timeout(300);ok('التحديث لا يدخل أثناء اللعب',pg.evaluate("__app.app.build")==v0);out()
    pg.reload();pg.wait_for_timeout(2500);got=sorted({x.split('?')[0] for x in srv.seen if not x.endswith(('switch.json','sw.js','app.json'))});ok('نزلت الملفات المتغيرة وحدها',got==['/games/mot/card.json','/games/mot/text.js'],str(got));ok('  والنسخة الحالية باقية حتى الفتح القادم',pg.evaluate("__app.app.build")==v0)
    pg.reload();pg.wait_for_timeout(1200);ok('بعد الفتح التالي وصلت النسخة الجديدة',pg.evaluate("__app.app.games.find(g=>g.id=='mot').ver")=='2.0.1')
    v1=pg.evaluate("__app.app.build");edit('games/mot/text.js',"brief: 'تابع الكرات","brief: 'راقب الكرات");build();s=open(W+'/games/mot/text.js').read();open(W+'/games/mot/text.js','w').write(s+'\n// half sent');pg.reload();pg.wait_for_timeout(2000);pg.reload();pg.wait_for_timeout(1500);ok('تحديث وصل ناقصًا: بقيت النسخة السابقة',pg.evaluate("__app.app.build")==v1);open(W+'/games/mot/text.js','w').write(s)
    c.set_offline(True);srv.shutdown();pg.reload();pg.wait_for_timeout(1500);f=enter('mot');f.tap('#go');pg.wait_for_timeout(500);ok('يعمل بلا إنترنت',f.evaluate("!!__game.R"));c.close();b.close()
errs=[e for e in errs if "token '{'" not in e and "'x'" not in e]
print(f'{sum(R)} من {len(R)}',errs or '');sys.exit(0 if all(R) and not errs else 1)
