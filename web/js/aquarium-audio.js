// Stillwater — an original 16-bar score in 6/4. All sounds are made locally.
function aquariumAudio(){
  'use strict';
  const key='bb.aquarium.audio.v1';
  const defaults={music:42,water:30,effects:48};
  const prefs={...defaults,muted:false};
  try{
    const saved=JSON.parse(localStorage.getItem(key));
    for(const k of Object.keys(defaults)){
      if(Number.isInteger(saved?.[k])&&saved[k]>=0&&saved[k]<=100)prefs[k]=saved[k];
    }
    prefs.muted=saved?.muted===true;
  }catch{}
  const muted=()=>prefs.muted||!(prefs.music||prefs.water||prefs.effects);
  const hz=n=>440*2**((n-69)/12);
  // Bass, sustained voices and the hand-played line (beat, MIDI pitch).
  const score=[
    [38,[54,57,64,69],[[.4,69],[1.9,76],[3,78],[4.5,73]]],
    [35,[54,57,62,69],[[.5,74],[2,69],[3.6,66]]],
    [31,[50,59,62,69],[[1,62],[2.5,69],[3,71],[5,74]]],
    [33,[52,57,62,71],[[.4,76],[2.5,69]]],
    [42,[52,57,61,68],[[.4,69],[1.9,76],[3,80],[4.5,81]]],
    [35,[50,57,61,66],[[.5,78],[2,73],[3.6,74],[5,69]]],
    [40,[50,55,59,66],[[1,67],[2.5,71],[4,78]]],
    [33,[52,57,61,71],[[.5,76],[2.5,73]]],
    [31,[50,54,59,69],[[.4,71],[1.9,74],[3,81],[4,78],[5,74]]],
    [38,[52,54,57,66],[[.5,76],[2,69],[4,66]]],
    [40,[50,55,59,66],[[.6,67],[2,71],[3,74],[4.5,76]]],
    [35,[50,54,61,69],[[1,73],[2.6,69]]],
    [31,[50,54,57,59],[[.4,69],[1.9,74],[3,78],[4.5,81]]],
    [42,[52,57,61,68],[[.6,80],[2,76],[3.6,73]]],
    [40,[50,55,59,66],[[.5,71],[2,67],[3.5,62],[5,66]]],
    [33,[52,57,62,69],[[.5,64],[2,69],[3.5,62]]]
  ];
  let ctx,bus,main,filter,colors,surf,noise,clock,fade;
  let onlyWater=false,weather=null,active=false,place=0,light='day',nextBar,bar,nextBubble,current,last={};
  const now=()=>ctx.currentTime;
  const gain=(to,value)=>{
    const g=ctx.createGain();g.gain.value=value;g.connect(to);return g;
  };
  const smooth=(param,v,time=.05)=>param.setTargetAtTime(v,now(),time);
  const pan=(to,x)=>{
    const p=ctx.createStereoPanner();p.pan.value=x;p.connect(to);return p;
  };
  function lowpass(to,f){
    const node=ctx.createBiquadFilter();node.type='lowpass';node.frequency.value=f;
    node.Q.value=.3;node.connect(to);return node;
  }
  function noiseBuffer(seconds,tail=false){
    const b=ctx.createBuffer(2,Math.round(seconds*ctx.sampleRate),ctx.sampleRate);
    for(let i=0;i<2;i++){
      const data=b.getChannelData(i);
      for(let k=0;k<data.length;k++){
        data[k]=(2*Math.random()-1)*(tail?(1-k/data.length)**4:1);
      }
    }
    return b;
  }
  // Each partial shares the same spatial position but has its own decay.
  function tone(to,t,f,duration,volume,x,attack,ratio=1){
    const osc=ctx.createOscillator(),v=gain(pan(to,x),0);
    osc.frequency.value=f;
    if(ratio!==1)osc.frequency.exponentialRampToValueAtTime(f*ratio,t+duration);
    v.gain.setValueAtTime(0,t);
    v.gain.linearRampToValueAtTime(volume,t+attack);
    v.gain.exponentialRampToValueAtTime(.00001,t+duration);
    v.gain.linearRampToValueAtTime(0,t+duration+.01);
    osc.connect(v);osc.start(t);osc.stop(t+duration+.02);
  }
  function swell(to,t,n,vol,x){
    const v=gain(pan(to,x),0);
    v.gain.setValueAtTime(0,t);
    v.gain.setTargetAtTime(vol,t,.85);
    v.gain.setValueAtTime(vol,t+4.6);
    v.gain.exponentialRampToValueAtTime(.0001,t+9.9);
    v.gain.linearRampToValueAtTime(0,t+10);
    for(const cents of [-4,4]){
      const o=ctx.createOscillator();o.frequency.value=hz(n);o.detune.value=cents;
      o.connect(v);o.start(t);o.stop(t+10.02);
    }
  }
  function playBar(i,t){
    const [root,chord,melody]=score[i];
    swell(filter,t,root,.047,0);
    chord.forEach((n,j)=>swell(filter,t+j*.11,n,.028-j*.003,[-.48,.35,-.19,.56][j]));
    // Phase-aligned layers allow a habitat change even during a long note.
    melody.forEach(([at,n],j)=>{
      const f=hz(n),start=t+at,x=.28*Math.sin(i+j*2);
      const v=[.155,.124,.145,.116,.094][j];
      tone(filter,start,f,5.4,v,x,.055);
      // Glassy mallet at the reef, felt keys in kelp, a low distant echo below.
      tone(colors[0],start,f*2.002,2.4,v*.4,x,.028);
      tone(colors[0],start,f*3.998,1.4,v*.16,x,.012);
      tone(colors[1],start,f*.5,4,v*.62,-x,.09);
      tone(colors[1],start,f*3,1.85,v*.16,x,.036);
      tone(colors[2],start+.46,f*.5,6.6,v*.63,-x,.55);
    });
    for(const [j,at] of [[0,0],[1,.77],[3,2.28],[2,3.8]]){
      tone(colors[1],t+at,hz(chord[j]),3.4,.064,j%2?.54:-.54,.035);
      // Soft bell overtones follow the existing harmony at Christmas Cove.
      const bell=hz(chord[j]+(j<2?24:12)),side=j%2?.34:-.34;
      tone(colors[3],t+at,bell,3.8,.064,side,.024);
      tone(colors[3],t+at,bell*2.013,1.55,.019,side,.015);
    }
  }
  function bubble(to,t,f,v,x){
    tone(to,t,f,.18,v,x,.006,2.05);
    tone(to,t,f*1.98,.075,v*.22,x,.003,1.5);
  }
  function ripple(t,x,volume,duration,cutoff){
    const s=ctx.createBufferSource(),v=gain(pan(bus.effects,x),0);
    s.buffer=noise;
    const lp=lowpass(v,cutoff);
    lp.frequency.exponentialRampToValueAtTime(220,t+duration);
    v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(volume,t+duration*.13);
    v.gain.exponentialRampToValueAtTime(.0001,t+duration);
    s.connect(lp);s.start(t,Math.random()*2,duration);
  }
  let habitat=0,nextAmbience=0,local,flowPan;
  function wash(t,x,end,duration,cutoff,amount){
    const src=ctx.createBufferSource(),stereo=pan(local,x),v=gain(stereo,0);
    stereo.pan.linearRampToValueAtTime(end,t+duration);
    v.gain.setValueAtTime(0,t);
    v.gain.linearRampToValueAtTime(amount,t+duration*.42);
    v.gain.exponentialRampToValueAtTime(.00001,t+duration);
    src.buffer=noise;src.loop=true;src.connect(lowpass(v,cutoff));src.start(t);src.stop(t+duration+.01);
  }
  function ambience(t){
    const x=Math.random()*1.34-.67;
    if(habitat===3){
      // A low timber creak, with the upper partial lagging behind.
      tone(local,t,122,2.4,.039,x,.32,.82);
      tone(local,t+.19,249,1.66,.018,x,.46,.86);
      wash(t,x,x*.83,2,460,.19);
    }else if(habitat===5){
      for(let i=0;i<4;i++)tone(local,t+i*.16,370+i*44,.83,.025/(1+i),x-i*.06,.036,.42);
      tone(local,t,103,3,.038,x,.27,.68);
    }else if(habitat===2){
      tone(local,t,118,6,.053,x,1.56,1.54);
      tone(local,t+2.55,177,4,.038,-x,1.1,.71);
    }else if(habitat===7){
      wash(t,x,x*.8,7.8,130,.62);
      tone(local,t,60,6,.037,x,1.6,.89);
    }else if(habitat===8){
      for(let i=0;i<3;i++)bubble(local,t+i*.38,410,.04/(i+1),i===1?-x:x);
    }else wash(t,x,-x,5.4,habitat===6?740:390,.115);
  }
  function passing(dir,whale,count){
    if(!ctx||!active||muted()||!prefs.water)return;
    const t=now();
    wash(t,-dir*.78,dir*.78,whale?22:16,whale?245:640,.09+.013*count);
    if(whale)tone(local,t+2,446,2.9,.026,-dir*.54,.64,1.33);
  }
  function tick(){
    const t=now();
    if(nextBar<t-.8)nextBar=t+.06;
    if(nextBar<t+.7){
      current={index:bar,start:nextBar};
      playBar(bar,nextBar);
      bar=(bar+1)%score.length;nextBar+=6;
    }
    if(t>=nextAmbience){
      ambience(t+.05);nextAmbience=t+14+Math.random()*19;
    }
    if(t>=nextBubble){
      const x=Math.random()*1.4-.7;
      const f=(300+Math.random()*320)*[1,.84,.64,.84][place];
      bubble(bus.water,t+.03,f,.044,x);
      if(Math.random()<.58)bubble(bus.water,t+.18,f*1.32,.027,x+.09);
      nextBubble=t+3.4+Math.random()*6.5;
    }
  }
  let sleepLevel=1;
  function mix(){
    if(!ctx)return;
    for(const k of Object.keys(defaults))smooth(bus[k].gain,onlyWater&&k!=='water'?0:prefs[k]/100);
    smooth(main.gain,active&&!muted()?.85*sleepLevel:0,.04);
  }
  function scene(index,mode){
    if(habitat!==index&&ctx&&local){
      const old=local;smooth(old.gain,0,.32);local=gain(bus.water,.92);
      nextAmbience=now()+4+Math.random()*6;
    }
    habitat=index;place=[0,1,2,1,0,2,1,2,2,0,1,1,3][index];light=mode;
    if(!ctx)return;
    const shade=mode==='night'?.58:mode==='evening'?.8:1;
    colors.forEach((node,i)=>smooth(node.gain,i===place?1:0,.54));
    smooth(filter.frequency,[3600,1960,1100,3100][place]*shade,.6);
    smooth(surf.frequency,[620,475,295,390][place]*shade,.8);
  }
  function build(){
    main=gain(ctx.destination,0);
    bus={music:gain(main,0),water:gain(main,0),effects:gain(main,0)};
    filter=lowpass(bus.music,1600);
    colors=[0,1,2,3].map(i=>gain(filter,i===place?1:0));
    // Short stereo room and a single, damped answering reflection.
    const room=ctx.createConvolver();
    room.buffer=noiseBuffer(3.2,true);
    filter.connect(room);room.connect(gain(bus.music,.64));
    const echo=ctx.createDelay(2);
    echo.delayTime.value=.75;filter.connect(echo);echo.connect(lowpass(gain(bus.music,.185),1250));
    noise=noiseBuffer(6);
    const sea=ctx.createBufferSource();sea.buffer=noise;sea.loop=true;
    surf=lowpass(gain(bus.water,.48),430);
    const hp=ctx.createBiquadFilter();hp.type='highpass';hp.frequency.value=100;
    sea.connect(hp);hp.connect(surf);sea.start();
    local=gain(bus.water,.92);
    flowPan=pan(bus.water,0);
    weather=gain(flowPan,0);
    sea.connect(lowpass(weather,1500));
    const tide=ctx.createOscillator();tide.frequency.value=.073;
    tide.connect(gain(surf.frequency,84));tide.start();
    bar=0;nextBar=now()+.04;nextBubble=now()+1.65;last={};
    nextAmbience=now()+4+Math.random()*6;
    scene(habitat,light);
  }
  function run(enabled){
    active=enabled;
    clearTimeout(fade);clearInterval(clock);
    if(active&&!muted()){
      try{
        if(!ctx){ctx=new AudioContext();build()}
        ctx.resume().catch(()=>{});
        tick();clock=setInterval(tick,250);
      }catch{dispose();return}
    }else if(ctx){
      fade=setTimeout(()=>ctx?.suspend().catch(()=>{}),240);
    }
    mix();
  }
  function dispose(){
    clearTimeout(fade);clearInterval(clock);
    ctx?.close().catch(()=>{});ctx=null;weather=null;
    main=filter=bus=colors=surf=noise=current=local=flowPan=null;
  }
  // A short, self-contained bubble pair. The aquarium mixer and score stay off.
  function entrance(){
    if(!window.AudioContext||muted()||!prefs.effects)return;
    let cue;
    try{
      cue=new AudioContext();
      const start=cue.currentTime+.008;
      for(const [delay,hz,level] of [[0,335,.16],[.09,508,.105]]){
        const osc=cue.createOscillator(),amp=cue.createGain(),t=start+delay;
        osc.frequency.setValueAtTime(hz,t);
        osc.frequency.exponentialRampToValueAtTime(hz*1.72,t+.085);
        amp.gain.setValueAtTime(0,t);
        amp.gain.linearRampToValueAtTime(level*prefs.effects/100,t+.006);
        amp.gain.exponentialRampToValueAtTime(.00001,t+.14);
        osc.connect(amp).connect(cue.destination);
        if(delay)osc.onended=()=>cue.close().catch(()=>{});
        osc.start(t);osc.stop(t+.15);
      }
      if(cue.state==='suspended')cue.resume().catch(()=>cue.close());
    }catch{cue?.close().catch(()=>{})}
  }
  function open(index,mode){
    if(ctx)dispose();
    scene(index,mode);
  }
  function close(){
    onlyWater=false;
    run(false);
    clearTimeout(fade);fade=setTimeout(dispose,240);
  }
  function set(k,value){
    if(k==='muted'&&!value&&!prefs.music&&!prefs.water&&!prefs.effects)Object.assign(prefs,defaults);
    prefs[k]=value;
    if(k!=='muted'&&value)prefs.muted=false;
    try{localStorage.setItem(key,JSON.stringify(prefs))}catch{}
    run(active);
  }
  function sound(name,pos=.5,id=0){
    if(!ctx||!active||muted()||!prefs.effects)return;
    const t=now()+.012,x=(pos-.5)*1.48;
    if(t-(last[name]??-1)<(name==='bite'?.13:.09))return;
    last[name]=t;
    const out=bus.effects;
    const index=current.index-(t<current.start&&current.start>1?1:0);
    const notes=score[(index+score.length)%score.length][1];
    const chime=(n,delay,v,d=1.8)=>{
      tone(out,t+delay,hz(n),d,v,x,.018);
      tone(out,t+delay,hz(n)*2.002,d*.55,v*.26,x,.012);
    };
    switch(name){
      case 'arrival':{
        const voices=[[0,2,3],[2,1],[1,3,2],[0,1,0],[3,2,0],[0,1,2,3],[1,2,1]];
        const low=id===13||id===14;
        (voices[id-10]??(id===24?[2,3,1]:[0,2])).forEach((k,i)=>chime(notes[k]+(low?-12:id===15?12:0),i*.54,.097,4.2));
        if(id===13||id===16){
          // A distant glissando with soft, irregular echolocation clicks.
          tone(out,t, id===13?105:372,4.8,.132,x,1.3,1.55);
          tone(out,t+1.6,id===13?167:570,4.8,.082,-x,.75,.66);
          for(let i=0;i<5;i++)bubble(out,t+2.7+i*.24,690+i*16,.028,x);
        }
        break;
      }
      case 'feed':
        ripple(t,x,.45,.5,2450);
        [410,600,490,810].forEach((f,i)=>bubble(out,t+i*.084,f*(.9+Math.random()*.2),.12-i*.014,x+(i-1)*.056));
        break;
      case 'bite':
        bubble(out,t,(220+Math.random()*160)/Math.sqrt(id),.092,x);
        break;
      case 'guest':
        ripple(t,x,.52,1.9,850);
        [0,1,2,3].forEach((k)=>chime(notes[k]+12,k*.33,.115,3.8));
        break;
      case 'discover':
        chime(notes[id%3]+12,0,.108);
        chime(notes[id%3+1]+12,.27,.12,2.7);
        break;
      case 'water':
        ripple(t,0,.52,1.65,1200);
        bubble(out,t+.23,310,.09,-.34);
        bubble(out,t+.42,445,.072,.15);
        break;
      case 'light':chime(notes[2]+(light==='night'?0:12),0,.085);break;
      case 'book':ripple(t,x,.24,.31,2050);chime(notes[1],0,.075,.95);break;
      case 'tap':bubble(out,t,510,.09,x);break;
    }
  }
  function environment(type,dir=1){
    if(!weather)return;
    smooth(weather.gain,type==='rain'?.34:type==='current'?.16:type==='tide'?.12:0,1.6);
    smooth(flowPan.pan,type==='current'||type==='tide'?dir*.42:0,2);
    if(type==='hold'){
      for(let i=0;i<12;i++)bubble(local,now()+.5+i*1.41,320+i%3*85,.041,(i%3-1)*.41);
    }else if(['eruption','floe','filaments'].includes(type))ambience(now()+.5);
  }
  function dim(value){
    if(value===sleepLevel)return;
    sleepLevel=value;
    if(main)smooth(main.gain,active&&!muted()?.85*value:0,.14);
  }
  function waterOnly(value){onlyWater=value;mix()}
  function tapStream(){
    if(!ctx||muted()||!ctx.createMediaStreamDestination)return null;
    const dest=ctx.createMediaStreamDestination(),source=main;
    source.connect(dest);
    return {track:dest.stream.getAudioTracks()[0],release(){source.disconnect(dest)}};
  }
  return {prefs,muted,entrance,open,close,scene,run,set,sound,environment,waterOnly,passing,tapStream,dim};
}
