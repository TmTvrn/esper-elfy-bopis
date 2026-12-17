// Pit Lane's working shelf. Keep play independent of the stock to the
// left of each sample, including after the final unit has been taken.
import {Group} from 'three'
import {bank,deck,kits} from './traildeck-feature.js'
import {step} from './gearbench-parts.js'
import {stock} from './traildeck-packs.js'
import {hauler} from './traildeck-hauler.js'
import {racer} from './traildeck-racer.js'
import {cycle} from './traildeck-loopwood.js'

const next=['Return the cargo','Reset number 14','Pedal another lap']
const sounds=[
  [[1,0,.31,.22,670],[6,.507,.17,.18,1070],[3,.738,.148,.184,930],
    [7,1.044,.14,.15,1190],[10,1.359,.15,.14,1570],[15,1.86,.209,.222,1940]],
  [[-4,0,.143,.216,541],[-6,.164,.155,.17,465],[-8,.317,.144,.16,382],
    [3,.777,.22,.17,880],[11,.96,.192,.16,1359],[18,1.187,.223,.201,2300],[7,1.681,.159,.184,1110]],
  [[2,0,.12,.135,610],[9,.362,.117,.11,1120],[14,.596,.106,.123,1568],
    [18,.805,.106,.14,1941],[21,1.165,.116,.153,2340],[23,1.826,.167,.147,2710],[18,2.172,.19,.17,1910]]
]
export default function traildeck({scene,shop,bus,track,reduced}){
  const group=new Group()
  group.name='Motor Pool • Trail deck'
  group.position.set(bank.x,bank.y,bank.z)
  group.rotation.y=bank.yaw
  const {badge,show}=stock(group)
  const samples=[hauler(badge),racer(),cycle()]
  for(const [i,toy] of samples.entries()){
    const [dx,z,yaw,scale,duration,still]=[
      [.056,1.221,.196,.000957,2.03,.714],
      [0,1.202,-.048,.000971,1.879,1],
      [0,1.253,-.391,.001,2.42,.139]
    ][i]
    toy.root.position.set(kits[i].pad+dx,deck,z)
    toy.root.rotation.y=yaw
    toy.root.scale.setScalar(scale)
    group.add(toy.root)
    if(!shop)toy.pose(still)
    Object.assign(toy,{duration,start:-3,turn:0,moving:false})
  }
  let clock=0
  function animate(i,t){
    const {turn,pose}=samples[i]
    pose(i===2?turn-1+step(0,1,t):turn%2?t:1-t)
  }
  function play(i){
    const toy=samples[i]
    if(toy.moving&&clock-toy.start<toy.duration)return
    toy.turn++
    toy.moving=!reduced
    toy.start=clock
    slots[i].label=toy.turn%2?next[i]:kits[i].label
    animate(i,reduced?1:0)
    bus?.emit('sound',sounds[i])
  }
  const slots=bank.slots.map((slot,i)=>slot.id?slot:{...slot,demo:()=>play(i)})
  shop?.register({...bank,slots},kits,show)
  scene.add(group)
  track(group,7,.089)
  return time=>{
    clock=time
    if(!shop||reduced||!group.visible)return
    for(const [i,toy] of samples.entries())if(toy.moving){
      const t=(clock-toy.start)/toy.duration
      animate(i,Math.min(1,t))
      if(t>=1)toy.moving=false
    }
  }
}
