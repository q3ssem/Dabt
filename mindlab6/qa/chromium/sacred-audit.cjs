const { chromium } = require('playwright');
const { mkdirSync, readFileSync, writeFileSync } = require('node:fs');
const { join } = require('node:path');

const evidence = process.env.SACRED_EVIDENCE;
const sizes = [[320, 550], [390, 730], [680, 310], [744, 1000], [1180, 770]];
const base = 'http://127.0.0.1:8770';
const inputs = JSON.parse(readFileSync(join(evidence, 'inputs.json')));
const cases = [];
const screenshots = new Set();
const screenshotsPerPuzzle = new Map();
const effects = ['[role=status]', '[role=alert]', '[aria-live]', '#notice', '#message', '#status', '#winbanner', '#success'];

const sharedCandidates = new Map([
  ['TOUCH_INTERCEPTED', 'hit testing / layer order'],
  ['TOUCH_TARGET_SIZE', 'control sizing'],
  ['CONTENT_OVERFLOW', 'responsive layout'],
  ['OUTSIDE_VIEWPORT', 'responsive layout / safe content bounds'],
  ['CONTROL_OVERLAP', 'responsive layout / layer order'],
  ['THEME_UNCHANGED', 'theme tokens or theme propagation'],
  ['RESIZE_STATE_CHANGED', 'orientation state persistence'],
]);

function clean(value) {
  return String(value).replace(/data:[^\s)]+/g, '[embedded asset]').slice(0, 240);
}

async function screen(page) {
  return page.evaluate(selectors => {
    const shown = node => !!node.getClientRects().length && getComputedStyle(node).visibility === 'visible';
    const label = node => node.id || node.getAttribute('aria-label') || node.textContent.trim().slice(0, 50) || node.localName;
    const controls = [...document.querySelectorAll('button:not([disabled]), [role=button], a[href], [tabindex="0"]')]
      .filter(shown).slice(0, 200).map(node => {
        const { x, y, width, height } = node.getBoundingClientRect();
        const top = document.elementFromPoint(x + width / 2, y + height / 2);
        return { name: label(node), x, y, width, height, hit: node.contains(top), blocksWith: top && label(top) };
      });
    const targets = [document.documentElement, document.body, document.querySelector('main, #app, #game')].filter(Boolean);
    const palette = targets.map(node => {
      const css = getComputedStyle(node);
      return [css.backgroundColor, css.color, css.borderColor];
    });
    const notices = [...document.querySelectorAll(selectors.join(','))].filter(shown).map(x => x.textContent.trim().slice(0, 170));
    const viewport = [innerWidth, innerHeight];
    const scroll = [document.documentElement.scrollWidth, document.documentElement.scrollHeight];
    const undecoded = [...document.images].filter(node => shown(node) && node.complete && !node.naturalWidth).map(label);
    const state = [...document.querySelectorAll('main *, #app *, #board *')].filter(shown).slice(0, 350).map(node =>
      [node.id, node.getAttribute('class'), node.getAttribute('aria-pressed'), node.getAttribute('aria-selected')]);
    return { viewport, scroll, controls, notices, palette, undecoded,
      state: JSON.stringify(state).slice(0, 35000),
      marker: document.querySelector('#level,#chapter,#variantLabel')?.textContent.trim() || '',
      victory: notices.filter(x => /أحسنت|فوز|نجاح|فزت|انتصار|تم الحل|تمّ الحل|success|you won/i.test(x)) };
  }, effects);
}

function layout(frame, phase, issue) {
  const [width, height] = frame.viewport;
  if (frame.scroll[0] > width + 1 || frame.scroll[1] > height + 1)
    issue('CONTENT_OVERFLOW', { phase, viewport: frame.viewport, scroll: frame.scroll });
  for (const [index, c] of frame.controls.entries()) {
    const detail = { phase, target: c.name, box: [c.x, c.y, c.width, c.height].map(Math.round) };
    if (c.x < -1 || c.y < -1 || c.x + c.width > width + 1 || c.y + c.height > height + 1)
      issue('OUTSIDE_VIEWPORT', detail);
    if (!c.hit) issue('TOUCH_INTERCEPTED', { ...detail, blocker: c.blocksWith });
    if (c.width < 43.9 || c.height < 43.9) issue('TOUCH_TARGET_SIZE', detail);
    for (const other of frame.controls.slice(index + 1)) {
      const overlapWidth = Math.min(c.x + c.width, other.x + other.width) - Math.max(c.x, other.x);
      const overlapHeight = Math.min(c.y + c.height, other.y + other.height) - Math.max(c.y, other.y);
      if (overlapWidth > 1 && overlapHeight > 1)
        issue('CONTROL_OVERLAP', { phase, target: c.name, other: other.name });
    }
  }
  if (frame.undecoded.length) issue('ASSET_NOT_DECODED', { phase, targets: frame.undecoded });
}

async function findControl(page, selector) {
  for (const locator of await page.locator(selector).all()) {
    if (await locator.isVisible() && await locator.isEnabled()) return locator;
  }
  return null;
}

