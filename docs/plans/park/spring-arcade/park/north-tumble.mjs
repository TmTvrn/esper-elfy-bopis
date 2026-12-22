// Tumble Grove: padded floor of big stitched cells, low walls, the keystone arch and its keeper.
import {mix,PI,tau,sin,cos} from './kit.mjs'
import {define,place} from './kit.mjs'
import {hero} from './north-lean.mjs'
import {mover} from './north-yard.mjs'
import {every} from './clock.mjs'
export const SAGE=['#4f7a58','#78a878','#a3c790','#d0e3b2'],CORAL=['#b84f4c','#e87a64','#ffa884'],BUTTER=['#c98a2e','#efb347','#ffd37d'],CREAM='#fbe9c8'
const h2=(a,b=0)=>{const s=Math.sin(a*127.1+b*311.7)*43758.5453;return s-Math.floor(s)}
function floor(b){
 // Jittered cells, each a pillow with a cream seam round it.
 const X0=26,Z0=24,nx=8,nz=9,dx=14/nx,dz=16/nz,V=(i,j)=>{const e=i<=0||j<=0||i>=nx||j>=nz;return [X0+i*dx+(e&&(i<=0||i>=nx)?0:(h2(i,j)-.5)*.75),Z0+j*dz+(e&&(j<=0||j>=nz)?0:(h2(j,i+4)-.5)*.75)]}
 b.box(14,.05,16,33,.055,32,{c:'#dfc79a'})
 for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){
  const q=[V(i,j),V(i+1,j),V(i+1,j+1),V(i,j+1)],cx=q.reduce((s,p)=>s+p[0],0)/4,cz=q.reduce((s,p)=>s+p[1],0)/4
  const k=h2(i*3,j*7),c=k<.62?SAGE[1+(k*10|0)%2]:k<.8?SAGE[3]:k<.92?CORAL[2]:BUTTER[2]
  const ring=(f,y)=>{const o=[];for(let e=0;e<4;e++){const p=q[e],n=q[(e+1)%4],m=q[(e+3)%4],w=t=>[cx+(t[0]-cx)*f,y,cz+(t[1]-cz)*f];o.push(w([p[0]+(m[0]-p[0])*.18,p[1]+(m[1]-p[1])*.18]),w([p[0]+(n[0]-p[0])*.18,p[1]+(n[1]-p[1])*.18]))}return o}
  const A=ring(.975,.082),B=ring(.9,.125),C=ring(.55,.14)
  for(let e=0;e<8;e++){const f=(e+1)%8
   b.tri(A[e],A[f],B[f],{c:mix(c,'#3a4a3c',.28)});b.tri(A[e],B[f],B[e],{c:mix(c,'#3a4a3c',.28)})
   b.tri(B[e],B[f],C[f],{c});b.tri(B[e],C[f],C[e],{c});b.tri(C[e],C[f],[cx,.145,cz],{c:mix(c,'#fff2d2',.12)})}
 }
}

