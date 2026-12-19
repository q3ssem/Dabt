import {compactExtraBoardCSS} from './compact-extra-boards.js';
import {cacheCompactCSS} from './compact-extensions.js';
import {specialBoardCSS} from './compact-special-boards.js';
// Small portrait workspace; only opt in verified authored board families. This is a
// presentation layer, not an engine: no actions, storage, timing, asset swaps or animation edits.
const family = {
 '060': ['#app','header','P18'], '075':['main','header','P03'], '031':['main','header','P20'],
 '058':['#app','header','P17'], '062':['#app','header','P21'],'030':['section.shell','.head','P24'],
 '071':['#app','header','P29'],'059':['#app','header','P30'],'077':['#app','header','P32'],
 '039':['#app','header','P36'],'061':['#app','header','P41'],'051':['#app','header','P52'],
 '033':['main','.head','P53'],'019':['#app','header','P63'],'020':['#app','header','P65'],
 '009':['#app','header','P69'],'006':['#puzzle','header','P71'],'022':['#app','header','P72'],
 '023':['#app','header','P74'],'041':['#app','header','P62'],'018':['.page','header','P64'],
 '025':['#app','header','P68'],'079':['#app','header','P42'],'032':['main','header','P10'],
 '021':['#app','header','P40'],'070':['#app','header','P31'],'027':['#app','header','P19']
};
const custom = Object.freeze({pz_door:'027',pz_tan:'058', pz_ice:'030',pz_untangle:'062',pz_lock:'032'});
export function compactKey(id,route){return specialBoardCSS(route)?route:(id??custom[route]??'')}
export function hasCompactBoard(id){return Object.hasOwn(family,id)||!!specialBoardCSS(id)}
const host=':host([data-compact-board])';
const rule=(s,d)=>s.split(',').map(x=>host+' '+x.trim()).join(',')+'{'+d+'}';
const customCSS={
 '060':()=>rule('#app #board.tent-grid','margin-block:0!important')+rule('#extra','padding-block:1px'),
 '075':()=>rule('main','padding-block:0!important')+rule('header','padding-block:2px!important')+rule('main .status,main .feedback','min-height:24px;padding-block:2px;margin-block:2px')+rule('main .tide,main .legend','padding-block:2px;margin-block:1px'),
 '031':()=>rule('#play','overflow:visible;flex:0 0 auto;gap:3px')+rule('footer','margin-block:0!important')+rule('#feedback','min-height:24px'),
 '058':()=>rule('#board','width:min(100%,310px);height:auto;aspect-ratio:1')+rule('.tray','gap:2px')+rule('.tools','grid-template-columns:repeat(6,minmax(0,1fr));gap:2px')+rule('#status','min-height:24px;padding-block:2px'),
 '062':()=>rule('#app','padding-block:16px 8px!important')+rule('#app #board','margin-block:0!important'),
 '030':()=>rule('section.shell','padding-block:2px!important;gap:3px!important')+rule('.head','padding-block:2px')+rule('.controls','grid-template-rows:34px 26px 4px 26px 34px;grid-template-columns:repeat(3,66px)')+rule('.controls button[data-direction]','inline-size:64px;block-size:64px;min-block-size:64px')+rule('.keyart','inline-size:60px;block-size:60px')+rule('.feedback','padding:2px 8px;min-height:24px')+rule('.note,.stats','padding-block:2px'),
 '059':()=>rule('#modes,.modes,.clues,#feedback,.tools','margin-block:1px!important'),
 '077':()=>rule('#board','height:auto!important;min-height:0')+rule('#feedback,#legend','margin-block:1px!important;padding-block:2px')+rule('.tools','margin-block:0!important'),
 '039':()=>rule('main#board','width:min(100%,350px);height:min(455px,var(--ml-compact-room))!important;min-height:0')+rule('#status','min-height:28px;padding-block:3px')+rule('footer','margin:2px 0'),
 '061':()=>rule('#extra,.clues,.hypothesis','margin-block:1px!important')+rule('#extra.clues','padding-block:2px')+rule('#board','margin-block:0!important')+rule('.hypothesis','height:auto;min-height:26px'),
 '051':()=>rule('#game','padding-block:8px 5px!important;min-height:0')+rule('footer,#feedback','margin-block:1px!important;padding-block:1px'),
 '033':()=>rule('.board','width:min(100%,335px);max-width:335px;margin-inline:auto!important')+rule('.tray','padding-block:1px')+rule('.tray .piece','min-height:var(--runtime-touch);height:auto')+rule('.tray img','max-height:30px;object-fit:contain')+rule('.rotate,.feedback','margin-block:0!important;padding-block:1px'),
 '019':()=>rule('.channel','height:360px!important')+rule('main','gap:3px;padding-block:0!important')+rule('.intro,.legend','margin-block:0!important'),
 '020':()=>rule('#app .tabs','margin-block:0!important')+rule('main','gap:2px')+rule('.small.panel','padding:1px 5px')+rule('main .scene','padding:4px')+rule('.intro','margin-block:1px'),
 '009':()=>rule('.play-content,.target-tools,.status','gap:1px!important;padding-block:1px!important')+rule('.lead,.compact-header>header,#status','min-height:0!important;height:auto!important')+rule('.lead img,.hero-img','height:34px;object-fit:contain')+rule('.compact-header>header','min-height:var(--runtime-touch)!important'),
 '006':()=>rule('.play-content,header,#status,footer','padding-block:2px!important;gap:2px')+rule('.play-content','overflow:visible;height:auto;flex:none')+rule('main#puzzle .map','max-width:355px;align-self:center')+rule('#status','min-height:24px'),
 '022':()=>rule('main','gap:2px')+rule('.scene.lake','height:clamp(220px,calc(var(--ml-compact-room) - 360px),410px)')+rule('.intro,.small,.small.panel','padding-block:1px;margin-block:0'),
 '023':()=>rule('main','gap:3px')+rule('.songs','grid-template-columns:repeat(2,minmax(0,1fr));gap:4px')+rule('.songs .music-card','height:auto;min-height:68px;display:flex;flex-flow:row wrap;align-items:center;gap:2px;padding:2px 4px')+rule('.songs .music-card .sprite','height:34px!important;max-width:64px;object-fit:contain')+rule('.songs .music-card>div','flex:1 1 74px')+rule('.chosen-herd,.herd-choice button','padding-block:1px;min-height:var(--runtime-touch)')+rule('.herd-choice button','height:auto')+rule('.tabs,.intro,.chosen-herd,.panel','margin-block:0'),
 '041':()=>rule('.intro','min-height:0;height:auto')+rule('.intro img','height:40px;object-fit:contain')+rule('#board h2,#board ul','margin-block:2px')+rule('.balance-scene','max-height:120px')+rule('#message','padding-block:1px;min-height:20px'),
 '018':()=>rule('.lead','margin-block:0;padding-block:1px')+rule('.sample,.compare,.panel,.move,.actions','margin-block:1px!important;padding-block:2px')+rule('#status','min-height:22px'),
 '025':()=>rule('main,.score-sheets','gap:2px')+rule('.valley-banner','height:30px')+rule('.score-sheets .pitch,.score-sheets .notes','min-height:0')+rule('.small,.intro','margin-block:0'),
 '079':()=>rule('.navigation-scene','gap:2px')+rule('.clues,.royal-readouts,.message','padding-block:1px;margin-block:1px')+rule('article.play','gap:2px'),
 '032':()=>rule('main','height:var(--runtime-stage-height)!important;max-height:none;gap:2px')+rule('main h1','padding-block:2px;min-height:36px')+rule('.feedback','padding-block:2px'),
 '021':()=>rule('#feedback,.label','margin-block:1px;padding-block:1px;min-height:0')+rule('.inventory .item','height:auto;min-height:var(--runtime-touch)')+rule('.inventory','min-height:0;height:auto')+rule('.controls','gap:2px'),
 '070':()=>rule('#chest,#chestimg','height:100px!important;object-fit:contain')+rule('#clues,.clue','padding-block:1px;margin-block:1px')+rule('.slot,#slots,.pick,#pickers','max-height:var(--runtime-touch);min-height:var(--runtime-touch)'),
 '027':()=>rule('main','gap:2px;overflow:visible;flex:none;height:auto')+rule('.guard','padding-block:1px')
};
export function compactBoardCSS(id){
 const f=family[id];if(!f)return specialBoardCSS(id)||'';
 const [shell,header]=f;
 return host+'{height:var(--runtime-stage-height)!important;min-height:0!important;max-height:none!important;padding-block:0!important;overflow:visible!important}'
 +rule(shell,'box-sizing:border-box;height:auto!important;min-height:0!important;max-height:none!important;overflow:visible!important;padding-block:4px 6px!important;row-gap:3px!important')
 +rule(header,'height:auto!important;min-height:0!important;margin-block:0!important;row-gap:2px')
 +rule(header+' img','max-height:54px;object-fit:contain')
 +rule('h1,h2,p','margin-block:2px')
 +(customCSS[id]?.()??'')+(refine[id]?.()??'')+cacheCompactCSS(id)+compactExtraBoardCSS(id);
}

