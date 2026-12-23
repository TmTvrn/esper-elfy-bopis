// The maintenance shop on floor B (x -59.4..-48, z 31..41): hazard yellow and ink.
import {ctx} from '../../core/scene-context.mjs'
import {HAZ, INK, PI, AMBER, SUN, TEAL2, SKY, RED, mixc, WHITE, SLATE, GREEN, IVORY, STEELD} from '../room-kit.mjs'
import {randomAt} from '../../core/random.mjs'

export function buildMaintenanceShop({rect, SB, box, bx, put, sign, beam, dot, cyl, CB}) {
  // =====================================================================================================
  // LEVEL B: MAINT MAINTENANCE (x -59.4..-48, z 31..41)    hazard yellow and ink
  // Hoist over the machine, shadow boards over the benches, a tugger cart on stands, eyewash by the door.
  // =====================================================================================================
  if (!ctx.P.streets) {
    // the present plan draws this room in park/crew-workshop.mjs
    rect([-59.4, 31], [-48, 41], SB, '#3a3f58', 0.01)
    for (const [a, b] of [[[-59.4, 31], [-59.3, 41]], [[-48.1, 31], [-48, 41]], [[-59.4, 31], [-48, 31.1]], [[-59.4, 40.9], [-48, 41]]])
      rect(a, b, SB + 0.01, HAZ, 0.008)
    rect([-51.4, 31.6], [-48.2, 36.2], SB + 0.01, '#2c3550', 0.006)
    for (const [a, b] of [[[-51.4, 31.6], [-51.3, 36.2]], [[-51.4, 31.6], [-48.2, 31.7]], [[-51.4, 36.1], [-48.2, 36.2]]])
      rect(a, b, SB + 0.016, HAZ, 0.008)
    for (let i = 0; i < 6; i++) box(-51.1 + i * 0.5, SB + 0.02, 36.0, 0.2, 0.008, 0.12, INK, 0, 0.78)
    // shadow boards above the two benches (benches sit at z 37.4..38.8)
    const board = (x0, x1) => {
      bx(x0, x1, SB + 1.55, SB + 2.95, 38.78, 38.86, '#2c3550')
      for (let i = 0; i < Math.floor((x1 - x0) / 0.4); i++)
        bx(x0 + i * 0.4, x0 + i * 0.4 + 0.02, SB + 1.55, SB + 2.95, 38.76, 38.78, '#3b4064')
      const tool = (kind, x, y) => {
        const z = 38.745
        if (kind === 'wrench') {
          box(x, y, z, 0.07, 0.62, 0.014, HAZ)
          box(x, y, z - 0.012, 0.045, 0.56, 0.014, INK)
          put('post', x, y + 0.34, z, 0.1, 0.02, 0.1, HAZ, PI / 2)
        }
        if (kind === 'hammer') {
          box(x, y, z, 0.09, 0.5, 0.014, HAZ)
          box(x, y - 0.06, z - 0.012, 0.045, 0.44, 0.014, INK)
          box(x, y + 0.25, z, 0.3, 0.14, 0.014, HAZ)
          box(x, y + 0.25, z - 0.012, 0.26, 0.1, 0.014, INK)
        }
        if (kind === 'pliers') {
          box(x - 0.04, y, z, 0.08, 0.5, 0.014, HAZ, 0, 0, 0.12)
          box(x + 0.04, y, z, 0.08, 0.5, 0.014, HAZ, 0, 0, -0.12)
          box(x - 0.04, y, z - 0.012, 0.05, 0.46, 0.014, INK, 0, 0, 0.12)
          box(x + 0.04, y, z - 0.012, 0.05, 0.46, 0.014, INK, 0, 0, -0.12)
        }
        if (kind === 'saw') {
          box(x, y, z, 0.3, 0.6, 0.014, HAZ)
          box(x, y, z - 0.012, 0.25, 0.54, 0.014, '#8a96a8')
          box(x, y - 0.34, z - 0.012, 0.1, 0.16, 0.02, INK)
        }
        if (kind === 'tape') {
          put('post', x, y, z, 0.14, 0.02, 0.14, HAZ, PI / 2)
          put('post', x, y, z - 0.012, 0.115, 0.02, 0.115, AMBER, PI / 2)
        }
        if (kind === 'driver') {
          box(x, y, z, 0.05, 0.55, 0.014, HAZ)
          box(x, y - 0.05, z - 0.012, 0.03, 0.5, 0.014, SUN)
          box(x, y - 0.25, z - 0.012, 0.07, 0.16, 0.014, INK)
        }
      }
      const kinds = ['wrench', 'hammer', 'pliers', 'saw', 'tape', 'driver', 'wrench', 'hammer', 'pliers', 'tape', 'saw']
      for (let i = 0; i < Math.floor((x1 - x0) / 0.4); i++) {
        tool(kinds[(i * 3) % 11], x0 + 0.25 + i * 0.4, SB + 2.55 + (i % 2 ? -0.04 : 0.04))
        tool(kinds[(i * 5 + 2) % 11], x0 + 0.25 + i * 0.4, SB + 1.85 + (i % 2 ? 0.05 : -0.02))
      }
      sign('Tools', (x0 + x1) / 2, SB + 3.1, 38.74, 1.2, 0.3, HAZ, 0, INK)
    }
    board(-58.6, -54.2)
    board(-53.4, -49)
    // bench dressing: vice, mat, bins, task lamps (benches z 37.4..38.8, tops at 1.1 + trays)
    for (const x0 of [-58.6, -53.4]) {
      bx(x0 + 0.2, x0 + 0.5, SB + 1.5, SB + 1.6, 37.5, 37.9, '#8a96a8')
      for (let i = 0; i < 3; i++) beam([x0 + 1.2 + i * 1.1, SB + 1.5, 38.55], [x0 + 1.2 + i * 1.1, SB + 2.0, 38.4], 0.02, '#8a96a8')
      for (let i = 0; i < 3; i++) put('spire', x0 + 1.2 + i * 1.1, SB + 2.0, 38.3, 0.14, 0.16, 0.14, HAZ, PI, 0, 0, true)
    }
    // parts: bins on top of the lockers and a shelving run on the west wall
    for (let i = 0; i < 4; i++)
      bx(-59.15, -58.6, SB + 2.28, SB + 2.5, 32.1 + i * 1.2, 32.1 + i * 1.2 + 1.0, [HAZ, SUN, TEAL2, '#ff9ab8'][i])
    for (let s = 0; s < 4; s++) bx(-59.4, -58.8, SB + 0.4 + s * 0.7, SB + 0.45 + s * 0.7, 36.0, 40.8, '#46506e')
    for (const z of [36.0, 37.6, 39.2, 40.77]) bx(-59.4, -58.8, SB, SB + 2.9, z - 0.03, z + 0.03, '#46506e')
    if (!ctx.P.streets)
      for (let s = 0; s < 3; s++)
        for (let i = 0; i < 5; i++) {
          const z = 36.15 + i * 0.92
          bx(
            -59.35,
            -58.9,
            SB + 0.45 + s * 0.7,
            SB + 0.45 + s * 0.7 + 0.3 + 0.1 * randomAt(i + s * 9),
            z,
            z + 0.7,
            [HAZ, SUN, TEAL2, '#ff9ab8', SKY, '#8a96a8'][(i + s * 2) % 6],
          )
        }
    sign('Parts', -59.0, SB + 3.1, 38.4, 1.4, 0.34, HAZ, PI / 2, INK)
    // E-stop and a lit status on the machine, yellow guard posts at its corners
    dot(-55.2, SB + 1.3, 32.55, 0.06, RED, true)
    bx(-55.5, -51.5, SB + 1.8, SB + 1.88, 32.6, 34.6, HAZ)
    for (const [x, z] of [[-55.45, 32.65], [-51.55, 32.65], [-55.45, 34.55], [-51.55, 34.55]])
      cyl(x, SB + 1.8, SB + 2.6, z, 0.04, HAZ)
    // overhead hoist: yellow beam on a rail, block, chain and hook, over the machine and the cart bay
    bx(-58.0, -48.6, CB - 0.45, CB - 0.3, 33.5, 33.8, HAZ)
    for (const x of [-58, -48.6]) bx(x - 0.05, x + 0.05, CB - 0.45, CB, 33.5, 33.8, INK)
    bx(-52.8, -51.8, CB - 0.85, CB - 0.45, 33.45, 33.85, INK)
    bx(-52.8, -51.8, CB - 0.55, CB - 0.5, 33.4, 33.9, HAZ)
    beam([-52.3, CB - 0.85, 33.65], [-52.3, SB + 1.6, 33.65], 0.025, '#8a96a8')
    dot(-52.3, SB + 1.55, 33.65, 0.07, HAZ)
    // tugger cart on jack stands in the marked bay, cones either side
    bx(-50.9, -48.7, SB + 0.55, SB + 0.65, 32.3, 35.6, '#46506e')
    bx(-50.9, -48.7, SB + 0.65, SB + 1.05, 32.3, 33.6, SUN)
    bx(-50.9, -48.7, SB + 1.05, SB + 1.12, 32.3, 33.6, INK)
    bx(-50.7, -48.9, SB + 0.65, SB + 0.9, 34.0, 35.5, '#da8976')
    for (const [x, z] of [[-51.0, 32.9], [-48.6, 32.9], [-51.0, 34.9], [-48.6, 34.9]])
      put('post', x, SB + 0.34, z, 0.32, 0.12, 0.32, INK, 0, 0, PI / 2)
    for (const [x, z] of [[-50.6, 32.4], [-49.0, 35.5]]) {
      bx(x - 0.08, x + 0.08, SB, SB + 0.55, z - 0.08, z + 0.08, HAZ)
      bx(x - 0.15, x + 0.15, SB + 0.55, SB + 0.6, z - 0.15, z + 0.15, HAZ)
    }
    for (const [x, z] of [[-51.7, 31.5], [-47.8, 36.4]]) {
      put('spire', x, SB + 0.28, z, 0.12, 0.56, 0.12, SUN)
      bx(x - 0.13, x + 0.13, SB, SB + 0.03, z - 0.13, z + 0.13, INK)
    }
    // red tool chests behind the benches, eyewash and extinguisher beside the door
    for (const x of [-57.5, -52.0]) {
      bx(x - 0.4, x + 0.4, SB, SB + 1.1, 39.4, 40.1, '#d9433f')
      bx(x - 0.42, x + 0.42, SB + 1.1, SB + 1.15, 39.37, 40.13, '#3a3f58')
      for (let i = 0; i < 5; i++)
        bx(x - 0.35, x + 0.35, SB + 0.1 + i * 0.2, SB + 0.28 + i * 0.2, 39.35, 39.38, mixc('#d9433f', '#ffffff', 0.12 * (i % 2)))
    }
    cyl(-48.7, SB, SB + 1.0, 31.8, 0.09, RED)
    put('seed', -48.7, SB + 1.04, 31.8, 0.085, 0.07, 0.085, INK)
    cyl(-48.4, SB, SB + 1.1, 32.5, 0.035, '#3b8f6c')
    bx(-48.6, -48.2, SB + 1.1, SB + 1.5, 32.45, 32.55, '#2c6b4a')
    bx(-48.42, -48.38, SB + 1.2, SB + 1.4, 32.4, 32.45, WHITE)
    bx(-48.5, -48.3, SB + 1.28, SB + 1.32, 32.4, 32.45, WHITE)
    // east doorway: hazard-striped jambs and a yellow lintel signed for the Underway side
    for (const [z0, z1] of [[31.9, 32.3], [35.7, 36.1]]) {
      bx(-48.2, -47.95, SB, SB + 3.2, z0, z1, INK)
      for (let k = 0; k < 6; k++) bx(-48.22, -47.93, SB + 0.2 + k * 0.5, SB + 0.4 + k * 0.5, z0, z1, HAZ)
    }
    bx(-48.2, -47.95, SB + 3.2, SB + 3.7, 31.9, 36.1, HAZ)
    sign('Maintenance', -47.92, SB + 3.45, 34, 3.0, 0.44, HAZ, PI / 2, INK)
    sign('Maintenance', -55.0, SB + 3.35, 31.1, 2.6, 0.46, HAZ, 0, INK)
    for (const x of [-56.2, -53.8]) beam([x, CB, 31.1], [x, SB + 3.6, 31.1], 0.012, INK)
    for (const z of [34.0, 39.0]) bx(-58.6, -49.5, CB - 0.1, CB, z, z + 0.2, '#fffbe8', true)
  }
}

