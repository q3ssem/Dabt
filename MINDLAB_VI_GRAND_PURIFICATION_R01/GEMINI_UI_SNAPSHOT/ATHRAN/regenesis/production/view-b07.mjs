// MINDLAB VI production view for the locked B07 stations 20, 21, 22 (SACRED INTERACTION MANDATE).
// The locked B07 driver (puzzles/driver.js) still owns state, validation, audio and save; it is mounted
// into a detached element and never shown. This view draws the board from SACRED ALPHA art and sends
// exactly the actions the old view sent ({type:'assign'|'mark'|'path'|'pour'|...}) on 'b07-action'.
// Local selection (stamp, source, cup) lives here, as it lived inside the old view.
import {levels, totals, hint} from '../../../ATHRAN_LOCK/workshops/B07/puzzles/logic.js';
import {dialogue} from '../../../ATHRAN_LOCK/workshops/B07/puzzles/dialogue.js';
import {createRoot, tools, arNum, patchChildren} from './ui.mjs';

const W = new URL('../../../ATHRAN_LOCK/workshops/B07/', import.meta.url);
const ART = n => new URL(`../art/sacred_alpha/${n}.webp`, import.meta.url).href;
const POSE = {START: 'welcome', INTERACT: 'thinking', ERROR: 'worried', HINT: 'curious', SUCCESS: 'happy', RESET: 'welcome', RESTORE: 'thinking'};
const KIND = ['قراءة', 'توثيق'];

export function wrapB07(stationId, locked) {
  return {
    createDriver(opts) {
      const hidden = opts.target.ownerDocument.createElement('div');
      const inner = locked.createDriver({...opts, target: hidden});
      let view = null, last = null;
      const refresh = (action, outcome) => view?.update(inner.snapshot(), {action, outcome: outcome ?? last});
      return Object.freeze({
        mount() { const r = inner.mount(); view = mountB07View(opts.target, stationId, {signal: opts.signal}); refresh(null, null); return r; },
        dispose() { view?.dispose(); view = null; inner.dispose(); },
        snapshot: () => inner.snapshot(), isSolved: () => inner.isSolved(), serialize: () => inner.serialize(),
        validateState: d => inner.validateState(d),
        restore(d) { last = inner.restore(d); refresh({type: 'restore'}, last); return last; },
        dispatch(a) { last = inner.dispatch(a); refresh(a, last); return last; },
      });
    },
  };
}
export async function b07Module(stationId) {
  return wrapB07(stationId, await import(new URL('puzzles/driver.js', W)));
}

