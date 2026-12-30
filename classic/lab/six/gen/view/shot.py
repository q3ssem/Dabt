import sys,base64,io,threading,functools,http.server
import numpy as np,cv2
from PIL import Image
from playwright.sync_api import sync_playwright as P
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a):pass
s=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory='/home/claude/view'));threading.Thread(target=s.serve_forever,daemon=True).start()
def ink(c,n,d):
    c=c.astype(np.float32);rgb=c[...,:3];g=lambda i:cv2.GaussianBlur(i.astype(np.float32),(0,0),.8)
    def ed(i):i=g(i);return np.sqrt(sum(cv2.Sobel(i[...,k],cv2.CV_32F,1,0)**2+cv2.Sobel(i[...,k],cv2.CV_32F,0,1)**2 for k in range(3)))
    e=np.clip(ed(d[...,:3])/170-.12,0,1);f=np.clip(ed(n[...,:3])/260-.2,0,1);m=np.maximum(e*.8,f*.6);m=cv2.GaussianBlur(cv2.dilate(m,np.ones((2,2))),(0,0),.7)[...,None]
    p=cv2.bilateralFilter(rgb.astype('uint8'),7,28,5).astype(np.float32);p=p*.75+cv2.edgePreservingFilter(p.astype('uint8'),flags=1,sigma_s=7,sigma_r=.22).astype(np.float32)*.25
    r=np.random.default_rng(1);w=cv2.GaussianBlur(r.normal(size=rgb.shape[:2]).astype(np.float32),(0,0),14);w=w/w.std()*4+cv2.GaussianBlur(r.normal(size=rgb.shape[:2]).astype(np.float32),(0,0),1)*9
    p=255*(np.clip(p,0,255)/255)**.86;p=p+w[...,None];o=p*(1-m)+np.array([70,40,26])*m;a=np.maximum(c[...,3:],m*255);return np.clip(np.concatenate([o,a],2),0,255).astype('uint8')
with P() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']);g=b.new_page();g.on('console',lambda m:print(m.text[:300]) if m.type in('error',) else None);g.on('pageerror',lambda e:print('ERR',str(e)[:500]))
    for a in sys.argv[1:]:
        n,q=a.split(':',1);g.goto(f'http://127.0.0.1:{s.server_port}/index.html?{q}');g.wait_for_function('self.done',timeout=150000)
        I=[np.array(Image.open(io.BytesIO(base64.b64decode(g.evaluate(k).split(',')[1]))).convert('RGBA')) for k in('color','normal','ids')];Image.fromarray(ink(*I)).save(n+'.png');print(n)
    b.close()
