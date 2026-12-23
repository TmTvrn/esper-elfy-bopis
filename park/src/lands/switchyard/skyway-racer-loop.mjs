// Skyway Racer Loop: a miniature die-cast racer circuit in product group S8 (level 0, x 26..35.5, z 40..52). Coordinates:
// x, height, north (plan metres). The launch table in the south-west pocket has a low kid lane (0.60 m) and a high adult
// lane (0.85 m) that merge into one vertical loop; the track climbs to a gantry over the entrance, laps overhead down the
// east side and along z 43, then dives to a catch bowl at kid height. Clear height over every walk route is 2.7 m or more.
// The ribbon is 0.5 m wide and the racers about 0.42 m, so they read from the corridor. Original racer miniatures.
import {loopField} from './painted-surfaces.mjs'
import * as T from 'three'
import {V,ctx} from '../../core/scene-context.mjs'
import {PI,HW,v3,UP,lineP,splP,X0,YB,circuit} from '../../motion/skyway-circuit.mjs'
import {C,frames,sweep,bodywork,ribbonFull,place} from './skyway-track.mjs'
import {puff,scooter,jet,angel,deckChevrons} from './skyway-racers.mjs'
import {CEIL,raceDetails} from './skyway-race-details.mjs'
import {launchDeck,marshal,meteor} from './skyway-launch.mjs'

            // ribbon half width













         // seated cleanly into S8 ceiling lid0 (y 4.40..4.59)



