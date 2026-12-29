'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');

const code=fs.readFileSync(path.resolve(__dirname,'../../src/shared/controller.js'),'utf8');
const start=code.indexOf(' let adaptiveLow=false');
const end=code.indexOf(' // A short exposure',start);
assert.ok(start>=0&&end>start);
const scheduler=code.slice(start,end);

function harness(){
  let now=0,sequence=0,frames=new Map(),timers=new Map(),tiers=[];
  const layer={isConnected:true,toggleAttribute(){}};
  const context=vm.createContext({
    phase:1,cfg:{adaptive:true,live:true},reduce:{matches:false},layer,
    visible:true,moving(){return context.visible},
    requestAnimationFrame(fn){const id=++sequence;frames.set(id,fn);return id},
    cancelAnimationFrame(id){frames.delete(id)},
    setTimeout(fn,ms){assert.equal(ms,4000);const id=++sequence;timers.set(id,fn);return id},
    clearTimeout(id){timers.delete(id)},
    fx(){tiers.push(vm.runInContext('adaptiveLow',context));vm.runInContext('adaptiveSync()',context)}
  });
  vm.runInContext(scheduler,context);
  const run=s=>vm.runInContext(s,context);
  function window(ms,stall=false){
    if(timers.size){const [id,fn]=timers.entries().next().value;timers.delete(id);fn()}
    assert.equal(frames.size,1);
    let steps=0;
    while(frames.size){
      assert.equal(frames.size,1);
      const [id,fn]=frames.entries().next().value;frames.delete(id);
      now+=stall&&steps%10===0?ms*5:ms;fn(now);
      assert.ok(++steps<=241);
    }
    assert.equal(timers.size,1);
  }
  return {context,run,window,frames,timers,tiers};
}
test('stable 30, 60 and 180Hz cadence remains full quality',()=>{
  for(const rate of [30,60,180]){
    const h=harness();h.run('adaptiveSync()');
    for(let i=0;i<6;i++)h.window(1000/rate);
    assert.deepEqual(h.tiers,[]);
  }
});
test('persistent degradation lowers quality, recovery requires four good windows',()=>{
  const h=harness();h.run('adaptiveSync()');
  h.window(1000/60);
  h.window(1000/24);h.window(1000/24);
  assert.deepEqual(h.tiers,[]);
  h.window(1000/24);
  assert.deepEqual(h.tiers,[true]);
  for(let i=0;i<3;i++)h.window(1000/60);
  assert.deepEqual(h.tiers,[true]);
  h.window(1000/60);
  assert.deepEqual(h.tiers,[true,false]);
  assert.equal(h.context.cfg.adaptive,true);
  assert.equal(h.context.cfg.live,true);
});
test('isolated jank does not drop quality or accumulate across pauses',()=>{
  const h=harness();h.run('adaptiveSync()');
  h.window(1000/60,true);
  h.window(1000/24);h.window(1000/24);
  h.context.visible=false;h.run('adaptiveSync()');
  assert.equal(h.frames.size,0);assert.equal(h.timers.size,0);
  h.context.visible=true;h.run('adaptiveSync()');h.window(1000/24);
  assert.deepEqual(h.tiers,[]);
});
test('menu/hidden suspends low tier sampling; disabling resets tier with no callback',()=>{
  const h=harness();h.run('adaptiveSync()');
  h.window(1000/60);
  for(let i=0;i<3;i++)h.window(1000/24);
  assert.deepEqual(h.tiers,[true]);
  h.context.visible=false;h.run('adaptiveSync()');
  assert.equal(h.frames.size,0);assert.equal(h.timers.size,0);
  assert.equal(h.run('adaptiveLow'),true);
  h.context.visible=true;h.run('adaptiveSync()');
  assert.equal(h.frames.size,1);
  h.context.cfg.adaptive=false;h.run('adaptiveSync()');
  assert.deepEqual(h.tiers,[true,false]);
  assert.equal(h.frames.size,0);assert.equal(h.timers.size,0);
});
test('leaving Metro, reduce motion and disabling live stop all work',()=>{
  for(const stop of ['phase=0','reduce.matches=true','cfg.live=false']){
    const h=harness();h.run('adaptiveSync()');h.run(stop+';adaptiveSync()');
    assert.equal(h.frames.size,0);assert.equal(h.timers.size,0);
    assert.equal(h.run('adaptiveLow'),false);
    assert.equal(h.run('adaptiveBaseline'),0);
  }
});

test('very slow cadence still lowers quality when fewer than six frames fit a window',()=>{
  const h=harness();h.run('adaptiveSync()');
  for(let i=0;i<3;i++)h.window(500);
  assert.deepEqual(h.tiers,[true]);
});

test('moving from a 180Hz to a smooth 60Hz cadence does not degrade decoration',()=>{
  const h=harness();h.run('adaptiveSync()');
  h.window(1000/180);
  for(let i=0;i<6;i++)h.window(1000/60);
  assert.deepEqual(h.tiers,[]);
});
