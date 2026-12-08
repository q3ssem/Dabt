// CRYSTAL II R02.2 — stage dimensions and fit policy, independent of engine rules.
export function runtimeFit(width,height,chrome,stageHeight=932){
 if(![width,height,chrome,stageHeight].every(Number.isFinite)||width<=0||height<=0||stageHeight<=0)return null;
 const widthScale=Math.min(1,width/430);
 const room=Math.max(0,height-Math.max(0,chrome));
 const fit=Math.min(widthScale,room/stageHeight);
 // On short/landscape displays, retain a readable board rather than forcing tiny controls.
 const scale=fit>=Math.min(.72,widthScale)?fit:widthScale;
 return {scale,touch:Math.ceil(44/scale),stageHeight,scroll:stageHeight*scale>room+.5};
}
export function polishRuntimeFit(root){
 const shadow=root?.shadowRoot;if(!shadow||shadow.querySelector('[data-crystal-fit]'))return;
 const id=root.dataset.target;let css='';
 if(id==='072')css='main#game{min-height:0;padding:12px 14px;gap:8px}#board{margin:0 auto;max-width:100%}.feedback{min-height:64px;gap:8px}.feedback img{width:52px;height:64px}.feedback p{font-size:15px}header h1{font-size:24px}header p{font-size:15px}nav{margin-top:0}';
 if(id==='077')css='.cell.current{outline:none}.cell.current:focus-visible{outline:3px solid #34796a;outline-offset:-3px}.cell.current::before{content:"";position:absolute;inset:24%;border:2px solid #34796a;border-radius:50%;pointer-events:none;opacity:.75}.cell:focus-visible{outline:3px solid #34796a;outline-offset:-3px}';
 if(!css)return;const style=root.ownerDocument.createElement('style');style.dataset.crystalFit='1';style.textContent=css;shadow.append(style);
}
