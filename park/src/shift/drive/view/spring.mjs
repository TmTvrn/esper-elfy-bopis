/** A weight on a spring, for everything that bobs: stiff in 1/s², damp in 1/s. Steps are kept short, so a slow frame cannot blow it up. */
export function createSpring(stiff, damp) {
  let at = 0,
    v = 0
  return {
    get at() {
      return at
    },
    push(by) {
      v += by
    },
    step(to, dt) {
      for (let left = Math.min(dt, 0.1); left > 1e-6; left -= 1 / 120) {
        const h = Math.min(left, 1 / 120)
        v += ((to - at) * stiff - v * damp) * h
        at += v * h
      }
      return at
    },
  }
}
