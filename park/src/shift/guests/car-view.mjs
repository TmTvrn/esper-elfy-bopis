// A guest's car on screen: the body riding its springs, wheels that steer and roll, lamps, indicators and dust.
import * as T from 'three'
import {buildVehicle} from './vehicles.mjs'
import {stepCar} from './car-motion.mjs'
import {oneMesh} from './one-mesh.mjs'

const lamp = color => new T.MeshBasicMaterial({color, toneMapped: false, fog: false})
const LAMPS = {head: lamp('#fff3c4'), tail: lamp('#8c1f36'), stop: lamp('#ff3355'), amber: lamp('#ffb02e'), off: lamp('#5a3a1a')}
const dot = new T.SphereGeometry(1, 10, 6)

function beamTexture() {
  const c = Object.assign(document.createElement('canvas'), {width: 64, height: 128}),
    x = c.getContext('2d'),
    g = x.createLinearGradient(0, 0, 0, 128)
  g.addColorStop(0, 'rgba(255,238,180,0)')
  g.addColorStop(1, 'rgba(255,238,180,.75)')
  x.fillStyle = g
  x.beginPath()
  x.moveTo(24, 128)
  x.lineTo(40, 128)
  x.lineTo(62, 4)
  x.quadraticCurveTo(32, -8, 2, 4)
  x.fill()
  const t = new T.CanvasTexture(c)
  t.colorSpace = T.SRGBColorSpace
  return t
}
let beam, shadow
function floorPaint() {
  beam ??= new T.MeshBasicMaterial({
    map: beamTexture(),
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    opacity: 0.45,
    polygonOffset: true,
    polygonOffsetFactor: -4,
    polygonOffsetUnits: -4,
  })
  shadow ??= new T.MeshBasicMaterial({color: '#0b0620', transparent: true, opacity: 0.3, depthWrite: false})
  return {beam, shadow}
}

let ring
function hoverPaint() {
  if (ring) return ring
  const c = Object.assign(document.createElement('canvas'), {width: 128, height: 128}),
    x = c.getContext('2d'),
    g = x.createRadialGradient(64, 64, 4, 64, 64, 62)
  g.addColorStop(0, 'rgba(150,250,255,.55)')
  g.addColorStop(0.55, 'rgba(120,230,255,.28)')
  g.addColorStop(0.75, 'rgba(190,140,255,.75)')
  g.addColorStop(1, 'rgba(150,120,255,0)')
  x.fillStyle = g
  x.fillRect(0, 0, 128, 128)
  const map = new T.CanvasTexture(c)
  map.colorSpace = T.SRGBColorSpace
  ring = new T.MeshBasicMaterial({map, transparent: true, depthWrite: false, blending: T.AdditiveBlending})
  return ring
}

/** Puffs of dust, shared by all the cars. */
export function createDust(parent, n = 36) {
  const mat = new T.MeshBasicMaterial({color: '#e8dcc8', transparent: true, opacity: 0.3, depthWrite: false}),
    mesh = new T.InstancedMesh(new T.IcosahedronGeometry(1, 1), mat, n),
    puffs = Array.from({length: n}, () => ({life: 0, x: 0, y: 0, z: 0, vx: 0, vz: 0})),
    o = new T.Object3D()
  mesh.frustumCulled = false
  mesh.count = n
  parent.add(mesh)
  let next = 0,
    live = false
  return {
    puff(x, y, z, vx, vz) {
      Object.assign(puffs[next++ % n], {life: 1, x, y, z, vx, vz})
      live = true
    },
    step(dt) {
      if (!live) return (mesh.visible = false)
      live = false
      puffs.forEach((p, i) => {
        p.life = Math.max(0, p.life - dt * 1.3)
        live ||= p.life > 0
        p.x += p.vx * dt
        p.z += p.vz * dt
        p.y += dt * 0.25
        p.vx *= Math.exp(-dt * 2)
        p.vz *= Math.exp(-dt * 2)
        o.position.set(p.x, p.y, p.z)
        o.scale.setScalar(p.life > 0 ? (1.15 - p.life) * 0.26 * Math.min(1, p.life * 3) + 0.001 : 0)
        o.updateMatrix()
        mesh.setMatrixAt(i, o.matrix)
      })
      mesh.instanceMatrix.needsUpdate = true
      mesh.visible = true
    },
    free() {
      mesh.removeFromParent()
      mesh.geometry.dispose()
      mat.dispose()
      mesh.dispose()
    },
  }
}