const winReplays = {
  async pz_pmirror(page, tap) {
    for (let step = 0; step < 18; step++) {
      if (await page.evaluate(() => window.MindLab49.snapshot().trace.won))
        return page.locator('#success[aria-hidden="false"]');
      const index = await page.evaluate(() => window.MindLab49.hint());
      if (!Number.isInteger(index)) throw Error('The original engine stopped offering a mirror move');
      await tap(`[data-mirror="${index}"]`);
    }
    throw Error('Original mirror challenge did not reach a win');
  },
  async pz_sudo(page, tap, root) {
    const [level] = JSON.parse(readFileSync(join(root, 'source', 'bank.json')));
    for (const [cell, given] of level.givens.entries()) {
      if (given >= 0) continue;
      await tap(`[data-token="${level.solution[cell]}"]`);
      await tap(`[data-cell="${cell}"]`);
    }
    return page.locator('#message.success');
  },
  async pz_pjail(page, tap) {
    const solution = await page.evaluate(() => window.jailDebug.solve()[0]);
    for (const [slot, event] of solution.order.entries()) {
      await tap(`.event[data-event="${event}"]`);
      await tap(`[data-slot="${slot}"]`);
    }
    await tap(`[data-w="${solution.liar}"]`);
    await tap('#accuse');
    await tap('#submit');
    return page.locator('.terminal').filter({ hasText: 'أُغلقت القضية' });
  },
};

async function auditCase(browser, row, viewport, theme) {
  const result = { id: row.id, viewport, theme, issues: [], actions: {}, errors: [], entry: row.entry, outcome: 'ERROR' };
  const issue = (code, detail) => {
    if (result.issues.length < 100) result.issues.push({ code, ...detail });
  };
  const context = await browser.newContext({
    viewport: { width: viewport[0], height: viewport[1] },
    isMobile: true, hasTouch: true, deviceScaleFactor: 1, colorScheme: theme, serviceWorkers: 'block'
  });
  try {
    await context.route(url => !['data:', 'blob:'].includes(url.protocol) && url.origin !== base, route => {
      issue('EXTERNAL_REQUEST_BLOCKED', { origin: new URL(route.request().url()).origin });
      return route.abort();
    });
    const page = await context.newPage();
    page.on('console', message => {
      if (message.type() === 'error') result.errors.push({ kind: 'console', message: clean(message.text()) });
    });
    page.on('pageerror', error => result.errors.push({ kind: 'pageerror', message: clean(error.message) }));
    page.on('response', response => {
      if (response.status() >= 400) result.errors.push({ kind: 'http', status: response.status(),
        path: clean(new URL(response.url()).pathname) });
    });
    const response = await page.goto(base + '/' + row.id + '/' + row.entry.split('/').map(encodeURIComponent).join('/'),
      { waitUntil: 'load', timeout: 10000 });
    if (response?.status() !== 200) throw Error('Original HTML did not return 200');
    await page.locator('body').waitFor({ state: 'visible', timeout: 3000 });

    const screenshot = async (phase, findings) => {
      if (!findings.length) return;
      const key = row.id + '-' + viewport.join('x') + '-' + theme + '-' + phase;
      const count = screenshotsPerPuzzle.get(row.id) || 0;
      if (count >= 4 || screenshots.size >= 32 || screenshots.has(key)) return;
      screenshotsPerPuzzle.set(row.id, count + 1);
      screenshots.add(key);
      try {
        await page.screenshot({ path: join(evidence, 'screenshots', key + '.jpg'), type: 'jpeg', quality: 68, timeout: 3000 });
        (result.screenshots ||= []).push('screenshots/' + key + '.jpg');
      } catch (error) {
        result.errors.push({ kind: 'screenshot', message: clean(error.message) });
      }
    };

    const click = async (name, selectors) => {
      const control = await findControl(page, selectors);
      if (!control) {
        result.actions[name] = { outcome: 'NO_VISIBLE_ENABLED_CONTROL' };
        return false;
      }
      const before = await screen(page);
      try {
        await control.tap({ timeout: 1800 });
        const after = await screen(page);
        result.actions[name] = { outcome: 'TAP_DISPATCHED',
          observableChange: before.state !== after.state || before.marker !== after.marker ||
            JSON.stringify(before.notices) !== JSON.stringify(after.notices) };
        return true;
      } catch (error) {
        const message = clean(error.message);
        issue(message.includes('intercepts pointer') ? 'TOUCH_INTERCEPTED' : 'CONTROL_TAP_BLOCKED', { phase: name, message });
        result.actions[name] = { outcome: 'TAP_BLOCKED', message };
        return false;
      }
    };

    const initial = await screen(page);
    if (theme === 'dark') {
      await page.emulateMedia({ colorScheme: 'light' });
      const light = await screen(page);
      await page.emulateMedia({ colorScheme: 'dark' });
      const dark = await screen(page);
      if (JSON.stringify(dark.palette) === JSON.stringify(light.palette))
        issue('THEME_UNCHANGED', { phase: 'initial', scope: 'document and game-root colors under prefers-color-scheme' });
    }
    layout(initial, 'initial', issue);
    await screenshot('initial', result.issues);
    const priorIssues = result.issues.length;
    await click('start', '#start, #begin, #enter, button[aria-label="ابدأ"], [data-action="start"]');
    layout(await screen(page), 'play', issue);
    await click('hint', '#hint, button[aria-label*="تلميح"], [data-action="hint"]');
    await screenshot('play', result.issues.slice(priorIssues));
    const replay = winReplays[row.id];
    if (replay) {
      try {
        const notice = await replay(page, selector => page.locator(selector).tap({ timeout: 1400 }),
          join(process.env.SACRED_FIXTURES, row.id));
        await notice.waitFor({ state: 'visible', timeout: 2200 });
        result.actions.victory = { outcome: 'WIN_NOTICE_VISIBLE_AFTER_REAL_TOUCH', text: clean(await notice.innerText()) };
        const previous = result.issues.length;
        layout(await screen(page), 'victory', issue);
        await screenshot('victory', result.issues.slice(previous));
      } catch (error) {
        const message = clean(error.message);
        result.actions.victory = { outcome: 'WIN_PATH_INTERRUPTED', message };
        issue('WIN_PATH_INTERRUPTED', { phase: 'victory', message });
        await screenshot('victory', [message]);
      }
    }
    await click('navigation', '#next, #prev, #home, #return, [data-action="next"], [data-action="home"]');
    const beforeRotate = await screen(page);
    await page.setViewportSize({ width: viewport[1], height: viewport[0] });
    const onRotate = await screen(page);
    layout(onRotate, 'rotate', issue);
    await page.setViewportSize({ width: viewport[0], height: viewport[1] });
    const afterRotate = await screen(page);
    result.actions.rotation = { outcome: 'VIEWPORT_ROTATED_AND_RESTORED', size: onRotate.viewport,
      markerBefore: beforeRotate.marker, markerAfter: afterRotate.marker };
    if (beforeRotate.marker && beforeRotate.marker !== afterRotate.marker)
      issue('RESIZE_STATE_CHANGED', { phase: 'rotate' });
    result.actions.victory ||= { outcome: afterRotate.victory.length ? 'VISIBLE_NOTICE_OBSERVED' : 'WIN_STATE_NOT_EXERCISED' };
    result.outcome = 'EXECUTED';
  } catch (error) {
    result.errors.push({ kind: 'navigation_or_runtime', message: clean(error.message) });
  } finally {
    await context.close();
    if (result.errors.some(item => item.kind !== 'screenshot')) issue('BROWSER_ERROR', { count: result.errors.length });
  }
  return result;
}

