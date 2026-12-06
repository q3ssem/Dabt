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

// MINDLAB VI PURIFICATION — patch a live subtree from a freshly built one: same tag (and data-key) at the
// same position keeps the node (an <img> keeps its decoded bitmap); only changed attributes/text are
// written. Nodes carrying their own listeners must have a stable data-key so a different control is
// never reused in their place.
function syncAttributes(a, b) {
  for (const {name} of [...a.attributes]) if (!b.hasAttribute(name)) a.removeAttribute(name);
  for (const {name, value} of b.attributes) if (a.getAttribute(name) !== value) a.setAttribute(name, value);
  if ('disabled' in a) a.disabled = b.disabled;
}
const sameKind = (a, b) => a.nodeType === b.nodeType && (a.nodeType !== 1 || (a.tagName === b.tagName && a.getAttribute('data-key') === b.getAttribute('data-key')));
export function patchChildren(live, next) {
  let a = live.firstChild, b = next.firstChild;
  while (b) {
    const nb = b.nextSibling;
    if (a && sameKind(a, b)) {
      if (a.nodeType === 1) { syncAttributes(a, b); patchChildren(a, b); } else if (a.nodeValue !== b.nodeValue) a.nodeValue = b.nodeValue;
      a = a.nextSibling;
    } else live.insertBefore(b, a);
    b = nb;
  }
  while (a) { const na = a.nextSibling; a.remove(); a = na; }
}
