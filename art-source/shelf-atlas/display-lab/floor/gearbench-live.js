// The Little Inventors samples play independently of purchases beneath
// them. Each second press restores the toy for the next visitor.
import {Group} from 'three'
import {bank,columns,demoY,kits} from './gearbench-feature.js'
import {stock} from './gearbench-packs.js'
import {dropWall} from './gearbench-drop.js'
import {grabber} from './gearbench-clickle.js'
import {linkKit} from './gearbench-link.js'
import {mechanic} from './gearbench-van.js'

const reverse=['Rebuild the wall','Release the ball','Lower the beam','Fold up the bench']
const tones=[
  [[-1,0,.24,.16,850],[4,.251,.188,.197,1100],[8,.545,.123,.22,1280],
    [-6,.765,.156,.18,550],[-10,1.052,.17,.22,445],[2,1.148,.23,.19,890]],
  [[11,0,.157,.16,1620],[8,.234,.128,.139,1320],[4,.488,.128,.17,1190],
    [14,.784,.163,.199,2040],[19,1.141,.145,.174,2850],[23,1.383,.19,.163,3210]],
  [[3,0,.144,.15,770],[6,.234,.144,.164,1180],[10,.512,.122,.17,1330],
    [13,.771,.155,.15,1530],[15,1.042,.166,.179,2050],[22,1.301,.19,.173,2920]],
  [[5,0,.155,.14,1470],[-3,.326,.255,.17,755],[0,.701,.123,.17,838],
    [10,.985,.153,.156,1560],[15,1.337,.101,.17,2370],[19,1.479,.236,.18,2750]]
]

export default function gearbench({scene,track,bus,shop,reduced}){
  const group=new Group()
  group.name='Little Inventors • Gear bench'
  group.position.set(bank.x,bank.y,bank.z)
  group.rotation.y=bank.yaw
  scene.add(group)
  const {badge,show}=stock(group)
  const samples=[dropWall(),grabber(badge),linkKit(badge),mechanic(badge)]
  let clock=0
  for(const [i,sample] of samples.entries()){
    // Turn the end samples slightly inward so the wall openings and the
    // recessed service bay are visible from the centre of the aisle.
    const [dx,z,yaw,end]=[
      [.014,1.341,.318,1.63],[.028,1.325,.06,1.48],[-.072,1.34,-.05,1.4],[0,1.213,-.199,1.73]
    ][i]
    sample.root.position.set(columns[i]+dx,demoY,z)
    sample.root.rotation.y=yaw
    sample.root.scale.setScalar(i===2?.00095:.001)
    group.add(sample.root)
    if(!shop)sample.pose(1,i===0?.985:2)
    Object.assign(sample,{end,n:0,start:-2,running:false})
  }
  function play(i){
    const toy=samples[i]
    if(toy.running&&clock-toy.start<toy.end)return
    toy.n++
    toy.running=!reduced
    toy.start=clock
    toy.pose(toy.n,reduced?2:0)
    slots[i].label=toy.n%2?reverse[i]:bank.slots[i].label
    bus?.emit('sound',tones[i])
  }
  const slots=bank.slots.map((slot,i)=>slot.id?slot:{...slot,demo:()=>play(i)})
  shop?.register({...bank,slots},kits,show)
  track(group,7,.085)
  return time=>{
    clock=time
    if(!shop||reduced||!group.visible)return
    for(const toy of samples)if(toy.running){
      const t=clock-toy.start
      toy.pose(toy.n,t)
      if(t>=toy.end)toy.running=false
    }
  }
}
