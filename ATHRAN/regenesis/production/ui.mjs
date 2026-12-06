// Small DOM helpers shared by the production views. Views only read snapshots and emit actions.
export function h(doc, tag, props = {}, ...kids) {
  const e = doc.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (v === undefined || v === null || (v === false && !k.startsWith('aria-'))) continue;
    if (k === 'class') e.className = v;
    else if (k === 'text') e.textContent = v;
    else if (k === 'style') e.setAttribute('style', v);
    else if (k.startsWith('data-') || k.startsWith('aria-') || k === 'role' || k === 'dir' || k === 'alt' || k === 'src' || k === 'title') e.setAttribute(k, v === true ? '' : String(v));
    else e[k] = v;
  }
  for (const c of kids.flat()) if (c !== null && c !== undefined && c !== false) e.append(c);
  return e;
}
export const arNum = n => String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]);

// One root per station; actions leave the view only as a bubbling CustomEvent that the
// preview host forwards to Host.dispatch. Local selection state stays inside the view.
export function createRoot(target, eventName, {signal, label}) {
  const doc = target.ownerDocument;
  const root = h(doc, 'section', {class: 'gx-board', dir: 'rtl', 'aria-label': label});
  target.append(root);
  const send = action => {
    if (signal?.aborted || !root.isConnected) return;
    root.dispatchEvent(new doc.defaultView.CustomEvent(eventName, {bubbles: true, detail: action}));
  };
  const button = (text, action, attrs = {}) => {
    const b = h(doc, 'button', {type: 'button', ...attrs}, ...(Array.isArray(text) ? text : [text]));
    if (action) b.addEventListener('click', () => send(typeof action === 'function' ? action() : action), {signal});
    return b;
  };
  return {doc, root, send, button, el: (tag, props, ...kids) => h(doc, tag, props, ...kids)};
}

export function tools(ui, {hintLabel = 'تلميح', resetLabel = 'إعادة المحاولة'} = {}) {
  return ui.el('div', {class: 'gx-tools'},
    ui.button(hintLabel, {type: 'hint'}, {'data-testid': 'hint'}),
    ui.button(resetLabel, {type: 'reset'}, {'data-testid': 'reset'}));
}
