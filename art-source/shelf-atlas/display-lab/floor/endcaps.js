import { anchors, bayHalf } from './anchors.js'
import { endSign } from './department-signs.js'
import { featureKit } from './feature-kit.js'
import { organEnd, elementEnd } from './duet-ends.js'
import { idolEnd } from './idol-end.js'
import { snapEnd } from './capsule-end.js'
import { expeditionEnd } from './expedition-end.js'
import { mirrorEnd, napEnd } from './gloss-ends.js'
import { kiteEnd, pitEnd } from './fast-ends.js'
import { midnightEnd, glitchEnd } from './haunt-ends.js'
import { puzzleEnd, sportsEnd } from './play-ends.js'
import { stitchEnd, nurseryEnd } from './soft-ends.js'
import { bubbleEnd, quarryEnd } from './wet-ends.js'

// One collection occupies a single end. The offset keeps the aisle-facing
// edge flush with the normal shelves. Derive the tour from the same mount.
const width=1.84,depth=.55,offset=.35-width/2
const ends=[
  // Bay, side, key, collection, reference, builder, camera distance, lateral step
  [31,-1,'bubble-tricks','Bubbleform • Hoop tricks',35,bubbleEnd,2.35,.27],
  [26,-1,'kite','Jet Kites',6,kiteEnd,2.34,.06],
  [25,1,'pit','Motor Pool • The lift',46,pitEnd,2.29,.08],
  [1,1,'witching','Witching Hour',9,midnightEnd,2.33,.09],
  [10,-1,'glitch','Pocket Arcade • Boss battle',30,glitchEnd,2.32,-.07],
  [36,1,'flick','Orbit League • Flick court',31,sportsEnd],
  [45,1,'decoder','Puzzle Palace • Decoder tiles',19,puzzleEnd],
  [6,-1,'vanity','Palace Charms • Heart mirror',36,mirrorEnd,2.35,-.09],
  [41,-1,'dreams','Moon Buddies • Dream room',134,napEnd,2.35,.08],
  [17,-1,'organ','Noise Parade • Pipe organ',3,organEnd,2.30,.03],
  [16,1,'frostfire','Frostfire',13,elementEnd,2.32,-.04],
  [44,-1,'idol','Grand Idol Thrum',37,idolEnd],
  [34,-1,'caps','Snap Caps',60,snapEnd,2.31,-.04],
  [42,-1,'expedition','Little Wild • Ranger Gecko',29,expeditionEnd,2.32,.07],
  [41,1,'stitches','Soft Studio • Stitch by stitch',25,stitchEnd,2.35,-.24],
  [23,1,'nursery','Hatchwood • The night nursery',14,nurseryEnd,2.35,.15],
  [22,-1,'quarry','Bolt Crew • Crystal quarry',23,quarryEnd,2.23,-.27],
]
export const endcaps=ends.map(([dept,side,key,name,ref,build,d=2.36,u=.15])=>{
  const level=anchors.findIndex(row=>row.some(([id])=>id===dept))
  const [,x,z,q]=anchors[level].find(([id])=>id===dept)
  const a=q*Math.PI/2,ry=a+side*Math.PI/2
  const X=x+side*bayHalf*Math.cos(a)+offset*Math.sin(a)
  const Z=z-side*bayHalf*Math.sin(a)+offset*Math.cos(a)
  const mount={x:X,z:Z,level,ry,dept,name,width}
  const shot=[key,name,ref,level,X+d*Math.sin(ry)+u*Math.cos(ry),
    Z+d*Math.cos(ry)-u*Math.sin(ry),X,Z,1.23]
  return {dept,side,mount,shot,build}
})
export const endTour=endcaps.map(e=>e.shot)

export function mountEnd(ctx,b,sign,fitEnd,stock){
  const stand=endcaps.find(t=>t.dept===+b.id && t.side===sign)
  if(!stand)return false
  const edge=fitEnd(b,sign,width,depth)
  if(!edge)throw Error('Insufficient space for '+stand.mount.name)
  stand.build(featureKit(ctx,stand.mount))
  endSign(b,stock,sign,offset,width,2.14,edge)
  return true
}