const [S0,S1,S2,S3]=SAGE,[C0,C1,C2]=CORAL,[B0,B1,B2]=BUTTER,LAV='#9a7ac4',LAV2='#c9a4dc'
// Upholstered block with a cream seam round the front and back edges.
function pad(b,w,h,d,x,y,z,c,o={}){
 b.at(x,y,z,o.ry||0,()=>{const r=Math.min(w,h,d)*.24;b.chamfer(w,h,d,0,0,0,{r,c:[mix(c,'#4a2a3c',.22),mix(c,'#fff0cf',.08)]})
  if(o.seam!==false)for(const s of [-1,1]){const X=w/2-r*.7,Y=h/2-r*.7,Z=s*(d/2-r*.1);b.bar([[-X,-Y,Z],[X,-Y,Z],[X,Y,Z],[-X,Y,Z]],.022,{c:CREAM,n:5,closed:true,smooth:false})}})
}
// One wedge of a padded arch, drawn in the arch's plane.
function wedge(b,t0,t1,r0,r1,d,z,c,seam=true){
 const n=3,p=[];for(let i=0;i<=n;i++){const t=t0+(t1-t0)*i/n;p.push([r1*cos(t),r1*sin(t)])}for(let i=n;i>=0;i--){const t=t0+(t1-t0)*i/n;p.push([r0*cos(t),r0*sin(t)])}
 b.slab(p,d-.16,0,0,z,{c:[mix(c,'#4a2a3c',.2),mix(c,'#fff0cf',.1)],bevel:.08})
 if(seam)for(const s of [-1,1])b.bar(p.map(([x,y])=>[x*.995,y*.995,z+s*(d/2+.0)]),.025,{c:CREAM,n:5,closed:true,smooth:false})
}
function keystone(b){
 b.at(30.25,.08,26,0,()=>{
  b.at(0,1,0,0,()=>{
   const R0=2.55,R1=3.42,K=.24
   for(const s of [0,1])for(let i=0;i<4;i++){const a=(PI/2-K)*i/4+.012,c=(PI/2-K)*(i+1)/4-.012,t=s?[PI-c,PI-a]:[a,c];wedge(b,t[0],t[1],R0,R1,1.55,0,i===0?C2:[S1,S2,S1,S2][i]);wedge(b,t[0],t[1],R0-.06,R0+.02,1.2,0,S2,false)}
   for(let i=1;i<14;i++)if(i!==7)for(const z of [-.42,.42]){const a=PI*i/14,r=R0-.08;b.ball(.045,r*cos(a),r*sin(a),z,{c:'#ffe9a8',glow:true,detail:1})} // small lamps light the way through
   wedge(b,PI/2-K,PI/2+K,R0-.22,R1+.24,1.75,0,B1);wedge(b,PI/2-K+.02,PI/2+K-.02,2.86,3.12,1.86,0,C1,false)
  })
  for(const s of [-1,1]){
   // legs with a port to peep through
   b.at(s*2.98,0,0,0,()=>{pad(b,.98,1.0,1.6,0,.5,0,s<0?S1:C2);for(const z of [-.83,.83]){b.ring(.24,.055,0,.55,z,{c:CREAM,n:16});b.cyl(.2,.03,0,.55,z,{c:'#3f5f58',n:14,rx:PI/2})}})
   pad(b,.95,.5,.8,s*3.05,.25,-1.2,s<0?B1:S2);pad(b,.6,.36,.6,s*2.6,.18,1.15,s<0?S2:C1)
  }
 })
 // a smaller coral arch deeper in, over the way to the nests
 b.at(35.3,.6,35.6,.5,()=>{for(let i=0;i<7;i++)wedge(b,PI*i/7+.015,PI*(i+1)/7-.015,1.35,1.9,.8,0,i===3?B2:i%2?C2:C1);for(const s of [-1,1])pad(b,.62,.6,.85,s*1.63,-.28,0,C0)})
}
function mat(b){
 // Sunken round of play: six soft shapes and their hollows.
 b.at(31.6,.1,35.75,0,()=>{
  b.cyl(2.5,.07,0,.03,0,{c:S1,n:10});b.ring(2.45,.07,0,.07,0,{c:CREAM,n:10,rx:PI/2,m:5});b.around(5,i=>b.box(.03,.02,2.3,0,.075,-1.25,{c:S0}),.31)
  b.cyl(.62,.09,-.95,.1,-1.15,{c:[C0,C1],n:18});b.ring(.6,.02,-.95,.145,-1.15,{c:CREAM,n:18,rx:PI/2})
  b.chamfer(1.0,.1,.8,-1.2,.1,.55,{c:['#2f6f66','#5fae9c'],r:.04,ry:.35})
  for(let i=0;i<5;i++){const t=i*tau/5;b.cyl(.26,.1,.75+.3*cos(t),.1,.95+.3*sin(t),{c:B1,n:10})}b.cyl(.2,.11,.75,.1,.95,{c:B2,n:10})
  b.slab([[-.55,-.3],[.55,-.3],[.8,.3],[-.8,.3]],.05,1.15,.09,-.55,{c:B0,rx:PI/2});b.bar([[.6,.13,-.25],[1.7,.13,-.25],[1.95,.13,-.85],[.35,.13,-.85]],.03,{c:CREAM,n:5,closed:true,smooth:false})
 },.8)
 // tumble blocks left about
 for(const [x,z,w,h,d,c,a] of [[28.6,29.2,.8,.5,.6,B1,.3],[27.4,27.9,1.3,.45,.7,S2,-.2],[33.9,33.6,.7,.7,.7,C1,.6],[34.5,34.3,.5,.36,.5,B2,.1],[29.3,34.3,1,.4,.6,S2,.15]])pad(b,w,h,d,x,.1+h/2,z,c,{ry:a})
}
// Ball run: tower, orange chute in three bends, cream landing bowl, sorting board behind.
const RUN=[[27.1,1.75,35.7],[27.15,1.5,34.6],[27.7,1.22,33.9],[28.1,.98,33.2],[27.75,.74,32.4],[27.9,.56,31.7]]
function ballrun(b){
 b.at(0,.08,0,0,()=>{
  b.bar(RUN,.2,{c:'#ff8a3c',n:7,seg:20});b.bar(RUN.map(([x,y,z])=>[x,y+.12,z]),.15,{c:CREAM,n:7,seg:20})
  for(const s of [-1,1])b.bar(RUN.map(([x,y,z],i)=>[x+s*.2,y+.14,z+(i===2||i===3?s*.08:0)]),.045,{c:C1,n:5,seg:20})
  for(const [x,y,z] of RUN.slice(0,5))b.chamfer(.36,y-.1,.36,x,(y-.1)/2,z,{c:[S0,S1],r:.05})
  b.lathe([[.5,0],[.56,.06],[.56,.3],[.5,.36],[.44,.32],[.42,.12],[.001,.1]],27.95,0,31.2,{c:['#ff8a3c',CREAM],n:18})
  for(const [x,z,c] of [[27.8,31.1,B2],[28.1,31.35,'#4a9ad8'],[28.05,31.0,LAV]])b.ball(.12,x,.2,z,{c,detail:1})
  // boards on the partition behind
  b.at(26.42,0,34.6,-PI/2,()=>{pad(b,1.7,1.7,.24,0,.95,0,S1);b.box(1.4,1.4,.05,0,.95,-.13,{c:'#3f7a4a'});const c=['#4a9ad8',LAV,B2,'#e0552f','#8ac34a'];for(let i=0;i<9;i++)if(i!==6)b.ball(.15,(i%3-1)*.42,.53+(i/3|0)*.42,-.17,{c:c[i%5],n:10,s:[1,1,.55]});b.ring(.16,.02,-.42,1.37,-.17,{c:CREAM,n:12})})
 })
}
function walls(b){
 // Padded east and north walls with hills, round ports and a dark bough: above the nests, under the ceiling.
 const run=(len,h)=>{
  b.box(len,h,.08,0,h/2,.1,{c:['#c98a8c','#f2c79a']});const hill=(y,a,k,z,c,n=14)=>{const p=[[-len/2,0]];for(let i=0;i<=n;i++)p.push([-len/2+len*i/n,y+a*sin(i*k+y*7)+a*.5*sin(i*k*2.3)]);p.push([len/2,0]);b.slab(p,.06,0,0,z,{c})}
  hill(3.5,.35,.9,.06,[mix(LAV2,CREAM,.4),LAV2]);hill(2.9,.3,1.3,.0,[mix(LAV,CREAM,.35),LAV]);hill(2.35,.22,.8,-.06,[C2,'#f6b79a'])
  for(let i=0,n=Math.round(len/2.1);i<n;i++){const x=-len/2+len*(i+.5)/n,y=3+.35*sin(i*2.4);b.bar([[x,2.1,-.1],[x+.08,y,-.12]],.07,{c:'#7a4a5c',n:5});for(const [u,v,r] of [[0,.35,.55],[-.42,.1,.38],[.42,.15,.4]])b.slab(Array.from({length:9},(_,j)=>[r*cos(j*tau/9+u),r*.85*sin(j*tau/9+u)]),.12,x+u,y+v,-.12+.05*u,{c:i%3?[mix(LAV,'#4a2a5c',.2),LAV2]:[S1,S3]})}
  for(let i=0,n=Math.round(len/2.6);i<n;i++)pad(b,len/n-.05,.9,.2,-len/2+len*(i+.5)/n,.45,0,[S1,S2,C2,S1][i%4])
  b.box(len,.22,.3,0,h-.05,-.04,{c:[S0,S1]})
 }
 b.at(39.86,.08,32,-PI/2,()=>run(15.6,4.9));b.at(32.9,.08,39.86,0,()=>run(13.6,4.9))
 // Canopy: leaf cushions along the beams, blossom boughs, hanging moss.
 for(let i=0;i<16;i++){const e=i%2,t=(i>>1)/7,x=e?26.9+12.4*t:39.1,z=e?39.1:25.4+13*t;for(let k=0;k<3;k++)b.ball(.42+.2*h2(i,k),x+(e?(k-1)*.5:-.1*k),4.85+.16*h2(k,i),z+(e?-.1*k:(k-1)*.5),{c:[[S1,S3],['#d67a92','#ffb3c0'],[LAV,LAV2]][(i+k)%3],detail:1,s:[1,.7,1]})}
 for(const [x,z,l] of [[27.2,24.8,1],[33.8,24.7,1.2],[38.8,27,1.1],[27,37.5,.8],[36.8,38.6,.9]])for(let i=0;i<5;i++){const u=x+(i-2)*.2,v=z+.12*sin(i*3);b.bar([[u,5.1,v],[u+.05,5.1-l*(.5+.12*i%3),v],[u,5.1-l*(.7+.3*h2(i,x)),v]],t=>.1*(1-t*.6),{c:['#c3cf4a','#6d8f3a'],n:5,seg:4})}
}
function keeper(b){
 // Mendmoss: cream bark skin, a moss hood, a crown of cut fruit, a warm glow under the ribs. It holds the wedge a child just missed.
 const BK='#eadcc0',BK2='#a8906e',MS='#7f9a34',MS2='#4d6420',PK='#ff7fa6'
 b.lathe([[.35,0],[.62,.16],[.8,.5],[.78,.86],[.56,1.18],[.3,1.32]],0,.1,0,{c:[BK2,BK],n:11,s:[1.05,1,.92]})
 for(const s of [-1,1]){b.chamfer(.36,.3,.5,s*.4,.17,-.2,{c:[BK2,BK],r:.1});b.bar([[s*.6,1.12,-.1],[s*.92,.92,-.42],[s*.62,.86,-.86]],t=>.17-.05*t,{c:[MS2,MS],n:7});b.ball(.15,s*.56,.86,-.92,{c:BK,detail:1});for(const k of [-.09,.03,.13])b.ball(.055,s*.5+k*.4,.93,-1.0+.02*k,{c:BK,detail:0,s:[1,1,1.6]})}
 for(let i=0;i<9;i++){const t=-PI*.86+i*PI*.72/8-.0,r=.79;b.slab([[-.2,.2],[.2,.2],[.12,-.42],[-.02,-.55],[-.14,-.36]],.06,r*cos(t+PI*.5)*0+.8*sin((i-4)*.62),.86,.18+.62*Math.abs(cos((i-4)*.62)),{c:[MS2,MS],ry:-(i-4)*.62})}
 for(const [x,y,r] of [[0,.62,.17],[-.3,.7,.14],[.3,.7,.14],[-.17,.42,.13],[.17,.42,.13],[0,.86,.13]])b.ball(r,x,y,-.74+.12*Math.abs(x)*2,{c:[PK,'#ffc0d0'],glow:true,detail:1,s:[1,1,.35]})
 b.ring(.44,.17,0,1.34,0,{c:[MS2,MS],n:12,rx:PI/2,m:6,s:[1.1,.95,1]})
 b.at(0,1.74,-.02,0,()=>{
  b.ball(.56,0,0,0,{c:[BK2,BK],detail:2,s:[1.12,.84,.95]});for(const s of [-1,1]){b.bar([[s*.4,.1,-.44],[s*.25,.03,-.54],[s*.1,.07,-.56]],.034,{c:'#8a3450',n:5});for(const [u,v] of [[.5,.02],[.55,-.12],[.44,-.17]])b.ball(.035,s*u,v,-.27+.02*u,{c:BK2,detail:0})}
  b.bar([[-.14,-.15,-.54],[0,-.2,-.56],[.14,-.15,-.54]],.02,{c:'#8a3450',n:5})
  for(let i=0;i<11;i++){const t=i*tau/11;b.bar([[.46*sin(t),.3,-.42*cos(t)],[.6*sin(t),.12,-.54*cos(t)],[.6*sin(t),-.02-.1*(i%3),-.55*cos(t)]],t2=>.1*(1-t2*.7),{c:[MS,MS2],n:5,seg:3})}
  for(let i=0;i<6;i++){const t=i*tau/6+.3;b.at(.3*sin(t),.34,-.28*cos(t),-t,()=>{b.slab([[-.17,0],[.17,0],[.26,.3],[.12,.46],[-.12,.46],[-.26,.3]],.07,0,0,0,{c:[BK,'#c8d47a'],rx:-.42,bevel:.01});b.slab([[-.11,.06],[.11,.06],[.17,.28],[.07,.38],[-.07,.38],[-.17,.28]],.04,0,0,-.05,{c:['#d64a72','#ff9ab4'],rx:-.42});for(const [u,v] of [[-.06,.18],[.06,.24],[.0,.3]])b.ball(.025,u,v,-.1-.42*v*.0+v*.0,{c:'#8a2a4a',detail:0})})}
 })
 b.at(0,.98,-1.1,0,()=>{b.slab([[-.8,.1],[.72,.24],[.8,-.05],[.6,-.2],[-.72,-.16]],.5,0,0,0,{c:[B0,B1],bevel:.06});b.slab([[-.2,.18],[.14,.21],[.2,-.2],[-.16,-.19]],.64,0,0,0,{c:C1});b.bar([[-.84,.12,-.3],[.76,.28,-.3],[.86,-.06,-.3],[.62,-.26,-.3],[-.76,-.21,-.3]],.022,{c:CREAM,n:5,closed:true,smooth:false})},.74)
}
export function tumble(){
 hero('Tumble Grove · floor','shell0',floor);hero('Tumble Grove · keystone arch','shell0',keystone);hero('Tumble Grove · play mat','shell0',mat);hero('Tumble Grove · ball run','shell0',ballrun);hero('Tumble Grove · walls and canopy','lid0',walls)
 const K=mover('Tumble Grove · keeper','shell0',36,.12,31.2,-.8,keeper)
 const ball=mover('Tumble Grove · rolling ball','shell0',0,0,0,0,b=>{b.ball(.13,0,0,0,{c:B2,detail:1})})
 const at=t=>{const s=t*(RUN.length-1),i=Math.min(RUN.length-2,s|0),f=s-i;return RUN[i].map((v,k)=>v+(RUN[i+1][k]-v)*f)}
 every(t=>{K.scale.set(1+.012*Math.sin(t*1.1),1+.02*Math.sin(t*1.1+1.4),1+.012*Math.sin(t*1.1));const u=(.35+t*.16)%1.25,p=at(Math.min(1,u*u*.5+u*.5));ball.visible=u<1;ball.position.set(p[0],p[1]+.4,-p[2]);ball.rotation.x=t*5})
}
