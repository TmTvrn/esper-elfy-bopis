// What every figure does while doing nothing in particular: weight, breath, a glance, and a walk.
export const swing = (s, stride) => Math.sin((s.dist / stride) * Math.PI) * Math.min(1, s.speed)
export const breathe = (s, amount = 1, offset = 0) => Math.sin(s.t * 2.1 + offset) * 0.012 * amount * (s.still ? 0 : 1)

/** Eases one joint angle or offset: joint(o, 'z', 1.2, dt). */
export function ease(target, key, to, dt, rate = 9) {
  target[key] += (to - target[key]) * Math.min(1, dt * rate)
}

/** An idle gesture now and then: returns 0..1..0 over `long` seconds, once every `every` seconds, else 0. */
export function nowAndThen(s, every, long, offset = 0) {
  const q = (s.t + offset) % every
  return q < long && !s.still ? Math.sin((q / long) * Math.PI) : 0
}
