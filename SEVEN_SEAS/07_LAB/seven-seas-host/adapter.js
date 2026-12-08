// Presentation plans derive exclusively from accepted state transitions.
export function seaMotionPlan(action,before,after){
 if(Number.isInteger(action?.to)&&Number.isInteger(before?.pos)&&Number.isInteger(after?.pos)&&before.pos!==after.pos&&Number.isInteger(after.phase))return {kind:'ice',from:before.pos,to:after.pos};
 if(Number.isInteger(action?.boat)&&Array.isArray(before?.paths)&&Array.isArray(after?.paths)){
  const b=before.paths[action.boat],a=after.paths[action.boat];
  if(b&&a&&a.length>b.length)return {kind:'route',cell:a.at(-1)};
 }
 if(Number.isInteger(action?.i)&&Array.isArray(before)&&Array.isArray(after)&&before.length===7&&after.length===7)return {kind:'reels',indices:after.flatMap((v,i)=>v===before[i]?[]:[i])};
 return null;
}

const historyLimit = 2000;
const actions = {hint: 'تلميح', undo: 'تراجع', reset: 'إعادة'};
const invalid = 'الحركة غير متاحة في الحالة الحالية.';

export function makeReplayDriver({target, scope, signal, services}, mechanics) {
  const document = target.ownerDocument;
  let history = [], state = mechanics.initial(), ui = mechanics.freshUI();
  let board, status, outcome, undo;
  let hints = 0, mounted = false, disposed = false;
  let waterEffects=[];
  const stopWater=()=>{for(const a of waterEffects)a.cancel();waterEffects=[]};
  const canMotion=()=>!document.hidden&&document.documentElement.dataset.motion!=='reduce'&&!document.defaultView.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const gauges=()=>Array.from(board?.querySelectorAll('.jug .measure i')??[]);
  const gaugeHeights=()=>gauges().map(el=>el.style.height);
  function effect(el,frames,options){if(!el||typeof el.animate!=='function')return;const a=el.animate(frames,options);waterEffects.push(a);a.finished.then(()=>{waterEffects=waterEffects.filter(x=>x!==a)}).catch(()=>{});}
  function animateWater(previous){if(!canMotion())return;gauges().forEach((el,i)=>{const from=previous[i],to=el.style.height;if(from===undefined||from===to||typeof el.animate!=='function')return;const a=el.animate([{height:from},{height:to}],{duration:460,easing:'cubic-bezier(.25,.65,.25,1)'});waterEffects.push(a);a.finished.then(()=>{waterEffects=waterEffects.filter(x=>x!==a)}).catch(()=>{});});}
  function animateCommitted(plan,bounds){
    if(!plan||!canMotion())return;
    if(plan.kind==='ice'&&bounds){const mark=board.querySelector('[data-tile="'+plan.to+'"].current strong');if(mark){const rect=mark.getBoundingClientRect();effect(mark,[{translate:(bounds.left-rect.left)+'px '+(bounds.top-rect.top)+'px'},{translate:'0px 0px'}],{duration:240,easing:'cubic-bezier(.25,.65,.3,1)'})}}
    if(plan.kind==='route'){const cell=board.querySelector('[data-cell="'+plan.cell+'"].filled');if(cell)for(const track of cell.querySelectorAll('.track'))effect(track,[{opacity:.3},{opacity:1}],{duration:250,easing:'ease-out'})}
    if(plan.kind==='reels')for(const i of plan.indices){const reel=board.querySelector('.reel[data-i="'+i+'"] img');effect(reel,[{rotate:'-8deg'},{rotate:'2deg',offset:.65},{rotate:'0deg'}],{duration:280,easing:'ease-out'})}
  }
  scope.listen(document,'visibilitychange',()=>{if(document.hidden)stopWater()});
  const alive = () => !disposed && !signal.aborted;

  function replay(record) {
    if (record?.schema !== 1 || !Array.isArray(record.actions) || record.actions.length > historyLimit) {
      throw new TypeError('Invalid replay record');
    }
    let next = mechanics.initial();
    for (const action of record.actions) {
      if (mechanics.won(next) || !mechanics.validAction(action)) throw new Error('Illegal replay action');
      const result = mechanics.step(next, action);
      if (!result.state) throw new Error('Illegal replay transition');
      next = result.state;
    }
    return next;
  }

  function emit(action) {
    if (alive()) target.dispatchEvent(new document.defaultView.CustomEvent('sea-action', {detail:action,bubbles:true}));
  }

  function show(message = '', error = false) {
    if (!mounted || !alive()) return;
    stopWater();
    mechanics.render(board, state, ui, emit);
    status.textContent = message;
    status.classList.toggle('error', error);
    outcome.hidden = !mechanics.won(state);
    undo.disabled = history.length === 0;
  }

  function sound(kind) {
    const url = mechanics.audio(kind);
    if (url && services.audio) void services.audio.play(new document.defaultView.Audio(url));
  }

  function dispatch(action) {
    if (!alive()) return {accepted:false};
    if (action?.type === 'hint') {
      const hint = mechanics.won(state) ? mechanics.outcome : mechanics.hint(state,hints++);
      show(hint);
      return {accepted:true,hint};
    }
    if (action?.type === 'reset' || action?.type === 'undo') {
      if (action.type === 'undo' && !history.length) return {accepted:false};
      history = action.type === 'reset' ? [] : history.slice(0,-1);
      state = replay({schema:1,actions:history});
      ui = mechanics.freshUI();
      hints = 0;
      services.audio?.stop();
      show(action.type === 'reset' ? 'بدأت محاولة جديدة.' : 'تم التراجع عن الحركة.');
      return {accepted:true};
    }
    if (mechanics.won(state) || history.length >= historyLimit || !mechanics.validAction(action)) {
      show(invalid,true);
      return {accepted:false,error:invalid};
    }
    const result = mechanics.step(state,action);
    if (!result.state) {
      show(result.error || invalid,true);
      sound('error');
      return {accepted:false,error:result.error || invalid};
    }
    const previous=action.type==='pour'?gaugeHeights():null;
    const plan=seaMotionPlan(action,state,result.state);
    const bounds=plan?.kind==='ice'&&canMotion()?board.querySelector('[data-tile="'+plan.from+'"].current strong')?.getBoundingClientRect():null;
    state = result.state;
    history.push(structuredClone(action));
    show();
    if(previous)animateWater(previous);
    animateCommitted(plan,bounds);
    sound(mechanics.won(state) ? 'success' : 'move');
    return {accepted:true};
  }

  return {
    mount() {
      if (!alive() || mounted) return;
      mounted = true;
      board = document.createElement('section');
      board.className = 'board integrated-board';
      board.setAttribute('aria-label','لوحة اللعب');
      const tools = document.createElement('div');
      tools.className = 'tools integrated-tools';
      for (const [type,name] of Object.entries(actions)) {
        const button = document.createElement('button');
        button.type = 'button';
        button.textContent = name;
        button.dataset.tool = type;
        scope.listen(button,'click',()=>emit({type}));
        tools.append(button);
        if (type === 'undo') undo = button;
      }
      status = document.createElement('p');
      status.className = 'integrated-feedback';
      status.setAttribute('role','status');
      outcome = document.createElement('p');
      outcome.className = 'success integrated-success';
      outcome.textContent = mechanics.outcome;
      target.append(board,tools,status,outcome);
      show();
    },
    dispose() {
      disposed = true;
      stopWater();
      services.audio?.stop();
      target.replaceChildren();
    },
    snapshot: () => structuredClone(state),
    isSolved: () => mechanics.won(state),
    serialize: () => ({schema:1, actions:structuredClone(history)}),
    validateState(record) {
      try { replay(record); return true; } catch { return false; }
    },
    restore(record) {
      state = replay(record);
      history = structuredClone(record.actions);
      ui = mechanics.freshUI();
      show('استُعيدت المحاولة المحفوظة.');
    },
    dispatch,
  };
}
