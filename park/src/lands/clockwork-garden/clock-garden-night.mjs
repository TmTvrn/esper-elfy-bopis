// Closes the day batches, then the night light: gear shadows, cove strips and glowing marbles.
import * as T from 'three'
import {V} from '../../core/scene-context.mjs'

export function finishAndLightClockGarden(kit) {
  const {
    put,
    box,
    sign,
    group,
    brassLip,
    TOP,
    metal,
    aura,
    orb,
    CZ,
    ring,
    FL,
    PI,
    BR,
    BR2,
    TIM,
    TIM2,
    PLUM2,
    TEAL,
    AMB,
    Y,
    add,
    hot,
    shadow,
  } = kit
  {
    const bx = -27.25,
      bz = 50.7
    put('post', bx, Y(0.04), bz, 0.3, 0.08, 0.3, BR2)
    put('post', bx, Y(0.295), bz, 0.09, 0.49, 0.09, TIM)
    // The open hemisphere meets the collar below and exposes the pearl from above.
    put('post', bx, Y(0.54), bz, 0.15, 0.06, 0.15, TIM2)
    put('dome', bx, Y(0.82), bz, 0.42, 0.25, 0.42, BR, PI, 0, 0)
    ring([bx, 0.825, bz], 0.432, 0.041, hot, 20)
    orb([bx, 0.691, bz], 0.113, '#fff6cd', TEAL)
    box(bx, Y(0.27), bz - 0.11, 0.6, 0.16, 0.08, PLUM2)
    sign('Catch bowl', bx, Y(0.27), bz - 0.155, 0.56, 0.12, '#2a1c3c', 0, '#ffdf94')
  }

  // ====================================================================================================================
  // NIGHT: gear-shadow light across the aisle floor and the west panel, warm cove strips, glowing marbles
  // ====================================================================================================================
  metal.finish()
  brassLip.finish()
  aura.finish('clock1')
  group('night1')
  shadow(-29.1, FL + 0.02, 45.4, 1.55, 0.2, 'floor')
  shadow(-28.2, FL + 0.02, 47.9, 0.95, 0.5, 'floor')
  shadow(-29.9, FL + 0.02, 43.2, 1.05, 0.9, 'floor')
  shadow(-30.2, FL + 0.02, 50.2, 0.8, 0.1, 'floor')
  shadow(-35.38, Y(2.2), 46.6, 0.9, 0.2, 'west')
  for (const [x, z, w, d] of [[-35.36, 47.42, 0.04, 8.6], [-26.2, 46.9, 0.04, 9.4]])
    box(x, Y(TOP - 0.12), z, w, 0.03, d, AMB, 0, 0, 0, true)
  box(-33.33, Y(TOP - 0.12), 51.74, 4.1, 0.03, 0.04, AMB, 0, 0, 0, true)
  const spot = new T.SpotLight('#ffc98a', 34, 11, 0.62, 0.6, 2)
  spot.position.copy(V(-29.2, FL + 4.6, 46.6))
  spot.target.position.copy(V(-26.4, FL + 3.2, 45.6))
  add('night1', spot)
  add('night1', spot.target)
  for (const [x, h, z, c, p] of [
    [-33.3, 1.2, CZ, '#74ffec', 2.2],
    [-35.2, 2.3, 47.0, '#ff9a3c', 1.6],
    [-27.0, 1.0, 50.6, '#ffb845', 2.2],
  ]) {
    const l = new T.PointLight(c, p, 3.8, 2)
    l.position.copy(V(x, FL + h, z))
    add('night1', l)
  }
  group('clock1')
}
