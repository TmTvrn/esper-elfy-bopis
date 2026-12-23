// Game Night: a six-sided table under a lamp crown, a wall of puzzle pieces, and the dice that keep the door.
import {LANDS} from '../../style/lands.mjs'
import {mix,PI,tau,sin,cos} from '../../core/prop-kit.mjs'
import {define,place} from '../../core/prop-kit.mjs'
import {hero,lean} from '../../core/lean-builder-flat.mjs'
import {mover} from '../switchyard/turntable-court.mjs'
const VIO='#6c1f7d',VIO2='#2a0f3d',PINK='#f0469c',AQ='#5ff0e0',GOLD='#ffc23a',LIME='#c9ff4a',BRASS=LANDS.midway.metal[0],CREAM='#fff0d0',COL=[PINK,AQ,GOLD,LIME,'#8a5bff','#ff8a3c']
const hex=(r,a=0)=>Array.from({length:6},(_,i)=>[r*cos(a+i*tau/6),r*sin(a+i*tau/6)])
const pawn=(b,x,y,z,s,c)=>b.lathe([[.1,0],[.1,.03],[.05,.07],[.04,.17],[.07,.2],[.05,.24],[.08,.31],[.05,.4],[.001,.42]],x,y,z,{c:[mix(c,'#1a0a2c',.35),c],n:8,s})
const die=(b,x,y,z,r,c,ry=0,rz=0)=>{b.at(x,y,z,ry,()=>{b.chamfer(r,r,r,0,0,0,{c:[mix(c,'#1a0a2c',.3),c],r:r*.12,rz});const d=r*.505;for(const [u,v] of [[-.25,-.25],[.25,.25],[0,0],[-.25,.25],[.25,-.25]])b.cyl(r*.085,.02,u*r,v*r,-d,{c:CREAM,n:8,rx:PI/2});for(const u of [-.25,0,.25])b.cyl(r*.085,.02,u*r,d,u*r,{c:CREAM,n:8})})}
function table(b){
 b.at(.2,.08,78.6,0,()=>{
  b.lathe([[.9,0],[.95,.12],[.62,.3],[.55,.6],[1.15,.74],[1.2,.8],[1.16,.86],[.001,.86]],0,0,0,{c:[VIO2,VIO],n:6});b.lathe([[1.22,.76],[1.24,.8],[1.22,.84]],0,0,0,{c:PINK,n:6,glow:true});b.lathe([[1.0,.13],[1.0,.17]],0,0,0,{c:AQ,n:6,glow:true})
  // tiles: a ring of six round one, twice
  const R=.21;let k=0;for(let q=-2;q<=2;q++)for(let r=-2;r<=2;r++){if(Math.abs(q+r)>2)continue;const x=R*1.75*(q+r/2),z=R*1.52*r;b.cyl(R*.96,.05+.03*((q*3+r*5+20)%3),x,.89,z,{c:[ '#3a1c5c',COL[(k++*5)%6]],n:6})}
  for(const [x,z,c,s] of [[0,0,GOLD,1.15],[.37,.32,PINK,.9],[-.55,.1,AQ,.9],[.2,-.6,LIME,.85],[-.3,-.35,'#ff8a3c',.8]])pawn(b,x,.95,z,s,c)
  for(const [x,z] of [[-.9,-.35],[-.82,.5],[.85,.42]])for(let i=0;i<4;i++)b.cyl(.13,.022,x+.01*i,.875+i*.024,z,{c:COL[(i+1)%6],n:6,ry:i*.2})
  // lamp crown
  b.lathe([[1.0,0],[1.06,.1],[.75,.34],[.2,.5]],0,3.2,0,{c:[PINK,VIO],n:6});b.lathe([[.98,-.02],[.6,.06],[.001,.08]],0,3.2,0,{c:'#ffe0a8',n:6,glow:true});b.bar([[0,3.6,0],[0,4.7,0]],.03,{c:BRASS,n:6,smooth:false})
  b.around(6,i=>{b.ball(.07,0,3.18,-1.02,{c:COL[i],glow:true,detail:0});b.slab(hex(.16),.05,0,3.42,-.8,{c:COL[(i+2)%6]})},tau/12)
 })
 }
