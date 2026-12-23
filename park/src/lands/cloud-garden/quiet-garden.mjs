// Cloud Garden's own new places: the Quiet garden, the moon arch into the Cloud Room, and the paper lanterns and houses of Paper Lane.
import {mix,PI,tau,sin,cos} from '../../core/prop-kit.mjs'
import {builder} from '../../core/lean-builder.mjs'
import {mass,RIDGE} from '../../core/rock-geometry.mjs'
import {addTopFloorMeshes,addTrailRocks} from '../../building/top-floor-groups.mjs'
import {grassTuft,addFlower} from '../../props/small-plants.mjs'
import {stream} from '../../style/floors/inlays.mjs'
import {Gem} from '../../building/spring/crystal.mjs'
import {randomAt2Offset} from '../../core/random.mjs'
import {ramp} from '../../core/colors.mjs'
import {lerp} from '../../core/curves.mjs'
const F=12.08,GOLD='#e8ae48',MOSS=['#123f4a','#1c6660','#2f8f74','#58b886','#94dba0','#d6f5c0']
const both=(b,A,B,C,o)=>{b.tri(A,B,C,o);b.tri(A,C,B,o)}
const blob=(cx,cz,rx,rz,seed,n=22)=>Array.from({length:n},(_,i)=>{const a=tau*i/n,j=1+.2*sin(a*3+seed)+.1*sin(a*5+seed*2);return [cx+rx*j*cos(a),cz+rz*j*sin(a)]})
function pod(b,x,z,ang,k){                                    // a hooded seat, open at the front, for one tired guest
 const c=['#6d57b0','#3a8f9c','#a75a94'][k%3],lt=['#a894e6','#7fd2cf','#e39ac8'][k%3],prof=[[.42,.1],[.72,.34],[.86,.8],[.84,1.25],[.64,1.68],[.3,1.92],[.02,1.98]],n=14
 b.at(x,F,z,ang,()=>{
   const P=(i,j)=>{const [r,y]=prof[j],open=[.95,.95,.86,.74,.6,.42,.3][j],a=PI/2-(PI-open)+(2*(PI-open))*i/n;return [r*cos(a),y,r*sin(a)*1.02+.02]}
   for(let i=0;i<n;i++)for(let j=0;j<6;j++){const A=P(i,j),B=P(i+1,j),C=P(i+1,j+1),D=P(i,j+1),o={c:mix(c,lt,.15+.5*randomAt2Offset(i,j+k)+.05*j)},q={c:mix(lt,'#fff0f6',.25+.3*randomAt2Offset(i,j))};b.tri(A,C,B,o);b.tri(A,D,C,o);b.tri(A,B,C,q);b.tri(A,C,D,q)}
   for(const i of [0,n])b.bar(prof.map((_,j)=>P(i,j)),.035,{c:GOLD,n:5,seg:12})
   b.lathe([[.5,0],[.56,.08],[.44,.14]],0,0,0,{n:12,c:'#3a2560'});b.lathe([[.62,.3],[.68,.4],[.6,.5],[0,.53]],0,0,.06,{n:12,c:['#ffd6b0','#fff1d6']});b.ball(.3,0,.86,.5,{c:lt,s:[1.3,1,.45]});b.ball(.1,0,1.58,.2,{c:'#ffd99a',glow:true,s:[1.2,.8,1]})
 })
}
function quietGarden(){
 const g=new Gem(),b=builder()
 // moss lies in soft pools round a pebble stream; the paving shows between as the path
 for(const [i,[x,z,rx,rz]] of [[-33,2.2,2.2,1.9],[-28.2,3.4,2.6,2.6],[-33.3,8.6,1.9,2.1],[-25.6,3,2,2.5],[-26.4,10.1,1.7,1]].entries()){
   const o=blob(x,z,rx,rz,i*2+1).map(([u,v])=>[Math.max(-35.4,Math.min(-23.5,u)),Math.max(.3,Math.min(11.9,v))])
   for(let j=0;j<o.length;j++){const A=o[j],B=o[(j+1)%o.length],m=p=>[x+(p[0]-x)*.55,F+.05,z+(p[1]-z)*.55],up=p=>[p[0],F+.012,p[1]],ink=(n,p,h)=>ramp(MOSS,.28+.3*h);g.quad(up(A),up(B),m(B),m(A),ink);g.tri(m(A),m(B),[x,F+.09,z],ink)
     if(j%2)mass(g,[A[0],F+.03,A[1]],[.13+.07*randomAt2Offset(j,i),.07,.11],{seed:j+i*30,detail:1,pal:RIDGE,lift:.2})
     if(j%3===0)grassTuft(b,x+(A[0]-x)*.8,F+.03,z+(A[1]-z)*.8,.8,j+i*9,5);if(j%4===1)addFlower(b,x+(A[0]-x)*.62,F+.05,z+(A[1]-z)*.62,1.2,['#ffd0ec','#c9b2ff','#ffffff'][(j+i)%3])}
 }
 stream({level:'2',y:F+.012,path:[[-35.2,5.6],[-33.2,5.3],[-31.6,6.2],[-30.2,7.4],[-28.2,7.3],[-26.4,6.8],[-24.8,7.4],[-23.6,7.6]],w:.62})
 // dunes with a face asleep in each
 for(const [i,[x,z,r,h,a]] of [[-33.8,2.1,1.35,1.5,.5],[-25.1,2.2,1.3,1.9,-.4],[-33.9,9.2,1.05,.95,1.2]].entries()){
   mass(g,[x,F+.12,z],[r,h,r*.92],{seed:i*7+2,pal:MOSS,band:.22,step:.03,rough:.05,square:.96,detail:2,dip:.3});mass(g,[x+.5*r,F+.1,z+.62*r],[r*.55,h*.5,r*.5],{seed:i+60,pal:MOSS,band:.2,step:.03,square:.96,lift:.08})
   b.at(x,F,z,a+PI,()=>{for(const s of [-1,1])b.bar([[s*.2-.11,h*.55,-r*.83],[s*.2,h*.5,-r*.9],[s*.2+.11,h*.55,-r*.83]],.022,{c:'#123f4a',n:4,seg:5});b.bar([[-.07,h*.38,-r*.93],[0,h*.35,-r*.95],[.07,h*.38,-r*.93]],.018,{c:'#123f4a',n:4,seg:4});for(const s of [-1,1])b.ball(.07,s*.36,h*.42,-r*.83,{c:'#ff9ac8',s:[1.3,.7,.4]})})
   for(let j=0;j<7;j++){const q=randomAt2Offset(j,i+3)*tau;addFlower(b,x+.5*r*cos(q),F+h*.93,z+.5*r*sin(q),1.1,j%2?'#ffd0ec':'#ffffff')}
 }
 pod(b,-30.9,9.9,PI-.35,0);pod(b,-28.9,10.1,PI+.3,1);pod(b,-24.8,5,PI*.75,2)
 // window seat under the south glass
 b.chamfer(3.4,.34,.7,-31.1,F+.2,.62,{c:['#3a2560','#5a4490'],r:.05});b.box(3.5,.04,.76,-31.1,F+.39,.62,{c:GOLD});for(let i=0;i<4;i++){b.chamfer(.8,.12,.62,-32.35+i*.83,F+.47,.64,{c:i%2?'#7fd2cf':'#b9a4ee',r:.05});b.ball(.22,-32.2+i*.83,F+.7,.42,{c:['#ffb3d2','#ffe0a0','#8fe0cf','#d9c6ff'][i],s:[1.2,1,.5],detail:1})}
 // moon lamps on bent reeds
 for(const [x,z,h,s] of [[-32,3.9,2.7,1],[-27.2,5.7,3,-1],[-31.9,11.1,2.5,1]]){b.lathe([[.18,0],[.14,.08],[.05,.14]],x,F,z,{n:8,c:'#3a2560'});b.bar([[x,F+.1,z],[x-.1*s,F+h*.6,z],[x+.15*s,F+h,z],[x+.55*s,F+h-.12,z]],t=>.045-.02*t,{c:GOLD,n:5,seg:12});b.ball(.2,x+.55*s,F+h-.4,z,{c:'#fff0c4',glow:true,detail:2});b.ring(.23,.018,x+.55*s,F+h-.4,z,{c:GOLD,n:16})}
 addTrailRocks(g,'quiet garden');addTopFloorMeshes(b,'quiet garden')
}
function moonArch(){
 const b=builder(),cy=1.45,R=1.9,n=36,z0=31.6,H=5.4,half=2.05
 b.at(-26,F,z0,PI/2,()=>{
   const ring=(i,r)=>{const a=-.87+(PI+1.74)*i/n;return [r*cos(a),Math.max(0,cy+r*sin(a))]}
   const edge=i=>{const a=-.87+(PI+1.74)*i/n,c=cos(a),s=sin(a),t=Math.min(half/Math.max(1e-4,Math.abs(c)),s>0?(H-cy)/s:cy/Math.max(1e-4,-s));return [c*t,cy+s*t]}
   for(let i=0;i<n;i++)for(const z of [-.16,.16]){const p=q=>[q[0],q[1],z],A=p(ring(i,R)),B=p(ring(i+1,R)),C=p(edge(i+1)),D=p(edge(i)),o={c:i%2?'#4b3f8f':'#564aa0'};both(b,A,B,C,o);both(b,A,C,D,o)}
   for(const [z,r,w,c,glow] of [[0,R-.02,.17,'#c98a3c'],[-.17,R+.02,.06,'#ffe3a6',true],[.17,R+.02,.06,'#ffe3a6',true],[-.2,R+.24,.05,GOLD],[.2,R+.24,.05,GOLD]])b.bar(Array.from({length:19},(_,i)=>{const [x,y]=ring(i*2,r);return [x,y,z]}),w,{c,n:6,seg:48,glow:!!glow})
   for(const s of [-1,1])for(const f of [-1,1]){for(const [x,y,r] of [[1.95,.32,.42],[1.62,.22,.3],[2.05,.85,.34],[1.98,1.3,.24]])b.ball(r,s*x,y,f*.2,{c:['#b9c4ff','#f4ecff'],detail:2,s:[1.15,.85,.7]});for(const [x,y,q] of [[1.5,3.7,.13],[1.75,4.4,.09],[.7,4.35,.1],[1.1,4.85,.07],[0,4.95,.12]])b.ball(q,s*x,y,f*.19,{c:'#ffe7a0',glow:true,gem:true,s:[1,1.4,.5]})}
   for(let i=0;i<7;i++){const x=-1.2+i*.4,y=cy+Math.sqrt(R*R-x*x)-.12,l=.18+.12*randomAt2Offset(i);b.bar([[x,y,0],[x,y-l,0]],.007,{c:GOLD,n:4,seg:2});b.lathe([[.075,-.14],[.06,0],[0,.05]],x,y-l,0,{n:7,c:i%2?'#8fd8ff':'#ffc9e6',glow:true})}
 })
 addTopFloorMeshes(b,'moon arch')
}
function paperLane(){
 const b=builder(),col=['#ffb35c','#ff7f8f','#ffe08a','#8fdcc6','#c9a4ff','#ff9f6b']
 // seven strings cross the lane, four folded lanterns on each, no two alike in a row; the first leaves the gate's name free
 for(let k=0;k<7;k++){const x=-7.4+k*4.1,p=t=>[x+1.1*t,F+4.7-1.15*sin(PI*t),lerp(.9,12.3,t)]
   b.bar(Array.from({length:9},(_,i)=>p(i/8)),.012,{c:'#6b4632',n:4,seg:16})
   for(let i=0;i<4;i++){const [u,y,v]=p(k?(i+.8)/4.6:[.1,.25,.4,.965][i]),c=col[(k*2+i)%6],n=[6,8,5,7][(i+k)%4],h=.34+.16*randomAt2Offset(k,i),r=.2+.07*randomAt2Offset(i,k),f=(i+k)%3
     const pr=f===0?[[.06,-h],[r,-h*.55],[r*.72,-h*.3],[r,0],[r*.72,h*.3],[r,h*.55],[.06,h]]:f===1?[[.05,-h],[r*1.25,-.05],[.05,h]]:[[r*.55,-h*.8],[r*1.05,-h*.35],[r*1.05,h*.35],[r*.55,h*.8]]
     b.lathe(pr,u,y-h-.18,v,{n,c:[mix(c,'#7a2c3a',.25),mix(c,'#fff6da',.35)],glow:true});for(const q of [-1,1])b.lathe([[.085,0],[.085,.05]],u,y-h-.2+q*h,v,{n:6,c:'#5a3426'});b.bar([[u,y,v],[u,y-.2,v]],.008,{c:GOLD,n:4,seg:2});b.bar([[u,y-2*h-.2,v],[u,y-2*h-.45,v]],.014,{c:'#d9483b',n:4,seg:2})}
 }
 // two folded houses a child can walk through; walls are creased card, roofs are pleated
 for(const [x,z,k] of [[-6.4,4.9,0],[-2.9,3.9,1]])b.at(x,F,z,PI,()=>{
   const W=1.15,D=.95,H=1.75,c=k?'#8fd0d6':'#ffb7a6',rf=k?'#e0665a':'#3f8f9a'
   for(const s of [-1,1])for(let i=0;i<4;i++){const z0=lerp(-D,D,i/4),z1=lerp(-D,D,(i+1)/4),m=(z0+z1)/2,q=(z,o)=>[[s*(W+o),0,z],[s*(W+o),H,z]],[a,d]=q(z0,0),[e,f]=q(m,.09),[g,h]=q(z1,0),c2=mix(c,'#ffffff',.25);both(b,a,e,f,{c});both(b,a,f,d,{c});both(b,e,g,h,{c:c2});both(b,e,h,f,{c:c2})}
   for(const f of [-1,1]){const Z=f*D,arch=[];for(let i=0;i<=10;i++){const a=PI*i/10;arch.push([.62*cos(a),1.02+.45*sin(a)])}
     const out=[[W,0],[W,1.02],[W,H],[.7,H+.52],[0,H+1.05],[-.7,H+.52],[-W,H],[-W,1.02],[-W,0]],inn=[[.62,0],[.62,1.02],arch[2],arch[3],arch[5],arch[7],arch[8],[-.62,1.02],[-.62,0]],p=q=>[q[0],q[1],Z]
     for(let i=0;i<8;i++){const o={c:mix(c,'#ffffff',.1+.3*(i%2))};both(b,p(inn[i]),p(out[i]),p(out[i+1]),o);both(b,p(inn[i]),p(out[i+1]),p(inn[i+1]),o)}
     b.bar([[.62,0,Z+f*.02],...arch.map(([u,y])=>[u,y,Z+f*.02]),[-.62,0,Z+f*.02]],.035,{c:GOLD,n:4,seg:22});b.ring(.17,.03,0,H+.28,Z+f*.03,{c:GOLD,n:8});b.ball(.13,0,H+.28,Z,{c:'#fff0b0',glow:true,s:[1,1,.5]})}
   for(const s of [-1,1])for(let i=0;i<6;i++){const z0=lerp(-D-.25,D+.25,i/6),z1=lerp(-D-.25,D+.25,(i+1)/6),m=(z0+z1)/2,A=[0,H+1.16,z0],B=[s*(W+.28),H-.14,z0],C=[s*(W+.28),H-.02,m],E=[0,H+1.28,m],G=[s*(W+.28),H-.14,z1],K=[0,H+1.16,z1],r2=mix(rf,'#ffe9d0',.28);both(b,A,B,C,{c:rf});both(b,A,C,E,{c:rf});both(b,E,C,G,{c:r2});both(b,E,G,K,{c:r2})}
   b.ball(.15,0,1.62,0,{c:'#ffd58a',glow:true,gem:true})
 })
 addTopFloorMeshes(b,'paper lane')
}
export function buildQuietGarden(){quietGarden();moonArch();paperLane()}
