'use strict';
// Run with Node + Playwright. Only the local, unmodified bundle is loaded.
const assert = require('node:assert/strict');
const path = require('node:path');
const { chromium } = require('playwright');
const bundle = path.resolve(__dirname, '../../metro-2039.js');

function instrument(blocked) {
  const key = 'metro39.settings.1';
  localStorage.setItem(key, JSON.stringify({ mode: 'metro', bundleVersion: 1 }));
  const probe = window.probe = { starts: 0, stops: 0, cuts: 0, contexts: [], frames: new Set(), timers: new Set() };
  window.snapshot = () => ({
    seen: localStorage.getItem(key + '.introPlayed.voice'),
    arrival: localStorage.getItem(key + '.tunnelStart'),
    mode: JSON.parse(localStorage.getItem(key)).mode,
    intro: document.querySelectorAll('#metro39-intro').length,
    winter: document.querySelectorAll('#metro39-winter').length,
    frames: probe.frames.size, timers: probe.timers.size,
    starts: probe.starts, stops: probe.stops, cuts: probe.cuts,
    states: probe.contexts.map(ctx => ctx.state)
  });
  // Leave clocks and winter frames alone. Only count intro work.
  const raf = requestAnimationFrame, cancel = cancelAnimationFrame;
  window.requestAnimationFrame = fn => {
    if (fn.name !== 'frame') return raf(fn);
    const id = raf(t => { probe.frames.delete(id); fn(t); });
    probe.frames.add(id);
    return id;
  };
  window.cancelAnimationFrame = id => { probe.frames.delete(id); cancel(id); };
  const timeout = setTimeout, clear = clearTimeout;
  window.setTimeout = (fn, ms, ...args) => {
    if (!document.querySelector('#metro39-intro') || ![130, 1600, 6000, 6500].includes(ms))
      return timeout(fn, ms, ...args);
    const id = timeout(() => { probe.timers.delete(id); fn(...args); }, ms);
    probe.timers.add(id);
    return id;
  };
  window.clearTimeout = id => { probe.timers.delete(id); clear(id); };
  // Native FLAC decoder, source and clock. Simulate a pending autoplay request
  // only until the user explicitly presses the sound button.
  let allowed = !blocked;
  addEventListener('click', e => {
    if (e.composedPath()[0].id === 'sound') allowed = true;
  }, true);
  window.AudioContext = class extends AudioContext {
    constructor() {
      super();
      probe.contexts.push(this);
      if (!allowed) this.suspend();
    }
    resume() { return allowed ? super.resume() : new Promise(() => {}); }
    createBufferSource() {
      const source = super.createBufferSource();
      for (const [method, counter] of [['start','starts'], ['stop','stops'], ['disconnect','cuts']]) {
        const run = source[method].bind(source);
        source[method] = (...args) => { const result = run(...args); probe[counter]++; return result; };
      }
      return source;
    }
  };
}

async function check(browser, scenario) {
  const page = await browser.newPage({ viewport: { width: 980, height: 760 }, reducedMotion: 'no-preference' });
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  page.setDefaultTimeout(10000);
  const snap = () => page.evaluate(() => window.snapshot());
  const settings = page.locator('#metro39-settings');
  const sound = page.locator('#metro39-intro #sound');
  const toggle = () => page.keyboard.press('Alt+Shift+KeyM');
  const select = async mode => {
    await settings.locator('[data-mode="' + mode + '"]').click();
    await settings.locator('#done').click();
    await page.waitForFunction(m => {
      const s = window.snapshot();
      return s.mode === m && s.winter === Number(m === 'winter') &&
        !document.querySelector('#metro39-settings').shadowRoot.querySelector('dialog').open;
    }, mode);
  };
  try {
    await page.route('**/*', route => route.request().isNavigationRequest()
      ? route.fulfill({ contentType: 'text/html', body: '<!doctype html><main class="Root__main-view" style="height:92vh"></main>' })
      : route.abort());
    await page.goto('https://metro.test/');
    const blocked = scenario.startsWith('blocked');
    await page.evaluate(instrument, blocked);
    await page.addScriptTag({ path: bundle });
    if (blocked) {
      await sound.waitFor();
      const idle = await snap();
      assert.equal(idle.seen, null);
      assert.equal(idle.arrival, null);
      assert.equal(idle.starts, 0);
      if (scenario === 'blocked-play') await sound.click();
    }
    const played = !blocked || scenario === 'blocked-play';
    if (played) {
      await page.waitForFunction(() => window.snapshot().seen === '1');
      const active = await snap();
      assert.equal(active.starts, 1);
      assert.equal(active.intro, 1);
      assert.equal(active.frames, 1);
      assert.equal(active.timers, 1);
      assert.equal(active.arrival, null);
    }
    const escape = scenario.endsWith('esc');
    if (escape) await page.keyboard.press('Escape');
    else await toggle();
    await page.waitForFunction(() => !window.snapshot().intro && window.snapshot().states[0] === 'closed');
    const end = await snap();
    const seen = played || escape;
    assert.equal(end.seen, seen ? '1' : null);
    assert.equal(Number(end.arrival) > 0, seen);
    assert.equal(end.frames + end.timers, 0);
    assert.deepEqual([end.starts, end.stops, end.cuts], Array(3).fill(Number(played)));
    if (escape) await toggle();
    await select('winter');
    const winter = await snap();
    assert.equal(winter.intro, 0);
    assert.equal(winter.winter, 1);
    // Cross the original 5.6 s cut and the 6.5 s fallback deadline.
    if (scenario === 'switch') await page.waitForTimeout(6700);
    assert.deepEqual(await snap(), winter);
    await toggle();
    await select('metro');
    if (!seen) await sound.waitFor();
    // Allow the native dialog close event to run before testing for a replay.
    await page.evaluate(() => new Promise(done => requestAnimationFrame(() => requestAnimationFrame(() => done()))));
    const back = await snap();
    assert.equal(back.intro, Number(!seen));
    assert.equal(back.states.length, seen ? 1 : 2);
    assert.equal(back.arrival, end.arrival);
    assert.equal(back.seen, end.seen);
    assert.equal(back.starts, end.starts);
    assert.deepEqual(errors, []);
    console.log('PASS', scenario);
  } finally { await page.close(); }
}

(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined,
    args: ['--autoplay-policy=no-user-gesture-required', '--mute-audio'] });
  try {
    for (const scenario of ['switch', 'esc', 'blocked-switch', 'blocked-esc', 'blocked-play'])
      await check(browser, scenario);
  } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });
