import {Mesh,Path,PlaneGeometry,Shape} from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {ridePrint} from './rideprints.js'
import {artLayer,die,film,hooks,rim} from './peg-display.js'
import {packs,stamps} from './powerbay-feature.js'
import {box,merge,panel} from './gearbench-parts.js'
import {cell} from './powerbay-cells.js'

function inner(pack,i){
  const g=rim(pack,i?0x063633:0x292420)
  if(i){
    // The photograph has a peg slot below the cut line. A reinforced
    // hanger covers that second image and follows the actual punch.
    const tab=die(new Shape(),pack,[45,1,90,42],7)
    tab.holes.push(die(new Path(),pack,pack.slot,5))
    panel(g,0x063b36,tab,20.42,.72,0)
    box(g,0x0b2820,0,128,-19,170,172,1)
    for(const s of [-1,1]){
      const unit=cell(true)
      unit.position.set(s*34.5,128,0)
      if(s===1)unit.rotation.y=Math.PI
      g.add(unit)
    }
  }
  return merge(pack.name+' insert',g)
}
// The same asymmetric cuts seen before the first flip, reduced from
// turntable scale. A single instance on each hanging card follows stock.
function seals(){
  const ring=new PlaneGeometry(39.2,39.2).translate(-34.5,128-15.1,14.91)
  const rails=new PlaneGeometry(15.2,15.2).translate(34.5,128+10,12.3)
  const paint=ridePrint('pocket-volts/field-1',ring)
  ridePrint('pocket-volts/field-2',rails)
  return new Mesh(mergeGeometries([ring,rails]),paint)
}
export function stock(group){
  const url=new URL('../prints/vendors/powerbay.webp',import.meta.url)
  const {badge,card,show,stock}=artLayer(group,url,stamps,[2048,1024])
  for(const [i,pack] of packs.entries()){
    group.add(hooks(pack,.63,.962))
    const pieces={card:card(pack,1024*i,0),insert:inner(pack,i)}
    if(i){
      pieces.film=film(pack)
      pieces.seals=seals()
    }
    stock(pack,pieces,pack.u,.763,.963)
  }
  return {badge,show}
}
