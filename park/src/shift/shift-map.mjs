// The park's own map during a shift, with the jobs, the shelves to visit and the cart on it.
/** s: the shift. closed(): called when the map is put away. */
export function shiftMap(s, closed) {
  const spot = (p, o) => ({l: String(p.l), x: p.x, z: p.z, ...o}),
    list = () => s.jobs().slice(0, 6)
  return {
    jobs: () => list().map(j => ({id: j.id, title: j.title, now: j.id === s.job?.id})),
    way: () => ({l: String(s.me.l), path: s.guide().path || []}),
    pins() {
      const out = [],
        g = s.guide()
      for (const o of s.orders)
        if (o.state === 'carted' || o.state === 'waiting')
          for (const l of o.lines)
            if (l.got < l.qty && !l.dropped) out.push(spot(s.source(l), {kind: 'shelf', label: `${s.by.get(l.key).name}, for ${o.guest}`}))
      if (!s.cart.held) out.push(spot(s.cart, {kind: 'cart', label: 'Your cart'}))
      list().forEach((j, i) => {
        const now = j.id === s.job?.id,
          p = (now && g.at) || (j.order ? j.order.bay : j.task ? s.placeOf(j.task) : null)
        if (p) out.push(spot(p, {kind: 'job', id: j.id, mark: i + 1, label: j.title, now}))
      })
      return out
    },
    pick: id => s.pin(id),
    closed,
  }
}
