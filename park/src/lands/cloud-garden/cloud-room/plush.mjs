// The Cloud Room's displays: the Prismmilk Pellune hero plush (studio sheet #105), moon cases, Baby Muscles (product #296),
// Nibbin soft bowls (#312 and #314, not a toy) and the Fuzzy Theory plush (#303).
import {
  FY,
  blob,
  PERI,
  PERI2,
  along,
  PI,
  GOLD,
  AMBER,
  WHITE,
  loop,
  put,
  BUTTER,
  y0,
  PLUM,
  INK,
  PEACH,
  CARD,
  BG,
  BG2,
  IRIS,
  add,
  pool,
  glow,
  NP,
  NG,
  NS,
  NY,
  NC,
} from './kit.mjs'
import {cos, sin, ctx, V} from '../../../core/scene-context.mjs'
import {mixPoints} from '../../../core/points.mjs'
import * as T from 'three'
import bmLetters from '../../../../assets/logos/babymuscles-lettering.jpg?inline'
import {requestRedraw} from '../../../core/redraw.mjs'
import {tau} from '../../../core/math.mjs'

// Pellune: tall fuzzy periwinkle egg, three stacked amber eyes, hoop ears with dangling jade beads, a lighter belly, a long reaching arm
// and little toed feet. Seated on the throne, facing south (the door). Studio 105 (creature only).
export function pellune(px, ty, pz, fabric) {
  const base = ty - FY
  const bodyY = ty + 0.62
  blob(px, bodyY, pz, 0.55, 0.62, 0.48, PERI) // body and head in one egg
  blob(px, ty + 0.433, pz - 0.333, 0.345, 0.298, 0.179, PERI2) // belly patch
  // Expressive plush stitchwork: blanket-stitched belly rim, subtle starry tummy badge, and hip cross-stitches.
  if (fabric) {
    const {cord, hem, xstitch, star, bead} = fabric
    const bellyRim = along(18, t => {
      const a = t * tau,
        ca = cos(a),
        sa = sin(a)
      const dz = 0.184 * Math.sqrt(Math.max(0.04, 1 - 0.81 * ca * ca - 0.79 * sa * sa))
      return [px + 0.31 * ca, base + 0.433 + 0.265 * sa, pz - 0.333 - dz]
    })
    hem(bellyRim, [0, 0.012, -0.008], '#ffe7a8')
    star([px, base + 0.395, pz - 0.516], 0.068, 0.018, '#ffe396', 0, 5)
    // Plush embroidered cross-stitches along lower right & left hip curves (matching 05.png).
    for (const s of [-1, 1]) {
      xstitch(
        along(4, t => [px + s * (0.3 + 0.05 * sin(t * PI)), base + 0.26 + t * 0.28, pz - 0.435 + 0.05 * t]),
        [0.024, 0, 0.008],
        '#ffe299',
        0.009,
      )
    }
    // Stitched satin paw-pad dot on Pellune's reaching right paw.
    bead([px + 0.62, base + 0.25, pz - 0.92], 0.038, 0.032, 0.018, '#ffd8e4', 6)
    // Ear-hoop golden bead collars & stitched stalk cuffs.
    for (const s of [-1, 1]) {
      const cxr = px + s * 0.52,
        cyr = base + 1.27,
        R = 0.27
      bead([cxr, cyr + R - 0.03, pz], 0.028, 0.028, 0.028, GOLD, 6)
      bead([cxr, cyr + R - 0.19, pz], 0.032, 0.024, 0.032, GOLD, 6)
      cord(
        along(8, t => [px + s * 0.36 + 0.05 * cos(t * tau), base + 1.03 + 0.055 * sin(t * tau), pz + 0.05 * sin(t * tau)]),
        0.012,
        '#ffe4a0',
        4,
      )
    }
  }
  // Face: three stacked eyes (one over two), warm amber sheen, twin catchlights, cheek blush and a small smile.
  for (const [ex, ey] of [[0, 1.0], [-0.17, 0.84], [0.17, 0.84]]) {
    blob(px + ex, ty + ey, pz - 0.4, 0.111, 0.111, 0.06, '#512c72') // lilac socket
    blob(px + ex, ty + ey, pz - 0.44, 0.095, 0.095, 0.06, AMBER)
    blob(px + ex, ty + ey - 0.022, pz - 0.455, 0.072, 0.052, 0.042, '#ffd868') // warm golden lower-iris glow
    blob(px + ex, ty + ey, pz - 0.47, 0.058, 0.06, 0.046, '#1d1229')
    blob(px + ex + 0.02, ty + ey + 0.025, pz - 0.514, 0.019, 0.019, 0.01, WHITE, true)
    blob(px + ex - 0.022, ty + ey - 0.018, pz - 0.512, 0.01, 0.01, 0.008, '#fff4cc', true) // secondary soft catchlight
  }
  blob(px - 0.27, ty + 0.722, pz - 0.407, 0.062, 0.055, 0.036, '#ff8999')
  blob(px + 0.27, ty + 0.722, pz - 0.407, 0.062, 0.055, 0.036, '#ff8999')
  loop([[px - 0.1, ty + 0.62, pz - 0.43], [px, ty + 0.58, pz - 0.46], [px + 0.1, ty + 0.62, pz - 0.43]], 0.012, '#3a2040')
  // Hoop ears: a curved stalk rises from each side of the head into an open ring, with a jade bead on a thread.
  for (const s of [-1, 1]) {
    for (const t of [-0.1, 0.07]) {
      const x = px + s * 0.317,
        z = pz - 0.416
      for (const d of [-1, 1]) put('box', x, ty + 0.447 + t, z, 0.01, 0.067, 0.016, BUTTER, 0, 0, 0.49 * d)
    }
    const cxr = px + s * 0.52,
      cyr = ty + 1.27,
      R = 0.27
    const stalk = [[px + s * 0.3, ty + 1.0, pz], [px + s * 0.42, ty + 1.07, pz], [px + s * 0.5, ty + 1.13, pz]]
    loop(stalk, 0.058, PERI)
    const ring = []
    for (let i = 0; i <= 22; i++) {
      const a = -PI / 2 + s * -0.05 + (i / 22) * tau * 0.97 * -s
      ring.push([cxr + cos(a) * R, cyr + sin(a) * R, pz])
    }
    loop(ring, 0.062, PERI)
    ctx.beam([cxr, cyr + R - 0.02, pz], [cxr, cyr + R - 0.2, pz], 0.011, GOLD)
    blob(cxr, cyr + R - 0.27, pz, 0.078, 0.078, 0.078, '#2fdaa6', false, 'round')
  }
  // Arms: the left rests on the knee, the right reaches forward and down toward the pit.
  blob(px - 0.55, ty + 0.5, pz - 0.1, 0.13, 0.3, 0.14, PERI)
  loop([[px + 0.5, ty + 0.72, pz - 0.1], [px + 0.7, ty + 0.55, pz - 0.42], [px + 0.62, ty + 0.28, pz - 0.8]], 0.09, PERI)
  blob(px + 0.62, ty + 0.26, pz - 0.83, 0.1, 0.08, 0.1, PERI2)
  // Legs seated cleanly on the throne cushion and front lip, with three toes and soft pad beads on each foot.
  for (const s of [-1, 1]) {
    blob(px + s * 0.28, ty + 0.08, pz - 0.48, 0.17, 0.13, 0.32, PERI)
    for (const t of [-1, 0, 1]) blob(px + s * 0.28 + t * 0.07, ty + 0.045, pz - 0.78, 0.05, 0.045, 0.055, PERI2)
    blob(px + s * 0.28, ty + 0.03, pz - 0.77, 0.09, 0.028, 0.025, '#f3c0dc')
  }
  // A soft tail curl behind her for the silhouette from the east.
  blob(px, ty + 0.2, pz + 0.52, 0.2, 0.2, 0.18, PERI)
}

