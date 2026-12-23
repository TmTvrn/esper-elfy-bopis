// A room of the real park with nothing round it: its shelves, its displays and props, a crowd, and a cart to throw at them.
// /lab/crash?room=A3 opens it. window.lab.throw(id, speed) hits something; lab.step(seconds) runs it without waiting.
import * as T from 'three'
import layout from '../../../data/layout.json'
import stock from '../../../data/stock.json'
import products from '../../../data/shift-products.json'
import spots from '../../../data/fallback-job-spots.json'
import D from '../../../data/modelled-rooms.json'
import {ctx, openContext} from '../../core/scene-context.mjs'
import {setRegions, moveObjects, moveRows} from '../../core/relocation.mjs'
import {place, defined, finishProps} from '../../core/prop-kit.mjs'
import '../../building/streets.mjs' // every prop the plan may name
import {stockShelves} from '../../merchandise/shelf-fill.mjs'
import {shelve} from '../../building/fittings/shelf-runs.mjs'
import {walkers} from '../../people/walking-crowds.mjs'
import {run} from '../../core/clock.mjs'
import {buildWorld} from '../sim/work-floor.mjs'
import {createCrashPart} from './index.mjs'

const query = new URLSearchParams(location.search),
  room = query.get('room') || 'A3'
const canvas = document.body.appendChild(document.createElement('canvas')),
  renderer = new T.WebGLRenderer({canvas, antialias: true, preserveDrawingBuffer: true}),
  scene = new T.Scene(),
  cam = new T.PerspectiveCamera(58, innerWidth / innerHeight, 0.05, 200)
renderer.setSize(innerWidth, innerHeight)
renderer.toneMapping = T.ACESFilmicToneMapping
scene.background = new T.Color('#cfe6e2')
scene.add(new T.HemisphereLight('#fff6e6', '#8d7fa8', 2.6))
const sun = new T.DirectionalLight('#fff1d8', 2.4)
sun.position.set(6, 14, 9)
scene.add(sun)

openContext(scene, {
  arrange(rows) {
    moveObjects()
    moveRows(rows)
  },
})
setRegions(ctx.P.moves)
stockShelves()
for (const q of D.items)
  if (q.k === 'run' && q.p === room) {
    ctx.own = q.room || null
    ctx.group('fit' + q.l)
    shelve(q, D.levels[q.l] + q.y + 0.08)
  }
ctx.own = null
const mine = layout.items.filter(q => q.k === 'run' && q.p === room),
  l = String(mine[0].l),
  y = layout.levels[l],
  cx = mine.reduce((a, q) => a + q.b[0] + q.b[2] / 2, 0) / mine.length,
  cz = mine.reduce((a, q) => a + q.b[1] + q.b[3] / 2, 0) / mine.length
ctx.plan = true
const known = new Set(defined())
layout.props.forEach(p => {
  // props that belong to a land come with that land, which is not here
  if (String(p[1]) === l && known.has(p[0]) && Math.hypot(p[2] - cx, p[3] - cz) < 26 && !/^pendant/.test(p[0]))
    place(p[0], l, p[2], y + 0.08 + p[5], p[3], p[4], p[6])
})
finishProps()
const crowd = [[cx - 7, cz - 3], [cx + 7, cz - 3], [cx + 7, cz + 2.4], [cx - 7, cz + 2.4]]
walkers({level: l, y: y + 0.08, path: crowd, closed: true, n: +(query.get('people') ?? 14), seed: 4})
ctx.plan = false
ctx.finish()
const floor = new T.Mesh(
  new T.PlaneGeometry(90, 90, 45, 45).rotateX(-Math.PI / 2),
  new T.MeshStandardMaterial({color: '#d9c7a6', roughness: 0.9}),
)
floor.position.set(cx, y + 0.08, -cz)
floor.name = 'floor'
scene.add(floor)

const world = buildWorld({layout, stock, products, spots})
const me = {l, x: cx, y, z: cz, vx: 0, vz: 0, yaw: 0},
  day = {me, vehicle: 'cart', cart: {held: true}, t: 0},
  kit = {scene, cam, renderer, canvas, ctx, world, layout, still: query.has('still'), parts: {}, head: {yaw: 0, pitch: 0}, stage: null}
const part = (kit.parts.crash = createCrashPart(kit))
part.begin(day)

let t = 0
const costs = []
function step(dt) {
  t += dt
  run(t, dt, {cam})
  me.x += me.vx * dt
  me.z += me.vz * dt
  part.fixed?.(day, dt)
  const from = performance.now()
  part.frame(day, {x: me.x, y: me.y, z: me.z, yaw: me.yaw}, dt, t * 1000)
  costs.push(performance.now() - from)
}
const lab = (window.lab = {
  part,
  world,
  cam,
  me,
  scene,
  costs,
  renderer,
  T,
  at: [cx, cz],
  get list() {
    return world.breakables
  },
  ready: async () => {
    while (!part.census.done) part.census.read(200)
    while (!part.pile) await new Promise(r => setTimeout(r, 30))
  },
  /** Hits something from the side it faces, or from an angle (radians, 0 runs north). */
  throw(id, speed, angle) {
    const b = world.breakables.get(id),
      a = angle ?? Math.atan2(-Math.sin(b.turn), Math.cos(b.turn)),
      dx = Math.sin(a),
      dz = Math.cos(a)
    const contact = {what: b.what, id, l: b.l, x: b.x - dx * (b.d / 2), z: b.z - dz * (b.d / 2), nx: -dx, nz: -dz, speed, at: 'front'}
    part.event({kind: 'hit', t, contact, force: speed > 7 ? 'crash' : speed > 4 ? 'knock' : 'brush'}, day)
  },
  step(seconds) {
    for (let i = 0; i < seconds * 60; i++) step(1 / 60)
  },
  /** Looks at a spot in plan meters from another. */
  look(x, h, z, tx, th, tz) {
    cam.position.set(x, y + h, -z)
    cam.lookAt(tx, y + th, -tz)
  },
  draw() {
    renderer.render(scene, cam)
  },
})
lab.look(cx - 4, 2.4, cz - 5, cx, 1, cz + 3)
let free = !query.has('hold')
addEventListener('keydown', e => e.code === 'Space' && (free = !free))
renderer.setAnimationLoop(() => {
  if (free) {
    step(1 / 60)
    lab.draw()
  }
})
