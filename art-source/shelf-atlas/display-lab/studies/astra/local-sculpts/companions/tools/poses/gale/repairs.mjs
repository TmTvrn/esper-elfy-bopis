// Preserve every model's original coordinate system. Restore the missing
// sides of open sheets, sample original paint and recover selected line art.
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
  if(typeof size==="function"){
   cutTriangle(a,b,c,a,b,c,size(a,b,c,p),emit);continue;
  }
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
// elsewhere, including the original lighting ramp on coarse facets.
function kit(t,i,size,where=()=>true,identity=ink=>ink[0]+'/'+(ink[3]??'')){
 const out=empty();
 function gale({p,q,r,A,B,C,at,normal,sample,emit,artwork}){
  if(!where(at,normal))return sample(at);
  if(typeof size==="function"){
   cutTriangle(p,q,r,A,B,C,size(A,B,C,t.kit[i]),(u,v,w,x)=>{
    const ink=sample(x);
    if(ink)emit(u,v,w,ink);
   });
   return false;
  }
  const classify=v=>{
   const ink=sample(v);
   return ink?{0:identity(ink),ink}:null;
  };
  const choice=artwork(p,q,r,A,B,C,t.shelf?size*1.42:size,classify,(x,y,z,s)=>emit(x,y,z,s.ink));
  return choice===false?false:choice==null?null:sample(at);
 }
 t.cast({...t.kit[i],gale},out,0,null);
 return [t.ranges[i],out];
}


// Clip individual facets in their original local or UV space. Vertices
// carry both posed 3D points and paint coordinates. Narrow stripes can be
// recovered with straight edges, without tessellating an entire surface.
const dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0);
const coord=(i,...levels)=>levels.map(x=>q=>q[i]-x);
const avg=points=>points[0].map((_,i)=>points.reduce((s,p)=>s+p[i],0)/points.length);
function cutTriangle(p,q,r,a,b,c,fields,emit){
 let pieces=[[[p,a],[q,b],[r,c]]];
 const eps=1e-8;
 for(const field of fields){
  const next=[];
  for(const poly of pieces){
   if(field.when&&!field.when(avg(poly.map(v=>v[1])))){next.push(poly);continue}
   const s=poly.map(v=>field(v[1]));
   if(Math.min(...s)>=-eps||Math.max(...s)<=eps){next.push(poly);continue}
   const lo=[],hi=[];
   for(let j=0;j<poly.length;j++){
    const k=(j+1)%poly.length,v=poly[j],w=poly[k];
    if(s[j]>=-eps)hi.push(v);
    if(s[j]<=eps)lo.push(v);
    if((s[j]>eps&&s[k]<-eps)||(s[j]<-eps&&s[k]>eps)){
     let mid=s[j]/(s[j]-s[k]);
     if(field.curve){
      let near=0,far=1;
      for(let z=0;z<12;z++){
       if((field(mix(v[1],w[1],mid))>0)===(s[j]>0))near=mid;
       else far=mid;
       mid=(near+far)/2;
      }
     }
     const x=[mix(v[0],w[0],mid),mix(v[1],w[1],mid)];
     lo.push(x);hi.push(x);
    }
   }
   next.push(lo,hi);
  }
  pieces=next;
 }
 for(const poly of pieces)for(let i=1;i<poly.length-1;i++){
  const [u,v,w]=[poly[0],poly[i],poly[i+1]];
  emit(u[0],v[0],w[0],midpoint(u[1],v[1],w[1]));
 }
}
const curve=f=>Object.assign(f,{curve:true});
const within=(test,...levels)=>levels.map(f=>Object.assign(f,{when:test}));
function both(t,i,entry){
 const span=t.ranges[i],p=t.kit[i];
 assert(p.two&&!p.cowl);
 const src=entry?entry[1]:append(empty(),t.original,...span);
 // Keep alpha on reverse windings, too. One winding is visible at a time.
 return [span,append(append(empty(),src),src,0,count(src),true)];
}