// The east partition is only eight metres long. Keep the cases on its face,
// behind the footprint of A3/E. Their light is sewn into the vertex colours.
export function moonCases(fabric) {
  const {pin, sew, panel, cord, hem, bead, orb, star} = fabric
  const X = -26.11
  const E = (z, y, d = 0) => [X - d, y, z]
  function strip(z, y, d, w, h, depth, c, lit = false) {
    put('box', X - d, y0(y), z, depth, h, w, c, 0, 0, 0, lit)
  }
  // A low relief diamond quilt. The nodes are pulled in towards the wall.
  for (let i = 0; i < 16; i++)
    for (let j = 0; j < 9; j++) {
      const z = 21 + i * 0.5,
        y = j * 0.5
      const edge = [[0, 0], [0.5, 0], [0.5, 0.5], [0, 0.5]].map(([u, v]) => pin(E(z + u, y + v), PLUM, 0.56 + 0.09 * cos((u + z) * 8)))
      sew(edge, Array(4).fill(pin(E(z + 0.25, y + 0.25, 0.035), '#99547f', 0.67 + 0.2 * sin(i * j + 1))))
    }
  strip(25, 0.081, 0.067, 8, 0.15, 0.116, '#7a345c')
  strip(25, 3.59, 0.049, 8, 0.035, 0.043, GOLD, true)
  function arch(z, r, h) {
    const curve = (t, d = 0) => E(z + r * cos(t * PI), h + r * 0.78 * sin(t * PI), d)
    const outline = d => [E(z + r, 0.092, d), ...along(20, t => curve(t, d)), E(z - r, 0.092, d)]
    const edge = outline(0.049).map(p => pin(p, '#3a1838'))
    sew(edge, Array(edge.length).fill(pin(E(z, h * 0.68, 0.051), '#692744')))
    cord(outline(0.133), 0.127, '#93446d', 8)
    cord(outline(0.254), 0.016, '#b25c75')
    const path = outline(0.273)
    for (let i = 1; i < path.length; i++)
      hem(
        along(i === 1 || i === path.length - 1 ? 19 : 3, t => mixPoints(path[i - 1], path[i], t)),
        [0.005, 0.014, 0.008],
      )
    for (const j of [-1, 1]) bead(E(z + j * r, h, 0.265), 0.054, 0.087, 0.087, GOLD)
    for (const t of [0.25, 0.5, 0.75]) bead(curve(t, 0.26), 0.036, 0.048, 0.048, GOLD, 6)
    // Enamel cloud cameo at the crown of each deep bay, flanked by twin twinkling gold stars.
    const my = h + r * 0.41,
      scale = Math.min(0.34, r * 0.225)
    for (const [d, k, c] of [[0.085, 1.08, GOLD], [0.102, 0.95, '#351435']]) {
      put('post', X - d, y0(my), z, scale * k, 0.023, scale * k, c, 0, 0, PI / 2)
    }
    for (const j of [-1, 0, 1])
      bead(E(z + j * scale * 0.34, my + scale * (j ? -0.062 : 0.122), 0.132), 0.039, scale * (j ? 0.29 : 0.37), scale * 0.334, GOLD)
    strip(z, my - scale * 0.225, 0.13, scale * 0.865, scale * 0.216, 0.05, GOLD)
    for (const s of [-1, 1]) star(E(z + s * scale * 1.55, my - 0.04, 0.135), 0.062, 0.02, GOLD, PI / 2, 5)
  }
  // Lower woven nests hold individually styled smiling & sleeping jelly plushies.
  // Upper shadowboxes house five distinct miniature character plushies.
  const coats = ['#9e86e6', '#97d7b9', '#f494b6', '#8eb6ee', '#f8a484']
  const inks = ['#6c4ea8', '#308d87', '#ca507e', '#5a54a8', '#c45d62']
  // Ten original alien plushies: every slot gets its own anatomy (jelly dome, stalk eyes, spiral horns, frill, cyclops, mohawk pear,
  // wing-ears, three lobes, ring with a floating eye, twin heads). Faces look west into the room; u is along the wall, v up, d out.
  const ALC = ['#a78df0', '#7fd8bd', '#f58db0', '#ffcf4a', '#86d6a0', '#ff9a52', '#8fb4f5', '#f26f8f', '#c8e84f', '#d9a6f0']
  const ALA = ['#e5dcff', '#2fb48a', '#c8325f', '#ff8a2a', '#7a3fb0', '#2fb8a8', '#f58db0', '#ffd35a', '#5a8a1a', '#7a58c8']
  function alien(pt, k, cy) {
    const c = ALC[k],
      a = ALA[k]
    const B = (u, v, d, ru, rv, rd, col, n = 8) => bead(pt(u, v, d), rd, rv, ru, col, n)
    const O = (u, v, d, ru, rv, rd, col, top, n = 10) => orb(pt(u, v, d), rd, rv, ru, col, top, n)
    const eye = (u, v, s = 0.04, d = 0.31, iris = GOLD) => {
      B(u, v, d, s, s * 1.12, 0.02, iris, 6)
      B(u, v, d + 0.016, s * 0.62, s * 0.72, 0.014, '#221634', 6)
      B(u + s * 0.22, v + s * 0.3, d + 0.03, s * 0.22, s * 0.22, 0.006, WHITE, 5)
    }
    const blush = (u, v) => B(u, v, 0.3, 0.03, 0.02, 0.014, '#ff7f98', 5)
    const smile = (u, v, w = 0.05, d = 0.33) =>
      cord(
        along(6, t => pt(u + w * (t - 0.5) * 2, v - 0.022 * sin(PI * t), d)),
        0.009,
        INK,
        4,
      )
    switch (k) {
      case 0: {
        // jelly dome with five trailing tendrils
        O(0, cy + 0.04, 0.21, 0.2, 0.15, 0.11, '#cbb9ff', '#f1ecff')
        for (let j = -2; j <= 2; j++) {
          cord(
            along(6, t => pt(j * 0.075 + 0.025 * sin(t * 6 + j), cy - 0.02 - 0.2 * t, 0.28 - 0.03 * t)),
            0.013,
            c,
            4,
          )
          B(j * 0.075, cy - 0.2, 0.27, 0.02, 0.02, 0.02, a, 5)
        }
        eye(-0.065, cy + 0.05, 0.036)
        eye(0.065, cy + 0.05, 0.036)
        B(0, cy + 0.14, 0.28, 0.02, 0.02, 0.012, GOLD, 5)
        smile(0, cy - 0.01, 0.03)
        blush(-0.12, cy)
        blush(0.12, cy)
        break
      }
      case 1: {
        // teal blob on three eyestalks
        O(0, cy, 0.21, 0.18, 0.15, 0.11, c, '#d5f6e8')
        for (const [u, h, r, du] of [[-0.1, 0.27, 0.036, -0.05], [0, 0.33, 0.044, 0], [0.1, 0.24, 0.032, 0.05]]) {
          cord(
            along(5, t => pt(u + du * t, cy + 0.1 + h * t * 0.7, 0.2 + 0.06 * t)),
            0.014,
            a,
            4,
          )
          B(u + du, cy + 0.1 + h * 0.7, 0.26, r, r * 1.1, 0.04, '#fff4dc', 7)
          B(u + du, cy + 0.1 + h * 0.7, 0.298, r * 0.55, r * 0.6, 0.012, '#221634', 5)
        }
        smile(0, cy - 0.04, 0.06)
        B(-0.09, cy - 0.15, 0.25, 0.05, 0.03, 0.06, a, 5)
        B(0.09, cy - 0.15, 0.25, 0.05, 0.03, 0.06, a, 5)
        break
      }
      case 2: {
        // blush alien with curled spiral horns and happy closed eyes
        O(0, cy, 0.21, 0.18, 0.17, 0.11, c, '#ffd8e6')
        for (const s of [-1, 1]) {
          cord(
            along(12, t => pt(s * (0.07 + 0.1 * sin(t * PI * 1.15)), cy + 0.12 + 0.2 * t, 0.2 + 0.05 * t)),
            0.022,
            '#f6dc7a',
            5,
          )
          B(s * 0.07, cy + 0.32, 0.23, 0.025, 0.025, 0.025, '#2fdaa6', 5)
          cord(
            along(5, t => pt(s * 0.085 + 0.048 * (t - 0.5), cy + 0.05 + 0.024 * sin(PI * t), 0.322)),
            0.012,
            INK,
            4,
          )
          blush(s * 0.13, cy - 0.03)
        }
        B(0, cy - 0.06, 0.3, 0.014, 0.016, 0.02, '#ff6f8c', 5)
        cord(
          along(5, t => pt(0.05 * (t - 0.5), cy - 0.1 - 0.012 * sin(PI * t), 0.33)),
          0.009,
          INK,
          4,
        )
        break
      }
      case 3: {
        // yellow frilled with scalloped skirt and fan crest
        O(0, cy, 0.21, 0.16, 0.16, 0.1, c, '#fff0a8')
        for (let j = 0; j < 9; j++) {
          const u = -0.18 + j * 0.045
          B(u, cy - 0.13, 0.24, 0.04, 0.03, 0.06, j % 2 ? '#ff9c3a' : '#ff7a52', 6)
        }
        for (let j = -2; j <= 2; j++)
          B(
            j * 0.05,
            cy + 0.19 + 0.02 * (2 - Math.abs(j)),
            0.2,
            0.026,
            0.07 + 0.02 * (2 - Math.abs(j)),
            0.03,
            j % 2 ? '#ff9c3a' : '#ff6f7a',
            6,
          )
        eye(-0.06, cy + 0.04, 0.034)
        eye(0.06, cy + 0.04, 0.034)
        B(0, cy - 0.04, 0.3, 0.04, 0.028, 0.02, '#8e2a3a', 6)
        B(0, cy - 0.03, 0.31, 0.024, 0.012, 0.016, '#ff8aa0', 5)
        blush(-0.11, cy - 0.03)
        blush(0.11, cy - 0.03)
        break
      }
      case 4: {
        // mint cyclops with a star antenna and tiny arms
        O(0, cy, 0.21, 0.17, 0.16, 0.11, c, '#e1fbe9')
        B(0, cy + 0.04, 0.3, 0.075, 0.085, 0.025, '#fff8ea', 8)
        B(0, cy + 0.04, 0.322, 0.048, 0.054, 0.014, '#6f48c8', 7)
        B(0, cy + 0.04, 0.334, 0.026, 0.03, 0.01, '#221634', 6)
        B(0.014, cy + 0.06, 0.342, 0.01, 0.01, 0.006, WHITE, 5)
        cord(
          along(6, t => pt(0.03 * sin(t * 3), cy + 0.14 + 0.16 * t, 0.2)),
          0.011,
          a,
          4,
        )
        star(pt(0.03 * sin(3), cy + 0.33, 0.2), 0.04, 0.012, GOLD, PI / 2, 5)
        for (const s of [-1, 1]) {
          B(s * 0.19, cy - 0.01, 0.24, 0.05, 0.032, 0.04, c, 6)
          B(s * 0.23, cy + 0.03, 0.24, 0.03, 0.03, 0.03, '#ffd1bf', 5)
          B(s * 0.09, cy - 0.17, 0.27, 0.05, 0.025, 0.06, a, 5)
        }
        smile(0, cy - 0.07, 0.045)
        break
      }
      case 5: {
        // orange pear with a teal mohawk and three mismatched eyes
        O(0, cy - 0.04, 0.21, 0.19, 0.12, 0.11, c, '#ffd2a2')
        O(0, cy + 0.1, 0.21, 0.12, 0.1, 0.09, c, '#ffd8b0')
        for (let j = -2; j <= 2; j++) {
          const h = 0.09 + 0.04 * (2 - Math.abs(j))
          panel(
            [
              pt(j * 0.036 - 0.02, cy + 0.18, 0.2),
              pt(j * 0.036 + 0.02, cy + 0.18, 0.2),
              pt(j * 0.036 + 0.01, cy + 0.18 + h, 0.2),
              pt(j * 0.036 - 0.01, cy + 0.18 + h, 0.2),
            ],
            j % 2 ? '#2fb8a8' : '#1f8ea0',
            0.7,
            1.1,
          )
        }
        eye(0, cy + 0.14, 0.03)
        eye(-0.08, cy + 0.07, 0.044)
        eye(0.085, cy + 0.08, 0.024)
        cord(
          [
            pt(-0.08, cy - 0.01, 0.33),
            pt(-0.045, cy - 0.04, 0.335),
            pt(-0.015, cy - 0.01, 0.335),
            pt(0.015, cy - 0.04, 0.335),
            pt(0.045, cy - 0.01, 0.335),
            pt(0.08, cy - 0.04, 0.33),
          ],
          0.009,
          '#6a2e2a',
          4,
        )
        break
      }
      case 6: {
        // periwinkle with big round wing-ears and fan antennae
        O(0, cy, 0.21, 0.14, 0.16, 0.1, c, '#e0ebff')
        for (const s of [-1, 1]) {
          B(s * 0.19, cy + 0.06, 0.18, 0.09, 0.12, 0.02, '#a2bff8', 9)
          B(s * 0.19, cy + 0.06, 0.2, 0.055, 0.08, 0.014, '#f9b4cf', 8)
          for (const f of [-1, 0, 1])
            cord(
              along(4, t => pt(s * (0.05 + 0.04 * f * t), cy + 0.15 + 0.16 * t + 0.01 * f, 0.22)),
              0.008,
              a,
              4,
            )
          B(s * 0.09, cy + 0.3, 0.22, 0.02, 0.02, 0.02, GOLD, 5)
          eye(s * 0.055, cy + 0.05, 0.032)
          blush(s * 0.1, cy - 0.04)
        }
        B(0, cy - 0.01, 0.31, 0.014, 0.01, 0.018, a, 5)
        smile(0, cy - 0.07, 0.03)
        break
      }
      case 7: {
        // rose three-lobed body with a leaf sprout and a wink
        O(0, cy + 0.07, 0.21, 0.13, 0.12, 0.1, c, '#ffc2d0')
        O(-0.1, cy - 0.07, 0.22, 0.1, 0.1, 0.09, '#ff8aa6', '#ffd0dc', 8)
        O(0.1, cy - 0.07, 0.22, 0.1, 0.1, 0.09, '#ffa0b6', '#ffd8e0', 8)
        cord(
          along(4, t => pt(0.02 * sin(t * 3), cy + 0.17 + 0.1 * t, 0.2)),
          0.014,
          '#8fa844',
          4,
        )
        for (const s of [-1, 1]) B(s * 0.07, cy + 0.29, 0.2, 0.065, 0.03, 0.04, '#a8e060', 6)
        eye(-0.04, cy + 0.1, 0.034)
        cord(
          along(5, t => pt(0.05 + 0.05 * (t - 0.5), cy + 0.1 + 0.018 * sin(PI * t), 0.325)),
          0.012,
          INK,
          4,
        )
        smile(0, cy + 0.03, 0.035)
        blush(-0.1, cy + 0.04)
        blush(0.1, cy + 0.04)
        break
      }
      case 8: {
        // lime ring body, an eye floating in the hole on thin spokes
        cord(
          along(14, t => pt(0.15 * cos(t * tau), cy + 0.01 + 0.15 * sin(t * tau), 0.24)),
          0.055,
          c,
          6,
        )
        cord(
          along(14, t => pt(0.15 * cos(t * tau), cy + 0.01 + 0.15 * sin(t * tau), 0.28)),
          0.012,
          a,
          4,
        )
        for (const j of [0, 1, 2, 3])
          cord([pt(0.15 * cos((j * PI) / 2), cy + 0.01 + 0.15 * sin((j * PI) / 2), 0.24), pt(0, cy + 0.01, 0.26)], 0.007, a, 4)
        B(0, cy + 0.01, 0.26, 0.065, 0.07, 0.04, '#fff8ea', 8)
        B(0, cy + 0.01, 0.295, 0.04, 0.045, 0.014, '#d94c8a', 7)
        B(0, cy + 0.01, 0.307, 0.02, 0.024, 0.008, '#221634', 6)
        for (const j of [-1, 0, 1]) B(j * 0.07, cy + 0.2 + 0.015 * (1 - j * j), 0.24, 0.02, 0.045 + 0.02 * (1 - j * j), 0.03, '#f08a3a', 5)
        break
      }
      default: {
        // lavender twin-head
        O(0, cy - 0.06, 0.21, 0.19, 0.1, 0.1, c, '#f0dcff')
        for (const [s, r] of [[-1, 0.1], [1, 0.085]]) {
          O(s * 0.09, cy + 0.08, 0.22, r, r * 1.05, 0.09, s < 0 ? '#d9a6f0' : '#e8b6f4', '#f8e8ff', 8)
          eye(s * 0.09, cy + 0.09, s < 0 ? 0.04 : 0.03, 0.31, s < 0 ? GOLD : '#7ae0c8')
          B(s * 0.09, cy + 0.02, 0.31, 0.016, 0.012, 0.014, '#ff7f98', 5)
        }
        cord(
          along(5, t => pt(0.2, cy + 0.1 + 0.12 * t, 0.2)),
          0.011,
          a,
          4,
        )
        B(0.2, cy + 0.22, 0.2, 0.026, 0.026, 0.026, '#ffb27a', 5)
        star(pt(0, cy + 0.2, 0.22), 0.045, 0.014, GOLD, PI / 2, 5)
        B(-0.13, cy - 0.12, 0.25, 0.035, 0.025, 0.05, a, 5)
        B(0.13, cy - 0.12, 0.25, 0.035, 0.025, 0.05, a, 5)
        break
      }
    }
  }
  function sample(z, y, i, boxed) {
    const c = coats[i],
      ink = inks[i]
    const pt = (u, v, d) => E(z + u, y + v, d)
    if (boxed) {
      const profile = [[-0.38, 0], [0.38, 0], [0.27, 0.63], [-0.27, 0.63]]
      panel(
        profile.map(([u, v]) => pt(u, v, 0.092)),
        '#4b1d39',
      )
      for (const s of [-1, 1]) {
        panel([pt(s * 0.38, 0, 0.092), pt(s * 0.38, 0, 0.325), pt(s * 0.28, 0.63, 0.325), pt(s * 0.28, 0.63, 0.092)], ink)
        cord([pt(s * 0.38, 0, 0.327), pt(s * 0.28, 0.63, 0.327)], 0.014, GOLD)
      }
      cord([pt(-0.28, 0.63, 0.327), pt(0.28, 0.63, 0.327)], 0.015, PEACH)
      strip(z, y + 0.068, 0.311, 0.76, 0.136, 0.068, ink)
      for (let j = -2; j <= 2; j++) {
        const size = j ? 0.042 : 0.072
        put('box', X - 0.35, y0(y + 0.064), z + j * 0.115, 0.011, size, size, GOLD, PI / 4)
      }
      alien(pt, i, 0.27)
    } else {
      const jCols = ['#97d7b9', '#ffbe48', '#f28fb4', '#ab93ed', '#f68f73']
      const jInks = ['#c49464', '#8e68b4', '#9c68a4', '#6f559e', '#b46874']
      const jc = jCols[i],
        jink = jInks[i]
      // Woven cross-hatched plush nest basket.
      bead(pt(0, 0.132, 0.201), 0.144, 0.178, 0.368, jink, 12)
      for (let k = -2; k <= 2; k++) {
        cord(
          along(6, t => pt(k * 0.115 + 0.06 * (t - 0.5), 0.04 + 0.17 * t, 0.345 - 0.018 * k * k)),
          0.009,
          '#e8be8c',
          4,
        )
      }
      bead(pt(0, 0.239, 0.21), 0.146, 0.065, 0.355, jc, 12)
      alien(pt, i + 5, 0.34)
    }
  }
  for (const [z, r, h, count] of [[24.28, 1.69, 2.36, 3], [27.42, 1.38, 2.16, 2]]) {
    arch(z, r, h)
    for (const y of [0.69, 1.452, 2.245]) {
      strip(z, y - 0.046, 0.191, r * 2 - 0.16, 0.09, 0.34, '#8c4170')
      strip(z, y - 0.025, 0.364, r * 2 - 0.21, 0.015, 0.013, '#dc905c')
      for (let i = 0; i < count; i++) {
        const zz = z + 0.94 * (i - (count - 1) * 0.5)
        strip(zz, y - 0.084, 0.315, 0.56, 0.03, 0.121, '#ffbf43', true)
        strip(zz, y - 0.099, 0.347, 0.468, 0.018, 0.034, '#fff4a1', true)
        if (y > 0.7) {
          const yb = y - 0.707
          panel(
            [E(zz - 0.445, yb, 0.065), E(zz + 0.445, yb, 0.065), E(zz + 0.445, y - 0.095, 0.065), E(zz - 0.445, y - 0.095, 0.065)],
            '#963f39',
            0.1,
            0.92,
          )
        }
        if (y < 2) sample(zz, y, i + (count === 2 ? 3 : 0), y > 0.7)
      }
    }
  }
  // Dress the existing low plinth's boxes + add a grounded third coral steamer trunk below the 1.30 m stock row (leaving medallion & stock exposed).
  function trunkTrim(z, y, w, h, d, lidCol) {
    strip(z, y + h * 0.37, d, w, 0.045, 0.04, lidCol)
    strip(z, y, d + 0.014, w * 0.55, h * 0.51, 0.032, '#ffd09a')
    strip(z, y + h * 0.268, d + 0.022, w * 0.17, h * 0.13, 0.042, '#8d4737')
    strip(z, y + h * 0.267, d + 0.042, w * 0.128, h * 0.078, 0.026, GOLD)
    for (const i of [-1, 0, 1]) bead(E(z + i * 0.06 * w, y + (i ? -0.025 : 0.024) * h, d + 0.04), 0.014, h * 0.078, w * 0.068, '#a95648', 6)
    for (const j of [-1, 1]) {
      hem(
        along(8, t => E(z + j * 0.452 * w, y + h * (t - 0.5) * 0.89, d + 0.006)),
        [0, 0, 0.007],
      )
      for (const v of [-1, 1]) bead(E(z + j * 0.46 * w, y + v * 0.43 * h, d + 0.018), 0.02, 0.034, 0.034, GOLD, 5)
    }
    hem(
      along(8, t => E(z + (t - 0.5) * 0.88 * w, y - h * 0.42, d + 0.006)),
      [0, 0.008, 0],
    )
  }
  for (const [z, y, w, h, lid] of [[21.1, 0.63, 0.565, 0.522, '#fe9e69'], [20.969, 1.165, 0.319, 0.308, '#7fd4d4']]) {
    trunkTrim(z, y, w, h, 1.11, lid)
  }
  // Companion coral steamer-trunk chest seated flush on the A3/E plinth north half (y 0.37..0.81, clear below 1.30 m portraits, x >= -27.18).
  put('box', -26.92, y0(0.59), 21.96, 0.48, 0.44, 0.72, '#e36f7d')
  put('box', -26.92, y0(0.82), 21.96, 0.5, 0.05, 0.74, '#f7968a')
  trunkTrim(21.96, 0.59, 0.72, 0.44, 1.06, '#fe9e69')
}

