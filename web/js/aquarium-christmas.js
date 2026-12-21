// A festive coral garden. All detail is drawn in the same coordinates for
// the habitat tile, the camera and the full-size view.
const christmasCove=(()=>{
  'use strict';
  const {sin,cos,PI,min,max}=Math;
  const rows=[[324,32],[254,57],[187,88],[119,115],[54,144]];
  const red=['#991940','#ff4856','#ffaca1'],gold=['#c37a2c','#ffbe48','#fff2af'],aqua=['#106e86','#43efda','#c5ffff'];
  function treeSpace(g,w,h){
    const u=min(w/535,h/670);
    g.translate(w*.702-u*9,h*.837);
    g.scale(u,u);
  }
  function starfish(g,poly,dot,halo){
    // Five equal arms with rounded tips and a line of pale spots.
    g.save();g.translate(0,-430);
    halo(g,0,0,73,'#ffc450ac');
    const x=17*sin(PI/5),y=-17*cos(PI/5);
    for(let i=0;i<5;i++){
      poly(g,'#ffa32e',0,0,-x-.25,y,-4,-30,-2.25,-37,0,-39,2.25,-37,4,-30,x+.25,y);
      poly(g,'#ffe692',0,0,-x,y,-4,-30,-2.25,-37,0,-39);
      poly(g,'#f77a26',0,-10,4,-30,x,y);
      dot(g,0,-36.5,2.5,'#ffca57');
      for(let j=0;j<4;j++)dot(g,0,-11-j*5.8,1.9-j*.23,'#fff6bb');
      g.rotate(2*PI/5);
    }
    dot(g,0,0,8,'#ffb937');dot(g,0,0,4,'#ffdb68');
    g.restore();
  }
  function bud(g,dot,x,y,r,c){
    dot(g,x,y,r,c[0]);dot(g,x-r*.11,y-r*.16,r*.86,c[1]);
    dot(g,x-r*.38,y-r*.46,r*.23,c[2]);
  }
  // Light follows the polyps on the outer edge of each branch.
  function strand(row,visit){
    const [base,width]=rows[row],n=row*3+6;
    for(let i=0;i<=n;i++){
      const a=i/n*2-1;
      visit(width*.86*a,-base-18+width*(.12-.33*a*a+.065*a*(row%2?-1:1))+2*sin(i*1.6),i);
    }
  }
  function shoot(g,c,size,...points){
    g.beginPath();g.moveTo(points[0],points[1]);
    for(let i=2;i<points.length;i+=2)g.lineTo(points[i],points[i+1]);
    g.strokeStyle=c;g.lineWidth=size;g.stroke();
  }
  function tree(g,w,h,poly,dot,halo){
    g.save();treeSpace(g,w,h);
    g.lineCap='round';g.lineJoin='round';
    halo(g,0,-227,224,'#12c7aa37');
    poly(g,'#063b49',-36,4,-21,-52,-12,-255,-6,-406,5,-417,18,-215,20,-72,35,3);
    shoot(g,'#147969',7,-11,-4,-1,-147,-7,-248,1,-412);
    for(let j=rows.length-1;j>=0;j--){
      const [base,r]=rows[j];
      g.save();g.translate(0,-base);
      // Forked staghorn branches. Vary their joins and tips so the levels
      // overlap without forming an unbroken rim under each row.
      for(const d of [-1,1]){
        g.save();g.scale(d,1);
        for(let k=0;k<6;k++){
          const a=(k+.55)/6,x=r*a,v=sin(3.8*k+11*j+d*2.15);
          const y=-73+46*a+12*v;
          const root=-42+55*a+9*v;
          const tint=['#0f5260','#094957','#157165','#0e6356'][(j+k)%4];
          shoot(g,tint,10+j,0,root,x*.68,root-8+v*9,x,y);
          shoot(g,tint,9,x,y+3,x-3,y-10,x+6,y-25);
          shoot(g,tint,6,x-1,y-7,x+12,y-12,x+16,y-20);
          if(k%2===0)shoot(g,'#21977a',4,x-2,y,x-5,y-14,x+1,y-22);
        }
        for(let k=0;k<5;k++){
          const a=.12+k*.224,x=a*r,v=sin(j*3+k*7.9+d);
          const y=-44+37*a-29*a*a+v*10;
          const c=k%2?'#128b70':'#169d7b';
          const join=-19+37*a+v*9,elbow=x*.63;
          shoot(g,'#084456',12,0,join,elbow,join-16,x,y);
          shoot(g,c,8,0,join-3,elbow,join-19,x,y,x+2,y-13);
          shoot(g,c,6,x,y-4,x+12,y-11,x+14,y-20);
          shoot(g,c,6,elbow,join-19,elbow+3,join-35,elbow-3,join-46);
          shoot(g,'#52dabc',4,x+1,y-12,x+3,y-22);
          shoot(g,'#50c7aa',4,x+14,y-20,x+13,y-25);
          if(k%2===0)bud(g,dot,x+3,y-24,4.7+j*.55,(k+j)%3===0?gold:red);
        }
        g.restore();
      }
      g.restore();
      strand(j,(x,y,i)=>{
        shoot(g,'#167467',5,x*.84,y+13,x,y+6,x,y);
        halo(g,x,y,10,'#ffc15682');dot(g,x,y,2.5,'#ffed91');
        if((i+j)%3===1)bud(g,dot,x,y+11,5+j*.7,[red,gold,red,aqua][(i+j*2)%4]);
      });
    }
    starfish(g,poly,dot,halo);
    g.restore();
  }
  function shell(g,x,y,u,poly,dot,halo){
    g.save();g.translate(x,y);g.scale(u,u);g.rotate(-.08);
    // Fluted valves and an iridescent pearl.
    for(let i=0;i<11;i++){
      const a=(i/11-.5)*2.46,b=a+2.46/11;
      const X=sin(a)*86,Y=-cos(a)*86;
      const xx=sin(b)*86,yy=-cos(b)*86;
      poly(g,i%2?'#824683':'#af6597',0,8,X,Y,xx,yy);
      poly(g,'#f094ac',0,6,X,Y,(xx+X)/2,(Y+yy)/2-5,xx,yy);
      poly(g,'#ffc3b1',X,Y,(xx+X)/2,(Y+yy)/2-5,xx,yy,xx*.95,yy*.91);
    }
    poly(g,'#4e315e',-84,-16,-35,-29,41,-26,87,-13,36,23,-28,20);
    const p=g.createRadialGradient(-13,-43,2,-4,-34,29);
    p.addColorStop(0,'#ffffff');p.addColorStop(.38,'#fff7c0');p.addColorStop(.74,'#9bede0');p.addColorStop(1,'#6496d3');
    halo(g,0,-34,71,'#ffde87b0');dot(g,0,-34,28,p);dot(g,-11,-46,5,'#fff');
    for(let i=0;i<10;i++){
      const x=-84+16.8*i,xx=x+17,y=2-18*(x/84)**2,yy=2-18*(xx/84)**2;
      poly(g,i%2?'#b25275':'#803d71',0,32,x,y,xx,yy);
      poly(g,'#ffc6aa',x,y-4,xx,yy-4,xx,yy,x+5,y+2);
    }
    g.restore();
  }
  function fan(g,x,y,s,c,tip,rand,dot){
    g.save();g.translate(x,y);g.scale(s,s);
    g.lineCap='round';
    function branch(x,y,len,a,n){
      const X=x+sin(a)*len,Y=y-cos(a)*len;
      shoot(g,c,n*1.5+2,x,y,X,Y);
      if(!n){dot(g,X,Y,2,tip);return}
      branch(X,Y,len*(.66+.23*rand()),a-.55+.36*rand(),n-1);
      branch(X,Y,len*(.66+.23*rand()),a+.2+.38*rand(),n-1);
      if(n===3)branch(X,Y,len*.75,a*.44,n-1);
    }
    for(const a of [-.57,0,.62])branch(0,0,38,a,4);
    g.restore();
  }
  function tubes(g,x,y,u,poly,dot){
    g.save();g.translate(x,y);g.scale(u,u);
    for(let i=0;i<6;i++){
      g.save();g.rotate((i-2.5)*.24);
      const h=46+26*cos(i*4.6);
      poly(g,'#be334f',-5,0,-10,-h,11,-h,5,0);
      poly(g,'#f26159',-5,0,-10,-h,1,-h,-1,0);
      g.scale(1,.46);dot(g,0,-h/.46,11,'#ffbb78');dot(g,0,-h/.46,7.5,'#84274e');
      g.restore();
    }
    g.restore();
  }
  function scenery(g,f,w,h,rand,poly,dot,halo,mode){
    const u=min(w/960,h/620),v=min(w/640,h/640),night=mode==='night';
    // Successive shelves descend into a channel of blue water.
    for(let j=0;j<3;j++){
      const row=[0,h],color=['#12457666','#10325c99','#08254bd9'][j];
      for(let i=0;i<=36;i++){
        const a=i/36,edge=Math.abs(a-.49)*2;
        const y=h*(.68+.106*j-.32*edge**2-.034*cos(a*19+j)-rand()*.05);
        row.push(a*w,y);
        if(i%3===0)fan(g,a*w,y+8*u,u*(.22+rand()*.4),color,color,rand,dot);
      }
      poly(g,color,...row,w,h);
    }
    function rock(g,x,y,rx,ry,c,top){
      g.save();g.translate(x,y);g.scale(rx,ry);
      poly(g,c,-1,.86,-.87,-.33,-.43,-.89,.2,-1,.88,-.39,1,.62,.48,1);
      poly(g,top,-.87,-.33,-.43,-.89,.2,-1,.88,-.39,.38,-.54,-.22,-.31);
      poly(g,'#04143152',-.22,-.31,.38,-.54,.88,-.39,1,.62,.14,.87);
      g.restore();
    }
    const ledge=night?'#16516a':'#217589';
    poly(g,'#0c3956',0,h*.726,w*.21,h*.77,w*.5,h*.9,w*.81,h*.82,w,h*.66,w,h,0,h);
    // A cold blue shaft of open water between two clusters of warm coral.
    halo(g,w*.27,h*.67,v*208,'#65f4ff2e');
    fan(g,w*.129,h*.764,v*1.63,'#962d56','#f37773',rand,dot);
    fan(g,w*.352,h*.82,v*.81,'#bc4465','#ffc489',rand,dot);
    fan(g,w*.948,h*.798,v*1.73,'#255178','#4092a2',rand,dot);
    fan(g,w*.474,h*.927,v*.895,'#e47851','#ffe7a8',rand,dot);
    rock(g,w*.177,h*.877,w*.23,h*.14,'#104564',ledge);
    rock(g,w*.31,h*.864,w*.122,h*.083,'#0a344e',ledge);
    rock(g,w*.817,h*.923,w*.29,h*.123,'#123b5b',ledge);
    shell(g,w*.234,h*.756,v*.98,poly,dot,halo);
    tree(g,w,h,poly,dot,halo);
    rock(g,w*.454,h*.962,w*.116,h*.054,'#0a344e',ledge);
    rock(g,w*.688,h*.895,w*.112,h*.072,'#123b5b',ledge);
    tubes(g,w*.107,h*.813,v*.9,poly,dot);
    tubes(g,w*.864,h*.85,v*.95,poly,dot);
    for(let i=0;i<32;i++){
      const a=i/31,y=h*(.955-.19*Math.abs(2*a-1)**2)+u*rand()*33;
      const r=u*(21+rand()*53);
      rock(g,a*w,y,r,r*.75,'#0b3049',ledge);
    }
    for(const d of [1,-1]){
      f.save();if(d<0){f.translate(w,0);f.scale(-1,1)}
      fan(f,.044*w,h*.863,v*(d===1?.93:1.26),'#f05456','#ffcf81',rand,dot);
      fan(f,.21*w,h*.971,v*.53,'#128d82','#56e2c9',rand,dot);
      for(let i=0;i<26;i++){
        const x=rand()*w*.18,y=h*(.86+.74*x/w),r=(48+rand()*121)*v;
        poly(f,['#064360','#087a78','#0a5364'][i%3],x-9*v,y,x-13*v,y-r*.42,x+r*(rand()-.56),y-r,x+4*v,y-r*.29,x+6*v,y);
      }
      poly(f,'#04182d',0,h*.822,w*.043,h*.848,w*.11,h*.896,w*.164,h*.929,w*.235,h*.956,w*.39,h*.96,w*.51,h*.984,w*.51,h,0,h);
      for(let i=0;i<=11;i++){
        const x=i*.046,y=.998-.124*(1-2*x)**2;
        rock(f,x*w,h*y,v*(49+rand()*46),v*(15+rand()*42),'#061a30','#0d3a50');
      }
      f.restore();
    }
  }
  function glow(g,w,h,t,night,dot,halo,power){
    g.save();treeSpace(g,w,h);
    for(let j=0;j<rows.length;j++){
      strand(j,(x,y,i)=>{
        const k=.5+.5*cos(t*1.72+i*1.17+j*.76);
        g.globalAlpha=(.28+.72*k)*(.75+.25*night);
        if(k>.3)halo(g,x,y,10+6*k,'#ffb53bca');
        dot(g,x,y,2.4+k*.7,'#fffada');
      });
    }
    g.globalAlpha=.6+.19*sin(t*1.3)+night*.17;
    g.globalCompositeOperation='screen';
    halo(g,0,-430,83,'#ffb84c80');halo(g,0,-430,18,'#ffea8fa3');
    g.restore();
    if(power<=0)return;
    g.save();
    // A ribbon of bioluminescent plankton rises from the pearl to the star.
    const v=min(w/640,h/640),u=min(w/535,h/670);
    for(let i=0;i<106;i++){
      const a=(i*.618034+t*.081)%1,k=sin(PI*a);
      const x=w*.234+a*(w*.468-9*u)+v*k*(sin(a*11+t*.52)*64+sin(19*i)*32);
      const y=h*.756-34*v+a*(.081*h+34*v-430*u)+v*k*(sin(i*4.77)*51-40);
      g.globalAlpha=power*k*(.66+.34*sin(t*2+i));
      halo(g,x,y,10*v,'#65ffd89f');dot(g,x,y,(1.8+.77*cos(i))*v,i%3?'#acffed':'#ffe396');
    }
    g.restore();
  }
  function snow(g,w,h,u,t,travel,dot){
    g.save();
    const count=Math.ceil(min(155,max(70,w*h/8200)));
    for(let i=0;i<count;i++){
      const k=(i%9)/8;
      const x=w*(i*.75487766+travel*(.54+.34*k))+sin(t*.52+i*33)*u*(8+13*k);
      const y=h*((i*.618034+t*(.014+.021*k))%1);
      g.globalAlpha=(.32+.41*k)*min(1,(h-y)/(h*.18));
      dot(g,x-w*Math.floor(x/w),y,(.64+1.53*k)*u,'#efffff');
    }
    // Bubbles escaping from the open clam drift with the current.
    const v=min(w/640,h/640);
    for(let i=0;i<9;i++){
      const a=(t*.069+i*.391)%1;
      g.globalAlpha=.57*sin(PI*a);
      dot(g,w*.234+v*a*(24*sin(a*8+t*.31+i)+63*sin(travel*3)),h*(.756-a*.56)-58*v,(2+i%4)*v,'#a1f7ff',true);
    }
    g.restore();
  }
  return {scenery,glow,snow};
})();
