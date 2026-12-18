import {Group,InstancedMesh,Matrix4} from 'three'
import {group,finish} from './treats-parts.js'
import {smooth} from './toy-workshop.js'
import feature,{goods,samples,shelf} from './readingroom-feature.js'
import {roomPrints} from './readingroom-art.js'
import {goodsBox,armchair,cabinet} from './readingroom-furniture.js'
import {puzzle,lantern} from './readingroom-lights.js'
import {paths} from './readingroom-rug.js'

const labels=[
  ['Turn outer ring','Turn middle ring','Turn inner ring','Reset Glowcurl'],
  ['Align the Ember Glass flame','Turn the copper drop'],
  ['Trace the left root','Trace the central root','Trace the right root']
]
function control(i,pose,{bus,cameras,reduced}){
  let stage=cameras?.fixed?[3,1,1][i]:0,clock=0,start=null
  const duration=[.612,.78,1.32][i]
  pose(stage,i===2&&!cameras?.fixed?0:1)
  const slot={...samples[i],
    get label(){return labels[i][stage]},
    demo(){
      if(start!==null)return
      stage=(stage+1)%labels[i].length
      if(reduced)pose(stage,1)
      else start=clock
      const pitch=5+i*7+stage*3
      bus?.emit('sound',[[pitch,0,.221,.09,1200],[pitch+5,duration*.796,.391,.085,2900]])
    }
  }
  return {slot,tick(t){
    clock=t
    if(start===null)return
    const f=Math.max(0,Math.min(1,(t-start)/duration))
    pose(stage,smooth(f))
    if(f===1)start=null
  }}
}

export default function readingroom({scene,track,bus,shop,cameras,reduced,press=roomPrints()}){
  const root=new Group(),g=group()
  root.name=feature.stop.name
  root.position.set(shelf.x,shelf.y,shelf.z)
  root.rotation.y=shelf.yaw
  root.scale.setScalar(.001)
  cabinet(g)
  armchair(g)
  const trace=paths(root,press,g)
  const controls=[
    puzzle(root,press,g),lantern(root,press,g),
    (stage,t)=>trace((stage+2)%3,t)
  ]
  const actions=controls.map((pose,i)=>control(i,pose,{bus,cameras,reduced}))
  root.add(finish(press,g,'Reading table and armchair'))
  const lanes=new Map()
  for(const [i,{id,u,name,capacity}] of goods.entries()){
    const lane=new InstancedMesh(press.mold(goodsBox(i)),press.surface,capacity)
    lane.name=name
    for(let j=0;j<capacity;j++){
      const at=i===2?[0,174,254+172*j]:[u*1000,274,292+261*j]
      lane.setMatrixAt(j,new Matrix4().makeTranslation(...at))
    }
    lanes.set(id,lane)
    root.add(lane)
  }
  const slots=[...shelf.slots,...actions.map(({slot})=>slot)]
  shop?.register({...shelf,slots},goods,(id,n)=>{lanes.get(id).count=n},feature.stop)
  scene.add(root)
  track(root,11,.2)
  return t=>{for(const a of actions)a.tick(t)}
}