// ---- Products 296: Baby Muscles --------------------------------------------------------------------------------------------
// Authored in a card frame: u to the right, v up, w out toward the guest. The card faces east and hangs on the west felt panel.
function babyMuscles(cx, cy, cz, s) {
  const X = (u, v, w) => [cx + w * s, cy + v * s, cz + u * s]
  const B = (kind, u, v, w, a, b, c, col, lit = false) => put(kind, ...X(u, v, w), a * s, b * s, c * s, col, 0, 0, 0, lit)
  const E = (u, v, w, a, b, c, col, lit = false) => blob(...X(u, v, w), a * s, b * s, c * s, col, lit)
  B('box', 0, 0, 0, 0.04, 1.34, 1.0, CARD) // the hanging card
  B('box', -0.37, 0.64, 0, 0.045, 0.14, 0.26, CARD) // the card steps up at the top-left shoulder
  B('box', 0.0, 0, 0.02, 0.012, 1.2, 0.9, '#f6efdb')
  // Arm: fist, forearm, bicep with thumb ridge.
  E(-0.3, 0.43, 0.14, 0.17, 0.15, 0.17, BG)
  for (const [du, dv] of [[-0.07, 0.1], [0, 0.12], [0.07, 0.1], [0.12, 0.05]])
    E(-0.3 + du, 0.46 + dv * 0.5, 0.2, 0.045, 0.05, 0.05, BG2)
  B('box', -0.31, 0.17, 0.1, 0.21, 0.46, 0.25, BG)
  E(-0.31, 0.17, 0.12, 0.12, 0.25, 0.14, BG)
  E(-0.16, -0.03, 0.13, 0.31, 0.14, 0.17, BG)
  E(-0.12, 0.06, 0.2, 0.12, 0.045, 0.07, BG2)
  // Alien body with three eyestalks, one winking, and a wide smile.
  E(0.2, -0.06, 0.12, 0.26, 0.15, 0.15, BG)
  for (const [u, v, w2, closed] of [[0.09, 0.15, 0, true], [0.26, 0.176, 0, false], [0.39, 0.06, 0, false]]) {
    loop(
      [X(u * 0.8 + 0.04, -0.02, 0.12), X(u, v - 0.07, 0.12)].map(p => p),
      0.022 * s,
      BG,
    )
    E(u, v, 0.14, 0.065, 0.065, 0.06, '#fff8e8')
    E(u, v, 0.14, 0.07, 0.07, 0.045, IRIS)
    if (closed) loop([X(u - 0.035, v, 0.2), X(u, v - 0.015, 0.2), X(u + 0.035, v, 0.2)], 0.006 * s, '#3a2a50', false)
    else E(u, v, 0.18, 0.034, 0.034, 0.03, '#1b1b2a')
  }
  E(0.3, -0.06, 0.2, 0.08, 0.04, 0.03, '#6b2c43')
  // Ring handle: the lower arc of a loop that tucks behind the arm, cable-tied to the card.
  const arc = []
  for (let i = 0; i <= 20; i++) {
    const a = PI * (1.12 + (0.76 * i) / 20)
    arc.push(X(cos(a) * 0.37 - 0, -0.37 + sin(a) * 0.22, 0.1))
  }
  loop(arc, 0.05 * s, BG)
  B('box', -0.3, -0.22, 0.18, 0.03, 0.03, 0.14, '#fff8e8', false)
  B('box', 0.28, -0.22, 0.18, 0.03, 0.03, 0.14, '#fff8e8', false)
  // Title. The sign plane faces +z (south) at angle 0, so turn it to face east.
  {
    const t = new T.TextureLoader().load(bmLetters, requestRedraw)
    t.colorSpace = T.SRGBColorSpace
    t.anisotropy = 4
    const o = new T.Mesh(new T.PlaneGeometry(0.54 * s, (0.54 * s * 4) / 7), new T.MeshBasicMaterial({map: t}))
    o.position.copy(V(...X(0.2, 0.425, 0.03)))
    o.rotation.y = PI / 2
    add('cloud2', o)
  }
}