async function main() {
  mkdirSync(join(evidence, 'screenshots'), { recursive: true });
  const browser = await chromium.launch({ channel: 'chromium' });
  try {
    if (browser.version() !== process.env.CHROMIUM_VERSION) throw Error('Chromium version mismatch');
    for (const row of inputs.filter(row => row.inputStatus === 'SHA256_VERIFIED')) {
      for (const viewport of sizes) {
        for (const theme of ['light', 'dark']) {
          try { cases.push(await auditCase(browser, row, viewport, theme)); }
          catch (error) { cases.push({ id: row.id, viewport, theme, outcome: 'ERROR', errors: [{ message: clean(error.message) }], issues: [] }); }
        }
      }
      writeFileSync(join(evidence, 'cases.json'), JSON.stringify(cases, null, 2));
    }
  } finally {
    await browser.close();
  }

  const coverage = inputs.map(row => {
    const recorded = cases.filter(item => item.id === row.id);
    return {
      id: row.id, sha256: row.sha256,
      chromiumStatus: recorded.length === 10 && recorded.every(item => item.outcome === 'EXECUTED') ? 'CHROMIUM_TESTED' : 'CHROMIUM_TEST_INCOMPLETE',
      chromiumVerified: false, deviceVerified: false,
      casesAttempted: recorded.length,
      issueCount: recorded.reduce((count, item) => count + item.issues.length, 0)
    };
  });
  const groups = {};
  for (const item of cases) {
    for (const defect of item.issues) {
      (groups[defect.code] ||= new Set()).add(item.id);
    }
  }
  const categories = Object.entries(groups).map(([code, ids]) => ({
    code, ids: [...ids], classification: ids.size > 1 && sharedCandidates.has(code) ? 'SHARED_ARCHITECTURAL_CANDIDATE' : 'PUZZLE_SPECIFIC_OR_UNCLASSIFIED',
    candidateCause: sharedCandidates.get(code) || null
  }));
  writeFileSync(join(evidence, 'checkpoint.json'), JSON.stringify({
    scope: 'Defect discovery only', batch: process.env.SACRED_BATCH, coverage, categories,
    run: process.env.GITHUB_SERVER_URL + '/' + process.env.GITHUB_REPOSITORY + '/actions/runs/' + process.env.GITHUB_RUN_ID,
    safeAreaScope: 'viewport bounds and CSS clipping only; physical Apple safe-area insets require separate devices',
    victoryScope: 'actual touch replays where the case records a winning adapter; other cases record whether a visible notice was observed'
  }, null, 2));
  console.log(JSON.stringify({ coverage, categories }));
}

main().catch(error => { console.error(clean(error.message)); process.exitCode = 1; });
