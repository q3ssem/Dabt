"""Looks at games on webkit and chromium: three moments by day, one by night, and the icon, side by side in one picture. Also prints page errors.
   python3 check/look.py driver,palace [900,3200,7000] [out folder]"""
import sys,json,os,urllib.parse;R=os.path.normpath(os.path.dirname(os.path.abspath(__file__))+'/..');sys.path.insert(0,R+'/check');O=sys.argv[3] if len(sys.argv)>3 else '/tmp'
from serve import serve;from playwright.sync_api import sync_playwright;from PIL import Image
T=f'{O}/_{os.getpid()}.png'
games=sys.argv[1].split(',');times=[int(x) for x in (sys.argv[2] if len(sys.argv)>2 else '900,3200,7000').split(',')]
srv=serve(R)
with sync_playwright() as p:
  for eng in('webkit','chromium'):
    b=getattr(p,eng).launch()
    for G in games:
      sh=json.load(open(f'{R}/games/{G}/shots.json')) if eng=='webkit' else None
      W=Image.new('RGB',(5*434,932),'white');i=0;er=[]
      for th,ms in [('light',t) for t in times]+[('dark',times[1])]:
        c=b.new_context(viewport={'width':430,'height':932},device_scale_factor=2,color_scheme=th);g=c.new_page();g.on('pageerror',lambda x:er.append(str(x)[:300]));g.on('console',lambda m:er.append(m.text[:200]) if m.type=='error' else 0)
        q='open='+urllib.parse.quote('{"play":1}')+'&save='+urllib.parse.quote('{"lv":14,"seen":1,"stage":13}');g.goto(f'{srv.url}games/{G}/index.html?hand&seed=11&look=modern&{q}')
        for _ in range(120):
          g.wait_for_timeout(80)
          if g.evaluate('!!self.__game'):break
        g.evaluate(f'door.step({ms})');g.wait_for_timeout(200);g.screenshot(path=T);W.paste(Image.open(T).convert('RGB').resize((430,932)),(i*434,0));i+=1;c.close()
      for k,n in enumerate(('icon','icon-n')):
        j=Image.open(f'{R}/games/{G}/{n}.webp').convert('RGBA');W.paste(j,(4*434,k*330),j)
      if eng=='webkit':W.save(f'{O}/look_{G}.png')
      print(eng,G,er[:3],flush=True)
    b.close()
