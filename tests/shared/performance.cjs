'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const path=require('node:path');
const {chromium}=require('playwright');
const bundle=path.resolve(__dirname,'../../metro-2039.js');

test('coalesces panel discovery and restores panel after hidden remount',async()=>{
  const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined});
  try{
    const page=await browser.newPage({reducedMotion:'reduce'});
    const errors=[];
    page.on('pageerror',error=>errors.push(error.message));
    await page.route('**/*',route=>route.request().isNavigationRequest()
      ? route.fulfill({contentType:'text/html',body:'<!doctype html><div id="busy"></div>'})
      : route.abort());
    await page.goto('https://metro.test/');
    await page.evaluate(()=>{
      localStorage.setItem('metro39.settings.1',JSON.stringify({mode:'metro',bundleVersion:1,live:false}));
      window.discoveryQueries=0;
      const query=document.querySelector.bind(document);
      document.querySelector=selector=>{
        if(selector==='.Root__main-view')window.discoveryQueries++;
        return query(selector);
      };
    });
    await page.addScriptTag({path:bundle});
    const queries=await page.evaluate(async()=>{
      // Mutation observer deliveries between tasks, all within one frame.
      const busy=document.querySelector('#busy');
      const before=window.discoveryQueries;
      for(let i=0;i<24;i++){
        busy.append(document.createElement('span'));
        await Promise.resolve();
      }
      return window.discoveryQueries-before;
    });
    assert.ok(queries<=1,'busy DOM caused '+queries+' synchronous discovery queries');
    await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
    await page.evaluate(()=>{
      const panel=document.createElement('main');
      panel.className='Root__main-view';
      document.body.append(panel);
    });
    await page.waitForFunction(()=>!!document.querySelector('.Root__main-view #metro39-fx'));
    await page.evaluate(()=>{
      Object.defineProperty(document,'hidden',{configurable:true,value:true});
      document.dispatchEvent(new Event('visibilitychange'));
      document.querySelector('.Root__main-view').remove();
      const panel=document.createElement('main');
      panel.className='Root__main-view';
      document.body.append(panel);
    });
    await page.waitForTimeout(120);
    assert.equal(await page.locator('.Root__main-view #metro39-fx').count(),0);
    await page.evaluate(()=>{
      delete document.hidden;
      document.dispatchEvent(new Event('visibilitychange'));
    });
    await page.waitForFunction(()=>!!document.querySelector('.Root__main-view #metro39-fx'));
    assert.equal(await page.locator('#metro39-fx').count(),1);
    // Controls are current when the settings dialog is actually shown.
    await page.keyboard.press('Alt+Shift+KeyM');
    const settings=page.locator('#metro39-settings');
    await settings.locator('dialog[open]').waitFor();
    assert.equal(await settings.locator('[data-mode=metro]').getAttribute('aria-pressed'),'true');
    assert.equal(await settings.locator('#live').isChecked(),false);
    await settings.locator('[data-mode=off]').click();
    await settings.locator('#done').click();
    assert.equal(await page.locator('#metro39-fx').count(),0);
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
});

// The scheduling invariant is deterministic even without Chromium.
test('discovery scheduling is single-flight, visibility-aware and cancelled on remount',()=>{
  const fs=require('node:fs');
  const vm=require('node:vm');
  const controller=fs.readFileSync(path.resolve(__dirname,'../../src/shared/controller.js'),'utf8');
  const start=controller.indexOf(' let mountFrame=null;');
  const end=controller.indexOf(' function startIfVisible(){',start);
  assert.ok(start>=0&&end>start);
  let callbacks=new Map(),next=0,observe=0,disconnect=0,queries=0,notify=null;
  const document={hidden:false,body:{},querySelector(){queries++;return null}};
  const context=vm.createContext({phase:1,tracked:null,layer:{parentNode:null},document,blend:null,opening:null,
    syncScenery(){},adaptiveSync(){},MutationObserver:class{constructor(fn){notify=fn}observe(){observe++}disconnect(){disconnect++}},
    requestAnimationFrame(fn){callbacks.set(++next,fn);return next},
    cancelAnimationFrame(id){callbacks.delete(id)}});
  vm.runInContext(controller.slice(start,end)+'\nmount();',context);
  assert.equal(queries,2);
  for(let i=0;i<100;i++)notify();
  assert.equal(callbacks.size,1);
  assert.equal(queries,2);
  const [id,frame]=[...callbacks][0];
  callbacks.delete(id);frame();
  assert.equal(queries,4);
  assert.equal(observe,2);
  assert.equal(disconnect,2);
  document.hidden=true;
  for(let i=0;i<100;i++)notify();
  assert.equal(callbacks.size,0);
  assert.equal(queries,4);
  document.hidden=false;
  notify();
  assert.equal(callbacks.size,1);
  vm.runInContext('mount()',context);
  assert.equal(callbacks.size,0);
  assert.equal(queries,6);
});
