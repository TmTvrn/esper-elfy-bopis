// Painter of the dock floor-care bay: merged hard, soft and people batches with its small shapes.
import * as T from 'three'
import {cos, sin} from '../../../core/scene-context.mjs'
import {aroundCircle} from '../../../core/lists.mjs'
import {addScaled} from '../../../core/points.mjs'
import {PI, QX, QY} from './kit.mjs'
import {cachedTriple} from '../../../core/colors.mjs'

export function createFloorCarePaint({canvasMat, frame, top}) {
  // of the basement caddies in their parked configuration. Datum is the
  // near stall top, x=-58.40, z=83.40. The door leveller ends at z=-.60.
  const ink = '#16142b',
    obsidian = '#1b1733',
    navy = '#262345',
    violet = '#392b5c',
    rubber = '#24202d',
    graph = '#423b52',
    steel = '#7d7897',
    silver = '#d2cee1',
    copper = '#b95849',
    brass = '#ff9950',
    gold = '#ffb704',
    marigold = '#f29f05',
    lemon = '#ffe465',
    milk = '#fffadb',
    pink = '#ff5385',
    coral = '#ff5842',
    crimson = '#c92238',
    crimsonL = '#ff4b4b',
    plum = '#772460',
    lilac = '#ca93ff',
    mint = '#6bffdf',
    aqua = '#26ccd0',
    teal = '#157b88',
    ice = '#e4fffe',
    royal = '#2448b5',
    sky = '#6ec5ff',
    S = [-1, 1],
    tau = PI * 2
  // Keep the crew independently switchable, with one shared draw per surface type.
  const hard = {p: [], c: []},
    people = {p: [], c: []},
    soft = {p: [], c: []},
    colors = new Map()
  let solid = hard
  const paintOn = batch => {
    solid = batch
  }

  const tint = (c, k) => cachedTriple(c).map(v => v * k)

  function face(p, c, opacity) {
    const b = opacity ? soft : solid
    for (let i = 2; i < p.length; i++)
      for (const j of [0, i - 1, i]) {
        b.p.push(p[j][0], p[j][1], -p[j][2])
        b.c.push(...cachedTriple(c[j] || c[0]))
        if (opacity) b.c.push(opacity[j] ?? opacity[0])
      }
  }
  const quad = (a, b, c, d, L, H = L) => face([a, b, c, d], [L, L, H, H])

  function bridge(a, b, L, H) {
    for (let i = 0; i < a.length; i++) {
      const j = (i + 1) % a.length,
        k = 0.77 + 0.22 * cos(((i + 0.5) * tau) / a.length + 0.72) + 0.07 * sin(i * 12.13)
      quad(a[i], a[j], b[j], b[i], tint(L, k), tint(H, k))
    }
  }
  // Axis 2 places wheels, gauge faces and the hose drum in the wall plane.
  function spin(x, y, z, profile, n = 8, axis = 1) {
    let prev, base
    for (const [h, r, c, w = r] of profile) {
      const pts = aroundCircle(n, t =>
        axis === 1
          ? [x + r * cos(t), y + h, z + w * sin(t)]
          : axis === 2
            ? [x + r * cos(t), y + w * sin(t), z + h]
            : [x + h, y + r * cos(t), z + w * sin(t)],
      )
      if (prev) bridge(prev, pts, base, c)
      else face(pts, [tint(c, 0.62)])
      prev = pts
      base = c
    }
    face(prev, [base])
  }
  const disk = (x, y, z, r, d, c, C = c, axis = 1, n = 8) =>
    spin(x, y, z, [[-d / 2, r, c], [d / 2, r, C]], n, axis)
  function orb(x, y, z, w, h, d, c, C, n = 7) {
    const l = aroundCircle(n, t => [x + w * 0.85 * cos(t), y - h * 0.43, z + d * 0.85 * sin(t)])
    const u = aroundCircle(n, t => [x + w * cos(t), y + h * 0.24, z + d * sin(t)])
    bridge(l, u, c, C)
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n
      face([l[i], l[j], [x, y - h, z]], [c, c, tint(c, 0.56)])
      face([u[i], u[j], [x, y + h, z]], [C, tint(C, 0.9), tint(C, 1.45)])
    }
  }
  function block(x, y, z, w, h, d, c, C = c, b = 0) {
    const a = w / 2,
      k = h / 2
    const cross = b
      ? [[-a + b, -k], [a - b, -k], [a, -k + b], [a, k - b], [a - b, k], [-a + b, k], [-a, k - b], [-a, -k + b]]
      : [[-a, -k], [a, -k], [a, k], [-a, k]]
    const side = s => cross.map(([u, v]) => [x + u, y + v, z + (s * d) / 2])
    const f = side(-1),
      g = side(1)
    bridge(f, g, C, c)
    for (const p of [f, g])
      face(
        p,
        cross.map(([, v]) => (v < 0 ? c : C)),
      )
  }
  function bar(p, q, r, c, C = c, R = r, n = 5) {
    const a = new T.Vector3(...q).sub(new T.Vector3(...p)).normalize()
    const u = a.clone().cross(Math.abs(a.y) > 0.98 ? QX : QY).normalize(),
      v = a.clone().cross(u)
    const path = (o, s) => aroundCircle(n, t => addScaled(addScaled(o, u.toArray(), s * cos(t)), v.toArray(), s * sin(t)))
    bridge(path(p, r), path(q, R), c, C)
  }
  function line(path, r, c, C = c) {
    for (let i = 1; i < path.length; i++) bar(path[i - 1], path[i], r, c, C, r, 6)
  }
  function pool(x, y, z, w, d, c = ink, k = 0.8) {
    const a = aroundCircle(12, t => [x + w * cos(t), y, z + d * sin(t)])
    a.forEach((p, i) => face([[x, y, z], p, a[(i + 1) % a.length]], [c], [k, 0, 0]))
  }
  function glint(x, y, z, r, c = milk) {
    for (const s of S) {
      face([[x - r * s, y, z], [x, y - r * 0.13, z], [x, y + r * 0.13, z]], [c])
      face([[x, y - r * 1.4 * s, z], [x - r * 0.13, y, z], [x + r * 0.13, y, z]], [c])
    }
  }
  // Raised 3D beveled brushed-silver S and golden lightning V inlay with obsidian drop-rim.
  // The V upper arm flows cleanly into the wraparound marigold nose swoosh. Reads from both flanks.
  function badge(x, y, z, s, w) {
    const p = (u, v, dz = 0) => [x + w * (u - 0.5) * -s, y + v * w, z + s * dz]
    const extrudeQuad = (q, dz, L, H, rim = obsidian) => {
      const f0 = q.map(([u, v]) => p(u, v, 0)),
        f1 = q.map(([u, v]) => p(u, v, dz))
      quad(f1[0], f1[1], f1[2], f1[3], L, H)
      for (let i = 0; i < 4; i++) {
        const j = (i + 1) % 4
        quad(f0[i], f0[j], f1[j], f1[i], rim, L)
      }
    }
    const stroke = [
      [0.028, 0.041, 0.063, 0.098],
      [0.239, 0.041, 0.205, 0.098],
      [0.273, 0.06, 0.22, 0.108],
      [0.289, 0.102, 0.215, 0.125],
      [0.279, 0.15, 0.099, 0.125],
      [0.249, 0.18, 0.065, 0.143],
      [0.133, 0.18, 0.056, 0.188],
      [0.126, 0.19, 0.071, 0.236],
      [0.139, 0.207, 0.109, 0.265],
      [0.313, 0.207, 0.35, 0.265],
    ]
    for (let i = 1; i < stroke.length; i++) {
      const [a, b, c, d] = stroke[i - 1],
        [e, f, g, h] = stroke[i]
      extrudeQuad([[a, b], [e, f], [g, h], [c, d]], 0.016, i < 4 ? steel : milk, i < 4 ? milk : silver)
    }
    extrudeQuad([[0.399, 0.041], [0.468, 0.041], [0.364, 0.198], [0.285, 0.198]], 0.018, gold, lemon, marigold)
    extrudeQuad([[0.399, 0.041], [0.468, 0.041], [0.665, 0.284], [0.584, 0.284]], 0.018, brass, lemon, marigold)
    extrudeQuad([[0.628, 0.242], [1.02, 0.242], [1.02, 0.284], [0.662, 0.284]], 0.018, gold, lemon, marigold)
  }
  // Crisp yellow-on-teal SV-42 floor stencil right in front of the working bay (+1 draw call).
  const svFloorPlate = () =>
    canvasMat('svfloor', 256, 96, (a, cw, ch) => {
      a.clearRect(0, 0, cw, ch)
      a.fillStyle = '#f2c52b'
      // mini scrubber pictogram on left
      a.fillRect(14, 34, 34, 18)
      a.fillRect(10, 54, 42, 8)
      a.fillRect(20, 24, 18, 10)
      a.font = '900 54px sans-serif'
      a.textAlign = 'left'
      a.textBaseline = 'middle'
      a.fillText('SV-42', 68, ch / 2 + 3)
    })
  // ---- HERO SWEEPVOLT SV-42 ROTARY FLOOR SCRUBBER -------------------------------------------------------
  const unit = frame(-58.4, 83.4, 0, top)
  return {
    ink,
    obsidian,
    navy,
    violet,
    rubber,
    graph,
    steel,
    silver,
    copper,
    brass,
    gold,
    marigold,
    lemon,
    milk,
    pink,
    coral,
    crimson,
    crimsonL,
    plum,
    lilac,
    mint,
    aqua,
    teal,
    ice,
    royal,
    sky,
    S,
    tau,
    hard,
    people,
    soft,
    paintOn,
    tint,
    face,
    quad,
    bridge,
    spin,
    disk,
    orb,
    block,
    bar,
    line,
    pool,
    glint,
    badge,
    svFloorPlate,
    unit,
  }
}
