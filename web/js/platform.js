'use strict';
const $=s=>document.querySelector(s);
const symbol=name=>'<svg aria-hidden="true"><use href="#'+name+'"/></svg>';
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const marineTiles=[[-3,-1,'#18a8cd'],[-3,1,'#167fb6'],[-2,0,'#1169a1'],
  [0,0,'#208fcc'],[1,-1,'#75d2ef'],[1,1,'#167fb6'],[2,0,'#18a8cd'],[3,-1,'#acf2fb']];
const query=new URLSearchParams(location.search);
const modeName=query.get('mode')||'desktop';
const viewing=modeName==='saver'||modeName==='preview';
const screenIndex=Number(query.get('screen'))||0;
const en=(query.get('lang')||navigator.language).slice(0,2)!=='de';
const t=(de,eng)=>en?eng:de;
const pick=arr=>t(...arr);
document.documentElement.lang=en?'en':'de';
document.body.className=modeName;
const send=message=>(window.chrome?.webview || window.webkit?.messageHandlers?.aquarium)?.postMessage(message);
const keyName='bb.windows.settings.v1';
const defaults={
  spots:aquariumWorld.habitats.map((_,i)=>i),times:aquariumWorld.habitats.map(()=>0),
  period:180,randomOrder:true,panView:!reduce.matches,light:0,
  density:1,events:1,guests:1,mute:true,water:35,music:35,effects:35,
  quality:'auto',resolution:0,fps:30,eco:false,monitors:'same'
};
const options=structuredClone(defaults);
try{
  const saved=JSON.parse(localStorage.getItem(keyName));
  for(const [k,v] of Object.entries(defaults)){
    if(typeof saved?.[k]===typeof v&&!Array.isArray(v))options[k]=saved[k];
  }
  const spots=defaults.spots.filter(i=>saved?.spots?.includes(i));
  if(spots.length)options.spots=spots;
  options.times=defaults.times.map((_,i)=>Number(saved?.times?.[i])||0);
}catch{}
const automaticLight=()=>{
  const h=new Date().getHours();
  return h<6||h>=21?'night':h<9?'morning':h<18?'day':'evening';
};
// A common wall clock keeps displays in sync even when a renderer drops frames.
function itinerary(p,month,seed,index){
  const list=p.spots.filter(i=>i!==aquariumWorld.christmasIndex||aquariumWorld.inChristmasSeason(month));
  if(!list.length)list.push(0);
  if(p.randomOrder&&p.period){
    for(let i=list.length-1;i>0;i--){
      seed=(Math.imul(seed,1664525)+1013904223)>>>0;
      const j=Math.floor(seed/4294967296*(i+1));
      [list[i],list[j]]=[list[j],list[i]];
    }
  }
  // Share the primary display's change times even with per-habitat overrides.
  const offset=p.monitors==='different'?index%list.length:0;
  const durations=list.map(i=>!p.period||list.length===1?0:p.times[i]||p.period);
  const cycle=durations.reduce((a,b)=>a+b,0);
  return elapsed=>{
    let age=cycle?Math.max(0,elapsed)%cycle:elapsed;
    let j=0;
    while(j<list.length-1&&age>=durations[j])age-=durations[j++];
    return {place:list[(j+offset)%list.length],duration:durations[j],age};
  };
}
const epoch=Number(query.get('start'))||Date.now();
let atTime=itinerary(options,new Date().getMonth(),epoch,screenIndex);
window.addEventListener('aquarium-season-change',()=>{
  atTime=itinerary(options,new Date().getMonth(),epoch,screenIndex);
});
const firstPlace=atTime(0).place;
if(viewing){
  for(const type of ['keydown','pointerdown','wheel','contextmenu']){
    window.addEventListener(type,e=>{
      e.preventDefault();e.stopImmediatePropagation();
      if(modeName==='saver')send(type==='keydown'?'exit':'saver-pointer');
    },true);
  }
}
window.addEventListener('keydown',e=>{
  if(modeName==='desktop'&&e.key==='F11'){e.preventDefault();send('fullscreen')}
});
window.addEventListener('error',e=>{if(e.message)send('error:'+e.message)});
