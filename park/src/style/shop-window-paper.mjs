// Paper cuts for the shop windows: flat shapes, hills, frames, light and stars, and the small somebody in every story.
import {mix,PI,tau,sin,cos} from '../core/prop-kit.mjs'

export const INK='#1d1230',CREAM='#fff0cf',rnd=i=>{const s=sin(i*127.1+9.2)*43758.5;return s-Math.floor(s)}

// ------------------------------------------------------------------ paper
// a cut shape round its own middle, one triangle to an edge; the moon is hollow and needs a slab
export const flat=(b,pts,z,c,x=0,y=0,rz=0,glow=true)=>{const C=cos(rz),D=sin(rz),q=pts.map(([u,v])=>[x+u*C-v*D,y+u*D+v*C,z]);b.tri(...q.flatMap((p,i)=>[[x,y,z],p,q[(i+1)%q.length]]),{c,glow})}
export const starP=(r,n=8,k=.42)=>Array.from({length:2*n},(_,i)=>{const a=PI/2+i*PI/n,q=i%2?r*k:r;return[q*cos(a),q*sin(a)]})
export const disc=(r,n=18)=>Array.from({length:n},(_,i)=>[r*cos(i*tau/n),r*sin(i*tau/n)])
export const gearP=(r,n)=>Array.from({length:4*n},(_,i)=>{const a=(i+.5)*tau/4/n,q=i%4<2?r:r*.8;return[q*cos(a),q*sin(a)]})
export const moonP=(r,n=11,open=.5)=>{const o=[],u=[],c=r*open,q=Math.hypot(r*cos(PI*.3)-c,r*sin(PI*.3)),a0=Math.atan2(r*sin(PI*.3),r*cos(PI*.3)-c)
 for(let i=0;i<=n;i++){const a=PI*.3+i/n*PI*1.4;o.push([r*cos(a),r*sin(a)])}for(let i=1;i<n;i++){const a=tau-a0-(i/n)*(tau-2*a0);u.push([c+q*cos(a),q*sin(a)])}return[...o,...u]}
// a strip of paper across the window whose upper edge follows f(u), u from -1 to 1, with a pale cut edge
export function hill(b,w,z,f,c,edge=mix(Array.isArray(c)?c[1]:c,'#ffffff',.3),n=16){
 const {hw,y0}=w,at=i=>-1+2*i/n,low=[],cut=[]
 for(let i=0;i<n;i++){const u=at(i),v=at(i+1),a=y0+f(u),d=y0+f(v)
  low.push([u*hw,y0,z],[v*hw,y0,z],[v*hw,d,z],[u*hw,y0,z],[v*hw,d,z],[u*hw,a,z]);cut.push([u*hw,a,z],[v*hw,d,z],[v*hw,d+.02,z],[u*hw,a,z],[v*hw,d+.02,z],[u*hw,a+.02,z])}
 b.tri(...low,{c,glow:true});b.tri(...cut,{c:edge,glow:true})
}
// the cut-out frame next to the glass: two sides and a top, one wavy edge
export function frame(b,w,f,c,z=-.255){
 const {hw,y0,top}=w,n=9,e=mix(c,'#ffffff',.22),q=(a,p,r,s,k,g=true)=>{b.tri(a,p,r,{c:k,glow:g});b.tri(a,r,s,{c:k,glow:g})}
 for(const s of[-1,1])for(let i=0;i<n;i++){const y=y0+(top-y0)*i/n,Y=y0+(top-y0)*(i+1)/n,x=hw-f(i/n),X=hw-f((i+1)/n),L=(p,y,k)=>[s*p,y,z+k]
  const F=(p,P,r,R,k,c)=>s>0?q(L(p,y,k),L(r,y,k),L(R,Y,k),L(P,Y,k),c):q(L(r,y,k),L(p,y,k),L(P,Y,k),L(R,Y,k),c)
  F(x,X,hw,hw,0,c);F(x-.016,X-.016,x,X,.003,e)}
 for(let i=0;i<14;i++){const u=-1+i/7,v=u+1/7,h=y=>top-1.25*f(.5+.5*Math.abs(y));q([u*hw,h(u),z],[v*hw,h(v),z],[v*hw,top,z],[u*hw,top,z],c);q([u*hw,h(u)-.016,z+.003],[v*hw,h(v)-.016,z+.003],[v*hw,h(v),z+.003],[u*hw,h(u),z+.003],e)}
}
export const sky=(b,w,lo,hi)=>b.box(2*w.hw,w.top-w.y0,.012,0,(w.y0+w.top)/2,-.05,{c:[lo,hi],glow:true})
// light behind the hero; the edge of the window cuts it off
let edge={hw:1,top:3}
/** w: the window about to be drawn, {hw,top}. */
export const cutAt=w=>{edge=w}
export const inside=([x,y])=>[Math.max(-edge.hw,Math.min(edge.hw,x)),Math.min(edge.top,y)]
export const halo=(b,x,y,r,c,n=20)=>c.forEach((k,i)=>flat(b,disc(r*(1-i/c.length),n).map(([u,v])=>{const p=inside([x+u,y+v]);return[p[0]-x,p[1]-y]}),-.062-.008*i,k,x,y))
export const rays=(b,x,y,r0,r1,n,c,z=-.06)=>{for(let i=0;i<n;i++){const a=(i+.5)*tau/n,d=PI/n*.5,far=(r,a)=>Math.min(r,(edge.hw-Math.sign(cos(a))*x)/Math.abs(cos(a)||1e-6),sin(a)>0?(edge.top-y)/sin(a):r),p=(r,a)=>{const q=far(r,a);return[x+q*cos(a),y+q*sin(a),z]};b.tri(p(r0,a-d*.5),p(r1,a-d),p(r1,a+d),{c,glow:true});b.tri(p(r0,a-d*.5),p(r1,a+d),p(r0,a+d*.5),{c,glow:true})}}
export const stars=(b,w,n,c,k=0,y=.45)=>{for(let i=0;i<n;i++)flat(b,starP(.018+.02*rnd(i+k),4,.3),-.066,c,(rnd(i*3+k)*2-1)*w.hw*.9,w.y0+(w.top-w.y0)*(y+(.95-y)*rnd(i*5+k+1)))}

