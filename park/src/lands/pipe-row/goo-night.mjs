// Night glints and curb edges along the black goo trough.
import {L, PI} from './goo-plates.mjs'
import * as T from 'three'
import {V} from '../../core/scene-context.mjs'

export function buildGooNight({group, cx, put}) {
  // Night: teal curb edges along the black goo trough, plus subtle night-readability eye/constellation glints and local accents.
  {
    const gn = group('night0')
    const [X, , Z] = L(cx, 0, 8.75)
    for (const s of [-1, 1]) put('box', X + s * 0.63, 0.43, Z, 0.025, 0.02, 13.0, 0x2fd0c0, 0, 0, 0, true)
    // N14 night dry-route vs. wet-collector contrast: crisp warm-amber grating edge filaments + subtle west-tank splash glints.
    {
      const [wnx, , wnz] = L(-1.758, 0, 10.0)
      put('box', wnx, 0.049, wnz, 0.014, 0.008, 15.8, 0xffbe4a, 0, 0, 0, true)
      const [enx, , enz] = L(1.758, 0, 8.5)
      put('box', enx, 0.049, enz, 0.014, 0.008, 12.8, 0xffbe4a, 0, 0, 0, true)
      for (const [lx, lz, r] of [
        [-3.64, 9.42, 0.42],
        [-2.58, 6.21, 0.2],
        [-3.32, 6.28, 0.25],
        [-2.95, 9.9, 0.31],
        [-2.95, 11.9, 0.18],
        [-2.95, 13.6, 0.16],
        [-2.95, 15.0, 0.27],
      ]) {
        const [gx, , gz] = L(lx, 0, lz)
        put('band', gx, 1.356, gz, r, r, 0.24, 0x9ef532, PI / 2, 0, 0, true)
      }
    }
    // Sump rim night highlights
    const [px2, , pz2] = L(2.93, 0, 16.3)
    put('band', px2, 0.46, pz2, 0.78, 0.78, 0.28, '#2fd0c0', PI / 2, 0, 0, true)
    // Black Lagoon / Nightsilk specimen case night eyes, under-glow nodes & soft teal fill
    put('band', -28.7, 1.115, 19.78, 0.11, 0.11, 0.45, '#48f5e0', PI / 2, 0, 0, true)
    put('seed', -28.72, 1.125, 19.78, 0.024, 0.014, 0.024, '#ffffff', 0, 0, 0, true)
    for (const [dx, dz] of [[-0.22, -0.18], [0.22, -0.18], [-0.22, 0.18], [0.22, 0.18]])
      put('seed', -28.7 + dx, 0.905, 19.78 + dz, 0.032, 0.012, 0.032, '#46f2de', 0, 0, 0, true)
    const lCase = new T.PointLight('#46e8d6', 2.6, 4.5, 2)
    lCase.position.copy(V(-29.15, 1.45, 19.78))
    gn.add(lCase)
    // Soft night rim accents on Quiver Glop (west tank) and Gunkworks porthole
    const [qx, , qz] = L(-2.62, 0, 12.76)
    const lQuiv = new T.PointLight('#ff7ab8', 2.4, 4.8, 2)
    lQuiv.position.copy(V(qx, 2.65, qz))
    gn.add(lQuiv)
    const lGunk = new T.PointLight('#9bff2a', 1.8, 3.6, 2)
    lGunk.position.copy(V(-36.25, 1.3, 38.55))
    gn.add(lGunk)
    group('goo0')
  }
}
