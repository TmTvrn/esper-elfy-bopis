// The Night Circuit's beam and what holds it up: one swept girder with running lights, and reed columns beneath it.
import * as T from 'three'
import {ctx} from '../core/scene-context.mjs'
import {solid,lit,mix,PI,tau,sin,cos} from '../core/prop-kit.mjs'
import {hero} from '../core/hero-models.mjs'
import {OUT} from '../style/outdoor-colors.mjs'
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
// The two piers beside the front walk: seven reeds gathered at the waist round a lit crystal, open to look through.
function piers(){
 hero('Front piers','Site',b=>{
  for(const x of [-10,10]){let best=ctx.D.track[0],d=1e9;for(const q of ctx.D.track){const e=Math.hypot(q[0]-x,q[1]+22);if(e<d){d=e;best=q}}
   const top=best[2]-1.0
   b.at(x,0,-22,0,()=>{
    b.lathe([[1.62,0],[1.62,.2],[1.5,.28],[1.42,.28],[1.36,.52],[1.2,.6],[0,.6]],0,0,0,{n:8,c:['#2c1d4a','#6a4c9c']});b.ring(1.53,.05,0,.27,0,{...flat,n:8,m:4,c:G})
    const N=7,at=(i,t)=>{const a=(i+t*.55)*tau/N,r=t<.45?1.08-.72*Math.sin(t/.45*PI/2):.36+.86*(1-Math.cos((t-.45)/.55*PI/2));return[cos(a)*r,.5+t*(top-.62),sin(a)*r*.86]}
    for(let i=0;i<N;i++){const P=[0,.12,.25,.38,.5,.62,.75,.88,1].map(t=>at(i,t));b.bar(P,t=>.2-.16*Math.sin(t*PI)*.6,{c:[i%2?PLUM:'#51347f',i%2?'#7a55b8':'#a07fd0'],n:6,seg:12})
     const e=at(i,1),k=at(i,.86);b.ball(.13,e[0]*1.04,e[1]-.02,e[2]*1.04,{detail:0,c:G});b.bar([k,[k[0]*1.45,k[1]+.12,k[2]*1.45],[k[0]*1.55,k[1]+.42,k[2]*1.55]],q=>.07-.05*q,{c:'#3fb7a6',n:4,seg:5})}
    const w=.5+.45*(top-.62);for(const s of [-1,1])b.ring(.5,.055,0,w+s*.46,0,{...flat,n:14,m:4,c:G,s:[1,.88,1]})
    b.lathe([[0,-.62],[.26,-.2],[.3,.08],[.16,.46],[0,.66]],0,w,0,{n:6,c:['#26c4d6','#dffcff'],glow:true})
    b.lathe([[.4,top-.42],[1.12,top-.16],[1.24,top-.05],[1.2,top+.04],[0,top+.04]],0,0,0,{n:10,c:['#4a3276','#8a6bc0'],s:[1,1,.8]});b.ring(1.22,.05,0,top-.04,0,{...flat,n:20,m:4,c:G,s:[1,.8,1]})
    for(let i=0;i<9;i++){const a=i*tau/9+.2,r=1.22;for(const s of [-.35,.35]){const u=a+s*.4;b.tri([cos(a-.12)*r*.9,.58,sin(a-.12)*r*.9],[cos(u)*r*1.35,.98+.2*(i%3),sin(u)*r*1.35],[cos(a+.12)*r*.9,.58,sin(a+.12)*r*.9],{c:['#2f8a86','#9be07a']});b.tri([cos(a+.12)*r*.9,.58,sin(a+.12)*r*.9],[cos(u)*r*1.35,.98+.2*(i%3),sin(u)*r*1.35],[cos(a-.12)*r*.9,.58,sin(a-.12)*r*.9],{c:['#2f8a86','#9be07a']})}
     if(i%2)b.ball(.09,cos(a)*r*1.2,.92,sin(a)*r*1.2,{detail:0,c:i%4===1?'#ff7a92':'#ffd98a',glow:true})}
    bough(b,x<0?1:-1,top)
   })}
 },true)
}
// A lit bough reaches in from each pier and frames the first view of the front; the middle stays open to the sky.
function bough(b,s,top){
 const P=[[.5,top-1.5],[1.7,top-.62],[3.2,top-.2],[4.7,top-.16],[6.1,top-.5]],at=t=>{const q=Math.min(3.999,t*4),i=q|0,f=q-i,a=P[i],c=P[i+1];return[s*(a[0]+(c[0]-a[0])*f),a[1]+(c[1]-a[1])*f+.06*sin(f*PI)]}
 b.bar(P.map(([u,y])=>[s*u,y,0]),t=>.2-.155*t,{c:[PLUM,'#8a6bc0'],n:6,seg:18})
 b.bar(P.slice(0,4).map(([u,y],i)=>[s*(u+.2),y+(i%2?.2:-.1),i%2?.2:-.2]),t=>.07-.045*t,{c:['#51347f','#a07fd0'],n:5,seg:14})
 b.bar([[s*2.4,top-.42,0],[s*3.1,top+.12,.25],[s*4,top+.3,.42]],t=>.08-.05*t,{c:['#51347f','#a07fd0'],n:5,seg:7})
 for(let i=0;i<26;i++){const t=.16+.84*i/25,[u,y]=at(t),a=i*2.4,l=.34+.16*((i*7)%5)/4,dx=cos(a)*l,dy=.16+.3*Math.abs(sin(a*1.3)),dz=sin(a)*l,w=.1,c=i%5===0?['#d65f9c','#ffc3d6']:['#1f7f76',i%2?'#9be07a':'#4fc6a0'],m=[u+dx*.5,y+dy*.75,dz*.5]
  for(const o of [1,-1])b.tri([u,y,0],[m[0]-dz/l*w*o,m[1],m[2]+dx/l*w*o],[u+dx,y+dy*.8,dz],{c}),b.tri([u,y,0],[u+dx,y+dy*.8,dz],[m[0]+dz/l*w*o,m[1],m[2]-dx/l*w*o],{c})}
 // Seed lanterns, longest near the pier, so the row rises towards the middle.
 for(const [t,h,r,c] of [[.3,1.05,.2,'#ffd98a'],[.42,.6,.15,'#ff9bb0'],[.9,.62,.15,'#8ff6fa'],[1,.34,.17,'#ffd98a']]){const [u,y]=at(t);b.bar([[u,y,0],[u,y-h,0]],.013,{c:G,n:4})
  b.lathe([[0,-r*1.5],[r*.62,-r*1.05],[r,-r*.1],[r*.82,r*.62],[r*.34,r*.98],[0,r*.98]],u,y-h-r,0,{n:8,c:[mix(c,'#ff8a5c',.35),c],glow:true});b.lathe([[r*.42,r*.9],[r*.5,r*1.06],[0,r*1.3]],u,y-h-r,0,{n:8,c:G});b.ball(.03,u,y-h-r*2.62,0,{detail:0,c:G})}
 // The way back to the car park hangs under the left bough. It speaks to people leaving; arriving guests see its star.
 if(s>0){const u=4.3,y=3.62;for(const q of [-.95,.95])b.bar([[u+q,y+.26,0],[u+q*.96,at(q<0?.56:.8)[1],0]],.016,{c:G,n:4})
  b.box(2.72,.56,.09,u,y,0,{c:'#2c1d4a',bevel:.03});b.box(2.8,.045,.12,u,y+.27,0,{c:G,bevel:.01});b.box(2.8,.045,.12,u,y-.27,0,{c:G,bevel:.01})
  for(let i=0;i<5;i++){const q=(i-2)*.5,r=i===2?.2:.1;b.slab(Array.from({length:10},(_,k)=>{const a=k*PI/5+PI/2,e=k%2?r*.42:r;return[cos(a)*e,sin(a)*e]}),.03,u+q,y,-.055,{c:i===2?'#ffe39a':'#8ff6fa',glow:true})}}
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
export function buildNightCircuitBeam(){girder();reeds();piers()}
export {buildNightCircuitBeam as line} // forward
