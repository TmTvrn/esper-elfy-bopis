// The two stencil kits on the ink counter: the Paintpuddle Studio tray with roller and logo wall, and the Wavy Stars clamshell.
import {tau, PI} from '../../core/math.mjs'
import {cos, sin} from '../../core/scene-context.mjs'
import {lean, slab, rectAt, frame, plate, decal, rrect, tint} from '../../props/shop-frame.mjs'
import wsLogo from '../../../assets/logos/wavystars-lid.png?inline'

// wavy five-lobed outline: tip radius R, valley 0.56 R (lobe at angle rot, theta from +lx toward +lz), minus a constant radial wall w for the inner edge
const wavy = (cx, cz, R, rot = 0, w = 0, n = 40) =>
  Array.from({length: n}, (_, i) => {
    const th = (i / n) * tau,
      r = R * (0.78 + 0.22 * cos(5 * (th - rot))) - w
    return [cx + r * cos(th), cz + r * sin(th)]
  })
// a puffy blob for the case: lobe at +v, amplitude a
const lobed = (cx, cz, R, a, rot = 0, n = 35) =>
  Array.from({length: n}, (_, i) => {
    const th = (i / n) * tau,
      r = R * (1 - a + a * cos(5 * (th - rot)))
    return [cx + r * cos(th), cz + r * sin(th)]
  })

// a bean (kidney) outline along an arc about (cx, cz): radius ra, angles a0..a1, half width hw, fat toward the start
function bean(cx, cz, ra, a0, a1, hw, grow = 0, pad = 0) {
  const n = 8,
    hwf = t => (hw + grow) * (0.82 + 0.36 * (1 - t)) * Math.pow(Math.sin(PI * t), 0.38),
    A = t => a0 - pad + (a1 - a0 + 2 * pad) * t,
    pts = []
  const at = (t, r) => [cx + r * cos(A(t)), cz + r * sin(A(t))]
  pts.push(at(0, ra))
  for (let i = 1; i < n; i++) pts.push(at(i / n, ra + hwf(i / n)))
  pts.push(at(1, ra))
  for (let i = n - 1; i > 0; i--) pts.push(at(i / n, ra - hwf(i / n)))
  return pts
}
// ================================================================================================================
// PAINTPUDDLE STUDIO (#317 logo treatment, #319 scene pairing; pods remodelled to the B3 proof, Image pass #45). A cream five-seat pinwheel tray holds four
// clipped bean gel pods and one empty seat; the roller has a teal loop grip, a grooved drum and a refill bay holding the same bean. The wordmark is a decal.
// ================================================================================================================
export const PP = {
  pink: '#f0338c',
  orange: '#ff7a1c',
  teal: '#16b5a8',
  blue: '#2547c6',
  yellow: '#f2d21c',
  purple: '#6b2fb0',
  ink: '#2d2070',
  cream: '#fbf1de',
  paper: '#fdefe3',
}

export function ppWall(g, w, h) {
  // cream canvas with the #319 paint swatches; the #317 wordmark is a decal on top (logos/paintpuddle-logo.png)
  g.fillStyle = PP.paper
  g.fillRect(0, 0, w, h)
  const blob = (cx, cy, rx, ry, col) => {
    g.fillStyle = col
    g.beginPath()
    for (let i = 0; i <= 28; i++) {
      const a = (i / 28) * PI * 2,
        k = 1 + 0.12 * Math.sin(i * 2.7) + 0.07 * Math.cos(i * 5.1)
      g[i ? 'lineTo' : 'moveTo'](cx + rx * k * Math.cos(a), cy + ry * k * Math.sin(a))
    }
    g.fill()
  }
  blob(w * 0.92, h * 0.06, w * 0.2, h * 0.22, '#f2c21c') // yellow swatch, top right (#317/#319)
  blob(w * 0.05, h * 0.96, w * 0.2, h * 0.2, PP.pink) // pink swatch, bottom left
  blob(w * 0.93, h * 0.9, w * 0.09, h * 0.11, PP.teal) // teal splat, bottom right
}
// A bean outline shared by the five tray seats, the four gel pods and the roller's refill, so the refill fits the empty seat exactly.
const BEAN = {ra: 0.18, a0: -0.58, a1: 0.58, hw: 0.058}
const beanAt = (cx, cz, spoke, grow = 0, pad = 0) => bean(cx, cz, BEAN.ra, spoke + BEAN.a0, spoke + BEAN.a1, BEAN.hw, grow, pad)

