// The pick face of stock control: eight bins by three tiers along the aisle side of every reserve bank that holds something.
// The park draws it, the shift sends the player to it. Heights are above the finished floor of the room.
export const FACE = {deep: 0.36, pitch: 0.565, cells: 8, decks: [0.5, 0.94, 1.38], clear: 0.33, top: 1.8, floor: 0.08}

/** Each bank with its aisle side: racks that stand back to back open away from each other. */
export function banks(items) {
  const all = items.filter(q => q.k === 'bulk' && String(q.l) === '0')
  return all.map(q => {
    const [x, z, w, d] = q.b,
      shut = all.some(o => o !== q && Math.abs(o.b[0] - (x + w)) < 0.3 && o.b[1] < z + d - 0.5 && o.b[1] + o.b[3] > z + 0.5),
      nx = shut ? -1 : 1,
      long = FACE.pitch * FACE.cells
    // Two banks in one row meet in the middle, so neither sticks out past the rack ends.
    const after = all.some(o => o !== q && Math.abs(o.b[0] - x) < 0.1 && Math.abs(o.b[1] - z - d) < 0.3),
      before = all.some(o => o !== q && Math.abs(o.b[0] - x) < 0.1 && Math.abs(o.b[1] + o.b[3] - z) < 0.3),
      z0 = after ? z + d - 0.2 - long : before ? z - 0.12 : z + (d - long) / 2
    return {tag: q.tag, x: nx > 0 ? x + w : x, z0, z1: z0 + long, nx}
  })
}

/** One bin per product: where it is, how big its packs are drawn there, and the places of the packs, the first in reach first. */
export function laneCells(items, products) {
  const B = new Map(banks(items).map(b => [b.tag, b])),
    rows = new Map(),
    out = new Map()
  for (const p of products)
    for (const s of p.slots || []) {
      const m = s.match(/^OPS(\d+)\.(\d)@([\d.]+)x/)
      if (!m || !B.has(m[1]) || m[2] > 3) continue
      const k = m[1] + '.' + m[2]
      ;(rows.get(k) || rows.set(k, []).get(k)).push([+m[3], p])
      break
    }
  for (const [label, list] of rows) {
    list.sort((a, b) => a[0] - b[0] || (a[1].key < b[1].key ? -1 : 1))
    const [tag, tier] = label.split('.'),
      b = B.get(tag),
      room = FACE.deep - 0.05
    list.slice(0, FACE.cells).forEach(([, p], i) => {
      const [w0, h0, d0] = p.size.map(v => v / 1000),
        k = Math.min(1, 0.5 / w0, FACE.clear / h0, room / d0),
        w = w0 * k,
        h = h0 * k,
        d = d0 * k
      const across = Math.max(1, Math.min(2, Math.floor(0.5 / (w + 0.02)))),
        behind = Math.max(1, Math.min(3, Math.floor(room / (d + 0.01))))
      const z = b.z0 + FACE.pitch * (i + 0.5),
        x = b.x + b.nx * FACE.deep,
        spots = []
      for (let r = 0; r < behind; r++)
        for (let c = 0; c < across && spots.length < 4; c++)
          spots.push([x - b.nx * (0.035 + d / 2 + r * (d + 0.01)), z + (c - (across - 1) / 2) * (w + 0.02)])
      out.set(p.key, {
        key: p.key,
        name: p.name,
        label,
        tag,
        tier: +tier,
        cell: i,
        l: '0',
        x,
        z,
        y: FACE.floor + FACE.decks[tier - 1],
        nx: b.nx,
        nz: 0,
        w,
        h,
        d,
        spots,
      })
    })
  }
  return out
}
