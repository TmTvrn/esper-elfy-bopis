// What the park map marks on a floor: lifts, stairs, care, water, first aid, checkouts, maps, street names and the sectors of the Underway.
import {finds} from '../../style/place-names.mjs'

export const SHAPE = {
  lift: ['Lift', '<path d="M-3-1 0-5 3-1ZM-3 1 0 5 3 1Z"/>'],
  stair: ['Stairs', '<path d="M-5 5V2H-2V-1H1V-4H5V5Z"/>'],
  care: ['Bathrooms and care', '<text y="2.6" font-size="7.4" font-weight="800" text-anchor="middle">WC</text>'],
  water: ['Water', '<path d="M0-5C3-1 4 1 4 2a4 4 0 0 1-8 0C-4 1-3-1 0-5Z"/>'],
  aid: ['First aid', '<path d="M-1.6-5H1.6V-1.6H5V1.6H1.6V5H-1.6V1.6H-5V-1.6H-1.6Z"/>'],
  till: ['Checkout', '<path d="M-5-1H5L3.6 5H-3.6ZM-2.4-1 0-5 2.4-1 1.2-1 0-3-1.2-1Z"/>'],
  maps: ['Maps', '<path d="M-5-4-1.7-5 1.7-3.6 5-4.6V4L1.7 5-1.7 3.6-5 4.6Z"/>'],
  stop: [
    'Train stop',
    '<path d="M-3.5-5H3.5V3H-3.5ZM-2.3-3.6V-1H2.3V-3.6ZM-3 3.6-4.4 5.4H-2.6L-1.4 3.6ZM3 3.6 4.4 5.4H2.6L1.4 3.6Z" fill-rule="evenodd"/>',
  ],
}

export function createMapMarks({P, D, rooms}, kinds) {
  function marks(level) {
    const out = [],
      add = (kind, x, z, label) => {
        if (!out.some(m => m.kind === kind && Math.hypot(m.x - x, m.z - z) < (kind === 'till' ? 14 : 3.5))) out.push({kind, x, z, label})
      }
    for (const c of P.cores || [])
      if (String(c.level) === level && kinds[c.kind === 'freight' ? 'lift' : c.kind])
        add(c.kind === 'freight' ? 'lift' : c.kind, c.box[0] + c.box[2] / 2, c.box[1] + c.box[3] / 2, c.tag)
    for (const r of rooms)
      if (r.level === level && /pond|reed|washroom|toilet/i.test(r.name)) add('care', r.b[0] + r.b[2] - 1.6, r.b[1] + r.b[3] - 1.6, r.name)
    for (const m of finds(P, D, level)) if (!out.some(o => o.kind === m.kind && Math.hypot(o.x - m.x, o.z - m.z) < 3.5)) out.push(m)
    for (const [n, l, x, z] of P.props || [])
      if (String(l) === level) {
        const k = n.split('_')[0]
        if (k === 'water') add('water', x, z)
        else if (k === 'map') add('maps', x, z)
      }
    // lifts and stairs drawn as items too: the Underway has no towers
    for (const i of P.items || D.items || [])
      if (String(i.l) === level) {
        const k = i.k === 'counter' ? 'till' : i.k === 'stairs' ? 'stair' : i.k === 'stair' || i.k === 'lift' ? i.k : null
        if (k) add(k, i.b[0] + i.b[2] / 2, i.b[1] + i.b[3] / 2, k === 'till' ? undefined : i.tag)
      }
    return out
  }
  // Streets and open places named in the plan.
  function names(level) {
    const out = (P.clearings || []).filter(c => String(c[0]) === level).map(([, x, z, name]) => ({name, x, z}))
    for (const s of [...(P.signs || []).filter(s => s.kind === 'street'), ...(Array.isArray(P.streets) ? P.streets : [])]) {
      const name = s.name || s.text,
        [x, z] = s.at || [s.x, s.z]
      if (name && String(s.level) === level && x != null) out.push({name, x, z, along: s.along})
    }
    return out
  }
  function sectors() {
    const floors = D.floors?.B || [],
      stripe = tag => (P.items || D.items || []).find(i => i.l === 'B' && i.k === 'stripe' && i.tag === tag)?.b
    const south = stripe('South sector'),
      north = stripe('North sector')
    if (!south || !north) return []
    const band = s => floors.filter(([, z, w, d]) => w > 40 && z <= s[1] && z + d >= s[1])
    const narrow = floors.filter(([, z, w]) => w <= 8 && z >= north[1]),
      long = narrow.filter(b => b[3] > 20),
      meets = (a, b) => a[0] <= b[0] + b[2] + 0.5 && b[0] <= a[0] + a[2] + 0.5 && a[1] <= b[1] + b[3] + 0.5 && b[1] <= a[1] + a[3] + 0.5
    const spur = [...long]
    for (const b of narrow) if (!spur.includes(b) && spur.some(a => meets(a, b))) spur.push(b)
    return [
      {key: 'south', name: 'South sector', rects: band(south)},
      {key: 'north', name: 'North sector', rects: band(north)},
      {key: 'spine', name: 'Spine Street', rects: floors.filter(([x, , w, d]) => d > 30 && d > w * 2 && x < south[0])},
      {key: 'spur', name: 'Seed Spur', rects: spur},
    ].filter(s => s.rects.length)
  }
  return {marks, names, sectors}
}