const refine={
 '027':()=>rule('#app','padding-block:4px!important;height:var(--runtime-stage-height)!important;grid-template-rows:auto minmax(0,1fr) auto auto;gap:3px')+rule('main','min-height:0;overflow:auto!important;height:auto!important')+rule('.doors button','height:112px')+rule('.doors button>img','height:106px')+rule('.guard','height:auto;min-height:72px;padding-block:3px')+rule('.statue img','height:48px;width:auto')+rule('.guards','gap:3px'),
 '021':()=>rule('#app>header','top:6px;inset-inline:16px')+rule('#app>.slots','top:119px')+rule('#app>.note-label','top:229px')+rule('#app>.notes','top:261px')+rule('#app>.inventory-label','top:319px')+rule('#app>.inventory','top:345px')+rule('#app>#feedback','top:452px')+rule('#app>.reward','top:494px')+rule('#app>.controls','top:558px'),

 '031':()=>rule('header h1','font-size:25px;line-height:1.15')+rule('.lights.board','width:min(100%,367px);margin-inline:auto')+rule('.light-count,.note','margin-block:0!important'),
 '061':()=>rule('#extra.clues button','min-height:var(--runtime-touch)!important;padding-block:0')+rule('.map-grid','width:min(100%,382px);margin-inline:auto'),
 '033':()=>rule('.piece','height:67px!important;min-height:var(--runtime-touch)!important')+rule('.tray','min-height:0!important;height:auto!important'),
 '051':()=>rule('#game .mirror','padding-block:3px!important;min-height:0!important')+rule('#game','gap:3px!important;padding-block:2px!important'),
 '059':()=>rule('#app','display:flex;flex-direction:column;align-items:stretch;gap:2px!important')+rule('#app>header,#app>.modes,#app>.clues,#app>#board,#app>#tray,#app>#feedback,#app>nav','position:relative!important;inset:auto!important;flex:none!important;margin-inline:8px!important')+rule('#app>#board','align-self:center;width:min(100%,408px)!important')+rule('#app>#tray','height:40px')+rule('#tray img','max-height:40px')+rule('#app>#feedback','min-height:30px')+rule('.clues span','padding:2px 7px')+rule('#app','display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);align-items:center')+rule('#app>header,#app>.modes,#app>.clues,#app>#board,#app>nav','grid-column:1/-1')+rule('#app>#board','justify-self:center')+rule('#app>#tray','gap:2px')+rule('#tray img','max-width:24px'),
 '070':()=>rule('#app','display:flex;align-items:stretch;flex-direction:column;gap:2px!important')+rule('#app>header,#app>#chest,#app>#slots,#app>#ledger,#app>#clues,#app>#pickers,#app>#notice,#app>nav','position:relative!important;inset:auto!important;flex:none!important;margin:0 8px!important')+rule('#app>#chest','align-self:center')+rule('#app>#clues','padding-block:2px!important'),
 '023':()=>rule('.songs','gap:2px!important')+rule('.music-card','padding-block:2px!important')+rule('.herd-choice button','padding-block:0!important;min-height:var(--runtime-touch)!important')
};
