// Store shell around the bays: floor, back walls, light strips, aisle signs. Returns plain prims in world space.
export function shellPrims(bays) {
  const p = []
  const L = 76, Z = 8.4
  p.push({ kind: 'box', x: 0, y: -0.05, z: 0, w: L, h: 0.05, d: Z * 2, color: '#b9b1a3' })
  for (let x = -L / 2 + 2; x < L / 2; x += 4) p.push({ kind: 'box', x, y: 0, z: 0, w: 0.012, h: 0.001, d: Z * 2, color: '#a79e8f' })
  for (let z = -Z + 2; z < Z; z += 4) p.push({ kind: 'box', x: 0, y: 0, z, w: L, h: 0.001, d: 0.012, color: '#a79e8f' })
  for (const s of [-1, 1]) {
    p.push({ kind: 'box', x: 0, y: 0, z: s * (Z - 0.1), w: L, h: 4.2, d: 0.2, color: '#d9d2c4' })
    p.push({ kind: 'box', x: 0, y: 0, z: s * (Z - 0.25), w: L, h: 0.12, d: 0.1, color: '#6f675c' })
    p.push({ kind: 'box', x: s * (L / 2 - 0.1), y: 0, z: 0, w: 0.2, h: 4.2, d: Z * 2, color: '#d1c9ba' })
  }
  for (let x = -L / 2 + 3; x < L / 2 - 2; x += 6) p.push({ kind: 'box', x, y: 3.9, z: 0, w: 4.2, h: 0.06, d: 0.25, color: '#fff8ea', glow: true })
  for (const b of bays) {
    const c = Math.cos(b.ry), s = Math.sin(b.ry), fz = 2.1
    p.push({ kind: 'label', text: `${b.id}  ${b.title}`, x: b.x + fz * s, y: 3.15, z: b.z + fz * c, ry: b.ry, w: 3.6, h: 0.34, bg: '#2f2b27', fg: '#f3e6c8' })
    p.push({ kind: 'box', x: b.x + fz * s, y: 3.49, z: b.z + fz * c, ry: b.ry, w: 0.02, h: 0.5, d: 0.02, color: '#555' })
    p.push({ kind: 'box', x: b.x + 1.75 * s, y: 0, z: b.z + 1.75 * c, ry: b.ry, w: 6.2, h: 0.004, d: 0.06, color: '#8a7f6e' })
  }
  return p
}
