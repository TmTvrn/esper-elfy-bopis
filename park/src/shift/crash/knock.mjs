// What a hit does to the things in the list, as rules: who falls, who goes along, how much lies about, and how it is cleared.
// Plain numbers and no chance, so a day without a page ends the same. The pictures only follow what is written here.
export const KNOCK = {
  along: 1.3, // this many times the speed a thing needs, and the next section goes too
  wait: 0.16, // seconds between one section and the next
  reach: 2, // most sections that go along on each side
  clear: 80, // seconds until the crew has cleared a heap by itself
  far: 7, // unless you still stand within this many meters
  work: 14, // seconds that takes
}

/**
 * A contact with a breakable. Returns {rattles, falls}: the thing itself or the sections that come down, each now `down`,
 * with `blow` saying how: {dx, dz} the way it was pushed, speed, delay, and x, z where.
 */
export function knock(list, contact) {
  const b = list.get(contact.id)
  if (!b || b.down) return {rattles: null, falls: []}
  const speed = contact.speed ?? 0,
    // the wall's normal points back at whoever hit it
    m = Math.hypot(contact.nx || 0, contact.nz || 0) || 1,
    dx = -(contact.nx || 0) / m,
    dz = -(contact.nz || 0) / m
  if (speed < b.tips) return {rattles: b, falls: []}
  const falls = [],
    down = (q, k, delay) => {
      q.down = true
      q.cleared = 0
      q.lain = 0
      q.blow = {dx, dz, speed: speed * k, delay, x: contact.x ?? b.x, z: contact.z ?? b.z}
      list.fallen.add(q)
      falls.push(q)
    }
  down(b, 1, 0)
  for (const q of b.with || []) if (!q.down) down(q, 0.9, 0)
  if (b.of > 1) {
    const extra = Math.min(KNOCK.reach, Math.floor((speed / b.tips - 1) / (KNOCK.along - 1)))
    for (const way of [-1, 1])
      for (let i = 1; i <= extra; i++) {
        const q = list.section(b.run, b.part + way * i)
        if (!q || q.down) break
        down(q, 1 - 0.18 * i, KNOCK.wait * i)
      }
  }
  return {rattles: null, falls}
}

/** What lies about: [{id, l, x, z, r, left}]. left goes from 1 to 0 while it is cleared. */
export const mess = list => [...list.fallen].map(b => ({id: b.id, name: b.name || b.kind, l: b.l, ...heap(b), left: 1 - b.cleared}))

/** The middle of a heap, a little further the way it was pushed, and how far it spreads. */
function heap(b) {
  const f = 0.5 + b.h * 0.3,
    k = b.wall ? -1 : 1
  return {x: b.x + b.blow.dx * f * k, z: b.z + b.blow.dz * f * k, r: Math.max(b.w, b.d) / 2 + 0.7}
}

/** 0 to 1: how deep in fallen things a spot is. */
export function debrisAt(list, l, x, z) {
  let most = 0
  for (const b of list.fallen) {
    if (b.l !== l) continue
    const h = heap(b),
      d = Math.hypot(x - h.x, z - h.z) / h.r
    if (d < 1) most = Math.max(most, (1 - d * d) * (1 - b.cleared) * Math.min(1, b.mass / 60))
  }
  return most
}

/** Somebody clears a share of a heap. At the last of it the thing stands again, and this returns true. */
export function tidy(list, id, amount) {
  const b = list.get(id)
  if (!b?.down) return false
  b.cleared = Math.min(1, b.cleared + amount)
  if (b.cleared < 1) return false
  b.down = false
  b.blow = null
  list.fallen.delete(b)
  return true
}

/** One step of a day: what lay long enough and has nobody near is cleared by the crew. */
export function settle(list, dt, me) {
  for (const b of [...list.fallen]) {
    b.lain += dt
    if (b.lain < KNOCK.clear) continue
    if (b.cleared === 0 && me.l === b.l && Math.hypot(me.x - b.x, me.z - b.z) < KNOCK.far) continue
    tidy(list, b.id, dt / KNOCK.work)
  }
}
