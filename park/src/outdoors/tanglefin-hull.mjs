// The Tanglefin hull and everything bolted to it: strakes, ports, flippers, paddle wheel, bridge, deckhand, eyes and the lookout.
import {K,HE,sheet,faceQ,surf,ramp,top,q_,enamel} from './tanglefin-kit.mjs'
import {sin,cos} from '../core/scene-context.mjs'
import * as T from 'three'
import {tanglefinBand} from './painted-finishes.mjs'
import {tau} from '../core/math.mjs'

// Sweep a rolled hoop over the two intersecting lobes. The tapered sidewalls
// follow the actual hull at each station, including the join below the bow.
export function harness(P,x,width,brass){
 const profile=[[-.62,-.08,K.keel],[-.58,.12,K.brassD],[-.42,.25,K.brass],[.4,.26,'#ffd663'],[.58,.12,K.brassD],[.62,-.08,K.keel]]
 const edge=(x,a,d)=>{
   let r=0
   for(const {c,r:[rx,ry,rz]} of HE){
     const f=(x-c[0])/rx,A=(sin(a)/ry)**2+(cos(a)/rz)**2,B=sin(a)*c[1]/ry**2
     const D=B*B+A*(1-f*f-(c[1]/ry)**2)
     if(D>0)r=Math.max(r,(B+Math.sqrt(D))/A)
   }
   return [x,(r+d)*sin(a),(r+d)*cos(a)]
 }
 sheet(P,28,5,(u,v,j)=>{
   const [dx,d,c]=profile[j]
   return [edge(x+dx*width,tau*u,d),brass?c:j===2||j===3?'#42b09c':'#10424a']
 },true)
 if(brass)for(let i=0;i<16;i++){
   const a=(i+.25)*tau/16,q=faceQ([0,sin(a),cos(a)])
   P.put('post',edge(x,a,.25),[.36,.15,.36],'#9e4b1c',q)
   P.put('post',edge(x,a,.37),[.26,.17,.26],'#ffd764',q)
 }else for(let i=0;i<12;i++){
   const a=(i+.5)*tau/12,q=faceQ([0,sin(a),cos(a)])
   P.put('post',edge(x,a,.24),[.22,.12,.22],'#16545a',q)
   P.put('post',edge(x,a,.32),[.15,.11,.15],K.tealB,q)
 }
}
// Longitudinal riveted brass chine strakes linking the main hoops along both hull flanks.
export function strakes(P){
 for(const side of [-1,1]){
   const prof=[[-.24,-.04,K.keel],[-.16,.11,K.brassD],[0,.19,K.brassL],[.16,.11,K.brassD],[.24,-.04,K.keel]]
   const pts=[]
   for(let i=0;i<=20;i++){
     const u=i/20,x=-11.2+u*19.2,y=-1.28+.18*sin(u*Math.PI)-.32*u
     const s=surf(x,y,side);if(s)pts.push([x,y,s])
   }
   if(pts.length>3){
     sheet(P,pts.length-1,4,(u,v,j)=>{
       const idx=Math.min(pts.length-1,Math.round(u*(pts.length-1))),[x,y,s]=pts[idx],[dy,d,c]=prof[j]
       return [[x+s.n[0]*d,y+dy+s.n[1]*d,s.z+s.n[2]*d],c]
     })
     for(const idx of [2,6,10,14,18]){
       const [x,y,s]=pts[Math.min(pts.length-1,idx)],q=faceQ(s.n)
       P.put('post',[x+s.n[0]*.2,y+s.n[1]*.2,s.z+s.n[2]*.2],[.22,.12,.22],K.brassD,q)
       P.put('post',[x+s.n[0]*.28,y+s.n[1]*.28,s.z+s.n[2]*.28],[.15,.1,.15],K.brassL,q)
     }
   }
 }
}
export function port(P,x,y,side,r,core=true){
 const s=surf(x,y,side);if(!s)return
 const at=d=>[x+s.n[0]*d,y+s.n[1]*d,s.z+s.n[2]*d]
 const n=core?[s.n[0]-.24,s.n[1]*.55,s.n[2]]:s.n,nq=faceQ(n)
 const disk=(d,k,w,col,lit=false)=>P.put('post',at(d),[k*r,w,k*r],col,nq,lit)
 if(!core){
   disk(.06,1.38,.28,'#162a3a');disk(.14,1.22,.28,K.brassD)
   disk(.26,.82,.14,'#ffbe3b',true);disk(.31,.46,.08,'#fff0a0',true)
   return
 }
 disk(.13,1.26,.94,'#162a3a')
 disk(.54,1.20,.56,'#ad5923');disk(.76,1.10,.34,K.brass)
 disk(.915,.88,.13,'#9e4b1a');disk(.98,.79,.09,'#ffb525',true)
 disk(1.03,.58,.06,'#ffec8c',true)
 // Specular glass crescent glint + 8 brass bezel rivets around the porthole rim
 const glint=new T.Vector3(-.22*r,0,side*.24*r).applyQuaternion(nq),g0=at(1.055)
 P.put('round',[g0[0]+glint.x,g0[1]+glint.y,g0[2]-glint.z],[.2*r,.13*r,.13*r],'#fffbe0',nq,true)
 for(let i=0;i<8;i++){
   const a=(i+.5)*tau/8,rv=new T.Vector3(cos(a)*1.08*r,0,sin(a)*1.08*r).applyQuaternion(nq),b0=at(.89)
   P.put('post',[b0[0]+rv.x,b0[1]+rv.y,b0[2]-rv.z],[.11*r,.12*r,.11*r],K.brassL,nq)
 }
 // Sculpted curving brass-and-copper eyebrow visor hood overhanging the glass
 const hoodPts=(t,d,k)=>{
   const ang=t*Math.PI*.52,v=new T.Vector3(sin(ang)*k*r,0,side*cos(ang)*k*r).applyQuaternion(nq),b0=at(d)
   return [b0[0]+v.x,b0[1]+v.y,b0[2]-v.z]
 }
 const hProf=[[.52,1.18,'#153d47'],[.88,1.27,'#9e4d20'],[1.24,1.25,K.brass],[1.32,1.12,K.brassL],[1.16,1.02,'#7c391b'],[.82,1.04,'#2b1e2c']]
 sheet(P,10,5,(u,v,j)=>{
   const t=u*2-1,arch=1-.18*t*t,[d,k,c]=hProf[j]
   return [hoodPts(t,.52+(d-.52)*arch,k),c]
 })
 for(const k of [-1,1])P.put('round',hoodPts(k*.86,.94,1.16),[.14*r,.14*r,.14*r],K.iron)
}
export function flipper(P,side,droop){
 const tip=(u,v)=>{
   const bend=sin(v*Math.PI),w=(5.6+2.2*bend)*(1-v**2.3)+.25
   return [-2.3-3*v+u*w,-2.24+droop*v*6+.63*bend+.34*(1-u*u)*(1-v)+(droop<0?3.3*v*v:0),side*(4.05+10.8*v)]
 }
 const underside=ramp('#1a6a55','#5fd68a'),top=ramp('#146052','#7ae89a')
 for(const k of [-1,1])sheet(P,12,10,(t,v)=>{
   const u=t*2-1,p=tip(u,v)
   p[1]+=k*.22*(1-u*u)*(1-v)
   return [p,(k<0?underside:top)(Math.max(0,1-Math.abs(u)**4-v**6))]
 })
 for(let i=-4;i<=4;i++){
   const ptsB=Array.from({length:7},(_,j)=>{
     const p=tip(i/4,j/6)
     p[1]-=.2*(1-(i/4)**2)*(1-j/6)
     return p
   })
   P.tube(ptsB,s=>(Math.abs(i)===4?.24:.13)*(1-.78*s),Math.abs(i)===4?ramp('#ab5336','#ffd76d'):ramp('#135043','#2f9d68'),{seg:5,step:1.15})
   if(i%2===0){
     const ptsT=Array.from({length:7},(_,j)=>{
       const p=tip(i/4,j/6)
       p[1]+=.21*(1-(i/4)**2)*(1-j/6)
       return p
     })
     P.tube(ptsT,s=>(Math.abs(i)===4?.16:.11)*(1-.75*s),Math.abs(i)===4?ramp('#b96034','#ffe680'):ramp('#137678','#9df7c6'),{seg:5,step:1.25})
   }
 }
 // Narrow painted rim round the whole fin, leading edge to tip to trailing edge.
 const rim=Array.from({length:25},(_,j)=>{const t=j/12-1;return tip(t<0?-1:1,1-Math.abs(t))})
 P.tube(rim,()=>.38,()=>new T.Color('#fff3c4'),{seg:6,step:.7})
 P.rims.push(rim)
 // Armored brass-trimmed shoulder cuff where the flipper sockets into the hull
 const sh=[-2.3,-2.24,side*4.15],sq=q_(side*Math.PI/2,0,0)
 P.put('post',sh,[2.2,.9,1.25],K.hullD,sq)
 P.put('band',[-2.3,-2.24,side*4.42],[1.95,1.12,24],K.brass,[0,0,0])
 for(const dx of [-1.4,0,1.4])P.put('round',[-2.3+dx,-1.72,side*4.36],[.18,.18,.18],K.brassL)
}
// The paddle shaft sits diagonally across the stern so both the slipway
// and the apron see through its spokes. All dimensions refer to that shaft.
export function paddle(P){
 const a=-.85,R=3.56,Ri=1.92,angle=q_(0,a,0)
 const loc=(x,y,z)=>[-11.7+x*cos(a)-z*sin(a),8.25+y,1.85+x*sin(a)+z*cos(a)]
 const spoke=(t,r,z)=>loc(cos(t)*r,sin(t)*r,z)
 const axle=angle.clone().multiply(q_(Math.PI/2))
 for(const side of [-1,1]){
   const z=side*1.18
   sheet(P,32,4,(u,v,j)=>{
     const [r,d,c]=[[R-.29,-.13,'#9d3f23'],[R,-.13,'#ed8022'],[R+.07,.1,'#ffb325'],[R-.26,.14,'#ff7922'],[R-.29,-.13,'#a23d1d']][j]
     return [spoke(tau*u,r,z+side*d),c]
   },true)
   // Inner concentric brass stiffening ring linking the 10 spokes
   sheet(P,24,3,(u,v,j)=>{
     const [r,d,c]=[[Ri-.14,-.09,K.brassD],[Ri+.08,-.06,K.brass],[Ri+.08,.09,K.brassL],[Ri-.14,.09,K.brassD]][j]
     return [spoke(tau*u,r,z+side*d),c]
   },true)
   for(let i=0;i<10;i++){
     const t=(i+.15)*tau/10
     P.beam(spoke(t-.27,.7,z),spoke(t,3.4,z),.125,'#f9972b')
     P.put('round',spoke(t,R-.12,z+side*.16),[.18,.18,.18],K.brassL)
     P.put('round',spoke(t-.14,Ri,z+side*.12),[.14,.14,.14],K.brassL)
     if(side<0){
       const q=angle.clone().multiply(q_(0,0,t-.32))
       P.put('box',spoke(t,2.85,0),[1.25,.25,2.26],'#126563',q)
       P.put('box',spoke(t+.04,2.45,0),[.22,.32,2.22],'#103744',q)
       P.put('box',spoke(t-.055,3.34,0),[.32,.38,2.32],'#52d8b8',q)
       for(const s2 of [-1,1])P.put('box',spoke(t-.02,3.04,s2*1.04),[.42,.36,.18],K.brass,q)
     }
   }
   for(const d of [-1,1]){
     const foot=loc(d*1.95,0,side*1.7)
     foot[0]=Math.max(-12.3,foot[0])
     foot[2]=Math.min(foot[2],surf(foot[0],.4).z*.81)
     foot[1]=top(foot[0],foot[2])-.1
     P.beam(loc(0,0,side*1.68),foot,.29,K.iron)
     P.put('post',foot,[.49,.55,.49],K.brassD)
     P.put('post',[foot[0],foot[1]+.24,foot[2]],[.34,.14,.34],K.brass)
   }
   // Horizontal A-frame cross-tie brace
   P.beam(loc(-1.05,-1.65,side*1.68),loc(1.05,-1.65,side*1.68),.14,K.brassD)
   P.put('post',loc(0,0,1.45*side),[.9,.65,.9],K.brassD,axle)
   P.put('post',loc(0,0,1.81*side),[.72,.21,.72],K.brass,axle)
   P.put('post',loc(0,0,2*side),[.28,.38,.28],K.iron,axle)
   for(let i=0;i<4;i++){
     const b=i*Math.PI/2+.4
     P.put('round',spoke(b,.52,1.92*side),[.11,.11,.11],K.brassL)
   }
 }
 P.put('post',loc(0,0,0),[.51,3.35,.51],K.brass,axle)
}
export function bridge(P,X,y){
 // Two rails around the bridge, with a ladder down the port side and brass cleats.
 for(let i=0;i<14;i++){
   const t=i/14*tau,at=(a,h)=>[X+3.62*cos(a),y+h,3.62*sin(a)]
   P.beam(at(t,0),at(t,1.02),.07,K.brassD)
   for(const h of [.4,1])P.beam(at(t,h),at(t+tau/14,h),.065,K.brass)
   if(i%3===0)P.put('round',at(t,1.08),[.11,.11,.11],K.brassL)
 }
 for(const dx of [-.36,.36])P.beam([X+dx,y-3.2,-3.65],[X+dx,y+1,-3.65],.085,K.brass)
 for(let i=0;i<9;i++)P.beam([X-.36,y-3+i*.43,-3.65],[X+.36,y-3+i*.43,-3.65],.073,K.brass)
 // Brass binnacle & miniature ship's helm on the forward-starboard gallery
 P.put('post',[X+2.35,y+.45,-2.25],[.22,.85,.22],K.brassD)
 P.put('round',[X+2.35,y+.95,-2.25],[.24,.24,.24],K.brass)
 P.put('round',[X+2.35,y+.98,-2.25],[.14,.14,.14],K.amber,0,true)
 // Small pennant mast on the far wing with golden finial and swallowtail pennant
 const x=-6.25,z=2.1
 P.put('post',[x,4.4,z],[.28,.7,.28],K.brassD)
 P.beam([x,4,z],[x,14.2,z],.09,K.iron)
 P.beam([x,13.6,z],[x-.25,7.2,z+.2],.03,K.brass)
 P.put('round',[x,14.27,z],[.22,.24,.22],K.brassL,0,true)
 sheet(P,6,1,(u,v)=>{
   const tail=1-.78*u,sway=.28*sin(u*tau)
   return [[x-2.85*u,13.45+(v-.5)*1.72*tail,z+2.45*u+sway],v?'#ff9878':'#ef2852']
 })
 // Tiny companion crewmate peeking over the starboard bridge rail facing the apron
 deckhand(P,X-1.65,y+.05,-2.68)
}
export function deckhand(P,bx,by,bz){
 const at=(u,h,d=0)=>[bx+u,by+h,bz+d]
 // Teal mini-hatchling deckhand in a golden safety vest waving down from the gallery
 P.beam(at(-.18,.08,0),at(-.16,.55,0),.1,'#33265c')
 P.beam(at(.18,.08,0),at(.16,.55,0),.1,'#33265c')
 P.put('flute',at(0,.82,0),[.34,.62,.28],'#ffb424')
 P.put('post',at(0,.66,0),[.33,.09,.28],'#fff7be')
 P.put('round',at(0,1.38,0),[.40,.36,.36],'#44dec9')
 // Swept dorsal finlets on back of head
 for(let k=0;k<3;k++)P.put('round',at(.28+.08*k,1.42+.11*k,.14),[.22,.09,.1],k%2?'#44dec9':'#1b7e8e',[0,0,-.3])
 // Expressive twin eyes facing camera (-x, -z) with bright catchlights
 for(const dz of [-.14,.14]){
   P.put('round',at(-.28,1.42,-.18+dz),[.11,.13,.09],'#231b3a')
   P.put('round',at(-.35,1.46,-.21+dz),[.045,.045,.035],'#fffce0',0,true)
 }
 // Little striped nautical cap
 P.put('post',at(.02,1.72,0),[.28,.16,.28],'#ef3057')
 P.put('post',at(-.06,1.65,-.06),[.33,.06,.33],K.brass)
 // One hand gripping rail, one arm raised waving
 P.beam(at(.22,.98,-.1),at(.36,.92,-.42),.085,'#1b7e8e')
 P.put('round',at(.36,.92,-.44),[.11,.11,.11],'#44dec9')
 P.beam(at(-.22,1.02,-.06),at(-.58,1.52,-.24),.085,'#1b7e8e')
 P.put('round',at(-.62,1.58,-.26),[.12,.13,.11],'#44dec9')
}
export function eye(P,c,r,look,iris=K.orange,rim=null){
 const l=Math.hypot(...look),d=look.map(v=>v/l)
 if(rim){
   P.put('round',c.map((v,i)=>v-d[i]*r*.18),[r*1.16,r*1.16,r*1.16],rim[0])
   P.put('round',c.map((v,i)=>v+d[i]*r*.05),[r*1.08,r*1.08,r*1.08],rim[1],0,!!rim[2])
 }
 P.put('round',c,[r,r,r],K.cream)
 P.put('round',c.map((v,i)=>v+d[i]*r*.55),[r*.62,r*.62,r*.62],iris)
 P.put('round',c.map((v,i)=>v+d[i]*r*.92),[r*.32,r*.32,r*.32],K.dark)
 P.put('round',[c[0]+d[0]*r*.98,c[1]+d[1]*r*.98+r*.24,c[2]+d[2]*r*.98],[r*.15,r*.15,r*.15],'#fffee8',0,true)
}
export function hull(P,o={}){
 const {finDroop=-.3,steam=true,look=[1,-.4,.2]}=o
 // Enamel gradients stay attached to these same hull profiles in all three poses.
 for(const [i,{c,r}] of HE.entries())enamel(P,c,r,'#165256',i?'#1d8a78':'#1a9472',i?'#55c8ac':'#74e0a6')
 enamel(P,[-2.5,-2.9,0],[9,2.8,5.3],'#17414c','#1d6260','#3a9a74')
 P.put('box',[-1,-5,0],[17,.5,1.6],K.keel)
 P.put('box',[1,-5.29,0],[12,.33,1.32],'#223047')
 for(const x of [-8.5,-5.5,-2.5,.5,3.5,6.2]){
   P.put('box',[x,-5.06,0],[.55,.46,1.76],K.brassD)
   P.put('box',[x,-5.24,0],[.36,.2,1.5],K.brass)
 }
 enamel(P,[-13.05,.2,0],[2.74,2.42,2.5],'#173641','#206c61','#60c59c',16)
 for(const x of [-11.6,-7.53,-2.86,1.83,6.35])harness(P,x,x===-11.6?1.05:.73,true)
 for(const x of [-9.55,8.72])harness(P,x,.58,false)
 strakes(P)
 // Expressive forward dorsal spine crests between chimneys and windshield brow
 for(let i=0;i<4;i++){
   const fx=3.15+i*.78,fy=top(fx,0)-.08,h=1.18-.18*i
   P.put('post',[fx,fy+.06,0],[.24,.22,.28],K.brassD)
   P.put('tri',[fx-.08,fy+.12,0],[.72,h,.18],i%2?K.tealB:K.hullL,[0,0,.35])
   P.put('tri',[fx+.06,fy+.14,0],[.46,h*.78,.24],K.hullD,[0,0,.35])
 }
 // Ornate paired lateral tail-finlets fanning off the stern knuckle (well above Pose 2 waterline)
 for(const side of [-1,1]){
   const tf=(u,v)=>{
     const w=(1.45+.35*sin(v*Math.PI))*(1-v**2.1)
     return [-12.6-2.55*v+u*w,-.28+.48*v+.16*sin(v*Math.PI),side*(2.15+2.55*v)]
   }
   const tCol=ramp('#115457','#89f2be')
   for(const k of [-1,1])sheet(P,6,5,(t,v)=>{
     const u=t*2-1,p=tf(u,v);p[1]+=k*.09*(1-u*u)*(1-v)
     return [p,tCol(Math.max(0,1-Math.abs(u)**3-v**4))]
   })
   for(const r of [-1,0,1])P.tube(Array.from({length:5},(_,j)=>tf(r*.75,j/4)),s=>.09*(1-.7*s),ramp('#123242','#48c5a0'),{seg:5,step:.9})
 }
 // bow collar: a wide flared throat tipped down, ringed with bands and lipped in pink
 const A=[cos(.3),-sin(.3),0],M=[12,-1.6,0],cq=q_(0,0,Math.PI/2-.3),R0=3.6
 const at=t=>[M[0]-A[0]*t,M[1]-A[1]*t,0]
 P.put('flute',at(2.5),[R0,5,R0],K.hullD,cq)
 const ringQ=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,0,1),new T.Vector3(A[0],A[1],0))
 for(const [i,t] of [.5,1.7,2.9,4.1].entries()){
   const r=R0-t/5*R0*.38
   P.put('band',at(t),[r*1.04,r*1.04,i%2?30:18],i%2?K.hullL:K.brass,ringQ)
 }
 P.put('post',at(.25),[R0*.92,.5,R0*.92],K.maw,faceQ(A))
 P.put('band',M,[R0*1.01,R0*1.01,34],K.pink,ringQ)
 // windshield visor, brow and amber panes
 P.put('box',[7.0,3.2,0],[2.6,1.4,5.6],K.hullD,[0,0,-.42])
 P.put('box',[6.8,3.95,0],[2.9,.28,5.9],K.brassD,[0,0,-.42])
 P.put('box',[6.9,4.08,0],[2.6,.12,5.7],K.brass,[0,0,-.42])
 for(let i=-2;i<=2;i++)P.put('box',[8.15,3.0,i*1.05],[.3,.9,.82],K.amber,[0,0,-.42],true)
 // flank windows: three big rounds on a diagonal, two rows of portholes
 for(const side of [-1,1]){
   port(P,-5,1.6,side,1.45);port(P,-.6,.9,side,1.7);port(P,4,.3,side,1.45)
   for(let x=-11;x<=8;x+=2.2)port(P,x,-2,side,.42,false)
   for(let x=-10;x<=7;x+=2.5)if(Math.abs(x+.6)>3)port(P,x,3.3,side,.34,false)
 }
 // Cantilevered saddles sit just above the brows and grip each melon
 // with a broad leather cinch & brass buckle. The undersides fall into plum shadow.
 for(const side of [-1,1]){
   for(const [x,y,r] of [[-8.15,3.61,2.02],[-3.48,4.52,2.1],[1.12,4.25,1.83],[5.32,3.22,1.54]]){
     const z=side*(surf(x,y-1.1)?.z||3.32)
     P.put('round',[x,y-.58*r,z],[1.02*r,.37*r,.76*r],'#4a2c33')
     P.put('box',[x,y-.74*r,z],[.42*r,.24*r,1.1*r],K.brassD)
     enamel(P,[x,y,z],[1.18*r,.89*r,.88*r],'#8a364d','#ff9175','#ffe9b8',16)
     sheet(P,16,3,(u,v,j)=>{
       const [dx,k,c]=[[-.26,.87,'#804022'],[-.23,.915,'#f3a044'],[.22,.915,'#da7b2e'],[.26,.87,'#643022']][j]
       return [[x+dx*r,y+k*r*sin(tau*u),z+k*r*cos(tau*u)],c]
     },true)
     // Brass cinch buckle and twin clasp pins on the outer upper saddle
     P.put('box',[x,y+.82*r,z+side*.42*r],[.62*r,.2*r,.46*r],K.brass,[side*.45,0,0])
     P.put('box',[x,y+.85*r,z+side*.44*r],[.34*r,.16*r,.24*r],'#5e2f1e',[side*.45,0,0])
   }
   flipper(P,side,finDroop)
 }
 // belly cargo hatch, framed brass coaming, protective grate and work lamp
 P.put('box',[1.5,-4.6,0],[5.2,.35,3.2],K.keel)
 P.put('box',[1.5,-4.78,0],[4.4,.18,2.55],K.brassD)
 P.put('box',[1.5,-4.82,0],[3.6,.2,2],K.amber,0,true)
 for(const dx of [-1.1,0,1.1])P.put('box',[1.5+dx,-4.93,0],[.14,.09,2.15],K.iron)
 // spired cabin: plinth, three drums, cornices, mullioned windows, ribbed dome and rotating lantern
 const X=-2.2,Y=top(X)-.2,tiers=[[4.1,.7,K.hullD],[3.3,2.5,K.hull],[3.75,.34,K.brass],[2.5,2.1,K.hull],[2.95,.3,K.brass],[1.7,1.5,K.hullL]]
 let y=Y
 const lv=[]
 for(const [r,h,c] of tiers){P.put('post',[X,y+h/2,0],[r,h,r],c);lv.push(y);y+=h}
 P.put('band',[X,lv[2]-.06,0],[3.58,3.58,20],K.brassD,[Math.PI/2,0,0])
 P.put('band',[X,lv[4]-.05,0],[2.78,2.78,18],K.brassD,[Math.PI/2,0,0])
 for(let a=0;a<8;a++){
   const t=a/8*tau+.2
   P.put('box',[X+3.24*cos(t),lv[1]+1.28,3.24*sin(t)],[.34,1.55,1.66],K.amber,[0,t,0],true)
   P.put('box',[X+3.38*cos(t),lv[1]+1.28,3.38*sin(t)],[.14,1.62,.14],K.brassD,[0,t,0])
   if(a%2===0){
     P.put('box',[X+2.52*cos(t+.4),lv[3]+1.1,2.52*sin(t+.4)],[.28,1.25,1.28],K.glow,[0,t+.4,0],true)
     P.put('box',[X+2.64*cos(t+.4),lv[3]+1.1,2.64*sin(t+.4)],[.12,1.32,.12],K.brassD,[0,t+.4,0])
   }
 }
 for(let a=0;a<6;a++){
   const t=a/6*tau
   P.put('box',[X+3.95*cos(t),lv[2]+.52,3.95*sin(t)],[.55,.45,.55],K.brass,[0,Math.PI/2+t,0])
   P.put('box',[X+1.69*cos(t+.5),lv[5]+.75,1.69*sin(t+.5)],[.17,1.13,1.06],K.amber,[0,t+.5,0],true)
   P.put('box',[X+1.77*cos(t+.5),lv[5]+.75,1.77*sin(t+.5)],[.1,1.18,.1],K.brassD,[0,t+.5,0])
 }
 P.put('spire',[X,y+1.9,0],[2.4,3.8,2.4],'#de5e23')
 P.put('flute',[X,y+.67,0],[2.52,1.36,2.52],K.orange)
 P.put('band',[X,y+.3,0],[1.95,1.95,26],K.brass,[Math.PI/2,0,0])
 for(let a=0;a<8;a++){
   const t=a/8*tau
   P.beam([X+2.42*cos(t),y+.18,2.42*sin(t)],[X+.26*cos(t),y+3.65,.26*sin(t)],.085,K.brass)
 }
 P.put('spire',[X,y+4.9,0],[.3,2.8,.3],K.brassD)
 // Rotating brass-caged lookout lantern crowning the cabin spire
 P.put('post',[X,y+6.02,0],[.66,.16,.66],K.brassD)
 P.put('post',[X,y+6.12,0],[.54,.12,.54],K.brassL)
 P.put('round',[X,y+6.52,0],[.46,.48,.46],K.amber,0,true)
 P.put('round',[X,y+6.52,0],[.28,.3,.28],'#fff6c2',0,true)
 P.put('box',[X+.32,y+6.52,.18],[.24,.56,.58],K.brassD,[0,.45,0])
 for(let a=0;a<4;a++){
   const t=a*Math.PI/2+.4
   P.beam([X+.46*cos(t),y+6.14,.46*sin(t)],[X+.42*cos(t),y+6.9,.42*sin(t)],.055,K.brass)
 }
 P.put('spire',[X,y+7.18,0],[.52,.58,.52],K.orange)
 P.put('round',[X,y+7.5,0],[.14,.14,.14],K.brassL,0,true)
 // chimneys with double brass collars, flared cowls and faceted low-poly steam puffs
 for(const [x,z,h] of [[1.72,1.52,5.9],[2.48,.11,5.56],[1.98,-1.52,6.56]]){
   const b=top(x,z)-.3
   P.put('post',[x,b+h/2,z],[.42,h,.42],K.iron,[0,0,.1])
   P.put('flute',[x-.2,b+h+.1,z],[.72,.7,.72],K.iron,[Math.PI,0,.1])
   P.put('post',[x-.22,b+h+.4,z],[.46,.08,.46],K.dark,[0,0,.1])
   P.put('band',[x-.1,b+h*.55,z],[.46,.46,10],K.brass,[Math.PI/2,0,.1])
   P.put('band',[x-.18,b+h-.12,z],[.54,.54,10],K.brassL,[Math.PI/2,0,.1])
   if(steam)for(let i=0;i<4;i++){
     const px=x+.52+i*1.32,py=b+h+1.34+i*1.04,pz=z-.82*i,sc=.66+i*.34
     P.put('stone',[px,py,pz],[sc,sc*.95,sc*.92],i===0?'#d6c2e6':i===1?'#efe6f4':'#fffcfe',[i*.7,i*.5,i*.3])
     if(i>0)P.put('round',[px+.32,py+.26,pz-.18],[sc*.55,sc*.52,sc*.54],'#ffffff')
   }
 }
 // eye stalks (merged tubes) with brass root sockets and articulated rings
 const orange=ramp(K.orangeD,K.orange)
 for(const [root,mid,end,r,iris] of [
   [[9.8,2.6,1.9],[[11.2,5.1,2.5],[13.4,6.6,3.6],[14.8,6.5,4.8],[15.3,5.1,5.2]],[15.3,4.3,5.3],1.15,K.orange],
   [[1.2,3.9,-2.8],[[1.4,6.4,-3.6],[2.1,8.6,-4.2],[2.9,9.7,-3.6]],[3.1,10.0,-3.5],.9,K.pink2],
   [[-4.3,3,3.8],[[-4.6,5.2,4.9],[-3.9,7.2,5.4]],[-3.8,7.6,5.4],.62,K.orange]
 ]){
   P.put('post',root,[.48,.42,.48],K.brassD)
   P.put('round',[root[0],root[1]+.2,root[2]],[.38,.28,.38],K.brass)
   const pts=[root,...mid]
   P.tube(pts,s=>(.32-.04*(1.15-r))-.1*s,orange)
   for(const p of mid.slice(0,2))P.put('round',p,[.34,.26,.34],K.copper)
   eye(P,end,r,look,iris,[K.orangeD,K.brass,false])
 }
 // A staggered pair of amber lens stalks. Their lit domes point astern with brass bezel cups.
 for(const [i,y] of [1.62,4.48].entries()){
   const x=-19.5-i*.5,z=5.45+i*1.97,root=[-10,1.05,2.45-i*3.2]
   const pts=[root,[-12.1,1.21+i*.7,3.13],[-15.73,y-.2,z-.8],[x+1,y+.32,z],[x,y,z]]
   P.put('post',root,[.65,.55,.65],K.brassD,[0,0,Math.PI/2])
   P.tube(pts,s=>.46-.18*s,ramp('#813431','#ff872a'))
   for(const [k,cp] of pts.slice(1,4).entries())P.put('round',cp,[.42-.05*k,.44-.05*k,.44-.05*k],k%2?K.brass:K.copper)
   P.put('round',[x+.26,y,z+.08],[1.06,1.04,1.04],K.brassD)
   P.put('round',[x,y,z],[1.03,.96,.96],K.orangeD)
   P.put('round',[x-.56,y,z-.16],[.88,.8,.8],K.amber,0,true)
   P.put('round',[x-1.08,y+.12,z-.34],[.42,.48,.46],K.glow,0,true)
   P.put('round',[x-1.26,y+.28,z-.4],[.18,.2,.2],'#fffbe4',0,true)
 }
 tanglefinBand(P,surf)
 paddle(P)
 bridge(P,X,lv[2]+.14)
 lookout(P)
}
// ---- the lookout: an original 3-eyed alien hatchling on a spring neck, tripod legs, nautical vest & pennant ----
// CRITICAL: Keep all three golden-ringed hatchling eyes completely exposed and unobstructed from bohTanglefinHover!
export function lookout(P){
 const S=1.48,bx=-6.2,bz=-.1,by=7.3
 P.put('post',[bx,by-.16,bz],[1.87,.38,1.87],K.iron)
 P.put('band',[bx,by+.02,bz],[1.88,1.88,18],K.brass,[Math.PI/2,0,0])
 P.put('post',[bx,by-1.2,bz],[.65,2.4,.65],K.hullD)
 P.put('band',[bx,by-.6,bz],[.72,.72,14],K.brassD,[Math.PI/2,0,0])
 const at=(x,y,z=0)=>[bx+x*S,by+y*S,bz+z*S]
 const pp=(kind,l,s,c,rot,lit)=>P.put(kind,l,s.map(v=>v*S),c,rot,lit)
 for(let i=0;i<3;i++){
   const t=i/3*tau+.5,fx=cos(t)*1.05,fz=sin(t)*1.05
   P.beam(at(0,1,0),at(fx,.1,fz),.11*S,'#271f42')
   pp('round',at(fx,.1,fz),[.32,.17,.32],K.brass)
 }
 // Deep indigo nautical vest & golden belt contrasting sharply against the sky over warm tangerine torso
 pp('round',at(0,1.55),[.68,.78,.68],'#271d42')
 pp('round',at(.24,1.44),[.46,.54,.48],K.orange)
 pp('round',at(.36,1.38),[.3,.38,.34],K.cream)
 pp('post',at(.02,1.22),[.68,.16,.68],K.brass)
 pp('round',at(-.42,1.22,-.18),[.18,.18,.12],K.brassL)
 for(let i=0;i<7;i++)pp('post',at(.05*i*i*.18,2.1+i*.2),[i%2?.22:.32,.14,i%2?.22:.32],i%2?K.pink2:'#2f224f')
 pp('round',at(.4,3.7),[.64,.56,.62],'#281e44')
 // All three exposed hatchling eyes in a clear horizontal triad facing the camera (-x, -z)
 for(const [x,y,z] of [[-.18,4.19,.72],[.44,4.45,.08],[.82,4.15,-.74]]){
   P.beam(at(.4,3.8,0),at(x-.15,y-.1,z),.07*S,'#281e44')
   eye(P,at(x,y,z),.4*S,[-1,-.2,-.35],K.amber,['#231738','#ffd24a',true])
 }
 // Swept colorful dorsal crest tucked cleanly BEHIND the head (+x) so all three eyes remain 100% unobstructed
 for(const [i,rx] of [-.9,-.45,0,.45,.9].entries())
   pp('tri',at(.98,3.88,rx*.46),[.48,.96,.1],i%2?K.tealB:K.pink,q_(rx*.45,0,-.55))
 // Antenna rooted behind the center eye so its wire never crosses the three-eye silhouette
 P.beam(at(.72,3.95,0),at(.92,5.35,0),.045*S,K.brassD)
 pp('round',at(.94,5.48,0),[.22,.22,.22],K.amber,0,true)
 // Port arm raising a bright coral signal pennant
 P.tube([at(.3,1.9,.6),at(.8,2.2,.95),at(1.1,2.6,.9)],s=>(.11-.03*s)*S,ramp('#2a1f47',K.orange))
 P.beam(at(1.1,1.5,.9),at(1.1,3.7,.9),.045*S,K.brass)
 pp('tri',at(1.1,3.2,.9),[.62,1.02,.05],'#ff5a79',[0,0,-Math.PI/2])
 // Starboard arm waving a glowing amber signal lantern well below Eye 2
 P.tube([at(.1,1.88,-.58),at(-.18,2.16,-.92),at(-.28,2.5,-.98)],s=>(.1-.03*s)*S,ramp('#2a1f47',K.orange))
 pp('post',at(-.28,2.22,-.98),[.18,.26,.18],K.brassD)
 pp('round',at(-.28,2.22,-.98),[.14,.16,.14],'#ffe68a',0,true)
}
