// Where every unit is. A unit is on the shelf (front, then behind), in reserve, inbound, in someone's hands,
// or gone (handed over, bought in store, set aside). total() never changes except through receive().
export class Ledger {
  constructor(addresses, {minReserve = 3} = {}) {
    this.rows = new Map(
      addresses.map(a => [
        a.key,
        {
          key: a.key,
          front: a.facings,
          behind: a.behind,
          shown: a.facings,
          cap: a.facings + a.behind,
          reserve: a.lane ? Math.max(minReserve, a.reserve) : 0,
          inbound: 0,
          held: 0,
          committed: 0,
          handed: 0,
          sold: 0,
          aside: 0,
          received: 0,
        },
      ]),
    )
    for (const r of this.rows.values()) r.opened = this.total(r)
  }
  of(key) {
    return this.rows.get(key)
  }
  shelf(key) {
    const r = this.of(key)
    return r.front + r.behind
  }
  total(r) {
    return r.front + r.behind + r.reserve + r.inbound + r.held + r.handed + r.sold + r.aside
  }
  free(key) {
    const r = this.of(key)
    return r.front + r.behind + r.reserve - r.committed
  }
  commit(key, n) {
    this.of(key).committed += n
  }
  release(key, n) {
    this.of(key).committed -= n
  }
  fromShelf(key, n) {
    return this.#take(this.of(key), n, 'held')
  }
  sell(key) {
    return this.#take(this.of(key), 1, 'sold')
  }
  #take(r, n, to) {
    n = Math.min(n, r.front + r.behind)
    const f = Math.min(n, r.front)
    r.front -= f
    r.behind -= n - f
    const up = r.front ? 0 : Math.min(r.behind, r.shown)
    if (up > 0) {
      // the row behind comes forward when the front is bare
      r.behind -= up
      r.front += up
    }
    r[to] += n
    return n
  }
  fromReserve(key, n) {
    const r = this.of(key)
    n = Math.min(n, r.reserve)
    r.reserve -= n
    r.held += n
    return n
  }
  toShelf(key, n) {
    const r = this.of(key)
    r.held -= n
    const f = Math.min(n, r.shown - r.front)
    r.front += f
    r.behind += n - f
  }
  toReserve(key, n) {
    const r = this.of(key)
    r.held -= n
    r.reserve += n
  }
  handOver(key, n) {
    const r = this.of(key)
    r.held -= n
    r.handed += n
  }
  /** Held units that nobody can use any more. */
  spoil(key, n) {
    const r = this.of(key)
    r.held -= n
    r.aside += n
  }
  receive(key, n, good) {
    const r = this.of(key)
    r.received += n
    r[good ? 'inbound' : 'aside'] += n
  }
  putAway() {
    let n = 0
    for (const r of this.rows.values()) {
      n += r.inbound
      r.reserve += r.inbound
      r.inbound = 0
    }
    return n
  }
  check() {
    for (const r of this.rows.values()) {
      for (const k of ['front', 'behind', 'reserve', 'inbound', 'held', 'committed', 'aside'])
        if (r[k] < 0) throw Error(`${r.key} ${k} is ${r[k]}`)
      if (this.total(r) !== r.opened + r.received) throw Error(`${r.key} lost or gained a unit`)
    }
    return true
  }
}