export function buildMaintenanceBoard({group, bx, SB, sign, box, put, beam, discX}) {
  // MAINT MAINTENANCE (B): a work-order board on the parts locker, tyre stacks in the south-west corner, a rolling parts cart
  // ---------------------------------------------------------------------------------------------------
  group('crewfitB')
  if (!ctx.P.streets) {
    // work-order board on the east face of the parts locker, where the walk from the door ends; header plate over it
    bx(-58.5, -58.44, SB + 1.1, SB + 2.1, 33.0, 35.6, SLATE)
    bx(-58.5, -58.43, SB + 2.1, SB + 2.15, 32.95, 35.65, HAZ)
    bx(-58.5, -58.43, SB + 1.05, SB + 1.1, 32.95, 35.65, HAZ)
    sign('Work orders', -58.4, SB + 2.3, 34.3, 1.5, 0.24, INK, PI / 2, HAZ)
    for (const [i, [t, c]] of [['To do', HAZ], ['Doing', SUN], ['Done', GREEN]].entries()) {
      const z = 33.45 + i * 0.85
      sign(t, -58.41, SB + 1.95, z, 0.7, 0.16, INK, PI / 2, c)
      for (let k = 0; k < 4; k++)
        if (randomAt(i * 9 + k) > 0.3 - 0.12 * i)
          box(
            -58.4,
            SB + 1.7 - k * 0.17,
            z + (randomAt(k * 4 + i) - 0.5) * 0.05,
            0.012,
            0.13,
            0.4,
            [IVORY, '#ffd9a0', '#cfd8ff', '#ffb6c8'][(i + k) % 4],
            (randomAt(i + k * 7) - 0.5) * 0.08,
            0,
            0,
          )
    }
    // tyre stacks in the south-west corner, a spare wheel on top of one
    for (const [x, n] of [[-58.0, 4], [-57.35, 3]]) {
      for (let i = 0; i < n; i++) {
        put('post', x, SB + 0.12 + i * 0.22, 31.65, 0.36, 0.2, 0.36, '#1c1d23')
        put('post', x, SB + 0.12 + i * 0.22, 31.65, 0.2, 0.21, 0.2, '#5a6577')
      }
    }
    bx(-56.9, -56.0, SB + 0.12, SB + 0.16, 35.6, 36.2, '#46506e')
    bx(-56.9, -56.0, SB + 0.16, SB + 0.55, 35.6, 35.65, HAZ)
    bx(-56.9, -56.0, SB + 0.16, SB + 0.55, 36.15, 36.2, HAZ)
    bx(-56.86, -56.56, SB + 0.16, SB + 0.5, 35.65, 36.15, SUN)
    bx(-56.32, -56.02, SB + 0.16, SB + 0.5, 35.65, 36.15, TEAL2)
    beam([-56.9, SB + 0.5, 35.62], [-57.15, SB + 1.05, 35.62], 0.02, STEELD)
    beam([-56.9, SB + 0.5, 36.18], [-57.15, SB + 1.05, 36.18], 0.02, STEELD)
    bx(-57.2, -57.1, SB + 1.0, SB + 1.08, 35.6, 36.2, HAZ)
    for (const [x, z] of [[-56.85, 35.7], [-56.05, 35.7], [-56.85, 36.1], [-56.05, 36.1]])
      discX(x, SB + 0.08, z, 0.05, 0.04, INK)
  }
}
