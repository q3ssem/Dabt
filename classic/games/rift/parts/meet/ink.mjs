// لوحة الحبر: ترسمها الريشة أمام اللاعب. المرحلة 1 خطوط، و2 تظليل، و3 يسيل اللون من تحت إصبعه، و0 الثلاث متصلة. يولّد ملفاتها gen/ink.py
const CSS = `.inkart{position:absolute;inset:0;z-index:8;background:#efe4ca;overflow:hidden;touch-action:none;outline:0;-webkit-user-select:none;user-select:none;opacity:0;transition:opacity .7s}.inkart.on{opacity:1}
.inkart canvas,.inkart img{position:absolute;inset:0;width:100%;height:100%}.inkart img{object-fit:cover}
.inkart p{position:absolute;inset:auto 24px calc(max(var(--sbottom,env(safe-area-inset-bottom)),18px) + 66px);margin:0;text-align:center;font-size:20px;font-weight:700;color:#fff8e6;text-shadow:0 1px 3px #000,0 0 12px #000,0 0 22px #000;opacity:0;transition:opacity .6s;pointer-events:none}.inkart p.on{opacity:1}
.inkart button{position:absolute;inset:auto 0 max(var(--sbottom,env(safe-area-inset-bottom)),18px);margin:auto;width:max-content;min-width:132px;min-height:50px;padding:0 26px;border-radius:16px;font-size:18px;font-weight:700;background:#1c120ce0!important;color:#fff4dc!important;opacity:0;pointer-events:none;transition:opacity .6s}.inkart button.on{opacity:1;pointer-events:auto}
@media (prefers-reduced-motion:reduce){.inkart,.inkart *{transition:none!important}}`;
const VS = 'attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}', FS = `precision highp float;varying vec2 v;uniform sampler2D C,I,T;uniform vec4 fit;uniform vec4 k;uniform vec3 drop[7];uniform float t;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float fb(vec2 p){return n(p)*.55+n(p*2.3+4.)*.29+n(p*5.1+9.)*.16;}
void main(){vec2 u=vec2(v.x,1.-v.y);u=(u-.5)*fit.xy+fit.zw;vec2 a=vec2(u.x,u.y*1.5);float g=n(u*vec2(900.,1350.))*.028+fb(u*7.)*.03;vec3 paper=vec3(.952,.905,.812)-g;
if(u.x<0.||u.x>1.||u.y<0.||u.y>1.){gl_FragColor=vec4(paper,1.);return;}
float full=texture2D(I,vec2(u.x*.4995,u.y)).r,line=texture2D(I,vec2(.5005+u.x*.4995,u.y)).r,o=texture2D(T,u).r+(n(a*90.)-.5)*.012;
float dl=smoothstep(o-.004,o+.012,k.x*1.03-.008),ds=smoothstep(0.,.2,k.y*1.25-(o*.75+fb(a*9.)*.3));float ink=max(line*dl,full*ds);
float wet=(1.-smoothstep(0.,.035,abs(k.x*1.03-.008-o)))*line*step(.001,k.x)*step(k.x,.999);
vec3 c=mix(paper,vec3(.094,.08,.074),clamp(ink*(.94+.06*n(a*300.))+wet*.25,0.,1.));
float m=9.;float w=(fb(a*5.)-.5)*.26+(fb(a*19.)-.5)*.07;for(int i=0;i<7;i++){if(drop[i].z<=0.)continue;m=min(m,distance(a,vec2(drop[i].x,drop[i].y*1.5))+w-drop[i].z);}
float f=smoothstep(.012,-.05,m),rim=smoothstep(.03,0.,abs(m+.012))*(1.-k.z);vec3 col=texture2D(C,u).rgb;f=max(f,k.z);c=mix(c,col,f);c*=1.-rim*.2;gl_FragColor=vec4(c,1.);}`;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), ease = x => x * x * (3 - 2 * x), load = u => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = u; });
/** host، وurl مسار اللوحة بلا لاحقة، وstep من 1 إلى 3، وsnd أصوات اللعبة، وgo نص الزر */
export async function inkArt(host, { url, step = 3, snd, go = 'أكمل', label = 'لوحة حبر' }) {
  let A; try { A = await Promise.all(['.webp', '_i.webp', '_t.webp'].map(x => load(url + x))); } catch { return; } if (!host.isConnected) return;
  if (!document.getElementById('ink-css')) { const s = document.createElement('style'); s.id = 'ink-css'; s.textContent = CSS; document.head.append(s); }
  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, el = document.createElement('div'); el.className = 'inkart tale'; el.tabIndex = -1; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', label); el.innerHTML = `<canvas></canvas><p>المس الورق ليسيل اللون</p><button>${go}</button>`; host.append(el);
  const cv = el.querySelector('canvas'), btn = el.querySelector('button'), tip = el.querySelector('p'), gl = cv.getContext('webgl', { alpha: false, antialias: false }); let raf = 0, dead = false, done, prev = 0, t = 0, drops = [], auto = 0, full = 0, U = {}, end = false, scr = 0;
  const all = !step, shade = all || step === 2, tint = all || step === 3, K = { x: step > 1 ? 1 : 0, y: step > 2 ? 1 : 0 }; let since = 0; if (calm) { K.x = 1; K.y = step !== 1 ? 1 : 0; full = tint ? 1 : 0; }
  const out = new Promise(r => { done = r; }), stop = () => { if (dead) return; dead = true; cancelAnimationFrame(raf); ro.disconnect(); snd?.stop?.('scrape'); gl?.getExtension('WEBGL_lose_context')?.loseContext(); el.remove(); done(); }; el.stop = stop;
  const show = () => { if (end) return; end = true; btn.classList.add('on'); tip.classList.remove('on'); btn.focus({ preventScroll: true }); };
  const size = () => { const q = Math.min(2, devicePixelRatio || 1); cv.width = el.clientWidth * q; cv.height = el.clientHeight * q; gl?.viewport(0, 0, cv.width, cv.height); }, ro = new ResizeObserver(size); ro.observe(el); size();
  /** أي جزء من اللوحة على الشاشة: تملؤها طولًا، وعلى الشاشة العريضة تظهر كاملة على الورق */
  const fit = () => { const a = el.clientWidth / el.clientHeight, z = 1.07 - .07 * ease(clamp(t / 9)), sx = a * 1.5; return sx <= 1 ? [sx / z, 1 / z, .5, .5 + .012 * (z - 1) / .07] : [sx, 1, .5, .5]; };
  if (gl) {
    const sh = (T, s) => { const x = gl.createShader(T); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(x)); return x; }, P = gl.createProgram(); gl.attachShader(P, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(P, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(P); gl.useProgram(P);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const p = gl.getAttribLocation(P, 'p'); gl.enableVertexAttribArray(p); gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);
    A.forEach((im, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im); for (const [a, b] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, a, b); gl.uniform1i(gl.getUniformLocation(P, 'CIT'[i]), i); });
    for (const n of ['fit', 'k', 'drop', 't']) U[n] = gl.getUniformLocation(P, n);
  } else { cv.replaceWith(A[0]); show(); }
  const pour = (x, y, v = .2) => { if (drops.length < 7) { drops.push([x, y, .001, v]); snd?.tone?.(330 + drops.length * 55, .9, .05); snd?.tone?.(660 + drops.length * 110, .5, .02, .08); } };
  el.onpointerdown = e => { if (e.target === btn) return; if (tint && K.y === 1 && K.x === 1 && gl && !end) { const b = el.getBoundingClientRect(), f = fit(); tip.classList.remove('on'); pour(((e.clientX - b.x) / b.width - .5) * f[0] + f[2], ((e.clientY - b.y) / b.height - .5) * f[1] + f[3]); auto = Math.max(auto, 1); } else if (!end && gl) { K.x = 1; if (shade) K.y = 1; } }; // لمسة تكمل الرسم فورًا
  btn.onclick = stop; el.onkeydown = e => { if (e.key === 'Escape') stop(); };
  function frame(now) {
    if (dead) return; raf = requestAnimationFrame(frame); const dt = clamp((now - prev) / 1000, .001, .05); prev = now; t += dt; const pen = K.x < 1 || shade && K.y < 1;
    if (t > .5) { if (K.x < 1) K.x = Math.min(1, K.x + dt / (all ? 5.5 : 7)); else if (shade && K.y < 1) K.y = Math.min(1, K.y + dt / (all ? 3.6 : 4.5)); } if (!pen) since += dt;
    scr -= dt; if (pen && t > .5 && scr < 0) { scr = .11 + Math.random() * .2; snd?.cut?.('scrape', { from: Math.random() * .6, len: .07 + Math.random() * .12, vol: K.x === 1 ? .07 : .1, rate: 2.1 + Math.random() * .8 }); }
    if (!tint) { if (!pen && !end) show(); } else if (pen) ; else if (!full && since > (all ? .5 : 1)) { tip.classList.toggle('on', !drops.length); auto += dt; if (!drops.length && auto > 3.4) pour(.5, .3, .15); if (drops.length && auto > 3.2 + drops.length * 1.1 && drops.length < 5) pour([.3, .75, .2, .8, .5][drops.length], [.62, .5, .2, .85, .9][drops.length], .15); for (const d of drops) d[2] += dt * d[3] * (1 + d[2] * .9); if (drops[0]?.[2] > 1.25 || drops.length > 2 && Math.min(...drops.slice(0, 3).map(d => d[2])) > .75) full = .001; } else if (full && full < 1) { for (const d of drops) d[2] += dt * .3; full = Math.min(1, full + dt / 1.6); if (full === 1) { [392, 494, 587, 784].forEach((f, i) => snd?.tone?.(f, 1.2, .06, i * .11)); } } else if (full === 1) show();
    gl.uniform4f(U.fit, ...fit()); gl.uniform4f(U.k, ease(K.x) * .35 + K.x * .65, K.y, ease(full), 0); gl.uniform1f(U.t, t); const D = new Float32Array(21); drops.forEach((d, i) => D.set(d.slice(0, 3), i * 3)); gl.uniform3fv(U.drop, D); gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  el.probe = { get end() { return end; }, get k() { return [K.x, K.y, full]; } }; requestAnimationFrame(now => { prev = now; el.classList.add('on'); if (gl) frame(now); }); return out;
}
