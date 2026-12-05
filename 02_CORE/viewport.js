// R04.35 — device adaptation (TITAN). Reference: iPhone 16 Plus portrait 430×932 CSS px, DPR 3.
// - fitBoard: scale a board into the available area but never below the minimum touch size;
//   when it cannot fit, keep usable cells and allow scrolling instead of shrinking further.
// - trackViewport: visible height (keyboard/toolbars) and safe areas as CSS variables.
export const REFERENCE_DEVICE=Object.freeze({name:'iPhone 16 Plus',width:430,height:932,dpr:3,pixels:[1290,2796]});
export function fitBoard({boardWidth,boardHeight,cell,availWidth,availHeight,minCell=44}){
 if(![boardWidth,boardHeight,cell,availWidth,availHeight].every(x=>Number.isFinite(x)&&x>0))throw Error('invalid geometry');
 const fit=Math.min(availWidth/boardWidth,availHeight/boardHeight,1),floor=minCell/cell;
 if(fit>=floor)return {scale:Math.round(fit*1000)/1000,cell:Math.round(cell*fit*10)/10,scroll:false};
 const scale=Math.min(1,floor);
 return {scale:Math.round(scale*1000)/1000,cell:Math.round(cell*scale*10)/10,scroll:true,scrollAxis:[boardWidth*scale>availWidth?'x':null,boardHeight*scale>availHeight?'y':null].filter(Boolean)};
}
export function trackViewport(win,{signal}={}){
 const root=win.document.documentElement,vv=win.visualViewport;
 const update=()=>{const h=vv?.height??win.innerHeight,w=vv?.width??win.innerWidth;root.style.setProperty('--ml-vvh',h+'px');root.style.setProperty('--ml-vvw',w+'px');root.dataset.keyboard=String(!!vv&&h<win.innerHeight*0.75);root.dataset.orientation=w>h?'landscape':'portrait';};
 update();for(const t of ['resize','scroll'])vv?.addEventListener(t,update,{signal});win.addEventListener('resize',update,{signal});win.addEventListener('orientationchange',update,{signal});
 return update;
}
export const SAFE_AREA_CSS=':root{--ml-safe-top:env(safe-area-inset-top,0px);--ml-safe-right:env(safe-area-inset-right,0px);--ml-safe-bottom:env(safe-area-inset-bottom,0px);--ml-safe-left:env(safe-area-inset-left,0px)}';
