// One rise and return per sample, independent of the sellable packs.
// Trials are the first slots in bank order. The live slot carries the
// next prompt while the feature definition keeps its starting label.
import {Group} from 'three'

export function sampleRack({scene,shop,bus,track,reduced},{name,bank,packs,stock,samples}){
  const group=new Group()
  group.name=name
  group.position.set(bank.x,bank.y,bank.z)
  group.rotation.y=bank.yaw
  const {badge,show}=stock(group)
  const toys=samples.map(({build,y,z,still},i)=>{
    const {root,pose}=build(badge)
    root.name=bank.slots[i].label
    root.position.set(bank.slots[i].u,y,z)
    root.scale.setScalar(.001)
    if(!shop)pose(still)
    group.add(root)
    return {pose,start:-5,moving:false,active:false}
  })
  let clock=0
  function play(i){
    const toy=toys[i],{duration,sound,next,ride}=samples[i]
    const elapsed=clock-toy.start,moving=toy.moving&&elapsed<duration
    // A rider may accept the prompt as soon as the lift is visible.
    // Reverse from that pose. Other samples finish a full stroke.
    if(moving&&(!ride||!toy.active||elapsed<=0))return
    const t=reduced?1:moving?1-elapsed/duration:0
    toy.active=!toy.active
    toy.moving=!reduced
    toy.start=clock-t*duration
    slots[i].label=toy.active?next:bank.slots[i].label
    toy.pose(toy.active?t:1-t)
    bus?.emit('sound',sound)
    if(!toy.active)ride?.()
  }
  const slots=bank.slots.map((slot,i)=>slot.id?slot:{...slot,demo:()=>play(i)})
  shop?.register({...bank,slots},packs,show)
  scene.add(group)
  track(group,7,.12)
  return now=>{
    clock=now
    if(!shop||reduced||!group.visible)return
    for(const [i,toy] of toys.entries())if(toy.moving){
      const t=Math.min(1,(now-toy.start)/samples[i].duration)
      toy.pose(toy.active?t:1-t)
      if(t===1)toy.moving=false
    }
  }
}
