import {addEngineeringProp} from '../engineering-stages.mjs';
import {MASTER_STAGES} from './master-stages.mjs';
import {newBoard, pose, neighbour} from './engine.mjs';
// Presentation only. Stable PIPE IDs, original layouts, board order metadata, and save namespace remain unchanged.
// Open with a branching problem, then a long deduction chain, then the historic original with many local ambiguities.
// Keep the more compact originals available as interludes and the three demanding finale boards together.
export const reviewOrder=Object.freeze([13,14,20,16,15,1,2,3,4,5,6,7,8,9,10,11,12,17,18,19].map(i=>'PIPE-'+String(i).padStart(2,'0')));
const byId=new Map(MASTER_STAGES.map(stage=>[stage.id,stage]));
export const stages=Object.freeze(reviewOrder.map(id=>{const s=byId.get(id);return Object.freeze({...s,title:s.titleAr});}));
const ar=n=>n.toLocaleString('ar');
const directions=['شمال','شرق','جنوب','غرب'];
const css=`
.r02pipe{max-width: min(100%,560px);margin:auto;direction:rtl}
.r02pipe .pp-scene{
  position:relative;isolation:isolate;aspect-ratio:1;overflow:hidden;border-radius:10px;container-type:inline-size;
  background:
    repeating-linear-gradient(106deg,#e7b67e1c 0px,#e7b67e1c 1px,transparent 2px,transparent 5px),
    linear-gradient(133deg,#aa6038 0%,#d6a45f 15%,#8f552f 36%,#a7663c 58%,#c28b54 74%,#6f3b28 100%);
  box-shadow:0 2px 1px #2d1a11af,0 11px 20px #28160d5b;
}
.r02pipe[data-theme=dark] .pp-scene{
  background:
    repeating-linear-gradient(106deg,#d993501b 0px,#d993501b 1px,transparent 2px,transparent 5px),
    linear-gradient(133deg,#623420 0%,#bb864b 16%,#74472c 42%,#8d5130 66%,#ae7546 78%,#472c24 100%);
  box-shadow:0 2px 1px #160e0ace,0 11px 25px #0f0b07ad;
}
/* A cut, solid patina panel sits in the old workshop metal. The edge is etched
   and riveted, not an alpha mask: the scenery is visible around it, never through it. */
.r02pipe .pp-grain{
  position:absolute;inset:3.65%;overflow:hidden;pointer-events:none;border-radius:5px;background:#c6cdc0;
  outline:1px solid #533523;box-shadow:0 0 0 1.5px #e7b575,0 0 0 3.5px #75492e,0 1px 3px 4px #492c2266;
}
.r02pipe[data-theme=dark] .pp-grain{background:#36433c;outline-color:#392719;box-shadow:0 0 0 1.5px #b38356,0 0 0 3.5px #50392a,0 1px 3px 4px #281a1266}
.r02pipe .pp-scene::before,.r02pipe .pp-scene::after{content:'';position:absolute;inset:0;pointer-events:none}
.r02pipe .pp-scene::before{box-shadow:inset 0 0 0 1px #573620,inset 0 0 0 2.5px #e8b876c4,inset 0 0 0 4px #71432794;z-index:0;border-radius:inherit}
.r02pipe .pp-scene::after{
  --rivet:radial-gradient(circle,#e9cc9b 0 15%,#8e5b38 24% 37%,#5e3d29 48% 57%,#b37d56 62%,transparent 73%);
  background:var(--rivet) left 2px top 2px/13px 13px no-repeat,
             var(--rivet) right 2px top 2px/13px 13px no-repeat,
             var(--rivet) left 2px bottom 2px/13px 13px no-repeat,
             var(--rivet) right 2px bottom 2px/13px 13px no-repeat;
  z-index:2;
}
.r02pipe .pp-bg{position:absolute;inset:0;height:100%;width:100%;object-fit:cover;pointer-events:none;transform:scale(1.30);filter:sepia(.18) saturate(.93)}
.r02pipe[data-theme=dark] .pp-bg{filter:brightness(.54) saturate(.75) sepia(.22)}
.r02pipe .pp-ink-grid,.r02pipe .pp-grid{position:absolute;display:grid;direction:ltr;gap:0}
.r02pipe .pp-grid{inset:7%;touch-action:manipulation}
/* Crop the registered watercolor interior to cover the whole scene, rather than framing a tray inside it. */
.r02pipe .pp-grain::after{content:'';position:absolute;inset:0;pointer-events:none;background:radial-gradient(ellipse at 2% 0%,#c9834e54,transparent 68%),linear-gradient(165deg,#e7d4b82b 6%,transparent 44%,#176d7224);z-index:0}
.r02pipe .pp-ink-grid{inset:7%;overflow:hidden;pointer-events:none;z-index:1}
.r02pipe .pp-grid{z-index:2}
.r02pipe .pp-junctions{position:absolute;inset:7%;overflow:hidden;pointer-events:none;z-index:1}
.r02pipe .pp-junction{position:absolute;pointer-events:none;transform:translate(-50%,-50%);object-fit:contain}
.r02pipe .pp-junction-channel{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;clip-path:inset(34% 43% 34% 43%);object-fit:contain}
.r02pipe .pp-junction[data-dir=horizontal] .pp-junction-channel{transform:rotate(90deg)}
.r02pipe .pp-junction.pp-seat-joint{animation:pp-seat 145ms ease-out 35ms both}
@keyframes pp-seat{0%,55%{opacity:0}100%{opacity:1}}
.r02pipe[data-reduced=true] .pp-junction.pp-seat-joint{animation:none}
@media(prefers-reduced-motion:reduce){.r02pipe .pp-junction.pp-seat-joint{animation:none!important}}
.r02pipe .pp-ink-cell{position:relative;min-width:0;min-height:0;overflow:hidden}
.r02pipe .pp-tile{border:0;padding:0;margin:0;position:relative;min-width:0;min-height:0;width:100%;height:100%;background:transparent;box-shadow:none;border-radius:0;display:block;cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent}
.r02pipe .pp-tile:focus-visible{outline:3px solid #117888;outline-offset:-3px;z-index:2;border-radius:5px}
.r02pipe .pp-rot,.r02pipe .pp-layer,.r02pipe .pp-water{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;object-fit:contain}
.r02pipe .pp-rot{transition:transform .15s cubic-bezier(.22,.73,.22,1)}
.r02pipe .pp-water{mask-size:contain;mask-position:center;mask-repeat:no-repeat;-webkit-mask-size:contain;-webkit-mask-repeat:no-repeat;-webkit-mask-position:center}
.r02pipe .pp-stream{position:absolute;inset:0;opacity:.28;background-size:130% 130%;mix-blend-mode:screen}
.r02pipe .pp-ink-cell.pp-pulse .pp-stream{animation:pp-current .55s linear 1}
@keyframes pp-current{from{background-position:0 0}to{background-position:140% 100%}}
.r02pipe .pp-hub{position:absolute;pointer-events:none;width:44%;height:44%;left:28%;top:28%;object-fit:contain}
.r02pipe .pp-leak{position:absolute;pointer-events:none;object-fit:contain;width:23%;height:23%;z-index:2}
.r02pipe .pp-leak.d0{left:38%;top:0;transform:rotate(180deg)}.r02pipe .pp-leak.d1{right:0;top:38%;transform:rotate(-90deg)}
.r02pipe .pp-leak.d2{bottom:0;left:38%}.r02pipe .pp-leak.d3{left:0;top:38%;transform:rotate(90deg)}
.r02pipe .pp-readout{display:flex;gap:.5rem;align-items:center;justify-content:center;flex-wrap:wrap;font-size:.875rem;line-height:1.6;margin:.3rem auto}
.r02pipe .pp-basin{position:relative;display:inline-block;width:2.7em;height:2.2em}
.r02pipe .pp-basin img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain}
.r02pipe .pp-tip,.r02pipe .pp-readout{
  width:fit-content;max-width:100%;box-sizing:border-box;padding-inline:9px;border-radius:7px;
  color:var(--mini-scene-ink,#352016);background:var(--mini-scene-frame,#e2bf86);
  background-image:linear-gradient(165deg,var(--mini-r06-plaque-top,#ead2a6),var(--mini-r06-plaque-foot,#cb9e62));
  box-shadow:inset 0 0 0 1px var(--mini-r06-rim,#79502b),0 1px 4px #1b110a6b;
}
.r02pipe .pp-tip{text-align:center;font-size:.85rem;line-height:1.6;margin:.2rem auto .35rem}
.r02pipe .pp-readout{padding-inline:10px}
.r02pipe[data-reduced=true] .pp-rot{transition:none}.r02pipe[data-reduced=true] .pp-stream{animation:none}
@media(prefers-reduced-motion:reduce){.r02pipe .pp-rot{transition:none}.r02pipe .pp-stream{animation:none!important}}
@media(max-height:490px) and (orientation:landscape){.r02pipe .pp-scene{max-width:max(72vh,359px);margin:auto}}
`;
// One stage on the private design route; ordinary Classic views and other stages retain their previous art.
const waterworksCss = `
.r02pipe[data-art=waterworks] .pp-scene{background:#ba9567;box-shadow:0 1px 2px #432e2380,0 3px 8px #35251c36}
.r02pipe[data-art=waterworks] .pp-grain{inset:0;background:none;border-radius:inherit;box-shadow:none;outline:none}
.r02pipe[data-art=waterworks] .pp-bg{transform:none;object-fit:contain;filter:none}
.r02pipe[data-art=waterworks] .pp-scene::before,.r02pipe[data-art=waterworks] .pp-scene::after,.r02pipe[data-art=waterworks] .pp-grain::after{content:none}
.r02pipe[data-art=waterworks][data-theme=dark] .pp-bg{filter:brightness(.66) saturate(.88)}
/* 1024×1536 painted source and basin. Keep all three square cell layers registered
   on the same 90%-wide square centred at 49% of the artwork height (not of the viewport).
   Scoped to the reviewed stage even when opening the old review bookmark. */
.r02pipe[data-art=waterworks] .pp-scene{width:100%;aspect-ratio:2/3}
.r02pipe[data-art=waterworks] :is(.pp-grid,.pp-ink-grid,.pp-junctions){inset:auto;left:5%;top:49%;width:90%;height:auto;aspect-ratio:var(--pp-portrait-aspect);transform:translateY(-50%)}
/* Same offset for paint, hydraulic junctions, and actual hit boxes. The board geometry is unchanged.
   A stationary contact shadow below all copper avoids a turning highlight or a doubled shadow at a joint. */
.r02pipe[data-art=waterworks] .pp-ink-grid{filter:drop-shadow(0 1px 1px #51391e7a)}
.r02pipe[data-art=waterworks][data-theme=dark] .pp-ink-grid{filter:drop-shadow(0 1px 1px #291a12a3)}

/* The existing 1024×1536 illustration supplies the stone, foliage, drain, and sky.
   Follow the irregular outlines of the pitched roof and chipped coping rather than
   putting a second decorative bezel on top. The hydraulic field (x=5..95%) is untouched. */
.r02pipe[data-art=waterworks] .pp-scene{
 --copper-grade:sepia(.18) saturate(.90) hue-rotate(1deg) brightness(.98) contrast(1.065);
 --trough-grade:sepia(.72) saturate(.86) brightness(.72) contrast(1.03);
 --water-grade:saturate(.98) hue-rotate(-6deg) brightness(1.015);
 --cast:#45332385; --patina:#808775;
 clip-path:url(#pp-waterworks-silhouette);
}
.r02pipe[data-art=waterworks][data-theme=dark] .pp-scene{
 --copper-grade:sepia(.19) saturate(.76) brightness(.92) contrast(1.08);
 --trough-grade:sepia(.89) saturate(.76) brightness(.53);
 --water-grade:saturate(.94) hue-rotate(-6deg) brightness(1.08);
 --cast:#161b19b0; --patina:#677368;
}
.r02pipe[data-art=waterworks] .pp-ink-grid{filter:drop-shadow(.8px 1.35px 1px var(--cast))}
.r02pipe[data-art=waterworks] .pp-copper,.r02pipe[data-art=waterworks] .pp-hub{filter:var(--copper-grade)}
.r02pipe[data-art=waterworks] .pp-channel,
.r02pipe[data-art=waterworks] .pp-junction[data-water=dry] .pp-junction-channel{filter:var(--trough-grade)}
.r02pipe[data-art=waterworks] .pp-water,
.r02pipe[data-art=waterworks] .pp-leak,
.r02pipe[data-art=waterworks] .pp-junction[data-water=wet] .pp-junction-channel{filter:var(--water-grade)}
/* Keep original ink and brushwork. A very light patina glaze is registered to
   the original *copper-only alpha*, never across lumen or bare paving.
   Counter-rotate the grazing light to keep the painted sun in world space. */
.r02pipe[data-art=waterworks] .pp-glaze{
 pointer-events:none;position:absolute;inset:0;
 background:
  linear-gradient(calc(135deg - var(--pp-turn,0deg)),#fff0bf56 4%,transparent 33%,transparent 52%,#5d604957 93%),
  repeating-linear-gradient(122deg,#e0b68018 0 .65px,transparent .9px 3.6px);
 mask-image:var(--pp-metal);mask-repeat:no-repeat;mask-size:100% 100%;
 -webkit-mask-image:var(--pp-metal);-webkit-mask-repeat:no-repeat;-webkit-mask-size:100% 100%;
}
/* Short stone/verdigris mounting lugs sit *behind* the active source hub. */
.r02pipe[data-art=waterworks] .pp-source-foot{
 position:absolute;inset:23%;pointer-events:none;border-radius:45% 44% 48% 42%;transform:rotate(-5deg);
 background:radial-gradient(ellipse at 27% 22%,#f1d495 0 2%,#927a50 3% 5%,transparent 7%),
 radial-gradient(ellipse at 77% 78%,#dac28f 1% 3%,#665f4b 4% 6%,transparent 7%),
 linear-gradient(135deg,#b4ab83,#777966 36%,#afa57f 54%,#787458 83%,#5d5647);
 box-shadow:inset .7px .7px .5px #e4cca1,inset -.8px -1px .5px #514c40,1px 1.6px 1px #56442f61;
}
.r02pipe[data-art=waterworks] .pp-hub{width:43%;height:43%;top:28.5%;left:28.5%}
/* The central channel is continuous across a seated union. Two wrap-around
   bands and their rivet heads terminate in the original copper collars.
   Never instantiate a union where either of the authoritative ports is closed. */
.r02pipe[data-art=waterworks] .pp-junction::before{
 content:"";position:absolute;left:36%;top:45.2%;width:28%;height:9.6%;border-radius:20%;pointer-events:none;
 background:
 radial-gradient(circle at 13% 38%,#ead1a3 0 4%,#665b47 5.5% 8%,transparent 9.8%),
 radial-gradient(circle at 87% 64%,#dbbc8b 0 4%,#5b5447 5.5% 8%,transparent 9.8%),
 linear-gradient(90deg,#796b50,#c3a176 11%,var(--patina) 23%,#ad8b65 35%,#7b6a54 50%,#a58565 68%,#b6a382 86%,#716853);
 outline:.5px solid #554936a6;
}
.r02pipe[data-art=waterworks] .pp-junction[data-dir=horizontal]::before{transform:rotate(90deg)}
.r02pipe[data-art=waterworks] .pp-junction-channel{clip-path:inset(38% 44% 38% 44%)}
.r02pipe[data-art=waterworks] .pp-runoff{
 position:absolute;pointer-events:none;inset:auto 0 0;height:8%;z-index:1;
 /* Narrow hand-scored grate in the painted drain throat, not on the board. */
}
.r02pipe[data-art=waterworks] .pp-runoff::before{
 content:"";position:absolute;left:48.4%;top:7%;width:4.8%;height:28%;transform:rotate(2deg);border-radius:12% 16% 8% 13%;
 background:repeating-linear-gradient(1deg,#655f49 0 .7px,#c3b185 .9px 1.4px,transparent 1.5px 3.6px);
 border-inline:.7px solid #776c54;box-shadow:inset .5px .7px 1px #4f514564;opacity:.85;
}
`;
export function mount(host,{stage,restored,onChange,commitWin,onWin,settings={},asset,play=()=>{},signal,campaign=false}){
  const s=stage.engineering?stage:stages.find(x=>x.id===stage.id); if(!s)throw new Error('Unknown pipes stage');
  const doc=host.ownerDocument;const el=(tag,cls)=>{const x=doc.createElement(tag);if(cls)x.className=cls;return x;};
  const path=name=>asset('pipes/'+name+'.webp');
  const img=(name,cls)=>{const x=el('img',cls);x.alt='';x.draggable=false;x.decoding='async';x.src=path(name);return x;};
  const waterworks=campaign||Boolean(s.engineering)||s.id===reviewOrder[0] && new URLSearchParams(globalThis.location?.search??'').get('designR07')==='1';
  const model=newBoard(s,restored),shell=el('section','r02pipe'),style=el('style');style.textContent=waterworks?css+waterworksCss:css;if(waterworks){shell.dataset.art='waterworks';shell.style.setProperty('--pp-portrait-aspect',s.w+'/'+s.h);}
  const scene=el('div','pp-scene'),grain=el('div','pp-grain'),bg=img(waterworks?'portrait-waterworks':'background','pp-bg'),grid=el('div','pp-grid'),ink=el('div','pp-ink-grid'),joints=el('div','pp-junctions'),tip=el('p','pp-tip');
  // Opaque patina surface sits inside a visible copper fixture; artwork and touch layers stay separate.
  grain.setAttribute('aria-hidden','true');grain.append(bg);
  // Rounded irregular coping follows the painted roof and narrow stone sides; no hit boxes are clipped.
  if(waterworks){
    const svg=doc.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('width','0');svg.setAttribute('height','0');svg.setAttribute('aria-hidden','true');svg.style.cssText='position:absolute;width:0;height:0;overflow:hidden;pointer-events:none';
    svg.innerHTML='<defs><clipPath id="pp-waterworks-silhouette" clipPathUnits="objectBoundingBox"><path d="M0.0025 0.06 Q0 0 0.05 0.002 Q0.1 0.004 0.135 0.00875 Q0.17 0.0135 0.195 0.01025 Q0.22 0.007 0.235 0.0085 Q0.25 0.01 0.27 0.006 Q0.29 0.002 0.31 0.00375 Q0.33 0.0055 0.365 0.00275 Q0.4 0 0.435 0.00175 Q0.47 0.0035 0.5 0.00225 Q0.53 0.001 0.555 0.0035 Q0.58 0.006 0.605 0.0045 Q0.63 0.003 0.655 0.00775 Q0.68 0.0125 0.695 0.00975 Q0.71 0.007 0.73 0.012 Q0.75 0.017 0.76 0.01525 Q0.77 0.0135 0.785 0.01525 Q0.8 0.017 0.82 0.0095 Q0.84 0.002 0.865 0.006 Q0.89 0.01 0.925 0.00775 Q0.96 0.0055 0.98 0.00675 Q1 0.008 1 0.064 Q1 0.12 0.995 0.135 Q0.99 0.15 0.994 0.17 Q0.998 0.19 0.9925 0.21 Q0.987 0.23 0.9905 0.27 Q0.994 0.31 0.992 0.34 Q0.99 0.37 0.995 0.395 Q1 0.42 0.995 0.45 Q0.99 0.48 0.993 0.51 Q0.996 0.54 0.993 0.59 Q0.99 0.64 0.995 0.665 Q1 0.69 0.995 0.72 Q0.99 0.75 0.995 0.78 Q1 0.81 0.995 0.835 Q0.99 0.86 0.994 0.89 Q0.998 0.92 0.9915 0.955 Q0.985 0.99 0.9625 0.991 Q0.94 0.992 0.915 0.99 Q0.89 0.988 0.865 0.991 Q0.84 0.994 0.795 0.992 Q0.75 0.99 0.725 0.9925 Q0.7 0.995 0.66 0.993 Q0.62 0.991 0.6 0.9925 Q0.58 0.994 0.575 0.997 Q0.57 1 0.52 1 Q0.47 1 0.464 0.9965 Q0.458 0.993 0.409 0.9935 Q0.36 0.994 0.33 0.992 Q0.3 0.99 0.265 0.9925 Q0.23 0.995 0.205 0.9935 Q0.18 0.992 0.14 0.993 Q0.1 0.994 0.0785 0.9885 Q0.057 0.983 0.031 0.984 Q0.005 0.985 0.0095 0.9525 Q0.014 0.92 0.007 0.905 Q0 0.89 0.0055 0.865 Q0.011 0.84 0.0055 0.82 Q0 0.8 0.005 0.78 Q0.01 0.76 0.007 0.72 Q0.004 0.68 0.0075 0.65 Q0.011 0.62 0.007 0.595 Q0.003 0.57 0.0055 0.535 Q0.008 0.5 0.004 0.47 Q0 0.44 0.0025 0.405 Q0.005 0.37 0.009 0.345 Q0.013 0.32 0.0085 0.295 Q0.004 0.27 0.009 0.25 Q0.014 0.23 0.007 0.21 Q0 0.19 0.0025 0.155 Q0.005 0.12 0.0025 0.06 Z"/></clipPath></defs>';shell.append(svg);
  }
  ink.setAttribute('aria-hidden','true');joints.setAttribute('aria-hidden','true');
  tip.textContent=s.brief||'دوّر كل قطعة باللمس حتى يتصل الماء بكل الأنابيب من دون تسرّب.';
  const readout=el('div','pp-readout'),basin=el('span','pp-basin'),stats=el('span');
  stats.setAttribute('role','status');stats.setAttribute('aria-live','polite');basin.setAttribute('aria-hidden','true');
  grid.style.gridTemplateColumns=ink.style.gridTemplateColumns='repeat('+s.w+',minmax(0,1fr))';grid.style.gridTemplateRows=ink.style.gridTemplateRows='repeat('+s.h+',minmax(0,1fr))';
  grid.setAttribute('role','group');grid.setAttribute('aria-label','شبكة الأنابيب');
  shell.append(style,tip,scene,readout);scene.append(grain,ink,joints,grid);if(waterworks){const runoff=el('span','pp-runoff');runoff.setAttribute('aria-hidden','true');scene.append(runoff);}readout.append(basin,stats);addEngineeringProp(scene,s,asset);host.replaceChildren(shell);
  const tiles=[], masked=!!(globalThis.CSS?.supports('mask-image','url("a.png")')||globalThis.CSS?.supports('-webkit-mask-image','url("a.png")'));
  let dead=false,timer,winTimer,pulse=null,shownWin=false, gesture=null, suppressed=null, displaySettings=settings;
  const syncSettings=next=>{displaySettings=next;if(next.reducedMotion)for(const t of tiles)t.wake?.cancel();shell.dataset.theme=next.theme==='dark'?'dark':'light';shell.dataset.reduced=String(!!next.reducedMotion);};
  syncSettings(settings);
  for(const [i,m] of s.initial.entries()){
    const b=el('button','pp-tile'),v=el('div','pp-ink-cell'),rot=el('span','pp-rot'),shape=pose(m);b.type='button';b.dataset.cell=String(i);v.dataset.inkCell=String(i);v.append(rot);
    let fallback=null, water=null,stream=null;
    if(masked){
      const channel=img(shape.name+'_channel','pp-layer pp-channel'),body=img(shape.name+'_body','pp-layer pp-copper');
      water=el('span','pp-water');const mask='url("'+path(shape.name+'_channel_mask')+'")';water.style.maskImage=mask;water.style.webkitMaskImage=mask;
      stream=el('span','pp-stream');water.append(stream);rot.append(channel,water,body);
      if(waterworks){const glaze=el('span','pp-glaze');glaze.style.setProperty('--pp-metal','url("'+path(shape.name+'_body')+'")');rot.append(glaze);}
    }else{fallback=img(shape.name+'_dry','pp-layer');rot.append(fallback);}
    if(i===s.src){if(waterworks)v.append(el('span','pp-source-foot'));v.append(img('source_hub','pp-hub'));}
    ink.append(v);grid.append(b);tiles.push({b,v,rot,shape:shape.name,mask:m,angle:shape.angle,wet:null,leakBits:-1,fallback,water,stream,waterImg:null,wake:null});
  }
  const visibleJoints=new Map();
  function renderJoints(masks,flow,motion){
    const active=new Set();
    for(let a=0;a<masks.length;a++)for(const direction of [1,2]){
      if(!(masks[a]&(1<<direction)))continue;
      const b=neighbour(s,a,direction);
      if(b<0||!(masks[b]&(1<<((direction+2)%4))))continue;
      const key=a+':'+b,wet=flow.wet[a]&&flow.wet[b],water=wet?'wet':'dry';
      active.add(key);
      let j=visibleJoints.get(key);
      if(!j){
        const side=direction===1, row=Math.floor(a/s.w),col=a%s.w;
        j=el('span','pp-junction'+(motion?' pp-seat-joint':''));
        j.dataset.cellA=String(a);j.dataset.cellB=String(b);j.dataset.dir=side?'horizontal':'vertical';
        j.style.insetInlineStart='auto';j.style.left=(100*(col+(side?1:.5))/s.w)+'%';
        j.style.top=(100*(row+(side?.5:1))/s.h)+'%';j.style.width=(100/s.w)+'%';j.style.height=(100/s.h)+'%';
        // Reuse the center lumen of the registered straight art. Only a narrow stripe
        // spans the boundary, leaving both copper collars visible under the connection.
        j.append(img(wet?'pipe_5_straight_water':'pipe_5_straight_channel','pp-junction-channel'));
        j.dataset.water=water;visibleJoints.set(key,j);joints.append(j);
      }else if(j.dataset.water!==water){
        j.dataset.water=water;j.firstChild.src=path(wet?'pipe_5_straight_water':'pipe_5_straight_channel');
      }
    }
    for(const [key,j] of visibleJoints)if(!active.has(key)){j.remove();visibleJoints.delete(key);}
  }
  function render(delta=null,step=0){
    const f=model.flow,masks=model.masks;
    let newWet=0;
    // Clip the animated water layer, not the piece. Each inlet is expressed in local
    // sprite coordinates because the channel/paint/mask all rotate together.
    const waterIn=['inset(0% 0% 95% 0%)','inset(0% 0% 0% 95%)','inset(95% 0% 0% 0%)','inset(0% 95% 0% 0%)'];
    const motion=delta!==null&&step===1&&!displaySettings.reducedMotion&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
    const arrival=motion?Math.min(...f.distance.filter((d,i)=>d>=0&&tiles[i].wet===false)):0;
    for(let i=0;i<tiles.length;i++){
      const t=tiles[i],m=masks[i];
      // Rotating one tile typically touches only its hydraulic component. No DOM writes for the rest.
      if(i!==delta && t.mask===m && t.wet===f.wet[i] && t.leakBits===f.leaks[i])continue;
      if(i===delta)t.angle+=step;else if(t.mask!==m)t.angle=pose(m).angle;
      t.rot.style.transform='rotate('+t.angle*90+'deg)';if(waterworks)t.rot.style.setProperty('--pp-turn',(t.angle*90)+'deg');t.mask=m;
      if(f.wet[i]!==t.wet){
        if(t.wet===false&&f.wet[i])newWet++;
        t.wet=f.wet[i];t.wake?.cancel();t.wake=null;
        if(t.fallback)t.fallback.src=path(t.shape+(t.wet?'_wet':'_dry'));
        else{
          if(t.wet&&!t.waterImg){t.waterImg=img(t.shape+'_water','pp-layer');t.water.prepend(t.waterImg);t.stream.style.backgroundImage='url("'+path('water-texture')+'")';}
          t.water.hidden=!t.wet;t.water.style.display=t.wet?'block':'none';
          if(motion && t.wet && f.entry[i]>=0 && typeof t.water.animate==='function'){
            const inlet=((f.entry[i]-t.angle)%4+4)%4;
            t.wake=t.water.animate([{clipPath:waterIn[inlet],opacity:.3},{clipPath:'inset(0%)',opacity:1}],{
              duration:155,delay:120+Math.min(72,Math.max(0,f.distance[i]-arrival)*14),fill:'backwards',easing:'ease-out'
            });
          }
        }
      }
      if(t.leakBits!==f.leaks[i]){
        for(const n of t.v.querySelectorAll('.pp-leak'))n.remove();t.leakBits=f.leaks[i];
        for(let d=0;d<4;d++)if(t.leakBits&(1<<d))t.v.append(img('leak_drops','pp-leak d'+d));
      }
      t.b.dataset.wet=t.wet?'1':'0';t.b.dataset.mask=String(m);t.b.dataset.leaks=String(t.leakBits);
      const ports=directions.filter((_,d)=>m&(1<<d)).join('، ');
      t.b.setAttribute('aria-label','صف '+ar(1+Math.floor(i/s.w))+'، عمود '+ar(1+i%s.w)+'، '+(i===s.src?'النبع، ':'')+ports+'، '+(t.wet?'متصل':'جاف')+(t.leakBits?'، تسرّب':''));
    }
    renderJoints(masks,f,motion);
    if(shownWin!==f.win||!basin.firstChild){shownWin=f.win;basin.replaceChildren(img(f.win?'basin_full':'basin_empty'));if(f.win&&!displaySettings.reducedMotion)basin.append(img('bubbles'));}
    stats.textContent='الماء '+ar(f.connected)+' من '+ar(tiles.length)+' · الحركات '+ar(model.moves);
    return newWet;
  }
  function act(i){
    if(dead||model.flow.win)return;
    if(!model.rotate(i)){play('error');return;}
    const newWet=render(i,1);
    clearTimeout(timer);pulse?.classList.remove('pp-pulse');
    if(!displaySettings.reducedMotion){pulse=tiles[i].v;pulse.classList.add('pp-pulse');timer=setTimeout(()=>{pulse?.classList.remove('pp-pulse');pulse=null;},600);}
    const snap=model.state();onChange(snap);if(model.flow.win){if(commitWin)commitWin(snap);if(displaySettings.reducedMotion||!commitWin)onWin(snap);else winTimer=setTimeout(()=>{if(!dead&&model.flow.win)onWin(snap);},360);}else{play(newWet?'flow':'move');}
  }
  function cell(e){const t=e.target.closest?.('button[data-cell]');return t&&grid.contains(t)?Number(t.dataset.cell):-1;}
  // A deliberate short horizontal gesture rotates once; cancelled touches and page scrolling never mutate.
  grid.onpointerdown=e=>{const i=cell(e);if(i<0||!e.isPrimary||e.button!==0)return;gesture={id:e.pointerId,x:e.clientX,y:e.clientY,i};suppressed=null;};
  grid.onpointercancel=()=>{gesture=null;suppressed=null;};
  grid.onpointerup=e=>{if(!gesture||gesture.id!==e.pointerId)return;const {x,y,i}=gesture;gesture=null;
    if(Math.abs(e.clientX-x)>=18||Math.abs(e.clientY-y)>=18){
      suppressed={until:Date.now()+400};if(Math.abs(e.clientX-x)>1.5*Math.abs(e.clientY-y))act(i);
    }
  };
  grid.onclick=e=>{if(suppressed&&Date.now()<suppressed.until&&e.detail!==0){suppressed=null;return;}const i=cell(e);if(i>=0)act(i);};
  grid.onkeydown=e=>{const i=cell(e),step={ArrowLeft:-1,ArrowRight:1,ArrowDown:s.w,ArrowUp:-s.w}[e.key];if(i<0||step==null)return;e.preventDefault();
    if((step===1&&i%s.w===s.w-1)||(step===-1&&i%s.w===0))return;tiles[i+step]?.b.focus();};
  function destroy(){if(dead)return;dead=true;clearTimeout(timer);clearTimeout(winTimer);for(const t of tiles)t.wake?.cancel();signal?.removeEventListener('abort',destroy);grid.onclick=grid.onpointerdown=grid.onpointerup=grid.onpointercancel=grid.onkeydown=null;shell.remove();}
  signal?.addEventListener('abort',destroy,{once:true});render();
  return {water(){
    const f=model.flow,n=f.leaks.reduce((sum,bits)=>sum+[1,2,4,8].filter(bit=>bits&bit).length,0);
    return 'الماء يصل إلى '+ar(f.connected)+' من '+ar(tiles.length)+' · '+(n?'فتحات التسرّب: '+ar(n):'لا تسرّب');
  },hint(){
    const f=model.flow;
    if(f.win)return 'كل الأنابيب متصلة بالنبع بلا تسرّب.';
    const i=f.leaks.findIndex(bits=>bits!==0);
    if(i<0)return 'ابدأ من النبع، وتتبّع الأنابيب المبتلّة إلى آخر وصلة.';
    const d=[0,1,2,3].find(k=>f.leaks[i]&(1<<k));
    return 'تتبّع التسرّب في الصف '+ar(1+Math.floor(i/s.w))+'، العمود '+ar(1+i%s.w)+'، جهة '+directions[d]+'. طابق فتحات الأنابيب المتجاورة.';
  },undo(){if(dead)return;clearTimeout(winTimer);const i=model.state().actions.at(-1);if(model.undo()){render(i,-1);onChange(model.state());}},
    reset(){if(dead)return;clearTimeout(winTimer);model.reset();render();onChange(model.state());},destroy,setSettings:syncSettings};
}
