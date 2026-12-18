// Simplify only paint subdivisions INSIDE one original triangle. Never
// touch a packed corner or move a boundary across a facet. This makes
// round eyes and narrow lines cheaper than full grid sampling.
const sub=(a,b)=>a.map((x,i)=>x-b[i]);
const dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0);
const cross=([a,b,c],[x,y,z])=>[b*z-c*y,c*x-a*z,a*y-b*x];
const unit=v=>v.map(x=>x/Math.hypot(...v));
const xy=(a,b,c)=>(b.x-a.x)*(c.y-a.y)-(b.y-a.y)*(c.x-a.x);
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
function error(a,b,v) {
 const d=dist(a,b);
 if(d<1e-12)return dist(v,a);
 const k=((v.x-a.x)*(b.x-a.x)+(v.y-a.y)*(b.y-a.y))/(d*d);
 return k<0?dist(v,a):k>1?dist(v,b):Math.abs(xy(a,b,v))/d;
}

export function simplify(P,triangles,tolerance,emit){
 if(triangles.length<3){for(const tri of triangles)emit(...tri);return}
 const X=unit(sub(P[1],P[0])),Z=unit(cross(X,sub(P[2],P[0]))),Y=cross(Z,X);
 const vertices=[],points=new Map(),faces=new Set();
 function load(p){
  const delta=sub(p,P[0]),x=dot(X,delta),y=dot(Y,delta);
  const key=Math.round(1e8*x)+','+Math.round(1e8*y);
  if(points.has(key))return points.get(key);
  const v={x,y,p,faces:new Set(),track:[]};
  points.set(key,v);vertices.push(v);return v;
 }
 const original=P.map(load);
 function add(a,b,c,color){
  if(xy(a,b,c)<=1e-13)return;
  const f={v:[a,b,c],color};
  faces.add(f);for(const v of f.v)v.faces.add(f);
 }
 function drop(f){
  faces.delete(f);for(const v of f.v)v.faces.delete(f);
 }
 for(const [p,q,r,c] of triangles)add(load(p),load(q),load(r),c);
 // Make the adjacency across recursive split edges explicit before using it.
 for(const v of vertices){
  for(const f of faces){
   if(f.v.includes(v))continue;
   for(let i=0;i<3;i++){
    const a=f.v[i],b=f.v[(i+1)%3],c=f.v[(i+2)%3];
    if(v.x<Math.min(a.x,b.x)-1e-8||v.x>Math.max(a.x,b.x)+1e-8||
       v.y<Math.min(a.y,b.y)-1e-8||v.y>Math.max(a.y,b.y)+1e-8||
       Math.abs(xy(a,b,v))>1e-9)continue;
    if((a.x-v.x)*(b.x-v.x)+(a.y-v.y)*(b.y-v.y)>=-1e-12)continue;
    drop(f);add(a,v,c,f.color);add(v,b,c,f.color);break;
   }
  }
 }
 function collapse(v){
  if(v.faces.size<2)return false;
  const near=new Map();
  for(const f of v.faces){
   for(const p of f.v){
    if(p===v)continue;
    if(!near.has(p))near.set(p,[]);
    near.get(p).push(f.color);
   }
  }
  const edges=[],seams=[];
  for(const [p,c] of near){
   if(c.length>2)return false;
   if(c.length===1)edges.push(p);
   else if(c[0]!==c[1])seams.push(p);
  }
  if((edges.length&&seams.length)||edges.length>2||seams.length===1||seams.length>2)return false;
  const options=edges.length?edges:seams.length?seams:[...near.keys()];
  const trace=[v,...v.track];
  if(edges.length&&(edges.length!==2||error(...edges,v)>1e-8))return false;
  if(seams.length&&trace.some(p=>error(...seams,p)>tolerance))return false;
  let dest,quality=-Infinity;
  for(const candidate of options){
   let score=Infinity,ok=true;
   // A projected fold or a new zero-area child disqualifies the move.
   for(const f of v.faces){
    if(f.v.includes(candidate))continue;
    const [a,b,c]=f.v.map(q=>q===v?candidate:q),area=xy(a,b,c);
    if(area<1e-10){ok=false;break}
    const altitude=area/Math.max(dist(a,b),dist(a,c),dist(b,c));
    score=Math.min(score,altitude);
   }
   if(ok&&score>quality){dest=candidate;quality=score}
  }
  if(!dest)return false;
  if(seams.length)dest.track.push(...trace);
  for(const f of [...v.faces]){
   drop(f);
   if(!f.v.includes(dest))add(...f.v.map(q=>q===v?dest:q),f.color);
  }
  return true;
 }
 let active=true;
 while(active){
  active=false;
  for(const v of vertices.slice(3))if(collapse(v))active=true;
 }
 const sourceArea=xy(...original);
 let area=0;
 for(const f of faces)area+=xy(...f.v);
 if(Math.abs(area-sourceArea)>1e-7)throw Error('Paint coverage changed');
 for(const f of faces)emit(...f.v.map(v=>v.p),f.color);
}
