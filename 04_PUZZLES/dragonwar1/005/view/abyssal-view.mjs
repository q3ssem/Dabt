/**
 * MINDLAB VI — SACRED OMEGA III — THE ABYSSAL WORLD (005 / pz_pvalve)
 * CLEAN MODE Layered DOM View
 *
 * - Builds the 4 tanks, 4 valves, and 4 pipes ONCE on mount (ZERO hot-path DOM rebuilds, ZERO SVG/Canvas art)
 * - Fixed mossy valve bodies never rotate; ONLY the centered 8-spoke wheel rotates smoothly around (50%, 50%)
 * - Tank water fill height derives strictly from engine forecast[i] / tankCapacity
 * - Supports tap (+1) and horizontal swipe (left = -1, right = +1)
 * - Full AbortController & visibilitychange pause/cleanup on dispose()
 */

import { TANK_LABELS_AR, VALVE_LABELS_AR } from '../engine/core.mjs';

export function createAbyssalView({
  machineEl,
  stageRootEl,
  assetBase = '../assets/runtime_webp',
  onValveTurn = null,
}) {
  const controller = new AbortController();
  const { signal } = controller;

  let built = false;
  let active = 0, minus, reading, pressure;
  const arrows = ['←','↓','→','↑'];
  function select(i) {
    active = i;
    valveRefs.forEach(({btn}, j) => btn.classList.toggle('is-current', j === i));
    minus.textContent = '−  ' + VALVE_LABELS_AR[i];
    minus.setAttribute('aria-label', 'أنقص تدفق صمام ' + VALVE_LABELS_AR[i]);
  }
  function turn(i, delta) {
    if (valveRefs[i].btn.disabled) return;
    select(i);
    onValveTurn?.(i,delta);
  }
  const tankRefs = [];
  const valveRefs = [];
  const pipeRefs = [];
  let domBuildsCount = 0;
  let drag=null,lastAngles=null,lastMaxRate=1;
  const doc=machineEl.ownerDocument,win=doc.defaultView;
  const preference=win.matchMedia('(prefers-reduced-motion: reduce)');
  const motionAllowed=()=>!doc.hidden&&!preference.matches&&doc.documentElement.dataset.motion!=='reduce';
  const writeAngle=(wheel,angle)=>{wheel.style.transform=`rotate(${angle.toFixed(2)}deg)`};
  function release(restore=true){
    if(!drag)return;
    const d=drag;drag=null;
    if(d.follows){
      // The preview is already in the composited frame. Return toward the
      // committed value using the existing wheel transition, not a second turn.
      win.getComputedStyle(d.wheel).transform;
      d.wheel.style.removeProperty('transition');
      if(restore)writeAngle(d.wheel,lastAngles[d.i]);
    }
    try{if(d.btn.hasPointerCapture(d.id))d.btn.releasePointerCapture(d.id)}catch{}
  }
  function stopTransient(){
    release();
    for(const vr of valveRefs)for(const a of vr.rateEl.getAnimations())a.cancel();
    for(const pr of pipeRefs)for(const segment of pr.el.children)for(const a of segment.getAnimations())a.cancel();
  }
  doc.addEventListener('visibilitychange',()=>{if(doc.hidden)stopTransient()},{signal});
  win.addEventListener('blur',stopTransient,{signal});
  win.addEventListener('resize',stopTransient,{signal});
  preference.addEventListener('change',stopTransient,{signal});

  // Pause underwater animations cleanly when backgrounded
  if (typeof document !== 'undefined' && stageRootEl) {
    document.addEventListener(
      'visibilitychange',
      () => {
        stageRootEl.classList.toggle('is-paused', Boolean(document.hidden));
      },
      { signal }
    );
  }

  // Grid positions matching the reference closed loop:
  // Tank 0 (أ) top-right (row 1, col 3), Tank 1 (ب) top-left (row 1, col 1),
  // Tank 2 (ج) bottom-left (row 3, col 1), Tank 3 (د) bottom-right (row 3, col 3)
  const TANK_GRID = [
    { row: 1, col: 3 },
    { row: 1, col: 1 },
    { row: 3, col: 1 },
    { row: 3, col: 3 },
  ];
  // Valve 0 (أ->ب) top-mid (1,2), Valve 1 (ب->ج) left-mid (2,1),
  // Valve 2 (ج->د) bottom-mid (3,2), Valve 3 (د->أ) right-mid (2,3)
  const VALVE_GRID = [
    { row: 1, col: 2, orient: 'h' },
    { row: 2, col: 1, orient: 'v' },
    { row: 3, col: 2, orient: 'h' },
    { row: 2, col: 3, orient: 'v' },
  ];

  function build() {
    if (built) return;
    built = true;
    domBuildsCount += 1;
    machineEl.replaceChildren();

    const frag = document.createDocumentFragment();

    // 4 connecting pipes from certified Aquatic Forge assets
    const pipeDefs = [
      { cls: 'ab-pipe-top', orient: 'horizontal' },
      { cls: 'ab-pipe-left', orient: 'vertical' },
      { cls: 'ab-pipe-bottom', orient: 'horizontal' },
      { cls: 'ab-pipe-right', orient: 'vertical' },
    ];
    pipeDefs.forEach((pd, i) => {
      const p = document.createElement('div');
      p.className = 'ab-pipe ' + pd.cls;
      p.setAttribute('aria-hidden','true');
      for (let end=0; end<2; end++) {
        const segment = document.createElement('img');
        segment.alt = '';
        segment.draggable = false;
        p.append(segment);
      }
      frag.append(p);
      pipeRefs[i] = {el:p,lastFlowing:null};
    });

    // 4 multi-layer glass & bronze tanks
    for (let i = 0; i < 4; i++) {
      const t = document.createElement('div');
      t.className = 'ab-tank';
      t.dataset.tank = String(i);
      t.style.gridRow = String(TANK_GRID[i].row);
      t.style.gridColumn = String(TANK_GRID[i].col);

      const win = document.createElement('div');
      win.className = 'ab-tank-water-window';
      const fill = document.createElement('div');
      fill.className = 'ab-tank-water-fill';
      win.appendChild(fill);

      const shell = document.createElement('img');
      shell.className = 'ab-tank-shell';
      shell.src = `${assetBase}/../w03-copper-pulse/tank_glass_shell.webp`;
      shell.alt = '';
      shell.draggable = false;

      const nameEl = document.createElement('span');
      nameEl.className = 'ab-tank-name';
      nameEl.textContent = TANK_LABELS_AR[i];

      const valEl = document.createElement('span');
      valEl.className = 'ab-tank-value';

      const startEl = document.createElement('span');
      startEl.className = 'ab-tank-start';

      t.append(win, shell, nameEl, valEl, startEl);
      frag.appendChild(t);
      tankRefs[i] = { root: t, fill, valEl, startEl };
    }

    // 4 valves (fixed mossy bronze body + centered rotating 8-spoke wheel)
    for (let i = 0; i < 4; i++) {
      const cfg = VALVE_GRID[i];
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'ab-valve';
      btn.style.gridRow = String(cfg.row);
      btn.style.gridColumn = String(cfg.col);
      btn.dataset.valveIndex = String(i);

      const body = document.createElement('img');
      body.className = 'ab-valve-body';
      body.src =
        cfg.orient === 'h'
          ? `${assetBase}/../w03-copper-pulse/valve_rim.webp`
          : `${assetBase}/../w03-copper-pulse/valve_rim.webp`;
      body.alt = '';
      body.draggable = false;

      const wheel = document.createElement('img');
      wheel.className = 'ab-valve-wheel';
      wheel.src = `${assetBase}/../w03-copper-pulse/valve_rotor.webp`;
      wheel.alt = '';
      wheel.draggable = false;

      const dirEl = document.createElement('span');
      dirEl.className = 'ab-valve-dir';
      dirEl.textContent = VALVE_LABELS_AR[i];

      const rateEl = document.createElement('span');
      rateEl.className = 'ab-valve-rate';

      const arrow = document.createElement('b');
      arrow.className='ab-direction';
      arrow.textContent=arrows[i];
      btn.append(body, wheel, dirEl, rateEl, arrow);

      // Retain the same drag intent thresholds and exactly one command.
      // The wheel follows horizontally for at most one visual detent; engine
      // rates, forecasts, pipe states and sound change only on dispatch.
      btn.addEventListener('pointerdown', ev => {
        if(drag||!ev.isPrimary||ev.button!==0||btn.disabled)return;
        drag={id:ev.pointerId,x:ev.clientX,y:ev.clientY,btn,wheel,i,tap:true,follows:false};
        try{btn.setPointerCapture(ev.pointerId)}catch{}
      },{signal});
      btn.addEventListener('pointermove',ev=>{
        const d=drag;
        if(!d||d.id!==ev.pointerId||d.btn!==btn)return;
        const dx=ev.clientX-d.x,dy=ev.clientY-d.y;
        if(Math.hypot(dx,dy)>12)d.tap=false;
        if(!motionAllowed())return;
        if(Math.abs(dy)>12&&Math.abs(dy)>=Math.abs(dx)){
          if(d.follows)writeAngle(wheel,lastAngles[i]);
          return;
        }
        if(!d.follows&&Math.abs(dx)<3)return;
        if(!d.follows){
          d.follows=true;
          wheel.style.transition='none';
        }
        const detent=360/(lastMaxRate+1);
        writeAngle(wheel,lastAngles[i]+Math.max(-1,Math.min(1,dx/34))*detent);
      },{signal});
      btn.addEventListener('pointerup',ev=>{
        if(!drag||drag.id!==ev.pointerId||drag.btn!==btn)return;
        const dx=ev.clientX-drag.x,dy=ev.clientY-drag.y;
        const tap=drag.tap&&Math.hypot(dx,dy)<=12;
        const commit=!(Math.abs(dy)>12&&Math.abs(dy)>=Math.abs(dx))&&(Math.abs(dx)>22||tap);
        const followed=drag.follows;
        release(!commit);
        if(commit){
          turn(i,dx < -22 ? -1 : 1);
          if(followed)writeAngle(wheel,lastAngles[i]);
        }
      },{signal});
      for(const event of ['pointercancel','lostpointercapture'])btn.addEventListener(event,ev=>{if(drag?.id===ev.pointerId)release()},{signal});
      btn.addEventListener('click',ev=>{if(ev.detail===0&&!btn.disabled)turn(i,1)},{signal});
      btn.addEventListener('keydown',ev=>{if(btn.disabled)return;if(['ArrowLeft','ArrowRight',' ','Enter'].includes(ev.key)){ev.preventDefault();turn(i,ev.key==='ArrowLeft'?-1:1)}},{signal});

      frag.appendChild(btn);
      valveRefs[i] = { btn, wheel, rateEl };
    }

    const consoleEl = document.createElement('section');
    consoleEl.className='ab-readout';
    reading=document.createElement('strong');
    reading.className='ab-live-dial';
    reading.innerHTML='<i aria-hidden="true"></i><b></b><small>تدفق</small>';
    pressure=document.createElement('span');
    minus=document.createElement('button');
    minus.type='button';
    minus.className='ab-minus';
    minus.addEventListener('click',()=>turn(active,-1),{signal});
    consoleEl.append(reading,pressure,minus);
    frag.append(consoleEl);
    machineEl.appendChild(frag);
    // W03 P58 COPPER PULSE (owner «اعتمد»): decorative closed-loop ornament. Not a water path; no events.
    const ornament=document.createElement('div');ornament.className='cp-ornament';ornament.setAttribute('aria-hidden','true');
    for(let q=0;q<4;q++){const im=document.createElement('img');im.src=`${assetBase}/../w03-copper-pulse/ornament_quadrant.webp`;im.alt='';ornament.append(im)}
    machineEl.prepend(ornament);
    select(0);
  }

  const write=(node,key,value)=>{if(node[key]!==value)node[key]=value;};
  function update(snap) {
    if (!built) build();
    if(snap.reset||snap.isSolved)stopTransient();
    if(snap.reset)select(0);
    lastMaxRate=snap.maxRate;
    minus.disabled = snap.isSolved;
    const total=snap.rates.reduce((a,b)=>a+b,0);
    const max=4*snap.maxRate;
    reading.querySelector('b').textContent=String(total);
    reading.style.setProperty('--bearing',(-110+220*total/max)+'deg');
    reading.setAttribute('aria-label','مجموع التدفق الحالي '+total+' من '+max);
    reading.dataset.total=String(total);
    reading.dataset.limit=String(max);
    if (snap.tested || snap.reset || !lastAngles || lastAngles.some((angle,i)=>angle!==snap.wheelAngles[i])) {
      pressure.textContent=snap.isSolved?'ضغط متوازن':snap.tested?'ضغط غير متوازن':'لم يُختبر الضغط';
      pressure.dataset.result=snap.isSolved?'ok':snap.tested?'retry':'idle';
    }
    stageRootEl.classList.toggle('ab-still',doc.documentElement.dataset.motion==='reduce');

    for (let i = 0; i < 4; i++) {
      const lvl = snap.forecast[i];
      const pct = Math.max(0, Math.min(100, (lvl / snap.tankCapacity) * 100));
      const tr = tankRefs[i];
      write(tr.fill.style,'height',`${pct.toFixed(1)}%`);
      write(tr.valEl,'textContent',String(lvl));
      write(tr.startEl,'textContent',`قبل: ${snap.start[i]}`);
      tr.root.classList.toggle('is-overflow', lvl < 0 || lvl > snap.tankCapacity);

      const vr = valveRefs[i];
      if(!(drag?.i===i&&drag.follows&&lastAngles[i]===snap.wheelAngles[i]))
        write(vr.wheel.style,'transform',`rotate(${snap.wheelAngles[i].toFixed(2)}deg)`);
      write(vr.btn.dataset,'flow',String(snap.rates[i]));
      const glow=String(snap.rates[i]/Math.max(1,snap.maxRate??6));if(vr.btn.style.getPropertyValue('--flow-glow')!==glow)vr.btn.style.setProperty('--flow-glow',glow);
      if(lastAngles&&lastAngles[i]!==snap.wheelAngles[i]&&!snap.isSolved){for(const a of vr.rateEl.getAnimations())a.cancel();if(!doc.hidden&&!doc.defaultView.matchMedia('(prefers-reduced-motion: reduce)').matches&&doc.documentElement.dataset.motion!=='reduce'&&typeof vr.rateEl.animate==='function')vr.rateEl.animate([{opacity:.68},{opacity:1}],{duration:360,easing:'ease-out'});}
      write(vr.rateEl,'textContent',String(snap.rates[i]));
      const label=`صمام ${VALVE_LABELS_AR[i]}: تدفق ${snap.rates[i]}`;if(vr.btn.getAttribute('aria-label')!==label)vr.btn.setAttribute('aria-label',label);

      const pr = pipeRefs[i];
      if(lastAngles && lastAngles[i]!==snap.wheelAngles[i] && !snap.reset && !doc.hidden &&
          !doc.defaultView.matchMedia('(prefers-reduced-motion: reduce)').matches && doc.documentElement.dataset.motion!=='reduce'){
        for(const segment of pr.el.children){
          segment.getAnimations().forEach(a=>a.cancel());
          segment.animate([{filter:'brightness(1)'},{filter:'brightness(1.45)'},{filter:'brightness(1)'}],{duration:380});
        }
      }
      const flowing = snap.rates[i] > 0;
      if(pr.el.dataset.rate!==String(snap.rates[i])){
        pr.el.dataset.rate=String(snap.rates[i]);
        pr.el.style.setProperty('--period',(3/Math.max(1,snap.rates[i]))+'s');
      }
      if (pr.lastFlowing !== flowing) {
        for(const segment of pr.el.children)
          segment.src = assetBase+'/../w03-copper-pulse/'+(i===0||i===2?'pipe_elbow_':'pipe_straight_')+(flowing?'wet':'dry')+'.webp'; // W03 P58 VERTICAL copper pipes
        pr.el.classList.toggle('is-flowing', flowing);
        pr.lastFlowing = flowing;
      }
    }

    lastAngles=snap.wheelAngles.slice();
    if (stageRootEl) {
      stageRootEl.classList.toggle('is-victory', Boolean(snap.isSolved));
    }
  }

  function dispose() {
    stopTransient();
    controller.abort();
    machineEl.replaceChildren();
    built = false;
  }

  return {
    build,
    update,
    getMetrics: () => ({ domBuildsCount }),
    dispose,
  };
}
