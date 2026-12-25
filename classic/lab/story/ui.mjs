// واجهة اللعبة الواحدة المرسومة: خشب ونحاس وتطريز. كل قاعدة تحت الصنف ui، فتبقى النسخ المستقلة كما هي
const u = n => `url("${new URL(`ui/${n}.webp`, import.meta.url).href}")`, ALL = ['frame', 'card', 'name_l', 'name_f', 'gold', 'grey', 'plank', 'bow', 'tools', 'med'];
/** ترتيب الرموز في tools.webp، أربعة في الصف */
const TOOL = ['undo', 'reset', 'hint', 'solve', 'home', 'note', 'on', 'moon', 'sun', 'album', 'map', 'next', 'off'];
const at = (i, cols, rows) => `${i % cols * 100 / (cols - 1)}% ${(i / cols | 0) * 100 / (rows - 1)}%`;
export const tool = n => `<i class="ti" style="background-position:${at(TOOL.indexOf(n), 4, 4)}"></i>`;
/** ميدالية التشابتر k من الصفر، و21 القفل */
export const medal = (k, cls = '') => `<i class="md ${cls}" style="background-position:${at(k, 6, 4)}"></i>`;
const pill = (n, w = 24) => `border:1px solid transparent;border-image:${u(n)} 98 fill/${w}px stretch;background:none`, plank = (w = 16) => `border:1px solid transparent;border-image:${u('plank')} 62 fill/${w}px stretch;background:none;box-shadow:none;color:#fff0cf`;
const CSS = `
.ti{display:block;width:46px;height:46px;background:${u('tools')} 0 0/400% 400%;filter:drop-shadow(0 2px 3px #0007)}.md{position:absolute;inset:0;background:${u('med')} 0 0/600% 400%}
.ui button{transition:transform .12s,filter .12s}.ui button:active{transform:scale(.94);filter:brightness(1.1)}
/* مربع الحوار */
.ui .stage{--bw:min(100vw - 12px,580px)}.ui .stage:not(.x) .bx{inset:auto 0 max(env(safe-area-inset-bottom),8px);width:var(--bw);max-width:none;height:max(214px,27%);padding:34px 30px 25px;border:1px solid transparent;border-radius:0;border-image:${u('frame')} 124 132 fill/calc(var(--bw)*.0882) calc(var(--bw)*.0939) stretch;background:none;box-shadow:none;filter:drop-shadow(0 6px 14px #000b)}
.ui .stage .bx::before{display:none}.ui .stage.act:not(.x) .bx{box-shadow:none;filter:drop-shadow(0 0 10px #ffd98cbb)}
.ui .stage:not(.x) b{position:absolute;top:-33px;width:136px;height:62px;min-height:0;padding-top:20px;line-height:36px;font-size:19px;text-align:center!important;opacity:0;pointer-events:none;background:${u('name_l')} 0 0/100% 100%}
.ui .stage .bx.L b{left:20px;opacity:1;color:#3a1f0c}.ui .stage .bx.F b{right:20px;opacity:1;color:#fff6e0;background-image:${u('name_f')}}.ui .stage .bx.T b{right:calc(50% - 68px);opacity:1;color:#3a1f0c;filter:saturate(.35)}
.ui .stage:not(.x) p{margin:0 0 4px}.ui .stage .bx.N:not(.x) p{text-align:center}.ui .stage.act p{padding-top:0}
.ui .stage:not(.x) .go{${pill('gold')};min-width:112px;min-height:48px;color:#3a1c06!important;font-weight:700}.ui .stage.act:not(.x) .go{border-image-source:${u('grey')};color:#2b1a0c!important}.ui .stage .sk{color:#e9d5b0!important}
@media (max-height:700px){.ui .stage:not(.x) .bx{height:206px;padding:30px 28px 22px}}
.ui .inkart button{${pill('gold')};background:none!important;color:#3a1c06!important}
/* اللعب */
.ui.lab .hd{gap:4px}.ui.lab .hd div{${plank()};padding:3px 14px 5px;min-height:46px}.ui.lab .hd div{white-space:nowrap;min-width:0;padding-inline:12px;font-size:clamp(15.5px,4.5vw,19px)}.ui.lab .hd span,.ui.lab .hd small{overflow:hidden;text-overflow:ellipsis}.ui.lab .hd span{display:block}.ui.lab .hd button,.ui.lab .hd button.ls{background:none;box-shadow:none}.ui.lab .hd button{min-width:46px;height:46px}
.ui.lab .ft{${plank(18)};padding:3px 8px 2px;gap:2px}.ui.lab .ft button{width:74px;min-height:66px;gap:1px;font-size:14px}.ui.lab .ft .ti{width:44px;height:44px}
.ui.lab .say span{${plank()};padding:8px 18px;font-size:16px}
.ui.lab .win{inset:auto 0 max(env(safe-area-inset-bottom),8px);--bw:min(100vw - 12px,420px);width:var(--bw);max-width:none;padding:30px 30px 26px;border:1px solid transparent;border-radius:0;border-image:${u('frame')} 124 132 fill/calc(var(--bw)*.0882) calc(var(--bw)*.0939) stretch;background:none;box-shadow:none;color:#fff0cf;filter:drop-shadow(0 8px 20px #000c);text-align:center}
.ui.lab .win button{${pill('grey')};min-height:52px;box-shadow:none;color:#2b1a0c}.ui.lab .win .nx{border-image-source:${u('gold')};color:#3a1c06}
/* الغلاف والخريطة والألبوم */
.ui.st .big{${pill('gold', 29)};min-height:60px;box-shadow:none;color:#3a1c06}.ui.st .p2{border-image-source:${u('grey')};color:#2b1a0c}
.ui.cv .sm{gap:2px}.ui.cv .sm button{display:grid;justify-items:center;gap:2px;min-width:74px;padding:0 4px;font-size:14px;opacity:1}
.ui.st .hd button{background:none;box-shadow:none;padding:0;min-width:46px}.ui.st .hd div{${plank()};padding:0 18px;margin-inline:auto;min-height:46px}
.ui.mp .nd,.ui.mp .nd.dn,.ui.mp .nd.sk,.ui.mp .nd.nw{width:12.4%;background:none;box-shadow:none;animation:none;filter:drop-shadow(0 2px 3px #0008)}
.ui.mp .nd em{position:absolute;z-index:2;top:-9%;left:50%;translate:-50% 0;min-width:24px;height:22px;padding:0 5px;border-radius:11px;background:#4a2413;box-shadow:0 0 0 1.5px #d7a24a;color:#ffeec8;font:700 14px/22px Tajawal,Tahoma,sans-serif}
.ui.mp .nd.lk em{background:#40332d;box-shadow:0 0 0 1.5px #8d7550;color:#d9ccb3}.ui.mp .nd.lk .md{filter:brightness(.86)}.ui.mp .nd.sk .md{filter:grayscale(.75) brightness(.95)}
.ui.mp .nd .bw{position:absolute;z-index:2;left:50%;bottom:-17%;translate:-50% 0;width:42%;aspect-ratio:1;background:${u('bow')} 0 0/100% 100%}
.ui.mp .nd.nw::after{content:"";position:absolute;z-index:-1;inset:-7%;border-radius:50%;background:#ffe9a0;box-shadow:0 0 12px 7px #ffd047,0 0 30px 14px #ffb92e99;animation:gl 1.8s ease-in-out infinite}@keyframes gl{50%{opacity:.55}}
.ui .cd{--w:min(100vw - 28px,350px);inset:auto 0 max(env(safe-area-inset-bottom),8px);width:var(--w);max-width:none;max-height:calc(100% - 16px);padding:calc(var(--w)*.645) calc(var(--w)*.125) calc(var(--w)*.215);border:1px solid transparent;border-radius:0;border-image:${u('card')} 600 210 240 210 fill/calc(var(--w)*.6529) calc(var(--w)*.2285) calc(var(--w)*.2612) stretch;background:none;box-shadow:none;filter:drop-shadow(0 10px 22px #000b);text-align:center;color:#2f1c0f}
.ui .cd .rnd{position:absolute;left:50%;top:calc(var(--w)*.3865);width:calc(var(--w)*.412);aspect-ratio:1;translate:-50% -50%}.ui .cd h2{font-size:25px}.ui .cd p{margin:0 0 10px}.ui .cd p:empty{display:none}
.ui .cd .sc{gap:6px;margin-bottom:8px}.ui .cd .sc button,.night.ui .cd .sc button{min-height:44px;padding:0 12px;border-radius:10px;background:#7a4a1f1c;box-shadow:inset 0 0 0 1.5px #a9793f88;font-size:16px}
.ui .cd .rw{gap:6px}.ui .cd .rw button{${pill('grey')};min-height:52px;padding:0 6px;box-shadow:none;color:#2b1a0c;font-size:16px;white-space:nowrap}.ui .cd .rw .go{border-image-source:${u('gold')};background:none;color:#3a1c06;font-size:19px}.ui .cd .rw .go:not(:only-child){font-size:16px}
.ui .ts span{${plank()};padding:9px 22px}
.ui.ol .nv button,.ui.al .nv button{${pill('gold')};min-width:112px;box-shadow:none;color:#3a1c06}.ui.al .nv button:disabled{border-image-source:${u('grey')};opacity:.75}
@media (prefers-reduced-motion:reduce){.ui *{animation:none!important;transition:none!important}}`;
/** يضع الواجهة في الصفحة ويحمّل صورها مبكرًا */
export function dressUp() { if (document.getElementById('ui-css')) return; const s = document.createElement('style'); s.id = 'ui-css'; s.textContent = CSS; document.head.append(s); for (const n of ALL) new Image().src = new URL(`ui/${n}.webp`, import.meta.url).href; }