export function paintpuddle(base) {
  // South-facing sample frame. Local +x is up the wedge and +z is west.
  const f = base,
    TOP = 0.82
  // ---- #317 / B3: cream five-seat pinwheel tray: four clipped gel pods and one empty seat, on a wedge so the cart eye sees into it ----
  const tx = 0.46,
    tz = 1.22,
    CREAM = '#f1e6d0',
    WELL = '#d6c8a8',
    clip = '#f4fbfb',
    WH = 0.375,
    WL = 0.68
  f.K('saw', tx, TOP, tz, WL, WH, 0.7, '#e0d2b4', 0, 0, 0, false)
  // Beveled brass display rim along the wedge base and front lip
  f.B(tx - WL / 2 + 0.012, TOP + 0.014, tz, 0.024, 0.028, 0.716, '#d88c34')
  f.B(tx - WL / 2 + 0.002, TOP + 0.022, tz, 0.008, 0.012, 0.704, '#ffe28b', true)
  for (const sz of [-0.356, 0.356]) f.B(tx, TOP + 0.012, tz + sz, WL + 0.01, 0.024, 0.018, '#b56a2c')
  const spoke0 = PI * 1.25 // seat 0 (the empty one) points front-right (east), as in the proof
  const pods = [null, '#ff7a1c', '#2547c6', '#f2d21c', '#f0338c']
  const tiltA = Math.atan(WH / WL),
    cT = cos(tiltA),
    sT = sin(tiltA)
  lean(f, tx - WL / 2, TOP, tz, tiltA, () => {
    slab(f, lobed(tx, tz, 0.345, 0.06, PI * 0.4), TOP, 0.045, CREAM, {bv: 0.014})
    pods.forEach((col, i) => {
      const sp = spoke0 + (i * tau) / 5
      slab(f, beanAt(tx, tz, sp, 0.012, 0.04), TOP + 0.045, 0.01, WELL, {bv: 0.004}) // seat well
      if (col) {
        slab(f, beanAt(tx, tz, sp), TOP + 0.055, 0.05, col, {bv: 0.02, lit: true}) // glossy gel pod
        slab(f, beanAt(tx, tz, sp, -0.026, -0.1), TOP + 0.103, 0.008, tint(col, 0.55), {bv: 0.003, lit: true}) // gloss streak
      } else {
        slab(f, beanAt(tx, tz, sp, 0.012, 0.04), TOP + 0.055, 0.012, '#f8f1e2', {bv: 0.004, holes: [beanAt(tx, tz, sp, 0.002, 0.02)]}) // raised lip round the empty socket
      }
      for (const [da, dr] of [[-0.4, 1], [0.4, 1], [0, -1]]) {
        const a = sp + da,
          r = BEAN.ra + dr * (BEAN.hw + 0.002)
        slab(f, rectAt(tx + r * cos(a), tz + r * sin(a), 0.03, 0.016, a + PI / 2), TOP + (col ? 0.07 : 0.06), 0.03, clip)
      } // clear snap clips
    })
  })
  // Crisp glossy specular beads on the four leaning gel pods (instanced stone, 0 extra draw calls)
  const px0 = tx - WL / 2
  pods.forEach((col, i) => {
    if (!col) return
    const sp = spoke0 + (i * tau) / 5,
      dx = tx + BEAN.ra * cos(sp - 0.18) - px0,
      dz = BEAN.ra * sin(sp - 0.18),
      ly = 0.114
    f.K('stone', px0 + dx * cT - ly * sT, TOP + dx * sT + ly * cT, tz + dz, 0.016, 0.009, 0.016, '#ffffff', 0, 0, 0, true)
  })
  // ---- the roller: a teal loop grip, ribbed drum and a refill bay holding the same teal bean ----
  const dm = [0.27, 0.63],
    hd = [0.98, -0.2] // drum centre on the counter and the handle heading, in counter-local (lx, lz)
  const [rx, rz] = f.P(dm[0], dm[1]) // roller frame: its +lx runs along the handle, +lz across the drum
  const [hx, hz] = f.P(dm[0] + hd[0], dm[1] + hd[1])
  const r = frame(rx, f.y0 + TOP * f.s, rz, Math.atan2(hz - rz, hx - rx), 0.77 * f.s, f.grp)
  const TEAL = '#17b8aa',
    TEAL2 = '#0f8e84',
    DRUM = '#1ec9b9'
  r.K('post', 0, 0.066, 0, 0.058, 0.27, 0.058, TEAL2, PI / 2, 0, 0, false)
  for (let k = -6; k <= 6; k++) r.K('post', 0, 0.066, k * 0.0205, 0.066, 0.0095, 0.066, k % 2 ? DRUM : '#2ce0ce', PI / 2, 0, 0, false) // grooved drum with crisp alternating sheen
  for (const z of [-0.14, 0.14]) {
    r.K('post', 0, 0.066, z, 0.034, 0.015, 0.034, '#ec9034', PI / 2, 0, 0, false)
    r.K('post', 0, 0.066, z * 1.12, 0.015, 0.032, 0.015, '#ffe28b', PI / 2, 0, 0, true)
  }
  for (const z of [-0.158, 0.158]) r.R(0.1, 0.085, z, 0.12, 0.052, 0.017, TEAL) // cheek plates
  for (const z of [-0.168, 0.168]) r.K('stone', 0.09, 0.086, z, 0.016, 0.016, 0.009, '#ffe28b', 0, 0, 0, true) // brass cheek pivot studs
  slab(r, rrect(0.05, 0.41, -0.152, 0.152, 0.04), 0.075, 0.072, TEAL, {bv: 0.02}) // body
  slab(r, rrect(0.11, 0.37, -0.12, 0.12, 0.03), 0.147, 0.012, TEAL2, {bv: 0.004}) // refill bay
  // refill pod: the same bean as the seat (bulging toward the handle), under a clear lip with four clips
  const bx = 0.24 - BEAN.ra
  slab(r, bean(bx, 0, BEAN.ra, BEAN.a0, BEAN.a1, BEAN.hw), 0.159, 0.05, '#27d0c0', {bv: 0.02, lit: true})
  slab(r, bean(bx, 0, BEAN.ra, BEAN.a0, BEAN.a1, BEAN.hw, -0.026, -0.1), 0.207, 0.008, tint('#27d0c0', 0.55), {bv: 0.003, lit: true})
  r.K('stone', bx + BEAN.ra - 0.01, 0.216, -0.018, 0.018, 0.009, 0.014, '#ffffff', 0, 0, 0, true)
  slab(r, bean(bx, 0, BEAN.ra, BEAN.a0, BEAN.a1, BEAN.hw, 0.012, 0.04), 0.159, 0.016, '#e6f6f4', {
    bv: 0.004,
    holes: [bean(bx, 0, BEAN.ra, BEAN.a0, BEAN.a1, BEAN.hw, 0.002, 0.02)],
  })
  for (const [da, dr] of [[-0.42, 1], [0.42, 1], [-0.42, -1], [0.42, -1]]) {
    const a = da,
      rr = BEAN.ra + dr * (BEAN.hw + 0.002)
    r.K('box', bx + rr * cos(a), 0.19, rr * sin(a), 0.03, 0.026, 0.016, clip, 0, a + PI / 2, 0, false)
  }
  slab(r, [[0.39, -0.09], [0.55, -0.05], [0.55, 0.05], [0.39, 0.09]], 0.06, 0.06, TEAL, {bv: 0.018}) // neck
  r.B(0.47, 0.118, 0, 0.11, 0.014, 0.054, '#2ae3d2', true) // tactile thumb grip pad
  r.path(
    Array.from({length: 17}, (_, i) => {
      const a = (i / 16) * tau
      return [0.7 + 0.16 * cos(a), 0.04, 0.095 * sin(a)]
    }),
    0.032,
    TEAL,
  ) // loop grip
  // paint trail: ten touching ridged strands swept out of the drum toward the front of the counter
  const tr = [[0.25, 0.63], [0.18, 0.65], [0.14, 0.72], [0.12, 0.81], [0.12, 0.94]]
  for (let j = 0; j < 10; j++) {
    const o = (j - 4.5) * 0.0225,
      pts = tr.map(([x, z], i) => {
        const k = tr[Math.min(i + 1, tr.length - 1)],
          q = tr[Math.max(i - 1, 0)],
          dx = k[0] - q[0],
          dz = k[1] - q[1],
          l = Math.hypot(dx, dz)
        return [x - (dz / l) * o, TOP + 0.012, z + (dx / l) * o]
      })
    f.path(pts, 0.0115, j % 2 ? '#22dcc9' : '#149f9c')
  }
  // Wet teal paint sheen beads along the leading curl of the swatch
  for (let j = 0; j < 5; j++)
    f.K('stone', 0.135 + (j % 2) * 0.018, TOP + 0.022, 0.69 + j * 0.055, 0.011, 0.006, 0.018, '#8cfcf0', 0, 0, 0, true)
}
// ================================================================================================================
// WAVY STARS stencil kit (#326 blockout, #328 gooey star detail; remodelled to the B2 proof, Image pass #45). "Wavy Stars" is the working lid name from the proof.
// ================================================================================================================
// Wavy Stars (B2, from #326/#328): a purple clamshell with its lid standing, three hollow wavy stencils that nest (pink in the case, yellow inside it,
// the orange middle one lifted out onto the paper) and the traced outline, sized to the orange stencil's inner edge. The lid logo is a decal.
// Nesting check (tip radius R, radial wall w, valley = 0.56 R): pink 0.27/0.045, orange 0.184/0.029, yellow 0.125/0.0195. Each outer valley sits at least
// 3 mm inside the next larger opening's valley, so pink > orange > yellow stack concentrically and the orange fits the gap in the case.
const NEST = {pink: [0.27, 0.045], orange: [0.184, 0.029], yellow: [0.125, 0.0195]}

