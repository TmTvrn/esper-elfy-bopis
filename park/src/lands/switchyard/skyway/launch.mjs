// The launch table corner of the Skyway: the twin launch decks and lap counter, the flag-waving race marshal and the split
// meteor with its speeder bursting out.
import {ctx, sin, cos} from '../../../core/scene-context.mjs'
import * as T from 'three'
import {requestRedraw} from '../../../core/redraw.mjs'
import skywayRubberBase from '../../../../assets/materials/skyway/m09-skyway-rubber-base-256.webp?inline'
import skywayRubberNormal from '../../../../assets/materials/skyway/m09-skyway-rubber-normal-gl-256.png?inline'
import {C} from './track.mjs'
import {PI, v3, norm, UP} from '../../../motion/skyway-circuit.mjs'
import {CEIL} from './race-details.mjs'

export function launchDeck(p) {
  const {box, sign} = ctx,
    {rod, face, plate, oval} = p
  // Apricot sidelight on the west edge, deep cobalt/peacock falloff under the island.
  const edge = [26.19, 27.38, 28.68, 29.93, 31.35, 32.66, 34.04, 35.31]
  const color = ['#a46266', '#824f76', '#57457a', '#3d3875', '#293768', '#384184', '#29345e', '#352350']
  for (let i = 0; i < 7; i++)
    for (let j = 0; j < 13; j++) {
      const a = edge[i] + 0.007,
        b = edge[i + 1] - 0.007,
        z = 40.19 + j * 0.893,
        t = 0.74 + 0.18 * sin(2.71 * i + 1.342 * j)
      face(
        [[a, 0.081, z], [b, 0.081, z], [b, 0.081, z + 0.883], [a, 0.081, z + 0.883]],
        p.tint(color[i], t),
        p.tint(color[i + 1], t),
        color[i + 1],
        color[i],
      )
    }
  // Dark perforated anti-slip rubber launch mat with crisp cream perimeter frame under the twin launch decks (flush, clear of aisle x>=29.35)
  {
    const mx0 = 26.62,
      mx1 = 29.08,
      mz0 = 43.76,
      mz1 = 45.62,
      yM = 0.084,
      bw = 0.055
    face([[mx0 - bw, yM, mz0 - bw], [mx1 + bw, yM, mz0 - bw], [mx1 + bw, yM, mz1 + bw], [mx0 - bw, yM, mz1 + bw]], '#f5e6c4')
    {
      const y = yM + 0.0015,
        u1 = (mx1 - mx0) / 0.62,
        v1 = (mz1 - mz0) / 0.62
      const geo = new T.BufferGeometry()
      geo.setAttribute('position', new T.Float32BufferAttribute([mx0, y, -mz0, mx1, y, -mz0, mx1, y, -mz1, mx0, y, -mz1], 3))
      geo.setAttribute('uv', new T.Float32BufferAttribute([0, 0, u1, 0, u1, v1, 0, v1], 2))
      geo.setIndex([0, 1, 2, 0, 2, 3])
      geo.computeVertexNormals()
      const loader = new T.TextureLoader(),
        redraw = requestRedraw
      const map = loader.load(skywayRubberBase, redraw)
      map.colorSpace = T.SRGBColorSpace
      map.wrapS = map.wrapT = T.RepeatWrapping
      map.anisotropy = 4
      const normalMap = loader.load(skywayRubberNormal, redraw)
      normalMap.colorSpace = T.NoColorSpace
      normalMap.wrapS = normalMap.wrapT = T.RepeatWrapping
      normalMap.anisotropy = 4
      const mat = new T.MeshStandardMaterial({map, normalMap, normalScale: new T.Vector2(0.7, 0.7), roughness: 0.86, metalness: 0})
      const rubberMat = new T.Mesh(geo, mat)
      rubberMat.name = 'Skyway • launch rubber mat'
      ctx.groups.skyway0.add(rubberMat)
    }
    // Soft cyan louver-light bounce pools on the front of the launch mat + subtle pale pit-box corner ticks ahead of mat
    for (const lx of [27.275, 28.425]) {
      // Fade each reflection into the rubber at the edge of the vent throw.
      for (let k = 0; k < 10; k++) {
        const u = (k - 5) * 0.063,
          l = 1 - Math.abs((k - 4.5) / 5)
        face(
          [[lx + u, 0.0878, 43.77], [lx + u + 0.063, 0.0878, 43.77], [lx + u + 0.063, 0.0878, 44.01], [lx + u, 0.0878, 44.01]],
          '#1a152a',
          '#1a152a',
          p.tint('#26adcc', l),
          p.tint('#26adcc', l),
        )
      }
    }
    for (const [tx, tz, tw, td] of [[26.62, 43.58, 0.24, 0.032], [28.84, 43.58, 0.24, 0.032], [29.34, 43.82, 0.032, 0.26]]) {
      face([[tx, yM, tz], [tx + tw, yM, tz], [tx + tw, yM, tz + td], [tx, yM, tz + td]], '#d9f858')
    }
  }
  const front = (x, y, z, r, c, shade = 0.42) => rod([x, y, z], [x, y, z - 0.019], r, c, r * 0.93, c, 10, true, shade)
  const check = (x, y, z, size) => {
    for (let i = 0; i < 4; i++)
      for (let j = 0; j < 2; j++) {
        const a = x + (i - 2) * size,
          b = y + j * size
        face([[a, b, z], [a + size, b, z], [a + size, b + size, z], [a, b + size, z]], (i + j) % 2 ? C.ink : C.cream)
      }
  }
  // Each launcher stands on its own four rubber-booted shoes with chunky beveled indigo/steel/orange console housing.
  for (const [x, y, s] of [[27.275, 0.6, -1], [28.425, 0.85, 1]]) {
    const h = y - 0.08
    for (const u of [-0.45, 0.45])
      for (const z of [44.026, 45.383]) {
        oval(x + u, 0.089, z, 0.145, 0.142, '#100b1e')
        rod([x + u, 0.089, z], [x + u, 0.188, z], 0.118, C.ink, 0.092, '#4c364e', 8)
        rod([x + u, 0.182, z], [x + u, h, z], 0.078, '#512354', 0.094, '#824676', 8)
        rod([x + u, 0.178, z], [x + u, 0.202, z], 0.093, '#e08955', 0.082, C.cream, 8)
      }
    plate(x, (h + 0.2) / 2, 44.74, 0.895, h - 0.176, 1.42, '#472556', 0.044)
    plate(x, h - 0.064, 44.674, 1.135, 0.209, 1.55, '#65285f', 0.048, 0.02)
    plate(x, y - 0.048, 44.688, 1.154, 0.094, 1.6, '#ff6814', 0.029, 0.014)
    box(x, y + 0.002, 44.735, 1.053, 0.006, 1.523, '#35203e')
    // Finned radiator cassette between the boots, tucked below the enamel nameplate.
    const lo = s < 0,
      base = lo ? 0.193 : 0.197,
      step = lo ? 0.046 : 0.067,
      count = lo ? 3 : 4
    const v = base + (step * (count - 1)) / 2,
      w = step * count
    plate(x, v, 43.983, 0.677, w + 0.064, 0.156, '#512749', 0.038, 0.016)
    plate(x, v, 43.901, 0.599, w + 0.038, 0.032, '#9d6671', 0.034, 0.011)
    plate(x, v, 43.882, 0.575, w + 0.018, 0.024, '#100e25', 0.032, 0.008)
    for (let i = 0; i < count; i++) {
      const Y = base + i * step
      rod([x - 0.211, Y, 43.866], [x + 0.211, Y, 43.866], 0.014, '#00bacd', 0.014, '#99ffff', 6, true, 0)
      face(
        [[x - 0.234, Y + 0.015, 43.856], [x + 0.234, Y + 0.015, 43.856], [x + 0.212, Y + 0.026, 43.871], [x - 0.212, Y + 0.026, 43.871]],
        '#4ec7e8',
        '#6fd6ff',
        '#383853',
        '#26243a',
      )
    }
    for (const side of [-1, 1]) {
      const col = x + side * 0.454
      // Sloping kick braces and a continuous bronze return into the shoulder.
      rod([col, 0.194, 43.963], [col - side * 0.048, h - 0.08, 43.952], 0.051, '#311631', 0.066, '#ab5575', 6)
      rod([col + side * 0.047, 0.204, 43.925], [col + side * 0.009, h - 0.083, 43.906], 0.012, '#e84b27', 0.013, '#ffbe4c', 5)
      plate(col, h - 0.128, 43.91, 0.191, 0.186, 0.123, '#ac3d32', 0.033, 0.015)
    }
    // Sculpted glowing round fascia tail-light housing with blazing core
    const X = x + s * 0.47
    front(X, h - 0.134, 43.85, 0.097, C.ink, 0.4)
    front(X, h - 0.134, 43.837, 0.088, C.silver, 0.25)
    front(X, h - 0.134, 43.822, 0.078, '#ff5814', 0)
    front(X, h - 0.134, 43.806, 0.056, '#ff1a1a', 0)
    front(X, h - 0.134, 43.79, 0.034, '#fff058', 0)
    check(X, h - 0.037, 43.844, 0.044)
    // Crisp illuminated LOW LANE / HIGH LANE front enamel plates (marks preserved unobstructed)
    const lx = x - s * 0.068
    plate(lx, y - 0.157, 43.876, 0.867, 0.212, 0.052, '#27142f', 0.021, 0.007)
    box(lx, y - 0.056, 43.856, 0.82, 0.011, 0.014, s < 0 ? C.cyanH : C.amber, 0, 0, 0, true)
    box(lx, y - 0.258, 43.856, 0.82, 0.011, 0.014, C.amber, 0, 0, 0, true)
    sign(s < 0 ? 'LOW LANE' : 'HIGH LANE', lx, y - 0.157, 43.848, 0.806, 0.193, '#28172f', 0, '#ffecb0')
    for (const u of [-0.412, 0.412]) for (const t of [-0.076, 0.076]) front(lx + u, y - 0.157 + t, 43.85, 0.012, C.silver, 0.2)
    for (const dx of [-0.34, 0.34]) {
      box(x + dx, 0.237, 43.991, 0.069, 0.071, 0.027, C.steel)
      box(x + dx, 0.254, 43.975, 0.035, 0.024, 0.017, C.cream)
    }
    // Milk-white wheel-arch pinstripe & bright orange deck edge trim
    for (const side of [-1, 1]) {
      box(x + side * 0.573, y - 0.077, 44.739, 0.012, 0.024, 1.422, C.cream)
      box(x + side * 0.562, y + 0.004, 44.735, 0.022, 0.012, 1.52, C.amber, 0, 0, 0, true)
    }
    // Big tactile aqua / rose jewel launch buttons with luminous base halo and white launch arrow
    const Xb = x + 0.417,
      z = 44.035,
      button = s < 0 ? '#00f0ff' : '#ff2d96',
      halo = s < 0 ? '#9efffe' : '#ff9cd4'
    // Faceted raised palm rest with concentric polished bezel and scalloped grip.
    oval(Xb, y + 0.007, z, 0.15, 0.14, '#10091f', 14)
    rod([Xb, y + 0.01, z], [Xb, y + 0.046, z], 0.145, '#351530', 0.131, C.silver, 14)
    for (let j = 0; j < 7; j++) {
      const a = (PI * (j + 0.2)) / 7
      rod(
        [Xb + 0.13 * cos(a), y + 0.043, z + 0.13 * sin(a)],
        [Xb + 0.149 * cos(a), y + 0.015, z + 0.149 * sin(a)],
        0.009,
        halo,
        0.012,
        button,
        5,
      )
    }
    rod([Xb, y, z], [Xb, y + 0.042, z], 0.138, C.ink, 0.124, '#584257', 12)
    rod([Xb, y + 0.038, z], [Xb, y + 0.048, z], 0.124, halo, 0.118, button, 12, false, 0)
    rod([Xb, y + 0.042, z], [Xb, y + 0.1, z], 0.112, button, 0.091, button, 12, true, 0)
    const arrow = (u, v) => [Xb + u, y + 0.103, z + v]
    face([arrow(-0.066, 0.006), arrow(0, 0.074), arrow(0.066, 0.006)], C.white)
    box(Xb, y + 0.103, z - 0.02, 0.048, 0.005, 0.069, C.white, 0, 0, 0, true)
    // Covered spring-loaded starter slider channel + orange-gold T-bar handle
    const xp = x - 0.462
    box(xp, y + 0.034, 44.243, 0.106, 0.062, 0.636, C.ink)
    box(xp, y + 0.066, 44.243, 0.052, 0.008, 0.568, C.yellow, 0, 0, 0, true)
    for (let k = 0; k < 4; k++) box(xp, y + 0.068, 44.04 + k * 0.14, 0.082, 0.006, 0.014, C.amber, 0, 0, 0, true)
    rod([xp, y + 0.05, 44.066], [xp, y + 0.144, 43.997], 0.024, C.silver, 0.022, C.white, 8, true, 0.3)
    rod([xp - 0.052, y + 0.144, 43.997], [xp + 0.052, y + 0.144, 43.997], 0.038, C.orange, 0.038, C.amber, 8, true, 0.2)
  }
  // Both front and reverse LAP 13 timing faces have a chunky beveled gantry hood, checkered trim, and side race-light LEDs.
  const x = 27.88,
    z = 44.45
  rod([x, 0.85, z], [x, 1.346, z], 0.042, '#413455', 0.03, C.silver)
  rod([x, 0.85, z], [x, 0.91, z], 0.068, C.ink, 0.058, C.steel, 8)
  for (const s of [-1, 1]) {
    rod([x, 1.303, z], [x + s * 0.245, 1.517, z], 0.025, C.steel, 0.022, C.white)
    // Forked mast stays inside the gap between chutes. Both arms terminate in the clock case.
    rod([x, 1.117, z], [x + s * 0.387, 1.513, z], 0.042, '#572445', 0.054, '#fd7427', 8)
    rod([x, 1.117, z - 0.042], [x + s * 0.387, 1.513, z - 0.042], 0.012, '#ff6e3d', 0.014, C.cream, 6)
    plate(x + s * 0.49, 1.712, z + 0.034, 0.19, 0.362, 0.202, '#692338', 0.034, 0.013)
    for (let j = 0; j < 5; j++) plate(x + s * 0.551, 1.587 + j * 0.061, z, 0.096, 0.039, 0.174, '#bc8690', 0.011, 0.007)
  }
  plate(x, 1.714, z, 1.084, 0.462, 0.146, '#ff8113', 0.052, 0.019)
  for (const s of [-1, 1]) {
    const Z = z + s * 0.082
    box(x, 1.714, Z, 0.96, 0.372, 0.03, C.ink)
    sign('LAP 13', x, 1.714, Z + s * 0.017, 0.948, 0.365, '#0c1118', s < 0 ? 0 : PI, '#ceff22')
    for (const u of [-0.486, 0.486]) for (const t of [-0.182, 0.182]) front(x + u, 1.714 + t, Z, 0.018, C.steel, 0.25)
    // Crisp checkered racing trim tabs flanking the outer vertical rim of the LAP 13 bezel (clear of text)
    for (const side of [-1, 1])
      for (let j = 0; j < 4; j++) {
        const y0 = 1.57 + j * 0.072,
          x0 = x + side * 0.516
        face(
          [
            [x0 - 0.018, y0, Z + s * 0.014],
            [x0 + 0.018, y0, Z + s * 0.014],
            [x0 + 0.018, y0 + 0.068, Z + s * 0.014],
            [x0 - 0.018, y0 + 0.068, Z + s * 0.014],
          ],
          (j + (side > 0 ? 1 : 0)) % 2 ? C.ink : C.cream,
        )
      }
  }
  box(x, 1.95, z, 0.86, 0.018, 0.15, C.amber, 0, 0, 0, true)
  // Twin glowing top gantry beacon pips
  for (const s of [-1, 1]) {
    box(x + s * 0.38, 1.982, z, 0.075, 0.046, 0.08, C.ink)
    box(x + s * 0.38, 1.986, z - 0.042, 0.048, 0.024, 0.014, s < 0 ? C.cyanH : C.orangeH, 0, 0, 0, true)
  }
  // Compact 4-LED race-status light pod on east shoulder of LAP 13 (cleanly above high-lane start tree)
  {
    const px = 28.65,
      py = 1.718,
      pz = 44.45
    rod([28.41, py, pz], [px - 0.11, py, pz], 0.018, C.silver, 0.018, C.steel)
    plate(px, py, pz, 0.39, 0.154, 0.134, C.ink, 0.025, 0.012)
    box(px, py + 0.08, pz, 0.39, 0.018, 0.144, C.orangeH, 0, 0, 0, true)
    for (const [k, col] of ['#ff2b2b', '#ffb81c', '#5cff2b', '#22f0ff'].entries()) {
      const lx = px + (k - 1.5) * 0.088
      front(lx, py, pz - 0.068, 0.039, C.steel)
      front(lx, py, pz - 0.086, 0.032, col, 0)
      front(lx, py, pz + 0.084, 0.032, col, 0)
    }
  }
}

