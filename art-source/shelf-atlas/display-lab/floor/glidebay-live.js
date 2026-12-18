import feature,{bank,packs,stamps} from './glidebay-feature.js'
import {artLayer,film,hooks} from './peg-display.js'
import {carton} from './fitted-box.js'
import {sampleRack} from './sample-rack.js'
import {carve} from './glidebay-board.js'
import {clip,insert} from './glidebay-guards.js'
import {hover} from './glidebay-scooter.js'
import {openZoomkin} from './zoomkin-launch.js'
import {kickturn} from './kickturn.js'

function stock(group){
  const url=new URL('../prints/vendors/glidebay.webp',import.meta.url)
  const layer=artLayer(group,url,stamps,[2048,1728])
  for(const p of packs){
    let parts
    if(p.slot){
      group.add(hooks(p,1.004,1.513))
      parts={card:layer.card(p,p.ox,p.oy),insert:insert(p),film:film(p)}
    }else parts={carton:carton(p,layer)}
    layer.stock(p,parts,p.u,p.base-.011,1.533)
  }
  return layer
}
const samples=(turn,ride)=>[
  {build:carve,next:'Level the hoverboard',y:.556,z:1.397,duration:1.491,still:.955,
    sound:[[-5,0,.232,.154,460],[1,.19,.143,.157,511],[5,.467,.198,.129,760],
      [9,.73,.144,.123,1070],[14,1.061,.215,.14,1532],[21,1.277,.204,.123,2190]]},
  {build:clip,next:'Unclip the shells',y:.535,z:1.411,duration:1.419,still:.19,
    sound:[[14,.041,.157,.121,1570],[9,.29,.141,.129,1090],[5,.764,.167,.151,872],
      [0,1.091,.146,.145,707],[12,1.324,.129,.17,1350]]},
  {build:badge=>hover(badge,turn),ride,next:'Ride Zoomkin · Kickturn Circuit',y:.271,z:1.338,duration:1.904,still:1,
    sound:[[-5,0,.278,.123,397],[2,.188,.168,.119,731],[6,.483,.228,.156,820],
      [11,.731,.222,.121,1190],[14,1.093,.219,.137,1590],[21,1.413,.153,.14,2160],
      [18,1.702,.127,.119,1900]]}
]
export default function glidebay(context){
  const {scene,track}=context,turn=kickturn()
  const draw=sampleRack(context,{name:feature.stop.name,bank,packs,stock,samples:samples(turn,()=>openZoomkin(context))})
  // Keep the upper rail visible from the cross aisle even when the
  // small shelf mechanisms are too far away to show.
  scene.add(turn.root)
  track(turn.root,22,.2)
  return draw
}