/** model: a car from car-motion.mjs. floor: the height of the bay's level. */
export function createCarView(parent, model, {kind, color, lot, pick, floor = 0, still = false}) {
  const v = buildVehicle(kind, color, lot, pick),
    root = new T.Group(), // yaw and place
    ride = new T.Group() // the body on its springs
  model.hover = v.hover > 0
  root.add(v.group)
  v.group.remove(v.body)
  ride.add(v.body)
  v.group.add(ride)
  // one mesh a set of lamps: head, tail, and the blinkers of each side
  const own = []
  const lamps = (list, mat, size) => {
    const g = new T.Group()
    for (const [x, y, f] of list) {
      const m = new T.Mesh(dot, mat)
      m.position.set(x, y, f)
      m.scale.set(size, size * 0.72, size * 0.55)
      g.add(m)
    }
    oneMesh(g, own)
    ride.add(g)
    return g.children[0]
  }
  lamps(v.head, LAMPS.head, 0.13)
  const tails = lamps(v.tail, LAMPS.tail, 0.12),
    blinks = [-1, 1].map(side => {
      const list = v.blink.filter(p => Math.sign(p[0]) === side)
      return lamps(list, LAMPS.off, 0.085)
    })
  const paint = floorPaint(),
    under = new T.Mesh(new T.CircleGeometry(0.5, 24).rotateX(-Math.PI / 2), paint.shadow),
    light = new T.Mesh(new T.PlaneGeometry(2.6, 4.5).rotateX(-Math.PI / 2), paint.beam)
  under.scale.set(v.width * 1.05, 1, v.length * 1.05)
  under.position.y = 0.035
  light.position.set(0, 0.05, v.length / 2 + 2.3)
  root.add(under, light)
  let pool = null
  if (v.hover) {
    pool = new T.Mesh(new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), hoverPaint())
    pool.position.y = 0.06
    root.add(pool)
  }
  parent.add(root)
  let t = model.id * 1.7,
    dustIn = 0,
    lampsOn = 1
  return {
    root,
    model,
    size: v,
    frame(dt, dust, others, people) {
      const before = model.stage
      stepCar(model, dt, others, people)
      t += dt
      root.visible = model.stage !== 'gone'
      // model (x east, z north) to the scene, whose z runs south
      root.position.set(model.x, floor, -model.z)
      root.rotation.y = Math.atan2(Math.sin(model.heading), -Math.cos(model.heading))
      const soft = still ? 0 : 1,
        idle = model.stage === 'parked' ? 0.3 : 1,
        bob = v.hover ? soft * 0.13 * Math.sin(t * 1.7) : 0
      model.parkedFor = model.stage === 'parked' ? (model.parkedFor || 0) + dt : 0
      ride.position.y = v.hover + bob + soft * (model.heave.x * 0.5 + (v.hover ? 0 : 0.006 * idle * Math.sin(t * 23) * (model.speed > 0.2)))
      if (pool) {
        // high up: a wide faint pool and a small shadow; low: tight and bright
        const k = 1 - bob * 1.6
        pool.scale.set(v.width * 1.5 * (2 - k), 1, v.length * 1.4 * (2 - k))
        under.scale.set(v.width * 0.75 * k, 1, v.length * 0.75 * k)
      }
      ride.rotation.set(
        soft * (model.pitch.x + (v.hover ? 0.015 * Math.sin(t * 1.7) : 0)),
        soft * model.slide.x,
        soft * (model.roll.x + (v.hover ? 0.025 * Math.sin(t * 1.3) : 0)),
        'YXZ',
      )
      for (const w of v.wheels) {
        w.roll.rotation.x = model.wheels / w.r
        if (w.front) w.turn.rotation.y = -model.steer
      }
      // indicators: the side that turns. In reduced motion they stay lit and do not flash.
      const on = still || t % 0.8 < 0.45
      // The body faces +z, so its own left is +x.
      blinks.forEach((m, i) => (m.material = on && model.blink === (i ? -1 : 1) ? LAMPS.amber : LAMPS.off))
      tails.material = model.brakes ? LAMPS.stop : LAMPS.tail
      lampsOn += ((model.stage === 'parked' && model.parkedFor > 1.5 ? 0 : 1) - lampsOn) * Math.min(1, dt * 6)
      light.visible = lampsOn > 0.05
      light.scale.set(lampsOn, 1, lampsOn)
      dustIn -= dt
      const hard = Math.abs(model.accel) > 1.6 && model.speed > 0.6
      if (dust && dustIn <= 0 && (hard || (v.hover && model.speed > 1.5) || (before === 'in' && model.stage === 'parked'))) {
        dustIn = v.hover ? 0.12 : 0.07
        for (const s of [-1, 1]) {
          const back = -v.length * 0.35,
            sin = Math.sin(root.rotation.y),
            cos = Math.cos(root.rotation.y),
            x = s * v.width * 0.42
          dust.puff(
            root.position.x + x * cos + back * sin,
            floor + 0.12,
            root.position.z - x * sin + back * cos,
            s * cos * 0.6,
            -s * sin * 0.6,
          )
        }
      }
    },
    free() {
      root.removeFromParent()
      for (const g of own) g.dispose()
      under.geometry.dispose()
      pool?.geometry.dispose()
      light.geometry.dispose()
    },
  }
}
