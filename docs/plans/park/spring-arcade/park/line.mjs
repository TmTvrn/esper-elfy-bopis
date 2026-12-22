// The Night Circuit's beam and what holds it up: one swept girder with running lights, and reed columns beneath it.
import * as T from 'three'
import {ctx} from '../model.mjs'
import {solid,lit,mix,PI,tau,sin,cos} from './kit.mjs'
import {hero} from './loop-kit.mjs'
import {OUT} from './props-out.mjs'
import {lawn} from './shore.mjs'

const G=OUT.gold,PLUM='#432a66',ICE='#8ff6fa',flat={rx:PI/2}
// Outline of the girder, clockwise seen along the line: [out, up] from its middle, with the colour of the face that follows.
const FORM=[[-.42,.2,'#3d2a62'],[-.3,.3,'#8a6bc0'],[.3,.3,'#3d2a62'],[.42,.2,G],[.42,.12,'#5b3f8c'],[.42,-.12,'#4a3276'],[.2,-.42,'#2c1d4a'],[-.2,-.42,'#4a3276'],[-.42,-.12,'#5b3f8c'],[-.42,.12,G]]
function girder(){
 const tr=ctx.D.track.filter((_,i)=>i%7===0),n=tr.length,pos=[],col=[],gp=[],gc=[],C=new T.Color()
 const at=i=>{const p=tr[(i+n)%n],a=tr[(i+n-1)%n],b=tr[(i+1)%n],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,nx=(b[1]-a[1])/l,nz=-(b[0]-a[0])/l;return(o,h)=>[p[0]+nx*o,p[2]-.58+h,-(p[1]+nz*o)]}
 const quad=(P,K,a,b,c,d,k)=>{C.set(k);for(const v of [a,b,c,a,c,d]){P.push(...v);K.push(C.r,C.g,C.b)}}
 for(let i=0;i<n;i++){const A=at(i),B=at(i+1)
  FORM.forEach(([o,h,k],j)=>{const [u,v]=FORM[(j+1)%FORM.length];quad(pos,col,A(o,h),A(u,v),B(u,v),B(o,h),k)})
  // A dash of light on each flank, two bays in every five, and a collar at the joints.
  if(i%5<2)for(const s of [-1,1]){const q=[A(s*.445,-.075),A(s*.445,.075),B(s*.445,.075),B(s*.445,-.075)];if(s<0)quad(gp,gc,q[0],q[1],q[2],q[3],ICE);else quad(gp,gc,q[3],q[2],q[1],q[0],ICE)}
  if(i%5===3){const M=t=>(o,h)=>{const a=A(o*1.12,h*1.12+.0),b=B(o*1.12,h*1.12);return a.map((v,k)=>v+(b[k]-v)*t)},a=M(.3),b=M(.5);FORM.forEach(([o,h],j)=>{const [u,v]=FORM[(j+1)%FORM.length];quad(pos,col,a(o,h),a(u,v),b(u,v),b(o,h),G)})}
 }
 for(const [P,K,m,name] of [[pos,col,solid,'Night Circuit · beam'],[gp,gc,lit,'Night Circuit · running lights']]){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(K,3));g.computeVertexNormals()
  const o=new T.Mesh(g,m);o.name=name;o.userData.plan=o.userData.settled=true;ctx.group('Site').add(o)}
}
// Reed columns: a stem out of the ground or the water, two leaves cupping the beam, a collar of light.
const REEDS=[[-6.5,-44,1],[41.5,-44,1],[51.5,-44,1],[66,-44,1],[79,-43.4,1],[88.6,-38.6,1],[96,-20],[96,-2],[96,18],[96,37],[88.5,54.6],[70,60],[54,89],[36,90],[22,90],[-20,90],[-34,90]]
function reeds(){
 hero('Reed columns','Site',b=>{const T0=ctx.D.track
  for(const [x,z,wet] of REEDS){
   let best=T0[0],d=1e9;for(const q of T0){const e=Math.hypot(q[0]-x,q[1]-z);if(e<d){d=e;best=q}}
   const [u,v,t]=best,k=T0.indexOf(best),n=T0[(k+20)%T0.length],a=Math.atan2(n[0]-u,n[1]-v),y0=wet?-.4:lawn(u,v)-.3,top=t-1.0,H=top-y0
   b.at(u,0,v,a,()=>{b.lathe([[.95,y0],[.8,y0+H*.08],[.42,y0+H*.28],[.32,top-1.5],[.44,top-.5],[.3,top]],0,0,0,{n:8,c:[PLUM,'#7a55b8']});b.ring(.42,.06,0,top-1.4,0,{...flat,n:12,m:4,c:G});b.ring(.47,.045,0,top-1.2,0,{...flat,n:12,m:4,c:ICE,glow:true})
    for(const s of [-1,1]){b.bar([[s*.2,top-1.3,0],[s*.78,top-.7,0],[s*.66,top+.16,0]],q=>.17-.08*q,{c:['#157a80','#3fb7a6'],n:5,seg:6});b.ball(.11,s*.66,top+.22,0,{detail:0,c:G})}
    if(wet)b.ring(1.05,.05,0,.05,0,{...flat,n:16,m:3,c:'#ffffff'})})}
 },true)
}
export function line(){girder();reeds()}
