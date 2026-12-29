'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const src=fs.readFileSync(path.resolve(__dirname,'../../src/metro/scenes.js'),'utf8');
const sync=src.slice(src.indexOf(' function syncScenery(){'),src.indexOf(' function previewEffect('));
test('adaptive scene flags do not rebuild or change user preferences',()=>{
 const setup=`
 const cfg={live:true,daylight:true,carriage:true,station:true,weather:true};
 let phase=1,where=2,displayed=2,adaptiveLow=false,requested=null,dayPreview=null,lightTimer=null;
 let builds=0,samplingSyncs=0;
 const attrs=new Set(),fxAttrs=new Set();
 const tracked={isConnected:true,append(){throw Error('unexpected remount')}};
 const scenery={parentNode:tracked,dataset:{},toggleAttribute(k,on){on?attrs.add(k):attrs.delete(k)},removeAttribute:k=>attrs.delete(k),remove(){}};
 const layer={toggleAttribute(k,on){on?fxAttrs.add(k):fxAttrs.delete(k)}};
 const line={remove(){}},due=new Map(),reduce={matches:false};
 function cancelAction(){} function buildScenery(){builds++} function route(){} function moving(){return cfg.live}
 function updateLight(){} function planAction(){} function syncTransport(){} function syncBass(){} function adaptiveSync(){samplingSyncs++}
 `;
 const cases=`
 syncScenery();
 assert.ok(!attrs.has('data-adaptive-low'));assert.ok(attrs.has('data-weather'));
 adaptiveLow=true;syncScenery();
 assert.ok(attrs.has('data-adaptive-low'));assert.ok(attrs.has('data-weather'));assert.ok(attrs.has('data-motion'));
 cfg.weather=false;syncScenery();
 assert.ok(!attrs.has('data-weather'));assert.ok(!fxAttrs.has('data-weather'));
 adaptiveLow=false;syncScenery();
 assert.ok(!attrs.has('data-adaptive-low'));assert.ok(!attrs.has('data-weather'));assert.equal(cfg.weather,false);
 cfg.weather=true;cfg.live=false;adaptiveLow=true;syncScenery();
 assert.ok(!attrs.has('data-motion'));assert.ok(!attrs.has('data-weather'));
 assert.equal(builds,0);assert.equal(samplingSyncs,5);
 phase=0;syncScenery();assert.ok(!attrs.has('data-adaptive-low'));assert.equal(samplingSyncs,6);
 `;
 new Function('assert',setup+sync+cases)(assert);
});