// The legacy renderer draws these outlines as single pixels. Use the
// shelf adapter's thin five-sided strokes, sampling each segment's tone.
function stroke(t,w){
 const s=empty();
 t.ornaments(s,[w]);
 if(typeof w.tn!=='function')return s;
 const q=w.wire;
 for(let j=0;j<s.position.length;j+=9){
  const m=midpoint(...[0,3,6].map(k=>s.position.slice(j+k,j+k+3)));
  let nearest=Infinity,tone;
  for(let k=1;k<q.length;k++){
   const u=sub(q[k],q[k-1]);
   const proportion=Math.max(0,Math.min(1,dot(sub(m,q[k-1]),u)/dot(u,u)));
   const d=Math.hypot(...sub(m,mix(q[k-1],q[k],proportion)));
   if(d<nearest){nearest=d;tone=w.tn((k-1+proportion)/(q.length-1))}
  }
  if(tone!==w.tn(.5)){
   const old=w.RAMPS[w.rmp][w.tn(.5)],color=w.RAMPS[w.rmp][tone];
   const light=Math.abs(s.color[j]-t.linear(old[0]/255))<1e-6?1:.73;
   for(let k=0;k<9;k++)s.color[j+k]=t.linear(color[k%3]*light/255);
  }
 }
 return s;
}
function sever(t){
 const changes=[3,4,24,25,26,27,30,31].map(i=>both(t,i));
 changes.push(kit(t,22,.15,([x,y,z])=>z>0&&Math.abs(y)<2.1));
 const out=replace(t,changes);
 // The illustration extends six toe strokes below the floor. Keep their
 // exact footprint, compressing only heights below the attachment line.
 assert(t.wires.length===9);
 const floor=Math.min(...t.original.position.filter((x,i)=>i%3===1));
 t.wires.forEach((w,i)=>{
  const detail=stroke(t,w);
  if(i<6){
   const root=w.wire[0][1],a=detail.position;
   const lo=Math.min(...a.filter((x,k)=>k%3===1));
   assert(lo<floor&&floor<root);
   for(let k=1;k<a.length;k+=3)if(a[k]<root)a[k]=floor+(a[k]-lo)*(root-floor)/(root-lo);
  }
  append(out,detail);
 });
 return out;
}
function kite(t){
 const pod=kit(t,0,(a,b,c)=>{
  const p=midpoint(a,b,c),s=Math.PI/3,angle=Math.atan2(p[2]/.82,p[0]);
  const i=Math.floor(angle/s);
  const edges=[i+.09,i+.91].map(f=>q=>q[2]/.82*Math.cos(f*s)-q[0]*Math.sin(f*s));
  const fields=coord(1,-4,1.75,2.65,10.4);
  if(Math.max(a[1],b[1],c[1])>-4&&p[1]<10.4)fields.push(...edges);
  return fields;
 });
 const radius=q=>Math.hypot(q[0],q[1]);
 const lens=kit(t,2,()=>[
  curve(q=>radius(q)-.85),curve(q=>radius(q)-1.6),
  ...within(q=>radius(q)<1.6,...coord(0,-.6),...coord(1,.6))
 ],([x,y,z])=>z>0);
 const blade=kit(t,4,(a,b,c)=>{
  const cuts=coord(1,.13,.32,.86);
  const u=(a[0]+b[0]+c[0])/3,minV=Math.min(a[1],b[1],c[1]);
  if(minV<.13)cuts.push(...coord(0,.05,.85));
  // The three incised veins follow the game's seed-wing paint function.
  for(const [i,slope,rate] of [[0,0,1],[1,.28,1.7],[2,.52,1.9]]){
   if(t.shelf&&i===2)continue;
   const start=i?.12:.03,end=.93-i*.12;
   if(u<start-.04||u>end+.04)continue;
   const width=i?.045:.06;
   const rel=q=>q[1]-.3-slope*Math.min(1,q[0]*rate);
   const vals=[a,b,c].map(rel);
   if(Math.max(...vals)<-width||Math.min(...vals)>width)continue;
   cuts.push(curve(q=>rel(q)-width),curve(q=>rel(q)+width),...coord(0,start,end));
  }
  return cuts;
 });
 const out=replace(t,[pod,lens,both(t,3),both(t,4,blade)]);
 return append(out,stroke(t,t.wires[0]));
}

