// The power room (x -70..-66, z 14..26): switchgear behind hazard tape, then its feeds and lockout locker.
import {INK, GREEN, AMBER, RED, SIG, HAZ, PI, FIREQ, FIREQD, STEEL, PAPER} from './room-kit.mjs'

export function buildSwitchgear({bx, dot, put, rect, tube, sign}) {
  // =====================================================================================================
  // STATION: MEP POWER (x -70..-66, z 14..26)    switchgear behind hazard tape, cable tray overhead
  // =====================================================================================================
  {
    const S = 0.08
    for (let i = 0; i < 4; i++) {
      const z = 14.8 + i * 2.4
      bx(-69.9, -69.2, S, S + 2.3, z, z + 2.1, i % 2 ? '#3a4a8c' : INK)
      bx(-69.2, -69.17, S + 0.1, S + 2.2, z + 0.05, z + 2.05, '#46506e')
      for (let k = 0; k < 5; k++) dot(-69.15, S + 1.9 - k * 0.12, z + 0.3, 0.03, [GREEN, GREEN, AMBER, GREEN, RED][(k + i) % 5], true)
      bx(-69.17, -69.14, S + 1.0, S + 1.3, z + 0.7, z + 1.7, '#11101f')
      bx(-69.14, -69.12, S + 1.05, S + 1.25, z + 0.75, z + 1.65, SIG, true)
      put('tri', -69.13, S + 1.6, z + 1.6, 0.34, 0.3, 0.02, HAZ, 0, PI / 2, 0)
    }
    rect([-69.9, 14.4], [-66.4, 14.5], S, HAZ, 0.01)
    rect([-66.5, 14.4], [-66.4, 25.6], S, HAZ, 0.01)
    rect([-69.9, 25.5], [-66.4, 25.6], S, HAZ, 0.01)
    tube([[-69.5, 4.35, 14.3], [-69.5, 4.35, 25.6]], 0.14, '#8a96a8')
    tube([[-68.9, 4.35, 14.3], [-68.9, 4.35, 25.6]], 0.14, HAZ)
    tube([[-68.3, 4.35, 14.3], [-68.3, 4.35, 25.6]], 0.14, '#8a96a8')
    sign('Power', -68, S + 3.4, 14.4, 1.4, 0.42, INK, 0, HAZ)
  }
}

export function buildSwitchgearFeeds({group, rect, tube, bx, sign, put, cyl}) {
  // MEP POWER (L0, x -70..-66): the switchgear gets its feeds, a mat, a lockout locker and cable drums
  // ---------------------------------------------------------------------------------------------------
  group('crewfit0')
  {
    const S = 0.08
    rect([-69.1, 14.9], [-67.9, 25.1], S, '#1b1a33', 0.012)
    rect([-67.96, 14.9], [-67.9, 25.1], S + 0.012, HAZ, 0.006)
    for (const zc of [15.85, 18.25, 20.65, 23.05]) {
      tube([[-69.55, 4.2, zc], [-69.55, 3.4, zc], [-69.55, 2.45, zc]], 0.06, INK)
      for (const y of [2.6, 3.5]) bx(-69.64, -69.46, y, y + 0.06, zc - 0.09, zc + 0.09, HAZ)
    }
    // lockout locker with padlocks and an arc-flash hood, extinguisher at the south end
    bx(-69.9, -69.4, S, S + 1.9, 24.35, 25.15, FIREQ)
    bx(-69.4, -69.38, S + 0.1, S + 1.8, 24.4, 25.1, FIREQD)
    bx(-69.38, -69.34, S + 1.45, S + 1.5, 24.4, 25.1, STEEL)
    for (let i = 0; i < 6; i++) bx(-69.36, -69.32, S + 1.32, S + 1.45, 24.45 + 0.11 * i, 24.49 + 0.11 * i, i % 2 ? HAZ : RED)
    sign('Lockout', -69.33, S + 1.7, 24.75, 0.7, 0.2, INK, PI / 2, HAZ)
    put('dome', -69.65, S + 1.9, 24.75, 0.24, 0.16, 0.24, HAZ)
    cyl(-69.7, S, S + 0.55, 14.55, 0.09, FIREQ)
    put('seed', -69.7, S + 0.57, 14.55, 0.08, 0.06, 0.08, INK)
    bx(-69.6, -69.58, S + 0.6, S + 0.9, 14.5, 14.6, PAPER)
    for (const [x, z] of [[-67.5, 24.75], [-66.8, 24.8]]) {
      put('post', x, S + 0.04, z, 0.42, 0.08, 0.42, '#5a6577')
      put('post', x, S + 0.52, z, 0.42, 0.08, 0.42, '#5a6577')
      put('post', x, S + 0.28, z, 0.24, 0.48, 0.24, '#e06a1f')
      for (let k = 0; k < 3; k++) put('post', x, S + 0.14 + k * 0.14, z, 0.27, 0.03, 0.27, '#c25517')
    }
  }
}
