// R04: while the library is open and the device is idle, fetch the shared game runtime once so the
// first game opens from the HTTP cache. Skipped on Data Saver and 2G. Nothing is executed here.
export function warmPlayer({delay=1500}={}){
  const c=navigator.connection;
  if(c&&(c.saveData||/(^|-)2g$/.test(c.effectiveType||'')))return;
  const idle=window.requestIdleCallback||(fn=>setTimeout(fn,1));
  setTimeout(()=>idle(async()=>{
    try{
      const page=new URL('games/player.html',location.href);
      const html=await (await fetch(page)).text();
      const base=new URL(/<base href="([^"]+)"/.exec(html)?.[1]||'./',page);
      const urls=[...html.matchAll(/<(?:link rel="stylesheet"|script)[^>]*?(?:href|src)="([^"]+)"/g)].map(m=>new URL(m[1],base).href);
      const prefetch=document.createElement('link').relList?.supports?.('prefetch');
      for(const href of new Set(urls)){
        if(prefetch){const l=document.createElement('link');l.rel='prefetch';l.href=href;document.head.append(l);}
        else fetch(href,{credentials:'same-origin'}).catch(()=>{});
      }
    }catch{}
  },{timeout:3000}),delay);
}
