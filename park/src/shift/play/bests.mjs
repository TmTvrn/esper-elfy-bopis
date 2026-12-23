// Personal bests and stamps, one record for each thing to do, all under the day's one saved value 'play'.
const spare = new Map()
const store = day => day.save || {get: k => spare.get(k), set: (k, v) => spare.set(k, v)}

/** {best, ghost, stamp}, or {} before the first try. */
export const record = (day, id) => store(day).get('play')?.[id] || {}

/** Keeps a result. better: 'less' for times, 'more' for scores. Returns {record, isBest, newStamp}. */
export function keepResult(day, id, value, {better = 'less', stamp = false, ghost} = {}) {
  const old = record(day, id),
    isBest = old.best == null || (better === 'less' ? value < old.best : value > old.best),
    next = {best: isBest ? value : old.best, ghost: isBest ? ghost : old.ghost, stamp: old.stamp || stamp}
  store(day).set('play', {...store(day).get('play'), [id]: next})
  return {record: next, isBest, newStamp: !!stamp && !old.stamp}
}
