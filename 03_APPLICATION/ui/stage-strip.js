/* CRYSTAL — shared stage selector for multi-stage puzzles (R03).
   Multi-stage engines expose their stages as a <select> whose option values are stageIds. The engine listens to
   'change', sets .value itself, marks locked stages with option.disabled and (where it tracks it) completed stages
   with a trailing ✓. This component reads exactly that contract:
   - in place of the dropdown: one 44px stage button («المرحلة ٣ من ١٩»), same footprint as the dropdown it
     replaces, so no engine layout changes;
   - on tap: a CRYSTAL sheet over the puzzle with every stage as a numbered button and its state
     (current, completed, locked).
   The <select> stays in the DOM (hidden) as the single source of truth: choosing a stage sets select.value and
   dispatches the same 'change' a player would. stageId, solving, unlocking and saving stay in the engine.
   One component for all engines; engine files are not modified. */

export const STAGE_STRIP_CSS = `
.ml-stage-src{display:none!important}
.ml-stage-chip{display:inline-flex;align-items:center;justify-content:center;gap:6px;min-width:var(--runtime-touch,var(--ml-touch-min,44px))!important;min-height:var(--runtime-touch,var(--ml-touch-min,44px))!important;padding:0 14px;border-radius:var(--ml-radius-pill,999px);border:var(--ml-border-thin,1px) solid var(--ml-color-line,#cfc0a7);background:var(--ml-color-surface,#fffcf5);color:var(--ml-color-ink,#292621);font:var(--ml-font-weight-bold,700) calc(14px * var(--ml-text-scale,1))/1.2 var(--ml-font-family,system-ui,sans-serif);font-variant-numeric:tabular-nums;cursor:pointer;white-space:nowrap;max-inline-size:100%;box-sizing:border-box}
.ml-stage-chip::after{content:'';inline-size:7px;block-size:7px;border:solid currentColor;border-width:0 2px 2px 0;transform:rotate(45deg) translate(-2px,-2px);opacity:.7}
.ml-stage-chip:focus-visible{outline:3px solid var(--ml-color-focus,#1f5f8b);outline-offset:2px}
.ml-stage-chip:active{transform:scale(var(--ml-state-pressed-scale,.97))}
`;

const SHEET_CSS = `
.ml-stage-sheet{position:fixed;inset:0;z-index:2147483000;display:flex;align-items:flex-end;justify-content:center;background:rgba(41,38,33,.38);padding:0 max(10px,env(safe-area-inset-right)) 0 max(10px,env(safe-area-inset-left))}
.ml-stage-sheet[hidden]{display:none}
.ml-stage-panel{inline-size:min(560px,100%);max-block-size:min(78vh,620px);overflow:auto;overscroll-behavior:contain;background:var(--ml-color-surface,#fffcf5);color:var(--ml-color-ink,#292621);border-radius:var(--ml-radius-large,22px) var(--ml-radius-large,22px) 0 0;box-shadow:var(--ml-shadow-raised);padding:var(--ml-space-4,16px) var(--ml-space-4,16px) max(var(--ml-space-5,24px),env(safe-area-inset-bottom));font-family:var(--ml-font-family,system-ui,sans-serif)}
.ml-stage-head{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-block-end:var(--ml-space-3,12px)}
.ml-stage-head h2{margin:0;font-size:calc(18px * var(--ml-text-scale,1))}
.ml-stage-head p{margin:2px 0 0;font-size:calc(13px * var(--ml-text-scale,1));color:var(--ml-color-ink-muted,#62584b)}
.ml-stage-close{min-width:44px;min-height:44px;border-radius:50%;border:1px solid var(--ml-color-line,#cfc0a7);background:transparent;color:inherit;font-size:22px;line-height:1;cursor:pointer}
.ml-stage-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(52px,1fr));gap:var(--ml-space-2,8px)}
.ml-stage-grid button{position:relative;min-width:44px;min-height:52px;border-radius:var(--ml-radius-medium,14px);border:1px solid var(--ml-color-line,#cfc0a7);background:var(--ml-color-paper,#f4ebdd);color:var(--ml-color-ink,#292621);font:700 calc(17px * var(--ml-text-scale,1))/1 var(--ml-font-family,system-ui,sans-serif);font-variant-numeric:tabular-nums;cursor:pointer}
.ml-stage-grid button:focus-visible,.ml-stage-close:focus-visible{outline:3px solid var(--ml-color-focus,#1f5f8b);outline-offset:2px}
.ml-stage-grid button[data-state=done]{background:color-mix(in srgb,var(--ml-color-success,#2f6b4f) 14%,var(--ml-color-surface,#fffcf5));border-color:var(--ml-color-success,#2f6b4f);color:var(--ml-color-success,#2f6b4f)}
.ml-stage-grid button[data-state=done]::after{content:'✓';position:absolute;inset-block-start:4px;inset-inline-end:6px;font-size:12px}
.ml-stage-grid button[aria-current=step]{background:var(--ml-color-accent,#84552e);border-color:var(--ml-color-accent,#84552e);color:var(--ml-color-accent-ink,#fffaf0);box-shadow:var(--ml-shadow-card)}
.ml-stage-grid button:disabled{opacity:var(--ml-state-disabled-opacity,.5);border-style:dashed;cursor:not-allowed}
.ml-stage-grid button:disabled::after{content:'🔒';position:absolute;inset-block-start:3px;inset-inline-end:4px;font-size:11px}
.ml-stage-legend{display:flex;flex-wrap:wrap;gap:12px;margin-block-start:var(--ml-space-3,12px);font-size:calc(12px * var(--ml-text-scale,1));color:var(--ml-color-ink-muted,#62584b)}
html[data-contrast=high] .ml-stage-grid button{border-width:2px;border-color:currentColor}
`;

