// Calyx Orbit: six ivory petals round a moonstone on a turning table in the Opal Atelier (floor 2).
import {PI} from '../../core/math.mjs'
import {ctx, cos, sin} from '../../core/scene-context.mjs'
import {turnY, turnZ} from '../../core/quaternions.mjs'
import {turnedFrame} from '../../props/turned-frame.mjs'

export function buildCalyxOrbit() {
  const {put, sign, group} = ctx
  const frame = turnedFrame(put)
  // OPAL ATELIER JEWELRY SECTION (A1, level 2). Floor y 12.08, east aisle, facing west. Moved from Understone (3.0, 0, 61.0).
  // =====================================================================================================
  group('sound2') // Calyx Orbit now in the Opal Atelier, level 2

  // ---- Calyx Orbit (Studio #107): six cupped ivory petals round a moonstone held by copper claws, a copper turn-ring on rollers
  // with one bright satellite, a plum base on three feet, and the reversible wand in a felt cradle at the near edge:
  // violet amethyst writing tip at one end, white pearl eraser at the other.
  // Demo at (37.0, 31.7) on level 2, facing south, on the 0.14 m turntable dais of the atelier court (atelier-jewelry-counter.mjs, dais R 0.9).
  // Table 1.2 m across: x 36.4..37.6, z 31.1..32.3. 1.2 m of aisle to the jewelry counter (x 39.1), 1.35 m to the knit-rail island, 1.45 m to the north run.
  {
    const f = frame(37.0, 12.08 + 0.14, 31.7, -PI / 2)
    const COP = '#c47a4a',
      IV = '#f1e6cc',
      PLUM = '#4a1f48'
    // mulberry table, 1.2 m across the top, 0.8 m high
    f.part('post', 0, 0.37, 0, 0.3, 0.74, 0.3, '#5b2c4f')
    f.part('post', 0, 0.03, 0, 0.5, 0.06, 0.5, '#5b2c4f')
    f.part('post', 0, 0.77, 0, 0.6, 0.06, 0.6, '#7a4468')
    sign('Calyx Orbit', ...f.at(0, 0.4, 0.306), 0.5, 0.11, '#4a1f48', f.ry, '#ffd9b0')
    const B = 0.81 // toy base underside
    f.part('seed', -0.3, B + 0.02, -0.3, 0.06, 0.05, 0.06, '#2a1228')
    f.part('seed', 0.3, B + 0.02, -0.3, 0.06, 0.05, 0.06, '#2a1228')
    f.part('seed', 0, B + 0.02, 0.38, 0.06, 0.05, 0.06, '#2a1228')
    f.part('post', 0, B + 0.1, 0, 0.5, 0.12, 0.5, PLUM) // low plum base, 1.0 m across (2.6x the 38 cm toy)
    f.part('post', 0, B + 0.18, 0, 0.46, 0.06, 0.46, '#6a2f5e')
    const T0 = B + 0.21 // top of base
    for (const a of [20, 60, 100, 140, 200, 280])
      f.part('seed', 0.34 * cos((a * PI) / 180), T0, 0.34 * sin((a * PI) / 180), 0.012, 0.005, 0.012, '#1c0c1a') // speaker perforations
    // six petals, one layer of gently cupped ivory with copper lips; three lit lamps with one dark gap
    const LAMP = ['#b56bff', '#b56bff', '#8d7a92', '#b56bff', '#8d7a92', '#8d7a92']
    for (let k = 0; k < 6; k++) {
      const a = (k * PI) / 3 + PI / 6,
        px = 0.17 * cos(a),
        pz = 0.17 * sin(a)
      const [ux, uy, uz] = f.at(px, T0 + 0.04, pz)
      put('seed', ux, uy, uz, 0.13, 0.026, 0.1, COP, turnY(f.ry - a).multiply(turnZ(0.16)), 0, 0, false)
      put('seed', ux, uy + 0.012, uz, 0.12, 0.028, 0.092, IV, turnY(f.ry - a).multiply(turnZ(0.16)), 0, 0, false)
      const [lx, ly, lz] = f.at(0.25 * cos(a), T0 + 0.08 + 0.025, 0.25 * sin(a))
      put('seed', lx, ly, lz, 0.03, 0.01, 0.02, LAMP[k], turnY(f.ry - a), 0, 0, LAMP[k] === '#b56bff')
    }
    // moonstone held by six open copper claws and a copper collar
    f.part('seed', 0, T0 + 0.1, 0, 0.1, 0.085, 0.1, '#a8c4f0', 0, 0, true)
    put('band', ...f.at(0, T0 + 0.045, 0), 0.12, 0.12, 0.04, COP, PI / 2, 0, 0)
    for (let k = 0; k < 6; k++) {
      const a = (k * PI) / 3
      f.part('spire', 0.105 * cos(a), T0 + 0.1, 0.105 * sin(a), 0.016, 0.09, 0.016, COP)
    }
    // continuous elliptical copper turn-ring on four tiny rollers, with a ribbed grip and ONE satellite bead
    const RY = T0 + 0.075,
      RR = 0.36
    put('band', ...f.at(0, RY, 0), RR, RR, RR * 0.9, COP, PI / 2, 0, 0, false)
    put('band', ...f.at(0, RY + 0.012, 0), RR, RR, RR * 0.9, COP, PI / 2, 0, 0, false)
    for (let k = 0; k < 4; k++) {
      const a = (k * PI) / 2 + PI / 4
      f.part('seed', RR * cos(a), RY - 0.03, RR * sin(a), 0.022, 0.04, 0.022, COP)
    }
    for (let i = 0; i < 5; i++) {
      const a = 2.45 + i * 0.07
      f.part('post', RR * cos(a), RY + 0.006, RR * sin(a), 0.026, 0.014, 0.026, '#e0a070')
    } // ribbed finger grip
    const sa = PI / 6 + 0.1 // passing the first lit petal
    f.part('seed', RR * cos(sa), RY + 0.03, RR * sin(sa), 0.04, 0.04, 0.04, '#d9a8ff', 0, 0, true)
    // felt cradle at the near edge with the wand lying at a slight diagonal, visible end to end
    const wa = 0.2 // diagonal, radians off the u axis
    const cu = -0.05,
      cv = 0.43
    const cr = f.at(cu, T0 + 0.012, cv)
    put('box', cr[0], cr[1], cr[2], 0.5, 0.025, 0.1, '#1d1620', 0, f.ry - wa, 0)
    const w0 = f.at(cu, T0 + 0.045, cv)
    put('post', w0[0], w0[1], w0[2], 0.016, 0.38, 0.016, '#d49060', turnY(f.ry - wa).multiply(turnZ(PI / 2))) // brushed copper handle
    const ends = s => f.at(cu + s * cos(wa), T0 + 0.045, cv + s * sin(wa))
    for (const s of [-0.1, 0.1]) {
      const p = ends(s)
      put('post', p[0], p[1], p[2], 0.026, 0.02, 0.026, COP, turnY(f.ry - wa).multiply(turnZ(PI / 2)))
    } // two flared collars
    {
      const p = ends(-0.21)
      put('seed', p[0], p[1], p[2], 0.034, 0.016, 0.016, '#9b6bff', turnY(f.ry - wa), 0, 0, true)
    } // violet amethyst writing tip
    {
      const p = ends(0.21)
      put('seed', p[0], p[1], p[2], 0.022, 0.022, 0.022, '#f6f0ea')
    } // white pearl eraser tip
  }
}
