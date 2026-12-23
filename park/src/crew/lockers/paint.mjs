// Painter of the changing hall: the baked, double-sided mesh of the lockers and the atlas of their numbers.
import * as T from 'three'
import {times} from '../../core/lists.mjs'
import {PI, mixc, INK, IVORY, GOLD} from '../room-kit.mjs'
import {sin, cos} from '../../core/scene-context.mjs'

export function createHallPainter({Y}) {
  // enamel, cloth and translucent leaves into one double-sided room mesh plus one
  // people1 mesh for the attendant so Hide guests toggles staff cleanly (+1 draw call).
  const hallBuf = {pos: [], rgb: [], idx: []},
    crewBuf = {pos: [], rgb: [], idx: []}
  let cur = hallBuf
  const use = buffer => {
    cur = buffer
  }
  const colours = new Map(),
    numbers = [],
    uv = []
  function vertex([x, y, z], c) {
    let colour = colours.get(c)
    if (!colour) {
      colour = new T.Color(c)
      colours.set(c, colour)
    }
    cur.rgb.push(colour.r, colour.g, colour.b)
    return cur.pos.push(x, Y + y, -z) / 3 - 1
  }
  function facet(points, ...c) {
    const ids = points.map((p, i) => vertex(p, c[i] || c[0]))
    for (let i = 2; i < ids.length; i++) cur.idx.push(ids[0], ids[i - 1], ids[i])
  }
  const panel = (x, y, z, w, h, a, b = a) =>
    facet([[x, y - h / 2, z - w / 2], [x, y - h / 2, z + w / 2], [x, y + h / 2, z + w / 2], [x, y + h / 2, z - w / 2]], a, a, b, b)
  // A folded strip along a path, or a pipe with a square section for stamps and piping.
  function line(path, r, c, axis = [1, 0, 0], depth = 1) {
    let prev
    for (const [i, p] of path.entries()) {
      const v = new T.Vector3(...p),
        dir = new T.Vector3(...path[Math.min(path.length - 1, i + 1)]).sub(new T.Vector3(...path[Math.max(0, i - 1)])).normalize()
      const n = new T.Vector3(...axis)
      if (Math.abs(n.dot(dir)) > 0.95) n.set(0, 0, 1)
      const side = n.cross(dir).normalize(),
        up = dir.clone().cross(side)
      const next = [side, up.multiplyScalar(depth), side.clone().negate(), up.clone().negate()].map(w =>
        v.clone().addScaledVector(w, r).toArray(),
      )
      if (prev)
        for (let j = 0; j < 4; j++) {
          const t = (j + 1) % 4
          facet([prev[j], prev[t], next[t], next[j]], Array.isArray(c) ? c[j] : c)
        }
      prev = next
    }
  }
  const bronze = ['#ffe694', '#ec9931', '#b96830', '#ffb740']
  // Spun facets. Horizontal sections may shift vertically and laterally between rings.
  function spin(x, z, rings, n = 8) {
    let last
    for (const [y, rx, rz, c, dx = 0, dz = 0] of rings) {
      const ring = times(n, j => {
        const a = (j * 2 * PI) / n,
          h = 0.12 * (1 + sin(a - 0.62))
        return vertex([x + dx + rx * cos(a), y, z + dz + rz * sin(a)], mixc(c, INK, h))
      })
      if (last)
        for (let j = 0; j < n; j++) {
          const k = (j + 1) % n
          if (rx && rz) cur.idx.push(last[j], ring[j], ring[k])
          if (last.full) cur.idx.push(last[j], ring[k], last[k])
        }
      last = ring
      last.full = !!(rx && rz)
    }
  }
  function jewel(x, y, z, rx, ry, rz, c, glint = IVORY, n = 7) {
    spin(
      x,
      z,
      [
        [y - ry, 0, 0, mixc(c, INK, 0.48)],
        [y - 0.21 * ry, rx, rz, c],
        [y + 0.62 * ry, 0.78 * rx, 0.78 * rz, mixc(c, glint, 0.27)],
        [y + ry, 0, 0, glint],
      ],
      n,
    )
  }
  function bloom(x, y, z, size, a, b) {
    for (const s of [-1, 1, 0]) {
      const h = size * (s ? 0.68 : 1),
        w = 0.29 * size
      const mid = [x + 0.005, y + h * 0.5, z + s * h * 0.4],
        tip = [x, y + h, z + s * h * 0.82]
      for (const k of [-1, 1]) facet([[x, y, z], [x, y + h * (0.48 - 0.22 * k * s), mid[2] + w * k], tip, mid], a, b, b, a)
    }
  }
  const atlas = document.createElement('canvas')
  atlas.width = 1024
  atlas.height = 512
  const marks = atlas.getContext('2d')
  marks.textAlign = 'center'
  marks.font = '900 29px sans-serif'
  function ID(id, x, y, z, w, plate = false) {
    const u = ((id - 1) % 16) * 64,
      v = Math.floor((id - 1) / 16) * 39,
      h = (w * 39) / 64
    const str = String(id).padStart(3, '0')
    marks.fillStyle = '#1f102c'
    marks.fillText(str, u + 33, v + 25)
    marks.fillStyle = '#fff0ba'
    marks.fillText(str, u + 32, v + 23)
    for (let j = 0; j < 3; j++)
      for (let i = 0; i < 4; i++) {
        // Two-by-two numeric Braille cells.
        if ([14, 1, 5, 3, 11, 9, 7, 15, 13, 6][+str[j]] & (1 << i))
          marks.fillRect(u + 15 + j * 13 + (i % 2) * 5, v + 27 + Math.floor(i / 2) * 5, 3, 3)
      }
    if (plate) {
      panel(x - 0.002, y, z, w + 0.024, h + 0.018, '#9c5d26', GOLD)
      panel(x - 0.001, y, z, w + 0.01, h + 0.006, '#0c3b46', '#1c686e')
    }
    for (const j of [0, 1, 2, 0, 2, 3]) {
      const a = [0, 1, 1, 0][j],
        b = [0, 0, 1, 1][j]
      numbers.push(x, Y + y + (0.5 - b) * h, -z + (0.5 - a) * w)
      uv.push((u + 64 * a) / 1024, 1 - (v + 39 * b) / 512)
    }
  }
  const cx = -57.5
  // Deep 3D recessed interior for the open two-tier locker (doors 027 & 041) on the hero bank.
  return {hallBuf, crewBuf, use, numbers, uv, facet, panel, line, bronze, spin, jewel, bloom, atlas, ID, cx}
}
