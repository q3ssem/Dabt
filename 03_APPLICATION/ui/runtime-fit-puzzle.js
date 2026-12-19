import {compactBoardCSS,compactKey,hasCompactBoard} from './compact-board-layout.js';
export function polishMountedPuzzle(root){
 const shadow=root?.shadowRoot;if(!shadow||shadow.querySelector('[data-crystal-fit]'))return;
 const id=compactKey(root.dataset.target,root.ownerDocument.defaultView?.location.hash.split('/')[1]);let css='';
 if(hasCompactBoard(id))root.dataset.performanceBoard='authored';
 const board=shadow.querySelector('.river-info')?'river':(id==='072'&&shadow.querySelector('#board.reef')?'reef':null);
 if(board)root.dataset.performanceBoard=board;
 if(board==='river')css+=`
 :host([data-compact-board]){height:var(--runtime-stage-height)!important;min-height:0!important;overflow:visible}
 :host([data-compact-board]) .wrap{height:100%;min-height:0;display:grid;grid-template-rows:auto minmax(280px,1fr) auto auto auto;align-content:stretch;gap:3px;padding:4px 8px}
 :host([data-compact-board]) .wrap>div:nth-child(2){min-height:0}
 :host([data-compact-board]) .board{height:100%;min-height:0;max-height:none}
 :host([data-compact-board]) .river-info{padding-block:5px;gap:1px}
 :host([data-compact-board]) .river-info h2{font-size:20px}
 :host([data-compact-board]) .river-info .stat{padding-top:1px}
 :host([data-compact-board]) .status{min-height:1.5em;height:auto}
 :host([data-compact-board]) .animal{min-height:var(--runtime-touch,44px);min-width:var(--runtime-touch,44px)}
 :host([data-compact-board]) .actions button,:host([data-compact-board]) .sail{min-height:var(--runtime-touch,44px)}
 `;

 // The living pipe engine does not set data-target; identify its own authored shell.
 if(id==='042'||shadow.querySelector('.living-shell .af-grid'))css='.living-shell{padding:18px 8px 20px;gap:10px}.af-board-frame{padding:5px}.living-header{height:62px}.living-summary{line-height:1.4}.living-tools button{min-height:44px}';
 if(id==='072')css='main#game{min-height:0;padding:12px 14px;gap:8px}#board{margin:0 auto;max-width:100%}.feedback{min-height:64px;gap:8px}.feedback img{width:52px;height:64px}.feedback p{font-size:15px}header h1{font-size:24px}header p{font-size:15px}nav{margin-top:0}';
 if(board==='reef')css+=`
 :host([data-compact-board]){height:var(--runtime-stage-height)!important;min-height:0!important;overflow:visible}
 :host([data-compact-board]) main#game{height:100%;min-height:0;padding:4px 12px;display:grid;gap:3px;grid-template-rows:auto minmax(min-content,1fr) auto auto}
 :host([data-compact-board]) #board.reef{align-self:center;justify-self:center;min-width:0;width:min(100%,calc((var(--runtime-stage-height) - 268px) * 6 / 7));aspect-ratio:6/7;margin:0}
 :host([data-compact-board]) .feedback{min-height:42px;gap:5px}
 :host([data-compact-board]) .feedback img{width:42px;height:42px}
 :host([data-compact-board]) header p,:host([data-compact-board]) .feedback p{margin:2px 0}
 :host([data-compact-board]) nav button{min-height:var(--runtime-touch,44px)}
 `;
 if(id==='077')css='.cell.current{outline:none}.cell.current:focus-visible{outline:3px solid #34796a;outline-offset:-3px}.cell.current::before{content:"";position:absolute;inset:24%;border:2px solid #34796a;border-radius:50%;pointer-events:none;opacity:.75}.cell:focus-visible{outline:3px solid #34796a;outline-offset:-3px}';
 // Limit the shared reframe to named utility actions in authored chrome. Never target board cells, generic buttons or primary puzzle actions.
 css+='\n:is(header,footer,.toolbar,.actions,.living-tools) :is(button#hint,button#undo,button#reset,button#restart,button#again,button[data-action="hint"],button[data-action="undo"],button[data-action="reset"],button[data-action="restart"]){border:0!important;background:transparent!important;box-shadow:none!important;border-radius:0!important;text-decoration:underline;text-underline-offset:4px} :is(header,footer,.toolbar,.actions,.living-tools) :is(button#hint,button#undo,button#reset,button#restart,button#again,button[data-action="hint"],button[data-action="undo"],button[data-action="reset"],button[data-action="restart"]):focus-visible{outline:3px solid #34796a;outline-offset:-3px}';
 css+=compactBoardCSS(id);
 const style=root.ownerDocument.createElement('style');style.dataset.crystalFit='1';style.textContent=css;shadow.append(style);
}
