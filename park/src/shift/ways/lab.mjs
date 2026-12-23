// The ways without the park: the plan's floor, flat walls where nobody can stand, and everything this folder puts on it.
//   node tools/day-shot.mjs out.jpg --lab ways --do "lab.view('0', -52, 29, 3.14, -0.3)"
// lab.view(level, x, z, yaw, pitch) · lab.line(id, fraction) · lab.keys(true) starts again with every key and tool
import * as T from 'three'
import layout from '../../../data/layout.json'
import stock from '../../../data/stock.json'
import products from '../../../data/shift-products.json'
import spots from '../../../data/fallback-job-spots.json'
import {buildWorld} from '../sim/work-floor.mjs'
import {Day} from '../day/day.mjs'
import {openSave} from '../day/save.mjs'
import {createWaysPart} from './part.mjs'

const world = buildWorld({layout, stock, products, spots}),
  renderer = new T.WebGLRenderer({antialias: true}),
  scene = new T.Scene(),
  cam = new T.PerspectiveCamera(70, innerWidth / innerHeight, 0.05, 200)
renderer.setSize(innerWidth, innerHeight)
renderer.toneMapping = T.ACESFilmicToneMapping
document.body.append(renderer.domElement)
scene.background = new T.Color('#3b4a63')
scene.add(new T.HemisphereLight('#fff2df', '#3a3050', 2.4))
const sun = new T.DirectionalLight('#ffe2b8', 1.4)
sun.position.set(4, 9, 3)
scene.add(sun)

// Walls: a low block wherever the floor bitmap says nobody stands.
const block = new T.BoxGeometry(0.25, 1.1, 0.25),
  stone = new T.MeshStandardMaterial({color: '#6a6f86', roughness: 0.8})
for (const [l, g] of Object.entries(world.grids)) {
  const floor = new T.Mesh(
    new T.PlaneGeometry(g.w * 0.125, g.h * 0.125),
    new T.MeshStandardMaterial({color: l === 'B' ? '#585a66' : '#b7a996', roughness: 0.7}),
  )
  floor.rotation.x = -Math.PI / 2
  floor.position.set(g.x0 + g.w / 16, g.y + 0.06, -(g.z0 + g.h / 16))
  const at = []
  for (let j = 0; j < g.h - 1; j += 2)
    for (let i = 0; i < g.w - 1; i += 2)
      if (!g.open[j * g.w + i] && [-2, 2, -2 * g.w, 2 * g.w].some(d => g.open[j * g.w + i + d])) at.push([i, j])
  const walls = new T.InstancedMesh(block, stone, at.length),
    m = new T.Matrix4()
  at.forEach(([i, j], n) => walls.setMatrixAt(n, m.makeTranslation(g.x0 + (i + 1) / 8, g.y + 0.6, -(g.z0 + (j + 1) / 8))))
  floor.userData.level = walls.userData.level = l
  scene.add(floor, walls)
}

let day, part
function start(keys) {
  part?.end(day)
  const save = openSave(null)
  if (keys) save.week = {...save.week, keys: ['crew', 'under'], tools: ['scooter', 'tube']}
  day = new Day(world, {seed: 1, weekday: 0, save})
  part = createWaysPart({scene, cam, renderer, ctx: {groups: {}}, world, layout, still: false, parts: {}})
  part.begin(day)
}
let now = 0
function draw(frames = 1) {
  for (let i = 0; i < frames; i++) {
    part.frame(day, null, 1 / 30, (now += 33))
    for (const e of day.events.splice(0)) part.event(e, day)
  }
  const l = day.me.l
  for (const o of scene.children) if (o.userData.level) o.visible = o.userData.level === l
  renderer.render(scene, cam)
  return {calls: renderer.info.render.calls, tris: renderer.info.render.triangles}
}
function view(l, x, z, yaw = 0, pitch = -0.3, frames = 3) {
  Object.assign(day.me, {l, x, z, yaw, y: world.levels[l]})
  cam.position.set(x, world.levels[l] + 1.62, -z)
  cam.rotation.set(pitch, -yaw, 0, 'YXZ')
  return draw(frames)
}
start(false)
window.lab = {
  view,
  draw,
  keys: start,
  get day() {
    return day
  },
  get part() {
    return part
  },
  line(id, f = 0.3, pitch = -0.4) {
    const q = part.lines().find(q => q.id === id),
      i = Math.floor(f * (q.path.length - 4)),
      a = q.path[i],
      b = q.path[i + 3]
    return view(q.l, a[0], a[1], Math.atan2(b[0] - a[0], b[1] - a[1]), pitch)
  },
}
view('0', -49, 29, 3.14)
