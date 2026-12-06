// TITAN II R04.06/R04.29 — fair background/return handling for brain-game labs (R03-QA-004).
// Leaving the app no longer ends the game:
// - a round hidden during a memory/timed phase is voided (no score) and a fresh round of the
//   same game, level and mode starts automatically on return, with a notice;
// - an untimed round in its play phase is kept exactly as it was; animation stops while
//   hidden and the view is redrawn on return.
// Results of brain games stay in the lab's own state; nothing here touches story progress.
export const TIMED_PHASES=Object.freeze(['study','exposure','sequence','mask','warmup']);
export const VOID_NOTICE='أُعيدت الجولة لأنك غادرت التطبيق أثناء جولة موقوتة؛ لم تُحتسب الجولة السابقة.';
export function fairDecision(view){
 if(!view||['done','cancelled'].includes(view.phase))return 'none';
 if(TIMED_PHASES.includes(view.phase)||view.mode==='timed')return 'void';
 return 'pause';
}
export function bindFairResume({getRound,stop,act,restart,redraw,notify,doc=document,win=window}){
 let pending=null;
 const hide=()=>{if(pending)return;const r=getRound(),d=fairDecision(r?.view());if(d==='none')return;stop();if(d==='void'){act('cancel');pending='void'}else pending='pause'};
 const show=()=>{const p=pending;pending=null;if(p==='void'){restart();notify(VOID_NOTICE)}else if(p==='pause')redraw()};
 doc.addEventListener('visibilitychange',()=>doc.hidden?hide():show());
 win.addEventListener('pagehide',hide);win.addEventListener('pageshow',e=>{if(e.persisted||pending)show()});
 return {pending:()=>pending,sync:()=>doc.hidden?hide():show()};
}
