import feature,{bank,packs,stamps} from './softcourse-feature.js'
import {artLayer,film,hooks,rim} from './peg-display.js'
import {carton} from './fitted-box.js'
import {merge} from './gearbench-parts.js'
import {sampleRack} from './sample-rack.js'
import {peel} from './softcourse-jelly.js'
import {match} from './softcourse-stones.js'
import {roll,tray} from './softcourse-track.js'

function stock(group){
  const url=new URL('../prints/vendors/softcourse.webp',import.meta.url)
  // The trial's title is the same ink as the lower front of its box.
  const titles={...stamps,roll:[1806,604,171,25]}
  const layer=artLayer(group,url,titles,[2048,1024])
  for(const [i,p] of packs.entries()){
    let parts
    if(p.slot){
      group.add(hooks(p,.126,.634))
      parts={card:layer.card(p,p.ox,0),rim:merge('Jelly rim',rim(p,0x303044))}
    }else{
      parts={carton:carton(p,layer,i===1?{bottom:stamps.sole}:{})}
      if(p.window)Object.assign(parts,{tray:tray(),film:film(p)})
    }
    layer.stock(p,parts,p.u,p.base-.014,.639)
  }
  return layer
}
const samples=[
  {build:peel,next:'Lay out the jelly track',y:.374,z:.52,duration:2.224,still:0,
    sound:[[4,.148,.159,.12,750],[7,.526,.173,.16,980],[12,.875,.119,.14,1280],
      [17,1.243,.135,.14,1670],[21,1.596,.16,.128,2100],[12,2.026,.107,.115,1310]]},
  {build:match,next:'Return the violet stone',y:.374,z:.511,duration:1.414,still:0,
    sound:[[5,.114,.158,.151,721],[10,.531,.191,.145,1021],[17,.934,.211,.172,1596],
      [22,1.232,.114,.151,2160]]},
  {build:roll,next:'Reset the foam track',y:.3585,z:.514,duration:1.867,still:.588,
    sound:[[0,.116,.128,.148,580],[11,.367,.14,.167,1220],[8,.712,.242,.116,1060],
      [5,1.012,.162,.143,871],[2,1.255,.252,.128,672],[-4,1.538,.102,.133,438],[2,1.717,.101,.12,718]]}
]
export default function softcourse(context){
  return sampleRack(context,{name:feature.stop.name,bank,packs,stock,samples})
}
