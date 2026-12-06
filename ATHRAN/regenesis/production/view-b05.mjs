// Production views for B05 stations 13, 14, 16 (leader: ورد).
// Reads the locked engine snapshot; clue texts and projections come from the locked
// B05 play-model (derived from the rules, never from a solution witness).
import {moves} from '../../../ATHRAN_LOCK/workshops/B05/logic/rules.mjs';
import {cargoNames, ships, cargoClues, documentClues, shadowClues, projectionView, discovery} from '../../../ATHRAN_LOCK/workshops/B05/integration/play-model.mjs';
import {createRoot, tools, arNum} from './ui.mjs';

const art = (sid, name) => new URL(`../art/${sid}/${name}`, import.meta.url).href;
const SCALE = new URL('../art/sacred_lock/ml10_13/scale_piece.webp', import.meta.url).href;
const p4 = (sid, name) => new URL(`../art/phoenix4/${sid}/${name}`, import.meta.url).href;
const pos = (r, pad = 0) => `left:${(r.x + pad) * 100}%;top:${(r.y + pad) * 100}%;width:${r.w * 100}%;height:${r.h * 100}%`;
// PHOENIX IV ml10_14 contract (ATHRAN_SOURCE/PHOENIX_IV_R01/ASSET_CONTRACTS/ml10_14_ASSET_CONTRACT.json)
import {P4_ML10_14 as P4} from './phoenix4-contracts.mjs';
const TITLES = {ml10_13: 'درس الحارس المستقل', ml10_14: 'محاكاة الشاهد الغائب', ml10_16: 'إذن الرحلة الأخيرة'};
// each dish's law, read from the engine's own move generator on a full board
const LAWS = [0, 1, 2].map(i => moves([9, 9, 9]).filter(m => m.i === i).map(m => m.n));

