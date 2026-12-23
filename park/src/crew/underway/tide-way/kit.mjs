// Kit of the Tide Way pressure gallery: its colours, the merged vertex-colour buffers and the painters that fill them
// (triangles, discs, lathes, gems, coils, chamfered boxes).
import * as T from 'three'
import {ctx, cos, sin} from '../../../core/scene-context.mjs'
import {addScaled} from '../../../core/points.mjs'
import {tau} from '../../../core/math.mjs'

export function createTideWayKit() {
  const y0 = ctx.D.levels.B
  const ink = '#181833',
    navy = '#222d54',
    petrol = '#124362',
    teal = '#087e99',
    aqua = '#20e4f2',
    foam = '#a9ffff'
  const sun = '#ffb629',
    amber = '#ff8d1e',
    lemon = '#ffe685',
    white = '#fff9de',
    bronze = '#b85c24',
    rust = '#9e422c',
    red = '#fa5824'
  const silver = '#cadbff',
    pink = '#ff4380',
    ice = '#53ebff',
    cobalt = '#1358e0',
    sides = [-1, 1]
  const batch = () => ({p: [], c: []})
  const lid = batch(),
    base = batch(),
    staff = batch(),
    glassLid = batch(),
    glassBase = batch(),
    colors = new Map()
  let geo = lid
  const paintOn = target => {
    geo = target
  }
  function pointTo(target, p, color, k = 1) {
    if (!colors.has(color)) colors.set(color, new T.Color(color))
    const c = colors.get(color)
    target.p.push(p[0], p[1] + y0, -p[2])
    target.c.push(c.r * k, c.g * k, c.b * k)
  }
  const point = (p, color, k = 1) => pointTo(geo, p, color, k)
  function tri(a, b, c, A, B = A, C = B, k = 1) {
    point(a, A, k)
    point(b, B, k)
    point(c, C, k)
  }
  function quad(a, b, c, d, A, B = A, C = B, D = A, k = 1) {
    tri(a, b, c, A, B, C, k)
    tri(a, c, d, A, C, D, k)
  }
  function gTri(target, a, b, c, A, B = A, C = B, k = 1) {
    pointTo(target, a, A, k)
    pointTo(target, b, B, k)
    pointTo(target, c, C, k)
  }
  function gQuad(target, a, b, c, d, A, B = A, C = B, D = A, k = 1) {
    gTri(target, a, b, c, A, B, C, k)
    gTri(target, a, c, d, A, C, D, k)
  }

  const box = (x, y, z, w, h, d, C, lit = false) => ctx.box(x, y + y0, z, w, h, d, C, 0, 0, 0, lit)
  const rod = (p, q, r, C, lit = false) => ctx.beam(addScaled(p, [0, y0, 0]), addScaled(q, [0, y0, 0]), r, C, lit)
  function disk(p, u, v, C, D = C, n = 10, k = 1) {
    const at = t => addScaled(addScaled(p, u, cos(t)), v, sin(t))
    for (let i = 0; i < n; i++) tri(p, at((i * tau) / n), at(((i + 1) * tau) / n), C, D, D, k)
  }
  function gDisk(target, p, u, v, C, D = C, n = 10, k = 1) {
    const at = t => addScaled(addScaled(p, u, cos(t)), v, sin(t))
    for (let i = 0; i < n; i++) gTri(target, p, at((i * tau) / n), at(((i + 1) * tau) / n), C, D, D, k)
  }
  const shade = (x, y, z, w, d, C = ink, D = C, n = 10) => disk([x, y, z], [w, 0, 0], [0, 0, d], C, D, n)
  function lathe(x, y, z, rows, n = 8, f = 1, phase = 0) {
    let prev
    for (const [h, r, C] of rows) {
      const at = i => [x + r * cos((i * tau) / n + phase), y + h, z + f * r * sin((i * tau) / n + phase)]
      if (prev)
        for (let i = 0; i < n; i++) {
          const k = 0.82 + 0.24 * cos(((i + 0.4) * tau) / n + 1.2)
          if (prev.r) tri(prev.at(i), prev.at(i + 1), at(i), prev.C, prev.C, C, k)
          if (r) tri(at(i), at(i + 1), prev.at(i + 1), C, C, prev.C, k)
        }
      prev = {at, r, C}
    }
  }
  function gem(x, y, z, w, h, d, C, D = C, E = D, n = 8) {
    lathe(x, y, z, [[-h, 0, C], [-0.5 * h, 0.88 * w, C], [0.17 * h, w, D], [0.74 * h, 0.75 * w, E], [h, 0, E]], n, d / w)
  }
  // Faceted ring/coil in horizontal plane (for hover-skid coils and collars).
  function coil(cx, cy, cz, rx, rz, rt, n, C, hi = C) {
    for (let i = 0; i < n; i++) {
      const a0 = (i * tau) / n,
        a1 = ((i + 1) * tau) / n
      const p = (a, dr, dy) => [cx + (rx + dr) * cos(a), cy + dy, cz + (rz + dr) * sin(a)]
      quad(p(a0, -rt, 0), p(a1, -rt, 0), p(a1, 0, rt), p(a0, 0, rt), C, C, hi, hi)
      quad(p(a0, 0, rt), p(a1, 0, rt), p(a1, rt, 0), p(a0, rt, 0), hi, hi, C, C)
      quad(p(a0, rt, 0), p(a1, rt, 0), p(a1, 0, -rt), p(a0, 0, -rt), C, C, teal, teal)
      quad(p(a0, 0, -rt), p(a1, 0, -rt), p(a1, -rt, 0), p(a0, -rt, 0), teal, teal, C, C)
    }
  }
  // Chamfered solid prism for crisp GameCube-era mechanical hulls & crates.
  function cbox(cx, cy, cz, w, h, d, b, topC, sideC, botC, frontC = sideC) {
    const hw = w / 2,
      hh = h / 2,
      hd = d / 2,
      iw = hw - b,
      ih = hh - b,
      id = hd - b
    const P = (x, y, z) => [cx + x, cy + y, cz + z]
    // Top & bottom flats
    quad(P(-iw, hh, -id), P(iw, hh, -id), P(iw, hh, id), P(-iw, hh, id), topC, topC, topC, topC, 1.04)
    quad(P(-iw, -hh, id), P(iw, -hh, id), P(iw, -hh, -id), P(-iw, -hh, -id), botC, botC, botC, botC, 0.82)
    // Front (-x) & Back (+x) faces
    quad(P(-hw, -ih, -id), P(-hw, -ih, id), P(-hw, ih, id), P(-hw, ih, -id), frontC, frontC, topC, topC, 0.98)
    quad(P(hw, -ih, id), P(hw, -ih, -id), P(hw, ih, -id), P(hw, ih, id), botC, botC, sideC, sideC, 0.84)
    // Left (+z) & Right (-z) faces
    quad(P(-iw, -ih, hd), P(iw, -ih, hd), P(iw, ih, hd), P(-iw, ih, hd), sideC, sideC, topC, topC, 0.94)
    quad(P(iw, -ih, -hd), P(-iw, -ih, -hd), P(-iw, ih, -hd), P(iw, ih, -hd), sideC, sideC, topC, topC, 0.9)
    // Top chamfers
    quad(P(-hw, ih, -id), P(-hw, ih, id), P(-iw, hh, id), P(-iw, hh, -id), frontC, frontC, topC, topC, 1.05)
    quad(P(hw, ih, id), P(hw, ih, -id), P(iw, hh, -id), P(iw, hh, id), sideC, sideC, topC, topC, 0.94)
    quad(P(-iw, ih, hd), P(iw, ih, hd), P(iw, hh, id), P(-iw, hh, id), sideC, sideC, topC, topC, 1.02)
    quad(P(iw, ih, -hd), P(-iw, ih, -hd), P(-iw, hh, -id), P(iw, hh, -id), sideC, sideC, topC, topC, 0.96)
    // Bottom chamfers
    quad(P(-iw, -hh, -id), P(-iw, -hh, id), P(-hw, -ih, id), P(-hw, -ih, -id), botC, botC, frontC, frontC, 0.82)
    quad(P(iw, -hh, id), P(iw, -hh, -id), P(hw, -ih, -id), P(hw, -ih, id), botC, botC, sideC, sideC, 0.78)
    quad(P(-iw, -hh, id), P(iw, -hh, id), P(iw, -ih, hd), P(-iw, -ih, hd), botC, botC, sideC, sideC, 0.84)
    quad(P(iw, -hh, -id), P(-iw, -hh, -id), P(-iw, -ih, -hd), P(iw, -ih, -hd), botC, botC, sideC, sideC, 0.8)
    // Vertical corner chamfers
    for (const sx of sides)
      for (const sz of sides) {
        quad(
          P(sx * hw, -ih, sz * id),
          P(sx * iw, -ih, sz * hd),
          P(sx * iw, ih, sz * hd),
          P(sx * hw, ih, sz * id),
          botC,
          sideC,
          topC,
          frontC,
          sx < 0 ? 1.02 : 0.86,
        )
      }
  }

  // ============================================================================
  // 5. DEEP BRASS-RIVETED WALL PORTHOLES & WARM BULKHEAD SCONCES (shellB)
  // ============================================================================
  // Set portholes into SOLID masonry only! Never block the open north pump plaza (x=-38..-8, z=18).
  // dir=+1 faces +z (south wall & cart prow); dir=-1 faces -z (solid north wall x=-8..0).
  function port(x, z, y, r, dir = 1, flow = false) {
    const d = v => z + dir * v
    rod([x, y, d(-0.042)], [x, y, d(0.026)], r, navy)
    const face = (off, s, A, B, n = 18) => disk([x, y, d(off)], [r * s, 0, 0], [0, r * s, 0], A, B, n)
    // Beveled outer bronze-to-amber brass flange + dark inner recess + sapphire-to-turquoise water depth.
    face(0.028, 1.02, bronze, sun, 18)
    face(0.031, 0.88, sun, lemon, 18)
    face(0.033, 0.8, ink, navy, 18)
    face(0.036, 0.72, flow ? teal : '#066ec8', '#0a2d62', 18)
    face(0.038, 0.56, flow ? aqua : '#10a6e4', '#074d96', 16)
    // 12 raised specular silver bolts around the brass ring + swirling cyan water ribbons.
    for (let i = 0; i < 12; i++) {
      const t = (i * tau) / 12
      disk([x + 0.9 * r * cos(t), y + 0.9 * r * sin(t), d(0.04)], [r * 0.052, 0, 0], [0, 0.052 * r, 0], white, navy, 6)
      const p = (j, s) => [x + s * r * cos((j * tau) / 12), y + s * r * sin((j * tau) / 12), d(0.042)]
      quad(p(i, 0.44), p(i + 1, 0.44), p(i + 1, 0.47 + 0.12 * sin(2 * t) ** 2), p(i, 0.47 + 0.12 * sin(t) ** 2), ice, foam, teal, foam)
    }
    if (flow) {
      // Tide-wave / twin-sail emblem inside the cart prow badge.
      tri(
        [x - r * 0.32, y - r * 0.112, d(0.048)],
        [x + 0.043, y + 0.437 * r, d(0.048)],
        [x - 0.027, y - 0.087 * r, d(0.058)],
        red,
        white,
        pink,
      )
      tri(
        [x + 0.28 * r, y - r * 0.086, d(0.049)],
        [x + 0.049, y + 0.393 * r, d(0.049)],
        [x - 0.017, y - 0.087 * r, d(0.057)],
        pink,
        white,
        '#dc2056',
      )
    } else {
      // Rising bubbles + a tiny glowing sea-fish glint swimming inside the porthole!
      for (let i = 0; i < 7; i++) {
        const bx = x + r * (0.26 * sin(i * 2.1)),
          by = y + r * (0.15 * i - 0.4),
          br = r * (0.036 + 0.024 * (i % 3))
        disk([bx, by, d(0.045)], [br, 0, 0], [0, br * 1.12, 0], aqua, foam, 6)
        disk([bx - 0.25 * br, by + 0.28 * br, d(0.047)], [0.35 * br, 0, 0], [0, 0.35 * br, 0], white, white, 5)
      }
      tri(
        [x - 0.28 * r, y + 0.08 * r, d(0.046)],
        [x + 0.12 * r, y + 0.18 * r, d(0.046)],
        [x + 0.08 * r, y - 0.04 * r, d(0.046)],
        lemon,
        aqua,
        foam,
      )
      tri(
        [x + 0.1 * r, y + 0.07 * r, d(0.046)],
        [x + 0.3 * r, y + 0.17 * r, d(0.046)],
        [x + 0.28 * r, y - 0.05 * r, d(0.046)],
        aqua,
        white,
        ice,
      )
      // Translucent diagonal glass specular reflection band.
      gQuad(
        glassBase,
        [x - 0.42 * r, y - 0.22 * r, d(0.05)],
        [x + 0.22 * r, y + 0.46 * r, d(0.05)],
        [x + 0.36 * r, y + 0.34 * r, d(0.05)],
        [x - 0.28 * r, y - 0.34 * r, d(0.05)],
        white,
        foam,
        ice,
        foam,
      )
    }
  }

  // The merged meshes, added once every part has painted into the buffers.
  function flush() {
    // ============================================================================
    // 10. FLUSH VERTEX-COLORED MESH BATCHES (3 opaque + 2 translucent = +2 calls)
    // ============================================================================
    const mat = new T.MeshBasicMaterial({vertexColors: true, side: T.DoubleSide})
    for (const [data, key, name] of [
      [base, 'shellB', 'Tide Way • bays'],
      [staff, 'peopleB', 'Dispatch and cargo'],
      [lid, 'lidB', 'Pressure vault'],
    ]) {
      const g = new T.BufferGeometry()
      g.setAttribute('position', new T.Float32BufferAttribute(data.p, 3))
      g.setAttribute('color', new T.Float32BufferAttribute(data.c, 3))
      const o = new T.Mesh(g, mat)
      o.name = name
      ctx.group(key).add(o)
    }
    const glassMat = new T.MeshBasicMaterial({vertexColors: true, transparent: true, opacity: 0.32, depthWrite: false, side: T.DoubleSide})
    for (const [data, key, name] of [[glassBase, 'shellB', 'Tide Way • glass'], [glassLid, 'lidB', 'Pressure vault • glow']]) {
      if (!data.p.length) continue
      const g = new T.BufferGeometry()
      g.setAttribute('position', new T.Float32BufferAttribute(data.p, 3))
      g.setAttribute('color', new T.Float32BufferAttribute(data.c, 3))
      const o = new T.Mesh(g, glassMat)
      o.name = name
      ctx.group(key).add(o)
    }
  }
  return {
    y0,
    ink,
    navy,
    petrol,
    teal,
    aqua,
    foam,
    sun,
    amber,
    lemon,
    white,
    bronze,
    rust,
    red,
    silver,
    pink,
    ice,
    cobalt,
    sides,
    batch,
    lid,
    base,
    staff,
    glassLid,
    glassBase,
    colors,
    pointTo,
    point,
    tri,
    quad,
    gTri,
    gQuad,
    box,
    rod,
    disk,
    gDisk,
    shade,
    lathe,
    gem,
    coil,
    cbox,
    port,
    paintOn,
    flush,
  }
}
