// Prop kit. A model is built once from primitives with colours in its vertices, then instanced wherever the plan asks for it.
// Coordinates are park metres: x east, y up, z north. `ang` turns the front of a prop: 0 faces south, Math.PI/2 faces east,
// Math.PI faces north, -Math.PI/2 faces west. Inside a model the front looks along -z (south) and +x is to the right as seen from behind.
import * as T from 'three'
import {ctx,V} from '../model.mjs'
export const PI=Math.PI, tau=PI*2, sin=Math.sin, cos=Math.cos, clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v))
export const SOUTH=0, EAST=PI/2, NORTH=PI, WEST=-PI/2
const models=new Map(), placed=new Map()
export const solid=new T.MeshStandardMaterial({vertexColors:true,roughness:.58,metalness:.06,flatShading:true})
export const lit=new T.MeshBasicMaterial({vertexColors:true})
export const glass=new T.MeshStandardMaterial({vertexColors:true,roughness:.12,metalness:.1,transparent:true,opacity:.34,depthWrite:false,side:T.DoubleSide})
const hex=new Map(), rgb=c=>{if(!hex.has(c))hex.set(c,new T.Color(c));return hex.get(c)}
export const mix=(a,b,t)=>'#'+new T.Color(a).lerp(new T.Color(b),t).getHexString()

