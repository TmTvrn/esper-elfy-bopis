// How a guest's car drives, with no picture: a smooth path from the road into a bay and back out, a speed that brakes for
// the bend and for whoever is in the way, and a body on springs that dives, rolls and settles. Plan coordinates.
import {wrapAngle} from '../../core/math.mjs'
export const DRIVE = {
  lane: -84.6, // x of the road along the bays
  from: 40, // meters up or down the road where a car appears and disappears
  cruise: 6.5, // m/s on the road
  turn: 3.2, // m/s round the bend into the bay
  creep: 1.1, // m/s for the last meter
  reverse: 2.4,
  pull: 3.4, // m/s2 off the line
  brake: 4.2,
  look: 4.5, // meters ahead that must be clear
  car: 2.6, // nearer than this to the path ahead, another car is in the way
  person: 1.5, // and so is somebody on foot
}
const hypot = Math.hypot

/** A path as points with the distance run to each. */
function path(points) {
  const at = [0]
  for (let i = 1; i < points.length; i++) at.push(at[i - 1] + hypot(points[i][0] - points[i - 1][0], points[i][1] - points[i - 1][1]))
  return {points, at, length: at.at(-1)}
}
const bezier = (a, b, c, d, t) => {
  const u = 1 - t
  return [0, 1].map(i => u * u * u * a[i] + 3 * u * u * t * b[i] + 3 * u * t * t * c[i] + t * t * t * d[i])
}
/** The place and direction `s` meters along. */
export function along(p, s) {
  const {points, at} = p
  s = Math.max(0, Math.min(p.length, s))
  let i = 1
  while (i < at.length - 1 && at[i] < s) i++
  const a = points[i - 1],
    b = points[i],
    d = at[i] - at[i - 1] || 1,
    k = (s - at[i - 1]) / d
  return {x: a[0] + (b[0] - a[0]) * k, z: a[1] + (b[1] - a[1]) * k, dx: (b[0] - a[0]) / d, dz: (b[1] - a[1]) / d}
}

/** Off the road and nose first into a bay whose middle is (x, z). from: +1 comes from the north, -1 from the south. */
export function wayIn(x, z, from) {
  const road = DRIVE.lane,
    turn = z + from * 6,
    points = [[road, z + from * DRIVE.from]]
  for (let i = 0; i <= 24; i++) points.push(bezier([road, turn], [road, z + from * 1.2], [road + 1.6, z], [x - 2.2, z], i / 24))
  points.push([x, z])
  return path(points)
}
/** Backwards out of the bay, swinging the tail away from the way it will leave, and then forwards down the road. */
export function wayOut(x, z, to) {
  const road = DRIVE.lane,
    end = z - to * 5,
    back = [[x, z]]
  for (let i = 0; i <= 20; i++) back.push(bezier([x - 2, z], [road + 1.4, z], [road, z - to * 1.4], [road, end], i / 20))
  return {back: path(back), on: path([[road, end], [road, z + to * DRIVE.from]])}
}

const BITE = 1 / 60

/** A damped spring toward a target: the whole feel of the body is in these. */
export function spring(k, damp) {
  const s = {
    x: 0,
    v: 0,
    step(target, dt) {
      // in small bites: one long frame on a busy machine would otherwise throw the body into the sky
      for (let left = Math.min(dt, 0.25); left > 0; left -= BITE) {
        const h = Math.min(left, BITE)
        s.v += ((target - s.x) * k - s.v * damp) * h
        s.x += s.v * h
      }
      return s.x
    },
  }
  return s
}

/** One car. stage: 'in' | 'parked' | 'back' | 'away' | 'gone'. */
export function createCar({x, z, from = 1, hover = false, id = 0}) {
  const car = {
    id,
    bay: {x, z},
    from,
    hover,
    stage: 'in',
    path: wayIn(x, z, from),
    s: 0,
    speed: DRIVE.cruise,
    accel: 0,
    x: 0,
    z: 0,
    heading: 0, // radians, atan2(east, north): where the nose points
    steer: 0,
    blink: 0, // -1 left, 1 right
    brakes: false,
    waiting: false, // stopped for somebody
    wheels: 0, // meters rolled
    pitch: spring(90, 9), // + is nose down
    roll: spring(70, 7),
    heave: spring(130, 7),
    slide: spring(14, 4.5), // hovering cars swing their tails
    out: null,
    /** Pull out, going `to` (+1 north). */
    leave(to = from) {
      if (car.stage === 'back' || car.stage === 'away' || car.stage === 'gone') return
      car.out = wayOut(car.x, car.z, to)
      car.path = car.out.back
      car.s = 0
      car.speed = 0
      car.stage = 'back'
      car.blink = to * -1
      car.heave.v += 0.25
    },
  }
  const p = along(car.path, 0)
  car.x = p.x
  car.z = p.z
  car.heading = Math.atan2(p.dx, p.dz)
  return car
}

