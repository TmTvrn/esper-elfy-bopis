// The glass-roofed High Orchard atrium (x 26-35.5, z 35-52, glass lantern x 26-33, z 37-47): stone shelving, downlights, light
// shafts and the north-bay displays. Studio sheets #062-068. Planting goes landform, canopy, middle, ground, edge, hero, air.
import {ctx, cos, sin} from '../../core/scene-context.mjs'
import {randomAt} from '../../core/random.mjs'
import {
  FY,
  STONE,
  MOSS,
  shaft,
  addContactShadows,
  addSunDapples,
  glow,
  can,
  blk,
  scrollPlant,
  BRASS,
  DKGREEN,
  LEAF,
  LEAF2,
  COPPER,
  AMBER,
} from './stillgrove-kit.mjs'
import {buildFieldKits} from './stillgrove-field-kits.mjs'
import {tau} from '../../core/math.mjs'
import {daypack} from './daypacks.mjs'
import {orientation} from '../../core/orientation.mjs'

export function buildAtrium() {
  const {put, box, beam, tube, sign} = ctx
  const Y = FY
  const wallHgt = k => 3.35 + 0.38 * sin(k * 0.45) + (k > 15 ? -0.2 : 0)
  for (let k = 0; k < 22; k++) {
    const z = 37.6 + k * 0.55,
      hgt = wallHgt(k)
    for (let c = 0; c < 5; c++) {
      const y0 = c * 0.74,
        top = Math.min(0.74, hgt - y0)
      if (top <= 0.05) break
      blk(35.33, Y + y0, z + (c % 2) * 0.28, 0.34, top, 0.56, STONE[(k + c) % 4])
      if (c > 0 && y0 < hgt - 0.08) blk(35.155, Y + y0 - 0.012, z + 0.27, 0.036, 0.024, 0.56, '#9c7e5a')
    }
    // Stepped warm sandstone coping cornice (max top 15.95 m, cleanly clear of the Y+4.24 ceiling brass rail).
    blk(35.22, Y + hgt - 0.03, z + 0.27, 0.4, 0.04, 0.56, '#9b7b57')
    blk(35.18, Y + hgt + 0.01, z + 0.27, 0.48, 0.085, 0.56, '#ebddc2')
    blk(35.24, Y + hgt + 0.095, z + 0.27, 0.32, 0.042, 0.56, '#f6ebd5')
  }
  // Four stepped sandstone pilasters framing the shelving bays and cleanly flanking the Ravine Club panel (z 41.0..46.0).
  for (const [pz, full] of [[37.75, true], [40.85, false], [46.25, false], [49.4, true]]) {
    const k = (pz - 37.6) / 0.55,
      hgt = wallHgt(k),
      yBase = full ? 0 : 2.12,
      span = hgt - 0.28 - yBase
    if (full) {
      blk(35.1, Y, pz, 0.34, 0.22, 0.44, '#c9b18a')
      blk(35.12, Y + 0.22, pz, 0.3, 0.08, 0.4, '#9d7e5a')
    }
    const segs = Math.max(2, Math.round(span / 0.55)),
      sh = span / segs
    for (let s = 0; s < segs; s++) {
      const sy = yBase + s * sh
      blk(35.14, Y + sy, pz, 0.26, sh - 0.024, 0.36, STONE[s % 2 ? 1 : 0])
      blk(35.12, Y + sy + sh - 0.024, pz, 0.28, 0.024, 0.37, '#9a7a56')
    }
    // Subtle recessed vertical flute on the aisle-facing face
    blk(35.005, Y + yBase + 0.08, pz, 0.024, Math.max(0.2, span - 0.16), 0.11, '#b89972')
    // Three-tier stepped sandstone corbel capital + gleaming brass collar fillet
    blk(35.12, Y + hgt - 0.28, pz, 0.3, 0.07, 0.4, '#d4be98')
    blk(35.1, Y + hgt - 0.21, pz, 0.34, 0.026, 0.43, BRASS)
    blk(35.09, Y + hgt - 0.184, pz, 0.36, 0.08, 0.46, '#e7d7b8')
    blk(35.07, Y + hgt - 0.104, pz, 0.4, 0.08, 0.5, '#f2e6ce')
  }
  // Stone shelving: two bays flank the Ravine Club panel. Stepped sandstone ledges with corbels and brass fascia trim
  // hold boxed stock (green cartons with orange facets, the reference packaging) under the downlights.
  for (const [z0, z1] of [[37.9, 40.7], [46.4, 49.3]])
    for (const [t, yy] of [[0, 2.3], [1, 2.95]]) {
      const zc = (z0 + z1) / 2,
        len = z1 - z0
      blk(34.85, Y + yy, zc, 0.55, 0.1, len, STONE[1 + t])
      blk(34.88, Y + yy - 0.03, zc, 0.48, 0.03, len - 0.04, '#967856')
      blk(34.57, Y + yy + 0.032, zc, 0.024, 0.032, len, BRASS)
      for (const cz of [z0 + 0.18, zc, z1 - 0.18]) {
        blk(34.96, Y + yy - 0.12, cz, 0.34, 0.09, 0.1, '#cdb58e')
        blk(35.04, Y + yy - 0.2, cz, 0.2, 0.08, 0.09, '#ab8e68')
      }
      if (t === 0)
        for (let z = z0 + 0.25; z < z1 - 0.1; z += 0.42) {
          // the upper shelf carries potted sprout toys instead (orchard())
          const j = Math.floor(z * 3)
          blk(34.85, Y + yy + 0.1, z, 0.3, 0.26 + 0.08 * randomAt(j), 0.3, j % 3 ? LEAF : DKGREEN)
          put('tri', 34.7, Y + yy + 0.24, z, 0.14, 0.12, 0.3, COPPER, 0, 0, 0)
        }
    }
  // Ravine Club panel: stepped sandstone layers (burnt orange) with recessed shadow fillets, a cobalt river falling down
  // the wall into the pack run, and pierced spires.
  for (let j = 0; j < 4; j++) {
    const z0 = 41.0 + randomAt(j + 3) * 0.5,
      z1 = 46.0 - randomAt(j + 9) * 0.5
    blk(34.86 - j * 0.01, Y + 2.25 + j * 0.33, (z0 + z1) / 2, 0.3, 0.36, z1 - z0, ['#c0561f', '#d9702a', '#e88a3c', '#c25a22'][j])
    blk(34.84 - j * 0.01, Y + 2.23 + j * 0.33, (z0 + z1) / 2, 0.31, 0.026, z1 - z0 + 0.02, '#7a3716')
  }
  sign('Ravine Club', 34.645, Y + 2.95, 43.5, 3.2, 0.5, '#7a3716', -Math.PI / 2, '#ffd9a0') // before the ledges, which used to cut the letters in half
  for (const rz of [41.96, 45.04]) put('post', 34.635, Y + 2.95, rz, 0.032, 0.022, 0.032, BRASS, 0, 0, Math.PI / 2)
  tube(
    [[34.63, Y + 3.5, 45.6], [34.63, Y + 3.1, 45.3], [34.63, Y + 2.65, 45.5], [34.63, Y + 2.24, 45.1], [34.6, Y + 2.12, 44.4]],
    0.045,
    '#2f7bff',
    false,
    true,
  ) // the river passes beside the name
  for (const z of [41.5, 42.4, 45.6]) put('spire', 34.7, Y + 3.78, z, 0.08, 0.34, 0.08, '#9a6a4a')
  // Ravine Club camp: orange canvas tent and a Canyon Daypack (#134 line) on a plinth, at the south end of the trail wall, beside the threshold.
  // Open the fly toward the aisle. Two canvas slopes frame a seed lantern inside.
  {
    const x = 33.15,
      z = 36.9,
      h = 1.6,
      r = 0.91
    box(x, Y + 0.035, z, 1.89, 0.07, 1.6, '#753729')
    put('tri', x, Y + 0.06, z - 0.77, 1.82, h - 0.06, 0.05, '#9a4626')
    for (const side of [-1, 1]) {
      box(x + (side * r) / 2, Y + h / 2, z, Math.hypot(r, h), 0.07, 1.6, side < 0 ? '#e5833a' : '#bf5426', 0, 0, -side * Math.atan2(h, r))
      beam([x, Y + h, z + 0.77], [x + side * r, Y + 0.035, z + 0.77], 0.03, '#ffe6a6')
      put('round', x + side * 0.32, Y + 0.19, z + 0.18, 0.19, 0.13, 0.44, '#587049')
      // Taut corner guy-ropes & wooden tent stakes
      for (const dz of [-0.72, 0.72]) {
        beam([x + side * r * 0.88, Y + 0.28, z + dz], [x + side * 1.08, Y + 0.02, z + dz], 0.008, '#e8cfa0')
        beam([x + side * 1.09, Y, z + dz], [x + side * 1.05, Y + 0.14, z + dz], 0.014, '#6e3d24')
      }
    }
    beam([x, Y + h, z - 0.78], [x, Y + h, z + 0.78], 0.035, '#592c28')
    for (const dz of [-0.79, 0.79]) put('seed', x, Y + h, z + dz, 0.045, 0.045, 0.045, BRASS)
    beam([x, Y + h, z + 0.38], [x, Y + 1.13, z + 0.38], 0.014, BRASS)
    put('stone', x, Y + 1.02, z + 0.38, 0.12, 0.18, 0.12, AMBER, 0, 0, 0, true)
  }
  // the pack is now the #134 Ravine Club daypack (the same builder the trail camp uses in the nook): canyon-orange body, rust lower pocket,
  // olive base and straps, strata ridges, a cobalt river that is also the zipper from a dark arch to the pull. Turned north-west (yaw -3PI/4) so the
  // tent beside it does not hide the river from the camp row or the atrium; its name plate is on the plinth's north face.
  // (It used to be a navy box pack with an orange flap that matched nothing in Products #134.)
  blk(34.75, Y, 37.0, 0.8, 0.45, 0.8, STONE[2])
  daypack(34.78, Y + 0.45, 37.0, 0.92, '#e8731f', '#9c3a20', '#6b6b2f', (-3 * Math.PI) / 4)
  sign('Canyon Daypack', 34.75, Y + 0.22, 37.42, 0.7, 0.16, '#2a1a3d', Math.PI, '#ffe9a8')

  // --- Focused lighting (§12 feature layer): a track of small brass downlights on the glazed lantern edge and wall,
  // each aimed at one piece of stone or stock. By day they read as brass cans; the Night button shows the cones and pools.
  // N18a: mount the wall-wash cans on a ceiling-hung brass rail above the undulating stone cap (max y 15.96) and Ravine Club spires (top 16.03).
  beam([34.98, Y + 4.24, 38.0], [34.98, Y + 4.24, 48.9], 0.03, BRASS)
  for (const z of [38.2, 41.2, 45.7, 48.7]) beam([34.98, 18.34, z], [34.98, Y + 4.24, z], 0.014, BRASS)
  for (let i = 0; i < 8; i++) {
    const z = 38.2 + i * 1.5
    beam([34.98, Y + 4.24, z], [34.98, Y + 4.1, z], 0.016, BRASS)
    can(34.98, Y + 4.1, z, 35.13, Y + 1.9, z, 26, 0.5)
    glow(35.14, Y + 2.4, z, 0.85, true)
  }
  for (const [x, z, tx, tz] of [[33.7, 40, 32.5, 40.4], [33.7, 44, 32.9, 44], [33.7, 47, 33.2, 49.6]])
    can(x, 18.05, z, tx, Y + 0.6, tz, 30, 0.8)
  // Brass track beams carrying the cans, hung cleanly from the lid2 soffit (y 18.30).
  beam([33.6, 18.2, 37.2], [33.6, 18.2, 47.3], 0.04, BRASS)
  for (const z of [37.6, 40.8, 44.0, 47.0]) beam([33.6, 18.34, z], [33.6, 18.2, z], 0.018, BRASS)
  for (const z of [40, 44, 47]) beam([33.6, 18.2, z], [33.7, 18.05, z], 0.02, BRASS)
  // --- Daylight (§12 base layer): two slanted shafts from the lantern, falling south-west to north-east like the sun.
  shaft('garden2', [28.3, 19.4, 39.5], [31.2, Y + 0.05, 42.2], 1.1, 1.5, '#fff0b8', 0.055)
  shaft('garden2', [30.8, 19.4, 43.5], [33.4, Y + 0.05, 46.1], 1.0, 1.4, '#fff0b8', 0.045)
  // --- Hero plant at the threshold: the giant yellow flower rising from the "Stem & Soil" stone with a soil cutaway.
  {
    const bx = 24.55,
      bz = 38.4
    put('stone', bx, Y + 0.55, bz, 2.5, 0.64, 1.5, STONE[0], 0, 0.3, 0)
    put('stone', bx + 0.9, Y + 0.3, bz + 0.8, 0.9, 0.6, 0.8, STONE[1], 0, 0.9, 0)
    put('stone', bx - 1.0, Y + 0.28, bz - 0.5, 0.8, 0.55, 0.7, STONE[2])
    sign('Stem & Soil', bx - 0.58, Y + 0.78, bz - 0.72, 2.0, 0.52, '#e6d8bb', -Math.PI / 4, '#2a1d18')
    box(bx - 0.56, Y + 0.36, bz - 0.73, 1.7, 0.34, 0.05, '#b4562a')
    box(bx - 0.56, Y + 0.36, bz - 0.77, 1.78, 0.4, 0.04, BRASS)
    for (let r = 0; r < 7; r++) {
      const a = -2.3 + r * 0.34
      tube(
        [
          [bx - 0.56 + cos(a) * 0.06, Y + 0.4, bz - 0.76],
          [bx - 0.56 + cos(a) * 0.3, Y + 0.3, bz - 0.78],
          [bx - 0.56 + cos(a) * 0.6, Y + 0.22, bz - 0.77 + sin(a) * 0.04],
        ],
        0.012,
        '#f2b36a',
        false,
        true,
      )
    }
    const stem = [
      [bx + 0.1, Y + 0.98, bz + 0.1],
      [bx + 0.3, Y + 2.0, bz + 0.0],
      [bx + 0.1, Y + 3.0, bz - 0.2],
      [bx - 0.3, Y + 3.7, bz - 0.5],
    ]
    tube(stem, 0.06, '#3a8b4a', false, true)
    // N18a: lift and tuck the threshold leaves above 2.25 m cart/guest headroom (min y 14.46 m) while keeping them anchored into the stem spline.
    for (const [ox, oy, oz, s, a] of [[0.25, 2.42, -0.07, 0.9, 0.25], [0.23, 2.56, -0.1, 1.1, 2.85]])
      tube(
        [
          [bx + ox, Y + oy, bz + oz],
          [bx + ox + cos(a) * 0.45, Y + oy + 0.18 * s, bz + oz + sin(a) * 0.45],
          [bx + ox + cos(a) * 0.82, Y + oy + 0.08 * s, bz + oz + sin(a) * 0.82 + 0.12],
        ],
        0.04,
        DKGREEN,
        false,
        true,
      )
    // blossom: a ring of petals facing south-west, black centre
    const c = [bx - 0.3, Y + 3.7, bz - 0.5],
      n = [-0.55, 0.2, -0.8]
    const ux = [-n[2], 0, n[0]],
      q = (a, r) => [c[0] + ux[0] * cos(a) * r, c[1] + sin(a) * r * 0.9, c[2] + ux[2] * cos(a) * r]
    for (let p = 0; p < 9; p++) {
      const a = (p * tau) / 9,
        pos = q(a, 0.52)
      put('round', ...pos, 0.58, 0.2, 0.26, p % 2 ? '#f7cf2a' : '#f2bf1a', orientation([pos[0] - c[0], pos[1] - c[1], pos[2] - c[2]], n))
    }
    put('round', ...c, 0.24, 0.24, 0.24, '#241a1a')
    put('seed', ...c, 0.12, 0.12, 0.12, '#ffb845', 0, 0, 0, true)
  }
  buildFieldKits()
  // --- Canopy (§5 layer 2): copper seed lanterns on cords from the skylight frame mullions (x 28.33, 30.67; y 19.79–20.10),
  // staggered in the open bays between the four arched boughs (z 37.6, 40.3, 43.0, 45.7) so zero cords float and no fruit/signs are obscured.
  {
    const m1 = 26 + 7 / 3,
      m2 = 26 + 14 / 3
    const lanterns = [
      [m1, 17.05, 38.85, 0.36],
      [m2, 17.4, 39.2, 0.34],
      [m1, 17.3, 41.55, 0.38],
      [m2, 16.85, 41.85, 0.35],
      [m1, 17.0, 44.2, 0.37],
      [m2, 17.35, 44.55, 0.36],
      [m1, 17.2, 46.85, 0.35],
    ]
    lanterns
      .filter((_, i) => i % 2 === 1)
      .forEach(([x, y, z, s], i) => {
        put('post', x, 19.78, z, 0.055, 0.04, 0.055, BRASS)
        beam([x, 19.86, z], [x, y + s, z], 0.012, '#5a4a2a')
        // Stepped brass finial + sculpted copper calyx collar + dual-tone luminous amber seed core.
        put('seed', x, y + s * 1.02, z, s * 0.14, s * 0.16, s * 0.14, BRASS)
        put('flute', x, y + s * 0.76, z, s * 0.63, s * 0.57, s * 0.63, '#8e4a28', 0, i)
        put('post', x, y + s * 0.52, z, s * 0.58, s * 0.09, s * 0.58, BRASS)
        // A glowing amber faceted lamp in a brass cage: reads as a lantern, distinct from the husked pods.
        put('stone', x, y - s * 0.24, z, s * 0.84, s * 1.3, s * 0.84, '#ffae2a', 0, i, 0, true)
        put('seed', x, y - s * 0.2, z, s * 0.58, s * 0.98, s * 0.58, '#fff08c', 0, 0, 0, true)
        put('post', x, y - s * 0.92, z, s * 0.36, s * 0.07, s * 0.36, BRASS)
        put('seed', x, y - s * 1.0, z, s * 0.1, s * 0.14, s * 0.1, BRASS)
        for (let k = 0; k < 4; k++) {
          const a = i + (k * tau) / 4 + 0.4
          beam(
            [x + cos(a) * s * 0.3, y + s * 0.5, z + sin(a) * s * 0.3],
            [x + cos(a) * s * 0.4, y - s * 0.88, z + sin(a) * s * 0.4],
            0.012,
            BRASS,
          )
        }
      })
  }
  // --- Terrace stage and display islands in the north bay (z 49–52): Drifting Terrace garden, Pod Guard, Rootlight.
  // Drifting Terrace (057): a stepped brick terrace under Glowcurl with a looped bonsai, downlit.
  for (const [w, d, h, y0, c] of [[2.7, 1.5, 0.35, 0, '#e8b07a'], [2.2, 1.15, 0.35, 0.35, '#d99a62'], [1.7, 0.8, 0.3, 0.7, '#e8b07a']])
    blk(28.15, Y + y0, 50.7, w, h, d, c)
  box(28.15, Y + 0.03, 50.7, 2.85, 0.07, 1.65, BRASS)
  put('flute', 28.15, Y + 1.15, 50.7, 0.34, 0.26, 0.34, '#a8552d')
  scrollPlant(28.15, Y + 1.25, 50.7, 0.9, LEAF2, LEAF, true, 0.8)
  for (const [dx, c] of [[-0.7, '#b02e4f'], [-0.4, '#f08a2c'], [-0.1, '#f3b22a']])
    put('round', 28.15 + dx, Y + 0.5, 50.18, 0.16, 0.2, 0.16, c)
  // Glowcurl (113): oversized carved wall ornament, standing alone on the north wall with one small hanging tag.
  {
    const x = 28.15,
      y = Y + 3.35,
      z = 51.68
    put('post', x, y, z, 1.05, 0.1, 1.05, '#6e4126', Math.PI / 2)
    put('post', x, y, z - 0.06, 0.95, 0.06, 0.95, '#4a2a1a', Math.PI / 2)
    for (let k = 0; k < 14; k++) {
      const a = (k * tau) / 14
      put('round', x + cos(a) * 0.78, y + sin(a) * 0.78, z - 0.12, 0.14, 0.12, 0.05, '#3fa6a3', 0, 0, a)
    }
    for (let k = 0; k < 12; k++) {
      const a = (k * tau) / 12 + 0.2
      put('round', x + cos(a) * 0.5, y + sin(a) * 0.5, z - 0.13, 0.09, 0.11, 0.05, '#9aa83a', 0, 0, a)
    }
    for (let k = 0; k < 10; k++) {
      const a = (k * tau) / 10
      put('spire', x + cos(a) * 0.17, y + sin(a) * 0.17, z - 0.14, 0.04, 0.22, 0.04, '#e0b040', 0, 0, a - Math.PI / 2)
    }
    put('seed', x, y, z - 0.14, 0.1, 0.1, 0.06, '#ffd56a', 0, 0, 0, true)
    box(x, y - 1.3, z - 0.07, 0.38, 0.26, 0.04, '#e9dbb5')
    beam([x, y - 0.98, z - 0.05], [x, y - 1.17, z - 0.06], 0.008, '#5a4a2a')
  }
  // Pod Guard (054): the armoured eye with a red crest and a spring arm tossing a seed, on seed duty before three clay pots.
  {
    const px = 32.95,
      pz = 50.5
    blk(px, Y, pz, 1.6, 0.5, 1.0, STONE[2])
    box(px, Y + 0.52, pz, 1.64, 0.05, 1.04, BRASS)
    put('round', px - 0.35, Y + 1.0, pz, 0.5, 0.45, 0.45, '#a86a2f')
    put('seed', px - 0.35, Y + 1.0, pz - 0.32, 0.26, 0.26, 0.1, '#f4c542')
    put('seed', px - 0.35, Y + 1.0, pz - 0.4, 0.12, 0.12, 0.06, '#241a1a')
    put('tri', px - 0.5, Y + 1.5, pz, 1.1, 0.9, 0.14, '#d0283c', 0, 0, -0.25)
    for (const [dx, h] of [[0.15, 0.3], [0.45, 0.3], [0.75, 0.3]])
      put('flute', px + dx, Y + 0.52 + h / 2, pz - 0.15, 0.14, h, 0.14, '#b5603a')
    tube([[px - 0.05, Y + 0.85, pz], [px + 0.15, Y + 1.0, pz - 0.1], [px + 0.3, Y + 1.15, pz - 0.2]], 0.03, BRASS, false, true)
    put('seed', px + 0.35, Y + 1.2, pz - 0.22, 0.09, 0.09, 0.09, '#a02d5a')
  }
  // Rootlight (056): a tall leaf-shaped glass case, soil line, glowing magenta flower above and amber roots below.
  {
    const rx = 34.55,
      rz = 50.5
    blk(rx, Y, rz, 1.1, 0.6, 0.8, STONE[1])
    box(rx, Y + 0.62, rz, 1.14, 0.05, 0.84, BRASS)
    put('post', rx, Y + 0.69, rz, 0.22, 0.12, 0.22, BRASS)
    put('round', rx, Y + 1.9, rz, 0.62, 1.2, 0.38, '#2f6c4f')
    put('round', rx, Y + 1.9, rz - 0.12, 0.5, 1.08, 0.3, '#101a1a')
    put('seed', rx, Y + 1.35, rz - 0.2, 0.34, 0.3, 0.1, '#4a3020')
    put('seed', rx, Y + 2.3, rz - 0.2, 0.32, 0.3, 0.08, '#e23c9a', 0, 0, 0, true)
    for (let k = 0; k < 5; k++) beam([rx, Y + 1.35, rz - 0.22], [rx + (k - 2) * 0.14, Y + 0.95, rz - 0.22], 0.012, AMBER, true)
  }
  // --- Middle layer (§5 layer 3): mossy boulders and leaf shrubs that edge the north bay and hold the walk's line.
  for (const [x, z, s] of [[26.6, 49.8, 0.7], [26.4, 47.8, 0.5], [30.2, 51.4, 0.5], [35.2, 51.2, 0.6]]) {
    put('stone', x, Y + s * 0.4, z, s * 1.3, s * 0.8, s, STONE[3])
    put('round', x, Y + s * 0.7, z, s * 1.1, s * 0.35, s * 0.9, MOSS[0])
  }
  // Ground cover (layer 4): layered olive-lime stepping pads running along the east aisle + batched floor contact shadows & sun dapples.
  {
    const shadows = [
      // Field-kit table (A4/I) soft belly AO + 6 leg contact shadows (4 corners + 2 mid-span)
      [30.75, 45.88, 0.64, 3.18],
      [30.36, 48.82, 0.17, 0.17],
      [31.14, 48.82, 0.17, 0.17],
      [30.36, 45.88, 0.16, 0.16],
      [31.14, 45.88, 0.16, 0.16],
      [30.36, 42.94, 0.17, 0.17],
      [31.14, 42.94, 0.17, 0.17],
      // Atrium furniture & display plinths
      [33.15, 36.9, 1.12, 0.96],
      [34.75, 37.0, 0.56, 0.56],
      [28.15, 50.7, 1.56, 0.95],
      [32.95, 50.5, 0.96, 0.66],
      [34.55, 50.5, 0.72, 0.56],
      // East shelf base contact AO run
      [34.48, 39.5, 0.28, 1.2],
      [34.48, 41.5, 0.28, 1.2],
      [34.48, 43.5, 0.28, 1.2],
      [34.48, 45.5, 0.28, 1.2],
      [34.48, 47.5, 0.28, 1.2],
    ]
    for (let k = 0; k < 16; k++) {
      const mx = 33.75 + randomAt(k) * 0.5,
        mz = 38.2 + k * 0.7,
        rx = 0.22 + 0.12 * randomAt(k + 2),
        rz = 0.19 + 0.06 * randomAt(k + 5)
      put('post', mx, Y + 0.018, mz, rx, 0.024, rz, '#506f27')
      put('post', mx, Y + 0.036, mz, rx * 0.88, 0.02, rz * 0.88, MOSS[k % 3])
      put('post', mx, Y + 0.048, mz, rx * 0.68, 0.008, rz * 0.68, '#b3d650')
      shadows.push([mx, mz, rx * 1.28, rz * 1.28])
    }
    addContactShadows(shadows)
    // Soft diagonal skylight sun-dapple bars across the green atrium aisle (echoing 06.png).
    addSunDapples([
      [31.55, 33.55, 41.0, 0.56, 0.52],
      [31.45, 33.6, 42.5, 0.62, 0.54],
      [31.5, 33.65, 44.1, 0.6, 0.56],
      [31.45, 33.6, 45.7, 0.64, 0.55],
      [31.55, 33.55, 47.3, 0.66, 0.54],
      [31.5, 33.45, 48.9, 0.68, 0.52],
      [28.95, 29.95, 43.0, 0.52, 0.38],
      [28.9, 29.95, 45.4, 0.56, 0.4],
      [28.95, 29.95, 47.6, 0.54, 0.38],
    ])
  }
  // Brass floor inlay (§12 path layer, §2 reveal): a thin curved line leads from the threshold, round the island, to the north bay.
  tube(
    [
      [26.1, Y + 0.03, 40.8],
      [27.5, Y + 0.03, 42.2],
      [29.0, Y + 0.03, 41.6],
      [30.6, Y + 0.03, 40.7],
      [32.4, Y + 0.03, 41.8],
      [33.0, Y + 0.03, 44.8],
      [32.7, Y + 0.03, 48.2],
      [31.6, Y + 0.03, 49.7],
    ],
    0.025,
    BRASS,
    false,
    true,
  )
  // Brass-green hanging planter loops (canopy) tied to the lantern edge, plus the right-hand arrangement's potted looped plants on the wall ledges.
  scrollPlant(34.85, Y + 3.05, 39.9, 0.5, LEAF2, LEAF, true, 2.4)
  scrollPlant(34.85, Y + 3.05, 47.8, 0.5, LEAF2, LEAF, true, 0.6)
  // Air layer (§5 layer 7): pollen-like motes drifting in the shafts.
  for (let k = 0; k < 26; k++)
    put(
      'seed',
      26.5 + randomAt(k + 50) * 8,
      Y + 1.2 + randomAt(k + 80) * 5.2,
      37.5 + randomAt(k + 30) * 13,
      0.035,
      0.035,
      0.035,
      '#fff2b8',
      0,
      0,
      0,
      true,
    )
}
