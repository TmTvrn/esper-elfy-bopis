// How riding looks: the eyes, the vehicle in front of you, marks and sparks on the floor, and the air going by.
// The model is index.mjs; everything here only reads day.me.ride and the day's events.
import {createRideCamera} from './view/ride-camera.mjs'
import {createCartMotion} from './view/cart-motion.mjs'
import {createVehicleView} from './view/vehicle-view.mjs'
import {createFloorMarks} from './view/floor-marks.mjs'
import {createSpeedLines} from './view/speed-lines.mjs'
import {CHARGE_COLORS} from './view/cart-model.mjs'
import {drawnRide} from './view/pose.mjs'

/** Where the back wheels are and the wheel that rides the line: [right, ahead] of the player, in meters. */
const WHEELS = {
  cart: {back: [[-0.235, 0.49], [0.235, 0.49]], front: [0, 1.15], wide: 0.026},
  radbug: {back: [[-0.62, -0.5], [0.62, -0.5]], front: [0, 0.95], wide: 0.11},
  scooter: {front: [0, 0.8]},
  board: {front: [0, 0.8]},
}

export function createDrivePart(kit) {
  const cart = kit.stage.player.dayCart(kit.stage.root),
    camera = createRideCamera(kit),
    motion = createCartMotion(cart),
    vehicle = createVehicleView(kit.stage.root),
    marks = createFloorMarks(kit.stage.root),
    air = createSpeedLines(kit.cam)
  let t = 0,
    due = 0,
    landed = 0

  /** A place beside the player, in the scene: right and ahead in meters. */
  const spot = (p, [right, ahead]) => {
    const s = Math.sin(p.heading),
      c = Math.cos(p.heading)
    return [p.x + s * ahead + c * right, -(p.z + c * ahead - s * right)]
  }
  function onFloor(day, p, dt) {
    const r = day.me.ride,
      w = WHEELS[r.vehicle],
      y = p.y + 0.014
    if (!w) return
    if (w.back) {
      const skid =
        r.on && !r.air && !r.hop
          ? Math.max(Math.min(1, Math.abs(r.slip) * 1.7) * 0.6, r.brake * Math.min(1, r.speed / 5) * 0.5, r.boost > 0.8 ? 0.5 : 0)
          : 0
      w.back.forEach((q, i) => {
        const [x, z] = spot(p, q)
        marks.mark(i, x, y, z, skid, t, w.wide)
      })
    }
    // Sparks fly back from the wheel on the line, more of them and warmer as the charge climbs.
    due += r.on && r.onLine && r.speed > 3 ? dt * (6 + 40 * r.charge + (r.side ? 26 : 0)) * (kit.still ? 0.3 : 1) : 0
    if (due < 1) return
    const [x, z] = spot(p, w.front),
      n = Math.min(6, Math.floor(due)),
      back = r.speed * 0.25
    due = Math.min(1, due - n)
    marks.spark(
      x,
      y + 0.02,
      z,
      Math.sin(p.heading) * (r.speed - back * 1.6),
      0.9 + r.charge,
      -Math.cos(p.heading) * (r.speed - back * 1.6),
      n,
      CHARGE_COLORS[r.tier || 1],
      t,
      0.011 + 0.006 * r.tier,
    )
  }

  return {
    name: 'drive',
    cart,
    camera,
    vehicle: vehicle.root,
    /** What the ride turned, the view turns with it. */
    fixed(day) {
      const r = day.me.ride
      kit.head.yaw += r.carried
      if (r.land > landed + 1) camera.land(r.land)
      landed = r.land
    },
    frame(day, eye, dt, now) {
      const r = day.me.ride,
        share = camera.share()
      dt = Math.min(dt, 0.1)
      t += dt
      camera.frame(day, eye, dt, t)
      motion.frame(r, day.cart.held, dt, t, share)
      vehicle.frame(day, eye, dt, t, share)
      const p = drawnRide(day.me, eye)
      onFloor(day, p, dt)
      marks.frame(t, kit.renderer.domElement.height)
      air.frame(r, share, dt)
    },
    event(e, day) {
      if (e.kind === 'boost') {
        const r = day.me.ride
        camera.boost(e.power)
        motion.boost()
        const p = drawnRide(day.me, day.me)
        for (const q of WHEELS[r.vehicle]?.back || [[0, 0.3]]) {
          const [x, z] = spot(p, [q[0] * 1.2, q[1] + 0.7])
          marks.spark(
            x,
            p.y + 0.06,
            z,
            Math.sin(p.heading) * r.speed * 0.9,
            1.6,
            -Math.cos(p.heading) * r.speed * 0.9,
            5 + 5 * Math.round(e.power * 3),
            CHARGE_COLORS[Math.max(1, Math.round(e.power * 3))],
            t,
            0.02,
          )
        }
      } else if (e.kind === 'bell') motion.ring()
      else if (e.kind === 'hit') {
        const {speed, x, z, nx, nz, at, what} = e.contact
        camera.hit(speed)
        motion.jolt(speed, Math.sign(at))
        if (what !== 'person' && speed > 3)
          marks.spark(x, day.me.y + 0.4, -z, nx * 2, 1.8, -nz * 2, Math.min(18, Math.round(speed * 2)), '#ffd98a', t, 0.018)
      }
    },
    end() {
      camera.end()
      vehicle.end()
      marks.end()
      air.end()
    },
  }
}
