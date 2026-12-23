// The driving, alone in an empty hall: cones, bends, a brass loop, guests to dodge. Keys as in the game; 1 to 4 change the vehicle.
// The sliders move the numbers of tuning.mjs while you ride. lab.script(seconds, input) drives by itself, for pictures and measuring.
import * as T from 'three'
import {createDriver} from './index.mjs'
import {createDrivePart} from './part.mjs'
import {createHall, newcomer, HALL, WALLS, CONES, LINES} from './hall.mjs'
import {smoothLine} from './lines.mjs'
import {retune} from './ride.mjs'
import {VEHICLES, DRIFT, LINE, CHARGE, BOOST} from './tuning.mjs'
import {buildCart, buildTotes} from './view/cart-model.mjs'
import {drawnRide} from './view/pose.mjs'
import {light} from '../../render/light.mjs'
import {person} from '../stage/stage-kit.mjs'

const renderer = new T.WebGLRenderer({antialias: true}),
  scene = new T.Scene(),
  cam = new T.PerspectiveCamera(68, innerWidth / innerHeight, 0.06, 200),
  canvas = renderer.domElement
document.body.append(canvas)
document.body.style.cssText = 'margin:0;background:#14202b;font:600 13px system-ui;color:#fff8e8'
renderer.toneMapping = T.ACESFilmicToneMapping
renderer.toneMappingExposure = 1.15
scene.background = new T.Color('#bfe3ea')
scene.fog = new T.Fog('#bfe3ea', 30, 90)
scene.add(cam, new T.HemisphereLight('#f3fbff', '#c9a884', 2.4))
const sun = new T.DirectionalLight('#fff0d4', 2.4)
sun.position.set(20, 40, 10)
scene.add(sun)
light.uPkIndoor.value.set(1, 1, 1)

// ---- the hall ----
const paint = (w, h, draw) => {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  draw(c.getContext('2d'))
  const t = new T.CanvasTexture(c)
  t.colorSpace = T.SRGBColorSpace
  t.wrapS = t.wrapT = T.RepeatWrapping
  t.anisotropy = 8
  return t
}
const tiles = paint(256, 256, x => {
  x.fillStyle = '#e8dcc3'
  x.fillRect(0, 0, 256, 256)
  x.fillStyle = '#dccdaf'
  x.fillRect(0, 0, 128, 128)
  x.fillRect(128, 128, 128, 128)
  x.strokeStyle = '#c3b293'
  x.lineWidth = 3
  x.strokeRect(0, 0, 128, 128)
  x.strokeRect(128, 128, 128, 128)
})
tiles.repeat.set(HALL.w / 4, HALL.d / 4)
const floor = new T.Mesh(
  new T.PlaneGeometry(HALL.w, HALL.d).rotateX(-Math.PI / 2),
  new T.MeshStandardMaterial({map: tiles, roughness: 0.7}),
)
floor.position.set(HALL.w / 2, 0, -HALL.d / 2)
scene.add(floor)
const hue = ['#5cb8b0', '#f0a35e', '#7b8fd8', '#e97f86', '#f2cf66']
;[[0, 0, HALL.w, 0.4], [0, 0, 0.4, HALL.d], [0, HALL.d - 0.4, HALL.w, 0.4], [HALL.w - 0.4, 0, 0.4, HALL.d], ...WALLS].forEach(
  ([x, z, w, d], i) => {
    const m = new T.Mesh(new T.BoxGeometry(w, i < 4 ? 4 : 1.9, d), new T.MeshStandardMaterial({color: hue[i % 5], roughness: 0.8}))
    m.position.set(x + w / 2, i < 4 ? 2 : 0.95, -z - d / 2)
    scene.add(m)
  },
)
for (const [x, z] of CONES) {
  const m = new T.Mesh(new T.ConeGeometry(0.16, 0.5, 16), new T.MeshStandardMaterial({color: '#ff7a3c'}))
  m.position.set(x, 0.25, -z)
  scene.add(m)
}
for (const line of LINES) {
  const p = smoothLine(line.path, line.closed),
    v = [],
    ix = []
  p.forEach(([x, z], i) => {
    const a = p[Math.max(0, i - 1)],
      b = p[Math.min(p.length - 1, i + 1)],
      d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1,
      nx = ((b[1] - a[1]) / d) * 0.07,
      nz = (-(b[0] - a[0]) / d) * 0.07
    v.push(x - nx, 0.006, -(z - nz), x + nx, 0.006, -(z + nz))
    if (i) ix.push(i * 2 - 2, i * 2 - 1, i * 2, i * 2, i * 2 - 1, i * 2 + 1)
  })
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(v, 3))
  g.setIndex(ix)
  scene.add(new T.Mesh(g, new T.MeshBasicMaterial({color: line.kind === 'brass' ? '#d79b2c' : '#4fd0c0', side: T.DoubleSide})))
}
const guests = [[24, 32, 1], [40, 33, 4], [47, 22, 2], [33, 15, 6]].map(([x, z, seed], i) => {
  const g = person(seed)
  g.position.set(x, 0, -z)
  g.rotation.y = seed
  scene.add(g)
  return {id: 'guest' + i, x, z, r: 0.25, vx: 0, vz: 0, down: false, g}
})

