'use strict';

const assert = require('node:assert/strict');
const path = require('node:path');
const { test } = require('node:test');
const { chromium } = require('playwright');

test('WinterNight cancels repairs and restores a single companion across ten cycles', async t => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
  t.after(() => browser.close());
  const page = await browser.newPage({ reducedMotion: 'no-preference' });
  page.setDefaultTimeout(6000);
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => {
    if (message.type() === 'warning' && message.text().includes('WinterNight')) errors.push(message.text());
  });
  await page.route('**/*', route => route.fulfill({
    contentType: 'text/html',
    body: '<!doctype html><main class="Root__main-view" style="position:relative;width:900px;height:550px"></main>'
  }));
  await page.goto('https://winter.test/');
  const prefs = JSON.stringify({ eco: true, coat: 'silver', drag: false });
  await page.evaluate(saved => {
    localStorage.setItem('winter-cat.preferences.3', saved);
    localStorage.setItem('metro39.settings.1', JSON.stringify({ mode: 'winter', bundleVersion: 1 }));
    localStorage.setItem('metro39.settings.1.introPlayed.voice', '1');
    window.repairs = { popped: 0, fixed: 0 };
    document.addEventListener('winter-pop', () => repairs.popped++);
    document.addEventListener('winter-fixed', () => repairs.fixed++);
  }, prefs);
  await page.addScriptTag({ path: path.resolve(__dirname, '../../metro-2039.js') });

  // Count native listeners without replacing the extension's event APIs.
  const cdp = await page.context().newCDPSession(page);
  const { result } = await cdp.send('Runtime.evaluate', { expression: 'document' });
  async function listeners() {
    const { listeners } = await cdp.send('DOMDebugger.getEventListeners', { objectId: result.objectId });
    return listeners.filter(item => ['keydown', 'pointermove', 'visibilitychange'].includes(item.type))
      .map(item => item.type + ':' + item.useCapture).sort();
  }
  const initial = await listeners();
  let metroListeners;
  const strip = page.locator('.winter-cat-lights');
  const bulb = strip.locator('.bulb').first();
  const resident = strip.locator('.cat.resident:not([hidden])');
  const settings = page.locator('#metro39-settings');
  async function choose(mode) {
    await page.keyboard.press('Alt+Shift+KeyM');
    await settings.locator('[data-mode="' + mode + '"]').click();
    await settings.locator('#done').click();
    await page.waitForFunction(m => JSON.parse(localStorage.getItem('metro39.settings.1')).mode === m, mode);
  }
  await resident.waitFor();
  // Start a repair and open the panel in the very same task, before a slow CI frame can finish it.
  await bulb.evaluate(button => {
    button.click();
    if (!button.classList.contains('out')) throw new Error('Repair did not start');
    window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyM', altKey: true, shiftKey: true }));
  });
  await settings.locator('[data-mode="metro"]').click();
  await settings.locator('#done').click();
  // The original repair takes about one second, including the exit animation.
  await page.waitForTimeout(1400);
  assert.deepEqual(await page.evaluate(() => repairs), { popped: 1, fixed: 0 });
  for (let cycle = 1; cycle <= 10; cycle++) {
    if (cycle > 1) await choose('metro');
    assert.equal(await strip.count(), 0);
    if (cycle === 1) {
      metroListeners = await listeners();
      assert.ok(metroListeners.length < initial.length);
    }
    assert.deepEqual(await listeners(), metroListeners);
    assert.equal(await page.locator('#metro39-winter').count(), 0);
    assert.equal(await page.evaluate(() => window.__winterCatActive), undefined);
    await choose('winter');
    await resident.waitFor();
    assert.deepEqual(await listeners(), initial);
    assert.equal(await strip.count(), 1);
    assert.equal(await strip.locator('.resident').count(), 1);
    assert.equal(await page.locator('#metro39-winter').count(), 1);
    assert.equal(await strip.evaluate(node => node.hasAttribute('data-eco') && !node.hasAttribute('data-drag')), true);
    assert.equal(await page.evaluate(() => localStorage.getItem('winter-cat.preferences.3')), prefs);
  }
  assert.deepEqual(await page.evaluate(() => repairs), { popped: 1, fixed: 0 });
  await bulb.click();
  await page.waitForFunction(() => repairs.fixed > 0);
  await resident.waitFor();
  assert.equal(await bulb.getAttribute('aria-disabled'), null);
  assert.deepEqual(await page.evaluate(() => repairs), { popped: 2, fixed: 1 });
  assert.deepEqual(errors, []);
});
