// Which eyes can see the spring's glints and the Grin stage. Run from the console with study.eyeTest() and study.eyeTest('grin').
import * as T from 'three'
import {V, ctx} from '../core/scene-context.mjs'

// Pupil-centre checks include rails, sign planes, show pieces and opaque walls.
// The renderer masks circular apertures in a shader, so mirror that rule for CPU rays.
// eyeTest('grin') instead counts clear rays to the six dress eyes and two guardian eyes from
// level 0 at a 1.62 m eye: the Fossil Dig, Relay Works and side stair east of the side exit,
// and the bright bypass south of the admission curtain, with Grin shut and open.
export function eyeTest(world, mode) {
  world.updateMatrixWorld(true)
  // Camera-facing light sprites have no solid extent and their own raycast
  // requires a display camera. These rays originate at the visitor's eyes.
  const solid = []
  world.traverse(o => {
    if (o.isMesh && !o.material.transparent) solid.push(o)
  })
  if (mode === 'grin') return grinTest(solid)
  const rows = []
  for (const z of [1.6, 13.65])
    for (const h of [1.03, 1.62])
      for (const x of z < 2 ? [0] : [-6, -4, -2, 0, 2, 4, 6]) {
        const from = V(x, h, z),
          row = [x, h, z]
        for (const side of [-1, 1]) {
          const end = V(side * 1.62 + 0.15, 8.9, 23.58)
          const dir = end.clone().sub(from),
            dist = dir.length()
          const hits = new T.Raycaster(from, dir.normalize(), 0.01, dist - 0.32).intersectObjects(solid, false)
          const block = hits.find(
            ({object: o, point: p}) => !o.material.transparent && !(o.name === 'floor' && p.y > 4 && Math.hypot(p.x, p.z + 28) < 14.2),
          )
          row.push(block ? block.object.parent.name + '/' + (block.object.name || 'mesh') + '@' + block.distance.toFixed(2) : 'clear')
        }
        rows.push(row)
      }
  return rows
}

function grinTest(solid) {
  // Every ray is a yes/no test. Try the local walls first and stop on the
  // first opaque hit. A prop in a hidden group or a visitor cannot screen
  // the performance. A failed check must leave the door state intact.
  const fixed = o => {
    for (; o; o = o.parent) if (!o.visible || o.name.startsWith('people')) return false
    return true
  }
  const priority = o =>
    o.parent.name === 'doorsG' ? 0 : o.parent.name === 'shellG' ? 1 : o.parent.name.endsWith('G') ? 2 : o.isInstancedMesh ? 4 : 3
  const ordered = solid.slice().sort((a, b) => priority(a) - priority(b))
  const ray = new T.Raycaster(),
    hits = []
  const blocks = o => {
    hits.length = 0
    ray.intersectObject(o, false, hits)
    return hits.length > 0
  }
  const eyes = []
  for (const s of [-1, 1])
    for (const [x, y] of [[3.67, 5.02], [4.97, 3.79], [5.6, 2.34]])
      eyes.push([-28.55 + s * x, 1.5 + y, 75])
  for (const s of [-1, 1]) eyes.push([-36.89 + s * 0.58, 7.08, 74.45])
  const rows = [],
    doors = ctx.groups.doorsG,
    was = doors.visible
  try {
    for (const open of [false, true]) {
      doors.visible = !open
      const candidates = ordered.filter(fixed)
      for (const [zone, x0, x1, z0, z1] of [['side', -19, -9, 62, 80], ['bypass', -34, -26, 50, 58]]) {
        let n = 0,
          seen = 0
        const where = new Set()
        for (let x = x0; x <= x1; x += 2)
          for (let z = z0; z <= z1; z += 2) {
            const from = V(x, 1.62, z)
            for (const e of eyes) {
              const dir = V(...e).sub(from),
                dist = dir.length()
              ray.set(from, dir.normalize())
              ray.near = 0.01
              ray.far = dist - 0.02
              n++
              if (!candidates.some(blocks)) {
                seen++
                where.add(x + ',' + z)
              }
            }
          }
        rows.push([open ? 'open' : 'shut', zone, n, seen, [...where].join(' ') || 'none'])
      }
    }
  } finally {
    doors.visible = was
  }
  return rows
}
