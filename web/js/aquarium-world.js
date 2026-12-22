// The static scenery is painted once per resize or lighting change.
const aquariumWorld=(()=>{
  const {sin,cos,PI}=Math;
  const habitats=[
    ['Korallenriff','Coral reef','reef'],['Tangwald','Kelp forest','kelp'],['Tiefsee','Deep sea','ocean'],
    ['Schiffswrack','Shipwreck','wreck'],['Versunkene Stadt','Sunken city','city'],['Arktis','Arctic','ice'],
    ['Mangroven','Mangroves','roots'],['Hydrothermalquellen','Hydrothermal vents','vent'],
    ['Unterwasserhöhle','Underwater cave','cave'],
    ['Seegraswiese','Seagrass meadow','kelp'],['Offener Ozean','Open ocean','ocean'],['Basaltriff','Basalt reef','reef'],
    ['Weihnachtsbucht','Christmas Cove','christmas']
  ];
  // Christmas Cove is the last catalog entry. Saved photos and journal entries
  // always use the full catalog, even when the habitat cannot be visited.
  const christmasIndex=habitats.findIndex(habitat=>habitat[2]==='christmas');
  const inChristmasSeason=month=>month===10||month===11;
  const availableHabitats=habitats.slice();
  function refreshSeason(){
    const now=new Date();
    const length=inChristmasSeason(now.getMonth())?habitats.length:christmasIndex;
    if(availableHabitats.length!==length){
      availableHabitats.splice(0,availableHabitats.length,...habitats.slice(0,length));
      window.dispatchEvent(new Event('aquarium-season-change'));
    }
    clearTimeout(midnightTimer);
    const midnight=new Date(now.getFullYear(),now.getMonth(),now.getDate()+1);
    midnightTimer=setTimeout(refreshSeason,midnight-now);
  }
  let midnightTimer;
  refreshSeason();
  window.addEventListener('pageshow',refreshSeason);
  window.addEventListener('focus',refreshSeason);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)refreshSeason()});
  const waters=[
    ['#8ffff2','#19becc','#126998','#072d57','#03172f'],
    ['#e7ffd1','#49c3a2','#117878','#07425a','#031928'],
    ['#30355d','#252e56','#182a46','#0d1b32','#071222'],
    ['#ffda91','#c39170','#606277','#183954','#0c192c'],
    ['#d7ffe9','#4ddacb','#187b98','#0b426b','#061d3d'],
    ['#fcffff','#8ee4f5','#4a95c4','#285680','#0e244b'],
    ['#fff0a7','#bfc76c','#328880','#154b50','#05252e'],
    ['#5573a8','#354575','#25234f','#271b3d','#130e24'],
    ['#91f8e6','#217e9d','#12396c','#102048','#070e2a'],
    ['#fff8c6','#68ebcc','#1ba6a1','#126978','#053b51'],
    ['#b2ffff','#298dd1','#074485','#041d4d','#040e2c'],
    ['#d3fdff','#549ec0','#384d79','#252c55','#0c1130'],
    ['#93f5ed','#208dab','#134679','#132b56','#051832']
  ];
  const layouts=[
    [[0,.23,.49,1.3,1],[0,.14,.56,.97,1],[0,.19,.42,.76,1],
     [1,.68,.37,1.48,-1],[1,.81,.45,1.06,-1],[1,.78,.31,.85,-1],
     [2,.54,.67,1.08,-1],[2,.66,.72,.83,-1],[3,.38,.245,2.38,1]],
    [[4,.43,.33,2.7,-1],[28,.65,.68,1.94,1],[27,.32,.61,1.06,1],
     [27,.19,.5,1.25,1],[27,.44,.69,.78,1],[4,.75,.22,1.39,-1],[5,.6,.44,.84,1]],
    [[8,.32,.52,1.96,1],[7,.68,.39,.94,-1],[7,.75,.46,.8,-1],[47,.81,.24,1.06,-1],
     [47,.72,.19,.77,-1],[6,.55,.24,1.5,1],[6,.16,.31,1.06,-1],[6,.67,.67,1.3,-1]],
    [[29,.36,.51,1.68,1],[30,.71,.46,1.23,-1],[30,.81,.56,.91,-1],[3,.61,.27,2,-1],[30,.17,.6,1.22,1]],
    [[4,.435,.307,3.18,1],[31,.29,.45,.94,-1],[31,.34,.5,1.25,-1],[31,.4,.43,1,-1],[5,.68,.66,1.24,-1]],
    [[16,.37,.38,2.7,1],[16,.74,.54,1.7,-1],[32,.21,.65,1.18,1],[32,.32,.57,.92,1],[32,.41,.62,.81,1],[6,.81,.36,.92,-1]],
    [[33,.25,.23,1.15,-1],[33,.17,.31,.89,-1],[3,.58,.48,2.08,1],[34,.73,.68,1.24,-1],[34,.84,.62,.94,-1]],
    [[35,.46,.69,1.44,1],[7,.36,.26,.81,1],[7,.29,.34,.98,1],[7,.22,.28,.8,1],[35,.66,.58,1.14,-1],[36,.77,.71,.91,-1],[36,.18,.64,.8,1],[36,.24,.71,.76,1]],
    [[37,.26,.45,1.18,1],[37,.18,.53,.9,1],[37,.29,.59,.91,1],[38,.71,.37,1.42,-1],[38,.8,.53,1.08,-1],[6,.58,.64,.86,-1]],
    [[3,.49,.39,2.4,1],[39,.19,.61,1.15,1],[39,.27,.68,.87,1],[40,.77,.29,1.22,-1],[40,.67,.36,1,-1]],
    // Two separate schools. The offshore current brings one past at a time.
    [26,44].flatMap(id=>Array.from({length:12},(_,i)=>
      [id,(Math.floor(i/4)+.48)/3+(i%4-1.5)*.045,
        (id===26?.34:.20)+Math.sin(i*2.39)*.058,(id===26?.68:.8)+.065*Math.cos(i*7),1])),
    [[45,.25,.27,1.42,1],[45,.34,.37,1.07,1],[46,.48,.56,1.1,-1],[46,.76,.38,1.27,-1],[46,.69,.32,.95,-1]],
    [[3,.37,.242,2.1,1],[49,.285,.404,1.76,1],[51,.523,.506,1.43,-1],
     [50,.332,.586,1.31,1],[50,.844,.652,1.18,-1],
     [52,.65,.31,.98,-1],[52,.748,.25,.79,-1],[52,.825,.345,.9,-1]]
  ];
  // The colonnade is framed by two closer ruins. Anchor each separately
  // so portrait screens keep the sanctuary and both edges of the scene.
  function sunkenCity(g,f,w,h,poly,halo,mode){
    const banks=[];
    const u=Math.min(w/1040,h/670);
    const night=mode==='night',warm=mode==='evening'||mode==='morning';
    const light=night?'#7bfff2':warm?'#ffc18d':'#94f4df';
    const cx=w*.535,cy=h*.698;
    const scale=Math.min(u*1.03,w/760);
    const tall=w<h;
    const masonry=tall?Math.min(u*1.46,h/720):u;
    const sky=g.createLinearGradient(0,0,0,h);
    sky.addColorStop(0,'#1c9ca000');sky.addColorStop(.58,night?'#174e9972':warm?'#cf90965c':'#28c6bc5c');
    sky.addColorStop(1,'#031e3f');
    g.fillStyle=sky;g.fillRect(0,0,w,h);
    halo(g,cx,h*.33,h*.59,light+(night?'32':'7d'));
    // Distant terraces and a broken aqueduct, softened by the water.
    g.save();g.translate(cx,cy);g.scale(scale,scale);
    g.fillStyle='#0635584d';
    for(let i=-9;i<=9;i++){
      const x=i*75,y=-78+18*sin(i*7.7)-Math.abs(i)*10;
      g.beginPath();g.moveTo(x-3,58);g.lineTo(x-3,y);g.lineTo(x+74,y);
      g.lineTo(x+74,58);g.lineTo(x+61,58);g.lineTo(x+61,y+52);
      g.arc(x+33,y+52,28,0,-PI,true);g.lineTo(x+5,58);g.fill();
      if(i%3===0)g.fillRect(x-14,y-6,29,6);
    }
    for(let i=-13;i<14;i++){
      const x=i*58,y=-38+12*cos(i*5.7)-Math.abs(i)*5;
      g.fillStyle='#05385963';g.fillRect(x,y,58,150);
      if(i%3)poly(g,'#0d4a6388',x-6,y,x+29,y-19,x+66,y);
    }
    // A small temple with a collapsed right bay and a diamond in the pediment.
    const stone=night?'#143458':'#104867',face=night?'#29537b':'#216c80';
    const rim=night?'#5382ae':warm?'#cc9690':'#64cbbc';
    for(let i=0;i<5;i++){
      const y=i*7,r=161+9*i;
      g.fillStyle=stone;g.fillRect(-r,y,r*2,8);
      g.fillStyle=face;g.fillRect(-r,y,r*2,2);
    }
    for(const x of [-131,-93,-55,-22,22,55,93,131]){
      const y=x===93?-48:-118;
      g.fillStyle=stone;g.fillRect(x-10,y,20,-y);
      g.fillStyle=face;g.fillRect(x-4,y,11,-y);
      g.fillStyle=rim;g.fillRect(x-10,y,3,-y);
      g.fillStyle=stone;g.fillRect(x-14,-9,28,9);g.fillRect(x-14,y-4,28,9);
      g.fillStyle=face;g.fillRect(x-14,-10,28,3);g.fillRect(x-14,y-5,28,3);
    }
    poly(g,stone,-159,-123,-159,-134,0,-195,83,-163,68,-152,119,-141,136,-147,160,-137,151,-122);
    poly(g,face,-139,-137,0,-186,121,-137);
    poly(g,rim,-163,-134,-161,-141,0,-201,85,-167,83,-163,0,-194);
    poly(g,rim,-155,-134,157,-134,153,-130,-155,-130);
    poly(g,stone,-23,-156,0,-179,23,-156,0,-136);
    poly(g,light,-12,-156,0,-169,12,-156,0,-144);
    halo(g,0,-156,night?62:31,light+(night?'ac':'54'));
    if(night)poly(g,'#dcfff6',-6,-156,0,-163,6,-156,0,-149);
    g.restore();
    // Sand in the old processional way.
    const sand=g.createLinearGradient(0,cy,0,h);
    sand.addColorStop(0,night?'#1a3960':warm?'#52425e':'#116080');sand.addColorStop(1,'#061b36');
    poly(g,sand,0,h,0,cy-h*.078,cx-145*scale,cy+35*scale,cx+145*scale,cy+35*scale,w,cy-h*.11,w,h);
    for(let i=0;i<9;i++){
      const t=i/9,y=cy+35*scale+(h-cy-35*scale)*t*t;
      const r=scale*(102+t*t*258);
      poly(g,light+'38',cx-r,y,cx+r,y,cx+.91*r,y+2+4*t,cx-r*.72,y+1+3*t);
    }
    // Local units keep the fluting, chipped stone and keystones legible.
    function pillar(x,y,height,r,lean,broken,near){
      const rock=near?'#062643':'#0a3854',lit=near?'#135269':'#1a5b71';
      g.save();g.translate(x,y);g.rotate(lean);g.scale(r,r);
      const H=height/r;
      g.fillStyle=rock;g.fillRect(-1,-H,2,H);
      g.fillStyle=lit;g.fillRect(-.85,-H,1.12,H);
      g.fillStyle=near?'#247185':'#398698';g.fillRect(-.98,-H,.19,H);
      for(const p of [-.61,-.22,.19,.58]){
        g.fillStyle='#041c394f';g.fillRect(p,-H,.17,H);
      }
      for(let i=2.3;i<H-1;i+=2.6){
        poly(g,rock,-1,-i-.09,.21,-i-.12,1,-i-.18,1,-i,-1,-i+.04);
      }
      for(const [a,b,d] of [[-1.1,1.23,.54],[-.65,1.48,.65]]){
        g.fillStyle=rock;g.fillRect(-b,a,b*2,d);g.fillStyle=lit;g.fillRect(-b,a,b*2,.1);
      }
      g.translate(0,-H);
      if(broken){
        poly(g,rock,-1,0,-1,-.38,-.55,-.24,-.26,-.67,.51,-.31,1,-.51,1,0);
        poly(g,lit,-1,-.38,-.55,-.24,-.26,-.67,.51,-.31,1,-.51,.64,-.09,-.46,.06);
      }else{
        poly(g,rock,-1,.59,-1.38,0,1.38,0,1,.59);
        g.fillStyle=rock;g.fillRect(-1.54,-.54,3.08,.61);
        g.fillStyle=lit;g.fillRect(-1.54,-.52,3.08,.16);
        g.fillStyle=light+'85';g.fillRect(-1.54,-.56,2.77,.075);
      }
      g.restore();
    }
    const base=h*.84;
    const topRight=w*(tall?.894:.947);
    const rightX=w*.85,lean=Math.atan((topRight-rightX)/(.52*h));
    pillar(w*.25,base-h*.047,h*.24,19*masonry,.12,true,false);
    pillar(w*.782,base-h*.031,h*.31,23*masonry,-.06,true,false);
    pillar(rightX,base,h*.52,39*masonry,lean,false,true);
    pillar(w*.984,base+h*.016,h*.25,29*masonry,-.165,true,true);
    const ax=w*.115,ay=h*.406,r=Math.min(w*.188,h*.244);
    pillar(ax,base,base-ay,36*masonry,0,false,true);
    // Outer and inner edges of the broken arch share the same centre.
    const archX=ax-r-22*masonry,archY=ay-19*masonry;
    for(let i=0;i<8;i++){
      const a=i*.182,b=a+.177,R=r+masonry*(i===7?48:61);
      const pt=(s,q)=>[archX+cos(s)*q,archY-sin(s)*q];
      poly(g,'#062744',...pt(a,r),...pt(a,R),...pt(b,R),...pt(b,r));
      poly(g,i%2?'#104963':'#0e405b',...pt(a,r+12*u),...pt(a,R),...pt(b,R),...pt(b,r+10*u));
      poly(g,'#247488',...pt(a,R-4*u),...pt(a,R),...pt(b,R),...pt(b,R-8*u));
    }
    // Seagrass and copper-red tube sponges cling to the ruined stone.
    function tuft(ctx,x,y,s,count){
      for(let i=0;i<count;i++){
        const d=(i/(count-1)-.5),l=s*(.55+.45*cos(i*5.71)**2);
        const root=x+d*s*.55,mid=x+d*l*1.14;
        poly(ctx,['#075062','#087277','#289689'][i%3],root-3*u,y,mid-2*u,y-l*.56,
          x+d*l*1.82,y-l,mid+2*u,y-l*.56,root+3*u,y);
      }
    }
    function rubble(ctx,x,y,r,i){
      const cut=(i%3)*.13;
      poly(ctx,'#08263f',x-r,y,x-r*.68,y-r*.43,x+r*.23,y-r*(.64-cut),x+r*.86,y-r*.3,x+r,y);
      poly(ctx,'#19526a',x-r*.68,y-r*.43,x+r*.23,y-r*(.64-cut),x+r*.48,y-r*.32,x-r*.2,y-r*.26);
      poly(ctx,'#103b54',x-r,y,x-r*.68,y-r*.43,x-r*.2,y-r*.26,x-r*.36,y);
    }
    for(const [x,y] of [[.25,.793],[.782,.809]]){
      const r=28*masonry;
      poly(g,'#041f3866',x*w-3*r,y*h+2,x*w+1.6*r,y*h-r*.25,x*w+3*r,y*h+r*.31,x*w-r,y*h+r*.36);
      for(let j=0;j<6;j++){
        const X=x*w+r*(j-2.6)*.75;
        if(j%2===0)tuft(g,X,y*h,r*.82,7);
        rubble(g,X,y*h+r*.25,r*(.35+.5*sin(j*5+x)**2),j);
      }
    }
    tuft(g,ax,archY,38*masonry,13);
    tuft(g,topRight,base-h*.52*cos(lean)-18*masonry,26*masonry,10);
    for(const side of [-1,1]){
      const edge=side<0?0:w;
      f.save();f.translate(edge,0);f.scale(-side,1);
      const left=side<0;
      const y=h*(left?.735:.696);
      const lip=[0,h*.808,w*.11,h*.846,w*.215,h*.863,w*.31,h*.925,w*.44,h*.966,w*.501,h*.976];
      const shelf=[0,y,w*.119,y+5*u,w*.21,h*.811,w*.29,h*.823,w*.41,h*.937,w*.5,h*.95];
      banks.push(shelf);
      poly(f,'#06243f',...shelf,w*.5,h,0,h);
      poly(f,'#15526a',0,y,w*.119,y+5*u,w*.21,h*.811,w*.116,h*.778);
      poly(f,'#0a364e',w*.21,h*.811,w*.29,h*.823,w*.41,h*.937,w*.26,h*.872);
      for(let k=0;k<9;k++){
        const x=w*(.053+k*.034);
        const r=u*(19+13*sin(k*16));
        const foot=Math.max(aquariumReef.edgeHeight(shelf,x-r),aquariumReef.edgeHeight(shelf,x+r));
        rubble(f,x,foot+(4+7*cos(k*8+side)**2)*u,r,k);
      }
      for(let i=0;i<8;i++){
        const x=w*(.022+.049*i);
        const floor=Math.max(y+(h-y)*(i/9),aquariumReef.edgeHeight(shelf,x)+4*u);
        tuft(f,x,floor,(46+19*cos(i*5+side))*u,9);
      }
      for(let j=0;j<6;j++){
        const x=(left?.055:.107)*w+j*11*u;
        const foot=aquariumReef.edgeHeight(lip,x)+3*u;
        const len=u*(32+27*cos(j*2.7+side)**2),d=u*(j-2.5)*7;
        poly(f,'#bf5058',x-5*u,foot,x+d-9*u,foot-len,x+d+9*u,foot-len,x+4*u,foot);
        poly(f,'#f88765',x-5*u,foot,x+d-9*u,foot-len,x+d-2*u,foot-len,x+2*u,foot);
        f.beginPath();f.ellipse(x+d,foot-len,8*u,3.3*u,0,0,2*PI);
        f.fillStyle='#71374d';f.fill();f.lineWidth=2.5*u;f.strokeStyle='#ffbc78';f.stroke();
      }
      poly(f,'#031a30',...lip,w*.501,h,0,h);
      for(let j=0;j<6;j++){
        const x=w*(j*.019-.015),foot=h*(.84+j*.012);
        const len=u*(68+31*cos(j*2.7+side));
        poly(f,'#031a30',x,foot,x+len*.05,foot-len*.54,x-len*.28,foot-len,x+len*.2,foot-len*.58,x+len*.13,foot);
      }
      f.restore();
    }
    const bank=banks[0];
    for(let i=banks[1].length-4;i>=0;i-=2)bank.push(w-banks[1][i],banks[1][i+1]);
    return bank;
  }
  function grotto(g,f,w,h,rand,poly,dot,halo,mode){
    const u=Math.min(w/900,h/560),night=mode==='night';
    const plane=(ctx,col,...coords)=>poly(ctx,col,...coords.map((v,i)=>v*(i%2?h:w)));
    halo(g,.53*w,.2*h,Math.min(w*.63,h*.82),night?'#557cffb0':'#3be5e8b3');
    // A flooded passage with successive shelves cut into each wall.
    for(const side of [0,1]){
      g.save();if(side){g.translate(w,0);g.scale(-1,1)}
      plane(g,'#13365889',0,.12,.19,.09,.32,.24,.34,.43,.27,.54,.35,.64,.59,.79,.6,1,0,1);
      plane(g,'#112947',0,0,.25,.12,.22,.33,.13,.55,.29,.69,.34,.84,0,.91);
      plane(g,'#105274',.22,.33,.13,.55,.29,.69,.16,.53);
      plane(g,'#142444',0,.76,.19,.67,.31,.7,.41,.83,.47,1,0,1);
      for(let j=0;j<13;j++){
        const x=rand()*.28*w,y=(.65+rand()*.11)*h,b=(.014+rand()*.04)*w;
        poly(g,'#152c50',x-b,y,x,y-h*(.04+rand()*.25),x+b,y);
      }
      g.restore();
    }
    // The open water continues down a winding cleft between two rock faces.
    // Keep their ridges staggered so the eye never meets a waterline.
    halo(g,.535*w,.695*h,Math.min(w*.33,h*.42),night?'#5555bf54':'#148eac66');
    plane(g,'#123b5b',.12,.72,.24,.63,.304,.666,.366,.642,.412,.666,.47,.797,.59,.9,.61,1,.1,1);
    plane(g,'#19506a',.24,.63,.304,.666,.366,.642,.412,.666,.365,.678,.317,.713);
    plane(g,'#154865',.366,.678,.412,.666,.47,.797,.437,.777);
    plane(g,'#0f3454',.51,1,.55,.82,.614,.745,.638,.666,.726,.601,.846,.683,.96,1);
    plane(g,'#174960',.614,.745,.638,.666,.726,.601,.702,.657,.655,.685);
    plane(g,'#123e58',.55,.82,.614,.745,.585,.813,.583,.91,.532,1);
    plane(g,'#0c2849',0,.71,.21,.681,.314,.729,.381,.72,.433,.827,.506,.865,.49,1,0,1);
    plane(g,'#153f5c',.21,.681,.314,.729,.381,.72,.346,.756,.299,.767);
    plane(g,'#113658',.381,.72,.433,.827,.506,.865,.401,.85,.346,.756);
    plane(g,'#0b2444',.508,1,.542,.902,.67,.766,.727,.705,.813,.651,1,.737,1,1);
    plane(g,'#143c5a',.542,.902,.67,.766,.727,.705,.694,.776,.615,.868);
    plane(g,'#174866',.727,.705,.813,.651,.802,.697,.694,.776);
    // Faceted stones follow the sloping walls, well behind the near ledges.
    for(let i=0;i<38;i++){
      const side=i%2?1:-1,t=rand(),x=w*(.52+side*(.10+.28*t));
      const y=h*(.886-.177*t+.094*rand()),r=(10+rand()*39)*u;
      poly(g,'#0c2543',x-r,y,x-r*.35,y-r*.72,x+r*.46,y-r*.62,x+r,y+.12*r,x-r*.51,y+.42*r);
      poly(g,'#15405b',x-r,y,x-r*.35,y-r*.72,x+r*.46,y-r*.62,x+r*.12,y-r*.29);
      poly(g,'#102f50',x+r*.12,y-r*.29,x+r*.46,y-r*.62,x+r,y+.12*r,x-r*.51,y+.42*r);
    }
    for(const [x,r,dx] of [[.46,.013,-.27],[.53,.042,-.13],[.58,.009,.05],[.6,.02,.16]]){
      const beam=g.createLinearGradient(0,0,0,.82*h);
      beam.addColorStop(0,night?'#aabaff70':'#bafff897');beam.addColorStop(1,'#79ffff00');
      plane(g,beam,x-r,0,x+r,0,x+dx+r*3,.85,x+dx-r*3,.85);
    }
    const bank=[0,.69,.108,.73,.147,.803,.29,.84,.42,.948,.66,.97];
    // Leave an opening in the ceiling, with mineral curtains just inside it.
    for(const side of [0,1]){
      g.save();f.save();
      if(side){for(const ctx of new Set([g,f])){ctx.translate(w,0);ctx.scale(-1,1)}}
      const edge=side?.38:.45;
      plane(g,'#081932',0,0,edge,0,edge-.024,.058,.29,.17,.19,.18,.1,.36,0,.39);
      plane(g,'#194668',edge,0,edge-.024,.058,.29,.17,.19,.18,.32,.11);
      for(let i=0;i<18;i++){
        const x=rand()*(edge-.06),r=.007+.034*rand(),l=.09+.22*rand()*(1-x/edge);
        plane(g,'#0b1c3c',x-r,0,x+r,0,x+r*.48,l*.7,x,l,x-r*.47,l*.68);
        plane(g,'#1a4161',x+r,0,x+r*.48,l*.7,x,l,x+.003,l*.4);
      }
      plane(f,'#061027',...bank,.66,1,0,1);
      for(let i=0;i<27;i++){
        const x=rand()*.52,yOffset=rand()*.026,r=.009+.039*rand();
        const left=x-r,right=x+r,yl=aquariumReef.edgeHeight(bank,left)+yOffset,yr=aquariumReef.edgeHeight(bank,right)+yOffset;
        const rise=r*Math.min(w/h,1.6)*(.32+.45*rand());
        const ax=x-r*.43,ay=.72*yl+.28*yr-rise,bx=x+r*.38,by=.31*yl+.69*yr-rise*.78;
        plane(f,'#0b1e3b',left,yl,ax,ay,bx,by,right,yr,x,.5*(yl+yr)+.006);
        plane(f,'#144061',left,yl,ax,ay,bx,by,x,.5*(yl+yr)-rise*.33);
      }
      for(const x of [.075,.192,.33]){
        const y=aquariumReef.edgeHeight(bank,x)+.007;
        halo(f,x*w,h*y-23*u,65*u,side?'#8a6cff45':'#44fff741');
        for(let j=-4;j<=4;j++){
          const base=x*w+3*j*u,tip=base+j*5*u,high=y*h-(15+rand()*36)*u;
          poly(f,side?'#524a96':'#176b83',base-2*u,y*h,tip-1.6*u,high,tip+2*u,high,base+3*u,y*h);
          dot(f,tip,high,2.7*u,side?'#e7bfff':'#9dfff0');
        }
      }
      f.restore();g.restore();
    }
    for(let i=0;i<115;i++){
      const x=rand(),y=rand()*.15;
      if(x<.32||x>.74)dot(g,x*w,y*h,(.5+rand())*u,'#84ffe4b3');
    }
    const rim=[...bank.slice(0,-2),.5,aquariumReef.edgeHeight(bank,.5)];
    for(let i=bank.length-4;i>=0;i-=2)rim.push(1-bank[i],bank[i+1]);
    return rim.map((v,i)=>v*(i%2?h:w));
  }
  // Horizontal position and chimney height, shared with the moving plumes.
  const vents=[[.06,.32],[.16,.47],[.24,.24],[.69,.2],[.82,.4],[.89,.31]];
  function ventMouth(w,h,q,high){
    // Limit vertical stretch on portrait displays. Both the rock and the jet
    // use this opening as their origin.
    const span=Math.min(h,w*1.12);
    return {x:w*q,y:h*.89-high*span,r:(10+high*66)*Math.min(w/810,h/600)};
  }
  // Independent planes give near silhouettes sharper edges and richer colour.
  function scenery(g,f,place,w,h,rand,poly,dot,halo,mode,shelters,materials,meadow,flowSites){
    if(place===12)return christmasCove.scenery(g,f,w,h,rand,poly,dot,halo,mode);
    if(place>=9)return aquariumReef.landscape(g,f,place,w,h,rand,poly,dot,halo,mode,materials,meadow);
    const U=Math.min(w/970,h/600);
    if(place===3){
      // The bank follows the tilted keel. Its foot always reaches the seabed,
      // including on tall screens where the ship is scaled to the viewport width.
      const u=Math.min(w/810,h/600),cx=w*.47,cy=h*.735;
      const keel=(x,y)=>[cx+u*(x*Math.cos(.128)+y*Math.sin(.128)),cy+u*(y*Math.cos(.128)-x*Math.sin(.128))];
      // Both the shelter targets and the painted hull share this transform.
      if(shelters)for(const side of [-1,1]){
        const [x,y]=keel(side*190,-47);
        shelters.push({x:x/w,y:y/h,side});
      }
      if(flowSites)for(const side of [-1,1]){
        const [x,y]=keel(side*245,-103);
        flowSites.push({x,y,r:55*u,side});
      }
      const bank=[keel(-342,99),keel(-261,42),keel(-142,47),keel(-38,38),
        keel(68,45),keel(171,35),keel(228,32),keel(292,70)];
      const left=cx-439*u,right=cx+405*u;
      poly(g,'#112e40',left,h,...bank.flat(),right,h);
      poly(g,'#1c3c4b',...bank[0],...bank[1],...bank[2],...keel(-216,68));
      poly(g,'#193848',...bank[4],...bank[5],...bank[6],...bank[7],...keel(203,63));
      g.save();g.translate(w*.47,h*.735);g.rotate(-.128);
      g.scale(u,u);
      const dark='#11273e',rust='#955345',light='#dd8654';
      poly(g,dark,-348,-94,330,-94,274,15,212,51,-252,54);
      poly(g,'#623d45',-318,-57,302,-82,259,-3,-272,16);
      poly(g,rust,-349,-97,330,-97,305,-78,-330,-63);
      poly(g,'#364053',-223,-95,-216,-154,80,-154,105,-94);
      poly(g,dark,-124,-154,-119,-198,47,-198,63,-154);
      g.fillStyle='#426071';
      for(let j=0;j<6;j++)g.fillRect(-107+j*25,-187,14,18);
      for(let i=0;i<14;i++){
        dot(g,-257+40*i,-43,10,dark);
        dot(g,-257+40*i,-43,7,i===2?'#e7b77d':i%3?'#203746':'#334856');
      }
      const aft=-227,fore=177,stayY=-273;
      g.strokeStyle=dark;g.lineWidth=2.5;
      g.beginPath();g.moveTo(aft,stayY);g.quadraticCurveTo(10,-163,fore,stayY);g.stroke();
      for(const x of [aft,fore]){
        if(flowSites){
          const [px,py]=keel(x,-312);
          flowSites.push({x:px,y:py,r:34*u,tip:true});
        }
        poly(g,dark,x-6,-90,x-2,-312,x+4,-312,x+8,-90);
        poly(g,rust,x-70,-240,x+75,-247,x+68,-239,x-70,-232);
        g.beginPath();g.moveTo(x-91,-95);g.lineTo(x,stayY);g.lineTo(x+103,-95);g.stroke();
        poly(g,x===aft?light:'#a46748',x+2,-309,x+53,-295,x+36,-294,x+45,-285,x+26,-288,x+23,-281,x+2,-284);
      }
      // Two surviving rail sections, with one bent stanchion at the break.
      g.strokeStyle='#51464a';g.lineWidth=3.5;g.beginPath();
      for(const [a,b] of [[-299,-243],[112,156],[212,287]]){
        g.moveTo(a,-109);g.lineTo(b,-109);
        for(let x=a;x<=b;x+=18){g.moveTo(x,-97);g.lineTo(x,-109)}
      }
      g.moveTo(156,-109);g.lineTo(169,-104);g.lineTo(175,-98);g.stroke();
      // Mussel beds and weed sit on the hull plating near the sediment line.
      for(const [x,y,length] of [[-225,13,51],[-158,11,30],[-42,9,47],[93,2,34],[211,-6,32]]){
        poly(g,'#304d50',x-length,y+2,x-length*.6,y-4,x-length*.2,y-2,x,y-9,
          x+length*.23,y-5,x+length*.55,y-7,x+length,y-1,x+length*.65,y+3,x,y+5);
        for(let j=0;j<7;j++){
          const px=x+(j-3)*length*.22,py=y-2-3*cos(j+x);
          poly(g,j%2?'#53706b':'#426260',px-3,py,px-2,py-4,px+2,py-5,px+4,py-1);
        }
      }
      g.restore();
    }
    if(place===4)return sunkenCity(g,f,w,h,poly,halo,mode);
    if(place===8)return grotto(g,f,w,h,rand,poly,dot,halo,mode);
    if(place===5){
      const ice=mode==='night'
        ? ['#456a87','#32526f','#263f5e','#7693ab','#90b9e126']
        : mode==='evening'
          ? ['#91b5cc','#587e9e','#456581','#d3cbd3','#ebc9cc58']
          : ['#a4e7fc','#4e9fc9','#327baa','#edffff','#e1ffff99'];
      const depth=Math.min(h,w*1.25);
      for(let i=0;i<14;i++){
        const x=i*w/12-w*.08,y=(.09+rand()*.16)*depth;
        const span=(.07+rand()*.125)*w;
        poly(g,ice[0],x-span,0,x+span,0,x+span*.43,y*.75,x,y,x-span*.6,y*.48);
        poly(g,ice[1],x-span,0,x,y,x-span*.6,y*.48);
        poly(g,ice[2],x,y,x+span*.3,0,x+span*.43,y*.75);
        poly(g,ice[3],x-span,0,x+span,0,x+span*.25,y*.23);
      }
      halo(g,w*.5,depth*.09,depth*.42,ice[4]);
    }
    if(place===6){
      for(const d of [-1,1]){
        for(let i=0;i<9;i++){
          const x=w*((d<0?1:0)+d*rand()*.31);
          const length=(.34+rand()*.55)*h;
          const width=(9+rand()*22)*U;
          const r=x+d*(.04+rand()*.16)*w;
          const mid=(x+r)/2;
          if(flowSites&&i>=4){
            flowSites.push({x:mid+(r-mid)*.54,y:length*.715,r:Math.max(14*U,width*1.35)});
          }
          if(shelters&&i>=4){
            const level=.80,along=(level-.38)/(1-.38);
            const px=mid+(r-mid)*along,py=length*level;
            if(px>w*.11&&px<w*.89&&py>h*.25)shelters.push({x:px/w,y:py/h});
          }
          const col=i<4?'#174b495c':i%2?'#092f39':'#13434a';
          poly(g,col,x-width,0,x+width,0,mid+width*.62,length*.38,r+4,length,r-4,length,mid-width*.7,length*.44);
          poly(g,col,mid,length*.34,mid+d*w*.09,length*.54,mid+d*w*.14,length*.87,mid+d*w*.08,length*.58,mid,length*.45);
          poly(g,'#d7c66059',x-width,0,mid-width*.6,length*.43,x-width*.5,0);
          for(let j=0;j<6;j++){
            const l=x+rand()*w*.18*d;
            poly(g,'#173e32',l-48*U,0,l+25*U,0,l,rand()*h*.12);
          }
        }
      }
    }
    if(place===7){
      for(const [q,high] of vents){
        const {x,y,r}=ventMouth(w,h,q,high);
        const lean=sin(q*71)*r*.58,lip=r*(.37+high*.39),rise=h-y;
        if(g===f)for(let j=0;j<11;j++){
          const u=j/11;
          halo(g,x+r*u*sin(q*37+u*6),y-h*u*.42,r*(.42+u*1.8),'#71829c32');
        }
        // The narrow throat broadens into shoulders and an asymmetric foot.
        poly(g,'#29283c',x-lip,y,x+lip,y,x+r*.71,y+rise*.17,x+lean+r*.82,y+rise*.36,
          x+lean+r*1.6,y+rise*.65,x+r*2.15,h,x-r*2.4,h,x+lean-r*1.42,y+rise*.54,x-r*.87,y+rise*.19);
        poly(g,'#3e3a4b',x-lip,y,x-lip*.13,y+2*U,x+lean+r*.13,y+rise*.24,
          x+lean-r*.51,y+rise*.46,x+lean-r*1.42,y+rise*.54,x-r*.87,y+rise*.19);
        poly(g,'#343244',x+lean-r*.51,y+rise*.46,x+lean+r*.13,y+rise*.24,x+lean+r*.82,y+rise*.36,
          x+lean+r*1.6,y+rise*.65,x+r*.38,y+rise*.56,x-r*.76,h);
        poly(g,'#655867',x-lip,y,x-lip*.57,y-3*U,x+lip*.48,y-4*U,x+lip,y,
          x+lip*.62,y+4*U,x-lip*.42,y+5*U);
        poly(g,'#201e2e',x-lip*.76,y,x-lip*.37,y-2*U,x+lip*.44,y-2.5*U,x+lip*.77,y,
          x+lip*.48,y+1.6*U,x-lip*.38,y+2.6*U);
        if(high>.35)poly(g,'#bb795e',x-lip,y,x-lip*.42,y+5*U,x+lip*.32,y+4*U,x-lip*.38,y+3*U);
      }
    }
  }

  // Root each tube on the local slope before the foreground masks its base.
  function ventColonies(g,w,h,poly,surface){
    const u=Math.min(w/810,h/630);
    const sites=w<h?[[.12,5,1.08],[.39,3,.78],[.71,4,.93],[.91,3,.71]]:
      [[.075,4,.86],[.212,6,1.04],[.36,3,.71],[.55,4,.82],[.731,5,1.06],[.895,4,.9]];
    for(const [pos,count,scale] of sites){
      const s=u*scale;
      for(let i=0;i<count;i++){
        const side=i-(count-1)/2;
        const height=27+11*cos(pos*74+i*2.35)+5*(count/2-Math.abs(side));
        const lean=side*4.4+3*sin(i*7+pos*32);
        const x=pos*w+(side*9+1.6*sin(i*3+pos*9))*s;
        const y=aquariumReef.edgeHeight(surface,x)+5*s;
        g.save();g.translate(x,y);g.scale(s,s);
        // Slightly curved ivory tubes with a shaded side.
        g.beginPath();g.moveTo(-3.1,0);
        g.quadraticCurveTo(-3,-height*.55,lean-2.25,-height);
        g.lineTo(lean+2.25,-height);
        g.quadraticCurveTo(3,-height*.55,3.1,0);
        g.fillStyle='#beafbe';g.fill();
        g.beginPath();g.moveTo(-2.6,0);
        g.quadraticCurveTo(-2.7,-height*.55,lean-2.1,-height);
        g.lineTo(lean+.55,-height);
        g.quadraticCurveTo(.4,-height*.55,.6,0);
        g.fillStyle='#f3dfcb';g.fill();
        // Split scarlet plumes follow the angle of the tube.
        g.translate(lean,-height+1);g.rotate(Math.atan2(lean*1.6,height));
        const r=9+height*.17;
        poly(g,'#d33f50',-2,0,-5,-r*.55,-3,-r*.94,0,-r*.65,3,-r,5,-r*.52,2,0);
        poly(g,'#ff7850',-2,0,-5,-r*.55,-3,-r*.94,0,-r*.65,0,0);
        poly(g,'#ff523e',0,0,1,-r*.55,3,-r,5,-r*.52,2,0);
        g.restore();
      }
    }
  }
  // Scientific name, reference size, range, observation and further reading.
  const species=[
    ["Amphiprion ocellaris","8 cm","Korallenriffe im Indopazifik","Indo-Pacific reefs","Die Tentakel seiner Wirtsanemone geben ihm Schutz.","Its host anemone shelters it among its tentacles.","https://www.aqwa.com.au/wp-content/uploads/2020/08/AQWA-Fact-Sheet-Clown-Anemonefish-1.pdf#page=1"],
    ["Paracanthurus hepatus","31 cm","Riffe im Indopazifik","Indo-Pacific reefs","Am Schwanzansatz sitzt auf jeder Seite ein scharfer Dorn.","A sharp spine sits on either side of the base of its tail.","https://nas.er.usgs.gov/Queries/FactSheet.aspx?SpeciesID=3339"],
    ["Chaetodon auriga","23 cm","Flache Riffe im Indopazifik","Shallow Indo-Pacific reefs","Die Rückenflosse erwachsener Tiere läuft in einen feinen Faden aus.","Adults grow a long filament on their dorsal fin.","https://reeflife.org/species/chaetodon-auriga/"],
    ["Chelonia mydas","90–120 cm","Seegraswiesen tropischer Küsten","Tropical coastal seagrass beds","Zum Atmen muss sie auftauchen. Ausgewachsene Tiere fressen vor allem Seegras und Algen.","It surfaces to breathe. Adults mainly eat seagrass and algae.","https://www.fisheries.noaa.gov/species/green-turtle"],
    ["Mobula birostris","7 m","Offener Ozean und Küsten","Open ocean and coastal waters","Mit seinen Kopfflossen lenkt der Manta planktonreiches Wasser ins Maul. Die Größenangabe ist seine Spannweite.","Head fins guide plankton into its mouth. The measurement is wingspan.","https://www.fisheries.noaa.gov/s3//dam-migration/manta_and_devil_ray_id_fishery_obsever_guide.pdf#page=1"],
    ["Pomacanthus imperator","40 cm","Korallenriffe im Indopazifik","Indo-Pacific coral reefs","Jungtiere tragen geschwungene Ringe. Erst später entwickeln sich die Streifen.","Juveniles wear curved rings before developing their adult stripes.","https://www.ciesm.org/atlas/fishes_2nd_edition/Pomacanthus_imperator.pdf#page=1"],
    ["Aequorea victoria","25 cm","Nordöstlicher Pazifik","Northeastern Pacific","Diese Qualle kann Licht erzeugen. Gemessen wird der Durchmesser ihres Schirms.","This jelly can produce light. Its size refers to bell diameter.","https://www.montereybayaquarium.org/animals-the-ocean/animals-a-to-z/crystal-jelly"],
    ["Myctophum punctatum","11 cm","Offener Nordatlantik","Open North Atlantic","Entlang seines Körpers sitzen kleine Leuchtorgane, sogenannte Photophoren.","Rows of tiny light organs called photophores line its body.","https://www.fishbase.se/Fieldguide/FieldGuideSummary.php?c_code=124&genusname=Myctophum&speciesname=punctatum"],
    ["Melanocetus johnsonii","16 cm","Tiefsee der Ozeane","Deep ocean","Das Weibchen lockt mit einem leuchtenden Köder Beute an. Es ist viel größer als das Männchen.","Females use a glowing lure to attract prey and grow much larger than males.","https://fishesofaustralia.net.au/Home/species/3586"],
    ["Sphyraena barracuda","2 m","Tropische Riffe und Küsten","Tropical reefs and shores","Junge Barrakudas finden zwischen Mangrovenwurzeln Schutz.","Young barracudas shelter among mangrove roots.","https://caribbean-diving.linnaeus.naturalis.nl/linnaeus_ng/app/views/species/taxon.php?id=6539"],
    ["Rhincodon typus","6–12 m","Warme Meere","Warm seas","Der größte Fisch der Erde filtert winzige Nahrung aus dem Wasser. Sein Fleckenmuster ist individuell.","The largest fish filters tiny prey from the water. Each has a distinctive pattern of spots.","https://www.aquariumofpacific.org/onlinelearningcenter/species/whale_shark/P0/"],
    ["Octopus vulgaris","1,8 m","Felsiger Meeresboden","Rocky seabed","Er kann Farbe und Hautstruktur verändern und sich so zwischen Felsen tarnen.","It can change colour and skin texture to blend into the rocks.","https://www.mcsuk.org/ocean-learning/wildlife-a-z/common-octopus/"],
    ["Mola mola","3 m","Offene Meere","Open ocean","Von Flossenspitze zu Flossenspitze kann er höher sein als lang.","From fin tip to fin tip, this fish can be taller than it is long.","https://www.montereybayaquarium.org/animals-the-ocean/animals-a-to-z/ocean-sunfish"],
    ["Physeter macrocephalus","12–16 m","Tiefe Hochsee","Deep offshore waters","Klicklaute helfen ihm, Beute in der Dunkelheit zu orten.","It uses clicks to locate prey in the dark.","https://www.fisheries.noaa.gov/species/sperm-whale"],
    ["Architeuthis dux","13 m","Tiefe offene Meere","Deep open waters","Zu seinen acht Armen kommen zwei sehr lange Fangtentakel. Sie zählen bei der Längenmessung mit.","Two long feeding tentacles complement its eight arms and count towards total length.","https://ocean.si.edu/ocean-life/invertebrates/giant-squid"],
    ["Sphyraena barracuda","2 m","Tropische Riffe und Küsten","Tropical reefs and shores","Eine erfundene Farbvariante für dieses Aquarium. Größe und Lebensraum beziehen sich auf den Großen Barrakuda.","An imaginary colour variation for this aquarium. Size and habitat refer to the great barracuda.","https://caribbean-diving.linnaeus.naturalis.nl/linnaeus_ng/app/views/species/taxon.php?id=6539"],
    ["Delphinapterus leucas","3,5–5,5 m","Arktische Küstengewässer","Arctic coastal waters","Dem Beluga fehlt die Rückenflosse. So kommt er auch dicht unter dem Eis voran.","The beluga has no dorsal fin, which helps it move close under the ice.","https://www.fisheries.noaa.gov/species/beluga-whale"]
  ];
  const names=[
    ['Clownfisch','Clownfish'],['Paletten-Doktorfisch','Blue tang'],['Falterfisch','Butterflyfish'],
    ['Meeresschildkröte','Sea turtle'],['Mantarochen','Manta ray'],['Kaiserfisch','Angelfish'],
    ['Leuchtqualle','Glow jelly'],['Laternenfisch','Lanternfish'],['Anglerfisch','Anglerfish'],
    ['Barrakuda','Barracuda'],['Walhai','Whale shark'],['Oktopus','Common octopus'],
    ['Mondfisch','Ocean sunfish'],['Pottwal','Sperm whale'],['Riesenkalmar','Giant squid'],
    ['Goldener Barrakuda','Golden barracuda'],['Beluga','Beluga whale']
  ];
  // Keep the storage IDs in the same order in the aquarium and its preview.
  for(const [de,en,...fact] of [...aquariumReef.entries,...aquariumFauna.entries]){
    names.push([de,en]);species.push(fact);
  }
  // Observation tips use the same species IDs in both field guides.
  const notes=[
    ["Zwischen den Korallen erkennst du ihn an den weißen Streifen. Streue etwas Futter in seine Nähe und beobachte, wie er einzelne Flocken aufpickt.","Look for white stripes among the coral. Scatter a little food nearby and watch it pick out individual flakes."],
    ['Folge der gelben Schwanzflosse. Der blaue Körper verschmilzt im Abendlicht beinahe mit dem Wasser.','Follow the yellow tail. At dusk its blue body almost disappears into the water.'],
    ['Achte auf den dunklen Augenstreifen und die spitze Schnauze. Im Riff schwimmt er gern zu zweit.','Look for a black stripe across the eye and a pointed snout. In this reef the butterflyfish swim in pairs.'],
    ["Beobachte ihre Vorderflossen. Nach jedem kräftigen Schlag gleitet sie ein Stück durchs Wasser.","Watch its front flippers. Each strong stroke is followed by a short glide."],
    ["Achte auf die Flossenspitzen. Sie folgen der Bewegung des Körpers mit einer kleinen Verzögerung.","Watch the tips of its wings. They follow the movement of the body with a slight delay."],
    ["Ein heller Saum zeichnet die langen Flossen nach. Besonders gut siehst du ihn vor einem dunklen Hintergrund.","A bright rim traces its long fins. It stands out best against a dark background."],
    ["Beim Aufsteigen zieht sich der Schirm immer wieder zusammen. In der Strömung driftet die Qualle dabei seitwärts.","Its bell contracts as it rises. Watch the jelly drift sideways when the current picks up."],
    ['Die kleine Lichterkette entlang des Bauchs macht ihn auch im dunkelsten Winkel sichtbar.','Look for a string of lights along its belly, even in the darkest corners.'],
    ['Schon bevor der dunkle Kopf erkennbar ist, leuchtet die kleine Laterne an seiner Stirn. Hier schwimmt er friedlich neben den anderen Tieren.','Its tiny lure glows before the dark head comes into view. Here it swims peacefully alongside the others.'],
    ['Er zieht gelegentlich am Riff, am Wrack und durch die Mangroven. Achte darauf, wie ihm der Schwarm ausweicht.','It occasionally passes the reef, wreck and mangroves. Watch the school part as it passes.'],
    ['Halte im Riff Ausschau nach den hellen Punkten.','Watch for pale spots at the reef.'],
    ['Zwischen den Felsen taucht er aus seinem Versteck auf.','Watch for it emerging between rocks.'],
    ['Er zieht im Abendlicht vorbei.','It passes at dusk.'],
    ['In der Ferne kündigt ein tiefer Klang seine Silhouette an.','A low sound announces its distant silhouette.'],
    ['Nachts gleitet er durch die Tiefe.','It glides through the depths at night.'],
    ['Die goldene Variante ist besonders selten. Halte nachts nach ihr Ausschau.','The golden variant is especially rare. Look for it at night.'],
    ['Unter dem Eis schwimmt ein kleiner Familienverband.','A family group swims beneath the ice.'],
    ['Achte auf die kleinen Schritte unter dem Schneckenhaus.','Watch the little legs beneath the shell.'],
    ["An den Spitzen seiner fünf Arme kannst du sehen, wie er sich über die unebene Oberfläche bewegt.","Watch the tips of its five arms as it moves over the uneven surface."],
    ["Beobachte die kleinen Bewegungen ihrer Beine, während sie auf dem Fels sitzt.","Watch the tiny movements of its legs as it perches on a rock."],
    ['Beobachte ihre Scheren, wenn ein großer Fisch vorbeizieht.','Watch its claws as a larger fish passes.'],
    ['Am Rand der Felsspalte taucht zuerst der Kopf auf.','Look for its head at the edge of a crevice.'],
    ["Folge dem Kopf bis zur Schnauze. Anders als die meisten Fische hält sich das Seepferdchen fast senkrecht im Wasser.","Trace the shape of the head down to the snout. The seahorse holds its body almost upright in the water."],
    ['Die breite Schnauze ist schon über den Spitzen des Seegrases zu erkennen.','Look for a broad muzzle above the seagrass.'],
    ['In der Familie gleitet ein Jungtier zwischen den beiden Großen.','A calf glides between the two adults in the family group.'],
    ['Der Blauhai durchquert das freie Wasser allein.','The blue shark crosses open water alone.'],
    ['Beim Sardinenzug treffen sich mehrere Gruppen im offenen Wasser.','Several groups meet in open water during a sardine run.'],
    ["Folge einem der kleinen Fische durch den Tangwald. Die großen Rochen gleiten mit viel langsameren Flossenschlägen an ihm vorbei.","Follow one of the small fish through the kelp. The larger rays glide past with much slower strokes."],
    ["Wenn der Hai wendet, kannst du verfolgen, wie die Bewegung vom Rumpf bis zur Schwanzspitze läuft.","When the shark turns, follow the bend of its body all the way to the tip of its tail."],
    ["Drehe den Fisch zu dir. Von vorn siehst du, wie weit die Flossen zu beiden Seiten abstehen.","Turn the fish towards you. From the front you can see how far the fins spread on either side."],
    ["Vor der dunklen Bordwand des Wracks lässt sich ein einzelner Schnapper gut durch die Gruppe verfolgen.","The dark hull of the wreck makes a useful backdrop for following one snapper through the group."],
    ["Zwischen den Säulen der Stadt fallen zuerst die breiten schwarzen Bänder und die gelbe Schwanzflosse auf.","Among the columns of the city, look for the broad black bands and the yellow tail."],
    ["Vor dem hellen Eis ist der graublaue Rücken gut zu sehen. Weiter unten hebt sich der helle Bauch vom Wasser ab.","The blue-grey back stands out against the ice. Deeper down, the pale belly is easier to spot."],
    ["Suche knapp unter der Wasseroberfläche nach den dunklen Streifen, die vom Rücken über die Flanken laufen.","Look just below the surface for dark bars running down the sides of the fish."],
    ["Drehe ihn langsam zu dir. Von vorn wird die breite Silberfläche zu einem schmalen Streifen.","Slowly turn it towards you. Seen head-on, the broad silver flank narrows to a thin strip."],
    ["Über dem dunklen Grund kannst du gut verfolgen, wie sich das hintere Körperende bei jeder Wendung biegt.","Against the dark seabed, watch how the tail end bends with each turn."],
    ["Suche am Fuß der dunklen Schlote nach den hellen Körpern. Aus der Nähe erkennst du die feinen Fühler.","Look for pale shapes near the base of the dark vents. Up close, you can make out the fine antennae."],
    ["In der Höhle ziehen oft mehrere Tiere dicht beieinander vorbei. Vergleiche ihre schmale Silhouette mit dem höheren Körper des Soldatenfischs.","Several often pass close together in the cave. Compare their slender outline with the deeper body of the soldierfish."],
    ["Wenn der Fisch vor dem hellen Höhleneingang vorbeizieht, erkennst du den hohen Rücken und die großen Augen besonders gut.","Watch it pass the bright cave opening for a clear view of its high back and large eyes."],
    ["Folge ihr bis zu einer Lücke im Seegras. Erst dort ist die ganze Länge der Grasnadel gut zu erkennen.","Follow it to a gap in the seagrass to see the full length of its slender body."],
    ["An der gelben Schwanzflosse kannst du den Fisch auch dann verfolgen, wenn sein grüner Körper mit dem Seegras verschmilzt.","Follow the yellow tail when the green body blends into the seagrass."],
    ['Achte auf eine Gruppe ähnlich großer Tiere, die gemeinsam vorbeizieht.','Watch for a group of similar-sized tuna passing together.'],
    ['Sie zieht gelegentlich unter den Flugfischen vorbei.','Look below the flying fish for a passing mahi-mahi.'],
    ['Am hohen, fächerartigen Segel kannst du ihn vom Marlin unterscheiden.','The tall, fan-shaped sail distinguishes it from the striped marlin.'],
    ['Im ruhigen Wasser ziehen kleine Gruppen von Flugfischen auch durch die Bildmitte. Wenn ein großer Gast vorbeischwimmt, steigen sie zur Oberfläche auf.','In quiet water, small groups of flying fish also cross the middle of the scene. Watch them rise towards the surface as a large visitor passes.'],
    ["Beim Drehen siehst du den langen weißen Rückenflossenstrahl, der weit über die dunklen Querbänder hinausragt.","Turn the fish to see the long white dorsal filament extending well beyond the dark bands."],
    ["Vor dem dunklen Basalt ist das kräftige Orange schon von Weitem zu sehen. Aus der Nähe erkennst du die dunklen Streifen.","The orange stands out against the dark basalt from a distance. Look closer to see the dark bars."],
    ["Drehe den Fisch zur Seite und vergleiche den tiefen, silbrigen Bauch mit dem schmalen Ansatz der Schwanzflosse.","Turn the fish sideways to compare the deep silver belly with the narrow base of the tail."],
    ['Starte den Sardinenzug und beobachte den Rand des Schwarms.','Start the sardine run and watch the edge of the school.'],
    ["Folge einem Tier vor den Korallenzweigen. Sein langer Körper hebt sich dort besonders gut von den rundlicheren Riffbarschen ab.","Follow one past the coral branches. Its long body contrasts with the rounder silhouettes of the chromis."],
    ["An den feinen weißen Streifen auf dem roten Körper erkennst du ihn auch im gedämpften Licht.","Fine white stripes on its red body make it easy to recognise in dim light."],
    ["Im blauen Wasser der Bucht fällt zuerst die gelbe Silhouette auf. Von vorn wirkt der hohe Körper überraschend schmal.","The bright yellow silhouette stands out in the blue water. Turn it towards you to see how narrow its body is."],
    ['Beobachte den kleinen Schwarm über den Korallen.','Watch the little school above the corals.']
  ];
  return {habitats,availableHabitats,christmasIndex,inChristmasSeason,waters,layouts,scenery,species,names,notes,vents,ventMouth,ventColonies};
})();