// The builder. Every call takes an options object: c colour, or [bottom, top] for a vertical fade; glow or glass to pick the
// material; rx ry rz turn (radians, in that order about the primitive's own centre); s or [sx,sy,sz] scale.
export function builder(){
 const parts={solid:[[],[]],glow:[[],[]],glass:[[],[]]}, m=new T.Matrix4(), q=new T.Quaternion(), p=new T.Vector3()
 let stack=[new T.Matrix4()]
 function add(geo,x,y,z,o={}){
   geo=geo.index?geo.toNonIndexed():geo
   const s=Array.isArray(o.s)?o.s:[o.s||1,o.s||1,o.s||1]
   // Model space is x right, y up, z back (north). WebGL looks the other way along z, so z is mirrored once, here.
   q.setFromEuler(new T.Euler(o.rx||0,o.ry||0,o.rz||0,'YXZ'))
   m.compose(new T.Vector3(x,y,-z),q,new T.Vector3(...s)).premultiply(stack.at(-1))
   const pos=geo.attributes.position, [P,C]=parts[o.glow?'glow':o.glass?'glass':'solid']
   let lo=Infinity,hi=-Infinity
   if(Array.isArray(o.c)){for(let i=0;i<pos.count;i++){const v=pos.getY(i);lo=Math.min(lo,v);hi=Math.max(hi,v)}}
   for(let i=0;i<pos.count;i++){
     let c
     if(Array.isArray(o.c)){const t=(pos.getY(i)-lo)/(hi-lo||1),a=rgb(o.c[0]),b=rgb(o.c[1]);c=[a.r+(b.r-a.r)*t,a.g+(b.g-a.g)*t,a.b+(b.b-a.b)*t]}
     else{const a=rgb(o.c||'#ffffff');c=[a.r,a.g,a.b]}
     p.fromBufferAttribute(pos,i).applyMatrix4(m);P.push(p.x,p.y,p.z);C.push(...c)
   }
   return b
 }
 // Long, thin things are cut into six-metre lengths: a face thirty metres long and a finger wide breaks up into stray dots when it is seen edge-on.
 const lengths=(L,thin)=>L>8&&thin<.15||L>12&&thin<.5?Math.ceil(L/6):1
 const bevelBox=(w,h,d,r)=>{const s=new T.Shape(),x=w/2,y=h/2,n=lengths(w,Math.min(h,d)),along=(y,k)=>{for(let i=1;i<n;i++)s.lineTo(k*(-x+w*i/n),y)}
   s.moveTo(-x+r,-y);along(-y,1);s.lineTo(x-r,-y);s.lineTo(x,-y+r);s.lineTo(x,y-r);s.lineTo(x-r,y);along(y,-1);s.lineTo(-x+r,y);s.lineTo(-x,y-r);s.lineTo(-x,-y+r);s.closePath()
   const g=new T.ExtrudeGeometry(s,{depth:Math.max(.001,d-2*r),bevelEnabled:true,bevelThickness:r,bevelSize:0,bevelSegments:1,steps:lengths(d,Math.min(w,h))});g.translate(0,0,-(d-2*r)/2);return g}
 // All twelve edges cut flat: 24 corner points, 44 triangles.
 const chamferBox=(w,h,d,r,tx,tz)=>{const X=w/2,Y=h/2,Z=d/2,P=[]
   const at=(sx,sy,sz,f)=>new T.Vector3(sx*(X-(f===0?0:r))*(sy>0?tx:1),sy*(Y-(f===1?0:r)),sz*(Z-(f===2?0:r))*(sy>0?tz:1))
   const tri=(a,c,e)=>{const n=new T.Vector3().subVectors(c,a).cross(new T.Vector3().subVectors(e,a)),mid=new T.Vector3().add(a).add(c).add(e)
     for(const v of n.dot(mid)>=0?[a,c,e]:[a,e,c])P.push(v.x,v.y,v.z)}
   const quad=(a,c,e,f)=>{tri(a,c,e);tri(a,e,f)}
   for(const s of[-1,1]){
     quad(at(s,-1,-1,0),at(s,1,-1,0),at(s,1,1,0),at(s,-1,1,0));quad(at(-1,s,-1,1),at(1,s,-1,1),at(1,s,1,1),at(-1,s,1,1));quad(at(-1,-1,s,2),at(1,-1,s,2),at(1,1,s,2),at(-1,1,s,2))
     for(const t of[-1,1]){quad(at(s,t,-1,0),at(s,t,1,0),at(s,t,1,1),at(s,t,-1,1));quad(at(s,-1,t,0),at(s,1,t,0),at(s,1,t,2),at(s,-1,t,2));quad(at(-1,s,t,1),at(1,s,t,1),at(1,s,t,2),at(-1,s,t,2))
       for(const u of[-1,1])tri(at(s,t,u,0),at(s,t,u,1),at(s,t,u,2))}
   }
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));return g}
 // Straight bar with mitred joints, so every corner is exactly where its point is. k extra rings per leg for a tapering radius.
 const mitred=(P,r,n,seg,closed)=>{P=P.filter((p,i)=>!i||p.distanceTo(P[i-1])>1e-5)
   if(closed&&P.length>2&&P[0].distanceTo(P.at(-1))<1e-5)P.pop()
   const N=P.length,legs=closed?N:N-1,d=[],k=Math.max(1,Math.round((seg||legs)/legs)),out=[]
   for(let i=0;i<legs;i++)d.push(P[(i+1)%N].clone().sub(P[i]).normalize())
   const rad=t=>typeof r==='number'?r:r(t),many=P.map((p,i)=>Math.max(k,lengths(p.distanceTo(P[(i+1)%N]),2*rad(0))))
   const across=v=>new T.Vector3(...(Math.abs(v.y)<.9?[0,1,0]:[1,0,0])).cross(v).normalize()
   // ring of unit offsets round the leg's direction
   const ring=(v,u)=>{const w=new T.Vector3().crossVectors(v,u);return Array.from({length:n+1},(_,j)=>u.clone().multiplyScalar(cos(tau*j/n)).addScaledVector(w,sin(tau*j/n)))}
   // slide a ring along its leg onto the plane through p with normal m
   const onto=(o,v,p,m)=>o.map(q=>{const at=p.clone().add(q);return q.clone().addScaledVector(v,p.clone().sub(at).dot(m)/v.dot(m))})
   const mitre=(a,c)=>{const m=a.clone().add(c).normalize();return m.lengthSq()<.5||a.dot(m)<.3?null:m}
   let off=ring(d[0],across(d[0]))
   if(closed){const m=mitre(d[legs-1],d[0]);if(m)off=onto(off,d[0],new T.Vector3(),m)}
   for(let i=0;i<legs;i++){
     const a=P[i],c=P[(i+1)%N],next=closed?d[(i+1)%legs]:d[i+1],m=next&&mitre(d[i],next)
     // unit offsets perpendicular to this leg, taken from where the last joint left them
     const flat=off.map(q=>q.clone().addScaledVector(d[i],-q.dot(d[i])))
     const end=m?onto(flat,d[i],new T.Vector3(),m):flat
     for(let s=0,k=many[i];s<k;s++){
       const t0=(i+s/k)/legs,t1=(i+(s+1)/k)/legs,p0=a.clone().lerp(c,s/k),p1=a.clone().lerp(c,(s+1)/k)
       const A=(s?flat:off).map(q=>p0.clone().addScaledVector(q,rad(t0))),B=(s===k-1?end:flat).map(q=>p1.clone().addScaledVector(q,rad(t1)))
       for(let j=0;j<n;j++)for(const v of[A[j],A[j+1],B[j+1],A[j],B[j+1],B[j]])out.push(v.x,v.y,v.z)
     }
     // a turn too tight to mitre gets a fresh ring instead
     if(next)off=m?end:ring(next,across(next))
   }
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(out,3));return g}
 const b={
  // Box with every edge chamfered by r. top:[sx,sz] tapers the upper face.
  chamfer:(w,h,d,x,y,z,o={})=>add(chamferBox(w,h,d,Math.min(o.r??.02,w*.3,h*.3,d*.3),...(o.top||[1,1])),x,y,z,o),
  // Box by size and centre. bevel in metres takes the hard corner off anything a hand or a cart touches.
  box:(w,h,d,x,y,z,o={})=>add(o.bevel?bevelBox(w,h,d,o.bevel):new T.BoxGeometry(w,h,d,lengths(w,Math.min(h,d)),lengths(h,Math.min(w,d)),lengths(d,Math.min(w,h))),x,y,z,o),
  // Turned shape from [radius,height] pairs, foot first. n sides; arc in radians for part turns.
  lathe:(prof,x,y,z,o={})=>add(new T.LatheGeometry(prof.map(([r,h])=>new T.Vector2(Math.max(r,1e-4),h)),o.n||12,0,o.arc||tau),x,y,z,{...o}),
  ball:(r,x,y,z,o={})=>add(o.gem?new T.OctahedronGeometry(r,0):o.n?new T.SphereGeometry(r,o.n,Math.max(4,o.n>>1)):new T.IcosahedronGeometry(r,o.detail??1),x,y,z,o),
  cyl:(r,h,x,y,z,o={})=>add(new T.CylinderGeometry(o.r2??r,r,h,o.n||10,lengths(h,r*2),!!o.open),x,y,z,o),
  ring:(R,r,x,y,z,o={})=>add(new T.TorusGeometry(R,r,o.m||6,o.n||18,o.arc||tau),x,y,z,o),
  // Flat outline [[x,y]...] pulled depth metres front to back, centred on z.
  slab:(pts,depth,x,y,z,o={})=>{const s=new T.Shape();pts.forEach(([a,c],i)=>i?s.lineTo(a,c):s.moveTo(a,c));s.closePath()
    const e=o.bevel?{depth,bevelEnabled:true,bevelThickness:o.bevel,bevelSize:o.bevel,bevelSegments:1}:{depth,bevelEnabled:false};const g=new T.ExtrudeGeometry(s,e);g.translate(0,0,-depth/2);return add(g,x,y,z,o)},
  // Round bar through points [x,y,z]; r may be a number or t=>radius. smooth bends it.
  bar:(pts,r,o={})=>{const P=pts.map(([x,y,z])=>new T.Vector3(x,y,-z))
    if(o.smooth===false)return add(mitred(P,r,o.n||6,o.seg,!!o.closed),0,0,0,o)
    const curve=new T.CatmullRomCurve3(P,!!o.closed),n=o.seg||Math.max(2,(pts.length-1)*4),R=typeof r==='number'?r:Math.max(r(0),r(.5),r(1)),g=new T.TubeGeometry(curve,n,R,o.n||6,!!o.closed)
    if(typeof r!=='number'){const a=g.attributes.position,k=(o.n||6)+1,c=new T.Vector3(),v=new T.Vector3();for(let i=0;i<=n;i++){curve.getPointAt(i/n,c);for(let j=0;j<k;j++){v.fromBufferAttribute(a,i*k+j).sub(c).multiplyScalar(r(i/n)/R).add(c);a.setXYZ(i*k+j,v.x,v.y,v.z)}}}
    return add(g,0,0,0,o)},
  // Everything drawn inside fn is moved, turned (ry) and scaled together.
  at:(x,y,z,ry,fn,s=1)=>{const M=new T.Matrix4().compose(new T.Vector3(x,y,-z),new T.Quaternion().setFromEuler(new T.Euler(0,ry||0,0)),Array.isArray(s)?new T.Vector3(...s):new T.Vector3(s,s,s));stack.push(stack.at(-1).clone().multiply(M));fn(b);stack.pop();return b},
  around:(n,fn,from=0,arc=tau)=>{for(let i=0;i<n;i++){const a=from+arc*i/n;b.at(0,0,0,a,()=>fn(i,a))}return b},
  tri:(...pts)=>{const g=new T.BufferGeometry(),o=Array.isArray(pts.at(-1))?{}:pts.pop();g.setAttribute('position',new T.Float32BufferAttribute(pts.flatMap(([x,y,z])=>[x,y,-z]),3));return add(g,0,0,0,o)}
 }
 b.done=(ground=true)=>{
   const out={}
   for(const [k,[P,C]] of Object.entries(parts)){
     if(!P.length)continue
     // Cheap contact shade: anything standing on the floor darkens over its last 35 cm.
     if(k==='solid'&&ground)for(let i=0;i<P.length;i+=3){const f=.66+.34*clamp(P[i+1]/.35);C[i]*=f;C[i+1]*=f;C[i+2]*=f}
     const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.computeVertexNormals();out[k]=g
   }
   out.tris=Object.values(parts).reduce((n,[P])=>n+P.length/9,0)
   return out
 }
 return b
}
// define('bin_tide', b=>{...}) once; place('bin_tide','0',x,y,z,ang) as often as the plan likes.
export function define(name,build,opt={}){if(models.has(name))console.warn('Prop defined twice:',name);else models.set(name,{build,opt,geo:null})}
export const defined=()=>[...models.keys()]
// A second name for the same model.
export function alias(name,of){if(!models.has(name))models.set(name,models.get(of))}
export function geometry(name){const m=models.get(name);if(!m)throw Error('No prop '+name);if(!m.geo){if(m.opt.make)m.geo=m.opt.make();else{const b=builder();m.build(b);m.geo=b.done(m.opt.ground!==false)}}return m.geo}
export function place(name,level,x,y,z,ang=0,s=1,tint='#ffffff'){
 if(!models.has(name))throw Error('No prop '+name)
 const k=name+'|'+level;if(!placed.has(k))placed.set(k,[]);placed.get(k).push([x,y,z,ang,s,tint])
}
// Call once, after everything is placed. One draw per model, material and level.
export function finishProps(){
 const o=new T.Object3D(),mats={solid,glow:lit,glass}
 for(const [k,rows] of placed){
   const [name,level]=k.split('|'),geo=geometry(name),group=ctx.group('props'+level)
   for(const kind of ['solid','glow','glass'])if(geo[kind]){
     const im=new T.InstancedMesh(geo[kind],mats[kind],rows.length);im.name=name
     rows.forEach(([x,y,z,a,s,t],i)=>{o.position.copy(V(x,y,z));o.rotation.set(0,a,0);if(Array.isArray(s))o.scale.set(...s);else o.scale.setScalar(s);o.updateMatrix();im.setMatrixAt(i,o.matrix);im.setColorAt(i,rgb(t))})
     group.add(im);if(kind!=='glass')ctx.instances.push(im)
   }
 }
 placed.clear()
}
