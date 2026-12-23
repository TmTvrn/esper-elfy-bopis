// The open spring, all three floors: Tidekeeper with a body of rising water, the gift boat in its palm, five boats that ride a
// ring of water, the pool with its seat rim, the ramp, the root columns and the gallery edges. Plan coordinates, metres.
// Named groups inside 'spring' carry everything that may move: tide-body, tide-arm, tide-fin, tide-boats, tide-pupils, tide-head, village.
// The rays of study.eyeTest() run from (x -6..6, y 1.03..1.62, z 13.65) to the two glints at (±1.62+.15, 8.9, 23.58). Keep solid work out of them.
import {ctx} from '../core/scene-context.mjs'
import {PI,tau,sin,cos} from '../core/prop-kit.mjs'
import {builder} from '../core/lean-builder.mjs'
import {randomAt2Offset as hash} from '../core/random.mjs'
import {ramp} from '../core/colors.mjs'
import {lerp} from '../core/curves.mjs'
import {smoothPoints as smooth} from '../core/curves.mjs'
import {pave,stream} from '../style/floors-and-ceilings.mjs'
import {ring,fall} from '../render/water.mjs'
import {CZ,rad,at,GOLD,PLUM,VIOLET,LILAC,SEA,SEAT,put} from './spring/shared.mjs'
import {tidekeeper} from './spring/tidekeeper.mjs'
import {helix} from './spring/helix-ramp.mjs'
import {galleries,village} from './spring/galleries.mjs'
import {bed} from './spring/plants.mjs'

// ---------------------------------------------------------------- pool, stream, ring floor
function basin(){
 const b=builder(),n=48
 const wall=(r,y0,y1,c,o={})=>b.lathe([[r,y0],[r+(o.lean||0),y1]],0,0,CZ,{n,c})
 b.lathe([[10.62,.08],[10.62,.16],[10.42,.2]],0,0,CZ,{n,c:GOLD})
 b.lathe([[10.36,.08],[10.36,.4],[10.42,.46],[10.42,.52],[9.42,.52],[9.42,.3],[8.72,.3]],0,0,CZ,{n,c:VIOLET})     // seat rim, then the runnel
 b.lathe([[10.44,.45],[10.47,.5],[10.44,.54]],0,0,CZ,{n,c:GOLD});b.lathe([[9.44,.54],[9.4,.5]],0,0,CZ,{n,c:GOLD})
 b.lathe([[8.72,.3],[8.72,.92],[8.8,1],[8.62,1.06],[8.44,1],[8.44,.7]],0,0,CZ,{n,c:[PLUM,LILAC]});b.lathe([[8.84,.98],[8.84,1.06],[8.6,1.1]],0,0,CZ,{n,c:GOLD})
 // arches of gold and small lit gems round the seat, cushions on top
 for(let i=0;i<48;i++){const a=tau*(i+.5)/48,[x,,z]=at(a,10.4,0);b.at(x,.1,z,PI/2+a,()=>{b.bar([[-.5,0,-.02],[-.42,.2,-.02],[0,.32,-.02],[.42,.2,-.02],[.5,0,-.02]],.022,{c:GOLD,n:4,seg:10});b.ball(.055,0,.13,-.02,{c:i%2?'#ffd27a':SEA,gem:true,glow:true,s:[1,1.4,.6]})})}
 for(let i=0;i<24;i++){if([5,11,17,18].includes(i))continue;const a=tau*(i+.5)/24;for(const k of [-1,0,1]){const [x,,z]=at(a+k*.078,9.93,0);b.chamfer(.72,.09,.66,x,.565,z,{c:k?'#2a8f97':'#3aa9ab',r:.04,ry:PI/2+a+k*.078})}}
 // scalloped lip where the pool spills
 for(let i=0;i<40;i++){const a=tau*i/40,[x,,z]=at(a,8.78,0);b.at(x,.74,z,PI/2+a,()=>{b.slab([[-.5,.2],[.5,.2],[.42,.02],[0,-.16],[-.42,.02]],.06,0,0,-.02,{c:i%2?VIOLET:LILAC});b.ball(.05,0,.02,-.08,{c:GOLD})})}
 // pads and flowers on the water, and six little listeners on the rim
 for(let i=0;i<9;i++){const a=hash(i,40)*tau,r=5.2+hash(i,41)*2.4,[x,,z]=at(a,r,0),q=.42+.3*hash(i,42);b.cyl(q,.05,x,.82,z,{c:i%2?'#c9546f':'#2f9a86',n:9});b.ring(q,.03,x,.845,z,{c:i%2?'#ff9ab6':'#7fdcb0',n:9,rx:PI/2});if(i%2===0)for(let j=0;j<7;j++){const w=tau*j/7;b.ball(.14,x+.12*cos(w),.95,z+.12*sin(w),{c:j%2?'#ffb8d2':'#ff7fae',s:[.6,1.3,.6],rz:-cos(w)*.6,rx:-sin(w)*.6,detail:0})}}
 put(ctx.group(SEAT),b,{ground:false,name:'pool'})
 // Real water: the pool, the runnel it spills into, the spill itself, and four falls from the ring the boats ride.
 const tone='spring',W={group:SEAT,tone}
 ring({...W,y:.8,at:[0,CZ],r0:0,r1:8.46,speed:.3,foam:.5});ring({...W,y:.37,at:[0,CZ],r0:8.74,r1:9.42,speed:.6,foam:.12})
 for(let i=0;i<36;i++){const a=tau*(i+.5)/36,A=at(a,8.84,1.07),B=at(a,9.02,.38);fall({...W,from:A,to:B,w:1.64,speed:1.6,bow:.2})}
 for(const d of [48,132]){const a=rad(d);fall({...W,from:at(a,6.98,3.2),to:at(a,6.5,.82),w:1.2,speed:3})}
}

 // park/moves-small.mjs rocks these in the air

export function hub(){
 const was=ctx.plan;ctx.plan=true
 const circle=(r,n=64)=>Array.from({length:n},(_,i)=>{const [x,,z]=at(tau*i/n,r,0);return [x,z]})
 pave({land:'tide',level:'0',y:.078,outline:circle(14.25),holes:[circle(10.2)]})
 stream({level:'0',y:.085,path:[[-2.9,13.4],[-2.95,15.2],[-2.5,17.3],[-2.3,18.1]],w:.44})
 basin();helix();bed();galleries();tidekeeper();village()
 ctx.plan=was
}
export {hash,ramp,lerp,smooth} // forward

export {gemMaterial,Gem} from './spring/crystal.mjs' // forward
export {angleOf,slope} from './spring/shared.mjs' // forward
export {blades,leafBlade,bell} from './spring/plants.mjs' // forward
