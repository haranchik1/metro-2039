'use strict';
const {test} = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const {chromium} = require('playwright');
const bundle = path.resolve(__dirname,'../../metro-2039.js');
const key = 'metro39.settings.1';

// Only the adaptive scheduler gets synthetic frame timestamps. All real browser
// rendering, modal dialogs, events, app startup, scene switching and other timers
// remain native. Frame timestamps model cadence, not an actual FPS benchmark.
async function pageFixture(browser, {seen=true,reducedMotion='no-preference'}={}) {
  const page=await browser.newPage({viewport:{width:1000,height:700},reducedMotion});
  page.setDefaultTimeout(7000);
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('**/*', route => route.request().isNavigationRequest()
    ? route.fulfill({contentType:'text/html',body:'<!doctype html><main class="Root__main-view" style="height:90vh"></main>'})
    : route.abort());
  await page.goto('https://adaptive.test/');
  await page.evaluate(({key,seen})=>{
    localStorage.setItem(key,JSON.stringify({
      bundleVersion:1,mode:'metro',cycle:0,rotationVersion:1,place:2,
      adaptive:true,weather:false,storm:false,bass:false,route:true
    }));
    if(seen)localStorage.setItem(key+'.introPlayed.voice','1');
    // Prevent the intro from actually playing, and leave other browser APIs intact.
    if(!seen)window.AudioContext=class extends AudioContext {
      get state(){return super.state==='closed'?'closed':'suspended';}
      resume(){return new Promise(()=>{});}
    };
    let hidden=false, serial=-1, stamp=performance.now();
    const frames=new Map(), timers=new Map();
    const raf=requestAnimationFrame.bind(window),craf=cancelAnimationFrame.bind(window);
    const set=setTimeout.bind(window),clear=clearTimeout.bind(window);
    window.requestAnimationFrame=fn=>{
      if(fn.name!=='adaptiveSample')return raf(fn);
      const id=serial--;frames.set(id,fn);return id;
    };
    window.cancelAnimationFrame=id=>{if(id<0)frames.delete(id);else craf(id);};
    window.setTimeout=(fn,ms,...args)=>{
      if(fn.name!=='adaptiveProbe')return set(fn,ms,...args);
      const id=serial--;timers.set(id,()=>fn(...args));return id;
    };
    window.clearTimeout=id=>{if(id<0)timers.delete(id);else clear(id);};
    Object.defineProperty(document,'hidden',{configurable:true,get:()=>hidden});
    window.qa={
      visibility(value){hidden=value;document.dispatchEvent(new Event('visibilitychange'));},
      snapshot(){const layer=document.querySelector('#metro39-fx'),scene=document.querySelector('.m39-scenery');return {
        frames:frames.size,timers:timers.size,particles:layer?.querySelectorAll(':scope > i').length??0,
        low:!!layer?.hasAttribute('data-adaptive-low'),
        weather:!!scene?.hasAttribute('data-weather'),
        sceneLow:!!scene?.hasAttribute('data-adaptive-low'),
        middle:scene?.querySelector('.m39-fall.m39-middle')&&getComputedStyle(scene.querySelector('.m39-fall.m39-middle')).display,
        fine:scene?.querySelector('.m39-fall.m39-fine')&&getComputedStyle(scene.querySelector('.m39-fall.m39-fine')).display,
        route:!!document.querySelector('.m39-route'),
        prefs:localStorage.getItem(key),
        intro:!!document.querySelector('#metro39-intro')
      }},
      drive(ms, windows){
        for(let w=0;w<windows;w++){
          if(!frames.size){
            if(timers.size!==1)throw Error('Expected exactly one pending adaptive probe; found '+timers.size);
            const [id,fn]=timers.entries().next().value;timers.delete(id);fn();
          }
          let iterations=0;
          while(frames.size){
            if(frames.size!==1)throw Error('Duplicate adaptive animation loop');
            if(++iterations>300)throw Error('Adaptive probe did not finish');
            const [id,fn]=frames.entries().next().value;frames.delete(id);stamp+=ms;fn(stamp);
          }
          if(timers.size!==1)throw Error('Expected one delayed adaptive probe after sampling; found '+timers.size);
        }
      }
    };
  },{key,seen});
  await page.addScriptTag({path:bundle});
  return {page,errors,settings:page.locator('#metro39-settings'),
    snap:()=>page.evaluate(()=>qa.snapshot()), drive:(ms,n)=>page.evaluate(([ms,n])=>qa.drive(ms,n),[ms,n])};
}

