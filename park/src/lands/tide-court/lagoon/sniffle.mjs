// SNIFFLE: the doorway with a cold, the blue wall, the shelf of bath toys, the crates and the mat. Parts are in sniffle/.
import {Set3, T, turned, ring, ball, PI} from '../../../style/pbr/kit.mjs'
import {D, door, doorPart} from './sniffle/door.mjs'
import {lanterns} from './sniffle/lanterns.mjs'
import {wall, shelf, crates, mat} from './sniffle/left.mjs'

export const ready = true

// The falling drops: across, height at t = 0, width. They hang 0.2 behind the front of the doorway, the three large ones close under the arch.
const DROPS = [[-0.29, 1.85, 0.13], [-0.08, 1.8, 0.13], [0.27, 1.55, 0.13], [0.1, 1.28, 0.085], [-0.24, 1.08, 0.075], [0.22, 0.82, 0.075], [-0.04, 0.45, 0.06]]
const WET = {a: '#2f8fe0', b: '#0c3f9a', c: '#ffffff', smooth: 70}
// a drop: a round belly drawn up to a slim point, 2.6 times as high as wide. Its middle is at the belly, width 1 at size 1.
const DROP = () => turned([[0, -0.55], [0.3, -0.48], [0.48, -0.25], [0.5, 0], [0.4, 0.32], [0.23, 0.7], [0.11, 1.15], [0.04, 1.65], [0, 2.05]], 10)
const CYCLE = 6,
  LOW = 0.3,
  SPAN = 1.65

export function build() {
  const s = new Set3('sniffle')
  wall(s)
  door(s)
  lanterns(s)
  shelf(s)
  crates(s)
  mat(s)
  // all drops in one mesh; the last one is the drop on the nose
  doorPart(s, 'drops')
  const shape = DROP(),
    all = [...DROPS.map(([x, y, w]) => ({x, y, z: -0.2, w})), {x: 0, y: 1.78, z: 0.232, w: 0.12}]
  for (const d of all) s.add('eye', shape, {at: [d.x, d.y, d.z], size: d.w, into: 'drops', ...WET})
  doorPart(s, 'ripple', [0, 0.052, -0.05])
  const film = {a: '#9fd8ff', b: '#4f9fd0', k: [0.3]}
  s.add('glass', ring(0.3, 0.008, {n: 28, m: 4}), {turn: [PI / 2, 0, 0], into: 'ripple', ...film})
  // the floor under the nose stays wet: a thin ring
  s.add('glass', ring(0.27, 0.007, {n: 28, m: 4}), {matrix: D, at: [0, 0.047, -0.05], turn: [PI / 2, 0, 0], size: [1.25, 0.72, 1], ...film})
  // specks of light in the niche, most of them low: spray from the drops
  const rnd = i => ((Math.sin(i * 91.7) * 4375.85) % 1 + 1) % 1
  for (let i = 0; i < 28; i++) s.add('lamp', ball(0.012 + 0.012 * rnd(i + 40), 0), {matrix: D, at: [-0.5 + rnd(i) * 1.0, i < 20 ? 0.06 + 0.45 * rnd(i + 9) ** 1.4 : 0.55 + 1.4 * rnd(i + 9), -0.82 - 0.02 * rnd(i + 3)], a: '#9fd0ff', b: '#4060c0', c: '#ffffff', k: [1.6]})
  const group = s.finish()

  const part = n => group.getObjectByName(n),
    fanL = part('fanL'),
    fanR = part('fanR'),
    sign = part('sign'),
    ripple = part('ripple'),
    mesh = part('drops').children[0],
    P = mesh.geometry.attributes.position,
    base = P.array.slice(),
    each = P.count / all.length,
    qL = fanL.quaternion.clone(),
    up = sign.position.y,
    roll = new T.Quaternion(),
    Z = new T.Vector3(0, 0, 1)
  mesh.frustumCulled = false
  const smooth = x => x * x * (3 - 2 * x)
  /** Moves one drop from where it stands at t = 0 to height y, k times its size; the neck stays with the belly. */
  const put = (i, y, k) => {
    const d = all[i]
    for (let v = i * each; v < (i + 1) * each; v++) P.setXYZ(v, d.x + (base[3 * v] - d.x) * k, y + (base[3 * v + 1] - d.y) * k, d.z + (base[3 * v + 2] - d.z) * k)
  }
  const tick = t => {
    // the sneeze: four seconds of swelling, then the drop falls and all sinks back. At t = 0 it is at its fattest.
    const u = (((t + 4) % CYCLE) + CYCLE) % CYCLE,
      swell = u <= 4 ? smooth(u / 4) : 1 - smooth(Math.min(1, (u - 4) / 0.7))
    DROPS.forEach(([, y0], i) => {
      const y = LOW + ((((y0 - LOW - 0.22 * t) % SPAN) + SPAN) % SPAN)
      // small as it forms under the arch, gone as it meets the floor
      put(i, y, y0 === y ? 1 : Math.min(1, (LOW + SPAN - y) / 0.18, (y - LOW) / 0.08 + 0.15))
    })
    const nose = all.length - 1,
      fall = u > 4 ? u - 4 : 0
    if (fall) {
      if (fall < 0.62) put(nose, Math.max(0.09, all[nose].y - 4.9 * fall * fall), 1)
      else put(nose, all[nose].y, 0.001)
    } else {
      // the neck stays at the nose while the belly grows
      const k = 0.3 + 0.7 * swell
      put(nose, all[nose].y + 2.05 * all[nose].w * (1 - k), k)
    }
    P.needsUpdate = true
    const run = (u - 4.62) / 0.9
    ripple.visible = run > 0 && run < 1
    if (ripple.visible) ripple.scale.set(0.25 + run * 1.3, 1 - 0.8 * run, 0.25 + run * 0.9)
    const breath = (swell * PI) / 180
    fanL.quaternion.copy(qL).multiply(roll.setFromAxisAngle(Z, breath))
    fanR.quaternion.copy(qL).multiply(roll.setFromAxisAngle(Z, -breath))
    sign.position.y = up + 0.006 * swell
  }
  tick(0)
  return {group, tick}
}
