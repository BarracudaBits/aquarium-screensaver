'use strict';
if(modeName==='settings'){
  const host=$('#settings');
  const draft=structuredClone(options);
  const visibleSpots=()=>draft.spots.filter(i=>aquariumWorld.availableHabitats[i]);
  function checkedSpots(){
    const spots=visibleSpots();
    return spots.length?spots:[0];
  }
  const tabs=[t('Lebensräume','Habitats'),t('Unterwasserwelt','Marine life'),t('Ton','Audio'),t('Darstellung','Display')];
  let tab=0;
  const times=[1,3,5,10,15,30].map(n=>[n*60,n+' min']);
  const levels=[[.55,t('Selten','Low')],[1,t('Normal','Normal')],[1.65,t('Häufig','High')]];
  function select(key,label,choices){
    const value=typeof key==='number'?draft.times[key]:draft[key];
    return '<select aria-label="'+label+'" data-key="'+key+'">'+choices.map(([val,text])=>
      '<option value="'+val+'" '+(val===value?'selected':'')+'>'+text+'</option>').join('')+'</select>';
  }
  function field(key,title,choices,help=''){
    const control=choices?select(key,title,choices):
      '<input type="checkbox" class="switcher" data-key="'+key+'" '+(draft[key]?'checked':'')+'>';
    return '<label class="pref"><span>'+title+(help?'<small>'+help+'</small>':'')+'</span>'+control+'</label>';
  }
  function slider(key,title){
    return '<label class="pref"><span>'+title+'</span><input type="range" min="0" max="100" value="'+draft[key]+'" data-key="'+key+'"><output>'+draft[key]+'%</output></label>';
  }
  function places(){
    const fallback=t('Standard','Default');
    return '<div class="summary"><label>'+t('Wechsel nach','Change every')+select('period',t('Wechsel nach','Change every'),[[0,t('Nie','Never')],...times])+'</label>'+
      '<span id="count"></span><button id="all">'+t('Alle','All')+'</button><button id="single">'+t('Nur erster Ort','First only')+'</button></div>'+
      '<div class="tiles">'+aquariumWorld.availableHabitats.map((habitat,i)=>
        '<article><label><img alt="" src="scenes/scene-'+i+'.webp"><span>'+pick(habitat)+'</span>'+
        '<input type="checkbox" data-spot="'+i+'" '+(checkedSpots().includes(i)?'checked':'')+'></label>'+
        select(i,t('Dauer für ','Duration for ')+pick(habitat),[[0,fallback],...times])+'</article>').join('')+'</div>';
  }
  function life(){
    return field('light',t('Lichtstimmung','Lighting'),[[0,t('Nach Ortszeit','Local time')],[1,t('Tag','Day')],[2,t('Abend','Dusk')],[3,t('Nacht','Night')]])+
      field('density',t('Fischdichte','Fish density'),[[.7,t('Locker','Sparse')],[1,t('Normal','Normal')],[1.45,t('Dicht','Dense')]])+
      field('events',t('Naturereignisse','Natural events'),[[0,t('Aus','Off')],...levels])+
      field('guests',t('Seltene Gäste','Rare visitors'),[[0,t('Aus','Off')],...levels])+
      field('panView',t('Sanfte Kamerafahrt','Slow camera pan'))+
      field('randomOrder',t('Zufällige Reihenfolge','Shuffle habitats'));
  }
  function sound(){
    return field('mute',t('Stummschalten','Mute screensaver'),null,t('Die kleine Vorschau bleibt immer stumm.','The embedded preview is always silent.'))+
      slider('water',t('Wassergeräusche','Underwater ambience'))+slider('music',t('Musik','Music'))+
      slider('effects',t('Klangeffekte','Sound effects'))+
      '<p>'+t('Bei mehreren Bildschirmen wird der Ton nur einmal abgespielt. Das Desktop-Aquarium hat einen eigenen Lautstärkemixer.','Audio plays once across all displays. The desktop aquarium has its own mixer.')+'</p>';
  }
  function display(){
    return field('monitors',t('Mehrere Bildschirme','Multiple displays'),[['same',t('Gleicher Lebensraum','Same habitat')],['different',t('Versetzte Rundreise','Staggered tour')]],t('Der Hauptbildschirm gibt die Wechselzeiten vor.','The primary display sets the timing for all screens.'))+
      field('quality',t('Grafikqualität','Graphics quality'),[['auto',t('Automatisch','Automatic')],['low',t('Niedrig','Low')],['medium',t('Mittel','Medium')],['high',t('Hoch','High')]])+
      field('resolution',t('Auflösungsgrenze','Resolution limit'),[[0,t('Automatisch','Automatic')],[1280,'1280 × 720'],[1920,'1920 × 1080'],[2560,'2560 × 1440'],[3840,'3840 × 2160']])+
      field('fps',t('Bildrate','Frame rate'),[15,30,60].map(n=>[n,n+' FPS']))+
      field('eco',t('Energiesparmodus','Energy saver'),null,t('Begrenzt die Darstellung auf 720p und 15 Bilder pro Sekunde.','Limits rendering to 720p and 15 frames per second.'))+
      (query.get('windowsUpdates')==='1'?'<div class="summary"><button id="updates">'+t('Nach Updates suchen','Check for updates')+'</button></div>':'')+
      '<p>'+t('Wartezeit, Bildschirmabschaltung und Anmeldung werden vom System gesteuert.','Your system controls idle time, display sleep and sign-in on resume.')+'</p>';
  }
  host.innerHTML='<header><img src="mark.svg" alt=""><div><small>BARRACUDA BITS</small><h1>Aquarium</h1></div><b>'+t('Bildschirmschoner','Screensaver')+'</b></header>'+
    '<nav>'+tabs.map((name,i)=>'<button data-tab="'+i+'">'+name+'</button>').join('')+'</nav><section></section>'+
    '<footer><button id="reset">'+t('Zurücksetzen','Reset defaults')+'</button><button id="cancel">'+t('Abbrechen','Cancel')+'</button><button id="save">'+t('Speichern','Save')+'</button></footer>';
  const content=host.querySelector('section');
  function refresh(){
    const count=checkedSpots().length,total=aquariumWorld.availableHabitats.length;
    if(!tab){
      $('#count').textContent=count+' / '+total;
      $('#all').disabled=count===total;
      $('#single').disabled=count===1;
      for(const check of content.querySelectorAll('[data-spot]')){
        check.disabled=check.checked&&count===1;
        check.closest('article').querySelector('select').disabled=!check.checked||!draft.period||count===1;
      }
    }
    if(tab===1)host.querySelector('[data-key=randomOrder]').disabled=!draft.period||count<2;
    if(tab===2)for(const range of content.querySelectorAll('[type=range]'))range.disabled=draft.mute;
    if(tab===3)for(const sel of content.querySelectorAll('select:not([data-key=monitors])'))sel.disabled=draft.eco;
  }
  function draw(){
    for(const btn of host.querySelectorAll('nav button'))btn.setAttribute('aria-pressed',+btn.dataset.tab===tab);
    content.innerHTML=[places,life,sound,display][tab]();
    content.scrollTop=0;refresh();
  }
  host.oninput=e=>{
    const ctrl=e.target,k=ctrl.dataset.key;
    if(ctrl.hasAttribute('data-spot')){
      const hidden=draft.spots.filter(i=>!aquariumWorld.availableHabitats[i]);
      draft.spots=[...content.querySelectorAll('[data-spot]:checked')].map(c=>+c.dataset.spot).concat(hidden);
    }else if(Number.isInteger(+k))draft.times[+k]=+ctrl.value;
    else if(k in draft){
      draft[k]=ctrl.type==='checkbox'?ctrl.checked:typeof defaults[k]==='number'?+ctrl.value:ctrl.value;
      if(ctrl.type==='range')ctrl.nextElementSibling.textContent=ctrl.value+'%';
    }
    refresh();
  };
  host.onclick=e=>{
    const btn=e.target.closest('button');
    if(!btn)return;
    if(btn.dataset.tab!==undefined)tab=+btn.dataset.tab;
    else if(btn.id==='all')draft.spots=defaults.spots.filter(i=>aquariumWorld.availableHabitats[i]||draft.spots.includes(i));
    else if(btn.id==='single')draft.spots=checkedSpots().slice(0,1).concat(draft.spots.filter(i=>!aquariumWorld.availableHabitats[i]));
    else if(btn.id==='reset')Object.assign(draft,structuredClone(defaults));
    else if(btn.id==='updates')return send('updates');
    else if(btn.id==='cancel')return send('exit');
    else if(btn.id==='save'){
      try{localStorage.setItem(keyName,JSON.stringify(draft));send('saved')}
      catch{alert(t('Einstellungen konnten nicht gespeichert werden.','Unable to save settings.'))}
      return;
    }
    draw();
  };
  document.addEventListener('keydown',e=>{if(e.key==='Escape')send('exit')});
  window.addEventListener('aquarium-season-change',draw);
  draw();send('ready');
}
