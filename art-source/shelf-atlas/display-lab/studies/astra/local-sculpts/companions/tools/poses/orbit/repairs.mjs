// Preserve each model's world coordinates. Localized paint splitting only
// inserts samples into existing facets. No new facial or body silhouettes.
import assert from 'node:assert/strict';
import {ids} from './capture.mjs';
const empty=()=>({position:[],color:[],alpha:[]});
const count=m=>m.position.length/9;
const sub=(a,b)=>a.map((x,i)=>x-b[i]);
const cross=([a,b,c],[x,y,z])=>[b*z-c*y,c*x-a*z,a*y-b*x];
const unit=v=>{const l=Math.hypot(...v)||1;return v.map(x=>x/l)};
const mix=(a,b,t)=>a.map((x,i)=>x+t*(b[i]-x));
const midpoint=(a,b,c)=>a.map((x,i)=>(x+b[i]+c[i])/3);
const key=([r,s=0,tone])=>r+'/'+(tone==null?'s'+s:'t'+tone);
const fixed=([r,s,tone])=>r+'/'+(tone??'');
function append(dst,src,first=0,last=count(src),reverse=false){
 for(let i=first;i<last;i++)for(const k of reverse?[0,2,1]:[0,1,2]){
  const j=3*i+k,z=3*j;
  dst.position.push(src.position[z],src.position[z+1],src.position[z+2]);
  dst.color.push(src.color[z],src.color[z+1],src.color[z+2]);
  dst.alpha.push(src.alpha?.[j]??1);
 }
 return dst;
}
function replace(t,changes){
 let last=0;
 const out=empty();
 for(const [[a,b],patch] of changes.sort(([r],[s])=>r[0]-s[0])){
  assert(a>=last&&b>=a&&b<=count(t.original));
  append(out,t.original,last,a);append(out,patch);last=b;
 }
 return append(out,t.original,last);
}

// The older band painter evaluates each triangle in posed model space.
// Split on the selected paint features and let the authored lighting ramp
// color each final facet. All original directions and both-face flags survive.
function band(t,i,size,identity=key,where=()=>true){
 const p=t.bands[i],m=p.m,pts=[],faces=[];
 assert(p.pos===p.rest&&p.pos===m.pts);
 function emit(a,b,c){
  const k=pts.length;pts.push(a,b,c);faces.push([k,k+1,k+2]);
 }
 for(const face of m.faces)for(let k=1;k+1<face.length;k++){
  const [a,b,c]=[face[0],face[k],face[k+1]].map(j=>p.pos[j]);
  if(!where(midpoint(a,b,c))){emit(a,b,c);continue}
  const n=unit(cross(sub(p.flip?c:b,a),sub(p.flip?b:c,a)));
  const sample=q=>{
   const ink=m.paint(q,n,n);
   return ink?[identity(ink)]:null;
  };
  if(t.artwork(a,b,c,a,b,c,t.shelf?size*1.46:size,sample,emit)!==false)emit(a,b,c);
 }
 const out=empty();
 t.legacyCast([{pieces:[]},{pieces:[]},{pieces:[{...p,m:{...m,pts,faces},pos:pts,rest:pts}]}],out,t.linear);
 return [t.spans[i],out];
}

// The newer kit painter uses rest coordinates, including its original UVs.
// Subdivide only inside the requested region. Keep the original coarse mesh
// elsewhere, including the resting wing pose and rear casket bearers.
function kit(t,i,size,where=()=>true,identity=ink=>ink[0]+'/'+(ink[3]??'')){
 const out=empty();
 function orbit({p,q,r,A,B,C,at,normal,sample,emit,artwork}){
  if(!where(at,normal))return sample(at);
  const classify=v=>{
   const ink=sample(v);
   return ink?{0:identity(ink),ink}:null;
  };
  const choice=artwork(p,q,r,A,B,C,t.shelf?size*1.42:size,classify,(x,y,z,s)=>emit(x,y,z,s.ink));
  return choice===false?false:choice==null?null:sample(at);
 }
 t.cast({...t.kit[i],orbit},out,0,null);
 return [t.ranges[i],out];
}