/** others: [{x, z, id, moving}], people: [{x, z}]. */
function blocked(car, others, people) {
  const reach = Math.min(DRIVE.look, 1.2 + car.speed)
  for (let d = 0.8; d <= reach; d += 0.8) {
    if (car.s + d > car.path.length) break
    const q = along(car.path, car.s + d)
    for (const o of others) {
      if (o === car || o.stage === 'gone') continue
      // of two that block each other, the older one goes
      if (o.stage !== 'parked' && o.waiting && car.id < o.id) continue
      if (hypot(o.x - q.x, o.z - q.z) < DRIVE.car && hypot(o.x - car.x, o.z - car.z) > 0.5) return d
    }
    for (const o of people) if (hypot(o.x - q.x, o.z - q.z) < DRIVE.person) return d
  }
  return null
}

export function stepCar(car, dt, others = [], people = []) {
  // the park runs a frame of no length while paused: 0 / 0 would stay in the body springs for good
  if (car.stage === 'gone' || !(dt > 0)) return
  const reversing = car.stage === 'back',
    moving = car.stage !== 'parked'
  let want = 0,
    bend = 0
  if (moving) {
    const left = car.path.length - car.s,
      here = along(car.path, car.s),
      there = along(car.path, car.s + 2)
    bend = Math.atan2(there.dx * here.dz - there.dz * here.dx, there.dx * here.dx + there.dz * here.dz)
    const top = reversing ? DRIVE.reverse : DRIVE.cruise
    want = Math.min(top, top - (top - DRIVE.turn) * Math.min(1, Math.abs(bend) * 3))
    if (car.stage === 'in') {
      const slow = car.path.points.at(-1)[0] - DRIVE.lane
      if (left < slow + 5) want = Math.min(want, DRIVE.turn)
      want = Math.min(want, Math.max(DRIVE.creep, Math.sqrt(2 * DRIVE.brake * 0.6 * left)))
    } else if (reversing) want = Math.min(want, Math.max(0.6, Math.sqrt(2 * DRIVE.brake * 0.5 * left)))
    const stop = blocked(car, others, people)
    car.waiting = stop != null
    if (car.waiting) want = Math.min(want, Math.max(0, stop - 2.4) * 1.5)
  }
  const before = car.speed
  car.speed += Math.max(-DRIVE.brake * 1.6 * dt, Math.min(DRIVE.pull * dt, want - car.speed))
  car.accel += ((car.speed - before) / dt - car.accel) * Math.min(1, dt * 14)
  car.brakes = moving && car.accel < -0.7
  if (moving) {
    const step = car.speed * dt
    car.s += step
    car.wheels += reversing ? -step : step
    const p = along(car.path, car.s),
      face = reversing ? Math.atan2(-p.dx, -p.dz) : Math.atan2(p.dx, p.dz),
      turn = wrapAngle(face - car.heading)
    car.x = p.x
    car.z = p.z
    car.heading += turn * Math.min(1, dt * (car.hover ? 4 : 12))
    car.steer += (Math.max(-0.5, Math.min(0.5, turn * 3 - bend * (reversing ? -1 : 1))) - car.steer) * Math.min(1, dt * 7)
    if (car.stage === 'in') {
      const near = car.path.length - car.s
      car.blink = near < 17 && near > 0.4 ? -car.from : 0 // from the north, the bay is on the driver's left
      if (near < 0.03) {
        car.stage = 'parked'
        car.speed = 0
        car.blink = 0
        car.heave.v -= 0.34
        car.pitch.v += 0.3
      }
    } else if (car.path.length - car.s < 0.03) {
      if (reversing) {
        car.stage = 'away'
        car.path = car.out.on
        car.s = 0
        car.speed = 0
        car.blink = 0
        car.pitch.v -= 0.2
      } else car.stage = 'gone'
    }
  } else car.steer *= Math.exp(-dt * 4)
  const dir = car.stage === 'back' ? -1 : 1,
    side = car.speed * Math.sin(Math.max(-1, Math.min(1, bend))) * 0.5
  car.pitch.step(-car.accel * dir * 0.011, dt)
  car.roll.step((car.hover ? -1.6 : 1) * side * 0.04, dt)
  car.heave.step(0, dt)
  car.slide.step(car.hover ? side * 0.09 : 0, dt)
}
