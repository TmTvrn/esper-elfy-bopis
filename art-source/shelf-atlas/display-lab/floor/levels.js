import { createRoutePlanner } from '../../../../game/src/game/route.js'
import { shaft } from './lift-shaft.js'
import { PLAYER } from '../../../../game/src/game/player-state.js'

export const STEP = 5.4
export const run = 20
export const levels = [
  { name: 'The Station', mark: '▲', dark: '#105568', main: '#169e94', light: '#70e5cf', trim: '#f9aa44' },
  { name: 'The Loop', mark: '●', dark: '#8a3426', main: '#e55135', light: '#ffca57', trim: '#ffbb38' },
  { name: 'The Attic', mark: '◆', dark: '#4b326e', main: '#7d51af', light: '#ff9ec5', trim: '#ef759d' },
]
export const levelOf = p => Math.max(0, Math.min(2, Math.round((p.y || 0) / STEP)))
export const ramps = [0, 1].map(i => {
  const x = i ? -9.15 : 9.15, sign = i ? -1 : 1, start = i ? 26 : 6
  return { i, x, sign, start, end: start + sign * run,
    low: { x, y: i * STEP, z: start - sign * 0.64 },
    high: { x, y: (i+1) * STEP, z: start + sign * (run + 0.64) } }
})
const height = (r, z) => STEP * (r.i + (z - r.start) * r.sign / run)
export function rampAt(p) {
  if (p.z < 6 || p.z > 26) return
  return ramps.find(r => Math.abs(p.x - r.x) < 1.65 && Math.abs(height(r, p.z) - (p.y || 0)) < 0.6)
}
export function followSurface(p) {
  const r = rampAt(p)
  p.y = r ? height(r, p.z) : levelOf(p) * STEP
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
    const voidBox=(minX,maxX,minZ=6+PLAYER.halfWidth)=>flat.push({
      minX,maxX,minZ,maxZ:26-PLAYER.halfWidth,minY:0,maxY:2
    })
    if(i===0)voidBox(7.5,10.8)
    else {
      voidBox(-10.8,shaft.left)
      voidBox(shaft.right,10.8)
      voidBox(shaft.left,shaft.right,shaft.back)
    }
    return createRoutePlanner({ solids: flat })
  })
  return (from, to) => {
    const points = [], target = levelOf(to)
    let position = from, floor = levelOf(from)
    const slope = rampAt(from)
    if (slope) {
      position = target > slope.i ? slope.high : slope.low
      points.push({ ...position, z: target > slope.i ? slope.end : slope.start })
      points.push(position)
      floor = levelOf(position)
    }
    const append = goal => {
      const part = plans[floor](position, goal)
      for (const p of part) points.push({ ...p, y: STEP * floor })
      return part.length > 0
    }
    while (floor !== target) {
      const up = target > floor, r = ramps[up ? floor : floor - 1]
      if (!append(up ? r.low : r.high)) return []
      points.push({ ...points.at(-1), z: up ? r.start : r.end })
      position = up ? r.high : r.low
      points.push({ ...position, z: up ? r.end : r.start }, position)
      floor += up ? 1 : -1
    }
    return append(to) ? points : []
  }
}
