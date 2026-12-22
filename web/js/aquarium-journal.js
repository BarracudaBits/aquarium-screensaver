// The existing numeric portrait keys stay untouched. New frames have unique
// compound keys so earlier photos survive upgrades and repeated sightings.
function aquariumJournal({el,page,cross,book,seen,records,finds,names,habitatName,stamp,watermark,commit}){
  const behaviour={
    lee:['Im Strömungsschatten','Sheltering from the current'],
    cleaning:['An der Putzerstation','At the cleaning station'],
    hide:['Im Versteck','Hiding'],pair:['Gemeinsames Gleiten','Gliding in pairs'],drift:['Mit der Strömung','Riding the current'],
    feeding:['Futtersuche','Feeding'],school:['Im Schwarm','Schooling'],camo:['Tarnung','Camouflage'],
    explore:['Erkundung','Exploring'],rest:['Nachtruhe','Night rest'],shelter:['Rückzug ins Riff','Reef shelter'],
    glide:['Gleiten über dem Boden','Gliding over sand'],breathe:['Auftauchen','Surfacing'],
    family:['Familienverband','Family group'],part:['Ausweichbewegung','Evasion'],
    travel:['Vorbeiziehen','Passing through'],pearl:['Perlmuttfärbung','Pearl colouring']
  };
  const phases=['morning','day','evening','night'];
  const phaseName=i=>[t('Morgen','Morning'),t('Tag','Day'),t('Abend','Dusk'),t('Nacht','Night')][i];
  const newest=rec=>rec.last?stamp(rec.last):'–';
  const counts=(xs,n)=>Array.from({length:n},(_,i)=>Number.isSafeInteger(xs?.[i])?xs[i]:0);
  function restore(r){
    return {last:Number.isFinite(r?.last)?r.last:null,spots:counts(r?.spots,aquariumWorld.habitats.length),
      light:counts(r?.light,4),acts:Object.keys(behaviour).filter(k=>Array.isArray(r?.acts)&&r.acts.includes(k)),
      largest:Number.isSafeInteger(r?.largest)?r.largest:0};
  }
  function note(rec,obs,add){
    if(!rec.spots)Object.assign(rec,restore());
    rec.last=obs.when;
    if(add){
      rec.spots[obs.place]++;
      const light=phases.indexOf(obs.mode);if(light>=0)rec.light[light]++;
    }
    rec.largest=Math.max(rec.largest,obs.group);
    for(const key of obs.actions)if(Object.hasOwn(behaviour,key)&&!rec.acts.includes(key))rec.acts.push(key);
  }
  function details(rec){
    const frequent=(values,label)=>{
      const max=Math.max(...values);
      return max?values.map((n,i)=>n===max?label(i):null).filter(Boolean).join(' · '):'–';
    };
    const entries=[[t('Zuletzt gesehen','Last seen'),newest(rec)],
      [t('Häufigster Ort','Most frequent habitat'),frequent(rec.spots,habitatName)],
      [t('Häufigste Lichtphase','Most frequent light'),frequent(rec.light,phaseName)]];
    if(rec.largest>1)entries.push([t('Größte Gruppe','Largest group'),rec.largest]);
    if(rec.acts.length)entries.push([t('Beobachtet','Observed'),rec.acts.map(k=>pick(behaviour[k])).join(' · ')]);
    return entries.map(([label,value])=>'<div><dt>'+label+'</dt><dd>'+value+'</dd></div>').join('');
  }
  let db;
  async function access(method,...args){
    const conn=await (db??=new Promise((resolve,reject)=>{
      const req=indexedDB.open('bb.aquarium.photos',1);
      req.onupgradeneeded=()=>req.result.createObjectStore('portraits');
      req.onerror=()=>{db=null;reject(req.error)};req.onsuccess=()=>resolve(req.result);
    }));
    return new Promise((resolve,reject)=>{
      const tx=conn.transaction('portraits',['put','delete'].includes(method)?'readwrite':'readonly');
      const request=tx.objectStore('portraits')[method](...args);
      tx.oncomplete=()=>resolve(request.result);tx.onabort=()=>reject(tx.error);
    });
  }
  async function list(id){
    const keys=await access('getAllKeys');
    return keys.map(key=>typeof key==='number'?{id:key,key,when:0}:{key,id:key[1],when:key[2],place:key[3]})
      .filter(f=>(id===undefined||id===f.id)&&(names[f.id]||f.id===99)).sort((a,b)=>b.when-a.when);
  }
  async function add(id,src,obs){
    return access('put',src,['photo',id??99,obs.when,obs.place,Math.random()]);
  }
  async function latest(id){
    const [frame]=await list(id);
    return frame&&access('get',frame.key);
  }
  const title=f=>names[f.id]?pick(names[f.id]):habitatName(f.place);
  const summary=()=>Object.entries(finds).map(([key,f])=>{
    const a=aquariumLife.surprises[key];
    return '<article><h3>◆ '+t(a[0],a[1])+'</h3><span>'+habitatName(f.place)+' · '+stamp(f.when)+'</span><p>'+t(a[2],a[3])+'</p></article>';
  }).join('')+[...seen].sort((a,b)=>(records[b].last||0)-(records[a].last||0)).map(i=>{
    const rec=records[i];
    return '<article><h3>'+pick(names[i])+'</h3><span>'+t('Sichtungen','Sightings')+' · '+rec.count+(rec.first?' · '+t('Seit ','Since ')+stamp(rec.first):'')+'</span><dl>'+details(rec)+'</dl><p>'+escapeNote(meta.notes[i])+'</p></article>';
  }).join('');
  function exportFile(){
    const heading=t('Beobachtungsjournal','Observation journal');
    const doc='<!doctype html><meta charset="utf-8"><title>'+heading+'</title><style>body{font:16px/1.5 system-ui;color:#153a51;max-width:760px;margin:4vh auto;padding:20px}article{break-inside:avoid;border-top:1px solid #88aaba;padding:12px 0}h3{margin:0;color:#006d71}dl div{display:flex;justify-content:space-between;gap:12px}dd{text-align:right}span{font-size:14px}</style><h1>'+heading+'</h1>BarracudaBits · '+stamp(Date.now())+summary();
    const a=document.createElement('a');a.download='BarracudaBits-Journal.html';
    a.href=URL.createObjectURL(new Blob([doc],{type:'text/html;charset=utf-8'}));a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href),10000);
  }
  function bar(label){
    return '<div class="guideHead row"><button class="return">‹ '+t('Artenbuch','Field guide')+'</button><h2>'+label+'</h2>'+cross+'</div>';
  }
  // Everything except image data fits into a small, separate local index.
  const key='bb.aquarium.album.v1';
  const empty=()=>({notes:{},names:{},photos:{}});
  let meta=empty();
  try{meta=JSON.parse(localStorage.getItem(key))||meta}catch{}
  const uid=f=>JSON.stringify(f.key);
  const info=f=>meta.photos[uid(f)]||{};
  function persist(){
    try{localStorage.setItem(key,JSON.stringify(meta))}
    catch{alert(t('Änderung nur für diese Sitzung gespeichert.','Changes saved for this session only.'))}
  }
  function editor(id,animal){
    const area=el('.entryNotes');
    area.innerHTML=(animal?.uid?'<label>'+t('Name dieses Tiers','Name this animal')+'<input type="text" maxlength="36" class="nickname"></label>':'')+
      '<label>'+t('Notizen zur Art','Species notes')+'<textarea rows="3" maxlength="1200"></textarea></label>';
    const field=area.querySelector('textarea');
    field.value=meta.notes[id]||'';
    field.oninput=()=>{meta.notes[id]=field.value;persist()};
    const nick=el('.nickname');
    if(nick){
      nick.value=meta.names[animal.uid]||'';
      nick.oninput=()=>{meta.names[animal.uid]=nick.value;persist()};
    }
  }
  const escapeNote=s=>String(s||'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
  function download(name,blob){
    const a=document.createElement('a');a.download=name;
    a.href=URL.createObjectURL(blob);a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href),10000);
  }
  async function backup(){
    const photos=[];
    for(const f of await list()){
      const src=await access('get',f.key);
      if(!src)throw Error('Missing photo');
      photos.push([f.key,src]);
    }
    const data={format:'BarracudaBits-Aquarium-1',seen:[...seen],records,finds,meta,photos};
    download('BarracudaBits-Aquarium.json',new Blob([JSON.stringify(data)],{type:'application/json'}));
  }
  const validDate=n=>Number.isSafeInteger(n)&&n>0&&n<8640000000000000;
  const validSpot=n=>Number.isInteger(n)&&!!aquariumWorld.habitats[n];
  const validId=n=>Number.isInteger(n)&&!!names[n];
  function validKey(k){
    return validId(k)||(Array.isArray(k)&&k.length===5&&k[0]==='photo'&&(validId(k[1])||k[1]===99)&&
      validDate(k[2])&&validSpot(k[3])&&Number.isFinite(k[4]));
  }
  async function importData(file){
    const data=JSON.parse(await file.text());
    if(data?.format!=='BarracudaBits-Aquarium-1'||!Array.isArray(data.photos)||!Array.isArray(data.seen)||
        !data.seen.every(validId)||!data.meta||!data.records)throw Error('Format');
    const before=new Set((await list()).map(uid)),additions=[],extra=empty();
    for(const [k,src] of data.photos){
      if(!validKey(k)||typeof src!=='string'||!/^data:image\/(jpeg|png);base64,[A-Za-z0-9+/]+=*$/.test(src))throw Error('Image');
      const code=JSON.stringify(k);
      if(before.has(code))continue;
      const image=new Image();image.src=src;await image.decode();
      before.add(code);additions.push([k,src]);
      const m=data.meta.photos?.[code];
      if(m)extra.photos[code]={star:m.star===true,caption:String(m.caption||'').slice(0,160)};
    }
    if(!confirm(t('Sicherung ergänzen? Vorhandene Fotos, Namen und Notizen bleiben erhalten. Neue Fotos: ',
        'Merge backup? Existing photos, names and notes will be kept. New photos: ')+additions.length))return;
    if(additions.length){
      const conn=await db;
      await new Promise((resolve,reject)=>{
        const tx=conn.transaction('portraits','readwrite');
        tx.oncomplete=resolve;tx.onabort=()=>reject(tx.error);
        for(const [k,src] of additions)tx.objectStore('portraits').add(src,k);
      });
    }
    for(const id of data.seen){
      const r=data.records[id]||{},old=records[id],rec=restore(r);
      const max=(a,b)=>Math.max(0,a||0,b||0);
      for(const field of ['spots','light'])rec[field]=rec[field].map((n,i)=>max(n,old?.[field]?.[i]));
      rec.first=[r.first,old?.first].filter(validDate).sort((a,b)=>a-b)[0]||null;
      rec.last=max(validDate(r.last)?r.last:0,old?.last)||null;
      rec.count=max(Number.isSafeInteger(r.count)?r.count:1,old?.count);
      rec.largest=max(rec.largest,old?.largest);
      rec.acts=[...new Set([...rec.acts,...old?.acts||[]])];
      records[id]=rec;seen.add(id);
      if(!meta.notes[id])meta.notes[id]=String(data.meta.notes?.[id]||'').slice(0,1200);
    }
    for(const [k,v] of Object.entries(data.meta.names||{})){
      if(/^(resident|guest|floor)-[0-9-]{1,28}$/.test(k)&&!meta.names[k])meta.names[k]=String(v).slice(0,36);
    }
    for(const k of Object.keys(aquariumLife.surprises)){
      const f=data.finds?.[k];
      if(!finds[k]&&validSpot(f?.place)&&validDate(f.when))finds[k]={when:f.when,place:f.place};
    }
    Object.assign(meta.photos,extra.photos);
    persist();commit();open();
    el('.archiveStatus').textContent=t('Sicherung eingelesen. Neue Fotos: ','Backup imported. New photos: ')+additions.length;
  }
  function open(){
    page(bar('Journal')+'<div class="notes"><button class="export">'+t('Journal als HTML speichern','Save journal as HTML')+'</button>'+
      '<details class="archive"><summary>'+t('Sicherung mit allen Fotos','Backup with all photos')+'</summary><button class="albumLink backup">'+t('Sicherung herunterladen','Download backup')+
      '</button><button class="albumLink merge">'+t('Sicherung einlesen','Import backup')+'</button><input type="file" accept=".json" hidden></details><div role="status" class="archiveStatus"></div>'+
      (summary()||'<p>'+t('Wähle im Wasser ein Tier aus, um deine erste Beobachtung festzuhalten.','Select an animal in the water to record your first sighting.')+'</p>')+'</div>');
    el('.export').onclick=exportFile;el('.return').onclick=()=>book();
    const status=el('.archiveStatus'),file=el('.archive input'),save=el('.backup'),merge=el('.merge');
    async function run(task){
      save.disabled=merge.disabled=true;status.textContent=t('Bitte warten …','Please wait …');
      try{await task();status.textContent=''}
      catch{status.textContent=t('Sicherung fehlgeschlagen. Datei oder Speicherplatz prüfen.','Backup failed. Check the file or storage space.')}
      finally{save.disabled=merge.disabled=false;file.value=''}
    }
    save.onclick=()=>run(backup);merge.onclick=()=>file.click();
    file.onchange=()=>{if(file.files[0])run(()=>importData(file.files[0]))};
  }
  function postcard(f,img){
    const card=document.createElement('canvas'),g=card.getContext('2d');
    card.width=1440;card.height=1090;
    const k=Math.min(1380/img.naturalWidth,812/img.naturalHeight);
    const w=img.naturalWidth*k,h=img.naturalHeight*k;
    g.fillStyle='#061d31';g.fillRect(0,0,1440,1090);
    g.drawImage(img,720-w/2,436-h/2,w,h);
    g.fillStyle='#67dfda';g.fillRect(46,858,1350,3);
    g.font='600 55px Chakra,sans-serif';g.fillStyle='#f0fbff';g.fillText(title(f),54,935,845);
    g.font='32px sans-serif';g.fillStyle='#ade8ef';g.fillText(describe(f),54,988,845);
    g.fillStyle='#fff';g.fillText(info(f).caption||'',54,1041,1330);
    watermark(g,1440,1010);
    card.toBlob(blob=>{if(blob)download('BarracudaBits-'+f.when+'.png',blob)});
  }
  const describe=f=>f.when?habitatName(f.place)+' · '+stamp(f.when):t('Ältere Aufnahme','Earlier photo');
  async function gallery(id,spot,stars=false,first=null){
    const select=(cls,items,heading)=>'<select class="'+cls+'" aria-label="'+heading+'"><option value="">'+heading+'</option>'+
      items.map(([i,name])=>'<option value="'+i+'">'+name+'</option>').join('')+'</select>';
    const fav=t('Favoriten','Favourites');
    page(bar(t('Galerie','Gallery'))+'<div class="filters">'+
      select('photoSpecies',[...names.map((n,i)=>[i,pick(n)]),[99,t('Panorama','Scenery')]],t('Alle Arten','All species'))+
      select('photoPlace',aquariumWorld.habitats.map((_,i)=>[i,habitatName(i)]),t('Alle Orte','All habitats'))+
      '<label><input class="stars" type="checkbox"> ★ '+fav+'</label></div><div class="album"></div>');
    el('.return').onclick=()=>first?gallery(id):book();
    const grid=el('.album'),type=el('.photoSpecies'),loc=el('.photoPlace'),star=el('.stars');
    type.value=id??'';loc.value=spot??'';star.checked=stars;
    const value=node=>node.value===''?undefined:+node.value;
    type.onchange=loc.onchange=star.onchange=()=>gallery(value(type),value(loc),star.checked,first);
    if(first){
      type.disabled=true;
      const hint=document.createElement('p');hint.textContent=t('Zweites Bild zum Vergleichen wählen.','Choose the second image to compare.');grid.before(hint);
    }
    const back=()=>gallery(id,spot,stars);
    try{
      const items=(await list(id)).filter(f=>(spot===undefined||f.place===spot)&&(!stars||info(f).star)&&(!first||uid(first)!==uid(f)));
      if(!items.length)grid.textContent=t('Keine passenden Aufnahmen.','No matching photos.');
      for(const f of items){
        if(!grid.isConnected)return;
        const btn=document.createElement('button'),img=new Image();
        img.loading='lazy';img.alt='';img.src=await access('get',f.key);
        btn.append(img,(info(f).star?'★ ':'')+title(f));grid.append(btn);
        if(info(f).caption){const caption=document.createElement('small');caption.textContent=info(f).caption;btn.append(caption)}
        btn.onclick=()=>first?compare(first,f,back):detail(f,img.src,back);
      }
    }catch{grid.textContent=t('Der Browser hat keinen Zugriff auf die Galerie.','The browser could not access the gallery.')}
  }
  async function compare(a,b,back){
    page('<div class="row"><button class="return">‹ '+t('Galerie','Gallery')+'</button>'+cross+'</div><h2>'+title(a)+'</h2><div class="comparison"></div>');
    el('.return').onclick=back;
    const pane=el('.comparison');
    for(const f of [a,b]){
      const fig=document.createElement('figure'),img=new Image();
      img.src=await access('get',f.key);img.alt=title(f);
      fig.append(img,[describe(f),info(f).caption].filter(Boolean).join(' · '));pane.append(fig);
    }
  }
  function detail(f,src,back){
    page('<div class="row"><button class="return">‹ '+t('Galerie','Gallery')+'</button>'+cross+'</div><h2>'+title(f)+'</h2><img class="proof" alt=""><p>'+describe(f)+'</p>'+
      '<label class="caption">'+t('Bildunterschrift','Caption')+'<input type="text" maxlength="160"></label>'+
      '<div class="albumActions"><a download="Aquarium-'+f.when+'.jpg">'+t('Speichern','Save')+'</a><button>'+t('Entfernen','Remove')+'</button></div>'+
      '<div class="albumActions"><button class="mark"></button><button class="card">'+t('Postkarte','Postcard')+'</button></div>'+
      '<button class="export compare">'+t('Mit anderem Foto vergleichen','Compare with another photo')+'</button>');
    const photo=el('.proof'),mark=el('.mark'),caption=el('.caption input'),card=el('.card'),compareBtn=el('.compare');
    card.disabled=true;photo.onload=()=>card.disabled=false;
    photo.src=el('.albumActions a').href=src;
    el('.return').onclick=back;
    const data=meta.photos[uid(f)]??={};
    const update=()=>{mark.textContent=(data.star?'★ ':'☆ ')+t('Favorit','Favourite');mark.setAttribute('aria-pressed',!!data.star)};
    update();mark.onclick=()=>{data.star=!data.star;persist();update()};
    caption.value=data.caption||'';caption.oninput=()=>{data.caption=caption.value;persist()};
    card.onclick=()=>postcard(f,photo);
    compareBtn.hidden=true;
    list(f.id).then(items=>{compareBtn.hidden=items.length<2});
    compareBtn.onclick=()=>gallery(f.id,undefined,false,f);
    const del=el('.albumActions button');
    del.onclick=async()=>{
      if(!del.dataset.confirm){del.dataset.confirm='1';del.textContent=t('Foto löschen?','Delete photo?');return}
      try{await access('delete',f.key);delete meta.photos[uid(f)];persist();if(del.isConnected)back()}catch{del.textContent=t('Fehler','Error')}
    };
  }
  return {open,gallery,restore,note,details,latest,add,editor,name:uid=>meta.names[uid]};
}