// ---- a small day ----
const world = createHall(),
  driver = createDriver(world),
  me = newcomer(14, 4.6, Math.PI / 2),
  head = {yaw: me.yaw, pitch: 0},
  day = {me, cart: {held: true, totes: []}, vehicle: 'cart', load: 0, damage: null},
  root = new T.Group(),
  player = {
    dayCart(to) {
      this.cart = buildCart()
      buildTotes(this.cart.userData.load)
      to.add(this.cart)
      return this.cart
    },
  }
scene.add(root)
driver.reset(me, 'cart')
const query = new URLSearchParams(location.search),
  part = createDrivePart({scene, cam, renderer, stage: {root, player}, head, still: query.has('still'), eyeHeight: 1.62, settings: {}})
const down = new Set()
let kick = false
onkeydown = e => {
  if (e.repeat) return
  down.add(e.code)
  if (e.code === 'KeyB') kick = true
  const n = +e.key
  if (n >= 1 && n <= 4) mount(['cart', 'scooter', 'board', 'radbug'][n - 1])
}
onkeyup = e => down.delete(e.code)
canvas.onclick = () => canvas.requestPointerLock?.()
onmousemove = e => {
  if (document.pointerLockElement) head.yaw += e.movementX * 0.00235
}
function mount(v) {
  day.vehicle = v
  day.cart.held = v === 'cart'
  player.cart.visible = v === 'cart'
  if (v === 'cart') driver.reset(me, 'foot')
}
const keys = () => ({
  z: +(down.has('KeyW') || down.has('ArrowUp')) - +(down.has('KeyS') || down.has('ArrowDown')),
  x: +down.has('KeyD') - +down.has('KeyA'),
  run: down.has('ShiftLeft'),
  drift: down.has('Space'),
  slow: down.has('KeyZ'),
  bell: kick,
})
let from = {x: me.x, z: me.z}
function step(input) {
  from = {x: me.x, z: me.z}
  me.yaw = input.yaw ?? head.yaw
  if (input.yaw != null) head.yaw = input.yaw
  const hits = driver.step(me, input, 1 / 60, {
    vehicle: day.vehicle,
    load: day.load,
    damage: day.damage,
    lines: LINES,
    bodies: () => guests,
  })
  part.fixed(day)
  for (const [kind, data] of driver.news()) part.event({kind, ...data}, day)
  for (const contact of hits) {
    part.event({kind: 'hit', contact}, day)
    const g = guests.find(g => g.id === contact.id)
    if (g && contact.speed > 3) {
      g.down = true
      g.g.rotation.z = 1.5
      setTimeout(() => ((g.down = false), (g.g.rotation.z = 0)), 3000)
    }
  }
  kick = false
}
const gauge = document.createElement('div')
gauge.style.cssText =
  'position:fixed;left:16px;bottom:14px;font-variant-numeric:tabular-nums;white-space:pre;background:#142039cc;padding:8px 12px;border-radius:10px'
