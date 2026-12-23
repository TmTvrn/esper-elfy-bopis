// The leaning rock cliff on the screen face with its specimen ledges, paving and lanterns, and the stepped arch at the east
// exit with two Shardling hatchlings.
import * as T from 'three'
import {V,ctx,cos,sin} from '../../core/scene-context.mjs'
import {slateWall} from '../../building/dig-paintings.mjs'
import {randomAt} from '../../core/random.mjs'
import {Y0,ROCK,ROCK2,pool,disc} from './understone-kit.mjs'
import {createShardlings} from './understone-shardlings.mjs'

const PI=Math.PI

export function buildNorthCliff(cave){
 const {put,pad,groups}=ctx
 const {B,slab,seam,rock,lean,quad,shTri,shadowDisc,shadowStrip,glowDisc,glowCone,join,basaltJoin,fan,slate,teal,mint,gold,fire,grape,candy,orchid,iron,plane,west,ring,shard,crag}=cave
 // ===== North mass: rock cladding on the west face of the screen (x -4.1), beyond the SD/E run (z 59.25..61.25). It leans out
 // at the top so the cliff reads as one overhanging face with the mouth cut into its south end.
 const NR=[[.55,0],[.45,.04],[.5,.1],[.4,.16],[.5,.22],[.45,.3],[.4,.38],[.45,.44]]
 let yn=Y0
 NR.forEach(([t,out],i)=>{
   const x0=Math.max(i>=4?-4.9:-5.3,-4.72-out*.5-randomAt(i+50)*.18)   // above y 3 stay east of -4.9: the Fossil Dig head hangs just west
   const z1=65.6-i*.35-randomAt(i+60)*.4
   slab(x0,-4.1,61.35,z1,yn,t,rock(i+40),.05)
   seam(x0,-4.1,61.35,z1,yn+t)
   yn+=t
 })
 // upper strata (4.0 to 4.7) tie it to the roof crest, which keeps clear of the S5 ceiling
 slab(-4.9,-4.1,61.35,63.9,yn,.28,rock(70))
 for(const [x,z,h,r] of [[-4.95,62.3,.55,.7],[-4.9,64.3,.45,.55],[-5.15,61.9,.4,.45],[-4.9,65.7,.3,.4]])
   put('stone',x,Y0+h*.5,z,r,h,r,rock(Math.floor(z*3)),.2,randomAt(z)*3,.1)
 // three leaning slabs, the reference's wide irregular arch: they lean against the cliff beside the run
 lean(-5.05,1.05,63.0,.18,2.0,1.1,ROCK[2],0,0,.22)
 lean(-5.0,.85,64.5,.18,1.6,.95,ROCK[1],0,.2,-.18)
 lean(-4.95,.7,65.6,.16,1.3,.8,ROCK[3],0,-.1,.28)

 crag(plane(-5.903,.081,56.914),1.12,2.705,4,6,5,basaltJoin)
 crag(plane(-3.87,.081,56.911),.276,2.62,2,7,16,basaltJoin)
 crag(plane(-4.129,2.314,56.926),1.78,.398,6,2,69,basaltJoin)
 crag(plane(-4.93,.084,56.913),.983,.355,4,2,55,basaltJoin)
 crag(west(-4.538,.082,61.32),1.28,2.66,3,6,82)
 crag(west(-4.561,1.64,60.074),.794,1.056,3,4,43)
 crag((u,v,d)=>[-4.7-u,.086+v,61.337-d],2.305,2.615,5,5,5)
 slateWall(-7.2,-5.36,.1,2.5,61.28)                                              // painted slate in the plain recess behind the counter
 // Bespoke cantilevered mineral specimen ledges & 5-spike multi-hue crystal clusters
 // Strictly outside z in [57.0, 60.0] and well clear of the Fossil Dig skull.
 const specimenLedges=[
   [-5.974,1.845,56.89,.28,false,'#3cf0df',teal,mint,grape,candy],     // south upper teal/amethyst
   [-6.22,.44,56.85,.34,false,'#ee4cff',grape,orchid,orchid,candy],    // south lower magenta outcrop
   [-5.10,1.34,61.18,.31,true,'#3cf0df',teal,mint,grape,candy],        // north lower cyan/violet shelf
   [-5.16,2.20,61.18,.29,true,'#ff4ce6',grape,orchid,orchid,candy]     // north upper magenta shelf
 ]
 for(const [x,y,z,size,isNorth,gCol,p0,t0,p1,t1] of specimenLedges){
   const q=isNorth?west(x,y,z):plane(x,y,z)
   // Sculpted 2-tier cantilevered angular basalt-violet specimen bracket
   const topL=ring((u,v,d)=>q(u,v-.035,d),.24,.055,.065,6)
   const botL=ring((u,v,d)=>q(u,v-.17,d),.14,.04,-.045,6)
   join(botL,topL,slate,slate)
   fan(q(0,-.02,.04),topL,slate,'#6b3469')
   // Five fanned faceted crystal spikes (tall center + asymmetric flankers + front chips)
   const spikes=[
     [-.68,.78,.20,p1,t1,-.02],
     [-.34,1.12,.22,p0,t0,.01],
     [.02,1.42,.25,p0,t0,.03],
     [.38,1.06,.21,p1,t1,.01],
     [.70,.72,.18,p0,t0,-.02]
   ]
   for(const [sx_,sy_,sr,pal,tip,hd] of spikes){
     shard(q,sx_*size*.18,-.02,sx_*size*.76,sy_*size,sr*size,hd,pal,tip,5)
   }
   glowDisc((u,v,d)=>q(u,v+size*.52,d),size*1.15,size*1.2,.05,gCol,.22,gCol,.07,12)
 }
 // Long, staggered paving joints, brass riveted edge rails, and flush inspection cover.
 pad([-6.95,57.05,3.0,2.95],Y0+.005,.012,'#2c2035')
 const tile=['#31223d','#4d3756','#3f2c4b','#352341','#503759']
 for(let i=0;i<8;i++)for(let j=0;j<4;j++){
   const x=-7.64+i*.772,z=56.99+j*.761
   const p=(u,v)=>[x+u,.099,z+v]
   const a=.012+.12*randomAt(i*31+j),b=.023+.09*randomAt(i+j*13+70)
   const row=[[a,.006],[.765-b,.006],[.765,b],[.765,.755-a],[.765-a,.755],[b,.755],[.007,.755-b],[.007,a]].map(([u,v])=>p(u,v))
   const c=tile[(i+j*3)%tile.length]
   fan(p(.375,.382),row,[c],tile[(i*3+j)%tile.length])
   quad(row[0],row[1],p(.762-b,.012),p(a,.012),'#6f4e68',c)
 }
 for(const z of [57.075,59.195]){
   B(-4.671,.101,z,5.84,.002,.034,'#c97b3f',0,0,0,true)
   for(let r=0;r<15;r++)B(-7.42+r*.39,.103,z,.018,.002,.018,'#ffe8a1',0,0,0,true)
 }
 B(-4.531,.101,58.123,.505,.003,.385,'#a46633')
 B(-4.531,.102,58.123,.478,.003,.358,'#e0a55e')
 B(-4.531,.104,58.123,.432,.002,.314,'#352542')
 for(const x of [-4.701,-4.361])for(const z of [58.01,58.236])B(x,.105,z,.022,.002,.022,'#ffe8a1',0,0,0,true)
 // Painted contact shadows grounding walls, benches, pedestal, boulders, and rock fin (zero obstruction)
 shadowStrip(-7.15,-3.65,56.82,57.32,.1004,.58)
 shadowStrip(-3.65,-1.00,57.02,57.88,.1004,.56)
 shadowStrip(-5.26,-4.58,59.24,58.88,.1004,.54)                                 // UNDERSTONE south end shadow
 shTri([-5.22,.1004,59.22],[-5.22,.1004,61.28],[-5.72,.1004,61.28],'#0c0518',.58,'#0c0518',.58,'#0c0518',0)
 shTri([-5.22,.1004,59.22],[-5.72,.1004,61.28],[-5.72,.1004,59.22],'#0c0518',.58,'#0c0518',0,'#0c0518',0)
 shadowStrip(-4.58,-3.72,60.02,59.58,.1004,.48)
 shadowDisc(-4.44,.1005,56.86,.56,.42,.64)                                      // induction coupler pedestal
 shadowDisc(-2.55,.1005,57.42,1.15,.52,.58)                                     // east workshop bench
 shadowDisc(-1.22,.1005,59.68,.72,.68,.55)                                      // east bend rock fin
 shadowDisc(-4.53,.1004,58.12,.32,.25,.28)                                      // floor hatch seam
 for(const [bx,bz,br] of [[-7.0,56.5,.55],[-6.1,56.62,.58],[-5.2,56.6,.42],[-3.94,56.6,.42],[-1.24,56.58,.44]]){
   shadowDisc(bx,.1005,bz,br,br*.82,.52)
 }
 for(const [x,z,r] of [[-7.5,58.3,1.45],[-5.6,58.3,1.2],[-2.6,58.8,1.25]]){
   const glow=new T.Mesh(disc,pool())
   glow.rotation.x=-PI/2;glow.position.copy(V(x,Y0+.027,z));glow.scale.setScalar(r)
   groups.cave0.add(glow)
 }
 // Neck, spun shade, copper rim, protective iron cage ribs, cut-glass drop & warm glow halo/cone.
 function lantern(x,y,z,top,coneBot=.95,coneR=.92){
   const p=(u,v,d)=>[x+u,y+d,z+v]
   const section=(r,h)=>ring(p,r,r,h,8)
   let prev=section(.031,top-y)
   for(const [r,h,c] of [[.031,.133,gold],[.079,.098,iron],[.079,.069,gold],[.168,.002,iron],[.168,-.016,gold],[.062,.009,fire],[.058,-.058,['#fffed1']],[.024,-.108,fire]]){
     const here=section(r,h)
     join(prev,here,c,c)
     prev=here
   }
   fan(p(0,0,-.12),prev,fire,'#fff8c9')
   // Four slim forged-iron lamp guard cage ribs around the glowing drop
   for(let i=0;i<4;i++){
     const a=i*PI/2+.38,cx=cos(a),cz=sin(a)
     quad(p(.082*cx,.082*cz,-.012),p(.088*cx,.088*cz,-.012),p(.052*cx,.052*cz,-.118),p(.046*cx,.046*cz,-.118),'#1e1328','#3a2540')
   }
   // Warm barn-lantern additive bulb halo (both east-west & north-south planes) + soft downward light cone
   glowDisc((u,v,d)=>[x+d,y-.06+v,z+u],.38,.36,0,'#ffcc55',.38,'#ff7a18',.12,14)
   glowDisc((u,v,d)=>[x+u,y-.06+v,z+d],.38,.36,0,'#ffcc55',.32,'#ff7a18',.10,14)
   glowCone(x,y-.04,z,.14,coneBot,coneR,'#ffaa33',.115,12)
 }
 lantern(-5.981,2.304,56.808,2.665,.65,.88)
 lantern(-4.897,2.265,59.462,2.646,1.08,1.02)
 lantern(-2.581,2.273,57.448,2.717,.88,1.05)
 function hose(points){
   for(let i=1;i<points.length;i++){
     const a=points[i-1],b=points[i]
     const line=(t)=>a.map((v,j)=>v+t*(b[j]-v))
     const span=(t,u,r,c)=>{
       const v=V(...line(u)).sub(V(...line(t))),q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),v.clone().normalize())
       B(...line((t+u)/2),r,v.length(),r,c,q)
     }
     span(-.025,1.025,.048,'#241934')
     span(.155,.265,.067,'#ff7825')
   }
 }
 hose([[-6.49,2.695,60.07],[-5.71,2.494,60.135],[-5.18,2.456,60.06],[-4.897,2.58,59.462],[-4.61,2.67,59.377],[-4.21,2.68,59.22]])
 hose([[-6.19,2.724,57.443],[-5.487,2.673,57.585],[-4.749,2.695,57.348],[-4.001,2.686,57.235],[-3.646,2.665,57.34],[-3.256,2.497,57.346],[-2.564,2.414,57.442]])
}

