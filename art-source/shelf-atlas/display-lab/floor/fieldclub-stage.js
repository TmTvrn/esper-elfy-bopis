import {Group} from 'three'
import {box,disc,merge,panel,rounded} from './gearbench-parts.js'
import {wire} from './sproutlab-parts.js'
import {deck} from './fieldclub-site.js'
import {merchandise} from './fieldclub-stock.js'

// The background is a raised map. A stitched route crosses the canyon
// behind the sample and its two brass fasteners hold the brand pennant.
function bay({width,tone,name},i){
  const g=new Group(),w=width*1000-39,r=w/2,mark=0xfecd6c
  const ground=[0x46243d,0x0c4950,0x5d2d34,0x1b3448][i]
  rounded(g,ground,0,522,-515,w,1032,31,11)
  for(let j=0;j<3;j++){
    const points=[]
    for(let k=0;k<=19;k++){
      const x=(k/19-.5)*(w-32)
      points.push([x,240+j*146+116*Math.sin(i+4*x/r)+38*Math.cos(x/r*5),-493])
    }
    wire(g,0x9e7162,4,points,24)
  }
  panel(g,0x1d2641,[[-r,0],[-r,454],[-r*.53,619],[0,384],[r*.75,539],[r,488],[r,0]],-475,18).position.y=2
  rounded(g,0x13213e,0,39,0,w-12,78,543,18)
  rounded(g,tone,0,21,0,w-7,9,546,4)
  rounded(g,ground,0,78,0,w-24,22,529,10)
  for(const s of [-1,1]){
    const x=(r-41)*s
    for(let j=0;j<12;j++)box(g,mark,x,133+62*j,-463,8,32,6)
    disc(g,mark,x,975,-443,22,18)
    disc(g,ground,x,975,-431,11,9)
  }
  return merge(name+' contour board',g,13)
}

export function showGear(feature,makers,{scene,track,bus,shop,reduced},scenery){
  const {bank,kits,stop}=feature,group=new Group()
  group.name=stop.name
  group.position.set(bank.x,bank.y,bank.z)
  if(scenery)group.add(scenery)
  scene.add(group)
  const {badge,show}=merchandise(group,kits)
  const toys=kits.map((kit,i)=>{
    const sample=new Group(),toy=makers[i]((key,w,h,index=i)=>badge(index,key,w,h))
    sample.name=kit.name+' sample'
    sample.position.set(kit.u,deck,.83)
    sample.scale.setScalar(.001)
    const logo=badge(i,'logo',Math.min(kit.width*626,487),162)
    logo.position.set(0,963,-87)
    toy.root.position.y=89
    sample.add(bay(kit,i),logo,toy.root)
    group.add(sample)
    toy.stage=0
    toy.pose(shop?0:toy.preview,3)
    return toy
  })
  return playSamples({bank,kits,stop,group,toys,show,shop,reduced,track,bus})
}

// Both craft counters and the two outdoor banks give each working sample
// its own sequence, separate from the corresponding souvenir slot.
export function playSamples({bank,kits,stop,group,toys,show,shop,reduced,track,bus}){
  let clock=0
  function press(i){
    const toy=toys[i],{actions}=kits[i]
    if(toy.running&&clock<toy.end)return
    const stage=toy.stage=(toy.stage+1)%actions.length
    toy.start=clock
    toy.end=clock+toy.duration
    toy.running=!reduced
    toy.pose(stage,reduced?3:0)
    slots[i].label=actions[stage]
    bus?.emit('sound',toy.notes(stage))
  }
  const slots=bank.slots.map((slot,i)=>slot.id?slot:{...slot,demo:()=>press(i)})
  shop?.register({...bank,slots},kits,show,stop)
  track(group,8,.13)
  return t=>{
    clock=t
    if(!shop||reduced||!group.visible)return
    for(const toy of toys)if(toy.running){
      toy.pose(toy.stage,t-toy.start)
      if(t>=toy.end)toy.running=false
    }
  }
}