define('north_hexstool',b=>{lean(b);b.lathe([[.22,0],[.2,.07],[.1,.14],[.1,.36],[.24,.44],[.25,.5],[.22,.54],[.001,.54]],0,0,0,{c:[VIO,PINK],n:6});b.lathe([[.255,.45],[.255,.48]],0,0,0,{c:AQ,n:6,glow:true})})
function wall(b){
 // Puzzle wall on the west side, pieces of one picture still to be found; faces east.
 b.at(-3.86,.08,80.2,-PI/2+PI,()=>{
  b.box(5.6,4.3,.12,0,2.2,.06,{c:[VIO2,'#4a1a68']})
  const S=.62;for(let j=0;j<6;j++)for(let i=0;i<9;i++){const gap=(i*7+j*4)%11===0,x=(i-4)*S,y=.75+j*S,d=(i+j)%2?.1:.05,sun=Math.hypot(i-5.5,j-3.2),c=sun<1.5?GOLD:sun<2.6?'#ff8a3c':j<2?((i+j)%2?'#1f8f9c':'#2fb8b0'):j<3?PINK:'#6a3cc0'
   if(gap){b.box(S*.7,S*.7,.02,x,y,-.02,{c:'#1a0a2c'});continue}
   b.chamfer(S*.95,S*.95,d,x,y,-d/2,{c:[mix(c,'#1a0a2c',.2),c],r:.03});if(i<8)b.cyl(.09,d+.02,x+S*.52,y,-d/2,{c:mix(c,'#ffffff',.08),n:8,rx:PI/2});if(j<5)b.cyl(.09,d+.02,x,y+S*.52,-d/2,{c:mix(c,'#1a0a2c',.12),n:8,rx:PI/2})}
  for(const s of [-1,1])b.box(.1,4.3,.22,s*2.85,2.2,-.02,{c:BRASS});b.box(5.8,.1,.22,0,4.38,-.02,{c:BRASS})
 })
}
function door(b){
 // Two big dice and leaning cards make the way in from the lane; opening 3.6 m wide.
 b.at(-.2,.08,74.75,0,()=>{
  for(const s of [-1,1]){const x=s*(s<0?2.9:2.45)
   die(b,x,.62,0,1.12,s<0?PINK:'#7a48d8',s*.18);die(b,x,1.68,.02,.92,s<0?GOLD:AQ,-s*.3);die(b,x,2.52,.04,.72,s<0?AQ:LIME,s*.35)}
  // fan of cards over the way
  for(let i=0;i<9;i++){const t=PI*(i+.5)/9,x=2.25*cos(t)-.2,y=2.75+1.25*sin(t);b.box(.78,1.05,.06,x,y,.02*(i%2)-.05,{c:i%2?CREAM:COL[i%6],rz:t-PI/2,bevel:.02});b.slab(hex(.2),.03,x,y,-.12,{c:COL[(i+3)%6],rz:t});}
  b.bar(Array.from({length:11},(_,i)=>{const t=PI*i/10;return [1.72*cos(t)-.2,2.5+.86*sin(t),-.16]}),.035,{c:AQ,n:5,smooth:false,glow:true})
 })
 for(const [x,z,r] of [[4.2,75.4,.4],[4.35,76,.28]])die(b,x,.08+r/2,z,r,COL[(z*3|0)%6],x)
}
export function games(){
 hero('Game Night · table','shell0',table);hero('Game Night · puzzle wall','shell0',wall);hero('Game Night · door','shell0',door)
 mover('Game Night · die a','shell0',1.02,1.03,78.15,.4,b=>die(b,0,0,0,.15,LIME));mover('Game Night · die b','shell0',1.18,1.03,78.4,1,b=>die(b,0,0,0,.15,PINK))
 mover('Game Night · lamp star','shell0',.2,3.02,78.6,0,b=>{b.ring(1.3,.025,0,0,0,{c:BRASS,n:18,rx:PI/2});b.around(6,i=>{b.bar([[0,0,-1.3],[0,-.16,-1.3]],.01,{c:BRASS,n:4});b.slab(Array.from({length:10},(_,k)=>{const t=PI/2+k*PI/5,r=k%2?.06:.13;return [r*cos(t),r*sin(t)]}),.03,0,-.28,-1.3,{c:COL[i],glow:i%2===0})})})
 for(let i=0;i<6;i++){const t=i*tau/6+.5;if(i!==4)place('north_hexstool','0',0.2+1.62*cos(t),.08,78.6+1.62*sin(t),t)}
}
