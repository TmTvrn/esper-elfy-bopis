// A shelf-sized toy laboratory. The three samples play independently
// while the adjacent strip buys a package straight from its stock rail.
import {Group} from 'three'
import {maker,products,letter,press,pond} from './monster-feature.js'
import {makerStock} from './monster-packs.js'
import {letterToy} from './monster-letters.js'
import {spiralPress} from './monster-mold.js'
import {pocketMarsh,inhabitants} from './monster-marsh.js'

const {PI,sin,min,max}=Math
const step=(a,b,t)=>{
  const f=min(1,max(0,(t-a)/(b-a)))
  return f*f*(3-2*f)
}
const tones=[
  [[4,0,.13,.21,1320],[7,.148,.09,.18,1420],[13,.216,.118,.18,1780],
    [16,.362,.122,.178,2240],[6,.785,.151,.21,1412],[18,.86,.28,.159,2660]],
  [[3,0,.206,.19,1320],[-1,.302,.194,.183,840],[-4,.494,.185,.191,750],
    [9,.716,.171,.19,1600],[15,1.022,.232,.172,2570],[21,1.14,.239,.184,3140]],
  [[7,0,.183,.17,1370],[12,.187,.189,.175,1732],[15,.404,.21,.19,2200],
    [4,.79,.21,.22,885],[19,.928,.276,.188,2840]]
]
const dye=[0x04b095,0xff5499,0xff9c10,0x5154ff]
function samples(group){
  const a=letterToy(),spiral=spiralPress(),marsh=pocketMarsh()
  for(const [{root},name,x,z,s] of [
    [a,'Snap',letter,1.18,.00142],[spiral,'Press',press,1.183,.001],[marsh,'Catch',pond,1.187,.001]
  ]){
    root.position.set(x,.226,z)
    root.name=name
    root.scale.setScalar(s)
    group.add(root)
  }
  return [
    (n,t)=>{
      const out=n%2,lift=step(.12,.403,t),seat=step(.662,.879,t)
      const free=lift-seat
      const high=out?lift:1-seat
      const bounce=step(.866,.963,t)-step(.976,1.121,t)
      const blink=step(.086,.216,t)-step(.285,.391,t)+step(.71,.823,t)-step(.86,1.076,t)
      a.pose(63*high+24*free+5*bounce,blink,free)
    },
    (n,t)=>{
      const close=step(.076,.452,t)-step(.616,1.021,t)
      const push=step(0,.353,t),pop=step(.768,1.207,t)
      const growth=1-push+pop+.108*(step(1,1.22,t)-step(1.22,1.458,t))
      spiral.pose(close,growth,dye[(t<.58?n-1:n)%dye.length])
    },
    (n,t)=>{
      const turn=step(0,.588,t)
      const drop=step(.495,.82,t)-step(1.029,1.378,t)
      const bump=step(.779,.924,t)-step(.938,1.19,t)
      marsh.pose((n+1)%4+turn,drop,bump)
    }
  ]
}

export default function monsterMaker({scene,track,bus,shop,reduced}){
  const display=new Group()
  display.name='Gloop Lab • Monster Maker'
  display.position.set(maker.x,0,maker.z)
  display.rotation.y=maker.yaw
  scene.add(display)
  const update=makerStock(display),paint=samples(display)
  let clock=0
  const shots=[[1,2],[0,2],[0,2]]
  const state=paint.map((pose,i)=>{
    const [n,t]=shop?[0,2]:shots[i]
    pose(n,t)
    return {n,start:-2,running:false}
  })
  function play(i){
    const s=state[i]
    if(s.running&&clock-s.start<1.451)return
    s.n++
    s.start=clock
    s.running=!reduced
    paint[i](s.n,reduced?2:0)
    if(i===0)slots[i].label=s.n%2?'Snap the crest down':maker.slots[i].label
    if(i===1)slots[i].label='Press a '+['pink','gold','blue','teal'][s.n%4]+' spiral'
    if(i===2)slots[i].label='Catch a dew drop · '+inhabitants[(s.n+2)%4]
    bus?.emit('sound',tones[i])
  }
  const slots=maker.slots.map((s,i)=>s.id?s:{...s,demo:()=>play(i)})
  shop?.register({...maker,slots},products,update)
  track(display,7,.085)
  return time=>{
    clock=time
    if(!shop||reduced||!display.visible)return
    for(let i=0;i<state.length;i++){
      const s=state[i]
      if(!s.running)continue
      const t=clock-s.start
      paint[i](s.n,t)
      if(t>=1.47)s.running=false
    }
  }
}
