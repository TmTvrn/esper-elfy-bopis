// Floor markings on level 0 where the Ridge screen (x 19.8..20.45, z 36..40) pinches the cart lane from checkout to Crawler Canyon.
import {ctx} from '../../core/scene-context.mjs'

// ---- Cart route, mid-point: the 3.3 m Ridge screen at x 19.8..20.45, z 36..40 stands 1.5 m off the checkout-to-Canyon cart lane
//      and reads as an unmarked violet wall. A lane-edge inlay and a lit kick band on its west face mark the pinch from cart height.
//      Presentation only: no fixture, screen or footprint moves. Group outdoor0 (level 0 floor, kept in deck cuts).
export function cartLane() {
  ctx.group('outdoor0')
  const {box} = ctx,
    y = ctx.D.levels['0'] + 0.09,
    AMBER = '#ffb845',
    INK = '#2a1a3d'
  box(19.15, y, 38, 0.14, 0.02, 7.6, AMBER) // lane-edge line along the screen, z 34.2..41.8
  for (const z of [35.2, 37.6, 40.0]) for (const s of [-1, 1]) box(19.15 + s * 0.2, y, z + 0.2, 0.12, 0.02, 0.62, AMBER, 0, -s * 0.7) // north-pointing chevrons
  box(19.77, 0.62, 38, 0.05, 0.46, 4.0, INK) // kick band, west face of the screen
  box(19.74, 0.62, 38, 0.03, 0.06, 4.0, AMBER, 0, 0, 0, true)
  box(19.74, 0.4, 38, 0.03, 0.04, 4.0, AMBER, 0, 0, 0, true)
}