function harvester(t){
 // Each cross section is already a thin, closed wedge. Its pale edge
 // and rust spine are sub-facet details in the original (t,v,side) map.
 const cuts=(a,b,c)=>{
  const out=coord(1,.12,.62,.8);
  out.push(...within(q=>q[1]>.8,...coord(0,.06)));
  if(!t.shelf)out.push(...within(q=>q[1]<.12,...coord(0,.08,.15,.2,.3,.35,.45,.5,.6,.65,.75,.8)));
  return out;
 };
 return replace(t,[39,46].map(i=>kit(t,i,cuts)));
}

function warden(t){
 // Recover the six dark vents and seams on the front of the breastplate.
 const c=t.pose,a=.85;
 assert(c.hip===50&&c.sq===1&&c.yaw===0);
 const chest=band(t,24,(p,q,r)=>{
  const az=v=>Math.atan2(-v[0]*Math.sin(a)+v[2]*Math.cos(a),v[0]*Math.cos(a)+v[2]*Math.sin(a)-1.2);
  const z=az(midpoint(p,q,r)),cuts=[];
  if(Math.abs(z)<1&&Math.min(p[1],q[1],r[1])<c.hip+30&&Math.max(p[1],q[1],r[1])>c.hip+9){
   for(const s of (t.shelf?[-.76,-.62,.62,.76]:[-.76,-.64,-.62,.62,.64,.76]))cuts.push(curve(v=>az(v)-s));
   if(Math.abs(z)<.81)for(let j=0;j<6;j++)cuts.push(...within(v=>Math.abs(az(v))<.62,...coord(1,c.hip+10+j*3.2,c.hip+10+(j+.34)*3.2)));
  }
  return cuts;
 });
 // The twelve original rows run from r=6 to r=28.2. Each membrane's
 // centerline gives its exact radius axis in the posed coordinates.
 const sails=[53,60,67,74].map(i=>{
  const v=t.bands[i].pos,d=unit(sub(v.at(-5),v[0])),step=27/6;
  assert(v.length===60&&Math.abs(Math.hypot(...sub(v.at(-5),v[0]))-22.2)<.001);
  // Retain the three strongest ribs on each rotating sail at aisle scale.
  const cuts=(t.shelf?[2,4,6]:[2,3,4,5,6]).flatMap(k=>[-.07,.07].map(e=>p=>dot(d,sub(p,v[0]))+6-step*(k+e)));
  return band(t,i,()=>cuts);
 });
 return replace(t,[chest,...sails]);
}
function stitched(t){
 // The face paint contains two closed eyelids, a mouth and a fracture.
 // Ignore the procedural stone grain when deciding whether to subdivide.
 return replace(t,[band(t,6,.21,fixed)]);
}
function thornwire(t){
 // The seven authored glints already sit exactly on the gaze axis.
 // Use that axis for the three circular boundaries in the lens shader.
 const lenses=[49,52,55,58,61,64,67].map((i,j)=>{
  const x=avg(t.bands[i].pos),glint=avg(t.bands[i+1].pos);
  const look=unit(sub(glint,x));
  assert(t.bands[i].m.group===30+j&&t.bands[i+1].m.group===40+j);
  const cuts=(j<3?[.42,.72,.9]:[.72,.9]).map(k=>curve(q=>dot(unit(sub(q,x)),look)-k));
  return band(t,i,()=>cuts);
 });
 return replace(t,lenses);
}
export function repair(t,frame,shelf=false){
 t={...t,shelf};
 return [sever,kite,kite,warden,harvester,stitched,thornwire][ids.indexOf(t.id)](t);
}
