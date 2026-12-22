// The same animal occupies a given home range on every visit. Never use
// random appearance for a named individual or recycle a passing fish's name.
const aquariumEncounters=(()=>{
  const {sin,cos,PI}=Math;
  const names={
    sardines:['Sardinenzug','Sardine run'],pod:['Delfinfamilie','Dolphin family'],
    passage:['Schildkrötenwanderung','Turtle migration'],reefGlow:['Leuchtendes Riff','Luminous reef']
  };
  const options=place=>place===0?['reefGlow','passage']:place===9?['passage']:place===10?['sardines','pod']:[];
  const eventNames={...aquariumLife.names,...names,
    glow:['Leuchtendes Plankton','Glowing plankton'],jellies:['Quallenwanderung','Jelly migration'],
    current:['Strömung','Ocean current'],rain:['Regenschauer','Rain shower'],
    whale:['Walsichtung','Whale sighting']
  };
  // The first location is the default when following a field guide hint.
  const barracudaPlaces=[0,3,6]; // Reef, shipwreck and mangroves.
  const guests={
    23:{places:[9],scale:3.1,y:.59,duration:46},
    24:{places:[10],scale:2.55,y:.32,duration:27,school:26},
    25:{places:[10],scale:3.4,y:.61,duration:39,school:26},
    41:{places:[10],scale:1.55,y:.53,duration:25,school:44},
    42:{places:[10],scale:1.82,y:.34,duration:28,school:44},
    43:{places:[10],scale:2.21,y:.46,duration:33,school:44},
    48:{places:[10],encounter:'sardines'},
    9: {places:barracudaPlaces,scale:2.1,y:.46,duration:24},
    10:{places:[0,4],distant:true,scale:4.9,y:.33},
    11:{places:[3,1,4,8,11],scale:1.58,y:.79,duration:42},
    12:{places:[4],scale:2.1,y:.25,light:'evening'},
    13:{places:[2],distant:true,scale:7.3,y:.35},
    14:{places:[2],scale:3.55,y:.55,light:'night'},
    15:{places:barracudaPlaces,scale:2.4,y:.49,light:'night',duration:24}
  };
  // Match the field guide's local filter. Colour variants with the same
  // scientific name share a species, even if they have separate journal IDs.
  function belongsTo(id,place){
    if(guests[id])return guests[id].places.includes(place);
    return aquariumWorld.layouts[place].some(row=>row[0]===id)||
      !!aquariumReef.ledges[place]?.some(row=>row[0]===id);
  }
  function residentIds(place){
    const resident=new Map();
    aquariumWorld.species.forEach(([latin],id)=>{
      if(!guests[id]&&belongsTo(id,place)&&!resident.has(latin))resident.set(latin,id);
    });
    return [...resident.values()];
  }
  function eventOptions(place){
    const list=['glow','current'];
    if(![6,7,10].includes(place))list.push('jellies');
    if([0,1,3,6].includes(place))list.push('rain');
    if(belongsTo(13,place))list.push('whale');
    list.push(aquariumLife.types[place]);
    if(place===0)list.push('parade');
    return list.concat(options(place));
  }
  function identify(a,uid){
    let hash=17;
    for(const c of uid)hash=(Math.imul(hash,31)+c.charCodeAt(0))>>>0;
    a.uid=uid;
    a.tint=sin(hash*2.39);
    a.band=hash%3;
    a.temper=.84+.31*(.5+.5*cos(hash*4.44));
    a.scale*=1+.058*sin(hash*.91);
    a.phase+=hash%6;
  }
  function stage(event,create,animals,w,unit){
    const dir=event.dir=Math.random()<.5?1:-1;
    function enter(id,i,start,duration,y,size,depth){
      const a=create(id,dir>0?-2:3,y,Math.min(size,w*.006/unit),dir,34+i);
      identify(a,'guest-'+id+'-'+i);
      a.visit=event.start+start;a.lifetime=duration;a.depth=depth;a.journey=true;
      a.behaviour=id===24?'family':'travel';
      animals.push(a);
    }
    if(event.type==='pod'){
      enter(24,0,1,86,.32,2.52,.1);
      enter(24,1,12,86,.47,1.42,.34);
      enter(24,2,24,86,.36,2.3,-.25);
    }else if(event.type==='passage'){
      for(let i=0;i<5;i++)enter(3,i,1+i*10,82,[.32,.56,.19,.44,.63][i],1.3+(i%3)*.44,.32-.13*i);
    }else if(event.type==='sardines'){
      // Stagger the approaches to the bait ball off Baja California.
      enter(48,0,34,37,.39,2.26,.14);
      enter(48,1,68,35,.54,2.08,-.24);
    }
  }
  // Two loose shoals part locally around each marlin and close in its wake.
  function school(out,w,h,u,event,time,hunters,silver){
    const age=time-event.start,dir=-event.dir;
    for(let i=0;i<2;i++){
      const progress=(age-50-i*29)/96;
      aquariumLife.shoal(out,w,h,u,time,{group:7+i,dir,cx:.5+dir*progress*1.72,
        cy:.4+i*.11,span:.254-i*.04,height:.108-i*.018,
        count:Math.min(54,Math.max(28,Math.round(w/u/22)))-i*9,
        scale:.87-i*.1,alpha:.79*silver,hunters});
    }
  }
  // Only existing residents take part. Each habitat visit owns its own scene.
  function cleaningStation(){
    let next=0, client=null, shrimp=null, side=1, until=0, cleaning=false;
    function finish(now){
      if(shrimp){shrimp.cleaning=false;shrimp.client=null}
      shrimp=client=null;cleaning=false;
      next=now+38+Math.random()*34;
    }
    function reset(now){finish(now);next=now+9+Math.random()*9}
    function update(group,now,w,h,unit,day,room){
      if(client&&(client.target||client.shelterUntil>now||!day||now>=until))finish(now);
      if(!client&&now>=next&&day&&room){
        next=now+3;
        const host=group.find(a=>a.id===19&&a.floor&&a.hide<.45);
        if(!host)return;
        let best=340*unit;
        for(const a of group){
          if(![1,2].includes(a.id)||a.shoal||a.passage||a.target||a.shelterUntil>now||a.next>now)continue;
          const d=Math.hypot((a.x-host.x)*w,(a.y-host.y)*h);
          if(d<best){best=d;client=a}
        }
        if(client){
          shrimp=host;shrimp.client=client;client.cleanerLedge=host;
          side=client.x<host.x?-1:1;until=now+19;
        }
      }
      if(!client)return;
      const aim=goal(client,w,h,unit);
      if(!cleaning&&Math.hypot((aim.x-client.x)*w,(aim.y-client.y)*h)<15*unit){
        cleaning=shrimp.cleaning=true;until=now+5;
      }
    }
    function goal(a,w,h,unit){
      if(a!==client||!client)return null;
      // The client presents its lower flank just above the moving antennae.
      return {x:shrimp.x+side*15*a.scale*unit/w,y:shrimp.y-22*a.scale*unit/h,face:-side};
    }
    return {reset,update,goal,owns:a=>a===client,active:()=>!!client,serving:()=>cleaning};
  }
  function respondToWreckCurrent(a,flow,dt){
    if(a.id!==30||a.shoal)return;
    const previous=a.leeFlow||0;
    // Return to open water at different rates as the flow subsides.
    const response=Math.abs(flow)>Math.abs(previous)?1.8:.25+.2*(1+sin(a.offset));
    a.leeFlow=previous+(flow-previous)*(1-Math.exp(-response*dt));
  }
  function wreckShelter(a,w,h,sites,time){
    const flow=a.leeFlow||0;
    if(a.id!==30||a.shoal||a.passage||a.target)return null;
    // Spread along the sheltered flank; leave room for the entire school near either edge.
    const dir=Math.sign(flow);
    const threshold=.09+.10*(.5+.5*sin(a.offset));
    const weight=Math.min(1,Math.max(0,(Math.abs(flow)-threshold)*2.1));
    if(!weight)return null;
    const site=sites.find(p=>p.side===dir);
    if(!site)return null;
    const reach=1.95*site.r, margin=w*.14;
    const center=Math.max(margin+reach,Math.min(w-margin-reach,site.x-1.6*dir*site.r));
    const sway=sin(time*.36+a.offset);
    const x=center+reach*(a.leePosition??0)+site.r*.28*sway;
    // Follow the slope of the deck to a point inside the hull silhouette.
    const y=site.y+site.r*(1.04+.17*cos(time*.28+a.offset))-.129*(x-site.x);
    return {x:x/w,y:y/h,face:-dir,weight};
  }
  return {names,eventNames,eventOptions,guests,belongsTo,residentIds,identify,stage,school,cleaningStation,respondToWreckCurrent,wreckShelter};
})();