// Enthusiastic turquoise checkered-flag steward alien (placed in people0 so the People toggle hides/shows cleanly).
// Both feet land on the raised room pad; right hand grips the low-lane launch paddle, left hand waves the flag high.
export function marshal({rod, orb, oval, face, around}) {
  const navy = '#392456',
    dark = '#19132c',
    cream = '#ffddad',
    aqua = '#11d4c8',
    gold = '#ffa115',
    red = '#ff5517'
  for (const s of [-1, 1]) {
    const x = 26.39 + s * 0.137,
      z = 43.84 + s * 0.164
    oval(x + 0.03, 0.085, z - 0.025, 0.186, 0.158, '#2d203f')
    oval(x + 0.018, 0.086, z - 0.033, 0.139, 0.13, '#18142d')
    const knee = [x + 0.07, 0.44, z - 0.055]
    rod([26.38 + s * 0.073, 0.607, 43.847], knee, 0.098, navy, 0.072, '#603777')
    rod(knee, [x, 0.218, z], 0.075, navy, 0.06, dark)
    orb(x + 0.103, 0.428, z - 0.095, 0.076, 0.088, 0.062, red, gold)
    rod([x, 0.227, z], [x + 0.02, 0.312, z], 0.091, '#523348', 0.103, '#967072')
    orb(x + 0.032, 0.183, z - 0.037, 0.142, 0.099, 0.12, red, cream)
    rod([x + 0.04, 0.086, z - 0.036], [x + 0.04, 0.136, z - 0.036], 0.146, dark, 0.148, '#433149', 9)
    rod([x + 0.04, 0.134, z - 0.036], [x + 0.04, 0.148, z - 0.036], 0.148, C.cream, 0.142, gold, 9, false, 0.2)
  }
  // Dynamic forward-leaning torso in high-vis cream, orange, and indigo racer mechanic vest
  const waist = [26.365, 0.63, 43.846],
    neck = [26.485, 0.952, 43.861]
  rod(waist, neck, 0.148, '#d98d6d', 0.174, '#fff2c8', 9)
  // High-vis orange racing vest trim & shoulder epaulettes
  for (const s of [-1, 1]) {
    rod([26.425 + s * 0.075, 0.67, 43.725], [26.5 + s * 0.095, 0.93, 43.745], 0.024, red, 0.022, gold, 6, true, 0.15)
    orb(26.465 + s * 0.128, 0.915, 43.82 + s * 0.04, 0.055, 0.032, 0.065, red, gold, 6)
    // Folded cream-and-indigo collar lapels
    face([[26.475, 0.955, 43.725], [26.475 + s * 0.075, 0.965, 43.74], [26.475 + s * 0.055, 0.895, 43.7]], navy, '#64438f', cream)
  }
  rod([26.354, 0.577, 43.845], [26.386, 0.666, 43.845], 0.158, '#a62516', 0.163, red, 10)
  rod([26.426, 0.678, 43.716], [26.536, 0.936, 43.717], 0.032, navy)
  orb(26.427, 0.621, 43.692, 0.05, 0.038, 0.022, gold, cream, 8, 0) // bright brass belt buckle
  // Hip-mounted tire-pressure dial gauge (white face, dark rim, red needle) + spare orange canister
  rod([26.315, 0.579, 43.715], [26.315, 0.579, 43.641], 0.078, dark, 0.081, navy, 10)
  rod([26.315, 0.579, 43.64], [26.315, 0.579, 43.628], 0.06, C.white, 0.058, cream, 10, true, 0)
  rod([26.315, 0.579, 43.622], [26.345, 0.624, 43.622], 0.008, C.red, 0.006, C.red, 5, true, 0)
  rod([26.252, 0.595, 43.79], [26.252, 0.595, 43.72], 0.052, red, 0.048, gold, 8)
  for (const s of [-1, 1])
    face([[26.498, 0.84, 43.69], [26.498 + s * 0.058, 0.888, 43.69], [26.498 + s * 0.014, 0.876, 43.69]], C.silver, C.white, C.cream)
  // Checkered sleeve bands, gauntlets, and gripping 3-fingered gloves
  const near = [26.813, 0.748, 43.998],
    far = [26.105, 1.025, 43.639]
  for (const [a, b, h] of [
    [[26.55, 0.877, 43.897], [26.658, 0.786, 43.94], near],
    [[26.372, 0.877, 43.742], [26.191, 0.918, 43.655], far],
  ]) {
    rod(a, b, 0.09, '#ffbb85', 0.083, cream)
    const to = t =>
      v3(...a).lerp(v3(...b), t).toArray()
    const ring = t =>
      around(10, u =>
        v3(...to(t)).addScaledVector(norm(v3(...b).sub(v3(...a)).cross(UP)), 0.092 * sin(u)).addScaledVector(UP, 0.094 * cos(u)).toArray(),
      )
    for (let j = 0; j < 2; j++) {
      const m = ring(0.49 + 0.22 * j),
        l = ring(0.71 + 0.22 * j)
      m.forEach((v, i) => face([v, m[(i + 1) % 10], l[(i + 1) % 10], l[i]], (i + j) % 2 ? cream : dark))
    }
    rod(b, h, 0.074, navy, 0.046, '#69448c')
    orb(...h, 0.067, 0.076, 0.061, '#db9776', C.cream)
    for (let j = -1; j <= 1; j++)
      orb(h[0] + (h === near ? j * 0.033 : 0), h[1] + (h === far ? j * 0.031 : 0), h[2] - 0.043, 0.031, 0.026, 0.026, '#ffbc94', C.white, 6)
  }
  // Crisp faceted black-and-white checkered starting flag held high and clear of LOW LANE & LAP 13
  const flag = (i, j) => [
    26.149 - 0.034 * j - 0.092 * i,
    0.921 + 0.112 * j + 0.042 * i,
    43.631 + 0.034 * sin(i * 1.42 + 0.5 * j) - 0.033 * i,
  ]
  rod(flag(0, 0), flag(0, 5.35), 0.015, navy, 0.011, gold, 7)
  orb(...flag(0, 5.42), 0.024, 0.024, 0.024, gold, '#fff3a0', 6, 0)
  for (let j = 1; j < 5; j++)
    for (let i = 0; i < 5; i++)
      face(
        [flag(i, j), flag(i + 1, j), flag(i + 1, j + 1), flag(i, j + 1)],
        (i + j) % 2 ? '#141022' : '#fff7dc',
        (i + j) % 2 ? '#2c1d38' : '#ffffff',
      )
  // Tilted turquoise alien head with swept ear-fins, 3 glossy eyes, sporty checkered helmet, goggles, and glowing antenna
  const pt = (u, v, w) => [26.496 + 0.87 * u + 0.493 * w, 1.145 + v - 0.095 * u, 43.828 + 0.493 * u - 0.87 * w]
  for (const s of [-1, 1])
    for (let i = 0; i < 2; i++) {
      const a = pt(s * 0.113, 0.01 + i * 0.069, -0.043),
        b = pt(s * (0.278 + i * 0.042), 0.032 + i * 0.102, -0.145),
        c = pt(s * (0.368 + i * 0.028), 0.058 + i * 0.142, -0.182)
      rod(a, b, 0.096, '#027a97', 0.048, aqua, 6)
      rod(b, c, 0.048, '#c8f81c', 0.003, '#faff94', 6, true, 0)
    }
  orb(...pt(0, 0, 0), 0.226, 0.202, 0.197, '#0cc4c0', '#7effdb', 12)
  for (let i = -1; i <= 1; i++) {
    const u = i * 0.108,
      v = 0.02 - 0.025 * i * i,
      w = 0.192 - 0.026 * i * i
    orb(...pt(u, v, w), 0.036, 0.066, 0.036, '#141026', '#322042')
    orb(...pt(u - 0.005, v + 0.024, w + 0.034), 0.012, 0.017, 0.012, C.white, C.white, 6, 0)
    if (i) orb(...pt(i * 0.164, -0.049, 0.132), 0.039, 0.015, 0.02, '#ff7d42', C.yellow, 6, 0)
  }
  face([pt(-0.078, -0.065, 0.191), pt(0.061, -0.074, 0.193), pt(0.024, -0.13, 0.165), pt(-0.036, -0.125, 0.165)], '#271525')
  face([pt(-0.053, -0.109, 0.179), pt(0.018, -0.103, 0.182), pt(0.023, -0.13, 0.172), pt(-0.035, -0.125, 0.172)], '#ff4974')
  // Sporty orange-and-indigo racing helmet with checkered cap band and glossy cyan-amber racing goggles
  rod(pt(0, 0.126, 0), pt(0, 0.198, 0), 0.198, navy, 0.164, '#ff8735', 10)
  orb(...pt(0, 0.198, 0), 0.166, 0.056, 0.162, red, gold, 10)
  {
    const bandRing = (v, r) => around(12, t => pt(r * cos(t), v, r * sin(t)))
    const lo = bandRing(0.136, 0.202),
      hi = bandRing(0.176, 0.188)
    lo.forEach((p0, i) => {
      const j = (i + 1) % 12
      face([p0, lo[j], hi[j], hi[i]], i % 2 ? '#181224' : '#fff4d2')
    })
  }
  // Twin sporty aviator racing goggles resting on the helmet brow
  for (const s of [-1, 1]) {
    const gx = s * 0.078,
      gy = 0.178,
      gz = 0.176
    rod(pt(gx, gy, gz - 0.014), pt(gx, gy, gz + 0.018), 0.048, navy, 0.044, C.steel, 8)
    rod(pt(gx, gy, gz + 0.015), pt(gx, gy, gz + 0.024), 0.036, '#1aefff', 0.032, '#c8ffff', 8, true, 0)
  }
  rod(pt(-0.036, 0.178, 0.182), pt(0.036, 0.178, 0.182), 0.011, C.silver, 0.011, C.white, 5)
  orb(...pt(0, 0.182, 0.122), 0.222, 0.032, 0.152, red, '#ffba21')
  const ant = [[0, 0.185, 0], [-0.038, 0.275, -0.009], [-0.094, 0.335, -0.018], [-0.174, 0.345, -0.016], [-0.226, 0.325, -0.015]]
  ant.slice(1).forEach((b, i) => rod(pt(...ant[i]), pt(...b), 0.012, i % 2 ? gold : C.cream, 0.01, C.cream, 5))
  orb(...pt(...ant.at(-1)), 0.042, 0.042, 0.042, '#ff6614', '#fff46e', 8, 0)
}

