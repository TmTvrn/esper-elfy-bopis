// The front door of the Crystal Choir: one stone the height of two guests, split down the middle. The halves stand a hand apart
// so the light inside shows, and roll aside when somebody comes near or the Turn of the Tide passes. Floor at 12.08.
import * as T from 'three'
import {ctx,V} from '../model.mjs'
import {solid,lit,mix,PI,tau,sin,cos} from './kit.mjs'
import {builder} from './attic-lean.mjs'
import {hash,lerp,ramp} from './hub.mjs'
import {every} from './clock.mjs'
import {since} from './turn.mjs'
import {put} from './attic-trail.mjs'
import {LANDS} from './lands.mjs'
const F=12.08,X=-25.5,Z=38.75,WIDE=1.2,H=2.95,MID=1.42,REST=.17,OPEN=1.24
const ROCK=['#2c1d45','#4a3168','#6d4a8a','#94689f','#bf8fae','#ecc3b4'],AME=['#4a2392','#8f55e6','#c79bff','#f3e3ff'],ROSE=['#8a2472','#ff6fb4','#ffc0dc','#fff2f6'],SEA=['#0f5a74','#39cfd2','#a5f5ec','#effffb'],PAL=[AME,ROSE,AME,SEA]
const BANDS=[[1,.93,'#3a2456'],[.93,.86,'#f7e6cf'],[.86,.8,'#4fc6c8'],[.8,.75,'#fff4e4'],[.75,.68,'#e58ac0']]        // from the crust inward
const hex=c=>'#'+c.getHexString()
// One facet that looks towards `out`, whichever way its corners were listed. Plan metres.
const u=new T.Vector3(),v=new T.Vector3()
const facet=(b,p,q,r,out,c,glow=false)=>{u.set(q[0]-p[0],q[1]-p[1],p[2]-q[2]);v.set(r[0]-p[0],r[1]-p[1],p[2]-r[2]);const n=u.cross(v);n.x*out[0]+n.y*out[1]-n.z*out[2]<0?b.tri(p,r,q,{c,glow}):b.tri(p,q,r,{c,glow})}
// A pointed crystal: root, direction, length, half width. The point is pale, the root deep.
export function crystal(b,p,d,len,w,k,glow=false,n=5){
 const l=Math.hypot(...d);d=d.map(q=>q/l);const a=Math.abs(d[1])<.8?[-d[2],0,d[0]]:[1,0,0],m=Math.hypot(...a),A=a.map(q=>q/m),B=[d[1]*A[2]-d[2]*A[1],d[2]*A[0]-d[0]*A[2],d[0]*A[1]-d[1]*A[0]],at=(t,x,y)=>p.map((q,i)=>q+d[i]*len*t+A[i]*x+B[i]*y),P=PAL[Math.floor(hash(k,5)*4)]
 const ring=(t,r)=>Array.from({length:n},(_,i)=>{const q=tau*i/n+k;return at(t,r*cos(q),r*sin(q))}),lo=ring(-.05,w*.8),hi=ring(.58+.2*hash(k,1),w),tip=at(1,0,0)
 for(let i=0;i<n;i++){const j=(i+1)%n,q=tau*(i+.5)/n+k,out=[0,1,2].map(e=>A[e]*cos(q)+B[e]*sin(q)),t=.12+.34*hash(i,k)
  facet(b,lo[i],lo[j],hi[j],out,hex(ramp(P,t)),glow);facet(b,lo[i],hi[j],hi[i],out,hex(ramp(P,t)),glow);facet(b,hi[i],hi[j],tip,out,hex(ramp(P,t+.42)),glow)}
}
// Half of the stone. s is -1 for the south half and 1 for the north half; the seam lies at z = 0, the crust bulges to the east.
function half(s){
 const b=builder(),A=1.42,B=1.56,R=[0,.3,.55,.76,.91,1],N=10
 const P=(q,i)=>{const t=PI*(i/N-.5),r=R[q],k=(q===5?0:.09)*(hash(i*7+(i%N?1:0),q+3)-.5),wob=1+.05*(hash(i,41)-.5);return [.06+.56*Math.sqrt(1-r*r)+k,Math.max(.03,MID+B*r*sin(t)*wob),s*A*r*cos(t)*(i%N?wob:1)]}
 for(let q=0;q<5;q++)for(let i=0;i<N;i++){const a=P(q,i),c=P(q,i+1),d=P(q+1,i+1),e=P(q+1,i),out=[.8,(a[1]+d[1])/2-MID,(a[2]+d[2])/2]
  const ink=(p,k)=>{const y=(p[1]+.35*p[2]*s)/.34;return hex(ramp(ROCK,.2+.42*(Math.floor(y)%2?.35:.75)+.24*hash(i*3+q,k)))}
  facet(b,a,c,d,out,ink(c,1));if(q)facet(b,a,d,e,out,ink(d,2))}
 // crust edge back to the flat side
 for(let i=0;i<N;i++){const a=P(5,i),c=P(5,i+1),back=p=>[-.1,p[1],p[2]];facet(b,a,c,back(c),[0,(a[1]+c[1])/2-MID,(a[2]+c[2])/2],ROCK[1]);facet(b,a,back(c),back(a),[0,(a[1]+c[1])/2-MID,(a[2]+c[2])/2],ROCK[1])}
 // the cut: bands of agate round a hollow full of crystal
 const edge=[];for(let q=5;q>=0;q--)edge.push(P(q,0));for(let q=1;q<6;q++)edge.push(P(q,N))
 const cut=(k,p)=>[-.1+(p[0]+.1)*k,MID+(p[1]-MID)*k,0]
 for(const [k0,k1,c] of BANDS)for(let i=0;i<edge.length-1;i++){const w=j=>(hash(j,17)-.5)*.03,a=cut(k0-w(i)*(k0<1),edge[i]),d=cut(k0-w(i+1)*(k0<1),edge[i+1]);facet(b,a,d,cut(k1-w(i+1),edge[i+1]),[0,0,-s],c);facet(b,a,cut(k1-w(i+1),edge[i+1]),cut(k1-w(i),edge[i]),[0,0,-s],c)}
 for(let i=0;i<edge.length-1;i++)facet(b,cut(.68,edge[i]),cut(.68,edge[i+1]),[.1,MID,s*.14],[0,0,-s],'#5a1f86')
 for(let i=0;i<13;i++){const y=lerp(.62,2.24,i/12),x=.04+.2*hash(i,s+8);crystal(b,[x,y,s*.09],[.4*(hash(i,3)-.5),.5*(hash(i,4)-.5),-s],.13+.09*hash(i,6),.045+.03*hash(i,7),i+s*3,i%4===1,4)}
 // the back, seen from inside the room: the same bands and a bed of points
 const rim=Array.from({length:N+1},(_,i)=>P(5,i)),bk=(k,p)=>[-.1,MID+(p[1]-MID)*k,p[2]*k]
 for(const [k0,k1,c] of [[1,.95,'#3a2456'],[.95,.9,'#f7e6cf'],[.9,.86,'#4fc6c8'],[.86,0,'#4a2392']])for(let i=0;i<N;i++){facet(b,bk(k0,rim[i]),bk(k0,rim[i+1]),bk(k1,rim[i+1]),[-1,0,0],c);if(k1)facet(b,bk(k0,rim[i]),bk(k1,rim[i+1]),bk(k1,rim[i]),[-1,0,0],c)}
 for(let i=0;i<26;i++){const t=PI*(hash(i,11)-.5)*.94,r=.8*Math.sqrt(hash(i,12)),y=MID+B*r*sin(t);crystal(b,[-.09,y,s*A*r*cos(t)],[-1,.5*sin(t),s*.5*cos(t)],.16+.26*hash(i,13),.06+.06*hash(i,14),i*3+s,i%9===4,4)}
 // a few points have pushed through the crust
 for(const [y,z,l] of [[2.3,.62,.42],[2.12,.78,.3],[2.42,.42,.3],[.55,.8,.34],[.42,.98,.42],[.4,.6,.24]])crystal(b,[.32*Math.sqrt(1-Math.min(.95,(z/A)**2)),y,s*z],[1,(y-MID)*.7,s*z*.6],l,.07+l*.12,y*9+z,false,5)
 // two hangers and their wheels on the rail above
 const M=LANDS.cloud.metal;for(const z of [.3,.95]){b.bar([[.06,2.6,s*z],[.06,3.13,s*z]],.028,{c:M[0],n:5,seg:1});b.cyl(.085,.05,.06,3.19,s*z,{c:M[1]??M[0],n:10,rz:PI/2})}
 return b
}
export function geodeDoor(){
 const M=LANDS.cloud.metal,b=builder(),xw=-25.6
 // the rail, its end stops, and the worn groove the stone has left in the floor
 b.bar([[X+.06,F+3.1,Z-2.75],[X+.06,F+3.1,Z+2.75]],.04,{c:M[0],n:6,seg:1});for(const z of [-2.75,-1.6,1.6,2.75]){b.bar([[X+.06,F+3.1,Z+z],[xw-.02,F+3.1,Z+z]],.03,{c:M[0],n:5,seg:1});b.ball(.07,X+.06,F+3.1,Z+z,{c:M[1]??M[0],detail:0})}
 b.box(.05,.012,5.4,X+.1,F+.012,Z,{c:M[0]});b.box(.05,.012,5.4,X-.02,F+.012,Z,{c:M[0]})
 // the way through: a lined opening with crystal grown round its inner edge
 for(const s of [-1,1])b.box(.56,H+.05,.08,-25.85,F+(H+.05)/2,Z+s*(WIDE+.09),{c:'#4a2392'})
 b.box(.52,5.4-H,2*WIDE+.4,-25.85,F+H+(5.4-H)/2,Z,{c:LANDS.cloud.wall[1]})
 for(let i=0;i<17;i++){const t=(i+.5)/17,z=lerp(-1.22,1.22,t),q=Math.abs(2*t-1);crystal(b,[-25.85+.3*(hash(i,1)-.5),F+H+.04,Z+z],[.3*(hash(i,2)-.5),-1,.4*(hash(i,3)-.5)],.12+.2*q+.1*hash(i,4),.05+.03*hash(i,5),i*5+1,i%3===1,4)}
 for(const s of [-1,1])for(let i=0;i<9;i++){const y=[.05,.3,.12,1.75,2.1,2.35,2.6,2.75,.5][i];crystal(b,[-25.98+.28*hash(i,s+2),F+y,Z+s*(WIDE+.06)],[.2*(hash(i,6)-.5),y<1?1.2:-.8,-s*.9],.1+.1*hash(i,7),.045,i*7+s,i%4===3,4)}
 // two crowns of crystal hold the name, one on the ring street and one in the room
 for(const [x,d] of [[xw+.02,1],[-26.12,-1]])for(let i=0;i<19;i++){const t=PI*i/18,k=i%2,e=.62+.42*k+.2*hash(i,d+9);crystal(b,[x,F+4.22+.3*sin(t),Z+1.36*cos(t)],[.3*d*(k?1:.4),.35+sin(t),1.15*cos(t)],e,.1+.05*k,i*11+d,false,5)}
 put(b,'choir door')
 const halves=[-1,1].map(s=>{const g=half(s).done(false),G=new T.Group();G.name='choir stone';G.userData.moving=true;for(const [k,m] of [['solid',solid],['glow',lit]])if(g[k])G.add(new T.Mesh(g[k],m));G.position.copy(V(X,F,Z));ctx.group('trail2').add(G);return [G,s]})
 let gap=REST
 const show=()=>{for(const [G,s] of halves){G.position.z=-(Z+s*gap);G.position.y=F+.012*sin(gap*17)*(gap>REST+.01&&gap<OPEN-.01)}}
 show()
 every((t,dt,view)=>{const c=view?.cam?.position,near=c&&Math.abs(c.y-F-1.5)<2.6&&Math.hypot(c.x-X,-c.z-Z)<4.4,s=since(X,Z),want=near||s>=0&&s<13?OPEN:REST
  if(want===gap)return;const step=(OPEN-REST)*(dt>0&&dt<.5?dt/1.5:1);gap=want>gap?Math.min(want,gap+step):Math.max(want,gap-step);show()})
}
