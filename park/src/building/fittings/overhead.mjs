// What hangs under the ceilings: light strips by district and the hanging pieces of single rooms.
import {ctx,cos,sin} from '../../core/scene-context.mjs'
import {buildPondCeiling} from '../../props/washroom-fixtures.mjs'
import {digSieve} from './dig-sieve.mjs'
import {ink,brass,ivory,jewel,seats,tint} from './shared.mjs'
import {figureVault} from './figure-vault.mjs'
import {choir} from './crystal-choir.mjs'
import {paperHouses} from './paper-houses.mjs'
import {tau} from '../../core/math.mjs'
import {C} from '../../core/planting.mjs'
import {default as D} from '../../../data/modelled-rooms.json'

export function scenic(){
 const {group,box,sign,put,tube,beam}=ctx
 group('details0')
 // Give each district its own ceiling. Keep the main shopping aisles clear below 3.4 m.
 for(let [k,r] of Object.entries(D.rooms)){
    const [x,z,w,d]=r.b,[a,e,f]=D.palette[r.p],y=D.levels[r.level],u=x+w/2,v=z+d/2
    ctx.own=k
    group('details'+r.level)
    if(k==='L1'||k==='S3'||k==='A4'||ctx.P.rooms[k]?.off?.includes('strips'))continue
    if(k.startsWith('WC')||k.startsWith('REED')){
       buildPondCeiling(u,y,v,r.level,k.startsWith('REED'))
       continue
    }
    // Keep the spine and builder suspension clear of the ceiling lights.
    if(k==='SD'||k==='G1'){
      for(const edge of [z+.9,z+d-.9])box(u,y+r.h-.145,edge,w*.88,.095,.125,f,0,0,0,true)
      continue
    }
    // Clock Garden and Skyway carry their own hero lines overhead (art-clock marble run, art-skyway racer lap): no generic ceiling strips there.
    if(['L3','S8','A2','A3S'].includes(k))continue
    for(let j=0;j<Math.max(2,Math.floor(w/3));j++){
       const i=x+1.5+j*3
       if(i>x+w-.32)break
       box(i,y+r.h-.12,v,.18,.14,d*.68,f,0,0,0,true)
    }
    if(['MEP','FIRE','GOO','PUMP','WET','CTRL'].includes(k)){
       for(let i=0;i<3;i++)beam([x+.65+i,y+r.h-.49,z+.8],[x+.65+i,y+r.h-.49,z+d-.8],.27,i%2?f:e)
    }
 }
 ctx.own=null
 group('details0')
 digSieve()
 // Relay Works. The suspended builder holds an unfinished gear in two clamps.
 // The gear sits off-centre, clearing the visor from the entrance.
 const cog=-11.47
 for(const s of [-1,1]){
   const x=-12+s*1.58
   put('stone',x,4.31,75,.88,.65,.77,'#df5c44')
   beam([x,4.28,75],[x+s*.54,3.98,74.52],.325,'#39528c')
   put('post',x+s*.54,3.98,74.52,.36,.52,.36,ink,Math.PI/2)
   put('post',x+s*.54,3.98,74.24,.21,.08,.21,brass,Math.PI/2,0,0,true)
   beam([x+s*.52,3.91,74.44],[cog+s*.82,3.86,74.01],.194,'#5279b3')
   box(cog+s*.72,3.86,74.01,.23,.47,.29,'#df5c44')
   for(const dy of [-.17,.17])box(cog+s*.49,3.86+dy,74.01,.38,.11,.29,ivory)
   put('spire',-12+s*.73,4.81,75,.25,.68,.31,'#ffd766',0,0,-s*.67)
   beam([x,4.64,75],[x,5.28,75],.059,ink)
 }
 box(-12,4.33,75,1.7,1.08,1.12,'#e7e9c9')
 box(-12,4.561,74.41,1.49,.46,.1,ink)
 for(const s of [-1,1])box(-12+.32*s,4.565,74.33,.33,.14,.073,'#55e9ed',0,0,-s*.18,true)
 for(let j=-1;j<=1;j++)box(-12+j*.15,4.16,74.42,.056,.15,.076,'#39528c')
 put('post',cog,3.87,74.02,.334,.128,.334,'#ff993a',Math.PI/2)
 put('post',cog,3.87,73.94,.119,.05,.119,ink,Math.PI/2)
 for(let j=0;j<6;j++){
   const a=j*tau/6
   box(cog+.355*cos(a),3.87+.355*sin(a),74.02,.135,.139,.119,'#ffb43e',0,0,a)
   put('post',cog+.218*cos(a),3.87+.218*sin(a),73.937,.038,.039,.038,ink,Math.PI/2)
 }
 for(let j=0;j<4;j++){
    const a=20+5.3*j
    put('stone',a,4.77,64,2,1.03,2.51,jewel[j])
    put('seed',a,5.31,64,.85,.71,1.58,ink)
    for(let s of [-1,1])put('stone',a+s*1.21,4.35,65,.41,.63,1.92,ivory)
 }
 // Skyway: three gate hoops on the racer lap's z 43 straight (the ribbon runs along x at about 2.8 m). They replace the old 13-hoop oval that tangled with the track.
 for(const [j,x] of [29.65,31.5,33.55].entries())put('band',x,3.3,43,.7,.7,.4,jewel[(j*2)%7],0,Math.PI/2,0,true)
           // the present plan places its own people
 group('people1')
 for(const q of seats){
   if(q.s!==1||![-8,-7.2,3.9,-48.7].some(x=>Math.abs(x-q.x)<.08))continue
   q.occupied=true
   const {x,z}=q,y=q.y-1.16
   put('flute',x,y+.76,z,.32,.54,.23,tint(String(x)),Math.PI)
   put('round',x,y+1.19,z,.23,.22,.2,'#55babb')
   for(const s of [-1,1]){
     const a=x+s*.115
     beam([a,y+.52,z],[a,y+.52,z-.38],.072,ink)
     beam([a,y+.52,z-.38],[a,y+.08,z-.41],.065,ink)
     beam([x+s*.19,y+.96,z],[x+s*.2,y+.83,z-.38],.055,C[3])
     put('seed',x+s*.085,y+1.2,z-.18,.05,.06,.04,ink)
   }
 }
 group('details1')
 // The old overhead disc chain over the Midway (x 33, z 25..33) and the nine hoops over the Clock Garden were removed: both now sit under hero pieces
 // (the MIDWAY header and the marble run) that they z-fought and crossed.
 figureVault()
 group('details2')
 for(let j=0;j<4;j++){
    const z=37.6+2.7*j
    tube([[27,15.56,z],[27.4,17.08,z],[29.5,18.27,z],[31.7,17.88,z],[33.3,16.04,z]],.16,'#396355',false,true)
    for(let i=0;i<7;i++){
       let a=i*.87+j
       put('stone',30+2.75*cos(a),17.44+.35*sin(a),z+.5*sin(a),.89,.36,.45,i%2?'#66b68e':'#5a864f',.2,a,.4)
       put('round',30+2.75*cos(a),16.94+.35*sin(a),z+.5*sin(a),.32,.49,.32,['#ec7640','#d05427','#f2994f'][(i+j)%3])
    }
 }

 choir()
 paperHouses()
 
}
