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
  function build(id,{point,tri,hull,oval,fin,cable,eyes}){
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
      hull(shark?[[-42,0,0],[-38,1.9,1.6],[-34,2.3,2],[-25,3,3],[-17,4.8,4.5],[-9,6.3,6],[10,8,7],[23,7,6],[34,4,4],[45,0,0,1]]:
        [[-21,0,0],[-16,2,2],[0,6,5],[12,5,4],[19,3,3],[23,0,0]],
        (i,v)=>v<-.32?blue:v<0?0x5caad0:v<.4?0xbbebf4:0xf2f9ee,10);
      fin(blue,shark?0x28598f:0x3f7b9d,shark?[[-31,0,0],[-44,-10,0],[-55,-19,0],[-46,-3,0],[-42,2,0],[-35,1,0]]:
        [[-16,-1,0],[-27,-8,0],[-22,0,0],[-27,8,0],[-16,1,0]]);
      fin(blue,0x4c93ac,shark?[[-12,-2,0],[-10,-10,0],[-11,-19,0],[-6,-16,0],[4,-3,0]]:[[-6,-4,0],[-4,-10,0],[4,-5,0]]);
      if(shark)fin(blue,0x356896,[[-32,0,0],[-39,7,0],[-47,12,0],[-43,-.5,0],[-37,-1,0]]);
      if(!shark)for(const d of [-1,1])fin(0x527f98,0xb6d5dc,[[10,1,3.6*d],[6,1,5.4*d],
        [0,3,7*d],[-1,4.7,7.5*d],[3,5,7*d],[9,2.8,3.6*d]],1);
      if(shark)for(const d of [-1,1]){
        fin(blue,0x588aaa,[[17,1,d*3],[7,2,d*3],[-4,7,d*24],[-15,10,d*34],[0,8,d*25],[12,4,d*13]]);
        for(let i=0;i<4;i++)cable([[17+i*1.7,-2,6.72*d],[16+i*1.7,2,d*6.66]],.42,ink);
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
        if(i%2===0)for(let j=1;j<=3;j++)oval(0xffcd86,j*6*cos(i*PI/5),-6+j*1.6,j*6*sin(i*PI/5),1,.8,1,25,5);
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
      fin(0xea714a,0xffdc77,[[-6,-6,0],[-15,-4,0],[-12,6,0],[-4,8,0]],29);
      for(const d of [-1,1])for(let i=0;i<5;i++)cable([[-6,i*3-5,d*3],[1,i*3-4,d*5]],.7,cream,0);
    }
  }
  function walk(a,group,now,dt,w,h,unit,flow){
    const t=now-a.entered,home=a.origin;
    const alertRadius=a.id===17?78:132;
    const nearby=group.some(b=>!b.floor&&b.scale>1.45&&Math.hypot((b.x-a.x)*w,(b.y-a.y)*h)<unit*alertRadius);
    const hide=nearby||sin(t*.19+a.offset)>(a.id===17?.977:.92);
    a.hide+=(Number(hide)-a.hide)*(1-Math.exp(-dt*1.35));
    const k=unit*a.scale;
    a.behaviour=a.hide>.58&&[17,19,20,21].includes(a.id)?'hide':'explore';
    if(a.id!==17)a.phase+=dt*(a.id===18?.15:a.id===22?1.1:a.id===21?.7:2.6);
    const s=a.id===18?.009:.093,walk=sin(t*s+a.offset),dir=home<.5?1:-1;
    const offset=Math.min(.096,52*unit/w);
    a.x=home+offset*walk;
    a.y=a.base-11*k/h;
    if(a.id===17){
      // Round the ends of the ledge on a narrow oval. Face along its tangent
      // and advance the leg cycle by distance travelled, including in turns.
      const speed=(1-a.hide)**2;
      const step=.215*speed*dt;
      const path=(a.walkPath??a.offset)+step;
      a.walkPath=path;
      const dx=cos(path),dz=.30*sin(path);
      a.x=home+offset*sin(path);
      a.y-=cos(path)*offset*w*.30*.22/h;
      a.dir=dx<0?-1:1;
      a.yaw=Math.atan2(dz,dx);
      a.phase+=step*offset*w*Math.hypot(dx,dz)/(4*k);
    }else if(a.id===18){
      a.y=a.base-3*k/h;a.yaw=t*.014;
    }else if(a.id===19){
      a.y-=k*(9+6*sin(1.3*t))/h;
      a.y+=a.hide*34*k/h;
    }else if(a.id===20){
      a.yaw=PI*.5+.29*cos(.5*t);a.y+=a.hide*25*k/h;
    }else if(a.id===21){
      a.x=home+dir*(.48-a.hide)*offset*.62;a.y=a.base-(11-39*a.hide+5*walk)*k/h;
      a.angle=-.24+.12*sin(t*.71);
    }else if(a.id===22){
      a.x=home+offset*(.13*sin(t*.92)+.54*flow);
      a.angle=.16*sin(t*.92)+.25*flow;
      a.y=a.base-(54+4*sin(t*.54))*k/h;a.behaviour='drift';
    }
  }
  function ledge(g,a,w,h,u,poly,front){
    const x=w*a.origin,y=h*a.base,r=Math.min(.17*w,94*u);
    g.save();g.translate(x,y);
    if(a.meadow){
      if(!front){
        poly(g,'#0e605961',-r,4*u,-.47*r,-3*u,.65*r,-3*u,r,3*u,.34*r,9*u);
        for(let i=0;i<8;i++){
          const px=sin(i*71)*r*.85,py=cos(i*13)*u*6;
          poly(g,i%2?'#277e6c':'#95b688',px-6*u,py,px-2*u,py-5*u,px+6*u,py-2*u,px+8*u,py);
        }
      }
      g.restore();return;
    }
    if(!front){
      poly(g,'#082239',-1.55*r,h,-1.7*r,64*u,-r,8*u,-.63*r,-5*u,.63*r,-5*u,r,9*u,1.82*r,77*u,1.91*r,h);
      poly(g,'#24596a',-r,8*u,-.63*r,-5*u,.63*r,-5*u,r,9*u,.19*r,16*u,-.33*r,12*u);
      poly(g,'#173f54',-r,8*u,-.33*r,12*u,-.59*r,42*u);
      // The moray's crevice lies entirely on the top facet of the ledge.
      if(a.id===21){
        poly(g,'#173f54',-.41*r,2*u,-.24*r,-4*u,.12*r,-3*u,.38*r,2*u,.16*r,6*u,-.16*r,7*u);
        poly(g,'#0b293e',-.32*r,3*u,-.18*r,-u,.11*r,-u,.31*r,3*u,.09*r,6*u,-.19*r,6*u);
      }
    }else{
      if(a.id===21){
        // A low near rim hides the tail and the last edge of the retracted head.
        poly(g,'#09223b',-1.25*r,h,-1.03*r,9*u,-.48*r,5*u,-.24*r,2*u,.09*r,5*u,.41*r,2*u,.91*r,4*u,1.22*r,h);
        poly(g,'#173f54',-.48*r,5*u,-.24*r,2*u,.09*r,5*u,-.23*r,9*u);
        poly(g,'#12394d',.09*r,5*u,.41*r,2*u,.64*r,3*u,.36*r,8*u);
      }
      const cover=[19,20].includes(a.id);
      if(cover)poly(g,'#09223b',-1.25*r,h,-1.03*r,9*u,-.37*r,4*u,.26*r,10*u,.91*r,4*u,1.22*r,h);
      poly(g,'#10354c',-.92*r,16*u,-.23*r,12*u,.28*r,17*u,-.34*r,44*u);
      poly(g,'#0e3044',.16*r,22*u,.66*r,12*u,1.29*r,55*u,.67*r,81*u);
      poly(g,'#061b32',-1.52*r,72*u,-.36*r,41*u,.37*r,53*u,.74*r,h,-1.74*r,h);
      for(const d of [-1,1]){
        const v=d*r;
        poly(g,'#102e46',.52*v,22*u,.81*v,-4*u,v,-8*u,1.28*v,16*u,v,42*u);
        poly(g,'#1c5162',.52*v,22*u,.81*v,-4*u,v,-8*u,.9*v,5*u);
      }
    }
    g.restore();
  }
  function garden(g,a,u,w,h,t,flow,poly,dot){
    const x=w*a.origin,y=h*a.base,r=Math.min(.17*w,94*u);
    g.save();g.translate(x,y);
    const tall=a.id===22;
    const anemone=a.id===19||a.id===17;
    for(const d of [-1,1]){
      const root=d*r*(tall?.58:.99);
      const n=anemone?15:9;
      for(let j=0;j<n;j++){
        const f=j/(n-1)-.5,p=j*7+d+x;
        const length=u*(tall?76:anemone?31:21)*(.65+.44*cos(j*71)**2);
        const wave=flow*(.46+.12*cos(p))+sin(t*.72+p)*.135+sin(.52*t+d)*.12;
        const start=root+f*32*u,end=start+length*(f+wave);
        const color=anemone?['#ec7b67','#cc5a6d','#ee9f79'][j%3]:['#098381','#146069','#29a49a'][j%3];
        g.fillStyle=color;g.beginPath();g.moveTo(start-2*u,7*u);
        g.quadraticCurveTo(start-wave*length*.38,-length*.48,end,-length);
        g.quadraticCurveTo(start-wave*length*.38+6*u,-length*.48,start+2*u,7*u);g.fill();
        if(anemone)dot(g,end,-length,1.8*u,'#ffcb94');
      }
    }
    if(tall){
      const bend=sin(t*.92)*.13+.54*flow;
      const dx=bend*Math.min(.096*w,52*u);
      g.strokeStyle='#55b487';g.lineWidth=3*u;g.beginPath();g.moveTo(0,0);
      g.quadraticCurveTo(2*dx-18*u,-26*u,dx*1.35,-92*u);g.stroke();
    }
    g.restore();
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
  function blades(g,w,h,t,flow,poly,dark){
    const u=Math.min(h/560,w/780),palette=dark>.5?['#093c47','#10605b','#248477']:['#054851','#10695e','#1a8970'];
    for(let i=0;i<170;i++){
      const x=w*(i+.33*sin(i))/169,y=h*(1.02+.023*sin(i*3));
      const len=(56+52*cos(i*.35)**2+23*sin(i*1.33)+92*cos(x/w*PI)**10)*u;
      const n=(sin(t*.72+i*.24)+flow*3)*len*.115;
      const k=x+sin(i*17)*len*.32,b=3.7*u;
      poly(g,palette[i%3],x-b,y,k-b,y-len*.55,k+n,y-len,k+b,y-len*.53,x+b,y);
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
  function landscape(g,f,place,w,h,rand,poly,dot,halo,mode){
    const u=Math.min(h/560,w/780),night=mode==='night';
    if(place===10){
      for(let i=0;i<190;i++)dot(g,w*rand(),h*rand(),(.3+rand())*u,'#9bdeff5c');
      return;
    }
    if(place===9){
      const rear=[0,.66*h,.32*w,.71*h,.67*w,.65*h,w,.68*h];
      const sand=[0,.74*h,.34*w,.77*h,.79*w,.71*h,w,.73*h];
      for(let i=0;i<240;i++){
        const x=w*rand(),y=edgeHeight(rear,x);
        poly(g,'#0e62698c',x-11*u,y+18*u,x,y-80*rand()*u,x+10*u,y+18*u);
      }
      poly(g,night?'#245064':'#5cb9a6',...rear,w,h,0,h);
      poly(g,night?'#386578':'#9ed0af',...sand,w,h,0,h);
      for(let i=0;i<140;i++){
        const x=w*rand(),lateral=rand(),l=u*rand()*65;
        const surface=Math.max(edgeHeight(sand,x-l),edgeHeight(sand,x),edgeHeight(sand,x+l))+2*u;
        const y=surface+lateral*(h-surface);
        poly(g,i%2?'#01625e27':'#ffffcb4d',x-l,y,x,y-2*u,x+l,y-u,x+.26*l,y+1.6*u);
      }
      for(let i=0;i<680;i++){
        const x=w*rand(),y=edgeHeight(sand,x)+u+rand()*.05*h,len=(.25+cos(x/w*7)**2)*u*(20+rand()*95);
        poly(g,['#136756','#218473','#308c68','#57a56c'][i%4],x-2*u,y-3*u,x+len*.22,y-len,x+3*u,y-5*u,x,y);
      }
      if(g===f)blades(g,w,h,0,0,poly,0);
      return;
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
        const tones=[['#2c4465','#324d6f','#49748c'],['#152441','#253559','#435773'],['#080f28','#111b38','#233255']][row];
        poly(target,tones[0],x-r,y,x,y+b,x,h,x-r,h);
        poly(target,tones[1],x,y+b,x+r,y,x+r,h,x,h);
        poly(target,tones[2],x-r,y,x-r*.38,y-b,x+r*.55,y-b,x+r,y,x,y+b);
        if(row===1&&i>0&&i%3!==0)fan(x,y,(16+rand()*39)*u,rand()*.6-.3,4,['#fd8b6e','#d95f80','#f3ac69','#a074bc'][i%4]);
      }
    }
  }
  return {landscape,edgeHeight,blades,entries,ledges,build,walk,ledge,garden,shadow};
})();
