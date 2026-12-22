// Helpers shared by the Loop's files: one-draw hero models, moving and repeated models, shopfront friezes and wall linings.
import {builder,lit,solid as mat,glass,mix,PI,tau,sin,cos} from './kit.mjs'
import {LANDS} from './lands.mjs'
import * as T from 'three'
import {ctx} from '../model.mjs'
import {every} from './clock.mjs'
export const TOP=6.08
// One hero model, drawn at park coordinates in a level's group.
export function hero(name,group,build,ground=false){
 const b=builder();build(b);const out=b.done(ground),g=ctx.group(group)
 for(const [k,m] of [['solid',mat],['glow',lit],['glass',glass]])if(out[k]){const o=new T.Mesh(out[k],m);o.name=name+' · '+k;o.userData.plan=true;g.add(o)}
 stats[name]=(stats[name]||0)+out.tris
 return out.tris
}
// A model that turns or swings: drawn round its own origin, then moved by step(group,t). t=0 is a good still.
export function mover(name,group,[x,y,z],build,step,ground=false){
 const b=builder();build(b);const out=b.done(ground),o=new T.Group();o.name=name;o.userData.plan=true;o.position.set(x,y,-z)
 for(const [k,m] of [['solid',mat],['glow',lit],['glass',glass]])if(out[k]){const q=new T.Mesh(out[k],m);q.name=name+' · '+k;q.userData.plan=true;o.add(q)}
 ctx.group(group).add(o);stats[name]=(stats[name]||0)+out.tris;step(o,0);every(t=>step(o,t));return o
}
// Many moving copies of one model in one draw: step(i,t) gives [x,y,z,turn,roll,scale] in park metres.
export function swarm(name,group,n,build,step){
 const b=builder();build(b);const out=b.done(false),o=new T.Object3D(),ms=[]
 for(const [k,m] of [['solid',mat],['glow',lit],['glass',glass]])if(out[k]){const q=new T.InstancedMesh(out[k],m,n);q.name=name+' · '+k;q.userData.plan=true;q.frustumCulled=false;ctx.group(group).add(q);ms.push(q)}
 const go=t=>{for(let i=0;i<n;i++){const [x,y,z,a=0,r=0,s=1]=step(i,t);o.position.set(x,y,-z);o.rotation.set(0,a,r,'YXZ');o.scale.setScalar(s);o.updateMatrix();for(const q of ms)q.setMatrixAt(i,o.matrix)}for(const q of ms)q.instanceMatrix.needsUpdate=true}
 stats[name]=out.tris*n;go(0);every(go)
}
export const stats={}
// Frieze that closes the gap between an open shopfront and the street ceiling. Its face is on the right walking a to b.
export function frieze(b,land,a,c,y0,y1){
 const L=LANDS[land],len=Math.hypot(c[0]-a[0],c[1]-a[1]),ang=Math.atan2(c[1]-a[1],c[0]-a[0]),h=y1-y0,n=Math.max(2,Math.round(len/1.1))
 b.at((a[0]+c[0])/2,y0,(a[1]+c[1])/2,ang,()=>{
  b.box(len,h,.16,0,h/2,.02,{c:[L.wall[1],L.wall[0]]})
  b.box(len+.08,.13,.3,0,.065,-.05,{c:L.metal[0],bevel:.03});b.box(len+.04,.07,.2,0,.19,-.03,{c:L.wall[2]})
  b.box(len+.08,.1,.26,0,h-.05,-.04,{c:L.metal[1],bevel:.02})
  for(let i=0;i<n;i++){const x=-len/2+len*(i+.5)/n,r=Math.min(.2,h*.24)
   b.cyl(r,.06,x,h*.55,-.09,{c:i%2?L.metal[0]:L.seat[0],n:6,rx:PI/2});b.ball(r*.5,x,h*.55,-.14,{c:i%2?L.pop:L.glow,glow:!(i%2),detail:0,s:[1,1,.5]})
   b.ball(.045,x+len/n/2,-.04,-.12,{c:L.glow,glow:true,detail:0})}
  // Clockwork Row is dark green, so its friezes carry real lanterns
  if(land==='clock'){const k=Math.max(1,Math.round(len/2.3));for(let i=0;i<k;i++)b.at(-len/2+len*(i+.5)/k,-.02,-.2,0,()=>{b.bar([[0,.1,.1],[0,.06,0],[0,-.08,0]],.018,{c:L.metal[1],n:4,smooth:false});b.lathe([[.2,-.16],[.06,-.06],[.01,-.02]],0,0,0,{n:6,c:[L.metal[1],L.metal[0]]});b.lathe([[.05,-.5],[.13,-.42],[.15,-.18]],0,0,0,{n:6,c:['#ffb552',L.glow],glow:true});b.ball(.04,0,-.53,0,{c:L.metal[0],detail:0})})}
 })
}
// Plain inner side for the kit walls, which only have a street face. The room is on the left walking a to b.
export function lining(b,a,c,h,cols=['#3a2a52','#5e4379',LANDS.collect.metal[0]],y=TOP){
 const len=Math.hypot(c[0]-a[0],c[1]-a[1]),ang=Math.atan2(c[1]-a[1],c[0]-a[0]),n=Math.max(1,Math.round(len/1.5))
 b.at((a[0]+c[0])/2,y,(a[1]+c[1])/2,ang,()=>{
  b.box(len,h,.08,0,h/2,.05,{c:[mix(cols[0],'#000000',.25),cols[0]]})
  b.box(len,.9,.05,0,.5,.12,{c:cols[1]});b.box(len,.05,.09,0,.97,.13,{c:cols[2]});b.box(len,.16,.09,0,.08,.13,{c:mix(cols[0],'#000000',.4)})
  for(let i=0;i<n;i++)b.box(len/n-.3,h-1.7,.03,-len/2+len*(i+.5)/n,1.15+(h-1.7)/2,.1,{c:mix(cols[0],cols[1],.4)})
 })
}
