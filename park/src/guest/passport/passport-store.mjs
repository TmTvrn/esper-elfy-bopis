// What the visitor has collected: stamps, friends, prizes and buttons. Kept in the browser when it allows; otherwise for this visit only.
const KEY = 'wonder-wheel-passport',
  KINDS = ['stamp', 'friend', 'prize', 'button']

/** all: every key there is, by kind. Tells the park with a 'passport' event whenever something changes. */
export function createPassportStore(all) {
  const got = {stamp: new Set(), friend: new Set(), prize: new Set(), button: new Set()}
  let celebrated = false
  try {
    const was = JSON.parse(localStorage.getItem(KEY))
    for (const k of KINDS) for (const v of was?.[k] || []) if (all[k].includes(v)) got[k].add(v)
    celebrated = !!was?.done
  } catch {}
  const keep = () => {
    try {
      localStorage.setItem(KEY, JSON.stringify({...Object.fromEntries(KINDS.map(k => [k, [...got[k]]])), done: celebrated}))
    } catch {}
    dispatchEvent(new Event('passport'))
  }
  const complete = () => got.stamp.size === all.stamp.length
  return {
    all,
    complete,
    has: (kind, key) => !!got[kind]?.has(String(key)),
    count: kind => got[kind]?.size || 0,
    /** True when it is new. Say what was found, and celebrate, before keep(). */
    add(kind, key) {
      if (!all[kind]?.includes(key) || got[kind].has(key)) return false
      got[kind].add(key)
      return true
    },
    /** True once: when the last stamp has just been pressed. */
    celebrate() {
      if (!complete() || celebrated) return false
      return (celebrated = true)
    },
    keep,
    clear() {
      for (const k of KINDS) got[k].clear()
      celebrated = false
      keep()
    },
  }
}
