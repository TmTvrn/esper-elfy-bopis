// How riding looks: the eyes, the vehicle in front of you, marks and sparks on the floor, and the air going by.
// The model is index.mjs; everything here only reads day.me.ride and the day's events.
import {createRideCamera} from './view/ride-camera.mjs'
import {createCartMotion} from './view/cart-motion.mjs'
import {createVehicleView} from './view/vehicle-view.mjs'
import {createFloorMarks} from './view/floor-marks.mjs'
import {createSpeedLines} from './view/speed-lines.mjs'
import {createChargeGlow} from './view/charge-glow.mjs'
import {CHARGE_COLORS, CART_GLOW} from './view/cart-model.mjs'
import {createTopLoad} from './view/top-load.mjs'
import {drawnRide} from './view/pose.mjs'

/**
 * Places as [right, ahead] of the player, in meters. back: wheels that leave marks. brush: where sparks jump off the line, at the
 * front corners, so they fly up beside the vehicle where you see them. pool: middle and size of the light on the floor.
 */
const WHEELS = {
  cart: {back: [[-0.235, 0.49], [0.235, 0.49]], brush: [0.33, 1.2], wide: 0.026, pool: [0.85, 2.1, 2.6]},
  radbug: {back: [[-0.62, -0.5], [0.62, -0.5]], brush: [0.72, 1.1], wide: 0.11, pool: [0.4, 3.2, 4]},
  scooter: {brush: [0.24, 0.9], pool: [0.4, 1.9, 2.5]},
  board: {brush: [0.17, 0.85], pool: [0.45, 1.5, 2.2]},
}

export function createDrivePart(kit) {
  const cart = kit.stage.player.dayCart(kit.stage.root),
    camera = createRideCamera(kit),
    motion = createCartMotion(cart),
    top = createTopLoad(kit, cart.userData.load),
    vehicle = createVehicleView(kit.stage.root, (root, paths, r) => glow.strips(root, paths, r)),
    marks = createFloorMarks(kit.stage.root),
    air = createSpeedLines(kit.cam),
    glow = createChargeGlow()
  glow.strips(cart.userData.sprung, CART_GLOW)
  kit.stage.root.add(glow.floor)
  let t = 0,
    due = 0,
    landed = 0,
    flip = 1,
    rode = false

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
    // Sparks jump off the line to both sides, more of them and warmer as the charge climbs. In a drift they fly to the outside.
    due += r.on && r.onLine && r.speed > 3 ? dt * (16 + 100 * r.charge + (r.side ? 60 : 0)) * (kit.still ? 0.3 : 1) : 0
    if (due < 1) return
    const n = Math.min(8, Math.floor(due)),
      s = Math.sin(p.heading),
      c = Math.cos(p.heading)
    due = Math.min(1, due - n)
    for (let i = 0; i < n; i++) {
      const out = r.side ? -r.side : flip,
        [x, z] = spot(p, [w.brush[0] * out, w.brush[1] - 0.2 * (i % 3)]),
        side = out * (0.6 + 1.1 * r.charge * (1 + (i % 2))),
        on = r.speed * (0.96 + 0.05 * (i % 3))
      flip = -flip
      marks.spark(
        x,
        y + 0.3,
        z,
        Math.sin(r.way) * on + c * side,
        3 + r.charge,
        -(Math.cos(r.way) * on - s * side),
        1,
        CHARGE_COLORS[r.tier || 1],
        t,
        0.013 + 0.003 * r.tier,
      )
    }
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
      if (day.cart.held) top.frame(day, r, dt)
      vehicle.frame(day, eye, dt, t, share)
      const p = drawnRide(day.me, eye)
      onFloor(day, p, dt)
      glow.frame(r, dt, t, kit.still)
      const q = WHEELS[r.vehicle]?.pool
      if (q) {
        const [x, z] = spot(p, [0, q[0]])
        glow.floor.position.set(x, p.y + 0.02, z)
        glow.floor.rotation.y = -p.heading
        glow.floor.scale.set(q[1], 1, q[2])
      }
      if (r.on && !rode && r.vehicle === 'cart') motion.kick()
      rode = r.on
      marks.frame(t, kit.renderer.domElement.height)
      air.frame(r, share, dt)
    },
    event(e, day) {
      if (e.kind === 'boost') {
        const r = day.me.ride
        camera.boost(e.power)
        motion.boost()
        glow.flash()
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
      else if (e.kind === 'tier') glow.flash()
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
      top.end()
      vehicle.end()
      marks.end()
      air.end()
      glow.end()
      for (const m of cart.userData.lamps) m.material.dispose()
    },
  }
}
