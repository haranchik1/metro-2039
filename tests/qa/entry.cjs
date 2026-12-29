'use strict';

const {test} = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const {chromium} = require('playwright');

// Exercise the built entry point rather than evaluating extracted internals.
// Simulate Spotify's public events and asynchronous view replacement; never play audio.
test('entry point survives duplicate loads, playback events, hidden windows and view remount', async t => {
  const browser = await chromium.launch({executablePath: process.env.CHROMIUM_PATH});
  t.after(() => browser.close());
  const page = await browser.newPage({viewport:{width:1000,height:700}});
  page.setDefaultTimeout(7000);
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  await page.route('**/*', route => route.request().isNavigationRequest()
    ? route.fulfill({contentType:'text/html', body:'<!doctype html><div id="app"><main class="Root__main-view" style="height:90vh"><span data-testid="playback-duration">3:00</span></main></div>'})
    : route.abort());
  await page.goto('https://entry.test/');
  await page.evaluate(() => {
    const key = 'metro39.settings.1';
    localStorage.setItem(key, JSON.stringify({mode:'metro',bundleVersion:1,rotationVersion:1,cycle:3,place:1,bass:false}));
    localStorage.setItem(key+'.introPlayed.voice','1');
    const listeners = new Map(), menus = new Set();
    const player = {
      data:{item:{uri:'spotify:track:0'}},
      getDuration:()=>180000, getProgress:()=>10000, isPlaying:()=>true,
      addEventListener(name, fn) {
        if (!listeners.has(name)) listeners.set(name, []);
        listeners.get(name).push(fn);
      }
    };
    window.Spicetify = {Player:player,Menu:{Item:class {
      constructor(name,checked,fn) { this.name=name; this.fn=fn; }
      register(){ menus.add(this); }
      deregister(){ menus.delete(this); }
    }}};
    let hidden = false;
    Object.defineProperty(document,'hidden',{configurable:true,get:()=>hidden});
    window.qa = {
      visibility(value){ hidden=value; document.dispatchEvent(new Event('visibilitychange')); },
      song(n) {
        const item = {uri:'spotify:track:'+n};
        player.data.item=item;
        for(const fn of listeners.get('songchange')||[]) fn({data:{item}});
      },
      counts(){ return {song:listeners.get('songchange')?.length, pause:listeners.get('onplaypause')?.length, menus:menus.size}; },
      place(){return JSON.parse(localStorage.getItem(key)).place;},
      mode(){return JSON.parse(localStorage.getItem(key)).mode;}
    };
  });
  const bundle = path.resolve(__dirname,'../../metro-2039.js');
  await page.addScriptTag({path:bundle});
  await page.addScriptTag({path:bundle});
  const settings = page.locator('#metro39-settings');
  const fx = page.locator('#metro39-fx');
  await fx.waitFor({state:'attached'});
  assert.equal(await settings.count(),1);
  assert.deepEqual(await page.evaluate(()=>qa.counts()),{song:1,pause:1,menus:1});
  assert.equal(await page.locator('#metro39-intro').count(),0);
  await page.evaluate(()=>{qa.song(1);qa.song(1);qa.song(2);});
  assert.equal(await page.evaluate(()=>qa.place()),1,'duplicates must not advance track-count rotation');
  await page.evaluate(()=>qa.song(3));
  assert.equal(await page.evaluate(()=>qa.place()),2,'third distinct track advances exactly once');
  await page.evaluate(()=>qa.visibility(true));
  assert.equal(await fx.getAttribute('data-sleep'),'');
  // Simulate the Spotify main view disappearing, then being recreated in a different container.
  await page.evaluate(()=>document.querySelector('#app').replaceChildren());
  await fx.waitFor({state:'detached'});
  await page.evaluate(()=>{
    const main=document.createElement('main');
    main.className='main-view-container';
    main.style.height='90vh';
    document.querySelector('#app').append(main);
  });
  assert.equal(await fx.count(),0,'hidden window must defer remount');
  await page.evaluate(()=>qa.visibility(false));
  await page.locator('.main-view-container #metro39-fx').waitFor({state:'attached'});
  assert.equal(await fx.count(),1);
  await page.waitForFunction(()=>!document.querySelector('#metro39-fx').hasAttribute('data-sleep'));
  async function choose(mode) {
    await page.keyboard.press('Alt+Shift+KeyM');
    await settings.locator('[data-mode="'+mode+'"]').click();
    await settings.locator('#done').click();
    await page.waitForFunction(m=>qa.mode()===m,mode);
  }
  await choose('off');
  assert.equal(await fx.count(),0);
  assert.equal(await page.locator('#metro39-winter').count(),0);
  assert.equal(await page.evaluate(()=>document.documentElement.style.getPropertyValue('--m39-art')),'');
  await choose('winter');
  await page.locator('#metro39-winter').waitFor({state:'attached'});
  assert.equal(await page.locator('.winter-cat-lights').count(),1);
  assert.deepEqual(await page.evaluate(()=>qa.counts()),{song:1,pause:1,menus:2});
  await choose('metro');
  assert.equal(await page.locator('.winter-cat-lights').count(),0);
  assert.deepEqual(await page.evaluate(()=>qa.counts()),{song:1,pause:1,menus:1});
  assert.equal(await fx.count(),1);
  assert.equal(await page.locator('#metro39-intro').count(),0);
  assert.deepEqual(errors,[]);
});
