/** Why the number moved. Small things add up before it does, so of everything since the last step the weightiest reason in that direction counts. */
export function createReasons() {
  let best = {}
  return {
    add({by = 0, why = ''}) {
      const way = by < 0 ? 'down' : 'up'
      if (why && Math.abs(by) >= (best[way]?.by ?? 0)) best[way] = {by: Math.abs(by), why}
    },
    take(d) {
      const why = best[d < 0 ? 'down' : 'up']?.why || ''
      best = {}
      return why
    },
  }
}