export default function buildSkywayRacerLoop(){
 const {put,box,beam,sign,group}=ctx
 const peoplePaint=bodywork(group('people0'),'Skyway • race marshal')
 marshal(peoplePaint);peoplePaint.finish()
 const sk=group('skyway0'),paint=bodywork(sk)
 const body=circuit(), F=frames(body), S=body.seg
 const nearest=(x,z,lo=0,hi=F.length-1)=>{let b=lo,d=1e9;for(let i=lo;i<=hi;i++){const q=F[i].p,e=(q.x-x)**2+(q.z-z)**2;if(e<d){d=e;b=i}}return b}
 const at=(tag,t)=>S[tag][0]+Math.round((S[tag][1]-S[tag][0])*t)

 // ribbon
 ribbonFull(paint,F)
 launchDeck(paint);meteor(paint)
 raceDetails(F,S,at,paint)

 // -- the launch table (SW pocket): low deck 0.60, high deck 0.85, both z 43.9..45.5 ----------------------------------------------------
 const TX0=26.7, TX1=29.0, TXM=27.85, TZ0=43.9, TZ1=45.5, PZ1=48.6
 // Painted dark contact shadow skirt grounded cleanly under the rear loop pad (flush at y=0.0825, clear of anti-slip mat & aisle x>=29.4)
 box((TX0+TX1)/2,.0825,(TZ1+PZ1)/2,TX1-TX0+.16,.004,PZ1-TZ1+.12,'#231c42')

 // Keep the low lane above the leading edge of the solid loop pad.
 box((TX0+TX1)/2,.4,(TZ1+PZ1)/2,TX1-TX0,.8,PZ1-TZ1,C.wall)
 box((TX0+TX1)/2,.835,(TZ1+PZ1)/2,TX1-TX0+.04,.06,PZ1-TZ1+.04,C.wallL)
 loopField(TX0-.02,TX1+.02,TZ1-.02,PZ1+.02,.865)                                 // the painted field on this top
 box((TX0+TX1)/2,.8,PZ1+.02,TX1-TX0,.018,.02,C.orange,0,0,0,true)
 box(TX1+.02,.8,(TZ1+PZ1)/2,.02,.018,PZ1-TZ1,C.orange,0,0,0,true)
 // kid lane ramps up onto the pad; the adult lane runs straight in. Both are short ribbons laid in the same road kit.
 {
  const lane=(pts)=>{const P=pts,Fq=frames({P,U:P.map(()=>null)});ribbonFull(paint,Fq)}
  const kid=[...lineP([27.3,.66,43.95],[27.3,.66,44.76]),...splP([[27.3,.66,44.76],[27.3,.78,45.1],[27.32,.92,45.48],[27.42,.92,45.85],[X0,YB,46.2]])]
  const adult=[...lineP([28.45,.91,43.95],[28.45,.91,45.1]),...splP([[28.45,.91,45.1],[28.2,.915,45.6],[27.8,.92,46.0],[X0,YB,46.3]])]
  lane([[27.3,.66,43.9],...kid]);lane([[28.45,.91,43.9],...adult])
  // ramp risers grounding the rising kid lane cleanly onto the low launch deck (y 0.60)
  box(27.3,.65,45.18,.3,.1,.12,C.wall)
  box(27.31,.695,45.39,.3,.19,.14,C.wall)
 }
 // Sculpted bevelled metallic launch-chute rails with glowing neon-cyan/amber guide strips & magnetic launch cradles
 for(const [x,deckY,roadY,z1,chevCol,railGlow,cradleZ] of [
   [27.3,.6,.66,44.96,C.cyanH,'#18f0ff',44.568],
   [28.45,.85,.91,45.06,C.cyanH,'#ffb824',44.692]
 ]){
  const z0=43.92, len=z1-z0, zc=(z0+z1)/2
  for(const s of [-1,1]){
   const rx=x+s*.258
   box(rx,roadY+.036,zc,.044,.082,len,C.inkL)                          // dark gunmetal chute rail body
   put('box',x+s*.236,roadY+.056,zc,.016,.032,len,C.silver,0,0,s*.45)  // bevelled metallic inner guide rail
   box(x+s*.218,roadY+.022,zc,.014,.016,len-.06,railGlow,0,0,0,true)   // continuous glowing neon-cyan / amber inner lane guide strip
   box(rx,roadY+.082,zc,.048,.022,len,C.orangeH,0,0,0,true)            // crisp glowing orange top cap lip
   for(let k=0;k<4;k++)box(rx,roadY+.042,z0+.06+k*(len-.12)/3,.058,.094,.036,C.ink) // rail stanchion clamps
   box(rx,roadY+.042,z0-.005,.06,.09,.04,C.steel)                      // front metallic entry bumper cap
   box(rx,roadY+.062,z0-.027,.034,.022,.012,railGlow,0,0,0,true)       // front entry LED pip
  }
  // Energized magnetic launch cradle coil bars seated beneath each queued miniature speeder
  for(let k=-1;k<=1;k++){
   box(x,roadY+.005,cradleZ+k*.145,.32,.008,.032,C.ink)
   box(x,roadY+.01,cradleZ+k*.145,.28,.006,.016,railGlow,0,0,0,true)
  }
  // Recessed glowing cyan/amber lane chevron inlays ahead of the timing mat (clear of racers)
  deckChevrons(place(v3(x,roadY,44.08),v3(0,0,1),UP,1),chevCol,2,.82)
 }
 // Additional clear chute deck chevrons leading into the merge
 deckChevrons(place(v3(27.3,.66,44.89),v3(0,0,1),UP,1),C.cyanH,1,.85)
 deckChevrons(place(v3(28.45,.91,45.22),v3(0,0,1),UP,1),C.amber,2,.85)
 // start gates and hooded starting-tree light housings over both lanes (all 3 GO green lamps blazing as flag drops)
 for(const [x,y,team,lamps] of [
   [27.3,.6,C.orange,['#4aff22','#66ff38','#8dff4a']],
   [28.45,.85,C.pink,['#4aff22','#66ff38','#8dff4a']]
 ]){
  // A green start. Each racer has just crossed the chequered timing mat.
  for(const side of [-1,1]){
   const px=x+side*.307
   box(px,y+.355,45.09,.068,.71,.088,C.ink)
   box(px,y+.35,45.042,.064,.62,.022,team,0,0,0,true)
   box(px-side*.036,y+.355,45.09,.016,.66,.056,C.steel)                // inner metallic gantry rail trim
   box(px,y+.02,45.09,.112,.034,.122,C.silver)                         // bolted metallic deck anchor collar
  }
  // Sculpted starting-tree light bar housing with overhanging hooded visor & individual lamp baffles
  box(x,y+.72,45.09,.72,.20,.108,C.ink)
  box(x,y+.828,45.09,.74,.024,.124,team,0,0,0,true)                    // glowing team top header cap
  box(x,y+.616,45.09,.70,.016,.116,C.silver)                           // lower metallic bezel sill
  box(x,y+.806,45.016,.49,.02,.072,C.inkL)                             // continuous hooded top brow visor
  for(let m=0;m<4;m++)box(x+(m-1.5)*.142,y+.72,45.02,.016,.145,.062,C.inkL) // vertical glare baffles
  for(let k=0;k<3;k++){
   const lx=x+(k-1)*.142
   put('post',lx,y+.72,45.036,.064,.028,.064,C.inkL,PI/2)              // recessed circular bezel ring
   put('post',lx,y+.72,45.024,.052,.024,.052,lamps[k],PI/2,0,0,true)   // blazing green GO lamp lens
   put('post',lx,y+.72,45.014,.024,.012,.024,'#e6ffbf',PI/2,0,0,true)  // white-hot LED pinpoint core
   box(lx,y+.778,45.002,.108,.015,.04,C.ink)                           // individual hooded eyebrow cap
  }
  // Tidy compact chequered racing badges flanking the outer corners (clear of the 3 hooded lamps)
  for(const side of [-1,1])for(let i=0;i<2;i++)for(let j=0;j<2;j++)
   box(x+side*(.285+.036*i),y+.70+j*.036,45.032,.034,.034,.014,(i+j)%2?team:C.white)
  for(let i=0;i<6;i++)for(let j=0;j<2;j++)
   box(x+(i-2.5)*.062,y+.069,44.26+j*.062,.062,.006,.062,(i+j)%2?C.ink:C.white)
 }

 // -- the racers, frozen mid-lap -------------------------------------------------------------------------------------------------------
 const mount=(i,fn,s=1,lift=.05,roll=0)=>{const q=F[i];fn(place(q.p.clone().addScaledVector(q.u,lift),q.f,q.u,s),paint,1)}
 const mountXZ=(x,z,lo,hi,fn,s=1,lift=.05)=>mount(nearest(x,z,lo,hi),fn,s,lift)
 mount(at('loop',.5),puff,1.08,.038)                       // Turbo Puff upside down at the loop apex
 // on the table: Dirt Angel takes a half-length lead over Pitlane Puff
 puff(place(v3(27.3,.647,44.568),v3(0,0,1),UP,1.24),paint)
 angel(place(v3(28.45,.898,44.692),v3(0,0,1),UP,1.19),paint)
 mount(at('climb',.45),angel,1.15,.04)                        // Dirt Angel on the climb
 mountXZ(32.4,51.4,S.gantry[0],S.gantry[1],scooter,1.2,.04)   // Zoomkin on the gantry crown
 mountXZ(33.0,51.4,S.gantry[0],S.gantry[1],jet,1.15,.0)       // Cloud Racers jet over the entrance
 mount(at('east',.85),jet,1.1,0)                            // second jet down the east side
 mount(at('south',.55),scooter,1.2,.04)                       // Zoomkin on the south leg
 mount(at('dive',.5),(K,p)=>puff(K,p,2),1.08,.008)                           // Turbo Puff dives to the pit

 // Luminous kinetic speed-streak wake ribbons hugging the track behind launching & climbing racers (0 extra draw calls)
 {
  const wake=(i0,len,c0,c1)=>{
   const pts=[]
   for(let k=0;k<len;k++){
    const q=F[Math.max(0,i0-k)]
    pts.push(q.p.clone().addScaledVector(q.u,.12).toArray())
   }
   if(pts.length>2)paint.glowRibbon(pts,.055,.006,c0,c1,F[i0].u)
  }
  wake(at('loop',.5),8,'#ffe866','#ff4818')
  wake(at('climb',.45),9,'#ff66c8','#ffb81c')
  wake(at('climb',.864),9,'#24f0ff','#ffe866')
 }

 // A low finned sprinter on the reverse curve, and a long streamliner on the climb.
 for(const [i,color,long] of [[at('south',.925),C.lime,false],[at('climb',.864),'#2656ef',true]]){
  const {p,f,u}=F[i],K=place(p,f,u,1),pt=K.point
  K('round',0,.112,0,long?.56:.46,.145,.246,color)
  K('round',-.022,.162,0,.243,.126,.211,'#142041')
  for(const side of [-1,1]){
   if(long)paint.rod(pt(-.182,.114,.079*side),pt(-.68,.114,.079*side),.018,'#fff275',.002,'#ff6a18',5,true,0)
   else K('tri',-.156,.141,.096*side,.142,.092,.02,C.amber,false,0,0,.44)
   for(const u of [-.14,.141]){
    paint.rod(pt(u,.063,side*.094),pt(u,.063,side*.141),.062,C.ink)
    paint.rod(pt(u,.063,side*.142),pt(u,.063,side*.148),.034,C.silver)
   }
  }
 }

 // -- the viaduct under the low parts of the climb and the dive (solid, so nobody walks under it) -------------------------------------
 {
  const colA=[C.wall,'#4a3f7d']
  const slab=(i0,i1)=>{
   let acc=0,last=F[i0].p,n=0
   for(let i=i0;i<=i1;i++){
    acc+=F[i].p.distanceTo(last);last=F[i].p
    if(acc<.45&&i!==i0)continue
    acc=0
    const q=F[i],h=q.p.y-.12;if(h<.12||h>2.45)continue
    const yaw=Math.atan2(q.f.x,-q.f.z)
    put('box',q.p.x+q.r.x*.15,h/2,q.p.z+q.r.z*.15,.074,h,.118,'#584890',0,yaw,0)
    put('box',q.p.x,h/2,q.p.z,.3,h,.5,colA[(n++)%2],0,yaw,0)
   }
  }
  slab(S.climb[0]+4,S.climb[1]-6);slab(S.dive[0],S.dive[1]-4)
  // loop pad A-frame / portal strut collars gripping the outer underside, grounded on the loop pad (y 0.865)
  {
   // North flank (t=0.25): angled A-frame grounded on the loop pad, clear of the climb ribbon
   const qN=F[at('loop',.25)], sN=qN.p.clone().addScaledVector(qN.u,-.125)
   let [aN,bN]=[-1,1].map(s=>sN.clone().addScaledVector(qN.r,s*(HW+.055)))
   if(aN.x>bN.x)[aN,bN]=[bN,aN]
   beam(aN.toArray(),bN.toArray(),.024,C.silver)
   box(sN.x,sN.y,sN.z,.56,.09,.05,C.ink)
   const fN=[[27.18,.865,48.46],[28.08,.865,48.46]]
   beam(fN[0],aN.toArray(),.022,C.silver);beam(fN[1],bN.toArray(),.022,C.silver)
   beam([(fN[0][0]+aN.x)/2,(fN[0][1]+aN.y)/2,(fN[0][2]+aN.z)/2],[(fN[1][0]+bN.x)/2,(fN[1][1]+bN.y)/2,(fN[1][2]+bN.z)/2],.018,C.silver)
   for(const [fx,fy,fz] of fN)box(fx,fy+.015,fz,.12,.03,.12,C.ink)
   // South flank (t=0.75): splayed portal frame straddling the merging lanes on the loop pad
   const qS=F[at('loop',.75)], sS=qS.p.clone().addScaledVector(qS.u,-.125)
   const topW=[27.22,sS.y,sS.z], topE=[28.42,sS.y,sS.z]
   const fS=[[27.05,.865,46.08],[28.55,.865,46.08]]
   beam(topW,topE,.024,C.silver)
   box(sS.x,sS.y,sS.z,.56,.09,.05,C.ink)
   beam(fS[0],topW,.022,C.silver);beam(fS[1],topE,.022,C.silver)
   for(const [fx,fy,fz] of fS)box(fx,fy+.015,fz,.12,.03,.12,C.ink)
  }
  const PIT=[26.62,50.55]
  box(PIT[0],.22,PIT[1],1.0,.44,.9,C.wall);box(PIT[0],.455,PIT[1],1.06,.05,.96,C.wallL)
  put('half',PIT[0],.47,PIT[1],.78,.22,.7,C.orange,0,0,PI)
  put('half',PIT[0],.455,PIT[1],.62,.1,.56,C.ink)
  sign('Pit',PIT[0]+.51,.26,PIT[1],.65,.18,C.wall,PI/2,C.yellow)
  puff(place(v3(PIT[0],.56,PIT[1]),v3(1,0,0),UP,1.05),paint,3)
 }

 // -- hangers, posts and the entrance sign -----------------------------------------------------------------------------------------------
 // Paired ceiling hangers embed cleanly into the S8 ceiling lid (y 4.40), stepping clear of banked walls before rising.
 const hang=i=>{
  const {p,r,u}=F[i],saddle=p.clone().addScaledVector(u,-.125)
  const [a,b]=[-1,1].map(side=>saddle.clone().addScaledVector(r,side*(HW+.055)))
  place(p,F[i].f,u,1)('box',0,-.15,0,.162,.084,.695,'#ff6415')
  beam(a.toArray(),b.toArray(),.024,C.silver)
  for(const side of [-1,1]){
   const edge=side<0?a:b
   const lug=u.y>0?p.clone().addScaledVector(u,.15).addScaledVector(r,side*(HW+.055)):edge
   if(u.y>0)beam(edge.toArray(),lug.toArray(),.018,C.silver)
   const tx=Math.max(26.14,Math.min(35.36,lug.x)),tz=Math.max(40.14,Math.min(51.86,lug.z))
   beam(lug.toArray(),[tx,CEIL,tz],.018,C.silver)
   put('post',tx,4.39,tz,.042,.04,.042,C.ink)
  }
 }
 hang(at('loop',.5))
 for(const x of [31.8,33.55])hang(nearest(x,51.4,S.gantry[0],S.gantry[1]))
 hang(at('climb',.86));hang(at('climb',.96))
 hang(at('ne',.5))
 hang(at('se',.5))
 for(const x of [32.6,30.4,28.9,27.45])hang(nearest(x,43.0,S.south[0],S.south[1]))
 hang(at('sw',.5))
 hang(nearest(26.3,44.35,S.dive[0],S.dive[1]))
 for(const z of [50.0,48.1,46.2,44.3]){   // slim tapered cantilever pylons in the free perimeter strip behind S8/W
  const q=F[nearest(34.8,z,S.east[0],S.east[1])],armY=q.p.y-.125,h=armY-.16
  box(35.32,.12,q.p.z,.16,.08,.22,C.wall)
  put('flute',35.32,.16+h/2,q.p.z,.062,h,.062,C.ink)
  beam([35.32,armY,q.p.z],[34.56,armY,q.p.z],.038,C.ink)
  box(34.8,armY+.012,q.p.z,.54,.026,.1,C.silver)
  beam([35.32,armY-.44,q.p.z],[34.84,armY-.02,q.p.z],.024,C.silver)
  // Crisp bright-orange cantilever knee-brace accent (y >= 2.25 m, over S8/W)
  beam([35.28,armY-.46,q.p.z],[34.78,armY-.04,q.p.z],.028,C.orangeH)
  box(34.8,armY-.032,q.p.z,.58,.038,.125,C.orangeH)
 }

 // maintenance access: a cage-free service ladder up the rear of the east pylon at z 50.24, landing on the cantilever arm, with a hatch plate and lamp
 {
  const q=F[nearest(34.8,50.0,S.east[0],S.east[1])],top=q.p.y-.125
  for(const x of [35.2,35.34])box(x,top/2,50.24,.03,top,.03,C.steel)
  for(let y=.3;y<top-.1;y+=.26)box(35.27,y,50.24,.16,.026,.026,C.silver)
  box(35.2,top+.012,50.1,.3,.026,.4,C.orangeH,0,0,0,true)
  box(35.27,top+.5,50.24,.3,.07,.07,C.yellow,0,0,0,true)
  box(35.2,.085,50.24,.3,.005,.3,C.shadowD)
 }
 // -- the floor pit-lane strip: luminous yellow-green dashes by day & brighter at night (flush, walkable) -------------------------------
 const STRIP=[[31.75,52.0],[31.75,44.4],[29.4,44.4]]
 const stripBoxes=(lit,g)=>{
  const bx=(x0,z0,x1,z1)=>{const L=Math.hypot(x1-x0,z1-z0),n=Math.floor(L/.45);for(let i=0;i<n;i++){const t=(i+.5)/n,x=x0+(x1-x0)*t,z=z0+(z1-z0)*t;
    const alongZ=Math.abs(z1-z0)>Math.abs(x1-x0);
    if(!lit)put('box',x,.085,z,alongZ?.24:.34,.008,alongZ?.34:.24,'#1c1736',0,0,0,false)
    put('box',x,lit?.092:.089,z,alongZ?.2:.3,.01,alongZ?.3:.2,lit?'#d8ff3a':'#c4f022',0,0,0,true)}}
  for(let k=0;k<STRIP.length-1;k++)bx(...STRIP[k],...STRIP[k+1])
 }
 stripBoxes(false)
 paint.finish()
 // night layer
 const night=group('night0')
 stripBoxes(true)
 // lit lane strips: a continuous orange and cyan edge light the whole way round, dashed lime centre line, glowing underside on the gantry
 for(const sg of [1,-1])sweep(night,F,[[sg*(HW-.065),.072],[sg*(HW-.015),.072]],sg>0?C.orange:C.cyan,{lit:true})
 sweep(night,F,[[-.02,.012],[.02,.012]],C.lime,{lit:true,mask:i=>(i>>2)%3!==2})
 {
  let acc=0,last=F[0].p
  for(let i=0;i<F.length;i++){
   acc+=F[i].p.distanceTo(last);last=F[i].p
   if(acc<.7)continue;acc=0
   const q=F[i]
   if(q.p.y<2.5)continue
   const p=q.p.clone().addScaledVector(q.u,-.14);put('box',p.x,p.y,p.z,.34,.03,.2,C.cyan,0,Math.atan2(q.f.x,-q.f.z),0,true)
  }
 }
 for(const [x,y,z,c,pw,range] of [[33.2,2.4,51.0,'#ffd7a0',3.2,6],[28.3,1.4,46.0,'#c8b2ff',2.6,4],[28.0,.7,43.6,'#ffd7a0',1.6,3.2]]){
  const l=new T.PointLight(c,pw,range,2);l.position.copy(V(x,y,z));night.add(l)
 }
 box(33.0,3.54,51.62,2.5,.03,.08,C.yellow,0,0,0,true)
}
export {circuit} from '../../motion/skyway-circuit.mjs' // forward
