import os,functools,http.server,threading,json
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[1]
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(http.server.SimpleHTTPRequestHandler,directory=str(root)))
threading.Thread(target=server.serve_forever,daemon=True).start()
try:
 with sync_playwright() as p:
  b=getattr(p,os.environ.get('QA_ENGINE','chromium')).launch()
  c=b.new_context(viewport={'width':390,'height':844});pg=c.new_page()
  pg.goto(f'http://127.0.0.1:{server.server_port}/remote/remote.html')
  result=pg.evaluate("""async()=>{const B=MajlisPersonalBank,D=Dabt,M=MajlisBankStorageV3,K='majlis:personal-bank:v1';let old=B.create(localStorage,D);old.name('قديم');old.put({id:B.uid(),t:'سؤال قديم',k:'mc',tf:true,a:0,s:20});let backup=localStorage.getItem(K);let a=await M.create(localStorage,D,B),stale=await M.create(localStorage,D,B);if(a.get().questions.length!==1)throw Error('migration');const image='data:image/jpeg;base64,'+'A'.repeat(120000);for(let i=0;i<17;i++)await a.put({id:B.uid(),t:'صورة '+i,k:'mc',tf:true,a:0,s:20,img:image});if(JSON.stringify(a.get().questions).length<=1800000)throw Error('not expanded');let conflict=false;try{await stale.name('stale')}catch(e){conflict=true}if(!conflict)throw Error('CAS');a.close();stale.close();let reopened=await M.create(localStorage,D,B);if(reopened.get().questions.length!==18||reopened.get().questions[17].img!==image)throw Error('reload');if(localStorage.getItem(K)!==backup)throw Error('backup changed');reopened.close();let d=await new Promise((res,rej)=>{let r=indexedDB.open('majlis-bank-media-v3',1);r.onsuccess=()=>res(r.result);r.onerror=rej});let n=await new Promise((res,rej)=>{let r=d.transaction('media').objectStore('media').count();r.onsuccess=()=>res(r.result);r.onerror=rej});d.close();if(n!==1)throw Error('dedup '+n);return {questions:18,media:n,legacyPreserved:true,cas:true,aboveOldLimit:true}}""")
  assert result['questions']==18 and result['media']==1
  print(json.dumps(result));b.close()
finally:server.shutdown();server.server_close()
