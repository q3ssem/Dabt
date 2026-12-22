// Look and markup of the coast puzzles, used by their own page and by any page that hosts them.
export const css = `/* the same tokens, header and buttons as the city puzzles; --sat and --sab keep clear of the phone's edges */
:root,:host{--sat:env(safe-area-inset-top);--sab:env(safe-area-inset-bottom);--s:1;--ox:0px;--oy:0px;--bg:#f8f1e2;--ink:#2c2621;--soft:#6a5f53;--line:#dccbaa;--sea:#0b6f70;--seaink:#fff;--clay:#b84f2e;--gold:#b8791a;--paper:#fffaf0;color-scheme:light}
:root[data-t=night],:host([data-t=night]){--bg:#10222c;--ink:#f6ecd8;--soft:#b9baac;--line:#345160;--sea:#59c3ba;--seaink:#0c1f26;--clay:#f09a76;--gold:#f0bf60;--paper:#19323d;color-scheme:dark}
*{box-sizing:border-box;min-width:0;-webkit-tap-highlight-color:transparent}
body,:host{margin:0;background:var(--bg);color:var(--ink);font:400 16px/1.5 T,Tahoma,sans-serif;overflow-x:clip;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}
button{font:inherit;color:inherit;background:none;border:0;padding:0;cursor:pointer;touch-action:manipulation}
button:focus-visible{outline:3px solid var(--gold);outline-offset:2px;border-radius:12px}
[hidden]{display:none!important}
.top{position:relative;height:calc(var(--sat) + 172px);padding:calc(var(--sat) + 14px) 18px 0;color:#fff;background:#0a5f66 center 40%/cover}
.top::before{content:"";position:absolute;inset:0;background:linear-gradient(#0b2a3099,#0b2a3033 45%,#0b2a3099)}
.top::after{content:"";position:absolute;inset:auto 0 -1px;height:24px;background:var(--bg);border-radius:24px 24px 0 0}
.top>*{position:relative;z-index:1}
.top .r{display:flex;justify-content:space-between;align-items:center}
.top .r button{min-width:44px;height:44px;padding:0 16px;border-radius:22px;background:#06262ccc;font-weight:700}
.top .r button.ic{padding:0;width:44px;display:grid;place-items:center}
.top h1{margin:16px 0 0;font-size:32px;line-height:1.1;text-shadow:0 2px 10px #000a}
.top p{margin:4px 0 0;font-size:16px;line-height:1.35;text-shadow:0 1px 6px #000c}
main{max-width:560px;margin:auto;padding:10px 16px calc(var(--sab) + 28px)}
.rows{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:26px 14px;margin-top:10px}
.rows button{display:grid;justify-items:center;align-content:start;gap:8px;text-align:center}
.rows img{width:100%;height:118px;object-fit:cover;border-radius:20px;flex:none}
.rows b{display:block;font-size:20px;line-height:1.3;color:var(--ink)}.rows span{color:var(--soft);font-size:15px;line-height:1.4}
.list{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:20px 6px}
.list button{display:grid;justify-items:center;gap:2px;font-size:15px;line-height:1.3;min-height:108px;align-content:start}
.list canvas{width:76px;height:94px}
.list h2{grid-column:1/-1;margin:14px 6px 2px;font-size:22px;line-height:1.2}.list h2:first-child{margin-top:0}
.list small{color:var(--soft);font-size:13px;font-variant-numeric:tabular-nums}.list .ok small{color:var(--sea);font-weight:700}
.list .cur small{color:var(--clay);font-weight:700}
@media(prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important}}
#play{position:fixed;inset:0;overflow:hidden;background:#2b6a72;touch-action:none}
#play>canvas{position:absolute;inset:0;width:100%;height:100%;touch-action:none}
.hd{position:absolute;inset:0 0 auto;z-index:5;display:flex;align-items:flex-start;justify-content:space-between;padding:max(calc(var(--sat) + 2px),calc(var(--s)*52px)) max(10px,calc(var(--ox) + 4px)) 0;color:#fff;pointer-events:none}
.hd button{pointer-events:auto;width:44px;height:44px;border-radius:50%;background:#07222bb8;display:grid;place-items:center;font-weight:700;font-size:20px}
.hd div{display:flex;gap:8px;align-items:center}
.hd span{font-weight:700;font-size:15px;line-height:1.25;padding:4px 14px 3px;border-radius:22px;background:#07222bb8}.hd span b{font-weight:700}
.hd small{display:block;font-weight:400;font-size:13.5px;font-variant-numeric:tabular-nums}
#tools{position:absolute;z-index:5;top:calc(var(--oy) + var(--s)*863px);left:50%;transform:translate(-50%,-50%);width:min(100%,calc(var(--s)*410px));display:flex;justify-content:space-evenly;align-items:center;direction:ltr;pointer-events:none}
#tools button{pointer-events:auto;width:max(46px,calc(var(--s)*56px));height:max(46px,calc(var(--s)*64px));display:grid;place-items:center;align-content:center}
#tools svg{width:max(32px,calc(var(--s)*38px));height:auto}#tools [data-tool=own] svg{width:max(34px,calc(var(--s)*44px))}
#tools button:active svg{transform:scale(.86)}
#tools span{font-weight:700;font-size:14px;line-height:1.1;color:#fff8e6;text-shadow:0 0 4px #1c0f05,0 1px 3px #1c0f05}
#tools.dark span{color:#3f2715;text-shadow:0 0 4px #fff3d6,0 0 3px #fff3d6,0 0 2px #fff3d6}
#tools .flash{animation:fl .45s 5 alternate}@keyframes fl{to{transform:scale(1.22)}}
#say{position:absolute;z-index:6;inset-inline:14px;top:calc(var(--oy) + var(--s)*822px);transform:translateY(-100%);text-align:center;font-weight:700;font-size:15px;line-height:1.35;pointer-events:none;transition:opacity .25s;opacity:0}
#play.high #say{top:calc(var(--oy) + var(--s)*149px)}
#say span{display:inline-block;padding:6px 15px;border-radius:16px;background:#241a12ea;color:#fff6e2;max-width:360px}
.sheet{position:absolute;inset:auto 14px max(16px,var(--sab));z-index:9;max-width:404px;margin:auto;padding:20px;border-radius:26px;background:var(--paper);color:var(--ink);text-align:center;box-shadow:0 14px 44px #0009;animation:up .34s cubic-bezier(.2,1.2,.4,1)}
@keyframes up{from{transform:translateY(60px);opacity:0}}
.sheet>b{display:block;font-size:24px;line-height:1.3}.sheet p{margin:6px 0 0;line-height:1.55}#wn{font-size:17px;color:var(--clay);font-weight:700}#wn:empty{display:none}#wn:not(:empty)+p{color:var(--soft);font-size:15px}
.bs{display:flex;gap:10px;margin-top:16px}
.btn{flex:1;min-height:50px;border-radius:16px;background:var(--sea);color:var(--seaink);font-weight:700}
.btn.two{background:none;box-shadow:inset 0 0 0 2px var(--line);color:var(--ink)}
#wait{position:absolute;inset:0;display:grid;place-items:center;color:#fff;font-weight:700;background:#1d5a63;z-index:8}`;
export const html = `<div id="home"></div>
<div id="play" hidden>
  <canvas id="back"></canvas><canvas id="front"></canvas>
  <div class="hd"><div><button id="out" aria-label="رجوع إلى المراحل"></button><span><b id="ttl"></b><small id="cnt"></small></span></div><button id="ask" aria-label="طريقة اللعب">؟</button></div>
  <div id="say" role="status"></div>
  <div id="tools"></div>
  <div class="sheet" id="win" hidden><b id="wt"></b><p id="wn"></p><p id="ws"></p><div class="bs"><button class="btn" id="nx">المرحلة التالية</button><button class="btn two" id="ag">إعادة اللعب</button></div></div>
  <div class="sheet" id="how" hidden><b id="hn"></b><div id="ht"></div><div class="bs"><button class="btn" id="ok">فهمت</button><button class="btn two" id="sv">شاهد الحل</button></div></div>
  <div id="wait">جارٍ فرش الألوان…</div>
</div>`;
let app = null;
/** open one puzzle's list inside another page: el is an empty element, base the way to this folder, leave runs on the back button */
export async function show({ el, base, id, leave }) {
  if (!app) { const shadow = el.attachShadow({ mode: 'open' }); shadow.innerHTML = `<style>:host{display:block;min-height:100dvh}:host([hidden]){display:none}${css}</style>${html}`; self.coastHost = { el, base, shadow, leave }; app = import('./app.js'); }
  (await app).openList(id);
}
