// Life in the cart: wheels that roll and swivel, a body that leans on its springs, a bell, and lamps that fill with the charge.
import * as T from 'three'
import {CHARGE_COLORS, REST} from './cart-model.mjs'
import {createSpring} from './spring.mjs'

const OFF = new T.Color('#3a4460')
export function createCartMotion(cart) {
  const {wheels, forks, tires, sprung, load, bell, lamps, bar} = cart.userData,
    tilt = createSpring(170, 15),
    dive = createSpring(190, 16),
    heave = createSpring(300, 17),
    sway = createSpring(120, 9),
    ring = createSpring(900, 7),
    tints = CHARGE_COLORS.map(c => new T.Color(c)),
    paint = new T.Color(),
    place = new T.Matrix4()
  let last = null,
    rolled = 0,
    shimmy = 0
  sprung.position.y = REST
  return {
    ring() {
      ring.push(26)
    },
    jolt(speed, side = 0) {
      heave.push(Math.min(1.4, speed * 0.16))
      tilt.push(side * Math.min(2.4, speed * 0.3))
      sway.push(-side * Math.min(3, speed * 0.4))
    },
    /** One foot down and off: the back squats, the nose comes up. */
    kick() {
      dive.push(-1.1)
      heave.push(-0.9)
    },
    boost() {
      heave.push(-0.8)
      dive.push(-2.2)
    },
    frame(ride, held, dt, now, share) {
      const at = cart.position,
        yaw = cart.rotation.y
      // How far it rolled is read off the drawing, so it is right pushed, ridden and pulled.
      let d = 0,
        side = 0
      if (last && dt > 0) {
        const dx = at.x - last.x,
          dz = at.z - last.z
        if (Math.hypot(dx, dz) < 1) {
          d = -dx * Math.sin(yaw) - dz * Math.cos(yaw)
          side = Math.max(-1.2, Math.min(1.2, Math.atan2(dx * Math.cos(yaw) - dz * Math.sin(yaw), Math.abs(d) + 0.02)))
        }
      }
      last = {x: at.x, z: at.z}
      rolled += d
      const v = dt > 0 ? d / dt : 0,
        fast = Math.min(1, Math.abs(v) / 9)
      shimmy += dt * (18 + fast * 40)
      const on = held && ride.on
      wheels.forEach((w, i) => {
        const swing = held ? (w.front ? -side * 0.9 : side * 0.18) : 0,
          bent = ride.wheel && i === 1 ? Math.sin(rolled * 9) * 0.28 * ride.wheel : 0,
          shake = share * Math.sin(shimmy + i * 1.7) * 0.05 * fast * (w.front ? 1 : 0.4)
        w.turn.rotation.y += (swing - w.turn.rotation.y) * Math.min(1, dt * 14)
        w.turn.rotation.z = bent
        w.shake.rotation.y = shake
        w.spin.rotation.x = -rolled / 0.082
        for (const o of [w.turn, w.shake, w.spin]) o.updateMatrix()
        forks.setMatrixAt(i, place.multiplyMatrices(w.turn.matrix, w.shake.matrix))
        tires.setMatrixAt(i, place.multiplyMatrices(w.turn.matrix, w.spin.matrix))
      })
      forks.instanceMatrix.needsUpdate = tires.instanceMatrix.needsUpdate = true
      const r = on ? ride : null
      sprung.rotation.z = tilt.step(r ? (ride.lean / 0.55) * 0.13 * (1 + ride.load * 0.4) : 0, dt)
      sprung.rotation.x = dive.step(r ? -ride.squeeze * 0.075 : 0, dt)
      sprung.position.y =
        REST +
        Math.max(-0.05, Math.min(0.07, heave.step(0, dt) * 0.12)) +
        share * (Math.sin(rolled * 2.3) * 0.007 + Math.sin(rolled * 23) * 0.0016) * fast
      cart.position.y += on && ride.hop ? Math.sin((1 - ride.hop / 0.22) * Math.PI) * 0.09 : 0
      // What stands in it moves a little later than the cart does.
      load.rotation.z = sway.step(r ? (ride.lean / 0.55) * 0.05 : 0, dt)
      load.rotation.x = sprung.rotation.x * 0.5
      bell.rotation.z = ring.step(0, dt) * 0.35
      bar.rotation.y = r ? -ride.steer * 0.045 : 0
      for (let i = 0; i < 3; i++) {
        const full = r ? Math.min(1, Math.max(0, ride.charge * 3 - i)) : 0,
          top = r && ride.tier > i ? ride.tier : 0,
          pulse = top === 3 ? 0.75 + 0.25 * Math.sin(now * 22 - i) * share : 1
        paint.copy(OFF).lerp(tints[Math.max(1, top)], top ? 1 : full * 0.65)
        if (r && ride.boost) paint.lerp(tints[2], ride.boost)
        lamps.setColorAt(i, paint.multiplyScalar(top ? 1.5 * pulse : 1))
      }
      lamps.instanceColor.needsUpdate = true
    },
  }
}
