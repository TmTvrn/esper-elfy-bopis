// The Turn of the Tide: the park's hourly moment. The spring surges, a crown of water stands up round the pool, and a
// wave of water light runs out from it across every floor, wall and ceiling, down in the Underway and out to the lake.
// It reaches the farthest berth a quarter of a minute later, so every land has something that happens on the hour.
// The lens paints the wave (render/tide-light.mjs), so it needs no extra lamps and costs nothing between shows.
//
//   turn()        start it now. turn(6) starts it six seconds in, for pictures. turn(false) stops it.
//   turnOn()      whether it is running
//   since(x,z)    seconds since the wave passed that spot, or -1. A land's own hourly act reads it inside every():
//                 a clock that strikes, a smile that lights up, a float that opens its eye. Keep acts under 20 seconds.
// By itself it follows the boat that rises from the pool (spring-boats.mjs): first after 45 seconds, then every four minutes.
import * as T from 'three'
import {ctx} from '../core/scene-context.mjs'
import {every, time} from '../core/clock.mjs'
import {cue} from '../sound/index.mjs'
import {smoothstep} from '../core/math.mjs'
import {tide, CX, CZ} from '../render/tide-light.mjs'
import {gemMaterial} from '../building/spring/crystal.mjs'

const calm = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches
const SPEED = 8.5,
  WAIT = 3.2,
  LAST = 22,
  FIRST = 45,
  EVERY = 240
// ---------- the crown of water ----------
// Eleven jets between the pool and its moat, open to the south so the face stays clear, each a twisted crystal of water.
const JETS = []
for (let i = 0; i < 11; i++) {
  const a = ((-38 + i * 25.6) * Math.PI) / 180
  JETS.push([CX + 8.6 * Math.cos(a), CZ + 8.6 * Math.sin(a), i])
}
let crown, drops

function build() {
  const g = new T.BufferGeometry(),
    p = [],
    c = [],
    f = [],
    R = [[0.34, 0], [0.2, 0.16], [0.24, 0.42], [0.17, 0.7], [0.3, 0.9], [0.05, 1]],
    n = 6,
    A = new T.Color('#1b8fd0'),
    B = new T.Color('#e8fffb')
  const pt = (k, j) => {
    const a = (j / n) * 6.2832 + k * 0.55
    return [R[k][0] * Math.cos(a), R[k][1], R[k][0] * Math.sin(a)]
  }
  const tri = (a, b, d) => {
    for (const [q, u, v] of [a, b, d]) {
      p.push(...q)
      const m = A.clone().lerp(B, Math.min(1, q[1] * 1.05))
      c.push(m.r, m.g, m.b)
      f.push(u, v)
    }
  }
  for (let k = 0; k < R.length - 1; k++)
    for (let j = 0; j < n; j++) {
      const q = [pt(k, j), R[k][1] * 6, j / n],
        r = [pt(k, j + 1), R[k][1] * 6, (j + 1) / n],
        s = [pt(k + 1, j + 1), R[k + 1][1] * 6, (j + 1) / n],
        t = [pt(k + 1, j), R[k + 1][1] * 6, j / n]
      tri(q, t, r)
      tri(r, t, s)
    }
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3))
  g.setAttribute('color', new T.Float32BufferAttribute(c, 3))
  g.setAttribute('aFlow', new T.Float32BufferAttribute(f, 2))
  crown = new T.InstancedMesh(g, gemMaterial({flow: true, opacity: 0.86, rim: 0.9}), JETS.length)
  crown.name = 'crown of water'
  drops = new T.InstancedMesh(new T.IcosahedronGeometry(0.1, 0), new T.MeshBasicMaterial({color: '#dffcff'}), JETS.length * 9)
  drops.name = 'spray'
  for (const o of [crown, drops]) {
    o.frustumCulled = false
    o.userData.moving = o.userData.plan = true
    o.visible = false
    ctx.group('spring').add(o)
  }
}
const M = new T.Matrix4(),
  q = new T.Quaternion(),
  P = new T.Vector3(),
  K = new T.Vector3(),
  up = new T.Vector3(0, 1, 0)

let start = null,
  told = 0,
  round = -1
/** hold: the hours pass without it, for as long as the tour (guest/film-tour.mjs) is running. */
export const hours = {hold: false}

function pose(now) {
  const r = (now - WAIT) * SPEED,
    k = smoothstep(WAIT - 0.6, WAIT + 1.4, now) * (1 - smoothstep(LAST - 6, LAST - 0.5, now))
  tide.uTide.value.set(r, k * (calm ? 0.4 : 1), now * 0.9)
  for (const [x, z, i] of JETS) {
    // They stand up from the back to the front, sway, and drop together.
    const lag = Math.abs(i - 5) * 0.16,
      h =
        (3.6 + 1.5 * Math.cos((i - 5) * 0.55)) *
        smoothstep(0.2 + lag, 2.6 + lag, now) *
        (1 - smoothstep(LAST - 7 - lag, LAST - 4.4 - lag, now)) *
        (1 + 0.06 * Math.sin(now * 3.1 + i * 1.7))
    q.setFromAxisAngle(up, now * 1.3 + i)
    crown.setMatrixAt(i, M.compose(P.set(x, 0.36, -z), q, K.set(1 + 0.12 * h, Math.max(h, 0.001), 1 + 0.12 * h)))
    for (let j = 0; j < 9; j++) {
      const u = (now * 0.75 + j / 9 + i * 0.37) % 1,
        a = j * 2.4 + i,
        s = h > 1 ? (1 - u) * 1.1 : 0
      P.set(x + Math.cos(a) * u * 1.15, 0.36 + h + u * 1.1 - u * u * 3.4, -(z + Math.sin(a) * u * 1.15))
      drops.setMatrixAt(i * 9 + j, M.compose(P, q, K.setScalar(Math.max(s, 0.001))))
    }
  }
  crown.instanceMatrix.needsUpdate = drops.instanceMatrix.needsUpdate = true
  crown.visible = drops.visible = now > 0.1 && now < LAST - 3.6
}

/** Start the show, start it some seconds in, or stop it with false. */
export function turn(at = 0) {
  if (at === false) {
    start = null
    if (crown) crown.visible = drops.visible = false
    tide.uTide.value.set(-1, 0, 0)
    return false
  }
  if (!crown) build()
  start = time.value - (at === true ? 0 : at)
  told = 0
  pose(time.value - start)
  return true
}
export const turnOn = () => start !== null
export const since = (x, z) => {
  if (start === null) return -1
  const s = time.value - start - WAIT - Math.hypot(x - CX, z - CZ) / SPEED
  return s < 0 ? -1 : s
}
every((t, dt, {cam} = {}) => {
  const n = Math.floor((t - FIRST) / EVERY)
  if (t >= FIRST && n !== round) {
    round = n
    if (!hours.hold && t - FIRST - n * EVERY < 2) turn()
  }
  if (start === null) return
  const now = t - start
  if (now > LAST + 20 || now < 0) {
    turn(false)
    return
  }
  if (told < 1) {
    told = 1
    cue('tide', 0.8)
  }
  // Each guest hears it when it gets to them.
  if (told < 2 && cam && (now - WAIT) * SPEED > Math.hypot(cam.position.x - CX, cam.position.z + CZ)) {
    told = 2
    cue('turned', 0.6)
  }
  pose(now)
})
