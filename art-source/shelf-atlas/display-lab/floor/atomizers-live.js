import {Group,InstancedMesh,Matrix4} from 'three'
import {bead,box,disc,hoop,panel,rounded} from './gearbench-parts.js'
import {group,label,line,finish} from './treats-parts.js'
import {gold,ink,silver} from './scentbar-glass.js'
import feature,{bottles,bottleBank,samplers,top} from './atomizers-feature.js'
import {black,fuchsia,acid,cobalt,copper,aubergine,pack} from './atomizers-bottles.js'
import {pocketPrints} from './atomizers-art.js'
import {portrait} from './atomizers-portrait.js'
import {tester} from './atomizers-samples.js'

function cards(press){
  const g=group()
  portrait(g)
  box(g,ink,0,37,151,2015,74,228)
  box(g,gold,0,76,151,2016,6,229)
  for(const [i,{center:x}] of bottles.entries()){
    const color=[black,0x502249,0x241759,0x747348][i]
    const trim=[acid,fuchsia,cobalt,copper][i]
    box(g,color,x,392,43,498,626,12)
    box(g,color,x,414,130,495,12,169)
    rounded(g,trim,x,565,201,494,300,26,10)
    rounded(g,color,x,565,216,483,290,8,3)
    if(i<2){
      label(g,i*2,x,565,221,429,286)
      for(const side of [-1,1])for(let k=-2;k<=2;k++){
        if(i)box(g,0xff7f35,x+side*229,565+55*k,223,11,31,5).rotation.z=-.28
        else disc(g,acid,x+side*229,565+55*k,223,6,5)
      }
    }else if(i===2){
      label(g,4,x,565,222,219,285)
      for(const s of [-1,1]){
        const wing=group(g,x+s*172,565,224)
        for(const j of [-1,0,1]){
          const y=82*j
          panel(wing,j?cobalt:fuchsia,[[-34,y-17],[34,y+47],[6,y-22]],0,6,2)
          box(wing,silver,-14,y-29,0,56,6,6)
        }
      }
    }else{
      disc(g,aubergine,x,565,223,141,5)
      hoop(g,copper,x,565,224,137,4)
      label(g,6,x,565,227,133,248)
      for(const s of [-1,1]){
        const u=x+171*s
        line(g,aubergine,4,[[u+s*31,433,227],[u,534,227],[u-s*21,650,227]],9)
        for(let j=0;j<4;j++){
          const t=j%2?1:-1
          bead(g,j===1?0xd3b37d:aubergine,u+s*(18-9*j+14*t),489+j*56,227,12,23,7).rotation.z=-s*t*.72
        }
      }
    }
    for(const side of [-1,1])box(g,color,x+side*246,395,125,8,629,176)
    for(const side of [-1,1])box(g,trim,x+155+side*77,94,151,7,30,225)
    label(g,9+2*i,x-85,38,266,306,66)
    label(g,10+2*i,x+155,38,266,152,66)
  }
  return finish(press,g,'Pocket campaigns')
}

export default function atomizers({scene,track,shop,bus,reduced,cameras,press=pocketPrints()}){
  const root=new Group()
  root.name=feature.stop.name
  root.position.set(bottleBank.x,bottleBank.y+top,bottleBank.z)
  root.rotation.y=bottleBank.yaw
  root.scale.setScalar(.001)
  root.add(cards(press))
  const lanes=new Map()
  const controls=bottles.map(({id,name,capacity,center},i)=>{
    const shelf=new InstancedMesh(press.mold(pack(i)),press.surface,capacity)
    shelf.name=name
    for(let j=0;j<capacity;j++)shelf.setMatrixAt(j,new Matrix4().makeTranslation(center+155,79,100+j*108))
    root.add(shelf)
    lanes.set(id,shelf)
    return tester(root,press,i,center-85,{bus,reduced,cameras})
  })
  const slots=[...bottleBank.slots,...samplers.map((p,i)=>({...p,
    get label(){return controls[i].label},demo:controls[i].demo}))]
  shop?.register({...bottleBank,slots},bottles,(id,n)=>{lanes.get(id).count=n},feature.stop)
  scene.add(root)
  track(root,10,.18)
  return t=>{for(const c of controls)c.tick(t)}
}