export function mountB05View(target, sid, {signal}) {
  const ui = createRoot(target, 'b05:action', {signal, label: TITLES[sid]});
  const {el, button, root} = ui;
  const head = el('header', {class: 'gx-head'}, el('h2', {text: TITLES[sid]}));
  const status = el('p', {class: 'gx-status', role: 'status', 'aria-live': 'polite'});
  const board = el('div', {class: 'gx-play'});
  root.append(head, board, status, tools(ui));
  let selected = 0, prev = null;

  function render13(s, ctx) {
    let reply = '';
    if (prev && ctx.action?.type === 'take' && ctx.outcome?.kind !== 'ERROR') {
      const after = prev.h.slice(); after[ctx.action.i] -= ctx.action.n;
      const j = after.findIndex((v, k) => v !== s.h[k]);
      if (j >= 0) reply = `ردّ الحارس: أخذ ${arNum(after[j] - s.h[j])} من الصحن ${arNum(j + 1)}.`;
    }
    board.append(el('p', {class: 'gx-rule', text: 'خذ من صحن واحد بحسب قانونه. يرد الحارس فورًا. من لا يجد حركة قانونية يخسر.'}));
    const legal = s.end ? [] : moves(s.h);
    const dishes = el('div', {class: 'gx-dishes gx-dishes-rows'});
    s.h.forEach((count, i) => {
      dishes.append(el('div', {class: 'gx-dish', 'data-dish': i},
        // SACRED ART LOCK A-01: the dish holds exactly `count` scales (one 40px picture each, a heap of
        // rows of three). Pictures only mirror the engine count; no piece is marked, so no move is hinted.
        el('div', {class: 'gx-dish-stage', 'aria-hidden': 'true'},
          el('img', {src: art('ml10_13', 'dish.png'), alt: '', class: 'gx-dish-art', draggable: false}),
          el('div', {class: 'gx-heap', 'data-count': count}, ...Array.from({length: count}, () =>
            el('img', {src: SCALE, alt: '', class: 'gx-scale', draggable: false})))),
        el('div', {class: 'gx-dish-info'},
          el('strong', {class: 'gx-count', text: `${arNum(count)} حراشف`}),
          el('small', {text: `الصحن ${arNum(i + 1)} · يؤخذ ${LAWS[i].map(arNum).join(' أو ')}`}),
          el('div', {class: 'gx-row'}, ...LAWS[i].map(n => button(`خذ ${arNum(n)}`, {type: 'take', i, n}, {
            'data-testid': `take-${i}-${n}`, disabled: !legal.some(m => m.i === i && m.n === n),
            'aria-label': `خذ ${n} من الصحن ${i + 1}`}))))));
    });
    board.append(dishes);
    if (reply) board.append(el('p', {class: 'gx-reply', text: reply}));
    if (s.end === 'loss') board.append(el('p', {class: 'gx-warn', text: 'لم تعد لديك حركة قانونية. أعد المحاولة.'}));
  }

  function render14(s) {
    for (const c of shadowClues) board.append(el('p', {class: 'gx-rule', text: c}));
    board.append(el('p', {class: 'gx-count', text: `${arNum(s.cells.length)} / ${arNum(10)} قطع`}));
    // PHOENIX IV layer_base: the two 3x3 plinths are drawn on the board; each cell button sits on its
    // painted hit zone (contract coordinates). The board runs left-to-right (x = 0 on the left), and the
    // projection panels below use the same direction so a column means the same thing in both.
    const zones = P4.layers, wrap = el('div', {class: 'gx-p4board gx-p4board14', dir: 'ltr', style: `background-image:url("${p4('ml10_14', 'layer_base.webp')}")`});
    for (const z of [1, 0]) {
      const zone = zones[z ? 'upper_layer_z1' : 'lower_layer_z0'];
      wrap.append(el('span', {class: 'gx-p4caption', 'aria-hidden': 'true', style: `left:${(zone.plinth_rect.x + 0.03) * 100}%;top:${(zone.plinth_rect.y + 0.004) * 100}%`, text: z ? 'الطبقة العليا' : 'الطبقة السفلى'}));
      for (const c of zone.cells) {
        const {x, y} = c, on = s.cells.some(q => q[0] === x && q[1] === y && q[2] === z);
        wrap.append(button(on ? el('img', {src: art('ml10_14', 'block.png'), alt: '', draggable: false}) : '', {type: 'toggle', x, y, z}, {
          class: 'gx-p4cell' + (x === 0 && z === 0 ? ' gx-marked' : ''), style: pos(c.rect), 'data-testid': `toggle-${x}-${y}-${z}`,
          'aria-pressed': on, 'aria-label': `${z ? 'العليا' : 'السفلى'}، العمود ${x + 1}، الصف ${y + 1}${on ? '، قطعة' : ''}`}));
      }
    }
    board.append(wrap);
    const proj = el('div', {class: 'gx-projections', dir: 'ltr'});
    for (const p of projectionView(s.cells)) {
      const frame = p.height === 3 ? P4.frame3 : P4.frame2;
      const g = el('div', {class: 'gx-proj', style: `grid-template-columns:repeat(${p.width},1fr);${pos(frame.aperture)}`, role: 'img',
        'aria-label': `${p.label}: ${p.cells.filter(c => c.target && c.current).length} من ${p.cells.filter(c => c.target).length}`});
      for (const c of p.cells) g.append(el('span', {class: [c.target && 'is-target', c.current && 'is-current'].filter(Boolean).join(' ')}));
      proj.append(el('figure', {}, el('figcaption', {text: p.label}),
        el('div', {class: 'gx-p4frame', style: `aspect-ratio:${frame.ratio};background-image:url("${p4('ml10_14', frame.file)}")`}, g)));
    }
    board.append(proj);
  }

  function render16(s) {
    board.append(el('p', {class: 'gx-rule', text: 'لكل موعد شحنة واحدة، ولكل مخزن شحنتان. وثيقة واحدة فقط تناقض السجل.'}));
    board.append(el('details', {class: 'gx-clues', open: true}, el('summary', {text: 'سجل الشحن الموثوق'}),
      el('ol', {}, ...cargoClues.map(c => el('li', {text: c})))));
    const cards = el('div', {class: 'gx-cargo'});
    for (let i = 0; i < 6; i++) {
      const b = el('button', {type: 'button', class: 'gx-card', 'aria-pressed': selected === i, 'data-testid': `cargo-${i}`,
        style: `background-image:url("${art('ml10_16', 'cargo_card.jpg')}")`},
        el('strong', {text: `الشحنة ${cargoNames[i]}`}),
        el('small', {text: `موعد ${s.t[i] === null ? '—' : arNum(s.t[i] + 1)} · مخزن ${s.w[i] === null ? '—' : arNum(s.w[i] + 1)}`}));
      b.addEventListener('click', () => { selected = i; paint(); }, {signal});
      cards.append(b);
    }
    board.append(cards, el('p', {class: 'gx-selected', text: `المختارة: الشحنة ${cargoNames[selected]}`}));
    board.append(el('h3', {text: 'موعد الإبحار'}), el('div', {class: 'gx-row gx-wrap'}, ...Array.from({length: 6}, (_, k) =>
      button(`${arNum(k + 1)} · ${ships[k]}`, {type: 'slot', cargo: selected, value: s.t[selected] === k ? null : k},
        {'aria-pressed': s.t[selected] === k, 'data-testid': `slot-${k}`}))));
    board.append(el('h3', {text: 'المخزن'}), el('div', {class: 'gx-row gx-docks'}, ...Array.from({length: 3}, (_, k) =>
      button([el('img', {src: art('ml10_16', 'warehouse.png'), alt: '', draggable: false}), el('span', {text: `مخزن ${arNum(k + 1)}`})],
        {type: 'warehouse', cargo: selected, value: s.w[selected] === k ? null : k},
        {class: 'gx-dock', 'aria-pressed': s.w[selected] === k, 'data-testid': `warehouse-${k}`}))));
    board.append(el('h3', {text: 'الوثيقة المناقضة'}), el('div', {class: 'gx-docs'}, ...documentClues.map((d, k) =>
      button([el('span', {text: `${arNum(k + 1)}. ${d}`}), s.doc === k + 1 ? el('img', {src: art('ml10_16', 'stamp.png'), alt: 'مختومة', class: 'gx-stamp', draggable: false}) : null],
        {type: 'document', value: s.doc === k + 1 ? null : k + 1},
        {class: 'gx-doc', 'aria-pressed': s.doc === k + 1, 'data-testid': `doc-${k + 1}`}))));
  }

  let lastSnap = null, lastCtx = {};
  function paint(snap = lastSnap, ctx = {}) {
    if (!snap) return;
    board.replaceChildren();
    const s = snap.state;
    root.dataset.solved = String(snap.solved);
    if (snap.solved) board.append(el('p', {class: 'gx-discovery', text: discovery[sid]}));
    else if (sid === 'ml10_13') render13(s, ctx);
    else if (sid === 'ml10_14') render14(s);
    else render16(s);
    const o = ctx.outcome;
    status.textContent = o?.kind === 'ERROR' || o?.kind === 'HINT' ? (o.message ?? '') : '';
    root.querySelector('.gx-tools [data-testid=hint]').disabled = snap.solved;
  }
  return Object.freeze({
    update(snap, ctx) { lastCtx = ctx; paint(snap, ctx); prev = structuredClone(snap.state); lastSnap = snap; },
    dispose() { root.remove(); },
  });
}
