// The count's show: each kind of thing comes to the front, big, is named, and goes to the heap with the others like
// it. The most valuable one goes last and gets a moment of its own.
import * as T from 'three'

const IN = 0.22,
  FLY = 0.38,
  APART = 0.045,
  STAR = 2.4,
  FRONT = new T.Vector3(0, 1.12, 1.35),
  FLOOR = 0.125

/** The haul as turns at the front: one per kind, dearest last, and the best single thing after all of them. */
export function turns(haul, best) {
  const by = new Map()
  for (const it of haul)
    if (it !== best)
      (by.get(it.special ? it.id : it.key) || by.set(it.special ? it.id : it.key, []).get(it.special ? it.id : it.key)).push(it)
  const sum = list => list.reduce((a, q) => a + q.value, 0),
    out = [...by.values()].sort((a, b) => sum(a) - sum(b)).map(items => ({items}))
  if (best) out.push({items: [best], star: true})
  return out
}

/** set: the stage. on: {name(turn), land(item), star()}. Returns {step(dt, t), rush(), done}. */
export function createCountShow(set, list, {still, on}) {
  const pace = Math.max(0.28, Math.min(0.75, 8 / Math.max(1, list.length))),
    heap = [], // everything out of the cart, flying or lying
    q = new T.Quaternion(),
    e = new T.Euler(),
    v = new T.Vector3()
  let index = 0,
    turn = null,
    clock = 0,
    gap = 0.5,
    rushed = false,
    placed = 0

  /** A thing's own place on the heap. */
  function place(item) {
    const handle = set.packs.add(item.key),
      i = placed++,
      a = i * 2.39996,
      r = item.special === 'giant' ? 0 : Math.min(0.86, 0.16 * Math.sqrt(i % 34)),
      size = handle?.size,
      big = size ? Math.max(size.x, size.y, size.z) : 1
    const rec = {
      item,
      handle,
      small: item.special === 'giant' ? 0.9 / big : Math.min(1, 0.42 / big),
      large: 0.78 / big,
      rest: new T.Vector3(Math.cos(a) * r, FLOOR + Math.floor(i / 34) * 0.17, Math.sin(a) * r * 0.75),
      turn: (a % 1.6) - 0.8,
      t: -1, // seconds into its flight; below zero it has not left the front
      delay: 0,
      landed: false,
    }
    heap.push(rec)
    return rec
  }
  function start() {
    const t = list[index++],
      recs = t.items.map(place)
    turn = {...t, recs, hold: t.star ? STAR : pace}
    clock = 0
    on.name(turn)
    if (turn.star) on.star()
  }
  function leave() {
    turn.recs.forEach((r, i) => {
      r.t = 0
      r.delay = i * Math.min(APART, 0.5 / turn.recs.length)
    })
    turn = null
    gap = 0.1
  }

  return {
    get done() {
      return index >= list.length && !turn && heap.every(r => r.landed)
    },
    rush() {
      rushed = true
    },
    step(dt, t) {
      if (rushed) {
        while (turn || index < list.length) {
          if (!turn) start()
          leave()
        }
      } else if (turn) {
        clock += dt
        if (clock >= turn.hold + IN) leave()
      } else if (index < list.length && (gap -= dt) <= 0) start()

      for (const r of heap) {
        if (r.t >= 0 && !r.landed) {
          if (rushed || still) r.t = r.delay + FLY
          else r.t += dt
          if (r.t >= r.delay + FLY) {
            r.landed = true
            on.land(r.item)
          }
        }
        if (!r.handle) continue
        let size = r.small
        if (r.landed) {
          v.copy(r.rest)
          q.setFromEuler(e.set(0, r.turn, 0))
        } else {
          // only the first of a kind is shown; the rest set off from behind it
          const lead = turn && r === turn.recs[0],
            waiting = r.t < 0,
            grow = waiting ? (still ? 1 : Math.min(1, clock / IN)) : 0,
            k = Math.max(0, Math.min(1, (r.t - r.delay) / FLY))
          if (waiting && !lead) {
            r.handle.visible(false)
            continue
          }
          const front = waiting ? grow * (1 + Math.sin(grow * Math.PI) * 0.18) : 1 - k
          v.lerpVectors(r.rest, FRONT, 1 - k)
          v.y += waiting ? -(1 - grow) * 0.5 : Math.sin(k * Math.PI) * 0.55
          size = r.small + (r.large - r.small) * front
          v.y -= r.large * (r.handle.size.y / 2) * (1 - k) // the front one is centered where the eye is
          const spin = still ? 0 : Math.sin(t * (turn?.star ? 1.6 : 1.1)) * (turn?.star && waiting ? 0.7 : 0.25)
          q.setFromEuler(e.set(0, waiting ? spin : r.turn * k, 0))
        }
        r.handle.visible(true)
        r.handle.set(v, q, size)
      }
    },
  }
}