export function buildExitBend(cave){
 const {B,rock,quad,glowDisc,slate,plane,west,crag}=cave
 const {crawler,pocket}=createShardlings(cave)
 // ===== The bend & stepped strata arch framing the tunnel exit toward the illuminated workshop beyond.
 // Rock fin stands inside S5 (x -1.46..-0.84), shuts only the north end of the sightline, leaving z 57.0..58.5 open.
 const th=PI/2-.4, FX=-1.15, FZ=59.8, FT=.34   // FZ was 59.25; moved north to clear the art3 Amber Forge (z to 58.8)
 let yf=Y0
 ;[.5,.4,.55,.35,.5,.45].forEach((t,i)=>{
   B(FX,yf+t/2,FZ,1.6,t,FT,rock(i+110),0,th,0)
   yf+=t
 })
 // Faceted stepped strata pilasters & corbel arch framing the east exit (strictly outside z in [57.0, 60.0], y >= 2.67)
 crag(plane(-.98,.082,56.905),.48,2.58,2,6,112)
 crag(west(-1.24,.082,60.82),.76,2.58,2,6,128)
 for(const [sy,sx0,sx1,sh] of [[2.28,-1.44,-1.02,.18],[2.46,-1.52,-.96,.20]]){
   B((sx0+sx1)/2,sy+sh/2,56.82,sx1-sx0,sh,.26,ROCK2[3])
 }
 // Stepped amethyst-slate soffit arch chevron framing the east exit lip (y >= 2.67 -> >= 2.59 m clear headroom)
 for(let i=0;i<5;i++){
   const za=57.02+i*.59,zb=za+.56
   const yOff=i===2?.04:i===1||i===3?.02:0
   quad([-1.46,2.675+yOff,za],[-1.46,2.675+yOff,zb],[-.96,2.725+yOff,zb],[-.96,2.725+yOff,za],slate[i%slate.length],slate[(i+2)%slate.length])
 }
 // Warm golden-amber bounce light spilling in from the illuminated workshop beyond the tunnel exit
 glowDisc((u,v,d)=>[-.82+d,1.48+v,58.35+u],1.35,1.25,0,'#ffcf78',.22,'#ff9a38',.07,16)
 glowDisc((u,v,d)=>[-1.08+u,.106+d,58.35+v],.85,.95,0,'#ffc564',.16,'#ff8c2e',.04,14)

 // Two expressive Shardling hatchlings flanking the glowing bend geode (footprint stays inside the old fin).
 const fin=(u,v,d)=>{
   const depth=FT/2+.068+d
   return [FX+cos(th)*u*.716-sin(th)*depth,1.42+v*1.134,FZ+sin(th)*u*.716+cos(th)*depth]
 }
 pocket(fin,false)
 const hatch=(h,z)=>(u,v,d)=>[-1.621-.405*u-d,h+v,z-u]
 crawler(hatch(1.916,59.448),.215,.19)
 crawler(hatch(.831,59.467),.29,-.18)
}
