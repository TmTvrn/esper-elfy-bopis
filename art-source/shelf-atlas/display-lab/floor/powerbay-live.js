import {Group} from 'three'
import {bank,packs,trials} from './powerbay-feature.js'
import {stock} from './powerbay-packs.js'
import {core} from './powerbay-core.js'
import {pair} from './powerbay-cells.js'
import {dock} from './powerbay-dock.js'

const reverse=['Switch off the core','Flip the packs back','Release the demo pack · RESET']
const sounds=[
  [[2,0,.13,.18,610],[5,.324,.138,.157,1100],[9,.652,.14,.17,1400],
    [14,1.03,.224,.186,1750],[21,1.209,.184,.163,2310]],
  [[5,0,.183,.144,770],[12,.266,.15,.14,1330],[19,.572,.121,.16,1740],[14,.862,.155,.16,1580]],
  [[6,0,.08,.16,870],[2,.342,.107,.13,708],[-3,.723,.233,.16,650],[14,1.061,.164,.18,2300]]
]
export default function powerbay({scene,shop,track,bus,reduced}){
  const rack=new Group()
  rack.name='Video Games • Power bay'
  rack.position.set(bank.x,bank.y,bank.z)
  const {badge,show}=stock(rack)
  const toys=[core(badge),pair(badge),dock(badge)]
  for(const [i,toy] of toys.entries()){
    const [y,z,duration]=[[.943,.843,1.437],[.945,.782,1.11],[.949,.877,1.261]][i]
    toy.root.position.set(trials[i].u,y,z)
    toy.root.scale.setScalar(.001)
    if(!shop&&i===0)toy.pose(1)
    rack.add(toy.root)
    Object.assign(toy,{duration,start:-3,active:false,moving:false})
  }
  let clock=0
  function play(i){
    const toy=toys[i]
    if(toy.moving&&clock-toy.start<toy.duration)return
    toy.start=clock
    toy.active=!toy.active
    toy.moving=!reduced
    slots[i].label=toy.active?reverse[i]:trials[i].label
    if(reduced)toy.pose(toy.active?1:0)
    bus?.emit('sound',sounds[i])
  }
  const slots=bank.slots.map((slot,i)=>slot.id?slot:{...slot,demo:()=>play(i)})
  shop?.register({...bank,slots},packs,show)
  scene.add(rack)
  track(rack,7,.085)
  return now=>{
    clock=now
    if(!shop||reduced||!rack.visible)return
    for(const toy of toys)if(toy.moving){
      const t=Math.min(1,(clock-toy.start)/toy.duration)
      toy.pose(toy.active?t:1-t)
      if(t===1)toy.moving=false
    }
  }
}
