import { CollisionWorld } from '../../../../archive/gray-store/src/game/collision-world.js'
import { PLAYER } from '../../../../archive/gray-store/src/game/player-state.js'

export const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
export const bearing=(a,b)=>Math.atan2(a.x-b.x,a.z-b.z)

// Walk the same path shown on Tab, with normal body clearance. Nothing is
// collected by the guide. Manual movement immediately gives back control.
export function guide(world){
  const collision=new CollisionWorld(world.solids.map(s=>({...s})))
  let path,goal,stuck
  return {
    get active(){ return !!path },
    stop(){ path=null },
    start(player,points,to){
      path=points.length?[...points]:null
      goal=to
      stuck=0
      player.stop()
    },
    step(p,dt){
      if(!path)return
      const next=path[0], d=distance(p,next)
      const last=path.length===1
      const turn=last&&d<.8?goal.yaw:bearing(p,next)
      const angle=turn-p.yaw
      const change=Math.atan2(Math.sin(angle),Math.cos(angle))
      p.yaw+=Math.max(-dt*4,Math.min(dt*4,change))
      const tilt=last&&d<.8?goal.pitch:-.055
      p.pitch+=(tilt-p.pitch)*Math.min(1,dt*10)
      if(d<.005){
        if(!last)path.shift()
        else if(Math.abs(change)<.012&&Math.abs(p.pitch-tilt)<.003){
          path=null
          p.pitch=tilt
          p.yaw=turn
        }
        return
      }
      if(Math.abs(change)>1.1&&d>.8)return
      const t=Math.min(1,dt*4.3/d)
      collision.slide(p,(next.x-p.x)*t,(next.z-p.z)*t,PLAYER.halfWidth,PLAYER.height)
      world.onMove(p)
      stuck=distance(p,next)>d-.0001?stuck+dt:0
      if(stuck>.38){ path=null; return 'Step clear of the shelf, then press F.' }
    }
  }
}
