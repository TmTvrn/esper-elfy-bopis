// Seed Court, the hall north of the spring: signpost, guardian wall, water station, ceiling and floor, and a visiting family.
// It fits around the two original reader-oriented guide maps, direction arrows and service fixtures. Distances in plan metres.

import {seedCourtShapes} from './seed-court-shapes.mjs'
import {buildSeedSignpost} from './seed-signpost.mjs'
import {buildSeedGuardianWall} from './seed-guardian-wall.mjs'
import {buildSeedWaterStation} from './seed-water-station.mjs'
import {buildSeedVaultAndFloor} from './seed-vault-and-floor.mjs'
import {buildSeedVisitors} from './seed-visitors.mjs'// Seed Court, Station. Fit around the two original reader-oriented guide maps,
// direction arrows and service fixtures. Distances in plan metres.

export function buildSeedCourt(){
 const sides=[-1,1], gold='#ffa63d', sun='#fff3a4', bronze='#ad5030', ink='#211632', plum='#56265c',
       violet='#b479e4', mint='#6affd8', jade='#108b83', rose='#f3356b', wine='#9c244c', sea='#124265',
       amber='#ff962e', cream='#fff9d6', aqua='#2ce6ff', deepPlum='#381742', berry='#d42458'
 const {finish,finishGlass,tint,face,useLift,tri,quad,tQuad,fan,disc,tDisc,lathe,gem,plate,line,leaf,bevelLeaf,star,chevron,skiff}=seedCourtShapes({gold,sun,sides,bronze,rose,aqua,mint})
 buildSeedSignpost({face,lathe,ink,deepPlum,gold,mint,aqua,jade,quad,tri,bronze,sun,useLift,sides,bevelLeaf,leaf,gem,star,cream,plate,line,wine,rose,berry,plum,disc,skiff,amber,finish})
 const {surface,guide}=buildSeedGuardianWall({tri,tint,face,plate,plum,gold,sun,bronze,sides,bevelLeaf,quad,leaf,jade,line,gem,wine,star,lathe,ink,fan})
 buildSeedWaterStation({face,surface,plate,gold,sun,bronze,sides,ink,disc,line,cream,gem,leaf,tQuad,lathe,bevelLeaf,wine,berry,star})
 buildSeedVaultAndFloor({face,surface,plate,bronze,gold,sides,line,leaf,gem,fan,tQuad,aqua,sun,tri,plum,wine,mint,cream,star,bevelLeaf,finish,tint,tDisc,disc,chevron,ink,jade,finishGlass})
 buildSeedVisitors({sides,line,gem,disc,ink,gold,tri,rose,face,plum,lathe,leaf,sun,cream,bevelLeaf,violet,guide,bronze,aqua,star,mint,jade,plate,wine,skiff,tQuad,amber,finish,finishGlass})
}
export {buildSeedCourt as seedCourt} // forward
