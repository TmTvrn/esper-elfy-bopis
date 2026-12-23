// The lines to ride, as plain data the rules and the driving model can use. No page, the same result every time.
import {LINES} from './line-plan.mjs'
import {trackBetween, roomAt, relax, resample, snap, unhook} from './line-shape.mjs'

const STEP = 0.5 // meters between the points of a finished path
const made = new WeakMap()

/**
 * Lines in the floor: [{id, name, l, kind: 'brass'|'lane', path: [[x, z], ...], closed, length, drawn}] in park
 * meters, smooth, a point every half meter or so. `drawn` lines are already part of the park's floor.
 * Without a world the lines are only the ones the plan has drawn.
 */
export function rideLines(layout, world) {
  if (world && made.has(world)) return made.get(world)
  const lines = []
  // The two rings the plan already lays in brass: ridden exactly where they shine.
  for (const [i, r] of (layout.routes || []).entries()) {
    const a = r.path[0],
      b = r.path.at(-1),
      closed = Math.hypot(a[0] - b[0], a[1] - b[1]) < 0.05
    if (closed)
      lines.push(finish({id: 'ring' + i, name: 'Homeward ring', l: String(r.level), kind: 'brass', drawn: true}, r.path.slice(0, -1), true))
  }
  if (world) {
    for (const q of LINES) {
      const nav = world.nav[q.l]
      if (!nav) continue
      for (const [n, path] of lay(nav, q).entries())
        lines.push(
          finish({id: n ? q.id + '-' + (n + 1) : q.id, name: q.name, l: q.l, kind: q.kind, drawn: false}, path, q.closed && path.whole),
        )
    }
    made.set(world, lines)
  }
  return lines
}

function finish(line, path, closed) {
  let length = 0
  for (let i = 1; i < path.length + (closed ? 1 : 0); i++) {
    const a = path[i - 1],
      b = path[i % path.length]
    length += Math.hypot(b[0] - a[0], b[1] - a[1])
  }
  return {...line, path: path.map(p => [+p[0].toFixed(3), +p[1].toFixed(3)]), closed: !!closed, length}
}

/** The pieces of one planned line that a cart can really follow: usually one, more if something seals the floor. */
function lay(nav, q) {
  const stops = q.via.map(p => snap(nav, p)).filter(Boolean)
  if (q.closed) stops.push(stops[0])
  const runs = []
  let run = [],
    broken = false
  for (let i = 1; i < stops.length; i++) {
    const leg = trackBetween(nav, stops[i - 1], stops[i])
    if (leg) run.push(...(run.length ? leg.slice(1) : leg))
    else {
      broken = true
      if (run.length) runs.push(run)
      run = []
    }
  }
  if (run.length) runs.push(run)
  return runs
    .map(path => {
      const closed = q.closed && !broken
      if (closed) path.pop()
      const out = relax(nav, resample(unhook(path), STEP, closed), closed, STEP)
      out.whole = closed
      return out
    })
    .filter(path => path.length > 16 && path.every(p => roomAt(nav, p[0], p[1]) > 0.25))
}
