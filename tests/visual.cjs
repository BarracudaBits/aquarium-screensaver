// Run with Node.js and Playwright's Chromium. See tests/README.md.
(async()=>{
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const {chromium}=require('playwright');
const website=process.argv.find(s=>s.startsWith('--website='))?.slice(10);
const root=path.resolve(website||path.join(__dirname,'../web'));
const reference=path.join(__dirname,'views');
const out=path.resolve(process.env.AQUARIUM_TEST_OUTPUT||path.join(__dirname,'../.build/visual'));
const update=process.argv.includes('--update');
assert.ok(!(website&&update),'Review and update references with the desktop renderer.');
fs.mkdirSync(out,{recursive:true});
if(update)fs.mkdirSync(reference,{recursive:true});

// Installed only in the intercepted test response. Freeze the scene clock and
// drive the production simulation and drawing code in reproducible increments.
function installChecks(){
  function visit(id){
    cancelAnimationFrame(frame);
    Math.random=random(69513+id);
    time=0;place=id;quiet=true;light=1;dusk=null;saver=null;
    resetView();spawn();fit();
    eventAt=arrivalAt=shoalAt=secretAt=Infinity;
  }
  function step(seconds){
    for(let i=0;i<Math.round(seconds*20);i++)advance(.05);
  }
  function picture(width,height,rect=[0,0,w,h]){
    paint();
    const tile=document.createElement('canvas');
    tile.width=width;tile.height=height;
    const sx=canvas.width/w,sy=canvas.height/h;
    tile.getContext('2d').drawImage(canvas,rect[0]*sx,rect[1]*sy,rect[2]*sx,rect[3]*sy,0,0,width,height);
    return tile;
  }
  window.habitatLighting=()=>{
    function luminance(){
      const tile=picture(96,54);
      const rgba=tile.getContext('2d').getImageData(0,0,tile.width,tile.height).data;
      let total=0;
      for(let j=0;j<rgba.length;j+=4){
        total+=.2126*rgba[j]+.7152*rgba[j+1]+.0722*rgba[j+2];
      }
      return total/(tile.width*tile.height);
    }
    return habitats.map((habitat,id)=>{
      visit(id);
      const day=luminance();
      light=3;backdrop();
      return {id,day,night:luminance()};
    });
  };
  window.testAnglerAndCrab=()=>{
    visit(2);
    const angler=animals.find(a=>a.id===8);
    let still=0;
    for(let i=0;i<1800;i++){
      const {x,y,phase}=angler;advance(.05);
      const displacement=Math.hypot((angler.x-x)*w,(angler.y-y)*h);
      still=displacement<.075*unit?still+.05:0;
      if(still>1.5||angler.phase<=phase)throw Error('Anglerfish stopped moving');
    }
    visit(3);
    const crab=animals.find(a=>a.id===20),previous=c;
    const surface=document.createElement('canvas');
    surface.width=w;surface.height=h;c=surface.getContext('2d',{willReadFrequently:true});
    function area(){
      c.clearRect(0,0,w,h);drawFloorAnimals([mesh(crab)]);
      const side=Math.ceil(120*unit);
      const pixels=c.getImageData(Math.floor(crab.x*w-side/2),Math.floor(crab.base*h-side/2),side,side).data;
      let sum=0;for(let i=3;i<pixels.length;i+=4)sum+=pixels[i];
      return sum;
    }
    try{
      const full=area(),threat={id:9,x:crab.x,y:crab.y,scale:3};
      crab.route={next:crab.x,restUntil:100,stops:0,previous:crab.x,stride:0,seekingCover:true};
      const walk=group=>aquariumReef.walk(crab,group,0,.05,w,h,unit,0,ground,floorSites);
      for(let i=0;i<60;i++)walk([crab,threat]);
      let last=area();
      if(last||!full)throw Error('Burrow did not conceal the crab');
      crab.cleaning=true;
      for(let i=0;i<72;i++){
        walk([crab]);
        if(i%2!==1)continue;
        const visible=area();
        if(Math.abs(visible-last)>full*.22)throw Error('Crab popped through sand');
        last=visible;
      }
      if(last<.96*full)throw Error('Crab did not fully emerge');
    }finally{c=previous}
  };
  window.testBuriedRock=()=>{
    visit(3);
    const crab=animals.find(a=>a.id===20),inset=aquariumReef.bankInset(crab.origin,unit);
    const stone=ground.stones.find(s=>s.burial>inset+3*unit&&s.right-s.left>32*unit&&s.left>0&&s.right<w);
    if(!stone)throw Error('Missing foreground rock for shore test');
    const before=c,layer=document.createElement('canvas');
    layer.width=w;layer.height=h;c=layer.getContext('2d',{willReadFrequently:true});
    try{
      const px=stone.left+(stone.right-stone.left)*stone.split;
      const base=stone.yl+(stone.yr-stone.yl)*stone.split;
      const top=base-stone.rise;
      const x=Math.floor(px),y=Math.ceil(base+6*unit),above=Math.floor(top-3*unit);
      function sample(depth){
        c.clearRect(0,0,w,h);c.save();
        clipNearStones(px,25*unit,depth);
        c.fillRect(x,above,1,y-above+1);c.restore();
        return [above,y].map(row=>c.getImageData(x,row,1,1).data[3]);
      }
      // Isolate this actual stone so another one cannot hide a gap in its mask.
      const stones=ground.stones;ground.stones=[stone];
      try{
        const [clear,buried]=sample(inset),[,near]=sample(stone.burial+5*unit);
        if(!clear||buried||!near)throw Error('Invalid occlusion below the exposed rock face');
      }finally{ground.stones=stones}
    }finally{c=before}
  };
  window.testCrossing=()=>{
    visit(1);
    const surface=()=>{const c=document.createElement('canvas');c.width=260;c.height=160;return c.getContext('2d')};
    const back=mesh(animals.find(a=>a.id===27)),front=mesh(animals.find(a=>a.id===28));
    Object.assign(back,{x:125,y:73,z:-1,yaw:.28,scale:1.44});
    Object.assign(front,{x:143,y:81,z:1,yaw:Math.PI-.30,scale:1.64});
    back.animal={depth:-.003};front.animal={depth:.003};
    const alone=a=>{
      const g=surface();models.draw(g,260,160,[{...a,animal:undefined}]);
      return g.getImageData(0,0,260,160).data;
    };
    const far=alone(back),near=alone(front);
    const g=surface();
    function check(expected){
      g.clearRect(0,0,260,160);models.draw(g,260,160,[back,front]);
      const pixels=g.getImageData(0,0,260,160).data;
      let shared=0,wrong=0;
      for(let i=0;i<pixels.length;i+=4){
        if(far[i+3]!==255||near[i+3]!==255||Math.abs(far[i]-near[i])<48)continue;
        shared++;
        if(Math.abs(pixels[i]-expected[i])>12)wrong++;
      }
      if(shared<100||wrong/shared>.03)throw Error('Interleaved shark and Garibaldi faces: '+wrong+'/'+shared);
    }
    check(near);
    back.animal.depth=.02;back.z=6;front.animal.depth=-.02;front.z=-6;
    check(near);
    back.x=-150;models.draw(g,260,160,[back,front]);back.x=125;
    check(far);
  };
  window.testSeahorseGrip=()=>{
    const layer=document.createElement('canvas');
    const g=layer.getContext('2d',{willReadFrequently:true});
    for(const id of [6,9]){
      visit(id);layer.width=w;layer.height=h;
      const horses=animals.filter(a=>a.id===22);
      if(horses.length!==(id===6?1:2))throw Error('Missing resident seahorse');
      for(const flow of [-1,0,1]){
        current.force=flow;
        for(let i=0;i<80;i++){
          time+=.05;
          for(const a of horses){
            walkFloor(a,.05);
            const [x,y]=aquariumModels.seahorseGrip(mesh(a));
            if(Math.hypot(x-a.gripX,y-a.gripY)>.002)throw Error('Detached seahorse tail');
            if(i%20)continue;
            g.clearRect(0,0,w,h);
            aquariumReef.refuge(g,a,w,h,unit,ground,time,flow,polygon,place);
            if(!g.getImageData(Math.floor(x),Math.floor(y),1,1).data[3])throw Error('Missing support inside tail curl');
          }
        }
      }
    }
  };
  window.testMeadow=()=>{
    visit(9);
    const layers=new Set(),draw=aquariumReef.drawMeadowGrass;
    aquariumReef.drawMeadowGrass=(g,patches,...args)=>{
      layers.add(patches);draw(g,patches,...args);
    };
    try{paint()}finally{aquariumReef.drawMeadowGrass=draw}
    for(const patches of [meadow.rear,meadow.middle]){
      if(!layers.has(patches)||patches.length<2)throw Error('Missing live meadow layer');
      function sample(t,flow){
        const roots=[],tips=[];
        let vertex=0;
        draw({beginPath(){vertex=0},moveTo(x,y){roots.push([x,y])},
          lineTo(x,y){if(++vertex===2)tips.push(x)},fill(){}},patches,t,flow);
        return {roots,tips};
      }
      const calm=sample(0,0),later=sample(2,0),left=sample(0,-1),right=sample(0,1);
      if(JSON.stringify(calm.roots)!==JSON.stringify(later.roots)||
         JSON.stringify(left.roots)!==JSON.stringify(right.roots))throw Error('Drifting meadow roots');
      if(!later.tips.every((x,i)=>Math.abs(x-calm.tips[i])>.000001&&left.tips[i]<right.tips[i]))
        throw Error('Stationary meadow blade or reversed current');
    }
  };
  window.sceneViews=(tw,th)=>{
    const sheet=document.createElement('canvas');
    // Row-major habitat order is the same at each display size.
    const cols=th>tw?7:3;
    sheet.width=cols*tw;sheet.height=Math.ceil(habitats.length/cols)*th;
    const g=sheet.getContext('2d');
    for(let id=0;id<habitats.length;id++){
      visit(id);step(2);
      for(const animal of animals.filter(a=>a.floor)){
        const foot=animal.base*h;
        const groundX=animal.id===22?animal.origin:animal.x;
        const edge=aquariumReef.edgeHeight(ground,groundX*w);
        const crawler=animal.id===17||animal.id===20;
        const onStone=crawler&&ground.stones?.some(s=>s.left<animal.x*w&&s.right>animal.x*w&&Math.abs(s.burial-aquariumReef.bankInset(animal.origin,unit))<=3*unit);
        if(!Number.isFinite(foot)||(foot<edge&&!onStone)||foot>edge+11*unit)throw Error('Detached floor path in habitat '+id);
        const rock=id===9?terrain.canvas:front;
        const px=Math.floor(groundX*rock.width),py=Math.floor(animal.base*rock.height);
        if(rock.getContext('2d').getImageData(px,py,1,1).data[3]<250)throw Error('Unsupported floor animal in habitat '+id);
      }
      g.drawImage(picture(tw,th),(id%cols)*tw,Math.floor(id/cols)*th);
    }
    return {count:habitats.length,png:sheet.toDataURL()};
  };
  window.detailViews=()=>{
    visit(3);
    const sheet=document.createElement('canvas');
    const tw=216,th=148,cols=4;
    sheet.width=tw*cols;sheet.height=th*5;
    const g=sheet.getContext('2d');
    // Inspect both pennants at their actual mastheads, with rigging and deck.
    const scale=Math.min(w/810,h/600);
    for(const [i,[ox,oy,magnification]] of [[-227,-286,1.8],[177,-286,1.8],[0,-174,.63],[0,-45,.45]].entries()){
      const x=w*.47+scale*(ox*Math.cos(.128)+oy*Math.sin(.128));
      const y=h*.735+scale*(oy*Math.cos(.128)-ox*Math.sin(.128));
      const cw=tw*scale/magnification,ch=th*scale/magnification;
      g.drawImage(picture(tw,th,[x-cw/2,y-ch/2,cw,ch]),i*tw,0);
    }
    // A turn and a fin beat of an anglerfish and a ray, in their own habitats.
    for(const [row,id,habitat] of [[1,8,2],[2,4,1],[4,5,4]]){
      visit(habitat);
      const a=animals.find(a=>a.id===id);
      animals=[a];a.x=a.y=.5;
      for(let i=0;i<cols;i++){
        a.yaw=[.12,.8,1.58,2.9][i];a.phase=i*Math.PI/2;a.bend=.32;
        const cw=(id===4?155:118)*a.scale*unit,ch=cw*th/tw;
        g.drawImage(picture(tw,th,[w/2-cw/2,h/2-ch/2,cw,ch]),i*tw,row*th);
      }
    }
    // A distant whale shark crosses the actual pillars of the sunken city.
    visit(4);visitor(10);
    const shark=animals.find(a=>a.id===10);
    animals=[shark];shark.anchor=.54;
    for(let i=0;i<cols;i++){
      time=shark.visit+shark.lifetime*(.32+i*.075);visitRoute(shark);
      const cw=w*.42,ch=cw*th/tw;
      g.drawImage(picture(tw,th,[shark.x*w-cw/2,shark.y*h-ch*.32,cw,ch]),i*tw,th*3);
    }
    return sheet.toDataURL();
  };
  window.finViews=()=>{
    const sheet=document.createElement('canvas'),tw=270,th=155;
    sheet.width=3*tw;sheet.height=2*th;
    const g=sheet.getContext('2d');
    const samples=[[0,0],[3,29],[2,8],[6,33],[10,44],[1,4]];
    for(const [i,[habitat,id]] of samples.entries()){
      visit(habitat);
      const a=animals.find(a=>a.id===id)||create(id,.5,.5,1,1,0);
      animals=[];
      const x=i%3*tw,y=Math.floor(i/3)*th;
      g.drawImage(picture(tw,th,[.26*w,.23*h,.48*w,.56*h]),x,y);
      const actor={...mesh(a),phase:1.75,yaw:i%2?.44:Math.PI-.29,drive:.48,
        pitch:-.04,roll:id===4?-.85:-.25,bend:.22,scale:1};
      const box=aquariumModels.bounds(actor);
      const size=Math.min((tw-32)/box.width,(th-24)/box.height);
      Object.assign(actor,{scale:size,x:x+tw/2-box.x*size,y:y+th/2-box.y*size});
      models.draw(g,sheet.width,sheet.height,[actor]);
    }
    return sheet.toDataURL();
  };
  window.testEncounters=()=>{
    visit(0);
    const sheet=document.createElement('canvas'),tw=300,th=168;
    sheet.width=3*tw;sheet.height=2*th;
    const g=sheet.getContext('2d');
    function record(col,row,area){
      g.drawImage(picture(tw,th,area),col*tw,row*th);
    }
    const ledge=animals.find(a=>a.id===19);
    const reefArea=[Math.max(0,ledge.origin*w-160*unit),ledge.base*h-147*unit,300*unit,168*unit];
    record(0,0,reefArea);
    let joined=false,served=false,released=false,nearest=Infinity,serviceFrames=0;
    for(let i=0;i<2000;i++){
      advance(.05);
      joined||=station.active();
      const host=animals.find(a=>a.id===19);
      const client=animals.find(a=>station.owns(a));
      if(client)nearest=Math.min(nearest,Math.hypot((client.x-host.x)*w,(client.y-host.y)*h)/unit);
      if(host.cleaning&&++serviceFrames===40)record(1,0,reefArea);
      served||=host.cleaning===true&&client?.behaviour==='cleaning';
      if(served&&!station.active()){released=!host.cleaning;break}
    }
    step(3);record(2,0,reefArea);
    visit(3);beginEvent('current');event.direction=1;record(0,1);
    const snappers=animals.filter(a=>a.id===30);
    const seen=new Set(),ends=new Map();
    for(let i=0;i<650;i++){
      advance(.05);
      if(i===340)record(1,1);
      for(const a of snappers){
        if(a.behaviour==='lee')seen.add(a);
        else if(seen.has(a)&&!ends.has(a))ends.set(a,time);
      }
    }
    record(2,1);
    return {png:sheet.toDataURL(),joined,served,released,nearest,sheltering:seen.size,releasedSchool:ends.size,
      spread:Math.max(...ends.values())-Math.min(...ends.values())};
  };
  window.testWreckFormation=()=>{
    for(const direction of [-1,1]){
      visit(3);Math.random=random(200);spawn();
      eventAt=arrivalAt=shoalAt=secretAt=Infinity;
      habitatMenu();el('.happenings [data-event="current"]').click();event.direction=direction;
      const fish=animals.filter(a=>a.id===30);
      const hidden=new Set(),crossing=new Set(),emerging=new Set();
      let settledWidth=0;
      for(let i=0;i<1200;i++){
        const previous=fish.map(a=>[a.x,a.y,!!a.underCover]);
        advance(.05);
        for(const [j,a] of fish.entries()){
          const [px,py,rear]=previous[j];
          if(!a.passage&&Math.hypot((a.x-px)*w,(a.y-py)*h)>8*unit)throw Error('Snapper jumped');
          const points=[-1,0,1].map(side=>behindScenery(a.x*w+side*22*unit*a.scale,a.y*h));
          if(rear!==!!a.underCover&&points.some(Boolean))throw Error('Layer switch against solid scenery');
          if(!a.underCover)continue;
          if(points.some(Boolean)&&!points.every(Boolean))(hidden.has(a)?emerging:crossing).add(a);
          if(points.every(Boolean)&&crossing.has(a))hidden.add(a);
        }
        if(Math.abs(current.force)>.65&&fish.every(a=>a.behaviour==='lee')){
          const xs=fish.map(a=>a.x*w/unit);
          settledWidth=Math.max(...xs)-Math.min(...xs);
        }
      }
      if(settledWidth<90)throw Error('Snappers failed to spread along the wreck: '+settledWidth);
      if(hidden.size<2||emerging.size<2||fish.some(a=>a.underCover))throw Error('Incomplete wreck passage: '+[w,h,hidden.size,emerging.size]);
    }
  };
  window.testBottomLife=()=>{
    visit(0);
    const hermit=animals.find(a=>a.id===17);
    let lo=hermit.x,hi=lo,paused=false,fine=false,coarse=false;
    for(let i=0;i<2400;i++){
      advance(.05);lo=Math.min(lo,hermit.x);hi=Math.max(hi,hermit.x);
      paused||=hermit.route.stops>1&&hermit.route.stride===0;
      fine||=grains.some(p=>!p.coarse);coarse||=grains.some(p=>p.coarse);
    }
    const grain={x:.5,y:.6,age:0,life:2,vx:0,vy:0,coarse:false,size:1};
    grains=[grain];current.force=1;driftGrains(.1);
    const follows=grain.x>.5;current.force=-1;driftGrains(.1);
    const reverses=Math.abs(grain.x-.5)<.00001;
    visit(11);step(65);
    const dry=grains.length===0&&animals.find(a=>a.id===20).route.stops>1;
    return {range:hi-lo,paused,fine,coarse,follows,reverses,dry};
  };
  window.testRefuges=()=>{
    const result=[];
    for(const id of [0,3,6]){
      visit(id);
      const prey=animals.filter(a=>!a.floor&&[0,1,2,29,30,33,34].includes(a.id));
      const pike=create(9,.5,.5,2.2,1,0);pike.visit=0;pike.lifetime=10000;
      animals.push(pike);
      const sites=new Set(),release=new Set();
      let behind=false,leap=0;
      for(let i=0;i<1700;i++){
        if(i<660){pike.dir=1;pike.visit=time-4999;pike.anchor=.5}
        if(i===660)animals=animals.filter(a=>a!==pike);
        const before=prey.map(a=>[a.x,a.y]);
        advance(.05);
        for(const [j,a] of prey.entries()){
          const site=shelterSites[a.shelter];
          if(!site||a.shelterUntil<=time)continue;
          if(i===660)release.add(a.shelterUntil);
          sites.add(a.shelter);
          leap=Math.max(leap,Math.hypot((a.x-before[j][0])*w,(a.y-before[j][1])*h)/unit);
          const near=Math.hypot((a.x-site.x)*w,(a.y-site.y)*h)<45*unit;
          behind||=near&&behindScenery(a.x*w,a.y*h);
        }
      }
      result.push({id,sites:sites.size,behind,release:release.size,leap,clear:prey.every(a=>!(a.shelterUntil>time||a.underCover))});
    }
    return result;
  };
  window.testTour=()=>{
    visit(0);
    saver={period:60,elapsed:56,config:{period:60,spots:[0,1],times:[]},pan:false};
    eventAt=0;arrivalAt=0;advance(.05);
    const blocked=!event&&!animals.some(a=>a.visit!==undefined);
    // An encounter already in progress may finish before the hard limit.
    event={type:'glow',start:time-17,duration:21};saver.elapsed=59;
    updateView(.05,1);
    const held=place===0;
    for(let i=0;i<155;i++){advance(.05);updateView(.05,.05)}
    const finished=place===1;
    visit(0);saver={period:60,elapsed:59,config:{period:60,spots:[0,1],times:[]}};
    event={type:'reefGlow',start:time,duration:132,long:true};
    for(let i=0;i<280;i++){advance(.05);updateView(.05,.05)}
    return {blocked,held,finished,capped:place===1};
  };
  window.fixedRoom=()=>{
    saver.period=60;saver.elapsed=37;
    const fits=roomFor(21);
    saver.elapsed=40;
    return {fits,overruns:roomFor(21)};
  };
}
async function compare(page,name,url){
  const filename=name+'.png',bytes=Buffer.from(url.split(',')[1],'base64');
  fs.writeFileSync(path.join(out,filename),bytes);
  if(update){fs.writeFileSync(path.join(reference,filename),bytes);return}
  const prior=fs.readFileSync(path.join(reference,filename));
  if(prior.equals(bytes))return;
  const delta=await page.evaluate(async([first,second])=>{
    async function pixels(src){
      const img=new Image();img.src=src;await img.decode();
      const c=document.createElement('canvas');c.width=img.width;c.height=img.height;
      const g=c.getContext('2d');g.drawImage(img,0,0);
      return g.getImageData(0,0,c.width,c.height);
    }
    const a=await pixels(first),b=await pixels(second);
    if(a.width!==b.width||a.height!==b.height)return 1;
    // Local windows catch a detached small fin even on a large contact sheet.
    let worst=0;
    for(let y=0;y<a.height;y+=24)for(let x=0;x<a.width;x+=24){
      let changed=0,count=0;
      for(let j=y;j<Math.min(y+24,a.height);j++)for(let i=x;i<Math.min(x+24,a.width);i++){
        const p=4*(j*a.width+i);
        if([0,1,2,3].some(k=>Math.abs(a.data[p+k]-b.data[p+k])>22))changed++;
        count++;
      }
      worst=Math.max(worst,changed/count);
    }
    return worst;
  },['data:image/png;base64,'+prior.toString('base64'),url]);
  assert.ok(delta<=.08,`${name} differs locally by ${(delta*100).toFixed(1)}%; inspect ${path.join(out,filename)}`);
}
const browser=await chromium.launch({args:['--enable-unsafe-swiftshader','--use-angle=swiftshader']});
try{
  const page=await browser.newPage({offline:true,viewport:{width:960,height:540},deviceScaleFactor:1});
  await page.clock.setFixedTime(new Date('2026-12-10T12:00:00'));
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  const script=fs.readFileSync(path.join(root,website?'assets/js/aquarium/aquarium.js':'js/aquarium.js'),'utf8');
  assert.match(script,/\}\)\(\);\s*$/);
  await page.route('**/aquarium.js*',r=>r.fulfill({contentType:'application/javascript',body:script.replace(/\}\)\(\);\s*$/,()=>`(${installChecks})();})();`)}));
  const entry=pathToFileURL(path.join(root,website?'aquarium.html':'index.html')).href;
  await page.goto(entry+(website?'?lang=en#aquarium':'?mode=desktop&lang=en'));
  await page.waitForSelector('#tank[open] .water');
  const behaviour=await page.evaluate(()=>testEncounters());
  await compare(page,'encounters',behaviour.png);
  delete behaviour.png;
  console.log(behaviour);
  assert.ok(behaviour.joined&&behaviour.served&&behaviour.released&&behaviour.nearest<56);
  assert.ok(behaviour.sheltering>=2&&behaviour.releasedSchool===behaviour.sheltering&&behaviour.spread>.3);
  assert.deepEqual(await page.evaluate(()=>testTour()),{blocked:true,held:true,finished:true,capped:true});
  await page.evaluate(()=>testAnglerAndCrab());
  await page.evaluate(()=>testCrossing());
  await page.evaluate(()=>testMeadow());
  const bottom=await page.evaluate(()=>testBottomLife());
  assert.ok(bottom.range>.12&&bottom.paused&&bottom.fine&&bottom.coarse&&bottom.follows&&bottom.reverses&&bottom.dry,JSON.stringify(bottom));
  for(const r of await page.evaluate(()=>testRefuges())){
    assert.ok(r.sites>=1&&r.behind&&r.release>=2&&r.leap<10&&r.clear,JSON.stringify(r));
  }
  console.log('Bottom routes, sediment and scenery refuges passed');
  for(const [name,width,height,tw,th] of [['landscape',960,540,320,180],['portrait',390,780,150,300],['ultrawide',1512,540,392,140]]){
    await page.setViewportSize({width,height});
    await page.evaluate(()=>testSeahorseGrip());
    await page.evaluate(()=>testBuriedRock());
    await page.evaluate(()=>testWreckFormation());
    const result=await page.evaluate(([w,h])=>sceneViews(w,h),[tw,th]);
    assert.equal(result.count,13);
    await compare(page,name,result.png);
    if(name==='landscape'){
      await compare(page,'details',await page.evaluate(()=>detailViews()));
      await compare(page,'fins',await page.evaluate(()=>finViews()));
    }
    console.log(name,'passed');
  }
  for(const {id,day,night} of await page.evaluate(()=>habitatLighting())){
    assert.ok(night<day*.96,`Habitat ${id}: day ${day.toFixed(2)}, night ${night.toFixed(2)}`);
  }
  console.log('Day and night lighting passed for all habitats');
  if(!website){
    await page.goto(entry+'?mode=saver&lang=en');await page.waitForSelector('#tank[open] .water');
    assert.deepEqual(await page.evaluate(()=>fixedRoom()),{fits:true,overruns:false});
  }
  assert.deepEqual(errors,[]);
}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
