// A scripted morning at a small curb, for looking at the guests without the park. /lab/guests?show=curb
// window.lab.run(seconds) plays on at once; lab.look(x, y, z, tx, ty, tz) moves the camera (plan meters).
import * as T from 'three'
import {createGuestsPart} from './index.mjs'

export function curb({scene, cam, still}) {
  const bays = [2, 6, 10, 14, 18].map((z, i) => ({
    kind: 'bay',
    l: '0',
    tag: String(i + 1),
    x: -74.5,
    z,
    stand: [-73.1, z - 0.1],
    car: [-77.5, z],
  }))
  const world = {levels: {0: 0}, of: k => (k === 'bay' ? bays : k === 'stage' ? [{stand: [-62, 8]}] : [])}
  const flat = (w, d, x, z, color, y = 0) => {
    const m = new T.Mesh(new T.PlaneGeometry(w, d).rotateX(-Math.PI / 2), new T.MeshStandardMaterial({color, roughness: 0.9}))
    m.position.set(x, y, -z)
    scene.add(m)
  }
  flat(60, 90, -78, 10, '#4a4470', -0.02)
  flat(6, 90, -84.6, 10, '#37325a', -0.01)
  flat(14, 90, -67.5, 10, '#8a7fb0', -0.01)
  for (const b of bays) flat(6, 0.12, -77.5, b.z - 2, '#f4e6b0', 0)
  const day = {
    t: 0,
    cars: [],
    runners: [],
    hits: [],
    me: {l: '0', x: -72.9, y: 0, z: 9.9, vx: 0, vz: 0, yaw: -Math.PI / 2},
    view: () => ({
      orders: day.cars.filter(c => c.state === 'in').map(c => ({no: c.order.no, car: {mood: c.mood || 0, left: 150 - (day.t - c.at)}})),
    }),
    hit: c => day.hits.push(c),
  }
  const head = {yaw: -Math.PI / 2, pitch: 0}
  const part = createGuestsPart({scene, world, still, lot: null, head, eyeHeight: 1.62, parts: {}})
  part.begin(day)
  let no = 0
  const lab = {
    day,
    part,
    head,
    /** A car pulls in for `name` at bay i. */
    come(name, i, mood = 0) {
      const order = {no: ++no, guest: name, code: ['KTA', 'MUV', 'RHE', 'LPD', 'CNF'][(no - 1) % 5]}
      const c = {order, bay: bays[i], at: day.t, state: 'in', mood}
      order.car = c
      order.bay = bays[i]
      day.cars.push(c)
      return order
    },
    handed(order, {by = 'you', mood = 0, wrong = [], onTime = true} = {}) {
      order.car.state = 'out'
      part.event({kind: 'handed', order, by, mood, wrong: wrong.map(why => ({why})), onTime}, day)
    },
    tell: (kind, data) => part.event({kind, ...data}, day),
    step(dt) {
      day.t += dt
      part.frame(day, {x: day.me.x, y: 0, z: day.me.z}, dt, day.t * 1000)
    },
    run(seconds) {
      for (let t = 0; t < seconds; t += 1 / 60) lab.step(1 / 60)
    },
    look(x, y, z, tx, ty, tz) {
      cam.position.set(x, y, -z)
      cam.lookAt(tx, ty, -tz)
    },
  }
  return lab
}
