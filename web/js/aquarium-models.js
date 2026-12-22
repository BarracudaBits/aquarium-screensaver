// Local, articulated low-poly meshes. In model space the nose is +X,
// the belly +Y and the near side +Z. One shared mesh per species.
const aquariumModels=(()=>{
  'use strict';
  const pi=Math.PI,tau=2*pi,{sin,cos,abs,min,max,sqrt}=Math;
  const clamp=(n,lo=0,hi=1)=>max(lo,min(hi,n));
  const ink=0x062039,white=0xfafff7;
  const cache=[];
  // Both fins share a stroke phase. The lag is along each fin, from root to tip.
  const mantaMotion={
    beat:drive=>1.25+drive*2.1,
    roll:bend=>-.86+(bend??0)*.20,
    fin(phase,x,span,out){
      const distance=max(0,span-5),progress=distance/39;
      const stroke=sin(phase-progress*1.17-x*.025);
      const angle=(.56*stroke-.06)*sqrt(progress);
      out.lift=distance*sin(angle);
      out.span=span-distance*(1-cos(angle));
    }
  };
  const mantaFin={lift:0,span:0};
  function build(id){
    const vertices=[],faces=[];
    let trunk;
    let lureCenter=null;
    const photophores=[];
    function point(x,y,z,joint=0){
      return vertices.push([x,y,z,joint])-1;
    }
    function tri(a,b,c,rgb){
      // Only colour the scales and fins. Specular light must never switch
      // eyes, outlines or dark stripes in and out of the pearl material.
      const red=rgb>>16&255,green=rgb>>8&255,blue=rgb&255,emissive=rgb>0xffffff;
      const pearlable=!emissive&&max(red,green,blue)>=96;
      faces.push([a,b,c,red,green,blue,emissive,pearlable]);
    }
    function quad(a,b,c,d,rgb){
      tri(a,b,c,rgb);tri(a,c,d,rgb);
    }
    // Sweep closed elliptical sections along the spine.
    function hull(sections,paint,sides=16,joint=0,ringLean=null){
      trunk??={sections,sides,start:vertices.length};
      let last;
      for(let i=0;i<sections.length;i++){
        const [x,h,d,y=0,z=0]=sections[i], ring=[];
        const lean=ringLean?ringLean(x):0;
        for(let j=0;j<sides;j++){
          const base=tau*j/sides,a=lean?base+lean*sin(base):base;
          ring.push(point(x,y-h*cos(a),z+d*sin(a),joint));
        }
        if(last){
          for(let j=0;j<sides;j++){
            const k=(j+1)%sides;
            const tone=typeof paint==='function'?paint(i-1,-cos(tau*(j+.5)/sides),j):paint;
            quad(last[j],last[k],ring[k],ring[j],tone);
          }
        }
        last=ring;
      }
    }
    // Sample the faceted hull at a marking's location, including the taper
    // towards the tail. z is the distance from the centreline to either flank.
    function flankDepth(sections,x,y,sides){
      const i=sections.findIndex(row=>row[0]>=x);
      if(i<1)return 0;
      const a=sections[i-1],b=sections[i],u=(x-a[0])/(b[0]-a[0]);
      const h=a[1]+u*(b[1]-a[1]),d=a[2]+u*(b[2]-a[2]);
      const center=(a[3]||0)*(1-u)+(b[3]||0)*u;
      const level=(y-center)/h;
      if(abs(level)>=1||!h)return 0;
      const step=tau/sides,j=Math.floor(Math.acos(-level)/step);
      const lo=j*step,hi=lo+step,v=(level+cos(lo))/(cos(lo)-cos(hi));
      return d*(sin(lo)*(1-v)+sin(hi)*v);
    }
    function oval(color,x,y,z,sx,sy,sz,joint=0,n=8){
      const layers=[];
      for(let i=0;i<=6;i++){
        const a=i*pi/6;
        layers.push([x-sx*cos(a),sy*sin(a),sz*sin(a),y,z]);
      }
      hull(layers,color,n,joint);
    }
    // Two ridges on opposite sides give a fin volume even when seen edge-on.
    function fin(color,light,pts,joint=0,width=.6){
      const start=vertices.length;
      const ids=pts.map(p=>point(...p,joint));
      const mid=[0,1,2].map(axis=>pts.reduce((a,p)=>a+p[axis],0)/pts.length);
      // Measure thickness across the fin, including horizontal flukes.
      const normal=[0,0,0];
      for(let i=0;i<pts.length;i++){
        const [x,y,z]=pts[i], [u,v,w]=pts[(i+1)%pts.length];
        normal[0]+=(y-v)*(z+w);normal[1]+=(z-w)*(x+u);normal[2]+=(x-u)*(y+v);
      }
      const length=Math.hypot(...normal)||1;
      for(const side of [-1,1]){
        const center=point(...mid.map((v,i)=>v+normal[i]/length*side*width),joint);
        ids.forEach((v,i)=>tri(v,ids[(i+1)%ids.length],center,i<2?light:color));
      }
      if(joint===1){
        const root=Math.abs(pts[0][2]),span=Math.max(...pts.map(p=>abs(p[2])))-root;
        for(let i=start;i<vertices.length;i++)vertices[i][4]=span>0?clamp((abs(vertices[i][2])-root)/span):0;
      }
    }
    // Dorsal and anal membranes grow from the actual body rings. Profile
    // values specify the free height and rearward sweep at points on the back.
    function skinFin(lower,profile,color){
      const tint=factor=>[16,8,0].reduce((rgb,shift)=>rgb|(min(255,Math.round(((color>>shift)&255)*factor))<<shift),0);
      const baseColor=tint(.86),rayColor=tint(.95);
      const {sections,sides,start}=trunk,axis=lower?Math.floor(sides/2):0;
      let previous,segment=0;
      for(let i=0;i<sections.length;i++){
        const [x,h,,y=0]=sections[i];
        if(x<profile[0][0]||x>profile.at(-1)[0])continue;
        while(segment<profile.length-2&&x>profile[segment+1][0])segment++;
        const a=profile[segment],b=profile[segment+1],u=(x-a[0])/(b[0]-a[0]);
        const rise=a[1]+u*(b[1]-a[1]),sweep=a[2]+u*(b[2]-a[2]);
        const ring=start+i*sides,sign=lower?1:-1;
        const tip=rise>0?point(x-sweep,y+sign*(h+rise),0):ring+axis;
        const left=ring+(axis+sides-1)%sides,right=ring+(axis+1)%sides;
        function shoulder(root){
          if(!rise)return root;
          const p=vertices[root],q=vertices[tip];
          return point(p[0]+(q[0]-p[0])*.29,p[1]+(q[1]-p[1])*.29,p[2]*.86);
        }
        const row=[left,shoulder(left),tip,shoulder(right),right];
        if(previous){
          for(let k=0;k<4;k++){
            const tone=k===0||k===3?baseColor:i%3===0?rayColor:color;
            quad(previous[k],row[k],row[k+1],previous[k+1],tone);
          }
        }
        previous=row;
      }
    }
    // A series of thin closed sections, fuller at the leading edge and
    // tapering to the trailing edge. Both sides meet at the same outline.
    function blade(color,light,rows,normal,thickness,joint=0){
      const root=abs(rows[0][0][2]),span=abs(rows.at(-1)[0][2])-root;
      let previous;
      for(let i=0;i<rows.length;i++){
        const [front,back]=rows[i],u=i/(rows.length-1);
        const chord=Math.hypot(...front.map((p,j)=>back[j]-p));
        const depth=min(chord*.19,thickness*(1-.82*u));
        const mid=front.map((p,j)=>p+.4*(back[j]-p));
        function vertex(p){
          const index=point(...p,joint);
          if(joint===1)vertices[index][4]=span>0?clamp((abs(p[2])-root)/span):0;
          return index;
        }
        const nose=vertex(front);
        const row=chord<.001?[nose,nose,nose,nose]:[nose,
          vertex(mid.map((p,j)=>p+depth*normal[j])),vertex(back),
          vertex(mid.map((p,j)=>p-depth*normal[j]))];
        if(previous)for(let k=0;k<4;k++){
          const next=(k+1)%4;
          quad(previous[k],row[k],row[next],previous[next],k===0||k===3?light:color);
        }
        if(i===0||i===rows.length-1)quad(...row,color);
        previous=row;
      }
    }
    function forkTail(x,len,height,color,notch=.46,lower=1){
      // A single continuous fan, with two independently tapered lobes.
      const rows=[[-1,-1,-1],[-.81,-.77,-.97],[-.42,-.33,-(.52+.48*notch)],
        [-.12,3/len,-notch-.04],[0,3/len,-notch],[.12,3/len,-notch-.04],[.42,-.33,-(.52+.48*notch)],[.81,-.77,-.97],[1,-1,-1]]
        .map(([v,fore,aft])=>{
          const y=v*height*(v>0?lower:1);
          return [[x+fore*len,y,0],[x+aft*len,y,0]];
        });
      blade(color,color,rows,[0,0,1],min(1.05,height*.1));
    }
    function paddleTail(x,len,height,color,light){
      const rows=[[1,-.72,-.72],[.82,-.5,-.91],[.43,-.11,-.99],[.12,.18,-1],
        [-.12,.18,-1],[-.43,-.11,-.99],[-.82,-.5,-.91],[-1,-.72,-.72]]
        .map(([v,fore,aft])=>[[x+fore*len,v*height,0],[x+aft*len,v*height,0]]);
      blade(color,light,rows,[0,0,1],min(1.05,height*.11));
    }
    function pectorals(x,y,z,length,spread,drop,color,light,joint=1){
      for(const side of [-1,1]){
        const rows=[[0,.08,-.20,-.26,.28],[.28,.02,-.40,-.28,.78],[.64,-.14,-.83,-.17,1.15],
          [.91,-.44,-1,.10,1.03],[1,-.76,-.88,.46,.74]].map(([u,front,back,top,bottom])=>{
            const span=side*(z+u*spread);
            return [[x+front*length,y+top*drop,span],[x+back*length,y+bottom*drop,span]];
          });
        blade(color,light,rows,[0,-1,0],min(1.25,length*.085),joint);
      }
    }
    function cable(path,radius,color,joint){
      // A tube with a moving perpendicular frame, for curved lures and tentacles.
      let prev;
      path.forEach(([x,y,z],i)=>{
        const a=path[max(0,i-1)],b=path[min(path.length-1,i+1)];
        const angle=Math.atan2(b[1]-a[1],b[0]-a[0]);
        const r=radius*(1-.5*i/path.length),ring=[];
        for(let j=0;j<5;j++){
          const q=j*tau/5,k=cos(q)*r;
          ring.push(point(x-sin(angle)*k,y+cos(angle)*k,z+sin(q)*r,joint));
        }
        if(prev)for(let j=0;j<5;j++)quad(prev[j],prev[(j+1)%5],ring[(j+1)%5],ring[j],color);
        prev=ring;
      });
    }
    function eyes(x,y,z,r,iris,upwardTilt=0){
      for(const d of [-1,1]){
        const start=vertices.length;
        oval(ink,x,y,d*z,r*1.12,r*1.12,r*.59);
        oval(iris,x,y,d*(z+.29*r),r*.92,r*.92,r*.45);
        oval(ink,x+.14*r,y,d*(z+.62*r),r*.64,r*.67,r*.24);
        oval(0x1ffffff,x+.28*r,y-.32*r,d*(z+.83*r),r*.18,r*.18,r*.12,0,5);
        if(upwardTilt){
          const c=cos(upwardTilt),s=sin(upwardTilt);
          for(let i=start;i<vertices.length;i++){
            const v=vertices[i],dy=v[1]-y,dz=d*v[2]-z;
            v[1]=y+c*dy-s*dz;
            v[2]=d*(z+s*dy+c*dz);
          }
        }
      }
    }
    function pairedFins(x,y,z,len,dark,pale){
      pectorals(x,y+1,z,len,7,len*.44,dark,pale);
    }
    if(id>=27&&id<99){
      aquariumFauna.build(id,{hull,fin,oval,cable,eyes,flankDepth,skinFin,forkTail,paddleTail,pectorals,blade});
    }else if(id>=17&&id<99){
      aquariumReef.build(id,{point,tri,hull,oval,fin,cable,eyes,flankDepth,skinFin,forkTail,pectorals,blade});
    }else if(id===9||id===15){
      // Barracuda: narrow keel, two separated dorsals, projecting mandible,
      // countershading, dark vertical bars and a deeply forked caudal fin.
      const rings=[[-39,0,0],[-36,2.1,1.8],[-31,2.6,2.3],[-27,3.8,3],
        [-23,4.7,3.6],[-19,5.5,4.1],[-15,6.1,4.6],[-11,6.7,5],
        [-7,7.3,5.4],[-3,7.8,5.7],[1,8.2,6],[5,8.4,6.2],
        [10,8.6,6.3],[15,8.4,6.2],[20,8,6.1],[25,7.3,5.7],
        [30,6.6,5.1],[35,5.2,4.4,.4],[41,3.6,3.4,1.1],
        [48,2.1,2.4,1.9],[53,1.1,1,2.3],[54,0,0,2.3]];
      hull(rings,(i,v)=>{
        if(v<-.92)return 0x156386;
        if(v<-.57)return 0x169eb5;
        if(v<-.29)return 0x3bcdd4;
        if(v<0)return 0x77e7e1;
        if(v<.29)return i<17?0x094569:0x7ccbd3;
        return v>.8?0xb7e6ea:0x82dee1;
      },20);
      for(const s of [-1,1]){
        for(const i of [4,6,8,11,13]){
          const [x,h]=rings[i];
          const marking=(px,py,inset)=>point(px,py,s*(flankDepth(rings,px,py,20)+inset));
          const peak=marking(x-2,-h*.85,-.16);
          const aft=marking(x-3,-h*.56,.14);
          const fore=marking(x+1.4,-h*.58,.14);
          const tip=marking(x+1.7,-h*.065,-.14);
          tri(peak,aft,fore,0x08728c);tri(aft,fore,tip,0x146580);
        }
        fin(0x0a5276,0x18b6c8,[[-33,-1,0],[-41,5*s,0],[-56,16*s,0],
          [-53,9*s,0],[-47,0,0],[-36,0,0]],0,1.05);
        fin(0x065784,0x19a6c1,[[-29,s*3,0],[-31,10*s,0],[-26,9*s,0],[-19,5*s,0]]);
        fin(0x1c7194,0x2fbad0,[[10,6,2*s],[6,7,3*s],[1,11,5*s],
          [0,13,5.5*s],[4,12.5,5*s],[9,8,3*s]]);
        // Gill edge and jaw seam follow the tapered contours of the head.
        cable([[27,-5,s*4.4],[24,-1,s*5.96],[25,3,s*5.46],[29,5,s*3.6]],.62,0x145179,0);
        cable([[35,1.2,s*4.5],[39,2.4,s*3.75],[46,2.9,s*2.9],[51,2.6,s*1.72],[53,2.1,s*.98]],.68,ink,0);
      }
      hull([[33,0,0,4],[40,1.1,3.1,4],[49,1.15,2.3,3.85],[54,1,1.4,3.05],[56,0,0,1.6]],0xc8f6f1,10);
      skinFin(false,[[-15,0,0],[-7,8.6,2.2],[1,1,.4],[5,0,0]],0x1489a9);
      pairedFins(21,1,5.25,16,0x07517a,0x1e95ac);
      eyes(33,-1.7,4.46,2.43,0xffcb70);
    }else if(id===3){
      // Shell, articulated foreflippers and short steering paddles.
      hull([[-25,0,0],[-21,4,9],[-14,7,14],[-4,9,16],[7,8,15],[15,6,11],[20,0,0]],
        (i,v,j)=>v>.28?0xd4c380:v>-.28?0x75b679:(i+Math.floor(j/2))%2?0x187064:0x218270);
      for(const s of [-1,1]){
        cable([[-20,-2,8*s],[-13,-3.3,12.6*s],[-3,-4.5,14*s],[8,-4,13*s],[16,-3,9*s]],.65,0x80b77b,0);
        for(const x of [-11,2,12]){
          const h=x===2?8.85:x===12?7.4:8;
          cable([[x, -h,0],[x-3,-h*.97,s*5.2],[x-3,-h*.84,s*9],[x,-h*.48,s*(x===12?11:13)]],.48,0x479c77,0);
        }
      }
      oval(0x5ba48c,20,1,0,9,4,5);
      oval(0x88bf8f,27,.4,0,6,4.6,5.2);
      eyes(29,-.45,4.35,1.45,0xffedb5);
      for(const s of [-1,1]){
        fin(0x0a595f,0x38a18e,[[11,1,s*8],[19,0,s*13],[16,1,s*24],[5,2,s*33],
          [0,2,s*32],[4,2,s*22],[6,2,s*13]],2,1.2);
        fin(0x176569,0x328c7f,[[-13,2,s*8],[-24,2,s*12],[-28,3,s*19],[-21,3,s*18],[-13,2,s*13]],3);
      }
    }else if(id===4){
      hull([[-23,0,0],[-9,3,7],[6,5,11],[18,4,9],[24,0,0]],
        (i,v)=>v>.25?0xbfe2da:0x115979);
      cable([[-17,0,0],[-25,1,0],[-37,1,0],[-52,0,0],[-62,0,0]],1.08,0x083456,4);
      for(const s of [-1,1]){
        let last;
        for(const [z,x1,x2,r] of [[5,20,-21,3],[8,20,-20,2.87],[11,19,-18,2.5],[17,14,-14,2],[21,10.5,-13.1,1.78],[25,6,-13,1.45],[32,-2,-14,1],[36,-6.8,-14.5,.76],[39,-10,-15,.6],[44,-15,-15,.1]]){
          const ring=[[x1,0],[x1*.77+x2*.23,-r],[x1*.33+x2*.67,-r*.7],[x2,0],[x1*.5+x2*.5,r]].map(([x,y])=>point(x,y,z*s,5));
          if(last)for(let j=0;j<5;j++)quad(last[j],last[(j+1)%5],ring[(j+1)%5],ring[j],[0x37a5bb,0x146080,0x0a3559,0x86babe,0xbde2de][j]);
          last=ring;
        }
        fin(0x083452,0x16627f,[[16,0,s*4],[26,1,s*6],[30,0,s*11],[22,-2,s*9],[15,0,s*9]]);
      }
      eyes(19,-1,7.6,1.34,0x9beee9);
    }else if(id===6){
      let last;
      for(const [height,radius,col] of [[-30,.01,0xdcf8ff],[-28,10,0xa0fffb],[-24,17,0x69e5ed],
        [-17,22,0x37bada],[-10,25,0x429dcc],[-6,25,0x19bfffa],[-4,22,0x9deffd],[-8,.1,0x467cba]]){
        const ring=[];
        for(let i=0;i<24;i++)ring.push(point(radius*cos(i*tau/24),height+(height>-9?1.35*cos(i*pi*.5):0),radius*sin(i*tau/24),6));
        if(last)for(let i=0;i<24;i++)quad(last[i],last[(i+1)%24],ring[(i+1)%24],ring[i],col);
        last=ring;
      }
      for(let i=0;i<12;i++){
        const p=[],a=i*tau/12,r=i%3===0?9:19;
        for(let k=0;k<=9;k++)p.push([r*cos(a),-10+k*(4+1.25*sin(i*7)),r*sin(a)]);
        cable(p,i%3===0?2.45:.92,i%2?0x188fafa:0x79bfe6,7);
      }
    }else if(id===10){
      // Broad flattened head, five gill slits, spotted back and asymmetric tail.
      const sections=[[-46,0,0],[-41,3,3],[-32,5,4],[-20,8,7],[-8,10,9],[7,11,11],[24,10,12],[35,8,13],[42,5,10],[44,0,0]];
      hull(sections,
        (i,v)=>v>.42?0xc1e1dc:v>0?0x4e91a4:0x295a7b);
      // Interpolate on the same sixteen-sided skin as the hull, including its
      // flat facets. A marking should break the surface only by its own thickness.
      const skin=(x,angle,side)=>{
        const i=sections.findIndex(r=>r[0]>=x);
        const [a,b]=[sections[i-1],sections[i]],t=(x-a[0])/(b[0]-a[0]);
        const h=a[1]+(b[1]-a[1])*t,d=a[2]+(b[2]-a[2])*t;
        const sector=tau/16,lo=Math.floor(angle/sector)*sector,u=(angle-lo)/sector;
        return [x,-h*((1-u)*cos(lo)+u*cos(lo+sector)),side*d*((1-u)*sin(lo)+u*sin(lo+sector))];
      };
      skinFin(false,[[-32,0,0],[-20,12,-2],[-8,2,1],[7,0,0]],0x39758e);
      fin(0x326787,0x4c879e,[[-42,2,0],[-57,-21,0],[-55,-12,0],[-49,1,0],[-55,13,0],[-40,3,0]]);
      pectorals(13,4,7,28,18,8,0x2d6484,0x5395a2);
      for(const d of [-1,1]){
        for(let i=0;i<5;i++)cable([skin(10+i*2,1.18,d),skin(9+i*2,1.66,d),skin(10+i*2,1.96,d)],.45,ink);
        for(let i=0;i<12;i++){
          const x=-29+5.25*i;
          for(let k=0;k<3;k++){
            const angle=.29+k*.55;
            oval(0xa6e6e1,...skin(x+1.5*(k%2),angle,d),1,.8,.85,0,5);
          }
        }
        cable([skin(37,1.86,d),skin(40,1.98,d),skin(42,2.1,d),skin(43.6,2.25,d)],.66,ink);
      }
      eyes(36,-1,12.5,1.35,0xf6da85);
    }else if(id===11||id===14){
      const squid=id===14;
      const skin=squid?0xa24666:0xda6246;
      if(squid){
        hull([[-64,0,0],[-48,8,6],[-20,11,9],[-6,9,7],[0,0,0]],(i,v)=>v<0?0xbc4564:0xeb7d71);
        for(const d of [-1,1])fin(skin,0xed8a82,[[-64,0,0],[-48,3,17*d],[-34,2,15*d],[-25,0,6*d]]);
      }else oval(0xe77358,-6,-10,0,16,16,14);
      oval(skin,4,0,0,12,10,11);
      eyes(9,-2,9,3.8,0xffd88b);
      for(let j=0;j<(squid?10:8);j++){
        // The two long feeding tentacles emerge between the arm pairs.
        const a=tau*(j<8?j:j===8?1.5:6.5)/8,path=[];
        for(let k=0;k<=14;k++){
          const u=k/14,r=6+u*18;
          path.push(squid?[9+u*(j>7?66:34),cos(a)*r*.58+4*sin(6*u+a)*u,sin(a)*r*.66]:
            [4+cos(a)*(r+9*u)+5*u*sin(8*u+a),4+u*21+4*u*sin(8*u+a),sin(a)*r]);
        }
        cable(path,j>7?1.15:2.55,j%2?skin:0xff9a73,9);
        if(j>7)oval(0xe67476,...path.at(-1),5,1.7,1.7,9);
      }
    }else if(id===12){
      hull([[-24,0,0],[-22,16,5],[-13,23,9],[0,26,10],[12,23,10],[23,16,7],[29,5,3],[30,0,0]],
        (i,v)=>i===0?0x42738a:v<-.35?0x4a879c:v<.45?0x76bdbe:0xc9e5d7);
      for(const d of [-1,1]){
        const rows=[[16,0,-18],[24,-2,-19],[33,-8,-20],[41,-13,-22],[46,-19,-21]]
          .map(([y,front,back])=>[[front,d*y,0],[back,d*y,0]]);
        blade(0x3c788d,0x76adb5,rows,[0,0,1],1.7,10);
      }
      pairedFins(9,1,9,14,0x497b90,0xa2d5cb);
      eyes(19,-6,7.6,3.1,0xffd786);
      oval(0xbde4d8,29,1,0,2,3,3);
    }else if(id===13||id===16){
      const whiteWhale=id===16;
      const top=whiteWhale?0xc2ecf6:0x25445f,under=whiteWhale?0xf9fcff:0x658495;
      const shape=[[-48,0,0],[-42,3,4],[-32,5,5],[-18,9,8],[0,12,11],[14,13,12]];
      hull(shape.concat(whiteWhale?[[24,11,10],[28,6,6,3],[35,2,3,5],[36,0,0,5]]:
        [[23,16,12,-2],[42,15,12,-4],[48,12,9,-5],[50,0,0,-5]]),(i,v)=>v>.5?under:top);
      if(whiteWhale)oval(0xdbf8ff,23,-4,0,9,9,9);
      else fin(top,0x3e6280,[[-27,-5,0],[-18,-12,0],[-9,-9,0]]);
      for(const d of [-1,1]){
        fin(top,under,[[-39,1,0],[-48,0,19*d],[-56,0,22*d],[-51,0,5*d],[-53,0,0]],11);
        fin(top,under,[[12,4,8*d],[0,14,17*d],[-6,14,18*d],[3,7,9*d]],1);
        if(!whiteWhale)cable([[17,9,8*d],[30,10,6*d],[44,9,2*d]],1.7,0x7192a4);
      }
      eyes(whiteWhale?22:20,whiteWhale?2:6,whiteWhale?10:10.8,1.55,0x73c2ce);
    }else if(id===100){
      // Larger midwater silhouettes need a distinct back, keel and forked tail.
      hull([[-13,0,0],[-10,1.1,.85],[-4,3.2,2],[3,4.1,2.7],[9,2.4,1.6],[14,0,0]],
        (i,v)=>v<-.35?0x0b3458:v<.35?0x236f96:0x5ca7b7,6);
      // Only three chords per lobe are visible at this distance.
      for(const d of [-1,1])blade(0x144974,0x19547d,[
        [[-9,0,0],[-14,0,0]],[[-13,3*d,0],[-16,3*d,0]],
        [[-18,6*d,0],[-18,6*d,0]]],[0,0,1],.46);
      fin(0x134570,0x164c71,[[-6,-2,0],[-4,-6,0],[2,-3,0]]);
      fin(0x215976,0x206081,[[-6,2,0],[-4,5,0],[0,2,0]]);
    }else if(id===99){
      // Distant shoal, using a much coarser mesh.
      hull([[-14,0,0],[-4,3,2],[4,4,2.7],[12,0,0]],0x185577,5);
      blade(0x15436b,0x165278,[[[-16,-5,0],[-16,-5,0]],[[-9,0,0],[-13,0,0]],
        [[-15,5,0],[-15,5,0]]],[0,0,1],.38);
    }else if(id===8){
      // The final body ring is the lower jaw and lip of an open, oblique mouth.
      const body=[[-25,0,0],[-22,3,2.2],[-18,6,4],[-13,11,7.8],[-6,15,10.6],
        [2,17.2,12.4],[9,17,13],[15,15,12],[19,12,10.8,1.5],[21,6.3,8.8,4]];
      const sides=16;
      hull(body,(i,v)=>v>.48?0x35314e:v<-.46?0x72618a:0x55486c,sides);
      const lip=(body.length-1)*sides;
      const throat=point(15,4,0);
      for(let j=0;j<sides;j++){
        const v=vertices[lip+j],height=(v[1]-4)/6.3;
        // Set the mouth corners back into the cheeks. Both jaw tips project
        // beyond the corners, so the opening reads even in a lateral view.
        const side=1-height*height;
        vertices[lip-sides+j][0]-=4*side;
        vertices[lip-2*sides+j][0]-=1.5*side;
        v[0]=17+1.7*height+8*height*height;
        tri(lip+j,lip+(j+1)%sides,throat,j<4||j>12?0x29233a:0x38293b);
      }
      paddleTail(-22,12,8,0x413955,0x65577c);
      skinFin(false,[[-22,0,0],[-18,4,2],[-13,4,2],[-6,0,0]],0x625276);
      skinFin(true,[[-22,0,0],[-18,3.8,2],[-13,3,2],[-6,0,0]],0x423958);
      pectorals(5,3,10.4,11,7,5,0x493e63,0x78628a);
      eyes(13,-6.8,11.1,2.95,0xe3c78e);
      const tip=[30,-20,0];
      cable([[7,-15,0],[7,-21,0],[12,-28,0],[20,-31,0],[27,-27,0],tip],1.18,0xbda6c6,8);
      oval(0x1fff4be,...tip,3,3,3,8);
      lureCenter=point(...tip,8);
    }else if(id===7){
      const body=[[-25,0,0],[-21,2.5,2],[-16,4.2,3],[-10,6.6,4.5],[-3,8.5,5.3],
        [4,9.3,5.9],[11,10,6.3],[17,9.5,6.1],[21,7.2,4.7],[24,3.8,3],[25,0,0]];
      hull(body,(i,v)=>v<-.48?0x384858:v<-.15?0x677988:v<.40?0x9daeb4:0xbfc6bf);
      forkTail(-21,13,8,0x586776,.42);
      skinFin(false,[[-16,0,0],[-10,4,3],[-3,3,2],[4,0,0]],0x65727e);
      skinFin(true,[[-21,0,0],[-16,3,2],[-10,2,1],[-3,0,0]],0x8c979b);
      pairedFins(8,1,5,10,0x6f8088,0x9daeb2);
      eyes(15,-2.5,5.8,4.8,0xb7c9c6);
      for(const d of [-1,1])for(const [x,y] of [[-16,2],[-11,3.8],[-6,4.7],[0,6],[5,6.4],[10,5.4],[16,5.7]]){
        const z=flankDepth(body,x,y,16)*d;
        oval(0x1abf3df,x,y,z,1,.85,.82,0,6);
        photophores.push(point(x,y,z));
      }
    }else{
      const tones={
        0:[0xff832e,0xffbd55,0xd64623],1:[0x2967db,0x4caafa,0x1340ac],
        2:[0xf2eed9,0xffdb55,0x41444a],5:[0x265198,0xffda67,0x163467]
      };
      const [base,bright,dark]=tones[id],height=id===0?14:id===1?16:18;
      const shape=[[-27,0],[-24,.22],[-20,.39],[-18,.54],[-14,.72],[-12,.8],
        [-8,.92],[-5,.97],[-3,.99],[2,1],[4,1],[9,.94],[11,.88],[13,.82],[17,.71],[19,.62],[23,.45],[27,.21],[30,0]];
      const sections=shape.map(([x,v])=>[x,v*height,sqrt(v)*7.6]);
      const sides=id===2||id===5?40:16;
      // Bend the painted rings on both flanks. Colour boundaries are mesh edges
      // and follow exactly the same vertebrae as the rest of the skin.
      const lean=id===2?x=>.85-1.6*clamp(abs(x-4)/13):
        id===5?x=>.57-.95*clamp((x+22)/38):null;
      hull(sections,(i,v,j)=>{
        if(id===0){
          if([3,8,13].includes(i))return 0xfffce9;
          if([2,4,7,9,12,14].includes(i))return ink;
        }
        if(id===1&&((v<-.37&&v>-.88&&i<14)||(v<.3&&i<6)||(i===6&&v<.6)))return 0x09234f;
        const band=min(j,sides-1-j),x=shape[i][0];
        if(id===2){
          if(x< -12)return 0xf3c33d;
          if(x>=13&&x<19)return 0x272d36;
          if(x<11&&[4,8,12,16].includes(band))return 0x4e5053;
          return base;
        }
        if(id===5){
          if(x>=11){
            const eyeBand=6.2+(x-11)*.27;
            if(x<27&&abs(band-eyeBand)<2.1)return 0x132637;
            return band>11?0xb1cad0:0x91b3c2;
          }
          if(x>=4&&band>=9+(11-x)*.47&&band<=16+(11-x)*.25)return 0x183154;
          return [3,6,9,12,15,18].includes(band)?bright:base;
        }
        return v<-.51?bright:v>.58?dark:base;
      },sides,0,lean);
      if(id===2||id===5){
        paddleTail(-24,14,9,0xeeb941,bright);
        skinFin(false,[[-24,0,0],[-18,7,3],[-8,4.8,2],[4,3,1],[17,0,0]],id===2?0xffce47:0x385d9c);
        skinFin(true,[[-24,0,0],[-18,6.5,3],[-8,4.2,2],[4,2,1],[13,0,0]],id===2?0xebbd43:0x355785);
        if(id===2){
          // The filament grows out of the yellow soft dorsal behind the eyespot.
          cable([[-14,-15,0],[-18,-17,0],[-23,-21,0],[-29,-22,0]],1.12,0xffda70,0);
          for(const d of [-1,1])oval(0x29303a,-14,-10.7,flankDepth(sections,-14,-10.7,sides)*d,2.9,2.8,1.65);
        }
      }else{
        if(id===0)paddleTail(-24,15,12,base,bright);
        else forkTail(-24,15,13,0xffc541,.42);
        skinFin(false,[[-24,0,0],[-14,height*.52,4],[-5,height*.30,1.8],[4,height*.22,.8],[17,0,0]],bright);
        skinFin(true,[[-24,0,0],[-14,height*.52*.84,4],[-3,height*.19,1.5],[11,0,0]],base);
      }
      pairedFins(8,1,7,12,dark,id===1?0xffe456:id===5?0x547bae:bright);
      eyes(19,-height*.23,5.7,id===2||id===5?2.45:3.26,white);
      for(const d of [-1,1])cable([[24,height*.16,3.9*d],[27,height*.12,3.28*d],[30,0,0]],.5,ink,0);
    }
    return {vertices,faces,lureCenter,photophores,coords:new Float32Array(vertices.length*3)};
  }

  // Integrate a chain of fixed-length vertebrae from the head towards the
  // tail. Each segment lags its neighbour. Cross sections stay perpendicular
  // to the spine instead of stretching when the caudal fin changes direction.
  const spine=new Float32Array(4*34);
  function flex(id,phase,effort,bend){
    const long=[9,10,15,25,28,35,39,41,42,43,48].includes(id), step=long?2.45:1.75;
    let x=long?21:13,z=0;
    for(let i=0;i<34;i++){
      const u=i/33;
      const wave=sin(phase-u*4.36)*(.52+.64*effort)*u*u;
      const angle=wave+bend*u*.94;
      const k=i*4;
      spine[k]=x;spine[k+1]=z;spine[k+2]=cos(angle);spine[k+3]=sin(angle);
      x-=step*spine[k+2];z+=step*spine[k+3];
    }
    return step;
  }
  function pose(model,a){
    const {id,phase,yaw,roll,pitch,scale,x:cx,y:cy,z:cz}=a;
    const drive=a.drive||.25,bend=a.bend||0;
    const sy=sin(yaw),cyaw=cos(yaw),sr=sin(roll),cr=cos(roll),sp=sin(pitch),cp=cos(pitch);
    const sw=sin(phase),cw=cos(phase),pulse=(1+sw)*.5;
    const fish=(id<17||id>=25)&&![3,4,6,11,12,13,14,16].includes(id), step=fish?flex(id,phase,drive,bend):0;
    const out=model.coords;
    const hide=id===17?(a.hide||0):0;
    const folded=clamp(hide/.72);
    const legAngle=1.12*folded*folded*(3-2*folded);
    const legCos=cos(legAngle),legSin=sin(legAngle);
    const armAngle=.54*clamp(hide/.38);
    const armCos=cos(armAngle),armSin=sin(armAngle);
    const retreat=clamp(hide/.92);
    const travel=retreat*retreat*(3-2*retreat);
    let k=0;
    for(const v of model.vertices){
      let x=v[0],y=v[1],z=v[2];
      const joint=v[3];
      if(joint>=20&&joint<=23){
        const lift=clamp((y+1)/13),t=phase*2+joint*pi+(z>0?pi:0);
        x+=lift*2.7*sin(t);y-=lift*2.2*max(0,cos(t));
      }
      if(joint===24||joint===34)y+=sin(phase+z*.12)*1.4;
      if(joint===25)y+=.64*sin(phase+x*.14+z*.08);
      if(joint===26)y+=sin(phase+z*.04)*clamp((x-14)/27)*4;
      if(joint===27)y+=clamp((x-12)/17)*(1+sw);
      if(joint===28)x+=sw*clamp(y/25)*2;
      if(joint===30){
        const lift=clamp((-y-6)/22);
        y+=lift*(3+3*sin(.37*phase));z+=lift*2.5*sin(phase*.54+x*.083);
      }
      if(joint===31){
        const span=clamp((abs(z)-4)/6);
        y-=span*(1+.6*sin(phase*.53));z*=1-span*(.12+.08*cos(.53*phase));
      }
      if(joint===32)z+=clamp((-y-14)/15)*sin(x*.095+phase*.6)*4;
      if(joint===29)z+=sin(phase*5)*clamp((-x-6)/8)*3;
      if(id===21)y+=clamp((-x+14)/46)*sin(.13*x+phase)*3;
      if(hide>0&&joint!==0){
        // Swing each walking leg around its attachment on the thorax.
        // Keep the carapace, eyes and pincers at their modelled sizes.
        if(joint>=20&&joint<=22){
          const side=Math.sign(z),hipX=12-(joint-20)*5,hipZ=side*5.85;
          const dx=x-hipX,dz=z-hipZ;
          x=hipX+dx*legCos+side*dz*legSin;
          z=hipZ+dz*legCos-side*dx*legSin;
        }else if(joint===34){
          const side=Math.sign(z),hipZ=side*7.28,dx=x-7,dz=z-hipZ;
          x=7+dx*armCos+side*dz*armSin;
          z=hipZ+dz*armCos-side*dx*armSin;
        }
        x-=40*travel;y-=4*travel;
        // Confine only the hidden geometry behind the lip to the shell
        // interior, so it cannot reappear through the sides or pointed end.
        if(x<6&&travel>0){
          const inset=clamp((6-x)/7)*clamp(travel*3);
          const dy=y+4,r=Math.hypot(dy,z);
          if(r>9){const limit=1-inset*(1-9/r);y=dy*limit-4;z*=limit}
          x=max(x,-5);
        }
      }
      if(joint===1){
        const u=v[4];
        const stroke=id===8 ? .73+.27*drive : 1;
        y+=u*sw*2.9*stroke;
        z+=Math.sign(z)*u*cw*2.7*stroke;
      }
      if(joint===9){
        const u=clamp(id===11?(y-5)/21:(x-9)/50);
        y+=u*5*sin(phase-u*5+z*.22);
        x+=id===11?u*6*cos(phase-u*4+z*.26):0;
        z+=u*4*sin(phase*.84+x*.17);
      }
      if(joint===10)z+=sin(phase)*Math.sign(y)*clamp((abs(y)-17)/27)*12;
      if(id===13||id===16||id===23||id===24){
        const u=clamp((-x+6)/61);
        y+=u*u*12*sin(phase-2*u);
        z+=u*u*bend*11;
      }
      if(fish){
        const dist=spine[0]-x;
        if(dist>0){
          const i=min(32,Math.floor(dist/step)),j=i*4;
          const t=dist-i*step;
          x=spine[j]-t*spine[j+2]+z*spine[j+3];
          z=spine[j+1]+t*spine[j+3]+z*spine[j+2];
        }
        if(joint===8)y+=1.2*sin(phase*.65)*clamp((x-5)/25);
      }else if(joint===2){
        const u=clamp((abs(z)-9)/24);
        const stroke=sin(phase-u*.66);
        x+=u*10*cw;
        y+=u*13*stroke;
        z*=1-u*(.12*stroke*stroke+.13*cw*cw);
      }else if(joint===3){
        y+=2.6*sw;z*=1+.09*cw;
      }else if(joint===4){
        z-=bend*5*clamp((-x-16)/42)**2;
      }else if(joint===5){
        mantaMotion.fin(phase,x,abs(z),mantaFin);
        y+=mantaFin.lift;
        z=Math.sign(z)*mantaFin.span;
      }else if(joint===6){
        const spread=1-(.035+.19*clamp((y+25)/20))*pulse;
        x*=spread;z*=spread;y-=4*pulse;
      }else if(joint===7){
        const u=clamp((y+10)/46);
        const spread=1-.18*pulse*(1-u);
        x=x*spread+u*(5*sin(phase-u*6+z*.21)-4);
        z=z*spread+u*sin(phase*.91-u*5+x*.18)*4;
        y-=4*pulse;
      }
      // Pitch around the animal's lateral axis, turn around the vertical,
      // then view from slightly above. The dorsal surface stays on top.
      const X=x*cp-y*sp,Y=x*sp+y*cp,Z=X*sy+z*cyaw;
      const depth=(Y*sr+Z*cr)*scale;
      const perspective=scale/(1-depth/(scale*380));
      out[k++]=cx+(X*cyaw-z*sy)*perspective;
      out[k++]=cy+(Y*cr-Z*sr)*perspective;
      out[k++]=cz+depth;
    }
  }

  // Flat facet lighting and a real depth buffer. One dynamic vertex buffer
  // serves all animals in a frame. The canvas fallback uses the same poses.
  function renderer(halo){
    const surface=document.createElement('canvas');
    const gl=surface.getContext('webgl',{antialias:true,alpha:true,depth:true,premultipliedAlpha:true});
    let program,buffer,viewport,attr,shade,ready=false;
    let software;
    let packed=new Float32Array(21*2048),glass=new Float32Array(21*1024);
    function init(){
      ready=false;
      if(!gl||gl.isContextLost())return;
      program=gl.createProgram();
      if(!program)return;
      function attach(type,code){
        const shader=gl.createShader(type);
        if(!shader)return false;
        gl.shaderSource(shader,code);
        gl.compileShader(shader);
        gl.attachShader(program,shader);
        gl.deleteShader(shader);
        return true;
      }
      const vertex=attach(gl.VERTEX_SHADER,`
        attribute vec3 position;
        attribute vec4 tint;
        uniform vec2 viewport;
        varying lowp vec4 color;
        void main(){
          gl_Position=vec4(position.xy/viewport*vec2(2.,-2.)+vec2(-1.,1.), -position.z/4096.,1.);
          color=tint;
        }`);
      const fragment=attach(gl.FRAGMENT_SHADER,`
        precision mediump float;
        varying lowp vec4 color;
        void main(){ gl_FragColor=vec4(color.rgb*color.a,color.a); }`);
      if(vertex&&fragment)gl.linkProgram(program);
      if(!vertex||!fragment||!gl.getProgramParameter(program,gl.LINK_STATUS)){
        gl.deleteProgram(program);return;
      }
      buffer=gl.createBuffer();
      if(!buffer){gl.deleteProgram(program);return}
      attr=gl.getAttribLocation(program,'position');
      shade=gl.getAttribLocation(program,'tint');
      viewport=gl.getUniformLocation(program,'viewport');
      gl.useProgram(program);
      gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
      gl.enableVertexAttribArray(attr);gl.enableVertexAttribArray(shade);
      gl.vertexAttribPointer(attr,3,gl.FLOAT,false,28,0);
      gl.vertexAttribPointer(shade,4,gl.FLOAT,false,28,12);
      gl.enable(gl.DEPTH_TEST);
      gl.depthFunc(gl.LEQUAL);
      ready=true;
    }
    init();
    surface.addEventListener('webglcontextlost',event=>{event.preventDefault();ready=false});
    surface.addEventListener('webglcontextrestored',init);
    // Keep an animal's own depth buffer, but give crossing silhouettes
    // disjoint depth intervals so a fin cannot surface inside another fish.
    function separateBodies(bodies){
      const crossing=[];
      for(const b of bodies){
        const overlaps=bodies.some(o=>o!==b&&o.left<=b.right+1&&o.right>=b.left-1&&
          o.top<=b.bottom+1&&o.bottom>=b.top-1);
        const a=b.actor;
        if(a.animal){
          if(!overlaps||a.animal.visibleDepth==null)a.animal.visibleDepth=a.animal.depth;
          b.order=a.animal.visibleDepth*a.depthScale;
        }else b.order=a.z;
        if(overlaps)crossing.push(b);
      }
      crossing.sort((a,b)=>a.order-b.order);
      const step=7600/Math.max(1,crossing.length);
      for(const [i,b] of crossing.entries()){
        const base=-3800+(i+.05)*step,scale=.9*step/Math.max(.001,b.near-b.far);
        for(let k=b.start+2;k<b.end;k+=7)packed[k]=base+(packed[k]-b.far)*scale;
        for(let k=b.glassStart+2;k<b.glassEnd;k+=7)glass[k]=base+(glass[k]-b.far)*scale;
      }
    }
    function draw(g,w,h,actors){
      let n=0;
      const bodies=actors.length>1&&actors.some(a=>a.animal)?[]:null;
      if(actors.length===1&&actors[0].animal)actors[0].animal.visibleDepth=actors[0].animal.depth;
      const membranes=[];
      for(const a of actors){
        const model=cache[a.id]??=build(a.id);
        pose(model,a);
        const p=model.coords,start=n,glassStart=membranes.length*21;
        if(halo&&model.lureCenter!==null){
          const i=model.lureCenter*3;
          halo(g,p[i],p[i+1],a.scale*22,'#ffec938a');
        }
        if(a.glow){
          // Project both flanks through the same pose as the fish. The opaque
          // body covers the inner part of the scattered light on the far side.
          g.save();
          g.globalAlpha=a.glow*.42;
          for(const pt of model.photophores){
            const x=p[pt*3],y=p[pt*3+1],r=a.scale*9;
            const glow=g.createRadialGradient(x,y,0,x,y,r);
            glow.addColorStop(0,'#8dfffa');glow.addColorStop(1,'#44e8e000');
            g.fillStyle=glow;g.fillRect(x-r,y-r,2*r,2*r);
          }
          g.restore();
        }
        if(n+model.faces.length*21>packed.length){
          const larger=new Float32Array((n+model.faces.length*21)*2);
          larger.set(packed);packed=larger;
        }
        const insideShell=a.id===17&&a.hide>=.92;
        for(const f of model.faces){
          if(insideShell&&model.vertices[f[0]][3]!==0)continue;
          const v=f[0]*3,b=f[1]*3,d=f[2]*3;
          const ax=p[b]-p[v],ay=p[b+1]-p[v+1],az=p[b+2]-p[v+2];
          const bx=p[d]-p[v],by=p[d+1]-p[v+1],bz=p[d+2]-p[v+2];
          const nx=ay*bz-az*by,ny=az*bx-ax*bz,nz=ax*by-ay*bx;
          if(abs(nz)<.0001)continue;
          const inv=(nz<0?-1:1)/sqrt(nx*nx+ny*ny+nz*nz);
          const light=clamp((.26*nx-.82*ny+.51*nz)*inv);
          const edge=(1-nz*inv)**3;
          const lum=f[6]?1:.73+.42*light;
          const spec=f[6]?0:light**14*.118;
          let r=f[3]/255*lum+spec,green=f[4]/255*lum+spec+edge*.052,blue=f[5]/255*lum+spec+edge*.1;
          if(a.tint&&!f[6]&&r+green+blue>.37){
            r*=1+.152*a.tint;green*=1-.074*a.tint;blue*=1-.123*a.tint;
            // Tint a narrow strip on the flank in model space so the marking
            // follows the flexed spine, even when an animal turns.
            const v0=model.vertices[f[0]];
            if(a.band&&v0[0]<0&&v0[0]>-17&&abs(v0[0]+a.band*6)<1.9&&abs(v0[2])>3){
              r*=.72;green*=.8;blue*=.87;
            }
          }
          if(a.layer===2){
            const glint=a.gleam*.24;
            r+=glint*.54;green+=glint;blue+=glint;
          }else if(a.ocean){
            r=.08+.48*a.gleam;green=.48*lum+.33*a.gleam;blue=.69*lum+.23*a.gleam;
          }
          if(a.silver){r+=.30*lum;green+=.41*lum;blue+=.45*lum}
          if(a.glow&&f[6])r+=(1-r)*a.glow;
          if(a.id===15&&blue>r){r=blue;green*=.86;blue*=.25}
          if(a.id===6&&a.violet){r=blue*.81;green*=.71}
          if(a.camouflage&&!f[6]){
            const k=a.camouflage,l=.2*r+.58*green+.22*blue;
            r+=(l*.32-r)*k;green+=(l*.6-green)*k;blue+=(l*.8-blue)*k;
          }
          if(a.pearl&&f[7]){
            const l=(r+green+blue)/3;
            // A cool edge keeps the moving pectoral fin legible against the white flank.
            if(a.id===2&&model.vertices[f[0]][3]===1){
              r=.34+l*.48;green=.5+l*.41;blue=.69+l*.29;
            }else{
              r=.6+l*.44;green=.65+l*.39;blue=.77+l*.26;
            }
          }
          if(a.haze&&!f[6]){
            // Simulate scattering in water without making the body transparent.
            r+=(.064-r)*a.haze;green+=(.34-green)*a.haze;blue+=(.5-blue)*a.haze;
          }
          if(a.id===99&&a.deep){r=.28;green=.7;blue=.95}
          let target=packed,offset=n,alpha=a.opacity??1;
          if(f.alpha){
            offset=membranes.length*21;
            if(offset+21>glass.length){
              const larger=new Float32Array(glass.length*2);
              larger.set(glass);glass=larger;
            }
            membranes.push(offset);target=glass;alpha*=f.alpha;
          }else n+=21;
          for(let j=0;j<3;j++){
            const t=f[j]*3;
            target[offset++]=p[t];target[offset++]=p[t+1];target[offset++]=p[t+2];
            target[offset++]=r;target[offset++]=green;target[offset++]=blue;target[offset++]=alpha;
          }
        }
        if(bodies){
          let left=Infinity,top=Infinity,far=Infinity,right=-Infinity,bottom=-Infinity,near=-Infinity;
          for(let k=0;k<p.length;k+=3){
            left=min(left,p[k]);right=max(right,p[k]);
            top=min(top,p[k+1]);bottom=max(bottom,p[k+1]);
            far=min(far,p[k+2]);near=max(near,p[k+2]);
          }
          bodies.push({actor:a,left,right,top,bottom,near,far,start,end:n,glassStart,glassEnd:membranes.length*21});
        }
      }
      if(bodies)separateBodies(bodies);
      const solidLength=n;
      if(membranes.length){
        // Paint transparent facets back-to-front after all opaque geometry.
        const depth=t=>glass[t+2]+glass[t+9]+glass[t+16];
        membranes.sort((a,b)=>depth(a)-depth(b));
        const needed=n+membranes.length*21;
        if(needed>packed.length){
          const larger=new Float32Array(needed*2);
          larger.set(packed);packed=larger;
        }
        for(const t of membranes)for(let k=t;k<t+21;k++)packed[n++]=glass[k];
      }
      if(!ready){software??=softwareRenderer();software(g,w,h,packed,n,solidLength);return}
      if(surface.width!==g.canvas.width||surface.height!==g.canvas.height){
        surface.width=g.canvas.width;surface.height=g.canvas.height;
      }
      gl.viewport(0,0,surface.width,surface.height);
      gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      gl.uniform2f(viewport,w,h);
      gl.bufferData(gl.ARRAY_BUFFER,packed.subarray(0,n),gl.DYNAMIC_DRAW);
      gl.drawArrays(gl.TRIANGLES,0,solidLength/7);
      if(n>solidLength){
        gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);
        gl.drawArrays(gl.TRIANGLES,solidLength/7,(n-solidLength)/7);
        gl.depthMask(true);gl.disable(gl.BLEND);
      }
      g.drawImage(surface,0,0,w,h);
    }
    return {draw,release(){surface.width=surface.height=1;software=null}};
  }
  // Match WebGL visibility for intersecting fins and bodies. Sorting whole
  // triangles by their average depth can paint a far fin across a near flank.
  function softwareRenderer(){
    const layer=document.createElement('canvas'),ctx=layer.getContext('2d');
    let pixels,depth;
    return function draw(g,w,h,p,n,solidLength){
      if(!n)return;
      const width=g.canvas.width,height=g.canvas.height;
      if(!width||!height)return;
      const sx=width/w,sy=height/h;
      let left=width,top=height,right=0,bottom=0;
      for(let i=0;i<n;i+=7){
        left=min(left,p[i]*sx);right=max(right,p[i]*sx);
        top=min(top,p[i+1]*sy);bottom=max(bottom,p[i+1]*sy);
      }
      left=max(0,Math.floor(left)-1);right=min(width,Math.ceil(right)+1);
      top=max(0,Math.floor(top)-1);bottom=min(height,Math.ceil(bottom)+1);
      const dw=right-left,dh=bottom-top;
      if(dw<=0||dh<=0)return;
      // Supersample thin appendages while keeping large fallback views bounded.
      const samples=dw*dh<=700000?2:1,sw=dw*samples,sh=dh*samples;
      if(!pixels||layer.width<sw||layer.height<sh){
        layer.width=Math.ceil(sw/64)*64;layer.height=Math.ceil(sh/64)*64;
        pixels=ctx.createImageData(layer.width,layer.height);depth=new Float32Array(layer.width*layer.height);
      }
      const data=pixels.data,stride=layer.width;
      for(let y=0;y<sh;y++){
        depth.fill(-Infinity,y*stride,y*stride+sw);
        data.fill(0,4*y*stride,4*(y*stride+sw));
      }
      for(let i=0;i<n;i+=21){
        const ax=(p[i]*sx-left)*samples,ay=(p[i+1]*sy-top)*samples,az=p[i+2];
        const bx=(p[i+7]*sx-left)*samples,by=(p[i+8]*sy-top)*samples,
          cx=(p[i+14]*sx-left)*samples,cy=(p[i+15]*sy-top)*samples;
        const ux=bx-ax,uy=by-ay,vx=cx-ax,vy=cy-ay,area=ux*vy-uy*vx;
        if(abs(area)<1e-8)continue;
        const x0=max(0,Math.ceil(min(ax,bx,cx)-.5)),x1=min(sw-1,Math.floor(max(ax,bx,cx)-.5));
        const y0=max(0,Math.ceil(min(ay,by,cy)-.5)),y1=min(sh-1,Math.floor(max(ay,by,cy)-.5));
        const du=vy/area,dv=-uy/area,uz=p[i+9]-az,vz=p[i+16]-az;
        const r=p[i+3]*255,green=p[i+4]*255,b=p[i+5]*255,alpha=p[i+6]*255;
        for(let y=y0;y<=y1;y++){
          const dy=y+.5-ay,dx=x0+.5-ax;
          let u=(dx*vy-dy*vx)/area,v=(ux*dy-uy*dx)/area;
          for(let x=x0;x<=x1;x++,u+=du,v+=dv){
            if(u< -1e-7||v< -1e-7||u+v>1.0000001)continue;
            const at=y*stride+x,z=az+u*uz+v*vz;
            if(z<depth[at])continue;
            const k=at*4;
            if(i<solidLength){
              depth[at]=z;
              data[k]=r;data[k+1]=green;data[k+2]=b;data[k+3]=alpha;
            }else{
              const behind=data[k+3]*(1-alpha/255),out=alpha+behind;
              if(!out)continue;
              data[k]=(r*alpha+data[k]*behind)/out;
              data[k+1]=(green*alpha+data[k+1]*behind)/out;
              data[k+2]=(b*alpha+data[k+2]*behind)/out;
              data[k+3]=out;
            }
          }
        }
      }
      ctx.putImageData(pixels,0,0,0,0,sw,sh);
      g.drawImage(layer,0,0,sw,sh,left/sx,top/sy,dw/sx,dh/sy);
    };
  }
  // Measure the posed mesh in model units so a portrait includes every fin.
  function bounds(actor){
    const model=cache[actor.id]??=build(actor.id);
    pose(model,{...actor,x:0,y:0,z:0,scale:1});
    const points=model.coords;
    let left=Infinity,top=Infinity,right=-Infinity,bottom=-Infinity;
    for(let i=0;i<points.length;i+=3){
      left=min(left,points[i]);right=max(right,points[i]);
      top=min(top,points[i+1]);bottom=max(bottom,points[i+1]);
    }
    return {width:right-left,height:bottom-top,x:(left+right)/2,y:(top+bottom)/2};
  }
  // The centre of the opening between the last turns of the tail, on the same joint.
  const tailGrip={vertices:[[-5,26.8,0,28]],coords:new Float32Array(3)};
  function seahorseGrip(actor){
    pose(tailGrip,actor);
    return tailGrip.coords;
  }
  return {renderer,bounds,mantaMotion,seahorseGrip};
})();
