'use strict';
const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const bundle = new vm.Script(fs.readFileSync(path.resolve(__dirname,'../../metro-2039.js'),'utf8'));
const key = 'metro39.settings.1';
function boot(initial, {date='2026-12-28T12:00:00Z', denied=false}={}) {
  const storage = new Map(Object.entries(initial));
  const writes = [], events=[];
  const window={};
  const document={body:null,addEventListener(name,fn,options){events.push({name,fn,options});}};
  const localStorage={
    getItem(k){ if(denied)throw new Error('Storage access denied'); return storage.get(k)??null; },
    setItem(k,v){writes.push([k,v]);storage.set(k,v);}
  };
  class TestDate extends Date {
    constructor(...args) {super(...(args.length?args:[date]));}
    static now(){return +new Date(date);}
  }
  const context = vm.createContext({window,document,localStorage,Date:TestDate});
  bundle.runInContext(context);
  return {storage,writes,events,window,reload:()=>bundle.runInContext(context)};
}
test('full bundle startup waits for DOM once even if injected twice',()=>{
  const state = boot({});
  state.reload();
  assert.equal(state.window.__metro39Installed,true);
  assert.equal(state.events.length,1);
  assert.equal(state.events[0].name,'DOMContentLoaded');
  assert.equal(state.events[0].fn.name,'start');
  assert.equal(state.events[0].options.once,true);
});
test('legacy pinned Metro migration preserves custom preferences and intro history',()=>{
  const legacy={mode:'metro', launch:'2027-02-09',live:false,clock:false,cycle:3,place:2};
  const initial={[key]:JSON.stringify(legacy),[key+'.introPlayed.voice']:'1',[key+'.tunnelStart']:'1700000000000'};
  const state=boot(initial);
  assert.deepEqual(JSON.parse(state.storage.get(key)),{...legacy,mode:'auto',bundleVersion:1});
  assert.equal(state.storage.get(key+'.introPlayed.voice'),'1');
  assert.equal(state.storage.get(key+'.tunnelStart'),'1700000000000');
  assert.equal(state.writes.length,1);
  const next = boot(Object.fromEntries(state.storage));
  assert.equal(next.writes.length,0,'migration must not repeat on next launch');
});
test('migration does not change explicit current preferences or past launch',()=>{
  for(const prefs of [
    {mode:'metro',bundleVersion:1,launch:'2027-02-09'},
    {mode:'metro',launch:'2026-12-01'},
    {mode:'off',launch:'2027-02-09'},
    {mode:'winter',launch:'2027-02-09'}
  ]){
    const state=boot({[key]:JSON.stringify(prefs)});
    assert.equal(state.writes.length,0);
    assert.deepEqual(JSON.parse(state.storage.get(key)),prefs);
  }
});
test('malformed stored JSON or unavailable storage cannot prevent deferred startup',()=>{
  for(const state of [boot({[key]:'{bad json'}),boot({}, {denied:true})]){
    assert.equal(state.events[0]?.name,'DOMContentLoaded');
    assert.equal(state.writes.length,0);
  }
});
