// This is a narrow bridge for the exact R08 painter, not a general Canvas API.
// Static dock/ambience stay in their original pass; no offscreen full-frame
// bitmap is uploaded. The renderer composites image textures and arm paths.
import {Container, Graphics, Matrix, Rectangle, Sprite, Texture, WebGLRenderer, VERSION} from 'pixi.js';

let prepared;
export async function preparePixi() {
  const canvas=document.createElement('canvas');
  const stage=new Container({eventMode:'none'});
  const renderer=new WebGLRenderer();
  try {
    await renderer.init({canvas,width:1,height:1,backgroundAlpha:0,antialias:true,preference:'webgl',preferWebGLVersion:2,preserveDrawingBuffer:false,powerPreference:'default'});
  } catch (error) {
    try {renderer.destroy({removeView:true});} catch {}
    throw error;
  }
  prepared=renderer;
  return ()=>{if(prepared===renderer){prepared=undefined;renderer.destroy({removeView:true});}};
}

export function claimPixi() {
  if(!prepared)throw new Error('Uninitialized Pixi comparison surface');
  const renderer=prepared;prepared=undefined;
  const canvas=renderer.canvas, stage=new Container({eventMode:'none'});
  const sprites=[], curves=[], stateStack=[], order=[];
  const textures=new Map(), tint=new Map();
  let matrix=new Matrix(), alpha=1, clip=null, path=[], lineWidth=1, strokeStyle='#000000';
  let spriteIndex=0,curveIndex=0,dpr=1,drawn=0,lost=false,disposed=false,drawMs=0,frameBegan=0;
  const gl=renderer.gl;
  const info=(()=>{try {const dbg=gl.getExtension('WEBGL_debug_renderer_info');return dbg?gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER);}catch{return ''}})();
  const version=gl.getParameter(gl.VERSION);
  const cease=e=>{e.preventDefault();lost=true;canvas.dispatchEvent(new CustomEvent('river-lab-context-lost',{bubbles:true}));};
  canvas.addEventListener('webglcontextlost',cease);
  function start() {
    frameBegan=performance.now();
    spriteIndex=curveIndex=0;order.length=0;
    stateStack.length=0;clip=null;alpha=1;path=[];
  }
  const pixelTransform=(a,b,c,d,e,f)=>{matrix.set(a,b,c,d,e,f);};
  const product=(a,b,c,d,e,f)=>matrix.append(new Matrix(a,b,c,d,e,f));
  function submit(child) {
    child.alpha=alpha;
    child.setFromMatrix(matrix);
    order.push(child);
  }
  function imageTexture(im) {
    let tex=textures.get(im);
    if(!tex){tex=Texture.from(im);textures.set(im,tex);}
    return tex;
  }
  const ctx={
    get globalAlpha(){return alpha;},set globalAlpha(v){alpha=v;},
    set lineCap(v){/* R08 always requests round arm strokes. */},
    set lineJoin(v){/* R08 always requests round arm strokes. */},
    set lineWidth(v){lineWidth=v;},set strokeStyle(v){strokeStyle=v;},
    save(){stateStack.push([matrix.clone(),alpha,clip,lineWidth,strokeStyle]);},
    restore(){[matrix,alpha,clip,lineWidth,strokeStyle]=stateStack.pop();},
    setTransform(a,b,c,d,e,f){pixelTransform(a/dpr,b/dpr,c/dpr,d/dpr,e/dpr,f/dpr);},
    clearRect(){start();},
    translate(x,y){product(1,0,0,1,x,y);},scale(x,y){product(x,0,0,y,0,0);},
    rotate(a){const c=Math.cos(a),s=Math.sin(a);product(c,s,-s,c,0,0);},
    transform:product,
    beginPath(){path=[];},
    moveTo(x,y){path.push(['moveTo',x,y]);},
    quadraticCurveTo(x,y,x2,y2){path.push(['quadraticCurveTo',x,y,x2,y2]);},
    rect(x,y,w,h){path=[x,y,w,h];},
    clip(){clip=path;},
    stroke(){
      let g=curves[curveIndex++];
      if(!g){g=new Graphics({eventMode:'none'});curves.push(g);}
      g.clear();
      for(const [method,...coords] of path)g[method](...coords);
      if(!tint.has(strokeStyle))tint.set(strokeStyle,parseInt(strokeStyle.slice(1),16));
      g.stroke({color:tint.get(strokeStyle),width:lineWidth,cap:'round',join:'round'});
      submit(g);
    },
    drawImage(im,...args) {
      const full=imageTexture(im);
      let [sx,sy,sw,sh,x,y,w,h]=args.length===4?[0,0,im.width,im.height,...args]:args;
      if(clip){
        const [cx,cy,cw,ch]=clip, x0=Math.max(x,cx),y0=Math.max(y,cy),x1=Math.min(x+w,cx+cw),y1=Math.min(y+h,cy+ch);
        if(x1<=x0||y1<=y0)return;
        sx+=sw*(x0-x)/w;sy+=sh*(y0-y)/h;
        sw*=((x1-x0)/w);sh*=((y1-y0)/h);
        x=x0;y=y0;w=x1-x0;h=y1-y0;
      }
      let item=sprites[spriteIndex++];
      if(!item){item={sprite:new Sprite({eventMode:'none'}),crop:null};sprites.push(item);}
      const {sprite}=item, cropped=Boolean(sx||sy||sw!==im.width||sh!==im.height);
      if(cropped){
        const pending=item.crop;
        if(!pending||full.source!==pending.source){
          pending?.destroy(false);
          item.crop=new Texture({source:full.source,frame:new Rectangle(sx,sy,sw,sh),dynamic:true});
        }else if(pending.frame.x!==sx||pending.frame.y!==sy||pending.frame.width!==sw||pending.frame.height!==sh){
          pending.frame.set(sx,sy,sw,sh);
          pending.orig.set(0,0,sw,sh);
          pending.updateUvs();
        }
        sprite.texture=item.crop;
      }else sprite.texture=full;
      matrix.append(new Matrix(w/sw,0,0,h/sh,x,y));submit(sprite);
      // Undo local quad placement without modifying logical painter state.
      matrix.append(new Matrix(sw/w,0,0,sh/h,-x*sw/w,-y*sh/h));
    },
  };
  function resize(w,h,ratio){
    dpr=ratio;renderer.resolution=ratio;renderer.resize(w,h);
  }
  function flush() {
    if(lost||disposed)return;
    // Restore painter order without allocating children/textures per animation frame.
    for(let i=0;i<order.length;i++){
      const child=order[i];
      if(stage.children[i]!==child)stage.addChildAt(child,i);
    }
    if(stage.children.length>order.length)stage.removeChildren(order.length,stage.children.length);
    renderer.render({container:stage});drawn++;drawMs=performance.now()-frameBegan;
  }
  function destroy() {
    if(disposed)return;disposed=true;
    canvas.removeEventListener('webglcontextlost',cease);
    stage.removeChildren();
    for(const {sprite,crop} of sprites){sprite.destroy();crop?.destroy(false);}
    for(const g of curves)g.destroy();
    for(const tex of textures.values())tex.destroy(true);
    textures.clear();stage.destroy();renderer.destroy({removeView:true});
  }
  return {canvas,ctx,resize,flush,destroy,stats:()=>({backend:'PixiJS WebGL',pixiVersion:VERSION,gl:version,renderer:info,lost,drawn,submissionMs:drawMs,images:textures.size,spritePool:sprites.length,curvePool:curves.length})};
}