export function babyPanel() {
  const xb = -39.92,
    zc = 22.6
  // Quilted backing, a stitched cloud for a sign, seven packs on hooks and a shelf of folded blanket rolls under them.
  put('box', xb, y0(1.15), zc, 0.1, 2.3, 4.2, '#6d4c96')
  put('box', xb + 0.07, y0(2.34), zc, 0.06, 0.1, 4.2, '#e7a6b8')
  for (let i = 0; i < 6; i++)
    for (let j = 0; j < 3; j++)
      put('stone', xb + 0.05, y0(0.45 + j * 0.68), zc - 1.75 + i * 0.7, 0.07, 0.72, 0.74, (i + j) % 2 ? '#8a65b4' : '#7a57a5')
  babyMuscles(-39.8, y0(1.2), 21.45, 1.0)
  ctx.beam([-39.78, y0(1.66), 22.3], [-39.78, y0(1.66), 24.6], 0.014, '#e8ae48')
  ctx.beam([-39.78, y0(0.98), 22.3], [-39.78, y0(0.98), 24.6], 0.014, '#e8ae48')
  for (const [dz, dy] of [[22.65, 1.35], [23.42, 1.35], [24.2, 1.35], [22.65, 0.68], [23.42, 0.68], [24.2, 0.68]])
    babyMuscles(-39.78, y0(dy), dz, 0.47)
  put('box', -39.72, y0(0.28), 23.42, 0.34, 0.05, 2.2, '#e7a6b8')
  for (let i = 0; i < 8; i++)
    put('post', -39.7, y0(0.4), 22.5 + i * 0.265, 0.1, 0.3, 0.1, ['#ffd98c', '#8fd6d0', '#f2b8d8', '#9fb4f0'][i % 4], 0, 0, PI / 2)
  for (const [z, y, r] of [[22.5, 2.02, 0.24], [22.95, 2.14, 0.32], [23.45, 2.18, 0.36], [23.95, 2.12, 0.31], [24.38, 2.02, 0.23]])
    put('stone', -39.79, y0(y), z, 0.09, r * 1.9, r * 2.1, '#efe0f2')
  for (let i = 0; i < 13; i++) put('box', -39.71, y0(1.87 + 0.02 * (i % 2)), 22.42 + i * 0.17, 0.015, 0.015, 0.09, '#c07ab0', 0.2)
  ctx.sign('Baby section', -39.69, y0(2.04), 23.45, 1.55, 0.24, '#efe0f2', PI / 2, '#5a2f6a')
  pool(-39.0, y0(0.03), 22.6, 1.6, 2.2, '255,200,130')
  pool(-39.8, y0(1.2), 22.6, 1.8, 1.4, '255,220,150', PI / 2)
  glow(-38.9, y0(2.0), 22.6, 5, 5.5)
}
// ---- Products 312 and 314: Nibbin soft rubber dishware ----------------------------------------------------------------------
// imgB45 (Local Astra's B5 master, Products 312-314): remodelled to the feeding set in the box art. One big green deep-scoop bowl with the asymmetrical
// rim (high on the left, scooping low to the right, opening toward the shopper) on a wide suction foot with a pull tab, and three nested bowls in
// salmon, purple and yellow stepping up out of each other, with a salmon scoop spoon in front. Soft rubber, solid colour inside and out (the inside only a
// shade deeper), thick rounded lips. Dishware, not a toy. The header wordmark is spaced and coloured after the #312 lettering.
const qx = a => new T.Quaternion().setFromAxisAngle(new T.Vector3(1, 0, 0), a)
const qz = a => new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 0, 1), a)
const deeper = c => new T.Color(c).multiplyScalar(0.8)

