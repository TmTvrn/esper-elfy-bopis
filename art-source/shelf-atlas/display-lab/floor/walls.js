import { atticWalls } from './attic-walls.js'
import { stationWalls } from './station-walls.js'
import { loopWalls } from './loop-walls.js'
import { featureKit } from './feature-kit.js'

export const walls=[...stationWalls,...loopWalls,...atticWalls]
export function buildWalls(ctx) {
  for(const wall of walls){
    const {level,side,z,width,build}=wall
    const x=side*(side<0?29.83:29.98),ry=-side*Math.PI/2
    const kit=featureKit(ctx,{...wall,x,ry})
    kit.foot(0,.825,width,1.65,level===2?7.38:4.66)
    build(kit)
  }
}