export function mountB07View(target, sid, {signal}) {
  const d = dialogue[sid], L = levels[sid];
  const ui = createRoot(target, 'b07-action', {signal, label: d.name});
  const {root, el, button, send, doc} = ui;
  root.classList.add('gx-b07', 'gx-' + sid);
  let selected = 0, source = 0, cup = 2, snap = null, ctx = {}, drag = null, suppress = false;

  // ---- direct manipulation: drag a stamp / cup / path over the drawn board ----
  const win = doc.defaultView;
  const at = (x, y) => doc.elementFromPoint(x, y);
  function ghostOf(node) {
    const g = node.cloneNode(true); g.classList.add('gx-ghost'); g.removeAttribute('data-testid');
    g.style.width = node.getBoundingClientRect().width + 'px'; doc.body.append(g); return g;
  }
  root.addEventListener('pointerdown', e => {
    const t = e.target.closest('[data-drag]');
    if (!t || t.disabled || !root.contains(t)) return;
    drag = {x: e.clientX, y: e.clientY, kind: t.dataset.drag, value: +t.dataset.value, node: t, moved: false, ghost: null, last: null};
    if (drag.kind === 'path') { e.preventDefault(); const c = +t.dataset.value; drag.last = c; if (c !== snap.state.path.at(-1)) send({type: 'path', cell: c}); }
  }, {signal});
  win.addEventListener('pointermove', e => {
    if (!drag) return;
    if (!drag.moved && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 8) {
      drag.moved = true; if (drag.kind !== 'path') drag.ghost = ghostOf(drag.node);
    }
    if (!drag.moved) return;
    if (drag.ghost) { drag.ghost.style.left = e.clientX + 'px'; drag.ghost.style.top = e.clientY + 'px'; }
    if (drag.kind === 'path') {
      const c = at(e.clientX, e.clientY)?.closest('[data-drag="path"]');
      if (c && root.contains(c) && +c.dataset.value !== drag.last) { drag.last = +c.dataset.value; send({type: 'path', cell: drag.last}); }
    }
  }, {signal});
  const end = e => {
    if (!drag) return;
    const a = drag; drag = null; a.ghost?.remove();
    if (!a.moved && a.kind !== 'path') return;
    suppress = true; queueMicrotask(() => { suppress = false; });
    if (a.kind === 'path' || !e) return;
    const drop = at(e.clientX, e.clientY)?.closest('[data-drop]');
    if (!drop || !root.contains(drop) || drop.disabled) return;
    if (a.kind === 'stamp' && drop.dataset.drop === 'slot') { selected = a.value; send({type: 'assign', token: selected, slot: +drop.dataset.value}); }
    if (a.kind === 'cup' && drop.dataset.drop === 'tank') { cup = a.value; send({type: 'pour', source, tank: +drop.dataset.value, cup}); }
  };
  win.addEventListener('pointerup', end, {signal});
  win.addEventListener('pointercancel', () => { drag?.ghost?.remove(); drag = null; }, {signal});
  root.addEventListener('click', e => { if (suppress) { e.stopPropagation(); e.preventDefault(); } }, {capture: true, signal});

  // PURIFICATION: one delegated handler; nodes carry data-act and survive between paints
  const tap = (node, act) => { node.dataset.act = act; return node; };
  root.addEventListener('click', e => {
    if (suppress) return;
    const t = e.target.closest('[data-act]');
    if (!t || t.disabled || !root.contains(t) || !snap) return;
    const [k, v] = t.dataset.act.split(':'), n = Number(v);
    if (k === 'slot') send({type: 'assign', token: selected, slot: n});
    else if (k === 'stamp') { selected = n; paint(); }
    else if (k === 'mark') send({type: 'mark', cell: n});
    else if (k === 'source') { source = n; paint(); }
    else if (k === 'cup') { cup = n; paint(); }
    else if (k === 'tank') send({type: 'pour', source, tank: n, cup});
  }, {signal});
  const img = (n, cls) => el('img', {src: ART(n), alt: '', class: cls, draggable: false});

  // ---- 20: guardians × cycles board, stamps placed by touch or drag ----
  function gate(s) {
    const doc0 = L.documents[selected >> 1];
    const card = el('div', {class: 'gx-doc', style: `background-image:url("${ART('ml10_20/document')}")`},
      el('b', {text: `الوثيقة ${doc0.id} · ${KIND[selected % 2]}`}),
      el('span', {text: `المصدر: ح${arNum(doc0.issuer)} · الدورات ${arNum(doc0.release)}–${arNum(doc0.deadline)}`}),
      el('span', {text: `قراءة: ${doc0.readers.map(arNum).join('، ')} | توثيق: ${doc0.verifiers.map(arNum).join('، ')}`}));
    const grid = el('div', {class: 'gx-gate', dir: 'ltr', style: `background-image:url("${ART('ml10_20/board_base')}")`},
      el('span'), ...[1, 2, 3, 4].map(g => el('span', {class: 'gx-gh', text: `ح${arNum(g)}`})));
    for (let r = 0; r < 4; r++) {
      grid.append(el('span', {class: 'gx-gh', text: `د${arNum(r + 1)}`}));
      for (let c = 0; c < 4; c++) {
        const k = r * 4 + c, i = s.assign.indexOf(k), ok = L.available.some(([rr, gg]) => rr === r + 1 && gg === c + 1);
        if (!ok) { grid.append(el('span', {class: 'gx-slot is-blocked', 'data-slot': k, role: 'img', 'aria-label': `الحارس ${c + 1} في الدورة ${r + 1}: غير متاح`}, img('ml10_20/blocked_slot', 'gx-fill'))); continue; }
        grid.append(tap(el('button', {type: 'button', class: 'gx-slot' + (i >= 0 ? ' is-placed' : ''), 'data-drop': 'slot', 'data-value': k, 'data-testid': `slot-${k}`,
          'aria-label': `الحارس ${c + 1} في الدورة ${r + 1}${i >= 0 ? `: ${L.documents[i >> 1].id} ${KIND[i % 2]}` : ': فارغ'}`},
          ...(i >= 0 ? [img(i % 2 ? 'ml10_20/verify_stamp' : 'ml10_20/read_stamp', 'gx-stamp'), el('b', {text: L.documents[i >> 1].id})] : [])),
          `slot:${k}`));
      }
    }
    const tray = el('div', {class: 'gx-stamps', role: 'group', 'aria-label': 'الأختام'},
      ...Array.from({length: 10}, (_, i) => tap(el('button', {type: 'button', class: 'gx-stampbtn' + (selected === i ? ' is-chosen' : '') + (s.assign[i] >= 0 ? ' is-used' : ''),
        'data-drag': 'stamp', 'data-value': i, 'data-testid': `token-${i}`, 'aria-pressed': selected === i,
        'aria-label': `ختم ${KIND[i % 2]} للوثيقة ${L.documents[i >> 1].id}${s.assign[i] >= 0 ? '، موضوع' : ''}`},
        img(i % 2 ? 'ml10_20/verify_stamp' : 'ml10_20/read_stamp', 'gx-stamp'), el('b', {text: L.documents[i >> 1].id}), el('small', {text: KIND[i % 2]})),
        `stamp:${i}`)));
    return [el('p', {class: 'gx-rule', text: `اسحب ختمًا إلى خانة الحارس والدورة، أو المسه ثم المس الخانة. ${arNum(s.assign.filter(x => x >= 0).length)} / ${arNum(10)}`}),
      card, grid, tray, button('إزالة الختم المختار', () => ({type: 'assign', token: selected, slot: -1}), {'data-testid': 'remove', 'data-key': 'remove', class: 'gx-wide'})];
  }

  // ---- 21: lantern garden; touch tiles to classify, then trace the path across the tiles ----
  function garden(s) {
    const C = new Map(L.clues.map(([r, c, n]) => [r * 6 + c, n])), P = L.waypoints.map(([r, c]) => r * 6 + c);
    const g = el('div', {class: 'gx-garden', dir: 'ltr'});
    s.marks.forEach((v, i) => {
      const clue = C.has(i), onPath = s.path.indexOf(i);
      const kids = [];
      if (clue) kids.push(img('ml10_21/lantern', 'gx-lantern'), el('b', {class: 'gx-clue', text: arNum(C.get(i))}));
      else if (v === 1) kids.push(img('ml10_21/closed_marker', 'gx-mark'));
      else if (v === 0) kids.push(img('ml10_21/safe_marker', 'gx-mark'));
      if (P.includes(i)) kids.push(img('ml10_21/witness_marker', 'gx-witness'), el('small', {class: 'gx-wp', text: `ش${arNum(P.indexOf(i) + 1)}`}));
      if (i === 0) kids.push(el('small', {class: 'gx-gate-l', text: 'مدخل'}));
      if (i === 35) kids.push(el('small', {class: 'gx-gate-l', text: 'مخرج'}));
      if (onPath >= 0) kids.push(el('span', {class: 'gx-step', text: arNum(onPath + 1)}));
      const state = clue ? `فانوس ${C.get(i)}` : v === 1 ? 'مغلق' : v === 0 ? 'آمن' : 'غير محسوم';
      const b = el('button', {type: 'button', class: `gx-tile${onPath >= 0 ? ' on-path' : ''}`, style: `background-image:url("${ART('ml10_21/tile')}")`,
        'data-testid': `cell-${i}`, 'data-value': i, ...(s.confirmed ? {'data-drag': 'path'} : {}), disabled: !s.confirmed && clue,
        'aria-label': `الصف ${Math.floor(i / 6) + 1} العمود ${i % 6 + 1}: ${state}${onPath >= 0 ? `، خطوة ${onPath + 1}` : ''}`}, ...kids);
      g.append(s.confirmed ? b : tap(b, `mark:${i}`));
    });
    return [el('p', {class: 'gx-rule', text: s.confirmed ? 'اسحب إصبعك على البلاط من المدخل عبر الشاهدين بالترتيب حتى المخرج، أو المس البلاط خطوة خطوة.' : 'الفانوس يذكر عدد الجيران المغلقين أفقيًا وعموديًا. المس البلاطة لتبدّل علامتها: آمن ← مغلق ← غير محسوم.'}),
      g, el('p', {class: 'gx-legend'}, img('ml10_21/safe_marker', 'gx-leg'), el('span', {text: 'آمن'}), img('ml10_21/closed_marker', 'gx-leg'), el('span', {text: 'مغلق'}), el('span', {text: 'بلا علامة: غير محسوم'})),
      ...(s.confirmed ? [button('تعديل الخريطة', {type: 'unconfirm'}, {'data-testid': 'unconfirm', 'data-key': 'unconfirm', class: 'gx-wide'}), button('مسح المسار', {type: 'clearPath'}, {'data-testid': 'clearPath', 'data-key': 'clearPath', class: 'gx-wide'})]
        : [button('تحقق من الخريطة', {type: 'confirm'}, {'data-testid': 'confirm', 'data-key': 'confirm', class: 'gx-wide'})])];
  }

  // ---- 22: vessels, measuring cups and basins; drag a cup onto a basin or touch in turn ----
  function water(s) {
    const q = totals(s);
    const sources = el('div', {class: 'gx-vessels', role: 'group', 'aria-label': 'المصادر'}, ...q.stock.map((n, i) => tap(el('button', {type: 'button',
      class: 'gx-vessel' + (source === i ? ' is-chosen' : ''), 'data-testid': `source-${i}`, 'aria-pressed': source === i,
      'aria-label': `مصدر تركيزه ${L.concentration_quarter_units[i] * 25}%، متبقي ${n}`},
      img('ml10_22/source_vessel', 'gx-vimg'), el('b', {text: `${arNum(L.concentration_quarter_units[i] * 25)}٪`}), el('small', {text: `متبقٍ ${arNum(n)}`})), `source:${i}`)));
    const cups = el('div', {class: 'gx-cups', role: 'group', 'aria-label': 'المكاييل'}, ...L.cups.map(n => tap(el('button', {type: 'button',
      class: 'gx-cup' + (cup === n ? ' is-chosen' : ''), 'data-drag': 'cup', 'data-value': n, 'data-testid': `cup-${n}`, 'aria-pressed': cup === n, 'aria-label': `مكيال ${n}`},
      img('ml10_22/measure', 'gx-cimg gx-cup' + n), el('b', {text: `مكيال ${arNum(n)}`})), `cup:${n}`)));
    const tanks = el('div', {class: 'gx-basins'}, ...q.vol.map((v, i) => tap(el('button', {type: 'button', class: 'gx-basin', 'data-drop': 'tank', 'data-value': i, 'data-testid': `tank-${i}`,
      'aria-label': `حوض ${i + 1}: الحجم ${v} من 8، المادة ${q.mass[i]} من ${L.target_mass_quarter_units[i]} ربع وحدة`},
      el('span', {class: 'gx-bwrap'}, img('ml10_22/basin', 'gx-bimg'), el('span', {class: 'gx-level', style: `height:${v / 8 * 100}%`})),
      el('b', {text: `حوض ${arNum(i + 1)}`}), el('small', {text: `الحجم ${arNum(v)}/${arNum(8)}`}),
      el('small', {text: `المادة ${arNum(q.mass[i])}/${arNum(L.target_mass_quarter_units[i])} ربع`}), el('small', {text: `الهدف ${arNum(L.target_mass_quarter_units[i] / 32 * 100)}٪`})),
      `tank:${i}`)));
    return [el('p', {class: 'gx-rule', text: 'اختر الإناء المصدر، ثم اسحب المكيال إلى الحوض أو المس الحوض للسكب.'}), sources, cups, tanks,
      el('p', {class: 'gx-legend', text: 'حوض ١ لا يقبل ١٠٠٪؛ حوض ٣ لا يقبل ٢٥٪.'}), button('تراجع عن آخر سكب', {type: 'undo'}, {'data-testid': 'undo', 'data-key': 'undo', class: 'gx-wide'})];
  }

  const head = el('header', {class: 'gx-head'}, el('h2', {text: d.name}));
  const hero = el('div', {class: 'gx-hero'}), board = el('div', {class: 'gx-b07board'}), status = el('p', {class: 'gx-status', role: 'status'});
  root.append(head, hero, board, status, tools(ui));
  const failed = new Set();
  hero.addEventListener('error', e => { const t = e.target; if (t.tagName === 'IMG' && !failed.has(t.src)) { failed.add(t.src); t.src = new URL(`assets/${d.portrait}_portrait.webp`, W).href; } }, {capture: true, signal});
  function paint() {
    if (!snap) return;
    const s = snap.state, phase = snap.phase, pose = POSE[phase] ?? 'thinking';
    const o = ctx.outcome;
    const msg = phase === 'HINT' ? hint(sid, s) : o && o.ok === false ? o.error : ctx.action?.type === 'restore' && !snap.solved ? 'تمت استعادة تقدمك.' : d[phase] || d.INTERACT;
    const want = new URL(`assets/${d.portrait}-${pose}.webp`, W).href, fall = new URL(`assets/${d.portrait}_portrait.webp`, W).href;
    const pic = el('img', {src: failed.has(want) ? fall : want, alt: d.hero, 'data-pose': pose, class: 'gx-heroimg'});
    const h2 = el('div'); h2.append(pic, el('div', {}, el('b', {text: d.hero}), el('p', {text: msg}))); patchChildren(hero, h2);
    status.textContent = o && o.ok === false ? o.error : '';
    const next = el('div'); next.append(...(snap.solved ? [el('section', {class: 'gx-discovery', 'data-key': 'done'}, el('h3', {text: 'اكتشاف'}), el('p', {text: d.reward}), el('p', {text: d.SUCCESS}))]
      : sid === 'ml10_20' ? gate(s) : sid === 'ml10_21' ? garden(s) : water(s)));
    patchChildren(board, next);
    root.querySelector('.gx-tools [data-testid=hint]').disabled = snap.solved;
    root.dataset.solved = String(Boolean(snap.solved));
  }
  return Object.freeze({
    update(next, c) { snap = next; ctx = c ?? {}; if (c?.action?.type === 'reset') { selected = 0; source = 0; cup = 2; } paint(); },
    dispose() { drag?.ghost?.remove(); drag = null; root.remove(); },
  });
}
