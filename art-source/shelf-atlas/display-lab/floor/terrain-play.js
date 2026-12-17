import {step} from './gearbench-parts.js'
import feature,{bank,kits} from './terrain-feature.js'
import {terrainStock} from './terrain-packs.js'
import {fieldCart} from './terrain-cart.js'
import {paving,tentKit} from './terrain-trail.js'
import {lanternTerrace} from './terrain-grove.js'

const durations=[[1,.85,.84,.85],[.48,2.23],[1.31,.75,1.04],[.84,.75,.74]]
const cues=[[[12,8,4,0],[11,17,13,20,15],[0,5,12],[5,6,7,9]],
  [[9,7,5,3,1],[1,3,5,8,12]],
  [[9,7,5,0],[-4,-1,3,7],[5,9,14]],
  [[14,10,7,3],[7,0,10],[7,11,14,19]]]
function sound(i,stage){
  const beat=[[.164,.13,.267,.153],[.079,.079],[.273,.154,.192],[.174,.259,.171]][i][stage]
  return cues[i][stage].map((note,j)=>[note,j*beat,.132,.155,i===3?2070:1290])
}
export function terrainPlay(group,tent,bowl,{shop,reduced,bus}){
  const show=terrainStock(group)
  const toys=[tentKit(tent),paving(),fieldCart(),lanternTerrace(bowl)]
  let clock=0,busy=false
  for(const [i,toy] of toys.entries()){
    toy.stage=shop?0:[3,1,1,2][i]
    toy.age=3
    group.add(toy.root)
    toy.pose(toy.stage,3)
  }
  function play(i){
    const toy=toys[i],{actions}=kits[i]
    if(toy.age<durations[i][toy.stage])return
    toy.stage=(toy.stage+1)%actions.length
    toy.age=reduced?3:0
    toy.start=clock
    busy=!reduced
    slots[i].label=actions[toy.stage]
    bus?.emit('sound',sound(i,toy.stage))
    toy.pose(toy.stage,toy.age)
  }
  const slots=bank.slots.map((slot,i)=>slot.id?slot:{...slot,demo:()=>play(i)})
  shop?.register({...bank,slots},kits,show,feature.stop)
  return t=>{
    clock=t
    if(!busy)return 0
    busy=false
    // Give the field cart an empty crossing while the trail snaps into
    // place. Release the scout back to the visitor's sidestep afterwards.
    const trail=toys[1],age=t-trail.start
    const crossing=trail.stage===1&&trail.age<durations[1][1]
    const trip=crossing?step(.627,1.353,age)-step(1.478,2.213,age):0
    for(const [i,toy] of toys.entries()){
      const duration=durations[i][toy.stage]
      if(toy.age<duration){
        toy.age=t-toy.start
        if(toy.age<duration)busy=true
      }else if(i!==2||!crossing)continue
      toy.pose(toy.stage,toy.age,trip)
    }
    return crossing&&age<2.18
  }
}