document.body.append(gauge)
let clock = 0
function draw(alpha, dt) {
  const eye = {x: from.x + (me.x - from.x) * alpha, y: me.y, z: from.z + (me.z - from.z) * alpha}
  clock += dt * 1000
  cam.position.set(eye.x, eye.y + 1.62, -eye.z)
  cam.rotation.set(head.pitch, -head.yaw, 0, 'YXZ')
  if (day.cart.held) {
    const p = me.ride.on ? drawnRide(me, eye) : {...eye, heading: head.yaw + (me.swing || 0)}
    player.cart.position.set(p.x + Math.sin(p.heading) * 0.82, p.y, -(p.z + Math.cos(p.heading) * 0.82))
    player.cart.rotation.y = -p.heading
  }
  part.frame(day, eye, dt, clock)
  const r = me.ride
  gauge.textContent = `${r.vehicle} ${r.on ? 'riding' : 'on foot'}  ${r.speed.toFixed(1)} m/s   slip ${((r.slip * 180) / Math.PI).toFixed(0)}°   charge ${'●'.repeat(r.tier)}${r.charge.toFixed(2)}${r.onLine ? '   on the line' : ''}${r.boost ? '   BOOST' : ''}`
  renderer.render(scene, cam)
}

// ---- sliders ----
const panel = document.createElement('div')
panel.style.cssText = 'position:fixed;right:0;top:0;bottom:0;width:230px;overflow:auto;background:#142039d9;padding:10px;font-size:11px'
panel.hidden = !query.has('tune')
function sliders(title, of) {
  const h = document.createElement('div')
  h.textContent = title
  h.style.cssText = 'margin:10px 0 4px;color:#ffda85'
  panel.append(h)
  for (const [k, v] of Object.entries(of)) {
    if (typeof v === 'object' && !Array.isArray(v)) sliders(title + ' ' + k, v)
    if (typeof v !== 'number' || !v) continue
    const row = document.createElement('label'),
      i = document.createElement('input'),
      o = document.createElement('span')
    row.style.cssText = 'display:grid;grid-template-columns:52px 1fr 40px;align-items:center;gap:6px'
    Object.assign(i, {type: 'range', min: v / 3, max: v * 2.5, step: v / 100, value: v})
    i.style.width = '100%'
    o.textContent = v
    i.oninput = () => {
      of[k] = +i.value
      o.textContent = (+i.value).toFixed(2)
      retune()
    }
    row.append(k, i, o)
    panel.append(row)
  }
}
for (const [k, v] of Object.entries(VEHICLES)) sliders(k, v)
for (const [k, v] of Object.entries({drift: DRIFT, line: LINE, charge: CHARGE, boost: BOOST})) sliders(k, v)
document.body.append(panel)

onresize = () => {
  renderer.setSize(innerWidth, innerHeight)
  cam.aspect = innerWidth / innerHeight
  cam.updateProjectionMatrix()
}
onresize()
let last = 0,
  left = 0,
  live = true
renderer.setAnimationLoop(now => {
  if (!live) return
  const dt = Math.min(0.1, (now - last) / 1000)
  last = now
  for (left += dt; left >= 1 / 60; left -= 1 / 60) step(keys())
  draw(left * 60, dt)
})
/** For tools: put(x, z, yaw), mount(vehicle), then script(seconds, t => input) and a picture of where that ends. */
window.lab = {
  me,
  day,
  cam,
  scene,
  part,
  mount,
  player,
  put(x, z, yaw) {
    Object.assign(me, {x, z, yaw, vx: 0, vz: 0})
    head.yaw = yaw
    driver.reset(me, day.cart.held ? 'cart' : day.vehicle)
    from = {x, z}
  },
  /** Draw calls of the last picture, without the hall. */
  cost() {
    root.visible = false
    renderer.render(scene, cam)
    const hall = renderer.info.render.calls
    root.visible = true
    renderer.render(scene, cam)
    return renderer.info.render.calls - hall
  },
  /** A look at the vehicle from outside: eye and target beside it, x right, y up, z back. */
  view(x, y, z, tx, ty, tz) {
    const at = new T.Matrix4().makeRotationY(-me.ride.heading).setPosition(me.x, me.y, -me.z)
    cam.position.set(x, y, z).applyMatrix4(at)
    cam.up.set(0, 1, 0)
    cam.lookAt(new T.Vector3(tx, ty, tz).applyMatrix4(at))
    renderer.render(scene, cam)
  },
  script(seconds, input) {
    live = false
    for (let i = 0; i < seconds * 60; i++) {
      step({yaw: head.yaw, ...input(i / 60, me)})
      if (i % 2) draw(1, 1 / 30)
    }
    draw(1, 0.0001)
  },
}
