// The lines to ride and the crew's own ways, as plain data the rules and the driving model can use.

/** Lines in the floor: [{id, l, kind: 'brass'|'lane', path: [[x, z], ...], closed}] in park meters. */
export function rideLines(layout) {
  return (layout.routes || []).map((r, i) => ({id: 'brass' + i, l: String(r.level), kind: 'brass', path: r.path, closed: !!r.closed}))
}
