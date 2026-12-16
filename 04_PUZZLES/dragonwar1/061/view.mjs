
import level from './definition.mjs';

export function createView({window,document,scope,signal,send,assetBase}) {
  function mount(level, act, signal) {
    document.querySelector('#title').textContent = level.title;
    document.querySelector('#instructions').textContent =
      'قرينة واحدة كاذبة. استبعدها ثم احفر حيث تصدق الثلاث الباقية. خطوتان يمينًا وخطوة لأعلى تعني ٣ خطوات.';
    const art = name => assetBase + 'assets/g5/' + name + '.webp';
    document.querySelector('#leader').src = assetBase + 'assets/rawaa_display.webp';
    const board = document.querySelector('#board');
    board.className = 'map-grid';
    const letters = ['أ', 'ب', 'ج', 'د'];
    const names = ['المرساة', 'البوابة', 'النبع', 'النخلة'];
    const sprites = ['anchor', 'gate', 'spring', 'palm'];
    const landmark = index => {
      const image = document.createElement('img');
      image.className = 'landmark';
      image.src = sprites[index]==='anchor' ? assetBase+'assets/w02-r18c/anchor.webp' : art('L02_landmark_' + sprites[index]);
      image.alt = '';
      image.draggable = false;
      return image;
    };

    const cells = Array.from({length: level.n ** 2}, (_, index) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'cell';
      button.dataset.cell = index;
      const anchor = level.anchors.indexOf(index);
      const position = `صف ${Math.floor(index / level.n) + 1} عمود ${index % level.n + 1}`;
      button.setAttribute('aria-label', anchor < 0 ? position : position + '، ' + names[anchor]);
      const marker = document.createElement('img');
      marker.className = 'dig-marker';
      marker.alt = '';
      marker.hidden = true;
      marker.draggable = false;
      if (anchor >= 0) {
        const label = document.createElement('span');
        label.className = 'anchor';
        label.textContent = letters[anchor];
        label.setAttribute('aria-hidden', 'true');
        button.append(landmark(anchor), label);
      }
      button.append(marker);
      button.addEventListener('click', () => {
        if(previous===null){
          feedback.textContent='اختر القرينة التي تظنها كاذبة أولًا، ثم المس موضع الحفر.';
          feedback.dataset.phase='hint';
          return;
        }
        act({type:'dig',cell:index});
      }, {signal});
      button.classList.toggle('water', !level.land.includes(index));
      board.append(button);
      return {button, marker};
    });

    const extra = document.querySelector('#extra');
    extra.className = 'clues';
    const hypothesis=document.createElement('div');
    hypothesis.className='hypothesis';
    hypothesis.setAttribute('role','status');
    const action=document.createElement('strong');
    const choice=document.createElement('span');
    hypothesis.append(action,choice);
    board.before(extra,hypothesis);
    const compass=document.createElement('img');
    compass.alt='';
    compass.className='compass';
    compass.src=art('compass_rose');
    board.append(compass);
    const distanceLabel = n => n===1?'خطوة واحدة':n===2?'خطوتان':n+' خطوات';
    let previous;

    const clues = level.anchors.map((_, index) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.dataset.clue = index;
      const label = document.createElement('span');
      label.append(`${letters[index]} · ${names[index]}`, document.createElement('br'),
        distanceLabel(level.distances[index]));
      button.append(landmark(index), label);
      button.addEventListener('click', () => act({type: 'clue', index}), {signal});
      extra.append(button);
      return button;
    });

    return {
      render(state) {
        const chosen=state.lie!==null;
        action.textContent=state.solved?'ظهر الكنز':chosen?'٢ · اختر موقع الحفر':'١ · اختر القرينة الكاذبة';
        choice.textContent=chosen?'المستبعدة · '+names[state.lie]:'قارن المسافات';
        hypothesis.dataset.step=chosen?'dig':'clue';
        if(previous!==state.lie){
          previous=state.lie;
          choice.getAnimations().forEach(a=>a.cancel());
          if(!board.ownerDocument.defaultView.matchMedia('(prefers-reduced-motion: reduce)').matches &&
            board.ownerDocument.documentElement.dataset.motion!=='reduce')
            choice.animate([{opacity:.3,transform:'translateX(-8px)'},{opacity:1,transform:'none'}],{duration:220});
        }
        cells.forEach(({button, marker}, index) => {
          button.disabled = state.solved || button.classList.contains('water');
          const solved = state.solved && state.cell === index;
          const excluded=chosen&&level.anchors[state.lie]===index;
          button.classList.toggle('excluded-landmark',excluded);
          if(!state.solved&&marker.getAnimations().length)marker.getAnimations().forEach(a=>a.cancel());
          const dug = state.dug.includes(index);
          button.classList.toggle('old-dig',dug && state.cell!==index && !solved);
          marker.hidden = !solved && !dug;
          if (marker.hidden) {
            marker.removeAttribute('src');
            marker.alt = '';
          } else {
            const src = art(solved ? 'treasure_chest_reward' : state.cell===index?'dig_pin_marker':'ink_x_stamp');
            if (marker.getAttribute('src') !== src) {
              marker.src = src;
              const doc=board.ownerDocument;
              if((solved||state.cell===index)&&!doc.hidden&&!doc.defaultView.matchMedia('(prefers-reduced-motion: reduce)').matches&&doc.documentElement.dataset.motion!=='reduce')
                marker.animate(solved?[{scale:.42,opacity:0,translate:'0 12px'},{scale:1.15,opacity:1,translate:'0 -5px',offset:.72},{scale:1,translate:'0 0'}]:[{translate:'0 -12px',opacity:.25},{translate:'0 0',opacity:1}],{duration:solved?530:210,easing:'ease-out'});
            }
            marker.alt = solved ? 'الكنز' : 'موقع حفر';
          }
        });
        clues.forEach((button, index) => {
          button.disabled = state.solved;
          button.setAttribute('aria-pressed', String(state.lie === index));
        });
      }
    };
  }

  const model=window.Engine;
  const feedback=document.getElementById('status');
  const view=mount(level,send,signal);
  for(const type of ['hint','reset'])scope.listen(document.getElementById(type),'click',()=>send({type}));
  return {
    setState(raw,action,error) {
      const state=model.snapshot(raw);
      view.render(state);
      const noFind=action.type==='dig'&&!state.solved;
      feedback.textContent=state.solved?'أحسنت! اكتمل التحدي.':error||
        (action.type==='hint'?model.hint(raw):noFind?'لا يتوافق الحفر مع القرائن. راجع الفرضية.':'');
      feedback.dataset.phase=state.solved?'success':error||noFind?'error':action.type==='hint'?'hint':'interact';
    },
    dispose(){view.dispose?.();document.querySelector('.hypothesis')?.remove();document.getElementById('board').replaceChildren();}
  };

}
