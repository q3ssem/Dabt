// واجهة اللعبة الواحدة المرسومة: خشب ونحاس وتطريز. كل قاعدة تحت الصنف ui، فتبقى النسخ المستقلة كما هي
const u = n => `url("${new URL(`ui/${n}.webp`, import.meta.url).href}")`, ALL = ['frame', 'card', 'name_l', 'name_f', 'gold', 'grey', 'plank', 'bow', 'tools', 'med', 'header', 'footer', 'chain', 'say', 'orn', 'seal'];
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
/* اللافتة المنحوتة: قطعة واحدة معلّقة بسلسلتين، والعنوان وسطها وزر في كل طرف */
.ui.lab{--hw:min(100vw - 8px,51dvh,440px)}.ui.st{--hw:min(82vw,41dvh,400px)}
.ui.lab .hd,.ui.st .hd{--dy:0px;inset:max(env(safe-area-inset-top),0px) 0 auto;margin:var(--dy) auto 0;width:var(--hw);height:calc(var(--hw)*.307);display:block;background:${u('header')} 0 0/100% 100%;filter:drop-shadow(0 4px 7px #0009);z-index:3}
.ui.lab .hd{--dy:clamp(2px,(100dvh - 650px)*.13,20px)}.ui .hd::before,.ui .hd::after{content:"";position:absolute;bottom:86%;width:4.4%;height:90px;background:${u('chain')} center bottom/100% auto repeat-y}.ui .hd::before{left:25.1%}.ui .hd::after{right:25.1%}
.ui.lab .hd div,.ui.st .hd div{position:absolute;left:24%;top:38.5%;width:52%;height:42%;margin:0;padding:0;min-height:0;border:0;background:none;box-shadow:none;display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;color:#fff0cf;white-space:nowrap;font-size:calc(var(--hw)*.05);line-height:1.2}.ui.st .hd div{font-size:calc(var(--hw)*.062)}.ui.lab .hd small{font-size:max(12.5px,calc(var(--hw)*.0365));line-height:1.3;opacity:.92}
.ui.lab .hd button,.ui.st .hd button{position:absolute;top:60.3%;width:16.5%;min-width:0;height:auto;aspect-ratio:1;min-height:0;padding:0;border-radius:50%;background:none;box-shadow:none;translate:-50% -50%;display:block}.ui .hd button::before{content:"";position:absolute;inset:-7px}.ui .hd button .ti{position:absolute;inset:0;width:100%;height:100%;filter:none}
.ui .hd .hm,.ui .hd .bk{left:91.7%}.ui .hd .mu,.ui .hd .alb{left:8.3%}.ui.lab .hd .th,.ui.lab .hd .ls{display:none}
/* البيت الخشبي: اللافتة والأزرار داخل الرسمة نفسها، ومواضعها بنقاط اللعبة × --sc */
.ui.lab.house .hd,.ui.lab.house .ft{--hw:calc(var(--sc)*430);inset:0 auto auto 0;margin:0;width:calc(var(--sc)*430);height:calc(var(--sc)*110);translate:var(--ox) var(--oy);background:none;filter:none}.ui.lab.house{overflow:clip}.ui.lab.house .ft{height:calc(var(--sc)*103);translate:var(--ox) calc(var(--oy) + var(--sc)*706)}.ui.lab.house .hd::before,.ui.lab.house .hd::after,.ui.lab.house .ft::after{display:none}
.ui.lab.house .hd div{left:21.5%;top:32.5%;width:57%;height:51%;font-size:calc(var(--sc)*23)}.ui.lab.house .hd small{font-size:max(13px,calc(var(--sc)*16.5))}.ui.lab.house .hd button{top:58.8%;width:12.2%}.ui.lab.house .hd .hm{left:91.2%}.ui.lab.house .hd .mu{left:8.7%}
.ui.lab.house .ft button{top:0;width:21%;height:100%}.ui.lab.house .ft button:nth-child(1){left:86.7%}.ui.lab.house .ft button:nth-child(2){left:62.3%}.ui.lab.house .ft button:nth-child(3){left:37.75%}.ui.lab.house .ft button:nth-child(4){left:13.2%}.ui.lab.house .ft .ti{top:41.8%;width:calc(var(--sc)*46)}.ui.lab.house .ft span{inset:calc(var(--sc)*76) 0 auto;height:calc(var(--sc)*19);font-size:max(12.5px,calc(var(--sc)*15.5))}.ui.lab.house .ft button:nth-child(1) span{translate:-4% 0}.ui.lab.house .ft button:nth-child(4) span{translate:6% 0}
.ui.lab.house .say{inset:calc(var(--oy) + var(--sc)*102) 8px auto}
/* المنضدة المنحوتة */
.ui.lab .ft{inset:auto 0 env(safe-area-inset-bottom);width:var(--hw);max-width:none;height:calc(var(--hw)*.3178);margin:0 auto;padding:0;border:0;border-radius:0;background:${u('footer')} 0 0/100% 100%;box-shadow:none;filter:drop-shadow(0 -2px 9px #0008);display:block}.ui.lab .ft::after{content:"";position:absolute;inset:99% -50vw auto;height:60px;background:#2b150b}
.ui.lab .ft button{position:absolute;top:17%;width:24%;height:74%;min-height:0;translate:-50% 0;padding:0;display:block;color:#fff0cf}.ui.lab .ft button:nth-child(1){left:86.7%}.ui.lab .ft button:nth-child(2){left:62.4%}.ui.lab .ft button:nth-child(3){left:37.7%}.ui.lab .ft button:nth-child(4){left:13.3%}
.ui.lab .ft .ti{position:absolute;left:50%;top:34.7%;width:59%;height:auto;aspect-ratio:1;translate:-50% -50%;filter:none}.ui.lab .ft span{position:absolute;inset:72% 0 0;display:grid;place-items:center;font-size:max(12.5px,calc(var(--hw)*.0385));line-height:1}
.ui.lab .say{inset:calc(max(env(safe-area-inset-top),0px) + var(--hw)*.307 + 14px) 8px auto}.ui.lab .say span,.ui .ts span{border:1px solid transparent;border-radius:0;border-image:${u('say')} 80 118 fill/25px 37px stretch;background:none;box-shadow:none;color:#fff0cf;padding:13px 38px 14px;font-size:16px;line-height:1.45;filter:drop-shadow(0 3px 6px #000a)}
.ui.lab .win{inset:auto 0 max(env(safe-area-inset-bottom),8px);--bw:min(100vw - 12px,420px);width:var(--bw);max-width:none;padding:30px 30px 26px;border:1px solid transparent;border-radius:0;border-image:${u('frame')} 124 132 fill/calc(var(--bw)*.0882) calc(var(--bw)*.0939) stretch;background:none;box-shadow:none;color:#fff0cf;filter:drop-shadow(0 8px 20px #000c);text-align:center}
.ui.lab .win button{${pill('grey')};min-height:52px;box-shadow:none;color:#2b1a0c}.ui.lab .win .nx{border-image-source:${u('gold')};color:#3a1c06}
.ui.lab .win{padding-top:58px}.ui.lab .win::before{content:"";position:absolute;left:50%;top:-44px;width:96px;height:96px;margin-left:-48px;background:${u('seal')} 0 0/100% 100%;filter:drop-shadow(0 3px 5px #0009);animation:sl .5s .12s cubic-bezier(.3,1.5,.5,1) backwards}@keyframes sl{0%{transform:scale(2.3) rotate(-24deg);opacity:0}60%{opacity:1}}.ui.lab .win b::after{content:"";display:block;height:34px;margin:3px auto 0;background:${u('orn')} center/auto 100% no-repeat}
/* الغلاف والخريطة والألبوم */
.ui.st .big{${pill('gold', 29)};min-height:60px;box-shadow:none;color:#3a1c06}.ui.st .p2{border-image-source:${u('grey')};color:#2b1a0c}
.ui.cv .sm{gap:2px}.ui.cv .sm button{display:grid;justify-items:center;gap:2px;min-width:74px;padding:0 4px;font-size:14px;opacity:1}
.ui.mp .nd,.ui.mp .nd.dn,.ui.mp .nd.sk,.ui.mp .nd.nw{width:12.4%;background:none;box-shadow:none;animation:none;filter:drop-shadow(0 2px 3px #0008)}
.ui.mp .nd em{position:absolute;z-index:2;top:-9%;left:50%;translate:-50% 0;min-width:24px;height:22px;padding:0 5px;border-radius:11px;background:#4a2413;box-shadow:0 0 0 1.5px #d7a24a;color:#ffeec8;font:700 14px/22px Tajawal,Tahoma,sans-serif}
.ui.mp .nd.lk em{background:#40332d;box-shadow:0 0 0 1.5px #8d7550;color:#d9ccb3}.ui.mp .nd.lk .md{filter:brightness(.86)}.ui.mp .nd.sk .md{filter:grayscale(.75) brightness(.95)}
.ui.mp .nd .bw{position:absolute;z-index:2;left:50%;bottom:-17%;translate:-50% 0;width:42%;aspect-ratio:1;background:${u('bow')} 0 0/100% 100%}
.ui.mp .nd.nw::after{content:"";position:absolute;z-index:-1;inset:-7%;border-radius:50%;background:#ffe9a0;box-shadow:0 0 12px 7px #ffd047,0 0 30px 14px #ffb92e99;animation:gl 1.8s ease-in-out infinite}@keyframes gl{50%{opacity:.55}}
.ui .cd{--w:min(100vw - 28px,350px);inset:auto 0 max(env(safe-area-inset-bottom),8px);width:var(--w);max-width:none;max-height:calc(100% - 16px);padding:calc(var(--w)*.645) calc(var(--w)*.125) calc(var(--w)*.215);border:1px solid transparent;border-radius:0;border-image:${u('card')} 600 210 240 210 fill/calc(var(--w)*.6529) calc(var(--w)*.2285) calc(var(--w)*.2612) stretch;background:none;box-shadow:none;filter:drop-shadow(0 10px 22px #000b);text-align:center;color:#2f1c0f}
.ui .cd .rnd{position:absolute;left:50%;top:calc(var(--w)*.3865);width:calc(var(--w)*.412);aspect-ratio:1;translate:-50% -50%}.ui .cd h2{font-size:25px}.ui .cd p{margin:0 0 10px}.ui .cd p:empty{display:none}
.ui .cd .sc{gap:6px;margin-bottom:8px}.ui .cd .sc button,.night.ui .cd .sc button{min-height:44px;padding:0 12px;border-radius:10px;background:#7a4a1f1c;box-shadow:inset 0 0 0 1.5px #a9793f88;font-size:16px}
.ui .cd .rw{gap:6px}.ui .cd .rw button{${pill('grey')};min-height:52px;padding:0 6px;box-shadow:none;color:#2b1a0c;font-size:16px;white-space:nowrap}.ui .cd .rw .go{border-image-source:${u('gold')};background:none;color:#3a1c06;font-size:19px}.ui .cd .rw .go:not(:only-child){font-size:16px}
.ui.ol .nv button,.ui.al .nv button{${pill('gold')};min-width:112px;box-shadow:none;color:#3a1c06}.ui.al .nv button:disabled{border-image-source:${u('grey')};opacity:.75}
@media (prefers-reduced-motion:reduce){.ui *{animation:none!important;transition:none!important}}`;
/** يضع الواجهة في الصفحة ويحمّل صورها مبكرًا */
export function dressUp() { if (document.getElementById('ui-css')) return; const s = document.createElement('style'); s.id = 'ui-css'; s.textContent = CSS; document.head.append(s); for (const n of ALL) new Image().src = new URL(`ui/${n}.webp`, import.meta.url).href; }
