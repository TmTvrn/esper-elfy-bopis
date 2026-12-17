import {Group} from 'three'
import {pantryPrints,stockPantry} from './pantry.js'
import snacks,{center,treatBank,decks,samples,takeHome} from './treats-feature.js'
import {drawTreat,labels} from './treats-art.js'
import {takeaway} from './treats-molds.js'
import {makeTaste} from './treats-samples.js'

const tones={
  drizzle:[[12,0,.27,.14,1500],[9,.18,.22,.14,1350],[6,.4,.43,.17,1070]],
  crisp:[[22,.04,.05,.25,4300],[20,.21,.05,.15,2800],[17,.74,.28,.15,2000]],
  drop:[[22,0,.19,.17,2400],[16,.24,.13,.17,1950],[9,.51,.1,.2,1700],[12,.72,.22,.23,1400]],
  cocoa:[[5,0,.58,.13,1100],[12,.16,.61,.17,1250],[17,.44,.67,.17,2100],[21,.6,.73,.13,2400]],
  fire:[[9,.05,.14,.12,1720],[12,.3,.13,.16,1860],[17,.48,.36,.19,1920],[24,.81,.4,.17,2400]]
}
const alternate={drizzle:'Pour another ribbon',crisp:'Close the Curlcrop jar',drop:'Roll the pupil back',
  cocoa:'Close the truffle box',fire:'Reset the flame'}
const depths={drizzle:.729,crisp:.754,drop:.708,cocoa:.738,fire:.719}

export default function diningCar({scene,track,bus,shop,reduced,cameras}){
  const cart=new Group()
  cart.name='Snack Express • Sweets and crisps'
  cart.position.x=center
  const press=pantryPrints(labels,drawTreat)
  const slots=treatBank.slots.slice()
  let clock=0
  const machines=samples.map(({key,label,tag,row,u,h,w})=>{
    const {pivot,pose}=makeTaste(key,press)
    pivot.name='Try • '+tag
    pivot.position.set(u,decks[row],depths[key])
    cart.add(pivot)
    let start=-5,on=false
    const slot={u,w,h,height:2*(h-decks[row])+.012,label,demo(){
      if(clock-start<1.49&&!reduced)return
      start=clock
      on=key==='drizzle'||!on
      slot.label=on?alternate[key]:label
      bus?.emit('sound',tones[key])
      pose(reduced?3:0,on)
    }}
    slots.push(slot)
    pose(cameras?.fixed&&key==='drizzle'?.91:3,!!cameras?.fixed)
    return time=>{
      const age=time-start
      if(age>=0&&age<=1.6)pose(age,on)
      else if(start>=0){pose(3,on);start=-5}
    }
  })
  stockPantry(cart,shop,{...treatBank,slots},takeHome,press,takeaway,snacks.stop)
  scene.add(cart)
  track(cart,11,.13)
  return time=>{
    clock=time
    if(!cart.visible||reduced)return
    for(const animate of machines)animate(time)
  }
}
