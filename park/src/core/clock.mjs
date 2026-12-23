// One clock for everything that moves. Shaders read `time`; anything else registers with every().
// The viewer calls run() once a frame while Motion is on. At t = 0 every mover must stand in a pose that makes a good still.
export const time = {value: 0}
const movers = []
export const every = fn => {
  movers.push(fn)
  return fn
}

export function run(t, dt, view) {
  time.value = t
  for (const fn of movers) fn(t, dt, view)
}
