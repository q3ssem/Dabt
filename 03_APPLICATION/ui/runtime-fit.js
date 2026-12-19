// CRYSTAL II R04.1 — width-first stage fit (owner's installed iPhone app feedback).
export function runtimeFit(width,height,chrome,stageHeight=932,compactBoard=false){
 if(![width,height,chrome,stageHeight].every(Number.isFinite)||width<=0||height<=0||stageHeight<=0)return null;
 const widthScale=Math.min(1,width/430);
 const room=Math.max(0,height-Math.max(0,chrome));
 // The authored 932px stage includes spare vertical space. Fitting that whole
 // height used to shrink even short boards in the installed iOS web app.
 // Never trade readable width for unused vertical space: scroll if necessary.
 const scale=widthScale;
 // Reflow only verified touch-first boards, at their original WIDTH and hit-target scale.
 // A smaller visual viewport, landscape, large type or a save alert stays scrollable.
 if(compactBoard && room>=470 && width<=480 && height>width)
  stageHeight=Math.max(0,Math.floor((room-3)/scale));
 return {scale,touch:Math.ceil(44/scale),stageHeight,scroll:stageHeight*scale>room+.5};
}
// Do not make the library wait for puzzle-specific styles. All dependencies remain pinned offline.
let boardStyling;
export function polishRuntimeFit(root,onReady){
 if(!root?.shadowRoot)return;
 boardStyling??=import('./runtime-fit-puzzle.js').catch(err=>{boardStyling=null;throw err});
 boardStyling.then(({polishMountedPuzzle})=>{if(root.isConnected){polishMountedPuzzle(root);onReady?.()}}).catch(err=>console.warn('Puzzle layout unavailable',err));
}
