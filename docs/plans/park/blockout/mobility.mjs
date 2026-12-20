import {T,Facets,V,cos,sin,tau,group,scene,decks,finish,line,sign,ink,aqua,steel,gold,pink,cream,ticks,solid} from './kit.mjs'
import {rooms,platforms,byID,service,lifted,floors} from './plan.mjs'
import {person,cart} from './lands.mjs'

// The Night Circuit has straight level boarding stretches. Measure the path
// by arc length, never interpolating the camera directly between platforms.
const path=[
 [-21,0,-18],[0,0,-18],[21,0,-18],[56,.8,-18],[69,1.8,0],[69,4.8,69],[62,6.6,95],[43,7.7,103],
 [23,8,103],[0,8,103],[-23,8,103],[-57,8.8,113],[-98,10.8,117],[-123,12,93],[-111,13,71],
 [-86,14.5,65],[-51,15.6,65],[-24,16,65],[0,16,65],[24,16,65],[56,15.3,65],[85,14.1,50],
 [90,12,-22],[68,11,-57],[15,9,-63],[-64,5,-63],[-96,2.8,-43],[-82,1,-19],[-53,.38,-18]
]
export const route=new T.CatmullRomCurve3(path.map(p=>V(...p)),true)
route.arcLengthDivisions=8000
const length=route.getLength()
const at=d=>route.getPointAt(((d%length)+length)%length/length)
const nodes=[1,9,18].map(i=>route.getLengths(8000)[Math.round(i/path.length*8000)])
const wrap=(d,n)=>(d%n+n)%n
export const transit=[]
export function railway(){
  const g=group(scene),b=new Facets(),coaches=[]
  for(const k of [-1,1])b.line(u=>{
    const p=at(u*length),dir=at(u*length+.2).sub(p).normalize()
    return V(p.x+k*1.3*dir.z,p.y-.44,p.z-k*1.3*dir.x)
  },.086,k===1?aqua:gold,1150,5)
  for(const [i,id] of platforms.entries()){
    const r=byID[id],z=path[[1,9,18][i]][2]
    const pg=group(decks[i],0,r.y,z)
    pg.rotation.y=i===0?0:Math.PI
    const f=new Facets()
    f.box(0,-.24,5,39,.45,6.05,'#383363')
    for(let j=0;j<23;j++)f.box(j*1.45-16,.055,2.35,.82,.026,.3,gold)
    for(const k of [-1,1]){
      f.box(k*14,2.9,0,.43,5.8,.43,steel)
      f.box(k*14,5.81,0,.75,.19,14,gold)
      f.box(k*14,2.82,6.8,.44,5.64,.44,steel)
    }
    for(let j=0;j<3;j++)f.box(0,5.91,j*3,29,.31,.24,aqua)
    sign(pg,'0'+(i+1)+'    /    '+r.name.toUpperCase()+'     •     F   BOARD',0,4.8,5,13,1.1,aqua)
    finish(pg,f,'Platform')
  }
  for(let i=0;i<3;i++){
    const car=group(g),f=new Facets(),c=[aqua,gold,pink][i]
    f.box(0,-.22,0,3.22,.33,6.6,ink);f.box(0,-.14,0,3.31,.14,6.78,c)
    f.ball(0,2.75,0,1.78,.58,3.5,c,12,5)
    for(const k of [-1,1]){
      f.box(k*1.53,.44,0,.15,.79,6.45,steel)
      f.box(k*1.54,.85,0,.18,.09,6.43,gold)
      for(const z of [-2.97,-1,1,2.97])f.drum(1.5*k,.63,z,.083,.09,2.1,gold,6)
      for(const z of [-2,2])f.box(k*1,.31,z,.81,.49,1.71,c)
    }
    if(i===0){
      f.ball(0,.7,3.06,1.5,.94,.7,'#1c7988')
      f.ball(0,.78,3.71,.46,.46,.19,gold)
      for(const k of [-1,1])f.drum(k*1.2,2.65,1.88,.32,.04,1.18,aqua,5)
    }
    finish(car,f,'Lantern coach');coaches.push(car)
  }
  finish(g,b,'Night Circuit')
  const train={g,at:0,dist:nodes[0],next:1,depart:0,ride:false,wait:7,meters:Math.round(length)}
  train.board=(i)=>{train.dist=nodes[i];train.at=i;train.next=(i+1)%3;train.wait=.8;train.elapsed=0;train.ride=true}
  train.elapsed=0
  train.update=dt=>{
    const distance=wrap(nodes[train.next]-nodes[train.at],length)
    if(train.wait>0)train.wait-=dt
    else{
      train.elapsed+=dt
      const u=Math.min(1,train.elapsed/(distance/14))
      train.dist=nodes[train.at]+distance*u*u*(3-2*u)
      if(u===1){
        train.at=train.next;train.next=(train.next+1)%3;train.wait=6;train.elapsed=0
      }
    }
    for(const [i,car] of coaches.entries()){
      const d=train.dist+(1-i)*7
      car.position.copy(at(d));car.lookAt(at(d+1))
    }
    train.eye=at(train.dist+7).add(V(0,1.8,0))
    train.aim=at(train.dist+21).add(V(0,1.5,0))
  }
  train.update(0)
  return train
}
export function passages(){
  const g=decks[3],b=new Facets()
  b.box(-24,-6.24,57,104,.48,9,steel)
  b.box(-71,-6.24,40,8,.48,28,steel)
  b.box(-24,-1.69,57,104,.38,8.8,ink)
  b.box(-24,-4,61.27,104,4.5,.3,steel)
  b.box(-19,-4,52.73,94,4.5,.3,steel)
  b.box(-71,-1.69,39.45,8.7,.38,27.3,ink)
  for(const s of [-1,1])b.box(-71+4.18*s,-4,39.45,.34,4.5,27.3,steel)
  for(let i=0;i<24;i++){
    const x=-74+4.3*i
    for(const s of [-1,1])b.box(x,-4,57+4*s,.28,4,.24,ink)
    b.box(x,-2.08,57,.27,.12,8.32,aqua)
    b.box(x,-5.94,57,3,.035,.22,gold)
  }
  for(let i=0;i<9;i++)b.box(-71,-5.94,30+i*3,.27,.04,1.6,gold)
  for(const [i,[x,z,id]] of service.entries()){
    for(const l of (i<2?[0,3]:[0,1,2,3])){
      const pad=group(decks[l],x,floors[l],z),f=new Facets()
      f.drum(0,.05,0,1.66,1.66,.07,'#238479',16)
      sign(pad,'E   /   CREW '+(i<2?byID[id].name.toUpperCase():i===2?'WEST':'EAST'),0,2.79,.1,3.47,.61,aqua,ink,Math.PI)
      finish(pad,f,'Service lift')
    }
  }
  for(const l of [0,1,2])for(const [x,z] of lifted){
    const f=new Facets(),pad=group(decks[l],x,floors[l],z)
    f.drum(0,.04,0,2,2,.075,'#9256aa',24)
    for(const k of [-1,1])f.drum(1.88*k,0,0,.13,.13,3.77,gold,8)
    sign(pad,'E   /   LIFT',0,3.3,0,3.64,.75,cream,ink,Math.PI)
    finish(pad,f,'Lantern Lift')
  }
  finish(g,b,'Stock tunnel')
  for(let j=0;j<2;j++){
    const m=cart(g,-35,59.27-4.54*j,paletteFor(j));m.position.y=-6
    ticks.push(t=>{m.position.x=-23+45*sin(.2*t+2.094*j);m.rotation.y=Math.cos(.2*t+2.094*j)>0?1.57:-1.57})
  }
}
const paletteFor=j=>[gold,pink,aqua][j]
export function actors(){
  // Distinct guest traffic, costume escort, replenishment and handoff paths.
  for(const [l,x,z,reach,type,alongX] of [
    [0,-23.4,60,31,1,false],[0,23.4,58,27,1,false],[0,-70,6,10,1,false],
    [0,-38,32,6,0,true],[0,0,79.7,32,0,true],[0,32,57.4,10,0,true],
    [1,32,9,7,2,true],[1,16,34,6,0,true],[1,-22,72,9,1,false],
    [2,-23,34,15,0,false],[2,23,35,16,0,false]
  ]){
    const carrier=group(decks[l],x,floors[l],z),phase=transit.length*.92
    person(carrier,0,0,type,paletteFor(transit.length%3))
    if(type===1)cart(carrier,0,1.27)
    if(type===2)person(carrier,1.19,-.46,1)
    transit.push(carrier)
    ticks.push(t=>{
      const u=t*(type===1?.115:.175)+phase,v=reach*sin(u)
      carrier.position.set(x+(alongX?v:0),floors[l]+.032*Math.abs(sin(t*5)),z+(alongX?0:v))
      carrier.rotation.y=(alongX?Math.PI/2:0)+(cos(u)>0?0:Math.PI)
    })
  }
  for(const [x,z] of [[-35,42],[35,42],[-35,88]]){
    const m=person(decks[0],x+4,z,1)
    const f=new Facets(),box=group(decks[0]);f.box(0,0,0,.52,.52,.42,gold);finish(box,f,'Facing the shelf')
    ticks.push(t=>{const v=(1+sin(t*1.38))/2;m.rotation.y=1.5*v;box.position.set(x+4.16+v*2.72,.84+v*.81,z+.33)})
  }
}