test('adaptive quality degrades and restores without changing user settings or spawning duplicate loops',async t=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH, args:['--mute-audio']});
  t.after(()=>browser.close());
  const {page,settings,snap,drive,errors}=await pageFixture(browser);
  const initial=await snap();
  assert.equal(initial.particles,23);
  assert.equal(initial.weather,false);
  assert.equal(initial.route,true);
  assert.equal(initial.low,false);
  await drive(16,1); // Establish normal reference.
  await drive(60,2);
  assert.equal((await snap()).low,false,'two slow samples must not lower quality');
  await drive(60,1);
  let state=await snap();
  assert.equal(state.low,true);
  assert.equal(state.particles,8);
  assert.equal(state.weather,false,'adaptive mode must not enable disabled snow');
  assert.equal(state.route,true,'adaptive mode preserves the station route');
  assert.equal(state.prefs,initial.prefs,'runtime quality must not be persisted');
  await page.evaluate(()=>qa.visibility(true));
  state=await snap();assert.equal(state.frames+state.timers,0);
  await page.evaluate(()=>qa.visibility(false));
  assert.equal((await snap()).low,true,'temporary hiding keeps runtime quality');
  await page.keyboard.press('Alt+Shift+KeyM');
  state=await snap();assert.equal(state.frames+state.timers,0);
  assert.equal(state.low,true);
  await settings.locator('#done').click();
  await page.waitForFunction(()=>qa.snapshot().frames+qa.snapshot().timers===1);
  await drive(16,3);
  assert.equal((await snap()).low,true,'restoration needs sustained good cadence');
  await drive(16,1);
  state=await snap();
  assert.equal(state.low,false);
  assert.equal(state.particles,23);
  assert.equal(state.weather,false);
  assert.equal(state.prefs,initial.prefs);
  // With snow manually enabled, low mode hides secondary layers only.
  await page.keyboard.press('Alt+Shift+KeyM');
  await settings.locator('#weather').click();
  await settings.locator('#done').click();
  await page.waitForFunction(()=>qa.snapshot().frames+qa.snapshot().timers===1);
  state=await snap();
  assert.equal(state.weather,true);
  assert.notEqual(state.middle,'none');
  const snowyPrefs=state.prefs;
  await drive(60,3);
  state=await snap();
  assert.equal(state.low,true);assert.equal(state.sceneLow,true);
  assert.equal(state.middle,'none');assert.notEqual(state.fine,'none');
  assert.equal(state.prefs,snowyPrefs);
  await page.keyboard.press('Alt+Shift+KeyM');
  await settings.locator('#adaptive').click();
  await settings.locator('#done').click();
  state=await snap();assert.equal(state.frames+state.timers,0);assert.equal(state.low,false);
  assert.equal(state.particles,23);assert.equal(JSON.parse(state.prefs).adaptive,false);
  assert.equal(state.sceneLow,false);assert.notEqual(state.middle,'none');
  await page.keyboard.press('Alt+Shift+KeyM');
  await settings.locator('#adaptive').click();
  await settings.locator('#done').click();
  await page.waitForFunction(()=>qa.snapshot().frames+qa.snapshot().timers===1);
  await drive(60,3);
  assert.equal((await snap()).low,true);
  await page.keyboard.press('Alt+Shift+KeyM');
  await settings.locator('#live').click();
  await settings.locator('#done').click();
  state=await snap();assert.equal(state.frames+state.timers,0);assert.equal(state.low,false);assert.equal(state.particles,0);
  await page.keyboard.press('Alt+Shift+KeyM');
  await settings.locator('#live').click();
  await settings.locator('[data-mode="winter"]').click();
  await settings.locator('#done').click();
  state=await snap();assert.equal(state.frames+state.timers,0);assert.equal(state.low,false);
  assert.deepEqual(errors,[]);
});

test('adaptive sampling starts only after intro, never samples reduced-motion mode',async t=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--mute-audio']});
  t.after(()=>browser.close());
  const first=await pageFixture(browser,{seen:false});
  await first.page.locator('#metro39-intro').waitFor({state:'attached'});
  const state=await first.snap();
  assert.equal(state.frames+state.timers,0);
  await first.page.keyboard.press('Escape');
  await first.page.waitForFunction(()=>!qa.snapshot().intro&&qa.snapshot().frames+qa.snapshot().timers===1);
  assert.equal((await first.snap()).low,false);
  assert.deepEqual(first.errors,[]);
  const reduced=await pageFixture(browser,{reducedMotion:'reduce'});
  const still=await reduced.snap();
  assert.equal(still.frames+still.timers,0);
  assert.equal(still.low,false);
  assert.deepEqual(reduced.errors,[]);
});
