import {Group} from 'three'
import {merge,rounded} from './gearbench-parts.js'
import {amber,pine,wire} from './sproutlab-parts.js'
import {demoY} from './gardenbench-site.js'
import {packages} from './gardenbench-packs.js'

// The cabinet stays put when a sample is reset or a box goes home.
function niche(kit,rise){
  const g=new Group(),r=kit.width*500-38
  rounded(g,0x082637,0,rise/2,0,r*2+35,rise,447,13)
  rounded(g,kit.tone,0,rise-13,0,r*2+39,9,451,4)
  rounded(g,pine,0,401,-255,r*2,763,22,9)
  const path=[[-r,52,-236],[-r,604,-236]]
  for(let i=1;i<=8;i++){
    const a=i*Math.PI/8
    path.push([-r*Math.cos(a),604+201*Math.sin(a),-236])
  }
  path.push([r,52,-236])
  wire(g,amber,7,path,27)
  for(const s of [-1,1]){
    rounded(g,kit.tone,s*r*.76,909,-230,r*.119,137,15,6).rotation.z=-.29*s
    rounded(g,kit.tone,s*r*.91,901,-230,r*.084,84,12,5).rotation.z=-.63*s
  }
  return merge(kit.name+' brass arch',g)
}
export function nursery(feature,makers,{scene,track,bus,shop,reduced}){
  const {bank,kits,stop,rise}=feature,group=new Group()
  group.name=stop.name
  group.position.set(bank.x,bank.y,bank.z)
  group.rotation.y=bank.yaw
  scene.add(group)
  const {show,plate}=packages(group,kits)
  const toys=makers.map((make,i)=>{
    const kit=kits[i],toy=make((...args)=>plate(i,...args))
    const root=new Group(),wordmark=plate(i,'name',kit.width*659,113)
    root.name=kit.name+' sample'
    root.position.set(kit.u,demoY,.344)
    root.scale.setScalar(.001)
    wordmark.position.set(0,902,-204)
    toy.root.position.y=rise
    root.add(niche(kit,rise),wordmark,toy.root)
    group.add(root)
    toy.n=0
    toy.pose(...(shop?[0,2,0]:toy.preview))
    return toy
  })
  let clock=0
  function play(i){
    const toy=toys[i],{actions}=kits[i]
    if(toy.running&&clock<toy.end)return
    const round=Math.floor(toy.n/actions.length)
    const stage=(++toy.n)%actions.length
    toy.start=clock
    toy.end=clock+toy.duration(stage)
    toy.stage=stage
    toy.round=round
    toy.running=!reduced
    toy.pose(stage,reduced?3:0,round)
    slots[i].label=actions[stage]
    bus?.emit('sound',toy.notes(stage,round))
  }
  const slots=bank.slots.map((slot,i)=>slot.id?slot:{...slot,demo:()=>play(i)})
  shop?.register({...bank,slots},kits,show,stop)
  track(group,7,.125)
  return t=>{
    clock=t
    if(!shop||reduced||!group.visible)return
    for(const toy of toys)if(toy.running){
      toy.pose(toy.stage,t-toy.start,toy.round)
      if(t>=toy.end)toy.running=false
    }
  }
}