// A bowl is an upturned hemisphere (the dome flipped over) in two shells. (x, z) is the centre of its rim and yr the height of that centre; tilt is an extra
// rotation (applied after the flip) that leans the opening. The lip is a soft torus on the rim, in the outer colour.
function bowl(x, yr, z, r, col, deep = 0.85, tilt = null) {
  const flip = qx(PI),
    q = tilt ? tilt.clone().multiply(flip) : flip,
    ql = tilt ? tilt.clone().multiply(qx(PI / 2)) : qx(PI / 2)
  put('dome', x, yr, z, r, r * deep, r, col, q, 0, 0)
  put('dome', x, yr + 0.004, z, r * 0.94, r * deep * 0.94, r * 0.94, deeper(col), q, 0, 0)
  put('band', x, yr, z, r * 0.985, r * 0.985, r * 0.985, col, ql, 0, 0)
}

export function nibbin() {
  const px = -37.4,
    pz = 19.5
  put('box', px, y0(0.17), pz, 2.4, 0.34, 1.5, NP) // purple plinth
  put('box', px, y0(0.36), pz, 2.2, 0.04, 1.3, '#a98ae0')
  const T0 = y0(0.38)
  // The hero scoop bowl, left. Rim radius .37, depth .98 of it, leaning left-high (rz -.22) and toward the cart (rx +.24).
  {
    const hx = px - 0.55,
      hz = pz + 0.05,
      r = 0.37,
      deep = 0.98,
      bottom = T0 + 0.075
    const tilt = qz(-0.22).multiply(qx(0.24))
    const off = new T.Vector3(0, r * deep, 0).applyQuaternion(tilt) // from the bowl's lowest point up to the centre of its rim
    bowl(hx + off.x, bottom + off.y, hz - off.z, r, NG, deep, tilt)
    // suction foot: a wide thin disc, a short neck, and a pull tab at the front left edge
    put('post', hx, T0 + 0.012, hz, 0.3, 0.024, 0.3, '#27826d')
    put('post', hx, T0 + 0.05, hz, 0.16, 0.055, 0.16, NG)
    put('box', hx - 0.2, T0 + 0.012, hz - 0.26, 0.09, 0.022, 0.06, NG, 0, -0.55, 0)
  }
  // The nested trio, right: each bowl steps up out of the one below. Salmon outermost, purple inside it, yellow inside that.
  {
    const tx = px + 0.55,
      tz = pz + 0.05
    bowl(tx, T0 + 0.27, tz, 0.31, NS, 0.88)
    bowl(tx, T0 + 0.35, tz + 0.015, 0.245, NP, 0.88)
    bowl(tx, T0 + 0.42, tz + 0.03, 0.185, NY, 0.88)
  }
  // The scoop spoon in front, salmon: a rounded bowl on a flat soft handle.
  {
    const sx = px - 0.15,
      sz = pz - 0.4
    blob(sx, T0 + 0.026, sz, 0.1, 0.024, 0.125, NS)
    blob(sx, T0 + 0.04, sz, 0.074, 0.014, 0.098, deeper(NS))
    blob(sx + 0.3, T0 + 0.022, sz, 0.27, 0.018, 0.05, NS)
    blob(sx + 0.56, T0 + 0.022, sz, 0.06, 0.018, 0.06, NS)
  }
  // Header: the Nibbin wordmark facing south, to the doorway. Chunky rounded letters in the #312 colours, set tight so neighbours nearly touch, on cream
  // with the box art's blue and salmon corner blobs and a small stack of three bowls before the N.
  wordmark(px, y0(1.48), pz - 0.7, 1.6, 0.4)
  ctx.beam([px - 0.7, y0(0.4), pz - 0.7], [px - 0.7, y0(1.28), pz - 0.7], 0.02, NY)
  ctx.beam([px + 0.7, y0(0.4), pz - 0.7], [px + 0.7, y0(1.28), pz - 0.7], 0.02, NS)
  pool(px, y0(0.03), pz, 2.0, 1.6, '255,205,130')
  glow(px, y0(1.2), pz, 4, 4.5)
}

