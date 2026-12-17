import {Group} from 'three'
import feature,{bank,demoY,kits} from './sproutlab-feature.js'
import {cartons} from './sproutlab-packs.js'
import {rootlight} from './sproutlab-rootlight.js'
import {podGuard} from './sproutlab-guard.js'
import {ripple} from './sproutlab-ripple.js'

const prompts=[
  ['Dig again • 2 of 3','Dig again • 3 of 3','Lift the trowel'],
  ['Return the seed'],
  ['Press the glass drop','Fold the leaves']
]
const click=[-3,0,.076,.17,620]
function notes(i,stage){
  if(!stage)return [[8,0,.189,.15,1200],[1,.158,.207,.16,930]]
  if(!i)return [click,[4*stage,.14,.236,.16,1950],[4*stage+7,.313,.184,.13,2460]]
  if(i===1)return [click,[5,.176,.146,.19,1120],[17,.312,.26,.134,2420],
    [9,.613,.119,.129,1540],[-7,.93,.164,.182,610],[0,1.116,.132,.15,860]]
  return stage===1?[[2,0,.177,.12,740],[4,.184,.18,.128,1130],click]:
    [[10,0,.158,.14,1880],[16,.294,.233,.166,2480],[19,.45,.192,.125,2400],[24,.638,.239,.13,3210]]
}

export default function sproutlab({scene,track,bus,shop,reduced}){
  const group=new Group()
  group.name=feature.stop.name
  group.position.set(bank.x,bank.y,bank.z)
  group.rotation.y=bank.yaw
  scene.add(group)
  const show=cartons(group)
  const samples=[rootlight(),podGuard(),ripple()]
  let clock=0
  for(const [i,toy] of samples.entries()){
    const {u,name}=kits[i]
    toy.root.name=name+' sample'
    toy.root.position.set(u,demoY,[1.271,1.281,1.252][i])
    toy.root.rotation.y=[.259,0,-.126][i]
    toy.root.scale.setScalar(.001)
    group.add(toy.root)
    toy.stage=0
    toy.pose(shop?0:toy.steps,!shop&&i===1?.58:2)
  }
  function play(i){
    const toy=samples[i]
    if(toy.running&&clock<toy.end)return
    const stage=toy.stage=(toy.stage+1)%(toy.steps+1)
    toy.start=clock
    toy.end=clock+toy.duration(stage)
    toy.running=!reduced
    toy.pose(stage,reduced?2:0)
    slots[i].label=stage?prompts[i][stage-1]:kits[i].label
    bus?.emit('sound',notes(i,stage))
  }
  const slots=bank.slots.map((slot,i)=>slot.id?slot:{...slot,demo:()=>play(i)})
  shop?.register({...bank,slots},kits,show,feature.stop)
  track(group,7,.12)
  return t=>{
    clock=t
    if(!shop||reduced||!group.visible)return
    for(const toy of samples)if(toy.running){
      toy.pose(toy.stage,t-toy.start)
      if(t>=toy.end)toy.running=false
    }
  }
}
