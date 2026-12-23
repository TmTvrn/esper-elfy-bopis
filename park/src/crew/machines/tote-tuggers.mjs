// Tote trains in the Underway: two tuggers with three cars each.
import * as T from 'three'
import {ctx} from '../../core/scene-context.mjs'
import {mix,PI} from '../../core/prop-kit.mjs'
import {pathRoute} from '../../core/path-route.mjs'
import {runNearCamera} from '../../motion/near-camera.mjs'
import {add,glowing,model} from '../../motion/machine-kit.mjs'
import {hue} from './freight-paint.mjs'

// One loop: west along the south side of Tide Way, up Spine Street, round at the top, back down and east again.
export const TUG=[[33.6,9.97],[-39.3,9.97],[-40.6,11.4],[-43.2,11.5],[-43.8,12.4],[-43.8,36.6],[-45,37.8],[-47.1,38.2],[-47.1,53.3],[-46.35,54.1],[-45.6,53.3],
 [-45.6,39.9],[-44.8,39.2],[-43.2,39.2],[-42.4,38.3],[-42.4,13],[-41.6,12.4],[-40,11.4],[-38.6,11.1],[33.6,11.1],[34.3,10.55]]
export function runTuggers(moves){
 runNearCamera('tote tuggers','B',()=>{
   const path=pathRoute(TUG),Y=ctx.D.levels.B+.06,V0=1.7,DWELL=20
   // Stops by the lifts, in the order they are met.
   const stops=[[-45.6,47.2],[-33.4,11.1],[31,11.1]].map(p=>path.nearest(...p)).sort((a,b)=>a-b)
   const T1=path.L/V0+stops.length*DWELL
   const where=t=>{
     let u=((t%T1)+T1)%T1,s=0
     for(const k of [...stops,path.L]){const run=(k-s)/V0;if(u<run)return s+u*V0;u-=run;s=k;if(k<path.L){if(u<DWELL)return k;u-=DWELL}}
     return 0
   }
   const when=s=>s/V0+stops.filter(k=>k<s).length*DWELL
   const car=(k,first)=>model(b=>{
     for(const x of[-.3,.3])for(const z of[-.34,.34])b.cyl(.1,.07,x,.1,z,{c:'#1c1826',rx:PI/2,n:8})
     b.chamfer(.9,.14,.7,0,.24,0,{c:'#3e4757',r:.03});b.box(.34,.05,.06,.58,.24,0,{c:'#ffd23a'})
     for(let i=0;i<4;i++){const c=hue(first+i*5),x=i<2?-.2:.2,y=i%2?.72:.46
       b.chamfer(.38,.24,.56,x,y,0,{c:[mix(c,'#171522',.3),c],r:.025});b.box(.4,.035,.6,x,y+.13,0,{c:mix(c,'#ffffff',.35)});b.box(.16,.05,.02,x,y,-.29,{c:'#fff4da'});b.box(.16,.05,.02,x,y,.29,{c:'#fff4da'})}
     for(const x of[-.43,.43])for(const z of[-.33,.33])b.box(.04,.62,.04,x,.6,z,{c:'#c3ccd6'})
   })
   const head=()=>model(b=>{
     for(const x of[-.36,.38])for(const z of[-.37,.37])b.cyl(.14,.09,x,.14,z,{c:'#1c1826',rx:PI/2,n:10})
     b.chamfer(1.14,.42,.74,0,.42,0,{c:['#c79a1e','#ffd23a'],r:.1});b.box(1.16,.07,.76,0,.28,0,{c:'#1f2433'})
     b.chamfer(.5,.46,.66,.22,.84,0,{c:['#2a3350','#3f6a86'],r:.14});b.box(.04,.2,.5,.48,.9,0,{c:'#9eeee4',glow:true})
     for(const z of[-.14,.14]){b.ball(.075,.5,.91,z,{c:'#fff4da',glow:true,detail:1});b.ball(.035,.565,.91,z,{c:'#171522',glow:true,detail:1})}
     for(const z of[-.25,.25])b.ball(.07,.58,.45,z,{c:'#fff6c4',glow:true,detail:1})
     b.cyl(.04,.3,-.32,.77,0,{c:'#c3ccd6',n:6});b.ball(.085,-.32,.96,0,{c:'#ffb03a',glow:true,detail:1})
   })
   const beamGeo=new T.BufferGeometry(),p=[],c=[]
   for(const d of[1,-1]){p.push(0,0,0,d*1.5,.24,0,d*1.5,-.2,0);c.push(1,.7,.2, 0,0,0, 0,0,0)}
   beamGeo.setAttribute('position',new T.Float32BufferAttribute(p,3));beamGeo.setAttribute('color',new T.Float32BufferAttribute(c,3))
   const disc=new T.CircleGeometry(1,20),pool=new T.BufferGeometry().copy(disc)
   pool.setAttribute('color',new T.Float32BufferAttribute(Array.from({length:pool.attributes.position.count},(_,i)=>i?[0,0,0]:[.95,.85,.55]).flat(),3))
   const beam=glowing('#ffffff',{vertexColors:true}),GAP=1.12
   const trains=[0,1].map(n=>{
     const h=head(),lamp=new T.Mesh(beamGeo,beam);lamp.position.set(-.32,.96,0);h.add(lamp)
     const light=new T.Mesh(pool,beam);light.rotation.x=-PI/2;light.position.set(1.75,.015,0);light.scale.set(1.25,.62,1);h.add(light)
     add('B',h,'tugger');const cars=[0,1,2].map(i=>add('B',car(i,n*4+i*3),'tote car'))
     return {h,lamp,cars,lag:0,phase:when(path.nearest(...[[-42.4,19],[6,11.1]][n]))}
   })
   let last=null
   const put=(o,d)=>{const q=path.at(d);o.position.set(q.x,Y,-q.z);o.rotation.y=q.a}
   moves.tuggers={path,stops,trains,where}
   return (t,view)=>{
     const dt=last==null?0:t-last;last=t
     for(const [n,tr] of trains.entries()){
       const s=where(tr.phase+t-tr.lag)
       // Give way: to the guest (the camera, when it is down here) and to the tugger in front.
       if(dt>0&&dt<.25){
         const q=path.at(s+1.7),cam=view?.cam?.position
         const other=trains[1-n],gap=((where(other.phase+t-other.lag)-s)%path.L+path.L)%path.L
         if((cam&&cam.y<1&&Math.hypot(cam.x-q.x,-cam.z-q.z)<1.6)||gap<6.5)tr.lag+=dt
       }
       put(tr.h,s);tr.cars.forEach((c,i)=>put(c,s-GAP*(i+1)));tr.lamp.rotation.y=t*5+n*2
     }
   }
 },[-6,30,75])
}