function wordmark(x, y, z, w, h) {
  const cw = 1024,
    ch = Math.round((cw * h) / w),
    cv = document.createElement('canvas')
  cv.width = cw
  cv.height = ch
  const a = cv.getContext('2d')
  a.fillStyle = NC
  a.fillRect(0, 0, cw, ch)
  a.fillStyle = '#4a86d6'
  a.beginPath()
  a.ellipse(0, 0, cw * 0.2, ch * 0.52, 0, 0, PI / 2)
  a.lineTo(0, 0)
  a.fill()
  a.fillStyle = NS
  a.beginPath()
  a.ellipse(cw, 0, cw * 0.17, ch * 0.5, 0, PI / 2, PI)
  a.lineTo(cw, 0)
  a.fill()
  a.lineWidth = ch * 0.03
  a.strokeStyle = '#2e9b82'
  a.strokeRect(ch * 0.03, ch * 0.03, cw - ch * 0.06, ch - ch * 0.06)
  // bowl-stack mark: cream, salmon and green pills
  const bx = cw * 0.075,
    by = ch * 0.62
  for (const [c, k] of [[NG, 0], [NS, 1], [NC, 2]]) {
    a.fillStyle = c
    a.strokeStyle = '#3a2a4a'
    a.lineWidth = 5
    a.beginPath()
    a.ellipse(bx, by - k * ch * 0.1, cw * 0.05 - k * 4, ch * 0.07, 0, 0, PI * 2)
    a.fill()
    a.stroke()
  }
  const word = [['N', NY], ['i', NS], ['b', NG], ['b', '#4a86d6'], ['i', NP], ['n', '#8fd6b5']]
  const size = ch * 0.88
  a.font = `900 ${size}px "Arial Rounded MT Bold","Trebuchet MS",Arial,sans-serif`
  a.textBaseline = 'alphabetic'
  a.lineJoin = 'round'
  const track = -size * 0.045,
    ws = word.map(([c]) => a.measureText(c).width)
  const total = ws.reduce((p, v) => p + v, 0) + track * (word.length - 1)
  let px = cw * 0.57 - total / 2
  for (let i = 0; i < word.length; i++) {
    a.lineWidth = size * 0.07
    a.strokeStyle = '#3a2a4a'
    a.strokeText(word[i][0], px, ch * 0.8)
    a.fillStyle = word[i][1]
    a.fillText(word[i][0], px, ch * 0.8)
    px += ws[i] + track
  }
  const t = new T.CanvasTexture(cv)
  t.colorSpace = T.SRGBColorSpace
  t.anisotropy = 4
  const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({map: t}))
  m.position.copy(V(x, y, z))
  add('cloud2', m)
}

