// Draws one shelf run of the stock plan in the shape of its family, with the department's mark on it.
import {R, ink, ivory, brass, pane} from './shared.mjs'
import {sin, cos, ctx} from '../../core/scene-context.mjs'
import * as THREE from 'three'
import fillData from '../../../data/shelf-fill.json'
import stock from '../../../data/stock.json'
import {dressed, facePacks, dress} from '../../merchandise/shelf-fill.mjs'
import {mixHex} from '../../core/colors.mjs'
import {tau} from '../../core/math.mjs'
import {default as D} from '../../../data/modelled-rooms.json'

// Native department marks replace the old text headers. Each mark is a flat, original glyph on a
// silhouette plate: round, square or pointed by the department's shape language (guide §9).
// Units are plate radii. Primitives: disc, box, tri (flattened cone), oval. Colour keys: A accent,
// I ivory, K ink, E edge, F field, B plate.
const MARKS = {
  S1: ['pointed', [['disc', 0, 0, 0.3, 0.3, 0, 'A'], ...R(5, (i, t) => ['tri', 0.42 * sin(t), 0.42 * cos(t), 0.2, 0.36, -t, 'A'])]],
  S2: [
    'square',
    [['disc', 0, 0.18, 0.46, 0.46, 0, 'A'], ['disc', 0, 0.18, 0.26, 0.26, 0, 'B'], ['box', 0.05, -0.42, 0.95, 0.2, -0.12, 'I']],
  ],
  S3: ['round', [['oval', 0, -0.18, 0.44, 0.46, 0, 'A'], ['tri', 0, 0.32, 0.36, 0.44, 0, 'A'], ['oval', -0.14, -0.24, 0.1, 0.14, 0, 'I']]],
  S4: [
    'square',
    [...R(4, i => ['box', -0.45 + 0.3 * i, 0, 0.26, 0.95, 0, 'I']), ...R(3, i => ['box', -0.3 + 0.3 * i, 0.2, 0.14, 0.55, 0, 'K'])],
  ],
  S5: [
    'square',
    [
      ['box', 0, 0.33, 1.05, 0.26, 0, 'A'],
      ['box', -0.4, -0.12, 0.26, 0.7, 0, 'A'],
      ['box', 0.4, -0.12, 0.26, 0.7, 0, 'A'],
      ['disc', 0, -0.2, 0.16, 0.16, 0, 'I'],
    ],
  ],
  SD: [
    'round',
    R(4, (i, t) => ['disc', -0.5 + 0.33 * i, -0.25 + 0.42 * sin(i * 0.9), 0.24 - 0.04 * i, 0.24 - 0.04 * i, 0, i % 2 ? 'I' : 'A']),
  ],
  S6: [
    'round',
    [['box', -0.27, -0.27, 0.46, 0.46, 0.12, 'A'], ['box', 0.27, -0.27, 0.46, 0.46, -0.1, 'I'], ['box', 0, 0.24, 0.46, 0.46, 0.2, 'E']],
  ],
  S7: [
    'round',
    [
      ['disc', 0, 0, 0.7, 0.7, 0, 'A'],
      ['disc', 0, 0, 0.5, 0.5, 0, 'B'],
      ['disc', 0, 0, 0.3, 0.3, 0, 'A'],
      ['disc', 0, 0, 0.12, 0.12, 0, 'I'],
    ],
  ],
  S8: [
    'pointed',
    [
      ['box', -0.22, 0.18, 0.62, 0.17, -0.75, 'A'],
      ['box', 0.22, 0.18, 0.62, 0.17, 0.75, 'A'],
      ['box', -0.22, -0.22, 0.62, 0.17, -0.75, 'I'],
      ['box', 0.22, -0.22, 0.62, 0.17, 0.75, 'I'],
    ],
  ],
  G1: [
    'square',
    [
      ...R(8, (i, t) => ['box', 0.6 * sin(t), 0.6 * cos(t), 0.24, 0.24, -t, 'A']),
      ['disc', 0, 0, 0.55, 0.55, 0, 'A'],
      ['disc', 0, 0, 0.2, 0.2, 0, 'K'],
    ],
  ],
  GX: [
    'pointed',
    [
      ['box', 0, 0, 0.95, 0.95, tau / 8, 'I'],
      ...[[0, 0], [-0.22, -0.22], [0.22, 0.22], [-0.22, 0.22], [0.22, -0.22]].map(([a, b]) => ['disc', a, b, 0.09, 0.09, 0, 'K']),
    ],
  ],
  R1: [
    'round',
    [
      ['disc', -0.42, -0.1, 0.34, 0.34, 0, 'A'],
      ['disc', -0.42, -0.1, 0.2, 0.2, 0, 'B'],
      ['disc', 0.42, -0.1, 0.34, 0.34, 0, 'A'],
      ['disc', 0.42, -0.1, 0.2, 0.2, 0, 'B'],
      ['box', 0, 0.15, 0.84, 0.12, 0.3, 'I'],
    ],
  ],
  R2: [
    'square',
    [
      ['box', 0, 0, 1.3, 0.52, 0, 'A'],
      ...R(5, i => ['box', -0.48 + 0.24 * i, 0, 0.08, 0.52, 0, 'K']),
      ['disc', -0.62, 0, 0.26, 0.26, 0, 'A'],
      ['disc', 0.62, 0, 0.26, 0.26, 0, 'A'],
    ],
  ],
  R3: ['pointed', [['box', 0, -0.32, 1.0, 0.22, 0, 'A'], ['tri', 0.05, 0.18, 0.38, 0.66, 0, 'I'], ['box', -0.05, 0.1, 0.05, 0.75, 0, 'K']]],
  L1: [
    'pointed',
    [
      ...R(5, i => ['tri', -0.48 + 0.24 * i, 0.2, 0.11, 0.3, Math.PI, 'I']),
      ...R(4, i => ['tri', -0.36 + 0.24 * i, -0.22, 0.11, 0.3, 0, 'I']),
    ],
  ],
  L2: [
    'square',
    R(5, i => [
      'box',
      -0.48 + 0.24 * i,
      -0.4 + (0.12 * [1, 3, 5, 2, 4][i]) / 2,
      0.16,
      0.2 + 0.18 * [1, 3, 5, 2, 4][i],
      0,
      i % 2 ? 'I' : 'A',
    ]),
  ],
  L3: [
    'round',
    [
      ['disc', 0, 0, 0.62, 0.62, 0, 'A'],
      ['disc', 0, 0, 0.48, 0.48, 0, 'B'],
      ['box', 0, 0.17, 0.08, 0.36, 0, 'I'],
      ['box', 0.13, 0, 0.3, 0.08, 0, 'I'],
    ],
  ],
  L4: [
    'round',
    [
      ['oval', 0, -0.22, 0.7, 0.32, 0, 'A'],
      ['box', 0, -0.05, 1.45, 0.34, 0, 'B'],
      ...R(3, i => ['oval', -0.28 + 0.28 * i, 0.36, 0.07, 0.2, 0, 'I']),
    ],
  ],
  L5: [
    'pointed',
    [['box', 0, 0.34, 1.2, 0.05, 0, 'I'], ...R(3, i => ['tri', -0.45 + 0.45 * i, 0.04, 0.17, 0.5, Math.PI, i % 2 ? 'I' : 'A'])],
  ],
  L6: ['round', [['disc', 0, 0.08, 0.46, 0.46, 0, 'A'], ['box', 0, -0.25, 0.92, 0.66, 0, 'A'], ['disc', 0, 0.06, 0.14, 0.14, 0, 'I']]],
  A1: ['round', [['oval', 0, 0, 0.4, 0.6, 0, 'A'], ['box', 0.42, 0.42, 0.22, 0.22, tau / 8, 'I'], ['oval', -0.1, 0.16, 0.1, 0.18, 0, 'I']]],
  A2: ['pointed', [['tri', 0, 0.27, 0.42, 0.52, 0, 'A'], ['tri', 0, -0.24, 0.42, 0.46, Math.PI, 'I']]],
  A3: [
    'round',
    [
      ['disc', -0.34, -0.05, 0.32, 0.32, 0, 'A'],
      ['disc', 0.34, -0.05, 0.32, 0.32, 0, 'A'],
      ['disc', 0, 0.2, 0.38, 0.38, 0, 'A'],
      ['box', 0, -0.24, 0.8, 0.3, 0, 'A'],
    ],
  ],
  A3S: ['square', [['box', 0, -0.22, 0.78, 0.6, 0, 'A'], ['tri', 0, 0.32, 0.52, 0.5, 0, 'I'], ['box', 0, -0.34, 0.18, 0.36, 0, 'K']]],
  A4: ['round', [['oval', 0.06, 0.12, 0.3, 0.6, -0.5, 'A'], ['box', -0.16, -0.42, 0.07, 0.38, 0.4, 'I']]],
}
// Fixture families come from the run's kind. Every family keeps the run envelope and the face positions.
const family = k =>
  /glass/.test(k)
    ? 'glass'
    : /cold/.test(k)
      ? 'cold'
      : /peg|hooks/.test(k)
        ? 'peg'
        : /rail|wardrobe/.test(k)
          ? 'rail'
          : /cubby/.test(k)
            ? 'cubby'
            : /ledge/.test(k)
              ? 'ledge'
              : /table|tray|bench|platform|cradle/.test(k)
                ? 'table'
                : /bin|vat/.test(k)
                  ? 'bin'
                  : /kiosk/.test(k)
                    ? 'kiosk'
                    : /tower|stand|stack/.test(k)
                      ? 'tower'
                      : 'wall'