function lady(t){
 assert.equal(t.bands[20].m.group,5);
 return replace(t,[band(t,20,.245)]);
}

function split(poly,field,cut){
 const lo=[],hi=[];
 for(let k=0;k<poly.length;k++){
  const a=poly[k],b=poly[(k+1)%poly.length],u=field(a)-cut,v=field(b)-cut;
  if(u<=0)lo.push(a);if(u>=0)hi.push(a);
  if(u*v<0){const p=mix(a,b,u/(u-v));lo.push(p);hi.push(p)}
 }
 return [lo,hi].filter(p=>p.length>=3);
}
const srgb=x=>Math.round(255*(x<=.0031308?12.92*x:1.055*x**(1/2.4)-.055));
function reflection(t){
 const painted=lady(t),out=empty(),{art,pose,GLASS}=t.mirror;
 const [fx,m,phase]=pose.fx;
 assert.equal(fx,'withGlass');assert.equal(t.pose.fx[0],'ghost');
 const G=GLASS.map(h=>h.slice(1).match(/../g).map(x=>parseInt(x,16)));
 const proj=t.bands[20].o.proj;
 const xy=v=>{
  const [a,b]=proj(v);
  return [(a-art.ORIGIN[0])*art.SCALE_IN,(b-art.ORIGIN[1])*art.SCALE_IN+m.h];
 };
 const glint=v=>{const [x,y]=xy(v);return x+y*.5+Math.sin(phase*.5)*4};
 const lines=v=>{const [x,y]=xy(v);return x+y};
 // Keep the broad glint but halve the density of fine stripes on the shelf.
 const spacing=t.shelf?10:5;
 // The selected cast uses the translucent ghost pose. Use its exact RGB
 // and alpha from the game's ghost function. The independent w_idle pose
 // supplies the moving mirror field behind it. Composite onto the single
 // opaque mesh, clipping the reflection to the existing silhouette.
 const cache=new Map();
 for(let i=0;i<count(painted);i++){
  const j=9*i,tri=[0,3,6].map(k=>painted.position.slice(j+k,j+k+3));
  const c=painted.color.slice(j,j+3).map(srgb),id=c.join();
  if(!cache.has(id))cache.set(id,art.ghost({w:1,h:1,rgba:[...c,255]},0).rgba);
  const pixel=cache.get(id),alpha=pixel[3]/255;
  const points=tri.map(lines),l=Math.min(...points),h=Math.max(...points);
  let groups=[tri];
  // Clip along the original diagonal shine and the edges of one-pixel
  // silver bands every five pixels. Broad planar facets stay flat.
  for(const u of [-2,2])groups=groups.flatMap(p=>split(p,glint,u));
  if(h-l>1.3)for(let b=Math.floor(l/spacing)*spacing;b<=h+.5;b+=spacing)
   for(const u of [b-.5,b+.5])if(u>l&&u<h)
    groups=groups.flatMap(p=>split(p,lines,u));
  for(const poly of groups)for(let k=1;k+1<poly.length;k++){
   const ps=[poly[0],poly[k],poly[k+1]],pt=midpoint(...ps),u=lines(pt);
   const bg=G[Math.abs(glint(pt))<2?3:xy(pt)[1]>m.h-6||Math.abs(u-spacing*Math.round(u/spacing))<.5?1:0];
   const col=bg.map((x,j)=>t.linear((x*(1-alpha)+pixel[j]*alpha)/255));
   for(const p of ps){out.position.push(...p);out.color.push(...col);out.alpha.push(1)}
  }
 }
 return out;
}

function proprietress(t){
 assert.equal(t.bands[36].m.group,20);
 // Recover the smile and cheek paint. Only the pool-facing lower robe
 // needs denser sampling to resolve the authored concentric mint ripples.
 const features=([r,s,v])=>r===5||r===8||r===9?r+'/'+v:'';
 return replace(t,[band(t,36,.8,features,q=>q[2]>-1),
  band(t,0,1.95,ink=>ink[0]===1?1:0,q=>q[1]<36&&q[2]>0)]);
}

