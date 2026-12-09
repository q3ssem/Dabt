// CRYSTAL II R04.1 — width-first stage fit (owner's installed iPhone app feedback).
export function runtimeFit(width,height,chrome,stageHeight=932){
 if(![width,height,chrome,stageHeight].every(Number.isFinite)||width<=0||height<=0||stageHeight<=0)return null;
 const widthScale=Math.min(1,width/430);
 const room=Math.max(0,height-Math.max(0,chrome));
 // The authored 932px stage includes spare vertical space. Fitting that whole
 // height used to shrink even short boards in the installed iOS web app.
 // Never trade readable width for unused vertical space: scroll if necessary.
 const scale=widthScale;
 return {scale,touch:Math.ceil(44/scale),stageHeight,scroll:stageHeight*scale>room+.5};
}
export function polishRuntimeFit(root){
 const shadow=root?.shadowRoot;if(!shadow||shadow.querySelector('[data-crystal-fit]'))return;
 const id=root.dataset.target;let css='';
 // The living pipe engine does not set data-target; identify its own authored shell.
 if(id==='042'||shadow.querySelector('.living-shell .af-grid'))css='.living-shell{padding:18px 8px 20px;gap:10px}.af-board-frame{padding:5px}.living-header{height:62px}.living-summary{line-height:1.4}.living-tools button{min-height:44px}';
 if(id==='072')css='main#game{min-height:0;padding:12px 14px;gap:8px}#board{margin:0 auto;max-width:100%}.feedback{min-height:64px;gap:8px}.feedback img{width:52px;height:64px}.feedback p{font-size:15px}header h1{font-size:24px}header p{font-size:15px}nav{margin-top:0}';
 if(id==='077')css='.cell.current{outline:none}.cell.current:focus-visible{outline:3px solid #34796a;outline-offset:-3px}.cell.current::before{content:"";position:absolute;inset:24%;border:2px solid #34796a;border-radius:50%;pointer-events:none;opacity:.75}.cell:focus-visible{outline:3px solid #34796a;outline-offset:-3px}';
 // Limit the shared reframe to named utility actions in authored chrome. Never target board cells, generic buttons or primary puzzle actions.
 css+='\n:is(header,footer,.toolbar,.actions,.living-tools) :is(button#hint,button#undo,button#reset,button#restart,button#again,button[data-action="hint"],button[data-action="undo"],button[data-action="reset"],button[data-action="restart"]){border:0!important;background:transparent!important;box-shadow:none!important;border-radius:0!important;text-decoration:underline;text-underline-offset:4px} :is(header,footer,.toolbar,.actions,.living-tools) :is(button#hint,button#undo,button#reset,button#restart,button#again,button[data-action="hint"],button[data-action="undo"],button[data-action="reset"],button[data-action="restart"]):focus-visible{outline:3px solid #34796a;outline-offset:-3px}';
 const style=root.ownerDocument.createElement('style');style.dataset.crystalFit='1';style.textContent=css;shadow.append(style);
}
