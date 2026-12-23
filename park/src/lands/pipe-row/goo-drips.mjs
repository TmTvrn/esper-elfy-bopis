// Settled drips and leaks under the Goo Sluice pipes; the grating walkway stays clear.
import * as T from 'three'
import {L, PI} from './goo-plates.mjs'
import {cos, sin} from '../../core/scene-context.mjs'

export function buildGooDrips({group, std, M, cyl, sph, put, gooM, cube}) {
  // ======================================================================================================
  // TRACE GOO DRIP FROM SUSPENDED FIGURE / OVERHEAD LEAKS TO COLLECTORS & DRY ROUTE
  // Every settled residue element sits directly beneath a gravity drip path in theatre.mjs (sluice) or
  // the Nightsilk overhead pipe weep, keeping the amber dry grating walkway (local x -1.775..+1.775,
  // amber guides |x| 1.745..1.935) 100% clean, obvious, and slip-free.
  // ======================================================================================================
  {
    group('goo0')
    const slimeGlossM = std(0x6bd826, {roughness: 0.08, emissive: 0x265c0a, emissiveIntensity: 0.26, envMapIntensity: 1.05})
    const slimeAcidM = std(0xb9f536, {roughness: 0.06, emissive: 0x62a810, emissiveIntensity: 0.42, envMapIntensity: 1.15})
    const slimeDeepM = std(0x1f6e38, {roughness: 0.09, emissive: 0x0b2e16, emissiveIntensity: 0.18, envMapIntensity: 0.95})
    const tealEdgeM = std(0x28c7b8, {roughness: 0.08, emissive: 0x10544e, emissiveIntensity: 0.28, envMapIntensity: 1.1})
    const brassLipM = std(0xd49b46, {roughness: 0.24, metalness: 0.82, envMapIntensity: 1.25})
    const amberDryM = std(0xffc24d, {roughness: 0.28, emissive: 0xc97b18, emissiveIntensity: 0.28, envMapIntensity: 0.65})
    const drainIron = 0x0c141d

    const coneG = new T.ConeGeometry(1, 1, 8)
    const ringG = new T.TorusGeometry(1, 0.16, 6, 20)
    const ringThinG = new T.TorusGeometry(1, 0.09, 6, 24)

    // Settled catchment meniscus puddle + raised rim collar (optional central splash crown for heavy falls).
    const splashPool = (lx, ly, lz, r, matPool, matRim, crown = false) => {
      const [X, , Z] = L(lx, 0, lz)
      M(cyl, matPool, X, ly, Z, r, 0.016, r)
      M(ringThinG, matRim, X, ly + 0.009, Z, r * 0.94, r * 0.94, r * 0.42, PI / 2)
      if (crown) {
        M(ringG, matRim, X, ly + 0.014, Z, r * 0.46, r * 0.46, r * 0.34, PI / 2)
        M(sph, matRim, X, ly + 0.021, Z, r * 0.18, r * 0.11, r * 0.18)
      }
    }
    // Hanging lip-drip icicle with glossy top cling collar and terminal droplet bead.
    const lipIcicle = (lx, lyTop, lz, len, r, matStem, matTip) => {
      const [X, , Z] = L(lx, 0, lz)
      M(sph, matStem, X, lyTop, Z, r * 1.45, r * 0.72, r * 1.45)
      M(coneG, matStem, X, lyTop - len * 0.5, Z, r, len, r, PI)
      M(sph, matTip, X, lyTop - len, Z, r * 0.75, r * 1.05, r * 0.75)
    }

    // 1. GLOXNOR (suspended/braced overhead figure, theatre.mjs L606-698) -> WEST GREEN COLLECTOR TANK (y 1.335).
    // Braced left-hand runoff fingers (z 4.53), forearm drip (-3.64, 4.96), jaw/chin/crown drools (z 6.12..6.28),
    // and west flank cascades (-4.37, -4.00 at z 6.19).
    for (const [lx, lz, r, crown] of [
      [-3.57, 4.53, 0.17, false],
      [-3.26, 4.53, 0.18, false],
      [-2.94, 4.53, 0.17, false],
      [-2.63, 4.53, 0.16, false],
      [-3.64, 4.96, 0.24, true],
      [-3.67, 6.28, 0.21, false],
      [-3.32, 6.28, 0.28, true],
      [-2.97, 6.28, 0.22, false],
      [-3.06, 6.12, 0.24, true],
      [-4.37, 6.19, 0.24, false],
      [-4.0, 6.19, 0.22, false],
    ])
      splashPool(lx, 1.343, lz, r, slimeGlossM, slimeAcidM, crown)

    // Gloxnor cheek drip (-2.56, 3.45 -> 2.48, 6.21) hits the upper rust/iron tank rail (x -2.51..-2.47, y 1.60/1.48),
    // wraps a glossy rim splash collar, hangs lip icicles inboard into the tank, and pools directly below at y 1.343.
    {
      const [rx, , rz] = L(-2.51, 0, 6.21)
      M(sph, slimeGlossM, rx, 1.628, rz, 0.095, 0.055, 0.15)
      M(sph, slimeAcidM, rx + 0.02, 1.535, rz, 0.085, 0.065, 0.13)
      lipIcicle(-2.57, 1.47, 6.17, 0.135, 0.028, slimeGlossM, slimeAcidM)
      lipIcicle(-2.55, 1.48, 6.26, 0.105, 0.022, slimeGlossM, slimeAcidM)
      splashPool(-2.58, 1.343, 6.21, 0.22, slimeGlossM, slimeAcidM, true)
    }

    // 2. OVERHEAD CUT-PIPE LEAK (2.54, 5.12, 5.79) -> RAISED CATCH BASIN (2.54, 3.80, 4.78) -> WEST TANK DUMP (-3.64, 9.42).
    // Brimming glossy meniscus inside the raised catch basin + east-rim (collector-side, x >= 2.92) splash collars & icicles.
    splashPool(2.54, 3.848, 4.64, 0.44, slimeGlossM, slimeAcidM, true)
    for (const [ang, len, r] of [[-0.28, 0.19, 0.03], [0.12, 0.25, 0.034], [0.46, 0.22, 0.028], [0.68, 0.33, 0.036]]) {
      const lx = 2.54 + 0.655 * cos(ang),
        lz = 4.78 + 0.655 * sin(ang)
      const [X, , Z] = L(lx, 0, lz)
      M(sph, slimeGlossM, X, 3.808, Z, 0.062, 0.038, 0.072)
      lipIcicle(lx, 3.79, lz, len, r, slimeGlossM, slimeAcidM)
    }
    // Traced basin-rim overflow drip at (3.05, 5.20) clears the z=4.3 crossing plate (ends z 4.75) and lands directly
    // inside the east Nightsilk collector trough (x 2.30..3.60), >1.0 m clear of the dry walkway.
    {
      const [dx, , dz] = L(3.05, 0, 5.2)
      M(sph, slimeAcidM, dx, 2.22, dz, 0.042, 0.072, 0.042)
      splashPool(3.05, 0.448, 5.2, 0.16, slimeGlossM, slimeAcidM, true)
    }
    // Copper return dump into west green tank (-3.64, 2.66 -> 1.29, 9.42): prominent glossy catchment splash collar.
    splashPool(-3.64, 1.344, 9.42, 0.46, slimeGlossM, slimeAcidM, true)
    for (const [dx, dz, r] of [[0.44, -0.2, 0.055], [-0.38, 0.32, 0.048], [0.24, 0.45, 0.044]]) {
      const [X, , Z] = L(-3.64 + dx, 0, 9.42 + dz)
      M(sph, slimeAcidM, X, 1.348, Z, r, 0.022, r)
    }

    // 3. WEST TANK RECEDING FALLS (x -2.95), WALL SPOUTS (z 11.5, 13.9, 16.3) & RIB RIM DRIPS (x -2.60).
    // Radii at z 11.9 (0.19) and z 13.6 (0.17) stay cleanly clear of Quiver Glop's plinth (z 12.10..13.42 at x -2.95).
    for (const [lz, r] of [[9.9, 0.34], [11.9, 0.19], [13.6, 0.17], [15.0, 0.3], [16.15, 0.28], [17.1, 0.26]]) {
      splashPool(-2.95, 1.343, lz, r, slimeGlossM, slimeAcidM, true)
    }
    for (const lz of [11.5, 13.9, 16.3]) {
      splashPool(-2.88, 1.343, lz, 0.26, slimeGlossM, slimeAcidM, true)
      splashPool(-3.28, 1.343, lz - 0.15, 0.15, slimeGlossM, slimeAcidM, false)
    }
    // Rib edge drips over the west tank top rail (skip z=12.73 directly beside Quiver Glop's plinth & front sign).
    for (const lz of [2.61, 7.25, 9.98, 14.83, 16.33, 17.68]) {
      const [rx, , rz] = L(-2.51, 0, lz)
      M(sph, slimeGlossM, rx, 1.622, rz, 0.075, 0.042, 0.11)
      M(sph, slimeGlossM, rx + 0.03, 1.505, rz, 0.065, 0.045, 0.095)
      lipIcicle(-2.55, 1.46, lz, 0.13, 0.024, slimeGlossM, slimeAcidM)
      splashPool(-2.6, 1.343, lz, 0.18, slimeGlossM, slimeAcidM, false)
    }
    // West tank lower copper-pipe weep icicles (x -2.23, y 0.50) & subtle edge-catch droplets tucked into the tank-foot
    // drain slot at x -2.085 (strictly WEST of the brass drain-lip curb x -2.021..-2.069, zero intrusion on dry lane).
    for (const [lz, len] of [[2.65, 0.15], [4.6, 0.17], [6.25, 0.16], [10.05, 0.14], [15.35, 0.15]]) {
      lipIcicle(-2.23, 0.505, lz, len, 0.022, slimeGlossM, slimeAcidM)
      const [ex, , ez] = L(-2.085, 0, lz)
      M(cyl, slimeDeepM, ex, 0.014, ez, 0.024, 0.012, 0.085)
      M(sph, slimeAcidM, ex, 0.021, ez, 0.016, 0.01, 0.045)
    }

    // 4. EAST OVERHEAD PIPE WEEP (x 3.45) -> NIGHTSILK TROUGH RIM SPLASH COLLARS, LIP ICICLES & RECESSED EAST DRAIN.
    // Splash collars and impact rings are part of the liquid surface above.
    // Recessed east collector drain channel between east rust curb (x 2.075) and Nightsilk plinth (x 2.30), z 2.35..14.55.
    // Stays cleanly south of the sump base (z 14.6) and skips slats under the three crossing plates (z 4.3, 9.9, 13.6).
    {
      const [dx, , dz] = L(2.185, 0, 8.45)
      put('box', dx, 0.009, dz, 0.21, 0.018, 12.2, drainIron)
      for (let z = 2.5; z <= 14.4; z += 0.28) {
        if ((z > 3.8 && z < 4.8) || (z > 9.4 && z < 10.4) || (z > 13.1 && z < 14.1)) continue
        const [gx, , gz] = L(2.185, 0, z)
        put('box', gx, 0.02, gz, 0.19, 0.008, 0.065, 0x1c2a41)
      }
    }
    // West trough lip over-spill collars (under crest curls z 6.95, 7.45 and mid-run z 11.4), outer plinth icicles,
    // and settled catchment meniscus puddles inside the recessed east drain gutter (x 2.21, >= 0.14 m east of brass lip).
    for (const [lz, len] of [[6.95, 0.19], [7.45, 0.15], [11.4, 0.17]]) {
      const [wx, , wz] = L(2.34, 0, lz)
      M(sph, gooM, wx, 0.452, wz, 0.07, 0.034, 0.115)
      lipIcicle(2.285, 0.415, lz, len, 0.021, gooM, tealEdgeM)
      lipIcicle(2.285, 0.412, lz + 0.08, len * 0.72, 0.016, gooM, gooM)
      splashPool(2.21, 0.015, lz, 0.078, gooM, tealEdgeM, false)
    }
    // Settled green edge-catch puddle in the recessed east drain channel near the overhead catch basin (z 5.18).
    splashPool(2.2, 0.015, 5.18, 0.072, slimeDeepM, slimeAcidM, false)

    // 5. UNMISTAKABLE DRY ROUTE FRAMING: brushed brass drain-lip separators along the outer rust curbs (|x| 2.045)
    // and clean warm-amber dry-edge highlight strips hugging the outer grating edge (|x| 1.755).
    // Full length z 2.05..17.95 on west side; east side stops cleanly before the sump base (z 14.55 outer / 14.95 inner).
    {
      const [wlx, , wlz] = L(-2.045, 0, 10.0)
      M(cube, brassLipM, wlx, 0.044, wlz, 0.048, 0.024, 15.9)
      const [wdx, , wdz] = L(-1.755, 0, 10.0)
      M(cube, amberDryM, wdx, 0.041, wdz, 0.026, 0.012, 15.9)

      const [elx, , elz] = L(2.045, 0, 8.3)
      M(cube, brassLipM, elx, 0.044, elz, 0.048, 0.024, 12.5)
      const [edx, , edz] = L(1.755, 0, 8.5)
      M(cube, amberDryM, edx, 0.041, edz, 0.026, 0.012, 12.9)
    }

    // 6. PASS 2 SLUICE DEPTH (0 extra draw calls — all instanced ctx.put):
    //    - Industrial pipework: bolted brass/iron flanges, valve handwheels, pressure-gauge collars & ceiling lamp halos
    //    - Layered bubbling green goo surface domes with specular lime/chartreuse caps & tank apron porthole polish
    //    - Deeper wet-vs-dry contrast on Nightsilk trough (cyan-teal lip filament, sculpted obsidian wave sheen, weep collars)
    //    - Crisp amber walkway curb framing & painted contact shadows along tank/plinth feet (strictly |x| >= 1.785)
    {
      const putL = (kind, x, y, z, w, h, d, c, rx = 0, ry = 0, rz = 0, lit = false) => put(kind, ...L(x, y, z), w, h, d, c, rx, ry, rz, lit)
      const IRON_D = 0x0d151f,
        IRON_M = 0x1e2c3a,
        BRASS_B = 0xf0b23c,
        BRASS_D = 0xb87a2e,
        COP_HI = 0xe86b24
      const VAL_RED = 0xd9482e,
        DIAL_CR = 0xf5efd8,
        LAMP_LO = 0xffd95c,
        LAMP_HI = 0xfff0a0
      const AO_SHAD = 0x050a0e,
        AO_CURB = 0x060d14,
        AMBER_HI = 0xffcb45,
        AMBER_SD = 0xe07a22

      // 6a. Hero cut-pipe mouth hollow bolted copper-brass flange collar (2.54, 5.12, 5.79) & neck clamp collars
      putL('band', 2.54, 5.12, 5.83, 0.7, 0.7, 3.4, IRON_D, 0, 0, 0)
      putL('band', 2.54, 5.12, 5.71, 0.69, 0.69, 2.8, COP_HI, 0, 0, 0)
      putL('band', 2.54, 5.12, 5.7, 0.61, 0.61, 2.6, COP_HI, 0, 0, 0)
      putL('band', 2.54, 5.12, 5.69, 0.53, 0.53, 2.2, BRASS_D, 0, 0, 0)
      putL('band', 2.54, 5.12, 5.67, 0.47, 0.47, 1.8, IRON_D, 0, 0, 0)
      for (let k = 0; k < 8; k++) {
        const a = (k * PI) / 4 + PI / 8,
          bx = 2.54 + 0.63 * cos(a),
          by = 5.12 + 0.63 * sin(a)
        putL('box', bx, by, 5.7, 0.16, 0.16, 0.11, COP_HI, 0, 0, a)
        putL('post', bx, by, 5.63, 0.058, 0.085, 0.058, BRASS_B, PI / 2)
        putL('seed', bx, by, 5.585, 0.03, 0.03, 0.016, 0xffe89c, 0, 0, 0, true)
      }
      for (const cz2 of [6.19, 6.98]) {
        putL('band', 2.54, 5.12, cz2, 0.68, 0.68, 3.2, IRON_M, 0, 0, 0)
        for (let k = 0; k < 6; k++) {
          const a = (k * PI) / 3
          putL('post', 2.54 + 0.72 * cos(a), 5.12 + 0.72 * sin(a), cz2, 0.032, 0.055, 0.032, BRASS_B, 0, 0, a - PI / 2)
        }
      }

      // 6b. Bolted flange collars on foreground arched pipe ribs & overhead side mains + ceiling bulkhead lamp halos
      const ribs = [2.53, 7.17, 9.9, 12.65, 14.75, 16.25, 17.6]
      ribs.forEach((rz, i) => {
        const r = 0.365 - 0.018 * i,
          ry = 9.17 - i * 0.72
        // Warm luminous ceiling bulkhead lamp core + brass bezel ring
        const lr = 0.27 - i * 0.018
        putL('post', 0, ry - 0.745, rz, lr, 0.036, lr, LAMP_HI, 0, 0, 0, true)
        putL('band', 0, ry - 0.728, rz, lr * 1.12, lr * 1.12, 1.15, BRASS_D, PI / 2)
        if (i > 4) return
        // Bolted brass/iron elbow flanges at upper arch shoulders & lower side bends
        for (const s of [-1, 1]) {
          putL('band', s * 1.27, ry - 0.39, rz, r + 0.098, r + 0.098, 1.25, BRASS_D, 0, s * 0.48, 0)
          putL('band', s * 2.32, 4.74, rz, r + 0.084, r + 0.084, 1.2, IRON_M, PI / 2 - 0.35, 0, s * 0.28)
          for (let k = 0; k < 6; k++) {
            const a = (k * PI) / 3,
              rad = r + 0.092
            putL('seed', s * 2.32 + rad * cos(a) * 0.65, 4.74 + rad * sin(a) * 0.5, rz - rad * 0.72, 0.028, 0.028, 0.028, BRASS_B)
          }
        }
      })
      // Side pendant lamp luminous cores + overhead main pipe flange bolt studs
      for (const s of [-1, 1]) {
        for (let z = s < 0 ? 8 : 3; z < 18; z += 2.5) {
          putL('post', s * 3.86, 3.505, z, 0.27, 0.028, 0.27, LAMP_LO, 0, 0, 0, true)
          putL('band', s * 3.86, 3.525, z, 0.35, 0.35, 1.1, BRASS_D, PI / 2)
        }
        for (const mx of [3.45, 4.43]) {
          for (const mz of [2.57, 6.17, 10.17, 13.57]) {
            putL('band', s * mx, 4.68, mz, 0.475, 0.475, 1.15, BRASS_D, 0, 0, 0)
            for (let k = 0; k < 6; k++) {
              const a = (k * PI) / 3
              putL('seed', s * mx + 0.47 * cos(a), 4.68 + 0.47 * sin(a), mz - 0.065, 0.026, 0.026, 0.026, BRASS_B)
            }
          }
        }
      }

      // 6c. Industrial valve handwheels (instanced torus + 3 crossed spokes + brass hub) & brass pressure-gauge collars
      const valveWheel = (vx, vy, vz, r, facing, col = VAL_RED) => {
        // facing: 'z' faces south, 'x' faces aisle east/west
        const ry = facing === 'x' ? PI / 2 : 0
        putL('band', vx, vy, vz, r, r, 1.55, col, 0, ry, 0)
        putL('post', vx, vy, vz, r * 0.24, 0.09, r * 0.24, BRASS_B, facing === 'z' ? PI / 2 : 0, 0, facing === 'x' ? PI / 2 : 0)
        for (let k = 0; k < 3; k++) {
          const a = (k * PI) / 3
          if (facing === 'z') putL('post', vx, vy, vz, 0.022, r * 1.92, 0.022, IRON_M, 0, 0, a)
          else putL('post', vx, vy, vz, 0.022, r * 1.92, 0.022, IRON_M, a, 0, 0)
        }
        // Mounting stem back into pipe
        if (facing === 'z') putL('post', vx, vy, vz + 0.11, 0.045, 0.2, 0.045, IRON_D, PI / 2)
        else putL('post', vx + (vx > 0 ? 0.11 : -0.11), vy, vz, 0.045, 0.2, 0.045, IRON_D, 0, 0, PI / 2)
      }
      const gaugeCollar = (gx, gy, gz, r, facing) => {
        const ry = facing === 'x' ? PI / 2 : 0
        const rxC = facing === 'z' ? PI / 2 : 0,
          rzC = facing === 'x' ? PI / 2 : 0
        const dn = facing === 'z' ? [0, 0, -0.042] : [gx > 0 ? -0.042 : 0.042, 0, 0]
        putL('post', gx, gy, gz, r * 1.12, 0.068, r * 1.12, IRON_D, rxC, 0, rzC)
        putL('band', gx + dn[0] * 0.7, gy, gz + dn[2] * 0.7, r * 1.06, r * 1.06, 1.3, BRASS_B, 0, ry, 0)
        putL('post', gx + dn[0], gy, gz + dn[2], r * 0.9, 0.018, r * 0.9, DIAL_CR, rxC, 0, rzC, true)
        // Red needle + brass center pin
        putL(
          'box',
          gx + dn[0] * 1.28,
          gy + r * 0.22,
          gz + dn[2] * 1.28,
          facing === 'z' ? 0.018 : 0.012,
          r * 0.66,
          facing === 'x' ? 0.018 : 0.012,
          0xd82820,
          0,
          0,
          facing === 'z' ? -0.55 : 0,
          true,
        )
        putL('seed', gx + dn[0] * 1.32, gy, gz + dn[2] * 1.32, 0.022, 0.022, 0.022, BRASS_B)
      }
      // 5 hero valves: cut-pipe neck, copper return pipe, east & west mains, west tank lower feed manifold (all clear of dry lane)
      valveWheel(1.88, 5.12, 6.45, 0.26, 'x', VAL_RED)
      valveWheel(2.14, 3.76, 7.45, 0.24, 'x', COP_HI)
      valveWheel(3.04, 4.48, 4.35, 0.26, 'x', VAL_RED)
      valveWheel(-3.04, 4.48, 8.45, 0.25, 'x', COP_HI)
      valveWheel(-2.14, 0.61, 3.22, 0.135, 'x', VAL_RED)
      // 5 brass pressure gauges: cut-pipe collar, east main, copper return elbow, and 2 west tank stanchions (clear of Quiver Glop)
      gaugeCollar(3.22, 5.38, 6.18, 0.18, 'z')
      gaugeCollar(3.45, 4.16, 3.45, 0.17, 'z')
      gaugeCollar(1.65, 4.02, 8.92, 0.16, 'z')
      gaugeCollar(-2.34, 1.32, 4.19, 0.13, 'x')
      gaugeCollar(-2.34, 1.32, 8.07, 0.13, 'x')

      // 6d. West green tank: layered bubbling goo surface domes with specular lime/chartreuse caps & tank apron portholes
      // Top liquid surface bubbles (y 1.338), strictly skipping Quiver Glop plinth footprint (z 11.95..13.60)
      for (let i = 0; i < 34; i++) {
        const bz = 2.45 + i * 0.445
        if (bz > 11.95 && bz < 13.6) continue
        const bx = -2.48 - 0.88 * ((Math.sin(i * 2.37) + 1) * 0.5)
        const br = 0.105 + 0.155 * Math.sin(i * 4.13) ** 2 * (bz < 10.5 ? 1.12 : 0.85)
        const bh = br * (0.78 + (0.22 * (i % 3)) / 2)
        // Base emerald meniscus collar -> buoyant glowing dome -> offset cream-lime specular highlight cap
        putL('band', bx, 1.344, bz, br * 1.04, br * 1.04, 0.85, 0x2f9418, PI / 2)
        putL('dome', bx, 1.338, bz, br, bh, br, i % 3 ? 0x9ef51c : 0xc8ff2c, 0, 0, 0, true)
        putL('seed', bx + br * 0.3, 1.338 + bh * 0.68, bz - br * 0.26, br * 0.34, br * 0.14, br * 0.24, 0xfbffae, 0, 0.35, -0.45, true)
      }
      // Foreground bay glass-behind bubbles + stanchion copper-orange corner bolts + glowing lower apron porthole frames
      for (let i = 0; i <= 8; i++) {
        const rz = 2.25 + 1.94 * i
        // Bold orange-copper corner rivet bolts at top & knee of each angled tank stanchion (echoing 02.png struts)
        putL('post', -2.44, 1.56, rz, 0.068, 0.06, 0.068, COP_HI, 0, 0, PI / 2)
        putL('seed', -2.405, 1.56, rz, 0.036, 0.036, 0.036, 0xffc966, 0, 0, 0, true)
        putL('post', -2.165, 0.57, rz, 0.062, 0.06, 0.062, COP_HI, 0, 0, PI / 2)
        putL('seed', -2.132, 0.57, rz, 0.034, 0.034, 0.034, 0xffc966, 0, 0, 0, true)
        if (i === 8) continue
        // Lower tank apron beveled copper-orange porthole lamp bezel & bright glowing warm-gold core
        const lz = rz + 0.9
        putL('box', -2.086, 0.34, lz, 0.032, 0.36, 0.44, 0xc85528)
        putL('box', -2.074, 0.34, lz, 0.024, 0.3, 0.38, IRON_D)
        putL('seed', -2.068, 0.34, lz, 0.028, 0.135, 0.27, 0xffe46e, 0, 0, 0, true)
        putL('box', -2.05, 0.34, lz, 0.024, 0.31, 0.034, IRON_D)
        // Larger translucent-look lime domes visible behind the front tank window (skip Quiver Glop sign zone z 12.15..13.35)
        for (let j = 0; j < 3; j++) {
          const tz = rz + 0.38 + j * 0.56
          if (tz > 12.15 && tz < 13.35) continue
          const r = (i < 4 ? 0.16 : 0.12) + 0.065 * Math.sin(i * 3.1 + j * 2.2) ** 2
          const h = 0.78 + 0.28 * Math.sin(i * 1.7 + j * 2.9) ** 2
          putL('dome', -2.25, h, tz, r * 0.88, r * 0.44, r * 0.88, 0x49b814, 0, 0, -PI / 2)
          putL('dome', -2.235, h + 0.01, tz, r * 0.8, r * 0.41, r * 0.8, j % 2 ? 0xb8f81e : 0x8ee616, 0, 0, -PI / 2, true)
          putL('seed', -2.165, h + r * 0.36, tz - r * 0.22, 0.022, r * 0.24, r * 0.3, 0xfcffb6, 0, 0, 0, true)
        }
      }

      // 6e. Nightsilk trough wet-vs-dry contrast: electric cyan-teal specular lip filament, sculpted obsidian wave sheen & weep collars
      for (const [z0, z1] of [[2.32, 3.82], [4.78, 9.42], [10.38, 13.12], [14.08, 15.2]]) {
        putL('box', 2.348, 0.456, (z0 + z1) / 2, 0.018, 0.012, z1 - z0, 0x3feae0, 0, 0, 0, true)
        putL('box', 3.552, 0.454, (z0 + z1) / 2, 0.014, 0.01, z1 - z0, 0x278a8c, 0, 0, 0, true)
      }

      // 6f. Deepened dry amber grating walkway framing & painted tank/plinth contact shadows (STRICTLY |x| >= 1.785, zero encroachment on |x| < 1.775)
      // Recessed dark-navy curb shadow channels under/between the amber dash blocks
      putL('box', -1.86, 0.0365, 10.0, 0.145, 0.006, 15.9, AO_CURB)
      putL('box', 1.86, 0.0365, 8.5, 0.145, 0.006, 12.9, AO_CURB)
      // Dark seam grooves separating amber rail from N14 brass drain-lip rails (|x| = 1.985)
      putL('box', -1.985, 0.037, 10.0, 0.04, 0.008, 15.9, AO_SHAD)
      putL('box', 1.985, 0.037, 8.3, 0.04, 0.008, 12.5, AO_SHAD)
      // Luminous warm-amber top specular caps & orange chamfer edges on every curb dash block (west i=0..19, east i=0..15)
      for (let i = 0; i < 20; i++) {
        const dz = 2.45 + i * 0.79
        putL('box', -1.84, 0.052, dz, 0.088, 0.005, 0.36, AMBER_HI, 0, 0, 0, true)
        putL('box', -1.895, 0.044, dz, 0.018, 0.014, 0.37, AMBER_SD)
        if (dz <= 14.4) {
          putL('box', 1.84, 0.052, dz, 0.088, 0.005, 0.36, AMBER_HI, 0, 0, 0, true)
          putL('box', 1.895, 0.044, dz, 0.018, 0.014, 0.37, AMBER_SD)
        }
      }
      // Bolted brass rivets along both N14 brass drain-lip rails (|x| = 2.045)
      for (let z = 2.35; z <= 17.65; z += 1.2) {
        putL('post', -2.045, 0.058, z, 0.018, 0.01, 0.018, BRASS_B)
        if (z <= 14.35) putL('post', 2.045, 0.058, z, 0.018, 0.01, 0.018, BRASS_B)
      }
      // Painted ambient-occlusion contact shadow strips strictly OUTSIDE brass drain-lips (|x| > 2.07)
      // West tank foot contact shadow + subtle wet-emerald edge sheen tucked west of the -2.045 brass drain-lip
      putL('box', -2.115, 0.006, 10.0, 0.09, 0.008, 15.9, AO_SHAD)
      for (let i = 0; i < 8; i++) {
        const sz = 2.65 + i * 1.94
        putL('box', -2.095, 0.012, sz, 0.022, 0.006, 0.48, 0x217a36)
      }
      // East Nightsilk plinth foot contact shadow + round sump base contact shadow ring (all x >= 2.03)
      putL('box', 2.275, 0.006, 8.4, 0.06, 0.008, 12.3, AO_SHAD)
      putL('post', 2.93, 0.005, 16.3, 0.9, 0.008, 0.9, AO_SHAD)
    }
  }
}
