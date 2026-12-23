// The view shakes when something big happens: a push the way of the hit, then a rattle that dies away. Never with reduced motion.
export const SHAKE = {most: 0.075, roll: 0.022, dies: 3.4, near: 9}

export function createCameraShake(kit) {
  let power = 0,
    t = 0
  const {cam, still} = kit
  const wave = (f, p) => Math.sin(t * f + p) * 0.62 + Math.sin(t * f * 2.3 + p * 3) * 0.38
  const shake = {
    /** 0 to 1. A new knock never adds up to more than one. */
    kick(amount) {
      if (!still) power = Math.min(1, Math.max(power, amount) + amount * 0.25)
    },
    /** Something came down at b: felt less from afar. */
    hit(amount, b) {
      const d = Math.hypot(cam.position.x - b.x, cam.position.z + b.z)
      shake.kick(amount * Math.max(0, 1 - d / SHAKE.near))
    },
    frame(dt) {
      if (power < 0.004) return void (power = 0)
      t += dt
      power *= Math.exp(-SHAKE.dies * dt)
      const k = power * power * 0.6 + power * 0.4
      cam.position.y += wave(41, 0) * SHAKE.most * k
      cam.translateX(wave(35, 2) * SHAKE.most * 0.8 * k)
      cam.rotateZ(wave(29, 4) * SHAKE.roll * k)
    },
  }
  return shake
}