// ---- Products 303: Fuzzy Theory plush --------------------------------------------------------------------------------------------
// The creature only: a patchwork plush with an orange knit cap, cream face with star eyes, teal and pink ears, a green and a blue arm,
// a big purple belly, a blue leg and an orange leg. 0.9 m tall on a lilac felt perch, facing south.
export function fuzzy(px, pz, fabric) {
  put('post', px, y0(0.16), pz, 0.82, 0.32, 0.82, '#c9b8ee')
  put('post', px, y0(0.34), pz, 0.7, 0.04, 0.7, '#e2d6f7')
  const b = y0(0.36)
  blob(px - 0.2, b + 0.14, pz, 0.17, 0.2, 0.18, '#2a46c0')
  blob(px + 0.2, b + 0.14, pz, 0.17, 0.2, 0.18, '#f2702a') // legs
  blob(px, b + 0.42, pz, 0.34, 0.32, 0.28, '#e2d6f7')
  blob(px - 0.18, b + 0.45, pz, 0.17, 0.28, 0.26, '#8cc43c')
  blob(px + 0.2, b + 0.45, pz, 0.17, 0.28, 0.26, '#7fb2f0') // green and blue halves
  blob(px, b + 0.38, pz - 0.17, 0.24, 0.22, 0.14, '#6f2cc0') // purple belly
  blob(px - 0.38, b + 0.43, pz - 0.05, 0.1, 0.2, 0.11, '#8cc43c')
  blob(px + 0.38, b + 0.43, pz - 0.05, 0.1, 0.2, 0.11, '#7fb2f0')
  blob(px, b + 0.78, pz, 0.27, 0.24, 0.23, '#fff2d8') // cream face
  blob(px, b + 0.92, pz + 0.01, 0.28, 0.14, 0.23, '#f2702a') // knit cap
  for (const i of [-1, 0, 1]) blob(px + i * 0.1, b + 0.84, pz - 0.2, 0.07, 0.045, 0.03, '#f2702a')
  blob(px - 0.2, b + 1.04, pz + 0.02, 0.09, 0.2, 0.07, '#1e8e9c')
  blob(px + 0.2, b + 1.0, pz + 0.02, 0.09, 0.19, 0.07, '#f58fb4') // teal and pink ears
  for (const [ex, c] of [[-0.1, '#a8d84a'], [0.1, '#f58fb4']]) {
    blob(px + ex, b + 0.78, pz - 0.22, 0.065, 0.07, 0.03, '#101018')
    blob(px + ex, b + 0.79, pz - 0.245, 0.024, 0.03, 0.012, c, true)
  }
  if (fabric) {
    const {cord, hem, bead} = fabric
    // Chunky knit-cap pom-pom, cuff stitch trim, patchwork belly piping & rosy cheeks.
    bead([px, 0.36 + 1.06, pz + 0.01], 0.075, 0.07, 0.075, '#ff9a42', 8)
    hem(
      along(10, t => [px - 0.22 + t * 0.44, 0.36 + 0.86, pz - 0.225]),
      [0, 0.014, 0],
      '#ffd89c',
    )
    const belly = along(14, t => {
      const a = t * tau,
        ca = cos(a),
        sa = sin(a)
      return [px + 0.21 * ca, 0.36 + 0.38 + 0.19 * sa, pz - 0.17 - 0.146 * Math.sqrt(Math.max(0.04, 1 - 0.77 * ca * ca - 0.75 * sa * sa))]
    })
    cord(belly, 0.008, '#ffdc9c', 4)
    for (const s of [-1, 1]) bead([px + s * 0.17, 0.36 + 0.72, pz - 0.21], 0.032, 0.022, 0.018, '#ff8ca0', 6)
  }
  loop([[px - 0.07, b + 0.68, pz - 0.22], [px, b + 0.655, pz - 0.23], [px + 0.07, b + 0.68, pz - 0.22]], 0.008, '#401a30', false)
  ctx.sign('Fuzzy Theory', px, y0(1.45), pz - 0.35, 1.1, 0.26, '#f1e6ff', 0, '#4a2e8a')
  pool(px, y0(0.03), pz, 1.2, 1.1, '255,205,140')
  glow(px, y0(1.4), pz - 0.4, 3, 4)
}
