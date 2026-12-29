'use strict';
const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');
const vm = require('node:vm');
const { test } = require('node:test');
const { chromium } = require('playwright');

// Test the actual observer in isolation as well, without requiring a browser.
test('WinterNight panel change scheduling filters unrelated records', () => {
  const source = fs.readFileSync(path.resolve(__dirname, '../../src/winter/createWinter.js'), 'utf8');
  const block = source.slice(source.indexOf('  let refreshFrame=0;'), source.indexOf('  function refresh(){'));
  let callback, frames=0;
  const panel={isConnected:true}, host={isConnected:true};
  const mounted=new Map([[panel,{host}]]);
  const context=vm.createContext({
    mounted, paused:false, refresh(){},
    MutationObserver:class { constructor(fn){callback=fn} },
    requestAnimationFrame(){return ++frames}
  });
  vm.runInContext(block,context);
  const relevant={nodeType:1,matches:()=>true,querySelector:()=>null};
  const subtree={nodeType:1,matches:()=>false,querySelector:()=>relevant};
  const irrelevant={nodeType:1,matches:()=>false,querySelector:()=>null};
  const text={nodeType:3};
  const notify=(addedNodes=[],removedNodes=[])=>callback([{addedNodes,removedNodes}]);
  const reset=()=>vm.runInContext('refreshFrame=0',context);
  for(let i=0;i<10;i++)notify([irrelevant,text],[irrelevant]);
  assert.equal(frames,0);
  notify([subtree]);assert.equal(frames,1);
  notify([relevant]);assert.equal(frames,1); // coalesces until next display frame
  reset();notify([],[relevant]);assert.equal(frames,2);
  reset();host.isConnected=false;notify([],[irrelevant]);assert.equal(frames,3);
  reset();context.paused=true;notify([relevant]);assert.equal(frames,3);
});

test('WinterNight ignores unrelated ancestor churn but rescans for moved/replaced panels', async t => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
  t.after(() => browser.close());
  const page = await browser.newPage({ reducedMotion: 'reduce' });
  await page.route('**/*', route => route.fulfill({
    contentType: 'text/html',
    body: '<!doctype html><section id="layout"><main class="Root__main-view" style="position:relative;width:900px;height:550px"></main></section>'
  }));
  await page.goto('https://winter.test/');
  await page.evaluate(() => {
    localStorage.setItem('metro39.settings.1', JSON.stringify({ mode: 'winter', bundleVersion: 1 }));
    localStorage.setItem('metro39.settings.1.introPlayed.voice', '1');
    const original = document.querySelector;
    window.panelQueries = 0;
    document.querySelector = function(selector) {
      if (selector === '.Root__main-view') panelQueries++;
      return original.call(this, selector);
    };
  });
  await page.addScriptTag({ path: path.resolve(__dirname, '../../metro-2039.js') });
  await page.locator('.winter-cat-lights').waitFor();
  const settle = () => page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
  await settle();
  const initial = await page.evaluate(() => panelQueries);
  for (let i=0; i<10; i++) {
    await page.evaluate(() => {
      const el = document.createElement('aside');
      document.querySelector('#layout').append(el);
      el.remove();
    });
    await settle();
  }
  assert.equal(await page.evaluate(() => panelQueries), initial);
  await page.evaluate(() => {
    const layout = document.querySelector('#layout');
    const next = document.createElement('section');
    next.innerHTML = '<aside class="Root__right-sidebar" style="position:relative;width:300px;height:550px"></aside>';
    layout.append(next);
  });
  await page.waitForFunction(() => document.querySelector('.Root__right-sidebar .winter-cat-lights'));
  assert.equal(await page.locator('.winter-cat-lights').count(), 2);
  const old = await page.evaluate(() => {
    const layout = document.querySelector('#layout');
    const main = document.querySelector('.Root__main-view');
    const newParent = document.createElement('article');
    layout.append(newParent);
    newParent.append(main);
    return panelQueries;
  });
  await settle();
  assert.ok(await page.evaluate(() => panelQueries) > old);
  await page.evaluate(() => {
    const main = document.querySelector('.Root__main-view');
    const replacement = document.createElement('main');
    replacement.className = main.className;
    replacement.style.cssText = main.style.cssText;
    main.replaceWith(replacement);
  });
  await page.waitForFunction(() => document.querySelector('.Root__main-view .winter-cat-lights'));
  assert.equal(await page.locator('.winter-cat-lights').count(), 2);
});
