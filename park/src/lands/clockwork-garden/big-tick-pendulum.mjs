// The Big Tick: the pendulum of the Clockwork Garden. It hangs from a wheel under the Loop's ceiling, goes down through the opening
// beside the marble run and swings over the Station's hall, east to west along the reed wall. The bob is wide awake and looks where
// it is going. Somebody fell asleep on top of it and is never woken. Below, Brine follows it with his eyes.
import {PI,tau,sin,cos} from '../../core/prop-kit.mjs'
import {gatherStillModel,gatherMovingModel} from '../../motion/merged-models.mjs'
import {rim} from '../../building/stair-openings.mjs'
import {every} from '../../core/clock.mjs'
import {cueAt} from '../../sound/index.mjs'
import {ctx} from '../../core/scene-context.mjs'
import {LANDS} from '../../core/lands.mjs'
import {TOP} from '../../core/place-model.mjs'
const INK='#1a1030',CREAM='#fff0c8',DARK='#0b2a30',L=LANDS.clock,[BR,BR2]=L.metal
const PY=11.28,LEN=8,T=5.7,A=.139                                  // axle height, rod to the middle of the bob, seconds for a full swing, 8 degrees
const phase=t=>t/T+.09,angle=t=>A*sin(tau*phase(t))
const beats=t=>{const p=phase(t)*2-.5,n=Math.floor(p),u=Math.min(1,(p-n)*7);return n+u*u*(3-2*u)}          // one step at each end of the swing
function toothed(b,R,n,w,x,y,z,c,c2,spokes){ // a wheel that stands upright, its axle to the north
 const out=[];for(let i=0;i<n;i++)for(const [d,r] of [[-.3,R*.88],[-.1,R],[.12,R],[.26,R*.88]])out.push([r*sin((i+d)*tau/n),r*cos((i+d)*tau/n)])
 for(let i=0;i<n;i++){const k=i*4,q=[out[k],out[k+1],out[k+2],out[k+3]];b.slab(q,w,x,y,z,{c:[c2,c]})}
 b.ring(R*.84,R*.075,x,y,z,{c:[c2,c],n:n,m:4});for(let i=0;i<spokes;i++)b.box(R*.09,R*1.66,w*.7,x,y,z,{c:[c2,c],rz:i*PI/spokes});b.cyl(R*.2,w*1.5,x,y,z,{c:CREAM,n:8,rx:PI/2})
}
// ---- the Loop: housing under the ceiling and the open rail
function housing(b,x,z){
 b.box(2.04,.05,2.04,x,11.6,z,{c:DARK});for(const s of[-1,1]){b.box(2.1,.16,.12,x,11.54,z+s*.98,{c:[BR2,BR]});b.box(.12,.16,2.1,x+s*.98,11.54,z,{c:[BR2,BR]})}
 for(const s of[-1,1]){const Z=z+s*.52;b.slab([[-.34,.34],[.34,.34],[.12,-.1],[0,-.2],[-.12,-.1]],.07,x,PY,Z,{c:[BR2,'#ffc67a']});b.cyl(.1,.06,x,PY,Z+s*.05,{c:BR,n:8,rx:PI/2})}
 b.bar([[x,PY,z-.6],[x,PY,z+.6]],.035,{c:CREAM,n:6});b.bar([[x-.62,11.55,z+.34],[x-.3,11.05,z+.34],[x,10.62,z+.34],[x+.3,11.05,z+.34],[x+.62,11.55,z+.34]],.04,{c:BR2,n:5,smooth:false})
}
function railing(b,[x,z,w,d]){
 const P=[[x-.1,41.93],[x-.1,z-.1],[x+w+.1,z-.1],[x+w+.1,41.93]],line=(h,r,o)=>b.bar(P.map(([u,v])=>[u,TOP+h,v]),r,{smooth:false,n:6,...o})
 line(1.07,.045,{c:[BR2,BR]});line(.1,.035,{c:BR2,n:4})
 P.forEach(([u,v],i)=>{if(i===0||i===3)return;b.lathe([[.09,0],[.07,.07],[.045,.14],[.045,1],[.08,1.06],[.08,1.12],[0,1.15]],u,TOP,v,{n:8,c:[L.wall[1],BR]});b.ball(.075,u,TOP+1.2,v,{c:i%2?L.pop:L.leaf[1],gem:true})})
 for(let i=0;i<3;i++){const [u,v]=P[i],[s,t]=P[i+1],len=Math.hypot(s-u,t-v),a=Math.atan2(t-v,s-u),n=Math.round(len/.125)
  for(let j=1;j<n;j++){const q=(j/n-.5)*len,k=Math.abs(q)<.3?Math.sqrt(.09-q*q):0,X=(u+s)/2+q*cos(a),Z=(v+t)/2+q*sin(a),c=j%2?L.metal[0]:L.wall[2]||L.metal[1]
   for(const [y0,y1] of k?[[.12,.58-k],[.58+k,1.04]]:[[.12,1.04]])if(y1-y0>.03)b.bar([[X,TOP+y0,Z],[X,TOP+y1,Z]],.014,{n:3,seg:1,smooth:false,c})}
  b.at((u+s)/2,TOP+.58,(v+t)/2,a,()=>{b.ring(.3,.03,0,0,0,{c:[BR2,BR],n:18,m:4});for(let i=0;i<8;i++){const g=i*PI/4;b.box(.06,.05,.05,.345*cos(g),.345*sin(g),0,{rz:g,c:L.pop})}})}   // an open ring to look through
}
// ---- the pendulum, drawn from its axle at height 0
function rod(b){
 b.bar([[0,0,0],[0,-LEN+.5,0]],.034,{c:[BR2,CREAM],n:6});for(const y of[-1.6,-3.2,-4.8,-6.4])b.lathe([[.034,-.1],[.075,-.05],[.075,.05],[.034,.1]],0,y,0,{n:8,c:[BR2,BR]})
 b.slab([[-.5,-.52],[-.56,-.4],[-.36,-.1],[0,.12],[.36,-.1],[.56,-.4],[.5,-.52],[.4,-.42],[.24,-.2],[0,-.1],[-.24,-.2],[-.4,-.42]],.06,0,0,.16,{c:['#a8602c','#ffc67a']});b.cyl(.11,.4,0,0,.04,{c:BR,n:10,rx:PI/2})
}
function bob(b){
 b.at(0,-LEN,0,0,()=>{
  b.lathe([[0,-.24],[.25,-.21],[.4,-.09],[.43,0],[.4,.09],[.25,.21],[0,.24]],0,0,0,{n:20,rx:PI/2,c:['#1f7a6c','#8fe6c8']})
  b.ring(.43,.045,0,0,0,{c:[BR2,BR],n:24,m:5});for(let i=0;i<16;i++){const a=(i+.5)*tau/16;if(cos(a)<.9)b.box(.07,.09,.09,.49*sin(a),.49*cos(a),0,{rz:-a,c:i%2?BR:BR2})}
  // the face: a lit dial with cheeks, brows and a small round mouth
  b.cyl(.335,.03,0,-.01,-.205,{c:['#ffd27a','#fff2c8'],glow:true,n:20,rx:PI/2});b.ring(.335,.024,0,-.01,-.215,{c:BR,n:20,m:4})
  for(const q of[-1,1]){b.ball(.115,q*.135,.05,-.21,{c:'#fffdf4',detail:1,s:[1,1.12,.62]});b.ball(.05,q*.23,-.12,-.215,{c:'#ff8f8a',detail:0,s:[1.2,.7,.4]});b.bar([[q*.05,.21,-.25],[q*.14,.255,-.255],[q*.23,.215,-.24]],.017,{c:'#7a3a20',n:4,seg:3})}
  b.lathe([[0,-.02],[.055,-.01],[.06,.02],[.03,.03]],0,-.165,-.225,{n:8,rx:-PI/2,c:'#6a1f34'});b.ball(.03,0,-.18,-.25,{c:'#ff7f92',detail:0,s:[1.1,.6,.6]})
  // its back carries a wheel of its own
  toothed(b,.26,10,.04,0,0,.23,BR,BR2,2);b.lathe([[0,-.13],[.05,-.03],[.07,.03],[.03,.06]],0,-.52,0,{n:7,c:[BR2,BR]})
  // the sleeper, curled round the rod in a nightcap, one blanket and two feet over the edge
  b.at(0,.45,0,0,()=>{
   b.ball(.2,-.09,.13,.02,{detail:1,s:[1.45,.72,.95],c:['#6a4fc0','#b79bff']})
   b.lathe([[.31,-.1],[.29,.05],[.2,.17],[.06,.215],[0,.2]],-.13,.055,.01,{n:9,s:[1.05,1,.78],c:['#d43f86','#ffb27a']});for(let i=0;i<4;i++)b.ball(.03,-.31+.12*i,.2-.035*Math.abs(i-1.4),-.17,{gem:true,c:CREAM})
   for(const s of[-.08,.06])b.ball(.065,-.44,.0+s*.2,s,{detail:0,s:[1.5,.8,.9],c:'#9a7ff0'})
   b.ball(.15,.22,.13,-.07,{detail:1,s:[1.08,.92,1],c:['#8468dc','#cdb6ff']});for(const q of[-1,1])b.bar([[.22+q*.07-.035,.13,-.213],[.22+q*.07,.112,-.222],[.22+q*.07+.035,.13,-.213]],.011,{c:INK,n:3,seg:3})
   b.ball(.03,.225,.085,-.225,{c:'#ff9ab8',detail:0});b.bar([[.1,.1,-.1],[.02,.2,-.13],[-.05,.24,-.03],[.0,.24,.07]],.03,{c:'#b79bff',n:5,seg:5})
   b.lathe([[.145,0],[.15,.04],[.11,.12],[.05,.22]],.23,.2,-.05,{n:8,rz:-.35,c:['#1f8f86','#6af0d0']});b.ring(.145,.03,.23,.205,-.055,{rx:PI/2,rz:-.35,c:CREAM,n:10,m:4});b.bar([[.3,.4,-.05],[.4,.42,-.06],[.46,.3,-.07]],.032,{c:'#6af0d0',n:4,seg:4});b.ball(.045,.465,.255,-.07,{c:CREAM,detail:0})
  })
 })
}
export function buildBigTickPendulum(){const H=(ctx.P?.parts||[]).find(q=>q.kind==='pendulum');if(!H)return
 const h=H.b,x=H.x,z=H.z
 gatherStillModel('Big Tick · opening','props1',b=>{rim(b,h,TOP,5.6,'clock','tide');railing(b,h);housing(b,x,z)})
 gatherMovingModel('Big Tick · wheel','props1',[x,10.62,z+.18],b=>toothed(b,.56,12,.06,0,0,0,BR,BR2,3),(o,t)=>{o.rotation.z=-beats(t)*tau/24})
 // everything on the pendulum turns about the axle; du, dv shift a part along the swinging frame
 const hang=(o,t,u=0,v=0)=>{const a=angle(t),c=cos(a),s=sin(a);o.rotation.z=a;o.position.set(x+u*c-v*s,PY+u*s+v*c,-z)}
 gatherMovingModel('Big Tick · pendulum','props1',[x,PY,z],b=>{rod(b);bob(b)},(o,t)=>hang(o,t))
 const look=t=>cos(tau*(phase(t)+.06))                                     // a little ahead of the swing
 gatherMovingModel('Big Tick · eyes','props1',[x,PY,z],b=>{for(const q of[-1,1]){b.ball(.056,q*.135,-LEN+.045,-.272,{c:INK,detail:1,s:[1,1.1,.5]});b.ball(.016,q*.135+.018,-LEN+.07,-.302,{c:'#ffffff',gem:true})}},(o,t)=>hang(o,t,.052*look(t),-.012*Math.abs(look(t))))
 gatherMovingModel('Big Tick · breath','props1',[x,PY,z],b=>b.ball(.07,0,0,0,{c:'#bff7f0',glass:true,detail:1}),(o,t)=>{const k=.35+.65*(.5-.5*cos(t*1.5));hang(o,t,.235+.04*k,-LEN+.535-.03*k);o.position.z=-z+.24+.05*k;o.scale.setScalar(k)})
 // Brine, on his plinth: two eyes that go with the bob
 const E=[[-16,1.655,40.9],[-15.83,1.67,40.9]]
 gatherStillModel('Big Tick · Brine looks','props0',b=>{for(const [u,v,w] of E){b.ball(.075,u,v,w,{c:'#fff6dc',detail:1});b.ring(.075,.016,u,v+.012,w-.012,{c:'#42604a',n:10,m:3})}})
 for(const [u,v,w] of E)gatherMovingModel('Big Tick · Brine looks','props0',[u,v,w],b=>b.ball(.036,0,.035,-.052,{c:INK,detail:1}),(o,t)=>{o.rotation.y=.75*angle(t)/A})
 let last=null;every(t=>{const n=Math.floor(phase(t)*2-.5);if(last!==null&&n===last+1){const a=n%2?-A:A;cueAt('tap_thud',x+LEN*sin(a),PY-LEN*cos(a),z,13,.3)}last=n})
}
