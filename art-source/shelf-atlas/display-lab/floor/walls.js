import { thimbleWall } from './thimble-wall.js'
import { choirWall } from './choir-wall.js'
import { forgeWall } from './forge-wall.js'
import { charmsWall } from './charms-wall.js'
import { afterlightWall } from './afterlight-wall.js'
import { cabinetWall } from './cabinet-wall.js'
import { metalWall } from './metal-wall.js'
import { relayWall } from './relay-wall.js'
import { atticWalls } from './attic-walls.js'
import { stationWalls } from './station-walls.js'
import { loopWalls } from './loop-walls.js'
import { workshopWalls } from './workshop-walls.js'
import { skyWalls } from './sky-walls.js'
import { bullyWall } from './bullies-wall.js'
import { gloopWall } from './gloop-wall.js'
import { bitWall } from './bit-wall.js'
import { bubbleRetail } from './bubbles-retail.js'
import { vinylWalls } from './vinyl-walls.js'
import { motorWall } from './motor-wall.js'
import { titanWall } from './titans-wall.js'
import { inventWall } from './invent-wall.js'
import { abyssWall } from './abyss-wall.js'
import { oddleWall } from './oddle-wall.js'
import { theaterWall } from './theater-wall.js'
import { puzzleWall } from './puzzle-wall.js'
import { circusWall } from './circus-wall.js'
import { splashWall } from './splash-wall.js'
import { frostWall } from './frost-wall.js'
import { sportsWall } from './sports-wall.js'
import { prismWall } from './prism-wall.js'
import { kitchenWall } from './kitchen-wall.js'
import { gardenWall } from './garden-wall.js'
import { featureKit } from './feature-kit.js'

const bubbleWall={name:'Bubbleform • Tidebauble',key:'tide',ref:35,dept:31,level:0,side:-1,z:20.21,width:8.53,depth:1.12,build:bubbleRetail}
export const walls=[thimbleWall,choirWall,
  forgeWall,
  charmsWall,
  afterlightWall,
  cabinetWall,metalWall,relayWall,
  ...stationWalls,...loopWalls,...atticWalls,...workshopWalls,gloopWall,bubbleWall,
  motorWall,inventWall,bullyWall,...vinylWalls,bitWall,titanWall,abyssWall,...skyWalls,
  oddleWall,theaterWall,puzzleWall,circusWall,splashWall,frostWall,sportsWall,prismWall,
  kitchenWall,gardenWall]
  .sort((a,b)=>a.level-b.level)
export function buildWalls(ctx) {
  for(const wall of walls){
    const {level,side,width,build,depth=1.65}=wall
    const x=wall.x ?? side*(side<0?29.83:29.98)
    const kit=featureKit(ctx,{...wall,x,ry:wall.gallery?0:side?-side*Math.PI/2:Math.PI})
    kit.foot(0,depth/2,width,depth,level===2?7.38:4.66)
    build(kit)
  }
}