let sheetSheet = null;
function ensureSheetStyles(doc) {
  if (!sheetSheet) { sheetSheet = new CSSStyleSheet(); sheetSheet.replaceSync(SHEET_CSS); }
  if (!doc.adoptedStyleSheets.includes(sheetSheet)) doc.adoptedStyleSheets = [...doc.adoptedStyleSheets, sheetSheet];
}

const isStageSelect = s => s.tagName === 'SELECT' && !s.dataset.mlStage && s.options.length > 1 &&
  // only the stage contract: an explicit stage label/class, or every option named as a stage. Numeric-only selects
  // are game controls (e.g. 054 chooses a coin 1–12) and are never touched.
  (/مرحل/.test(s.getAttribute('aria-label') || '') || s.classList.contains('stages') || [...s.options].every(o => /مرحل/.test(o.textContent)));

const stateOf = o => o.disabled ? 'locked' : (o.dataset.mlCompleted==='true'||/✓/.test(o.textContent)) ? 'done' : 'open';

function enhance(sel) {
  sel.dataset.mlStage = '1';
  const chip = sel.ownerDocument.createElement('button');
  chip.type = 'button';
  chip.className = 'ml-stage-chip';
  chip.setAttribute('aria-haspopup', 'dialog');
  sel.classList.add('ml-stage-src');
  sel.setAttribute('aria-hidden', 'true');
  sel.tabIndex = -1;
  sel.after(chip);

  let sheet = null, grid = null, sub = null, last = '';
  const renderChip = () => {
    const n = sel.options.length, i = Math.max(0, sel.selectedIndex) + 1;
    chip.textContent = `المرحلة ${i} من ${n}`;
    const done = [...sel.options].filter(o => stateOf(o) === 'done').length;
    chip.setAttribute('aria-label', `اختيار المرحلة. الحالية ${i} من ${n}${done ? `، المكتملة ${done}` : ''}`);
  };
  const renderGrid = () => {
    if (!grid) return;
    const opts = [...sel.options];
    if (grid.children.length !== opts.length) {
      grid.replaceChildren(...opts.map((o, i) => {
        const b = document.createElement('button');
        b.type = 'button'; b.dataset.stage = o.value; b.textContent = String(i + 1);
        return b;
      }));
    }
    let done = 0, locked = 0;
    opts.forEach((o, i) => {
      const b = grid.children[i], st = stateOf(o), current = o.value === sel.value;
      if (st === 'done') done++;
      if (st === 'locked') locked++;
      b.dataset.stage = o.value; b.disabled = o.disabled; b.dataset.state = st;
      if (current) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
      b.setAttribute('aria-label', `المرحلة ${i + 1}${st === 'done' ? '، مكتملة' : ''}${st === 'locked' ? '، مقفلة' : ''}${current ? '، الحالية' : ''}`);
    });
    sub.textContent = `${opts.length} مرحلة${done ? ` · ${done} مكتملة` : ''}${locked ? ` · ${locked} مقفلة` : ''}`;
  };
  const render = () => {
    const sig = [...sel.options].map(o => o.value + ':' + stateOf(o) + ':' + String(o.disabled)).join('|') + '#' + sel.value + (grid ? 'g' : '');
    if (sig === last) return;
    last = sig; renderChip(); renderGrid();
  };

  const onKey = e => {
    if (e.key === 'Escape') { e.preventDefault(); close(); return; }
    if (e.key === 'Tab' && sheet) { // keep focus inside the sheet
      const f = [...sheet.querySelectorAll('button:not(:disabled)')];
      if (!f.length) return;
      const first = f[0], lastB = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); lastB.focus(); }
      else if (!e.shiftKey && document.activeElement === lastB) { e.preventDefault(); first.focus(); }
    }
  };
  function close(focusChip = true) {
    if (!sheet || sheet.hidden) return;
    sheet.hidden = true;
    document.removeEventListener('keydown', onKey, true);
    if (focusChip && chip.isConnected) chip.focus({preventScroll: true});
  }
  const build = () => {
    ensureSheetStyles(document);
    sheet = document.createElement('div');
    sheet.className = 'ml-stage-sheet'; sheet.hidden = true;
    const panel = document.createElement('div');
    panel.className = 'ml-stage-panel';
    panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-modal', 'true');
    const head = document.createElement('div'); head.className = 'ml-stage-head';
    const t = document.createElement('div'); const h = document.createElement('h2');
    h.id = 'ml-stage-title-' + Math.random().toString(36).slice(2, 8); h.textContent = 'اختر المرحلة';
    sub = document.createElement('p'); t.append(h, sub);
    panel.setAttribute('aria-labelledby', h.id);
    const x = document.createElement('button'); x.type = 'button'; x.className = 'ml-stage-close'; x.textContent = '×'; x.setAttribute('aria-label', 'إغلاق');
    head.append(t, x);
    grid = document.createElement('div'); grid.className = 'ml-stage-grid'; grid.setAttribute('role', 'group'); grid.setAttribute('aria-label', 'المراحل');
    const legend = document.createElement('div'); legend.className = 'ml-stage-legend';
    for (const s of ['● الحالية', '✓ مكتملة', '🔒 مقفلة']) { const sp = document.createElement('span'); sp.textContent = s; legend.append(sp); }
    panel.append(head, grid, legend); sheet.append(panel);
    sheet.addEventListener('click', e => { if (e.target === sheet) close(); });
    x.addEventListener('click', () => close());
    grid.addEventListener('click', e => {
      const b = e.target.closest('button[data-stage]');
      if (!b || b.disabled) return;
      const option=[...sel.options].find(o=>o.value===b.dataset.stage);if(!option||option.disabled){last='';render();return;}
      if (b.dataset.stage !== sel.value) {
        sel.value = b.dataset.stage;
        sel.dispatchEvent(new Event('change', {bubbles: true}));
      }
      close();
    });
    document.body.append(sheet);
  };
  chip.addEventListener('click', () => {
    if (!sheet) build();
    last = ''; render();
    sheet.hidden = false;
    document.addEventListener('keydown', onKey, true);
    const cur = grid.querySelector('[aria-current=step]');
    (cur || grid.querySelector('button:not(:disabled)'))?.focus({preventScroll: true});
    cur?.scrollIntoView({block: 'nearest'});
  });

  // follow the engine: it sets .value directly (no event) and edits options (disabled, ✓) on every update
  const proto = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value');
  Object.defineProperty(sel, 'value', {configurable: true, get() { return proto.get.call(this); }, set(v) { proto.set.call(this, v); queueMicrotask(render); }});
  const changes=new MutationObserver(() => render());changes.observe(sel, {subtree: true, childList: true, attributes: true, characterData: true});
  sel.addEventListener('change', render);
  // the puzzle closes (route change / engine teardown): remove its sheet with it
  const gone = new MutationObserver(() => { if (!chip.isConnected) { close(false); sheet?.remove(); changes.disconnect(); gone.disconnect(); } });
  gone.observe(document.body, {subtree: true, childList: true});
  const localRoot=sel.getRootNode();if(localRoot!==document)gone.observe(localRoot,{subtree:true,childList:true});
  render();
}

/** Enhance every stage <select> inside the puzzle's shadow roots, now and when the engine rebuilds its controls. */
export function enhanceStages(root) {
  const scan = r => r.querySelectorAll('select').forEach(s => { if (isStageSelect(s)) enhance(s); });
  const visit = n => n.querySelectorAll('*').forEach(e => {
    const r = e.shadowRoot;
    if (!r) return;
    scan(r);
    if (!r.__mlStageWatch) {
      r.__mlStageWatch = true;
      new MutationObserver(() => scan(r)).observe(r, {subtree: true, childList: true});
    }
    visit(r);
  });
  scan(root);
  visit(root);
}
