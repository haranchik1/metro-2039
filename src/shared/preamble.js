// NAME: WinterNight 3.1 + Metro 2039
// DESCRIPTION: WinterNight 3.1 and Metro 2039 in one scheduled extension. No remote requests.
// VERSION: 0.9.13
(() => {
'use strict';
if(window.__metro39Installed) return;
window.__metro39Installed=true;
const demo=/*DEMO*/false;
const key='metro39.'+(demo?'preview':'settings')+'.1';
const hourly=-1;
const switches=['visitor','week','live','adaptive','clock','radio','route','lamp','encounter','weather','daylight','bass','carriage','station','storm','motionAudio','easter'];
const defaults={bundleVersion:1,mode:demo?'metro':'auto', launch:'2027-02-04', visitor:true,week:true,live:true,adaptive:true,carriage:true,station:true,storm:true,motionAudio:true,easter:true,route:true,lamp:true,encounter:true,weather:true,daylight:true,bass:true,clock:true,radio:true,place:3,cycle:hourly,rotationVersion:1};
const locs=['Вагон','Станция','Москва','Тоннель'];
const validDay=s=>typeof s==='string'&&/^20\d\d-\d\d-\d\d$/.test(s)&&s>='2026-01-01'&&s<='2099-12-31'&&Number.isFinite(Date.parse(s))&&new Date(s).toISOString().slice(0,10)===s;
const cfg={...defaults};
try{
 const old=JSON.parse(localStorage.getItem(key)||'{}');
 for(const k of switches)if(typeof old[k]==='boolean')cfg[k]=old[k];
 if(['auto','winter','metro','off'].includes(old.mode))cfg.mode=old.mode;
 if([0,1,2,3].includes(old.place))cfg.place=old.place;
 // The old track-count default must not override the new time schedule.
 if(old.rotationVersion===1&&[hourly,0,1,3,5].includes(old.cycle))cfg.cycle=old.cycle;
 if(validDay(old.launch))cfg.launch=old.launch;
 // Old Metro-only installs could pin the preview across an upgrade.
 // Migrate that one setting once. Keep the user's date, preferences and intro history.
 if(!demo&&old.bundleVersion!==1&&cfg.mode==='metro'&&new Date()<new Date(cfg.launch+'T00:00:00')){
   cfg.mode='auto';
   localStorage.setItem(key,JSON.stringify({...old,mode:'auto',bundleVersion:1}));
 }
}catch{}
let simDay=null;
function save(){
 try{localStorage.setItem(key,JSON.stringify(demo&&simDay!==null?{...cfg,mode:'metro'}:cfg))}catch{}
}
