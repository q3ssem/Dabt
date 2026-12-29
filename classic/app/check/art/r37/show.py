# صورة للمالك: الثابت، والقطع، ومعًا
import json,subprocess;from PIL import Image,ImageDraw,ImageFont,features
D='/home/claude/r37/';A='/home/claude/dabt/classic/app/games/rift/parts/meet/art/';B=json.load(open(D+'boxes.json'))
J=json.loads(subprocess.run(['node','-e',f"Promise.all([import('{A}home.mjs'),import('{A}mix.mjs')]).then(([a,b])=>console.log(JSON.stringify([a.default,b.default])))"],capture_output=True,text=True).stdout);I=[Image.open(A+'home.webp').convert('RGBA'),Image.open(A+'mix.webp').convert('RGBA')]
def pieces(k,W=890,H=1335):
    im=Image.new('RGB',(W,H),'#f3e6cb');z=W/430
    for id,n,a,b,c,e,free,mix,fl in B[k]:
        if not free:continue
        x,y,w,h=(J[1][n] if mix else J[0][n]['b']);t=I[1 if mix else 0].crop((x,y,x+w,y+h)).resize((round((c-a)*z),round((e-b)*z)),Image.LANCZOS)
        if fl:t=t.transpose(Image.FLIP_LEFT_RIGHT)
        im.paste(t,(round(a*z),round(b*z)),t)
    return im
if __name__=='__main__':
    import base64,io
    u=lambda im:'data:image/jpeg;base64,'+base64.b64encode((lambda o:(im.convert('RGB').save(o,'JPEG',quality=88),o.getvalue())[1])(io.BytesIO())).decode()
    T='/home/claude/dabt/classic/app/engines/type/1/tajawal-700.woff2';f=base64.b64encode(open(T,'rb').read()).decode();R=''
    for k,t in(('Lw','غرفة العمل، بيت ليان'),('Fk','المطبخ، بيت فادي')):
        R+=f'<h2>{t}</h2><div class="r">'+''.join(f'<figure><img src="{u(i)}"><figcaption>{c}</figcaption></figure>' for i,c in((Image.open(f'{D}b_{k}.png'),'<b class="g">الثابت</b> مرسوم مع الخلفية، تلمسه فيتكلم'),(pieces(k),'<b class="o">القطع</b> منفصلة، تمشي حولها وبعضها يُدفع'),(Image.open(f'{D}g_{k}.png'),'<b>معًا</b> داخل اللعبة')))+'</div>'
    open(D+'show.html','w').write(f'<meta charset=utf-8><style>@font-face{{font-family:T;src:url(data:font/woff2;base64,{f})}}body{{margin:0;padding:26px;width:1200px;box-sizing:border-box;background:#efe4ca;font:700 23px/1.4 T;color:#3a2416;direction:rtl}}h2{{margin:6px 0 10px;font-size:32px}}.r{{display:flex;gap:18px;margin-bottom:22px}}figure{{margin:0;flex:1}}img{{width:100%;display:block;border-radius:8px}}figcaption{{padding-top:8px}}.g{{color:#1f7a4a}}.o{{color:#b8560c}}</style>{R}')
    from playwright.sync_api import sync_playwright
    with sync_playwright() as p:
        b=p.chromium.launch();g=b.new_page(viewport={'width':1200,'height':900});g.goto(f'file://{D}show.html');g.wait_for_timeout(700);g.screenshot(path=D+'room_layers.png',full_page=True);b.close()
