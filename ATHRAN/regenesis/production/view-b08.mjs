// Production views for B08 stations 23 (ورد) and 24 (نهى). Station 25 is never mounted here.
// Board data and support masks are the locked rules' exported constants; the character panel
// is the locked B08 character view fed by the locked projectCharacter().
import {symbols, collars, bridges, long, short, support} from '../../../ATHRAN_LOCK/workshops/B08/src/logic/rules.mjs';
import {receivers} from '../../../ATHRAN_LOCK/workshops/B08/src/logic/level.mjs';
import {projectCharacter} from '../../../ATHRAN_LOCK/workshops/B08/src/character-state.mjs';
import {mountCharacter} from '../../../ATHRAN_LOCK/workshops/B08/src/character-view.mjs';
import {createRoot, tools, arNum} from './ui.mjs';

const B08 = new URL('../../../ATHRAN_LOCK/workshops/B08/', import.meta.url);
let chars = null, resolved = null;
export async function loadB08Characters() {
  if (chars) return;
  const r = await fetch(new URL('reference/station-character.json', B08));
  if (!r.ok) throw new Error('missing B08 character reference');
  chars = await r.json();
  resolved = new Set(Object.values(chars).flatMap(c => Object.values(c.poses).filter(p => p.localStatus === 'VERIFIED_EXACT_BYTES').map(p => p.path)));
}
const PIVOTS = mask => [0, 1, 2, 3].map(i => !!(mask & (1 << i)));
const supportList = m => [0, 1, 2, 3].filter(i => m & (1 << i)).map(i => arNum(i + 1)).join('، ') || '—';

export function mountB08View(target, sid, {signal}) {
  if (sid !== 'ml10_23' && sid !== 'ml10_24') throw new Error('B08 production view serves 23 and 24 only');
  const station = chars[sid];
  const ui = createRoot(target, 'b08:action', {signal, label: station.title});
  const {el, button, root} = ui;
  const guide = el('div', {class: 'gx-guide'});
  const status = el('p', {class: 'gx-status', role: 'status', 'aria-live': 'polite'});
  const board = el('div', {class: 'gx-play'});
  root.append(guide, el('header', {class: 'gx-head'}, el('h2', {text: station.title})), board, status, tools(ui));
  const character = mountCharacter(guide, {resolvedAssets: resolved, baseURL: B08});
  let picked = 0, last = null;

  function render23(s) {
    board.append(el('p', {class: 'gx-rule', text: 'ضع الرُّقُم على رفوف الأبراج. كل رقيم يُنسخ مرتين على الأكثر، ولا يتكرر في البرج نفسه. يجب أن تصل كل مكتبة إلى رقيميها حتى لو صمت أي برج.'}));
    const used = i => s.flat().filter(x => x === i).length;
    board.append(el('div', {class: 'gx-row gx-wrap', role: 'group', 'aria-label': 'الرُّقُم'},
      ...symbols.map((name, i) => {
        const b = el('button', {type: 'button', class: 'gx-token', 'aria-pressed': picked === i, 'data-testid': `fragment-${i}`},
          el('strong', {text: name}), el('small', {text: `${arNum(used(i))}/${arNum(2)}`}));
        b.addEventListener('click', () => { picked = i; paint(); }, {signal});
        return b;
      }),
      (() => { const b = el('button', {type: 'button', class: 'gx-token', 'aria-pressed': picked === null, 'data-testid': 'erase', text: 'إزالة'});
        b.addEventListener('click', () => { picked = null; paint(); }, {signal}); return b; })()));
    const towers = el('div', {class: 'gx-towers'});
    s.forEach((shelves, t) => towers.append(el('div', {class: 'gx-tower'}, el('h3', {text: `البرج ${arNum(t + 1)}`}),
      ...shelves.map((v, slot) => button(v === null ? 'رف فارغ' : symbols[v], () => ({type: 'place', tower: t, slot, fragment: picked}),
        {class: 'gx-shelf' + (v === null ? '' : ' is-filled'), 'data-testid': `tower-${t}-${slot}`,
          'aria-label': `البرج ${t + 1}، الرف ${slot + 1}: ${v === null ? 'فارغ' : symbols[v]}`})))));
    board.append(towers);
    board.append(el('details', {class: 'gx-clues', open: true}, el('summary', {text: 'المكتبات الخمس'}),
      el('ol', {}, ...receivers.map(r => el('li', {text: `تستقبل من الأبراج ${r.towers.map(x => arNum(x + 1)).join('، ')} وتحتاج ${r.fragments.map(x => symbols[x]).join(' و')}`})))));
  }

  function render24(s) {
    const [c, b, l, q] = s;
    board.append(el('p', {class: 'gx-rule', text: 'الهدف: فصل الأطواق الثلاثة، وتركيب الوصلتين، وبقاء الدعامتين على الرف. يجب أن تبقى النقاط الأربع مدعومة بعد كل حركة. الوصلة ١ تتطلب فصل الطوقين ١ و٣، والوصلة ٢ تتطلب فصل الطوق ٢، والدعامتان لا تتداخلان.'}));
    board.append(el('div', {class: 'gx-pivots', role: 'img', 'aria-label': `نقاط الارتكاز المدعومة: ${supportList(support(s))}`},
      ...PIVOTS(support(s)).map((on, i) => el('span', {class: on ? 'is-on' : 'is-off', text: `ارتكاز ${arNum(i + 1)}`}))));
    const group = (title, items) => el('div', {class: 'gx-part'}, el('h3', {text: title}), el('div', {class: 'gx-row gx-wrap'}, ...items));
    board.append(group('الأطواق', collars.map((m, i) => { const on = !!(c & (1 << i));
      return button(`طوق ${arNum(i + 1)} · ${on ? 'مركّب' : 'مفصول'} · يدعم ${supportList(m)}`, {type: 'collar', index: i, on: !on}, {'aria-pressed': on, 'data-testid': `collar-${i}`}); })));
    board.append(group('الوصلات', bridges.map((m, i) => { const on = !!(b & (1 << i));
      return button(`وصلة ${arNum(i + 1)} · ${on ? 'مركّبة' : 'مفصولة'} · تدعم ${supportList(m)}`, {type: 'bridge', index: i, on: !on}, {'aria-pressed': on, 'data-testid': `bridge-${i}`}); })));
    for (const [index, options, cur, title] of [[2, long, l, 'الدعامة المزدوجة'], [3, short, q, 'الدعامة المفردة']])
      board.append(group(title, options.map((m, pos) => button(pos ? `موضع ${arNum(pos)} · يدعم ${supportList(m)}` : 'على الرف', {type: 'brace', index, position: pos},
        {'aria-pressed': cur === pos, 'data-testid': `brace-${index}-${pos}`}))));
  }

  function paint(snap = last) {
    if (!snap) return;
    last = snap;
    const view = projectCharacter(station, snap, {kind: snap.phase, feedback: snap.feedback});
    character.render(view);
    board.replaceChildren();
    root.dataset.solved = String(snap.solved);
    if (snap.solved) board.append(el('p', {class: 'gx-discovery', text: view.discovery}), el('p', {class: 'gx-transition', text: view.transition}));
    else if (sid === 'ml10_23') render23(snap.state); else render24(snap.state);
    status.textContent = snap.phase === 'ERROR' || snap.phase === 'HINT' ? snap.feedback : '';
    root.querySelector('.gx-tools [data-testid=hint]').disabled = snap.solved;
  }
  return Object.freeze({update(snap) { paint(snap); }, dispose() { character.dispose(); root.remove(); }});
}