// Split meteor with glowing amber honeycomb bore + blazing sculpted neon-orange/magenta launching speeder & comet-streak arc.
export function meteor({around, rod, face, band, glowRibbon}) {
  const x = 27.31,
    y = 3.052,
    z = 45.382
  const shape = (i, r, d) => [x + r * cos((i * PI) / 8), y + r * sin((i * PI) / 8), z + d]
  const bore = (r, d) => around(16, (_, i) => shape(i, r, d))
  face(bore(0.361, 0), '#ff9818', '#ffe848')
  let rock
  for (const s of [-1, 1]) {
    const outer = around(16, (t, i) => shape(i, 0.59 + 0.07 * sin(i * 7.4), s * (0.208 + 0.067 * cos(t * 4))))
    const lip = bore(0.376, s * 0.273)
    band(outer, lip, '#62306f', '#ff8436', 0.55)
    band(lip, bore(0.36, s * 0.225), '#ffd026', '#fff8a6')
    band(bore(0.36, s * 0.225), bore(0.36, 0), '#ff9f14', '#ff6111', 0.18)
    band(bore(0.361, s * 0.032), bore(0.352, 0), '#ffdf44', '#fffbb8')
    if (rock) band(outer, rock, '#8645bf', '#3e2162', 0.36)
    rock = outer
    for (let i = 0; i < 16; i++) {
      const r = (u, v) => shape(i + u, 0.352, s * v)
      for (const [a, b, c, d] of [[0, 0, 0, 0.088], [0, 0.088, 0.5, 0.156], [0.5, 0.156, 1, 0.088]])
        rod(r(a, b), r(c, d), 0.005, '#ffe066', 0.005, '#fff89a', 3, false, 0)
    }
  }
  for (const [u, v, r] of [
    [-0.89, -0.04, 0.122],
    [-0.722, 0.274, 0.056],
    [0.55, 0.434, 0.05],
    [1.52, -0.12, 0.081],
    [-0.76, -0.326, 0.078],
    [-0.48, 0.48, 0.048],
  ]) {
    ctx.put('stone', x + u, y + v, z - 0.04, r * 1.4, r, r, '#9547ac', 0, 0.6, 0.4)
  }
  const shelf = [
    [-0.65, -0.23, -0.34, 0.1],
    [-0.272, -0.38, -0.556, 0.27],
    [0.28, -0.357, -0.645, 0.36],
    [0.72, -0.258, -0.514, 0.324],
    [1.237, -0.14, -0.392, 0.232],
    [1.62, -0.043, -0.16, 0.093],
  ]
  const rings = shelf.map(([u, h, l, r]) => around(8, t => [x + u, y + (h + l) / 2 + (h - l) * 0.5 * cos(t), z - 0.13 + r * sin(t)]))
  for (let i = 1; i < rings.length; i++) {
    const a = rings[i - 1],
      b = rings[i]
    for (let j = 0; j < 8; j++) {
      const k = (j + 1) % 8
      face(
        [a[j], b[j], a[k]],
        ['#ffa74d', '#9e4880', '#56306d', '#ff7033', '#de4121', '#4e215f', '#934190', '#ff9360'][j],
        '#612967',
        '#421d58',
      )
      face([b[j], a[k], b[k]], j === 4 ? '#ff9329' : '#381945', j === 7 ? '#ee8175' : '#8e4193', '#603070')
    }
  }
  face(rings[0], '#53255e')
  face(rings.at(-1), '#773082')
  for (const u of [-0.35, 1.14]) rod([x + u, y + (u > 0 ? -0.162 : 0.33), z], [x + u, CEIL, z], 0.011, C.steel)
  // Blazing sculpted neon-orange/magenta/electric-cyan launching speeder bursting out of the bore (double-sided)
  const p = (u, v, d) => [x + u, y + v, z - 0.595 + d]
  const hull = [
    [-0.134, -0.171],
    [0.38, 0.234],
    [0.41, 0.17],
    [0.775, 0.334],
    [1.166, 0.436],
    [0.82, 0.135],
    [1.31, 0.226],
    [0.742, -0.058],
    [0.659, -0.042],
    [0.48, -0.184],
    [0.009, -0.285],
  ]
  for (const s of [-1, 1]) {
    const pt = (u, v, r = 0) => p(u, v, s * (0.098 + r))
    hull.forEach(([a, b], i) => {
      const [c, d] = hull[(i + 1) % hull.length]
      const blue = i >= 3 && i <= 7
      const fire = i <= 2 || i >= 9
      face(
        [pt(a, b), pt(c, d), pt(0.49, 0.039, 0.068)],
        blue ? '#9b18ff' : fire ? '#ff4818' : '#ff1498',
        blue ? '#14f4ff' : fire ? '#ff9e24' : '#ff79c4',
        blue ? '#3517c9' : fire ? '#ff1e88' : '#c70868',
      )
      if (s < 0) face([pt(a, b), pt(c, d), p(c, d, 0.098), p(a, b, 0.098)], '#571c97', '#3d116f')
    })
    const mark = (a, c, d = c, h = 0.074) =>
      face(
        a.map(([u, v]) => pt(u, v, h)),
        c,
        d,
      )
    mark([[0.039, -0.066], [0.373, 0.206], [0.321, 0.108], [0.712, 0.167], [0.508, 0.016], [0.198, -0.031]], '#3b0f42')
    mark([[0.194, 0.022], [0.327, 0.128], [0.298, 0.074], [0.604, 0.117], [0.472, 0.053], [0.269, 0.021]], '#ffff4a', '#ff9819', 0.079)
    mark([[-0.076, -0.166], [0.642, -0.028], [0.475, -0.16], [0.01, -0.267]], '#22102d')
    for (let j = 0; j < 5; j++) {
      const a = 0.012 + 0.107 * j,
        b = -0.163 + 0.021 * j
      mark([[a, b], [a + 0.095, b + 0.018], [a + 0.033, b - 0.076]], '#9cf2ff', C.white, 0.08)
    }
    // Glowing golden speed-dart nose shooting ahead toward the overhead circuit
    mark([[1.278, 0.35], [1.66, 0.51], [1.44, 0.24], [1.445, 0.365]], '#ffaa00', '#fff9a0', 0.055)
    mark([[0.79, 0.272], [1.445, 0.355], [1.415, 0.375]], '#ff4b20', '#ffee44', 0.058)
  }
  // Glowing curved neon-orange -> blazing gold -> hot-magenta comet-streak arc rocketing from meteor bore up toward overhead circuit
  const arcPts = Array.from({length: 10}, (_, i) => {
    const t = i / 9
    return [x - 0.12 + t * 1.76, y - 0.06 + t * 0.56 + 0.11 * sin(t * PI), z - 0.16 - t * 0.44]
  })
  glowRibbon(arcPts, 0.13, 0.014, '#ff4018', '#fff67a', v3(0, 0, 1))
  glowRibbon(
    arcPts.map(([ax, ay, az], i) => [ax, ay - 0.045 * (1 - i / 9), az - 0.025]),
    0.095,
    0.01,
    '#ff1e9c',
    '#ffaa1c',
    UP,
  )
  for (let i = 0; i < arcPts.length - 1; i++) {
    const r0 = 0.036 * (1 - i / arcPts.length) + 0.006,
      r1 = 0.036 * (1 - (i + 1) / arcPts.length) + 0.006
    rod(arcPts[i], arcPts[i + 1], r0, '#ff8c1a', r1, '#fff6a0', 5, false, 0)
  }
  // Secondary electric-cyan swept plasma spark streaks trailing off the speeder's upper wing tips
  const wingPts = [[x + 0.42, y + 0.17, z - 0.58], [x + 0.86, y + 0.31, z - 0.59], [x + 1.34, y + 0.41, z - 0.6]]
  glowRibbon(wingPts, 0.052, 0.008, '#18f0ff', '#d6ffff', v3(0, 0, 1))
  for (let j = 0; j < 8; j++) ctx.box(26.57 + j * 1.18, 4.362, 46, 0.114, 0.075, 11.25, '#312044')
}
