const { expect, test } = require('@playwright/test');
const { writeFileSync } = require('node:fs');

const sizes = [[320, 550], [390, 730], [680, 310], [744, 1000], [1180, 770]];
test.use({ actionTimeout: 4000, navigationTimeout: 10000 });

const entry = '/pz_river_R08.html';
const snapshot = page => page.evaluate(() => window.MindLab53.snapshot());
const hint = page => page.evaluate(() => window.MindLab53.hint());
const palette = page => page.locator('#app').evaluate(app => {
  const style = getComputedStyle(app);
  return [style.backgroundColor, style.backgroundImage, style.color];
});

async function checkLayout(page, phase, layouts) {
  const issues = await page.evaluate(() => {
    const problems = [];
    const viewport = { width: innerWidth, height: innerHeight };
    const controls = [...document.querySelectorAll('button:not(:disabled)')].filter(node =>
      node.getClientRects().length > 0 && getComputedStyle(node).visibility === 'visible'
    );
    const boxes = controls.map(node => ({
      name: node.id || node.getAttribute('aria-label') || node.textContent.trim(),
      node,
      rect: node.getBoundingClientRect()
    }));
    for (const { name, node, rect } of boxes) {
      if (rect.left < -1 || rect.top < -1 || rect.right > viewport.width + 1 || rect.bottom > viewport.height + 1) {
        problems.push({ name, cause: 'outside viewport', rect: rect.toJSON() });
      }
      if (rect.width < 43.9 || rect.height < 43.9) {
        problems.push({ name, cause: 'touch target smaller than 44 × 44', rect: rect.toJSON() });
      }
      if (!node.contains(document.elementFromPoint(rect.x + rect.width / 2, rect.y + rect.height / 2))) {
        problems.push({ name, cause: 'touch target clipped or covered', rect: rect.toJSON() });
      }
    }
    for (let index = 0; index < boxes.length; index++) {
      const a = boxes[index];
      for (const b of boxes.slice(index + 1)) {
        const width = Math.min(a.rect.right, b.rect.right) - Math.max(a.rect.left, b.rect.left);
        const height = Math.min(a.rect.bottom, b.rect.bottom) - Math.max(a.rect.top, b.rect.top);
        if (width > 1 && height > 1) problems.push({ name: a.name, other: b.name, cause: 'touch targets overlap', width, height });
      }
    }
    const { scrollWidth, scrollHeight } = document.documentElement;
    if (scrollWidth > innerWidth + 1 || scrollHeight > innerHeight + 1) {
      problems.push({ cause: 'document overflows viewport', scrollWidth, scrollHeight, viewport });
    }
    return problems;
  });
  layouts[phase] = issues;
  expect.soft(issues, phase + ' layout').toEqual([]);
}

async function capture(page, info, state) {
  await page.screenshot({ path: info.outputPath(state + '.jpg'), type: 'jpeg', quality: 78 });
}

for (const [width, height] of sizes) {
  for (const theme of ['light', 'dark']) {
    test(`pz_river R08 ${width}×${height} ${theme}`, async ({ page }, info) => {
      test.setTimeout(85000);
      const errors = [];
      const layouts = {};
      const actions = [];
      page.on('pageerror', error => errors.push({ type: 'pageerror', message: error.message }));
      page.on('console', message => {
        if (message.type() === 'error') errors.push({ type: 'console', message: message.text() });
      });
      page.on('requestfailed', req => errors.push({ type: 'requestfailed', url: req.url(), failure: req.failure() }));
      page.on('response', res => {
        if (res.status() >= 400) errors.push({ type: 'http', url: res.url(), status: res.status() });
      });
      const step = async (name, action) => {
        await test.step(name, action);
        actions.push(name);
      };
      try {
        await page.setViewportSize({ width, height });
        await page.emulateMedia({ colorScheme: 'light' });
        await step('Load the original HTML, engine and artwork', async () => {
          const response = await page.goto(entry, { waitUntil: 'load' });
          expect(response.status()).toBe(200);
          await expect(page).toHaveTitle(/عبور النهر/);
          expect(await snapshot(page)).toMatchObject({ trips: 0, side: 0, won: false });
          for (const asset of ['#introMap', '#hull', '#driver']) {
            await expect.poll(() => page.locator(asset).evaluate(image => image.naturalWidth)).toBeGreaterThan(0);
          }
        });
        const light = await palette(page);
        await page.emulateMedia({ colorScheme: theme });
        expect(await page.evaluate(() => matchMedia('(prefers-color-scheme: dark)').matches)).toBe(theme === 'dark');
        if (theme === 'dark') expect.soft(await palette(page), 'R08 must render a different dark palette').not.toEqual(light);
        await capture(page, info, 'start');
        await checkLayout(page, 'start', layouts);
        await page.locator('#start').tap({ timeout: 3500 });
        await checkLayout(page, 'interact', layouts);

        const cross = page.locator('#cross');
        const hintButton = page.locator('#hint');
        await step('Reject an unsafe empty crossing by touch', async () => {
          await cross.tap();
          expect(await snapshot(page)).toMatchObject({ trips: 0, side: 0, error: { kind: 'unsafe' } });
        });
        await step('Show a hint without changing the engine state', async () => {
          const before = await snapshot(page);
          const move = await hint(page);
          expect(move).toMatchObject({ kind: 'load' });
          await hintButton.tap();
          await expect(page.locator(`[data-i="${move.i}"]`)).toHaveClass(/hinted/);
          expect(await snapshot(page)).toEqual(before);
        });
        await capture(page, info, 'interact');

        await step('Board a passenger and see the raft move', async () => {
          const move = await hint(page);
          await page.locator(`[data-i="${move.i}"]`).tap();
          expect((await snapshot(page)).m).toEqual(1 << move.i);
          await expect(cross).toBeEnabled({ timeout: 4000 });
          await cross.tap();
          await expect(page.locator('#boat')).toHaveClass(/sailing/);
          await expect(cross).toBeDisabled();
          await expect(page.locator('#boat')).not.toHaveClass(/sailing/, { timeout: 4000 });
          expect(await snapshot(page)).toMatchObject({ trips: 1, side: 1 });
        });
        await step('Finish the original challenge through its touch controls', async () => {
          for (let index = 0; index < 24 && !(await snapshot(page)).won; index++) {
            await expect(hintButton).toBeEnabled({ timeout: 5000 });
            const move = await hint(page);
            expect(move).not.toBeNull();
            await (move.kind === 'cross' ? cross : page.locator(`[data-i="${move.i}"]`)).tap();
          }
          await expect(page.locator('#boat')).not.toHaveClass(/sailing/, { timeout: 4000 });
          const final = await snapshot(page);
          expect(final.won).toBe(true);
          expect(final.trips).toBe(await page.evaluate(() => window.MindLab53.puzzle().min));
        });
        await checkLayout(page, 'success', layouts);
        await capture(page, info, 'success');

        await step('Reset the challenge with its own control', async () => {
          await page.locator('#reset').tap();
          expect(await snapshot(page)).toMatchObject({ s: 0, m: 0, trips: 0, side: 0, won: false, error: null });
        });
      } finally {
        writeFileSync(info.outputPath('case.json'), JSON.stringify({
          puzzleId: 'pz_river', revision: 'R08', width, height, theme, actions, layouts, errors
        }, null, 2) + '\n');
        expect.soft(errors, 'browser errors').toEqual([]);
      }
    });
  }
}
