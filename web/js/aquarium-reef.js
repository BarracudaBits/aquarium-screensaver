// Additional species, indexed after the original 17 so existing journals stay valid.
const aquariumReef=(()=>{
  const {sin,cos,PI}=Math;
  const entries=[
    ["Einsiedlerkrebs","Hermit crab","Pagurus sinuatus","10 cm","Australische Küsten","Australian coasts","Sein Schneckenhaus wandert mit ihm über den Fels. Bei Gefahr zieht er sich zurück.","It carries a shell across the rocks and retreats inside when disturbed.","https://australian.museum/learn/animals/crustaceans/hermit-crab/"],
    ["Ocker-Seestern","Ochre sea star","Pisaster ochraceus","15–25 cm","Felsküsten des Nordostpazifiks","Rocky shores of the northeast Pacific","Vergleiche seine Position nach einigen Minuten mit den Steinen rundherum.","Compare its position to the rocks around it after a few minutes.","https://aquarium.org/animals/ochre-sea-star/"],
    ["Weißband-Putzergarnele","Cleaner shrimp","Lysmata amboinensis","6,4 cm","Indopazifische Riffe","Indo-Pacific reefs","Ihre langen weißen Fühler verraten sie zwischen den Korallen. Sie putzt auch andere Fische.","Its long white antennae stand out against coral. It also cleans other fish.","https://www.georgiaaquarium.org/animal/hawaiian-cleaner-shrimp/"],
    ["Strandkrabbe","Shore crab","Carcinus maenas","6–10 cm","Küsten des Nordostatlantiks","Northeast Atlantic shores","Sie bewegt sich seitwärts. Die Größe bezieht sich auf die Breite des Panzers.","It walks sideways. Size refers to shell width.","https://www.wildlifetrusts.org/wildlife-explorer/marine/crustaceans/shore-crab"],
    ["Grüne Muräne","Green moray","Gymnothorax funebris","1,8 m","Felsriffe im Westatlantik","Western Atlantic reefs","Eine gelbliche Schleimschicht lässt ihre dunkle Haut grün erscheinen.","A yellowish coating gives its dark skin a green appearance.","https://www.floridamuseum.ufl.edu/discover-fish/species-profiles/green-moray/"],
    ["Linien-Seepferdchen","Lined seahorse","Hippocampus erectus","19 cm","Seegras im Westatlantik","Western Atlantic seagrass","Der gebogene Schwanz dient als Halt zwischen den Pflanzen.","Its curled tail anchors it among plants.","https://www.floridamuseum.ufl.edu/discover-fish/species-profiles/lined-seahorse/"],
    ["Dugong","Dugong","Dugong dugon","3 m","Seegraswiesen im Indopazifik","Indo-Pacific seagrass beds","Mit der abwärts gebogenen Schnauze weidet er Seegras ab.","It grazes seagrass with a downward-pointing muzzle.","https://australian.museum/learn/animals/mammals/dugong/"],
    ["Großer Tümmler","Bottlenose dolphin","Tursiops truncatus","2–4 m","Küstengewässer und Hochsee","Coastal and open waters","Die waagerechte Schwanzflosse bewegt sich auf und ab.","Its horizontal tail flukes move up and down.","https://www.fisheries.noaa.gov/species/common-bottlenose-dolphin"],
    ["Blauhai","Blue shark","Prionace glauca","3,8 m","Offener Ozean","Open ocean","Die schmalen Brustflossen und der blaue Rücken fallen schon von Weitem auf.","Look for long, narrow pectoral fins and a blue back.","https://australian.museum/learn/animals/fishes/blue-shark-prionace-glauca-linnaeus-1758/"],
    ["Pazifische Sardine","Pacific sardine","Sardinops sagax","30 cm","Östlicher Pazifik","Eastern Pacific","Beim gemeinsamen Wenden schimmern die Flanken eines ganzen Schwarms silbern.","The silver sides of a whole shoal catch the light as the fish turn.","https://www.fisheries.noaa.gov/species/pacific-sardine"]
  ];
  // Residents on short, local paths in front of the reef.
  const ledges=[
    [[19,.21],[17,.72]],[[18,.34],[20,.73]],[],[[20,.18],[21,.74]],[[19,.30],[21,.81]],[],
    [[20,.26],[22,.71]],[],[[19,.27]],[[22,.21],[18,.7],[22,.81]],[],[[21,.23],[20,.76]]
  ];
  function build(id,{point,tri,hull,oval,fin,cable,eyes,flankDepth,skinFin,forkTail,blade}){
    const ink=0x071e32,cream=0xffefbf;
    if(id===23||id===24){
      const cow=id===23,back=cow?0x768487:0x36688a,side=cow?0xa9b8ae:0x70b0ca;
      hull(cow?[[-42,0,0],[-38,3,4],[-28,6,6],[-8,12,12],[12,13,13],[25,10,9],[32,9,8,2],[36,4,5,7],[37,0,0,7]]:
        [[-41,0,0],[-35,3,3],[-16,6.6,6],[1,9,9],[18,8,8],[27,6.7,6,0],[32,3,3,2],[43,1.3,1.5,2],[44,0,0,2]],
        (i,v)=>v>.42?0xe3ede2:v<-.12?back:side);
      if(!cow)fin(back,0x45758b,[[-15,-6,0],[-9,-10,0],[-10,-19,0],[-3,-14,0],[3,-7,0]]);
      else oval(0x607a77,33,8,0,6,5,7);
      for(const d of [-1,1]){
        fin(back,side,[[-33,0,0],[-43,-1,16*d],[-49,0,21*d],[-44,1,6*d],[-42,0,0]]);
        fin(back,side,[[15,3,d*6],[11,7,d*6],[-2,15,d*18],[6,14,d*16],[17,5,d*6]]);
        if(!cow)cable([[27,4,d*5.7],[33,3,d*3],[43,2.4,d*1.6]],.48,ink);
      }
      eyes(cow?26:24,cow?0:1,cow?8.7:6.5,1.26,0x81d0dd);
    }else if(id===25||id===26){
      const shark=id===25,blue=shark?0x1d4b8b:0x1d8897;
      const sections=shark?[[-42,0,0],[-38,1.9,1.6],[-34,2.3,2],[-25,3,3],[-17,4.8,4.5],[-9,6.3,6],[10,8,7],[23,7,6],[34,4,4],[45,0,0,1]]:
        [[-21,0,0],[-16,2,2],[0,6,5],[12,5,4],[19,3,3],[23,0,0]];
      hull(sections,(i,v)=>v<-.32?blue:v<0?0x5caad0:v<.4?0xbbebf4:0xf2f9ee,10);
      if(shark)fin(blue,0x28598f,[[-31,0,0],[-44,-10,0],[-55,-19,0],[-46,-3,0],[-42,2,0],[-35,1,0]]);
      else forkTail(-17,10,8,0x3f7b9d,.48);
      if(shark){
        skinFin(false,[[-17,0,0],[-9,9.8,2.6],[10,0,0]],0x326c9f);
        skinFin(false,[[-34,0,0],[-25,3.8,1.9],[-17,0,0]],0x315e86);
      }
      else skinFin(false,[[-16,0,0],[0,4.6,4],[12,0,0]],0x498fa9);
      if(shark)fin(blue,0x356896,[[-32,0,0],[-39,7,0],[-47,12,0],[-43,-.5,0],[-37,-1,0]]);
      if(!shark)for(const d of [-1,1])fin(0x527f98,0xb6d5dc,[[10,1,3.6*d],[6,1,5.4*d],
        [0,3,7*d],[-1,4.7,7.5*d],[3,5,7*d],[9,2.8,3.6*d]],1);
      if(shark)for(const d of [-1,1]){
        // Swept pectorals. The first section sits inside the flank; the last closes at the tip.
        const finRows=[
          [[17,1,4*d],[8,3,4*d]],
          [[14,1.3,11*d],[5,4.6,11*d]],
          [[8,3,19*d],[.8,6,19*d]],
          [[-.5,5,24*d],[-4.8,6.6,24*d]],
          [[-7.5,6.2,26*d],[-7.5,6.2,26*d]]
        ];
        blade(blue,0x588aaa,finRows,[0,-1,0],.85,1);
        for(let i=0;i<5;i++){
          const x=14.5+i*2.15;
          cable([[x,-2,d*flankDepth(sections,x,-2,10)],[x-1,2,d*flankDepth(sections,x-1,2,10)]],.42,ink);
        }
      }
      eyes(shark?31:16,-.6,shark?4.65:3.3,shark?1.18:1.75,0xfce6ad);
    }else if(id===17||id===20){
      const hermit=id===17,body=hermit?0xf38147:0xcc5140;
      oval(body,hermit?7:0,1,0,hermit?10:14,8,hermit?9:17,hermit?33:0);
      if(hermit){
        hull([[-29,0,0,-12],[-20,8,8,-9],[-18,7,7,-8],[-12,14,13,-7],[-7,12,12,-7],[-3,15,15,-5],[6,11,12,-3],[6.5,8,9,-3],[-2,5,6,-5],[-3,0,0,-5]],(i,v)=>i>=7?0x503647:i===6?0xd89a70:[1,4].includes(i)?0xffc478:v<0?0xc47856:0x874763,10);
      }
      for(const d of [-1,1]){
        for(let i=0;i<(hermit?3:4);i++){
          const x=6-i*5+(hermit?6:0),z=(hermit?13:21)*d;
          cable([[x,3,z*.45],[x+3-i,-1,z],[x+4-i*4,12,z*1.25]],2.2,i%2?0xf78355:0xd85435,20+i);
        }
        const z=13*d,armJoint=hermit?34:24;
        cable([[7,2,z*.56],[16,6,z*1.35],[19,0,z]],2.8,body,armJoint);
        oval(0xff8252,21,-1,z,5,4,3,armJoint,6);
        for(const v of [-1,1])cable([[22,-1,z],[27,-1+v*3,z],[30,-3+v*2,z]],1.8,cream,armJoint);
        cable([[10,0,d*5],[14,-9,d*6]],1.7,body,24);
        oval(ink,14,-10,d*6,2.4,2.6,2.5,24,6);
        oval(cream,15,-11,d*6.9,1,1,1,24,5);
      }
    }else if(id===18){
      const top=point(0,-6,0),base=point(0,3,0);
      const rim=Array.from({length:10},(_,i)=>{
        const t=i*PI/5,r=i%2?10:30;
        return point(cos(t)*r,i%2?-1:2,sin(t)*r,25);
      });
      for(let i=0;i<10;i++){
        tri(top,rim[i],rim[(i+1)%10],i%2?0xfa9852:0xde5747);
        tri(base,rim[(i+1)%10],rim[i],0x913854);
        if(i%2===0)for(let j=1;j<=3;j++)oval(0xffcd86,j*6*cos(i*PI/5),-5.65+j*1.6,j*6*sin(i*PI/5),1,.88,1,25,5);
      }
    }else if(id===19){
      hull([[-24,0,0,7],[-17,4,3,4],[-8,5,4,-1],[5,7,6,-3],[14,5,5,-4],[23,0,0,-7]],(i,v)=>v<-.84?cream:v<0?0xf14b44:0xffb555,10);
      eyes(13,-6,4.2,2.1,cream);
      for(const d of [-1,1]){
        fin(0xe64242,0xffac73,[[-16,4,0],[-28,-1,d*6],[-29,11,d*5],[-19,7,0]]);
        cable([[14,-6,d*2],[24,-15,d*7],[34,-19,d*12],[45,-15,d*19]],.78,cream,26);
        for(let i=0;i<4;i++)cable([[8-4*i,0,d*4],[13-5*i,7,d*9],[16-7*i,12,d*12]],1.1,cream,20+i);
      }
    }else if(id===21){
      hull([[-37,0,0,19],[-31,5,4,14],[-16,8,6,9],[-9,9,7,1],[1,10,8,-6],[13,10,8,-10],[22,7,6,-10],[31,3,3,-8],[32,0,0,-8]],(i,v)=>v>.4?0xd4e695:v<-.45?0x9aca77:0x4f976d,12);
      // Low continuous fold follows the moray's curved back down to the tail.
      skinFin(false,[[-37,0,0],[-31,1.5,1],[-16,3,1],[-9,3.4,1],[1,2.2,.5],[13,0,0]],0x648e64);
      eyes(18,-12,6,2.4,0xffcb63);
      for(const d of [-1,1]){
        cable([[12,-5,d*7],[21,-4,d*6],[31,-7,d*2]],.94,ink,27);
        for(let i=0;i<7;i++)oval(0x356858,-16+4*i,6-i*2.7,d*(6+i*.25),1.2,1.3,1,0,5);
      }
    }else if(id===22){
      cable([[0,-15,0],[-5,-11,0],[-4,-3,0],[0,6,0],[-2,15,0],[-9,22,0],[-10,28,0],[-4,31,0],[1,28,0],[0,24,0],[-4,24,0]],4.8,0xe68c47,28);
      oval(0xffb74f,-1,1,0,8,12,5);
      oval(0xffca60,3,-17,0,9,7,6);
      cable([[6,-17,0],[11,-14,0],[21,-13,0]],3.2,0xffbb5c,0);
      eyes(6,-18,5,2.4,cream);
      for(const d of [-1,1])fin(0xda9453,0xffd791,[[-1,-17,4.8*d],[-4,-18,6*d],
        [-7,-17,8*d],[-7,-14,8*d],[-4,-13,6.8*d],[-1,-15,4.8*d]],1,.45);
      fin(0xe78042,cream,[[-5,-18,0],[-7,-28,0],[-2,-25,0],[1,-28,0],[5,-20,0]]);
      const fan=[[-6,-6,-4,8],[-10,-6,-8,7.5],[-13,-5,-11,6.6],[-15,-3,-12.5,4.7]]
        .map(([x,y,bx,by])=>[[x,y,0],[bx,by,0]]);
      blade(0xea714a,0xffdc77,fan,[0,0,1],.84,29);
      for(const d of [-1,1])for(let i=0;i<5;i++)cable([[-6,i*3-5,d*3],[1,i*3-4,d*5]],.7,cream,0);
    }
  }
  const bankInset=(origin,u)=>(5+5*cos(origin*37)**2)*u;
  const floorTravel=(w,u)=>Math.min(.096*w,52*u);
  // Sample the painted bank, including every corner between the two endpoints.
  function edgeRange(edge,left,right){
    const a=edgeHeight(edge,left),b=edgeHeight(edge,right);
    let min=Math.min(a,b),max=Math.max(a,b);
    for(let i=0;i<edge.length;i+=2){
      if(edge[i]>right)break;
      if(edge[i]>left){min=Math.min(min,edge[i+1]);max=Math.max(max,edge[i+1])}
    }
    return {min,max};
  }
  function starPatch(place,edge,w,u){
    const star=ledges[place]?.find(([id])=>id===18);
    if(!star)return ()=>false;
    const home=star[1]*w,travel=floorTravel(w,u),arm=38*u;
    const left=home-travel,right=home+travel,bank=edgeRange(edge,left,right);
    const foot=bankInset(star[1],u);
    return (x,y,reach,height)=>x+reach>=left-arm&&x-reach<=right+arm&&
      y>=bank.min+foot-arm&&y-height<=bank.max+foot+arm;
  }
  // Move an entire tuft along its own bank. A staggered search avoids stacking
  // displaced plants at the same two edges of the sea star's path.
  function plantSite(x,w,step,seed,fits){
    if(fits(x))return x;
    const stride=step*(.86+.28*Math.abs(sin(seed*8.13))),dir=Math.floor(seed)%2?1:-1;
    for(let d=stride;d<w+stride;d+=stride){
      for(const sign of [dir,-dir]){
        const candidate=Math.max(0,Math.min(w,x+sign*d));
        if(fits(candidate))return candidate;
      }
    }
    return x;
  }
  function footHeight(a,x,ground,u){
    // Use the rendered bank at the animal's feet, a little inside the edge.
    const inset=bankInset(a.origin,u),bed=edgeHeight(ground,x)+inset;
    if(a.id!==17&&a.id!==20)return bed;
    let foot=bed;
    for(const stone of ground.stones||[]){
      if(Math.abs(stone.burial-inset)>3*u||x<=stone.left||x>=stone.right)continue;
      const t=(x-stone.left)/(stone.right-stone.left);
      const ridge=t<stone.split?t/stone.split:t<.71?1-.32*(t-stone.split)/(.71-stone.split):.68*(1-t)/.29;
      const top=stone.yl+(stone.yr-stone.yl)*t-stone.rise*ridge;
      const contact=Math.min(1,t/.12,(1-t)/.12);
      foot=Math.min(foot,bed+(top+2*u-bed)*contact);
    }
    return foot;
  }
  function crawl(a,now,dt,w,u,sites,alarmed,sandSites){
    const hermit=a.id===17;
    if(!a.route)a.route={next:a.x,restUntil:now+1.5,stops:0,previous:a.x,stride:0};
    const route=a.route;
    route.stride=0;
    if(!dt||(!hermit&&a.burrow>0))return;
    if(!hermit&&alarmed&&!route.seekingCover){
      const cover=(sandSites?.length?sandSites:sites).filter(x=>x>.055&&x<.945&&Math.abs(x-a.origin)<.32);
      if(cover.length){
        route.previous=a.x;
        route.next=cover.reduce((best,x)=>Math.abs(x-a.x)<Math.abs(best-a.x)?x:best);
        route.seekingCover=true;route.restUntil=now;
      }
    }
    if(!alarmed)route.seekingCover=false;
    if(now<route.restUntil)return;
    const minStep=Math.min(.09,42*u/w);
    if(Math.abs(route.next-a.x)*w<1.5*u){
      if(route.seekingCover)return;
      // Stay within the local habitat. Pick among actual exposed stones or
      // breaks in the basalt slope, favouring the current direction of travel.
      const options=sites.filter(x=>x>.055&&x<.945&&Math.abs(x-a.origin)<(hermit?.49:.32)&&Math.abs(x-a.x)>minStep);
      if(!options.length)return;
      const turn=sin(a.offset+route.stops*2.39)>.62?-1:1;
      const direction=(Math.sign(a.x-route.previous)||a.dir)*turn;
      const reach=(hermit?135:73)*u/w*(1+.46*cos(route.stops*1.72+a.offset));
      const cost=x=>Math.abs(Math.abs(x-a.x)-reach)+(Math.sign(x-a.x)===direction?0:.20);
      route.previous=a.x;
      route.next=options.reduce((best,x)=>cost(x)<cost(best)?x:best);
      route.stops++;
      route.restUntil=now+(hermit?2.8:1.6)+(1+sin(a.offset+route.stops*3.7))*(hermit?2.1:1.3);
      return;
    }
    const distance=(route.next-a.x)*w,dir=Math.sign(distance);
    const heading=hermit?(dir>0?0:PI):(a.crabBearing??PI*.5)+.15*dir;
    const angle=Math.atan2(sin(heading-a.yaw),cos(heading-a.yaw));
    a.yaw+=Math.sign(angle)*Math.min(Math.abs(angle),dt*(hermit?2.3:2.9));
    const facing=hermit?Math.max(0,dir*cos(a.yaw)):1;
    const speed=(hermit?11:16)*u*(1-a.hide)**2*facing;
    route.stride=Math.min(Math.abs(distance),speed*dt);
    a.x+=dir*route.stride/w;
    a.dir=dir;
    a.phase+=route.stride/((hermit?4:3)*u*a.scale);
  }
  function walk(a,group,now,dt,w,h,unit,flow,ground,sites){
    const t=now-a.entered,home=a.origin;
    const alertRadius=a.id===17?78:132;
    const nearby=group.some(b=>b!==a.client&&!b.floor&&b.scale>1.45&&Math.hypot((b.x-a.x)*w,(b.y-a.y)*h)<unit*alertRadius);
    const alarmed=!a.cleaning&&(nearby||(!a.client&&sin(t*.19+a.offset)>(a.id===17?.977:.92)));
    const atCover=a.route?.seekingCover&&Math.abs(a.route.next-a.x)*w<2*unit;
    const hide=alarmed&&(a.id!==20||atCover);
    if(a.id===20){
      const progress=Math.max(0,Math.min(1,(a.burrow??0)+dt*(hide?1/2.4:-1/3.4)));
      a.burrow=progress;
      a.hide=progress*progress*(3-2*progress);
    }else a.hide+=(Number(hide)-a.hide)*(1-Math.exp(-dt*1.35));
    const k=unit*a.scale;
    a.behaviour=a.hide>.58&&[17,19,20,21].includes(a.id)?'hide':'explore';
    if(a.id!==17&&a.id!==20)a.phase+=dt*(a.id===18?.15:a.id===21?.7:2.6);
    const s=a.id===18?.009:.093,walk=sin(t*s+a.offset),dir=home<.5?1:-1;
    const offset=floorTravel(w,unit)/w;
    if(a.id!==17&&a.id!==20)a.x=home+offset*walk;
    a.y=-11*k/h;
    if(a.id===17||a.id===20){
      crawl(a,now,dt,w,unit,sites,alarmed,ground.sandSites);
      if(a.id===20)a.y+=a.hide*42*k/h;
    }else if(a.id===18){
      a.y=-3*k/h;a.yaw=t*.014;
    }else if(a.id===19){
      a.y-=k*(9+6*sin(1.3*t))/h;
      if(a.cleaning){a.phase+=dt*1.6;a.behaviour='cleaning'}
      a.y+=a.hide*34*k/h;

    }else if(a.id===21){
      a.x=home+dir*(.48-a.hide)*offset*.62;a.y=-(11-39*a.hide+5*walk)*k/h;
      a.angle=-.24+.12*sin(t*.71);
    }
    a.base=footHeight(a,a.x*w,ground,unit)/h;
    a.y+=a.base;
  }
  function holdSeahorse(a,t,dt,w,h,u,flow,ground,place,mesh){
    const rootX=a.origin*w,rootY=footHeight(a,rootX,ground,u),side=a.origin<.5?-1:1;
    const meadow=place===9;
    const bend=meadow?meadowBend(a.origin,.75,t,flow):0;
    a.gripX=rootX+u*(meadow?side*6+31*bend:side*13);
    a.gripY=rootY-u*(meadow?34-3*bend*bend:31);
    a.phase+=dt*1.1;
    a.angle=.12*sin((t-a.entered)*.92+a.offset)+flow*(meadow?.22:.13);
    a.behaviour='drift';a.base=rootY/h;
    // Rotate the animal about its grip. The curl and the plant now share one point.
    const actor=mesh(a);
    actor.x=actor.y=0;
    const [dx,dy]=aquariumModels.seahorseGrip(actor);
    a.x=(a.gripX-dx)/w;a.y=(a.gripY-dy)/h;
  }
  function refuge(g,a,w,h,u,ground,t,flow,poly,place){
    const x=w*a.origin,y=footHeight(a,x,ground,u);
    if(a.id===21){
      const d=a.origin<.5?1:-1;
      g.save();g.translate(x,y);g.scale(u*d,u);
      poly(g,'#0a1d2b',-26,1,-17,-4,2,-3,13,-1,22,-2,9,3,-8,5);
      g.restore();
    }
    if(a.id===22&&Number.isFinite(a.gripX)){
      const side=a.origin<.5?-1:1;
      const gx=(a.gripX-x)/u,gy=(a.gripY-y)/u;
      g.save();g.translate(x,y);g.scale(u,u);
      if(place===9){
        const bend=meadowBend(a.origin,.75,t,flow);
        // Flat, pointed ribbons with separate feet and the meadow's shared sway.
        for(const [root,height,lean,width,color] of [[-5,46,-16,2.4,'#19695e'],[4,53,18,2,'#227d6d']]){
          const tip=root+lean*side+height*bend;
          const mid=root+(tip-root)*.32;
          poly(g,color,root-width,1,mid-width*.7,-height*.55,tip,-height,mid+width*.7,-height*.55,root+width,1);
        }
        const mid=gx*.33;
        poly(g,'#398b76',-2.6,1,mid-2,-17,gx-1.15,gy,gx+3*side+5*bend,gy-10,
          gx+1.15,gy,mid+2,-17,2.6,1);
      }else{
        // A forked, exposed root with both feet in the bank and a short woody spur.
        g.scale(side,1);
        const grip=gx*side;
        poly(g,'#35483f',-30,2,-23,-10,-15,-19,-6,-22,3,-20,12,-10,20,2,
          14,2,7,-8,0,-15,-8,-16,-15,-12,-23,2);
        poly(g,'#655f49',-26,-4,-16,-17,-6,-22,3,-20,0,-18,-8,-18,-16,-14);
        poly(g,'#58604b',-4,-18,3,-24,grip-1.45,gy,grip+3,gy-5,
          grip+1.45,gy,6,-21,0,-16);
      }
      g.restore();
    }
  }
  function shadow(g,w,h,t,loc){
    const age=(t+loc*17)%137;
    if(age>21||![0,1,3,4,6,9,10,11].includes(loc))return;
    const course=age*.32+loc*.74;
    const {mantaMotion}=aquariumModels;
    const phase=age*mantaMotion.beat(.18)+loc*.8;
    const fin={lift:0,span:0};
    function wing(x,span){
      mantaMotion.fin(phase,x*.55,span*44/73,fin);
      const shortening=span-fin.span*73/44;
      return [x+fin.lift*.32,span-1.6*shortening];
    }
    const tip=wing(-74,73),shoulder=wing(27,60);
    const trail=sin(age*.82-1.9);
    g.save();
    g.translate((age/21*1.76-.38)*w,(.123+.016*sin(course))*h);
    g.rotate(Math.atan2(.016*h*.32*cos(course),w*1.76/21));
    const size=Math.min(w/550,h/240);
    g.scale(size,size);
    g.globalAlpha=.095*sin(PI*age/21);
    g.fillStyle='#001329';g.beginPath();
    g.moveTo(-182,8*trail);
    g.quadraticCurveTo(-112,-1+4*trail,-42,-14);
    g.lineTo(tip[0],-tip[1]);
    g.quadraticCurveTo(shoulder[0],-shoulder[1],45,-8);
    g.lineTo(59,-5);g.lineTo(59,5);g.lineTo(45,8);
    g.quadraticCurveTo(shoulder[0],shoulder[1],tip[0],tip[1]);
    g.lineTo(-42,14);
    g.quadraticCurveTo(-112,3+4*trail,-182,8*trail+2);
    g.closePath();g.fill();g.restore();
  }
  // Centre and half-width of the sand channel in normalized meadow depth.
  function channelCentre(depth){return .48+.16*sin(depth*PI*1.65-.76)}
  function sandGap(x,depth){return Math.abs(x-channelCentre(depth))-(.045+.075*depth)}
  // A slow wave crosses adjacent tufts; the current adds a sustained lean.
  function meadowBend(x,depth,t,flow){
    return (.066*sin(t*.79-x*8.6+depth*1.3)+.029*sin(t*.49-x*15-depth*2.7)+.29*flow)*(.66+.34*depth);
  }
  function drawMeadowGrass(g,patches,t,flow){
    for(const patch of patches){
      const bend=meadowBend(patch.pos,patch.depth,t,flow);
      for(const blade of patch.leaves){
        const {x,y,height,width,lean,color}=blade;
        const offset=height*bend*blade.flex;
        const mid=x+lean*.32+offset*.27;
        g.fillStyle=color;g.beginPath();g.moveTo(x-width,y);
        g.lineTo(mid-width*.64,y-height*.52);
        g.lineTo(x+lean+offset,y-height);
        g.lineTo(mid+width*.64,y-height*.52);g.lineTo(x+width,y);g.fill();
      }
    }
  }
  function blades(g,w,h,t,flow,poly,dark){
    const u=Math.min(h/560,w/780),palette=dark>.5?['#093c47','#10605b','#248477']:['#054851','#10695e','#1a8970'];
    for(let i=0;i<20;i++){
      const centre=(i+.28*sin(i*8.2))/19;
      if(sandGap(centre,1)<0)continue;
      const foot=h*(1.027+.009*sin(i*2.7)),length=(68+45*cos(i*1.4)**2)*u;
      const count=6+i%4,bend=meadowBend(centre,1,t,flow);
      for(let j=0;j<count;j++){
        const d=j/(count-1)-.5,x=w*centre+d*22*u;
        const len=length*(.6+.4*cos(j*2.1+i)**2);
        const sway=len*(bend+.022*sin(t*.72+i*.91+j*.13));
        const tip=x+len*(d*.85+.08*sin(i)),mid=(x+tip)*.5+sway*.27,b=3.1*u;
        poly(g,palette[(i+j)%3],x-b,foot,mid-b,foot-len*.54,tip+sway,foot-len,mid+b,foot-len*.53,x+b,foot);
      }
    }
  }
  // Interpolate a drawn ridge with increasing x coordinates.
  function edgeHeight(edge,x){
    for(let i=2;i<edge.length;i+=2){
      if(x<=edge[i]){
        const t=Math.max(0,(x-edge[i-2])/(edge[i]-edge[i-2]));
        return edge[i-1]+t*(edge[i+1]-edge[i-1]);
      }
    }
    return edge[edge.length-1];
  }
  function landscape(g,f,place,w,h,rand,poly,dot,halo,mode,materials,meadow){
    const u=Math.min(h/560,w/780),night=mode==='night';
    if(place===10){
      for(let i=0;i<190;i++)dot(g,w*rand(),h*rand(),(.3+rand())*u,'#9bdeff5c');
      return;
    }
    if(place===9){
      const rear=[0,.66*h,.32*w,.71*h,.67*w,.65*h,w,.68*h];
      const sand=[0,.74*h,.34*w,.77*h,.79*w,.71*h,w,.73*h];
      const crossesStar=meadow?starPatch(place,sand,w,meadow.animalUnit):()=>false;
      const rearGrass=meadow?.rear??[],midGrass=meadow?.middle??[];
      for(let i=0;i<240;i++){
        const x=w*rand(),y=edgeHeight(rear,x);
        if(sandGap(x/w,0)<=.012)continue;
        const height=(18+80*rand())*u;
        rearGrass.push({pos:x/w,depth:0,leaves:[{x,y:y+18*u,height,width:11*u,
          lean:0,flex:.87+.16*cos(i*2.3),color:'#0e62698c'}]});
      }
      if(!meadow)drawMeadowGrass(g,rearGrass,0,0);
      poly(g,night?'#245064':'#5cb9a6',...rear,w,h,0,h);
      poly(g,night?'#386578':'#9ed0af',...sand,w,h,0,h);
      const channel=[];
      for(const side of [-1,1])for(let i=0;i<=16;i++){
        const depth=(side<0?i:16-i)/16;
        const x=w*(channelCentre(depth)+side*(.053+.066*depth+.008*sin(depth*18+side)));
        const edge=edgeHeight(sand,x);
        channel.push(x,edge+(h-edge)*depth);
      }
      poly(g,night?'#89b1aa12':'#f4e3b72b',...channel);
      if(materials){
        const path=new Path2D();path.moveTo(channel[0],channel[1]);
        for(let i=2;i<channel.length;i+=2)path.lineTo(channel[i],channel[i+1]);
        path.closePath();materials.push({path,coarse:false});
      }
      for(let i=0;i<140;i++){
        const x=w*rand(),lateral=rand(),l=u*rand()*65;
        const surface=Math.max(edgeHeight(sand,x-l),edgeHeight(sand,x),edgeHeight(sand,x+l))+2*u;
        const y=surface+lateral*(h-surface);
        poly(g,i%2?'#01625e27':'#ffffcb4d',x-l,y,x,y-2*u,x+l,y-u,x+.26*l,y+1.6*u);
      }
      // Plant each bank in receding patches. Draw the far patches first so
      // their roots settle behind the nearest tufts.
      const patches=[];
      for(let i=0;i<83;i++){
        const pos=rand(),depth=rand()*.83;
        if(sandGap(pos,depth)<.014)continue;
        const x=pos*w,edge=edgeHeight(sand,x);
        const y=edge+depth*(h-edge);
        patches.push({x,y,depth,len:(20+53*rand())*u*(.65+.65*depth),count:5+Math.floor(rand()*9),lean:(rand()-.38)*.7});
      }
      patches.sort((a,b)=>a.y-b.y);
      for(const patch of patches){
        const {len,count,lean}=patch;
        let {x,y,depth}=patch;
        const leaves=[];
        for(let j=0;j<count;j++){
          const side=j/(count-1)-.5;
          const height=(.43+.58*rand())*len;
          leaves.push({x:side*len*.83,y:u*(2.5*sin(j*2.7)+3*side),height,width:2*u,
            lean:height*(side*.64+lean),flex:1+.16*sin(j*2.1),color:['#19695e','#227d6d','#448f6d'][j%3]});
        }
        const bedAt=(px,d)=>{const edge=edgeHeight(sand,px);return edge+d*(h-edge)};
        const fits=(px,d)=>sandGap(px/w,d)>=.014&&!leaves.some(b=>
          crossesStar(px+b.x,bedAt(px,d)+b.y,b.width+Math.abs(b.lean)+b.height*.5,b.height));
        if(!fits(x,depth)){
          // Keep the patch on grass-bearing sand, preferably in the same column.
          const nearer=[.12,-.12,.25,-.25,.38,-.38].map(offset=>depth+offset)
            .find(d=>d>=0&&d<=.86&&fits(x,d));
          if(nearer!==undefined)depth=nearer;
          else x=plantSite(x,w,13*u,patch.x,px=>fits(px,depth));
          y=bedAt(x,depth);
        }
        for(const leaf of leaves){leaf.x+=x;leaf.y+=y}
        g.fillStyle=night?'#123e4d59':'#528c764b';
        g.beginPath();g.ellipse(x,y,Math.max(2*u,len*.365),2.4*u,0,0,2*PI);g.fill();
        midGrass.push({pos:x/w,depth,leaves});
      }
      midGrass.sort((a,b)=>a.leaves[0].y-b.leaves[0].y);
      if(!meadow)drawMeadowGrass(g,midGrass,0,0);
      if(g===f)blades(g,w,h,0,0,poly,0);
      return sand;
    }
    function fan(x,y,l,a,d,color){
      const X=x+l*sin(a),Y=y-l*cos(a),r=l*.09;
      poly(g,color,x-r,y+1,X-r*.58,Y,X+r*.58,Y,x+r,y+1);
      if(d>0)for(const j of [-1,1])fan(X,Y,l*(.61+rand()*.26),a+j*(.2+rand()*.48),d-1,color);
      else dot(g,X,Y,1.45*u,'#ffd9a9');
    }
    for(let row=0;row<3;row++){
      const target=row===2?f:g;
      for(let i=-1;i<17;i++){
        const x=w*(i+.32*row)/16,r=w/29;
        const y=h*(.72+.122*row-(.47-.182*row)*cos(PI*x/w)**4+.12*(rand()-.5)),b=u*10;
        const tones=[['#2f4964','#33586a','#568391'],['#202b48','#304459','#507481'],['#101932','#172a41','#30495f']][row];
        poly(target,tones[0],x-r,y,x,y+b,x,h,x-r,h);
        poly(target,tones[1],x,y+b,x+r,y,x+r,h,x,h);
        poly(target,tones[2],x-r,y,x-r*.38,y-b,x+r*.55,y-b,x+r,y,x,y+b);
        // A few freshly broken planes catch cooler light along the column edges.
        if(row>0&&(i+row)%4===1){
          const drop=(15+5*cos(i))*u;
          poly(target,row===1?'#406271':'#2a4054',x,y+b,x+r*.45,y+b*.55,
            x+r*.16,y+b+drop,x,y+b+drop*1.35);
        }
        // Low sponge colonies occupy the sheltered lip of just a few ledges.
        if((row===1&&i===12)||(row===2&&(i===1||i===13))){
          const root=x-r*.29,foot=y+b*.71;
          target.save();target.translate(root,foot);target.scale(u,u);
          const size=i===1?1.12:.85;
          target.scale(size,size);
          for(const [dx,dy,height,spread,tilt] of [[-13,1,13,6,-.33],[-5,0,23,9,-.17],[5,1,17,7,.2],[14,2,11,5,.34]]){
            target.save();target.translate(dx,dy);target.rotate(tilt);
            poly(target,'#ab685c',-2,1,-spread*.7,-height*.52,-spread,-height,
              spread,-height,spread*.68,-height*.48,2,1);
            poly(target,'#d58a70',-2,1,-spread*.7,-height*.52,-spread,-height,
              -spread*.42,-height,-1,-height*.49,1,1);
            target.beginPath();target.ellipse(0,-height,spread,spread*.34,0,0,2*PI);
            target.fillStyle='#edb78b';target.fill();
            target.beginPath();target.ellipse(0,-height,spread*.69,spread*.19,0,0,2*PI);
            target.fillStyle='#80504f';target.fill();target.restore();
          }
          poly(target,'#3b454d',-20,2,-12,0,-1,1,8,0,18,2,10,4,-6,4);
          target.restore();
        }
        if(row===1&&[1,5,9,14].includes(i)){
          const side=i%3===0?-1:1,root=x+side*r*.48,foot=y+b+u*(8+i%4);
          const dx=side*Math.min(r*.48,14*u);
          poly(g,'#14283e',root-dx,foot+5*u,root,foot-2*u,root+dx,foot-5*u,
            root+dx*.32,foot+u,root,foot+2*u);
          const tall=(36+11*cos(i*3))*u;
          fan(root,foot,tall,side*.30,4,i===5?'#b68bd0':i===9?'#e4a273':'#de7e8d');
          fan(root+dx*.64,foot-2*u,tall*.60,side*.62,3,'#c397b6');
          if(i===5||i===14)fan(root-dx*.44,foot+2*u,tall*.45,-side*.54,3,'#a98083');
        }
      }
    }
    // Scree at the foot of the columns makes a continuous sloping floor.
    const scree=[0,.875*h,.13*w,.899*h,.29*w,.94*h,.49*w,.958*h,
      .63*w,.942*h,.78*w,.916*h,.90*w,.902*h,w,.846*h];
    poly(f,'#101f32',...scree,w,h,0,h);
    for(let i=2;i<scree.length;i+=2){
      const x=scree[i-2],y=scree[i-1],right=scree[i],bottom=scree[i+1];
      poly(f,i%4?'#233747':'#1a2c3e',x,y,right,bottom,x+(right-x)*.58,(y+bottom)/2+7*u);
    }
    return scree;
  }
  return {landscape,edgeHeight,edgeRange,starPatch,plantSite,blades,drawMeadowGrass,entries,ledges,build,walk,holdSeahorse,bankInset,footHeight,refuge,shadow};
})();
