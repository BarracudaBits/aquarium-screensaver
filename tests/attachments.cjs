// Check physical contact after deforming the mesh, before projecting it onto a screen.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const directory=process.argv[2]||path.join(__dirname,'../web/js');
const source=['reef','fauna','models'].map(name=>
  fs.readFileSync(path.join(directory,'aquarium-'+name+'.js'),'utf8')).join('\n');
const projection=/out\[k\+\+\]=cx\+[^;]+;\s*out\[k\+\+\]=cy\+[^;]+;\s*out\[k\+\+\]=cz\+depth;/;
assert.match(source,projection);
const mesh=vm.runInNewContext(source.replace(projection,'out[k++]=x;out[k++]=y;out[k++]=z;')
  .replace('return {vertices,faces,lureCenter','return {trunk,vertices,faces,lureCenter')
  .replace('return {renderer,bounds,mantaMotion,seahorseGrip};','return {inspect(a){const m=cache[a.id]??=build(a.id);pose(m,a);return m}};')+'\naquariumModels.inspect');

const sub=(a,b)=>a.map((v,i)=>v-b[i]);
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0);
function bounds(points){
  const box=[Infinity,Infinity,Infinity,-Infinity,-Infinity,-Infinity];
  for(const p of points)for(let k=0;k<3;k++){
    box[k]=Math.min(box[k],p[k]);box[k+3]=Math.max(box[k+3],p[k]);
  }
  return box;
}
function overlap(a,b){
  return [0,1,2].every(k=>a[k]<=b[k+3]+1e-5&&b[k]<=a[k+3]+1e-5);
}
// Segment/triangle intersection. An unbounded ray also tests fully embedded details.
function hit(origin,direction,t,limit){
  const p=cross(direction,t.e2),det=dot(t.e1,p);
  if(Math.abs(det)<1e-8)return false;
  const offset=sub(origin,t.points[0]),u=dot(offset,p)/det;
  if(u< -1e-6||u>1.000001)return false;
  const q=cross(offset,t.e1),v=dot(direction,q)/det;
  if(v< -1e-6||u+v>1.000001)return false;
  const distance=dot(q,t.e2)/det;
  return distance>=-1e-6&&distance<=limit+1e-6;
}
function inside(point,triangles){
  return triangles.filter(t=>hit(point,[1,.1237,.3112],t,Infinity)).length%2===1;
}
function touches(a,b){
  if(!overlap(a.box,b.box))return false;
  for(const t of a.triangles)for(const v of b.triangles){
    if(!overlap(t.box,v.box))continue;
    for(let i=0;i<3;i++){
      if(hit(t.points[i],t.edges[i],v,1)||hit(v.points[i],v.edges[i],t,1))return true;
    }
  }
  return inside(a.triangles[0].points[0],b.triangles)||inside(b.triangles[0].points[0],a.triangles);
}
function components(m){
  const parent=m.vertices.map((_,i)=>i);
  function root(i){while(parent[i]!==i)i=parent[i];return i}
  for(const [a,b,c] of m.faces){
    const first=root(a);parent[root(b)]=first;parent[root(c)]=first;
  }
  const groups=new Map();
  for(const f of m.faces){
    const key=root(f[0]);
    if(!groups.has(key))groups.set(key,[]);
    groups.get(key).push(f);
  }
  return [...groups.values()].sort((a,b)=>b.length-a.length);
}
function positioned(faces,vertices){
  const triangles=faces.map(f=>{
    const points=f.slice(0,3).map(i=>vertices[i]);
    return {points,box:bounds(points),e1:sub(points[1],points[0]),e2:sub(points[2],points[0]),
      edges:points.map((p,i)=>sub(points[(i+1)%3],p))};
  });
  return {triangles,box:bounds(triangles.flatMap(t=>t.points))};
}
const ids=[...Array(53).keys(),99,100];
for(const id of ids){
  let groups;
  for(let n=0;n<16;n++){
    const m=mesh({id,phase:n*Math.PI/8,bend:.64*Math.sin(n),drive:.8,hide:0});
    assert.ok(m.coords.every(Number.isFinite));
    groups??=components(m);
    if(n===0&&[0,2,21,25,32,42,45,51].includes(id)){
      const {start,sections,sides}=m.trunk;
      const end=start+sections.length*sides;
      const onSkin=v=>v>=start&&v<end;
      const seams=m.faces.map(f=>f.slice(0,3)).filter(ids=>ids.some(onSkin)&&!ids.every(onSkin));
      const rings=new Set(seams.flat().filter(onSkin).map(v=>Math.floor((v-start)/sides)));
      assert.ok(rings.size>=3,'Fin missing its longitudinal body seam on model '+id);
    }
    if(n===0&&id===5){
      const {start,sections,sides}=m.trunk;
      const end=start+sections.length*sides;
      const roots=m.faces.map(f=>f.slice(0,3))
        .filter(ids=>ids.some(i=>i<end)&&ids.some(i=>i>=end))
        .flat().filter(i=>i>=start&&i<end);
      for(const sign of [-1,1]){
        const rows=new Set(roots.filter(i=>Math.sign(m.vertices[i][1])===sign)
          .map(i=>Math.floor((i-start)/sides)));
        assert.ok(rows.size>=8,'Angelfish membrane lost its longitudinal seam');
      }
    }
    const vertices=m.vertices.map((_,i)=>Array.from(m.coords.subarray(i*3,i*3+3)));
    const parts=groups.map(group=>positioned(group,vertices));
    const attached=new Set([parts[0]]);
    let previous;
    do{
      previous=attached.size;
      for(const part of parts){
        if(!attached.has(part)&&[...attached].some(other=>touches(part,other)))attached.add(part);
      }
    }while(previous!==attached.size);
    assert.equal(attached.size,parts.length,'Disconnected geometry in model '+id+', phase '+n+
      ': '+parts.filter(p=>!attached.has(p)).map(p=>p.box.map(Math.round).join('/')).join(', '));
  }
}
console.log(ids.length+' models passed in 16 deformed poses each.');
