// Interactive desktop and unattended Windows screensaver.
(() => {
  'use strict';
  if(modeName==='settings')return;
  const preview=modeName==='preview';
  const density=viewing?options.density:1;
  const guestRate=viewing?options.guests:1;
  const eventRate=viewing?options.events:1;
  const fps=preview||options.eco?15:options.fps;
  const audio=aquariumAudio();
  if(viewing)Object.assign(audio.prefs,{muted:options.mute||screenIndex>0||modeName==='preview',
    music:options.music,water:options.water,effects:options.effects});
  const dialog=document.createElement('dialog');
  dialog.addEventListener('contextmenu',e=>e.preventDefault());
  dialog.id='tank';
  dialog.ariaLabel='Aquarium';
  document.body.append(dialog);
  const el=q=>dialog.querySelector(q);
  const all=q=>[...dialog.querySelectorAll(q)];
  const tau=Math.PI*2;
  const bound=(x,min=0,max=1)=>Math.min(max,Math.max(min,x));
  const icon=path=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+path+'"/></svg>';
  const signs={
    camera:'M3 7h4l2-3h6l2 3h4v13H3ZM16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
    reef:'M12 21V5m0 9L5 10V4m7 13 7-6V6M5 8H2V6m17 4h3V8M9 2v3h3',
    kelp:'M12 21C12 14 8 10 14 2m-2 16q-8-1-8-11 6 3 8 11Zm1-3q1-8 7-9-1 7-7 9Z',
    ocean:'M2 7q3-4 7 0 3 3 6 0 4-4 7 0M2 13q3-4 7 0 3 3 6 0 4-4 7 0M2 19q3-4 7 0 3 3 6 0 4-4 7 0',
    book:'M12 6Q6 3 2 5v14q4-2 10 1 6-3 10-1V5q-4-2-10 1v14',
    hide:'M2 12Q12 -3 22 12 12 27 2 12ZM15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
    auto:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 6v6l4 2',
    day:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1',
    evening:'M2 17h20M6 17a6 6 0 0 1 12 0M5 21h14M12 3v4M3 8l2 2M21 8l-2 2',
    night:'M20 15A9 9 0 0 1 9 3a9 9 0 1 0 11 12Z'
  };
  const {availableHabitats:habitats,waters,layouts,species,names,notes}=aquariumWorld;
  const habitatName=i=>t(...aquariumWorld.habitats[i]);
  // Permanent inhabitants use their first layout as their field guide destination.
  const home=names.map((_,id)=>layouts.findIndex((group,i)=>group.some(([animal])=>animal===id)||aquariumReef.ledges[i]?.some(([animal])=>animal===id)));
  const availableSpecies=id=>home[id]<habitats.length;
  const lighting=['auto','day','evening','night'];
  const storeKey='bb.aquarium.v1';
  const cross='<button class="round">'+symbol('close')+'</button>';
  const seen=new Set(),observed=new Set(),records={},finds={};
  const journal=aquariumJournal({el,page,cross,book,seen,records,finds,names,habitatName,watermark,commit:()=>{save();sync()},stamp:value=>stamp(value)});
  let place=0,light=0;
  try{
    const p=JSON.parse(localStorage.getItem(storeKey));
    if(p){
      for(const k of Object.keys(aquariumLife.surprises)){
        const f=p.finds?.[k];
        if(Number.isFinite(f?.when)&&Number.isInteger(f.place)&&aquariumWorld.habitats[f.place])finds[k]=f;
      }
      if(habitats[p.place] && Number.isInteger(p.place))place=p.place;
      if(lighting[p.light] && Number.isInteger(p.light))light=p.light;
      for(const i of p.seen)if(Number.isInteger(i)&&names[i]){
        seen.add(i);
        const rec=p.records?.[i];
        records[i]={...journal.restore(rec),first:Number.isFinite(rec?.first)?rec.first:null,count:Number.isSafeInteger(rec?.count)?rec.count:1};
      }
    }
  }catch{}
  function save(){
    if(viewing)return;
    try{localStorage.setItem(storeKey,JSON.stringify({place:saver?.place??place,light:saver?.light??light,seen:[...seen],records,finds}))}catch{}
  }
  let w,h,unit,canvas,c,models,portraits,viewer,scene,terrain,front,sky,ground,mode,animals=[],pellets=[],crumbs=[],time=0;
  let frame=0,then=0,quiet=false,seek=-1,noticeTimer,lastMeal=-1;
  let mouse=null,focusAnimal=null,seekAnimal=null;
  function label(button,label){
    button.ariaLabel=label;button.title=label;
  }
  function ui(){
    dialog.innerHTML=`
      <canvas class="water" tabindex="0" aria-label="${t('Wasser · Leertaste zum Füttern, Pfeiltasten für den Lebensraum','Water · Space to feed, arrow keys to switch habitat')}"></canvas>
      <div class="upper">
        <div class="wordmark"><img src="mark.svg" alt=""><span>Aquarium</span></div>
        <div class="tools" role="group" aria-label="${t('Aquarium bedienen','Aquarium controls')}">
          <button class="automatic"></button>
          <button class="volume" aria-haspopup="dialog"></button>
          <button class="lens">${icon(signs.camera)}</button>
          <button class="relax" aria-haspopup="dialog">${icon('M3 4h18v13H3ZM8 21h8m-4-4v4M6 12q2-3 6-1t6-1')}</button>
          <button class="vanish">${icon(signs.hide)}</button>
          <button class="back">${symbol('close')}</button>
        </div>
      </div>
      <div class="frame"></div><output class="progress"></output>
      <div class="photoTools">
        <div class="photoTop"><button class="quitPhoto">${symbol('close')}</button>
        <label><input class="stamp" type="checkbox">${t('Wasserzeichen','Watermark')}</label>
        <button class="settings">${icon('M4 6h7m4 0h5M4 12h3m4 0h9M4 18h10m4 0h2M11 4v4h4V4ZM7 10v4h4v-4ZM14 16v4h4v-4Z')}</button>
        <button class="clean">${icon(signs.hide)}</button></div>
        <div class="photoBar"><button class="tracking"></button>
        <div><input aria-label="Zoom" type="range" min="1" max="3.5" step=".05" class="zoom"><output class="factor"></output>
        <button class="snap"><i></i></button></div></div>
      </div>
      <div class="lower">
        <button class="bait">${icon('M2 16q2.5-2.5 5 0t5 0 5 0 5 0M2 21q2.5-2.5 5 0t5 0 5 0 5 0M8 5a1 1 0 1 1-2 0 1 1 0 1 1 2 0M17 7a1 1 0 1 1-2 0 1 1 0 1 1 2 0M12 11a1 1 0 1 1-2 0 1 1 0 1 1 2 0')}<b>${t('Füttern','Feed')}</b></button>
        <div class="places"><button class="prev">${symbol('right')}</button><button class="where"></button><button class="next">${symbol('right')}</button></div>
        <button class="log">${icon(signs.book)}<b>${t('Artenbuch','Field guide')}</b><span></span></button>
      </div>
      <div class="hintline" role="status"><span></span></div>
      <div class="sheet" hidden></div>`;
    canvas=el('.water');
    c=canvas.getContext('2d',{alpha:false});
    models??=aquariumModels.renderer(halo);
    el('.back').onclick=exit;
    el('.volume').hidden=!window.AudioContext;
    el('.volume').onclick=mixer;
    displayAudio();
    el('.vanish').onclick=()=>rest(true);
    label(el('.vanish'),t('Bedienung ausblenden (H)','Hide controls (H)'));
    label(el('.back'),t('Aquarium verlassen (Esc)','Exit aquarium (Esc)'));
    el('.automatic').onclick=()=>{light=(light+1)%lighting.length;dusk=null;sync();backdrop();paint();save();audio.sound('light')};
    action('.bait',t('Futter in der Nähe der Tiere streuen','Scatter food near the animals'),feedNearby);
    el('.log').onclick=()=>el('.sheet').hidden||(!el('.specimens')&&!el('.specimen'))?book():closeSheet();
    action('.prev',t('Zurück','Previous'),()=>change((place+habitats.length-1)%habitats.length));
    action('.next',t('Weiter','Next'),()=>change((place+1)%habitats.length));
    action('.where',t('Lebensräume und Naturereignisse','Habitats and events'),habitatMenu);
    bindCamera();
    canvas.onpointermove=e=>{
      if(camera.on)return panView(e);
      if(strength('glow'))glitter(camera.x+(e.clientX/w-.5)/camera.zoom,camera.y+(e.clientY/h-.5)/camera.zoom);
      if(e.pointerType!=='mouse'||quiet)return;
      mouse={x:e.clientX,y:e.clientY,at:time};
      focusAnimal=hit(mouse.x,mouse.y);
      canvas.style.cursor=focusAnimal?'pointer':'crosshair';
    };
    canvas.onpointerleave=()=>{mouse=focusAnimal=null};
    canvas.onclick=e=>{
      if(e.button!==0)return;
      if(saver)return stopSaver();
      if(quiet)return rest(false);
      if(camera.on){
        if(!el('.sheet').hidden)return closeSheet();
        if(ignoreClick){ignoreClick=false;return}
        const a=hit(camera.x*w+(e.clientX-w/2)/camera.zoom,camera.y*h+(e.clientY-h/2)/camera.zoom);
        if(a)follow(a);
        else feed(camera.x+(e.clientX/w-.5)/camera.zoom,camera.y+(e.clientY/h-.5)/camera.zoom);
        return;
      }
      if(!el('.sheet').hidden)return closeSheet();
      const animal=hit(e.clientX,e.clientY);
      if(animal)inspect(animal.id,false,'all',0,animal);
      else feed(e.clientX/w,e.clientY/h);
    };
  }
  function sync(){
    const text=[t('Automatisch','Auto'),t('Tag','Day'),t('Abend','Dusk'),t('Nacht','Night')][light];
    el('.automatic').innerHTML=icon(signs[lighting[light]])+'<span>'+text+'</span>';
    label(el('.automatic'),t('Licht wechseln · ','Change light · ')+text);
    el('.where').innerHTML='<small>'+String(place+1).padStart(2,'0')+' / '+String(habitats.length).padStart(2,'0')+'</small><span>'+habitatName(place)+'</span>'+icon('M6 9h12M6 15h12');
    el('.log span').textContent=[...seen].filter(availableSpecies).length+'/'+home.filter((_,id)=>availableSpecies(id)).length;
  }
  function hint(text,ms=5000){
    clearTimeout(noticeTimer);
    const line=el('.hintline');
    line.firstChild.textContent=text;
    line.style.opacity=1;
    noticeTimer=setTimeout(()=>{line.style.opacity=0},ms);
  }
  function rest(value){
    closeSheet();
    quiet=value;
    dialog.classList.toggle('quiet',value);
    canvas.style.cursor='';
    mouse=focusAnimal=null;
    canvas.focus({preventScroll:true});
    if(!value&&!camera.on)hint(t('Zum Füttern ins Wasser klicken · Tiere anklicken zum Entdecken','Click the water to feed · Click an animal to identify it'));
    paint();
  }
  function change(index){
    if(!Number.isInteger(index)||!habitats[index])return;
    closeSheet();
    if(index===place)return;
    place=index;seek=-1;dusk=null;
    audio.sound('water');
    spawn();sync();fit();save();
    if(!saver&&!reduce.matches)canvas.animate([{opacity:.25},{opacity:1}],{duration:570});
  }
  let resizeBook=null;
  function closeSheet(){
    resizeBook=null;
    freePhoto();
    viewer=null;
    if(!el('.sheet').hidden)canvas.focus({preventScroll:true});
    el('.sheet').hidden=true;
    el('.sheet').replaceChildren();
    el('.hintline').style.opacity=0;
    seek=-1;
  }
  function page(content){
    resizeBook=null;
    freePhoto();
    viewer=null;
    el('.hintline').style.opacity=0;
    const sheet=el('.sheet');
    sheet.innerHTML=content;
    // The paginated overview uses its own grid. Long guide pages scroll
    // inside the panel, below the fixed back and close buttons.
    const head=sheet.querySelector('.guideHead');
    if(head&&!sheet.querySelector('.specimens')){
      const body=document.createElement('div');
      body.className='guideScroll';
      while(head.nextSibling)body.append(head.nextSibling);
      sheet.append(body);
    }
    sheet.hidden=false;sheet.scrollTop=0;
    el('.sheet .round').onclick=closeSheet;
    el('.sheet .round').focus({preventScroll:true});
    label(el('.sheet .round'),t('Schließen','Close'));
  }
  function displayAudio(){
    const muted=audio.muted();
    const speaker=icon('M3 9h4l5-4v14l-5-4H3Z'+(muted?'M16 9l5 6m0-6-5 6':'M16 8q4 4 0 8M19 5q7 7 0 14'));
    const btn=el('.volume');
    btn.innerHTML=speaker;
    label(btn,t('Ton','Sound')+' · '+(muted?t('Stumm','Muted'):t('An','On'))+' (M)');
    const panel=el('.levels');
    if(!panel)return;
    const mute=el('.levels button');
    mute.innerHTML=speaker+(muted?t('Ton einschalten','Unmute'):t('Stummschalten','Mute'));
    for(const input of all('.levels input')){
      input.value=audio.prefs[input.name];
      input.previousElementSibling.querySelector('output').value=input.value+' %';
    }
  }
  function toggleMute(){
    audio.set('muted',!audio.muted());
    displayAudio();
    audio.sound('tap');
  }
  function mixer(){
    if(!el('.sheet').hidden&&el('.levels'))return closeSheet();
    const labels={music:t('Musik','Music'),water:t('Wasser','Water'),effects:t('Effekte','Effects')};
    page(`<div class="row"><h2>${t('Ton','Sound')}</h2>${cross}</div>
      <div class="levels">${Object.entries(labels).map(([k,name])=>
        `<label><span>${name}<output></output></span><input type="range" min="0" max="100" name="${k}" aria-label="${name}"></label>`).join('')}
        <button></button></div>`);
    el('.levels button').onclick=toggleMute;
    for(const input of all('.levels input')){
      input.oninput=()=>{audio.set(input.name,input.valueAsNumber);displayAudio()};
      if(input.name==='effects')input.onchange=()=>audio.sound('tap');
    }
    displayAudio();
  }
  function belongsHere(id){
    return encounters.belongsTo(id,place);
  }
  const guide={filter:'all',query:'',start:0};
  const normalize=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replaceAll('ß','ss');
  function book(filter=guide.filter,start=guide.start,focusId=null){
    audio.sound('book',.72);
    seek=-1;
    guide.filter=filter;guide.start=start;
    const filters=[['all',t('Alle','All')],['local',t('Hier','Here')],['known',t('Entdeckt','Found')],['unknown',t('Offen','Missing')]];
    const searchLabel=t('Art oder Lebensraum suchen','Search species or habitats');
    const gallery=t('Galerie','Gallery');
    page(`<div class="guideHead">
        <div class="row"><h2>${t('Artenbuch','Field guide')}</h2><span class="guideCount"></span>
          <div class="bookExtras"><button class="journalOpen" aria-label="Journal" title="Journal">${icon(signs.book)}<span>Journal</span></button><button class="galleryOpen" aria-label="${gallery}" title="${gallery}">${icon(signs.camera)}<span>${gallery}</span></button></div>${cross}
        </div>
        <div class="bookControls">
          <div class="guideFilters" role="group" aria-label="${t('Einträge filtern','Filter entries')}">
            ${filters.map(([key,label])=>`<button data-filter="${key}">${label}</button>`).join('')}
          </div>
          <label class="bookSearch">${icon('M16 16l5 5M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0')}<input type="search" aria-label="${searchLabel}" placeholder="${searchLabel}"></label>
        </div>
      </div>
      <div class="specimens"></div>
      <div class="bookFoot">
        <span class="guideTip">${t('Wähle eine Silhouette, um das Tier aufzuspüren.','Select a silhouette to track the animal.')}</span>
        <div class="bookPages">
          <button class="earlier" aria-label="${t('Vorige Seite','Previous page')}">${icon('M15 5l-7 7 7 7')}</button>
          <span class="pageNumber" role="status"></span>
          <button class="later" aria-label="${t('Nächste Seite','Next page')}">${icon('M9 5l7 7-7 7')}</button>
        </div>
      </div>`);
    el('.journalOpen').onclick=journal.open;
    el('.galleryOpen').onclick=()=>journal.gallery();
    const grid=el('.specimens'),tabs=all('.guideFilters button');
    const input=el('.bookSearch input'),prev=el('.earlier'),next=el('.later');
    input.value=guide.query;
    const entries=names.map((n,id)=>{
      const spots=habitats.filter((_,p)=>guests[id]?.places.includes(p)||layouts[p].some(row=>row[0]===id)||aquariumReef.ledges[p]?.some(row=>row[0]===id));
      const words=normalize([...n,species[id][0],...spots.flat()].join(' '));
      return {id,words,known:seen.has(id),local:belongsHere(id)};
    }).filter(({id})=>availableSpecies(id));
    let count=1,items=[];
    function draw(){
      if(!grid.isConnected)return;
      const width=grid.clientWidth,height=grid.clientHeight;
      const columns=Math.max(2,Math.min(6,Math.floor((width+10)/(width<550?137:162))));
      const rows=Math.max(1,Math.min(5,Math.floor((height+10)/(height<230?96:width<550?107:119))));
      count=columns*rows;
      grid.style.setProperty('--cols',columns);grid.style.setProperty('--rows',rows);
      const pages=Math.max(1,Math.ceil(items.length/count));
      const focused=focusId===null?-1:items.findIndex(item=>item.id===focusId);
      const index=Math.min(pages-1,Math.floor((focused<0?guide.start:focused)/count));
      focusId=null;
      guide.start=index*count;
      const current=items.slice(guide.start,guide.start+count);
      prev.disabled=!index;next.disabled=index===pages-1;
      el('.pageNumber').textContent=t('Seite ','Page ')+(index+1)+' / '+pages;
      el('.bookPages').hidden=pages===1;
      el('.guideTip').textContent=current.some(a=>!a.known)?t('Wähle eine Silhouette, um das Tier aufzuspüren.','Select a silhouette to track the animal.'):'';
      grid.replaceChildren();
      if(!items.length){
        const msg=document.createElement('p');msg.className='guideEmpty';
        msg.textContent=guide.query?t('Keine passenden Arten.','No matching species.'):guide.filter==='known'?t('Tippe im Wasser auf ein Tier, um es hier einzutragen.','Select an animal in the water to record it here.'):t('Du hast alle Arten entdeckt.','You found every species.');
        grid.append(msg);return;
      }
      for(const {id,known,local} of current){
        const title=known?pick(names[id]):habitatName(local?place:guests[id]?.places[0]??home[id]);
        const btn=document.createElement('button');
        btn.className=known?'known':'unknown';btn.dataset.id=id;
        const label=!known&&rare(id)?guestHint(id):title;
        if(label!==title)btn.title=label;
        btn.ariaLabel=(known?t('Entdeckt','Discovered'):t('Noch nicht entdeckt','Undiscovered'))+' · '+label;
        btn.innerHTML='<canvas aria-hidden="true"></canvas>'+(rare(id)?'<span class="rareMark" title="'+t('Seltener Gast','Rare visitor')+'">◆</span>':'')+'<span class="cardLabel"></span>';
        btn.lastChild.textContent=title;
        btn.onclick=()=>known?inspect(id,true,guide.filter,guide.start):locate(id);
        grid.append(btn);
      }
      for(const btn of grid.children)portrait(btn.firstChild,+btn.dataset.id);
    }
    function show(){
      const key=guide.filter,q=normalize(guide.query.trim()).split(/\s+/);
      for(const tab of tabs)tab.ariaPressed=String(tab.dataset.filter===key);
      const matches=entries.filter(a=>(key!=='local'||a.local)&&q.every(term=>a.words.includes(term)));
      items=matches.filter(a=>key==='known'?a.known:key==='unknown'?!a.known:true);
      el('.guideCount').textContent=matches.filter(a=>a.known).length+' / '+matches.length;
      draw();
    }
    tabs.forEach(tab=>tab.onclick=()=>{guide.filter=tab.dataset.filter;guide.start=0;show()});
    input.oninput=()=>{guide.query=input.value;guide.start=0;show()};
    prev.onclick=()=>{guide.start-=count;draw()};
    next.onclick=()=>{guide.start+=count;draw()};
    const restore=focusId;
    show();
    if(restore!==null)grid.querySelector('[data-id="'+restore+'"]')?.focus({preventScroll:true});
    resizeBook=draw;
  }
  function updateGuideActions(){
    const row=el('.profileActions');
    if(!row)return;
    const id=Number(row.dataset.species);
    const away=(rare(id)||id===26||id===44)&&!inFrame(id);
    const button=el('.take'),caption=el('.visit span');
    const text=away?t('Fundort anzeigen','Show habitat'):t('Im Wasser zeigen','Show in water');
    if(button.hidden!==away)button.hidden=away;
    if(caption.textContent!==text)caption.textContent=text;
  }
  function inspect(id,fromBook=false,filter='all',scroll=0,animal=inFrame(id)){
    audio.sound(seen.has(id)?'book':'discover',inFrame(id)?.x,id);
    if(!fromBook&&animal)sight(id,observation(animal));
    seek=-1;
    const fact=species[id],rec=records[id];
    const size=t(fact[1],fact[1].replaceAll(',','.'));
    const tag=rare(id)?t('Seltener Gast','Rare visitor'):habitatName(belongsHere(id)?place:home[id]);
    const entry=(term,value)=>`<div><dt>${term}</dt><dd>${value}</dd></div>`;
    page(`<div class="guideHead row"><button class="return">${symbol('right')}${t('Artenbuch','Field guide')}</button>${cross}</div>
      <div class="speciesProfile">
        <div class="portraitStage">
          <span class="habitatTag${rare(id)?' special':''}">${tag}</span>
          <canvas class="specimen" tabindex="0" aria-label="${t('3D-Modell mit Ziehen oder Pfeiltasten drehen','Drag or use arrow keys to rotate the 3D model')}"></canvas>
          <div class="turnhint">${icon('M7 6C1 7 0 15 11 16h6m-3-3 3 3-3 3M11 5q11 0 11 6l-1 2')}${t('Zum Drehen ziehen','Drag to rotate')}</div>
        </div>
        <h2>${pick(names[id])}</h2><i lang="la">${fact[0]}</i>
        <div class="profileActions" data-species="${id}">
          <button class="visit">${icon(signs.ocean)}<span></span></button>
          <button class="take">${icon(signs.camera)}${t('Fotografieren','Photograph')}</button>
        </div>
        <section><h3>${t('Steckbrief','Species facts')}</h3>
          <dl>
            ${entry(t('Englisch','German'),t(names[id][1],names[id][0]))}
            ${entry(id===4?t('Spannweite','Wingspan'):id===6?t('Durchmesser','Diameter'):t('Größe','Size'),size)}
            ${entry(t('Lebensraum','Habitat'),t(fact[2],fact[3]))}
          </dl>
          <p>${t(fact[4],fact[5])}</p>
          <a class="guideReference" href="${fact[6]}" target="_blank" rel="noopener noreferrer">${t('Artporträt und Quelle','Species reference')}${icon('M5 19 19 5M6 5h13v13')}</a>
        </section>
        <section><h3>${t('Meine Beobachtungen','My observations')}</h3>
          <dl>
            ${entry(t('Erstmals entdeckt','First discovered'),rec?.first?stamp(rec.first):t('Vor dem Update','Before the update'))}
            ${entry(t('Sichtungen','Sightings'),rec?.count||1)}
            ${rec?journal.details(rec):''}
          </dl>
          ${rare(id)?`<p class="visitHint">${t('Fundort','Where to look')} · ${guestHint(id)}</p>`:''}
          <p>${pick(notes[id])}</p>
          <div class="entryNotes"></div>
          <img class="favourite" hidden alt="${t('Mein Foto','My photo')}">
        </section>
      </div>`);
    journal.editor(id,animal);
    const photo=el('.favourite');
    journal.latest(id).then(src=>{
      if(!src||!photo.isConnected)return;
      photo.src=src;photo.hidden=false;
      const more=document.createElement('button');more.className='albumLink';
      more.textContent=t('Fotos dieser Art','Photos of this species');
      more.onclick=()=>journal.gallery(id);photo.after(more);
    }).catch(()=>{});
    if(animal?.uid){
      const heading=el('.speciesProfile h2');
      const update=()=>{heading.textContent=[journal.name(animal.uid),pick(names[id])].filter(Boolean).join(' · ')};
      update();el('.nickname').addEventListener('input',update);
    }
    portrait(el('.specimen'),id,animal);
    el('.return').onclick=()=>{
      if(!fromBook)guide.query='';
      book(filter,scroll,fromBook?id:null);
    };
    updateGuideActions();
    el('.visit').onclick=()=>locate(id,false,animal);
    el('.take').onclick=()=>locate(id,true,animal);
  }
  function inFrame(id){
    return animals.filter(a=>a.id===id&&a.x>=0&&a.x<=1&&a.y>=0&&a.y<=1)
      .sort((a,b)=>Math.abs(a.x-.5)-Math.abs(b.x-.5))[0];
  }
  function locate(id,photo=false,animal=null){
    closeSheet();
    if(!animals.some(a=>a.id===id)){
      const places=guests[id]?.places;
      if(!places?.includes(place))change(places?.[0]??home[id]);
    }
    const a=animals.includes(animal)&&animal.x>=0&&animal.x<=1?animal:inFrame(id)??animals.find(a=>a.id===id);
    seekAnimal=a;
    if(rare(id)&&(!a||a.x<0||a.x>1))return hint(guestHint(id),6500);
    if(!a&&place===10)return hint(t('Diese Art zieht mit dem nächsten Schwarm vorbei.','Look for this species in the next school.'),5000);
    if((a?.passage||a?.schoolSlot!==undefined)&&(a.x<0||a.x>1)){
      if(photo)return enterCamera(a);
      seek=id;
      hint(t('Das Tier schwimmt gleich wieder ins Bild.','The animal will swim back into view shortly.'),5000);
      return;
    }
    if(photo&&a)return enterCamera(a);
    seek=id;hint(t('Wähle das markierte Tier oder drücke Enter.','Select the marked animal or press Enter.'));
    paint();
  }
  function poseRoll(id,phase){
    if(id===18)return -1.05;
    if(id===20)return -.53;
    if(id===3)return -.86+.09*Math.sin(phase);
    if(id===4)return aquariumModels.mantaMotion.roll(0);
    if(isPike(id)||id===10)return -.38+.075*Math.sin(phase-.85);
    return id===6 ? -.07 : -.24+.065*Math.sin(phase);
  }
  function portrait(node,id,animal){
    portraits??=aquariumModels.renderer();
    const large=node.classList.contains('specimen');
    const g=node.getContext('2d');
    let spin=large ? .19 : .06,tip=0,press=null;
    const render=()=>{
      const width=node.clientWidth,height=node.clientHeight;
      if(!width||!height)return;
      if(node.width!==width*2||node.height!==height*2){
        node.width=width*2;node.height=height*2;g.scale(2,2);
      }
      const phase=large?time*2.7+1.6:1.55;
      const tilt=Math.abs(Math.sin(spin)*Math.sin(poseRoll(id,phase)+tip));
      const vertical=id===12?112:id===14?124:id===9?Math.max(56,116*tilt+10):id===4?Math.max(94,125*tilt+6):84;
      const scale=Math.min(width/(id===14?166:[4,9,10,13,15,16,23,24,25,28,41,42,43,48].includes(id)?130:95),height/vertical);
      g.clearRect(0,0,width,height);
      portraits.draw(g,width,height,[{x:width/2,y:height/2,z:0,id,scale,phase,yaw:spin,pitch:0,
        roll:poseRoll(id,phase)+tip,tint:animal?.tint,band:animal?.band,pearl:animal?.pearl,drive:.48,violet:true}]);
    };
    render();
    if(!large)return;
    viewer=render;
    node.onpointerdown=e=>{
      if(e.button!==0)return;
      node.setPointerCapture(e.pointerId);
      press={x:e.clientX,y:e.clientY,spin,tip};
    };
    node.onpointermove=e=>{
      if(!press)return;
      spin=press.spin+(e.clientX-press.x)*.019;
      tip=press.tip+(e.clientY-press.y)*.019;
      render();
    };
    node.onlostpointercapture=()=>{press=null};
    node.onkeydown=e=>{
      if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.code))return;
      e.stopPropagation();e.preventDefault();
      if(e.code==='ArrowLeft'||e.code==='ArrowRight')spin+=e.code==='ArrowRight' ? .2 : -.2;
      else tip+=e.code==='ArrowDown' ? .2 : -.2;
      render();
    };
  }
  function polygon(g,color,...p){
    g.fillStyle=color;g.beginPath();
    for(let i=0;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);
    g.closePath();g.fill();
  }
  function dot(g,x,y,r,color,outline=false){
    g.beginPath();g.arc(x,y,r,0,tau);
    if(outline){g.strokeStyle=color;g.lineWidth=1.1;g.stroke()}
    else {g.fillStyle=color;g.fill()}
  }
  function halo(g,x,y,r,color){
    const glow=g.createRadialGradient(x,y,0,x,y,r);
    glow.addColorStop(0,color);glow.addColorStop(1,'transparent');
    g.fillStyle=glow;g.fillRect(x-r,y-r,r*2,r*2);
  }
  // Prepaint the reef and solid foreground separately. Keep the moving
  // plants, suspended particles and plumes independent of the rocks.
  const moods={
    morning:['#fff0bd','#56dbcc','#0c848e','#073955','#03182a'],
    evening:['#ffda8b','#fb9672','#9c5376','#33315f','#081a36'],
    night:['#4671aa','#1f508e','#112e61','#0a1a39','#020d23']
  };
  // Night water retains more blue, but every channel must be dimmer than daylight.
  const nightWaterGain=[.64,.72,.84];
  function lightNow(){return light?lighting[light]:automaticLight()}
  function random(seed){
    let n=seed;
    return ()=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return n/4294967296};
  }
  function layer(){
    const node=document.createElement('canvas');
    node.width=canvas.width;node.height=canvas.height;
    const g=node.getContext('2d');g.scale(node.width/w,node.height/h);
    return g;
  }
  function coral(g,x,y,len,angle,depth,color,rand){
    const X=x+Math.sin(angle)*len,Y=y-Math.cos(angle)*len;
    g.lineWidth=(depth*1.65+.6)*unit;g.strokeStyle=color;g.lineCap='round';
    g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.stroke();
    if(depth>1){
      coral(g,X,Y,len*(.64+.24*rand()),angle*.55-.38-rand()*.52,depth-1,color,rand);
      coral(g,X,Y,len*(.64+.24*rand()),angle*.55+.38+rand()*.45,depth-1,color,rand);
    }else if(place===2)dot(g,X,Y,1.8*unit,color==='#0533514d'?'#9ac8deac':'#d7f8ff');
    else if([0,3,11].includes(place)&&color[1]!=='0'&&polyps.length<240)polyps.push([X,Y,color]);
  }
  let flowSites=[],tracers=[],meadow=null,grass=[],polyps=[],floorSites=[],shelterSites=[],deposits=[],grains=[],dusk=null;
  // Blend prepainted water and stonework on a clock change, leaving swimmers live.
  function relight(now){
    const from={scene,terrain,mode,start:now};
    backdrop();dusk=light?null:from;
  }
  function nightLevel(){
    const k=mode==='night'?1:0;
    return dusk?k+(Number(dusk.mode==='night')-k)*dusk.weight:k;
  }
  function backdrop(){
    grass=[];polyps=[];floorSites=[];shelterSites=[];deposits=[];
    flowSites=[];
    meadow=place===9?{rear:[],middle:[],animalUnit:unit}:null;
    mode=lightNow();
    audio.scene(place,mode);
    const rand=random(456+place);
    const g=layer(),f=layer();
    scene=g.canvas;terrain=layer();front=f.canvas;cover=null;
    const colors=waters[place].map((hex,i)=>{
      if(!moods[mode])return hex;
      const k=dark() ? .23 : place===1 ? .59 : place===0?.84:.43;
      const rgb=[1,3,5].map((j,channel)=>{
        const daylight=parseInt(hex.slice(j,j+2),16);
        const tint=parseInt(moods[mode][i].slice(j,j+2),16);
        const mixed=daylight*(1-k)+tint*k;
        return Math.round(mode==='night'?Math.min(mixed,daylight*nightWaterGain[channel]):mixed);
      });
      return 'rgb('+rgb.join(',')+')';
    });
    const water=g.createRadialGradient(w*.61,-h*.1,0,w*.61,-h*.1,Math.max(w*.75,h*1.25));
    colors.forEach((v,i)=>water.addColorStop([0,.24,.53,.78,1][i],v));
    g.fillStyle=water;g.fillRect(0,0,w,h);
    if(place===10){
      const depths=g.createLinearGradient(0,0,0,h);
      depths.addColorStop(0,'#1ad3db58');depths.addColorStop(.4,'#00669822');depths.addColorStop(1,'#010a25ba');
      g.fillStyle=depths;g.fillRect(0,0,w,h);
    }else if(!dark()){
      for(let i=0;i<100;i++){
        const x=rand()*w,y=h*rand()**2*.085,r=(.02+rand()*.085)*w;
        polygon(g,rand()>.42?'#cffefa36':'#023f6021',x-r,y,x,y-3,x+r,y-2,x+r*.35,y+2);
      }
      halo(g,w*.61,h*.025,h*.44,mode==='night'?'#9ae6ff3d':'#fffad17d');
    }else if(place===2){
      halo(g,w*.14,h*.76,h*.48,'#8465935a');
      halo(g,w*.85,h*.81,h*.42,'#398b9c50');
    }else{
      halo(g,w*.12,h*.52,h*.5,'#8156c563');
      halo(g,w*.81,h*.72,h*.42,'#028acc66');
    }
    if(place===4||place===8||place>=9){
      ground=aquariumWorld.scenery(terrain,f,place,w,h,rand,polygon,dot,halo,mode,shelterSites,deposits,meadow);
    }else{
      ground=seabed(g,f,rand);
    }
    if(place===11){
      for(let i=2;i<ground.length-2;i+=2)floorSites.push(ground[i]/w);
    }
    aquariumLife.cargo(terrain,w,h,place,polygon);
    sky=layer();
    if(place===10||place===2)return;
    for(let i=0;i<(place===12?7:16);i++){
      const x=(.12+rand()*.92)*w, L=x+(x-w*.69)*.8-h*.25;
      const span=(.01+rand()*.05)*w;
      const ray=sky.createLinearGradient(0,0,0,h*.84);
      ray.addColorStop(0,'#e1fff950');ray.addColorStop(1,'#b3fffc00');
      polygon(sky,ray,x,0,x+span,0,L+span*2,h,L,h);
    }
  }
  // The ledges frame a clear channel through the middle of the scene.
  function deepGarden(g,width,s,edge){
    const rng=random(847),fans=[
      [.025,37,-.40,'#986f9a'],[.11,48,-.16,'#cf98aa'],[.155,24,.25,'#9580ac'],
      [.07,21,-.35,'#83a6ab'],[.29,30,.17,'#719fa8'],[.355,19,-.29,'#80a1ab'],
      [.61,15,-.2,'#9886aa'],[.76,20,.14,'#9395b7'],
      [.82,26,-.32,'#96769e'],[.89,43,.30,'#a291c2'],[.974,27,.5,'#779eaa']
    ];
    // Drawing in local units keeps the same branch proportions on the habitat tile.
    function branch(len,angle,depth,tone){
      g.save();g.rotate(angle);g.strokeStyle=tone;g.lineWidth=.6+depth*1.08;g.lineCap='round';
      g.beginPath();g.moveTo(0,0);g.lineTo(0,-len);g.stroke();g.translate(0,-len);
      if(depth>1){
        branch(len*(.61+.15*rng()),-.28-.35*rng(),depth-1,tone);
        branch(len*(.66+.16*rng()),.27+.34*rng(),depth-1,tone);
      }else if(rng()<.72)dot(g,0,0,1.35,'#c7c7c4');
      g.restore();
    }
    for(const [pos,len,angle,tone] of fans){
      const x=width*pos;
      g.save();g.translate(x,edge(x)+2*s);g.scale(s,s);
      branch(len,angle,len>=30?6:5,tone);g.restore();
    }
  }
  function spongeLedges(g,width,s,edge){
    for(const [pos,size] of [[.215,1.10],[.68,.73],[.944,.82]]){
      const x=pos*width;
      g.save();g.translate(x,edge(x)+3*s);g.scale(size*s,size*s);
      polygon(g,'#172e42',-37,3,-23,-5,13,-8,31,-4,45,2,31,9,-14,11);
      polygon(g,'#344e5b',-37,3,-23,-5,13,-8,31,-4,11,-1,-18,4);
      for(const [offset,height,lean] of [[-13,27,-.23],[4,43,.1],[14,21,.29]]){
        g.save();g.translate(offset,-2);g.rotate(lean);
        const r=height*.19;
        polygon(g,'#91afb5',-r*.48,0,-r,-height,-r*.4,-height-2,r*.66,-height-2,r,-height,r*.42,0);
        polygon(g,'#547987',-r*.48,0,-r,-height,-r*.4,-height+2,0,-2);
        for(let j=1;j<=4;j++){
          const y=-height*j/5,span=r*(.45+.10*j);
          polygon(g,'#6d909b',-span*.6,y,0,y-3,span*.7,y,0,y+1.5);
        }
        g.fillStyle='#324d61';g.beginPath();g.ellipse(0,-height,r*.83,2,0,0,Math.PI*2);g.fill();
        g.restore();
      }
      g.restore();
    }
  }
  function seabed(g,f,rand){
    const water=layer();
    water.drawImage(g.canvas,0,0,w,h);
    const ridge=(x,n)=>h*(.56+.112*n+.19*Math.sin(Math.PI*x)-.052*Math.cos(x*13+n*3)-.045*Math.sin(x*26-n));
    for(let n=0;n<3;n++){
      const face=new Path2D();
      face.moveTo(0,h);
      for(let i=0;i<=36;i++){
        const x=i/36, y=ridge(x,n)+rand()*h*.04;
        face.lineTo(x*w,y);
        if((i<8||i>27)&&rand()>.55)coral(g,x*w,y+6,unit*(10+rand()*19),rand()-.5,4,'#0533514d',rand);
      }
      face.lineTo(w,h);face.closePath();
      // Tint the original water for depth haze, hiding the previous ridge and its coral.
      g.save();g.clip(face);
      g.drawImage(water.canvas,0,0,w,h);
      g.fillStyle=['#10456852','#082f4ea8','#041e36e5'][n];g.fillRect(0,0,w,h);
      g.restore();
    }
    aquariumWorld.scenery(terrain,f,place,w,h,rand,polygon,dot,halo,mode,shelterSites,null,null,flowSites);
    const bottom=x=>h*(.91-.17*(2*x-1)**4+.026*Math.sin(x*22));
    const shore=[0,h];
    for(let i=0;i<=45;i++){
      const x=i/45;
      shore.push(x*w,bottom(x)+rand()*Math.min(h*.013,8*unit));
    }
    const surface=shore.slice(2);
    if(place===2)deepGarden(f,w,unit,x=>aquariumReef.edgeHeight(surface,x));
    else if(![5,6,7].includes(place))for(let i=0;i<Math.max(14,w/70);i++){
      const pos=rand(),x=w*pos,y=Math.max(bottom(pos)+8,aquariumReef.edgeHeight(surface,x)+3*unit);
      const high=.28+Math.abs(pos-.5)*1.48;
      const length=(25+rand()*48)*unit*high;
      const list=[['#ff876d','#df536a','#28aea9','#ffb36b'],['#168580','#47b493','#c4b65a'],['#9470e2','#53b4cd','#cb78bb']][[0,1,2,0,2][place]];
      const lean=(rand()-.5)*.8;
      if(place===0&&pos>.10&&pos<.9){
        shelterSites.push({x:(x+Math.sin(lean)*length)/w,y:(y-Math.cos(lean)*length)/h});
      }
      coral(f,x,y,length,lean,5,list[i%list.length],rand);
    }
    if(place===7)aquariumWorld.ventColonies(f,w,h,polygon,surface);
    polygon(f,'#04182a',...shore,w,h);
    // Exposed stones break through the bank. Both ends are embedded in its
    // sloping surface, so a wide stone cannot hang over the water downhill.
    if([0,1,3,6].includes(place))drawDeposits(f,surface);
    const stones=surface.stones=[];
    for(let i=0;i<Math.max(18,Math.ceil(w/(28*unit)));i++){
      const x=rand()*w,r=(7+45*rand()**1.4)*unit;
      const burial=(3+rand()*22)*unit;
      const left=x-r,right=x+r*(.52+.55*rand());
      const yl=aquariumReef.edgeHeight(surface,left)+burial;
      const yr=aquariumReef.edgeHeight(surface,right)+burial;
      stones.push({left,right,yl,yr,burial,rise:r*(.16+.34*rand()),split:.14+.23*rand()});
    }
    stones.sort((a,b)=>(a.yl+a.yr)-(b.yl+b.yr));
    for(const stone of stones){
      const {left,right,yl,yr,rise,split}=stone;
      const span=right-left;
      if(rise>5*unit)floorSites.push((left+span*split)/w);
      const ax=left+split*span,ay=yl+(yr-yl)*split-rise;
      const bx=left+.71*span,by=yl+.71*(yr-yl)-rise*.68;
      const toe=left+.56*span,foot=yl+.56*(yr-yl)+3*unit;
      const mask=stone.outside=new Path2D();
      mask.rect(-w,-h,3*w,3*h);
      mask.moveTo(left,yl);mask.lineTo(ax,ay);mask.lineTo(bx,by);
      // A foreground rock is embedded in the bank. Its painted bottom edge
      // is a change of material, not an opening onto animals or roots behind it.
      mask.lineTo(right,yr);mask.lineTo(right,2*h);mask.lineTo(left,2*h);mask.closePath();
      polygon(f,'#09273c',left,yl,ax,ay,bx,by,right,yr,toe,foot);
      polygon(f,'#12394a',left,yl,ax,ay,bx,by,left+.46*span,yl+.46*(yr-yl)-rise*.26);
    }
    if(place===2)spongeLedges(f,w,unit,x=>aquariumReef.edgeHeight(surface,x));
    const walker=aquariumReef.ledges[place]?.find(([id])=>id===17||id===20);
    const walkingLane=walker?aquariumReef.bankInset(walker[1],unit):15.75*unit;
    const crossesStar=aquariumReef.starPatch(place,surface,w,unit);
    if(![2,5,7].includes(place))for(let i=0;i<50;i++){
      const pos=rand(),depth=rand()**2;
      const depthInset=(2+25*depth)*unit,near=depthInset>walkingLane;
      const len=(24+rand()*96)*unit*(.45+.55*Math.abs(Math.sin(pos*13+place)));
      const lengths=Array.from({length:5},()=>len*rand());
      const edgeAt=x=>aquariumReef.edgeHeight(surface,x);
      // Put near roots below the downhill feet over the width of the crab.
      const rootAt=x=>depthInset+(walker&&near?
        aquariumReef.edgeRange(surface,x-48*unit,x+48*unit).max+24*unit:edgeAt(x));
      const fits=x=>{
        const y=rootAt(x);
        return lengths.every((l,j)=>!crossesStar(x,y,Math.max(Math.abs(l*(j-2)*.23),20*unit)+.65*l,l+2*unit));
      };
      const x=aquariumReef.plantSite(pos*w,w,12*unit,i,fits),edge=edgeAt(x),y=rootAt(x);
      const extension=y-edge-depthInset,blades=new Path2D();
      for(let j=-2;j<3;j++){
        const l=lengths[j+2],dx=l*j*.23,height=l+extension;
        const root=j*1.35*unit,half=(1.15+.18*Math.abs(j))*unit;
        // Extend the leaf down to its root while keeping its original canopy.
        blades.moveTo(root-half,0);
        blades.quadraticCurveTo(root-16*unit,-height*.48,dx,-height);
        blades.quadraticCurveTo(root-3*unit,-height*.42,root+half,0);
        blades.quadraticCurveTo(root,1.8*unit,root-half,0);
      }
      grass.push({x,y,inset:y-edge,len:len+extension,near,blades,color:i%2?'#031527':'#075064'});
    }
    grass.sort((a,b)=>a.inset-b.inset);
    return surface;
  }
  function clipNearStones(x,r,inset){
    for(const stone of ground.stones||[]){
      if(stone.burial>inset+3*unit&&stone.right>x-r&&stone.left<x+r)c.clip(stone.outside,'evenodd');
    }
  }
  function seagrass(near){
    const light=strength('reefGlow');
    if(!near)for(const [x,y,color] of polyps){
      const v=time*1.1+x*.03;
      c.beginPath();c.moveTo(x,y);c.lineTo(x+unit*(6*current.force+2.6*Math.sin(v)),y-unit*(4+Math.cos(v)));
      c.strokeStyle=color;c.lineWidth=1.6*unit;c.stroke();
      if(light){
        const power=light*(.53+.47*Math.sin(time*.36-7*x/w+y*.012));
        c.globalAlpha=power;
        halo(c,x,y,unit*16,'#55ffe968');dot(c,x,y,unit*1.95,'#a4fff9');c.globalAlpha=1;
      }
    }
    for(const tuft of grass){
      if(tuft.near!==near)continue;
      const bend=.065*Math.sin(time*.72+tuft.x*.02)+current.force*(.28+.18*Math.sin(tuft.x*12)+.08*Math.sin(time*1.7+tuft.x*.018));
      // Include the bent tip when testing which foreground rocks overlap the tuft.
      const reach=16*unit+tuft.len*(.46+Math.abs(bend));
      c.save();clipNearStones(tuft.x,reach,tuft.inset);c.translate(tuft.x,tuft.y);
      c.transform(1,0,-bend,1-.23*bend*bend,0,0);
      c.fillStyle=tuft.color;c.fill(tuft.blades);c.restore();
    }
  }
  function kelp(){
    for(let i=0;i<14;i++){
      const left=i%2===0;
      const x=(left?0:w)+(left?1:-1)*w*(.025+i*.018);
      const len=h*(.72-i*.027+Math.sin(i*17)*.055);
      c.save();c.translate(x,h*.92);c.scale(left?1:-1,1);
      const stem=u=>Math.sin(5*u+i+time*.55)*len*.065+u*len*(.06+(left?1:-1)*current.force*u*.37);
      for(let k=0;k<12;k++){
        const u=k/12,b=stem(u),y=-len*u;
        const col=i%3===0?'#074254':i%3===1?'#0c6061':'#228976';
        polygon(c,col,b-4,y,b+4,y,stem(u+.09)+2,y-len*.09,stem(u+.09)-3,y-len*.09);
        const dx=(k%2?1:-1)*len*.098;
        c.fillStyle=col;c.beginPath();c.moveTo(b,y);
        c.quadraticCurveTo(b+dx*1.08,y-17,b+dx,y-len*.14);
        c.quadraticCurveTo(b+dx*.2,y-len*.092,b,y);c.fill();
      }
      c.restore();
    }
  }

  // Habitat layouts use normalised home positions and steering in screen pixels.
  // Events run on aquarium time.
  const encounters=aquariumEncounters;
  const {eventNames,guests}=encounters;
  const guestIds=Object.keys(guests).map(Number);
  const rare=id=>Object.hasOwn(guests,id);
  function guestHint(id){
    const rule=guests[id];
    const spots=rule.places.map(habitatName).join(' · ');
    if(rule.encounter)return spots+' · '+pick(eventNames[rule.encounter]);
    if(rule.light==='night')return t('Nachts','Night')+' · '+spots;
    if(rule.light==='evening')return t('Abends','Dusk')+' · '+spots;
    return spots;
  }
  function allowedHere(id){
    const rule=guests[id];
    return !!rule&&!rule.encounter&&rule.places.includes(place)&&
      (!rule.school||sea?.school===rule.school&&!animals.some(a=>a.schoolSlot!==undefined&&!a.midwater&&a.id!==rule.school))&&(!rule.light||mode===rule.light)&&
      (!isPike(id)||time>=nextPikeAt);
  }
  const dark=()=>place===2||place===7||place===8;
  const isPike=id=>id===9||id===15;
  const radiusOf=id=>aquariumFauna.radius[id]??(isPike(id)||[10,13,16,23,24,25].includes(id)?53:id===14?66:34);
  let event=null,arrivalAt=0,eventAt=0,previousEvent='',lastGuest=-1,nextPikeAt=0;
  let particles=[];
  // Flow is measured in screen widths per second. Transport the horizontal
  // offset upwards along the jet, keeping its base fixed at the vent mouth.
  const current={force:0,velocity:0,travel:0,plume:new Float64Array(37)};
  const riseRate=.09;
  const wrap=x=>x-Math.floor(x);
  function advanceCurrent(dt){
    const target=event?.type==='current'?event.direction*strength('current'):.6*strength('tide');
    current.force+=(target-current.force)*(1-Math.exp(-dt*3));
    if(!target&&Math.abs(current.force)<.0001)current.force=0;
    current.velocity=current.force*bound(.058*h/w,.024,.048);
    current.travel+=dt*current.velocity;
    if(place===3||place===6)advectTracers(dt);
    if(place!==7)return;
    const offsets=current.plume,n=offsets.length-1;
    for(let i=n;i>0;i--){
      const drag=i/(i+.24*n);
      offsets[i]+=dt*(riseRate*n*(offsets[i-1]-offsets[i])+drag*current.velocity);
    }
  }
  function ventOffset(u){
    const p=current.plume,k=u*(p.length-1),i=Math.min(p.length-2,Math.floor(k));
    return p[i]+(p[i+1]-p[i])*(k-i);
  }
  function ventPlumes(){
    c.save();
    for(const [q,high] of aquariumWorld.vents){
      const surge=strength('eruption')*(.5+.5*Math.sin(q*24+time*.72));
      const mouth=aquariumWorld.ventMouth(w,h,q,high);
      const y=mouth.y,r=mouth.r*(1+.45*surge),height=Math.min(.48*h,8*r);
      const axis=u=>mouth.x+w*ventOffset(u)+r*u*(.48*Math.sin(q*45+u*13-time*1.17)+.29*Math.sin(q*17+u*8-time*.72));
      // Both edges and the suspended grains follow the same current. The foot
      // is fixed to the crater even as the top disperses and moves sideways.
      const plume=c.createLinearGradient(0,y,0,y-height);
      plume.addColorStop(0,'#b3a5a979');plume.addColorStop(.24,'#99a5b16b');
      plume.addColorStop(.68,'#8396a832');plume.addColorStop(1,'#798aa000');
      c.globalAlpha=.78+.22*surge;c.fillStyle=plume;c.beginPath();
      for(const side of [-1,1])for(let j=0;j<=14;j++){
        const u=(side<0?j:14-j)/14;
        const spread=r*(.19+u*(1.12+.25*Math.sin(u*19+q*61-time*.72+side)));
        const px=axis(u)+side*spread,py=y-height*u;
        if(side<0&&!j)c.moveTo(px,py);else c.lineTo(px,py);
      }
      c.closePath();c.fill();
      for(let j=0;j<14;j++){
        const u=wrap(time*riseRate+j*.618034+q*7);
        const dx=r*(.07+.69*u)*Math.sin(j*47+q*31+time*.86);
        c.globalAlpha=bound((1-u)*5);
        if(surge>.01){
          c.globalAlpha*=surge;
          dot(c,axis(u)-dx,y-height*u,unit*1.7,'#e1c4a4');
          c.globalAlpha=bound((1-u)*5);
        }
        dot(c,axis(u)+dx,y-height*u,unit*(.7+j%2),'#c9cbcf90',true);
      }
    }
    c.restore();
  }
  let secret=null,secretAt=0;
  function found(kind){
    if(finds[kind])return;
    finds[kind]={when:Date.now(),place};save();
  }
  function mysteries(){
    if(secret){
      if(time-secret.start>10&&!saver&&!camera.on&&el('.sheet').hidden)found(secret.kind);
      if(time-secret.start>=32)secret=null;
    }else if(time>secretAt){
      secretAt=time+55+Math.random()*83;
      const kind=place===3||place===4?'vase':[2,8].includes(place)?'shadow':null;
      const options=[];
      if(kind)options.push(kind);
      if(mode==='night'&&animals.some(a=>a.id===6))options.push('veil');
      if(options.length&&Math.random()<.36)secret={kind:options[Math.floor(Math.random()*options.length)],start:time};
    }
    if(!saver&&el('.sheet').hidden){
      for(const a of animals)if(a.find&&a.x>.23&&a.x<.77&&Math.abs(a.x-camera.x)*camera.zoom<.44)found(a.find);
    }
  }
  function glimpse(layer){
    if(!secret||layer!==secret.kind)return;
    aquariumLife.glimpse(c,w,h,secret.kind,bound((time-secret.start)/32),dot,halo,polygon,place);
  }
  function resetWeather(){
    secret=null;secretAt=time+47+Math.random()*67;
    event=null;particles=[];
    tracers=[];
    current.force=current.velocity=current.travel=0;current.plume.fill(0);
    eventAt=time+(15+Math.random()*12)/eventRate;
    arrivalAt=time+(26+Math.random()*21)/guestRate;
    audio.environment('');
  }
  const station=encounters.cleaningStation();
  // Durations are simulation seconds; tour intervals and sleep use wall time.
  const tourGrace=12;
  function roomFor(duration){
    if(!saver?.period)return true;
    const remaining=saver.period-saver.elapsed;
    const grace=viewing?0:tourGrace;
    const seconds=duration/(reduce.matches?.65:1);
    return remaining>4&&remaining+Math.min(grace,seconds*.3)>=seconds+1.55;
  }
  function shoalWindow(){
    // Include the tail of the group on narrow screens, where it enters later.
    return 32*(1+Math.min(.95,360*unit/w));
  }
  function eventWindow(type){
    return type==='parade'||type==='lanterns'?Math.max(eventDuration(type),shoalWindow()):eventDuration(type);
  }
  function eventDuration(type){
    return encounters.names[type]?132:type==='whale'?32:type==='jellies'?31:21;
  }
  function visitor(id){
    if(!allowedHere(id)||animals.some(a=>rare(a.id))||(place===10&&event?.long))return;
    const {scale,y,duration=32}=guests[id];
    if(!roomFor(duration+(id===24?8:id===41?6:0)))return;
    const dir=place===10&&id!==25?sea.dir:Math.random()<.5?1:-1;
    const size=isPike(id)&&place===6?scale*.66:scale;
    const a=create(id,dir>0?-.5:1.5,y,Math.min(size,w*.76/(radiusOf(id)*2*unit)),dir,22);
    const original={41:10,42:12,43:13}[id];
    encounters.identify(a,original?'resident-10-'+original+'-'+id:'guest-'+id+'-0');
    a.distant=!!guests[id].distant;a.visit=time;a.lifetime=duration;
    // Both colour variants share the same cooldown, including across habitat changes.
    if(isPike(id))nextPikeAt=time+180;
    a.depth=id===13?-.89:id===10?-.48:.22;
    if(id===41||id===24){
      const tuna=id===41;
      for(let j=1;j<3;j++){
        const s=tuna?size*(j===1?.96:.92):size*(j===1?.64:.91);
        const b=create(id,a.x,y+(j===1?.124:tuna?-.105:-.086),Math.min(s,w*.76/(radiusOf(id)*2*unit)),dir,22+j);
        encounters.identify(b,tuna&&j===1?'resident-10-11-41':'guest-'+id+'-'+j);
        b.visit=time+j*(tuna?3:4);b.lifetime=duration;b.depth=j===1?.38:-.28;
        b.behaviour=tuna?'school':'family';visitRoute(b);animals.push(b);
      }
      a.behaviour=tuna?'school':'family';
    }
    if(id===11){
      const holes=place===8?[.19,.74]:place===4?[.27,.77]:[.22,.44,.73];
      a.den=holes[Math.floor(Math.random()*holes.length)];
    }
    visitRoute(a);observed.delete(id);
    animals.push(a);lastGuest=id;updateGuideActions();
    audio.sound(id===9?'guest':'arrival',dir>0?.16:.84,id);
    if(!quiet&&!camera.on)hint(t('Seltener Besuch','Rare visitor')+'  ·  '+pick(names[id]),5500);
  }
  function visitRoute(a){
    const u=(time-a.visit)/a.lifetime,r=radiusOf(a.id)*unit*a.scale/w;
    if(a.id===11){
      const enter=bound(Math.min(u,1-u)*5.5);
      const emerge=enter*enter*(3-2*enter);
      const side=a.den>.5?-1:1;
      a.x=a.den+side*(.21*(.5-.5*Math.cos(tau*u))+.012*Math.sin(u*16));
      a.y=1.10-emerge*(.41+.042*Math.sin(u*18)+.017*Math.cos(u*11));
      a.yaw=side*.57*Math.sin(u*9);
      a.camouflage=.92-.86*emerge*(.57+.43*Math.cos(u*tau*2));
      a.behaviour=a.camouflage>.59?'camo':'explore';
    }else{
      const pad=place===10?r*1.22+.012:r;
      const k=u*(1+2*pad)-pad;
      a.x=a.dir>0?k:1-k;
      a.y=a.anchor+.075*Math.sin(u*tau+(a.id===13?.6:0));
      a.angle=.088*Math.cos(u*tau);
      a.yaw=(a.dir>0?0:Math.PI)+.26*Math.sin(u*5.2);
    }
  }
  function eventOptions(){
    return encounters.eventOptions(place).filter(type=>
      (type!=='whale'||allowedHere(13)) && (type!=='parade'||!animals.some(a=>a.shoal)));
  }
  function beginEvent(type){
    if(!eventOptions().includes(type)||event?.long)return;
    const long=!!encounters.names[type];
    if(long&&animals.some(a=>rare(a.id)))return;
    if(type==='whale'&&animals.some(a=>rare(a.id))){
      hint(t('Warte, bis der aktuelle Gast weitergezogen ist.','Wait for the current visitor to leave.'));
      return;
    }
    if(event?.type==='jellies')animals=animals.filter(a=>!a.migrant);
    event={type,start:time,long,duration:eventDuration(type)};
    if(long){
      if(place===10){
        if(type==='sardines')sea.school=26;
        sea.change=event.start+event.duration+10;
        arrivalAt=sea.change+36;
      }
      encounters.stage(event,create,animals,w,unit);
      for(const a of animals)if(a.journey&&rare(a.id))observed.delete(a.id);
    }
    if(type==='current'){
      event.direction=Math.random()<.5?-1:1;
      if(place===3){
        // Keep the school's approach order as the residents move into the lee.
        const group=animals.filter(a=>a.id===30&&!a.shoal).sort((a,b)=>a.x-b.x);
        group.forEach((a,i)=>{a.leePosition=group.length>1?2*i/(group.length-1)-1:0});
      }
    }
    if(type==='parade'){startShoal(true);shoalAt=Infinity}
    // Let an existing shoal finish its crossing. Repeated selections must
    // never pile up new groups or despawn animals when the light fades.
    if(type==='lanterns'&&!animals.some(a=>a.shoal)){
      startShoal();shoalAt=Infinity;
    }
    previousEvent=type;
    audio.environment(type,event.direction);
    if(type==='whale'){
      visitor(13);
    }else if(type==='jellies'){
      for(let i=0;i<8;i++){
        const a=create(6,.09+.115*i,1.18,.68+.13*(i%4),1,30+i);
        a.migrant=true;a.origin=a.x;a.depth=-.62+i*.09;
        animals.push(a);
      }
    }
    if(!long&&!quiet&&!camera.on&&type!=='whale'&&!aquariumLife.names[type])hint(pick(eventNames[type]),3500);
    eventAt=time+event.duration+(36+Math.random()*44)/eventRate;
  }
  function strength(type){
    if(!event||event.type!==type)return 0;
    const elapsed=time-event.start;
    return bound(Math.min(elapsed,event.duration-elapsed)/(event.long?18:3));
  }
  function nature(dt){
    if(event&&time-event.start>event.duration){
      animals=animals.filter(a=>!a.migrant);
      event=null;audio.environment('');
    }
    if(eventRate&&time>=eventAt){
      const list=eventOptions().filter(e=>e!==previousEvent&&(e!=='whale'||!animals.some(a=>rare(a.id))));
      const eligible=list.filter(type=>{
        if(!roomFor(eventWindow(type)))return false;
        if(!guestRate&&(encounters.names[type]||type==='whale'))return false;
        if(encounters.names[type]){
          return !animals.some(a=>rare(a.id))&&Math.random()<.22;
        }
        if(type==='spawn')return mode==='evening'||mode==='night';
        if(type==='temple')return mode!=='night';
        if(type==='parade')return animals.some(a=>a.id===3)&&Math.abs(current.force)<.12;
        return true;
      });
      const extended=eligible.filter(type=>encounters.names[type]);
      const local=eligible.filter(type=>aquariumLife.names[type]);
      const pool=extended.length?extended:local.length&&Math.random()<.54?local:eligible;
      if(pool.length)beginEvent(pool[Math.floor(Math.random()*pool.length)]);
      if(eventAt<=time)eventAt=time+4;
    }
    if(guestRate&&time>=arrivalAt&&!event?.long&&!animals.some(a=>rare(a.id))){
      // Only roll for gold instead of a normal barracuda, never as an extra visit.
      const pool=guestIds.filter(id=>id!==15&&allowedHere(id)&&id!==lastGuest);
      if(pool.length){
        const id=pool[Math.floor(Math.random()*pool.length)];
        if(!isPike(id)||Math.random()<.55){
          visitor(id===9&&allowedHere(15)&&Math.random()<.15?15:id);
        }
      }else lastGuest=-1;
      arrivalAt=time+(place===10?60+Math.random()*13:66+Math.random()*64)/guestRate;
    }
    if(animals.some(a=>a.visit!==undefined&&time-a.visit>a.lifetime)){
      animals=animals.filter(a=>a.visit===undefined||time-a.visit<=a.lifetime);
      updateGuideActions();
      if(!animals.some(a=>a.id===seek))seek=-1;
    }
    mysteries();advanceCurrent(dt);
    for(const p of particles){p.y-=dt*.026;p.x+=dt*(.006+current.velocity)}
    particles=particles.filter(p=>time-p.born<2.1);
    if(strength('glow')&&particles.length<320){
      for(const a of animals){
        if(Math.random()<dt*7)glitter(a.x,a.y);
      }
    }
  }
  function glitter(x,y){
    if(particles.length<400)particles.push({x:x+(Math.random()-.5)*.043,y:y+(Math.random()-.5)*.038,born:time});
  }
  // Speeds are in screen pixels per second. Reverse the downstream wake
  // with the current; the speed-up around the masthead stays in place.
  function waterVelocity(x,y,flow){
    const dir=Math.sign(flow),speed=flow*bound(h*.058,w*.024,w*.048);
    let along=1,across=0;
    for(const site of flowSites){
      if(site.side&&site.side!==dir)continue;
      const r=site.r;
      const dx=((x-site.x)*dir/r-(site.tip?0:.90))/(site.tip?1.15:1.55);
      const dy=(y-site.y)/r;
      const distance=dx*dx+dy*dy;
      if(distance>=1)continue;
      const weight=(1-distance)**2;
      if(site.tip){along+=.62*weight;continue}
      const slow=1-.96*weight;
      along=along*slow-2.7*dy*weight;
      across=across*slow+2.7*dx*weight;
    }
    return [speed*along,Math.abs(speed)*across];
  }
  function advectTracers(dt){
    if(Math.abs(current.force)<.002||!flowSites.length)return;
    if(!tracers.length){
      const rng=random(84730+place);
      tracers=Array.from({length:place===3?92:70},(_,i)=>{
        const site=flowSites[i%flowSites.length];
        // Some suspended grains already occupy the water near an obstacle.
        const near=i%3!==0;
        return {x:near?(site.x+(rng()-.5)*3*site.r)/w:rng(),
          y:near?(site.y+(rng()-.5)*1.8*site.r)/h:.2+.60*rng(),
          size:.68+.7*rng(),carry:.81+.31*rng(),leaf:place===6&&i%7===0,phase:tau*rng()};
      });
    }
    for(const p of tracers){
      const [vx,vy]=waterVelocity(p.x*w,p.y*h,current.force);
      p.x=wrap(p.x+dt*vx*p.carry/w);
      p.y=wrap(p.y+dt*(vy*p.carry+(p.leaf?unit:0))/h);
    }
  }
  function suspendedGrains(){
    if(!tracers.length||!current.force)return;
    c.save();c.globalAlpha=.78*Math.abs(current.force);
    const color=place===3?'#dac9a6':'#becc9d';
    for(const p of tracers){
      if(p.leaf){
        c.beginPath();c.ellipse(p.x*w,p.y*h,3.8*unit,1.35*unit,.6*Math.sin(p.phase+time*.48),0,tau);
        c.fillStyle='#b8a46c';c.fill();
      }else dot(c,p.x*w,p.y*h,unit*p.size,color);
    }
    c.restore();
  }
  // Per-crystal traits are stable across frames, camera moves and still exports.
  function makeIceCrystals(){
    const rng=random(0x1ce51);
    return Array.from({length:110},(_,i)=>{
      const plate=i%10===3,depth=rng();
      return {x:rng(),y:rng(),plate,depth,radius:plate?2.3+1.4*depth:.55+.60*depth,
        fall:plate?4.6+3*rng():1.5+3.1*rng(),carry:.35+.50*rng(),
        wobble:.23+.39*rng(),phase:tau*rng(),tilt:rng()-.5,shift:.21+.58*rng()};
    });
  }
  const iceCrystals=makeIceCrystals();
  function driftingIce(){
    const margin=9*unit,width=w+2*margin,height=h+2*margin;
    const count=Math.min(iceCrystals.length,Math.max(32,Math.round(76*w*h/(1040*620))));
    c.save();
    for(let i=0;i<count;i++){
      const p=iceCrystals[i],wave=time*p.wobble+p.phase;
      const descent=p.y+(time+.5*Math.sin(wave))*p.fall*unit/height;
      const drift=(p.plate?8:3)*unit*Math.sin(wave*.69+p.phase);
      const x=width*wrap(p.x+Math.floor(descent)*p.shift+(w*current.travel*p.carry+drift)/width)-margin;
      const y=height*wrap(descent)-margin,r=p.radius*unit;
      if(p.plate){
        const face=Math.cos(wave);
        c.save();c.translate(x,y);c.rotate(p.tilt+.52*Math.sin(wave*.62));
        c.scale(1,.17+.67*Math.abs(face));c.globalAlpha=.38+.25*Math.abs(face);
        polygon(c,face>0?'#d6f1f5':'#83c2d6',-r,0,-r*.38,-r*.70,r*.65,-r*.48,r,.12*r,r*.18,r*.66);
        c.restore();
      }else{
        c.globalAlpha=.36+.27*p.depth;
        dot(c,x,y,r,'#c7e9f1');
      }
    }
    c.restore();
  }
  function drift(){
    const lift=Math.abs(current.force);
    if(!lift||place!==4)return;
    c.save();c.globalAlpha=lift;
    // Fine sediment lifts off the sand near the ruins.
    for(let i=0;i<78;i++){
      const x=wrap(i*.618+current.travel*(.48+.08*(i%6)));
      const y=.81-.09*Math.abs(2*x-1)-lift*(.04+.103*wrap(i*.37)+.032*Math.sin(x*17+time*.7));
      dot(c,x*w,y*h,unit*(.65+i%3*.46),'#afffe878');
    }
    c.restore();
  }
  function phenomena(){
    c.save();
    if(event?.type==='rain'){
      c.globalAlpha=strength('rain');
      for(let i=0;i<65;i++){
        const age=(time*1.35+i*.618)%1,x=w*((i*.8541)%1),y=h*(.016+(i*.173%1)*.067);
        c.strokeStyle='rgba(216,250,255,'+(.55*(1-age))+')';
        c.beginPath();c.ellipse(x,y,33*age,6*age,0,0,tau);c.stroke();
        if(age<.4)dot(c,x,y+age*18,1.5,'#ceffffac');
      }
    }
    if(event?.type==='glow'||particles.length){
      c.globalCompositeOperation='lighter';
      for(const p of particles){
        const x=p.x*w,y=p.y*h,q=bound(1-(time-p.born)/2.1);
        c.globalAlpha=q;
        halo(c,x,y,12*unit,'#32ebe95c');dot(c,x,y,1.75*q*unit,'#65ffe8');
      }
    }
    c.restore();
  }
  // A gradual change of destination lets each animal keep its swimming gait.
  function instinct(a,goal,dt){
    const small=[0,1,2,5,7,26].includes(a.id)||aquariumFauna.swimmers.includes(a.id);
    a.behaviour=a.target?'feeding':a.shoal||a.schoolSlot!==undefined?'school':null;
    const free=!a.passage&&!a.shoal&&!a.target;
    // Take turns resting in the current lane. Shared refuges at the edges
    // used to fight both the boundary turn and the group's steering.
    const night=mode==='night'&&small&&![7,26,37,38,44,47,50].includes(a.id);
    const underLedge=a.id===50&&mode==='day';
    if(!a.target){
      if(a.id===33)goal=.125+(a.anchor-.13)*.49+.043*Math.sin(time*.23+a.offset);
      if(a.id===35||a.id===39)goal=.69+.057*Math.sin(time*.19+a.offset);
      if(a.id===36){
        const edge=a.origin;
        if(Math.abs(a.x-edge)>.095&&a.dir*(a.x-edge)>0)a.dir*=-1;
        goal=.67+.065*Math.sin(time*.39+a.offset);
      }
      if(a.id===26)goal=a.anchor+.06*Math.sin((a.x*5-time*.31)*sea.dir);
      if(a.id===44)goal=a.anchor+(a.midwater?sea.midwaterDrop:0)+.042*Math.sin(a.x*6+time*.41)+.034*Math.cos(a.schoolSlot*.64+time*.16);
      if(a.id===50)goal=a.anchor+.053*(1-nightLevel())+.026*Math.sin(time*.23+a.offset);
      if(a.id===28)goal=.665+.044*Math.sin(time*.19);
    }
    const pause=Math.sin((time-a.entered)*.17+a.offset);
    const resting=free&&(underLedge?pause>-.4:(night||a.id===0)&&pause>(night?.32:.68));
    a.resting+=(Number(resting)-a.resting)*(1-Math.exp(-dt*.75));
    if(a.resting>.45)a.behaviour=night?'rest':'shelter';
    if(a.id===4&&free){
      const dive=bound((Math.sin((time-a.entered)*.098+a.offset)+.15)*1.24);
      goal+=(.735+.024*Math.cos(time*.61)-goal)*dive;
      if(a.y>.665)a.behaviour='glide';
    }
    if(a.id===4&&free){
      const lead=animals.find(b=>b.id===4&&b.scale>a.scale&&!b.passage&&!b.target);
      if(lead&&Math.abs(a.x-lead.x)<.49&&Math.sin(time*.084)>.06){
        const ahead=(lead.x-a.x)*lead.dir;
        if(ahead>-.09&&a.x>.27&&a.x<.73)a.dir=lead.dir;
        goal+=.76*(lead.y+(lead.y>.49?-.15:.15)-goal);
        a.behaviour='pair';
      }
    }
    if(a.id===3&&a.y<.14)a.behaviour='breathe';
    else if(a.id===3&&free&&Math.abs(current.force)>.24){
      a.behaviour='drift';
      if(a.x>.28&&a.x<.72)a.dir=Math.sign(current.force);
    }
    if(a.id===16&&free){
      const other=animals.find(b=>b!==a&&b.id===16&&!b.shoal&&!b.passage);
      if(other){
        const dist=Math.abs(a.x-other.x);
        goal+=.52*(other.y+(a.scale>other.scale?-.105:.105)-goal);
        if(dist<.39)a.behaviour='family';
        if(a.scale<other.scale&&dist>.17&&a.x>.31&&a.x<.69)a.dir=Math.sign(other.x-a.x);
      }
    }
    if(a.id===16&&!a.target){
      const rise=bound((Math.cos((time-a.entered+a.offset)*.141)-.36)*2);
      goal+=(.09-goal)*rise;
    }
    if(small){
      let avoid=0;
      const alarm=animals.some(b=>isPike(b.id)&&Math.abs(b.x-a.x)*w<unit*290&&Math.abs(b.y-a.y)<.45);
      if(alarm&&free&&shelterSites.length){
        if(a.shelter==null||time>=a.shelterUntil){
          let cost=Infinity;
          for(const [index,site] of shelterSites.entries()){
            const crowd=animals.filter(b=>b!==a&&b.shelter===index&&b.shelterUntil>time).length;
            const score=Math.hypot((site.x-a.x)*w,(site.y-a.y)*h)+crowd*42*unit;
            if(score<cost){a.shelter=index;cost=score}
          }
          const best=shelterSites[a.shelter];
          a.shelterUntil=time+Math.min(24,Math.hypot((best.x-a.x)*w,(best.y-a.y)*h)/(29*unit));
        }
        a.shelterUntil=Math.max(a.shelterUntil,time+3+2*(1+Math.sin(a.offset)));
      }
      for(const b of animals){
        if(!isPike(b.id)&&![4,10,24,25,28,41,42,43,48].includes(b.id))continue;
        const d=Math.hypot((a.x-b.x)*w,(a.y-b.y)*h);
        const near=bound(1-d/(unit*(b.id===10?320:b.id>=28?170:220)));
        if(near>Math.abs(avoid))avoid=near*(a.anchor>b.y?1:-1);
      }
      a.split=(a.split||0)+(avoid-(a.split||0))*(1-Math.exp(-dt*(avoid?2.8:.84)));
      if(Math.abs(a.split)>.22)a.behaviour='part';
      if(a.id!==50)goal+=Math.min(.10,.74-a.anchor)*a.resting;
      goal+=a.split*.21;
      if(free&&a.shelterUntil>time){
        a.behaviour='shelter';
      }else if(free&&a.id===0){
        goal+=.45*(.59+.058*Math.sin(time*.4+a.offset)-goal);
      }
      // Split around the wreck's masts and the standing columns, then
      // return to the group's shared wave after clearing the silhouette.
      if(a.shoal&&[3,4,6].includes(place)){
        const posts=place===3?[.47-240*Math.min(w/810,h/600)/w,.47+150*Math.min(w/810,h/600)/w]:place===4?[.115,.85]:[.18,.76];
        for(const x of posts){
          const near=bound(1-Math.abs(a.x-x)/.235);
          goal+=near*near*(3-2*near)*(a.anchor<a.shoal.lane?-.142:.11);
          if(near>.54)a.behaviour='part';
        }
      }
    }
    return bound(goal,.075,.79);
  }
  function drawDeposits(g,surface){
    // Sediment fills shallow hollows. The rendered outline doubles as the
    // material map; a grain is emitted only inside this same tapered patch.
    const rng=random(827+place);
    for(let i=0;i<6;i++){
      const centre=(i+.35+.35*rng())/6,span=(.035+.035*rng())*w;
      const depth=(15+14*rng())*unit,coarse=(i+place)%3===1;
      const path=new Path2D(),rim=[];
      for(let j=0;j<=12;j++){
        const t=j/12,x=centre*w+(2*t-1)*span,y=aquariumReef.edgeHeight(surface,x);
        const width=Math.sin(t*Math.PI)*depth;
        const top=y+7*unit-width*.27,bottom=y+7*unit+width*.73;
        if(!j)path.moveTo(x,top);else path.lineTo(x,top);
        rim.push([x,bottom]);
      }
      for(const [x,y] of rim.reverse())path.lineTo(x,y);
      path.closePath();
      const tone=coarse?'78,101,103':'102,124,111';
      const tint=g.createLinearGradient(centre*w-span,0,centre*w+span,0);
      tint.addColorStop(0,'rgba('+tone+',0)');tint.addColorStop(.4,'rgba('+tone+',.57)');
      tint.addColorStop(.72,'rgba('+tone+',.48)');tint.addColorStop(1,'rgba('+tone+',0)');
      g.save();g.clip(path);g.fillStyle=tint;g.fill(path);
      for(let k=0;k<(coarse?42:25);k++){
        const x=centre*w+(2*rng()-1)*span,y=aquariumReef.edgeHeight(surface,x)+(4+rng()*17)*unit;
        const size=(coarse?2.7:1.15)*unit;
        polygon(g,coarse?'#8baca06a':'#b0c2ae50',x-size,y,x,y-size*.5,x+size*.7,y,x,y+size*.27);
      }
      g.restore();
      deposits.push({path,coarse});
      if(!coarse)(surface.sandSites??=[]).push(centre);
    }
  }
  function disturbBottom(a,travel,foot=a.base){
    if(travel<=0||grains.length>=100||!deposits.length)return;
    const px=a.x*w,py=foot*h;
    // Paths use logical pixels. isPointInPath takes device coordinates.
    const g=terrain;
    const patch=deposits.find(p=>g.isPointInPath(p.path,px*g.canvas.width/w,py*g.canvas.height/h));
    if(!patch){a.grainTravel=0;return}
    const interval=(patch.coarse?11:5)*unit;
    a.grainTravel=(a.grainTravel||0)+travel;
    if(a.grainTravel<interval)return;
    a.grainTravel%=interval;
    const n=(a.grainCount||0)+1;a.grainCount=n;
    grains.push({x:a.x,y:foot,age:0,life:patch.coarse?.65:2.4,
      vx:(-a.dir*1.6+Math.sin(n*17)*3)*unit,vy:-(patch.coarse?5:12)*unit,
      coarse:patch.coarse,size:(patch.coarse?1.5:.85)*unit});
  }
  function driftGrains(dt){
    for(let i=grains.length-1;i>=0;i--){
      const p=grains[i];p.age+=dt;
      if(p.age>=p.life){grains.splice(i,1);continue}
      const drift=current.force*(p.coarse?5:28)*unit;
      p.x+=(p.vx+drift)*dt/w;p.y+=p.vy*dt/h;
      p.vy+=dt*(p.coarse?21:8)*unit;
    }
  }
  function sandTrails(){
    c.save();
    for(const p of grains){
      c.globalAlpha=.78*(1-p.age/p.life);
      dot(c,p.x*w,p.y*h,p.size,p.coarse?'#9caea6':'#c3c4ac');
    }
    c.restore();
  }
  function steerSchool(a,dt){
    if(a.target||a.passage||a.shoal)return;
    a.vx+=dt*current.force*(a.id===6?64:32)*unit;
    if(a.id===6){
      a.vx+=dt*unit*9*Math.sin(time*.32);
      a.vy+=dt*unit*12*Math.sin(time*.23);
    }
    if(a.scale>1.68||a.id===6)return;
    let vx=0,vy=0,count=0;
    for(const b of animals){
      if(a===b||b.floor)continue;
      const dx=(b.x-a.x)*w,dy=(b.y-a.y)*h,dist=Math.hypot(dx,dy);
      if(isPike(b.id)&&dist<unit*175){
        const escape=bound(1-dist/(unit*175));
        a.vx-=dt*dx*escape*7;
        a.vy+=dt*((dy>0?-1:1)*unit*130-dy*3)*escape;
      }else if(!b.shoal&&!b.passage&&a.id===b.id&&a.dir===b.dir&&dist<unit*300){
        const pull=bound((dist/unit-100)/100);
        vx+=dx*.22*pull+(b.vx-a.vx)*.42;vy+=dy*.16*pull+(b.vy-a.vy)*.36;count++;
      }
    }
    if(count){
      a.vx+=dt*vx/count;a.vy+=dt*vy/count;
    }
  }
  const camera={on:false,x:.5,y:.5,zoom:1,subject:null,logo:false};
  let saver=null,dragView=null,ignoreClick=false,photoUrl=null;
  const stamp=id=>new Date(id).toLocaleDateString(t('de-DE','en-GB'),{year:'numeric',month:'short',day:'numeric'});
  function observation(a){
    const group=a?animals.filter(b=>b.id===a.id&&b.x>=0&&b.x<=1&&b.y>=0&&b.y<=1).length:0;
    return {when:Date.now(),place,mode,group,actions:[a?.behaviour,a?.pearl?'pearl':null,a?.visit!==undefined?'travel':null].filter(Boolean)};
  }
  function sight(id,obs){
    const add=!observed.has(id);
    observed.add(id);
    const rec=records[id]??={first:obs.when,count:0};
    if(add)rec.count++;
    journal.note(rec,obs,add);
    seen.add(id);save();sync();
  }
  const action=(key,title,handler)=>{
    const b=el(key);label(b,title);b.onclick=handler;
  };
  function habitatMenu(){
    page(`<div class="row"><h2>${t('Lebensräume','Habitats')}</h2>${cross}</div>
      <div class="reefs">${habitats.map((a,i)=>'<button aria-pressed="'+(place===i)+'"><canvas></canvas><span>'+habitatName(i)+'</span></button>').join('')}</div>
      <h3>${t('Naturereignis starten','Start a natural event')}</h3>
      <div class="happenings">${eventOptions().map(k=>'<button data-event="'+k+'">'+pick(eventNames[k])+'</button>').join('')}</div>`);
    all('.reefs button').forEach((btn,i)=>{
      const tile=btn.firstChild,g=tile.getContext('2d');
      tile.width=i===12?Math.max(300,Math.round(142*btn.clientWidth/tile.clientHeight)):300;tile.height=142;
      const grad=g.createLinearGradient(0,0,0,142);
      waters[i].forEach((v,n)=>grad.addColorStop(n/4,v));
      g.fillStyle=grad;g.fillRect(0,0,tile.width,142);
      const rng=random(249+i);
      aquariumWorld.scenery(g,g,i,tile.width,142,rng,polygon,dot,halo);
      if(i===7){
        const bank=[0,125,39,119,86,129,148,136,208,126,259,129,300,121];
        aquariumWorld.ventColonies(g,tile.width,142,polygon,bank);
        polygon(g,'#04182a',...bank,tile.width,142,0,142);
      }
      if(i===2){
        const ledge=x=>130+8*Math.sin(x/tile.width*Math.PI);
        deepGarden(g,tile.width,.48,ledge);
        spongeLedges(g,tile.width,.48,ledge);
      }else if(i===0){
        for(let x=0;x<300;x+=38)coral(g,x,150,(11+rng()*19)/unit**.33,0,4,'#ff967c',rng);
      }else if(i===1){
        for(let x=0;x<300;x+=27){
          const y=12+rng()*58;
          polygon(g,'#0e6261',x,142,x+12,y,x+8,142);
          for(let b=0;b<6;b++){
            const t=y+14*b;
            polygon(g,'#228976',x+8,t,x+(b%2?25:-12),t-19,x+12,t+8);
          }
        }
      }
      btn.onclick=()=>change(i);
    });
    refreshEvents();
  }
  function refreshEvents(){
    const panel=el('.happenings');if(!panel)return;
    const options=eventOptions(),busy=animals.some(a=>rare(a.id));
    if(place===0&&!options.includes('parade'))options.push('parade');
    const key=options.join(',')+busy+!!event?.long+animals.some(a=>a.shoal);
    if(panel.dataset.key===key)return;
    panel.dataset.key=key;
    for(const btn of panel.querySelectorAll('button'))if(!options.includes(btn.dataset.event))btn.remove();
    for(const type of options){
      let btn=panel.querySelector('[data-event="'+type+'"]');
      if(!btn){btn=document.createElement('button');btn.dataset.event=type;panel.append(btn)}
      btn.disabled=!!event?.long||!!encounters.names[type]&&busy||(type==='parade'&&animals.some(a=>a.shoal))||(type==='whale'&&busy);
      btn.textContent=pick(eventNames[type])+(btn.disabled?t(' · später',' · later'):'');
      btn.onclick=()=>{
        if(!eventOptions().includes(type)){refreshEvents();return}
        closeSheet();beginEvent(type);
      };
    }
  }
  const tour=aquariumTour({el,all,t,habitats,label:habitatName,reduce});
  function saverPanel(){
    page('<div class="row"><h2>'+t('Bildschirmschoner','Screensaver')+'</h2>'+cross+'</div>'+tour.form(place));
    tour.bind(config=>{
      const session=saver={place,light,config,start:time,pan:config.panView,panStart:time,elapsed:0,
        deadline:config.sleep?Date.now()+config.sleep*60000:0};
      if(config.sun)light=0;
      const full=config.full;
      rest(true);
      if(!config.spots.includes(place))change(tour.next(session,place));
      session.period=tour.duration(session,place);
      sync();schedule();audio.waterOnly(config.only);
      if(full)document.documentElement.requestFullscreen().then(()=>{
        if(saver===session)session.full=true;
        else if(document.fullscreenElement===document.documentElement)document.exitFullscreen().catch(()=>{});
      }).catch(()=>{});
    });
  }
  function stopSaver(){
    const prev=saver;if(!prev)return;
    saver=null;
    if(prev.full&&document.fullscreenElement===document.documentElement)document.exitFullscreen().catch(()=>{});
    light=prev.light;dusk=null;
    canvas.style.opacity='';dialog.classList.remove('sleeping');audio.dim(1);audio.waterOnly(false);
    resetView();rest(false);
    if(place!==prev.place){place=prev.place;spawn()}
    fit();sync();schedule();
  }
  document.addEventListener('fullscreenchange',()=>{
    if(saver?.full&&document.fullscreenElement!==document.documentElement)stopSaver();
  });
  function resetView(){
    camera.zoom=1;camera.x=camera.y=.5;camera.subject=null;dragView=null;ignoreClick=false;
  }
  function viewport(){
    const r=.5/camera.zoom;
    camera.x=bound(camera.x,r,1-r);camera.y=bound(camera.y,r,1-r);
  }
  function updateView(dt,elapsed=dt){
    if(saver){
      saver.elapsed=(saver.elapsed||0)+elapsed;
      let alpha=1;
      if(saver.deadline){
        const left=(saver.deadline-Date.now())/1000;
        audio.dim(bound(left/30));alpha=bound(left/15);
        if(left<=0){
          saver.asleep=true;canvas.style.opacity=0;dialog.classList.add('sleeping');schedule();return;
        }
      }
      if(viewing){
        const position=atTime((Date.now()-epoch)/1000);
        if(place!==position.place)change(position.place);
        saver.elapsed=position.age;
        saver.period=position.duration;
        if(saver.period&&!reduce.matches){
          alpha=bound(Math.min(position.age,saver.period-position.age)/1.55);
        }
      }else if(saver.period){
        const fade=reduce.matches?0:1.55;
        const busy=event||station.active()||animals.some(a=>a.visit!==undefined||a.shoal);
        const hold=busy&&!saver.fade&&saver.elapsed<saver.period+tourGrace-fade;
        if(!hold&&saver.elapsed>=saver.period-fade){
          saver.fade=(saver.fade||0)+elapsed;
          if(saver.fade>=fade){
            saver.elapsed=0;saver.fade=0;saver.start=time;
            change(tour.next(saver,place));
            saver.period=tour.duration(saver,place);
          }
          if(fade)alpha*=1-bound(saver.fade/fade);
        }
        if(fade)alpha*=bound(saver.elapsed/fade);
      }
      canvas.style.opacity=alpha;
      if(saver.pan){
        // Continue the camera path when the habitat timer rolls over.
        const age=time-saver.panStart;
        camera.zoom=1.095+.075*Math.sin(age*.067);
        camera.x=.5+.09*Math.sin(age*.053);
        camera.y=.5+.05*Math.sin(age*.083);
      }
    }else if(camera.on&&camera.subject){
      const a=camera.subject;
      if(!animals.includes(a)){camera.subject=null;syncCamera();return}
      if(camera.waiting){
        if(a.x<0||a.x>1)return;
        camera.waiting=false;
      }
      const q=1-Math.exp(-dt*5);
      camera.x+=(a.x-camera.x)*q;camera.y+=(a.y-camera.y)*q;
    }
    viewport();
  }
  function enterCamera(a=null){
    closeSheet();resetView();camera.on=true;
    mouse=focusAnimal=null;seek=-1;
    dialog.classList.add('shooting');canvas.focus({preventScroll:true});
    el('.stamp').checked=camera.logo;frameUI();
    if(a)follow(a);
    syncCamera();paint();
  }
  function leaveCamera(){
    finish(job);
    closeSheet();camera.on=false;dialog.classList.remove('shooting','quiet');
    quiet=false;canvas.style.cursor='';resetView();sync();paint();
    canvas.focus({preventScroll:true});
  }
  function follow(a){
    camera.subject=a;
    camera.waiting=(!!a?.passage||a?.schoolSlot!==undefined)&&(a.x<0||a.x>1);
    if(a&&!camera.waiting){
      camera.zoom=Math.max(camera.zoom,1.65);camera.x=a.x;camera.y=a.y;
    }
    viewport();syncCamera();paint();
  }
  function syncCamera(){
    el('.zoom').value=camera.zoom;
    el('.factor').textContent=camera.zoom.toFixed(1)+'×';
    el('.tracking').textContent=camera.subject?(journal.name(camera.subject.uid)||pick(names[camera.subject.id]))+'  ×':t('Tier antippen zum Verfolgen','Tap an animal to follow');
    el('.tracking').disabled=!camera.subject;
  }
  function setZoom(v){
    camera.zoom=bound(v,1,3.5);
    if(camera.subject&&!camera.waiting){camera.x=camera.subject.x;camera.y=camera.subject.y}
    viewport();syncCamera();paint();
  }
  function bindCamera(){
    action('.lens',t('Fotomodus (F)','Photo mode (F)'),()=>enterCamera());
    action('.relax',t('Bildschirmschoner','Screensaver'),saverPanel);
    action('.settings',t('Kameraeinstellungen','Camera settings'),photoSettings);
    action('.quitPhoto',t('Kamera schließen','Close camera'),leaveCamera);
    action('.snap',t('Fotografieren (Leertaste)','Take photo (Space)'),capture);
    action('.tracking',t('Verfolgung beenden','Stop following'),()=>follow(null));
    action('.clean',t('Bedienung ausblenden (H)','Hide controls (H)'),()=>rest(true));
    el('.zoom').oninput=e=>setZoom(+e.target.value);
    el('.stamp').onchange=e=>{camera.logo=e.target.checked;paint()};
    canvas.onwheel=e=>{
      if(!camera.on||!el('.sheet').hidden)return;
      e.preventDefault();setZoom(camera.zoom-e.deltaY*.0019);
    };
    canvas.onpointerdown=e=>{
      if(e.button!==0||!camera.on||quiet||!el('.sheet').hidden)return;
      canvas.setPointerCapture(e.pointerId);
      ignoreClick=false;dragView={x:e.clientX,y:e.clientY,u:camera.x,v:camera.y};
    };
    canvas.onlostpointercapture=()=>dragView=null;
  }
  function panView(e){
    if(!dragView)return;
    const dx=e.clientX-dragView.x,dy=e.clientY-dragView.y;
    if(Math.hypot(dx,dy)<5)return;
    ignoreClick=true;camera.subject=null;
    camera.x=dragView.u-dx/(w*camera.zoom);camera.y=dragView.v-dy/(h*camera.zoom);
    viewport();syncCamera();paint();
  }
  function watermark(g,width,height){
    const size=Math.max(11,Math.min(width,height)*.031);
    const name='BarracudaBits';
    g.save();
    g.font='600 '+size+'px Chakra,sans-serif';
    g.textAlign='left';g.textBaseline='alphabetic';
    g.translate(width-size-g.measureText(name).width,height-size*1.15);
    g.globalAlpha=.84;g.fillStyle='white';
    g.fillText(name,0,0);
    g.translate(-size*1.56,-size*.36);g.scale(size*.285,size*.285);
    for(const [x,y,col] of marineTiles)polygon(g,col,x-1,y,x,y-1,x+1,y,x,y+1);
    g.restore();
  }
  const photoPrefs={grid:false,aspect:0,delay:0,kind:'single'};
  let job=null;
  function framing(){
    const ratio=photoPrefs.aspect||w/h;
    const width=Math.min(w,h*ratio),height=Math.min(h,w/ratio);
    const x=(w-width)/2,y=(h-height)/2,a=camera.subject;
    if(!a||camera.waiting)return {x,y,width,height};
    // Keep the crop centred until the camera reaches an edge. Then let
    // the frame follow the animal inside the remaining visible water.
    const shift=(d,size,room)=>Math.sign(d)*bound(Math.abs(d)-size*.26,0,room);
    return {x:x+shift((a.x-camera.x)*w*camera.zoom,width,x),
      y:y+shift((a.y-camera.y)*h*camera.zoom,height,y),width,height};
  }
  function frameUI(){
    const box=el('.frame'),r=framing();
    box.classList.toggle('thirds',photoPrefs.grid);
    box.classList.toggle('crop',!!photoPrefs.aspect);
    Object.assign(box.style,{left:'50%',top:'50%',width:r.width+'px',height:r.height+'px'});
    const kind=photoPrefs.kind;
    el('.snap').dataset.kind=kind;
    label(el('.snap'),kind==='video'?t('Video starten oder stoppen','Start or stop video'):kind==='burst'?t('Drei Fotos aufnehmen','Take three photos'):t('Fotografieren','Take photo'));
  }
  function photoSettings(){
    if(job)return;
    const choices=(key,values)=>'<select class="'+key+'">'+values.map(([k,v])=>'<option value="'+k+'" '+(photoPrefs[key]===k?'selected':'')+'>'+v+'</option>').join('')+'</select>';
    const kinds=[['single',t('Einzelbild','Single')],['burst',t('Serie · 3 Bilder','Burst · 3 shots')]];
    if(window.MediaRecorder&&canvas.captureStream)kinds.push(['video','Video · 15 s']);
    page(`<div class="row"><h2>${t('Kamera','Camera')}</h2>${cross}</div><div class="setup shootingOptions">
      <label>${t('Modus','Mode')}${choices('kind',kinds)}</label>
      <label>${t('Format','Format')}${choices('aspect',[[0,t('Ganzes Bild','Full frame')],[1,'1 ∶ 1'],[16/9,'16 ∶ 9'],[4/3,'4 ∶ 3'],[9/16,'9 ∶ 16']])}</label>
      <label>${t('Selbstauslöser','Timer')}${choices('delay',[[0,t('Aus','Off')],[3,'3 s'],[10,'10 s']])}</label>
      <label><input type="checkbox" class="gridToggle" ${photoPrefs.grid?'checked':''}>${t('Drittelraster','Rule of thirds')}</label>
      <p>${t('Tippe im Sucher ins freie Wasser, um Tiere anzulocken. Tippe auf ein Tier, um ihm zu folgen.','Tap open water in the viewfinder to attract animals. Tap an animal to follow it.')}</p>
      <button class="begin">${t('Übernehmen','Apply')}</button></div>`);
    el('.begin').onclick=()=>{
      photoPrefs.kind=el('.kind').value;photoPrefs.aspect=+el('.aspect').value;
      photoPrefs.delay=+el('.delay').value;photoPrefs.grid=el('.gridToggle').checked;
      closeSheet();frameUI();paint();
    };
  }
  function copyFrame(source,dest){
    const r=framing(),sx=source.width/w,sy=source.height/h;
    dest.getContext('2d').drawImage(source,r.x*sx,r.y*sy,r.width*sx,r.height*sy,0,0,dest.width,dest.height);
  }
  async function snapshot(){
    const original={canvas,c,scene,terrain,front,sky,ground,grass,polyps,floorSites,shelterSites,deposits,meadow,flowSites};
    const output=document.createElement('canvas'),ratio=3200/Math.max(w,h);
    output.width=Math.round(w*ratio);output.height=Math.round(h*ratio);
    try{
      canvas=output;c=output.getContext('2d');c.scale(ratio,ratio);
      backdrop();paint();
    }finally{
      ({canvas,c,scene,terrain,front,sky,ground,grass,polyps,floorSites,shelterSites,deposits,meadow,flowSites}=original);
    }
    const a=camera.subject,r=framing();
    const id=a&&Math.abs((a.x-camera.x)*camera.zoom*w+w/2-r.x-r.width/2)<r.width/2&&
      Math.abs((a.y-camera.y)*camera.zoom*h+h/2-r.y-r.height/2)<r.height/2?a.id:null;
    const obs=observation(a);
    const photo=photoPrefs.aspect?document.createElement('canvas'):output;
    if(photo!==output){
      photo.width=Math.round(r.width*ratio);photo.height=Math.round(r.height*ratio);
      copyFrame(output,photo);
    }
    const thumb=document.createElement('canvas');
    const scale=1200/Math.max(photo.width,photo.height);
    thumb.width=Math.round(photo.width*scale);thumb.height=Math.round(photo.height*scale);
    thumb.getContext('2d').drawImage(photo,0,0,thumb.width,thumb.height);
    const blob=await new Promise(resolve=>photo.toBlob(resolve,'image/png'));
    if(!blob)throw Error('PNG');
    return {id,obs,blob,thumb,width:photo.width,height:photo.height};
  }
  function review(frames){
    page(`<div class="row"><h2>${t('Aufnahme','Photograph')}</h2>${cross}</div>
      <div class="proofArea"></div><div class="sequence" ${frames.length===1?'hidden':''}></div>
      <div class="metadata"></div><a class="download">${t('PNG herunterladen','Download PNG')}</a>
      <button class="keep"></button><div class="saveStatus" role="status"></div>`);
    const show=i=>{
      freePhoto();
      const f=frames[i],{id,blob,thumb,obs}=f;
      el('.proofArea').replaceChildren(thumb);thumb.className='proof';
      all('.sequence button').forEach((btn,j)=>btn.ariaPressed=String(i===j));
      el('.metadata').textContent=habitatName(obs.place)+' · '+f.width+' × '+f.height;
      photoUrl=URL.createObjectURL(blob);
      el('.download').href=photoUrl;el('.download').download='BarracudaBits-'+obs.when+'.png';
      const keep=el('.keep'),status=el('.saveStatus');status.textContent='';
      const saved=()=>id===null?t('In der Galerie gespeichert','Saved to gallery'):t('Im Artenbuch gespeichert','Saved to field guide');
      keep.disabled=!!f.saved;
      keep.textContent=f.saved?saved():id===null?t('In Galerie speichern','Save to gallery'):t('Ins Artenbuch','Save to guide')+' · '+pick(names[id]);
      keep.onclick=async()=>{
        keep.disabled=f.saved=true;
        try{
          await journal.add(id,thumb.toDataURL('image/jpeg',.91),obs);
          if(id!==null)sight(id,obs);
          if(thumb.isConnected)keep.textContent=saved();
        }catch{
          f.saved=false;
          if(thumb.isConnected){keep.disabled=false;status.textContent=t('Lokaler Speicher nicht verfügbar. Bitte PNG herunterladen.','Local storage unavailable. Download the PNG instead.')}
        }
      };
    };
    frames.forEach((f,i)=>{
      const b=document.createElement('button');b.textContent=(i+1)+' / '+frames.length;
      b.onclick=()=>show(i);el('.sequence').append(b);
    });
    show(0);
  }
  function recordClip(task){
    const r=framing(),out=document.createElement('canvas'),factor=Math.min(1280/Math.max(r.width,r.height),canvas.width/w);
    out.width=Math.round(r.width*factor/2)*2;out.height=Math.round(r.height*factor/2)*2;
    const stream=out.captureStream(30);
    const sound=audio.tapStream();
    task.cleanup=()=>{
      clearInterval(task.clock);
      if(task.rec?.state==='recording')task.rec.stop();
      sound?.release();stream.getTracks().forEach(track=>track.stop());
    };
    if(sound)stream.addTrack(sound.track);
    const type=['video/webm;codecs=vp8,opus','video/webm','video/mp4'].find(v=>MediaRecorder.isTypeSupported(v));
    const rec=task.rec=new MediaRecorder(stream,type?{mimeType:type,videoBitsPerSecond:3400000}:undefined);
    const chunks=[];
    rec.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};
    rec.onerror=()=>finish(task,()=>failure());
    rec.onstop=()=>finish(task,()=>{
      if(!chunks.length)return failure();
      const ext=rec.mimeType.includes('mp4')?'mp4':'webm';
      page(`<div class="row"><h2>Video</h2>${cross}</div><video controls playsinline class="proof"></video><a class="download">${t('Video herunterladen','Download video')}</a>`);
      photoUrl=URL.createObjectURL(new Blob(chunks,{type:rec.mimeType}));
      el('video').src=el('.download').href=photoUrl;
      el('.download').download='Aquarium-'+Date.now()+'.'+ext;
    });
    task.output=out;copyFrame(canvas,out);rec.start();
    const start=performance.now();
    const progress=()=>{
      const seconds=Math.floor((performance.now()-start)/1000);
      if(seconds>=15){if(rec.state==='recording')rec.stop();return}
      el('.progress').textContent='● '+seconds+' / 15 s';
    };
    task.clock=setInterval(progress,200);progress();
  }
  function finish(task,next){
    if(task!==job||!task)return;
    job=null;task.cleanup?.();
    el('.progress').textContent='';el('.settings').disabled=false;
    el('.snap').classList.remove('running');el('.stamp').disabled=false;
    if(next){
      if(quiet)rest(false);
      next();
    }
  }
  function failure(){
    page('<div class="row"><h2>'+t('Aufnahme fehlgeschlagen','Capture failed')+'</h2>'+cross+'</div><p>'+t('Bitte versuche es im Einzelbildmodus.','Try taking a single photo.')+'</p>');
  }
  async function capture(){
    if(!camera.on||!el('.sheet').hidden)return;
    if(job){if(job.rec?.state==='recording')job.rec.stop();return}
    const task=job={};
    const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
    if(quiet)rest(false);
    el('.stamp').disabled=el('.settings').disabled=true;
    el('.snap').classList.add('running');
    try{
      for(let n=photoPrefs.delay;n>0;n--){
        el('.progress').textContent=String(n);
        await wait(1000);if(task!==job)return;
      }
      if(photoPrefs.kind==='video'){recordClip(task);return}
      const count=photoPrefs.kind==='burst'?3:1,frames=[];
      for(let i=0;i<count;i++){
        if(count>1)el('.progress').textContent=(i+1)+' / '+count;
        audio.sound('tap');frames.push(await snapshot());
        if(task!==job)return;
        if(i+1<count){await wait(660);if(task!==job)return}
      }
      finish(task,()=>review(frames));
    }catch{finish(task,failure)}
  }
  function freePhoto(){
    if(photoUrl)URL.revokeObjectURL(photoUrl);
    photoUrl=null;
  }
  function create(id,x,y,scale,dir,i){
    return {id,x,y,scale,dir,vx:dir*14,vy:0,yaw:dir===1 ? .13 : Math.PI-.13,phase:i*2.35,violet:i%2===1,
      depth:.42*Math.sin(i*3.71),drive:.22,bend:0,offset:i*2.13,
      anchor:y,angle:0,next:0,target:null,entered:time,resting:0};
  }
  // The main school changes species offscreen. Two loose groups of flying
  // fish also cruise through the middle while the water is quiet.
  let sea=null;
  function openSea(){
    const school=Math.random()<.54?26:44;
    sea={school,start:time,dir:Math.random()<.5?1:-1,change:time+86+Math.random()*26,
      silver:school===26?1:0,midwaterDrop:.34,phase:Math.random()*tau};
    arrivalAt=time+(9+Math.random()*10)/guestRate;
    shoalAt=Infinity;
    const residents=Array.from({length:Math.round(12*density)},(_,i)=>oceanFish(i,true));
    for(let i=0;i<Math.round(5*density);i++)residents.push(oceanFish(i,true,true));
    return residents;
  }
  function oceanFish(slot,initial,midwater=false){
    const id=midwater?44:sea.school,dir=sea.dir;
    const [,x,y,size]=layouts[10][slot%12+(id===44?12:0)];
    const laneX=midwater?.16+.56*(slot%2)+.052*Math.floor(slot/2):x+(slot>=12?.065:0);
    const laneY=midwater?y+.055*(slot%2):y+(slot>=12?.07:0);
    const p=initial?laneX+(Math.random()-.5)*.032:-.11;
    const a=create(id,dir>0?p:1-p,laneY,size,dir,midwater?24+slot:slot);
    a.schoolX=laneX;a.midwater=midwater;
    if(midwater){
      a.y+=sea.midwaterDrop;
      encounters.identify(a,'midwater-10-44-'+slot);
    }else{
      // Preserve names and photos associated with the original school.
      const index=id===44?slot+7:slot<7?slot:slot+20;
      encounters.identify(a,'resident-10-'+index+(id===44?'-44':''));
    }
    a.schoolSlot=slot;a.phase+=sea.phase;a.vx=dir*(w||innerWidth)*.049;
    return a;
  }
  function seaCycle(dt){
    if(!event?.long&&time>=sea.change&&!animals.some(a=>rare(a.id))){
      sea.school=sea.school===26?44:26;
      sea.change=time+105+Math.random()*32;
      arrivalAt=time+(32+Math.random()*6)/guestRate;
    }
    const visitorNear=animals.some(a=>a.visit!==undefined&&time>=a.visit-4&&time<=a.visit+a.lifetime);
    const drop=visitorNear?.045:.34;
    sea.midwaterDrop+=(drop-sea.midwaterDrop)*(1-Math.exp(-dt*.24));
    const silver=animals.filter(a=>a.id===26&&a.schoolSlot!==undefined).length/Math.round(12*density);
    sea.silver+=(silver-sea.silver)*(1-Math.exp(-dt*.48));
    for(let i=0;i<animals.length;i++){
      const a=animals[i];
      if(a.schoolSlot===undefined)continue;
      if((sea.dir>0?a.x-1:-a.x)<.11)continue;
      if(camera.subject===a){camera.subject=null;syncCamera()}
      animals[i]=oceanFish(a.schoolSlot,false,a.midwater);
    }
  }
  function cruise(a,dt){
    const group=Math.floor(a.schoolSlot/4);
    const pace=.049+.002*Math.sin(sea.phase+time*.34+group)+.002*current.force*sea.dir;
    a.dir=sea.dir;
    // Keep the fish together after a brief detour for food.
    const desired=wrap((a.schoolX+.11)/1.22+(time-sea.start)*.049/1.22)*1.22-.11;
    const position=a.dir>0?a.x:1-a.x;
    const delta=desired-position;
    const correction=delta-1.22*Math.round(delta/1.22);
    const velocity=w*a.dir*(pace+bound(correction*.26,-.026,.026));
    const prev=a.cruising??a.vx;
    a.vx=a.cruising=prev+(velocity-prev)*(1-Math.exp(-dt*3));
    a.x+=a.vx*dt/w;
  }
  function spawn(){
    grains=[];
    observed.clear();seekAnimal=null;resetWeather();station.reset(time);
    shoalAt=time+3+Math.random()*5;lastShoal=-1;
    // Mirror whole schools and jitter their lanes without crowding the edge.
    const flip=Math.random()<.5;
    const course=new Map();
    sea=null;
    animals=place===10?openSea():layouts[place].map(([id,x,y,size,dir],i)=>{
      if(!course.has(id))course.set(id,Math.random()<.36?-1:1);
      const px=bound((flip&&id!==0?1-x:x)+(Math.random()-.5)*.064,.135,.865);
      const py=bound(y+(Math.random()-.5)*.072,.16,.76);
      const a=create(id,px,py,size,dir*(flip?-1:1)*course.get(id),i);
      // Preserve existing names only where the original species still lives.
      const legacy=id<27&&(place!==4||id!==5)&&(place!==8||id!==6)&&(place!==5||i<2);
      encounters.identify(a,'resident-'+place+'-'+i+(legacy?'':'-'+id));
      // Keep the four reef species' identifying colours and markings intact.
      if(place===12&&id!==3){a.tint=0;a.band=0}
      a.anchor=y;
      if(id===36){a.origin=(flip?1-x:x);a.anchor=a.origin<.5?.71:.64}
      a.phase+=Math.random()*tau;
      return a;
    });
    for(const a of animals){
      if(a.id===3)a.breathStart=time+9+a.offset*.35;
      if(a.id===0)a.reef=.27;
      if(a.id===6)a.origin=a.x;
    }
    for(const [id,x] of aquariumReef.ledges[place]||[]){
      const a=create(id,x,.82,id===22?.93:1.04,x>.5?-1:1,animals.length);
      encounters.identify(a,'floor-'+place+'-'+animals.length);
      Object.assign(a,{floor:true,origin:x,base:a.y,depth:.69,hide:0});
      if(id===20){
        a.crabBearing=Math.PI*.5+(Math.random()-.5)*1.12;
        a.yaw=a.crabBearing;
      }
      animals.push(a);
    }
    mouse=focusAnimal=null;pellets=[];crumbs=[];lastMeal=-2;
  }
  // A small local feeding spot doubles as a place to watch or photograph fish.
  function interested(a){
    return !a.floor&&a.visit===undefined&&!a.migrant&&!a.passage&&!a.shoal&&a.id!==6&&a.id!==4&&
      (a.id!==3||a.y>.20)&&a.next<=time&&!a.target;
  }
  function feedNearby(){
    // Prefer open water ahead of a visible group, away from the controls.
    let best=-Infinity,spot;
    const group=animals.filter(interested);
    for(const a of group){
      const x=bound(a.x+a.dir*Math.min(.16,112*unit/w),.22,.78);
      const y=bound(a.y-.06,.20,.63);
      let score=0;
      for(const b of group)score+=bound(1-Math.hypot((b.x-x)*w,(b.y-y)*h)/(335*unit));
      if(score>best){best=score;spot={x,y}}
    }
    feed(spot?.x??.5,spot?.y??.35);
  }
  function scatter(x,y,n){
    for(let i=0;i<n;i++){
      const angle=Math.random()*tau,s=unit*(8+Math.random()*22);
      crumbs.push({x,y,vx:s*Math.cos(angle),vy:s*Math.sin(angle),start:time});
    }
  }
  function feed(x,y){
    if(quiet||time-lastMeal<.85||pellets.length>12)return;
    lastMeal=time;
    const px=bound(x,.09,.91),py=bound(y,.14,.71);
    const patch={remaining:3};
    audio.sound('feed',px);scatter(px,py,12);
    for(let i=0;i<6;i++){
      const phase=tau*(i+Math.random()*.38)/6;
      pellets.push({x:px,y:py,phase,age:0,patch,drift:Math.cos(phase)*Math.min(.105,98*unit/w),
        sink:(.013+Math.random()*.011),size:2.9+Math.random()*1.7});
    }
    el('.hintline').style.opacity=0;
  }
  function feeding(dt){
    for(const p of pellets){
      p.age+=dt;
      const spread=Math.exp(-p.age*1.35)*1.35;
      p.x+=dt*(p.drift*spread+.006*Math.sin(p.phase+p.age*1.4)+.78*current.velocity);
      p.y+=dt*(p.sink+.039*spread*Math.sin(p.phase));
    }
    pellets=pellets.filter(p=>p.x>.02&&p.x<.98&&p.y<.85&&p.age<10);
    for(const p of crumbs){
      const drag=Math.exp((p.start-time)*2.1);
      p.x+=dt*(p.vx*drag/w+current.velocity*.8);
      p.y+=dt*(p.vy*drag+6*unit)/h;
    }
    crumbs=crumbs.filter(p=>time-p.start<1.6);
    const taken=new Set();
    for(const a of animals){
      if(!a.target)continue;
      if(!pellets.includes(a.target)||a.target.age>9||Math.abs(a.x-a.target.x)*w>450*unit)a.target=null;
      else taken.add(a.target);
    }
    if(!pellets.length||taken.size>=3)return;
    // Keep each choice until the bite, so neighbouring fish never swap targets mid-turn.
    const options=[];
    for(const a of animals){
      if(!interested(a))continue;
      const large=a.id===3||a.id===16;
      for(const p of pellets){
        if(taken.has(p)||!p.patch.remaining||p.age<.35||p.age>7.5)continue;
        const dx=(p.x-a.x)*w,dy=(p.y-a.y)*h;
        const d=Math.hypot(dx,dy*(large?1.55:1.12))/unit;
        if(d>(large?220:350)||d<Math.max(22,radiusOf(a.id)*a.scale*.58))continue;
        options.push({a,p,cost:d+(dx*a.dir<0?55:0)});
      }
    }
    options.sort((a,b)=>a.cost-b.cost);
    for(const {a,p} of options){
      if(a.target||taken.has(p)||!p.patch.remaining)continue;
      a.target=p;p.patch.remaining--;taken.add(p);
      if(taken.size>=3)break;
    }
  }
  function snack(a,p){
    pellets.splice(pellets.indexOf(p),1);
    a.target=null;a.next=time+3.6;
    audio.sound('bite',p.x,a.scale);scatter(p.x,p.y,7);
  }
  function drawFood(){
    if(!pellets.length&&!crumbs.length)return;
    c.save();
    for(const p of crumbs){
      c.globalAlpha=.78*bound(1-(time-p.start)/1.6);
      dot(c,p.x*w,p.y*h,1.35*unit,'#ffe9b2');
    }
    for(const p of pellets){
      const x=w*p.x,y=h*p.y,r=p.size*unit;
      c.globalAlpha=bound((10-p.age)/2)*bound((.85-p.y)*17)*bound(Math.min(p.x-.02,.98-p.x)*24);
      c.save();c.translate(x,y);c.rotate(p.phase+.7*Math.sin(p.phase+p.age*2));
      polygon(c,place===5?'#ff9b83':'#eea34f',-r,0,-r*.55,-r*.64,r*.68,-r*.57,r,0,r*.26,r*.8,-r*.76,r*.56);
      polygon(c,'#ffe5aa',-r,0,-r*.55,-r*.64,r*.68,-r*.57,0,r*.22);
      c.restore();
    }
    c.restore();
  }
  // A turtle cruises, rises, breathes and glides down. Deeper starts
  // lengthen the journey instead of increasing the swimming speed.
  function turtleDepth(a,cycle){
    const surface=.095;
    const travel=Math.max(9,(a.anchor-surface)*1.5/.033);
    const elapsed=Math.max(0,time-a.breathStart);
    const dive=travel*1.12;
    const phase=elapsed%(travel+3+dive+19);
    const u=bound(Math.min(phase/travel,1-(phase-travel-3)/dive));
    const rise=u*u*(3-2*u);
    const cruise=a.anchor+.028*Math.sin(cycle*.61);
    return cruise+(surface-cruise)*rise;
  }
  // A passing shoal is independent of the resident population and rare visits.
  let shoalAt=0,lastShoal=-1;
  function shoalRadius(id,scale){
    return (id===16?75:52)*scale*unit;
  }
  function startShoal(large=false){
    if(!roomFor(shoalWindow()))return;
    // Only the chromis form passing schools in Christmas Cove.
    const speciesHere=place===12?[52]:[...new Set(layouts[place].map(([id])=>id).filter(id=>[1,2,5,7,16,26].includes(id)||aquariumFauna.swimmers.includes(id)))];
    if(!speciesHere.length)return;
    const pool=speciesHere.length>1?speciesHere.filter(id=>id!==lastShoal):speciesHere;
    const id=pool[Math.floor(Math.random()*pool.length)],beluga=id===16;
    lastShoal=id;
    const capacity=Math.round(density*bound(Math.floor(w/unit/130),4,8));
    const count=large?capacity+4:beluga?1+Math.floor(Math.random()*2):3+Math.floor(Math.random()*(capacity-2));
    const dir=Math.random()<.5?1:-1;
    audio.passing(dir,beluga,count);
    const shoal={pace:1/((beluga?24:14)+Math.random()*7),wave:Math.random()*tau};
    // Prefer open water on the side the group is entering from.
    let lane=.44,best=Infinity;
    for(const y of [.26,.44,.61]){
      let cost=Math.random()*.75;
      for(const b of animals){
        const dx=dir>0?b.x:1-b.x;
        if(dx>=0&&dx<.66)cost+=b.scale*bound(1-Math.abs(b.y-y)/.2);
      }
      if(cost<best){best=cost;lane=y}
    }
    if(id===44||id===33)lane=.165;
    if(id===40)lane=.54;
    if(id===52)lane=Math.min(lane,.46);
    shoal.lane=lane;
    const spacing=Math.min(.09,48*unit/h);
    const pearl=place!==12&&!beluga&&Math.random()<.045;
    for(let i=0;i<count;i++){
      const rank=Math.ceil(i/2),row=i===0?0:i%2?1:-1;
      const scale=beluga?1.52+Math.random()*.38:.73+Math.random()*.35;
      const lag=beluga?162*i:rank*62+(i%2)*18+Math.random()*18;
      const x=-(shoalRadius(id,scale)+lag*unit)/w;
      const y=lane+spacing*(row*(.8+Math.random()*.5)+.28*Math.sin(rank*1.6));
      const a=create(id,dir>0?x:1-x,y,scale,dir,40+i+shoal.wave);
      a.shoal=shoal;a.vx=dir*shoal.pace*w;
      if(large)a.find='train';
      if(pearl&&i===1){a.pearl=true;a.find='pearl'}
      animals.push(a);
    }
  }
  function updateShoal(){
    if(time>=shoalAt){
      // Give a jelly migration room to pass before adding another group.
      if(event?.type==='jellies'){shoalAt=event.start+event.duration+3;return}
      startShoal();shoalAt=Infinity;
    }
    if(shoalAt!==Infinity)return;
    let active=false;
    for(let i=animals.length-1;i>=0;i--){
      const a=animals[i];
      if(!a.shoal)continue;
      const beyond=(a.dir>0?a.x-1:-a.x)*w;
      if(beyond>shoalRadius(a.id,a.scale))animals.splice(i,1);
      else active=true;
    }
    if(!active)shoalAt=time+(6+Math.random()*16)/density;
  }
  // Reserve a passage before a swimmer reaches the edge. Other residents
  // can take a wide turn in open water while the passage is occupied.
  function planPassages(){
    let free=layouts[place].length-Math.max(3,Math.ceil(layouts[place].length*.55));
    for(const a of animals)if(a.passage)free--;
    for(const a of animals){
      if(a.post?.holding||station.owns(a)||(place===3&&a.id===30&&(a.underCover||Math.abs(a.leeFlow)>.09)))continue;
      if(a.floor||a.visit!==undefined||a.migrant||a.shoal||a.id===6||a.id===0||a.id===36||a.shelterUntil>time||a.passage||a.resting>.2||a.next>time)continue;
      const side=a.x<.5?-1:1;
      const gap=side<0?a.x:1-a.x;
      if(gap>.285+.055*Math.sin(a.offset+time*.17)||a.dir!==side||a.target)continue;
      if(free>0){
        a.passage=side;
        free--;
      }else a.dir=-side;
    }
  }
  function swimAcross(a,dt,speed){
    const dir=a.passage;
    const progress=dir>0?a.x:1-a.x;
    const returning=progress<.5;
    // Ease out of schooling near the edge, so neighbours and currents
    // cannot pull a half-visible animal back into the frame.
    const pace=speed*(1.12+.14*Math.sin(a.phase*.45)+dir*.16*current.force);
    a.dir=dir;
    a.vx+=(dir*pace-a.vx)*(1-Math.exp(-dt*3));
    a.vx=dir*Math.max(pace*.72,dir*a.vx);
    a.x+=a.vx*dt/w;
    if(returning){
      if((dir>0?a.x:1-a.x)>.19)a.passage=0;
      return;
    }
    // Leave room for the full tail, moving fins and bioluminescent glow.
    const extent=a.id===4?71:a.id===8?62:radiusOf(a.id)+6;
    const pad=(extent*unit*a.scale*1.2+5)/w;
    if((dir>0?a.x:1-a.x)<=1+pad)return;
    if(camera.subject===a&&!camera.waiting){camera.subject=null;syncCamera()}
    a.x=dir>0?-pad:1+pad;
  }
  // Alternate a short relocation with station keeping. Each animal owns its
  // clock; photo frames do not advance it and feeding can interrupt either phase.
  function pipefishPost(a){
    if(a.target||a.passage||a.shoal||a.next>time){a.post=null;return null}
    const rng=a.postRandom??=random(Math.round(1009*a.offset+4111*a.phase+97*a.id));
    if(!a.post){
      a.post={x:a.x,y:a.y,holding:true,until:time+2+rng()*3};
    }
    const p=a.post,dist=Math.hypot((p.x-a.x)*w,(p.y-a.y)*h);
    if(!p.holding&&(dist<5*unit||time>=p.until)){
      p.x=a.x;p.y=a.y;p.holding=true;
      p.until=time+3+rng()*5;
    }else if(p.holding&&time>=p.until){
      const dir=a.x<.22?1:a.x>.78?-1:a.dir;
      const x=bound(a.x+dir*(48+rng()*54)*unit/w,.13,.87);
      const y=bound(a.y+(rng()-.5)*.09,a.anchor-.12,a.anchor+.12);
      p.x=x;p.y=y;
      if(meadow){
        let cost=Infinity;
        for(const patch of meadow.middle){
          const leaf=patch.leaves[Math.floor(patch.leaves.length/2)];
          const px=leaf.x/w,py=(leaf.y-.72*leaf.height)/h;
          if(px<.13||px>.87||py>.80||Math.abs(px-a.x)*w<16*unit)continue;
          const score=Math.abs(px-x)*w+.5*Math.abs(py-y)*h;
          if(score<cost){cost=score;p.x=px;p.y=py}
        }
      }
      p.holding=false;p.until=time+5+Math.hypot((p.x-a.x)*w,(p.y-a.y)*h)/(10*unit);
      if(Math.abs(p.x-a.x)*w>6*unit)a.dir=Math.sign(p.x-a.x);
    }
    return p;
  }
  function walkFloor(a,dt){
    if(a.id===22)aquariumReef.holdSeahorse(a,time,dt,w,h,unit,current.force,ground,place,mesh);
    else aquariumReef.walk(a,animals,time,dt,w,h,unit,current.force,ground,floorSites);
  }
  function advance(dt){
    time+=dt;
    nature(dt);
    if(sea)seaCycle(dt);else updateShoal();
    if(seek!==-1&&seekAnimal&&!animals.includes(seekAnimal))seekAnimal=inFrame(seek);
    if(!el('.sheet').hidden){
      refreshEvents();
      if(sea&&el('.profileActions'))updateGuideActions();
    }
    feeding(dt);driftGrains(dt);
    if(place===0)station.update(animals,time,w,h,unit,mode!=='night',roomFor(24));
    if(place===3)for(const a of animals)encounters.respondToWreckCurrent(a,current.force,dt);
    if(!sea)planPassages();
    for(const a of animals){
      if(a.floor){
        walkFloor(a,dt);
        if(a.route)disturbBottom(a,a.route.stride);
        continue;
      }
      if(a.visit!==undefined){a.phase+=dt*(isPike(a.id)?3:a.id===24?2.36:1.55);visitRoute(a);continue}
      if(a.migrant){
        const age=time-event.start;
        a.phase+=dt*1.68;
        a.x=a.origin+.058*Math.sin(.31*age+a.offset);
        a.y=1.19+(a.offset%4)*.078-age*.057+.016*Math.cos(a.phase);
        continue;
      }
      const size=unit*a.scale,radius=size*radiusOf(a.id);
      const float=a.id===6;
      const x=a.x*w,y=a.y*h;
      const speed=(aquariumFauna.pace[a.id]??(float?8:a.id===3||a.id===4||a.id===16?20:33))*unit*(a.temper||1);
      const cycle=a.offset+time*.58;
      let depthGoal=a.id===3?turtleDepth(a,cycle):a.anchor+.057*Math.sin(cycle*.72);
      if(a.shoal){
        const wave=a.shoal.wave+a.x*5+time*.28;
        depthGoal=a.anchor+.047*Math.sin(wave)+.019*Math.sin(cycle);
      }
      depthGoal=instinct(a,depthGoal,dt);
      if(!a.target&&a.id===0){
        const offset=a.x-a.reef;
        if(Math.abs(offset)>.117&&offset*a.dir>0)a.dir*=-1;
      }
      let vx=speed*a.dir*(1+.27*Math.cos(cycle))*(1-.66*a.resting);
      if(a.id===0)vx*=.78;
      if(a.id===8&&!a.target&&!a.passage){
        // Keep a slow forward glide between stronger strokes, even in calm water.
        const surge=.5+.5*Math.sin(time*.49+a.offset+.68*Math.sin(time*.18+a.offset));
        vx=a.dir*speed*(.19+.26*surge);
        depthGoal=a.anchor+.030*Math.sin(time*.29+a.offset)+.013*Math.sin(time*.57+a.offset);
      }
      if(a.behaviour==='drift')vx*=.35;
      if(a.behaviour==='shelter'&&a.shelterUntil>time)vx*=.32;
      let vy=(depthGoal-a.y)*h*.86;
      const coverSite=a.behaviour==='shelter'&&a.shelterUntil>time?shelterSites[a.shelter]:null;
      const lee=place===3?encounters.wreckShelter(a,w,h,flowSites,time):null;
      let destination=coverSite?{x:coverSite.x+8*unit*Math.sin(a.offset)/w,y:coverSite.y,face:a.dir}:
        place===0?station.goal(a,w,h,unit):lee;
      // Keep using the rear layer until the swimmer has emerged from the hull or root.
      if(place===3&&a.id===30&&!a.shoal){
        destination=wreckPassage(a,radius,destination);
      }else if(place===3||place===6){
        if(coverSite)a.underCover=true;
        else if(a.underCover&&!behindScenery(x,y))a.underCover=false;
      }
      const post=a.id===39?pipefishPost(a):null;
      if(post){
        const limit=speed*(post.holding ? .29 : 1);
        vx=bound((post.x-a.x)*w*.85,-limit,limit);
        vy=bound((post.y-a.y)*h*.75,-limit,limit);
      }
      if(destination){
        const dx=(destination.x-a.x)*w,dy=(destination.y-a.y)*h;
        const mix=destination.weight??1;
        vx+=mix*(bound(dx*.95,-speed*1.2,speed*1.2)-vx);
        vy+=mix*(bound(dy*.95,-speed,speed)-vy);
        if(mix>.35)a.dir=Math.abs(dx)>20*unit?Math.sign(dx):destination.face;
        if(lee&&!coverSite&&mix>.4)a.behaviour='lee';
        if(!coverSite&&place===0&&station.serving())a.behaviour='cleaning';
      }
      if(float)vy-=unit*10*Math.cos(a.phase);
      if(a.target){
        const p=a.target,dx=p.x*w-x,dy=p.y*h-y;
        const reach=radius*.81;
        const mouthX=Math.cos(a.yaw)*reach*Math.cos(a.angle),mouthY=reach*Math.sin(a.angle);
        const large=a.id===3||a.id===16;
        const limit=(large?39:a.id===8?53:76)*unit;
        // Approach from one side and slow down just before the mouth reaches a flake.
        const side=Math.abs(dx)>reach*.7?Math.sign(dx):a.dir;
        const offset=dx-side*reach*.86;
        const pace=Math.min(1.42,limit/(Math.hypot(offset,dy)||1));
        vx=offset*pace;vy=dy*pace+p.sink*h*.65;
        if(Math.abs(dx)>reach*.7)a.dir=side;
        if(Math.hypot(dx-mouthX,dy-mouthY)<reach*.43+4*unit||Math.hypot(dx,dy)<reach*.55){
          snack(a,p);
        }
      }else if(a.next>time){
        // A brief, moving close-up before the animal rejoins its usual route.
        const lingering=bound((a.next-time)/1.5);
        vx*=1-.68*lingering;vy*=1-.92*lingering;
      }
      // Separate neighbours gently without snapping their direction at the food.
      for(const b of animals){
        if(a===b||b.floor)continue;
        const dx=(a.x-b.x)*w,dy=(a.y-b.y)*h;
        const d=Math.hypot(dx,dy*1.35,(a.depth-b.depth)*unit*125)||1;
        const long=place===10&&a.scale>1.1&&b.scale>1.1;
        const gap=(a.scale+b.scale)*unit*(long?49:a.id===b.id?42:34);
        if(d>gap)continue;
        const force=(1-d/gap)*unit*(a.target?40:72);
        vx+=force*dx/d;vy+=force*dy/d;
        if(!a.target&&!float&&(a.id===b.id||long)){
          // Separate flanks even when two neighbours are on different Z planes.
          const room=bound(1-Math.hypot(dx,dy*1.65)/(gap*1.32));
          vy+=room*unit*34*(Math.sign(dy)||Math.sign(a.offset-b.offset));
        }
      }
      if(mouse&&!a.target){
        const dx=x-mouse.x,dy=y-mouse.y;
        const strength=bound(1-Math.hypot(dx,dy)/(radius+95))*(2-(a.temper||1));
        vy+=strength*dy*.47;
      }
      if(a.shoal){
        // Keep a shared forward speed while each fish steers around neighbours.
        vx=a.dir*w*a.shoal.pace*(1+.1*Math.sin(cycle)+.12*a.dir*current.force);
      }
      if(float)vx=bound((a.origin+.09*Math.sin(cycle*.38)-a.x)*w*.55,-16*unit,16*unit);
      if(a.id===3){
        // Apply the same limits to food pursuit and avoidance near the glass.
        const limit=Math.min(.038*h,16*size);
        const above=Math.max(0,y-.078*h),below=Math.max(0,.805*h-y);
        vy=bound(vy,-Math.min(limit,above*.56),Math.min(limit,below*.56));
      }
      const blend=1-Math.exp(-dt*(a.id===3?1.32:a.target?4.7:2.1));
      const previousY=a.vy;
      if(!post&&!destination&&!float&&!a.target&&!a.shoal)vx=a.dir*Math.max(speed*(a.id===8 ? .15 : .24),vx*a.dir);
      if(!a.passage)a.vx+=(vx-a.vx)*blend;
      a.vy+=(vy-a.vy)*blend;
      if(!destination)steerSchool(a,dt);
      // Depth goals are positions, not instantaneous velocities. Let a new
      // swimmer settle before diving, even if a habitat changes mid-cycle.
      if(a.id!==3){
        const large=a.id===4||a.id===16||[28,41,42,43].includes(a.id);
        const limit=large?Math.min(.036*h,24*unit):Math.min(.061*h,38*unit);
        const cruise=limit*(.42+.58*bound((time-a.entered)/5));
        const maxY=a.target?(large?limit*1.45:Math.min(.105*h,65*unit)):cruise;
        const braking=Math.max(0,Math.abs(previousY)-maxY)*4;
        const step=dt*(braking+(a.target?maxY*4:limit*(large?.85:1.75)));
        a.vy=previousY+bound(bound(a.vy,-maxY,maxY)-previousY,-step,step);
      }
      if(a.schoolSlot!==undefined&&!a.target)cruise(a,dt);
      else if(a.shoal)a.x+=a.vx*dt/w;
      else if(a.passage)swimAcross(a,dt,speed);
      else{
        // Keep the remaining residents clear of the frame during a crossing.
        const inward=a.x<.5?1:-1;
        const edge=Math.min(a.x,1-a.x);
        if(!destination&&!a.target&&!float&&edge<(a.id===0||a.id===36?.125:.23)){
          a.dir=inward;
          a.vx+=(inward*speed-a.vx)*(1-Math.exp(-dt*8));
        }
        a.x+=bound(a.vx*dt/w,(.11-a.x)*dt*4,(.89-a.x)*dt*4);
      }
      a.y=bound(a.y+a.vy*dt/h,a.id===3||a.id===16?.07:.125,coverSite?Math.max(.815,coverSite.y+.018):Math.max(.815,a.y));
      // Follow the velocity with yaw, pitch and bank. A turn follows an arc
      // in depth, so either flank and the front of the animal come into view.
      const speedRatio=Math.hypot(a.vx,a.vy)/unit;
      const zGoal=a.target?0:(post?.holding ? .11 : .46)*Math.sin(time*(post?.holding ? .21 : .28)+a.offset);
      const yawBias=bound((zGoal-a.depth)*1.13,-.56,.56);
      const heading=(a.dir>0?0:Math.PI)+a.dir*yawBias;
      const delta=Math.atan2(Math.sin(heading-a.yaw),Math.cos(heading-a.yaw));
      const rate=a.id===4?2.36:a.id===3?2.65:[28,41,42,43].includes(a.id)?1.84:4.7;
      const angular=bound(delta*4.4,-rate,rate);
      a.yaw+=angular*dt;
      a.depth=bound(a.depth+Math.sin(a.yaw)*dt*(.44+speedRatio/105)+(zGoal-a.depth)*dt*.48,-.9,.9);
      a.bend+=(angular/rate-a.bend)*(1-Math.exp(-dt*5));
      a.angle+=(bound(Math.atan2(a.vy,Math.abs(a.vx)+18),-.58,.58)-a.angle)*blend;
      a.drive+=(bound(speedRatio/78+Math.abs(a.bend)*.4)-a.drive)*blend;
      const beat=post?.holding?1.04+a.drive:a.id===8?1.95+3*a.drive:float?1.54:a.behaviour==='drift'?.68:a.id===3?1.2+a.drive*2:a.id===4?aquariumModels.mantaMotion.beat(a.drive):
        a.id===16?1.27:[28,29,39,41,42,43].includes(a.id)?1.45+2.55*a.drive:3.3+6.6*a.drive;
      if(a.target||a.next>time)a.behaviour='feeding';
      if(a.target&&a.schoolSlot!==undefined)a.cruising=a.vx;
      a.phase+=dt*beat;
      if(deposits.length&&(a.behaviour==='glide'||a.id===3)){
        const foot=aquariumReef.edgeHeight(ground,a.x*w)+6*unit;
        const clearance=foot-a.y*h;
        if(clearance>=0&&clearance<22*size)disturbBottom(a,Math.abs(a.vx)*dt*.32,foot/h);
      }
    }
  }
  // Share the static scenery mask between pointer picking and wreck navigation.
  let cover;
  function sceneryMask(){
    if(!cover){
      const mask=document.createElement('canvas');
      mask.width=Math.ceil(w/3);mask.height=Math.ceil(h/3);
      const g=mask.getContext('2d');
      g.drawImage(terrain.canvas,0,0,mask.width,mask.height);
      g.drawImage(front,0,0,mask.width,mask.height);
      cover=g.getImageData(0,0,mask.width,mask.height);
    }
    return cover;
  }
  function behindScenery(x,y){
    sceneryMask();
    const col=Math.floor(x*cover.width/w),row=Math.floor(y*cover.height/h);
    return cover.data[4*(row*cover.width+col)+3]>245;
  }
  function wreckPassage(a,radius,goal){
    const entering=!!goal;
    if(entering===!!a.underCover){a.wreckGap=null;return goal}
    const mask=sceneryMask();
    // Allow room for the tail, pitching fins and one simulation step.
    const rx=radius*1.35+4*unit,ry=radius*.90+4*unit;
    function openWater(x,y){
      const left=Math.max(0,Math.floor((x-rx)*mask.width/w));
      const right=Math.min(mask.width-1,Math.ceil((x+rx)*mask.width/w));
      const top=Math.max(0,Math.floor((y-ry)*mask.height/h));
      const bottom=Math.min(mask.height-1,Math.ceil((y+ry)*mask.height/h));
      for(let j=top;j<=bottom;j++){
        for(let i=left;i<=right;i++)if(mask.data[4*(j*mask.width+i)+3]>8)return false;
      }
      return true;
    }
    const x=a.x*w,y=a.y*h;
    if(openWater(x,y)){
      a.underCover=entering;a.wreckGap=null;
      return goal;
    }
    // A swimmer already in front of plating must round its visible edge first.
    // On the return journey use the same rule until the whole tail is clear.
    if(a.wreckGap?.mask!==mask){
      const side=goal?Math.sign(goal.x-a.x)||a.dir:a.dir;
      const stride=Math.max(12*unit,rx*.6);
      let gap=null;
      for(let distance=stride;!gap&&distance<Math.hypot(w,h)+stride;distance+=stride){
        for(const angle of [0,.62,-.62,1.15,-1.15,1.57,-1.57]){
          const px=bound(x+side*distance*Math.sin(angle),.12*w,.88*w);
          const py=bound(y-distance*Math.cos(angle),.13*h,.80*h);
          if(openWater(px,py)){gap={x:px/w,y:py/h};break}
        }
      }
      a.wreckGap={...(gap||{x:.47,y:.14}),mask};
    }
    return {x:a.wreckGap.x,y:a.wreckGap.y,face:a.dir};
  }
  function hit(x,y){
    return animals.slice().sort((a,b)=>(a.distant?1:0)-(b.distant?1:0)||(b.visibleDepth??b.depth)-(a.visibleDepth??a.depth)).find(a=>{
      const r=Math.max(24,unit*a.scale*(1+a.depth*.19)*radiusOf(a.id));
      const inside=Math.hypot((x-a.x*w)/r,(y-a.y*h)/Math.max(23,r*(a.id===6||a.id===4?1:.64)))<1;
      return inside&&(!(a.distant||a.underCover||a.behaviour==='shelter'&&place===0)||!behindScenery(x,y));
    });
  }
  function mesh(a){
    const x=a.x*w,y=a.y*h,size=unit*a.scale*(1+a.depth*.19);
    const roll=a.id===4?aquariumModels.mantaMotion.roll(a.bend):poseRoll(a.id,a.phase)+a.bend*.31;
    return {x,y,z:a.depth*320*unit,animal:a,depthScale:320*unit,id:a.id,scale:size,yaw:a.yaw,pitch:a.id===6?0:a.angle,
        roll,phase:a.phase,drive:a.drive,bend:a.bend,violet:a.violet,
        tint:a.tint,band:a.band,hide:a.hide,pearl:a.pearl,camouflage:a.camouflage,haze:bound((.14-a.depth)*.32)*(dark()?1.14:.86)};
  }
  function drawMeshes(actors){
    // Render meshes directly into the camera viewport to preserve sharp edges.
    if(camera.zoom!==1){
      for(const actor of actors){
        actor.x=w*.5+(actor.x-camera.x*w)*camera.zoom;
        actor.y=h*.5+(actor.y-camera.y*h)*camera.zoom;
        actor.scale*=camera.zoom;actor.z*=camera.zoom;
        if(actor.animal)actor.depthScale*=camera.zoom;
      }
      c.save();c.setTransform(canvas.width/w,0,0,canvas.height/h,0,0);
      models.draw(c,w,h,actors);c.restore();
    }else models.draw(c,w,h,actors);
  }
  function drawFloorAnimals(floor){
    if(!floor.some(actor=>actor.id===20||actor.id===17)){drawMeshes(floor);return}
    // A crawler passes behind nearer stones and walks over those in its own lane.
    for(const actor of floor.sort((a,b)=>a.z-b.z)){
      if(actor.id!==20&&actor.id!==17){drawMeshes([actor]);continue}
      c.save();
      clipNearStones(actor.x,55*actor.scale,aquariumReef.bankInset(actor.animal.origin,unit));
      if(actor.id===17||!actor.animal.hide){drawMeshes([actor]);c.restore();continue}
      const crab=actor.animal,anchor=crab.base*h,r=60*actor.scale;
      c.beginPath();c.moveTo(actor.x-r,-h);c.lineTo(actor.x+r,-h);
      for(let i=8;i>=0;i--){
        const px=actor.x-r+2*r*i/8;
        const slope=bound(aquariumReef.footHeight(crab,px,ground,unit)-anchor,-6*unit,6*unit);
        c.lineTo(px,anchor+slope+(14-10*crab.hide)*actor.scale);
      }
      c.closePath();c.clip();drawMeshes([actor]);c.restore();
    }
  }
  // Keep the particle traits stable between frames, including when taking a photo.
  function makeMarineSnow(){
    const rng=random(0x5ea2);
    return Array.from({length:199},(_,i)=>{
      const depth=rng(),light=i<9;
      return {x:rng(),y:rng(),depth,light,phase:rng()*tau,period:.16+.32*rng(),
        fall:(.9+2.7*depth+1.4*rng())*(light?.45:1),carry:.26+.48*depth+.22*rng(),
        drift:(rng()-.5)*1.6,swing:2+4*rng()+2*depth,cycleShift:.23+.54*rng(),
        pulse:.27+.36*rng(),radius:light?1.45:.52+.72*depth+.18*rng()};
    });
  }
  const snowParticles=makeMarineSnow();
  function marineSnow(){
    const margin=12*unit,width=w+2*margin,height=h+2*margin;
    const count=Math.min(snowParticles.length,9+Math.round(85*w*h/(1040*620)));
    c.save();
    for(let i=0;i<count;i++){
      const p=snowParticles[i],wave=time*p.period+p.phase;
      const descent=p.y+(time+.38*Math.sin(wave))*p.fall*unit/height;
      // On leaving the bottom a flake re-enters above the screen in a new column.
      const side=time*p.drift+p.swing*(Math.sin(wave)+.42*Math.sin(wave*.63+p.phase));
      const x=width*wrap(p.x+Math.floor(descent)*p.cycleShift+
        (current.travel*w*p.carry+unit*side)/width)-margin;
      const y=height*wrap(descent)-margin;
      if(p.light){
        const pulse=Math.max(0,Math.sin(time*p.pulse+p.phase))**4;
        if(pulse<.02)continue;
        c.globalAlpha=.72*pulse;
        halo(c,x,y,7*unit,'#5fcad954');dot(c,x,y,p.radius*unit,'#a0e3e7');
      }else{
        c.globalAlpha=.4+.36*p.depth;
        dot(c,x,y,p.radius*unit,p.depth>.65?'#b4dce4':'#91c4df');
      }
    }
    c.restore();
  }
  function paint(){
    if(!dialog.open || !scene)return;
    c.save();
    c.translate(w*.5,h*.5);c.scale(camera.zoom,camera.zoom);c.translate(-camera.x*w,-camera.y*h);
    // The distant wall moves less than the reef during a pan. Keep the
    // foreground, collision mask and tracked animals in one coordinate system.
    const dx=(camera.x-.5)*w,dy=(camera.y-.5)*h;
    c.drawImage(scene,dx*.32,dy*.32,w,h);
    if(dusk){
      c.globalAlpha=dusk.weight;
      c.drawImage(dusk.scene,dx*.32,dy*.32,w,h);c.globalAlpha=1;
    }
    glimpse('shadow');
    const distant=[],actors=[],floor=[],ledgeClients=[];
    // Small distant silhouettes form a separate, slower school.
    if(place===10){
      aquariumLife.openWater(c,w,h,time,current.force,nightLevel(),polygon,halo);
      aquariumLife.openSchools(distant,w,h,unit,time,current.travel,sea,nightLevel());
      if(sea.silver<.99)aquariumLife.schools(distant,w,h,unit,time,current.travel,'surface',sea.dir,1-sea.silver);
      if(sea.silver>.01)aquariumLife.schools(distant,w,h,unit,time,current.travel,'sardines',sea.dir,sea.silver*(1-.8*strength('sardines')));
    }else{
      aquariumLife.schools(distant,w,h,unit,time,current.travel,'reef',1,.84,place===2);
      for(const fish of distant){fish.x+=dx*.2;fish.y+=dy*.2}
    }
    // Water, distant animals, solid scenery, then the nearer animals.
    // Light shafts can fall across a visitor without showing rocks through it.
    aquariumReef.shadow(c,w,h,time,place);
    for(const a of animals)if(a.distant||a.underCover)distant.push(mesh(a));
    if(event?.type==='sardines')encounters.school(distant,w,h,unit,event,time,animals.filter(a=>a.journey&&a.id===48),sea.silver);
    drawMeshes(distant);
    if(place===3||place===6)suspendedGrains();
    if(place===5)driftingIce();
    if(place===7)ventPlumes();
    if(meadow)aquariumReef.drawMeadowGrass(c,meadow.rear,time,current.force);
    c.drawImage(terrain.canvas,0,0,w,h);
    if(dusk&&(place===4||place===5||place===8||place>=9)){
      c.globalAlpha=dusk.weight;c.drawImage(dusk.terrain.canvas,0,0,w,h);
    }
    if(meadow){
      c.globalAlpha=1;
      aquariumReef.drawMeadowGrass(c,meadow.middle,time,current.force);
    }
    if(place===12)christmasCove.glow(c,w,h,time,nightLevel(),dot,halo,strength('festiveBloom'));
    c.globalAlpha=dark()?.18:.87-.55*nightLevel();
    c.drawImage(sky.canvas,-w*.025+w*.013*Math.sin(time*.26)+dx*.12,dy*.12,w*1.05,h);
    c.globalAlpha=1;
    if(place===1)kelp();
    if(event&&event.type!=='festiveBloom')aquariumLife.draw(c,w,h,unit,event.type,time-event.start,strength(event.type),dot,halo);
    if(place!==10)aquariumLife.shimmer(c,w,h,time,dark()?0:(place===5?.4:.9)*(1-nightLevel())+.22*nightLevel());
    glimpse('vase');glimpse('veil');
    drift();
    if([3,4,8,11].includes(place)){
      for(let i=0;i<8;i++){
        const v=wrap(time*.063+i*.318),x=w*(.28+.43*(i%2)+v*current.force*.085)+8*unit*Math.sin(v*11+i);
        dot(c,x,h*(.834-v*.59),unit*(1.1+v*2),'#b2edff'+Math.round(96*Math.sin(v*Math.PI)).toString(16).padStart(2,'0'),true);
      }
    }
    if(place===12)christmasCove.snow(c,w,h,unit,time,current.travel,dot);
    else if(place===2)marineSnow();
    else if(place!==5)for(let i=0;i<Math.max(115,w*.18);i++){
      const x=w*wrap(.5+.49*Math.sin(i*815)+current.travel*(.62+i%6*.105)+Math.sin(i+time*.54)*9/w);
      const y=h*(1-((i*.618034+time*(.008+i%8*.003))%1));
      const r=.7+i%4*.36;
      if(i%13===0)dot(c,x,y,2*r,'#cbfff968',true);
      else dot(c,x,y,r,'#ccffff8a');
    }
    drawFood();
    if(mouse && time-mouse.at>2){
      mouse=focusAnimal=null;
      canvas.style.cursor='';
    }else if(mouse){
      focusAnimal=hit(mouse.x,mouse.y);
    }
    for(const a of animals){
      if(a.shoal&&Math.abs(a.x-camera.x)*w>w/(2*camera.zoom)+shoalRadius(a.id,a.scale))continue;
      const highlighted=(seek===a.id&&(!seekAnimal||a===seekAnimal)||a===focusAnimal)&&!quiet;
      if((a.distant||a.underCover)&&!highlighted)continue;
      const actor=mesh(a);
      const {x,y,scale:size}=actor;
      if(highlighted){
        const r=size*(radiusOf(a.id)+4)+7+Math.sin(time*3)*3;
        c.setLineDash([3,5]);dot(c,x,y,r,'#c7ffffcc',true);c.setLineDash([]);
      }
      if(a.id===7&&event?.type==='lanterns'){
        const age=time-event.start;
        const pulse=.5+.5*Math.sin(age*(.69+.09*Math.sin(a.offset))+a.offset);
        actor.glow=strength('lanterns')*(reduce.matches?.54:.24+.76*pulse*pulse);
      }
      if(place===8&&strength('filaments')&&[6,7,8].includes(a.id)){
        const wave=.5+.5*Math.cos((time-event.start)*1.07-a.x*8-a.y*2);
        c.save();c.globalAlpha=strength(event.type)*wave**4;
        halo(c,x,y,size*65,'#72eee498');c.restore();
      }
      if(a.id===6)halo(c,x,y-size*11,size*54,a.violet?'#b284ff78':'#38ffea6e');
      // A cleaning fish and its host occupy the same foreground ledge.
      const host=a.cleanerLedge;
      const atLedge=host&&Math.hypot((a.x-host.x)*w,(a.y-host.y)*h)<120*unit;
      if(host&&!atLedge&&!station.owns(a))a.cleanerLedge=null;
      if(atLedge)ledgeClients.push(actor);
      else if(a.floor)floor.push(actor);
      else if(!a.distant&&!a.underCover)actors.push(actor);
    }
    drawMeshes(actors);
    if(viewer)viewer();
    c.drawImage(front,0,0,w,h);
    seagrass(false);
    if(floor.length){
      for(const a of animals)if(a.floor)aquariumReef.refuge(c,a,w,h,unit,ground,time,current.force,polygon,place);
      if(ledgeClients.length)drawMeshes(ledgeClients);
      drawFloorAnimals(floor);
      for(const a of animals)if(a.floor&&(a.id===21||(a.id===19&&a.hide>.02))){
        // Reveal the original terrain in front of the retreating animal.
        const x=a.x*w,r=41*a.scale*unit;
        c.save();c.beginPath();c.moveTo(x-r,h);
        for(let i=0;i<=8;i++){
          const px=x-r+i*r/4;
          c.lineTo(px,aquariumReef.footHeight(a,px,ground,unit)+3*unit);
        }
        c.lineTo(x+r,h);c.closePath();c.clip();c.drawImage(front,0,0,w,h);c.restore();
      }
    }
    sandTrails();seagrass(true);
    if(place===9)aquariumReef.blades(c,w,h,time,current.force,polygon,nightLevel());
    phenomena();c.restore();
    // Both the viewfinder and the PNG use logical dimensions, outside the camera zoom.
    if(camera.on&&photoPrefs.aspect){
      const r=framing(),box=el('.frame');
      box.style.left=(r.x+r.width/2)+'px';box.style.top=(r.y+r.height/2)+'px';
    }
    if(camera.on&&camera.logo){
      const r=framing();
      c.save();c.translate(r.x,r.y);watermark(c,r.width,r.height);c.restore();
    }
    if(job?.output)copyFrame(canvas,job.output);
  }
  function fit(){
    if(!dialog.open)return;
    w=canvas.clientWidth;h=canvas.clientHeight;
    if(!w||!h)return;
    // A small HWND still needs a whole scene, not oversized animals.
    const previewScale=preview?Math.max(1,900/w):1;
    w*=previewScale;h*=previewScale;
    const auto=navigator.hardwareConcurrency<=4?1280:2560;
    const quality={low:1280,medium:1920,high:3840,auto}[options.quality]||auto;
    const limit=options.eco?1280:Math.min(quality,options.resolution||quality);
    const dpr=Math.min((devicePixelRatio||1)/previewScale,2,limit/Math.max(w,h),
      (limit*9/16)/Math.min(w,h));
    canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
    c.setTransform(canvas.width/w,0,0,canvas.height/h,0,0);
    unit=bound(Math.min(w/1040,h/620),.59,1.65);
    if(camera.on)frameUI();
    resizeBook?.();
    backdrop();
    for(const a of animals)if(a.floor)walkFloor(a,0);
    paint();
  }
  let nextFrame=0;
  function tick(now){
    frame=requestAnimationFrame(tick);
    if(now<nextFrame-1)return;
    const step=1000/fps;
    nextFrame=nextFrame&&now-nextFrame<step?nextFrame+step:now+step;
    const elapsed=then?(now-then)/1000:0;
    const dt=Math.min(.075,elapsed)*(reduce.matches?.65:1);
    then=now;
    if(mode!==lightNow())relight(now);
    if(dusk){
      const u=bound((now-dusk.start)/180000);
      dusk.weight=1-u*u*(3-2*u);
      if(u>=1)dusk=null;
    }
    advance(dt);updateView(dt,elapsed);paint();
  }
  function schedule(){
    cancelAnimationFrame(frame);then=nextFrame=0;
    const running=dialog.open&&!document.hidden&&!saver?.asleep;
    if(dialog.open)audio.run(running);
    if(running)frame=requestAnimationFrame(tick);
  }

  function exit(){
    if(saver)stopSaver();
    if(camera.on)leaveCamera();
    freePhoto();
    clearTimeout(noticeTimer);
    audio.close();
    if(['#aquarium','#weihnachten','#christmas'].includes(location.hash))try{history.replaceState(null,'',location.pathname+location.search)}catch{}
    if(dialog.open)dialog.close();
    schedule();
    send('exit');
    dusk=scene=terrain=front=sky=viewer=cover=meadow=null;
    grass=[];
    models.release();portraits?.release();
    canvas.width=canvas.height=1;
  }
  dialog.onclose=()=>{if(scene && !dialog.open)exit()};
  dialog.oncancel=e=>{
    e.preventDefault();
    if(job)finish(job);
    else if(saver)stopSaver();
    else if(quiet)rest(false);
    else if(!el('.sheet').hidden)closeSheet();
    else if(camera.on)leaveCamera();
    else exit();
  };
  dialog.onkeydown=e=>{
    if(e.key==='Escape'){
      e.preventDefault();
      if(!e.repeat)dialog.oncancel(e);
      return;
    }
    if(e.target.matches('textarea,input:not([type]),input[type=text],input[type=search]'))return;
    if(job&&e.code!=='Space')return;
    if(e.code==='KeyM'&&!e.altKey&&!e.ctrlKey&&!e.metaKey&&window.AudioContext){
      if(!e.repeat)toggleMute();
      e.preventDefault();return;
    }
    if(e.target.matches('input,select')&&e.code!=='KeyH')return;
    if(saver){e.preventDefault();stopSaver();return}
    if(camera.on&&el('.sheet').hidden&&e.code==='Space'&&!e.repeat&&e.target===canvas){
      e.preventDefault();capture();return;
    }
    if(quiet){e.preventDefault();rest(false);return}
    if(e.repeat)return;
    if(e.code==='KeyH')rest(true);
    else if(e.code==='KeyF')camera.on?leaveCamera():enterCamera();
    else if(camera.on)return;
    else if(e.code==='ArrowRight'||e.code==='ArrowLeft')change((place+(e.code==='ArrowLeft'?habitats.length-1:1))%habitats.length);
    else if(e.target===canvas && e.code==='Space')el('.bait').click();
    else if(e.target===canvas&&e.code==='Enter'&&seek!==-1){
      const target=seekAnimal||inFrame(seek);
      if(target&&target.x>=0&&target.x<=1&&target.y>=0&&target.y<=1)inspect(seek,false,'all',0,target);
    }
    else return;
    e.preventDefault();
  };
  function launch(){
    if(viewing){
      place=firstPlace;
      light=options.light;
      saver={place,light,config:options,start:0,pan:options.panView,panStart:0,elapsed:0,period:atTime(0).duration};
      quiet=true;
      dialog.classList.add('quiet');
    }
    audio.open(place,lightNow());
    ui();spawn();sync();
    dialog.showModal();
    if(!viewing)canvas.focus({preventScroll:true});
    fit();schedule();
    if(!viewing)hint(t('Zum Füttern ins Wasser klicken · F11 für Vollbild','Click the water to feed · F11 for full screen'),6000);
    send('ready');
  }
  window.addEventListener('aquarium-season-change',()=>{
    if(!dialog.open){
      if(!habitats[place])place=0;
      return;
    }
    closeSheet();
    if(saver && !viewing){
      const eligible=saver.config.spots.filter(i=>habitats[i]);
      saver.config.spots=eligible.length?eligible:[0];
      saver.bag=[];
      if(!habitats[saver.place])saver.place=0;
      if(!habitats[place])change(saver.config.spots[0]);
      saver.period=tour.duration(saver,place);
    }
    if(!habitats[place])change(0);
    sync();
  });
  document.addEventListener('visibilitychange',schedule);
  window.addEventListener('resize',fit);
  window.chrome?.webview?.addEventListener('message',e=>{
    if(e.data==='fade')audio.dim(0);
  });
  launch();
})();