function nestRing(f, cx, cz, [R, w], yb, t, col, rot, lit = true) {
  slab(f, wavy(cx, cz, R, rot), yb, t, col, {bv: 0.009, lit, holes: [wavy(cx, cz, R, rot, w)]})
}

export function scribblepop(f) {
  const TOP = 0.82,
    cx = 0.46,
    cz = 0
  // open case on a wedge: floor and a raised rim, both the same puffy five-lobed outline, then the nested stencils
  const WH = 0.42,
    WL = 0.64
  f.K('saw', cx, TOP, cz, WL, WH, 0.66, '#2a1260', 0, 0, 0, false)
  f.B(cx - WL / 2 + 0.01, TOP + 0.012, cz, 0.02, 0.024, 0.675, '#5e2da6')
  f.B(cx - WL / 2 + 0.001, TOP + 0.018, cz, 0.007, 0.01, 0.66, '#ec9034', true)
  lean(f, cx - WL / 2, TOP, cz, Math.atan(WH / WL), () => {
    slab(f, lobed(cx, cz, 0.31, 0.1, 0), TOP, 0.03, '#3a1472', {bv: 0.006})
    slab(f, lobed(cx, cz, 0.31, 0.1, 0), TOP + 0.03, 0.045, '#8a4be0', {bv: 0.01, holes: [lobed(cx, cz, 0.285, 0.1, 0)]})
    // the empty slot where the orange stencil lives, a faint purple ghost of its outline
    slab(f, wavy(cx, cz, NEST.orange[0], 0), TOP + 0.03, 0.004, '#6a35b4', {holes: [wavy(cx, cz, NEST.orange[0], 0, NEST.orange[1])]})
    nestRing(f, cx, cz, NEST.pink, TOP + 0.03, 0.042, '#f12c91', 0)
    nestRing(f, cx, cz, NEST.yellow, TOP + 0.03, 0.042, '#ffd91a', 0)
  })
  // Side hinge with brass pin and front snap clasp. Both halves open towards the guest, like the B2 clamshell.
  const [hx, hz] = f.P(0.38, 0.62),
    lid = frame(hx, f.y0, hz, PI * 0.36, f.s, f.grp)
  for (const dx of [-0.12, 0.12]) f.B(0.4 + dx, TOP + 0.23 + dx * 0.65, 0.318, 0.09, 0.055, 0.105, '#b595de', false, 0.57)
  f.L([0.23, TOP + 0.15, 0.318], [0.57, TOP + 0.37, 0.318], 0.014, '#ec9034', true)
  f.B(cx - 0.29, TOP + 0.055, -0.01, 0.036, 0.042, 0.085, '#ec9034', true, 0.52)
  const lf = 0,
    LB = blob0(0.3, 0.07),
    yb = TOP + 0.303
  plate(lid, lf, yb, 0, LB, 0.03, '#3a1472', {bv: 0.006})
  plate(lid, lf - 0.02, yb, 0, LB, 0.02, '#8a4be0', {bv: 0.008, holes: [blob0(0.272, 0.07)]})
  decal(lid, wsLogo, 256 / 164, lf - 0.0225, yb + 0.07, 0, 0.435)
  for (const [r, c] of [[0.075, '#9fd8ff'], [0.06, '#f7a8ff'], [0.045, '#fff59a'], [0.03, '#a8ffd0']])
    lid.D(-0.021 - (0.075 - r) * 0.03, yb - 0.15, 0, r, 0.006, c, true)
  for (const [dz, dy] of [[-0.022, 0.025], [0.028, -0.018]])
    lid.K('stone', -0.032, yb - 0.15 + dy, dz, 0.011, 0.011, 0.006, '#ffffff', 0, 0, 0, true)
  for (const [dz, dy, c] of [[-0.2, -0.04, '#ff4fa3'], [0.19, -0.1, '#3de0c8'], [0.14, 0.2, '#ffd91a'], [-0.17, 0.19, '#ff7a1c']])
    lid.D(-0.028, yb + dy, dz, 0.015, 0.005, c, true)
  // paper with the orange stencil lifted out, its traced inner edge, and a chunky coral tracing stylus resting beside it
  const px = 0.44,
    pz = -0.59,
    pr = 0.05
  f.K('box', px, TOP + 0.003, pz, 0.79, 0.006, 0.47, '#b9a07a', 0, pr, 0, false)
  f.K('box', px, TOP + 0.007, pz, 0.76, 0.006, 0.44, '#fffaf0', 0, pr, 0, false)
  const rot = (x, z) => {
    const dx = x - px,
      dz = z - pz
    return [px + dx * cos(pr) - dz * sin(pr), pz + dx * sin(pr) + dz * cos(pr)]
  }
  const [ox, oz] = rot(px + 0.19, pz + 0.0),
    [tx, tz] = rot(px - 0.2, pz)
  nestRing(f, ox, oz, NEST.orange, TOP + 0.011, 0.042, '#ff7a1c', pr)
  const tr = wavy(tx, tz, NEST.orange[0], pr, NEST.orange[1], 40) // exactly the orange stencil's inner edge
  f.path(
    [...tr, tr[0]].map(([x, z]) => [x, TOP + 0.014, z]),
    0.0045,
    '#ff7a1c',
    false,
    false,
  )
  // Chunky coral-and-gold tracing crayon parked along the paper edge
  const [sx0, sz0] = rot(px - 0.32, pz + 0.15),
    [sx1, sz1] = rot(px - 0.06, pz + 0.19)
  f.L([sx0, TOP + 0.024, sz0], [sx1, TOP + 0.024, sz1], 0.019, '#ff6a1c', false)
  f.L([sx0, TOP + 0.024, sz0], [sx0 + (sx1 - sx0) * 0.22, TOP + 0.024, sz0 + (sz1 - sz0) * 0.22], 0.021, '#ec9034', true)
  f.K('spire', sx1 + (sx1 - sx0) * 0.09, TOP + 0.024, sz1 + (sz1 - sz0) * 0.09, 0.018, 0.048, 0.018, '#ff3e24', 0, 0, -PI / 2 + 0.16, true)
  // #328 gooey layered sample between the swatch and the lid.
  for (const [i, col] of ['#6a2fbf', '#ff8a7a', '#ff9a1f', '#e6f03a', '#15101c'].entries()) {
    slab(f, wavy(0.17, 1.08, 0.132 - i * 0.023, 0.22 * i, 0, 20), TOP + i * 0.031, 0.031, col, {lit: true})
  }
}
const blob0 = (R, a) => lobed(0, 0, R, a, PI / 2).map(([x, y]) => [-x, y])
