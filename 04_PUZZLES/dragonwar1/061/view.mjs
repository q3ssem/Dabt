
import level from './definition.mjs';

export function createView({window,document,scope,signal,send,assetBase}) {
  function mount(level, act, signal) {
    document.querySelector('#title').textContent = level.title;
    document.querySelector('#instructions').textContent =
      'أربع قرائن مسافة، واحدة كاذبة. حدّد الكاذبة ثم المس موقع الكنز. احسب الخطوات أفقيًا ورأسيًا فقط.';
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
      image.src = art('L02_landmark_' + sprites[index]);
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
      button.addEventListener('click', () => act({type: 'dig', cell: index}), {signal});
      button.classList.toggle('water', !level.land.includes(index));
      board.append(button);
      return {button, marker};
    });

    const extra = document.querySelector('#extra');
    extra.className = 'clues';
    const clues = level.anchors.map((_, index) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.dataset.clue = index;
      const label = document.createElement('span');
      label.append(`${letters[index]} · ${names[index]}`, document.createElement('br'),
        `${level.distances[index]} خطوات`);
      button.append(landmark(index), label);
      button.addEventListener('click', () => act({type: 'clue', index}), {signal});
      extra.append(button);
      return button;
    });

    return {
      render(state) {
        cells.forEach(({button, marker}, index) => {
          button.disabled = state.solved || button.classList.contains('water');
          const solved = state.solved && state.cell === index;
          const dug = state.dug.includes(index);
          marker.hidden = !solved && !dug;
          if (marker.hidden) {
            marker.removeAttribute('src');
            marker.alt = '';
          } else {
            const src = art(solved ? 'treasure_chest_reward' : 'dig_pin_marker');
            if (marker.getAttribute('src') !== src) marker.src = src;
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
    dispose(){view.dispose?.();document.getElementById('board').replaceChildren();}
  };

}
