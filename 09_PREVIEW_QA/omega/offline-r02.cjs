// Run from a complete app root with a static localhost server. No real player profile.
const {chromium,webkit}=require('playwright-core'),assert=require('node:assert/strict'),fs=require('node:fs');
(async()=>{
 const server=process.argv[2],engine=process.argv[3]||'chromium',pw={chromium,webkit}[engine];
 assert(/^http:\/\/127\.0\.0\.1:\d+$/.test(server));
 const bin=process.env.SERVERLESS_CHROME?require('@sparticuz/chromium'):null;
 const options=bin?{executablePath:await bin.executablePath(),args:bin.args.filter(x=>!x.includes('single-process')&&!x.includes('disable-web-security'))}:{};
 const dir=fs.mkdtempSync('/tmp/omega-'),errors=[],app=server+'/03_APPLICATION/index.html';
 let ctx;
 async function start(offline){
 ctx=await pw.launchPersistentContext(dir,{...options,offline,viewport:{width:390,height:844},hasTouch:true,deviceScaleFactor:3});
 const page=await ctx.newPage();page.on('pageerror',e=>{errors.push(e.message);console.log('ERROR',e.message)});
 await page.goto(app,{waitUntil:'domcontentloaded'});await page.locator('[data-portal=journey]').waitFor();
 try{await page.waitForFunction(()=>!!navigator.serviceWorker.controller,null,{timeout:90000});}
 catch(error){
  // Report actual install errors from the synthetic QA profile, not user saves.
  const diagnostics=await page.evaluate(async()=>{
   const registrations=(await navigator.serviceWorker.getRegistrations()).map(r=>({scope:r.scope,installing:r.installing?.state,waiting:r.waiting?.state,active:r.active?.state}));
   const cachesInfo=[];
   for(const name of await caches.keys()){
    if(!name.startsWith('mindlab6-sw-scope:'))continue;
    const cache=await caches.open(name);
    const keys=await cache.keys(),record={name,count:keys.length};
    for(const key of keys){
     if(key.url.endsWith('/storage-install-error')){
      try{record.installError=await (await cache.match(key)).json()}catch{}
     }
    }
    cachesInfo.push(record);
   }
   return {registrations,caches:cachesInfo,controlled:!!navigator.serviceWorker.controller};
  }).catch(e=>({error:String(e)}));
  console.log('WORKER_START_TIMEOUT',JSON.stringify(diagnostics));throw error;
 }
 return page
 }
 const message=(p,group,type)=>p.evaluate(({group,type})=>new Promise((resolve,reject)=>{
 const c=new MessageChannel(),timer=setTimeout(()=>reject(Error('worker timeout')),120000);
 c.port1.onmessage=e=>{clearTimeout(timer);c.port1.close();resolve(e.data)};
 navigator.serviceWorker.controller.postMessage({type,group,mode:'fast'},[c.port2])
 }),{group,type});
 async function diagnostics(p,label){
  const info=await message(p,'library','storage-diagnostics');
  console.log('STORAGE_DIAGNOSTICS',label,JSON.stringify({worker:info.worker,client:info.client,complete:info.complete,status:info.status,groups:info.groups?.map(({group,status,reason,readyFiles,totalFiles})=>({group,status,reason,readyFiles,totalFiles}))}));
  return info;
 }
 try{
 let p=await start(false);console.log('Browser ready',engine);
 const probe=await p.evaluate(async()=>{const c=await caches.open('omega-qa-probe');await c.put('/omega-qa-probe',new Response('ok'));const n=(await c.keys()).length;await caches.delete('omega-qa-probe');return n});
 assert.equal(probe,1,'BROWSER_CACHE_STORAGE_BROKEN: Cache.put did not store in this persistent profile (Playwright WebKit 2203 defect)');
 const boot=await diagnostics(p,'before-download');
 assert.equal(boot.complete,true,'generation completion marker');
 assert.equal(boot.groups?.length,4,'four storage inventory groups');
 assert(boot.groups.every(x=>x.status==='ok'),'all storage inventories readable before download');
 for(const [width,height] of [[375,667],[430,932],[390,844]]){
 await p.setViewportSize({width,height});await p.waitForTimeout(350);
 const dims=await p.evaluate(()=>[document.documentElement.scrollWidth,document.documentElement.scrollHeight]);console.log('home',width,height,dims);assert(dims[0]<=width+1&&dims[1]<=height+1)
 }
 if(process.env.OMEGA_FOCUS){
 const count=await p.evaluate(async()=>{
 const reg=await (await fetch('/04_PUZZLES/PACKAGE_MANIFESTS.json')).json();
 const selected=reg.packages.filter(x=>['pz_untangle','pz_stroke','pz_pipe'].includes(x.id));
 if(selected.length!==3)throw Error('missing package');
 const list=[...new Set(['NEUROGENESIS/index.html',...selected.flatMap(x=>[...x.code,...x.assets]).map(x=>x.path)])];
 for(let i=0;i<list.length;i+=6)await Promise.all(list.slice(i,i+6).map(async path=>{const r=await fetch('/'+path);if(!r.ok)throw Error(path);await r.arrayBuffer()}));
 return list.length
 });console.log('Targeted worker cache warmup',count);await p.waitForTimeout(800)
 }else for(const group of ['brain','library']){
 for(let n=0;n<300;n++){
 let s=await message(p,group,'library-offline-batch');if(s.status==='busy'){await p.waitForTimeout(200);continue}
 if(s.status!=='ok')throw Error(JSON.stringify(s).slice(0,700));
 if(n%15===0||s.complete)console.log(group,s.readyFiles,s.totalFiles);
 if(s.complete)break
 }
 assert((await message(p,group,'library-offline-status')).complete)
 }
 await p.evaluate(()=>localStorage.setItem('omega.qa.reopen','ok'));await ctx.close();
 // R04.0: WebKit's offline emulation fails the navigation inside the browser before the service worker can
 // answer ("WebKit encountered an internal error"), so on WebKit the reopen uses a real network loss: the
 // static server is stopped (OMEGA_SERVER_PID) and the page is opened with emulation off. Chromium keeps
 // the emulated offline profile. Either way the worker must serve every byte from Cache Storage.
 const realOffline=engine==='webkit'&&process.env.OMEGA_SERVER_PID;
 if(realOffline){process.kill(Number(process.env.OMEGA_SERVER_PID),'SIGTERM');await new Promise(r=>setTimeout(r,800));
  const u=new URL(server);const open=await new Promise(r=>{const c=require('node:net').connect(Number(u.port),u.hostname,()=>{c.destroy();r(true)});c.on('error',()=>r(false))});assert.equal(open,false,'server still reachable')}
 else if(engine==='webkit')throw Error('WebKit offline reopen needs OMEGA_SERVER_PID (real network loss)');
 p=await start(!realOffline);assert.equal(await p.evaluate(()=>localStorage.getItem('omega.qa.reopen')),'ok');
 const reopened=await diagnostics(p,'after-reopen');
 assert.equal(reopened.complete,true,'generation completion marker after offline restart');
 assert.equal(reopened.groups?.length,4,'four storage inventory groups after reopen');
 assert(reopened.groups.every(x=>x.status==='ok'),'all storage inventories readable after reopen');
 if(!process.env.OMEGA_FOCUS)for(const group of ['brain','library'])assert((await message(p,group,'library-offline-status')).complete);
 console.log('Persistent profile reopened offline');
 for(const id of ['pz_untangle','pz_stroke','pz_pipe']){
 await p.evaluate(id=>location.hash='#puzzle/'+id,id);await p.locator('.cr-stage-tile:enabled,.runtime-mount:not(.cr-preparing) .puzzle-runtime,.cr-open-recovery').first().waitFor();
 const tile=p.locator('.cr-stage-tile:enabled').first();if(await tile.isVisible())await tile.tap();
 await p.locator('.runtime-mount:not(.cr-preparing) .puzzle-runtime').first().waitFor();await p.waitForTimeout(600);assert.equal(await p.locator('.cr-open-recovery').count(),0);
 console.log('offline mount',id,await p.locator('.runtime-mount:visible').first().innerText().then(x=>x.slice(0,65)));
 await p.evaluate(()=>location.hash='#home');await p.locator('[data-portal=journey]').waitFor()
 }
 const bytes=await p.evaluate(async()=>{const r=await fetch('/04_PUZZLES/dragonwar1/042/assets/r10/turn_01.m4a',{headers:{Range:'bytes=0-15'}});return [r.status,(await r.arrayBuffer()).byteLength]});assert.deepEqual(bytes,[206,16]);
 await p.goto(server+'/NEUROGENESIS/index.html',{waitUntil:'domcontentloaded'});assert.equal(await p.locator('[data-hold=cognitive]').count(),2);
 assert.deepEqual(errors,[]);console.log('PASS offline restart, three mounts, audio range, brain catalog')
 }finally{await ctx?.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
