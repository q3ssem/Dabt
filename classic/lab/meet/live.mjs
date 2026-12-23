// المسرح الحي للحوار: طبقة WebGL ترسم المكان والشخصيتين معًا. الوجه صورة واحدة لكل تعبير على قالب واحد، والحياة تشويه خفيف لها:
// رمش، ونظرة، وتنفس، وميل رأس، وفم يتحرك مع الكلام، وشعر ووشاح يتمايلان. ولا يُرسم شيء من جديد.
const VS = 'attribute vec2 p;varying vec2 v;uniform vec4 r;void main(){v=p;vec2 q=r.xy+p*r.zw;gl_Position=vec4(q.x*2.-1.,1.-q.y*2.,0.,1.);}';
const HEAD = 'precision highp float;varying vec2 v;uniform float t;float n1(float x){float i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(fract(sin(i*91.7)*437.5),fract(sin((i+1.)*91.7)*437.5),f);}';
// المكان: صورة أو صورتان يفصلهما شق متعرج. lamp ضوء يتبع الإصبع في العتمة
const BG = HEAD + `uniform sampler2D a,b;uniform vec3 cam;uniform vec2 px,mode;uniform float split,open,dark,ia,ib,fade,shake,flash;uniform vec3 tint;uniform vec4 lamp;
vec3 pic(sampler2D s,float ar,vec2 q){float H=.76*px.y,W=H*ar;W=max(W,px.x*1.04);float h=W/ar;vec2 c=vec2((q.x-px.x*.5)/cam.z+W*.5+cam.x*(6.+16.*q.y/px.y),q.y/cam.z+cam.y*8.+(cam.z-1.)*h*.16);vec2 u=clamp(c/vec2(W,h),.002,.998);if(mode.x>.5){float w=smoothstep(.28,.5,u.y)*smoothstep(.98,.7,u.y);u.y+=sin(t*1.5+u.x*3.)*.0022*w;u.x+=sin(t*.8+u.y*5.)*.0016*w;}return texture2D(s,u).rgb;}
void main(){vec2 q=v*px;q.x+=shake*sin(t*47.)*5.;q.y+=shake*cos(t*39.)*4.;float e=0.,side=1.;vec3 c;
if(split>.01){float y=q.y/px.y,j=(n1(y*9.+3.)-.5)*34.+(n1(y*31.)-.5)*13.;float d=q.x-px.x*.5-j;side=d<0.?0.:1.;c=side<.5?pic(a,ia,q):pic(b,ib,q);float w=2.+open*(9.+7.*n1(y*14.+t*.15));float k=abs(d);vec3 g=side<.5?vec3(1.,.72,.3):vec3(.42,.78,1.);c+=g*exp(-k/(16.+9.*sin(t*1.3+y*7.)))*.62*split*mode.y;c=mix(c,mix(vec3(.05,.04,.09),vec3(1.,.97,.86),mode.y*smoothstep(w,0.,k)),split*smoothstep(w+1.5,w-1.,k));}else c=pic(a,ia,q);
c*=tint*(1.+.035*sin(t*7.1)+.025*sin(t*13.7));float vg=length((v-vec2(.5,.36))*vec2(1.05,.95));c*=1.-smoothstep(.35,.95,vg)*.6;
if(dark>.01){float l=exp(-pow(distance(q,lamp.xy)/lamp.z,2.)*1.5);c*=mix(1.,.07+l*1.35,dark);c+=vec3(1.,.72,.34)*l*.13*dark;}
c*=1.-smoothstep(.54,.72,v.y)*.96;c=mix(c,vec3(1.),flash);gl_FragColor=vec4(c*fade,1.);}`;
// الشخصية: eye عينان، mo الفم، كلها بإحداثيات الصورة. dx التفاتة الرأس
const FG = HEAD + `uniform sampler2D a,b;uniform float mx,blink,talk,br,tilt,nod,alpha,flip,dark,hair,seed;uniform vec4 e1,e2;uniform vec3 mo;uniform vec2 gaze,px,org;uniform vec3 tint,rim;uniform vec4 lamp;
vec2 warp(vec2 u){float n=smoothstep(.56,.38,u.y);vec2 P=vec2(.5,.5);vec2 r=u-P;float A=tilt*n;r=vec2(r.x*cos(A)-r.y*sin(A)*1.167,r.x*sin(A)/1.167+r.y*cos(A));u=mix(u,P+r,n);u.y+=nod*n*.02;
u.y+=br*.0065*(1.-smoothstep(.5,1.,u.y));u.x+=(u.x-.5)*br*-.007*smoothstep(.45,.75,u.y);
float out1=smoothstep(.2,.42,distance(u*vec2(.86,1.),vec2(.55,.26)));u.x+=hair*(sin(t*1.7+u.y*13.+seed)*.0042+sin(t*2.9+u.y*21.)*.002)*out1*(.4+.6*n);
float curl=smoothstep(.735,.77,u.x)*smoothstep(.53,.45,u.y)*(1.-smoothstep(.0,.16,.18-u.y));u.x+=hair*curl*sin(t*2.1+u.y*9.+seed)*.006;
for(int i=0;i<2;i++){vec4 e=i==0?e1:e2;vec2 d=(u-e.xy)/e.zw;u-=gaze*exp(-dot(d,d)*1.6)*(1.-blink)*e.zw;}return u;}
vec4 pic(vec2 u){return mix(texture2D(a,u),texture2D(b,u),mx);}
// الجفن: بشرة من أسفل العين تنزل بقوس وعلى حافتها رمش. والفم: بيضة داكنة تتسع مع الكلام
vec4 face(vec4 c,vec2 u){if(blink>.02)for(int i=0;i<2;i++){vec4 e=i==0?e1:e2;vec2 d=(u-e.xy)/e.zw;float w=1.16-abs(d.x);if(w<=0.||abs(d.y)>1.5)continue;float h=1.12*sqrt(max(0.,1.-d.x*d.x/1.35));float top=-h*1.02,low=h*.62,edge=mix(top,low,blink);vec4 k=pic(vec2(e1.x+e1.z*.1,e1.y+e1.w*2.1));float on=smoothstep(top-.12,top+.05,d.y)*smoothstep(edge+.05,edge-.05,d.y);c=mix(c,vec4(k.rgb*.965,1.),on*c.a);float ln=smoothstep(.2,.09,abs(d.y-edge))*smoothstep(0.,.16,w);c.rgb=mix(c.rgb,vec3(.17,.08,.05),ln*c.a);float un=smoothstep(low+.02,low+.12,d.y)*smoothstep(h*1.12,h*.95,d.y)*smoothstep(.6,1.,blink);c=mix(c,vec4(k.rgb,1.),un*c.a);}
if(talk>.02){vec2 d=(u-mo.xy)/vec2(mo.z*(.5-.08*talk),.0045+.0135*talk);float r=length(d);c.rgb=mix(c.rgb,mix(vec3(.42,.13,.1),vec3(.2,.07,.05),smoothstep(.62,.82,r)),smoothstep(1.06,.94,r)*c.a*smoothstep(.02,.2,talk));}return c;}
void main(){vec2 u=v;if(flip>.5)u.x=1.-u.x;u=warp(u);vec4 c=face(pic(u),u);if(u.x<0.||u.x>1.||u.y<0.||u.y>.995)c=vec4(0.);vec2 q=org+v*px;
float s=flip>.5?1.:-1.;float ed=c.a*(1.-mix(texture2D(a,u+vec2(-.011,-.007)),texture2D(b,u+vec2(-.011,-.007)),mx).a);c.rgb*=tint;c.rgb+=rim*ed*.85;
if(dark>.01){float l=exp(-pow(distance(q,lamp.xy)/lamp.z,2.)*1.4);c.rgb*=mix(1.,.05+l*1.3,dark);}c.rgb*=1.-smoothstep(.72,.97,v.y)*.75;c*=1.-smoothstep(.93,1.,v.y);gl_FragColor=c*alpha;}`;
export const FACE = { L: { e1: [.579, .261, .052, .040], e2: [.701, .26, .03, .036], mo: [.659, .371, .05], big: 1.18 }, F: { e1: [.592, .257, .05, .036], e2: [.706, .256, .026, .033], mo: [.655, .382, .05], big: 1.22 } };
const cache = new Map(), load = src => { if (!cache.has(src)) cache.set(src, new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => { cache.delete(src); no(Error(src)); }; i.src = src; })); return cache.get(src); };
export const picture = load;
/** يفتح طبقة الرسم. يعيد null إن لم يدعمها الجهاز، فيُرسم المشهد ثابتًا */
export function layer(cv) {
  const g = cv.getContext('webgl', { premultipliedAlpha: true, alpha: false, antialias: false }); if (!g) return flat(cv); const tex = new Map(), U = {};
  const prog = (n, fs) => { const p = g.createProgram(); for (const [k, s] of [[g.VERTEX_SHADER, VS], [g.FRAGMENT_SHADER, fs]]) { const o = g.createShader(k); g.shaderSource(o, s); g.compileShader(o); if (!g.getShaderParameter(o, g.COMPILE_STATUS)) throw Error(n + ' ' + g.getShaderInfoLog(o)); g.attachShader(p, o); } g.bindAttribLocation(p, 0, 'p'); g.linkProgram(p); const u = {}; for (let i = g.getProgramParameter(p, g.ACTIVE_UNIFORMS); i--;) { const a = g.getActiveUniform(p, i); u[a.name] = [g.getUniformLocation(p, a.name), a.type]; } U[n] = u; return p; };
  let bg, fg; try { bg = prog('bg', BG); fg = prog('fg', FG); } catch (e) { console.warn(e); return flat(cv); } const buf = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, buf); g.bufferData(g.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0); g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  const T = i => { let x = tex.get(i); if (!x) { x = g.createTexture(); g.bindTexture(g.TEXTURE_2D, x); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, i); for (const [k, v] of [[g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, k, v); tex.set(i, x); } return x; };
  const set = (n, o) => { for (const k in o) { const q = U[n][k]; if (!q) continue; const [l, ty] = q, v = o[k]; ty === g.FLOAT ? g.uniform1f(l, v) : ty === g.FLOAT_VEC2 ? g.uniform2fv(l, v) : ty === g.FLOAT_VEC3 ? g.uniform3fv(l, v) : ty === g.FLOAT_VEC4 ? g.uniform4fv(l, v) : 0; } }, run = (p, n, A, B, o) => { g.useProgram(p); const ta = T(A), tb = T(B); g.activeTexture(g.TEXTURE1); g.bindTexture(g.TEXTURE_2D, tb); g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, ta); g.uniform1i(U[n].a[0], 0); if (U[n].b) g.uniform1i(U[n].b[0], 1); set(n, o); g.drawArrays(g.TRIANGLE_STRIP, 0, 4); };
  return { live: true, size(w, h) { g.viewport(0, 0, w, h); }, warm(...l) { l.forEach(T); }, back(A, B, o) { run(bg, 'bg', A, B, { r: [0, 0, 1, 1], ia: A.width / A.height, ib: B.width / B.height, ...o }); }, body(A, B, o) { run(fg, 'fg', A, B, o); }, close() { tex.forEach(x => g.deleteTexture(x)); g.getExtension('WEBGL_lose_context')?.loseContext(); } };
}
/** بلا WebGL: المكان والوجهان ثابتان */
function flat(cv) {
  const g = cv.getContext('2d'); if (!g) return { size() {}, warm() {}, back() {}, body() {}, close() {} }; let W = 1, H = 1; return { live: false, size(w, h) { W = w; H = h; }, warm() {}, close() {},
    back(A, B, o) { const put = i => { const h = Math.max(H * .76, W * i.height / i.width), w = h * i.width / i.height; g.drawImage(i, (W - w) / 2, 0, w, h); }; g.fillStyle = '#140e0b'; g.fillRect(0, 0, W, H); put(A); if (o.split > .01) { g.save(); g.beginPath(); g.rect(W / 2, 0, W, H); g.clip(); put(B); g.restore(); } const q = g.createLinearGradient(0, H * .54, 0, H * .72); q.addColorStop(0, '#140e0b00'); q.addColorStop(1, '#140e0b'); g.fillStyle = q; g.fillRect(0, 0, W, H); g.fillStyle = `rgba(0,0,0,${1 - o.fade + o.dark * .5})`; g.fillRect(0, 0, W, H); },
    body(A, B, o) { const [x, y, w, h] = o.r; g.save(); g.globalAlpha = o.alpha; g.translate(x * W + (o.flip ? w * W : 0), y * H); g.scale(o.flip ? -1 : 1, 1); g.drawImage(o.mx > .5 ? B : A, 0, 0, w * W, h * H); g.restore(); } };
}