// ------------------------------------------------------------------ a small somebody: feet at (x,y), s metres tall
export function pip(b,x,y,s,{a='#ff8f6a',d='#5ff0e0',eyes=2,crest='ears',hands=[[-.34,.3],[.34,.3]],z=-.17,ry=0,sit=false}={}){
 b.at(x,y,z,ry,()=>{
  b.lathe([[.1,0],[.23,.06],[.26,.2],[.19,.4],[.1,.5]],0,sit?0:.06,0,{n:7,c:[mix(a,INK,.3),a]});if(!sit)for(const k of[-1,1])b.ball(.085,k*.12,.05,-.05,{c:mix(a,INK,.35),detail:0,s:[1,.7,1.3]})
  b.ball(.25,0,.68,0,{c:[a,mix(a,'#ffffff',.25)],n:7,s:[1.15,.9,1]})
  const E=eyes===1?[[0,.11]]:eyes===3?[[-.15,.07],[.15,.07],[0,.085]]:[[-.11,.085],[.11,.085]]
  E.forEach(([u,r],i)=>{const v=.7+(eyes===3&&i===2?.12:0);b.cyl(r,.04,u,v,-.225,{c:'#ffffff',n:8,rx:PI/2});b.cyl(r*.55,.02,u+.012,v-.008,-.252,{c:INK,n:6,rx:PI/2});b.ball(r*.2,u-.012,v+.03,-.266,{c:'#ffffff',gem:true})})
  hands.forEach(([u,v],i)=>{const k=i?1:-1;b.bar([[k*.19,.4,0],[(k*.24+u)/2+k*.05,(.36+v)/2-.04,-.04],[u,v,-.07]],.045,{c:a,n:4,seg:3});b.ball(.065,u,v,-.07,{c:d,detail:0})})
  if(crest==='ears')for(const k of[-1,1])b.slab([[0,0],[k*.1,.02],[k*.2,.3]].sort((p,q)=>k*(p[0]-q[0])),.05,k*.1,.86,0,{c:d})
  if(crest==='fan')for(let i=-2;i<=2;i++)b.slab([[-.035,0],[.035,0],[.06,.2],[0,.27],[-.06,.2]],.04,.08*i,.86-.02*i*i,0,{c:i%2?a:d,rz:-.35*i})
  if(crest==='cap'){b.lathe([[.26,0],[.22,.1],[.06,.17]],0,.82,0,{n:8,c:[mix(d,INK,.3),d]});b.slab([[-.17,0],[.17,0],[.12,-.05],[-.12,-.05]],.12,0,.84,-.24,{c:d})}
  if(crest==='stalk')for(const k of[-1,1]){b.bar([[k*.08,.88,0],[k*.16,1.02,0],[k*.13,1.12,0]],.018,{c:a,n:3,seg:3});b.ball(.055,k*.13,1.14,0,{c:d,detail:0})}
  if(crest==='curl')b.bar([[0,.88,0],[.02,1.04,0],[.12,1.08,0],[.13,.99,0]],t=>.05*(1-t)+.012,{c:d,n:5,seg:6})
 },[s/1.1,s/1.1,s*.62])
}
export const leafP=(l,r)=>[[0,0],[r,l*.4],[r*.6,l*.78],[0,l],[-r*.6,l*.78],[-r,l*.4]]
export const parcel=(b,x,y,w,h,z,c,s,rz=0)=>b.at(x,y,z,0,()=>{b.box(w,h,.12,0,0,0,{c:[mix(c,INK,.2),c],rz});b.box(w*.13,h*1.02,.125,0,0,0,{c:s,rz});b.box(w*1.02,h*.13,.125,0,0,0,{c:s,rz})})
export const stamp=(b,x,y,rz,c,z=-.2,k=1)=>{b.box(.1*k,.12*k,.006,x,y,z,{c:CREAM,rz});b.box(.072*k,.088*k,.006,x,y,z-.006,{c,rz});flat(b,starP(.026*k,4,.45),z-.012,CREAM,x,y,rz,false)}
