// Keeps the picture smooth on slower machines. It watches the time between frames and gives up a little sharpness
// first, then reflections and contact shade, then the glow. When a lighter setting stays smooth it tries the better
// one again, once.
const STEPS = [[1.5, 2], [1.25, 2], [1, 2], [1, 1], [0.8, 1], [0.8, 0]]
const SLOW = 27,
  FINE = 17.6,
  WINDOW = 40

export function tuner({lens, resize}) {
  let step = 0,
    last = 0,
    sum = 0,
    n = 0,
    calm = 0,
    ceiling = 0
  const set = k => {
    step = k
    lens.best = STEPS[k][1]
    if (lens.quality > lens.best || lens.quality) lens.quality = lens.best
    resize()
  }
  return {
    get ratio() {
      return STEPS[step][0]
    },
    get step() {
      return step
    },
    /** Fix a setting (0 best to 5 lightest), or leave it to the machine again with no argument. */
    set(k) {
      if (k == null) {
        ceiling = 0
        return
      }
      ceiling = 9
      set(Math.max(0, Math.min(STEPS.length - 1, k)))
    },
    frame(t) {
      const d = t - last
      last = t
      if (ceiling === 9) return
      if (!(d > 0 && d < 250)) {
        sum = n = 0
        return
      } // the page was resting, not slow
      sum += d
      if (++n < WINDOW) return
      const ms = sum / n
      sum = n = 0
      if (ms > SLOW && step < STEPS.length - 1) {
        if (calm < 0) ceiling = step + 1
        calm = 0
        set(step + 1)
      } else if (ms < FINE && step > ceiling && ++calm > 9) {
        calm = -6
        set(step - 1)
      } else if (calm < 0) calm++
    },
  }
}
