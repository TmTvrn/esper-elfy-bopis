// Personal bests stay on this device.
const KEY = 'park.shift.best'
export const best = () => {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || {}
  } catch {
    return {}
  }
}

/** r: a finished shift's summary. Returns {old,better}. */
export function keep(r) {
  const b = best(),
    k = r.mode,
    v = k === 'shift' ? r.score : r.seconds,
    old = b[k],
    better = old == null || (k === 'shift' ? v > old : v < old)
  if (better && (k !== '4471' || r.onTime)) {
    b[k] = v
    try {
      localStorage.setItem(KEY, JSON.stringify(b))
    } catch {}
  }
  return {old, better}
}
