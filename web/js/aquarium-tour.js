// Per-device tour choices. A shuffled bag visits every selected habitat once.
function aquariumTour({el,all,t,habitats,label,reduce}){
  const key='bb.aquarium.tour.v1',durations=[0,60,180,300,600,900];
  const choices=(custom=false)=>durations.map(n=>'<option value="'+n+'">'+(n?n/60+' min':custom?t('Standard','Default'):t('Nie','Never'))+'</option>').join('');
  function form(place){
    return `<div class="setup tour">
      <div class="tourSwitch" role="group" aria-label="${t('Bereich','Section')}">
        <button aria-pressed="true" aria-controls="tourPlaces">${t('Orte & Dauer','Places & time')} <span class="tourCount"></span></button>
        <button aria-pressed="false" aria-controls="tourOptions">${t('Einstellungen','Settings')}</button>
      </div>
      <div class="tourBody">
        <div id="tourPlaces">
          <div class="tourBar">
            <label>${t('Wechsel nach','Change after')}<select class="period">${choices()}</select></label>
            <div class="tourShortcuts">
              <button class="onlyHere" data-place="${place}">${t('Nur hier','Only here')}</button>
              <button class="everywhere">${t('Alle Orte','All places')}</button>
            </div>
          </div>
          <div class="tourRows">${habitats.map((a,i)=>`<div>
            <label><input type="checkbox" class="spot" value="${i}"><span>${label(i)}</span></label>
            <select aria-label="${t('Dauer für ','Duration for ')+label(i)}">${choices(true)}</select>
          </div>`).join('')}</div>
          <p class="tourNote"></p>
        </div>
        <div id="tourOptions" hidden>
          <label><input type="checkbox" class="randomOrder">${t('Zufällige Reihenfolge','Shuffle')}</label>
          <label><input type="checkbox" class="panView">${t('Langsame Kamerafahrt','Slow camera pan')}</label>
          <label><input type="checkbox" class="sun">${t('Licht nach Ortszeit','Local daylight cycle')}</label>
          <label><input type="checkbox" class="only">${t('Nur Wassergeräusche','Water sounds only')}</label>
          ${document.documentElement.requestFullscreen?'<label><input type="checkbox" class="full">'+t('Vollbild','Full screen')+'</label>':''}
          <label>${t('Einschlaftimer','Sleep timer')}<select class="sleep">${[0,15,30,45,60,90,120].map(n=>'<option value="'+n+'">'+(n?n+' min':t('Aus','Off'))+'</option>').join('')}</select></label>
          <p>${t('Am Ende blenden Bild und Ton aus. Tippen oder Esc beendet den Modus.','Picture and sound fade out at the end. Tap or press Esc to exit.')}</p>
        </div>
      </div>
      <div class="tourFooter"><button class="begin">${t('Starten','Start')}</button></div></div>`;
  }
  const flags=['panView','sun','only','full','randomOrder'];
  function bind(start){
    let prefs={};
    try{prefs=JSON.parse(localStorage.getItem(key))||{}}catch{}
    for(const k of flags)if(el('.'+k))el('.'+k).checked=prefs[k]??(k==='panView'?!reduce.matches:['sun','full'].includes(k));
    const spots=all('.spot'),times=all('.tourRows select');
    function restore(sel,n,fallback){sel.value=n;if(sel.selectedIndex<0)sel.value=fallback}
    restore(el('.period'),prefs.period,60);restore(el('.sleep'),prefs.sleep,0);
    function refresh(){
      const fixed=+el('.period').value===0;
      const selected=spots.filter(b=>b.checked);
      const single=selected.length===1;
      el('.randomOrder').disabled=fixed||single;
      spots.forEach((b,i)=>{
        b.disabled=b.checked&&single;
        times[i].disabled=fixed||!b.checked||single;
      });
      el('.tourCount').textContent=selected.length+'/'+spots.length;
      el('.everywhere').disabled=selected.length===spots.length;
      el('.onlyHere').disabled=single&&selected[0].value===el('.onlyHere').dataset.place;
      const minutes=+el('.period').value/60;
      el('.tourNote').textContent=single?t('Ein Ort ausgewählt. Der automatische Wechsel ist aus.','One place selected. Automatic changes are off.'):
        fixed?t('Der Bildschirmschoner bleibt am Startort.','The screensaver stays at the starting location.'):
        t('Orte mit „Standard“ übernehmen die Wechselzeit von ','Places set to “Default” use the interval of ')+minutes+' min.';
    }
    spots.forEach((b,i)=>{
      b.checked=!Array.isArray(prefs.spots)||prefs.spots.includes(i);
      restore(times[i],prefs.times?.[i],0);b.onchange=refresh;
    });
    if(!spots.some(b=>b.checked))spots[0].checked=true;
    const sections=all('.tourSwitch button');
    for(const button of sections)button.onclick=()=>{
      for(const tab of sections){
        tab.ariaPressed=String(tab===button);
        el('#'+tab.getAttribute('aria-controls')).hidden=tab!==button;
      }
      el('.tourBody').scrollTop=0;
    };
    el('.onlyHere').onclick=()=>{
      spots.forEach(b=>b.checked=b.value===el('.onlyHere').dataset.place);
      refresh();
    };
    el('.everywhere').onclick=()=>{spots.forEach(b=>b.checked=true);refresh()};
    el('.period').onchange=refresh;refresh();
    el('.begin').onclick=()=>{
      const config={spots:spots.filter(b=>b.checked).map(b=>+b.value),period:+el('.period').value,
        times:times.map(b=>+b.value),sleep:+el('.sleep').value};
      for(const k of flags)config[k]=!!el('.'+k)?.checked;
      const stored={...config};
      if(habitats.length<aquariumWorld.habitats.length){
        const hidden=aquariumWorld.christmasIndex;
        if(!Array.isArray(prefs.spots)||prefs.spots.includes(hidden)){
          stored.spots=config.spots.concat(hidden);
          if(prefs.spots?.length===1&&config.spots.length===1&&config.spots[0]===0)stored.spots=[hidden];
        }
        stored.times=config.times.concat(prefs.times?.[hidden]||0);
      }
      try{localStorage.setItem(key,JSON.stringify(stored))}catch{}
      start(config);
    };
  }
  function next(s,place){
    const {spots,randomOrder}=s.config;
    if(!randomOrder)return spots[(spots.indexOf(place)+1)%spots.length];
    if(!s.bag?.length){
      s.bag=spots.slice();
      for(let i=s.bag.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[s.bag[i],s.bag[j]]=[s.bag[j],s.bag[i]]}
      if(s.bag.length>1&&s.bag[0]===place)s.bag.push(s.bag.shift());
    }
    return s.bag.shift();
  }
  function duration(s,p){return s.config.period&&s.config.spots.length>1?(s.config.times[p]||s.config.period):0}
  return {form,bind,next,duration};
}
