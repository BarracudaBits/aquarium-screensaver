// Local natural events. Time is simulation time so stills and exports match the view.
const aquariumLife=(()=>{
  const {sin,cos,PI}=Math;
  const types=['spawn','fronds','lanterns','hold','temple','floe','tide','eruption','filaments','seeds','shafts','flicker','festiveBloom'];
  const names={
    festiveBloom:['Lichterplankton','Glowing plankton'],
    seeds:['Seegrassamen','Drifting seeds'],shafts:['Sonnenfächer','Sunbeams'],flicker:['Riffplankton','Reef plankton'],
    spawn:['Korallenlaichen','Coral spawning'],parade:['Großer Fischschwarm','Large shoal'],
    fronds:['Treibender Tang','Drifting kelp'],lanterns:['Laternenfischschwarm','Lanternfish shoal'],
    hold:['Luft aus dem Wrack','Air from the wreck'],temple:['Sonnenfenster','Shaft of sunlight'],
    floe:['Spalte im Eis','Rift in the ice'],tide:['Flut','Rising tide'],
    eruption:['Aktive Schlote','Vent surge'],filaments:['Höhlenleuchten','Cave lights']
  };
  const fract=x=>x-Math.floor(x);
  function ray(g,x,y,dx,width,h,color){
    const glow=g.createLinearGradient(x,y,x+dx,y+h);
    glow.addColorStop(0,color);glow.addColorStop(1,'transparent');
    g.fillStyle=glow;g.beginPath();g.moveTo(x-width,y);g.lineTo(x+width,y);
    g.lineTo(x+dx+width*4,y+h);g.lineTo(x+dx-width*4,y+h);g.fill();
  }
  function draw(g,w,h,unit,type,age,power,dot,halo){
    if(!power)return;
    g.save();g.globalAlpha=power;
    if(type==='shafts'){
      for(let i=0;i<5;i++)ray(g,w*(.56+.032*i+.06*sin(age*.14)),0,-w*.16+i*w*.1,w*.019,h*.9,'#defcff28');
    }else if(type==='seeds'||type==='flicker'){
      const seeds=type==='seeds';
      for(let i=0;i<65;i++){
        const u=fract(i*.618+age*.042),x=w*(fract(i*.39)+.06*sin(i+u*5)),y=h*(.93-u*.55);
        g.globalAlpha=power*sin(u*PI)*(.6+.3*sin(i+age*1.6));
        if(!seeds)halo(g,x,y,unit*12,'#ff848e81');
        dot(g,x,y,unit*(1+i%3*.45),seeds?'#fff5b8':'#ffb68f');
      }
    }else if(type==='spawn'){
      for(let i=0;i<118;i++){
        const u=fract(i*.618+age*.058),start=.12+.76*fract(i*.379);
        const x=w*(start+.073*u+.014*sin(6*u+i)),y=h*(.84-.68*u);
        g.globalAlpha=power*sin(u*PI)*.88;
        dot(g,x,y,(1+i%3*.55)*unit,i%3?'#ffc1a8':'#fff1c8');
      }
    }else if(type==='fronds'||type==='tide'){
      const kelp=type==='fronds';
      for(let i=0;i<(kelp?13:24);i++){
        const u=fract(i*.617+age*(kelp?.043:.062));
        const x=w*(u*1.2-.1),y=h*(.17+.54*fract(i*.393)+.035*sin(age*.6+i));
        g.save();g.translate(x,y);g.rotate(.65*sin(i*3+age*.63));
        g.scale(unit*(.55+i%5*.15),unit);
        g.fillStyle=kelp?(i%2?'#3eac89':'#287966'):'#d5b765ab';
        const len=kelp?47:14;
        g.beginPath();g.moveTo(-len,0);g.quadraticCurveTo(-3,-14,len,4*sin(i+age));g.quadraticCurveTo(0,7,-len,0);g.fill();g.restore();
      }
    }else if(type==='filaments'){
      for(let i=0;i<94;i++){
        const x=fract(i*.617),y=.24+.57*fract(i*.381);
        const pulse=(.5+.5*cos(age*1.07-x*8-y*2))**5;
        g.globalAlpha=power*pulse*.77;
        halo(g,x*w,y*h,unit*12,'#34dacb77');dot(g,x*w,y*h,unit*1.8,'#a7fff5');
      }
    }else if(type==='hold'){
      const k=Math.min(w/810,h/600);
      for(let i=0;i<47;i++){
        const u=fract(i*.618+age*(.112+i%3*.012));
        const p=[-212,-39,149][i%3];
        const top=i%3===1?-192:-94;
        const x=w*.47+k*(p*.992+top*.128)+unit*17*sin(i+u*7)*u;
        const y=h*.735+k*(top*.992-p*.128)-u*h*.55;
        g.globalAlpha=power*(1-u*u)*.85;
        dot(g,x,y,(1.5+u*3+i%3)*unit,'#b1ebffa8',true);
      }
    }else if(type==='temple'){
      const x=w*(.71+.1*cos(age*.25)),end=h*.698-156*Math.min(w/1040,h/670)*1.03;
      ray(g,x,0,w*.535-x,w*.026,end*1.62,'#fff2a1a1');
      halo(g,w*.535,end,unit*98,'#ffec9d9a');
      for(let i=0;i<54;i++){
        const u=fract(i*.618+age*.092);
        dot(g,w*(.535+(i%3-1)*.119+.006*sin(i+age)),end+(.06+.26*u)*h,unit*1.1,'#ffdd9e9a');
      }
    }else if(type==='floe'){
      const x=w*.43;
      g.beginPath();g.moveTo(x,0);
      for(let i=1;i<=9;i++)g.lineTo(x+w*(.013*sin(i*4)+i*.009),i*h*.021);
      g.strokeStyle='#e6ffff';g.lineWidth=unit*(1+3*power);g.stroke();
      ray(g,x,0,w*.32,w*.022,h*.95,'#d3ffffbf');
      for(let i=0;i<9;i++){
        const u=fract(i*.613+age*.087);
        dot(g,x+w*(.09+.024*sin(i+u*6)),h*(.29-u*.125),unit*(2+i%3),'#d0fffec7',true);
      }
    }
    g.restore();
  }
  function shimmer(g,w,h,time,power){
    if(power<=0)return;
    g.save();g.strokeStyle='#ccfff2';g.lineWidth=1.5;
    for(let i=0;i<37;i++){
      const r=fract(i*.618),x=w*(fract(i*.371)+.023*sin(time*.27+i)),y=h*(.69+.206*r+.009*cos(i+time*.53));
      const l=w*(.014+.039*r);
      g.globalAlpha=power*(.035+.087*(.5+.5*sin(i+time*.67)));
      g.beginPath();g.moveTo(x-l,y);g.quadraticCurveTo(x,y+5*sin(time*.63+i),x+l,y);g.stroke();
    }
    g.restore();
  }
  const surprises={
    pearl:['Perlmuttstreifen','Mother of pearl','Ein heller Fisch schimmerte mitten im Schwarm.','A pale fish shimmered among its companions.'],
    train:['Die lange Reise','The long journey','Ein außergewöhnlich großer Schwarm zog am Riff vorbei.','An unusually large shoal passed the reef.'],
    vase:['Fracht aus alter Zeit','Ancient cargo','Ein Lichtreflex auf einer halb verschütteten Amphore zwischen den Steinen.','Light caught the rim of a half-buried amphora among the rocks.'],
    veil:['Sternenschleier','Veil of stars','Im Dunkeln leuchteten winzige Punkte wie ein Sternenbogen.','Tiny lights formed an arch in the dark.'],
    shadow:['Der lautlose Gast','The silent visitor','Eine riesige Silhouette glitt durch das ferne Blau.','An enormous silhouette glided through the distant blue.']
  };
  // The cargo belongs to the terrain. Only the light on its rim varies.
  function cargo(g,w,h,place,poly,light=null){
    if(place!==3&&place!==4)return;
    const wreck=place===3,s=Math.min(w/810,h/600);
    g.save();
    g.translate(w*(wreck?.69:.34),h*(wreck?.874:.81));
    g.scale(s,s);
    if(light===null){
      if(wreck){
        const base=.096*h/s;
        poly(g,'#0b2d42',-64,base,-35,7,-23,-5,8,-2,31,-6,64,base);
        poly(g,'#13374c',-35,7,-23,-5,8,-2,-17,4,-42,base*.55);
      }
      poly(g,'#04162999',-47,2,-17,-5,24,-4,45,2,9,6);
      poly(g,'#11354b',-35,0,-28,-14,-13,-18,4,0);
      poly(g,'#245469',-35,0,-28,-14,-13,-18,-21,-8);
    }
    g.save();g.rotate(wreck?.61:-.48);
    if(light!==null){
      g.globalAlpha=Math.sin(light*PI)**2*.65;
      g.fillStyle='#ffdda3';g.fillRect(-10,-41,20,2);
      g.restore();g.restore();return;
    }
    for(const d of [-1,1]){
      g.beginPath();g.ellipse(d*12,-28,6,9,0,0,PI*2);g.strokeStyle='#80574b';g.lineWidth=3;g.stroke();
    }
    poly(g,'#68484a',-8,-40,8,-40,6,-29,15,-20,11,-7,4,0,-7,0,-15,-15,-13,-24,-6,-30);
    poly(g,'#ac6e50',-8,-40,-1,-40,0,-29,-6,-17,-4,0,-11,-7,-15,-15,-13,-24,-6,-30);
    g.fillStyle='#c48d60';g.fillRect(-10,-41,20,3);g.fillRect(-13,-21,26,2);
    g.restore();
    poly(g,'#09273c',-25,2,-9,-8,3,-6,19,-14,34,2,5,4);
    poly(g,'#18445a',-25,2,-9,-8,3,-6,-8,-3);
    poly(g,'#22576a',3,-6,19,-14,25,-7,13,-8);
    g.restore();
  }
  function glimpse(g,w,h,kind,u,dot,halo,poly,place){
    if(kind==='vase')return cargo(g,w,h,place,poly,u);
    const s=Math.min(w/900,h/600);
    g.save();
    g.globalAlpha=Math.min(1,u*7,(1-u)*7);
    if(kind==='shadow'){
      const course=u*2*PI;
      g.translate((u*1.86-.43)*w,h*(.42+.033*sin(course)));
      g.rotate(Math.atan2(h*.033*2*PI*cos(course),w*1.86));
      g.scale(s,s);
      whaleShadow(g,u*32,poly);
    }else if(kind==='veil'){
      for(let i=0;i<95;i++){
        const x=i/94,y=.37+.095*sin(x*6+5*u)+.045*sin(i*7.7+u*5);
        const k=.58+.42*sin(i+u*13);
        halo(g,x*w,y*h,14*s,'#74e3ff52');dot(g,x*w,y*h,s*(.55+1.8*k),'#b2fffe');
      }
    }
    g.restore();
  }
  const whaleOutline=[
    [-197,0],[-150,-5],[-81,-23],[41,-37],[120,-26],[163,-4],
    [128,12],[43,23],[4,22],[-54,66],[-39,19],[-135,8],
    [-194,6],[-234,32],[-218,2],[-240,-38]
  ];
  function whaleShadow(g,age,poly){
    // The bend builds from the rear of the torso and reaches the fluke last.
    const phase=age*2*PI/6.4;
    const tailLift=21*sin(phase-1.35);
    const pitch=.21*sin(phase-2.05);
    const cp=cos(pitch),sp=sin(pitch);
    const points=[];
    for(const [x,y] of whaleOutline){
      if(x<=-194){
        const fromTail=x+194;
        points.push(-194+fromTail*cp-y*sp,tailLift+fromTail*sp+y*cp);
      }else{
        const progress=Math.max(0,(-x-38)/156);
        const bend=progress*progress*(3-2*progress);
        points.push(x,y+21*bend*sin(phase-1.35*progress));
      }
    }
    poly(g,'#04132e77',...points);
  }
  // Light through a broken moving surface. The gaps between facets leave
  // open water, with no rocks or horizon to imply a nearby seabed.
  function openWater(g,w,h,t,flow,night,poly,halo){
    const focus=w*(.59+.04*sin(t*.097));
    const s=Math.min(h*.135,w*.115);
    g.save();
    g.globalAlpha=1-.71*night;
    halo(g,focus,s*.37,s*3.1,'#93fffb8c');
    for(let i=0;i<11;i++){
      const a=i/10-.5;
      const x=focus+w*(a*.57+.011*sin(i+t*.14));
      ray(g,x,s*.32,w*(a*1.04-.26+sin(.22*t+i)*.052),w*(.003+.009*cos(i*61)**2),h*(.56+.42*sin(i*31)**2),i%3?'#a7fafa2e':'#cfffff54');
    }
    // Broad, faint shafts carry the moving light into the lower water.
    for(let i=0;i<3;i++){
      const x=focus+w*(i-.9)*.148;
      ray(g,x,0,w*(-.52+i*.28+.034*sin(t*.095+i)+.034*flow),
        w*(.017+.006*cos(i*2+t*.081)),h*1.13,'#6ee9ff16');
    }
    // Wave crests travel at slightly different rates in each layer.
    for(let row=0;row<6;row++){
      const step=w/(9+3*row),base=s*(.022+row*.16);
      for(let j=-2;j<Math.ceil(w/step)+2;j++){
        const i=j+row*79,phase=t*(.38+.02*row)+i*3.1;
        const x=step*(j+.16*sin(phase)+.27*sin(31*i)+.1*flow),y=base+s*(.071*sin(phase)+.035*cos(7*i));
        const l=step*(.62+.54*cos(i*24)**2),k=s*(.06+.052*sin(phase+2));
        const bright=Math.abs(x-focus)<.17*w;
        poly(g,bright?'#bffaff3d':'#013e7066',x-l,y,x,y-k,x+l*.86,y-k*.22,x+l*.24,y+.61*k);
        poly(g,bright?'#ffffdd8c':'#66dbf455',x-l,y,x-l*.26,y-k*.42,x+l*.39,y-k*.1,x,y+k*.14);
      }
    }
    halo(g,focus,s*.37,s*.93,'#fffedce0');
    g.restore();
  }
  // Stable, irregular spacing in school coordinates. Keep the same neighbours
  // on redraw, on resize and when rendering a high-resolution photograph.
  function formation(seed){
    const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    const points=[];
    for(let i=0;i<64;i++){
      let x,y;
      for(let j=0;j<90;j++){
        const radius=Math.sqrt(rand()),angle=rand()*2*PI;
        x=radius*cos(angle);y=radius*sin(angle);
        if(points.every(p=>((p.x-x)*2.1)**2+(p.y-y)**2>.205**2))break;
      }
      points.push({x,y,z:rand(),phase:rand()*PI*2});
    }
    return points;
  }
  const flocks=[163,457,903,217,562,302,786,448,91,634,381,172,979].map(formation);
  // A change of course travels from the leaders towards the tail. Derive
  // pitch from the path so even the back row swims into each bend.
  function shoal(out,w,h,u,t,{group,dir,cx,cy,span,height,count,scale,alpha,deep=false,ocean=false,hunters,layer=0,rise=0}){
    const members=flocks[group],aspect=Math.min(1.35,h/w),pace=t*.21+group*2.7;
    const spread=span*(1+.075*sin(pace*.72));
    const depth=layer?-1490+layer*230:-1260+group*46;
    const bend=(layer?.061:.046)*Math.min(1,w/h);
    for(let i=0;i<count;i++){
      const p=members[i],drift=t*.42+p.phase;
      const along=p.x+.035*sin(drift)+.054*sin(pace+p.x*2+p.z);
      const x=cx+dir*spread*along;
      if(x<-.07||x>1.07)continue;
      const turn=pace+1.6*along+.23*p.z,bank=.57*pace+along*2.8;
      const side=p.y*(.92+.19*along)+.11*sin(drift*.77)+.12*sin(bank+p.z);
      let y=cy+height*side+bend*(sin(turn)+.51*sin(bank));
      let slope=rise+bend*(.21*cos(turn)+.061*cos(bank))+.035*height*cos(drift*.77);
      let flee=0;
      if(hunters){
        for(const a of hunters){
          const dx=(x-a.x)/.22,dy=(y-a.y)/.22;
          const weight=Math.exp(-dx*dx-dy*dy);
          const push=Math.tanh(3*dy+.65*side)*.18*weight;
          y+=push;slope-=dir*dx*push*.44;flee+=weight;
        }
      }
      const gleam=(.5+.5*cos(turn*2.3+p.z*1.7+p.phase*.23))**8;
      out.push({id:layer===2?100:99,x:w*x,y:h*y,z:depth+p.z*175,
        scale:u*scale*(.86+.25*p.z+.06*sin(p.phase)),
        yaw:(dir<0?PI:0)+.26*sin(turn)+.085*sin(drift),
        roll:.14*sin(bank)+.061*sin(drift),pitch:Math.atan(slope*aspect*24)+.045*sin(drift),
        phase:p.phase+t*((layer===2?3.8:5)+.42*p.z)+flee*1.7,drive:.34+.42*flee,
        opacity:alpha*(.76+.24*p.z),deep,ocean,layer,gleam,silver:!!hunters});
    }
  }
  // Passing silhouettes occupy two different depths. Stagger the crossings
  // so a group has already entered before the preceding one leaves.
  function openSchools(out,w,h,u,t,travel,sea,night){
    const density=Math.min(1.22,Math.max(.6,w/u/1120));
    const narrow=Math.max(0,Math.min(1,1.45-w/h));
    const age=t-sea.start;
    for(let layer=1;layer<=2;layer++){
      const lower=layer===2,dir=lower?sea.dir:-sea.dir;
      const speed=lower?.016:.021;
      const progress=age*speed+dir*travel*.15+(lower?.59:.41)+.077*sin(sea.phase+(layer-1)*2);
      for(let i=0;i<2;i++){
        const pass=progress+i*.5+.012*sin(t*.143+3*i+layer-1);
        const x=fract(pass)*1.8-.4;
        const phase=sea.phase+Math.floor(pass)*4.6+i*2.7+layer-1;
        const height=(lower?.074:.081)+.016*cos(phase)+.014*narrow;
        const cy=(lower?.752:.535)+.058*sin(age*.099+phase)+.036*cos(x*4.1+phase);
        const count=lower?13+3*sin(phase):33+8*cos(phase);
        const scale=lower?1.49+.21*cos(phase):.97+.1*sin(phase);
        shoal(out,w,h,u,t,{group:7+layer*2+i,dir,cx:dir>0?x:1-x,cy,
          count:Math.round(density*count),span:lower?.222+.053*narrow:.265+.014*narrow,
          height,scale:scale*(1+.09*narrow),alpha:(lower?.72:.58)*(1-.31*night),
          ocean:true,layer,rise:.058*.099*cos(age*.099+phase)-.036*4.1*1.8*speed*sin(x*4.1+phase)});
      }
    }
  }
  // Wrap whole groups only after the last fish leaves the frame.
  function schools(out,w,h,u,t,travel,kind,dir,level,deep=false){
    const silver=kind==='sardines',surface=kind==='surface';
    const progress=t*(silver?.017:surface?.022:.019)+travel*.21*dir;
    const density=Math.min(1,Math.max(.61,w/u/1200));
    for(let i=0;i<(silver?3:2);i++){
      const heading=kind==='reef'&&i===1?-dir:dir;
      const offset=silver?[.48,.86,.17][i]:[.39,.89][i];
      const track=fract(progress+offset+.022*sin(t*.17+i*3))*1.76-.38;
      const cx=heading>0?track:1-track;
      const cy=(silver?[.43,.28,.59][i]:surface?[.29,.21][i]:[.32,.61][i])+.048*sin(t*.082+i*2);
      shoal(out,w,h,u,t,{group:(silver?0:surface?3:5)+i,dir:heading,cx,cy,
        count:Math.ceil(density*(silver?[49,31,23][i]:surface?[25,18][i]:[17,13][i])),
        span:silver?[.235,.173,.147][i]:surface?.165:.118,height:silver?.078-i*.012:.047,
        scale:silver?.79-i*.1:surface?.7-i*.13:.86-i*.17,alpha:level*(.51-.062*i),
        deep,ocean:silver||surface});
    }
  }
  return {openWater,openSchools,schools,shoal,draw,types,names,shimmer,ray,surprises,glimpse,cargo};
})();
