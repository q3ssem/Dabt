# A phone goes from one version to the next, from inside the app: what is said, what is fetched, what stays.
#   python3 check/update.py <packed new copy> [folder of the version that is live now]
import hashlib, json, os, shutil, sys, tempfile
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from serve import serve
from playwright.sync_api import sync_playwright
NEW = os.path.abspath(sys.argv[1]); OLD = sys.argv[2] if len(sys.argv) > 2 else None; W = tempfile.mkdtemp() + '/app'; R = []; SHOT = os.environ.get('SHOTS')
def ok(n, v, more=''): R.append(bool(v)); print(('نجح  ' if v else 'رسب  ') + n, more if not v else '')
def place(d):
    for f in os.listdir(W) if os.path.exists(W) else []: p = f'{W}/{f}'; shutil.rmtree(p) if os.path.isdir(p) else os.remove(p)
    shutil.copytree(d, W, dirs_exist_ok=True)
def list_(): return json.load(open(W + '/app.json'))
def newer(ver, line, f='games/mot/main.js'):   # a small change in one game and in the core, as a later version would have it
    a = list_(); open(f'{W}/{f}', 'a').write(f'\n// {ver}\n'); c = 'core/style.css'; open(f'{W}/{c}', 'a').write(f'/* {ver} */\n')
    for i, p in enumerate(a['files']):
        if p in (f, c, 'games/mot/main.js'): b = open(f'{W}/{p}', 'rb').read(); a['files'][p] = hashlib.sha256(b).hexdigest()[:12]; a['sizes'][i] = len(b)
    a['ver'] = ver; a['news'] = [{'ver': ver, 'lines': [line]}] + a['news']; a['build'] = hashlib.sha256(json.dumps(a['files']).encode()).hexdigest()[:12]; json.dump(a, open(W + '/app.json', 'w'), ensure_ascii=False)
place(OLD or NEW); srv = serve(W)
with sync_playwright() as p:
    b = p.chromium.launch(); c = b.new_context(viewport={'width': 430, 'height': 932}, device_scale_factor=2, has_touch=True, service_workers='allow'); g = c.new_page(); er = []; g.on('pageerror', lambda e: er.append(str(e)))
    shot = lambda n: SHOT and g.screenshot(path=f'{SHOT}/{n}.png')
    def play():
        g.evaluate("__app.go('mot')"); g.wait_for_selector('#room iframe.on'); g.wait_for_timeout(1500); g.evaluate('__app.leave()'); g.wait_for_timeout(600)
    def page(): g.click('#bar [data-p=prefs]'); g.wait_for_selector('#upd p'); g.evaluate("document.querySelector('#upd').scrollIntoView({block:'center'})")
    g.goto(srv.url); g.wait_for_function('self.__app'); g.wait_for_timeout(3000); g.reload(); g.wait_for_function('self.__app'); g.wait_for_timeout(1500); play()
    g.evaluate("localStorage.setItem('app:v1:g:mot', JSON.stringify({v:1,data:{lv:7,top:7,seen:1},label:'المستوى 7'}))")
    if OLD:
        v0 = g.evaluate('__app.app.ver'); place(NEW); g.reload(); g.wait_for_function('self.__app'); ok('النسخة السابقة تعمل حتى يكتمل التنزيل', g.evaluate('__app.app.ver') == v0); g.wait_for_timeout(9000); g.reload(); g.wait_for_function('self.__app'); g.wait_for_timeout(2500)
        ok('من نسخة الموقع إلى الجديدة عند الفتح التالي', g.evaluate('__app.app.ver') == list_()['ver'], g.evaluate('__app.app.ver')); g.reload(); g.wait_for_function('self.__app'); g.wait_for_timeout(1500)
    page(); shot('u1'); ok('تعرض رقم النسخة', list_()['ver'] in g.inner_text('#upd')); g.click('#up'); g.wait_for_function("document.querySelector('#upd').innerText.includes('الأحدث')"); ok('تقول إنها الأحدث', True)
    newer('9.9.1', 'سطر جديد للفحص'); g.click('#up'); g.wait_for_function("document.querySelector('#upd').innerText.includes('9.9.1')"); shot('u2'); t = g.inner_text('#upd'); ok('تعرض الجديد وحجمه', 'سطر جديد للفحص' in t and 'ك.ب' in t, t)
    srv.seen.clear(); g.click('#up'); g.wait_for_function("self.__app?.app.ver === '9.9.1'", timeout=20000); g.wait_for_timeout(1200); got = sorted({x.split('?')[0] for x in srv.seen if not x.endswith(('switch.json', 'sw.js', 'app.json'))}); ok('نزل ما تغيّر وحده، وفتح بالنسخة الجديدة', got == ['/core/style.css', '/games/mot/main.js'], str(got))
    ok('التقدم باقٍ', g.evaluate("localStorage.getItem('app:v1:g:mot')||''").find('"lv":7') > 0); left = g.evaluate("caches.open('mind:files').then(c=>c.keys()).then(k=>k.length)"); live = set(list_()['files'].values()); ok('لا ملفات قديمة على الجهاز', all(k.split('/')[-1] in live for k in g.evaluate("caches.open('mind:files').then(c=>c.keys()).then(k=>k.map(x=>x.url))")), left)
    play(); newer('9.9.2', 'تحديث وصل ناقصًا'); open(W + '/games/mot/main.js', 'a').write('// half'); page(); g.click('#up'); g.wait_for_function("document.querySelector('#upd').innerText.includes('9.9.2')"); g.click('#up'); g.wait_for_function("document.querySelector('#upd').innerText.includes('انقطع')", timeout=40000); shot('u3'); g.reload(); g.wait_for_function('self.__app'); ok('تحديث ناقص: النسخة السابقة باقية', g.evaluate('__app.app.ver') == '9.9.1'); play()
    g.evaluate('__app.ahead.all(()=>{})'); g.wait_for_timeout(500); newer('9.9.3', 'لعبة لم تُفتح قط', 'games/caravan/art/r_road.webp'); g.reload(); g.wait_for_function('self.__app'); g.wait_for_timeout(6000); g.reload(); g.wait_for_function('self.__app'); g.wait_for_timeout(1500); s = g.evaluate('__app.ahead.state()'); ok('بعد التحميل الكامل: التحديث يُبقي كل الألعاب محفوظة', g.evaluate('__app.app.ver') == '9.9.3' and s['games'] == s['of'], str(s))
    c.set_offline(True); srv.shutdown(); g.reload(); g.wait_for_function('self.__app'); page(); g.click('#up'); g.wait_for_function("document.querySelector('#upd').innerText.includes('تعذّر')", timeout=20000); ok('بلا إنترنت: تقول ذلك وتبقى تعمل', True); play(); b.close()
print(f'{sum(R)} من {len(R)}', er or ''); sys.exit(0 if all(R) and not er else 1)