function sun(t){
 const first=t.spans[26],second=t.spans[72];
 // The source renders a second pass of the identical head for the cage.
 // Preserve the last draw, as in the archive's opaque duplicate removal.
 for(const k of ['position','color'])assert.deepEqual(
  t.original[k].slice(9*first[0],9*first[1]),t.original[k].slice(9*second[0],9*second[1]));
 return replace(t,[[first,empty()],band(t,72,.49,fixed)]);
}
function perigee(t){
 assert.equal(t.bands[20].m.group,7);
 return replace(t,[band(t,20,.325,([r,s,v])=>r+'/'+(v??(s===-2?'lid':'')))]);
}
function spore(t){
 assert.equal(t.bands[13].m.group,21);
 return replace(t,[band(t,3,.27,fixed,q=>q[2]>3),band(t,13,.18,fixed)]);
}
function maw(t){
 // The existing gaps between the orbit grains are deliberate. Trace the
 // source constellation paint on the bulb without subdividing every freckle.
 const stars=([r,s,tone])=>r===1&&[3,6,7].includes(tone)?tone:0;
 return replace(t,[band(t,0,.47,stars)]);
}
function tubbs(t){
 assert.equal(t.bands[1].m.group,2);
 return replace(t,[band(t,0,1.04,fixed),band(t,1,.43,fixed)]);
}
function cherub(t){
 const changes=[kit(t,0,.35,(p,n)=>n[2]>.35&&p[1]<0&&p[1]>-6,ink=>ink[0]===5?1:0),
  kit(t,11,.46,(p,n)=>n[2]>0),kit(t,12,.25),kit(t,13,.25)];
 // All four authored membranes are two-sided and deliberately worn
 // through. Keep each cutout, vein, material and the original wing angle.
 for(let i=18;i<=21;i++){
  assert(t.kit[i].two&&t.kit[i].mo.ghost);
  const region=t.ranges[i],op=append(empty(),t.original,...region);
  append(op,t.original,...region,true);changes.push([region,op]);
 }
 return replace(t,changes);
}
function casket(t,i){
 const out=empty();
 // A pair of narrow gold straps crosses each end. Interpolate rest and
 // posed coordinates together at their authored edges, instead of
 // subdividing the full length of the casket to sub-pixel resolution.
 const cuts=[13.2,14.8,29.2,30.8,...(i===0?[36.6,37.4,40.4]:[])]
  .flatMap(x=>[-x,x]).sort((x,y)=>x-y);
 function orbit({p,q,r,A,B,C,at,normal,sample,emit,artwork}){
  if(i===1&&normal[1]>.1&&Math.abs(at[0])<8&&Math.abs(at[2])<8)
   return artwork(p,q,r,A,B,C,.59,sample,emit);
  const lo=Math.min(A[0],B[0],C[0]),hi=Math.max(A[0],B[0],C[0]);
  const breaks=cuts.filter(x=>lo<x&&x<hi);
  if(!breaks.length)return sample(at);
  let groups=[[[...p,...A],[...q,...B],[...r,...C]]];
  for(const x of breaks)groups=groups.flatMap(poly=>split(poly,v=>v[3],x));
  for(const poly of groups)for(let k=1;k+1<poly.length;k++){
   const tri=[poly[0],poly[k],poly[k+1]];
   emit(...tri.map(v=>v.slice(0,3)),sample(midpoint(...tri).slice(3)));
  }
  return false;
 }
 t.cast({...t.kit[i],orbit},out,0,null);
 return [t.ranges[i],out];
}
function procession(t){
 const changes=[casket(t,0),casket(t,1)];
 for(const i of [37,65,93,121]){
  // Socket glints, nasal notches and teeth on all four moving heads.
  changes.push(kit(t,i,.445,q=>q[2]>1.6),kit(t,i+1,.395,q=>q[2]>2.65));
 }
 return replace(t,changes);
}
export function repair(t,frame,shelf=false){
 t={...t,shelf};
 const methods=[lady,reflection,proprietress,null,sun,perigee,spore,null,maw,null,tubbs,cherub,procession];
 return methods[ids.indexOf(t.id)]?.(t);
}
