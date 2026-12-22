// Pipe Row and the Lagoon: the settling run, the filter wheel that turns, and the pool of clean water.
import * as T from 'three'
import {builder,solid,lit,PI,tau,sin,cos} from './kit.mjs'
import {hero} from './land-loop.mjs'
import {ribbon,pool,fall} from './water.mjs'
import {every} from './clock.mjs'
import {ctx,V} from '../model.mjs'
const Y=.08, CU='#c0713c', DK='#5b3a2a', IRON='#34303f', GOO='#b4f53a', BRASS='#f0a12b', JADE='#3fd6a4'
function run(b){
 // Trough along the Sluice wall, z 20.4 to 29: green at the inlet, clear at the far end.
 b.at(-27.54,Y,24.7,0,()=>{
   for(const s of [-1,1])b.chamfer(.16,.5,8.6,s*.38,.25,0,{c:[DK,CU],r:.04});for(const s of [-1,1])b.chamfer(.92,.5,.16,0,.25,s*4.22,{c:[DK,CU],r:.04})
   b.box(.7,.1,8.4,0,.08,0,{c:IRON});for(const s of [-1,1])b.box(.2,.05,8.64,s*.38,.52,0,{c:BRASS,bevel:.015})
   for(let i=0;i<7;i++){const z=-3.9+i*1.3;b.box(.9,.07,.1,0,.47,z,{c:BRASS});for(const s of [-1,1])b.ball(.045,s*.4,.56,z,{c:CU,detail:0})}
   for(let i=0;i<9;i++)b.ball(.035,.47,.28,-4+i,{c:BRASS,detail:0})
   // inlet elbow and its hand wheel
   b.bar([[-.1,2.6,-4.05],[-.1,1.5,-4.05],[-.05,1.05,-3.9],[0,.8,-3.6]],.13,{c:CU,n:8,seg:12});for(const y of [2.4,1.6])b.cyl(.19,.08,-.1,y,-4.05,{c:BRASS,n:8});b.cyl(.09,.3,0,.66,-3.5,{c:GOO,glow:true,n:7})
   b.cyl(.03,.35,.18,1.9,-4.05,{c:IRON,n:6,rz:PI/2});b.ring(.2,.03,.36,1.9,-4.05,{c:'#e8482f',ry:PI/2,n:14});for(let i=0;i<3;i++)b.box(.03,.36,.03,.36,1.9,-4.05,{c:'#e8482f',rx:i*PI/3})
 })
 // Pool of clean water at the Lagoon arch.
 b.at(-27.3,Y,40.45,0,()=>{
   for(const s of [-1,1]){b.chamfer(.2,.5,2.7,s*.6,.25,0,{c:['#1f7f83',JADE],r:.05});b.chamfer(1.4,.5,.2,0,.25,s*1.25,{c:['#1f7f83',JADE],r:.05});b.box(.26,.06,2.76,s*.6,.52,0,{c:'#e0a34a',bevel:.02});b.box(1.46,.06,.26,0,.52,s*1.25,{c:'#e0a34a',bevel:.02})}
   b.box(1.1,.08,2.4,0,.06,0,{c:'#145c66'})
   b.bar([[-.62,1.9,-.9],[-.35,1.95,-.75],[-.1,1.75,-.55],[-.02,1.45,-.5]],.08,{c:'#e0a34a',n:7,seg:10});b.lathe([[.05,.42],[.06,.9],[.045,1.45]],-.01,0,-.5,{c:'#c8fff4',n:7,glow:true})
   for(let i=0;i<5;i++)b.ball(.09,-.4+.2*i,.12,.5+.12*(i%2),{c:['#ff8fb0','#ffd27a','#7d62ad',JADE,'#39d8e6'][i],gem:true,glow:i%2===0})
 })
 // The filter house: axle block, chute and catch tray for the wheel.
 b.at(-22.4,Y,24.2,0,()=>{
   for(const s of [-1,1])b.slab([[-.34,0],[.34,0],[.13,2.1],[-.13,2.1]],.1,0,0,s*.36,{c:[IRON,DK]});b.cyl(.14,.95,0,2.02,0,{c:BRASS,n:10,rx:PI/2})
   b.chamfer(3.2,.3,.85,0,.15,0,{c:[IRON,DK],r:.05});b.box(3.0,.04,.6,0,.31,0,{c:'#7fe0b0',glow:true})
   b.bar([[-1.95,4.3,.3],[-1.6,4.2,.1],[-1.25,3.85,0]],.15,{c:CU,n:8,seg:8});b.cyl(.2,.1,-1.9,4.28,.28,{c:BRASS,n:8,rz:PI/2-.2});
 })
}
function wheel(){
 const b=builder(),R=1.52
 for(const z of [-.22,.22]){b.ring(R,.05,0,0,z,{c:CU,n:32,m:6});b.ring(R*.62,.03,0,0,z,{c:BRASS,n:24,m:5});for(let i=0;i<8;i++){const a=i*tau/8;b.box(.07,R,.05,-sin(a)*R/2,cos(a)*R/2,z,{c:i%2?DK:CU,rz:a})}}
 b.cyl(.24,.62,0,0,0,{c:BRASS,n:12,rx:PI/2});b.cyl(.12,.7,0,0,0,{c:'#e8482f',n:8,rx:PI/2})
 for(let i=0;i<16;i++){const a=i*tau/16,x=-sin(a)*R,y=cos(a)*R;b.box(.3,.05,.46,x,y,0,{c:DK,rz:a+PI/2+.35});b.box(.2,.06,.36,x*.97,y*.97,0,{c:i%2?GOO:'#7fe0b0',glow:true,rz:a+PI/2+.35})}
 const out=b.done(false),g=ctx.group('props0'),o=new T.Group()
 for(const [k,m] of [['solid',solid],['glow',lit]]){const q=new T.Mesh(out[k],m);q.name='Pipe Row · filter wheel '+k;o.add(q)}
 o.position.copy(V(-22.4,Y+2.02,24.2));o.userData.plan=true;g.add(o)
 every(t=>{o.rotation.z=-t*.35})
}
export function frontPipe(){
 hero('Pipe Row · water works','props0',run);wheel()
 // Green goo at the inlet, clear water by the far end; the pool under the Lagoon arch is clean.
 ribbon({level:'0',y:Y+.42,path:[[-27.54,20.6],[-27.54,25]],w:.6,speed:.5,tone:'goo'});ribbon({level:'0',y:Y+.42,path:[[-27.54,25],[-27.54,28.8]],w:.6,speed:.5,tone:'tide'})
 pool({level:'0',y:Y+.42,outline:[[-27.8,39.3],[-26.8,39.3],[-26.8,41.6],[-27.8,41.6]],tone:'lagoon',flow:[0,.12],foam:.08})
 fall({level:'0',from:[-23.6,Y+3.7,24.2],to:[-23.6,Y+.34,24.2],w:.34,tone:'goo'})
}
