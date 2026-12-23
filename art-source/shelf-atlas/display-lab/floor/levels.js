import { createRoutePlanner } from '../../../../archive/gray-store/src/game/route.js'
import { shaft } from './lift-shaft.js'
import { PLAYER } from '../../../../archive/gray-store/src/game/player-state.js'

import { STEP, run, sideX, rampPoint, onCurve, stations } from './curve.js'
export { STEP, run }
export const levels = [
  { name: 'The Station', mark: '▲', dark: '#105568', main: '#169e94', light: '#70e5cf', trim: '#f9aa44' },
  { name: 'The Loop', mark: '●', dark: '#8a3426', main: '#e55135', light: '#ffca57', trim: '#ffbb38' },
  { name: 'The Attic', mark: '◆', dark: '#4b326e', main: '#7d51af', light: '#ff9ec5', trim: '#ef759d' },
]
export const levelOf = p => Math.max(0, Math.min(2, Math.round((p.y || 0) / STEP)))
export const ramps=[0,1].map(i=>{
  const x=i?-sideX:sideX
  const front={x,y:i?2*STEP:0,z:5.36}
  const rear={x:i?-1.36:1.36,y:STEP,z:24.5}
  return {i,x,low:i?rear:front,high:i?front:rear}
})
export function rampAt(p){
  const hit=onCurve(p)
  return hit && ramps[hit.i]
}
export function followSurface(p){
  p.y=onCurve(p)?.y??levelOf(p)*STEP
}

// Ascend or descend on the same centreline. When turning around mid-bend,
// return to the centre along a ray of constant height before proceeding.
const paths=ramps.map(({i})=>stations(i,.45).map(s=>({s,p:rampPoint(i,s)})))
function cross(points,i,up,at){
  const path=paths[i]
  if(at)points.push(rampPoint(i,at.s))
  for(let k=0;k<path.length;k++){
    const {s,p}=path[up?k:path.length-1-k]
    if(at&&(up?s<=at.s:s>=at.s))continue
    points.push({...p})
  }
  const landing=up?ramps[i].high:ramps[i].low
  points.push({...landing})
  return landing
}

// Search each landing independently. The two ramps are the only links.
// The same polyline drives both the overhead map and the dots on the slope.
export function floorPlanner({ solids }) {
  const plans = levels.map((_, i) => {
    const base = STEP * i
    const flat = solids.filter(s => s.maxY > base + 0.05 && s.minY < base + 1.8)
      .map(s => ({ ...s, minY: 0, maxY: 2 }))
    // The cabin and its two short bridges are walkable. A visitor who
    // detours inside on an order must still get a route out to the ramp.
    const voidBox=(minX,maxX,minZ=6+PLAYER.halfWidth,maxZ=26-PLAYER.halfWidth)=>flat.push({
      minX,maxX,minZ,maxZ,minY:0,maxY:2
    })
    // Match the outer guard faces. Extending to the deck lip would
    // exclude the last 3 cm of walkable floor alongside each guard.
    if(i===0)voidBox(7.73,10.37,6+PLAYER.halfWidth,17.9)
    else {
      // The centre four metres on 02 are a real terrace, linked to the
      // rear gallery. A flat-floor search cannot cut across either arc.
      // The planner inflates boxes by the player's half-width. Compensate
      // at both open mouths so the last stride onto the pad is routable.
      const outer=2+(i===1?PLAYER.halfWidth:0)
      voidBox(-10.8,-outer)
      voidBox(-2,2,6+PLAYER.halfWidth,i===1?23.15:26-PLAYER.halfWidth)
      voidBox(outer,shaft.left)
      voidBox(shaft.right,10.8)
      voidBox(shaft.left,shaft.right,shaft.back)
    }
    return createRoutePlanner({ solids: flat })
  })
  return (from, to) => {
    const points = [], target = levelOf(to)
    let position = from, floor = levelOf(from)
    const slope=onCurve(from)
    if(slope){
      position=cross(points,slope.i,target>slope.i,slope)
      floor=levelOf(position)
    }
    const append = goal => {
      const part = plans[floor](position, goal)
      for (const p of part) points.push({ ...p, y: STEP * floor })
      return part.length > 0
    }
    while (floor !== target) {
      const up = target > floor, r = ramps[up ? floor : floor - 1]
      if (!append(up ? r.low : r.high)) return []
      position=cross(points,r.i,up)
      floor += up ? 1 : -1
    }
    return append(to) ? points : []
  }
}
