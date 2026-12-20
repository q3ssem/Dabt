/* Nine recognisable rooms. Fixtures carry no answer state or stored items. */
(() => {
 const id=new URLSearchParams(location.search).get('game');if(!['loci','mylist'].includes(id))return;
 const stage=document.getElementById('stage'),paths=[
  '<path d="M23 47V9h28v38M28 47V14l18-3v36M39 29h1M16 48h43"/>',
  '<path d="M16 29V18q0-4 4-4h32q4 0 4 4v11M12 29h9v13H12Zm39 0h9v13h-9ZM21 33h30v9H21ZM17 43v5m38-5v5"/>',
  '<path d="M16 14h40v34H16ZM16 25h40M21 31h30v12H21Z"/><circle cx="25" cy="19" r="3"/><circle cx="46" cy="19" r="3"/>',
  '<path d="M13 31h46M19 31v17m34-17v17M33 28V13m-9 0h18l5 12H19Z"/>',
  '<path d="M12 47V19h5v13h43v15M17 32V22h39v10M17 38h43M22 26h11m6 0h11M17 47v3m39-3v3"/>',
  '<path d="M17 48h40M23 44V13q0-6 7-6h9M35 10h13l4 8H31ZM34 25v2m8-2v2m8-2v2M34 34v2m8-2v2m8-2v2"/>',
  '<path d="M11 32h50M17 32v17m39-17v17M25 28V12h28v16M30 17h18m-9 11v4M16 27h7"/>',
  '<path d="M36 48V31m0 7-9-6m9 2 9-5M16 48h40"/><path d="M36 7C18 7 12 30 28 31q8 10 17-1c16 0 9-23-9-23Z"/>',
  '<path d="M12 48h48M15 47V31h16v16M38 47V23h18v24M13 31l10-9 10 9M36 23l11-9 11 9M22 40h2m22-9h2m-2 7h2"/><circle cx="21" cy="10" r="4"/>'
 ];
 const decorate=()=>{stage.querySelectorAll('.lroom').forEach((room,i)=>{if(room.querySelector('.room-fixture'))return;const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('class','room-fixture');svg.setAttribute('viewBox','0 0 72 56');svg.setAttribute('aria-hidden','true');svg.innerHTML=paths[i%paths.length];room.append(svg);});};
 const observer=new MutationObserver(decorate);observer.observe(stage,{childList:true,subtree:true});addEventListener('pagehide',()=>observer.disconnect(),{once:true});decorate();
})();