const QX = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), Math.PI / 2)
const stockDecks = tag => (fillData.blocks[tag] || []).map(b => b[0] / 1000)

export function shelve(item, y) {
  const {box, put, beam} = ctx,
    {tag, p, b: [x, z, w, d]} = item
  const run = stock[p].find(s => s.id === tag)
  const [a, edge, accent] = D.palette[p]
  const {length: L, depth: T, kind} = run
  // Free-standing shelves stop at 1.5 m, so a seated guest sees over them.
  const low = tag.endsWith('/I'),
    H = low ? Math.min(1.5, run.height) : run.height
  const faces = low ? run.faces.map(f => (f.y + f.h > 1.48 ? {...f, y: 1.48 - f.h} : f)) : run.faces
  const fam = family(kind),
    wall = tag.endsWith('/W')
  const rotate = Math.abs(w - L) > 0.001 || (Math.abs(w - d) < 0.001 && tag.endsWith('/E'))
  const rev = rotate
    ? p === 'L1' || p === 'L4' || (p === 'S1' && x < -9)
    : ['S2', 'S4', 'A2', 'A4', 'R1', 'R2', 'R3', 'S6', 'S8', 'L3', 'L5'].includes(p) && tag.endsWith('/E')
  const C = dressed(tag) // runs that park/fill.json stocks: open frame, department back
  const back = C ? C.back : mixHex(a, ink, 0.55)
  const where = (u, h, v) => {
    const q = rev ? T - v : v
    return rotate ? [x + q, y + h, z + u] : [x + u, y + h, z + q]
  }
  function part(u, h, v, r, t, s, c, lit = false) {
    const [X, Y, Z] = where(u, h, v)
    if (rotate) box(X, Y, Z, s, t, r, c, 0, 0, 0, lit)
    else box(X, Y, Z, r, t, s, c, 0, 0, 0, lit)
  }
  const shape = (k, u, h, v, r, t, s, c, lit = false) => {
    const [X, Y, Z] = where(u, h, v)
    rotate ? put(k, X, Y, Z, s, t, r, c, 0, 0, 0, lit) : put(k, X, Y, Z, r, t, s, c, 0, 0, 0, lit)
  }
  // A disc standing in the run's face plane: arches, lunettes and crowns.
  const arch = (u, h, v, r, dep, c, lit = false) => {
    const [X, Y, Z] = where(u, h, v)
    put('post', X, Y, Z, r, dep, r, c, frame.clone().multiply(QX), 0, 0, lit)
  }
  // Front normal in three.js space; the plate faces the pick side and islands repeat it behind.
  const nx = rotate ? (rev ? 1 : -1) : 0,
    nz = rotate ? 0 : rev ? -1 : 1
  const frame = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.atan2(nx, nz))
  function plate(u, h, v, Rad, two) {
    const [mshape, glyph] = MARKS[p] || MARKS.S1
    const cols = {A: accent, I: ivory, K: ink, E: edge, F: a, B: ink}
    const [cx, cy, cz] = where(u, h, v)
    const sides = two ? [1, -1] : [1]
    const pr = (k, da, db, sx, sy, spin, c, layer, side) => {
      const f = side > 0 ? frame : frame.clone().multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI))
      const q = f.clone().multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), spin))
      const off = new THREE.Vector3(da * Rad, db * Rad, 0.022 + layer * 0.007).applyQuaternion(f)
      const dep = 0.012
      if (k === 'disc') put('post', cx + off.x, cy + off.y, cz - off.z, sx * Rad, dep, sy * Rad, c, q.multiply(QX), 0, 0, false)
      else if (k === 'tri') put('spire', cx + off.x, cy + off.y, cz - off.z, sx * Rad, sy * Rad * 1.4, dep, c, q, 0, 0, false)
      else if (k === 'oval') put('seed', cx + off.x, cy + off.y, cz - off.z, sx * Rad, sy * Rad, dep, c, q, 0, 0, false)
      else put('box', cx + off.x, cy + off.y, cz - off.z, sx * Rad, sy * Rad, dep, c, q, 0, 0, false)
    }
    for (const side of sides) {
      // Plate silhouette with an accent keyline, then the glyph.
      if (mshape === 'round') {
        pr('disc', 0, 0, 1.07, 1.07, 0, accent, 0, side)
        pr('disc', 0, 0, 1, 1, 0, ink, 1, side)
      } else if (mshape === 'square') {
        pr('box', 0, 0, 1.86, 1.86, 0, accent, 0, side)
        pr('box', 0, 0, 1.72, 1.72, 0, ink, 1, side)
      } else {
        pr('box', 0, 0, 1.5, 1.5, tau / 8, accent, 0, side)
        pr('box', 0, 0, 1.38, 1.38, tau / 8, ink, 1, side)
      }
      glyph.forEach(([k, da, db, sx, sy, spin, ck], i) => pr(k, da, db, sx, sy, spin, cols[ck], 2 + i, side))
    }
    // A slim stem keeps the plate clear of the stock below.
    const [bx, by, bz] = where(u, h - Rad, v)
    beam([bx, by - 0.12, bz], [bx, by, bz], 0.025, edge)
  }
  const minY = Math.min(1, ...faces.map(f => f.y)),
    topY = Math.max(0.6, ...faces.map(f => f.y + f.h))
  const kick = C ? 0.064 : Math.max(0.04, Math.min(0.12, minY - 0.03))
  const tall = /wall|glass|kiosk|tower|peg|stack|cold|cubby|ledge|rail|wardrobe|hooks/.test(kind)
  const dupTop = C ? Math.min(H, Math.max(...[...stockDecks(tag), topY - 0.335]) + 0.335) : 0
  const high = tall ? H : Math.max(dupTop, Math.min(H, Math.max(1, topY)))
  // Shared base: a recessed kick in the edge colour so every fixture sits on the same floor datum.
  part(L / 2, kick / 2, T / 2 + 0.03, L - 0.06, kick, T - 0.06, mixHex(edge, ink, 0.35))
  const bays = Math.ceil(L / (fam === 'glass' ? 1.2 : fam === 'cubby' ? 0.45 : fam === 'peg' ? 2 : 1.25))
  const rows = [...new Set(faces.map(f => +f.y.toFixed(2)))].sort((m, n) => m - n)
  if (
    fam === 'wall' ||
    fam === 'ledge' ||
    fam === 'cubby' ||
    fam === 'peg' ||
    fam === 'cold' ||
    (fam === 'glass' && wall) ||
    (fam === 'rail' && wall)
  ) {
    // Wall-backed families: a coloured back, never a black void.
    part(
      L / 2,
      (kick + high) / 2,
      T - 0.02,
      L,
      high - kick,
      0.04,
      C ? back : fam === 'glass' ? mixHex(ink, a, 0.15) : fam === 'peg' ? mixHex(a, ivory, 0.25) : back,
    )
    for (const s of [0.03, L - 0.03]) part(s, high / 2, T / 2, 0.06, high, T, edge)
  }
  if (fam === 'wall') {
    if (!C) for (let j = 1; j < bays; j++) part((j * L) / bays, high / 2, T - 0.06, 0.03, high - kick, 0.06, mixHex(back, edge, 0.5))
    part(L / 2, high - 0.04, T / 2, L, 0.08, T, edge)
    part(L / 2, high - 0.1, 0.012, L, 0.04, 0.024, accent, true)
    // Crown follows the department shape: round arches, square steps or points.
    const sh = (MARKS[p] || MARKS.S1)[0]
    for (let j = 0; j < bays; j++) {
      const c = ((j + 0.5) * L) / bays,
        s = L / bays
      if (sh === 'round') arch(c, high, T - 0.08, s * 0.42, 0.08, j % 2 ? edge : a)
      else if (sh === 'square') part(c, high + 0.07 + 0.05 * (j % 2), T - 0.08, s * 0.9, 0.14 + 0.1 * (j % 2), 0.08, j % 2 ? edge : a)
      else shape('spire', c, high + 0.16, T - 0.08, s * 0.4, 0.32, 0.04, j % 2 ? edge : a)
    }
    if (p === 'A3S')
      for (let j = 0; j < bays; j++) {
        // Paper Houses: a little street of gabled fronts.
        const c = ((j + 0.5) * L) / bays
        shape('spire', c, high + 0.3, T - 0.1, (L / bays) * 0.48, 0.5, 0.05, j % 2 ? accent : ivory)
      }
  }
  if (fam === 'ledge') {
    // Strata back and irregular stone shelf ends.
    const bands = [edge, a, mixHex(edge, accent, 0.25), back]
    for (let j = 0; j < 4; j++) part(L / 2, kick + ((high - kick) * (j + 0.5)) / 4, T - 0.05, L, (high - kick) / 4, 0.04, bands[j])
    if (!C)
      for (const r of rows) for (const s of [0.12, L - 0.12]) shape('stone', s, r - 0.05, T / 2, 0.2, 0.16, T * 0.55, j2(r) ? edge : a)
    for (let j = 0; j < Math.round(L / 1.1); j++)
      shape(
        'stone',
        0.5 + (j * (L - 1)) / Math.max(1, Math.round(L / 1.1) - 1),
        high + 0.07,
        T * 0.55,
        0.32,
        0.16 + 0.06 * sin(j * 2.3),
        T * 0.45,
        j % 2 ? edge : back,
      )
  }
  function j2(r) {
    return Math.round(r * 10) % 2
  }
  if (fam === 'cubby' && !C) {
    const n = Math.max(2, Math.round((high - kick) / 0.42))
    for (let j = 0; j <= n; j++) part(L / 2, kick + ((high - kick) * j) / n, T / 2, L, 0.03, T, edge)
    for (let j = 1; j < bays; j++) part((j * L) / bays, (kick + high) / 2, T / 2, 0.03, high - kick, T, edge)
    // Every third cubby gets a soft tint so empty growth space reads as a cushioned nook.
    for (let i = 0; i < bays; i++)
      for (let j = 0; j < n; j++)
        if ((i + j) % 3 === 0)
          part(
            ((i + 0.5) * L) / bays,
            kick + ((high - kick) * (j + 0.5)) / n,
            T - 0.05,
            L / bays - 0.05,
            (high - kick) / n - 0.05,
            0.02,
            mixHex(a, ivory, 0.35),
          )
  }
  if (fam === 'peg') {
    // Pegboard with a dot grid; stock hangs from hooks rather than standing on decks.
    const dots = mixHex(a, ink, 0.45)
    for (let i = 1; i < Math.floor(L / 0.25); i++)
      for (let j = 1; j < Math.floor((high - kick) / 0.25); j++) part(i * 0.25, kick + j * 0.25, T - 0.045, 0.022, 0.022, 0.01, dots)
    part(L / 2, high - 0.05, T / 2, L, 0.1, T, edge)
    part(L / 2, high + 0.04, T - 0.08, L * 0.6, 0.05, 0.05, accent, true)
  }
  if (fam === 'cold') {
    // Chiller doors: lit interior, door frames every 0.75 m.
    part(L / 2, (kick + high) / 2, T - 0.05, L - 0.12, high - kick - 0.1, 0.02, '#86c6d6', true)
    const n = Math.round(L / 0.75)
    for (let j = 0; j <= n; j++) part(0.03 + (j * (L - 0.06)) / n, (kick + high) / 2, 0.02, 0.05, high - kick, 0.04, edge)
    for (const h of [kick + 0.02, high - 0.05]) part(L / 2, h, 0.02, L, 0.05, 0.04, edge)
    part(L / 2, high + 0.12, T / 2, L, 0.24, T, ink)
    part(L / 2, high + 0.12, -0.005, L - 0.2, 0.08, 0.01, accent, true)
  }
  if (fam === 'glass') {
    // Collector case: base cabinet, brass frame, glass decks, lit canopy and dark back.
    const base = C ? 0.09 : Math.max(0.12, Math.min(minY - 0.03, 0.9))
    part(L / 2, base / 2, T / 2, L, base, T, mixHex(edge, ink, 0.25))
    part(L / 2, base - 0.02, 0.01, L, 0.03, 0.02, brass)
    const top = wall ? high : Math.min(H, C ? Math.max(dupTop, topY + 0.04) + 0.08 : topY + 0.12)
    for (let j = 0; j <= bays; j++) {
      const u = 0.02 + (j * (L - 0.04)) / bays
      for (const v of [0.02, T - 0.02])
        if (C && j > 0 && j < bays ? false : wall ? v < 0.5 : true) part(u, (base + top) / 2, v, 0.035, top - base, 0.035, brass)
    }
    if (!wall) part(L / 2, (base + top) / 2, T / 2, 0.02, top - base, T - 0.08, mixHex(ink, a, 0.15))
    part(L / 2, top + 0.05, T / 2, L, 0.1, T, mixHex(edge, ink, 0.4))
    part(L / 2, top - 0.01, T / 2, L - 0.1, 0.02, T - 0.1, '#fff3c2', true)
    if ((p === 'L6' && wall) || (p === 'L1' && wall))
      for (let j = 0; j < bays; j++)
        // Lunette heads over each window.
        arch(((j + 0.5) * L) / bays, top + 0.1, T - 0.06, (L / bays) * 0.4, 0.05, j % 2 ? accent : brass)
    if (!C && /stepped/.test(kind))
      rows.forEach((r, i) =>
        part(L / 2, (base + r) / 2, T * (0.55 + 0.1 * i), L - 0.1, Math.max(0.02, r - base), T * 0.4, mixHex(edge, ink, 0.2 + 0.1 * i)),
      )
  }
  if (fam === 'rail') {
    const isWard = /wardrobe/.test(kind)
    if (!wall) {
      // Wardrobe island: tall side cheeks with a crown arch over two hanging tiers.
      for (const s of [0.04, L - 0.04]) part(s, H / 2, T / 2, 0.08, H, T, edge)
      part(L / 2, H - 0.04, T / 2, L, 0.08, T, edge)
      for (const s of [0.6, L - 0.6]) arch(s, H + 0.32, T / 2, 0.3, 0.1, a)
      part(L / 2, H / 2, T / 2, L - 0.1, H - kick, 0.02, mixHex(a, ink, 0.3))
      // The back of the wardrobe is a run of dressing mirrors, never a blank panel.
      for (let j = 0; j < Math.floor(L / 1.5); j++)
        part(
          0.75 + j * 1.5 + (L - 1.5 * Math.floor(L / 1.5)) / 2,
          1.05,
          T - 0.06,
          1.1,
          1.5,
          0.01,
          j % 2 ? '#d9eef0' : mixHex(a, ivory, 0.4),
          j % 2 === 1,
        )
    }
    for (const r of rows) {
      const hb = Math.max(...faces.filter(f => +f.y.toFixed(2) === r).map(f => f.y + f.h)) + 0.04
      for (const v of C ? (wall ? [T - 0.09] : [T / 2 - 0.05, T / 2 + 0.05]) : wall ? [0.15] : [0.15, T - 0.15])
        beam(where(0.05, hb, v), where(L - 0.05, hb, v), 0.016, brass)
    }
    if (wall) {
      // Mirror panels between bays for the atelier.
      for (let j = 0; j < bays; j += 3) part(((j + 0.5) * L) / bays, 1.3, T - 0.05, (L / bays) * 0.7, 1.2, 0.01, '#d9eef0', true)
      part(L / 2, high - 0.05, T / 2, L, 0.1, T, edge)
      for (let j = 0; j < bays; j++) arch(((j + 0.5) * L) / bays, high, T - 0.08, (L / bays) * 0.42, 0.08, j % 2 ? a : edge)
    }
    void isWard
  }
  const open = C && ['table', 'bin', 'tower', 'kiosk'].includes(fam)
  if (open) {
    // A stocked stand: thin corner posts, a top rail and, where the run has two sides or a back, a coloured spine.
    const post = fam === 'bin' ? accent : edge,
      hi = high - 0.02
    for (const s of [0.014, L - 0.014]) for (const v of [0.014, T - 0.014]) part(s, hi / 2, v, 0.028, hi, 0.028, post)
    for (const s of [0.014, L - 0.014]) part(s, hi, T / 2, 0.028, 0.03, T, post)
    const spine = tag.endsWith('/I') && T >= 0.85 ? T / 2 : T - 0.028
    part(L / 2, (kick + hi) / 2, spine, L - 0.06, hi - kick, 0.016, back)
    part(L / 2, hi + 0.012, spine, L - 0.04, 0.03, 0.04, accent)
    for (const s of [0.014, L - 0.014]) part(s, 0.1, T / 2, 0.03, 0.12, T - 0.04, mixHex(post, ink, 0.3))
  }
  if (fam === 'table' && !open) {
    // Display table: top at the main row, a nesting shelf below, risers for upper rows. No back panel.
    const tableTop = rows.find(r => r >= 0.6) ?? 0.75
    const lower = rows.filter(r => r < tableTop)
    for (const s of [0.06, L - 0.06]) for (const v of [0.06, T - 0.06]) part(s, tableTop / 2, v, 0.08, tableTop, 0.08, edge)
    part(L / 2, tableTop - 0.04, T / 2, L, 0.06, T, a)
    part(L / 2, tableTop - 0.09, T / 2, L - 0.1, 0.05, T - 0.1, edge)
    for (const r of lower) part(L / 2, r - 0.02, T / 2, L - 0.12, 0.04, T - 0.12, mixHex(a, ink, 0.25))
    const upper = faces.filter(f => f.y > tableTop + 0.05)
    for (const f of upper)
      part(f.x, (tableTop + f.y) / 2, T / 2, f.w + 0.04, f.y - tableTop, Math.min(T * 0.6, f.d + 0.1), mixHex(edge, a, 0.4))
    if (/tray|dig|hull/.test(kind)) for (const v of [0.02, T - 0.02]) part(L / 2, tableTop + 0.04, v, L, 0.08, 0.03, accent)
    if (/platform/.test(kind)) {
      // Fort platform: soft bolsters at both ends.
      for (const s of [0.25, L - 0.25]) shape('seed', s, tableTop + 0.18, T / 2, 0.22, 0.2, T * 0.45, mixHex(a, ivory, 0.3))
    }
    if (/cradle/.test(kind)) for (let j = 0; j < 3; j++) shape('band', (L * (j + 1)) / 4, tableTop + 0.25, T / 2, 0.35, 0.3, 0.6, accent)
    if (/bench/.test(kind)) {
      // Workbench: lamp arm and tool rail along the centre line.
      beam(where(0.2, tableTop, T / 2), where(0.2, tableTop + 0.75, T / 2), 0.02, ink)
      shape('seed', 0.35, tableTop + 0.75, T / 2, 0.09, 0.06, 0.09, '#fff1b0', true)
      beam(where(0.4, tableTop + 0.55, T / 2), where(L - 0.4, tableTop + 0.55, T / 2), 0.012, brass)
    }
  }
  if (fam === 'bin' && !open) {
    // Open dump bin up to the lowest row; upper rows sit on a back riser.
    const lip = Math.max(0.3, minY - 0.02)
    for (const v of [0.03, T - 0.03]) part(L / 2, lip / 2, v, L, lip, 0.06, accent)
    for (const s of [0.03, L - 0.03]) part(s, lip / 2, T / 2, 0.06, lip, T, accent)
    part(L / 2, lip - 0.02, 0.025, L, 0.05, 0.05, ivory)
    for (let j = 0; j < Math.round(L / 0.3); j++)
      shape('stone', 0.15 + j * 0.3, lip - 0.06, T * (0.3 + 0.4 * (j % 2)), 0.18, 0.1, 0.16, j % 2 ? a : edge)
    const top = faces.filter(f => f.y > lip + 0.05)
    if (top.length) {
      const hi = Math.max(...top.map(f => f.y))
      part(L / 2, (lip + hi) / 2, T * 0.75, L * 0.92, hi - lip, T * 0.5, edge)
    }
  }
  if (fam === 'tower' && !open) {
    // Endcap tower: narrow spine, stepped tiers and a finial in the department shape.
    part(L / 2, (kick + H) / 2, T * 0.75, Math.min(0.18, L * 0.2), H - kick, T * 0.5, edge)
    for (const s of [0.04, L - 0.04]) part(s, (kick + high) / 2, T / 2, 0.08, high - kick, T, mixHex(edge, a, 0.3))
    part(L / 2, high + 0.03, T / 2, L, 0.06, T, a)
    const sh = (MARKS[p] || MARKS.S1)[0]
    if (sh === 'pointed') shape('spire', L / 2, high + 0.25, T / 2, 0.18, 0.4, 0.18, accent)
    else shape(sh === 'round' ? 'seed' : 'box', L / 2, high + 0.15, T / 2, 0.18, 0.18, 0.18, accent)
  }
  if (fam === 'kiosk' && !open) {
    part(L / 2, (kick + high) / 2, T * 0.7, L * 0.6, high - kick, T * 0.4, edge)
    part(L / 2, 1.45, 0.06, L * 0.5, 0.34, 0.03, ink)
    part(L / 2, 1.45, 0.04, L * 0.44, 0.27, 0.01, '#64e9e7', true)
  }
  // Growth bays with no stock carry a tinted panel and a faint plate silhouette, so space kept for
  // future lines reads as deliberate rather than as an empty shelf.
  if (['wall', 'peg', 'cubby', 'ledge'].includes(fam) && wall && !C) {
    const n = Math.max(1, Math.round(L / 1.25)),
      s = L / n,
      sh = (MARKS[p] || MARKS.S1)[0]
    for (let j = 0; j < n; j++) {
      const lo = j * s,
        hi = lo + s
      if (faces.some(f => f.x + f.w / 2 > lo + 0.05 && f.x - f.w / 2 < hi - 0.05)) continue
      const c = (lo + hi) / 2,
        tone = mixHex(back, accent, 0.22)
      part(c, (kick + high) / 2, T - 0.07, s - 0.16, high - kick - 0.25, 0.012, mixHex(back, a, 0.3))
      if (sh === 'round') arch(c, 1.15, T - 0.085, s * 0.28, 0.01, tone)
      else if (sh === 'square') part(c, 1.15, T - 0.085, s * 0.5, s * 0.5, 0.01, tone)
      else {
        const [X, Y, Z] = where(c, 1.15, T - 0.085)
        put(
          'box',
          X,
          Y,
          Z,
          s * 0.38,
          s * 0.38,
          0.01,
          tone,
          frame.clone().multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), tau / 8)),
          0,
          0,
          false,
        )
      }
    }
  }
  // Faces: one pick side. x is the pitch centre and y is the bottom of the pack.
  const frameAt = {tag, p, l: item.l, fam, wall, L, T, H, high, faces, part, where, ang: Math.atan2(nx, nz)}
  const trial = C ? [] : faces.filter(f => f.key.startsWith('brief/'))
  for (const f of faces) {
    const cat = f.key.split('/')[0]
    // Stocked runs replace the blank atlas and trial cartons with real lines; the L6 carousel builds its own edition packs.
    if ((C && (cat === 'atlas' || cat === 'brief')) || (tag === 'L6/I' && cat === 'brief')) continue
    if (!C && fam !== 'peg' && fam !== 'rail') part(f.x, f.y - 0.014, T / 2, f.w, 0.027, T, fam === 'glass' ? pane : accent)
    facePacks(frameAt, f)
  }
  if (C) dress(frameAt)
  if (trial.length) {
    // Trial rail: a lit accent strip under the reserved fronts and a sprout token where it starts.
    const lo = Math.min(...trial.map(f => f.x - f.w / 2)),
      hi = Math.max(...trial.map(f => f.x + f.w / 2))
    for (const r of [...new Set(trial.map(f => f.y))]) part((lo + hi) / 2, r - 0.034, 0.006, hi - lo, 0.022, 0.01, accent, true)
    const r0 = Math.min(...trial.map(f => f.y))
    shape('seed', lo + 0.02, r0 + 0.06, 0.06, 0.05, 0.07, 0.05, '#9cf27a', true)
    shape('spire', lo + 0.02, r0 + 0.16, 0.06, 0.04, 0.12, 0.02, '#9cf27a', true)
  }
  if (p === 'G1' && wall) {
    // Two built mecha samples on the kit wall: original fin-crested walkers, display only.
    for (const [u, c] of [[1.4, accent], [L - 1.4, '#e7e9c9']]) {
      part(u, high + 0.06, T / 2, 0.5, 0.06, 0.34, ink)
      for (const s of [-1, 1]) part(u + s * 0.09, high + 0.24, T / 2, 0.09, 0.3, 0.12, '#39528c')
      part(u, high + 0.5, T / 2, 0.32, 0.26, 0.2, c)
      for (const s of [-1, 1]) part(u + s * 0.22, high + 0.5, T / 2, 0.08, 0.26, 0.1, '#39528c')
      part(u, high + 0.7, T / 2, 0.18, 0.14, 0.16, c)
      shape('spire', u, high + 0.84, T / 2, 0.04, 0.18, 0.12, '#ffd766')
      part(u, high + 0.71, 0.5 * T - 0.09, 0.12, 0.03, 0.01, '#55e9ed', true)
    }
  }
  // One native mark per run, centred above the stock; islands and endcaps show it on both sides.
  const Rad = wall ? (L >= 8 ? 0.45 : L >= 6 ? 0.38 : 0.3) : 0.25
  // A2/I has a two-sided crest to one side of the bell figure, hung on the back rail.
  if (tag === 'A2/I') {
    part(2.67, 2.19, 0.054, 0.044, 1.19, 0.046, brass)
    plate(2.67, 2.78, 0.054, Rad, true)
  } else if (tag === 'SD/I') plate(0.22, 2.52, 0.28, 0.2, false)
  else if (tag === 'L3/I') {
    // Give the flower the centre of the island. Read the clock from either aisle.
    part(0.215, 1.215, 0.39, 0.035, 0.43, 0.035, brass)
    plate(0.215, 1.67, 0.39, 0.145, true)
  } else
    plate(
      L / 2,
      high + 0.12 + Rad + (fam === 'tower' ? 0.35 : 0) + (fam === 'wall' && (MARKS[p] || MARKS.S1)[0] === 'pointed' ? 0.2 : 0),
      wall ? T - 0.12 : T / 2,
      Rad,
      !wall,
    )
  if (p === 'S7' && tag === 'S7/W') {
    // No accidental view into the open horror show from the sluice.
    box(x + w / 2, y + 2.34, z + d - 0.025, w, 4.68, 0.05, edge)
    for (let j = 0; j < 9; j++) ctx.put('band', x + 0.7 + j * 0.82, y + 3.3 + 0.32 * sin(j), z + d - 0.08, 0.63, 0.63, 0.4, accent)
  }
  return faces.length
}
